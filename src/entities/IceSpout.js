// Ice Spout: a puzzle piece. A little water fountain; hit it with the Frost rune and it
// freezes into an ice step for a few seconds that Garuda can stand on (to climb a tall pillar).
// It never breaks and never hurts. Works with the normal combat code.

import { TEX_RES } from './textures.js';
import { sfx } from '../core/audio.js';

const FREEZE_MS = 7000;
const W = 100, H = 190; // ice step size: tall enough to make the pillar climb easy

export class IceSpout {
  constructor(scene, x) {
    this.scene = scene;
    this.x = x;
    const gy = scene.place.groundY;
    this.y = gy - H / 2;
    this.alive = true;
    this.isPuzzle = true;
    this.harmless = true;
    this.stunT = 0;
    this.frozenMs = 0;
    this.spout = scene.add.image(x, gy + 8, 'spout').setOrigin(0.5, 1).setDepth(7).setScale(1 / TEX_RES);
    this.ice = scene.add.image(x, gy + 6, 'ice-step').setOrigin(0.5, 1).setDepth(8).setDisplaySize(W + 16, H + 14).setVisible(false);
    // the solid step (only while frozen)
    this.step = scene.add.zone(x, gy - H / 2, W, H);
    scene.physics.add.existing(this.step, true);
    this.step.body.enable = false;
    scene.physics.add.collider(scene.heroes.map((h) => h.body), this.step);
  }

  get frozen() { return this.frozenMs > 0; }

  bounds() {
    return new Phaser.Geom.Rectangle(this.x - W / 2, this.y - H / 2, W, H);
  }

  hit(attack) {
    if (attack.kind === 'frost') {
      if (!this.frozen) sfx('freeze');
      this.frozenMs = FREEZE_MS;
      this.step.body.enable = true;
      this.step.body.updateFromGameObject();
      this.spout.setVisible(false);
      this.ice.setVisible(true).setAlpha(1);
    } else if (!this.frozen) {
      this.scene.puffs.explode(4, this.x, this.y - 40);
    }
    return { defeated: false, shatter: false };
  }

  update(dt, time) {
    if (this.frozenMs > 0) {
      this.frozenMs -= dt * 1000;
      this.ice.setAlpha(this.frozenMs < 1200 && Math.floor(this.frozenMs / 100) % 2 === 0 ? 0.45 : 1);
      if (this.frozenMs <= 0) {
        this.frozenMs = 0;
        this.step.body.enable = false;
        this.ice.setVisible(false);
        this.spout.setVisible(true);
        this.scene.puffs.explode(6, this.x, this.y);
      }
    } else {
      this.spout.setScale((1 / TEX_RES) * (1 + Math.sin(time / 160) * 0.03), (1 / TEX_RES) * (1 + Math.sin(time / 120) * 0.06));
    }
  }
}
