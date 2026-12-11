import { t } from '../core/i18n.js';
import { uiUnit, safeInsets } from '../core/screen.js';
import { players } from '../core/players.js';
import { TouchButtons } from '../ui/touchButtons.js';
import { FONT } from '../ui/style.js';
import { TEX_RES } from '../entities/textures.js';
import { SoundButton } from '../ui/soundButton.js';

export class HudScene extends Phaser.Scene {
  constructor() { super('Hud'); }

  create(data) {
    this.worldKey = data.world || 'Island';
    this.touch = new TouchButtons(this, players[0].controls);

    // pause button (works with touch and mouse)
    this.pauseG = this.add.graphics();
    this.pauseZone = this.add.zone(0, 0, 10, 10).setInteractive({ useHandCursor: true });
    this.pauseZone.on('pointerdown', () => {
      const world = this.scene.get(this.worldKey);
      if (world.scene.isActive()) world.openPause();
    });

    this.soundBtn = new SoundButton(this);

    // island name banner
    const bannerText = data.areaName ? `${t(data.placeName)}\n${t(data.areaName)}` : t(data.placeName);
    this.banner = this.add.text(0, 0, bannerText, FONT.banner).setOrigin(0.5).setAlpha(0);
    this.tweens.add({ targets: this.banner, alpha: 1, duration: 400, hold: 1600, yoyo: true });

    // dialogue panel (top of the screen, clear of the touch buttons)
    this.dlgBox = this.add.graphics();
    this.dlgName = this.add.text(0, 0, '', { ...FONT.button, color: '#ffffff' }).setOrigin(0, 0.5);
    this.dlgText = this.add.text(0, 0, '', { ...FONT.body, fontStyle: 'normal', align: 'left' }).setOrigin(0, 0);
    this.dlgMore = this.add.text(0, 0, '▼', { ...FONT.button, color: '#e0891f' }).setOrigin(1, 1);
    this.dlgZone = this.add.zone(0, 0, 10, 10).setInteractive();
    this.dlgZone.on('pointerdown', () => this.registry.set('dialogueTap', true));
    this.tweens.add({ targets: this.dlgMore, alpha: 0.2, duration: 450, yoyo: true, repeat: -1 });
    this.shownDialogue = undefined;

    // hearts (top left) and the current rune badge (tap it to drop the rune)
    this.heartImgs = [];
    this.shownHearts = '';
    this.runeBadge = this.add.image(0, 0, 'rune-orb-wind').setVisible(false);
    this.runeZone = this.add.zone(0, 0, 10, 10).setInteractive({ useHandCursor: true });
    this.runeZone.on('pointerdown', () => this.registry.set('dropRuneTap', true));
    this.runeX = this.add.text(0, 0, '×', { ...FONT.button, color: '#ffffff', stroke: '#1f2a44', strokeThickness: 5 }).setOrigin(0.5);
    this.shownRune = undefined;
    // short messages (got a rune, fainted…)
    this.toastText = this.add.text(0, 0, '', { ...FONT.body, color: '#ffffff', stroke: '#1f2a44', strokeThickness: 8, wordWrap: { width: 600 } }).setOrigin(0.5).setAlpha(0);
    this.shownToast = null;
    // boss health bar
    this.bossBar = this.add.graphics();
    this.bossName = this.add.text(0, 0, '', { ...FONT.button, color: '#ffffff', stroke: '#1f2a44', strokeThickness: 6 }).setOrigin(0.5, 1);
    this.shownBoss = undefined;

    this.layout();
    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.layout, this));

    const world = this.scene.get(this.worldKey);
    const hide = () => this.touch.setVisible(false);
    const show = () => this.touch.setVisible(true);
    world.events.on('pause', hide);
    world.events.on('resume', show);
    this.events.once('shutdown', () => { world.events.off('pause', hide); world.events.off('resume', show); });
  }

  layout() {
    const { width, height } = this.scale;
    const u = uiUnit(this);
    const inset = safeInsets();
    this.touch.layout();

    const s = Phaser.Math.Clamp(u * 8, 36, 140);
    const x = width - u * 3 - s / 2 - inset.right;
    const y = u * 3 + s / 2 + inset.top;
    const g = this.pauseG;
    g.clear();
    g.fillStyle(0xffffff, 0.6);
    g.fillCircle(x, y, s / 2);
    g.fillStyle(0x1f2a44, 0.85);
    g.fillRoundedRect(x - s * 0.2, y - s * 0.2, s * 0.13, s * 0.4, s * 0.04);
    g.fillRoundedRect(x + s * 0.07, y - s * 0.2, s * 0.13, s * 0.4, s * 0.04);
    this.soundBtn.place(x - s * 1.25, y, s);
    this.pauseZone.setPosition(x, y).setSize(s * 1.3, s * 1.3);
    this.pauseZone.input.hitArea.setSize(s * 1.3, s * 1.3);

    this.banner.setFontSize(Math.round(u * 7)).setPosition(width / 2, height * 0.18);
    this.toastText.setFontSize(Math.round(u * 4.4)).setWordWrapWidth(Math.min(width * 0.8, u * 140)).setPosition(width / 2, height * 0.32);
    this.shownDialogue = undefined; // redraw the panel at the new size
    this.shownHearts = '';
    this.shownRune = undefined;
    this.shownBoss = undefined;
  }

  drawBoss(b) {
    this.bossBar.clear();
    this.bossName.setVisible(!!b);
    if (!b) return;
    const { width } = this.scale;
    const u = uiUnit(this);
    const inset = safeInsets();
    const w = Math.min(width * 0.5, u * 90), h = u * 3.2;
    const x = (width - w) / 2, y = inset.top + u * 9;
    this.bossName.setFontSize(Math.round(u * 3.6)).setText(t(b.name)).setPosition(width / 2, y - u * 0.6);
    const g = this.bossBar;
    g.fillStyle(0x1f2a44, 0.9); g.fillRoundedRect(x - u * 0.6, y - u * 0.6, w + u * 1.2, h + u * 1.2, (h + u * 1.2) / 2);
    g.fillStyle(0x4a4470, 1); g.fillRoundedRect(x, y, w, h, h / 2);
    const k = Math.max(0, b.hp / b.max);
    if (k > 0) { g.fillStyle(0xb48cff, 1); g.fillRoundedRect(x, y, Math.max(h, w * k), h, h / 2); }
    g.fillStyle(0xffffff, 0.35); g.fillRoundedRect(x + h * 0.3, y + h * 0.15, Math.max(0, w * k - h * 0.6), h * 0.3, h * 0.15);
  }

  drawHearts(h) {
    const u = uiUnit(this);
    const inset = safeInsets();
    const size = Phaser.Math.Clamp(u * 6.5, 26, 110);
    while (this.heartImgs.length < h.max) this.heartImgs.push(this.add.image(0, 0, 'heart'));
    this.heartImgs.forEach((img, i) => {
      const show = i < h.max;
      img.setVisible(show);
      if (!show) return;
      img.setTexture(i < h.cur ? 'heart' : 'heart-empty');
      img.setScale(size / (64 * TEX_RES));
      img.setPosition(inset.left + u * 4 + size / 2 + i * size * 1.08, inset.top + u * 3.5 + size / 2);
    });
    if (this.lastHearts && h.cur < this.lastHearts.cur) {
      const img = this.heartImgs[h.cur];
      if (img) this.tweens.add({ targets: img, scale: img.scale * 1.4, duration: 120, yoyo: true });
    }
    this.lastHearts = h;
  }

  drawRune(id) {
    const show = !!id && id !== 'base';
    this.runeBadge.setVisible(show);
    this.runeX.setVisible(show);
    this.runeZone.input.enabled = show;
    if (!show) return;
    const u = uiUnit(this);
    const inset = safeInsets();
    const size = Phaser.Math.Clamp(u * 10, 40, 160);
    const x = inset.left + u * 4 + size / 2, y = inset.top + u * 13 + size / 2;
    this.runeBadge.setTexture(`rune-orb-${id}`).setScale(size / (96 * TEX_RES)).setPosition(x, y);
    this.runeX.setFontSize(Math.round(size * 0.32)).setPosition(x + size * 0.36, y + size * 0.34);
    this.runeZone.setPosition(x, y).setSize(size * 1.2, size * 1.2);
    this.runeZone.input.hitArea.setSize(size * 1.2, size * 1.2);
    this.tweens.add({ targets: this.runeBadge, scale: { from: this.runeBadge.scale * 1.5, to: this.runeBadge.scale }, duration: 260, ease: 'Back.easeOut' });
  }

  drawDialogue(d) {
    const show = !!d;
    [this.dlgBox, this.dlgName, this.dlgText, this.dlgMore].forEach((o) => o.setVisible(show));
    this.dlgZone.input.enabled = show;
    if (!show) return;
    const { width } = this.scale;
    const u = uiUnit(this);
    const inset = safeInsets();
    const w = Math.min(width - u * 52 - inset.left - inset.right, u * 150); // clear of hearts and buttons
    const x = (width - w) / 2;
    const y = u * 4 + inset.top;
    const pad = u * 3.2;
    this.dlgText.setFontSize(Math.round(u * 4.4)).setWordWrapWidth(w - pad * 2).setText(d.text);
    const nameH = d.name ? u * 6 : 0;
    const h = this.dlgText.height + pad * 2 + nameH * 0.5;
    const g = this.dlgBox;
    g.clear();
    g.fillStyle(0x1f2a44, 0.25);
    g.fillRoundedRect(x, y + u * 0.8, w, h, u * 3);
    g.fillStyle(0xffffff, 0.96);
    g.fillRoundedRect(x, y, w, h, u * 3);
    g.lineStyle(Math.max(2, u * 0.6), 0xe0891f, 1);
    g.strokeRoundedRect(x, y, w, h, u * 3);
    if (d.name) {
      this.dlgName.setFontSize(Math.round(u * 3.6)).setText(d.name);
      const nw = this.dlgName.width + u * 5;
      g.fillStyle(0xe0891f, 1);
      g.fillRoundedRect(x + pad * 0.6, y - nameH * 0.5, nw, nameH, nameH / 2);
      this.dlgName.setPosition(x + pad * 0.6 + u * 2.5, y);
    } else {
      this.dlgName.setVisible(false);
    }
    this.dlgText.setPosition(x + pad, y + pad + nameH * 0.25);
    this.dlgMore.setFontSize(Math.round(u * 4)).setPosition(x + w - pad * 0.6, y + h - pad * 0.4);
    this.dlgZone.setPosition(x + w / 2, y + h / 2).setSize(w, h);
    this.dlgZone.input.hitArea.setSize(w, h);
  }

  update() {
    const d = this.registry.get('dialogue');
    if (d !== this.shownDialogue) { this.shownDialogue = d; this.drawDialogue(d); }
    // the action button turns into "talk" near someone, "take" near a rune orb
    this.touch.setActionIcon(this.registry.get('actionIcon') || 'peck');
    const h = this.registry.get('hearts');
    if (h) {
      const key = `${h.cur}/${h.max}`;
      if (key !== this.shownHearts) { this.shownHearts = key; this.drawHearts(h); }
    }
    const r = this.registry.get('rune');
    if (r !== this.shownRune) { this.shownRune = r; this.drawRune(r); }
    const boss = this.registry.get('boss');
    const bossKey = boss ? `${boss.hp}/${boss.max}` : null;
    if (bossKey !== this.shownBoss) { this.shownBoss = bossKey; this.drawBoss(boss); }
    const toast = this.registry.get('toast');
    if (toast && toast !== this.shownToast) {
      this.shownToast = toast;
      this.toastText.setText(toast.text);
      this.tweens.killTweensOf(this.toastText);
      this.toastText.setAlpha(0);
      this.tweens.add({ targets: this.toastText, alpha: 1, duration: 200, hold: 2200, yoyo: true });
    }
    this.touch.update();
  }
}
