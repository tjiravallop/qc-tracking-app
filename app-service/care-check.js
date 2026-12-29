import { readFileSync } from '@zos/fs';
import { notify } from '@zos/notification';
import { Time } from '@zos/sensor';
import { evaluateBackgroundAlert, migrateState, simulateToNow } from '../shared/engine';

// Background AppService: NO @zos/ui, NO setTimeout, read-only FS check (<600ms)
AppService({
  onInit() {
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
        notify({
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
      }
    } catch (e) {
      // fail silently in background service
    }
  },

  onDestroy() {},
});
