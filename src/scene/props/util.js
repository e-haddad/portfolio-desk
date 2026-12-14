import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const std = (color, roughness = 0.6, metalness = 0, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

export const phys = (opts) => new THREE.MeshPhysicalMaterial(opts);

/** Make a mesh that casts and receives shadows. */
export function mesh(geometry, material, { cast = true, receive = true } = {}) {
  const m = new THREE.Mesh(geometry, material);
  m.castShadow = cast;
  m.receiveShadow = receive;
  return m;
}

export const rbox = (w, h, d, r = 0.004, seg = 4) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2, h / 2, d / 2) - 1e-5);

/** A smooth tube through points (cables, arms). */
export function tube(points, radius, material, segments = 48) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return mesh(new THREE.TubeGeometry(curve, segments, radius, 10, false), material);
}

/** Tag a group as a clickable desk object. */
export function hotspot(group, slug, label) {
  group.userData.hotspot = slug;
  group.userData.label = label;
  group.traverse((o) => { o.userData.hotspotRoot = group; });
  return group;
}
