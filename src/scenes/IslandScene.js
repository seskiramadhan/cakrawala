import { WorldScene } from './WorldScene.js';
import { StormPuff } from '../entities/StormPuff.js';
import { DrizzleDrop } from '../entities/DrizzleDrop.js';
import { updateCombat } from '../systems/combat.js';
import { players } from '../core/players.js';
import { sfx } from '../core/audio.js';

const ENEMY_TYPES = { stormPuff: StormPuff, drizzleDrop: DrizzleDrop };

export class IslandScene extends WorldScene {
  constructor() { super('Island'); }

  get defaultPlace() { return 'island-cloud-kingdom'; }

  create(data) {
    this.createWorld({ place: data.place || this.defaultPlace, entry: data.entry });
    const enemyStats = this.cache.json.get('enemies');

    this.enemies = (this.place.enemies || []).map((e) => {
      const Type = ENEMY_TYPES[e.type];
      if (!Type) throw new Error(`Unknown enemy type: ${e.type}`);
      return new Type(this, e, enemyStats[e.type]);
    });
    const enemyBodies = this.enemies.map((e) => e.body);
    this.physics.add.collider(enemyBodies, this.solids);
    this.physics.add.collider(enemyBodies, this.oneWay);
    // frozen enemies are ice blocks Garuda can stand on
    const byBody = new Map(this.enemies.map((e) => [e.body, e]));
    this.physics.add.collider(this.heroes.map((h) => h.body), enemyBodies, null, (h, e) => byBody.get(e)?.frozen);

    this.events.on('hit', (x, y, finished, shatter, frozen) => {
      sfx(shatter ? 'shatter' : frozen ? 'freeze' : 'hit');
      this.stars.explode(finished ? 3 : 5, x, y);
      if (shatter) this.sparks.explode(14, x, y);
      this.cameras.main.shake(70, 0.004);
      this.hitStop = 50;
    });
    this.events.on('bump', () => this.cameras.main.shake(120, 0.006));
    this.hitStop = 0;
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
    this.endFrame();
  }
}
