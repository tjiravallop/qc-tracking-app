import { align, createWidget, prop, text_style, widget } from '@zos/ui';
import {
  KEY_DOWN,
  KEY_EVENT_CLICK,
  KEY_HOME,
  KEY_SELECT,
  KEY_SHORTCUT,
  offDigitalCrown,
  offKey,
  onDigitalCrown,
  onKey,
} from '@zos/interaction';

export const SCREEN = 480;
export const CX = 240;

export const COLORS = {
  bg: 0x000000,
  card: 0x111827,
  cardHi: 0x1e293b,
  border: 0x334155,
  text: 0xf8fafc,
  muted: 0x94a3b8,
  green: 0x4ade80,
  yellow: 0xfacc15,
  orange: 0xf97316,
  red: 0xef4444,
  blue: 0x38bdf8,
  purple: 0xc084fc,
  pink: 0xf472b6,
  btnPress: 0x475569,
};

export function makeText(opts) {
  return createWidget(widget.TEXT, {
    x: opts.x,
    y: opts.y,
    w: opts.w,
    h: opts.h || 32,
    color: opts.color !== undefined ? opts.color : COLORS.text,
    text_size: opts.size || 22,
    align_h: opts.alignH || align.CENTER_H,
    align_v: opts.alignV || align.CENTER_V,
    text_style: opts.wrap ? text_style.WRAP : text_style.NONE,
    text: opts.text || '',
  });
}

export function makeButton(opts) {
  return createWidget(widget.BUTTON, {
    x: opts.x,
    y: opts.y,
    w: opts.w,
    h: opts.h || 50,
    radius: opts.radius !== undefined ? opts.radius : 14,
    normal_color: opts.normalColor !== undefined ? opts.normalColor : COLORS.cardHi,
    press_color: opts.pressColor !== undefined ? opts.pressColor : COLORS.btnPress,
    color: opts.color !== undefined ? opts.color : COLORS.text,
    text_size: opts.size || 20,
    text: opts.text || '',
    click_func: opts.onClick || (() => {}),
  });
}

export function makeStatBar(x, y, w, h, pct, fillColor, bgColor) {
  const maxRadius = Math.floor(h / 2);
  const track = createWidget(widget.FILL_RECT, {
    x,
    y,
    w,
    h,
    radius: maxRadius,
    color: bgColor !== undefined ? bgColor : 0x1e293b,
  });
  const ratio = Math.max(0, Math.min(1, pct));
  const fw = Math.round(w * ratio);
  const fill = createWidget(widget.FILL_RECT, {
    x,
    y,
    w: fw > 0 ? fw : 1,
    h,
    radius: fw > 0 ? Math.min(maxRadius, Math.floor(fw / 2)) : 0,
    color: fillColor,
  });
  if (fw <= 0) {
    fill.setProperty(prop.VISIBLE, false);
  }
  return { track, fill, x, y, w, h, maxRadius };
}

export function updateStatBar(bar, pct, fillColor) {
  if (!bar || !bar.fill) return;
  const ratio = Math.max(0, Math.min(1, pct));
  const fw = Math.round(bar.w * ratio);
  if (fw <= 0) {
    bar.fill.setProperty(prop.VISIBLE, false);
    return;
  }
  bar.fill.setProperty(prop.VISIBLE, true);
  bar.fill.setProperty(prop.MORE, {
    x: bar.x,
    y: bar.y,
    w: fw,
    h: bar.h,
    radius: Math.min(bar.maxRadius, Math.floor(fw / 2)),
    color: fillColor,
  });
}

export function statColor(val) {
  if (val >= 60) return COLORS.green;
  if (val >= 30) return COLORS.yellow;
  return COLORS.red;
}

export function parseParams(raw) {
  const out = {};
  if (!raw) return out;
  if (typeof raw === 'object') return raw;
  const s = String(raw);
  try {
    if (s.charAt(0) === '{') return JSON.parse(s);
  } catch (e) {
    // fall through to query string
  }
  const parts = s.split('&');
  for (let i = 0; i < parts.length; i += 1) {
    const kv = parts[i].split('=');
    if (kv[0]) {
      out[decodeURIComponent(kv[0])] = kv[1] ? decodeURIComponent(kv[1]) : '';
    }
  }
  return out;
}

export function bindCrown(onStep) {
  let accum = 0;
  try {
    onDigitalCrown({
      callback: (key, degree) => {
        if (key === KEY_HOME) {
          accum += degree;
          if (Math.abs(accum) >= 18) {
            const dir = accum > 0 ? 1 : -1;
            accum = 0;
            onStep(dir);
          }
        }
      },
    });
  } catch (e) {
    // simulator fallback
  }
}

export function unbindCrown() {
  try {
    offDigitalCrown();
  } catch (e) {
    // ignore
  }
}

export function bindConfirmKey(onConfirm) {
  try {
    onKey({
      callback: (key, keyEvent) => {
        if (
          keyEvent === KEY_EVENT_CLICK &&
          (key === KEY_SELECT || key === KEY_SHORTCUT || key === KEY_DOWN)
        ) {
          onConfirm();
          return true;
        }
        return false;
      },
    });
  } catch (e) {
    // ignore
  }
}

export function unbindConfirmKey() {
  try {
    offKey();
  } catch (e) {
    // ignore
  }
}

export function pageHeader(title, onBack) {
  makeText({
    x: 90,
    y: 26,
    w: 300,
    h: 36,
    size: 24,
    color: COLORS.text,
    text: title,
  });
  if (onBack) {
    makeButton({
      x: 170,
      y: 416,
      w: 140,
      h: 44,
      radius: 22,
      normalColor: COLORS.cardHi,
      pressColor: COLORS.btnPress,
      color: COLORS.text,
      size: 20,
      text: 'BACK',
      onClick: onBack,
    });
  }
}
