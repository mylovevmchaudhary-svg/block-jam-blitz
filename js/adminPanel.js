(function () {
  const PLACEMENT_LABELS = {
    R1_SECOND_CHANCE: "R1: Second Chance Revive (Rewarded)",
    R2_3X_COINS: "R2: 3x End-Level Coins (Rewarded)",
    R3_BOOSTER: "R3: Free Booster Refill (Rewarded)",
    R4_SPIN_WHEEL: "R4: Lucky Wheel Extra Spins (Rewarded)",
    R5_MYSTERY_BOX: "R5: Golden Mystery Crate (Rewarded)",
    R6_META_HELPER: "R6: Island Upgrade Helper (Rewarded)",
    I1_LEVEL_END: "I1: Level End / Transition (Interstitial)",
    I2_RESTART: "I2: Manual Restart (Interstitial)",
    B1_BANNER: "B1: Bottom Adaptive Banner",
    O1_APP_OPEN: "O1: App Open Ad (Session 2+)"
  };

  let toastTimer = null;

  function showToast(msg) {
    const el = document.getElementById("admin-toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 2500);
  }

  function loadPlayerTelemetry() {
    try {
      const raw = localStorage.getItem("bjb_save_v1");
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function renderTelemetry() {
    const save = loadPlayerTelemetry();
    const kpiGrid = document.getElementById("admin-kpi-grid");
    const summaryEl = document.getElementById("admin-player-summary");
    const logsEl = document.getElementById("admin-ad-logs");

    const stats = save?.adStats || {
      totalRevenue: 0,
      rewardedCount: 0,
      interstitialCount: 0,
      bannerImpressions: 0,
      appOpenCount: 0,
      logs: []
    };

    const kpis = [
      ["Est. Ad Revenue (Sim)", `$${(stats.totalRevenue || 0).toFixed(3)}`],
      ["Rewarded Views (R1–R6)", stats.rewardedCount || 0],
      ["Interstitials (I1–I2)", stats.interstitialCount || 0],
      ["Banner Impressions (B1)", stats.bannerImpressions || 0],
      ["App Open Ads (O1)", stats.appOpenCount || 0],
      ["Total Levels/Runs Done", save?.levelsCompletedTotal || 0]
    ];

    kpiGrid.innerHTML = kpis
      .map(([lbl, val]) => `<div class="kpi-card"><span>${lbl}</span><strong>${val}</strong></div>`)
      .join("");

    if (!save) {
      summaryEl.innerHTML = `<div class="kv-row"><span>Status</span><strong>No game session recorded on this browser yet</strong></div>`;
    } else {
      const islandBuilt = (save.island || []).reduce((a, b) => a + b, 0);
      const rows = [
        ["Coins Balance", `${save.coins} 🪙`],
        ["Island Stars", `${save.stars} ⭐`],
        ["Classic High Score", save.highScoreClassic || 0],
        ["Classic Stage Unlocked", `Stage ${save.classicLevelUnlocked || 1} / 5,050`],
        ["Color Gate Unlocked", `Level ${save.gateLevelUnlocked || 1} / 5,050`],
        ["Island Progress", `${islandBuilt} / 15 Tiers`],
        ["Remove Ads IAP", save.removeAds ? "OWNED ✓" : "Free User"],
        ["Sessions Played", save.sessionCount || 1]
      ];
      summaryEl.innerHTML = rows
        .map(([k, v]) => `<div class="kv-row"><span>${k}</span><strong>${v}</strong></div>`)
        .join("");
    }

    logsEl.innerHTML =
      (stats.logs || []).map((l) => `<div class="log-item">${l}</div>`).join("") ||
      `<div class="log-item">Play a round in index.html to see live ad events here.</div>`;
  }

  function populateForm() {
    const cfg = window.BJB.RemoteConfig.get();
    document.getElementById("cfg-appId").value = cfg.admob.appId;
    document.getElementById("cfg-banner").value = cfg.admob.banner;
    document.getElementById("cfg-interstitial").value = cfg.admob.interstitial;
    document.getElementById("cfg-rewarded").value = cfg.admob.rewarded;
    document.getElementById("cfg-appOpen").value = cfg.admob.appOpen;
    document.getElementById("cfg-testMode").checked = Boolean(cfg.admob.testMode);

    const tGrid = document.getElementById("placements-toggles");
    tGrid.innerHTML = "";
    Object.keys(PLACEMENT_LABELS).forEach((key) => {
      const lbl = document.createElement("label");
      lbl.className = "checkbox-row";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.dataset.placement = key;
      cb.checked = cfg.placements[key] !== false;
      const span = document.createElement("span");
      span.textContent = PLACEMENT_LABELS[key];
      lbl.appendChild(cb);
      lbl.appendChild(span);
      tGrid.appendChild(lbl);
    });

    document.getElementById("cfg-graceSec").value = cfg.guardrails.gracePeriodSec;
    document.getElementById("cfg-graceLevels").value = cfg.guardrails.graceLevels;
    document.getElementById("cfg-interCooldown").value = cfg.guardrails.interstitialCooldownSec;
    document.getElementById("cfg-shieldSec").value = cfg.guardrails.postRewardedShieldSec;
    document.getElementById("cfg-interFreq").value = cfg.guardrails.interstitialFreq;

    document.getElementById("cfg-doubleCoin").checked = Boolean(cfg.liveOps.doubleCoinEvent);
    document.getElementById("cfg-maintMode").checked = Boolean(cfg.liveOps.maintenanceMode);
    document.getElementById("cfg-maintMsg").value = cfg.liveOps.maintenanceMessage || "";
    document.getElementById("cfg-announcement").value = cfg.liveOps.announcement || "";
    document.getElementById("cfg-starterPrice").value = cfg.liveOps.starterPackPrice;
    document.getElementById("cfg-removeAdsPrice").value = cfg.liveOps.removeAdsPrice;
    document.getElementById("cfg-minVersion").value = cfg.liveOps.minSupportedVersion;
    document.getElementById("cfg-totalLevels").value = cfg.liveOps.totalLevels || 5050;
    document.getElementById("cfg-difficultyMode").value = cfg.liveOps.difficultyMode || "hard";
    document.getElementById("cfg-maxRevives").value = cfg.liveOps.maxRevivesPerLevel ?? 2;
    document.getElementById("cfg-reviveSecs").value = cfg.liveOps.reviveExtraSeconds ?? 20;
    document.getElementById("cfg-reviveMoves").value = cfg.liveOps.reviveExtraMoves ?? 6;
    document.getElementById("cfg-unlockAll").checked = Boolean(cfg.liveOps.unlockAllLevelsForTesting);

    refreshJsonPreview(cfg);
  }

  function readFormIntoConfig() {
    const placements = {};
    document.querySelectorAll("input[data-placement]").forEach((cb) => {
      placements[cb.dataset.placement] = cb.checked;
    });

    return {
      version: 1,
      admob: {
        appId: document.getElementById("cfg-appId").value.trim(),
        banner: document.getElementById("cfg-banner").value.trim(),
        interstitial: document.getElementById("cfg-interstitial").value.trim(),
        rewarded: document.getElementById("cfg-rewarded").value.trim(),
        appOpen: document.getElementById("cfg-appOpen").value.trim(),
        testMode: document.getElementById("cfg-testMode").checked
      },
      placements,
      guardrails: {
        gracePeriodSec: Math.max(0, Number(document.getElementById("cfg-graceSec").value) || 0),
        graceLevels: Math.max(0, Number(document.getElementById("cfg-graceLevels").value) || 0),
        interstitialCooldownSec: Math.max(15, Number(document.getElementById("cfg-interCooldown").value) || 90),
        postRewardedShieldSec: Math.max(0, Number(document.getElementById("cfg-shieldSec").value) || 120),
        interstitialFreq: Math.max(1, Number(document.getElementById("cfg-interFreq").value) || 2)
      },
      liveOps: {
        doubleCoinEvent: document.getElementById("cfg-doubleCoin").checked,
        maintenanceMode: document.getElementById("cfg-maintMode").checked,
        maintenanceMessage: document.getElementById("cfg-maintMsg").value.trim(),
        announcement: document.getElementById("cfg-announcement").value.trim(),
        starterPackPrice: document.getElementById("cfg-starterPrice").value.trim(),
        removeAdsPrice: document.getElementById("cfg-removeAdsPrice").value.trim(),
        minSupportedVersion: document.getElementById("cfg-minVersion").value.trim(),
        totalLevels: Math.max(5000, Number(document.getElementById("cfg-totalLevels").value) || 5050),
        difficultyMode: document.getElementById("cfg-difficultyMode").value || "hard",
        maxRevivesPerLevel: Math.max(1, Number(document.getElementById("cfg-maxRevives").value) || 2),
        reviveExtraSeconds: Math.max(5, Number(document.getElementById("cfg-reviveSecs").value) || 20),
        reviveExtraMoves: Math.max(2, Number(document.getElementById("cfg-reviveMoves").value) || 6),
        unlockAllLevelsForTesting: document.getElementById("cfg-unlockAll").checked
      }
    };
  }

  function refreshJsonPreview(cfg) {
    document.getElementById("json-preview").textContent = JSON.stringify(cfg, null, 2);
    document.getElementById("last-updated-label").textContent = `Last saved: ${new Date(cfg.updatedAt).toLocaleString()}`;
  }

  window.addEventListener("DOMContentLoaded", () => {
    populateForm();
    renderTelemetry();

    const titles = {
      overview: "Analytics & Player Telemetry",
      ads: "AdMob Unit IDs & Placement Kill-Switches",
      guardrails: "Anti-Churn & Policy Guardrails",
      liveops: "Live-Ops Events & Economy",
      export: "Remote JSON Export & Publishing"
    };

    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
        document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        const tab = btn.dataset.tab;
        document.getElementById(`tab-${tab}`).classList.add("active");
        document.getElementById("tab-title").textContent = titles[tab];
        if (tab === "export") {
          refreshJsonPreview(readFormIntoConfig());
        }
        if (tab === "overview") renderTelemetry();
      });
    });

    document.getElementById("btn-save-all").addEventListener("click", () => {
      const saved = window.BJB.RemoteConfig.saveAdminConfig(readFormIntoConfig());
      refreshJsonPreview(saved);
      showToast("✅ Config saved & pushed live to game!");
    });

    document.getElementById("btn-refresh-stats").addEventListener("click", () => {
      renderTelemetry();
      showToast("🔄 Telemetry refreshed");
    });

    document.getElementById("btn-download-json").addEventListener("click", () => {
      const saved = window.BJB.RemoteConfig.saveAdminConfig(readFormIntoConfig());
      refreshJsonPreview(saved);
      const blob = new Blob([JSON.stringify(saved, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "remote_config.json";
      a.click();
      URL.revokeObjectURL(a.href);
      showToast("⬇ Downloaded remote_config.json");
    });

    document.getElementById("btn-copy-json").addEventListener("click", async () => {
      const json = JSON.stringify(readFormIntoConfig(), null, 2);
      try {
        await navigator.clipboard.writeText(json);
        showToast("📋 JSON copied to clipboard!");
      } catch (_) {
        showToast("Select and copy from preview box.");
      }
    });

    document.getElementById("btn-reset-cfg").addEventListener("click", () => {
      const reset = window.BJB.RemoteConfig.resetAdminConfig();
      populateForm();
      refreshJsonPreview(reset);
      showToast("↺ Admin config reset to defaults");
    });

    document.getElementById("btn-admin-bypass-grace").addEventListener("click", () => {
      try {
        const raw = localStorage.getItem("bjb_save_v1");
        const save = raw ? JSON.parse(raw) : {};
        save.firstInstallAt = Date.now() - 600000;
        save.levelsCompletedTotal = Math.max(save.levelsCompletedTotal || 0, 5);
        localStorage.setItem("bjb_save_v1", JSON.stringify(save));
        renderTelemetry();
        showToast("⚡ Grace Period bypassed for ad testing!");
      } catch (_) {}
    });

    document.getElementById("btn-admin-clear-save").addEventListener("click", () => {
      localStorage.removeItem("bjb_save_v1");
      renderTelemetry();
      showToast("🗑️ Player save cleared! Reload game to start fresh.");
    });
  });
})();
