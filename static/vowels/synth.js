// A small formant synthesizer: plays target vowels at the learner's own pitch
// and voice size, and gives the tests vowels whose true formants are known.
export function synth(f, { fs = 48000, f0 = 120, secs = 0.7, noise = 0, scale = f[2] / 2600, random = Math.random } = {}) {
  const n = Math.round(secs * fs), x = new Float32Array(n);
  let phase = 0, g1 = 0, g2 = 0, last = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    phase += f0 * (1.04 - 0.1 * t) * (1 + 0.004 * Math.sin(i / fs * 32)) / fs;
    let p = 0;
    if (phase >= 1) { phase -= 1; p = 1; }
    g1 = p + 0.985 * g1; g2 = g1 + 0.95 * g2; // glottal slope
    x[i] = g2 - last + noise * (random() - 0.5); last = g2; // lip radiation
  }
  const res = [...f, 3500 * scale, 4500 * scale, 5500 * scale, 6500 * scale, 7500 * scale];
  const bw = [70, 90, 130, 180, 250, 300, 350, 400];
  res.forEach((fr, k) => {
    if (fr > fs / 2 - 500) return;
    const r = Math.exp(-Math.PI * bw[k] / fs), b = 2 * r * Math.cos(2 * Math.PI * fr / fs), c = -r * r;
    let y1 = 0, y2 = 0;
    for (let i = 0; i < n; i++) { const y = (1 - b - c) * x[i] + b * y1 + c * y2; y2 = y1; y1 = y; x[i] = y; }
  });
  let peak = 0;
  for (const v of x) peak = Math.max(peak, Math.abs(v));
  const fade = 0.04 * fs;
  for (let i = 0; i < n; i++) x[i] *= 0.6 / peak * Math.min(1, i / fade, (n - i) / fade);
  return x;
}
