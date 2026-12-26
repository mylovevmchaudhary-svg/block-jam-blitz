/**
 * AdBridge: Unified adapter supporting:
 * 1) Native Android WebView (@JavascriptInterface window.AndroidAdMob)
 * 2) Capacitor AdMob Plugin (window.Capacitor.Plugins.AdMob)
 * 3) Built-in Interactive Web Ad Simulator (for instant desktop/mobile testing)
 */
(function () {
  function getAdConfig() {
    const rc = window.BJB?.RemoteConfig?.get?.()?.admob;
    if (!rc) {
      return {
        appId: "ca-app-pub-3940256099942544~3347511713",
        units: {
          banner: "ca-app-pub-3940256099942544/6300978111",
          interstitial: "ca-app-pub-3940256099942544/1033173712",
          rewarded: "ca-app-pub-3940256099942544/5224354917",
          appOpen: "ca-app-pub-3940256099942544/9257395921"
        },
        testMode: true
      };
    }
    return {
      appId: rc.appId,
      units: {
        banner: rc.banner,
        interstitial: rc.interstitial,
        rewarded: rc.rewarded,
        appOpen: rc.appOpen
      },
      testMode: rc.testMode !== false
    };
  }

  function detectRuntime() {
    if (window.AndroidAdMob) return "android_webview";
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob) return "capacitor";
    return "web_simulator";
  }

  function runSimulatorModal({ tag, icon, title, desc, seconds, allowAbort }) {
    return new Promise((resolve) => {
      const overlay = document.getElementById("ad-sim-overlay");
      const tagEl = document.getElementById("ad-sim-tag");
      const countEl = document.getElementById("ad-sim-countdown");
      const iconEl = document.getElementById("ad-sim-icon");
      const titleEl = document.getElementById("ad-sim-title");
      const descEl = document.getElementById("ad-sim-desc");
      const progEl = document.getElementById("ad-sim-progress");
      const claimBtn = document.getElementById("btn-ad-claim");
      const abortBtn = document.getElementById("btn-ad-abort");

      tagEl.textContent = tag;
      const svg = window.BJB.Icons?.SVG;
      if (svg && svg[icon]) {
        iconEl.innerHTML = svg[icon];
      } else if (svg) {
        iconEl.innerHTML = svg.play;
      }
      titleEl.textContent = title;
      descEl.textContent = desc;
      progEl.style.width = "0%";
      claimBtn.disabled = true;
      claimBtn.textContent = `Wait (${seconds}s)...`;
      abortBtn.classList.toggle("hidden", !allowAbort);

      overlay.classList.remove("hidden");
      overlay.setAttribute("aria-hidden", "false");

      const totalMs = seconds * 1000;
      const start = Date.now();
      let finished = false;
      let iv = null;

      function cleanup() {
        clearInterval(iv);
        overlay.classList.add("hidden");
        overlay.setAttribute("aria-hidden", "true");
        claimBtn.onclick = null;
        abortBtn.onclick = null;
      }

      abortBtn.onclick = () => {
        if (finished) return;
        cleanup();
        resolve({ completed: false });
      };

      claimBtn.onclick = () => {
        if (!finished) return;
        cleanup();
        resolve({ completed: true });
      };

      function updateTick() {
        const elapsed = Date.now() - start;
        const pct = Math.min(100, (elapsed / totalMs) * 100);
        const rem = Math.max(0, Math.ceil((totalMs - elapsed) / 1000));
        progEl.style.width = `${pct}%`;
        countEl.textContent = `${rem}s`;

        if (elapsed >= totalMs) {
          finished = true;
          clearInterval(iv);
          progEl.style.width = "100%";
          countEl.textContent = "Ready";
          claimBtn.disabled = false;
          claimBtn.textContent = allowAbort ? "Claim Reward ✓" : "Continue ✓";
          abortBtn.classList.add("hidden");
          return;
        }
        claimBtn.textContent = `Wait (${rem}s)...`;
      }

      updateTick();
      iv = setInterval(updateTick, 100);
    });
  }

  function runAppOpenOverlay(seconds = 3) {
    return new Promise((resolve) => {
      const overlay = document.getElementById("app-open-overlay");
      const timerEl = document.getElementById("app-open-timer");
      const skipBtn = document.getElementById("btn-skip-app-open");

      overlay.classList.remove("hidden");
      overlay.setAttribute("aria-hidden", "false");
      let rem = seconds;
      timerEl.textContent = `${rem}s`;
      skipBtn.disabled = true;
      skipBtn.textContent = `Continue to Game (${rem}s)`;

      const iv = setInterval(() => {
        rem -= 1;
        if (rem <= 0) {
          clearInterval(iv);
          timerEl.textContent = "Ready";
          skipBtn.disabled = false;
          skipBtn.textContent = "Enter Game →";
        } else {
          timerEl.textContent = `${rem}s`;
          skipBtn.textContent = `Continue to Game (${rem}s)`;
        }
      }, 1000);

      skipBtn.onclick = () => {
        clearInterval(iv);
        overlay.classList.add("hidden");
        overlay.setAttribute("aria-hidden", "true");
        resolve({ completed: true });
      };
    });
  }

  window.BJB = window.BJB || {};
  window.BJB.AdBridge = {
    get ADMOB_CONFIG() {
      return getAdConfig();
    },
    getRuntime: detectRuntime,

    async init() {
      const cfg = getAdConfig();
      const mode = detectRuntime();
      if (mode === "capacitor") {
        try {
          await window.Capacitor.Plugins.AdMob.initialize({ testingDevices: [], initializeForTesting: cfg.testMode });
        } catch (_) {}
      } else if (mode === "android_webview" && typeof window.AndroidAdMob.init === "function") {
        window.AndroidAdMob.init(cfg.appId);
      }
      return mode;
    },

    showBanner() {
      const cfg = getAdConfig();
      const mode = detectRuntime();
      if (mode === "android_webview" && typeof window.AndroidAdMob.showBanner === "function") {
        window.AndroidAdMob.showBanner(cfg.units.banner);
      } else if (mode === "capacitor") {
        window.Capacitor.Plugins.AdMob.showBanner({ adId: cfg.units.banner, position: "BOTTOM_CENTER" }).catch(() => {});
      }
    },

    hideBanner() {
      const mode = detectRuntime();
      if (mode === "android_webview" && typeof window.AndroidAdMob.hideBanner === "function") {
        window.AndroidAdMob.hideBanner();
      } else if (mode === "capacitor") {
        window.Capacitor.Plugins.AdMob.hideBanner().catch(() => {});
      }
    },

    async showRewarded(placementTag, meta = {}) {
      const cfg = getAdConfig();
      const mode = detectRuntime();
      if (mode === "android_webview" && typeof window.AndroidAdMob.showRewarded === "function") {
        return new Promise((resolve) => {
          window.__onNativeRewardedResult = (ok) => resolve({ completed: Boolean(ok) });
          window.AndroidAdMob.showRewarded(cfg.units.rewarded, placementTag);
        });
      }
      return runSimulatorModal({
        tag: "SPONSORED REWARD",
        icon: meta.icon || "play",
        title: meta.title || "Video Reward",
        desc: meta.desc || "Watch until the countdown ends to claim your reward.",
        seconds: 4,
        allowAbort: true
      });
    },

    async showInterstitial(placementTag) {
      const cfg = getAdConfig();
      const mode = detectRuntime();
      if (mode === "android_webview" && typeof window.AndroidAdMob.showInterstitial === "function") {
        return new Promise((resolve) => {
          window.__onNativeInterstitialClosed = () => resolve({ completed: true });
          window.AndroidAdMob.showInterstitial(cfg.units.interstitial, placementTag);
        });
      }
      return runSimulatorModal({
        tag: "SPONSORED BREAK",
        icon: "play",
        title: "Short Ad Break",
        desc: "Upgrade to Ad-Free in the Shop to remove all forced breaks.",
        seconds: 3,
        allowAbort: false
      });
    },

    async showAppOpen() {
      const cfg = getAdConfig();
      const mode = detectRuntime();
      if (mode === "android_webview" && typeof window.AndroidAdMob.showAppOpen === "function") {
        window.AndroidAdMob.showAppOpen(cfg.units.appOpen);
        return { completed: true };
      }
      return runAppOpenOverlay(3);
    }
  };
})();
