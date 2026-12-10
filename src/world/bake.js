// Turns a big Graphics drawing (ground, clouds, buildings) into plain pictures, once.
// Phaser rebuilds a Graphics object's shapes every frame, which is slow on phones
// (thousands of circles). A baked picture costs almost nothing to draw.
//
// The drawing is cut into strips (phones limit texture size) and rendered at the screen's
// zoom so it stays sharp on Retina screens.

import { WORLD_HEIGHT } from '../core/screen.js';

let counter = 0;
const STRIP = 1024; // world units per strip

export function bakeGraphics(scene, g, bounds, depth) {
  const res = Phaser.Math.Clamp(scene.scale.height / WORLD_HEIGHT, 1, 2);
  const images = [];
  for (let sx = bounds.x; sx < bounds.x + bounds.w; sx += STRIP) {
    const w = Math.min(STRIP, bounds.x + bounds.w - sx);
    const key = `baked-${counter++}`;
    const pw = Math.ceil(w * res), ph = Math.ceil(bounds.h * res);
    const dt = scene.textures.addDynamicTexture(key, pw, ph);
    // position and scale the drawing itself, then stamp it (capture's scale option is ignored by Graphics)
    g.setScale(res).setPosition(-sx * res, -bounds.y * res);
    dt.draw(g, 0, 0);
    dt.render();
    const img = scene.add.image(sx, bounds.y, key).setOrigin(0, 0).setScale(1 / res).setDepth(depth);
    images.push(img);
  }
  g.destroy();
  // free the textures when the place closes
  scene.events.once('shutdown', () => images.forEach((img) => {
    const key = img.texture.key;
    img.destroy();
    if (scene.textures.exists(key)) scene.textures.remove(key);
  }));
  return images;
}
