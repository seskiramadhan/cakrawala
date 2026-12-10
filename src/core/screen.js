// Sharp canvas on Retina screens: the game runs at device pixels and is shown at CSS size.
// World units: the playfield is always 720 units tall; wide screens show more world, never stretch.

export const WORLD_HEIGHT = 720;

export function pixelRatio() {
  return Math.min(window.devicePixelRatio || 1, 2);
}

export function screenSize() {
  const el = document.getElementById('game');
  const w = Math.max(1, el.clientWidth || window.innerWidth);
  const h = Math.max(1, el.clientHeight || window.innerHeight);
  const dpr = pixelRatio();
  return { cssW: w, cssH: h, dpr, w: Math.round(w * dpr), h: Math.round(h * dpr) };
}

export function watchResize(game) {
  let last = '';
  const apply = () => {
    const s = screenSize();
    const sig = `${s.w}x${s.h}`;
    if (sig === last) return;
    last = sig;
    game.scale.setZoom(1 / s.dpr);
    game.scale.resize(s.w, s.h);
  };
  window.addEventListener('resize', apply);
  window.addEventListener('orientationchange', () => setTimeout(apply, 200));
  // iOS sometimes reports the old size right after rotating
  setInterval(apply, 500);
  apply();
}

// Size helper for UI: a unit that scales with the short side of the screen.
export function uiUnit(scene) {
  return Math.min(scene.scale.width, scene.scale.height) / 100;
}

// iPhone notch / home bar insets, in device pixels.
let probe = null;
export function safeInsets() {
  if (!probe) {
    probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;' +
      'padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);';
    document.body.appendChild(probe);
  }
  const cs = getComputedStyle(probe);
  const d = pixelRatio();
  return {
    top: (parseFloat(cs.paddingTop) || 0) * d,
    right: (parseFloat(cs.paddingRight) || 0) * d,
    bottom: (parseFloat(cs.paddingBottom) || 0) * d,
    left: (parseFloat(cs.paddingLeft) || 0) * d,
  };
}
