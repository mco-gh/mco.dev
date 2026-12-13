// Editor for the short links on mco.dev/links.
//
// The links live in data/links.yaml in the mco-gh/mco.dev repo. This page
// reads that file through the GitHub API, lets you add, change and delete
// links, and saves the result as one commit. Netlify then rebuilds the site,
// and the page waits until the new links are live.
//
// Signing in takes a GitHub fine-grained token with Contents read and write
// access to mco-gh/mco.dev, kept in this browser's localStorage.
//
// Markup: layouts/shortcodes/links.html. Styles: content/post/links.md.

(() => {
  const REPO = 'mco-gh/mco.dev';
  const BRANCH = 'master';
  const FILE = 'data/links.yaml';
  const API = `https://api.github.com/repos/${REPO}/contents/${FILE}`;
  const TOKEN_KEY = 'links-token';
  const KEY_RE = /^[a-z0-9][a-z0-9-]*$/;
  const LIVE_POLL_MS = 10000;
  const LIVE_TIMEOUT_MS = 4 * 60 * 1000;

  const $ = (id) => document.getElementById(id);
  let view = $('links-view'); // replaced by a fresh copy once a save is live
  const editor = $('links-editor');
  const bar = $('links-bar'); // the link count and the Edit links button
  const countLabel = $('links-count');
  const editButton = $('links-edit');
  const tokenDialog = $('links-token');
  const tokenInput = $('links-token-input');
  const tokenError = $('links-token-error');
  const rowsBody = $('links-rows');
  const filterInput = $('links-filter');
  const addButton = $('links-add');
  const saveButton = $('links-save');
  const cancelButton = $('links-cancel');
  const forgetButton = $('links-forget');
  const statusLine = $('links-status');

  // What GitHub holds: the file's text before the first link (its comments),
  // and the blob sha, which GitHub requires on save so that a save can't
  // silently overwrite a change made elsewhere.
  let header = '';
  let sha = null;
  // One row per link: orig is the link as loaded (null for a new one).
  let rows = [];
  let busy = false;

  // ---- links.yaml: read and write the file's simple, fixed format ----

  function parseScalar(v) {
    v = v.trim();
    if (v.startsWith('"')) return JSON.parse(v); // our double-quoted strings are valid JSON
    if (v.startsWith("'")) return v.slice(1, -1).replace(/''/g, "'");
    return v;
  }

  function parseLinks(text) {
    const start = text.search(/^- /m);
    const head = start < 0 ? text : text.slice(0, start);
    const links = [];
    let cur = null;
    for (const line of (start < 0 ? '' : text.slice(start)).split('\n')) {
      if (!line.trim() || line.trim().startsWith('#')) continue;
      const m = line.match(/^(- | {2})(\w+):(.*)$/);
      if (!m || (m[1] === '  ' && !cur)) throw new Error(`Unexpected line in ${FILE}: ${line}`);
      if (m[1] === '- ') links.push((cur = {}));
      cur[m[2]] = parseScalar(m[3]);
    }
    for (const l of links) l.key = String(l.key ?? '');
    return { head, links };
  }

  // A key that YAML would read as a number or a boolean is quoted.
  const bareKey = (k) => !/^[0-9]/.test(k) && !/^(y|n|yes|no|on|off|true|false|null)$/.test(k);

  function serialize(links) {
    let out = header;
    for (const l of links) {
      out += `- key: ${bareKey(l.key) ? l.key : JSON.stringify(l.key)}\n`;
      out += `  url: ${JSON.stringify(l.url)}\n`;
      out += `  desc: ${JSON.stringify(l.desc)}\n`;
      for (const [k, v] of Object.entries(l)) {
        if (!['key', 'url', 'desc'].includes(k)) out += `  ${k}: ${JSON.stringify(v)}\n`;
      }
    }
    return out;
  }

  const toBase64 = (s) => {
    let bin = '';
    for (const b of new TextEncoder().encode(s)) bin += String.fromCharCode(b);
    return btoa(bin);
  };
  const fromBase64 = (s) =>
    new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), (c) => c.charCodeAt(0)));

  // ---- GitHub ----

  class AuthError extends Error {}

  async function github(method, body) {
    const token = localStorage.getItem(TOKEN_KEY);
    const res = await fetch(method === 'GET' ? `${API}?ref=${BRANCH}` : API, {
      method,
      cache: 'no-store',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 401) throw new AuthError('GitHub didn’t accept that token. It may have expired.');
    if (res.status === 403 || res.status === 404) {
      throw new AuthError(`That token can’t ${method === 'GET' ? 'read' : 'change'} ${REPO}. It needs Contents read and write access to that repository.`);
    }
    if (res.status === 409 || res.status === 422) {
      throw new Error('The links were changed somewhere else since you opened the editor. Reload the page to get the latest, then make your changes again.');
    }
    if (!res.ok) throw new Error(`GitHub returned ${res.status}. Try again in a moment.`);
    return res.json();
  }

  // ---- status line ----

  function setStatus(text, kind = '') {
    statusLine.textContent = text;
    statusLine.className = `lk-status ${kind}`;
  }

  // ---- open and close the editor ----

  async function openEditor() {
    if (!localStorage.getItem(TOKEN_KEY)) return askForToken();
    editButton.disabled = true;
    try {
      const file = await github('GET');
      const { head, links } = parseLinks(fromBase64(file.content));
      header = head;
      sha = file.sha;
      rows = links
        .sort((a, b) => a.key.localeCompare(b.key))
        .map((l) => ({ orig: { ...l }, ...structuredClone(l), deleted: false }));
      view.hidden = true;
      bar.hidden = true;
      editor.hidden = false;
      filterInput.value = '';
      render();
      setStatus(`${rows.length} links, loaded from GitHub.`);
    } catch (e) {
      if (e instanceof AuthError) {
        localStorage.removeItem(TOKEN_KEY);
        askForToken(e.message);
      } else {
        alert(e.message);
      }
    } finally {
      editButton.disabled = false;
    }
  }

  function closeEditor() {
    if (changes().count && !confirm('Discard your unsaved changes?')) return;
    rows = [];
    editor.hidden = true;
    view.hidden = false;
    bar.hidden = false;
  }

  function askForToken(message = '') {
    tokenInput.value = '';
    tokenError.textContent = message;
    tokenError.hidden = !message;
    tokenDialog.showModal();
  }

  // ---- rows ----

  const fields = ['key', 'url', 'desc'];

  const isNew = (r) => !r.orig;
  const isChanged = (r) => r.orig && fields.some((f) => r[f] !== r.orig[f]);

  function changes() {
    const added = rows.filter((r) => isNew(r) && !r.deleted);
    const changed = rows.filter((r) => !r.deleted && isChanged(r));
    const deleted = rows.filter((r) => r.deleted && !isNew(r));
    return { added, changed, deleted, count: added.length + changed.length + deleted.length };
  }

  function el(tag, props = {}, ...children) {
    const e = Object.assign(document.createElement(tag), props);
    e.append(...children);
    return e;
  }

  function renderRow(r) {
    const tr = el('tr');
    tr.className = r.deleted ? 'lk-deleted' : isNew(r) ? 'lk-new' : isChanged(r) ? 'lk-changed' : '';
    for (const f of fields) {
      const input = el('input', {
        value: r[f],
        disabled: r.deleted,
        spellcheck: f === 'desc',
        placeholder: { key: 'name', url: 'https://…', desc: 'What it is' }[f],
        ariaLabel: { key: 'Short name', url: 'Destination URL', desc: 'Description' }[f],
      });
      if (f === 'key') input.autocapitalize = 'off';
      input.addEventListener('input', () => {
        r[f] = f === 'key' ? input.value.trim().toLowerCase() : input.value.trim();
        delete r.error;
        tr.className = isNew(r) ? 'lk-new' : isChanged(r) ? 'lk-changed' : '';
        tr.querySelector('.lk-error')?.remove();
        updateSave();
      });
      tr.append(el('td', { className: `lk-${f}` }, input));
    }
    const open = el('button', { type: 'button', textContent: '↗', title: 'Open the destination' });
    open.addEventListener('click', () => r.url && window.open(r.url, '_blank', 'noopener'));
    const del = el('button', {
      type: 'button',
      textContent: r.deleted ? 'Undo' : '✕',
      title: r.deleted ? 'Keep this link' : 'Delete this link',
    });
    del.addEventListener('click', () => {
      if (isNew(r)) rows = rows.filter((x) => x !== r);
      else r.deleted = !r.deleted;
      render();
    });
    tr.append(el('td', { className: 'lk-actions' }, open, del));
    if (r.error) tr.cells[0].append(el('div', { className: 'lk-error', textContent: r.error }));
    r.tr = tr;
    return tr;
  }

  function render() {
    rowsBody.replaceChildren(...rows.map(renderRow));
    applyFilter();
    updateSave();
  }

  function applyFilter() {
    const q = filterInput.value.trim().toLowerCase();
    for (const r of rows) {
      r.tr.hidden = !!q && !isNew(r) && !fields.some((f) => r[f].toLowerCase().includes(q));
    }
  }

  function updateSave() {
    const { count } = changes();
    saveButton.disabled = busy || count === 0;
    saveButton.textContent = count ? `Save ${count} change${count === 1 ? '' : 's'}` : 'Save';
  }

  function addRow() {
    const r = { orig: null, key: '', url: '', desc: '', deleted: false };
    rows.unshift(r);
    render();
    r.tr.querySelector('input').focus();
  }

  // ---- checks before saving ----

  // The links mco.dev serves now, from the table Hugo built into this page.
  const deployedKeys = () => new Set([...view.querySelectorAll('tr[data-key]')].map((tr) => tr.dataset.key));

  // Is mco.dev/<key> already a page, or redirected by netlify.toml? A real page
  // always wins over a link (scripts/check-links.py fails the build on one).
  async function clash(key, deployed) {
    const probe = (path) => fetch(path, { method: 'HEAD', redirect: 'manual', cache: 'no-store' });
    const withSlash = await probe(`/${key}/`);
    if (withSlash.status === 200) return `mco.dev/${key} is already a page.`;
    const bare = await probe(`/${key}`);
    if (bare.status === 200) return `mco.dev/${key} is already a page.`;
    if (bare.type === 'opaqueredirect' && !deployed.has(key)) {
      return `mco.dev/${key} already redirects somewhere (netlify.toml).`;
    }
    return null;
  }

  async function validate() {
    const live = rows.filter((r) => !r.deleted);
    const seen = new Map();
    for (const r of live) {
      r.error = '';
      if (!KEY_RE.test(r.key)) r.error = 'Use lowercase letters, digits and dashes, starting with a letter or digit.';
      else if (!/^https?:\/\/\S+$/.test(r.url)) r.error = 'The URL must start with http:// or https:// and have no spaces.';
      else if (seen.has(r.key)) r.error = `mco.dev/${r.key} is listed twice.`;
      seen.set(r.key, r);
    }
    const deployed = deployedKeys();
    const toProbe = live.filter((r) => !r.error && (isNew(r) || r.key !== r.orig.key));
    await Promise.all(toProbe.map(async (r) => { r.error = (await clash(r.key, deployed)) || ''; }));
    return live.filter((r) => r.error);
  }

  // ---- save ----

  function commitMessage({ added, changed, deleted }) {
    const list = (rs, pick) => {
      const names = rs.map(pick);
      return names.length > 4 ? `${names.slice(0, 3).join(', ')} and ${names.length - 3} more` : names.join(', ');
    };
    const parts = [];
    if (added.length) parts.push(`add ${list(added, (r) => r.key)}`);
    if (changed.length) parts.push(`change ${list(changed, (r) => r.orig.key)}`);
    if (deleted.length) parts.push(`delete ${list(deleted, (r) => r.orig.key)}`);
    const text = parts.join('; ');
    return `Links: ${text}\n\nSaved from the editor on mco.dev/links.`;
  }

  async function save() {
    busy = true;
    updateSave();
    setStatus('Checking…');
    try {
      const bad = await validate();
      if (bad.length) {
        render();
        bad[0].tr.scrollIntoView({ block: 'center' });
        setStatus(`${bad.length} link${bad.length === 1 ? ' needs' : 's need'} fixing before you can save.`, 'lk-bad');
        return;
      }
      const summary = changes();
      const links = rows
        .filter((r) => !r.deleted)
        .map(({ orig, deleted, tr, error, ...l }) => l)
        .sort((a, b) => a.key.localeCompare(b.key));
      setStatus('Saving to GitHub…');
      const result = await github('PUT', {
        message: commitMessage(summary),
        content: toBase64(serialize(links)),
        sha,
        branch: BRANCH,
      });
      sha = result.content.sha;
      rows = links.map((l) => ({ orig: { ...l }, ...l, deleted: false }));
      render();
      waitUntilLive(links);
    } catch (e) {
      if (e instanceof AuthError) {
        localStorage.removeItem(TOKEN_KEY);
        askForToken(e.message);
        setStatus('');
      } else {
        setStatus(e.message, 'lk-bad');
      }
    } finally {
      busy = false;
      updateSave();
    }
  }

  // After a save, Netlify rebuilds the site. Poll this page until the table
  // Hugo builds into it matches what was saved.
  async function waitUntilLive(links) {
    const want = JSON.stringify(links.map((l) => [l.key, l.url, l.desc]));
    const started = Date.now();
    setStatus('Saved. Waiting for mco.dev to update (about a minute)…', 'lk-wait');
    while (Date.now() - started < LIVE_TIMEOUT_MS) {
      await new Promise((r) => setTimeout(r, LIVE_POLL_MS));
      try {
        const html = await (await fetch(`${location.pathname}?v=${Date.now()}`, { cache: 'no-store' })).text();
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const got = JSON.stringify(
          [...doc.querySelectorAll('#links-view tr[data-key]')].map((tr) => [tr.dataset.key, tr.dataset.url, tr.dataset.desc]),
        );
        if (got === want) {
          const fresh = document.adoptNode(doc.getElementById('links-view'));
          fresh.hidden = !editor.hidden;
          view.replaceWith(fresh);
          view = fresh;
          const n = links.length;
          countLabel.textContent = `${n} link${n === 1 ? '' : 's'}`;
          setStatus('Live: your changes are on mco.dev.', 'lk-good');
          return;
        }
      } catch {
        // Keep polling: a deploy in progress can briefly fail a request.
      }
    }
    setStatus('Saved to GitHub, but mco.dev hasn’t updated after 4 minutes. Check the Netlify deploy: the build stops if a link clashes with a page.', 'lk-bad');
  }

  // ---- wiring ----

  editButton.addEventListener('click', openEditor);
  cancelButton.addEventListener('click', closeEditor);
  addButton.addEventListener('click', addRow);
  saveButton.addEventListener('click', save);
  filterInput.addEventListener('input', applyFilter);
  forgetButton.addEventListener('click', () => {
    if (!confirm('Remove your GitHub token from this browser? You’ll need to paste it again to edit links.')) return;
    localStorage.removeItem(TOKEN_KEY);
    rows = [];
    editor.hidden = true;
    view.hidden = false;
    bar.hidden = false;
  });
  tokenDialog.addEventListener('close', () => {
    if (tokenDialog.returnValue !== 'ok') return;
    const token = tokenInput.value.trim();
    if (!token) return;
    localStorage.setItem(TOKEN_KEY, token);
    openEditor();
  });
  window.addEventListener('beforeunload', (e) => {
    if (!editor.hidden && changes().count) e.preventDefault();
  });
  // mco.dev/links#edit opens the editor straight away.
  if (location.hash === '#edit') openEditor();
})();
