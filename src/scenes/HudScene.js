import { t } from '../core/i18n.js';
import { uiUnit, safeInsets } from '../core/screen.js';
import { players } from '../core/players.js';
import { TouchButtons } from '../ui/touchButtons.js';
import { FONT } from '../ui/style.js';

export class HudScene extends Phaser.Scene {
  constructor() { super('Hud'); }

  create(data) {
    this.touch = new TouchButtons(this, players[0].controls);

    // pause button (works with touch and mouse)
    this.pauseG = this.add.graphics();
    this.pauseZone = this.add.zone(0, 0, 10, 10).setInteractive({ useHandCursor: true });
    this.pauseZone.on('pointerdown', () => {
      const island = this.scene.get('Island');
      if (island.scene.isActive()) island.openPause();
    });

    // island name banner
    this.banner = this.add.text(0, 0, t(data.islandName), FONT.banner).setOrigin(0.5).setAlpha(0);
    this.tweens.add({ targets: this.banner, alpha: 1, duration: 400, hold: 1600, yoyo: true });

    this.layout();
    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.layout, this));

    const island = this.scene.get('Island');
    island.events.on('pause', () => this.touch.setVisible(false));
    island.events.on('resume', () => this.touch.setVisible(true));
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
  }

  update() {
    this.touch.update();
  }
}
