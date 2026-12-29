// The My Memex page (layouts/_default/library.html): gets the articles from /api/library, lists them, and
// narrows the list by words and tags. The choices are kept in the address, so a search can be shared and the
// Back button works. Titles, notes and addresses come from other websites, so they only ever go in as text.
(function () {
  function $(id) { return document.getElementById(id); }
  function make(name, props) {
    var e = Object.assign(document.createElement(name), props);
    e.append.apply(e, Array.prototype.slice.call(arguments, 2));
    return e;
  }
  function tagButton(tag) { var b = make('button', { type: 'button' }, tag); b.dataset.tag = tag; return b; }
  function isWeb(url) { return /^https?:\/\//i.test(url || ''); }
  // Lower case and without accents, so "cafe" finds "Café".
  function plain(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }

  var input = $('lib-q'), cloud = $('lib-tags'), more = $('lib-more'), status = $('lib-status'), clear = $('lib-clear');
  var items = [], chips = [], picked = [], all = false, rare = 0;

  function card(a) {
    var text = make('div', { className: 'lib-text' },
      make('h2', {}, make('a', { href: a.url, target: '_blank', rel: 'noopener' }, a.title || a.url)));
    var day = new Date(a.addedAt), meta = make('p', { className: 'lib-meta' });
    if (a.site) meta.append(make('span', {}, a.site));
    if (!isNaN(day)) meta.append(make('time', { dateTime: a.addedAt }, day.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })));
    text.append(meta);
    if (a.description || a.excerpt) text.append(make('p', { className: 'lib-summary' }, a.description || a.excerpt));
    if (a.note) text.append(make('p', { className: 'lib-note' }, make('b', {}, 'My note:'), ' ' + a.note));
    if (a.tags.length) text.append(make.apply(null, ['p', { className: 'lib-tags' }].concat(a.tags.map(tagButton))));
    var el = make('article', { className: 'lib-item' }, text);
    if (isWeb(a.image)) {
      var img = make('img', { alt: '', width: 160, height: 106, loading: 'lazy', referrerPolicy: 'no-referrer' });
      img.addEventListener('error', function () { img.remove(); });   // it's on the article's own site, and may be gone
      img.src = a.image;
      el.append(img);
    }
    return el;
  }

  function show() {
    var words = plain(input.value).split(/\s+/).filter(Boolean), found = 0;
    items.forEach(function (i) {
      var on = words.every(function (w) { return i.text.includes(w); }) && picked.every(function (t) { return i.tags.includes(t); });
      i.el.hidden = !on;
      if (on) found++;
    });
    chips.forEach(function (c) {
      var on = picked.includes(c.tag);
      c.el.setAttribute('aria-pressed', String(on));
      c.el.classList.toggle('rare', c.count === 1 && !on);   // a chosen tag stays in view
    });
    cloud.classList.toggle('all', all);
    more.textContent = all ? 'Show fewer tags' : 'Show ' + rare + ' more tags';
    more.setAttribute('aria-expanded', String(all));
    more.parentNode.hidden = !rare;
    var narrowed = words.length > 0 || picked.length > 0;
    status.textContent = !found ? 'Nothing matches. Try fewer words or tags.' : narrowed ? found + ' of ' + items.length : items.length + ' saved';
    clear.hidden = !narrowed;
  }
  function save(push) {
    var q = new URLSearchParams();
    if (input.value.trim()) q.set('q', input.value.trim());
    picked.forEach(function (t) { q.append('tag', t); });
    q = q.toString();
    history[push ? 'pushState' : 'replaceState'](null, '', location.pathname + (q ? '?' + q : ''));
  }
  function load() {
    var q = new URLSearchParams(location.search);
    input.value = q.get('q') || '';
    picked = q.getAll('tag').filter(function (t) { return chips.some(function (c) { return c.tag === t; }); });
    show();
  }

  function start(articles) {
    var counts = new Map();
    items = articles.filter(function (a) { return isWeb(a.url); }).map(function (a) {
      a.tags = a.tags || [];
      a.tags.forEach(function (t) { counts.set(t, (counts.get(t) || 0) + 1); });
      return { el: card(a), tags: a.tags, text: plain([a.title, a.site, a.url, a.author, a.description, a.excerpt, a.note, a.tags.join(' ')].join(' ')) };
    });
    chips = Array.from(counts).sort(function (a, b) { return b[1] - a[1] || a[0].localeCompare(b[0]); }).map(function (c) {
      var el = tagButton(c[0]);
      el.append(make('span', {}, String(c[1])));
      return { el: el, tag: c[0], count: c[1] };
    });
    rare = chips.filter(function (c) { return c.count === 1; }).length;
    cloud.append.apply(cloud, chips.map(function (c) { return c.el; }));
    $('lib-items').append.apply($('lib-items'), items.map(function (i) { return i.el; }));

    cloud.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var t = b.dataset.tag;
      picked = picked.includes(t) ? picked.filter(function (x) { return x !== t; }) : picked.concat(t);
      show(); save(true);
    });
    // A tag on an article shows everything with that tag
    $('lib-items').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      picked = [b.dataset.tag];
      input.value = '';
      show(); save(true);
      chips.find(function (c) { return c.tag === picked[0]; }).el.focus({ preventScroll: true });
      $('lib-tools').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
    clear.addEventListener('click', function () { picked = []; input.value = ''; show(); save(true); input.focus(); });
    more.addEventListener('click', function () { all = !all; show(); });
    input.addEventListener('input', function () { show(); save(); });
    addEventListener('popstate', load);
    // Keep anything typed while the articles were on their way
    if (input.value) save();
    load();
  }

  $('lib-tools').addEventListener('submit', function (e) { e.preventDefault(); });
  fetch('/api/library')
    .then(function (res) { if (!res.ok) throw new Error(res.status); return res.json(); })
    .then(function (library) { start(library.items); })
    .catch(function () { status.textContent = 'My library can’t be shown right now. Please try again later.'; $('lib-tools').hidden = true; })
    .finally(function () { $('lib').classList.remove('lib-loading'); });
})();
