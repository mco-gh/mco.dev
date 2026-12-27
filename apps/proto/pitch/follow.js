// Follows a player through a list of notes and scores each one. No sound or screen in here:
// it takes (seconds, pitch) and keeps score, so build/test.mjs can check it.

const REACH = 0.7;      // semitones from a note that still count as trying for it
const ATTACK = 0.06;    // seconds of scratchy start to leave out of the score
const MIN_NOTE = 0.12;  // seconds before a sound counts as a note
const NEXT_AFTER = 0.07;
const GAP = 0.06;       // a silence this long ends a note
const HOLD = 0.6;       // when waiting for an in-tune note: how long it has to stay in tune

export const verdict = (cents, tolerance) => Math.abs(cents) <= tolerance ? 'in' : cents < 0 ? 'flat' : 'sharp';

const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
// The average without the extreme tenth at each end. Averaging finds the centre of a vibrato.
function centre(values) {
  const v = [...values].sort((a, b) => a - b), cut = Math.floor(v.length * 0.1);
  return mean(v.slice(cut, v.length - cut));
}

export class Follower {
  constructor(notes, { tolerance = 15, wait = false } = {}) {
    Object.assign(this, { notes, tolerance, wait, index: 0, results: notes.map(() => null), done: false });
    this.reset();
  }
  reset() {
    this.frames = [];       // [seconds, cents] of the current try
    this.closed = false;    // the current try has ended in silence
    this.coming = [];       // frames that seem to be the next note already
    this.wrongSince = null;
    this.silentSince = null;
    this.leaving = null;    // the note just finished, which may still be sounding
  }
  get target() { return this.notes[this.index]; }
  get length() { return this.frames.length ? this.frames.at(-1)[0] - this.frames[0][0] : 0; }
  // 0 to 1: how much of the in-tune hold is done.
  get held() {
    if (!this.frames.length) return 0;
    const end = this.frames.at(-1)[0];
    let from = end;
    for (let i = this.frames.length - 1; i >= 0; i--) {
      // Vibrato may swing past the edge as long as its centre stays inside.
      const near = this.frames.slice(Math.max(0, i - 6), i + 7).map(f => f[1]);
      if (Math.abs(mean(near)) > this.tolerance) break;
      from = this.frames[i][0];
    }
    return Math.min(1, (end - from) / HOLD);
  }

  score() {
    const [start] = this.frames[0], [end] = this.frames.at(-1);
    let used = this.frames.filter(f => f[0] >= start + ATTACK && f[0] <= end - 0.04);
    if (!used.length) used = this.frames;
    const landed = used.filter(f => f[0] <= used[0][0] + 0.12);
    // When waiting, the score is where the note ended up; otherwise it's the whole note.
    const scored = this.wait ? used.filter(f => f[0] >= end - HOLD) : used;
    return { cents: centre((scored.length ? scored : used).map(f => f[1])), landed: centre(landed.map(f => f[1])) };
  }
  finishNote(frames = []) {
    this.results[this.index] = this.score();
    this.move(1);
    this.frames = frames;
  }
  move(by) {
    const from = this.target;
    this.index = Math.max(0, this.index + by);
    if (this.index >= this.notes.length) { this.index = this.notes.length - 1; this.done = true; }
    this.reset();
    this.leaving = from;
  }

  // midi is null when nothing is sounding. Returns { state, cents }, with state one of
  // silent, playing (going for the target), leaving (between two notes) or wrong.
  feed(t, midi) {
    if (this.done) return { state: 'silent' };
    if (midi == null) {
      this.silentSince ??= t;
      this.coming = [];
      this.wrongSince = null;
      const gap = t - this.silentSince;
      if (gap >= GAP) {
        this.leaving = null;
        if (this.frames.length) this.length >= MIN_NOTE ? this.closed = true : this.frames = [];
      }
      if (this.closed && gap > 0.6 && !this.wait && this.index === this.notes.length - 1) this.finishNote();
      return { state: 'silent' };
    }
    this.silentSince = null;
    const cents = (midi - this.target.midi) * 100, next = this.notes[this.index + 1];
    const off = Math.abs(midi - this.target.midi), nextOff = next ? Math.abs(midi - next.midi) : Infinity;

    // The finished note may ring on. If the target is the same note again, only a gap separates them.
    if (this.leaving && Math.abs(midi - this.leaving.midi) <= Math.min(REACH, off)) return { state: 'leaving' };

    if (!this.wait && this.length >= MIN_NOTE && nextOff <= REACH && nextOff < off) {
      this.coming.push([t, (midi - next.midi) * 100]);
      if (t - this.coming[0][0] >= NEXT_AFTER) { const f = this.coming; this.finishNote(f); this.leaving = null; }
      return { state: 'leaving' };
    }
    if (off <= REACH) {
      this.leaving = null; this.coming = []; this.wrongSince = null;
      if (this.closed) {
        if (!this.wait && next?.midi === this.target.midi) { this.finishNote(); this.leaving = null; }
        else { this.frames = []; this.closed = false; } // the same note again: the new try counts
      }
      this.frames.push([t, cents]);
      if (this.wait && this.held >= 1) this.finishNote();
      return { state: 'playing', cents };
    }
    this.wrongSince ??= t;
    return { state: t - this.wrongSince > 0.25 ? 'wrong' : 'leaving', cents };
  }
}

// What a finished run says about the player's habits.
export function summarise(notes, results, tolerance) {
  const played = notes.map((n, i) => ({ n, i, r: results[i] })).filter(p => p.r);
  if (!played.length) return null;
  const byNote = new Map();
  for (const p of played) byNote.set(p.n.midi, [...(byNote.get(p.n.midi) ?? []), p]);
  const trouble = [...byNote.values()].map(ps => ({
    note: ps[0].n, at: ps.map(p => p.i), times: ps.length,
    cents: mean(ps.map(p => p.r.cents)), miss: mean(ps.map(p => Math.abs(p.r.cents))),
  })).filter(t => t.miss > tolerance).sort((a, b) => b.miss - a.miss);
  return {
    played: played.length,
    inTune: played.filter(p => verdict(p.r.cents, tolerance) === 'in').length,
    average: mean(played.map(p => Math.abs(p.r.cents))),
    lean: mean(played.map(p => p.r.cents)),
    trouble,
  };
}
