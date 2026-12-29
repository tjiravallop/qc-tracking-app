import { readFileSync, writeFileSync } from '@zos/fs';
import { notify } from '@zos/notification';
import { Time } from '@zos/sensor';
import { evaluateBackgroundAlert, migrateState, simulateToNow } from '../shared/engine';

// Background AppService: NO @zos/ui, NO setTimeout, read-only FS check unless AOD/off (<600ms)
AppService({
  onInit() {
    this._checked = false;
    this.runCheck();
  },

  onEvent() {
    this.runCheck();
  },

  runCheck() {
    if (this._checked) return;
    this._checked = true;
    try {
      let nowMs = Date.now();
      try {
        const t = new Time();
        const ms = t.getTime();
        if (typeof ms === 'number' && ms > 0) nowMs = ms;
      } catch (e) {
        // fallback
      }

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
