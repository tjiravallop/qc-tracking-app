import { createWidget, prop, widget } from '@zos/ui';
import { back, push } from '@zos/router';
import { showToast } from '@zos/interaction';
import { loadState, saveState } from '../utils/storage';
import { readNowMs } from '../utils/sensors';
import { buzz } from '../utils/haptics';
import {
  COLORS,
  bindConfirmKey,
  bindCrown,
  makeButton,
  pageHeader,
  unbindConfirmKey,
  unbindCrown,
} from '../utils/ui-helpers';
import { cleanPet } from '../shared/engine';

const MENU_ITEMS = [
  { id: 'clean', label: 'CLEAN', x: 78, y: 88, w: 156, h: 76, color: 0x67e8f9 },
  { id: 'shop', label: 'SHOP', x: 246, y: 88, w: 156, h: 76, color: 0xfde047 },
  { id: 'stat', label: 'STATUS', x: 78, y: 178, w: 156, h: 76, color: 0x93c5fd },
  { id: 'dex', label: 'PET DEX', x: 246, y: 178, w: 156, h: 76, color: 0xd8b4fe },
  { id: 'garden', label: 'GARDEN', x: 78, y: 268, w: 156, h: 76, color: 0x6ee7b7 },
  { id: 'set', label: 'SETTINGS', x: 246, y: 268, w: 156, h: 76, color: 0xcbd5e1 },
];

Page({
  onInit() {
    this.selectedIdx = 0;
    this.cursor = null;
  },

  build() {
    this.state = loadState(readNowMs());
    pageHeader('MENU', () => back());

    this.cursor = createWidget(widget.STROKE_RECT, {
      x: MENU_ITEMS[0].x - 2,
      y: MENU_ITEMS[0].y - 2,
      w: MENU_ITEMS[0].w + 4,
      h: MENU_ITEMS[0].h + 4,
      radius: 20,
      line_width: 2,
      color: COLORS.blue,
    });

    for (let i = 0; i < MENU_ITEMS.length; i += 1) {
      const item = MENU_ITEMS[i];
      makeButton({
        x: item.x,
        y: item.y,
        w: item.w,
        h: item.h,
        radius: 18,
        normalColor: 0x162032,
        pressColor: COLORS.cardHi,
        color: item.color,
        size: 18,
        text: item.label,
        onClick: () => {
          this.selectedIdx = i;
          this.updateCursor();
          this.activate(item.id);
        },
      });
    }

    bindCrown((dir) => this.moveSelection(dir));
    bindConfirmKey(() => this.activate(MENU_ITEMS[this.selectedIdx].id));
  },

  moveSelection(dir) {
    this.selectedIdx = (this.selectedIdx + dir + MENU_ITEMS.length) % MENU_ITEMS.length;
    this.updateCursor();
    buzz(this.state, 'light');
  },

  updateCursor() {
    const item = MENU_ITEMS[this.selectedIdx];
    if (this.cursor && item) {
      this.cursor.setProperty(prop.MORE, {
        x: item.x - 2,
        y: item.y - 2,
        w: item.w + 4,
        h: item.h + 4,
      });
    }
  },

  activate(id) {
    buzz(this.state, 'light');
    if (id === 'clean') {
      const res = cleanPet(this.state);
      saveState(this.state);
      showToast({ content: res.message });
      return;
    }
    const routeMap = {
      shop: 'page/shop',
      stat: 'page/status',
      dex: 'page/dex',
      garden: 'page/garden',
      set: 'page/settings',
    };
    const url = routeMap[id];
    if (url) push({ url });
  },

  onDestroy() {
    unbindCrown();
    unbindConfirmKey();
  },
});
