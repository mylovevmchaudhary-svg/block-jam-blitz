(function () {
  const SAVE_KEY = "bjb_save_v1";

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function defaultState() {
    const now = Date.now();
    return {
      coins: 250,
      stars: 1,
      piggyCoins: 45,
      highScoreClassic: 0,
      classicLevelUnlocked: 1,
      gateLevelUnlocked: 1,
      boosters: {
        rotate: 2,
        hammer: 1,
        bomb: 1,
        undo: 2,
        freeze: 2,
        gateHammer: 1,
        magnet: 1
      },
      island: [0, 0, 0, 0, 0],
      unlockedSkins: ["neon"],
      activeSkin: "neon",
      removeAds: false,
      starterBought: false,
      sessionCount: 0,
      firstInstallAt: now,
      levelsCompletedTotal: 0,
      streak: {
        day: 0,
        lastClaimDate: ""
      },
      wheel: {
        date: todayStr(),
        freeUsed: false,
        adSpinsUsed: 0
      },
      quests: {
        date: todayStr(),
        linesCleared: 0,
        gateCleared: 0,
        feversTriggered: 0,
        adsWatched: 0,
        claimed: []
      },
      adStats: {
        totalRevenue: 0,
        rewardedCount: 0,
        interstitialCount: 0,
        bannerImpressions: 0,
        appOpenCount: 0,
        logs: []
      },
      soundEnabled: true
    };
  }

  function load() {
    const def = defaultState();
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      return {
        ...def,
        ...parsed,
        boosters: { ...def.boosters, ...(parsed.boosters || {}) },
        streak: { ...def.streak, ...(parsed.streak || {}) },
        wheel: { ...def.wheel, ...(parsed.wheel || {}) },
        quests: { ...def.quests, ...(parsed.quests || {}) },
        adStats: { ...def.adStats, ...(parsed.adStats || {}) },
        island: Array.isArray(parsed.island) && parsed.island.length === 5 ? parsed.island : def.island,
        unlockedSkins: Array.isArray(parsed.unlockedSkins) ? parsed.unlockedSkins : def.unlockedSkins
      };
    } catch (_) {
      return def;
    }
  }

  const state = load();
  state.sessionCount += 1;

  // Daily reset check for Wheel & Quests
  const t = todayStr();
  if (state.wheel.date !== t) {
    state.wheel = { date: t, freeUsed: false, adSpinsUsed: 0 };
  }
  if (state.quests.date !== t) {
    state.quests = { date: t, linesCleared: 0, gateCleared: 0, feversTriggered: 0, adsWatched: 0, claimed: [] };
  }

  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  save();

  window.BJB = window.BJB || {};
  window.BJB.Storage = {
    state,
    todayStr,
    save,
    addCoins(amount) {
      state.coins = Math.max(0, state.coins + Math.round(amount));
      save();
      window.BJB.UI?.refreshHud();
    },
    addStars(amount) {
      state.stars = Math.max(0, state.stars + Math.round(amount));
      save();
      window.BJB.UI?.refreshHud();
    },
    addPiggy(amount) {
      state.piggyCoins = Math.min(300, state.piggyCoins + Math.round(amount));
      save();
    },
    incrementQuest(key, amount = 1) {
      if (state.quests.date !== todayStr()) {
        state.quests = { date: todayStr(), linesCleared: 0, gateCleared: 0, feversTriggered: 0, adsWatched: 0, claimed: [] };
      }
      if (typeof state.quests[key] === "number") {
        state.quests[key] += amount;
        save();
      }
    },
    resetAll() {
      const fresh = defaultState();
      fresh.sessionCount = 1;
      Object.keys(state).forEach((k) => delete state[k]);
      Object.assign(state, fresh);
      save();
    }
  };
})();
