// Shared base for every place Garuda walks around in (village, islands, later dungeons):
// heroes, ground and cloud platforms from data, camera, effects, pause, exits to other places.

import { players } from '../core/players.js';
import { WORLD_HEIGHT } from '../core/screen.js';
import { buildIsland } from '../world/island.js';
import { Garuda } from '../entities/Garuda.js';
import { t } from '../core/i18n.js';
import { perch } from '../world/buildings.js';
import { bakeGraphics } from '../world/bake.js';

const TALK_RANGE = 105;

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
    if (data.entry === 'map') start = { x: place.mapSpawnX ?? (place.perch ? place.perch.x + 130 : place.start.x), y: place.groundY - 80 };
    this.heroes = players.map((p, i) => new Garuda(this, start.x + i * 60, start.y, p));
    if (entry) this.heroes.forEach((h) => { h.facing = entry.x < place.width / 2 ? 1 : -1; });
    const heroBodies = this.heroes.map((h) => h.body);
    this.physics.add.collider(heroBodies, solids);
    this.physics.add.collider(heroBodies, oneWay);

    this.makeEffects();
    this.setupTalk();
    if (place.perch) this.addPerch(place.perch.x);
    // coming back from the map without travelling
    this.events.on('resume', () => { if (!this.talking) this.unfreezeNext = true; });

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
    this.unfreezeNext = false;
    this.scene.launch('Hud', { placeName: place.name, world: this.scene.key });
  }

  // ---- talking and using things (clan birds, plots, signs, the sky perch) ----

  setupTalk() {
    this.talkables = [];
    this.talking = null;
    this.prompt = this.add.graphics().setDepth(20);
    this.prompt.fillStyle(0x2a1e2e, 1);
    this.prompt.fillRoundedRect(-30, -24, 60, 42, 16);
    this.prompt.fillTriangle(-10, 16, 6, 16, -16, 32);
    this.prompt.fillStyle(0xffffff, 1);
    this.prompt.fillRoundedRect(-26, -20, 52, 34, 13);
    this.prompt.fillTriangle(-8, 12, 4, 12, -13, 25);
    this.prompt.fillStyle(0x1f2a44, 1);
    for (const dx of [-12, 0, 12]) this.prompt.fillCircle(dx, -3, 4.5);
    this.prompt.setVisible(false);
  }

  addPerch(x) {
    const g = this.add.graphics();
    const h = perch(g, x, this.place.groundY);
    bakeGraphics(this, g, { x: x - 120, y: this.place.groundY - h - 20, w: 240, h: h + 60 }, 6);
    this.talkables.push({ x, top: this.place.groundY - h, action: () => this.openMap() });
  }

  nearestTalkable(hero) {
    let best = null, bestD = TALK_RANGE;
    for (const tk of this.talkables) {
      const d = Math.abs(tk.x - hero.x);
      if (d < bestD) { best = tk; bestD = d; }
    }
    return best;
  }

  startTalk(tk) {
    if (tk.action) { tk.action(); return; }
    this.talking = { tk, line: 0 };
    this.heroes.forEach((h) => { h.frozen = true; });
    if (tk.img) this.tweens.add({ targets: tk.img, y: tk.img.y - 26, duration: 140, yoyo: true, ease: 'Quad.easeOut' });
    this.showLine();
  }

  showLine() {
    const { tk, line } = this.talking;
    this.registry.set('dialogue', { name: tk.name ? t(tk.name) : '', text: t(tk.lines[line]), more: line < tk.lines.length - 1 });
  }

  advanceTalk() {
    this.talking.line += 1;
    if (this.talking.line >= this.talking.tk.lines.length) {
      this.talking = null;
      this.registry.set('dialogue', null);
      this.unfreezeNext = true;
    } else {
      this.showLine();
    }
  }

  // Call each frame before the heroes update.
  updateTalk(time, controls) {
    const hero = this.heroes[0];
    if (this.unfreezeNext) {
      this.unfreezeNext = false;
      if (!this.leaving) this.heroes.forEach((h) => { h.frozen = false; });
    }
    if (this.talking) {
      this.prompt.setVisible(false);
      this.registry.set('canTalk', true);
      if (controls.pressed.attack || controls.pressed.jump || controls.pressed.up || this.registry.get('dialogueTap')) {
        this.registry.set('dialogueTap', false);
        this.advanceTalk();
      }
      return;
    }
    const tk = hero.onGround && !hero.frozen ? this.nearestTalkable(hero) : null;
    hero.attackLocked = !!tk;
    this.registry.set('canTalk', !!tk);
    if (tk) {
      this.prompt.setVisible(true).setPosition(tk.x, tk.top - 34 + Math.sin(time / 220) * 5);
      if (controls.pressed.attack || controls.pressed.up) this.startTalk(tk);
    } else {
      this.prompt.setVisible(false);
    }
  }

  openMap() {
    if (this.leaving) return;
    this.heroes.forEach((h) => { h.frozen = true; });
    this.prompt.setVisible(false);
    this.registry.set('canTalk', false);
    this.scene.pause();
    this.scene.launch('Map', { from: this.scene.key, at: this.place.mapId });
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
