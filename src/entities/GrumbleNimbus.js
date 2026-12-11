// Grumble Nimbus: the Cloud Kingdom boss. A giant grumpy rain cloud.
// Pattern: float over Garuda → rain → get tired and sink low (safe to touch, easy to hit) → rise →
// float → lightning strikes (warning circle first) → tired → … Splits off Storm Puffs at set HP.
// Stats: data/bosses.json. Works with the normal combat code (alive, bounds(), hit()).

import { hitResult } from '../systems/rules.js';
import { TEX_RES } from './textures.js';
import { sfx } from '../core/audio.js';

const W = 300, H = 190;
const PLAN = ['float', 'rain', 'tired', 'rise', 'float', 'lightning', 'tired', 'rise'];

export class GrumbleNimbus {
  constructor(scene, spec, stats) {
    this.scene = scene;
    this.stats = stats;
    this.arenaL = spec.arenaX + 230;
    this.arenaR = scene.place.width - 230;
    this.x = spec.x;
    this.y = -260;
    this.hp = stats.hp;
    this.maxHp = stats.hp;
    this.alive = true;
    this.frozen = false;
    this.frozenMs = 0;
    this.stunT = 0;
    this.flashT = 0;
    this.slowT = 0;
    this.state = 'intro';
    this.stateT = 0;
    this.step = -1;
    this.drops = [];
    this.strikesLeft = 0;
    this.strikeX = 0;
    this.splitDone = new Set();
    this.sprite = scene.add.image(this.x, this.y, 'nimbus').setDepth(9).setScale(1 / TEX_RES);
    this.zap = scene.add.graphics().setDepth(13);
    this.publish();
  }

  get harmless() { return this.state === 'tired' || this.state === 'intro' || this.state === 'defeated'; }

  bounds() {
    return new Phaser.Geom.Rectangle(this.x - W / 2, this.y - H / 2, W, H);
  }

  publish() {
    this.scene.registry.set('boss', this.alive ? { name: this.stats.name, hp: this.hp, max: this.maxHp } : null);
  }

  hit(attack, fromX) {
    if (!this.alive || this.state === 'intro') return { defeated: false, shatter: false };
    const res = hitResult(attack, { hp: this.hp, frozenMs: 0 });
    // tired = open: hits count double
    const dmg = this.state === 'tired' ? res.damage * 2 : res.damage;
    this.hp = Math.max(0, this.hp - dmg);
    this.flashT = 140;
    if (attack.kind === 'frost') this.slowT = 1500;
    this.publish();
    for (const at of this.stats.puffsAtHp) {
      if (this.hp <= at && !this.splitDone.has(at) && this.hp > 0) { this.splitDone.add(at); this.split(); }
    }
    if (this.hp <= 0) { this.defeat(); return { defeated: true, shatter: false }; }
    void fromX;
    return { defeated: false, shatter: false };
  }

  split() {
    sfx('roar');
    this.scene.cameras.main.shake(260, 0.008);
    for (const dx of [-140, 140]) {
      const e = this.scene.spawnEnemy('stormPuff', { x: Phaser.Math.Clamp(this.x + dx, this.arenaL, this.arenaR), y: this.y + 40 }, { respawnMs: 0, heartChance: 0.6 });
      e.fromBoss = true;
    }
  }

  defeat() {
    this.alive = false;
    this.state = 'defeated';
    this.zap.clear();
    this.drops.forEach((d) => d.img.destroy());
    this.drops = [];
    this.publish();
    sfx('bossDown');
    this.scene.cameras.main.shake(700, 0.012);
    for (let i = 0; i < 6; i++) {
      this.scene.time.delayedCall(i * 160, () => this.scene.sparks.explode(16, this.x + Phaser.Math.Between(-120, 120), this.y + Phaser.Math.Between(-70, 70)));
    }
    this.scene.tweens.add({
      targets: this.sprite, alpha: 0, scale: this.sprite.scale * 1.4, angle: 12, duration: 1100, ease: 'Quad.easeIn',
      onComplete: () => this.sprite.destroy(),
    });
    this.scene.time.delayedCall(900, () => this.scene.events.emit('bossDefeated', this));
  }

  setState(s) {
    this.state = s;
    this.stateT = 0;
    this.sprite.setTexture(s === 'tired' ? 'nimbus-tired' : 'nimbus');
    if (s === 'rain') sfx('rain');
    if (s === 'lightning') { this.strikesLeft = this.stats.strikes; this.warnT = 0; this.strikeX = null; }
    if (s === 'tired') sfx('bump');
  }

  next() {
    this.step = (this.step + 1) % PLAN.length;
    this.setState(PLAN[this.step]);
  }

  update(dt, time, heroes) {
    const ms = dt * 1000;
    this.flashT = Math.max(0, this.flashT - ms);
    this.slowT = Math.max(0, this.slowT - ms);
    this.updateDrops(dt, heroes);
    if (!this.alive) return;
    const hero = heroes[0];
    const speed = this.stats.speed * (this.slowT > 0 ? 0.5 : 1);
    this.stateT += ms * (this.slowT > 0 ? 0.6 : 1);
    const toward = (tx, ty, k) => {
      this.x += Phaser.Math.Clamp(tx - this.x, -speed * k * dt, speed * k * dt);
      this.y += (ty - this.y) * Math.min(1, dt * 3);
    };
    const bob = Math.sin(time / 300) * 10;

    switch (this.state) {
      case 'intro':
        this.y += (this.stats.floatY - this.y) * Math.min(1, dt * 2.2);
        if (this.stateT > 1600) { sfx('roar'); this.next(); }
        break;
      case 'float':
        toward(Phaser.Math.Clamp(hero.x, this.arenaL, this.arenaR), this.stats.floatY + bob, 1.4);
        if (this.stateT > 1400) this.next();
        break;
      case 'rain':
        toward(Phaser.Math.Clamp(hero.x, this.arenaL, this.arenaR), this.stats.floatY + bob, 0.7);
        this.rainT = (this.rainT || 0) - ms;
        if (this.rainT <= 0) {
          this.rainT = this.stats.rainEveryMs;
          this.drops.push({ img: this.scene.add.image(this.x + Phaser.Math.Between(-130, 130), this.y + 70, 'raindrop').setDepth(11).setScale(1.2 / TEX_RES), vy: 380 });
        }
        if (this.stateT > this.stats.rainMs) this.next();
        break;
      case 'tired':
        toward(this.x, this.stats.tiredY + Math.sin(time / 500) * 6, 0);
        if (this.stateT > this.stats.tiredMs) this.next();
        break;
      case 'rise':
        toward(this.x, this.stats.floatY, 0);
        if (this.stateT > 900) this.next();
        break;
      case 'lightning':
        toward(this.x, this.stats.floatY + bob, 0.4);
        this.updateLightning(ms, hero);
        break;
      default:
        break;
    }

    // touching the cloud hurts (not when tired)
    if (!this.harmless && !hero.fainted) {
      const hb = hero.body.body;
      const hr = new Phaser.Geom.Rectangle(hb.x + 10, hb.y + 10, hb.width - 20, hb.height - 14);
      if (Phaser.Geom.Intersects.RectangleToRectangle(hr, this.bounds())) hero.hurt(this.x);
    }

    this.sprite.setPosition(this.x, this.y);
    const squash = this.state === 'tired' ? 1 + Math.sin(time / 180) * 0.04 : 1 + Math.sin(time / 300) * 0.02;
    this.sprite.setScale((1 / TEX_RES) * squash, (1 / TEX_RES) / squash);
    if (this.flashT > 0) this.sprite.setTint(0xff9a9a); else if (this.slowT > 0) this.sprite.setTint(0xb8dcff); else this.sprite.clearTint();
  }

  updateLightning(ms, hero) {
    this.zap.clear();
    if (this.strikeX === null) {
      if (this.strikesLeft <= 0) { this.next(); return; }
      this.strikeX = hero.x;
      // the bolt stops at the first cloud under the boss: hiding under a cloud keeps Garuda safe
      this.strikeY = this.scene.surfaceBelow(this.strikeX, this.y + 100);
      this.warnT = this.stats.strikeWarnMs;
      this.boltT = 0;
    }
    if (this.warnT > 0) {
      this.warnT -= ms;
      const blink = Math.floor(this.warnT / 100) % 2 === 0;
      this.zap.fillStyle(0xffe066, blink ? 0.75 : 0.35);
      this.zap.fillEllipse(this.strikeX, this.strikeY + 4, 120, 28);
      this.zap.lineStyle(4, 0xffe066, 0.5);
      this.zap.lineBetween(this.strikeX, this.y + 90, this.strikeX, this.strikeY - 10);
      if (this.warnT <= 0) {
        this.boltT = 200;
        sfx('thunder');
        this.scene.cameras.main.shake(160, 0.006);
        const hb = hero.body.body;
        const onThatSurface = hb.bottom > this.strikeY - 170 && hb.bottom < this.strikeY + 12;
        if (Math.abs(hero.x - this.strikeX) < 64 && onThatSurface && !hero.fainted) hero.hurt(this.strikeX + (hero.x < this.strikeX ? 1 : -1));
      }
      return;
    }
    if (this.boltT > 0) {
      this.boltT -= ms;
      const pts = [{ x: this.x, y: this.y + 80 }];
      const steps = 7;
      for (let i = 1; i < steps; i++) {
        const k = i / steps;
        pts.push({ x: Phaser.Math.Linear(this.x, this.strikeX, k) + Phaser.Math.Between(-26, 26), y: Phaser.Math.Linear(this.y + 80, this.strikeY, k) });
      }
      pts.push({ x: this.strikeX, y: this.strikeY });
      this.zap.lineStyle(16, 0xffe066, 0.5); this.zap.strokePoints(pts);
      this.zap.lineStyle(7, 0xffffff, 1); this.zap.strokePoints(pts);
      this.zap.fillStyle(0xfff3a8, 0.8); this.zap.fillEllipse(this.strikeX, this.strikeY, 150, 34);
      if (this.boltT <= 0) { this.strikesLeft -= 1; this.strikeX = null; this.zap.clear(); }
    }
  }

  updateDrops(dt, heroes) {
    const hero = heroes[0];
    for (const d of this.drops) {
      const prevY = d.img.y;
      d.vy += 900 * dt;
      d.img.y += d.vy * dt;
      const floor = this.scene.surfaceBelow(d.img.x, prevY);
      if (!hero.fainted && Math.abs(d.img.x - hero.x) < 40 && Math.abs(d.img.y - hero.y) < 50) {
        hero.hurt(d.img.x);
        d.dead = true;
      }
      if (d.img.y > floor) {
        d.dead = true;
        this.scene.puffs.explode(2, d.img.x, floor - 4);
      }
      if (d.dead) d.img.destroy();
    }
    this.drops = this.drops.filter((d) => !d.dead);
  }

  destroy() {
    this.alive = false;
    this.zap.destroy();
    this.drops.forEach((d) => d.img.destroy());
    this.drops = [];
    if (this.sprite.active) this.sprite.destroy();
    this.scene.registry.set('boss', null);
  }
}
