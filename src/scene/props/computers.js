// Mac Studio (no logo) and Raspberry Pi 5 with active cooler.
import * as THREE from 'three';
import { mesh, rbox, std, phys, hotspot, tube } from './util.js';
import { pcb } from '../textures.js';
import { DESK_Y, TOP } from '../layout.js';

export function createMacStudio() {
  const g = new THREE.Group();
  const alu = phys({ color: '#c8cbcf', metalness: 1, roughness: 0.34 });
  const body = mesh(rbox(0.197, 0.09, 0.197, 0.022, 6), alu);
  body.position.y = 0.05;
  g.add(body);
  const foot = mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.006, 48), std('#1a1a1a', 0.7));
  foot.position.y = 0.003;
  g.add(foot);
  const dark = std('#121314', 0.5, 0.2);
  for (const x of [-0.072, -0.058]) {
    const port = mesh(rbox(0.005, 0.011, 0.002, 0.0024), dark, { cast: false });
    port.position.set(x, 0.035, 0.0986);
    g.add(port);
  }
  const sd = mesh(rbox(0.032, 0.0026, 0.002, 0.0012), dark, { cast: false });
  sd.position.set(-0.02, 0.03, 0.0986);
  g.add(sd);
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.0013, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 3, 3) }));
  led.position.set(0.084, 0.022, 0.0988);
  g.add(led);
  g.position.set(-0.56, DESK_Y, -0.26);
  g.rotation.y = 0.06;
  return hotspot(g, 'ai-lab', 'Mac Studio · Local AI lab');
}

export function createPi() {
  const g = new THREE.Group();
  const board = mesh(rbox(0.085, 0.0016, 0.056, 0.003, 2), [
    std('#1b5e34'), std('#1b5e34'), std('#ffffff', 0.55, 0, { map: pcb({ w: 340, h: 224, seed: 9, label: 'Raspberry Pi 5' }) }),
    std('#1b5e34'), std('#1b5e34'), std('#1b5e34'),
  ]);
  board.position.y = 0.004;
  g.add(board);
  const y0 = 0.0048;
  // GPIO header along the back edge
  const header = mesh(new THREE.BoxGeometry(0.051, 0.0085, 0.005), std('#111', 0.6));
  header.position.set(-0.008, y0 + 0.0043, -0.0235);
  g.add(header);
  const pins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.0006, 0.006, 0.0006), std('#d4b05a', 0.3, 1), 40);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 40; i++) {
    m4.makeTranslation(-0.0325 + (i % 20) * 0.00254, y0 + 0.011, -0.0248 + Math.floor(i / 20) * 0.00254);
    pins.setMatrixAt(i, m4);
  }
  g.add(pins);
  // USB + ethernet stack on the right edge
  const silver = std('#c9ccd1', 0.3, 1);
  for (const [z, w] of [[-0.018, 0.013], [0.0, 0.013], [0.019, 0.016]]) {
    const port = mesh(new THREE.BoxGeometry(0.017, w === 0.016 ? 0.0135 : 0.016, w), silver);
    port.position.set(0.04, y0 + 0.008, z);
    g.add(port);
  }
  // active cooler: heatsink + fan
  const sink = mesh(rbox(0.04, 0.009, 0.036, 0.0015), std('#18191b', 0.45, 0.6));
  sink.position.set(-0.012, y0 + 0.0055, 0.004);
  g.add(sink);
  const fanHub = mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.002, 24), std('#0c0c0c', 0.6));
  fanHub.position.set(-0.012, y0 + 0.0102, 0.004);
  g.add(fanHub);
  const fan = new THREE.Group();
  const bladeMat = std('#161616', 0.55);
  for (let i = 0; i < 7; i++) {
    const blade = mesh(new THREE.BoxGeometry(0.011, 0.0008, 0.004), bladeMat, { receive: false });
    blade.position.set(Math.cos((i / 7) * Math.PI * 2) * 0.009, 0, Math.sin((i / 7) * Math.PI * 2) * 0.009);
    blade.rotation.y = -(i / 7) * Math.PI * 2;
    blade.rotation.x = 0.35;
    fan.add(blade);
  }
  fan.position.set(-0.012, y0 + 0.0098, 0.004);
  g.add(fan);
  g.userData.fan = fan;
  // little fan cable + status LEDs
  g.add(tube([[0.006, y0 + 0.008, -0.01], [0.012, y0 + 0.004, -0.017], [0.014, y0 + 0.002, -0.021]], 0.0007, std('#d33', 0.6)));
  const ledMat = (c) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(3) });
  const led1 = new THREE.Mesh(new THREE.BoxGeometry(0.0016, 0.0008, 0.0012), ledMat('#ff3030'));
  led1.position.set(-0.038, y0 + 0.0006, 0.024);
  const led2 = led1.clone();
  led2.material = ledMat('#30ff60');
  led2.position.x = -0.035;
  g.add(led1, led2);
  // camera module + ribbon (Iris watches hands)
  const camBoard = mesh(rbox(0.025, 0.001, 0.024, 0.001), std('#1b5e34'));
  camBoard.position.set(-0.03, y0 + 0.0115, -0.05);
  camBoard.rotation.x = -1.1;
  g.add(camBoard);
  const lens = mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.004, 20), std('#090909', 0.2, 0.4));
  lens.position.set(-0.03, y0 + 0.014, -0.048);
  lens.rotation.x = -1.1 + Math.PI / 2;
  g.add(lens);
  g.add(tube([[-0.03, y0 + 0.006, -0.042], [-0.03, y0 + 0.002, -0.032], [-0.026, y0 + 0.001, -0.026]], 0.0009, std('#d9c9a0', 0.6)));

  g.position.set(0.17, TOP, -0.03);
  g.rotation.y = -0.32;
  g.scale.setScalar(1.15); // a touch larger than life so it reads from the seat
  return hotspot(g, 'iris', 'Raspberry Pi · Iris');
}
