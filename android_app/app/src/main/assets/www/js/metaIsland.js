(function () {
  const LANDMARKS = [
    { name: "Holo Lighthouse", desc: "Sweeping beacon across the cyber sea", costs: [[1, 80], [1, 140], [2, 220]] },
    { name: "Cyber Arcade Dome", desc: "Neon entertainment plaza & arena", costs: [[1, 100], [2, 160], [2, 260]] },
    { name: "Sky Monorail Loop", desc: "Automated levitating transit track", costs: [[1, 120], [2, 190], [3, 300]] },
    { name: "Quantum Reactor", desc: "Clean plasma energy core", costs: [[2, 150], [2, 230], [3, 350]] },
    { name: "Neon Spire Tower", desc: "Crown jewel of the skyline", costs: [[2, 200], [3, 300], [4, 450]] }
  ];

  let rafId = null;
  let pulse = 0;
  let confetti = [];
  const canvas = document.getElementById("island-canvas");
  const ctx = canvas.getContext("2d");

  function spawnConfetti() {
    const colors = ["#38bdf8", "#f59e0b", "#ec4899", "#10b981", "#a855f7"];
    for (let i = 0; i < 40; i++) {
      confetti.push({
        x: canvas.width * (0.2 + Math.random() * 0.6),
        y: canvas.height * 0.55,
        vx: (Math.random() - 0.5) * 6,
        vy: -2 - Math.random() * 5,
        life: 1,
        color: colors[i % colors.length]
      });
    }
  }

  function drawLandmarkVector(idx, tier, x, baseY) {
    if (tier === 0) {
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(x - 16, baseY - 14, 32, 14);
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
      ctx.fillRect(x - 16, baseY - 14, 32, 14);
      ctx.restore();
      return;
    }

    const h = 30 + tier * 18;
    const colors = ["#38bdf8", "#a855f7", "#f59e0b", "#10b981", "#f43f5e"];
    const col = colors[idx];

    ctx.save();
    ctx.shadowColor = col;
    ctx.shadowBlur = 10 + tier * 3;
    ctx.fillStyle = col;
    ctx.fillRect(x - 15, baseY - h, 30, h);
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.fillRect(x + 2, baseY - h, 13, h);
    ctx.restore();

    // Windows
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (let t = 0; t < tier; t++) {
      ctx.fillRect(x - 9, baseY - 14 - t * 16, 18, 4);
    }

    // Special animated landmark topper
    if (idx === 0) {
      // Rotating lighthouse beam
      const sweep = Math.sin(pulse * 0.9) * 0.6;
      ctx.save();
      ctx.translate(x, baseY - h - 4);
      ctx.rotate(sweep);
      const beamGrad = ctx.createLinearGradient(0, 0, 75, 0);
      beamGrad.addColorStop(0, "rgba(253, 224, 71, 0.55)");
      beamGrad.addColorStop(1, "rgba(253, 224, 71, 0)");
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.lineTo(75, -16);
      ctx.lineTo(75, 16);
      ctx.lineTo(0, 3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(x, baseY - h - 4, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (idx === 1) {
      // Arcade Dome
      ctx.fillStyle = "#c084fc";
      ctx.beginPath();
      ctx.arc(x, baseY - h, 15, Math.PI, 0);
      ctx.fill();
    } else if (idx === 2) {
      // Sky Monorail glowing gliding pod
      const podOffset = Math.sin(pulse * 1.4) * 18;
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 24, baseY - h + 6);
      ctx.lineTo(x + 24, baseY - h + 6);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x + podOffset - 6, baseY - h + 1, 12, 6);
    } else if (idx === 3) {
      // Quantum Reactor orbiting ring
      ctx.strokeStyle = "#6ee7b7";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, baseY - h - 10, 18, 6, Math.sin(pulse) * 0.4, 0, Math.PI * 2);
      ctx.stroke();
    } else if (idx === 4) {
      // Neon Spire antenna & beacon
      ctx.strokeStyle = "#fda4af";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x, baseY - h);
      ctx.lineTo(x, baseY - h - 22);
      ctx.stroke();
      ctx.fillStyle = Math.sin(pulse * 2) > 0 ? "#fb7185" : "#fde047";
      ctx.beginPath();
      ctx.arc(x, baseY - h - 24, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function renderCanvas() {
    pulse += 0.04;
    const w = canvas.width;
    const h = canvas.height;
    const stages = window.BJB.Storage.state.island;

    ctx.clearRect(0, 0, w, h);

    // Rich night sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#060b1c");
    sky.addColorStop(1, "#11284a");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Stars
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    for (let i = 0; i < 24; i++) {
      const sx = (i * 73) % w;
      const sy = (i * 29) % (h * 0.55);
      ctx.globalAlpha = 0.25 + 0.45 * Math.sin(pulse + i);
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;

    // Ocean & glowing island base
    ctx.fillStyle = "#081c36";
    ctx.fillRect(0, h * 0.72, w, h * 0.28);

    ctx.fillStyle = "#163861";
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.74, 180, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#1f4e82";
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.7, 158, 21, 0, 0, Math.PI * 2);
    ctx.fill();

    const xs = [84, 150, 220, 290, 356];
    stages.forEach((tier, i) => drawLandmarkVector(i, tier, xs[i], h * 0.68));

    // Confetti
    confetti = confetti.filter((c) => c.life > 0.05);
    confetti.forEach((c) => {
      c.x += c.vx;
      c.y += c.vy;
      c.vy += 0.18;
      c.life *= 0.95;
      ctx.globalAlpha = c.life;
      ctx.fillStyle = c.color;
      ctx.fillRect(c.x, c.y, 5, 5);
    });
    ctx.globalAlpha = 1;

    rafId = requestAnimationFrame(renderCanvas);
  }

  function renderList() {
    const st = window.BJB.Storage.state;
    const total = st.island.reduce((a, b) => a + b, 0);
    document.getElementById("island-total-progress").textContent = `${total} / 15`;

    const listEl = document.getElementById("island-landmarks-list");
    listEl.innerHTML = "";

    LANDMARKS.forEach((lm, idx) => {
      const tier = st.island[idx];
      const row = document.createElement("div");
      row.className = "landmark-row";

      const info = document.createElement("div");
      info.className = "landmark-info";
      info.innerHTML = `<h4>${lm.name} <span class="mode-pill cyan-pill">Tier ${tier}/3</span></h4><p>${lm.desc}</p>`;

      const actions = document.createElement("div");
      actions.className = "landmark-actions";

      if (tier >= 3) {
        const maxed = document.createElement("span");
        maxed.className = "mode-pill gold-pill";
        maxed.textContent = "MAXED";
        actions.appendChild(maxed);
      } else {
        const [reqStars, reqCoins] = lm.costs[tier];
        const canAfford = st.stars >= reqStars && st.coins >= reqCoins;
        const missingCoins = Math.max(0, reqCoins - st.coins);
        const eligibleAdHelper = st.stars >= reqStars && missingCoins > 0 && missingCoins <= Math.ceil(reqCoins * 0.35);

        const upgBtn = document.createElement("button");
        upgBtn.className = `btn btn-sm ${canAfford ? "btn-primary" : "btn-ghost"}`;
        upgBtn.textContent = `Build (${reqStars} Stars + ${reqCoins} Coins)`;
        upgBtn.disabled = !canAfford;
        upgBtn.onclick = () => performUpgrade(idx, reqStars, reqCoins);
        actions.appendChild(upgBtn);

        if (eligibleAdHelper) {
          const adBtn = document.createElement("button");
          adBtn.className = "btn btn-sm btn-gold";
          adBtn.textContent = `Watch Ad (+${missingCoins} Coins)`;
          adBtn.onclick = () => {
            window.BJB.AdManager.requestRewarded(
              "R6_META_HELPER",
              {
                icon: "star",
                title: `Upgrade ${lm.name}`,
                desc: `Watch a short video to collect +${missingCoins} coins and finish this upgrade!`
              },
              () => {
                window.BJB.Storage.addCoins(missingCoins);
                performUpgrade(idx, reqStars, reqCoins);
              }
            );
          };
          actions.appendChild(adBtn);
        }
      }

      row.appendChild(info);
      row.appendChild(actions);
      listEl.appendChild(row);
    });
  }

  function performUpgrade(idx, reqStars, reqCoins) {
    const st = window.BJB.Storage.state;
    if (st.stars < reqStars || st.coins < reqCoins || st.island[idx] >= 3) return;
    st.stars -= reqStars;
    st.coins -= reqCoins;
    st.island[idx] += 1;

    const total = st.island.reduce((a, b) => a + b, 0);
    if (total % 3 === 0) {
      st.coins += 120;
      st.boosters.rotate += 1;
      window.BJB.UI.toast(`Milestone ${total}/15! +120 Coins & +1 Rotate!`);
    } else {
      window.BJB.UI.toast(`${LANDMARKS[idx].name} upgraded to Tier ${st.island[idx]}!`);
    }

    window.BJB.Storage.save();
    window.BJB.Audio.win();
    spawnConfetti();
    window.BJB.UI.refreshHud();
    renderList();
  }

  window.BJB = window.BJB || {};
  window.BJB.MetaIsland = {
    enter() {
      renderList();
      if (!rafId) renderCanvas();
    },
    leave() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }
  };
})();
