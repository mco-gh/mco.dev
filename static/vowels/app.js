import { formants, pitch, rms, median } from './formants.js';
import { VOWELS, byId, calibrate, judge, target, tolerance } from './vowels.js';
import { synth } from './synth.js';

const $ = id => document.getElementById(id);
const demo = new URLSearchParams(location.search).has('demo');
const LEN = 2048, STEP = 25; // samples per frame, ms between frames

let ctx, analyser, cal, f0 = 120, stage = 'start', word = VOWELS[0];
let floor = 0.01, held = [], gap = 0, muted = 0, recent = [], fit = {}, test = null, processed = false;
const tries = {};

function fail(text) { $('error').textContent = text; }
function show(id) { for (const s of ['start', 'fit', 'practice']) $(s).hidden = s !== id; stage = id; }

// ───────────── Sound in ─────────────
$('go').onclick = async () => {
  fail('');
  $('go').disabled = true;
  try {
    ctx = new AudioContext();
    analyser = new AnalyserNode(ctx, { fftSize: LEN });
    if (!demo) {
      if (!navigator.mediaDevices) throw new Error('insecure');
      // Voice-call clean-up reshapes the very resonances we measure.
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const got = stream.getAudioTracks()[0].getSettings();
      processed = !!(got.noiseSuppression || got.echoCancellation);
      ctx.createMediaStreamSource(stream).connect(analyser);
      stream.getAudioTracks()[0].onended = () => fail('The microphone was disconnected. Reload the page to start again.');
    }
    await ctx.resume();
  } catch (e) {
    ctx?.close();
    fail(e.name === 'NotAllowedError' ? 'The microphone is blocked. Allow it for this site in your browser’s settings, then try again.'
      : e.name === 'NotFoundError' ? 'No microphone was found. Connect one and try again.'
      : e.message === 'insecure' ? 'Browsers only allow the microphone on a secure (https) page.'
      : 'The microphone couldn’t be started. Another app may be using it.');
    $('go').disabled = false;
    return;
  }
  $('demo').hidden = !demo;
  setInterval(tick, STEP);
  startFit();
};

function tick() {
  if (stage === 'start' || performance.now() < muted) return;
  const x = new Float32Array(LEN);
  analyser.getFloatTimeDomainData(x);
  const level = rms(x);
  floor = level < floor ? Math.max(level, 0.0005) : floor * 1.002;
  const p = level > Math.max(0.004, floor * 3) ? pitch(x, ctx.sampleRate) : null;
  if (p && p.strength > 0.6) {
    gap = 0;
    held.push({ x, f0: p.f0 });
    if (held.length > 200) held.shift();
    onVoice(x);
  } else if (held.length && ++gap > 7) {
    const done = held;
    held = []; gap = 0; recent = [];
    onEnd(done);
  }
}

// The steady middle of a sound, thinned to at most 24 frames.
function middle(frames) {
  const m = frames.slice(Math.floor(frames.length * 0.25), Math.ceil(frames.length * 0.75));
  const every = Math.max(1, Math.ceil(m.length / 24));
  return m.filter((_, i) => i % every === 0);
}

// ───────────── Fitting the map to a voice ─────────────
const FIT = {
  heed: ['Hold “ee”', 'Say “ee”, as in “see”, and hold it for two seconds. Smile a little.'],
  hod: ['Hold “ah”', 'Say “ah”, as when a doctor looks at your throat, and hold it for two seconds.'],
};
function startFit(note = '') {
  fit = {}; held = []; test = null;
  show('fit');
  askFit('heed', note);
}
function askFit(id, note = '') {
  fit.want = id;
  $('fit-step').textContent = `Fitting the map to your voice, ${id === 'heed' ? 1 : 2} of 2`;
  [$('fit-title').textContent, $('fit-help').textContent] = FIT[id];
  $('fit-note').textContent = note;
  $('fit-bar').value = 0;
  $('fit-title').focus();
}
function endFit(frames) {
  if (frames.length < 24) { $('fit-bar').value = 0; $('fit-note').textContent = 'A little longer, please. Hold it steady.'; return; }
  fit[fit.want] = middle(frames);
  if (fit.want === 'heed') return askFit('hod', 'Got it. Now the second one.');
  f0 = median([...fit.heed, ...fit.hod].map(f => f.f0));
  cal = calibrate(fit.heed.map(f => f.x), fit.hod.map(f => f.x), ctx.sampleRate);
  if (!cal?.ok) return startFit('Those two didn’t fit together, so let’s try again. Move closer to the microphone and hold each sound steady.');
  for (const k in tries) delete tries[k];
  $('report').hidden = true;
  show('practice');
  pick(word);
  if (processed) fail('Your browser is still filtering the microphone, so results may be less accurate.');
}

// ───────────── Map ─────────────
const NS = 'http://www.w3.org/2000/svg';
const el = (name, attrs, text) => {
  const e = document.createElementNS(NS, name);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text) e.textContent = text;
  return e;
};
const W = 640, H = 460, F1 = [255, 1050], F2 = [760, 3100];
const kx = W / Math.log(F2[1] / F2[0]), ky = H / Math.log(F1[1] / F1[0]);
const clamp = (v, hi) => Math.min(hi - 8, Math.max(8, v));
// Frequencies are divided by the voice's scale, so the targets never move.
const at = (f, s = cal.scale) => [clamp(W - Math.log(f[1] / s / F2[0]) * kx, W), clamp(Math.log(f[0] / s / F1[0]) * ky, H)];

for (const v of VOWELS) {
  const [cx, cy] = at(v.ref, 1), [t1, t2] = tolerance(v);
  $('map').append(el('ellipse', { class: 'zone', id: 'z-' + v.id, cx, cy, rx: t2 * kx, ry: t1 * ky }));
}
for (const v of VOWELS) { const [x, y] = at(v.ref, 1); $('map').append(el('text', { x, y: y + 5 }, v.word)); }
$('map').append(el('text', { class: 'axis', x: 66, y: 20 }, '← tongue forward'), el('text', { class: 'axis', x: W - 58, y: 20 }, 'tongue back →'), el('text', { class: 'axis', x: W / 2, y: H - 8 }, 'mouth open ↓'));
const marks = $('map').appendChild(el('g', {})), trail = $('map').appendChild(el('polyline', { class: 'trail' }));
const now = $('map').appendChild(el('circle', { class: 'now', r: 9, visibility: 'hidden' }));

let path = [];
function onVoice(x) {
  if (stage === 'fit') { $('fit-bar').value = Math.min(1, held.length / 50); return; }
  const f = formants(x, ctx.sampleRate, cal.ceiling);
  if (f.length < 3) return;
  if (held.length === 1) path = [];
  recent.push(f);
  if (recent.length > 7) recent.shift();
  const [cx, cy] = at([median(recent.map(r => r[0])), median(recent.map(r => r[1]))]);
  path.push([cx, cy]);
  if (path.length > 30) path.shift();
  now.setAttribute('cx', cx); now.setAttribute('cy', cy); now.setAttribute('visibility', 'visible');
  trail.setAttribute('points', path.map(p => p.map(Math.round).join()).join(' '));
}

function drawTries() {
  marks.replaceChildren(...(tries[word.id] ?? []).slice(-8).filter(t => t.f).map(t => {
    const [cx, cy] = at(t.f);
    return el('circle', { class: 'try ' + t.verdict, cx, cy, r: 6 });
  }));
}

// ───────────── Practice ─────────────
const NAMES = { close: '✓ Close', notyet: '✗ Not yet', unsure: '? Couldn’t tell' };

for (const v of VOWELS) {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = v.word; b.dataset.id = v.id;
  b.onclick = () => pick(v);
  $('words').append(b);
}

function pick(v) {
  word = v; recent = []; path = [];
  now.setAttribute('visibility', 'hidden'); trail.setAttribute('points', '');
  for (const b of $('words').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.id === v.id);
  for (const u of VOWELS) $('z-' + u.id).classList.toggle('on', u === v);
  $('mode').textContent = test ? `Testing the app, ${test.done + 1} of ${test.queue.length}` : 'Practice';
  $('word').textContent = `Say “${v.word}”`;
  $('hint').textContent = `The vowel in ${v.words}. Stretch it out: hold the vowel for about a second.`;
  $('verdict').className = 'verdict';
  $('verdict').textContent = 'Listening…';
  $('readout').textContent = '';
  drawTries();
}

function onEnd(frames) {
  if (stage === 'fit') return endFit(frames);
  if (frames.length < 6) return; // a click or a cough
  const m = middle(frames), said = word;
  const r = judge(m.map(f => f.x), ctx.sampleRate, said, cal, median(m.map(f => f.f0)));
  if (test) return record(r);
  (tries[said.id] ??= []).push(r);
  report(r);
  drawTries();
}

function report(r) {
  const b = document.createElement('b');
  b.textContent = NAMES[r.verdict];
  $('verdict').className = 'verdict ' + r.verdict;
  $('verdict').replaceChildren(b, (r.verdict === 'notyet' && r.heard !== word ? `It sounded nearer to “${r.heard.word}”. ` : '') + (r.tip ?? r.why));
  const t = target(word, cal);
  $('readout').textContent = r.f ? `You: ${Math.round(r.f[0])} and ${Math.round(r.f[1])} Hz. Target for your voice: ${Math.round(t[0])} and ${Math.round(t[1])} Hz.` : '';
}

$('listen').onclick = () => {
  const x = synth(target(word, cal), { fs: ctx.sampleRate, f0: Math.min(f0, 280), secs: 0.8, scale: cal.scale });
  const buffer = ctx.createBuffer(1, x.length, ctx.sampleRate);
  buffer.copyToChannel(x, 0);
  const src = new AudioBufferSourceNode(ctx, { buffer });
  src.connect(ctx.destination);
  held = []; muted = performance.now() + 1200; // don't grade our own voice
  src.start();
};
$('refit').onclick = () => startFit();

// ───────────── Testing the app on a real person ─────────────
$('check').onclick = () => {
  if (test) return stopTest();
  const mix = () => VOWELS.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
  test = { queue: [...mix(), ...mix()], done: 0, results: [] };
  held = [];
  $('report').hidden = true;
  testing(true);
  pick(test.queue[0]);
};
function testing(on) {
  $('words').disabled = on; $('refit').disabled = on; $('skip').hidden = !on;
  $('check').textContent = on ? 'Stop the test' : 'Test the app on me';
}
function stopTest() { test = null; testing(false); pick(word); }
$('skip').onclick = () => record({ verdict: 'unsure', why: 'Skipped', skipped: true });

function record(r) {
  test.results.push({ id: word.id, ...r });
  if (++test.done < test.queue.length) { muted = performance.now() + 400; return pick(test.queue[test.done]); }
  const results = test.results;
  stopTest();
  const count = k => results.filter(q => q.verdict === k).length;
  $('summary').textContent = `Out of ${results.length} tries: ${count('close')} close, ${count('notyet')} not yet, ${count('unsure')} couldn’t tell. If you’re a native speaker of American English, every “not yet” is probably the app’s mistake. A difference under about 10% between tries means it measures you consistently.`;
  $('rows').replaceChildren(...VOWELS.map(v => {
    const two = results.filter(q => q.id === v.id), tr = document.createElement('tr');
    const th = document.createElement('th'); th.scope = 'row'; th.textContent = v.word; tr.append(th);
    for (const q of two) {
      const td = document.createElement('td'); td.className = q.verdict;
      td.textContent = q.skipped ? 'Skipped' : NAMES[q.verdict] + (q.heard && q.heard !== v ? ` (nearer “${q.heard.word}”)` : '');
      tr.append(td);
    }
    const td = document.createElement('td');
    td.textContent = two.every(q => q.f) ? `${Math.round(100 * Math.max(...[0, 1].map(i => Math.abs(Math.log(two[0].f[i] / two[1].f[i])))))}%` : '–';
    tr.append(td);
    return tr;
  }));
  $('report').hidden = false;
  $('report').querySelector('h2').focus();
  $('copy').onclick = async () => {
    const data = { browser: navigator.userAgent, sampleRate: ctx.sampleRate, processed, pitch: Math.round(f0), band: cal.ceiling, scale: +cal.scale.toFixed(3), misfit: +cal.misfit.toFixed(3),
      tries: results.map(q => ({ word: q.id, verdict: q.verdict, nearest: q.heard?.id, hz: q.f?.map(Math.round) })) };
    try { await navigator.clipboard.writeText(JSON.stringify(data, null, 1)); $('copied').textContent = 'Copied.'; }
    catch { $('copied').textContent = 'Your browser blocked copying.'; }
  };
}

// ───────────── Demo voice ─────────────
if (demo) {
  $('go').textContent = 'Start with the demo voice';
  for (const v of VOWELS) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = v.word;
    b.onclick = () => {
      const x = synth(v.men, { fs: ctx.sampleRate, f0: 115, secs: 1.2, noise: 0.01 });
      const buffer = ctx.createBuffer(1, x.length, ctx.sampleRate);
      buffer.copyToChannel(x, 0);
      const src = new AudioBufferSourceNode(ctx, { buffer });
      src.connect(analyser); // measured, never heard
      src.start();
    };
    $('demo-words').append(b);
  }
}
