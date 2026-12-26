// Search box and topic buttons for the Archives page (layouts/taxonomy/archive.terms.html).
// Both narrow the list together, and are kept in the address, so a filtered list can be shared.
(function () {
  var form = document.getElementById('arc-tools'), input = document.getElementById('arc-q');
  var topicBar = document.getElementById('arc-topics'), status = document.getElementById('arc-status');
  // Lower case, without accents or punctuation, so "dont" finds "Don't".
  function plain(s) { return s.normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase(); }
  function tidy(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  var counts = {};
  var posts = Array.from(document.querySelectorAll('.arc-month li')).map(function (li) {
    var topics = li.dataset.topics ? li.dataset.topics.split('|').map(tidy) : [];
    topics.forEach(function (t) { counts[t] = (counts[t] || 0) + 1; });
    return { li: li, topics: topics, text: plain(li.querySelector('.arc-title').textContent + ' ' + li.dataset.tags + ' ' + li.dataset.date) };
  });
  var years = Array.from(document.querySelectorAll('.arc-year')).map(function (s) {
    var h = s.querySelector('h2');
    return { section: s, count: h.querySelector('span'), link: document.querySelector('.arc-years a[href="#' + h.id + '"]') };
  });

  var topic = '';
  topicBar.textContent = '';
  var buttons = [''].concat(Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; })).map(function (t) {
    var b = document.createElement('button'), n = document.createElement('span');
    b.type = 'button';
    b.textContent = t || 'All';
    if (t) { n.textContent = counts[t]; b.append(n); }
    b.addEventListener('click', function () { topic = t === topic ? '' : t; update(); });
    topicBar.append(b);
    return { b: b, t: t };
  });

  function label(n) { return n + (n === 1 ? ' post' : ' posts'); }
  function update() {
    var words = plain(input.value).split(/\s+/).filter(Boolean), found = 0;
    posts.forEach(function (p) {
      var show = (!topic || p.topics.includes(topic)) && words.every(function (w) { return p.text.includes(w); });
      p.li.hidden = !show;
      if (show) found++;
    });
    document.querySelectorAll('.arc-month').forEach(function (m) { m.hidden = !m.querySelector('li:not([hidden])'); });
    years.forEach(function (y) {
      var n = y.section.querySelectorAll('li:not([hidden])').length;
      y.section.hidden = !n;
      if (y.link) y.link.hidden = !n;
      if (y.count) y.count.textContent = label(n);
    });
    buttons.forEach(function (x) { x.b.setAttribute('aria-pressed', String(x.t === topic)); });
    status.textContent = !words.length && !topic ? '' : found ? label(found) + ' found' : 'No posts found. Try a shorter word, or another topic.';
    var q = new URLSearchParams();
    if (input.value.trim()) q.set('q', input.value.trim());
    if (topic) q.set('topic', topic);
    q = q.toString();
    history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + location.hash);
  }

  var start = new URLSearchParams(location.search);
  input.value = start.get('q') || '';
  if (counts[start.get('topic')]) topic = start.get('topic');
  input.addEventListener('input', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  update();
  document.documentElement.classList.remove('arc-wait');
})();
