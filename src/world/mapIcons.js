// Little floating islands for the sky map, drawn in code (original shapes) into textures once.

const OUT = 0x4a3f5c;
export const ICON_W = 220, ICON_H = 200;

function islandBase(g, cx, cy) {
  // rocky underside
  g.fillStyle(OUT, 1);
  g.fillTriangle(cx - 82, cy + 4, cx + 82, cy + 4, cx + 6, cy + 86);
  g.fillStyle(0xb7a6e0, 1);
  g.fillTriangle(cx - 74, cy + 8, cx + 74, cy + 8, cx + 6, cy + 78);
  g.fillStyle(0x9b8ad0, 1);
  g.fillTriangle(cx - 10, cy + 8, cx + 74, cy + 8, cx + 6, cy + 78);
  // cloud top
  const puffs = [[-62, 0, 26], [-32, -8, 32], [4, -10, 34], [40, -6, 30], [66, 2, 22]];
  g.fillStyle(OUT, 1);
  puffs.forEach(([x, y, r]) => g.fillCircle(cx + x, cy + y, r + 4));
  g.fillRoundedRect(cx - 92, cy - 6, 184, 28, 14);
  g.fillStyle(0xffffff, 1);
  puffs.forEach(([x, y, r]) => g.fillCircle(cx + x, cy + y, r));
  g.fillRoundedRect(cx - 88, cy - 2, 176, 20, 10);
  g.fillStyle(0xe4e6fb, 1);
  g.fillRoundedRect(cx - 84, cy + 8, 168, 10, 5);
}

function rr(g, x, y, w, h, r, fill) {
  g.fillStyle(fill, 1); g.fillRoundedRect(x, y, w, h, r);
  g.lineStyle(4, OUT, 1); g.strokeRoundedRect(x, y, w, h, r);
}
function tri(g, a, b, c, fill) {
  g.fillStyle(fill, 1); g.fillTriangle(a[0], a[1], b[0], b[1], c[0], c[1]);
  g.lineStyle(4, OUT, 1); g.strokeTriangle(a[0], a[1], b[0], b[1], c[0], c[1]);
}

const LANDMARKS = {
  village(g, cx, cy) {
    // mini eggshell house and nest
    g.fillStyle(0xfff6e6, 1);
    g.fillEllipse(cx - 6, cy - 44, 58, 66);
    g.lineStyle(4, OUT, 1);
    g.strokeEllipse(cx - 6, cy - 44, 58, 66);
    g.fillStyle(0xffffff, 1);
    g.fillTriangle(cx - 36, cy - 66, cx + 24, cy - 66, cx - 6, cy - 90);
    rr(g, cx - 14, cy - 44, 16, 24, 8, 0xb8784a);
    g.fillStyle(0xb07a45, 1); g.fillEllipse(cx - 6, cy - 18, 90, 22);
    g.lineStyle(4, OUT, 1); g.strokeEllipse(cx - 6, cy - 18, 90, 22);
  },
  castle(g, cx, cy) {
    rr(g, cx - 40, cy - 62, 80, 50, 6, 0xfdf3fb);
    rr(g, cx - 54, cy - 78, 24, 66, 6, 0xfdf3fb);
    rr(g, cx + 30, cy - 78, 24, 66, 6, 0xfdf3fb);
    tri(g, [cx - 60, cy - 76], [cx - 24, cy - 76], [cx - 42, cy - 108], 0xffb3cf);
    tri(g, [cx + 24, cy - 76], [cx + 60, cy - 76], [cx + 42, cy - 108], 0xffb3cf);
    tri(g, [cx - 26, cy - 60], [cx + 26, cy - 60], [cx, cy - 98], 0xff9ec4);
    rr(g, cx - 10, cy - 40, 20, 28, 10, 0xc6bdf3);
  },
  library(g, cx, cy) {
    // round tower with a big lantern (owl scholars)
    rr(g, cx - 30, cy - 86, 60, 76, 10, 0xd9c7a8);
    tri(g, [cx - 40, cy - 84], [cx + 40, cy - 84], [cx, cy - 122], 0x8a78d6);
    g.fillStyle(0xffe680, 0.5); g.fillCircle(cx, cy - 56, 20);
    rr(g, cx - 10, cy - 66, 20, 22, 6, 0xffd34d);
    rr(g, cx - 34, cy - 30, 22, 20, 4, 0x9a7650);
    rr(g, cx + 12, cy - 34, 24, 24, 4, 0x8a78d6);
  },
  market(g, cx, cy) {
    for (const [dx, h] of [[-36, 54], [30, 64]]) {
      rr(g, cx + dx - 26, cy - h + 20, 52, h - 30, 6, 0xd9b27c);
      for (let i = 0; i < 4; i++) {
        g.fillStyle(i % 2 ? 0xffffff : 0x5b8ff0, 1);
        g.fillRect(cx + dx - 30 + i * 15, cy - h, 15, 22);
      }
      g.lineStyle(4, OUT, 1); g.strokeRect(cx + dx - 30, cy - h, 60, 22);
    }
    g.fillStyle(0xf2c84b, 1); g.fillCircle(cx - 2, cy - 24, 9);
    g.lineStyle(3, OUT, 1); g.strokeCircle(cx - 2, cy - 24, 9);
  },
  lotus(g, cx, cy) {
    g.fillStyle(0x8fd0ff, 1); g.fillEllipse(cx, cy - 16, 120, 26);
    g.lineStyle(4, OUT, 1); g.strokeEllipse(cx, cy - 16, 120, 26);
    for (const [dx, s] of [[-24, 1], [26, 0.8]]) {
      g.fillStyle(0x6fd38a, 1); g.fillEllipse(cx + dx, cy - 18, 34 * s, 10 * s);
      tri(g, [cx + dx - 12 * s, cy - 22], [cx + dx + 12 * s, cy - 22], [cx + dx, cy - 22 - 28 * s], 0xffb3cf);
      tri(g, [cx + dx - 20 * s, cy - 22], [cx + dx - 2, cy - 22], [cx + dx - 16 * s, cy - 22 - 18 * s], 0xffd6e6);
      tri(g, [cx + dx + 2, cy - 22], [cx + dx + 20 * s, cy - 22], [cx + dx + 16 * s, cy - 22 - 18 * s], 0xffd6e6);
    }
    rr(g, cx - 4, cy - 74, 8, 50, 3, 0x9a6a3f);
    g.fillStyle(0xf6f4f0, 1); g.fillCircle(cx, cy - 78, 14);
    g.fillStyle(0xe0505a, 1); g.fillCircle(cx, cy - 86, 6);
  },
  peak(g, cx, cy) {
    tri(g, [cx - 70, cy - 10], [cx + 60, cy - 10], [cx - 4, cy - 104], 0xb59a86);
    tri(g, [cx - 26, cy - 62], [cx + 18, cy - 62], [cx - 4, cy - 104], 0xffffff);
    rr(g, cx - 6, cy - 140, 6, 40, 3, 0x8a5a30);
    tri(g, [cx, cy - 140], [cx, cy - 118], [cx + 30, cy - 129], 0xf2c84b);
  },
  storm(g, cx, cy) {
    const puffs = [[-40, -40, 30], [-6, -58, 38], [32, -42, 30], [0, -30, 34]];
    g.fillStyle(OUT, 1); puffs.forEach(([x, y, r]) => g.fillCircle(cx + x, cy + y, r + 4));
    g.fillStyle(0x6c6890, 1); puffs.forEach(([x, y, r]) => g.fillCircle(cx + x, cy + y, r));
    g.lineStyle(5, 0x9c97c2, 1);
    g.beginPath(); g.arc(cx, cy - 44, 20, 0, Math.PI * 1.5, false); g.strokePath();
    tri(g, [cx + 6, cy - 22], [cx - 10, cy + 8], [cx + 2, cy + 6], 0xffe680);
    tri(g, [cx + 2, cy + 6], [cx + 14, cy + 4], [cx - 6, cy + 34], 0xffe680);
  },
};

function stormCover(g, cx, cy) {
  const puffs = [[-58, -30, 30], [-20, -52, 38], [24, -48, 36], [60, -24, 28], [0, -14, 40]];
  g.fillStyle(OUT, 0.9); puffs.forEach(([x, y, r]) => g.fillCircle(cx + x, cy + y, r + 4));
  g.fillStyle(0x8f8bb3, 1); puffs.forEach(([x, y, r]) => g.fillCircle(cx + x, cy + y, r));
  g.fillStyle(0xa9a5cc, 1); g.fillCircle(cx - 26, cy - 62, 16);
  g.fillStyle(0xffe680, 1);
  g.fillTriangle(cx + 30, cy - 30, cx + 16, cy + 4, cx + 28, cy + 2);
  g.fillTriangle(cx + 28, cy + 2, cx + 40, cy, cx + 22, cy + 30);
  // question mark made of dots and a curve
  g.lineStyle(9, 0xffffff, 1);
  g.beginPath(); g.arc(cx - 10, cy - 46, 14, Math.PI * 1.1, Math.PI * 2.4, false); g.strokePath();
  g.fillStyle(0xffffff, 1); g.fillCircle(cx - 6, cy - 4, 6);
}

// Render a drawing into a texture at 2x so icons stay sharp on Retina screens.
export const ICON_RES = 2;
function toTexture(scene, g, key) {
  const dt = scene.textures.addDynamicTexture(key, ICON_W * ICON_RES, ICON_H * ICON_RES);
  g.setScale(ICON_RES).setPosition(0, 0);
  dt.draw(g, 0, 0);
  dt.render();
  g.destroy();
}

export function makeMapIcons(scene) {
  const cx = ICON_W / 2, cy = 112;
  for (const [id, draw] of Object.entries(LANDMARKS)) {
    const key = `map-${id}`;
    if (scene.textures.exists(key)) continue;
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    if (id !== 'storm') islandBase(g, cx, cy);
    draw(g, cx, cy);
    toTexture(scene, g, key);
  }
  if (!scene.textures.exists('map-cover')) {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    stormCover(g, cx, cy);
    toTexture(scene, g, 'map-cover');
  }
}
