const test = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const path = require("node:path");
const { lintCanon } = require("../tools/lint-canon");

function fixture() {
  return {
    chapters: { ACT: [2] },
    worlds: [
      {
        id: "tree",
        geography: {
          chart: "genealogy", nodes: [{ id: "a" }, { id: "b" }],
          unions: [{ partners: ["a", "b"], children: ["a"] }], edges: [{ from: "a", to: "b" }],
        },
        books: [{ sources: ["witness"], routes: [{ refs: [0] }] }],
      },
      {
        id: "clock",
        geography: {
          chart: "timeline", tracks: [{ id: "rail" }], events: [{ id: "birth", track: "rail", actors: ["child"] }],
          dynamic: { actors: [{ id: "child", trackId: "rail" }], presets: [{ id: "first", actor: "child", trackIds: ["rail"] }] },
        },
      },
    ],
    comparisons: { atlases: [{ id: "kin", entries: [
      { chart: "timeline", worldId: "clock", deepLinkHash: "#clock?event=birth" },
      { chart: "genealogy", worldId: "tree", deepLinkHash: "#tree?node=a" },
    ] }] },
    tours: { tours: [{ id: "start", stops: [
      { kind: "timeline", id: "date", worldId: "clock", deepLinkHash: "#clock?preset=first" },
      { kind: "bible", id: "verse", bibleRef: { code: "ACT", cv: "1:2" }, deepLinkHash: "#bible/ACT/1:2" },
    ] }] },
  };
}

test("the read-only CLI audits the live collection, comparisons and tours", () => {
  const cli = path.join(__dirname, "../tools/lint-canon.js");
  const [, sheets] = /^(\d+) sheets, 0 errors/m.exec(execFileSync(process.execPath, [cli], { encoding: "utf8" })) || [];
  assert.ok(sheets >= 773, sheets + " sheets without an error");
});

test("diagnostics identify the source list, union, edge and timeline with broken references", () => {
  const corpus = fixture();
  assert.deepEqual(lintCanon(corpus), []);
  const [tree, clock] = corpus.worlds;
  tree.books[0].routes[0].refs.push(1);
  tree.geography.nodes[0].refs = [-1];
  tree.geography.unions[0] = { partners: ["a", "lost"], children: ["lost"] };
  tree.geography.edges[0] = { from: "lost", to: "lost" };
  const g = clock.geography;
  g.links = [{ from: "birth", to: "gone" }];
  g.events[0].actors = ["gone"];
  g.events[0].track = "gone";
  g.dynamic.presets[0] = { id: "first", trackIds: ["gone"], actor: "gone", eventId: "gone" };
  const report = lintCanon(corpus).join("\n");
  assert.match(report, /tree\.books\[0\]\.routes\[0\]\.refs\[1\] dangling index 1/);
  assert.match(report, /tree\/geography.json.nodes\[0\].refs\[0\] dangling index -1/);
  for (const key of ["partners", "children", "from", "to"]) assert.ok(report.includes(key + " unknown node lost"));
  for (const key of ["actor", "track", "event"]) {
    assert.match(report, new RegExp("clock/.*presets.*unknown " + key + " gone"));
  }
  assert.match(report, /links.*unknown event gone/);
  assert.match(report, /events.*unknown track gone/);
  assert.match(report, /events.*unknown actor gone/);
});

test("offers, valuations and claims stay unposted even with amounts and counterparties", () => {
  const corpus = fixture();
  const entries = ["transfer", "offer", "valuation", "claim"].map(kind =>
    ({ id: kind, kind, actor: "A", object: "B", amount: 2, asset: "gold", unit: "talent" }));
  corpus.worlds.push({ id: "gold", geography: { chart: "diagram", archetype: "ledger", spec: { entries } } });
  assert.deepEqual(lintCanon(corpus), []);
  for (const e of entries) e.posted = true;
  const errors = lintCanon(corpus);
  assert.equal(errors.length, 3);
  for (const kind of ["offer", "valuation", "claim"]) assert.ok(errors.some(e => e.includes(kind + " cannot post")));
});

test("raw offsets distinguish unavailable cells from measured zero before sorting or rounding", () => {
  const corpus = fixture();
  const spec = { units: [{ id: "gap", unavailable: true }, { id: "read", tokenCount: 3 }],
    cells: [{ unitId: "gap" }, { unitId: "read", exactOffsets: [] }] };
  corpus.worlds.push({ id: "words", geography: { chart: "diagram", archetype: "concordance", spec } });
  assert.deepEqual(lintCanon(corpus), []);
  spec.cells[0].exactOffsets = [0];
  assert.match(lintCanon(corpus)[0], /gap.*unavailable unit has exactOffsets/);
  delete spec.cells[0].exactOffsets;
  for (const offsets of [[-1], [1.5], [3], [1, 1], [2, 0]]) {
    spec.cells[1].exactOffsets = offsets;
    assert.match(lintCanon(corpus)[0], /read.*exactOffsets.*invalid offset/);
  }
  corpus.worlds.at(-1).geography.spec = { rows: [{ id: "ch", tokens: 3, positions: [{ term: "coin", offsets: [0, 3] }] }] };
  assert.match(lintCanon(corpus)[0], /ch.coin.offsets.*invalid offset/);
});

test("bad comparison and tour destinations fail at the exact card or stop", () => {
  const corpus = fixture();
  const [event, node] = corpus.comparisons.atlases[0].entries;
  const [preset, bible] = corpus.tours.tours[0].stops;
  event.deepLinkHash = "#clock?event=ghost";
  node.deepLinkHash = "#tree?node=ghost";
  preset.deepLinkHash = "#clock?preset=ghost";
  bible.bibleRef.cv = "1:3";
  bible.deepLinkHash = "#bible/ACT/1:3";
  const report = lintCanon(corpus).join("\n");
  assert.match(report, /kin\[0\].*unknown event ghost/);
  assert.match(report, /kin\[1\].*unknown node ghost/);
  assert.match(report, /start\/date.*unknown preset ghost/);
  assert.match(report, /start\/verse.*invalid bibleRef/);
  event.worldId = "absent";
  assert.match(lintCanon(corpus)[0], /unknown worldId absent/);
});

test("diagram item links address real scene hotspots", () => {
  const corpus = fixture();
  const id = "odyssey-itinerary";
  corpus.worlds.push({ id, geography: require("../data/odyssey-itinerary/geography.json") });
  const stop = { id: "land", kind: "diagram", worldId: id, deepLinkHash: "#odyssey-itinerary?item=scheria-sighting" };
  corpus.tours.tours[0].stops.push(stop);
  assert.deepEqual(lintCanon(corpus), []);
  stop.deepLinkHash = "#odyssey-itinerary?item=missing";
  assert.match(lintCanon(corpus)[0], /land.*unknown item missing/);
});

// Replay the six false negatives from research/audit-v3 independently.
// Clone the actual records so a passing check cannot rely on another defect.
function auditFixture() {
  const names = ["moby-dick-concordance", "iliad-ledger", "odyssey-timeline", "odyssey-genealogy", "mrs-dalloway-mandala"];
  const worlds = names.map(id => ({ id, geography: require(`../data/${id}/geography.json`) }));
  const { tours } = require("../data/tours.json");
  const { atlases } = require("../data/comparisons.json");
  const stops = tours.find(t => t.id === "t01").stops.filter(s => ["r03", "r04"].includes(s.id));
  const entries = atlases.find(a => a.id === "calendar").entries.filter(e => e.worldId === "mrs-dalloway-mandala");
  return structuredClone({
    worlds, chapters: {},
    tours: { tours: [{ id: "t01", stops }] },
    comparisons: { atlases: [{ id: "calendar", entries }] },
  });
}

for (const [name, damage, message] of [
  ["nearOffset", f => { f.chapter.positions.find(p => p.term === "white").offsets = [1013]; }, /ch-96\.positions offsets disagree/],
  ["badDigest", f => { f.chapter.sha256 = "0".repeat(64); }, /ch-96\.sha256 disagrees/],
  ["missingPredecessor", f => { f.loan.predecessor = "missing"; }, /e5-loan predecessor missing/],
  ["eventTypo", f => { f.event.deepLinkHash = f.event.deepLinkHash.replace("event=", "evnet="); }, /t01\/r03.*unknown timeline parameter evnet/],
  ["badDepth", f => { f.cone.deepLinkHash = f.cone.deepLinkHash.replace("depth=1", "depth=oops"); }, /t01\/r04.*invalid depth oops/],
  ["fractionalStep", f => { f.clock.deepLinkHash += ".5"; }, /calendar.*invalid step 930\.5/],
]) {
  test("audit-v3 rejects " + name + " in isolation", () => {
    const corpus = auditFixture();
    assert.deepEqual(lintCanon(corpus), []);
    const [melville, iliad] = corpus.worlds;
    const [event, cone] = corpus.tours.tours[0].stops;
    damage({
      chapter: melville.geography.spec.rows.find(r => r.id === "ch-96"),
      loan: iliad.geography.spec.entries.find(e => e.id === "e5-loan"),
      clock: corpus.comparisons.atlases[0].entries[0],
      event, cone,
    });
    const errors = lintCanon(corpus);
    assert.equal(errors.length, 1, errors.join("\n"));
    assert.match(errors[0], message);
  });
}

test("valid IDs cannot point to the same or a later ledger entry", () => {
  const corpus = auditFixture();
  const loan = corpus.worlds[1].geography.spec.entries.find(e => e.id === "e5-loan");
  for (const predecessor of ["e5-loan", "e5-armor-stripped"]) {
    loan.predecessor = predecessor;
    assert.match(lintCanon(corpus)[0], /e5-loan predecessor .* earlier entry/);
  }
});

test("the clock rejects off-tick integers and the cone rejects clamped depths", () => {
  const corpus = auditFixture();
  const clock = corpus.comparisons.atlases[0].entries[0];
  clock.deepLinkHash = "#mrs-dalloway-mandala?step=931";
  const cone = corpus.tours.tours[0].stops[1];
  cone.deepLinkHash = cone.deepLinkHash.replace("depth=1", "depth=9");
  const errors = lintCanon(corpus).join("\n");
  assert.match(errors, /invalid step 931/);
  assert.match(errors, /invalid depth 9/);
});

test("visit links must resolve to an event or a selectable diagram item, including on later sheets", () => {
  const corpus = fixture();
  const links = [
    { label: "Birth", hash: "#clock?event=birth" },
    { label: "Journal", hash: "#piranesi-concordance?item=j2-excised" },
  ];
  corpus.worlds[0].books[0].routes[0].visits = [{ id: "pages/return", links }];
  corpus.worlds.push({ id: "piranesi-concordance", geography: require("../data/piranesi-concordance/geography.json") });
  assert.deepEqual(lintCanon(corpus), []);
  links[0].hash = "#clock?event=ghost";
  links[1].hash = "#piranesi-concordance?item=missing";
  const errors = lintCanon(corpus).join("\n");
  assert.match(errors, /pages\/return.links\[0\].*unknown event ghost/);
  assert.match(errors, /pages\/return.links\[1\].*unknown item missing/);
  links[0].hash = "#other?event=lost";
  assert.match(lintCanon(corpus)[0], /unknown worldId other/);
});

test("public steps use the original scene identifiers after a journal becomes an inset", () => {
  const corpus = fixture();
  const worldId = "piranesi-concordance";
  corpus.worlds.push({ id: worldId, geography: require("../data/piranesi-concordance/geography.json") });
  const card = { chart: "diagram", worldId };
  corpus.comparisons.atlases[0].entries.push(card);
  for (const step of [0, 1, 7]) {
    card.deepLinkHash = "#" + worldId + "?step=" + step;
    assert.deepEqual(lintCanon(corpus), []);
  }
  card.deepLinkHash = "#" + worldId + "?step=8";
  assert.match(lintCanon(corpus)[0], /invalid step 8/);
});

test("board item links activate focus-only marks the same way the reader does", () => {
  const corpus = fixture();
  const worldId = "kebra-nagast";
  corpus.worlds.push({ id: worldId, geography: require("../data/kebra-nagast/geography.json") });
  const links = [{ label: "What Zadok remembers", hash: "#kebra-nagast?item=recall" }];
  corpus.worlds[0].books[0].routes[0].visits = [{ id: "priest/recall", links }];
  assert.deepEqual(lintCanon(corpus), []);
  links[0].hash = "#kebra-nagast?item=missing";
  assert.match(lintCanon(corpus)[0], /priest\/recall\.links\[0\].*unknown item missing/);
});
