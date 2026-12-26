(function () {
  const SKINS = [
    { id: "neon", name: "Cyber Neon", cost: 0, desc: "Electric dark arcade palette" },
    { id: "royal", name: "Royal Gold", cost: 300, desc: "Luxury purple & gold aesthetic" },
    { id: "candy", name: "Candy Pop", cost: 450, desc: "Vibrant pastel puzzle blocks" },
    { id: "emerald", name: "Emerald Matrix", cost: 600, desc: "Deep cyber-green grid glow" }
  ];

  const WHEEL_SLICES = [
    { label: "+40 🪙", color: "#3b82f6", apply: (S) => S.addCoins(40) },
    { label: "+1 Rotate", color: "#8b5cf6", apply: (S) => { S.state.boosters.rotate += 1; S.save(); } },
    { label: "+120 🪙", color: "#10b981", apply: (S) => S.addCoins(120) },
    { label: "+1 Hammer", color: "#f43f5e", apply: (S) => { S.state.boosters.hammer += 1; S.save(); } },
    { label: "+1 ⭐", color: "#06b6d4", apply: (S) => S.addStars(1) },
    { label: "+1 Bomb", color: "#ec4899", apply: (S) => { S.state.boosters.bomb += 1; S.save(); } },
    { label: "300 🪙!", color: "#f59e0b", apply: (S) => S.addCoins(300) },
    { label: "+1 Freeze", color: "#6366f1", apply: (S) => { S.state.boosters.freeze += 1; S.save(); } }
  ];

  const STREAK_REWARDS = [
    { label: "+50 🪙", grant: (S) => S.addCoins(50) },
    { label: "+80 🪙", grant: (S) => S.addCoins(80) },
    { label: "+1 Rotate +1 Freeze", grant: (S) => { S.state.boosters.rotate++; S.state.boosters.freeze++; S.save(); } },
    { label: "+150 🪙", grant: (S) => S.addCoins(150) },
    { label: "+2 ⭐", grant: (S) => S.addStars(2) },
    { label: "+200 🪙 +1 Hammer", grant: (S) => { S.addCoins(200); S.state.boosters.hammer++; S.save(); } },
    { label: "+400 🪙 +2 ⭐", grant: (S) => { S.addCoins(400); S.addStars(2); } }
  ];

  let wheelAngle = 0;
  let spinning = false;

  // ==================== SHOP & SKINS ====================
  function renderShop() {
    const st = window.BJB.Storage.state;
    const container = document.getElementById("shop-content");
    container.innerHTML = "";

    const starterPrice = window.BJB.RemoteConfig?.get?.()?.liveOps?.starterPackPrice || "₹149 / $2.99";
    const removeAdsPrice = window.BJB.RemoteConfig?.get?.()?.liveOps?.removeAdsPrice || "₹99 / $1.99";

    // Starter Pack
    if (!st.starterBought) {
      container.appendChild(
        shopRow(
          "Starter Bundle (Best Value)",
          "Remove Forced Ads + 1,000 Coins + 3x All Boosters + Royal Skin",
          starterPrice,
          "btn-gold",
          () => {
            st.starterBought = true;
            st.removeAds = true;
            st.coins += 1000;
            Object.keys(st.boosters).forEach((k) => (st.boosters[k] += 3));
            if (!st.unlockedSkins.includes("royal")) st.unlockedSkins.push("royal");
            window.BJB.Storage.save();
            window.BJB.AdManager.syncBanner();
            window.BJB.Audio.win();
            window.BJB.UI.refreshHud();
            window.BJB.UI.toast("Starter Bundle activated! Forced Ads removed.");
            renderShop();
          }
        )
      );
    }

    // Remove Forced Ads
    container.appendChild(
      shopRow(
        "Remove Forced Ads",
        "Turns off all forced ad breaks & banners. Bonus Reward Ads remain optional.",
        st.removeAds ? "OWNED" : removeAdsPrice,
        st.removeAds ? "btn-ghost" : "btn-primary",
        () => {
          if (st.removeAds) return;
          st.removeAds = true;
          window.BJB.Storage.save();
          window.BJB.AdManager.syncBanner();
          window.BJB.Audio.coin();
          window.BJB.UI.refreshHud();
          window.BJB.UI.toast("Forced Ads permanently removed!");
          renderShop();
        },
        st.removeAds
      )
    );

    // Piggy Bank
    const piggyReady = st.piggyCoins >= 150;
    container.appendChild(
      shopRow(
        `Piggy Bank (${st.piggyCoins}/300 Coins)`,
        piggyReady ? "Ready to break open!" : "Play levels to fill at least 150 Coins",
        piggyReady ? "Unlock ₹49 / $0.99" : "Locked",
        piggyReady ? "btn-gold" : "btn-ghost",
        () => {
          if (!piggyReady) return;
          const payout = st.piggyCoins;
          st.piggyCoins = 0;
          window.BJB.Storage.addCoins(payout);
          window.BJB.Audio.win();
          window.BJB.UI.toast(`Piggy Bank smashed! +${payout} Coins`);
          renderShop();
        },
        !piggyReady
      )
    );

    // Booster Bundle with Coins
    container.appendChild(
      shopRow(
        "Booster Mega Pack (+2 Each)",
        "Rotate, Smash, Color Bomb, Undo, Freeze, Break & Auto Exit",
        "220 Coins",
        st.coins >= 220 ? "btn-cyan" : "btn-ghost",
        () => {
          if (st.coins < 220) {
            window.BJB.UI.toast("Need 220 Coins!");
            return;
          }
          st.coins -= 220;
          Object.keys(st.boosters).forEach((k) => (st.boosters[k] += 2));
          window.BJB.Storage.save();
          window.BJB.Audio.coin();
          window.BJB.UI.refreshHud();
          window.BJB.UI.refreshBoosterBadges();
          window.BJB.UI.toast("+2 of every Booster added!");
          renderShop();
        },
        st.coins < 220
      )
    );

    // Skins Section
    SKINS.forEach((skin) => {
      const owned = st.unlockedSkins.includes(skin.id);
      const active = st.activeSkin === skin.id;
      const btnLabel = active ? "Equipped" : owned ? "Equip" : `${skin.cost} Coins`;
      const btnCls = active ? "btn-ghost" : owned ? "btn-cyan" : "btn-primary";
      container.appendChild(
        shopRow(`Theme: ${skin.name}`, skin.desc, btnLabel, btnCls, () => {
          if (active) return;
          if (!owned) {
            if (st.coins < skin.cost) {
              window.BJB.UI.toast(`Need ${skin.cost} Coins!`);
              return;
            }
            st.coins -= skin.cost;
            st.unlockedSkins.push(skin.id);
          }
          st.activeSkin = skin.id;
          window.BJB.Storage.save();
          window.BJB.UI.applyTheme(skin.id);
          window.BJB.Audio.coin();
          window.BJB.UI.refreshHud();
          renderShop();
        }, active)
      );
    });
  }

  function shopRow(title, desc, btnText, btnClass, onClick, disabled = false) {
    const div = document.createElement("div");
    div.className = "shop-item";
    div.innerHTML = `<div><h4>${title}</h4><p>${desc}</p></div>`;
    const btn = document.createElement("button");
    btn.className = `btn btn-sm ${btnClass}`;
    btn.textContent = btnText;
    btn.disabled = disabled;
    btn.onclick = onClick;
    div.appendChild(btn);
    return div;
  }

  // ==================== LUCKY WHEEL (R4) ====================
  function drawWheel() {
    const canvas = document.getElementById("wheel-canvas");
    const ctx = canvas.getContext("2d");
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const r = cx - 10;
    const arc = (Math.PI * 2) / WHEEL_SLICES.length;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    WHEEL_SLICES.forEach((slice, i) => {
      const a0 = wheelAngle + i * arc;
      const a1 = a0 + arc;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a0, a1);
      ctx.closePath();
      ctx.fillStyle = slice.color;
      ctx.fill();
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a0 + arc / 2);
      ctx.textAlign = "right";
      ctx.fillStyle = "#fff";
      ctx.font = "900 12px sans-serif";
      ctx.fillText(slice.label, r - 14, 4);
      ctx.restore();
    });

    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fillStyle = "#0f172a";
    ctx.fill();
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  function updateWheelUi() {
    const w = window.BJB.Storage.state.wheel;
    const btn = document.getElementById("btn-spin-wheel");
    const status = document.getElementById("wheel-status-text");

    if (!w.freeUsed) {
      btn.textContent = "Free Daily Spin";
      btn.disabled = spinning;
      status.textContent = "1 Free Spin Ready Today";
    } else if (w.adSpinsUsed < 3) {
      btn.textContent = `Watch Ad for Spin (${3 - w.adSpinsUsed} left)`;
      btn.disabled = spinning;
      status.textContent = `Bonus Ad Spins Left Today: ${3 - w.adSpinsUsed}/3`;
    } else {
      btn.textContent = "Come Back Tomorrow";
      btn.disabled = true;
      status.textContent = "All spins used for today.";
    }
  }

  function spinWheelAction() {
    if (spinning) return;
    const w = window.BJB.Storage.state.wheel;
    if (!w.freeUsed) {
      w.freeUsed = true;
      window.BJB.Storage.save();
      executeSpin();
    } else if (w.adSpinsUsed < 3) {
      window.BJB.AdManager.requestRewarded(
        "R4_SPIN_WHEEL",
        { icon: "wheel", title: "Bonus Wheel Spin", desc: "Watch a short video to spin the Lucky Wheel again!" },
        () => {
          w.adSpinsUsed += 1;
          window.BJB.Storage.save();
          executeSpin();
        }
      );
    }
  }

  function executeSpin() {
    spinning = true;
    updateWheelUi();

    const targetSlice = Math.floor(Math.random() * WHEEL_SLICES.length);
    const arc = (Math.PI * 2) / WHEEL_SLICES.length;
    // Pointer is at -Math.PI / 2 (top)
    const desiredFinal = -Math.PI / 2 - (targetSlice + 0.5) * arc;
    const currentNorm = wheelAngle % (Math.PI * 2);
    const extraSpins = Math.PI * 2 * 6;
    const endAngle = wheelAngle - currentNorm + desiredFinal + extraSpins;
    const startAngle = wheelAngle;
    const start = performance.now();
    const dur = 3000;

    function anim(now) {
      const t = Math.min(1, (now - start) / dur);
      const ease = 1 - Math.pow(1 - t, 3);
      wheelAngle = startAngle + (endAngle - startAngle) * ease;
      drawWheel();
      if (t < 1) {
        requestAnimationFrame(anim);
      } else {
        spinning = false;
        const reward = WHEEL_SLICES[targetSlice];
        reward.apply(window.BJB.Storage);
        window.BJB.Audio.win();
        window.BJB.UI.refreshHud();
        window.BJB.UI.refreshBoosterBadges();
        window.BJB.UI.toast(`🎡 Won ${reward.label}!`);
        updateWheelUi();
      }
    }
    requestAnimationFrame(anim);
  }

  // ==================== 7-DAY STREAK ====================
  function renderStreak() {
    const st = window.BJB.Storage.state;
    const today = window.BJB.Storage.todayStr();
    const alreadyClaimed = st.streak.lastClaimDate === today;
    const currentDay = st.streak.day % 7;

    const grid = document.getElementById("streak-grid");
    grid.innerHTML = "";
    STREAK_REWARDS.forEach((rw, idx) => {
      const cell = document.createElement("div");
      const isClaimed = idx < currentDay || (idx === currentDay && alreadyClaimed);
      const isToday = idx === currentDay && !alreadyClaimed;
      cell.className = `streak-cell ${isClaimed ? "claimed" : ""} ${isToday ? "today" : ""}`;
      cell.innerHTML = `<strong>Day ${idx + 1}</strong><span>${rw.label}</span><span>${isClaimed ? "✓" : isToday ? "READY" : "🔒"}</span>`;
      grid.appendChild(cell);
    });

    const btn = document.getElementById("btn-claim-streak");
    btn.disabled = alreadyClaimed;
    btn.textContent = alreadyClaimed ? "Today's Reward Claimed ✓" : `Claim Day ${currentDay + 1} Reward`;
  }

  // ==================== DAILY QUESTS ====================
  function renderQuests() {
    const q = window.BJB.Storage.state.quests;
    const defs = [
      { id: "q_lines", title: "Clear 10 Lines (Classic Blitz)", cur: q.linesCleared, target: 10, rewardText: "+80 🪙", grant: (S) => S.addCoins(80) },
      { id: "q_gates", title: "Exit 8 Blocks (Color Gate Rush)", cur: q.gateCleared, target: 8, rewardText: "+80 🪙 +1 ⭐", grant: (S) => { S.addCoins(80); S.addStars(1); } },
      { id: "q_ads", title: "Watch 2 Rewarded Ads / Orbs", cur: q.adsWatched, target: 2, rewardText: "+120 🪙 +1 Hammer", grant: (S) => { S.addCoins(120); S.state.boosters.hammer++; S.save(); } }
    ];

    const list = document.getElementById("quests-list");
    list.innerHTML = "";
    defs.forEach((d) => {
      const claimed = q.claimed.includes(d.id);
      const ready = !claimed && d.cur >= d.target;
      const row = document.createElement("div");
      row.className = "quest-row";
      row.innerHTML = `<div><h4>${d.title}</h4><p>Progress: ${Math.min(d.cur, d.target)} / ${d.target} • Reward: ${d.rewardText}</p></div>`;
      const btn = document.createElement("button");
      btn.className = `btn btn-sm ${ready ? "btn-gold" : "btn-ghost"}`;
      btn.textContent = claimed ? "Claimed ✓" : ready ? "Claim!" : "In Progress";
      btn.disabled = !ready;
      btn.onclick = () => {
        q.claimed.push(d.id);
        d.grant(window.BJB.Storage);
        window.BJB.Audio.coin();
        window.BJB.UI.refreshHud();
        window.BJB.UI.refreshBoosterBadges();
        window.BJB.UI.toast(`🎯 Quest Complete: ${d.rewardText}`);
        renderQuests();
      };
      row.appendChild(btn);
      list.appendChild(row);
    });
  }

  // ==================== GUEST PROFILE & ID LINK ====================
  function renderProfile() {
    const p = window.BJB.Storage.state.profile;
    const isLinked = p.mode === "linked" && p.linkedId;
    const badge = document.getElementById("prof-mode-badge");
    badge.textContent = isLinked ? "LINKED ID" : "GUEST (INSTANT PLAY)";
    badge.className = `mode-pill ${isLinked ? "gold-pill" : "cyan-pill"}`;
    document.getElementById("prof-player-id").textContent = p.playerId;
    document.getElementById("prof-name-input").value = p.displayName || "Guest Player";
    document.getElementById("prof-link-input").value = p.linkedId || "";
    document.getElementById("btn-unlink-account").classList.toggle("hidden", !isLinked);
  }

  window.BJB = window.BJB || {};
  window.BJB.ShopAndEvents = {
    openProfile() {
      renderProfile();
      window.BJB.UI.openModal("modal-profile");
    },
    openShop() {
      renderShop();
      window.BJB.UI.openModal("modal-shop");
    },
    openWheel() {
      drawWheel();
      updateWheelUi();
      window.BJB.UI.openModal("modal-wheel");
    },
    openStreak() {
      renderStreak();
      window.BJB.UI.openModal("modal-streak");
    },
    openQuests() {
      renderQuests();
      window.BJB.UI.openModal("modal-quests");
    },
    openMysteryBox() {
      window.BJB.AdManager.requestRewarded(
        "R5_MYSTERY_BOX",
        { icon: "chest", title: "Mystery Crate Reward", desc: "Watch a short video to unlock +100 Coins & 1 Random Booster!" },
        () => {
          const keys = ["rotate", "hammer", "bomb", "undo", "freeze", "gateHammer", "magnet"];
          const pick = keys[Math.floor(Math.random() * keys.length)];
          window.BJB.Storage.addCoins(100);
          window.BJB.Storage.state.boosters[pick] += 1;
          window.BJB.Storage.save();
          window.BJB.Audio.win();
          window.BJB.UI.refreshBoosterBadges();
          window.BJB.UI.toast(`Crate Opened: +100 Coins & +1 ${pick}!`);
        }
      );
    },
    bindEvents() {
      document.getElementById("btn-spin-wheel").addEventListener("click", spinWheelAction);
      document.getElementById("btn-claim-streak").addEventListener("click", () => {
        const st = window.BJB.Storage.state;
        const today = window.BJB.Storage.todayStr();
        if (st.streak.lastClaimDate === today) return;
        const idx = st.streak.day % 7;
        STREAK_REWARDS[idx].grant(window.BJB.Storage);
        st.streak.day += 1;
        st.streak.lastClaimDate = today;
        window.BJB.Storage.save();
        window.BJB.Audio.win();
        window.BJB.UI.refreshHud();
        window.BJB.UI.refreshBoosterBadges();
        window.BJB.UI.toast(`Day ${idx + 1} Claimed: ${STREAK_REWARDS[idx].label}`);
        renderStreak();
      });

      document.getElementById("btn-save-profile-name").addEventListener("click", () => {
        const val = document.getElementById("prof-name-input").value.trim();
        if (!val) {
          window.BJB.UI.toast("Enter a display name!");
          return;
        }
        window.BJB.Storage.state.profile.displayName = val.slice(0, 20);
        window.BJB.Storage.save();
        window.BJB.Audio.coin();
        window.BJB.UI.refreshHud();
        renderProfile();
        window.BJB.UI.toast("Profile name saved!");
      });

      document.getElementById("btn-link-account").addEventListener("click", () => {
        const email = document.getElementById("prof-link-input").value.trim();
        if (!email || !email.includes("@")) {
          window.BJB.UI.toast("Enter a valid email or Player ID!");
          return;
        }
        const p = window.BJB.Storage.state.profile;
        p.mode = "linked";
        p.linkedId = email;
        if (!p.displayName || p.displayName === "Guest Player") {
          p.displayName = email.split("@")[0].slice(0, 20);
        }
        window.BJB.Storage.save();
        window.BJB.Audio.win();
        window.BJB.UI.refreshHud();
        renderProfile();
        window.BJB.UI.toast("ID linked! Progress kept intact.");
      });

      document.getElementById("btn-unlink-account").addEventListener("click", () => {
        const p = window.BJB.Storage.state.profile;
        p.mode = "guest";
        p.linkedId = "";
        window.BJB.Storage.save();
        window.BJB.Audio.button();
        window.BJB.UI.refreshHud();
        renderProfile();
        window.BJB.UI.toast("Switched back to Guest Mode.");
      });

      document.getElementById("btn-copy-backup").addEventListener("click", async () => {
        const code = window.BJB.Storage.exportRecoveryCode();
        if (!code) return;
        try {
          await navigator.clipboard.writeText(code);
          window.BJB.Audio.coin();
          window.BJB.UI.toast("Backup code copied! Keep it safe.");
        } catch (_) {
          document.getElementById("prof-restore-input").value = code;
          window.BJB.UI.toast("Backup code placed in box — copy it!");
        }
      });

      document.getElementById("btn-restore-backup").addEventListener("click", () => {
        const raw = document.getElementById("prof-restore-input").value;
        if (!window.BJB.Storage.importRecoveryCode(raw)) {
          window.BJB.UI.toast("Invalid backup code!");
          return;
        }
        window.BJB.UI.applyTheme(window.BJB.Storage.state.activeSkin || "neon");
        window.BJB.AdManager.syncBanner(false);
        window.BJB.UI.refreshHud();
        window.BJB.UI.refreshBoosterBadges();
        renderProfile();
        window.BJB.Audio.win();
        window.BJB.UI.toast("Progress restored successfully!");
      });
    }
  };
})();
