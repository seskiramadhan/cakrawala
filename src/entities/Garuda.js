// Garuda: the hero. Physics lives on an invisible body; the sprite follows it so we can
// squash, stretch and bob without disturbing collisions.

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

    this.sprite = scene.add.image(x, y, 'garuda-base').setOrigin(0.5, 1).setDepth(10);
    this.baseScale = C.height / this.sprite.height;
    this.sprite.setScale(this.baseScale);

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
    this.walkPhase = 0;
  }

  get x() { return this.body.x; }
  get y() { return this.body.y; }
  get onGround() { return this.body.body.blocked.down || this.body.body.touching.down; }
  get attacking() { return this.attackT >= 0; }

  // Hitbox of the peck, or null when not in the active part of the swing.
  attackBox() {
    const C = GARUDA;
    if (!this.attacking || this.attackT < C.attackActive[0] || this.attackT > C.attackActive[1]) return null;
    const cx = this.x + this.facing * C.hitReach;
    return new Phaser.Geom.Rectangle(cx - C.hitW / 2, this.y - C.hitH / 2, C.hitW, C.hitH);
  }

  update(dt) {
    const C = GARUDA;
    const a = this.player.controls;
    const b = this.body.body;
    const ms = dt * 1000;
    const ground = this.onGround;

    // landing
    if (ground && !this.wasOnGround) {
      this.flapsLeft = 1;
      this.punch(1.25, 0.78);
    }
    this.wasOnGround = ground;
    this.coyote = ground ? C.coyoteMs : Math.max(0, this.coyote - ms);
    this.buffer = a.pressed.jump ? C.bufferMs : Math.max(0, this.buffer - ms);

    // run
    const dir = (a.down.right ? 1 : 0) - (a.down.left ? 1 : 0);
    const hurt = this.hurtT > C.hurtMs - 250;
    if (dir !== 0 && !hurt) {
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
      this.scene.events.emit('sfx', 'jump');
    } else if (a.pressed.jump && !ground && this.coyote <= 0 && this.flapsLeft > 0) {
      b.velocity.y = -C.flapSpeed;
      this.flapsLeft -= 1;
      this.buffer = 0;
      this.punch(1.2, 0.85);
      this.scene.events.emit('puff', this.x, this.y + C.bodyH / 2);
    }
    if (a.released.jump && b.velocity.y < -300) b.velocity.y *= C.jumpCut;

    // attack
    this.attackCool = Math.max(0, this.attackCool - ms);
    if (a.pressed.attack && !this.attacking && this.attackCool <= 0) {
      this.attackT = 0;
      this.hitThisSwing.clear();
      if (dir !== 0) this.facing = dir;
    }
    if (this.attacking) {
      this.attackT += ms;
      if (this.attackT >= C.attackMs) {
        this.attackT = -1;
        this.attackCool = C.attackCooldownMs;
      }
    }

    this.hurtT = Math.max(0, this.hurtT - ms);
    this.draw(dt, ground, dir);
  }

  hurt(fromX) {
    if (this.hurtT > 0) return false;
    this.hurtT = GARUDA.hurtMs;
    const b = this.body.body;
    b.velocity.x = Math.sign(this.x - fromX || 1) * 420;
    b.velocity.y = -520;
    this.punch(1.3, 0.75);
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

    let sx = this.squash.x, sy = this.squash.y, bob = 0, tilt = 0, lunge = 0;
    const vy = this.body.body.velocity.y;

    if (ground && dir !== 0) {
      this.walkPhase += dt * 16;
      bob = -Math.abs(Math.sin(this.walkPhase)) * 10;
      tilt = Math.sin(this.walkPhase) * 0.09;
    } else if (!ground) {
      // stretch going up, round when falling
      const s = Phaser.Math.Clamp(-vy / 2000, -0.12, 0.15);
      sx *= 1 - s; sy *= 1 + s;
      tilt = Phaser.Math.Clamp(this.body.body.velocity.x / 4000, -0.1, 0.1);
    } else {
      this.walkPhase = 0;
      const breathe = Math.sin(this.scene.time.now / 350) * 0.02;
      sx *= 1 + breathe; sy *= 1 - breathe;
    }

    if (this.attacking) {
      const p = this.attackT / C.attackMs;
      lunge = Math.sin(p * Math.PI) * 26 * this.facing;
      tilt = Math.sin(p * Math.PI) * 0.28 * this.facing;
    }

    this.sprite.x = this.x + lunge;
    this.sprite.y = this.y + C.bodyH / 2 + bob + 4;
    this.sprite.setScale(this.baseScale * sx * this.facing, this.baseScale * sy);
    this.sprite.rotation = tilt;
    this.sprite.alpha = this.hurtT > 0 && Math.floor(this.hurtT / 70) % 2 === 0 ? 0.35 : 1;

    // swoosh arc for the peck
    this.swoosh.clear();
    if (this.attacking) {
      const p = this.attackT / C.attackMs;
      const cx = this.x + this.facing * 30, cy = this.y - 4;
      const r = 78;
      const start = -1.1 + p * 1.6, len = 1.4;
      const a0 = this.facing > 0 ? start : Math.PI - start - len;
      const alpha = 1 - p;
      this.swoosh.lineStyle(16, 0xffffff, 0.85 * alpha);
      this.swoosh.beginPath();
      this.swoosh.arc(cx, cy, r, a0, a0 + len, false);
      this.swoosh.strokePath();
      this.swoosh.lineStyle(7, 0xffe680, alpha);
      this.swoosh.beginPath();
      this.swoosh.arc(cx, cy, r, a0 + 0.15, a0 + len - 0.15, false);
      this.swoosh.strokePath();
    }
  }
}
