import { makeStormPuffTexture, makeSparkTexture } from '../entities/textures.js';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    // Garuda paper-doll rig (made by tools/sprite/parts.py)
    this.load.atlas('garuda-rig', 'assets/sprites/garuda-rig.png', 'assets/sprites/garuda-rig.json');
    this.load.json('garuda-rig-def', 'assets/sprites/garuda-rig.rig.json');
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
