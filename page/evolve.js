import { createWidget, deleteWidget, prop, widget } from '@zos/ui';
import { back } from '@zos/router';
import { loadState, saveState } from '../utils/storage';
import { readNowMs } from '../utils/sensors';
import { buzz } from '../utils/haptics';
import { COLORS, makeButton, makeText, parseParams } from '../utils/ui-helpers';
import { triggerAuraAscension, triggerEvolution } from '../shared/engine';

Page({
  onInit(params) {
    const p = parseParams(params);
    this.mode = p.mode === 'ascend' ? 'ascend' : 'evolve';
    this.timer = null;
    this.done = false;
  },

  build() {
    const nowMs = readNowMs();
    this.state = loadState(nowMs);
    const pet = this.state.pet;

    if (!pet) {
      back();
      return;
    }

    this.titleText = makeText({
      x: 70,
      y: 44,
      w: 340,
      h: 40,
      size: 28,
      color: COLORS.yellow,
      text: this.mode === 'ascend' ? 'ASCENDING...' : 'EVOLVING...',
    });

    this.auraImg = createWidget(widget.IMG, {
      x: 128,
      y: 108,
      w: 224,
      h: 224,
      src: `auras/aura_${pet.line}_0.png`,
    });
    this.auraImg.setProperty(prop.VISIBLE, false);

    this.spriteImg = createWidget(widget.IMG, {
      x: 156,
      y: 136,
      w: 168,
      h: 168,
      src: `pets/${pet.speciesId}_idle0.png`,
    });

    this.sparkleImg = createWidget(widget.IMG, {
      x: 216,
      y: 196,
      w: 48,
      h: 48,
      src: 'ui/sparkle_0.png',
    });

    this.subText = makeText({
      x: 70,
      y: 320,
      w: 340,
      h: 44,
      size: 20,
      color: COLORS.text,
      wrap: true,
      text: '...',
    });

    let step = 0;
    buzz(this.state, 'evolve');
    this.timer = setInterval(() => {
      step += 1;
      if (this.sparkleImg) {
        this.sparkleImg.setProperty(prop.SRC, `ui/sparkle_${step % 2}.png`);
      }
      if (step < 8) {
        this.spriteImg.setAlpha(step % 2 === 0 ? 255 : 90);
      } else if (!this.done) {
        this.done = true;
        clearInterval(this.timer);
        this.timer = null;
        this.reveal();
      }
    }, 280);
  },

  reveal() {
    const nowMs = readNowMs();
    const res = this.mode === 'ascend'
      ? triggerAuraAscension(this.state)
      : triggerEvolution(this.state, nowMs);
    saveState(this.state);
    buzz(this.state, 'evolve');

    if (this.sparkleImg) {
      deleteWidget(this.sparkleImg);
      this.sparkleImg = null;
    }

    if (!res.ok) {
      back();
      return;
    }

    const sp = this.mode === 'ascend' ? res.species : res.nextSpecies;
    this.spriteImg.setProperty(prop.SRC, `pets/${sp.id}_happy.png`);
    this.spriteImg.setAlpha(255);

    if (this.mode === 'ascend' || this.state.pet.hasAura) {
      this.auraImg.setProperty(prop.SRC, `auras/aura_${this.state.pet.line}_0.png`);
      this.auraImg.setProperty(prop.VISIBLE, true);
    }

    this.titleText.setProperty(prop.TEXT, this.mode === 'ascend' ? 'AURA UNLOCKED!' : sp.name);
    this.subText.setProperty(
      prop.TEXT,
      this.mode === 'ascend'
        ? `${sp.auraName || 'AURA'}${res.isNewAura ? ' · NEW ★!' : ''}`
        : `${sp.title}${res.isNewDex ? ' · NEW DEX!' : ''}`
    );

    makeButton({
      x: 130,
      y: 382,
      w: 220,
      h: 52,
      radius: 26,
      normalColor: 0x22c55e,
      pressColor: 0x86efac,
      color: 0x0b101e,
      size: 22,
      text: 'AWESOME!',
      onClick: () => back(),
    });
  },

  onDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  },
});
