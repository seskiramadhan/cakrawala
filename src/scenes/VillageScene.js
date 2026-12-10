// Nest village: Garuda's home base. Starts small (his eggshell nest and a quest board);
// clan buildings rise on their plots as he helps each clan. Talk to clan birds and signs.

import { WorldScene } from './WorldScene.js';
import { BUILDINGS, plot, signpost, shrineCrystal } from '../world/buildings.js';
import { bakeGraphics } from '../world/bake.js';
import { villageBuilt } from '../core/save.js';
import { players } from '../core/players.js';
import { t } from '../core/i18n.js';

const TALK_RANGE = 105;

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

    this.talkables = [];
    const g = this.add.graphics().setDepth(6);

    for (const b of place.buildings) {
      const isBuilt = built.has(b.id);
      const h = isBuilt ? BUILDINGS[b.id](g, b.x, gy) : plot(g, b.x, gy, b.clan);
      if (isBuilt && b.id === 'runeShrine') shrineCrystal(this, b.x, gy - 90).setDepth(7);
      this.talkables.push({ x: b.x, top: gy - h, lines: isBuilt ? b.talk : b.plotTalk, name: null });
    }
    for (const s of place.signs || []) {
      const h = signpost(g, s.x, gy);
      this.talkables.push({ x: s.x, top: gy - h, lines: s.talk, name: null });
    }

    bakeGraphics(this, g, { x: 0, y: 0, w: place.width, h: place.height }, 6);

    this.birds = place.npcs.map((n) => {
      const img = this.add.image(n.x, gy + 6, `bird-${n.id}`).setOrigin(0.5, 1).setScale(0.82).setDepth(9);
      this.tweens.add({ targets: img, scaleY: 0.78, scaleX: 0.85, duration: 700 + Math.random() * 300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      const talkable = { x: n.x, top: gy - 120, lines: n.talk, name: `npc.${n.id}.name`, img };
      this.talkables.push(talkable);
      return { ...n, img };
    });

    // "talk" bubble shown above whatever is in reach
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

    this.talking = null;
    this.events.once('shutdown', () => {
      this.registry.set('dialogue', null);
      this.registry.set('canTalk', false);
    });
  }

  nearest(hero) {
    let best = null, bestD = TALK_RANGE;
    for (const tk of this.talkables) {
      const d = Math.abs(tk.x - hero.x);
      if (d < bestD) { best = tk; bestD = d; }
    }
    return best;
  }

  startTalk(tk) {
    this.talking = { tk, line: 0 };
    this.heroes.forEach((h) => { h.frozen = true; });
    if (tk.img) {
      this.tweens.add({ targets: tk.img, y: tk.img.y - 26, duration: 140, yoyo: true, ease: 'Quad.easeOut' });
    }
    this.showLine();
  }

  showLine() {
    const { tk, line } = this.talking;
    this.registry.set('dialogue', {
      name: tk.name ? t(tk.name) : '',
      text: t(tk.lines[line]),
      more: line < tk.lines.length - 1,
    });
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

  update(time, delta) {
    const dt = this.beginFrame(delta);
    if (dt === null) return;
    const hero = this.heroes[0];
    const c = players[0].controls;

    if (this.unfreezeNext) {
      this.unfreezeNext = false;
      if (!this.leaving) this.heroes.forEach((h) => { h.frozen = false; });
    }

    if (this.talking) {
      this.prompt.setVisible(false);
      this.registry.set('canTalk', true);
      if (c.pressed.attack || c.pressed.jump || c.pressed.up || this.registry.get('dialogueTap')) {
        this.registry.set('dialogueTap', false);
        this.advanceTalk();
      }
    } else {
      const tk = hero.onGround ? this.nearest(hero) : null;
      hero.attackLocked = !!tk;
      this.registry.set('canTalk', !!tk);
      if (tk) {
        this.prompt.setVisible(true).setPosition(tk.x, tk.top - 34 + Math.sin(time / 220) * 5);
        if (c.pressed.attack || c.pressed.up) this.startTalk(tk);
      } else {
        this.prompt.setVisible(false);
      }
    }

    // clan birds look at Garuda
    for (const b of this.birds) b.img.setFlipX(hero.x > b.img.x);

    this.heroes.forEach((h) => h.update(dt));
    this.endFrame();
  }
}
