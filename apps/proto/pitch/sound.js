// Sound in and out: the microphone, a violin-like tone, and the pretend player of the demo.
import { detect, rms } from './pitch.js';

const midiOf = (hz, a4) => 69 + 12 * Math.log2(hz / a4);
const hzOf = (midi, a4) => a4 * 2 ** ((midi - 69) / 12);
const median = a => [...a].sort((x, y) => x - y)[a.length >> 1];

export class Ear {
  constructor(a4) { this.a4 = a4; this.recent = []; this.floor = 0.002; this.deafUntil = 0; this.loudest = 0; }

  // Call from a click: browsers don't allow sound before one.
  async open(demo) {
    this.ctx = new AudioContext();
    try {
      const { ctx } = this;
      this.analyser = new AnalyserNode(ctx, { fftSize: ctx.sampleRate > 50000 ? 4096 : 2048 });
      this.x = new Float32Array(this.analyser.fftSize);
      this.input = new BiquadFilterNode(ctx, { type: 'highpass', frequency: 110 }); // rumble and hum
      this.input.connect(this.analyser);
      if (!demo) {
        if (!navigator.mediaDevices) throw new Error('insecure');
        // The clean-up meant for calls treats a violin as noise.
        this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
        this.stream.getAudioTracks()[0].onended = () => this.onlost?.();
        this.source = ctx.createMediaStreamSource(this.stream);
        this.source.connect(this.input);
      }
      await ctx.resume();
    } catch (e) { this.close(); throw e; }
  }
  close() {
    this.stream?.getTracks().forEach(t => { t.onended = null; t.stop(); });
    if (this.ctx?.state !== 'closed') this.ctx?.close();
  }
  get now() { return this.ctx.currentTime; }

  // The pitch sounding now as a MIDI number, or null.
  hear() {
    if (this.now < this.deafUntil) return null;
    this.analyser.getFloatTimeDomainData(this.x);
    const level = rms(this.x);
    this.loudest = Math.max(this.loudest, level);
    // Follow the room's own noise: down at once, up slowly.
    this.floor = level < this.floor ? Math.max(level, 0.0004) : Math.min(this.floor * 1.002, 0.01);
    const d = level > Math.max(0.0025, this.floor * 2.5) ? detect(this.x, this.ctx.sampleRate) : null;
    if (!d || d.clarity < 0.85) { this.recent = []; return null; }
    this.recent.push(midiOf(d.hz, this.a4));
    if (this.recent.length > 3) this.recent.shift();
    return median(this.recent);
  }

  // Schedules one bowed note. `cents` is how far off it starts, `ends` where it settles.
  tone(midi, at, length, { cents = 0, ends = cents, vibrato = 0, volume = 0.12, to = [this.ctx.destination] } = {}) {
    const { ctx } = this, osc = new OscillatorNode(ctx, { type: 'sawtooth', frequency: hzOf(midi, this.a4), detune: cents });
    const body = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 3200, Q: 0.4 }), bow = new GainNode(ctx, { gain: 0 });
    osc.detune.setValueAtTime(cents, at + length * 0.4);
    osc.detune.linearRampToValueAtTime(ends, at + length * 0.55);
    if (vibrato) {
      const lfo = new OscillatorNode(ctx, { frequency: 5.5 }), depth = new GainNode(ctx, { gain: vibrato });
      lfo.connect(depth).connect(osc.detune);
      lfo.start(at); lfo.stop(at + length);
    }
    bow.gain.setValueAtTime(0, at);
    bow.gain.linearRampToValueAtTime(volume, at + 0.05);
    bow.gain.setValueAtTime(volume, at + length - 0.06);
    bow.gain.linearRampToValueAtTime(0, at + length);
    osc.connect(body).connect(bow);
    to.forEach(node => bow.connect(node));
    osc.start(at); osc.stop(at + length);
    (this.playing ??= new Set()).add(osc);
    osc.onended = () => this.playing.delete(osc);
  }
  hush() { this.playing?.forEach(o => o.stop()); }

  // Plays a note to the player, without listening to it.
  sing(midi) {
    this.tone(midi, this.now + 0.02, 1.3);
    this.deafUntil = this.now + 1.6;
    this.recent = [];
  }

  // The demo: someone whose sharps are flat and whose fourth fingers reach too far.
  perform(notes, wait) {
    this.hush();
    const out = new GainNode(this.ctx, { gain: 0.5 });
    out.connect(this.ctx.destination);
    let at = this.now + 0.8;
    notes.forEach((n, i) => {
      const off = n.open ? [-30, 22, -18, 26][i % 4] : n.alter > 0 ? -27 : n.letter === 'E' ? 20 : [3, -6, 8, -3, 5][i % 5];
      const length = wait ? 2.2 : 0.85;
      this.tone(n.midi, at, length - 0.08, { cents: off, ends: wait ? 0 : off * 0.9, vibrato: 6, to: [this.input, out] });
      at += length;
    });
  }
}
