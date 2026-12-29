import { createWidget, deleteWidget, prop, widget } from '@zos/ui';
import { back, push } from '@zos/router';
import { showToast } from '@zos/interaction';
import { loadState, saveState } from '../utils/storage';
import { readNowMs } from '../utils/sensors';
import { buzz } from '../utils/haptics';
import {
  COLORS,
  makeButton,
  makeText,
  pageHeader,
} from '../utils/ui-helpers';
import { cleanPet, feedPet, rescueWithTreat } from '../shared/engine';
import { CARE_RULES, FOOD_ORDER, FOODS } from '../shared/constants';

Page({
  build() {
    this.state = loadState(readNowMs());
    this.itemButtons = {};
    this.rightActionBtn = null;
    this.wasRunaway = null;

    pageHeader('FEED & CARE', () => back());

    this.summaryText = makeText({
      x: 70,
      y: 66,
      w: 340,
      h: 26,
      size: 17,
      color: COLORS.yellow,
      text: this.getSummary(),
    });

    const startY = 104;
    const rowH = 48;
    const gap = 8;

    for (let i = 0; i < FOOD_ORDER.length; i += 1) {
      const id = FOOD_ORDER[i];
      const food = FOODS[id];
      const y = startY + i * (rowH + gap);

      createWidget(widget.IMG, {
        x: 78,
        y,
        w: 48,
        h: 48,
        src: `ui/${food.icon}.png`,
      });

      const btn = makeButton({
        x: 130,
        y,
        w: 274,
        h: rowH,
        radius: 14,
        normalColor: food.cure ? 0x0284c7 : food.free ? 0x15803d : COLORS.cardHi,
        pressColor: COLORS.btnPress,
        color: COLORS.text,
        size: 18,
        text: this.getFoodLabel(id),
        onClick: () => this.useFood(id),
      });
      this.itemButtons[id] = btn;
    }

    this.extraY = startY + FOOD_ORDER.length * (rowH + gap);
    makeButton({
      x: 100,
      y: this.extraY,
      w: 136,
      h: 42,
      radius: 14,
      normalColor: 0x06b6d4,
      pressColor: 0x67e8f9,
      color: 0x0b101e,
      size: 17,
      text: 'BATH CLEAN',
      onClick: () => {
        const res = cleanPet(this.state);
        saveState(this.state);
        buzz(this.state, 'light');
        showToast({ content: res.message });
        this.refresh();
      },
    });

    this.renderActionRight(this.extraY);
  },

  renderActionRight(extraY) {
    const isRunaway = Boolean(this.state.pet && this.state.pet.isRunaway);
    if (isRunaway === this.wasRunaway && this.rightActionBtn) return;
    this.wasRunaway = isRunaway;

    if (this.rightActionBtn) {
      try {
        deleteWidget(this.rightActionBtn);
      } catch (e) {
        // ignore
      }
      this.rightActionBtn = null;
    }

    if (isRunaway) {
      this.rightActionBtn = makeButton({
        x: 244,
        y: extraY,
        w: 136,
        h: 42,
        radius: 14,
        normalColor: 0xef4444,
        pressColor: 0xfca5a5,
        color: 0xffffff,
        size: 15,
        text: `CALL (${CARE_RULES.runawayTreatCost}C)`,
        onClick: () => {
          const res = rescueWithTreat(this.state);
          saveState(this.state);
          buzz(this.state, res.ok ? 'medium' : 'light');
          showToast({ content: res.message });
          this.refresh();
        },
      });
    } else {
      this.rightActionBtn = makeButton({
        x: 244,
        y: extraY,
        w: 136,
        h: 42,
        radius: 14,
        normalColor: 0xf59e0b,
        pressColor: 0xfde68a,
        color: 0x0b101e,
        size: 17,
        text: 'BUY SHOP',
        onClick: () => push({ url: 'page/shop' }),
      });
    }
  },

  getSummary() {
    const pet = this.state.pet;
    if (!pet) return `${this.state.coins}C`;
    return `H:${Math.round(pet.hunger)} M:${Math.round(pet.happiness)} HP:${Math.round(pet.health)} · ${this.state.coins}C`;
  },

  getFoodLabel(id) {
    const food = FOODS[id];
    if (food.free) return `${food.name} (FREE)`;
    const qty = this.state.inventory[id] || 0;
    const tag = id === 'protein' ? 'FIT' : id === 'salad' ? 'GNT' : id === 'candy' ? 'SEC' : 'CURE';
    return `${food.name} [${tag}] x${qty}`;
  },

  useFood(id) {
    const res = feedPet(this.state, id, readNowMs());
    saveState(this.state);
    buzz(this.state, res.gotTummyAche ? 'medium' : 'light');
    showToast({ content: res.message });
    this.refresh();
  },

  refresh() {
    this.summaryText.setProperty(prop.TEXT, this.getSummary());
    for (let i = 0; i < FOOD_ORDER.length; i += 1) {
      const id = FOOD_ORDER[i];
      if (this.itemButtons[id]) {
        this.itemButtons[id].setProperty(prop.TEXT, this.getFoodLabel(id));
      }
    }
    this.renderActionRight(this.extraY);
  },
});
