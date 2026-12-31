// Builds a whole cutaway sheet from its sources, drawn to standard 3 or 4.
//
//   const { cutawaySheet, writeCutaway } = require("../../kit/sheets/cutaway");
//   const built = cutawaySheet("wizard-knight", "wizard-knight-worlds", {
//     scene, worlds: { Elysion: 60, Skai: 220 },
//     places: { "spring-mimir": { thing: [1010, 250, 60, 24], side: "right" } },
//   });
//   writeCutaway("data/wizard-knight-worlds", built);
//
// The sources give every name, note and citation. The layout gives the picture: a
// scene from the kit, and for each place the box of the thing it names. The marker
// goes beside that thing, never on it, and a short tick joins the two. The builder
// refuses a sheet that would show one of the faults in misdrawn(), and writeCutaway one that
// the review would send back.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const elevation = require("../../../atlas/render/elevation");
const { evidence, proved, recordOf, titleBlock, toldBeside, vouch } = require("./land");
const { drawnIn } = require("../figures");
const { emptyReason, shortened, stems } = require("../../review/joins");
const K = require("../shapes");
const P = require("../paths");
const { steps } = require("../scene");
const { buildSourceIndex, loadSourceGroup, loadSheetSource, placeTier, plainText, sheetBooks, sheetTours, tagSheet, tellNames } = require("../source");
const { tidy, faults, writeJSON } = require("../write");
const { paletteFor, GROUPS } = require("../palette");

const NEAR = 220; // as far as a caption may stand from the place it tells of
const FRAME = 13, CORNER = 34; // the neat line, and how far its corner marks reach
// The sources call a place what it is; the renderer has fewer marks, and other ones for details.
const KIND = { fort: "fortress", town: "city", village: "camp", bridge: "pass", station: "landmark" };
// Every other kind, such as a room or an estate, gets the plain marker.
const MARKED = new Set(["capital", "city", "town", "village", "fortress", "port", "ruin", "temple", "camp", "pass", "battlefield", "landmark", "cross", "illustrated"]);
const markOf = (kind) => { const k = KIND[kind] || kind; return MARKED.has(k) ? k : undefined; };
const DETAIL_KIND = { fortress: "fort", temple: "landmark", camp: "village", capital: "town", city: "town", cross: "landmark" };
const TOURS = ["#9e7226", "#2f6f73", "#9c3543", "#3f5f93"]; // for tours without a colour of their own
const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
function inside(p, [x, y]) {
  let on = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, d] = p[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) on = !on; }
  return on;
}
const within = ([x, y], [bx, by, w, h], pad = 0) => x > bx - pad && x < bx + w + pad && y > by - pad && y < by + h + pad;

// Where a marker stands for a thing: gap clear of its box on one side. slide moves it
// along that side, from -1 to 1. The tick runs from the marker back to the thing.
function beside([x, y, w, h], side = "right", { gap = 15, slide = 0 } = {}) {
  const cx = x + w / 2 + (slide * w) / 2, cy = y + h / 2 + (slide * h) / 2;
  const [at, to, offset] = { right: [[x + w + gap, cy], [x + w + 1, cy], [9, 4]], left: [[x - gap, cy], [x - 1, cy], [-9, 4]], above: [[cx, y - gap], [cx, y - 1], [0, -10]], below: [[cx, y + h + gap], [cx, y + h + 1], [0, 18]] }[side] || (() => { throw Error(`side: use right, left, above or below, not ${side}`); })();
  return { at: at.map(Math.round), tick: [at, to], offset };
}

// The title box as it is really drawn: its corners for a middle at [x, y].
function titleBox([x, y], data) {
  const m = elevation.cartoucheMetrics({}, data);
  return [x - m.halfW, y + m.topY, m.boxW, m.boxH];
}
// The nearest middle that keeps the box inside the frame and off its corner marks.
function clearTitle([x, y], data) {
  const [bx, by, w, h] = titleBox([x, y], data), pad = CORNER, move = (v, size, full) => Math.max(pad, Math.min(full - pad - size, v)) - v;
  return [Math.round(x + move(bx, w, 1400)), Math.round(y + move(by, h, 960))];
}

/**
 * layout:
 *   scene      the picture, a part from the kit; or a function that is given the palette
 *   places     { place id: { thing: [x, y, w, h], side, slide, gap, offset, major, kind, minZoom } }
 *              or { at: [x, y] } for a place that is a stretch of ground and not a thing.
 *              name is a shorter form for a sheet of one building, where every name would end
 *              with that building: "Sail locker" for "Sail locker of the Castillo Blanco"
 *   worlds     { name: y }, the names of a stack in one column, top to bottom
 *   titles     { name: [x, y, angle, size, kind] } for other large names. They are names of the
 *              sources; what somebody does is a caption, with its source
 *   regions    { region id: [x, y, w, h] }
 *   figures    [{ entity, at, look, height }] the people and creatures of the text; look must
 *              be words from what the sources say of them, at the ground under their feet, and
 *              height in units, so that no marker is set on a face. wide if they reach far aside
 *   captions   [{ text, source, at: [x, y] }] what happens where, in a few words. source is a
 *              visit, a scene or an event, and must give every number and name in them. wrap
 *              breaks a caption into lines of so many letters, with at in the middle of them, and
 *              along, a line of points, sets it on a curve
 *   passages   { connection id: [[x, y], ...] }, the bends of each way between places,
 *              or true to bend every way on the sheet a little to one side
 *   tours      { tour stop id: place id } makes a journey of each reading tour of the sheet, with
 *              every stop at the place where it happens; stops without a place are reported
 *   ways       [[place id, place id, [[x, y], ...]], ...] the bends between the stops of the tours
 *   buildings  [[x, y, w, h], ...] where straight walls and level floors are right
 *   cartouche  the middle of the title piece; it is moved clear of the frame
 *   block      { width, kind } of the title piece, as on a map; kind "open" sets the words on the
 *              bare picture, where it has a quiet sky
 *   omit       { place id: why it is not drawn }
 *   scale, axis, horizon, tints
 */
function cutawaySheet(groupOrId, sheetOrId, layout = {}) {
  const group = typeof groupOrId === "string" ? loadSourceGroup(groupOrId) : groupOrId;
  const sheet = typeof sheetOrId === "string" ? loadSheetSource(group, sheetOrId).sheet : sheetOrId;
  const id = layout.id || sheet.sheet_id, src = buildSourceIndex(group), omit = new Set(Array.isArray(layout.omit) ? layout.omit : Object.keys(layout.omit || {})), scope = sheet.scope || {};
  const palette = layout.palette || (GROUPS[group.group] && paletteFor(group.group, group)), label = layout.scale || sheet.scale_label, loose = /not to scale/i.test(label || "");
  if (!layout.scene) throw new Error(`${id}: a cutaway needs a scene`);
  if (Array.isArray(layout.omit) ? omit.size : Object.values(layout.omit || {}).some(emptyReason)) throw new Error(`${id}: layout.omit needs a reason for each place, in a few words that say something of it: { "${[...omit][0]}": "why it is not drawn" }`);
  if (loose && layout.axis) throw new Error(`${id}: the sheet says that it is not to scale, so it cannot carry a scale; name the storeys with worlds`);

  const nameOf = (pid) => layout.places?.[pid]?.name || group.byId.places.get(pid)?.name;
  // Journeys and ways come with the full names of the sources.
  const short = new Map(Object.keys(layout.places || {}).map((pid) => [group.byId.places.get(pid)?.name, nameOf(pid)])), called = (full) => short.get(full) || full;
  const places = { settlements: {}, estimates: {}, details: {}, titles: { ...(layout.worlds ? steps(layout.worlds, layout.column) : {}), ...layout.titles } }, ticks = [], things = [], shown = new Map();
  for (const pid of scope.place_ids || Object.keys(layout.places || {})) {
    if (omit.has(pid)) continue;
    const place = group.byId.places.get(pid), own = layout.places?.[pid];
    if (!place) throw new Error(`${id}: the sources have no place "${pid}"`);
    if (!own) throw new Error(`${id}: ${pid} (${place.name}) is on the sheet and has no place in the layout; give it a thing or an at, or list it under omit`);
    const name = nameOf(pid);
    if (name !== place.name && !shortened(name, place.name)) throw new Error(`${id}: "${name}" is no shorter form of "${place.name}"; use words of that name, in their order`);
    if (shown.has(name)) throw new Error(`${id}: ${shown.get(name)} and ${pid} would both be called "${name}"`);
    const spot = own.thing ? beside(own.thing, own.side, own) : { at: own.at, offset: [10, 4] }, tier = own.tier || placeTier(sheet, pid) || (place.estimated ? "estimate" : "settlement");
    if (own.thing) { things.push({ id: pid, name, box: own.thing, at: spot.at }); if (tier === "settlement") ticks.push(spot.tick); }
    const entry = clean({ at: spot.at, offset: own.offset || spot.offset, major: own.major ?? (place.major || undefined), kind: own.kind || markOf(place.kind), minZoom: own.minZoom });
    if (tier === "estimate") places.estimates[name] = entry.at;
    else if (tier === "detail") places.details[name] = clean({ at: entry.at, offset: entry.offset, kind: own.kind || DETAIL_KIND[place.kind] || (markOf(place.kind) && place.kind), minZoom: entry.minZoom ?? 1.7 });
    else if (tier !== "title") places.settlements[name] = entry;
    shown.set(name, pid);
  }
  for (const pid of Object.keys(layout.places || {})) if (![...shown.values()].includes(pid)) throw new Error(`${id}: the layout places "${pid}", which the sheet does not`);
  if (layout.regions) places.regions = Object.fromEntries(Object.entries(layout.regions).map(([rid, box]) => [group.byId.regions.get(rid)?.name || rid, box]));

  // Every figure answers to a record. What marks it out must be what the text says.
  const figures = list(layout.figures).map((f) => {
    const e = group.byId.entities.get(f.entity);
    if (!e) throw new Error(`${id}: the sources have no entity "${f.entity}"`);
    const said = plainText(`${e.physical_and_visual_motifs || ""} ${e.note || ""} ${e.role_summary || ""}`).toLowerCase(), missing = list(f.look).filter((w) => !said.includes(w.toLowerCase()));
    if (!Array.isArray(f.at) || !f.height) throw new Error(`${id}: ${e.name} needs at, the ground under its feet, and height, so that no marker is set on it`);
    if (!list(f.look).length) throw new Error(`${id}: ${e.name} needs a look, the words of the text that this figure can be known by`);
    if (missing.length) throw new Error(`${id}: the sources do not give ${e.name} ${missing.map((w) => JSON.stringify(w)).join(" or ")}; they say: ${e.physical_and_visual_motifs || "nothing of how they look"}`);
    return clean({ entity: e.id, name: e.name, look: list(f.look), locator: e.locator, at: f.at, wide: f.wide, height: f.height, beast: f.beast, pose: f.pose });
  });

  // A large name is a name of the sources. A sentence among them would escape the captions' proof.
  const named = ["places", "regions", "named_features", "named_roads", "theaters"].flatMap((k) => [...(group.byId[k]?.values() || [])]).flatMap((r) => [r.name, ...list(r.aliases)]).filter(Boolean), held = new Set(named.flatMap((n) => [...stems(n)]));
  for (const t of [...Object.keys(layout.titles || {}), ...Object.keys(layout.worlds || {})]) {
    const strange = [...stems(t)].filter((w) => !held.has(w) && !/^\d+$/.test(w));
    if (strange.length && !named.some((n) => shortened(t, n))) throw new Error(`${id}: no place of the sources is called "${t}". If it says what happens there, write it as a caption with its source`);
  }

  const behind = {}, proofs = list(layout.captions).map((c) => {
    const what = `The caption "${c.text}"`, { fault, ...proof } = evidence(what, c, group, { loose: true });
    if (fault || !c.at) throw new Error(`${id}: ${fault || `${what} needs at, the middle of its line`}`);
    // It stands by the place where it happens, or the picture tells it of another.
    const r = proof.source && recordOf(group, proof.source), spots = [...list(r?.place_id), ...list(r?.place_ids)].map((pid) => things.find((t) => t.id === pid)?.box || (layout.places?.[pid]?.at && [...layout.places[pid].at, 0, 0])).filter(Boolean);
    const far = spots.length ? Math.min(...spots.map(([x, y, w, h]) => Math.hypot(Math.max(x - c.at[0], 0, c.at[0] - x - w), Math.max(y - c.at[1], 0, c.at[1] - y - h)))) : 0;
    if (far > NEAR) throw new Error(`${id}: ${what} stands ${Math.round(far)} units from ${group.byId.places.get(list(r.place_id)[0] || r.place_ids[0])?.name}, where ${proof.source} happens. Bring it within ${NEAR}`);
    if (proof.source) behind[c.text] = proof.source;
    places.titles[c.text] = { at: c.at, size: c.size || 12.5, kind: "warning", ...(c.wrap ? { wrap: c.wrap } : {}), ...(c.along ? { along: c.along } : {}), ...(c.of ? { of: c.of } : {}) };
    return proof;
  });

  // The title piece is part of the drawing. The box that the engine draws has notes in type too small for paper.
  const estimated = layout.allEstimated ?? (list(sheet.scope?.settlement_place_ids).every((p) => group.byId.places.get(p)?.estimated) || loose), wide = layout.block?.width || 300, mid = layout.cartouche || [1190, 100];
  const claim = [sentence(label), estimated && !/estimat/i.test(label || "") && "Positions are estimated"].filter(Boolean).join(". ");
  const about = { name: layout.name || sheet.name, title: sheet.title, author: sheet.author }, blockAt = (at) => titleBlock({ block: { small: 12.4, ...layout.block, width: wide, at }, scale: claim || undefined }, about, {}), tall = blockAt([0, 0]).box[3];
  const block = blockAt([[mid[0] - wide / 2, wide, 1400], [mid[1] - tall / 2, tall, 960]].map(([v, size, full]) => Math.round(Math.max(CORNER, Math.min(full - CORNER - size, v)))));
  places.titles = { ...places.titles, ...Object.fromEntries(block.titles) };
  const art = typeof layout.scene === "function" ? layout.scene(palette) : layout.scene, drawn = drawnIn(K.group(art));
  const scene = tidy(K.group(art, P.strokes(ticks, 1.5, layout.tick), block.part)), data = { name: layout.name || sheet.name, title: sheet.title, author: sheet.author };
  const geography = clean({
    chart: "elevation", horizon: layout.horizon ?? 958, note: sheet.note, allEstimated: estimated ? true : undefined,
    scale: label ? { label } : undefined, axis: layout.axis, sources: [], structures: scene.structures, lines: scene.lines,
  });

  const spotOf = (name) => places.settlements[name]?.at || places.estimates[name] || places.details[name]?.at;
  const aside = (cid) => { const c = group.byId.connections.get(cid), [a, b] = [spotOf(called(c?.from)), spotOf(called(c?.to))]; return a && b ? [[cid, [[Math.round((a[0] + b[0]) / 2 - (b[1] - a[1]) / 6), Math.round((a[1] + b[1]) / 2 + (b[0] - a[0]) / 6)]]]] : []; };
  const passages = (layout.passages === true ? list(scope.connection_ids).flatMap(aside) : Object.entries(layout.passages || {})).map(([cid, via]) => {
    const c = group.byId.connections.get(cid);
    if (!c) throw new Error(`${id}: the sources have no connection "${cid}"`);
    return { from: called(c.from), to: called(c.to), via, mode: c.mode };
  });
  const joined = new Set(passages.flatMap((p) => [`${p.from}>${p.to}`, `${p.to}>${p.from}`]));
  // A route is drawn when every leg of it has a passage; one that would cut through
  // the walls is left off and reported.
  const elsewhere = [], unwalked = [], books = layout.passages ? sheetBooks(group, sheet.sheet_id).map((b) => ({
    title: b.title, unit: b.unit, series: b.series, limits: b.limits, sources: src.list,
    routes: b.routes.flatMap((r) => {
      const visits = r.visits.map((v) => ({ ...v, place: called(v.place) })).filter((v) => shown.has(v.place)).filter((v, i, all) => !i || all[i - 1].place !== v.place), gap = visits.slice(1).find((v, i) => !joined.has(`${visits[i].place}>${v.place}`));
      if (visits.length < 2 || gap) { unwalked.push(`${r.name}: ${gap ? `no passage leads to ${gap.place}` : "fewer than two of its stops are on the sheet"}`); return []; }
      return [clean({ name: r.name, major: Boolean(r.major), tint: layout.tints?.[r.key] || palette?.tint(list(r.entity_id)[0], { sheet: id }), time: r.time, note: r.note, refs: src.refs(list(r.refs)), stops: visits.map((v) => v.place), visits: visits.map((v) => clean({ id: v.id, place: v.place, label: v.label, locator: v.locator, note: v.note, refs: src.refs(list(v.refs)), links: v.links })) })];
    }),
  })).filter((b) => b.routes.length) : [];
  if (layout.tours) for (const [n, work] of [...new Set(sheetTours(group, sheet.sheet_id).map((t) => t.work_id))].entries()) {
    const own = list(sheet.books).find((b) => b.work_id === work) || {}, routes = tourRoutes(group, sheet, work, layout, { id, src, nameOf, shown, unwalked, elsewhere });
    const book = books.find((b) => b.title === group.byId.volumes.get(work)?.title);
    if (book) book.routes.push(...routes);
    else if (routes.length) books.splice(n, 0, clean({ title: group.byId.volumes.get(work)?.title || sheet.title, series: own.series, limits: own.limits, sources: src.list, routes }));
  }
  for (const [a, b, via] of list(layout.ways)) {
    for (const pid of [a, b]) if (!shown.has(nameOf(pid))) throw new Error(`${id}: a way leads to "${pid}", which is not on the sheet`);
    passages.push({ from: nameOf(a), to: nameOf(b), via, mode: "land" });
  }
  const walked = new Set(books.flatMap((b) => b.routes.flatMap((r) => r.stops.slice(1).flatMap((s, i) => [`${r.stops[i]}>${s}`, `${s}>${r.stops[i]}`]))));
  const used = passages.filter((p) => walked.has(`${p.from}>${p.to}`));
  src.refs(list(sheet.sources));
  geography.sources = src.list;

  const files = Object.fromEntries(books.map((b, i) => [`book-${String(i + 1).padStart(2, "0")}.json`, b]));
  const built = {
    id, geography, places, passages: used, books: files, things, block: block.box, buildings: layout.buildings || [], figures, drawn, worlds: layout.worlds, data: { ...data, geography },
    map: clean({ version: 1, id, name: data.name, title: sheet.title, author: sheet.author, category: sheet.category, kind: sheet.kind, former: sheet.former, standard: layout.standard ?? 3, layout: "dense", preview: [14, 14, 1372, 932], companion: layout.companion ?? sheet.companion, geography: "geography.json", places: "places.json", passages: used.length ? "passages.json" : undefined, books: Object.keys(files) }),
  };
  const wrong = [...faults({ id, name: data.name, note: geography.note, sources: geography.sources, geography, places, passages: used, books }), ...misdrawn(built)];
  if (wrong.length) throw new Error(`${id} was not built:\n  - ${wrong.join("\n  - ")}`);
  if (group.sheets[sheet.sheet_id]) tagSheet(group, sheet.sheet_id, { geography, places, books });
  // A room under a shorter name still answers to its record.
  for (const [name, pid] of shown) if (name !== group.byId.places.get(pid).name) (places.ids ||= {})[name] ??= pid;
  vouch(places, behind);
  if (group.sheets[sheet.sheet_id]) tellNames(group, sheet.sheet_id, places, books);
  built.report = { places: shown.size, figures, proofs, told: toldBeside(proofs, group), unwalked, elsewhere, omitted: layout.omit || {}, structures: geography.structures.length, bytes: JSON.stringify(geography).length };
  return built;
}

// The reading tours of a sheet as journeys. The view says which records a tour visits, and the
// layout where on the plate each of them happens.
function tourRoutes(group, sheet, work, layout, { id, src, nameOf, shown, unwalked, elsewhere }) {
  const known = new Set(sheetTours(group, sheet.sheet_id).flatMap((t) => t.stops.map((s) => s.id))), strange = Object.keys(layout.tours).filter((sid) => !known.has(sid));
  if (strange.length) throw new Error(`${id}: no tour of the sheet has the stop ${strange.join(" or ")}`);
  const ways = new Set(list(layout.ways).flatMap(([a, b]) => [`${a}>${b}`, `${b}>${a}`]));
  return sheetTours(group, sheet.sheet_id, work).flatMap((t, n) => {
    const kept = t.stops.filter((s) => layout.tours[s.id]), lost = t.stops.filter((s) => !layout.tours[s.id]);
    if (lost.length) unwalked.push(`${t.name}: ${lost.map((s) => s.id).join(", ")} has no place in layout.tours`);
    if (kept.length < 2) return [];
    // A stop may stand where its scene is remembered. Its maker should know when it does.
    const around = (pid) => { const out = []; for (let p = group.byId.places.get(pid); p && !out.includes(p.id); p = group.byId.places.get(p.within_id)) out.push(p.id); return out; };
    for (const s of kept) {
      const to = layout.tours[s.id], e = group.byId.events.get(s.event_id), at = [...new Set([...list(e?.place_ids), ...list(e?.place_id)])];
      if (at.length && !at.some((p) => around(p).includes(to) || around(to).includes(p))) elsewhere.push(`${t.name}: ${s.id} stands at ${nameOf(to)}, and its scene happens at ${at.map((p) => group.byId.places.get(p)?.name || p).join(" or ")}. Move it, or let its words say so`);
    }
    kept.forEach((s, i) => {
      const [from, to] = [kept[i - 1], s].map((v) => v && layout.tours[v.id]);
      if (!shown.has(nameOf(to))) throw new Error(`${id}: the stop ${s.id} is at "${to}", which is not on the sheet`);
      if (from === to) throw new Error(`${id}: "${t.name}" stops twice running at ${to}, at ${kept[i - 1].id} and ${s.id}; give one of them the place where it happens`);
      if (from && !ways.has(`${from}>${to}`)) throw new Error(`${id}: "${t.name}" goes from ${from} to ${to}, and layout.ways has no way between them`);
    });
    const visits = kept.map((s) => { const r = group.byId.events.get(s.event_id) || group.byId.items.get(s.item_id) || group.byId.entities.get(s.entity_id) || {}; return clean({ id: s.id, place: nameOf(layout.tours[s.id]), label: s.label || s.place, locator: s.locator || r.locator, note: s.note || r.note || r.description, refs: src.refs(list(s.refs || r.refs)), links: s.links }); });
    return [clean({ name: t.name, major: t.major || undefined, tint: layout.tints?.[t.id] || TOURS[n % TOURS.length], time: t.time, note: t.note, refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b), stops: visits.map((v) => v.place), visits })];
  });
}

// "SEVEN STACKED WORLDS · NOT TO SCALE" as a line of plain type.
const sentence = (t) => (t ? (/[a-z]/.test(t) ? t : t.toLowerCase().replace(/\s*·\s*/g, ", ").replace(/^\p{L}/u, (c) => c.toUpperCase())) : "");

// An upright rectangle, or as good as one.
function boxy(points) {
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return points.every(([x, y]) => Math.min(x - x0, x1 - x) < 1.5 && Math.min(y - y0, y1 - y) < 1.5) ? [x0, y0, x1 - x0, y1 - y0] : null;
}

// Every fault of a cutaway that can be found without looking at it, in words.
function misdrawn({ geography, places = {}, things = [], buildings = [], figures = [], drawn = [], worlds = {}, block, data }) {
  const out = [], spots = { ...places.settlements, ...Object.fromEntries(Object.entries(places.estimates || {}).map(([k, v]) => [k, Array.isArray(v) ? { at: v } : v])) };
  geography.structures.forEach((s, i) => {
    if (s.kind !== "water" && s.kind !== "foundation") return;
    const b = boxy(s.points);
    if (b && b[2] > 90 && b[3] > 8 && !buildings.some((o) => b[0] >= o[0] - 2 && b[1] >= o[1] - 2 && b[0] + b[2] <= o[0] + o[2] + 2 && b[1] + b[3] <= o[1] + o[3] + 2))
      out.push(`structures[${i}]: the ${s.kind === "water" ? "water" : "ground"} at ${b.map(Math.round).join(", ")} is a plain rectangle; draw it with ${s.kind === "water" ? "pondOn or shoreline" : "terrain"} from kit/scene, or list the building it belongs to under buildings`);
  });
  out.push(...cuts(geography.structures, buildings), ...slabs(geography.structures, block ? [...buildings, block] : buildings), ...alike(geography.structures));
  for (const [name, t] of Object.entries(places.titles || {})) { const size = Array.isArray(t) ? t[3] : t.size; if (size && size < 11) out.push(`"${name}" is set at ${size}; nothing on a plate is smaller than 11`); }
  for (const [name, s] of Object.entries(spots)) for (const f of figures) {
    if (!f.at || !f.height) continue;
    const half = (f.wide || f.height * (f.beast ? 1.2 : 0.5)) / 2;
    if (within(s.at, [f.at[0] - half, f.at[1] - f.height, 2 * half, f.height])) out.push(`the marker of ${name} stands on ${f.name}; move it beside`);
  }
  // What the kit drew is known without a word from the layout, and so is its real height.
  for (const [name, s] of Object.entries(spots)) for (const d of drawn) if (within(s.at, d.box, 7) && d.shapes.some((p) => inside(p, s.at) || p.some((q) => Math.hypot(q[0] - s.at[0], q[1] - s.at[1]) < 7))) { out.push(`the marker of ${name} stands on the ${d.what} drawn at ${d.box.map(Math.round).join(", ")}; move it beside`); break; }
  if (drawn.length) for (const f of figures) {
    if (!f.at || !f.height) continue;
    const mine = drawn.filter((d) => within(f.at, d.box, 30));
    if (!mine.length) out.push(`${f.name} should stand at ${f.at.join(", ")}, and no figure is drawn there`);
    else if (!mine.some((d) => f.height > d.box[3] * 0.6 && f.height < d.box[3] * 1.6)) out.push(`${f.name} is given as ${f.height} units high, and the ${mine[0].what} drawn there is ${Math.round(mine[0].box[3])}`);
  }
  // The name of a world stands by the places that bear it.
  const rows = Object.entries(worlds);
  for (const [name, y] of rows) {
    const own = Object.entries(spots).filter(([p]) => [...stems(name)].some((w) => !/^\d+$/.test(w) && stems(p).has(w))), lost = own.filter(([, s]) => rows.some(([, o]) => Math.abs(o - s.at[1]) < Math.abs(y - s.at[1])));
    if (lost.length > own.length / 2) out.push(`"${name}" stands at ${y}, and another world is nearer to ${lost.map(([p]) => p).join(", ")}`);
  }
  if (block) for (const [name, s] of Object.entries(spots)) if (within(s.at, block, 6)) out.push(`the title piece covers the marker of ${name}`);
  for (const [name, s] of Object.entries(spots)) for (const t of things) if (within(s.at, t.box)) out.push(`the marker of ${name} stands on ${t.name === name ? "the thing that it names" : t.name}; move it beside`);
  if (geography.axis && /not to scale/i.test(geography.scale?.label || "")) out.push("the sheet says that it is not to scale and carries a scale bar; name the storeys with worlds");
  if (geography.cartouche && data) {
    const [x, y, w, h] = titleBox(geography.cartouche, { ...data, geography });
    if (x < FRAME || y < FRAME || x + w > 1400 - FRAME || y + h > 960 - FRAME) out.push("the title box runs through the frame; move geography.cartouche");
    else if ((x < CORNER || x + w > 1400 - CORNER) && (y < CORNER || y + h > 960 - CORNER)) out.push("the title box covers a corner of the frame; move geography.cartouche");
    for (const [name, s] of Object.entries(spots)) if (within(s.at, [x, y, w, h], 6)) out.push(`the title box covers the marker of ${name}`);
  }
  for (const f of figures) if (f.height !== undefined && f.height < 24) out.push(`${f.name} is ${f.height} units high, too small to show ${f.look.join(" and ")}; draw them at least 24 high, or put them in a crowd without a name`);
  const poses = new Map();
  for (const f of figures) if (f.beast) { const key = `${f.beast} ${f.pose}`; if (poses.has(key)) out.push(`${f.name} and ${poses.get(key)} are the same drawing of a ${f.beast}; give one of them another pose`); poses.set(key, f.name); }
  return out;
}

// The parts that lie over a point, from a given one on.
const over = (structures, from, [x, y]) => structures.slice(from).some((s) => !["glow", "shade"].includes(s.kind) && inside(s.points, [x, y]));
// An upright edge is hidden by one later part that lies over both sides of it. The beds of the same ground end at it too.
const hidden = (structures, from, x, y) => structures.slice(from).some((s) => !["glow", "shade"].includes(s.kind) && inside(s.points, [x - 2, y]) && inside(s.points, [x + 2, y]));
const inBuilding = (buildings, x, y) => buildings.some((o) => within([x, y], o, 2));
// Ground, ice or water that stops at an upright edge, as if it had been cut with a knife. Walls
// may do that, and so may the edge of the plate.
function cuts(structures, buildings) {
  // Battlements and steps: an outline that goes level and upright by turns was built, and did not grow.
  const built = (points) => {
    const turns = points.map((a, j) => { const b = points[(j + 1) % points.length], w = Math.abs(b[0] - a[0]), h = Math.abs(b[1] - a[1]); return Math.max(w, h) < 4 ? "" : h < w * 0.08 ? "level" : w < h * 0.08 ? "upright" : "slope"; }).filter(Boolean);
    return turns.filter((t) => t === "upright").length >= 4 && turns.filter((t) => t === "slope").length < turns.length * 0.34;
  };
  const out = [], seen = [];
  structures.forEach((s, i) => {
    const xs = s.points.map((p) => p[0]), wide = Math.max(...xs) - Math.min(...xs);
    // A rough outline of some width is nature. A house, a tower or a beam is neither.
    if (!["facet", "water", "foundation", "interior"].includes(s.kind) || wide < 110 || s.points.length < 14) return;
    // Many shapes joined into one hang together by seams, which run there and back and are not drawn.
    if (built(s.points)) return;
    const side = (p, q) => `${p} ${q}`, sides = new Set(s.points.map((p, j) => side(p, s.points[(j + 1) % s.points.length])));
    s.points.forEach((a, j) => {
      if (sides.has(side(s.points[(j + 1) % s.points.length], a))) return;
      const b = s.points[(j + 1) % s.points.length], h = Math.abs(b[1] - a[1]), x = (a[0] + b[0]) / 2;
      if (h < 22 || Math.abs(b[0] - a[0]) > h * 0.06 || x < 18 || x > 1382 || seen.some((v) => Math.abs(v - x) < 6)) return;
      // A blade of grass goes up and comes straight down again.
      const n = s.points.length, back = [s.points[(j + 2) % n], s.points[(j + n - 1) % n]].some((c, k) => { const from = k ? a : b; return Math.abs(c[0] - from[0]) < 16 && (c[1] - from[1]) * (k ? a[1] - b[1] : b[1] - a[1]) < 0 && Math.abs(c[1] - from[1]) > h * 0.6; });
      if (back) return;
      const bare = [0.2, 0.4, 0.6, 0.8].filter((t) => { const y = a[1] + (b[1] - a[1]) * t; return y < 950 && !inBuilding(buildings, x, y) && !hidden(structures, i + 1, x, y); });
      if (bare.length < 2) return;
      seen.push(x);
      out.push(`structures[${i}]: the ground ends in an upright cut ${Math.round(h)} high at ${Math.round(x)}, ${Math.round((a[1] + b[1]) / 2)}. Let it run out under the water or into the next slope: bring surface and foot together there, or lay a shoreline`);
    });
  });
  return out;
}
// A large bare rectangle that no building accounts for.
function slabs(structures, buildings) {
  return structures.flatMap((s, i) => {
    const b = ["facet", "interior"].includes(s.kind) && s.points.length < 7 && boxy(s.points);
    if (!b || b[2] < 140 || b[3] < 24 || b[2] > 1360 || inBuilding(buildings, b[0] + b[2] / 2, b[1] + b[3] / 2)) return [];
    const all = [0.1, 0.3, 0.5, 0.7, 0.9].flatMap((u) => [0.15, 0.5, 0.85].map((v) => [b[0] + b[2] * u, b[1] + b[3] * v])), bare = all.filter((p) => !over(structures, i + 1, p));
    return bare.length < all.length * 0.5 ? [] : [`structures[${i}]: a bare rectangle lies at ${b.map(Math.round).join(", ")}; draw ground with terrain or cavern from kit/scene, or list the building it belongs to under buildings`];
  });
}
// Points hung in a row that are all one drawing.
function alike(structures) {
  const rows = new Map();
  for (const { points: p, kind } of structures) {
    if (p.length !== 3 || kind === "glow" || kind === "shade") continue;
    const [a, b, c] = [...p].sort((u, v) => u[1] - v[1]);
    if (Math.abs(a[1] - b[1]) > 0.5 || c[1] - a[1] < 8) continue;
    const k = `${Math.round(Math.abs(a[0] - b[0]))} ${Math.round(a[1])}`;
    rows.set(k, [...(rows.get(k) || []), Math.round(c[0])]);
  }
  return [...rows].filter(([, xs]) => xs.length > 3).map(([k, xs]) => `${xs.length} spikes hang in a row at ${k.split(" ")[1]} with the same flat top, ${k.split(" ")[0]} wide; use icicles from kit/scene, or give each its own shape`);
}

function writeCutaway(dir, built, options) {
  for (const line of built.report.elsewhere) console.log(`LOOK  ${built.id}: ${line}`);
  return proved(dir, { id: built.id }, (to) => {
    fs.mkdirSync(to, { recursive: true });
    const put = (file, doc) => writeJSON(path.join(to, file), doc);
    put("map.json", built.map);
    put("geography.json", built.geography);
    put("places.json", built.places);
    if (built.passages.length) put("passages.json", built.passages);
    for (const [file, doc] of Object.entries(built.books)) put(file, doc);
    return path.join(to, "map.json");
  }, options);
}

module.exports = { cutawaySheet, writeCutaway, misdrawn, beside, titleBox, clearTitle };
