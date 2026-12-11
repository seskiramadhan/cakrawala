// Sticky Taffy: a slow, stretchy blob of warm caramel that oozes back and forth. Carries the Fire rune.

import { Enemy } from './Enemy.js';
import { TEX_RES } from './textures.js';

export class StickyTaffy extends Enemy {
  constructor(scene, spawn, stats) {
    super(scene, spawn, stats, { texture: 'sticky-taffy', w: 90, h: 64, scale: 0.8 / TEX_RES, spriteOffsetY: 6 });
  }

  think() {
    const b = this.body.body;
    const half = this.stats.patrol / 2;
    if (this.x < this.spawn.x - half || b.blocked.left) this.dir = 1;
    if (this.x > this.spawn.x + half || b.blocked.right) this.dir = -1;
    // oozes in little surges
    const surge = 0.5 + 0.5 * Math.max(0, Math.sin(this.scene.time.now / 260 + this.spawn.x));
    b.velocity.x = this.dir * this.stats.speed * (0.4 + surge);
  }

  draw(time) {
    super.draw(time);
    if (this.frozen) return;
    const st = Math.sin(time / 260 + this.spawn.x) * 0.1;
    this.sprite.scaleX *= 1 + st;
    this.sprite.scaleY *= 1 - st;
  }
}
