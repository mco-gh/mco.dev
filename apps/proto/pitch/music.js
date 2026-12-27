// Notes, scales and where they lie on a violin. Pitches are MIDI numbers: A4 is 69, one per semitone.

const LETTERS = 'CDEFGAB';
const NATURAL = [0, 2, 4, 5, 7, 9, 11];
const SIGNS = { '-2': '𝄫', '-1': '♭', 0: '', 1: '♯', 2: 'x' };
export const LOW = 55, HIGH = 100; // G3 to E7

// step counts letter names (C4 is 28), so a staff can place the note; alter is its sharps or flats.
function note(step, alter) {
  const letter = LETTERS[step % 7], octave = Math.floor(step / 7);
  return { step, alter, sign: SIGNS[alter], letter, octave, midi: 12 * (octave + 1) + NATURAL[step % 7] + alter, name: letter + SIGNS[alter] };
}
const atStep = (step, midi) => note(step, midi - note(step, 0).midi);

const COMMON = [[0, 0], [0, 1], [1, 0], [2, -1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [6, -1], [6, 0]];
export function nearest(midi) {
  const m = Math.round(midi), [l, a] = COMMON[m % 12];
  return note((Math.floor(m / 12) - 1) * 7 + l, a);
}

// ───────── Scales ─────────
export const TONICS = ['G', 'A♭', 'A', 'B♭', 'B', 'C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯'];
const MINOR_NAMES = { 'A♭': 'G♯', 'D♭': 'C♯' }; // easier to read in minor
export const KINDS = {
  major: { label: 'Major scale', up: [0, 2, 4, 5, 7, 9, 11] },
  melodic: { label: 'Melodic minor scale', up: [0, 2, 3, 5, 7, 9, 11], down: [0, 2, 3, 5, 7, 8, 10], minor: true },
  minor: { label: 'Natural minor scale', up: [0, 2, 3, 5, 7, 8, 10], minor: true },
  majorArp: { label: 'Major arpeggio', up: [0, 4, 7], steps: [0, 2, 4] },
  minorArp: { label: 'Minor arpeggio', up: [0, 3, 7], steps: [0, 2, 4], minor: true },
};
export const tonicName = (tonic, kind) => (KINDS[kind].minor && MINOR_NAMES[tonic]) || tonic;

export function scale(tonic, kind, octaves) {
  const k = KINDS[kind], first = 55 + TONICS.indexOf(tonic), name = tonicName(tonic, kind);
  let step = 3 * 7 + LETTERS.indexOf(name[0]);
  while (Math.abs(note(step, 0).midi - first) > 1) step += 7;
  const run = shape => {
    const out = [];
    for (let o = 0; o < octaves; o++) shape.forEach((s, i) => out.push(atStep(step + 7 * o + (k.steps?.[i] ?? i), first + 12 * o + s)));
    out.push(atStep(step + 7 * octaves, first + 12 * octaves));
    return out;
  };
  return [...run(k.up), ...run(k.down ?? k.up).reverse().slice(1)];
}

// Violins are tuned in pure fifths from A, so the outer strings are a hair away from a piano's notes.
export function openStrings() {
  const fifth = 12 * Math.log2(1.5);
  return [[69, 0], [62, -1], [55, -2], [76, 1]].map(([m, n]) => ({ ...nearest(m), midi: 69 + n * fifth, open: true }));
}

// "D E F# G" or "d4 e4 bb4". A note without a number goes to the octave nearest the one before.
export function parse(text) {
  const notes = [], bad = [];
  for (const word of text.split(/[\s,;|]+/).filter(Boolean)) {
    const m = /^([a-g])(#|♯|b|♭)?([3-7])?$/i.exec(word);
    if (!m) { bad.push(word); continue; }
    const letter = LETTERS.indexOf(m[1].toUpperCase()), alter = !m[2] ? 0 : /[#♯]/.test(m[2]) ? 1 : -1;
    let n;
    if (m[3]) n = note(+m[3] * 7 + letter, alter);
    else {
      const near = notes.at(-1)?.midi ?? 67;
      n = [3, 4, 5, 6, 7].map(o => note(o * 7 + letter, alter)).filter(n => n.midi >= LOW && n.midi <= HIGH)
        .reduce((a, b) => Math.abs(b.midi - near) < Math.abs(a.midi - near) ? b : a);
    }
    if (n.midi < LOW || n.midi > HIGH) bad.push(word); else notes.push(n);
  }
  return { notes, bad };
}

// ───────── The fingerboard ─────────
export const STRINGS = [{ name: 'G', midi: 55, step: 25 }, { name: 'D', midi: 62, step: 29 }, { name: 'A', midi: 69, step: 33 }, { name: 'E', midi: 76, step: 37 }];
export const SIZES = { '4/4': 328, '3/4': 307, '1/2': 285, '1/4': 260 }; // typical sounding string length, mm

// Where a first-position player would find the note: which string, and which finger (0 is open).
export function place(n) {
  let string = 3;
  while (string > 0 && STRINGS[string].midi > Math.round(n.midi)) string--;
  const semis = Math.round(n.midi) - STRINGS[string].midi;
  const finger = semis === 0 ? 0 : semis > 7 ? null : Math.min(4, Math.max(1, n.step - STRINGS[string].step));
  return { string, semis, finger };
}
// Distance from the nut, as a share of the string.
export const along = semis => 1 - 2 ** (-semis / 12);
// How far the finger is from the right spot. Positive is too near the bridge (sharp).
export const millimetres = (semis, cents, length) => (along(semis + cents / 100) - along(semis)) * length;
