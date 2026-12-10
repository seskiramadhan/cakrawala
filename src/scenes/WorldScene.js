// Shared base for every place Garuda walks around in (village, islands, later dungeons):
// heroes, ground and cloud platforms from data, camera, effects, pause, exits to other places.

import { players } from '../core/players.js';
import { WORLD_HEIGHT } from '../core/screen.js';
import { buildIsland } from '../world/island.js';
import { Garuda } from '../entities/Garuda.js';

export class WorldScene extends Phaser.Scene {
  // data: { place: cache key of the place JSON, entry: id of the exit we arrive at (optional) }
  createWorld(data) {
    this.registry.set('canTalk', false);
    this.registry.set('dialogue', null);
    const place = this.cache.json.get(data.place);
    this.place = place;
    this.placeKey = data.place;
    this.scene.get('Sky').setBackground(`bg-${place.background}`);
    this.physics.world.setBounds(0, -400, place.width, place.height + 400);
    const { solids, oneWay } = buildIsland(this, place);
    this.solids = solids;
    this.oneWay = oneWay;

    // where to start: at the exit we came through, else the place's start point
    let start = place.start;
    const entry = (place.exits || []).find((e) => e.id === data.entry);
    if (entry) start = { x: entry.spawnX, y: place.groundY - 80 };
    this.heroes = players.map((p, i) => new Garuda(this, start.x + i * 60, start.y, p));
    if (entry) this.heroes.forEach((h) => { h.facing = entry.x < place.width / 2 ? 1 : -1; });
    const heroBodies = this.heroes.map((h) => h.body);
    this.physics.add.collider(heroBodies, solids);
    this.physics.add.collider(heroBodies, oneWay);

    this.makeEffects();

    const cam = this.cameras.main;
    cam.setBounds(0, 0, place.width, place.height);
    cam.startFollow(this.heroes[0].body, false, 0.12, 0.12, 0, 60);
    this.layout();
    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.layout, this);
      this.scene.stop('Hud');
    });
    cam.fadeIn(300, 255, 255, 255);

    this.leaving = false;
    this.scene.launch('Hud', { placeName: place.name, world: this.scene.key });
  }

  makeEffects() {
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
    this.events.on('pop', (x, y) => this.sparks.explode(18, x, y));
    this.events.on('puff', (x, y) => this.puffs.explode(6, x, y));
  }

  layout() {
    const { width, height } = this.scale;
    const cam = this.cameras.main;
    cam.setSize(width, height);
    cam.setZoom(height / WORLD_HEIGHT);
  }

  // Call at the start of update(). Returns dt in seconds, or null when the frame should stop here.
  beginFrame(delta) {
    players.forEach((p) => p.controls.poll());
    if (!this.leaving && players.some((p) => p.controls.pressed.pause)) {
      this.openPause();
      return null;
    }
    return Math.min(delta, 50) / 1000;
  }

  endFrame() {
    this.checkExits();
    // drift the sky with the camera
    const cam = this.cameras.main;
    const viewW = cam.width / cam.zoom;
    const range = Math.max(1, this.place.width - viewW);
    this.registry.set('skyProgress', Phaser.Math.Clamp(cam.scrollX + (cam.width - viewW) / 2, 0, range) / range);
  }

  checkExits() {
    if (this.leaving) return;
    const h = this.heroes[0];
    for (const e of this.place.exits || []) {
      const inside = e.x < this.place.width / 2 ? h.x < e.x : h.x > e.x;
      if (inside) { this.goTo(e.to, e.toEntry); return; }
    }
  }

  goTo(sceneKey, entry, extra = {}) {
    if (this.leaving) return;
    this.leaving = true;
    this.heroes.forEach((h) => { h.frozen = true; });
    const target = this.scene.manager.getScene(sceneKey);
    const placeKey = target?.defaultPlace || extra.place;
    this.cameras.main.fadeOut(260, 255, 255, 255);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start(sceneKey, { place: placeKey, entry, ...extra });
    });
  }

  openPause() {
    this.scene.pause();
    this.scene.launch('Pause', { world: this.scene.key });
  }
}
