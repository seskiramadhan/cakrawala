// 🔊 sound on/off button (title and HUD). Drawn as a little speaker; tap to toggle.

import { isSoundOn, setSoundOn, onSoundChange, sfx } from '../core/audio.js';

export class SoundButton {
  constructor(scene, onTap) {
    this.scene = scene;
    this.g = scene.add.graphics().setDepth(100);
    this.zone = scene.add.zone(0, 0, 10, 10).setInteractive({ useHandCursor: true }).setDepth(100);
    this.zone.on('pointerdown', (p, x, y, e) => {
      e?.stopPropagation?.();
      if (onTap) onTap();
      setSoundOn(!isSoundOn());
      sfx('tap');
    });
    this.off = onSoundChange(() => this.draw());
    scene.events.once('shutdown', () => this.off());
    this.x = 0; this.y = 0; this.s = 40;
  }

  place(x, y, s) {
    this.x = x; this.y = y; this.s = s;
    this.zone.setPosition(x, y).setSize(s * 1.3, s * 1.3);
    this.zone.input.hitArea.setSize(s * 1.3, s * 1.3);
    this.draw();
  }

  draw() {
    const { g, x, y, s } = this;
    const on = isSoundOn();
    g.clear();
    g.fillStyle(0xffffff, 0.6);
    g.fillCircle(x, y, s / 2);
    g.fillStyle(0x1f2a44, 0.85);
    // speaker
    g.fillRect(x - s * 0.24, y - s * 0.09, s * 0.12, s * 0.18);
    g.fillTriangle(x - s * 0.14, y - s * 0.09, x + s * 0.04, y - s * 0.24, x + s * 0.04, y + s * 0.24);
    g.fillTriangle(x - s * 0.14, y + s * 0.09, x + s * 0.04, y - s * 0.24, x + s * 0.04, y + s * 0.24);
    g.lineStyle(Math.max(2, s * 0.07), 0x1f2a44, 0.85);
    if (on) {
      g.beginPath(); g.arc(x + s * 0.06, y, s * 0.13, -0.9, 0.9, false); g.strokePath();
      g.beginPath(); g.arc(x + s * 0.06, y, s * 0.24, -0.9, 0.9, false); g.strokePath();
    } else {
      g.lineBetween(x + s * 0.1, y - s * 0.1, x + s * 0.28, y + s * 0.1);
      g.lineBetween(x + s * 0.28, y - s * 0.1, x + s * 0.1, y + s * 0.1);
    }
  }
}
