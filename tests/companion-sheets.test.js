const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { packWorks } = require("../tools/works");
const { work } = require("../engine/works");
const { tables } = require("../tools/volume-tables");

const { worlds, works } = compile();
const companions = worlds.filter(w => w.companion);
const sheet = worlds.find(w => w.id === "narnia");
const { settlements, estimates } = sheet.places;
const at = name => settlements[name] || estimates[name];
const [x, y] = [name => at(name)[0], name => at(name)[1]];

test("a companion sheet stays out of the thematic catalogue, and every volume on it opens from one work", () => {
  assert.ok(companions.length > 0, "expected live companion sheets");
  assert.equal(new Set(companions.map(w => w.id)).size, companions.length, "unique companion sheet IDs");
  const roots = new Set(require("../data/taxonomy.json").collections.map(c => c.title));
  for (const w of companions) {
    assert.ok(!roots.has(w.title), w.id);
    // A second view of the same volumes shares the primary sheet’s title.
    const views = companions.filter(s => s.title === w.title);
    assert.ok(views.every(s => s.companion === w.companion), w.id);
    const members = works.entries.filter(e => views.some(s => e.sheet === s.id));
    assert.ok(members.length, w.id);
    assert.ok(members.every(e => e.group === w.companion && !e.atlas && e.marks.length), w.id);
    if (members.length === 1 && members[0].book === undefined) {
      assert.ok(w.books.length > 1 && w.books.every(b => b.unit === "part"), w.id);
    } else {
      assert.deepEqual(members.map(e => e.book).sort(), w.books.map(b => b.title).sort(), w.id);
    }
  }
});

test("the seven works lead with their own volume’s journeys and keep their reading", () => {
  const { records } = packWorks(works, { worlds }).sections.pilgrims;
  const narnia = Object.values(records).filter(r => r.sheet === sheet.id);
  assert.equal(narnia.length, 7);
  for (const r of narnia) {
    const data = tables(r.aid);
    assert.deepEqual(new Set(data.paths.map(p => sheet.books[p.bi].title)), new Set([r.title]));
    assert.ok(data.timeline.length && r.question && !data.chronology, r.id);
    assert.deepEqual(r.aid.sheets, [["narnia", sheet.name]]);
  }
});

test("a sheet from another group, a missing volume and a volume without a sheet are rejected", () => {
  const { subject, ...row } = works.entries.find(e => e.id === "prince-caspian");
  const maps = new Map(worlds.map(w => [w.id, w]));
  work(row, "row", maps);
  assert.throws(() => work({ ...row, group: "sprawl" }, "row", maps), /no companion sheet/);
  assert.throws(() => work({ ...row, sheet: "earthsea" }, "row", maps), /no companion sheet/);
  assert.throws(() => work({ ...row, book: "The Dark Tower" }, "row", maps), /ambiguous book/);
  const { sheet: _, ...loose } = row;
  assert.throws(() => work(loose, "row", maps), /book without a sheet/);
});

test("one work can open all its parts together only when every volume is a part", () => {
  const { subject, ...row } = works.entries.find(e => e.id === "a-tale-of-two-cities");
  const maps = new Map(worlds.map(w => [w.id, w]));
  const sheet = maps.get(row.sheet);
  assert.equal(row.book, undefined);
  const { records } = packWorks(works, { worlds }).sections[subject];
  assert.deepEqual(new Set(tables(records[row.id].aid).paths.map(p => p.bi)), new Set([0, 1, 2]));
  const books = sheet.books.map((book, i) => i ? book : { ...book, unit: "book" });
  maps.set(sheet.id, { ...sheet, books });
  assert.throws(() => work(row, "row", maps), /ambiguous book/);
});

// Only the order and direction of places come from the books. A redrawn coast
// may move any of them as long as these relations hold.
test("Narnia keeps the directions and sequences the books give", () => {
  const west = ["Western Garden", "Caldron Pool", "Lamp-post", "Beavers’ Dam", "Beruna", "Cair Paravel"];
  const voyage = ["Cair Paravel", "Galma", "Terebinthia", "Seven Isles", "Felimath", "Narrowhaven", "Dragon Island",
    "Burnt Island", "Deathwater Island", "Duffers’ Island", "Dark Island", "Ramandu’s Island", "Silver Sea", "World’s End", "Aslan’s Country"];
  for (const list of [west, voyage]) assert.deepEqual([...list].sort((a, b) => x(a) - x(b)), list);
  const north = ["Harfang", "Ruined City", "Giant Bridge", "Marsh-wiggles’ Marsh", "Beruna", "Stone Table", "Stormness Pass",
    "Anvard", "Hermit’s House", "Tombs of the Ancient Kings", "Tashbaan", "Azim Balda"];
  assert.deepEqual([...north].sort((a, b) => y(a) - y(b)), north);
  const crew = sheet.books[2].routes.find(r => r.name === "Reepicheep").stops;
  assert.deepEqual(crew, voyage);
});

const inside = ([px, py], shape) => shape.reduce((odd, [ax, ay], i) => {
  const [bx, by] = shape.at(i - 1);
  return (ay > py) !== (by > py) && px < (bx - ax) * (py - ay) / (by - ay) + ax ? !odd : odd;
}, false);

test("every Narnian place is on land unless its name says otherwise", () => {
  const wet = Object.keys({ ...settlements, ...estimates }).filter(n => !sheet.land.coast.some(c => inside(at(n), c)));
  assert.deepEqual(wet.sort(), ["Glasswater Creek", "Silver Sea", "Where the Picture Opens", "World’s End"]);
});

test("the sheet says that its layout is its own", () => {
  assert.equal(sheet.geography.allEstimated, true);
  assert.match(sheet.geography.note, /this atlas’s own.*not copied from Pauline Baynes/);
});

const companion = id => {
  const w = companions.find(c => c.id === id);
  const { settlements, estimates, titles } = w.places;
  const at = name => settlements[name] || estimates[name] || titles[name];
  return { w, at };
};
// Degrees clockwise from north, with north at the top of the sheet.
const bearing = ([ax, ay], [bx, by]) => (Math.atan2(bx - ax, ay - by) * 180 / Math.PI + 360) % 360;

test("Flint’s island keeps the bearings on the chart and the crosses in the book", () => {
  const { w, at } = companion("treasure-island");
  const hills = ["Foremast Hill", "Spy-glass Hill", "Mizzenmast Hill"].map(n => at(n)[1]);
  assert.deepEqual([...hills].sort((a, b) => a - b), hills);
  // "Tall tree, Spy-glass shoulder, bearing a point to the N. of N.N.E. Skeleton Island E.S.E. and by E."
  const bearings = (w.geography.overlays || []).find(o => o.id === "flints-bearings");
  assert.ok(bearings && bearings.defaultOn === false, "flints-bearings overlay must default off");
  const crosses = (bearings.markers || []).filter(m => m.kind === "cross");
  assert.equal(crosses.length, 3);
  // XXXI measures from the bones. XXXII identifies the lower shoulder,
  // not the summit. Neither of the northern crosses is the treasure pit.
  const pointer = at("Foot of the Big Pine"), tree = at("The Third Tall Tree");
  const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01;
  assert.ok(near(crosses[2].at, at("Flint’s Treasure Excavation")));
  assert.ok(crosses.slice(0, 2).every(m => m.at[1] < at("Spy-glass Hill")[1]));
  assert.deepEqual(w.land.coast.map(ring => ring.length), [249, 39, 9, 6]);
  const skeleton = w.land.coast[1];
  assert.ok(near(skeleton[0], at("Skeleton Island")));
  for (const [station, degrees] of [[pointer, 101.25], [tree, 101.25], [tree, 11.25]]) {
    const line = bearings.lines.find(({ points: [a, b] }) => near(a, station) && Math.abs(bearing(a, b) - degrees) < 0.01);
    assert.ok(line, "missing compass reading at " + degrees);
    if (degrees === 101.25) {
      const [a, b] = line.points;
      assert.ok(skeleton.every(([x, y]) => y > a[1] + (x - a[0]) * (b[1] - a[1]) / (b[0] - a[0])));
    }
  }
  assert.match(bearings.note, /shoulder.*chart north.*pass north of the island/);
});

test("the raid runs from Connacht to Cooley and back over real ground", () => {
  const { w, at } = companion("tain");
  const x = name => at(name)[0], y = name => at(name)[1];
  assert.ok(x("Cruachan") < x("Emain Macha") && y("Cruachan") > y("Emain Macha"));
  assert.ok(w.land.coast[0].length > 200, "the coast is traced, not sketched");
  const route = name => w.books[0].routes.find(r => r.name === name).stops;
  const out = route("Medb’s army, marching out"), home = route("The Brown Bull, going home");
  assert.equal(out[0], "Cruachan");
  assert.ok(home.includes("Cruachan") && x(out.at(-1)) > x(out[0]) + 300);
});

test("each Holmes work opens both views and gives the limits of each", () => {
  const { records } = packWorks(works, { worlds }).sections.britain;
  const views = companions.filter(w => w.companion === "sherlock-holmes");
  assert.deepEqual(views.map(w => w.id), ["sherlock-holmes", "baker-street"]);
  const cases = Object.values(records).filter(r => r.sheet === views[0].id);
  assert.equal(cases.length, 9);
  for (const { book, aid } of cases) {
    assert.deepEqual(aid.sheets, views.map(w => [w.id, w.name]));
    for (const w of views) {
      const volume = w.books.find(b => b.title === book);
      assert.ok(volume.limits && aid.limit.includes(volume.limits), book);
    }
  }
});

test("Holmes’s London is to scale, and its launches stay on the river", () => {
  const { w, at } = companion("sherlock-holmes");
  const { width, label } = w.geography.scale;
  assert.equal(label, "1 mile");
  const miles = (a, b) => Math.hypot(at(a)[0] - at(b)[0], at(a)[1] - at(b)[1]) / width;
  // Straight-line miles between places that still stand.
  for (const [a, b, d] of [["Charing Cross", "Paddington Station", 2.35], ["Paddington Station", "London Bridge Station", 4.05],
    ["Victoria Station", "Euston Station", 2.33], ["Clapham Junction", "Aldgate Station", 5.36]]) {
    assert.ok(Math.abs(miles(a, b) - d) < .12, `${a} to ${b} is ${miles(a, b).toFixed(2)} miles`);
  }
  const thames = [...w.land.lakes].sort((a, b) => b.length - a.length)[0];
  const trips = w.books[1].routes.filter(r => /Aurora|launch/.test(r.name));
  assert.equal(trips.length, 2);
  const reach = new Set(trips.flatMap(r => r.stops.slice(1).map((s, i) => [r.stops[i], s].sort().join("|"))));
  const water = w.passages.filter(p => reach.has([p.from, p.to].sort().join("|")));
  assert.equal(water.length, reach.size);
  for (const p of water) for (const v of p.via) assert.ok(inside(v, thames), `${p.from} to ${p.to} leaves the river at ${v}`);
});

test("an address the book leaves open is marked as an estimate", () => {
  const { w } = companion("sherlock-holmes");
  for (const name of ["3 Lauriston Gardens", "Pondicherry Lodge", "Briony Lodge", "Saxe-Coburg Square", "The Bar of Gold", "Caulfield Gardens"]) {
    assert.ok(w.places.estimates[name] && !w.places.settlements[name], name);
  }
  assert.match(w.geography.note, /Contains OS data © Crown copyright and database right 2026/);
});

// A novel served best by a family tree, a timeline or a diagram needs no map.
test("a companion of only a family tree opens each volume without a map index", () => {
  const tree = { ...sheet, geography: { chart: "genealogy" } };
  const { records } = packWorks(works, { worlds: worlds.map(w => w === sheet ? tree : w) }).sections.pilgrims;
  const rows = Object.values(records).filter(r => r.sheet === "narnia");
  assert.equal(rows.length, 7);
  for (const r of rows) {
    assert.deepEqual(r.aid.paths, []);
    assert.deepEqual(r.aid.sheets, [["narnia", sheet.name]]);
    assert.ok(!tables(r.aid).paths && r.aid.limit.endsWith(sheet.books.find(b => b.title === r.book).limits), r.id);
  }
  const map = { ...sheet, books: sheet.books.map(b => ({ ...b, routes: [] })) };
  assert.throws(() => packWorks(works, { worlds: worlds.map(w => w === sheet ? map : w) }), /empty map index/);
});

test("the main journeys appear first in narrative order, ahead of an alphabetical list", () => {
  const dom = { roster: {}, rosterCount: {} };
  const mr = { $: id => dom[id], routes: [], esc: String, fold: String, rosterQuery: "", data: {} };
  const src = require("node:fs").readFileSync(require.resolve("../atlas/reader/journeys-ui"), "utf8");
  require("node:vm").runInNewContext(src, { _MR: mr });
  const routes = ["C", "Z", "A", "F"].map(name => ({ name, stops: [name], major: ["Z", "F"].includes(name) }));
  mr.cycles = [{ title: "Travels", routes }];
  mr.mergedCatalog = mr.buildMergedCatalog(mr.cycles);
  mr.renderRoster();
  assert.deepEqual([...dom.roster.innerHTML.matchAll(/data-pick="(.)"/g)].map(m => m[1]), ["Z", "F", "A", "C"]);
});

test("only the ten completed legs precede the planned voyage", () => {
  const [book] = companions.find(w => w.id === "the-last-man").books;
  assert.deepEqual(book.routes.filter(r => r.major).map(r => r.name),
    book.routes.slice(0, 10).map(r => r.name));
});

test("Victor’s pursuit leads the other routes to the ice", () => {
  const [book] = companions.find(w => w.id === "frankenstein-pursuit").books;
  assert.deepEqual(book.routes.filter(r => r.major).map(r => r.name),
    ["Victor’s pursuit"]);
});

test("the roads of 1812 keep the colours of War and home", () => {
  const [book] = companions.find(w => w.id === "war-and-peace-roads").books;
  const tint = name => book.routes.find(r => r.name === name).tint;
  assert.deepEqual(["Nicholas", "Andrew, 1812", "Pierre, 1812", "The Rostovs", "Mary"].map(tint),
    ["#2e9c86", "#2b5fae", "#d19a1e", "#c2451b", "#163f3b"]);
  assert.equal(tint("Pierre in captivity"), tint("Pierre, 1812"));
  assert.equal(book.routes.filter(r => r.major).length, 7);
});

test("the cab’s full route on a phone fits below the Explorer button and above the dock", () => {
  const vm = require("node:vm");
  const fs = require("node:fs");
  const dom = {
    dynamicBar: { hidden: true }, dock: { offsetHeight: 88 }, drawerToggle: { offsetTop: 8, offsetHeight: 34 },
  };
  const mr = {
    viewW: 390, viewH: 765, world: [0, 0, 1400, 960], $: id => dom[id] || {}, clamp: (v, a, b) => Math.min(b, Math.max(a, v)),
    dom: { drawer: { classList: { contains: () => true } }, main: {} },
  };
  vm.runInNewContext(fs.readFileSync(require.resolve("../atlas/reader/compositor"), "utf8"),
    { _MR: mr, window: { innerWidth: 390, innerHeight: 844 }, requestAnimationFrame() {} });
  const world = companions.find(w => w.id === "madame-bovary");
  const cab = world.books.flatMap(b => b.routes).find(r => r.name === "The cab");
  const [x, y, w, h] = require("../atlas/journeys").bounds(world, [cab]);
  mr.fit([x, y, w, h]);
  assert.ok(mr.y + y * mr.scale >= dom.drawerToggle.offsetTop + dom.drawerToggle.offsetHeight);
  assert.ok(mr.y + (y + h) * mr.scale <= mr.viewH - dom.dock.offsetHeight - 56);
});
