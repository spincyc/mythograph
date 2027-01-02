const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { compile, library } = require("../tools/data");
const { proved } = require("../tools/compiled");
const { plan, sheets } = require("../tools/export");
const { renderHTML, renderThumbSVG, plateBudget, plateLimit, buildSite } = require("../tools/build");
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

test("every library plate is complete, repeatable and within the budget for its kind", (t) => {
  const { worlds } = compile();
  assert.ok(worlds.length >= 773);
  const largest = {};
  // A plate that passed and has not changed since is not drawn again. A fresh checkout draws them all.
  for (const world of worlds) {
    const bytes = proved("plate", world.id, ["tools/build.js", "tests/platform.test.js"], () => {
      const svg = renderThumbSVG(world);
      const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
      assert.equal(new Set(ids).size, ids.length, world.id + " duplicate thumbnail ID");
      for (const [, ref] of svg.matchAll(/(?:href="#|url\(#)([\w-]+)/g)) {
        assert.ok(ids.includes(ref), world.id + " missing thumbnail reference " + ref);
      }
      const paint = [...svg.matchAll(/ class="(paint[0-9a-z]+)"/g)].map(m => m[1]);
      const rules = [...svg.matchAll(/\.(paint[0-9a-z]+)\{([^}]+)\}/g)];
      assert.deepEqual(new Set(paint), new Set(rules.map(m => m[1])), world.id);
      for (const [, , declarations] of rules) assert.doesNotMatch(declarations, /font-size|letter-spacing/);
      if (world.id === "poe") assert.ok(paint.length > 1000 && rules.length < paint.length / 2);
      const size = Buffer.byteLength(svg, "utf8");
      assert.ok(size < plateLimit(world), `${world.id} plate takes ${size} bytes`);
      assert.equal(renderThumbSVG(world), svg, `${world.id} thumbnail is deterministic`);
      return size;
    });
    const { chart } = world.geography;
    if (!(largest[chart]?.bytes > bytes)) largest[chart] = { id: world.id, bytes };
  }
  t.diagnostic("Largest plates: " + JSON.stringify(largest));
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

  // Verify lazy world hydration preserves star-chart styles and keeps manifest lean!
  const starSite = path.join(dir, "star-site");
  run(["tools/build.js", "banished", "sun-eater", "--vector-only", "--site", starSite]);
  const starManifest = JSON.parse(fs.readFileSync(path.join(starSite, "data/manifest.json"), "utf8"));
  const seManifest = starManifest.worlds.find((w) => w.id === "sun-eater");
  const sePayload = JSON.parse(fs.readFileSync(path.join(starSite, "data/sun-eater.json"), "utf8"));
  assert.equal(seManifest.chart, "stars");
  assert.equal(seManifest.land, undefined, "lean manifest omits heavy world land polygons");
  assert.equal(seManifest.places, undefined, "lean manifest omits heavy world places");
  assert.equal(seManifest._thumbUrl, "thumbs/sun-eater.svg");
  assert.ok(fs.existsSync(path.join(starSite, "thumbs/sun-eater.svg")));
  assert.ok(fs.existsSync(path.join(starSite, "fonts/fonts.css")));
  assert.ok(fs.existsSync(path.join(starSite, "fonts/Bold.woff2")));
  assert.ok(fs.existsSync(path.join(starSite, "sw.js")));
  assert.ok(fs.existsSync(path.join(starSite, "manifest.webmanifest")));
  assert.equal(sePayload.geography.chart, "stars");
  assert.equal(sePayload.styles, undefined, "lazy world payload must not embed stale styles");
  assert.equal(starManifest.styles.stars.parchment.star, true);
  const search = JSON.parse(fs.readFileSync(path.join(starSite, "data/search.json"), "utf8"));
  assert.equal(search.v, 5);
  assert.ok(Array.isArray(search.t) && Array.isArray(search.r) && Array.isArray(search.g));
  assert.ok(search.g.length > 0 && search.g.some(stops => stops.length), "grouped visits pack stops per route");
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
  // Site build preserves orbital data cleanly in lazy world payload and marks orbital in manifest
  const siteDir = path.join(dir, "orbital-site");
  run(["tools/build.js", "--spec", write({ ...base, geography: rawGeo, places: { settlements: { Mars: [480, 480] } } }), "--site", siteDir]);
  const manifest = JSON.parse(fs.readFileSync(path.join(siteDir, "data/manifest.json"), "utf8"));
  const payload = JSON.parse(fs.readFileSync(path.join(siteDir, "data/test.json"), "utf8"));
  assert.equal(manifest.worlds[0].chart, "stars");
  assert.equal(manifest.worlds[0].orbital, true);
  assert.equal(payload.geography.orbits.length, 4);
  assert.equal(payload.geography.bodies.length, 3);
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
  const payload = JSON.parse(fs.readFileSync(path.join(elevSite, "data/spire.json"), "utf8"));
  assert.equal(manifest.worlds[0].chart, "elevation");
  assert.equal(payload.geography.chart, "elevation");
  assert.equal(manifest.styles.elevation.parchment.elevation, true);
  assert.equal(manifest.styles.elevation.relief.label, "Blueprint");
});

test("survey blocks with explicit none or false emit no SVG hatch fills", (t) => {
  const { read } = fixture(t);
  function render(hatch) {
    const blocks = ["civic", "cemetery", "district"].map((kind, i) => {
      const x = 200 + 100 * i;
      return { kind, hatch, points: [[x, 200], [x + 80, 200], [x + 80, 260], [x, 260]] };
    });
    const city = read({ layout: "urban", geography: { survey: true }, land: { blocks } });
    const { ground } = map.plate({ ...city, assets: { font: "", grain: "" } }, Object.keys(city.styles)[0]);
    return { ground, hatches: map.prepareWorld(city).blockGeoms.map((b) => b.hatch) };
  }
  for (const hatch of ["none", false]) {
    const { ground, hatches } = render(hatch);
    assert.deepEqual(hatches, ["none", "none", "none"]);
    assert.doesNotMatch(ground, /url\(#blk/);
  }
  const automatic = render();
  assert.deepEqual(automatic.hatches, ["cross", "cross", "diagonal"]);
  assert.equal(automatic.ground.match(/url\(#blkCross\)/g).length, 2);
  assert.match(automatic.ground, /url\(#blkDiag\)/);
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

test("biomes (deserts, marshes, hills), fortifications, sea lanes, semantic markers, and Relief/Ink polish render cleanly", (t) => {
  const { read } = fixture(t);
  const world = read({
    geography: { compass: [120, 120], cartouche: [1150, 150] },
    land: {
      coast: [[[220, 120], [1220, 120], [1220, 840], [220, 840]]],
      lakes: [[[600, 420], [720, 420], [720, 520], [600, 520]]],
      ridges: [[[420, 220], [420, 620]]],
      hills: [[[520, 280], [680, 320]]],
      forests: [[[320, 220], [390, 240], [380, 340], [310, 320]]],
      deserts: [[[840, 520], [1140, 520], [1140, 780], [840, 780]]],
      marshes: [[[520, 620], [720, 620], [720, 760], [520, 760]]],
      roads: [
        { name: "The Wall", kind: "wall", points: [[260, 200], [520, 200]] },
        { name: "Western Crossing", kind: "sealane", points: [[40, 460], [220, 460]] },
      ],
    },
    places: {
      settlements: {
        CrownCity: { at: [360, 460], major: true, kind: "capital" },
        Harbor: { at: [240, 540], major: true, kind: "port" },
        OldRuins: { at: [960, 640], kind: "ruin" },
        NomadCamp: { at: [1040, 580], kind: "camp" },
        Battlefield: { at: [640, 260], kind: "battlefield" },
        HighPass: { at: [420, 420], kind: "pass" },
      },
      titles: {
        "Great Erg": [980, 700, 0, 18, "desert"],
        "Wet Fens": [620, 690, 0, 16, "marsh"],
      },
    },
    books: [{ title: "Chronicle", routes: [{ name: "Scout", stops: ["CrownCity", "OldRuins"] }] }],
  });
  assert.equal(world.land.deserts.length, 1);
  assert.equal(world.land.marshes.length, 1);
  assert.equal(world.land.hills.length, 1);
  assert.equal(world.places.settlements.CrownCity[6], "capital");

  const data = { ...world, assets: { font: "", grain: "" }, relief: null };
  const reliefPlate = map.plate(data, "relief");
  assert.match(reliefPlate.ground, /#88bfd5/, "Relief should render stepped continental shelf bathymetry");
  assert.match(reliefPlate.ground, /stroke-width="1\.35"/, "Relief should render crisp modern atlas neatline");
  assert.match(reliefPlate.labels, /stroke-dasharray="2\.4 1\.6"/, "Relief should render dashed ruin marker");

  const inkPlate = map.plate(data, "ink");
  assert.match(inkPlate.ground, /id="inkWater"/, "Ink should define copperplate horizontal lake water-lining");
  assert.match(inkPlate.ground, /id="inkForest"/, "Ink should define stippled woodland ground");
  assert.match(inkPlate.ground, /href="#hill/, "Ink should render rolling hill hummocks");
  assert.match(inkPlate.labels, /href="#capital"/, "Ink should render formal capital emblem");
  assert.match(inkPlate.labels, /href="#ruinMark"/, "Ink should render ruin emblem");
  assert.match(inkPlate.labels, /href="#campMark"/, "Ink should render camp emblem");
});

test("star-chart title plaques expand dynamically for long names while preserving short plaques", (t) => {
  const { read } = fixture(t);
  const skyMod = require("../atlas/render/sky");

  const shortM = skyMod.plaqueMetrics({
    name: "The Settled Galaxy",
    title: "The Sun Eater",
    author: "Christopher Ruocchio",
  });
  assert.equal(shortM.w, 238, "short star-chart title keeps 238px plaque width");
  assert.equal(shortM.cx, 119);
  assert.equal(shortM.titleSize, 14.5);

  const solarM = skyMod.plaqueMetrics({
    name: "The Solar System",
    title: "Red Rising",
    author: "Pierce Brown",
  });
  assert.equal(solarM.w, 238);

  const longData = {
    name: "The Galactic Empire & The Two Foundations",
    title: "Foundation",
    author: "Isaac Asimov",
  };
  const longM = skyMod.plaqueMetrics(longData);
  assert.ok(longM.w >= 480 && longM.w <= 760, `long title plaque width (${longM.w}) must fit unclipped`);
  assert.equal(longM.cx, longM.w / 2);

  const extremeM = skyMod.plaqueMetrics({
    name: "The Vast Uncharted Intergalactic Commonwealth of the Nine Hundred Outer Spiral Nebulae",
    title: "Epic",
    author: "Author",
  });
  assert.ok(extremeM.w <= 760, "extreme titles cap plaque width cleanly");
  assert.ok(extremeM.titleSize < 14.5, "extreme titles step down display size cleanly");

  const starWorld = read({
    ...longData,
    geography: { chart: "stars", core: [700, 480] },
    places: { settlements: { Trantor: [700, 480] } },
  });
  const plate = map.plate({ ...starWorld, assets: { font: "", grain: "" } }, "parchment");
  assert.match(plate.ground, new RegExp(`width="${longM.w}" height="62"`));
  assert.match(plate.ground, new RegExp(`M24 34H${longM.w - 24}`));
  assert.doesNotMatch(plate.ground, /="(?:NaN|undefined|Infinity)"/);
});

test("HiDPI reader and canvas pipeline preserves native 4K/5K sharpness without low-res clamps", () => {
  const readDir = (sub) =>
    fs
      .readdirSync(path.join(root, sub))
      .filter((f) => f.endsWith(".js"))
      .sort()
      .map((f) => fs.readFileSync(path.join(root, sub, f), "utf8"))
      .join("\n");
  const readerSrc = readDir("atlas/reader");
  const canvasSrc = readDir("atlas/canvas");

  assert.match(readerSrc, /MAX_DPR\s*=\s*3/, "reader supports up to 3x HiDPI");
  assert.doesNotMatch(readerSrc, /2880\s*\/\s*Math\.max\(1,\s*bufCssW\)/, "legacy 2880px dprBase crush must be removed");
  assert.doesNotMatch(readerSrc, /Math\.min\(2400,/, "legacy 2400px base plate cap must be removed");
  assert.match(readerSrc, /computePlateKey\(/, "plateKey must include resolution bucket");
  assert.match(readerSrc, /needsSharpBase\(/, "sharp vector pass must trigger when display pixels exceed plate or zoom > 1.05");
  assert.match(readerSrc, /watchDevicePixelRatio/, "reader must react to monitor/zoom DPR changes");
  assert.match(readerSrc, /imageSmoothingQuality\s*=\s*isInteractive \? "low" : "high"/, "reader must blit plates with high-quality filtering");

  assert.match(canvasSrc, /const size = 512;/, "paper grain backing tile must use 512px HiDPI resolution");
  assert.doesNotMatch(canvasSrc, /(?:const|let|var)\s+textureCanvasCache\b/, "redundant 41 MiB baked textureCanvasCache must stay removed");
  assert.match(canvasSrc, /oversample\s*=\s*4/, "glyph sprite atlas must use >=4x HiDPI oversampling");
  assert.match(canvasSrc, /pxPerWorld\s*>\s*4\.2\s*\?\s*8\s*:\s*4/, "hatch pattern tiles must adaptively supersample 4x-8x");
  assert.match(canvasSrc, /plaqueMetrics/, "Canvas2D star chart plaque must share dynamic plaque sizing");
});

test("unified reader chrome eliminates raw select dropdowns and enables multi-book series selection", (t) => {
  const { write } = fixture(t);
  const html = renderHTML(
    library({
      spec: write({
        ...base,
        places: {
          settlements: { A: [200, 200], B: [500, 400], C: [800, 300] },
          regions: { North: [100, 100, 500, 400], South: [400, 300, 500, 400] },
        },
        books: [
          { title: "Book One", series: "Saga", routes: [{ name: "Hero", stops: ["A", "B"] }] },
          { title: "Book Two", series: "Saga", routes: [{ name: "Hero", stops: ["B", "C"] }] },
        ],
      }),
      python: "missing",
    }),
  );

  const headerBlock = html.slice(html.indexOf("<header"), html.indexOf("</header>") + 9);
  const mainBlock = html.slice(html.indexOf("<main"), html.indexOf("</main>") + 7);
  const drawerBlock = mainBlock.slice(mainBlock.indexOf('id="drawer"'), mainBlock.indexOf("</aside>") + 8);
  const controlsBrBlock = mainBlock.slice(mainBlock.indexOf('class="controls-br"'));

  // Zero raw native <select> elements inside reader header or stage!
  assert.doesNotMatch(headerBlock, /<select\b/, "reader header must not contain raw <select> controls");
  assert.doesNotMatch(mainBlock, /<select\b/, "reader drawer/stage must not contain raw <select> controls");

  // Top workspace header houses the single primary Artifact Switcher and global page utilities.
  assert.match(headerBlock, /id="mapSwitch"/, "single primary Artifact Switcher lives in top workspace bar");
  assert.match(headerBlock, /id="mapTabs"/, "single primary Artifact Switcher tablist lives in top workspace bar");
  assert.doesNotMatch(headerBlock, /id="companions"/, "duplicate cryptic #companions strip is removed from header");
  assert.doesNotMatch(drawerBlock, /id="mapTabs"/, "duplicate sheet switcher is removed from inspector drawer");

  // Unified Inspector consolidates Style, Regions, Display Layers, Dynamic View, and Key in one home.
  assert.match(drawerBlock, /id="tabExplore"/, "unified Inspector exposes Explore tab");
  assert.match(drawerBlock, /id="tabView"/, "unified Inspector exposes View tab");
  assert.match(drawerBlock, /id="styles"/, "Plate style selector lives in unified Inspector View tab");
  assert.match(drawerBlock, /id="regionsBtn"/, "custom searchable Regions control lives in unified Inspector");
  assert.match(drawerBlock, /id="regionsMenu"/, "custom searchable Regions panel lives in unified Inspector");
  assert.match(drawerBlock, /id="regionFilter"/, "Regions panel supports live search filtering");
  assert.match(drawerBlock, /id="layersBtn"/, "Display layers control lives in unified Inspector");
  assert.match(drawerBlock, /id="keyToggle"/, "Key disclosure trigger lives in unified Inspector");
  assert.match(drawerBlock, /id="key"/, "Map key lives in unified Inspector");
  assert.doesNotMatch(controlsBrBlock, /id="keyToggle"/, "bottom-right controls hold pure camera navigation only");

  // Unified multi-book Volume Selector markup & merge order in reader.
  assert.match(mainBlock, /id="books"[^>]*aria-multiselectable="true"/, "Volume list declares multi-book selection");
  assert.match(mainBlock, /id="booksAll"/, "Volume header exposes select-all series control");
  assert.match(mainBlock, /id="booksCollapse"/, "Volume header exposes collapse/edit control for long series");
  assert.match(mainBlock, /id="bookFilter"/, "Volume list includes search filter for long series");

  const readerSrc = fs
    .readdirSync(path.join(root, "atlas/reader"))
    .filter((f) => f.endsWith(".js"))
    .sort()
    .map((f) => fs.readFileSync(path.join(root, "atlas/reader", f), "utf8"))
    .join("\n");
  assert.doesNotMatch(readerSrc, /<select id="volume"/, "legacy native #volume select must be removed");
  assert.match(readerSrc, /function buildMergedCatalog\(/, "reader merges multi-book journeys in catalogue order");
  assert.match(readerSrc, /function setBooks\(/, "reader supports multi-book selection state");
  assert.match(readerSrc, /function setRegion\(/, "reader drives custom searchable Regions popover");
  assert.match(readerSrc, /data-book-toggle/, "each volume row exposes direct multi-book checkbox toggle");
});

test("SVG parity covers roads/tracks, hyperlanes, road labels, displayOpts, elevation objects, Babel 64 Ringdoms, and multi-hop within cycles", (t) => {
  const { read } = fixture(t);

  // 1. Multi-hop within cycle rejected
  assert.throws(
    () =>
      read({
        places: {
          settlements: { A: [100, 100], B: [200, 200], C: [300, 300] },
          within: { A: "B", B: "C", C: "A" },
        },
      }),
    /cyclic within/,
  );

  // 2. Land SVG renders road & track kinds + inline road labels + honors displayOpts
  const landWorld = read({
    land: {
      coast: [[[100, 100], [1200, 100], [1200, 820], [100, 820]]],
      roads: [
        { name: "Old Post Road", kind: "road", minZoom: 1, points: [[200, 300], [600, 300]] },
        { name: "Smuggler Track", kind: "track", minZoom: 1, points: [[200, 420], [600, 420]] },
      ],
    },
    places: { settlements: { Port: [200, 300, 0, -12, 1], Ford: [600, 300] } },
    books: [{ title: "Chronicle", routes: [{ name: "Courier", stops: ["Port", "Ford"] }] }],
  });
  const landData = { ...landWorld, assets: { font: "", grain: "" } };
  const pRoad = map.plate(landData, "parchment");
  assert.match(pRoad.ground, /stroke-dasharray="4\.2 3"/, "SVG must render road kind");
  assert.match(pRoad.ground, /stroke-dasharray="1\.8 3"/, "SVG must render track kind");
  const zoomedLabels = pRoad.labelsAt([150, 200, 520, 320], 0.45, { zoomRatio: 2.5, showDetails: true });
  assert.match(zoomedLabels, /Old Post Road/, "zoomed SVG lettering must render inline road labels");
  const pNoNet = map.plate(landData, "parchment", { displayOpts: { networks: false, labels: false } });
  assert.doesNotMatch(pNoNet.ground, /stroke-dasharray="4\.2 3"/, "displayOpts.networks=false hides roads in SVG");

  // 3. Star chart SVG renders hyperlanes
  const starWorld = read({
    geography: {
      chart: "stars",
      core: [700, 480],
      lanes: [{ name: "Imperial Lane", kind: "hyperlane", points: [[300, 480], [1000, 480]] }],
    },
    places: { settlements: { Alpha: [300, 480], Omega: [1000, 480] } },
  });
  const pStar = map.plate({ ...starWorld, assets: { font: "", grain: "" } }, "parchment");
  assert.match(pStar.ground, /stroke-dasharray="7 4"/, "Star SVG must render hyperlanes");

  // 4. Babel allLevels config option renders all 64 Ringdoms (canon + interpretive) with engraved objects
  const babelDefault = compile({ ids: ["babel"] }).worlds[0];
  const babelFull = compile({ ids: ["babel"], allLevels: true }).worlds[0];
  assert.equal(babelDefault.geography.allLevels, false);
  assert.equal(babelFull.geography.allLevels, true);
  assert.equal(babelFull.geography.levels.levels.length, 64);
  const pBabelDefault = map.plate({ ...babelDefault, assets: { font: "", grain: "" } }, "parchment");
  const pBabelFull = map.plate({ ...babelFull, assets: { font: "", grain: "" } }, "parchment");
  assert.doesNotMatch(pBabelDefault.ground, /class="elev-levels"/);
  assert.match(pBabelFull.ground, /class="elev-levels"/);
  assert.match(pBabelFull.ground, /R7 · Algez/);
  assert.match(pBabelFull.ground, /R62 · Arcana Grus/);
  assert.match(pBabelFull.ground, /Interpretive reconstruction/);
  assert.doesNotMatch(pBabelFull.ground, /="(?:NaN|undefined|Infinity)"/);

  // 5. Generic all-canonical elevation chart renders outer callouts without Babel-specific footnote
  const canonElev = read({
    allLevels: true,
    geography: {
      chart: "elevation",
      horizon: 640,
      levels: {
        label: "All 3 Realms",
        levels: [
          { level: 1, code: "I", name: "Lower Realm", canonical: true, yTop: 640, yBottom: 700, xLeft: 480, xRight: 920 },
          { level: 2, code: "II", name: "Middle Realm", canonical: true, yTop: 580, yBottom: 640, xLeft: 480, xRight: 920 },
          { level: 3, code: "III", name: "Upper Realm", canonical: true, yTop: 520, yBottom: 580, xLeft: 480, xRight: 920 },
        ],
      },
    },
    places: { settlements: { Gate: [700, 640] } },
  });
  const pCanonElev = map.plate({ ...canonElev, assets: { font: "", grain: "" } }, "parchment");
  assert.match(pCanonElev.ground, /I · Lower Realm/);
  assert.match(pCanonElev.ground, /III · Upper Realm/);
  assert.doesNotMatch(pCanonElev.ground, /Interpretive reconstruction/);
  assert.doesNotMatch(pCanonElev.ground, /Ringdom/);

  // 6. Long land cartouche titles auto-fit cleanly inside the 340px plaque without shrinking short titles
  const ornamentMod = require("../atlas/render/ornament");
  const shortM = ornamentMod.cartoucheMetrics({ modern: false }, { name: "Middle-earth" });
  const longM = ornamentMod.cartoucheMetrics(
    { modern: false },
    { name: "Transatlantic Voyages & The Survey of the Line (1760–1786)" },
  );
  assert.equal(shortM.titleSize, 45);
  assert.ok(longM.boxW <= 340, "cartouche box stays within 340px cap");
  assert.ok(longM.name.length * longM.titleSize * 0.55 <= longM.boxW - 28, "long cartouche title fits inside plaque");
});

test("genealogy and timeline charts support cycles, mixtures, eugenics, scale breaks, lifelines, and lazy site builds", (t) => {
  const { dir } = fixture(t);
  const spec = {
    version: 1,
    maps: [
      {
        version: 1,
        id: "knot-tree",
        name: "Bootstrap & Composite Pedigree",
        title: "Temporal Saga",
        category: "Science fiction",
        geography: {
          chart: "genealogy",
          cartouche: [1180, 74],
          houses: [
            { id: "doppler", name: "House Doppler", color: "#2c6b8e" },
            { id: "gods", name: "Mainframe", color: "#b57d18" },
          ],
          bands: [
            { id: "knot", label: "Bootstrap Knot", left: 40, right: 680, top: 80, bottom: 520, kind: "world" },
            { id: "eugenics", label: "Embryo Vault", left: 720, right: 1340, top: 80, bottom: 520, kind: "program" },
          ],
          nodes: [
            { id: "charlotte", name: "Charlotte Doppler", at: [220, 200], house: "doppler", kind: "paradox", status: "erased", dates: "1971–2020", major: true },
            { id: "elisabeth", name: "Elisabeth Doppler", at: [220, 380], house: "doppler", kind: "paradox", status: "erased", dates: "2011–2053", major: true },
            { id: "noah", name: "Noah", at: [440, 380], house: "doppler", aliases: ["Hanno Tauber"], dates: "1904–1921" },
            { id: "pas", name: "Pas (Typhon)", at: [900, 180], house: "gods", kind: "god", major: true },
            { id: "silk", name: "Patera Silk", at: [900, 320], house: "gods", kind: "clone", status: "inferred" },
            { id: "horn", name: "Horn", at: [1120, 320], house: "gods" },
            { id: "silkhorn", name: "SilkHorn", at: [1010, 460], house: "gods", kind: "composite", major: true },
          ],
          unions: [
            { partners: ["elisabeth", "noah"], kind: "liaison", label: "Post-apocalypse", children: ["charlotte"] },
          ],
          edges: [
            { from: "charlotte", to: "elisabeth", kind: "bootstrap", label: "Mother of her own mother" },
            { from: "pas", to: "silk", kind: "eugenics", label: "Embryo vault", certainty: "inferred" },
            { from: "silk", to: "silkhorn", kind: "composite", label: "Body + persona" },
            { from: "horn", to: "silkhorn", kind: "composite", label: "Soul transfer" },
          ],
          annotations: [
            { at: [80, 560], title: "Bootstrap Paradox", text: "Charlotte and Elisabeth form an unoriginated causal cycle.", kind: "paradox" },
          ],
        },
        places: { regions: { "Bootstrap Knot": [40, 80, 660, 460] } },
        books: [
          {
            title: "Paradox & Composite Traces",
            routes: [
              { name: "Charlotte–Elisabeth Loop", stops: ["Charlotte Doppler", "Elisabeth Doppler", "Charlotte Doppler"], time: "1971 ↔ 2053" },
              { name: "SilkHorn Emergence", stops: ["Pas (Typhon)", "Patera Silk", "SilkHorn"], time: "Whorl → Green" },
            ],
          },
        ],
      },
      {
        version: 1,
        id: "knot-timeline",
        name: "33-Year Cycles & Deep Time",
        title: "Temporal Saga",
        category: "Science fiction",
        geography: {
          chart: "timeline",
          calendar: "Sic Mundus 33-Year Cycle",
          cartouche: [1160, 68],
          axis: {
            y: 120,
            xLeft: 80,
            xRight: 1320,
            label: "Chronological Axis",
            ticks: [
              { x: 180, label: "1953", major: true },
              { x: 460, label: "1986", major: true },
              { x: 740, label: "2019", major: true },
              { x: 960, label: "2052", major: true },
              { x: 1120, label: "//", break: true, sublabel: "Scale break" },
              { x: 1260, label: "18.9M AD", major: true },
            ],
          },
          eras: [
            { label: "Cycle I", dates: "1953–1986", xLeft: 120, xRight: 520, kind: "cycle" },
            { label: "Apocalypse", dates: "2019–2020", xLeft: 660, xRight: 860, kind: "apocalypse" },
            { label: "Black Domain", dates: "Dilation", xLeft: 1140, xRight: 1320, kind: "dilation" },
          ],
          tracks: [
            { id: "worldA", label: "Adam's World", sublabel: "World A", yTop: 180, yBottom: 420, kind: "world" },
            { id: "worldB", label: "Eva's World", sublabel: "World B", yTop: 460, yBottom: 700, kind: "world" },
          ],
          spans: [
            { label: "33-Year Loop", track: "worldA", x0: 460, x1: 740, y: 230, kind: "cycle" },
          ],
          events: [
            { id: "e1986", name: "Mikkel Arrives 1986", at: [460, 300], date: "Nov 1986", track: "worldA", kind: "jump", major: true },
            { id: "e2019", name: "Mikkel Vanishes", at: [740, 300], date: "Nov 4, 2019", track: "worldA", kind: "paradox", major: true },
            { id: "e2020", name: "Winden Apocalypse", at: [800, 340], date: "Jun 27, 2020", track: "worldA", kind: "apocalypse", major: true },
            { id: "eAlt", name: "Alt-Martha Intervenes", at: [800, 580], date: "Jun 27, 2020", track: "worldB", kind: "divergence", major: true },
          ],
          links: [
            { from: "e2019", to: "e1986", kind: "time-jump", label: "−33 years", method: "Caves" },
            { from: "e2020", to: "eAlt", kind: "world-hop", label: "Golden Orb" },
          ],
        },
        places: { regions: { "Apocalypse Split": [640, 160, 260, 560] } },
        books: [
          {
            title: "Character Lifelines",
            routes: [
              { name: "Jonas Kahnwald", stops: ["Mikkel Vanishes", "Mikkel Arrives 1986", "Winden Apocalypse", "Alt-Martha Intervenes"], time: "2019 → 1986 → 2020" },
            ],
          },
        ],
      },
    ],
  };
  const specFile = path.join(dir, "spec.json");
  fs.writeFileSync(specFile, JSON.stringify(spec));
  const model = library({ spec: specFile, reliefTier: "none" });
  assert.equal(model.worlds.length, 2);

  // Verify auto-projection of nodes/events into places.settlements without duplicating in AtlasLabels
  const genW = model.worlds[0];
  const tlW = model.worlds[1];
  assert.ok(Object.hasOwn(genW.places.settlements, "Charlotte Doppler"));
  assert.ok(Object.hasOwn(tlW.places.settlements, "Winden Apocalypse"));

  for (const w of model.worlds) {
    const data = { ...w, assets: model.shared };
    for (const styleId of Object.keys(w.styles)) {
      const p = map.plate(data, styleId);
      const svg = journeys.sheet(data, p, map.world, w.name, w.books[0].routes, 4096);
      assert.doesNotMatch(svg, /="(?:NaN|undefined|Infinity)"/);
    }
  }
  const pGen = map.plate({ ...genW, assets: model.shared }, "parchment");
  assert.match(pGen.ground, /Charlotte Doppler/);
  assert.match(pGen.ground, /SilkHorn/);
  assert.match(pGen.ground, /∞/);
  assert.match(pGen.ground, /⊕/);
  assert.equal(pGen.labelsLayout(map.world, 1).settlements.length, 0, "auto-projected genealogy nodes do not double-label");

  const pTl = map.plate({ ...tlW, assets: model.shared }, "relief");
  assert.match(pTl.ground, /Winden Apocalypse/);
  assert.match(pTl.ground, /18\.9M AD/);
  assert.equal(pTl.labelsLayout(map.world, 1).settlements.length, 0, "auto-projected timeline events do not double-label");

  // Site build, thumbnails, and compact search index
  const siteDir = path.join(dir, "site");
  buildSite(model, siteDir, { vectorOnly: true });
  const manifest = JSON.parse(fs.readFileSync(path.join(siteDir, "data", "manifest.json"), "utf8"));
  assert.equal(manifest.worlds[0].chart, "genealogy");
  assert.equal(manifest.worlds[1].chart, "timeline");
  assert.equal(manifest.styles.genealogy.relief.label, "Obsidian");
  assert.equal(manifest.styles.timeline.relief.label, "Blueprint");
  assert.match(fs.readFileSync(path.join(siteDir, "thumbs", "knot-tree.svg"), "utf8"), /<svg/);
  assert.match(fs.readFileSync(path.join(siteDir, "thumbs", "knot-timeline.svg"), "utf8"), /<svg/);

  // Validation rejects terrain on genealogy/timeline and unknown node/event refs
  const badGen = path.join(dir, "bad-gen.json");
  fs.writeFileSync(
    badGen,
    JSON.stringify({
      version: 1,
      id: "bad-gen",
      name: "Bad",
      geography: { chart: "genealogy", nodes: [{ id: "a", name: "A", at: [100, 100] }], edges: [{ from: "a", to: "missing" }] },
    }),
  );
  assert.throws(() => compile({ spec: badGen }), /unknown node missing/);

  const badTl = path.join(dir, "bad-tl.json");
  fs.writeFileSync(
    badTl,
    JSON.stringify({
      version: 1,
      id: "bad-tl",
      name: "Bad TL",
      geography: { chart: "timeline", events: [{ id: "e1", name: "E1", at: [100, 100] }], links: [{ from: "e1", to: "ghost" }] },
    }),
  );
  assert.throws(() => compile({ spec: badTl }), /unknown event ghost/);

  // Genealogy v2 rejects non-genealogical `mentorship` edges
  const badMent = path.join(dir, "bad-ment.json");
  fs.writeFileSync(
    badMent,
    JSON.stringify({
      version: 1,
      id: "bad-ment",
      name: "Bad Mentorship",
      geography: {
        chart: "genealogy",
        nodes: [
          { id: "a", name: "Master", at: [200, 200] },
          { id: "b", name: "Pupil", at: [200, 360] },
        ],
        edges: [{ from: "a", to: "b", kind: "mentorship" }],
      },
    }),
  );
  assert.throws(() => compile({ spec: badMent }), /mentorship/);
});

test("Genealogy and timeline geometry across collections and companions", () => {
  const AtlasGenealogy = require("../atlas/render/genealogy");
  const AtlasTimelineLayout = require("../atlas/render/timeline-layout");
  const dataDir = path.join(root, "data");

  // Segment vs AABB intersection (Liang–Barsky) for card-piercing gate
  function segHitsRect(x1, y1, x2, y2, rx, ry, rw, rh, pad = 1) {
    const xmin = rx - pad, xmax = rx + rw + pad, ymin = ry - pad, ymax = ry + rh + pad;
    let t0 = 0, t1 = 1;
    const dx = x2 - x1, dy = y2 - y1;
    const p = [-dx, dx, -dy, dy];
    const q = [x1 - xmin, xmax - x1, y1 - ymin, ymax - y1];
    for (let i = 0; i < 4; i++) {
      if (Math.abs(p[i]) < 1e-9) {
        if (q[i] < 0) return false;
      } else {
        const t = q[i] / p[i];
        if (p[i] < 0) {
          if (t > t1) return false;
          if (t > t0) t0 = t;
        } else {
          if (t < t0) return false;
          if (t < t1) t1 = t;
        }
      }
    }
    return t0 <= t1;
  }
  function polyHits(pts, rects, ignore) {
    let hits = 0;
    for (const r of rects) {
      if (ignore.has(r.id)) continue;
      for (let i = 1; i < pts.length; i++) {
        if (segHitsRect(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r.x, r.y, r.w, r.h, 1)) {
          hits++;
          break;
        }
      }
    }
    return hits;
  }

  // Check live collection and companion views, including trees
  // whose directory name describes a family instead of a type of chart.
  const { discoverMaps } = require("../engine/spec");
  const registered = discoverMaps().map(ref => require("../data/" + ref));
  const dirs = (chart) => {
    const sheets = registered.filter(m => require("../data/" + m.id + "/geography.json").chart === chart);
    assert.ok(sheets.length > 0, chart);
    return sheets.map(m => m.id).sort();
  };
  const genDirs = dirs("genealogy");
  for (const d of genDirs) {
    const geo = JSON.parse(fs.readFileSync(path.join(dataDir, d, "geography.json"), "utf8"));
    // Open tables put faction names on underlined headings. Their bounds
    // set those headings, while the names of members span the whole page.
    const open = registered.find(m => m.id === d).standard === 4;
    const geom = AtlasGenealogy.prepare(open ? { ...geo, standard: 4 } : geo);
    if (open) {
      for (const b of geom.bands) {
        const t = b._title;
        assert.ok(t.clear && t.x >= b.left + 1 && t.x + t.w <= b.right - 1, `${d}: heading overflows ${b.id}`);
      }
    }
    const rects = geom.nodes.map((n) => ({ id: n.id, ...n._rect }));
    for (let i = 0; i < rects.length; i++) {
      const a = rects[i];
      assert.ok(!a.sub || a.h >= 32, `${d}/${a.id}: cramped card height ${a.h}`);
      assert.doesNotMatch(`${a.displayName} ${a.sub}`, /…|\.\.\./, `${d}/${a.id}: ellipsis in card text`);
      const host = (geo.bands || []).find(
        (b) => a.cx >= b.left - 1 && a.cx <= b.right + 1 && a.cy >= b.top - 1 && a.cy <= b.bottom + 1,
      );
      if (open) {
        const member = geom.nodeById.get(a.id);
        assert.ok(!member.faction || geom.bands.some(b => b.id === member.faction), `${d}/${a.id}: missing faction heading`);
        assert.ok(a.x >= 16 && a.x + a.w <= 1384 && a.y >= 16 && a.y + a.h <= 944, `${d}/${a.id}: name outside frame`);
        for (const { _title: t } of geom.bands) {
          assert.ok(a.x + a.w < t.x || a.x > t.x + t.w || a.y > t.y + 9 || a.y + a.h < t.y - t.size,
            `${d}/${a.id}: name crosses ${t.words}`);
        }
      } else if (host) {
        assert.ok(a.x >= host.left + 1 && a.x + a.w <= host.right - 1, `${d}/${a.id}: card overflows panel ${host.id}`);
      }
      for (let j = i + 1; j < rects.length; j++) {
        const b = rects[j];
        assert.ok(
          !(a.x < b.x + b.w - 1 && a.x + a.w > b.x + 1 && a.y < b.y + b.h - 1 && a.y + a.h > b.y + 1),
          `${d}: card overlap between ${a.id} and ${b.id}`,
        );
      }
    }
    for (const h of geo.houses || []) assert.doesNotMatch(h.name, /…|\.\.\./, `${d}: ellipsis in house ${h.name}`);
    for (const e of geom.edges) {
      assert.notEqual(e.kind, "mentorship", `${d}: forbidden mentorship edge`);
      assert.equal(polyHits(e.pts, rects, new Set([e.from, e.to])), 0, `${d}: edge ${e.from}->${e.to} pierces card`);
      if (e.kind === "identity" && !e.crossRow && e.certainty !== "disputed") {
        assert.ok(Math.abs(e.fromNode.at[1] - e.toNode.at[1]) <= 24, `${d}: displaced identity ${e.from}-${e.to}`);
      }
    }
    for (const u of geom.unions) {
      const rel = new Set([...u.partners, ...(u.children || [])]);
      for (const s of [...u.partnerSegs, ...u.childSegs]) {
        assert.equal(polyHits(s.pts, rects, rel), 0, `${d}: union ${u.partners.join("+")} pierces card`);
      }
    }
    if (d !== "dark-genealogy") {
      const byId = Object.fromEntries(geo.nodes.map((n) => [n.id, n]));
      const panelOf = (n) => open ? (n.faction || "none") :
        (geo.bands || []).find((b) => n.at[0] >= b.left - 1 && n.at[0] <= b.right + 1 && n.at[1] >= b.top - 1 && n.at[1] <= b.bottom + 1)?.id || "none";
      for (const u of geo.unions || []) {
        const pPan = new Set(u.partners.map((p) => panelOf(byId[p])));
        const maxPy = Math.max(...u.partners.map((p) => byId[p].at[1]));
        for (const ch of u.children || []) {
          if (pPan.has(panelOf(byId[ch]))) {
            assert.ok(byId[ch].at[1] > maxPy + 5, `${d}: inverted union child ${u.partners.join("+")}->${ch}`);
          }
        }
      }
    }
  }

  // Verify Solar Cycle genealogy overlay toggle hides Layer 2 overlays cleanly while preserving structural pedigree
  const solarGen = library({ ids: ["solar-cycle-genealogy"], reliefTier: "none" });
  const solarData = { ...solarGen.worlds[0], assets: solarGen.shared };
  const pWithOv = map.plate(solarData, "relief", { displayOpts: { genealogyOverlays: true } });
  const pNoOv = map.plate(solarData, "relief", { displayOpts: { genealogyOverlays: false } });
  assert.ok(pNoOv.ground.length < pWithOv.ground.length, "genealogyOverlays=false hides Layer 2 ontological edges");

  // Legacy non-standard-3 genealogy with overlay edges still renders fusion/riding medallions
  const legGen = library({ ids: ["black-company-genealogy"], reliefTier: "none" });
  const legData = { ...legGen.worlds[0], assets: legGen.shared };
  const legWithOv = map.plate(legData, "relief", { displayOpts: { genealogyOverlays: true } });
  const legNoOv = map.plate(legData, "relief", { displayOpts: { genealogyOverlays: false } });
  assert.match(legWithOv.ground, /⊕|✦/, "overlays enabled renders fusion/riding medallions");
  assert.ok(legNoOv.ground.length < legWithOv.ground.length, "genealogyOverlays=false hides Layer 2 ontological edges on legacy genealogy");

  // The key uses plain words unless a book has its own
  const keyOf = (id) => {
    const lib = library({ ids: [id], reliefTier: "none" });
    const p = map.plate({ ...lib.worlds[0], assets: lib.shared }, "relief", { displayOpts: { genealogyOverlays: true } });
    return Object.values(p).filter((v) => typeof v === "string").join("");
  };
  assert.match(keyOf("solar-cycle-genealogy"), />made or bred</);
  assert.match(keyOf("solar-cycle-genealogy"), />copy \/ scan</);
  assert.match(keyOf("elderlings-genealogy"), />possession</);
  assert.doesNotMatch(keyOf("elderlings-genealogy"), />riding</);
  assert.match(keyOf("odyssey-genealogy"), />incest</);
  assert.match(keyOf("monte-cristo-genealogy"), />false belief</);

  const tlDirs = dirs("timeline");
  const archCounts = {};
  let totalTlBooks = 0;
  for (const d of tlDirs) {
    const mapJson = JSON.parse(fs.readFileSync(path.join(dataDir, d, "map.json"), "utf8"));
    totalTlBooks += (mapJson.books || []).length;
    const rawGeo = fs.readFileSync(path.join(dataDir, d, "geography.json"), "utf8");
    assert.doesNotMatch(rawGeo, /…|\.\.\./, `${d}: ellipsis in timeline geography`);
    const geo = JSON.parse(rawGeo);
    const g = AtlasTimelineLayout.prepare({ ...geo, standard: mapJson.standard });
    const archKey = g.archetype + (g.warpMeta?.mode ? `:${g.warpMeta.mode}` : "");
    archCounts[archKey] = (archCounts[archKey] || 0) + 1;

    // Event label zero-overlap & frame bounds (resting 1x events; clustered events open on zoom)
    const restEvents = g.events.filter((e) => !e._lodDetail && !e._clusterNo);
    for (let i = 0; i < restEvents.length; i++) {
      const a = restEvents[i]._labelBox;
      assert.ok(a, `${d}: missing _labelBox on ${restEvents[i].id}`);
      assert.ok(a[0] >= 12 && a[2] <= 1388 && a[1] >= 12 && a[3] <= 948, `${d}/${restEvents[i].id}: OOB label`);
      for (let j = i + 1; j < restEvents.length; j++) {
        const b = restEvents[j]._labelBox;
        if (g.course && restEvents[i]._lineBoxes && restEvents[j]._lineBoxes) {
          const over = restEvents[i]._lineBoxes.some((la) => restEvents[j]._lineBoxes.some((lb) => Math.min(la[2], lb[2]) - Math.max(la[0], lb[0]) > 2 && Math.min(la[3], lb[3]) - Math.max(la[1], lb[1]) > 2));
          assert.ok(!over, `${d}: event label overlap ${restEvents[i].id} vs ${restEvents[j].id}`);
        } else {
          assert.ok(
            !(a[0] < b[2] - 0.5 && a[2] > b[0] + 0.5 && a[1] < b[3] - 0.5 && a[3] > b[1] + 0.5),
            `${d}: event label overlap ${restEvents[i].id} vs ${restEvents[j].id}`,
          );
        }
      }
      // A painted timeline runs along its own path, which may turn back.
      if (!(mapJson.standard >= 3) && g.archetype !== "warp" && restEvents[i].t !== undefined && !restEvents[i].prologue) {
        for (let j = i + 1; j < restEvents.length; j++) {
          if (restEvents[j].t !== undefined && !restEvents[j].prologue) {
            if (restEvents[i].t < restEvents[j].t - 0.1) assert.ok(restEvents[i].at[0] <= restEvents[j].at[0] + 0.5, `${d}: X(t) inversion`);
            if (restEvents[j].t < restEvents[i].t - 0.1) assert.ok(restEvents[j].at[0] <= restEvents[i].at[0] + 0.5, `${d}: X(t) inversion`);
          }
        }
      }
    }
    // Span zero-overlap on same track (for Standard-3 stepped ribbons, compare per-era segments rather than global Y envelope)
    if (!(mapJson.standard >= 3)) {
      for (let i = 0; i < g.spans.length; i++) {
        const a = g.spans[i]._box;
        for (let j = i + 1; j < g.spans.length; j++) {
          if (g.spans[i].track !== g.spans[j].track) continue;
          const b = g.spans[j]._box;
          assert.ok(!(a[0] < b[2] - 0.5 && a[2] > b[0] + 0.5 && a[1] < b[3] - 0.5 && a[3] > b[1] + 0.5), `${d}: span overlap`);
        }
      }
    }
    // Tick label zero-overlap
    for (const ax of [g.axis, ...(g.secondaryAxes || [])].filter(Boolean)) {
      const vis = (ax.ticks || []).filter((t) => t._showLabel !== false).sort((a, b) => a.x - b.x);
      if (g.ruled) {
        // A caption may drop to another row. Check the printed type on
        // every row against every other caption, including non-neighbours.
        const { typeWidth } = require("../tools/type");
        const labels = g.engraving.filter(it => it.layer === "axis" && it.text && it.text !== ax.measures);
        // On a mixed ruler the day names belong under the part headings.
        // The six-hour graduations repeat at the foot, before the dated captions.
        const head = [], foot = [];
        const day = t => ax.runs && /^tick-day\d+$/.test(t.id);
        for (const run of ax.runs || []) {
          head.push(geo.keyLabels[run.clock]);
          for (const tick of vis.filter(t => day(t) && t.x >= run.p0 && t.x <= run.p1)) {
            head.push(tick.label);
            for (const hour of [0, 6, 12, 18]) {
              const time = tick.t - 12 + hour;
              if (time < run.t0 || time > run.t1) continue;
              const label = String(hour).padStart(2, "0");
              head.push(label);
              foot.push(label);
            }
          }
        }
        foot.push(...vis.filter(t => !day(t)).map(t => t.label));
        assert.deepEqual(labels.filter(it => it.y < ax.y).map(it => it.text), head, `${d}: ruler headings`);
        assert.deepEqual(labels.filter(it => it.y >= ax.y).map(it => it.text), foot, `${d}: ruler captions`);
        const boxes = labels.map(it => {
          const half = typeWidth(it.text, it.size, it.italic) / 2;
          const left = it.x - half, right = it.x + half;
          const [top, bottom] = it.y < ax.y ? [126, ax.y] : [ax.y, 900];
          assert.ok(left >= 16 && right <= 1384 && it.y - it.size > top && it.y + it.size * 0.3 < bottom,
            `${d}: ruler caption outside frame: ${it.text}`);
          return { left, right, top: it.y - it.size, bottom: it.y + it.size * 0.3, text: it.text };
        });
        for (const [i, a] of boxes.entries()) for (const b of boxes.slice(i + 1)) {
          assert.ok(a.right < b.left || b.right < a.left || a.bottom < b.top || b.bottom < a.top,
            `${d}: ruler tick overlap between ${a.text} and ${b.text}`);
        }
        continue;
      }
      for (let i = 1; i < vis.length; i++) {
        const w0 = AtlasTimelineLayout.measureText(vis[i - 1].label, vis[i - 1].major ? 9.6 : 8.2, { bold: true });
        const w1 = AtlasTimelineLayout.measureText(vis[i].label, vis[i].major ? 9.6 : 8.2, { bold: true });
        assert.ok(vis[i - 1].x + w0 / 2 <= vis[i].x - w1 / 2 + 0.5, `${d}: ruler tick overlap`);
      }
    }
    // Membrane pill zero-overlap
    const pbs = (g.correspondences || []).map((c) => c._pillBox).filter(Boolean);
    for (let i = 0; i < pbs.length; i++) {
      for (let j = i + 1; j < pbs.length; j++) {
        const a = pbs[i], b = pbs[j];
        assert.ok(!(a[0] < b[2] - 0.5 && a[2] > b[0] + 0.5 && a[1] < b[3] - 0.5 && a[3] > b[1] + 0.5), `${d}: membrane pill overlap`);
      }
    }
  }
  assert.ok(totalTlBooks >= 280, `expected >= 280 per-volume timeline books, got ${totalTlBooks}`);
  for (const key of ["chronicle", "braid", "clock", "warp:dilation", "warp:narrative", "cycle"]) {
    assert.ok((archCounts[key] || 0) >= 5, `expected >= 5 timelines using archetype ${key}, got ${archCounts[key] || 0}`);
  }

  // Verify selected-book focus (`activeBooks`) dims off-book events to 0.20 opacity in SVG
  const darkTl = library({ ids: ["dark-timeline"], reliefTier: "none" });
  const darkData = { ...darkTl.worlds[0], assets: darkTl.shared };
  const pBook1 = map.plate(darkData, "relief", { activeBooks: new Set([darkTl.worlds[0].books[0].title]) });
  assert.match(pBook1.ground, /opacity="\.20"/, "activeBooks must dim off-volume timeline events");
});

test("the library keeps one entry for a collection and the reader exposes chart-aware display, navigation & companion hooks", (t) => {
  const { discoverMaps } = require("../engine/spec");
  assert.ok(discoverMaps().length > 0, "stage discovery finds live atlas sheets");

  const { dir } = fixture(t);
  const model = library({
    ids: ["middle-earth", "middle-earth-beleriand", "middle-earth-genealogy", "middle-earth-timeline"],
    reliefTier: "none",
  });
  const siteDir = path.join(dir, "lotr-site");
  buildSite(model, siteDir, { vectorOnly: true });
  const manifest = JSON.parse(fs.readFileSync(path.join(siteDir, "data", "manifest.json"), "utf8"));
  assert.equal(manifest.worlds.length, 4, "manifest includes all 4 selected Middle-earth sheets");
  assert.deepEqual([...new Set(manifest.worlds.map((w) => w.title))], ["The Lord of the Rings"], "four sheets make one collection");
  assert.equal(manifest.library, undefined, "a build of chosen sheets offers nothing else");

  const html = fs.readFileSync(path.join(siteDir, "index.html"), "utf8");
  assert.match(html, /id="bibleDialog"/, "page keeps the Douay-Rheims Bible reader");
  assert.match(html, /id="workPlateDialog"/, "page keeps the reader for figures and studies");
  assert.match(html, /id="diagramIndex"/, "drawer exposes genealogy and timeline index");
  assert.match(html, /id="catalogStatus"/, "catalogue exposes active filter status and reset controls");
  assert.match(html, /id="regionsHeading"/, "regions popover exposes chart-aware heading target");
  assert.match(html, /id="(?:unitLabel|booksHeading)"/, "drawer exposes chart-aware volume/unit heading target");
  assert.match(html, /id="allLevelsState"/, "elevation quick pill separates status badge from label");
  assert.doesNotMatch(html, /<small>All levels<\/small>/, "duplicated All levels pill suffix stays removed");
  assert.match(html, /id="displayPresets"/, "Display configurator exposes chart-aware presets");
  assert.match(html, /id="displayGroups"/, "Display configurator exposes granular layer toggles");
  assert.match(html, /id="displayReset"/, "Display configurator exposes reset control");

  const readerSrc = fs
    .readdirSync(path.join(root, "atlas/reader"))
    .filter((f) => f.endsWith(".js"))
    .sort()
    .map((f) => fs.readFileSync(path.join(root, "atlas/reader", f), "utf8"))
    .join("\n");
  assert.match(readerSrc, /function sectionTermsFor\(/, "reader adapts Regions/Sectors/Tiers/Zones/Eras labels per chart");
  assert.match(readerSrc, /MR\.updateUrlHash\s*=/, "reader syncs URL hash for world/sheet deep-linking");
  assert.match(readerSrc, /prevTitle !== item\.title/, "display preferences persist across companion sheets of same work");
  assert.match(readerSrc, /c\.diagram/, "Display configurator and reader chrome recognize diagram charts");
  assert.match(readerSrc, /openBible/, "reader wires Douay-Rheims Bible companion");
  assert.match(readerSrc, /openStudy/, "reader wires Visual studies companion");
});

test("Diagram v3 engine ships all 8 archetypes across 16 live plates with 3-theme SVG/Canvas2D parity, style inheritance, hits, and clean site budgets", (t) => {
  const vm = require("node:vm");
  const { AtlasScene, AtlasDiagramRegistry } = require("../atlas/render/diagram-00-scene");
  const AtlasDiagram = require("../atlas/render/diagram");

  const expectedArchetypes = [
    "board",
    "cast-hierarchy",
    "concordance",
    "cosmology",
    "epistemic",
    "faction-board",
    "flow",
    "forks",
    "itinerary",
    "ledger",
    "mandala",
    "matrix",
    "phase-space",
    "score",
    "testimony",
  ];
  assert.deepEqual(AtlasDiagramRegistry.list(), expectedArchetypes, "all 15 diagram archetypes are registered");

  const diagramIds = [
    "ulysses-matrix",
    "moby-dick-matrix",
    "blood-meridian-flow",
    "black-company-flow",
    "elric-cosmology",
    "second-apocalypse-cosmology",
    "earthsea-epistemic",
    "piranesi-epistemic",
    "inherent-vice-board",
    "first-law-board",
    "firefall-phase",
    "three-body-phase",
    "mrs-dalloway-mandala",
    "dark-mandala",
    "red-rising-hierarchy",
    "journey-to-the-west-hierarchy",
  ];

  const model = library({ ids: diagramIds, reliefTier: "none" });
  assert.equal(model.worlds.length, 16, "all 16 v3 diagram sheets compile cleanly");

  // Strict Canvas2D execution harness verifying finite coordinates, balanced save/restore, and Display Configurator filtering
  const canvasDiagramSrc = fs.readFileSync(path.join(root, "atlas/canvas/diagram.js"), "utf8");
  const AC = {
    diagramMod: AtlasDiagram,
    sceneMod: AtlasScene,
    world: map.world,
    blitTextureLayer: () => {},
    getPath2D: (d) => ({ _d: d }),
    onClearCaches: () => {},
  };
  const makeCtx = () => {
    let depth = 0;
    let ops = 0;
    const finite = (label, ...vals) => {
      for (const v of vals) assert.ok(Number.isFinite(v), `Canvas2D non-finite ${label}: ${v}`);
    };
    return {
      letterSpacing: "0px",
      save() { depth++; },
      restore() { depth--; assert.ok(depth >= 0, "Canvas2D unbalanced restore()"); },
      scale(x, y) { finite("scale", x, y); },
      translate(x, y) { finite("translate", x, y); },
      rotate(a) { finite("rotate", a); },
      beginPath() {},
      closePath() {},
      clip() {},
      moveTo(x, y) { finite("moveTo", x, y); },
      lineTo(x, y) { finite("lineTo", x, y); },
      rect(x, y, w, h) { finite("rect", x, y, w, h); },
      roundRect(x, y, w, h, r) { finite("roundRect", x, y, w, h, Array.isArray(r) ? r[0] : r); },
      arc(x, y, r, a0, a1) { finite("arc", x, y, r, a0, a1); },
      ellipse(x, y, rx, ry, rot, a0, a1) { finite("ellipse", x, y, rx, ry, rot, a0, a1); },
      setLineDash() {},
      fill() { ops++; },
      stroke() { ops++; },
      fillText(txt, x, y) { assert.equal(typeof txt, "string"); finite("fillText", x, y); ops++; },
      strokeText(txt, x, y) { assert.equal(typeof txt, "string"); finite("strokeText", x, y); ops++; },
      createLinearGradient(x1, y1, x2, y2) { finite("linearGrad", x1, y1, x2, y2); return { addColorStop() {} }; },
      createRadialGradient(x0, y0, r0, x1, y1, r1) { finite("radialGrad", x0, y0, r0, x1, y1, r1); return { addColorStop() {} }; },
      createPattern() { return { setTransform() {} }; },
      get depth() { return depth; },
      get ops() { return ops; },
    };
  };
  vm.runInNewContext(canvasDiagramSrc, {
    _AtlasCanvasInternals: AC,
    document: { createElement: () => ({ width: 0, height: 0, getContext: makeCtx }) },
    DOMMatrix: undefined,
    Math,
    Map,
    WeakMap,
    Set,
    Array,
    Object,
    Number,
    String,
    Boolean,
  });

  const archCounts = Object.create(null);
  for (const w of model.worlds) {
    assert.equal(w.geography.chart, "diagram");
    archCounts[w.geography.archetype] = (archCounts[w.geography.archetype] || 0) + 1;
    const data = { ...w, assets: model.shared };
    for (const styleId of ["parchment", "relief", "ink"]) {
      const p = map.plate(data, styleId);
      const svg = journeys.sheet(data, p, map.world, w.name, [], 2800);
      assert.doesNotMatch(svg, /[a-z-]+="(?:NaN|undefined|Infinity|null)"/i, `${w.id}/${styleId} has invalid SVG attr`);
      assert.doesNotMatch(svg, />(?:NaN|undefined|Infinity)</, `${w.id}/${styleId} has invalid SVG text`);
      assert.equal(p.labelsLayout(map.world, 1).settlements.length, 0, `${w.id} suppresses duplicate default pins`);
      assert.ok((p.geom?.hits?.length || 0) >= 15, `${w.id}/${styleId} registers rich interactive hit regions`);

      const ctx = makeCtx();
      AC.drawDiagramBase(ctx, w.styles[styleId], data, p.geom, map.world);
      assert.equal(ctx.depth, 0, `${w.id}/${styleId} Canvas2D save/restore depth must balance`);
      assert.ok(ctx.ops > 50, `${w.id}/${styleId} Canvas2D executes rich draw stream`);
      const hctx = makeCtx();
      AC.drawDiagramHover(hctx, w.styles[styleId], { item: p.geom.hits[0] }, 1);
      assert.equal(hctx.depth, 0, `${w.id}/${styleId} Canvas2D hover save/restore depth must balance`);
      assert.ok(hctx.ops >= 2, `${w.id}/${styleId} Canvas2D hover draws halo + accent ring`);
    }
    // Verify Display Configurator toggles filter layers cleanly in both SVG and Canvas2D
    const pFull = map.plate(data, "parchment");
    const pMin = map.plate(data, "parchment", { displayOpts: { ornaments: false, networks: false, titles: false } });
    assert.ok(pMin.ground.length < pFull.ground.length, `${w.id} SVG responds to Display Configurator layer toggles`);
    const cFull = makeCtx();
    AC.drawDiagramBase(cFull, w.styles.parchment, data, pFull.geom, map.world);
    const cMin = makeCtx();
    AC.drawDiagramBase(cMin, w.styles.parchment, data, pFull.geom, map.world, {
      displayOpts: { ornaments: false, networks: false, titles: false },
    });
    assert.ok(cMin.ops < cFull.ops, `${w.id} Canvas2D responds to Display Configurator layer toggles`);
  }
  const coreArchetypes = [
    "cast-hierarchy",
    "cosmology",
    "epistemic",
    "faction-board",
    "flow",
    "mandala",
    "matrix",
    "phase-space",
  ];
  for (const arch of coreArchetypes) {
    assert.equal(archCounts[arch], 2, `archetype ${arch} ships 2 distinct canonical plates`);
  }

  // Verify custom diagram style inheritance through compile() and SVG rendering
  const { dir, write } = fixture(t);
  const customEngine = path.join(dir, "diag-engine");
  fs.mkdirSync(path.join(customEngine, "styles"), { recursive: true });
  fs.writeFileSync(
    path.join(customEngine, "styles", "40-slate.json"),
    JSON.stringify({
      id: "slate",
      extends: "parchment",
      diagram: {
        label: "Slate Folio",
        palette: { accent: "#225577" },
        layers: { grid: false },
      },
    }),
  );
  const inherited = compile({ ids: ["ulysses-matrix"], engine: customEngine }).worlds[0];
  assert.equal(inherited.styles.slate.diagram, true);
  assert.equal(inherited.styles.slate.label, "Slate Folio");
  assert.equal(inherited.styles.slate.accent, "#225577");
  assert.equal(inherited.styles.slate.layers.grid, false);
  assert.equal(inherited.styles.slate.layers.nodes, true);
  const pSlate = map.plate({ ...inherited, assets: model.shared }, "slate");
  assert.doesNotMatch(pSlate.ground, /[a-z-]+="(?:NaN|undefined|Infinity|null)"/i, "inherited diagram style renders clean SVG");

  // Verify lazy site build, thumbnails, manifest metadata, and library plates with diagram sheets
  const siteModel = library({
    ids: ["ulysses", "ulysses-timeline", "ulysses-matrix", "elric", "elric-cosmology", "black-company-flow"],
    reliefTier: "none",
  });
  const siteDir = path.join(dir, "diagram-site");
  buildSite(siteModel, siteDir, { vectorOnly: true });
  const manifest = JSON.parse(fs.readFileSync(path.join(siteDir, "data", "manifest.json"), "utf8"));
  assert.equal(manifest.styles.diagram.parchment.label, "Folio");
  assert.equal(manifest.styles.diagram.relief.label, "Obsidian");
  assert.equal(manifest.styles.diagram.ink.label, "Ink");
  const elricCos = manifest.worlds.find((w) => w.id === "elric-cosmology");
  assert.equal(elricCos.chart, "diagram");
  assert.equal(elricCos.archetype, "cosmology");
  assert.equal(elricCos.preferDark, true);
  for (const id of ["ulysses-matrix", "elric-cosmology", "black-company-flow"]) {
    const thumb = fs.readFileSync(path.join(siteDir, "thumbs", id + ".svg"), "utf8");
    assert.match(thumb, /<svg/);
    assert.ok(Buffer.byteLength(thumb, "utf8") < plateBudget.diagram * 1024, id + " site thumbnail exceeds budget");
  }

  // Validation rejects unknown diagram archetype and terrain on diagram charts
  const badArchPath = write(
    {
      version: 1,
      id: "bad-diag",
      name: "Bad Diagram",
      geography: { chart: "diagram", archetype: "nonexistent", spec: {} },
    },
    "bad-diag.json",
  );
  assert.throws(() => compile({ spec: badArchPath }), /invalid diagram archetype/);

  const badLandPath = write(
    {
      version: 1,
      id: "bad-diag-land",
      name: "Bad Diagram Terrain",
      geography: { chart: "diagram", archetype: "matrix", spec: {} },
      land: { coast: [[[0, 0], [100, 0], [50, 100]]] },
    },
    "bad-diag-land.json",
  );
  assert.throws(() => compile({ spec: badLandPath }), /terrain cannot appear on a diagram chart/);
});
