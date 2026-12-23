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
const { routeGutter, LANE } = require("./route-links");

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

// ── arrange: a whole tree laid out from its facts ────────────────────────────
//
// Give it people, unions and links, the bands of the sheet and, if you like, the
// order of the families from left to right. It works out the generations, keeps
// couples together, finds the order of each row that crosses least, sizes every
// card to its words and draws every line square through the gutters. The same
// input always gives the same sheet.

// Ties whose first end belongs above its second.
const DOWN = new Set(["parent", "biological", "ancestor", "adoptive", "foster", "secret-parent", "divine", "creation", "eugenics", "clone", "reclone", "memory-transfer", "blood-imprint", "composite", "reincarnation", "substitution", "time-loop", "bootstrap", "possession"]);
const GAP = { card: 22, tied: 46, couple: 42, pass: 13, side: 14 };
const PASS = 6;

function chance(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Which row each person stands in: below their parents, level with their partner,
// inside their band. Returns a list of rows, each { band, ids }.
function generations(people, unions, links, bands, bandOf, rowPins, wide) {
  const group = new Map(people.map((p) => [p.id, p.id]));
  const root = (id) => (group.get(id) === id ? id : root(group.get(id)));
  const falls = [];
  const below = (from) => {
    const seen = new Set(), stack = [root(from)];
    while (stack.length) { const at = stack.pop(); if (seen.has(at)) continue; seen.add(at); for (const [a, b] of falls) if (root(a) === at) stack.push(root(b)); }
    return seen;
  };
  const fall = (a, b) => { if (root(a) !== root(b) && !below(b).has(root(a))) falls.push([a, b]); };
  for (const u of unions) for (const c of u.children) for (const p of u.partners) fall(p, c);
  const firm = (l) => (["parent", "biological", "ancestor", "secret-parent", "adoptive", "foster"].includes(l.kind) ? 0 : 1);
  for (const l of [...links].sort((a, b) => firm(a) - firm(b))) if (DOWN.has(l.kind)) fall(l.from, l.to);
  for (const u of unions) {
    const [a, b] = u.partners;
    if (bandOf.get(a) === bandOf.get(b) && root(a) !== root(b) && !below(a).has(root(b)) && !below(b).has(root(a))) group.set(root(b), root(a));
  }
  const rows = [];
  for (const band of bands.keys()) {
    const here = [...new Set(people.filter((p) => bandOf.get(p.id) === band).map((p) => root(p.id)))];
    if (!here.length) continue;
    const inside = falls.map(([a, b]) => [root(a), root(b)]).filter(([a, b]) => a !== b && here.includes(a) && here.includes(b));
    const level = new Map(here.map((id) => [id, 0]));
    for (let i = 0; i < here.length; i++) for (const [a, b] of inside) level.set(b, Math.max(level.get(b), level.get(a) + 1));
    // Someone with no parent on the sheet stands just above their own children.
    for (const id of here) {
      const kids = inside.filter(([a]) => a === id).map(([, b]) => level.get(b));
      if (kids.length && !inside.some(([, b]) => b === id)) level.set(id, Math.min(...kids) - 1);
    }
    for (const p of people) if (rowPins[p.id] !== undefined && here.includes(root(p.id))) level.set(root(p.id), rowPins[p.id]);
    const depth = Math.max(...level.values());
    for (let k = 0; k <= depth; k++) {
      const ids = people.filter((p) => bandOf.get(p.id) === band && level.get(root(p.id)) === k).map((p) => p.id);
      if (ids.length) rows.push({ band, ids });
    }
  }
  // A row too wide for the sheet gives up its last leaves to a new row below it.
  const kids = (id) => falls.filter(([a]) => a === id).length;
  for (let r = 0; r < rows.length; r++) {
    if (wide(rows[r].ids) <= 1) continue;
    const units = Map.groupBy(rows[r].ids, root), list = [...units.values()].sort((a, b) => Math.max(...a.map(kids)) - Math.max(...b.map(kids)));
    const down = [];
    while (list.length > 1 && wide(rows[r].ids.filter((id) => !down.includes(id))) > Math.max(0.55, wide(rows[r].ids) / 2)) down.push(...list.shift());
    rows.splice(r, 1, { band: rows[r].band, ids: rows[r].ids.filter((id) => !down.includes(id)) }, { band: rows[r].band, ids: rows[r].ids.filter((id) => down.includes(id)) });
  }
  return { rows, falls };
}

function arrange({ people, unions = [], links = [], bands, families = [], pins = {}, notes = [], left = 40, right = 1360, top = 78, bottom = 890, seed = 7, effort = 1, runs = 5, scales }) {
  if (!people?.length) throw Error("arrange({ people }): there is no one to place");
  const { plateCard, plateKind, plateWidth } = require("../../atlas/render/genealogy");
  const byId = new Map(people.map((p) => [p.id, p]));
  for (const u of unions) for (const id of [...u.partners, ...(u.children || [])]) if (!byId.has(id)) throw Error(`A union names ${id}, who is not on the sheet`);
  for (const l of links) for (const id of [l.from, l.to]) if (!byId.has(id)) throw Error(`A link names ${id}, who is not on the sheet`);
  unions = unions.map((u, i) => ({ ...u, children: u.children || [], _key: "u" + i }));

  const cardAt = (p, scale, broad) => plateCard({ ...p, at: [0, 0], broad, size: Math.min(18, (p.size || (p.major ? 14 : 12.5)) * scale) });
  let card = new Map(people.map((p) => [p.id, cardAt(p, 1)]));
  const W = right - left;
  const wide = (ids) => (ids.reduce((s, id) => s + card.get(id).w + GAP.card, -GAP.card) / W) * 1.06;

  const member = (b, p) => b.people?.includes(p.id) || (!b.people?.length || b.houses) && b.houses?.includes(p.house);
  const named = bands.some((b) => b.houses || b.people);
  const bandOf = new Map(people.map((p) => {
    if (!named) return [p.id, 0];
    const own = bands.findIndex((b) => b.people?.includes(p.id)), at = own >= 0 ? own : bands.findIndex((b) => member(b, p));
    if (at < 0) throw Error(`${p.name} (${p.id}) belongs to no band. Give a band their house or their id`);
    return [p.id, at];
  }));
  const rowPins = Object.fromEntries(Object.entries(pins).filter(([, p]) => p.row !== undefined).map(([id, p]) => [id, p.row]));
  const made = generations(people, unions, links, named ? bands : [bands[0]], bandOf, rowPins, wide);
  let rowBand = made.rows.map((r) => r.band);
  if (!named) {
    // Bands that name no one share out the generations between them, top down.
    let r = 0;
    bands.forEach((b, i) => { for (let k = b.rows ?? Math.ceil((rowBand.length - r) / (bands.length - i)); k > 0 && r < rowBand.length; k--) rowBand[r++] = i; });
  }
  let R = rowBand.length;
  const allRows = rowBand;

  // Each row is a list of units. A unit is one person, or partners side by side.
  const unitsOf = (ids) => {
    const next = new Map(ids.map((id) => [id, []]));
    for (const u of unions) {
      const [a, b] = u.partners, ends = (id) => { let prev = null, at = id; for (;;) { const to = next.get(at).find((x) => x !== prev); if (!to) return at; prev = at; at = to; } };
      if (next.has(a) && next.has(b) && next.get(a).length < 2 && next.get(b).length < 2 && ends(a) !== b) { next.get(a).push(b); next.get(b).push(a); }
    }
    const out = [], seen = new Set();
    for (const id of [...ids].sort((a, b) => next.get(a).length - next.get(b).length || ids.indexOf(a) - ids.indexOf(b))) {
      if (seen.has(id)) continue;
      const unit = [];
      for (let at = id; at && !seen.has(at); at = next.get(at).find((x) => !seen.has(x))) { unit.push(at); seen.add(at); }
      out.push(unit);
    }
    return out;
  };
  const familyRank = new Map(families.map((h, i) => [h, i]));
  const rank = (id) => familyRank.get(byId.get(id).house) ?? familyRank.get(id) ?? families.length;
  let state = null;

  // What has to be drawn: a couple with their children, or one person's links of
  // one kind, which leave by one stem.
  const figures = [
    ...unions.map((u) => ({ key: u._key, union: u })),
    ...[...Map.groupBy(links, (l) => [l.from, plateKind(l.kind), l.certainty || "canonical"].join("|"))].map(([key, list]) => ({ key, links: list })),
  ];

  // Give every unit and every passing line an x, and list the pins of each gutter.
  // Gutter g lies above row g, so row r stands between gutters r and r + 1.
  function place(state, rounds) {
    const row = new Map(), order = new Map(), unitOf = new Map();
    const slots = state.map((units, r) => {
      const list = units.map((ids) => {
        const off = [];
        let w = 0;
        ids.forEach((id, i) => { if (i) w += GAP.couple; off.push(w + card.get(id).w / 2); w += card.get(id).w; });
        const slot = { ids, w, off: off.map((o) => o - w / 2), x: 0, pulls: [] };
        ids.forEach((id) => { row.set(id, r); unitOf.set(id, slot); });
        return slot;
      });
      const total = list.reduce((s, u) => s + u.w, 0), air = (W - total) / (list.length + 1);
      let at = left + air;
      for (const u of list) { u.x = at + u.w / 2; at += u.w + air; }
      list.flatMap((u) => u.ids).forEach((id, i) => order.set(id, i));
      return list;
    });
    const xOf = (id) => { const s = unitOf.get(id); return s.x + s.off[s.ids.indexOf(id)]; };
    const beside = (a, b) => row.get(a) === row.get(b) && Math.abs(order.get(a) - order.get(b)) === 1;
    const glued = new Set(), sides = [], jobs = [];
    const tie = (a, b) => [a, b].sort().join("|");
    for (const f of figures) {
      if (f.union) {
        const [a, b] = f.union.partners, pair = beside(a, b) && unitOf.get(a) === unitOf.get(b);
        if (pair) glued.add(tie(a, b));
        if (pair && !f.union.children.length) continue;
        jobs.push(pair ? { f, root: { mid: [a, b], row: row.get(a) }, ends: f.union.children.map((id) => ({ id, row: row.get(id) })) }
          : { f, bridge: true, root: { id: row.get(a) <= row.get(b) ? a : b, row: Math.min(row.get(a), row.get(b)) }, ends: [row.get(a) <= row.get(b) ? b : a, ...f.union.children].map((id) => ({ id, row: row.get(id) })) });
      } else {
        const ends = [];
        for (const l of f.links) {
          if (beside(l.from, l.to) && !glued.has(tie(l.from, l.to))) { glued.add(tie(l.from, l.to)); sides.push(l); }
          else ends.push({ id: l.to, row: row.get(l.to) });
        }
        if (ends.length) jobs.push({ f, root: { id: f.links[0].from, row: row.get(f.links[0].from) }, ends });
      }
    }
    const rootX = (t) => (t.mid ? (() => { const [a, b] = t.mid.map((id) => [xOf(id), card.get(id).w / 2]).sort((p, q) => p[0] - q[0]); return (a[0] + a[1] + b[0] - b[1]) / 2; })() : xOf(t.id));

    // Reserve a gap in every row a line has to pass.
    const passes = [];
    for (const job of jobs) {
      job.pass = new Map();
      for (const dir of [1, -1]) {
        const deep = job.ends.filter((t) => (t.row - job.root.row) * dir > 1).map((t) => t.row);
        if (!deep.length) continue;
        const last = dir > 0 ? Math.max(...deep) : Math.min(...deep);
        for (let q = job.root.row + dir; q !== last; q += dir) {
          const on = job.ends.filter((t) => (t.row - q) * dir > 0);
          if (!on.length) break;
          const aim = on.reduce((s, t) => s + xOf(t.id), 0) / on.length, from = rootX(job.root);
          const want = from + (aim - from) * (q - job.root.row) / ((on.reduce((s, t) => s + t.row, 0) / on.length) - job.root.row);
          const pass = { pass: true, w: PASS, x: want, off: [0], ids: [], pulls: [], job };
          job.pass.set(q, pass);
          passes.push([q, pass]);
        }
      }
    }
    for (const [q, pass] of passes) {
      const list = slots[q];
      let best = 0, cost = Infinity;
      for (let i = 0; i <= list.length; i++) {
        const a = list[i - 1], b = list[i];
        if (a?.ids.length && b?.ids.length && glued.has(tie(a.ids.at(-1), b.ids[0]))) continue;
        const lo = a ? a.x + a.w / 2 : left, hi = b ? b.x - b.w / 2 : right, c = Math.max(0, lo - pass.x, pass.x - hi) + (pass.x < lo || pass.x > hi ? 0 : -1);
        if (c < cost) { cost = c; best = i; }
      }
      list.splice(best, 0, pass);
      const a = list[best - 1], b = list[best + 1];
      pass.x = Math.min(b ? b.x - b.w / 2 - 1 : right, Math.max(a ? a.x + a.w / 2 + 1 : left, pass.x));
    }

    const nets = Array.from({ length: R + 1 }, () => []);
    const pinOf = (t, side) => (t.mid ? { side, root: t, at: () => rootX(t), slot: unitOf.get(t.mid[0]) } : { side, id: t.id, at: () => xOf(t.id), slot: unitOf.get(t.id) });
    for (const job of jobs) {
      job.nets = [];
      const { root } = job, level = job.ends.filter((t) => t.row === root.row);
      let sameDone = !level.length;
      for (const dir of [1, -1]) {
        let on = job.ends.filter((t) => (t.row - root.row) * dir > 0);
        if (!on.length) continue;
        const out = dir > 0 ? "foot" : "head", back = dir > 0 ? "head" : "foot";
        let from = pinOf(root, out);
        for (let q = root.row + dir; on.length; q += dir) {
          const here = on.filter((t) => t.row === q), pins = [from];
          if (!sameDone) { pins.push(...level.map((t) => pinOf(t, out))); sameDone = true; }
          pins.push(...here.map((t) => pinOf(t, back)));
          on = on.filter((t) => t.row !== q);
          const pass = on.length ? job.pass.get(q) : null;
          if (pass) pins.push({ side: back, at: () => pass.x, slot: pass, pass });
          const net = { id: job.f.key, job, g: dir > 0 ? q : q + 1, pins };
          job.nets.push(net);
          nets[net.g].push(net);
          from = pass && { side: out, at: () => pass.x, slot: pass, pass };
        }
      }
      if (!sameDone) {
        // Partners or kin in one row but not side by side: under the row, or over it.
        const make = (side, g) => ({ id: job.f.key, job, g, pins: [pinOf(root, side), ...level.map((t) => pinOf(t, side))] });
        const under = make("foot", root.row + 1), overIt = make("head", root.row);
        job.level = [under, overIt];
      }
    }
    for (const g of nets) for (const net of g) pull(net);
    function pull(net) {
      const w = net.job.f.union ? 1 : 0.5;
      net.pins.forEach((p) => { p.slot.pulls.push([net, p, p.pass && net.pins.some((q) => q !== p && q.pass) ? 4 : net.pins.length === 2 ? w * 1.4 : w]); });
    }
    const sep = (a, b) => (a.w + b.w) / 2 + (a.pass && b.pass ? GAP.pass : a.pass || b.pass ? GAP.side : glued.has(tie(a.ids.at(-1), b.ids[0])) ? GAP.tied : GAP.card);
    let over = 0;
    // Two who are tied straight across stay within reach of each other.
    for (const l of sides) for (const [a, b] of [[l.from, l.to], [l.to, l.from]]) unitOf.get(a).kin = [...(unitOf.get(a).kin || []), [a, b]];
    const roomy = slots.map((list) => {
      const need = list.slice(1).reduce((s, b, i) => s + sep(list[i], b), 0) + (list.length ? (list[0].w + list.at(-1).w) / 2 : 0);
      over = Math.max(over, need - W);
      return Math.max(0, Math.min(34, (W - need) / (list.length + 1) * 0.55));
    });
    const settle = (r) => {
      const list = slots[r];
      if (!list.length) return;
      const t = [], ws = [], reach = [];
      let at = 0;
      list.forEach((slot, i) => {
        if (i) at += sep(list[i - 1], slot) + (list[i - 1].pass || slot.pass ? 0 : roomy[r]);
        let sum = 0, weight = 0;
        for (const [net, pin, w] of slot.pulls) {
          let far = 0, n = 0, kin = 0, k = 0;
          for (const p of net.pins) { if (p === pin) continue; if (p.side === pin.side && net.pins.length > 2) { kin += p.at(); k++; } else { far += p.at(); n++; } }
          const here = pin.at();
          if (!n) { far = kin; n = k; k = 0; }
          // Brothers and sisters spread evenly about their parents.
          const goal = k ? here + far / n - (kin + here) / (k + 1) : far / n;
          sum += (goal - here + slot.x) * w;
          weight += w;
        }
        for (const [a, b] of slot.kin || []) {
          const by = (card.get(a).w + card.get(b).w) / 2 + GAP.tied;
          sum += (xOf(b) + (xOf(b) > xOf(a) ? -by : by) - xOf(a) + slot.x) * 0.9;
          weight += 0.9;
        }
        for (const id of slot.ids) if (pins[id]?.x !== undefined) { sum += (left + pins[id].x * W - xOf(id) + slot.x) * 6; weight += 6; }
        if (!weight) { sum = slot.x * 0.1; weight = 0.1; }
        reach.push(at);
        t.push(sum / weight - at);
        ws.push(weight);
      });
      const lo = left + list[0].w / 2, hi = right - list.at(-1).w / 2 - at;
      isotonic(t, ws).forEach((v, i) => { list[i].x = Math.min(Math.max(hi, lo), Math.max(lo, v)) + reach[i]; });
    };
    for (let i = 0; i < rounds; i++) {
      for (let r = 0; r < R; r++) settle(r);
      for (let r = R - 1; r >= 0; r--) settle(r);
    }
    for (const g of nets) for (const net of g) for (const p of net.pins) p.x = p.at();
    // Now that places are known, send each level link by the emptier side.
    for (const job of jobs) if (job.level) {
      for (const net of job.level) for (const p of net.pins) p.x = p.at();
      const cost = (net) => nets[net.g].reduce((s, o) => s + pairCost(net, o), 0) + (net.g === 0 || net.g === R ? 0.8 : 0) + (rowBand[net.g] !== rowBand[net.g - 1] ? 0.3 : 0);
      const pick = cost(job.level[0]) <= cost(job.level[1]) ? job.level[0] : job.level[1];
      job.nets.push(pick);
      nets[pick.g].push(pick);
    }
    return { slots, nets, jobs, sides, xOf, row, over, passes: passes.length };
  }

  const ends = (net) => { let a = Infinity, b = -Infinity; for (const p of net.pins) { if (p.x < a) a = p.x; if (p.x > b) b = p.x; } return [a, b]; };
  function pairCost(a, b) {
    const [a0, a1] = ends(a), [b0, b1] = ends(b);
    if (a0 > b1 || b0 > a1) return 0;
    let ab = 0, ba = 0;
    for (const p of a.pins) if (p.x > b0 + 1 && p.x < b1 - 1) { if (p.side === "foot") ab++; else ba++; }
    for (const p of b.pins) if (p.x > a0 + 1 && p.x < a1 - 1) { if (p.side === "head") ab++; else ba++; }
    return Math.min(ab, ba);
  }
  // The rule under which a band starts needs one stretch with no line through it,
  // wide enough for the band's title.
  const titleRoom = bands.map((b) => plateWidth(String(b.label || "").toUpperCase(), 11.5, { ls: 1.2 }) + 84);
  function untitled(at) {
    let n = 0;
    for (let g = 1; g < R; g++) if (rowBand[g] !== rowBand[g - 1]) {
      const xs = [left - 12, ...at.nets[g].flatMap((net) => net.pins.filter((p) => p.side === "head").map((p) => p.x)).sort((a, b) => a - b), right + 12];
      if (!xs.some((x, i) => i && x - xs[i - 1] >= titleRoom[rowBand[g]])) n++;
    }
    return n;
  }
  function score(state) {
    const at = place(state, 2);
    let cost = at.over > 0 ? 20 + at.over / 10 : 0;
    for (const g of at.nets) {
      for (let i = 0; i < g.length; i++) {
        const [a, b] = ends(g[i]);
        cost += (b - a) / 340;
        for (let j = i + 1; j < g.length; j++) cost += pairCost(g[i], g[j]);
      }
      if (g.length > 7) cost += (g.length - 7) * 0.3;
    }
    // A row that has emptied is taken out, which leaves more room for the rest.
    for (const units of state) if (!units.length) cost -= 0.5;
    cost += untitled(at) * 2.5 + at.passes * 0.22 - at.sides.length * 0.35;
    for (const units of state) for (let i = 1; i < units.length; i++) if (rank(units[i][0]) < rank(units[i - 1][0])) cost += 0.45;
    for (const j of at.jobs) {
      // Brothers and sisters, and the two of a couple, read best on one row.
      const kids = j.f.union ? j.f.union.children : DOWN.has(j.f.links[0].kind) ? j.f.links.map((l) => l.to) : [];
      cost += (new Set(kids.map((id) => at.row.get(id))).size - 1 || 0) * (kids.length ? 0.7 : 0);
      if (!kids.length || j.bridge) cost += j.ends.filter((t) => t.row !== j.root.row && !kids.includes(t.id)).length * 0.6;
    }
    for (const [id, p] of Object.entries(pins)) if (p.x !== undefined && at.row.has(id)) cost += Math.abs(at.xOf(id) - (left + p.x * W)) / 120;
    return cost;
  }

  // Shuffle units along their rows, and between the rows of one band where descent
  // allows, keeping what crosses less and forgetting what does not help.
  const rand = chance(seed), pick = (n) => Math.floor(rand() * n);
  const lawful = (state) => { const row = new Map(state.flatMap((units, r) => units.flat().map((id) => [id, r]))); return made.falls.every(([a, b]) => row.get(a) < row.get(b) || bandOf.get(a) > bandOf.get(b) || rowPins[a] !== undefined || rowPins[b] !== undefined); };
  function search(state) {
    let now = score(state), best = { state, cost: now };
    const steps = Math.round(2600 * effort);
    for (let i = 0; i < steps; i++) {
      const heat = 1.6 * (1 - i / steps) ** 2 + 0.02, r = pick(R), units = state[r];
      if (!units.length) continue;
      let next = null;
      const k = pick(units.length), roll = rand();
      if (roll < 0.62 && units.length > 1) {
        const to = roll < 0.3 ? Math.min(units.length - 1, Math.max(0, k + (rand() < 0.5 ? -1 : 1))) : pick(units.length);
        if (to !== k) next = state.with(r, units.toSpliced(k, 1).toSpliced(to, 0, units[k]));
      } else if (roll < 0.78 && units[k].length > 1) next = state.with(r, units.with(k, units[k].toReversed()));
      else if (roll >= 0.78) {
        const q = r + (rand() < 0.5 ? -1 : 1);
        if (state[q] && rowBand[q] === rowBand[r] && units[k].every((id) => rowPins[id] === undefined)) {
          next = state.with(r, units.toSpliced(k, 1)).with(q, state[q].toSpliced(pick(state[q].length + 1), 0, units[k]));
          if (!lawful(next)) next = null;
        }
      }
      if (!next) continue;
      const cost = score(next);
      if (cost <= now || rand() < Math.exp((now - cost) / heat)) {
        state = next;
        now = cost;
        if (cost < best.cost - 1e-9) best = { state, cost };
      }
      if (i % 700 === 699 && now > best.cost + 1) { state = best.state; now = best.cost; }
    }
    return best;
  }

  // Search from several starts, draw each at the largest type the sheet has room
  // for, and keep the one that crosses least once its lines are really routed.
  let failed = "", kept = null;
  const start = made.rows.map((r) => unitsOf(r.ids).sort((a, b) => rank(a[0]) - rank(b[0])));
  for (let n = 0; n < runs; n++) {
    rowBand = allRows;
    R = rowBand.length;
    const found = search(n ? start.map((units) => units.map((u) => [rand(), u]).sort((a, b) => a[0] - b[0]).map(([, u]) => u)) : start);
    rowBand = allRows.filter((_, r) => found.state[r].length);
    state = found.state.filter((units) => units.length);
    R = state.length;
    const drawn = draw();
    if (!drawn) continue;
    drawn.worth = drawn.crossings + drawn.clashes * 20 + drawn.untitled * 8 + found.cost * 0.35 - drawn.scale * 4;
    if (!kept || drawn.worth < kept.worth) kept = drawn;
  }
  if (!kept) throw Error(`This tree does not fit on one sheet: ${failed}. Split it by lineage, or leave fewer people at rest`);
  return kept;

  function draw() {
    for (const scale of scales || [1.24, 1.2, 1.16, 1.12, 1.08, 1.04, 1]) {
      // A row with room to spare sets each epithet on one line, so the row is lower.
      card = new Map(state.flatMap((units) => {
        const ids = units.flat(), set = (broad) => ids.map((id) => [id, cardAt(byId.get(id), scale, broad)]), wideSet = set(true);
        return wideSet.reduce((sum, [, c]) => sum + c.w + GAP.couple, 0) < W * 0.8 ? wideSet : set(false);
      }));
      const at = place(state, 70);
      if (at.over > 0) { failed = `a row is ${Math.round(at.over)} units too wide`; continue; }
      const out = finish(at, scale);
      if (out) return { ...out, untitled: untitled(at) };
    }
    return null;
  }

  function finish(at, scale) {
    // A gap that a union drops through is a fixed pin; a card lets its pins slide.
    for (const g of at.nets) for (const net of g) for (const p of net.pins) if (p.id) p.card = { id: p.id, x: at.xOf(p.id), w: card.get(p.id).w };
    let gutters = at.nets.map((nets) => routeGutter(nets));
    // Where a line passes a row almost straight, take the kink out of it.
    for (let round = 0; round < 3; round++) {
      for (const [r, list] of at.slots.entries()) list.forEach((slot, i) => {
        if (!slot.pass) return;
        const [above, below] = [at.nets[r], at.nets[r + 1]].map((nets) => nets.find((n) => n.pins.some((p) => p.pass === slot)));
        const lo = i ? list[i - 1].x + list[i - 1].w / 2 + (list[i - 1].pass ? 7 : 10) : left, hi = i < list.length - 1 ? list[i + 1].x - list[i + 1].w / 2 - (list[i + 1].pass ? 7 : 10) : right;
        const to = [above, below].filter((n) => n?.pins.length === 2).map((n) => n.pins.find((p) => p.pass !== slot)).filter((p) => p && Math.abs(p.x - slot.x) > 0.5 && Math.abs(p.x - slot.x) < 26 && p.x >= lo && p.x <= hi).sort((a, b) => Math.abs(a.x - slot.x) - Math.abs(b.x - slot.x))[0];
        if (!to) return;
        slot.x = to.x;
        for (const net of [above, below]) for (const p of net.pins) if (p.pass === slot) p.x = to.x;
      });
      gutters = at.nets.map((nets) => routeGutter(nets));
    }
    const rowH = state.map((units) => Math.max(...units.flat().map((id) => card.get(id).h)));
    const STRIP = 27, starts = (g) => g < R && (g === 0 || rowBand[g] !== rowBand[g - 1]);
    const least = gutters.map(({ lanes }, g) => (g === R ? (lanes ? 12 + lanes * LANE : 0) : (g === 0 ? (lanes ? lanes * LANE + 12 : 0) : lanes ? 13 + (lanes - 1) * LANE + 14 : starts(g) ? 10 : 18)) + (starts(g) ? STRIP : 0));
    const spare = bottom - top - rowH.reduce((a, b) => a + b, 0) - least.reduce((a, b) => a + b, 0);
    if (spare < 0) { failed = `it is ${Math.round(-spare)} units too tall`; return null; }
    // Share the spare height between the gutters that carry lines.
    const open = least.map((_, g) => (g === 0 || g === R ? 0 : 1)), share = Math.min(46, spare / Math.max(1, open.reduce((a, b) => a + b, 0)));
    const height = least.map((h, g) => h + open[g] * share);
    let y = top + Math.max(0, (bottom - top - rowH.reduce((a, b) => a + b, 0) - height.reduce((a, b) => a + b, 0)) / 2);
    const rowY = [], strip = [], laneY = [];
    for (let g = 0; g <= R; g++) {
      const lanes = gutters[g].lanes, free = height[g] - (starts(g) ? STRIP : 0), pitch = lanes > 1 ? Math.min(20, (free - 27) / (lanes - 1)) : 0, from = y + (free - (lanes - 1) * pitch) / 2;
      laneY.push((k) => round(from + k * pitch));
      if (starts(g)) strip[g] = round(y + free);
      y += height[g];
      if (g < R) { rowY.push(round(y + rowH[g] / 2)); y += rowH[g]; }
    }
    const foot = y;
    const box = (id) => { const c = card.get(id); return { x: at.xOf(id) - c.w / 2, y: rowY[at.row.get(id)] - c.h / 2, w: c.w, h: c.h }; };
    const pinY = (net, p) => {
      if (p.pass) return null;
      if (p.root) return rowY[p.root.row];
      const b = box(p.id);
      return round(p.side === "foot" ? b.y + b.h : b.y);
    };
    const mid = (net) => { const g = net.g, a = g ? rowY[g - 1] + rowH[g - 1] / 2 : top, b = g < R ? rowY[g] - rowH[g] / 2 : foot; return round((a + b) / 2); };
    const lane = (net) => (net.lane === null ? mid(net) : laneY[net.g](net.lane));
    // The way from a job's root to one of its ends, gutter by gutter.
    const way = (job, id) => {
      const start = job.nets.find((n) => n.pins.some((p) => p.id === id && p !== n.pins[0]));
      const chain = [start];
      for (let first = start.pins[0]; first.pass; first = chain[0].pins[0]) chain.unshift(job.nets.find((n) => n.pins.some((p) => p.pass === first.pass && p !== first && n !== chain[0])));
      const pts = [[chain[0].pins[0].x, pinY(chain[0], chain[0].pins[0])]];
      for (const net of chain) {
        const out = net.pins.find((p) => p !== net.pins[0] && (net === start ? p.id === id : chain[chain.indexOf(net) + 1].pins[0].pass === p.pass && p.pass));
        pts.push([net.pins[0].x, lane(net)], [out.x, lane(net)]);
        if (net === start) pts.push([out.x, pinY(net, out)]);
      }
      return pts.map(([x, yy]) => [round(x), round(yy)]);
    };
    const jobOf = new Map(at.jobs.map((j) => [j.f.key, j]));
    const nodes = people.map((p) => ({ ...p, at: [round(at.xOf(p.id)), rowY[at.row.get(p.id)]], w: card.get(p.id).w, h: card.get(p.id).h, size: round(card.get(p.id).nameSize), generation: at.row.get(p.id) }));
    const inner = (pts) => (pts.length > 2 ? pts.slice(1, -1) : [[pts[0][0], round((pts[0][1] + pts.at(-1)[1]) / 2)]]);
    const outUnions = unions.map(({ _key, children, ...u }) => {
      const job = jobOf.get(_key), kids = children.length ? { children } : {};
      if (!job?.bridge) {
        const [a, b] = u.partners.map(box).sort((p, q) => p.x - q.x), spot = [round((a.x + a.w + b.x) / 2), rowY[at.row.get(u.partners[0])]];
        return { ...u, at: spot, ...kids, ...(children.length && { drops: children.map((id) => inner(way(job, id))) }) };
      }
      const upper = job.root.id, lower = u.partners.find((id) => id !== upper), leg = way(job, lower), level = leg.at(-2)[1], first = children.length ? way(job, children[0]) : null;
      // The knot is tied where the children leave the line between the partners.
      const [x0, x1] = [leg.at(-3)?.[0] ?? leg[0][0], leg.at(-2)[0]].sort((p, q) => p - q);
      const leaves = first?.findLast((p) => p[1] === level)?.[0];
      const knot = [round(leaves !== undefined ? Math.min(x1, Math.max(x0, leaves)) : (x0 + x1) / 2), level];
      const legs = u.partners.map((id) => (id === lower ? [leg.at(-2)] : leg.slice(1, -2).length ? leg.slice(1, -2) : [leg[1]]));
      return { ...u, at: knot, bridge: true, legs, ...kids, ...(children.length && { drops: children.map((id) => { const w = way(job, id), i = w.findIndex((p) => p[1] === level); return w.slice(i + 1, -1).length ? w.slice(i + 1, -1) : [[w.at(-1)[0], level]]; }) }) };
    });
    const beside = new Set(at.sides);
    const outLinks = links.map((l) => {
      if (beside.has(l)) return l;
      const job = jobOf.get([l.from, plateKind(l.kind), l.certainty || "canonical"].join("|"));
      return { ...l, via: inner(way(job, l.to)) };
    });
    const outBands = bands.map((b, i) => {
      const g = rowBand.indexOf(i);
      if (g < 0) return null;
      let end = g;
      while (rowBand[end] === i) end++;
      return { id: b.id, label: b.label, kind: b.kind || "generation", left: 28, right: 1372, top: strip[g], bottom: end < R ? strip[end] - 1 : Math.round(Math.max(foot, bottom)), ...(b.tint && { tint: b.tint }) };
    }).filter(Boolean);
    return {
      nodes, unions: outUnions, edges: outLinks, bands: outBands, notes, scale, rows: R, foot,
      crossings: gutters.reduce((s, g) => s + g.crossings, 0), clashes: gutters.reduce((s, g) => s + g.clashes, 0),
    };
  }
}

// The emptiest place on the sheet for a box of w by h, clear of every card, line
// and title, or null. The more air round it the better.
function findRoom(w, h, boxes, lines, area, air = 12) {
  const segs = lines.flatMap((l) => l.pts.slice(1).map((p, i) => [Math.min(l.pts[i][0], p[0]), Math.min(l.pts[i][1], p[1]), Math.max(l.pts[i][0], p[0]), Math.max(l.pts[i][1], p[1])]));
  const solid = [...boxes.map((b) => [b.x, b.y, b.x + b.w, b.y + b.h]), ...segs];
  let best = null;
  for (let y = area.y; y <= area.y + area.h - h; y += 6) for (let x = area.x; x <= area.x + area.w - w; x += 10) {
    let clear = 40;
    for (const [x0, y0, x1, y1] of solid) {
      const gap = Math.max(x0 - x - w, x - x1, y0 - y - h, y - y1);
      if (gap < clear) { clear = gap; if (clear < air) break; }
    }
    if (clear >= air && (!best || clear > best.clear)) best = { x, y, w, h, clear };
  }
  return best;
}

// A tinted strip behind each row, labelled. half is how far it reaches above and below the row.
const bands = (rows, labels, { left = 24, right = 1376, half = 60, tint } = {}) =>
  rows.map((y, i) => ({ id: "row-" + i, label: labels[i], left, right, top: y - half, bottom: y + half, kind: "generation", ...(tint && { tint }) }));
// The same strips as places.regions, so the reader can frame each of them.
const regions = (list) => Object.fromEntries(list.map((b) => [b.label, [b.left, b.top, b.right - b.left, b.bottom - b.top]]));

module.exports = { DOWN, tree, arrange, findRoom, bands, regions, isotonic, crosses, pierces };
