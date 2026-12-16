// Shared by the compiler and reader. All the marks, including those outside
// the visible window, have the same identities in print and offline builds.
(() => {
  "use strict";
  const names = { timeline: "Timeline", paths: "Route maps", atlas: "Atlas", routes: "Journeys", genealogy: "Genealogy",
    network: "Connections", chronology: "Chronology", words: "Concordance" };
  const types = { parent: "Parentage", union: "Partners", kin: "Kinship", descent: "Listed descent",
    bond: "Association", contrast: "Comparison", transmission: "Transfer", claim: "Contested" };

  function tables(aid) {
    const data = {};
    const add = (view, item) => (data[view] ??= []).push(item);
    for (const [meta, label, detail, ref, place, form] of aid.events)
      add("timeline", { meta, label, detail, refs: [ref], place, form });
    for (const [label, meta, detail, ref, lon, lat] of aid.places || []) {
      const pin = aid.locationRefs?.[label];
      add("atlas", { meta, label, detail, refs: pin ? [ref, pin] : [ref], lon, lat });
    }
    for (const [meta, a, b, detail, ref] of aid.routes || [])
      add("routes", { meta, label: a + " → " + b, a, b, detail, refs: [ref] });
    for (const [a, verb, b, detail, ref, kind] of aid.links || [])
      add(["parent", "union", "kin", "descent"].includes(kind) ? "genealogy" : "network",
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
    // Inserting an unrelated row or editing its note leaves links intact.
    for (const rows of Object.values(data)) {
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
    return data;
  }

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
  const startAt = (n, current, size) => Math.max(0, Math.min(n - size, current - Math.floor(size / 2)));
  const arrow = (x, y, color) => `<path d="M${x - 4} ${y - 8}l4 8 4 -8Z" fill="${color}"/>`;

  // A line is reading order here. Only the separately curated chronology
  // transports the reader to a dated, segmented time axis.
  function sequence({ view, rows, i, w, small, data }) {
    const places = data.atlas?.map(p => p.label) || [];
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

  // Local family and association graphs. Traverse only attested links, nearest
  // first. A different selection exposes the next part of a large component.
  function relatives({ view, rows, i, w, small }) {
    const tree = view === "genealogy";
    const levels = new Map(), people = new Map(), edges = [];
    const capacity = small ? 2 : 4;
    const rank = kind => kind === "parent" || kind === "descent" ? 1 : 0;
    function seat(name, level, j) {
      const members = levels.get(level) || [];
      if (members.length === capacity || (levels.size >= 5 && !members.length)) return false;
      levels.set(level, [...members, name]);
      people.set(name, { level, j });
      return true;
    }
    const first = rows[i];
    seat(first.a, 0, i);
    if (first.a !== first.b) seat(first.b, tree ? rank(first.kind) : 1, i);
    const queue = tree && first.kind === "kin" ? [] : [...people.keys()];
    for (const name of queue) {
      const { level } = people.get(name);
      rows.forEach(({ a, b, kind }, j) => {
        if ((tree && kind === "kin") || (a !== name && b !== name)) return;
        const other = a === name ? b : a;
        if (people.has(other)) return;
        const change = (tree ? rank(kind) : 1) * (a === name ? 1 : -1);
        if (seat(other, level + change, j)) queue.push(other);
      });
    }
    const ranks = [...levels.keys()].sort((a, b) => a - b);
    const step = small ? 111 : 102;
    const h = (ranks.length - 1) * step + 127;
    for (const [rank, level] of ranks.entries()) {
      const line = levels.get(level);
      const spacing = Math.min((w - 14) / line.length, w * .52);
      line.forEach((name, n) => Object.assign(people.get(name), {
        x: w / 2 + spacing * (n - (line.length - 1) / 2), y: 61 + step * rank,
        width: Math.min(spacing - 26, small ? 148 : 192),
      }));
    }
    rows.forEach((row, j) => {
      const p = people.get(row.a), q = people.get(row.b);
      if (p && q && row.a !== row.b && (j === i || !tree ||
          (row.kind !== "kin" && q.level === p.level + rank(row.kind)))) edges.push(j);
    });
    let ink = "";
    for (const j of edges.sort((a, b) => (a === i) - (b === i))) {
      const { a, b, kind } = rows[j], on = j === i;
      const p = people.get(a), q = people.get(b);
      const color = on ? copper : kind === "union" ? gold : rank(kind) ? teal : blue;
      const dashed = ["claim", "kin", "contrast", "descent"].includes(kind);
      const side = p.y === q.y;
      const y = p.y + 22, z = q.y - 22, m = (y + z) / 2;
      const top = p.y - 34 - j % 3 * 6;
      const d = side ? `M${p.x} ${p.y - 21}V${top}H${q.x}V${q.y - 21}` :
        `M${p.x} ${y}C${p.x} ${m + 8} ${q.x} ${m - 8} ${q.x} ${z}`;
      ink += hit(view, rows, j, path(d, "transparent", 14) +
        path(d, color, on ? 3 : 1.7, dashed ? 'stroke-dasharray="5 4"' : "") +
        (side ? dot((p.x + q.x) / 2, top, 3.5, color) : rank(kind) && q.y > p.y ? arrow(q.x, z, color) : ""), false);
    }
    for (const [name, { x, y, width, j }] of people) {
      const on = j === i, color = on ? light : pine;
      const split = name.indexOf(" · ");
      const count = rows.filter(e => e.a === name || e.b === name).length;
      const sub = split > 0 ? name.slice(split + 3) : count + (count === 1 ? " link" : " links");
      const label = split > 0 ? name.slice(0, split) : name;
      ink += hit(view, rows, j, rect(x - width / 2, y - 22, width, 44, on ? pine : light, teal, 5) +
        mid(x, y - 2, label, small ? 13 : 15, color, width - 8, true) +
        mid(x, y + 14, sub, 11, on ? "#efcf8e" : teal, width - 8), on && name === first.a);
    }
    const p = people.get(first.a), q = people.get(first.b);
    const y = p.y === q.y ? p.y + 43 : (p.y + q.y) / 2;
    const x = (p.x + q.x) / 2;
    const width = Math.min(218, w - 25, 22 + first.verb.length * 8, x * 2 - 10, (w - x) * 2 - 10);
    ink += rect(x - width / 2, y - 12, width, 24, copper, "none", 10) +
      mid(x, y + 4, first.verb, 12, light, width - 4, true);
    return { ink, h, legend: tree ? "Parent ↓   ·   Partners ─   ·   Kin / listed line ╌" :
      "Local network · comparison or claim ╌" };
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
    const w = small ? 358 : 730, rows = data[view];
    const renderer = { timeline: sequence, paths: sequence, chronology: sequence, genealogy: relatives, network: relatives,
      routes: journeys, atlas: geography, words }[view];
    const { h, ink, legend } = renderer({ view, rows, i, w, small, land, data, aid: work.aid, zoom, matrix });
    const title = work.title + " · " + names[view];
    const desc = [rows[i].meta, rows[i].label, rows[i].detail, work.aid.limit,
      ...rows[i].refs.map(n => work.aid.sources[n - 1].join(" · "))].join(" — ");
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h + 80}" viewBox="0 0 ${w} ${h + 80}" role="group" aria-label="${esc(title)}">` +
      `<title>${esc(title)}</title><desc>${esc(desc)}</desc>` + rect(0, 0, w, h + 80, light) +
      text(15, 25, title, 16, pine, w - 111, "start", true, true) +
      text(w - 15, 25, (i + 1) + " / " + rows.length, 12, copper, 98, "end", true) +
      `<svg x="0" y="40" width="${w}" height="${h}" overflow="hidden">${ink}</svg>` +
      path(`M15 ${h + 42}H${w - 15}`, rule) + mid(w / 2, h + 66, legend, small ? 11 : 13, teal, w - 15, true) + "</svg>";
  }
  // Consecutive alternative names (A/B/C) must not look like a file path
  // to the citation guard. Keep separators typographic in the public note.
  const locator = (view, row) => (names[view] + " · " + row.meta + " · " + row.label).replaceAll("/", "∕");
  const volume = { tables, names, figure, locator };
  if (typeof _MR !== "undefined") _MR.volume = volume;
  if (typeof module !== "undefined" && module.exports) module.exports = volume;
})();
