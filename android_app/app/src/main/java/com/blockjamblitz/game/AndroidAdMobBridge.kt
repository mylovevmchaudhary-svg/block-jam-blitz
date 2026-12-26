package com.blockjamblitz.game

import android.app.Activity
import android.view.Gravity
import android.view.View
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.widget.FrameLayout
import com.google.android.gms.ads.AdError
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.AdSize
import com.google.android.gms.ads.AdView
import com.google.android.gms.ads.FullScreenContentCallback
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.appopen.AppOpenAd
import com.google.android.gms.ads.interstitial.InterstitialAd
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback
import com.google.android.gms.ads.rewarded.RewardedAd
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback

class AndroidAdMobBridge(
  private val activity: Activity,
  private val webView: WebView,
  private val bannerContainer: FrameLayout
) {
  private var bannerView: AdView? = null
  private var interstitialAd: InterstitialAd? = null
  private var rewardedAd: RewardedAd? = null
  private var appOpenAd: AppOpenAd? = null

  private var lastInterstitialUnit: String = "ca-app-pub-3940256099942544/1033173712"
  private var lastRewardedUnit: String = "ca-app-pub-3940256099942544/5224354917"
  private var lastAppOpenUnit: String = "ca-app-pub-3940256099942544/9257395921"

  @JavascriptInterface
  fun init(appId: String) {
    activity.runOnUiThread {
      MobileAds.initialize(activity) {
        preloadInterstitial(lastInterstitialUnit)
        preloadRewarded(lastRewardedUnit)
        preloadAppOpen(lastAppOpenUnit)
      }
    }
  }

  @JavascriptInterface
  fun showBanner(unitId: String) {
    activity.runOnUiThread {
      bannerContainer.visibility = View.VISIBLE
      if (bannerView != null) return@runOnUiThread

      val metrics = activity.resources.displayMetrics
      val adWidth = (metrics.widthPixels / metrics.density).toInt().coerceAtLeast(320)
      val adSize = AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(activity, adWidth)

      val adView = AdView(activity).apply {
        adUnitId = unitId
        setAdSize(adSize)
      }
      val lp = FrameLayout.LayoutParams(
        FrameLayout.LayoutParams.MATCH_PARENT,
        FrameLayout.LayoutParams.WRAP_CONTENT,
        Gravity.CENTER_HORIZONTAL
      )
      bannerContainer.removeAllViews()
      bannerContainer.addView(adView, lp)
      adView.loadAd(AdRequest.Builder().build())
      bannerView = adView
    }
  }

  @JavascriptInterface
  fun hideBanner() {
    activity.runOnUiThread {
      bannerContainer.visibility = View.GONE
    }
  }

  @JavascriptInterface
  fun showInterstitial(unitId: String, placementTag: String) {
    lastInterstitialUnit = unitId
    activity.runOnUiThread {
      val ad = interstitialAd
      if (ad == null) {
        preloadInterstitial(unitId)
        notifyJs("window.__onNativeInterstitialClosed && window.__onNativeInterstitialClosed()")
        return@runOnUiThread
      }
      ad.fullScreenContentCallback = object : FullScreenContentCallback() {
        override fun onAdDismissedFullScreenContent() {
          interstitialAd = null
          preloadInterstitial(unitId)
          notifyJs("window.__onNativeInterstitialClosed && window.__onNativeInterstitialClosed()")
        }

        override fun onAdFailedToShowFullScreenContent(adError: AdError) {
          interstitialAd = null
          preloadInterstitial(unitId)
          notifyJs("window.__onNativeInterstitialClosed && window.__onNativeInterstitialClosed()")
        }
      }
      ad.show(activity)
    }
  }

  @JavascriptInterface
  fun showRewarded(unitId: String, placementTag: String) {
    lastRewardedUnit = unitId
    activity.runOnUiThread {
      val ad = rewardedAd
      if (ad == null) {
        preloadRewarded(unitId)
        notifyJs("window.__onNativeRewardedResult && window.__onNativeRewardedResult(false)")
        return@runOnUiThread
      }
      var rewardEarned = false
      ad.fullScreenContentCallback = object : FullScreenContentCallback() {
        override fun onAdDismissedFullScreenContent() {
          rewardedAd = null
          preloadRewarded(unitId)
          notifyJs("window.__onNativeRewardedResult && window.__onNativeRewardedResult($rewardEarned)")
        }

        override fun onAdFailedToShowFullScreenContent(adError: AdError) {
          rewardedAd = null
          preloadRewarded(unitId)
          notifyJs("window.__onNativeRewardedResult && window.__onNativeRewardedResult(false)")
        }
      }
      ad.show(activity) {
        rewardEarned = true
      }
    }
  }

  @JavascriptInterface
  fun showAppOpen(unitId: String) {
    lastAppOpenUnit = unitId
    activity.runOnUiThread {
      val ad = appOpenAd
      if (ad != null) {
        ad.fullScreenContentCallback = object : FullScreenContentCallback() {
          override fun onAdDismissedFullScreenContent() {
            appOpenAd = null
            preloadAppOpen(unitId)
          }

          override fun onAdFailedToShowFullScreenContent(adError: AdError) {
            appOpenAd = null
            preloadAppOpen(unitId)
          }
        }
        ad.show(activity)
      } else {
        preloadAppOpen(unitId)
      }
    }
  }

  private fun preloadInterstitial(unitId: String) {
    InterstitialAd.load(
      activity,
      unitId,
      AdRequest.Builder().build(),
      object : InterstitialAdLoadCallback() {
        override fun onAdLoaded(ad: InterstitialAd) {
          interstitialAd = ad
        }

        override fun onAdFailedToLoad(err: LoadAdError) {
          interstitialAd = null
        }
      }
    )
  }

  private fun preloadRewarded(unitId: String) {
    RewardedAd.load(
      activity,
      unitId,
      AdRequest.Builder().build(),
      object : RewardedAdLoadCallback() {
        override fun onAdLoaded(ad: RewardedAd) {
          rewardedAd = ad
        }

        override fun onAdFailedToLoad(err: LoadAdError) {
          rewardedAd = null
        }
      }
    )
  }

  private fun preloadAppOpen(unitId: String) {
    AppOpenAd.load(
      activity,
      unitId,
      AdRequest.Builder().build(),
      object : AppOpenAd.AppOpenAdLoadCallback() {
        override fun onAdLoaded(ad: AppOpenAd) {
          appOpenAd = ad
        }

        override fun onAdFailedToLoad(err: LoadAdError) {
          appOpenAd = null
        }
      }
    )
  }

  private fun notifyJs(script: String) {
    webView.post {
      webView.evaluateJavascript(script, null)
    }
  }

  fun onPause() {
    bannerView?.pause()
  }

  fun onResume() {
    bannerView?.resume()
  }

  fun onDestroy() {
    bannerView?.destroy()
  }
}
