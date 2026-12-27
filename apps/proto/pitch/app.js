import { TONICS, KINDS, SIZES, STRINGS, tonicName, scale, openStrings, parse, nearest, place, millimetres } from './music.js';
import { Follower, summarise, verdict } from './follow.js';
import { Staff, Lane, Board } from './draw.js';
import { Ear } from './sound.js';

const $ = id => document.getElementById(id);
const form = $('start'), f = form.elements;
const staff = new Staff($('staff')), lane = new Lane($('lane')), board = new Board($('board'));
let ear, timer, run, lock;

// ───────── Settings ─────────
const option = (value, text = value) => new Option(text, value);
f.kind.append(...Object.entries(KINDS).map(([k, v]) => option(k, v.label)));
f.a4.append(...[438, 439, 440, 441, 442, 443, 444, 445].map(a => option(a, `A = ${a} Hz`)));
f.size.append(...Object.keys(SIZES).map(s => option(s, s === '4/4' ? 'Full size' : s)));
f.tonic.append(...TONICS.map(t => option(t)));
Object.assign(f.tolerance, { value: '15' }); f.a4.value = '440'; f.tonic.value = 'G';
try {
  const saved = JSON.parse(localStorage.getItem('pitch:settings')) ?? {};
  for (const k in saved) if (f[k]) { const was = f[k].value; f[k].value = saved[k]; if (f[k].value !== saved[k]) f[k].value = was; }
} catch {}

function settle() {
  const mode = f.mode.value;
  for (const e of form.querySelectorAll('[data-for]')) e.hidden = !e.dataset.for.split(' ').includes(mode);
  for (const o of f.tonic.options) o.text = tonicName(o.value, f.kind.value);
  document.querySelector('meta[name="color-scheme"]').content = f.scheme.value;
  try { localStorage.setItem('pitch:settings', JSON.stringify(Object.fromEntries(new FormData(form)))); } catch {}
}
form.addEventListener('input', () => { $('own-error').textContent = ''; settle(); });
settle();

// ───────── Starting and stopping ─────────
form.addEventListener('submit', async e => {
  e.preventDefault();
  $('error').textContent = '';
  const mode = f.mode.value, demo = e.submitter === $('demo');
  let notes = [], title = 'Play anything';
  if (mode === 'scale') { notes = scale(f.tonic.value, f.kind.value, +f.octaves.value); title = `${tonicName(f.tonic.value, f.kind.value)} ${KINDS[f.kind.value].label.toLowerCase()}`; }
  if (mode === 'tune') { notes = openStrings(); title = 'Tune your strings'; }
  if (mode === 'own') {
    const p = parse(f.own.value);
    if (p.bad.length || !p.notes.length) {
      $('own-error').textContent = p.bad.length ? `These aren’t notes on a violin: ${p.bad.join(', ')}. Try something like D4 or F#.` : 'Type at least one note.';
      f.own.focus();
      return;
    }
    notes = p.notes; title = 'Your notes';
  }
  $('listen').disabled = $('demo').disabled = true;
  ear = new Ear(+f.a4.value);
  try { await ear.open(demo); } catch (err) {
    $('error').textContent = err.name === 'NotAllowedError' ? 'The microphone is blocked. Allow it for this site in your browser’s settings, then try again.'
      : err.name === 'NotFoundError' ? 'No microphone was found. Connect one and try again.'
      : err.message === 'insecure' ? 'Browsers only allow the microphone on a secure (https) page.'
      : 'The microphone couldn’t be started. Another app may be using it.';
    return;
  } finally { $('listen').disabled = $('demo').disabled = false; }
  ear.onlost = () => { $('warning').textContent = 'The microphone was disconnected. Go back and start again.'; };
  form.hidden = true; $('play').hidden = false; $('back').hidden = false;
  begin({ notes, title, demo, free: mode === 'free', tune: mode === 'tune', wait: mode === 'tune' || (mode !== 'free' && !!f.wait.value) });
  timer = setInterval(tick, 20);
  requestAnimationFrame(paint);
  try { lock = await navigator.wakeLock?.request('screen'); } catch {}
});

$('back').onclick = () => {
  clearInterval(timer); timer = null;
  ear.close(); lock?.release(); lock = null;
  $('play').hidden = $('back').hidden = true; form.hidden = false;
  $('listen').focus();
};
// The phone lets go of the screen lock when the page is hidden.
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState === 'visible' && timer) try { await ear.ctx.resume(); lock = await navigator.wakeLock?.request('screen'); } catch {}
});

function begin(plan) {
  run = { ...plan, tolerance: +f.tolerance.value, length: SIZES[f.size.value], heard: ear.now, shown: null, told: 0, log: [], recent: [] };
  run.follower = plan.free ? null : new Follower(plan.notes, run);
  $('play-title').textContent = plan.title;
  $('summary').hidden = true; $('live').hidden = $('controls').hidden = false;
  $('previous').hidden = $('skip').hidden = plan.free;
  $('hear').hidden = plan.free || plan.demo;
  $('hold').hidden = !plan.wait;
  $('warning').textContent = '';
  lane.clear(); lane.colours = null;
  // In free play the board has room for an octave on each string.
  board.setup(plan.free ? [{ midi: 88, step: 44 }] : plan.notes);
  if (plan.free) board.notes = [];
  if (plan.demo) ear.perform(plan.free ? parse('A4 B C# D E F# E D C# B A').notes : plan.notes, plan.wait);
  aim(plan.free ? null : plan.notes[0]);
  redraw();
  $('play-title').focus();
}
function redraw() {
  if (run.free) staff.draw(run.log.map(l => l.note), run.log.map(l => l.result), run.log.length ? run.log.length - 1 : null, run.tolerance);
  else staff.draw(run.notes, run.follower.results, run.follower.done ? null : run.follower.index, run.tolerance);
}

// Shows which note to play.
function aim(n) {
  run.shown = n;
  board.target(n);
  $('note').textContent = n?.name ?? '–';
  if (n) $('note').append(Object.assign(document.createElement('sub'), { textContent: n.octave }));
  const p = n && place(n);
  $('where').textContent = !n ? '' : p.finger === 0 ? `Open ${STRINGS[p.string].name} string`
    : p.finger ? `${STRINGS[p.string].name} string, ${['', '1st', '2nd', '3rd', '4th'][p.finger]} finger` : `High on the ${STRINGS[p.string].name} string`;
  if (n) lane.mark(ear.now, n.name);
}

// ───────── Listening ─────────
function tick() {
  if (!run || run.follower?.done) return;
  const t = ear.now, midi = ear.hear();
  if (midi != null) run.heard = t;
  const quiet = !run.demo && t - run.heard > 6;
  $('warning').textContent = quiet && t > ear.deafUntil ? 'I can’t hear a clear note. Move closer to the microphone, and check that it’s the right one.' : $('warning').textContent.startsWith('I can’t') ? '' : $('warning').textContent;
  run.free ? listenFree(t, midi) : listenAlong(t, midi);
}

function listenAlong(t, midi) {
  const { follower } = run, before = follower.index;
  const heard = follower.feed(t, midi);
  if (run.wait) $('hold').value = follower.done ? 1 : follower.held;
  if (follower.index !== before || follower.done) {
    redraw();
    if (follower.done) return finish();
    aim(follower.target);
  }
  // The frames that ended the last note may already belong to this one.
  if (heard.state === 'playing' && follower.index === before) tell(t, heard.cents);
  else if (heard.state === 'wrong') tellWrong(t, midi);
  else if (heard.state === 'silent') tellSilence(t);
}

// Free play: the nearest note is the target, and it only changes once the pitch has clearly moved.
function listenFree(t, midi) {
  if (midi == null) { if (run.gap ??= t, t - run.gap > 0.08) { run.current = null; run.moving = 0; } return tellSilence(t); }
  run.gap = null;
  if (!run.current || Math.abs(midi - run.current.midi) > 0.6) {
    if (++run.moving < 4 && run.moving) return;
    const n = nearest(midi);
    if (n.midi < 55 || n.midi > 100) return;
    run.moving = 0;
    run.current = n;
    run.scorer = new Follower([n], { tolerance: run.tolerance });
    if (run.shown?.midi !== n.midi) aim(n); else lane.mark(t, n.name);
    run.pending = { note: n, result: null };
  } else run.moving = 0;
  run.scorer.feed(t, midi);
  if (run.scorer.length > 0.15) {
    if (run.pending) { run.log.push(run.pending); if (run.log.length > 60) run.log.shift(); run.pending = null; run.fresh = 0; }
    run.log.at(-1).result = run.scorer.score();
    if (t - (run.fresh ?? 0) > 0.25) { run.fresh = t; redraw(); }
  }
  tell(t, (midi - run.current.midi) * 100);
}

// ───────── Telling the player ─────────
function words(state, main, advice) { $('live').dataset.state = state; $('verdict').textContent = main; $('advice').textContent = advice; }

function tell(t, cents) {
  const state = verdict(cents, run.tolerance);
  lane.add(t, cents, state);
  // The words follow a slower average, so vibrato doesn't make them flicker.
  run.recent.push([t, cents]);
  while (run.recent[0][0] < t - 0.25) run.recent.shift();
  board.you(cents);
  if (t - run.told < 0.12) return;
  run.told = t;
  const c = run.recent.reduce((s, r) => s + r[1], 0) / run.recent.length, v = verdict(c, run.tolerance), size = Math.round(Math.abs(c));
  if (v === 'in') return words('in', 'In tune', size < 4 ? 'Right in the middle.' : `${size} cents ${c < 0 ? 'below' : 'above'} the centre.`);
  const p = place(run.shown), mm = Math.abs(millimetres(p.semis, c, run.length));
  const far = mm < 0.75 ? 'a hair' : `about ${Math.round(mm)} mm`;
  const advice = run.tune ? (c < 0 ? 'Tighten the string a little.' : 'Loosen the string a little.')
    : p.semis === 0 ? 'If this is the open string, it needs tuning. With 4th finger, move ' + (c < 0 ? 'toward the bridge.' : 'back toward the scroll.')
    : c < 0 ? `Move your finger ${far} toward the bridge.` : `Move your finger ${far} back toward the scroll.`;
  words(v, `${size} cents ${v}`, advice);
}
function tellWrong(t, midi) {
  board.you(null);
  if (t - run.told < 0.12) return;
  run.told = t; run.recent = [];
  const n = nearest(midi);
  words('silent', `That’s ${n.name}${n.octave}`, `Looking for ${run.shown.name}${run.shown.octave}, which is ${n.midi < run.shown.midi ? 'higher' : 'lower'}.`);
}
function tellSilence(t) {
  board.you(null);
  if (run.recent.length && t - run.recent.at(-1)[0] < 1.2) return; // leave the last words up for a moment
  run.recent = [];
  words('silent', run.free ? 'Play a note' : `Play ${run.shown.name}`, '');
}
function paint() {
  if (!timer) return;
  if (!$('live').hidden) lane.draw(ear.now, run.tolerance);
  requestAnimationFrame(paint);
}
new ResizeObserver(() => { if (timer && run) redraw(); }).observe($('staff'));

// ───────── Buttons and the summary ─────────
$('hear').onclick = () => ear.sing(run.shown.midi);
const step = by => {
  run.follower.move(by);
  redraw();
  run.follower.done ? finish() : aim(run.follower.target);
};
$('skip').onclick = () => step(1);
$('previous').onclick = () => { run.follower.results[Math.max(0, run.follower.index - 1)] = null; step(-1); };
const restart = () => { ear.hush(); begin({ ...run }); };
$('restart').onclick = restart;
$('again').onclick = restart;
$('drill').onclick = () => {
  // Each troublesome note twice, coming from the note before it, as that's the move that goes wrong.
  const notes = run.trouble.slice(0, 4).flatMap(t => {
    const i = t.at[0], from = run.notes[i - 1] ?? run.notes[i + 1];
    return from ? [from, t.note, from, t.note] : [t.note];
  });
  begin({ ...run, notes, title: 'Your trickiest notes', wait: true });
};

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
function finish() {
  $('live').hidden = $('controls').hidden = true;
  $('summary').hidden = false;
  const s = summarise(run.notes, run.follower.results, run.tolerance);
  run.trouble = s?.trouble ?? [];
  $('trouble').replaceChildren(...run.trouble.slice(0, 5).map(t => {
    const li = document.createElement('li'), b = document.createElement('b'), span = document.createElement('span');
    b.textContent = t.note.name + t.note.octave;
    const p = place(t.note), mm = Math.abs(millimetres(p.semis, t.cents, run.length)), same = Math.abs(t.cents) > run.tolerance;
    span.className = same ? (t.cents < 0 ? 'flat' : 'sharp') : '';
    span.textContent = same ? `${Math.round(Math.abs(t.cents))} cents ${t.cents < 0 ? 'flat' : 'sharp'}${t.times > 1 ? ' on average' : ''}${p.semis ? `, ${mm < 0.75 ? 'under 1' : `about ${Math.round(mm)}`} mm too ${t.cents < 0 ? 'near the scroll' : 'near the bridge'}` : ''}`
      : `off by ${Math.round(t.miss)} cents, sometimes flat and sometimes sharp`;
    li.append(b, ' ', span);
    return li;
  }));
  $('drill').hidden = run.tune || !run.trouble.length;
  $('summary-title').textContent = !s ? 'No notes played' : run.tune ? (s.played === run.notes.length ? 'Your violin is in tune' : 'Tuning finished') : `${s.inTune} of ${plural(s.played, 'note', 'notes')} in tune`;
  $('summary-text').textContent = !s ? 'Every note was skipped.' : run.tune ? 'Tuning one string can shift the others, so it’s worth a second round.'
    : `On average you were ${plural(Math.round(s.average), 'cent', 'cents')} away.` + (Math.abs(s.lean) > 6 ? ` You tend to play ${s.lean < 0 ? 'flat' : 'sharp'}.` : '') + (run.trouble.length ? ' These need the most work:' : '');
  $('summary-title').focus();
}
