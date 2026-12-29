import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CARE_RULES,
  STAGE,
  STAGE_DURATION_SEC,
} from '../shared/constants.js';
import {
  DEX_LIST,
  EGG_LINES,
  resolveEvolutionTarget,
} from '../shared/species.js';
import {
  applyMinigameResult,
  buyOrEquipBackground,
  buyShopItem,
  cleanPet,
  createInitialState,
  createPet,
  evaluateBackgroundAlert,
  feedPet,
  formatDateKey,
  getDexBonuses,
  isSleepTime,
  petCreature,
  rescueWithTreat,
  retirePetToGarden,
  setTimezoneOffsetMinutes,
  simulateToNow,
  swapGardenPet,
  syncHealthData,
  triggerAuraAscension,
  triggerEvolution,
  warmEgg,
} from '../shared/engine.js';

const NOON = new Date(2026, 5, 10, 12, 0, 0).getTime();
const NIGHT = new Date(2026, 5, 10, 23, 30, 0).getTime();

function makeHatched(line = 'monster', nowMs = NOON) {
  const st = createInitialState(nowMs);
  st.pet = createPet(line, 'TEST', nowMs, st);
  st.pet.hatchProgress = st.pet.hatchTarget;
  const ev = triggerEvolution(st, nowMs);
  assert.equal(ev.ok, true);
  return st;
}

test('roster has 3 egg lines and 21 discoverable hatched forms', () => {
  assert.equal(EGG_LINES.length, 3);
  assert.equal(DEX_LIST.length, 21);
});

test('egg warming and step syncing hatch eggs and unlock Dex bonuses', () => {
  const st = createInitialState(NOON);
  st.pet = createPet('dino', 'REX', NOON, st);
  assert.equal(st.pet.hatchTarget, 300);

  const w = warmEgg(st, NOON + 2000);
  assert.equal(w.ok, true);
  assert.equal(st.pet.hatchProgress, 25);

  const sync = syncHealthData(st, { steps: 300, calories: 0, sleepMinutes: 0, sleepScore: 0 }, NOON + 5000);
  assert.equal(sync.hatchedReady, true);
  assert.equal(st.pet.readyToEvolve, true);

  const ev = triggerEvolution(st, NOON + 6000);
  assert.equal(ev.ok, true);
  assert.equal(ev.nextSpecies.id, 'piprex');
  assert.equal(ev.isNewDex, true);

  const bonuses = getDexBonuses(st);
  assert.equal(bonuses.discoveredCount, 1);
  assert.equal(bonuses.coinBonusPct, 5);
  assert.equal(bonuses.hatchTarget, 290);
});

test('awake decay lowers stats and spawns poop, while sleep hours freeze hunger and restore energy', () => {
  const st = makeHatched('pet', NOON);
  st.pet.energy = 30;
  simulateToNow(st, NOON + 4 * 3600 * 1000);
  assert.ok(st.pet.hunger < 50);
  assert.ok(st.pet.poops >= 1);

  const nightSt = makeHatched('pet', NIGHT);
  nightSt.pet.hunger = 60;
  nightSt.pet.energy = 20;
  nightSt.pet.poops = 0;
  assert.equal(isSleepTime(NIGHT, nightSt.settings), true);
  simulateToNow(nightSt, NIGHT + 4 * 3600 * 1000);
  assert.equal(nightSt.pet.hunger, 60);
  assert.equal(nightSt.pet.poops, 0);
  assert.ok(nightSt.pet.energy > 60);
});

test('candy 3-in-4h triggers tummy ache and medicine cures it', () => {
  const st = makeHatched('monster', NOON);
  st.inventory.candy = 5;
  st.inventory.medicine = 2;

  const r1 = feedPet(st, 'candy', NOON + 1000);
  const r2 = feedPet(st, 'candy', NOON + 2000);
  const r3 = feedPet(st, 'candy', NOON + 3000);
  assert.equal(r1.gotTummyAche, false);
  assert.equal(r2.gotTummyAche, false);
  assert.equal(r3.gotTummyAche, true);
  assert.equal(st.pet.isSick, true);
  assert.equal(st.pet.sickReason, 'tummy');

  const cure = feedPet(st, 'medicine', NOON + 4000);
  assert.equal(cure.ok, true);
  assert.equal(cure.cured, true);
  assert.equal(st.pet.isSick, false);
});

test('severe neglect causes care mistakes and runaway, rescuable by 500 steps or treat', () => {
  const st = makeHatched('dino', NOON);
  st.pet.hunger = 0;
  st.pet.health = 10;
  st.pet.isSick = true;
  // Simulate 28 hours forward (includes sleep + >=18h awake neglect)
  simulateToNow(st, NOON + 36 * 3600 * 1000);
  assert.ok(st.pet.careMistakes >= 1);
  assert.equal(st.pet.isRunaway, true);

  // Partial steps do not rescue yet
  const s1 = syncHealthData(st, { steps: 300, calories: 0 }, NOON + 37 * 3600 * 1000);
  assert.equal(s1.rescued, false);
  assert.equal(st.pet.isRunaway, true);

  // Reaching 500 steps rescues automatically
  const s2 = syncHealthData(st, { steps: 500, calories: 0 }, NOON + 38 * 3600 * 1000);
  assert.equal(s2.rescued, true);
  assert.equal(st.pet.isRunaway, false);

  // Also test treat rescue
  st.pet.isRunaway = true;
  st.coins = CARE_RULES.runawayTreatCost;
  const tr = rescueWithTreat(st);
  assert.equal(tr.ok, true);
  assert.equal(st.pet.isRunaway, false);
  assert.equal(st.coins, 0);
});

test('health sync handles step/calorie chunks, daily sleep bonus, and midnight rollover', () => {
  const st = makeHatched('pet', NOON);
  const startCoins = st.coins;
  const out = syncHealthData(st, {
    steps: 1000,
    calories: 200,
    sleepMinutes: 480,
    sleepScore: 86,
  }, NOON + 1000);
  assert.equal(out.sleepBonusType, 'GREAT');
  assert.ok(out.coinsEarned >= 50 + 20 + 20);
  assert.equal(st.pet.energy, 100);
  assert.equal(st.pet.goodSleeps, 1);
  assert.ok(st.coins > startCoins);

  // Same-day duplicate sleep does not re-award
  const out2 = syncHealthData(st, {
    steps: 1000,
    calories: 200,
    sleepMinutes: 480,
    sleepScore: 86,
  }, NOON + 2000);
  assert.equal(out2.sleepBonusType, '');
  assert.equal(out2.coinsEarned, 0);

  // Next day resets counters cleanly (no negative delta)
  const tomorrow = NOON + 24 * 3600 * 1000;
  const out3 = syncHealthData(st, {
    steps: 500,
    calories: 0,
    sleepMinutes: 300,
    sleepScore: 60,
  }, tomorrow);
  assert.equal(out3.deltaSteps, 500);
  assert.equal(out3.sleepBonusType, 'GOOD');
});

test('all 9 adult evolution outcomes resolve accurately including unique secret rules', () => {
  // Monster: Fitness / Gentle / Secret
  {
    const p = createPet('monster', 'M', NOON, createInitialState(NOON));
    p.stage = STAGE.TEEN;
    p.fitness = 30;
    p.gentle = 10;
    assert.equal(resolveEvolutionTarget(p), 'pyroknight');

    p.gentle = 50;
    assert.equal(resolveEvolutionTarget(p), 'slimeking');

    // Missing candiesEaten blocks phantomim even with secret/wins
    p.secret = 24;
    p.minigamesWon = 3;
    p.candiesEaten = 1;
    assert.equal(resolveEvolutionTarget(p), 'slimeking');

    p.candiesEaten = 2;
    assert.equal(resolveEvolutionTarget(p), 'phantomim');
  }

  // Pet: Fitness / Gentle / Secret
  {
    const p = createPet('pet', 'P', NOON, createInitialState(NOON));
    p.stage = STAGE.TEEN;
    p.fitness = 25;
    p.gentle = 5;
    assert.equal(resolveEvolutionTarget(p), 'boltshiba');

    p.gentle = 40;
    assert.equal(resolveEvolutionTarget(p), 'cloudcat');

    // Moderate bond / 1 good sleep still gives cloudcat (not accidental moonfox)
    p.bond = 75;
    p.goodSleeps = 1;
    assert.equal(resolveEvolutionTarget(p), 'cloudcat');

    // Moonfox requires bond >= 85, goodSleeps >= 2, careMistakes <= 1
    p.bond = 88;
    p.goodSleeps = 2;
    p.careMistakes = 0;
    assert.equal(resolveEvolutionTarget(p), 'moonfox');

    p.careMistakes = 2;
    assert.equal(resolveEvolutionTarget(p), 'cloudcat');
  }

  // Dino: Fitness / Gentle / Secret
  {
    const p = createPet('dino', 'D', NOON, createInitialState(NOON));
    p.stage = STAGE.TEEN;
    p.fitness = 20;
    p.gentle = 5;
    assert.equal(resolveEvolutionTarget(p), 'mecharex');

    p.gentle = 30;
    assert.equal(resolveEvolutionTarget(p), 'florasaur');

    p.stepsSinceBorn = 5000;
    p.caloriesSinceBorn = 300;
    p.trainSessions = 2;
    assert.equal(resolveEvolutionTarget(p), 'astrodrake');
  }
});

test('careMistakes penalize Gentle score and Teen branch adds ±15 pivot bias', () => {
  const st = createInitialState(NOON);
  const p = createPet('monster', 'B', NOON, st);
  // Child -> Teen: gentle 20 - (2 * 5) = 10 <= fitness 12 -> sparkimp
  p.stage = STAGE.CHILD;
  p.fitness = 12;
  p.gentle = 20;
  p.careMistakes = 0;
  assert.equal(resolveEvolutionTarget(p), 'jellybo');
  p.careMistakes = 2;
  assert.equal(resolveEvolutionTarget(p), 'sparkimp');

  // Active Teen (sparkimp) stays Fitness Adult unless effGentle >= fitness + 15
  p.stage = STAGE.TEEN;
  p.speciesId = 'sparkimp';
  p.careMistakes = 0;
  p.fitness = 20;
  p.gentle = 34;
  assert.equal(resolveEvolutionTarget(p), 'pyroknight');
  p.gentle = 35;
  assert.equal(resolveEvolutionTarget(p), 'slimeking');

  // Calm Teen (jellybo) stays Gentle Adult unless fitness >= effGentle + 15
  p.speciesId = 'jellybo';
  p.gentle = 20;
  p.fitness = 34;
  assert.equal(resolveEvolutionTarget(p), 'slimeking');
  p.fitness = 35;
  assert.equal(resolveEvolutionTarget(p), 'pyroknight');
});

test('feedPet tracks candiesEaten for Phantomim and refuses medicine when already healthy', () => {
  const st = makeHatched('monster', NOON);
  st.inventory.medicine = 2;
  st.inventory.candy = 3;
  st.pet.isSick = false;
  st.pet.health = 100;

  const medRes = feedPet(st, 'medicine', NOON + 1000);
  assert.equal(medRes.ok, false);
  assert.equal(medRes.message, 'ALREADY HEALTHY!');
  assert.equal(st.inventory.medicine, 2);

  feedPet(st, 'candy', NOON + 2000);
  feedPet(st, 'candy', NOON + 3000);
  assert.equal(st.pet.candiesEaten, 2);
});

test('runaway rescue restores energy >= 60 and applies -10 bond penalty', () => {
  const st = makeHatched('pet', NOON);
  st.pet.isRunaway = true;
  st.pet.energy = 10;
  st.pet.bond = 50;
  st.coins = CARE_RULES.runawayTreatCost;

  const tr = rescueWithTreat(st);
  assert.equal(tr.ok, true);
  assert.equal(st.pet.energy, 60);
  assert.equal(st.pet.bond, 40);

  // Step rescue restores energy >= 60, applies -10 penalty, then awards +2 for the 500-step chunk
  st.pet.isRunaway = true;
  st.pet.energy = 5;
  st.pet.bond = 50;
  const s = syncHealthData(st, { steps: 500, calories: 0 }, NOON + 10000);
  assert.equal(s.rescued, true);
  assert.equal(st.pet.energy, 60);
  assert.equal(st.pet.bond, 42);

  // Treat rescue clamps bond at 0 when starting bond < 10
  st.pet.isRunaway = true;
  st.pet.bond = 4;
  st.coins = CARE_RULES.runawayTreatCost;
  assert.equal(rescueWithTreat(st).ok, true);
  assert.equal(st.pet.bond, 0);
});

test('swapGardenPet refuses to overwrite a non-adult active pet', () => {
  const st = makeHatched('pet', NOON);
  st.pet.stage = STAGE.ADULT;
  st.pet.speciesId = 'cloudcat';
  assert.equal(retirePetToGarden(st).ok, true);

  st.pet = createPet('dino', 'KID', NOON + 1000, st);
  const blocked = swapGardenPet(st, 0, NOON + 2000);
  assert.equal(blocked.ok, false);
  assert.equal(blocked.message, 'ADULT ONLY TO SWAP');
  assert.equal(st.pet.name, 'KID');
  assert.equal(st.garden.length, 1);
});

test('growth boost accelerates well-cared pet up to 25% and unlocks Aura Ascension at 100% bond', () => {
  const st = makeHatched('monster', NOON);
  st.pet.hunger = 95;
  st.pet.happiness = 95;
  st.pet.health = 100;
  st.pet.poops = 0;
  st.pet.stepsSinceBorn = 1000;

  // Baby duration is 6h; keeping pet fed/clean (no poop buildup) sustains 1.25x boost (5h * 1.25 = 6.25h >= 6h)
  simulateToNow(st, NOON + 2.5 * 3600 * 1000);
  st.pet.hunger = 95;
  st.pet.happiness = 95;
  cleanPet(st);
  simulateToNow(st, NOON + 5 * 3600 * 1000);
  assert.equal(st.pet.readyToEvolve, true);

  // Force through Child -> Teen -> Adult
  triggerEvolution(st, NOON + 5 * 3600 * 1000);
  assert.equal(st.pet.stage, STAGE.CHILD);
  st.pet.stageElapsedSec = STAGE_DURATION_SEC.child;
  st.pet.fitness = 20;
  st.pet.gentle = 5;
  triggerEvolution(st, NOON + 6 * 3600 * 1000);
  assert.equal(st.pet.speciesId, 'sparkimp');
  st.pet.stageElapsedSec = STAGE_DURATION_SEC.teen;
  triggerEvolution(st, NOON + 7 * 3600 * 1000);
  assert.equal(st.pet.speciesId, 'pyroknight');

  // Bond 100% unlocks Aura Ascension
  st.pet.bond = 100;
  simulateToNow(st, NOON + 7 * 3600 * 1000);
  assert.equal(st.pet.readyToAscend, true);
  const asc = triggerAuraAscension(st);
  assert.equal(asc.ok, true);
  assert.equal(st.pet.hasAura, true);
  assert.equal(st.dex.pyroknight.aura, true);
});

test('shop, garden retirement/swap, minigames, and background alert quiet hours work end to end', () => {
  const st = makeHatched('pet', NOON);
  st.coins = 300;
  assert.equal(buyShopItem(st, 'protein').ok, true);
  assert.equal(buyOrEquipBackground(st, 'room').ok, true);
  assert.equal(st.activeBg, 'room');

  const g = applyMinigameResult(st, 'train', { won: true, score: 4 });
  assert.equal(g.ok, true);
  assert.equal(st.pet.trainSessions, 1);

  assert.equal(cleanPet(st).ok, true);
  assert.equal(petCreature(st, NOON + 20000).ok, true);

  // Garden retire & swap
  st.pet.stage = STAGE.ADULT;
  st.pet.speciesId = 'cloudcat';
  assert.equal(retirePetToGarden(st).ok, true);
  assert.equal(st.pet, null);
  assert.equal(st.garden.length, 1);
  assert.equal(swapGardenPet(st, 0, NOON + 30000).ok, true);
  assert.equal(st.pet.speciesId, 'cloudcat');

  // Background alerts respect quiet hours and cooldown
  st.pet.hunger = 10;
  assert.equal(evaluateBackgroundAlert(st, NIGHT), null);
  const alert = evaluateBackgroundAlert(st, NOON + 40000);
  assert.equal(alert.kind, 'hungry');
  st.alertState.lastSentMs = NOON + 40000;
  assert.equal(evaluateBackgroundAlert(st, NOON + 60000), null);
});

test('sub-second 650ms tick loop preserves remainder and handles backwards clock safely', () => {
  const start = NOON;
  const st = createInitialState(start);
  st.pet = createPet('monster', 'TICK', start, st);

  for (let i = 1; i <= 20; i += 1) {
    simulateToNow(st, start + i * 650);
  }
  // 20 * 650ms = 13,000ms -> 13s elapsed -> 13 * (1/3) = 4.333...
  assert.ok(st.pet.hatchProgress >= 4, `expected >= 4, got ${st.pet.hatchProgress}`);
  assert.ok(st.pet.hatchProgress <= 4.5, `expected <= 4.5, got ${st.pet.hatchProgress}`);

  const beforeBack = st.pet.hatchProgress;
  simulateToNow(st, start - 5000);
  assert.equal(st.pet.hatchProgress, beforeBack);
  assert.equal(st.lastUpdatedMs, start - 5000);
});

test('timezone offset override governs sleep hours and local date rollover accurately', () => {
  const settings = { sleepStartHour: 22, sleepEndHour: 7 };
  try {
    // UTC+7 (Bangkok): 16:00 UTC is 23:00 local (sleeping)
    setTimezoneOffsetMinutes(420);
    const utc16 = Date.UTC(2026, 5, 10, 16, 0, 0);
    const utc17 = Date.UTC(2026, 5, 10, 17, 0, 0);
    assert.equal(isSleepTime(utc16, settings), true);
    assert.equal(formatDateKey(utc16), '2026-06-10');
    assert.equal(formatDateKey(utc17), '2026-06-11');
  } finally {
    setTimezoneOffsetMinutes(null);
  }
});
