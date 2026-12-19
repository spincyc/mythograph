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
  assert.deepEqual(companions.map(w => w.id), [
    "sorcerers-house", "sorcerers-house-letters", "sorcerers-house-timeline", "sorcerers-house-genealogy",
    "narnia", "tain", "treasure-island", "sherlock-holmes",
    "jane-eyre", "the-moonstone", "woman-in-white", "pride-and-prejudice",
    "two-cities", "middlemarch", "baker-street", "great-expectations",
    "satis-house", "the-last-man", "frankenstein", "frankenstein-pursuit",
    "wuthering-heights", "anna-karenina", "brothers-karamazov", "crime-and-punishment",
    "dead-souls", "betrothed", "war-and-peace-roads", "master-and-margarita",
    "germinal", "les-miserables", "madame-bovary", "red-and-black",
    "beowulf", "njal-burning", "nibelungenlied", "grettir",
    "yggdrasil", "eddas-kin", "gilgamesh", "xibalba",
    "iran-turan", "heike", "obra-dinn", "rashomon",
    "lost", "lost-below", "outer-wilds", "twin-peaks",
    "borges-labyrinths", "invisible-cities", "wire-baltimore", "elsinore",
    "trial-attics", "castle-village", "macbeth", "lear",
    "handkerchief", "prosperos-island", "venice-belmont", "helmer-flat",
    "euripides", "poe", "bly", "karnstein",
    "a-brightness-long-ago", "a-brightness-long-ago-kin", "a-brightness-long-ago-stairs", "a-brightness-long-ago-timeline",
    "a-song-for-arbonne", "a-song-for-arbonne-kin", "a-song-for-arbonne-score", "a-song-for-arbonne-timeline",
    "all-the-seas-of-the-world", "all-the-seas-of-the-world-kin", "all-the-seas-of-the-world-timeline", "all-the-seas-of-the-world-watch",
    "anabasis", "anabasis-itinerary", "anabasis-timeline", "anathem",
    "anathem-timeline", "anathem-witness", "argonautica", "argonautica-itinerary",
    "argonautica-timeline", "baroque-cycle", "baroque-cycle-kin", "baroque-cycle-reckoning",
    "baroque-cycle-timeline", "bomb-light", "bomb-light-names", "bomb-light-timeline",
    "broken-empire", "broken-empire-caravan", "broken-empire-garden", "broken-empire-garden-kin",
    "broken-empire-garden-timeline", "broken-empire-kin", "broken-empire-stories", "broken-empire-timeline",
    "broken-empire-vault", "broken-empire-voices", "canterbury-tales", "canterbury-tales-road",
    "canterbury-tales-timeline", "children-of-earth-and-sky", "children-of-earth-and-sky-kin", "children-of-earth-and-sky-timeline",
    "children-of-earth-and-sky-wind", "children-of-time", "children-of-time-thresholds", "children-of-time-timeline",
    "collaborations", "collaborations-cage", "collaborations-cobweb", "collaborations-crest",
    "collaborations-garden", "collaborations-journal", "cryptonomicon", "cryptonomicon-itinerary",
    "cryptonomicon-timeline", "culture", "culture-companions", "culture-names",
    "culture-names-timeline", "culture-senses", "culture-senses-timeline", "culture-signals",
    "culture-signals-timeline", "culture-timeline", "dandelion-dynasty", "dandelion-dynasty-kin",
    "dandelion-dynasty-timeline", "dandelion-dynasty-voices", "don-quixote", "don-quixote-itinerary",
    "don-quixote-timeline", "early-novels", "early-novels-timeline", "early-novels-towers",
    "early-novels-zodiac", "early-novels-zodiac-press", "early-novels-zodiac-timeline", "echoes-of-the-fall",
    "echoes-of-the-fall-kin", "echoes-of-the-fall-steps", "echoes-of-the-fall-timeline", "eighty-days",
    "eighty-days-itinerary", "eighty-days-timeline", "elder-race", "elder-race-timeline",
    "elder-race-voices", "empty-throne", "empty-throne-claims", "empty-throne-kin",
    "empty-throne-timeline", "faerie-queene", "faerie-queene-endings", "faerie-queene-kin",
    "faerie-queene-timeline", "final-architecture", "final-architecture-signals", "final-architecture-timeline",
    "fionavar", "fionavar-kin", "fionavar-timeline", "fionavar-voices",
    "gallic-war", "gallic-war-itinerary", "gallic-war-timeline", "gatsby-shandy",
    "gatsby-shandy-land", "gatsby-shandy-sterne", "gatsby-shandy-sterne-land", "gatsby-shandy-sterne-timeline",
    "gatsby-shandy-timeline", "genji", "genji-gardens", "genji-kin",
    "golden-ass", "golden-ass-itinerary", "golden-ass-timeline", "gulliver",
    "gulliver-itinerary", "gulliver-timeline", "heart-of-darkness", "heart-of-darkness-itinerary",
    "heart-of-darkness-timeline", "herodotus", "herodotus-itinerary", "herodotus-timeline",
    "hierarchy", "hierarchy-kin", "hierarchy-timeline", "hierarchy-witnesses",
    "hundred-years", "hundred-years-kin", "hundred-years-macondo", "ibn-battuta",
    "ibn-battuta-itinerary", "ibn-battuta-timeline", "kalevala", "kalevala-kin",
    "kalevala-lid", "kalevala-timeline", "kebra-nagast", "kebra-nagast-land",
    "kebra-nagast-timeline", "laxdaela", "laxdaela-kin", "laxdaela-land",
    "library-trilogy", "library-trilogy-kin", "library-trilogy-timeline", "library-trilogy-witnesses",
    "locked-tomb", "locked-tomb-timeline", "locked-tomb-voices", "low-town",
    "low-town-alleys", "low-town-return", "low-town-return-face", "low-town-return-timeline",
    "low-town-timeline", "lusiads", "lusiads-itinerary", "lusiads-timeline",
    "mabinogion", "mabinogion-journey", "mabinogion-kin", "mabinogion-timeline",
    "malory", "malory-kin", "malory-shores", "malory-timeline",
    "mandeville", "mandeville-itinerary", "mandeville-timeline", "marco-polo",
    "marco-polo-itinerary", "marco-polo-timeline", "martin-fierro", "martin-fierro-itinerary",
    "martin-fierro-timeline", "metamorphoses", "metamorphoses-land", "metamorphoses-timeline",
    "moll-flanders", "moll-flanders-itinerary", "moll-flanders-timeline", "oresteia",
    "oresteia-kin", "oresteia-land", "orlando-furioso", "orlando-furioso-kin",
    "orlando-furioso-ring", "orlando-furioso-timeline", "os-sertoes", "os-sertoes-itinerary",
    "os-sertoes-timeline", "pan-tadeusz", "pan-tadeusz-kin", "pan-tadeusz-land",
    "paradise-lost", "paradise-lost-bridge", "paradise-lost-kin", "paradise-lost-timeline",
    "parallel-lives", "parallel-lives-kin", "parallel-lives-land", "pilgrims-progress",
    "pilgrims-progress-crossings", "pilgrims-progress-kin", "pilgrims-progress-timeline", "ramayana",
    "ramayana-flight", "ramayana-kin", "ramayana-timeline", "reamde-and-fall",
    "reamde-and-fall-itinerary", "reamde-and-fall-land", "reamde-and-fall-timeline", "red-chamber",
    "red-chamber-garden", "red-chamber-kin", "river-of-stars", "river-of-stars-kin",
    "river-of-stars-road", "river-of-stars-timeline", "rizal", "rizal-kin",
    "rizal-land", "robinson-crusoe", "robinson-crusoe-itinerary", "robinson-crusoe-timeline",
    "roland", "roland-itinerary", "roland-timeline", "sarantine-mosaic",
    "sarantine-mosaic-gifts", "sarantine-mosaic-kin", "sarantine-mosaic-timeline", "seveneves",
    "seveneves-council", "seveneves-timeline", "shadows-of-the-apt", "shadows-of-the-apt-kin",
    "shadows-of-the-apt-spoils", "shadows-of-the-apt-timeline", "shadows-of-the-apt-witnesses", "shorter-works",
    "shorter-works-beans", "shorter-works-cable", "shorter-works-crossroads", "shorter-works-gardens",
    "shorter-works-jipi", "shorter-works-lounge", "shorter-works-mail", "shorter-works-search",
    "shorter-works-slashdot", "shorter-works-smile", "shorter-works-tower", "shorter-works-watch",
    "simplicissimus", "simplicissimus-itinerary", "simplicissimus-timeline", "snow-crash",
    "snow-crash-cards", "snow-crash-timeline", "space-trilogy", "space-trilogy-signs",
    "space-trilogy-timeline", "sprawl", "sprawl-crossings", "sprawl-escape",
    "sprawl-fare", "sprawl-hotel", "sprawl-kin", "sprawl-nighttown",
    "sprawl-timeline", "stormlight", "stormlight-accounts", "stormlight-dawnshard",
    "stormlight-dawnshard-timeline", "stormlight-edgedancer", "stormlight-edgedancer-timeline", "stormlight-kin",
    "stormlight-timeline", "sundiata", "sundiata-itinerary", "sundiata-land",
    "sundiata-timeline", "tacitus", "tacitus-itinerary", "tacitus-kin",
    "tacitus-land", "tacitus-timeline", "termination-shock", "termination-shock-itinerary",
    "termination-shock-timeline", "terra-ignota", "terra-ignota-kin", "terra-ignota-timeline",
    "terra-ignota-witnesses", "terrible-worlds", "terrible-worlds-balcony", "terrible-worlds-crypts",
    "terrible-worlds-hunger", "terrible-worlds-lift", "terrible-worlds-meeting", "terrible-worlds-ogres",
    "terrible-worlds-underhill", "terrible-worlds-zone", "the-last-light-of-the-sun", "the-last-light-of-the-sun-claim",
    "the-last-light-of-the-sun-kin", "the-last-light-of-the-sun-timeline", "the-lions-of-al-rassan", "the-lions-of-al-rassan-kin",
    "the-lions-of-al-rassan-testimony", "the-lions-of-al-rassan-timeline", "theban-plays", "theban-plays-kin",
    "theban-plays-land", "things-fall-apart", "things-fall-apart-kin", "things-fall-apart-land",
    "three-kingdoms", "three-kingdoms-kin", "three-kingdoms-land", "three-kingdoms-timeline",
    "thucydides", "thucydides-itinerary", "thucydides-timeline", "tigana",
    "tigana-faces", "tigana-kin", "tigana-timeline", "tom-jones",
    "tom-jones-itinerary", "tom-jones-timeline", "tyrant-philosophers", "tyrant-philosophers-gift",
    "tyrant-philosophers-siege", "tyrant-philosophers-tent", "tyrant-philosophers-tent-timeline", "tyrant-philosophers-tent-voices",
    "tyrant-philosophers-timeline", "under-heaven", "under-heaven-kin", "under-heaven-letter",
    "under-heaven-timeline", "war-worlds", "war-worlds-itinerary", "war-worlds-timeline",
    "water-margin", "water-margin-kin", "water-margin-land", "water-margin-timeline",
    "winesburg", "winesburg-land", "winesburg-timeline", "written-on-the-dark",
    "written-on-the-dark-kin", "written-on-the-dark-score", "written-on-the-dark-timeline", "ysabel",
    "ysabel-aix", "ysabel-kin", "ysabel-timeline", "beyond-this-dark-house",
    "beyond-this-dark-house-mathers", "chickamauga", "chickamauga-land", "conference-of-the-birds",
    "conference-of-the-birds-land", "decameron", "decameron-timeline", "diamond-age",
    "diamond-age-timeline", "hindoo-tales", "hindoo-tales-testimony", "home-world",
    "home-world-timeline", "house-of-leaves", "house-of-leaves-testimony", "jataka-tales",
    "jataka-tales-pond", "kojiki", "kojiki-land", "liaisons",
    "liaisons-timeline", "made-things", "made-things-land", "open-window",
    "open-window-testimony", "owl-creek", "owl-creek-testimony", "panchatantra",
    "panchatantra-flight", "papyrus-of-ani", "papyrus-of-ani-judgement", "pedro-paramo",
    "pedro-paramo-testimony", "pillow-book", "pillow-book-cuckoos", "service-model",
    "service-model-register", "service-model-schedule", "short-fiction", "short-fiction-bedsides",
    "signal-man", "signal-man-testimony", "spoon-river", "spoon-river-voices",
    "story-of-an-hour", "story-of-an-hour-testimony", "thousand-nights", "thousand-nights-timeline",
    "udolpho", "udolpho-testimony", "broken-empire-solomon", "collaborations-podcast",
    "culture-earth", "culture-earth-timeline", "dogs-of-war", "dogs-of-war-bear-head",
    "dogs-of-war-bear-head-timeline", "dogs-of-war-bee-speaker", "dogs-of-war-bee-speaker-timeline", "dogs-of-war-timeline",
    "echoes-of-the-fall-basin", "echoes-of-the-fall-basin-farewells", "echoes-of-the-fall-basin-kin", "echoes-of-the-fall-basin-timeline",
    "essays", "expert-system", "expert-system-timeline", "final-architecture-child",
    "final-architecture-child-flight", "final-architecture-child-timeline", "library-trilogy-missing-pages", "low-town-locket",
    "low-town-locket-kin", "low-town-locket-study", "low-town-locket-timeline", "low-town-tin",
    "low-town-tin-kin", "low-town-tin-rooms", "low-town-tin-timeline", "shadows-of-the-apt-ironclad",
    "shadows-of-the-apt-limnia", "shadows-of-the-apt-old-blood", "shared-worlds", "shared-worlds-ascension",
    "shared-worlds-belts", "shared-worlds-blade", "shared-worlds-cannon", "shared-worlds-darkness",
    "shared-worlds-deluge", "shared-worlds-donald", "shared-worlds-giants", "shared-worlds-road",
    "shared-worlds-ruin", "shared-worlds-stars", "shared-worlds-web", "shorter-works-graphomane",
    "shorter-works-remarks", "space-trilogy-dark-tower", "tyrant-philosophers-gate", "tyrant-philosophers-gate-pay",
    "tyrant-philosophers-gate-timeline", "tyrant-philosophers-window", "tyrant-philosophers-window-timeline",
  ]);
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
  const hills = ["Foremast Hill", "Spy-glass", "Mizzenmast Hill"].map(n => at(n)[1]);
  assert.deepEqual([...hills].sort((a, b) => a - b), hills);
  // "Tall tree, Spy-glass shoulder, bearing a point to the N. of N.N.E. Skeleton Island E.S.E. and by E."
  const tree = at("The tall pine"), skeleton = w.land.coast.find(c => c.length < 20);
  const middle = [0, 1].map(i => skeleton.reduce((sum, p) => sum + p[i], 0) / skeleton.length);
  assert.ok(Math.abs(bearing(tree, middle) - 101.25) < 12, "Skeleton Island at " + bearing(tree, middle));
  assert.ok(Math.abs(bearing(tree, at("Spy-glass")) - 11.25) < 8, "Spy-glass at " + bearing(tree, at("Spy-glass")));
  for (const cross of ["The tall pine", "The bar silver", "The arms"]) assert.equal(at(cross)[6], "cross", cross);
  assert.equal(w.land.coast.length, 2);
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
    viewW: 390, viewH: 765, world: [0, 0, 1400, 960], $: id => dom[id] || {},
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
