(function () {
  const GRID = 8;
  const BOARD_PAD = 12;

  const THEMES = {
    neon: ["#38bdf8", "#a855f7", "#f43f5e", "#10b981", "#f59e0b", "#6366f1"],
    royal: ["#fbbf24", "#ec4899", "#8b5cf6", "#38bdf8", "#34d399", "#fb7185"],
    candy: ["#fb7185", "#38bdf8", "#facc15", "#c084fc", "#4ade80", "#fb923c"],
    emerald: ["#34d399", "#a3e635", "#2dd4bf", "#06b6d4", "#fde047", "#818cf8"]
  };

  // Matrix shapes (1 = occupied)
  const SHAPES = [
    [[1]],
    [[1, 1]],
    [[1], [1]],
    [[1, 1, 1]],
    [[1], [1], [1]],
    [[1, 1, 1, 1]],
    [[1], [1], [1], [1]],
    [[1, 1], [1, 1]],
    [[1, 1, 1], [1, 1, 1], [1, 1, 1]],
    [[1, 0], [1, 1]],
    [[0, 1], [1, 1]],
    [[1, 1], [1, 0]],
    [[1, 1], [0, 1]],
    [[1, 0], [1, 0], [1, 1]],
    [[0, 1], [0, 1], [1, 1]],
    [[1, 1, 1], [0, 1, 0]],
    [[1, 1, 1], [1, 0, 0]],
    [[1, 1, 1], [0, 0, 1]],
    [[1, 1, 0], [0, 1, 1]],
    [[0, 1, 1], [1, 1, 0]],
    [[1, 1], [1, 1], [1, 1]],
    [[1, 1, 1], [1, 1, 1]]
  ];

  let board = [];
  let tray = [null, null, null];
  let selectedSlot = 0;
  let score = 0;
  let combo = 0;
  let fever = 0;
  let feverTurns = 0;
  let activeBooster = null; // null | "hammer" | "bomb"
  let undoStack = [];
  let particles = [];
  let floatingTexts = [];
  let revivesUsed = 0;
  let gameOver = false;
  let animFrameId = null;

  // 5,050+ Stage Mode State
  let isStageMode = true;
  let currentStageNum = 1;
  let targetLines = 4;
  let linesClearedStage = 0;
  let movesLeft = 12;

  // Dragging state
  let dragState = null; // { slotIdx, pointerType, clientX, clientY, ghostCanvas, hoverR, hoverC, valid }

  const canvas = document.getElementById("classic-canvas");
  const ctx = canvas.getContext("2d");
  const traySlots = Array.from(document.querySelectorAll(".tray-slot"));

  function palette() {
    const skin = window.BJB.Storage.state.activeSkin || "neon";
    return THEMES[skin] || THEMES.neon;
  }

  function makeEmptyBoard() {
    return Array.from({ length: GRID }, () => Array(GRID).fill(null));
  }

  function cloneBoard(b) {
    return b.map((row) => row.map((c) => (c ? { ...c } : null)));
  }

  function cloneTray(t) {
    return t.map((p) => (p ? { ...p, shape: p.shape.map((r) => [...r]) } : null));
  }

  function rotateMatrixCW(mat) {
    const rows = mat.length;
    const cols = mat[0].length;
    const res = Array.from({ length: cols }, () => Array(rows).fill(0));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        res[c][rows - 1 - r] = mat[r][c];
      }
    }
    return res;
  }

  function canPlace(shape, startR, startC) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[0].length; c++) {
        if (!shape[r][c]) continue;
        const br = startR + r;
        const bc = startC + c;
        if (br < 0 || br >= GRID || bc < 0 || bc >= GRID) return false;
        if (board[br][bc] !== null) return false;
      }
    }
    return true;
  }

  function canShapeFitAnywhere(shape) {
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        if (canPlace(shape, r, c)) return true;
      }
    }
    return false;
  }

  function countHazards() {
    let gifts = 0;
    let bombs = 0;
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        const cell = board[r][c];
        if (!cell) continue;
        if (cell.gift) gifts++;
        if (cell.bomb > 0) bombs++;
      }
    }
    return { gifts, bombs };
  }

  function randomPiece(forceSmall = false) {
    const hardBias = isStageMode && currentStageNum >= 8 && !forceSmall;
    const pool = forceSmall
      ? SHAPES.slice(0, 13)
      : hardBias && Math.random() < 0.55
        ? SHAPES.slice(8) // Larger / trickier shapes on harder stages
        : SHAPES;
    const shape = pool[Math.floor(Math.random() * pool.length)].map((r) => [...r]);
    const colorIdx = Math.floor(Math.random() * 6);
    const hazards = countHazards();
    let special = null; // null | "ice" | "bomb" | "gift"
    const roll = Math.random();
    const diffBoost = isStageMode ? Math.min(0.14, currentStageNum * 0.002) : 0;
    if ((score >= 60 || isStageMode) && hazards.gifts < 2 && roll < 0.1) {
      special = "gift";
    } else if ((score >= 160 || (isStageMode && currentStageNum >= 2)) && roll < 0.22 + diffBoost) {
      special = "ice";
    } else if ((score >= 280 || (isStageMode && currentStageNum >= 4)) && hazards.bombs < 3 && roll < 0.3 + diffBoost) {
      special = "bomb";
    }
    return { shape, colorIdx, special };
  }

  function buildStageBoard(stageNum) {
    const b = makeEmptyBoard();
    let s = (stageNum * 2654435761) >>> 0;
    function rand() {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    }

    const isBoss = stageNum % 5 === 0;
    const diff = window.BJB.RemoteConfig?.get?.()?.liveOps?.difficultyMode || "hard";
    const diffAdj = diff === "extreme" ? -2 : diff === "normal" ? 3 : 0;

    targetLines = Math.min(15, 4 + Math.floor(stageNum / 4) + (isBoss ? 2 : 0));
    movesLeft = Math.max(10, Math.round(targetLines * 2.05) + 4 - (isBoss ? 1 : 0) + diffAdj);
    linesClearedStage = 0;

    const clutterCount = Math.min(26, 8 + Math.floor(stageNum * 0.8) + (isBoss ? 4 : 0));
    const maxIce = Math.min(7, 1 + Math.floor(stageNum / 3) + (isBoss ? 2 : 0));
    const maxBombs = stageNum >= 3 ? Math.min(3, 1 + Math.floor(stageNum / 15) + (isBoss ? 1 : 0)) : 0;

    let placed = 0;
    let icePlaced = 0;
    let bombPlaced = 0;
    let giftPlaced = 0;

    for (let t = 0; t < 200 && placed < clutterCount; t++) {
      const r = Math.floor(rand() * GRID);
      const c = Math.floor(rand() * GRID);
      if (b[r][c]) continue;
      // Avoid completing an entire row/col on spawn
      const rowCount = b[r].filter(Boolean).length;
      let colCount = 0;
      for (let rr = 0; rr < GRID; rr++) if (b[rr][c]) colCount++;
      if (rowCount >= GRID - 2 || colCount >= GRID - 2) continue;

      const cell = {
        colorIdx: Math.floor(rand() * 6),
        ice: 0,
        bomb: 0,
        gift: false
      };
      if (bombPlaced < maxBombs && rand() < 0.22) {
        cell.bomb = isBoss ? 5 : 6;
        bombPlaced++;
      } else if (icePlaced < maxIce && rand() < 0.35) {
        cell.ice = isBoss || stageNum >= 20 ? 2 : 1;
        icePlaced++;
      } else if (giftPlaced === 0 && rand() < 0.15) {
        cell.gift = true;
        giftPlaced++;
      }
      b[r][c] = cell;
      placed++;
    }
    return b;
  }

  function spawnTray() {
    const newTray = [randomPiece(), randomPiece(), randomPiece()];
    // Guarantee at least one fits so fresh refill isn't an instant brick
    if (!newTray.some((p) => canShapeFitAnywhere(p.shape))) {
      for (let i = 0; i < 15; i++) {
        const candidate = randomPiece(true);
        if (canShapeFitAnywhere(candidate.shape)) {
          newTray[0] = candidate;
          break;
        }
      }
    }
    tray = newTray;
    selectedSlot = 0;
    renderTray();
  }

  function pushUndo() {
    undoStack.push({
      board: cloneBoard(board),
      tray: cloneTray(tray),
      score,
      combo,
      fever,
      feverTurns,
      movesLeft,
      linesClearedStage
    });
    if (undoStack.length > 5) undoStack.shift();
  }

  function spawnParticles(r, c, color, count = 8) {
    const cellSize = (canvas.width - BOARD_PAD * 2) / GRID;
    const cx = BOARD_PAD + (c + 0.5) * cellSize;
    const cy = BOARD_PAD + (r + 0.5) * cellSize;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.5 + Math.random() * 3.8;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 1,
        color,
        size: 3 + Math.random() * 4
      });
    }
  }

  function addFloatText(text, r, c, color = "#fde68a") {
    const cellSize = (canvas.width - BOARD_PAD * 2) / GRID;
    floatingTexts.push({
      text,
      x: BOARD_PAD + (c + 0.5) * cellSize,
      y: BOARD_PAD + (r + 0.5) * cellSize,
      life: 1,
      color
    });
  }

  function updateHud() {
    const st = window.BJB.Storage.state;
    if (score > st.highScoreClassic) {
      st.highScoreClassic = score;
      window.BJB.Storage.save();
    }

    const leftLbl = document.getElementById("classic-left-lbl");
    const leftVal = document.getElementById("classic-left-val");
    const rightLbl = document.getElementById("classic-right-lbl");
    const rightVal = document.getElementById("classic-right-val");
    const goalLbl = document.getElementById("classic-goal-label");

    if (isStageMode) {
      const isBoss = currentStageNum % 5 === 0;
      leftLbl.textContent = isBoss ? "BOSS" : "STAGE";
      leftVal.textContent = currentStageNum;
      rightLbl.textContent = "MOVES";
      rightVal.textContent = movesLeft;
      rightVal.classList.toggle("danger", movesLeft <= 4);
      goalLbl.textContent = `LINES ${Math.min(linesClearedStage, targetLines)}/${targetLines} • FEVER`;
    } else {
      leftLbl.textContent = "SCORE";
      leftVal.textContent = score;
      rightLbl.textContent = "BEST";
      rightVal.textContent = st.highScoreClassic;
      rightVal.classList.remove("danger");
      goalLbl.textContent = "FEVER";
    }

    document.getElementById("classic-fever-fill").style.width = `${feverTurns > 0 ? 100 : fever}%`;

    const comboTag = document.getElementById("classic-combo-tag");
    if (feverTurns > 0) {
      comboTag.textContent = `FEVER 2x (${feverTurns})`;
      comboTag.classList.remove("hidden");
    } else if (combo >= 2) {
      comboTag.textContent = `COMBO x${combo}`;
      comboTag.classList.remove("hidden");
    } else {
      comboTag.classList.add("hidden");
    }

    const hintEl = document.getElementById("classic-hint-bar");
    if (activeBooster === "hammer") {
      hintEl.textContent = "🔨 Tap any cell on the grid to SMASH a 3x3 area!";
      hintEl.classList.add("targeting");
    } else if (activeBooster === "bomb") {
      hintEl.textContent = "🌈 Tap any colored block to destroy ALL blocks of that color!";
      hintEl.classList.add("targeting");
    } else {
      hintEl.textContent = "Drag blocks onto 8x8 grid. Clear lines to smash ❄️ Ice & defuse 💣 Bombs!";
      hintEl.classList.remove("targeting");
    }

    document.querySelectorAll(".booster-btn[data-booster]").forEach((btn) => {
      btn.classList.toggle("active-mode", btn.dataset.booster === activeBooster);
    });
  }

  function triggerFeverSurge() {
    fever = 0;
    feverTurns = 5;
    window.BJB.Audio.fever();
    window.BJB.Storage.addCoins(15);
    window.BJB.Storage.incrementQuest("feversTriggered", 1);
    addFloatText("⚡ FEVER 2x +15🪙", 3.5, 3.5, "#38bdf8");

    // Lightning zaps up to 3 random blocks or hazards
    const filled = [];
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        if (board[r][c]) filled.push([r, c]);
      }
    }
    const pal = palette();
    for (let i = 0; i < 3 && filled.length > 0; i++) {
      const idx = Math.floor(Math.random() * filled.length);
      const [rr, cc] = filled.splice(idx, 1)[0];
      const cell = board[rr][cc];
      spawnParticles(rr, cc, pal[cell.colorIdx], 12);
      board[rr][cc] = null;
    }
  }

  function resolveClears(placedCellsCount, newlyPlacedCoords) {
    const newSet = new Set(newlyPlacedCoords.map(([r, c]) => `${r},${c}`));

    // Tick existing bombs
    let exploded = false;
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        const cell = board[r][c];
        if (cell && cell.bomb > 0 && !newSet.has(`${r},${c}`)) {
          cell.bomb -= 1;
          if (cell.bomb <= 0) exploded = true;
        }
      }
    }

    const fullRows = [];
    const fullCols = [];
    for (let r = 0; r < GRID; r++) {
      if (board[r].every((c) => c !== null)) fullRows.push(r);
    }
    for (let c = 0; c < GRID; c++) {
      let full = true;
      for (let r = 0; r < GRID; r++) {
        if (board[r][c] === null) {
          full = false;
          break;
        }
      }
      if (full) fullCols.push(c);
    }

    const toClear = new Set();
    fullRows.forEach((r) => {
      for (let c = 0; c < GRID; c++) toClear.add(`${r},${c}`);
    });
    fullCols.forEach((c) => {
      for (let r = 0; r < GRID; r++) toClear.add(`${r},${c}`);
    });

    const lines = fullRows.length + fullCols.length;
    const pal = palette();
    if (lines > 0) {
      combo += 1;
      window.BJB.Audio.clear(combo);
      window.BJB.Storage.incrementQuest("linesCleared", lines);

      toClear.forEach((key) => {
        const [r, c] = key.split(",").map(Number);
        const cell = board[r][c];
        if (!cell) return;
        if (cell.gift) {
          window.BJB.Storage.addCoins(25);
          window.BJB.Audio.coin();
          addFloatText("+25 🪙", r, c, "#fde047");
          cell.gift = false;
        }
        if (cell.ice > 0) {
          cell.ice -= 1; // Cracks 1 layer of ice
          spawnParticles(r, c, "#bae6fd", 6);
        } else {
          spawnParticles(r, c, pal[cell.colorIdx], 9);
          board[r][c] = null;
        }
      });

      if (isStageMode) {
        linesClearedStage += lines;
      }

      const mult = feverTurns > 0 ? 2 : 1;
      const gained = placedCellsCount * 10 + lines * 100 * combo * mult;
      score += gained;
      addFloatText(`+${gained}${combo > 1 ? ` (x${combo})` : ""}`, 3.5, 3.5, "#38bdf8");

      if (feverTurns > 0) {
        feverTurns -= 1;
      } else {
        fever = Math.min(100, fever + lines * 25 + combo * 8);
        if (fever >= 100) triggerFeverSurge();
      }
    } else {
      combo = 0;
      score += placedCellsCount * 10;
      if (feverTurns > 0) feverTurns -= 1;
    }

    if (isStageMode) {
      movesLeft = Math.max(0, movesLeft - 1);
      if (linesClearedStage >= targetLines) {
        updateHud();
        triggerStageWin();
        return;
      }
    }

    if (exploded) {
      triggerGameOver("💣 Bomb Exploded!");
      return;
    }

    if (isStageMode && movesLeft <= 0) {
      updateHud();
      triggerGameOver("Out of Moves!");
      return;
    }

    if (tray.every((p) => p === null)) {
      spawnTray();
    } else {
      // Select next available slot
      if (!tray[selectedSlot]) {
        selectedSlot = tray.findIndex((p) => p !== null);
      }
      renderTray();
    }

    updateHud();

    // Check if any remaining tray piece fits
    const anyFits = tray.some((p) => p && canShapeFitAnywhere(p.shape));
    if (!anyFits) {
      triggerGameOver("No Space Left!");
    }
  }

  function placePiece(slotIdx, startR, startC) {
    const piece = tray[slotIdx];
    if (!piece || !canPlace(piece.shape, startR, startC)) return false;

    pushUndo();
    let specialAssigned = false;
    const placedCoords = [];
    for (let r = 0; r < piece.shape.length; r++) {
      for (let c = 0; c < piece.shape[0].length; c++) {
        if (!piece.shape[r][c]) continue;
        const br = startR + r;
        const bc = startC + c;
        const cell = {
          colorIdx: piece.colorIdx,
          ice: 0,
          bomb: 0,
          gift: false
        };
        if (!specialAssigned && piece.special) {
          if (piece.special === "ice") cell.ice = 1;
          if (piece.special === "bomb") cell.bomb = 7;
          if (piece.special === "gift") cell.gift = true;
          specialAssigned = true;
        }
        board[br][bc] = cell;
        placedCoords.push([br, bc]);
      }
    }

    tray[slotIdx] = null;
    window.BJB.Audio.place();
    resolveClears(placedCoords.length, placedCoords);
    return true;
  }

  function triggerStageWin() {
    if (gameOver) return;
    gameOver = true;
    window.BJB.Audio.win();

    const st = window.BJB.Storage.state;
    const isBoss = currentStageNum % 5 === 0;
    const doubleEv = window.BJB.RemoteConfig?.get?.()?.liveOps?.doubleCoinEvent;
    const coinsEarned = (45 + Math.min(80, Math.floor(currentStageNum * 1.5)) + (isBoss ? 35 : 0)) * (doubleEv ? 2 : 1);
    const starsEarned = isBoss ? 2 : 1;
    const piggyEarned = 15;

    st.levelsCompletedTotal += 1;
    if (currentStageNum >= st.classicLevelUnlocked) {
      st.classicLevelUnlocked = currentStageNum + 1;
    }
    window.BJB.Storage.addCoins(coinsEarned);
    window.BJB.Storage.addStars(starsEarned);
    window.BJB.Storage.addPiggy(piggyEarned);

    window.BJB.UI.showResultModal({
      mode: "classic",
      won: true,
      badgeText: isBoss ? "BOSS STAGE CLEARED" : "STAGE CLEARED",
      title: `Stage ${currentStageNum} Cleared!`,
      subtitle: `${movesLeft} moves remaining • Score: ${score}`,
      coins: coinsEarned,
      stars: starsEarned,
      piggy: piggyEarned,
      canRevive: false,
      onPrimary: () => {
        window.BJB.AdManager.tryInterstitial("I1_CLASSIC_WIN", () => {
          startNewRun(true, currentStageNum + 1);
        });
      },
      onHome: () => {
        window.BJB.AdManager.tryInterstitial("I1_CLASSIC_LOBBY", () => {
          window.BJB.UI.showScreen("home");
        });
      }
    });
  }

  function triggerGameOver(reasonText) {
    if (gameOver) return;
    gameOver = true;
    window.BJB.Audio.fail();

    const rcLive = window.BJB.RemoteConfig?.get?.()?.liveOps;
    const doubleEv = rcLive?.doubleCoinEvent;
    const maxRevives = rcLive?.maxRevivesPerLevel ?? 2;
    const extraMoves = rcLive?.reviveExtraMoves ?? 6;
    const coinsEarned = isStageMode ? 0 : Math.max(10, Math.floor(score / 60)) * (doubleEv ? 2 : 1);
    const starsEarned = isStageMode ? 0 : score >= 600 ? 2 : score >= 200 ? 1 : 0;
    const piggyEarned = isStageMode ? 0 : 15;
    let settled = false;

    function settleRunRewards() {
      if (settled) return;
      settled = true;
      window.BJB.Storage.state.levelsCompletedTotal += 1;
      if (coinsEarned > 0) window.BJB.Storage.addCoins(coinsEarned);
      if (starsEarned > 0) window.BJB.Storage.addStars(starsEarned);
      if (piggyEarned > 0) window.BJB.Storage.addPiggy(piggyEarned);
      window.BJB.Storage.save();
    }

    const subtitleText = isStageMode
      ? `Cleared ${linesClearedStage}/${targetLines} lines! Watch Ad for +${extraMoves} Moves & Bomb Defusal!`
      : `Final Score: ${score} • Best: ${window.BJB.Storage.state.highScoreClassic}`;

    window.BJB.UI.showResultModal({
      mode: "classic",
      won: false,
      badgeText: "STAGE FAILED",
      title: reasonText,
      subtitle: subtitleText,
      coins: coinsEarned,
      stars: starsEarned,
      piggy: piggyEarned,
      canRevive: revivesUsed < maxRevives,
      reviveLabel: isStageMode ? `Watch Ad: +${extraMoves} Moves & Revive` : "Watch Ad: Second Chance",
      onRevive: () => {
        revivesUsed += 1;
        gameOver = false;
        if (isStageMode) movesLeft += extraMoves;
        // Clear 4x4 center AND defuse all bombs
        const pal = palette();
        for (let r = 0; r < GRID; r++) {
          for (let c = 0; c < GRID; c++) {
            if (board[r][c] && board[r][c].bomb > 0) {
              board[r][c].bomb = 0;
            }
            if (r >= 2 && r <= 5 && c >= 2 && c <= 5 && board[r][c]) {
              spawnParticles(r, c, pal[board[r][c].colorIdx], 10);
              board[r][c] = null;
            }
          }
        }
        if (tray.every((p) => p === null) || !tray.some((p) => p && canShapeFitAnywhere(p.shape))) {
          spawnTray();
        }
        window.BJB.Audio.fever();
        addFloatText(isStageMode ? `🔥 +${extraMoves} MOVES!` : "🔥 SECOND CHANCE!", 3.5, 3.5, "#fbbf24");
        updateHud();
      },
      onPrimary: () => {
        settleRunRewards();
        window.BJB.AdManager.tryInterstitial("I1_CLASSIC_END", () => {
          startNewRun(isStageMode, currentStageNum);
        });
      },
      onHome: () => {
        settleRunRewards();
        window.BJB.AdManager.tryInterstitial("I1_CLASSIC_LOBBY", () => {
          window.BJB.UI.showScreen("home");
        });
      }
    });
  }

  function applyBoardBooster(r, c) {
    const st = window.BJB.Storage.state;
    const pal = palette();
    if (activeBooster === "hammer") {
      if (st.boosters.hammer <= 0) return;
      let hasBlock = false;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < GRID && nc >= 0 && nc < GRID && board[nr][nc]) {
            hasBlock = true;
          }
        }
      }
      if (!hasBlock) {
        window.BJB.UI.toast("Tap near blocks to smash 3x3!");
        return;
      }
      pushUndo();
      st.boosters.hammer -= 1;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < GRID && nc >= 0 && nc < GRID && board[nr][nc]) {
            spawnParticles(nr, nc, pal[board[nr][nc].colorIdx], 10);
            board[nr][nc] = null;
          }
        }
      }
      window.BJB.Audio.smash();
      activeBooster = null;
      window.BJB.Storage.save();
      window.BJB.UI.refreshBoosterBadges();
      updateHud();
    } else if (activeBooster === "bomb") {
      const target = board[r][c];
      if (!target || st.boosters.bomb <= 0) {
        window.BJB.UI.toast("Tap a colored block!");
        return;
      }
      pushUndo();
      st.boosters.bomb -= 1;
      const targetColor = target.colorIdx;
      let removed = 0;
      for (let rr = 0; rr < GRID; rr++) {
        for (let cc = 0; cc < GRID; cc++) {
          if (board[rr][cc] && board[rr][cc].colorIdx === targetColor) {
            spawnParticles(rr, cc, pal[targetColor], 12);
            board[rr][cc] = null;
            removed++;
          }
        }
      }
      score += removed * 35;
      window.BJB.Audio.fever();
      activeBooster = null;
      window.BJB.Storage.save();
      window.BJB.UI.refreshBoosterBadges();
      updateHud();
    }
  }

  function handleBoosterClick(type) {
    if (gameOver) return;
    const st = window.BJB.Storage.state;
    const count = st.boosters[type] || 0;

    if (count <= 0) {
      const labels = {
        rotate: "Free Rotate Booster",
        hammer: "Free 3x3 Smash Hammer",
        bomb: "Free Color Bomb",
        undo: "Free Undo Move"
      };
      window.BJB.AdManager.requestRewarded(
        "R3_CLASSIC_BOOSTER",
        { icon: type, title: labels[type], desc: "Watch a short video to refill +1 booster immediately!" },
        () => {
          st.boosters[type] += 1;
          window.BJB.Storage.save();
          window.BJB.UI.refreshBoosterBadges();
          window.BJB.Audio.coin();
          window.BJB.UI.toast(`+1 ${labels[type]} added!`);
        }
      );
      return;
    }

    if (type === "rotate") {
      const piece = tray[selectedSlot] || tray.find((p) => p !== null);
      if (!piece) return;
      if (!tray[selectedSlot]) selectedSlot = tray.indexOf(piece);
      piece.shape = rotateMatrixCW(piece.shape);
      st.boosters.rotate -= 1;
      window.BJB.Audio.button();
      window.BJB.Storage.save();
      window.BJB.UI.refreshBoosterBadges();
      renderTray();
    } else if (type === "undo") {
      if (undoStack.length === 0) {
        window.BJB.UI.toast("Nothing to undo yet!");
        return;
      }
      const prev = undoStack.pop();
      board = prev.board;
      tray = prev.tray;
      score = prev.score;
      combo = prev.combo;
      fever = prev.fever;
      feverTurns = prev.feverTurns;
      if (typeof prev.movesLeft === "number") movesLeft = prev.movesLeft;
      if (typeof prev.linesClearedStage === "number") linesClearedStage = prev.linesClearedStage;
      st.boosters.undo -= 1;
      window.BJB.Audio.button();
      window.BJB.Storage.save();
      window.BJB.UI.refreshBoosterBadges();
      renderTray();
      updateHud();
    } else if (type === "hammer" || type === "bomb") {
      activeBooster = activeBooster === type ? null : type;
      window.BJB.Audio.button();
      updateHud();
    }
  }

  // ==================== RENDERING (AAA 3D BEVEL + PREDICTIVE CLEAR) ====================
  function drawCell(c2d, x, y, size, cell, pal, alpha = 1) {
    c2d.save();
    c2d.globalAlpha = alpha;
    const pad = 2.2;
    const bx = x + pad;
    const by = y + pad;
    const bs = size - pad * 2;
    const color = pal[cell.colorIdx % pal.length];

    // Base bevel gradient
    const grad = c2d.createLinearGradient(bx, by, bx, by + bs);
    grad.addColorStop(0, color);
    grad.addColorStop(1, "rgba(10, 15, 32, 0.45)");
    c2d.fillStyle = color;
    roundRect(c2d, bx, by, bs, bs, 7);
    c2d.fill();

    // Bottom depth shading
    c2d.fillStyle = "rgba(0, 0, 0, 0.24)";
    roundRect(c2d, bx, by + bs * 0.65, bs, bs * 0.35, 6);
    c2d.fill();

    // Top specular rim
    c2d.fillStyle = "rgba(255, 255, 255, 0.32)";
    roundRect(c2d, bx + 2, by + 2, bs - 4, bs * 0.3, 4);
    c2d.fill();

    // Inner subtle frame
    c2d.strokeStyle = "rgba(255, 255, 255, 0.22)";
    c2d.lineWidth = 1;
    roundRect(c2d, bx + 0.5, by + 0.5, bs - 1, bs - 1, 7);
    c2d.stroke();

    if (cell.ice > 0) {
      // Frosted crystal overlay (vector)
      c2d.fillStyle = "rgba(186, 230, 253, 0.38)";
      roundRect(c2d, bx + 1, by + 1, bs - 2, bs - 2, 6);
      c2d.fill();
      c2d.strokeStyle = "#e0f2fe";
      c2d.lineWidth = 2;
      roundRect(c2d, bx + 1.5, by + 1.5, bs - 3, bs - 3, 6);
      c2d.stroke();

      // Diagonal frost glint lines
      c2d.strokeStyle = "rgba(255,255,255,0.75)";
      c2d.lineWidth = 1.6;
      c2d.beginPath();
      c2d.moveTo(bx + 6, by + bs * 0.35);
      c2d.lineTo(bx + bs * 0.35, by + 6);
      c2d.moveTo(bx + bs * 0.62, by + bs - 6);
      c2d.lineTo(bx + bs - 6, by + bs * 0.62);
      c2d.stroke();

      if (cell.ice > 1) {
        c2d.fillStyle = "#082f49";
        c2d.beginPath();
        c2d.arc(x + size / 2, y + size / 2, bs * 0.24, 0, Math.PI * 2);
        c2d.fill();
        c2d.font = `900 ${Math.floor(bs * 0.32)}px sans-serif`;
        c2d.textAlign = "center";
        c2d.textBaseline = "middle";
        c2d.fillStyle = "#e0f2fe";
        c2d.fillText(String(cell.ice), x + size / 2, y + size / 2 + 1);
      }
    } else if (cell.bomb > 0) {
      // Metallic countdown bomb vector
      const cx = x + size / 2;
      const cy = y + size / 2 + 1;
      const pulse = 0.5 + 0.5 * Math.sin(Date.now() * 0.01);
      c2d.fillStyle = "#0f172a";
      c2d.beginPath();
      c2d.arc(cx, cy, bs * 0.33, 0, Math.PI * 2);
      c2d.fill();
      c2d.strokeStyle = cell.bomb <= 2 ? `rgba(248, 113, 113, ${0.6 + pulse * 0.4})` : "#f59e0b";
      c2d.lineWidth = 2;
      c2d.stroke();
      // Fuse spark
      c2d.fillStyle = `rgba(253, 224, 71, ${0.6 + pulse * 0.4})`;
      c2d.beginPath();
      c2d.arc(cx + bs * 0.24, cy - bs * 0.28, 3, 0, Math.PI * 2);
      c2d.fill();

      c2d.font = `900 ${Math.floor(bs * 0.38)}px sans-serif`;
      c2d.textAlign = "center";
      c2d.textBaseline = "middle";
      c2d.fillStyle = cell.bomb <= 2 ? "#f87171" : "#fde047";
      c2d.fillText(String(cell.bomb), cx, cy + 1);
    } else if (cell.gift) {
      // Golden gift ribbon vector
      const cx = x + size / 2;
      const cy = y + size / 2;
      c2d.fillStyle = "rgba(253, 224, 71, 0.85)";
      c2d.fillRect(cx - 2.5, by + 2, 5, bs - 4);
      c2d.fillRect(bx + 2, cy - 2.5, bs - 4, 5);
      c2d.fillStyle = "#fff";
      c2d.beginPath();
      c2d.arc(cx, cy, bs * 0.14, 0, Math.PI * 2);
      c2d.fill();
    }
    c2d.restore();
  }

  function roundRect(c2d, x, y, w, h, r) {
    c2d.beginPath();
    c2d.moveTo(x + r, y);
    c2d.arcTo(x + w, y, x + w, y + h, r);
    c2d.arcTo(x + w, y + h, x, y + h, r);
    c2d.arcTo(x, y + h, x, y, r);
    c2d.arcTo(x, y, x + w, y, r);
    c2d.closePath();
  }

  function getPredictedClearLines(shape, startR, startC) {
    const occ = new Set();
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[0].length; c++) {
        if (shape[r][c]) occ.add(`${startR + r},${startC + c}`);
      }
    }
    const rows = [];
    const cols = [];
    for (let r = 0; r < GRID; r++) {
      let full = true;
      for (let c = 0; c < GRID; c++) {
        if (!board[r][c] && !occ.has(`${r},${c}`)) {
          full = false;
          break;
        }
      }
      if (full) rows.push(r);
    }
    for (let c = 0; c < GRID; c++) {
      let full = true;
      for (let r = 0; r < GRID; r++) {
        if (!board[r][c] && !occ.has(`${r},${c}`)) {
          full = false;
          break;
        }
      }
      if (full) cols.push(c);
    }
    return { rows, cols };
  }

  function renderTray() {
    const pal = palette();
    traySlots.forEach((slotCanvas, idx) => {
      slotCanvas.classList.toggle("selected", idx === selectedSlot && tray[idx] !== null);
      const sctx = slotCanvas.getContext("2d");
      sctx.clearRect(0, 0, slotCanvas.width, slotCanvas.height);
      const piece = tray[idx];
      if (!piece) return;

      const fits = canShapeFitAnywhere(piece.shape);
      const rows = piece.shape.length;
      const cols = piece.shape[0].length;
      const maxDim = Math.max(rows, cols, 3);
      const cellSize = Math.floor((slotCanvas.width - 18) / maxDim);
      const offsetX = (slotCanvas.width - cols * cellSize) / 2;
      const offsetY = (slotCanvas.height - rows * cellSize) / 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (!piece.shape[r][c]) continue;
          drawCell(
            sctx,
            offsetX + c * cellSize,
            offsetY + r * cellSize,
            cellSize,
            {
              colorIdx: piece.colorIdx,
              ice: piece.special === "ice" && r === 0 && c === 0 ? 1 : 0,
              bomb: piece.special === "bomb" && r === 0 && c === 0 ? 7 : 0,
              gift: piece.special === "gift" && r === 0 && c === 0
            },
            pal,
            fits ? 1 : 0.36
          );
        }
      }
    });
  }

  function renderLoop() {
    const w = canvas.width;
    const inner = w - BOARD_PAD * 2;
    const cellSize = inner / GRID;
    const pal = palette();

    ctx.clearRect(0, 0, w, w);

    // Outer recessed bezel
    ctx.fillStyle = "#080d1b";
    ctx.fillRect(0, 0, w, w);
    ctx.fillStyle = feverTurns > 0 ? "#1b1338" : "#0e1528";
    roundRect(ctx, BOARD_PAD - 4, BOARD_PAD - 4, inner + 8, inner + 8, 12);
    ctx.fill();
    ctx.strokeStyle = feverTurns > 0 ? "rgba(168, 85, 247, 0.7)" : "rgba(56, 189, 248, 0.2)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Empty grid wells + filled blocks
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        const cx = BOARD_PAD + c * cellSize;
        const cy = BOARD_PAD + r * cellSize;
        ctx.fillStyle = (r + c) % 2 === 0 ? "#131c33" : "#16203a";
        roundRect(ctx, cx + 2, cy + 2, cellSize - 4, cellSize - 4, 6);
        ctx.fill();
        if (board[r][c]) {
          drawCell(ctx, cx, cy, cellSize, board[r][c], pal);
        }
      }
    }

    // Drag hover preview + predictive line-clear highlight
    if (dragState && dragState.hoverR !== null && dragState.hoverC !== null) {
      const piece = tray[dragState.slotIdx];
      if (piece) {
        const valid = dragState.valid;
        if (valid) {
          const pred = getPredictedClearLines(piece.shape, dragState.hoverR, dragState.hoverC);
          if (pred.rows.length > 0 || pred.cols.length > 0) {
            ctx.save();
            ctx.fillStyle = "rgba(56, 189, 248, 0.22)";
            ctx.strokeStyle = "rgba(253, 224, 71, 0.85)";
            ctx.lineWidth = 2;
            pred.rows.forEach((rr) => {
              roundRect(ctx, BOARD_PAD + 1, BOARD_PAD + rr * cellSize + 1, inner - 2, cellSize - 2, 8);
              ctx.fill();
              ctx.stroke();
            });
            pred.cols.forEach((cc) => {
              roundRect(ctx, BOARD_PAD + cc * cellSize + 1, BOARD_PAD + 1, cellSize - 2, inner - 2, 8);
              ctx.fill();
              ctx.stroke();
            });
            ctx.restore();
          }
        }

        for (let r = 0; r < piece.shape.length; r++) {
          for (let c = 0; c < piece.shape[0].length; c++) {
            if (!piece.shape[r][c]) continue;
            const br = dragState.hoverR + r;
            const bc = dragState.hoverC + c;
            if (br < 0 || br >= GRID || bc < 0 || bc >= GRID) continue;
            const cx = BOARD_PAD + bc * cellSize;
            const cy = BOARD_PAD + br * cellSize;
            if (valid) {
              drawCell(ctx, cx, cy, cellSize, { colorIdx: piece.colorIdx, ice: 0, bomb: 0, gift: false }, pal, 0.58);
            } else {
              ctx.fillStyle = "rgba(239, 68, 68, 0.45)";
              roundRect(ctx, cx + 3, cy + 3, cellSize - 6, cellSize - 6, 6);
              ctx.fill();
            }
          }
        }
      }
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

    // Floating texts
    floatingTexts = floatingTexts.filter((ft) => ft.life > 0.05);
    floatingTexts.forEach((ft) => {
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

    animFrameId = requestAnimationFrame(renderLoop);
  }

  // ==================== POINTER INPUT (DRAG + TAP) ====================
  function computeBoardTarget(clientX, clientY, piece, pointerType) {
    const rect = canvas.getBoundingClientRect();
    const liftY = pointerType === "touch" ? -56 : -14;
    const adjY = clientY + liftY;
    const relX = ((clientX - rect.left) / rect.width) * canvas.width - BOARD_PAD;
    const relY = ((adjY - rect.top) / rect.height) * canvas.height - BOARD_PAD;
    const inner = canvas.width - BOARD_PAD * 2;
    const cellSize = inner / GRID;

    const topLeftX = relX - (piece.shape[0].length * cellSize) / 2;
    const topLeftY = relY - (piece.shape.length * cellSize) / 2;
    const c = Math.round(topLeftX / cellSize);
    const r = Math.round(topLeftY / cellSize);

    if (relX < -40 || relX > inner + 40 || relY < -40 || relY > inner + 40) {
      return { r: null, c: null, valid: false };
    }
    return { r, c, valid: canPlace(piece.shape, r, c) };
  }

  function createFloatingGhost(piece, clientX, clientY, pointerType) {
    const pal = palette();
    const ghost = document.createElement("canvas");
    const cell = 34;
    ghost.width = piece.shape[0].length * cell;
    ghost.height = piece.shape.length * cell;
    ghost.style.position = "fixed";
    ghost.style.pointerEvents = "none";
    ghost.style.zIndex = "95";
    ghost.style.opacity = "0.92";
    const gctx = ghost.getContext("2d");
    for (let r = 0; r < piece.shape.length; r++) {
      for (let c = 0; c < piece.shape[0].length; c++) {
        if (piece.shape[r][c]) {
          drawCell(gctx, c * cell, r * cell, cell, { colorIdx: piece.colorIdx, ice: 0, bomb: 0, gift: false }, pal);
        }
      }
    }
    document.body.appendChild(ghost);
    positionGhost(ghost, clientX, clientY, pointerType);
    return ghost;
  }

  function positionGhost(ghost, clientX, clientY, pointerType) {
    const liftY = pointerType === "touch" ? -56 : -14;
    ghost.style.left = `${clientX - ghost.width / 2}px`;
    ghost.style.top = `${clientY + liftY - ghost.height / 2}px`;
  }

  traySlots.forEach((slotEl) => {
    slotEl.addEventListener("pointerdown", (e) => {
      if (gameOver) return;
      const idx = Number(slotEl.dataset.slot);
      const piece = tray[idx];
      if (!piece) return;
      e.preventDefault();
      selectedSlot = idx;
      activeBooster = null;
      updateHud();
      renderTray();
      window.BJB.Audio.pickup();

      const ghost = createFloatingGhost(piece, e.clientX, e.clientY, e.pointerType);
      dragState = {
        slotIdx: idx,
        pointerType: e.pointerType,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
        ghost,
        hoverR: null,
        hoverC: null,
        valid: false
      };
    });
  });

  window.addEventListener("pointermove", (e) => {
    if (!dragState) return;
    const dist = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY);
    if (dist > 8) dragState.moved = true;
    positionGhost(dragState.ghost, e.clientX, e.clientY, dragState.pointerType);
    const piece = tray[dragState.slotIdx];
    if (piece) {
      const target = computeBoardTarget(e.clientX, e.clientY, piece, dragState.pointerType);
      dragState.hoverR = target.r;
      dragState.hoverC = target.c;
      dragState.valid = target.valid;
    }
  });

  window.addEventListener("pointerup", () => {
    if (!dragState) return;
    const ds = dragState;
    dragState = null;
    if (ds.ghost && ds.ghost.parentNode) ds.ghost.parentNode.removeChild(ds.ghost);
    if (ds.moved && ds.hoverR !== null && ds.hoverC !== null && ds.valid) {
      placePiece(ds.slotIdx, ds.hoverR, ds.hoverC);
    }
  });

  canvas.addEventListener("pointerdown", (e) => {
    if (gameOver) return;
    const rect = canvas.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * canvas.width - BOARD_PAD;
    const relY = ((e.clientY - rect.top) / rect.height) * canvas.height - BOARD_PAD;
    const cellSize = (canvas.width - BOARD_PAD * 2) / GRID;
    const c = Math.floor(relX / cellSize);
    const r = Math.floor(relY / cellSize);
    if (r < 0 || r >= GRID || c < 0 || c >= GRID) return;

    if (activeBooster === "hammer" || activeBooster === "bomb") {
      applyBoardBooster(r, c);
      return;
    }

    // Tap-to-place fallback for selected piece
    const piece = tray[selectedSlot];
    if (piece) {
      const centerR = r - Math.floor(piece.shape.length / 2);
      const centerC = c - Math.floor(piece.shape[0].length / 2);
      if (canPlace(piece.shape, centerR, centerC)) {
        placePiece(selectedSlot, centerR, centerC);
      } else if (canPlace(piece.shape, r, c)) {
        placePiece(selectedSlot, r, c);
      }
    }
  });

  document.querySelectorAll(".booster-btn[data-booster]").forEach((btn) => {
    btn.addEventListener("click", () => handleBoosterClick(btn.dataset.booster));
  });

  document.getElementById("btn-classic-restart").addEventListener("click", () => {
    window.BJB.Audio.button();
    window.BJB.AdManager.tryInterstitial("I2_CLASSIC_RESTART", () => {
      startNewRun(isStageMode, currentStageNum);
    });
  });

  function startNewRun(stageModeFlag = true, stageNum = null) {
    isStageMode = stageModeFlag;
    if (isStageMode) {
      currentStageNum = stageNum || window.BJB.Storage.state.classicLevelUnlocked || 1;
      board = buildStageBoard(currentStageNum);
    } else {
      board = makeEmptyBoard();
    }
    score = 0;
    combo = 0;
    fever = 0;
    feverTurns = 0;
    undoStack = [];
    particles = [];
    floatingTexts = [];
    activeBooster = null;
    revivesUsed = 0;
    gameOver = false;
    spawnTray();
    updateHud();
  }

  window.BJB = window.BJB || {};
  window.BJB.ClassicMode = {
    enter(stageModeFlag = true, stageNum = null) {
      startNewRun(stageModeFlag, stageNum);
      renderTray();
      updateHud();
      if (!animFrameId) renderLoop();
    },
    openStage(stageNum) {
      startNewRun(true, stageNum);
    },
    leave() {
      if (animFrameId) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
    },
    refreshVisuals() {
      renderTray();
    }
  };
})();
