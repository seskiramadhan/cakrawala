// Base for small enemies: physics body, sprite, hit points, knockback, freezing into an ice
// block (a platform Garuda can stand on), popping, drops (rune orb, heart) and respawning.
// Stats come from data/enemies.json. Subclasses only add how they move (think()).

import { hitResult, applyHit, rollDrops } from '../systems/rules.js';
import { TEX_RES } from './textures.js';

export class Enemy {
  constructor(scene, spawn, stats, { texture, w, h, scale, spriteOffsetY = 0 }) {
    this.scene = scene;
    this.stats = stats;
    this.spawn = { x: spawn.x, y: spawn.y };
    this.spriteOffsetY = spriteOffsetY;
    this.body = scene.add.zone(spawn.x, spawn.y, w, h);
    scene.physics.add.existing(this.body);
    this.body.body.setCollideWorldBounds(true).setMaxVelocity(900, 1100);
    this.sprite = scene.add.image(spawn.x, spawn.y, texture).setOrigin(0.5, 1).setDepth(8);
    this.ice = scene.add.image(spawn.x, spawn.y, 'ice-block').setOrigin(0.5, 1).setDepth(9).setVisible(false);
    this.baseScale = scale;
    this.reset();
  }

  reset() {
    this.hp = this.stats.hp;
    this.alive = true;
    this.dir = Math.random() < 0.5 ? -1 : 1;
    this.stunT = 0;
    this.flashT = 0;
    this.frozenMs = 0;
    this.body.setPosition(this.spawn.x, this.spawn.y);
    this.body.body.enable = true;
    this.body.body.setImmovable(false).setVelocity(0, 0);
    this.body.body.allowGravity = true;
    this.ice.setVisible(false);
    this.sprite.setVisible(true).setAlpha(0);
    this.scene.tweens.add({ targets: this.sprite, alpha: 1, duration: 400 });
  }

  get x() { return this.body.x; }
  get y() { return this.body.y; }
  get frozen() { return this.frozenMs > 0; }

  bounds() {
    const b = this.body.body;
    return new Phaser.Geom.Rectangle(b.x, b.y, b.width, b.height);
  }

  // attack from data/runes.json. Returns { defeated, shatter }.
  hit(attack, fromX) {
    if (!this.alive) return { defeated: false, shatter: false };
    const res = hitResult(attack, this);
    const after = applyHit(this, res);
    this.hp = after.hp;
    if (after.defeated) { this.pop(); return { defeated: true, shatter: res.shatter }; }

    const away = Math.sign(this.x - fromX) || 1;
    this.setFrozen(after.frozenMs);
    if (!this.frozen) {
      this.body.body.setVelocity(away * (attack.knockback || this.stats.knockback), -380);
      this.stunT = 380;
    }
    this.flashT = 120;
    return { defeated: false, shatter: res.shatter };
  }

  setFrozen(ms) {
    this.frozenMs = ms;
    const b = this.body.body;
    if (ms > 0) {
      // an ice block hangs where it was frozen (immovable bodies skip ground collisions, so no gravity)
      b.setVelocity(0, 0).setImmovable(true);
      b.allowGravity = false;
      this.ice.setVisible(true);
    } else {
      b.setImmovable(false);
      b.allowGravity = true;
      this.ice.setVisible(false);
    }
  }

  pop() {
    this.alive = false;
    this.setFrozen(0);
    this.body.body.enable = false;
    this.scene.events.emit('pop', this.x, this.y);
    this.scene.events.emit('enemyDefeated', this, rollDrops(this.stats, Math.random));
    this.scene.tweens.add({
      targets: this.sprite, scaleX: this.baseScale * 1.5, scaleY: this.baseScale * 1.5, alpha: 0,
      duration: 220, ease: 'Quad.easeOut',
      onComplete: () => this.sprite.setVisible(false).setScale(this.baseScale),
    });
    if (this.stats.respawnMs > 0) this.scene.time.delayedCall(this.stats.respawnMs, () => this.reset());
  }

  // Subclasses: move the enemy (only called when not stunned or frozen).
  think() {}

  update(dt, time, heroes) {
    if (!this.alive) return;
    const b = this.body.body;
    const ms = dt * 1000;
    const onGround = b.blocked.down || b.touching.down;
    if (this.frozenMs > 0) {
      this.frozenMs -= ms;
      b.velocity.x = 0;
      b.velocity.y = 0;
      if (this.frozenMs <= 0) {
        this.setFrozen(0);
        this.scene.events.emit('thaw', this.x, this.y);
      }
    } else if (this.stunT > 0) {
      this.stunT -= ms;
      if (onGround) b.velocity.x *= 0.85;
    } else {
      this.think(dt, time, heroes, onGround);
    }
    this.flashT = Math.max(0, this.flashT - ms);
    this.draw(time);
  }

  draw(time) {
    const bob = this.frozen ? 0 : Math.sin(time / 260 + this.spawn.x) * 4;
    const squish = this.frozen ? 1 : 1 + Math.sin(time / 260 + this.spawn.x) * 0.04;
    const by = this.body.body.bottom;
    this.sprite.setPosition(this.x, by + this.spriteOffsetY + bob);
    this.sprite.setScale(this.baseScale * squish * (this.dir < 0 ? -1 : 1), this.baseScale / squish);
    if (this.frozen) {
      this.sprite.setTint(0xa8d8ff);
      const blink = this.frozenMs < 700 && Math.floor(this.frozenMs / 90) % 2 === 0;
      this.ice.setPosition(this.x, by + 4)
        .setScale((this.body.body.width * 1.3) / (120 * TEX_RES), (this.body.body.height * 1.35) / (110 * TEX_RES))
        .setAlpha(blink ? 0.4 : 1);
    } else if (this.flashT > 0) {
      this.sprite.setTint(0xff9a9a);
    } else {
      this.sprite.clearTint();
    }
  }
}
