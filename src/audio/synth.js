// Browser re-creation of the FPGA synth's signal chain:
// NCO (oscillator) → ADSR envelope → [raw tap] → biquad filter → amplifier → [processed tap] → out.
// Four "FPGA switches" choose waveform, filter type and envelope, like the board's DIP switches.

const WAVES = ['sine', 'square', 'triangle', 'sawtooth'];

/** @param {[boolean, boolean, boolean, boolean]} sw */
export function switchesToParams(sw) {
  const [s0, s1, s2, s3] = sw.map(Boolean);
  return {
    wave: WAVES[(s0 ? 2 : 0) + (s1 ? 1 : 0)],
    filter: s2 ? 'highpass' : 'lowpass',
    envelope: s3 ? 'pad' : 'pluck',
  };
}

// An original 16-step phrase (MIDI note numbers, null = rest). Written for this site.
export const MELODY = [57, 64, 69, 64, 72, 71, 69, null, 57, 64, 67, 69, 71, 67, 64, 62];
const BASS = [45, null, null, null, 41, null, null, null, 43, null, null, null, 40, null, 43, null];

const ENVELOPES = {
  pluck: { a: 0.005, d: 0.16, s: 0.22, r: 0.12, len: 0.16 },
  pad: { a: 0.18, d: 0.3, s: 0.7, r: 0.45, len: 0.3 },
};

const midiToHz = (m) => 440 * 2 ** ((m - 69) / 12);

export class Synth {
  constructor() {
    this.ctx = null;
    this.params = switchesToParams([false, false, false, false]);
    this.cutoff = 1600;
    this.step = 0;
    this.playing = false;
    this.onStep = null; // (stepIndex, midiNoteOrNull) => void, for visuals
    this._timer = null;
    this._gen = 0; // bumps on stop(), so a start() still awaiting resume() gives up
  }

  _build() {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.ctx = ctx;
    this.rawBus = ctx.createGain();
    this.filter = ctx.createBiquadFilter();
    this.filter.Q.value = 5;
    this.amp = ctx.createGain();
    this.amp.gain.value = 0.32;
    this.master = ctx.createDynamicsCompressor();
    const raw = ctx.createAnalyser();
    const processed = ctx.createAnalyser();
    raw.fftSize = processed.fftSize = 2048;
    this.analysers = { raw, processed };
    this.rawBus.connect(raw);
    this.rawBus.connect(this.filter);
    this.filter.connect(this.amp);
    this.amp.connect(processed);
    this.amp.connect(this.master);
    this.master.connect(ctx.destination);
    this._applyFilter();
  }

  _applyFilter() {
    if (!this.ctx) return;
    this.filter.type = this.params.filter;
    const hz = this.params.filter === 'highpass' ? Math.min(this.cutoff, 2400) * 0.35 : this.cutoff;
    this.filter.frequency.setTargetAtTime(hz, this.ctx.currentTime, 0.02);
  }

  set(params) {
    this.params = { ...this.params, ...params };
    this._applyFilter();
  }

  setCutoff(hz) {
    this.cutoff = hz;
    this._applyFilter();
  }

  _note(midi, t, gainScale = 1) {
    const ctx = this.ctx;
    const env = ENVELOPES[this.params.envelope];
    const osc = ctx.createOscillator();
    osc.type = this.params.wave;
    osc.frequency.value = midiToHz(midi);
    const g = ctx.createGain();
    const peak = (this.params.wave === 'sine' || this.params.wave === 'triangle' ? 0.55 : 0.28) * gainScale;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + env.a);
    g.gain.linearRampToValueAtTime(peak * env.s, t + env.a + env.d);
    g.gain.setValueAtTime(peak * env.s, t + env.len);
    g.gain.linearRampToValueAtTime(0, t + env.len + env.r);
    osc.connect(g).connect(this.rawBus);
    osc.start(t);
    osc.stop(t + env.len + env.r + 0.05);
  }

  async start() {
    if (!this.ctx) this._build();
    const gen = this._gen;
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    if (gen !== this._gen) { if (this.ctx && !this.playing) this.ctx.suspend(); return; }
    if (this.playing) return;
    this.playing = true;
    const stepDur = 60 / 112 / 2; // eighth notes at 112 BPM
    let next = this.ctx.currentTime + 0.06;
    const tick = () => {
      while (next < this.ctx.currentTime + 0.12) {
        const i = this.step % MELODY.length;
        if (MELODY[i] !== null) this._note(MELODY[i], next);
        if (BASS[i] !== null) this._note(BASS[i], next, 0.8);
        const delay = Math.max(0, (next - this.ctx.currentTime) * 1000);
        const note = MELODY[i];
        setTimeout(() => this.playing && this.onStep && this.onStep(i, note), delay);
        this.step++;
        next += stepDur;
      }
    };
    tick();
    this._timer = setInterval(tick, 25);
  }

  stop() {
    this._gen++;
    this.playing = false;
    clearInterval(this._timer);
    this._timer = null;
    if (this.ctx && this.ctx.state === 'running') this.ctx.suspend();
  }

  dispose() {
    this.stop();
    if (this.ctx) this.ctx.close();
    this.ctx = null;
  }
}
