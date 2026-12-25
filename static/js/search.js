// The search box on the home page and the 404 page (themes/tranquilpeak/layouts/partials/site-search.html).
// It looks through /search.json (layouts/index.search.json) in the reader's browser. The search is kept
// after the # in the address, which browsers don't send, so results can be shared but stay private.
(function () {
  var form = document.getElementById('site-search'), input = document.getElementById('site-q');
  var status = document.getElementById('site-status'), list = document.getElementById('site-results');

  // The 404 page has only the box: show the results on the home page.
  if (!list) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      location.href = '/#q=' + encodeURIComponent(input.value.trim());
    });
    return;
  }

  var posts = document.querySelector('.postShorten-group'), PAGE = 20, index, timer, limit = PAGE;

  // Lower case, without accents or apostrophes, with every other sign as a space. The space at the
  // start lets " art" find words that begin with "art" but not "start".
  function plain(s) {
    return ' ' + s.normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  }
  function count(text, word) {
    for (var n = 0, i = text.indexOf(word); i >= 0 && n < 5; i = text.indexOf(word, i + word.length)) n++;
    return n;
  }

  function load() {
    index = index || fetch('/search.json').then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (items) {
      items.forEach(function (p) { p.title = plain(p.t); p.tags = plain(p.k + ' ' + p.g.join(' ')); p.text = plain(p.x); });
      return items;
    }).catch(function (e) { index = null; throw e; });
    return index;
  }

  // Every word must be somewhere in the post. Titles count most, then tags, then the text.
  function find(items, words, phrase) {
    return items.map(function (p) {
      var score = 0;
      for (var i = 0; i < words.length; i++) {
        var w = words[i], s = 0;
        if ((p.title + ' ').includes(w + ' ')) s += 30; else if (p.title.includes(w)) s += 20;
        if (p.tags.includes(w)) s += 8;
        s += count(p.text, w);
        if (!s) return null;
        score += s;
      }
      if (words.length > 1) score += p.title.includes(phrase) ? 40 : p.text.includes(phrase) ? 10 : 0;
      return { p: p, score: score };
    }).filter(Boolean).sort(function (a, b) {
      return b.score - a.score || (b.p.d > a.p.d ? 1 : b.p.d < a.p.d ? -1 : 0);
    }).map(function (r) { return r.p; });
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  // Finds the words in the original text, so "dont" also marks "Don't".
  function finder(words) {
    return new RegExp('(^|[^\\p{L}\\p{N}])(' + words.map(function (w) { return Array.from(w.trim()).join("['’]?"); }).join('|') + ')', 'giu');
  }
  function mark(parent, text, re) {
    var last = 0;
    Array.from(text.matchAll(re)).forEach(function (m) {
      var at = m.index + m[1].length;
      parent.append(text.slice(last, at), el('mark', '', m[2]));
      last = at + m[2].length;
    });
    parent.append(text.slice(last));
    return parent;
  }
  // About 200 letters around the first match, cut between words.
  function snippet(text, re) {
    re.lastIndex = 0;
    var m = re.exec(text), from = m ? Math.max(0, m.index - 70) : 0, to = Math.min(text.length, from + 200);
    re.lastIndex = 0;
    if (from) from = text.indexOf(' ', from) + 1;
    if (to < text.length) to = Math.max(text.lastIndexOf(' ', to), m ? m.index + m[0].length : 0);
    return (from ? '… ' : '') + text.slice(from, to) + (to < text.length ? ' …' : '');
  }
  function row(p, re) {
    var li = el('li'), a = mark(el('a', 'site-title'), p.t, re), meta = p.k;
    a.href = p.u;
    if (p.d) meta = new Date(p.d + 'T00:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' }) + ' in ' + p.k;
    li.append(a, el('p', 'site-meta', meta));
    if (p.x) li.append(mark(el('p', 'site-text'), snippet(p.x, re), re));
    return li;
  }

  function show(on) { list.hidden = !on; if (posts) posts.hidden = on; }
  function search() {
    var q = input.value.trim(), words = Array.from(new Set(plain(q).split(' ').filter(Boolean))).map(function (w) { return ' ' + w; });
    history.replaceState(null, '', location.pathname + (q ? '#q=' + encodeURIComponent(q) : ''));
    if (plain(q).length < 3) { status.textContent = q ? 'Type at least two letters or numbers.' : ''; list.replaceChildren(); show(false); return; }
    load().then(function (items) {
      if (q !== input.value.trim()) return;   // a newer search is on its way
      var found = find(items, words, plain(q)), re = finder(words);
      list.replaceChildren.apply(list, found.slice(0, limit).map(function (p) { return row(p, re); }));
      if (found.length > limit) {
        var li = el('li', 'site-more'), more = el('button', '', 'Show ' + (found.length - limit) + ' more');
        more.type = 'button';
        more.addEventListener('click', function () {
          var next = limit;
          limit = Infinity;
          search();
          load().then(function () { list.children[next].querySelector('a').focus(); });
        });
        li.append(more);
        list.append(li);
      }
      status.textContent = found.length ? found.length + (found.length === 1 ? ' result' : ' results') + ' for “' + q + '”' :
        'Nothing found for “' + q + '”. Try fewer or shorter words.';
      show(true);
    }).catch(function () {
      status.textContent = 'The search didn’t load. Check your connection and try again, or browse the Archives.';
    });
  }

  function start() {
    var m = /^#q=(.*)/.exec(location.hash);
    if (m) { try { input.value = decodeURIComponent(m[1]); } catch (e) { input.value = m[1]; } }
    else input.value = new URLSearchParams(location.search).get('q') || '';
    limit = PAGE;
    search();
  }
  input.addEventListener('focus', function () { load().catch(function () {}); }, { once: true });
  input.addEventListener('input', function () { limit = PAGE; clearTimeout(timer); timer = setTimeout(search, 250); });
  form.addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(timer); search(); });
  addEventListener('hashchange', start);
  if (/^#q=/.test(location.hash) || /[?&]q=/.test(location.search)) start();
})();
