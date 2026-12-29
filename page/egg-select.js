import { createKeyboard, createWidget, deleteKeyboard, inputType, prop, widget } from '@zos/ui';
import { replace } from '@zos/router';
import { showToast } from '@zos/interaction';
import { loadState, saveState } from '../utils/storage';
import { readNowMs } from '../utils/sensors';
import { buzz } from '../utils/haptics';
import {
  COLORS,
  bindCrown,
  makeButton,
  makeText,
  unbindCrown,
} from '../utils/ui-helpers';
import { EGG_LINES } from '../shared/species';
import { createPet, getDexBonuses, randomPetName, sanitizeName } from '../shared/engine';

Page({
  onInit() {
    this.eggIdx = 0;
    this.petName = randomPetName();
  },

  build() {
    this.state = loadState(readNowMs());
    const bonuses = getDexBonuses(this.state);

    makeText({
      x: 90,
      y: 26,
      w: 300,
      h: 34,
      size: 24,
      color: COLORS.text,
      text: 'CHOOSE YOUR EGG',
    });

    this.bonusText = makeText({
      x: 80,
      y: 58,
      w: 320,
      h: 22,
      size: 15,
      color: COLORS.yellow,
      text: bonuses.discoveredCount > 0
        ? `DEX ${bonuses.discoveredCount}/21 · HATCH ${bonuses.hatchTarget}`
        : `HATCH IN ${bonuses.hatchTarget} STEPS OR TAP`,
    });

    const line = EGG_LINES[this.eggIdx];
    this.eggImg = createWidget(widget.IMG, {
      x: 156,
      y: 88,
      w: 168,
      h: 168,
      src: `pets/${line.eggId}_idle0.png`,
    });

    makeButton({
      x: 68,
      y: 146,
      w: 62,
      h: 62,
      radius: 31,
      normalColor: COLORS.cardHi,
      pressColor: COLORS.btnPress,
      color: COLORS.text,
      size: 28,
      text: '<',
      onClick: () => this.shiftEgg(-1),
    });

    makeButton({
      x: 350,
      y: 146,
      w: 62,
      h: 62,
      radius: 31,
      normalColor: COLORS.cardHi,
      pressColor: COLORS.btnPress,
      color: COLORS.text,
      size: 28,
      text: '>',
      onClick: () => this.shiftEgg(1),
    });

    this.lineNameText = makeText({
      x: 90,
      y: 256,
      w: 300,
      h: 28,
      size: 22,
      color: line.color,
      text: line.name,
    });
    this.lineSubText = makeText({
      x: 90,
      y: 282,
      w: 300,
      h: 22,
      size: 16,
      color: COLORS.muted,
      text: `${line.subtitle} · AURA: ${line.auraName}`,
    });

    // Name selection bar
    this.nameBox = createWidget(widget.FILL_RECT, {
      x: 96,
      y: 314,
      w: 132,
      h: 44,
      radius: 12,
      color: COLORS.card,
    });
    this.nameText = makeText({
      x: 96,
      y: 314,
      w: 132,
      h: 44,
      size: 20,
      color: COLORS.text,
      text: this.petName,
    });

    makeButton({
      x: 236,
      y: 314,
      w: 72,
      h: 44,
      radius: 12,
      normalColor: 0x334155,
      pressColor: COLORS.btnPress,
      color: COLORS.yellow,
      size: 15,
      text: 'RAND',
      onClick: () => {
        this.petName = randomPetName(this.petName);
        this.nameText.setProperty(prop.TEXT, this.petName);
        buzz(this.state, 'light');
      },
    });

    makeButton({
      x: 316,
      y: 314,
      w: 68,
      h: 44,
      radius: 12,
      normalColor: 0x2563eb,
      pressColor: 0x60a5fa,
      color: COLORS.text,
      size: 15,
      text: 'EDIT',
      onClick: () => this.openKeyboard(),
    });

    makeButton({
      x: 128,
      y: 376,
      w: 224,
      h: 54,
      radius: 27,
      normalColor: 0x22c55e,
      pressColor: 0x86efac,
      color: 0x0b101e,
      size: 22,
      text: 'CHOOSE EGG',
      onClick: () => this.confirmEgg(),
    });

    bindCrown((dir) => this.shiftEgg(dir));
  },

  shiftEgg(dir) {
    this.eggIdx = (this.eggIdx + dir + EGG_LINES.length) % EGG_LINES.length;
    const line = EGG_LINES[this.eggIdx];
    this.eggImg.setProperty(prop.SRC, `pets/${line.eggId}_idle0.png`);
    this.lineNameText.setProperty(prop.MORE, { text: line.name, color: line.color });
    this.lineSubText.setProperty(prop.TEXT, `${line.subtitle} · AURA: ${line.auraName}`);
    buzz(this.state, 'light');
  },

  openKeyboard() {
    try {
      createKeyboard({
        inputType: inputType.CHAR,
        text: this.petName,
        onComplete: (_, result) => {
          if (result && result.data) {
            this.petName = sanitizeName(result.data);
            this.nameText.setProperty(prop.TEXT, this.petName);
          }
          deleteKeyboard();
        },
        onCancel: () => {
          deleteKeyboard();
        },
      });
    } catch (e) {
      // Fallback for older firmware without createKeyboard
      this.petName = randomPetName(this.petName);
      this.nameText.setProperty(prop.TEXT, this.petName);
      showToast({ content: `NAME: ${this.petName}` });
    }
  },

  confirmEgg() {
    const line = EGG_LINES[this.eggIdx];
    const nowMs = readNowMs();
    this.state.pet = createPet(line.id, this.petName, nowMs, this.state);
    this.state.lastUpdatedMs = nowMs;
    saveState(this.state);
    buzz(this.state, 'medium');
    replace({ url: 'page/index' });
  },

  onDestroy() {
    unbindCrown();
  },
});
