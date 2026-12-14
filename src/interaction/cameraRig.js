// Camera rig: named views, eased flights (last request wins), subtle mouse parallax on the desk view,
// and a horizontal view offset so the subject stays visible beside the realm panel.
import * as THREE from 'three';
import { SEAT_VIEW } from '../scene/layout.js';

export const VIEWS = {
  intro: { pos: [0.0, 1.42, 1.75], target: [0.0, 0.98, -0.2] },
  desk: SEAT_VIEW,
  'ai-lab': { pos: [0.02, 1.14, 0.4], target: [0.02, 1.12, -0.3] },
  iris: {
    pos: [0.0, 0.95, 0.28], target: [0.3, 0.84, -0.1],
    portrait: { pos: [0.1, 1.02, 0.5], target: [0.3, 0.84, -0.12] }, // Pi and lamp both fit a narrow screen
  },
  synth: { pos: [-0.36, 1.01, 0.4], target: [-0.5, 0.76, 0.04] },
  sports: { pos: [0.43, 0.92, 0.14], target: [0.47, 0.8, -0.25] },
  juise: { pos: [0.32, 0.98, 0.45], target: [0.55, 0.82, -0.05] },
  shiftkom: { pos: [0.0, 1.22, 0.86], target: [0.0, 0.95, -0.2] },
};

/** A view's framing for the current screen shape (portrait phones can override). */
const framing = (name) => {
  const v = VIEWS[name];
  return v.portrait && innerWidth < innerHeight ? v.portrait : v;
};

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function createCameraRig(camera, { reducedMotion = false } = {}) {
  const pos = new THREE.Vector3(), target = new THREE.Vector3();
  const from = { pos: new THREE.Vector3(), target: new THREE.Vector3() };
  const to = { pos: new THREE.Vector3(), target: new THREE.Vector3() };
  let t = 1, dur = 1.4, view = 'desk', resolve = null;
  const mouse = new THREE.Vector2(), parallax = new THREE.Vector2();
  const shift = new THREE.Vector2(), shiftTarget = new THREE.Vector2();

  const set = (name) => {
    const v = framing(name);
    pos.set(...v.pos);
    target.set(...v.target);
  };
  set('desk');

  window.addEventListener('pointermove', (e) => {
    mouse.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
  });

  const rig = {
    get view() { return view; },
    get moving() { return t < 1; },
    /** Fly to a named view. Resolves when the flight ends (or immediately with reduced motion). */
    flyTo(name, { instant = false, duration } = {}) {
      if (!VIEWS[name]) return Promise.resolve();
      if (resolve) resolve(); // last request wins: settle the previous promise
      view = name;
      from.pos.copy(pos);
      from.target.copy(target);
      to.pos.set(...framing(name).pos);
      to.target.set(...framing(name).target);
      if (instant || reducedMotion) {
        pos.copy(to.pos);
        target.copy(to.target);
        t = 1;
        return Promise.resolve();
      }
      dur = duration ?? Math.min(2.2, 0.9 + from.pos.distanceTo(to.pos) * 1.1);
      t = 0;
      return new Promise((r) => { resolve = r; });
    },
    jumpTo(name) { view = name; set(name); t = 1; },
    views: VIEWS,
    /** Pixels the panel covers on the right (desktop) or bottom (phone); the scene shifts by half. */
    setPanelShift(x = 0, y = 0) { shiftTarget.set(x, y); },
    update(dt) {
      if (t < 1) {
        t = Math.min(1, t + dt / dur);
        const k = ease(t);
        pos.lerpVectors(from.pos, to.pos, k);
        target.lerpVectors(from.target, to.target, k);
        if (t === 1 && resolve) { resolve(); resolve = null; }
      }
      // gentle head movement, strongest on the desk view
      const amt = reducedMotion ? 0 : view === 'desk' ? 1 : 0.35;
      parallax.lerp(mouse, Math.min(1, dt * 2.5));
      camera.position.set(pos.x + parallax.x * 0.035 * amt, pos.y - parallax.y * 0.02 * amt, pos.z);
      camera.lookAt(target);
      shift.lerp(shiftTarget, reducedMotion ? 1 : Math.min(1, dt * 5));
      const w = innerWidth, h = innerHeight;
      if (Math.abs(shift.x) + Math.abs(shift.y) > 0.5) camera.setViewOffset(w, h, shift.x / 2, shift.y / 2, w, h);
      else if (camera.view && camera.view.enabled) camera.clearViewOffset();
    },
  };
  return rig;
}
