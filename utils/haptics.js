import {
  VIBRATOR_SCENE_NOTIFICATION,
  VIBRATOR_SCENE_SHORT_LIGHT,
  VIBRATOR_SCENE_SHORT_MIDDLE,
  Vibrator,
} from '@zos/sensor';

let vib = null;

function getVibrator() {
  if (!vib) {
    try {
      vib = new Vibrator();
    } catch (e) {
      vib = null;
    }
  }
  return vib;
}

export function buzz(state, kind) {
  if (!state || !state.settings || !state.settings.haptics) return;
  const v = getVibrator();
  if (!v) return;
  try {
    let mode = VIBRATOR_SCENE_SHORT_LIGHT;
    if (kind === 'medium') mode = VIBRATOR_SCENE_SHORT_MIDDLE;
    else if (kind === 'notify' || kind === 'evolve') mode = VIBRATOR_SCENE_NOTIFICATION;
    try {
      v.stop();
    } catch (stopErr) {
      // ignore
    }
    v.start({ mode });
  } catch (e) {
    // ignore simulator/hardware haptic error
  }
}

export function stopBuzz() {
  const v = getVibrator();
  if (!v) return;
  try {
    v.stop();
  } catch (e) {
    // ignore
  }
}
