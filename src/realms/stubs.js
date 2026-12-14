// The four realms whose full interactive demos come next. Each still does something on the desk:
// the Mac Studio's monitor switches to the AI lab, the iPhone lifts toward you and plays the app,
// the dock's NFC ring breathes, and the figurine's ball bounces.
import * as THREE from 'three';

const AI_ITEMS = [
  { name: 'Jarvis', blurb: 'Wake word → Whisper → Gemma via Ollama → Kokoro. Reads and updates my Obsidian vault. All on-device.' },
  { name: 'Claude Brain', blurb: 'Long-term memory for an AI assistant. [TODO: description from Edward]' },
  { name: 'Hermes', blurb: 'A local agent on the Qwen model family. [TODO: description from Edward]' },
];

export function enterAiLab(slot, ctx) {
  slot.innerHTML = `
    <div class="demo">
      <p class="demo-title">On the monitor · pick one</p>
      <div class="tabs" role="tablist">${AI_ITEMS.map((it, i) => `
        <button class="btn btn-small" role="tab" type="button" data-i="${i}" aria-selected="${i === 0}">${it.name}</button>`).join('')}
      </div>
      <p class="demo-note" data-k="blurb">${AI_ITEMS[0].blurb}</p>
      <p class="coming">Live transcript replay of a Jarvis session: coming next.</p>
    </div>`;
  const tabs = [...slot.querySelectorAll('[data-i]')];
  const blurb = slot.querySelector('[data-k="blurb"]');
  const select = (i) => {
    tabs.forEach((t, j) => t.setAttribute('aria-selected', String(i === j)));
    blurb.textContent = AI_ITEMS[i].blurb;
    ctx.monitor.setMode('ai-lab', i);
  };
  slot.addEventListener('click', (e) => { const t = e.target.closest('[data-i]'); if (t) select(Number(t.dataset.i)); });
  select(0);
  return { update() {}, exit() { ctx.monitor.setMode('home'); } };
}

const APPS = [
  { key: 'worker', label: 'Worker app', src: '/media/shiftkom-worker.mp4' },
  { key: 'manager', label: 'Manager app', src: '/media/shiftkom-manager.mp4' },
];

export function enterShiftkom(slot, ctx) {
  slot.innerHTML = `
    <div class="demo">
      <p class="demo-title">App recording</p>
      <div class="tabs" role="tablist">${APPS.map((a, i) => `
        <button class="btn btn-small" role="tab" type="button" data-app="${i}" aria-selected="${i === 0}">${a.label}</button>`).join('')}
      </div>
      <div class="video-slot"><video muted playsinline loop preload="metadata" aria-label="Shiftkom app recording"></video><span class="video-missing" hidden>Recording coming soon.</span></div>
      <p class="demo-note">Arabic and English, right-to-left throughout. The admin panel is internal and not shown.</p>
    </div>`;
  const video = slot.querySelector('video');
  const missing = slot.querySelector('.video-missing');
  const tabs = [...slot.querySelectorAll('[data-app]')];
  const glass = ctx.phone.userData.glass;
  const restMap = glass.material.map;
  let vtex = null, alive = true;

  const useScreen = (tex) => {
    glass.material.map = tex;
    glass.material.emissiveMap = tex;
    glass.material.needsUpdate = true;
  };
  const showMissing = () => { if (!alive) return; video.hidden = true; missing.hidden = false; useScreen(restMap); ctx.phone.userData.draw('app'); };
  video.addEventListener('error', showMissing);
  video.addEventListener('playing', () => {
    if (!vtex) { vtex = new THREE.VideoTexture(video); vtex.colorSpace = THREE.SRGBColorSpace; }
    useScreen(vtex);
  });
  let req = 0;
  const play = async (i) => {
    const mine = ++req;
    tabs.forEach((t, j) => t.setAttribute('aria-selected', String(i === j)));
    // Check the file first: a missing recording should show the placeholder, not a frozen black box.
    const ok = await fetch(APPS[i].src, { method: 'HEAD' })
      .then((r) => r.ok && (r.headers.get('content-type') || '').startsWith('video/'))
      .catch(() => false);
    if (mine !== req || !alive) return;
    if (!ok) return showMissing();
    video.hidden = false;
    missing.hidden = true;
    video.src = APPS[i].src;
    video.play().catch(() => { if (video.error || video.networkState === 3) showMissing(); });
  };
  slot.addEventListener('click', (e) => { const t = e.target.closest('[data-app]'); if (t) play(Number(t.dataset.app)); });

  ctx.phone.userData.draw('app');
  ctx.liftPhone(true);
  play(0);
  return {
    update() {},
    exit() {
      alive = false;
      video.pause();
      video.removeAttribute('src');
      video.load();
      useScreen(restMap);
      if (vtex) vtex.dispose();
      ctx.phone.userData.draw('lock');
      ctx.liftPhone(false);
    },
  };
}

function comingNext(slot, what) {
  slot.innerHTML = `<p class="coming">Interactive demo coming next: ${what}.</p>`;
}

export function enterSports(slot, ctx) {
  comingNext(slot, '“Take a shot”: throw a ball and watch the tracker follow it at 60 fps');
  const ball = ctx.figurine.userData.ball;
  const y0 = ball.position.y;
  let t = 0;
  return {
    update(dt) { t += dt; ball.position.y = y0 + (ctx.reducedMotion ? 0 : Math.abs(Math.sin(t * 4)) * 0.012); },
    exit() { ball.position.y = y0; },
  };
}

export function enterJuise(slot, ctx) {
  comingNext(slot, '“Tap to charge”: tap the card on the dock and watch the CAN log');
  const ring = ctx.dock.ring; // MeshBasicMaterial: brightness lives in its color
  const c0 = ring.color.clone();
  let t = 0;
  return {
    update(dt) { t += dt; ring.color.copy(c0).multiplyScalar(ctx.reducedMotion ? 1.5 : 1 + Math.sin(t * 3) * 0.8); },
    exit() { ring.color.copy(c0); },
  };
}
