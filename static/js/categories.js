// The Categories page (layouts/taxonomy/category.terms.html): lists a category's posts in place, as the
// Tags page does. The choice is kept in the address, so it can be shared and the Back button works.
(function () {
  function $(id) { return document.getElementById(id); }
  function make(name, text) { var e = document.createElement(name); if (text) e.textContent = text; return e; }
  var panel = $('cat-posts'), heading = $('cat-posts-name'), related = $('cat-related'), opener = null, chosen = null;
  var cats = {};
  JSON.parse($('cat-data').textContent).forEach(function (c) { cats[c.slug] = c; });

  function show() {
    document.querySelectorAll('#cat-cloud a').forEach(function (a) {
      if (chosen && a.dataset.slug === chosen.slug) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    panel.hidden = !chosen;
    if (!chosen) return;
    var counts = {}, list = $('cat-posts-list');
    heading.textContent = chosen.name;
    heading.append(' ', make('span', chosen.posts.length + (chosen.posts.length === 1 ? ' post' : ' posts')));
    list.replaceChildren.apply(list, chosen.posts.map(function (p) {
      var li = make('li'), a = make('a');
      a.href = p.u;
      a.append(make('span', p.t));
      if (p.d) a.append(' ', make('time', p.d));
      li.append(a);
      p.g.forEach(function (g) { counts[g] = (counts[g] || 0) + 1; });
      return li;
    }));
    // A tag's link opens it on the Tags page, which spells its addresses the same way as Hugo does
    var common = Object.keys(counts).filter(function (g) { return counts[g] > 1; }).sort(function (a, b) { return counts[b] - counts[a]; }).slice(0, 8);
    related.hidden = !common.length;
    related.lastElementChild.replaceChildren.apply(related.lastElementChild, common.map(function (g) {
      var a = make('a', g), n = make('span', String(counts[g]));
      a.href = '/tags/?tag=' + encodeURIComponent(tagSlug(g));
      n.append(make('i', ' posts here'));
      a.append(n);
      return a;
    }));
  }
  function tagSlug(g) { return g.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s._#+~-]/gu, '').trim().replace(/\s+/g, '-'); }

  function save() { history.pushState(null, '', location.pathname + (chosen ? '?category=' + encodeURIComponent(chosen.slug) : '')); }
  function load() {
    // #posts-list-tech is how this page's addresses used to look
    var old = decodeURIComponent(location.hash).match(/^#posts-list-(.+)$/);
    chosen = cats[new URLSearchParams(location.search).get('category') || (old && old[1])] || null;
    show();
    document.documentElement.classList.remove('tag-wait');
  }

  document.querySelector('.tags').addEventListener('click', function (e) {
    var a = e.target.closest('a[data-slug]');
    // Opening a category in a new tab goes to its own page, as any link would
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    var next = cats[a.dataset.slug];
    opener = a;
    if (next !== chosen) { chosen = next; show(); save(); }
    heading.focus({ preventScroll: true });
    panel.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  $('tag-close').addEventListener('click', function () {
    var back = opener || document.querySelector('#cat-cloud a[aria-current]');
    chosen = null;
    show(); save();
    back.focus();
  });
  addEventListener('popstate', load);
  load();
})();
