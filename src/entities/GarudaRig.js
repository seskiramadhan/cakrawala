// Garuda as a paper-doll rig: body, wings, feet, cape and crest are separate pictures
// (rendered from the 3D model by tools/sprite/parts.py) moved live in code.
// Style: floppy and waddly.
//
// The rig's origin is the ground point between the feet. Units inside the rig are atlas px.

const LAYERS = ['cape', 'crest', 'wingFar', 'footFar', 'body', 'footNear', 'wingNear'];
const UPPER = new Set(['cape', 'crest', 'wingFar', 'body', 'wingNear']);

const TAU = Math.PI * 2;

// Ayah: no cape, it's cuter (Dec 2026). The cape pictures stay in the atlas; set true to bring it back.
const SHOW_CAPE = false;

export class GarudaRig {
  constructor(scene, x, y, displayHeight, form = 'base') {
    this.scene = scene;
    this.def = scene.cache.json.get('garuda-rig-def');
    this.container = scene.add.container(x, y);
    this.parts = {};
    for (const name of LAYERS) {
      const frame = this.frameFor(name, form);
      const d = this.def.parts[frame];
      const img = scene.add.image(d.at[0], d.at[1], 'garuda-rig', frame);
      img.setOrigin(d.pivot[0] / img.width, d.pivot[1] / img.height);
      if (name === 'cape') img.setVisible(SHOW_CAPE);
      this.container.add(img);
      // current animated values (offset x, offset y, rotation)
      this.parts[name] = { img, rest: { x: d.at[0], y: d.at[1] }, x: 0, y: 0, r: 0 };
    }
    this.form = form;
    this.baseScale = displayHeight / this.def.height;
    this.container.setScale(this.baseScale);

    this.phase = 0;
    this.blinkT = 2000 + Math.random() * 2000;
    this.blinking = 0;
    this.flapT = 0;
    this.crest = { r: 0, v: 0 };
    this.cape = { r: 0, v: 0 };
    this.lastRootR = 0;
  }

  frameFor(name, form) {
    if (name === 'cape' || name === 'crest') return `${name}_${form}`;
    return name;
  }

  setForm(form) {
    if (form === this.form) return;
    this.form = form;
    for (const name of ['cape', 'crest']) {
      const frame = this.frameFor(name, form);
      const d = this.def.parts[frame];
      const p = this.parts[name];
      p.img.setFrame(frame);
      p.img.setOrigin(d.pivot[0] / p.img.width, d.pivot[1] / p.img.height);
    }
  }

  setDepth(d) { this.container.setDepth(d); return this; }
  setAlpha(a) { this.container.setAlpha(a); return this; }

  // A quick double flap (called on the air jump)
  flap() { this.flapT = 320; }

  /**
   * s: { x, y, facing, ground, moving, speed (0..1), vx, vy, attack (0..1 or -1),
   *      hurt (bool), squashX, squashY, dt (s), time (ms) }
   */
  update(s) {
    const dt = s.dt;
    const t = s.time / 1000;
    const k = 1 - Math.exp(-dt * 26);   // how fast parts reach their pose
    const tg = {};                      // target pose per part: [x, y, r]
    for (const n of LAYERS) tg[n] = [0, 0, 0];
    let rootR = 0, upperY = 0, lunge = 0;

    // blink every few seconds
    this.blinkT -= dt * 1000;
    if (this.blinkT <= 0) {
      this.blinking = 130;
      this.blinkT = 1800 + Math.random() * 3200;
      if (Math.random() < 0.2) this.blinkT = 220; // sometimes a double blink
    }
    if (this.blinking > 0) this.blinking -= dt * 1000;
    const wantBlink = this.blinking > 0 || s.hurt;
    const bodyFrame = wantBlink ? 'bodyBlink' : 'body';
    if (this.parts.body.img.frame.name !== bodyFrame) this.parts.body.img.setFrame(bodyFrame);

    if (s.hurt) {
      // surprised: wings up, feet apart
      tg.wingNear[2] = 1.7; tg.wingFar[2] = -1.7;
      tg.footNear[0] = -10; tg.footFar[0] = 10;
      tg.footNear[2] = 0.4; tg.footFar[2] = -0.4;
      rootR = -0.15;
    } else if (!s.ground) {
      const up = s.vy < 0;
      const flap = this.flapT > 0 ? Math.sin((1 - this.flapT / 320) * TAU * 2) : 0;
      if (up) {
        // wings high, feet tucked
        const w = 1.6 + Math.sin(t * 28) * 0.25 + flap * 1.0;
        tg.wingNear[2] = w; tg.wingFar[2] = -w;
        tg.footNear[1] = -8; tg.footFar[1] = -8;
        tg.footNear[2] = -0.35; tg.footFar[2] = -0.35;
      } else {
        // falling: floppy flutter, feet dangle
        const w = 1.2 + Math.sin(t * 24) * 0.6 + flap * 1.0;
        tg.wingNear[2] = w; tg.wingFar[2] = -w;
        tg.footNear[1] = 5; tg.footFar[1] = 3;
        tg.footNear[2] = Math.sin(t * 9) * 0.25; tg.footFar[2] = Math.sin(t * 9 + 1.5) * 0.25;
      }
      rootR = Phaser.Math.Clamp(s.vx * s.facing / 2600, -0.08, 0.14);
    } else if (s.moving) {
      // the waddle
      this.phase += dt * (9 + 7 * s.speed);
      const p = this.phase;
      const stride = 20, lift = 15;
      tg.footNear[0] = Math.sin(p) * stride;
      tg.footNear[1] = -Math.max(0, Math.cos(p)) * lift;
      tg.footNear[2] = Math.sin(p) * 0.4;
      tg.footFar[0] = Math.sin(p + Math.PI) * stride;
      tg.footFar[1] = -Math.max(0, Math.cos(p + Math.PI)) * lift;
      tg.footFar[2] = Math.sin(p + Math.PI) * 0.4;
      upperY = -Math.abs(Math.cos(p)) * 13;
      rootR = Math.sin(p) * 0.14 + 0.05;      // rock side to side, leaning a little forward
      const w = 0.65 + Math.sin(p * 2) * 0.75;  // floppy arm swing
      tg.wingNear[2] = w; tg.wingFar[2] = -(0.65 + Math.sin(p * 2 + 1) * 0.75);
    } else {
      // idle: breathe, little wing sway
      this.phase = 0;
      upperY = Math.sin(t * 2.6) * 3 - 2;
      const w = 0.15 + Math.sin(t * 2.6) * 0.13;
      tg.wingNear[2] = w; tg.wingFar[2] = -w;
      rootR = Math.sin(t * 1.3) * 0.025;
    }

    if (s.attack >= 0) {
      // peck: lean in, wings swept up and back
      const a = Math.sin(s.attack * Math.PI);
      rootR = rootR * (1 - a) + 0.38 * a;
      lunge = 26 * a;
      tg.wingNear[2] = tg.wingNear[2] * (1 - a) + 1.3 * a;
      tg.wingFar[2] = tg.wingFar[2] * (1 - a) - 0.9 * a;
      tg.footNear[0] -= 8 * a;
      tg.footFar[0] += 6 * a;
    }
    if (this.flapT > 0) this.flapT -= dt * 1000;

    // ease every part toward its pose
    for (const n of LAYERS) {
      const p = this.parts[n];
      p.x += (tg[n][0] - p.x) * k;
      p.y += (tg[n][1] + (UPPER.has(n) ? upperY : 0) - p.y) * k;
      p.r += (tg[n][2] - p.r) * k;
    }

    // springy crest and cape (they lag behind the body)
    const rootVel = (rootR - this.lastRootR) / Math.max(dt, 0.001);
    this.lastRootR = rootR;
    const crestTarget = -rootR * 0.9 + Phaser.Math.Clamp(s.vy / 3000, -0.3, 0.3) - rootVel * 0.02;
    spring(this.crest, crestTarget, dt, 260, 9);
    const capeTarget = Math.abs(s.vx) / 900 * 0.3 + (s.ground ? 0 : (s.vy > 0 ? 0.22 : 0.12)) +
      (s.moving ? Math.sin(t * 15) * 0.05 : Math.sin(t * 2) * 0.02);
    spring(this.cape, capeTarget, dt, 160, 8);

    // apply
    for (const n of LAYERS) {
      const p = this.parts[n];
      let r = p.r;
      if (n === 'crest') r += this.crest.r;
      if (n === 'cape') r += this.cape.r;
      p.img.setPosition(p.rest.x + p.x, p.rest.y + p.y);
      p.img.setRotation(r);
    }

    const c = this.container;
    c.setPosition(s.x + lunge * s.facing * this.baseScale, s.y);
    c.setRotation(rootR * s.facing);
    c.setScale(this.baseScale * s.squashX * s.facing, this.baseScale * s.squashY);
  }
}

function spring(o, target, dt, stiff, damp) {
  const steps = Math.ceil(dt / 0.008);
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    o.v += ((target - o.r) * stiff - o.v * damp) * h;
    o.r += o.v * h;
  }
}
