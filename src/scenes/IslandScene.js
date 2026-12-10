import { players } from '../core/players.js';
import { WORLD_HEIGHT } from '../core/screen.js';
import { buildIsland } from '../world/island.js';
import { Garuda } from '../entities/Garuda.js';
import { StormPuff } from '../entities/StormPuff.js';
import { updateCombat } from '../systems/combat.js';

const ENEMY_TYPES = { stormPuff: StormPuff };

export class IslandScene extends Phaser.Scene {
  constructor() { super('Island'); }

  create(data) {
    const island = this.cache.json.get(data.island);
    const enemyStats = this.cache.json.get('enemies');
    this.island = island;

    this.physics.world.setBounds(0, -400, island.width, island.height + 400);
    const { solids, oneWay } = buildIsland(this, island);

    // heroes: one per player
    this.heroes = players.map((p, i) => new Garuda(this, island.start.x + i * 60, island.start.y, p));

    // enemies from data
    this.enemies = island.enemies.map((e) => {
      const Type = ENEMY_TYPES[e.type];
      if (!Type) throw new Error(`Unknown enemy type: ${e.type}`);
      return new Type(this, e, enemyStats[e.type]);
    });

    const heroBodies = this.heroes.map((h) => h.body);
    const enemyBodies = this.enemies.map((e) => e.body);
    this.physics.add.collider(heroBodies, solids);
    this.physics.add.collider(heroBodies, oneWay);
    this.physics.add.collider(enemyBodies, solids);
    this.physics.add.collider(enemyBodies, oneWay);

    // effects
    this.sparks = this.add.particles(0, 0, 'spark', {
      emitting: false, lifespan: 450, speed: { min: 120, max: 380 }, scale: { start: 0.9, end: 0 },
      tint: [0xffffff, 0xffe680, 0xc9c6ef], gravityY: 400,
    }).setDepth(12);
    this.stars = this.add.particles(0, 0, 'star', {
      emitting: false, lifespan: 420, speed: { min: 80, max: 220 }, scale: { start: 0.9, end: 0.2 },
      rotate: { min: 0, max: 360 }, tint: 0xffe680, alpha: { start: 1, end: 0 },
    }).setDepth(12);
    this.puffs = this.add.particles(0, 0, 'spark', {
      emitting: false, lifespan: 380, speedX: { min: -140, max: 140 }, speedY: { min: 0, max: 60 },
      scale: { start: 1.6, end: 0 }, alpha: { start: 0.9, end: 0 },
    }).setDepth(9);
    this.events.on('hit', (x, y, finished) => {
      this.stars.explode(finished ? 3 : 5, x, y);
      this.cameras.main.shake(70, 0.004);
      this.hitStop = 50;
    });
    this.events.on('pop', (x, y) => this.sparks.explode(18, x, y));
    this.events.on('puff', (x, y) => this.puffs.explode(6, x, y));
    this.events.on('bump', () => this.cameras.main.shake(120, 0.006));

    // camera
    const cam = this.cameras.main;
    cam.setBounds(0, 0, island.width, island.height);
    cam.startFollow(this.heroes[0].body, false, 0.12, 0.12, 0, 60);
    this.layout();
    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.layout, this));
    cam.fadeIn(300, 255, 255, 255);

    this.hitStop = 0;
    this.scene.launch('Hud', { islandName: island.name });
  }

  layout() {
    const { width, height } = this.scale;
    const cam = this.cameras.main;
    cam.setSize(width, height);
    cam.setZoom(height / WORLD_HEIGHT);
  }

  update(time, delta) {
    const dt = Math.min(delta, 50) / 1000;
    players.forEach((p) => p.controls.poll());

    if (players.some((p) => p.controls.pressed.pause)) {
      this.openPause();
      return;
    }

    if (this.hitStop > 0) {
      this.hitStop -= delta;
      this.physics.world.pause();
      return;
    }
    if (this.physics.world.isPaused) this.physics.world.resume();

    this.heroes.forEach((h) => h.update(dt));
    this.enemies.forEach((e) => e.update(dt, time));
    updateCombat(this, this.heroes, this.enemies);

    // drift the sky
    const cam = this.cameras.main;
    const viewW = cam.width / cam.zoom;
    const range = Math.max(1, this.island.width - viewW);
    this.registry.set('skyProgress', Phaser.Math.Clamp(cam.scrollX + (cam.width - viewW) / 2, 0, range) / range);
  }

  openPause() {
    this.scene.pause();
    this.scene.launch('Pause');
  }
}
