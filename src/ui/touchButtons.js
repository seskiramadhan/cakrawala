// On-screen buttons for iPad / iPhone. They feed the same actions as keys and gamepad.
// Every finger is checked each frame, so you can slide between left and right
// and hold a direction while tapping jump or peck.

import { uiUnit, safeInsets } from '../core/screen.js';

const BUTTONS = [
  { action: 'left', icon: 'left', side: 'L' },
  { action: 'right', icon: 'right', side: 'L' },
  { action: 'attack', icon: 'peck', side: 'R' },
  { action: 'jump', icon: 'jump', side: 'R' },
];

export class TouchButtons {
  constructor(scene, controls) {
    this.scene = scene;
    this.controls = controls;
    this.g = scene.add.graphics().setDepth(100);
    this.buttons = BUTTONS.map((b) => ({ ...b, x: 0, y: 0, r: 0, down: false }));
    this.visible = document.body.classList.contains('touch');
    this.layout();
  }

  layout() {
    const { width, height } = this.scene.scale;
    const u = uiUnit(this.scene);
    const inset = safeInsets();
    const r = Phaser.Math.Clamp(u * 8.5, 40, 180);
    const m = u * 5;
    const by = height - m - r - inset.bottom * 0.6;
    const [left, right, attack, jump] = this.buttons;
    left.x = m + r + inset.left; left.y = by;
    right.x = left.x + r * 2.35; right.y = by;
    jump.x = width - m - r - inset.right; jump.y = by;
    attack.x = jump.x - r * 2.35; attack.y = by - r * 0.55;
    this.buttons.forEach((b) => { b.r = r; });
    this.draw();
  }

  update() {
    if (!this.visible) return;
    const pointers = this.scene.input.manager.pointers.filter((p) => p.isDown);
    const hit = new Set();
    for (const p of pointers) {
      // pick the nearest button within reach (generous so thumbs don't slip off)
      let best = null, bestD = Infinity;
      for (const b of this.buttons) {
        const d = Phaser.Math.Distance.Between(p.x, p.y, b.x, b.y);
        if (d < b.r * 1.45 && d < bestD) { best = b; bestD = d; }
      }
      if (best) hit.add(best.action);
    }
    let changed = false;
    for (const b of this.buttons) {
      const now = hit.has(b.action);
      if (now !== b.down) changed = true;
      b.down = now;
      this.controls.touch[b.action] = now;
    }
    if (changed) this.draw();
  }

  setActionIcon(icon) {
    const b = this.buttons.find((x) => x.action === 'attack');
    if (b.icon === icon) return;
    b.icon = icon;
    this.draw();
  }

  release() {
    this.buttons.forEach((b) => { b.down = false; this.controls.touch[b.action] = false; });
    this.draw();
  }

  setVisible(v) {
    this.visible = v && document.body.classList.contains('touch');
    if (!this.visible) this.release();
    this.draw();
  }

  draw() {
    const g = this.g;
    g.clear();
    if (!this.visible) return;
    for (const b of this.buttons) {
      const s = b.down ? 0.92 : 1;
      const r = b.r * s;
      g.fillStyle(0x1f2a44, b.down ? 0.35 : 0.18);
      g.fillCircle(b.x, b.y + b.r * 0.08, r);
      g.fillStyle(0xffffff, b.down ? 0.8 : 0.42);
      g.fillCircle(b.x, b.y, r);
      g.lineStyle(Math.max(2, b.r * 0.06), 0xffffff, 0.9);
      g.strokeCircle(b.x, b.y, r);
      g.fillStyle(0x1f2a44, 0.85);
      drawIcon(g, b.icon, b.x, b.y, r * 0.45);
    }
  }
}

function drawIcon(g, icon, x, y, s) {
  if (icon === 'left') g.fillTriangle(x - s, y, x + s * 0.7, y - s, x + s * 0.7, y + s);
  if (icon === 'right') g.fillTriangle(x + s, y, x - s * 0.7, y - s, x - s * 0.7, y + s);
  if (icon === 'jump') {
    g.fillTriangle(x, y - s, x - s, y + s * 0.1, x + s, y + s * 0.1);
    g.fillRect(x - s * 0.35, y, s * 0.7, s * 0.9);
  }
  if (icon === 'rune') {
    // grab: a little orb with a sparkle
    g.fillCircle(x, y + s * 0.1, s * 0.62);
    g.fillStyle(0xffffff, 1);
    g.fillTriangle(x, y - s * 0.35, x + s * 0.12, y + s * 0.05, x - s * 0.12, y + s * 0.05);
    g.fillTriangle(x, y + s * 0.5, x + s * 0.12, y + s * 0.1, x - s * 0.12, y + s * 0.1);
    g.fillTriangle(x - s * 0.4, y + s * 0.08, x, y - s * 0.04, x, y + s * 0.2);
    g.fillTriangle(x + s * 0.4, y + s * 0.08, x, y - s * 0.04, x, y + s * 0.2);
  }
  if (icon === 'talk') {
    // speech bubble with three dots
    g.fillRoundedRect(x - s, y - s * 0.75, s * 2, s * 1.3, s * 0.45);
    g.fillTriangle(x - s * 0.5, y + s * 0.4, x - s * 0.1, y + s * 0.4, x - s * 0.65, y + s * 0.95);
    g.fillStyle(0xffffff, 1);
    for (const dx of [-0.5, 0, 0.5]) g.fillCircle(x + dx * s, y - s * 0.1, s * 0.15);
  }
  if (icon === 'peck') {
    // a little burst
    const pts = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
      const rr = i % 2 === 0 ? s : s * 0.45;
      pts.push(new Phaser.Math.Vector2(x + Math.cos(a) * rr, y + Math.sin(a) * rr));
    }
    g.fillPoints(pts, true);
  }
}
