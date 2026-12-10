// Sky map: opened from a Sky Perch. Shows the floating islands of Cakrawala.
// Open islands can be flown to; storm-covered ones are locked until the clans are helped.
// Touch: tap an island. Keys/gamepad: left/right to choose, jump or peck to fly, pause to go back.

import { t } from '../core/i18n.js';
import { uiUnit, safeInsets } from '../core/screen.js';
import { players } from '../core/players.js';
import { islandUnlocked } from '../core/save.js';
import { FONT } from '../ui/style.js';
import { GarudaRig } from '../entities/GarudaRig.js';
import { makeMapIcons, ICON_RES } from '../world/mapIcons.js';
import { sfx, music } from '../core/audio.js';

export class MapScene extends Phaser.Scene {
  constructor() { super('Map'); }

  create(data) {
    this.from = data.from;
    this.map = this.cache.json.get('map');
    makeMapIcons(this);
    this.nodes = this.map.nodes.map((n) => ({ ...n, open: islandUnlocked(n.id) }));
    this.here = this.nodes.findIndex((n) => n.id === data.at);
    if (this.here < 0) this.here = 0;
    this.sel = this.here;
    this.flying = false;
    this.leaving = false;   // scenes are reused: reset every flag on each open
    this.closing = false;
    this.msgText = '';
    this.isTouch = document.body.classList.contains('touch');

    // hide what is behind the map so it does not keep drawing (fast on phones)
    this.behind = [this.from, 'Sky', 'Hud'].filter((k) => this.scene.isActive(k) || this.scene.isPaused(k));
    this.behind.forEach((k) => this.scene.setVisible(false, k));
    this.backdrop = this.add.image(0, 0, '__DEFAULT').setOrigin(0, 0);
    this.ring = this.add.graphics();
    this.icons = this.nodes.map((n) => {
      const img = this.add.image(0, 0, `map-${n.icon}`);
      const cover = n.open ? null : this.add.image(0, 0, 'map-cover');
      const label = this.add.text(0, 0, n.open ? t(n.name) : t('map.unknown'), { ...FONT.button, color: '#1f2a44' }).setOrigin(0.5, 0);
      const zone = this.add.zone(0, 0, 10, 10).setInteractive({ useHandCursor: true });
      zone.on('pointerup', () => this.tapNode(this.nodes.indexOf(n)));
      return { img, cover, label, zone };
    });
    this.rig = new GarudaRig(this, 0, 0, 100);
    this.hereTag = this.add.text(0, 0, t('map.here'), { ...FONT.small, fontStyle: 'bold', color: '#ffffff', stroke: '#6a5fae', strokeThickness: 6 }).setOrigin(0.5, 1);
    this.title = this.add.text(0, 0, t('map.title'), FONT.banner).setOrigin(0, 0.5);
    this.hint = this.add.text(0, 0, t(this.isTouch ? 'map.hintTouch' : 'map.hintKeys'), { ...FONT.small, fontStyle: 'bold', color: '#6a5fae' }).setOrigin(0.5, 1);
    this.msgBox = this.add.graphics();
    this.msg = this.add.text(0, 0, '', { ...FONT.body, fontStyle: 'normal' }).setOrigin(0.5);
    this.msgT = 0;

    // back button (top right)
    this.backG = this.add.graphics();
    this.backZone = this.add.zone(0, 0, 10, 10).setInteractive({ useHandCursor: true });
    this.backZone.on('pointerup', () => this.close());

    this.layout();
    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.layout, this));
    this.cameras.main.fadeIn(200, 255, 255, 255);
    this.backMusic = this.scene.get(this.from)?.place?.music;
    music.play('map');
    players.forEach((p) => p.controls.poll());
  }

  nodePos(n) {
    const { width, height } = this.scale;
    const inset = safeInsets();
    const u = uiUnit(this);
    const left = inset.left + u * 10, right = width - inset.right - u * 10;
    const top = u * 22, bottom = height - u * 16;
    return { x: left + n.x * (right - left), y: top + n.y * (bottom - top) };
  }

  layout() {
    const { width, height } = this.scale;
    const u = uiUnit(this);
    const inset = safeInsets();
    this.u = u;
    this.iconScale = (u * 17) / (220 * ICON_RES) * Math.min(1.2, width / height / 1.33);
    this.iconH = 200 * ICON_RES * this.iconScale;

    this.drawBackdrop(width, height, u);

    this.nodes.forEach((n, i) => {
      const pos = this.nodePos(n);
      const ic = this.icons[i];
      ic.img.setPosition(pos.x, pos.y).setScale(this.iconScale);
      ic.cover?.setPosition(pos.x, pos.y).setScale(this.iconScale);
      ic.label.setFontSize(Math.round(u * 3.2)).setPosition(pos.x, pos.y + this.iconH * 0.46);
      const zw = u * 20, zh = this.iconH * 1.1;
      ic.zone.setPosition(pos.x, pos.y).setSize(zw, zh);
      ic.zone.input.hitArea.setSize(zw, zh);
    });

    this.rig.baseScale = (u * 8) / this.rig.def.height;
    this.hereTag.setFontSize(Math.round(u * 2.8));
    this.title.setFontSize(Math.round(u * 6.5)).setPosition(inset.left + u * 5, u * 7 + inset.top);
    this.hint.setFontSize(Math.round(u * 3.2)).setPosition(width / 2, height - u * 3 - inset.bottom * 0.5);

    const s = Phaser.Math.Clamp(u * 8, 36, 140);
    const bx = width - u * 3 - s / 2 - inset.right, by = u * 3 + s / 2 + inset.top;
    this.backG.clear();
    this.backG.fillStyle(0xffffff, 0.75);
    this.backG.fillCircle(bx, by, s / 2);
    this.backG.lineStyle(Math.max(3, s * 0.1), 0x1f2a44, 0.9);
    this.backG.lineBetween(bx - s * 0.18, by - s * 0.18, bx + s * 0.18, by + s * 0.18);
    this.backG.lineBetween(bx + s * 0.18, by - s * 0.18, bx - s * 0.18, by + s * 0.18);
    this.backZone.setPosition(bx, by).setSize(s * 1.3, s * 1.3);
    this.backZone.input.hitArea.setSize(s * 1.3, s * 1.3);
    this.drawMsg();
  }

  // Sky, clouds and dotted flight paths, drawn once into a picture (redrawn only on resize).
  drawBackdrop(width, height, u) {
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillGradientStyle(0x8fcbff, 0x8fcbff, 0xffe0ee, 0xffe0ee, 1);
    g.fillRect(0, 0, width, height);
    g.fillStyle(0xffffff, 0.55);
    for (let i = 0; i < 14; i++) {
      const x = ((i * 157) % 100) / 100 * width;
      g.fillCircle(x, height - u * 2 + Math.sin(i) * u * 2, u * (8 + (i % 4) * 2));
    }
    g.fillStyle(0xffffff, 0.8);
    for (let i = 0; i < 22; i++) g.fillCircle(((i * 389) % 1000) / 1000 * width, ((i * 211) % 1000) / 1000 * height * 0.6, u * 0.45);
    for (const n of this.nodes) {
      const a = this.nodePos(n);
      for (const id of n.links) {
        const m = this.nodes.find((x) => x.id === id);
        const b = this.nodePos(m);
        const open = n.open && m.open;
        const steps = Math.max(4, Math.round(Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y) / (u * 3)));
        g.fillStyle(open ? 0xffffff : 0x8f8bb3, open ? 0.95 : 0.5);
        for (let i = 1; i < steps; i++) {
          const c = arcPoint(a, b, i / steps, u * 6);
          g.fillCircle(c.x, c.y, u * (open ? 0.9 : 0.7));
        }
      }
    }
    if (this.textures.exists('map-backdrop')) this.textures.remove('map-backdrop');
    const dt = this.textures.addDynamicTexture('map-backdrop', Math.ceil(width), Math.ceil(height));
    dt.draw(g, 0, 0);
    dt.render();
    g.destroy();
    this.backdrop.setTexture('map-backdrop').setPosition(0, 0);
  }

  showMsg(text) {
    this.msgText = text;
    this.msgT = 2600;
    this.drawMsg();
  }

  drawMsg() {
    const show = this.msgT > 0 && !!this.msgText;
    this.msgBox.clear();
    this.msg.setVisible(show);
    if (!show) return;
    const { width, height } = this.scale;
    const u = this.u;
    this.msg.setFontSize(Math.round(u * 4)).setWordWrapWidth(Math.min(width * 0.7, u * 120)).setText(this.msgText);
    const w = this.msg.width + u * 8, h = this.msg.height + u * 5;
    const x = width / 2, y = height - u * 14;
    this.msgBox.fillStyle(0xffffff, 0.96);
    this.msgBox.fillRoundedRect(x - w / 2, y - h / 2, w, h, u * 3);
    this.msgBox.lineStyle(Math.max(2, u * 0.6), 0x8f8bb3, 1);
    this.msgBox.strokeRoundedRect(x - w / 2, y - h / 2, w, h, u * 3);
    this.msg.setPosition(x, y);
  }

  tapNode(i) {
    if (this.flying) return;
    this.sel = i;
    this.choose();
  }

  choose() {
    const n = this.nodes[this.sel];
    if (!n.open) { this.showMsg(t('map.locked')); sfx('locked'); return; }
    if (!n.scene) { this.showMsg(t('map.soon')); sfx('tap'); return; }
    if (this.sel === this.here) { this.close(); return; }
    this.fly(this.sel);
  }

  fly(i) {
    this.flying = true;
    sfx('fly');
    this.flyFrom = this.nodePos(this.nodes[this.here]);
    this.flyTo = this.nodePos(this.nodes[i]);
    this.flyT = 0;
    this.flyTarget = this.nodes[i];
  }

  close() {
    if (this.flying || this.closing) return;
    this.closing = true;
    music.play(this.backMusic);
    this.behind.forEach((k) => this.scene.setVisible(true, k));
    this.scene.resume(this.from);
    this.scene.stop();
  }

  update(time, delta) {
    const dt = Math.min(delta, 50) / 1000;
    const c = players[0].controls;
    c.poll();

    if (!this.flying) {
      if (c.pressed.right) { this.sel = (this.sel + 1) % this.nodes.length; sfx('tap'); }
      if (c.pressed.left) { this.sel = (this.sel - 1 + this.nodes.length) % this.nodes.length; sfx('tap'); }
      if (c.pressed.jump || c.pressed.attack) this.choose();
      if (c.pressed.pause) this.close();
    }
    if (this.msgT > 0) {
      this.msgT -= delta;
      if (this.msgT <= 0) this.drawMsg();
    }

    // selected island bobs, with a soft ring
    const u = this.u;
    this.nodes.forEach((n, i) => {
      const ic = this.icons[i];
      const pos = this.nodePos(n);
      const on = i === this.sel;
      const bob = Math.sin(time / 500 + i) * u * (on ? 1.2 : 0.6);
      const s = this.iconScale * (on ? 1.12 : 1);
      ic.img.setPosition(pos.x, pos.y + bob).setScale(s);
      ic.cover?.setPosition(pos.x, pos.y + bob).setScale(s);
      ic.label.setAlpha(on ? 1 : 0.75);
    });
    const sp = this.nodePos(this.nodes[this.sel]);
    this.ring.clear();
    this.ring.lineStyle(Math.max(3, u * 0.7), 0xffffff, 0.6 + Math.sin(time / 200) * 0.3);
    this.ring.strokeEllipse(sp.x, sp.y + this.iconH * 0.38, u * 18, u * 4.5);

    // Garuda: sitting on the current island, or flying along the path
    let gx, gy, facing = 1, ground = true, vy = 0;
    if (this.flying) {
      this.flyT = Math.min(1, this.flyT + dt / 1.1);
      const k = Phaser.Math.Easing.Sine.InOut(this.flyT);
      const p = arcPoint(this.flyFrom, this.flyTo, k, u * 10);
      gx = p.x; gy = p.y - this.iconH * 0.3;
      facing = this.flyTo.x >= this.flyFrom.x ? 1 : -1;
      ground = false;
      vy = this.flyT < 0.5 ? -800 : 400;
      if (this.flyT >= 1 && !this.leaving) this.arrive();
    } else {
      const hp = this.nodePos(this.nodes[this.here]);
      gx = hp.x + u * 1; gy = hp.y - this.iconH * 0.3 + Math.sin(time / 500 + this.here) * u * (this.here === this.sel ? 1.2 : 0.6);
    }
    this.rig.update({
      x: gx, y: gy, facing, ground, moving: false, speed: 0, vx: this.flying ? 300 * facing : 0, vy,
      attack: -1, hurt: false, squashX: 1, squashY: 1, dt, time,
    });
    this.hereTag.setVisible(!this.flying).setPosition(gx, gy - u * 10.5);
  }

  arrive() {
    this.leaving = true;
    const n = this.flyTarget;
    sfx('arrive');
    this.cameras.main.fadeOut(260, 255, 255, 255);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.setVisible(true, 'Sky');
      this.scene.stop(this.from);
      this.scene.start(n.scene, { place: n.place, entry: 'map' });
    });
  }
}

// A point on a gentle upward arc from a to b (k = 0..1).
function arcPoint(a, b, k, lift) {
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * lift };
}
