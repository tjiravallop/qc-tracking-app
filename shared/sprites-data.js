// Hand-crafted 24x24 pixel art registry for PixelPal
// Every grid is exactly 24 strings of 24 characters ('.' = transparent).
// Vibrant Pop palettes with bright rim outlines for crisp readability on AMOLED #000000.

export const BASE_SPRITES = {
  // ======================= MONSTER LINE =======================
  egg_monster: {
    anchor: { cx: 12, eyeY: 13, mouthY: 16 },
    isEgg: true,
    palette: {
      o: '#e9d5ff', // bright lavender rim
      d: '#4c1d95', // deep violet
      m: '#7c3aed', // main purple
      l: '#a78bfa', // light purple
      r: '#22d3ee', // glowing cyan rune
      w: '#ffffff', // specular shine
    },
    grid: [
      '........................',
      '........................',
      '..........oooo..........',
      '........oommmmoo........',
      '.......omlwwlmmmo.......',
      '......omllwwlmmmmo......',
      '......omllmmmmrmmo......',
      '.....ommmrmmmrrmmmo.....',
      '.....ommmrrmmmrmmmo.....',
      '....ommmmmmmmmmmmmmo....',
      '....ommdmmmmmmmmmdmo....',
      '....omdmmrrmmrrmmdmo....',
      '....ommmrmmmmmrmmmmo....',
      '....ommmrrmmrrrmmmmo....',
      '....ommmmmmmmmmmmmmo....',
      '....omddmmmmmmmmddmo....',
      '.....omddmmrmmmddmo.....',
      '.....omdddmmmmdddmo.....',
      '......omddddddddmo......',
      '.......ooddddddod.......',
      '.........oooooo.........',
      '........................',
      '........................',
      '........................',
    ],
  },

  slimelet: {
    anchor: { cx: 12, eyeY: 13, mouthY: 16 },
    palette: {
      o: '#bae6fd', // bright sky rim
      w: '#ffffff',
      l: '#7dd3fc', // highlight cyan
      m: '#38bdf8', // body blue
      d: '#0284c7', // shade blue
      e: '#0f172a', // eyes
      p: '#f472b6', // blush
    },
    grid: [
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '...........oo...........',
      '..........ommo..........',
      '.........olwwmo.........',
      '........olwwllmo........',
      '.......ollllmmmmo.......',
      '......omlmmmmmmmmo......',
      '.....ommmmmmmmmmmmo.....',
      '.....ommmewmmwemmmmo....',
      '....ommmmeemmmmeemmmo...',
      '....ommmpmmmmmmmpmmmo...',
      '....ommmmmmmmmmmmmmmo...',
      '....odmmmmmmmmmmmmmdo...',
      '....odmmddddddddmmmdo...',
      '.....odddddddddddddo....',
      '......oodddddddddoo.....',
      '........ooooooooo.......',
      '........................',
      '........................',
      '........................',
    ],
  },

  impkin: {
    anchor: { cx: 12, eyeY: 12, mouthY: 15 },
    palette: {
      o: '#ddd6fe', // bright rim
      h: '#fde047', // horn yellow
      g: '#f59e0b', // horn shade
      l: '#a78bfa', // head light
      m: '#7c3aed', // head/body purple
      d: '#4c1d95', // dark violet
      c: '#ef4444', // little cape red
      r: '#b91c1c', // cape shade
      e: '#0f172a',
      w: '#ffffff',
      p: '#f472b6',
    },
    grid: [
      '........................',
      '........................',
      '........................',
      '.......oo......oo.......',
      '......ohho....ohho......',
      '......oghoooooogho......',
      '.......ooollllooo.......',
      '......olllwllmmmmo......',
      '.....ollwllmmmmmmmo.....',
      '.....olmmmmmmmmmmmo.....',
      '....ommmmmmmmmmmmmmo....',
      '....ommmewmmmmwemmmo....',
      '....ommmeemmmmeemmmo....',
      '....ommpmmmmmmmmpmmo....',
      '.....odmmmmmmmmmmmo.....',
      '....occocccddccoccmo....',
      '...occrrccccccccrrco....',
      '...orrrccddddddccrro....',
      '....ooocddooooddcoo.....',
      '.......oddo..oddo.......',
      '.......oooo..oooo.......',
      '........................',
      '........................',
      '........................',
    ],
  },

  sparkimp: {
    anchor: { cx: 12, eyeY: 11, mouthY: 14 },
    palette: {
      o: '#fed7aa', // warm rim
      y: '#fef08a', // bright flame
      f: '#f97316', // orange flame
      r: '#dc2626', // red flame/scarf
      l: '#fb923c', // light orange skin
      m: '#ea580c', // body orange
      d: '#9a3412', // shade
      s: '#cbd5e1', // tiny sword blade
      b: '#92400e', // wood handle
      e: '#0f172a',
      w: '#ffffff',
    },
    grid: [
      '........................',
      '...........yy...........',
      '..........yffy..........',
      '.........yfyyfy.........',
      '........ofrffrfo........',
      '.......olllwllmo..s.....',
      '......ollwllmmmmo.ss....',
      '......olmmmmmmmmo.ss....',
      '.....ommmmmmmmmmmo.s....',
      '.....ommmewmmwemmo.s....',
      '.....ommmeemmeemmo.s....',
      '.....ommfmmmmmmfmmo.b...',
      '......ommmmmmmmmo.bbbb..',
      '....oorrrrrrrrrooo.bb...',
      '...orrfrrrrrrrfrro..o...',
      '...ommmddffffddmmo......',
      '....omddffffffddmo......',
      '....oomdmmmmmmmdoo......',
      '......omdo..odmo........',
      '......oddo..oddo........',
      '......oooo..oooo........',
      '........................',
      '........................',
      '........................',
    ],
  },

  jellybo: {
    anchor: { cx: 12, eyeY: 12, mouthY: 15 },
    palette: {
      o: '#ccfbf1', // bright mint rim
      t: '#99f6e4', // crystal droplet top
      w: '#ffffff',
      l: '#5eead4', // light mint
      m: '#2dd4bf', // main jelly
      d: '#0d9488', // shade teal
      c: '#67e8f9', // inner bubble
      e: '#0f172a',
      p: '#f9a8d4',
    },
    grid: [
      '........................',
      '...........oo...........',
      '..........otwo..........',
      '..........otlo..........',
      '.........oolloo.........',
      '.......oollwwlloo.......',
      '......olllwwllllmo......',
      '.....ollcclllllmmmo.....',
      '.....ollclllmmmmmmmo....',
      '....olmmmmmmmmmmmmmo....',
      '....ommmmmmmmmmmmmmo....',
      '....ommmewmmmmwemmmo....',
      '....ommmeemmmmeemmmo....',
      '....ommpmmmmmmmmpmmo....',
      '....ommmmmmmmmmmmmmo....',
      '....odmmmmmmmmmmmmdo....',
      '....odmmccmmccmmmmdo....',
      '....odmmdmmmmmmmdmdo....',
      '....ommdoommmdoommdo....',
      '.....ooo..oooo..ooo.....',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  },

  pyroknight: {
    anchor: { cx: 12, eyeY: 12, mouthY: 15 },
    palette: {
      o: '#fde68a', // bright gold rim
      y: '#fef08a', // plume tip
      f: '#f97316', // plume orange
      r: '#ef4444', // armor red
      k: '#b91c1c', // armor dark
      g: '#facc15', // gold trim
      s: '#e2e8f0', // steel visor/sword
      a: '#64748b', // dark steel
      m: '#dc2626', // mid armor red
      e: '#0f172a',
      w: '#ffffff',
    },
    grid: [
      '...........yy...........',
      '..........yfyy..........',
      '.........ofryfo.........',
      '........ofrrrffo........',
      '.......osssggssso.......',
      '......osswwggssaso...s..',
      '......ossggggssaso..sw..',
      '.....osssggssasaso..ss..',
      '.....osaaaaaaaaaso..ss..',
      '.....osaeeaaaaeeao..ss..',
      '.....osaeeaaaaeeao..gs..',
      '.....osaawwwwaaaao.gggg.',
      '.....oosssssssssso..gg..',
      '....orrrggggggggrro.gg..',
      '...orrrrgryyyrgrrro..o..',
      '...okkrrggggggggrko.....',
      '...ookkrrmmmmmrkooo.....',
      '.....okkrkkkkrrko.......',
      '.....okko.oo.okko.......',
      '.....osso....osso.......',
      '.....oooo....oooo.......',
      '........................',
      '........................',
      '........................',
    ],
  },

  slimeking: {
    anchor: { cx: 12, eyeY: 13, mouthY: 16 },
    palette: {
      o: '#bae6fd', // sky rim
      g: '#facc15', // gold crown
      y: '#fef08a', // crown highlight
      j: '#ef4444', // ruby gem
      b: '#22d3ee', // blue gem
      c: '#ec4899', // royal cape
      k: '#be185d', // cape shade
      l: '#7dd3fc', // slime highlight
      m: '#0ea5e9', // slime body
      d: '#0369a1', // slime shade
      e: '#0f172a',
      w: '#ffffff',
      p: '#f9a8d4',
    },
    grid: [
      '........................',
      '.......g...yy...g.......',
      '.......gg.gggg.gg.......',
      '.......gyggjgggbg.......',
      '.......gggggggggg.......',
      '........oooooooo........',
      '.......olwwllmmmo.......',
      '......ollwwlmmmmmo......',
      '.....olllmmmmmmmmmo.....',
      '....olmmmmmmmmmmmmmo....',
      '....ommmmmmmmmmmmmmo....',
      '...ocmmmmmmmmmmmmmmco...',
      '..occmmewmmmmmmwemmcco..',
      '..occmmeemmmmmmeemmcco..',
      '..okcmmpmmmmmmmmpmmcko..',
      '..okcmmmmmmmmmmmmmmcko..',
      '..okkmmmmmmmmmmmmmmkko..',
      '...okmdmddddddddmdmko...',
      '....oomddddddddddmoo....',
      '.....oooddddddddooo.....',
      '........oooooooo........',
      '........................',
      '........................',
      '........................',
    ],
  },

  phantomim: {
    anchor: { cx: 12, eyeY: 13, mouthY: 16 },
    palette: {
      o: '#e9d5ff', // glowing light rim for dark sprite
      p: '#7e22ce', // wizard hat purple
      h: '#a855f7', // hat highlight
      g: '#facc15', // hat band gold
      b: '#312e81', // dark indigo ghost body
      m: '#4338ca', // body mid
      l: '#818cf8', // body highlight
      c: '#22d3ee', // wisp flame & eyes
      w: '#ffffff',
      f: '#e879f9', // blush/spark
    },
    grid: [
      '............oo..........',
      '...........opho.........',
      '..........opppho........',
      '.........oppppho...c....',
      '........oppppphoo.cwc...',
      '.......oggggggggo..c....',
      '.....oohhhhhhhhhhoo.....',
      '....ooooppppppppoooo....',
      '.......ollllbbbbo.......',
      '......olllbbbbbbo.......',
      '.....ollbbbbbbbbbo......',
      '.....olbmmbbbbmmbo..o...',
      '.....obbccwbbwccbo.cwc..',
      '.....obbccbmmbccbo..c...',
      '.....obbfbbmmbbfbo......',
      '.....ombbbbbbbbmmo......',
      '.....ombmbmbbmbmmo......',
      '.....obobobbbobobo......',
      '......oo.oo..oo.oo......',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  },

  // ======================= PET LINE =======================
  egg_pet: {
    anchor: { cx: 12, eyeY: 13, mouthY: 16 },
    isEgg: true,
    palette: {
      o: '#fbcfe8', // pink rim
      c: '#fef3c7', // cream shell
      l: '#fffbeb', // cream light
      s: '#fde68a', // cream shade
      p: '#f472b6', // pink paw print
      w: '#ffffff',
    },
    grid: [
      '........................',
      '........................',
      '..........oooo..........',
      '........ooccccoo........',
      '.......oclwwlccco.......',
      '......oclwwlccccco......',
      '......ocllccccccco......',
      '.....occccpcpccccco.....',
      '.....occcpcccpcccco.....',
      '....occcccppppccccco....',
      '....occsccppppccscco....',
      '....ocsccccccccccsco....',
      '....occcccccppccccco....',
      '....occccppppppcccco....',
      '....occccpcpppccccco....',
      '....ocssccccccccssso....',
      '.....ocsscccccccssco....',
      '.....ocsssccccssssco....',
      '......ocsssssssssco.....',
      '.......oosssssssoo......',
      '.........ooooooo........',
      '........................',
      '........................',
      '........................',
    ],
  },

  kittipaw: {
    anchor: { cx: 12, eyeY: 13, mouthY: 16 },
    palette: {
      o: '#fef3c7', // warm bright rim
      c: '#fde68a', // fluff cream-gold
      l: '#fef9c3', // top highlight
      s: '#f59e0b', // ear/shade amber
      i: '#fda4af', // inner ear pink
      e: '#0f172a',
      w: '#ffffff',
      p: '#f472b6', // blush
    },
    grid: [
      '........................',
      '........................',
      '........................',
      '........................',
      '......oo........oo......',
      '.....osio..oo..oiso.....',
      '.....oicooolloocioo.....',
      '.....oclwwwwllllcco.....',
      '....oclwwlllllllccco....',
      '....ocllccccccccscco....',
      '....occcccccccccccco....',
      '....occcewccccweccco....',
      '....occceeccccceecco....',
      '....occpcccpppcccpco....',
      '....occcccccccccccco....',
      '....osccccccccccccso....',
      '....ossccccccccccsso....',
      '.....osssccccccssso.....',
      '......oossccccssoo......',
      '........oooooooo........',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  },

  pawlet: {
    anchor: { cx: 12, eyeY: 12, mouthY: 15 },
    palette: {
      o: '#ffe4e6', // soft bright rim
      f: '#fed7aa', // peach fur
      l: '#ffedd5', // light fur
      s: '#fb923c', // warm shade
      i: '#f472b6', // inner ear & blush
      n: '#9f1239', // tiny nose
      e: '#0f172a',
      w: '#ffffff',
    },
    grid: [
      '........................',
      '........................',
      '........................',
      '.....ooo........ooo.....',
      '....ofifo......ofifo....',
      '....ofioooffffoooiio....',
      '....offfllwwllfffffo....',
      '....offllwwllffffffo....',
      '...ooffffffffffffffoo...',
      '...offffffffffffffffo...',
      '...offffewffffweffffo...',
      '...offffeeffnffeefffo...',
      '...offiifffffffffiifo...',
      '....osfffffwwfffffso....',
      '.....ooofffffffoooo.....',
      '.....osffllwwllffso.oo..',
      '.....offflwwwwlfffo.oso.',
      '.....offfffffffffso.oo..',
      '.....osfffsffsfffso.....',
      '......ossso..ossso......',
      '......oooo....oooo......',
      '........................',
      '........................',
      '........................',
    ],
  },

  dashpup: {
    anchor: { cx: 12, eyeY: 11, mouthY: 14 },
    palette: {
      o: '#fef3c7', // cream rim
      f: '#f59e0b', // shiba orange
      l: '#fbbf24', // highlight
      c: '#fffbeb', // cream belly/cheeks
      d: '#b45309', // ear/shade
      s: '#d97706', // fur shadow
      r: '#ef4444', // red collar
      g: '#facc15', // collar bell
      e: '#0f172a',
      w: '#ffffff',
    },
    grid: [
      '........................',
      '........................',
      '.....oo..........oo.....',
      '....odlo........oldo....',
      '...odlcoooooooooocldo...',
      '...odllfffllwllfffldo...',
      '...offffffllwllfffffo...',
      '....offffffffffffffo....',
      '....offfcewffwecfff0....',
      '....offceecffceecffo....',
      '....occcccceecccccfo....',
      '....occccffffffcccco....',
      '.....ooccccccccoooo.....',
      '.....orrrrgggrrrrro.....',
      '....offfccccccccfffo.oo.',
      '....offfccccccccfffo.flo',
      '....osffccccccccffso.oo.',
      '.....osffo.oo.offso.....',
      '.....occso....oscco.....',
      '.....oooo......oooo.....',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  },

  fluffkit: {
    anchor: { cx: 12, eyeY: 12, mouthY: 15 },
    palette: {
      o: '#e0f2fe', // crisp pale blue rim
      f: '#f8fafc', // fluffy white fur
      l: '#ffffff', // pure white
      s: '#cbd5e1', // soft gray shade
      i: '#f9a8d4', // pink ear & bow
      p: '#f472b6', // bow center
      e: '#0f172a',
      w: '#ffffff',
    },
    grid: [
      '........................',
      '........................',
      '.....oo..........oo.....',
      '....ofio..oooo..oifo....',
      '....ofioollllllooifo....',
      '....offfllllllllfffo....',
      '...offfllffllffllfffo...',
      '...offffffffffffffffo...',
      '...offffewffffweffffo...',
      '...offffeefffffeefffo...',
      '...offiifffppfffiiffo...',
      '....osffffffffffffso....',
      '.....ooiippffppiooo..oo.',
      '....offffllppllffffo.olo',
      '...offfffllllllfffff.oso',
      '...osffffffffffsfffo.oo.',
      '....ossssffffffsssso....',
      '.....ossoo.oo.oossso....',
      '.....oflo......olfoo....',
      '.....oooo......oooo.....',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  },

  boltshiba: {
    anchor: { cx: 12, eyeY: 12, mouthY: 15 },
    palette: {
      o: '#fef08a', // bright golden rim
      f: '#f59e0b', // golden shiba
      l: '#fbbf24', // light orange
      c: '#fffbeb', // cream muzzle/belly
      d: '#b45309', // ear outline/shade
      s: '#d97706', // fur shadow
      b: '#2563eb', // runner headband blue
      y: '#facc15', // lightning bolt yellow
      e: '#0f172a',
      w: '#ffffff',
    },
    grid: [
      '........................',
      '.....oo..........oo.....',
      '....odlo........oldo..yy',
      '...odlcoooooooooocldoyy.',
      '...odllfffllwllfffldo...',
      '..obbbbbbyybbbbbbbbbo...',
      '..obbbbbyyybbbbbbbbbo...',
      '...offfyyyffffffffffo...',
      '...offffewffffweffffo...',
      '...offffeefffffeefffo...',
      '...occcffceeeeffcccco...',
      '...occcccffffffccccco...',
      '....ooccccccccccoooo....',
      '....obbbbbyyyybbbbbo.oo.',
      '...offffccccccccffffo.lo',
      '...offffccccccccffffo.fo',
      '...osfffccccccccfffs.oo.',
      '....osffoo.oo.ooffso....',
      '....occso......oscco....',
      '....obbo........obbo....',
      '....oooo........oooo....',
      '........................',
      '........................',
      '........................',
    ],
  },

  cloudcat: {
    anchor: { cx: 12, eyeY: 12, mouthY: 15 },
    palette: {
      o: '#bae6fd', // sky blue rim
      f: '#f0f9ff', // cloud white
      l: '#ffffff', // bright puff
      s: '#bae6fd', // sky shadow
      c: '#7dd3fc', // cloud base tint
      i: '#f9a8d4', // pink bow & ear
      p: '#ec4899', // bow gem
      e: '#0f172a',
      w: '#ffffff',
    },
    grid: [
      '........................',
      '.....oo..........oo.....',
      '....olio..oooo..oilo....',
      '...ooliolllllllloiloo...',
      '..ollfllllllllllllfllo..',
      '..olllfllllllllllflllo..',
      '..olffllffllllffllfflo..',
      '.olffffewffffffwefffflo.',
      '.olffffeeffffffeefffflo.',
      '.olffiifffpiifffiiffflo.',
      '..olfffffllppllffffflo..',
      '..ooollliiippiilllooo...',
      '.ollllffffllllffffllllo.',
      'ollllfffffllllfffffllllo',
      'olllffffffllllfffffflllo',
      'osssffffffffffffffffssso',
      '.ossssccccccccccccsssso.',
      '..ooosscccosscccssooo...',
      '....ooooooooooooooo.....',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  },

  moonfox: {
    anchor: { cx: 12, eyeY: 12, mouthY: 15 },
    palette: {
      o: '#f5d0fe', // luminous rim
      f: '#e9d5ff', // pale lunar fur
      l: '#f3e8ff', // soft lunar highlight
      w: '#ffffff', // pure white fluff
      p: '#9333ea', // deep mystic violet
      m: '#a855f7', // violet ear tips/tail
      g: '#facc15', // crescent moon gold
      y: '#fef08a', // glow gold
      e: '#1e1b4b', // starry indigo eyes
      b: '#f472b6', // blush
    },
    grid: [
      '...oo..............oo...',
      '..oppo............oppo..',
      '..ommo............ommo..',
      '..omfo..oooooooo..ofmo..',
      '..offfoolwwwwwwloofffo..',
      '...offflwwyggwwlffffo...',
      '...offflwwgwwwwwffffo...',
      '...offflwwyggwwlffffo...',
      '...offfmewffffwemmffo...',
      '...offfmeeffpffemmffo...',
      '...owwbffffwwffffbwwo...',
      '....owwfffwwwwfffwwo.oo.',
      '.....ooommmmmmmmooo.opmo',
      '....oowwwffffffwwwoopwwo',
      '...owwwwwffffffwwwwomwwo',
      '...omwwwwffffffwwwwowwo.',
      '...opmwwwffffffwwwmmwo..',
      '....oommoowwwwoommooo...',
      '.....opmo......ompo.....',
      '.....oooo......oooo.....',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  },

  // ======================= DINO LINE =======================
  egg_dino: {
    anchor: { cx: 12, eyeY: 13, mouthY: 16 },
    isEgg: true,
    palette: {
      o: '#bbf7d0', // bright mint rim
      l: '#86efac', // light green
      m: '#22c55e', // dino green
      d: '#15803d', // dark green spots
      w: '#ffffff',
    },
    grid: [
      '........................',
      '........................',
      '..........oooo..........',
      '........oommmmoo........',
      '.......omlwwlmmmo.......',
      '......omllwwlmddmo......',
      '......omllmmmdmdmo......',
      '.....ommmmmmmmmmmmo.....',
      '.....omddmmmmmmmmmo.....',
      '....omdddmmmmmmddmmo....',
      '....omddmmmmmmmddmmo....',
      '....ommmmmmmmmmmmmmo....',
      '....ommmmmdddmmmmmmo....',
      '....omdmmmdddmmmddmo....',
      '....omdmmmmmmmmmdmmo....',
      '....ommmddmmmmmmddmo....',
      '.....omdddmmmmmmmdo.....',
      '.....omddmmmmddmdmo.....',
      '......omdddddddmmo......',
      '.......ooddddddod.......',
      '.........oooooo.........',
      '........................',
      '........................',
      '........................',
    ],
  },

  piprex: {
    anchor: { cx: 12, eyeY: 13, mouthY: 16 },
    palette: {
      o: '#dcfce7', // pale mint rim
      s: '#fef9c3', // eggshell white-cream
      k: '#fde68a', // eggshell shade
      l: '#86efac', // light dino
      m: '#4ade80', // main baby green
      d: '#16a34a', // shade green
      e: '#0f172a',
      w: '#ffffff',
      p: '#fda4af',
    },
    grid: [
      '........................',
      '........................',
      '........................',
      '.........oossoo.........',
      '........osssssso........',
      '.......ossswwssso.......',
      '.......osswsssoso.......',
      '......osskskskssko......',
      '......okmllmllmmdo......',
      '.....omlmmmmmmmmmdo.....',
      '.....ommmmmmmmmmmmo.....',
      '.....ommmewmmwemmmmo....',
      '.....ommmeemmeemmmmo....',
      '.....ommpmmmmmmmpmmo....',
      '.....ommmllllllmmmmo....',
      '......omlmmmmmmlmmo.....',
      '......odmlmmmmmdmdo.....',
      '......odmmddddmmmdo.....',
      '.......oddo..oddo.......',
      '.......oooo..oooo.......',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  },

  chomp: {
    anchor: { cx: 12, eyeY: 10, mouthY: 13 },
    palette: {
      o: '#bbf7d0', // bright rim
      s: '#facc15', // cute dorsal spikes
      l: '#86efac', // belly / highlight
      m: '#22c55e', // green body
      d: '#15803d', // dark green
      e: '#0f172a',
      w: '#ffffff',
      p: '#fb7185',
    },
    grid: [
      '........................',
      '........................',
      '.........os.so..........',
      '........oollloo.........',
      '.......ollwwllmo........',
      '......ollwwlmmmmo.......',
      '......ommmmmmmmmmo......',
      '......ommmewmmwemmo.....',
      '......ommmeemmeemmo.....',
      '......ommmwwmwwmmmo.....',
      '......ompmmmmmmmmpo.....',
      '.......odmmlllmmdo......',
      '.....ooommlllllmmmoo....',
      '....odmommlllllmmmdmo...',
      '....ooddmmlllllmmmddo...',
      '...odddmmmlllllmmmdo....',
      '...odmmmmmmmmmmmmmdo....',
      '....oooddmmmdmmmdoo.....',
      '......odddo.odddo.......',
      '......oooo...oooo.......',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  },

  raptoro: {
    anchor: { cx: 12, eyeY: 11, mouthY: 14 },
    palette: {
      o: '#a7f3d0', // bright rim
      g: '#f97316', // racing goggles orange
      c: '#38bdf8', // goggle lens cyan
      s: '#ef4444', // scarf/crest red
      l: '#34d399', // highlight
      m: '#10b981', // emerald body
      d: '#047857', // shade
      e: '#0f172a',
      w: '#ffffff',
    },
    grid: [
      '........................',
      '.........os.so..........',
      '........ossssoo.........',
      '.......ollllmmmo........',
      '......olggo.ogglo.......',
      '......ogcwgggwcgo.......',
      '......ogccgggccgo.......',
      '......ommmmmmmmmo.......',
      '......ommmewmmwemmo.....',
      '......ommmeemmeemmo.....',
      '......ommmllllmmmmo.....',
      '.....osssssssssssso.....',
      '....ossdmmmllmmmddo.....',
      '...osddmmmmllmmmmddo....',
      '...odddmmmmllmmmmmmo....',
      '..odddmmmmmllmmmmddo....',
      '..ooddmmmmmmmmmmmddo....',
      '...ooodddmmddmmmdoo.....',
      '......odddo..odddo......',
      '......oooo....oooo......',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  },

  leafy: {
    anchor: { cx: 12, eyeY: 11, mouthY: 14 },
    palette: {
      o: '#ecfccb', // bright lime rim
      t: '#4ade80', // head sprout leaf
      s: '#16a34a', // sprout stem
      l: '#bef264', // light lime
      m: '#84cc16', // body lime
      d: '#4d7c0f', // shade
      c: '#fef08a', // tummy cream
      e: '#0f172a',
      w: '#ffffff',
      p: '#f9a8d4',
    },
    grid: [
      '...........tt...........',
      '..........ottt..........',
      '..........oosoo.........',
      '........oollloo.........',
      '.......ollwwllmo........',
      '......olllwlllmo........',
      '......ommmmmmmmo........',
      '......ommewmmwemmo......',
      '......ommeemmeemmo......',
      '......ommpmmmmpmmo......',
      '.......omccccccmo.......',
      '........omccccmo........',
      '........omccccmo...oo...',
      '.......omlccccmmo.ommo..',
      '......ommmccccmmmomdmo..',
      '.....ommmmccccmmmmdoo...',
      '.....ommmmmmmmmmmmdo....',
      '.....odmdmdmmdmdmdo.....',
      '.....odddo.oo.odddo.....',
      '.....oooo......oooo.....',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  },

  mecharex: {
    anchor: { cx: 12, eyeY: 10, mouthY: 13 },
    palette: {
      o: '#a5f3fc', // glowing cyan rim
      c: '#22d3ee', // cyber visor/core
      w: '#ffffff',
      s: '#e2e8f0', // bright silver armor
      m: '#94a3b8', // steel mid
      d: '#475569', // dark steel
      r: '#ef4444', // rocket/crest accent
      f: '#f97316', // thruster glow
    },
    grid: [
      '........................',
      '.........or.ro..........',
      '........osssrrso........',
      '.......osswwssmso.......',
      '......ossmsssmmmso......',
      '......osmccccccmso......',
      '......osmcwccwcmso......',
      '......osmmmmmmmmso......',
      '......osmwwmwwmmso......',
      '......osddddddddso......',
      '.....orsssmccmmssro.....',
      '....ossdmmccccmmmddo....',
      '...offdmmmsccsmmmddo....',
      '...odddmmmsccsmmmddo....',
      '..odddmmmmmmmmmmmmmdo...',
      '..ooddmmdddmmdddmmddo...',
      '...oooddso.oo.osddoo....',
      '......osso....osso......',
      '......orro....orro......',
      '......oooo....oooo......',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  },

  florasaur: {
    anchor: { cx: 12, eyeY: 10, mouthY: 13 },
    palette: {
      o: '#dcfce7', // bright mint rim
      p: '#f472b6', // pink blossom petals
      y: '#fef08a', // blossom center
      l: '#86efac', // light body
      m: '#4ade80', // main green
      d: '#15803d', // shade green
      c: '#fef9c3', // cream tummy
      e: '#0f172a',
      w: '#ffffff',
    },
    grid: [
      '..........pp............',
      '.........pyyp...........',
      '........oopploo.........',
      '.......ollwwllmo........',
      '......ollwwlmmmmo.......',
      '......ommmmmmmmmo.......',
      '......ommewmmwemmo......',
      '......ommeemmeemmo......',
      '......ommpmmmmpmmo......',
      '.......omccccccmo...pp..',
      '........omccccmo...pyyp.',
      '........omccccmo..p.pp.p',
      '.......omlccccmmo.omlmo.',
      '......ommmccccmmmommdmo.',
      '.....ommmmccccmmmmmdoo..',
      '....ommmmmccccmmmmmdo...',
      '....ommmmmmmmmmmmmmdo...',
      '....odmddmddddmddmdo....',
      '....odddo.oooo.odddo....',
      '....oooo........oooo....',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  },

  astrodrake: {
    anchor: { cx: 12, eyeY: 11, mouthY: 14 },
    palette: {
      o: '#c7d2fe', // bright starlight rim for dark dragon
      g: '#facc15', // gold horns/belly/stars
      y: '#fef08a', // bright star
      w: '#ffffff',
      m: '#4338ca', // indigo dragon body
      d: '#1e1b4b', // deep navy galaxy wings
      c: '#38bdf8', // nebula glow
      p: '#e879f9', // magenta nebula
    },
    grid: [
      '........................',
      '......og........go......',
      '.....ogo...oo...ogo.....',
      '......ogoommmmoogo......',
      '..oo...ommmwwmmmo...oo..',
      '.odco.ommmmwwmmmmo.ocdo.',
      'odddpommmwwmmwwmmmodpddo',
      'odpydommmccmmccmmmodypdo',
      'oddddommmmmmmmmmmoddddo.',
      '.odcdoommggyyggmmoodcdo.',
      '..ooo.omggyyyyggmo.ooo..',
      '......omggyyyyggmo......',
      '......ommmggggmmmo...g..',
      '.....omdmmmmmmmmdmo.gyg.',
      '.....odmmmmmmmmmdmo..g..',
      '.....odddmmddmmddo......',
      '......omdo.oo.odmo......',
      '......oggo....oggo......',
      '......oooo....oooo......',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  },
};

// Fix single typo char '0' -> 'o' in dashpup row 8 so validator is 100% pure
BASE_SPRITES.dashpup.grid[8] = '....offfcewffwecfffo....';

function cloneGrid(grid) {
  return grid.map((row) => row.split(''));
}

function toStrings(chars) {
  return chars.map((r) => r.join(''));
}

function shiftGrid(chars, dx, dy) {
  const h = chars.length;
  const w = chars[0].length;
  const out = [];
  for (let y = 0; y < h; y += 1) {
    const row = [];
    for (let x = 0; x < w; x += 1) {
      const sx = x - dx;
      const sy = y - dy;
      row.push(sx >= 0 && sx < w && sy >= 0 && sy < h ? chars[sy][sx] : '.');
    }
    out.push(row);
  }
  return out;
}

function setPx(chars, x, y, ch) {
  if (y >= 0 && y < chars.length && x >= 0 && x < chars[0].length) {
    chars[y][x] = ch;
  }
}

export function getSpriteFrame(speciesId, pose) {
  const base = BASE_SPRITES[speciesId] || BASE_SPRITES.slimelet;
  const palette = Object.assign({}, base.palette, {
    X: '#ff4d8d', // heart / happy accent
    Y: '#fde047', // sparkle / star
    C: '#38bdf8', // sweat / tear / zzz
    Z: '#a5f3fc', // sleep zzz
    F: '#fb923c', // food bite
    W: '#ffffff',
    K: '#0f172a',
    G: '#4ade80',
  });

  let chars = cloneGrid(base.grid);
  const p = pose || 'idle0';

  if (base.isEgg) {
    if (p === 'idle1') {
      chars = shiftGrid(chars, 0, -1);
    } else if (p === 'warm' || p === 'happy') {
      chars = shiftGrid(chars, 0, -1);
      // Warm sparkles around egg
      setPx(chars, 3, 5, 'Y');
      setPx(chars, 2, 6, 'Y');
      setPx(chars, 4, 6, 'Y');
      setPx(chars, 3, 7, 'Y');
      setPx(chars, 20, 9, 'X');
      setPx(chars, 21, 9, 'X');
      setPx(chars, 20, 10, 'X');
    } else if (p === 'eat' || p === 'train') {
      chars = shiftGrid(chars, 1, -1);
      setPx(chars, 20, 4, 'Y');
      setPx(chars, 21, 5, 'Y');
    } else if (p === 'sleep') {
      setPx(chars, 19, 3, 'Z');
      setPx(chars, 20, 3, 'Z');
      setPx(chars, 20, 4, 'Z');
      setPx(chars, 19, 5, 'Z');
      setPx(chars, 20, 5, 'Z');
    } else if (p === 'sick') {
      setPx(chars, 19, 7, 'C');
      setPx(chars, 19, 8, 'C');
    }
    return { palette, grid: toStrings(chars) };
  }

  if (p === 'idle1') {
    chars = shiftGrid(chars, 0, -1);
  } else if (p === 'happy') {
    chars = shiftGrid(chars, 0, -1);
    // Cute floating pixel heart on top-right
    setPx(chars, 19, 0, 'X');
    setPx(chars, 20, 0, 'X');
    setPx(chars, 22, 0, 'X');
    setPx(chars, 23, 0, 'X');
    setPx(chars, 19, 1, 'X');
    setPx(chars, 20, 1, 'W');
    setPx(chars, 21, 1, 'X');
    setPx(chars, 22, 1, 'X');
    setPx(chars, 23, 1, 'X');
    setPx(chars, 20, 2, 'X');
    setPx(chars, 21, 2, 'X');
    setPx(chars, 22, 2, 'X');
    setPx(chars, 21, 3, 'X');
    // Left sparkle
    setPx(chars, 2, 2, 'Y');
    setPx(chars, 1, 3, 'Y');
    setPx(chars, 2, 3, 'W');
    setPx(chars, 3, 3, 'Y');
    setPx(chars, 2, 4, 'Y');
  } else if (p === 'eat') {
    chars = shiftGrid(chars, 0, 1);
    // Tiny bite snack floating near mouth
    setPx(chars, 1, 14, 'F');
    setPx(chars, 2, 14, 'F');
    setPx(chars, 0, 15, 'F');
    setPx(chars, 1, 15, 'Y');
    setPx(chars, 2, 15, 'F');
    setPx(chars, 1, 16, 'F');
    setPx(chars, 2, 16, 'F');
    // Sparkle
    setPx(chars, 21, 2, 'Y');
    setPx(chars, 20, 3, 'Y');
    setPx(chars, 22, 3, 'Y');
    setPx(chars, 21, 4, 'Y');
  } else if (p === 'sleep') {
    chars = shiftGrid(chars, 0, 1);
    // Draw floating Zzz in top-right clear space
    setPx(chars, 19, 0, 'Z');
    setPx(chars, 20, 0, 'Z');
    setPx(chars, 21, 0, 'Z');
    setPx(chars, 20, 1, 'Z');
    setPx(chars, 19, 2, 'Z');
    setPx(chars, 20, 2, 'Z');
    setPx(chars, 21, 2, 'Z');
    setPx(chars, 15, 2, 'C');
    setPx(chars, 16, 2, 'C');
    setPx(chars, 16, 3, 'C');
    setPx(chars, 15, 4, 'C');
    setPx(chars, 16, 4, 'C');
  } else if (p === 'sick') {
    // Blue sweat drop + dizzy cross
    setPx(chars, 21, 4, 'C');
    setPx(chars, 20, 5, 'C');
    setPx(chars, 21, 5, 'W');
    setPx(chars, 22, 5, 'C');
    setPx(chars, 21, 6, 'C');
    // Dizzy swirl left
    setPx(chars, 1, 2, 'X');
    setPx(chars, 3, 2, 'X');
    setPx(chars, 2, 3, 'X');
    setPx(chars, 1, 4, 'X');
    setPx(chars, 3, 4, 'X');
  } else if (p === 'train') {
    chars = shiftGrid(chars, 0, -2);
    // Motion lines + sweat sparks
    setPx(chars, 0, 8, 'Y');
    setPx(chars, 1, 8, 'Y');
    setPx(chars, 0, 12, 'Y');
    setPx(chars, 1, 12, 'Y');
    setPx(chars, 22, 8, 'Y');
    setPx(chars, 23, 8, 'Y');
    setPx(chars, 22, 12, 'Y');
    setPx(chars, 23, 12, 'Y');
    // Power drop
    setPx(chars, 21, 1, 'C');
    setPx(chars, 21, 2, 'W');
    setPx(chars, 22, 2, 'C');
  }

  return { palette, grid: toStrings(chars) };
}

export const POSES = ['idle0', 'idle1', 'happy', 'eat', 'sleep', 'sick', 'train', 'warm'];

// ======================= 32x32 AURA OVERLAYS =======================
export function getAuraFrame(line, frameIdx) {
  const f = frameIdx % 2;
  const size = 32;
  const cells = [];
  for (let y = 0; y < size; y += 1) {
    const row = [];
    for (let x = 0; x < size; x += 1) row.push('.');
    cells.push(row);
  }

  const palette = {
    c: '#22d3ee',
    p: '#c084fc',
    w: '#ffffff',
    g: '#facc15',
    y: '#fef08a',
    h: '#f472b6',
    b: '#818cf8',
    t: '#67e8f9',
  };

  if (line === 'monster') {
    // Runic crystal ring + floating crystal crown
    const cx = 15.5;
    const cy = 17;
    for (let a = 0; a < 360; a += 14) {
      const rad = ((a + f * 10) * Math.PI) / 180;
      const rx = Math.round(cx + Math.cos(rad) * 13);
      const ry = Math.round(cy + Math.sin(rad) * 11.5);
      setPx(cells, rx, ry, (a / 14) % 2 === 0 ? 'p' : 'c');
    }
    // Floating crystal crown top center
    const off = f === 0 ? 0 : -1;
    setPx(cells, 15, 2 + off, 'w');
    setPx(cells, 16, 2 + off, 'w');
    setPx(cells, 13, 3 + off, 'c');
    setPx(cells, 14, 3 + off, 'p');
    setPx(cells, 15, 3 + off, 'c');
    setPx(cells, 16, 3 + off, 'c');
    setPx(cells, 17, 3 + off, 'p');
    setPx(cells, 18, 3 + off, 'c');
    setPx(cells, 12, 4 + off, 'p');
    setPx(cells, 19, 4 + off, 'p');
  } else if (line === 'pet') {
    // Seraph halo + orbiting golden hearts
    const off = f === 0 ? 0 : -1;
    for (let x = 11; x <= 20; x += 1) {
      setPx(cells, x, 2 + off, x % 2 === 0 ? 'g' : 'y');
      if (x === 11 || x === 20) setPx(cells, x, 3 + off, 'g');
    }
    for (let x = 12; x <= 19; x += 1) {
      setPx(cells, x, 4 + off, x % 2 === 0 ? 'y' : 'g');
    }
    const pts = f === 0
      ? [[3, 12], [28, 12], [4, 24], [27, 24]]
      : [[2, 16], [29, 16], [6, 7], [25, 7]];
    for (let i = 0; i < pts.length; i += 1) {
      const [px, py] = pts[i];
      setPx(cells, px, py, 'h');
      setPx(cells, px + 1, py, 'y');
      setPx(cells, px, py + 1, 'g');
    }
  } else {
    // Dino Nebula Halo + shooting stars
    const pts = f === 0
      ? [[4, 7], [27, 8], [3, 21], [28, 22], [15, 2], [9, 4], [23, 4]]
      : [[5, 9], [26, 6], [4, 23], [27, 19], [16, 1], [11, 3], [21, 5]];
    for (let i = 0; i < pts.length; i += 1) {
      const [sx, sy] = pts[i];
      setPx(cells, sx, sy, 'w');
      setPx(cells, sx - 1, sy, i % 2 === 0 ? 't' : 'y');
      setPx(cells, sx + 1, sy, i % 2 === 0 ? 'b' : 'g');
      setPx(cells, sx, sy - 1, 'y');
      setPx(cells, sx, sy + 1, 'b');
    }
    for (let x = 6; x <= 25; x += 2) {
      const y = Math.round(28 + Math.sin((x + f * 2) * 0.45) * 1.2);
      setPx(cells, x, y, x % 4 === 0 ? 't' : 'p');
    }
  }

  return { palette, grid: toStrings(cells) };
}

// ======================= UI & MISC 16x16 SPRITES =======================
export const UI_SPRITES = {
  poop: {
    palette: { o: '#fef3c7', d: '#78350f', m: '#92400e', l: '#b45309', s: '#cbd5e1' },
    grid: [
      '................',
      '....s.....s.....',
      '...s.....s......',
      '....s...s.......',
      '.......oo.......',
      '......ollo......',
      '.....oolmmo.....',
      '....olmmmdmo....',
      '...oommdddmoo...',
      '..olmmmmmmmmdo..',
      '..omddddddddmo..',
      '.olmmmmmmmmmmmo.',
      '.oddddddddddddo.',
      '..oooooooooooo..',
      '................',
      '................',
    ],
  },
  heart: {
    palette: { o: '#ffe4e6', r: '#ef4444', p: '#fb7185', w: '#ffffff' },
    grid: [
      '................',
      '................',
      '...ooo....ooo...',
      '..orwro..orrro..',
      '.orwrrroorrrrro.',
      '.orrrrrrrrrrrro.',
      '.orrrrrrrrrprro.',
      '..orrrrrrrprro..',
      '...orrrrrprro...',
      '....orrrprro....',
      '.....orrpro.....',
      '......orpo......',
      '.......oo.......',
      '................',
      '................',
      '................',
    ],
  },
  sparkle_0: {
    palette: { w: '#ffffff', y: '#fef08a', g: '#facc15', c: '#38bdf8' },
    grid: [
      '.......yy.......',
      '.......ww.......',
      '.......ww.......',
      '......ywwy......',
      '..c...ywwy...c..',
      '.....yywwyy.....',
      '...yyywwwwyyy...',
      'yywwwwwwwwwwwwyy',
      'yywwwwwwwwwwwwyy',
      '...yyywwwwyyy...',
      '.....yywwyy.....',
      '..c...ywwy...c..',
      '......ywwy......',
      '.......ww.......',
      '.......ww.......',
      '.......yy.......',
    ],
  },
  sparkle_1: {
    palette: { w: '#ffffff', y: '#fef08a', p: '#e879f9', c: '#22d3ee' },
    grid: [
      '..c..........y..',
      '...c...pp...y...',
      '.......ww.......',
      '......cwwc......',
      '....p.ywwy.p....',
      '.....ccwwcc.....',
      '....cwwwwwwc....',
      '.ppwwwwwwwwwwpp.',
      '.ppwwwwwwwwwwpp.',
      '....cwwwwwwc....',
      '.....ccwwcc.....',
      '....p.ywwy.p....',
      '......cwwc......',
      '.......ww.......',
      '...y...pp...c...',
      '..y..........c..',
    ],
  },
  food_basic: {
    palette: { o: '#e2e8f0', w: '#ffffff', c: '#fef3c7', r: '#ef4444', s: '#94a3b8' },
    grid: [
      '................',
      '......oooo......',
      '....oowwwwoo....',
      '...owwwwwwwwo...',
      '..owwwcwwcwwwo..',
      '..owwwwwwwwwwo..',
      '.oocccwwwwcccoo.',
      '.orrrrrrrrrrrro.',
      '..orrrwwwwwrro..',
      '..osrrrrrrrrso..',
      '...osssssssso...',
      '....osssssso....',
      '.....oooooo.....',
      '................',
      '................',
      '................',
    ],
  },
  food_protein: {
    palette: { o: '#fed7aa', b: '#f8fafc', r: '#ef4444', d: '#b91c1c', l: '#fca5a5', w: '#ffffff' },
    grid: [
      '................',
      '.........ooo....',
      '........obwbo...',
      '.......oobbo....',
      '...ooooorrro....',
      '..orllrrrdrro...',
      '.orlwwrrrddrro..',
      '.orrrrrrrddrro..',
      '.orrrrrrdddrr...',
      '..odrrrddddro...',
      '...oddddddro....',
      '..oobbo..oo.....',
      '.obwbo..........',
      '..ooo...........',
      '................',
      '................',
    ],
  },
  food_salad: {
    palette: { o: '#dcfce7', g: '#22c55e', l: '#86efac', d: '#15803d', r: '#ef4444', y: '#facc15', b: '#f8fafc' },
    grid: [
      '................',
      '.....oo..oo.....',
      '....ollooggo....',
      '...olggllyggo...',
      '..olgrrggryggo..',
      '..oggllggllggo..',
      '.oodddggggdddoo.',
      '.obbbbbbbbbbbbo.',
      '..obbblllbbbbo..',
      '..obbbbbbbbbbo..',
      '...obbbbbbbbo...',
      '....obbbbbbo....',
      '.....oooooo.....',
      '................',
      '................',
      '................',
    ],
  },
  food_candy: {
    palette: { o: '#fbcfe8', p: '#ec4899', l: '#f9a8d4', w: '#ffffff', y: '#fde047', c: '#38bdf8' },
    grid: [
      '................',
      '................',
      '..oo........oo..',
      '.opoo......oopo.',
      '.olpoo....ooplo.',
      '.ooppooyyooppoo.',
      '..ooywwppwyyoo..',
      '...opwcpccwpo...',
      '...opccwwccpo...',
      '..ooyyppppyyoo..',
      '.ooppooyyooppoo.',
      '.olpoo....ooplo.',
      '.opoo......oopo.',
      '..oo........oo..',
      '................',
      '................',
    ],
  },
  food_medicine: {
    palette: { o: '#e2e8f0', r: '#ef4444', w: '#ffffff', c: '#38bdf8', d: '#0284c7' },
    grid: [
      '................',
      '................',
      '.......oooo.....',
      '......orrrro....',
      '.....orwwrrro...',
      '....orrrrrrro...',
      '...orrrwrrcco...',
      '...orrrrrccco...',
      '..occcrrccwco...',
      '..occcccccdco...',
      '..occccddddo....',
      '...occcdddo.....',
      '....oooooo......',
      '................',
      '................',
      '................',
    ],
  },
  game_apple: {
    palette: { o: '#fecaca', r: '#ef4444', d: '#b91c1c', w: '#ffffff', g: '#4ade80', b: '#92400e' },
    grid: [
      '........gg......',
      '.......bggg.....',
      '.......bgg......',
      '....ooobbooo....',
      '...orrwrrdrro...',
      '..orwrrrrddrro..',
      '..orrrrrrddrro..',
      '..orrrrrrddrro..',
      '..orrrrrdddrro..',
      '...orrrrdddro...',
      '...odrrddddo....',
      '....odddddo.....',
      '.....oo.oo......',
      '................',
      '................',
      '................',
    ],
  },
  game_star: {
    palette: { o: '#fef9c3', y: '#fef08a', g: '#facc15', d: '#eab308', w: '#ffffff' },
    grid: [
      '.......oo.......',
      '......oyyo......',
      '......oywo......',
      '.....ogyygo.....',
      '.ooooggyyggoooo.',
      '.oyyyyyyyyyyggo.',
      '..ogyyyyyyggdo..',
      '...oggyyyggdo...',
      '....oggyggdo....',
      '...ogyyggydgo...',
      '...ogyododygo...',
      '..oyyo....oddo..',
      '..ooo......ooo..',
      '................',
      '................',
      '................',
    ],
  },
  game_bomb: {
    palette: { o: '#94a3b8', k: '#1e293b', m: '#334155', w: '#ffffff', f: '#f97316', y: '#fef08a', r: '#ef4444' },
    grid: [
      '...........yy...',
      '..........yffy..',
      '.........rofy...',
      '........oo......',
      '......oooooo....',
      '.....okmmmmko...',
      '....okmwmmkmko..',
      '...okmwmmmkkkko.',
      '...okmmmmkkkkko.',
      '...okmmmkkkkkko.',
      '...okkkkkkkkkko.',
      '....okkkkkkkko..',
      '.....okkkkkko...',
      '......oooooo....',
      '................',
      '................',
    ],
  },
  rps_rock: {
    palette: { o: '#e2e8f0', l: '#cbd5e1', m: '#94a3b8', d: '#475569' },
    grid: [
      '................',
      '................',
      '.....oooooo.....',
      '...oolllllloo...',
      '..ollmmmmmmllo..',
      '..olmmlllmmlmo..',
      '.oommdmmmmddmoo.',
      '.ommmmddddmmmmo.',
      '.ommmmmmmmmmmmo.',
      '..oddddddddddo..',
      '...oddddddddo...',
      '....oooooooo....',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  rps_paper: {
    palette: { o: '#bae6fd', w: '#ffffff', s: '#e2e8f0', l: '#38bdf8' },
    grid: [
      '................',
      '...oooooooooo...',
      '..owwwwwwwwwwo..',
      '..owwllllllwwo..',
      '..owwwwwwwwwwo..',
      '..owwllllllwwo..',
      '..owwwwwwwwwwo..',
      '..owwllllllwwo..',
      '..owwwwwwwwwwo..',
      '..owwllsswwwwo..',
      '..osssssssssso..',
      '...oooooooooo...',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  rps_scissors: {
    palette: { o: '#fecaca', s: '#e2e8f0', w: '#ffffff', r: '#ef4444', k: '#475569' },
    grid: [
      '................',
      '..oo........oo..',
      '.oowo......owoo.',
      '..oswo....owso..',
      '...oswo..owso...',
      '....oswoowso....',
      '.....osskso.....',
      '....orokkor.....',
      '...orrroorrro...',
      '..or..ro.or..ro.',
      '..or..ro.or..ro.',
      '...orro...orro..',
      '....oo.....oo...',
      '................',
      '................',
      '................',
    ],
  },
  runaway: {
    palette: {
      o: '#fde68a',
      p: '#fffbeb',
      s: '#fef3c7',
      d: '#f59e0b',
      r: '#ef4444',
      c: '#94a3b8',
      e: '#1e293b',
    },
    grid: [
      '........................',
      '........................',
      '........................',
      '........................',
      '.......oooooooooo.......',
      '......oppppppppppo......',
      '......opsspssssspo......',
      '......oppppppppppo......',
      '......opeepeeeeppo......',
      '......oppppppppppo......',
      '......opeepeeppppo......',
      '......oppppppppppo......',
      '......opsssssrrrpo......',
      '......opssssrrsrpo......',
      '......opssssssrrpo......',
      '......odddddddddd0......',
      '.......oooooooooo.......',
      '........................',
      '...cc......cc......cc...',
      '..cccc....cccc....cccc..',
      '...cc......cc......cc...',
      '........................',
      '........................',
      '........................',
    ],
  },
};

UI_SPRITES.runaway.grid[15] = '......oddddddddddo......';

// ======================= AMOLED 120x120 BACKGROUND RENDERERS =======================
// Designed for 480x480 round AMOLED: pure/near black sky & calm center so pets shine and battery stays low.
export function renderBackgroundPixel(bgId, x, y) {
  // x, y in 0..119
  const dx = x - 60;
  const dy = y - 60;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist > 62) return [0, 0, 0, 255];

  const hash = ((x * 374761393 + y * 668265263) ^ (x * 1274126177)) >>> 0;

  if (bgId === 'meadow') {
    // Deep twilight black sky with tiny stars & subtle mossy pixel horizon
    if (y < 68) {
      if (y > 46) return [4, 16, 12, 255];
      if (hash % 211 === 0 && y > 10) return [180, 255, 220, 255];
      if (hash % 397 === 0 && y > 8) return [250, 240, 150, 255];
      return [0, 0, 0, 255];
    }
    const hill = 68 + Math.round(Math.sin(x * 0.14) * 3);
    if (y < hill) return [6, 28, 18, 255];
    if (y === hill || y === hill + 1) return [34, 197, 94, 255];
    if (y === hill + 2) return [21, 128, 61, 255];
    // Little pixel flowers near sides
    if (y > hill + 3 && y < 84 && hash % 73 === 0 && Math.abs(dx) > 18) {
      return hash % 2 === 0 ? [251, 191, 36, 255] : [244, 114, 182, 255];
    }
    if (y < 88) return [8, 34, 18, 255];
    if (y < 96) return [4, 18, 10, 255];
    return [0, 0, 0, 255];
  }

  if (bgId === 'room') {
    // Cozy warm dark-wood floor + subtle pixel window with stars
    if (y < 68) {
      // Window frame top-left & right decorative glow
      if (x >= 20 && x <= 34 && y >= 24 && y <= 40) {
        if (x === 20 || x === 34 || y === 24 || y === 40 || x === 27 || y === 32) {
          return [146, 64, 14, 255];
        }
        if ((x === 23 && y === 28) || (x === 31 && y === 29)) return [254, 240, 138, 255];
        return [15, 23, 52, 255];
      }
      if (x >= 86 && x <= 98 && y >= 28 && y <= 40) {
        if (x === 86 || x === 98 || y === 28 || y === 40) return [120, 53, 15, 255];
        if (y === 34) return [251, 191, 36, 255];
        return [30, 18, 12, 255];
      }
      return y < 48 ? [8, 5, 4, 255] : [18, 11, 8, 255];
    }
    if (y === 68 || y === 69) return [217, 119, 6, 255];
    if (y < 86) {
      const plank = (y % 4 === 0 || (x + Math.floor(y / 4) * 9) % 18 === 0);
      return plank ? [22, 12, 6, 255] : [36, 20, 10, 255];
    }
    return [10, 6, 4, 255];
  }

  if (bgId === 'beach') {
    // Starry dark ocean night + sparkling shoreline & warm sand band
    if (y < 58) {
      if (hash % 233 === 0 && y > 10) return [224, 242, 254, 255];
      if (x > 84 && x < 96 && y > 18 && y < 30) {
        const md = Math.sqrt((x - 90) * (x - 90) + (y - 24) * (y - 24));
        if (md < 5.5) return [254, 249, 195, 255];
      }
      return [0, 4, 14, 255];
    }
    if (y < 68) {
      if (y === 58) return [56, 189, 248, 255];
      if ((y === 62 || y === 65) && (x + y * 3) % 7 < 2) return [125, 211, 252, 255];
      return [8, 47, 73, 255];
    }
    const wave = 68 + Math.round(Math.sin(x * 0.25) * 1.5);
    if (y === wave || y === wave + 1) return [224, 242, 254, 255];
    if (y < 82) {
      return hash % 31 === 0 ? [253, 224, 71, 255] : [92, 68, 26, 255];
    }
    if (y < 92) return [40, 28, 12, 255];
    return [0, 0, 0, 255];
  }

  // space
  if (y < 82) {
    if (x >= 18 && x <= 32 && y >= 22 && y <= 36) {
      const pd = Math.sqrt((x - 25) * (x - 25) + (y - 29) * (y - 29));
      if (Math.abs(y - 29 - (x - 25) * 0.35) < 1.3 && Math.abs(x - 25) <= 8 && pd >= 4.2) {
        return [253, 224, 71, 255];
      }
      if (pd < 4.5) return y < 29 ? [192, 132, 252, 255] : [126, 34, 206, 255];
    }
    if (hash % 131 === 0 && dist < 56) {
      if (hash % 3 === 0) return [192, 132, 252, 255];
      if (hash % 3 === 1) return [125, 211, 252, 255];
      return [255, 255, 255, 255];
    }
    return [2, 0, 8, 255];
  }
  const moonTop = 76 + Math.round((dx * dx) / 220);
  if (y < moonTop) return [2, 0, 8, 255];
  if (y === moonTop) return [196, 181, 253, 255];
  if (y < 92) {
    if (hash % 47 === 0) return [55, 48, 86, 255];
    return [30, 27, 50, 255];
  }
  return [4, 2, 10, 255];
}
