// Bandit Beetle: a little masked beetle. Wanders, and when Garuda comes close it stops, wiggles,
// then dashes at him and scurries off. Carries the Wind rune.

import { Enemy } from './Enemy.js';
import { TEX_RES } from './textures.js';

export class BanditBeetle extends Enemy {
  constructor(scene, spawn, stats) {
    super(scene, spawn, stats, { texture: 'bandit-beetle', w: 84, h: 56, scale: 0.8 / TEX_RES, spriteOffsetY: 4 });
    this.mode = 'walk';
    this.modeT = 0;
  }

  think(dt, time, heroes, onGround) {
    const b = this.body.body;
    const hero = heroes && heroes[0];
    this.modeT -= dt * 1000;
    const near = hero && !hero.fainted && Math.abs(hero.x - this.x) < this.stats.sight && Math.abs(hero.y - this.y) < 160;
    if (this.mode === 'walk') {
      const half = this.stats.patrol / 2;
      if (this.x < this.spawn.x - half || b.blocked.left) this.dir = 1;
      if (this.x > this.spawn.x + half || b.blocked.right) this.dir = -1;
      b.velocity.x = this.dir * this.stats.speed;
      if (near && onGround && this.modeT <= 0) { this.mode = 'ready'; this.modeT = 450; this.dir = Math.sign(hero.x - this.x) || 1; }
    } else if (this.mode === 'ready') {
      b.velocity.x = 0;
      if (this.modeT <= 0) { this.mode = 'dash'; this.modeT = 520; b.velocity.x = this.dir * this.stats.dashSpeed; }
    } else if (this.mode === 'dash') {
      b.velocity.x = this.dir * this.stats.dashSpeed;
      if (this.modeT <= 0 || b.blocked.left || b.blocked.right) { this.mode = 'walk'; this.modeT = 1600; this.dir = -this.dir; }
    }
  }

  draw(time) {
    super.draw(time);
    if (this.frozen) { this.sprite.setAngle(0); return; }
    if (this.mode === 'ready') this.sprite.x += Math.sin(time / 25) * 3;
    if (this.mode === 'dash') this.sprite.setAngle(this.dir * 6); else this.sprite.setAngle(0);
  }
}
