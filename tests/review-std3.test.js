// The strict list for sheets drawn to standard 3, tried on small sheets that have the
// faults the cold visual reviews found in published ones.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { compile } = require("../tools/data");
const { inspect, review } = require("../tools/review");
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

test("a map is held to its rivers, its roads and clean reference layering", () => {
  const [world] = drawn(coast), found = full(world);
  has(found, "River with no mouth", /960,330 to 1060,420/);
  assert.equal(found.filter(f => f.kind === "River with no mouth").length, 1, "a river that reaches the sea is whole");
  has(found, "Journey off its road", /“Mill” to “Ford” leaves “Mill Road”/);
  has(found, "Land journey over water", /“Ford” to “Over”/);
  has(found, "Name far from its mark", /“Barrow”/);
  has(found, "Name over a ship", /GREY SOUND/);
  assert.ok(!found.some(f => f.kind === "Baked story on base map"), "a clean reference base map passes with dynamic routes");
  has(found, "Title box in the frame", /title box/);
  has(found, "Type under 11", /ESTIMATED|under 11/);
});

test("a base map fails when story captions, route owners, or baked journey paths sit on the plate", () => {
  const withCaptions = structuredClone(coast);
  withCaptions.places.titles = { "1 · Ada leaves the mill": [330, 260], "2 · The ford is up": [420, 500], "3 · She crosses": [1000, 560] };
  has(full(drawn(withCaptions)[0]), "Baked story on base map", /3 story captions at rest/);

  const withWarning = structuredClone(coast);
  withWarning.places.titles = { "Ada burns the mill": { at: [330, 260], size: 13, kind: "warning" } };
  has(full(drawn(withWarning)[0]), "Baked story on base map", /1 story caption at rest/);

  const withOwner = structuredClone(coast);
  withOwner.geography.lines = [{ kind: "thread", of: ["Ada"], points: [[150, 300], [400, 300], [440, 540]] }];
  has(full(drawn(withOwner)[0]), "Baked story on base map", /route-owned art.*“Ada”/);

  const withBakedPath = structuredClone(coast);
  withBakedPath.geography.lines = [{ kind: "thread", points: [[150, 300], [400, 300], [440, 540], [640, 480], [900, 400]] }];
  has(full(drawn(withBakedPath)[0]), "Baked story on base map", /baked path for “Ada”/);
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

test("a board is held to its key and its words", () => {
  const [world] = drawn(board), found = full(world);
  none(found, "Boxes all of one size");
  has(found, "Not in the key", /1 link drawn red solid, 1 link drawn blue dashed/);
  has(found, "Words of the workshop", /in View/);
});

test("every sheet but the older ones gets the strict list, whether or not it says standard 3", () => {
  const [quiet] = drawn(board), found = review(quiet);
  has(found, "Standard not stated", /does not say "standard": 3/);
  has(found, "Not in the key", /red solid/);
  assert.ok(!review(quiet, { full: false }).some(f => f.kind === "Not in the key"), "this is how an older sheet is read");
  const [now] = drawn({ ...board, standard: 3 });
  assert.equal(now.geography.standard, 3);
  has(review(now), "Not in the key", /red solid/);
  assert.ok(!review(now).some(f => f.kind === "Standard not stated"));
  assert.deepEqual([quiet].map(review), [found], "the place in a list is no option");
});

test("the review says how many faults an older sheet is allowed to keep, and how to list them", () => {
  const run = (...args) => spawnSync(process.execPath, ["tools/review.js", ...args], { cwd: root, encoding: "utf8" });
  const said = run("middle-earth-genealogy");
  assert.equal(said.status, 0);
  assert.match(said.stdout, /\d+ known faults that newer sheets may not have: Type under 11 \d+/);
  assert.match(said.stdout, /node tools\/review\.js middle-earth-genealogy --strict --all/);
  const row = JSON.parse(run("middle-earth-genealogy", "--json").stdout).find(r => r.level === "known");
  assert.equal(row.n, Object.values(row.kinds).reduce((a, b) => a + b, 0));
  const [world] = compile({ ids: ["middle-earth-genealogy"], reliefTier: "none" }).worlds;
  assert.ok(!review(world).some(f => f.level === "known"), "they are no findings");
  assert.equal(inspect(world).known["Type under 11"], row.kinds["Type under 11"]);
});

test("an old sheet may keep its faults and lose them, but not gain any", () => {
  const rows = [{ level: "must", kind: "Type under 11", n: 4 }, { level: "must", kind: "Line on a line" }, { level: "look", kind: "Long key" }];
  assert.deepEqual(tally(rows), { "Type under 11": 4, "Line on a line": 1 });
  assert.deepEqual(worse(tally(rows), { "Type under 11": 4 }), [{ kind: "Line on a line", n: 1, before: 0 }]);
  assert.deepEqual(worse({ "Date against the axis": 3 }, {}), [], "nobody counted this when the counts were taken");
  // A new sheet never gets a count of its own, for that would let all its faults stand.
  assert.deepEqual(settle({ a: { x: 3, y: 1 }, gone: { x: 9 } }, { a: { x: 5, y: 0, z: 2 }, b: { x: 7 } }), { a: { x: 3 } });
});

// ── What the skeptics got past the list ────────────────────────────────────

const none = (findings, kind) => assert.deepEqual(findings.filter(f => f.kind === kind).map(f => f.what), [], kind);
const changed = (sheet, change) => { const s = structuredClone(sheet); change(s); return drawn(s)[0]; };

test("a title on a curve or in several lines is read like any other", () => {
  const along = ys => w => { w.standard = 3; w.places.titles = { "THE GREY SOUND": { at: [330, 330], size: 20, kind: "sea", along: [[180, ys[0]], [330, ys[1]], [480, ys[2]]] } }; w.places.settlements.Kiln = [330, 330]; };
  const over = full(changed(coast, along([370, 330, 370]))), clear = full(changed(coast, along([500, 480, 500])));
  has(over, "Name over another place’s mark", /THE GREY SOUND.*“Kiln”/);
  none(clear, "Name over another place’s mark");
  const marks = require("../tools/review").marks, plate = map.plate({ ...changed(coast, along([370, 330, 370])), assets: { grain: "", font: "" } }, "parchment"), curved = marks(plate.labels).find(m => m.quads);
  assert.equal(curved.text, "THE GREY SOUND");
  assert.ok(curved.box[2] - curved.box[0] > 150 && curved.box[3] - curved.box[1] > 20, String(curved.box));
  const wrapped = full(changed(coast, w => { w.standard = 3; w.places.titles = { "THE LONG GREY SOUND": { at: [330, 330], size: 20, kind: "sea", wrap: 8 } }; w.places.settlements.Kiln = [330, 330]; }));
  has(wrapped, "Name over another place’s mark", /“Kiln”/);
  has(full(changed(coast, w => { along([400, 380, 400])(w); w.land.roads.push({ kind: "highway", minZoom: 1, points: [[330, 300], [330, 460]] }); })), "Name across a road", /THE GREY SOUND/);
});

test("a tree must show its lines and hold together", () => {
  const far = full(changed(tree, w => { for (const e of w.geography.edges) e.minZoom = 2; }));
  has(far, "Links hidden at rest", /5 of 5 ties/);
  none(full(changed(tree, w => { w.geography.edges[0].minZoom = 2; })), "Links hidden at rest");
  const level = w => full(w).find(f => f.kind === "Tree in pieces")?.level;
  assert.equal(level(changed(tree, w => { w.geography.edges.pop(); w.geography.edges.pop(); })), "must");
  assert.equal(level(changed(tree, () => {})), "look");
});

test("a caption stands beside what it tells of", () => {
  const told = at => w => { w.places.titles = { "1 · Ada leaves the Mill": { at, size: 13, kind: "warning" } }; };
  has(full(changed(coast, told([1000, 560]))), "Caption far from its stop", /tells of “Mill”, which is \d+ units away/);
  none(full(changed(coast, told([230, 260]))), "Caption far from its stop");
  none(full(changed(coast, w => { told([500, 280])(w); w.geography.lines = [{ kind: "thread", points: [[430, 280], [160, 298]] }]; })), "Caption far from its stop");
  // The label of a stop is as good as its name.
  const label = at => w => { w.places.titles = { "The bridge burns down": { at, size: 13, kind: "warning" } }; w.books[0].routes[0] = { name: "Ada", refs: [0], stops: ["Mill", "Ford", "Over"], visits: ["Mill", "Ford", "Over"].map((place, i) => ({ id: "ada/v" + i, place, label: ["Ada sets out", "Bridge burns", "Ada rests"][i], locator: "Ch. " + (i + 1), note: "A visit.", refs: [0] })) }; };
  has(full(changed(coast, label([1000, 560]))), "Caption far from its stop", /“Ford”/);
  none(full(changed(coast, label([440, 500]))), "Caption far from its stop");
  // A list of what happened is tied to the map by its numbers, and a date tells of no place.
  const listed = w => { told([1000, 560])(w); w.places.titles["9 May 1431"] = { at: [1000, 300], size: 13, kind: "warning" }; };
  has(full(changed(coast, listed)), "Caption far from its stop", /Ada leaves the Mill/);
  none(full(changed(coast, w => { listed(w); w.places.titles["1"] = { at: [160, 285], size: 13, kind: "warning" }; })), "Caption far from its stop");
  // Words that tell of no stop cannot be in the wrong place.
  none(full(changed(coast, w => { w.places.titles = { "Nobody saw the sun": { at: [1000, 560], size: 13, kind: "warning" } }; })), "Caption far from its stop");
});

test("a place stands on its own ground", () => {
  has(full(changed(coast, w => { w.places.settlements.Drowned = { at: [700, 420], kind: "city" }; })), "Place in the sea", /“Drowned” at 700,420 is a city/);
  none(full(changed(coast, w => { w.places.settlements.Quay = { at: [566, 420], kind: "port" }; w.places.settlements["Gull Anchorage"] = { at: [700, 420], kind: "port" }; })), "Place in the sea");
  // Only the sources say what a place is.
  const [world] = drawn(coast), as = id => ({ ...world, companion: "coldfire", places: { ...world.places, ids: { Mill: id } } });
  has(full(as("earth")), "Place of another world", /“Mill”.* is a world and stands on the land/);
  none(full(as("jaggonath")), "Place of another world");
});

test("a cutaway allows clean reference architecture and rejects box water", () => {
  const box = (kind, x, y, w, h) => ({ kind, points: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]] });
  const scene = { version: 1, id: "loose-scene", name: "Loose Scene", standard: 3, geography: { chart: "elevation", cartouche: [1200, 90], structures: [box("masonry", 300, 300, 700, 500), box("cutaway", 320, 320, 660, 220), box("cutaway", 320, 560, 660, 220)] },
    places: { settlements: { Loft: [400, 500], Hall: [800, 500], Cellar: [600, 740] }, titles: { "1 · Upper floor": { at: [650, 340], size: 13, kind: "tier" }, "2 · Lower floor": { at: [650, 580], size: 13, kind: "tier" }, "3 · Roof": { at: [650, 280], size: 13, kind: "tier" } } },
    books: [{ title: "The House", sources: SOURCE, routes: [{ name: "Ada", stops: ["Loft", "Hall", "Cellar"], refs: [0] }] }] };
  none(full(drawn(scene)[0]), "Nothing happens in the scene");
  const captions = { "Ada hides the letter": [440, 440], "The door is broken": [820, 440], "Ben finds the well": [620, 690] };
  none(full(changed(scene, w => { for (const [k, at] of Object.entries(captions)) w.places.titles[k] = { at, size: 13, kind: "warning" }; })), "Nothing happens in the scene");
  has(full(changed(scene, w => { w.geography.structures.push(box("water", 40, 820, 220, 60)); })), "Ground drawn as a box", /the water at 40, 820, 220, 60 is a plain rectangle/);
});

test("dates follow the axis", () => {
  const row = (id, t, year) => ({ id, name: "Event " + id, t, segment: "s", track: t % 20 ? "x" : "y", kind: "battle", major: true, date: year });
  const years = ["Year 11", "Year 25", "Year 40", "Year 62", "Year 75", "Year 88"], ts = [11, 20, 40, 60, 75, 88];
  const line = dates => changed(time, w => { w.geography.events = ts.map((t, i) => row("e" + i, t, dates[i])); w.geography.links = []; });
  none(full(line(years)), "Date against the axis");
  const turned = full(line([...years.slice(3), ...years.slice(0, 3)]));
  has(turned, "Date against the axis", /3 of 6 dates run against the order/);
  assert.equal(turned.find(f => f.kind === "Date against the axis").level, "must");
  // One odd date is a question. Pages, chapters and spans of years are no dates.
  assert.equal(full(line(years.with(1, "Year 70"))).find(f => f.kind === "Date against the axis").level, "look");
  none(full(line(["pp. 900–901", "Ch. 3 · p. 2", "PT800", "130 years", "p. 7", "Ch. 1"])), "Date against the axis");
  // Years before our era run down, and two calendars are not compared.
  none(full(line(["480 B.C.", "431 B.C.", "404 B.C.", "44 B.C.", "A.D. 14", "A.D. 69"])), "Date against the axis");
  none(full(line(["900 A.S.", "T.A. 12", "950 A.S.", "T.A. 14", "990 A.S.", "T.A. 19"])), "Date against the axis");
});

test("a tree gives nobody a parent that the sources do not", () => {
  const { entities, unions, relationships } = require("../sources/coldfire/entities.json"), u = unions.find(k => k.partner_ids.length === 2 && k.child_ids?.length), tie = relationships.find(r => r.kind === "oath"), named = new Map(entities.map(e => [e.id, e.name]));
  const stranger = entities.find(e => !u.child_ids.includes(e.id) && !u.partner_ids.includes(e.id) && e.id !== tie.from_id && e.id !== tie.to_id).id, ids = [...new Set([...u.partner_ids, u.child_ids[0], tie.from_id, tie.to_id, stranger])];
  const [world] = drawn(tree), as = ({ children = [u.child_ids[0]], partners = u.partner_ids, kind = tie.kind, name = named.get(stranger) } = {}) => ({ ...world, companion: "coldfire", geography: { ...world.geography, standard: 3,
    nodes: ids.map((id, i) => ({ ...world.geography.nodes[i], id, name: id === stranger ? name : named.get(id) })), unions: [{ partners, children, at: [400, 320], kind: "marriage" }], edges: [{ from: tie.from_id, to: tie.to_id, kind }] } });
  none(full(as()), "Not as in the sources");
  has(full(as({ children: [stranger] })), "Not as in the sources", /is a child of .* here, and not in the sources/);
  has(full(as({ partners: [u.partner_ids[0], stranger] })), "Not as in the sources", /are a couple here, and not in the sources/);
  has(full(as({ kind: "parent" })), "Not as in the sources", /the tie “parent” from .* is not in the sources/);
  has(full(as({ name: "Queen Anne" })), "Not as in the sources", /has the name “Queen Anne”/);
});

test("a second plate from one sheet of the sources is held to the same facts", () => {
  const { factsOf } = require("../tools/review/facts");
  assert.equal(factsOf({ id: "coldfire-timeline-after-the-gate" }).group, "coldfire");
  assert.equal(factsOf({ id: "nowhere-at-all" }), null);
});

test("only the typography of quotation marks can change in a printed date", () => {
  const { sameDate } = require("../tools/review/joins");
  assert.ok(sameDate("New Year’s Day, “late”", 'New Year\'s Day, "late"'));
  assert.ok(!sameDate("New Year’s Day", "New Years Day"));
  assert.ok(!sameDate("New Year’s Day, 332", "New Year's Day, 333"));
});

test("a mark says what its source says", () => {
  const facts = require("../sources/coldfire/chronology.json").events[0], [world] = drawn(time), as = (name, date) => ({ ...world, companion: "coldfire", geography: { ...world.geography, links: [], events: world.geography.events.map((e, i) => (i ? e : { ...e, id: facts.id, name, date })) } });
  has(full(as("Somebody else", facts.calendar_date)), "Not as in the sources", /has the name “Somebody else”, and its source/);
  none(full(as(facts.name, facts.calendar_date)), "Not as in the sources");
  none(full(world), "Not as in the sources");
});

test("each thing has a note of its own", () => {
  const noted = notes => changed(tree, w => { w.geography.nodes.forEach((n, i) => { if (notes[i]) n.note = notes[i]; }); });
  const same = full(noted(Array(8).fill("He is a man of the north.")));
  has(same, "One note for several things", /8 cards say “He is a man of the north\.”/);
  assert.equal(same.find(f => f.kind === "One note for several things").level, "must");
  assert.equal(full(noted(["Twins, born at the mill.", "Twins, born at the mill."])).find(f => f.kind === "One note for several things").level, "look");
  none(full(noted(["Born at the mill.", "Dies at the ford."])), "One note for several things");
});

test("the key keeps the words of its table", () => {
  const called = labels => full(changed(tree, w => { w.standard = 3; w.geography.keyLabels = labels; }));
  has(called({ oath: "Murdered by" }), "Key in words of its own", /“oath” is called “Murdered by”/);
  has(called({ oath: "Bond", bond: "Oath" }), "Key in words of its own", /“oath” is called “Bond”.*“bond” is called “Oath”/);
  none(called({ oath: "oath of the hearth" }), "Key in words of its own");
});

test("a board is asked again what its builder refuses, and speaks to no screen", () => {
  has(full(changed(board, w => { w.geography.spec.push({ mark: "text", at: [90, 880], text: "Pick a lens above to compare", size: 12 }); })), "Words of the workshop", /Pick a lens/);
  has(full(drawn(board)[0]), "Board misprint", /./);
});

test("every older sheet of the library has its count, and no sheet at standard 3 or 4 has one", () => {
  const counts = read(), missing = [], extra = [];
  for (const ref of discoverMaps()) {
    const id = path.dirname(ref), { standard } = JSON.parse(fs.readFileSync(path.join(root, "data", ref), "utf8"));
    const fullReview = standard === 3 || standard === 4;
    if (!fullReview && !counts[id]) missing.push(id);
    if (fullReview && counts[id]) extra.push(id);
  }
  assert.deepEqual({ missing, extra }, { missing: [], extra: [] }, "Only legacy sheets have allowances. New sheets take the full review");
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

test("single-stop caption ownership (of) validates, filters during stops, and is refused on base maps", () => {
  const os = require("node:os");
  const labels = require("../atlas/render/labels");
  const { compile } = require("../engine/spec");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "mytho-cap-"));
  try {
    const baseSpec = {
      version: 1, standard: 3, id: "test-cap", name: "Test Cap", title: "Book", author: "Author",
      geography: { chart: "elevation", horizon: 958, sources: [], structures: [{ kind: "facet", tint: "#ccbbaa", points: [[0, 0], [1400, 0], [1400, 960], [0, 960]] }] },
      places: {
        settlements: { A: [200, 500], B: [800, 500] },
        titles: {
          "Day caption": { at: [300, 300], size: 15, kind: "warning", of: "t/day" },
          "Night caption": { at: [600, 300], size: 15, kind: "warning", of: ["t/night"] },
          "Always here": { at: [900, 300], size: 15, kind: "plain" },
        },
      },
      books: [{ title: "Book", unit: "book", series: "Book", sources: ["https://example.org/ch1"], routes: [{ name: "Tour", note: "A tour.", refs: [0], stops: ["A", "B"], visits: [{ id: "t/day", place: "A", label: "Day", locator: "Ch. 1", note: "Day scene.", refs: [0] }, { id: "t/night", place: "B", label: "Night", locator: "Ch. 2", note: "Night scene.", refs: [0] }] }] }],
    };
    const file = path.join(tmp, "map.json");
    fs.writeFileSync(file, JSON.stringify(baseSpec));
    const [compiled] = compile({ spec: file }).worlds;
    assert.deepEqual(compiled.places.titleOwners, { "Day caption": ["t/day"], "Night caption": ["t/night"] });
    const c = compiled.styles.parchment;
    const namesOf = chosen => labels.layout(c, compiled.places, [0, 0, 1400, 960], 1, { chosen }).titles.map(t => t.name);
    assert.deepEqual(namesOf([]).sort(), ["Always here", "Day caption", "Night caption"]);
    assert.deepEqual(namesOf(["Tour", "t/day"]).sort(), ["Always here", "Day caption"]);
    assert.deepEqual(namesOf(["Tour", "t/night"]).sort(), ["Always here", "Night caption"]);
    assert.deepEqual(namesOf(["Tour", "t/day", "t/night"]).sort(), ["Always here", "Day caption", "Night caption"]);
    fs.writeFileSync(file, JSON.stringify({ ...baseSpec, places: { ...baseSpec.places, titles: { Bad: { at: [300, 300], size: 15, kind: "warning", of: "t/missing" } } } }));
    assert.throws(() => compile({ spec: file }), /no journey, no stop/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
