// Things lying in the world: rune orbs (take with the action button) and hearts (touch to collect).

import { TEX_RES } from './textures.js';

const ORB_LIFE_MS = 9000;

export class RuneOrb {
  constructor(scene, x, y, rune) {
    this.scene = scene;
    this.rune = rune;
    this.x = x;
    this.baseY = y;
    this.life = ORB_LIFE_MS;
    this.alive = true;
    this.img = scene.add.image(x, y, `rune-orb-${rune}`).setDepth(12).setScale(0);
    scene.tweens.add({ targets: this.img, scale: 0.9 / TEX_RES, duration: 260, ease: 'Back.easeOut' });
  }

  get y() { return this.img.y; }

  update(dt, time) {
    if (!this.alive) return;
    this.life -= dt * 1000;
    this.img.y = this.baseY + Math.sin(time / 300 + this.x) * 8;
    this.img.rotation = Math.sin(time / 500) * 0.12;
    this.img.setAlpha(this.life < 2500 && Math.floor(this.life / 120) % 2 === 0 ? 0.35 : 1);
    if (this.life <= 0) this.destroy();
  }

  destroy() {
    if (!this.alive) return;
    this.alive = false;
    this.img.destroy();
  }
}

export class HeartPickup {
  constructor(scene, x, y) {
    this.scene = scene;
    this.alive = true;
    this.life = 10000;
    this.img = scene.add.image(x, y, 'heart').setDepth(12).setScale(0.75 / TEX_RES);
    this.vy = -420;
    this.y0 = y;
    this.groundY = scene.place.groundY - 24;
    this.landed = false;
  }

  get x() { return this.img.x; }
  get y() { return this.img.y; }

  update(dt, time) {
    if (!this.alive) return;
    this.life -= dt * 1000;
    if (!this.landed) {
      this.vy += 1600 * dt;
      this.img.y += this.vy * dt;
      if (this.img.y >= this.groundY && this.vy > 0) { this.img.y = this.groundY; this.landed = true; }
    } else {
      this.img.y = this.groundY + Math.sin(time / 260) * 4;
    }
    this.img.setAlpha(this.life < 2500 && Math.floor(this.life / 120) % 2 === 0 ? 0.35 : 1);
    if (this.life <= 0) this.destroy();
  }

  destroy() {
    if (!this.alive) return;
    this.alive = false;
    this.img.destroy();
  }
}

// Wind gust shot by the Wind rune.
export class WindGust {
  constructor(scene, x, y, dir, attack) {
    this.scene = scene;
    this.attack = attack;
    this.dir = dir;
    this.alive = true;
    this.travel = 0;
    this.img = scene.add.image(x, y, 'gust').setDepth(12).setScale((0.9 / TEX_RES) * dir, 0.9 / TEX_RES);
  }

  get x() { return this.img.x; }
  get y() { return this.img.y; }

  bounds() {
    return new Phaser.Geom.Rectangle(this.img.x - 40, this.img.y - 28, 80, 56);
  }

  update(dt) {
    if (!this.alive) return;
    const step = this.attack.speed * dt;
    this.img.x += step * this.dir;
    this.travel += step;
    this.img.y += Math.sin(this.travel / 30) * 1.5;
    this.img.setAlpha(1 - Math.max(0, this.travel - this.attack.range * 0.7) / (this.attack.range * 0.3));
    if (this.travel >= this.attack.range) this.destroy();
  }

  destroy() {
    if (!this.alive) return;
    this.alive = false;
    this.img.destroy();
  }
}
