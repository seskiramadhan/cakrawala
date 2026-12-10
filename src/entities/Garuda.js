// Garuda: the hero. Physics lives on an invisible body; the paper-doll rig (GarudaRig)
// follows it, so wings, feet, cape and crest can move without disturbing collisions.

import { GarudaRig } from './GarudaRig.js';
import { attackFor, changeHearts } from '../systems/rules.js';
import { sfx } from '../core/audio.js';

// Input used while Garuda is frozen (talking, leaving a place): nothing pressed.
const NO_INPUT = { down: {}, pressed: {}, released: {} };

export const GARUDA = {
  height: 112,          // shown height in world units
  bodyW: 74, bodyH: 92,
  runSpeed: 380,
  accelGround: 3200, accelAir: 2200, friction: 3400,
  jumpSpeed: 1000,
  flapSpeed: 820,       // second jump in the air (base rune: flap jump)
  jumpCut: 0.45,        // releasing jump early makes a short hop
  maxFall: 1150,
  coyoteMs: 100, bufferMs: 130,
  attackMs: 260, attackActive: [50, 180], attackCooldownMs: 90,
  hitW: 120, hitH: 96, hitReach: 62,
  hurtMs: 900,
};

export class Garuda {
  constructor(scene, x, y, player) {
    this.scene = scene;
    this.player = player;
    const C = GARUDA;

    this.body = scene.add.zone(x, y, C.bodyW, C.bodyH);
    scene.physics.add.existing(this.body);
    this.body.body.setMaxVelocity(C.runSpeed * 2, C.maxFall).setCollideWorldBounds(true);

    this.rig = new GarudaRig(scene, x, y + C.bodyH / 2, C.height).setDepth(10);

    this.swoosh = scene.add.graphics().setDepth(11);

    this.facing = 1;
    this.squash = { x: 1, y: 1 };
    this.coyote = 0;
    this.buffer = 0;
    this.flapsLeft = 1;
    this.attackT = -1;
    this.attackCool = 0;
    this.hitThisSwing = new Set();
    this.hurtT = 0;
    this.wasOnGround = false;
    this.frozen = false;        // true while talking or leaving a place
    this.attackLocked = false;  // true when the action button means "talk" instead of "peck"

    // runes and health
    this.runes = scene.cache.json.get('runes');
    this.rune = 'base';
    this.maxHearts = 3;
    this.hearts = this.maxHearts;
    this.dashT = 0;
    this.shot = false;
    this.fainted = false;
  }

  get runeDef() { return this.runes[this.rune] || this.runes.base; }
  get attack() { return attackFor(this.runes, this.rune); }

  setRune(id, silent = false) {
    if (!this.runes[id]) id = 'base';
    const old = this.rune;
    this.rune = id;
    this.rig.setForm(this.runes[id].form);
    if (!silent && old !== id) {
      this.punch(1.35, 0.7);
      this.scene.events.emit('runeChanged', this, id, old);
    }
  }

  setHearts(n) {
    this.hearts = changeHearts(n, this.maxHearts, 0);
    this.scene.events.emit('heartsChanged', this);
  }

  heal(n = 1) {
    this.setHearts(this.hearts + n);
  }

  faint() {
    this.fainted = true;
    this.frozen = true;
    this.attackT = -1;
    this.dashT = 0;
    this.body.body.allowGravity = true;
    this.body.body.setVelocity(0, -300);
    this.scene.events.emit('faint', this);
  }

  revive(x, y) {
    this.body.body.reset(x, y);
    this.fainted = false;
    this.frozen = false;
    this.hurtT = 1200;
    this.setRune('base', true);
    this.setHearts(this.maxHearts);
  }

  get x() { return this.body.x; }
  get y() { return this.body.y; }
  get onGround() { return this.body.body.blocked.down || this.body.body.touching.down; }
  get attacking() { return this.attackT >= 0; }

  // Hitbox of the current attack (peck / frost blade / fire dash), or null.
  attackBox() {
    const C = GARUDA;
    const atk = this.attack;
    if (atk.type === 'dash') {
      if (this.dashT <= 0) return null;
      const b = this.body.body;
      return new Phaser.Geom.Rectangle(b.x - 24, b.y - 10, b.width + 48, b.height + 20);
    }
    if (atk.type !== 'melee') return null;
    if (!this.attacking || this.attackT < C.attackActive[0] || this.attackT > C.attackActive[1]) return null;
    const cx = this.x + this.facing * atk.reach;
    return new Phaser.Geom.Rectangle(cx - atk.w / 2, this.y - atk.h / 2, atk.w, atk.h);
  }

  update(dt) {
    const C = GARUDA;
    const a = this.frozen ? NO_INPUT : this.player.controls;
    const b = this.body.body;
    const ms = dt * 1000;
    const ground = this.onGround;

    // landing
    if (ground && !this.wasOnGround) {
      this.flapsLeft = 1;
      this.punch(1.25, 0.78);
      if (this.lastVy > 350) sfx('land');
    }
    this.wasOnGround = ground;
    this.coyote = ground ? C.coyoteMs : Math.max(0, this.coyote - ms);
    this.buffer = a.pressed.jump ? C.bufferMs : Math.max(0, this.buffer - ms);

    // run
    const dir = (a.down.right ? 1 : 0) - (a.down.left ? 1 : 0);
    const hurt = this.hurtT > C.hurtMs - 250;
    if (this.dashT > 0) {
      // fire dash: shoot forward, no gravity
      this.dashT -= ms;
      b.velocity.x = this.facing * this.attack.speed;
      b.velocity.y = 0;
      if (this.dashT <= 0) { b.allowGravity = true; b.velocity.x *= 0.35; }
    } else if (dir !== 0 && !hurt) {
      if (!this.attacking) this.facing = dir;
      const accel = ground ? C.accelGround : C.accelAir;
      b.velocity.x = Phaser.Math.Clamp(b.velocity.x + dir * accel * dt, -C.runSpeed, C.runSpeed);
    } else if (ground) {
      const f = C.friction * dt;
      b.velocity.x = Math.abs(b.velocity.x) <= f ? 0 : b.velocity.x - Math.sign(b.velocity.x) * f;
    }

    // jump, flap
    if (this.buffer > 0 && this.coyote > 0) {
      b.velocity.y = -C.jumpSpeed;
      this.buffer = 0; this.coyote = 0;
      this.punch(0.8, 1.25);
      sfx('jump');
    } else if (a.pressed.jump && !ground && this.coyote <= 0 && this.flapsLeft > 0) {
      b.velocity.y = -C.flapSpeed;
      this.flapsLeft -= 1;
      this.buffer = 0;
      this.punch(1.2, 0.85);
      this.rig.flap();
      sfx('flap');
      this.scene.events.emit('puff', this.x, this.y + C.bodyH / 2);
    }
    if (a.released.jump && b.velocity.y < -300) b.velocity.y *= C.jumpCut;
    // wind rune: hold jump while falling to glide
    const glide = this.runeDef.glide;
    if (glide && !ground && a.down.jump && b.velocity.y > glide) {
      b.velocity.y = glide;
      this.gliding = true;
    } else {
      this.gliding = false;
    }

    // attack
    this.attackCool = Math.max(0, this.attackCool - ms);
    if (a.pressed.attack && !this.attackLocked && !this.attacking && this.attackCool <= 0) {
      this.attackT = 0;
      this.shot = false;
      this.hitThisSwing.clear();
      if (dir !== 0) this.facing = dir;
      const atk = this.attack;
      sfx(atk.kind);
      if (atk.type === 'dash') {
        this.dashT = atk.ms;
        b.allowGravity = false;
        this.punch(1.3, 0.8);
      }
    }
    if (this.attacking) {
      this.attackT += ms;
      const atk = this.attack;
      if (atk.type === 'projectile' && !this.shot && this.attackT >= C.attackActive[0]) {
        this.shot = true;
        this.scene.events.emit('shoot', this, this.x + this.facing * 50, this.y - 6, this.facing, atk);
      }
      if (this.attackT >= C.attackMs) {
        this.attackT = -1;
        this.attackCool = C.attackCooldownMs;
      }
    }

    this.hurtT = Math.max(0, this.hurtT - ms);
    this.lastVy = b.velocity.y;
    this.draw(dt, ground, dir);
  }

  hurt(fromX, damage = 1) {
    if (this.hurtT > 0 || this.fainted || this.dashT > 0) return false;
    this.hurtT = GARUDA.hurtMs;
    const b = this.body.body;
    b.velocity.x = Math.sign(this.x - fromX || 1) * 420;
    b.velocity.y = -520;
    this.punch(1.3, 0.75);
    sfx('hurt');
    this.setHearts(this.hearts - damage);
    if (this.hearts <= 0) this.faint();
    return true;
  }

  punch(sx, sy) {
    this.squash.x = sx; this.squash.y = sy;
  }

  draw(dt, ground, dir) {
    const C = GARUDA;
    // ease squash back to 1
    const k = 1 - Math.pow(0.0005, dt);
    this.squash.x += (1 - this.squash.x) * k;
    this.squash.y += (1 - this.squash.y) * k;

    const b = this.body.body;
    let sx = this.squash.x, sy = this.squash.y;
    if (!ground) {
      // stretch going up, round when falling
      const st = Phaser.Math.Clamp(-b.velocity.y / 2400, -0.1, 0.12);
      sx *= 1 - st; sy *= 1 + st;
    }
    const moving = ground && (dir !== 0 || Math.abs(b.velocity.x) > 40);
    this.rig.update({
      x: this.x, y: this.y + C.bodyH / 2 + 2,
      facing: this.facing, ground, moving,
      speed: Math.min(1, Math.abs(b.velocity.x) / C.runSpeed),
      vx: b.velocity.x, vy: b.velocity.y,
      attack: this.attacking ? this.attackT / C.attackMs : -1,
      hurt: this.hurtT > C.hurtMs - 350,
      squashX: sx, squashY: sy,
      dt, time: this.scene.time.now,
    });
    this.rig.setAlpha(this.hurtT > 0 && Math.floor(this.hurtT / 70) % 2 === 0 ? 0.35 : 1);

    // swoosh arc for the peck
    this.swoosh.clear();
    const atk = this.attack;
    if (this.attacking && atk.type === 'melee') {
      const p = this.attackT / C.attackMs;
      const big = atk.kind === 'frost';
      const cx = this.x + this.facing * (big ? 40 : 30), cy = this.y - 4;
      const r = big ? 104 : 78;
      const inner = big ? 0x9fdcff : 0xffe680;
      const start = -1.1 + p * 1.6, len = 1.4;
      const a0 = this.facing > 0 ? start : Math.PI - start - len;
      const alpha = 1 - p;
      this.swoosh.lineStyle(16, 0xffffff, 0.85 * alpha);
      this.swoosh.beginPath();
      this.swoosh.arc(cx, cy, r, a0, a0 + len, false);
      this.swoosh.strokePath();
      this.swoosh.lineStyle(big ? 10 : 7, inner, alpha);
      this.swoosh.beginPath();
      this.swoosh.arc(cx, cy, r, a0 + 0.15, a0 + len - 0.15, false);
      this.swoosh.strokePath();
    }
    if (this.dashT > 0) {
      // fire trail
      for (let i = 1; i <= 4; i++) {
        this.swoosh.fillStyle(i % 2 ? 0xff7a2f : 0xffd34d, 0.55 - i * 0.1);
        this.swoosh.fillCircle(this.x - this.facing * i * 26, this.y + 6 - (i % 2) * 10, 26 - i * 4);
      }
    }
  }
}
