import { readFileSync, writeFileSync } from '@zos/fs';
import { notify } from '@zos/notification';
import { Time } from '@zos/sensor';
import {
  evaluateBackgroundAlert,
  migrateState,
  setTimezoneOffsetMinutes,
  simulateToNow,
} from '../shared/engine';

// Background AppService: NO @zos/ui, NO setTimeout, read-only FS check unless AOD/off (<600ms)
AppService({
  onInit() {
    this._lastCheckMs = 0;
    this.runCheck();
  },

  onEvent() {
    this.runCheck();
  },

  runCheck() {
    try {
      let nowMs = Date.now();
      try {
        const t = new Time();
        const ms = t.getTime();
        if (typeof ms === 'number' && ms > 0) {
          nowMs = ms;
          try {
            const yr = t.getFullYear();
            const mo = t.getMonth();
            const dy = t.getDate();
            const hr = t.getHours();
            const mn = t.getMinutes();
            const sc = t.getSeconds();
            if (yr >= 2020 && mo >= 1 && mo <= 12 && dy >= 1 && dy <= 31) {
              const localWallUtcMs = Date.UTC(yr, mo - 1, dy, hr, mn, sc);
              const offsetMin = Math.round((localWallUtcMs - ms) / 900000) * 15;
              setTimezoneOffsetMinutes(offsetMin);
            }
          } catch (tzErr) {
            // keep default Date timezone if partial Time API
          }
        }
      } catch (e) {
        // fallback
      }
      if (this._lastCheckMs && nowMs - this._lastCheckMs < 15000) return;
      this._lastCheckMs = nowMs;

      const raw = readFileSync({
        path: 'pixelpal_save.json',
        options: { encoding: 'utf8' },
      });
      if (!raw || typeof raw !== 'string') return;

      const state = migrateState(JSON.parse(raw), nowMs);
      simulateToNow(state, nowMs);

      const alert = evaluateBackgroundAlert(state, nowMs);
      if (alert) {
        const notifId = notify({
          title: alert.title,
          content: alert.content,
          vibrate: 4,
          actions: [
            {
              text: 'OPEN',
              file: 'page/index',
            },
          ],
        });
        if (notifId) {
          state.alertState.lastSentMs = nowMs;
          state.alertState.lastKind = alert.kind;
          try {
            writeFileSync({
              path: 'pixelpal_save.json',
              data: JSON.stringify(state),
              options: { encoding: 'utf8' },
            });
          } catch (e) {
            // writeFileSync is only permitted when screen is off or in AOD mode
          }
        }
      }
    } catch (e) {
      // fail silently in background service
    }
  },

  onDestroy() {},
});
