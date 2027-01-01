// Builds a whole timeline sheet from its sources, drawn to standard 3 or 4.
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
const { writeJSON, tidy } = require("../write");
const { smooth, dist, round } = require("../shapes");
const { simplify } = require("../map");
const { wrapped } = require("../../../atlas/render/labels");
const { byReason, emptyReason, shortened } = require("../../review/joins");
const { proved } = require("./land");
const { PALETTE, TRACK_KIND, SPAN_KIND, LINK_KIND, EVENT_SIGN, CERTAINTY, presentAt, readingNumbers, convergence, list, clean } = require("../timeline");

/**
 * layout, every field optional:
 *   form      "chronicle", "cycle" or "braid"; by default what the sheet recommends
 *   tints     { track or region id: "#hex" }
 *   lead      ids of the few links that carry the argument, drawn heavy
 *   major     ids of the few events to set large; by default what the sources call major
 *   breaks    ids of eras after which years are passed over; two strokes on the ruler say so
 *   omit      { id: why } for an event, span, link, track or era left out of this plate. An
 *             era takes its events with it
 *   names     { id: shorter name } for an event, span, link, track or era: the name in the
 *             sources with words left out
 *   threads, regions, knots, lasts    the braid form: see convergence() in ../timeline
 *   numerals  false to leave out the reading numbers of a braid
 *   picture   a painting in place of bands and a ruler: see painted() below
 */
function timelineSheet(groupOrId, sheetOrId, layout = {}) {
  const group = typeof groupOrId === "string" ? loadSourceGroup(groupOrId) : groupOrId;
  const sheet = typeof sheetOrId === "string" ? loadSheetSource(group, sheetOrId).sheet : sheetOrId;
  const id = layout.id || sheet.sheet_id, ch = group.chronology, src = buildSourceIndex(group), scope = sheet.scope || {};
  const form = layout.form || String(sheet.recommended_form || "").split(":")[1] || "chronicle";
  if (!["chronicle", "cycle", "braid"].includes(form)) throw new Error(`${id}: the ${form} form has no builder; use chronicle, cycle or braid`);
  if (Array.isArray(layout.omit) && layout.omit.length) throw new Error(`${id}: layout.omit gives no reasons. Write { "${layout.omit[0]}": "why it is not on the plate" }`);
  const large = layout.major && new Set(layout.major), reasons = Array.isArray(layout.omit) ? {} : layout.omit || {}, omit = new Set(Object.keys(reasons)), names = layout.names || {};
  const pick = (all, ids) => (ids ? scopeFilter(all, ids) : list(all)).filter((r) => !omit.has(r.id));
  const named = (r, own) => names[r.id] || own;

  // A slip of the pen in the layout would change nothing, and nobody would see it.
  const known = new Map(["eras", "events", "spans", "links", "tracks"].map((k) => [k, new Set(list(ch[k]).map((r) => r.id))])), any = new Set([...known.values()].flatMap((s) => [...s]));
  const own = new Set([...list(layout.regions), ...list(layout.threads), ...list(sheet.actors)].map((r) => r.id)), strange = [];
  const look = (where, ids, ...sets) => { for (const k of ids || []) if (!sets.some((s) => s.has(k))) strange.push(`${where}: ${k}`); };
  look("omit", omit, any);
  look("names", Object.keys(names), any, own);
  look("tints", Object.keys(layout.tints || {}), known.get("tracks"), own, new Set(list(sheet.tours).map((t) => t.id)));
  for (const [part, k] of [["events", "events"], ["eras", "eras"], ["links", "links"]]) look(`picture.${part}`, Object.keys(layout.picture?.[part] || {}), known.get(k));
  look("breaks", layout.breaks, known.get("eras"));
  look("knots", layout.knots, known.get("events"));
  look("lasts", Object.keys(layout.lasts || {}), known.get("events"));
  if (strange.length) throw new Error(`${id}: the layout names what the sources do not hold\n  ${strange.join("\n  ")}`);

  const refuse = (what, wrong) => { if (wrong.length) throw new Error(`${id}: ${what}\n  ${wrong.join("\n  ")}`); };
  refuse("layout.omit needs a reason for each, in a few words that say something of it", Object.entries(reasons).filter(([, why]) => emptyReason(why)).map(([k, why]) => `${k}: ${JSON.stringify(why)}`));
  const records = new Map(["eras", "events", "spans", "links", "tracks"].flatMap((k) => list(ch[k])).map((r) => [r.id, r])), called = (r) => r.name || r.label;
  refuse("layout.names may only leave words out of the name in the sources", Object.entries(names).filter(([k, name]) => records.has(k) && !shortened(name, called(records.get(k)))).map(([k, name]) => `${k}: "${name}", which the sources call "${called(records.get(k))}"`));

  const eras = pick(ch.eras, scope.era_ids), eraIds = new Set(eras.map((e) => e.id));
  const events = pick(ch.events, scope.event_ids).filter((e) => eraIds.has(e.era_id));
  if (!events.length) throw new Error(`${id}: no events are left on the sheet`);
  refuse("these eras hold no event any more. Leave them out in layout.omit too, or keep one of their events", eras.filter((e) => !events.some((v) => v.era_id === e.id)).filter((e) => list(ch.events).some((v) => v.era_id === e.id && omit.has(v.id))).map((e) => `${e.id}: ${e.label}`));
  const shown = new Set(events.map((e) => e.id));
  const links = pick(ch.links, scope.event_link_ids).filter((l) => shown.has(l.from_id) && shown.has(l.to_id));
  const lead = new Set(layout.lead);
  for (const l of lead) if (!links.some((k) => k.id === l)) throw new Error(`${id}: the lead link "${l}" is not on the sheet`);
  for (const m of large || []) if (!shown.has(m)) throw new Error(`${id}: the major event "${m}" is not on the sheet`);
  const braid = form === "braid" ? convergence(group, eras, events, { ...layout, threads: list(layout.threads) }) : null;
  if (braid && braid.ribbons.length < 2) throw new Error(`${id}: the braid form needs layout.threads, the people and armies to follow`);
  if (layout.picture && braid) throw new Error(`${id}: a picture goes with the chronicle and the cycle, not with the braid`);
  const art = layout.picture && painted(id, layout.picture, events.map((e) => ({ id: e.id, name: named(e, e.name), major: Boolean(large ? large.has(e.id) : e.major) })), lead);
  const ruled = layout.standard === 4 && form === "chronicle" && !art;
  // A span of years that are not on the plate has nowhere to stand, and a painting has no bands for one.
  const spans = braid || art ? [] : pick(ch.spans, scope.span_ids).filter((s) => eras.some((e) => e.t0 <= s.t1 && e.t1 >= s.t0));
  const tracks = braid ? list(layout.regions) : pick(ch.tracks, scope.track_ids);

  const actors = list(sheet.actors), keyOf = new Map(actors.map((a) => [a.entity_id, a.id]));
  const threadsOf = (ev) => (braid ? braid.threads.filter((th) => th.at.includes(ev)).map((th) => th.id) : []);
  const here = (r) => [...new Set([...threadsOf(r), ...presentAt(r).map((e) => keyOf.get(e)).filter(Boolean)])];
  const numerals = braid && layout.numerals !== false ? readingNumbers(group, eras, events) : new Map();
  const reading = sheet.wording?.reading_segments || {};
  const cited = [...list(ch.refs), ...pick(ch.calendar_seams, scope.calendar_seam_ids || []).flatMap((s) => list(s.refs)), ...pick(ch.frame_interruptions, scope.frame_interruption_ids || []).flatMap((s) => list(s.refs)), ...spans.flatMap((s) => list(s.refs))];

  // Automatic canonical within_id parent pointers from source.geography.places for side-by-side map sync.
  const placeParents = {};
  for (const pl of list(group.geography?.places)) {
    if (pl.id && pl.within_id && pl.id !== pl.within_id) placeParents[pl.id] = pl.within_id;
  }
  const sourceTheaters = list(layout.theaters).length ? list(layout.theaters) : list(group.geography?.theaters);
  const validTheaterIds = new Set(sourceTheaters.map((th) => th.id).filter(Boolean));
  const resolveTheater = (ev) => {
    if (ev.theater_id && validTheaterIds.has(ev.theater_id)) return ev.theater_id;
    if (ev.theater && validTheaterIds.has(ev.theater)) return ev.theater;
    if (!validTheaterIds.size) return undefined;
    const sc = ev.scene_id ? group.byId.scenes?.get(ev.scene_id) : null;
    const pids = list(ev.place_ids).length ? list(ev.place_ids) : [...new Set([...(sc?.place_id ? [sc.place_id] : []), ...(ev.place_id ? [ev.place_id] : []), ...list(sc?.place_ids)])];
    for (const pid of pids) {
      let cur = pid;
      for (let depth = 0; cur && depth < 8; depth++) {
        const th = group.byId.places?.get(cur)?.theater_id;
        if (th && validTheaterIds.has(th)) return th;
        cur = placeParents[cur] || group.byId.places?.get(cur)?.within_id || null;
      }
    }
    return undefined;
  };
  const booksOf = (r) => {
    if (list(r.books).length) return list(r.books);
    return list(r.work_ids).map((w) => group.byId.volumes?.get(w)?.title).filter(Boolean);
  };

  // 3-tier semantic zoom LOD stratification (Tier 0 = 1x resting milestones, Tier 1 = 1.6x chapter/arc beats, Tier 2 = 2.8x scene detail).
  const lodCap = !braid && !art && (events.length > 80 || Boolean(layout.tier0) || Boolean(layout.lod));
  const restingSet = lodCap ? new Set() : null;
  const tier1Set = lodCap ? new Set() : null;
  if (lodCap) {
    if (layout.tier0) {
      for (const eid of layout.tier0) if (shown.has(eid)) restingSet.add(eid);
    } else {
      const cap = layout.restingCap || 36;
      const perEra = Math.max(2, Math.floor(cap / Math.max(1, eras.length)));
      const byEra = new Map(eras.map((era) => [era.id, []]));
      for (const ev of events) {
        const bucket = byEra.get(ev.era_id);
        if (bucket) bucket.push(ev);
      }
      for (const era of eras) {
        const inEra = byEra.get(era.id) || [];
        if (!inEra.length) continue;
        const majors = inEra.filter((e) => (large ? large.has(e.id) : e.major));
        const pool = (majors.length ? majors : inEra).slice().sort((a, b) => a.t - b.t);
        const step = Math.max(1, Math.ceil(pool.length / perEra));
        let added = 0;
        for (let i = 0; i < pool.length && added < perEra; i += step) {
          restingSet.add(pool[i].id);
          added++;
        }
      }
    }
    if (layout.tier1) {
      for (const eid of layout.tier1) if (shown.has(eid) && !restingSet.has(eid)) tier1Set.add(eid);
    } else {
      const linkDeg = new Map();
      for (const l of links) {
        linkDeg.set(l.from_id, (linkDeg.get(l.from_id) || 0) + 1);
        linkDeg.set(l.to_id, (linkDeg.get(l.to_id) || 0) + 1);
      }
      const byBucket = new Map();
      let remainingCount = 0;
      for (const ev of events) {
        if (restingSet.has(ev.id)) continue;
        remainingCount++;
        const key = list(ev.work_ids)[0] || ev.era_id || "__all__";
        let arr = byBucket.get(key);
        if (!arr) byBucket.set(key, (arr = []));
        arr.push(ev);
      }
      const tier1Target = layout.tier1Cap || Math.min(240, Math.max(48, Math.round(remainingCount * 0.28)));
      for (const pool of byBucket.values()) {
        const quota = Math.min(pool.length, Math.max(4, Math.round((pool.length / Math.max(1, remainingCount)) * tier1Target)));
        if (pool.length <= quota) {
          for (const ev of pool) tier1Set.add(ev.id);
          continue;
        }
        pool.sort((a, b) => a.t - b.t || (a.reading_order ?? 0) - (b.reading_order ?? 0));
        const score = (e) => ((large ? large.has(e.id) : e.major) ? 10 : 0) + Math.min(8, linkDeg.get(e.id) || 0) * 1.5;
        for (let b = 0; b < quota; b++) {
          const i0 = Math.floor((b * pool.length) / quota);
          const i1 = Math.max(i0 + 1, Math.floor(((b + 1) * pool.length) / quota));
          let best = pool[i0], bestScore = -1;
          for (let i = i0; i < i1; i++) {
            const s = score(pool[i]);
            if (s > bestScore) { best = pool[i]; bestScore = s; }
          }
          if (best) tier1Set.add(best.id);
        }
      }
    }
  }
  const lodOf = (eid) => (!lodCap ? 0 : restingSet.has(eid) ? 0 : tier1Set.has(eid) ? 1 : 2);

  const usedTheaters = new Set();
  const usedActors = new Set();
  const sceneNames = sheet.wording?.scene_names || {};
  const builtEvents = events.map((e) => {
    const lod = lodOf(e.id);
    const minZoom = !lodCap || lod === 0 ? undefined : lod === 1 ? 1.6 : 2.8;
    const theater = braid || art ? undefined : resolveTheater(e);
    if (theater) usedTheaters.add(theater);
    const evActors = here(e);
    for (const a of evActors) usedActors.add(a);
    const sc = e.scene_id ? group.byId.scenes?.get(e.scene_id) : null;
    const placeIds = list(e.place_ids).length ? list(e.place_ids) : [...new Set([...(sc?.place_id ? [sc.place_id] : []), ...(e.place_id ? [e.place_id] : []), ...list(sc?.place_ids)])];
    const scene = ruled && [
      ...placeIds.map((p) => sceneNames[p] || group.byId.places?.get(p)?.name),
      ...presentAt(e).map((p) => sceneNames[p] || group.byId.entities?.get(p)?.name),
    ].filter(Boolean).join(" · ");
    return clean({
      id: e.id, name: named(e, e.name), ...art?.events[e.id], t: e.t, era: e.era_id, track: braid ? undefined : e.track_id, date: e.calendar_date, tAlt: e.t_alt, altDate: e.alt_date, kind: EVENT_SIGN[e.kind] || e.kind, major: (large ? large.has(e.id) : e.major) || undefined, certainty: CERTAINTY[e.certainty],
      ...(lodCap ? { lod } : {}),
      minZoom,
      theater,
      place_ids: placeIds.length ? placeIds : undefined,
      shortName: ruled ? sheet.wording?.event_short_names?.[e.id] : undefined,
      sceneLabel: scene || undefined,
      timeBasis: ruled ? e.time_basis : undefined,
      books: booksOf(e), actors: evActors, readingOrder: e.reading_order, readingSegment: reading[e.id] || list(e.work_ids).map((w) => reading[w]).find(Boolean), axisLabel: sheet.wording?.event_axis_labels?.[e.id],
      chapter: ruled ? layout.chapters?.[e.id] : undefined,
      locator: (ruled && sheet.wording?.captions?.[`loc-${e.locator}`]) || e.locator, note: e.note, refs: src.refs(list(e.refs)),
    });
  });

  const bookOrder = list(sheet.book_order).length
    ? list(sheet.book_order).map((w) => group.byId.volumes.get(w)?.title).filter(Boolean)
    : (() => {
        const present = new Set(builtEvents.flatMap((e) => e.books || []));
        const ordered = list(group.manifest?.volumes).map((v) => v.title).filter((t) => present.has(t));
        return ordered.length >= 2 ? ordered : [];
      })();
  const theaterDefs = !braid && !art && usedTheaters.size >= 2
    ? sourceTheaters
        .filter((th) => usedTheaters.has(th.id))
        .map((th, i) => clean({ id: th.id, label: th.label || th.name, color: layout.tints?.[th.id] || th.color || PALETTE[i % PALETTE.length] }))
    : [];
  const defaultProjection = layout.defaultProjection || sheet.default_projection || "story";
  const computedProjections = (() => {
    if (braid || art) return undefined;
    if (layout.projections) return layout.projections;
    if (sheet.projections) return sheet.projections;
    const projs = [defaultProjection, "reading-2d"];
    if (theaterDefs.length >= 2) projs.push("theaters");
    if (bookOrder.length >= 2) projs.push("volumes");
    if (usedActors.size >= 2) projs.push("characters");
    return [...new Set(projs)];
  })();

  const ticks = list(sheet.axis_marks).filter((m) => eraIds.has(m.era_id)).map((m) => clean({
    id: ruled ? m.id : undefined, t: m.t, segment: m.era_id, label: m.label, major: m.major || undefined, refs: ruled ? src.refs(list(m.refs)) : undefined,
  }));
  const eraKind = ruled ? { narrative: "era", frame: "era" } : {};
  const trackKind = ruled ? { ...TRACK_KIND, character: "personal", frame: "thread" } : TRACK_KIND;
  const geography = clean({
    chart: "timeline", archetype: form, calendar: sheet.calendar_title || ch.calendar_label || sheet.subtitle, note: sheet.note, keyLabels: sheet.key_labels,
    eras: eras.map((e) => clean({ id: e.id, label: named(e, e.label), shortLabel: braid ? numerals.get(e.id) : sheet.wording?.era_labels?.[e.id], dates: e.dates, t0: e.t0, t1: e.t1, clock: ruled ? e.clock : undefined, kind: eraKind[e.kind] || e.kind, ...art?.eras[e.id] })),
    scale: list(layout.breaks).length && !art ? { segments: eras.map((e) => clean({ id: e.id, t0: e.t0, t1: e.t1, breakAfter: layout.breaks.includes(e.id) || undefined })) } : undefined,
    axis: (list(sheet.axis_marks).length || sheet.axis_title) && !braid && !art ? { label: sheet.axis_title, measures: ch.eras.some((e) => e.clock) ? sheet.axis_title : undefined, ticks } : undefined,
    [braid ? "regions" : "tracks"]: tracks.map((t, i) => clean({
      id: t.id, label: named(t, t.label), sublabel: t.sublabel, weight: ruled ? layout.weights?.[t.id] : undefined,
      kind: trackKind[t.kind] || t.kind || (braid ? "faction" : undefined), tint: layout.tints?.[t.id] || t.tint || PALETTE[i % PALETTE.length],
    })),
    overlays: ruled ? list(sheet.plate?.layers).map(({ id, label, note, track_ids, event_ids }) => clean({
      id, label, note, track_ids, event_ids, labels: event_ids && sheet.wording?.[id + "_labels"], kind: "annotation", defaultOn: false,
    })) : undefined,
    sets: ruled ? sheet.plate?.sets : undefined,
    ribbons: braid?.ribbons, sessions: braid?.sessions,
    spans: spans.map((s) => clean({ id: s.id, label: named(s, s.label), track: s.track_id, t0: s.t0, t1: s.t1, kind: SPAN_KIND[s.kind] || s.kind, certainty: CERTAINTY[s.certainty], books: booksOf(s), actors: here(s), note: s.note })),
    cycle: form === "cycle" && ch.loops ? clean({
      closedLoop: ch.loops.closed || undefined, causalRoots: list(ch.loops.root_event_ids).filter((e) => shown.has(e)),
      loops: list(ch.loops.loops).map((l) => clean({ id: l.id, label: l.label, kind: l.kind, closed: l.closed, eventIds: l.event_ids.filter((e) => shown.has(e)), note: l.note })).filter((l) => list(l.eventIds).length > 1),
    }) : undefined,
    events: builtEvents,
    links: (() => {
      const linkCap = !braid && !art && (events.length > 80 || links.length > 12);
      let restLinks = 0;
      return links.map((l) => {
        const endsRest = !restingSet || (restingSet.has(l.from_id) && restingSet.has(l.to_id));
        const atRest = !linkCap || lead.has(l.id) || (endsRest && restLinks < 6 && l.from_id !== l.to_id);
        if (atRest) restLinks++;
        const maxLod = Math.max(lodOf(l.from_id), lodOf(l.to_id));
        const linkMinZoom = atRest ? undefined : lodCap ? (maxLod <= 1 ? 1.8 : 2.8) : 2;
        return clean({ from: l.from_id, to: l.to_id, kind: LINK_KIND[l.kind] || l.kind, label: named(l, l.label), major: lead.has(l.id) || undefined, minZoom: linkMinZoom, ...layout.picture?.links?.[l.id], certainty: CERTAINTY[l.certainty], books: booksOf(l), locator: l.locator, note: l.note, refs: src.refs(list(l.refs)) });
      });
    })(),
    chronology: ch.calendar_basis && clean({ basis: ch.calendar_basis, uncertainty: ch.uncertainty_note, travel: ch.travel_note, refs: src.refs([...new Set(cited)]) }),
    placeParents: Object.keys(placeParents).length ? placeParents : undefined,
    dynamic: clean({
      defaultProjection,
      projections: computedProjections,
      projectionLabels: sheet.projection_labels,
      timeUnit: sheet.time_unit,
      bookOrder,
      theaters: theaterDefs,
      actors: braid ? undefined : actors.map((a, i) => clean({ id: a.id, label: a.label, color: layout.tints?.[a.id] || PALETTE[i % PALETTE.length], kind: a.kind, trackId: a.track_id })),
      presets: braid ? undefined : list(sheet.presets).map((p) => clean({ id: p.id, label: p.label, note: p.note, projection: art ? undefined : p.projection, trackIds: p.track_ids, domain: p.domain, loopId: p.loop_id, fitAxes: art ? undefined : p.fit_axes })),
    }),
  });

  Object.assign(geography, art?.drawing);

  // Read the plate back as it will be drawn.
  const geom = timeline.prepare({ ...geography, standard: layout.standard ?? 3 });
  const wrong = misplaced(geom);
  if (wrong.length) throw new Error(`${id}: the plate would mislead\n  ${wrong.join("\n  ")}`);

  const books = shelves(group, sheet, geography, layout);
  geography.sources = src.list;
  // The id of each record, and where the book tells it, go with it into the reader.
  if (group.sheets[sheet.sheet_id]) tagSheet(group, sheet.sheet_id, { geography, places: {}, books: Object.values(books) });
  const regions = Object.fromEntries(geom.eras.map((e) => [e.label, [e.xLeft, e.yTop, e.xRight - e.xLeft, e.yBottom - e.yTop].map(Math.round)]));
  return {
    id,
    map: clean({
      version: 1, id, name: layout.name || sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, kind: sheet.kind, tier: sheet.tier, former: sheet.former, standard: layout.standard ?? 3, layout: "dense", preview: [14, 14, 1372, 932],
      companion: layout.companion, geography: "geography.json", places: "places.json", books: Object.keys(books),
    }),
    geography, places: clean({ regions, titles: art?.titles }), books,
    report: {
      form: art ? `${form}, painted` : form, shown: `${events.length} of ${share(ch.events, scope.event_ids)} events, ${links.length} of ${share(ch.links, scope.event_link_ids)} links`,
      leftOut: byReason(Object.entries(reasons).map(([k, why]) => ({ why, name: called(records.get(k)) }))),
      events: events.length, eras: eras.length, tracks: tracks.length, spans: spans.length, links: links.length, threads: braid?.ribbons.length, knots: braid?.sessions.length, crossings: geom.crossings,
      indexed: geom.clusters.map((c) => ({ n: c.n, events: c.eventIds })), unlabelled: geom.links.filter((l) => l._unlabelled).map((l) => l.label), unlinked: geom.links.filter((l) => l._hidden).map((l) => l.label || `${l.from} to ${l.to}`),
      unpainted: art && pick(ch.spans, scope.span_ids).map((s) => s.label),
    },
  };
}

// ── A timeline as a painting ──
// picture:
//   scene    (marks, line) => a part of the kit, as in a cutaway. It paints everything: the land,
//            the line and the marks on it (lifeline() in ../scene paints those two). marks are the
//            events in their order along the line, { id, name, major, at }; line is the smooth line
//   path     the corners of that line, from the first event to the last
//   events   { id: { on, x, y, wrap, up, size } }, one for every event. on is a point near the line
//            where its mark goes; the rest is for its name. x is the middle of the name, by default
//            that of the mark; y its upper edge, or with up: true the foot of its last line; wrap
//            the most letters to a line
//   eras     { id: { at, size, angle } }, where the name of an era stands
//   links    { id: { via, at, angle, size, painted } }. via is the points a link runs through; without
//            it the line bows round the names. The rest is for a lead: where its words stand, and
//            painted: true when the scene already holds the line
//   titles   the title and every other word, as places.titles takes them
//   horizon  as in a cutaway; by default the scene covers the whole plate
const NAME = { small: 13.5, large: 16.4, lead: 1.12 };
function painted(id, picture, events, lead) {
  const line = smooth(picture.path, 6), run = line.reduce((all, p, i) => [...all, i ? all[i - 1] + dist(line[i - 1], p) : 0], []);
  const spots = picture.events || {}, missing = events.filter((e) => !spots[e.id]);
  if (missing.length) throw new Error(`${id}: picture.events has no place for ${missing.map((e) => `${e.id}, "${e.name}"`).join("; ")}`);
  for (const [l, look] of Object.entries(picture.links || {})) if (!lead.has(l) && (look.at || look.painted)) throw new Error(`${id}: picture.links sets the words of "${l}", which is not a lead. The other links open on a click`);
  const marks = events.map((e) => {
    const near = line.reduce((best, p, i) => { const d = dist(p, spots[e.id].on); return d < best.d ? { d, i } : best; }, { d: Infinity });
    if (near.d > 40) throw new Error(`${id}: "${e.name}" should stand on the line, and picture.events puts it ${Math.round(near.d)} units away`);
    return { ...e, at: line[near.i].map(round), way: run[near.i] };
  }).sort((a, b) => a.way - b.way);
  const names = marks.map(({ id: key, name, major, at }) => {
    const s = spots[key], size = s.size ?? (major ? NAME.large : NAME.small), lines = wrapped(name, s.wrap ?? 20), y = s.y ?? at[1] + (s.up ? -15 : 14);
    return [key, { at, label: { at: [s.x ?? at[0], s.up ? y - (lines.length - 1) * size * NAME.lead : y + size * 0.72].map(round), lines, ...(s.size ? { size } : {}) } }];
  });
  const { structures, lines } = tidy(picture.scene(marks, line));
  return {
    events: Object.fromEntries(names), eras: picture.eras || {}, titles: picture.titles,
    drawing: clean({ path: simplify(line, 0.3).map((p) => p.map(round)), horizon: picture.horizon ?? 958, structures, lines: lines.length ? lines : undefined }),
  };
}

const share = (all, ids) => (ids ? scopeFilter(all, ids) : list(all)).length;

// Every name, span, ring and mark on the ruler that stands outside its own era, and every
// name outside its own band.
function misplaced(geom) {
  // On a painting nothing is measured from left to right. A name has to be on the plate and clear
  // of the names beside it.
  if (geom.course) return geom.events.flatMap((ev, i) => {
    const [x0, y0, x1, y1] = ev._labelBox, meet = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 2 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 2;
    const over = geom.events.slice(i + 1).find((o) => ev._lineBoxes.some((a) => o._lineBoxes.some((b) => meet(a, b))));
    return [...(x0 < 16 || x1 > 1384 || y0 < 16 || y1 > 944 ? [`"${ev.name}" runs into the frame`] : []), ...(over ? [`"${ev.name}" and "${over.name}" are set over each other`] : [])];
  });
  const out = [], eras = new Map(geom.eras.flatMap((e) => [[e.id, e], [e.segment || e.id, e]]));
  for (const ev of geom.events) {
    const name = ev.segment || ev.era, era = (name && eras.get(name)) || geom.eras.find((e) => ev.t >= e.t0 && ev.t <= e.t1);
    if (ev._lodDetail) {
      if (!ev.at) { out.push(`"${ev.name}" (zoom detail) has no coordinate`); continue; }
      if (era && (ev.at[0] < era.xLeft - 1 || ev.at[0] > era.xRight + 1)) out.push(`"${ev.name}" (zoom detail) stands outside its era, "${era.label}"`);
      continue;
    }
    const box = ev._labelBox || (ev._clusterNo && [...ev.at, ...ev.at]);
    if (!box) { out.push(`"${ev.name}" is neither named nor in the index`); continue; }
    if (box[0] < era.xLeft - 1 || box[2] > era.xRight + 1 || ev.at[0] < era.xLeft - 1 || ev.at[0] > era.xRight + 1) out.push(`"${ev.name}" stands outside its era, "${era.label}"`);
    const cells = ev._trackObj?._cells;
    if (cells?.length && !cells.some((c) => c.era === era._idx && box[1] >= c.box[1] - 1 && box[3] <= c.box[3] + 1)) out.push(`"${ev.name}" stands outside its band, "${ev._trackObj.label}"`);
  }
  const within = (x0, x1, e) => x0 >= e.xLeft - 1 && x1 <= e.xRight + 1, holds = (t) => geom.eras.filter((e) => t >= e.t0 && t <= e.t1);
  for (const s of geom.spans || []) {
    if (s._hidden) continue;
    if (s.x0 === undefined) { out.push(`"${s.label}" is not drawn`); continue; }
    // A span may run through several eras. Its ends stand where it begins and ends, and
    // its words in one of the eras it runs through.
    const first = holds(s.t0), last = holds(s.t1), through = geom.eras.filter((e) => e.t0 <= s.t1 && e.t1 >= s.t0);
    if (!first.some((e) => within(s.x0, s.x0, e))) out.push(`"${s.label}" begins outside its era${first[0] ? `, "${first[0].label}"` : ""}`);
    if (!last.some((e) => within(s.x1, s.x1, e))) out.push(`"${s.label}" ends outside its era${last[0] ? `, "${last[0].label}"` : ""}`);
    if (s._labelBox && !through.some((e) => within(s._labelBox[0], s._labelBox[2], e))) out.push(`the words "${s.label}" stand outside every era it runs through`);
  }
  for (const c of geom.clusters || []) {
    const of = geom.eventById.get(c.eventIds[0]), era = eras.get(of?.segment || of?.era) || holds(of?.t)[0];
    if (era && c.at && !(within(c.at[0], c.at[0], era) && (!c.labelBox || within(c.labelBox[0], c.labelBox[2], era)))) out.push(`the ring for ${c.eventIds.length} events stands outside their era, "${era.label}"`);
  }
  for (const t of geom.axis?.ticks || []) {
    const era = eras.get(t.segment);
    if (era && (t.t < era.t0 || t.t > era.t1)) out.push(`the mark "${t.label}" is dated ${t.t}, outside its era, "${era.label}"`);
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
      // A stop without words of its own is known by its event, which tells the rest.
      const refsOf = (s) => list(s.refs || group.byId.events.get(s.event_id).refs);
      const visits = stops.map((s) => {
        const { name, date, locator } = byId.get(s.event_id);
        return clean({ id: s.id, place: name, label: s.label || date || name, locator: s.locator || locator, note: s.note, refs: src.refs(refsOf(s)), links: s.links });
      });
      return clean({ name: t.name, major: t.major || undefined, tint: layout.tints?.[t.id] || PALETTE[(i + k) % PALETTE.length], time: t.time, note: t.note, refs: src.refs([...new Set([...list(t.refs), ...stops.flatMap(refsOf)])]), stops: visits.map((v) => v.place), visits });
    }).filter((r) => list(r.stops).length > 1);
    if (routes.length) out[b.file || `book-${String(i + 1).padStart(2, "0")}.json`] = clean({ title: work.title, unit: "book", series: b.series || sheet.title, limits: b.limits || layout.limits || sheet.note, sources: src.list, routes });
  });
  return out;
}

// Writes the folder once the review finds nothing that must be fixed.
function writeTimeline(dir, built, options) {
  return proved(dir, { id: built.id }, (to) => {
    fs.mkdirSync(to, { recursive: true });
    const put = (file, doc) => writeJSON(path.join(to, file), doc);
    put("map.json", built.map);
    put("geography.json", built.geography);
    put("places.json", built.places);
    for (const [file, doc] of Object.entries(built.books)) put(file, doc);
    return path.join(to, "map.json");
  }, options);
}

module.exports = { timelineSheet, writeTimeline, misplaced };
