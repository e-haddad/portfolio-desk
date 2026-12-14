// LG-style thin-bezel monitor (no logo) on a black articulating arm, webcam on top.
// The screen is a live canvas: it shows the landing headline, and becomes the AI Lab menu.
import * as THREE from 'three';
import { mesh, rbox, std, tube, hotspot } from './util.js';
import { liveTexture } from '../textures.js';
import { DESK_Y } from '../layout.js';
import { SITE } from '../../content/projects.js';

export const MONITOR = { x: 0.02, y: 1.13, z: -0.3, sw: 0.597, sh: 0.336 };
const TEX_W = 2048, TEX_H = 1152;

export function createMonitor() {
  const g = new THREE.Group();
  g.name = 'monitor';
  const black = std('#0c0c0d', 0.45, 0.2);
  const satin = std('#151516', 0.38, 0.5);

  const panelW = MONITOR.sw + 0.018, panelH = MONITOR.sh + 0.024;
  const panel = mesh(rbox(panelW, panelH, 0.016, 0.004), black);
  panel.position.set(MONITOR.x, MONITOR.y - 0.003, MONITOR.z);
  g.add(panel);
  const back = mesh(rbox(0.38, 0.22, 0.03, 0.01), black);
  back.position.set(MONITOR.x, MONITOR.y - 0.01, MONITOR.z - 0.02);
  g.add(back);

  // screen
  const screen = liveTexture(TEX_W, TEX_H);
  const screenMat = new THREE.MeshBasicMaterial({ map: screen.texture, color: new THREE.Color(1.55, 1.55, 1.55) });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(MONITOR.sw, MONITOR.sh), screenMat);
  glass.position.set(MONITOR.x, MONITOR.y, MONITOR.z + 0.0085);
  g.add(glass);

  // the screen lights the room (the reference's key light)
  const light = new THREE.RectAreaLight('#ffeedd', 7, MONITOR.sw, MONITOR.sh);
  light.position.copy(glass.position).add(new THREE.Vector3(0, 0, 0.002));
  light.lookAt(MONITOR.x, MONITOR.y, 2);
  g.add(light);

  // arm: clamp, post, two segments, VESA head
  const ax = 0.13, az = -0.37;
  const clamp = mesh(rbox(0.075, 0.022, 0.085, 0.006), satin);
  clamp.position.set(ax, DESK_Y + 0.011, az);
  g.add(clamp);
  const post = mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.1, 24), satin);
  post.position.set(ax, DESK_Y + 0.07, az);
  g.add(post);
  g.add(tube([[ax, DESK_Y + 0.12, az], [ax + 0.06, DESK_Y + 0.19, az + 0.005], [0.2, DESK_Y + 0.25, az + 0.01]], 0.016, satin));
  g.add(tube([[0.2, DESK_Y + 0.25, az + 0.01], [0.12, DESK_Y + 0.33, -0.345], [MONITOR.x + 0.04, MONITOR.y - 0.03, MONITOR.z - 0.045]], 0.014, satin));
  const vesa = mesh(rbox(0.1, 0.1, 0.012, 0.004), satin);
  vesa.position.set(MONITOR.x, MONITOR.y - 0.02, MONITOR.z - 0.04);
  g.add(vesa);

  // cables: black power cable to the desk, white cable down the arm
  g.add(tube([[MONITOR.x - 0.11, MONITOR.y - 0.12, MONITOR.z - 0.03], [MONITOR.x - 0.12, DESK_Y + 0.12, -0.39], [-0.02, DESK_Y + 0.004, -0.39]], 0.0028, std('#0a0a0a', 0.6)));
  g.add(tube([[MONITOR.x + 0.08, MONITOR.y - 0.12, MONITOR.z - 0.04], [0.19, DESK_Y + 0.24, -0.38], [0.16, DESK_Y + 0.004, -0.395]], 0.003, std('#e8e6e1', 0.55)));

  // webcam (clickable: "try Iris with your hand")
  const cam = new THREE.Group();
  const body = mesh(rbox(0.095, 0.028, 0.03, 0.012), std('#1d1e20', 0.5, 0.1));
  cam.add(body);
  const lens = mesh(new THREE.CircleGeometry(0.0085, 32), new THREE.MeshPhysicalMaterial({ color: '#050608', roughness: 0.05, clearcoat: 1, metalness: 0.3 }));
  lens.position.set(0, 0, 0.0152);
  cam.add(lens);
  const ring = mesh(new THREE.RingGeometry(0.0088, 0.011, 32), std('#3a3b3e', 0.3, 0.8));
  ring.position.set(0, 0, 0.0151);
  cam.add(ring);
  const clip = mesh(rbox(0.04, 0.035, 0.012, 0.003), std('#1d1e20', 0.5));
  clip.position.set(0, -0.02, -0.02);
  cam.add(clip);
  cam.position.set(MONITOR.x, MONITOR.y + panelH / 2 + 0.012, MONITOR.z + 0.006);
  hotspot(cam, 'webcam', 'Webcam · try Iris with your hand');
  g.add(cam);

  const api = {
    group: g,
    screen,
    glass,
    light,
    webcam: cam,
    mode: 'home',
    aiIndex: 0,
    draw() { drawScreen(screen.ctx, api.mode, api.aiIndex); screen.texture.needsUpdate = true; },
    setMode(mode, aiIndex = 0) { api.mode = mode; api.aiIndex = aiIndex; api.draw(); },
  };
  return api;
}

// ---------------------------------------------------------------- screen content
const AI_ITEMS = [
  { name: 'Jarvis', line: 'Local voice assistant · Whisper → Ollama → Kokoro', tag: 'ON-DEVICE' },
  { name: 'Claude Brain', line: 'Long-term memory for an AI assistant', tag: 'MEMORY' },
  { name: 'Hermes', line: 'Local AI agent on the Qwen model family', tag: 'AGENT' },
];

function nav(g, active) {
  g.fillStyle = '#e9e1d4';
  g.beginPath(); g.arc(96, 78, 9, 0, Math.PI * 2); g.fill();
  g.font = '600 30px Inter, sans-serif';
  g.textBaseline = 'middle';
  g.fillText(SITE.name, 120, 79);
  const items = ['Desk', 'Projects', 'Résumé', 'Contact'];
  let x = 470;
  g.font = '500 28px Inter, sans-serif';
  for (const it of items) {
    const w = g.measureText(it).width;
    if (it === active) {
      g.fillStyle = '#efe7da';
      roundRect(g, x - 18, 56, w + 36, 46, 23); g.fill();
      g.fillStyle = '#111';
    } else g.fillStyle = 'rgba(233,225,212,0.55)';
    g.fillText(it, x, 79);
    x += w + 56;
  }
  g.fillStyle = 'rgba(233,225,212,0.4)';
  g.font = '500 26px "JetBrains Mono", monospace';
  g.textAlign = 'right';
  g.fillText('HARDWARE × AI', TEX_W - 96, 79);
  g.textAlign = 'left';
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function background(g) {
  g.fillStyle = '#0b0b0d';
  g.fillRect(0, 0, TEX_W, TEX_H);
  const rg = g.createRadialGradient(TEX_W * 0.4, TEX_H * 0.45, 50, TEX_W * 0.4, TEX_H * 0.45, TEX_W * 0.7);
  rg.addColorStop(0, 'rgba(60,52,44,0.35)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rg;
  g.fillRect(0, 0, TEX_W, TEX_H);
}

function drawScreen(g, mode, aiIndex) {
  background(g);
  g.textBaseline = 'alphabetic';
  if (mode === 'ai-lab') {
    nav(g, 'Projects');
    g.fillStyle = '#f2b366';
    g.font = '500 30px "JetBrains Mono", monospace';
    g.fillText('MAC STUDIO  /  LOCAL AI LAB', 150, 270);
    g.fillStyle = '#f3ebdd';
    g.font = '400 150px "Instrument Serif", Georgia, serif';
    g.fillText('Everything runs here.', 142, 420);
    AI_ITEMS.forEach((it, i) => {
      const x = 150 + i * 600, y = 520, w = 560, h = 470;
      const on = i === aiIndex;
      g.fillStyle = on ? 'rgba(242,179,102,0.12)' : 'rgba(255,255,255,0.04)';
      roundRect(g, x, y, w, h, 28); g.fill();
      g.strokeStyle = on ? 'rgba(242,179,102,0.9)' : 'rgba(255,255,255,0.12)';
      g.lineWidth = 3; g.stroke();
      g.fillStyle = on ? '#f2b366' : 'rgba(233,225,212,0.5)';
      g.font = '500 24px "JetBrains Mono", monospace';
      g.fillText(it.tag, x + 40, y + 70);
      g.fillStyle = '#f3ebdd';
      g.font = '400 92px "Instrument Serif", Georgia, serif';
      g.fillText(it.name, x + 38, y + 200);
      g.fillStyle = 'rgba(233,225,212,0.7)';
      g.font = '400 30px Inter, sans-serif';
      wrap(g, it.line, x + 40, y + 270, w - 80, 42);
      // a little terminal line, for flavour
      g.fillStyle = 'rgba(120,220,160,0.75)';
      g.font = '400 24px "JetBrains Mono", monospace';
      g.fillText(i === 0 ? '> "Jarvis, add a task…"' : i === 1 ? '> recall("Iris build log")' : '> qwen: planning 3 steps', x + 40, y + h - 50);
    });
    return;
  }
  nav(g, 'Desk');
  g.fillStyle = '#f5ede0';
  g.font = '400 250px "Instrument Serif", Georgia, serif';
  g.fillText("Hey, I'm Edward.", 140, 560);
  g.fillStyle = 'rgba(233,225,212,0.72)';
  g.font = 'italic 400 96px "Instrument Serif", Georgia, serif';
  g.fillText(SITE.tagline, 146, 700);
  g.fillStyle = 'rgba(233,225,212,0.45)';
  g.font = '400 30px "JetBrains Mono", monospace';
  g.fillText('Everything on this desk is something I built. Click it.', 150, 1040);
}

function wrap(g, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); y += lh; line = w; } else line = t;
  }
  g.fillText(line, x, y);
}
