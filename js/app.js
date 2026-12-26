(function () {
  let activeScreen = "home";
  let toastTimer = null;

  function showScreen(name, opts = {}) {
    if (activeScreen === "classic" && name !== "classic") window.BJB.ClassicMode.leave();
    if (activeScreen === "gate" && name !== "gate") window.BJB.GateMode.leave();
    if (activeScreen === "island" && name !== "island") window.BJB.MetaIsland.leave();

    activeScreen = name;
    document.querySelectorAll(".screen").forEach((el) => el.classList.remove("active"));
    document.getElementById(`screen-${name}`).classList.add("active");

    document.getElementById("btn-nav-home").classList.toggle("hidden", name === "home");

    if (name === "classic") window.BJB.ClassicMode.enter(!opts.endless, opts.stageNum || null);
    if (name === "gate") window.BJB.GateMode.enter(opts.levelNum || null);
    if (name === "island") window.BJB.MetaIsland.enter();

    refreshHud();
    refreshBoosterBadges();
    window.BJB.AdManager.syncBanner(false);
  }

  function refreshHud() {
    const st = window.BJB.Storage.state;
    const totalLvls = window.BJB.RemoteConfig?.get?.()?.liveOps?.totalLevels || 5050;
    const classicLvl = Math.min(totalLvls, st.classicLevelUnlocked || 1);
    const gateLvl = Math.min(totalLvls, st.gateLevelUnlocked || 1);

    const p = st.profile || { mode: "guest", playerId: "BJB-GUEST", displayName: "Guest Player", linkedId: "" };
    const nameEl = document.getElementById("home-player-name");
    const idEl = document.getElementById("home-player-id");
    const authEl = document.getElementById("home-auth-pill");
    if (nameEl) nameEl.textContent = p.displayName || "Guest Player";
    if (idEl) {
      idEl.textContent = p.mode === "linked" && p.linkedId ? `${p.linkedId} • ${p.playerId}` : `ID: ${p.playerId} • Instant Play`;
    }
    if (authEl) {
      authEl.textContent = p.mode === "linked" && p.linkedId ? "LINKED" : "GUEST";
      authEl.className = `mode-pill ${p.mode === "linked" && p.linkedId ? "gold-pill" : "cyan-pill"}`;
    }

    document.getElementById("hud-coins").textContent = st.coins;
    document.getElementById("hud-stars").textContent = st.stars;
    document.getElementById("home-best-classic").textContent = st.highScoreClassic;
    document.getElementById("home-classic-level").textContent = classicLvl;
    document.getElementById("home-classic-btn-lvl").textContent = classicLvl;
    document.getElementById("home-gate-level").textContent = gateLvl;
    document.getElementById("home-gate-btn-lvl").textContent = gateLvl;
    document.getElementById("home-piggy-coins").textContent = `${st.piggyCoins} / 300`;

    const totalIsland = st.island.reduce((a, b) => a + b, 0);
    document.getElementById("home-island-status").textContent = `${totalIsland} / 15 Landmarks Built`;

    document.getElementById("home-noads-cta").classList.toggle("hidden", st.removeAds);

    const today = window.BJB.Storage.todayStr();
    document.getElementById("badge-streak").classList.toggle("hidden", st.streak.lastClaimDate === today);
    document.getElementById("badge-wheel").classList.toggle("hidden", st.wheel.freeUsed);

    const soundBtn = document.getElementById("btn-sound-toggle");
    const svg = window.BJB.Icons?.SVG;
    if (svg) {
      soundBtn.innerHTML = `<span class="svg-ico">${st.soundEnabled ? svg.soundOn : svg.soundOff}</span>`;
    }
  }

  function refreshBoosterBadges() {
    const b = window.BJB.Storage.state.boosters;
    Object.keys(b).forEach((key) => {
      const el = document.getElementById(`cnt-${key}`);
      if (!el) return;
      const count = b[key];
      if (count > 0) {
        el.textContent = count;
        el.classList.remove("ad-needed");
      } else {
        el.textContent = "AD";
        el.classList.add("ad-needed");
      }
    });
  }

  function applyTheme(skinId) {
    if (skinId === "neon") {
      document.body.removeAttribute("data-theme");
    } else {
      document.body.setAttribute("data-theme", skinId);
    }
    if (activeScreen === "classic") window.BJB.ClassicMode.refreshVisuals();
  }

  function openModal(id) {
    const el = document.getElementById(id);
    el.classList.remove("hidden");
    el.setAttribute("aria-hidden", "false");
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    el.classList.add("hidden");
    el.setAttribute("aria-hidden", "true");
  }

  function toast(msg) {
    const box = document.getElementById("toast-box");
    box.textContent = msg;
    box.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.add("hidden"), 2500);
  }

  function showResultModal({ won, badgeText, title, subtitle, coins, stars, piggy, canRevive, reviveLabel, onRevive, onPrimary, onHome }) {
    const pill = document.getElementById("result-badge-pill");
    pill.textContent = badgeText || (won ? "LEVEL CLEARED" : "OUT OF MOVES");
    pill.className = `mode-pill ${won ? "gold-pill" : "violet-pill"}`;
    document.getElementById("result-title").textContent = title;
    document.getElementById("result-subtitle").textContent = subtitle;
    document.getElementById("result-coins").textContent = coins;
    document.getElementById("result-stars").textContent = stars;
    document.getElementById("result-piggy").textContent = piggy;
    document.getElementById("result-rewards-box").classList.toggle("hidden", coins === 0 && stars === 0);

    const reviveBtn = document.getElementById("btn-result-revive");
    const multBtn = document.getElementById("btn-result-3x");
    const primaryBtn = document.getElementById("btn-result-primary");
    const homeBtn = document.getElementById("btn-result-home");

    reviveBtn.classList.toggle("hidden", !canRevive);
    reviveBtn.textContent = reviveLabel || "Watch Ad: Second Chance";
    multBtn.classList.toggle("hidden", !(won && coins > 0));
    primaryBtn.textContent = won ? "Next Level" : "Play Again";

    reviveBtn.onclick = () => {
      window.BJB.AdManager.requestRewarded(
        "R1_SECOND_CHANCE",
        { icon: "play", title: "Second Chance Revive", desc: "Watch a short video to rescue your run and keep your streak!" },
        () => {
          closeModal("modal-result");
          if (onRevive) onRevive();
        }
      );
    };

    multBtn.onclick = () => {
      window.BJB.AdManager.requestRewarded(
        "R2_3X_COINS",
        { icon: "coin", title: "3x Coin Bonus", desc: `Triple your reward to +${coins * 3} coins!` },
        () => {
          const extra = coins * 2;
          window.BJB.Storage.addCoins(extra);
          document.getElementById("result-coins").textContent = coins * 3;
          multBtn.classList.add("hidden");
          window.BJB.Audio.coin();
          toast(`+${extra} Bonus Coins claimed!`);
        }
      );
    };

    primaryBtn.onclick = () => {
      closeModal("modal-result");
      if (onPrimary) onPrimary();
    };

    homeBtn.onclick = () => {
      closeModal("modal-result");
      if (onHome) onHome();
    };

    openModal("modal-result");
  }

  const PAGE_SIZE = 50;
  const CHAPTER_THEMES = [
    "Neon Docks",
    "Cyber Plaza",
    "Quantum Vault",
    "Prism Spire",
    "Aurora Citadel",
    "Solar Grid",
    "Eclipse Core",
    "Titan Sector",
    "Vortex District",
    "Apex Summit"
  ];
  let pickerMode = "gate";
  let pickerPage = 0;

  function openLevelPicker(mode = "gate") {
    pickerMode = mode;
    const st = window.BJB.Storage.state;
    const live = window.BJB.RemoteConfig?.get?.()?.liveOps;
    const totalLevels = Math.max(5000, live?.totalLevels || 5050);
    const unlockAll = Boolean(live?.unlockAllLevelsForTesting);
    const actualUnlocked = mode === "classic" ? st.classicLevelUnlocked || 1 : st.gateLevelUnlocked || 1;
    const unlocked = unlockAll ? totalLevels : actualUnlocked;

    document.getElementById("levels-modal-title").textContent =
      mode === "classic"
        ? `Classic Stages (${totalLevels.toLocaleString()})`
        : `Color Gate Saga (${totalLevels.toLocaleString()})`;

    const totalPages = Math.ceil(totalLevels / PAGE_SIZE);
    pickerPage = Math.min(totalPages - 1, Math.floor((actualUnlocked - 1) / PAGE_SIZE));

    const sel = document.getElementById("level-chapter-select");
    sel.innerHTML = "";
    for (let p = 0; p < totalPages; p++) {
      const start = p * PAGE_SIZE + 1;
      const end = Math.min(totalLevels, (p + 1) * PAGE_SIZE);
      const chName = CHAPTER_THEMES[p % CHAPTER_THEMES.length];
      const opt = document.createElement("option");
      opt.value = String(p);
      opt.textContent = `Ch. ${p + 1}: ${chName} (${start}-${end})`;
      sel.appendChild(opt);
    }

    function renderPage(pageIdx) {
      pickerPage = Math.max(0, Math.min(totalPages - 1, pageIdx));
      sel.value = String(pickerPage);
      const chName = CHAPTER_THEMES[pickerPage % CHAPTER_THEMES.length];
      document.querySelector("#saga-chapter-banner .chapter-eyebrow").textContent = `CHAPTER ${pickerPage + 1}`;
      document.getElementById("saga-chapter-name").textContent = chName;

      const grid = document.getElementById("gate-levels-grid");
      grid.innerHTML = "";
      const start = pickerPage * PAGE_SIZE + 1;
      const end = Math.min(totalLevels, start + PAGE_SIZE - 1);
      const svg = window.BJB.Icons.SVG;

      for (let i = start; i <= end; i++) {
        const btn = document.createElement("button");
        const locked = !unlockAll && i > unlocked;
        const completed = i < actualUnlocked;
        const isCurrent = i === actualUnlocked;
        const isBoss = i % 5 === 0;
        btn.className = `lvl-btn ${locked ? "locked" : ""} ${isCurrent ? "current" : ""} ${isBoss ? "boss" : ""}`;
        btn.disabled = locked;

        if (locked) {
          btn.innerHTML = `<span>${i}</span><span class="svg-ico sm">${svg.lock}</span>`;
        } else if (isBoss) {
          btn.innerHTML = `<span>${i}</span><span class="lvl-sub"><span class="svg-ico sm" style="width:12px;height:12px;">${svg.crown}</span> BOSS</span>`;
        } else if (completed) {
          btn.innerHTML = `<span>${i}</span><span class="lvl-stars">★★★</span>`;
        } else {
          btn.innerHTML = `<span>${i}</span><span class="lvl-sub">${isCurrent ? "PLAY" : "OPEN"}</span>`;
        }

        btn.onclick = () => {
          closeModal("modal-gate-levels");
          if (pickerMode === "classic") {
            window.BJB.ClassicMode.openStage(i);
          } else {
            window.BJB.GateMode.openLevel(i);
          }
        };
        grid.appendChild(btn);
      }
    }

    sel.onchange = () => renderPage(Number(sel.value));
    document.getElementById("btn-lvl-prev").onclick = () => renderPage(pickerPage - 1);
    document.getElementById("btn-lvl-next").onclick = () => renderPage(pickerPage + 1);
    const jumpInput = document.getElementById("level-jump-input");
    const doJump = () => {
      const raw = Number(jumpInput.value);
      if (!raw || raw < 1 || raw > totalLevels) {
        toast(`Enter 1 – ${totalLevels}`);
        return;
      }
      if (!unlockAll && raw > unlocked) {
        toast(`Level ${raw} locked! (Enable Unlock All in Admin to test)`);
        renderPage(Math.floor((raw - 1) / PAGE_SIZE));
        return;
      }
      closeModal("modal-gate-levels");
      if (pickerMode === "classic") {
        window.BJB.ClassicMode.openStage(raw);
      } else {
        window.BJB.GateMode.openLevel(raw);
      }
    };
    document.getElementById("btn-lvl-jump").onclick = doJump;
    jumpInput.onkeydown = (ev) => {
      if (ev.key === "Enter") doJump();
    };

    renderPage(pickerPage);
    openModal("modal-gate-levels");
  }

  window.BJB = window.BJB || {};
  window.BJB.UI = {
    showScreen,
    refreshHud,
    refreshBoosterBadges,
    applyTheme,
    openModal,
    closeModal,
    toast,
    showResultModal
  };

  window.addEventListener("DOMContentLoaded", async () => {
    const rc = await window.BJB.RemoteConfig.syncFromRemote();
    if (rc.liveOps?.maintenanceMode) {
      document.getElementById("maintenance-msg").textContent = rc.liveOps.maintenanceMessage || "Maintenance in progress.";
      document.getElementById("maintenance-overlay").classList.remove("hidden");
      return;
    }
    const annEl = document.getElementById("home-announcement-bar");
    if (rc.liveOps?.announcement) {
      annEl.textContent = `📢 ${rc.liveOps.announcement}`;
      annEl.classList.remove("hidden");
    } else if (rc.liveOps?.doubleCoinEvent) {
      annEl.textContent = "🔥 2x DOUBLE COIN EVENT LIVE NOW!";
      annEl.classList.remove("hidden");
    }
    const quickStarter = document.getElementById("btn-quick-starter");
    if (quickStarter && rc.liveOps?.starterPackPrice) {
      quickStarter.textContent = rc.liveOps.starterPackPrice;
    }

    window.BJB.Icons.hydrateIcons();
    await window.BJB.AdBridge.init();
    applyTheme(window.BJB.Storage.state.activeSkin || "neon");
    refreshHud();
    refreshBoosterBadges();
    window.BJB.ShopAndEvents.bindEvents();
    window.BJB.AdManager.syncBanner(false);

    // Navigation & home listeners
    document.getElementById("btn-nav-home").addEventListener("click", () => {
      window.BJB.Audio.button();
      showScreen("home");
    });
    document.getElementById("btn-play-classic").addEventListener("click", () => {
      window.BJB.Audio.button();
      showScreen("classic", { endless: false });
    });
    document.getElementById("btn-play-classic-endless").addEventListener("click", () => {
      window.BJB.Audio.button();
      showScreen("classic", { endless: true });
    });
    document.getElementById("btn-play-gate").addEventListener("click", () => {
      window.BJB.Audio.button();
      showScreen("gate");
    });
    document.getElementById("btn-open-island").addEventListener("click", () => {
      window.BJB.Audio.button();
      showScreen("island");
    });
    document.getElementById("btn-classic-levels").addEventListener("click", () => {
      window.BJB.Audio.button();
      openLevelPicker("classic");
    });
    document.getElementById("btn-gate-levels").addEventListener("click", () => {
      window.BJB.Audio.button();
      openLevelPicker("gate");
    });

    // Retention & Shop modals
    document.getElementById("btn-open-profile").addEventListener("click", () => {
      window.BJB.Audio.button();
      window.BJB.ShopAndEvents.openProfile();
    });
    document.getElementById("pill-coins").addEventListener("click", () => {
      window.BJB.Audio.button();
      window.BJB.ShopAndEvents.openShop();
    });
    document.getElementById("btn-open-shop").addEventListener("click", () => {
      window.BJB.Audio.button();
      window.BJB.ShopAndEvents.openShop();
    });
    document.getElementById("btn-piggy-open").addEventListener("click", () => {
      window.BJB.Audio.button();
      window.BJB.ShopAndEvents.openShop();
    });
    document.getElementById("btn-quick-starter").addEventListener("click", () => {
      window.BJB.Audio.button();
      window.BJB.ShopAndEvents.openShop();
    });
    document.getElementById("btn-open-wheel").addEventListener("click", () => {
      window.BJB.Audio.button();
      window.BJB.ShopAndEvents.openWheel();
    });
    document.getElementById("btn-open-streak").addEventListener("click", () => {
      window.BJB.Audio.button();
      window.BJB.ShopAndEvents.openStreak();
    });
    document.getElementById("btn-open-quests").addEventListener("click", () => {
      window.BJB.Audio.button();
      window.BJB.ShopAndEvents.openQuests();
    });
    document.getElementById("btn-mystery-box").addEventListener("click", () => {
      window.BJB.Audio.button();
      window.BJB.ShopAndEvents.openMysteryBox();
    });

    document.getElementById("btn-sound-toggle").addEventListener("click", () => {
      const st = window.BJB.Storage.state;
      st.soundEnabled = !st.soundEnabled;
      window.BJB.Storage.save();
      refreshHud();
      if (st.soundEnabled) window.BJB.Audio.button();
    });

    document.querySelectorAll(".close-modal").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.BJB.Audio.button();
        closeModal(btn.dataset.close);
      });
    });

    // Trigger App Open Ad (O1) on Session 2+
    await window.BJB.AdManager.maybeShowAppOpen(false);
  });
})();
