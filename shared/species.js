import { STAGE } from './constants.js';

export const EGG_LINES = [
  {
    id: 'monster',
    name: 'MONSTER EGG',
    shortName: 'MONSTER',
    subtitle: 'RPG FANTASY',
    eggId: 'egg_monster',
    auraName: 'RUNIC CROWN',
    color: 0xa855f7,
    accentHex: '#c084fc',
  },
  {
    id: 'pet',
    name: 'PET EGG',
    shortName: 'PET',
    subtitle: 'COMPANION',
    eggId: 'egg_pet',
    auraName: 'SERAPH HALO',
    color: 0xf472b6,
    accentHex: '#f9a8d4',
  },
  {
    id: 'dino',
    name: 'DINO EGG',
    shortName: 'DINO',
    subtitle: 'DINO & DRAGON',
    eggId: 'egg_dino',
    auraName: 'NEBULA HALO',
    color: 0x34d399,
    accentHex: '#6ee7b7',
  },
];

export const SPECIES = {
  // === MONSTER LINE (RPG FANTASY) ===
  egg_monster: {
    id: 'egg_monster',
    line: 'monster',
    stage: STAGE.EGG,
    branch: 'base',
    name: 'MONSTER EGG',
    title: 'RUNIC EGG',
    color: 0xa855f7,
    next: ['slimelet'],
    dexIndex: 0,
  },
  slimelet: {
    id: 'slimelet',
    line: 'monster',
    stage: STAGE.BABY,
    branch: 'base',
    name: 'SLIMELET',
    title: 'BOUNCY DROP',
    color: 0x38bdf8,
    next: ['impkin'],
    dexIndex: 1,
  },
  impkin: {
    id: 'impkin',
    line: 'monster',
    stage: STAGE.CHILD,
    branch: 'base',
    name: 'IMPKIN',
    title: 'TINY SQUIRE',
    color: 0x8b5cf6,
    next: ['sparkimp', 'jellybo'],
    dexIndex: 2,
  },
  sparkimp: {
    id: 'sparkimp',
    line: 'monster',
    stage: STAGE.TEEN,
    branch: 'active',
    name: 'SPARKIMP',
    title: 'ACTIVE TEEN',
    color: 0xf97316,
    next: ['pyroknight', 'phantomim'],
    dexIndex: 3,
  },
  jellybo: {
    id: 'jellybo',
    line: 'monster',
    stage: STAGE.TEEN,
    branch: 'calm',
    name: 'JELLYBO',
    title: 'CALM TEEN',
    color: 0x2dd4bf,
    next: ['slimeking', 'phantomim'],
    dexIndex: 4,
  },
  pyroknight: {
    id: 'pyroknight',
    line: 'monster',
    stage: STAGE.ADULT,
    branch: 'fitness',
    name: 'PYROKNIGHT',
    title: 'FLAME KNIGHT',
    color: 0xef4444,
    next: [],
    dexIndex: 5,
    auraName: 'RUNIC CROWN',
    hint: 'FITNESS',
  },
  slimeking: {
    id: 'slimeking',
    line: 'monster',
    stage: STAGE.ADULT,
    branch: 'gentle',
    name: 'SLIMEKING',
    title: 'ROYAL SLIME',
    color: 0x0ea5e9,
    next: [],
    dexIndex: 6,
    auraName: 'RUNIC CROWN',
    hint: 'GENTLE',
  },
  phantomim: {
    id: 'phantomim',
    line: 'monster',
    stage: STAGE.ADULT,
    branch: 'secret',
    name: 'PHANTOMIM',
    title: 'MYSTIC MAGE',
    color: 0xc084fc,
    next: [],
    dexIndex: 7,
    auraName: 'RUNIC CROWN',
    hint: 'CANDY + GAMES',
  },

  // === PET LINE (COMPANION) ===
  egg_pet: {
    id: 'egg_pet',
    line: 'pet',
    stage: STAGE.EGG,
    branch: 'base',
    name: 'PET EGG',
    title: 'PAW EGG',
    color: 0xf9a8d4,
    next: ['kittipaw'],
    dexIndex: 0,
  },
  kittipaw: {
    id: 'kittipaw',
    line: 'pet',
    stage: STAGE.BABY,
    branch: 'base',
    name: 'KITTIPAW',
    title: 'FLUFF BALL',
    color: 0xfde68a,
    next: ['pawlet'],
    dexIndex: 8,
  },
  pawlet: {
    id: 'pawlet',
    line: 'pet',
    stage: STAGE.CHILD,
    branch: 'base',
    name: 'PAWLET',
    title: 'ROSY PUP',
    color: 0xfda4af,
    next: ['dashpup', 'fluffkit'],
    dexIndex: 9,
  },
  dashpup: {
    id: 'dashpup',
    line: 'pet',
    stage: STAGE.TEEN,
    branch: 'active',
    name: 'DASHPUP',
    title: 'ACTIVE TEEN',
    color: 0xf59e0b,
    next: ['boltshiba', 'moonfox'],
    dexIndex: 10,
  },
  fluffkit: {
    id: 'fluffkit',
    line: 'pet',
    stage: STAGE.TEEN,
    branch: 'calm',
    name: 'FLUFFKIT',
    title: 'CALM TEEN',
    color: 0xe2e8f0,
    next: ['cloudcat', 'moonfox'],
    dexIndex: 11,
  },
  boltshiba: {
    id: 'boltshiba',
    line: 'pet',
    stage: STAGE.ADULT,
    branch: 'fitness',
    name: 'BOLTSHIBA',
    title: 'TURBO SHIBA',
    color: 0xfbbf24,
    next: [],
    dexIndex: 12,
    auraName: 'SERAPH HALO',
    hint: 'FITNESS',
  },
  cloudcat: {
    id: 'cloudcat',
    line: 'pet',
    stage: STAGE.ADULT,
    branch: 'gentle',
    name: 'CLOUDCAT',
    title: 'CLOUD KITTY',
    color: 0xf0f9ff,
    next: [],
    dexIndex: 13,
    auraName: 'SERAPH HALO',
    hint: 'GENTLE',
  },
  moonfox: {
    id: 'moonfox',
    line: 'pet',
    stage: STAGE.ADULT,
    branch: 'secret',
    name: 'MOONFOX',
    title: 'LUNAR FOX',
    color: 0xd8b4fe,
    next: [],
    dexIndex: 14,
    auraName: 'SERAPH HALO',
    hint: 'BOND + SLEEP',
  },

  // === DINO LINE (DINO & DRAGON) ===
  egg_dino: {
    id: 'egg_dino',
    line: 'dino',
    stage: STAGE.EGG,
    branch: 'base',
    name: 'DINO EGG',
    title: 'SPOTTED EGG',
    color: 0x34d399,
    next: ['piprex'],
    dexIndex: 0,
  },
  piprex: {
    id: 'piprex',
    line: 'dino',
    stage: STAGE.BABY,
    branch: 'base',
    name: 'PIPREX',
    title: 'SHELL BABY',
    color: 0x4ade80,
    next: ['chomp'],
    dexIndex: 15,
  },
  chomp: {
    id: 'chomp',
    line: 'dino',
    stage: STAGE.CHILD,
    branch: 'base',
    name: 'CHOMPY',
    title: 'MINI REX',
    color: 0x22c55e,
    next: ['raptoro', 'leafy'],
    dexIndex: 16,
  },
  raptoro: {
    id: 'raptoro',
    line: 'dino',
    stage: STAGE.TEEN,
    branch: 'active',
    name: 'RAPTORO',
    title: 'ACTIVE TEEN',
    color: 0x10b981,
    next: ['mecharex', 'astrodrake'],
    dexIndex: 17,
  },
  leafy: {
    id: 'leafy',
    line: 'dino',
    stage: STAGE.TEEN,
    branch: 'calm',
    name: 'LEAFY',
    title: 'CALM TEEN',
    color: 0x84cc16,
    next: ['florasaur', 'astrodrake'],
    dexIndex: 18,
  },
  mecharex: {
    id: 'mecharex',
    line: 'dino',
    stage: STAGE.ADULT,
    branch: 'fitness',
    name: 'MECHAREX',
    title: 'CYBER REX',
    color: 0x06b6d4,
    next: [],
    dexIndex: 19,
    auraName: 'NEBULA HALO',
    hint: 'FITNESS',
  },
  florasaur: {
    id: 'florasaur',
    line: 'dino',
    stage: STAGE.ADULT,
    branch: 'gentle',
    name: 'FLORASAUR',
    title: 'BLOOM SAUR',
    color: 0x86efac,
    next: [],
    dexIndex: 20,
    auraName: 'NEBULA HALO',
    hint: 'GENTLE',
  },
  astrodrake: {
    id: 'astrodrake',
    line: 'dino',
    stage: STAGE.ADULT,
    branch: 'secret',
    name: 'ASTRODRAKE',
    title: 'STAR DRAGON',
    color: 0x818cf8,
    next: [],
    dexIndex: 21,
    auraName: 'NEBULA HALO',
    hint: 'STEPS + KCAL',
  },
};

export const ALL_SPECIES_IDS = Object.keys(SPECIES);

export const DEX_LIST = ALL_SPECIES_IDS
  .map((id) => SPECIES[id])
  .filter((sp) => sp.stage !== STAGE.EGG)
  .sort((a, b) => a.dexIndex - b.dexIndex);

export const LINE_FORMS = {
  monster: {
    egg: 'egg_monster',
    baby: 'slimelet',
    child: 'impkin',
    activeTeen: 'sparkimp',
    calmTeen: 'jellybo',
    fitnessAdult: 'pyroknight',
    gentleAdult: 'slimeking',
    secretAdult: 'phantomim',
    auraName: 'RUNIC CROWN',
  },
  pet: {
    egg: 'egg_pet',
    baby: 'kittipaw',
    child: 'pawlet',
    activeTeen: 'dashpup',
    calmTeen: 'fluffkit',
    fitnessAdult: 'boltshiba',
    gentleAdult: 'cloudcat',
    secretAdult: 'moonfox',
    auraName: 'SERAPH HALO',
  },
  dino: {
    egg: 'egg_dino',
    baby: 'piprex',
    child: 'chomp',
    activeTeen: 'raptoro',
    calmTeen: 'leafy',
    fitnessAdult: 'mecharex',
    gentleAdult: 'florasaur',
    secretAdult: 'astrodrake',
    auraName: 'NEBULA HALO',
  },
};

export function getSpecies(id) {
  return SPECIES[id] || SPECIES.slimelet;
}

export function getEggLine(line) {
  for (let i = 0; i < EGG_LINES.length; i += 1) {
    if (EGG_LINES[i].id === line) return EGG_LINES[i];
  }
  return EGG_LINES[0];
}

export function getEffectiveGentle(pet) {
  if (!pet) return 0;
  return Math.max(0, (pet.gentle || 0) - (pet.careMistakes || 0) * 5);
}

export function resolveEvolutionTarget(pet) {
  if (!pet) return null;
  const forms = LINE_FORMS[pet.line] || LINE_FORMS.monster;
  const effGentle = getEffectiveGentle(pet);
  if (pet.stage === STAGE.EGG) return forms.baby;
  if (pet.stage === STAGE.BABY) return forms.child;
  if (pet.stage === STAGE.CHILD) {
    return pet.fitness >= effGentle ? forms.activeTeen : forms.calmTeen;
  }
  if (pet.stage === STAGE.TEEN) {
    // Check lineage-specific Secret Adult rules first
    if (pet.line === 'monster') {
      if ((pet.candiesEaten || 0) >= 2 && pet.minigamesWon >= 3 && pet.secret >= 24) {
        return forms.secretAdult;
      }
    } else if (pet.line === 'pet') {
      if (pet.bond >= 85 && pet.goodSleeps >= 2 && (pet.careMistakes || 0) <= 1) {
        return forms.secretAdult;
      }
    } else if (pet.line === 'dino') {
      if (pet.stepsSinceBorn >= 5000 && pet.caloriesSinceBorn >= 300 && pet.trainSessions >= 2) {
        return forms.secretAdult;
      }
    }
    // Standard branches respect Active vs Calm Teen lineage with ±15 pivot bias
    if (pet.speciesId === forms.activeTeen) {
      return effGentle >= pet.fitness + 15 ? forms.gentleAdult : forms.fitnessAdult;
    }
    if (pet.speciesId === forms.calmTeen) {
      return pet.fitness >= effGentle + 15 ? forms.fitnessAdult : forms.gentleAdult;
    }
    return pet.fitness >= effGentle ? forms.fitnessAdult : forms.gentleAdult;
  }
  return null;
}

export function getNextSpecies(pet) {
  const id = resolveEvolutionTarget(pet);
  return id ? getSpecies(id) : null;
}
