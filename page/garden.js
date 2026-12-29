import { createWidget, deleteWidget, prop, widget } from '@zos/ui';
import { back, push } from '@zos/router';
import { showToast } from '@zos/interaction';
import { loadState, saveState } from '../utils/storage';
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
import { getSpecies } from '../shared/species';
import { GARDEN_MAX, STAGE } from '../shared/constants';
import { retirePetToGarden, swapGardenPet, visitGardenPet } from '../shared/engine';

const PER_PAGE = 2;

Page({
  onInit() {
    this.pageIdx = 0;
    this.items = [];
  },

  build() {
    this.state = loadState(readNowMs());
    pageHeader(`GARDEN ${this.state.garden.length}/${GARDEN_MAX}`, () => back());

    const pet = this.state.pet;
    if (pet && pet.stage === STAGE.ADULT) {
      makeButton({
        x: 96,
        y: 68,
        w: 288,
        h: 46,
        radius: 23,
        normalColor: 0x10b981,
        pressColor: 0x6ee7b7,
        color: 0x0b101e,
        size: 17,
        text: 'SEND TO GARDEN & NEW EGG',
        onClick: () => {
          const res = retirePetToGarden(this.state);
          saveState(this.state);
          showToast({ content: res.message });
          if (res.ok) {
            buzz(this.state, 'medium');
            back();
          }
        },
      });
    } else if (!pet) {
      makeButton({
        x: 118,
        y: 68,
        w: 244,
        h: 46,
        radius: 23,
        normalColor: 0x22c55e,
        pressColor: 0x86efac,
        color: 0x0b101e,
        size: 18,
        text: 'HATCH NEW EGG',
        onClick: () => push({ url: 'page/egg-select' }),
      });
    } else {
      makeText({
        x: 78,
        y: 72,
        w: 324,
        h: 34,
        size: 15,
        color: COLORS.muted,
        text: 'ADULTS CAN REST IN GARDEN',
      });
    }

    this.pageText = makeText({
      x: 184,
      y: 368,
      w: 112,
      h: 36,
      size: 17,
      color: COLORS.muted,
      text: '',
    });
    makeButton({
      x: 102,
      y: 366,
      w: 76,
      h: 38,
      radius: 14,
      normalColor: COLORS.cardHi,
      pressColor: COLORS.btnPress,
      color: COLORS.text,
      size: 17,
      text: 'PREV',
      onClick: () => this.shiftPage(-1),
    });
    makeButton({
      x: 302,
      y: 366,
      w: 76,
      h: 38,
      radius: 14,
      normalColor: COLORS.cardHi,
      pressColor: COLORS.btnPress,
      color: COLORS.text,
      size: 17,
      text: 'NEXT',
      onClick: () => this.shiftPage(1),
    });

    this.renderList();
    bindCrown((dir) => this.shiftPage(dir));
  },

  shiftPage(dir) {
    const pages = Math.max(1, Math.ceil(this.state.garden.length / PER_PAGE));
    this.pageIdx = (this.pageIdx + dir + pages) % pages;
    this.renderList();
    buzz(this.state, 'light');
  },

  renderList() {
    for (let i = 0; i < this.items.length; i += 1) {
      try {
        deleteWidget(this.items[i]);
      } catch (e) {
        // ignore
      }
    }
    this.items = [];

    const total = this.state.garden.length;
    const pages = Math.max(1, Math.ceil(total / PER_PAGE));
    if (this.pageIdx >= pages) this.pageIdx = pages - 1;
    this.pageText.setProperty(prop.TEXT, `${this.pageIdx + 1} / ${pages}`);

    if (total === 0) {
      this.items.push(makeText({
        x: 78,
        y: 196,
        w: 324,
        h: 72,
        size: 19,
        color: COLORS.muted,
        wrap: true,
        text: 'YOUR GARDEN IS EMPTY.\nRAISE AN ADULT TO RETIRE!',
      }));
      return;
    }

    const canSwap = !this.state.pet || this.state.pet.stage === STAGE.ADULT;
    const start = this.pageIdx * PER_PAGE;
    for (let i = 0; i < PER_PAGE; i += 1) {
      const idx = start + i;
      const gp = this.state.garden[idx];
      if (!gp) break;
      const sp = getSpecies(gp.speciesId);
      const y = 128 + i * 116;

      this.items.push(createWidget(widget.FILL_RECT, {
        x: 68,
        y,
        w: 344,
        h: 102,
        radius: 18,
        color: COLORS.card,
      }));
      this.items.push(createWidget(widget.IMG, {
        x: 78,
        y: y + 15,
        w: 72,
        h: 72,
        src: `pets/${gp.speciesId}_thumb.png`,
      }));
      this.items.push(makeText({
        x: 158,
        y: y + 12,
        w: 240,
        h: 24,
        size: 19,
        color: gp.hasAura ? COLORS.yellow : COLORS.text,
        text: `${gp.name}${gp.hasAura ? ' ★' : ''}`,
      }));
      this.items.push(makeText({
        x: 158,
        y: y + 36,
        w: 240,
        h: 18,
        size: 14,
        color: COLORS.muted,
        text: sp.name,
      }));
      this.items.push(makeButton({
        x: 160,
        y: y + 58,
        w: 112,
        h: 34,
        radius: 12,
        normalColor: 0x0ea5e9,
        pressColor: 0x7dd3fc,
        color: 0x0b101e,
        size: 15,
        text: 'VISIT',
        onClick: () => {
          const res = visitGardenPet(this.state, idx);
          buzz(this.state, 'light');
          showToast({ content: res.message });
        },
      }));
      this.items.push(makeButton({
        x: 282,
        y: y + 58,
        w: 112,
        h: 34,
        radius: 12,
        normalColor: canSwap ? 0xa855f7 : COLORS.cardHi,
        pressColor: 0xd8b4fe,
        color: canSwap ? 0x0b101e : COLORS.muted,
        size: 15,
        text: 'SWAP',
        onClick: () => {
          const res = swapGardenPet(this.state, idx, readNowMs());
          saveState(this.state);
          showToast({ content: res.message });
          if (res.ok) {
            buzz(this.state, 'medium');
            back();
          }
        },
      }));
    }
  },

  onDestroy() {
    unbindCrown();
  },
});
