import { WorldScene } from './WorldScene.js';
import { StormPuff } from '../entities/StormPuff.js';
import { DrizzleDrop } from '../entities/DrizzleDrop.js';
import { updateCombat } from '../systems/combat.js';
import { players } from '../core/players.js';
import { sfx, music } from '../core/audio.js';
import { GrumbleNimbus } from '../entities/GrumbleNimbus.js';
import { IceSpout } from '../entities/IceSpout.js';
import { TaffyWall } from '../entities/TaffyWall.js';
import { StickyTaffy } from '../entities/StickyTaffy.js';
import { BanditBeetle } from '../entities/BanditBeetle.js';
import { BaronGemguzzler } from '../entities/BaronGemguzzler.js';
import { loadSave, writeSave } from '../core/save.js';
import { t, tf } from '../core/i18n.js';
import { TEX_RES } from '../entities/textures.js';
import { HeartPickup } from '../entities/Pickups.js';

const ENEMY_TYPES = { stormPuff: StormPuff, drizzleDrop: DrizzleDrop, stickyTaffy: StickyTaffy, banditBeetle: BanditBeetle };
const BOSS_TYPES = { grumbleNimbus: GrumbleNimbus, baronGemguzzler: BaronGemguzzler };

export class IslandScene extends WorldScene {
  constructor() { super('Island'); }

  get defaultPlace() { return 'island-cloud-kingdom'; }

  create(data) {
    this.createWorld({ ...data, place: data.place || this.defaultPlace });
    this.enemyStats = this.cache.json.get('enemies');
    this.enemies = [];
    this.byBody = new Map();
    for (const e of this.place.enemies || []) this.spawnEnemy(e.type, e).fromMap = true;
    for (const s of this.place.spouts || []) this.enemies.push(new IceSpout(this, s.x));
    for (const w of this.place.walls || []) this.enemies.push(new TaffyWall(this, w.x));
    // enemies stay beaten while Garuda is here; they come back when he rests (or revisits)
    this.events.on('faint', () => this.time.delayedCall(1500, () => {
      for (const e of this.enemies) if (e.fromMap && !e.alive) e.reset();
    }));

    this.setupBoss();

    this.events.on('hit', (x, y, finished, shatter, frozen, e) => {
      if (e && e.isPuzzle) return;
      sfx(shatter ? 'shatter' : frozen ? 'freeze' : 'hit');
      this.stars.explode(finished ? 3 : 5, x, y);
      if (shatter) this.sparks.explode(14, x, y);
      if (shatter) this.questEvent('shatter');
      else if (frozen) this.questEvent('freeze');
      this.cameras.main.shake(70, 0.004);
      this.hitStop = 50;
    });
    this.events.on('bump', () => this.cameras.main.shake(120, 0.006));
    this.hitStop = 0;
  }

  // Add an enemy (from the map data, or split off by a boss). overrides change its stats.
  spawnEnemy(type, spawn, overrides = {}) {
    const Type = ENEMY_TYPES[type];
    if (!Type) throw new Error(`Unknown enemy type: ${type}`);
    const e = new Type(this, spawn, { ...this.enemyStats[type], ...overrides });
    e.type = type;
    this.enemies.push(e);
    this.byBody.set(e.body, e);
    this.physics.add.collider(e.body, this.solids);
    this.physics.add.collider(e.body, this.oneWay);
    // a frozen enemy is an ice block Garuda can stand on
    this.physics.add.collider(this.heroes.map((h) => h.body), e.body, null, () => e.frozen);
    return e;
  }

  // ---- boss arena: walk in to start the fight, the camera and a wall keep you in until it ends
  setupBoss() {
    this.boss = null;
    this.fight = false;
    this.shard = null;
    this.arenaWall = null;
    this.registry.set('boss', null);
    const spec = this.place.boss;
    if (!spec) return;
    this.bossSpec = spec;
    this.bossStats = this.cache.json.get('bosses')[spec.type];
    this.bossBeaten = !!loadSave().bosses[spec.type];
    this.calmShown = false;
    this.rematch = false;
    this.sleeper = null;
    if (this.bossBeaten) this.addSleeper();
    this.events.on('bossDefeated', (boss) => this.onBossDefeated(boss));
    this.events.on('faint', () => { if (this.fight) this.time.delayedCall(1400, () => this.endFight(false)); });
  }

  // A beaten boss naps where he fought; walking up to him starts a rematch (no new shard).
  addSleeper() {
    if (this.sleeper) return;
    const spec = this.bossSpec;
    const gy = this.place.groundY;
    const img = this.add.image(spec.x, gy + 10, this.bossStats.tiredTexture).setOrigin(0.5, 1).setDepth(9).setScale(0.75 / TEX_RES);
    const zz = this.add.text(spec.x + 90, gy - 230, t('boss.zz'), { fontFamily: 'sans-serif', fontSize: '44px', fontStyle: 'bold', color: '#8a7fc0' }).setDepth(9);
    this.tweens.add({ targets: img, scaleY: { from: 0.75 / TEX_RES, to: 0.71 / TEX_RES }, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: zz, y: gy - 260, alpha: { from: 1, to: 0.3 }, duration: 1500, yoyo: true, repeat: -1 });
    this.sleeper = { img, zz };
  }

  removeSleeper() {
    if (!this.sleeper) return;
    this.sleeper.img.destroy();
    this.sleeper.zz.destroy();
    this.sleeper = null;
  }

  startFight() {
    const spec = this.bossSpec;
    this.fight = true;
    this.removeSleeper();
    const cam = this.cameras.main;
    cam.setBounds(spec.arenaX, 0, this.place.width - spec.arenaX, this.place.height);
    this.arenaWall = this.add.zone(spec.arenaX - 10, this.place.height / 2, 20, this.place.height * 2);
    this.physics.add.existing(this.arenaWall, true);
    this.physics.add.collider(this.heroes.map((h) => h.body), this.arenaWall);
    // small enemies from outside stay outside
    this.physics.add.collider(this.enemies.filter((e) => e.body).map((e) => e.body), this.arenaWall);
    this.respawnPoint = { x: spec.arenaX - 220, y: this.place.groundY - 80 };
    this.boss = new BOSS_TYPES[spec.type](this, spec, this.bossStats);
    this.boss.isBoss = true;
    this.enemies.push(this.boss);
    music.play('boss');
    this.toast(t(this.bossStats.hint || 'boss.hint'));
  }

  endFight(won) {
    this.fight = false;
    if (this.boss && !won) {
      this.boss.destroy();
      // puffs split off by the boss go too
      this.enemies.filter((e) => e.fromBoss).forEach((e) => { e.alive = false; e.sprite.setVisible(false); e.body.body.enable = false; });
    }
    this.enemies = this.enemies.filter((e) => e !== this.boss);
    this.boss = null;
    this.registry.set('boss', null);
    if (this.arenaWall) { this.arenaWall.destroy(); this.arenaWall = null; }
    this.cameras.main.setBounds(0, 0, this.place.width, this.place.height);
    music.play(this.place.music);
    if (!won && this.bossBeaten) this.addSleeper();
  }

  onBossDefeated(boss) {
    this.questEvent('boss', this.bossSpec.type);
    if (this.rematch) {
      // rematch: no second shard, just a cheer and a heart
      this.rematch = false;
      sfx('shard');
      this.sparks.explode(30, boss.x, boss.y);
      this.pickups.push(new HeartPickup(this, boss.x, boss.y - 40));
      this.toast(tf('toast.rematchWon', { name: t(this.bossStats.name) }));
      this.endFight(true);
      this.time.delayedCall(4000, () => { if (this.scene.isActive() && !this.fight) this.addSleeper(); });
      return;
    }
    // the Storm Shard falls where the boss was
    const gy = this.place.groundY;
    const img = this.add.image(boss.x, boss.y, 'storm-shard').setDepth(12).setScale(1.1 / TEX_RES);
    this.tweens.add({ targets: img, y: gy - 70, duration: 900, ease: 'Bounce.easeOut' });
    this.tweens.add({ targets: img, angle: { from: -8, to: 8 }, duration: 700, yoyo: true, repeat: -1 });
    this.shard = img;
    this.endFight(true);
  }

  collectShard() {
    const img = this.shard;
    this.shard = null;
    sfx('shard');
    this.sparks.explode(30, img.x, img.y);
    img.destroy();
    const save = loadSave();
    const stats = this.bossStats;
    save.bosses[this.bossSpec.type] = true;
    if (!save.shards.includes(stats.shard)) save.shards.push(stats.shard);
    for (const id of stats.unlocks) if (!save.map.unlocked.includes(id)) save.map.unlocked.push(id);
    writeSave();
    this.bossBeaten = true;
    this.calmShown = true;
    this.toast(t('toast.shard'));
  }

  updateBoss() {
    if (!this.bossSpec) return;
    const hero = this.heroes[0];
    if (this.shard && Phaser.Math.Distance.Between(hero.x, hero.y, this.shard.x, this.shard.y) < 90) this.collectShard();
    if (this.fight || hero.fainted) return;
    if (hero.x > this.bossSpec.arenaX + 60) {
      if (!this.bossBeaten && !this.shard) this.startFight();
      else if (this.bossBeaten && !this.calmShown) { this.calmShown = true; this.toast(tf('toast.bossAgain', { name: t(this.bossStats.name) })); }
      if (this.sleeper && Math.abs(hero.x - this.bossSpec.x) < 200) { this.rematch = true; this.startFight(); }
    }
  }

  update(time, delta) {
    const dt = this.beginFrame(delta);
    if (dt === null) return;

    if (this.hitStop > 0) {
      this.hitStop -= delta;
      this.physics.world.pause();
      return;
    }
    if (this.physics.world.isPaused) this.physics.world.resume();

    this.updateTalk(time, players[0].controls);
    this.heroes.forEach((h) => h.update(dt));
    this.enemies.forEach((e) => e.update(dt, time, this.heroes));
    updateCombat(this, this.heroes, this.enemies, this.projectiles);
    this.updatePickups(dt, time);
    this.updateBoss();
    this.endFrame();
  }
}
