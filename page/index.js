import { createWidget, deleteWidget, event, prop, widget } from '@zos/ui';
import { push, replace } from '@zos/router';
import { showToast } from '@zos/interaction';
import { reloadState, saveState } from '../utils/storage';
import { readHealthSensors, readNowMs } from '../utils/sensors';
import { buzz } from '../utils/haptics';
import {
  COLORS,
  bindConfirmKey,
  bindCrown,
  makeButton,
  makeText,
  parseParams,
  statColor,
  unbindConfirmKey,
  unbindCrown,
} from '../utils/ui-helpers';
import {
  cleanPet,
  feedPet,
  getCurrentPose,
  petCreature,
  rescueWithTreat,
  simulateToNow,
  syncHealthData,
  warmEgg,
} from '../shared/engine';
import { CARE_RULES, STAGE } from '../shared/constants';

const DOCK_ITEMS = [
  { id: 'feed', label: 'FEED', x: 84, y: 368, w: 98, h: 48, textColor: 0x7dd3fc },
  { id: 'play', label: 'PLAY', x: 191, y: 368, w: 98, h: 48, textColor: 0x86efac },
  { id: 'menu', label: 'MENU', x: 298, y: 368, w: 98, h: 48, textColor: 0xf8fafc },
];

const POOP_SPOTS = [
  { x: 86, y: 248 },
  { x: 346, y: 248 },
  { x: 96, y: 294 },
  { x: 336, y: 294 },
];

Page({
  onInit(params) {
    this.params = parseParams(params);
    this.selectedIdx = 0;
    this.tempPose = '';
    this.tempPoseUntil = 0;
    this.timer = null;
    this.widgets = {};
    this.poopWidgets = [];
    this.lastHeader = '';
    this.lastAlert = '';
    this.lastPetSrc = '';
    this.lastAuraKey = '';
    this.lastHungerArcKey = '';
    this.lastHappyArcKey = '';
    this.renderedPoops = -1;
    this.renderedBannerMode = null;
  },

  build() {
    const sample = readHealthSensors();
    this.state = reloadState(sample.nowMs);
    simulateToNow(this.state, sample.nowMs);
    const sync = syncHealthData(this.state, sample, sample.nowMs);
    saveState(this.state);

    let bootSync = null;
    try {
      const app = getApp();
      if (app && app.globalData && app.globalData.lastSyncSummary) {
        bootSync = app.globalData.lastSyncSummary;
        app.globalData.lastSyncSummary = null;
      }
    } catch (e) {
      // ignore if getApp unavailable
    }

    if (!this.state.pet) {
      replace({ url: 'page/egg-select' });
      return;
    }

    const totalCoins = ((bootSync && bootSync.coinsEarned) || 0) + ((sync && sync.coinsEarned) || 0);
    const rescued = Boolean((bootSync && bootSync.rescued) || (sync && sync.rescued));
    const sleepBonusType = (bootSync && bootSync.sleepBonusType) || (sync && sync.sleepBonusType) || '';

    if (this.params && this.params.action === 'quickfeed') {
      const res = feedPet(this.state, 'basic', sample.nowMs);
      saveState(this.state);
      if (res.ok) {
        this.tempPose = res.pose || 'eat';
        this.tempPoseUntil = sample.nowMs + 2000;
        showToast({ content: res.message });
      }
      this.params = {};
    } else if (totalCoins > 0 || rescued || sleepBonusType) {
      const parts = [];
      if (rescued) parts.push(`${this.state.pet.name} RETURNED!`);
      if (sleepBonusType) parts.push(`${sleepBonusType} SLEEP!`);
      if (totalCoins > 0) parts.push(`+${totalCoins}C`);
      showToast({ content: parts.join(' ') });
    }

    this.drawScene(sample.nowMs);
    bindCrown((dir) => this.moveSelection(dir));
    bindConfirmKey(() => this.triggerDock(DOCK_ITEMS[this.selectedIdx].id));

    this.timer = setInterval(() => {
      this.tick();
    }, 650);
  },

  drawScene(nowMs) {
    const st = this.state;
    const pet = st.pet;

    // Full-screen 480x480 AMOLED background
    createWidget(widget.IMG, {
      x: 0,
      y: 0,
      w: 480,
      h: 480,
      src: `bgs/bg_${st.activeBg || 'meadow'}.png`,
    });

    // Curved Left (Hunger) & Right (Mood) Bezel Progress Arcs
    createWidget(widget.ARC, {
      x: 12,
      y: 12,
      w: 456,
      h: 456,
      radius: 228,
      start_angle: 150,
      end_angle: 210,
      line_width: 7,
      color: 0x1e293b,
    });
    this.widgets.hungerArc = createWidget(widget.ARC, {
      x: 12,
      y: 12,
      w: 456,
      h: 456,
      radius: 228,
      start_angle: 150,
      end_angle: 210,
      line_width: 7,
      color: statColor(pet.hunger),
    });
    this.updateLeftArc(pet.hunger);

    createWidget(widget.ARC, {
      x: 12,
      y: 12,
      w: 456,
      h: 456,
      radius: 228,
      start_angle: -30,
      end_angle: 30,
      line_width: 7,
      color: 0x1e293b,
    });
    this.widgets.happyArc = createWidget(widget.ARC, {
      x: 12,
      y: 12,
      w: 456,
      h: 456,
      radius: 228,
      start_angle: -30,
      end_angle: 30,
      line_width: 7,
      color: statColor(pet.happiness),
    });
    this.updateRightArc(pet.happiness);

    makeText({ x: 44, y: 342, w: 22, h: 18, size: 12, color: 0x64748b, text: 'H' });
    makeText({ x: 414, y: 342, w: 22, h: 18, size: 12, color: 0x64748b, text: 'M' });

    // Minimal 1-line top header: NAME · COINS
    const headerVal = `${pet.name} · ${st.coins}C`;
    this.widgets.headerText = makeText({
      x: 110,
      y: 34,
      w: 260,
      h: 30,
      size: 21,
      color: COLORS.text,
      text: headerVal,
    });
    this.lastHeader = headerVal;

    // Conditional micro-alert (empty during normal healthy awake play)
    const alertVal = this.computeAlertText(nowMs);
    this.widgets.alertText = makeText({
      x: 100,
      y: 66,
      w: 280,
      h: 22,
      size: 14,
      color: COLORS.blue,
      text: alertVal,
    });
    this.lastAlert = alertVal;

    // Aura overlay behind creature (when ascended)
    const showAura = Boolean(pet.hasAura && !pet.isRunaway);
    const auraFrame = Math.floor(nowMs / 650) % 2;
    this.widgets.auraImg = createWidget(widget.IMG, {
      x: 128,
      y: 112,
      w: 224,
      h: 224,
      src: `auras/aura_${pet.line}_${auraFrame}.png`,
    });
    this.widgets.auraImg.setProperty(prop.VISIBLE, showAura);
    this.lastAuraKey = `${showAura}:${pet.line}:${auraFrame}`;

    // Center pet sprite (168x168)
    const pose = getCurrentPose(st, nowMs, this.getOverridePose(nowMs));
    const petSrc = this.spriteSrc(pet, pose);
    this.widgets.petImg = createWidget(widget.IMG, {
      x: 156,
      y: 136,
      w: 168,
      h: 168,
      src: petSrc,
    });
    this.lastPetSrc = petSrc;
    this.widgets.petImg.addEventListener(event.CLICK_DOWN, () => this.onTapPet());

    // Poop sprites
    this.renderPoops(pet.poops);

    // Special prominent action pill between pet and dock
    this.renderActionBanner();

    // Sleek cyan Crown selection cursor ring
    this.widgets.dockCursor = createWidget(widget.STROKE_RECT, {
      x: DOCK_ITEMS[0].x - 2,
      y: DOCK_ITEMS[0].y - 2,
      w: DOCK_ITEMS[0].w + 4,
      h: DOCK_ITEMS[0].h + 4,
      radius: 26,
      line_width: 2,
      color: 0x38bdf8,
    });

    // Single-row 3 dark rounded pill dock
    for (let i = 0; i < DOCK_ITEMS.length; i += 1) {
      const item = DOCK_ITEMS[i];
      makeButton({
        x: item.x,
        y: item.y,
        w: item.w,
        h: item.h,
        radius: 24,
        normalColor: 0x162032,
        pressColor: 0x334155,
        color: item.textColor,
        size: 16,
        text: item.label,
        onClick: () => {
          this.selectedIdx = i;
          this.updateCursor();
          this.triggerDock(item.id);
        },
      });
    }
  },

  spriteSrc(pet, pose) {
    if (pose === 'runaway') return 'ui/runaway.png';
    return `pets/${pet.speciesId}_${pose}.png`;
  },

  getOverridePose(nowMs) {
    if (this.tempPose && nowMs < this.tempPoseUntil) return this.tempPose;
    this.tempPose = '';
    return '';
  },

  computeAlertText(nowMs) {
    const pet = this.state.pet;
    if (pet.isRunaway) {
      return `AWAY ${pet.runawayStepsWalked}/${CARE_RULES.runawayRescueSteps}`;
    }
    if (pet.readyToEvolve || pet.readyToAscend) return '';
    if (pet.stage === STAGE.EGG) {
      return `WARM ${Math.floor(pet.hatchProgress)}/${pet.hatchTarget}`;
    }
    if (pet.isSick) return pet.sickReason === 'tummy' ? 'TUMMY ACHE · MED' : 'SICK · USE MED';
    const pose = getCurrentPose(this.state, nowMs, '');
    if (pose === 'sleep') return 'SLEEPING · ZZZ';
    return '';
  },

  updateLeftArc(val) {
    if (!this.widgets.hungerArc) return;
    const pct = Math.max(0, Math.min(1, val / 100));
    const span = Math.round(60 * pct);
    const color = statColor(val);
    const key = `${span}:${color}`;
    if (key === this.lastHungerArcKey) return;
    this.lastHungerArcKey = key;
    if (span < 2) {
      this.widgets.hungerArc.setProperty(prop.VISIBLE, false);
      return;
    }
    this.widgets.hungerArc.setProperty(prop.VISIBLE, true);
    this.widgets.hungerArc.setProperty(prop.MORE, {
      start_angle: 150,
      end_angle: 150 + span,
      color,
    });
  },

  updateRightArc(val) {
    if (!this.widgets.happyArc) return;
    const pct = Math.max(0, Math.min(1, val / 100));
    const span = Math.round(60 * pct);
    const color = statColor(val);
    const key = `${span}:${color}`;
    if (key === this.lastHappyArcKey) return;
    this.lastHappyArcKey = key;
    if (span < 2) {
      this.widgets.happyArc.setProperty(prop.VISIBLE, false);
      return;
    }
    this.widgets.happyArc.setProperty(prop.VISIBLE, true);
    this.widgets.happyArc.setProperty(prop.MORE, {
      start_angle: 30 - span,
      end_angle: 30,
      color,
    });
  },

  renderPoops(count) {
    const target = this.state.pet.isRunaway ? 0 : Math.min(4, Math.max(0, count || 0));
    if (target === this.renderedPoops) return;
    this.renderedPoops = target;

    for (let i = 0; i < this.poopWidgets.length; i += 1) {
      deleteWidget(this.poopWidgets[i]);
    }
    this.poopWidgets = [];
    for (let i = 0; i < target; i += 1) {
      const spot = POOP_SPOTS[i];
      const pw = createWidget(widget.IMG, {
        x: spot.x,
        y: spot.y,
        w: 48,
        h: 48,
        src: 'ui/poop.png',
      });
      pw.addEventListener(event.CLICK_DOWN, () => this.onClean());
      this.poopWidgets.push(pw);
    }
  },

  renderActionBanner() {
    const pet = this.state.pet;
    const mode = pet.readyToEvolve
      ? pet.stage === STAGE.EGG
        ? 'hatch'
        : 'evolve'
      : pet.readyToAscend
        ? 'ascend'
        : pet.isRunaway
          ? 'runaway'
          : 'none';
    if (mode === this.renderedBannerMode) return;
    this.renderedBannerMode = mode;

    if (this.widgets.specialBtn) {
      deleteWidget(this.widgets.specialBtn);
      this.widgets.specialBtn = null;
    }
    if (mode === 'hatch' || mode === 'evolve') {
      this.widgets.specialBtn = makeButton({
        x: 150,
        y: 312,
        w: 180,
        h: 40,
        radius: 20,
        normalColor: 0xfacc15,
        pressColor: 0xfef08a,
        color: 0x0f172a,
        size: 18,
        text: mode === 'hatch' ? 'HATCH!' : 'EVOLVE!',
        onClick: () => {
          buzz(this.state, 'evolve');
          push({ url: 'page/evolve', params: 'mode=evolve' });
        },
      });
    } else if (mode === 'ascend') {
      this.widgets.specialBtn = makeButton({
        x: 140,
        y: 312,
        w: 200,
        h: 40,
        radius: 20,
        normalColor: 0xc084fc,
        pressColor: 0xe9d5ff,
        color: 0x0f172a,
        size: 17,
        text: 'ASCEND AURA ★',
        onClick: () => {
          buzz(this.state, 'evolve');
          push({ url: 'page/evolve', params: 'mode=ascend' });
        },
      });
    } else if (mode === 'runaway') {
      this.widgets.specialBtn = makeButton({
        x: 136,
        y: 312,
        w: 208,
        h: 40,
        radius: 20,
        normalColor: 0xef4444,
        pressColor: 0xfca5a5,
        color: 0xffffff,
        size: 16,
        text: `CALL BACK (${CARE_RULES.runawayTreatCost}C)`,
        onClick: () => {
          const res = rescueWithTreat(this.state);
          saveState(this.state);
          buzz(this.state, res.ok ? 'medium' : 'light');
          showToast({ content: res.message });
          this.refreshVisuals(readNowMs());
        },
      });
    }
  },

  onTapPet() {
    const nowMs = readNowMs();
    const res = this.state.pet.stage === STAGE.EGG
      ? warmEgg(this.state, nowMs)
      : petCreature(this.state, nowMs);
    saveState(this.state);
    if (res.ok) {
      this.tempPose = res.pose || 'happy';
      this.tempPoseUntil = nowMs + 1800;
      buzz(this.state, 'light');
    }
    showToast({ content: res.message });
    this.refreshVisuals(nowMs);
  },

  onClean() {
    const nowMs = readNowMs();
    const res = cleanPet(this.state);
    saveState(this.state);
    buzz(this.state, 'light');
    if (res.ok) {
      this.tempPose = 'happy';
      this.tempPoseUntil = nowMs + 1600;
    }
    showToast({ content: res.message });
    this.refreshVisuals(nowMs);
  },

  moveSelection(dir) {
    this.selectedIdx = (this.selectedIdx + dir + DOCK_ITEMS.length) % DOCK_ITEMS.length;
    this.updateCursor();
    buzz(this.state, 'light');
  },

  updateCursor() {
    const item = DOCK_ITEMS[this.selectedIdx];
    if (this.widgets.dockCursor && item) {
      this.widgets.dockCursor.setProperty(prop.MORE, {
        x: item.x - 2,
        y: item.y - 2,
        w: item.w + 4,
        h: item.h + 4,
      });
    }
  },

  triggerDock(id) {
    buzz(this.state, 'light');
    const routeMap = {
      feed: 'page/feed',
      play: 'page/play',
      menu: 'page/menu',
    };
    const url = routeMap[id];
    if (url) push({ url });
  },

  tick() {
    const nowMs = readNowMs();
    if (!this.state || !this.state.pet) return;
    simulateToNow(this.state, nowMs);
    this.refreshVisuals(nowMs);
  },

  refreshVisuals(nowMs) {
    const pet = this.state.pet;
    if (!pet) return;

    const headerVal = `${pet.name} · ${this.state.coins}C`;
    if (headerVal !== this.lastHeader) {
      this.lastHeader = headerVal;
      this.widgets.headerText.setProperty(prop.TEXT, headerVal);
    }

    const alertVal = this.computeAlertText(nowMs);
    if (alertVal !== this.lastAlert) {
      this.lastAlert = alertVal;
      this.widgets.alertText.setProperty(prop.TEXT, alertVal);
    }

    const pose = getCurrentPose(this.state, nowMs, this.getOverridePose(nowMs));
    const petSrc = this.spriteSrc(pet, pose);
    if (petSrc !== this.lastPetSrc) {
      this.lastPetSrc = petSrc;
      this.widgets.petImg.setProperty(prop.SRC, petSrc);
    }

    const showAura = Boolean(pet.hasAura && !pet.isRunaway);
    const auraFrame = Math.floor(nowMs / 650) % 2;
    const auraKey = `${showAura}:${pet.line}:${auraFrame}`;
    if (auraKey !== this.lastAuraKey) {
      this.lastAuraKey = auraKey;
      this.widgets.auraImg.setProperty(prop.VISIBLE, showAura);
      if (showAura) {
        this.widgets.auraImg.setProperty(prop.SRC, `auras/aura_${pet.line}_${auraFrame}.png`);
      }
    }

    this.updateLeftArc(pet.hunger);
    this.updateRightArc(pet.happiness);

    this.renderPoops(pet.poops);
    this.renderActionBanner();
  },

  onDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    unbindCrown();
    unbindConfirmKey();
    if (this.state) saveState(this.state);
  },
});
