const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { typeWidth } = require("../tools/type");

const root = path.resolve(__dirname, "..");

function playwrightSkip() {
  const python = process.env.PYTHON;
  if (!python) return "Set PYTHON to an interpreter with Playwright";
  const probe = spawnSync(python, ["-c", "import playwright"], { stdio: "ignore", timeout: 10000 });
  if (probe.error || probe.status !== 0) return `Playwright is not installed in ${python}`;
  return false;
}
const skipPlaywright = playwrightSkip();

// Two small sheets with faults anyone would see: a coast crammed into one
// corner, a title over a town, a place on the edge, and a tree whose cards
// lie on each other.
const broken = {
  version: 1,
  maps: [
    {
      version: 1,
      id: "broken-coast",
      name: "Broken Coast",
      geography: { note: "This verified ledger records every \"known\" harbour." },
      land: { coast: [[[60, 60], [420, 70], [400, 300], [70, 280]]] },
      places: {
        settlements: { "Gull Rock": [150, 150], "Gull Rock Lighthouse Station": [160, 156], "Far Cape": [1396, 500], Mill: [300, 220] },
        titles: { "THE GREAT NORTHERN HEADLANDS": [300, 222] },
      },
      books: [
        {
          title: "The Coast",
          sources: ["https://example.org/coast", "https://example.org/never"],
          routes: [
            { name: "Ada", stops: ["Gull Rock", "Mill"], refs: [0] },
            {
              name: "Ben",
              stops: ["Gull Rock"],
              refs: [0],
              note: "Ben waits at the rock for a ship that never comes, and the keeper of the light tells him every evening that the ship " +
                "has been seen far out beyond the bar, though nobody else has ever seen it, and on the last night of the story he walks " +
                "out along the causeway to look for it himself.",
            },
          ],
        },
      ],
    },
    {
      version: 1,
      id: "broken-tree",
      name: "Broken Tree",
      geography: {
        chart: "genealogy",
        nodes: [
          { id: "a", name: "Aldric", at: [300, 300] },
          { id: "b", name: "Brenna", at: [330, 310] },
          { id: "c", name: "Corwin", at: [900, 300] },
        ],
        edges: [{ from: "a", to: "c", kind: "kin" }],
      },
    },
  ],
};

function fixture(t) {
  const scratch = path.join(root, ".scratch");
  fs.mkdirSync(scratch, { recursive: true });
  const dir = fs.mkdtempSync(path.join(scratch, "review-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const spec = path.join(dir, "broken.json");
  fs.writeFileSync(spec, JSON.stringify(broken));
  return { dir, spec };
}

const kinds = (findings, level) => [...new Set(findings.filter(f => f.level === level).map(f => f.kind))].sort();

test("type is measured in the sheet's own font, as the browser sets it", () => {
  // Widths Chromium reported for these lines on the Dune family tree.
  assert.ok(Math.abs(typeWidth("Paul Atreides", 10.4) / 55.25 - 1) < 0.02);
  assert.ok(Math.abs(typeWidth("Kwisatz Haderach, a generation early", 8.6, true) / 115.97 - 1) < 0.02);
});

test("the review passes a good sheet and names each fault on a broken one", (t) => {
  const good = review(compile({ ids: ["treasure-island"] }).worlds[0]);
  assert.deepEqual(good.filter(f => f.level === "must"), []);

  const [coast, tree] = compile({ spec: fixture(t).spec }).worlds.map(w => review(w, { full: false }));
  assert.deepEqual(kinds(coast, "must"), ["About the data, not the book", "Bare ground", "Name left off the sheet", "Name over another place’s mark"]);
  assert.deepEqual(kinds(coast, "look"), ["Blob coastline", "Jargon", "Journey with one stop", "Long note", "Nothing to read", "Place no journey visits", "Source never cited", "Straight quotes"]);
  const said = coast.map(f => f.what);
  assert.ok(said.includes("“Far Cape” at 1396,500 has no room for its name"));
  assert.ok(said.includes("the title “THE GREAT NORTHERN HEADLANDS” at 300,216 covers the mark of “Mill” at 300,220"));
  assert.ok(said.includes("1 entry in the sources of “The Coast”: 1 https://example.org/never"));
  assert.match(said.find(s => s.includes("cells hold nothing")), /more than half the sheet/);

  assert.deepEqual(kinds(tree, "must"), ["Bare ground", "Cards over each other", "No source given", "Type hidden under another shape"]);
  assert.ok(tree.some(f => f.what === "“Aldric” (a) at 300,300 and “Brenna” (b) at 330,310 overlap by 48 by 14 units"));
});

test("review.js exits 1 while anything must be fixed, and prints JSON on request", (t) => {
  const run = (...args) => spawnSync(process.execPath, ["tools/review.js", ...args], { cwd: root, encoding: "utf8" });
  const bad = run("--spec", fixture(t).spec, "--json");
  assert.equal(bad.status, 1, bad.stderr);
  const found = JSON.parse(bad.stdout);
  assert.deepEqual([...new Set(found.map(f => f.sheet))], ["broken-coast", "broken-tree"]);
  assert.ok(found.every(f => ["must", "look"].includes(f.level) && f.kind && f.what && f.fix));

  const good = run("treasure-island");
  assert.equal(good.status, 0, good.stderr);
  assert.match(good.stdout, /^treasure-island · Treasure Island · 0 things to fix, \d+ to look at$/m);
  assert.equal(run("no-such-sheet").status, 1);
});

test("preview.py draws a sheet of one's own, whole or in part", { skip: skipPlaywright }, (t) => {
  const { dir, spec } = fixture(t);
  const out = path.join(dir, "pictures");
  const done = spawnSync(process.env.PYTHON, ["tools/preview.py", "--spec", spec, "--width", "350", "--crop", "40,40,460,300", "--out", out],
    { cwd: root, encoding: "utf8", timeout: 300000 });
  assert.equal(done.status, 0, done.stderr);
  const pictures = done.stdout.trim().split("\n");
  assert.deepEqual(pictures.map(p => path.basename(p)), ["broken-coast-crop-40-40-460-300.png", "broken-tree-crop-40-40-460-300.png"]);
  for (const picture of pictures) {
    const png = fs.readFileSync(picture);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [350, Math.round((350 * 300) / 460)]);
  }
  const wrong = spawnSync(process.env.PYTHON, ["tools/preview.py", "--spec", spec, "--reader", "--select", "node=aldrik", "--out", out],
    { cwd: root, encoding: "utf8", timeout: 300000 });
  assert.equal(wrong.status, 1);
  assert.match(wrong.stderr, /nothing on broken-tree answers to node=aldrik\. Try node=a, node=b, node=c/);
});

test("a mixed map discloses estimates on the plate without marking known places uncertain", () => {
  const [w] = compile({ spec: path.join(root, "data/journey-to-the-west/map.json") }).worlds;
  const check = scale => review({ ...w, geography: { ...w.geography, allEstimated: false, scale } })
    .some(f => f.kind === "Mostly estimates");
  assert.ok(check({ label: "Ordinal sequence" }));
  assert.ok(check({ label: "500 km", width: 120, units: "km" }));
  assert.ok(!check({ label: "MOST POSITIONS ESTIMATED" }));
  assert.ok(!check({ label: "50 miles · Most positions estimated", width: 245, units: "mi" }));
});

test("focal compositions allow intentional negative space without triggering Bare ground", (t) => {
  const [coast] = compile({ spec: fixture(t).spec }).worlds;
  assert.ok(review(coast).some(f => f.kind === "Bare ground"));
  const focalCoast = { ...coast, geography: { ...coast.geography, composition: "focal" } };
  assert.ok(!review(focalCoast).some(f => f.kind === "Bare ground"));
});

test("review audits timeline empty canvas, leader crossings, scale-break collisions, dynamic presets, and ink mode", () => {
  const [cfTl, wkTl, scTl, duneTl, wotTl] = compile({
    ids: ["coldfire-timeline", "wizard-knight-timeline", "solar-cycle-timeline", "dune-timeline", "wheel-of-time-timeline"],
  }).worlds;
  const cfFindings = review(cfTl);
  assert.deepEqual(cfFindings.filter(f => f.level === "must"), [], "coldfire-timeline has nothing that must be mended");
  const wkFindings = review(wkTl);
  assert.deepEqual(wkFindings.filter(f => f.level === "must"), [], "wizard-knight-timeline has nothing that must be mended");
  assert.deepEqual(review(scTl).filter(f => f.level === "must"), [], "standard-3 solar-cycle-timeline has zero MUST FIX findings");
  const sparse = structuredClone(duneTl);
  sparse.geography.spans = [];
  sparse.geography.tracks = [sparse.geography.tracks[0]];
  sparse.geography.events = sparse.geography.events.slice(0, 4).map(e => ({ ...e, track: sparse.geography.tracks[0].id }));
  sparse.geography.links = [];
  assert.ok(review(sparse).some(f => f.kind === "Empty timeline canvas"), "flags empty resting canvas on sparse timeline");
  const brokenBreak = structuredClone(wotTl);
  for (const ev of brokenBreak.geography.events) delete ev.minZoom;
  brokenBreak.geography.scale.segments[0].weight = 0.02;
  brokenBreak.geography.scale.segments[1].weight = 0.02;
  assert.ok(review(brokenBreak).some(f => f.kind === "Scale-break label collision"));
  const brokenPreset = structuredClone(duneTl);
  for (const ev of brokenPreset.geography.events) delete ev.minZoom;
  brokenPreset.geography.scale.segments[1].weight = 0.02;
  assert.ok(review(brokenPreset).some(f => f.what.includes("[preset:")), "audits declared dynamic presets");
  const crowded = structuredClone(duneTl);
  for (const ev of crowded.geography.events) delete ev.minZoom;
  crowded.geography.scale.segments[1].weight = 0.14;
  assert.ok(review(crowded).some(f => f.kind === "Crossing leader elbows"), "flags crossing leader elbows on crowded timeline");
});

test("review catches templated visit notes, floating blob coastlines, and rectangular biome patches", () => {
  const [ti] = compile({ ids: ["treasure-island"], reliefTier: "none" }).worlds;
  const baseline = review(ti);
  assert.equal(baseline.filter(f => ["Templated visit notes", "Blob coastline", "Rectangular biome patches"].includes(f.kind)).length, 0);

  // 1. Templated visit notes: LOOK AT at 25-39%, MUST FIX at >= 40%, clean on varied prose.
  const stops = Object.keys(ti.places.settlements).slice(0, 10);
  const makeVisits = (notes) => notes.map((note, i) => ({
    id: `t/v${i}`,
    place: stops[i % stops.length],
    label: `Stop ${i + 1}`,
    locator: `Ch. ${i + 1}`,
    note,
    refs: [0],
    links: [],
  }));
  const goodNotes = [
    "Jim climbs the masthead to spy out the northern anchorage.",
    "Silver haggles over provisions along the damp quay.",
    "The doctor inspects the palisade timbers for dry rot.",
    "Ben Gunn signals from the pine ridge above the creek.",
    "Hands steers the schooner toward the tidal sandbar.",
    "The squire posts double sentries after the dusk musket shot.",
    "Smollett raises the ensign above the log-house roof.",
    "Gray slips through the brush to warn the shore party.",
    "The tide recedes and exposes the sunken mooring chains.",
    "They haul the bar silver down the steep gravel chute.",
  ];
  const lookNotes = [...goodNotes];
  for (let i = 0; i < 3; i++) lookNotes[i] = `Jim passes through ${stops[i]} during Ch. ${i + 1}.`; // 3/10 = 30% -> look
  const mustNotes = [...goodNotes];
  for (let i = 0; i < 5; i++) mustNotes[i] = `Jim reaches ${stops[i]} (Ch. ${i + 1}).`; // 5/10 = 50% -> must

  const withVisits = (notes) => {
    const copy = structuredClone(ti);
    copy.books[0].routes = [{ name: "Jim", stops: notes.map((_, i) => stops[i % stops.length]), refs: [0], note: "Voyage.", visits: makeVisits(notes) }];
    return copy;
  };
  assert.equal(review(withVisits(goodNotes)).filter(f => f.kind === "Templated visit notes").length, 0);
  assert.ok(review(withVisits(lookNotes)).some(f => f.level === "look" && f.kind === "Templated visit notes"));
  assert.ok(review(withVisits(mustNotes)).some(f => f.level === "must" && f.kind === "Templated visit notes"));

  // 2. Floating blob coastline: LOOK AT when N < 100, MUST FIX when N >= 100, clean on indented organic coast.
  const oval = (n) => Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    return [700 + 320 * Math.cos(a), 480 + 220 * Math.sin(a)];
  });
  const indented = Array.from({ length: 140 }, (_, i) => {
    const a = (2 * Math.PI * i) / 140;
    const mod = 1 + 0.42 * Math.sin(5 * a) + 0.25 * Math.cos(9 * a);
    return [700 + 260 * mod * Math.cos(a), 480 + 180 * mod * Math.sin(a)];
  });
  const lowBlob = structuredClone(ti);
  lowBlob.land.coast = [oval(48)];
  assert.ok(review(lowBlob).some(f => f.level === "look" && f.kind === "Blob coastline"));
  const highBlob = structuredClone(ti);
  highBlob.land.coast = [oval(140)];
  assert.ok(review(highBlob).some(f => f.level === "must" && f.kind === "Blob coastline"));
  const organicCoast = structuredClone(ti);
  organicCoast.land.coast = [indented];
  assert.equal(review(organicCoast).filter(f => f.kind === "Blob coastline").length, 0);

  // 3. Rectangular biome patches: LOOK AT when > 75% (4/5), MUST FIX when >= 90% (2/2), clean on organic shapes.
  const boxPoly = (x, y) => [[x, y], [x + 120, y], [x + 120, y + 90], [x, y + 90]];
  const cPoly = (x, y) => [
    [x, y], [x + 120, y], [x + 120, y + 25], [x + 30, y + 25],
    [x + 30, y + 85], [x + 120, y + 85], [x + 120, y + 110], [x, y + 110],
  ];
  const lookBiomes = structuredClone(ti);
  lookBiomes.land.forests = [boxPoly(150, 150), boxPoly(350, 150), boxPoly(550, 150), boxPoly(750, 150), cPoly(950, 150)];
  lookBiomes.land.deserts = [];
  assert.ok(review(lookBiomes).some(f => f.level === "look" && f.kind === "Rectangular biome patches"));
  const mustBiomes = structuredClone(ti);
  mustBiomes.land.forests = [boxPoly(150, 150), boxPoly(450, 250)];
  mustBiomes.land.deserts = [];
  assert.ok(review(mustBiomes).some(f => f.level === "must" && f.kind === "Rectangular biome patches"));
  const cleanBiomes = structuredClone(ti);
  cleanBiomes.land.forests = [cPoly(150, 150), cPoly(450, 250)];
  cleanBiomes.land.deserts = [];
  assert.equal(review(cleanBiomes).filter(f => f.kind === "Rectangular biome patches").length, 0);

  // 4. Loophole A: parenthetical stage/anchor boilerplate templates trigger Templated visit notes.
  const stageNotes = Array.from({ length: 10 }, (_, i) =>
    `Turning Point ${i + 1} (Year ${1160 + i} BS, act ${i}) marks this stage of Saga · Ch. ${i + 1}.`,
  );
  assert.ok(review(withVisits(stageNotes)).some(f => f.level === "must" && f.kind === "Templated visit notes"));
  const anchorNotes = [...goodNotes];
  for (let i = 0; i < 3; i++) {
    anchorNotes[i] = `Beat ${i + 1} (c. ${1680 + i}): Distinct opening ${i} anchors Ch. ${i + 1}, pp. ${20 + i} along the cycle.`;
  }
  assert.ok(review(withVisits(anchorNotes)).some(f => f.level === "look" && f.kind === "Templated visit notes"));

  // 5. Loophole B: cross-route duplicate visits trigger LOOK AT; cross-stop copy-paste >= 40% triggers MUST FIX.
  const crossRoute = structuredClone(ti);
  crossRoute.books[0].routes = [
    { name: "Jim", stops: stops.slice(0, 6), refs: [0], note: "First.", visits: makeVisits(goodNotes.slice(0, 6)) },
    { name: "Silver", stops: stops.slice(0, 6), refs: [0], note: "Second.", visits: makeVisits(goodNotes.slice(0, 6)) },
  ];
  assert.ok(review(crossRoute).some(f => f.level === "look" && f.kind === "Duplicate visit notes"));

  const crossStop = structuredClone(ti);
  const repeatedNote = "The schooner beats east through heavy rain while the deck watch trims the stays.";
  crossStop.books[0].routes = [{
    name: "Jim",
    stops,
    refs: [0],
    note: "Voyage.",
    visits: stops.map((pl, i) => ({
      id: `t/d${i}`,
      place: pl,
      label: `Stop ${i + 1}`,
      locator: `Ch. ${i + 1}`,
      note: i < 5 ? repeatedNote : goodNotes[i],
      refs: [0],
      links: [],
    })),
  }];
  assert.ok(review(crossStop).some(f => f.level === "must" && f.kind === "Duplicate visit notes"));

  // 5b. Loophole B: genealogy visits verbatim copying nodes[*].note trigger MUST FIX.
  const [iliadGen] = compile({ ids: ["iliad-genealogy"], reliefTier: "none" }).worlds;
  const copyGen = structuredClone(iliadGen);
  const sampleNodes = copyGen.geography.nodes.filter(n => n.note).slice(0, 4);
  copyGen.books = [{
    title: "Test Book",
    sources: copyGen.geography.sources,
    routes: [{
      name: "Copied Walk",
      stops: sampleNodes.map(n => n.id),
      refs: [0],
      note: "Route.",
      visits: sampleNodes.map((n, i) => ({
        id: `g/v${i}`,
        place: n.id,
        label: n.name,
        locator: n.locator || `Book ${i + 1}`,
        note: n.note,
        refs: [0],
        links: [],
      })),
    }],
  }];
  assert.ok(review(copyGen).some(f => f.level === "must" && f.kind === "Duplicate genealogy notes"));

  // 6. Loophole C: inset box cannot hide a smaller floating blob landmass; pebble-island ovals trigger LOOK AT.
  const maskedBlob = structuredClone(ti);
  const insetBox = [[60, 60], [660, 60], [660, 560], [60, 560]];
  const secondOval = Array.from({ length: 120 }, (_, i) => {
    const a = (2 * Math.PI * i) / 120;
    return [1020 + 180 * Math.cos(a), 480 + 140 * Math.sin(a)];
  });
  maskedBlob.land.coast = [insetBox, secondOval];
  assert.ok(review(maskedBlob).some(f => f.level === "must" && f.kind === "Blob coastline"));

  const pebbleSheet = structuredClone(ti);
  const pebbles = Array.from({ length: 10 }, (_, i) =>
    Array.from({ length: 20 }, (__, k) => {
      const a = (2 * Math.PI * k) / 20;
      return [200 + (i % 5) * 180 + 14 * Math.cos(a), 200 + Math.floor(i / 5) * 200 + 10 * Math.sin(a)];
    }),
  );
  pebbleSheet.land.coast = [indented, ...pebbles];
  assert.ok(review(pebbleSheet).some(f => f.level === "look" && f.kind === "Pebble island ovals"));
});

test("preview can check one linked card on desktop and phone in every style",
  { skip: skipPlaywright }, t => {
    const dir = path.join(fixture(t).dir, "proof");
    const spec = "data/iliad-genealogy/map.json";
    const result = spawnSync(process.env.PYTHON, ["tools/preview.py", "--spec", spec, "--reader",
      "--select", "node=hector", "--all-styles", "--check-back", "--out", dir, "--wait", "200"],
    { cwd: root, encoding: "utf8", timeout: 300000 });
    assert.equal(result.status, 0, result.stdout + result.stderr);
    const names = fs.readdirSync(dir);
    const [sheet] = compile({ spec: path.resolve(root, spec) }).worlds;
    for (const style of Object.keys(sheet.styles)) {
      for (const suffix of ["", "-desktop", "-phone", "-desktop-node-hector", "-phone-node-hector"]) {
        const name = sheet.id + "-" + style + suffix + ".png";
        assert.ok(names.includes(name) && fs.statSync(path.join(dir, name)).size > 0, name);
      }
    }
  });

test("Back restores the addressed set and its member buttons on desktop and phone",
  { skip: skipPlaywright }, t => {
    const dir = path.join(fixture(t).dir, "proof");
    const result = spawnSync(process.env.PYTHON, ["tools/preview.py",
      "--spec", "data/treasure-island/map.json", "--reader", "--check-back",
      "--select", "set=landfall", "--select", "overlays=flints-bearings,currents-tides",
      "--out", dir, "--wait", "200"], { cwd: root, encoding: "utf8", timeout: 300000 });
    assert.equal(result.status, 0, result.stdout + result.stderr);
    for (const view of ["desktop", "phone"]) {
      assert.ok(fs.existsSync(path.join(dir, `treasure-island-${view}-set-landfall.png`)));
    }
  });
