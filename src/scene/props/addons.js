// The two props added for projects that aren't on the real desk:
// a compact DJ controller with an FPGA board on top (synth), and a small charging dock + NFC card (Juise).
import * as THREE from 'three';
import { mesh, rbox, std, phys, hotspot, tube } from './util.js';
import { pcb } from '../textures.js';
import { DESK_Y } from '../layout.js';

const glow = (hex, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k) });

export function createDjFpga() {
  const g = new THREE.Group();
  const body = mesh(rbox(0.3, 0.036, 0.19, 0.01), std('#17181a', 0.5, 0.3));
  body.position.y = 0.018;
  g.add(body);
  const plate = mesh(rbox(0.288, 0.003, 0.178, 0.006), std('#222428', 0.4, 0.6));
  plate.position.y = 0.0365;
  g.add(plate);
  const top = 0.038;

  // jog wheels
  const jogs = [];
  for (const x of [-0.088, 0.088]) {
    const jog = new THREE.Group();
    const platter = mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.01, 64), std('#0d0d0e', 0.35, 0.4));
    jog.add(platter);
    const ring = mesh(new THREE.TorusGeometry(0.052, 0.003, 8, 64), std('#5b5f66', 0.25, 1));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.004;
    jog.add(ring);
    for (let r = 0.016; r < 0.05; r += 0.0045) {
      const groove = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.0006, 64), std('#202124', 0.5));
      groove.rotation.x = -Math.PI / 2;
      groove.position.y = 0.0052;
      jog.add(groove);
    }
    const cap = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.004, 32), std('#3a3d42', 0.3, 0.8));
    cap.position.y = 0.007;
    jog.add(cap);
    const marker = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.001, 0.012), glow('#5fd3ff', 2));
    marker.position.set(0, 0.0056, -0.04);
    jog.add(marker);
    jog.position.set(x, top + 0.005, -0.012);
    g.add(jog);
    jogs.push(jog);
    // performance pads
    for (let i = 0; i < 4; i++) {
      const pad = new THREE.Mesh(rbox(0.016, 0.004, 0.014, 0.002), glow(['#ff5a5a', '#ffb347', '#5fd3ff', '#7cff9a'][i], 0.35));
      pad.position.set(x - 0.03 + i * 0.02, top + 0.002, 0.07);
      g.add(pad);
    }
  }
  // crossfader
  const slot = mesh(new THREE.BoxGeometry(0.05, 0.001, 0.003), std('#050505', 0.6));
  slot.position.set(0, top + 0.001, 0.078);
  g.add(slot);
  const xf = mesh(rbox(0.008, 0.008, 0.012, 0.002), std('#d9d9d9', 0.4));
  xf.position.set(0.005, top + 0.004, 0.078);
  g.add(xf);

  // FPGA dev board on standoffs over the mixer section
  const fpga = new THREE.Group();
  const board = mesh(rbox(0.1, 0.0016, 0.085, 0.003, 2), [
    std('#123d27'), std('#123d27'), std('#ffffff', 0.5, 0, { map: pcb({ w: 400, h: 340, seed: 21, color: '#164a2e', label: 'FPGA · SYNTH' }) }),
    std('#123d27'), std('#123d27'), std('#123d27'),
  ]);
  fpga.add(board);
  for (const [x, z] of [[-0.045, -0.038], [0.045, -0.038], [-0.045, 0.038], [0.045, 0.038]]) {
    const so = mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.012, 12), std('#c9a85a', 0.3, 1));
    so.position.set(x, -0.006, z);
    fpga.add(so);
  }
  const chip = mesh(rbox(0.026, 0.003, 0.026, 0.001), std('#151515', 0.35, 0.2));
  chip.position.set(0, 0.0023, -0.01);
  fpga.add(chip);
  const vga = mesh(rbox(0.026, 0.009, 0.01, 0.002), std('#2a55c8', 0.4));
  vga.position.set(-0.025, 0.005, -0.038);
  fpga.add(vga);
  const seg = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.002, 0.01), glow('#ff3030', 1.2));
  seg.position.set(0.025, 0.002, -0.03);
  fpga.add(seg);
  // eight slide switches + eight LEDs along the front edge; first four are the synth controls
  const switches = [], leds = [];
  for (let i = 0; i < 8; i++) {
    const x = 0.04 - i * 0.0105;
    const housing = mesh(new THREE.BoxGeometry(0.006, 0.004, 0.011), std('#111', 0.5));
    housing.position.set(x, 0.0028, 0.03);
    fpga.add(housing);
    const knob = mesh(new THREE.BoxGeometry(0.0042, 0.004, 0.004), std('#efefef', 0.4));
    knob.position.set(x, 0.0055, 0.033);
    knob.userData.switchIndex = i;
    fpga.add(knob);
    switches.push(knob);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.0025, 0.001, 0.0018), glow('#ff2a2a', 0.12));
    led.position.set(x, 0.0012, 0.019);
    fpga.add(led);
    leds.push(led);
  }
  fpga.position.set(0, top + 0.013, 0.012);
  fpga.rotation.y = 0.08;
  g.add(fpga);

  // signal traces from the board's PMOD header to each deck (pulse while playing)
  const sigMat = glow('#5fd3ff', 0.25);
  const traces = [
    tube([[-0.04, top + 0.012, -0.02], [-0.055, top + 0.006, -0.03], [-0.07, top + 0.012, -0.03]], 0.0011, sigMat),
    tube([[0.04, top + 0.012, -0.02], [0.055, top + 0.006, -0.03], [0.07, top + 0.012, -0.03]], 0.0011, sigMat),
  ];
  traces.forEach((t) => { t.castShadow = false; g.add(t); });

  g.position.set(-0.5, DESK_Y, 0.07);
  g.rotation.y = 0.34;

  const api = {
    group: hotspot(g, 'synth', 'DJ deck + FPGA · Synthesizer'),
    switches,
    playing: false,
    pulse: 0,
    setSwitch(i, on) {
      switches[i].position.z = on ? 0.027 : 0.033;
      leds[i].material.color.set('#ff2a2a').multiplyScalar(on ? 3 : 0.12);
    },
    setPlaying(on) { api.playing = on; },
    step() { api.pulse = 1; },
    update(dt) {
      if (api.playing) jogs.forEach((j, k) => { j.rotation.y -= dt * (k ? 2.2 : 2.6); });
      api.pulse = Math.max(0, api.pulse - dt * 4);
      sigMat.color.set('#5fd3ff').multiplyScalar(0.25 + (api.playing ? 1.2 : 0) + api.pulse * 3);
    },
  };
  return api;
}

export function createDock() {
  const g = new THREE.Group();
  const shell = std('#26292d', 0.45, 0.25);
  const plate = mesh(rbox(0.09, 0.008, 0.075, 0.004), std('#1a1c1f', 0.5, 0.3));
  plate.position.y = 0.004;
  g.add(plate);
  const body = mesh(rbox(0.07, 0.15, 0.055, 0.012), shell);
  body.position.set(0, 0.083, -0.008);
  g.add(body);
  const strip = new THREE.Mesh(rbox(0.07, 0.006, 0.056, 0.003), glow('#3ddc84', 1.4));
  strip.position.set(0, 0.155, -0.008);
  g.add(strip);
  const ringMat = glow('#3ddc84', 1.2);
  const nfc = new THREE.Mesh(new THREE.RingGeometry(0.012, 0.0145, 48), ringMat);
  nfc.position.set(0, 0.125, 0.0196);
  g.add(nfc);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.044, 0.024), glow('#0d1a12', 1));
  screen.position.set(0, 0.088, 0.0196);
  g.add(screen);
  for (let i = 0; i < 3; i++) {
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.009, 0.012), glow('#3ddc84', 1.6));
    bar.position.set(-0.012 + i * 0.012, 0.088, 0.0198);
    g.add(bar);
  }
  const port = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.006, 24), std('#0b0b0b', 0.5));
  port.rotation.x = Math.PI / 2;
  port.position.set(0, 0.045, 0.02);
  g.add(port);
  g.position.set(0.53, DESK_Y, 0.02);
  g.rotation.y = -0.4;

  // the NFC card rests in the lamp's tray
  const card = new THREE.Group();
  const cardBody = mesh(rbox(0.054, 0.0009, 0.0856, 0.003, 2), std('#f2f2f0', 0.4));
  card.add(cardBody);
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.054, 0.012), std('#3ddc84', 0.4));
  stripe.rotation.x = -Math.PI / 2;
  stripe.position.set(0, 0.0005, -0.028);
  card.add(stripe);
  card.position.set(0.66, DESK_Y + 0.0185, -0.2);
  card.rotation.set(0.05, 0.6, 0.02);

  const juise = new THREE.Group();
  juise.add(g, card);
  return { group: hotspot(juise, 'juise', 'Charging dock · Juise Mobility'), ring: ringMat };
}
