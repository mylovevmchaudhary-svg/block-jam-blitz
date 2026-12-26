/**
 * AdManager: Enforces all 5 Anti-Churn & Policy Guardrails from the approved plan:
 * 1. Grace Period: First 5 min OR first 3 completed runs/levels -> ZERO forced Interstitials
 * 2. Interstitial Cooldown: >= 90 seconds between any two Interstitials
 * 3. Post-Rewarded Shield: Watching any Rewarded Ad suppresses Interstitials for 120 seconds
 * 4. Level Frequency Cap: Interstitial every 2 completed transitions
 * 5. Remove Ads IAP: Permanently disables I1, I2, B1, O1 while keeping R1-R6 Rewarded optional
 */
(function () {
  const GRACE_PERIOD_MS = 5 * 60 * 1000;
  const GRACE_LEVELS = 3;
  const INTERSTITIAL_COOLDOWN_MS = 90 * 1000;
  const POST_REWARDED_SHIELD_MS = 120 * 1000;
  const LEVEL_FREQ = 2;

  let lastInterstitialAt = 0;
  let lastRewardedAt = 0;
  let lastAppOpenAt = 0;
  let transitionsSinceInterstitial = 0;
  let rewardedCached = true;
  let bannerTimer = null;
  let activeAdOverlay = false;

  function logEvent(message, revenueDelta = 0) {
    const st = window.BJB.Storage.state.adStats;
    const stamp = new Date().toLocaleTimeString();
    st.totalRevenue = +(st.totalRevenue + revenueDelta).toFixed(4);
    st.logs.unshift(`[${stamp}] ${message}`);
    if (st.logs.length > 30) st.logs.length = 30;
    window.BJB.Storage.save();
  }

  function getLimits() {
    const g = window.BJB?.RemoteConfig?.get?.()?.guardrails;
    return {
      graceMs: (g?.gracePeriodSec ?? 300) * 1000,
      graceLevels: g?.graceLevels ?? 3,
      cooldownMs: (g?.interstitialCooldownSec ?? 90) * 1000,
      shieldMs: (g?.postRewardedShieldSec ?? 120) * 1000,
      levelFreq: g?.interstitialFreq ?? 2
    };
  }

  function evaluateInterstitialGuardrails() {
    const st = window.BJB.Storage.state;
    const lim = getLimits();
    const now = Date.now();

    if (st.removeAds) {
      return { allowed: false, reason: "Remove Ads IAP Active" };
    }
    const elapsedSinceInstall = now - st.firstInstallAt;
    if (elapsedSinceInstall < lim.graceMs && st.levelsCompletedTotal < lim.graceLevels) {
      const remSec = Math.ceil((lim.graceMs - elapsedSinceInstall) / 1000);
      return {
        allowed: false,
        reason: `Grace Period (${st.levelsCompletedTotal}/${lim.graceLevels} lvls, ${remSec}s left)`
      };
    }
    const sinceRewarded = now - lastRewardedAt;
    if (lastRewardedAt > 0 && sinceRewarded < lim.shieldMs) {
      return {
        allowed: false,
        reason: `Post-Rewarded Shield (${Math.ceil((lim.shieldMs - sinceRewarded) / 1000)}s)`
      };
    }
    const sinceInter = now - lastInterstitialAt;
    if (lastInterstitialAt > 0 && sinceInter < lim.cooldownMs) {
      return {
        allowed: false,
        reason: `Cooldown (${Math.ceil((lim.cooldownMs - sinceInter) / 1000)}s)`
      };
    }
    if (transitionsSinceInterstitial < lim.levelFreq) {
      return {
        allowed: false,
        reason: `Freq Cap (${transitionsSinceInterstitial}/${lim.levelFreq} transitions)`
      };
    }
    return { allowed: true, reason: "All guardrails passed" };
  }

  window.BJB = window.BJB || {};
  window.BJB.AdManager = {
    isRewardedReady() {
      return rewardedCached;
    },

    isAdShowing() {
      return activeAdOverlay;
    },

    async requestRewarded(placementTag, meta, onReward, onAbort) {
      if (window.BJB.RemoteConfig && !window.BJB.RemoteConfig.isPlacementEnabled(placementTag)) {
        logEvent(`🚫 Remote config disabled ${placementTag}`, 0);
        window.BJB.UI?.toast("This reward option is temporarily unavailable.");
        if (onAbort) onAbort();
        return;
      }
      if (!rewardedCached) {
        window.BJB.UI?.toast("Ad still caching, try in a second!");
        if (onAbort) onAbort();
        return;
      }
      activeAdOverlay = true;
      let res = { completed: false };
      try {
        res = await window.BJB.AdBridge.showRewarded(placementTag, meta);
      } finally {
        activeAdOverlay = false;
      }
      if (res.completed) {
        lastRewardedAt = Date.now();
        window.BJB.Storage.state.adStats.rewardedCount += 1;
        window.BJB.Storage.incrementQuest("adsWatched", 1);
        logEvent(`✅ Rewarded ${placementTag} completed (+$0.025) • 120s Shield active`, 0.025);
        // Simulate quick background re-cache
        rewardedCached = false;
        setTimeout(() => {
          rewardedCached = true;
          window.BJB.UI?.refreshBoosterBadges();
        }, 600);
        if (onReward) onReward();
      } else {
        logEvent(`⚠️ Rewarded ${placementTag} aborted early (no reward)`, 0);
        if (onAbort) onAbort();
      }
    },

    async tryInterstitial(placementTag, onDone) {
      if (window.BJB.RemoteConfig && !window.BJB.RemoteConfig.isPlacementEnabled(placementTag)) {
        logEvent(`🚫 Remote config disabled ${placementTag}`, 0);
        if (onDone) onDone(false);
        return false;
      }
      transitionsSinceInterstitial += 1;
      const check = evaluateInterstitialGuardrails();
      if (!check.allowed) {
        logEvent(`🛡️ Skipped ${placementTag}: ${check.reason}`, 0);
        if (onDone) onDone(false);
        return false;
      }

      transitionsSinceInterstitial = 0;
      activeAdOverlay = true;
      try {
        await window.BJB.AdBridge.showInterstitial(placementTag);
      } finally {
        activeAdOverlay = false;
      }
      lastInterstitialAt = Date.now();
      window.BJB.Storage.state.adStats.interstitialCount += 1;
      logEvent(`📺 Interstitial ${placementTag} shown (+$0.010)`, 0.01);
      if (onDone) onDone(true);
      return true;
    },

    syncBanner(hideForAction = false) {
      const footer = document.getElementById("ad-banner-footer");
      const st = window.BJB.Storage.state;
      const bannerDisabledByConfig = window.BJB.RemoteConfig && !window.BJB.RemoteConfig.isPlacementEnabled("B1_BANNER");
      if (st.removeAds || hideForAction || bannerDisabledByConfig) {
        footer.classList.add("hidden");
        window.BJB.AdBridge.hideBanner();
        if (bannerTimer) {
          clearInterval(bannerTimer);
          bannerTimer = null;
        }
        return;
      }

      const runtime = window.BJB.AdBridge.getRuntime();
      if (runtime === "web_simulator") {
        footer.classList.remove("hidden");
      } else {
        // Native Android/Capacitor renders its own AdMob Banner View outside the WebView
        footer.classList.add("hidden");
      }
      window.BJB.AdBridge.showBanner();
      if (!bannerTimer) {
        st.adStats.bannerImpressions += 1;
        logEvent("🪧 Banner B1 active (+$0.001)", 0.001);
        bannerTimer = setInterval(() => {
          if (window.BJB.Storage.state.removeAds) return;
          window.BJB.Storage.state.adStats.bannerImpressions += 1;
          window.BJB.Storage.state.adStats.totalRevenue = +(
            window.BJB.Storage.state.adStats.totalRevenue + 0.001
          ).toFixed(4);
          window.BJB.Storage.save();
        }, 30000);
      }
    },

    async maybeShowAppOpen(forceTest = false) {
      const st = window.BJB.Storage.state;
      const appOpenDisabledByConfig = window.BJB.RemoteConfig && !window.BJB.RemoteConfig.isPlacementEnabled("O1_APP_OPEN");
      if ((st.removeAds || appOpenDisabledByConfig) && !forceTest) return;
      const now = Date.now();
      if (!forceTest && (st.sessionCount < 2 || now - lastAppOpenAt < 30 * 60 * 1000)) {
        return;
      }
      lastAppOpenAt = now;
      activeAdOverlay = true;
      try {
        await window.BJB.AdBridge.showAppOpen();
      } finally {
        activeAdOverlay = false;
      }
      st.adStats.appOpenCount += 1;
      logEvent("🚀 App Open O1 shown (+$0.012)", 0.012);
    },

    bypassGraceForTesting() {
      const st = window.BJB.Storage.state;
      const lim = getLimits();
      st.firstInstallAt = Date.now() - lim.graceMs - 1000;
      st.levelsCompletedTotal = Math.max(st.levelsCompletedTotal, lim.graceLevels);
      lastInterstitialAt = 0;
      lastRewardedAt = 0;
      transitionsSinceInterstitial = lim.levelFreq;
      window.BJB.Storage.save();
      logEvent("🧪 Inspector: Grace & Cooldowns cleared for immediate I1/I2 testing", 0);
    },

    resetTimers() {
      lastInterstitialAt = 0;
      lastRewardedAt = 0;
      lastAppOpenAt = 0;
      transitionsSinceInterstitial = 0;
    },

    getSnapshot() {
      const st = window.BJB.Storage.state;
      const lim = getLimits();
      const now = Date.now();
      const check = evaluateInterstitialGuardrails();
      return {
        runtime: window.BJB.AdBridge.getRuntime(),
        removeAds: st.removeAds,
        sessionCount: st.sessionCount,
        levelsCompletedTotal: st.levelsCompletedTotal,
        stats: st.adStats,
        interstitialCheck: check,
        cooldownRem: Math.max(0, Math.ceil((lim.cooldownMs - (now - lastInterstitialAt)) / 1000)),
        shieldRem: Math.max(0, Math.ceil((lim.shieldMs - (now - lastRewardedAt)) / 1000)),
        transitionsCount: `${transitionsSinceInterstitial}/${lim.levelFreq}`
      };
    }
  };
})();
