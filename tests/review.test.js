const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { typeWidth } = require("../tools/type");

const root = path.resolve(__dirname, "..");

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

  const [coast, tree] = compile({ spec: fixture(t).spec }).worlds.map(review);
  assert.deepEqual(kinds(coast, "must"), ["About the data, not the book", "Bare ground", "Name left off the sheet", "Name over another place’s mark"]);
  assert.deepEqual(kinds(coast, "look"), ["Jargon", "Journey with one stop", "Long note", "Nothing to read", "Place no journey visits", "Source never cited", "Straight quotes"]);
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
  assert.match(good.stdout, /^treasure-island · Flint’s Island · 0 things to fix, \d+ to look at$/m);
  assert.equal(run("no-such-sheet").status, 1);
});

test("preview.py draws a sheet of one's own, whole or in part", { skip: !process.env.PYTHON && "Set PYTHON to an interpreter with Playwright" }, (t) => {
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
  const [pfTl, wkTl, scTl] = compile({ ids: ["pirate-freedom-timeline", "wizard-knight-timeline", "solar-cycle-timeline"] }).worlds;
  const pfFindings = review(pfTl);
  assert.deepEqual(pfFindings, [], "remediated pirate-freedom-timeline has zero review findings");
  const sparsePf = structuredClone(pfTl);
  sparsePf.geography.spans = [];
  sparsePf.geography.tracks = [sparsePf.geography.tracks[0]];
  sparsePf.geography.events = sparsePf.geography.events.slice(0, 4).map(e => ({ ...e, track: sparsePf.geography.tracks[0].id }));
  sparsePf.geography.links = [];
  assert.ok(review(sparsePf).some(f => f.kind === "Empty timeline canvas"), "flags empty resting canvas on sparse timeline");
  const wkFindings = review(wkTl);
  assert.deepEqual(wkFindings.filter(f => f.level === "must"), [], "remediated wizard-knight-timeline has zero MUST FIX findings");
  const brokenBreak = structuredClone(wkTl);
  for (const ev of brokenBreak.geography.events) delete ev.minZoom;
  brokenBreak.geography.warp.axisA.scale.segments[0].weight = 0.02;
  brokenBreak.geography.warp.axisB.scale.segments[0].weight = 0.02;
  assert.ok(review(brokenBreak).some(f => f.kind === "Scale-break label collision"));
  const brokenPreset = structuredClone(wkTl);
  for (const ev of brokenPreset.geography.events) delete ev.minZoom;
  brokenPreset.geography.warp.axisA.scale.segments[1].weight = 0.02;
  assert.ok(review(brokenPreset).some(f => f.what.includes("[preset:")), "audits declared dynamic presets");
  assert.deepEqual(review(scTl).filter(f => f.level === "must"), [], "remediated solar-cycle-timeline has zero MUST FIX findings");
  const crowdedSc = structuredClone(scTl);
  for (const ev of crowdedSc.geography.events) delete ev.minZoom;
  crowdedSc.geography.scale.segments[1].weight = 0.14;
  assert.ok(review(crowdedSc).some(f => f.kind === "Crossing leader elbows"), "flags crossing leader elbows on crowded timeline");
});

test("preview can check one linked card on desktop and phone in every style",
  { skip: !process.env.PYTHON && "Set PYTHON to an interpreter with Playwright" }, t => {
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
