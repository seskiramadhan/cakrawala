// Garuda three.js model (toon shading + outline shells), shared by garuda.html and parts.html.
// Every mesh is tagged with the rig part it belongs to (userData.part), so parts.html can
// render each part on its own for the in-game paper-doll rig.
// Rules (CLAUDE.md): round chibi bird, orange-gold, 3-feather crest; NOT the national emblem.
import * as THREE from 'three';

export const FORMS = {
  base: { sc: 0xc9473d, crest: 'feather' },
  frost: { sc: 0x4f9be0, crest: 'ice' },
  fire: { sc: 0xe0482f, crest: 'fire' },
  wind: { sc: 0x4fb36a, crest: 'leaf' },
};

const gd = new Uint8Array([105, 105, 115, 255, 190, 190, 200, 255, 255, 255, 255, 255]);
const grad = new THREE.DataTexture(gd, 3, 1, THREE.RGBAFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const mat = (c) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad });
const lineMat = new THREE.MeshBasicMaterial({ color: 0x2a1e2e, side: THREE.BackSide });

let tag = 'body';
function part(geo, color, parent, pos, scale, rot, ol) {
  const m = new THREE.Mesh(geo, mat(color));
  if (pos) m.position.set(...pos); if (scale) m.scale.set(...scale); if (rot) m.rotation.set(...rot);
  m.userData.part = tag;
  if (ol !== 0) { const o = new THREE.Mesh(geo, lineMat); const k = ol || 1.05; o.scale.set(k, k, k); o.userData.part = tag; m.add(o); }
  parent.add(m); return m;
}
const SPH = (r) => new THREE.SphereGeometry(r, 32, 24);

// sx = +1 is the bird's own left side. With the default turn (ry > 0, facing screen-right)
// the +1 side is the FAR side and the -1 side is the NEAR side.
const side = (sx) => (sx > 0 ? 'Far' : 'Near');

// Joint points (model space) used as pivots for the rig.
export const JOINTS = {
  anchor: [0, 0, 0.05],                  // ground point between the feet
  body: [0, 0.1, 0.05],
  wingNear: [-0.47, 0.66, -0.04],
  wingFar: [0.47, 0.66, -0.04],
  footNear: [-0.2, 0.2, 0.1],
  footFar: [0.2, 0.2, 0.1],
  cape: [0, 1.05, -0.2],
  crest: [0, 1.16, -0.02],
};

export function build(v, opts = {}) {
  const g = new THREE.Group();
  tag = 'body';
  part(SPH(0.58), 0xf5a93a, g, [0, 0.66, 0], [1, 0.97, 0.97], null, 1.05);
  part(new THREE.SphereGeometry(0.585, 32, 20, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.52, Math.PI * 0.36), 0xffe9bf, g, [0, 0.66, 0], [1, 0.97, 0.97], null, 0);
  const blink = !!opts.blink;
  for (const sx of [1, -1]) {
    tag = 'wing' + side(sx);
    part(SPH(0.2), 0xe0891f, g, [sx * 0.56, 0.6, -0.04], [0.6, 1, 0.85], [0, 0, sx * -0.35], 1.08);
    tag = 'foot' + side(sx);
    part(SPH(0.15), 0xd9622b, g, [sx * 0.2, 0.07, 0.1], [1.05, 0.55, 1.35], null, 1.08);
    tag = 'body';
    if (blink) {
      // closed eyes: a soft curved line
      part(SPH(0.1), 0x1f2a44, g, [sx * 0.18, 0.76, 0.5], [0.9, 0.16, 0.45], [0, sx * 0.38, 0], 0);
    } else {
      part(SPH(0.1), 0x1f2a44, g, [sx * 0.18, 0.78, 0.5], [0.85, 1.15, 0.45], [0, sx * 0.38, 0], 0);
      part(SPH(0.04), 0xffffff, g, [sx * 0.18 - 0.025, 0.82, 0.545], null, null, 0);
      part(SPH(0.018), 0xffffff, g, [sx * 0.18 + 0.02, 0.74, 0.55], null, null, 0);
    }
    part(SPH(0.08), 0xff9aa2, g, [sx * 0.36, 0.64, 0.44], [1, 0.55, 0.3], [0, sx * 0.7, 0], 0);
  }
  part(new THREE.ConeGeometry(0.08, 0.15, 12), 0xffc233, g, [0, 0.66, 0.6], [1.1, 1, 0.8], [Math.PI / 2, 0, 0], 1.12);
  tag = 'cape';
  const cape = part(new THREE.SphereGeometry(0.64, 28, 18, Math.PI * 1.15, Math.PI * 0.7, Math.PI * 0.3, Math.PI * 0.5), v.sc, g, [0, 0.66, -0.02], null, null, 1.03);
  cape.material.side = THREE.DoubleSide;
  tag = 'crest';
  const top = new THREE.Group(); top.position.set(0, 1.18, -0.02); g.add(top);
  const tri = [[0, 0, 0.0], [-0.13, -0.04, 0.5], [0.13, -0.04, -0.5]];
  if (v.crest === 'feather') for (const [x, y, r] of tri) part(SPH(0.09), 0xd9622b, top, [x, y + 0.08, 0], [0.75, 1.9, 0.6], [0, 0, r], 1.1);
  if (v.crest === 'ice') for (const [x, y, r] of tri) part(new THREE.ConeGeometry(0.08, 0.34, 5), 0xbfe8ff, top, [x, y + 0.1, 0], null, [0, 0, r], 1.1);
  if (v.crest === 'fire') { for (const [x, y, r] of tri) part(new THREE.ConeGeometry(0.1, 0.36, 8), 0xff7a2f, top, [x, y + 0.1, 0], null, [0, 0, r], 1.1); part(new THREE.ConeGeometry(0.06, 0.22, 8), 0xffd34d, top, [0, 0.06, 0.06], null, null, 0); }
  if (v.crest === 'leaf') for (const [x, y, r] of tri) part(SPH(0.1), 0x6fd38a, top, [x, y + 0.08, 0], [0.6, 1.9, 0.3], [0, 0, r], 1.1);
  return g;
}

export function makeStage(S) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(S, S); renderer.setClearColor(0, 0); document.body.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-1.15, 1.15, 1.25, -1.05, 0.1, 50);
  const el = 20 * Math.PI / 180; cam.position.set(0, 0.75 + Math.sin(el) * 10, Math.cos(el) * 10); cam.lookAt(0, 0.75, 0);
  scene.add(new THREE.AmbientLight(0xffffff, 1.0));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(2, 6, 6); scene.add(sun);
  return { renderer, scene, cam, THREE };
}
