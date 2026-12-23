// The strict list for sheets drawn to standard 3, tried on small sheets that have the
// faults the cold visual reviews found in published ones.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const map = require("../atlas/cartography");
const { plateStyle } = require("../tools/build");
const { strict, strikes, sharedRun } = require("../tools/review/strict");
const { lineage } = require("../tools/review/lineage");
const { tally, worse, settle, read } = require("../tools/review/baseline");
const { discoverMaps } = require("../engine/spec");

const root = path.resolve(__dirname, "..");
const SOURCE = ["A. Writer, A Book (A Press, 1901)"];

const coast = {
  version: 1, id: "loose-coast", name: "Loose Coast",
  geography: { cartouche: [180, 100], ships: [[640, 700, 0.8]] },
  land: {
    coast: [[[80, 230], [560, 210], [600, 420], [540, 600], [90, 590]], [[800, 220], [1300, 240], [1310, 620], [820, 600]]],
    // One river reaches the sea. The other starts and stops in open country.
    rivers: [[[300, 300], [330, 420], [320, 594]], [[960, 330], [1000, 380], [1060, 420]]],
    roads: [{ kind: "road", name: "Mill Road", points: [[150, 300], [180, 420], [280, 520], [440, 540]] }],
  },
  places: { settlements: { Mill: [150, 300], Ford: [440, 540], Over: [900, 400], Barrow: { at: [1200, 500], offset: [-10, 80] } }, titles: { "THE GREY SOUND": [640, 660] } },
  passages: [{ from: "Mill", to: "Ford", mode: "land", via: [[400, 300]] }, { from: "Ford", to: "Over", mode: "land", via: [[640, 480]] }],
  books: [{ title: "The Coast", sources: SOURCE, routes: [{ name: "Ada", stops: ["Mill", "Ford", "Over"], refs: [0] }] }],
};
const tree = {
  version: 1, id: "loose-tree", name: "Loose Tree",
  geography: {
    chart: "genealogy", sources: SOURCE, subtitle: "Six cast · contested links marked", cartouche: [700, 36],
    bands: [{ id: "one", label: "The first house of the northern line", left: 30, right: 1370, top: 80, bottom: 420 }, { id: "two", label: "The second house of the northern line", left: 30, right: 1370, top: 440, bottom: 860 }],
    nodes: [["a", 160, 300], ["b", 600, 300], ["c", 1000, 300], ["d", 160, 700], ["e", 600, 700], ["f", 1000, 700], ["g", 1250, 200], ["h", 1250, 600]].map(([id, x, y]) => ({ id, name: "Person " + id.toUpperCase(), at: [x, y] })),
    unions: [],
    edges: [{ from: "a", to: "d", kind: "parent" }, { from: "b", to: "e", kind: "bond" }, { from: "c", to: "e", kind: "oath", via: [[800, 500], [600, 500]] }, { from: "c", to: "f", kind: "oath" }, { from: "g", to: "h", kind: "parent" }],
  },
};
const era = (id, label, t0, t1) => ({ id, label, t0, t1, segment: "s", kind: "epoch" });
const time = {
  version: 1, id: "loose-time", name: "Loose Time",
  geography: {
    chart: "timeline", archetype: "chronicle", sources: SOURCE, cartouche: [700, 36],
    scale: { unit: "year", xLeft: 162, xRight: 1368, segments: [{ id: "s", t0: 0, t1: 100, weight: 1, mode: "linear" }] },
    axis: { label: "Years", ticks: [{ t: 10, segment: "s", label: "Ten", major: true }, { t: 90, segment: "s", label: "Ninety", major: true }] },
    eras: [era("early", "The early years", 0, 50), era("late", "The late years", 50, 100)],
    tracks: [{ id: "x", label: "Town", kind: "world", yTop: 200, yBottom: 480 }, { id: "y", label: "Country", kind: "world", yTop: 500, yBottom: 800 }],
    events: [
      { id: "p", name: "The mill burns to the ground", t: 25, segment: "s", track: "x", kind: "battle", major: true, date: "Year 25", offset: [0, 40] },
      { id: "q", name: "The river takes the bridge", t: 30, segment: "s", track: "y", kind: "death", major: true, date: "Year 30", offset: [0, -40] },
      { id: "r", name: "A letter comes home", t: 54, segment: "s", track: "x", kind: "discovery", major: true, date: "Year 54", offset: [0, -30] },
    ],
    links: [{ from: "p", to: "q", kind: "causal", label: "Smoke" }],
  },
};
const card = (i, x, y) => ({ mark: "card", id: "k" + i, box: [x, y, 260, 60], title: "Card " + i, note: "A card.", locator: "Ch. " + i, refs: [0] });
const board = {
  version: 1, id: "loose-board", name: "Loose Board",
  geography: {
    chart: "diagram", archetype: "board", sources: SOURCE, cartouche: [700, 90], subtitle: "Two readings in View",
    spec: [
      ...Array.from({ length: 9 }, (_, i) => card(i + 1, 80 + (i % 3) * 440, 250 + Math.floor(i / 3) * 200)),
      { mark: "link", from: "k1", to: "k2", tint: "red" },
      { mark: "link", from: "k5", to: "k6", tint: "blue", line: "dashed" },
    ],
  },
};

function drawn(...maps) {
  const dir = fs.mkdtempSync(path.join(root, ".scratch", "strict-"));
  try {
    fs.writeFileSync(path.join(dir, "sheets.json"), JSON.stringify({ version: 1, maps }));
    return compile({ spec: path.join(dir, "sheets.json"), reliefTier: "none" }).worlds;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
fs.mkdirSync(path.join(root, ".scratch"), { recursive: true });
const full = world => review(world, { full: true });
const has = (findings, kind, says) => assert.ok(findings.some(f => f.kind === kind && says.test(f.what)), `${kind}: ${findings.filter(f => f.kind === kind).map(f => f.what).join(" / ") || "not found among " + [...new Set(findings.map(f => f.kind))].join(", ")}`);

test("a map is held to its rivers, its roads and its story", () => {
  const [world] = drawn(coast), found = full(world);
  has(found, "River with no mouth", /960,330 to 1060,420/);
  assert.equal(found.filter(f => f.kind === "River with no mouth").length, 1, "a river that reaches the sea is whole");
  has(found, "Journey off its road", /“Mill” to “Ford” leaves “Mill Road”/);
  has(found, "Land journey over water", /“Ford” to “Over”/);
  has(found, "Name far from its mark", /“Barrow”/);
  has(found, "Name over a ship", /GREY SOUND/);
  has(found, "Nothing happens on the plate", /1 journey/);
  has(found, "Title box in the frame", /title box/);
  has(found, "Type under 11", /ESTIMATED|under 11/);
});

test("three captions with a chapter each are a story at rest", () => {
  const told = structuredClone(coast);
  told.places.titles = { "1 · Ada leaves the mill": [330, 260], "2 · The ford is up": [420, 500], "3 · She crosses": [1000, 560] };
  const [world] = drawn(told);
  assert.ok(!full(world).some(f => f.kind === "Nothing happens on the plate"));
});

test("a tree is held to its key, its titles and its blood", () => {
  const [world] = drawn(tree), found = full(world);
  has(found, "Not in the key", /1 tie of the kind “bond”/);
  has(found, "Line through words", /“Person A” to “Person D” runs through the title “THE SECOND HOUSE/);
  has(found, "Line on a line", /“Person E”/);
  has(found, "Not a family", /40% of 5 links.*2 oath, 1 bond/);
  has(found, "Tree in pieces", /3 families.*4 of 8 people/);
  has(found, "Words of the workshop", /contested links marked|Six cast/);
});

test("a timeline is held to its own links, eras and leaders", () => {
  const [world] = drawn(time), found = full(world);
  // The old review let a link run through the names at its own two ends.
  has(found, "Line through words", /“The mill burns to the ground” to “The river takes the bridge” runs through the name/);
  has(found, "Not in the key", /battle.*causal|causal/);
});

test("a name that a layout sets in the wrong era, far away or across a leader is a fault", () => {
  const [world] = drawn(time), sheet = { ...world, assets: { grain: "", font: "" } }, plate = map.plate(sheet, plateStyle(sheet)), found = [];
  const [mill, bridge, letter] = plate.geom.events, move = (e, x, y) => { e._labelBox = [e.at[0] + x, e.at[1] + y, e.at[0] + x + 120, e.at[1] + y + 26]; };
  move(letter, -400, -30);
  move(mill, -30, 70);
  Object.assign(mill, { _stem: null });
  move(bridge, 90, -20);
  bridge._stem = [bridge.at, [900, bridge.at[1]]];
  const word = { kind: "text", at: 1, text: "Country", size: 12, opacity: 1, quad: [[700, 743], [760, 743], [760, 753], [700, 753]], box: [700, 743, 760, 753] };
  strict({ world: sheet, plate, drawn: [word], cards: [], lines: [], said: [], quote: s => s, spot: (x, y) => x + "," + y, where: String, list: names => names.join(", "),
    add: (level, kind, what) => found.push({ level, kind, what }) });
  has(found, "Name in another era", /A letter comes home.*in The late years/);
  has(found, "Name far from its mark", /The mill burns to the ground.*70 units/);
  has(found, "Leader through words", /The river takes the bridge runs through Country/);
});

test("a board is held to its sizes, its key and its words", () => {
  const [world] = drawn(board), found = full(world);
  has(found, "Boxes all of one size", /9 of 260 by 60/);
  has(found, "Not in the key", /1 link drawn red solid, 1 link drawn blue dashed/);
  has(found, "Words of the workshop", /in View/);
  const reasoned = structuredClone(board);
  reasoned.geography.uniform = "Nine jurors have one vote each.";
  assert.ok(!full(drawn(reasoned)[0]).some(f => f.kind === "Boxes all of one size"));
});

test("a sheet at standard 3 gets the strict list without being asked, and an older one does not", () => {
  const [old] = drawn(board);
  assert.ok(!review(old).some(f => f.kind === "Not in the key"));
  const [now] = drawn({ ...board, standard: 3 });
  assert.equal(now.geography.standard, 3);
  has(review(now), "Not in the key", /red solid/);
});

test("an old sheet may keep its faults and lose them, but not gain any", () => {
  const rows = [{ level: "must", kind: "Type under 11", n: 4 }, { level: "must", kind: "Line on a line" }, { level: "look", kind: "Long key" }];
  assert.deepEqual(tally(rows), { "Type under 11": 4, "Line on a line": 1 });
  assert.deepEqual(worse(tally(rows), { "Type under 11": 4 }), [{ kind: "Line on a line", n: 1, before: 0 }]);
  assert.deepEqual(settle({ a: { x: 3, y: 1 }, gone: { x: 9 } }, { a: { x: 5, y: 0, z: 2 }, b: { x: 7 } }), { a: { x: 3 }, b: { x: 7 } });
});

test("every older sheet of the library has its count, and no sheet at standard 3 has one", () => {
  const counts = read(), missing = [], extra = [];
  for (const ref of discoverMaps()) {
    const id = path.dirname(ref), three = JSON.parse(fs.readFileSync(path.join(root, "data", ref), "utf8")).standard === 3;
    if (!three && !counts[id]) missing.push(id);
    if (three && counts[id]) extra.push(id);
  }
  assert.deepEqual({ missing, extra }, { missing: [], extra: [] }, "run node tools/review.js --library --lower");
});

test("letters are struck only when a line runs through them", () => {
  const word = { quad: [[100, 100], [160, 100], [160, 110], [100, 110]] };
  assert.ok(strikes([[130, 60], [130, 160]], word));
  assert.equal(strikes([[90, 111], [170, 111]], word), null, "a rule under the line is not a strike");
  const across = { box: [0, 0, 100, 0], parts: [[[0, 0], [100, 0]]] };
  assert.equal(Math.round(sharedRun(across, { box: [40, 1, 90, 1], parts: [[[40, 1], [90, 1]]] }).total), 50);
  assert.equal(sharedRun(across, { box: [50, -40, 50, 40], parts: [[[50, -40], [50, 40]]] }), null, "a crossing is not a shared run");
});

test("an oath is no lineage, and a succession is", () => {
  const { share, passed, of } = lineage([{ partners: 2, children: 2 }], [{ kind: "succession" }, { kind: "oath" }, { kind: "patronage" }]);
  assert.deepEqual([passed, of], [4, 6]);
  assert.ok(Math.abs(share - 2 / 3) < 1e-9);
});

test("--strict and an unknown sheet both exit with 1", () => {
  const run = (...args) => spawnSync(process.execPath, ["tools/review.js", ...args], { cwd: root, encoding: "utf8" });
  assert.equal(run("no-such-sheet", "--strict").status, 1);
});
