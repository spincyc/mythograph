const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const { compile } = require("../engine/spec");
const { compile: compileData, library } = require("../tools/data");
const map = require("../atlas/cartography");
const journeys = require("../atlas/journeys");
const diagram = require("../atlas/render/diagram");
const boardRender = require("../atlas/render/diagram-15-board");
const genealogy = require("../atlas/render/genealogy");
const terrain = require("../atlas/render/terrain");
const labels = require("../atlas/render/labels");
const timeline = require("../atlas/render/timeline");
const timelineLayout = require("../atlas/render/timeline-layout");
const elevation = require("../atlas/render/elevation");
const kitMap = require("../tools/kit/map");
const kitTree = require("../tools/kit/tree");
const kitWrite = require("../tools/kit/write");

function compileTemp(t, specObj) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mytho-w0b-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, "map.json");
  fs.writeFileSync(file, JSON.stringify(specObj));
  return { dir, file, world: compile({ spec: file }).worlds[0] };
}

test("diagram:board preserves All Readings (mode: 'all'), view.hypothesis, preset.hypothesis, conditional links, and Greek/math/arrow glyphs", (t) => {
  // Glyph support & width measurement beyond strict Latin-1
  const richText = "α + β → ΔΩ ↔ ∞ ± 1° ≈ ∼ ‖ éüñłþð · × — –";
  for (const ch of richText) {
    assert.equal(boardRender.measurable(ch), true, `character ${JSON.stringify(ch)} should be measurable`);
  }
  assert.ok(boardRender.measure(richText, 14) > 100, "rich Unicode text measures cleanly");

  const boardSpec = [
    {
      mark: "card",
      id: "base-a",
      box: [80, 120, 320, 120],
      title: "α → β · Premise (éüñ)",
      text: "x ± 1° ≈ y · Δ = ∞ — test",
      tint: "blue",
      name: "Premise A",
      note: "Base claim note.",
      locator: "Ch. 1",
      refs: [0],
    },
    {
      mark: "card",
      id: "hyp-one-card",
      box: [560, 120, 320, 120],
      title: "Reading One (h1)",
      text: "Default hypothesis mark.",
      tint: "teal",
      hypothesis: "h1",
      when: { hypothesis: "h1", show: "only" },
      name: "Reading One",
      note: "Active under h1.",
      locator: "Ch. 2",
      refs: [0],
    },
    {
      mark: "card",
      id: "hyp-two-card",
      box: [560, 320, 320, 120],
      title: "Reading Two (h2)",
      text: "Alternate hypothesis mark.",
      tint: "rose",
      hypothesis: "h2",
      when: { hypothesis: "h2", show: "only" },
      name: "Reading Two",
      note: "Active under h2.",
      locator: "Ch. 3",
      refs: [0],
    },
    {
      mark: "link",
      id: "cond-link",
      from: "base-a",
      to: "hyp-one-card",
      arrow: "end",
      tint: "teal",
      when: { hypothesis: "h1", show: "only" },
      name: "Conditional implication",
      note: "Links base-a to conditional hyp-one-card.",
      locator: "Ch. 2",
      refs: [0],
    },
    {
      mark: "link",
      id: "resting-to-cond",
      from: "base-a",
      to: "hyp-two-card",
      arrow: "end",
      tint: "rose",
      name: "Cross-reading link",
      note: "Targets a conditional mark without crashing target().",
      locator: "Ch. 3",
      refs: [0],
    },
  ];

  const { world } = compileTemp(t, {
    version: 1,
    id: "wave0-board-test",
    name: "Wave 0 Board Test",
    title: "Test Book",
    author: "Test Author",
    category: "Speculative",
    geography: {
      chart: "diagram",
      archetype: "board",
      cartouche: [1150, 780],
      sources: ["Test Author, Test Book (2026), ch. 1"],
      hypotheses: [
        { id: "h1", label: "First Reading", default: true, note: "Default reading." },
        { id: "h2", label: "Second Reading", note: "Alternate reading." },
      ],
      dynamic: {
        presets: [
          { id: "p-h2", label: "Jump to H2", hypothesis: "h2" },
          { id: "p-all", label: "Show All", mode: "all" },
        ],
      },
      spec: boardSpec,
    },
    books: [],
  });

  const geo = world.geography;
  const style = world.styles.parchment;

  // 1. Clicking "All Readings" ({ mode: "all" }) MUST survive normalizeDynamicView when defaultMode === "h1"
  const normAll = diagram.normalizeDynamicView(geo, { mode: "all" });
  assert.equal(normAll.mode, "all", "mode: 'all' preserved when default hypothesis is active");
  assert.equal(diagram.dynamicViewKey(geo, { mode: "all" }), "m=all");

  // 2. view.hypothesis MUST survive normalizeDynamicView and preset activation
  const normH2 = diagram.normalizeDynamicView(geo, geo.dynamic.presets[0]);
  assert.equal(normH2.hypothesis, "h2");
  assert.match(diagram.dynamicViewKey(geo, geo.dynamic.presets[0]), /y=h2/);

  // 3. Default view activates h1 (h1 card shown, h2 card hidden, resting-to-cond safely skipped without crashing target())
  const geomDef = diagram.prepare(geo);
  const sceneDef = diagram.buildScene(style, geo, geomDef, world);
  assert.ok(sceneDef.hits.some((h) => h.id === "hyp-one-card"), "default hypothesis h1 card shown");
  assert.ok(!sceneDef.hits.some((h) => h.id === "hyp-two-card"), "h2 card hidden under default h1");

  // 4. All Readings shows neither conditional-only mark (or shows resting marks without snapping back to h1)
  const sceneAll = diagram.buildScene(style, geo, geomDef, world, { dynamicView: { mode: "all" } });
  assert.equal(sceneAll.meta.dynamicActive, true, "All Readings marks scene dynamicActive");
  assert.equal(sceneAll.meta.readout, null, "All Readings does not snap back to default hypothesis h1 readout");
  assert.ok(!sceneAll.hits.some((h) => h.id === "hyp-one-card"), "All Readings clears default h1-only mark");

  // 5. Preset with hypothesis: "h2" activates h2 card and cross-reading link cleanly
  const sceneH2 = diagram.buildScene(style, geo, geomDef, world, { dynamicView: geo.dynamic.presets[0] });
  assert.ok(sceneH2.hits.some((h) => h.id === "hyp-two-card"), "preset hypothesis h2 activates h2 card");
  assert.ok(sceneH2.hits.some((h) => h.id === "resting-to-cond"), "link targeting h2 card renders cleanly when h2 is active");
  assert.equal(sceneH2.meta.readout?.title, "Second Reading");

  // 6. Conditional mark with broken layout (off-sheet) IS caught by engine/board.js validation
  const badSpec = [
    ...boardSpec.slice(0, 1),
    {
      mark: "card",
      id: "oob-cond",
      box: [1300, 120, 260, 100],
      title: "Runs off right edge",
      when: { hypothesis: "h2", show: "only" },
    },
  ];
  assert.throws(
    () =>
      compileTemp(t, {
        version: 1,
        id: "wave0-board-bad",
        name: "Bad Conditional Board",
        title: "Test",
        author: "Test",
        category: "Speculative",
        geography: {
          chart: "diagram",
          archetype: "board",
          cartouche: [1150, 780],
          sources: ["Test Author, Test Book (2026), ch. 1"],
          spec: badSpec,
        },
        books: [],
      }),
    /runs .* past the right of the sheet/i,
    "conditional when.show === 'only' marks are layout-validated",
  );
});

test("diagram:flow secondaryRibbon supports non-monotonic surges (10k->40k->50k) and sharp cliff drops (-20k at Vathar Crossing)", (t) => {
  const { world } = compileTemp(t, {
    version: 1,
    id: "wave0-flow-surge-cliff",
    name: "Chain of Dogs Surge & Cliff",
    title: "Deadhouse Gates",
    author: "Steven Erikson",
    category: "Fantasy",
    geography: {
      chart: "diagram",
      archetype: "flow",
      sources: ["Steven Erikson, Deadhouse Gates (2000), chs. 7–20"],
      spec: {
        title: "Chain of Dogs · Non-Monotonic Refugee Surge",
        stages: [
          { id: "hissar", place: "Hissar", phase: "march", strength: 10000 },
          { id: "sekala", place: "Sekala", phase: "march", strength: 8500 },
          { id: "gelor", place: "Gelor Ridge", phase: "siege", strength: 6800 },
          { id: "vathar", place: "Vathar Crossing", phase: "siege", strength: 5200 },
          { id: "aren", place: "Aren", phase: "siege", strength: 1000 },
        ],
        phases: {
          march: { label: "March", color: "#9c4a2e" },
          siege: { label: "Attrition", color: "#6e2a1e" },
        },
        ribbon: { unit: "Soldiers", source: "Deadhouse Gates", maxValue: 10000 },
        secondaryRibbon: {
          label: "Refugee Column",
          unit: "Refugees",
          source: "Deadhouse Gates, chs. 7–20",
          color: "#c99446",
          maxValue: 38000, // Deliberately below 50k peak to test dynamic surge scaling
          profile: [
            { stage: "hissar", value: 10000, label: "10k" },
            { stage: "sekala", value: 40000, label: "40k" },
            { stage: "gelor", value: 50000, label: "50k" },
            { stage: "vathar", value: 50000, dropTo: 30000, dropLabel: "-20k" },
            { stage: "aren", value: 28000, label: "28k" },
          ],
          banner: { stage: "sekala", text: "Refugee Train" },
        },
      },
    },
    books: [],
  });

  const geo = world.geography;
  for (const styleId of Object.keys(world.styles)) {
    const geom = diagram.prepare(geo);
    const svg = diagram(world.styles[styleId], geo, geom, world);
    assert.ok(!/="(?:NaN|undefined|Infinity)"/.test(svg), `clean SVG in ${styleId}`);
    assert.ok(svg.includes("50k") && svg.includes("-20k"), `surge peak and cliff delta rendered in ${styleId}`);
  }
  const geomStep = diagram.prepare(geo, { step: 3 });
  const sceneStep = diagram.buildScene(world.styles.parchment, geo, geomStep, world, { dynamicView: { step: 3 } });
  const refMetric = sceneStep.meta.readout?.metrics?.find((m) => m.label === "Refugees");
  assert.ok(refMetric, "readout includes refugee metric at Vathar Crossing");
  assert.equal(refMetric.delta, "-20k", "cliff drop delta reported cleanly in dynamic telemetry");
});

test("diagram:cosmology emits AtlasScene curved halo backing behind shattered realm labels (KURALD EMURLAHN)", () => {
  const { worlds } = compileData({ ids: ["malazan-cosmology"] });
  const w = worlds[0];
  for (const styleId of Object.keys(w.styles)) {
    const geom = diagram.prepare(w.geography);
    const scene = diagram.buildScene(w.styles[styleId], w.geography, geom, w);
    const labelCmds = scene.cmds.filter((cmd) => cmd.layer === "labels");
    // arcText decomposes into per-glyph rotated text commands; verify rounded arc backing path sits directly before K-U-R-A-L-D E-M-U-R-L-A-H-N
    const eIdx = labelCmds.findIndex(
      (cmd, i) =>
        cmd.op === "text" &&
        cmd.text === "E" &&
        labelCmds[i + 1]?.text === "M" &&
        labelCmds[i + 2]?.text === "U" &&
        labelCmds[i + 3]?.text === "R",
    );
    assert.ok(eIdx >= 8, `found shattered realm EMURLAHN glyphs in ${styleId}`);
    // Walk back past "KURALD " (7 glyphs, space skipped) to the backing arc path immediately preceding the label
    let pIdx = eIdx - 1;
    while (pIdx >= 0 && labelCmds[pIdx].op === "text") pIdx--;
    assert.ok(pIdx >= 0, `found backing command before shattered realm arcText in ${styleId}`);
    const prev = labelCmds[pIdx];
    assert.equal(prev.op, "path", `arc backing path precedes shattered realm arcText in ${styleId}`);
    assert.ok(prev.sw >= 10 && prev.cap === "round", `curved halo backing has rounded cushion stroke in ${styleId}`);
    const svg = diagram(w.styles[styleId], w.geography, geom, w);
    assert.ok(!/="(?:NaN|undefined|Infinity)"/.test(svg), `clean SVG in ${styleId}`);
  }
});

test("genealogy upgrades: expanded keyLabels, Wolfean legend dedup, patronage glyph, biological routing, solid badge contrast, and progressive eraMode drops", (t) => {
  assert.notEqual(genealogy.EDGE_META.patronage.glyph, "∼", "patronage glyph no longer collides with kin ∼");
  assert.notEqual(genealogy.EDGE_META.patronage.glyph, "≈", "patronage glyph no longer collides with liaison ≈");

  const { world } = compileTemp(t, {
    version: 1,
    id: "wave0-gen-test",
    name: "Wave 0 Genealogy Test",
    title: "Test Saga",
    author: "Test Author",
    category: "Speculative",
    geography: {
      chart: "genealogy",
      cartouche: [1180, 70],
      sources: ["Test Author, Test Saga (2026), ch. 1"],
      keyLabels: {
        biological: "natural descent",
        reclone: "cloned iteration",
        "memory-transfer": "alzabo share",
        "blood-imprint": "blood imprint",
        doppelganger: "mirror double",
        counterpart: "parallel self",
        oath: "sworn fealty",
        patronage: "sponsor tie",
        professed: "vowed order",
        possession: "riding host",
        substitution: "impostor swap",
      },
      bands: [
        { id: "b1", label: "First Age", left: 24, right: 1376, top: 120, bottom: 500, kind: "era" },
      ],
      houses: [
        { id: "h1", name: "House Crimson", color: "#8c2222" },
      ],
      nodes: [
        { id: "p1", name: "Parent One", at: [240, 200], house: "h1", solid: true, kind: "god", eraOrder: 0, note: "P1", locator: "Ch. 1", refs: [0] },
        { id: "p2", name: "Parent Two", at: [440, 200], eraOrder: 0, note: "P2", locator: "Ch. 1", refs: [0] },
        { id: "c1", name: "Future Child", at: [340, 380], eraOrder: 2, note: "C1", locator: "Ch. 5", refs: [0] },
        { id: "b1", name: "Bio Child", at: [520, 380], eraOrder: 0, note: "B1", locator: "Ch. 2", refs: [0] },
        { id: "n5", name: "Node Five", at: [720, 200], eraOrder: 0, note: "N5", locator: "Ch. 2", refs: [0] },
        { id: "n6", name: "Node Six", at: [920, 200], eraOrder: 0, note: "N6", locator: "Ch. 2", refs: [0] },
        { id: "n7", name: "Node Seven", at: [1120, 200], eraOrder: 0, note: "N7", locator: "Ch. 2", refs: [0] },
        { id: "n8", name: "Node Eight", at: [720, 380], eraOrder: 0, note: "N8", locator: "Ch. 2", refs: [0] },
        { id: "n9", name: "Node Nine", at: [920, 380], eraOrder: 0, note: "N9", locator: "Ch. 2", refs: [0] },
        { id: "n10", name: "Node Ten", at: [1120, 380], eraOrder: 0, note: "N10", locator: "Ch. 2", refs: [0] },
      ],
      unions: [
        { partners: ["p1", "p2"], children: ["c1"], kind: "marriage" },
      ],
      edges: [
        { from: "p2", to: "b1", kind: "biological" },
        { from: "p1", to: "n5", kind: "clone" },
        { from: "n5", to: "n6", kind: "reclone" },
        { from: "p2", to: "n6", kind: "eugenics" },
        { from: "n6", to: "n7", kind: "memory-transfer" },
        { from: "n7", to: "n8", kind: "blood-imprint" },
        { from: "n5", to: "n8", kind: "identity" },
        { from: "n8", to: "n9", kind: "doppelganger" },
        { from: "n6", to: "n9", kind: "substitution" },
        { from: "n9", to: "n10", kind: "counterpart" },
        { from: "p1", to: "n8", kind: "adoptive" },
        { from: "n5", to: "n9", kind: "oath" },
        { from: "n6", to: "n10", kind: "kin" },
        { from: "n7", to: "n10", kind: "patronage" },
        { from: "b1", to: "n8", kind: "professed" },
      ],
      dynamic: {
        eras: [
          { id: "e0", label: "Early", order: 0 },
          { id: "e1", label: "Middle", order: 1 },
          { id: "e2", label: "Late", order: 2 },
        ],
      },
    },
    books: [],
  });

  const geo = world.geography;
  const style = world.styles.parchment;

  // 1. All 9 Wolfean edge kinds + earlier same-glyph kinds appear in activeLegendItems with custom keyLabels
  const legend = genealogy.activeLegendItems(style, geo, { displayOpts: { genealogyOverlays: true } });
  const legendLabels = new Set(legend.map((it) => it.label));
  for (const lbl of [
    "natural descent", "clone", "cloned iteration", "eugenics", "alzabo share",
    "blood imprint", "identity", "mirror double", "impostor swap", "parallel self",
    "adoptive", "sworn fealty", "kin", "sponsor tie", "vowed order",
  ]) {
    assert.ok(legendLabels.has(lbl), `legend preserves ${lbl}`);
  }

  // 2. biological edge uses orthogonal isParentish routing (has _viaPts elbow)
  const geom = genealogy.prepare(geo);
  const bioEdge = geom.edges.find((e) => e.kind === "biological");
  assert.ok(bioEdge && Array.isArray(bioEdge._viaPts) && bioEdge._viaPts.length === 2, "biological edge uses orthogonal parent elbow routing");

  // 3. solid: true god badge renders with contrasting paint.text fill, NOT accent-on-accent (#8c2222)
  const svg = genealogy(style, geo, geom, world);
  const badgeMatch = svg.match(/<text[^>]*fill="([^"]+)"[^>]*>✶<\/text>/);
  assert.ok(badgeMatch, "solid god card renders badge glyph");
  assert.notEqual(badgeMatch[1].toLowerCase(), "#8c2222", "solid card badge uses contrasting ink instead of accent-on-accent");

  // 4. eraMode: "progressive" clears union childDropD when all children are hidden by era filter
  const progEarly = genealogy.prepare(geo, { mode: "era", eraIndex: 0, eraMode: "progressive" });
  assert.equal(progEarly.unions[0].childDropD, "", "progressive eraMode hides dangling childDropD when children are hidden");
  assert.equal(progEarly.unions[0].childSegs.length, 0);
  const progLate = genealogy.prepare(geo, { mode: "era", eraIndex: 2, eraMode: "progressive" });
  assert.ok(progLate.unions[0].childDropD.length > 0, "progressive eraMode restores childDropD once child is revealed");
});

test("terrain panel clipping, automatic forest stamp cap, solar-blue-green SVG reduction, and labels halo", (t) => {
  const { world } = compileTemp(t, {
    version: 1,
    id: "wave0-terrain-test",
    name: "Two-Panel Jungle",
    title: "Test Atlas",
    author: "Test Author",
    category: "Fantasy",
    geography: {
      chart: "land",
      symbolScale: 0.6,
      panels: { x: [500] },
      cartouche: [1180, 120],
      sources: ["Test Author, Test Atlas (2026), p. 1"],
    },
    land: {
      coast: [
        // Left panel landmass bleeding intentionally past divider x=500 to x=540
        [[40, 40], [540, 40], [540, 900], [40, 900], [40, 450]],
        // Right panel island bleeding left to x=470
        [[470, 200], [1340, 200], [1340, 800], [470, 800], [470, 500]],
      ],
      lakes: [],
      rivers: [
        [[120, 200], [340, 320], [560, 400]],
      ],
      forests: [
        [[60, 60], [520, 60], [520, 880], [60, 880], [60, 460]],
      ],
      ridges: [],
      roads: [
        { points: [[100, 500], [320, 500], [580, 500]], kind: "road" },
      ],
    },
    places: {
      settlements: { Port: [200, 300, 8, 4, 1] },
      titles: { "Dark Forest": [260, 440, 0, 18, "forest"] },
    },
    books: [],
  });

  const geom = terrain.prepare(world, { maxLod: 0 });
  // 1. Panel-clipped geometry never bleeds across x = 500 divider
  assert.ok(geom.coastPolys[0].every(([x]) => x <= 500.01), "left coast clipped at x=500");
  assert.ok(geom.coastPolys[1].every(([x]) => x >= 499.99), "right island clipped at x=500");
  assert.ok(geom.forestPolys[0].every(([x]) => x <= 500.01), "left forest clipped at x=500");
  assert.ok(geom.riverGeoms[0].pts.every(([x]) => x <= 500.01), "left river clipped at x=500");
  assert.ok(geom.roadGeoms[0].points.every(([x]) => x <= 500.01), "left road clipped at x=500");

  // 2. Automatic forest stamp cap prevents 9,000+ stamp bloat at small symbolScale
  assert.ok(geom.treesByLod[0].length > 300 && geom.treesByLod[0].length <= 2100, `forest stamps capped cleanly (${geom.treesByLod[0].length})`);

  // 3. Multi-panel SVG actually applies clip-path="url(#panel0)" and clip-path="url(#panel1)"
  const p = map.plate({ ...world, assets: { grain: "", font: "" } }, "parchment");
  assert.match(p.ground, /clip-path="url\(#panel0\)"/);
  assert.match(p.ground, /clip-path="url\(#panel1\)"/);

  // 4. labels.js strengthens parchment halo over forest titles
  const lblSvg = labels(world.styles.parchment, world.places);
  const opMatch = lblSvg.match(/stroke-opacity="([0-9.]+)"/);
  assert.ok(opMatch && Number(opMatch[1]) >= 0.94, "forest title halo opacity strengthened on parchment");

  // 5. Real solar-blue-green SVG shrinks dramatically under 1 MB (down from 1.41 MB)
  const compiledBG = compileData({ ids: ["solar-blue-green"] });
  const modelBG = library({ ids: ["solar-blue-green"], reliefTier: "none" }, compiledBG);
  const bg = modelBG.worlds[0];
  const bgData = { ...bg, assets: modelBG.shared };
  const bgPlate = map.plate(bgData, Object.keys(bg.styles)[0]);
  const bgSvg = journeys.sheet(bgData, bgPlate, map.world, bg.name, [], [1400, 960]);
  assert.ok(Buffer.byteLength(bgSvg) < 1000 * 1024, `solar-blue-green SVG under 1 MB (${Buffer.byteLength(bgSvg)} bytes)`);
});

test("timeline upgrades: keyLabels, chronological label-order monotonicity, and highway riser avoidance", (t) => {
  const { world } = compileTemp(t, {
    version: 1,
    id: "wave0-tl-test",
    name: "Wave 0 Timeline Test",
    title: "Test Chronicle",
    author: "Test Author",
    category: "Speculative",
    geography: {
      chart: "timeline",
      archetype: "cycle",
      cartouche: [240, 42],
      sources: ["Test Author, Test Chronicle (2026), ch. 1"],
      keyLabels: {
        apocalypse: "Pattern shift",
        "world-hop": "Pact / schism",
      },
      scale: { unit: "Year", segments: [{ id: "s1", t0: 0, t1: 100 }] },
      eras: [{ id: "e1", label: "First Cycle", t0: 0, t1: 100 }],
      tracks: [
        { id: "t1", label: "Upper Track" },
        { id: "t2", label: "Lower Track" },
      ],
      events: [
        { id: "ev1", track: "t1", t: 20, name: "First Minor Beat", kind: "milestone", note: "E1", locator: "Ch. 1", refs: [0] },
        { id: "ev2", track: "t1", t: 24, name: "Second Major Shift", kind: "apocalypse", major: true, note: "E2", locator: "Ch. 2", refs: [0] },
        { id: "ev3", track: "t1", t: 28, name: "Third Follow Beat", kind: "milestone", note: "E3", locator: "Ch. 3", refs: [0] },
        { id: "ev4", track: "t2", t: 24, name: "Lower Mirror Event", kind: "milestone", major: true, note: "E4", locator: "Ch. 4", refs: [0] },
        { id: "ev5", track: "t2", t: 75, name: "Return Anchor", kind: "milestone", major: true, note: "E5", locator: "Ch. 5", refs: [0] },
      ],
      links: [
        { from: "ev5", to: "ev4", kind: "time-loop", label: "Loop back" },
        { from: "ev2", to: "ev5", kind: "world-hop", label: "Schism leap" },
      ],
    },
    books: [],
  });

  const geo = world.geography;
  const style = world.styles.parchment;
  const geom = timelineLayout.prepare(geo);

  // 1. timeline.keyLabels applies to legend & ornament
  const items = timeline.activeLegendItems(style, geo, geom);
  assert.ok(items.some((it) => it.label === "Pattern shift"), "apocalypse keyLabel applied");
  assert.ok(items.some((it) => it.label === "Pact / schism"), "world-hop keyLabel applied");
  const orn = timeline.ornament(style, world);
  assert.ok(orn.includes("Pattern shift") && orn.includes("Pact / schism"));

  // 2. Chronological left-to-right label-order monotonicity within the same track/row
  const t1Evs = geom.events.filter((e) => e.track === "t1").sort((a, b) => a.at[0] - b.at[0]);
  for (let i = 0; i < t1Evs.length; i++) {
    for (let j = i + 1; j < t1Evs.length; j++) {
      const a = t1Evs[i], b = t1Evs[j];
      const ba = a._labelBox, bb = b._labelBox;
      const sameRow = Math.min(ba[3], bb[3]) - Math.max(ba[1], bb[1]) > -3;
      if (!sameRow) continue;
      const cxa = (ba[0] + ba[2]) / 2, cxb = (bb[0] + bb[2]) / 2;
      assert.ok(cxb >= cxa - 0.5, `same-row label center order monotonic (${a.id}:${cxa} <= ${b.id}:${cxb})`);
    }
  }

  // 3. Highway vertical risers avoid slicing through event _labelBoxes
  const risers = [];
  for (const l of geom.links) {
    if (!l._highway || !l.pts?.length || l._yBus === undefined) continue;
    for (const p of [l.pts[0], l.pts[l.pts.length - 1]]) {
      const y0 = Math.min(p[1], l._yBus), y1 = Math.max(p[1], l._yBus);
      const trim = l._highway === "top" ? [y0, y1 - 5] : [y0 + 5, y1];
      if (trim[1] > trim[0] + 4) risers.push({ x: p[0], y0: trim[0], y1: trim[1] });
    }
  }
  assert.ok(risers.length > 0, "cycle highway risers generated");
  for (const ev of geom.events) {
    const b = ev._labelBox;
    for (const r of risers) {
      const sliced = r.x > b[0] + 1.5 && r.x < b[2] - 1.5 && r.y1 > b[1] + 1 && r.y0 < b[3] - 1;
      assert.equal(sliced, false, `riser at x=${r.x} does not slice ${ev.id} labelBox [${b}]`);
    }
  }
});

test("elevation supports optional line kinds 'thread' and 'stair'", (t) => {
  const { world } = compileTemp(t, {
    version: 1,
    id: "wave0-elev-lines",
    name: "Wave 0 Elevation Lines",
    title: "Test Tower",
    author: "Test Author",
    category: "Fantasy",
    geography: {
      chart: "elevation",
      horizon: 860,
      cartouche: [1180, 120],
      sources: ["Test Author, Test Tower (2026), ch. 1"],
      structures: [{ points: [[300, 300], [700, 300], [700, 860], [300, 860]], kind: "masonry" }],
      lines: [
        { points: [[340, 760], [460, 620]], kind: "stair", name: "Main Flight" },
        { points: [[460, 620], [640, 420]], kind: "thread", name: "Ariadne Thread" },
      ],
    },
    places: { settlements: { Landing: [460, 620, 8, 4, 1] } },
    books: [],
  });
  const geom = elevation.prepare(world.geography);
  const svg = elevation(world.styles.parchment, world.geography, geom, world);
  assert.match(svg, /stroke-dasharray="2\.4 2\.2"/, "thread line renders delicate dashed stroke");
  assert.match(svg, /H\d+(?:\.\d+)?V\d+/, "diagonal stair renders stepped tread/riser path");
});

test("kit upgrades: map.js minVertices & inBounds, tree.js era/preset & non-adjacent bridge, write.js LIMIT/anchors/minZoom/preferDark", (t) => {
  // 1. kit/map.js minVertices = 5 floor & inBounds panel filtering
  const p = kitMap.flat([0, 0, 500, 500], [0, 0, 10, 10], 1);
  const insideSmall = [[2, 2], [4, 2], [3, 4]]; // 3-vertex triangle inside panel
  const outsideIsland = [[14, 2], [18, 2], [18, 6], [14, 6]]; // outside [0..10] panel
  assert.equal(kitMap.inBounds([[600, 100], [700, 200]], [0, 0, 500, 500]), false);
  const res = kitMap.shores(p, [insideSmall, outsideIsland], { smallest: 1 });
  assert.equal(res.length, 1, "out-of-panel island filtered out cleanly");
  assert.ok(res[0].length >= 5, `minVertices floor enforced (got ${res[0].length})`);

  // 2. kit/tree.js .era()/.preset() passthrough & non-adjacent gutter bridge routing
  const tr = kitTree.tree({ rows: [200, 380] });
  tr.person("a", 0, "Alice");
  tr.person("b", 0, "Bystander");
  tr.person("c", 0, "Charles");
  tr.person("d", 1, "Daughter");
  tr.marry("a", "c", ["d"]); // non-adjacent same-row partners (Bystander stands between)
  tr.era("e0", "Opening", { dates: "Year 1" });
  tr.preset("p0", "Focus Alice", { focusId: "a" });
  const laid = tr.layout();
  assert.equal(laid.unions.length, 1);
  assert.equal(laid.unions[0].bridge, true, "non-adjacent same-row union routed via gutter bridge");
  assert.equal(laid.crossings.length, 0, "gutter bridge clears Bystander with zero crossings");
  assert.equal(laid.dynamic.eras.length, 1);
  assert.equal(laid.dynamic.presets.length, 1);

  // 3. kit/write.js faults() with anchor strings & tuple minZoom, writeSheet() preservation, LIMIT.land 48/128, picture() preferDark
  assert.equal(kitWrite.LIMIT.land, 48);
  assert.equal(kitWrite.LIMIT.landIllustrated, 128);
  const f = kitWrite.faults({
    id: "kit-write-ok",
    name: "Kit Write Sheet",
    note: "Anchored sheet.",
    sources: ["Author, Book (2026)"],
    anchors: { port: [200, 300], pier: [202, 301] },
    places: {
      settlements: {
        Port: { at: "port", major: true },
        Pier: [202, 301, 6, 3, false, 2.2], // compact tuple with minZoom > 1 right beside Port
      },
    },
  });
  assert.deepEqual(f, [], "faults() resolves anchor strings and respects tuple minZoom without false overlap");

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mytho-kit-write-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const written = kitWrite.writeSheet(dir, {
    id: "kit-land-illus",
    name: "Illustrated Land",
    title: "Test Book",
    author: "Test Author",
    category: "Fantasy",
    anchors: { gate: [300, 300] },
    lead: true,
    note: "Illustrated land test.",
    sources: ["Test Author, Test Book (2026)"],
    geography: {
      chart: "land",
      cartouche: [1180, 120],
      structures: [{ points: [[260, 260], [340, 260], [340, 340], [260, 340]], kind: "masonry" }],
    },
    land: {
      coast: [[[100, 100], [600, 100], [600, 600], [350, 650], [100, 600]]],
      lakes: [],
      rivers: [],
      forests: [],
      ridges: [],
    },
    places: { settlements: { Gate: { at: "gate", major: true } } },
  });
  assert.equal(written.limit, 128 * 1024, "illustrated land map gets 128 KiB limit");
  const savedMap = JSON.parse(fs.readFileSync(path.join(dir, "map.json"), "utf8"));
  assert.deepEqual(savedMap.anchors, { gate: [300, 300] }, "anchors preserved in map.json");
  assert.equal(savedMap.lead, true, "lead preserved in map.json");

  // picture() respects preferDark on dark-preferred board and writeSheet() preserves preferDark
  const bDir = fs.mkdtempSync(path.join(os.tmpdir(), "mytho-kit-board-"));
  t.after(() => fs.rmSync(bDir, { recursive: true, force: true }));
  const bWritten = kitWrite.writeSheet(bDir, {
    id: "kit-dark-board",
    name: "Dark Board",
    title: "Test Book",
    author: "Test Author",
    category: "Speculative",
    preferDark: true,
    note: "Dark board test.",
    sources: ["Test Author, Test Book (2026)"],
    geography: {
      chart: "diagram",
      archetype: "board",
      cartouche: [1150, 780],
      spec: [
        { mark: "card", id: "c1", box: [100, 100, 260, 90], title: "Obsidian Card", name: "Obsidian Card", note: "Dark note.", locator: "Ch. 1", refs: [0] },
      ],
    },
  });
  const savedBoardGeo = JSON.parse(fs.readFileSync(path.join(bDir, "geography.json"), "utf8"));
  assert.equal(savedBoardGeo.preferDark, true, "preferDark preserved in geography.json");
  const pic = kitWrite.picture(bWritten.spec);
  assert.ok(pic.includes("#0d161f"), "picture() renders preferDark board in Obsidian dark palette (#0d161f)");
});
