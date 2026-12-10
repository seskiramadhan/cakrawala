// Input as actions. Game code only asks "is jump pressed?", never about keys or buttons.
// Keyboard, gamepad and touch all feed the same actions.

export const ACTIONS = ['left', 'right', 'up', 'down', 'jump', 'attack', 'takeRune', 'dropRune', 'pause'];

const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  Space: 'jump', KeyZ: 'jump', KeyK: 'jump',
  KeyX: 'attack', KeyJ: 'attack',
  KeyC: 'takeRune', KeyL: 'takeRune',
  KeyV: 'dropRune',
  Escape: 'pause', KeyP: 'pause',
};

// Standard gamepad layout: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 9 Start, 12-15 D-pad
const PADMAP = {
  0: 'jump', 2: 'attack', 1: 'attack', 3: 'takeRune', 4: 'dropRune', 5: 'takeRune', 9: 'pause',
  12: 'up', 13: 'down', 14: 'left', 15: 'right',
};
const STICK_DEAD = 0.35;

const keysDown = new Set();
const keysTapped = new Set(); // pressed since the last poll, so a very quick tap is never lost
let keyboardReady = false;

function setupKeyboard() {
  if (keyboardReady) return;
  keyboardReady = true;
  window.addEventListener('keydown', (e) => {
    const action = KEYMAP[e.code];
    if (!action) return;
    if (!e.repeat) keysTapped.add(action);
    keysDown.add(action);
    e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    const action = KEYMAP[e.code];
    if (action) keysDown.delete(action);
  });
  window.addEventListener('blur', () => keysDown.clear());
}

export class Controls {
  constructor(padIndex = 0) {
    setupKeyboard();
    this.padIndex = padIndex;
    this.touch = {};          // set by the touch buttons (ui/touchButtons.js)
    this.down = {};
    this.pressed = {};
    this.released = {};
    this.lastSource = null;   // 'keys' | 'pad' | 'touch'
    ACTIONS.forEach((a) => { this.down[a] = false; this.touch[a] = false; });
  }

  readPad() {
    const out = {};
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads && pads[this.padIndex];
    if (!pad || !pad.connected) return out;
    pad.buttons.forEach((b, i) => {
      const action = PADMAP[i];
      if (action && (b.pressed || b.value > 0.5)) out[action] = true;
    });
    const x = pad.axes[0] || 0;
    const y = pad.axes[1] || 0;
    if (x < -STICK_DEAD) out.left = true;
    if (x > STICK_DEAD) out.right = true;
    if (y < -STICK_DEAD) out.up = true;
    if (y > STICK_DEAD) out.down = true;
    return out;
  }

  // Call once per frame before reading actions.
  poll() {
    const pad = this.readPad();
    ACTIONS.forEach((a) => {
      const k = keysDown.has(a) || keysTapped.has(a);
      const p = !!pad[a];
      const t = !!this.touch[a];
      const now = k || p || t;
      if (now && !this.down[a]) this.lastSource = k ? 'keys' : p ? 'pad' : 'touch';
      this.pressed[a] = now && !this.down[a];
      this.released[a] = !now && this.down[a];
      this.down[a] = now;
    });
    keysTapped.clear();
  }
}
