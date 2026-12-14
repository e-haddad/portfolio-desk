// Generic collectibles from Edward's desk: the glossy "GAME OVER" bear, a basketball-player
// figurine (no real likeness, number or team marks), and a fabric sphere smart speaker.
import * as THREE from 'three';
import { mesh, rbox, std, phys, hotspot } from './util.js';
import { pixelDecal, fabric } from '../textures.js';
import { DESK_Y } from '../layout.js';

function decal(texture, w, h) {
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: texture, transparent: true, roughness: 0.25, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
}

function chestPrint() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 400;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff';
  g.font = '900 128px Inter, sans-serif';
  g.textAlign = 'left';
  g.fillText('GAME', 70, 150);
  g.fillText('VER', 190, 310);
  g.fillStyle = '#ffd400';
  g.beginPath(); g.arc(128, 266, 52, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#222';
  g.beginPath(); g.arc(110, 252, 7, 0, 7); g.arc(146, 252, 7, 0, 7); g.fill();
  g.strokeStyle = '#222'; g.lineWidth = 7;
  g.beginPath(); g.arc(128, 270, 26, 0.2, Math.PI - 0.2); g.stroke();
  g.fillStyle = '#d9263a';
  g.font = 'italic 600 54px "Instrument Serif", serif';
  g.fillText('is just', 230, 210);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createBear() {
  const g = new THREE.Group();
  const gloss = phys({ color: '#0b0b0c', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.06, metalness: 0 });
  const add = (geo, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = mesh(geo, gloss); m.position.set(x, y, z); m.scale.set(sx, sy, sz); g.add(m); return m; };
  // legs + feet
  for (const x of [-0.022, 0.022]) add(rbox(0.04, 0.075, 0.05, 0.008), x, 0.0375, 0.0);
  // body (slightly tapered by a scaled rounded box)
  add(rbox(0.088, 0.088, 0.058, 0.012), 0, 0.12, 0);
  // arms
  for (const s of [-1, 1]) {
    const arm = add(new THREE.CapsuleGeometry(0.014, 0.06, 6, 16), s * 0.054, 0.118, 0.004);
    arm.rotation.z = s * 0.12;
  }
  // head + ears
  const head = add(new THREE.SphereGeometry(0.06, 48, 32), 0, 0.212, 0, 1.0, 0.82, 0.86);
  head.name = 'head';
  for (const s of [-1, 1]) {
    const ear = add(new THREE.CylinderGeometry(0.024, 0.024, 0.014, 32), s * 0.04, 0.262, -0.004);
    ear.rotation.x = Math.PI / 2;
  }
  // pixel eyes: white/blue on its right, red heart on its left
  const eyeW = pixelDecal(['WWWW', 'WWBW', 'WWBW', 'WWWW'], { W: '#f4f4f4', B: '#2f6fe0' }, 16);
  const heart = pixelDecal(['.RR.RR.', 'RRRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...'], { R: '#d9263a' }, 16);
  const e1 = decal(eyeW, 0.026, 0.026); e1.position.set(-0.023, 0.214, 0.0535); e1.rotation.y = -0.38; g.add(e1);
  const e2 = decal(heart, 0.03, 0.026); e2.position.set(0.023, 0.215, 0.0535); e2.rotation.y = 0.38; g.add(e2);
  g.userData.eyes = [e1, e2];
  const print = decal(chestPrint(), 0.07, 0.055); print.position.set(0, 0.122, 0.0296); g.add(print);

  g.position.set(0.33, DESK_Y, -0.3);
  g.rotation.y = -0.18;
  return hotspot(g, 'bear', 'GAME OVER bear · press start');
}

export function createFigurine() {
  const g = new THREE.Group();
  const vinyl = (c) => phys({ color: c, roughness: 0.35, clearcoat: 0.6 });
  const skin = vinyl('#8a5a3c');
  const red = vinyl('#c4202d');
  const white = vinyl('#f1efea');
  // clear round stand
  const stand = mesh(new THREE.CylinderGeometry(0.03, 0.032, 0.004, 48), phys({ color: '#ffffff', transmission: 0.9, roughness: 0.05, thickness: 0.004, ior: 1.45, transparent: true, opacity: 0.6 }), { cast: false });
  stand.position.y = 0.002;
  g.add(stand);
  // sneakers + legs
  for (const x of [-0.009, 0.009]) {
    const shoe = mesh(rbox(0.013, 0.008, 0.02, 0.003), white); shoe.position.set(x, 0.008, 0.003); g.add(shoe);
    const leg = mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.022, 16), skin); leg.position.set(x, 0.022, 0); g.add(leg);
  }
  const shorts = mesh(rbox(0.032, 0.016, 0.02, 0.004), red); shorts.position.y = 0.038; g.add(shorts);
  const jersey = mesh(rbox(0.03, 0.03, 0.019, 0.005), red); jersey.position.y = 0.06; g.add(jersey);
  const trim = mesh(new THREE.TorusGeometry(0.0075, 0.0012, 8, 24), white); trim.position.set(0, 0.075, 0.003); trim.rotation.x = Math.PI / 2.4; g.add(trim);
  for (const s of [-1, 1]) {
    const arm = mesh(new THREE.CapsuleGeometry(0.004, 0.02, 4, 12), skin);
    arm.position.set(s * 0.019, 0.058, 0.004); arm.rotation.z = s * 0.35; arm.rotation.x = s > 0 ? -0.6 : 0; g.add(arm);
  }
  // oversized vinyl-toy head with short dark hair cap and simple dot eyes
  const head = mesh(new THREE.SphereGeometry(0.026, 40, 28), skin); head.position.y = 0.1; head.scale.set(1, 0.95, 0.95); g.add(head);
  const hair = mesh(new THREE.SphereGeometry(0.0265, 40, 20, 0, Math.PI * 2, 0, 1.05), vinyl('#1b1411')); hair.position.y = 0.1015; g.add(hair);
  for (const s of [-1, 1]) {
    const eye = mesh(new THREE.SphereGeometry(0.0028, 12, 8), std('#0a0a0a', 0.2)); eye.position.set(s * 0.009, 0.098, 0.0236); g.add(eye);
  }
  // the basketball in its hand
  const ball = mesh(new THREE.SphereGeometry(0.0105, 32, 20), phys({ color: '#d4632a', roughness: 0.75 }));
  ball.position.set(0.026, 0.05, 0.014);
  const seam = mesh(new THREE.TorusGeometry(0.0106, 0.0006, 6, 32), std('#2a1408', 0.8));
  ball.add(seam);
  const seam2 = seam.clone(); seam2.rotation.y = Math.PI / 2; ball.add(seam2);
  g.add(ball);
  g.userData.ball = ball;

  g.scale.setScalar(1.05);
  g.position.set(0.465, DESK_Y, -0.255);
  g.rotation.y = -0.35;
  return hotspot(g, 'sports', 'Basketball figurine · AI Sports Trainer');
}

export function createSpeaker() {
  const g = new THREE.Group();
  const sphere = mesh(new THREE.SphereGeometry(0.05, 48, 32), std('#ffffff', 0.95, 0, { map: fabric('#2b2b2e') }));
  sphere.position.y = 0.046;
  g.add(sphere);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.0015, 8, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 0.6, 1.4) }));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.004;
  ring.visible = false;
  g.add(ring);
  g.position.set(0.57, DESK_Y, -0.32);
  return g;
}
