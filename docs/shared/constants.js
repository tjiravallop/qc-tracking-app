export const STAGE = {
  EGG: 'egg',
  BABY: 'baby',
  CHILD: 'child',
  TEEN: 'teen',
  ADULT: 'adult',
};

export const STAGE_LABELS = {
  egg: 'EGG',
  baby: 'BABY',
  child: 'CHILD',
  teen: 'TEEN',
  adult: 'ADULT',
};

export const STAGE_DURATION_SEC = {
  baby: 6 * 3600,
  child: 18 * 3600,
  teen: 36 * 3600,
};

export const HATCH_BASE_STEPS = 300;
export const HATCH_DEX_REDUCTION = 10;
export const HATCH_MIN_STEPS = 120;
export const HATCH_TAP_BOOST = 25;
export const HATCH_PASSIVE_PER_SEC = 1 / 3;

export const DECAY_PER_HOUR = {
  hunger: 12.5,
  happiness: 10,
  energy: 7,
  hygiene: 6,
  poopHygienePenalty: 4,
  poopIntervalSec: 3.5 * 3600,
  maxPoops: 4,
  sleepEnergyRecoverPerHour: 14,
  sleepHealthRecoverPerHour: 3,
  unhealthyHealthDropPerHour: 8,
};

export const CARE_RULES = {
  sickHealthThreshold: 40,
  candyWindowSec: 4 * 3600,
  candySickCount: 3,
  runawayAwakeHours: 18,
  runawayRescueSteps: 500,
  runawayTreatCost: 60,
  mistakeThresholdSec: 2 * 3600,
  sickMistakeThresholdSec: 3 * 3600,
  mistakeCooldownSec: 2 * 3600,
  petCooldownMs: 10000,
  warmCooldownMs: 1000,
  maxSimElapsedSec: 7 * 24 * 3600,
  simSliceSec: 900,
};

export const HEALTH_REWARDS = {
  stepsPerChunk: 500,
  stepCoins: 25,
  stepFitness: 5,
  stepBond: 2,
  calPerChunk: 100,
  calFitness: 4,
  calCoins: 10,
  goodSleepMin: 420,
  goodSleepScore: 75,
  goodSleepGentle: 15,
  goodSleepBond: 8,
  goodSleepCoins: 20,
  normalSleepEnergy: 40,
  normalSleepGentle: 6,
  normalSleepBond: 3,
  normalSleepCoins: 10,
};

export const FOODS = {
  basic: {
    id: 'basic',
    name: 'BASIC MEAL',
    shortName: 'MEAL',
    cost: 0,
    hunger: 30,
    happiness: 2,
    energy: 4,
    health: 0,
    bond: 2,
    fitness: 0,
    gentle: 0,
    secret: 0,
    free: true,
    icon: 'food_basic',
  },
  protein: {
    id: 'protein',
    name: 'PROTEIN',
    shortName: 'PROT',
    cost: 30,
    hunger: 38,
    happiness: 4,
    energy: 12,
    health: 2,
    bond: 4,
    fitness: 12,
    gentle: 0,
    secret: 0,
    icon: 'food_protein',
  },
  salad: {
    id: 'salad',
    name: 'SALAD',
    shortName: 'SALAD',
    cost: 30,
    hunger: 32,
    happiness: 4,
    energy: 4,
    health: 10,
    bond: 4,
    fitness: 0,
    gentle: 12,
    secret: 0,
    icon: 'food_salad',
  },
  candy: {
    id: 'candy',
    name: 'CANDY',
    shortName: 'CANDY',
    cost: 25,
    hunger: 8,
    happiness: 28,
    energy: 4,
    health: 0,
    bond: 6,
    fitness: 0,
    gentle: 0,
    secret: 12,
    isCandy: true,
    icon: 'food_candy',
  },
  medicine: {
    id: 'medicine',
    name: 'MEDICINE',
    shortName: 'MED',
    cost: 35,
    cure: true,
    health: 45,
    gentle: 5,
    bond: 3,
    icon: 'food_medicine',
  },
};

export const FOOD_ORDER = ['basic', 'protein', 'salad', 'candy', 'medicine'];
export const SHOP_ITEM_ORDER = ['protein', 'salad', 'candy', 'medicine'];

export const BACKGROUNDS = {
  meadow: { id: 'meadow', name: 'MEADOW', cost: 0, accent: 0x4ade80 },
  room: { id: 'room', name: 'COZY ROOM', cost: 100, accent: 0xfbbf24 },
  beach: { id: 'beach', name: 'BEACH', cost: 150, accent: 0x38bdf8 },
  space: { id: 'space', name: 'SPACE', cost: 180, accent: 0xc084fc },
};

export const BG_ORDER = ['meadow', 'room', 'beach', 'space'];

export const PRESET_NAMES = [
  'MOCHI',
  'PIKO',
  'REX',
  'NOVA',
  'LUNA',
  'KIBO',
  'ZAP',
  'MISO',
  'YUKI',
  'BOMO',
  'PIP',
  'COCO',
  'NYX',
  'FINN',
  'TOFU',
  'KAI',
  'MIMI',
  'BLAZE',
  'SOL',
  'KIRA',
];

export const DEFAULT_SETTINGS = {
  sleepStartHour: 22,
  sleepEndHour: 7,
  haptics: true,
  alerts: true,
};

export const ALERT_COOLDOWN_MS = 2 * 3600 * 1000;
export const GARDEN_MAX = 18;
export const MINIGAME_ENERGY_COST = 10;
export const SAVE_VERSION = 1;
