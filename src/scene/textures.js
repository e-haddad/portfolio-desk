// Procedural canvas textures. Everything is generated at load time, so the scene ships no image assets.
import * as THREE from 'three';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

// Deterministic PRNG so the scene looks identical on every visit.
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function tex(c, { srgb = true, repeat = [1, 1], aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = aniso;
  return t;
}

/** Linen-textured wallpaper: returns {map, bump}. */
export function wallpaper() {
  const S = 512;
  const [c, g] = canvas(S, S);
  const [b, gb] = canvas(S, S);
  const r = rng(7);
  g.fillStyle = '#cdc7bf';
  g.fillRect(0, 0, S, S);
  gb.fillStyle = '#808080';
  gb.fillRect(0, 0, S, S);
  // woven threads: short horizontal and vertical strokes with jitter
  for (let i = 0; i < 9000; i++) {
    const x = r() * S, y = r() * S, horiz = r() > 0.5, len = 3 + r() * 9;
    const v = r();
    g.strokeStyle = v > 0.5 ? `rgba(255,255,255,${0.05 + v * 0.06})` : `rgba(90,80,70,${0.04 + v * 0.05})`;
    gb.strokeStyle = v > 0.5 ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.25)';
    g.lineWidth = gb.lineWidth = 1;
    for (const ctx of [g, gb]) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(horiz ? x + len : x, horiz ? y : y + len);
      ctx.stroke();
    }
  }
  return { map: tex(c, { repeat: [5, 3] }), bump: tex(b, { srgb: false, repeat: [5, 3] }) };
}

/** Matte charcoal desktop with very faint speckle. */
export function deskTop() {
  const S = 512;
  const [c, g] = canvas(S, S);
  const r = rng(11);
  g.fillStyle = '#4a4b4d';
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 20000; i++) {
    const v = r();
    g.fillStyle = v > 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.03)';
    g.fillRect(r() * S, r() * S, 1.5, 1.5);
  }
  return tex(c, { repeat: [3, 1.5] });
}

/**
 * Red-and-white keffiyeh (shemagh) desk mat, modelled on Edward's mat:
 * a fishnet field of small red marks, and a front band of pink/red stripes with a larger zigzag row.
 */
export function keffiyeh() {
  const W = 2048, H = 900;
  const [c, g] = canvas(W, H);
  const red = '#c8202f', pink = '#e8828c';
  g.fillStyle = '#f3efe9';
  g.fillRect(0, 0, W, H);

  // fishnet field (back ~62% of the mat): rows of small chevron "waves"
  const fieldH = H * 0.6;
  const cell = 26;
  g.strokeStyle = red;
  g.lineWidth = 6;
  g.lineCap = 'round';
  for (let row = 0; row * cell * 0.72 < fieldH; row++) {
    const y = 18 + row * cell * 0.72;
    const off = row % 2 ? cell / 2 : 0;
    for (let x = -cell + off; x < W + cell; x += cell) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + cell * 0.25, y + 6);
      g.lineTo(x + cell * 0.5, y);
      g.stroke();
      g.fillStyle = red;
      g.fillRect(x + cell * 0.62, y - 2, 5, 5);
    }
  }

  // front band: stripes + big zigzag row
  let y = fieldH + 20;
  const stripe = (h, col) => { g.fillStyle = col; g.fillRect(0, y, W, h); y += h; };
  const gap = (h) => { y += h; };
  stripe(10, pink); gap(10); stripe(10, pink); gap(14);
  // big zigzag
  g.strokeStyle = red;
  g.lineWidth = 12;
  g.beginPath();
  for (let x = 0, up = true; x <= W; x += 28, up = !up) g.lineTo(x, y + (up ? 0 : 24));
  g.stroke();
  g.beginPath();
  for (let x = 14, up = true; x <= W; x += 28, up = !up) g.lineTo(x, y + 34 + (up ? 0 : 24));
  g.stroke();
  y += 80;
  stripe(14, pink); gap(8); stripe(24, pink); gap(10); stripe(10, pink); gap(16); stripe(10, pink);

  // subtle fabric noise
  const r = rng(3);
  for (let i = 0; i < 60000; i++) {
    g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)';
    g.fillRect(r() * W, r() * H, 2, 2);
  }
  const t = tex(c);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

/** A PCB surface: solder mask, traces, pads, silkscreen. */
export function pcb({ w = 512, h = 340, color = '#1f6a3a', seed = 5, label = '' } = {}) {
  const [c, g] = canvas(w, h);
  const r = rng(seed);
  g.fillStyle = color;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(160, 220, 150, 0.35)';
  g.lineWidth = 2;
  for (let i = 0; i < 70; i++) {
    let x = r() * w, y = r() * h;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 3; k++) {
      if (r() > 0.5) x += (r() - 0.5) * 160; else y += (r() - 0.5) * 120;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  g.fillStyle = '#d9b45a';
  for (let i = 0; i < 90; i++) g.fillRect(r() * w, r() * h, 4, 4);
  if (label) {
    g.fillStyle = 'rgba(255,255,255,0.8)';
    g.font = '600 18px Inter, sans-serif';
    g.fillText(label, 14, h - 14);
  }
  return tex(c, { repeat: [1, 1] });
}

/** Woven fabric for the smart speaker. */
export function fabric(base = '#2a2a2c') {
  const S = 256;
  const [c, g] = canvas(S, S);
  g.fillStyle = base;
  g.fillRect(0, 0, S, S);
  g.globalAlpha = 0.22;
  for (let i = 0; i < S; i += 3) {
    g.fillStyle = i % 6 ? '#000' : '#555';
    g.fillRect(0, i, S, 1);
    g.fillRect(i, 0, 1, S);
  }
  return tex(c, { repeat: [6, 6] });
}

/** Pleated lampshade bump: vertical ridges. */
export function pleats() {
  const [c, g] = canvas(512, 8);
  const grad = g.createLinearGradient(0, 0, 512, 0);
  for (let i = 0; i <= 64; i++) grad.addColorStop(i / 64, i % 2 ? '#ffffff' : '#000000');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 8);
  return tex(c, { srgb: false });
}

/** Keycap legends for a tenkeyless layout; drawn on a transparent overlay. */
export function keyLegends(layout, keyU, W, H) {
  const [c, g] = canvas(W, H);
  g.clearRect(0, 0, W, H);
  g.fillStyle = 'rgba(240, 242, 246, 0.95)';
  g.textBaseline = 'top';
  for (const k of layout) {
    if (!k.label) continue;
    g.font = `${k.label.length > 1 ? 600 : 600} ${k.label.length > 1 ? 15 : 24}px Inter, sans-serif`;
    g.fillText(k.label, k.x * keyU + 9, k.y * keyU + 8);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** A texture you can redraw (monitor, phone). */
export function liveTexture(w, h) {
  const [c, g] = canvas(w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return { canvas: c, ctx: g, texture: t };
}

/** Pixel-art decal (the bear's eyes / chest print). grid: array of strings, '.' = transparent. */
export function pixelDecal(grid, palette, px = 16) {
  const h = grid.length, w = grid[0].length;
  const [c, g] = canvas(w * px, h * px);
  grid.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch !== '.') { g.fillStyle = palette[ch]; g.fillRect(x * px, y * px, px, px); }
  }));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.NearestFilter;
  return t;
}

/** Text decal on transparent background. */
export function textDecal(lines, { w = 512, h = 256, font = '800 96px Inter, sans-serif', color = '#fff' } = {}) {
  const [c, g] = canvas(w, h);
  g.fillStyle = color;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = font;
  lines.forEach((l, i) => g.fillText(l, w / 2, (h / (lines.length + 1)) * (i + 1)));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
