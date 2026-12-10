import { t, getLanguage, setLanguage, LANGUAGES, onLanguageChange } from '../core/i18n.js';
import { uiUnit } from '../core/screen.js';
import { players } from '../core/players.js';
import { FONT } from '../ui/style.js';
import { GarudaRig } from '../entities/GarudaRig.js';
import { sfx, music } from '../core/audio.js';
import { SoundButton } from '../ui/soundButton.js';

export class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    this.registry.set('skyProgress', 0.5);
    this.started = false;
    this.langTapped = false;
    this.scene.get('Sky').setBackground('bg-village-sky');
    const isTouch = document.body.classList.contains('touch');

    this.rig = new GarudaRig(this, 0, 0, 100);
    this.title = this.add.text(0, 0, '', FONT.title).setOrigin(0.5);
    this.subtitle = this.add.text(0, 0, '', FONT.subtitle).setOrigin(0.5);
    this.prompt = this.add.text(0, 0, '', FONT.body).setOrigin(0.5);
    this.hint = this.add.text(0, 0, '', FONT.small).setOrigin(0.5);

    // Language switch (EN | ID)
    this.langButtons = LANGUAGES.map((code) => {
      const bg = this.add.graphics();
      const label = this.add.text(0, 0, code.toUpperCase(), FONT.button).setOrigin(0.5);
      const zone = this.add.zone(0, 0, 10, 10).setInteractive({ useHandCursor: true });
      zone.on('pointerdown', (p, x, y, e) => {
        e?.stopPropagation?.();
        this.langTapped = true;
        setLanguage(code);
      });
      return { code, bg, label, zone };
    });

    this.soundBtn = new SoundButton(this, () => { this.langTapped = true; });
    music.play('title');
    this.tweens.add({ targets: this.prompt, alpha: 0.35, duration: 800, yoyo: true, repeat: -1 });
    this.heroBob = 0;

    this.refreshText = () => {
      this.title.setText(t('title.name'));
      this.subtitle.setText(t('title.subtitle'));
      this.prompt.setText(t(isTouch ? 'title.start' : 'title.startKeys'));
      this.hint.setText(t(isTouch ? 'controls.touch' : 'controls.keys'));
      this.layout();
    };
    const off = onLanguageChange(this.refreshText);
    this.refreshText();

    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => {
      off();
      this.scale.off('resize', this.layout, this);
    });

    this.input.on('pointerup', () => {
      if (this.langTapped) { this.langTapped = false; return; }
      this.begin();
    });
  }

  layout() {
    const { width, height } = this.scale;
    const u = uiUnit(this);
    this.title.setFontSize(Math.round(u * 13));
    this.subtitle.setFontSize(Math.round(u * 6.5));
    this.prompt.setFontSize(Math.round(u * 4.6));
    this.hint.setFontSize(Math.round(u * 3.2));

    const heroH = height * 0.34;
    this.rig.baseScale = heroH / this.rig.def.height;
    this.heroX = width / 2;
    this.heroY = height * 0.47;
    this.title.setPosition(width / 2, height * 0.56);
    this.subtitle.setPosition(width / 2, height * 0.56 + u * 10);
    this.prompt.setPosition(width / 2, height * 0.8);
    this.hint.setPosition(width / 2, height * 0.9);

    const bw = u * 11, bh = u * 7.5, gap = u * 1.5, margin = u * 3;
    const firstX = width - margin - this.langButtons.length * (bw + gap) + gap;
    this.soundBtn.place(firstX - gap * 2 - bh / 2, margin + bh / 2, bh);
    this.langButtons.forEach((b, i) => {
      const x = width - margin - (this.langButtons.length - i) * (bw + gap) + gap + bw / 2;
      const y = margin + bh / 2;
      const active = b.code === getLanguage();
      b.bg.clear();
      b.bg.fillStyle(active ? 0x1f2a44 : 0xffffff, active ? 0.9 : 0.7);
      b.bg.fillRoundedRect(x - bw / 2, y - bh / 2, bw, bh, bh / 2);
      b.label.setPosition(x, y).setFontSize(Math.round(u * 3.6)).setColor(active ? '#ffffff' : '#1f2a44');
      b.zone.setPosition(x, y).setSize(bw, bh);
      b.zone.input.hitArea.setSize(bw, bh);
    });
  }

  update(time, delta) {
    // a happy little hop every few seconds
    const cycle = (time % 3200) / 3200;
    const hop = cycle > 0.85 ? Math.sin((cycle - 0.85) / 0.15 * Math.PI) : 0;
    this.rig.update({
      x: this.heroX, y: this.heroY - hop * this.scale.height * 0.06,
      facing: 1, ground: hop === 0, moving: false, speed: 0,
      vx: 0, vy: cycle < 0.925 ? -600 : 600, attack: -1, hurt: false,
      squashX: 1, squashY: 1, dt: Math.min(delta, 50) / 1000, time,
    });
    const c = players[0].controls;
    c.poll();
    if (c.pressed.jump || c.pressed.attack || c.pressed.pause) this.begin();
  }

  begin() {
    if (this.started) return;
    this.started = true;
    sfx('start');
    this.cameras.main.fadeOut(250, 255, 255, 255);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('Village', { place: 'village' });
    });
  }
}
