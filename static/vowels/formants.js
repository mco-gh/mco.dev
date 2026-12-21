// Formant analysis: a short frame of speech in, pitch and the first three
// vocal-tract resonances (F1, F2, F3) out. No DOM, so it also runs in node.

// Band-limited resampling with a Hann-windowed sinc.
export function resample(x, from, to) {
  if (from === to) return Float64Array.from(x);
  const ratio = from / to, cut = Math.min(1, to / from) * 0.95, half = Math.ceil(12 / cut);
  const out = new Float64Array(Math.floor(x.length / ratio));
  for (let n = 0; n < out.length; n++) {
    const c = n * ratio;
    let sum = 0;
    for (let k = Math.max(0, Math.ceil(c - half)); k <= Math.min(x.length - 1, Math.floor(c + half)); k++) {
      const d = k - c, a = Math.PI * d * cut;
      sum += x[k] * (Math.abs(d) < 1e-9 ? 1 : Math.sin(a) / a) * (0.5 + 0.5 * Math.cos(Math.PI * d / half));
    }
    out[n] = sum * cut;
  }
  return out;
}

export function rms(x) {
  let s = 0;
  for (const v of x) s += v * v;
  return Math.sqrt(s / x.length);
}

// Pitch by normalized autocorrelation. `strength` near 1 means clearly voiced.
export function pitch(x, fs, lo = 65, hi = 500) {
  const y = resample(x, fs, 8000), n = y.length;
  const mean = y.reduce((a, b) => a + b, 0) / n;
  for (let i = 0; i < n; i++) y[i] -= mean;
  const min = Math.floor(8000 / hi), max = Math.min(Math.ceil(8000 / lo), Math.floor(n * 0.6));
  const r = new Float64Array(max + 2);
  let top = 0;
  for (let lag = min - 1; lag <= max + 1; lag++) {
    let ab = 0, aa = 0, bb = 0;
    for (let i = 0; i + lag < n; i++) { ab += y[i] * y[i + lag]; aa += y[i] ** 2; bb += y[i + lag] ** 2; }
    r[lag] = ab / (Math.sqrt(aa * bb) || 1);
    if (lag >= min && lag <= max) top = Math.max(top, r[lag]);
  }
  // The first peak nearly as good as the best one avoids octave-down errors.
  for (let lag = min; lag <= max; lag++) {
    if (r[lag] >= top * 0.92 && r[lag] >= r[lag - 1] && r[lag] >= r[lag + 1]) {
      const d = r[lag - 1] - 2 * r[lag] + r[lag + 1];
      return { f0: 8000 / (lag + (d ? 0.5 * (r[lag - 1] - r[lag + 1]) / d : 0)), strength: r[lag] };
    }
  }
  return { f0: 0, strength: 0 };
}

// Burg's method: prediction polynomial 1 + a1 z^-1 + ... + ap z^-p.
function burg(x, order) {
  const n = x.length;
  let f = Float64Array.from(x), b = Float64Array.from(x), a = [1];
  for (let m = 1; m <= order; m++) {
    let num = 0, den = 0;
    for (let i = m; i < n; i++) { num += f[i] * b[i - 1]; den += f[i] ** 2 + b[i - 1] ** 2; }
    const k = den ? -2 * num / den : 0;
    const next = [...a, 0];
    for (let i = 1; i <= m; i++) next[i] += k * a[m - i];
    a = next;
    const f2 = new Float64Array(n), b2 = new Float64Array(n);
    for (let i = m; i < n; i++) { f2[i] = f[i] + k * b[i - 1]; b2[i] = b[i - 1] + k * f[i]; }
    f = f2; b = b2;
  }
  return a;
}

// All complex roots of a monic polynomial, by Durand-Kerner iteration.
function roots(a) {
  const p = a.length - 1;
  const z = Array.from({ length: p }, (_, i) => [0.9 * Math.cos(2 * Math.PI * i / p + 0.4), 0.9 * Math.sin(2 * Math.PI * i / p + 0.4)]);
  for (let it = 0; it < 80; it++) {
    let move = 0;
    for (let i = 0; i < p; i++) {
      let nr = 1, ni = 0, dr = 1, di = 0;
      const [x, y] = z[i];
      for (let k = 1; k <= p; k++) [nr, ni] = [nr * x - ni * y + a[k], nr * y + ni * x];
      for (let j = 0; j < p; j++) if (j !== i) {
        const u = x - z[j][0], v = y - z[j][1];
        [dr, di] = [dr * u - di * v, dr * v + di * u];
      }
      const m = dr * dr + di * di || 1e-30;
      const qr = (nr * dr + ni * di) / m, qi = (ni * dr - nr * di) / m;
      z[i] = [x - qr, y - qi];
      move = Math.max(move, Math.abs(qr) + Math.abs(qi));
    }
    if (move < 1e-9) break;
  }
  return z;
}

// `ceiling` is the top of the band searched for five resonances. Shorter vocal
// tracts need a higher one, so it is chosen per speaker during calibration.
export function formants(x, fs, ceiling = 5250) {
  const sr = ceiling * 2, y = resample(x, fs, sr), n = y.length;
  const pre = Math.exp(-2 * Math.PI * 50 / sr);
  for (let i = n - 1; i > 0; i--) y[i] -= pre * y[i - 1];
  for (let i = 0; i < n; i++) y[i] *= Math.exp(-12 * ((i - (n - 1) / 2) / n) ** 2);
  const found = [];
  for (const [re, im] of roots(burg(y, 10))) {
    if (im <= 0) continue;
    const f = Math.atan2(im, re) * sr / (2 * Math.PI), bw = -Math.log(Math.hypot(re, im)) * sr / Math.PI;
    if (f > 150 && f < ceiling - 50 && bw < 600) found.push(f);
  }
  return found.sort((p, q) => p - q).slice(0, 3);
}

export const median = v => {
  const s = [...v].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

// Summarize several frames of one held vowel: medians plus how steady it was
// (spread = median absolute deviation, in log units, of the worse of F1 and F2).
export function summarize(frames, fs, ceiling) {
  const all = frames.map(x => formants(x, fs, ceiling)).filter(f => f.length === 3);
  if (all.length < Math.max(3, frames.length / 2)) return null;
  const f = [0, 1, 2].map(i => median(all.map(v => v[i])));
  const spread = Math.max(...[0, 1].map(i => median(all.map(v => Math.abs(Math.log(v[i] / f[i]))))));
  return { f, spread };
}
