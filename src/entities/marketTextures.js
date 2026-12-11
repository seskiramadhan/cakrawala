// Glitter Market textures: Sticky Taffy, Bandit Beetle, the candy wall, Baron Gemguzzler,
// his coins and gems. Drawn once at TEX_RES for sharp Retina screens (original art).

import { bake } from './textures.js';

const O = 0x2a1e2e;      // outline
const NAVY = 0x1f2a44;   // eyes

function eye(g, x, y, r) {
  g.fillStyle(NAVY, 1); g.fillEllipse(x, y, r * 1.6, r * 2);
  g.fillStyle(0xffffff, 1); g.fillCircle(x - r * 0.3, y - r * 0.4, r * 0.4);
}

function dizzy(g, x, y, r) {
  g.lineStyle(5, NAVY, 1);
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 1.6, false); g.strokePath();
  g.beginPath(); g.arc(x, y, r * 0.45, Math.PI, Math.PI * 2.6, false); g.strokePath();
}

export function makeMarketTextures(scene) {
  // Sticky Taffy: a soft caramel blob with drips and a cream swirl
  bake(scene, 'sticky-taffy', 120, 96, (g) => {
    const blob = [[60, 58, 52, 36], [34, 72, 30, 22], [86, 72, 30, 22]];
    g.fillStyle(O, 1); blob.forEach(([x, y, w, h]) => g.fillEllipse(x, y, w * 2 + 12, h * 2 + 12));
    g.fillCircle(22, 88, 9); g.fillCircle(98, 88, 9);
    g.fillStyle(0xe8a04a, 1); blob.forEach(([x, y, w, h]) => g.fillEllipse(x, y, w * 2, h * 2));
    g.fillCircle(22, 88, 6); g.fillCircle(98, 88, 6);
    g.fillStyle(0xf6c27a, 1); g.fillEllipse(56, 40, 58, 26);
    g.lineStyle(5, 0xfff1d6, 1); g.beginPath(); g.arc(60, 40, 14, Math.PI * 0.9, Math.PI * 2.2, false); g.strokePath();
    eye(g, 46, 62, 7); eye(g, 76, 62, 7);
    g.fillStyle(0xff9aa2, 0.8); g.fillEllipse(32, 74, 14, 7); g.fillEllipse(90, 74, 14, 7);
    g.lineStyle(3, NAVY, 1); g.beginPath(); g.arc(61, 72, 6, 0.2, Math.PI - 0.2, false); g.strokePath();
  });

  // Bandit Beetle: round shiny shell, a little bandit mask, facing right
  bake(scene, 'bandit-beetle', 120, 84, (g) => {
    // legs
    g.lineStyle(6, O, 1);
    [[34, 66, 26, 82], [56, 70, 52, 84], [78, 68, 84, 82]].forEach(([a, b, c, d]) => g.lineBetween(a, b, c, d));
    // antennae
    g.lineBetween(96, 36, 106, 12); g.lineBetween(102, 40, 116, 22);
    g.fillStyle(0xffd34d, 1); g.fillCircle(106, 12, 5); g.fillCircle(116, 22, 5);
    // shell
    g.fillStyle(O, 1); g.fillEllipse(54, 50, 96, 66);
    g.fillStyle(0x4a3f8a, 1); g.fillEllipse(54, 50, 86, 56);
    g.fillStyle(0x6a5fb8, 1); g.fillEllipse(46, 38, 54, 26);
    g.lineStyle(4, O, 1); g.lineBetween(54, 22, 54, 78);
    g.fillStyle(0xffd34d, 1); g.fillCircle(36, 56, 5); g.fillCircle(70, 60, 4);
    // head with mask
    g.fillStyle(O, 1); g.fillCircle(94, 50, 24);
    g.fillStyle(0x7a6ad0, 1); g.fillCircle(94, 50, 19);
    g.fillStyle(O, 1); g.fillRoundedRect(76, 38, 38, 16, 7);
    g.fillStyle(0xffffff, 1); g.fillCircle(90, 46, 5); g.fillCircle(104, 46, 5);
    g.fillStyle(NAVY, 1); g.fillCircle(91, 46, 3); g.fillCircle(105, 46, 3);
    g.fillStyle(0xff9aa2, 0.8); g.fillEllipse(100, 60, 10, 5);
  });

  // Candy wall: a tall stack of striped hard candy
  bake(scene, 'taffy-wall', 140, 490, (g) => {
    g.fillStyle(O, 1); g.fillRoundedRect(4, 20, 132, 468, 26);
    for (let y = 26, i = 0; y < 482; y += 38, i++) {
      g.fillStyle(i % 2 ? 0xfff1d6 : 0xff8fb0, 1);
      g.fillRoundedRect(11, y, 118, Math.min(38, 482 - y), 14);
    }
    g.fillStyle(0xffffff, 0.5); g.fillRoundedRect(24, 40, 14, 420, 7);
    // caramel drips on top
    g.fillStyle(O, 1); g.fillEllipse(70, 24, 140, 40);
    g.fillStyle(0xe8a04a, 1); g.fillEllipse(70, 24, 128, 30);
    [[30, 48], [64, 62], [104, 52]].forEach(([x, y]) => { g.fillStyle(O, 1); g.fillCircle(x, y, 10); g.fillStyle(0xe8a04a, 1); g.fillCircle(x, y, 7); g.fillRect(x - 7, 24, 14, y - 24); });
  });

  const toad = (g, tired) => {
    // basket
    g.fillStyle(O, 1); g.fillRoundedRect(64, 296, 232, 122, 22);
    g.fillStyle(0xb8784a, 1); g.fillRoundedRect(71, 303, 218, 108, 17);
    g.lineStyle(5, 0x8a5a30, 1);
    for (let x = 100; x < 280; x += 36) g.lineBetween(x, 308, x, 404);
    g.lineBetween(76, 352, 284, 352);
    // gems peeking out of the basket
    [[110, 300, 0xff6fae], [150, 294, 0x6fd0ff], [210, 296, 0xa8f0a0], [250, 300, 0xffd34d]].forEach(([x, y, c]) => {
      g.fillStyle(O, 1); g.fillTriangle(x, y - 22, x - 17, y + 2, x + 17, y + 2);
      g.fillStyle(c, 1); g.fillTriangle(x, y - 16, x - 11, y, x + 11, y);
    });
    // toad head and body
    g.fillStyle(O, 1); g.fillEllipse(180, 268, 184, 128);
    g.fillStyle(0x7cc46a, 1); g.fillEllipse(180, 268, 170, 114);
    g.fillStyle(0xd8f0b0, 1); g.fillEllipse(180, 294, 112, 52);
    // eyes on top
    for (const ex of [136, 224]) {
      g.fillStyle(O, 1); g.fillCircle(ex, 222, 30);
      g.fillStyle(0x7cc46a, 1); g.fillCircle(ex, 222, 24);
      g.fillStyle(0xffffff, 1); g.fillCircle(ex, 222, 17);
      if (tired) dizzy(g, ex, 222, 11); else eye(g, ex + 2, 224, 8);
    }
    if (!tired) { g.lineStyle(4, 0xf2c84b, 1); g.strokeCircle(224, 222, 20); g.lineStyle(2, 0xf2c84b, 1); g.lineBetween(244, 226, 256, 262); }
    // mouth
    g.lineStyle(6, NAVY, 1);
    if (tired) { g.fillStyle(NAVY, 1); g.fillEllipse(180, 280, 30, 22); }
    else { g.beginPath(); g.arc(180, 254, 44, 0.45, Math.PI - 0.45, false); g.strokePath(); }
    g.fillStyle(0xff9aa2, 0.85); g.fillEllipse(112, 276, 26, 13); g.fillEllipse(248, 276, 26, 13);
    // top hat (tipped over when tired)
    const hx = tired ? 214 : 180, hy = tired ? 196 : 190;
    g.fillStyle(O, 1); g.fillRoundedRect(hx - 32, hy - 42, 64, 50, 8); g.fillRoundedRect(hx - 46, hy + 2, 92, 14, 7);
    g.fillStyle(0x3a2f52, 1); g.fillRoundedRect(hx - 27, hy - 37, 54, 42, 6); g.fillRoundedRect(hx - 41, hy + 5, 82, 8, 4);
    g.fillStyle(0xe0505a, 1); g.fillRect(hx - 27, hy - 8, 54, 9);
  };

  // Baron Gemguzzler on his balloon (toad + basket centre at y 310 of 420)
  bake(scene, 'baron', 360, 420, (g) => {
    // ropes
    g.lineStyle(4, O, 1); g.lineBetween(100, 180, 84, 300); g.lineBetween(260, 180, 276, 300);
    // balloon
    g.fillStyle(O, 1); g.fillEllipse(180, 100, 232, 204);
    g.fillStyle(0xf2c84b, 1); g.fillEllipse(180, 100, 218, 190);
    g.fillStyle(0xe0891f, 1); g.fillEllipse(180, 100, 120, 190);
    g.fillStyle(0xf2c84b, 1); g.fillEllipse(180, 100, 50, 190);
    g.fillStyle(0xffffff, 0.55); g.fillEllipse(120, 56, 34, 56);
    g.fillStyle(O, 1); g.fillRoundedRect(158, 190, 44, 18, 6);
    toad(g, false);
  });

  bake(scene, 'baron-tired', 360, 420, (g) => {
    // popped balloon: a crumpled rag drooping over the basket
    g.fillStyle(O, 1); g.fillEllipse(110, 214, 110, 52); g.fillTriangle(70, 210, 40, 270, 100, 236);
    g.fillStyle(0xf2c84b, 1); g.fillEllipse(110, 214, 98, 40); g.fillTriangle(74, 214, 48, 262, 96, 236);
    g.fillStyle(0xe0891f, 1); g.fillEllipse(118, 214, 40, 30);
    toad(g, true);
    g.fillStyle(0xffffff, 0.9); g.fillCircle(300, 230, 9); g.fillCircle(318, 210, 6);
  });

  bake(scene, 'coin', 36, 36, (g) => {
    g.fillStyle(O, 1); g.fillCircle(18, 18, 17);
    g.fillStyle(0xffd34d, 1); g.fillCircle(18, 18, 13);
    g.lineStyle(3, 0xc48a1a, 1); g.strokeCircle(18, 18, 8);
    g.fillStyle(0xffffff, 0.8); g.fillCircle(13, 12, 3);
  });

  bake(scene, 'gem', 40, 46, (g) => {
    const pts = [{ x: 20, y: 2 }, { x: 38, y: 18 }, { x: 20, y: 44 }, { x: 2, y: 18 }];
    g.fillStyle(O, 1); g.fillPoints(pts, true);
    g.fillStyle(0xff6fae, 1); g.fillPoints([{ x: 20, y: 7 }, { x: 33, y: 18 }, { x: 20, y: 38 }, { x: 7, y: 18 }], true);
    g.fillStyle(0xffc2de, 1); g.fillTriangle(20, 7, 33, 18, 20, 18);
    g.fillStyle(0xffffff, 0.8); g.fillCircle(15, 16, 3);
  });
}
