/**
 * RemoteConfig: Central live configuration shared between Admin Panel (admin.html)
 * and the Game (index.html / Android APK).
 * Priority order:
 * 1) Optional live REMOTE_CONFIG_URL (Firebase Hosting / GitHub Raw / API)
 * 2) Local Admin Panel overrides in localStorage ("bjb_admin_remote_config_v1")
 * 3) Optional same-origin ./remote_config.json
 * 4) Built-in defaults
 */
(function () {
  const REMOTE_LS_KEY = "bjb_admin_remote_config_v1";
  const REMOTE_CONFIG_URL = "https://raw.githubusercontent.com/mylovevmchaudhary-svg/block-jam-blitz/main/remote_config.json";

  const DEFAULT_CONFIG = {
    version: 1,
    updatedAt: new Date().toISOString(),
    admob: {
      appId: "ca-app-pub-3940256099942544~3347511713",
      banner: "ca-app-pub-3940256099942544/6300978111",
      interstitial: "ca-app-pub-3940256099942544/1033173712",
      rewarded: "ca-app-pub-3940256099942544/5224354917",
      appOpen: "ca-app-pub-3940256099942544/9257395921",
      testMode: true
    },
    placements: {
      R1_SECOND_CHANCE: true,
      R2_3X_COINS: true,
      R3_BOOSTER: true,
      R4_SPIN_WHEEL: true,
      R5_MYSTERY_BOX: true,
      R6_META_HELPER: true,
      I1_LEVEL_END: true,
      I2_RESTART: true,
      B1_BANNER: true,
      O1_APP_OPEN: true
    },
    guardrails: {
      gracePeriodSec: 300,
      graceLevels: 3,
      interstitialCooldownSec: 90,
      postRewardedShieldSec: 120,
      interstitialFreq: 2
    },
    liveOps: {
      doubleCoinEvent: false,
      starterPackPrice: "₹149 / $2.99",
      removeAdsPrice: "₹99 / $1.99",
      announcement: "",
      maintenanceMode: false,
      maintenanceMessage: "Server maintenance in progress. Please check back in a few minutes!",
      minSupportedVersion: "1.0.0",
      totalLevels: 5050,
      difficultyMode: "hard",
      maxRevivesPerLevel: 2,
      reviveExtraSeconds: 20,
      reviveExtraMoves: 6,
      unlockAllLevelsForTesting: false
    }
  };

  function deepMerge(base, override) {
    if (!override || typeof override !== "object") return JSON.parse(JSON.stringify(base));
    return {
      ...base,
      ...override,
      admob: { ...base.admob, ...(override.admob || {}) },
      placements: { ...base.placements, ...(override.placements || {}) },
      guardrails: { ...base.guardrails, ...(override.guardrails || {}) },
      liveOps: { ...base.liveOps, ...(override.liveOps || {}) }
    };
  }

  let activeConfig = deepMerge(DEFAULT_CONFIG, loadLocalOverride());

  function loadLocalOverride() {
    try {
      const raw = localStorage.getItem(REMOTE_LS_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  async function syncFromRemote() {
    const isLocalDev =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1" ||
      window.location.protocol === "file:";
    const targetUrl = isLocalDev ? "" : REMOTE_CONFIG_URL;
    if (!targetUrl) {
      activeConfig = deepMerge(DEFAULT_CONFIG, loadLocalOverride());
      return activeConfig;
    }
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 3000);
      const res = await fetch(targetUrl, { cache: "no-store", signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        activeConfig = deepMerge(DEFAULT_CONFIG, json);
        localStorage.setItem(REMOTE_LS_KEY, JSON.stringify(activeConfig));
      }
    } catch (_) {
      activeConfig = deepMerge(DEFAULT_CONFIG, loadLocalOverride());
    }
    return activeConfig;
  }

  function saveAdminConfig(cfg) {
    const merged = deepMerge(DEFAULT_CONFIG, cfg);
    merged.updatedAt = new Date().toISOString();
    activeConfig = merged;
    try {
      localStorage.setItem(REMOTE_LS_KEY, JSON.stringify(merged));
    } catch (_) {}
    return merged;
  }

  function resetAdminConfig() {
    try {
      localStorage.removeItem(REMOTE_LS_KEY);
    } catch (_) {}
    activeConfig = deepMerge(DEFAULT_CONFIG, null);
    return activeConfig;
  }

  window.BJB = window.BJB || {};
  window.BJB.RemoteConfig = {
    REMOTE_LS_KEY,
    REMOTE_CONFIG_URL,
    DEFAULT_CONFIG,
    get() {
      return activeConfig;
    },
    isPlacementEnabled(tag) {
      const p = activeConfig.placements;
      if (tag.startsWith("R3_")) return p.R3_BOOSTER !== false;
      if (tag.startsWith("I1_")) return p.I1_LEVEL_END !== false;
      if (tag.startsWith("I2_")) return p.I2_RESTART !== false;
      if (tag in p) return p[tag] !== false;
      return true;
    },
    syncFromRemote,
    saveAdminConfig,
    resetAdminConfig
  };
})();
