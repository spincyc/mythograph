// Shared by the compiler and reader. All the marks, including those outside
// the visible window, have the same identities in print and offline builds.
(() => {
  "use strict";
  const special = typeof module !== "undefined" && module.exports ? require("./source-figure") : _MR.sourceFigure;
  const names = { power: "Who holds power", lives: "War and home", feud: "Killings and silver", war: "Eighteen days", house: "House of Kuru", timeline: "Timeline", paths: "Route maps", atlas: "Atlas", routes: "Journeys", genealogy: "Genealogy",
    network: "Connections", chronology: "Chronology", words: "Concordance" };
  const types = { parent: "Parentage", union: "Partners", kin: "Kinship", descent: "Listed descent",
    bond: "Association", contrast: "Comparison", transmission: "Transfer", claim: "Contested" };

  // A view needs enough to show. Anything smaller stays readable as notes,
  // and a short family joins the other connections.
  const minimum = { atlas: 3, genealogy: 5, routes: 3, network: 4 };
  const relation = /\b(?:father|fatherhood|mother|parent|son|daughter|brother|sister|sibling|twin|ancestor|spouse|husband|wife)\b/i;
  const denied = /reject|fabricat|pose|passes off|cover|purported|propos|presents|requests|reports|addresses|understands|earlier birth/i;
  const familial = ({ kind, verb }) => ["parent", "union", "kin", "descent"].includes(kind) ||
    (kind === "claim" && relation.test(verb) && !denied.test(verb));

  function families(rows) {
    const root = new Map();
    const find = name => {
      if (!root.has(name)) root.set(name, name);
      while (root.get(name) !== name) name = root.get(name);
      return name;
    };
    for (const { a, b } of rows) root.set(find(b), find(a));
    const groups = new Map();
    for (const name of root.keys()) {
      const key = find(name);
      groups.set(key, [...groups.get(key) || [], name]);
    }
    return [...groups.values()].sort((a, b) => b.length - a.length);
  }

  function sort(data, listed) {
    const notes = {};
    if (listed) return { data: {}, notes: data };
    const set = (view, ready) => {
      if (!data[view] || ready) return;
      if (view === "genealogy") data.network = [...data.genealogy, ...data.network || []];
      else notes[view] = data[view];
      delete data[view];
    };
    const sites = new Set((data.atlas || []).filter(p => p.lon !== undefined).map(p => p.lon + "," + p.lat));
    set("atlas", sites.size >= minimum.atlas);
    set("routes", data.routes?.length >= minimum.routes);
    set("genealogy", data.genealogy && families(data.genealogy)[0].length >= minimum.genealogy);
    set("network", data.network?.length >= minimum.network);
    return { data, notes };
  }

  function shelve(aid, listed) {
    const data = {};
    const add = (view, item) => (data[view] ??= []).push(item);
    for (const view of Object.keys(special.rows)) if (aid[view]) data[view] = special.rows[view](aid[view]);
    for (const [meta, label, detail, ref, place, form] of aid.events)
      add("timeline", { meta, label, detail, refs: [ref], place, form });
    for (const [label, meta, detail, ref, lon, lat] of aid.places || []) {
      const pin = aid.locationRefs?.[label];
      add("atlas", { meta, label, detail, refs: pin ? [ref, pin] : [ref], lon, lat });
    }
    for (const [meta, a, b, detail, ref] of aid.routes || [])
      add("routes", { meta, label: a + " → " + b, a, b, detail, refs: [ref] });
    for (const [a, verb, b, detail, ref, kind] of aid.links || [])
      add(familial({ kind, verb }) ? "genealogy" : "network",
        { meta: types[kind], label: a + " · " + verb + " · " + b, a, b, kind, verb, detail, refs: [ref] });
    for (const [sheet, bi, ri, title, label, time, detail, refs, stops, breaks] of aid.paths || [])
      add("paths", { sheet, bi, ri, meta: title + " · " + time, label, detail, refs, stops, breaks });
    for (const [meta, label, note, refs, event, locator, certainty, track] of aid.chronology || [])
      add("chronology", { meta, label, refs, event, detail: locator + " · " + note, form: certainty, track });
    if (aid.words) {
      const byVerse = new Map();
      for (const [word, hits] of aid.words) for (const [index, cv] of hits) {
        if (!byVerse.has(index)) byVerse.set(index, { index, cv, hits: [] });
        byVerse.get(index).hits.push(word);
      }
      for (const { index, cv, hits } of [...byVerse.values()].sort((a, b) => a.index - b.index))
        add("words", { meta: cv, label: hits.join(" · "), index, refs: [1],
          detail: "Each word is counted once in this verse, including when it recurs." });
    }
    if (aid.frequency) {
      const { unit, counts } = aid.frequency;
      const terms = Object.keys(counts);
      const size = counts[terms[0]].length;
      for (let i = 0; i < size; i++) {
        const detail = terms.map(t => t + " × " + counts[t][i]).join("  ·  ");
        add("words", { meta: unit + " " + (i + 1), label: detail, index: i, refs: [1],
          detail: "Exact occurrences in unit " + (i + 1) + " of " + size + " in this edition. Raw counts depend on section length." });
      }
    }
    const result = sort(data, listed);
    // Inserting an unrelated row or editing its note leaves links intact.
    for (const rows of [...Object.values(result.data), ...Object.values(result.notes)]) {
      const used = new Set();
      for (const row of rows) {
        let hash = 2166136261;
        const value = row.event || (row.sheet
          ? JSON.stringify([row.sheet, row.meta, row.label]) : JSON.stringify([row.meta, row.label]));
        for (let i = 0; i < value.length; i++) hash = Math.imul(hash ^ value.charCodeAt(i), 16777619);
        const key = (hash >>> 0).toString(36);
        let i = 0;
        row.key = key;
        while (used.has(row.key)) row.key = key + "-" + (++i);
        used.add(row.key);
      }
    }
    return result;
  }
  const tables = aid => shelve(aid).data;

  const pine = "#163f3b", teal = "#206b62", blue = "#436385", copper = "#a24226",
    gold = "#91672a", rule = "#bdcabb", light = "#f9f6ed", wash = "#e5ede3", sea = "#cde2e2";
  const inks = [teal, copper, blue, gold];
  const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
  const path = (d, ink = rule, width = 1, more = "") =>
    `<path d="${d}" stroke="${ink}" stroke-width="${width}" fill="none" ${more}/>`;
  const rect = (x, y, w, h, fill, stroke = "none", r = 0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" rx="${r}"/>`;
  const dot = (x, y, r, fill, stroke = "none") =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
  function text(x, y, value, size = 14, color = pine, width = 500, align = "start", bold = false, serif = false) {
    const weight = bold ? 700 : 400;
    let s = "", length = 0;
    for (const ch of String(value)) {
      length += size * (/[.,!ilt :’·]/.test(ch) ? .34 : /[MW@]|[^\x00-\u036f]/.test(ch) ? .96 : .66);
      if (length > width - size) { s += "…"; break; }
      s += ch;
    }
    return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${align}" font-family="${serif ? "Georgia,serif" : "system-ui,sans-serif"}">${esc(s)}</text>`;
  }
  const mid = (x, y, value, size, ink, w, bold) => text(x, y, value, size, ink, w, "middle", bold);
  function hit(view, rows, i, content, selected) {
    const { meta, label } = rows[i];
    const desc = esc(meta + " · " + label);
    return `<g data-view="${view}" data-point="${i}" role="button" tabindex="${selected ? 0 : -1}" aria-label="${desc}" aria-pressed="${selected}"><title>${desc}</title>${content}</g>`;
  }
  const kit = { path, rect, dot, text, mid, hit, esc, ink: { pine, teal, copper, rule, light } };
  const startAt = (n, current, size) => Math.max(0, Math.min(n - size, current - Math.floor(size / 2)));
  const arrow = (x, y, color) => `<path d="M${x - 4} ${y - 8}l4 8 4 -8Z" fill="${color}"/>`;

  // A line is reading order here. Only the separately curated chronology
  // transports the reader to a dated, segmented time axis.
  function sequence({ view, rows, i, w, small }) {
    const places = [...new Set(rows.map(r => r.place).filter(Boolean))];
    const n = rows.length, size = Math.min(n, small ? 6 : 8), start = startAt(n, i, size);
    const step = small ? 57 : 45, x = small ? 33 : 48;
    const h = 80 + step * size;
    const chrono = view === "chronology";
    let ink = path(`M${x} 52V${h - 28}`, teal, 2);
    const pos = j => 20 + j * (w - 40) / n;
    for (let j = 0; j < n; j++) {
      const row = rows[j];
      const tone = row.place ? inks[places.indexOf(row.place) % 4] : teal;
      ink += hit(view, rows, j, rect(pos(j), 9, (w - 40) / n, 24, "transparent") +
        rect(pos(j), j === i ? 9 : 14, Math.max(.7, (w - 40) / n - 1), j === i ? 24 : 14,
          j === i ? copper : j >= start && j < start + size ? tone : rule), false);
    }
    for (let j = start; j < start + size; j++) {
      const { label, meta, place, form, track } = rows[j];
      const y = 52 + (j - start + .5) * step, on = j === i;
      const color = on ? light : pine, note = on ? "#f4d393" : teal;
      const a = small ? x + 23 : x + 27, b = small ? a : 251;
      const band = on ? pine : j % 2 ? wash : light;
      const stripe = place ? inks[places.indexOf(place) % 4] : teal;
      let line = rect(x + 18, y - step / 2 + 1, w - x - 30, step - 2, band, "none", 5) +
        dot(x, y, 15, on ? copper : light, on ? copper : stripe) + mid(x, y + 4, j + 1, 12, on ? light : stripe, 39, true);
      if (small) {
        line += text(a + 4, y - 6, [meta, place || form].filter(Boolean).join(" · "), 12, note, w - a - 23, "start", true) +
          text(a + 4, y + 14, label, 16, color, w - a - 20, "start", true, true);
      } else {
        const [first, ...tail] = meta.split(" · ");
        const sub = tail.join(" · ") || place || form || "";
        line += text(a, y - (sub ? 2 : -4), first, 13, note, b - a - 15, "start", true) +
          text(a, y + 13, sub, 11, note, b - a - 14) +
          text(b, y + 5, label, 17, color, w - b - 23, "start", true, true);
        if (chrono && track) line += `<desc>${esc(track)}</desc>`;
      }
      ink += hit(view, rows, j, line, on);
    }
    return { ink, h, legend: chrono ? "Chart order · see the full sheet for date scales" : "Sequence in the record · equal steps" };
  }

  // Repeated calls use the same station. Allocate a separate lane to
  // overlapping spans, including round trips and two-way correspondence.
  function journeys({ view, rows, i, w, small }) {
    const capacity = small ? 7 : 10;
    const window = new Set([i]), stops = new Set([rows[i].a, rows[i].b]);
    for (let offset = 1; offset < rows.length && window.size < 11; offset++) {
      for (const j of [i - offset, i + offset]) {
        const edge = rows[j];
        if (!edge || window.size === 11) continue;
        const size = new Set([...stops, edge.a, edge.b]).size;
        if (size > capacity || (!window.has(j - 1) && !window.has(j + 1))) continue;
        stops.add(edge.a);
        stops.add(edge.b);
        window.add(j);
      }
      if (!window.has(i - offset) && !window.has(i + offset)) break;
    }
    const ids = [...window].sort((a, b) => a - b);
    const stations = [...new Set(ids.flatMap(j => [rows[j].a, rows[j].b]))];
    const travelers = [...new Set(rows.map(r => r.meta))];
    const step = small ? 53 : 43, h = stations.length * step + 78;
    const left = small ? 159 : 330;
    const pos = name => 51 + stations.indexOf(name) * step;
    const lanes = [];
    const lines = ids.map(j => {
      const { a, b } = rows[j], y = pos(a), z = pos(b);
      const lo = Math.min(y, z), hi = Math.max(y, z);
      let lane = lanes.findIndex(last => last.every(([u, v]) => u > hi || v < lo));
      if (lane === -1) { lane = lanes.length; lanes.push([]); }
      lanes[lane].push([lo, hi]);
      return { j, lane, y, z };
    });
    let ink = text(18, 20, rows[i].meta, 14, copper, w - 36, "start", true);
    for (const [k, station] of stations.entries()) {
      const y = pos(station);
      const active = rows[i].a === station || rows[i].b === station;
      const j = active ? i : ids.find(j => rows[j].a === station || rows[j].b === station);
      ink += hit(view, rows, j, rect(12, y - step / 2 + 2, w - 24, step - 4, active ? wash : light, "none", 4) +
        text(20, y + 5, station, small ? 13 : 16, active ? pine : teal, left - 35, "start", true, true) +
        dot(left, y, 5, active ? copper : light, active ? copper : teal), false);
    }
    for (const { j, lane, y, z } of lines.sort((a, b) => (a.j === i) - (b.j === i))) {
      const on = j === i, tone = on ? copper : [teal, blue, gold][travelers.indexOf(rows[j].meta) % 3];
      const x = left + 25 + (w - left - 54) * (lane + .5) / lanes.length;
      const start = y - 6, end = z + 6;
      const line = `M${left + 8} ${start}H${x - 5}Q${x} ${start} ${x} ${start + Math.sign(end - start) * 5}V${end - Math.sign(end - start) * 5}Q${x} ${end} ${x - 5} ${end}H${left + 8}m7 -4l-7 4 7 4`;
      const cy = (start + end) / 2;
      ink += hit(view, rows, j, path(line, "transparent", 12) +
        path(line, tone, on ? 2.8 : 1.5) + dot(left + 8, start, 2.7, tone) +
        dot(x, cy, 11, on ? copper : light, tone) + mid(x, cy + 4, j + 1, 11, on ? light : tone, 29, true), on);
    }
    return { ink, h, legend: "Legs " + (ids[0] + 1) + "–" + (ids.at(-1) + 1) + " · ● departure   ← arrival" };
  }

  // Names are never shortened on a card. Wrap them and let the card grow.
  function wrap(value, size, width) {
    const measure = s => [...s].reduce((n, ch) => n + size *
      (/[.,!ijlt :’·]/.test(ch) ? .37 : /[MWmw@]|[^\x00-\u036f\u2010-\u2027]/.test(ch) ? 1 : /[A-Z]/.test(ch) ? .76 : .67), 0);
    const lines = [""];
    for (let word of String(value).split(" ")) {
      const next = lines.at(-1) ? lines.at(-1) + " " + word : word;
      if (measure(next) <= width) { lines[lines.length - 1] = next; continue; }
      if (lines.at(-1)) lines.push("");
      while (measure(word) > width && [...word].length > 1) {
        let n = [...word].length - 1;
        while (n > 1 && measure([...word].slice(0, n).join("")) > width) n--;
        lines[lines.length - 1] = [...word].slice(0, n).join("");
        lines.push("");
        word = [...word].slice(n).join("");
      }
      lines[lines.length - 1] = word;
    }
    return lines;
  }
  function plaque(name, width, small) {
    const [label, ...rest] = name.split(" · ");
    const size = small ? 12 : 13;
    const lines = wrap(label, size, width - 14).map(s => [s, size, true]);
    if (rest.length) lines.push(...wrap(rest.join(" · "), 11, width - 14).map(s => [s, 11, false]));
    return { lines, height: Math.max(40, lines.length * 15 + 14) };
  }
  const card = (x, y, width, height, lines, on) => rect(x - width / 2, y - height / 2, width, height, on ? pine : light, on ? pine : teal, 5) +
    lines.map(([s, size, bold], k) => `<text x="${x}" y="${y - lines.length * 7.5 + k * 15 + 11.5}" fill="${on ? light : bold ? pine : teal}" font-size="${size}" font-weight="${bold ? 700 : 400}" text-anchor="middle" font-family="system-ui,sans-serif">${esc(s)}</text>`).join("");

  // How many generations the second name stands below the first.
  function descent({ kind, verb }) {
    if (kind === "parent" || kind === "descent") return 1;
    if (kind === "union") return 0;
    if (/^(?:is |the |called )*(?:son|nephew|niece|stepson|descend)/i.test(verb)) return -1;
    if (/grand(?:child|son|daughter)/i.test(verb)) return -2;
    if (/great-grand/i.test(verb)) return 3;
    if (/grand|great-(?:uncle|aunt)/i.test(verb)) return 2;
    if (/brother|sister|sibling|twin|cousin|co-parent|shares|spouse|husband|wife/i.test(verb)) return 0;
    return /father|mother|parent|uncle|aunt|ancest|forebear|raises|adopts|foster|nephew|include|daughter|sons?\b/i.test(verb) ? 1 : 0;
  }
  const soft = ({ kind, verb }) => kind !== "parent" || /adopt|foster|rais|oath|dynast|divine/i.test(verb);

  // Assign generations, then order each one to shorten and uncross its lines.
  // Positions with a minimum gap are a least-squares isotonic regression.
  function pedigree(rows, members, small) {
    const links = rows.map((row, j) => ({ ...row, j })).filter(r => members.has(r.a) && r.a !== r.b);
    const root = new Map(), shift = new Map();
    for (const name of members) { root.set(name, name); shift.set(name, 0); }
    const find = name => {
      let d = 0;
      while (root.get(name) !== name) { d += shift.get(name); name = root.get(name); }
      return [name, d];
    };
    const children = new Map(), down = [];
    const reaches = (from, to) => from === to || (children.get(from) || []).some(n => reaches(n, to));
    const priority = r => r.kind === "parent" ? 0 : r.kind === "descent" ? 1 : r.kind === "union" ? 2 : descent(r) ? 4 : 3;
    for (const r of [...links].sort((a, b) => priority(a) - priority(b))) {
      if (priority(r) < 2 && !reaches(r.b, r.a)) {
        children.set(r.a, [...children.get(r.a) || [], r.b]);
        down.push(r);
      }
      const [p, d] = find(r.a), [q, e] = find(r.b);
      if (p !== q) { root.set(q, p); shift.set(q, d + descent(r) - e); }
    }
    const level = new Map([...members].map(name => [name, find(name)[1]]));
    const descended = new Set(down.map(r => r.b));
    const unions = links.filter(r => r.kind === "union");
    for (let pass = 0, moved = true; moved && pass < members.size; pass++) {
      moved = false;
      const lower = (name, to) => { if (level.get(name) < to) { level.set(name, to); moved = true; } };
      for (const { a, b } of down) lower(b, level.get(a) + 1);
      for (const { a, b } of unions) {
        if (!descended.has(a)) lower(a, level.get(b));
        if (!descended.has(b)) lower(b, level.get(a));
      }
    }
    const ranks = [...new Set(level.values())].sort((a, b) => a - b);
    for (const [name, n] of level) level.set(name, ranks.indexOf(n));

    // Children with the same recorded parents hang from one bracket.
    const brackets = new Map();
    const partners = (a, b) => unions.some(r => (r.a === a && r.b === b) || (r.a === b && r.b === a));
    for (const child of members) {
      const born = down.filter(r => r.b === child);
      const strict = [...new Set(born.filter(r => !soft(r)).map(r => r.a))];
      const sets = strict.length > 2 ? strict.map(p => [p]) : strict.length ? [strict] : [];
      if (strict.length > 2) {
        const pair = strict.flatMap((a, k) => strict.slice(k + 1).map(b => [a, b])).find(([a, b]) => partners(a, b));
        if (pair) sets.splice(0, sets.length, pair, ...strict.filter(p => !pair.includes(p)).map(p => [p]));
      }
      for (const [parents, dashed] of [...sets.map(p => [p, false]),
        ...[...new Set(born.filter(soft).map(r => r.a))].filter(p => !strict.includes(p)).map(p => [[p], true])]) {
        const key = JSON.stringify([[...parents].sort(), dashed]);
        if (!brackets.has(key)) brackets.set(key, { parents, dashed, children: [] });
        brackets.get(key).children.push(child);
      }
    }
    const width = small ? 108 : 132;
    const people = new Map([...members].map(name => [name, { level: level.get(name), width, x: 0, ...plaque(name, width, small) }]));
    const height = Math.max(...[...people.values()].map(p => p.height));
    const nodes = new Map(people), segments = [];
    for (const [key, f] of brackets) {
      const base = Math.max(...f.parents.map(p => level.get(p)));
      const last = Math.max(...f.children.map(c => level.get(c)));
      let tops = f.parents;
      for (let g = base; g < last; g++) {
        const bottoms = f.children.filter(c => level.get(c) === g + 1);
        if (last > g + 1) {
          const via = key + g;
          nodes.set(via, { level: g + 1, width: 8, x: 0 });
          bottoms.push(via);
        }
        segments.push({ gap: g, tops, bottoms, f });
        tops = [bottoms.at(-1)];
      }
    }

    // Partners and co-parents stay side by side.
    const beside = new Map();
    const tie = (a, b) => {
      if (level.get(a) !== level.get(b)) return;
      for (const [p, q] of [[a, b], [b, a]]) beside.set(p, new Set([...beside.get(p) || [], q]));
    };
    for (const { a, b } of unions) tie(a, b);
    for (const { parents: [a, b] } of brackets.values()) if (b) tie(a, b);
    const akin = new Map();
    for (const r of links) if (level.get(r.a) === level.get(r.b)) for (const [p, q] of [[r.a, r.b], [r.b, r.a]])
      akin.set(p, [...akin.get(p) || [], q]);
    const layers = ranks.map(() => []);
    const seated = new Set();
    const place = name => {
      if (seated.has(name)) return;
      const couple = [name];
      seated.add(name);
      for (let k = 0; k < couple.length; k++) for (const other of beside.get(couple[k]) || []) {
        if (seated.has(other)) continue;
        seated.add(other);
        if (couple.indexOf(couple[k]) === 0 && couple.length > 1) { couple.unshift(other); k++; }
        else couple.push(other);
      }
      layers[nodes.get(name).level].push(couple);
      for (const s of segments) if (s.tops.some(t => couple.includes(t))) s.bottoms.forEach(place);
      for (const n of couple) for (const other of akin.get(n) || []) place(other);
    };
    for (const name of members) if (!descended.has(name)) place(name);
    for (const name of nodes.keys()) place(name);

    const x = name => nodes.get(name).x;
    const mean = values => values.reduce((a, b) => a + b, 0) / values.length;
    const above = new Map(), below = new Map();
    for (const s of segments) {
      for (const b of s.bottoms) above.set(b, [...above.get(b) || [], s.tops]);
      for (const t of s.tops) below.set(t, [...below.get(t) || [], s.bottoms]);
    }
    const pull = (name, map) => map.has(name) ? mean(map.get(name).map(set => mean(set.map(x)))) : undefined;
    function settle(layer, want) {
      const row = layer.flat();
      const offsets = [0];
      for (let k = 1; k < row.length; k++) {
        const near = beside.get(row[k])?.has(row[k - 1]);
        offsets[k] = offsets[k - 1] + (nodes.get(row[k]).width + nodes.get(row[k - 1]).width) / 2 + (near ? 22 : 16);
      }
      const pools = [];
      row.forEach((name, k) => {
        const goal = want(name), near = beside.get(name);
        const weight = goal !== undefined ? 1 : near ? .3 : .02;
        pools.push({ sum: ((goal ?? (near ? mean([...near].map(x)) : x(name))) - offsets[k]) * weight, weight, size: 1 });
        while (pools.length > 1 && pools.at(-2).sum / pools.at(-2).weight > pools.at(-1).sum / pools.at(-1).weight) {
          const { sum, weight, size } = pools.pop();
          const last = pools.at(-1);
          last.sum += sum; last.weight += weight; last.size += size;
        }
      });
      let k = 0;
      for (const { sum, weight, size } of pools) for (let n = 0; n < size; n++, k++) nodes.get(row[k]).x = sum / weight + offsets[k];
    }
    const crossings = () => {
      let count = 0;
      for (let g = 0; g < layers.length; g++) {
        const pairs = segments.filter(s => s.gap === g).flatMap(s => s.bottoms.map(b => [mean(s.tops.map(x)), x(b)]));
        pairs.forEach(([a, b], k) => { for (const [c, d] of pairs.slice(k + 1)) if ((a - c) * (b - d) < -1) count++; });
      }
      return count;
    };
    const snapshot = () => ({ score: crossings(), order: layers.map(layer => layer.map(c => [...c])) });
    for (const layer of layers) settle(layer, () => undefined);
    let best = snapshot();
    for (let sweep = 0; sweep < 14; sweep++) {
      const map = sweep % 2 ? below : above;
      for (const layer of sweep % 2 ? [...layers].reverse() : layers) {
        const goal = new Map(layer.map(couple => {
          const goals = couple.map(n => pull(n, map)).filter(v => v !== undefined);
          const near = couple.flatMap(n => akin.get(n) || []).filter(n => !couple.includes(n));
          return [couple, goals.length ? mean(goals) : mean((near.length ? near : couple).map(x))];
        }));
        layer.sort((a, b) => goal.get(a) - goal.get(b));
        for (const couple of layer) {
          const ends = [pull(couple[0], map), pull(couple.at(-1), map)];
          if (ends[0] !== undefined && ends[1] !== undefined && ends[0] > ends[1] + 1) couple.reverse();
        }
        settle(layer, n => pull(n, map));
      }
      const now = snapshot();
      if (now.score < best.score) best = now;
    }
    best.order.forEach((layer, k) => { layers[k] = layer; });
    for (const layer of layers) settle(layer, () => undefined);
    for (let pass = 0; pass < 24; pass++) {
      const map = pass % 2 ? below : above;
      for (const layer of pass % 2 ? [...layers].reverse() : layers) settle(layer, n => pull(n, map));
    }
    for (const layer of layers) settle(layer, n => {
      const pulls = [pull(n, above), pull(n, below)].filter(v => v !== undefined);
      return pulls.length ? mean(pulls) : undefined;
    });
    // Close up any stretch that only connecting lines would cross.
    let reach = -Infinity, slack = 0;
    for (const n of [...nodes.values()].sort((a, b) => (a.x - a.width / 2) - (b.x - b.width / 2))) {
      const start = n.x - n.width / 2, end = n.x + n.width / 2;
      if (reach > -Infinity) slack += Math.max(0, start - reach - 30);
      reach = Math.max(reach, end);
      n.x -= slack;
    }
    // Several parent sets meet one person at separate points on the card.
    const port = (name, s, side) => {
      const all = segments.filter(t => t[side].includes(name));
      return people.has(name) ? (all.indexOf(s) - (all.length - 1) / 2) * Math.min(16, 90 / all.length) : 0;
    };
    for (const s of segments) {
      s.up = s.tops.map(n => port(n, s, "tops"));
      s.low = new Map(s.bottoms.map(n => [n, port(n, s, "bottoms")]));
    }
    const left = Math.min(...[...nodes.values()].map(n => n.x - n.width / 2));
    const right = Math.max(...[...nodes.values()].map(n => n.x + n.width / 2));
    const index = new Map(layers.flatMap(layer => layer.flat().map((name, k) => [name, k])));
    return { links, people, nodes, segments, brackets, height, left, right, index, depth: layers.length };
  }

  // Everyone joined to the selected pair appears, however wide the family.
  // The reader scrolls across it and the exported drawing is complete.
  const charts = new WeakMap();
  function family({ view, rows, i, w, small }) {
    if (!charts.has(rows)) charts.set(rows, { groups: families(rows), plans: new Map() });
    const { groups, plans } = charts.get(rows);
    const number = groups.findIndex(names => names.includes(rows[i].a));
    const key = number + (small ? "s" : "");
    if (!plans.has(key)) plans.set(key, pedigree(rows, new Set(groups[number]), small));
    const { links, people, nodes, segments, brackets, height, left, right, index, depth } = plans.get(key);
    const width = Math.max(w, right - left + 36);
    const dx = (width - right - left) / 2;
    const x = name => nodes.get(name).x + dx;

    // Pack overlapping brackets and arcs into their own lanes.
    const pack = items => {
      const lanes = [];
      for (const item of items.sort((a, b) => (a.hi - a.lo) - (b.hi - b.lo))) {
        let lane = lanes.findIndex(used => used.every(u => item.lo > u.hi + 6 || item.hi < u.lo - 6));
        if (lane < 0) lane = lanes.push([]) - 1;
        lanes[lane].push(item);
        item.lane = lane;
      }
      return lanes.length;
    };
    const joined = ({ parents: [a, b] }) => b && Math.abs(index.get(a) - index.get(b)) === 1 &&
      nodes.get(a).level === nodes.get(b).level && links.some(r => r.kind === "union" &&
        ((r.a === a && r.b === b) || (r.a === b && r.b === a)));
    for (const s of segments) {
      s.stems = s.tops === s.f.parents && joined(s.f) ? [mean2(x(s.tops[0]), x(s.tops[1]))] : s.tops.map((n, k) => x(n) + s.up[k]);
      const [only] = s.bottoms;
      if (s.bottoms.length === 1 && s.stems.length === 1 && Math.abs(s.stems[0] - x(only)) < 20) s.low.set(only, s.stems[0] - x(only));
      const reach = [...s.stems, ...s.bottoms.map(b => x(b) + s.low.get(b))];
      s.lo = Math.min(...reach);
      s.hi = Math.max(...reach);
    }
    const siblings = (a, b) => [...brackets.values()].some(f => f.children.includes(a) && f.children.includes(b));
    const ties = [];
    const seen = new Set();
    for (const r of links) {
      if (r.kind === "parent" || r.kind === "descent") continue;
      const pair = [r.a, r.b].sort().join("\n") + (r.kind === "union");
      if (r.j !== i && (seen.has(pair) || (r.kind !== "union" && siblings(r.a, r.b)))) continue;
      seen.add(pair);
      const p = nodes.get(r.a), q = nodes.get(r.b);
      const near = p.level === q.level && Math.abs(index.get(r.a) - index.get(r.b)) === 1;
      const [lo, hi] = [x(r.a), x(r.b)].sort((a, b) => a - b);
      ties.push({ ...r, near, flat: p.level === q.level, level: p.level, lo, hi });
    }
    const tops = [], gaps = [];
    let y = 46;
    for (let g = 0; g < depth; g++) {
      const arcs = pack(ties.filter(t => t.flat && !t.near && t.level === g));
      y += arcs * 9;
      tops[g] = y + height / 2;
      y += height;
      const here = segments.filter(s => s.gap === g);
      gaps[g] = { from: y, step: 9 };
      y += g === depth - 1 ? 18 : 34 + pack(here) * 9;
    }
    const h = y;
    const at = name => tops[nodes.get(name).level];
    const trunk = s => gaps[s.gap].from + 16 + s.lane * gaps[s.gap].step;
    const tones = [teal, blue, gold, "#6d4b74"];
    const query = (x, y, tone) => dot(x, y, 8, light, tone) + mid(x, y + 4, "?", 11, tone, 30, true);
    let ink = text(18, 24, rows[i].label, 14, copper, width - 36, "start", true), chosen = "";
    const selected = rows[i];
    [...brackets.values()].forEach((f, n) => {
      const tone = tones[n % tones.length], dash = f.dashed ? 'stroke-dasharray="5 4"' : "";
      for (const s of segments.filter(s => s.f === f)) {
        const lane = trunk(s);
        const stem = (u, k) => `M${u} ${s.stems.length < s.tops.length ? at(s.tops[0]) : at(s.tops[k]) + (people.has(s.tops[k]) ? height / 2 : -height / 2)}V${lane}`;
        ink += path(s.stems.map(stem).join("") + (s.hi - s.lo > .5 ? `M${s.lo} ${lane}H${s.hi}` : ""), tone, 1.6, dash);
        for (const b of s.bottoms) {
          const person = people.has(b);
          const d = `M${x(b) + s.low.get(b)} ${lane}V${at(b) + (person ? -height / 2 : height / 2)}`;
          const row = person && links.find(r => r.b === b && f.parents.includes(r.a) && (r.kind === "parent" || r.kind === "descent"));
          ink += row ? hit(view, rows, row.j, path(d, "transparent", 14) + path(d, tone, 1.6, dash), false) : path(d, tone, 1.6, dash);
        }
        if ((selected.kind === "parent" || selected.kind === "descent") && f.parents.includes(selected.a) && f.children.includes(selected.b)) {
          const target = nodes.get(selected.b).level;
          if (s.gap < target) {
            const u = s.stems[Math.max(0, s.stems.length < s.tops.length ? 0 : s.tops.indexOf(selected.a))];
            const b = s.gap + 1 === target ? selected.b : s.bottoms.at(-1);
            chosen += path(stem(u, Math.max(0, s.tops.indexOf(selected.a))) + `H${x(b) + s.low.get(b)}V${at(b) + (people.has(b) ? -height / 2 : height / 2)}`, copper, 3);
          }
        }
      }
    });
    for (const t of ties) {
      const on = t.j === i, union = t.kind === "union";
      const tone = on ? copper : union ? gold : blue;
      const a = x(t.a), b = x(t.b), y0 = at(t.a), y1 = at(t.b);
      const side = Math.sign(b - a) * nodes.get(t.a).width / 2;
      const top = y0 - height / 2, arc = top - 8 - (t.lane || 0) * 9;
      const d = t.near ? `M${a + side} ${y0}H${b - side}` : t.flat ? `M${a + side / 2} ${top}V${arc}H${b - side / 2}V${top}` :
        `M${a} ${y0 + Math.sign(y1 - y0) * height / 2}C${a} ${(y0 + y1) / 2} ${b} ${(y0 + y1) / 2} ${b} ${y1 - Math.sign(y1 - y0) * height / 2}`;
      const line = path(d, "transparent", 14) + (union ? path(d, tone, on ? 6 : 5) + path(d, light, on ? 1.5 : 2) :
        path(d, tone, on ? 3 : 1.5, 'stroke-dasharray="5 4"')) +
        (t.kind === "claim" ? query(t.flat ? (a + b) / 2 : b, t.near ? y0 : t.flat ? arc : y1 - Math.sign(y1 - y0) * (height / 2 + 10), tone) : "");
      if (on) chosen += line;
      else ink += hit(view, rows, t.j, line, false);
    }
    ink += chosen && hit(view, rows, i, chosen, false);
    for (const [name, p] of people) {
      const on = name === selected.a || name === selected.b;
      const own = links.find(r => r.b === name && r.kind === "parent") || links.find(r => r.a === name || r.b === name);
      ink += hit(view, rows, name === selected.a ? i : own.j, `<g data-person="${on ? "on" : ""}">${card(x(name), at(name), p.width, height, p.lines, on)}</g>`, name === selected.a);
    }
    const count = people.size + " people" + (groups.length > 1 ? " · family " + (number + 1) + " of " + groups.length : "");
    return { ink, h, width, legend: count + (small ? " · Partners ═ · Kin ╌" : "  ·  Partners ═  ·  Kin, adoption or listed line ╌  ·  Contested ?") };
  }
  const mean2 = (a, b) => (a + b) / 2;

  // Associations have no order of generations. Seat the nearest names first
  // and say how many more the index holds.
  function associates({ view, rows, i, w, small }) {
    const levels = new Map(), people = new Map(), edges = [];
    const capacity = small ? 2 : 4;
    function seat(name, level, j) {
      const members = levels.get(level) || [];
      if (members.length === capacity || (levels.size >= 5 && !members.length)) return false;
      levels.set(level, [...members, name]);
      people.set(name, { level, j });
      return true;
    }
    const first = rows[i];
    seat(first.a, 0, i);
    if (first.a !== first.b) seat(first.b, 1, i);
    const queue = [...people.keys()];
    for (const name of queue) {
      const { level } = people.get(name);
      rows.forEach(({ a, b }, j) => {
        if (a !== name && b !== name) return;
        const other = a === name ? b : a;
        if (!people.has(other) && seat(other, level + (a === name ? 1 : -1), j)) queue.push(other);
      });
    }
    const ranks = [...levels.keys()].sort((a, b) => a - b);
    for (const level of ranks) {
      const line = levels.get(level);
      const spacing = Math.min((w - 14) / line.length, w * .52);
      line.forEach((name, n) => {
        const width = Math.min(spacing - 18, small ? 158 : 196);
        Object.assign(people.get(name), { x: w / 2 + spacing * (n - (line.length - 1) / 2), width, ...plaque(name, width, small) });
      });
    }
    const height = Math.max(...[...people.values()].map(p => p.height));
    const step = height + (small ? 67 : 58);
    for (const p of people.values()) p.y = 66 + height / 2 + step * ranks.indexOf(p.level);
    const h = (ranks.length - 1) * step + height + 92;
    rows.forEach((row, j) => { if (people.has(row.a) && people.has(row.b) && row.a !== row.b) edges.push(j); });
    let ink = text(18, 24, first.label, 14, copper, w - 36, "start", true);
    for (const j of edges.sort((a, b) => (a === i) - (b === i))) {
      const { a, b, kind } = rows[j], on = j === i;
      const p = people.get(a), q = people.get(b);
      const color = on ? copper : kind === "union" ? gold : blue;
      const side = p.y === q.y, fall = Math.sign(q.y - p.y) * height / 2;
      const top = p.y - height / 2 - 12 - j % 3 * 6, m = (p.y + q.y) / 2;
      const d = side ? `M${p.x} ${p.y - height / 2}V${top}H${q.x}V${q.y - height / 2}` :
        `M${p.x} ${p.y + fall}C${p.x} ${m} ${q.x} ${m} ${q.x} ${q.y - fall}`;
      ink += hit(view, rows, j, path(d, "transparent", 14) +
        path(d, color, on ? 3 : 1.7, ["claim", "kin", "contrast", "descent"].includes(kind) ? 'stroke-dasharray="5 4"' : "") +
        (side ? dot((p.x + q.x) / 2, top, 3.5, color) : fall > 0 ? arrow(q.x, q.y - fall, color) : ""), false);
    }
    for (const [name, { x, y, width, lines, j }] of people)
      ink += hit(view, rows, j, card(x, y, width, height, lines, name === first.a || name === first.b), name === first.a);
    const all = families(rows).find(names => names.includes(first.a)).length;
    return { ink, h, legend: (people.size < all ? "Nearest " + people.size + " of " + all + " linked names" : "All " + all + " linked names") +
      " · comparison or claim ╌" };
  }

  // A place can recur many times, sometimes without a route. The columns
  // record appearances or directed legs, never inferred geographic distances.
  function setting({ view, rows, i, w, small, data }) {
    const scenes = data.timeline.filter(r => r.place);
    const legs = scenes.length ? [] : data.routes || [];
    const n = Math.min(rows.length, 9), step = 43, start = startAt(rows.length, i, n);
    const a = small ? 151 : 260, end = w - 27;
    const h = 68 + step * n;
    const roles = [...new Set(rows.map(r => r.meta))];
    const focus = rows[i].label;
    const cols = legs.length || scenes.length || roles.length;
    const pos = j => a + (end - a) * (j + .5) / cols;
    let ink = "", marks = "";
    const yAt = j => 46 + step * (j - start + .5);
    const visible = j => j >= start && j < start + n;
    const indices = new Map(rows.map(({ label }, j) => [label, j]));
    for (let j = start; j < start + n; j++) {
      const { label, meta } = rows[j], y = yAt(j);
      const c = j === i ? copper : pine;
      ink += hit(view, rows, j, rect(8, y - step / 2, w - 16, step, j === i ? "#f3e5d1" : j % 2 ? wash : light) +
        text(18, y - 1, label, small ? 13 : 16, c, a - 22, "start", true, true) +
        text(18, y + 14, meta, 11, teal, a - 22) + path(`M${a} ${y}H${end}`), j === i);
      if (!legs.length && !scenes.length)
        marks += dot(pos(roles.indexOf(meta)), y, 6, c);
    }
    for (let j = 0; j < cols; j++) {
      const x = pos(j);
      if (j % Math.max(1, Math.ceil(cols / (small ? 5 : 13))) === 0)
        ink += mid(x, 30, j + 1, 11, teal, 34) + path(`M${x} 37V${h - 18}`, rule, .65);
      if (legs.length) {
        const { a, b } = legs[j], p = indices.get(a), q = indices.get(b);
        if (!visible(p) && !visible(q)) continue;
        const tone = a === focus || b === focus ? copper : teal;
        const y = yAt(p), z = yAt(q);
        marks += hit("routes", legs, j, path(`M${x} ${Math.max(40, Math.min(h - 15, y))}V${Math.max(40, Math.min(h - 15, z))}`, tone, 2) +
          (visible(p) ? dot(x, y, 6, light, tone) : "") + (visible(q) ? dot(x, z, 4, tone) : ""), false);
      } else if (scenes.length) {
        const row = scenes[j], p = indices.get(row.place);
        if (visible(p)) marks += hit("timeline", data.timeline, data.timeline.indexOf(row),
          dot(x, yAt(p), 5, p === i ? copper : teal), false);
      }
    }
    return { ink: ink + marks, h, legend: legs.length ? "Route matrix · ○ from  ● to  ·  leg number" :
      scenes.length ? "Settings · scenes with a place in sequence" : "Setting index · columns group matching roles" };
  }
  const coasts = new WeakMap();
  function decode(land) {
    if (coasts.has(land)) return coasts.get(land);
    const rings = land.map(ring => {
      let x = 0, y = 0, minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (let j = 0; j < ring.length; j += 2) {
        x += ring[j];
        y += ring[j + 1];
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
      return { d: "m" + ring.join(" ") + "z", minX, minY, maxX, maxY };
    });
    coasts.set(land, rings);
    return rings;
  }

  function geography(ctx) {
    const { view, rows, i, w, small, land, data, zoom } = ctx;
    if (!land || rows[i].lon === undefined || ctx.matrix) return setting(ctx);
    const points = rows.filter(r => r.lon !== undefined);
    const h = small ? 420 : 452;
    // Cut the globe in its widest empty longitude interval.
    const longitudes = points.map(p => p.lon).sort((a, b) => a - b);
    let cut = longitudes[0], gap = cut + 360 - longitudes.at(-1);
    for (let j = 1; j < points.length; j++) {
      const d = longitudes[j] - longitudes[j - 1];
      if (d > gap) { cut = longitudes[j]; gap = d; }
    }
    const west = cut, east = cut + 360 - gap;
    const latitudes = points.map(p => p.lat);
    const south = Math.min(...latitudes), north = Math.max(...latitudes);
    const midY = (south + north) / 2;
    const wrap = x => x < cut ? x + 360 : x;
    const cos = Math.max(.08, Math.cos(midY * Math.PI / 180));
    const scale = Math.min((w - 104) / Math.max(.02, (east - west) * cos),
      (h - 106) / Math.max(.02, north - south)) * 2 ** zoom;
    const cx = zoom ? wrap(rows[i].lon) : (west + east) / 2;
    const cy = zoom ? rows[i].lat : midY;
    const x = lon => w / 2 + (lon - cx) * scale * cos;
    const y = lat => h / 2 - (lat - cy) * scale;
    const offset = lon => lon - 360 * Math.round((lon - cx) / 360);
    let ink = rect(0, 0, w, h, sea);
    const coast = decode(land);
    for (const shift of [-360, 0, 360, 720]) {
      const rings = coast.filter(r => x(r.maxX / 100 + shift) >= 0 && x(r.minX / 100 + shift) <= w &&
        y(r.minY / 100) >= 0 && y(r.maxY / 100) <= h);
      if (rings.length) ink += `<g transform="translate(${x(shift)} ${y(0)}) scale(${scale * cos / 100} ${-scale / 100})" fill="#f3efd9" stroke="#8d9e82" stroke-width="${70 / scale}">` +
        rings.map(r => `<path d="${r.d}"/>`).join("") + "</g>";
    }
    const spacing = distance => {
      const f = 10 ** Math.floor(Math.log10(distance));
      return [1, 2, 5, 10].find(n => n * f >= distance) * f;
    };
    const dx = spacing(74 / (scale * cos)), dy = spacing(63 / scale);
    for (let t = Math.floor((cx - w / 2 / (scale * cos)) / dx) * dx; x(t) < w; t += dx) {
      const degrees = (t + 900) % 360 - 180;
      ink += path(`M${x(t)} 0V${h}`, "#739790", .45);
      if (x(t) >= 28 && x(t) < w - 28) ink += mid(x(t), 13, +degrees.toFixed(4) + "°", 10, pine, 74);
    }
    for (let t = Math.floor((cy - h / 2 / scale) / dy) * dy; y(t) > 0; t += dy) {
      if (Math.abs(t) <= 90) ink += path(`M0 ${y(t)}H${w}`, "#739790", .45) +
        text(4, y(t) - 3, +t.toFixed(4) + "°", 10, pine);
    }
    const sites = new Map(points.map(p => [p.label, [x(offset(p.lon)), y(p.lat)]]));
    let legs = "";
    const active = rows[i].label;
    for (const { a, b } of data.routes || []) {
      if (!sites.has(a) || !sites.has(b)) continue;
      const [u, v] = sites.get(a), [s, t] = sites.get(b);
      if (Math.abs(s - u) > scale * cos * 180 || (u === s && t === v)) continue;
      const color = a === active || b === active ? copper : teal;
      const angle = Math.atan2(t - v, s - u) * 180 / Math.PI;
      legs += path(`M${u} ${v}L${s} ${t}`, color, 1.7, 'stroke-dasharray="5 3"') +
        `<path d="M-5 -4L5 0 -5 4Z" fill="${color}" transform="translate(${(u + s) / 2} ${(v + t) / 2}) rotate(${angle})"/>`;
    }
    const boxes = [[0, h - 34, 156, h], [w - 56, 0, w, 62]];
    for (const [u, v] of sites.values()) boxes.push([u - 6, v - 6, u + 6, v + 6]);
    let dots = "", labels = "";
    for (const p of [rows[i], ...points.filter(p => p !== rows[i])]) {
      const [u, v] = sites.get(p.label);
      if (u < 0 || v < 0 || u > w || v > h) continue;
      const on = p === rows[i], j = rows.indexOf(p);
      dots = hit(view, rows, j, (on ? dot(u, v, 11, light, copper) : "") +
        dot(u, v, on ? 6 : 4.5, on ? copper : pine, light), on) + dots;
      const width = Math.min(w / 2, p.label.length * 8.3 + 21);
      for (const [du, dv] of [[12,-12], [-width-12,-12], [-width/2,-36], [-width/2,13], [12,6], [-width-12,6]]) {
        const a = u + du, b = v + dv;
        if (a < 1 || b < 14 || b + 24 > h || a + width > w) continue;
        if (!on && boxes.some(([l, t, r, s]) => a < r && a + width > l && b < s && b + 24 > t)) continue;
        boxes.push([a, b, a + width, b + 24]);
        labels += hit(view, rows, j, rect(a, b, width, 23, on ? copper : light, "none", 4) +
          mid(a + width / 2, b + 16, p.label, 13, on ? light : pine, width - 4, true), false);
        break;
      }
    }
    const km = spacing(40 * 111.2 / scale), len = km / 111.2 * scale;
    ink += legs + labels + dots + rect(6, h - 33, len + 30, 29, light) +
      path(`M18 ${h - 15}v6h${len}v-6`, pine, 2) +
      mid(18 + len / 2, h - 18, km >= 1 ? km + " km" : Math.round(km * 1000) + " m", 11, pine, len + 26, true) +
      dot(w - 28, 40, 20, light, teal) + mid(w - 28, 33, "N", 10, pine, 20, true) +
      `<path d="M${w - 28} 35l-7 18 7 -5 7 5Z" fill="${pine}"/>`;
    return { ink, h, legend: "Natural Earth · " + points.length + " sites · approximate scale" };
  }

  function words({ view, w, small, rows, i, aid }) {
    const tracks = aid.words || Object.entries(aid.frequency.counts);
    const n = aid.verseCount || rows.length, x = j => 21 + (j + .5) * (w - 42) / n;
    const h = 440;
    const refs = new Map(rows.map((r, j) => [r.index, j]));
    let ink = "";
    let focusAssigned = false;
    const marker = x(rows[i].index);
    for (const [j, [term, values]] of tracks.entries()) {
      const y = 95 + 99 * j, tone = inks[j % inks.length];
      const peak = aid.words ? 1 : Math.max(1, ...values);
      const total = aid.words ? values.length : values.reduce((a, b) => a + b, 0);
      ink += text(20, y - 66, term, 19, tone, w * .47, "start", true, true) +
        text(w - 20, y - 66, aid.words ? total + " verses" : total + " hits  ·  peak " + peak,
          12, pine, w * .49, "end", true) + rect(20, y - 53, w - 40, 54, wash);
      if (aid.words) {
        for (const t of aid.chapterStarts) ink += path(`M${x(t)} ${y}v-53`, rule);
      }
      for (const [k, val] of values.entries()) {
        const index = aid.words ? val[0] : k, p = refs.get(index);
        const width = Math.max(1.5, (w - 42) / n);
        const bar = aid.words ? 1 : val / peak;
        const label = aid.words ? val[1] : String(val);
        ink += hit(view, rows, p, rect(x(index) - width / 2, y - 54, width, 55, "transparent") +
          rect(x(index) - width * .39, y - 51 * bar, width * .78, 51 * bar, p === i ? pine : tone) +
          (!aid.words && width > 24 ? mid(x(index), y - 3 - 51 * bar, label, 10, pine, width + 4) : ""), !focusAssigned && p === i);
        if (p === i) focusAssigned = true;
      }
    }
    ink += path(`M${marker} 39V${h - 34}`, pine, 1.4, 'stroke-dasharray="3 3" pointer-events="none"') +
      mid(w / 2, h - 11, rows[i].meta, 13, pine, w - 85, true);
    return { ink, h, legend: aid.words ? "One tick per matching verse · chapter rules" : "Occurrences · each word scaled to its peak" };
  }

  function figure(work, data, view, i, { small = false, land, zoom = 0, matrix = false } = {}) {
    const window = small ? 358 : 730, rows = data[view];
    const renderer = { timeline: sequence, paths: sequence, chronology: sequence, genealogy: family, network: associates,
      routes: journeys, atlas: geography, words }[view] || special.draw[view].bind(null, kit);
    const { h, ink, legend, width } = renderer({ view, rows, i, w: window, small, land, data, aid: work.aid, zoom, matrix });
    const w = width || window;
    const title = work.title + " · " + names[view];
    const desc = [rows[i].meta, rows[i].label, rows[i].detail, work.aid.limit,
      ...rows[i].refs.map(n => work.aid.sources[n - 1].join(" · "))].join(" — ");
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h + 80}" viewBox="0 0 ${w} ${h + 80}" role="group" aria-label="${esc(title)}">` +
      `<title>${esc(title)}</title><desc>${esc(desc)}</desc>` + rect(0, 0, w, h + 80, light) +
      // A phone has room for one name. The page already gives the title.
      text(15, 25, small && title.length > 23 ? names[view] : title, 16, pine, w - 111, "start", true, true) +
      text(w - 15, 25, (i + 1) + " / " + rows.length, 12, copper, 98, "end", true) +
      `<svg x="0" y="40" width="${w}" height="${h}" overflow="hidden">${ink}</svg>` +
      path(`M15 ${h + 42}H${w - 15}`, rule) + (width > window ? text(15, h + 66, legend, small ? 11 : 13, teal, w - 15, "start", true)
        : mid(w / 2, h + 66, legend, small ? 11 : 13, teal, w - 15, true)) + "</svg>";
  }
  // Consecutive alternative names (A/B/C) must not look like a file path
  // to the citation guard. Keep separators typographic in the public note.
  const locator = (view, row) => (names[view] + " · " + row.meta + " · " + row.label).replaceAll("/", "∕");
  const volume = { tables, shelve, families, names, figure, locator };
  if (typeof _MR !== "undefined") _MR.volume = volume;
  if (typeof module !== "undefined" && module.exports) module.exports = volume;
})();
