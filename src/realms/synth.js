// Synth realm: four FPGA switches (in the panel and on the 3D board, kept in sync) drive a Web Audio
// copy of the VHDL signal chain. Two scopes show the oscillator before and after the filter.
// Audio starts only when the visitor presses Play, and stops when they leave.
import { Synth, switchesToParams } from '../audio/synth.js';

const SW_LABELS = ['SW0 · wave', 'SW1 · wave', 'SW2 · filter', 'SW3 · env'];

export function enterSynth(slot, ctx) {
  slot.innerHTML = `
    <div class="demo synth-demo">
      <p class="demo-title">Live demo · flip the switches</p>
      <div class="switches">${SW_LABELS.map((l, i) => `
        <button class="sw" type="button" data-sw="${i}" aria-pressed="false" aria-label="${l}">
          <span class="led"></span><span class="slot"><span class="knob"></span></span><span>${l}</span>
        </button>`).join('')}
      </div>
      <p class="sw-read"><span data-k="wave"></span> · <span data-k="filter"></span> · <span data-k="envelope"></span></p>
      <div class="scopes">
        <div class="scope"><span>NCO + ADSR (raw)</span><canvas width="400" height="144" data-scope="raw"></canvas></div>
        <div class="scope"><span>After biquad + amp</span><canvas width="400" height="144" data-scope="processed"></canvas></div>
      </div>
      <div class="row">
        <button class="btn btn-primary btn-small" type="button" data-play aria-pressed="false">▶ Play</button>
        <label class="cutoff">cutoff <input type="range" min="200" max="5000" step="10" value="1600" data-cutoff aria-label="Filter cutoff"> <output data-k="cutoff">1600 Hz</output></label>
      </div>
      <p class="demo-note">Sound is off until you press Play. The switches on the board on the desk work too.</p>
    </div>`;

  const synth = new Synth();
  const sw = [false, false, false, false];
  const btns = [...slot.querySelectorAll('[data-sw]')];
  const playBtn = slot.querySelector('[data-play]');
  const out = Object.fromEntries([...slot.querySelectorAll('[data-k]')].map((e) => [e.dataset.k, e]));
  const scopes = [...slot.querySelectorAll('[data-scope]')].map((c) => ({ c, g: c.getContext('2d'), key: c.dataset.scope }));
  const buf = new Float32Array(2048);
  let alive = true;

  function apply() {
    const p = switchesToParams(sw);
    synth.set(p);
    btns.forEach((b, i) => b.setAttribute('aria-pressed', String(sw[i])));
    sw.forEach((on, i) => ctx.dj.setSwitch(i, on));
    out.wave.textContent = p.wave;
    out.filter.textContent = p.filter === 'lowpass' ? 'low-pass' : 'high-pass';
    out.envelope.textContent = p.envelope;
  }
  const toggle = (i) => { sw[i] = !sw[i]; apply(); };

  async function setPlaying(on) {
    playBtn.setAttribute('aria-pressed', String(on));
    playBtn.textContent = on ? '■ Stop' : '▶ Play';
    ctx.dj.setPlaying(on);
    if (on) await synth.start();
    else synth.stop();
  }

  slot.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sw]');
    if (b) return toggle(Number(b.dataset.sw));
    if (e.target.closest('[data-play]')) setPlaying(playBtn.getAttribute('aria-pressed') !== 'true');
  });
  slot.querySelector('[data-cutoff]').addEventListener('input', (e) => {
    synth.setCutoff(Number(e.target.value));
    out.cutoff.textContent = `${e.target.value} Hz`;
  });
  synth.onStep = () => ctx.dj.step();

  // 3D switches on the FPGA board are clickable while this realm is open
  ctx.picker.setExtra(ctx.dj.switches.slice(0, 4), (mesh) => toggle(mesh.userData.switchIndex));

  function drawScope({ c, g, key }) {
    const w = c.width, hgt = c.height;
    g.fillStyle = '#050806';
    g.fillRect(0, 0, w, hgt);
    g.strokeStyle = 'rgba(127,214,160,0.12)';
    g.lineWidth = 1;
    for (let y = 1; y < 4; y++) { g.beginPath(); g.moveTo(0, (y * hgt) / 4); g.lineTo(w, (y * hgt) / 4); g.stroke(); }
    g.strokeStyle = key === 'raw' ? '#7fd6a0' : '#f2b366';
    g.lineWidth = 2;
    g.beginPath();
    const an = synth.analysers && synth.analysers[key];
    if (an && synth.playing) {
      an.getFloatTimeDomainData(buf);
      let start = 0; // trigger on a rising zero crossing for a steady trace
      for (let i = 1; i < 1024; i++) if (buf[i - 1] < 0 && buf[i] >= 0) { start = i; break; }
      for (let x = 0; x < w; x++) {
        const v = buf[start + Math.floor((x / w) * 900)] || 0;
        const y = hgt / 2 - v * hgt * 0.9;
        x ? g.lineTo(x, y) : g.moveTo(x, y);
      }
    } else {
      g.moveTo(0, hgt / 2);
      g.lineTo(w, hgt / 2);
    }
    g.stroke();
  }

  apply();
  return {
    update() { if (alive) scopes.forEach(drawScope); },
    exit() {
      alive = false;
      ctx.picker.setExtra([], null);
      ctx.dj.setPlaying(false);
      synth.dispose();
    },
  };
}
