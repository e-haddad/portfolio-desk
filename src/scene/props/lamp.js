// Desk lamp: dark-grey curved base with a catch-all tray, white pleated shade, warm bulb.
// Exposes setOn(t) where t ∈ [0,1] so Iris can fade it out.
import * as THREE from 'three';
import { mesh, std, phys, tube } from './util.js';
import { pleats } from '../textures.js';
import { DESK_Y } from '../layout.js';

export function createLamp() {
  const g = new THREE.Group();
  const grey = std('#3a3b3e', 0.55, 0.15);

  const base = mesh(new THREE.CylinderGeometry(0.085, 0.088, 0.016, 64), grey);
  base.position.y = 0.008;
  g.add(base);
  const rim = mesh(new THREE.TorusGeometry(0.082, 0.005, 12, 64), grey);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.017;
  g.add(rim);
  const tray = mesh(new THREE.CylinderGeometry(0.076, 0.076, 0.002, 64), std('#2b2c2e', 0.7));
  tray.position.y = 0.0165;
  g.add(tray);

  // flat swoosh arm rising from the back of the base and curling forward
  const arm = tube([[0.0, 0.016, -0.06], [0.03, 0.12, -0.075], [0.035, 0.26, -0.06], [0.01, 0.36, -0.03], [-0.03, 0.39, 0.0]], 0.011, grey, 80);
  arm.scale.set(1.6, 1, 1);
  g.add(arm);

  // pleated conical shade, tilted toward the desk
  const shadeGroup = new THREE.Group();
  const pleatTex = pleats();
  pleatTex.repeat.set(1, 1);
  const shadeMat = new THREE.MeshStandardMaterial({
    color: '#f4f1ea', roughness: 0.9, bumpMap: pleatTex, bumpScale: 1.2, side: THREE.DoubleSide,
    emissive: new THREE.Color('#ffb36a'), emissiveIntensity: 0.0,
  });
  const shade = mesh(new THREE.CylinderGeometry(0.048, 0.088, 0.12, 72, 1, true), shadeMat, { cast: false });
  shadeGroup.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.022, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff3dc' }));
  bulb.position.y = -0.03;
  shadeGroup.add(bulb);
  shadeGroup.position.set(-0.05, 0.355, 0.02);
  shadeGroup.rotation.set(0.38, 0, 0.22);
  g.add(shadeGroup);

  // light: a warm spot pointing down and toward the desk centre, plus a faint fill for the wall
  const spot = new THREE.SpotLight('#ffb46b', 1.7, 0, 1.15, 0.9, 2);
  spot.castShadow = true;
  spot.shadow.mapSize.set(1024, 1024);
  spot.shadow.bias = -0.0004;
  spot.shadow.normalBias = 0.02;
  spot.shadow.radius = 5;
  spot.shadow.camera.near = 0.02;
  spot.shadow.camera.far = 2;
  spot.position.set(-0.05, 0.32, 0.03);
  g.add(spot);
  const target = new THREE.Object3D();
  target.position.set(-0.32, -0.02, 0.22);
  g.add(target);
  spot.target = target;
  const fill = new THREE.PointLight('#ffb46b', 0.18, 1.6, 2);
  fill.position.set(-0.05, 0.4, 0.0);
  g.add(fill);

  g.position.set(0.68, DESK_Y, -0.25);
  g.rotation.y = -0.15;
  g.scale.setScalar(0.86);

  const ON = { spot: spot.intensity, fill: fill.intensity, shade: 0.55 };
  const api = {
    group: g,
    level: 1,
    setOn(t) {
      api.level = t;
      spot.intensity = ON.spot * t;
      fill.intensity = ON.fill * t;
      shadeMat.emissiveIntensity = ON.shade * t;
      bulb.material.color.setRGB(1 * t + 0.08, 0.95 * t + 0.07, 0.86 * t + 0.06).multiplyScalar(1 + 2.5 * t);
    },
  };
  api.setOn(1);
  return api;
}
