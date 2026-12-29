import { reloadState, saveState } from './utils/storage';
import { readHealthSensors } from './utils/sensors';
import { syncCareAlarm } from './utils/alarm-mgr';
import { simulateToNow, syncHealthData } from './shared/engine';

App({
  globalData: {
    lastSyncSummary: null,
  },
  onCreate() {
    try {
      const sample = readHealthSensors();
      const state = reloadState(sample.nowMs);
      simulateToNow(state, sample.nowMs);
      this.globalData.lastSyncSummary = syncHealthData(state, sample, sample.nowMs);
      saveState(state);
      syncCareAlarm(state);
    } catch (e) {
      // keep app boot resilient
    }
  },
  onDestroy() {
    try {
      saveState();
    } catch (e) {
      // ignore
    }
  },
});
