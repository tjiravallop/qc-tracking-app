import { REPEAT_HOUR, cancel, getAllAlarms, set } from '@zos/alarm';

export function cancelAllCareAlarms() {
  try {
    const ids = getAllAlarms();
    if (Array.isArray(ids)) {
      for (let i = 0; i < ids.length; i += 1) {
        try {
          cancel(ids[i]);
        } catch (e) {
          // ignore
        }
      }
    }
  } catch (e) {
    // ignore
  }
}

export function syncCareAlarm(state) {
  cancelAllCareAlarms();
  if (!state || !state.settings || !state.settings.alerts) return 0;
  try {
    const id = set({
      url: 'app-service/care-check',
      delay: 7200,
      repeat_type: REPEAT_HOUR,
      repeat_period: 2,
      repeat_duration: 1,
      store: true,
    });
    return id || 0;
  } catch (e) {
    return 0;
  }
}
