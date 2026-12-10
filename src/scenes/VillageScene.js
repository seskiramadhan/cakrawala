// Nest village: Garuda's home base. Starts small (his eggshell nest and a quest board);
// clan buildings rise on their plots as he helps each clan. Talk to clan birds and signs.

import { WorldScene } from './WorldScene.js';
import { BUILDINGS, plot, shrineCrystal } from '../world/buildings.js';
import { bakeGraphics } from '../world/bake.js';
import { villageBuilt, loadSave, writeSave } from '../core/save.js';
import { t, tf } from '../core/i18n.js';
import { currentJob, isReady, allDone, turnIn, CLANS } from '../systems/quests.js';
import { sfx } from '../core/audio.js';
import { players } from '../core/players.js';

export class VillageScene extends WorldScene {
  constructor() { super('Village'); }

  get defaultPlace() { return 'village'; }

  create(data) {
    this.registry.set('dialogue', null);
    this.registry.set('canTalk', false);
    this.createWorld({ ...data, place: data.place || this.defaultPlace });
    const place = this.place;
    const gy = place.groundY;
    const built = villageBuilt();

    const g = this.add.graphics().setDepth(6);

    for (const b of place.buildings) {
      const isBuilt = built.has(b.id);
      const h = isBuilt ? BUILDINGS[b.id](g, b.x, gy) : plot(g, b.x, gy, b.clan);
      if (isBuilt && b.id === 'runeShrine') shrineCrystal(this, b.x, gy - 90).setDepth(7);
      const tk = { x: b.x, top: gy - h, lines: isBuilt ? b.talk : b.plotTalk, name: null };
      if (b.board) { tk.name = 'board.title'; tk.getLines = () => this.boardLines(); }
      this.talkables.push(tk);
    }

    bakeGraphics(this, g, { x: 0, y: 0, w: place.width, h: place.height }, 6);

    this.birds = place.npcs.map((n) => {
      const img = this.add.image(n.x, gy + 6, `bird-${n.id}`).setOrigin(0.5, 1).setScale(0.82).setDepth(9);
      this.tweens.add({ targets: img, scaleY: 0.78, scaleX: 0.85, duration: 700 + Math.random() * 300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      const talkable = { x: n.x, top: gy - 120, lines: n.talk, name: `npc.${n.id}.name`, img, voice: n.id };
      talkable.getLines = () => this.clanLines(n.id, talkable);
      this.talkables.push(talkable);
      return { ...n, img };
    });

    this.events.once('shutdown', () => {
      this.registry.set('dialogue', null);
      this.registry.set('canTalk', false);
    });
  }

  taskText(clan) {
    const job = currentJob(loadSave(), this.questsData, clan);
    return job ? tf(`quest.${job.id}.task`, { count: job.count }) : '';
  }

  // Quest board: one line per clan with progress.
  boardLines() {
    const save = loadSave();
    const rows = CLANS.map((clan) => {
      const vars = { clan: t(`clan.${clan}`), task: this.taskText(clan) };
      if (allDone(save, this.questsData, clan)) return tf('board.done', vars);
      const job = currentJob(save, this.questsData, clan);
      if (isReady(save, this.questsData, clan)) return tf('board.ready', vars);
      return tf('board.line', { ...vars, n: save.quests[clan].progress, count: job.count });
    });
    return [rows.join('\n')];
  }

  // What a clan bird says: hello (first time), its job, progress, thanks + next job, or a happy line.
  clanLines(clan, tk) {
    const save = loadSave();
    const q = save.quests[clan];
    const data = this.questsData;
    tk.onDone = null;
    const lines = [];
    if (!q.met) {
      q.met = true;
      writeSave();
      lines.push(t(`npc.${clan}.1`), t(`npc.${clan}.2`));
    }
    if (allDone(save, data, clan)) return [...lines, t(`npc.${clan}.built`)];
    if (isReady(save, data, clan)) {
      const res = turnIn(save, data, clan);
      writeSave();
      lines.push(t('quest.thanks'));
      if (res.built) {
        lines.push(t(`npc.${clan}.built`));
        tk.onDone = () => this.celebrate(res.built);
      } else {
        lines.push(tf(`quest.${res.next.id}.ask`, { count: res.next.count }));
      }
      sfx('rune');
      return lines;
    }
    const job = currentJob(save, data, clan);
    if (q.progress === 0) lines.push(tf(`quest.${job.id}.ask`, { count: job.count }));
    else lines.push(tf('quest.progress', { task: this.taskText(clan), n: q.progress, count: job.count }));
    return lines;
  }

  // A clan building was just finished: fanfare, then the village redraws with it.
  celebrate(buildingId) {
    sfx('bossDown');
    const b = this.place.buildings.find((x) => x.id === buildingId);
    if (b) for (let i = 0; i < 4; i++) this.time.delayedCall(i * 150, () => this.sparks.explode(18, b.x + Phaser.Math.Between(-80, 80), this.place.groundY - 120));
    const hero = this.heroes[0];
    this.heroes.forEach((h) => { h.frozen = true; });
    this.time.delayedCall(900, () => {
      this.cameras.main.fadeOut(300, 255, 255, 255);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.restart({ place: 'village', at: hero.x, toast: tf('toast.built', { building: t(`building.name.${buildingId}`) }) });
      });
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
