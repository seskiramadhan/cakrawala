// Storm Puff: a small grumpy cloud that patrols back and forth. Carries the Wind rune.

import { Enemy } from './Enemy.js';

export class StormPuff extends Enemy {
  constructor(scene, spawn, stats) {
    super(scene, spawn, stats, { texture: 'storm-puff', w: 92, h: 70, scale: 0.82 });
  }

  think() {
    const b = this.body.body;
    const half = this.stats.patrol / 2;
    if (this.x < this.spawn.x - half || b.blocked.left) this.dir = 1;
    if (this.x > this.spawn.x + half || b.blocked.right) this.dir = -1;
    b.velocity.x = this.dir * this.stats.speed;
  }
}
