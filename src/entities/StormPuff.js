// Storm Puff: a small grumpy cloud. Stats come from data/enemies.json.

export class StormPuff {
  constructor(scene, spawn, stats) {
    this.scene = scene;
    this.stats = stats;
    this.spawn = { x: spawn.x, y: spawn.y };
    this.body = scene.add.zone(spawn.x, spawn.y, 92, 70);
    scene.physics.add.existing(this.body);
    this.body.body.setCollideWorldBounds(true).setMaxVelocity(900, 1100);
    this.sprite = scene.add.image(spawn.x, spawn.y, 'storm-puff').setOrigin(0.5, 1).setDepth(8);
    this.baseScale = 0.82;
    this.reset();
  }

  reset() {
    this.hp = this.stats.hp;
    this.alive = true;
    this.dir = Math.random() < 0.5 ? -1 : 1;
    this.stunT = 0;
    this.flashT = 0;
    this.body.setPosition(this.spawn.x, this.spawn.y);
    this.body.body.enable = true;
    this.body.body.setVelocity(0, 0);
    this.sprite.setVisible(true).setAlpha(0);
    this.scene.tweens.add({ targets: this.sprite, alpha: 1, duration: 400 });
  }

  get x() { return this.body.x; }
  get y() { return this.body.y; }

  bounds() {
    const b = this.body.body;
    return new Phaser.Geom.Rectangle(b.x, b.y, b.width, b.height);
  }

  // returns true if this hit finished it
  hit(fromX) {
    if (!this.alive) return false;
    this.hp -= 1;
    const away = Math.sign(this.x - fromX) || 1;
    this.body.body.setVelocity(away * this.stats.knockback, -380);
    this.stunT = 380;
    this.flashT = 120;
    if (this.hp <= 0) {
      this.pop();
      return true;
    }
    return false;
  }

  pop() {
    this.alive = false;
    this.body.body.enable = false;
    this.scene.events.emit('pop', this.x, this.y);
    this.scene.tweens.add({
      targets: this.sprite, scaleX: this.baseScale * 1.5, scaleY: this.baseScale * 1.5, alpha: 0,
      duration: 220, ease: 'Quad.easeOut',
      onComplete: () => this.sprite.setVisible(false).setScale(this.baseScale),
    });
    this.scene.time.delayedCall(this.stats.respawnMs, () => this.reset());
  }

  update(dt, time) {
    if (!this.alive) return;
    const b = this.body.body;
    const ms = dt * 1000;
    const onGround = b.blocked.down || b.touching.down;
    if (this.stunT > 0) {
      this.stunT -= ms;
      if (onGround) b.velocity.x *= 0.85;
    } else {
      const half = this.stats.patrol / 2;
      if (this.x < this.spawn.x - half || b.blocked.left) this.dir = 1;
      if (this.x > this.spawn.x + half || b.blocked.right) this.dir = -1;
      b.velocity.x = this.dir * this.stats.speed;
    }
    this.flashT = Math.max(0, this.flashT - ms);

    const bob = Math.sin(time / 260 + this.spawn.x) * 4;
    const squish = 1 + Math.sin(time / 260 + this.spawn.x) * 0.04;
    this.sprite.setPosition(this.x, this.y + 35 + bob);
    // texture faces the viewer; flip only for a little variety in direction
    this.sprite.setScale(this.baseScale * squish * (this.dir < 0 ? -1 : 1), this.baseScale / squish);
    if (this.flashT > 0) this.sprite.setTint(0xff9a9a); else this.sprite.clearTint();
  }
}
