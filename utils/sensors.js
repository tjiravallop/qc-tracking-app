import { Calorie, Sleep, Step, Time } from '@zos/sensor';

export function readNowMs() {
  try {
    const time = new Time();
    const ms = time.getTime();
    if (typeof ms === 'number' && ms > 0) return ms;
  } catch (e) {
    // fallback
  }
  return Date.now();
}

export function readHealthSensors() {
  let steps = 0;
  let calories = 0;
  let sleepMinutes = 0;
  let sleepScore = 0;

  try {
    const step = new Step();
    steps = Number(step.getCurrent()) || 0;
  } catch (e) {
    steps = 0;
  }

  try {
    const cal = new Calorie();
    calories = Number(cal.getCurrent()) || 0;
  } catch (e) {
    calories = 0;
  }

  try {
    const sleep = new Sleep();
    if (typeof sleep.updateInfo === 'function') {
      sleep.updateInfo();
    }
    const info = sleep.getInfo();
    if (info && typeof info === 'object') {
      sleepMinutes = Number(info.totalTime) || 0;
      sleepScore = Number(info.score) || 0;
    }
  } catch (e) {
    sleepMinutes = 0;
    sleepScore = 0;
  }

  return {
    steps,
    calories,
    sleepMinutes,
    sleepScore,
    nowMs: readNowMs(),
  };
}
