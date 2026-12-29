import { deleteWidget, prop } from '@zos/ui';
import { back } from '@zos/router';
import { showToast } from '@zos/interaction';
import { loadState, resetState, saveState } from '../utils/storage';
import { readNowMs } from '../utils/sensors';
import { buzz } from '../utils/haptics';
import { syncCareAlarm } from '../utils/alarm-mgr';
import { COLORS, makeButton, makeText, pageHeader } from '../utils/ui-helpers';

function fmtHour(h) {
  return `${String(((h % 24) + 24) % 24).padStart(2, '0')}:00`;
}

Page({
  onInit() {
    this.confirmReset = false;
    this.toggleWidgets = [];
  },

  build() {
    this.state = loadState(readNowMs());
    const s = this.state.settings;
    pageHeader('SETTINGS', () => back());

    // Sleep Start Hour
    makeText({ x: 84, y: 222, w: 120, h: 36, size: 17, color: COLORS.muted, text: 'SLEEP START' });
    this.startText = makeText({
      x: 256,
      y: 222,
      w: 84,
      h: 36,
      size: 20,
      color: COLORS.yellow,
      text: fmtHour(s.sleepStartHour),
    });
    makeButton({
      x: 204,
      y: 220,
      w: 48,
      h: 40,
      radius: 12,
      normalColor: COLORS.cardHi,
      pressColor: COLORS.btnPress,
      color: COLORS.text,
      size: 22,
      text: '-',
      onClick: () => this.adjustHour('sleepStartHour', -1),
    });
    makeButton({
      x: 344,
      y: 220,
      w: 48,
      h: 40,
      radius: 12,
      normalColor: COLORS.cardHi,
      pressColor: COLORS.btnPress,
      color: COLORS.text,
      size: 22,
      text: '+',
      onClick: () => this.adjustHour('sleepStartHour', 1),
    });

    // Sleep End Hour
    makeText({ x: 84, y: 278, w: 120, h: 36, size: 17, color: COLORS.muted, text: 'WAKE UP' });
    this.endText = makeText({
      x: 256,
      y: 278,
      w: 84,
      h: 36,
      size: 20,
      color: COLORS.yellow,
      text: fmtHour(s.sleepEndHour),
    });
    makeButton({
      x: 204,
      y: 276,
      w: 48,
      h: 40,
      radius: 12,
      normalColor: COLORS.cardHi,
      pressColor: COLORS.btnPress,
      color: COLORS.text,
      size: 22,
      text: '-',
      onClick: () => this.adjustHour('sleepEndHour', -1),
    });
    makeButton({
      x: 344,
      y: 276,
      w: 48,
      h: 40,
      radius: 12,
      normalColor: COLORS.cardHi,
      pressColor: COLORS.btnPress,
      color: COLORS.text,
      size: 22,
      text: '+',
      onClick: () => this.adjustHour('sleepEndHour', 1),
    });

    this.renderControls();
  },

  renderControls() {
    for (let i = 0; i < this.toggleWidgets.length; i += 1) {
      try {
        deleteWidget(this.toggleWidgets[i]);
      } catch (e) {
        // ignore
      }
    }
    this.toggleWidgets = [];

    const s = this.state.settings;

    this.toggleWidgets.push(makeButton({
      x: 92,
      y: 84,
      w: 296,
      h: 52,
      radius: 16,
      normalColor: s.haptics ? 0x22c55e : COLORS.cardHi,
      pressColor: COLORS.btnPress,
      color: s.haptics ? 0x0b101e : COLORS.text,
      size: 19,
      text: `HAPTICS: ${s.haptics ? 'ON' : 'OFF'}`,
      onClick: () => {
        s.haptics = !s.haptics;
        saveState(this.state);
        this.renderControls();
        buzz(this.state, 'light');
      },
    }));

    this.toggleWidgets.push(makeButton({
      x: 92,
      y: 148,
      w: 296,
      h: 52,
      radius: 16,
      normalColor: s.alerts ? 0x0ea5e9 : COLORS.cardHi,
      pressColor: COLORS.btnPress,
      color: s.alerts ? 0x0b101e : COLORS.text,
      size: 19,
      text: `ALERTS: ${s.alerts ? 'ON' : 'OFF'}`,
      onClick: () => {
        s.alerts = !s.alerts;
        saveState(this.state);
        syncCareAlarm(this.state);
        this.renderControls();
        buzz(this.state, 'light');
      },
    }));

    this.toggleWidgets.push(makeButton({
      x: 112,
      y: 342,
      w: 256,
      h: 50,
      radius: 16,
      normalColor: this.confirmReset ? 0xef4444 : 0x7f1d1d,
      pressColor: 0xef4444,
      color: 0xffffff,
      size: 18,
      text: this.confirmReset ? 'TAP AGAIN TO RESET!' : 'RESET SAVE DATA',
      onClick: () => {
        if (!this.confirmReset) {
          this.confirmReset = true;
          this.renderControls();
          showToast({ content: 'TAP AGAIN TO WIPE SAVE' });
          buzz(this.state, 'medium');
          return;
        }
        resetState(readNowMs());
        showToast({ content: 'SAVE RESET!' });
        back();
      },
    }));
  },

  adjustHour(key, delta) {
    const s = this.state.settings;
    s[key] = ((s[key] + delta) % 24 + 24) % 24;
    saveState(this.state);
    this.startText.setProperty(prop.TEXT, fmtHour(s.sleepStartHour));
    this.endText.setProperty(prop.TEXT, fmtHour(s.sleepEndHour));
    buzz(this.state, 'light');
  },
});
