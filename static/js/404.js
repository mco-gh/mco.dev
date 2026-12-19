/* The 404 page's room. Every object is a real button laid over the picture, with a joke and a
   link to something on the site. Sounds are made here with Web Audio, and only after a click. */
(function () {
  var root = document.documentElement;
  var scene = document.getElementById('lost-scene');
  var spots = document.getElementById('lost-spots');
  var note = document.getElementById('lost-note');
  var count = document.getElementById('lost-count');
  var soundBtn = document.getElementById('lost-sound');
  if (!scene || !spots) return;
  root.classList.add('lost-ready');

  // ---- What they were looking for (always inserted as text, never as HTML) ----
  var path = location.pathname;
  try { path = decodeURIComponent(path); } catch (e) { /* leave it encoded */ }
  var shortPath = path.length > 60 ? path.slice(0, 57) + '…' : path;
  if (path !== '/404.html' && path !== '/404') {
    var p = document.getElementById('lost-path');
    p.textContent = shortPath;
    p.className = 'is-path';
  } else shortPath = '/your-page';

  // ---- Sound ----
  var ctx = null, soundOn = true, amp = false, record = null;
  function audio() {
    if (!soundOn) return null;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function buffer(seconds, fill) {
    var b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
    fill(b.getChannelData(0), ctx.sampleRate);
    return b;
  }
  function playBuffer(b, when, vol, out) {
    var s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = b; g.gain.value = vol;
    s.connect(g); g.connect(out || ctx.destination); s.start(when);
    return s;
  }
  // A plucked string (Karplus-Strong)
  function string(freq, seconds) {
    return buffer(seconds, function (d, rate) {
      var n = Math.round(rate / freq), i;
      for (i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      for (i = n; i < d.length; i++) d[i] = 0.4985 * (d[i - n] + d[i - n + 1]);
      for (i = 0; i < 400; i++) d[d.length - 1 - i] *= i / 400;
    });
  }
  function hz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }
  function strum(notes) {
    if (!audio()) return;
    var out = ctx.createGain(); out.gain.value = 0.35;
    if (amp) {
      var ws = ctx.createWaveShaper(), curve = new Float32Array(1024), lp = ctx.createBiquadFilter();
      for (var i = 0; i < 1024; i++) curve[i] = Math.tanh((i / 512 - 1) * 14);
      ws.curve = curve; lp.type = 'lowpass'; lp.frequency.value = 3200;
      out.gain.value = 0.8;
      var after = ctx.createGain(); after.gain.value = 0.14;
      out.connect(ws); ws.connect(lp); lp.connect(after); after.connect(ctx.destination);
    } else out.connect(ctx.destination);
    notes.forEach(function (m, i) { playBuffer(string(hz(m), 2.6), ctx.currentTime + 0.02 + i * 0.035, 0.45, out); });
  }
  function knock(freq, vol) {
    if (!audio()) return;
    playBuffer(buffer(0.12, function (d, rate) {
      for (var i = 0; i < d.length; i++) {
        var t = i / rate;
        d[i] = (Math.sin(6.283 * freq * t) + (Math.random() - 0.5) * 0.6) * Math.exp(-t * 55);
      }
    }), ctx.currentTime, vol || 0.4);
  }
  function tone(type, freq, at, len, vol, out) {
    var o = ctx.createOscillator(), g = ctx.createGain(), t = at;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.05);
  }
  // A little tune on a scratched record: it always skips in the same place.
  function startRecord() {
    if (!audio()) return;
    var out = ctx.createGain(); out.gain.value = 0.5; out.connect(ctx.destination);
    var crackle = ctx.createBufferSource();
    crackle.buffer = buffer(2, function (d) {
      for (var i = 0; i < d.length; i++) d[i] = (Math.random() - 0.5) * 0.02 + (Math.random() < 0.0004 ? Math.random() - 0.5 : 0);
    });
    crackle.loop = true; crackle.connect(out); crackle.start();
    var beat = 0.2, tune = [69, 72, 76, 79, 77, 76, 72, 74, 76, 0, 72, 69, 67, 69], bass = [45, 0, 0, 0, 41, 0, 0, 0, 48, 0, 0, 0, 43, 0];
    var steps = tune.length + 9; // the last three notes repeat three times: the skip
    function side() {
      var t0 = ctx.currentTime + 0.1;
      for (var i = 0; i < steps; i++) {
        var skip = i >= tune.length, k = skip ? tune.length - 3 + (i - tune.length) % 3 : i, t = t0 + i * beat;
        if (tune[k]) tone('triangle', hz(tune[k]), t, 0.35, 0.22, out);
        if (bass[k]) tone('sine', hz(bass[k]), t, 0.7, 0.4, out);
        if (skip && (i - tune.length) % 3 === 0) playBuffer(buffer(0.03, function (d) { for (var j = 0; j < d.length; j++) d[j] = Math.random() - 0.5; }), t, 0.35, out);
      }
    }
    side();
    record = { out: out, crackle: crackle, timer: setInterval(side, steps * beat * 1000) };
  }
  function stopRecord() {
    if (!record) return;
    clearInterval(record.timer); record.crackle.stop(); record.out.disconnect(); record = null;
  }

  // ---- The objects ----
  function cycle(list) { var i = -1; return function () { i = (i + 1) % list.length; return list[i]; }; }
  function flag(name, ms) {
    scene.classList.remove(name); void scene.offsetWidth; scene.classList.add(name);
    setTimeout(function () { scene.classList.remove(name); }, ms);
  }
  var chord = cycle([
    ['E minor. Sad, but it fits the occasion.', [40, 47, 52, 55, 59, 64]],
    ['G major. Things are looking up.', [43, 47, 50, 55, 59, 67]],
    ['D major. Still no page, but a nice ring to it.', [50, 57, 62, 66]],
    ['C major. That’s nearly a whole song about a missing page.', [48, 52, 55, 60, 64]]
  ]);
  var book = cycle(['The Page Not Taken', 'Gone with the Link', 'A Farewell to URLs', 'Great Redirections', 'The Old Man and the 404', 'Where the Wild Links Are']);
  var opening = cycle([
    'Your page was captured en passant.',
    'White to play and find the page in 404 moves.',
    'The page has castled. It’s hiding in the corner somewhere.'
  ]);

  // id, name, [left, top, width, height] in picture pixels, toggle?, action -> [text, link text, link]
  var things = [
    ['plants', 'Plants', [300, 310, 190, 150], false, function () {
      return ['Nothing in the ferns. They’d like some water, though.', 'Wander into something random', '/categories/random/'];
    }],
    ['guitar', 'Guitar', [200, 180, 170, 487], false, function () {
      var c = chord(); strum(c[1]); flag('is-strummed', 300);
      return [(amp ? 'LOUDER: ' : '') + c[0], 'Learn the fretboard with Frets', '/frets/'];
    }],
    ['amp', 'Guitar amp', [0, 570, 165, 97], true, function (on) {
      amp = on; knock(90, 0.5);
      return [on ? 'This one goes to 11. Now try the guitar.' : 'Back to 3. The neighbours say thanks.', 'Make some noise with Drum', '/drum/'];
    }],
    ['turntable', 'Record player', [400, 445, 235, 100], true, function (on) {
      scene.classList.toggle('is-playing', on);
      if (on) startRecord(); else stopRecord();
      return [on ? 'Now playing: “Page Not Found”, side 4, track 04. Sorry, it skips.' : 'You lifted the needle. Probably for the best.', 'Play a better record on Turntable', '/turntable/'];
    }],
    ['records', 'Records', [600, 340, 145, 100], false, function () {
      knock(220, 0.25);
      return ['I looked under M for Missing, then L for Lost. Only Led Zeppelin.', 'See what I’ve been watching and hearing', '/categories/media/'];
    }],
    ['books', 'Books', [835, 345, 330, 140], false, function () {
      knock(140, 0.35);
      return ['You pull out “' + book() + '”. Your page has been torn out.', 'Scan your own shelves with Bookshelf', '/bookshelf/'];
    }],
    ['chess', 'Chessboard', [670, 490, 385, 135], false, function () {
      knock(420, 0.45);
      return [opening(), 'Play a game of Chess', '/chess/'];
    }],
    ['notebook', 'Notebook', [1060, 578, 250, 78], false, function () {
      return ['Roses are red, your link is dead. I’ve lost that page, read poems instead.', 'Read some poems', '/categories/poems/'];
    }],
    ['computer', 'Computer', [1285, 315, 385, 185], false, function () {
      type(); scene.classList.add('is-typing');
      return ['The computer looked everywhere too. It blames the human who wrote the link.', 'Try things I’ve built that do work', '/apps/'];
    }],
    ['chalkboard', 'Chalkboard', [1440, 15, 540, 270], false, function () {
      return ['404 = 2 × 2 × 101. The proof that your page exists is left as an exercise for the reader.', 'Solve a puzzle that has an answer', '/categories/puzzles/'];
    }],
    ['lamp', 'Desk lamp', [1745, 318, 205, 225], true, function (on) {
      scene.classList.toggle('is-dark', on); knock(900, 0.2);
      return [on ? 'Lights out. The page is still missing, but the mood is better.' : 'Lights on. Nope, still not here.', 'Look through the archives', '/archives/'];
    }],
    ['coffee', 'Coffee', [1740, 565, 125, 85], false, function () {
      flag('is-steaming', 4400);
      return ['Still hot. Whoever took your page can’t have gone far.', 'Read my newsletter over a cup', 'https://buttondown.com/mco/'];
    }]
  ];

  // ---- The computer types out its search ----
  var typing = 0;
  function type() {
    var el = document.getElementById('lost-terminal-text'), run = ++typing;
    var name = shortPath.length > 16 ? shortPath.slice(0, 15) + '…' : shortPath;
    var lines = ['$ find ' + name, 'desk: no', 'bookshelf: no', 'behind the fern: no', '$ sudo find it', 'nice try'];
    el.textContent = '';
    function line(i) {
      if (run !== typing || i >= lines.length) return;
      var t = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
      t.setAttribute('x', 0); t.setAttribute('dy', i ? 24 : 0);
      t.textContent = lines[i]; el.appendChild(t);
      setTimeout(function () { line(i + 1); }, 450);
    }
    line(0);
  }

  // ---- Put it together ----
  var seen = {}, found = 0;
  function say(text, linkText, href) {
    var a = document.createElement('p'), b = document.createElement('p'), link = document.createElement('a');
    a.textContent = text; link.textContent = linkText; link.href = href; b.appendChild(link);
    note.textContent = ''; note.appendChild(a); note.appendChild(b);
  }
  function tally() { count.textContent = 'You’ve touched ' + found + ' of ' + things.length + ' things in the room.'; }
  things.forEach(function (th) {
    var b = document.createElement('button'), r = th[2], on = false;
    b.type = 'button'; b.className = 'spot-' + th[0]; b.title = th[1]; b.setAttribute('aria-label', th[0] === 'lamp' ? 'Lights out' : th[1]);
    if (th[3]) b.setAttribute('aria-pressed', 'false');
    b.style.left = r[0] / 20 + '%'; b.style.width = r[2] / 20 + '%';
    b.style.top = r[1] / 6.67 + '%'; b.style.height = r[3] / 6.67 + '%';
    b.addEventListener('click', function () {
      if (th[3]) { on = !on; b.setAttribute('aria-pressed', String(on)); }
      var said = th[4](on);
      if (!seen[th[0]]) { seen[th[0]] = true; found++; b.classList.add('seen'); tally(); }
      if (found === things.length && !seen.all) {
        seen.all = true;
        scene.classList.add('lost-found');
        document.getElementById('lost-big').textContent = 'FOUND';
        document.getElementById('lost-small').textContent = 'EVERYTHING EXCEPT YOUR PAGE';
        if (!record) strum([40, 47, 52, 56, 59, 64]);
        said = ['You found everything in the room except the page you came for. That deserves a prize: a whole page of apps to play with.', 'Claim your prize', '/apps/'];
      }
      say.apply(null, said);
    });
    spots.appendChild(b);
  });
  tally();

  soundBtn.addEventListener('click', function () {
    soundOn = !soundOn;
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    if (!soundOn) stopRecord();
    else if (scene.classList.contains('is-playing')) startRecord();
  });

  // On phones the room is wider than the screen: start with the sign in the middle.
  if (scene.scrollWidth > scene.clientWidth) scene.scrollLeft = scene.scrollWidth * 0.5025 - scene.clientWidth / 2;
})();
