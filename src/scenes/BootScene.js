import { makeMarketTextures } from '../entities/marketTextures.js';
import { makeStormPuffTexture, makeSparkTexture, makeClanBirdTextures, makeRuneTextures, makeBossTextures, makePuzzleTextures } from '../entities/textures.js';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    // Garuda paper-doll rig (made by tools/sprite/parts.py)
    this.load.atlas('garuda-rig', 'assets/sprites/garuda-rig.png', 'assets/sprites/garuda-rig.json');
    this.load.json('garuda-rig-def', 'assets/sprites/garuda-rig.rig.json');
    this.load.svg('bg-cloud-kingdom', 'assets/backgrounds/cloud-kingdom.svg', { width: 2560, height: 1440 });
    this.load.svg('bg-glitter-market', 'assets/backgrounds/glitter-market.svg', { width: 2560, height: 1440 });
    this.load.svg('bg-village-sky', 'assets/backgrounds/village-sky.svg', { width: 2560, height: 1440 });
    this.load.json('enemies', 'data/enemies.json');
    this.load.json('runes', 'data/runes.json');
    this.load.json('bosses', 'data/bosses.json');
    this.load.json('quests', 'data/quests.json');
    this.load.json('island-cloud-kingdom', 'data/islands/cloud-kingdom.json');
    this.load.json('island-glitter-market', 'data/islands/glitter-market.json');
    this.load.json('village', 'data/village.json');
    this.load.json('map', 'data/map.json');
  }

  create() {
    makeStormPuffTexture(this);
    makeSparkTexture(this);
    makeClanBirdTextures(this);
    makeRuneTextures(this);
    makeBossTextures(this);
    makePuzzleTextures(this);
    makeMarketTextures(this);
    this.scene.launch('Sky', { background: 'bg-village-sky' });
    this.scene.start('Title');
  }
}
