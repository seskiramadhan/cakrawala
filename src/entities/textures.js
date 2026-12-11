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

// ---- rune loop textures (drawn at 2x for sharp Retina; show them at scale 0.5 × size) ----
export const TEX_RES = 2;

export function bake(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return;
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  draw(g);
  g.setScale(TEX_RES);
  const dt = scene.textures.addDynamicTexture(key, w * TEX_RES, h * TEX_RES);
  dt.draw(g, 0, 0);
  dt.render();
  g.destroy();
}

const RUNE_COLORS = { wind: [0x4fb36a, 0xb8f0c8], frost: [0x4f9be0, 0xcfeaff], fire: [0xe0482f, 0xffc9a8] };

function runeIcon(g, id, cx, cy, s) {
  g.fillStyle(0xffffff, 1);
  g.lineStyle(s * 0.16, 0xffffff, 1);
  if (id === 'wind') {
    g.beginPath(); g.arc(cx + s * 0.15, cy - s * 0.25, s * 0.28, Math.PI * 0.9, Math.PI * 2.3, false); g.strokePath();
    g.lineBetween(cx - s * 0.6, cy + s * 0.03, cx + s * 0.4, cy + s * 0.03);
    g.lineBetween(cx - s * 0.6, cy + s * 0.35, cx + s * 0.2, cy + s * 0.35);
  } else if (id === 'frost') {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      g.lineBetween(cx, cy, cx + Math.cos(a) * s * 0.62, cy + Math.sin(a) * s * 0.62);
    }
  } else if (id === 'fire') {
    g.fillPoints([
      { x: cx, y: cy - s * 0.7 }, { x: cx + s * 0.45, y: cy - s * 0.05 }, { x: cx + s * 0.35, y: cy + s * 0.5 },
      { x: cx - s * 0.35, y: cy + s * 0.5 }, { x: cx - s * 0.45, y: cy }, { x: cx - s * 0.1, y: cy - s * 0.25 },
    ], true);
  }
}

export function makeRuneTextures(scene) {
  // rune orbs and HUD badges
  for (const [id, [main, glow]] of Object.entries(RUNE_COLORS)) {
    bake(scene, `rune-orb-${id}`, 96, 96, (g) => {
      g.fillStyle(glow, 0.45); g.fillCircle(48, 48, 46);
      g.fillStyle(0x2a1e2e, 1); g.fillCircle(48, 48, 32);
      g.fillStyle(main, 1); g.fillCircle(48, 48, 28);
      g.fillStyle(0xffffff, 0.35); g.fillCircle(39, 38, 10);
      runeIcon(g, id, 48, 50, 30);
    });
  }
  // heart pickup / HUD heart
  bake(scene, 'heart', 64, 60, (g) => {
    const heart = (s, col) => {
      g.fillStyle(col, 1);
      g.fillCircle(32 - 13 * s, 22, 15 * s);
      g.fillCircle(32 + 13 * s, 22, 15 * s);
      g.fillTriangle(32 - 27 * s, 27, 32 + 27 * s, 27, 32, 27 + 30 * s);
    };
    heart(1.12, 0x2a1e2e);
    heart(1, 0xff6b8a);
    g.fillStyle(0xffffff, 0.6); g.fillCircle(22, 18, 5);
  });
  bake(scene, 'heart-empty', 64, 60, (g) => {
    const heart = (s, col) => {
      g.fillStyle(col, 1);
      g.fillCircle(32 - 13 * s, 22, 15 * s);
      g.fillCircle(32 + 13 * s, 22, 15 * s);
      g.fillTriangle(32 - 27 * s, 27, 32 + 27 * s, 27, 32, 27 + 30 * s);
    };
    heart(1.12, 0x2a1e2e);
    heart(1, 0xd8d2ea);
  });
  // wind gust projectile
  bake(scene, 'gust', 96, 64, (g) => {
    g.lineStyle(9, 0xffffff, 0.95);
    g.beginPath(); g.arc(56, 30, 18, Math.PI * 0.6, Math.PI * 2.2, false); g.strokePath();
    g.lineBetween(8, 30, 52, 30);
    g.lineStyle(6, 0xb8f0c8, 0.95);
    g.lineBetween(14, 46, 66, 46);
    g.lineBetween(24, 14, 48, 14);
  });
  // ice block around a frozen enemy
  bake(scene, 'ice-block', 120, 110, (g) => {
    g.fillStyle(0x2a1e2e, 0.9); g.fillRoundedRect(4, 4, 112, 102, 22);
    g.fillStyle(0xbfe8ff, 0.75); g.fillRoundedRect(9, 9, 102, 92, 18);
    g.fillStyle(0xffffff, 0.7);
    g.fillTriangle(22, 22, 44, 22, 22, 50);
    g.fillRect(88, 70, 8, 22);
  });
  // Drizzle Drop: a bouncy raindrop (from the stage card)
  bake(scene, 'drizzle-drop', 110, 130, (g) => {
    const drop = (grow, col) => {
      g.fillStyle(col, 1);
      g.fillCircle(55, 80, 42 + grow);
      g.fillTriangle(55, 4 - grow, 55 - 38 - grow, 66, 55 + 38 + grow, 66);
    };
    drop(5, 0x2a1e2e);
    drop(0, 0x8fc8ff);
    g.fillStyle(0xffffff, 0.6); g.fillEllipse(36, 70, 14, 26);
    g.fillStyle(0x1f2a44, 1); g.fillEllipse(43, 84, 11, 15); g.fillEllipse(67, 84, 11, 15);
    g.fillStyle(0xffffff, 1); g.fillCircle(41, 80, 3.5); g.fillCircle(65, 80, 3.5);
    g.fillStyle(0xff9aa2, 0.9); g.fillEllipse(32, 96, 12, 7); g.fillEllipse(78, 96, 12, 7);
    g.lineStyle(3.5, 0x1f2a44, 1);
    g.beginPath(); g.arc(55, 96, 7, Math.PI * 0.15, Math.PI * 0.85, false); g.strokePath();
  });
}

// ---- boss: Grumble Nimbus (giant grumpy rain cloud), its raindrops and the Storm Shard ----
function nimbusBody(g) {
  const puffs = [[70, 150, 62], [130, 100, 80], [210, 84, 92], [290, 104, 78], [340, 156, 58], [200, 170, 96], [110, 180, 60], [290, 186, 64]];
  g.fillStyle(0x2a1e2e, 1); puffs.forEach(([x, y, r]) => g.fillCircle(x, y, r + 7));
  g.fillStyle(0x7d78a6, 1); puffs.forEach(([x, y, r]) => g.fillCircle(x, y, r));
  g.fillStyle(0x9a95c4, 1); g.fillCircle(150, 80, 38); g.fillCircle(230, 66, 26);
}

export function makeBossTextures(scene) {
  bake(scene, 'nimbus', 410, 280, (g) => {
    nimbusBody(g);
    // angry brows and eyes
    g.lineStyle(10, 0x1f2a44, 1);
    g.lineBetween(118, 108, 178, 132); g.lineBetween(292, 108, 232, 132);
    g.fillStyle(0x1f2a44, 1); g.fillEllipse(160, 156, 34, 44); g.fillEllipse(250, 156, 34, 44);
    g.fillStyle(0xffffff, 1); g.fillCircle(153, 145, 8); g.fillCircle(243, 145, 8);
    g.fillStyle(0x1f2a44, 1); g.fillEllipse(205, 214, 42, 24);
    g.fillStyle(0xff9aa2, 0.7); g.fillEllipse(110, 190, 30, 14); g.fillEllipse(300, 190, 30, 14);
  });
  bake(scene, 'nimbus-tired', 410, 280, (g) => {
    nimbusBody(g);
    // dizzy swirl eyes and a puffing mouth
    g.lineStyle(7, 0x1f2a44, 1);
    for (const cx of [160, 250]) {
      g.beginPath(); g.arc(cx, 156, 20, 0, Math.PI * 1.6, false); g.strokePath();
      g.beginPath(); g.arc(cx, 156, 9, Math.PI, Math.PI * 2.6, false); g.strokePath();
    }
    g.fillStyle(0x1f2a44, 1); g.fillCircle(205, 216, 16);
    g.fillStyle(0xff9aa2, 0.8); g.fillEllipse(110, 190, 30, 14); g.fillEllipse(300, 190, 30, 14);
    g.fillStyle(0xffffff, 0.9); g.fillCircle(330, 230, 10); g.fillCircle(350, 210, 6);
  });
  bake(scene, 'raindrop', 24, 36, (g) => {
    g.fillStyle(0x2a1e2e, 1); g.fillCircle(12, 23, 11); g.fillTriangle(12, 0, 2, 20, 22, 20);
    g.fillStyle(0x7cb8ff, 1); g.fillCircle(12, 23, 8); g.fillTriangle(12, 4, 5, 20, 19, 20);
    g.fillStyle(0xffffff, 0.7); g.fillCircle(9, 21, 3);
  });
  bake(scene, 'storm-shard', 90, 120, (g) => {
    g.fillStyle(0xfff3a8, 0.35); g.fillCircle(45, 60, 44);
    const pts = [{ x: 45, y: 6 }, { x: 78, y: 50 }, { x: 58, y: 112 }, { x: 32, y: 112 }, { x: 12, y: 50 }];
    g.fillStyle(0x2a1e2e, 1); g.fillPoints(pts.map((p) => ({ x: 45 + (p.x - 45) * 1.1, y: 60 + (p.y - 60) * 1.08 })), true);
    g.fillStyle(0x9f8bff, 1); g.fillPoints(pts, true);
    g.fillStyle(0xc9bcff, 1); g.fillPoints([{ x: 45, y: 6 }, { x: 78, y: 50 }, { x: 45, y: 60 }], true);
    g.fillStyle(0xffffff, 0.8); g.fillTriangle(30, 44, 40, 30, 38, 70);
  });
}

// ---- puzzle pieces: rune bloom pots, water spout, ice step ----
export function makePuzzleTextures(scene) {
  for (const [id, [main, glow]] of Object.entries(RUNE_COLORS)) {
    bake(scene, `bloom-${id}`, 110, 120, (g) => {
      // stem and leaves
      g.lineStyle(7, 0x2a1e2e, 1); g.lineBetween(55, 70, 55, 18);
      g.lineStyle(4, 0x6fd38a, 1); g.lineBetween(55, 70, 55, 18);
      g.fillStyle(0x2a1e2e, 1); g.fillEllipse(38, 52, 30, 16); g.fillEllipse(72, 46, 30, 16);
      g.fillStyle(0x6fd38a, 1); g.fillEllipse(38, 52, 25, 11); g.fillEllipse(72, 46, 25, 11);
      // open petals in the rune colour
      g.fillStyle(0x2a1e2e, 1); for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; g.fillCircle(55 + Math.cos(a) * 13, 14 + Math.sin(a) * 11, 10); }
      g.fillStyle(main, 1); for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; g.fillCircle(55 + Math.cos(a) * 13, 14 + Math.sin(a) * 11, 7.5); }
      g.fillStyle(glow, 1); g.fillCircle(55, 14, 7);
      // pot
      g.fillStyle(0x2a1e2e, 1); g.fillRoundedRect(22, 66, 66, 52, 12);
      g.fillStyle(0xe0896a, 1); g.fillRoundedRect(27, 71, 56, 42, 9);
      g.fillStyle(0x2a1e2e, 1); g.fillRoundedRect(16, 62, 78, 18, 8);
      g.fillStyle(0xf0a07e, 1); g.fillRoundedRect(20, 65, 70, 12, 6);
      g.fillStyle(main, 1); g.fillCircle(55, 94, 9);
    });
  }
  bake(scene, 'spout', 120, 150, (g) => {
    // puddle with a little fountain
    g.fillStyle(0x2a1e2e, 1); g.fillEllipse(60, 136, 116, 28);
    g.fillStyle(0x8fd0ff, 1); g.fillEllipse(60, 135, 106, 20);
    g.fillStyle(0x2a1e2e, 1); g.fillRoundedRect(44, 54, 32, 84, 16);
    g.fillStyle(0xbfe8ff, 1); g.fillRoundedRect(49, 58, 22, 80, 11);
    g.fillStyle(0x2a1e2e, 1); g.fillCircle(60, 50, 24);
    g.fillStyle(0xbfe8ff, 1); g.fillCircle(60, 50, 19);
    g.fillStyle(0xffffff, 0.8); g.fillCircle(53, 44, 6); g.fillCircle(30, 30, 6); g.fillCircle(92, 26, 5); g.fillCircle(84, 60, 4);
  });
  bake(scene, 'ice-step', 120, 160, (g) => {
    g.fillStyle(0x2a1e2e, 1); g.fillRoundedRect(6, 6, 108, 152, 18);
    g.fillStyle(0xbfe8ff, 1); g.fillRoundedRect(12, 12, 96, 140, 14);
    g.fillStyle(0xdff4ff, 1); g.fillRoundedRect(12, 12, 96, 26, 12);
    g.fillStyle(0xffffff, 0.75); g.fillTriangle(26, 46, 46, 46, 26, 98); g.fillRect(84, 100, 8, 34);
  });
}
