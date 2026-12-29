import { readFileSync, writeFileSync } from '@zos/fs';
import { createInitialState, migrateState } from '../shared/engine.js';

const SAVE_PATH = 'pixelpal_save.json';
let cachedState = null;

export function loadState(nowMs) {
  const t = typeof nowMs === 'number' ? nowMs : Date.now();
  if (cachedState) return cachedState;
  try {
    const raw = readFileSync({
      path: SAVE_PATH,
      options: { encoding: 'utf8' },
    });
    if (raw && typeof raw === 'string') {
      const parsed = JSON.parse(raw);
      cachedState = migrateState(parsed, t);
      return cachedState;
    }
  } catch (e) {
    // Missing or unreadable save file falls back to initial state
  }
  cachedState = createInitialState(t);
  return cachedState;
}

export function reloadState(nowMs) {
  cachedState = null;
  return loadState(nowMs);
}

export function saveState(state) {
  const target = state || cachedState;
  if (!target) return false;
  cachedState = target;
  try {
    writeFileSync({
      path: SAVE_PATH,
      data: JSON.stringify(target),
      options: { encoding: 'utf8' },
    });
    return true;
  } catch (e) {
    return false;
  }
}

export function resetState(nowMs) {
  const fresh = createInitialState(typeof nowMs === 'number' ? nowMs : Date.now());
  cachedState = fresh;
  saveState(fresh);
  return fresh;
}
