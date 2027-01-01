#!/usr/bin/env node
// Checks sources/<group>/ against itself, against the volumes it describes, and
// against the sheets made from it. docs/sources.md says what each check means.
//
//   node tools/check-sources.js                    # every group in sources/registry.json
//   node tools/check-sources.js --group <id>       # one group
//   node tools/check-sources.js --strict           # warnings count as errors
//   node tools/check-sources.js --no-generate      # skip running the generators
//   node tools/check-sources.js --facts [--work <id>]  # the facts alone, before any sheet exists
//   node tools/check-sources.js --json             # the whole report
//   node tools/check-sources.js --write-docs       # refresh the record list in docs/sources.md
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { parseArgs } = require("node:util");
const {
  SOURCES_DIR, DOMAIN_FILES, RECORDS,
  findVisualViolations, isPresent, loadRegistry, loadSourceGroup, sheetIdOf, toldOf, unitCoverage,
} = require("./kit/source");
const { loadSchemas, outline } = require("./kit/schema");
const { EVENT_SIGN } = require("./kit/timeline");
const { sources: validateSources } = require("../engine/geography");
const { WAY, angle, nested } = require("./kit/ground");
const J = require("./kit/journeys");

const REPO_ROOT = path.resolve(__dirname, "..");
const MIN_COVERAGE = 0.95;

const LEAKS = [
  [/(?:^|[\s"'`(])(?:\/(?:home|Users)\/[A-Za-z0-9._-]+\/|[A-Za-z]:\\(?:Users|Documents)\\)/, "a local path"],
  [/\b[\w.-]+\.(?:epub|mobi|azw3?|fb2)\b/i, "an ebook file name"],
  [/^(?!.*https?:\/\/).*\b[\w.-]+\.pdf\b/i, "a local PDF name"],
  [/\b[0-9a-f]{64}\b/i, "a hash of private text"],
];

// ---- exceptions ----------------------------------------------------------------

const REASON_WORDS = 4;
const REASON_USES = 3;
// An exception is rare: at most this many under one rule, or this share of the records it could stand on.
// A book often leaves out how a thing changed hands, and people who are everywhere cite much.
const FEW_EXCEPTIONS = 5;
const EXCEPTION_SHARE = { join: 0.6, cites: 0.15 };

/**
 * Some rules have honest exceptions: a man who is his own ancestor, a chain that follows
 * two rings. The record then says why, in allow.<rule>. Whatever nobody needs, says next
 * to nothing, or is pasted onto many records is refused, so a reason cannot become a switch.
 */
function makeExceptions(report) {
  const needed = new Map();
  /** A reason without the names and figures of its own record, so that a pasted sentence is seen for what it is. */
  const bare = (reason, node) => {
    const own = new Set([node.name, node.title, node.label, node.item_name, node.id, node.scene_id, ...(node.names || [])].flatMap((text) => String(text || "").toLowerCase().match(/[\p{L}\d]{4,}/gu) || []));
    const [first = "", ...rest] = String(reason).split(/\s+/);
    return [first, ...rest.filter((w) => !/^\p{Lu}/u.test(w))].flatMap((w) => flat(w).match(/[\p{L}\d]+/gu) || []).filter((w) => !/\d/.test(w) && !own.has(w)).join(" ");
  };
  return {
    /** The rule bites here. What it finds is told by another checker, and a reason for it is in place. */
    need(record, rule) { needed.set(record, (needed.get(record) || new Set()).add(rule)); },
    /** Fail, unless the record gives a reason under this rule. */
    fail(record, rule, problem) {
      this.need(record, rule);
      if (!record.allow?.[rule]) report.fail(`${problem}; mend it, or say why in allow.${rule}`);
    },
    close(g) {
      const uses = new Map(), rules = new Map(), sizes = new Map();
      const visit = (node, label, kind, names) => {
        if (Array.isArray(node)) {
          sizes.set(kind, (sizes.get(kind) || 0) + node.length);
          return node.forEach((one) => visit(one, one?.id ? `${label.split(" ")[0]} ${one.id}` : label, kind, names));
        }
        if (!node || typeof node !== "object") return;
        // A step of a chain is told apart by the thing that is handed on, a visit by its journey.
        const own = [...names, node.name, node.item_name].filter(Boolean);
        for (const [rule, reason] of Object.entries(node.allow || {})) {
          if (!needed.get(node)?.has(rule)) report.fail(`${label}: allow.${rule} excuses nothing; take it out`);
          if (wordsIn(reason) < REASON_WORDS) report.fail(`${label}: allow.${rule} ${JSON.stringify(reason)} is no reason`);
          for (const said of new Set([flat(reason), bare(reason, { ...node, names: own })])) uses.set(said, [...(uses.get(said) || []), label]);
          rules.set(`${rule} ${kind}`, (rules.get(`${rule} ${kind}`) || 0) + 1);
        }
        for (const [key, value] of Object.entries(node)) if (key !== "allow" && key !== "ext") visit(value, label, Array.isArray(value) ? key : kind, own);
      };
      for (const file of Object.keys(RECORDS)) for (const kind of RECORDS[file]) visit(g[file][kind], file, kind, []);
      for (const [reason, labels] of uses) if (labels.length > REASON_USES) report.fail(`${labels.length} records give the one reason ${JSON.stringify(reason.slice(0, 80))} (${labels.slice(0, 3).join(", ")}, …); each needs its own`);
      for (const [key, n] of rules) {
        const [rule, kind] = key.split(" "), room = Math.max(FEW_EXCEPTIONS, Math.floor(sizes.get(kind) * (EXCEPTION_SHARE[rule] || 0.1)));
        if (n > room) report.fail(`${n} of ${sizes.get(kind)} ${kind} break the rule ${rule} with a reason, and ${room} may; mend the facts`);
      }
      const n = [...rules.values()].reduce((a, b) => a + b, 0);
      if (n) report.note(`exceptions with a reason: ${n}`);
    },
  };
}

// ---- references ----------------------------------------------------------------

/**
 * Every field that points at another record, and what it points at. A field that ends in
 * _id or _ids and is not here stops the check, so no reference goes unread.
 * A key with a path wins over the bare key.
 */
const POINTS_TO = {
  refs: "citations", sources: "citations", cite_id: "citations",
  work_id: "volumes", work_ids: "volumes", book_order: "volumes", arc_id: "arcs",
  sheet_id: "sheets", companion: "sheets groups",
  theater_id: "theaters", theater_ids: "theaters", also_theater_ids: "theaters", layer_id: "layers",
  place_id: "places", place_ids: "places", within_id: "places",
  settlement_place_ids: "places", estimate_place_ids: "places", detail_place_ids: "places", title_place_ids: "places",
  connection_ids: "connections", region_ids: "regions", road_ids: "named_roads",
  house_id: "houses", house_ids: "houses", union_ids: "unions", relationship_ids: "relationships",
  entity_id: "entities", entity_ids: "entities", traveler_ids: "entities", lead_id: "entities", group_id: "entities",
  partner_ids: "entities", child_ids: "entities", witness: "entities", root_event_ids: "events",
  itinerary_id: "itineraries", itinerary_ids: "itineraries", scene_id: "scenes",
  era_id: "eras", era_ids: "eras reading_eras", era: "eras reading_eras", track_id: "tracks", track_ids: "tracks", span_ids: "spans",
  event_id: "events", event_ids: "events", interrupts_event_id: "events", event_link_ids: "event_links", link_ids: "event_links item_links",
  calendar_seam_ids: "calendar_seams", frame_interruption_ids: "frame_interruptions", loop_id: "loops",
  item_id: "items", item_ids: "items", focus_item_id: "items", focus_id: "items entities",
  system_id: "systems_and_motifs", system_ids: "systems_and_motifs", lens_id: "lenses", lens_ids: "lenses",
  hypothesis_id: "hypotheses", hypothesis_ids: "hypotheses", only_hypothesis_id: "hypotheses",
  hide_hypothesis_id: "hypotheses", highlight_hypothesis_id: "hypotheses", default_mode: "hypotheses lenses",
  custody_chain_ids: "custody_chains", thread_ids: "epistemic_threads", epistemic_thread_ids: "epistemic_threads",
  "sheet.plate.sets.layer_ids": "plate_layers",
  "sheet.plate.print.set_id": "plate_sets",
  "sheet.presets.band_id": "groupings houses",
  "manifest.volumes.work_id": null, "manifest.sheets.sheet_id": "sheets",
  "entities.relationships.from_id": "entities", "entities.relationships.to_id": "entities",
  "entities.entities.era_id": "reading_eras", "entities.entities.forms.era_id": "reading_eras", "entities.houses.era_id": "reading_eras",
  "entities.shared_names.ids": "entities", "geography.shared_names.ids": "places",
  "geography.connections.from_id": "places", "geography.connections.to_id": "places", "geography.bearings.from_id": "places", "geography.bearings.to_id": "places",
  "chronology.links.from_id": "events", "chronology.links.to_id": "events", "chronology.events.covers": "events",
  "structures.links.from_id": "items systems_and_motifs", "structures.links.to_id": "items systems_and_motifs",
  "structures.custody_chains.transitions.from.id": "entities", "structures.custody_chains.transitions.to.id": "entities",
};

function checkReferences(g, docs, report) {
  const one = (list, key = "id") => new Map((list || []).map((r) => [r[key], r]));
  const targets = {
    ...g.byId,
    citations: new Map(Object.entries(g.citations.sources)),
    arcs: one(g.manifest.arcs),
    layers: one(g.geography.theaters.flatMap((t) => t.elevation_layers)),
    sheets: new Map(Object.entries(g.sheets)),
    loops: one(g.chronology.loops?.loops),
    groups: new Map([[g.group, g]]),
  };
  const visit = (node, at, file, label) => {
    if (Array.isArray(node)) return node.forEach((one, i) => visit(one, at, file, one?.id || one?.work_id ? `${label.split(" ")[0]} ${one.id || one.work_id}` : `${label}[${i}]`));
    if (!node || typeof node !== "object") return;
    for (const [key, value] of Object.entries(node)) {
      // ext belongs to its group, allow holds reasons by rule, and wording is checked below.
      if (key === "ext" || key === "allow" || key === "wording") continue;
      const here = `${at}.${key}`;
      const rule = here in POINTS_TO ? POINTS_TO[here] : POINTS_TO[key];
      if (rule === undefined && /_ids?$/.test(key)) throw new Error(`check-sources: nothing says what ${here} points to`);
      if (rule && typeof value !== "object" || rule && Array.isArray(value) && value.every((v) => typeof v === "string")) {
        for (const id of [value].flat()) {
          report.counts.references++;
          const resolves = (kind) => {
            if (kind === "groupings") return file.groupings?.some((r) => r.id === id);
            if (kind === "plate_sets") return file.plate?.sets?.some((r) => r.id === id);
            if (kind === "plate_layers") return file.plate?.layers?.some((r) => r.id === id);
            return targets[kind]?.has(id);
          };
          if (!rule.split(" ").some(resolves)) {
            report.fail(`${label}: ${key} points to ${JSON.stringify(id)}, which is not in ${rule.replace(/ /g, " or ")}`);
          }
        }
      }
      visit(value, here, file, label);
    }
  };
  for (const [name, doc] of docs) visit(doc, name.startsWith("sheets/") ? "sheet" : name, doc, `${name} `);

  const known = new Set(Object.values(targets).flatMap((map) => [...map.keys()]));
  for (const sheet of Object.values(g.sheets)) {
    for (const id of Object.keys(sheet.node_kinds || {})) if (!g.byId.entities.has(id)) report.fail(`sheets/${sheet.sheet_id}: node_kinds names ${id}, which is no entity`);
    const stops = new Set((sheet.tours || []).flatMap((tour) => tour.stops.map((stop) => stop.id)));
    // Wording can shorten a particular stop on a route used by this sheet.
    // Visit ids live inside itineraries, outside the top-level record index.
    const visits = new Set((sheet.books || []).flatMap(book => (book.routes || []).flatMap(route =>
      (g.byId.itineraries.get(route.itinerary_id)?.visits || []).map(v => v.id))));
    for (const [table, texts] of Object.entries(sheet.wording || {})) {
      // The keys of these are captions. The builders refuse one that does not stand on the sheet.
      if (table === "captions" || table === "volumes") continue;
      for (const id of table === "tells" ? Object.values(texts) : Object.keys(texts)) {
        if (known.has(id) || (table === "tells" && stops.has(id))) continue;
        if ((table === "labels" || table === "visits") && visits.has(id)) continue;
        report.fail(`sheets/${sheet.sheet_id}: wording.${table} words ${id}, which is no record`);
      }
    }
  }
}

/** Ids are unique, records do not point at themselves, and no place lies inside itself. */
function checkIdentity(g, report) {
  const unique = (list, label, key = (r) => r.id) => {
    const seen = new Set();
    for (const record of list || []) {
      if (seen.has(key(record))) report.fail(`${label}: the id ${record.id} is used twice`);
      seen.add(key(record));
    }
  };
  for (const [file, kinds] of Object.entries(RECORDS)) for (const kind of kinds) unique(g[file][kind], `${file}.${kind}`);
  unique(g.manifest.volumes.map((v) => ({ id: v.work_id })), "manifest.volumes");
  unique(g.manifest.volumes.flatMap((v) => v.units.map((u) => ({ id: u.cite_id }))), "manifest units");
  for (const v of g.manifest.volumes) unique(v.units.map((u) => ({ id: u.unit })), `manifest ${v.work_id}`);
  // One journey may show the same visit on two maps, each with its own theatre.
  const theater = (v) => v.theater_id || g.byId.places.get(v.place_id)?.theater_id;
  for (const it of g.itineraries.itineraries) unique(it.visits, `itineraries ${it.id}`, (v) => `${v.id} ${theater(v)}`);
  for (const sheet of Object.values(g.sheets)) for (const kind of ["presets", "actors", "headings", "annotations"]) unique(sheet[kind], `sheets/${sheet.sheet_id}.${kind}`);

  for (const [label, list] of [["connections", g.geography.connections], ["bearings", g.geography.bearings], ["relationships", g.entities.relationships], ["links", g.chronology.links], ["links", g.structures.links]]) {
    for (const r of list || []) if (r.from_id === r.to_id) report.fail(`${label} ${r.id}: starts and ends at ${r.from_id}`);
  }
  for (const start of g.geography.places) {
    const seen = new Set();
    for (let p = start; p; p = g.byId.places.get(p.within_id)) {
      if (seen.has(p.id)) { report.fail(`geography ${start.id}: within_id leads back to ${p.id}`); break; }
      seen.add(p.id);
    }
  }
}

// ---- where places lie ------------------------------------------------------------

/**
 * Where one place lies from another is written once. Every sheet of the group is held against it
 * (tools/check-ground.js), so a book that says both ways needs somebody to decide.
 */
function checkBearings(g, report) {
  const pairs = new Map();
  for (const b of g.geography.bearings || []) {
    const label = `geography ${b.id}`;
    if (!b.bearing && !b.level && b.distance === undefined) report.fail(`${label}: gives no bearing, no level and no distance`);
    if ((b.distance === undefined) !== (b.unit === undefined)) report.fail(`${label}: a distance and its unit go together`);
    if (b.bearing && nested(g.byId.places, b.from_id, b.to_id)) report.fail(`${label}: one of the two is part of the other (within_id), so neither lies ${b.bearing} of the other`);
    const open = b.certainty === "disputed" || b.certainty === "false-belief";
    if (open && !b.note) report.fail(`${label}: is ${b.certainty} and has no note that says why it does not stand`);
    if (open) continue;
    const back = b.from_id > b.to_id, key = [b.from_id, b.to_id].sort().join(" ");
    for (const o of pairs.get(key) || []) {
      const way = (r, turn) => WAY[r.bearing].map((n) => (turn ? -n : n));
      if (b.bearing && o.b.bearing && angle(way(b, back), way(o.b, o.back)) > 90) report.fail(`${label}: says the opposite of ${o.b.id}. Settle it from the pages: the one that falls is certainty "disputed" or "false-belief", with a note`);
      else if (b.bearing && o.b.bearing) report.fail(`${label}: ${o.b.id} gives a bearing of the same two places. Write one record with the refs of both`);
      if (b.level && o.b.level) report.fail(`${label}: ${o.b.id} gives a level of the same two places. Write one record`);
    }
    pairs.set(key, [...(pairs.get(key) || []), { b, back }]);
  }
}

// ---- who goes where ---------------------------------------------------------------

/** The written exceptions to tools/check-clock.js and tools/check-journeys.js, which hold the plates. */
function checkJourneys(g, report, except) {
  for (const e of g.chronology.events) if (e.covers || e.major) except.need(e, "covers");
  for (const { c } of J.looseCourses(g)) except.need(c, "course");
  for (const { e } of J.lostMilestones(g)) except.need(e, "where");
  const acts = J.stage(g), said = new Map();
  for (const it of g.itineraries.itineraries) {
    if (!it.passes) continue;
    const label = `itineraries ${it.id}`, room = Math.max(3, Math.floor(it.visits.length / 4)), where = J.scenesOf(g, it, acts).map((e) => J.mainPlace(g, e));
    if (it.passes.length > room) report.fail(`${label}: passes by ${it.passes.length} places, and a journey of ${it.visits.length} stops may pass by ${room}; make them stops`);
    for (const { place_id, why } of it.passes) {
      if (it.visits.some((v) => v.place_id === place_id)) report.fail(`${label}: passes by ${place_id}, where it has a stop; take one of them out`);
      else if (!where.some((id) => J.around(g.byId.places, id).includes(place_id))) report.fail(`${label}: passes by ${place_id}, where nobody of this journey acts; take it out`);
      if (wordsIn(why) < REASON_WORDS) report.fail(`${label}: passes by ${place_id} because ${JSON.stringify(why)}, which is no reason`);
      said.set(flat(why), [...(said.get(flat(why)) || []), it.id]);
    }
  }
  for (const [why, ids] of said) if (ids.length > REASON_USES) report.fail(`${ids.length} journeys pass by a place for the one reason ${JSON.stringify(why.slice(0, 80))}; each needs its own`);
}

// ---- people, places and things ---------------------------------------------------

const BIRTH = new Set(["biological", "parent", "secret-parent"]);

/** Nobody has two sets of birth parents, or is an ancestor of his own parent. */
function checkFamily(g, except) {
  const ties = [];
  for (const u of g.entities.unions) for (const child of u.child_ids || []) for (const parent of u.partner_ids) ties.push({ parent, child, record: u, label: `entities ${u.id}`, birth: true });
  for (const r of g.entities.relationships) if (BIRTH.has(r.kind) || r.kind === "ancestor") ties.push({ parent: r.from_id, child: r.to_id, record: r, label: `entities ${r.id}`, birth: BIRTH.has(r.kind) });

  const born = new Map();
  for (const t of ties) {
    if (!t.birth) continue;
    const own = born.get(t.child) || born.set(t.child, { parents: new Set(), unions: new Set() }).get(t.child);
    if (t.record.partner_ids && ![...own.unions].every((id) => id === t.record.id)) except.fail(t.record, "parents", `${t.label}: ${t.child} is already the child of ${[...own.unions].join(" and ")}`);
    else if (own.parents.size > 1 && !own.parents.has(t.parent)) except.fail(t.record, "parents", `${t.label}: ${t.child} already has the birth parents ${[...own.parents].join(" and ")}`);
    if (t.record.partner_ids) own.unions.add(t.record.id);
    own.parents.add(t.parent);
  }

  const below = new Map();
  for (const t of ties) below.set(t.parent, [...(below.get(t.parent) || []), t.child]);
  for (const t of ties) {
    const seen = new Set(), next = [t.child];
    while (next.length && !seen.has(t.parent)) for (const id of below.get(next.pop()) || []) if (!seen.has(id)) { seen.add(id); next.push(id); }
    if (t.parent === t.child || seen.has(t.parent)) except.fail(t.record, "parents", `${t.label}: ${t.parent} is both ancestor and descendant of ${t.child}`);
  }
}

/** Events, scenes and visits tell one story: the same time, place and people. */
function checkStage(g, docs, report, except) {
  for (const e of g.chronology.events) {
    const era = g.byId.eras.get(e.era_id);
    if (e.t < era.t0 || e.t > era.t1) except.fail(e, "era", `chronology ${e.id}: happens at ${e.t}, outside its era ${era.id} (${era.t0} to ${era.t1})`);
    const s = g.byId.scenes.get(e.scene_id);
    const people = (e.people || []).filter((p) => p.entity_id);
    const twice = people.find((p, i) => people.findIndex((one) => one.entity_id === p.entity_id) !== i);
    if (twice) report.fail(`chronology ${e.id}: names ${twice.entity_id} twice`);
    if (e.kind && !EVENT_SIGN[e.kind]) report.fail(`chronology ${e.id}: an event cannot be "${e.kind}"; the words for it are in tools/kit/event-kinds.json`);
    for (const p of s.entity_ids || people.length ? people : []) {
      const there = (s.entity_ids || []).includes(p.entity_id);
      if (isPresent(p) && !there) report.fail(`chronology ${e.id}: ${p.entity_id} is present, but not in the scene ${s.id}`);
      if (!isPresent(p) && there) report.fail(`chronology ${e.id}: ${p.entity_id} is only ${p.role}, but the scene ${s.id} has them there`);
    }
    for (const id of s.entity_ids || []) if (!people.some((p) => p.entity_id === id)) report.fail(`chronology ${e.id}: leaves out ${id} of the scene ${s.id}`);
  }

  // The loader fills in the main place, so the file is read here as it was written.
  for (const s of docs.find(([name]) => name === "scenes")[1].scenes) {
    if (s.place_id && !s.place_ids?.includes(s.place_id)) report.fail(`scenes ${s.id}: its main place ${s.place_id} is not in place_ids`);
    if (!s.place_id && s.place_ids?.length > 1) report.fail(`scenes ${s.id}: has ${s.place_ids.length} places and does not say which is the main one (place_id)`);
  }

  // A room and its house agree, whichever of the two a record names.
  const inside = (id, outer) => { for (let p = g.byId.places.get(id); p; p = g.byId.places.get(p.within_id)) if (p.id === outer) return true; return false; };
  for (const it of g.itineraries.itineraries) {
    for (const v of it.visits) {
      const s = g.byId.scenes.get(v.scene_id);
      if (!s) continue;
      const label = `itineraries ${it.id}: visit ${v.id}`;
      if (!v.refs.some((id) => s.refs.includes(id))) report.fail(`${label} cites no unit of its scene ${s.id}`);
      if (!(s.place_ids || []).some((id) => inside(id, v.place_id) || inside(v.place_id, id))) except.fail(v, "place", `${label} is at ${v.place_id}, but the scene ${s.id} is at ${(s.place_ids || ["no place"]).join(", ")}`);
      // Two who share a journey may be one person in two shapes, so one of them is enough.
      if (!it.traveler_ids.some((id) => (s.entity_ids || []).includes(id))) except.fail(v, "people", `${label}: ${it.traveler_ids.join(" and ")} is not in the scene ${s.id}`);
    }
  }
}

// Titles and small words join nobody to anybody.
const SMALL = new Set("the and of at to from in on by with via then his her their its one two first last old young new captain capt lord lady king queen sir master mister miss mrs doctor dr professor brother sister father mother patera maytera count prince princess duke general crew ship spanish group lost".split(" "));

/** A thing passes from hand to hand, so each step starts where the last one ended. */
function checkCustody(g, except) {
  const words = (h) => new Set([h.label, g.byId.entities.get(h.id)?.name, ...(g.byId.entities.get(h.id)?.aliases || []), g.byId.places.get(h.place_id)?.name]
    .flatMap((text) => flat(text || "").normalize("NFD").replace(/\p{M}/gu, "").replace(/'s\b/g, "").match(/[\p{L}\d]{3,}/gu) || []).filter((w) => !SMALL.has(w)));
  const joins = (a, b) => {
    if (a.id && b.id) return a.id === b.id;
    if (a.place_id && b.place_id) return a.place_id === b.place_id;
    const own = words(a);
    return [...words(b)].some((w) => own.has(w));
  };
  for (const c of g.structures.custody_chains) {
    c.transitions.slice(1).forEach((step, i) => {
      const last = c.transitions[i].to;
      if (!joins(last, step.from)) except.fail(step, "join", `structures ${c.id}: step ${i + 2} starts with ${JSON.stringify(step.from.label)}, but step ${i + 1} ended with ${JSON.stringify(last.label)}`);
    });
  }
}

// ---- volumes, units and order ---------------------------------------------------

const straight = (s) => s.replace(/[‘’]/g, "'");
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * makeLocatorReader(g) → read(text, workIds): { units, volume, problems }.
 * A locator names units of a volume by their labels ("Ch. 4", "Letter 12", "Epilogue") and pages.
 * A volume named in the locator wins; otherwise the record's own volumes are tried.
 */
function makeLocatorReader(g) {
  const volumes = g.manifest.volumes.map((v) => {
    const numbered = new Map();
    const named = new Map();
    v.units.forEach((unit, i) => {
      // A chapter often ends on a blank page that no unit claims.
      const next = v.units[i + 1]?.pages?.[0];
      const u = unit.pages && next ? { ...unit, pages: [unit.pages[0], Math.max(unit.pages[1], next - 1)] } : unit;
      for (const label of [u.label, ...(u.also || [])].map(straight)) {
        const key = label.replace(/\b[Cc]hapter (?=\d+$)/, "Ch. ");
        (/\d$/.test(key) ? numbered : named).set(key, u);
      }
    });
    return { id: v.work_id, names: [v.title, ...(v.short_names || [])].map(straight), units: v.units, numbered, named };
  });
  const names = volumes.flatMap((v) => v.names.map((name) => [name, v])).sort((a, b) => b[0].length - a[0].length);
  const labels = [...new Set(volumes.flatMap((v) => [...v.named.keys()]))].sort((a, b) => b.length - a.length);
  // One pass over the words that carry meaning; anything else is prose.
  const word = new RegExp([
    `(?<volume>${names.map(([name]) => `(?<![\\w'])${escape(name)}(?![\\w'])`).join("|")})`,
    `(?<label>${[...labels.map((l) => `${escape(l)}(?!\\w)`), "App\\."].join("|")})`,
    "(?<part>Book [IVX]+)", "(?<chapter>\\b[Cc]h(?:apters?\\b|s?\\.))", "(?<numbered>\\b(?:Letter|Section))s?\\b", "(?<page>\\bpp?\\.)", "(?<paragraph>¶)",
    "(?<from>\\d+)(?:\\s*[-–]\\s*(?<to>\\d+))?", "(?<stop>[;↔→(·])",
  ].join("|"), "gu");

  return (text, workIds) => {
    const problems = [];
    const units = new Set();
    const own = volumes.filter((v) => workIds.includes(v.id));
    let volume = false, from = own.length ? own : volumes, part = "", kind = "", here = [];
    const where = () => from.map((v) => v.id).join(" or ");
    const add = (label, found) => {
      if (!found.length) problems.push(`${label} is not in ${where()}`);
      for (const unit of found) { units.add(unit.cite_id); here.push(unit); }
    };
    const page = (n) => {
      const paged = (here.length ? here : from.flatMap((v) => v.units)).filter((u) => u.pages);
      if (!paged.length) problems.push(`page ${n} cannot be checked: the manifest gives no printed pages for ${here.length ? here.map((u) => u.label).join(", ") : where()}`);
      else if (!paged.some((u) => n >= u.pages[0] && n <= u.pages[1])) {
        problems.push(`page ${n} is not in ${here.length ? here.map((u) => u.label).join(", ") : where()}`);
      }
    };
    for (const { groups: t } of straight(text).matchAll(word)) {
      if (t.stop) { kind = ""; if (!"(·".includes(t.stop)) here = []; }
      else if (t.volume) { volume = true; from = names.filter(([name]) => name === t.volume).map(([, v]) => v); here = []; kind = part = ""; }
      else if (t.label) {
        const label = t.label === "App." ? "Appendix" : t.label;
        add(label, from.map((v) => v.named.get(label)).filter(Boolean));
        kind = "";
      } else if (t.part) part = `${t.part}, `;
      else if (t.chapter || t.numbered) { if (kind === "page") here = []; kind = t.numbered || "Ch."; }
      else if (t.page) kind = "page";
      else if (t.paragraph) kind = "";
      else if (t.from && kind) {
        const a = Number(t.from), b = Number(t.to || a);
        if (b < a) problems.push(`${t.from}–${t.to} runs backwards`);
        else if (kind === "page") [a, b].forEach(page);
        else for (let n = a; n <= Math.min(b, a + 200); n++) {
          const label = kind === "Ch." ? `${part}Ch. ${n}` : `${kind} ${n}`;
          add(label, from.map((v) => v.numbered.get(label)).filter(Boolean));
        }
      }
    }
    return { units, volume, problems };
  };
}

const MANY_UNITS = 6;

function checkLocators(g, report, except) {
  const read = makeLocatorReader(g);
  const at = (id) => g.unitOf.get(id).position;
  let loose = 0, many = 0, narrow = 0;
  const visit = (r, label) => {
    if (Array.isArray(r)) return r.forEach((one) => visit(one, one?.id ? `${label.split(" ")[0]} ${one.id}` : label));
    if (!r || typeof r !== "object") return;
    const cited = (r.refs || []).filter((id) => g.unitOf.has(id));
    const works = r.work_id ? [r.work_id] : [...new Set(cited.map((id) => g.unitOf.get(id).work_id))];
    for (const [key, value] of Object.entries(r)) {
      if (typeof value !== "string" || !/(^|_)locator$/.test(key)) { visit(value, label); continue; }
      report.counts.locators++;
      const { units, volume, problems } = read(value, works);
      for (const problem of problems) report.fail(`${label}: ${key} ${JSON.stringify(value)}: ${problem}`);
      if (problems.length || key !== "locator" || !cited.length) continue;
      // Where a record is told follows from its refs, so they reach as far as its locator does: to the volume always, and to the chapter where they can.
      const [first, last] = [Math.min(...cited.map(at)), Math.max(...cited.map(at))], beyond = [...units].filter((id) => at(id) < first || at(id) > last).map((id) => g.unitOf.get(id));
      const lost = [...new Set(beyond.map((u) => u.work_id))].filter((id) => !cited.some((ref) => g.unitOf.get(ref).work_id === id));
      if (lost.length) report.fail(`${label}: locator ${JSON.stringify(value)} names ${lost.map((id) => g.byId.volumes.get(id).title).join(" and ")}, and refs do not reach it`);
      if (beyond.length) narrow++;
      if (!units.size && !volume && cited.length === r.refs.length) report.fail(`${label}: locator ${JSON.stringify(value)} names no unit`);
      else if (units.size && !cited.some((id) => units.has(id))) report.fail(`${label}: locator ${JSON.stringify(value)} and refs ${cited.join(", ")} name different units`);
      else if (units.size) {
        const unnamed = cited.filter((id) => !units.has(id));
        if (unnamed.length) loose++;
        // Whoever cites everything can never cite the wrong chapter.
        if (cited.length > MANY_UNITS && unnamed.length * 2 > cited.length) except.fail(r, "cites", `${label}: cites ${cited.length} units, and its locator ${JSON.stringify(value)} names ${cited.length - unnamed.length} of them`);
        else if (cited.length > MANY_UNITS) many++;
      }
    }
  };
  for (const file of [...Object.keys(RECORDS), "sheets"]) visit(g[file], file);
  if (loose) report.note(`${loose} records cite a unit their locator does not name`);
  if (many) report.note(`${many} records cite more than ${MANY_UNITS} units`);
  if (narrow) report.note(`${narrow} locators name a unit before the first or after the last one cited, so told is a little narrow there`);
}

/**
 * A record that cites the book is told somewhere in it. It states that place itself only where its
 * citations give the wrong answer, and then it says why.
 */
function checkTold(g, report, except) {
  const read = makeLocatorReader(g), missing = new Map();
  // A volume alone stands for its first page as from, and for its last one as through.
  const place = (position, end) => {
    const [work, unit] = position.split("/"), v = g.byId.volumes.get(work);
    if (!v || (unit && !v.units.some((u) => u.unit === unit))) return null;
    return v.order * 1000 + (unit ? v.units.findIndex((u) => u.unit === unit) : end);
  };
  let all = 0;
  const look = (r, label, kind) => {
    all++;
    const { told: own, ...bare } = r, cited = toldOf(g, bare);
    if (own) {
      const [from, through] = [place(own.from, 0), place(own.through || own.from, 999)];
      for (const [key, found] of [["from", from], ["through", through]]) if (found === null) report.fail(`${label}: told.${key} is ${JSON.stringify(own[key] || own.from)}, which is no volume or unit of this group`);
      if (from !== null && through !== null && from > through) report.fail(`${label}: told runs from ${own.from} back to ${own.through}`);
      if (own.from === cited?.from && own.through === cited?.through) report.fail(`${label}: told says no more than the citations do; take it out`);
      else except.fail(r, "told", `${label}: states where it is told, and its citations say ${cited ? [cited.from, cited.through].filter(Boolean).join(" to ") : "nothing"}`);
    } else if (!cited) {
      missing.set(kind, (missing.get(kind) || 0) + 1);
      if (read(r.locator || "", []).units.size) report.fail(`${label}: locator ${JSON.stringify(r.locator)} names a part of the book, and refs do not cite it, so nothing says where it is told`);
    }
  };
  for (const [file, kinds] of Object.entries(RECORDS)) for (const kind of kinds) for (const r of g[file][kind] || []) {
    look(r, `${file} ${r.id}`, kind);
    for (const form of r.forms || []) look(form, `${file} ${r.id}: ${form.name}`, "forms");
  }
  const none = [...missing.values()].reduce((a, b) => a + b, 0);
  report.note(`told: ${all - none} of ${all} records${none ? `, and not ${[...missing].map(([kind, n]) => `${n} ${kind.replace(/_/g, " ")}`).join(", ")}, which cite no part of the book` : ""}`);
}

/**
 * Time runs one way. On one track the clock does not go back as the story goes on, and a journey
 * follows the story. Without this, a journey told from its end would pass as well as the true one.
 */
function checkTime(g, except) {
  for (const track of g.chronology.tracks) {
    let last = null;
    for (const e of g.chronology.events.filter((one) => one.track_id === track.id).sort((a, b) => a.story_order - b.story_order)) {
      if (last && e.t < last.t) except.fail(e, "order", `chronology ${e.id}: happens at ${e.t}, but the story has it after ${last.id} at ${last.t}`);
      last = e;
    }
  }
  const told = new Map(g.manifest.volumes.flatMap((v) => v.units).map((u, i) => [u.cite_id, i]));
  for (const it of g.itineraries.itineraries) {
    const first = (v) => Math.min(...v.refs.filter((id) => told.has(id)).map((id) => told.get(id)));
    let last = null, on = 0;
    const back = [];
    it.visits.forEach((v, i) => {
      const s = g.byId.scenes.get(v.scene_id);
      // Only the step back is asked about. What follows it goes on from there.
      if (s && last && s.story_order < last.s.story_order) except.fail(v, "order", `itineraries ${it.id}: visit ${v.id} is after ${last.v.id}, but its scene ${s.id} happens before ${last.s.id}`);
      if (s) last = { v, s };
      if (i && first(v) < first(it.visits[i - 1])) back.push(v); else if (i && first(v) > first(it.visits[i - 1])) on++;
    });
    // A visit without a scene has only its chapter. One step back is a memory; more back than on is the wrong way round.
    if (back.length > 1 && back.length > on) for (const v of back) except.fail(v, "order", `itineraries ${it.id}: visit ${v.id} cites an earlier unit than the visit before it, as most of this journey does`);
  }
}

/** One sentence for many notes, or a counter for a title, says nothing of any. */
function checkWords(g, report) {
  const said = new Map();
  const add = (file, r, key) => {
    if (typeof r[key] !== "string") return;
    const at = `${file} ${key} ${flat(r[key]).replace(/[\d.,:]+|\b[ivxl]+\b/g, "#")}`;
    said.set(at, [...(said.get(at) || []), r]);
  };
  const visit = (node, file) => {
    if (Array.isArray(node)) return node.forEach((one) => visit(one, file));
    if (!node || typeof node !== "object") return;
    add(file, node, "note");
    for (const [key, value] of Object.entries(node)) if (key !== "allow" && key !== "ext") visit(value, file);
  };
  for (const file of Object.keys(RECORDS)) for (const kind of RECORDS[file]) visit(g[file][kind], file);
  for (const s of g.scenes.scenes) add("scenes", s, "title");
  for (const e of g.chronology.events) add("chronology", e, "name");
  for (const [at, records] of said) {
    const [file, key] = at.split(" ");
    if (records.length > REASON_USES) report.fail(`${file}: ${records.length} records share the ${key} ${JSON.stringify(records[0][key].slice(0, 80))} (${records.slice(0, 3).map((r) => r.id || r.label).join(", ")}, …); say what each one is`);
  }
}

function checkOrder(g, report) {
  const volumes = g.manifest.volumes;
  if (volumes.length && volumes.every((v) => v.locator_mode === "unavailable")) report.fail("manifest: no available volume");
  for (const key of ["order", "story_order"]) {
    if (volumes.map((v) => v[key]).sort((a, b) => a - b).some((n, i) => n !== i + 1)) report.fail(`manifest: ${key} of the volumes must count 1 to ${volumes.length}`);
  }
  for (const v of volumes) {
    v.units.reduce((last, u) => {
      if (u.pages && (u.pages[1] < u.pages[0] || u.pages[0] < last)) report.fail(`manifest ${v.work_id}: the pages of ${u.label} are out of order`);
      return u.pages ? u.pages[1] : last;
    }, 0);
  }
  // Scenes count through the telling, so the volumes must follow in the order their scenes do.
  const middle = (v) => { const own = g.scenes.scenes.filter((s) => s.work_id === v.work_id).map((s) => s.order).sort((a, b) => a - b); return own[own.length >> 1]; };
  [...volumes].sort((a, b) => a.order - b.order).filter((v) => middle(v)).reduce((last, v) => {
    if (last && middle(v) < middle(last)) report.fail(`manifest: ${last.work_id} is read before ${v.work_id}, but its scenes are told after`);
    return v;
  }, null);
  for (const key of ["order", "story_order"]) {
    const at = new Map();
    for (const s of g.scenes.scenes) at.set(s[key], [...(at.get(s[key]) || []), s.id]);
    for (const [n, ids] of at) {
      if (ids.length > 2) report.fail(`scenes: ${ids.length} scenes share ${key} ${n}`);
      else if (ids.length > 1) report.warn(`scenes: ${ids.join(" and ")} share ${key} ${n}`);
    }
  }
  for (const e of g.chronology.events) {
    const s = g.byId.scenes.get(e.scene_id);
    if (s && (s.order !== e.reading_order || s.story_order !== e.story_order)) report.fail(`chronology ${e.id}: its order differs from its scene`);
  }
}

/** Records rest on the volume they belong to, and every unit rests under some record. */
function checkEvidence(g, opts, report) {
  const cites = (r, workId, unit) => (r.refs || []).some((id) => {
    const u = g.unitOf.get(id);
    return u?.work_id === workId && (!unit || u.unit === unit);
  });
  for (const s of g.scenes.scenes) {
    if (!cites(s, s.work_id, s.unit)) report.fail(`scenes ${s.id}: refs do not cite its unit ${s.unit} of ${s.work_id}`);
    if (!s.place_ids?.length && !s.no_place && !s.other_places) report.fail(`scenes ${s.id}: names no place and does not say why (no_place)`);
  }
  for (const f of g.chronology.frame_interruptions) if (!cites(f, f.work_id, f.unit)) report.fail(`chronology ${f.id}: refs do not cite its unit ${f.unit} of ${f.work_id}`);
  for (const e of g.chronology.events) for (const id of e.work_ids) if (!cites(e, id)) report.fail(`chronology ${e.id}: belongs to ${id} but cites nothing in it`);
  for (const e of g.entities.entities) for (const s of e.volume_states || []) if (!cites(s, s.work_id)) report.fail(`entities ${e.id}: its state in ${s.work_id} cites nothing in it`);

  const legs = new Map();
  const leg = (a, b) => [a, b].sort().join(" ");
  for (const it of g.itineraries.itineraries) {
    it.visits.forEach((v, i) => {
      if (!cites(v, v.work_id || it.work_id)) report.fail(`itineraries ${it.id}: visit ${v.id} cites nothing in ${v.work_id || it.work_id}`);
      if (v.seq !== i + 1) report.fail(`itineraries ${it.id}: visit ${v.id} has seq ${v.seq} at place ${i + 1}`);
    });
  }
  // A leg is walked when two visits follow each other on one sheet. Before there is a sheet, on one journey.
  // A night in a ship's cabin does not break it: a stop is the place where a way ends, the one around it, or where its scene lies.
  // A sheet that draws only some of the ways has only their ends.
  const endsOf = (ids) => new Set(g.geography.connections.filter((c) => !ids || ids.includes(c.id)).flatMap((c) => [c.from_id, c.to_id]));
  const stop = (v, ends) => {
    const scene = g.byId.scenes.get(v.scene_id);
    for (const id of [v.place_id, scene?.place_id, ...(scene?.place_ids || [])]) for (let p = g.byId.places.get(id); p; p = g.byId.places.get(p.within_id)) if (ends.has(p.id)) return p.id;
    return null;
  };
  const walk = (visits, ends, who) => {
    let from = null, refs = [];
    for (const v of visits) {
      const at = stop(v, ends);
      refs.push(...v.refs); // the chapters of the nights between two stops tell of the way too
      if (!at) continue;
      if (from) legs.set(leg(from, at), [...(legs.get(leg(from, at)) || []), { who, refs }]);
      from = at;
      refs = [...v.refs];
    }
  };
  const { sheetBooks } = require("./kit/source");
  for (const id of Object.keys(g.sheets)) {
    if (!g.sheets[id].scope.theater_ids) continue;
    for (const route of sheetBooks(g, id).flatMap((book) => book.routes)) walk(route.visits, endsOf(g.sheets[id].scope.connection_ids), route.traveler_ids);
  }
  // A way that no sheet draws needs only somebody who takes it.
  const shown = new Set(Object.values(g.sheets).filter((s) => s.scope.theater_ids && (s.recommended_form || "land") === "land").flatMap((s) => s.scope.connection_ids || g.geography.connections.map((c) => c.id)));
  const onSheets = new Map(legs);
  for (const it of g.itineraries.itineraries) walk(it.visits, endsOf(), it.traveler_ids);
  const templates = new Map();
  for (const c of g.geography.connections) {
    // Where a way belongs to some people only, the others say nothing of it.
    const walks = ((opts.facts || !shown.has(c.id) ? legs : onSheets).get(leg(c.from_id, c.to_id)) || []).filter(({ who }) => !c.traveler_ids || !who || who.some((id) => c.traveler_ids.includes(id)));
    const walked = walks.length ? walks.flatMap((w) => w.refs) : null;
    if (!c.note) {
      if (!walked) report.fail(`geography ${c.id}: no journey takes this way, so it needs a note, a locator and refs`);
      continue;
    }
    if (!c.locator || !c.refs) report.fail(`geography ${c.id}: a note needs a locator and refs`);
    else if (walked && !c.refs.some((id) => walked.includes(id))) report.fail(`geography ${c.id}: its refs share no unit with the visits at either end`);
    const names = [c.from_id, c.to_id].map((id) => g.byId.places.get(id)?.name).filter(Boolean);
    if (names.length && names.every((name) => c.note.includes(name))) {
      const pattern = names.reduce((s, name) => s.replace(name, "_"), c.note);
      templates.set(pattern, [...(templates.get(pattern) || []), c.id]);
    }
  }
  for (const [pattern, ids] of templates) if (ids.length > 2) report.fail(`geography: ${ids.length} connections say only ${JSON.stringify(pattern)} (${ids[0]}, …); leave the note out`);

  for (const v of unitCoverage(g)) {
    if (opts.work && !namesVolume(opts.work, v.work_id)) continue;
    const volume = g.byId.volumes.get(v.work_id);
    if (volume.locator_mode === "unavailable") {
      if (v.units.length) report.fail(`manifest ${v.work_id}: an unavailable volume cannot list units`);
      if (opts.work) report.fail(`manifest ${v.work_id}: this volume is unavailable`);
      continue;
    }
    const kinds = new Map(volume.units.map((u) => [u.unit, u.kind]));
    const story = v.units.filter((u) => kinds.get(u.unit) !== "paratext");
    const open = story.filter((u) => !u.cited_in.length);
    report.counts.units += story.length;
    report.counts.units_cited += story.length - open.length;
    if (!story.length || open.length / story.length > 1 - MIN_COVERAGE) {
      report.fail(`manifest ${v.work_id}: records cite ${story.length - open.length} of ${story.length} units (not ${open.slice(0, 6).map((u) => u.label).join(", ")})`);
    }
  }
}

// A volume may be filed elsewhere with the article of its title.
const namesVolume = (name, id) => name === id || name === `the-${id}`;

/** Years an event gives and years its people lived. A clash may be a ghost or a memory, so it only warns. */
function checkLives(g, report) {
  const years = (text) => [...String(text || "").matchAll(/(?<!\d)(1[0-9]{3}|20[0-9]{2})(?!\d)/g)].map((m) => Number(m[1]));
  for (const e of g.chronology.events) {
    const at = years(e.calendar_date);
    if (at.length !== 1) continue;
    for (const p of e.people || []) {
      if (!p.entity_id || !isPresent(p)) continue;
      const who = g.byId.entities.get(p.entity_id);
      const life = /^\s*(?:c\.\s*)?(?:[A-Z][a-z]+\.?\s+)?\d{4}\s*[-–]/.test(who?.dates || "") ? years(who.dates) : [];
      if (life.length === 2 && (at[0] < life[0] || at[0] > life[1])) report.warn(`chronology ${e.id} (${at[0]}): ${who.name} lived ${who.dates}; is the role right?`);
    }
  }
}

// ---- the sheets ------------------------------------------------------------------

// A sheet is read whole. These keys hold what the reader never sees: ids, addresses, files and
// drawing. A key that is not here counts as read, so a new field cannot carry a new fact unseen.
const UNSEEN = new Set((
  "id ids kind entity_id place_ids present_ids roles actor actors event eventId eventIds era eras focusId loopId loopGroups panelId trackId trackIds track lens lenses edgeLens lens_ids hypothesis hypotheses house houses world region region_id members partners children from to parent within causalRoots "
  + "hash geography land passages places file brief companion collection group "
  + "align anchor arrow bend channel color dash direction fill font form hatch layer layout line mark motif onFocus orient path rule shape show side stroke style symbol texture tint weight composition "
  + "stop holds "
  + "archetype certainty chart class clickAction climate defaultMode defaultProjection eraMode mode projection projections segment orderSegment readingSegment status narrativeRole axisId room"
).split(" "));
// Values may be drawing while the keys are names, or the other way round.
const NAMED = new Set(["ids", "told", "settlements", "estimates", "details", "titles"]);
// What a renderer types under these keys is a fact, however short.
const PRINTED = new Set([
  "name", "title", "label", "note", "locator", "text", "epithet", "dates", "date", "sublabel", "shortLabel", "shortName", "axisLabel", "chapter", "sceneLabel",
  "place", "limits", "time", "series", "description", "summary", "subtitle", "basis", "uncertainty", "travel", "calendar", "detail",
  "kicker", "caption", "heading", "break", "aliases", "author",
]);
const flat = (s) => String(s).replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[‐-―−]/g, "-").replace(/\s+/g, " ").trim().toLowerCase();

/**
 * Text a sheet prints must stand in the group's sources: whole, as part of a longer text,
 * or joined from such pieces. Curled quotes, dashes and capitals do not count.
 */
function makeTextFinder(g, docs) {
  const texts = new Set();
  const add = (v) => {
    if (typeof v === "string") texts.add(flat(v));
    else if (v && typeof v === "object") Object.values(v).forEach(add);
  };
  for (const [, doc] of docs) add(doc);
  for (const v of g.manifest.volumes) for (const u of v.units) for (const unit of [u.label, u.title, u.title.split(":")[0]]) texts.add(flat(`${v.title}, ${unit}`));
  const all = [...texts].join("\n");
  // A room may go by some of the words of its name, in their order: "the trail of the army".
  const names = g.geography.places.map((p) => flat(p.name).split(" "));
  const shortened = (said) => said.length > 1 && names.some((name) => { let i = 0; for (const word of name) if (word === said[i]) i++; return i === said.length; });
  return (text) => {
    const wanted = flat(text);
    if (!/\p{L}/u.test(wanted) || texts.has(wanted) || all.includes(wanted) || shortened(wanted.split(" "))) return true;
    const parts = flat(text.replace(/\n/g, "; ")).split(/; | · |(?<=[.!?:]) /).filter(Boolean);
    return parts.length > 1 && parts.every((part) => all.includes(part));
  };
}

const jsonFiles = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true, withFileTypes: true }) : [])
  .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
  .map((entry) => path.join(entry.parentPath, entry.name)).sort();

function checkSheets(g, stands, opts, report) {
  const placeNames = new Set(g.geography.places.flatMap((p) => [p.name, ...(p.aliases || [])]).map(flat));
  for (const id of Object.keys(g.sheets)) {
    const dir = path.join(opts.dataDir, id);
    if (!fs.existsSync(path.join(dir, "map.json"))) { report.fail(`data/${id}: the sheet is missing`); continue; }
    const map = JSON.parse(fs.readFileSync(path.join(dir, "map.json"), "utf8"));
    if (map.id !== id) report.fail(`data/${id}/map.json: calls itself ${map.id}`);
    const sheetMeta = g.sheets[id];
    if (sheetMeta.tier === "speculative") {
      report.fail(`sheets/${id}.json: tier "speculative" is disallowed; speculative visuals are not admitted`);
    }
    if ((sheetMeta.scope?.epistemic_thread_ids?.length || 0) > 0 || (sheetMeta.scope?.hypothesis_ids?.length || 0) > 0) {
      report.fail(`sheets/${id}.json: admitted visual sheets may not scope epistemic_thread_ids or hypothesis_ids; keep them strictly archival in structures.json`);
    }
    if ((sheetMeta.presets || []).some((p) => p.hypothesis_id)) {
      report.fail(`sheets/${id}.json: admitted visual sheet presets may not reference hypothesis_id; keep speculative hypotheses archival in structures.json`);
    }
    report.counts.sheets++;
    const captions = Object.values(g.sheets[id].wording?.captions || {}).map(flat);
    const things = new Set([...placeNames, ...captions]);
    // What stands on a map of a country is a place. A ship cut open, a board or a chart also prints short names, questions and its own title.
    const drawsLand = (g.sheets[id].recommended_form || "land") === "land";
    // A key may count what it names: "Bax, 29" beside the twenty-nine letters that he wrote.
    const said = (name) => KIT_SAYS.test(name) || (!drawsLand && (stands(name) || stands(name.replace(/, \d{1,3}$/, ""))));
    // Its title box is no place, and a painted figure may have its name beside it.
    const own = g.sheets[id], printed = [own.name, own.subtitle, `${own.title}, by ${own.author}`, ...Object.values(own.wording?.volumes || {}).flat().filter(stands)].filter(Boolean).map(flat);
    const areas = new Set([...things, ...printed, ...["regions", "theaters", "named_features", "named_roads"].flatMap((kind) => (g.geography[kind] || []).map((r) => flat(r.name)))]);
    for (const file of jsonFiles(dir)) {
      const label = `data/${id}/${path.relative(dir, file)}`;
      const visit = (v, key, at) => {
        if (typeof v === "string") {
          // Measured paths and pens are checked by the geometry reader. A
          // text row still prints ordinary words, except for measured figures.
          if (/^\$\.engraving\[\d+\]\./.test(at)) {
            if (["d", "role", "material", "place"].includes(key)) return;
            if (key === "text" && /^[-+−≈]?\d[\d., ′″'’½¼¾–-]*(?:ft|in|mi|m|km|°)?$/.test(v)) return;
          }
          if (/^\$\.overlays\[\d+\]\.(track_ids|edge_ids)\[/.test(at) || /^\$\.sets\[\d+\]\.layer_ids\[/.test(at)) return;
          // The books list of map.json holds file names.
          if (UNSEEN.has(key) || (key === "books" && /^[\w./-]+\.json$/.test(v))) return;
          report.counts.texts++;
          if (!stands(v)) report.fail(`${label}: ${at} prints ${JSON.stringify(v.slice(0, 90))}, which is not in sources${PRINTED.has(key) ? "" : ` (if no reader sees ${key}, name it in UNSEEN)`}`);
        } else if (Array.isArray(v)) v.forEach((one, i) => visit(one, key, `${at}[${i}]`));
        else if (v && typeof v === "object") {
          for (const [k, one] of Object.entries(v)) {
            // The length of the scale bar comes from the projection.
            if (k === "scale") continue;
            // A detail may be a thing rather than a place, and a title a stretch of country, if sources name it.
            const allowed = { settlements: placeNames, estimates: placeNames, details: things, titles: areas }[k];
            if (allowed) {
              for (const name of Object.keys(one)) if (!allowed.has(flat(name)) && !said(name)) report.fail(`${label}: draws ${JSON.stringify(name)}, which is no ${k === "titles" ? "place or region" : "place"} in sources`);
            }
            // Below a name stands how it is drawn.
            if (NAMED.has(k)) { for (const spec of Object.values(one)) if (spec && typeof spec === "object" && !Array.isArray(spec)) visit(spec, k, `${at}.${k}`); } else visit(one, k, `${at}.${k}`);
          }
        }
      };
      visit(JSON.parse(fs.readFileSync(file, "utf8")), "", "$");
    }
  }
}

/** Links between sheets lead to a sheet, and to a record where this group owns it. */
function checkLinks(g, docs, opts, report) {
  const kinds = { event: "events", item: "items" };
  const visit = (node, label) => {
    if (Array.isArray(node)) return node.forEach((one) => visit(one, one?.id ? `${label.split(" ")[0]} ${one.id}` : label));
    if (!node || typeof node !== "object") return;
    if (typeof node.hash === "string") {
      report.counts.links++;
      const [, sheet, query = ""] = /^#([a-z0-9-]+)[^?]*(?:\?(.*))?$/.exec(node.hash) || [];
      if (!g.sheets[sheet] && !fs.existsSync(path.join(opts.dataDir, sheet || " ", "map.json"))) report.fail(`${label}: link ${node.hash} leads to no sheet`);
      else if (g.sheets[sheet]) {
        for (const [key, id] of new URLSearchParams(query)) {
          if (kinds[key] && !g.byId[kinds[key]].has(id) && !(key === "item" && g.byId.systems_and_motifs.has(id))) report.fail(`${label}: link ${node.hash} leads to no ${key}`);
        }
      }
    }
    for (const value of Object.values(node)) visit(value, label);
  };
  for (const [name, doc] of docs) visit(doc, name);
}

/**
 * The strings of a program: "…", '…' and `…`, each with the property key before it and the
 * calls around it. A template is cut at its ${…}, and what stands inside those is read as code.
 */
function literals(code) {
  const out = [], calls = [], inside = [];
  let plain = "";
  const quoted = (i, quote) => {
    let text = "", j = i + 1, cut = false;
    const key = /\b(\w+)\s*:\s*$/.exec(plain.slice(-90))?.[1], call = [...calls], within = [...inside];
    const add = () => { out.push({ text, key, calls: call, cut, within }); text = ""; };
    for (; j < code.length && code[j] !== quote; j++) {
      if (code[j] === "\\") {
        const [whole, hex] = /^\\(?:u\{?((?<=\{)[\da-fA-F]{1,6}|[\da-fA-F]{4})\}?|x[\da-fA-F]{2}|[\s\S])/.exec(code.slice(j, j + 12));
        text += hex ? String.fromCodePoint(parseInt(hex, 16)) : whole[1] === "n" ? "\n" : whole.slice(1);
        j += whole.length - 1;
      } else if (quote === "`" && code.startsWith("${", j)) {
        cut = true;
        add();
        j = scan(j + 2, "}");
      } else text += code[j];
    }
    add();
    plain += '""';
    return j;
  };
  // Reads code up to an end bracket and returns its place.
  const scan = (i, end) => {
    for (let depth = 0; i < code.length; i++) {
      const c = code[i];
      if (c === end && !depth) return i;
      if (code.startsWith("//", i)) { while (i + 1 < code.length && code[i + 1] !== "\n") i++; }
      else if (code.startsWith("/*", i)) i = Math.max(i, code.indexOf("*/", i + 2) + 1);
      else if (c === '"' || c === "'" || c === "`") i = quoted(i, c);
      // A slash after an operator opens a pattern, which may hold quotes.
      else if (c === "/" && /(?:^|[(,=:[!&|?{};\n+]|=>|\breturn)\s*$/.test(plain.slice(-12))) {
        for (let set = false, j = i + 1; j < code.length && code[j] !== "\n"; j++) {
          if (code[j] === "\\") j++;
          else if (code[j] === "[") set = true;
          else if (code[j] === "]") set = false;
          else if (code[j] === "/" && !set) { i = j; break; }
        }
        plain += "/ /";
      } else {
        if (c === "{") inside.push(/(\w+)\s*:\s*$/.exec(plain.slice(-60))?.[1]);
        if (c === "}") inside.pop();
        if (end && c === "{") depth++;
        if (end && c === "}") depth--;
        if (c === "(") calls.push(/[\w$.]*$/.exec(plain.slice(-60))[0]);
        if (c === ")") calls.pop();
        plain += c;
      }
    }
    return i;
  };
  scan(0, "");
  return out;
}

// What a renderer says to its author when a drawing goes wrong.
const COMPLAINT = /(^|\.)(fail|expect|warn)$|Error$|^(must|assert|console\.)|(issues|problems|errors|faults)\.push$/i;
const wordsIn = (text) => (text.match(/\p{L}{2,}/gu) || []).length;

// The scale bar, and the line that the kit prints under a plan nobody could measure.
const KIT_SAYS = /^(\d[\d,]* (nautical miles|miles|leagues|kilometers|km|feet|paces)|Positions are estimated)$/;

/** Renderers place and draw. Names and notes typed into one have no source. */
function checkRenderers(g, stands, opts, report) {
  const dir = path.join(opts.generatorsDir, g.group);
  const files = [path.join(opts.generatorsDir, `${g.group}.js`), ...(fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".js")).map((f) => path.join(dir, f)) : [])].filter((f) => fs.existsSync(f));
  if (!files.length) return report.fail(`generators/${g.group}: there is no generator`);
  const code = new Map(files.map((file) => [file, literals(fs.readFileSync(file, "utf8"))]));
  const loads = (file) => code.get(file).filter((one) => one.calls.at(-1) === "require").map((one) => one.text);
  const near = (file) => loads(file).filter((to) => to.startsWith(".")).flatMap((to) => [to, `${to}.js`].map((name) => path.resolve(path.dirname(file), name))).filter((one) => code.has(one));
  const reaches = (file, seen = new Set()) => {
    if (seen.has(file)) return false;
    seen.add(file);
    return loads(file).some((to) => /(^|\/)kit\/source(\.js)?$/.test(to)) || near(file).some((one) => reaches(one, seen));
  };
  // A file that only draws shapes gets its facts from the renderer that loads it.
  const drawn = (file, seen = new Set()) => !seen.has(file) && Boolean(seen.add(file)) && [...code.keys()].some((by) => near(by).includes(file) && (reaches(by) || drawn(by, seen)));
  for (const [file, strings] of code) {
    const label = `generators/${path.relative(opts.generatorsDir, file)}`;
    report.counts.renderers++;
    if (!reaches(file) && !drawn(file)) report.fail(`${label}: never loads sources`);
    for (const to of loads(file)) if (/(^|\/)data\//.test(to)) report.fail(`${label}: reads ${to}, a finished sheet; facts come from sources`);
    const missing = new Set();
    for (const { text, key, calls, cut, within } of strings) {
      // Why a place is left out is a note between makers. No reader sees it.
      if (within.includes("omit")) continue;
      if (calls.some((name) => COMPLAINT.test(name))) continue;
      // Part of a template under a printed key counts from two words on; one word may be an address.
      if (PRINTED.has(key) && (!cut || wordsIn(text) > 1) && !stands(text)) missing.add(text);
      // Pairs such as "Saltus -> House Absolute" are keys of layout tables.
      if (wordsIn(text) >= 5 && / /.test(text.trim()) && !text.split(/\|\|?| -> /).every(stands)) missing.add(text);
    }
    for (const said of missing) report.fail(`${label}: types ${JSON.stringify(said.slice(0, 90))}, which is not in sources`);
  }
}

/**
 * A module that closes the finished sheets of this group to the generator. One that copies
 * from its own last output would always seem right, and would keep a fact sources have lost.
 */
function withoutData(g, opts) {
  const closed = [opts.dataDir, path.join(REPO_ROOT, "data")].flatMap((dir) => Object.keys(g.sheets).map((id) => path.join(dir, id) + path.sep));
  const trap = `
    import fs from "node:fs"; import path from "node:path"; import Module from "node:module";
    const closed = ${JSON.stringify(closed)};
    const guard = (file) => { if (typeof file === "string" && closed.some((dir) => path.resolve(file).startsWith(dir))) throw new Error("Error: the generator reads " + path.relative(${JSON.stringify(REPO_ROOT)}, path.resolve(file)) + ", a finished sheet; facts come from sources"); };
    const wrap = (owner, name, reads = () => true) => { const real = owner[name]; owner[name] = function (file, ...rest) { if (reads(...rest)) guard(file); return real.call(this, file, ...rest); }; };
    for (const name of ["readFileSync", "readFile", "createReadStream", "copyFileSync", "copyFile", "cpSync"]) wrap(fs, name);
    for (const name of ["openSync", "open"]) wrap(fs, name, (flags) => !flags || typeof flags === "function" || String(flags).startsWith("r"));
    wrap(fs.promises, "readFile"); wrap(fs.promises, "copyFile");
    const find = Module._resolveFilename; Module._resolveFilename = function (...args) { const file = find.apply(this, args); guard(file); return file; };`;
  return `data:text/javascript,${encodeURIComponent(trap)}`;
}

/** Run the generator again: data/ must be exactly what sources and renderers make today. */
function checkGenerated(g, opts, report) {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "sources-"));
  try {
    execFileSync(process.execPath, ["--import", withoutData(g, opts), path.join(opts.generatorsDir, `${g.group}.js`), "--out", out], { env: { ...process.env, MYTHOGRAPH_SOURCES: opts.sourcesDir }, stdio: ["ignore", "ignore", "pipe"] });
    for (const id of Object.keys(g.sheets)) {
      const list = (dir) => jsonFiles(dir).map((file) => path.relative(dir, file));
      const made = path.join(out, id), kept = path.join(opts.dataDir, id);
      for (const file of new Set([...list(made), ...list(kept)])) {
        report.counts.files_regenerated++;
        const [a, b] = [made, kept].map((dir) => { try { return fs.readFileSync(path.join(dir, file)); } catch { return null; } });
        if (!a) report.fail(`data/${id}/${file}: the generator does not write it`);
        else if (!b) report.fail(`data/${id}/${file}: missing; run node tools/generators/${g.group}.js`);
        else if (!a.equals(b)) report.fail(`data/${id}/${file}: differs from what the generator writes today`);
      }
    }
  } catch (err) {
    report.fail(`generators/${g.group}: ${["^\\w*Error\\b", "[Ee]rror"].map((what) => String(err.stderr || err.message).split("\n").find((line) => new RegExp(what).test(line))).find(Boolean) || err.message}`);
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
}

// ---- one group --------------------------------------------------------------------

function isValidCitation(value) {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    validateSources([value], "sources");
  } catch {
    return false;
  }
  return /^https?:\/\//.test(value) || (value.trim().length >= 12 && /\S.*[,·]\s*\S/u.test(value));
}

function checkText(name, doc, report) {
  for (const problem of findVisualViolations(doc, name)) report.fail(problem);
  const visit = (node, at) => {
    if (typeof node === "string") {
      for (const [pattern, what] of LEAKS) if (pattern.test(node)) report.fail(`${name}: ${at} holds ${what}`);
    } else if (node && typeof node === "object") for (const [key, value] of Object.entries(node)) visit(value, `${at}.${key}`);
  };
  visit(doc, "$");
}

function validateSeparatedGroup(group, entry, opts) {
  const errors = [], warnings = [], notes = [];
  const counts = { files: 0, records: 0, references: 0, locators: 0, links: 0, units: 0, units_cited: 0, sheets: 0, texts: 0, renderers: 0, files_regenerated: 0 };
  const report = { fail: (m) => errors.push(`${group}: ${m}`), warn: (m) => warnings.push(`${group}: ${m}`), note: (m) => notes.push(m), counts };
  const result = { group, status: "separated", errors, warnings, notes, counts };

  const dir = path.join(opts.sourcesDir, group);
  if (!fs.existsSync(dir)) { report.fail(`sources/${group} does not exist`); return result; }
  for (const file of DOMAIN_FILES) if (!fs.existsSync(path.join(dir, file))) report.fail(`${file} is missing`);

  const validate = loadSchemas(opts.schemaDir);
  const docs = [];
  for (const file of jsonFiles(dir)) {
    const name = path.relative(dir, file).replace(/\.json$/, "");
    let doc;
    try { doc = JSON.parse(fs.readFileSync(file, "utf8")); } catch (err) { report.fail(`${name}.json: ${err.message}`); continue; }
    counts.files++;
    checkText(name, doc, report);
    // fitness.json answers to tools/check-fitness.js.
    if (name === "fitness") continue;
    docs.push([name, doc]);
    const schema = name.startsWith("sheets/") ? "sheet" : name;
    if (!fs.existsSync(path.join(opts.schemaDir, `${schema}.schema.json`))) report.fail(`${name}.json: no schema describes this file`);
    else for (const problem of validate(schema, doc)) report.fail(`${name}: ${problem}`);
  }
  // The later checks read records by their fields, so they need a sound shape.
  if (errors.length) return result;

  let g;
  try { g = loadSourceGroup(group, opts); } catch (err) { report.fail(err.message); return result; }
  counts.records = Object.entries(RECORDS).flatMap(([file, kinds]) => kinds.map((kind) => g[file][kind]?.length || 0)).reduce((a, b) => a + b, 0);

  if (g.manifest.group !== group) report.fail(`manifest: group is ${g.manifest.group}`);
  const listed = g.manifest.sheets.map(sheetIdOf);
  for (const id of entry.sheets || []) if (!listed.includes(id)) report.fail(`manifest: lacks the sheet ${id} of registry.json`);
  for (const id of listed) if (!(entry.sheets || []).includes(id)) report.fail(`registry.json: lacks the sheet ${id}`);
  const kept = docs.map(([name]) => name).filter((name) => name.startsWith("sheets/"));
  for (const name of kept) if (!listed.includes(name.slice(7))) report.fail(`${name}.json: the manifest does not list it`);
  for (const [id, text] of Object.entries(g.citations.sources)) if (!isValidCitation(text)) report.fail(`citations: ${id} is not a full citation`);

  if (opts.work && !g.manifest.volumes.some((v) => namesVolume(opts.work, v.work_id))) report.fail(`manifest: has no volume ${opts.work}`);
  const except = makeExceptions(report);
  checkReferences(g, docs, report);
  checkIdentity(g, report);
  // These follow ids from record to record, so every id must lead somewhere.
  const sound = !errors.length;
  if (sound) {
    checkBearings(g, report);
    checkJourneys(g, report, except);
    checkFamily(g, except);
    checkStage(g, docs, report, except);
    checkCustody(g, except);
    checkTime(g, except);
    checkWords(g, report);
  }
  checkLocators(g, report, except);
  if (!sound) return result; // the rest follows ids too, and would stop at the first that leads nowhere
  checkTold(g, report, except);
  except.close(g);
  checkOrder(g, report);
  checkEvidence(g, opts, report);
  checkLives(g, report);
  if (!opts.facts) {
    checkLinks(g, docs, opts, report);
    const stands = makeTextFinder(g, docs);
    checkSheets(g, stands, opts, report);
    checkRenderers(g, stands, opts, report);
    if (opts.generate) checkGenerated(g, opts, report);
  }

  // A check that looked at nothing has not passed.
  const later = new Set(["links", ...(opts.facts ? ["sheets", "texts", "renderers"] : []), ...(opts.facts || !opts.generate ? ["files_regenerated"] : [])]);
  for (const [what, n] of Object.entries(counts)) {
    if (!n && !later.has(what)) report.fail(`nothing was checked: ${what.replace(/_/g, " ")} is 0`);
  }
  return result;
}

function checkSources(options = {}) {
  const opts = {
    sourcesDir: path.resolve(options.sourcesDir || SOURCES_DIR),
    dataDir: path.resolve(options.dataDir || path.join(REPO_ROOT, "data")),
    generatorsDir: path.resolve(options.generatorsDir || path.join(REPO_ROOT, "tools/generators")),
    schemaDir: path.resolve(options.schemaDir || path.join(SOURCES_DIR, "schema")),
    generate: options.generate !== false,
    facts: Boolean(options.facts),
    work: options.work,
  };
  const registry = loadRegistry(opts);
  const errors = [], results = [];
  if (options.group && !registry.groups[options.group]) errors.push(`registry.json has no group ${options.group}`);
  for (const [group, entry] of Object.entries(registry.groups)) {
    if (options.group && options.group !== group) continue;
    if (entry.status === "pending" && !options.group) continue;
    if (!["pending", "separated"].includes(entry.status)) errors.push(`registry.json: ${group} has the status ${entry.status}`);
    results.push(validateSeparatedGroup(group, entry, opts));
  }
  if (!options.group) {
    for (const name of fs.readdirSync(opts.sourcesDir, { withFileTypes: true })) {
      if (name.isDirectory() && name.name !== "schema" && !registry.groups[name.name]) errors.push(`sources/${name.name} is not in registry.json`);
    }
  }
  if (!results.length) errors.push("no group was checked");
  errors.push(...results.flatMap((r) => r.errors));
  const warnings = results.flatMap((r) => r.warnings);
  return { ok: !errors.length && !(options.strict && warnings.length), results, errors, warnings };
}

/** docs/sources.md with its record list made again from the schemas. */
function documentRecords(text, schemaDir = path.join(SOURCES_DIR, "schema")) {
  const names = [...DOMAIN_FILES.map((file) => file.slice(0, -5)), "research", "sheet"];
  return text.replace(/(<!-- records -->\n)[\s\S]*(<!-- \/records -->)/, (_, open, close) => `${open}\`\`\`text\n${outline(schemaDir, names)}\n\`\`\`\n${close}`);
}

function main() {
  const { values } = parseArgs({
    allowNegative: true,
    options: {
      group: { type: "string" },
      "sources-dir": { type: "string" },
      "data-dir": { type: "string" },
      "generators-dir": { type: "string" },
      generate: { type: "boolean", default: true },
      facts: { type: "boolean", default: false },
      work: { type: "string" },
      strict: { type: "boolean", default: false },
      json: { type: "boolean", default: false },
      "write-docs": { type: "boolean", default: false },
    },
  });
  if (values["write-docs"]) {
    const file = path.join(REPO_ROOT, "docs/sources.md");
    fs.writeFileSync(file, documentRecords(fs.readFileSync(file, "utf8")));
    return;
  }
  const report = checkSources({
    group: values.group,
    sourcesDir: values["sources-dir"],
    dataDir: values["data-dir"],
    generatorsDir: values["generators-dir"],
    generate: values.generate,
    facts: values.facts,
    work: values.work,
    strict: values.strict,
  });
  if (values.json) console.log(JSON.stringify(report, null, 2));
  else {
    for (const r of report.results) {
      const c = r.counts;
      console.log(`${r.errors.length ? "FAIL" : "ok  "} ${r.group}: ${c.records} records, ${c.references} references, ${c.locators} locators, ${c.units_cited}/${c.units} units cited, ${c.links} links, ${c.texts} texts on ${c.sheets} sheets, ${c.renderers} renderers, ${c.files_regenerated} files regenerated`);
      for (const line of r.notes) console.log(`     ${line}`);
    }
    for (const line of report.warnings) console.log(`warn ${line}`);
    for (const line of report.errors) console.error(`FAIL ${line}`);
    console.log(`check-sources: ${report.results.length} groups, ${report.errors.length} errors, ${report.warnings.length} warnings`);
  }
  process.exitCode = report.ok ? 0 : 1;
}

if (require.main === module) main();

module.exports = { checkSources, validateSeparatedGroup, isValidCitation, literals, makeLocatorReader, documentRecords };
