#!/usr/bin/env node
// Converts one source group from version 1 of the format to version 2 (docs/sources.md).
//
//   node tools/migrate-sources.js --from <v1 group dir> --units <units.json> --out <dir>
//
// units.json: { "<group>": { "volumes": [{ "work_id", "units": [...] }] } }
//
// Version 1 joined records by display name, stored a hand-kept coverage table and
// kept one sheet's display settings beside the facts. Version 2 joins by id,
// computes coverage and keeps display settings in sheets/<sheet-id>.json.
// The unit table is the one thing version 1 did not hold, so it is passed in.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { parseArgs } = require("node:util");

const V1_FILES = ["manifest", "citations", "entities", "geography", "itineraries", "chronology", "structures"];
const list = (v) => (Array.isArray(v) ? v : []);

// Drops empty values, so a missing fact is a missing field and never null or [].
function clean(record) {
  return Object.fromEntries(Object.entries(record).filter(([, v]) =>
    v !== undefined && v !== null && !(Array.isArray(v) && !v.length) &&
    !(typeof v === "object" && !Array.isArray(v) && !Object.keys(v).length)));
}

function fail(where, what) {
  throw new Error(`${where}: ${what}`);
}

// Takes every field of a record. A field nobody claimed is an error, not a silent loss.
function taker(record, where) {
  const left = new Map(Object.entries(record));
  const take = (key) => {
    const value = left.get(key);
    left.delete(key);
    return value;
  };
  take.done = (...ignored) => {
    ignored.forEach((key) => left.delete(key));
    if (left.size) fail(where, `no place in version 2 for ${[...left.keys()].join(", ")}`);
  };
  return take;
}

function nameIndex(records) {
  const index = new Map();
  for (const r of records) {
    for (const name of new Set([r.name, ...list(r.aliases), ...list(r.route_names)])) {
      if (!index.has(name)) index.set(name, []);
      index.get(name).push(r.id);
    }
  }
  return index;
}

// A name that two records answer to must be declared, so no later join can guess.
function sharedNames(records) {
  const index = new Map();
  for (const r of records) {
    for (const name of new Set([r.name, ...list(r.aliases)])) index.set(name, [...(index.get(name) || []), r.id]);
  }
  return [...index].filter(([, ids]) => ids.length > 1).map(([name, ids]) => ({ name, ids }));
}

function migrate(v1, unitTable) {
  const group = v1.manifest.group;
  const sheets = v1.sheets;
  const chartOf = new Map(v1.manifest.sheets.map((s) => [s.sheet_id, s.chart]));
  const sheetsOf = (...charts) => Object.values(sheets).filter((s) => charts.includes(chartOf.get(s.sheet_id).split(":")[0]));
  const tree = sheetsOf("genealogy")[0];
  const clock = sheetsOf("timeline")[0];
  const board = sheetsOf("diagram")[0];
  const wording = new Map();
  // Short display text goes to the one sheet that prints it.
  const word = (sheet, table, key, value) => {
    if (value === undefined || value === null) return;
    if (!sheet) fail(group, `no sheet prints ${table}.${key}`);
    if (!wording.has(sheet.sheet_id)) wording.set(sheet.sheet_id, {});
    const tables = wording.get(sheet.sheet_id);
    (tables[table] ||= {})[key] = value;
  };

  // ── Volumes, units and works ──────────────────────────────────────────────
  const unitsByWork = new Map(unitTable.volumes.map((v) => [v.work_id, v]));
  const volumes = v1.manifest.volumes.map((v) => {
    const take = taker(v, `volume ${v.work_id}`);
    const extra = unitsByWork.get(v.work_id) || fail(group, `no unit table for ${v.work_id}`);
    const out = clean({
      work_id: take("work_id"), title: take("title"), author: extra.author,
      order: extra.order, story_order: extra.story_order, arc_id: extra.arc_id,
      edition: take("edition"), isbn: take("isbn"), year: take("publication_year"),
      locator_mode: take("locator_mode"), short_names: extra.short_names,
      units: extra.units.map(({ _v1, ...u }) => clean(u)),
    });
    if (take("unit_count") !== out.units.length) fail(v.work_id, "the unit table and unit_count differ");
    take.done("pages", "page_range", "revised_year");
    return out;
  });
  const oldUnit = new Map();
  for (const v of unitTable.volumes) {
    for (const u of v.units) for (const key of u._v1 || []) if (key) oldUnit.set(key, { work_id: v.work_id, unit: u.unit });
  }
  const works = new Map();
  v1.manifest.volumes.forEach((v, i) => [v.work_id, v.title, i + 1].forEach((key) => works.set(key, v.work_id)));
  const work = (key, where) => works.get(key) || fail(where, `unknown volume ${JSON.stringify(key)}`);
  const workIds = (keys, where) => (keys === undefined ? undefined : [].concat(keys).map((k) => work(k, where)));

  // ── People ────────────────────────────────────────────────────────────────
  const E = v1.entities;
  const eraIds = new Set([...list(v1.chronology.eras), ...list(E.eras), ...list(E.genealogy_eras)].map((e) => e.id));
  // Version 1 used "era" for an era id in some groups and for loose words in others.
  const era = (value) => (value === undefined ? {} : eraIds.has(value) ? { era_id: value } : { period: value });
  const certainty = (value) => ({ stated: "canonical", relative: "inferred", refuted: "false-belief", dream: "false-belief" })[value] || value;
  const CERTAIN = new Set(["canonical", "inferred", "reported", "disputed", "false-belief"]);
  const isCertainty = (value) => CERTAIN.has(certainty(value));
  const people = nameIndex(list(E.entities));
  const entityIds = new Set(list(E.entities).map((e) => e.id));
  const actorIds = new Map(list(v1.chronology.actors).map((a) => [a.id, a.entity_id || a.id]));
  const person = (key, where) => {
    if (entityIds.has(key)) return key;
    if (actorIds.has(key)) return actorIds.get(key);
    const ids = people.get(key) || [];
    if (ids.length !== 1) fail(where, `${JSON.stringify(key)} names ${ids.length} entities`);
    return ids[0];
  };
  const peopleOf = (key, where) => (entityIds.has(key) || people.has(key) || actorIds.has(key)
    ? [person(key, where)]
    : String(key).split(/\s*(?:\/|&)\s*/).map((k) => person(k, where)));

  const treeKinds = {};
  const entities = list(E.entities).map((e) => {
    const take = taker(e, `entity ${e.id}`);
    const status = take("status");
    if (e.genealogy_kind || e.ontological_kind) treeKinds[e.id] = take("genealogy_kind") || take("ontological_kind");
    take("core"); take("dp_vs_narrative");
    const out = clean({
      id: take("id"), name: take("name"), epithet: take("epithet"), kind: take("kind"),
      house_id: take("house"), world: take("world"), ...era(take("era")),
      era_order: take("era_order"), era_span: take("era_span"), generation: take("generation"),
      dates: take("dates"), aliases: take("aliases"), route_names: take("route_names"),
      forms: list(take("forms")).map((f) => {
        const t = taker(f, `form of ${e.id}`);
        const form = clean({ name: t("name"), kind: t("kind"), context: t("context"), certainty: certainty(t("certainty")), ...era(t("era")), era_order: t("era_order"), refs: t("refs") });
        t.done();
        return form;
      }),
      role_summary: take("role_summary"), physical_and_visual_motifs: take("physical_and_visual_motifs"),
      certainty: isCertainty(status) ? certainty(status) : "canonical",
      fate: isCertainty(status) ? undefined : status,
      major: take("major"), note: take("note"), locator: take("locator"), refs: take("refs"),
    });
    take.done();
    return out;
  });
  const houses = list(E.houses).map((h) => {
    const { era: value, ...rest } = h;
    return clean({ ...rest, ...era(value) });
  });
  const unions = list(E.unions).map(({ partners, children, certainty: c, ...u }) =>
    clean({ id: u.id, partner_ids: partners, child_ids: children, ...u, certainty: certainty(c) }));
  const relationships = list(E.relationships).map(({ from, to, certainty: c, ...r }) =>
    clean({ id: r.id, from_id: from, to_id: to, ...r, certainty: certainty(c) }));

  const readingEras = [...list(E.reading_eras), ...list(E.eras), ...list(E.genealogy_eras), ...list(tree?.reading_eras)].map((e) => {
    const { short_label: short, ...rest } = e;
    word(tree, "era_labels", e.id, short);
    return clean(rest);
  });

  // ── Places ────────────────────────────────────────────────────────────────
  const G = v1.geography;
  const placeIds = new Set(list(G.places).map((p) => p.id));
  const placesByName = new Map();
  for (const p of list(G.places)) placesByName.set(p.name, [...(placesByName.get(p.name) || []), p.id]);
  const aliases = nameIndex(list(G.places));
  const place = (key, where, scope) => {
    if (placeIds.has(key)) return key;
    let ids = placesByName.get(key) || aliases.get(key) || [];
    if (ids.length > 1 && scope) ids = ids.filter((id) => scope.has(id));
    if (ids.length !== 1) fail(where, `${JSON.stringify(key)} names ${ids.length} places`);
    return ids[0];
  };
  const tiers = new Map();
  const places = list(G.places).map((p) => {
    const take = taker(p, `place ${p.id}`);
    tiers.set(p.id, take("map_tier") || take("place_role") || take("role"));
    const more = list(take("theaters")).filter((t) => t !== p.theater);
    const out = clean({
      id: take("id"), name: take("name"), aliases: take("aliases"), theater_id: take("theater"),
      also_theater_ids: more, kind: take("kind"), estimated: take("estimated"), visited_in_text: take("visited_in_text"),
      within_id: p.within ? place(take("within"), `place ${p.id}`) : take("within"),
      layer_id: take("elevation_layer"), major: take("major"), real_geo: take("real_geo"),
      spatial_clues: take("spatial_clues"),
      material_and_architectural_description: take("material_and_architectural_description"),
      note: take("note"), locator: take("locator"), refs: take("refs"),
    });
    take.done();
    return out;
  });
  const theaters = list(G.theaters).map((t) => ({
    ...t,
    elevation_layers: list(t.elevation_layers).map(({ axis_label: label, ...layer }) => {
      word(sheetsOf("elevation")[0], "layer_labels", layer.id, label);
      return clean(layer);
    }),
  }));
  const templated = /^(?:Route connection|Sea connection|Land connection|Passage|Connection|.{0,60}connection) between .+ and .+\.$/i;
  const legs = new Set();
  for (const b of list(v1.itineraries.books)) {
    for (const r of b.routes) r.visits.slice(1).forEach((v, i) => legs.add([r.visits[i].place, v.place].sort().join("|")));
  }
  // Two legs in different theatres once shared an id. The later one takes its theatre as a suffix.
  const legId = new Map();
  for (const c of list(G.connections)) {
    const taken = [...legId.values()].includes(c.id);
    legId.set(`${c.theater}|${c.id}`, taken ? `${c.id}-${c.theater}` : c.id);
  }
  const connections = list(G.connections).map((c) => {
    const take = taker(c, `connection ${c.id}`);
    const from = take("from"), to = take("to");
    take("id");
    const scope = c.theater ? new Set(list(G.places).filter((p) => p.theater === c.theater).map((p) => p.id)) : undefined;
    take("theater");
    const broken = take("break"), reason = take("break_reason");
    const note = take("note");
    const own = legs.has([from, to].sort().join("|"));
    // A note that only repeats the two names, and a citation shared by every row, are not evidence.
    const filler = own && (templated.test(note || "") || !c.locator);
    const evidence = { note: templated.test(note || "") ? undefined : note, locator: take("locator"), refs: take("refs") };
    if (filler) evidence.locator = evidence.refs = undefined;
    const names = take("traveler_names") || take("travelers");
    const out = clean({
      id: legId.get(`${c.theater}|${c.id}`), from_id: place(from, c.id, scope), to_id: place(to, c.id, scope),
      mode: take("mode"), directed: take("directed"),
      duration_or_distance: take("duration_or_distance") || take("distance_or_duration"),
      elevation_transition: take("elevation_transition"),
      traveler_ids: names && [...new Set(names.flatMap((n) => peopleOf(n, c.id)))],
      break: typeof broken === "string" ? broken : reason || (broken ? note : undefined),
      ...evidence,
    });
    take.done();
    return out;
  });
  const regions = list(G.regions_of_interest).map((r) => {
    const { theater, description, note, ...rest } = r;
    return clean({ id: r.id, name: r.name, theater_id: theater, place_ids: r.place_ids, note: note || description, ...rest });
  });
  const feature = ({ theater, feature_kind: kind, ...f }) => clean({ id: f.id, name: f.name, kind: kind || f.kind, theater_id: theater, ...f });

  // ── Journeys: one record per traveller and volume ─────────────────────────
  const unitIndex = new Map();
  volumes.forEach((v) => v.units.forEach((u, i) => unitIndex.set(u.cite_id, i)));
  const theaterOf = new Map(places.map((p) => [p.id, p.theater_id]));
  const journeys = new Map();
  const sheetBooks = new Map();
  for (const b of list(v1.itineraries.books)) {
    const sheet = sheets[list(b.sheet_ids)[0] || b.sheet_id];
    const scope = new Set(sheet.scope.place_ids);
    const main = new Set(sheet.scope.theater_ids);
    const book = clean({ id: b.id, work_id: b.work_id, title: b.title, unit: b.unit, series: b.series, limits: b.limits, routes: [] });
    book.routes = [];
    for (const r of b.routes) {
      const take = taker(r, `${b.id} ${r.name}`);
      const key = `${b.work_id}/${r.traveler_id}`;
      const visits = take("visits").map((v) => {
        const t = taker(v, `visit ${v.id}`);
        const id = place(t("place"), v.id, scope);
        const out = clean({
          id: t("id"), seq: 0, place_id: id,
          theater_id: main.has(theaterOf.get(id)) ? undefined : [...main][0],
          label: t("label"), locator: t("locator"), note: t("note"), refs: t("refs"),
          break: t("break"), links: t("cross_links"),
        });
        t.done();
        return out;
      });
      const told = clean({ name: take("name"), role: take("role"), major: take("major"), aliases: take("aliases"), time: take("time"), note: take("note"), refs: take("refs") });
      const members = take("members");
      take.done("id", "traveler_id");
      if (!journeys.has(key)) {
        journeys.set(key, {
          id: key, work_id: b.work_id,
          traveler_ids: list(members).length ? members : peopleOf(r.traveler_id, key),
          lead_id: list(members).length && entityIds.has(r.traveler_id) ? r.traveler_id : undefined,
          tellings: [],
        });
      }
      journeys.get(key).tellings.push({ told, visits });
      book.routes.push({ itinerary_id: key, told });
    }
    if (!sheetBooks.has(sheet.sheet_id)) sheetBooks.set(sheet.sheet_id, []);
    sheetBooks.get(sheet.sheet_id).push(book);
  }
  const position = (visit) => {
    const at = visit.refs.map((r) => unitIndex.get(r)).filter((n) => n !== undefined);
    return at.length ? [Math.min(...at), Math.max(...at)] : [0, 0];
  };
  for (const [id, books] of sheetBooks) {
    const order = list(sheets[id].scope.book_ids);
    const at = (b) => Math.max(order.indexOf(b.id), order.indexOf(b.work_id));
    books.sort((a, b) => at(a) - at(b));
  }
  // Two maps told parts of one journey. Each kept its own order, so merge without
  // breaking either, by first and then last chapter cited.
  const merge = (a, b) => {
    const out = [];
    const before = (x, y) => { const [p, q] = [position(x), position(y)]; return p[0] - q[0] || p[1] - q[1]; };
    while (a.length && b.length) out.push(before(a[0], b[0]) <= 0 ? a.shift() : b.shift());
    return [...out, ...a, ...b];
  };
  const itineraries = [...journeys.values()].map(({ tellings, ...j }) => {
    const visits = tellings.map((t) => [...t.visits]).reduce(merge);
    visits.forEach((v, i) => { v.seq = i + 1; });
    const shared = tellings.length === 1 ? tellings[0].told : { name: tellings[0].told.name, role: tellings[0].told.role };
    return clean({ ...j, ...shared, visits });
  });
  const itineraryById = new Map(itineraries.map((i) => [i.id, i]));
  for (const books of sheetBooks.values()) {
    for (const book of books) {
      book.routes = book.routes.map(({ itinerary_id: id, told }) => {
        const own = itineraryById.get(id);
        const differs = Object.entries(told).filter(([k, v]) => JSON.stringify(own[k]) !== JSON.stringify(v));
        return { itinerary_id: id, ...Object.fromEntries(differs) };
      });
    }
  }

  // ── Time ──────────────────────────────────────────────────────────────────
  const C = v1.chronology;
  const chronoEras = list(C.eras).map((e) => {
    const { tick_label: tick, brief_label: brief, short_label: short, ...rest } = e;
    word(clock, "era_labels", e.id, tick || brief || short);
    return clean(rest);
  });
  const citedWork = new Map(volumes.flatMap((v) => v.units.map((u) => [u.cite_id, v.work_id])));
  const events = list(C.events).map((e) => {
    const take = taker(e, `event ${e.id}`);
    word(clock, "event_axis_labels", e.id, take("axis_label"));
    const segment = take("reading_segment");
    if (segment) {
      const from = citedWork.get(e.refs[0]) || work(e.books[0], e.id);
      const usual = wording.get(clock.sheet_id)?.reading_segments?.[from];
      word(clock, "reading_segments", usual && usual !== segment ? e.id : from, segment);
    }
    take("explicit_certainty");
    const cast = take("actors") || take("participants");
    const where = take("places");
    const out = clean({
      id: take("id"), name: take("name"), reading_order: take("reading_order"), story_order: take("story_order"),
      calendar_date: take("calendar_date"), t: take("t"), era_id: take("era"), track_id: take("track"),
      kind: take("kind"), certainty: certainty(take("certainty")), work_ids: workIds(take("books"), e.id),
      no_place: take("no_place"),
      people: list(cast).map((k) => (entityIds.has(k) || actorIds.has(k) || people.get(k)?.length === 1
        ? { entity_id: person(k, e.id) } : { label: k })),
      place_ids: where && [...new Set(where.map((k) => place(k, e.id)))], other_places: take("other_places"),
      major: take("major"), note: take("note"), locator: take("locator"), refs: take("refs"),
    });
    take.done();
    return out;
  });
  const timed = ({ books, era: value, track, actors, from, to, certainty: c, ...r }) => clean({
    id: r.id, from_id: from, to_id: to, ...r, era_id: value, track_id: track, certainty: certainty(c),
    work_ids: workIds(books, r.id), entity_ids: actors && actors.map((k) => person(k, r.id)),
  });
  const links = list(C.links).map(timed);
  const loops = C.cycle_meta && {
    closed: C.cycle_meta.closed_loop, root_event_ids: C.cycle_meta.causal_roots,
    loops: C.cycle_meta.loops.map(({ link_indices: at, ...l }) => ({ ...l, link_ids: at.map((i) => links[i].id) })),
  };
  const frames = list(C.frame_interruptions).map(({ unit, book, narrator_voice: voice, ...f }) => clean({
    id: f.id, ...(oldUnit.get(unit) || oldUnit.get(unit.replace(/^\w+:/, "")) || fail(f.id, `unknown unit ${unit}`)), ...f, voice,
  }));

  // ── Objects, claims and boards ────────────────────────────────────────────
  const S = v1.structures;
  // A holder that no person or place answers to stays a labelled group. Never guess an id.
  const holder = (label) => {
    const ids = people.get(label) || [];
    if (ids.length === 1) return { id: ids[0], label };
    const at = placesByName.get(label) || [];
    if (at.length === 1) return { id: at[0], label };
    return { label, kind: /^(?:lost|unknown|none|destroyed)\b/i.test(label) ? "lost" : "group" };
  };
  const custody = list(S.custody_chains).map((c) => ({
    ...c, transitions: c.transitions.map(({ from_holder: from, to_holder: to, ...t }) => ({ from: holder(from), to: holder(to), ...t })),
  }));
  const threads = list(S.epistemic_threads).map(({ tier, units, ...t }) => ({ ...t, certainty: certainty(tier) }));
  const hypotheses = list(S.hypotheses).map(({ group: g, mode_note: mode, badge_title: title, badge_text: text, ...h }) => {
    word(board, "reading_notes", h.id, mode);
    word(board, "badge_titles", h.id, title);
    word(board, "badge_texts", h.id, text);
    return clean({ ...h, group: g });
  });
  const captions = new Map();
  const systems = list(S.systems_and_motifs).map(({ caption_title: title, caption_subtitle: sub, subtitle, books, lenses, ...s }) => {
    captions.set(s.id, clean({ heading: title, subheading: sub || subtitle }));
    return clean({ ...s, work_ids: workIds(books, s.id), lens_ids: lenses });
  });
  const EXT = ["stream", "column", "arc", "arena", "letter_number", "sender_code", "recipient_code", "sender_name", "recipient_name", "pages_compact", "letter_title", "incoming", "seam", "contested"];
  const items = list(S.items).map((it) => {
    const { books, lenses, lens_ids: lensIds, hypothesis_highlight: highlight, hypothesis_visibility: hidden, emphasis_hypothesis: emphasis, ...rest } = it;
    const ext = {};
    for (const key of EXT) if (key in rest) { ext[key] = rest[key]; delete rest[key]; }
    return clean({
      ...rest, work_ids: workIds(books, it.id), lens_ids: lenses || lensIds,
      highlight_hypothesis_id: highlight || emphasis, hide_hypothesis_id: hidden?.behavior === "hide" ? hidden.hypothesis_id : undefined,
      only_hypothesis_id: hidden?.behavior === "only" ? hidden.hypothesis_id : undefined, ext,
    });
  });
  const boardLinks = list(S.links).map(({ from, to, books, lenses, only_in_hypothesis: only, conditional_hypothesis: when, focus_trigger: focus, certainty: c, ...l }) => clean({
    id: l.id, from_id: from, to_id: to, ...l, work_ids: workIds(books, l.id), lens_ids: lenses, certainty: certainty(c),
    only_hypothesis_id: only || when, focus_item_id: focus,
  }));

  // ── Sheets ────────────────────────────────────────────────────────────────
  const eventName = new Map(events.map((e) => [e.id, e.name]));
  const itemName = new Map(items.map((i) => [i.id, i.name]));
  const byEntityName = (n, where) => (entityIds.has(n) ? n : person(n, where));
  const stop = (v, where) => {
    const take = taker(v, `stop ${v.id || where}`);
    const target = take("target_id");
    if (target && take("target_kind") !== "entity") fail(where, "only entity targets are known");
    const out = clean({
      id: take("id"), entity_id: take("entity_id") || take("node_id") || target,
      event_id: take("event_id"), item_id: take("item_id"),
      label: take("label"), locator: take("locator"), note: take("note"), refs: take("refs"), links: take("cross_links"),
    });
    const shown = take("place");
    if (shown !== undefined) {
      const name = out.event_id ? eventName.get(out.event_id) : out.item_id ? itemName.get(out.item_id) : undefined;
      if (shown !== name) {
        if (!out.event_id && !out.item_id && !out.entity_id) out.entity_id = byEntityName(shown, out.id);
        const entity = out.entity_id && entities.find((e) => e.id === out.entity_id).name;
        if (shown !== entity) out.heading = shown;
      }
    }
    take.done();
    return out;
  };
  const tourKind = new Map([[E, "entity_id"], [C, "event_id"], [S, "item_id"]]);
  const tours = (doc) => list(doc.tours).flatMap((t) => {
    if (t.routes) return t.routes.map((r) => tour(doc, { ...r, volume: t.volume, book: { series: t.series, limits: t.limits, id: t.id } }));
    return [tour(doc, t)];
  });
  const tour = (doc, t) => {
    const take = taker(t, `tour ${t.id || t.name}`);
    const key = tourKind.get(doc);
    const volume = take("volume") ?? take("volume_id") ?? take("book_title");
    const ids = take("event_ids") || take("item_ids") || take("entity_ids");
    const named = take("stops");
    const visits = take("visits") || take("steps");
    const stops = visits ? visits.map((v) => stop(v, t.id))
      : list(named).length && typeof named[0] === "object" ? named.map((v) => stop(v, t.id))
        : (ids || named.map((n) => (key === "entity_id" ? byEntityName(n, t.id) : n))).map((id) => ({ [key]: id }));
    const out = clean({
      id: take("id"), work_id: volume === undefined ? undefined : work(volume, "tour"),
      name: take("name") || take("title"), kind: take("kind"), role: take("role"),
      major: take("major"), time: take("time"), note: take("note") || take("summary"), refs: take("refs"), stops,
    });
    const book = take("book");
    if (book) bookLimits.set(out.work_id, clean({ work_id: out.work_id, series: book.series, limits: book.limits }));
    take.done("book_title", "volume_id", "title");
    return out;
  };
  const bookLimits = new Map();
  const limitsOf = (limits, files) => (limits === undefined ? undefined
    : typeof limits === "string" ? [{ work_id: volumes[0].work_id, limits }]
      : v1.manifest.volumes.map((v, i) => clean({ work_id: v.work_id, limits: limits[v.title] ?? limits[v.work_id], file: list(files)[i] })));
  const preset = (p) => {
    const { edge_lens: edge, lens, tier_id: tier, target_group: target, actor, summary, description, time_range: range, time_domain: domain, hypotheses: readings, house_ids: h, ...rest } = p;
    return clean({
      ...rest, edge_lens: edge, lens_id: rest.lens_id || lens, band_id: rest.band_id || tier || target,
      entity_id: actor && person(actor, p.id), note: rest.note || summary || description, domain: rest.domain || range || domain,
      house_ids: h, readings,
    });
  };

  const outSheets = {};
  for (const [id, sheet] of Object.entries(sheets)) {
    const take = taker(sheet, `sheet ${id}`);
    const scope = taker(take("scope"), `scope of ${id}`);
    const isTree = sheet === tree, isClock = sheet === clock, isBoard = sheet === board;
    const presetPool = isTree ? [...list(E.presets), ...list(E.genealogy_presets)] : isClock ? list(C.presets || (board ? [] : S.presets)) : isBoard ? list(S.presets) : [];
    const allPresets = [...list(E.presets), ...list(E.genealogy_presets), ...list(C.presets), ...list(S.presets)];
    const presetIds = scope("preset_ids");
    const ownPresets = list(take("presets")).length ? sheet.presets
      : presetIds ? presetIds.map((p) => allPresets.find((x) => x.id === p) || fail(id, `unknown preset ${p}`)) : presetPool;
    const tourIds = scope("tour_ids");
    const sheetTours = isTree ? tours(E) : isClock ? tours(C) : isBoard ? tours(S) : [];
    const headings = [...list(take("headings")), ...list(take("headings_copy"))].map(({ lenses, ...h }) => clean({ ...h, lens_ids: lenses }));
    const sections = take("section_headings");
    if (Array.isArray(sections)) sections.forEach((h, i) => headings.push(typeof h === "string" ? { id: `heading-${i + 1}`, text: h } : h));
    else for (const [key, text] of Object.entries(sections || {})) headings.push({ id: key, text });
    const entries = [...list(take("key_entries")), ...list(take("sender_legend")), ...list(take("legend_entries"))]
      .map((e, i) => (typeof e === "string" ? { id: `key-${i + 1}`, text: e } : e));
    const area = (r, i) => (typeof r === "string" ? { id: `region-${i + 1}`, label: r } : { id: r.id, label: r.label || r.name });
    const emblemIds = take("vignette_ids") || take("emblem_motif_ids");
    const emblems = [...list(take("emblems")), ...(isTree ? list(E.genealogy_vignette_notes) : [])]
      .map(({ motif_id: motif, caption_subtitle: sub, subheading, ...e }) => clean({ ...e, system_id: motif, subheading: subheading || sub }));
    const spec = {
      version: 2, sheet_id: take("sheet_id"), group: take("group"), title: take("title"), name: take("name"),
      subtitle: take("subtitle"), kicker: take("kicker"), author: take("author"), category: take("category"),
      companion: take("companion"), lead: take("lead"), brief: take("brief"),
      reader_question: take("reader_question"), recommended_form: take("recommended_form"),
      note: take("note"), sources: take("sources"),
    };
    const placeScope = scope("place_ids");
    const tier = (name) => (placeScope && [...tiers.values()].some(Boolean) ? placeScope.filter((p) => tiers.get(p) === name) : undefined);
    const picks = clean({
      theater_ids: scope("theater_ids"), place_ids: placeScope,
      settlement_place_ids: scope("settlement_place_ids") || tier("settlement"),
      estimate_place_ids: scope("estimate_place_ids") || tier("estimate"),
      detail_place_ids: scope("detail_place_ids") || tier("detail"),
      title_place_ids: tier("title"),
      connection_ids: scope("connection_ids")?.map((c) => list(sheet.scope.theater_ids).map((t) => legId.get(`${t}|${c}`)).find(Boolean) || c), region_ids: scope("region_ids"),
      house_ids: scope("house_ids"), entity_ids: scope("entity_ids"), union_ids: scope("union_ids"), relationship_ids: scope("relationship_ids"),
      era_ids: scope("era_ids"), track_ids: scope("track_ids"), span_ids: scope("span_ids"), event_ids: scope("event_ids"),
      event_link_ids: scope("link_ids"), calendar_seam_ids: scope("calendar_seam_ids"), frame_interruption_ids: scope("frame_interruption_ids"),
      item_ids: scope("item_ids"), hypothesis_ids: scope("hypothesis_ids"), custody_chain_ids: scope("custody_chain_ids"),
      epistemic_thread_ids: scope("epistemic_thread_ids"), system_ids: scope("system_ids"),
    });
    const annotationIds = scope("annotation_ids");
    scope.done("book_ids", "book_titles", "route_names", "tour_names");
    const notes = [...list(take("annotations")), ...list(take("annotations_copy")), ...(isTree ? [...list(E.genealogy_annotations), ...list(E.annotations), ...list(E.editorial_notes)] : [])]
      .map(({ target_ids: targets, ...n }) => clean({ ...n, entity_ids: targets }));
    const files = take("book_files");
    const limits = take("book_limits") || (isTree ? E.book_limits : isClock ? C.book_limits : isBoard ? S.book_limits : undefined);
    const finalTours = tourIds ? tourIds.map((t) => sheetTours.find((x) => x.id === t)) : sheetTours;
    const plain = take("limits");
    const cover = take("book");
    outSheets[id] = clean({
      ...spec, scope: picks,
      books: sheetBooks.get(id)?.map((b, i) => clean({ ...b, file: list(files)[i] })) || (cover && [{ work_id: work(cover.title, id), ...cover }])
        || limitsOf(limits ?? plain, files) || (isClock && bookLimits.size ? [...bookLimits.values()] : undefined),
      tours: finalTours,
      actors: isClock ? list(C.actors).map((a) => clean({ id: a.id, entity_id: actorIds.get(a.id), label: a.label, kind: a.kind, track_id: a.track_id })) : undefined,
      presets: ownPresets.map(preset), modes: isBoard ? S.modes : undefined,
      node_kinds: isTree ? treeKinds : undefined,
      groupings: [...list(take("band_labels")), ...list(take("generational_tiers")), ...list(take("tier_band_labels")), ...list(take("groupings"))],
      edge_lenses: take("edge_lenses") || take("lenses"),
      annotations: annotationIds ? annotationIds.map((a) => notes.find((n) => n.id === a)) : notes,
      emblems: emblems.length ? emblems : list(emblemIds).map((sid) => ({ id: sid, system_id: sid, ...captions.get(sid) })),
      key_labels: take("key_labels") || (isTree ? E.key_labels : undefined),
      key_entries: entries, headings,
      region_labels: [...list(take("region_labels")), ...list(take("epoch_regions"))].map(area),
      feature_labels: take("feature_labels"),
      axis_title: take("axis_title") || take("elevation_axis_heading") || (isClock ? C.axis_label : undefined),
      axis_marks: [...list(take("axis_labels")), ...list(take("axis_markers")), ...list(take("clock_markers"))].map(({ era: e, ...m }) => clean({ ...m, era_id: e })),
      calendar_title: isClock ? C.calendar_title : undefined,
      time_unit: isClock ? C.time_unit || C.time_unit_label || C.dynamic_meta?.time_unit : undefined,
      book_order: isClock ? workIds(C.book_order, id) : undefined,
      projections: take("projections") || (isClock ? C.dynamic_meta?.projections : undefined),
      default_projection: take("default_projection") || (isClock ? C.dynamic_meta?.default_projection : undefined),
      default_mode: take("default_mode"), click_action: take("click_action"),
      scale_label: take("scale_label") || take("distance_label") || take("elevation_scale_caption"), scale_units: take("scale_units"),
      edition_label: take("edition_label"), all_estimated: take("all_estimated"),
      wording: wording.get(id),
    });
    const roads = list(take("route_corridor_names"));
    if (roads.length) console.warn(`${id}: give these roads a record in named_roads: ${roads.join(", ")}`);
    take.done("version", "reading_eras");
  }

  const manifest = (() => {
    const take = taker(v1.manifest, "manifest");
    take("version"); take("volumes"); take("research_enrichment");
    const out = clean({
      version: 2, group: take("group"), subject: take("subject"), title: take("title"), author: take("author"),
      category: take("category"), brief: take("brief"), companion: take("companion"), provenance: take("provenance"),
      arcs: unitTable.arcs, volumes, sheets: take("sheets"), revisions: take("revisions"),
    });
    take.done();
    return out;
  })();

  // ── Scenes: one per event, and everything else that tells the same moment ────
  const unitAt = new Map(volumes.flatMap((v) => v.units.map((u) => [u.cite_id, { work_id: v.work_id, unit: u.unit }])));
  const shares = (a, b) => list(a).some((ref) => unitAt.has(ref) && list(b).includes(ref));
  const scenes = events.map((e) => {
    const [first] = e.refs.map((ref) => unitAt.get(ref)).filter(Boolean);
    e.scene_id = `scn-${e.id}`;
    const scene = clean({
      id: e.scene_id, ...first, order: e.reading_order, story_order: e.story_order, title: e.name,
      // Version 1 named the main place first.
      place_id: e.place_ids?.length > 1 ? e.place_ids[0] : undefined,
      place_ids: e.place_ids, no_place: e.no_place, other_places: e.other_places,
      entity_ids: [...new Set(list(e.people).map((p) => p.entity_id).filter(Boolean))],
      locator: e.locator, refs: e.refs.filter((ref) => unitAt.has(ref)),
    });
    delete e.place_ids; delete e.no_place; delete e.other_places;
    return scene;
  });
  const sceneByEvent = new Map(events.map((e, i) => [e.id, scenes[i]]));
  const linked = (record) => [...new Set(list(record.links).map((l) => /\?event=([\w-]+)$/.exec(l.hash)?.[1]))]
    .map((id) => sceneByEvent.get(id)).filter((s) => s && shares(s.refs, record.refs));
  const only = (found) => (found.length === 1 ? found[0].id : undefined);
  for (const it of itineraries) {
    it.visits = it.visits.map((v) => {
      const near = scenes.filter((s) => shares(s.refs, v.refs) && list(s.place_ids).includes(v.place_id)
        && (!s.entity_ids || s.entity_ids.some((id) => it.traveler_ids.includes(id))));
      const { id, seq, place_id: at, ...rest } = v;
      return clean({ id, seq, place_id: at, scene_id: linked(v)[0]?.id || only(near), ...rest });
    });
  }
  for (const chain of custody) {
    chain.transitions = chain.transitions.map((t) => clean({
      ...t, scene_id: only(scenes.filter((s) => shares(s.refs, t.refs) && [t.from.id, t.to.id].some((id) => list(s.entity_ids).includes(id)))),
    }));
  }
  const told = new Map();
  for (const stopAt of Object.values(outSheets).flatMap((s) => list(s.tours)).flatMap((t) => t.stops)) {
    if (stopAt.item_id) linked(stopAt).forEach((s) => told.set(stopAt.item_id, new Set([...(told.get(stopAt.item_id) || []), s])));
  }
  for (const item of items) if (told.has(item.id)) item.scene_id = only([...told.get(item.id)].filter((s) => shares(s.refs, item.refs)));

  return {
    manifest,
    scenes: { version: 2, scenes },
    citations: { version: 2, sources: v1.citations.sources },
    entities: clean({ version: 2, shared_names: sharedNames(entities), eras: readingEras, houses, entities, unions, relationships }),
    geography: clean({
      version: 2, shared_names: sharedNames(places), theaters, places, connections, regions,
      named_features: list(G.named_features).map(feature), // Version 1 did not say who named a road. "editor" claims least; correct it by hand.
      named_roads: list(G.named_roads).map((road) => ({ ...feature(road), basis: "editor" })),
    }),
    itineraries: { version: 2, itineraries },
    chronology: clean({
      version: 2, calendar_label: C.calendar_label, calendar_basis: C.calendar_basis, uncertainty_note: C.uncertainty_note,
      travel_note: C.travel_note, refs: C.refs, calendar_seams: list(C.calendar_seams).map((s) => ({ ...s, certainty: certainty(s.certainty) })),
      eras: chronoEras, tracks: C.tracks, spans: list(C.spans).map(timed), events, frame_interruptions: frames, links, loops,
    }),
    structures: clean({
      version: 2, custody_chains: custody, epistemic_threads: threads, hypotheses, systems_and_motifs: systems,
      lenses: S.lenses, items, links: boardLinks,
    }),
    sheets: outSheets,
  };
}

function readGroup(dir) {
  const read = (file) => JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
  const docs = Object.fromEntries(V1_FILES.map((f) => [f, read(`${f}.json`)]));
  docs.sheets = Object.fromEntries(docs.manifest.sheets.map((s) => [s.sheet_id, read(`sheets/${s.sheet_id}.json`)]));
  return docs;
}

function writeGroup(dir, docs) {
  fs.mkdirSync(path.join(dir, "sheets"), { recursive: true });
  const write = (file, doc) => fs.writeFileSync(path.join(dir, file), `${JSON.stringify(doc, null, 2)}\n`);
  for (const [name, doc] of Object.entries(docs)) if (name !== "sheets") write(`${name}.json`, doc);
  for (const [id, doc] of Object.entries(docs.sheets)) write(`sheets/${id}.json`, doc);
}

if (require.main === module) {
  const { values } = parseArgs({ options: { from: { type: "string" }, units: { type: "string" }, out: { type: "string" } } });
  if (!values.from || !values.units || !values.out) {
    console.error("usage: migrate-sources.js --from <v1 group dir> --units <units.json> --out <dir>");
    process.exit(2);
  }
  const v1 = readGroup(values.from);
  const units = JSON.parse(fs.readFileSync(values.units, "utf8"));
  writeGroup(values.out, migrate(v1, units[v1.manifest.group] || units));
}

module.exports = { migrate, readGroup, writeGroup };
