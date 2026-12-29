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
  makeStatBar,
  makeText,
  parseParams,
  statColor,
  unbindConfirmKey,
  unbindCrown,
  updateStatBar,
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
import { getSpecies } from '../shared/species';
import { CARE_RULES, STAGE, STAGE_LABELS } from '../shared/constants';

const DOCK_ITEMS = [
  { id: 'feed', label: 'FEED', x: 76, y: 332, w: 80, h: 48, color: 0x0ea5e9 },
  { id: 'play', label: 'PLAY', x: 162, y: 332, w: 80, h: 48, color: 0x22c55e },
  { id: 'clean', label: 'CLEAN', x: 248, y: 332, w: 80, h: 48, color: 0x06b6d4 },
  { id: 'shop', label: 'SHOP', x: 334, y: 332, w: 72, h: 48, color: 0xf59e0b },
  { id: 'stat', label: 'STAT', x: 102, y: 388, w: 66, h: 44, color: 0x6366f1 },
  { id: 'dex', label: 'DEX', x: 174, y: 388, w: 62, h: 44, color: 0xa855f7 },
  { id: 'garden', label: 'GRDN', x: 242, y: 388, w: 68, h: 44, color: 0x10b981 },
  { id: 'set', label: 'SET', x: 316, y: 388, w: 62, h: 44, color: 0x64748b },
];

const POOP_SPOTS = [
  { x: 84, y: 236 },
  { x: 348, y: 236 },
  { x: 84, y: 280 },
  { x: 348, y: 280 },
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
    this.lastSub = '';
    this.lastStatus = '';
    this.lastPetSrc = '';
    this.lastAuraKey = '';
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
    const sp = getSpecies(pet.speciesId);

    // Full-screen 480x480 AMOLED background
    createWidget(widget.IMG, {
      x: 0,
      y: 0,
      w: 480,
      h: 480,
      src: `bgs/bg_${st.activeBg || 'meadow'}.png`,
    });

    // Top circular-safe header: Name / Stage / Coins
    this.widgets.nameText = makeText({
      x: 112,
      y: 28,
      w: 256,
      h: 30,
      size: 24,
      color: COLORS.text,
      text: pet.name,
    });
    const subVal = `${STAGE_LABELS[pet.stage]} · ${st.coins}C`;
    this.widgets.subText = makeText({
      x: 100,
      y: 56,
      w: 280,
      h: 24,
      size: 16,
      color: COLORS.yellow,
      text: subVal,
    });
    this.lastSub = subVal;

    // Compact Hunger / Happy / Energy bars
    makeText({ x: 86, y: 84, w: 30, h: 18, size: 14, color: COLORS.muted, text: 'H' });
    this.widgets.hungerBar = makeStatBar(116, 88, 66, 10, pet.hunger / 100, statColor(pet.hunger));
    makeText({ x: 188, y: 84, w: 30, h: 18, size: 14, color: COLORS.muted, text: 'M' });
    this.widgets.happyBar = makeStatBar(218, 88, 66, 10, pet.happiness / 100, statColor(pet.happiness));
    makeText({ x: 290, y: 84, w: 30, h: 18, size: 14, color: COLORS.muted, text: 'E' });
    this.widgets.energyBar = makeStatBar(320, 88, 66, 10, pet.energy / 100, statColor(pet.energy));

    // Status pill (Egg progress / Sick / Runaway / Sleeping / Evolve)
    const statusVal = this.computeBannerText(sp, nowMs);
    this.widgets.statusText = makeText({
      x: 100,
      y: 106,
      w: 280,
      h: 24,
      size: 16,
      color: COLORS.blue,
      text: statusVal,
    });
    this.lastStatus = statusVal;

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

    // Special prominent action button above dock when Evolve / Ascend / Runaway
    this.renderActionBanner();

    // Crown selection indicator ring
    this.widgets.dockCursor = createWidget(widget.STROKE_RECT, {
      x: DOCK_ITEMS[0].x - 3,
      y: DOCK_ITEMS[0].y - 3,
      w: DOCK_ITEMS[0].w + 6,
      h: DOCK_ITEMS[0].h + 6,
      radius: 15,
      line_width: 3,
      color: COLORS.yellow,
    });

    // Two-row circular-safe action dock
    for (let i = 0; i < DOCK_ITEMS.length; i += 1) {
      const item = DOCK_ITEMS[i];
      makeButton({
        x: item.x,
        y: item.y,
        w: item.w,
        h: item.h,
        radius: 12,
        normalColor: item.color,
        pressColor: COLORS.btnPress,
        color: 0x0b101e,
        size: i < 4 ? 17 : 15,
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

  computeBannerText(sp, nowMs) {
    const pet = this.state.pet;
    if (pet.isRunaway) {
      return `AWAY: ${pet.runawayStepsWalked}/${CARE_RULES.runawayRescueSteps} STEPS`;
    }
    if (pet.readyToEvolve) return pet.stage === STAGE.EGG ? 'READY TO HATCH!' : 'READY TO EVOLVE!';
    if (pet.readyToAscend) return 'BOND 100% - ASCEND!';
    if (pet.stage === STAGE.EGG) {
      return `TAP TO WARM ${Math.floor(pet.hatchProgress)}/${pet.hatchTarget}`;
    }
    if (pet.isSick) return pet.sickReason === 'tummy' ? 'TUMMY ACHE! USE MED' : 'SICK! USE MEDICINE';
    const pose = getCurrentPose(this.state, nowMs, '');
    if (pose === 'sleep') return 'SLEEPING... ZZZ';
    return pet.hasAura ? `${sp.name} ★` : sp.name;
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
        y: 284,
        w: 180,
        h: 42,
        radius: 21,
        normalColor: 0xfacc15,
        pressColor: 0xfef08a,
        color: 0x0f172a,
        size: 19,
        text: mode === 'hatch' ? 'HATCH!' : 'EVOLVE!',
        onClick: () => {
          buzz(this.state, 'evolve');
          push({ url: 'page/evolve', params: 'mode=evolve' });
        },
      });
    } else if (mode === 'ascend') {
      this.widgets.specialBtn = makeButton({
        x: 140,
        y: 284,
        w: 200,
        h: 42,
        radius: 21,
        normalColor: 0xc084fc,
        pressColor: 0xe9d5ff,
        color: 0x0f172a,
        size: 18,
        text: 'ASCEND AURA ★',
        onClick: () => {
          buzz(this.state, 'evolve');
          push({ url: 'page/evolve', params: 'mode=ascend' });
        },
      });
    } else if (mode === 'runaway') {
      this.widgets.specialBtn = makeButton({
        x: 136,
        y: 284,
        w: 208,
        h: 42,
        radius: 21,
        normalColor: 0xef4444,
        pressColor: 0xfca5a5,
        color: 0xffffff,
        size: 17,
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
        x: item.x - 3,
        y: item.y - 3,
        w: item.w + 6,
        h: item.h + 6,
      });
    }
  },

  triggerDock(id) {
    buzz(this.state, 'light');
    if (id === 'clean') {
      this.onClean();
      return;
    }
    const routeMap = {
      feed: 'page/feed',
      play: 'page/play',
      shop: 'page/shop',
      stat: 'page/status',
      dex: 'page/dex',
      garden: 'page/garden',
      set: 'page/settings',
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
    const sp = getSpecies(pet.speciesId);

    const subVal = `${STAGE_LABELS[pet.stage]} · ${this.state.coins}C`;
    if (subVal !== this.lastSub) {
      this.lastSub = subVal;
      this.widgets.subText.setProperty(prop.TEXT, subVal);
    }

    const statusVal = this.computeBannerText(sp, nowMs);
    if (statusVal !== this.lastStatus) {
      this.lastStatus = statusVal;
      this.widgets.statusText.setProperty(prop.TEXT, statusVal);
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

    updateStatBar(this.widgets.hungerBar, pet.hunger / 100, statColor(pet.hunger));
    updateStatBar(this.widgets.happyBar, pet.happiness / 100, statColor(pet.happiness));
    updateStatBar(this.widgets.energyBar, pet.energy / 100, statColor(pet.energy));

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
