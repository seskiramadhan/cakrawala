// Textures drawn in code (original shapes). Replaced by rendered sprites as the art grows.

export function makeStormPuffTexture(scene) {
  if (scene.textures.exists('storm-puff')) return;
  const W = 140, H = 120;
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  // soft outline
  g.fillStyle(0x5d5a7a, 1);
  [[40, 70, 34], [70, 52, 40], [100, 70, 34], [70, 80, 38]].forEach(([x, y, r]) => g.fillCircle(x, y, r + 4));
  // body puffs
  g.fillStyle(0x9c97c2, 1);
  [[40, 70, 34], [70, 52, 40], [100, 70, 34], [70, 80, 38]].forEach(([x, y, r]) => g.fillCircle(x, y, r));
  g.fillStyle(0xb9b4dc, 1);
  g.fillCircle(60, 44, 18);
  // little storm streak on top
  g.fillStyle(0xffe680, 1);
  g.fillTriangle(74, 6, 64, 26, 74, 24);
  g.fillTriangle(74, 24, 82, 22, 70, 42);
  // eyes (grumpy but cute)
  g.fillStyle(0x1f2a44, 1);
  g.fillEllipse(56, 70, 12, 16);
  g.fillEllipse(86, 70, 12, 16);
  g.fillStyle(0xffffff, 1);
  g.fillCircle(58, 66, 3);
  g.fillCircle(88, 66, 3);
  // brows
  g.lineStyle(4, 0x1f2a44, 1);
  g.lineBetween(46, 56, 62, 60);
  g.lineBetween(96, 56, 80, 60);
  // mouth
  g.lineStyle(3, 0x1f2a44, 1);
  g.beginPath();
  g.arc(71, 92, 6, Math.PI * 1.15, Math.PI * 1.85, false);
  g.strokePath();
  g.generateTexture('storm-puff', W, H);
  g.destroy();
}

export function makeSparkTexture(scene) {
  if (scene.textures.exists('spark')) return;
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  g.fillStyle(0xffffff, 1);
  g.fillCircle(8, 8, 8);
  g.generateTexture('spark', 16, 16);
  g.clear();
  g.fillStyle(0xffffff, 1);
  g.fillTriangle(16, 0, 20, 12, 32, 16);
  g.fillTriangle(32, 16, 20, 20, 16, 32);
  g.fillTriangle(16, 32, 12, 20, 0, 16);
  g.fillTriangle(0, 16, 12, 12, 16, 0);
  g.generateTexture('star', 32, 32);
  g.destroy();
}
