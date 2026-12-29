import {
  BACKGROUNDS,
  BG_ORDER,
  CARE_RULES,
  FOODS,
  FOOD_ORDER,
  GARDEN_MAX,
  MINIGAME_ENERGY_COST,
  SHOP_ITEM_ORDER,
  STAGE,
  STAGE_LABELS,
} from './shared/constants.js';
import {
  DEX_LIST,
  EGG_LINES,
  getSpecies,
} from './shared/species.js';
import {
  applyMinigameResult,
  buyOrEquipBackground,
  buyShopItem,
  cleanPet,
  createInitialState,
  createPet,
  evaluateBackgroundAlert,
  feedPet,
  formatDateKey,
  getCurrentPose,
  getDexBonuses,
  getEvolutionTendency,
  getGrowthProgress,
  getShortStatusLabel,
  isSleepTime,
  migrateState,
  petCreature,
  randomPetName,
  renamePet,
  rescueWithTreat,
  retirePetToGarden,
  sanitizeName,
  simulateToNow,
  swapGardenPet,
  syncHealthData,
  triggerAuraAscension,
  triggerEvolution,
  visitGardenPet,
  warmEgg,
} from './shared/engine.js';
import {
  UI_SPRITES,
  getAuraFrame,
  getSpriteFrame,
  renderBackgroundPixel,
} from './shared/sprites-data.js';

const SAVE_KEY = 'pixelpal_web_save_v1';

// ======================== STATE & CLOCK ========================
let virtualOffsetMs = 0;
let state = loadSave();
let viewMode = 'app'; // 'app' | 'widget'
let screen = state.pet ? 'index' : 'egg-select';
let screenStack = [];
let shopTab = 'items';
let eggIdx = 0;
let eggName = randomPetName();
let dexPage = 0;
let gardenPage = 0;
let dockCursorIdx = 0;
let menuCursorIdx = 0;
let tempPose = '';
let tempPoseUntil = 0;
let confirmReset = false;
let evolveMode = 'evolve';
let gameTimer = null;
let gameTimeout = null;
let homeTimer = null;
let toastTimer = null;
let crownHandler = null;
let crownConfirmHandler = null;
let activeMinigame = null; // null | 'catch' | 'rps' | 'train' | 'result'
const notifications = [];

function nowMs() {
  return Date.now() + virtualOffsetMs;
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return migrateState(parsed, Date.now());
    }
  } catch (e) {
    // ignore
  }
  return createInitialState(Date.now());
}

function persist() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (e) {
    // ignore
  }
}

function pushNotification(alert) {
  if (!alert) return;
  const d = new Date(nowMs());
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  notifications.unshift({ time: `${hh}:${mm}`, title: alert.title, content: alert.content });
  if (notifications.length > 20) notifications.pop();
  state.alertState.lastSentMs = nowMs();
  state.alertState.lastKind = alert.kind;
  renderNotifLog();
}

function checkAlert() {
  const alert = evaluateBackgroundAlert(state, nowMs());
  if (alert) pushNotification(alert);
}

// ======================== PIXEL CANVAS HELPERS ========================
const bgCache = {};
const spriteCache = {};

function makeCanvas(w, h, className = 'z-canvas') {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.className = className;
  return c;
}

function drawGridToCanvas(grid, palette, scale) {
  const h = grid.length;
  const w = grid[0].length;
  const c = document.createElement('canvas');
  c.width = w * scale;
  c.height = h * scale;
  const ctx = c.getContext('2d');
  for (let y = 0; y < h; y += 1) {
    const row = grid[y];
    for (let x = 0; x < w; x += 1) {
      const ch = row[x];
      if (ch === '.') continue;
      const col = palette[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  return c;
}

function getBgCanvas(bgId) {
  if (bgCache[bgId]) return bgCache[bgId];
  const c = document.createElement('canvas');
  c.width = 120;
  c.height = 120;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(120, 120);
  for (let y = 0; y < 120; y += 1) {
    for (let x = 0; x < 120; x += 1) {
      const [r, g, b, a] = renderBackgroundPixel(bgId, x, y);
      const i = (y * 120 + x) * 4;
      img.data[i] = r;
      img.data[i + 1] = g;
      img.data[i + 2] = b;
      img.data[i + 3] = a;
    }
  }
  ctx.putImageData(img, 0, 0);
  bgCache[bgId] = c;
  return c;
}

function getPetCanvas(speciesId, pose, scale = 7) {
  const key = `pet_${speciesId}_${pose}_${scale}`;
  if (!spriteCache[key]) {
    const fr = getSpriteFrame(speciesId, pose);
    spriteCache[key] = drawGridToCanvas(fr.grid, fr.palette, scale);
  }
  return spriteCache[key];
}

function getAuraCanvas(line, frameIdx, scale = 7) {
  const key = `aura_${line}_${frameIdx % 2}_${scale}`;
  if (!spriteCache[key]) {
    const fr = getAuraFrame(line, frameIdx % 2);
    spriteCache[key] = drawGridToCanvas(fr.grid, fr.palette, scale);
  }
  return spriteCache[key];
}

function getUiCanvas(name, scale = 3) {
  const key = `ui_${name}_${scale}`;
  if (!spriteCache[key]) {
    const sp = UI_SPRITES[name];
    spriteCache[key] = drawGridToCanvas(sp.grid, sp.palette, scale);
  }
  return spriteCache[key];
}

function cloneCanvasEl(src, x, y, w, h, className = 'z-canvas') {
  const c = makeCanvas(src.width, src.height, className);
  c.getContext('2d').drawImage(src, 0, 0);
  c.style.left = `${x}px`;
  c.style.top = `${y}px`;
  c.style.width = `${w}px`;
  c.style.height = `${h}px`;
  return c;
}

function hexColor(num) {
  return `#${num.toString(16).padStart(6, '0')}`;
}

function statColor(val) {
  if (val >= 60) return '#4ade80';
  if (val >= 30) return '#facc15';
  return '#ef4444';
}

function el(tag, styles, text) {
  const node = document.createElement(tag);
  if (styles) Object.assign(node.style, styles);
  if (text !== undefined) node.textContent = text;
  return node;
}

function addText(root, { x, y, w, h = 28, size = 18, color = '#f8fafc', text = '', left = false }) {
  const div = el('div', {
    left: `${x}px`,
    top: `${y}px`,
    width: `${w}px`,
    height: `${h}px`,
    fontSize: `${size}px`,
    color,
  }, text);
  div.className = left ? 'z-text left' : 'z-text';
  root.appendChild(div);
  return div;
}

function addBtn(root, { x, y, w, h = 44, radius = 14, bg = '#1e293b', color = '#f8fafc', border = '', size = 17, text = '', extraClass = '', onClick }) {
  const styles = {
    left: `${x}px`,
    top: `${y}px`,
    width: `${w}px`,
    height: `${h}px`,
    borderRadius: `${radius}px`,
    background: bg,
    color,
    fontSize: `${size}px`,
  };
  if (border) styles.border = border;
  const btn = el('button', styles, text);
  btn.className = extraClass ? `z-btn ${extraClass}` : 'z-btn';
  if (onClick) btn.addEventListener('click', onClick);
  root.appendChild(btn);
  return btn;
}

function addRect(root, { x, y, w, h, radius = 0, bg = '#1e293b' }) {
  const d = el('div', {
    left: `${x}px`,
    top: `${y}px`,
    width: `${w}px`,
    height: `${h}px`,
    borderRadius: `${radius}px`,
    background: bg,
  });
  d.className = 'z-rect';
  root.appendChild(d);
  return d;
}

function addBar(root, x, y, w, h, val, color) {
  addRect(root, { x, y, w, h, radius: Math.floor(h / 2), bg: '#1e293b' });
  const fw = Math.round(w * Math.max(0, Math.min(1, val / 100)));
  return addRect(root, { x, y, w: fw, h, radius: Math.floor(h / 2), bg: color });
}

function showToast(msg) {
  const t = document.getElementById('watchToast');
  t.textContent = msg;
  t.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

// ======================== NAVIGATION ========================
function clearTimers() {
  if (gameTimer) {
    clearInterval(gameTimer);
    gameTimer = null;
  }
  if (gameTimeout) {
    clearTimeout(gameTimeout);
    gameTimeout = null;
  }
  if (homeTimer) {
    clearInterval(homeTimer);
    homeTimer = null;
  }
  crownHandler = null;
  crownConfirmHandler = null;
}

function navigate(next, opts = {}) {
  clearTimers();
  if (opts.replace) {
    screenStack = [];
  } else if (screen !== next) {
    screenStack.push(screen);
  }
  screen = next;
  activeMinigame = null;
  if (opts.mode) evolveMode = opts.mode;
  render();
}

function goBack() {
  if (viewMode === 'widget') {
    setViewMode('app');
    return;
  }
  clearTimers();
  if (screen === 'play' && activeMinigame) {
    activeMinigame = null;
    render();
    return;
  }
  if (screenStack.length > 0) {
    screen = screenStack.pop();
  } else {
    screen = state.pet ? 'index' : 'egg-select';
  }
  render();
}

function setViewMode(mode) {
  viewMode = mode;
  document.getElementById('btnViewApp').classList.toggle('active', mode === 'app');
  document.getElementById('btnViewWidget').classList.toggle('active', mode === 'widget');
  clearTimers();
  render();
}

// ======================== SCREEN RENDERERS ========================
const DOCK_ITEMS = [
  { id: 'feed', label: 'FEED', x: 84, y: 368, w: 98, h: 48, textColor: '#7dd3fc' },
  { id: 'play', label: 'PLAY', x: 191, y: 368, w: 98, h: 48, textColor: '#86efac' },
  { id: 'menu', label: 'MENU', x: 298, y: 368, w: 98, h: 48, textColor: '#f8fafc' },
];

const MENU_ITEMS = [
  { id: 'clean', label: 'CLEAN', x: 78, y: 88, w: 156, h: 76, color: '#67e8f9' },
  { id: 'shop', label: 'SHOP', x: 246, y: 88, w: 156, h: 76, color: '#fde047' },
  { id: 'stat', label: 'STATUS', x: 78, y: 178, w: 156, h: 76, color: '#93c5fd' },
  { id: 'dex', label: 'PET DEX', x: 246, y: 178, w: 156, h: 76, color: '#d8b4fe' },
  { id: 'garden', label: 'GARDEN', x: 78, y: 268, w: 156, h: 76, color: '#6ee7b7' },
  { id: 'set', label: 'SETTINGS', x: 246, y: 268, w: 156, h: 76, color: '#cbd5e1' },
];

const POOP_SPOTS = [
  { x: 86, y: 248 },
  { x: 346, y: 248 },
  { x: 96, y: 294 },
  { x: 336, y: 294 },
];

function getBannerMode(pet) {
  if (!pet) return 'none';
  if (pet.readyToEvolve) return pet.stage === STAGE.EGG ? 'hatch' : 'evolve';
  if (pet.readyToAscend) return 'ascend';
  if (pet.isRunaway) return 'runaway';
  return 'none';
}

function render() {
  clearTimers();
  const root = document.getElementById('watchScreen');
  root.innerHTML = '';
  updateDeckReadout();

  if (viewMode === 'widget') {
    renderShortcutWidget(root);
    return;
  }

  simulateToNow(state, nowMs());
  if (!state.pet && screen === 'index') screen = 'egg-select';

  if (screen === 'index') renderHome(root);
  else if (screen === 'menu') renderMenu(root);
  else if (screen === 'egg-select') renderEggSelect(root);
  else if (screen === 'feed') renderFeed(root);
  else if (screen === 'play') renderPlayMenu(root);
  else if (screen === 'shop') renderShop(root);
  else if (screen === 'stat') renderStatus(root);
  else if (screen === 'dex') renderDex(root);
  else if (screen === 'garden') renderGarden(root);
  else if (screen === 'evolve') renderEvolve(root);
  else if (screen === 'set') renderSettings(root);
}

function renderShortcutWidget(root) {
  const host = el('div');
  host.className = 'widget-host';
  const lbl = el('div', null, 'ZEPP OS SHORTCUT CARD');
  lbl.className = 'widget-label';
  host.appendChild(lbl);

  const card = el('div');
  card.className = 'shortcut-card';
  host.appendChild(card);
  root.appendChild(host);

  const pet = state.pet;
  const imgSrc = pet
    ? pet.isRunaway
      ? getUiCanvas('runaway', 7)
      : getPetCanvas(pet.speciesId, 'idle0', 5)
    : getPetCanvas('slimelet', 'happy', 5);
  card.appendChild(cloneCanvasEl(imgSrc, 20, 52, 112, 112));

  addText(card, { x: 146, y: 24, w: 234, h: 30, size: 22, color: '#f8fafc', left: true, text: pet ? pet.name : 'PixelPal' });
  addText(card, { x: 146, y: 54, w: 234, h: 22, size: 15, color: '#facc15', left: true, text: pet ? getShortStatusLabel(state, nowMs()) : 'NO PET' });
  addBar(card, 146, 86, 224, 12, pet ? pet.hunger : 0, '#4ade80');
  addBar(card, 146, 110, 224, 12, pet ? pet.happiness : 0, '#f472b6');

  addBtn(card, {
    x: 146,
    y: 144,
    w: 106,
    h: 48,
    bg: '#38bdf8',
    color: '#0b101e',
    size: 16,
    text: 'FEED',
    onClick: () => {
      if (!state.pet) {
        setViewMode('app');
        navigate('egg-select', { replace: true });
        return;
      }
      const res = feedPet(state, 'basic', nowMs());
      persist();
      showToast(res.message);
      render();
    },
  });

  addBtn(card, {
    x: 264,
    y: 144,
    w: 106,
    h: 48,
    bg: '#a855f7',
    color: '#0b101e',
    size: 16,
    text: 'OPEN',
    onClick: () => setViewMode('app'),
  });
}

function computeAlertText(pet, t) {
  if (pet.isRunaway) {
    return `AWAY ${pet.runawayStepsWalked}/${CARE_RULES.runawayRescueSteps}`;
  }
  if (pet.readyToEvolve || pet.readyToAscend) return '';
  if (pet.stage === STAGE.EGG) {
    return `WARM ${Math.floor(pet.hatchProgress)}/${pet.hatchTarget}`;
  }
  if (pet.isSick) return pet.sickReason === 'tummy' ? 'TUMMY ACHE · MED' : 'SICK · USE MED';
  const pose = getCurrentPose(state, t, '');
  if (pose === 'sleep') return 'SLEEPING · ZZZ';
  return '';
}

function drawBezelArcs(canvas, hungerVal, happyVal) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 480, 480);
  const cx = 240;
  const cy = 240;
  const r = 228;
  const deg = (d) => (d * Math.PI) / 180;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';

  // Left Hunger track (150 -> 210 deg) & Right Mood track (-30 -> 30 deg)
  ctx.strokeStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(cx, cy, r, deg(150), deg(210), false);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r, deg(-30), deg(30), false);
  ctx.stroke();

  const hSpan = Math.round(60 * Math.max(0, Math.min(1, hungerVal / 100)));
  if (hSpan >= 2) {
    ctx.strokeStyle = statColor(hungerVal);
    ctx.beginPath();
    ctx.arc(cx, cy, r, deg(150), deg(150 + hSpan), false);
    ctx.stroke();
  }

  const mSpan = Math.round(60 * Math.max(0, Math.min(1, happyVal / 100)));
  if (mSpan >= 2) {
    ctx.strokeStyle = statColor(happyVal);
    ctx.beginPath();
    ctx.arc(cx, cy, r, deg(30 - mSpan), deg(30), false);
    ctx.stroke();
  }
}

function renderMenu(root) {
  addHeader(root, 'MENU', goBack);

  menuCursorIdx %= MENU_ITEMS.length;
  const cursorEl = el('div', {
    border: '2px solid #38bdf8',
    borderRadius: '20px',
    boxShadow: '0 0 10px rgba(56, 189, 248, 0.45)',
  });
  cursorEl.className = 'z-cursor';
  const moveCursor = () => {
    const it = MENU_ITEMS[menuCursorIdx];
    cursorEl.style.left = `${it.x - 2}px`;
    cursorEl.style.top = `${it.y - 2}px`;
    cursorEl.style.width = `${it.w + 4}px`;
    cursorEl.style.height = `${it.h + 4}px`;
  };
  moveCursor();
  root.appendChild(cursorEl);

  const activate = (idx) => {
    const it = MENU_ITEMS[idx];
    if (!it) return;
    menuCursorIdx = idx;
    moveCursor();
    if (it.id === 'clean') {
      const res = cleanPet(state);
      persist();
      showToast(res.message);
      return;
    }
    navigate(it.id);
  };

  MENU_ITEMS.forEach((it, idx) => {
    addBtn(root, {
      x: it.x,
      y: it.y,
      w: it.w,
      h: it.h,
      radius: 18,
      bg: '#162032',
      border: '1px solid #334155',
      color: it.color,
      size: 18,
      text: it.label,
      onClick: () => activate(idx),
    });
  });

  crownHandler = (dir) => {
    menuCursorIdx = (menuCursorIdx + dir + MENU_ITEMS.length) % MENU_ITEMS.length;
    moveCursor();
  };
  crownConfirmHandler = () => activate(menuCursorIdx);
}

function renderHome(root) {
  const t = nowMs();
  const pet = state.pet;

  root.appendChild(cloneCanvasEl(getBgCanvas(state.activeBg || 'meadow'), 0, 0, 480, 480));

  // Curved Left (Hunger) & Right (Mood) Bezel Progress Arcs
  const arcCanvas = makeCanvas(480, 480, 'z-canvas');
  arcCanvas.style.left = '0px';
  arcCanvas.style.top = '0px';
  arcCanvas.style.width = '480px';
  arcCanvas.style.height = '480px';
  arcCanvas.style.pointerEvents = 'none';
  root.appendChild(arcCanvas);

  let lastArcKey = '';
  const syncArcs = () => {
    const hSpan = Math.round(60 * Math.max(0, Math.min(1, pet.hunger / 100)));
    const hCol = statColor(pet.hunger);
    const mSpan = Math.round(60 * Math.max(0, Math.min(1, pet.happiness / 100)));
    const mCol = statColor(pet.happiness);
    const key = `${hSpan}:${hCol}:${mSpan}:${mCol}`;
    if (key === lastArcKey) return;
    lastArcKey = key;
    drawBezelArcs(arcCanvas, pet.hunger, pet.happiness);
  };
  syncArcs();

  addText(root, { x: 44, y: 342, w: 22, h: 18, size: 12, color: '#64748b', text: 'H' });
  addText(root, { x: 414, y: 342, w: 22, h: 18, size: 12, color: '#64748b', text: 'M' });

  // Minimal 1-line top header: NAME · COINS
  let lastHeader = `${pet.name} · ${state.coins}C`;
  const headerTxt = addText(root, { x: 110, y: 34, w: 260, h: 30, size: 21, text: lastHeader });

  // Conditional micro-alert (empty during normal healthy awake play)
  let lastAlert = computeAlertText(pet, t);
  const alertTxt = addText(root, { x: 100, y: 66, w: 280, h: 22, size: 14, color: '#38bdf8', text: lastAlert });

  const auraHolder = el('div');
  root.appendChild(auraHolder);
  const petHolder = el('div');
  root.appendChild(petHolder);

  let lastCreatureKey = '';
  let lastAuraKey = '';
  const initialPoops = pet.isRunaway ? 0 : Math.min(4, pet.poops || 0);
  const initialBannerMode = getBannerMode(pet);

  const drawCreature = (ts) => {
    const pose = getCurrentPose(state, ts, tempPose && ts < tempPoseUntil ? tempPose : '');
    if (ts >= tempPoseUntil) tempPose = '';
    const showAura = Boolean(pet.hasAura && !pet.isRunaway);
    const af = Math.floor(ts / 650) % 2;
    const auraKey = `${showAura}:${pet.line}:${af}`;
    if (auraKey !== lastAuraKey) {
      lastAuraKey = auraKey;
      auraHolder.innerHTML = '';
      if (showAura) {
        auraHolder.appendChild(cloneCanvasEl(getAuraCanvas(pet.line, af, 7), 128, 112, 224, 224));
      }
    }
    const creatureKey = `${pet.speciesId}:${pose}`;
    if (creatureKey !== lastCreatureKey) {
      lastCreatureKey = creatureKey;
      petHolder.innerHTML = '';
      const sprite = pose === 'runaway' ? getUiCanvas('runaway', 7) : getPetCanvas(pet.speciesId, pose, 7);
      const pCanvas = cloneCanvasEl(sprite, 156, 136, 168, 168, 'z-canvas z-clickable');
      pCanvas.addEventListener('click', () => {
        const now = nowMs();
        const res = pet.stage === STAGE.EGG ? warmEgg(state, now) : petCreature(state, now);
        persist();
        if (res.ok) {
          tempPose = res.pose || 'happy';
          tempPoseUntil = now + 1800;
        }
        showToast(res.message);
        render();
      });
      petHolder.appendChild(pCanvas);
    }
  };
  drawCreature(t);

  // Poops
  if (!pet.isRunaway) {
    for (let i = 0; i < Math.min(4, pet.poops || 0); i += 1) {
      const pt = POOP_SPOTS[i];
      const pc = cloneCanvasEl(getUiCanvas('poop', 3), pt.x, pt.y, 48, 48, 'z-canvas z-clickable');
      pc.addEventListener('click', () => {
        const res = cleanPet(state);
        persist();
        tempPose = 'happy';
        tempPoseUntil = nowMs() + 1600;
        showToast(res.message);
        render();
      });
      root.appendChild(pc);
    }
  }

  // Evolve / Ascend / Runaway action pill between pet and dock
  if (pet.readyToEvolve) {
    addBtn(root, {
      x: 150,
      y: 312,
      w: 180,
      h: 40,
      radius: 20,
      bg: '#facc15',
      color: '#0f172a',
      size: 18,
      text: pet.stage === STAGE.EGG ? 'HATCH!' : 'EVOLVE!',
      extraClass: 'z-pulse',
      onClick: () => navigate('evolve', { mode: 'evolve' }),
    });
  } else if (pet.readyToAscend) {
    addBtn(root, {
      x: 140,
      y: 312,
      w: 200,
      h: 40,
      radius: 20,
      bg: '#c084fc',
      color: '#0f172a',
      size: 17,
      text: 'ASCEND AURA ★',
      extraClass: 'z-pulse',
      onClick: () => navigate('evolve', { mode: 'ascend' }),
    });
  } else if (pet.isRunaway) {
    addBtn(root, {
      x: 136,
      y: 312,
      w: 208,
      h: 40,
      radius: 20,
      bg: '#ef4444',
      color: '#ffffff',
      size: 16,
      text: `CALL BACK (${CARE_RULES.runawayTreatCost}C)`,
      onClick: () => {
        const res = rescueWithTreat(state);
        persist();
        showToast(res.message);
        render();
      },
    });
  }

  dockCursorIdx %= DOCK_ITEMS.length;
  const cursorEl = el('div', {
    border: '2px solid #38bdf8',
    borderRadius: '26px',
    boxShadow: '0 0 10px rgba(56, 189, 248, 0.45)',
  });
  cursorEl.className = 'z-cursor';
  const moveCursor = () => {
    const it = DOCK_ITEMS[dockCursorIdx];
    cursorEl.style.left = `${it.x - 2}px`;
    cursorEl.style.top = `${it.y - 2}px`;
    cursorEl.style.width = `${it.w + 4}px`;
    cursorEl.style.height = `${it.h + 4}px`;
  };
  moveCursor();
  root.appendChild(cursorEl);

  const activateDock = (idx) => {
    const it = DOCK_ITEMS[idx];
    if (!it) return;
    dockCursorIdx = idx;
    moveCursor();
    navigate(it.id);
  };

  DOCK_ITEMS.forEach((it, idx) => {
    addBtn(root, {
      x: it.x,
      y: it.y,
      w: it.w,
      h: it.h,
      radius: 24,
      bg: '#162032',
      border: '1px solid #334155',
      color: it.textColor,
      size: 16,
      text: it.label,
      onClick: () => activateDock(idx),
    });
  });

  crownHandler = (dir) => {
    dockCursorIdx = (dockCursorIdx + dir + DOCK_ITEMS.length) % DOCK_ITEMS.length;
    moveCursor();
  };
  crownConfirmHandler = () => activateDock(dockCursorIdx);

  homeTimer = setInterval(() => {
    const ts = nowMs();
    simulateToNow(state, ts);
    const curPoops = pet.isRunaway ? 0 : Math.min(4, pet.poops || 0);
    const curBannerMode = getBannerMode(pet);
    if (curPoops !== initialPoops || curBannerMode !== initialBannerMode) {
      render();
      return;
    }
    const headerVal = `${pet.name} · ${state.coins}C`;
    if (headerVal !== lastHeader) {
      lastHeader = headerVal;
      headerTxt.textContent = headerVal;
    }
    const alertVal = computeAlertText(pet, ts);
    if (alertVal !== lastAlert) {
      lastAlert = alertVal;
      alertTxt.textContent = alertVal;
    }
    syncArcs();
    drawCreature(ts);
  }, 650);
}

function renderEggSelect(root) {
  const bonuses = getDexBonuses(state);
  const line = EGG_LINES[eggIdx];

  addText(root, { x: 90, y: 26, w: 300, h: 32, size: 23, text: 'CHOOSE YOUR EGG' });
  addText(root, {
    x: 80,
    y: 56,
    w: 320,
    h: 22,
    size: 14,
    color: '#facc15',
    text: bonuses.discoveredCount > 0
      ? `DEX ${bonuses.discoveredCount}/21 · HATCH ${bonuses.hatchTarget}`
      : `HATCH IN ${bonuses.hatchTarget} STEPS OR TAP`,
  });

  root.appendChild(cloneCanvasEl(getPetCanvas(line.eggId, 'idle0', 7), 156, 86, 168, 168));

  addBtn(root, {
    x: 68, y: 144, w: 62, h: 62, radius: 31, size: 26, text: '<',
    onClick: () => { eggIdx = (eggIdx - 1 + EGG_LINES.length) % EGG_LINES.length; render(); },
  });
  addBtn(root, {
    x: 350, y: 144, w: 62, h: 62, radius: 31, size: 26, text: '>',
    onClick: () => { eggIdx = (eggIdx + 1) % EGG_LINES.length; render(); },
  });

  addText(root, { x: 90, y: 254, w: 300, h: 28, size: 22, color: line.accentHex, text: line.name });
  addText(root, { x: 90, y: 280, w: 300, h: 22, size: 14, color: '#94a3b8', text: `${line.subtitle} · AURA: ${line.auraName}` });

  const nameInput = document.createElement('input');
  nameInput.className = 'z-input';
  nameInput.maxLength = 10;
  nameInput.value = eggName;
  nameInput.placeholder = 'NAME';
  Object.assign(nameInput.style, { left: '96px', top: '312px', width: '176px', height: '44px' });
  nameInput.addEventListener('input', () => { eggName = sanitizeName(nameInput.value); });
  root.appendChild(nameInput);

  addBtn(root, {
    x: 282, y: 312, w: 102, h: 44, radius: 12, bg: '#334155', color: '#facc15', size: 15, text: 'RANDOM',
    onClick: () => { eggName = randomPetName(eggName); nameInput.value = eggName; },
  });

  addBtn(root, {
    x: 128, y: 374, w: 224, h: 54, radius: 27, bg: '#22c55e', color: '#0b101e', size: 21, text: 'CHOOSE EGG',
    onClick: () => {
      eggName = sanitizeName(nameInput.value || eggName);
      state.pet = createPet(line.id, eggName, nowMs(), state);
      state.lastUpdatedMs = nowMs();
      persist();
      showToast(`${eggName} CHOSEN!`);
      navigate('index', { replace: true });
    },
  });

  crownHandler = (dir) => {
    eggIdx = (eggIdx + dir + EGG_LINES.length) % EGG_LINES.length;
    render();
  };
}

function addHeader(root, title, onBack) {
  addText(root, { x: 90, y: 24, w: 300, h: 34, size: 23, text: title });
  if (onBack) {
    addBtn(root, { x: 170, y: 416, w: 140, h: 44, radius: 22, bg: '#1e293b', size: 18, text: 'BACK', onClick: onBack });
  }
}

function renderFeed(root) {
  addHeader(root, 'FEED & CARE', goBack);
  const pet = state.pet;
  addText(root, {
    x: 70, y: 62, w: 340, h: 24, size: 15, color: '#facc15',
    text: pet ? `H:${Math.round(pet.hunger)} M:${Math.round(pet.happiness)} HP:${Math.round(pet.health)} · ${state.coins}C` : `${state.coins}C`,
  });

  FOOD_ORDER.forEach((id, i) => {
    const f = FOODS[id];
    const y = 98 + i * 54;
    root.appendChild(cloneCanvasEl(getUiCanvas(f.icon, 3), 78, y + 1, 44, 44));
    const qty = state.inventory[id] || 0;
    const tag = id === 'protein' ? 'FIT' : id === 'salad' ? 'GNT' : id === 'candy' ? 'SEC' : 'CURE';
    const label = f.free ? `${f.name} (FREE)` : `${f.name} [${tag}] x${qty}`;
    addBtn(root, {
      x: 130, y, w: 274, h: 46, radius: 14,
      bg: f.cure ? '#0284c7' : f.free ? '#15803d' : '#1e293b',
      size: 16, text: label,
      onClick: () => {
        const res = feedPet(state, id, nowMs());
        persist();
        showToast(res.message);
        render();
      },
    });
  });

  const extraY = 98 + FOOD_ORDER.length * 54;
  addBtn(root, {
    x: 100, y: extraY, w: 136, h: 40, radius: 14, bg: '#06b6d4', color: '#0b101e', size: 15, text: 'BATH CLEAN',
    onClick: () => { const res = cleanPet(state); persist(); showToast(res.message); render(); },
  });
  if (pet && pet.isRunaway) {
    addBtn(root, {
      x: 244, y: extraY, w: 136, h: 40, radius: 14, bg: '#ef4444', color: '#ffffff', size: 14,
      text: `CALL (${CARE_RULES.runawayTreatCost}C)`,
      onClick: () => { const res = rescueWithTreat(state); persist(); showToast(res.message); render(); },
    });
  } else {
    addBtn(root, {
      x: 244, y: extraY, w: 136, h: 40, radius: 14, bg: '#f59e0b', color: '#0b101e', size: 15, text: 'BUY SHOP',
      onClick: () => navigate('shop'),
    });
  }
}

function renderPlayMenu(root) {
  addHeader(root, 'MINI GAMES', goBack);
  const pet = state.pet;
  addText(root, {
    x: 80, y: 64, w: 320, h: 24, size: 16, color: '#facc15',
    text: pet ? `ENERGY: ${Math.round(pet.energy)} (COST ${MINIGAME_ENERGY_COST})` : 'NO PET',
  });

  const blocked = !pet || pet.stage === STAGE.EGG || pet.isRunaway || pet.energy < MINIGAME_ENERGY_COST;
  const blockedMsg = !pet
    ? 'NO PET'
    : pet.stage === STAGE.EGG
      ? 'HATCH EGG FIRST!'
      : pet.isRunaway
        ? 'RESCUE PET FIRST!'
        : 'LOW ENERGY!';

  const games = [
    { id: 'catch', label: 'CROWN CATCH', sub: 'FIT + SECRET', bg: '#0ea5e9', fn: () => startCatchGame(root) },
    { id: 'rps', label: 'RPS DUEL', sub: 'GENTLE + SECRET', bg: '#a855f7', fn: () => startRpsGame(root) },
    { id: 'train', label: 'TAP TRAIN', sub: 'BIG FITNESS BOOST', bg: '#f97316', fn: () => startTrainGame(root) },
  ];

  games.forEach((g, i) => {
    addBtn(root, {
      x: 92, y: 112 + i * 94, w: 296, h: 72, radius: 18,
      bg: blocked ? '#1e293b' : g.bg,
      color: blocked ? '#94a3b8' : '#0b101e',
      size: 19,
      text: `${g.label}\n${g.sub}`,
      onClick: () => {
        if (blocked) { showToast(blockedMsg); return; }
        activeMinigame = g.id;
        g.fn();
      },
    });
  });
}

function startCatchGame(root) {
  clearTimers();
  root.innerHTML = '';
  const lanes = [108, 216, 324];
  let lane = 1;
  let score = 0;
  let lives = 3;
  let ticks = 0;
  const maxTicks = 200;
  const drops = [];

  const hud = addText(root, { x: 80, y: 34, w: 320, h: 30, size: 19, color: '#facc15', text: 'SCORE 0 · ♥♥♥ · 20s' });
  const petEl = cloneCanvasEl(getPetCanvas(state.pet.speciesId, 'idle0', 3), lanes[lane] - 18, 280, 72, 72);
  root.appendChild(petEl);

  const move = (dir) => {
    lane = Math.max(0, Math.min(2, lane + dir));
    petEl.style.left = `${lanes[lane] - 18}px`;
  };
  crownHandler = move;

  addBtn(root, { x: 78, y: 368, w: 136, h: 56, radius: 20, size: 22, text: '< LEFT', onClick: () => move(-1) });
  addBtn(root, { x: 266, y: 368, w: 136, h: 56, radius: 20, size: 22, text: 'RIGHT >', onClick: () => move(1) });

  gameTimer = setInterval(() => {
    ticks += 1;
    if (ticks % 9 === 1 && drops.length < 4) {
      const l = Math.floor(Math.random() * 3);
      const roll = Math.random();
      const kind = roll < 0.25 ? 'bomb' : roll < 0.45 ? 'star' : 'apple';
      const dEl = cloneCanvasEl(getUiCanvas(`game_${kind}`, 3), lanes[l] - 6, 78, 48, 48);
      root.appendChild(dEl);
      drops.push({ lane: l, y: 78, kind, el: dEl });
    }
    for (let i = drops.length - 1; i >= 0; i -= 1) {
      const d = drops[i];
      d.y += 14;
      d.el.style.top = `${d.y}px`;
      if (d.y >= 266 && d.y <= 324 && d.lane === lane) {
        if (d.kind === 'bomb') lives -= 1;
        else score += d.kind === 'star' ? 2 : 1;
        d.el.remove();
        drops.splice(i, 1);
      } else if (d.y > 350) {
        d.el.remove();
        drops.splice(i, 1);
      }
    }
    const secLeft = Math.max(0, Math.ceil((maxTicks - ticks) / 10));
    hud.textContent = `SCORE ${score} · ${'♥'.repeat(Math.max(0, lives)) || 'X'} · ${secLeft}s`;
    if (lives <= 0 || ticks >= maxTicks) {
      clearTimers();
      finishGame(root, 'catch', { won: lives > 0 && score >= 6, score });
    }
  }, 100);
}

function startRpsGame(root) {
  clearTimers();
  root.innerHTML = '';
  let wins = 0;
  let losses = 0;
  const opts = ['rock', 'paper', 'scissors'];

  addText(root, { x: 90, y: 26, w: 300, h: 32, size: 22, text: 'RPS DUEL (BO3)' });
  const scoreTxt = addText(root, { x: 90, y: 62, w: 300, h: 24, size: 18, color: '#facc15', text: 'YOU 0 - 0 PET' });
  const petHolder = el('div');
  root.appendChild(petHolder);
  const showPet = (pose) => {
    petHolder.innerHTML = '';
    petHolder.appendChild(cloneCanvasEl(getPetCanvas(state.pet.speciesId, pose, 6), 168, 96, 144, 144));
  };
  showPet('idle0');
  const pickHolder = el('div');
  root.appendChild(pickHolder);
  const roundTxt = addText(root, { x: 80, y: 288, w: 320, h: 26, size: 18, color: '#38bdf8', text: 'PICK YOUR MOVE!' });

  const labels = ['ROCK', 'PAPER', 'SCISS'];
  [72, 184, 296].forEach((x, i) => {
    const move = opts[i];
    addBtn(root, {
      x, y: 332, w: 108, h: 56, radius: 14, bg: '#a855f7', color: '#0b101e', size: 17, text: labels[i],
      onClick: () => {
        if (wins >= 2 || losses >= 2) return;
        const cpu = opts[Math.floor(Math.random() * 3)];
        pickHolder.innerHTML = '';
        pickHolder.appendChild(cloneCanvasEl(getUiCanvas(`rps_${cpu}`, 3), 216, 236, 48, 48));
        if (move === cpu) {
          roundTxt.textContent = `TIE! (${cpu.toUpperCase()})`;
        } else if (
          (move === 'rock' && cpu === 'scissors') ||
          (move === 'paper' && cpu === 'rock') ||
          (move === 'scissors' && cpu === 'paper')
        ) {
          wins += 1;
          roundTxt.textContent = `WIN! PET: ${cpu.toUpperCase()}`;
          showPet('sick');
        } else {
          losses += 1;
          roundTxt.textContent = `LOSE! PET: ${cpu.toUpperCase()}`;
          showPet('happy');
        }
        scoreTxt.textContent = `YOU ${wins} - ${losses} PET`;
        if (wins >= 2 || losses >= 2) {
          gameTimeout = setTimeout(() => {
            gameTimeout = null;
            finishGame(root, 'rps', { won: wins > losses, score: wins * 2 });
          }, 650);
        }
      },
    });
  });

  addBtn(root, { x: 170, y: 410, w: 140, h: 42, radius: 21, size: 17, text: 'EXIT', onClick: () => { clearTimers(); activeMinigame = null; render(); } });
}

function startTrainGame(root) {
  clearTimers();
  root.innerHTML = '';
  let round = 1;
  let hits = 0;
  let mx = 96;
  let dir = 1;
  const minX = 90;
  const maxX = 374;

  addText(root, { x: 90, y: 26, w: 300, h: 32, size: 22, text: 'TAP TRAIN' });
  const info = addText(root, { x: 80, y: 62, w: 320, h: 24, size: 17, color: '#facc15', text: 'ROUND 1/5 · HITS 0' });
  const petHolder = el('div');
  root.appendChild(petHolder);
  const showPet = (pose) => {
    petHolder.innerHTML = '';
    petHolder.appendChild(cloneCanvasEl(getPetCanvas(state.pet.speciesId, pose, 6), 168, 92, 144, 144));
  };
  showPet('train');

  addRect(root, { x: minX, y: 258, w: maxX - minX + 16, h: 36, radius: 18, bg: '#1e293b' });
  addRect(root, { x: 200, y: 258, w: 80, h: 36, radius: 10, bg: '#22c55e' });
  const marker = addRect(root, { x: mx, y: 252, w: 16, h: 48, radius: 6, bg: '#ffffff' });
  const msg = addText(root, { x: 90, y: 306, w: 300, h: 24, size: 16, color: '#38bdf8', text: 'TAP HIT IN GREEN!' });

  gameTimer = setInterval(() => {
    mx += dir * (10 + round * 3);
    if (mx >= maxX) { mx = maxX; dir = -1; }
    if (mx <= minX) { mx = minX; dir = 1; }
    marker.style.left = `${mx}px`;
  }, 55);

  addBtn(root, {
    x: 130, y: 342, w: 220, h: 60, radius: 30, bg: '#f97316', color: '#0b101e', size: 24, text: 'HIT!',
    onClick: () => {
      const center = mx + 8;
      if (center >= 200 && center <= 280) {
        hits += 1;
        msg.textContent = 'PERFECT! +1';
        showPet('happy');
      } else {
        msg.textContent = 'MISS!';
        showPet('train');
      }
      round += 1;
      if (round > 5) {
        clearTimers();
        finishGame(root, 'train', { won: hits >= 3, score: hits });
      } else {
        info.textContent = `ROUND ${round}/5 · HITS ${hits}`;
      }
    },
  });
  addBtn(root, { x: 170, y: 414, w: 140, h: 40, radius: 20, size: 16, text: 'EXIT', onClick: () => { clearTimers(); activeMinigame = null; render(); } });
}

function finishGame(root, gameId, res) {
  root.innerHTML = '';
  activeMinigame = 'result';
  const out = applyMinigameResultSafe(gameId, res);
  persist();
  addText(root, { x: 90, y: 50, w: 300, h: 38, size: 28, color: res.won ? '#facc15' : '#38bdf8', text: res.won ? 'VICTORY!' : 'GOOD TRY!' });
  root.appendChild(cloneCanvasEl(getPetCanvas(state.pet.speciesId, res.won ? 'happy' : 'train', 7), 156, 94, 168, 168));
  addText(root, { x: 80, y: 274, w: 320, h: 30, size: 21, color: '#4ade80', text: out.message });
  addText(root, { x: 80, y: 308, w: 320, h: 24, size: 16, color: '#94a3b8', text: `SCORE: ${res.score}` });
  addBtn(root, { x: 120, y: 352, w: 240, h: 50, radius: 25, bg: '#22c55e', color: '#0b101e', size: 19, text: 'PLAY AGAIN', onClick: () => { activeMinigame = null; render(); } });
  addBtn(root, { x: 170, y: 414, w: 140, h: 44, radius: 22, size: 17, text: 'HOME', onClick: () => navigate('index', { replace: true }) });
}

// Wrapper calling shared applyMinigameResult cleanly
function applyMinigameResultSafe(gameId, res) {
  return applyMinigameResult(state, gameId, res);
}

function renderShop(root) {
  addHeader(root, 'SHOP', goBack);
  addText(root, { x: 90, y: 60, w: 300, h: 24, size: 18, color: '#facc15', text: `COINS: ${state.coins}C` });

  addBtn(root, {
    x: 96, y: 90, w: 138, h: 40, radius: 20,
    bg: shopTab === 'items' ? '#38bdf8' : '#1e293b',
    color: shopTab === 'items' ? '#0b101e' : '#f8fafc',
    size: 16, text: 'ITEMS',
    onClick: () => { shopTab = 'items'; render(); },
  });
  addBtn(root, {
    x: 246, y: 90, w: 138, h: 40, radius: 20,
    bg: shopTab === 'themes' ? '#38bdf8' : '#1e293b',
    color: shopTab === 'themes' ? '#0b101e' : '#f8fafc',
    size: 16, text: 'THEMES',
    onClick: () => { shopTab = 'themes'; render(); },
  });

  if (shopTab === 'items') {
    SHOP_ITEM_ORDER.forEach((id, i) => {
      const f = FOODS[id];
      const y = 146 + i * 62;
      root.appendChild(cloneCanvasEl(getUiCanvas(f.icon, 3), 78, y + 4, 44, 44));
      const tag = id === 'protein' ? 'FIT' : id === 'salad' ? 'GNT' : id === 'candy' ? 'SEC' : 'CURE';
      addBtn(root, {
        x: 130, y, w: 274, h: 52, radius: 14, size: 16,
        text: `${f.name} [${tag}] · ${f.cost}C (x${state.inventory[id] || 0})`,
        onClick: () => { const res = buyShopItem(state, id); persist(); showToast(res.message); render(); },
      });
    });
  } else {
    BG_ORDER.forEach((id, i) => {
      const bg = BACKGROUNDS[id];
      const unlocked = state.unlockedBgs.indexOf(id) !== -1;
      const active = state.activeBg === id;
      const y = 146 + i * 62;
      addBtn(root, {
        x: 92, y, w: 296, h: 52, radius: 14,
        bg: active ? '#22c55e' : unlocked ? hexColor(bg.accent) : '#1e293b',
        color: active || unlocked ? '#0b101e' : '#f8fafc',
        size: 17,
        text: active ? `${bg.name} (ACTIVE)` : unlocked ? `${bg.name} (EQUIP)` : `${bg.name} · ${bg.cost}C`,
        onClick: () => { const res = buyOrEquipBackground(state, id); persist(); showToast(res.message); render(); },
      });
    });
  }
}

function renderStatus(root) {
  addHeader(root, 'STATUS', goBack);
  const pet = state.pet;
  if (!pet) {
    addText(root, { x: 90, y: 200, w: 300, h: 40, size: 22, text: 'NO ACTIVE PET' });
    return;
  }
  const sp = getSpecies(pet.speciesId);
  const tend = getEvolutionTendency(pet);
  const pct = Math.round(getGrowthProgress(pet) * 100);

  root.appendChild(cloneCanvasEl(getPetCanvas(pet.speciesId, 'idle0', 3), 78, 66, 72, 72));
  addText(root, { x: 158, y: 66, w: 164, h: 28, size: 21, left: true, text: pet.name });
  addBtn(root, {
    x: 326, y: 64, w: 78, h: 30, radius: 10, color: '#facc15', size: 12, text: 'RENAME',
    onClick: () => {
      const next = prompt('Rename your pet (max 10 chars):', pet.name);
      if (next !== null) {
        const res = renamePet(state, next);
        persist();
        showToast(res.message);
        render();
      }
    },
  });
  addText(root, { x: 158, y: 94, w: 246, h: 20, size: 14, color: '#94a3b8', left: true, text: `${sp.name} · ${STAGE_LABELS[pet.stage]} ${pct}%` });
  addText(root, { x: 158, y: 116, w: 246, h: 20, size: 14, color: hexColor(tend.color), left: true, text: `PATH: ${tend.label}` });

  const stats = [
    ['HUNGER', pet.hunger, statColor(pet.hunger)],
    ['HAPPY', pet.happiness, statColor(pet.happiness)],
    ['ENERGY', pet.energy, statColor(pet.energy)],
    ['HYGIENE', pet.hygiene, statColor(pet.hygiene)],
    ['HEALTH', pet.health, statColor(pet.health)],
    ['BOND', pet.bond, '#f472b6'],
  ];
  stats.forEach(([label, val, col], i) => {
    const y = 152 + i * 26;
    addText(root, { x: 76, y: y - 2, w: 86, h: 18, size: 13, color: '#94a3b8', left: true, text: label });
    addBar(root, 168, y + 1, 190, 12, val, col);
    addText(root, { x: 364, y: y - 2, w: 42, h: 18, size: 13, text: `${Math.round(val)}` });
  });

  const hs = state.healthSync;
  addText(root, {
    x: 68, y: 314, w: 344, h: 48, size: 14, color: '#38bdf8',
    text: `STEPS ${hs.todaySteps} · KCAL ${hs.todayCalories}\nMISTAKES ${pet.careMistakes} · WINS ${pet.minigamesWon} · SLEEPS ${pet.goodSleeps}`,
  });
  addBtn(root, {
    x: 150, y: 366, w: 180, h: 38, radius: 19, bg: '#0ea5e9', color: '#0b101e', size: 14, text: 'FIT STATS HINT',
    onClick: () => showToast(`FIT:${pet.fitness} GNT:${pet.gentle} SEC:${pet.secret}`),
  });
}

function renderDex(root) {
  const bonuses = getDexBonuses(state);
  const perPage = 3;
  const totalPages = Math.ceil(DEX_LIST.length / perPage);
  addHeader(root, 'PET DEX', goBack);
  addText(root, { x: 68, y: 60, w: 344, h: 22, size: 15, color: '#facc15', text: `FOUND ${bonuses.discoveredCount}/21 · AURA ${bonuses.auraCount}/9` });
  addText(root, { x: 68, y: 82, w: 344, h: 20, size: 13, color: '#4ade80', text: `+${bonuses.coinBonusPct}% COINS · HATCH ${bonuses.hatchTarget}` });

  const start = dexPage * perPage;
  for (let i = 0; i < perPage; i += 1) {
    const sp = DEX_LIST[start + i];
    if (!sp) break;
    const entry = state.dex[sp.id];
    const found = Boolean(entry && entry.discovered);
    const aura = Boolean(entry && entry.aura);
    const y = 114 + i * 80;
    addRect(root, { x: 68, y, w: 344, h: 72, radius: 16, bg: '#111827' });
    if (found) {
      root.appendChild(cloneCanvasEl(getPetCanvas(sp.id, 'idle0', 3), 78, y, 72, 72));
    } else {
      addText(root, { x: 78, y, w: 72, h: 72, size: 24, color: '#64748b', text: '???' });
    }
    addText(root, { x: 158, y: y + 14, w: 244, h: 24, size: 18, left: true, color: aura ? '#facc15' : found ? '#f8fafc' : '#64748b', text: found ? `${sp.name}${aura ? ' ★' : ''}` : 'UNDISCOVERED' });
    addText(root, { x: 158, y: y + 40, w: 244, h: 20, size: 12, left: true, color: '#94a3b8', text: `${sp.line.toUpperCase()} · ${sp.stage.toUpperCase()}${found && sp.hint ? ` · ${sp.hint}` : ''}` });
  }

  addBtn(root, { x: 102, y: 366, w: 76, h: 38, radius: 14, size: 16, text: 'PREV', onClick: () => { dexPage = (dexPage - 1 + totalPages) % totalPages; render(); } });
  addText(root, { x: 184, y: 366, w: 112, h: 38, size: 17, color: '#94a3b8', text: `${dexPage + 1} / ${totalPages}` });
  addBtn(root, { x: 302, y: 366, w: 76, h: 38, radius: 14, size: 16, text: 'NEXT', onClick: () => { dexPage = (dexPage + 1) % totalPages; render(); } });

  crownHandler = (dir) => { dexPage = (dexPage + dir + totalPages) % totalPages; render(); };
}

function renderGarden(root) {
  const perPage = 2;
  const pages = Math.max(1, Math.ceil(state.garden.length / perPage));
  if (gardenPage >= pages) gardenPage = pages - 1;
  addHeader(root, `GARDEN ${state.garden.length}/${GARDEN_MAX}`, goBack);

  const pet = state.pet;
  if (pet && pet.stage === STAGE.ADULT) {
    addBtn(root, {
      x: 96, y: 66, w: 288, h: 44, radius: 22, bg: '#10b981', color: '#0b101e', size: 15, text: 'SEND TO GARDEN & NEW EGG',
      onClick: () => {
        const res = retirePetToGarden(state);
        persist();
        showToast(res.message);
        if (res.ok) navigate('egg-select', { replace: true });
      },
    });
  } else if (!pet) {
    addBtn(root, { x: 118, y: 66, w: 244, h: 44, radius: 22, bg: '#22c55e', color: '#0b101e', size: 16, text: 'HATCH NEW EGG', onClick: () => navigate('egg-select', { replace: true }) });
  } else {
    addText(root, { x: 78, y: 70, w: 324, h: 30, size: 14, color: '#94a3b8', text: 'ADULTS CAN REST IN GARDEN' });
  }

  if (state.garden.length === 0) {
    addText(root, { x: 78, y: 196, w: 324, h: 72, size: 18, color: '#94a3b8', text: 'YOUR GARDEN IS EMPTY.\nRAISE AN ADULT TO RETIRE!' });
  } else {
    const canSwap = !pet || pet.stage === STAGE.ADULT;
    const start = gardenPage * perPage;
    for (let i = 0; i < perPage; i += 1) {
      const idx = start + i;
      const gp = state.garden[idx];
      if (!gp) break;
      const sp = getSpecies(gp.speciesId);
      const y = 126 + i * 116;
      addRect(root, { x: 68, y, w: 344, h: 102, radius: 18, bg: '#111827' });
      root.appendChild(cloneCanvasEl(getPetCanvas(gp.speciesId, 'idle0', 3), 78, y + 15, 72, 72));
      addText(root, { x: 158, y: y + 14, w: 240, h: 24, size: 18, left: true, color: gp.hasAura ? '#facc15' : '#f8fafc', text: `${gp.name}${gp.hasAura ? ' ★' : ''}` });
      addText(root, { x: 158, y: y + 36, w: 240, h: 18, size: 13, left: true, color: '#94a3b8', text: sp.name });
      addBtn(root, { x: 160, y: y + 58, w: 112, h: 34, radius: 12, bg: '#0ea5e9', color: '#0b101e', size: 14, text: 'VISIT', onClick: () => showToast(visitGardenPet(state, idx).message) });
      addBtn(root, {
        x: 282, y: y + 58, w: 112, h: 34, radius: 12,
        bg: canSwap ? '#a855f7' : '#1e293b',
        color: canSwap ? '#0b101e' : '#94a3b8',
        size: 14, text: 'SWAP',
        onClick: () => {
          const res = swapGardenPet(state, idx, nowMs());
          persist();
          showToast(res.message);
          if (res.ok) navigate('index', { replace: true });
        },
      });
    }
  }

  addBtn(root, { x: 102, y: 366, w: 76, h: 38, radius: 14, size: 16, text: 'PREV', onClick: () => { gardenPage = (gardenPage - 1 + pages) % pages; render(); } });
  addText(root, { x: 184, y: 366, w: 112, h: 38, size: 17, color: '#94a3b8', text: `${gardenPage + 1} / ${pages}` });
  addBtn(root, { x: 302, y: 366, w: 76, h: 38, radius: 14, size: 16, text: 'NEXT', onClick: () => { gardenPage = (gardenPage + 1) % pages; render(); } });

  crownHandler = (dir) => { gardenPage = (gardenPage + dir + pages) % pages; render(); };
}

function renderEvolve(root) {
  const pet = state.pet;
  if (!pet) {
    navigate('egg-select', { replace: true });
    return;
  }
  const title = addText(root, { x: 70, y: 44, w: 340, h: 38, size: 26, color: '#facc15', text: evolveMode === 'ascend' ? 'ASCENDING...' : 'EVOLVING...' });
  const auraBox = el('div');
  root.appendChild(auraBox);
  const spriteBox = el('div');
  root.appendChild(spriteBox);
  const sparkBox = el('div');
  root.appendChild(sparkBox);
  const sub = addText(root, { x: 70, y: 320, w: 340, h: 42, size: 18, text: '...' });

  spriteBox.appendChild(cloneCanvasEl(getPetCanvas(pet.speciesId, 'idle0', 7), 156, 136, 168, 168));
  let step = 0;
  gameTimer = setInterval(() => {
    step += 1;
    sparkBox.innerHTML = '';
    sparkBox.appendChild(cloneCanvasEl(getUiCanvas(`sparkle_${step % 2}`, 3), 216, 196, 48, 48));
    spriteBox.style.opacity = step % 2 === 0 ? '1' : '0.35';
    if (step >= 7) {
      clearTimers();
      sparkBox.innerHTML = '';
      spriteBox.style.opacity = '1';
      const res = evolveMode === 'ascend' ? triggerAuraAscension(state) : triggerEvolution(state, nowMs());
      persist();
      if (!res.ok) { navigate('index', { replace: true }); return; }
      const sp = evolveMode === 'ascend' ? res.species : res.nextSpecies;
      spriteBox.innerHTML = '';
      spriteBox.appendChild(cloneCanvasEl(getPetCanvas(sp.id, 'happy', 7), 156, 136, 168, 168));
      if (evolveMode === 'ascend' || state.pet.hasAura) {
        auraBox.appendChild(cloneCanvasEl(getAuraCanvas(state.pet.line, 0, 7), 128, 108, 224, 224));
      }
      title.textContent = evolveMode === 'ascend' ? 'AURA UNLOCKED!' : sp.name;
      sub.textContent = evolveMode === 'ascend'
        ? `${sp.auraName}${res.isNewAura ? ' · NEW ★!' : ''}`
        : `${sp.title}${res.isNewDex ? ' · NEW DEX!' : ''}`;
      addBtn(root, { x: 130, y: 382, w: 220, h: 52, radius: 26, bg: '#22c55e', color: '#0b101e', size: 20, text: 'AWESOME!', onClick: () => navigate('index', { replace: true }) });
    }
  }, 240);
}

function renderSettings(root) {
  addHeader(root, 'SETTINGS', goBack);
  const s = state.settings;
  const fmt = (h) => `${String(((h % 24) + 24) % 24).padStart(2, '0')}:00`;

  addBtn(root, {
    x: 92, y: 84, w: 296, h: 50, radius: 16,
    bg: s.haptics ? '#22c55e' : '#1e293b', color: s.haptics ? '#0b101e' : '#f8fafc',
    size: 18, text: `HAPTICS: ${s.haptics ? 'ON' : 'OFF'}`,
    onClick: () => { s.haptics = !s.haptics; persist(); render(); },
  });
  addBtn(root, {
    x: 92, y: 146, w: 296, h: 50, radius: 16,
    bg: s.alerts ? '#0ea5e9' : '#1e293b', color: s.alerts ? '#0b101e' : '#f8fafc',
    size: 18, text: `ALERTS: ${s.alerts ? 'ON' : 'OFF'}`,
    onClick: () => { s.alerts = !s.alerts; persist(); render(); },
  });

  addText(root, { x: 84, y: 218, w: 120, h: 36, size: 15, color: '#94a3b8', left: true, text: 'SLEEP START' });
  addBtn(root, { x: 206, y: 218, w: 46, h: 38, radius: 12, size: 20, text: '-', onClick: () => { s.sleepStartHour = (s.sleepStartHour + 23) % 24; persist(); render(); } });
  addText(root, { x: 256, y: 218, w: 84, h: 38, size: 18, color: '#facc15', text: fmt(s.sleepStartHour) });
  addBtn(root, { x: 344, y: 218, w: 46, h: 38, radius: 12, size: 20, text: '+', onClick: () => { s.sleepStartHour = (s.sleepStartHour + 1) % 24; persist(); render(); } });

  addText(root, { x: 84, y: 274, w: 120, h: 36, size: 15, color: '#94a3b8', left: true, text: 'WAKE UP' });
  addBtn(root, { x: 206, y: 274, w: 46, h: 38, radius: 12, size: 20, text: '-', onClick: () => { s.sleepEndHour = (s.sleepEndHour + 23) % 24; persist(); render(); } });
  addText(root, { x: 256, y: 274, w: 84, h: 38, size: 18, color: '#facc15', text: fmt(s.sleepEndHour) });
  addBtn(root, { x: 344, y: 274, w: 46, h: 38, radius: 12, size: 20, text: '+', onClick: () => { s.sleepEndHour = (s.sleepEndHour + 1) % 24; persist(); render(); } });

  addBtn(root, {
    x: 112, y: 342, w: 256, h: 48, radius: 16, bg: confirmReset ? '#ef4444' : '#7f1d1d', size: 17,
    text: confirmReset ? 'TAP AGAIN TO RESET!' : 'RESET SAVE DATA',
    onClick: () => {
      if (!confirmReset) { confirmReset = true; render(); return; }
      confirmReset = false;
      virtualOffsetMs = 0;
      state = createInitialState(nowMs());
      persist();
      showToast('SAVE RESET!');
      navigate('egg-select', { replace: true });
    },
  });
}

// ======================== DECK CONTROLS & GALLERY ========================
function updateDeckReadout() {
  const ts = nowMs();
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  document.getElementById('simClock').textContent = `${formatDateKey(ts)} ${hh}:${mm}`;
  const sleeping = isSleepTime(ts, state.settings);
  const mode = document.getElementById('simClockMode');
  mode.textContent = sleeping ? 'SLEEP HOURS' : 'AWAKE';
  mode.className = sleeping ? 'badge sleep' : 'badge';
  document.getElementById('simSensorReadout').textContent = `${state.healthSync.todaySteps} steps · ${state.healthSync.todayCalories} kcal`;
}

function renderNotifLog() {
  const log = document.getElementById('notifLog');
  if (notifications.length === 0) {
    log.textContent = '';
    const empty = el('div', null, 'No alerts yet. Try +6h or trigger hunger/evolution.');
    empty.className = 'notif-empty';
    log.appendChild(empty);
    return;
  }
  log.textContent = '';
  notifications.forEach((n) => {
    const item = el('div');
    item.className = 'notif-item';
    const strong = el('strong', null, `[${n.time}] ${n.title}`);
    const span = el('span', null, n.content);
    item.appendChild(strong);
    item.appendChild(span);
    log.appendChild(item);
  });
}

function buildGallery() {
  const body = document.getElementById('galleryBody');
  const groups = [
    { label: 'Monster Egg Line — RPG Fantasy (Aura: Runic Crown)', line: 'monster', color: '#c084fc', ids: ['egg_monster', 'slimelet', 'impkin', 'sparkimp', 'jellybo', 'pyroknight', 'slimeking', 'phantomim'] },
    { label: 'Pet Egg Line — Companion (Aura: Seraph Halo)', line: 'pet', color: '#f9a8d4', ids: ['egg_pet', 'kittipaw', 'pawlet', 'dashpup', 'fluffkit', 'boltshiba', 'cloudcat', 'moonfox'] },
    { label: 'Dino Egg Line — Dino & Dragon (Aura: Nebula Halo)', line: 'dino', color: '#6ee7b7', ids: ['egg_dino', 'piprex', 'chomp', 'raptoro', 'leafy', 'mecharex', 'florasaur', 'astrodrake'] },
  ];

  groups.forEach((g) => {
    const title = el('div', { color: g.color }, g.label);
    title.className = 'gallery-line-title';
    body.appendChild(title);
    const grid = el('div');
    grid.className = 'gallery-grid';
    g.ids.forEach((id) => {
      const sp = getSpecies(id);
      const card = el('div');
      card.className = 'gallery-card';
      const c = makeCanvas(96, 96, '');
      const ctx = c.getContext('2d');
      if (sp.stage === STAGE.ADULT) {
        ctx.drawImage(getAuraCanvas(g.line, 0, 3), 0, 0);
      }
      ctx.drawImage(getPetCanvas(id, 'idle0', 3), 12, 12);
      card.appendChild(c);
      const nm = el('div', null, sp.name);
      nm.className = 'g-name';
      const sb = el('div', null, sp.hint ? `${sp.stage.toUpperCase()} · ${sp.hint}` : sp.stage.toUpperCase());
      sb.className = 'g-sub';
      card.appendChild(nm);
      card.appendChild(sb);
      grid.appendChild(card);
    });
    body.appendChild(grid);
  });
}

// Wire controls
document.getElementById('btnViewApp').addEventListener('click', () => setViewMode('app'));
document.getElementById('btnViewWidget').addEventListener('click', () => setViewMode('widget'));
document.getElementById('btnHwBack').addEventListener('click', goBack);
document.getElementById('btnCrownUp').addEventListener('click', () => { if (crownHandler) crownHandler(-1); });
document.getElementById('btnCrownDown').addEventListener('click', () => { if (crownHandler) crownHandler(1); });
document.getElementById('btnCrownPress').addEventListener('click', () => { if (crownConfirmHandler) crownConfirmHandler(); });

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  const tag = document.activeElement && document.activeElement.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
  if (crownConfirmHandler) {
    e.preventDefault();
    crownConfirmHandler();
  }
});

document.getElementById('watchBezel').addEventListener('wheel', (e) => {
  if (crownHandler) {
    e.preventDefault();
    crownHandler(e.deltaY > 0 ? 1 : -1);
  }
}, { passive: false });

document.querySelectorAll('[data-time]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const hrs = Number(btn.getAttribute('data-time'));
    virtualOffsetMs += hrs * 3600 * 1000;
    simulateToNow(state, nowMs());
    checkAlert();
    persist();
    showToast(`+${hrs}h elapsed`);
    render();
  });
});

document.querySelectorAll('[data-set-hour]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const targetH = Number(btn.getAttribute('data-set-hour'));
    const cur = new Date(nowMs());
    let deltaH = targetH - cur.getHours();
    if (deltaH <= 0) deltaH += 24;
    virtualOffsetMs += deltaH * 3600 * 1000;
    simulateToNow(state, nowMs());
    checkAlert();
    persist();
    showToast(`Time → ${String(targetH).padStart(2, '0')}:00`);
    render();
  });
});

document.querySelectorAll('[data-steps]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const add = Number(btn.getAttribute('data-steps'));
    const nextSteps = (state.healthSync.todaySteps || 0) + add;
    const out = syncHealthData(state, {
      steps: nextSteps,
      calories: state.healthSync.todayCalories || 0,
      sleepMinutes: 0,
      sleepScore: 0,
    }, nowMs());
    checkAlert();
    persist();
    showToast(out.rescued ? `${state.pet ? state.pet.name : 'PET'} RESCUED!` : `+${add} steps${out.coinsEarned ? ` (+${out.coinsEarned}C)` : ''}`);
    render();
  });
});

document.querySelectorAll('[data-cal]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const add = Number(btn.getAttribute('data-cal'));
    const out = syncHealthData(state, {
      steps: state.healthSync.todaySteps || 0,
      calories: (state.healthSync.todayCalories || 0) + add,
      sleepMinutes: 0,
      sleepScore: 0,
    }, nowMs());
    persist();
    showToast(`+${add} kcal${out.coinsEarned ? ` (+${out.coinsEarned}C)` : ''}`);
    render();
  });
});

document.querySelectorAll('[data-sleep]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const type = btn.getAttribute('data-sleep');
    // Allow re-testing sleep bonus by clearing lastSleepBonusDate
    state.healthSync.lastSleepBonusDate = '';
    const sample = type === 'good'
      ? { steps: state.healthSync.todaySteps || 0, calories: state.healthSync.todayCalories || 0, sleepMinutes: 480, sleepScore: 88 }
      : { steps: state.healthSync.todaySteps || 0, calories: state.healthSync.todayCalories || 0, sleepMinutes: 300, sleepScore: 60 };
    const out = syncHealthData(state, sample, nowMs());
    persist();
    showToast(`${out.sleepBonusType || 'GOOD'} SLEEP! +${out.coinsEarned}C +${out.gentleEarned} GNT`);
    render();
  });
});

document.getElementById('btnAddCoins').addEventListener('click', () => {
  state.coins += 200;
  persist();
  showToast('+200 COINS');
  render();
});

document.getElementById('btnMaxBond').addEventListener('click', () => {
  if (!state.pet) return;
  state.pet.bond = 100;
  simulateToNow(state, nowMs());
  checkAlert();
  persist();
  showToast('BOND 100%!');
  render();
});

document.getElementById('btnMakeSick').addEventListener('click', () => {
  if (!state.pet || state.pet.stage === STAGE.EGG) {
    showToast('Hatch egg first!');
    return;
  }
  state.pet.isSick = true;
  state.pet.sickReason = 'tummy';
  state.pet.health = 30;
  state.alertState.lastSentMs = 0;
  checkAlert();
  persist();
  showToast('Pet is sick! Use MED');
  render();
});

document.getElementById('btnResetSim').addEventListener('click', () => {
  virtualOffsetMs = 0;
  state = createInitialState(nowMs());
  notifications.length = 0;
  renderNotifLog();
  persist();
  showToast('Save Reset');
  navigate('egg-select', { replace: true });
});

document.getElementById('btnClearLog').addEventListener('click', () => {
  notifications.length = 0;
  renderNotifLog();
});

document.getElementById('btnToggleGallery').addEventListener('click', () => {
  const body = document.getElementById('galleryBody');
  const hidden = body.classList.toggle('hidden');
  document.getElementById('galleryArrow').textContent = hidden ? '▼' : '▲';
});

// Boot
buildGallery();
render();
