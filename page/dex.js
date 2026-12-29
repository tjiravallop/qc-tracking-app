import { createWidget, deleteWidget, prop, widget } from '@zos/ui';
import { back } from '@zos/router';
import { loadState } from '../utils/storage';
import { readNowMs } from '../utils/sensors';
import { buzz } from '../utils/haptics';
import {
  COLORS,
  bindCrown,
  makeButton,
  makeText,
  pageHeader,
  unbindCrown,
} from '../utils/ui-helpers';
import { DEX_LIST } from '../shared/species';
import { getDexBonuses } from '../shared/engine';

const PER_PAGE = 3;

Page({
  onInit() {
    this.pageIdx = 0;
    this.items = [];
  },

  build() {
    this.state = loadState(readNowMs());
    const bonuses = getDexBonuses(this.state);
    pageHeader('PET DEX', () => back());

    makeText({
      x: 68,
      y: 62,
      w: 344,
      h: 24,
      size: 16,
      color: COLORS.yellow,
      text: `FOUND ${bonuses.discoveredCount}/21 · AURA ${bonuses.auraCount}/9`,
    });
    makeText({
      x: 68,
      y: 84,
      w: 344,
      h: 22,
      size: 14,
      color: COLORS.green,
      text: `+${bonuses.coinBonusPct}% COINS · HATCH ${bonuses.hatchTarget}`,
    });

    this.pageText = makeText({
      x: 184,
      y: 368,
      w: 112,
      h: 36,
      size: 18,
      color: COLORS.muted,
      text: '',
    });

    makeButton({
      x: 102,
      y: 366,
      w: 76,
      h: 40,
      radius: 14,
      normalColor: COLORS.cardHi,
      pressColor: COLORS.btnPress,
      color: COLORS.text,
      size: 18,
      text: 'PREV',
      onClick: () => this.shiftPage(-1),
    });
    makeButton({
      x: 302,
      y: 366,
      w: 76,
      h: 40,
      radius: 14,
      normalColor: COLORS.cardHi,
      pressColor: COLORS.btnPress,
      color: COLORS.text,
      size: 18,
      text: 'NEXT',
      onClick: () => this.shiftPage(1),
    });

    this.renderPage();
    bindCrown((dir) => this.shiftPage(dir));
  },

  shiftPage(dir) {
    const totalPages = Math.ceil(DEX_LIST.length / PER_PAGE);
    this.pageIdx = (this.pageIdx + dir + totalPages) % totalPages;
    this.renderPage();
    buzz(this.state, 'light');
  },

  renderPage() {
    for (let i = 0; i < this.items.length; i += 1) {
      try {
        deleteWidget(this.items[i]);
      } catch (e) {
        // ignore
      }
    }
    this.items = [];

    const totalPages = Math.ceil(DEX_LIST.length / PER_PAGE);
    this.pageText.setProperty(prop.TEXT, `${this.pageIdx + 1} / ${totalPages}`);

    const start = this.pageIdx * PER_PAGE;
    for (let i = 0; i < PER_PAGE; i += 1) {
      const sp = DEX_LIST[start + i];
      if (!sp) break;
      const entry = this.state.dex[sp.id];
      const found = Boolean(entry && entry.discovered);
      const aura = Boolean(entry && entry.aura);
      const y = 116 + i * 80;

      this.items.push(createWidget(widget.FILL_RECT, {
        x: 68,
        y,
        w: 344,
        h: 72,
        radius: 16,
        color: COLORS.card,
      }));

      if (found) {
        this.items.push(createWidget(widget.IMG, {
          x: 78,
          y,
          w: 72,
          h: 72,
          src: `pets/${sp.id}_thumb.png`,
        }));
      } else {
        this.items.push(makeText({
          x: 78,
          y,
          w: 72,
          h: 72,
          size: 28,
          color: COLORS.muted,
          text: '???',
        }));
      }

      const nameLabel = found ? `${sp.name}${aura ? ' ★' : ''}` : 'UNDISCOVERED';
      const subLabel = found
        ? `${sp.line.toUpperCase()} · ${sp.stage.toUpperCase()}${sp.hint ? ` · ${sp.hint}` : ''}`
        : `${sp.line.toUpperCase()} · ${sp.stage.toUpperCase()}`;

      this.items.push(makeText({
        x: 158,
        y: y + 12,
        w: 244,
        h: 26,
        size: 19,
        color: aura ? COLORS.yellow : found ? COLORS.text : COLORS.muted,
        text: nameLabel,
      }));
      this.items.push(makeText({
        x: 158,
        y: y + 40,
        w: 244,
        h: 22,
        size: 13,
        color: COLORS.muted,
        text: subLabel,
      }));
    }
  },

  onDestroy() {
    unbindCrown();
  },
});
