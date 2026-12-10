import { loadLanguages, t, onLanguageChange } from './core/i18n.js';
import { screenSize, watchResize } from './core/screen.js';
import { startUpdateChecks } from './core/updates.js';
import { initAudio } from './core/audio.js';
import { BootScene } from './scenes/BootScene.js';
import { SkyScene } from './scenes/SkyScene.js';
import { TitleScene } from './scenes/TitleScene.js';
import { IslandScene } from './scenes/IslandScene.js';
import { VillageScene } from './scenes/VillageScene.js';
import { HudScene } from './scenes/HudScene.js';
import { PauseScene } from './scenes/PauseScene.js';
import { MapScene } from './scenes/MapScene.js';

function updateRotateText() {
  document.getElementById('rotate-text').textContent = t('rotate.message');
}

async function start() {
  await loadLanguages();
  updateRotateText();
  onLanguageChange(updateRotateText);
  startUpdateChecks();
  initAudio();

  const s = screenSize();
  const game = new Phaser.Game({
    type: Phaser.WEBGL,
    parent: 'game',
    backgroundColor: '#7cc2ff',
    width: s.w,
    height: s.h,
    scale: { mode: Phaser.Scale.NONE, zoom: 1 / s.dpr },
    input: { activePointers: 4 },
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 2000 }, debug: false } },
    render: { antialias: true, roundPixels: false },
    scene: [BootScene, SkyScene, TitleScene, VillageScene, IslandScene, HudScene, PauseScene, MapScene],
  });
  watchResize(game);
  window.__game = game; // handy for tests and debugging
}

start();
