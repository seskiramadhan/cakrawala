// Builds an island screen from its data file (data/islands/*.json):
// a cloud floor plus floating cloud platforms you can jump up through.

import { bakeGraphics } from './bake.js';

const CLOUD = 0xffffff;
const CLOUD_SHADE = 0xe4e6fb;
const CLOUD_EDGE = 0xc9c6ef;
const OUTLINE = 0x7d79b8;

function puffRow(g, x, y, w, r, color) {
  const n = Math.max(2, Math.round(w / (r * 1.3)));
  for (let i = 0; i <= n; i++) {
    const px = x + (w * i) / n;
    const wobble = ((i * 37) % 5) / 5;
    g.fillStyle(color, 1);
    g.fillCircle(px, y + wobble * r * 0.3, r * (0.85 + wobble * 0.3));
  }
}

function drawPlatform(g, p) {
  const h = 34;
  // outline
  g.fillStyle(OUTLINE, 1);
  g.fillRoundedRect(p.x - 11, p.y - 9, p.w + 22, h + 22, 24);
  puffRow(g, p.x + 16, p.y - 2, p.w - 32, 23, OUTLINE);
  puffRow(g, p.x + 10, p.y + h + 4, p.w - 20, 21, OUTLINE);
  // underside shade and edge
  g.fillStyle(CLOUD_EDGE, 1);
  g.fillRoundedRect(p.x - 6, p.y + 2, p.w + 12, h + 8, 20);
  puffRow(g, p.x + 10, p.y + h + 4, p.w - 20, 16, CLOUD_EDGE);
  g.fillStyle(CLOUD_SHADE, 1);
  g.fillRoundedRect(p.x - 2, p.y, p.w + 4, h, 18);
  puffRow(g, p.x + 12, p.y + h - 2, p.w - 24, 13, CLOUD_SHADE);
  // fluffy top
  g.fillStyle(CLOUD, 1);
  g.fillRoundedRect(p.x, p.y - 4, p.w, h - 10, 16);
  puffRow(g, p.x + 16, p.y - 2, p.w - 32, 18, CLOUD);
}

// A stretch of cloud floor from x0 to x1 (gaps between stretches are holes into the sky).
function drawGround(g, x0, x1, groundY, height, openLeft, openRight) {
  // Open sides run past the edge of the place; closed sides (at a hole) get an outlined,
  // rounded cliff, so the cloud looks like it really ends there.
  const L = openLeft ? x0 - 200 : x0, R = openRight ? x1 + 200 : x1;
  const deep = height - groundY + 200;
  const inL = openLeft ? L : L + 7, inR = openRight ? R : R - 7; // inner layers sit inside the outline
  g.fillStyle(OUTLINE, 1);
  puffRow(g, inL + 20, groundY + 4, inR - inL - 40, 45, OUTLINE);
  g.fillRoundedRect(L, groundY - 10, R - L, deep, 36);
  g.fillStyle(CLOUD_EDGE, 1);
  g.fillRoundedRect(inL, groundY - 3, inR - inL, deep, 30);
  puffRow(g, inL + 20, groundY + 14, inR - inL - 40, 46, CLOUD_EDGE);
  g.fillStyle(CLOUD_SHADE, 1);
  g.fillRoundedRect(inL, groundY + 26, inR - inL, deep, 30);
  g.fillStyle(CLOUD, 1);
  puffRow(g, inL + 20, groundY + 4, inR - inL - 40, 40, CLOUD);
  g.fillRoundedRect(inL, groundY - 3, inR - inL, 37, { tl: 30, tr: 30, bl: 0, br: 0 });
  // soft dots for texture
  g.fillStyle(0xffffff, 0.8);
  for (let x = x0 + 40; x < x1 - 20; x += 170) g.fillCircle(x, groundY + 70 + ((x * 13) % 30), 10);
}

// A tall cloud-stone pillar standing on the ground (solid on every side).
function drawPillar(g, p, groundY) {
  const top = groundY - p.h;
  g.fillStyle(OUTLINE, 1);
  g.fillRoundedRect(p.x - 7, top - 7, p.w + 14, p.h + 30, 22);
  g.fillStyle(0xd7d0ee, 1);
  g.fillRoundedRect(p.x, top, p.w, p.h + 20, 18);
  g.fillStyle(0xc4bce3, 1);
  for (let y = top + 40; y < groundY; y += 56) {
    g.fillRoundedRect(p.x + 12, y, p.w * 0.42, 22, 8);
    g.fillRoundedRect(p.x + p.w * 0.52, y + 28, p.w * 0.38, 22, 8);
  }
  // fluffy cap
  puffRow(g, p.x + 10, top + 4, p.w - 20, 22, OUTLINE);
  puffRow(g, p.x + 10, top + 4, p.w - 20, 17, CLOUD);
}

// Cloud door: an arch you walk through to the next area.
function drawDoor(g, x, groundY) {
  const w = 150, h = 230, top = groundY - h;
  g.fillStyle(OUTLINE, 1);
  g.fillRoundedRect(x - w / 2 - 8, top - 8, w + 16, h + 16, { tl: 80, tr: 80, bl: 10, br: 10 });
  g.fillStyle(CLOUD, 1);
  g.fillRoundedRect(x - w / 2, top, w, h, { tl: 74, tr: 74, bl: 6, br: 6 });
  g.fillStyle(0xfff3c8, 1);
  g.fillRoundedRect(x - w / 2 + 26, top + 28, w - 52, h - 28, { tl: 50, tr: 50, bl: 0, br: 0 });
  g.fillStyle(0xffffff, 0.7);
  g.fillCircle(x, top + 90, 22);
  puffRow(g, x - w / 2 - 10, top + 10, w + 20, 26, OUTLINE);
  puffRow(g, x - w / 2 - 10, top + 10, w + 20, 21, CLOUD);
}

export function buildIsland(scene, data) {
  const g = scene.add.graphics().setDepth(5);
  const solids = [];
  const oneWay = [];

  // floor: one or more stretches; gaps between them are holes to fall into
  const segs = data.ground || [[0, data.width]];
  segs.forEach(([x0, x1]) => {
    drawGround(g, x0, x1, data.groundY, data.height, x0 <= 0, x1 >= data.width);
    const a = x0 <= 0 ? x0 - 200 : x0, b = x1 >= data.width ? x1 + 200 : x1;
    const ground = scene.add.zone((a + b) / 2, data.groundY + 100, b - a, 200);
    scene.physics.add.existing(ground, true);
    solids.push(ground);
  });

  (data.pillars || []).forEach((p) => {
    drawPillar(g, p, data.groundY);
    const z = scene.add.zone(p.x + p.w / 2, data.groundY - p.h / 2, p.w, p.h);
    scene.physics.add.existing(z, true);
    solids.push(z);
  });

  (data.exits || []).forEach((e) => { if (e.door !== false) drawDoor(g, e.doorX ?? e.x, data.groundY); });

  data.platforms.forEach((p) => {
    drawPlatform(g, p);
    const z = scene.add.zone(p.x + p.w / 2, p.y + 10, p.w - 8, 20);
    scene.physics.add.existing(z, true);
    oneWay.push(z);
    const b = z.body;
    b.checkCollision.down = false;
    b.checkCollision.left = false;
    b.checkCollision.right = false;
  });

  // draw once into pictures (fast on phones)
  bakeGraphics(scene, g, { x: 0, y: 0, w: data.width, h: data.height }, 5);
  return { solids, oneWay };
}
