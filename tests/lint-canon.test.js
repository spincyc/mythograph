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
  assert.match(execFileSync(process.execPath, [cli], { encoding: "utf8" }), /^228 sheets, 0 errors/m);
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
