// Drizzle Drop: a bouncy raindrop that hops toward Garuda when he is near. Carries the Frost rune.

import { Enemy } from './Enemy.js';
import { TEX_RES } from './textures.js';

export class DrizzleDrop extends Enemy {
  constructor(scene, spawn, stats) {
    super(scene, spawn, stats, { texture: 'drizzle-drop', w: 70, h: 80, scale: 0.78 / TEX_RES, spriteOffsetY: 6 });
    this.hopT = 600 + Math.random() * 600;
  }

  think(dt, time, heroes, onGround) {
    const b = this.body.body;
    if (!onGround) return;
    b.velocity.x *= 0.8;
    this.hopT -= dt * 1000;
    if (this.hopT > 0) return;
    const hero = heroes && heroes[0];
    const near = hero && Math.abs(hero.x - this.x) < this.stats.sight;
    this.dir = near ? Math.sign(hero.x - this.x) || 1 : (Math.abs(this.x - this.spawn.x) > this.stats.patrol / 2 ? Math.sign(this.spawn.x - this.x) : this.dir);
    b.setVelocity(this.dir * this.stats.speed, -this.stats.hop);
    this.hopT = near ? this.stats.hopMs * 0.7 : this.stats.hopMs;
  }

  draw(time) {
    super.draw(time);
    // squash on the ground, stretch in the air
    if (this.frozen) return;
    const vy = this.body.body.velocity.y;
    const st = Phaser.Math.Clamp(-vy / 2200, -0.15, 0.2);
    this.sprite.scaleX *= 1 - st;
    this.sprite.scaleY *= 1 + st;
  }
}
