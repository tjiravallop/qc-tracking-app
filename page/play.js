import { createWidget, deleteWidget, prop, widget } from '@zos/ui';
import { back } from '@zos/router';
import { showToast } from '@zos/interaction';
import { resetPageBrightTime, setPageBrightTime } from '@zos/display';
import { loadState, saveState } from '../utils/storage';
import { readNowMs } from '../utils/sensors';
import { buzz } from '../utils/haptics';
import {
  COLORS,
  bindCrown,
  makeButton,
  makeText,
  unbindCrown,
} from '../utils/ui-helpers';
import { applyMinigameResult } from '../shared/engine';
import { MINIGAME_ENERGY_COST, STAGE } from '../shared/constants';

Page({
  onInit() {
    this.mode = 'menu';
    this.ui = [];
    this.timer = null;
    this.timeout = null;
  },

  build() {
    this.state = loadState(readNowMs());
    this.showMenu();
  },

  clearUI() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.timeout) {
      clearTimeout(this.timeout);
      this.timeout = null;
    }
    unbindCrown();
    for (let i = 0; i < this.ui.length; i += 1) {
      try {
        deleteWidget(this.ui[i]);
      } catch (e) {
        // ignore
      }
    }
    this.ui = [];
    try {
      resetPageBrightTime();
    } catch (e) {
      // ignore
    }
  },

  track(w) {
    this.ui.push(w);
    return w;
  },

  showMenu() {
    this.clearUI();
    this.mode = 'menu';
    const pet = this.state.pet;

    this.track(makeText({ x: 90, y: 26, w: 300, h: 36, size: 24, text: 'MINI GAMES' }));
    this.track(makeText({
      x: 80,
      y: 66,
      w: 320,
      h: 26,
      size: 17,
      color: COLORS.yellow,
      text: pet ? `ENERGY: ${Math.round(pet.energy)} (COST ${MINIGAME_ENERGY_COST})` : 'NO PET',
    }));

    const blocked = !pet || pet.stage === STAGE.EGG || pet.isRunaway || pet.energy < MINIGAME_ENERGY_COST;
    const msg = !pet
      ? 'NO PET'
      : pet.stage === STAGE.EGG
        ? 'HATCH EGG FIRST!'
        : pet.isRunaway
          ? 'RESCUE PET FIRST!'
          : pet.energy < MINIGAME_ENERGY_COST
            ? 'LOW ENERGY - REST!'
            : '';

    const games = [
      { id: 'catch', label: 'CROWN CATCH', sub: 'FIT + SECRET', color: 0x0ea5e9 },
      { id: 'rps', label: 'RPS DUEL', sub: 'GENTLE + SECRET', color: 0xa855f7 },
      { id: 'train', label: 'TAP TRAIN', sub: 'BIG FITNESS BOOST', color: 0xf97316 },
    ];

    for (let i = 0; i < games.length; i += 1) {
      const g = games[i];
      const y = 114 + i * 94;
      this.track(makeButton({
        x: 92,
        y,
        w: 296,
        h: 72,
        radius: 18,
        normalColor: blocked ? 0x1e293b : g.color,
        pressColor: COLORS.btnPress,
        color: blocked ? COLORS.muted : 0x0b101e,
        size: 22,
        text: `${g.label}\n${g.sub}`,
        onClick: () => {
          if (blocked) {
            showToast({ content: msg });
            return;
          }
          buzz(this.state, 'light');
          if (g.id === 'catch') this.startCatch();
          else if (g.id === 'rps') this.startRps();
          else this.startTrain();
        },
      }));
    }

    this.track(makeButton({
      x: 170,
      y: 416,
      w: 140,
      h: 44,
      radius: 22,
      normalColor: COLORS.cardHi,
      pressColor: COLORS.btnPress,
      color: COLORS.text,
      size: 20,
      text: 'BACK',
      onClick: () => back(),
    }));
  },

  // ================== GAME 1: CROWN CATCH ==================
  startCatch() {
    this.clearUI();
    this.mode = 'catch';
    try {
      setPageBrightTime({ brightTime: 45000 });
    } catch (e) {
      // ignore
    }

    const lanes = [108, 216, 324];
    let playerLane = 1;
    let score = 0;
    let lives = 3;
    let ticks = 0;
    const maxTicks = 200; // 20s @ 100ms
    const drops = [];

    const hud = this.track(makeText({
      x: 90,
      y: 34,
      w: 300,
      h: 32,
      size: 20,
      color: COLORS.yellow,
      text: 'SCORE 0 · ♥♥♥ · 20s',
    }));

    const petWidget = this.track(createWidget(widget.IMG, {
      x: lanes[playerLane] - 18,
      y: 280,
      w: 72,
      h: 72,
      src: `pets/${this.state.pet.speciesId}_thumb.png`,
    }));

    const movePlayer = (dir) => {
      playerLane = Math.max(0, Math.min(2, playerLane + dir));
      petWidget.setProperty(prop.X, lanes[playerLane] - 18);
    };

    // Touch zones left/right
    this.track(makeButton({
      x: 78,
      y: 368,
      w: 136,
      h: 58,
      radius: 20,
      normalColor: COLORS.cardHi,
      pressColor: COLORS.blue,
      color: COLORS.text,
      size: 26,
      text: '< LEFT',
      onClick: () => movePlayer(-1),
    }));
    this.track(makeButton({
      x: 266,
      y: 368,
      w: 136,
      h: 58,
      radius: 20,
      normalColor: COLORS.cardHi,
      pressColor: COLORS.blue,
      color: COLORS.text,
      size: 26,
      text: 'RIGHT >',
      onClick: () => movePlayer(1),
    }));

    bindCrown((dir) => movePlayer(dir));

    this.timer = setInterval(() => {
      ticks += 1;
      // Spawn new item
      if (ticks % 9 === 1 && drops.length < 4) {
        const lane = Math.floor(Math.random() * 3);
        const roll = Math.random();
        const kind = roll < 0.25 ? 'bomb' : roll < 0.45 ? 'star' : 'apple';
        const w = createWidget(widget.IMG, {
          x: lanes[lane] - 6,
          y: 78,
          w: 48,
          h: 48,
          src: `ui/game_${kind}.png`,
        });
        this.track(w);
        drops.push({ lane, y: 78, kind, w });
      }

      for (let i = drops.length - 1; i >= 0; i -= 1) {
        const d = drops[i];
        d.y += 14;
        d.w.setProperty(prop.Y, d.y);
        if (d.y >= 266 && d.y <= 324 && d.lane === playerLane) {
          if (d.kind === 'bomb') {
            lives -= 1;
            buzz(this.state, 'medium');
          } else {
            score += d.kind === 'star' ? 2 : 1;
            buzz(this.state, 'light');
          }
          deleteWidget(d.w);
          const uiIdx = this.ui.indexOf(d.w);
          if (uiIdx !== -1) this.ui.splice(uiIdx, 1);
          drops.splice(i, 1);
          continue;
        }
        if (d.y > 350) {
          deleteWidget(d.w);
          const uiIdx = this.ui.indexOf(d.w);
          if (uiIdx !== -1) this.ui.splice(uiIdx, 1);
          drops.splice(i, 1);
        }
      }

      const secLeft = Math.max(0, Math.ceil((maxTicks - ticks) / 10));
      const hearts = lives === 3 ? '♥♥♥' : lives === 2 ? '♥♥' : lives === 1 ? '♥' : 'X';
      hud.setProperty(prop.TEXT, `SCORE ${score} · ${hearts} · ${secLeft}s`);

      if (lives <= 0 || ticks >= maxTicks) {
        const won = lives > 0 && score >= 6;
        this.finishGame('catch', { won, score });
      }
    }, 100);
  },

  // ================== GAME 2: RPS DUEL ==================
  startRps() {
    this.clearUI();
    this.mode = 'rps';
    let wins = 0;
    let losses = 0;
    const opts = ['rock', 'paper', 'scissors'];

    this.track(makeText({ x: 90, y: 28, w: 300, h: 34, size: 24, text: 'RPS DUEL (BO3)' }));
    const scoreText = this.track(makeText({
      x: 90,
      y: 66,
      w: 300,
      h: 26,
      size: 19,
      color: COLORS.yellow,
      text: 'YOU 0 - 0 PET',
    }));

    const petImg = this.track(createWidget(widget.IMG, {
      x: 168,
      y: 100,
      w: 144,
      h: 144,
      auto_scale: true,
      src: `pets/${this.state.pet.speciesId}_idle0.png`,
    }));
    const petPickImg = this.track(createWidget(widget.IMG, {
      x: 216,
      y: 236,
      w: 48,
      h: 48,
      src: 'ui/rps_rock.png',
    }));
    petPickImg.setProperty(prop.VISIBLE, false);
    const roundText = this.track(makeText({
      x: 80,
      y: 288,
      w: 320,
      h: 28,
      size: 19,
      color: COLORS.blue,
      text: 'PICK YOUR MOVE!',
    }));

    const playRound = (pick) => {
      if (wins >= 2 || losses >= 2) return;
      const cpu = opts[Math.floor(Math.random() * 3)];
      petPickImg.setProperty(prop.SRC, `ui/rps_${cpu}.png`);
      petPickImg.setProperty(prop.VISIBLE, true);
      if (pick === cpu) {
        roundText.setProperty(prop.TEXT, `TIE! (${cpu.toUpperCase()})`);
        buzz(this.state, 'light');
      } else if (
        (pick === 'rock' && cpu === 'scissors') ||
        (pick === 'paper' && cpu === 'rock') ||
        (pick === 'scissors' && cpu === 'paper')
      ) {
        wins += 1;
        roundText.setProperty(prop.TEXT, `WIN! PET: ${cpu.toUpperCase()}`);
        petImg.setProperty(prop.SRC, `pets/${this.state.pet.speciesId}_sick.png`);
        buzz(this.state, 'medium');
      } else {
        losses += 1;
        roundText.setProperty(prop.TEXT, `LOSE! PET: ${cpu.toUpperCase()}`);
        petImg.setProperty(prop.SRC, `pets/${this.state.pet.speciesId}_happy.png`);
        buzz(this.state, 'light');
      }
      scoreText.setProperty(prop.TEXT, `YOU ${wins} - ${losses} PET`);
      if (wins >= 2 || losses >= 2) {
        this.timeout = setTimeout(() => {
          this.timeout = null;
          this.finishGame('rps', { won: wins > losses, score: wins * 2 });
        }, 700);
      }
    };

    const bx = [72, 184, 296];
    const labels = ['ROCK', 'PAPER', 'SCISS'];
    for (let i = 0; i < 3; i += 1) {
      const move = opts[i];
      this.track(makeButton({
        x: bx[i],
        y: 334,
        w: 108,
        h: 56,
        radius: 14,
        normalColor: COLORS.purple,
        pressColor: COLORS.btnPress,
        color: 0x0b101e,
        size: 18,
        text: labels[i],
        onClick: () => playRound(move),
      }));
    }

    this.track(makeButton({
      x: 170,
      y: 410,
      w: 140,
      h: 44,
      radius: 22,
      normalColor: COLORS.cardHi,
      pressColor: COLORS.btnPress,
      color: COLORS.text,
      size: 18,
      text: 'EXIT',
      onClick: () => this.showMenu(),
    }));
  },

  // ================== GAME 3: TAP TRAIN ==================
  startTrain() {
    this.clearUI();
    this.mode = 'train';
    let round = 1;
    let hits = 0;
    let markerX = 96;
    let dir = 1;
    const minX = 90;
    const maxX = 374;
    const targetStart = 200;
    const targetEnd = 280;

    this.track(makeText({ x: 90, y: 28, w: 300, h: 32, size: 24, text: 'TAP TRAIN' }));
    const info = this.track(makeText({
      x: 80,
      y: 66,
      w: 320,
      h: 26,
      size: 18,
      color: COLORS.yellow,
      text: 'ROUND 1/5 · HITS 0',
    }));

    const petImg = this.track(createWidget(widget.IMG, {
      x: 168,
      y: 94,
      w: 144,
      h: 144,
      auto_scale: true,
      src: `pets/${this.state.pet.speciesId}_train.png`,
    }));

    // Track bar
    this.track(createWidget(widget.FILL_RECT, {
      x: minX,
      y: 260,
      w: maxX - minX + 16,
      h: 36,
      radius: 18,
      color: 0x1e293b,
    }));
    // Green sweet spot
    this.track(createWidget(widget.FILL_RECT, {
      x: targetStart,
      y: 260,
      w: targetEnd - targetStart,
      h: 36,
      radius: 10,
      color: 0x22c55e,
    }));
    // Moving marker
    const marker = this.track(createWidget(widget.FILL_RECT, {
      x: markerX,
      y: 254,
      w: 16,
      h: 48,
      radius: 6,
      color: 0xffffff,
    }));

    const msg = this.track(makeText({
      x: 90,
      y: 308,
      w: 300,
      h: 24,
      size: 17,
      color: COLORS.blue,
      text: 'TAP HIT IN GREEN!',
    }));

    this.timer = setInterval(() => {
      const speed = 10 + round * 3;
      markerX += dir * speed;
      if (markerX >= maxX) {
        markerX = maxX;
        dir = -1;
      } else if (markerX <= minX) {
        markerX = minX;
        dir = 1;
      }
      marker.setProperty(prop.X, markerX);
    }, 55);

    this.track(makeButton({
      x: 130,
      y: 344,
      w: 220,
      h: 62,
      radius: 31,
      normalColor: 0xf97316,
      pressColor: 0xfde047,
      color: 0x0b101e,
      size: 26,
      text: 'HIT!',
      onClick: () => {
        const center = markerX + 8;
        const ok = center >= targetStart && center <= targetEnd;
        if (ok) {
          hits += 1;
          msg.setProperty(prop.TEXT, 'PERFECT! +1');
          petImg.setProperty(prop.SRC, `pets/${this.state.pet.speciesId}_happy.png`);
          buzz(this.state, 'medium');
        } else {
          msg.setProperty(prop.TEXT, 'MISS!');
          petImg.setProperty(prop.SRC, `pets/${this.state.pet.speciesId}_train.png`);
          buzz(this.state, 'light');
        }
        round += 1;
        if (round > 5) {
          this.finishGame('train', { won: hits >= 3, score: hits });
        } else {
          info.setProperty(prop.TEXT, `ROUND ${round}/5 · HITS ${hits}`);
        }
      },
    }));

    this.track(makeButton({
      x: 170,
      y: 416,
      w: 140,
      h: 40,
      radius: 20,
      normalColor: COLORS.cardHi,
      pressColor: COLORS.btnPress,
      color: COLORS.text,
      size: 16,
      text: 'EXIT',
      onClick: () => this.showMenu(),
    }));
  },

  finishGame(gameId, res) {
    this.clearUI();
    this.mode = 'result';
    const out = applyMinigameResult(this.state, gameId, res);
    saveState(this.state);
    buzz(this.state, res.won ? 'evolve' : 'light');

    this.track(makeText({
      x: 90,
      y: 52,
      w: 300,
      h: 40,
      size: 28,
      color: res.won ? COLORS.yellow : COLORS.blue,
      text: res.won ? 'VICTORY!' : 'GOOD TRY!',
    }));
    this.track(createWidget(widget.IMG, {
      x: 156,
      y: 96,
      w: 168,
      h: 168,
      src: `pets/${this.state.pet.speciesId}_${res.won ? 'happy' : 'train'}.png`,
    }));
    this.track(makeText({
      x: 80,
      y: 274,
      w: 320,
      h: 32,
      size: 22,
      color: COLORS.green,
      text: out.message || '',
    }));
    this.track(makeText({
      x: 80,
      y: 310,
      w: 320,
      h: 26,
      size: 17,
      color: COLORS.muted,
      text: `SCORE: ${res.score}`,
    }));
    this.track(makeButton({
      x: 120,
      y: 356,
      w: 240,
      h: 52,
      radius: 26,
      normalColor: 0x22c55e,
      pressColor: 0x86efac,
      color: 0x0b101e,
      size: 20,
      text: 'PLAY AGAIN',
      onClick: () => this.showMenu(),
    }));
    this.track(makeButton({
      x: 170,
      y: 416,
      w: 140,
      h: 44,
      radius: 22,
      normalColor: COLORS.cardHi,
      pressColor: COLORS.btnPress,
      color: COLORS.text,
      size: 18,
      text: 'HOME',
      onClick: () => back(),
    }));
  },

  onDestroy() {
    this.clearUI();
    if (this.state) saveState(this.state);
  },
});
