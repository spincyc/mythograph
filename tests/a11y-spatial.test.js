const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { compile } = require("../tools/data");
const { minifyJS } = require("../tools/build");
const diagram = require("../atlas/render/diagram");
const { hitSummary, sheetSummary, stopSummary, viewSummary } = require("../atlas/reader/a11y");
const { fixtures } = require("../research/ux-v2/a11y-spatial.json");
const { worlds } = compile();
const sheet = id => worlds.find(w => w.id === id);

test("positions compare only the same panel, and route ordinals distinguish return visits", () => {
  const w = sheet("aegypt");
  const place = "St. Paul, Minnesota";
  const route = { name: "Journey", stops: [place, "Albany", place] };
  assert.equal(stopSummary(w, place, route, 2),
    "Journey. Stop 3 of 3. St. Paul, Minnesota. city. Mapped landmark. Drawn left of Albany.");
  assert.match(stopSummary(w, place, route, 0), /Stop 1 of 3/);
  const divided = { ...w, geography: { ...w.geography, panels: { x: [200] } } };
  assert.doesNotMatch(stopSummary(divided, place, route, 2), /Drawn/);
  const stars = { name: "Journey", stops: ["Kaitain", "Arrakis (Rakis)"] };
  assert.match(stopSummary(sheet("dune-imperium"), stars.stops[1], stars, 1),
    /Arrakis \(Rakis\)\. Estimated chart position\. Drawn below and right of Kaitain\./);
  assert.equal(stopSummary(sheet("babel"), "The Basement"), fixtures.find(f => f.id === "elevation").expected);
});

test("a repeated stop speaks the evidence for the selected occurrence only", () => {
  const route = {
    name: "Return", stops: ["Albany", "Albany"],
    visits: [
      { label: "First sight", locator: "I", note: "The door is closed." },
      { label: "Welcome", locator: "II", note: "A host opens the door." },
    ],
  };
  const spoken = stopSummary(sheet("aegypt"), "Albany", route, 1);
  assert.match(spoken, /Stop 2 of 2\. Welcome\. II\. A host opens the door\./);
  assert.doesNotMatch(spoken, /First sight|closed/);
});

test("local dates, reading positions and evidence stay separate, including zero and disputed dates", () => {
  const g = sheet("aegypt-timeline").geography;
  const event = g.events[0];
  assert.equal(hitSummary(g, { event }), fixtures.find(f => f.id === "timeline").expected + " Local calendar " + g.calendar + ".");
  const changed = { ...event, date: 0, altDate: "Midwinter", readingOrder: 0, certainty: "disputed" };
  assert.match(hitSummary(g, { event: changed }),
    /Local date 0\. Alternate date Midwinter\. Reading position 0\. Evidence disputed\./);
  assert.match(hitSummary(g, { event: { name: "A missing date" } }), /Local date unavailable/);
  const family = sheet("aeneid-genealogy").geography;
  const [fromNode] = family.nodes;
  assert.match(hitSummary(family, { node: fromNode }), /Jupiter.*Olympian.*Evidence canonical.*Books I, IV, XII/);
  const edge = { ...family.edges[0], fromNode, toNode: family.nodes[3] };
  assert.match(hitSummary(family, { edge }), /Jupiter to Venus\. Divine father\. Evidence canonical/);
  const union = { kind: "union", partnerNodes: [fromNode, family.nodes[3]], certainty: "inferred" };
  assert.doesNotMatch(hitSummary(family, { union }), /parent|child/);
});

test("flow descriptions require a sourced unit and preserve a measured zero", () => {
  const stage = { id: "halt", place: "Train Halt", eventLabel: "Together", strength: 0 };
  const ribbon = { unit: "troops", source: "roll", profile: [{ stage: "halt", value: 100 }] };
  const g = { archetype: "flow", spec: { stages: [stage], ribbon } };
  const hit = { item: { meta: { kind: "stage", entityId: stage.id } } };
  assert.equal(hitSummary(g, hit), "Train Halt. 0 troops.");
  delete ribbon.source;
  assert.equal(hitSummary(g, hit), "Train Halt. Together.");
});

test("scene descriptions include the annotation when no counts are available", () => {
  assert.equal(hitSummary({ archetype: "concordance", spec: {} }, {
    item: { title: "Window", subtitle: "Page 32", note: "The tide rises.", meta: { kind: "scene" } },
  }), "Window. Page 32. The tide rises.");
});

// Select real hits from the compiled scenes. The Aeneid now uses ordinal
// steps, the Dracula journal's current claim says only "shorthand", and
// firefall-phase covers phase-space, since the street of Coldfire is a painting now.
const examples = {
  matrix: ["cell_phase_crv01", /TIME & CUE\. Column First June Morning\. June 1 AM/],
  flow: ["stage_train-halt", /Train Halt.*Day 1 · 0h\. Together\. Local calendar/],
  cosmology: ["spine_0", /Step I\. Malizia\. End Is Injury\. XI.22–24/],
  epistemic: ["ent-mother", /Mother\. Gives “Duny”.*pp\. 7–8.*stated/],
  "faction-board": ["joffrey", /King Joffrey.*Lord Tywin Lannister.*reported.*invoked by Cersei/],
  "phase-space": ["daniel-bruks", /Daniel Brüks\. Horizontal band Baseline human\. Vertical band Full Baseline\. HOST\./],
  board: ["motif-lead-coffer", /Welded Lead Coffer of the New Sun\. .*fused airtight in lead.*NS4 Ch\. 38; NS5 Ch\. 1–2/],
  mandala: ["bridge_br-loophole", /Adam’s World.*to Eva’s World.*both directions.*Jun 27, 2020/],
  "cast-hierarchy": ["brenin", /Rank 1\. KING BRENIN.*Murdered King.*p\. ix/],
  itinerary: ["s1-troy", /Aeneas.*Troy & Antandros\. departure\. Aeneas’s Tale.*step 0\. Evidence primary\. Books II–III/],
  ledger: ["e1-burglary-offer", /Manse Burglary Commission\. offer\. Fianosther and Cugel.*Unpaid instigation.*Evidence primary/],
  testimony: ["act-tablet", /Adso\. transcribe\. Venantius’s Cipher\. Copies only the signs revealed by heat onto his tablet\. Evidence primary\. Day 2 · Compline/],
  forks: ["tr-kraft-ms", /to Bruno Tried in Rome.*reported\. Condition Unfinished.*Witness Fellowes Kraft MS\. Evidence primary/],
  score: ["bb-1000", /Big Ben & Street Cues\. Line 4\. Big Ben.*Marking f\. Evidence inferred.*pp\. 4–5/],
  concordance: ["cell:doubloon:ch-36", /Quarter-Deck\. doubloon\. Matches 0\. Tokens 2846\. Evidence primary/],
};

test("all live sheet and diagram descriptions are deterministic plain text", () => {
  const checked = new Set();
  for (const w of worlds) {
    const g = w.geography;
    assert.ok(sheetSummary(w).includes(w.name), w.id);
    if (g.chart !== "diagram") continue;
    const geom = diagram.prepare(g);
    diagram.buildScene(Object.values(w.styles)[0], g, geom, w);
    for (const item of geom.hits) {
      const text = hitSummary(g, { item });
      assert.ok(text.trim(), item.id);
      assert.equal(text, hitSummary(g, { item }));
      assert.doesNotMatch(text, /\[object Object\]|\b(?:undefined|null|NaN)\b|<\/?\w+[^>]*>/, item.id);
    }
    if (fixtures.some(f => f.sheet === w.id) || w.id === "firefall-phase" || w.id === "solar-cycle-epistemic" || w.id === "name-of-the-rose-testimony") {
      const [id, expected] = examples[g.archetype];
      const item = geom.hitById.get(id);
      assert.ok(item, id);
      assert.match(hitSummary(g, { item }), expected);
      if (g.archetype === "concordance") {
        const missing = { ...item, meta: { ...item.meta, count: undefined } };
        assert.match(hitSummary(g, { item: missing }), /Matches unavailable/);
      }
      checked.add(g.archetype);
    }
  }
  assert.deepEqual(checked, new Set(Object.keys(examples)));
});

test("the bundled announcer coalesces selections, ignores playhead motion and cancels stale sheets", () => {
  const region = { textContent: "" };
  const tasks = new Map();
  const mr = {
    $: id => { assert.equal(id, "atlasLiveRegion"); return region; },
    data: sheet("aegypt-timeline"), dom: { main: { hidden: false } },
    dynamicControls: { defaultProjection: "dual", projections: [{ id: "dual", label: "Dual" }, { id: "reading", label: "Reading order" }] },
    dynamicView: { projection: "default" },
  };
  const source = fs.readFileSync(require.resolve("../atlas/reader/a11y"), "utf8");
  vm.runInNewContext(minifyJS(source), {
    _MR: mr, setTimeout(fn, delay) { tasks.set(fn, delay); return fn; }, clearTimeout(fn) { tasks.delete(fn); },
  });
  function flush() {
    assert.deepEqual([...tasks.values()], [250]);
    for (const fn of tasks.keys()) fn();
    tasks.clear();
  }
  mr.a11y.sheet();
  mr.dynamicView.projection = "reading";
  mr.a11y.viewChanged();
  mr.a11y.hit({ event: { name: "Superseded" } });
  mr.a11y.hit({ event: mr.data.geography.events[0] });
  flush();
  assert.match(region.textContent, /Projection Reading order.*Bruno born in Nola/);
  assert.doesNotMatch(region.textContent, /Projection Dual|Superseded/);
  mr.dynamicView.playhead = { norm: 0.5 };
  mr.a11y.viewChanged();
  assert.equal(tasks.size, 0);
  mr.a11y.hit({ event: { name: "Old sheet" } });
  mr.data = sheet("babel");
  mr.dynamicView = null;
  mr.a11y.sheet();
  mr.a11y.stop("The Basement");
  flush();
  assert.match(region.textContent, /elevation.*The Basement/);
  assert.doesNotMatch(region.textContent, /Old sheet/);
  mr.a11y.sheet();
  mr.a11y.clear();
  assert.equal(tasks.size, 0);
  assert.equal(region.textContent, "");
  assert.equal(viewSummary("genealogy", { mode: "cone" }, { modes: [{ id: "cone", label: "Lineage cone" }] }), "Mode Lineage cone.");
});
