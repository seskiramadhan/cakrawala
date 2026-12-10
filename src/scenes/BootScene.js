import { makeStormPuffTexture, makeSparkTexture } from '../entities/textures.js';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    // Placeholder hero sprite (concept render). Real animation frames come from tools/sprite later.
    this.load.image('garuda-base', 'assets/sprites/garuda-base.png');
    this.load.svg('bg-cloud-kingdom', 'assets/backgrounds/cloud-kingdom.svg', { width: 2560, height: 1440 });
    this.load.json('enemies', 'data/enemies.json');
    this.load.json('island-cloud-kingdom', 'data/islands/cloud-kingdom.json');
  }

  create() {
    makeStormPuffTexture(this);
    makeSparkTexture(this);
    this.scene.launch('Sky', { background: 'bg-cloud-kingdom' });
    this.scene.start('Title');
  }
}
