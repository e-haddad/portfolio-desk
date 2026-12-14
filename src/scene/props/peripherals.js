// Keyboard (tenkeyless, slate keycaps + two orange accents), mouse, folded headphones, iPhone.
import * as THREE from 'three';
import { mesh, rbox, std, phys, hotspot, tube } from './util.js';
import { keyLegends, liveTexture } from '../textures.js';
import { DESK_Y, TOP } from '../layout.js';

// ---------------------------------------------------------------- keyboard
function tklLayout() {
  const keys = [];
  const row = (y, spec, x0 = 0) => {
    let x = x0;
    for (const s of spec) {
      if (typeof s === 'number') { x += s; continue; }
      const [label, w = 1, tone = 'alpha'] = Array.isArray(s) ? s : [s];
      keys.push({ x, y, w, label, tone });
      x += w;
    }
  };
  const F = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => [`F${a + i}`, 1, 'mod']);
  row(0, [['esc', 1, 'orange'], 1, ...F(1, 4), 0.5, ...F(5, 8), 0.5, ...F(9, 12), 0.25, ['', 1, 'mod'], ['', 1, 'mod'], ['', 1, 'orange']]);
  row(1.25, ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', ['delete', 2, 'mod'], 0.25, ['ins', 1, 'mod'], ['home', 1, 'mod'], ['pgup', 1, 'mod']]);
  row(2.25, [['tab', 1.5, 'mod'], 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', ['\\', 1.5], 0.25, ['del', 1, 'mod'], ['end', 1, 'mod'], ['pgdn', 1, 'mod']]);
  row(3.25, [['caps', 1.75, 'mod'], 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", ['return', 2.25, 'mod']]);
  row(4.25, [['shift', 2.25, 'mod'], 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', ['shift', 2.75, 'mod'], 1.25, ['↑', 1, 'mod']]);
  row(5.25, [['control', 1.25, 'mod'], ['option', 1.25, 'mod'], ['command', 1.25, 'mod'], ['', 6.25, 'alpha'], ['command', 1.25, 'mod'], ['fn', 1.25, 'mod'], ['control', 1.25, 'mod'], 0.25, ['←', 1, 'mod'], ['↓', 1, 'mod'], ['→', 1, 'mod']]);
  return keys;
}

export function createKeyboard() {
  const g = new THREE.Group();
  const U = 0.0191;
  const layout = tklLayout();
  const cols = 18.25, rows = 6.25;
  const W = cols * U, D = rows * U;

  const caseMesh = mesh(rbox(W + 0.012, 0.022, D + 0.012, 0.004), std('#2a2c30', 0.5, 0.5));
  caseMesh.position.y = 0.011;
    g.add(caseMesh);

  const tones = { alpha: std('#5d6874', 0.62), mod: std('#3b4148', 0.62), orange: std('#e2662a', 0.55) };
  const capGeo = rbox(1, 1, 1, 0.12, 2);
  const counts = { alpha: 0, mod: 0, orange: 0 };
  layout.forEach((k) => counts[k.tone]++);
  const inst = {};
  for (const t of Object.keys(tones)) {
    inst[t] = new THREE.InstancedMesh(capGeo, tones[t], counts[t]);
    inst[t].castShadow = inst[t].receiveShadow = true;
    inst[t].userData.n = 0;
    g.add(inst[t]);
  }
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  q.identity();
  const capH = 0.0095, gap = 0.0016;
  for (const k of layout) {
    const z = -D / 2 + (k.y + 0.5) * U;
    p.set(-W / 2 + (k.x + k.w / 2) * U, 0.022 + capH / 2, z);
    s.set(k.w * U - gap, capH, U - gap);
    m.compose(p, q, s);
    const im = inst[k.tone];
    im.setMatrixAt(im.userData.n++, m);
  }

  // legends: one transparent overlay just above the keycap tops
  const PX = 64;
  const legend = new THREE.Mesh(
    new THREE.PlaneGeometry(W, D),
    new THREE.MeshStandardMaterial({ map: keyLegends(layout, PX, cols * PX, rows * PX), transparent: true, roughness: 0.6, depthWrite: false }),
  );
  legend.rotation.x = -Math.PI / 2;
  legend.position.y = 0.022 + capH + 0.0003;
  g.add(legend);

  g.position.set(0.03, TOP, 0.13);
  g.rotation.y = 0.01;
  return g;
}

// ---------------------------------------------------------------- mouse
export function createMouse() {
  const g = new THREE.Group();
  const shell = mesh(new THREE.SphereGeometry(0.5, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), phys({ color: '#4a4d52', roughness: 0.45, clearcoat: 0.3 }));
  shell.scale.set(0.066, 0.04, 0.115);
  g.add(shell);
  const base = mesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 48), std('#2b2d30', 0.6));
  base.scale.set(0.066, 0.004, 0.115);
  base.position.y = 0.002;
  g.add(base);
  const wheel = mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.006, 20), std('#1a1a1b', 0.5));
  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(0, 0.0185, -0.028);
  g.add(wheel);
  g.position.set(0.34, TOP + 0.001, 0.15);
  g.rotation.y = -0.12;
  return g;
}

// ---------------------------------------------------------------- headphones (folded, cups down)
export function createHeadphones() {
  const g = new THREE.Group();
  const matte = std('#151516', 0.7, 0.05);
  const cupGeo = new THREE.CylinderGeometry(0.044, 0.046, 0.026, 48);
  for (const [x, z, ry] of [[-0.045, 0.02, 0.2], [0.05, 0.035, -0.25]]) {
    const cup = mesh(cupGeo, matte);
    cup.position.set(x, 0.016, z);
    cup.rotation.y = ry;
    const cap = mesh(new THREE.SphereGeometry(0.046, 32, 12, 0, Math.PI * 2, 0, 0.45), matte);
    cap.position.y = -0.004;
    cup.add(cap);
    const cushion = mesh(new THREE.TorusGeometry(0.036, 0.011, 16, 48), std('#0e0e0f', 0.85));
    cushion.rotation.x = Math.PI / 2;
    cushion.position.y = -0.014;
    cup.add(cushion);
    const slider = mesh(rbox(0.012, 0.006, 0.03, 0.003), std('#2a2a2c', 0.4, 0.5));
    slider.position.set(0, 0.018, -0.042);
    cup.add(slider);
    g.add(cup);
  }
  g.add(tube([[-0.09, 0.03, 0.02], [-0.07, 0.06, -0.05], [0.0, 0.07, -0.085], [0.07, 0.06, -0.05], [0.095, 0.03, 0.035]], 0.012, matte, 64));
  g.position.set(-0.3, DESK_Y, -0.13);
  g.rotation.y = 0.35;
  return g;
}

// ---------------------------------------------------------------- iPhone (SE-style, lying on the mat)
export function createPhone() {
  const g = new THREE.Group();
  const body = mesh(rbox(0.067, 0.0075, 0.138, 0.0035, 4), phys({ color: '#18191b', metalness: 0.6, roughness: 0.3 }));
  body.position.y = 0.00375;
  g.add(body);
  const screen = liveTexture(320, 660);
  drawPhone(screen.ctx, 'lock');
  screen.texture.needsUpdate = true;
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.063, 0.134),
    new THREE.MeshPhysicalMaterial({ map: screen.texture, emissiveMap: screen.texture, emissive: new THREE.Color(0.25, 0.25, 0.25), roughness: 0.06, clearcoat: 1, metalness: 0 }),
  );
  glass.rotation.x = -Math.PI / 2;
  glass.position.y = 0.0076;
  g.add(glass);
  g.position.set(-0.29, TOP, 0.14);
  g.rotation.y = 0.14;
  g.userData.screen = screen;
  g.userData.glass = glass;
  g.userData.draw = (mode) => { drawPhone(screen.ctx, mode); screen.texture.needsUpdate = true; };
  return hotspot(g, 'shiftkom', 'iPhone · Shiftkom');
}

function drawPhone(c, mode) {
  const W = 320, H = 660;
  c.fillStyle = '#060607';
  c.fillRect(0, 0, W, H);
  // home-button bezel look: black top/bottom areas, display in the middle
  const top = 92, bottom = 92;
  if (mode === 'app') {
    c.fillStyle = '#0f1013';
    c.fillRect(0, top, W, H - top - bottom);
    c.fillStyle = '#f5ede0';
    c.textAlign = 'center';
    c.font = '600 44px Inter, sans-serif';
    c.fillText('شفتكم', W / 2, H / 2 - 10);
    c.font = '500 22px Inter, sans-serif';
    c.fillStyle = 'rgba(245,237,224,0.7)';
    c.fillText('Shiftkom', W / 2, H / 2 + 30);
  } else {
    c.fillStyle = '#0b0b0d';
    c.fillRect(0, top, W, H - top - bottom);
  }
  c.strokeStyle = 'rgba(255,255,255,0.18)';
  c.lineWidth = 3;
  c.beginPath();
  c.arc(W / 2, H - bottom / 2, 24, 0, Math.PI * 2);
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.14)';
  c.fillRect(W / 2 - 28, top / 2 - 3, 56, 6);
}
