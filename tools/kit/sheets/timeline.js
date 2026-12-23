// Builds a whole timeline sheet from its sources, drawn to standard 3.
//
//   const { timelineSheet, writeTimeline } = require("../../kit/sheets/timeline");
//   const built = timelineSheet("solar-cycle", "solar-cycle-timeline", {
//     tints: { whorl: "#9c6a22" }, lead: ["lnk-claw-bootstrap"],
//   });
//   writeTimeline("data/solar-cycle-timeline", built);
//
// The sources say what happened, when, where and to whom. The layout says only
// what to follow and in which colours. Places on the plate are not given: the
// renderer works them out, and this builder reads the plate back and refuses
// one that puts a name in the wrong era.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const timeline = require("../../../atlas/render/timeline-layout");
const { buildSourceIndex, loadSourceGroup, loadSheetSource, scopeFilter, sheetTours, tagSheet } = require("../source");
const { writeJSON } = require("../write");
const { PALETTE, TRACK_KIND, SPAN_KIND, CERTAINTY, presentAt, readingNumbers, convergence, list, clean } = require("../timeline");

/**
 * layout, every field optional:
 *   form      "chronicle", "cycle" or "braid"; by default what the sheet recommends
 *   tints     { track or region id: "#hex" }
 *   lead      ids of the few links that carry the argument, drawn heavy
 *   major     ids of the few events to set large; by default what the sources call major
 *   breaks    ids of eras after which years are passed over; two strokes on the ruler say so
 *   omit      ids of events, spans and links to leave out of this plate
 *   names     { id: shorter name } for an event, span, link, track or era
 *   threads, regions, knots, lasts    the braid form: see convergence() in ../timeline
 *   numerals  false to leave out the reading numbers of a braid
 */
function timelineSheet(groupOrId, sheetOrId, layout = {}) {
  const group = typeof groupOrId === "string" ? loadSourceGroup(groupOrId) : groupOrId;
  const sheet = typeof sheetOrId === "string" ? loadSheetSource(group, sheetOrId).sheet : sheetOrId;
  const id = layout.id || sheet.sheet_id, ch = group.chronology, src = buildSourceIndex(group), scope = sheet.scope || {};
  const form = layout.form || String(sheet.recommended_form || "").split(":")[1] || "chronicle";
  if (!["chronicle", "cycle", "braid"].includes(form)) throw new Error(`${id}: the ${form} form has no builder; use chronicle, cycle or braid`);
  const large = layout.major && new Set(layout.major), omit = new Set(layout.omit), names = layout.names || {};
  const pick = (all, ids) => (ids ? scopeFilter(all, ids) : list(all)).filter((r) => !omit.has(r.id));
  const named = (r, own) => names[r.id] || own;

  const eras = pick(ch.eras, scope.era_ids), eraIds = new Set(eras.map((e) => e.id));
  const events = pick(ch.events, scope.event_ids).filter((e) => eraIds.has(e.era_id));
  if (!events.length) throw new Error(`${id}: no events are left on the sheet`);
  const shown = new Set(events.map((e) => e.id));
  const links = pick(ch.links, scope.event_link_ids).filter((l) => shown.has(l.from_id) && shown.has(l.to_id));
  const lead = new Set(layout.lead);
  for (const l of lead) if (!links.some((k) => k.id === l)) throw new Error(`${id}: the lead link "${l}" is not on the sheet`);
  for (const m of large || []) if (!shown.has(m)) throw new Error(`${id}: the major event "${m}" is not on the sheet`);
  const braid = form === "braid" ? convergence(group, eras, events, { ...layout, threads: list(layout.threads) }) : null;
  if (braid && braid.ribbons.length < 2) throw new Error(`${id}: the braid form needs layout.threads, the people and armies to follow`);
  const spans = braid ? [] : pick(ch.spans, scope.span_ids);
  const tracks = braid ? list(layout.regions) : pick(ch.tracks, scope.track_ids);

  const actors = list(sheet.actors), keyOf = new Map(actors.map((a) => [a.entity_id, a.id]));
  const threadsOf = (ev) => (braid ? braid.threads.filter((th) => th.at.includes(ev)).map((th) => th.id) : []);
  const here = (r) => [...new Set([...threadsOf(r), ...presentAt(r).map((e) => keyOf.get(e)).filter(Boolean)])];
  const numerals = braid && layout.numerals !== false ? readingNumbers(group, eras, events) : new Map();
  const reading = sheet.wording?.reading_segments || {};
  const cited = [...list(ch.refs), ...pick(ch.calendar_seams, scope.calendar_seam_ids || []).flatMap((s) => list(s.refs)), ...pick(ch.frame_interruptions, scope.frame_interruption_ids || []).flatMap((s) => list(s.refs)), ...spans.flatMap((s) => list(s.refs))];

  const geography = clean({
    chart: "timeline", archetype: form, calendar: sheet.calendar_title || ch.calendar_label || sheet.subtitle, note: sheet.note, keyLabels: sheet.key_labels,
    eras: eras.map((e) => clean({ id: e.id, label: named(e, e.label), shortLabel: braid ? numerals.get(e.id) : sheet.wording?.era_labels?.[e.id], dates: e.dates, t0: e.t0, t1: e.t1, kind: e.kind })),
    scale: list(layout.breaks).length ? { segments: eras.map((e) => clean({ id: e.id, t0: e.t0, t1: e.t1, breakAfter: layout.breaks.includes(e.id) || undefined })) } : undefined,
    axis: list(sheet.axis_marks).length && !braid ? { label: sheet.axis_title, ticks: sheet.axis_marks.filter((m) => eraIds.has(m.era_id)).map((m) => clean({ t: m.t, segment: m.era_id, label: m.label, major: m.major || undefined })) } : undefined,
    [braid ? "regions" : "tracks"]: tracks.map((t, i) => clean({ id: t.id, label: named(t, t.label), sublabel: t.sublabel, kind: TRACK_KIND[t.kind] || t.kind || (braid ? "faction" : undefined), tint: layout.tints?.[t.id] || t.tint || PALETTE[i % PALETTE.length] })),
    ribbons: braid?.ribbons, sessions: braid?.sessions,
    spans: spans.map((s) => clean({ id: s.id, label: named(s, s.label), track: s.track_id, t0: s.t0, t1: s.t1, kind: SPAN_KIND[s.kind] || s.kind, certainty: CERTAINTY[s.certainty], books: s.books, actors: here(s), note: s.note })),
    events: events.map((e) => clean({
      id: e.id, name: named(e, e.name), t: e.t, era: e.era_id, track: braid ? undefined : e.track_id, date: e.calendar_date, tAlt: e.t_alt, altDate: e.alt_date, kind: e.kind, major: (large ? large.has(e.id) : e.major) || undefined, certainty: CERTAINTY[e.certainty],
      books: e.books, actors: here(e), readingOrder: e.reading_order, readingSegment: reading[e.id] || list(e.work_ids).map((w) => reading[w]).find(Boolean), axisLabel: sheet.wording?.event_axis_labels?.[e.id],
      locator: e.locator, note: e.note, refs: src.refs(list(e.refs)),
    })),
    links: links.map((l) => clean({ from: l.from_id, to: l.to_id, kind: l.kind, label: named(l, l.label), major: lead.has(l.id) || undefined, certainty: CERTAINTY[l.certainty], books: l.books, locator: l.locator, note: l.note, refs: src.refs(list(l.refs)) })),
    chronology: ch.calendar_basis && clean({ basis: ch.calendar_basis, uncertainty: ch.uncertainty_note, travel: ch.travel_note, refs: src.refs([...new Set(cited)]) }),
    dynamic: clean({
      defaultProjection: sheet.default_projection || "calendar-worlds", projections: braid ? undefined : sheet.projections || ["calendar-worlds", "reading"], timeUnit: sheet.time_unit,
      bookOrder: list(sheet.book_order).map((w) => group.byId.volumes.get(w).title),
      actors: braid ? undefined : actors.map((a, i) => clean({ id: a.id, label: a.label, color: layout.tints?.[a.id] || PALETTE[i % PALETTE.length], kind: a.kind, trackId: a.track_id })),
      presets: braid ? undefined : list(sheet.presets).map((p) => clean({ id: p.id, label: p.label, note: p.note, projection: p.projection, trackIds: p.track_ids, domain: p.domain, fitAxes: p.fit_axes })),
    }),
  });

  // Read the plate back as it will be drawn.
  const geom = timeline.prepare({ ...geography, standard: 3 });
  const wrong = misplaced(geom);
  if (wrong.length) throw new Error(`${id}: the plate would mislead\n  ${wrong.join("\n  ")}`);

  const books = shelves(group, sheet, geography, layout);
  geography.sources = src.list;
  // The ids and the volume limits of each record go with it into the reader.
  if (group.sheets[sheet.sheet_id]) tagSheet(group, sheet.sheet_id, { geography, places: {} });
  const regions = Object.fromEntries(geom.eras.map((e) => [e.label, [e.xLeft, e.yTop, e.xRight - e.xLeft, e.yBottom - e.yTop].map(Math.round)]));
  return {
    id,
    map: clean({
      version: 1, id, name: layout.name || sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, standard: 3, layout: "dense", preview: [14, 14, 1372, 932],
      companion: layout.companion, geography: "geography.json", places: "places.json", books: Object.keys(books),
    }),
    geography, places: { regions }, books,
    report: {
      form, events: events.length, eras: eras.length, tracks: tracks.length, spans: spans.length, links: links.length, threads: braid?.ribbons.length, knots: braid?.sessions.length, crossings: geom.crossings,
      indexed: geom.clusters.map((c) => ({ n: c.n, events: c.eventIds })), unlabelled: geom.links.filter((l) => l._unlabelled).map((l) => l.label), unlinked: geom.links.filter((l) => l._hidden).map((l) => l.label || `${l.from} to ${l.to}`),
    },
  };
}

// Every name that stands outside its own era or its own band.
function misplaced(geom) {
  const out = [], eras = new Map(geom.eras.flatMap((e) => [[e.id, e], [e.segment || e.id, e]]));
  for (const ev of geom.events) {
    const name = ev.segment || ev.era, era = (name && eras.get(name)) || geom.eras.find((e) => ev.t >= e.t0 && ev.t <= e.t1), box = ev._labelBox || (ev._clusterNo && [...ev.at, ...ev.at]);
    if (!box) { out.push(`"${ev.name}" is neither named nor in the index`); continue; }
    if (box[0] < era.xLeft - 1 || box[2] > era.xRight + 1 || ev.at[0] < era.xLeft - 1 || ev.at[0] > era.xRight + 1) out.push(`"${ev.name}" stands outside its era, "${era.label}"`);
    const cells = ev._trackObj?._cells;
    if (cells?.length && !cells.some((c) => c.era === era._idx && box[1] >= c.box[1] - 1 && box[3] <= c.box[3] + 1)) out.push(`"${ev.name}" stands outside its band, "${ev._trackObj.label}"`);
  }
  return out;
}

// One book file for each volume that has a tour, as the reader opens them.
function shelves(group, sheet, geography, layout) {
  const tours = sheetTours(group, sheet.sheet_id), byId = new Map(geography.events.map((e) => [e.id, e]));
  const books = list(sheet.books).length ? sheet.books : group.manifest.volumes;
  const out = {};
  books.forEach((b, i) => {
    const work = group.byId.volumes.get(b.work_id), src = buildSourceIndex(group);
    const routes = tours.filter((t) => t.work_id === b.work_id).map((t, k) => {
      const stops = t.stops.filter((s) => byId.has(s.event_id));
      const visits = stops.map((s) => clean({ id: s.id, place: byId.get(s.event_id).name, label: s.label, locator: s.locator, note: s.note, refs: src.refs(list(s.refs)), links: s.links }));
      return clean({ name: t.name, major: t.major || undefined, tint: PALETTE[(i + k) % PALETTE.length], time: t.time, note: t.note, refs: src.refs([...new Set([...list(t.refs), ...stops.flatMap((s) => list(s.refs))])]), stops: visits.map((v) => v.place), visits });
    }).filter((r) => r.stops.length > 1);
    if (routes.length) out[b.file || `book-${String(i + 1).padStart(2, "0")}.json`] = clean({ title: work.title, unit: "book", series: b.series || sheet.title, limits: b.limits || layout.limits || sheet.note, sources: src.list, routes });
  });
  return out;
}

function writeTimeline(dir, built) {
  fs.mkdirSync(dir, { recursive: true });
  const put = (file, doc) => writeJSON(path.join(dir, file), doc);
  put("map.json", built.map);
  put("geography.json", built.geography);
  put("places.json", built.places);
  for (const [file, doc] of Object.entries(built.books)) put(file, doc);
  return path.join(dir, "map.json");
}

module.exports = { timelineSheet, writeTimeline, misplaced };
