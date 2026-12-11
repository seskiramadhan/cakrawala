// Nest village buildings, drawn in code (original shapes, round and cosy).
// Each draw function gets the ground point (x = centre, y = ground line) and returns
// the height of the building so talk bubbles can sit above it.

const OUT = 0x4a3f5c;        // soft dark outline
const CLAN = {
  celepuk: { main: 0x9a7650, accent: 0x8a78d6 },
  murai: { main: 0x2f3350, accent: 0x5b8ff0 },
  bangau: { main: 0xf6f4f0, accent: 0xe0505a },
  elang: { main: 0xa8673c, accent: 0xf2c84b },
};

function roundRect(g, x, y, w, h, r, fill) {
  g.fillStyle(fill, 1);
  g.fillRoundedRect(x, y, w, h, r);
  g.lineStyle(5, OUT, 1);
  g.strokeRoundedRect(x, y, w, h, r);
}

function circle(g, x, y, r, fill, line = 5) {
  g.fillStyle(fill, 1);
  g.fillCircle(x, y, r);
  if (line) { g.lineStyle(line, OUT, 1); g.strokeCircle(x, y, r); }
}

function ellipse(g, x, y, w, h, fill, line = 5) {
  g.fillStyle(fill, 1);
  g.fillEllipse(x, y, w, h);
  if (line) { g.lineStyle(line, OUT, 1); g.strokeEllipse(x, y, w, h); }
}

function shadow(g, x, y, w) {
  g.fillStyle(0x8f8cc9, 0.25);
  g.fillEllipse(x, y + 4, w, 22);
}

// Garuda's home: the big eggshell he hatched from, sitting in a twig nest.
function nest(g, x, y) {
  shadow(g, x, y, 320);
  // eggshell (lower half with a zigzag top edge)
  const ew = 230, eh = 250;
  // the shell is the lower part of an ellipse below a zigzag line
  const pts = [];
  const cy = y - 125, cut = 25 * Math.PI / 180;
  const zx = Math.cos(cut) * ew / 2, zy = cy - Math.sin(cut) * eh / 2;
  for (let i = 0; i <= 10; i++) pts.push({ x: x - zx + (2 * zx * i) / 10, y: zy + (i % 2 ? -22 : 0) });
  for (let a = -25; a <= 205; a += 5) {
    const r = (a * Math.PI) / 180;
    pts.push({ x: x + Math.cos(r) * ew / 2, y: cy + Math.sin(r) * eh / 2 });
  }
  g.fillStyle(0xfff6e6, 1);
  g.fillPoints(pts, true);
  g.lineStyle(5, OUT, 1);
  g.strokePoints(pts, true);
  // speckles
  g.fillStyle(0xf2d7b0, 1);
  [[-60, -120, 9], [45, -95, 7], [70, -140, 6], [-30, -80, 6], [10, -150, 8]].forEach(([dx, dy, r]) => g.fillCircle(x + dx, y + dy, r));
  // round door and window
  roundRect(g, x - 34, y - 112, 68, 86, 34, 0xb8784a);
  circle(g, x + 18, y - 70, 5, 0xf2c84b, 3);
  circle(g, x - 68, y - 128, 18, 0xbfe2ff, 4);
  g.lineStyle(3, OUT, 1);
  g.lineBetween(x - 68, y - 146, x - 68, y - 110);
  g.lineBetween(x - 86, y - 128, x - 50, y - 128);
  // twig nest around the bottom
  ellipse(g, x, y - 26, 330, 78, 0xb07a45);
  g.lineStyle(5, 0x8a5a30, 1);
  for (let i = -5; i <= 5; i++) {
    const tx = x + i * 28;
    g.lineBetween(tx - 22, y - 46 + Math.abs(i) * 2, tx + 22, y - 10 - Math.abs(i) * 2);
  }
  g.lineStyle(5, OUT, 1);
  g.strokeEllipse(x, y - 26, 330, 78);
  // a few twigs sticking out
  g.lineStyle(6, 0x8a5a30, 1);
  g.lineBetween(x - 160, y - 46, x - 190, y - 70);
  g.lineBetween(x + 150, y - 50, x + 186, y - 76);
  return 270;
}

function questBoard(g, x, y) {
  shadow(g, x, y, 170);
  roundRect(g, x - 72, y - 150, 16, 150, 6, 0x9a6a3f);
  roundRect(g, x + 56, y - 150, 16, 150, 6, 0x9a6a3f);
  roundRect(g, x - 84, y - 160, 168, 100, 14, 0xd4a36a);
  // little roof
  g.fillStyle(0xe0705a, 1);
  g.fillTriangle(x - 100, y - 158, x + 100, y - 158, x, y - 205);
  g.lineStyle(5, OUT, 1);
  g.strokeTriangle(x - 100, y - 158, x + 100, y - 158, x, y - 205);
  // empty pins (no quests yet)
  [[-45, -125], [0, -132], [45, -122]].forEach(([dx, dy]) => circle(g, x + dx, y + dy, 6, 0xe0505a, 3));
  return 210;
}

function runeShrine(g, x, y) {
  const c = CLAN.celepuk;
  shadow(g, x, y, 220);
  // stone arch
  g.fillStyle(0xcfcbe6, 1);
  g.fillRoundedRect(x - 95, y - 200, 190, 200, { tl: 95, tr: 95, bl: 8, br: 8 });
  g.lineStyle(5, OUT, 1);
  g.strokeRoundedRect(x - 95, y - 200, 190, 200, { tl: 95, tr: 95, bl: 8, br: 8 });
  g.fillStyle(0x6a5fae, 1);
  g.fillRoundedRect(x - 60, y - 160, 120, 160, { tl: 60, tr: 60, bl: 0, br: 0 });
  // pedestal
  roundRect(g, x - 40, y - 46, 80, 46, 8, 0xa9a4cc);
  // owl-ear points on the arch
  g.fillStyle(c.main, 1);
  g.fillTriangle(x - 80, y - 170, x - 50, y - 196, x - 92, y - 214);
  g.fillTriangle(x + 80, y - 170, x + 50, y - 196, x + 92, y - 214);
  return 220;
}

function shop(g, x, y) {
  const c = CLAN.murai;
  shadow(g, x, y, 230);
  roundRect(g, x - 100, y - 90, 200, 90, 10, 0xd9b27c);           // counter
  roundRect(g, x - 92, y - 190, 14, 110, 5, 0x8a5a30);
  roundRect(g, x + 78, y - 190, 14, 110, 5, 0x8a5a30);
  // striped awning in magpie blue and white
  for (let i = 0; i < 6; i++) {
    g.fillStyle(i % 2 ? 0xffffff : c.accent, 1);
    g.fillRect(x - 115 + i * (230 / 6), y - 215, 230 / 6, 40);
  }
  for (let i = 0; i < 6; i++) {
    g.fillStyle(i % 2 ? 0xffffff : c.accent, 1);
    g.fillCircle(x - 115 + i * (230 / 6) + 230 / 12, y - 175, 230 / 12);
  }
  g.lineStyle(5, OUT, 1);
  g.strokeRect(x - 115, y - 215, 230, 40);
  // jars and a shiny coin
  roundRect(g, x - 70, y - 128, 34, 40, 10, 0xbfe8ff);
  roundRect(g, x - 25, y - 122, 30, 34, 10, 0xffc2d6);
  circle(g, x + 45, y - 108, 16, 0xf2c84b, 4);
  return 230;
}

function healer(g, x, y) {
  const c = CLAN.bangau;
  shadow(g, x, y, 240);
  // round tent
  g.fillStyle(c.main, 1);
  g.fillEllipse(x, y - 70, 230, 150);
  g.fillRect(x - 115, y - 70, 230, 70);
  g.lineStyle(5, OUT, 1);
  g.strokeEllipse(x, y - 70, 230, 150);
  g.lineBetween(x - 115, y - 70, x - 115, y);
  g.lineBetween(x + 115, y - 70, x + 115, y);
  g.lineBetween(x - 115, y, x + 115, y);
  // red crown on top (like a crane's red cap)
  ellipse(g, x, y - 140, 70, 34, c.accent);
  // doorway and leaf sign
  g.fillStyle(0xbfe2ff, 1);
  g.fillRoundedRect(x - 30, y - 80, 60, 80, { tl: 30, tr: 30, bl: 0, br: 0 });
  g.fillStyle(0x6fd38a, 1);
  g.fillEllipse(x + 70, y - 90, 26, 40);
  g.lineStyle(3, OUT, 1);
  g.strokeEllipse(x + 70, y - 90, 26, 40);
  g.lineBetween(x + 70, y - 108, x + 70, y - 72);
  return 170;
}

function arena(g, x, y) {
  const c = CLAN.elang;
  shadow(g, x, y, 300);
  ellipse(g, x, y - 18, 280, 60, 0xf1d9a6);                       // sand floor
  // low round fence
  for (let i = -6; i <= 6; i++) {
    const fx = x + i * 21;
    const fy = y - 18 + Math.sqrt(Math.max(0, 1 - (i / 6.6) ** 2)) * 24;
    roundRect(g, fx - 6, fy - 40, 12, 40, 5, 0xb8784a);
  }
  // two flag poles
  for (const sx of [-1, 1]) {
    const px = x + sx * 150;
    roundRect(g, px - 5, y - 200, 10, 200, 4, 0x8a5a30);
    g.fillStyle(c.accent, 1);
    g.fillTriangle(px, y - 196, px, y - 150, px + sx * 60, y - 173);
    g.lineStyle(4, OUT, 1);
    g.strokeTriangle(px, y - 196, px, y - 150, px + sx * 60, y - 173);
  }
  return 210;
}

// Empty building plot: scaffold, planks and a clan flag.
export function plot(g, x, y, clan) {
  const c = CLAN[clan];
  shadow(g, x, y, 200);
  g.lineStyle(7, 0xb8895a, 1);
  g.strokeRect(x - 70, y - 130, 140, 130);
  g.lineBetween(x - 70, y - 130, x + 70, y);
  g.lineBetween(x + 70, y - 130, x - 70, y);
  g.lineStyle(3, OUT, 0.8);
  g.strokeRect(x - 74, y - 134, 148, 138);
  // planks
  roundRect(g, x - 100, y - 22, 90, 18, 6, 0xd9b27c);
  roundRect(g, x - 92, y - 40, 80, 18, 6, 0xe3c08e);
  // flag in clan colours
  roundRect(g, x + 84, y - 170, 8, 170, 3, 0x8a5a30);
  g.fillStyle(c.main, 1);
  g.fillRect(x + 92, y - 168, 56, 36);
  g.fillStyle(c.accent, 1);
  g.fillRect(x + 92, y - 140, 56, 8);
  g.lineStyle(4, OUT, 1);
  g.strokeRect(x + 92, y - 168, 56, 36);
  return 180;
}

// Sky Perch: the launch spot. Use it to open the sky map and fly to another island.
export function perch(g, x, y) {
  shadow(g, x, y, 210);
  // round wooden launch pad with a feather mark
  ellipse(g, x, y - 12, 190, 40, 0xd9b27c);
  ellipse(g, x, y - 16, 150, 26, 0xe8c896, 3);
  g.fillStyle(0xe0891f, 1);
  g.fillEllipse(x, y - 16, 56, 12);
  // post and T-shaped perch bar
  roundRect(g, x - 9, y - 175, 18, 165, 7, 0x9a6a3f);
  roundRect(g, x - 62, y - 186, 124, 16, 8, 0xb8784a);
  // little windsock in sky blue and white
  roundRect(g, x + 50, y - 230, 6, 50, 3, 0x8a5a30);
  const sock = [
    { x: x + 56, y: y - 228 }, { x: x + 116, y: y - 220 }, { x: x + 112, y: y - 206 }, { x: x + 56, y: y - 200 },
  ];
  g.fillStyle(0x7cc2ff, 1);
  g.fillPoints(sock, true);
  g.fillStyle(0xffffff, 1);
  g.fillPoints([{ x: x + 76, y: y - 225 }, { x: x + 92, y: y - 223 }, { x: x + 90, y: y - 204 }, { x: x + 76, y: y - 203 }], true);
  g.lineStyle(4, OUT, 1);
  g.strokePoints(sock, true);
  // map scroll hanging from the bar
  roundRect(g, x - 52, y - 168, 34, 44, 6, 0xfff3d6);
  g.lineStyle(3, 0x7cc2ff, 1);
  g.lineBetween(x - 45, y - 156, x - 25, y - 150);
  g.lineBetween(x - 45, y - 144, x - 30, y - 138);
  return 235;
}

// A little wooden hint sign.
export function sign(g, x, y) {
  roundRect(g, x - 6, y - 110, 12, 110, 5, 0x9a6a3f);
  roundRect(g, x - 52, y - 150, 104, 62, 12, 0xe3c08e);
  g.fillStyle(0x8a5a30, 1);
  g.fillRoundedRect(x - 6, y - 140, 12, 28, 5);
  g.fillCircle(x, y - 102, 6);
  return 155;
}

export const BUILDINGS = { nest, questBoard, runeShrine, shop, healer, arena };

// Shrine crystal is animated, so it is its own object.
export function shrineCrystal(scene, x, y) {
  const g = scene.add.graphics();
  g.fillStyle(0xbfe8ff, 1);
  g.fillPoints([{ x: 0, y: -40 }, { x: 24, y: 0 }, { x: 0, y: 40 }, { x: -24, y: 0 }], true);
  g.lineStyle(4, OUT, 1);
  g.strokePoints([{ x: 0, y: -40 }, { x: 24, y: 0 }, { x: 0, y: 40 }, { x: -24, y: 0 }], true);
  g.lineStyle(4, 0x8a78d6, 1);
  g.lineBetween(-8, -10, 8, 10);
  g.lineBetween(8, -10, -8, 10);
  g.setPosition(x, y);
  scene.tweens.add({ targets: g, y: y - 12, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  return g;
}
