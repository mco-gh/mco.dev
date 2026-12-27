// The three pictures: the staff, the pitch lane and the fingerboard.
import { verdict } from './follow.js';
import { STRINGS, along, place } from './music.js';

const NS = 'http://www.w3.org/2000/svg';
function el(name, attrs, ...inside) {
  const e = document.createElementNS(NS, name);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  e.append(...inside);
  return e;
}
export const signed = c => (Math.round(c) > 0 ? '+' : Math.round(c) < 0 ? '−' : '') + Math.abs(Math.round(c));

// ───────── Staff ─────────
const GAP = 44, LEFT = 66;
export class Staff {
  constructor(box) { this.box = box; }
  draw(notes, results, index, tolerance) {
    const steps = notes.map(n => n.step), high = Math.max(39, ...steps), low = Math.min(29, ...steps);
    const y = s => 22 + (high - s) * 5, bottom = y(low) + 34, width = Math.max(this.box.clientWidth, LEFT + notes.length * GAP + 10);
    const svg = el('svg', { width, height: bottom + 8 });
    if (index != null) svg.append(el('rect', { class: 'here', x: LEFT + index * GAP - 4, y: 4, width: GAP - 2, height: bottom, rx: 8 }));
    for (const s of [30, 32, 34, 36, 38]) svg.append(el('line', { class: 'line', x1: 10, x2: width - 10, y1: y(s), y2: y(s) }));
    svg.append(el('path', { class: 'clef', transform: `translate(32 ${y(32)})`,
      d: 'M1 0C1-5 8-5 8 1C8 8-9 9-9-3C-9-16 7-20 7-32C7-41 1-42 0-34C-2-24 4 4 5 14C6 23-5 23-4 17' }));
    notes.forEach((n, i) => {
      const x = LEFT + i * GAP + 20, cy = y(n.step), r = results[i];
      const g = el('g', { class: 'n ' + (r ? verdict(r.cents, tolerance) : i === index ? '' : 'todo') });
      for (let s = 40; s <= n.step; s += 2) g.append(el('line', { x1: x - 11, x2: x + 11, y1: y(s), y2: y(s) }));
      for (let s = 28; s >= n.step; s -= 2) g.append(el('line', { x1: x - 11, x2: x + 11, y1: y(s), y2: y(s) }));
      const up = n.step < 34;
      g.append(el('ellipse', { cx: x, cy, rx: 6.3, ry: 4.6, transform: `rotate(-20 ${x} ${cy})` }),
        el('line', { x1: x + (up ? 5.6 : -5.6), x2: x + (up ? 5.6 : -5.6), y1: cy, y2: cy + (up ? -30 : 30), 'stroke-width': 1.5 }));
      if (n.sign) g.append(el('text', { class: 'acc', x: x - 15, y: cy + 6 }, n.sign));
      if (r) g.append(el('text', { x, y: bottom }, signed(r.cents)));
      svg.append(g);
    });
    this.box.replaceChildren(svg);
    if (index != null) this.box.scrollLeft = LEFT + index * GAP - this.box.clientWidth / 2;
    const said = notes.map((n, i) => n.name.replace('♯', ' sharp').replace('♭', ' flat') + (results[i] ? ` ${signed(results[i].cents)} cents` : ''));
    this.box.setAttribute('aria-label', notes.length ? 'Notes: ' + said.join(', ') : 'No notes yet');
  }
}

// ───────── Lane: the last few seconds of pitch, drawn against the note being played ─────────
const SPAN = 5, EDGE = 60; // seconds across, cents from the middle to the top
export class Lane {
  constructor(canvas) { this.canvas = canvas; this.points = []; this.marks = []; }
  clear() { this.points = []; this.marks = []; }
  add(t, cents, state) { this.points.push({ t, cents, state }); if (this.points.length > 600) this.points.shift(); }
  mark(t, name) { this.marks.push({ t, name }); if (this.marks.length > 40) this.marks.shift(); }
  draw(now, tolerance) {
    const { canvas } = this, dpr = devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const c = canvas.getContext('2d'), css = getComputedStyle(this.probe ??= canvas.parentElement);
    const colour = this.colours ??= Object.fromEntries(['in', 'flat', 'sharp', 'muted', 'border', 'text'].map(k => [k, resolve(css, k, canvas)]));
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    const mid = h / 2, y = cents => mid - Math.max(-EDGE, Math.min(EDGE, cents)) / EDGE * (mid - 14), right = w - 34, x = t => right - (now - t) / SPAN * right;

    c.globalAlpha = 0.16; c.fillStyle = colour.in;
    c.fillRect(0, y(tolerance), w, y(-tolerance) - y(tolerance));
    c.globalAlpha = 1; c.strokeStyle = colour.in; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(0, mid); c.lineTo(w, mid); c.stroke();
    c.font = '600 14px system-ui, sans-serif'; c.textBaseline = 'middle';
    c.fillStyle = colour.sharp; c.fillText('▲ Sharp', 12, 20);
    c.fillStyle = colour.flat; c.fillText('▼ Flat', 12, h - 20);

    for (const m of this.marks) {
      if (x(m.t) < 70) continue;
      c.strokeStyle = colour.border; c.lineWidth = 1;
      c.beginPath(); c.moveTo(x(m.t), 0); c.lineTo(x(m.t), h); c.stroke();
      c.fillStyle = colour.muted; c.fillText(m.name, x(m.t) + 5, h - 20);
    }
    c.lineWidth = 4; c.lineCap = 'round';
    for (let i = 1; i < this.points.length; i++) {
      const a = this.points[i - 1], b = this.points[i];
      if (x(b.t) < 0 || b.t - a.t > 0.1 || this.marks.some(m => m.t > a.t && m.t <= b.t)) continue;
      c.strokeStyle = colour[b.state];
      c.beginPath(); c.moveTo(x(a.t), y(a.cents)); c.lineTo(x(b.t), y(b.cents)); c.stroke();
    }
    const last = this.points.at(-1);
    if (last && now - last.t < 0.15) {
      c.fillStyle = colour[last.state];
      c.beginPath(); c.arc(right, y(last.cents), 11, 0, 7); c.fill();
    }
  }
}
// light-dark() stays unresolved in a custom property, and a canvas needs a plain colour.
function resolve(css, name, near) {
  const s = document.createElement('span');
  s.style.color = `var(--${name})`;
  near.parentElement.append(s);
  const c = getComputedStyle(s).color;
  s.remove();
  return c;
}

// ───────── Fingerboard ─────────
const W = 150, H = 420, TOP = 40;
export class Board {
  constructor(svg) { this.svg = svg; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('preserveAspectRatio', 'xMidYMin'); }
  // Shows enough of the string for the highest note, and at least first position.
  setup(notes) {
    const most = Math.max(7, ...notes.map(n => place(n).semis));
    this.scale = (H - TOP - 26) / along(most + 0.7);
    this.notes = notes;
  }
  x(string) { return 30 + string * 30; }
  y(semis) { return TOP + along(semis) * this.scale; }
  target(n) {
    const kids = [el('path', { class: 'wood', d: `M16 ${TOP - 8}H134L140 ${H}H10Z` }), el('rect', { class: 'nut', x: 14, y: TOP - 8, width: 122, height: 6, rx: 2 })];
    const p = n && place(n);
    STRINGS.forEach((s, i) => kids.push(
      el('line', { class: 'string' + (p?.string === i ? ' on' : ''), x1: this.x(i), x2: this.x(i), y1: TOP - 8, y2: H, 'stroke-width': 3.4 - i * 0.7 }),
      el('text', { x: this.x(i), y: 20 }, s.name)));
    const seen = new Set();
    for (const m of this.notes) {
      const q = place(m), key = q.string + ':' + q.semis;
      if (q.semis && !seen.has(key)) { seen.add(key); kids.push(el('circle', { class: 'spot', cx: this.x(q.string), cy: this.y(q.semis), r: 6 })); }
    }
    this.p = p;
    this.dot = el('circle', { class: 'you', r: 8, visibility: 'hidden' });
    if (p) {
      kids.push(el('circle', { class: 'goal', cx: this.x(p.string), cy: this.y(p.semis), r: 13 }));
      if (p.finger) kids.push(el('text', { class: 'finger', x: this.x(p.string) + (p.string < 3 ? 21 : -21), y: this.y(p.semis) + 5 }, p.finger));
    }
    this.svg.replaceChildren(...kids, this.dot);
  }
  you(cents) {
    this.dot.setAttribute('visibility', cents == null || !this.p ? 'hidden' : 'visible');
    if (cents == null || !this.p) return;
    this.dot.setAttribute('cx', this.x(this.p.string));
    this.dot.setAttribute('cy', Math.min(H - 10, Math.max(TOP - 14, this.y(this.p.semis + cents / 100))));
  }
}
