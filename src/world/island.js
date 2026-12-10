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

function drawGround(g, width, groundY, height) {
  g.fillStyle(OUTLINE, 1);
  puffRow(g, -200, groundY + 4, width + 400, 45, OUTLINE);
  g.fillStyle(CLOUD_EDGE, 1);
  g.fillRect(-200, groundY + 10, width + 400, height - groundY + 200);
  puffRow(g, -200, groundY + 14, width + 400, 46, CLOUD_EDGE);
  g.fillStyle(CLOUD_SHADE, 1);
  g.fillRect(-200, groundY + 26, width + 400, height - groundY + 200);
  g.fillStyle(CLOUD, 1);
  puffRow(g, -200, groundY + 4, width + 400, 40, CLOUD);
  g.fillRect(-200, groundY + 4, width + 400, 30);
  // soft dots for texture
  g.fillStyle(0xffffff, 0.8);
  for (let x = 40; x < width; x += 170) g.fillCircle(x, groundY + 70 + ((x * 13) % 30), 10);
}

export function buildIsland(scene, data) {
  const g = scene.add.graphics().setDepth(5);
  const solids = [];
  const oneWay = [];

  drawGround(g, data.width, data.groundY, data.height);
  const ground = scene.add.zone(data.width / 2, data.groundY + 100, data.width + 400, 200);
  scene.physics.add.existing(ground, true);
  solids.push(ground);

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
