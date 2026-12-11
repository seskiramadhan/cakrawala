// Shared base for every place Garuda walks around in (village, islands, later dungeons):
// heroes, ground and cloud platforms from data, camera, effects, pause, exits to other places.

import { players } from '../core/players.js';
import { WORLD_HEIGHT } from '../core/screen.js';
import { buildIsland } from '../world/island.js';
import { Garuda } from '../entities/Garuda.js';
import { t, tf } from '../core/i18n.js';
import { ensureQuests, record as recordQuest } from '../systems/quests.js';
import { perch, sign } from '../world/buildings.js';
import { bakeGraphics } from '../world/bake.js';
import { RuneOrb, HeartPickup, WindGust, RuneBloom } from '../entities/Pickups.js';
import { TEX_RES } from '../entities/textures.js';
import { loadSave, writeSave } from '../core/save.js';
import { sfx, music } from '../core/audio.js';

const TALK_RANGE = 105;

export class WorldScene extends Phaser.Scene {
  // data: { place: cache key of the place JSON, entry: id of the exit we arrive at (optional) }
  createWorld(data) {
    this.registry.set('canTalk', false);
    this.registry.set('actionIcon', null);
    this.registry.set('dialogue', null);
    this.registry.set('dropRuneTap', false);
    this.registry.set('toast', null);
    let place = this.cache.json.get(data.place);
    // islands are split into areas joined by cloud doors: merge the area over the island
    if (place.areas) {
      const areaId = place.areas[data.area] ? data.area : place.firstArea;
      place = { ...place, ...place.areas[areaId], areaId, areas: undefined };
    }
    this.place = place;
    this.placeKey = data.place;
    this.areaId = place.areaId || null;
    this.scene.get('Sky').setBackground(`bg-${place.background}`, place.sky);
    // extra room below so Garuda can fall into a hole (then he comes back, see checkFall)
    this.physics.world.setBounds(0, -400, place.width, place.height + 900);
    const { solids, oneWay } = buildIsland(this, place);
    this.solids = solids;
    this.oneWay = oneWay;

    // where to start: at the exit we came through, else the place's start point
    let start = place.start;
    const entry = (place.exits || []).find((e) => e.id === data.entry);
    if (entry) start = { x: entry.spawnX, y: place.groundY - 80 };
    if (data.at) start = { x: data.at, y: place.groundY - 80 };
    else if (data.entry === 'map') start = { x: place.mapSpawnX ?? (place.perch ? place.perch.x + 130 : place.start.x), y: place.groundY - 80 };
    this.heroes = players.map((p, i) => new Garuda(this, start.x + i * 60, start.y, p));
    if (entry) this.heroes.forEach((h) => { h.facing = entry.x < place.width / 2 ? 1 : -1; });
    const heroBodies = this.heroes.map((h) => h.body);
    this.physics.add.collider(heroBodies, solids);
    this.physics.add.collider(heroBodies, oneWay);
    this.respawnPoint = { x: start.x, y: start.y };
    this.safeSpot = { x: start.x, y: start.y };
    this.setupRunes();

    this.makeEffects();
    this.setupTalk();
    if (place.perch) this.addPerch(place.perch.x);
    this.addSigns(place.signs || []);
    this.blooms = (place.blooms || []).map((b) => new RuneBloom(this, b.x, b.rune));
    (place.hearts || []).forEach((h) => this.pickups.push(new HeartPickup(this, h.x, h.y, true)));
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
    music.play(place.music);
    if (data.toast) this.time.delayedCall(400, () => this.toast(data.toast));
    this.scene.launch('Hud', { placeName: place.name, areaName: place.areaName, world: this.scene.key });
  }

  // Top of the first solid surface (cloud platform or ground) at x, at or below y.
  // Used so rain and lightning land on clouds instead of passing through them.
  surfaceBelow(x, y) {
    let top = this.place.groundY;
    for (const p of this.place.platforms || []) {
      const surface = p.y - 6;
      if (x >= p.x + 4 && x <= p.x + p.w - 4 && surface >= y && surface < top) top = surface;
    }
    return top;
  }

  // ---- runes, hearts, pickups ----

  setupRunes() {
    this.orbs = [];
    this.pickups = [];
    this.projectiles = [];
    const runes = this.cache.json.get('runes');
    const asked = new URLSearchParams(location.search).get('rune'); // review helper: ?rune=frost
    const startRune = runes[asked] ? asked : loadSave().rune;
    this.heroes.forEach((h) => h.setRune(startRune || 'base', true));
    this.publishHero();

    this.events.on('shoot', (hero, x, y, dir, attack) => this.projectiles.push(new WindGust(this, x, y, dir, attack)));
    this.questsData = this.cache.json.get('quests');
    ensureQuests(loadSave(), this.questsData);
    this.events.on('enemyDefeated', (enemy) => this.questEvent('defeat', enemy.type));
    this.events.on('enemyDefeated', (enemy, drops) => {
      if (drops.rune) this.orbs.push(new RuneOrb(this, enemy.x, enemy.y - 30, drops.rune));
      if (drops.heart) this.pickups.push(new HeartPickup(this, enemy.x + 30, enemy.y - 20));
    });
    this.events.on('runeChanged', (hero, id) => {
      this.sparks.explode(22, hero.x, hero.y);
      sfx(id === 'base' ? 'dropRune' : 'rune');
      if (id !== 'base') this.toast(t(`rune.got.${id}`));
      if (id !== 'base') this.time.delayedCall(2600, () => this.questEvent('rune', id));
      loadSave().rune = id;
      writeSave();
      this.publishHero();
    });
    this.events.on('heartsChanged', () => this.publishHero());
    this.events.on('faint', (hero) => {
      this.toast(t('toast.faint'));
      sfx('faint');
      this.puffs.explode(16, hero.x, hero.y);
      this.tweens.add({ targets: hero.rig.container, alpha: 0, duration: 500 });
      this.time.delayedCall(1500, () => {
        if (!this.scene.isActive()) return;
        hero.revive(this.respawnPoint.x, this.respawnPoint.y);
        hero.rig.container.setAlpha(1);
        loadSave().rune = 'base';
        writeSave();
        this.publishHero();
      });
    });
  }

  // Something a clan job may count (see data/quests.json). Shows progress and saves.
  questEvent(type, target = null) {
    const save = loadSave();
    const moved = recordQuest(save, this.questsData, type, target);
    if (!moved.length) return;
    writeSave();
    const m = moved[moved.length - 1];
    if (m.ready) {
      sfx('heart');
      this.toast(tf('toast.jobDone', { clan: t(`clan.${m.clan}`) }));
    } else {
      this.toast(tf('toast.progress', { task: tf(`quest.${m.job.id}.task`, { count: m.job.count }), n: m.progress, count: m.job.count }));
    }
  }

  publishHero() {
    const h = this.heroes[0];
    this.registry.set('hearts', { cur: h.hearts, max: h.maxHearts });
    this.registry.set('rune', h.rune);
  }

  toast(text) {
    this.registry.set('toast', { text, at: this.time.now + Math.random() });
  }

  nearestOrb(hero) {
    let best = null, bestD = 90;
    for (const o of this.orbs) {
      if (!o.alive) continue;
      const d = Phaser.Math.Distance.Between(o.x, o.y, hero.x, hero.y);
      if (d < bestD) { best = o; bestD = d; }
    }
    return best;
  }

  // Taking a new rune replaces the old one: the old rune just fades away (Ayah's choice, Dec 2026).
  // Flowers and enemies always give runes again. A second rune slot may come later (Rune Shrine).
  takeOrb(hero, orb) {
    const old = hero.rune;
    orb.destroy();
    if (old !== 'base' && old !== orb.rune) this.fadeRune(hero, old);
    hero.setRune(orb.rune);
  }

  dropRune(hero) {
    if (hero.rune === 'base') return;
    this.fadeRune(hero, hero.rune);
    hero.setRune('base');
    this.toast(t('rune.dropped'));
  }

  // a little orb of the old rune floats up from Garuda and fades with a sparkle (not a pickup)
  fadeRune(hero, rune) {
    const img = this.add.image(hero.x, hero.y - 30, `rune-orb-${rune}`).setDepth(12).setScale(0.7 / TEX_RES);
    this.tweens.add({ targets: img, y: hero.y - 130, alpha: 0, scale: 0.3 / TEX_RES, duration: 700, ease: 'Quad.easeOut', onComplete: () => img.destroy() });
    this.time.delayedCall(350, () => this.stars && this.stars.explode(6, img.x, hero.y - 110));
  }

  // Call each frame (after heroes update).
  updatePickups(dt, time) {
    const hero = this.heroes[0];
    for (const b of this.blooms || []) b.update(dt);
    for (const o of this.orbs) o.update(dt, time);
    for (const p of this.projectiles) p.update(dt);
    for (const h of this.pickups) {
      h.update(dt, time);
      if (h.alive && !hero.fainted && Phaser.Math.Distance.Between(h.x, h.y, hero.x, hero.y) < 70 && hero.hearts < hero.maxHearts) {
        h.destroy();
        hero.heal(1);
        sfx('heart');
        this.questEvent('heart');
        this.stars.explode(6, hero.x, hero.y - 30);
      }
    }
    this.orbs = this.orbs.filter((o) => o.alive);
    this.projectiles = this.projectiles.filter((p) => p.alive);
    this.pickups = this.pickups.filter((p) => p.alive);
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

  addSigns(signs) {
    if (!signs.length) return;
    const g = this.add.graphics();
    for (const s of signs) {
      const h = sign(g, s.x, this.place.groundY);
      this.talkables.push({ x: s.x, top: this.place.groundY - h, lines: s.talk, name: null });
    }
    bakeGraphics(this, g, { x: 0, y: 0, w: this.place.width, h: this.place.height }, 6);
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
    const lines = tk.getLines ? tk.getLines() : tk.lines.map((k) => t(k));
    this.talking = { tk, line: 0, lines };
    this.heroes.forEach((h) => { h.frozen = true; });
    if (tk.img) this.tweens.add({ targets: tk.img, y: tk.img.y - 26, duration: 140, yoyo: true, ease: 'Quad.easeOut' });
    this.showLine();
  }

  showLine() {
    const { tk, line, lines } = this.talking;
    this.registry.set('dialogue', { name: tk.name ? t(tk.name) : '', text: lines[line], more: line < lines.length - 1 });
    sfx('talk', tk.voice);
  }

  advanceTalk() {
    this.talking.line += 1;
    if (this.talking.line >= this.talking.lines.length) {
      const done = this.talking.tk.onDone;
      this.talking = null;
      if (done) done();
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
    // drop the current rune (V / LB / tap the rune badge)
    if (!hero.frozen && (controls.pressed.dropRune || this.registry.get('dropRuneTap'))) {
      this.registry.set('dropRuneTap', false);
      this.dropRune(hero);
    }
    if (this.talking) {
      this.prompt.setVisible(false);
      this.setAction('talk');
      if (controls.pressed.attack || controls.pressed.jump || controls.pressed.up || this.registry.get('dialogueTap')) {
        this.registry.set('dialogueTap', false);
        this.advanceTalk();
      }
      return;
    }
    // a rune orb in reach: the action button takes it
    const orb = !hero.frozen ? this.nearestOrb(hero) : null;
    if (orb) {
      hero.attackLocked = true;
      this.setAction('rune');
      this.prompt.setVisible(false);
      if (controls.pressed.attack || controls.pressed.takeRune || controls.pressed.up) this.takeOrb(hero, orb);
      return;
    }
    const tk = hero.onGround && !hero.frozen ? this.nearestTalkable(hero) : null;
    hero.attackLocked = !!tk;
    this.setAction(tk ? 'talk' : null);
    if (tk) {
      this.prompt.setVisible(true).setPosition(tk.x, tk.top - 34 + Math.sin(time / 220) * 5);
      if (controls.pressed.attack || controls.pressed.up) this.startTalk(tk);
    } else {
      this.prompt.setVisible(false);
    }
  }

  setAction(icon) {
    this.registry.set('actionIcon', icon);
    this.registry.set('canTalk', !!icon);
  }

  openMap() {
    if (this.fight) return; // no flying away in the middle of a boss fight
    if (this.leaving) return;
    this.heroes.forEach((h) => { h.frozen = true; });
    this.prompt.setVisible(false);
    this.setAction(null);
    sfx('mapOpen');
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
    this.events.on('pop', (x, y) => { this.sparks.explode(18, x, y); sfx('pop'); });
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
    this.checkFall();
    this.checkCheckpoint();
    // drift the sky with the camera
    const cam = this.cameras.main;
    const viewW = cam.width / cam.zoom;
    const range = Math.max(1, this.place.width - viewW);
    this.registry.set('skyProgress', Phaser.Math.Clamp(cam.scrollX + (cam.width - viewW) / 2, 0, range) / range);
  }

  // Remember the last safe place to stand (not at the edge of a hole).
  isSafeGround(x) {
    const segs = this.place.ground || [[0, this.place.width]];
    return segs.some(([a, b]) => x > (a <= 0 ? -1e9 : a + 90) && x < (b >= this.place.width ? 1e9 : b - 90));
  }

  checkFall() {
    const hero = this.heroes[0];
    if (hero.fainted || this.leaving) return;
    if (hero.onGround) {
      const onFloor = hero.body.body.bottom >= this.place.groundY - 4;
      if (!onFloor || this.isSafeGround(hero.x)) this.safeSpot = { x: hero.x, y: hero.y - 10 };
    }
    if (hero.y > this.place.groundY + 260) {
      // fell into a hole in the clouds: lose a heart and come back where it was safe
      hero.body.body.reset(this.safeSpot.x, this.safeSpot.y - 30);
      hero.hurtT = 0;
      hero.hurt(hero.x);
      hero.body.body.setVelocity(0, -300); // a little hop, no push back toward the hole
      this.puffs.explode(8, hero.x, hero.y);
    }
  }

  // The Sky Perch in an area is also a checkpoint: resting brings Garuda back there.
  checkCheckpoint() {
    const p = this.place.perch;
    if (!p) return;
    const hero = this.heroes[0];
    if (Math.abs(hero.x - p.x) < 160 && this.respawnPoint.x !== p.x + 120) {
      this.respawnPoint = { x: p.x + 120, y: this.place.groundY - 80 };
    }
  }

  checkExits() {
    if (this.leaving) return;
    const h = this.heroes[0];
    for (const e of this.place.exits || []) {
      const inside = e.x < this.place.width / 2 ? h.x < e.x : h.x > e.x;
      if (inside) {
        if (e.toArea) this.goTo(e.to || this.scene.key, e.toEntry, { place: this.placeKey, area: e.toArea });
        else this.goTo(e.to, e.toEntry);
        return;
      }
    }
  }

  goTo(sceneKey, entry, extra = {}) {
    if (this.leaving) return;
    this.leaving = true;
    this.heroes.forEach((h) => { h.frozen = true; });
    const target = this.scene.manager.getScene(sceneKey);
    const placeKey = extra.place || target?.defaultPlace;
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
