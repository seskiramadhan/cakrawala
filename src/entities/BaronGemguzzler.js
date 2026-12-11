// Baron Gemguzzler: the Glitter Market boss. A greedy toad in a top hat, riding a balloon
// with a basket full of stolen gems.
// Pattern: float over Garuda → coin shower → aim (his shadow blinks under him) → slam down →
// tired on the ground, balloon popped (safe to touch, hits count double) → balloon refills, rise →
// float → throws gems in arcs → aim → slam → tired → … Splits off Sticky Taffies at set HP.
// Stats: data/bosses.json. Works with the normal combat code (alive, bounds(), hit()).

import { hitResult } from '../systems/rules.js';
import { TEX_RES } from './textures.js';
import { sfx } from '../core/audio.js';

const W = 230, H = 200;         // the toad and basket (the balloon above can't be hit)
const ORIGIN_Y = 310 / 420;     // where the toad and basket centre sits in the picture
const PLAN = ['float', 'coins', 'aim', 'slam', 'tired', 'rise', 'float', 'gems', 'aim', 'slam', 'tired', 'rise'];

export class BaronGemguzzler {
  constructor(scene, spec, stats) {
    this.scene = scene;
    this.stats = stats;
    this.arenaL = spec.arenaX + 220;
    this.arenaR = scene.place.width - 220;
    this.groundY = scene.place.groundY - H / 2;
    this.x = spec.x;
    this.y = -300;
    this.vy = 0;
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
    this.shots = [];
    this.splitDone = new Set();
    this.sprite = scene.add.image(this.x, this.y, 'baron').setOrigin(0.5, ORIGIN_Y).setDepth(9).setScale(1 / TEX_RES);
    this.mark = scene.add.graphics().setDepth(6);
    this.publish();
  }

  get harmless() { return this.state === 'tired' || this.state === 'intro' || this.state === 'defeated'; }

  bounds() {
    return new Phaser.Geom.Rectangle(this.x - W / 2, this.y - H / 2, W, H);
  }

  publish() {
    this.scene.registry.set('boss', this.alive ? { name: this.stats.name, hp: this.hp, max: this.maxHp } : null);
  }

  hit(attack) {
    if (!this.alive || this.state === 'intro') return { defeated: false, shatter: false };
    const res = hitResult(attack, { hp: this.hp, frozenMs: 0 });
    const dmg = this.state === 'tired' ? res.damage * 2 : res.damage;
    this.hp = Math.max(0, this.hp - dmg);
    this.flashT = 140;
    if (attack.kind === 'frost') this.slowT = 1500;
    this.publish();
    for (const at of this.stats.puffsAtHp) {
      if (this.hp <= at && !this.splitDone.has(at) && this.hp > 0) { this.splitDone.add(at); this.split(); }
    }
    if (this.hp <= 0) { this.defeat(); return { defeated: true, shatter: false }; }
    return { defeated: false, shatter: false };
  }

  split() {
    sfx('roar');
    this.scene.cameras.main.shake(260, 0.008);
    for (const dx of [-160, 160]) {
      const x = Phaser.Math.Clamp(this.x + dx, this.arenaL, this.arenaR);
      const e = this.scene.spawnEnemy(this.stats.splitType, { x, y: Math.min(this.y + 40, this.groundY) }, { respawnMs: 0, heartChance: 0.6 });
      e.fromBoss = true;
    }
  }

  defeat() {
    this.alive = false;
    this.state = 'defeated';
    this.mark.clear();
    this.shots.forEach((d) => d.img.destroy());
    this.shots = [];
    this.publish();
    sfx('bossDown');
    this.scene.cameras.main.shake(700, 0.012);
    for (let i = 0; i < 6; i++) {
      this.scene.time.delayedCall(i * 160, () => this.scene.sparks.explode(16, this.x + Phaser.Math.Between(-110, 110), this.y + Phaser.Math.Between(-120, 60)));
    }
    this.scene.tweens.add({
      targets: this.sprite, alpha: 0, y: this.sprite.y - 320, angle: -16, duration: 1300, ease: 'Quad.easeIn',
      onComplete: () => this.sprite.destroy(),
    });
    this.scene.time.delayedCall(900, () => this.scene.events.emit('bossDefeated', this));
  }

  setState(s) {
    this.state = s;
    this.stateT = 0;
    this.sprite.setTexture(s === 'tired' ? 'baron-tired' : 'baron');
    if (s === 'coins') { this.shotT = 0; sfx('coin'); }
    if (s === 'gems') { this.shotT = 300; this.gemsLeft = this.stats.gems; }
    if (s === 'slam') this.vy = 0;
    if (s === 'rise') sfx('freeze');
  }

  next() {
    this.step = (this.step + 1) % PLAN.length;
    this.setState(PLAN[this.step]);
  }

  update(dt, time, heroes) {
    const ms = dt * 1000;
    this.flashT = Math.max(0, this.flashT - ms);
    this.slowT = Math.max(0, this.slowT - ms);
    this.updateShots(dt, heroes);
    if (!this.alive) return;
    const hero = heroes[0];
    const slow = this.slowT > 0 ? 0.55 : 1;
    const speed = this.stats.speed * slow;
    this.stateT += ms * (this.slowT > 0 ? 0.6 : 1);
    const toward = (tx, ty, k) => {
      this.x += Phaser.Math.Clamp(tx - this.x, -speed * k * dt, speed * k * dt);
      this.y += (ty - this.y) * Math.min(1, dt * 3);
    };
    const bob = Math.sin(time / 320) * 12;
    const hx = Phaser.Math.Clamp(hero.x, this.arenaL, this.arenaR);
    this.mark.clear();

    switch (this.state) {
      case 'intro':
        this.y += (this.stats.floatY - this.y) * Math.min(1, dt * 2);
        if (this.stateT > 1700) { sfx('roar'); this.next(); }
        break;
      case 'float':
        toward(hx, this.stats.floatY + bob, 1.3);
        if (this.stateT > 1300) this.next();
        break;
      case 'coins':
        toward(hx, this.stats.floatY + bob, 0.6);
        this.shotT -= ms;
        if (this.shotT <= 0) {
          this.shotT = this.stats.coinEveryMs;
          this.shoot('coin', this.x + Phaser.Math.Between(-110, 110), this.y + 80, Phaser.Math.Between(-40, 40), -120);
        }
        if (this.stateT > this.stats.coinsMs) this.next();
        break;
      case 'gems':
        toward(this.x, this.stats.floatY + bob, 0);
        this.shotT -= ms;
        if (this.shotT <= 0 && this.gemsLeft > 0) {
          this.gemsLeft -= 1;
          this.shotT = 600;
          // lob a gem so it lands near Garuda
          const dx = hero.x - this.x;
          sfx('coin');
          this.shoot('gem', this.x, this.y + 40, Phaser.Math.Clamp(dx / 1.1, -520, 520), -380);
        }
        if (this.gemsLeft <= 0 && this.shotT <= 0) this.next();
        break;
      case 'aim': {
        toward(hx, this.stats.floatY - 30, 2.2);
        // his shadow blinks on the ground where he will land
        const floor = this.scene.place.groundY;
        const blink = Math.floor(this.stateT / 110) % 2 === 0;
        this.mark.fillStyle(0x2a1e2e, blink ? 0.45 : 0.22);
        this.mark.fillEllipse(this.x, floor + 4, 230, 40);
        if (this.stateT > this.stats.aimMs) this.next();
        break;
      }
      case 'slam':
        this.vy += 3200 * dt;
        this.y += this.vy * dt;
        if (this.y >= this.groundY) {
          this.y = this.groundY;
          sfx('thunder');
          this.scene.cameras.main.shake(260, 0.012);
          this.scene.puffs.explode(14, this.x, this.scene.place.groundY - 6);
          // the landing shakes the ground nearby
          const hb = hero.body.body;
          if (!hero.fainted && Math.abs(hero.x - this.x) < 190 && hb.bottom > this.scene.place.groundY - 30) hero.hurt(this.x);
          this.next();
        }
        break;
      case 'tired':
        this.y = this.groundY;
        if (this.stateT > this.stats.tiredMs) this.next();
        break;
      case 'rise':
        toward(this.x, this.stats.floatY, 0);
        if (this.stateT > 1000) this.next();
        break;
      default:
        break;
    }

    // touching him hurts (not when he is tired on the ground)
    if (!this.harmless && !hero.fainted) {
      const hb = hero.body.body;
      const hr = new Phaser.Geom.Rectangle(hb.x + 10, hb.y + 10, hb.width - 20, hb.height - 14);
      if (Phaser.Geom.Intersects.RectangleToRectangle(hr, this.bounds())) hero.hurt(this.x);
    }

    this.sprite.setPosition(this.x, this.y);
    const squash = this.state === 'tired' ? 1 + Math.sin(time / 160) * 0.05 : 1 + Math.sin(time / 320) * 0.02;
    this.sprite.setScale((1 / TEX_RES) * squash, (1 / TEX_RES) / squash);
    this.sprite.setAngle(this.state === 'tired' ? 0 : Math.sin(time / 500) * 3);
    if (this.flashT > 0) this.sprite.setTint(0xff9a9a); else if (this.slowT > 0) this.sprite.setTint(0xb8dcff); else this.sprite.clearTint();
  }

  shoot(tex, x, y, vx, vy) {
    const img = this.scene.add.image(x, y, tex).setDepth(11).setScale(1 / TEX_RES);
    this.shots.push({ img, vx, vy });
  }

  // coins and gems fall and land on the first surface below (clouds and stalls too)
  updateShots(dt, heroes) {
    const hero = heroes[0];
    for (const d of this.shots) {
      const prevY = d.img.y;
      d.vy += 900 * dt;
      d.img.x += d.vx * dt;
      d.img.y += d.vy * dt;
      d.img.angle += d.vx * dt * 0.8 + 4;
      const floor = this.scene.surfaceBelow(d.img.x, prevY);
      if (!hero.fainted && Math.abs(d.img.x - hero.x) < 40 && Math.abs(d.img.y - hero.y) < 50) {
        hero.hurt(d.img.x);
        d.dead = true;
      }
      if (d.img.y > floor) {
        d.dead = true;
        this.scene.stars.explode(3, d.img.x, floor - 6);
      }
      if (d.dead) d.img.destroy();
    }
    this.shots = this.shots.filter((d) => !d.dead);
  }

  destroy() {
    this.alive = false;
    this.mark.destroy();
    this.shots.forEach((d) => d.img.destroy());
    this.shots = [];
    if (this.sprite.active) this.sprite.destroy();
    this.scene.registry.set('boss', null);
  }
}
