import { t } from '../core/i18n.js';
import { uiUnit } from '../core/screen.js';
import { players } from '../core/players.js';
import { FONT } from '../ui/style.js';
import { sfx } from '../core/audio.js';

export class PauseScene extends Phaser.Scene {
  constructor() { super('Pause'); }

  create(data) {
    this.world = data?.world || 'Island';
    this.closing = false; // scenes are reused: reset on each open
    sfx('pause');
    this.dim = this.add.graphics();
    this.title = this.add.text(0, 0, t('pause.title'), FONT.banner).setOrigin(0.5);
    this.prompt = this.add.text(0, 0, t('pause.resume'), { ...FONT.body, color: '#ffffff' }).setOrigin(0.5);
    this.layout();
    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.layout, this));
    // ignore the tap that opened this screen
    this.time.delayedCall(150, () => this.input.once('pointerup', () => this.resume()));
    players.forEach((p) => p.controls.poll());
  }

  layout() {
    const { width, height } = this.scale;
    const u = uiUnit(this);
    this.dim.clear();
    this.dim.fillStyle(0x1f2a44, 0.5);
    this.dim.fillRect(0, 0, width, height);
    this.title.setFontSize(Math.round(u * 10)).setPosition(width / 2, height * 0.42);
    this.prompt.setFontSize(Math.round(u * 4.6)).setPosition(width / 2, height * 0.58);
  }

  update() {
    players.forEach((p) => p.controls.poll());
    if (players.some((p) => p.controls.pressed.pause || p.controls.pressed.jump)) this.resume();
  }

  resume() {
    if (this.closing) return;
    this.closing = true;
    this.scene.resume(this.world);
    this.scene.stop();
  }
}
