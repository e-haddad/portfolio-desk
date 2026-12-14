// The room shell (walls, floor), Edward's charcoal desk and keffiyeh mat, and the ambient light.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { wallpaper, deskTop, keffiyeh } from './textures.js';
import { DESK_Y, DESK, WALL_Z, MAT } from './layout.js';

export function createRoom() {
  const g = new THREE.Group();
  g.name = 'room';

  const paper = wallpaper();
  const wallMat = new THREE.MeshStandardMaterial({ map: paper.map, bumpMap: paper.bump, bumpScale: 0.6, roughness: 0.95 });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.6), wallMat);
  wall.position.set(0, 1.3, WALL_Z);
  wall.receiveShadow = true;
  g.add(wall);

  // left wall (Edward's desk sits in a corner) — catches a little bounce light
  const side = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.6), wallMat.clone());
  side.material.map = paper.map.clone();
  side.material.map.repeat.set(4, 3);
  side.rotation.y = Math.PI / 2;
  side.position.set(-0.98, 1.3, 1.0);
  side.receiveShadow = true;
  g.add(side);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshStandardMaterial({ color: '#2a2622', roughness: 0.8 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  g.add(floor);

  // desk top with rounded front corners
  const deskMat = new THREE.MeshStandardMaterial({ map: deskTop(), roughness: 0.72, metalness: 0.0 });
  const top = new THREE.Mesh(new RoundedBoxGeometry(DESK.w, DESK.thick, DESK.d, 4, 0.012), deskMat);
  top.position.set(0, DESK_Y - DESK.thick / 2, DESK.back + DESK.d / 2);
  top.receiveShadow = top.castShadow = true;
  g.add(top);

  const legMat = new THREE.MeshStandardMaterial({ color: '#2b2c2e', roughness: 0.5, metalness: 0.6 });
  for (const [x, z] of [[-0.74, -0.34], [0.74, -0.34], [-0.74, 0.3], [0.74, 0.3]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, DESK_Y - DESK.thick, 0.05), legMat);
    leg.position.set(x, (DESK_Y - DESK.thick) / 2, z);
    leg.castShadow = true;
    g.add(leg);
  }

  // keffiyeh desk mat (thin rounded slab, pattern on top)
  const matTex = keffiyeh();
  const matTop = new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.92 });
  const matEdge = new THREE.MeshStandardMaterial({ color: '#e9e4dc', roughness: 0.9 });
  const mat = new THREE.Mesh(new RoundedBoxGeometry(MAT.w, MAT.thick, MAT.d, 2, 0.0015), [matEdge, matEdge, matTop, matEdge, matEdge, matEdge]);
  mat.position.set(MAT.x, DESK_Y + MAT.thick / 2, MAT.z);
  mat.receiveShadow = true;
  g.add(mat);

  // very dim warm ambient so unlit areas fall into soft darkness rather than black
  const hemi = new THREE.HemisphereLight('#5d5a66', '#24201c', 0.12);
  g.add(hemi);

  return g;
}
