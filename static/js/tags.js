// The Tags page (layouts/taxonomy/tag.terms.html): finds and sorts tags, and lists a tag's posts in place.
// The choices are kept in the address, so a tag's list can be shared and the Back button works.
(function () {
  function $(id) { return document.getElementById(id); }
  function make(name, text) { var e = document.createElement(name); if (text) e.textContent = text; return e; }
  // Lower case, without accents or punctuation, so "covid19" finds "COVID-19".
  function plain(s) { return s.normalize('NFD').replace(/[^\p{L}\p{N} ]/gu, '').toLowerCase(); }

  var input = $('tag-q'), cloud = $('tag-cloud'), more = $('tag-more'), panel = $('tag-posts'), status = $('tag-status');
  var posts = JSON.parse($('tag-data').textContent), moreText = more.textContent;
  var tags = Array.from(cloud.children).map(function (a) {
    var name = a.firstChild.textContent;
    return { a: a, name: name, slug: a.dataset.slug, text: plain(name) };
  });
  var bySlug = {};
  tags.forEach(function (t) { bySlug[t.slug] = t; });
  var byName = tags.slice().sort(function (a, b) { return a.name.localeCompare(b.name, 'en', { sensitivity: 'base', numeric: true }); });
  var buttons = Array.from($('tag-sort').children);
  var sort = 'count', all = false, chosen = null;

  function arrange() {
    cloud.textContent = '';
    var letter = '';
    (sort === 'name' ? byName : tags).forEach(function (t) {
      if (sort === 'name') {
        var l = t.text.charAt(0).toUpperCase();
        if (!/[A-Z]/.test(l)) l = '0–9';
        if (l !== letter) { letter = l; cloud.append(make('h2', l)); }
      }
      cloud.append(t.a);
    });
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.sort === sort)); });
  }

  function filter() {
    var words = plain(input.value).split(/\s+/).filter(Boolean), found = 0;
    tags.forEach(function (t) {
      var show = words.every(function (w) { return t.text.includes(w); });
      t.a.hidden = !show;
      if (show) found++;
    });
    cloud.querySelectorAll('h2').forEach(function (h) {
      var e = h.nextElementSibling;
      while (e && e.tagName === 'A' && e.hidden) e = e.nextElementSibling;
      h.hidden = !e || e.tagName !== 'A';
    });
    // A search, and the A to Z list, cover every tag; the rest starts with the common ones.
    cloud.classList.toggle('all', all || words.length > 0 || sort === 'name');
    more.parentNode.hidden = words.length > 0 || sort === 'name';
    more.textContent = all ? 'Show fewer tags' : moreText;
    more.setAttribute('aria-expanded', String(all));
    status.textContent = !words.length ? '' : found ? found + (found === 1 ? ' tag' : ' tags') + ' found' : 'No tags found. Try a shorter word, or search the Archives for a post.';
  }

  function show() {
    tags.forEach(function (t) { if (t === chosen) t.a.setAttribute('aria-current', 'true'); else t.a.removeAttribute('aria-current'); });
    panel.hidden = !chosen;
    if (!chosen) return;
    var mine = posts.filter(function (p) { return p.g.includes(chosen.slug); }), counts = {};
    var h = $('tag-posts-name');
    h.textContent = chosen.name;
    h.append(' ', make('span', mine.length + (mine.length === 1 ? ' post' : ' posts')));
    $('tag-posts-list').replaceChildren.apply($('tag-posts-list'), mine.map(function (p) {
      var li = make('li'), a = make('a');
      a.href = p.u;
      a.append(make('span', p.t));
      if (p.d) a.append(' ', make('time', p.d));
      li.append(a);
      p.g.forEach(function (g) { if (g !== chosen.slug && bySlug[g]) counts[g] = (counts[g] || 0) + 1; });
      return li;
    }));
    var near = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).slice(0, 8).map(function (g) {
      var a = make('a', bySlug[g].name), n = make('span', String(counts[g]));
      a.href = bySlug[g].a.getAttribute('href');
      a.dataset.slug = g;
      n.append(make('i', counts[g] === 1 ? ' post in common' : ' posts in common'));
      a.append(n);
      return a;
    });
    $('tag-related').hidden = !near.length;
    var box = $('tag-related').lastElementChild;
    box.replaceChildren.apply(box, near);
  }

  function save(push) {
    var q = new URLSearchParams();
    if (chosen) q.set('tag', chosen.slug);
    if (input.value.trim()) q.set('q', input.value.trim());
    if (sort !== 'count') q.set('sort', sort);
    q = q.toString();
    history[push ? 'pushState' : 'replaceState'](null, '', location.pathname + (q ? '?' + q : ''));
  }
  function load() {
    var q = new URLSearchParams(location.search), old = decodeURIComponent(location.hash).match(/^#(.+)-list$/);
    input.value = q.get('q') || '';
    sort = q.get('sort') === 'name' ? 'name' : 'count';
    // #chess-list is how this page's addresses used to look
    chosen = bySlug[q.get('tag') || (old && old[1])] || null;
    arrange(); filter(); show();
    document.documentElement.classList.remove('tag-wait');
  }

  document.querySelector('.tags').addEventListener('click', function (e) {
    var a = e.target.closest('a[data-slug]');
    // Opening a tag in a new tab goes to its own page, as any link would
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    var next = bySlug[a.dataset.slug];
    if (next !== chosen) { chosen = next; show(); save(true); }
    $('tag-posts-name').focus({ preventScroll: true });
    panel.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  $('tag-close').addEventListener('click', function () {
    var a = chosen.a;
    chosen = null;
    show(); save(true);
    (a.offsetParent ? a : input).focus();
  });
  buttons.forEach(function (b) { b.addEventListener('click', function () { sort = b.dataset.sort; arrange(); filter(); save(); }); });
  more.addEventListener('click', function () { all = !all; filter(); });
  input.addEventListener('input', function () { filter(); save(); });
  $('tag-tools').addEventListener('submit', function (e) { e.preventDefault(); });
  addEventListener('popstate', load);
  load();
})();
