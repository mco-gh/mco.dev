// Reference vowels, fitting them to one speaker's voice, and judging attempts.
import { summarize, median } from './formants.js';

// Average F1, F2, F3 for American English men and women: the mean of Peterson &
// Barney (1952) and Hillenbrand et al. (1995), because "food" and "book" have
// moved forward since 1952. "Bed", "bad" and "hot" use 1952 alone: the 1995
// speakers were from Michigan, where a regional shift has moved those three.
const DATA = {
  heed: ['i', 'ee', 'see, green, team', [306, 2306, 3005], [374, 2776, 3341]],
  hid: ['ɪ', 'ih', 'sit, fish, busy', [409, 2012, 2617], [457, 2423, 3062]],
  head: ['ɛ', 'eh', 'bed, friend, said', [530, 1840, 2480], [610, 2330, 2990]],
  had: ['æ', 'a', 'cat, hand, laugh', [660, 1720, 2410], [860, 2050, 2850]],
  hod: ['ɑ', 'ah', 'hot, father, stop', [730, 1090, 2440], [850, 1220, 2810]],
  hud: ['ʌ', 'uh', 'cup, love, blood', [632, 1195, 2470], [757, 1413, 2857]],
  hood: ['ʊ', 'oo (short)', 'book, could, put', [455, 1071, 2337], [495, 1193, 2754]],
  whod: ['u', 'oo (long)', 'food, blue, shoe', [339, 934, 2292], [415, 1028, 2703]],
};

export const VOWELS = Object.entries(DATA).map(([id, [ipa, sound, words, men, women]]) => ({
  id, ipa, sound, words, word: id === 'whod' ? "who'd" : id, men, women,
  ref: men.map((m, i) => Math.sqrt(m * women[i])), // midway, before fitting to a voice
}));
export const byId = Object.fromEntries(VOWELS.map(v => [v.id, v]));

// How far off is still "close", in log units.
export const TOLERANCE = [0.2, 0.13];
// American speakers vary most in how far forward these two are.
const LOOSE = { whod: 1.5, hood: 1.3 };
export const tolerance = v => [TOLERANCE[0], TOLERANCE[1] * (LOOSE[v.id] ?? 1)];

// Fit to a speaker from a held "ee" and "ah", which most languages have. The
// whole reference map is scaled by one number (vocal tract size), so the fit
// can't quietly absorb the speaker's accent.
export function calibrate(ee, ah, fs) {
  let best = null;
  for (let ceiling = 4500; ceiling <= 7000; ceiling += 250) {
    const a = summarize(ee, fs, ceiling), b = summarize(ah, fs, ceiling);
    if (!a || !b) continue;
    const logs = [
      ...a.f.map((f, i) => Math.log(f / byId.heed.ref[i])),
      ...b.f.map((f, i) => Math.log(f / byId.hod.ref[i])),
    ];
    const mid = median(logs);
    const misfit = logs.reduce((s, l) => s + Math.abs(l - mid), 0) / logs.length;
    // A voice's band and its size should agree: five resonances fit below about
    // 5250 Hz at scale 1. Without this, a lucky fit can pick an absurd band.
    const odd = Math.abs(Math.log(ceiling / (5250 * Math.exp(mid))));
    const cost = misfit + a.spread + b.spread + 0.5 * odd;
    if (!best || cost < best.cost) best = { ceiling, scale: Math.exp(mid), misfit, cost };
  }
  return best && { ...best, ok: best.misfit < 0.16 && best.scale > 0.68 && best.scale < 1.6 };
}

export const target = (v, cal) => v.ref.map(f => f * cal.scale);

export function offset(f, v, cal) {
  const t = target(v, cal);
  return [0, 1].map(i => Math.log(f[i] / t[i]) / tolerance(v)[i]);
}
export const nearest = (f, cal) => VOWELS.map(v => ({ v, d: Math.hypot(...offset(f, v, cal)) })).sort((a, b) => a.d - b.d);

// frames: audio frames from the steady part of one attempt.
export function judge(frames, fs, v, cal, f0) {
  if (frames.length < 5) return { verdict: 'unsure', why: 'That was too short. Hold the vowel a little longer.' };
  if (f0 > 300) return { verdict: 'unsure', why: 'Your pitch was too high to measure well. Try a lower, relaxed voice.' };
  const s = summarize(frames, fs, cal.ceiling);
  if (!s || s.spread > 0.09) return { verdict: 'unsure', why: 'The sound wasn’t steady enough to measure. Hold one vowel, closer to the microphone.' };
  const [d1, d2] = offset(s.f, v, cal), rank = nearest(s.f, cal), dist = Math.hypot(d1, d2);
  const out = { f: s.f, spread: s.spread, dist, heard: rank[0].v };
  const mine = rank[0].v === v, rival = rank[0].v;
  if (mine ? dist <= 1.4 : dist <= 1 && rank[0].d > dist * 0.6) return { ...out, verdict: 'close', tip: 'That’s in the target area.' };
  // Too near a line to call: say so instead of guessing.
  if (mine && dist <= 2.5) return { ...out, verdict: 'unsure', why: `Closest to “${v.word}”, but off to one side. ${tip(d1, d2, v)}` };
  if (!mine && dist <= 1.4) return { ...out, verdict: 'unsure', why: `Between “${v.word}” and “${rival.word}”. ${tip(d1, d2, v)}` };
  return { ...out, verdict: 'notyet', tip: tip(d1, d2, v) };
}

function tip(d1, d2, v) {
  const say = [];
  const round = v.id === 'whod' || v.id === 'hood';
  if (Math.abs(d1) > 0.6) say.push([Math.abs(d1), d1 > 0 ? 'Raise your tongue and close your jaw a little.' : 'Open your mouth more and lower your tongue.']);
  if (Math.abs(d2) > 0.6) say.push([Math.abs(d2), d2 > 0
    ? `Pull your tongue further back${round ? ' and round your lips' : ''}.`
    : `Move your tongue further forward${round ? '' : ' and relax any lip rounding'}.`]);
  return say.sort((a, b) => b[0] - a[0]).map(s => s[1]).join(' ');
}
