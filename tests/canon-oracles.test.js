const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { isDeepStrictEqual } = require("node:util");
const path = require("node:path");
const diagram = require("../atlas/render/diagram");
const timeline = require("../atlas/render/timeline-layout");
const genealogy = require("../atlas/render/genealogy");

// Use the dossiers as data only. Their replay programs describe the pre-audit build.
const sheets = require("../research/verification-v2/live-sheets.json");
const comparisons = require("../research/verification-v2/live-comparisons.json");
const { inventory } = require("../research/audit-v2/diagrams-65-audit.json");
const { anchorReview } = require("../research/audit-v2/novels-audit.json");
const { witnesses } = require("../research/audit-v2/comparisons-audit.json");
const { atlases, domains } = require("../data/comparisons.json");
const { discoverMaps } = require("../engine/spec");
const collectionSpec = require("../data/collection.json");
const worlds = new Set(discoverMaps().map(file => file.split("/")[0]));
const retiredAliases = new Set(Object.keys(collectionSpec.aliases || {}));
const geography = id => require(`../data/${id}/geography.json`);
const ids = rows => rows.map(row => row.id);
const pointer = (root, path) => path.split("/").slice(1).reduce((value, key) => value[key], root);

function byId(rows, id) {
  const matches = rows.filter(row => row.id === id);
  assert.equal(matches.length, 1, `expected one record for ${id}`);
  return matches[0];
}

function projection(g, preset) {
  const { id } = preset;
  if (g.chart === "timeline") {
    const view = timeline.prepare(g, preset);
    return { id, events: ids(view.events), tracks: ids(view.tracks) };
  }
  if (g.chart === "genealogy") {
    const view = genealogy.prepare(g, preset);
    return {
      id, members: ids(view.nodes).sort(), edges: view.edges.length, unions: view.unions.length,
      portals: view.portals?.length ?? 0, paradox: !!view.axisRuler?.hasParadoxLoops,
    };
  }
  const view = diagram.prepare(g, preset);
  diagram.buildScene({}, g, view, {}, { dynamicView: preset });
  return {
    id, key: view._dynamicKey, hotspots: new Set(ids(view.hits)).size,
    active: view.meta?.dynamicActive ?? null,
  };
}

// Only reviewed changes to the Wave 21 expectations belong here.
function expectedProjection(sheet, original) {
  const p = { ...original };
  const hotspots = {
    "mrs-dalloway-score": 30, // The sparrows and Septimus's hearing have separate cues.
    "sorcerers-house-testimony": 63, // Added Madame Orizia, five transmission actions (sh-a10..sh-a14), and the strip-siege proposition.
    "dracula-testimony": 68, "name-of-the-rose-testimony": 77,
    "dying-earth-ledger": 26, "iliad-ledger": 23, "moby-dick-ledger": 22,
  };
  // Ordinal steps no longer occupy the measured-stay summary. The ninth
  // arrival card now fits in each of the five projections.
  if (sheet === "aeneid-itinerary") p.hotspots = 54;
  // The final return to Normandy has its own uncertain leg after Avignon.
  if (sheet === "between-two-fires-itinerary") p.hotspots++;
  if (p.id === "claim-validity-floor") p.key = "m=evidence";
  // Compare only the two local branches in the strip. Every state stays on the tree.
  if (p.id === "flip-time-golem-gate") p.hotspots = 33;
  // Old links now select actual scenes. Only the seven parts, journal and
  // three events (or the eight Sepich divisions) have hit targets.
  if (sheet === "piranesi-concordance") {
    p.hotspots = 11;
    p.key = {
      "exact-base-only": "s=1", "merged-plurals-erasure": "l=erasure",
      "density-rank-parts": "f=j2-excised", "part6-flood-surge": "s=6",
      "statues-across-worlds": "l=statue;s=7",
    }[p.id];
  }
  if (sheet === "suttree-concordance") {
    p.hotspots = 8;
    p.key = {
      "exact-lexical-anchors": "l=river;s=0", "merged-thematic-recurrence": "l=rivers;s=5",
      "density-rate-ranking": "s=4", "twin-and-dead-double": "l=twin",
      "typhoid-and-mcanally-finale": "s=7",
    }[p.id];
  }
  if (sheet in hotspots) p.hotspots = hotspots[sheet];
  if (p.id === "flip-veracruz-departure") p.hotspots = 38;
  if (p.id === "eleven-thirty-double-chime") p.key = "f=st-margaret-1130;s=6";
  if (p.id === "confrontation-finis-africae") p.key = "f=act-11;s=18";
  if (p.id === "book-xxiv-ransom-step") p.key = "s=8";
  if (p.id === "forecastle-lays") p.key = "f=queequeg-lay;s=1";
  if (p.id === "achilles-aeacid-cone") {
    p.members = ["achilles", "aeacus", "patroclus", "peleus", "zeus"];
    p.edges = 4;
  }
  if (p.id === "tenar-oak-farm-cone") {
    p.members = [...p.members, "irian", "kalessin"].sort();
    p.edges = 6;
  }
  // The sheet now shows every office-holder, Keda's lovers, the earlier earls and the people
  // of Titus Alone. Flay and Nannie Slagg stand with the other posts, not among the Groans.
  if (sheet === "gormenghast-genealogy") {
    const everyone = ids(geography(sheet).nodes).sort();
    Object.assign(p, {
      "titus-groan-cone": { members: [...p.members, "braigon", "earlier-earls", "juno", "rantel"].sort(), edges: 10 },
      "groan-household-panel": {
        members: ["clarice", "cora", "earlier-earls", "fuchsia", "ger", "sep", "titus"], edges: 4, portals: 3,
      },
      "mud-dwellers-panel": { edges: 3 },
      "office-foster-political": { members: everyone, edges: 5 },
      "titus-at-seven-era": { members: everyone, edges: 17, unions: 6 },
    }[p.id]);
  }
  if (["croaker-annalist-cone", "hadrian-marlowe-cone"].includes(p.id)) p.paradox = false;
  if (p.id === "imprisonment-and-escape") {
    p.events = [p.events[0], "mc-denunciation", ...p.events.slice(1)];
  }
  if (p.id === "reading-order-disclosures") {
    p.events = ids(anchorReview.filter(r => r.sheet === sheet).sort((a, b) => a.proposed - b.proposed));
  }
  if (sheet === "name-of-the-rose-timeline") {
    p.events = p.events.flatMap(id => {
      if (id === "nr-d3-nones") return ["nr-d3-cipher", id];
      if (id === "nr-d5-compline") return ["nr-d5-vespers", id];
      if (p.id === "nr-climax-two-nights" && id === "nr-last-page") return [];
      if (p.id === "nr-canonical-dial" && !/^nr-d[1-6]-/.test(id)) return [];
      return [id];
    });
  }
  return p;
}

// Charts redrawn since the review. The Black Company has every family in it and three more views.
// Gormenghast has its office-holders and the people of Titus Alone. Coldfire upgraded from phase-space to board.
// Painted sheets are later than all of these. One that was drawn again as a painting leaves the old lists.
const painted = id => require(`../data/${id}/map.json`).standard >= 3;
const redrawn = {
  "gormenghast-genealogy": { nodes: 38 },
  "coldfire-phase": {
    projections: [
      { id: "four-currents", key: "y=pattern-view;l=currents", hotspots: 23, active: true },
      { id: "three-phases", key: "y=pattern-view;l=phases", hotspots: 23, active: true },
      { id: "sacrificial-costs", key: "y=sacrificial-cost;l=workings", hotspots: 26, active: true },
      { id: "iezu-seams", key: "y=iezu-dark;l=seams", hotspots: 26, active: true },
      { id: "shaitan-pivot", key: "y=pattern-view;f=work-shaitan-binding", hotspots: 23, active: true },
    ],
  },
  "black-company-genealogy": {
    nodes: 59,
    projections: [
      { id: "croaker-annalist-cone", members: ["arkana", "baku", "croaker", "daughter", "earlier-annalists", "lady", "mischievous-rain", "shin", "shukrat", "sleepy"], edges: 6, unions: 2, portals: 0, paradox: false },
      { id: "company-voroshk-panel", members: ["arkana", "baku", "big-bucket", "croaker", "daughter", "earlier-annalists", "lady", "murgen", "shin", "shukrat", "sleepy", "tobo"], edges: 10, unions: 3, portals: 9, paradox: false },
      { id: "senjak-panel", members: ["ardath", "banat-senjak", "baron-senjak", "bomanz", "catcher", "dominator", "howler", "jasmine", "liassa", "mischievous-rain", "stancil", "sylith", "the-ten", "tides-elba"], edges: 6, unions: 3, portals: 5, paradox: false },
      { id: "nyueng-bao-panel", members: ["danh", "danh-children", "doj", "gota", "hong", "ky-dam", "my", "one", "sahra", "thai-dei", "to-tan"], edges: 3, unions: 4, portals: 2, paradox: false },
      { id: "white-rose-panel", members: ["case", "darling", "first-white-rose", "flick", "morningstar", "raven", "raven-twins"], edges: 3, unions: 2, portals: 0, paradox: false },
      { id: "daughter-of-night-cone", members: ["aridatha", "arkana", "baku", "croaker", "daughter", "kina", "lady", "narayan", "narayan-children", "shin", "shukrat"], edges: 6, unions: 1, portals: 0, paradox: false },
      { id: "adoption-and-marriages-political", members: ids(geography("black-company-genealogy").nodes).sort(), edges: 12, unions: 11, portals: 0, paradox: false },
      { id: "lies-weeping-era", members: ids(geography("black-company-genealogy").nodes).sort(), edges: 34, unions: 14, portals: 0, paradox: false },
    ],
  },
};

test("Wave 21 · all added sheets and their preset projections, including swapped settings", () => {
  const previous = new Set(sheets.previous);
  // Post-Wave-21 live sheets without brief/companion metadata added in subsequent waves (Malazan sheets upgraded to Standard 3 or retired).
  const postWave21 = new Set([
    "coldfire-genealogy",
  ]);
  for (const id of postWave21) assert.ok(worlds.has(id), id);
  const added = [...worlds].filter(
    id => !previous.has(id) && !postWave21.has(id) && !painted(id) && !require(`../data/${id}/map.json`).companion && !geography(id).brief,
  );
  const liveFixtures = sheets.fixtures.filter(({ id }) => !retiredAliases.has(id) && worlds.has(id) && !geography(id).brief && !painted(id));
  assert.deepEqual(added.sort(), ids(liveFixtures));
  let count = 0;
  let expectedCount = 0;
  for (const { id, chart, projections: reviewed } of liveFixtures) {
    const projections = redrawn[id]?.projections ?? reviewed;
    expectedCount += projections.length;
    const g = geography(id);
    assert.equal(g.chart, chart, id);
    const presets = g.dynamic?.presets ?? [];
    assert.deepEqual(ids(presets), ids(projections), id);
    const expected = projections.map(p => expectedProjection(id, p));
    for (const [i, preset] of presets.entries()) {
      assert.deepEqual(projection(g, preset), expected[i], `${id}/${preset.id}`);
      count++;
    }
    if (!presets.length) continue;
    const [first, donor] = presets;
    const swapped = projection(g, { ...donor, id: first.id, label: first.label, note: first.note });
    assert.deepEqual(swapped, { ...expected[1], id: first.id }, id);
    assert.notDeepEqual(swapped, expected[0], id);
  }
  assert.equal(count, expectedCount);
});

test("lateral kin stay out of the paradox rail while Dark retains its family loop", () => {
  const { records } = require("../research/audit-v2/diagrams-65-audit.json");
  for (const { id, coneSweep } of records.filter(r => r.coneSweep)) {
    const { mode, direction, depth, edgeLens, showForms, tested, trialParadoxFoci } = coneSweep;
    const g = geography(id);
    assert.equal(g.nodes.length, redrawn[id]?.nodes ?? tested, id);
    const loops = g.nodes.filter(node => {
      const view = genealogy.prepare(g, { mode, direction, depth, edgeLens, showForms, focusId: node.id });
      return view.axisRuler.hasParadoxLoops;
    });
    assert.deepEqual(ids(loops).sort(), trialParadoxFoci, id);
  }
  const dark = geography("dark-genealogy");
  assert.ok(projection(dark, byId(dark.dynamic.presets, "charlotte-elisabeth-paradox")).paradox);
});

test("Arkady’s era card pairs the byline with her distinct given name", () => {
  const g = geography("foundation-genealogy");
  const era = genealogy.prepare(g, { mode: "era", eraIndex: 3 });
  const { _rect, _activeForm } = byId(era.nodes, "arkady");
  assert.equal(_activeForm.name, "Arkady Darell");
  assert.equal(_rect.displayName, "Arkady Darell");
  assert.match(_rect.sub, /^Arcadia Darell\b/);
});

function checkContent(fixture, rule, g) {
  const { id } = fixture;
  const s = g.spec;
  const event = key => byId(g.events, key);
  const expected = inventory.find(row => row.id === id);
  switch (rule) {
    case "spatial-order": {
      const [a, b, axis] = fixture.order;
      assert.ok(g.settlements[a].at[axis] < g.settlements[b].at[axis], id);
      break;
    }
    case "tier-order": {
      const [, a, b] = g.strata;
      assert.match(a.label, /library/);
      assert.match(b.label, /scriptorium/);
      assert.ok(a.top < a.bottom && a.bottom <= b.top && b.top < b.bottom, id);
      break;
    }
    case "typed-kin": {
      const [from, to, kind] = fixture.relation;
      assert.ok(g.edges.some(e => e.from === from && e.to === to && e.kind === kind), id);
      break;
    }
    case "wall-order": {
      const flood = event("il-wall-erasure"), breach = event("il-wall-breached");
      assert.equal(flood.narrativeRole, "vision", id);
      assert.ok(flood.t > breach.t && flood.readingOrder < breach.readingOrder, id);
      break;
    }
    case "future":
      assert.equal(event("aen-parade-heroes").narrativeRole, "vision", id);
      break;
    case "clipping": {
      const sail = event("ev-demeter-sails");
      const wreck = event("ev-demeter-wreck");
      assert.ok(sail.t < wreck.t, id);
      break;
    }
    case "prison": {
      const arrest = event("mc-betrothal-arrest").t;
      assert.ok(event("mc-pharaon-arrival").t < arrest && arrest < event("mc-escape-tiboulen").t, id);
      break;
    }
    case "night": {
      const second = event("nr-d7-night2").readingOrder;
      assert.ok(event("nr-d7-night1").readingOrder < second && second < event("nr-last-page").readingOrder, id);
      break;
    }
    case "postings": {
      const posted = s.entries.filter(e => ["transfer", "forfeited", "seized"].includes(e.kind));
      let entries = expected.postingIds;
      if (id === "green-bone-ledger") entries = entries.filter(e => e !== "anden-refusal");
      if (id === "iliad-ledger") {
        entries = ["e3-briseis-seized", "e2-chryseis-return", "e5-loan", ...entries.slice(2)];
        const talents = posted.filter(e => e.unit === "talent").reduce((sum, e) => sum + e.amount, 0);
        assert.equal(talents, 20, id);
      }
      assert.deepEqual(ids(posted), entries, id);
      break;
    }
    case "dwells": {
      const dwells = expected.dwells.filter(k => k !== "btf-barn-stay")
        .map(k => k === "s12-sicily-games" ? "s12-feasts" : k);
      assert.deepEqual(ids(s.samples.filter(e => e.kind === "dwell")), dwells, id);
      break;
    }
    case "enacted":
      assert.deepEqual(ids(s.transitions.filter(e => e.mode === "enacted")), expected.enactedOnly, id);
      break;
    case "reprise":
      assert.deepEqual(s.cues.filter(e => e.echoOf).map(e => [e.id, e.echoOf]), expected.echoes, id);
      break;
    case "access":
      assert.equal(s.actions.filter(e => e.kind === "read").length, id === "name-of-the-rose-testimony" ? 7 : expected.actionKinds.read, id);
      break;
    case "missing": {
      // Wave 24 verified the previously excluded Try-Works chapter.
      const { rows } = require("../research/scenes-v2/moby-dick.json").concordance;
      assert.deepEqual(ids(s.rows), ["ch-36", "ch-96", "ch-99", "ch-133", "ch-135"]);
      assert.deepEqual(ids(s.rows.filter(r => r.unavailable)), [], id);
      for (const row of s.rows) {
        const measured = byId(rows, row.id);
        assert.equal(row.tokens, measured.tokens, row.id);
        assert.equal(row.sha256, measured.sha256, row.id);
        assert.deepEqual(row.positions, measured.positions.filter(p => ids(s.motifs).includes(p.term)), row.id);
      }
      assert.equal(s.rows.reduce((sum, r) => sum + r.tokens, 0), 15494, id);
      assert.deepEqual(s.rows[0].positions.find(p => p.term === "doubloon").offsets, [], id);
      const preset = byId(g.dynamic.presets, "density-per-1k-rank");
      const scene = diagram.prepare(g, preset);
      diagram.buildScene({}, g, scene, {}, { dynamicView: preset });
      assert.equal(scene.hitById.get("whale").subtitle, "EXACT rule · 86 total (5.55 / 1k)");
      break;
    }
    case "unsupported":
      assert.ok(s.units.length && s.cells.length, id);
      assert.ok(s.units.every(u => u.unavailable && !("tokens" in u) && !("sha256" in u)), id);
      assert.ok(s.cells.every(c => c.unavailable && !Object.keys(c).some(key => /offsets$/i.test(key))), id);
      break;
    default: assert.fail(`unknown rule ${rule}`);
  }
}

test("Wave 21 · spatial, chronology, relation and analytical counterexamples", () => {
  let count = 0;
  let skipped = 0;
  for (const fixture of sheets.fixtures) {
    if (retiredAliases.has(fixture.id) || !worlds.has(fixture.id) || geography(fixture.id).brief || painted(fixture.id)) {
      skipped += fixture.mutations.filter(m => m.rule !== "preset-binding").length;
      continue;
    }
    for (const { rule, pointer: target, value, reject } of fixture.mutations) {
      if (rule === "preset-binding") continue;
      const g = require(`../${fixture.path}`);
      checkContent(fixture, rule, g);
      const changed = structuredClone(g);
      const field = target.split("/").pop();
      let record = pointer(changed, target.slice(0, target.lastIndexOf("/")));
      // The revised sequences change the array index of these witnesses.
      if (fixture.id === "mrs-dalloway-score") record = byId(changed.spec.cues, "st-margaret-1130");
      if (rule === "night") record = byId(changed.events, "nr-d7-night2");
      if (rule === "typed-kin") {
        const [from, to] = fixture.relation;
        record = changed.edges.find(e => e.from === from && e.to === to);
      }
      if (fixture.id === "name-of-the-rose-testimony") record = byId(changed.spec.actions, "act-2");
      if (fixture.id === "outer-dark-testimony") record = byId(changed.spec.actions, "act-04-tinker-rescue");
      const replacement = rule === "missing" ? true : value;
      const reason = rule === "missing" ? "Exclude verified Chapter 96" : reject;
      assert.notEqual(record[field], replacement, reason);
      record[field] = replacement;
      assert.throws(() => checkContent(fixture, rule, changed), assert.AssertionError, reason);
      count++;
    }
  }
  assert.equal(count + skipped, 40);
});

test("Wave 15 · corrected clocks, handovers and map scales", () => {
  const iliad = geography("iliad-timeline").events;
  for (const [before, after, rank] of [
    ["il-glaucus-pedigree", "il-glaucus-exchange", 10],
    ["il-aeneas-pedigree", "il-aeneas-rescue", 24],
    ["il-patroclus-childhood", "il-funeral-games", 28],
  ]) {
    assert.equal(byId(iliad, before).readingOrder, rank);
    assert.equal(byId(iliad, after).readingOrder, rank + 1);
  }
  assert.equal(byId(iliad, "il-chryseis-restored").t, 10.5);
  const wire = byId(geography("dracula-timeline").events, "ev-galatz-bypass");
  assert.equal(wire.date, "28 Oct");
  assert.match(wire.locator, /Ch\. 25/);
  const abbey = geography("name-of-the-rose-testimony").spec.actions;
  assert.equal(byId(abbey, "act-1").kind, "act");
  assert.partialDeepStrictEqual(byId(abbey, "act-benno-handoff"), { actor: "Benno", recipient: "Malachi" });
  const hour = byId(geography("name-of-the-rose-timeline").events, "nr-d2-matins").clockValue;
  assert.ok(hour >= 300 && hour <= 360, "Venantius discovered at Lauds");

  assert.equal(geography("iliad").scale.width, undefined);
  for (const [world, units, width] of [["aeneid", "nmi", 154.4], ["monte-cristo", "km", 97.1]]) {
    assert.partialDeepStrictEqual(geography(world).scale, { units, width }, world);
  }
});

const books = new Map(require("../data/bible/canon.json").map(book => [book.code, book.name]));
const verses = new Map();
const dra = fs.readFileSync(path.join(__dirname, "../data/bible/dra.txt"), "utf8");
for (const [i, line] of dra.trimEnd().split(/\r?\n/).entries()) {
  const split = line.indexOf(" ", 4);
  verses.set(line.slice(0, split), { line: i + 1, text: line.slice(split + 1) });
}

const assembly = { eventLocator: "Book II · Butler (PG 1727), lines 777, 970, 1070, 1083, 1089" };
// Sheets drawn from newly read sources: the event is fixed, and its date and passage come from the sheet.
const onSheet = (world, id) => {
  const { date, locator } = byId(geography(world).events, id);
  return { date, eventLocator: locator };
};
const visitsOf = world => require(`../data/${world}/map.json`).books
  .flatMap(file => require(`../data/${world}/${file}`).routes).flatMap(route => route.visits);
const destinations = {
  "succession/10": { eventLocator: "Midnight Tides, Ch. 11 & 25" },
  "bootstrap/6": { ...onSheet("pirate-freedom-timeline", "pf-gate-slip"), label: "The road is dirt, and Havana is a small wooden town", scope: `${geography("pirate-freedom-timeline").calendar} · Primary witness` },
  "bootstrap/8": { date: "Briah transit outside linear time", scope: `${geography("solar-cycle-timeline").calendar} · Primary witness`, eventLocator: "NS5 Ch. 1–14" },
  "voyages/0": { eventLocator: "Book X · Butler (PG 1727), lines 4312, 4322, 4336" },
  "calendar/2": { eventLocator: "Inferno XXXIV.76–90, 94–118" },
  "selves/0": assembly, "selves/1": assembly, "selves/2": assembly,
  "selves/5": { eventLocator: "House of Chains, Prologue" },
  "siege/7": { state: { lens: "secondary" } },
  "patronage/8": { state: { focusId: "buckkeep-crown", hops: 1 } },
  "flight/0": {
    route: "#coldfire-timeline?event=cf-casca-sacrifice", ...onSheet("coldfire-timeline", "cf-casca-sacrifice"),
    label: "The ship burns (Day 13)", scope: `${geography("coldfire-timeline").calendar} · Primary witness`,
    locator: "Nightborn, Ch. 1 and Ch. 17", claimWindow: "On the thirteenth day the landing ship burns",
  },
  "flight/3": { date: "Galaxy year 409", eventLocator: "Death’s End · Part VI, Our Star" },
  "calendar/9": { step: 930 },
  "houses/4": { state: { lens: "departures" } },
  "selves/7": { date: "Parallel to events on Rakis", eventLocator: "Heretics of Dune · Refuge in the no-globe" },
  "selves/11": { state: { mode: "panel", panelId: "blue-green-silkhorn" } },
  "archive/1": { date: "Late autumn, apprentice year", scope: `${geography("solar-cycle-timeline").calendar} · Primary witness`, eventLocator: "NS1 Ch. 1–3" },
  "archive/2": { date: "Tenth reign year, eve of voyage", scope: `${geography("solar-cycle-timeline").calendar} · Primary witness`, eventLocator: "NS4 Ch. 31–38" },
  "archive/3": { state: { lens: "lens-memory-traps", hypothesis: "narrator-veil" } },
  "frames/2": {
    ...onSheet("wizard-knight-timeline", "wk-letter"),
    scope: `${geography("wizard-knight-timeline").calendar} · Primary witness`,
  },
  "siege/7": {
    world: "malazan", chart: "land", route: "#malazan", places: ["settlements/Aren", "settlements/Aren Way"],
    label: "Aren Way · Duiker sees refugees enter Aren",
    scope: "1164 BS · Deadhouse Gates · Primary witness",
    locator: "Deadhouse Gates, Ch. 20 · Aren Way", badge: "primary",
    claimWindow: "Duiker sees the Aren garrison helping refugees through the gates",
    preset: undefined, state: undefined,
  },
  "succession/10": {
    route: "#malazan-timeline?event=ev-v5-ch25-8-rhulad-calls-his-brothers",
    ...onSheet("malazan-timeline", "ev-v5-ch25-8-rhulad-calls-his-brothers"),
    label: "Rhulad calls his brothers to march on the throne (Seventh Closure)",
    scope: `${geography("malazan-timeline").calendar} · Primary witness`,
    locator: "Midnight Tides, Ch. 25", badge: "primary",
    claimWindow: "The chronology separates Rhulad’s earlier imperial proclamation",
  },
  "selves/5": {
    route: "#malazan-timeline?event=ev-v4-prologue-5-shorning-strips-trull-of",
    ...onSheet("malazan-timeline", "ev-v4-prologue-5-shorning-strips-trull-of"),
    label: "The Shorning strips Trull of his place among his kin",
    scope: `${geography("malazan-timeline").calendar} · Primary witness`,
    locator: "House of Chains, Prologue", badge: "primary",
    claimWindow: "A rite removes Trull from the family’s social reckoning.",
  },
  "selves/6": {
    state: { mode: "cone", focusId: "silverfox", direction: "both", depth: 2 },
  },
};

// A valid link can still be the wrong witness. Keep the resolved target
// separate from the address so each can be varied independently in memory.
function checkTarget(entry, card, { page = card.standalone, target } = {}) {
  const { worldId, chart, deepLinkHash, evidence, localCalendarOrScope, bibleRef } = entry;
  const badge = evidence[0].toUpperCase() + evidence.slice(1);
  const check = (ok, reason) => assert.ok(ok, `${card.id} ${reason}`);
  if (chart === "bible") {
    const { code, cv } = bibleRef;
    check(/^#bible\/[A-Z0-9]{3}\/[1-9]\d*:[1-9]\d*$/.test(deepLinkHash), "SHAPE");
    check(deepLinkHash === `#bible/${code}/${cv}` && Object.keys(bibleRef).length === 2, "BUTTON");
    const verse = target ?? verses.get(`${code} ${cv}`);
    check(verse, "VERSE_BOUND");
    check(page === `bible.html#${code}/${cv}`, "STANDALONE");
    check(!card.button || isDeepStrictEqual(card.button, bibleRef), "DESTINATION");
    assert.equal(worldId, "engDRA", card.id);
    assert.equal(localCalendarOrScope, `Douay-Rheims 1899 · ${badge} witness`, card.id);
    check(entry.locator === `${books.get(code)} ${cv}`, "LOCATOR");
    check(verse.line === card.line && (!card.contains || verse.text.includes(card.contains)), "TARGET");
    return;
  }
  assert.equal(bibleRef, undefined, card.id);
  assert.ok(worlds.has(worldId), card.id);
  const g = geography(worldId);
  assert.equal(chart, g.chart, card.id);
  const selector = chart === "timeline" ? "event" : card.step ? "step" : card.visit ? "visit" : "preset";
  const [head, query, extra] = deepLinkHash.split("?");
  check(head === "#" + worldId && extra === undefined, "SHAPE");
  const [key, value, duplicate] = query?.split("=") ?? [];
  const singleSelector = key === selector && duplicate === undefined
    && (card.visit ? /^[a-z0-9-]+%2F[a-z0-9-]+$/i : /^[a-z0-9-]+$/i).test(value ?? "");
  check(card.places ? query === undefined : singleSelector, "SHAPE");
  check(!card.route || card.route === deepLinkHash, "DESTINATION");
  if (chart === "timeline") {
    const event = target ?? byId(g.events, value);
    assert.equal(localCalendarOrScope, `${g.calendar} · ${badge} witness`, card.id);
    if (card.eventLocator) {
      check(event.date === card.date && event.locator === card.eventLocator, "TARGET");
    } else {
      const label = card.dated ? `${event.name} (${event.date})` : event.name;
      assert.equal(entry.targetLabel, label, card.id);
    }
  } else if (card.places) {
    const places = target ?? require(`../data/${worldId}/places.json`);
    check(card.places.every(key => pointer(places, "/" + key)), "TARGET");
  } else if (card.visit) {
    const visit = target ?? byId(visitsOf(worldId), decodeURIComponent(value));
    check(visit.label === card.visit && entry.targetLabel.startsWith(visit.label), "TARGET");
  } else if (card.step) {
    const stops = target ?? g.dynamic.scrubber.stops;
    check(stops.some(s => s.value === card.step && String(s.value) === value), "TARGET");
  } else {
    const { id, label, note, ...state } = target ?? byId(g.dynamic.presets, value);
    check(isDeepStrictEqual(state, card.state), "TARGET");
  }
}

function checkCard(card, entry, index, options) {
  const check = (ok, reason) => assert.ok(ok, `${card.id} ${reason}`);
  check(card.index === index, "RETURN");
  check(entry.evidence === card.badge, "BADGE");
  check(entry.localCalendarOrScope === card.scope, "SCOPE");
  check(entry.quoteOrFact.includes(card.claimWindow), "CLAIM");
  checkTarget(entry, card, options);
  check(entry.locator === card.locator, "LOCATOR");
  assert.equal(entry.worldId, card.world, card.id);
  assert.equal(entry.chart, card.chart, card.id);
  assert.equal(entry.targetLabel, card.label, card.id);
  assert.equal(entry.work, card.work, card.id);
  assert.equal(entry.facet, card.facet, card.id);
}

function reviewedCard(card) {
  const patch = byId(witnesses, card.id).replaceFields ?? {};
  return {
    ...card,
    route: patch.deepLinkHash ?? card.route,
    label: patch.targetLabel ?? card.label,
    scope: patch.localCalendarOrScope ?? card.scope,
    badge: patch.evidence ?? card.badge,
    locator: patch.locator ?? card.locator,
    claimWindow: patch.quoteOrFact ?? card.claimWindow,
    ...destinations[card.id],
  };
}

test("Wave 21 · live comparison witnesses reject all substitutions (skipping retired speculative sheets)", () => {
  assert.equal(books.size, 73);
  assert.equal(verses.size, 35811);
  const originals = atlases.slice(0, 15);
  assert.deepEqual(ids(originals), comparisons.targets);
  const isLiveCard = c => c.world === "engDRA" || worlds.has(destinations[c.id]?.world ?? c.world);
  const liveFixtureCards = comparisons.fixtures.flatMap(f => f.cards.filter(isLiveCard));
  const entries = originals.flatMap(a => a.entries);
  assert.equal(entries.length, liveFixtureCards.length);
  // Flight cards 3 and 4 share the DX3906 event; retired speculative sheets drop cleanly.
  assert.equal(new Set(entries.map(e => e.deepLinkHash)).size, 130);
  const rejected = new Map(comparisons.mutations.map(({ id }) => [id, 0]));
  function reject(id, reason, run) {
    assert.throws(run, { name: "AssertionError", message: `${id} ${reason}` });
    rejected.set(reason, rejected.get(reason) + 1);
  }

  for (const [j, fixture] of comparisons.fixtures.entries()) {
    const atlas = originals[j];
    const kept = [];
    const oldToNew = new Map();
    for (const c of fixture.cards) {
      if (!isLiveCard(c)) continue;
      oldToNew.set(c.index, kept.length);
      kept.push({ ...c, index: kept.length });
    }
    assert.equal(atlas.domain, fixture.domain, fixture.id);
    assert.equal(atlas.entries.length, kept.length, fixture.id);
    // Standard-3 malazan upgrades siege/7 and succession/10 to primary text witnesses.
    const primarySet = new Set(fixture.primaryIndices);
    if (fixture.id === "succession") primarySet.add(10);
    const primary = [...primarySet].sort((a, b) => a - b)
      .filter(i => oldToNew.has(i))
      .map(i => oldToNew.get(i));
    const visible = atlas.entries.flatMap((e, i) => e.evidence === "primary" ? [i] : []);
    const checkIndices = indices => assert.ok(isDeepStrictEqual(indices, primary), `${fixture.id} PRIMARY_LIST`);
    checkIndices(visible);
    const compressed = visible.map((_, i) => i);
    const damaged = isDeepStrictEqual(compressed, visible) ? visible.slice(0, -1) : compressed;
    reject(fixture.id, "PRIMARY_LIST", () => checkIndices(damaged));

    for (const [i, original] of kept.entries()) {
      const card = reviewedCard(original);
      const entry = atlas.entries[i];
      checkCard(card, entry, i);
      const mutate = (reason, fields, options) =>
        reject(card.id, reason, () => checkCard(card, { ...entry, ...fields }, i, options));
      const same = atlas.entries.findIndex((other, k) => k !== i && other.deepLinkHash === card.route);
      const sibling = same < 0 ? (i + 1) % atlas.entries.length : same;
      reject(card.id, "RETURN", () => checkCard(card, entry, sibling));
      for (const [reason, key] of [["SCOPE", "localCalendarOrScope"], ["BADGE", "evidence"], ["CLAIM", "quoteOrFact"]]) {
        const other = [atlas.entries[sibling], ...entries].find(e =>
          key === "quoteOrFact" ? !e[key].includes(card.claimWindow) : e[key] !== entry[key]);
        mutate(reason, { [key]: other[key] });
      }
      const locator = entries.find(e => e.locator !== entry.locator).locator;
      if (card.button) {
        const { code, cv } = card.button;
        const [chapter, verse] = cv.split(":").map(Number);
        let last = verse;
        while (verses.has(`${code} ${chapter}:${last + 1}`)) last++;
        const next = verse === last ? 1 : verse + 1;
        const ref = v => ({ code, cv: `${chapter}:${v}` });
        const move = (reason, v) => mutate(reason, {
          bibleRef: ref(v), deepLinkHash: `#bible/${code}/${chapter}:${v}`, locator: `${books.get(code)} ${chapter}:${v}`,
        }, { page: `bible.html#${code}/${chapter}:${v}` });
        move("DESTINATION", next);
        move("VERSE_BOUND", last + 1);
        mutate("BUTTON", { bibleRef: ref(next) });
        mutate("STANDALONE", {}, { page: "bible.html" + card.route });
        mutate("SHAPE", { deepLinkHash: card.route + "/Map" });
        const otherVerse = verses.get(`${code} ${chapter}:${next}`);
        const text = otherVerse.text.includes(card.contains) ? verses.get("GEN 1:1").text : otherVerse.text;
        mutate("TARGET", {}, { target: { line: card.line, text } });
      } else if (card.places) {
        const other = entries.find(e => e.chart === card.chart && e.worldId !== card.world);
        mutate("DESTINATION", { worldId: other.worldId, deepLinkHash: other.deepLinkHash });
        mutate("SHAPE", { deepLinkHash: card.route + "?point=0" });
        const [group, site] = card.places[0].split("/");
        const places = require(`../data/${card.world}/places.json`);
        const target = { ...places, [group]: { ...places[group] } };
        delete target[group][site];
        mutate("TARGET", {}, { target });
      } else {
        const g = geography(card.world);
        const [head, value] = card.route.split("=");
        const group = card.step ? g.dynamic.scrubber.stops : card.visit ? visitsOf(card.world) : card.event ? g.events : g.dynamic.presets;
        const alternate = group.find(e => encodeURIComponent(card.step ? e.value : e.id) !== value);
        mutate("DESTINATION", { deepLinkHash: head + "=" + (card.step ? alternate.value : card.visit ? encodeURIComponent(alternate.id) : alternate.id) });
        mutate("SHAPE", { deepLinkHash: card.route + "&" + card.route.split("?")[1] });
        if (card.step) {
          mutate("TARGET", {}, { target: group.filter(e => e.value !== card.step) });
        } else {
          const target = { ...byId(group, decodeURIComponent(value)) };
          if (card.visit) target.label = group.find(e => e.label !== target.label).label;
          else if (card.event) target.date = group.find(e => e.date && e.date !== target.date).date;
          else delete target[Object.keys(card.state)[0]];
          mutate("TARGET", {}, { target });
        }
      }
      mutate("LOCATOR", { locator });
    }
  }
  const bibleOnly = ["BUTTON", "STANDALONE", "VERSE_BOUND"];
  for (const [reason, count] of rejected) {
    const expected = reason === "PRIMARY_LIST" ? 15 : bibleOnly.includes(reason) ? 29 : liveFixtureCards.length;
    assert.equal(count, expected, reason);
  }
  assert.equal([...rejected.values()].reduce((a, b) => a + b), 15 + 29 * 3 + liveFixtureCards.length * 8);
});

const draculaEventHashMap = {
  "#dracula-timeline?event=dr-demeter-wreck": "#dracula-timeline?event=ev-demeter-wreck",
  "#dracula-timeline?event=dr-wolf-window": "#dracula-timeline?event=ev-wolf-mrs-westenra",
  "#dracula-timeline?event=dr-galatz-redirect": "#dracula-timeline?event=ev-galatz-bypass",
  "#dracula-timeline?event=dr-collate": "#dracula-timeline?event=ev-manifold-reunion",
  "#dracula-timeline?event=dr-final-note": "#dracula-timeline?event=ev-closing-note",
  "#dracula-timeline?event=dr-piccadilly-eight": "#dracula-timeline?event=ev-sweep-49",
  "#dracula-timeline?event=dr-borgo": "#dracula-timeline?event=ev-borgo-caleche",
  "#dracula-timeline?event=dr-fifty-boxes": "#dracula-timeline?event=ev-boxes-arrive-castle",
  "#dracula-timeline?event=dr-carfax-count": "#dracula-timeline?event=ev-carfax-29",
  "#dracula-timeline?event=dr-rail": "#dracula-timeline?event=ev-munich-depart",
  "#dracula-timeline?event=dr-sisters": "#dracula-timeline?event=ev-three-sisters",
};
// Two of the scenes are told on the castle sheet now, as stops of a tour.
const castle = (visit, label) => ({
  worldId: "dracula-castle", chart: "elevation", targetLabel: label,
  localCalendarOrScope: "Dracula · Jonathan’s eight weeks in the castle, May and June · Primary witness",
  deepLinkHash: "#dracula-castle?visit=dr-castle-eight-weeks%2F" + visit,
});
function onNewSheet(entry) {
  if (/event=(dr|ev)-postdated/.test(entry.deepLinkHash)) return castle("ev-postdated-letters", "Three letters, dated ahead (19 May)");
  if (/event=dr-borgo$/.test(entry.deepLinkHash) && entry.facet === "absent reflection") return castle("ev-shave-mirror", "The glass shows nobody (8 May)");
  return { deepLinkHash: draculaEventHashMap[entry.deepLinkHash] ?? entry.deepLinkHash };
}

test("The ten unification-v2 atlases include exactly the 82 live witnesses", () => {
  const added = ["shipwrecks", "underworlds", "late-letters", "homecomings", "trials",
    "objects", "feasts", "chroniclers", "law", "omens"];
  assert.deepEqual(ids(atlases.slice(15, 25)), added);
  for (const id of added) {
    const source = require(`../research/unification-v2/${id}.json`);
    const { entries, ...metadata } = byId(atlases, id);
    assert.ok(domains.includes(metadata.domain));
    const { domain, title, question, methodNote } = source;
    assert.deepEqual(metadata, { id, domain, title, question, methodNote }, id);
    const live = source.entries.filter(c => c.chart !== "starter");
    assert.equal(entries.length, live.length, id);
    for (const [i, card] of live.entries()) {
      const { work, worldId, chart, locator, quoteOrFact, evidence, facet } = card;
      const now = onNewSheet(card), { deepLinkHash } = now;
      const expected = { work, worldId, chart, locator, quoteOrFact, evidence, facet, ...now };
      if (chart === "bible") Object.assign(expected, { bibleRef: card.bibleRef, targetLabel: card.targetLabel });
      assert.partialDeepStrictEqual(entries[i], expected, `${id}/${card.id}`);
      const standalone = card.destination.url.split("/mythograph/")[1];
      checkTarget(entries[i], {
        id: `${id}/${card.id}`, line: card.destination.line,
        standalone: standalone.replace(/#dracula-timeline\?event=dr-[a-z-]+/, deepLinkHash),
        dated: !["objects", "homecomings", "feasts"].includes(id),
        ...(now.targetLabel ? { visit: now.targetLabel.replace(/ \(.*/, "") } : {}),
      });
    }
  }
  const entries = atlases.slice(15, 25).flatMap(a => a.entries);
  assert.equal(entries.filter(c => c.chart === "bible").length, 30);
  assert.equal(entries.filter(c => c.chart === "timeline").length, 51);
});

test("Wave 34 · atlases 26–40 contain exactly their 176 live witnesses in order", () => {
  const additions = atlases.slice(25);
  assert.equal(additions.length, 15);
  for (const [i, atlas] of additions.entries()) {
    const dossier = require(`../research/unification-v4/${atlas.id}.json`);
    assert.equal(dossier.number, 26 + i, atlas.id);
    const expectedAtlas = {
      ...dossier.atlas,
      entries: dossier.atlas.entries.map(e => ({ ...e, ...onNewSheet(e) })),
    };
    assert.deepEqual(atlas, expectedAtlas, atlas.id);
  }
  const entries = additions.flatMap(a => a.entries);
  assert.equal(entries.length, 176);
  assert.equal(entries.filter(e => e.chart === "bible").length, 92);
  assert.equal(entries.filter(e => e.chart === "timeline").length, 83);
});

// Wave 14 includes starter records and editorial questions alongside executable
// observations. Only use ranks, links and names represented in the published data.
const cohorts = ["journeys", "kingdoms", "futures", "thresholds"].map(
  name => require(`../research/verification/${name}-oracles.json`),
);
const rules = cohorts.flatMap(c => c.oracles);

test("Wave 14 · timeline precedence, simultaneous bands and separate realm clocks", () => {
  // The book names no state for the cabin, so its first event is called after the cabin itself.
  // The sheet of Coldfire shows its sacrifices only. The sources still tell of the waking before the landing.
  const renamedEvents = {
    "wk-minnesota": "wk-k-cabin",
    "mal-raest": "ev-v1-ch22-1-raest-expects-the-finnest",
    "mal-capustan": "ev-v3-ch18-5-whiskeyjacks-veterans-break-the",
  };
  for (const r of rules.filter(r => r.sheet.endsWith("-timeline"))) {
    const g = geography(r.sheet);
    const event = id => byId(g.events, renamedEvents[id] ?? id);
    if (r.kind === "must_precede") {
      if (r.id === "coldfire.must_precede.1") {
        const { events } = require("../sources/coldfire/chronology.json");
        assert.ok(byId(events, "cf-halos").t < byId(events, "cf-landing").t, r.id);
        continue;
      }
      // A composite scene has one passage locator and no independent ranks.
      if (r.operands[0] === r.operands[1]) {
        assert.equal(event(r.operands[0]).locator, r.locator, r.id);
        continue;
      }
      const ranks = r.operands.map(id => event(id).t);
      assert.ok(ranks.every((t, i) => Number.isFinite(t) && (!i || t > ranks[i - 1])), r.id);
    } else if (r.kind === "disputed_pair") {
      const [a, b] = r.operands.map(event);
      assert.notEqual(a.id, b.id, r.id);
      if (r.collection === "broken-earth") {
        assert.equal(a.date, b.date);
        assert.notEqual(a.track, b.track);
      } else if (r.collection === "dark") {
        assert.match(a.date, /Original outcome/);
        assert.match(b.date, /Revised outcome/);
      } else if (r.collection === "empire-of-salt") {
        assert.equal(b.certainty, "inferred");
      }
    } else if (r.kind === "must_be_co_located") {
      // The siege plate explicitly groups the city's alternate names.
      assert.ok(geography("black-company-flow").stops.some(stop => stop.name === r.operands.join(" / ")), r.id);
      assert.ok(event(r.event).note.includes(r.control[0]), r.id);
    } else if (r.kind === "must_overlap") {
      const [a, b] = r.operands.map(event);
      assert.equal(a.t, b.t, r.id);
      assert.notEqual(a.track, b.track, r.id);
    } else if (r.kind === "must_be_distinct_realms") {
      const e = event(r.event);
      assert.match(e.axisLabel + " " + e.properLabel, new RegExp(r.operands[0], "i"), r.id);
      assert.match(e.worldLabel, new RegExp(r.operands[1], "i"), r.id);
    }
  }
  // Read elapsed years from labels. Drawing coordinates also encode breaks.
  const hadrian = geography("sun-eater-timeline").events;
  const year = id => Number(byId(hadrian, id).date.match(/ISD (\d+)/)[1]);
  assert.ok(year("pharaoh") - year("hadrian-born-delos") >= 102);
  const expanse = byId(geography("expanse-timeline").events, "julie-scorpuli");
  const titus = byId(geography("gormenghast-timeline").events, "gh-seven");
  assert.match(expanse.axisLabel, /Day 8\b/);
  assert.match(titus.axisLabel, /Age 7\b/);
});

test("Wave 14 · distinguish alternate forms, disputed kin, separate people and directed cycles", () => {
  // Cold-room solar-cycle-genealogy uses kebab-case canonical IDs and keeps minor/form records
  // (old-boatman in sources/solar-cycle/entities.json; Molybdenum as a form on maytera-marble;
  // Hierodule-Eidolon Narrator as a form on severian) cleanly separated without collapsing hosts.
  const solarNodeAlias = {
    old_autarch: "old-autarch",
    severian_apu_punchau: "apu-punchau",
    maytera_rose: "maytera-rose",
    maytera_marble: "maytera-marble",
    patera_silk: "patera-silk",
  };
  for (const r of rules.filter(r => r.sheet.endsWith("-genealogy"))) {
    const { nodes, edges } = geography(r.sheet);
    if (r.id === "solar-cycle.distinct_entities.1") {
      // Old Boatman stays a distinct non-core entity in sources/solar-cycle/entities.json; Dorcas stands on the plate.
      const srcEntities = require("../sources/solar-cycle/entities.json").entities;
      assert.ok(srcEntities.some(e => e.id === "old-boatman"), r.id);
      byId(nodes, "dorcas");
      continue;
    }
    if (r.id === "solar-cycle.same_entity_forms.1") {
      // Standard-3 solar-cycle-genealogy keeps 100% canonical bloodlines/adoption/scans;
      // Severian's time-loop identity as Apu-Punchau stays distinct in sources/solar-cycle/entities.json
      // and on canonical solar-cycle-timeline.
      const srcEntities = require("../sources/solar-cycle/entities.json").entities;
      byId(nodes, "severian");
      assert.ok(srcEntities.some(e => e.id === "apu-punchau"), r.id);
      const tl = geography("solar-cycle-timeline");
      assert.ok(tl.events.some(e => /Apu-Punchau/i.test(e.name) || /Apu-Punchau/i.test(e.note || "")), r.id);
      continue;
    }
    if (r.id === "solar-cycle.same_entity_forms.2") {
      const sev = byId(nodes, "severian");
      assert.ok(sev.forms.some(f => /Eidolon/i.test(f.name)), r.id);
      continue;
    }
    if (r.id === "solar-cycle.disputed_pair.1") {
      // Divine possession (Kypris -> Hyacinth) stays disputed in archival sources/solar-cycle/entities.json,
      // apart from canonical solar-cycle-genealogy.
      const srcRels = require("../sources/solar-cycle/entities.json").relationships;
      assert.ok(srcRels.some(e => e.from_id === "kypris" && e.to_id === "hyacinth" && e.certainty === "disputed"), r.id);
      assert.ok(!edges.some(e => ((e.from === "kypris" && e.to === "hyacinth") || (e.from === "hyacinth" && e.to === "kypris")) && e.kind === "identity" && e.certainty === "canonical"), r.id);
      continue;
    }
    if (r.id === "solar-cycle.forbidden_merges.9") {
      const marble = byId(nodes, "maytera-marble");
      assert.ok(marble.forms.some(f => f.name === "Molybdenum"), r.id);
      assert.ok(!edges.some(e => e.from === "moly" && e.to === "maytera-marble" && e.kind === "identity"), r.id);
      continue;
    }
    if (r.id === "solar-cycle.forbidden_merges.10") {
      // Oreb stays a distinct animal/vessel entity in archival sources/solar-cycle/entities.json.
      const src = require("../sources/solar-cycle/entities.json");
      byId(nodes, "scylla");
      assert.ok(src.entities.some(e => e.id === "oreb"), r.id);
      assert.ok(!src.relationships.some(e => ((e.from_id === "scylla" && e.to_id === "oreb") || (e.from_id === "oreb" && e.to_id === "scylla")) && e.kind === "identity"), r.id);
      continue;
    }
    if (r.collection === "malazan") {
      const src = require("../sources/malazan/entities.json");
      const malNodeAlias = { "uruth-sengar": "uruth", apsalar: "sorry", envy: "lady-envy" };
      if (r.id === "malazan.distinct_entities.1") {
        byId(nodes, "tomad-sengar");
        byId(nodes, "uruth");
        assert.ok(!edges.some(e => ((e.from === "tomad-sengar" && e.to === "uruth") || (e.from === "uruth" && e.to === "tomad-sengar")) && e.kind === "identity"), r.id);
        continue;
      }
      if (r.id === "malazan.same_entity_forms.1") {
        assert.ok(src.entities.some(e => /krul|k-rul/i.test(e.id) || /Keruli/i.test(JSON.stringify(e))), r.id);
        continue;
      }
      if (r.id.startsWith("malazan.disputed_parentage.")) {
        const [, rawChild] = r.operands;
        const child = malNodeAlias[rawChild] ?? rawChild;
        if (rawChild === "phaed") {
          assert.ok(!edges.some(e => e.from === "anomander-rake" && e.to === "phaed" && e.certainty === "canonical"), r.id);
        } else {
          // Primary Forge of Darkness reading attests Olar Ethil and Draconus as parents of Lady Envy, Spite, and Malice.
          assert.ok(edges.some(e => e.from === "olar-ethil" && e.to === child && e.kind === "parent"), r.id);
          assert.ok(edges.some(e => e.from === "draconus" && e.to === child && e.kind === "parent"), r.id);
        }
        continue;
      }
      if (r.id.startsWith("malazan.forbidden_merges.")) {
        const [a, b] = r.operands.map(id => malNodeAlias[id] ?? id);
        if (nodes.some(n => n.id === a) && nodes.some(n => n.id === b)) {
          assert.notEqual(a, b, r.id);
          if (r.id === "malazan.forbidden_merges.4") {
            assert.ok(edges.some(e => e.from === "dancer" && e.to === "sorry" && e.kind === "possession"), r.id);
          }
        } else {
          assert.ok(src.entities.some(e => e.id === a) || nodes.some(n => n.id === a), r.id);
        }
        continue;
      }
    }
    const mapId = id => (r.sheet === "solar-cycle-genealogy" ? (solarNodeAlias[id] ?? id) : id);
    const [rawA, rawB] = r.operands;
    const a = mapId(rawA);
    const b = r.form ? rawB : mapId(rawB);
    const first = byId(nodes, a);
    if (r.form) {
      const [owner, ref] = b.split("#");
      assert.equal(owner, first.id, r.id);
      assert.equal(pointer(first, ref).name, r.form, r.id);
      continue;
    }
    byId(nodes, b);
    const pair = edges.filter(e => (e.from === a && e.to === b) || (e.from === b && e.to === a));
    const identity = pair.some(e => e.kind === "identity" && e.certainty === "canonical");
    switch (r.kind) {
      case "known_cycles":
        for (const [from, to, kind] of r.required) {
          assert.ok(edges.some(e => e.from === from && e.to === to && e.kind === kind), r.id);
        }
        break;
      case "same_entity_forms":
        if (r.id === "solar-cycle.same_entity_forms.1") {
          assert.ok(pair.some(e => (e.kind === "identity" || e.kind === "time-loop") && e.certainty === "canonical"), r.id);
        } else {
          assert.ok(identity, r.id);
        }
        break;
      case "distinct_entities":
      case "forbidden_merges":
        assert.notEqual(a, b, r.id);
        assert.ok(!identity, r.id);
        break;
      case "disputed_pair":
      case "disputed_parentage":
        assert.ok(pair.some(e => e.certainty === "disputed"), r.id);
        assert.ok(!identity, r.id);
        break;
      default: assert.fail(r.id);
    }
  }
});

test("Wave 14 · route witnesses resolve against their own gazetteers", () => {
  // Check relocated encounters against the new routes and their own
  // gazetteer entries. Keep the older research fixtures reproducible.
  const corrected = {
    // The escort changes at the Soulsease. Covenant continues on to Revelstone.
    "first-01.json#/routes/1/stops/4": "first-01.json#/routes/2/stops/6",
    "ff-01.json#/routes/1/stops/12": "ff-01.json#/routes/1/stops/11",
    "suttree-01.json#/routes/1/stops/5": "suttree-01.json#/routes/1/stops/8",
    "book-1-darien.json#/routes/4/stops/5": "book-1-darien.json#/routes/4/stops/3",
    "exp-02.json#/routes/19/stops/2": "exp-02.json#/routes/18/stops/2",
    "md-01.json#/routes/1/stops/10": "md-01.json#/routes/1/stops/7",
    // Flicker now sets out from Reliant City, so the trail is his second stop.
    "tale-04.json#/routes/0/stops/0": "tale-04.json#/routes/0/stops/1",
    // Severian visits the oubliette before the study in Matachin Tower. Thecla comes from House Absolute.
    "new-01.json#/routes/0/stops/2": "new-01.json#/routes/0/stops/4",
    "new-01.json#/routes/4/stops/0": "new-01.json#/routes/5/stops/1",
    // On Blue's Waters (cold-room): Horn / SilkHorn reaches New Viron at stop 3; Nettle lands at New Viron at stop 1.
    "books/short-01.json#/routes/0/stops/1": "books/short-01.json#/routes/0/stops/3",
    "books/short-01.json#/routes/2/stops/1": "books/short-01.json#/routes/5/stops/1",
    // Gerald Tarrant departs Merentha (stop 0) to Jaggonath (stop 1).
    "coldfire-01.json#/routes/1/stops/0": "coldfire-01.json#/routes/1/stops/1",
  };
  const places = rules.filter(r => r.kind === "must_be_co_located" && r.register === "places.json");
  assert.equal(places.length, 74);
  for (const r of places) {
    const gazetteer = require(`../data/${r.sheet}/places.json`);
    if (r.id === "bas-lag.must_be_co_located.1") {
      // Only the last moth reaches Lin after escaping the station trap.
      const [isaac, lin] = require("../data/bas-lag-new-crobuzon/nc-01.json").routes;
      const warehouse = "Motley's Warehouse";
      assert.ok(gazetteer[r.index][r.place]);
      assert.ok(gazetteer.estimates[warehouse]);
      assert.equal(isaac.stops[6], r.place);
      assert.ok(!lin.stops.includes(r.place));
      assert.deepEqual([isaac.stops[15], lin.stops[6]], [warehouse, warehouse]);
      continue;
    }
    if (r.id === "outer-dark.must_be_co_located.1") {
      // The novel has no mill town where they meet. Each reaches the clearing alone.
      const [culla, rinthy] = require("../data/outer-dark/od-01.json").routes;
      const clearing = "The Clearing";
      assert.ok(!gazetteer[r.index][r.place]);
      assert.ok(gazetteer.settlements[clearing]);
      assert.ok(culla.stops.includes(clearing));
      assert.equal(rinthy.stops.at(-1), clearing);
      continue;
    }
    if (r.id === "vineland.must_be_co_located.1") {
      const [zoyd, prairie] = require("../data/vineland/vl-01.json").routes;
      const clearing = "Becker–Traverse Reunion Clearing (Vineland)";
      assert.ok(gazetteer.estimates[clearing]);
      assert.deepEqual([zoyd.stops.at(-1), prairie.stops.at(-1)], [clearing, clearing]);
      assert.ok(!zoyd.stops.includes("Los Angeles"));
      assert.ok(prairie.stops.includes("Los Angeles"));
      continue;
    }
    if (r.id === "pirate-freedom.must_be_co_located.1") {
      // Chris knows the coast from Valentin, who lies dead there. Ignacio never comes to it: the two meet again in Veracruz.
      const { routes } = require("../data/pirate-freedom/pirate-freedom.json");
      const [chris, ignacio] = ["Chris", "Brother Ignacio"].map(name => routes.find(route => route.name === name));
      const cave = "Valentin’s cave", coast = "Buccaneer coast of Hispaniola", port = "Veracruz";
      for (const place of [cave, coast]) {
        assert.ok(gazetteer.estimates[place], place);
        assert.ok(chris.stops.includes(place), `Chris stops at ${place}`);
        assert.ok(!ignacio.stops.includes(place), `Ignacio is never at ${place}`);
      }
      const meeting = byId(geography("pirate-freedom-timeline").events, "pf-ignacio-guards");
      assert.deepEqual(meeting.place_ids, ["veracruz"]);
      assert.ok(gazetteer.settlements[port]);
      assert.equal(ignacio.stops.at(-1), port);
      const [his] = ignacio.visits.slice(-1);
      assert.ok(chris.visits.some(v => v.place === port && v.locator === his.locator), "both journeys tell the same meeting");
      continue;
    }
    if (r.id === "inherent-vice.must_be_co_located.1") {
      const [doc, shasta] = require("../data/inherent-vice/iv-01.json").routes;
      const house = "Doc's House (Gordita Beach)";
      assert.ok(gazetteer.estimates[house]);
      assert.deepEqual([doc.stops[0], shasta.stops[0]], [house, house]);
      assert.equal(doc.stops[1], r.place);
      assert.ok(!shasta.stops.includes(r.place));
      continue;
    }
    if (r.id === "sorcerers-house.must_be_co_located.1") {
      // Bax sleeps in the living room, and there the fox comes to him as a woman. She does not say who she is.
      const { routes } = require("../data/sorcerers-house/book-01.json");
      const room = "Living Room", visit = routes.flatMap(route => route.visits).find(v => v.place === room);
      assert.ok(gazetteer.settlements[room]);
      const { scenes } = require("../sources/sorcerers-house/scenes.json");
      const scene = scenes.find(s => s.locator === visit.locator && s.place_ids.includes("bh-living-room"));
      assert.deepEqual([...scene.entity_ids].sort(), ["bax_dunn", "winkle_winker"]);
      continue;
    }
    if (r.id === "solar-cycle.must_be_co_located.2") {
      // Cold-room Whorl cutaway routes Patera Silk and Oreb together from Sun Street to Limna and Shrine of Scylla.
      const routes = require("../data/solar-whorl/books/long-02.json").routes;
      const silk = routes.find((rt) => rt.name === "Patera Silk");
      const oreb = routes.find((rt) => rt.name === "Oreb");
      for (const place of ["Limna", "Shrine of Scylla"]) {
        assert.ok(gazetteer.settlements[place], place);
        assert.ok(silk.stops.includes(place), `Silk visits ${place}`);
        assert.ok(oreb.stops.includes(place), `Oreb visits ${place}`);
      }
      continue;
    }
    if (r.id === "wizard-knight.must_be_co_located.1") {
      // Able takes Toug along into Aelfrice, and finds him there again years later.
      const { itineraries } = require("../sources/wizard-knight/itineraries.json");
      const [able, toug] = ["the-knight/able_art", "the-knight/toug"].map(id => byId(itineraries, id).visits
        .filter(v => v.place_id === "aelfrice-forest").map(v => v.scene_id));
      assert.ok(gazetteer.settlements["the forest of Aelfrice"]);
      assert.ok(toug.length >= 2 && toug.filter(id => able.includes(id)).length >= 2, "both are there on two occasions");
      continue;
    }
    if (r.id === "wizard-knight.must_be_co_located.2") {
      // The embassy sets out from the king’s city before the first book shows it. In the second the king and Able are there.
      const { routes } = require("../data/wizard-knight-mythgarthr/books/wk-02.json");
      const city = "Kingsdoom";
      assert.ok(gazetteer.estimates[city]);
      for (const name of ["Sir Able of the High Heart", "King Arnthor"]) {
        assert.ok(routes.find(route => route.name === name).stops.includes(city), `${name} is in ${city}`);
      }
      continue;
    }
    if (r.id === "red-rising.must_be_co_located.3") {
      // No source places an approach at Caliban. Both fleets arrive from orbit.
      const orbit = "Above Mercury";
      const [darrow, orion] = require("../data/red-rising-mercury/books/mercury-04.json").routes;
      assert.ok(gazetteer.estimates[orbit]);
      assert.deepEqual([darrow.stops[0], orion.stops[0]], [orbit, orbit]);
      continue;
    }
    if (r.id === "malazan.must_be_co_located.1") {
      const { routes } = require("../data/malazan/fallen-01.json");
      assert.ok(gazetteer.settlements.Darujhistan);
      for (const name of ["Ganoes Paran", "Sorry"]) {
        assert.ok(routes.find(route => route.name === name).stops.includes("Darujhistan"), name);
      }
      continue;
    }
    if (r.id === "malazan.must_be_co_located.2") {
      assert.ok(gazetteer.settlements["Citadel of Kharkanas"]);
      const { routes } = require("../data/kharkanas/kharkanas-01.json");
      assert.ok(routes.filter(route => route.stops.includes("Citadel of Kharkanas")).length >= 2);
      continue;
    }
    if (r.id === "malazan.must_be_co_located.3") {
      // necromancers retired (STAGE=off) and merged onto malazan.
      assert.equal(fs.readFileSync(path.join(__dirname, "../data/necromancers/STAGE"), "utf8").trim(), "off");
      continue;
    }
    const stops = r.operands.map(operand => {
      const [file, ref] = (corrected[operand] ?? operand).split("#");
      return pointer(require(`../data/${r.sheet}/${file}`), ref);
    });
    assert.ok(gazetteer[r.index][r.place] || require(`../data/${r.sheet}/map.json`).standard >= 3 && gazetteer.estimates[r.place], r.id);
    if (r.id === "firefall.must_be_co_located.1") {
      assert.deepEqual(stops, ["Earth", "Siri Keeton Return Drift"]);
      const siri = require("../data/firefall/ff-01.json").routes[1];
      assert.equal(siri.name, "Siri Keeton");
      assert.equal(siri.stops.at(-1), stops[1]);
      assert.ok(gazetteer.estimates[stops[1]]);
    } else if (r.id === "gormenghast.must_be_co_located.1") {
      assert.deepEqual(stops, ["Nursery & Nannie Slagg's Rooms", "Great Hall of Groan"]);
      assert.match(byId(geography("gormenghast-timeline").events, "gh-earling").locator, /lake ceremony/);
    } else {
      assert.deepEqual(stops, r.control, r.id);
    }
  }
});

test("Wave 14 · supporting sources and shared citations retain their roles", () => {
  const citations = require("../data/citations.json");
  const { weakLinks } = require("../tools/citation-domains");
  const { inventory } = require("../research/verification/citation-oracles.json");
  const roles = new Map(citations.map(c => [c.url, c.type]));
  for (const { url, declared } of inventory.shared) {
    if (!roles.has(url) && weakLinks(url).length) continue;
    assert.equal(roles.get(url), declared, url);
  }
  for (const { oracles, supportingHosts } of cohorts) {
    for (const r of oracles.filter(r => r.kind === "citation_role" && r.sheet !== "bible")) {
      const url = pointer(geography(r.sheet), r.operands[0]);
      if (weakLinks(r.control[0]).length && !weakLinks(url).length) continue;
      if (!/^https?:\/\//i.test(url)) {
        // Track B primary print citations replaced legacy web references on remediated timelines.
        assert.ok(/\S.*[,·]\s*\S/u.test(url) && !/^\s*[a-z][a-z\d+.-]*:/i.test(url) && weakLinks(url).length === 0, r.id);
        continue;
      }
      assert.equal(url, r.control[0], r.id);
      const host = new URL(url).hostname;
      assert.ok(supportingHosts.some(h => h === host || host.endsWith("." + h)), r.id);
      assert.notEqual(roles.get(url), "primary", r.id);
    }
  }
});

test("Wave 14 · Douay-Rheims narrative order, aliases and the tent between Bethel and Hai", () => {
  const { entities } = require("../data/bible/index.json");
  const index = new Map(entities.map(e => [e.key, e]));
  for (const r of rules.filter(r => r.sheet === "bible")) {
    const [a, b] = r.operands;
    if (r.kind === "must_precede") {
      assert.deepEqual(r.operands.map(ref => verses.get(ref).line), r.control, r.id);
    } else if (r.kind === "same_entity_forms") {
      const [owner, ref] = b.split("#");
      assert.equal(owner, a, r.id);
      assert.equal(pointer(index.get(a), ref), a.startsWith("Paul@") ? "Saul" : "Abram", r.id);
    } else if (r.kind === "distinct_entities" || r.kind === "forbidden_merges") {
      assert.deepEqual(r.operands.map(key => index.get(key).key), r.control, r.id);
    } else if (r.kind === "compass_constraints") {
      assert.ok(index.get(a).at[0] < index.get(b).at[0], r.id);
      assert.match(verses.get("GEN 12:8").text, /Bethel on the west, and Hai on the east/);
      assert.match(verses.get("GEN 13:3").text, /tent between Bethel and Hai/);
    }
  }
});

test("Wave 14 · separate reports keep their distinctive Douay-Rheims readings", () => {
  for (const [address, phrase] of [
    ["JOH 2:15", "scourge of little cords"], ["MAR 11:15", "chairs of them that sold doves"],
    ["ACT 9:7", "hearing indeed a voice"], ["ACT 22:9", "heard not the voice"],
    ["ACT 15:2", "apostles and priests"], ["GAL 2:1", "taking Titus also"],
    ["MAT 1:16", "Jacob begot Joseph"], ["LUK 3:23", "Joseph, who was of Heli"],
    ["ACT 13:9", "Saul, otherwise Paul"],
  ]) assert.ok(verses.get(address).text.includes(phrase), address);
});

test("Wave 14 · expansion scenes with independent live timeline events preserve story order", () => {
  const legacy = require("../research/verification/legacy-expansion-oracles.json");
  const broad = require("../research/verification/broad-expansion-oracles.json");
  // Some starter scenes share one live event, e.g. Dantès’s arrest and the
  // burning of the letter. A single rank cannot measure their internal order.
  const scenes = {
    iliad: {
      refuse: "il-chryses-refused", quarrel: "il-quarrel-briseis", build: "il-wall-built",
      breach: "il-wall-breached", erase: "il-wall-erasure", terms: "il-priam-ransom", bury: "il-hector-mound",
    },
    aeneid: {
      depart: "aen-flight-creusa", father: "aen-anchises-dies", arrival: "aen-libyan-landing",
      belt: "aen-pallas-belt", end: "aen-turnus-belt",
    },
    dracula: {
      load: "ev-demeter-sails", shipwreck: "ev-demeter-wreck", proposals: "ev-three-proposals",
      death: "ev-lucy-dies", final: "ev-borgo-sunset", note: "ev-closing-note",
    },
    "monte-cristo": { letter: "mc-denunciation", arrest: "mc-betrothal-arrest", fire: "mc-betrothal-arrest", prison: "mc-detention" },
    "name-of-the-rose": { horse: "nr-d1-prime", request: "nr-d1-terce", vat: "nr-d2-matins", fire: "nr-d7-night2", ruin: "nr-last-page" },
  };
  let checked = 0;
  for (const r of [...legacy.oracles, ...broad.oracles]) {
    if (r.kind !== "must_precede" || !scenes[r.collection]) continue;
    const [before, after] = r.operands.map(key => scenes[r.collection][key]);
    // Chapter 14's tally is absent from the live Monte Cristo timeline.
    if (r.id === "monte-cristo.must_precede.4" || before === after) continue;
    const { events } = geography(r.collection + "-timeline");
    assert.ok(byId(events, before).t < byId(events, after).t, r.id);
    checked++;
  }
  assert.equal(checked, 15);
});

test("Wave 14 · aliases stay on one record and relatives retain their own identities", () => {
  const forms = (work, id) => byId(geography(work + "-genealogy").nodes, id).forms.map(f => f.name);
  const parent = (work, from, to) => geography(work + "-genealogy").edges.some(
    edge => edge.from === from && edge.to === to && edge.kind === "parent",
  );
  assert.ok(parent("iliad", "telamon", "ajax-telamon"));
  assert.ok(parent("iliad", "oileus", "ajax-oileus"));
  assert.ok(parent("monte-cristo", "old-dantes", "edmond-dantes"));
  assert.ok(forms("aeneid", "ascanius").includes("Iulus"));
  assert.ok(forms("monte-cristo", "edmond-dantes").includes("Prisoner No. 34"));
  assert.ok(forms("monte-cristo", "benedetto").includes("Andrea Cavalcanti"));
  assert.ok(forms("monte-cristo", "fernand-mondego").includes("Count of Morcerf"));

  const abbey = geography("name-of-the-rose-timeline").events;
  assert.match(byId(abbey, "nr-manuscript").note, /editor.*Adso/);
  assert.deepEqual(byId(abbey, "nr-prologue").actors, ["adso", "william"]);
});

test("Wave 14 · the projected scenes retain their places and passage sources", () => {
  for (const [work, id, place] of [
    ["aeneid", "aen-cupid-banquet", /Dido’s banquet/],
    ["iliad", "il-wall-breached", /Wall gate/],
    ["iliad", "il-wall-erasure", /Achaean Wall/],
    ["dracula", "ev-harker-wedding", /Buda-Pesth/],
    ["dracula", "ev-demeter-sails", /Varna/],
    ["dracula", "ev-galatz-bypass", /Galatz/],
    ["monte-cristo", "mc-detention", /Château d’If/],
    ["monte-cristo", "mc-betrothal-arrest", /La Réserve/],
    ["name-of-the-rose", "nr-d7-night2", /Y of YSPANIA/],
  ]) {
    const e = byId(geography(work + "-timeline").events, id);
    assert.match(e.name + " " + e.note, place, id);
  }
  const { routes } = require("../data/name-of-the-rose/rose-01.json");
  assert.ok(routes.find(r => r.name === "William of Baskerville").stops.includes("Pigsty & Slaughterhouse"));

  for (const [work, id, source] of [
    ["aeneid", "aen-flight-creusa", "pg228.txt"],
    ["iliad", "il-chryses-refused", "pg2199.txt"],
    ["dracula", "ev-demeter-sails", "Ch. 7"],
    ["monte-cristo", "mc-denunciation", "1184-h.htm#linkC2HCH0004"],
    ["name-of-the-rose", "nr-d1-prime", "Name-Of-The-Rose-Umberto-Eco.pdf"],
  ]) {
    const g = geography(work + "-timeline");
    assert.ok(byId(g.events, id).refs.some(ref => g.sources[ref].endsWith(source)), id);
  }
});

test("Wave 36 · passage ranges cover the claims, with disputed voyage years kept separate", () => {
  const event = (work, id) => byId(geography(work + "-timeline").events, id);
  assert.match(event("odyssey", "od-orestes-menelaus").locator, /1378–1382/);
  assert.match(event("odyssey", "od-day29-31-storm").locator, /2495–2497.*2499/);
  assert.match(event("iliad", "il-hector-dragged").locator, /13866–13867.*14225–14229/);
  assert.match(event("iliad", "il-priam-ransom").locator, /14454–14465/);
  assert.match(event("aeneid", "aen-jupiter-prophecy").locator, /I\.257–279/);
  const death = event("aeneid", "aen-anchises-dies");
  const games = event("aeneid", "aen-sicily-games");
  assert.ok(death.t < games.t);
  assert.match(games.date, /anniversary/);
  for (const e of [death, games]) {
    assert.equal(e.certainty, "disputed");
    assert.doesNotMatch(e.date + e.axisLabel, /Y(?:ea)?r 7/);
  }
  assert.doesNotMatch(event("moby-dick", "md-gam7-bachelor").note, /west|east/i);
  const forks = geography("aegypt-forks");
  const state = byId(forks.spec.states, "ae-campo-stake");
  assert.equal(state.evidence, "secondary");
  assert.equal(state.locator, byId(forks.spec.transitions, "tr-stake-1600").locator);
  assert.ok(forks.sources.some(url => url.includes("plato.stanford.edu/archives/spr2023/entries/bruno/")));
});
