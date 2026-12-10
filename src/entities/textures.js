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

// Clan birds for the nest village: round chibi birds, facing the viewer. Original designs.
const OUTLINE = 0x2a1e2e;

function eyes(g, cx, y, gap, r, closed = false) {
  for (const s of [-1, 1]) {
    if (closed) {
      g.lineStyle(4, 0x1f2a44, 1);
      g.beginPath();
      g.arc(cx + s * gap, y + 2, r * 0.8, Math.PI * 1.15, Math.PI * 1.85, false);
      g.strokePath();
    } else {
      g.fillStyle(0x1f2a44, 1);
      g.fillEllipse(cx + s * gap, y, r * 1.6, r * 2);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(cx + s * gap - r * 0.3, y - r * 0.4, r * 0.4);
    }
  }
}

function bodyBall(g, cx, cy, r, color, belly) {
  g.fillStyle(OUTLINE, 1);
  g.fillCircle(cx, cy, r + 4);
  g.fillStyle(color, 1);
  g.fillCircle(cx, cy, r);
  if (belly != null) {
    g.fillStyle(belly, 1);
    g.fillEllipse(cx, cy + r * 0.38, r * 1.25, r * 0.95);
  }
}

function feet(g, cx, y, color) {
  g.fillStyle(OUTLINE, 1);
  g.fillEllipse(cx - 18, y, 30, 16);
  g.fillEllipse(cx + 18, y, 30, 16);
  g.fillStyle(color, 1);
  g.fillEllipse(cx - 18, y, 25, 11);
  g.fillEllipse(cx + 18, y, 25, 11);
}

function beak(g, cx, y, color, hooked = false) {
  g.fillStyle(OUTLINE, 1);
  g.fillTriangle(cx - 11, y - 3, cx + 11, y - 3, cx, y + (hooked ? 19 : 15));
  g.fillStyle(color, 1);
  g.fillTriangle(cx - 8, y - 1, cx + 8, y - 1, cx, y + (hooked ? 15 : 11));
}

function cheeks(g, cx, y, gap) {
  g.fillStyle(0xff9aa2, 0.9);
  g.fillEllipse(cx - gap, y, 16, 9);
  g.fillEllipse(cx + gap, y, 16, 9);
}

const BIRDS = {
  celepuk(g, cx, cy) {
    // owl scholar: ear tufts, face disk, little round glasses
    g.fillStyle(OUTLINE, 1);
    g.fillTriangle(cx - 46, cy - 26, cx - 20, cy - 46, cx - 50, cy - 66);
    g.fillTriangle(cx + 46, cy - 26, cx + 20, cy - 46, cx + 50, cy - 66);
    g.fillStyle(0x9a7650, 1);
    g.fillTriangle(cx - 42, cy - 30, cx - 24, cy - 44, cx - 46, cy - 58);
    g.fillTriangle(cx + 42, cy - 30, cx + 24, cy - 44, cx + 46, cy - 58);
    bodyBall(g, cx, cy, 50, 0x9a7650, 0xe8d3b0);
    g.fillStyle(0xf1e2c4, 1);
    g.fillEllipse(cx - 17, cy - 10, 36, 36);
    g.fillEllipse(cx + 17, cy - 10, 36, 36);
    eyes(g, cx, cy - 10, 17, 7);
    g.lineStyle(3, 0x8a78d6, 1);
    g.strokeCircle(cx - 17, cy - 10, 15);
    g.strokeCircle(cx + 17, cy - 10, 15);
    g.lineBetween(cx - 2, cy - 10, cx + 2, cy - 10);
    beak(g, cx, cy + 6, 0xf2c84b);
    return 0xf2a33a;
  },
  elang(g, cx, cy) {
    // hawk ranger: white face, hooked beak, brave brows, a gold band
    bodyBall(g, cx, cy, 50, 0xa8673c, 0xf3e6d2);
    g.fillStyle(0xf6efe4, 1);
    g.fillEllipse(cx, cy - 12, 70, 46);
    g.fillStyle(0xf2c84b, 1);
    g.fillRect(cx - 44, cy - 42, 88, 9);
    eyes(g, cx, cy - 12, 15, 6);
    g.lineStyle(4, 0x5a3a24, 1);
    g.lineBetween(cx - 26, cy - 26, cx - 8, cy - 22);
    g.lineBetween(cx + 26, cy - 26, cx + 8, cy - 22);
    beak(g, cx, cy + 2, 0xf2c84b, true);
    cheeks(g, cx, cy + 4, 28);
    return 0xf2c84b;
  },
  murai(g, cx, cy) {
    // magpie trader: black and white with a blue shine, long tail, sly smile
    g.fillStyle(OUTLINE, 1);
    g.fillRoundedRect(cx + 26, cy - 4, 52, 20, 10);
    g.fillStyle(0x2f3350, 1);
    g.fillRoundedRect(cx + 29, cy - 1, 46, 14, 7);
    g.fillStyle(0x5b8ff0, 1);
    g.fillRoundedRect(cx + 50, cy + 1, 22, 10, 5);
    bodyBall(g, cx, cy, 48, 0x2f3350, 0xffffff);
    g.fillStyle(0x5b8ff0, 1);
    g.fillEllipse(cx - 38, cy + 6, 18, 34);
    g.fillEllipse(cx + 38, cy + 6, 18, 34);
    eyes(g, cx, cy - 14, 15, 6);
    beak(g, cx, cy, 0x3a3a48);
    cheeks(g, cx, cy + 2, 27);
    return 0x3a3a48;
  },
  bangau(g, cx, cy) {
    // crane healer: white, red cap, black tail tips, gentle closed eyes
    g.fillStyle(OUTLINE, 1);
    g.fillEllipse(cx + 40, cy + 16, 34, 26);
    g.fillStyle(0x2f2f3a, 1);
    g.fillEllipse(cx + 40, cy + 16, 28, 20);
    bodyBall(g, cx, cy, 50, 0xf6f4f0, 0xffffff);
    g.fillStyle(0xe0505a, 1);
    g.fillEllipse(cx, cy - 44, 34, 16);
    eyes(g, cx, cy - 12, 16, 7, true);
    beak(g, cx, cy, 0x9aa0a8);
    cheeks(g, cx, cy + 2, 28);
    return 0x2f2f3a;
  },
};

export function makeClanBirdTextures(scene) {
  for (const [id, draw] of Object.entries(BIRDS)) {
    const key = `bird-${id}`;
    if (scene.textures.exists(key)) continue;
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    const cx = 70, cy = 76;
    const footColor = draw(g, cx, cy);
    feet(g, cx, cy + 56, footColor);
    g.generateTexture(key, 150, 150);
    g.destroy();
  }
}
