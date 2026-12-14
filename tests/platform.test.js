const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { compile, library } = require("../tools/data");
const { plan, sheets } = require("../tools/export");
const { renderHTML } = require("../tools/build");
const journeys = require("../atlas/journeys");
const map = require("../atlas/cartography");

const root = path.resolve(__dirname, "..");
const examples = path.join(root, "examples");
const spec = path.join(examples, "collection.json");
const engine = path.join(examples, "custom-engine");
const base = { version: 1, id: "test", name: "Strand" };
function fixture(t) {
  const scratch = path.join(root, ".scratch");
  fs.mkdirSync(scratch, { recursive: true });
  const dir = fs.mkdtempSync(path.join(scratch, "spec-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  function write(obj, name = "map.json") {
    const dest = path.join(dir, name);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, JSON.stringify(obj));
    return dest;
  }
  return { dir, write, read: (obj) => compile({ spec: write({ ...base, ...obj }) }).worlds[0] };
}
function run(args, env = {}) {
  return execFileSync(process.execPath, args, {
    cwd: root,
    env: { ...process.env, ...env },
    encoding: "utf8",
  });
}

test("shape and data omissions compile to a complete offline map with no raster dependency", (t) => {
  const { write } = fixture(t);
  const model = library({
    spec: write({
      ...base,
      land: {
        forests: [
          [
            [100, 100],
            [250, 250],
            [250, 100],
          ],
        ],
      },
    }),
    python: "missing",
  });
  const world = model.worlds[0];
  assert.equal(world.relief, null);
  assert.deepEqual(world.books, []);
  assert.deepEqual(world.places.regions, {});
  const p = map.plate({ ...world, assets: model.shared }, Object.keys(world.styles)[0]);
  assert.match(p.ground, /href="#tree/);
  assert.doesNotMatch(p.ground, /<path d="" id="land"/);
  assert.match(map.svg("", [0, 0, 1, 960], "", 256), /width="1" height="256"/);
});

test("standalone and collection compiles agree, including layer order and anchors", () => {
  const { worlds } = compile({ spec });
  const single = compile({ spec: path.join(examples, "sound/map.json") }).worlds[0];
  assert.deepEqual(worlds[1], single);
  assert.deepEqual(single.land.coast[0][5], single.places.settlements["Ember Quay"].slice(0, 2));
  assert.equal(single.land.forests.length, 1);
  const [a, b] = journeys.legs(single, single.books[0].routes[1]);
  assert.deepEqual(a, [...b].reverse());
  assert.deepEqual(compile({ spec, ids: ["sound", "island"] }).worlds, [single, worlds[0]]);
  assert.throws(() => compile({ spec, ids: ["absent"] }), /unknown map/);
});

test("relocating fragments and changing unrelated files leaves the HTML unchanged", (t) => {
  const { write } = fixture(t);
  const story = (title) => ({ title, routes: [{ name: "Skipper", stops: ["Pier"] }] });
  const map = { ...base, places: { settlements: { Pier: [1, 2] } }, books: [story("Wind"), story("Tide")] };
  const html = renderHTML(library({ spec: write(map) }));
  write(story("Tide"), "1.json");
  write(story("Forgotten"), "1-not-in-list.json");
  write(map.places, "ports.json");
  const split = write({ ...map, places: "ports.json", books: [map.books[0], "1.json"] });
  assert.equal(renderHTML(library({ spec: split })), html);
});

test("a new style and reader settings require no map edits", () => {
  const original = compile({ spec }),
    overlay = compile({ spec, engine });
  assert.equal(overlay.title, "The Coast Pilot");
  assert.deepEqual(overlay.sizes, [1600, 1024]);
  for (const [i, w] of original.worlds.entries()) {
    const changed = overlay.worlds[i];
    assert.deepEqual(changed.land, w.land);
    assert.deepEqual(changed.places, w.places);
    assert.deepEqual(changed.books, w.books);
    assert.deepEqual(Object.keys(changed.styles), [...Object.keys(w.styles), "indigo"]);
    for (const id in w.styles) assert.deepEqual(changed.styles[id], w.styles[id]);
    assert.equal(plan(overlay)[i].sheets, sheets(w).length * Object.keys(changed.styles).length);
  }
});

test("two clean processes produce identical HTML and SVG hashes across locales", (t) => {
  const { dir } = fixture(t);
  const flags = ["--spec", spec, "--engine", engine];
  const out = path.join(dir, "generated.html");
  function render(env) {
    run(["tools/build.js", ...flags, "--out", out], env);
    return { html: fs.readFileSync(out), hashes: run(["tools/export.js", "--hash", ...flags], env) };
  }
  const first = render({ LANG: "C", TZ: "UTC" });
  const second = render({ LANG: "tr_TR.UTF-8", TZ: "Asia/Tokyo" });
  assert.ok(first.html.equals(second.html));
  assert.equal(first.hashes, second.hashes);
  assert.equal(
    Object.keys(JSON.parse(first.hashes)).length,
    plan(compile({ spec, engine })).reduce((n, p) => n + p.sheets, 0),
  );
});

test("map text stays data even with script closers or template placeholders", (t) => {
  const { write } = fixture(t);
  const name = '</script><script>alert("x")</script>/* LOGIC */';
  const html = renderHTML(library({ spec: write({ ...base, name }) }));
  assert.ok(html.includes("\\u003c/script>"));
  assert.ok(!html.includes(name));
  assert.equal(html.match(/<\/script>/g).length, 2);
});

test("Mythograph embeds its identity and escapes custom titles before scripts run", (t) => {
  const { dir, write } = fixture(t);
  const spec = write(base);
  const standard = renderHTML(library({ spec }));
  assert.ok(standard.includes("<title>Mythograph</title>"));
  assert.ok(standard.includes('name="generator" content="Mythograph"'));
  assert.ok(standard.includes('href="data:image/svg+xml,%3Csvg'));
  write({ title: "Tide & </title> /* DATA */", subtitle: '"<Bay>"' }, "atlas.json");
  const custom = renderHTML(library({ spec, engine: dir }));
  assert.ok(custom.includes("<title>Tide &amp; &lt;/title&gt; /* DATA */</title>"));
  assert.ok(custom.includes('name="description" content="&quot;&lt;Bay&gt;&quot;"'));
  const head = custom.slice(0, custom.indexOf("</head>"));
  assert.equal(head.match(/<\/title>/g).length, 1);
});

test("invalid specs report the input field before rendering", (t) => {
  const { read, write } = fixture(t);
  const route = { name: "Skipper", stops: ["Pier"] };
  const places = { settlements: { Pier: [45, 81] } };
  const stories = (r) => ({ places, books: [{ title: "Tide", routes: [r] }] });
  for (const [invalid, message] of [
    [{ version: 9 }, /map.json.version/],
    [{ id: "../bad" }, /map.json.id/],
    [{ rivers: [] }, /rivers: unknown field/],
    [{ layout: "missing" }, /unknown layout/],
    [{ geography: { chart: "stars" } }, /geography.core/],
    [{ geography: { panels: { x: [31, 13] } } }, /increasing/],
    [{ geography: { sources: ["javascript:bad"] } }, /web URL/],
    [{ places: "../missing.json" }, /outside/],
    [{ preview: [0, 0, 2000, 120] }, /preview/],
    [{ places: [places, places] }, /duplicate place/],
    [{ places: [places, { estimates: { Pier: [1, 2] } }] }, /ambiguous stop/],
    [{ land: { coast: [["missing", [2, 3], [4, 5]]] } }, /unknown anchor/],
    [{ land: { rivers: [[[3, 4]]] } }, /rivers/],
    [stories({ ...route, stops: ["Sand"] }), /unknown stop Sand/],
    [stories({ ...route, refs: [2] }), /bad source index/],
    [stories({ ...route, members: ["Unknown"] }), /unknown individual/],
    [{ places, passages: [{ from: "Pier", to: "Ghost", via: [[1, 1]] }] }, /unknown stop Ghost/],
  ])
    assert.throws(() => read(invalid), message);
  write({ title: "Tide", routes: [{ ...route, stops: ["Lost"] }] }, "nested/book.json");
  assert.throws(
    () => read({ places, books: ["nested/book.json"] }),
    /nested[/\\]book.json.routes\[0\].stops\[0\]/,
  );
  assert.throws(() => compile({ spec: write({ version: 1, maps: [base, base] }) }), /duplicate/);
});

test("changes to one itinerary affect only its sheets", (t) => {
  const { write } = fixture(t);
  const book = {
    title: "Tide",
    routes: [
      { name: "A", stops: ["East"] },
      { name: "B", stops: ["West"] },
    ],
  };
  const hash = () =>
    JSON.parse(
      run([
        "tools/export.js",
        "--hash",
        "--spec",
        write({ ...base, places: { settlements: { East: [1, 20], West: [80, 40] } }, books: [book] }),
      ]),
    );
  const before = hash();
  book.routes[1].stops.push("East");
  const after = hash();
  for (const key of Object.keys(before))
    assert.equal(before[key] !== after[key], key.endsWith("/b.svg"), key);
});

test("only the selected styles render, including fully vector maps with rivers", (t) => {
  const { dir, write } = fixture(t);
  write({ styleOrder: ["ink", "parchment"] }, "atlas.json");
  const spec = write({
    ...base,
    land: {
      rivers: [
        [
          [300, 100],
          [30, 10],
        ],
      ],
    },
  });
  const model = library({ spec, engine: dir, python: "missing" });
  assert.equal(model.worlds[0].relief, null);
  assert.deepEqual(
    plan(model)[0].styles.map((s) => s.id),
    ["ink", "parchment"],
  );
  write({ styleOrder: ["bogus"] }, "atlas.json");
  assert.throws(() => compile({ spec, engine: dir }), /unknown style/);
});
test("duplicate JSON properties, invalid XML text and misspelled passage selectors fail early", (t) => {
  const { read, write } = fixture(t);
  const file = write(base);
  fs.writeFileSync(file, '{"name":"Island","na\\u006de":"Atoll"}');
  assert.throws(() => compile({ spec: file }), /duplicate property name/);
  assert.throws(() => read({ places: { titles: { "\u0000": [123, 56] } } }), /invalid XML/);
  assert.throws(
    () =>
      read({
        places: { settlements: { West: [100, 200], East: [750, 220] } },
        passages: [{ from: "West", to: "East", via: [[500, 500]], names: ["Unknown"] }],
      }),
    /unknown traveler/,
  );
  assert.match(map.svg("", map.world, "", 50, "Lost ]]> Island"), /Lost \]\]&gt; Island/);
});
test("partial comparisons use the letters from the full itinerary in the drawing and its caption", () => {
  const {
    worlds: [world],
    shared,
  } = library({ spec, ids: ["sound"] });
  const data = { ...world, assets: shared };
  const [first, second] = world.books[0].routes;
  const routes = [first, { ...second, stops: ["Last Light"] }];
  const partial = [{ ...first, stops: first.stops.slice(0, 1) }, routes[1]];
  const sheet = journeys.sheet(
    data,
    map.plate(data, "ink"),
    map.world,
    "Partial",
    partial,
    1200,
    journeys.keys(routes),
  );
  assert.match(sheet, />C<\/text>/);
  assert.match(sheet, />C  Last Light<\/text>/);
});

test("journeys preserve return trips, separate vertical corridors along normals, and snap near-colocated passages", (t) => {
  const { read } = fixture(t);
  const world = read({
    places: {
      settlements: {
        North: [500, 150],
        NorthDock: [502, 151],
        South: [500, 750],
      },
    },
    passages: [{ from: "North", to: "South", via: [[540, 450]], mode: "sea" }],
    books: [
      {
        title: "Voyage",
        routes: [
          { name: "RoundTrip", stops: ["North", "South", "North"] },
          { name: "Snapped", stops: ["NorthDock", "South"] },
          { name: "SubGroup", members: ["RoundTrip"], stops: ["North", "South"] },
          { name: "SuperGroup", members: ["SubGroup", "Snapped"], stops: ["North", "South"] },
        ],
      },
    ],
  });
  const c = Object.values(world.styles)[0];
  // 1. Return trips must NOT be erased: 2 legs remain and separate laterally along horizontal normal!
  const rt = journeys.compute(world, [world.books[0].routes[0]], c, 1);
  assert.equal(rt.legs.length, 2);
  const mid0 = rt.legs[0].pts[Math.floor(rt.legs[0].pts.length / 2)];
  const mid1 = rt.legs[1].pts[Math.floor(rt.legs[1].pts.length / 2)];
  assert.ok(Math.abs(mid0[0] - mid1[0]) > 3, "vertical round-trip lanes must separate horizontally along normals");
  assert.ok(rt.legs[0].chevrons.length > 0 && rt.legs[1].chevrons.length > 0);
  // 2. Proximity-snapped passage matching routes NorthDock -> South through [540, 450] with mode=sea
  const seg = journeys.segmentInfo(world, "NorthDock", "South", "Snapped");
  assert.equal(seg.mode, "sea");
  assert.equal(seg.points.length, 3);
  assert.deepEqual(seg.points[1], [540, 450]);
  // 3. Reject cyclic nested group memberships
  assert.throws(
    () =>
      read({
        places: { settlements: { A: [100, 100] } },
        books: [
          {
            title: "Loop",
            routes: [
              { name: "G1", members: ["G2"], stops: ["A"] },
              { name: "G2", members: ["G1"], stops: ["A"] },
            ],
          },
        ],
      }),
    /cyclic group membership/,
  );
});

test("site build produces lean lazy-loaded multi-file output cleanly", (t) => {
  const { dir } = fixture(t);
  const siteDir = path.join(dir, "site");
  run(["tools/build.js", "--spec", spec, "--engine", engine, "--site", siteDir]);
  assert.ok(fs.existsSync(path.join(siteDir, "index.html")));
  assert.ok(fs.existsSync(path.join(siteDir, "app.js")));
  assert.ok(fs.existsSync(path.join(siteDir, "app.css")));
  const manifest = JSON.parse(fs.readFileSync(path.join(siteDir, "data/manifest.json"), "utf8"));
  assert.equal(manifest.title, "The Coast Pilot");
  assert.equal(manifest.worlds.length, 2);
  assert.ok(fs.existsSync(path.join(siteDir, "data/sound.json")));
  assert.ok(fs.existsSync(path.join(siteDir, "data/search.json")));

  // Verify lazy world hydration preserves star-chart styles (never overwrites with land styles!)
  const starSite = path.join(dir, "star-site");
  run(["tools/build.js", "banished", "sun-eater", "--site", starSite]);
  const starManifest = JSON.parse(fs.readFileSync(path.join(starSite, "data/manifest.json"), "utf8"));
  const seManifest = starManifest.worlds.find((w) => w.id === "sun-eater");
  const sePayload = JSON.parse(fs.readFileSync(path.join(starSite, "data/sun-eater.json"), "utf8"));
  assert.equal(seManifest.geography.chart, "stars");
  assert.equal(sePayload.styles, undefined, "lazy world payload must not embed stale styles");
  assert.equal(starManifest.styles.stars.parchment.star, true);
  const appJs = fs.readFileSync(path.join(starSite, "app.js"), "utf8");
  assert.doesNotMatch(appJs, /hydrateWorld\(await resp\.json\(\)\)/, "must merge lazy payload into item before hydrating styles");
});

test("curved boundaries, lake-before-peaks z-order, zoom details, and area-within-area routing", (t) => {
  const { read } = fixture(t);
  const labelsMod = require("../atlas/render/labels");
  const world = read({
    geography: {
      boundaries: [
        [
          [300, 300],
          [420, 260],
          [540, 320],
          [420, 380],
          [300, 300],
        ],
      ],
    },
    land: {
      coast: [
        [
          [100, 100],
          [900, 100],
          [900, 700],
          [100, 700],
        ],
      ],
      lakes: [
        [
          [480, 420],
          [540, 420],
          [540, 470],
          [480, 470],
        ],
      ],
      ridges: [
        [
          [440, 445],
          [580, 445],
        ],
      ],
      forests: [
        [
          [660, 320],
          [800, 320],
          [800, 440],
          [660, 440],
        ],
      ],
      roads: [
        {
          name: "King's Road",
          kind: "highway",
          minZoom: 1.5,
          points: [
            [200, 400],
            [400, 380],
            [700, 380],
          ],
        },
      ],
    },
    places: {
      settlements: {
        WestHold: [220, 400, 0, -10, 1],
        Drassil: [720, 375, 0, -10, 1],
      },
      estimates: {
        FornForest: [760, 395],
        EastTown: [850, 400],
      },
      details: {
        Millford: { at: [380, 375], minZoom: 1.8, kind: "town" },
        OldBridge: { at: [560, 380], minZoom: 2.2, kind: "bridge" },
      },
      within: {
        Drassil: "FornForest",
      },
    },
    books: [
      {
        title: "Saga",
        routes: [
          { name: "Hero", stops: ["WestHold", "FornForest", "Drassil", "FornForest"] },
          { name: "Scout", stops: ["WestHold", "FornForest", "EastTown"] },
        ],
      },
    ],
  });

  const c = Object.values(world.styles)[0];
  const geom = map.prepareWorld(world);

  // 1. Curved boundaries use cubic Bezier curves and detect closed loops cleanly
  assert.equal(geom.boundaryCurves.length, 1);
  assert.equal(geom.boundaryCurves[0].closed, true);
  assert.match(geom.boundaryCurves[0].d, /C/);

  // 2. Multi-LOD peaks respect strict lake clearance (no peak overlaps lake interior)
  for (const [px, py] of geom.peaks) {
    assert.equal(map.contains(geom.lakePolys[0], px, py, geom.lakeBoxes[0]), false, "peak must not land inside lake");
  }
  assert.ok(geom.peaks.some((p) => p[4] === 1), "LOD 1 regional sub-peaks generated");
  assert.ok(geom.peaks.some((p) => p[4] === 2), "LOD 2 close-up crags generated");

  // 3. SVG mainland draws lakes BEFORE peaks so lakes never clip mountain summits
  const p = map.plate({ ...world, assets: { font: "", grain: "" } }, Object.keys(world.styles)[0]);
  const lakePos = p.ground.indexOf(geom.lakePath);
  const firstPeakPos = p.ground.indexOf('href="#peak');
  assert.ok(lakePos > 0 && firstPeakPos > lakePos, "lakes must render before mountain peaks");

  // 4. Area-within-area containment eliminates artificial back/forth between Drassil and FornForest!
  assert.equal(journeys.isContainedIn(world, "Drassil", "FornForest"), true);
  const heroLayout = journeys.compute(world, [world.books[0].routes[0]], c, 1);
  assert.equal(heroLayout.legs.length, 1, "Hero should have 1 direct leg WestHold -> Drassil with zero back/forth");
  assert.equal(heroLayout.legs[0].from, "WestHold");
  assert.equal(heroLayout.legs[0].to, "Drassil");
  assert.equal(heroLayout.presenceRings.length, 1, "FornForest renders as a soft dashed presence ring around Drassil");
  assert.equal(heroLayout.presenceRings[0].area, "FornForest");
  assert.equal(heroLayout.presenceRings[0].child, "Drassil");
  const drassilBadge = heroLayout.badges.find((b) => b.name === "Drassil");
  assert.equal(drassilBadge.label, "2–4", "single-route badge merges contiguous area+child stops cleanly");

  // 5. Passing through FornForest WITHOUT visiting Drassil preserves both normal legs
  const scoutLayout = journeys.compute(world, [world.books[0].routes[1]], c, 1);
  assert.equal(scoutLayout.legs.length, 2);
  assert.equal(scoutLayout.presenceRings.length, 0);

  // 6. Progressive zoom details stay hidden at 1x overview and emerge cleanly when zoomed in
  const overview = labelsMod.layout(c, world.places, map.world, 1, { zoomRatio: 1, showDetails: true, roads: geom.roadGeoms });
  assert.equal(overview.details.length, 0);
  assert.equal(overview.roads.length, 0);
  const zoomed = labelsMod.layout(c, world.places, map.world, 0.45, { zoomRatio: 2.5, showDetails: true, roads: geom.roadGeoms });
  assert.ok(zoomed.details.some((d) => d.name === "Millford"), "town detail appears at 2.5x zoom");
  assert.ok(zoomed.details.some((d) => d.name === "OldBridge"), "bridge detail appears at 2.5x zoom");
  assert.ok(zoomed.roads.some((r) => r.name === "King's Road"), "road label appears at 2.5x zoom");

  // 7. Schema validation rejects invalid places.within references
  assert.throws(
    () =>
      read({
        places: {
          settlements: { A: [100, 100] },
          within: { A: "MissingArea" },
        },
      }),
    /unknown parent area/,
  );
});

test("orbital stars extensions (orbits, belts, bodies) validate and render cleanly", (t) => {
  const { read, dir, write } = fixture(t);
  const rawGeo = {
    chart: "stars",
    core: [200, 480],
    orbits: [
      140,
      { rx: 280, ry: 240, kind: "planet", name: "Mars Orbit" },
      { center: [480, 480], r: 32, kind: "moon" },
      { r: 420, kind: "zone", name: "Core Frontier" },
    ],
    belts: [{ inner: 360, outer: 400, density: 0.5, name: "Asteroid Belt" }],
    bodies: [
      { at: [200, 480], r: 22, kind: "star", tint: "#f7c85c" },
      { at: [480, 480], r: 10, kind: "terrestrial", tint: "#c45b3e" },
      { at: [640, 440], r: 14, kind: "ringed", tint: "#d9bd82", rings: { rx: 28, ry: 8, angle: -18 } },
    ],
  };
  const system = read({
    geography: rawGeo,
    places: {
      settlements: { Sol: [200, 480, 0, -28, 1], Mars: [480, 480, 12, 4, 1], Saturn: [640, 440, 14, 4, 1] },
      estimates: { Phobos: [512, 480] },
      within: { Phobos: "Mars" },
    },
    books: [{ title: "Orbit", routes: [{ name: "Fleet", stops: ["Mars", "Phobos", "Saturn"] }] }],
  });
  for (const styleId of Object.keys(system.styles)) {
    const p = map.plate({ ...system, assets: { font: "", grain: "" } }, styleId);
    assert.match(p.ground, /<ellipse /);
    assert.doesNotMatch(p.ground, /="(?:NaN|undefined|Infinity)"/);
    // Star body replaces massive galactic core glow
    assert.doesNotMatch(p.ground, /url\(#coreOuter\)/);
  }
  // Validation catches malformed orbits / bodies / belts
  assert.throws(() => read({ geography: { chart: "stars", core: [200, 480], orbits: [{ kind: "bad", r: 50 }] } }), /invalid orbit kind/);
  assert.throws(() => read({ geography: { chart: "stars", core: [200, 480], belts: [{ inner: 200, outer: 150 }] } }), /outer/);
  assert.throws(() => read({ geography: { chart: "stars", core: [200, 480], bodies: [{ at: [200, 480], r: 10, kind: "comet" }] } }), /invalid body kind/);
  // Site build preserves orbital data cleanly
  const siteDir = path.join(dir, "orbital-site");
  run(["tools/build.js", "--spec", write({ ...base, geography: rawGeo, places: { settlements: { Mars: [480, 480] } } }), "--site", siteDir]);
  const manifest = JSON.parse(fs.readFileSync(path.join(siteDir, "data/manifest.json"), "utf8"));
  assert.equal(manifest.worlds[0].geography.orbits.length, 4);
  assert.equal(manifest.worlds[0].geography.bodies.length, 3);
});

test("elevation cross-section charts compile, render across all three styles, and build lazy sites", (t) => {
  const { read, dir, write } = fixture(t);
  const specObj = {
    ...base,
    id: "spire",
    name: "The Great Spire",
    geography: {
      chart: "elevation",
      allEstimated: true,
      horizon: 860,
      cartouche: [1180, 120],
      axis: {
        x: 90,
        top: 100,
        bottom: 860,
        label: "Elevation",
        ticks: [
          { y: 860, label: "Base" },
          { y: 500, label: "Mid-Tier" },
          { y: 140, label: "Crown" },
        ],
      },
      strata: [
        { top: 100, bottom: 480, left: 14, right: 1000, kind: "sky", label: "Upper Air" },
        { top: 480, bottom: 860, left: 14, right: 1000, kind: "tier", label: "Lower Tiers" },
      ],
      structures: [
        { points: [[460, 860], [940, 860], [900, 520], [500, 520]], kind: "foundation", hatch: "brick" },
        { points: [[520, 520], [880, 520], [840, 160], [560, 160]], kind: "cutaway", hatch: "none" },
        { points: [[580, 480], [820, 480], [810, 455], [700, 446], [590, 455]], kind: "water", hatch: "wave" },
      ],
      lines: [
        { points: [[500, 520], [900, 520]], kind: "deck", weight: 2.4 },
        { points: [[700, 840], [700, 180]], kind: "shaft", name: "Central Lift" },
        { points: [[860, 320], [1040, 290]], kind: "cable" },
      ],
      clouds: [[240, 260, 1.1], { at: [700, 240], scale: 0.8, foreground: true }],
      vessels: [[1040, 290, 0.85]],
    },
    places: {
      settlements: {
        "Base Gate": [700, 840, 12, 4, 1],
        "Mid Hall": [700, 500, 12, 4, 1],
        "Crown Dock": [850, 240, 12, 4],
      },
      titles: {
        "LOWER TIER": [700, 680, 0, 18, "tier"],
        "Grand Cistern": [700, 468, 0, 13, "chamber"],
      },
      regions: {
        "Mid Tier": [440, 420, 520, 220],
      },
    },
    passages: [
      { from: "Base Gate", to: "Mid Hall", via: [[700, 680]], mode: "portal" },
      { from: "Mid Hall", to: "Crown Dock", via: [[920, 380]], mode: "air" },
    ],
    books: [{ title: "Ascent", routes: [{ name: "Climber", stops: ["Base Gate", "Mid Hall", "Crown Dock"] }] }],
  };
  const world = read(specObj);
  assert.deepEqual(Object.keys(world.styles), ["parchment", "relief", "ink"]);
  assert.equal(world.styles.parchment.label, "Folio");
  assert.equal(world.styles.relief.label, "Blueprint");
  assert.equal(world.styles.relief.dark, true);
  assert.equal(world.styles.ink.label, "Ink");
  for (const styleId of Object.keys(world.styles)) {
    const data = { ...world, assets: { font: "", grain: "" } };
    const p = map.plate(data, styleId);
    assert.match(p.ground, /hatchBrick/);
    assert.match(p.ground, /hatchWave/);
    assert.match(p.ground, /elevWaterClip2/);
    if (world.styles[styleId].layers.strata) assert.match(p.ground, /M14,100H1000/);
    if (world.styles[styleId].layers.clouds) {
      assert.ok(p.ground.indexOf("translate(700 240)") > p.ground.indexOf("elevWaterClip2"), "foreground cloud renders after structures");
    }
    assert.match(p.ground, /ARCHITECTURAL SCHEMATIC/);
    assert.doesNotMatch(p.terrainLayer, /ARCHITECTURAL SCHEMATIC/, "regional terrainLayer must omit full-plate cartouche");
    const sheet = journeys.sheet(data, p, world.places.regions["Mid Tier"], "Mid Tier", [], 1600);
    assert.doesNotMatch(sheet, /="(?:NaN|undefined|Infinity)"/);
    assert.doesNotMatch(sheet, /ARCHITECTURAL SCHEMATIC/, "regional crop must exclude plate cartouche");
  }
  // Terrain arrays are forbidden on elevation charts
  assert.throws(
    () => read({ geography: { chart: "elevation" }, land: { coast: [[[0, 0], [100, 0], [50, 100]]] } }),
    /terrain cannot appear on a elevation chart/,
  );
  // Site build hydrates elevation styles cleanly
  const elevSite = path.join(dir, "elev-site");
  run(["tools/build.js", "--spec", write(specObj), "--site", elevSite]);
  const manifest = JSON.parse(fs.readFileSync(path.join(elevSite, "data/manifest.json"), "utf8"));
  assert.equal(manifest.worlds[0].geography.chart, "elevation");
  assert.equal(manifest.styles.elevation.parchment.elevation, true);
  assert.equal(manifest.styles.elevation.relief.label, "Blueprint");
});

test("survey urban mode preserves crisp geometry, renders blocks/streets/rails/canals, and filters tiered settlements", (t) => {
  const { read } = fixture(t);
  const labelsMod = require("../atlas/render/labels");
  const city = read({
    layout: "urban",
    geography: {
      survey: true,
      scale: { label: "1 MILE", width: 100 },
    },
    land: {
      coast: [[[50, 50], [900, 50], [900, 800], [50, 800]]],
      forests: [[[150, 150], [280, 150], [280, 260], [150, 260]]],
      blocks: [
        { points: [[320, 200], [640, 200], [640, 520], [320, 520]], kind: "district", hatch: "diagonal" },
        { points: [[440, 320], [490, 320], [490, 360], [440, 360]], kind: "civic" },
      ],
      roads: [
        { name: "Main Avenue", kind: "avenue", points: [[300, 350], [680, 350]] },
        { name: "Central Street", kind: "street", minZoom: 2.2, points: [[480, 180], [480, 560]] },
        { name: "Coastal Line", kind: "rail", points: [[200, 620], [820, 620]] },
        { name: "Grand Canal", kind: "canal", points: [[250, 520], [720, 520]] },
        { name: "Tramway", kind: "tram", points: [[340, 240], [620, 460]] },
      ],
    },
    places: {
      settlements: {
        "City Center": { at: [480, 350], major: true },
        "Side Pub": { at: [495, 362], minZoom: 3.0 },
      },
    },
    books: [{ title: "Day", routes: [{ name: "Walker", stops: ["City Center", "Side Pub"] }] }],
  });
  assert.equal(city.layout.minFactor, 0.045);
  const geom = map.prepareWorld(city);
  assert.equal(geom.survey, true);
  assert.equal(geom.coastPolys[0].length, 4, "survey coasts must skip fractal subdivision");
  assert.equal(geom.grass.length, 0, "survey maps must suppress fantasy meadow grass");
  assert.equal(geom.trees.length, 0, "survey maps must suppress fantasy pine stamping");
  assert.equal(geom.blockGeoms.length, 2);

  const c = Object.values(city.styles)[0];
  const p = map.plate({ ...city, assets: { font: "", grain: "" } }, Object.keys(city.styles)[0]);
  assert.match(p.ground, /blkDiag/);
  assert.doesNotMatch(p.labels, /href="#keep"/, "survey civic landmarks must not use medieval keeps");

  const overview = labelsMod.layout(c, city.places, map.world, 1, { zoomRatio: 1, survey: true });
  assert.equal(overview.settlements.length, 1, "minZoom 3.0 settlement hidden at 1x overview");
  const deep = labelsMod.layout(c, city.places, map.world, 0.2, { zoomRatio: 3.5, survey: true });
  assert.equal(deep.settlements.length, 2, "minZoom 3.0 settlement revealed at 3.5x zoom");
});

test("prepareWorld cache survives shallow spreads, labels respect granular flags, and companion maps share canonical series", (t) => {
  const { read, write } = fixture(t);
  const labelsMod = require("../atlas/render/labels");
  const world = read({
    land: {
      coast: [[[100, 100], [900, 100], [900, 700], [100, 700]]],
    },
    places: {
      settlements: { Alpha: [240, 300, 0, -12, 1], Beta: [620, 420] },
      titles: { "Northern Sea": [500, 200, 0, 20, "sea"] },
      details: { Outpost: { at: [420, 360], minZoom: 1.5, kind: "fort" } },
    },
    books: [{ title: "Book One", series: "Saga", routes: [{ name: "Hero", stops: ["Alpha", "Beta"] }] }],
  });
  const c = Object.values(world.styles)[0];

  // 1. WeakMap cache hits on shallow { ...world, assets } clones!
  const g1 = map.prepareWorld(world);
  const g2 = map.prepareWorld({ ...world, assets: { font: "", grain: "" } });
  assert.equal(g1, g2, "prepareWorld must reuse prepared geometry across shallow wrapper spreads");

  // 2. Granular display toggles in AtlasLabels.layout
  const noTitles = labelsMod.layout(c, world.places, map.world, 1, { showTitles: false });
  assert.equal(noTitles.titles.length, 0);
  assert.equal(noTitles.settlements.length, 2);
  const noSettlements = labelsMod.layout(c, world.places, map.world, 1, { showSettlements: false });
  assert.equal(noSettlements.settlements.length, 0);
  assert.equal(noSettlements.titles.length, 1);

  // 3. Journeys.compute accepts pre-computed labelLayout with exact badge parity
  const freshLayout = labelsMod.layout(c, world.places, map.world, 1);
  const jStandalone = journeys.compute(world, world.books[0].routes, c, 1, { box: map.world, labelScale: 1 });
  const jReused = journeys.compute(world, world.books[0].routes, c, 1, {
    box: map.world,
    labelScale: 1,
    labelLayout: freshLayout,
  });
  assert.deepEqual(
    jReused.badges.map((b) => [b.name, b.u, b.v, b.label]),
    jStandalone.badges.map((b) => [b.name, b.u, b.v, b.label]),
  );

  // 4. Companion maps within the same shelf may share canonical book series names
  const col = write({
    version: 1,
    maps: [
      {
        version: 1,
        id: "orbit",
        name: "System",
        title: "Saga Shelf",
        geography: { chart: "stars", core: [700, 480] },
        places: { settlements: { Mars: [400, 480] } },
        books: [{ title: "Book One", series: "Trilogy", routes: [{ name: "Hero", stops: ["Mars"] }] }],
      },
      {
        version: 1,
        id: "planet",
        name: "Mars",
        title: "Saga Shelf",
        places: { settlements: { Agea: [500, 400] } },
        books: [{ title: "Book One", series: "Trilogy", routes: [{ name: "Hero", stops: ["Agea"] }] }],
      },
    ],
  });
  const compiled = compile({ spec: col });
  assert.equal(compiled.worlds.length, 2);
  assert.equal(compiled.worlds[0].books[0].series, "Trilogy");
  assert.equal(compiled.worlds[1].books[0].series, "Trilogy");
});
