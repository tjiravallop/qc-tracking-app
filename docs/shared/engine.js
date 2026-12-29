import {
  ALERT_COOLDOWN_MS,
  BACKGROUNDS,
  CARE_RULES,
  DECAY_PER_HOUR,
  DEFAULT_SETTINGS,
  FOODS,
  GARDEN_MAX,
  HATCH_BASE_STEPS,
  HATCH_DEX_REDUCTION,
  HATCH_MIN_STEPS,
  HATCH_PASSIVE_PER_SEC,
  HATCH_TAP_BOOST,
  HEALTH_REWARDS,
  MINIGAME_ENERGY_COST,
  PRESET_NAMES,
  SAVE_VERSION,
  STAGE,
  STAGE_DURATION_SEC,
} from './constants.js';
import { LINE_FORMS, getEffectiveGentle, getSpecies, resolveEvolutionTarget } from './species.js';

function clamp(v, min, max) {
  if (v < min) return min;
  if (v > max) return max;
  return v;
}

let tzOffsetOverrideMin = null;

export function setTimezoneOffsetMinutes(offsetMin) {
  if (typeof offsetMin === 'number' && Number.isFinite(offsetMin) && Math.abs(offsetMin) <= 840) {
    tzOffsetOverrideMin = Math.round(offsetMin);
  } else {
    tzOffsetOverrideMin = null;
  }
}

function getLocalDateParts(nowMs) {
  if (tzOffsetOverrideMin !== null) {
    const d = new Date(nowMs + tzOffsetOverrideMin * 60000);
    return {
      year: d.getUTCFullYear(),
      month: d.getUTCMonth() + 1,
      date: d.getUTCDate(),
      hours: d.getUTCHours(),
    };
  }
  const d = new Date(nowMs);
  return {
    year: d.getFullYear(),
    month: d.getMonth() + 1,
    date: d.getDate(),
    hours: d.getHours(),
  };
}

export function formatDateKey(nowMs) {
  const p = getLocalDateParts(nowMs);
  const m = String(p.month).padStart(2, '0');
  const day = String(p.date).padStart(2, '0');
  return `${p.year}-${m}-${day}`;
}

export function sanitizeName(name) {
  const raw = String(name || '')
    .toUpperCase()
    .replace(/[^A-Z0-9 _-]/g, '')
    .trim();
  if (!raw) return 'PIKO';
  return raw.slice(0, 10);
}

export function randomPetName(excludeName) {
  const ex = String(excludeName || '').toUpperCase();
  const pool = PRESET_NAMES.filter((n) => n !== ex);
  const list = pool.length > 0 ? pool : PRESET_NAMES;
  const idx = Math.floor(Math.random() * list.length);
  return list[idx];
}

export function createInitialState(nowMs) {
  const t = typeof nowMs === 'number' ? nowMs : Date.now();
  return {
    version: SAVE_VERSION,
    lastUpdatedMs: t,
    coins: 80,
    inventory: {
      protein: 1,
      salad: 1,
      candy: 1,
      medicine: 1,
    },
    unlockedBgs: ['meadow'],
    activeBg: 'meadow',
    pet: null,
    garden: [],
    dex: {},
    settings: {
      sleepStartHour: DEFAULT_SETTINGS.sleepStartHour,
      sleepEndHour: DEFAULT_SETTINGS.sleepEndHour,
      haptics: DEFAULT_SETTINGS.haptics,
      alerts: DEFAULT_SETTINGS.alerts,
    },
    healthSync: {
      dateKey: formatDateKey(t),
      lastSteps: 0,
      lastCalories: 0,
      stepCarry: 0,
      calCarry: 0,
      lastSleepBonusDate: '',
      todaySteps: 0,
      todayCalories: 0,
      lastSleepScore: 0,
      lastSleepMin: 0,
    },
    alertState: {
      lastSentMs: 0,
      lastKind: '',
    },
  };
}

export function migrateState(raw, nowMs) {
  const t = typeof nowMs === 'number' ? nowMs : Date.now();
  const base = createInitialState(t);
  if (!raw || typeof raw !== 'object') return base;
  const out = Object.assign({}, base, raw);
  out.inventory = Object.assign({}, base.inventory, raw.inventory || {});
  out.settings = Object.assign({}, base.settings, raw.settings || {});
  out.healthSync = Object.assign({}, base.healthSync, raw.healthSync || {});
  out.alertState = Object.assign({}, base.alertState, raw.alertState || {});
  if (!Array.isArray(out.unlockedBgs) || out.unlockedBgs.length === 0) {
    out.unlockedBgs = ['meadow'];
  }
  if (out.unlockedBgs.indexOf(out.activeBg) === -1) {
    out.activeBg = 'meadow';
  }
  if (!Array.isArray(out.garden)) out.garden = [];
  if (!out.dex || typeof out.dex !== 'object') out.dex = {};
  if (out.pet && typeof out.pet === 'object') {
    if (!Array.isArray(out.pet.candyTimesSec)) out.pet.candyTimesSec = [];
    if (typeof out.pet.candiesEaten !== 'number') out.pet.candiesEaten = 0;
  }
  return out;
}

export function getDexBonuses(state) {
  const dex = (state && state.dex) || {};
  const keys = Object.keys(dex);
  let discoveredCount = 0;
  let auraCount = 0;
  for (let i = 0; i < keys.length; i += 1) {
    const entry = dex[keys[i]];
    if (entry && entry.discovered) {
      discoveredCount += 1;
      if (entry.aura) auraCount += 1;
    }
  }
  const coinMultiplier = 1 + discoveredCount * 0.05 + auraCount * 0.05;
  const hatchTarget = Math.max(
    HATCH_MIN_STEPS,
    HATCH_BASE_STEPS - discoveredCount * HATCH_DEX_REDUCTION
  );
  return {
    discoveredCount,
    auraCount,
    coinMultiplier,
    coinBonusPct: Math.round((coinMultiplier - 1) * 100),
    hatchTarget,
  };
}

export function createPet(line, customName, nowMs, state) {
  const t = typeof nowMs === 'number' ? nowMs : Date.now();
  const safeLine = LINE_FORMS[line] ? line : 'monster';
  const bonuses = getDexBonuses(state);
  const eggId = LINE_FORMS[safeLine].egg;
  return {
    id: `pet_${t}_${Math.floor(Math.random() * 9999)}`,
    name: sanitizeName(customName || randomPetName()),
    line: safeLine,
    speciesId: eggId,
    stage: STAGE.EGG,
    hasAura: false,
    bornAtMs: t,
    stageStartedAtMs: t,
    stageElapsedSec: 0,
    hatchProgress: 0,
    hatchTarget: bonuses.hatchTarget,
    hunger: 85,
    happiness: 85,
    energy: 95,
    hygiene: 95,
    health: 100,
    bond: 15,
    poops: 0,
    poopTimerSec: 0,
    isSick: false,
    sickReason: '',
    isRunaway: false,
    runawayStepsWalked: 0,
    runawayStartedAtMs: 0,
    unattendedAwakeSec: 0,
    hungryZeroSec: 0,
    dirtySec: 0,
    sickUntreatedSec: 0,
    careMistakes: 0,
    mistakeCooldownSec: 0,
    fitness: 0,
    gentle: 0,
    secret: 0,
    candyTimesSec: [],
    candiesEaten: 0,
    minigamesWon: 0,
    goodSleeps: 0,
    stepsSinceBorn: 0,
    caloriesSinceBorn: 0,
    trainSessions: 0,
    readyToEvolve: false,
    readyToAscend: false,
    lastPetAtMs: 0,
    lastWarmAtMs: 0,
  };
}

export function isSleepTime(nowMs, settings) {
  const s = settings || DEFAULT_SETTINGS;
  const start = ((Math.floor(s.sleepStartHour) % 24) + 24) % 24;
  const end = ((Math.floor(s.sleepEndHour) % 24) + 24) % 24;
  if (start === end) return false;
  const hour = getLocalDateParts(nowMs).hours;
  if (start > end) {
    return hour >= start || hour < end;
  }
  return hour >= start && hour < end;
}

export function getGrowthProgress(pet) {
  if (!pet) return 0;
  if (pet.stage === STAGE.EGG) {
    return clamp(pet.hatchProgress / Math.max(1, pet.hatchTarget), 0, 1);
  }
  if (pet.stage === STAGE.ADULT) {
    return pet.hasAura ? 1 : clamp(pet.bond / 100, 0, 1);
  }
  const target = STAGE_DURATION_SEC[pet.stage] || 3600;
  return clamp(pet.stageElapsedSec / target, 0, 1);
}

export function getGrowthRate(pet) {
  if (!pet || pet.stage === STAGE.EGG || pet.stage === STAGE.ADULT) return 1;
  if (pet.isSick || pet.isRunaway) return 0;
  let rate = 1;
  const wellCared =
    pet.hunger >= 60 && pet.happiness >= 60 && pet.poops === 0 && pet.health >= 70;
  if (wellCared) rate += 0.15;
  if (pet.stepsSinceBorn >= 500 || pet.fitness >= 10) rate += 0.1;
  return Math.min(1.25, rate);
}

function recordDexEntry(state, speciesId, hasAura) {
  if (!state || !speciesId) return false;
  const sp = getSpecies(speciesId);
  if (sp.stage === STAGE.EGG) return false;
  const prev = state.dex[speciesId];
  const isNew = !prev || !prev.discovered;
  state.dex[speciesId] = {
    discovered: true,
    aura: Boolean((prev && prev.aura) || hasAura),
    firstSeenMs: (prev && prev.firstSeenMs) || state.lastUpdatedMs || Date.now(),
  };
  return isNew;
}

export function simulateToNow(state, nowMs) {
  if (!state) return state;
  const t = typeof nowMs === 'number' ? nowMs : Date.now();
  const prevMs = typeof state.lastUpdatedMs === 'number' ? state.lastUpdatedMs : t;
  const pet = state.pet;
  if (!pet) {
    state.lastUpdatedMs = t;
    return state;
  }
  if (t < prevMs) {
    state.lastUpdatedMs = t;
    refreshEvolutionFlags(pet);
    return state;
  }

  const rawElapsedSec = Math.floor((t - prevMs) / 1000);
  if (rawElapsedSec <= 0) {
    // Preserve sub-second remainder in state.lastUpdatedMs so <1000ms tick loops still advance time
    refreshEvolutionFlags(pet);
    return state;
  }
  const capped = rawElapsedSec > CARE_RULES.maxSimElapsedSec;
  const elapsedSec = capped ? CARE_RULES.maxSimElapsedSec : rawElapsedSec;
  state.lastUpdatedMs = capped ? t : prevMs + elapsedSec * 1000;

  let cursorMs = prevMs;
  let remaining = elapsedSec;
  while (remaining > 0) {
    const dt = Math.min(remaining, CARE_RULES.simSliceSec);
    cursorMs += dt * 1000;
    const hours = dt / 3600;

    if (pet.stage === STAGE.EGG) {
      pet.hatchProgress = Math.min(
        pet.hatchTarget,
        pet.hatchProgress + dt * HATCH_PASSIVE_PER_SEC
      );
      if (pet.hatchProgress >= pet.hatchTarget) {
        pet.readyToEvolve = true;
      }
      remaining -= dt;
      continue;
    }

    if (pet.isRunaway) {
      remaining -= dt;
      continue;
    }

    const sleeping = isSleepTime(cursorMs, state.settings);

    if (sleeping) {
      pet.energy = clamp(
        pet.energy + DECAY_PER_HOUR.sleepEnergyRecoverPerHour * hours,
        0,
        100
      );
      if (!pet.isSick && pet.hunger > 15) {
        pet.health = clamp(
          pet.health + DECAY_PER_HOUR.sleepHealthRecoverPerHour * hours,
          0,
          100
        );
      }
    } else {
      pet.hunger = clamp(pet.hunger - DECAY_PER_HOUR.hunger * hours, 0, 100);
      pet.happiness = clamp(pet.happiness - DECAY_PER_HOUR.happiness * hours, 0, 100);
      pet.energy = clamp(pet.energy - DECAY_PER_HOUR.energy * hours, 0, 100);

      const poopPenalty = pet.poops * DECAY_PER_HOUR.poopHygienePenalty;
      pet.hygiene = clamp(
        pet.hygiene - (DECAY_PER_HOUR.hygiene + poopPenalty) * hours,
        0,
        100
      );

      pet.poopTimerSec += dt;
      while (pet.poopTimerSec >= DECAY_PER_HOUR.poopIntervalSec) {
        pet.poopTimerSec -= DECAY_PER_HOUR.poopIntervalSec;
        if (pet.poops < DECAY_PER_HOUR.maxPoops) {
          pet.poops += 1;
        }
      }

      // Health drops during neglect
      let healthDrop = 0;
      if (pet.hunger <= 0) healthDrop += DECAY_PER_HOUR.unhealthyHealthDropPerHour * 0.65;
      if (pet.hygiene <= 15 || pet.poops >= 3) {
        healthDrop += DECAY_PER_HOUR.unhealthyHealthDropPerHour * 0.45;
      }
      if (pet.isSick) {
        healthDrop += DECAY_PER_HOUR.unhealthyHealthDropPerHour * 0.3;
      }
      if (healthDrop > 0) {
        pet.health = clamp(pet.health - healthDrop * hours, 0, 100);
      } else if (pet.hunger >= 55 && pet.hygiene >= 55 && !pet.isSick) {
        pet.health = clamp(pet.health + 1.5 * hours, 0, 100);
      }

      if (pet.health <= CARE_RULES.sickHealthThreshold && !pet.isSick) {
        pet.isSick = true;
        pet.sickReason = 'health';
      }

      // Care mistake tracking
      if (pet.mistakeCooldownSec > 0) {
        pet.mistakeCooldownSec = Math.max(0, pet.mistakeCooldownSec - dt);
      }
      if (pet.hunger <= 0) pet.hungryZeroSec += dt;
      else pet.hungryZeroSec = 0;

      if (pet.poops >= 3) pet.dirtySec += dt;
      else pet.dirtySec = 0;

      if (pet.isSick) pet.sickUntreatedSec += dt;
      else pet.sickUntreatedSec = 0;

      if (pet.mistakeCooldownSec <= 0) {
        if (
          pet.hungryZeroSec >= CARE_RULES.mistakeThresholdSec ||
          pet.dirtySec >= CARE_RULES.mistakeThresholdSec ||
          pet.sickUntreatedSec >= CARE_RULES.sickMistakeThresholdSec
        ) {
          pet.careMistakes += 1;
          pet.mistakeCooldownSec = CARE_RULES.mistakeCooldownSec;
          pet.bond = clamp(pet.bond - 3, 0, 100);
        }
      }

      // Runaway tracking (awake unattended time)
      const neglected = pet.hunger <= 0 || pet.health <= 0 || pet.isSick;
      if (neglected) {
        pet.unattendedAwakeSec += dt;
      } else if (pet.unattendedAwakeSec > 0) {
        pet.unattendedAwakeSec = Math.max(0, pet.unattendedAwakeSec - dt * 2);
      }
      if (
        pet.unattendedAwakeSec >= CARE_RULES.runawayAwakeHours * 3600 &&
        pet.health <= 0
      ) {
        pet.isRunaway = true;
        pet.runawayStepsWalked = 0;
        pet.runawayStartedAtMs = cursorMs;
        pet.readyToEvolve = false;
        remaining -= dt;
        continue;
      }
    }

    // Growth progresses during awake and asleep hours (paused only if sick/runaway)
    if (pet.stage !== STAGE.ADULT && !pet.isSick && !pet.isRunaway) {
      const rate = getGrowthRate(pet);
      pet.stageElapsedSec += dt * rate;
    }

    remaining -= dt;
  }

  // Prune expired candy timestamps
  const cutoffSec = Math.floor(t / 1000) - CARE_RULES.candyWindowSec;
  pet.candyTimesSec = (pet.candyTimesSec || []).filter((ts) => ts >= cutoffSec);

  refreshEvolutionFlags(pet);
  return state;
}

export function refreshEvolutionFlags(pet) {
  if (!pet) return;
  if (pet.isRunaway) {
    pet.readyToEvolve = false;
    pet.readyToAscend = false;
    return;
  }
  if (pet.stage === STAGE.EGG) {
    pet.readyToEvolve = pet.hatchProgress >= pet.hatchTarget;
    pet.readyToAscend = false;
  } else if (pet.stage === STAGE.ADULT) {
    pet.readyToEvolve = false;
    pet.readyToAscend = !pet.hasAura && pet.bond >= 100;
  } else {
    const req = STAGE_DURATION_SEC[pet.stage] || 3600;
    pet.readyToEvolve = pet.stageElapsedSec >= req && !pet.isSick;
    pet.readyToAscend = false;
  }
}

export function syncHealthData(state, sample, nowMs) {
  const t = typeof nowMs === 'number' ? nowMs : Date.now();
  const s = sample || {};
  const steps = Math.max(0, Math.floor(Number(s.steps) || 0));
  const calories = Math.max(0, Math.floor(Number(s.calories) || 0));
  const sleepMinutes = Math.max(0, Math.floor(Number(s.sleepMinutes) || 0));
  const sleepScore = Math.max(0, Math.floor(Number(s.sleepScore) || 0));

  const hs = state.healthSync;
  const dateKey = formatDateKey(t);
  let deltaSteps = 0;
  let deltaCal = 0;

  if (hs.dateKey !== dateKey) {
    hs.dateKey = dateKey;
    hs.lastSteps = 0;
    hs.lastCalories = 0;
    deltaSteps = steps;
    deltaCal = calories;
  } else {
    deltaSteps = steps >= hs.lastSteps ? steps - hs.lastSteps : steps;
    deltaCal = calories >= hs.lastCalories ? calories - hs.lastCalories : calories;
  }

  hs.lastSteps = steps;
  hs.lastCalories = calories;
  hs.todaySteps = steps;
  hs.todayCalories = calories;

  const bonuses = getDexBonuses(state);
  const summary = {
    deltaSteps,
    deltaCal,
    coinsEarned: 0,
    fitnessEarned: 0,
    gentleEarned: 0,
    sleepBonusType: '',
    rescued: false,
    hatchedReady: false,
  };

  const pet = state.pet;

  // Steps reward chunks
  if (deltaSteps > 0) {
    if (pet && pet.stage === STAGE.EGG) {
      pet.hatchProgress = Math.min(pet.hatchTarget, pet.hatchProgress + deltaSteps);
      if (pet.hatchProgress >= pet.hatchTarget) summary.hatchedReady = true;
    }
    if (pet && pet.isRunaway) {
      pet.runawayStepsWalked = Math.min(
        CARE_RULES.runawayRescueSteps,
        pet.runawayStepsWalked + deltaSteps
      );
      if (pet.runawayStepsWalked >= CARE_RULES.runawayRescueSteps) {
        bringPetBack(pet);
        summary.rescued = true;
      }
    } else if (pet) {
      pet.stepsSinceBorn += deltaSteps;
    }

    hs.stepCarry += deltaSteps;
    const chunks = Math.floor(hs.stepCarry / HEALTH_REWARDS.stepsPerChunk);
    if (chunks > 0) {
      hs.stepCarry -= chunks * HEALTH_REWARDS.stepsPerChunk;
      const coins = Math.round(chunks * HEALTH_REWARDS.stepCoins * bonuses.coinMultiplier);
      state.coins += coins;
      summary.coinsEarned += coins;
      if (pet && pet.stage !== STAGE.EGG && !pet.isRunaway) {
        pet.fitness += chunks * HEALTH_REWARDS.stepFitness;
        pet.bond = clamp(pet.bond + chunks * HEALTH_REWARDS.stepBond, 0, 100);
        summary.fitnessEarned += chunks * HEALTH_REWARDS.stepFitness;
      }
    }
  }

  // Calories reward chunks
  if (deltaCal > 0) {
    if (pet && !pet.isRunaway && pet.stage !== STAGE.EGG) {
      pet.caloriesSinceBorn += deltaCal;
    }
    hs.calCarry += deltaCal;
    const calChunks = Math.floor(hs.calCarry / HEALTH_REWARDS.calPerChunk);
    if (calChunks > 0) {
      hs.calCarry -= calChunks * HEALTH_REWARDS.calPerChunk;
      const coins = Math.round(calChunks * HEALTH_REWARDS.calCoins * bonuses.coinMultiplier);
      state.coins += coins;
      summary.coinsEarned += coins;
      if (pet && pet.stage !== STAGE.EGG && !pet.isRunaway) {
        pet.fitness += calChunks * HEALTH_REWARDS.calFitness;
        summary.fitnessEarned += calChunks * HEALTH_REWARDS.calFitness;
      }
    }
  }

  // Daily sleep bonus (never penalizes short sleep)
  if ((sleepMinutes > 0 || sleepScore > 0) && hs.lastSleepBonusDate !== dateKey) {
    hs.lastSleepBonusDate = dateKey;
    hs.lastSleepMin = sleepMinutes;
    hs.lastSleepScore = sleepScore;
    const isGreat =
      sleepMinutes >= HEALTH_REWARDS.goodSleepMin ||
      sleepScore >= HEALTH_REWARDS.goodSleepScore;
    if (isGreat) {
      const coins = Math.round(HEALTH_REWARDS.goodSleepCoins * bonuses.coinMultiplier);
      state.coins += coins;
      summary.coinsEarned += coins;
      summary.gentleEarned += HEALTH_REWARDS.goodSleepGentle;
      summary.sleepBonusType = 'GREAT';
      if (pet && pet.stage !== STAGE.EGG && !pet.isRunaway) {
        pet.energy = 100;
        pet.gentle += HEALTH_REWARDS.goodSleepGentle;
        pet.bond = clamp(pet.bond + HEALTH_REWARDS.goodSleepBond, 0, 100);
        pet.goodSleeps += 1;
      }
    } else {
      const coins = Math.round(HEALTH_REWARDS.normalSleepCoins * bonuses.coinMultiplier);
      state.coins += coins;
      summary.coinsEarned += coins;
      summary.gentleEarned += HEALTH_REWARDS.normalSleepGentle;
      summary.sleepBonusType = 'GOOD';
      if (pet && pet.stage !== STAGE.EGG && !pet.isRunaway) {
        pet.energy = clamp(pet.energy + HEALTH_REWARDS.normalSleepEnergy, 0, 100);
        pet.gentle += HEALTH_REWARDS.normalSleepGentle;
        pet.bond = clamp(pet.bond + HEALTH_REWARDS.normalSleepBond, 0, 100);
      }
    }
  }

  if (pet) refreshEvolutionFlags(pet);
  return summary;
}

function bringPetBack(pet) {
  pet.isRunaway = false;
  pet.runawayStepsWalked = 0;
  pet.unattendedAwakeSec = 0;
  pet.hungryZeroSec = 0;
  pet.dirtySec = 0;
  pet.sickUntreatedSec = 0;
  pet.hunger = Math.max(pet.hunger, 45);
  pet.happiness = Math.max(pet.happiness, 55);
  pet.energy = Math.max(pet.energy, 60);
  pet.health = Math.max(pet.health, 60);
  pet.bond = clamp(pet.bond - 10, 0, 100);
  pet.isSick = false;
  pet.sickReason = '';
}

export function warmEgg(state, nowMs) {
  const t = typeof nowMs === 'number' ? nowMs : Date.now();
  const pet = state.pet;
  if (!pet || pet.stage !== STAGE.EGG) return { ok: false, message: 'NOT AN EGG' };
  if (t - pet.lastWarmAtMs < CARE_RULES.warmCooldownMs) {
    return { ok: false, message: 'WARMING...' };
  }
  pet.lastWarmAtMs = t;
  pet.hatchProgress = Math.min(pet.hatchTarget, pet.hatchProgress + HATCH_TAP_BOOST);
  refreshEvolutionFlags(pet);
  return {
    ok: true,
    pose: 'warm',
    message: pet.readyToEvolve
      ? 'READY TO HATCH!'
      : `+${HATCH_TAP_BOOST} WARM (${Math.floor(pet.hatchProgress)}/${pet.hatchTarget})`,
  };
}

export function petCreature(state, nowMs) {
  const t = typeof nowMs === 'number' ? nowMs : Date.now();
  const pet = state.pet;
  if (!pet) return { ok: false, message: 'NO PET' };
  if (pet.stage === STAGE.EGG) return warmEgg(state, t);
  if (pet.isRunaway) return { ok: false, message: 'WALK 500 STEPS!' };
  if (t - pet.lastPetAtMs < CARE_RULES.petCooldownMs) {
    return { ok: true, pose: 'happy', message: `${pet.name} SMILES!` };
  }
  pet.lastPetAtMs = t;
  pet.happiness = clamp(pet.happiness + 8, 0, 100);
  pet.bond = clamp(pet.bond + 3, 0, 100);
  pet.gentle += 2;
  pet.unattendedAwakeSec = Math.max(0, pet.unattendedAwakeSec - 3600);
  refreshEvolutionFlags(pet);
  return { ok: true, pose: 'happy', message: '+HAPPY +BOND!' };
}

export function feedPet(state, foodId, nowMs) {
  const t = typeof nowMs === 'number' ? nowMs : Date.now();
  const pet = state.pet;
  if (!pet) return { ok: false, message: 'NO PET' };
  if (pet.stage === STAGE.EGG) return { ok: false, message: 'HATCH FIRST!' };
  if (pet.isRunaway) return { ok: false, message: 'USE TREAT TO CALL' };

  const food = FOODS[foodId];
  if (!food) return { ok: false, message: 'UNKNOWN ITEM' };

  if (food.cure && !pet.isSick && pet.health >= 95) {
    return { ok: false, message: 'ALREADY HEALTHY!' };
  }

  if (!food.free) {
    const qty = state.inventory[foodId] || 0;
    if (qty <= 0) return { ok: false, message: `NO ${food.shortName}!`, needShop: true };
    state.inventory[foodId] = qty - 1;
  }

  if (food.cure) {
    pet.isSick = false;
    pet.sickReason = '';
    pet.sickUntreatedSec = 0;
    pet.unattendedAwakeSec = 0;
    pet.health = clamp(pet.health + food.health, 0, 100);
    pet.gentle += food.gentle || 0;
    pet.bond = clamp(pet.bond + (food.bond || 0), 0, 100);
    refreshEvolutionFlags(pet);
    return { ok: true, pose: 'happy', cured: true, message: 'ALL BETTER!' };
  }

  pet.hunger = clamp(pet.hunger + food.hunger, 0, 100);
  pet.happiness = clamp(pet.happiness + food.happiness, 0, 100);
  pet.energy = clamp(pet.energy + food.energy, 0, 100);
  pet.health = clamp(pet.health + food.health, 0, 100);
  pet.bond = clamp(pet.bond + food.bond, 0, 100);
  pet.fitness += food.fitness;
  pet.gentle += food.gentle;
  pet.secret += food.secret;
  pet.hungryZeroSec = 0;
  pet.unattendedAwakeSec = Math.max(0, pet.unattendedAwakeSec - 4 * 3600);

  let gotTummyAche = false;
  if (food.isCandy) {
    pet.candiesEaten = (pet.candiesEaten || 0) + 1;
    const nowSec = Math.floor(t / 1000);
    const cutoffSec = nowSec - CARE_RULES.candyWindowSec;
    const recent = (pet.candyTimesSec || []).filter((ts) => ts >= cutoffSec);
    recent.push(nowSec);
    pet.candyTimesSec = recent;
    if (recent.length >= CARE_RULES.candySickCount) {
      pet.isSick = true;
      pet.sickReason = 'tummy';
      pet.health = clamp(pet.health - 25, 10, 100);
      gotTummyAche = true;
    }
  }

  refreshEvolutionFlags(pet);
  return {
    ok: true,
    pose: gotTummyAche ? 'sick' : 'eat',
    gotTummyAche,
    message: gotTummyAche ? 'TUMMY ACHE! USE MED' : `YUM! +${food.shortName}`,
  };
}

export function cleanPet(state) {
  const pet = state.pet;
  if (!pet) return { ok: false, message: 'NO PET' };
  if (pet.stage === STAGE.EGG) return { ok: false, message: 'EGG IS CLEAN' };
  if (pet.isRunaway) return { ok: false, message: 'PET IS AWAY' };

  const hadPoop = pet.poops;
  pet.poops = 0;
  pet.poopTimerSec = 0;
  pet.dirtySec = 0;
  pet.hygiene = 100;
  pet.happiness = clamp(pet.happiness + (hadPoop > 0 ? 12 : 6), 0, 100);
  pet.bond = clamp(pet.bond + (hadPoop > 0 ? 3 : 1), 0, 100);
  pet.gentle += hadPoop > 0 ? 4 : 2;
  pet.unattendedAwakeSec = Math.max(0, pet.unattendedAwakeSec - 2 * 3600);
  refreshEvolutionFlags(pet);
  return {
    ok: true,
    pose: 'happy',
    cleanedPoops: hadPoop,
    message: hadPoop > 0 ? `CLEANED x${hadPoop}!` : 'SPARKLY CLEAN!',
  };
}

export function rescueWithTreat(state) {
  const pet = state.pet;
  if (!pet || !pet.isRunaway) return { ok: false, message: 'PET IS HOME' };
  if (state.coins < CARE_RULES.runawayTreatCost) {
    return { ok: false, message: `NEED ${CARE_RULES.runawayTreatCost}C` };
  }
  state.coins -= CARE_RULES.runawayTreatCost;
  bringPetBack(pet);
  refreshEvolutionFlags(pet);
  return { ok: true, pose: 'happy', rescued: true, message: `${pet.name} IS BACK!` };
}

export function applyMinigameResult(state, gameId, result) {
  const pet = state.pet;
  if (!pet) return { ok: false, message: 'NO PET' };
  if (pet.stage === STAGE.EGG) return { ok: false, message: 'HATCH FIRST!' };
  if (pet.isRunaway) return { ok: false, message: 'PET IS AWAY' };
  if (pet.energy < MINIGAME_ENERGY_COST) {
    return { ok: false, message: 'LOW ENERGY!' };
  }

  const res = result || {};
  const won = Boolean(res.won);
  const score = Math.max(0, Math.floor(Number(res.score) || 0));
  const bonuses = getDexBonuses(state);

  pet.energy = clamp(pet.energy - MINIGAME_ENERGY_COST, 0, 100);

  let baseCoins = 10 + Math.min(25, score * 2);
  let happinessGain = won ? 18 : 10;
  let bondGain = won ? 6 : 3;
  let fitGain = 0;
  let gentleGain = 0;
  let secretGain = 0;

  if (gameId === 'catch') {
    fitGain = won ? 8 : 4;
    secretGain = won ? 4 : 2;
  } else if (gameId === 'rps') {
    gentleGain = won ? 7 : 3;
    secretGain = won ? 6 : 2;
  } else if (gameId === 'train') {
    fitGain = won ? 12 : 6;
    pet.trainSessions += 1;
    baseCoins = 12 + Math.min(28, score * 4);
  }

  const coins = Math.round(baseCoins * bonuses.coinMultiplier);
  state.coins += coins;
  pet.happiness = clamp(pet.happiness + happinessGain, 0, 100);
  pet.bond = clamp(pet.bond + bondGain, 0, 100);
  pet.fitness += fitGain;
  pet.gentle += gentleGain;
  pet.secret += secretGain;
  if (won) pet.minigamesWon += 1;
  pet.unattendedAwakeSec = Math.max(0, pet.unattendedAwakeSec - 2 * 3600);

  refreshEvolutionFlags(pet);
  return {
    ok: true,
    pose: won ? 'happy' : 'train',
    coins,
    fitGain,
    gentleGain,
    secretGain,
    bondGain,
    message: `+${coins}C +${bondGain} BOND`,
  };
}

export function canEvolve(state) {
  const pet = state && state.pet;
  if (!pet || pet.isRunaway) return false;
  refreshEvolutionFlags(pet);
  return pet.readyToEvolve;
}

export function triggerEvolution(state, nowMs) {
  const t = typeof nowMs === 'number' ? nowMs : Date.now();
  const pet = state && state.pet;
  if (!pet) return { ok: false, message: 'NO PET' };
  refreshEvolutionFlags(pet);
  if (!pet.readyToEvolve) return { ok: false, message: 'NOT READY' };

  const targetId = resolveEvolutionTarget(pet);
  if (!targetId) return { ok: false, message: 'MAX STAGE' };

  const prevSpecies = getSpecies(pet.speciesId);
  const nextSpecies = getSpecies(targetId);

  pet.speciesId = nextSpecies.id;
  pet.stage = nextSpecies.stage;
  pet.stageStartedAtMs = t;
  pet.stageElapsedSec = 0;
  pet.readyToEvolve = false;
  pet.isSick = false;
  pet.sickReason = '';
  pet.health = 100;
  pet.energy = 100;
  if (prevSpecies.stage === STAGE.EGG) {
    pet.hunger = 90;
    pet.happiness = 90;
  }

  const isNewDex = recordDexEntry(state, nextSpecies.id, false);
  refreshEvolutionFlags(pet);
  return {
    ok: true,
    prevSpecies,
    nextSpecies,
    isNewDex,
    message: `EVOLVED TO ${nextSpecies.name}!`,
  };
}

export function canAscendAura(state) {
  const pet = state && state.pet;
  if (!pet || pet.isRunaway) return false;
  refreshEvolutionFlags(pet);
  return pet.readyToAscend;
}

export function triggerAuraAscension(state) {
  const pet = state && state.pet;
  if (!pet) return { ok: false, message: 'NO PET' };
  refreshEvolutionFlags(pet);
  if (!pet.readyToAscend) return { ok: false, message: 'NEED BOND 100%' };

  pet.hasAura = true;
  pet.readyToAscend = false;
  const sp = getSpecies(pet.speciesId);
  const prev = state.dex[sp.id];
  const isNewAura = !prev || !prev.aura;
  recordDexEntry(state, sp.id, true);
  return {
    ok: true,
    species: sp,
    isNewAura,
    message: `${sp.auraName || 'AURA'} UNLOCKED!`,
  };
}

export function getEvolutionTendency(pet) {
  if (!pet || pet.stage === STAGE.EGG) {
    return { key: 'EGG', label: 'INCUBATING', color: 0x94a3b8 };
  }
  if (pet.stage === STAGE.ADULT) {
    if (pet.hasAura) return { key: 'AURA', label: 'AURA MAX ★', color: 0xfacc15 };
    return {
      key: 'BOND',
      label: `AURA ${Math.floor(pet.bond)}%`,
      color: 0xfbbf24,
    };
  }
  const effGentle = getEffectiveGentle(pet);
  const forms = LINE_FORMS[pet.line] || LINE_FORMS.monster;
  // Hint secret tendency when close or leading
  const monsterClose = pet.line === 'monster' && (pet.candiesEaten || 0) >= 1 && pet.secret >= 18;
  const petClose = pet.line === 'pet' && pet.bond >= 70 && pet.goodSleeps >= 1 && (pet.careMistakes || 0) <= 1;
  const dinoClose =
    pet.line === 'dino' && pet.stepsSinceBorn >= 2500 && pet.caloriesSinceBorn >= 150;
  if (
    pet.stage === STAGE.TEEN &&
    (monsterClose || petClose || dinoClose || pet.secret > Math.max(pet.fitness, effGentle))
  ) {
    return { key: 'SECRET', label: 'MYSTIC ?', color: 0xc084fc };
  }
  if (pet.stage === STAGE.TEEN) {
    if (pet.speciesId === forms.activeTeen) {
      return effGentle >= pet.fitness + 15
        ? { key: 'GENTLE', label: 'GENTLE', color: 0x38bdf8 }
        : { key: 'FITNESS', label: 'FITNESS', color: 0xf97316 };
    }
    if (pet.speciesId === forms.calmTeen) {
      return pet.fitness >= effGentle + 15
        ? { key: 'FITNESS', label: 'FITNESS', color: 0xf97316 }
        : { key: 'GENTLE', label: 'GENTLE', color: 0x38bdf8 };
    }
  }
  if (pet.fitness >= effGentle) {
    return { key: 'FITNESS', label: 'FITNESS', color: 0xf97316 };
  }
  return { key: 'GENTLE', label: 'GENTLE', color: 0x38bdf8 };
}

export function getCurrentPose(state, nowMs, overridePose) {
  const pet = state && state.pet;
  if (!pet) return 'idle0';
  if (pet.isRunaway) return 'runaway';
  if (overridePose) return overridePose;
  if (pet.stage === STAGE.EGG) {
    return Math.floor(nowMs / 650) % 2 === 0 ? 'idle0' : 'idle1';
  }
  if (pet.isSick || pet.health <= 40 || pet.happiness <= 20 || pet.hunger <= 15) {
    return 'sick';
  }
  if (isSleepTime(nowMs, state.settings)) {
    return 'sleep';
  }
  return Math.floor(nowMs / 650) % 2 === 0 ? 'idle0' : 'idle1';
}

export function buyShopItem(state, itemId) {
  const food = FOODS[itemId];
  if (!food || food.free) return { ok: false, message: 'INVALID ITEM' };
  if (state.coins < food.cost) return { ok: false, message: `NEED ${food.cost}C` };
  state.coins -= food.cost;
  state.inventory[itemId] = (state.inventory[itemId] || 0) + 1;
  return { ok: true, message: `BOUGHT ${food.shortName}!`, qty: state.inventory[itemId] };
}

export function buyOrEquipBackground(state, bgId) {
  const bg = BACKGROUNDS[bgId];
  if (!bg) return { ok: false, message: 'UNKNOWN THEME' };
  if (state.unlockedBgs.indexOf(bgId) !== -1) {
    state.activeBg = bgId;
    return { ok: true, equipped: true, message: `${bg.name} ON` };
  }
  if (state.coins < bg.cost) return { ok: false, message: `NEED ${bg.cost}C` };
  state.coins -= bg.cost;
  state.unlockedBgs.push(bgId);
  state.activeBg = bgId;
  return { ok: true, bought: true, equipped: true, message: `UNLOCKED ${bg.name}!` };
}

export function retirePetToGarden(state) {
  const pet = state && state.pet;
  if (!pet) return { ok: false, message: 'NO PET' };
  if (pet.stage !== STAGE.ADULT) return { ok: false, message: 'ADULT ONLY' };
  if (state.garden.length >= GARDEN_MAX) {
    return { ok: false, message: 'GARDEN FULL' };
  }
  const copy = JSON.parse(JSON.stringify(pet));
  copy.isSick = false;
  copy.isRunaway = false;
  copy.poops = 0;
  copy.hunger = 100;
  copy.happiness = 100;
  copy.energy = 100;
  copy.hygiene = 100;
  copy.health = 100;
  state.garden.push(copy);
  state.pet = null;
  return { ok: true, message: `${copy.name} IN GARDEN!` };
}

export function swapGardenPet(state, gardenIndex, nowMs) {
  const t = typeof nowMs === 'number' ? nowMs : Date.now();
  if (gardenIndex < 0 || gardenIndex >= state.garden.length) {
    return { ok: false, message: 'NOT FOUND' };
  }
  if (state.pet && state.pet.stage !== STAGE.ADULT) {
    return { ok: false, message: 'ADULT ONLY TO SWAP' };
  }
  const chosen = state.garden.splice(gardenIndex, 1)[0];
  if (state.pet && state.pet.stage === STAGE.ADULT) {
    const retired = JSON.parse(JSON.stringify(state.pet));
    retired.isSick = false;
    retired.isRunaway = false;
    retired.poops = 0;
    retired.hunger = 100;
    retired.happiness = 100;
    retired.energy = 100;
    retired.health = 100;
    state.garden.push(retired);
  }
  chosen.hunger = Math.max(chosen.hunger, 85);
  chosen.happiness = Math.max(chosen.happiness, 85);
  chosen.energy = Math.max(chosen.energy, 85);
  chosen.health = 100;
  chosen.isSick = false;
  chosen.isRunaway = false;
  chosen.poops = 0;
  chosen.unattendedAwakeSec = 0;
  state.pet = chosen;
  state.lastUpdatedMs = t;
  refreshEvolutionFlags(chosen);
  return { ok: true, message: `${chosen.name} IS BACK!` };
}

export function visitGardenPet(state, gardenIndex) {
  if (gardenIndex < 0 || gardenIndex >= state.garden.length) {
    return { ok: false, message: 'NOT FOUND' };
  }
  const gp = state.garden[gardenIndex];
  const bonuses = getDexBonuses(state);
  const sp = getSpecies(gp.speciesId);
  return {
    ok: true,
    pet: gp,
    message: `${gp.name} (${sp.name}) HAPPY!`,
    bonusPct: bonuses.coinBonusPct,
  };
}

export function renamePet(state, newName) {
  const pet = state && state.pet;
  if (!pet) return { ok: false, message: 'NO PET' };
  pet.name = sanitizeName(newName);
  return { ok: true, name: pet.name, message: `NAME: ${pet.name}` };
}

export function evaluateBackgroundAlert(state, nowMs) {
  if (!state || !state.pet) return null;
  if (!state.settings || !state.settings.alerts) return null;
  const t = typeof nowMs === 'number' ? nowMs : Date.now();
  if (isSleepTime(t, state.settings)) return null;

  const lastSent = (state.alertState && state.alertState.lastSentMs) || 0;
  if (lastSent > 0 && t - lastSent < ALERT_COOLDOWN_MS) return null;

  const pet = state.pet;
  refreshEvolutionFlags(pet);
  const name = pet.name || 'PixelPal';

  if (pet.readyToEvolve) {
    return {
      kind: 'evolve',
      title: 'PixelPal Ready!',
      content: pet.stage === STAGE.EGG
        ? `${name} is ready to hatch!`
        : `${name} is ready to evolve!`,
    };
  }
  if (pet.readyToAscend) {
    return {
      kind: 'ascend',
      title: 'Aura Ready!',
      content: `${name} reached 100% Bond!`,
    };
  }
  if (pet.isRunaway) {
    return {
      kind: 'runaway',
      title: 'Come Back!',
      content: `${name} went away. Walk 500 steps!`,
    };
  }
  if (pet.stage === STAGE.EGG) return null;
  if (pet.isSick) {
    return {
      kind: 'sick',
      title: `${name} is sick!`,
      content: 'Open PixelPal to give medicine.',
    };
  }
  if (pet.hunger <= 25) {
    return {
      kind: 'hungry',
      title: `${name} is hungry!`,
      content: 'Time for a meal.',
    };
  }
  if (pet.poops >= 2) {
    return {
      kind: 'poop',
      title: 'Cleanup time!',
      content: `${name} left ${pet.poops} messes.`,
    };
  }
  return null;
}

export function getShortStatusLabel(state, nowMs) {
  const pet = state && state.pet;
  if (!pet) return 'NO PET';
  if (pet.isRunaway) return 'AWAY!';
  if (pet.readyToEvolve) return pet.stage === STAGE.EGG ? 'HATCH!' : 'EVOLVE!';
  if (pet.readyToAscend) return 'ASCEND!';
  if (pet.stage === STAGE.EGG) {
    return `${Math.floor(pet.hatchProgress)}/${pet.hatchTarget}`;
  }
  if (pet.isSick) return 'SICK!';
  if (isSleepTime(nowMs, state.settings)) return 'SLEEP';
  if (pet.hunger <= 25) return 'HUNGRY';
  if (pet.poops >= 2) return 'MESSY';
  if (pet.happiness >= 75) return 'HAPPY';
  return 'OK';
}
