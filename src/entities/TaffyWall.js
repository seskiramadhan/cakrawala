// Taffy Wall: a puzzle piece. A tall wall of hard candy that blocks the path. Only the Fire
// rune's dash melts it; other hits just bounce off. Once melted it stays gone while Garuda is here.
// Works with the normal combat code (alive, bounds(), hit()).

import { sfx } from '../core/audio.js';
import { t } from '../core/i18n.js';

const W = 110, H = 470; // taller than Garuda can jump (about 418), so Fire is needed

export class TaffyWall {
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
    this.img = scene.add.image(x, gy + 10, 'taffy-wall').setOrigin(0.5, 1).setDepth(7).setDisplaySize(W + 30, H + 20);
    this.solid = scene.add.zone(x, gy - H / 2, W, H);
    scene.physics.add.existing(this.solid, true);
    scene.physics.add.collider(scene.heroes.map((h) => h.body), this.solid);
    this.wobT = 0;
  }

  get frozen() { return false; }

  // a little wider than the solid part, so a dash that is stopped by the wall still reaches it
  bounds() {
    return new Phaser.Geom.Rectangle(this.x - W / 2 - 30, this.y - H / 2, W + 60, H);
  }

  hit(attack) {
    if (!this.alive) return { defeated: false, shatter: false };
    if (attack.kind === 'fire') {
      this.alive = false;
      this.solid.body.enable = false;
      sfx('melt');
      this.scene.sparks.explode(24, this.x, this.y);
      this.scene.stars.explode(10, this.x, this.y - 120);
      this.scene.toast(t('toast.melted'));
      this.scene.tweens.add({ targets: this.img, scaleY: 0.02, alpha: 0, duration: 650, ease: 'Quad.easeIn', onComplete: () => this.img.setVisible(false) });
    } else {
      this.wobT = 300;
      this.scene.puffs.explode(4, this.x, this.y + 120);
    }
    return { defeated: false, shatter: false };
  }

  update(dt) {
    if (!this.alive) return;
    if (this.wobT > 0) {
      this.wobT -= dt * 1000;
      this.img.setAngle(Math.sin(this.wobT / 30) * 2);
    } else this.img.setAngle(0);
  }
}
