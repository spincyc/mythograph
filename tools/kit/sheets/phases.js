// Builds a sheet of 3 to 6 states of one place from its sources, drawn to standard 3.
//
//   const { phasesSheet, writePhases } = require("../../kit/sheets/phases");
//   const built = phasesSheet("group", "group-siege", {
//     city: { … },                                     the same plan as the city sheet, or plan
//     window: [290, 150, 860, 640],
//     at: { "west-camp": [340, 560] },                 what is no gate, square or landmark of the plan
//     sides: { crown: { tint: "#a3352c" }, town: {} }, houses of the sources
//   });
//   writePhases("data/group-siege", built);
//
// The states are the sheet's presets, in order, and each names its events. An event
// gives the date, the places and the evidence, its kind says what is drawn, and its
// people say for which side. An event without a date, a locator or a place is refused,
// and so is a sheet that the review would send back.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { city } = require("../city");
const { phases, MARKS } = require("../phases");
const { loadSourceGroup, loadSheetSource, buildSourceIndex, sheetTours, tagSheet } = require("../source");
const { tidy, writeJSON } = require("../write");
const { evidence, proved } = require("./land");

const TOURS = ["#24507c", "#a3352c", "#5b7a3a", "#8a6420"];
const list = (v) => v || [], clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && !(Array.isArray(v) && !v.length)));
// Words that sources use for the same thing.
const ALSO = { assault: "attack", storm: "attack", escalade: "attack", bombardment: "battery", siege: "camp", muster: "camp", burning: "fire", fall: "loss", capture: "loss", march: "move", retreat: "move", landing: "fleet", defence: "held" };

// "3 May 1431" and "4 May 1431" are "3 to 4 May 1431".
function spanOf(from, to) {
  if (from === to) return from;
  const a = from.split(" "), b = to.split(" ");
  while (a.length > 1 && a.at(-1) === b.at(-1) && b.length > 1) { a.pop(); b.pop(); }
  return `${a.join(" ")} to ${to}`;
}

/**
 * layout:
 *   city or plan   the base, which every state inherits
 *   window         [x, y, w, h], the part of it to show. By default the town and some ground round it
 *   at             { place_id: [x, y] }
 *   sides          { house_id: { label, tint } }
 *   marks          { event_id: { kind, side, points, via, quarter, name } }, where the event itself does not say it.
 *                  quarter is the id of the quarter that burnt, points overrule the places, name shortens the words
 *   dates          { preset_id: text }, when the dates of its events do not make a good heading
 *   lead           the number, from 0, of a state to draw large   names  false, or the ids of the plan to name
 */
function phasesSheet(groupOrId, sheetOrId, layout = {}) {
  const group = typeof groupOrId === "string" ? loadSourceGroup(groupOrId) : groupOrId;
  const sheet = typeof sheetOrId === "string" ? loadSheetSource(group, sheetOrId).sheet : sheetOrId, id = layout.id || sheet.sheet_id, fail = (text) => { throw Error(`${id}: ${text}`); };
  if (!layout.city && !layout.plan) fail("the layout needs city or plan, the base that every state inherits");
  const named = new Map([...group.geography.places, ...list(group.geography.named_features), ...list(group.geography.named_roads), ...list(group.geography.regions)].map((r) => [r.id, r.name]));
  const spec = layout.city && Object.fromEntries(Object.entries(layout.city).map(([k, v]) => [k, ["gates", "squares", "landmarks", "streets", "water", "quarters"].includes(k) ? v.map((p) => ({ ...p, name: named.get(p.id) })) : v]));
  const plan = layout.plan || city(spec), quarters = new Set(list(plan.quarters).map((q) => q.id));
  const where = (pid) => layout.at?.[pid] || (() => { try { return plan.spot(pid); } catch { return fail(`the layout gives no place on the plan for ${pid}`); } })();
  const near = (p) => plan.rim && plan.wall && [...plan.rim].some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 26);

  const states = list(sheet.presets), sides = {}, seen = new Map();
  for (const [house, s] of Object.entries(layout.sides || {})) sides[house] = { ...s, label: s.label || group.byId.houses.get(house)?.name || fail(`no house called ${house} in the sources`) };
  const told = states.map((state) => {
    const events = list(state.event_ids).map((eid) => group.byId.events.get(eid) || fail(`${state.id} names an unknown event, ${eid}`));
    const marks = events.map((e) => {
      const own = layout.marks?.[e.id] || {}, kind = own.kind || (MARKS[e.kind] ? e.kind : ALSO[e.kind]) || "note";
      if (seen.has(e.id)) fail(`${e.id} is in two states, ${seen.get(e.id)} and ${state.id}`);
      seen.set(e.id, state.id);
      if (!list(e.refs).length || !e.locator) fail(`${e.id} cites nothing. A state shows only what the sources give.`);
      if (!e.calendar_date) fail(`${e.id} has no date`);
      // A shorter name may leave things out, but it may not add any.
      const { fault } = own.name ? evidence(`The name "${own.name}"`, { text: own.name, source: e.id }, group) : {};
      if (fault) fail(fault);
      const side = own.side || list(e.people).map((p) => group.byId.entities.get(p.entity_id)?.house_id).find((h) => sides[h]);
      let points = own.points || list(e.place_ids).map(where);
      if (!points.length) fail(`${e.id} happens nowhere on the plan`);
      if (own.via) points = [points[0], ...own.via, ...points.slice(1)];
      // A line held from tower to tower follows the wall. In the streets it follows them.
      else if (!own.points && kind === "held" && points.length > 1) points = points.slice(1).flatMap((b, i) => { const a = points[i], way = near(a) && near(b) ? plan.along(a, b) : plan.walk?.(a, b) || [a, b]; return i ? way.slice(1) : way; });
      const quarter = own.quarter || (kind === "loss" || kind === "fire" ? list(e.place_ids).find((p) => quarters.has(p)) : undefined);
      return clean({ id: e.id, kind, side, points, quarter, name: own.name || e.name, locator: e.locator, event: e });
    });
    const dates = [...new Set(events.map((e) => e.calendar_date))];
    return { id: state.id, title: state.label, note: state.note, date: layout.dates?.[state.id] || (spanOf(dates[0], dates.at(-1))), marks };
  });
  const xs = list(plan.rim).map((p) => p[0]), ys = list(plan.rim).map((p) => p[1]), pad = 90;
  const window = layout.window || (xs.length ? [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + 2 * pad, Math.max(...ys) - Math.min(...ys) + 2 * pad] : [0, 0, 1400, 960]);
  const drawn = phases({ plan, window, sides, phases: told, lead: layout.lead, names: layout.names, heading: { name: sheet.name, title: sheet.title, author: sheet.author, note: sheet.subtitle || "Only what the text states is drawn.", ...layout.heading } });

  // Every event is a stop. The reader follows all of them, or one of the tours.
  const src = buildSourceIndex(group, sheet.sources || [], { autoAdd: true }), stops = new Map(drawn.stops.map((s) => [s.id, s])), all = told.flatMap((p) => p.marks.map((m) => ({ ...m, state: p })));
  const names = new Set();
  for (const s of drawn.stops) { if (names.has(s.name)) fail(`two events are called "${s.name}". Give one another name in marks.`); names.add(s.name); }
  const settlements = Object.fromEntries(drawn.stops.map((s) => [s.name, { at: s.at, offset: [12, 4], minZoom: 2.2, kind: "illustrated" }]));
  const volumes = list(sheet.books).length ? sheet.books : group.manifest.volumes, books = {};
  volumes.forEach((b, n) => {
    const work = group.byId.volumes.get(b.work_id), own = buildSourceIndex(group), here = all.filter((m) => list(m.event.work_ids).includes(b.work_id));
    const main = clean({ name: "State by state", major: true, tint: "#6a4a2c", note: sheet.idea || sheet.reader_question, refs: own.refs([...new Set(here.flatMap((m) => m.event.refs))]), stops: here.map((m) => m.name), visits: here.map((m) => clean({ id: `state-by-state/${m.id}`, place: m.name, label: `${m.state.title}, ${m.event.calendar_date}`, locator: m.event.locator, note: m.event.note, refs: own.refs(m.event.refs) })) });
    // The tours of the sheet tell the same days from one side, in their own words.
    const tours = sheetTours(group, sheet.sheet_id, b.work_id).map((t, k) => { const kept = t.stops.filter((s) => stops.has(s.event_id)); return clean({ name: t.name, major: t.major || undefined, tint: TOURS[k % TOURS.length], time: t.time, note: t.note, refs: own.refs([...new Set(kept.flatMap((s) => list(s.refs)))]), stops: kept.map((s) => stops.get(s.event_id).name), visits: kept.map((s) => clean({ id: s.id, place: stops.get(s.event_id).name, label: s.label, locator: s.locator, note: s.note, refs: own.refs(list(s.refs)), links: s.links })) }); });
    const routes = [main, ...tours].filter((r) => r.stops.length > 1);
    if (routes.length) books[`book-${String(n + 1).padStart(2, "0")}.json`] = clean({ title: work.title, unit: "book", series: b.series || sheet.title, limits: b.limits || sheet.note, sources: own.list, routes });
  });
  const passages = new Map();
  for (const r of Object.values(books).flatMap((b) => b.routes)) r.stops.slice(1).forEach((to, i) => {
    const from = r.stops[i], [a, b] = [from, to].map((name) => drawn.stops.find((s) => s.name === name)), key = from + "\n" + to;
    if (passages.has(key)) return;
    passages.set(key, a.phase === b.phase ? { from, to, directed: true, mode: "land", via: [[Math.round((a.at[0] + b.at[0]) / 2 + (b.at[1] - a.at[1]) * 0.12), Math.round((a.at[1] + b.at[1]) / 2 - (b.at[0] - a.at[0]) * 0.12)]] } : { from, to, directed: true, break: `The plan passes from “${told[a.phase].title}” to “${told[b.phase].title}”.` });
  });

  for (const m of all) src.refs(m.event.refs);
  const part = tidy(drawn.part), geography = { chart: "land", survey: true, phases: true, note: sheet.note, sources: src.list, structures: part.structures, ...(part.lines.length && { lines: part.lines }) };
  const places = { settlements, titles: drawn.titles, regions: Object.fromEntries(drawn.frames.map((f) => [f.title, f.box])) };
  const map = clean({ version: 1, standard: 3, id, name: sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, kind: sheet.kind, former: sheet.former, lead: sheet.lead || undefined, layout: "urban", geography: "geography.json", land: "land.json", places: "places.json", passages: "passages.json", books: Object.keys(books) });
  if (group.sheets[sheet.sheet_id]) tagSheet(group, sheet.sheet_id, { geography, places, books: Object.values(books) });
  return { map, geography, land: {}, places, passages: [...passages.values()], books, plan, report: { faults: [...list(plan.faults), ...drawn.faults], states: told.length, events: all.length, marks: Object.fromEntries(Object.keys(MARKS).map((k) => [k, all.filter((m) => m.kind === k).length]).filter(([, n]) => n)), scale: drawn.frames.map((f) => Math.round(f.scale * 100) / 100), numbersOnly: all.filter((m) => m.kind === "note").map((m) => m.id) } };
}

function writePhases(dir, built, options) {
  return proved(dir, { id: built.map.id, faults: built.report.faults }, (to) => {
    fs.mkdirSync(to, { recursive: true });
    for (const file of ["map", "geography", "land", "places", "passages"]) writeJSON(path.join(to, file + ".json"), built[file]);
    for (const [file, doc] of Object.entries(built.books)) writeJSON(path.join(to, file), doc);
    return path.join(to, "map.json");
  }, options);
}

module.exports = { phasesSheet, writePhases, ALSO };
