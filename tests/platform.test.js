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
