import { createWidget, deleteWidget, prop, widget } from '@zos/ui';
import { back } from '@zos/router';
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
import { buyOrEquipBackground, buyShopItem } from '../shared/engine';
import { BACKGROUNDS, BG_ORDER, FOODS, SHOP_ITEM_ORDER } from '../shared/constants';

Page({
  onInit() {
    this.tab = 'items';
    this.rows = [];
  },

  build() {
    this.state = loadState(readNowMs());
    pageHeader('SHOP', () => back());

    this.coinsText = makeText({
      x: 90,
      y: 62,
      w: 300,
      h: 26,
      size: 19,
      color: COLORS.yellow,
      text: `COINS: ${this.state.coins}C`,
    });

    this.tabItemsBtn = null;
    this.tabThemesBtn = null;

    this.renderRows();
  },

  renderTabs() {
    if (this.tabItemsBtn) {
      try {
        deleteWidget(this.tabItemsBtn);
      } catch (e) {
        // ignore
      }
      this.tabItemsBtn = null;
    }
    if (this.tabThemesBtn) {
      try {
        deleteWidget(this.tabThemesBtn);
      } catch (e) {
        // ignore
      }
      this.tabThemesBtn = null;
    }

    const itemsActive = this.tab === 'items';
    this.tabItemsBtn = makeButton({
      x: 96,
      y: 94,
      w: 138,
      h: 40,
      radius: 20,
      normalColor: itemsActive ? COLORS.blue : COLORS.cardHi,
      pressColor: COLORS.btnPress,
      color: itemsActive ? 0x0b101e : COLORS.text,
      size: 17,
      text: 'ITEMS',
      onClick: () => {
        if (this.tab === 'items') return;
        this.tab = 'items';
        this.renderRows();
      },
    });
    this.tabThemesBtn = makeButton({
      x: 246,
      y: 94,
      w: 138,
      h: 40,
      radius: 20,
      normalColor: !itemsActive ? COLORS.blue : COLORS.cardHi,
      pressColor: COLORS.btnPress,
      color: !itemsActive ? 0x0b101e : COLORS.text,
      size: 17,
      text: 'THEMES',
      onClick: () => {
        if (this.tab === 'themes') return;
        this.tab = 'themes';
        this.renderRows();
      },
    });
  },

  clearRows() {
    for (let i = 0; i < this.rows.length; i += 1) {
      try {
        deleteWidget(this.rows[i]);
      } catch (e) {
        // ignore
      }
    }
    this.rows = [];
  },

  renderRows() {
    this.renderTabs();
    this.clearRows();
    this.coinsText.setProperty(prop.TEXT, `COINS: ${this.state.coins}C`);

    if (this.tab === 'items') {
      for (let i = 0; i < SHOP_ITEM_ORDER.length; i += 1) {
        const id = SHOP_ITEM_ORDER[i];
        const food = FOODS[id];
        const qty = this.state.inventory[id] || 0;
        const y = 148 + i * 62;
        this.rows.push(createWidget(widget.IMG, {
          x: 78,
          y: y + 2,
          w: 48,
          h: 48,
          src: `ui/${food.icon}.png`,
        }));
        const tag = id === 'protein' ? 'FIT' : id === 'salad' ? 'GNT' : id === 'candy' ? 'SEC' : 'CURE';
        this.rows.push(makeButton({
          x: 130,
          y,
          w: 274,
          h: 52,
          radius: 14,
          normalColor: COLORS.cardHi,
          pressColor: 0x22c55e,
          color: COLORS.text,
          size: 18,
          text: `${food.name} [${tag}] · ${food.cost}C (x${qty})`,
          onClick: () => {
            const res = buyShopItem(this.state, id);
            saveState(this.state);
            buzz(this.state, res.ok ? 'medium' : 'light');
            showToast({ content: res.message });
            this.renderRows();
          },
        }));
      }
    } else {
      for (let i = 0; i < BG_ORDER.length; i += 1) {
        const id = BG_ORDER[i];
        const bg = BACKGROUNDS[id];
        const unlocked = this.state.unlockedBgs.indexOf(id) !== -1;
        const active = this.state.activeBg === id;
        const y = 148 + i * 62;
        const label = active
          ? `${bg.name} (ACTIVE)`
          : unlocked
            ? `${bg.name} (EQUIP)`
            : `${bg.name} · ${bg.cost}C`;
        this.rows.push(makeButton({
          x: 92,
          y,
          w: 296,
          h: 52,
          radius: 14,
          normalColor: active ? 0x22c55e : unlocked ? bg.accent : COLORS.cardHi,
          pressColor: COLORS.btnPress,
          color: active || unlocked ? 0x0b101e : COLORS.text,
          size: 18,
          text: label,
          onClick: () => {
            const res = buyOrEquipBackground(this.state, id);
            saveState(this.state);
            buzz(this.state, res.ok ? 'medium' : 'light');
            showToast({ content: res.message });
            this.renderRows();
          },
        }));
      }
    }
  },
});
