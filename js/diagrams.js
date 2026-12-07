/* Diagrams for the notes and practice: fenced code blocks
 *   ```tree   ```heap   ```graph
 * are drawn as SVG. A block can hold several panels separated by a line "---" (drawn side by side, e.g. before/after).
 *
 * tree panel keys (one per line, "key: value"):
 *   bst: 50 30 70 20        build a BST by inserting the keys in this order
 *   nest: A(B(D,E),C(-,F))  explicit tree; "-" is an empty child slot (keeps left/right for binary trees)
 *   array: 1 2 3 - 5        array layout (children of i at 2i+1, 2i+2); "-" = no node
 *   title: text             caption under the panel
 *   hl: 30 40               highlighted nodes      new: 35   inserted (green)
 *   del: 20                 removed/problem (red, dashed)   dim: 70  faded
 *   path: 50 30 40          highlight the edges along this path
 *   labels: 50=1 30=2       small badge beside a node (visit order, depth, height…)
 *   note: 30=h=2            text under a node
 *
 * heap panel: array: 90 70 80 …   (+ title, hl/new/del by index list "hl: 0 2", swap: i j  → arrow between them)
 *   kind: max|min           shown in the caption
 *
 * graph panel:
 *   edges: A-B A-C B-D:4    "-" undirected, ">" directed (A>B), ":w" weight
 *   pos: A 0 0, B 1 0       grid positions (x right, y down); omitted → nodes on a circle
 *   hl: A B   new: C   del: D   hledges: A-B B-D   labels: A=1 B=2   title: …
 */
(function () {
  'use strict';
  const R = 17;            // node radius
  const DX = 44, DY = 58, DXG = 54;   // DXG: spacing for non-binary trees  // tree spacing
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function parsePanels(code) {
    return code.split(/^\s*---\s*$/m).map(block => {
      const p = {};
      block.split('\n').forEach(line => {
        const m = line.match(/^\s*([a-z]+)\s*:\s*(.*)$/i);
        if (m) p[m[1].toLowerCase()] = m[2].trim();
        else if (line.trim() === 'directed') p.directed = true;
        else if (line.trim() === 'compare') p.compare = true;
        else if (line.trim()) p._loose = (p._loose ? p._loose + ' ' : '') + line.trim();
      });
      return p;
    }).filter(p => Object.keys(p).length);
  }
  const list = s => (s || '').split(/[\s,]+/).filter(Boolean);
  const kv = s => {
    const out = {};
    (s || '').split(/[\s,]+/).filter(Boolean).forEach(t => { const i = t.indexOf('='); if (i > 0) out[t.slice(0, i)] = t.slice(i + 1); });
    return out;
  };

  /* ---------- trees ---------- */
  let uid = 0;
  function mk(label) { return { id: 'n' + (uid++), label: String(label), kids: [] }; }

  function fromBst(keys) {
    let root = null;
    const num = v => (isNaN(+v) ? v : +v);
    keys.forEach(k => {
      const n = mk(k);
      n.kids = [null, null];
      if (!root) { root = n; return; }
      let cur = root;
      for (;;) {
        const side = num(k) < num(cur.label) ? 0 : 1;
        if (!cur.kids[side]) { cur.kids[side] = n; break; }
        cur = cur.kids[side];
      }
    });
    return root;
  }

  function fromNest(s) {
    let i = 0;
    const peek = () => s[i];
    function skip() { while (i < s.length && /\s/.test(s[i])) i++; }
    function node() {
      skip();
      let lab = '';
      while (i < s.length && !/[(),]/.test(s[i])) lab += s[i++];
      lab = lab.trim();
      if (lab === '-' || lab === '') { return null; }
      const n = mk(lab);
      skip();
      if (peek() === '(') {
        i++;
        for (;;) {
          n.kids.push(node());
          skip();
          if (peek() === ',') { i++; continue; }
          if (peek() === ')') { i++; break; }
          break;
        }
      }
      return n;
    }
    return node();
  }

  function fromArray(vals) {
    const nodes = vals.map(v => (v === '-' ? null : mk(v)));
    nodes.forEach((n, i) => {
      if (!n) return;
      const l = nodes[2 * i + 1], r = nodes[2 * i + 2];
      if (l || r) n.kids = [l || null, r || null];
      n.index = i;
    });
    return nodes[0] || null;
  }

  /* layout. Binary trees (every node has 0 or 2 child slots): x = in-order position, so a lone child sits clearly
     to its side and nothing overlaps. Other trees: leaves get consecutive slots, a parent sits over its children. */
  function layout(root) {
    const all = [];
    (function collect(n, d) { n.depth = d; all.push(n); n.kids.forEach(c => c && collect(c, d + 1)); })(root, 0);
    const binary = all.every(n => n.kids.length === 0 || n.kids.length === 2);
    let next = 0;
    if (binary) {
      (function ino(n) { if (!n) return; ino(n.kids[0]); n.x = next++; ino(n.kids[1]); })(root);
    } else {
      (function walk(n) {
        const real = n.kids.filter(Boolean);
        if (!real.length) { n.x = next++; return; }
        real.forEach(walk);
        n.x = (real[0].x + real[real.length - 1].x) / 2;
      })(root);
    }
    return all;
  }

  function sets(p) {
    return { hl: new Set(list(p.hl)), nw: new Set(list(p.new)), del: new Set(list(p.del)), dim: new Set(list(p.dim)), labels: kv(p.labels), notes: kv(p.note) };
  }
  function cls(key, S) {
    return S.del.has(key) ? 'd-del' : S.nw.has(key) ? 'd-new' : S.hl.has(key) ? 'd-hl' : S.dim.has(key) ? 'd-dim' : '';
  }
  function circle(x, y, label, c, badge, note) {
    let s = `<g class="d-node ${c}"><circle cx="${x}" cy="${y}" r="${R}"/><text x="${x}" y="${y + 4.5}">${esc(label)}</text></g>`;
    if (badge !== undefined) s += `<g class="d-badge"><circle cx="${x + R}" cy="${y - R + 2}" r="9"/><text x="${x + R}" y="${y - R + 5.5}">${esc(badge)}</text></g>`;
    if (note !== undefined) s += `<text class="d-note" x="${x}" y="${y + R + 13}">${esc(note)}</text>`;
    return s;
  }

  function treeSvg(p) {
    let root = null;
    if (p.bst) root = fromBst(list(p.bst));
    else if (p.nest) root = fromNest(p.nest);
    else if (p.array || p._loose) root = fromArray(list(p.array || p._loose));
    if (!root) return { svg: '<div class="d-empty">(empty tree)</div>', w: 120 };
    const all = layout(root);
    const S = sets(p);
    const path = list(p.path);
    const onPath = new Set();
    for (let i = 0; i + 1 < path.length; i++) onPath.add(path[i] + '|' + path[i + 1]);
    const minX = Math.min(...all.map(n => n.x)), maxX = Math.max(...all.map(n => n.x));
    const depth = Math.max(...all.map(n => n.depth));
    const pad = R + 14;
    const dx = all.every(n => n.kids.length === 0 || n.kids.length === 2) ? DX : DXG;
    const px = n => pad + (n.x - minX) * dx, py = n => pad + n.depth * DY;
    const W = pad * 2 + (maxX - minX) * dx, H = pad * 2 + depth * DY + (Object.keys(S.notes).length ? 12 : 0);
    let edges = '', nodes = '';
    all.forEach(n => n.kids.forEach(c => {
      if (!c) return;
      const hot = onPath.has(n.label + '|' + c.label);
      const dx = px(c) - px(n), dy = py(c) - py(n), L = Math.hypot(dx, dy);
      const ux = dx / L, uy = dy / L;
      edges += `<line class="d-edge${hot ? ' d-hot' : ''}${S.del.has(c.label) ? ' d-deledge' : ''}" x1="${px(n) + ux * R}" y1="${py(n) + uy * R}" x2="${px(c) - ux * R}" y2="${py(c) - uy * R}"/>`;
    }));
    all.forEach(n => { nodes += circle(px(n), py(n), n.label, cls(n.label, S), S.labels[n.label], S.notes[n.label]); });
    return { svg: `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(p.title || 'tree diagram')}">${edges}${nodes}</svg>`, w: W };
  }

  /* ---------- heaps: tree + array ---------- */
  function heapSvg(p) {
    const vals = list(p.array || p._loose);
    if (!vals.length) return { svg: '<div class="d-empty">(empty heap)</div>', w: 120 };
    uid = 0;
    const root = fromArray(vals);
    const all = layout(root);
    const byIndex = {};
    all.forEach(n => { byIndex[n.index] = n; });
    const S = { hl: new Set(list(p.hl)), nw: new Set(list(p.new)), del: new Set(list(p.del)), dim: new Set(list(p.dim)) };
    const c = i => (S.del.has(String(i)) ? 'd-del' : S.nw.has(String(i)) ? 'd-new' : S.hl.has(String(i)) ? 'd-hl' : S.dim.has(String(i)) ? 'd-dim' : '');
    const minX = Math.min(...all.map(n => n.x)), maxX = Math.max(...all.map(n => n.x));
    const depth = Math.max(...all.map(n => n.depth));
    const pad = R + 14;
    const treeW = (maxX - minX) * DX;
    const cell = 34;
    const arrW = vals.length * cell;
    const W = Math.max(treeW, arrW) + pad * 2;
    const offT = (W - treeW) / 2, offA = (W - arrW) / 2;
    const px = n => offT + (n.x - minX) * DX, py = n => pad + n.depth * DY;
    const treeH = pad + depth * DY + R;
    const ay = treeH + 26;
    const H = ay + cell + 22;
    let s = '';
    all.forEach(n => n.kids.forEach(k => {
      if (!k) return;
      const dx = px(k) - px(n), dy = py(k) - py(n), L = Math.hypot(dx, dy);
      s += `<line class="d-edge" x1="${px(n) + dx / L * R}" y1="${py(n) + dy / L * R}" x2="${px(k) - dx / L * R}" y2="${py(k) - dy / L * R}"/>`;
    }));
    const sw = list(p.swap).map(Number);
    if (sw.length === 2 && byIndex[sw[0]] && byIndex[sw[1]]) {
      const a = byIndex[sw[0]], b = byIndex[sw[1]];
      const x1 = px(a), y1 = py(a), x2 = px(b), y2 = py(b);
      const mx = (x1 + x2) / 2 + 34, my = (y1 + y2) / 2;
      s += `<path class="d-swap" d="M${x1 + R * 0.9},${y1 + 6} Q${mx},${my} ${x2 + R * 0.9},${y2 - 6}" marker-end="url(#d-arrow)" marker-start="url(#d-arrow)"/>`;
    }
    all.forEach(n => { s += circle(px(n), py(n), n.label, c(n.index)); const side = n.index % 2 === 0 && n.index > 0 ? 1 : -1;   // right children label on the right
      s += `<text class="d-idx" x="${px(n) + side * (R + 8)}" y="${py(n) + 4}">${n.index}</text>`; });
    vals.forEach((v, i) => {
      const x = offA + i * cell;
      s += `<g class="d-cell ${c(i)}"><rect x="${x}" y="${ay}" width="${cell}" height="${cell}"/><text x="${x + cell / 2}" y="${ay + cell / 2 + 4.5}">${v === '-' ? '' : esc(v)}</text></g>` +
           `<text class="d-idx" x="${x + cell / 2}" y="${ay + cell + 14}">${i}</text>`;
    });
    const defs = '<defs><marker id="d-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="d-arrowhead"/></marker></defs>';
    return { svg: `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(p.title || 'heap diagram')}">${defs}${s}</svg>`, w: W };
  }

  /* ---------- graphs ---------- */
  function graphSvg(p) {
    const edges = list(p.edges).map(t => {
      const m = t.match(/^([^-<>:]+)([->])([^:]+)(?::(.+))?$/);
      return m ? { a: m[1], b: m[3], dir: m[2] === '>' || !!p.directed, w: m[4] } : null;
    }).filter(Boolean);
    const names = [];
    const add = n => { if (!names.includes(n)) names.push(n); };
    list(p.nodes).forEach(add);
    edges.forEach(e => { add(e.a); add(e.b); });
    const pos = {};
    if (p.pos) p.pos.split(',').forEach(t => { const [n, x, y] = t.trim().split(/\s+/); if (n) { pos[n] = [+x, +y]; add(n); } });
    const G = 92;
    let P = {};
    if (Object.keys(pos).length) names.forEach(n => { const q = pos[n] || [0, 0]; P[n] = [q[0] * G, q[1] * G]; });
    else {
      const rad = Math.max(70, names.length * 15);
      names.forEach((n, i) => { const t = -Math.PI / 2 + 2 * Math.PI * i / names.length; P[n] = [rad + rad * Math.cos(t), rad + rad * Math.sin(t)]; });
    }
    const xs = names.map(n => P[n][0]), ys = names.map(n => P[n][1]);
    const pad = R + 18;
    const minX = Math.min(...xs), minY = Math.min(...ys);
    names.forEach(n => { P[n] = [P[n][0] - minX + pad, P[n][1] - minY + pad]; });
    const W = Math.max(...xs) - minX + pad * 2, H = Math.max(...ys) - minY + pad * 2;
    const S = sets(p);
    const hot = new Set(list(p.hledges).map(t => t.replace('>', '-')));
    const isHot = e => hot.has(e.a + '-' + e.b) || (!e.dir && hot.has(e.b + '-' + e.a));
    const pairs = new Set(edges.map(e => e.a + '|' + e.b));
    let s = '';
    edges.forEach(e => {
      const [x1, y1] = P[e.a], [x2, y2] = P[e.b];
      const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      const both = e.dir && pairs.has(e.b + '|' + e.a);           // A>B and B>A: bend both
      const c = isHot(e) ? ' d-hot' : '';
      let path, lx, ly;
      if (e.a === e.b) {                                           // self loop
        path = `M${x1 - 8},${y1 - R + 2} C${x1 - 30},${y1 - 58} ${x1 + 30},${y1 - 58} ${x1 + 8},${y1 - R + 2}`;
        lx = x1; ly = y1 - 52;
      } else if (both) {
        const nx = -uy * 16, ny = ux * 16, mx = (x1 + x2) / 2 + nx, my = (y1 + y2) / 2 + ny;
        const sx = x1 + ux * R * 0.9 + nx * 0.3, sy = y1 + uy * R * 0.9 + ny * 0.3;
        const tx = x2 - ux * (R + 2) + nx * 0.3, ty = y2 - uy * (R + 2) + ny * 0.3;
        path = `M${sx},${sy} Q${mx},${my} ${tx},${ty}`; lx = mx + nx * 0.5; ly = my + ny * 0.5;
      } else {
        path = `M${x1 + ux * R},${y1 + uy * R} L${x2 - ux * (R + (e.dir ? 2 : 0))},${y2 - uy * (R + (e.dir ? 2 : 0))}`;
        lx = (x1 + x2) / 2 - uy * 11; ly = (y1 + y2) / 2 + ux * 11 + 4;
      }
      s += `<path class="d-edge${c}" d="${path}" fill="none"${e.dir ? ' marker-end="url(#d-arrow)"' : ''}/>`;
      if (e.w !== undefined) s += `<text class="d-w" x="${lx}" y="${ly}">${esc(e.w)}</text>`;
    });
    names.forEach(n => { s += circle(P[n][0], P[n][1], n, cls(n, S), S.labels[n], S.notes[n]); });
    const defs = '<defs><marker id="d-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="d-arrowhead"/></marker></defs>';
    return { svg: `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(p.title || 'graph diagram')}">${defs}${s}</svg>`, w: W };
  }

  function render(lang, code) {
    const panels = parsePanels(code);
    const draw = { tree: treeSvg, bst: treeSvg, heap: heapSvg, graph: graphSvg }[lang];
    const out = panels.map((p, i) => {
      uid = 0;
      if (lang === 'bst' && !p.bst && !p.nest && !p.array) p.bst = p._loose;
      let r;
      try { r = draw(p); } catch (e) { r = { svg: `<div class="d-empty">diagram error: ${esc(e.message)}</div>`, w: 160 }; }
      if (panels.length > 1) {                       // side-by-side panels are drawn a bit smaller
        const k = panels.length > 2 ? 0.72 : 0.84;
        r.svg = r.svg.replace(/ width="([\d.]+)" height="([\d.]+)"/, (m, w, h) => ` width="${(+w * k).toFixed(1)}" height="${(+h * k).toFixed(1)}"`);
        r.w = r.w * k;
      }
      const arrow = i > 0 && panels.length > 1 && !panels[0].compare ? '<div class="d-then" aria-hidden="true">→</div>' : '';
      const title = p.title ? `<figcaption>${esc(p.title)}</figcaption>` : '';
      return `${arrow}<figure class="d-panel" style="--w:${r.w}px">${r.svg}${title}</figure>`;
    });
    return `<div class="diagram d-${lang}">${out.join('')}</div>`;
  }

  window.Diagrams = { render, langs: ['tree', 'bst', 'heap', 'graph'] };
})();
