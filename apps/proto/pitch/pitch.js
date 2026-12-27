// Finds the pitch of one frame of sound (the McLeod pitch method, plus a refinement step).
// Runs the same in the browser and in Node, where build/test.mjs checks it.

export const LOWEST = 180;   // Hz; a violin's lowest note is G3, 196 Hz
export const HIGHEST = 2800; // Hz; E7

export function rms(x) {
  let s = 0;
  for (const v of x) s += v * v;
  return Math.sqrt(s / x.length);
}

// How alike the sound is to itself `lag` samples later: 1 is identical.
function likeness(x, lag) {
  let ac = 0, m = 0;
  for (let i = 0, n = x.length - lag; i < n; i++) {
    const a = x[i], b = x[i + lag];
    ac += a * b;
    m += a * a + b * b;
  }
  return m ? 2 * ac / m : 0;
}

// The top of the curve through three neighbouring points, as an offset from the middle one.
function vertex(a, b, c) {
  const d = a - 2 * b + c;
  return d ? 0.5 * (a - c) / d : 0;
}

// Returns { hz, clarity } or null. Clarity is 1 for a perfectly steady tone, near 0 for noise.
export function detect(x, rate) {
  const from = Math.floor(rate / HIGHEST), to = Math.ceil(rate / LOWEST);
  const s = new Float32Array(to + 2);
  for (let lag = 1; lag < s.length; lag++) s[lag] = likeness(x, lag);

  // One candidate for each hump of the curve; then the first that is nearly as good as the best.
  // The best alone would often be an octave or more too low.
  const peaks = [];
  let lag = 1;
  while (lag < s.length && s[lag] > 0) lag++;
  for (let best = 0; lag < s.length - 1; lag++) {
    if (s[lag] > 0 && lag >= from && (!best || s[lag] > s[best])) best = lag;
    if (best && (s[lag + 1] <= 0 || lag === s.length - 2)) {
      if (s[best] >= s[best - 1] && s[best] >= s[best + 1]) peaks.push(best);
      best = 0;
    }
  }
  if (!peaks.length) return null;
  const top = Math.max(...peaks.map(p => s[p]));
  const p = peaks.find(p => s[p] >= 0.92 * top);
  const clarity = s[p];
  let period = p + vertex(s[p - 1], s[p], s[p + 1]);

  // A high note's period is only a few dozen samples, too coarse to tell cents apart. Measuring
  // over many periods at once divides the error by their number.
  for (let k = 2; k * period < x.length * 0.4; k *= 2) {
    const c = Math.round(k * period);
    const a = likeness(x, c - 1), b = likeness(x, c), d = likeness(x, c + 1);
    if (b < 0.6 || b < a || b < d) break;
    period = (c + vertex(a, b, d)) / k;
  }
  return { hz: rate / period, clarity };
}
