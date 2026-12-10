// Nest village: Garuda's home base. Starts small (his eggshell nest and a quest board);
// clan buildings rise on their plots as he helps each clan. Talk to clan birds and signs.

import { WorldScene } from './WorldScene.js';
import { BUILDINGS, plot, shrineCrystal } from '../world/buildings.js';
import { bakeGraphics } from '../world/bake.js';
import { villageBuilt } from '../core/save.js';
import { players } from '../core/players.js';

export class VillageScene extends WorldScene {
  constructor() { super('Village'); }

  get defaultPlace() { return 'village'; }

  create(data) {
    this.registry.set('dialogue', null);
    this.registry.set('canTalk', false);
    this.createWorld({ place: data.place || this.defaultPlace, entry: data.entry });
    const place = this.place;
    const gy = place.groundY;
    const built = villageBuilt();

    const g = this.add.graphics().setDepth(6);

    for (const b of place.buildings) {
      const isBuilt = built.has(b.id);
      const h = isBuilt ? BUILDINGS[b.id](g, b.x, gy) : plot(g, b.x, gy, b.clan);
      if (isBuilt && b.id === 'runeShrine') shrineCrystal(this, b.x, gy - 90).setDepth(7);
      this.talkables.push({ x: b.x, top: gy - h, lines: isBuilt ? b.talk : b.plotTalk, name: null });
    }

    bakeGraphics(this, g, { x: 0, y: 0, w: place.width, h: place.height }, 6);

    this.birds = place.npcs.map((n) => {
      const img = this.add.image(n.x, gy + 6, `bird-${n.id}`).setOrigin(0.5, 1).setScale(0.82).setDepth(9);
      this.tweens.add({ targets: img, scaleY: 0.78, scaleX: 0.85, duration: 700 + Math.random() * 300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      const talkable = { x: n.x, top: gy - 120, lines: n.talk, name: `npc.${n.id}.name`, img, voice: n.id };
      this.talkables.push(talkable);
      return { ...n, img };
    });

    this.events.once('shutdown', () => {
      this.registry.set('dialogue', null);
      this.registry.set('canTalk', false);
    });
  }

  update(time, delta) {
    const dt = this.beginFrame(delta);
    if (dt === null) return;
    const hero = this.heroes[0];
    this.updateTalk(time, players[0].controls);

    // clan birds look at Garuda
    for (const b of this.birds) b.img.setFlipX(hero.x > b.img.x);

    this.heroes.forEach((h) => h.update(dt));
    this.updatePickups(dt, time);
    this.endFrame();
  }
}
