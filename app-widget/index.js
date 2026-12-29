import { align, createWidget, getAppWidgetSize, prop, setAppWidgetSize, text_style, widget } from '@zos/ui';
import { push } from '@zos/router';
import { reloadState, saveState } from '../utils/storage';
import { readNowMs } from '../utils/sensors';
import { feedPet, getShortStatusLabel, simulateToNow } from '../shared/engine';

// Shortcut Card (AppWidget) — flat widgets only (NO GROUP, SCROLL_LIST, or VIEW_CONTAINER)
function setWidgetBar(barWidget, x, y, barW, pct, color) {
  if (!barWidget) return;
  const fw = Math.round(barW * Math.max(0, Math.min(1, pct)));
  if (fw <= 0) {
    barWidget.setProperty(prop.VISIBLE, false);
    return;
  }
  barWidget.setProperty(prop.VISIBLE, true);
  barWidget.setProperty(prop.MORE, {
    x,
    y,
    w: fw,
    h: 12,
    radius: Math.min(6, Math.floor(fw / 2)),
    color,
  });
}

AppWidget({
  onInit() {
    this.refs = {};
  },

  build() {
    try {
      setAppWidgetSize({ h: 220 });
      const size = getAppWidgetSize();
      const cw = (size && size.w) || 400;
      const ch = (size && size.h) || 220;
      const radius = (size && size.radius) || 28;

      const nowMs = readNowMs();
      const state = reloadState(nowMs);
      simulateToNow(state, nowMs);
      this.state = state;

      createWidget(widget.FILL_RECT, {
        x: 0,
        y: 0,
        w: cw,
        h: ch,
        radius,
        color: 0x0f172a,
      });

      const pet = state.pet;
      this.refs.img = createWidget(widget.IMG, {
        x: 20,
        y: 52,
        w: 112,
        h: 112,
        auto_scale: true,
        src: pet
          ? pet.isRunaway
            ? 'ui/runaway.png'
            : `pets/${pet.speciesId}_thumb.png`
          : 'icon.png',
      });

      this.refs.name = createWidget(widget.TEXT, {
        x: 146,
        y: 24,
        w: cw - 166,
        h: 32,
        color: 0xf8fafc,
        text_size: 24,
        align_h: align.LEFT,
        align_v: align.CENTER_V,
        text_style: text_style.NONE,
        text: pet ? pet.name : 'PixelPal',
      });

      this.refs.status = createWidget(widget.TEXT, {
        x: 146,
        y: 56,
        w: cw - 166,
        h: 22,
        color: 0xfacc15,
        text_size: 16,
        align_h: align.LEFT,
        align_v: align.CENTER_V,
        text_style: text_style.NONE,
        text: pet ? getShortStatusLabel(state, nowMs) : 'TAP OPEN',
      });

      const barW = Math.max(100, cw - 170);
      createWidget(widget.FILL_RECT, { x: 146, y: 88, w: barW, h: 12, radius: 6, color: 0x1e293b });
      this.refs.hunger = createWidget(widget.FILL_RECT, {
        x: 146,
        y: 88,
        w: 1,
        h: 12,
        radius: 0,
        color: 0x4ade80,
      });
      setWidgetBar(this.refs.hunger, 146, 88, barW, pet ? pet.hunger / 100 : 0, 0x4ade80);

      createWidget(widget.FILL_RECT, { x: 146, y: 112, w: barW, h: 12, radius: 6, color: 0x1e293b });
      this.refs.happy = createWidget(widget.FILL_RECT, {
        x: 146,
        y: 112,
        w: 1,
        h: 12,
        radius: 0,
        color: 0xf472b6,
      });
      setWidgetBar(this.refs.happy, 146, 112, barW, pet ? pet.happiness / 100 : 0, 0xf472b6);

      const btnW = Math.floor((barW - 12) / 2);
      createWidget(widget.BUTTON, {
        x: 146,
        y: 146,
        w: btnW,
        h: 48,
        radius: 14,
        normal_color: 0x38bdf8,
        press_color: 0x7dd3fc,
        color: 0x0b101e,
        text_size: 18,
        text: 'FEED',
        click_func: () => this.quickFeed(barW),
      });

      createWidget(widget.BUTTON, {
        x: 146 + btnW + 12,
        y: 146,
        w: btnW,
        h: 48,
        radius: 14,
        normal_color: 0xa855f7,
        press_color: 0xd8b4fe,
        color: 0x0b101e,
        text_size: 18,
        text: 'OPEN',
        click_func: () => push({ url: 'page/index' }),
      });

      this.barW = barW;
    } catch (e) {
      // keep widget resilient
    }
  },

  quickFeed(barW) {
    try {
      const nowMs = readNowMs();
      const state = reloadState(nowMs);
      if (!state.pet) {
        push({ url: 'page/egg-select' });
        return;
      }
      const res = feedPet(state, 'basic', nowMs);
      saveState(state);
      this.refs.status.setProperty(prop.TEXT, res.ok ? 'YUM! +MEAL' : res.message);
      setWidgetBar(this.refs.hunger, 146, 88, barW, state.pet.hunger / 100, 0x4ade80);
      setWidgetBar(this.refs.happy, 146, 112, barW, state.pet.happiness / 100, 0xf472b6);
    } catch (e) {
      push({ url: 'page/index', params: 'action=quickfeed' });
    }
  },

  onResume() {
    try {
      const nowMs = readNowMs();
      const state = reloadState(nowMs);
      simulateToNow(state, nowMs);
      const pet = state.pet;
      if (!pet) return;
      this.refs.name.setProperty(prop.TEXT, pet.name);
      this.refs.status.setProperty(prop.TEXT, getShortStatusLabel(state, nowMs));
      this.refs.img.setProperty(
        prop.SRC,
        pet.isRunaway ? 'ui/runaway.png' : `pets/${pet.speciesId}_thumb.png`
      );
      if (this.barW) {
        setWidgetBar(this.refs.hunger, 146, 88, this.barW, pet.hunger / 100, 0x4ade80);
        setWidgetBar(this.refs.happy, 146, 112, this.barW, pet.happiness / 100, 0xf472b6);
      }
    } catch (e) {
      // ignore
    }
  },

  onPause() {},
  onDestroy() {},
});
