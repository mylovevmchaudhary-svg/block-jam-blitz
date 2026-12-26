(function () {
  const THEMES = {
    neon: ["#38bdf8", "#a855f7", "#f43f5e", "#10b981", "#f59e0b"],
    royal: ["#fbbf24", "#ec4899", "#8b5cf6", "#38bdf8", "#34d399"],
    candy: ["#fb7185", "#38bdf8", "#facc15", "#c084fc", "#4ade80"],
    emerald: ["#34d399", "#a3e635", "#2dd4bf", "#06b6d4", "#fde047"]
  };

  // Curated, geometry-verified levels 1..8 (tight pinch-point timers)
  const HANDCRAFTED_LEVELS = [
    {
      size: 6,
      time: 34,
      walls: [],
      gates: [
        { side: "top", start: 1, len: 2, colorIdx: 0 },
        { side: "right", start: 2, len: 2, colorIdx: 1 },
        { side: "bottom", start: 3, len: 2, colorIdx: 2 }
      ],
      blocks: [
        { id: 1, r: 2, c: 1, cells: [[0, 0], [1, 0]], colorIdx: 0, ice: 0 },
        { id: 2, r: 2, c: 3, cells: [[0, 0], [0, 1]], colorIdx: 1, ice: 0 },
        { id: 3, r: 4, c: 3, cells: [[0, 0], [0, 1]], colorIdx: 2, ice: 0, coinBonus: true }
      ]
    },
    {
      size: 6,
      time: 35,
      walls: [[0, 0], [5, 5]],
      gates: [
        { side: "top", start: 2, len: 2, colorIdx: 0 },
        { side: "left", start: 1, len: 2, colorIdx: 3 },
        { side: "bottom", start: 0, len: 2, colorIdx: 2 },
        { side: "right", start: 4, len: 2, colorIdx: 4 }
      ],
      blocks: [
        { id: 1, r: 1, c: 2, cells: [[0, 0], [1, 0]], colorIdx: 0, ice: 0 },
        { id: 2, r: 1, c: 3, cells: [[0, 0], [0, 1]], colorIdx: 3, ice: 0 },
        { id: 3, r: 3, c: 0, cells: [[0, 0], [0, 1], [1, 0], [1, 1]], colorIdx: 2, ice: 0 },
        { id: 4, r: 4, c: 3, cells: [[0, 0], [0, 1]], colorIdx: 4, ice: 0, coinBonus: true }
      ]
    },
    {
      size: 6,
      time: 36,
      walls: [[0, 3], [2, 2]],
      gates: [
        { side: "top", start: 0, len: 2, colorIdx: 0 },
        { side: "right", start: 1, len: 2, colorIdx: 1 },
        { side: "bottom", start: 3, len: 2, colorIdx: 2 },
        { side: "left", start: 3, len: 2, colorIdx: 3 }
      ],
      blocks: [
        { id: 1, r: 2, c: 0, cells: [[0, 0], [0, 1]], colorIdx: 0, ice: 0 },
        { id: 2, r: 1, c: 0, cells: [[0, 0], [0, 1]], colorIdx: 3, ice: 0 },
        { id: 3, r: 1, c: 4, cells: [[0, 0], [0, 1]], colorIdx: 1, ice: 0 },
        { id: 4, r: 3, c: 3, cells: [[0, 0], [1, 0]], colorIdx: 2, ice: 1, coinBonus: true }
      ]
    },
    {
      size: 6,
      time: 36,
      walls: [[0, 0], [5, 5]],
      gates: [
        { side: "top", start: 2, len: 2, colorIdx: 1 },
        { side: "bottom", start: 1, len: 2, colorIdx: 0 },
        { side: "left", start: 2, len: 2, colorIdx: 2 },
        { side: "right", start: 0, len: 2, colorIdx: 4 }
      ],
      blocks: [
        { id: 1, r: 0, c: 3, cells: [[0, 0], [0, 1]], colorIdx: 4, ice: 0 },
        { id: 2, r: 2, c: 0, cells: [[0, 0], [0, 1]], colorIdx: 2, ice: 0 },
        { id: 3, r: 3, c: 1, cells: [[0, 0], [1, 0]], colorIdx: 0, ice: 0 },
        { id: 4, r: 2, c: 2, cells: [[0, 0], [1, 0], [1, 1]], colorIdx: 1, ice: 1, coinBonus: true }
      ]
    },
    {
      size: 6,
      time: 32,
      walls: [[2, 2], [3, 3]],
      gates: [
        { side: "top", start: 0, len: 2, colorIdx: 0 },
        { side: "top", start: 4, len: 2, colorIdx: 4 },
        { side: "bottom", start: 0, len: 2, colorIdx: 3 },
        { side: "right", start: 1, len: 2, colorIdx: 2 },
        { side: "left", start: 4, len: 2, colorIdx: 1 }
      ],
      blocks: [
        { id: 1, r: 0, c: 0, cells: [[0, 0], [1, 0]], colorIdx: 3, ice: 0 },
        { id: 2, r: 4, c: 0, cells: [[0, 0], [0, 1]], colorIdx: 0, ice: 0 },
        { id: 3, r: 0, c: 4, cells: [[0, 0], [0, 1]], colorIdx: 4, ice: 0 },
        { id: 4, r: 1, c: 3, cells: [[0, 0], [1, 0]], colorIdx: 2, ice: 1 },
        { id: 5, r: 4, c: 4, cells: [[0, 0], [0, 1]], colorIdx: 1, ice: 2, coinBonus: true }
      ]
    },
    {
      size: 6,
      time: 38,
      walls: [[1, 2], [4, 2]],
      gates: [
        { side: "left", start: 0, len: 2, colorIdx: 0 },
        { side: "right", start: 0, len: 2, colorIdx: 1 },
        { side: "bottom", start: 3, len: 2, colorIdx: 2 },
        { side: "top", start: 3, len: 2, colorIdx: 3 },
        { side: "left", start: 4, len: 2, colorIdx: 4 }
      ],
      blocks: [
        { id: 1, r: 0, c: 0, cells: [[0, 0], [0, 1], [1, 0]], colorIdx: 0, ice: 0 },
        { id: 2, r: 0, c: 4, cells: [[0, 0], [1, 0]], colorIdx: 1, ice: 0 },
        { id: 3, r: 2, c: 3, cells: [[0, 0], [0, 1]], colorIdx: 3, ice: 1 },
        { id: 4, r: 3, c: 3, cells: [[0, 0], [0, 1], [1, 0], [1, 1]], colorIdx: 2, ice: 1 },
        { id: 5, r: 4, c: 0, cells: [[0, 0], [0, 1]], colorIdx: 4, ice: 2, coinBonus: true }
      ]
    },
    {
      size: 6,
      time: 38,
      walls: [[0, 2], [5, 2], [2, 5]],
      gates: [
        { side: "top", start: 0, len: 2, colorIdx: 2 },
        { side: "top", start: 3, len: 2, colorIdx: 0 },
        { side: "bottom", start: 0, len: 2, colorIdx: 4 },
        { side: "bottom", start: 3, len: 2, colorIdx: 1 },
        { side: "left", start: 2, len: 2, colorIdx: 3 }
      ],
      blocks: [
        { id: 1, r: 1, c: 0, cells: [[0, 0], [0, 1]], colorIdx: 2, ice: 0 },
        { id: 2, r: 2, c: 1, cells: [[0, 0], [1, 0]], colorIdx: 3, ice: 0 },
        { id: 3, r: 4, c: 0, cells: [[0, 0], [0, 1]], colorIdx: 4, ice: 1 },
        { id: 4, r: 0, c: 3, cells: [[0, 0], [0, 1], [1, 1]], colorIdx: 0, ice: 0 },
        { id: 5, r: 3, c: 3, cells: [[0, 0], [0, 1], [1, 0]], colorIdx: 1, ice: 2, coinBonus: true }
      ]
    },
    {
      size: 6,
      time: 40,
      walls: [[2, 1], [2, 4]],
      gates: [
        { side: "top", start: 1, len: 3, colorIdx: 0 },
        { side: "bottom", start: 2, len: 2, colorIdx: 1 },
        { side: "left", start: 0, len: 2, colorIdx: 2 },
        { side: "right", start: 3, len: 2, colorIdx: 3 },
        { side: "left", start: 4, len: 2, colorIdx: 4 }
      ],
      blocks: [
        { id: 1, r: 0, c: 0, cells: [[0, 0], [1, 0]], colorIdx: 2, ice: 0 },
        { id: 2, r: 0, c: 2, cells: [[0, 0], [0, 1], [1, 0], [1, 1]], colorIdx: 0, ice: 0 },
        { id: 3, r: 3, c: 2, cells: [[0, 0], [1, 0]], colorIdx: 1, ice: 1 },
        { id: 4, r: 3, c: 4, cells: [[0, 0], [0, 1], [1, 0]], colorIdx: 3, ice: 1 },
        { id: 5, r: 4, c: 0, cells: [[0, 0], [0, 1]], colorIdx: 4, ice: 2, coinBonus: true }
      ]
    }
  ];

  // Solvable generator for levels 9..5050+ (escalating 7x7 grids, more walls, multi-ice & tight timers)
  function buildProceduralLevel(lvlNum) {
    const isBoss = lvlNum % 5 === 0;
    const size = lvlNum >= 25 || (lvlNum >= 15 && isBoss) ? 7 : 6;
    const diff = window.BJB.RemoteConfig?.get?.()?.liveOps?.difficultyMode || "hard";
    const timeAdj = diff === "extreme" ? -4 : diff === "normal" ? 12 : 0;
    const targetTime = Math.max(18, Math.min(36, 35 - Math.floor(lvlNum / 45) - (isBoss ? 4 : 0) + timeAdj));

    let s = (lvlNum * 2654435761) >>> 0;
    function rand() {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    }

    const shapes = [
      [[0, 0], [0, 1]],
      [[0, 0], [1, 0]],
      [[0, 0], [0, 1], [1, 0], [1, 1]],
      [[0, 0], [1, 0], [1, 1]],
      [[0, 1], [1, 0], [1, 1]],
      [[0, 0], [0, 1], [0, 2]],
      [[0, 0], [1, 0], [2, 0]]
    ];

    for (let attempt = 0; attempt < 22; attempt++) {
      const walls = [];
      const wallCount = Math.min(size === 7 ? 5 : 3, 1 + Math.floor(lvlNum / 7) + (isBoss ? 1 : 0));
      const occ = new Set();
      for (let i = 0; i < wallCount; i++) {
        const wr = 1 + Math.floor(rand() * (size - 2));
        const wc = 1 + Math.floor(rand() * (size - 2));
        if (!occ.has(`${wr},${wc}`)) {
          occ.add(`${wr},${wc}`);
          walls.push([wr, wc]);
        }
      }

      const sides = ["top", "right", "bottom", "left"];
      const gates = [];
      const blocks = [];
      const targetBlocks = Math.min(size === 7 ? 8 : 6, 4 + Math.floor(lvlNum / 5) + (isBoss ? 1 : 0));

      for (let b = 0; b < targetBlocks; b++) {
        const colorIdx = (b + lvlNum) % 5;
        const shape = shapes[Math.floor(rand() * shapes.length)].map((c) => [...c]);
        const maxDr = Math.max(...shape.map((x) => x[0]));
        const maxDc = Math.max(...shape.map((x) => x[1]));

        let placed = false;
        for (let t = 0; t < 24; t++) {
          const r0 = Math.floor(rand() * (size - maxDr));
          const c0 = Math.floor(rand() * (size - maxDc));
          const coords = shape.map(([dr, dc]) => [r0 + dr, c0 + dc]);
          if (coords.every(([rr, cc]) => !occ.has(`${rr},${cc}`))) {
            coords.forEach(([rr, cc]) => occ.add(`${rr},${cc}`));
            const side = sides[(b + attempt + lvlNum) % 4];
            let start = 0;
            let len = 2;
            if (side === "top" || side === "bottom") {
              len = Math.max(2, maxDc + 1);
              start = Math.min(size - len, Math.max(0, c0));
            } else {
              len = Math.max(2, maxDr + 1);
              start = Math.min(size - len, Math.max(0, r0));
            }
            const conflict = gates.some(
              (g) => g.side === side && !(start + len <= g.start || start >= g.start + g.len)
            );
            if (!conflict) {
              gates.push({ side, start, len, colorIdx });
              let ice = 0;
              if (b >= 3) {
                ice = isBoss && b >= targetBlocks - 2 ? Math.min(3, Math.floor(targetBlocks / 2)) : b >= 4 ? 2 : 1;
              }
              blocks.push({
                id: b + 1,
                r: r0,
                c: c0,
                cells: shape,
                colorIdx,
                ice,
                coinBonus: b === targetBlocks - 1
              });
              placed = true;
              break;
            } else {
              coords.forEach(([rr, cc]) => occ.delete(`${rr},${cc}`));
            }
          }
        }
        if (!placed) continue;
      }

      if (blocks.length >= 4 && verifySolvable(size, walls, gates, blocks)) {
        return {
          size,
          time: targetTime,
          walls,
          gates,
          blocks
        };
      }
    }

    // Verified solvable fallback (shuffled colors + tight timer)
    const base = HANDCRAFTED_LEVELS[(lvlNum - 1) % HANDCRAFTED_LEVELS.length];
    const shift = lvlNum % 5;
    return {
      size: base.size,
      time: Math.max(20, Math.min(targetTime, base.time - 4)),
      walls: base.walls.map((w) => [...w]),
      gates: base.gates.map((g) => ({ ...g, colorIdx: (g.colorIdx + shift) % 5 })),
      blocks: base.blocks.map((b) => ({
        ...b,
        colorIdx: (b.colorIdx + shift) % 5,
        cells: b.cells.map((x) => [...x])
      }))
    };
  }

  function verifySolvable(size, walls, gates, initBlocks) {
    // Greedy-prioritized bounded BFS to verify solvability fast
    const wallSet = new Set(walls.map(([r, c]) => `${r},${c}`));
    function stateKey(blks) {
      return blks.map((b) => `${b.id}:${b.r},${b.c}`).join("|");
    }

    const startState = initBlocks.map((b) => ({ ...b }));
    const queue = [startState];
    const visited = new Set([stateKey(startState)]);
    let steps = 0;

    while (queue.length > 0 && steps < 700) {
      steps++;
      const cur = queue.shift();
      if (cur.length === 0) return true;

      for (let i = 0; i < cur.length; i++) {
        const blk = cur[i];
        if (blk.ice > 0) continue;

        const matchingGate = canBlockExitNow(blk, cur, walls, gates, size);
        if (matchingGate) {
          const next = cur.filter((_, idx) => idx !== i).map((b) => ({
            ...b,
            ice: b.ice > 0 ? b.ice - 1 : 0
          }));
          if (next.length === 0) return true;
          const k = stateKey(next);
          if (!visited.has(k)) {
            visited.add(k);
            queue.unshift(next);
          }
          continue;
        }

        const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        for (const [dr, dc] of dirs) {
          if (canSlideStep(blk, dr, dc, cur, wallSet, size)) {
            const next = cur.map((b, idx) => (idx === i ? { ...b, r: b.r + dr, c: b.c + dc } : b));
            const k = stateKey(next);
            if (!visited.has(k)) {
              visited.add(k);
              queue.push(next);
            }
          }
        }
      }
    }
    return false;
  }

  function blockAbsCells(blk) {
    return blk.cells.map(([dr, dc]) => [blk.r + dr, blk.c + dc]);
  }

  function canSlideStep(blk, dr, dc, allBlocks, wallSet, size) {
    const others = new Set();
    for (const o of allBlocks) {
      if (o.id === blk.id) continue;
      for (const [or, oc] of blockAbsCells(o)) others.add(`${or},${oc}`);
    }
    for (const [rr, cc] of blockAbsCells(blk)) {
      const nr = rr + dr;
      const nc = cc + dc;
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) return false;
      const k = `${nr},${nc}`;
      if (wallSet.has(k) || others.has(k)) return false;
    }
    return true;
  }

  function canBlockExitNow(blk, allBlocks, walls, gates, size) {
    if (blk.ice > 0) return null;
    const cells = blockAbsCells(blk);
    const minR = Math.min(...cells.map((x) => x[0]));
    const maxR = Math.max(...cells.map((x) => x[0]));
    const minC = Math.min(...cells.map((x) => x[1]));
    const maxC = Math.max(...cells.map((x) => x[1]));

    const occupied = new Set(walls.map(([r, c]) => `${r},${c}`));
    for (const o of allBlocks) {
      if (o.id === blk.id) continue;
      for (const [or, oc] of blockAbsCells(o)) occupied.add(`${or},${oc}`);
    }
    const selfSet = new Set(cells.map(([r, c]) => `${r},${c}`));

    for (const g of gates) {
      if (g.colorIdx !== blk.colorIdx) continue;
      if (g.side === "top" && minR === 0 && minC >= g.start && maxC <= g.start + g.len - 1) {
        const clear = cells.every(([rr, cc]) => {
          for (let y = 0; y < rr; y++) {
            if (occupied.has(`${y},${cc}`) && !selfSet.has(`${y},${cc}`)) return false;
          }
          return true;
        });
        if (clear) return g;
      }
      if (g.side === "bottom" && maxR === size - 1 && minC >= g.start && maxC <= g.start + g.len - 1) {
        const clear = cells.every(([rr, cc]) => {
          for (let y = rr + 1; y < size; y++) {
            if (occupied.has(`${y},${cc}`) && !selfSet.has(`${y},${cc}`)) return false;
          }
          return true;
        });
        if (clear) return g;
      }
      if (g.side === "left" && minC === 0 && minR >= g.start && maxR <= g.start + g.len - 1) {
        const clear = cells.every(([rr, cc]) => {
          for (let x = 0; x < cc; x++) {
            if (occupied.has(`${rr},${x}`) && !selfSet.has(`${rr},${x}`)) return false;
          }
          return true;
        });
        if (clear) return g;
      }
      if (g.side === "right" && maxC === size - 1 && minR >= g.start && maxR <= g.start + g.len - 1) {
        const clear = cells.every(([rr, cc]) => {
          for (let x = cc + 1; x < size; x++) {
            if (occupied.has(`${rr},${x}`) && !selfSet.has(`${rr},${x}`)) return false;
          }
          return true;
        });
        if (clear) return g;
      }
    }
    return null;
  }

  // ==================== RUNTIME STATE ====================
  let currentLevelNum = 1;
  let gridSize = 6;
  let walls = [];
  let wallSet = new Set();
  let gates = [];
  let blocks = [];
  let timeLeft = 60;
  let maxTime = 60;
  let frozenTimer = 0;
  let revivesUsed = 0;
  let ended = false;
  let activeBooster = null; // null | "gateHammer"
  let particles = [];
  let floatTexts = [];
  let dragInfo = null; // { blockId, anchorX, anchorY }
  let tickInterval = null;
  let rafId = null;

  const canvas = document.getElementById("gate-canvas");
  const ctx = canvas.getContext("2d");
  const GATE_MARGIN = 34;

  function palette() {
    const skin = window.BJB.Storage.state.activeSkin || "neon";
    return THEMES[skin] || THEMES.neon;
  }

  function loadLevel(lvlNum) {
    currentLevelNum = lvlNum;
    const def = lvlNum <= HANDCRAFTED_LEVELS.length
      ? HANDCRAFTED_LEVELS[lvlNum - 1]
      : buildProceduralLevel(lvlNum);

    const diff = window.BJB.RemoteConfig?.get?.()?.liveOps?.difficultyMode || "hard";
    const hBonus = lvlNum <= HANDCRAFTED_LEVELS.length ? (diff === "extreme" ? -4 : diff === "normal" ? 12 : 0) : 0;
    const finalTime = Math.max(16, def.time + hBonus);

    gridSize = def.size;
    maxTime = finalTime;
    timeLeft = finalTime;
    frozenTimer = 0;
    revivesUsed = 0;
    ended = false;
    activeBooster = null;
    dragInfo = null;
    particles = [];
    floatTexts = [];
    walls = def.walls.map((w) => [...w]);
    wallSet = new Set(walls.map(([r, c]) => `${r},${c}`));
    gates = def.gates.map((g) => ({ ...g }));
    blocks = def.blocks.map((b) => ({
      ...b,
      cells: b.cells.map((x) => [...x])
    }));

    updateHud();
    if (tickInterval) clearInterval(tickInterval);
    tickInterval = setInterval(onSecondTick, 1000);
  }

  function onSecondTick() {
    if (ended || window.BJB.AdManager.isAdShowing() || document.querySelector(".overlay:not(.hidden)")) return;
    if (frozenTimer > 0) {
      frozenTimer -= 1;
      updateHud();
      return;
    }
    timeLeft -= 1;
    if (timeLeft <= 8 && timeLeft > 0) window.BJB.Audio.tick();
    updateHud();
    if (timeLeft <= 0) {
      triggerLevelFail();
    }
  }

  function updateHud() {
    const isBoss = currentLevelNum % 5 === 0;
    document.getElementById("gate-level-lbl").textContent = isBoss ? "BOSS" : "LEVEL";
    document.getElementById("gate-level-num").textContent = currentLevelNum;
    document.getElementById("gate-blocks-left").textContent = `${blocks.length} Left`;
    const timerEl = document.getElementById("gate-timer-text");
    const fillEl = document.getElementById("gate-timer-fill");

    if (frozenTimer > 0) {
      timerEl.textContent = `❄️ ${frozenTimer}s (${timeLeft}s)`;
      fillEl.classList.remove("danger");
    } else {
      timerEl.textContent = `${timeLeft}s`;
      fillEl.classList.toggle("danger", timeLeft <= 12);
    }
    fillEl.style.width = `${Math.max(0, Math.min(100, (timeLeft / maxTime) * 100))}%`;

    const hintEl = document.getElementById("gate-hint-bar");
    if (activeBooster === "gateHammer") {
      hintEl.textContent = "🔨 Tap any colored block to SMASH it immediately!";
      hintEl.classList.add("targeting");
    } else {
      hintEl.textContent = "Slide colored blocks out through matching perimeter color gates!";
      hintEl.classList.remove("targeting");
    }

    document.querySelectorAll(".booster-btn[data-gate-booster]").forEach((btn) => {
      btn.classList.toggle("active-mode", btn.dataset.gateBooster === activeBooster);
    });
  }

  function extractBlock(blk, gate) {
    const pal = palette();
    const inner = canvas.width - GATE_MARGIN * 2;
    const cell = inner / gridSize;
    const col = pal[blk.colorIdx % pal.length];

    blockAbsCells(blk).forEach(([rr, cc]) => {
      const cx = GATE_MARGIN + (cc + 0.5) * cell;
      const cy = GATE_MARGIN + (rr + 0.5) * cell;
      for (let i = 0; i < 10; i++) {
        const ang = Math.random() * Math.PI * 2;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * (1.5 + Math.random() * 3.5),
          vy: Math.sin(ang) * (1.5 + Math.random() * 3.5),
          life: 1,
          color: col,
          size: 4 + Math.random() * 4
        });
      }
    });

    blocks = blocks.filter((b) => b.id !== blk.id);
    // Thaw frozen blocks
    blocks.forEach((b) => {
      if (b.ice > 0) b.ice -= 1;
    });

    window.BJB.Audio.gateMatch();
    window.BJB.Storage.incrementQuest("gateCleared", 1);

    if (blk.coinBonus) {
      window.BJB.Storage.addCoins(15);
      window.BJB.Audio.coin();
      floatTexts.push({
        text: "+15 🪙",
        x: GATE_MARGIN + (blk.c + 0.5) * cell,
        y: GATE_MARGIN + (blk.r + 0.5) * cell,
        life: 1,
        color: "#fde047"
      });
    }

    if (dragInfo && dragInfo.blockId === blk.id) dragInfo = null;
    updateHud();

    if (blocks.length === 0) {
      triggerLevelWin();
    }
  }

  function triggerLevelWin() {
    if (ended) return;
    ended = true;
    clearInterval(tickInterval);
    window.BJB.Audio.win();

    const st = window.BJB.Storage.state;
    const isBoss = currentLevelNum % 5 === 0;
    const doubleEv = window.BJB.RemoteConfig?.get?.()?.liveOps?.doubleCoinEvent;
    const coinsEarned = (Math.min(120, 40 + currentLevelNum * 2) + (isBoss ? 30 : 0)) * (doubleEv ? 2 : 1);
    const starsEarned = isBoss ? 2 : 1;
    const piggyEarned = 15;

    st.levelsCompletedTotal += 1;
    if (currentLevelNum >= st.gateLevelUnlocked) {
      st.gateLevelUnlocked = currentLevelNum + 1;
    }
    window.BJB.Storage.addCoins(coinsEarned);
    window.BJB.Storage.addStars(starsEarned);
    window.BJB.Storage.addPiggy(piggyEarned);

    window.BJB.UI.showResultModal({
      mode: "gate",
      won: true,
      badgeText: isBoss ? "BOSS CLEARED" : "LEVEL CLEARED",
      title: `Level ${currentLevelNum} Cleared!`,
      subtitle: `${timeLeft}s remaining • Next level unlocked!`,
      coins: coinsEarned,
      stars: starsEarned,
      piggy: piggyEarned,
      canRevive: false,
      onPrimary: () => {
        window.BJB.AdManager.tryInterstitial("I1_GATE_WIN", () => {
          loadLevel(currentLevelNum + 1);
        });
      },
      onHome: () => {
        window.BJB.AdManager.tryInterstitial("I1_GATE_LOBBY", () => {
          window.BJB.UI.showScreen("home");
        });
      }
    });
  }

  function triggerLevelFail() {
    if (ended) return;
    ended = true;
    clearInterval(tickInterval);
    window.BJB.Audio.fail();

    const rcLive = window.BJB.RemoteConfig?.get?.()?.liveOps;
    const maxRevives = rcLive?.maxRevivesPerLevel ?? 2;
    const extraSecs = rcLive?.reviveExtraSeconds ?? 20;

    window.BJB.UI.showResultModal({
      mode: "gate",
      won: false,
      badgeText: "TIME'S UP",
      title: "Time's Up!",
      subtitle: `${blocks.length} block(s) left! Watch video for +${extraSecs}s!`,
      coins: 0,
      stars: 0,
      piggy: 0,
      canRevive: revivesUsed < maxRevives,
      reviveLabel: `Watch Ad: +${extraSecs}s Extra Time`,
      onRevive: () => {
        revivesUsed += 1;
        ended = false;
        timeLeft = extraSecs;
        tickInterval = setInterval(onSecondTick, 1000);
        window.BJB.Audio.fever();
        updateHud();
        window.BJB.UI.toast(`+${extraSecs}s Second Chance granted!`);
      },
      onPrimary: () => {
        window.BJB.Storage.state.levelsCompletedTotal += 1;
        window.BJB.Storage.save();
        window.BJB.AdManager.tryInterstitial("I1_GATE_RETRY", () => {
          loadLevel(currentLevelNum);
        });
      },
      onHome: () => {
        window.BJB.Storage.state.levelsCompletedTotal += 1;
        window.BJB.Storage.save();
        window.BJB.AdManager.tryInterstitial("I1_GATE_LOBBY", () => {
          window.BJB.UI.showScreen("home");
        });
      }
    });
  }

  function handleGateBooster(type) {
    if (ended) return;
    const st = window.BJB.Storage.state;
    const count = st.boosters[type] || 0;

    if (count <= 0) {
      const names = {
        freeze: "Freeze Timer (+12s)",
        gateHammer: "Break Any Block Hammer",
        magnet: "Auto Exit 1 Block"
      };
      window.BJB.AdManager.requestRewarded(
        "R3_GATE_BOOSTER",
        { icon: type === "gateHammer" ? "hammer" : type, title: names[type], desc: "Watch a short video for +1 instant Gate Booster!" },
        () => {
          st.boosters[type] += 1;
          window.BJB.Storage.save();
          window.BJB.UI.refreshBoosterBadges();
          window.BJB.Audio.coin();
          window.BJB.UI.toast(`+1 ${names[type]} added!`);
        }
      );
      return;
    }

    if (type === "freeze") {
      st.boosters.freeze -= 1;
      frozenTimer += 12;
      window.BJB.Audio.fever();
      window.BJB.Storage.save();
      window.BJB.UI.refreshBoosterBadges();
      updateHud();
      window.BJB.UI.toast("❄️ Timer frozen for 12s!");
    } else if (type === "gateHammer") {
      activeBooster = activeBooster === "gateHammer" ? null : "gateHammer";
      window.BJB.Audio.button();
      updateHud();
    } else if (type === "magnet") {
      if (blocks.length === 0) return;
      st.boosters.magnet -= 1;
      window.BJB.Storage.save();
      window.BJB.UI.refreshBoosterBadges();
      const target =
        blocks.find((b) => canBlockExitNow(b, blocks, walls, gates, gridSize)) ||
        blocks.find((b) => b.ice === 0) ||
        blocks[0];
      target.ice = 0;
      extractBlock(target, null);
    }
  }

  // ==================== POINTER SLIDING ====================
  function canvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height
    };
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (ended) return;
    const pos = canvasCoords(e);
    const inner = canvas.width - GATE_MARGIN * 2;
    const cell = inner / gridSize;
    const c = Math.floor((pos.x - GATE_MARGIN) / cell);
    const r = Math.floor((pos.y - GATE_MARGIN) / cell);
    if (r < 0 || r >= gridSize || c < 0 || c >= gridSize) return;

    const hit = blocks.find((b) => blockAbsCells(b).some(([br, bc]) => br === r && bc === c));
    if (!hit) return;

    if (activeBooster === "gateHammer") {
      window.BJB.Storage.state.boosters.gateHammer -= 1;
      activeBooster = null;
      window.BJB.Storage.save();
      window.BJB.UI.refreshBoosterBadges();
      window.BJB.Audio.smash();
      hit.ice = 0;
      extractBlock(hit, null);
      return;
    }

    if (hit.ice > 0) {
      window.BJB.Audio.fail();
      window.BJB.UI.toast(`❄️ Frozen! Clear ${hit.ice} other block(s) first!`);
      return;
    }

    dragInfo = {
      blockId: hit.id,
      anchorX: pos.x,
      anchorY: pos.y
    };
    window.BJB.Audio.pickup();
  });

  window.addEventListener("pointermove", (e) => {
    if (!dragInfo || ended) return;
    const blk = blocks.find((b) => b.id === dragInfo.blockId);
    if (!blk) {
      dragInfo = null;
      return;
    }

    const pos = canvasCoords(e);
    const inner = canvas.width - GATE_MARGIN * 2;
    const cell = inner / gridSize;
    const dx = pos.x - dragInfo.anchorX;
    const dy = pos.y - dragInfo.anchorY;
    const threshold = cell * 0.45;

    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;

    // Determine primary axis step
    let dr = 0;
    let dc = 0;
    if (Math.abs(dx) >= Math.abs(dy)) {
      dc = dx > 0 ? 1 : -1;
    } else {
      dr = dy > 0 ? 1 : -1;
    }

    // Check if sliding toward matching exit gate
    const exitGate = canBlockExitNow(blk, blocks, walls, gates, gridSize);
    if (exitGate) {
      const wantsExit =
        (exitGate.side === "top" && dr === -1) ||
        (exitGate.side === "bottom" && dr === 1) ||
        (exitGate.side === "left" && dc === -1) ||
        (exitGate.side === "right" && dc === 1);
      if (wantsExit) {
        extractBlock(blk, exitGate);
        return;
      }
    }

    // Normal slide step
    if (canSlideStep(blk, dr, dc, blocks, wallSet, gridSize)) {
      blk.r += dr;
      blk.c += dc;
      dragInfo.anchorX += dc * cell;
      dragInfo.anchorY += dr * cell;
      window.BJB.Audio.slide();

      // Auto-check if after sliding onto wall edge, user keeps dragging in same direction
      const postGate = canBlockExitNow(blk, blocks, walls, gates, gridSize);
      if (postGate) {
        const aligned =
          (postGate.side === "top" && dr === -1) ||
          (postGate.side === "bottom" && dr === 1) ||
          (postGate.side === "left" && dc === -1) ||
          (postGate.side === "right" && dc === 1);
        if (aligned) {
          extractBlock(blk, postGate);
          return;
        }
      }
    } else {
      // Allow secondary axis if primary blocked
      let sdr = 0;
      let sdc = 0;
      if (dr !== 0 && Math.abs(dx) >= threshold * 0.8) sdc = dx > 0 ? 1 : -1;
      else if (dc !== 0 && Math.abs(dy) >= threshold * 0.8) sdr = dy > 0 ? 1 : -1;
      if ((sdr !== 0 || sdc !== 0) && canSlideStep(blk, sdr, sdc, blocks, wallSet, gridSize)) {
        blk.r += sdr;
        blk.c += sdc;
        dragInfo.anchorX += sdc * cell;
        dragInfo.anchorY += sdr * cell;
        window.BJB.Audio.slide();
      }
    }
  });

  window.addEventListener("pointerup", () => {
    dragInfo = null;
  });

  // ==================== RENDERING ====================
  function roundRect(c2d, x, y, w, h, r) {
    c2d.beginPath();
    c2d.moveTo(x + r, y);
    c2d.arcTo(x + w, y, x + w, y + h, r);
    c2d.arcTo(x + w, y + h, x, y + h, r);
    c2d.arcTo(x, y + h, x, y, r);
    c2d.arcTo(x, y, x + w, y, r);
    c2d.closePath();
  }

  function render() {
    const w = canvas.width;
    const inner = w - GATE_MARGIN * 2;
    const cell = inner / gridSize;
    const pal = palette();
    const pulse = 0.5 + 0.5 * Math.sin(Date.now() * 0.006);

    ctx.clearRect(0, 0, w, w);

    // Outer metallic arena frame
    ctx.fillStyle = "#080d1b";
    ctx.fillRect(0, 0, w, w);

    // Playable floor
    ctx.fillStyle = "#0f172a";
    roundRect(ctx, GATE_MARGIN, GATE_MARGIN, inner, inner, 12);
    ctx.fill();

    // Recessed grid wells
    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? "#141e37" : "#182340";
        roundRect(ctx, GATE_MARGIN + c * cell + 2, GATE_MARGIN + r * cell + 2, cell - 4, cell - 4, 7);
        ctx.fill();
      }
    }

    // Beveled perimeter border
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 6;
    roundRect(ctx, GATE_MARGIN - 3, GATE_MARGIN - 3, inner + 6, inner + 6, 12);
    ctx.stroke();

    // Animated Glowing Portal Exit Gates with Directional Chevrons
    gates.forEach((g) => {
      const col = pal[g.colorIdx % pal.length];
      let gx = 0, gy = 0, gw = 0, gh = 0;
      if (g.side === "top") {
        gx = GATE_MARGIN + g.start * cell + 3; gy = 7; gw = g.len * cell - 6; gh = GATE_MARGIN - 9;
      } else if (g.side === "bottom") {
        gx = GATE_MARGIN + g.start * cell + 3; gy = w - GATE_MARGIN + 2; gw = g.len * cell - 6; gh = GATE_MARGIN - 9;
      } else if (g.side === "left") {
        gx = 7; gy = GATE_MARGIN + g.start * cell + 3; gw = GATE_MARGIN - 9; gh = g.len * cell - 6;
      } else {
        gx = w - GATE_MARGIN + 2; gy = GATE_MARGIN + g.start * cell + 3; gw = GATE_MARGIN - 9; gh = g.len * cell - 6;
      }

      ctx.save();
      ctx.fillStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 10 + pulse * 6;
      roundRect(ctx, gx, gy, gw, gh, 8);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Specular gate highlight
      ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
      roundRect(ctx, gx + 2, gy + 2, gw - 4, Math.max(4, gh * 0.28), 5);
      ctx.fill();

      // Outward chevron arrow
      ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const cx = gx + gw / 2;
      const cy = gy + gh / 2;
      ctx.beginPath();
      if (g.side === "top") {
        ctx.moveTo(cx - 6, cy + 3); ctx.lineTo(cx, cy - 3); ctx.lineTo(cx + 6, cy + 3);
      } else if (g.side === "bottom") {
        ctx.moveTo(cx - 6, cy - 3); ctx.lineTo(cx, cy + 3); ctx.lineTo(cx + 6, cy - 3);
      } else if (g.side === "left") {
        ctx.moveTo(cx + 3, cy - 6); ctx.lineTo(cx - 3, cy); ctx.lineTo(cx + 3, cy + 6);
      } else {
        ctx.moveTo(cx - 3, cy - 6); ctx.lineTo(cx + 3, cy); ctx.lineTo(cx - 3, cy + 6);
      }
      ctx.stroke();
      ctx.restore();
    });

    // Vector Steel/Rock Hazard Walls (No emoji)
    walls.forEach(([wr, wc]) => {
      const wx = GATE_MARGIN + wc * cell + 3.5;
      const wy = GATE_MARGIN + wr * cell + 3.5;
      const ws = cell - 7;
      ctx.fillStyle = "#334155";
      roundRect(ctx, wx, wy, ws, ws, 8);
      ctx.fill();
      ctx.fillStyle = "#475569";
      roundRect(ctx, wx + 2, wy + 2, ws - 4, ws - 6, 6);
      ctx.fill();
      // Diagonal metallic brace
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(wx + 8, wy + 8); ctx.lineTo(wx + ws - 8, wy + ws - 8);
      ctx.moveTo(wx + ws - 8, wy + 8); ctx.lineTo(wx + 8, wy + ws - 8);
      ctx.stroke();
      // 4 rivets
      ctx.fillStyle = "#94a3b8";
      [[6, 6], [ws - 6, 6], [6, ws - 6], [ws - 6, ws - 6]].forEach(([rx, ry]) => {
        ctx.beginPath();
        ctx.arc(wx + rx, wy + ry, 2, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    // 3D Glossy Movable Blocks
    blocks.forEach((blk) => {
      const col = pal[blk.colorIdx % pal.length];
      const cells = blockAbsCells(blk);
      const cellSet = new Set(cells.map(([r, c]) => `${r},${c}`));
      const isDragged = dragInfo && dragInfo.blockId === blk.id;

      ctx.save();
      if (isDragged) {
        ctx.shadowColor = "#ffffff";
        ctx.shadowBlur = 12;
      }

      cells.forEach(([rr, cc]) => {
        const x = GATE_MARGIN + cc * cell + 4;
        const y = GATE_MARGIN + rr * cell + 4;
        const s = cell - 8;
        ctx.fillStyle = col;
        roundRect(ctx, x, y, s, s, 9);
        ctx.fill();

        // Seamless connectors for multi-cell / L-shapes
        if (cellSet.has(`${rr},${cc + 1}`)) {
          ctx.fillRect(x + s - 6, y + 1, 14, s - 2);
        }
        if (cellSet.has(`${rr + 1},${cc}`)) {
          ctx.fillRect(x + 1, y + s - 6, s - 2, 14);
        }

        // Bottom bevel + top specular highlight
        ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
        roundRect(ctx, x, y + s * 0.68, s, s * 0.32, 7);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
        roundRect(ctx, x + 3, y + 3, s - 6, s * 0.28, 5);
        ctx.fill();

        // Tactile grip dot
        ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
        ctx.beginPath();
        ctx.arc(x + s / 2, y + s / 2, 2.8, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // Anchor badge: Vector Ice Lock or Gold Coin emblem
      const ax = GATE_MARGIN + (blk.c + blk.cells[0][1] + 0.5) * cell;
      const ay = GATE_MARGIN + (blk.r + blk.cells[0][0] + 0.5) * cell;
      if (blk.ice > 0) {
        // Frosted ice overlay across all cells of frozen block
        cells.forEach(([rr, cc]) => {
          const ix = GATE_MARGIN + cc * cell + 4;
          const iy = GATE_MARGIN + rr * cell + 4;
          const is = cell - 8;
          ctx.fillStyle = "rgba(186, 230, 253, 0.38)";
          roundRect(ctx, ix, iy, is, is, 8);
          ctx.fill();
          ctx.strokeStyle = "#e0f2fe";
          ctx.lineWidth = 2;
          ctx.stroke();
        });
        ctx.fillStyle = "#082f49";
        ctx.beginPath();
        ctx.arc(ax, ay, cell * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#7dd3fc";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.font = `900 ${Math.floor(cell * 0.3)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#ffffff";
        ctx.fillText(String(blk.ice), ax, ay + 1);
      } else if (blk.coinBonus) {
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.arc(ax, ay, cell * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.font = `900 ${Math.floor(cell * 0.24)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#451a03";
        ctx.fillText("$", ax, ay + 1);
      }
    });

    // Freeze tint overlay
    if (frozenTimer > 0) {
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 4;
      roundRect(ctx, GATE_MARGIN, GATE_MARGIN, inner, inner, 12);
      ctx.stroke();
    }

    // Particles
    particles = particles.filter((p) => p.life > 0.04);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.life *= 0.9;
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    floatTexts = floatTexts.filter((ft) => ft.life > 0.05);
    floatTexts.forEach((ft) => {
      ft.y -= 0.7;
      ft.life *= 0.96;
      ctx.save();
      ctx.globalAlpha = ft.life;
      ctx.font = "900 18px sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    });

    rafId = requestAnimationFrame(render);
  }

  document.querySelectorAll(".booster-btn[data-gate-booster]").forEach((btn) => {
    btn.addEventListener("click", () => handleGateBooster(btn.dataset.gateBooster));
  });

  document.getElementById("btn-gate-restart").addEventListener("click", () => {
    window.BJB.Audio.button();
    window.BJB.AdManager.tryInterstitial("I2_GATE_RESTART", () => {
      loadLevel(currentLevelNum);
    });
  });

  window.BJB = window.BJB || {};
  window.BJB.GateMode = {
    enter(lvl) {
      const target = lvl || window.BJB.Storage.state.gateLevelUnlocked || 1;
      loadLevel(target);
      if (!rafId) render();
    },
    leave() {
      if (tickInterval) {
        clearInterval(tickInterval);
        tickInterval = null;
      }
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
    openLevel(lvl) {
      loadLevel(lvl);
    }
  };
})();
