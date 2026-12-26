/**
 * RemoteConfig: Read-only live configuration client for Block Jam Blitz.
 * Priority order:
 * 1) Live HTTPS remote_config.json (updated externally by remote live-ops config)
 * 2) Cached device remote config in localStorage ("bjb_remote_config_cache_v1")
 * 3) Built-in defaults
 */
(function () {
  const REMOTE_LS_KEY = "bjb_remote_config_cache_v1";
  const REMOTE_CONFIG_URL = "https://raw.githubusercontent.com/mylovevmchaudhary-svg/block-jam-blitz/main/remote_config.json";

  const DEFAULT_CONFIG = {
    version: 1,
    updatedAt: "2026-12-26T12:00:00.000Z",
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
      reviveExtraMoves: 6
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

  function loadCachedConfig() {
    try {
      const raw = localStorage.getItem(REMOTE_LS_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  let activeConfig = deepMerge(DEFAULT_CONFIG, loadCachedConfig());

  async function syncFromRemote() {
    const isLocalDev =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1" ||
      window.location.protocol === "file:";
    const targetUrl = isLocalDev ? "" : REMOTE_CONFIG_URL;
    if (!targetUrl) {
      activeConfig = deepMerge(DEFAULT_CONFIG, loadCachedConfig());
      return activeConfig;
    }
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 3500);
      const res = await fetch(`${targetUrl}?t=${Date.now()}`, { cache: "no-store", signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        activeConfig = deepMerge(DEFAULT_CONFIG, json);
        localStorage.setItem(REMOTE_LS_KEY, JSON.stringify(activeConfig));
      }
    } catch (_) {
      activeConfig = deepMerge(DEFAULT_CONFIG, loadCachedConfig());
    }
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
    syncFromRemote
  };
})();
