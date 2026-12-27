// Checks the pitch finder and the note follower on made-up violin sound: node build/test.mjs
// With --wav <file> it also writes a badly tuned scale, to feed to a browser as a pretend microphone.
import { writeFileSync } from 'node:fs';
import { detect, rms } from '../pitch.js';
import { scale, parse, place, openStrings, millimetres } from '../music.js';
import { Follower } from '../follow.js';

const RATE = 48000, FRAME = 2048;
let failed = 0;
const check = (name, ok, detail = '') => { console.log(ok ? 'ok  ' : 'FAIL', name, detail); if (!ok) failed++; };
const hz = m => 440 * 2 ** ((m - 69) / 12);
const midi = f => 69 + 12 * Math.log2(f / 440);

// A bowed string: many harmonics, shaped by a violin body that hardly sounds the lowest fundamentals.
function bowed(plan, { noise = 0.004, seed = 1 } = {}) {
  const end = Math.max(...plan.map(p => p.t + p.len)) + 1, x = new Float32Array(Math.ceil(end * RATE));
  let r = seed;
  const rand = () => (r = (r * 16807) % 2147483647) / 2147483647 - 0.5;
  for (const p of plan) {
    let phase = 0;
    for (let i = 0, n = p.len * RATE; i < n; i++) {
      const t = i / RATE;
      const c = p.cents + (p.vib ?? 0) * Math.sin(2 * Math.PI * 5.5 * t);
      const f = hz(p.midi + c / 100);
      phase += 2 * Math.PI * f / RATE;
      let v = 0;
      for (let h = 1; h <= 14 && h * f < 12000; h++) v += Math.sin(h * phase + h * h) / h * (h * f < 260 ? 0.15 : 1);
      x[Math.floor(p.t * RATE) + i] += v * 0.12 * Math.min(1, t / 0.04, (p.len - t) / 0.04);
    }
  }
  for (let i = 0; i < x.length; i++) x[i] += rand() * noise * 2;
  return x;
}

// ───────── Pitch ─────────
let worst = 0, missed = 0;
for (let m = 55; m <= 100; m++) for (const cents of [-37, -8, 0, 13, 44]) {
  const f = detect(bowed([{ t: 0, len: 0.3, midi: m, cents }]).subarray(6000, 6000 + FRAME), RATE);
  if (!f) { missed++; continue; }
  worst = Math.max(worst, Math.abs((midi(f.hz) - m) * 100 - cents));
}
check('every note G3 to E7, within 2 cents', !missed && worst < 2, `worst ${worst.toFixed(2)} cents, missed ${missed}`);
const hiss = bowed([{ t: 0, len: 0.1, midi: 69, cents: 0 }], { noise: 0.2 }).subarray(20000, 20000 + FRAME);
check('noise is not a note', (detect(hiss, RATE)?.clarity ?? 0) < 0.8);

// ───────── Music ─────────
const names = ns => ns.map(n => n.name + n.octave).join(' ');
check('G major', names(scale('G', 'major', 1)) === 'G3 A3 B3 C4 D4 E4 F♯4 G4 F♯4 E4 D4 C4 B3 A3 G3');
check('A♭ major', names(scale('A♭', 'major', 1)).startsWith('A♭3 B♭3 C4 D♭4 E♭4 F4 G4 A♭4'));
check('A melodic minor', names(scale('A', 'melodic', 1)) === 'A3 B3 C4 D4 E4 F♯4 G♯4 A4 G4 F4 E4 D4 C4 B3 A3');
check('D arpeggio, two octaves', names(scale('D', 'majorArp', 2)).startsWith('D4 F♯4 A4 D5 F♯5 A5 D6 A5'));
check('typed notes', names(parse('D E F# G bb4 a').notes) === 'D4 E4 F♯4 G4 B♭4 A4', names(parse('D E F# G bb4 a').notes));
check('typing mistakes are caught', parse('D H4 c3').bad.join() === 'H4,c3');
const p = place(scale('G', 'major', 1)[6]);
check('F♯4 is 2nd finger on D', p.string === 1 && p.finger === 2);
check('10 cents near 1st finger is under 2 mm', Math.abs(millimetres(2, 10, 328) - 1.69) < 0.05);
check('strings are pure fifths', Math.abs(hz(openStrings()[3].midi) - 660) < 0.01);

// ───────── Following ─────────
function play(notes, plan, options) {
  const x = bowed(plan), f = new Follower(notes, options), recent = [];
  for (let i = 0; i + FRAME < x.length; i += RATE / 50) {
    const frame = x.subarray(i, i + FRAME), d = rms(frame) > 0.01 ? detect(frame, RATE) : null;
    const m = d?.clarity > 0.85 ? midi(d.hz) : null;
    m == null ? recent.length = 0 : recent.push(m);
    if (recent.length > 3) recent.shift();
    f.feed(i / RATE, recent.length ? [...recent].sort((a, b) => a - b)[recent.length >> 1] : null);
  }
  return f;
}
const close = (f, want, by = 4) => f.results.every((r, i) => r && Math.abs(r.cents - want[i]) < by);
const show = f => f.results.map(r => r ? Math.round(r.cents) : '–').join(' ');

const g = scale('G', 'major', 2), errors = g.map((_, i) => [0, -22, 12, 35, -6, -40, 5][i % 7]);
const slurred = g.map((n, i) => ({ t: 0.2 + i * 0.4, len: 0.4, midi: n.midi, cents: errors[i] }));
let f = play(g, slurred);
check('slurred two-octave scale', f.done && close(f, errors), show(f));
f = play(g, slurred.map(n => ({ ...n, len: 0.3, vib: 18 })));
check('separate bows with vibrato', f.done && close(f, errors, 6), show(f));
const fast = g.map((n, i) => ({ t: 0.2 + i * 0.2, len: 0.2, midi: n.midi, cents: errors[i] }));
f = play(g, fast);
check('fast scale, five notes a second', f.done && close(f, errors, 6), show(f));
const same = parse('A4 A A E5 E').notes;
f = play(same, same.map((n, i) => ({ t: 0.2 + i * 0.5, len: 0.35, midi: n.midi, cents: i * 5 })));
check('repeated notes', f.done && close(f, [0, 5, 10, 15, 20]), show(f));
const two = parse('D4 E4').notes;
f = play(two, [{ t: 0.2, len: 0.5, midi: 62, cents: 0 }, { t: 0.9, len: 0.6, midi: 65, cents: 0 }, { t: 1.7, len: 0.5, midi: 64, cents: 10 }]);
check('a wrong note is not scored', f.done && close(f, [0, 10]), show(f));
f = play(two, [{ t: 0.2, len: 0.5, midi: 62, cents: -30 }, { t: 0.9, len: 0.5, midi: 62, cents: 3 }, { t: 1.4, len: 0.5, midi: 64, cents: 0 }]);
check('playing a note again replaces the first try', f.done && close(f, [3, 0]), show(f));
f = play(two, [{ t: 0.2, len: 1.5, midi: 62, cents: -30 }, { t: 1.7, len: 1, midi: 62, cents: 2 }, { t: 2.7, len: 1, midi: 64, cents: -5 }], { wait: true });
check('waiting for each note to be in tune', f.done && close(f, [2, -5], 6), show(f));
f = play(two, [{ t: 0.2, len: 2, midi: 62, cents: -30 }], { wait: true });
check('waiting does not move on while flat', !f.done && f.index === 0);

if (process.argv.includes('--wav')) {
  const plan = scale('G', 'major', 1).map((n, i) => ({ t: 3 + i * 0.6, len: 0.55, midi: n.midi, cents: errors[i], vib: 8 }));
  const x = bowed(plan), b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF'); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 2, 28);
  b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  x.forEach((v, i) => b.writeInt16LE(Math.max(-1, Math.min(1, v)) * 32767, 44 + i * 2));
  writeFileSync(process.argv[process.argv.indexOf('--wav') + 1], b);
  console.log('wav errors:', plan.map(p => p.cents).join(' '));
}
process.exit(failed ? 1 : 0);
