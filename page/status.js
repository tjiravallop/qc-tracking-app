import { createKeyboard, createWidget, deleteKeyboard, inputType, prop, widget } from '@zos/ui';
import { back } from '@zos/router';
import { showToast } from '@zos/interaction';
import { loadState, saveState } from '../utils/storage';
import { readHealthSensors, readNowMs } from '../utils/sensors';
import { buzz } from '../utils/haptics';
import {
  COLORS,
  makeButton,
  makeStatBar,
  makeText,
  pageHeader,
  statColor,
} from '../utils/ui-helpers';
import {
  getEvolutionTendency,
  getGrowthProgress,
  randomPetName,
  renamePet,
  simulateToNow,
  syncHealthData,
} from '../shared/engine';
import { getSpecies } from '../shared/species';
import { STAGE_LABELS } from '../shared/constants';

Page({
  build() {
    const sample = readHealthSensors();
    this.state = loadState(sample.nowMs);
    simulateToNow(this.state, sample.nowMs);
    this.pet = this.state.pet;
    pageHeader('STATUS', () => back());

    if (!this.pet) {
      makeText({ x: 90, y: 200, w: 300, h: 40, size: 22, text: 'NO ACTIVE PET' });
      return;
    }

    const sp = getSpecies(this.pet.speciesId);
    const tend = getEvolutionTendency(this.pet);
    const growthPct = Math.round(getGrowthProgress(this.pet) * 100);

    createWidget(widget.IMG, {
      x: 78,
      y: 68,
      w: 72,
      h: 72,
      src: `pets/${this.pet.speciesId}_thumb.png`,
    });

    this.nameText = makeText({
      x: 158,
      y: 68,
      w: 170,
      h: 28,
      size: 22,
      color: COLORS.text,
      text: this.pet.name,
    });
    makeButton({
      x: 332,
      y: 66,
      w: 72,
      h: 32,
      radius: 10,
      normalColor: COLORS.cardHi,
      pressColor: COLORS.btnPress,
      color: COLORS.yellow,
      size: 14,
      text: 'RENAME',
      onClick: () => this.openRename(),
    });
    makeText({
      x: 158,
      y: 96,
      w: 246,
      h: 22,
      size: 15,
      color: COLORS.muted,
      text: `${sp.name} · ${STAGE_LABELS[this.pet.stage]} ${growthPct}%`,
    });
    makeText({
      x: 158,
      y: 118,
      w: 246,
      h: 22,
      size: 15,
      color: tend.color,
      text: `PATH: ${tend.label}`,
    });

    const stats = [
      { label: 'HUNGER', val: this.pet.hunger, color: statColor(this.pet.hunger) },
      { label: 'HAPPY', val: this.pet.happiness, color: statColor(this.pet.happiness) },
      { label: 'ENERGY', val: this.pet.energy, color: statColor(this.pet.energy) },
      { label: 'HYGIENE', val: this.pet.hygiene, color: statColor(this.pet.hygiene) },
      { label: 'HEALTH', val: this.pet.health, color: statColor(this.pet.health) },
      { label: 'BOND', val: this.pet.bond, color: COLORS.pink },
    ];

    for (let i = 0; i < stats.length; i += 1) {
      const s = stats[i];
      const y = 152 + i * 26;
      makeText({ x: 76, y: y - 2, w: 94, h: 20, size: 14, color: COLORS.muted, text: s.label });
      makeStatBar(176, y + 2, 180, 12, s.val / 100, s.color);
      makeText({ x: 362, y: y - 2, w: 46, h: 20, size: 14, color: COLORS.text, text: `${Math.round(s.val)}` });
    }

    const hs = this.state.healthSync;
    this.metaText = makeText({
      x: 68,
      y: 316,
      w: 344,
      h: 50,
      size: 15,
      color: COLORS.blue,
      wrap: true,
      text: `STEPS ${hs.todaySteps} · KCAL ${hs.todayCalories}\nMISTAKES ${this.pet.careMistakes} · WINS ${this.pet.minigamesWon}`,
    });

    makeButton({
      x: 150,
      y: 368,
      w: 180,
      h: 40,
      radius: 20,
      normalColor: 0x0ea5e9,
      pressColor: 0x7dd3fc,
      color: 0x0b101e,
      size: 16,
      text: 'SYNC HEALTH NOW',
      onClick: () => {
        const s = readHealthSensors();
        const out = syncHealthData(this.state, s, s.nowMs);
        saveState(this.state);
        buzz(this.state, 'light');
        const msg = out.coinsEarned > 0
          ? `SYNCED +${out.coinsEarned}C`
          : `SYNCED ${s.steps} STEPS`;
        showToast({ content: msg });
        this.metaText.setProperty(
          prop.TEXT,
          `STEPS ${this.state.healthSync.todaySteps} · KCAL ${this.state.healthSync.todayCalories}\nMISTAKES ${this.pet.careMistakes} · WINS ${this.pet.minigamesWon}`
        );
      },
    });
  },

  openRename() {
    try {
      createKeyboard({
        inputType: inputType.CHAR,
        text: this.pet.name,
        onComplete: (_, result) => {
          if (result && result.data) {
            const out = renamePet(this.state, result.data);
            saveState(this.state);
            this.nameText.setProperty(prop.TEXT, out.name);
            showToast({ content: out.message });
          }
          deleteKeyboard();
        },
        onCancel: () => {
          deleteKeyboard();
        },
      });
    } catch (e) {
      const next = randomPetName(this.pet.name);
      const out = renamePet(this.state, next);
      saveState(this.state);
      this.nameText.setProperty(prop.TEXT, out.name);
      showToast({ content: out.message });
    }
  },
});
