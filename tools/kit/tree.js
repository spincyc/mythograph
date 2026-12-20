// Family trees for genealogy sheets.
//
// Write the people row by row, oldest first, with person(id, row, name, epithet).
// Within a row they stand in the order written, so partners who share a row must
// be written one after the other. marry(a, b, kids) joins two people and hangs
// their children from one line; link(from, to, kind) adds any other tie. layout()
// then places every card: couples over the middle of their children, no two
// cards closer than the gap. It returns the sheet's nodes, unions and edges,
// with a list of the lines that cross. Reorder a row and run it again until
// that list is empty or as short as the book allows.
const { cardRect } = require("../../atlas/render/genealogy");
const { round } = require("./shapes");

const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

// Weighted least squares under order: the closest non-decreasing run to t.
function isotonic(t, w) {
  const blocks = [];
  t.forEach((v, i) => {
    blocks.push({ v, w: w[i], n: 1 });
    while (blocks.length > 1 && blocks.at(-2).v > blocks.at(-1).v) {
      const b = blocks.pop(), a = blocks.at(-1);
      a.v = (a.v * a.w + b.v * b.w) / (a.w + b.w);
      a.w += b.w;
      a.n += b.n;
    }
  });
  return blocks.flatMap((b) => Array(b.n).fill(b.v));
}

// Where two segments cross, if they do away from their ends.
function crosses([a, b], [c, d]) {
  const side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  const d1 = side(c, d, a), d2 = side(c, d, b), d3 = side(a, b, c), d4 = side(a, b, d);
  return ((d1 > 0.5 && d2 < -0.5) || (d1 < -0.5 && d2 > 0.5)) && ((d3 > 0.5 && d4 < -0.5) || (d3 < -0.5 && d4 > 0.5));
}
// Whether a segment passes through a box [x, y, w, h], shrunk by a little.
function pierces([a, b], [x, y, w, h], m = 2) {
  const x0 = x + m, y0 = y + m, x1 = x + w - m, y1 = y + h - m;
  let s = 0, e = 1;
  const d = [b[0] - a[0], b[1] - a[1]];
  for (const [p, q] of [[-d[0], a[0] - x0], [d[0], x1 - a[0]], [-d[1], a[1] - y0], [d[1], y1 - a[1]]]) {
    if (p === 0) { if (q < 0) return false; } else if (p < 0) s = Math.max(s, q / p); else e = Math.min(e, q / p);
  }
  return s < e;
}

// rows: the y of each generation. left and right bound the cards. gap is the
// least space between two cards, couple the space between partners, which holds
// the mark of their marriage.
function tree({ rows, left = 36, right = 1364, gap = 18, couple = 40 } = {}) {
  if (!Array.isArray(rows) || !rows.length) throw Error("tree({ rows: [y of the first generation, y of the second, ...] })");
  const people = [], byId = new Map(), unions = [], edges = [], eras = [], presets = [];
  const who = (id) => { const p = byId.get(id); if (!p) throw Error(`No one is called ${id}. Write person("${id}", ...) first`); return p; };

  // more: house, major, dates, note, locator, refs, kind, status, aliases ...
  function person(id, row, name, epithet, more = {}) {
    if (byId.has(id)) throw Error(`${id} is written twice`);
    if (!(row >= 0 && row < rows.length)) throw Error(`${name}: there is no row ${row}; rows go from 0 to ${rows.length - 1}`);
    const p = { id, name, ...(epithet && { epithet }), ...more, row };
    people.push(p);
    byId.set(id, p);
    return id;
  }
  // kids hang from the line below the pair. more: kind ("liaison", ...), label, dates, note.
  const marry = (a, b, kids = [], more = {}) => unions.push({ partners: [a, b], children: kids, kind: "marriage", ...more });
  // kind: "kin", "foster", "adoptive", "ancestor", "secret-parent", "substitution", ...
  const link = (from, to, kind = "kin", more = {}) => edges.push({ from, to, kind, ...more });
  // Optional dynamic metadata passthrough for era rails & presets.
  function era(idOrObj, label, more = {}) {
    const entry = typeof idOrObj === "object" && idOrObj !== null
      ? { order: eras.length + 1, ...idOrObj }
      : { id: idOrObj, label, order: eras.length + 1, ...more };
    eras.push(entry);
    return entry;
  }
  function preset(idOrObj, label, more = {}) {
    const entry = typeof idOrObj === "object" && idOrObj !== null
      ? { ...idOrObj }
      : { id: idOrObj, label, ...more };
    presets.push(entry);
    return entry;
  }

  function layout({ rounds = 80 } = {}) {
    for (const u of unions) [...u.partners, ...u.children].forEach(who);
    for (const e of edges) [e.from, e.to].forEach(who);
    const width = new Map(people.map((p) => [p.id, cardRect({ ...p, at: [0, 0] }).w]));
    const height = new Map(people.map((p) => [p.id, cardRect({ ...p, at: [0, 0] }).h]));
    const order = rows.map((_, r) => people.filter((p) => p.row === r).map((p) => p.id));
    const side = (u) => u.partners.map(who).every((p) => p.row === who(u.partners[0]).row);

    // Adjacent partners in one row move as one unit; non-adjacent same-row partners route via gutter bridge.
    const paired = new Set();
    const bridged = new Set();
    for (const u of unions) {
      if (!side(u)) continue;
      const [a, b] = u.partners, row = order[who(a).row], i = row.indexOf(a), j = row.indexOf(b);
      if (Math.abs(i - j) === 1) {
        paired.add(row[Math.min(i, j)] + "|" + row[Math.max(i, j)]);
      } else {
        bridged.add(u);
      }
    }
    const isTightPair = (u) => side(u) && !bridged.has(u);
    const units = order.map((row) => {
      const out = [];
      row.forEach((id, i) => {
        const prev = out.at(-1), w = width.get(id);
        if (prev && paired.has(row[i - 1] + "|" + id)) {
          const at = prev.width + couple + w / 2;
          prev.ids.push(id);
          prev.off.push(at);
          prev.width = at + w / 2;
        } else out.push({ ids: [id], off: [w / 2], width: w });
      });
      return out;
    });
    const x = new Map();
    units.forEach((row) => {
      let at = left;
      for (const u of row) { u.ids.forEach((id, k) => x.set(id, at + u.off[k])); at += u.width + gap; }
    });

    const unionX = (u) => {
      if (!isTightPair(u)) return mean(u.partners.map((id) => x.get(id)));
      const [a, b] = [...u.partners].sort((p, q) => x.get(p) - x.get(q));
      return (x.get(a) + width.get(a) / 2 + x.get(b) - width.get(b) / 2) / 2;
    };
    const parentsOf = (id) => unions.filter((u) => u.children.includes(id));
    const partOf = (id) => unions.filter((u) => u.partners.includes(id));
    function want(id) {
      let sum = 0, weight = 0;
      const add = (v, w) => { sum += v * w; weight += w; };
      for (const u of parentsOf(id)) add(unionX(u) + x.get(id) - mean(u.children.map((c) => x.get(c))), 1);
      for (const u of partOf(id)) {
        if (u.children.length) add(x.get(id) + mean(u.children.map((c) => x.get(c))) - unionX(u), 1);
        if (!isTightPair(u)) for (const o of u.partners) if (o !== id) add(x.get(o), 0.5);
      }
      for (const e of edges) if (e.from === id || e.to === id) add(x.get(e.from === id ? e.to : e.from), 0.15);
      if (!weight) add(x.get(id), 0.05);
      return [sum / weight, weight];
    }
    function settle(r) {
      const row = units[r];
      if (!row.length) return;
      const s = [], t = [], w = [];
      let reach = 0;
      for (const u of row) {
        let sum = 0, weight = 0;
        u.ids.forEach((id, k) => { const [v, ww] = want(id); sum += (v - u.off[k]) * ww; weight += ww; });
        s.push(reach);
        t.push(sum / weight - reach);
        w.push(weight);
        reach += u.width + gap;
      }
      const last = row.length - 1, high = right - row[last].width - s[last];
      if (high < left) throw Error(`Row ${r} is ${Math.round(left - high)} units too wide. Shorten some epithets, narrow the gaps or move someone to a band of their own`);
      isotonic(t, w).forEach((z, k) => {
        const at = Math.min(high, Math.max(left, z)) + s[k];
        row[k].ids.forEach((id, j) => x.set(id, at + row[k].off[j]));
      });
    }
    for (let i = 0; i < rounds; i++) {
      for (let r = 0; r < rows.length; r++) settle(r);
      for (let r = rows.length - 1; r >= 0; r--) settle(r);
    }

    // Where each line goes, for the renderer and for the list of crossings.
    const at = (id) => [round(x.get(id)), rows[who(id).row]];
    const box = (id) => { const [cx, cy] = at(id), w = width.get(id), h = height.get(id); return [cx - w / 2, cy - h / 2, w, h]; };
    const gutterSlots = new Map();
    const outUnions = unions.map((u) => {
      const { partners, children, ...rest } = u, same = side(u), isBridge = bridged.has(u);
      const ux = round(unionX(u));
      let uy;
      if (isBridge) {
        const rowIdx = who(partners[0]).row;
        const slot = gutterSlots.get(rowIdx) || 0;
        gutterSlots.set(rowIdx, slot + 1);
        const maxBottom = Math.max(...partners.map((p) => box(p)[1] + box(p)[3]));
        const minTop = Math.min(...partners.map((p) => box(p)[1]));
        const useAbove = !children.length && rowIdx === rows.length - 1 && rowIdx > 0;
        uy = round(useAbove ? minTop - 16 - slot * 12 : maxBottom + 14 + slot * 12);
      } else {
        uy = same ? rows[who(partners[0]).row] : round(mean(partners.map((p) => at(p)[1])));
      }
      return { partners, ...(children.length && { children }), ...(isBridge && { bridge: true }), ...rest, at: [ux, uy] };
    });
    // Buses that share the space between two rows step apart when they overlap.
    const lanes = new Map();
    outUnions.filter((u) => u.children && u.busY === undefined).forEach((u) => {
      const partnerBottom = Math.max(...u.partners.map((p) => box(p)[1] + box(p)[3]));
      const top = u.bridge ? Math.max(partnerBottom, u.at[1] + 9) : partnerBottom;
      const bottom = Math.min(...u.children.map((c) => box(c)[1]));
      if (bottom <= top + 10) {
        // Paradox or upward/same-row child: clamp bus cleanly just below parent row
        u.busY = round(top + 12);
        return;
      }
      const xs = [u.at[0], ...u.children.map((c) => at(c)[0])], span = [Math.min(...xs), Math.max(...xs)], key = top + "," + bottom;
      if (!lanes.has(key)) lanes.set(key, { top, bottom, list: [] });
      lanes.get(key).list.push({ u, span });
    });
    for (const { top, bottom, list } of lanes.values()) {
      const levels = [];
      list.sort((a, b) => a.span[0] - b.span[0]).forEach((it) => {
        let k = levels.findIndex((end) => end < it.span[0] - 6);
        if (k < 0) k = levels.push(0) - 1;
        levels[k] = it.span[1];
        it.k = k;
      });
      const mid = (top + bottom) / 2, step = Math.min(9, (bottom - top - 12) / Math.max(1, levels.length));
      list.forEach((it) => { it.u.busY = round(mid + (it.k - (levels.length - 1) / 2) * step); });
    }

    const lines = [];
    const draw = (owner, people, pts) => pts.slice(1).forEach((p, i) => lines.push({ owner, people, seg: [pts[i], p] }));
    const name = (id) => who(id).name;
    outUnions.forEach((u) => {
      const tag = u.partners.map(name).join(" and ");
      if (u.bridge) {
        u.partners.forEach((p) => {
          const [px, py, pw, ph] = box(p);
          const cx = px + pw / 2, cy = py + ph / 2;
          const ax = round(cx + Math.sign(u.at[0] - cx) * pw / 4);
          const ay = round(u.at[1] < cy ? py - 1.5 : py + ph + 1.5);
          draw("the marriage of " + tag, u.partners, [[ax, ay], [ax, u.at[1]], u.at]);
        });
      } else if (!side(u)) u.partners.forEach((p) => draw("the marriage of " + tag, u.partners, [at(p), u.at]));
      if (!u.children) return;
      const owner = "the children of " + tag, kin = [...u.partners, ...u.children];
      draw(owner, kin, [u.at, [u.at[0], u.busY]]);
      const xs = [u.at[0], ...u.children.map((c) => at(c)[0])];
      draw(owner, kin, [[Math.min(...xs), u.busY], [Math.max(...xs), u.busY]]);
      u.children.forEach((c) => draw(owner, kin, [[at(c)[0], u.busY], [at(c)[0], box(c)[1]]]));
    });
    edges.forEach((e) => draw(`${name(e.from)} to ${name(e.to)}`, [e.from, e.to], [at(e.from), ...(e.via || []), at(e.to)]));
    const found = new Set();
    lines.forEach((a, i) => {
      for (const p of people) if (!a.people.includes(p.id) && pierces(a.seg, box(p.id))) found.add(`The line for ${a.owner} runs through ${p.name}`);
      lines.slice(i + 1).forEach((b) => {
        if (a.owner !== b.owner && crosses(a.seg, b.seg)) found.add(`The line for ${a.owner} crosses the line for ${b.owner}`);
      });
    });
    for (let r = 0; r < rows.length; r++) units[r].forEach((u, k) => {
      const next = units[r][k + 1];
      if (next && x.get(next.ids[0]) - width.get(next.ids[0]) / 2 - (x.get(u.ids.at(-1)) + width.get(u.ids.at(-1)) / 2) < gap - 0.5) found.add(`Row ${r} is too crowded at ${name(u.ids.at(-1))}`);
    });

    const nodes = people.map(({ row, ...p }) => ({ ...p, at: at(p.id), generation: row }));
    const dynamic = eras.length || presets.length ? { ...(eras.length && { eras: [...eras] }), ...(presets.length && { presets: [...presets] }) } : undefined;
    return { nodes, unions: outUnions, edges, ...(dynamic && { dynamic }), crossings: [...found], box };
  }

  return { person, marry, link, era, preset, layout, people };
}

// A tinted strip behind each row, labelled. half is how far it reaches above and below the row.
const bands = (rows, labels, { left = 24, right = 1376, half = 60, tint } = {}) =>
  rows.map((y, i) => ({ id: "row-" + i, label: labels[i], left, right, top: y - half, bottom: y + half, kind: "generation", ...(tint && { tint }) }));
// The same strips as places.regions, so the reader can frame each of them.
const regions = (list) => Object.fromEntries(list.map((b) => [b.label, [b.left, b.top, b.right - b.left, b.bottom - b.top]]));

module.exports = { tree, bands, regions, isotonic, crosses, pierces };
