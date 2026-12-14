import { describe, it, expect } from 'vitest';
import { switchesToParams, MELODY } from '../src/audio/synth.js';

describe('switchesToParams', () => {
  it('SW0/SW1 select the oscillator waveform in binary', () => {
    expect(switchesToParams([false, false, false, false]).wave).toBe('sine');
    expect(switchesToParams([false, true, false, false]).wave).toBe('square');
    expect(switchesToParams([true, false, false, false]).wave).toBe('triangle');
    expect(switchesToParams([true, true, false, false]).wave).toBe('sawtooth');
  });
  it('SW2 picks the filter type', () => {
    expect(switchesToParams([false, false, false, false]).filter).toBe('lowpass');
    expect(switchesToParams([false, false, true, false]).filter).toBe('highpass');
  });
  it('SW3 picks the envelope', () => {
    expect(switchesToParams([false, false, false, false]).envelope).toBe('pluck');
    expect(switchesToParams([false, false, false, true]).envelope).toBe('pad');
  });
  it('has an original looping melody', () => {
    expect(MELODY.length).toBeGreaterThanOrEqual(8);
    for (const n of MELODY) expect(n === null || (n >= 36 && n <= 84)).toBe(true);
  });
});

describe('Synth start/stop race', () => {
  it('stop() during a pending start() leaves it silent (leaving the realm stops audio)', async () => {
    const { Synth } = await import('../src/audio/synth.js');
    let release;
    const node = () => ({ connect: (n) => n || node(), gain: { value: 0 }, Q: { value: 0 }, frequency: { setTargetAtTime() {} } });
    class FakeCtx {
      constructor() { this.state = 'suspended'; this.currentTime = 0; this.destination = {}; }
      createGain() { return node(); } createBiquadFilter() { return node(); } createDynamicsCompressor() { return node(); }
      createAnalyser() { return node(); }
      resume() { return new Promise((r) => { release = () => { this.state = 'running'; r(); }; }); }
      suspend() { this.state = 'suspended'; return Promise.resolve(); }
    }
    globalThis.window = { AudioContext: FakeCtx };
    const s = new Synth();
    const started = s.start();
    s.stop();
    release();
    await started;
    expect(s.playing).toBe(false);
    expect(s._timer).toBe(null);
    expect(s.ctx.state).toBe('suspended');
    delete globalThis.window;
  });
});
