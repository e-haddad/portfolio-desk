// Iris realm: a replay of the gesture pipeline. A 21-landmark hand skeleton (MediaPipe's hand model)
// morphs between an open palm and a pinch; the state machine fires and the real desk lamp in the scene
// fades off or back on.

// Landmarks in a 200×220 box: 0 wrist, 1–4 thumb, 5–8 index, 9–12 middle, 13–16 ring, 17–20 pinky.
const OPEN = [
  [100, 200], [70, 185], [48, 160], [34, 136], [24, 114],
  [78, 128], [72, 92], [69, 68], [67, 46],
  [100, 124], [100, 84], [100, 58], [100, 34],
  [120, 128], [125, 92], [128, 68], [130, 48],
  [138, 138], [148, 110], [154, 92], [159, 74],
];
const PINCH = OPEN.map((p) => [...p]);
Object.assign(PINCH, {
  1: [72, 184], 2: [58, 162], 3: [57, 140], 4: [64, 119],
  6: [70, 100], 7: [60, 106], 8: [63, 117],
});
const BONES = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
];
const HOLD = 0.35; // seconds a gesture must be held before the state machine fires
const AUTO_PERIOD = 3.4;

export function enterIris(slot, ctx, { fromWebcam = false } = {}) {
  slot.innerHTML = `
    <div class="demo">
      <p class="demo-title">Live demo · gesture → lamp</p>
      <div class="iris-view">
        <svg viewBox="0 0 200 220" role="img" aria-label="Hand landmarks">
          <g class="bones"></g><g class="joints"></g>
        </svg>
        <dl class="iris-readout">
          <div><dt>landmarks</dt><dd>21</dd></div>
          <div><dt>detected</dt><dd data-k="gesture">OPEN PALM</dd></div>
          <div><dt>state</dt><dd data-k="state">TRACKING</dd></div>
          <div><dt>desk lamp</dt><dd data-k="lamp">ON</dd></div>
        </dl>
      </div>
      <div class="row">
        <button class="btn btn-small" type="button" data-g="pinch">Pinch · lamp off</button>
        <button class="btn btn-small" type="button" data-g="open">Open palm · lamp on</button>
        <button class="btn btn-small btn-ghost" type="button" data-g="auto" aria-pressed="true">Auto-play</button>
      </div>
      <p class="demo-note">${fromWebcam
        ? 'You clicked the webcam. Trying Iris with your own hand (MediaPipe running in your browser, nothing uploaded) is coming next; for now, this is a replay of the pipeline.'
        : 'A replay of the pipeline: MediaPipe landmarks feed a state machine, and a held gesture sends a local LAN command. Watch the lamp on the desk.'}</p>
    </div>`;

  const svgNS = 'http://www.w3.org/2000/svg';
  const bonesG = slot.querySelector('.bones'), jointsG = slot.querySelector('.joints');
  const lines = BONES.map(() => jointsG.ownerDocument.createElementNS(svgNS, 'line'));
  lines.forEach((l) => bonesG.appendChild(l));
  const dots = OPEN.map((_, i) => {
    const c = document.createElementNS(svgNS, 'circle');
    c.setAttribute('r', [4, 8, 12, 16, 20].includes(i) ? 4.2 : 3);
    jointsG.appendChild(c);
    return c;
  });
  const out = Object.fromEntries([...slot.querySelectorAll('[data-k]')].map((e) => [e.dataset.k, e]));
  const autoBtn = slot.querySelector('[data-g="auto"]');

  let h = 0, target = 0, held = 0, fired = 'open', auto = true, autoT = 1.2;
  const setText = (k, v) => { if (out[k].textContent !== v) out[k].textContent = v; };

  function draw() {
    const pts = OPEN.map((p, i) => [p[0] + (PINCH[i][0] - p[0]) * h, p[1] + (PINCH[i][1] - p[1]) * h]);
    BONES.forEach(([a, b], i) => {
      const l = lines[i];
      l.setAttribute('x1', pts[a][0]); l.setAttribute('y1', pts[a][1]);
      l.setAttribute('x2', pts[b][0]); l.setAttribute('y2', pts[b][1]);
    });
    dots.forEach((c, i) => { c.setAttribute('cx', pts[i][0]); c.setAttribute('cy', pts[i][1]); });
    const touching = h > 0.92;
    dots[4].classList.toggle('hot', touching);
    dots[8].classList.toggle('hot', touching);
  }

  slot.addEventListener('click', (e) => {
    const b = e.target.closest('[data-g]');
    if (!b) return;
    if (b.dataset.g === 'auto') {
      auto = !auto;
      autoBtn.setAttribute('aria-pressed', String(auto));
      return;
    }
    auto = false;
    autoBtn.setAttribute('aria-pressed', 'false');
    target = b.dataset.g === 'pinch' ? 1 : 0;
  });

  draw();
  return {
    update(dt) {
      if (auto) {
        autoT -= dt;
        if (autoT <= 0) { target = target ? 0 : 1; autoT = AUTO_PERIOD; }
      }
      const prev = h;
      h = ctx.reducedMotion ? target : h + (target - h) * Math.min(1, dt * 7);
      if (Math.abs(target - h) < 0.002) h = target;
      if (h !== prev) draw();

      const gesture = h > 0.92 ? 'pinch' : h < 0.08 ? 'open' : null;
      setText('gesture', gesture === 'pinch' ? 'PINCH' : gesture === 'open' ? 'OPEN PALM' : '…');
      if (gesture && gesture !== fired) {
        held += dt;
        setText('state', 'GESTURE HELD');
        if (held >= HOLD) {
          fired = gesture;
          held = 0;
          ctx.setLamp(gesture === 'pinch' ? 0 : 1);
          setText('state', gesture === 'pinch' ? 'CMD → LAMP OFF' : 'CMD → LAMP ON');
        }
      } else if (!gesture) {
        held = 0;
        setText('state', 'TRACKING');
      }
      setText('lamp', ctx.lampLevel() > 0.5 ? 'ON' : 'OFF');
    },
    exit() { ctx.setLamp(1); },
  };
}
