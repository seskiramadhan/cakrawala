import { t } from '../core/i18n.js';
import { uiUnit, safeInsets } from '../core/screen.js';
import { players } from '../core/players.js';
import { TouchButtons } from '../ui/touchButtons.js';
import { FONT } from '../ui/style.js';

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

    // island name banner
    this.banner = this.add.text(0, 0, t(data.placeName), FONT.banner).setOrigin(0.5).setAlpha(0);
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
    this.pauseZone.setPosition(x, y).setSize(s * 1.3, s * 1.3);
    this.pauseZone.input.hitArea.setSize(s * 1.3, s * 1.3);

    this.banner.setFontSize(Math.round(u * 7)).setPosition(width / 2, height * 0.18);
    this.shownDialogue = undefined; // redraw the panel at the new size
  }

  drawDialogue(d) {
    const show = !!d;
    [this.dlgBox, this.dlgName, this.dlgText, this.dlgMore].forEach((o) => o.setVisible(show));
    this.dlgZone.input.enabled = show;
    if (!show) return;
    const { width } = this.scale;
    const u = uiUnit(this);
    const inset = safeInsets();
    const w = Math.min(width - u * 26 - inset.left - inset.right, u * 150);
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
    // in the village the action button turns into "talk" near someone
    this.touch.setActionIcon(this.registry.get('canTalk') ? 'talk' : 'peck');
    this.touch.update();
  }
}
