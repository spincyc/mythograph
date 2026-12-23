// Builds a whole cutaway sheet from its sources, drawn to standard 3.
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
// refuses a sheet that would show one of the faults in misdrawn().
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const elevation = require("../../../atlas/render/elevation");
const K = require("../shapes");
const P = require("../paths");
const { steps } = require("../scene");
const { buildSourceIndex, loadSourceGroup, loadSheetSource, placeTier, plainText, sheetBooks, tagSheet } = require("../source");
const { tidy, faults, writeJSON } = require("../write");
const { paletteFor, GROUPS } = require("../palette");

const FRAME = 13, CORNER = 34; // the neat line, and how far its corner marks reach
// The sources call a place what it is; the renderer has fewer marks, and other ones for details.
const KIND = { fort: "fortress", town: "city", village: "camp", bridge: "pass", station: "landmark" };
const DETAIL_KIND = { fortress: "fort", temple: "landmark", camp: "village", capital: "town", city: "town", cross: "landmark" };
const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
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
 *              or { at: [x, y] } for a place that is a stretch of ground and not a thing
 *   worlds     { name: y }, the names of a stack in one column, top to bottom
 *   titles     { name: [x, y, angle, size, kind] } for other large names
 *   regions    { region id: [x, y, w, h] }
 *   figures    [{ entity, at, look }] the people and creatures of the text; look must
 *              be words from what the sources say of them, and at their height in units
 *   passages   { connection id: [[x, y], ...] }, the bends of each way between places,
 *              or true to bend every way on the sheet a little to one side
 *   buildings  [[x, y, w, h], ...] where straight walls and level floors are right
 *   cartouche  the middle of the title box; it is moved clear of the frame
 *   scale, axis, horizon, tints, omit
 */
function cutawaySheet(groupOrId, sheetOrId, layout = {}) {
  const group = typeof groupOrId === "string" ? loadSourceGroup(groupOrId) : groupOrId;
  const sheet = typeof sheetOrId === "string" ? loadSheetSource(group, sheetOrId).sheet : sheetOrId;
  const id = layout.id || sheet.sheet_id, src = buildSourceIndex(group), omit = new Set(layout.omit), scope = sheet.scope || {};
  const palette = layout.palette || (GROUPS[group.group] && paletteFor(group.group, group)), label = layout.scale || sheet.scale_label, loose = /not to scale/i.test(label || "");
  if (!layout.scene) throw new Error(`${id}: a cutaway needs a scene`);
  if (loose && layout.axis) throw new Error(`${id}: the sheet says that it is not to scale, so it cannot carry a scale; name the storeys with worlds`);

  const places = { settlements: {}, estimates: {}, details: {}, titles: { ...(layout.worlds ? steps(layout.worlds, layout.column) : {}), ...layout.titles } }, ticks = [], things = [], shown = new Map();
  for (const pid of scope.place_ids || Object.keys(layout.places || {})) {
    if (omit.has(pid)) continue;
    const place = group.byId.places.get(pid), own = layout.places?.[pid];
    if (!place) throw new Error(`${id}: the sources have no place "${pid}"`);
    if (!own) throw new Error(`${id}: ${pid} (${place.name}) is on the sheet and has no place in the layout; give it a thing or an at, or list it under omit`);
    const spot = own.thing ? beside(own.thing, own.side, own) : { at: own.at, offset: [10, 4] }, tier = own.tier || placeTier(sheet, pid) || (place.estimated ? "estimate" : "settlement");
    if (own.thing) { things.push({ id: pid, name: place.name, box: own.thing, at: spot.at }); if (tier === "settlement") ticks.push(spot.tick); }
    const entry = clean({ at: spot.at, offset: own.offset || spot.offset, major: own.major ?? (place.major || undefined), kind: own.kind || KIND[place.kind] || place.kind, minZoom: own.minZoom });
    if (tier === "estimate") places.estimates[place.name] = entry.at;
    else if (tier === "detail") places.details[place.name] = clean({ at: entry.at, offset: entry.offset, kind: own.kind || DETAIL_KIND[place.kind] || place.kind, minZoom: entry.minZoom ?? 1.7 });
    else if (tier !== "title") places.settlements[place.name] = entry;
    shown.set(place.name, pid);
  }
  for (const pid of Object.keys(layout.places || {})) if (![...shown.values()].includes(pid)) throw new Error(`${id}: the layout places "${pid}", which the sheet does not`);
  if (layout.regions) places.regions = Object.fromEntries(Object.entries(layout.regions).map(([rid, box]) => [group.byId.regions.get(rid)?.name || rid, box]));

  // Every figure answers to a record. What marks it out must be what the text says.
  const figures = list(layout.figures).map((f) => {
    const e = group.byId.entities.get(f.entity);
    if (!e) throw new Error(`${id}: the sources have no entity "${f.entity}"`);
    const said = plainText(`${e.physical_and_visual_motifs || ""} ${e.note || ""} ${e.role_summary || ""}`).toLowerCase(), missing = list(f.look).filter((w) => !said.includes(w.toLowerCase()));
    if (!list(f.look).length) throw new Error(`${id}: ${e.name} needs a look, the words of the text that this figure can be known by`);
    if (missing.length) throw new Error(`${id}: the sources do not give ${e.name} ${missing.map((w) => JSON.stringify(w)).join(" or ")}; they say: ${e.physical_and_visual_motifs || "nothing of how they look"}`);
    return clean({ entity: e.id, name: e.name, look: list(f.look), locator: e.locator, height: f.height, beast: f.beast, pose: f.pose });
  });

  const scene = tidy(K.group(typeof layout.scene === "function" ? layout.scene(palette) : layout.scene, P.strokes(ticks, 1.5, layout.tick))), data = { name: layout.name || sheet.name, title: sheet.title, author: sheet.author };
  const geography = clean({
    chart: "elevation", horizon: layout.horizon ?? 958, note: sheet.note, allEstimated: layout.allEstimated ?? (list(sheet.scope?.settlement_place_ids).every((p) => group.byId.places.get(p)?.estimated) || loose) ? true : undefined,
    scale: label ? { label } : undefined, axis: layout.axis, sources: [], structures: scene.structures, lines: scene.lines,
  });
  geography.cartouche = clearTitle(layout.cartouche || [1190, 80], { ...data, geography });

  const spotOf = (name) => places.settlements[name]?.at || places.estimates[name] || places.details[name]?.at;
  const aside = (cid) => { const c = group.byId.connections.get(cid), [a, b] = [spotOf(c?.from), spotOf(c?.to)]; return a && b ? [[cid, [[Math.round((a[0] + b[0]) / 2 - (b[1] - a[1]) / 6), Math.round((a[1] + b[1]) / 2 + (b[0] - a[0]) / 6)]]]] : []; };
  const passages = (layout.passages === true ? list(scope.connection_ids).flatMap(aside) : Object.entries(layout.passages || {})).map(([cid, via]) => {
    const c = group.byId.connections.get(cid);
    if (!c) throw new Error(`${id}: the sources have no connection "${cid}"`);
    return { from: c.from, to: c.to, via, mode: c.mode };
  });
  const joined = new Set(passages.flatMap((p) => [`${p.from}>${p.to}`, `${p.to}>${p.from}`]));
  // A route is drawn when every leg of it has a passage; one that would cut through
  // the walls is left off and reported.
  const unwalked = [], books = layout.passages ? sheetBooks(group, sheet.sheet_id).map((b) => ({
    title: b.title, unit: b.unit, series: b.series, limits: b.limits, sources: src.list,
    routes: b.routes.flatMap((r) => {
      const visits = r.visits.filter((v) => shown.has(v.place)).filter((v, i, all) => !i || all[i - 1].place !== v.place), gap = visits.slice(1).find((v, i) => !joined.has(`${visits[i].place}>${v.place}`));
      if (visits.length < 2 || gap) { unwalked.push(`${r.name}: ${gap ? `no passage leads to ${gap.place}` : "fewer than two of its stops are on the sheet"}`); return []; }
      return [clean({ name: r.name, major: Boolean(r.major), tint: layout.tints?.[r.key] || palette?.tint(list(r.entity_id)[0], { sheet: id }), time: r.time, note: r.note, refs: src.refs(list(r.refs)), stops: visits.map((v) => v.place), visits: visits.map((v) => clean({ id: v.id, place: v.place, label: v.label, locator: v.locator, note: v.note, refs: src.refs(list(v.refs)), links: v.links })) })];
    }),
  })).filter((b) => b.routes.length) : [];
  const walked = new Set(books.flatMap((b) => b.routes.flatMap((r) => r.stops.slice(1).flatMap((s, i) => [`${r.stops[i]}>${s}`, `${s}>${r.stops[i]}`]))));
  const used = passages.filter((p) => walked.has(`${p.from}>${p.to}`));
  src.refs(list(sheet.sources));
  geography.sources = src.list;

  const files = Object.fromEntries(books.map((b, i) => [`book-${String(i + 1).padStart(2, "0")}.json`, b]));
  const built = {
    id, geography, places, passages: used, books: files, things, buildings: layout.buildings || [], figures, data: { ...data, geography },
    map: clean({ version: 1, id, name: data.name, title: sheet.title, author: sheet.author, category: sheet.category, standard: 3, layout: "dense", preview: [14, 14, 1372, 932], companion: layout.companion, geography: "geography.json", places: "places.json", passages: used.length ? "passages.json" : undefined, books: Object.keys(files) }),
  };
  const wrong = [...faults({ id, name: data.name, note: geography.note, sources: geography.sources, geography, places, passages: used, books }), ...misdrawn(built)];
  if (wrong.length) throw new Error(`${id} was not built:\n  - ${wrong.join("\n  - ")}`);
  if (group.sheets[sheet.sheet_id]) tagSheet(group, sheet.sheet_id, { geography, places, books });
  built.report = { places: shown.size, figures, unwalked, omitted: [...omit], structures: geography.structures.length, bytes: JSON.stringify(geography).length };
  return built;
}

// An upright rectangle, or as good as one.
function boxy(points) {
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return points.every(([x, y]) => Math.min(x - x0, x1 - x) < 1.5 && Math.min(y - y0, y1 - y) < 1.5) ? [x0, y0, x1 - x0, y1 - y0] : null;
}

// Every fault of a cutaway that can be found without looking at it, in words.
function misdrawn({ geography, places = {}, things = [], buildings = [], figures = [], data }) {
  const out = [], spots = { ...places.settlements, ...Object.fromEntries(Object.entries(places.estimates || {}).map(([k, v]) => [k, Array.isArray(v) ? { at: v } : v])) };
  geography.structures.forEach((s, i) => {
    if (s.kind !== "water" && s.kind !== "foundation") return;
    const b = boxy(s.points);
    if (b && b[2] > 90 && b[3] > 8 && !buildings.some((o) => b[0] >= o[0] - 2 && b[1] >= o[1] - 2 && b[0] + b[2] <= o[0] + o[2] + 2 && b[1] + b[3] <= o[1] + o[3] + 2))
      out.push(`structures[${i}]: the ${s.kind === "water" ? "water" : "ground"} at ${b.map(Math.round).join(", ")} is a plain rectangle; draw it with ${s.kind === "water" ? "pondOn or shoreline" : "terrain"} from kit/scene, or list the building it belongs to under buildings`);
  });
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

function writeCutaway(dir, built) {
  fs.mkdirSync(dir, { recursive: true });
  const put = (file, doc) => writeJSON(path.join(dir, file), doc);
  put("map.json", built.map);
  put("geography.json", built.geography);
  put("places.json", built.places);
  if (built.passages.length) put("passages.json", built.passages);
  for (const [file, doc] of Object.entries(built.books)) put(file, doc);
  return path.join(dir, "map.json");
}

module.exports = { cutawaySheet, writeCutaway, misdrawn, beside, titleBox, clearTitle };
