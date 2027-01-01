"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const vm = require("node:vm");
const { spawnSync } = require("node:child_process");

const S = require("../tools/kit/source");
const { exportBundle } = require("../tools/export-research");
const { geometry } = require("../engine/geography");
const { compile } = require("../tools/data");
const { checkSources } = require("../tools/check-sources");

const ROOT = path.resolve(__dirname, "..");

const POINTS_TO = {
  refs: "citations", cite_id: "citations",
  work_id: "volumes", work_ids: "volumes", arc_id: "arcs",
  theater_id: "theaters", theater_ids: "theaters", also_theater_ids: "theaters", layer_id: "layers",
  place_id: "places", place_ids: "places", within_id: "places",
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
  hide_hypothesis_id: "hypotheses", highlight_hypothesis_id: "hypotheses",
  custody_chain_ids: "custody_chains", thread_ids: "epistemic_threads", epistemic_thread_ids: "epistemic_threads",
  "manifest.volumes.work_id": null, "manifest.sheets.sheet_id": null,
  "entities.relationships.from_id": "entities", "entities.relationships.to_id": "entities",
  "entities.entities.era_id": "reading_eras", "entities.entities.forms.era_id": "reading_eras", "entities.houses.era_id": "reading_eras",
  "entities.shared_names.ids": "entities", "geography.shared_names.ids": "places",
  "geography.connections.from_id": "places", "geography.connections.to_id": "places",
  "chronology.links.from_id": "events", "chronology.links.to_id": "events",
  "structures.links.from_id": "items systems_and_motifs", "structures.links.to_id": "items systems_and_motifs",
  "structures.custody_chains.transitions.from.id": "entities", "structures.custody_chains.transitions.to.id": "entities",
};
const INDEX_NAMES = { "entities.eras": "reading_eras", "chronology.links": "event_links", "structures.links": "item_links" };

function auditSlice(sliced, canonicalOnly) {
  const one = (list, key = "id") => new Map((list || []).map(r => [r[key], r]));
  const targets = {
    volumes: one(sliced.manifest.volumes, "work_id"),
    arcs: one(sliced.manifest.arcs),
    citations: new Map(Object.entries(sliced.citations.sources || {})),
    layers: one((sliced.geography.theaters || []).flatMap(t => t.elevation_layers || [])),
    loops: one(sliced.chronology.loops?.loops),
  };
  const byIdMismatches = [];
  for (const [file, kinds] of Object.entries(S.RECORDS)) {
    for (const kind of kinds) {
      const idxName = INDEX_NAMES[`${file}.${kind}`] || kind;
      const arr = sliced[file]?.[kind] || [];
      targets[idxName] = one(arr);
      if (sliced.byId[idxName].size !== arr.length) {
        byIdMismatches.push(`byId.${idxName} (${sliced.byId[idxName].size}) !== ${file}.${kind} (${arr.length})`);
      }
    }
  }
  if (sliced.byId.volumes.size !== sliced.manifest.volumes.length) {
    byIdMismatches.push(`byId.volumes (${sliced.byId.volumes.size}) !== manifest.volumes (${sliced.manifest.volumes.length})`);
  }
  const expectedUnits = sliced.manifest.volumes.reduce((n, v) => n + (v.units || []).length, 0);
  if (sliced.unitOf.size !== expectedUnits) {
    byIdMismatches.push(`unitOf (${sliced.unitOf.size}) !== units (${expectedUnits})`);
  }

  const broken = [];
  const leaks = [];
  const visit = (node, at) => {
    if (Array.isArray(node)) { node.forEach(x => visit(x, at)); return; }
    if (!node || typeof node !== "object") return;
    if (canonicalOnly) {
      if (node.certainty && node.certainty !== "canonical") leaks.push(`${at} certainty=${node.certainty}`);
      for (const specKey of ["only_hypothesis_id", "hide_hypothesis_id", "highlight_hypothesis_id", "hypothesis_ids", "thread_ids"]) {
        if (node[specKey] !== undefined) leaks.push(`${at}.${specKey}`);
      }
    }
    for (const [key, val] of Object.entries(node)) {
      if (key === "ext" || key === "allow" || key === "wording" || key === "told") continue;
      const here = `${at}.${key}`;
      const rule = here in POINTS_TO ? POINTS_TO[here] : POINTS_TO[key];
      if (rule && (typeof val === "string" || (Array.isArray(val) && val.every(v => typeof v === "string")))) {
        for (const id of [val].flat()) {
          if (!rule.split(" ").some(k => targets[k]?.has(id))) {
            broken.push(`${here} -> ${id} (want ${rule})`);
          }
        }
      }
      visit(val, here);
    }
  };
  for (const file of ["manifest", ...Object.keys(S.RECORDS)]) visit(sliced[file], file);
  return { broken, leaks, byIdMismatches };
}

test("sliceSource produces 0 broken refs, 0 nested non-canonical leaks, and exact rebuilt maps across all 9 groups and all single volumes", () => {
  const reg = S.loadRegistry();
  const groups = Object.keys(reg.groups);
  assert.ok(groups.length >= 9, `expected >= 9 groups in registry, got ${groups.length}`);

  let slicesChecked = 0;
  let volumesChecked = 0;
  for (const group of groups) {
    const g = S.loadSourceGroup(group);
    for (const canonicalOnly of [false, true]) {
      const s = S.sliceSource(g, { canonicalOnly });
      const res = auditSlice(s, canonicalOnly);
      slicesChecked++;
      assert.deepEqual(res.byIdMismatches, [], `${group} whole canon=${canonicalOnly} byId mismatch`);
      assert.deepEqual(res.broken, [], `${group} whole canon=${canonicalOnly} broken refs`);
      assert.deepEqual(res.leaks, [], `${group} whole canon=${canonicalOnly} non-canonical leaks`);
      if (canonicalOnly) {
        assert.equal((s.structures.epistemic_threads || []).length, 0, `${group} canon strips epistemic_threads`);
        assert.equal((s.structures.hypotheses || []).length, 0, `${group} canon strips hypotheses`);
      }
    }
    for (const vol of g.manifest.volumes) {
      volumesChecked++;
      for (const canonicalOnly of [false, true]) {
        const s = S.sliceSource(g, { work_ids: [vol.work_id], canonicalOnly });
        const res = auditSlice(s, canonicalOnly);
        slicesChecked++;
        assert.deepEqual(res.byIdMismatches, [], `${group}/${vol.work_id} canon=${canonicalOnly} byId mismatch`);
        assert.deepEqual(res.broken, [], `${group}/${vol.work_id} canon=${canonicalOnly} broken refs`);
        assert.deepEqual(res.leaks, [], `${group}/${vol.work_id} canon=${canonicalOnly} non-canonical leaks`);
      }
    }
  }
  assert.ok(volumesChecked >= 55, `checked ${volumesChecked} volumes across ${slicesChecked} slices`);

  // Verify citation pruning on a 1-volume Malazan slice (must not dump all 782 citations)
  const malazan = S.loadSourceGroup("malazan");
  const fullCiteCount = Object.keys(malazan.citations.sources || {}).length;
  const gotmCanon = S.sliceSource(malazan, { work_ids: ["gardens-of-the-moon"], canonicalOnly: true });
  const gotmCiteCount = Object.keys(gotmCanon.citations.sources || {}).length;
  assert.ok(gotmCiteCount > 0 && gotmCiteCount < fullCiteCount / 2,
    `1-volume Malazan slice should prune citations (${gotmCiteCount} vs ${fullCiteCount} full)`);
});

test("export-research.js preserves all records/nested claims in full mode and keeps canonical mode clean and work-filtered", () => {
  const reg = S.loadRegistry();
  for (const group of Object.keys(reg.groups)) {
    const g = S.loadSourceGroup(group);
    const fullSlice = S.sliceSource(g, { canonicalOnly: false });
    const bFull = exportBundle(group, { mode: "full" });
    const bCanon = exportBundle(group, { mode: "canonical" });
    const ar = bFull.archival_research;
    const cf = bFull.canonical_facts;

    assert.equal(bCanon.archival_research, undefined, `${group} canonical mode omits archival_research`);
    assert.ok(ar && ar.visual_admitted === false, `${group} full mode marks archival_research non-visual`);

    // Every single collection in full slice must be 100% preserved across canonical_facts + archival_research
    const checkUnion = (label, fullArr, cfArr, arArr) => {
      const seen = new Set([...(cfArr || []).map(r => r.id), ...(arArr || []).map(r => r.id)]);
      const missing = (fullArr || []).filter(r => !seen.has(r.id));
      assert.equal(missing.length, 0, `${group}.${label} dropped ${missing.length} records (e.g. ${missing[0]?.id})`);
    };
    checkUnion("entities", fullSlice.entities.entities, cf.entities.entities, ar.non_canonical_entities);
    checkUnion("relationships", fullSlice.entities.relationships, cf.entities.relationships, ar.non_canonical_relationships);
    checkUnion("unions", fullSlice.entities.unions, cf.entities.unions, ar.non_canonical_unions);
    checkUnion("places", fullSlice.geography.places, cf.geography.places, ar.non_canonical_places);
    checkUnion("connections", fullSlice.geography.connections, cf.geography.connections, ar.non_canonical_connections);
    checkUnion("scenes", fullSlice.scenes.scenes, cf.scenes, ar.non_canonical_scenes);
    checkUnion("itineraries", fullSlice.itineraries.itineraries, cf.itineraries, ar.non_canonical_itineraries);
    checkUnion("spans", fullSlice.chronology.spans, cf.chronology.spans, ar.non_canonical_spans);
    checkUnion("events", fullSlice.chronology.events, cf.chronology.events, ar.non_canonical_events);
    checkUnion("event_links", fullSlice.chronology.links, cf.chronology.links, ar.non_canonical_event_links);
    checkUnion("calendar_seams", fullSlice.chronology.calendar_seams, cf.chronology.calendar_seams, ar.non_canonical_calendar_seams);
    checkUnion("frame_interruptions", fullSlice.chronology.frame_interruptions, cf.chronology.frame_interruptions, ar.non_canonical_frame_interruptions);
    checkUnion("custody_chains", fullSlice.structures.custody_chains, cf.structures.custody_chains, ar.non_canonical_custody_chains);
    checkUnion("systems_and_motifs", fullSlice.structures.systems_and_motifs, cf.structures.systems_and_motifs, ar.non_canonical_systems_and_motifs);
    checkUnion("items", fullSlice.structures.items, cf.structures.items, ar.non_canonical_items);
    checkUnion("item_links", fullSlice.structures.links, cf.structures.links, ar.non_canonical_item_links);
    checkUnion("lenses", fullSlice.structures.lenses, cf.structures.lenses, []);

    // Nested itinerary visits & custody transitions are never silently lost
    const fullVisits = (fullSlice.itineraries.itineraries || []).reduce((n, i) => n + i.visits.length, 0);
    const expVisits = cf.itineraries.reduce((n, i) => n + i.visits.length, 0) +
      ar.non_canonical_itineraries.reduce((n, i) => n + i.visits.length, 0) +
      ar.non_canonical_visits.length;
    assert.ok(expVisits >= fullVisits, `${group} visits dropped (${expVisits} < ${fullVisits})`);

    const fullTrans = (fullSlice.structures.custody_chains || []).reduce((n, c) => n + c.transitions.length, 0);
    const expTrans = cf.structures.custody_chains.reduce((n, c) => n + c.transitions.length, 0) +
      ar.non_canonical_custody_chains.reduce((n, c) => n + c.transitions.length, 0) +
      ar.non_canonical_custody_transitions.length;
    assert.ok(expTrans >= fullTrans, `${group} custody transitions dropped (${expTrans} < ${fullTrans})`);
  }

  // Work-scoped export filters sheets by workIds overlap and prunes citations
  const scFull = exportBundle("solar-cycle", { mode: "canonical" });
  const scShadow = exportBundle("solar-cycle", { mode: "canonical", workIds: ["shadow-of-the-torturer"] });
  const shadowSheets = new Set(scShadow.sheets.map(s => s.sheet_id));
  assert.ok(shadowSheets.has("solar-nessus") || shadowSheets.has("urth") || shadowSheets.has("solar-cycle-timeline"),
    "shadow-of-the-torturer export keeps overlapping sheets");
  assert.ok(!shadowSheets.has("solar-viron"), "shadow-of-the-torturer export excludes Long Sun-only solar-viron");
  assert.ok(!shadowSheets.has("solar-blue-green"), "shadow-of-the-torturer export excludes Short Sun-only solar-blue-green");
  assert.ok(Object.keys(scShadow.citations).length < Object.keys(scFull.citations).length,
    "work-scoped export prunes citations");
});

test("tagSheet emits canonical present_ids and engine/geography validates present_ids, overlays.defaultOn=false, and non-empty overlays", () => {
  const g = S.loadSourceGroup("solar-cycle");
  const geo = JSON.parse(fs.readFileSync(path.join(ROOT, "data/solar-cycle-timeline/geography.json"), "utf8"));
  const places = JSON.parse(fs.readFileSync(path.join(ROOT, "data/solar-cycle-timeline/places.json"), "utf8"));
  const tagged = { geography: structuredClone(geo), places: structuredClone(places), books: [] };
  S.tagSheet(g, "solar-cycle-timeline", tagged);
  const withPresent = tagged.geography.events.filter(e => Array.isArray(e.present_ids) && e.present_ids.length > 0);
  assert.ok(withPresent.length > 100, `expected >100 events with present_ids, got ${withPresent.length}`);
  // Visual actors roster stays unchanged
  assert.deepEqual(
    tagged.geography.events.map(e => e.actors || []),
    geo.events.map(e => e.actors || []),
    "tagSheet must keep visual actors untouched",
  );
  // Every emitted present_id must be a canonical entity in sources/solar-cycle
  for (const ev of withPresent) {
    for (const id of ev.present_ids) {
      assert.ok(g.byId.entities.has(id), `present_id ${id} exists in solar-cycle entities`);
    }
  }

  // engine/geography.js accepts present_ids on timeline events
  const normTl = geometry({
    geography: {
      chart: "timeline",
      eras: [{ id: "e1", label: "Era 1", t0: 0, t1: 100 }],
      tracks: [{ id: "t1", label: "Track 1" }],
      events: [{ id: "ev1", name: "Meeting", era: "e1", track: "t1", t: 50, present_ids: ["ent-a", "ent-b"] }],
    },
  }, "test-tl.json").geography;
  assert.deepEqual(normTl.events[0].present_ids, ["ent-a", "ent-b"]);

  assert.throws(() => geometry({
    geography: {
      chart: "timeline",
      eras: [{ id: "e1", label: "Era 1", t0: 0, t1: 100 }],
      tracks: [{ id: "t1", label: "Track 1" }],
      events: [{ id: "ev1", name: "Meeting", era: "e1", track: "t1", t: 50, present_ids: ["ent-a", "ent-a"] }],
    },
  }, "test-tl-dup.json"), /duplicate "ent-a"/);

  // overlays[].defaultOn defaults to false and empty overlays are rejected
  const normOverlay = geometry({
    geography: {
      chart: "land",
      overlays: [{ id: "ov1", label: "Border", markers: [{ at: [100, 100], label: "Outpost" }] }],
    },
  }, "test-ov.json").geography;
  assert.equal(normOverlay.overlays[0].defaultOn, false, "overlays[].defaultOn must default to false");

  assert.throws(() => geometry({
    geography: {
      chart: "land",
      overlays: [{ id: "empty-ov", label: "Nothing" }],
    },
  }, "test-ov-empty.json"), /at least one line, polygon, or marker/);
});

test("dynamic-ui.js links events to their enclosing places and the family trees of those present", () => {
  const { worlds } = compile({
    ids: [
      "solar-cycle-timeline", "solar-cycle-genealogy", "urth", "solar-nessus", "solar-viron", "solar-blue-green",
      "solar-house-absolute", "solar-whorl", "solar-tzadkiel-ship",
      "coldfire-timeline", "coldfire-genealogy", "coldfire", "coldfire-east", "coldfire-forest",
      "coldfire-camp", "coldfire-longmonth", "coldfire-phase", "coldfire-bond",
    ],
    reliefTier: "none",
  });
  const byId = new Map(worlds.map(w => [w.id, w]));

  // Build VM reader context with real state.js, visits.js, dynamic-ui.js
  function loadReader(allWorlds) {
    const context = vm.createContext({
      Cartography: { esc: require("../atlas/render/base").esc, world: [0, 0, 1400, 960] },
      AtlasLabels: {},
      AtlasCanvas: {},
      Journeys: {},
      URL,
      URLSearchParams,
      Map,
      Set,
      window: { location: { hash: "" }, addEventListener: () => {} },
      document: {
        getElementById: () => null,
        querySelector: () => null,
        querySelectorAll: () => [],
      },
    });
    for (const file of ["atlas/reader/state.js", "atlas/reader/visits.js", "atlas/reader/dynamic-ui.js"]) {
      vm.runInContext(fs.readFileSync(path.join(ROOT, file), "utf8"), context, { filename: file });
    }
    const MR = context._MR;
    MR.chartKeyFor = w => w.geography?.chart || "land";
    MR.worlds = allWorlds;
    MR.worldsById = new Map(allWorlds.map(w => [w.id, w]));
    return MR;
  }

  // 1. Solar Cycle placeParents walk + present_ids genealogy linking
  const scTimeline = structuredClone(byId.get("solar-cycle-timeline"));
  const scSource = S.loadSourceGroup("solar-cycle");
  const scTagged = {
    geography: structuredClone(scTimeline.geography),
    places: structuredClone(scTimeline.places),
    books: [],
  };
  S.tagSheet(scSource, "solar-cycle-timeline", scTagged);
  scTimeline.geography.events = scTagged.geography.events;

  const scWorlds = [
    scTimeline,
    byId.get("solar-cycle-genealogy"),
    byId.get("urth"),
    byId.get("solar-nessus"),
    byId.get("solar-viron"),
    byId.get("solar-blue-green"),
    byId.get("solar-house-absolute"),
    byId.get("solar-whorl"),
    byId.get("solar-tzadkiel-ship"),
  ];
  const mrSC = loadReader(scWorlds);
  mrSC.data = scTimeline;

  const mapEvents = (mr, tl) => new Set(tl.geography.events.filter(ev =>
    mr.crossSheetActionsForCallout({ kind: "tevent", event: ev }).some(a => a.includes('data-xref-action="map-place"')),
  ).map(ev => ev.id));
  const scLinked = mapEvents(mrSC, scTimeline);
  const savedParents = scTimeline.geography.placeParents;
  scTimeline.geography.placeParents = {};
  const scDirect = mapEvents(mrSC, scTimeline);
  scTimeline.geography.placeParents = savedParents;

  // A new direct mark can replace a parent link. Check each event against
  // the book's containment records, independent of the reader's index.
  const marked = new Set(scWorlds.slice(2).flatMap(w =>
    mrSC.drawnPlaces(w.places).map(name => w.places.ids?.[name]).filter(Boolean)));
  const parent = new Map(scSource.geography.places.map(p => [p.id, p.within_id]));
  const enclosed = id => {
    for (let place = parent.get(id), depth = 1; place && depth < 8; place = parent.get(place), depth++)
      if (marked.has(place)) return true;
    return false;
  };
  const inherited = scTimeline.geography.events.filter(ev =>
    !scDirect.has(ev.id) && ev.place_ids?.some(enclosed)).map(ev => ev.id);
  assert.deepEqual(scLinked.difference(scDirect), new Set(inherited));
  assert.ok(scLinked.size >= 1480);
  // The farmhouse is an hour from Endroad. Its kitchen must not lead to the village.
  assert.ok(!scLinked.has("rw-wounds-washed-in-the-farmhouse"));

  // Count timeline -> genealogy links WITH vs WITHOUT present_ids
  const countGenLinks = (mr, tl) => tl.geography.events.reduce((n, ev) =>
    n + mr.crossSheetActionsForCallout({ kind: "tevent", event: ev }).filter(a => a.includes('data-xref-action="gen-cone"')).length, 0);
  const scGenWithPresent = countGenLinks(mrSC, scTimeline);
  const savedPresent = scTimeline.geography.events.map(e => e.present_ids);
  for (const e of scTimeline.geography.events) delete e.present_ids;
  const scGenWithoutPresent = countGenLinks(mrSC, scTimeline);
  scTimeline.geography.events.forEach((e, i) => { if (savedPresent[i]) e.present_ids = savedPresent[i]; });
  assert.equal(scGenWithPresent - scGenWithoutPresent, 841,
    `present_ids restores 841 Solar Cycle timeline->genealogy links (${scGenWithoutPresent} -> ${scGenWithPresent})`);

  // 2. Coldfire placeParents walk (continental map restores >=107 links; 169 -> 303 = +134)
  const cfTimeline = structuredClone(byId.get("coldfire-timeline"));
  const mrCFMap = loadReader([cfTimeline, byId.get("coldfire")]);
  mrCFMap.data = cfTimeline;
  const cfMapWithParents = mapEvents(mrCFMap, cfTimeline).size;
  const savedCfParents = cfTimeline.geography.placeParents;
  cfTimeline.geography.placeParents = {};
  const cfMapDirectOnly = mapEvents(mrCFMap, cfTimeline).size;
  cfTimeline.geography.placeParents = savedCfParents;
  assert.ok(cfMapWithParents - cfMapDirectOnly >= 107,
    `placeParents ancestry walk restores >=107 Coldfire map callout links (${cfMapDirectOnly} -> ${cfMapWithParents}, +${cfMapWithParents - cfMapDirectOnly})`);
});

test("check-fitness.js skips pending groups corpus-wide but still fails when explicitly requested via --group", t => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "fitness-pending-"));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  fs.cpSync(path.join(ROOT, "sources/schema"), path.join(tmp, "schema"), { recursive: true });
  fs.cpSync(path.join(ROOT, "sources/dracula"), path.join(tmp, "dracula"), { recursive: true });
  const reg = JSON.parse(fs.readFileSync(path.join(ROOT, "sources/registry.json"), "utf8"));
  fs.writeFileSync(path.join(tmp, "registry.json"), JSON.stringify({
    version: reg.version,
    groups: {
      dracula: reg.groups.dracula,
      "pending-work": { title: "Pending Work", status: "pending", volumes: [] },
    },
  }));
  const env = { ...process.env, MYTHOGRAPH_SOURCES: tmp };
  const allRun = spawnSync(process.execPath, ["tools/check-fitness.js"], { cwd: ROOT, env, encoding: "utf8" });
  assert.equal(allRun.status, 0, `corpus-wide check-fitness should skip pending groups: ${allRun.stderr || allRun.stdout}`);

  const explicitRun = spawnSync(process.execPath, ["tools/check-fitness.js", "--group", "pending-work"], { cwd: ROOT, env, encoding: "utf8" });
  assert.notEqual(explicitRun.status, 0, "explicit --group for pending group without fitness.json must fail");
});

test("sheet.schema.json and check-sources.js unconditionally reject epistemic_thread_ids, hypothesis_ids, and presets[].hypothesis_id", t => {
  const sheetSchema = JSON.parse(fs.readFileSync(path.join(ROOT, "sources/schema/sheet.schema.json"), "utf8"));
  const scopeProps = sheetSchema.$defs.scope.properties;
  const presetProps = sheetSchema.$defs.preset.properties;
  assert.equal(scopeProps.epistemic_thread_ids, undefined, "sheet.schema.json disallows scope.epistemic_thread_ids");
  assert.equal(scopeProps.hypothesis_ids, undefined, "sheet.schema.json disallows scope.hypothesis_ids");
  assert.equal(presetProps.hypothesis_id, undefined, "sheet.schema.json disallows presets[].hypothesis_id");

  // Copy a clean separated group into a temp dir and inject speculative scope/preset fields onto an active sheet
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sources-policy-"));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  fs.cpSync(path.join(ROOT, "sources/schema"), path.join(tmp, "schema"), { recursive: true });
  fs.cpSync(path.join(ROOT, "sources/dracula"), path.join(tmp, "dracula"), { recursive: true });
  const reg = JSON.parse(fs.readFileSync(path.join(ROOT, "sources/registry.json"), "utf8"));
  fs.writeFileSync(path.join(tmp, "registry.json"), JSON.stringify({
    version: reg.version,
    groups: { dracula: reg.groups.dracula },
  }, null, 2));

  const sheetPath = path.join(tmp, "dracula/sheets/dracula-timeline.json");
  const sheet = JSON.parse(fs.readFileSync(sheetPath, "utf8"));
  delete sheet.tier;
  delete sheet.canon_only;
  sheet.scope = { ...(sheet.scope || {}), epistemic_thread_ids: ["nonexistent-thread"], hypothesis_ids: ["nonexistent-hyp"] };
  sheet.presets = [...(sheet.presets || []), { id: "bad-preset", label: "Spec", hypothesis_id: "nonexistent-hyp" }];
  fs.writeFileSync(sheetPath, JSON.stringify(sheet, null, 2));

  const res = checkSources({ sourcesDir: tmp, group: "dracula", generate: false });
  assert.ok(res.errors.some(e => e.includes("epistemic_thread_ids") || e.includes("hypothesis_ids")),
    `check-sources must fail unconditionally on speculative sheet scope; got errors: ${res.errors.join(" | ")}`);
  assert.ok(res.errors.some(e => e.includes("hypothesis_id")),
    `check-sources must fail unconditionally on preset hypothesis_id; got errors: ${res.errors.join(" | ")}`);
});
