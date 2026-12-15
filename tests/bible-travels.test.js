const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync, readdirSync } = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { bibleIndex, chapterLengths, collection, compileTravels, travelIndex } = require("../tools/bible");
const { renderHTML } = require("../tools/build");

const { books, entities, travels } = collection();
const byId = new Map(travels.map((route) => [route.id, route]));
const dir = path.join(__dirname, "../data/bible/travels");
const files = readdirSync(dir).filter((file) => file.endsWith(".json")).sort();
const sources = new Map(files.map((file) => [file, JSON.parse(readFileSync(path.join(dir, file), "utf8"))]));
const routes = [...sources.values()].flat();
const addresses = [];
for (const { code, start, chapters } of books) {
  let offset = start;
  chapters.forEach((chapter, c) => chapter.forEach((_, v) => {
    addresses[offset++] = code + " " + (c + 1) + ":" + (v + 1);
  }));
}

test("the travel index opens each itinerary at its first narrated stop and retains searchable aliases", () => {
  const examples = {
    acts: ["paul", "Saul"],
    exodus: ["josue", "Joshua"],
    gospels: ["wise-men-matthew", "Magi"],
    kingdom: ["noemi", "Naomi"],
    patriarchs: ["abraham", "Abram"],
    prophets: ["elias", "Elijah"],
    return: ["tobias", "Tobiah"],
  };
  const index = travelIndex();
  assert.deepEqual(index, routes.map(({ id, name, title, stops, aliases = [] }) =>
    [id, name, title, stops[0][0], aliases]));
  for (const [file, [id, alias]] of Object.entries(examples)) {
    const source = sources.get(file + ".json");
    assert.ok(source?.some((route) => route.id === id), file);
    assert.ok(index.find(([key]) => key === id)[4].includes(alias), id);
  }
  assert.equal(byId.size, routes.length);
  assert.deepEqual(travels.map((route) => route.id), routes.map((route) => route.id));
});

test("every compiled stop resolves back to the original Douay verse, place key and reading order", () => {
  for (const route of routes) {
    const { stops, sections, ...meta } = byId.get(route.id);
    const decoded = stops.map(([offset, label, pin, ...rest]) => {
      assert.ok(Number.isInteger(offset) && addresses[offset], route.id);
      if (pin !== null) {
        assert.ok(Number.isInteger(pin) && entities[pin]?.place && entities[pin].at, route.id);
        assert.ok(entities[pin].at.every(Number.isFinite), route.id);
      }
      return [addresses[offset], label, pin === null ? null : entities[pin].key, ...rest];
    });
    const stages = sections.map(({ from, label }) => [from + 1, decoded[from][0], label]);
    assert.deepEqual({ ...meta, stops: decoded, stages }, { aliases: [], sources: [], stages: [], ...route }, route.id);
    if (sections.length) {
      const ordered = sections.flatMap(({ from, to }) => stops.slice(from, to));
      assert.deepEqual(ordered, stops, route.id);
    }
  }
});

function stops(id, ref) {
  const rows = byId.get(id).stops.filter(([offset]) => addresses[offset] === ref);
  assert.ok(rows.length, id + " / " + ref);
  return rows;
}

function inOrder(id, ...refs) {
  const itinerary = byId.get(id).stops.map(([offset]) => addresses[offset]);
  let previous = -1;
  for (const ref of refs) {
    previous = itinerary.indexOf(ref, previous + 1);
    assert.ok(previous >= 0, id + " / " + ref);
  }
}

test("journeys span books, with recollections in journey order and separate routes for Joseph’s remains", () => {
  inOrder("moses", "EXO 2:15", "NUM 20:27", "DEU 3:1", "NUM 26:3", "DEU 34:1");
  inOrder("exodus", "EXO 12:37", "NUM 33:7", "EXO 14:22", "NUM 33:44", "DEU 2:14", "NUM 21:13", "JOS 3:17");
  inOrder("david", "1SA 16:13", "2SA 5:6", "1KI 2:10");
  inOrder("elias", "1KI 19:8", "2KI 2:8");
  inOrder("joseph-burial", "GEN 50:25", "EXO 13:19", "JOS 24:32");
  assert.ok(byId.get("joseph").stops.every(([i]) => addresses[i].startsWith("GEN ")));
  assert.equal(stops("joseph-burial", "EXO 13:19")[0][4], "gap");
  assert.equal(stops("josue", "JOS 10:21")[0][4], "gap");
  for (const ref of ["EXO 14:22", "JOS 3:17"]) assert.equal(stops("exodus", ref)[0][2], null);
});

test("episode routes keep repeated stops, unplaced crossings and breaks in the narrative", () => {
  const labels = (id, ref) => stops(id, ref).map(([, label]) => label);
  assert.deepEqual(labels("david-pursuit", "1SA 19:18"), ["Ramatha", "Najoth"]);
  inOrder("mantle-crossings", "1KI 19:19", "2KI 2:8", "2KI 2:13", "2KI 2:14");
  assert.equal(stops("jonas-descent", "JON 2:11")[0][2], null);
  assert.equal(labels("nehemias-inspection", "NEH 2:13")[0], "Valley gate");
  assert.equal(labels("nehemias-inspection", "NEH 2:15").at(-1), "Valley gate");
  assert.deepEqual(labels("judas-galaad", "1MA 5:52"), ["Jordan return", "Plain opposite Bethsan"]);
  assert.ok(stops("judas-galaad", "1MA 5:52").every((row) => row[2] === null));
  for (const ref of ["RUT 1:19", "RUT 1:22"]) {
    assert.equal(entities[stops("noemi-household", ref)[0][2]]?.key, "Bethlehem@Gen.35.16-Jhn");
  }
  assert.deepEqual(labels("philip-seven", "ACT 8:40"), ["Azotus", "Intervening cities", "Caesarea"]);
  assert.equal(stops("philip-seven", "ACT 8:40")[0][4], "gap");
  assert.ok(byId.get("peter-coast").stops.every(([at]) => addresses[at] !== "ACT 11:5"));
  assert.equal(stops("peter-coast", "ACT 12:17")[0][2], null);
});

test("the four Gospel accounts keep their own sequence and uncertain locations", () => {
  for (const [id, code] of Object.entries({ matthew: "MAT", mark: "MAR", luke: "LUK", john: "JOH" })) {
    const route = byId.get("jesus-" + id);
    assert.ok(route.aliases.includes("Jesus Christ"));
    assert.ok(route.stops.every(([i]) => addresses[i].startsWith(code + " ")), id);
  }
  inOrder("jesus-matthew", "MAT 2:14", "MAT 2:23", "MAT 4:5", "MAT 4:8", "MAT 28:17");
  inOrder("jesus-luke", "LUK 2:22", "LUK 4:5", "LUK 4:9", "LUK 24:50");
  inOrder("jesus-mark", "MAR 1:9", "MAR 7:31", "MAR 16:14");
  inOrder("jesus-john", "JOH 1:29", "JOH 2:13", "JOH 5:1", "JOH 21:4");
  assert.equal(stops("jesus-john", "JOH 1:29")[0][2], null);
  assert.notEqual(stops("jesus-john", "JOH 12:1")[0][2], null);
  assert.equal(stops("jesus-luke", "LUK 24:30")[0][2], null);
});

test("Paul’s return visits distinguish the two Antiochs and three stops in a single verse", () => {
  inOrder("paul", "ACT 22:3", "ACT 8:3", "ACT 13:1", "ACT 13:14", "ACT 14:20", "ACT 14:25", "ACT 28:16");
  const places = (ref) => stops("paul", ref).map(([, , pin]) => entities[pin].key);
  assert.deepEqual(places("ACT 13:1"), ["Antioch@Act.6.5-Gal"]);
  assert.deepEqual(places("ACT 14:25"), places("ACT 13:1"));
  assert.deepEqual(places("ACT 14:20"), ["Lystra@Act.14.6-2Ti", "Iconium@Act.13.51-2Ti", "Antioch@Act.13.14-2Ti"]);
  assert.deepEqual(places("ACT 27:5"), ["Myra@Act.27.5"]);
});

const sampleBooks = [
  { code: "GEN", chapters: [["a", "b"], ["c"]] },
  { code: "EXO", chapters: [["d", "e"]] },
];
const sampleEntities = [
  { key: "east", place: true, at: [1, 2] },
  { key: "person", place: false, at: [2, 3] },
  { key: "unknown", place: true },
  { key: "west", place: true, at: [3, 4] },
];
const first = ["EXO 1:2", "East", "east", "An earlier journey recalled."];
const last = ["GEN 1:1", "West", "west", "Arrival."];
const sample = { id: "pilgrim", name: "Pilgrim", title: "A crossing", note: "Two towns.", stops: [first, last] };
const compile = (...rows) => compileTravels(sampleBooks, sampleEntities, rows);

test("compilation resolves against the supplied books and locations, preserving zero, breaks and unplaced stops", () => {
  const road = ["GEN 2:1", "Road", null, "The road goes unnamed."];
  const route = { ...sample, stops: [first, [...last, "gap"], road] };
  const [result] = compile(route);
  assert.deepEqual(result.stops, [
    [4, "East", 0, first[3]],
    [0, "West", 3, last[3], "gap"],
    [2, "Road", null, road[3]],
  ]);
  assert.deepEqual(result.aliases, []);
  assert.deepEqual(result.sources, []);
  const [moved] = compileTravels([...sampleBooks].reverse(), [...sampleEntities].reverse(), [route]);
  assert.deepEqual(moved.stops.map(([i, , pin]) => [i, pin]), [[1, 3], [2, 0], [4, null]]);
  const [unplaced] = compile({ ...sample, stops: [road, ["GEN 1:1", "House", null, "A house."]] });
  assert.deepEqual(unplaced.stops.map((stop) => stop[2]), [null, null]);
});

test("invalid travelers, sources and stop rows fail before publication", () => {
  const check = (patch) => compile({ ...sample, ...patch });
  assert.throws(() => compile(sample, sample), /traveler ID/);
  for (const id of [undefined, "places", "mine", "Not valid"]) {
    assert.throws(() => check({ id }), /traveler ID/);
  }
  for (const patch of [
    { name: "" }, { note: " " }, { title: " " }, { aliases: "Alias" }, { aliases: [" "] },
    { sources: "https://example.org" }, { sources: ["http://example.org"] }, { stops: [first] },
  ]) assert.throws(() => check(patch), /pilgrim/);
  const row = (stop) => check({ stops: [first, stop] });
  for (const ref of ["GEN 1:0", "GEN 2:2", "XXX 1:1", "1:1"]) {
    assert.throws(() => row([ref, ...last.slice(1)]), /invalid verse/);
  }
  for (const key of ["person", "unknown", "missing", ""]) {
    assert.throws(() => row([last[0], last[1], key, last[3]]), /invalid place/);
  }
  for (const stop of [last.slice(0, 3), [...last, "jump"], [...last, "gap", "extra"], [...last.slice(0, 3), " "]]) {
    assert.throws(() => row(stop), /pilgrim/);
  }
});

test("stage boundaries use the specified stop even if its verse also describes the previous stop", () => {
  const start = [1, first[0], "East"];
  const next = [2, first[0], "Departure"];
  const route = { ...sample, stops: [first, [first[0], "Road", null, "They set out."], last] };
  const sections = (stages) => compile({ ...route, stages })[0].sections;
  assert.deepEqual(sections([start, next]), [
    { from: 0, to: 1, label: "East" },
    { from: 1, to: 3, label: "Departure" },
  ]);
  for (const stages of [[next], [start, start], [start, [2, last[0], "Changed verse"]], [start, [4, last[0], "Past end"]]]) {
    assert.throws(() => sections(stages), /stage/);
  }
});

function createTravelHarness() {
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const fold = (s) => String(s).toLowerCase().replace(/[’']/g, "").trim();
  const clonedBooks = books.map((b) => ({ ...b, loc: {}, places: [], people: [] }));
  const verses = [];
  for (const b of clonedBooks) {
    b.chapters.forEach((chapter, ci) =>
      chapter.forEach((text, vi) => {
        const cv = `${ci + 1}:${vi + 1}`;
        b.loc[cv] = verses.length;
        verses.push({ text, folded: fold(text), book: b, cv, c: ci + 1, v: vi + 1, tags: [] });
      }),
    );
  }
  const listeners = new Map();
  const stubEl = () => ({
    onclick: null,
    oninput: null,
    innerHTML: "",
    hidden: false,
    dataset: {},
    children: [],
    open: false,
    close() {
      this.open = false;
    },
    setAttribute() {},
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
    contains() {
      return false;
    },
    replaceChildren() {},
  });
  const elements = new Map();
  const $ = (id) => {
    if (!elements.has(id)) elements.set(id, stubEl());
    return elements.get(id);
  };
  const sandbox = {
    window: {
      innerWidth: 1200,
      matchMedia: () => ({ matches: false, addEventListener() {} }),
    },
    document: {
      hidden: false,
      activeElement: null,
      body: { classList: { toggle() {}, remove() {} } },
      addEventListener(type, fn) {
        if (!listeners.has(type)) listeners.set(type, []);
        listeners.get(type).push(fn);
      },
    },
    buildVersePath: () => ({ edit() {}, saved: () => null }),
    setInterval,
    clearInterval,
  };
  const travelSrc = readFileSync(path.join(__dirname, "../atlas/bible/travel.js"), "utf8");
  vm.runInNewContext(travelSrc, sandbox, { filename: "atlas/bible/travel.js" });

  let currentVerse = 0;
  let openedAt = null;
  const reference = (i) => `${verses[i].book.name} ${verses[i].cv}`;
  const journey = sandbox.createBibleJourneys({
    $,
    esc,
    fold,
    books: clonedBooks,
    entities,
    verses,
    terrain: {},
    travels,
    showDialog() {},
    reference,
    current: () => currentVerse,
    openMap(i) {
      openedAt = i;
      currentVerse = i;
    },
    readText(i) {
      currentVerse = i;
    },
    inspect() {},
    mentions: () => "",
  });

  function clickButtonHtml(html, trackId) {
    const pattern = new RegExp(`<button\\b([^>]*data-track="${trackId}"[^>]*)>([\\s\\S]*?)<\\/button>`);
    const m = pattern.exec(html);
    assert.ok(m, `Expected button for track ${trackId} in ${html}`);
    const attrs = m[1];
    const dataset = {};
    for (const [, key, val] of attrs.matchAll(/data-([a-z-]+)="([^"]*)"/g)) {
      dataset[key] = val;
    }
    const button = {
      dataset,
      closest(sel) {
        return sel === "button" ? button : null;
      },
    };
    openedAt = null;
    for (const fn of listeners.get("click") || []) fn({ target: button });
    return { dataset, label: m[2], openedAt };
  }

  return {
    books: clonedBooks,
    byCode: new Map(clonedBooks.map((b) => [b.code, b])),
    verses,
    journey,
    fragment: () => Array.from(journey.fragment()),
    clickButtonHtml,
    setCurrent: (i) => {
      currentVerse = i;
    },
  };
}

test("scoped Bible journey search opens the local book’s first stop and step across all 54 companions cases while unscoped stays at step 0", () => {
  const companions = JSON.parse(readFileSync(path.join(__dirname, "../research/improvements/companions.json"), "utf8"));
  const harness = createTravelHarness();
  const { byCode, journey, fragment, clickButtonHtml, verses } = harness;

  // Unscoped "Israel" keeps exodus at step 0 (EXO 12:37, Ramesse).
  const unscopedHtml = journey.forSearch("Israel", null);
  const unscoped = clickButtonHtml(unscopedHtml, "exodus");
  assert.equal(unscoped.dataset.step, undefined);
  assert.equal(unscoped.dataset.ref, undefined);
  assert.equal(addresses[unscoped.openedAt], "EXO 12:37");
  assert.deepEqual(fragment(), ["exodus", 0]);

  // Scoped "Only Josue" + "Israel" opens JOS 3:1 at step 51.
  const scopedJosueHtml = journey.forSearch("Israel", byCode.get("JOS"));
  const scopedJosue = clickButtonHtml(scopedJosueHtml, "exodus");
  assert.equal(scopedJosue.dataset.step, "51");
  assert.equal(addresses[+scopedJosue.dataset.ref], "JOS 3:1");
  assert.equal(addresses[scopedJosue.openedAt], "JOS 3:1");
  assert.deepEqual(fragment(), ["exodus", 51]);

  // Direct reload of JOS/3:1/Map/exodus/51/stage restores step 51 in stage view.
  journey.resume("exodus", "51", byCode.get("JOS").loc["3:1"], "stage");
  assert.deepEqual(fragment(), ["exodus", 51, "stage"]);

  // Replay all 54 scopedRoutes cases from research/improvements/companions.json (0/54 wrong-book clicks).
  assert.equal(companions.scopedRoutes.length, 54);
  for (const row of companions.scopedRoutes) {
    const book = byCode.get(row.onlyBook);
    const html = journey.forSearch(row.query, book);
    const clicked = clickButtonHtml(html, row.track);
    assert.equal(addresses[clicked.openedAt], row.recommend, `${row.track} in ${row.onlyBook}`);
    assert.deepEqual(fragment(), [row.track, row.step], `${row.track} step in ${row.onlyBook}`);
  }

  // Verify each route in every book where it has a stop.
  let totalPairs = 0;
  for (const route of travels) {
    const distinctBooks = [...new Set(route.stops.map(([at]) => verses[at].book))];
    for (const book of distinctBooks) {
      totalPairs++;
      const html = journey.forSearch(route.name, book);
      const clicked = clickButtonHtml(html, route.id);
      const expectedStep = route.stops.findIndex(([at]) => verses[at].book === book);
      assert.equal(verses[clicked.openedAt].book, book, `${route.id} in ${book.code}`);
      assert.deepEqual(fragment(), [route.id, expectedStep], `${route.id} step in ${book.code}`);
    }
  }
  assert.equal(totalPairs, 228);

  // Exact display name ranks before alias inside Bible traveler search too.
  const saulHtml = journey.forSearch("Saul", null);
  const trackOrder = [...saulHtml.matchAll(/data-track="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(trackOrder[0], "saul");
  assert.ok(trackOrder.indexOf("paul") > trackOrder.indexOf("saul"));
  assert.match(saulHtml, /via Saul/);
});

function createCatalogueSearchHarness(studies) {
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const fold = (s) =>
    String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f'’]/g, "")
      .replace(/[-.\s]+/g, " ")
      .trim();
  const makeEl = () => ({
    value: "",
    innerHTML: "",
    textContent: "",
    hidden: false,
    children: [],
    dataset: {},
    classList: { add() {}, remove() {} },
    insertAdjacentHTML() {},
    querySelectorAll() {
      return [];
    },
    querySelector() {
      return null;
    },
    focus() {},
    showModal() {},
    close() {},
  });
  const dom = new Map();
  const $ = (id) => {
    if (!dom.has(id)) dom.set(id, makeEl());
    return dom.get(id);
  };
  const openedBible = [];
  const openedStudies = [];
  const MR = {
    trips: {},
    esc,
    $,
    fold,
    worlds: [],
    worldsById: new Map(),
    searchIndex: [],
    searchMatches: [],
    searchFilterTitle: "",
    searchKbIndex: 0,
    searchTimer: 0,
    searchToken: 0,
    navToken: 0,
    atlasData: {
      bible: bibleIndex(),
      travels: travelIndex(),
      studies,
    },
    openBible(code, cv, track) {
      openedBible.push({ code, cv, track });
    },
    openStudies(id) {
      openedStudies.push(id);
    },
    closePopovers() {},
  };
  const sandbox = {
    _MR: MR,
    window: { location: { href: "" } },
    setTimeout,
    clearTimeout,
    console,
  };
  const searchSrc = readFileSync(path.join(__dirname, "../atlas/reader/search.js"), "utf8");
  vm.runInNewContext(searchSrc, sandbox, { filename: "atlas/reader/search.js" });
  MR.bindSearchEvents();

  async function runQuery(q, scopeTitle = "") {
    MR.searchFilterTitle = scopeTitle;
    $("query").value = q;
    await MR.search();
    return Array.from(MR.searchMatches);
  }

  async function clickHit(index) {
    const btn = {
      dataset: { hit: String(index) },
      closest(sel) {
        return sel === "button" ? btn : null;
      },
    };
    await $("matches").onclick({ target: btn });
  }

  return { MR, $, sandbox, openedBible, openedStudies, runQuery, clickHit };
}

test("catalogue search validates Bible verse bounds, normalizes leading zeros, ranks Saul before Paul, and surfaces all 8 Visual Studies", async () => {
  const companions = JSON.parse(readFileSync(path.join(__dirname, "../research/improvements/companions.json"), "utf8"));

  // Check chapterLengths() and bibleIndex() integrity and compact budget.
  const lengths = chapterLengths();
  const bIndex = bibleIndex();
  assert.equal(bIndex.length, 73);
  assert.equal(bIndex.reduce((sum, row) => sum + row[4].length, 0), 1334);
  assert.equal(lengths["1SA"].length, 31);
  assert.equal(lengths["1KI"].length, 22);
  assert.equal(lengths.PSA[117], 176);
  assert.equal(lengths.JOH[2], 36);

  // Verify build companions emits compact Bible chapter lengths and 8-study catalog in full builds.
  const stubWorld = {
    id: "stub",
    name: "Stub",
    title: "Stub",
    author: "Author",
    category: "Fantasy",
    preview: [0, 0, 100, 100],
    styles: { parchment: { paper: "#fff" } },
    geography: { chart: "land", sources: [] },
    land: {},
    places: { regions: {}, settlements: {}, details: {} },
    passages: {},
    books: [],
  };
  const fullHtml = renderHTML({
    title: "Mythograph",
    subtitle: "Sub",
    sizes: [8400],
    shared: { font: "", grain: "" },
    worlds: [stubWorld],
    bible: true,
    studies: true,
  }, { minify: false });
  const embeddedModel = JSON.parse(fullHtml.match(/id="atlas-data">([^<]+)<\/script>/)[1]);
  assert.equal(embeddedModel.bible.length, 73);
  assert.ok(Array.isArray(embeddedModel.bible[0][4]));
  assert.ok(Array.isArray(embeddedModel.studies));
  assert.equal(embeddedModel.studies.length, 8);
  assert.deepEqual(embeddedModel.studies.map((s) => s[0]), companions.studies.map((s) => s.id));
  assert.deepEqual(embeddedModel.studies.map((s) => s[1]), companions.studies.map((s) => s.title));

  // Filtered build without studies emits no studies catalog.
  const filteredHtml = renderHTML({
    title: "Mythograph",
    subtitle: "Sub",
    sizes: [8400],
    shared: { font: "", grain: "" },
    worlds: [stubWorld],
  }, { minify: false });
  const filteredModel = JSON.parse(filteredHtml.match(/id="atlas-data">([^<]+)<\/script>/)[1]);
  assert.equal(filteredModel.studies, undefined);
  assert.equal(filteredModel.bible, undefined);

  const { MR, $, sandbox, openedStudies, runQuery, clickHit } = createCatalogueSearchHarness(embeddedModel.studies);

  // Replay all verseQueries from companions.json.
  for (const { query, expected } of companions.verseQueries) {
    const hits = await runQuery(query);
    const bibleRefs = hits.filter((h) => h.type === "Bible" && !h.track).map((h) => `${h.code}/${h.cv}`);
    assert.deepEqual(bibleRefs, expected, query);
  }

  // Additional explicit edge cases: 1KI 30:1 rejected, PSA 118:177 rejected, JHN 03:16 normalized, zero chapter/verse rejected.
  for (const invalid of ["1KI 30:1", "PSA 118:177", "John 0:1", "John 3:0", "John 00:00"]) {
    const hits = await runQuery(invalid);
    assert.deepEqual(hits.filter((h) => h.type === "Bible"), [], invalid);
  }
  const jhnHits = await runQuery("JHN 03:16");
  assert.deepEqual(
    jhnHits.filter((h) => h.type === "Bible").map((h) => `${h.code}/${h.cv}`),
    ["JOH/3:16"],
  );
  const tobitHits = await runQuery("Tobit 2:1");
  assert.deepEqual(
    tobitHits.filter((h) => h.type === "Bible").map((h) => `${h.code}/${h.cv}`),
    ["TOB/2:1"],
  );
  const bothKings = await runQuery("1 Kings 10:1");
  assert.deepEqual(
    bothKings.filter((h) => h.type === "Bible").map((h) => `${h.code}/${h.cv}`),
    ["1SA/10:1", "1KI/10:1"],
  );

  // Searching "Saul" ranks Saul (1SA 9:3) BEFORE Paul (alias Saul, ACT 22:3) and prints "via Saul".
  const saulHits = (await runQuery("Saul")).filter((h) => h.type === "Bible" && h.track);
  assert.equal(saulHits[0].track, "saul");
  assert.equal(saulHits[0].code, "1SA");
  assert.equal(saulHits[0].cv, "9:3");
  assert.equal(saulHits[0].matchedName, undefined);
  assert.equal(saulHits[1].track, "paul");
  assert.equal(saulHits[1].code, "ACT");
  assert.equal(saulHits[1].cv, "22:3");
  assert.equal(saulHits[1].matchedName, "via Saul");
  assert.match($("matches").innerHTML, /via Saul/);
  assert.match($("matches").innerHTML, /1 Kings 9:3/);
  assert.match($("matches").innerHTML, /Acts 22:3/);

  // Abram still offers abraham at GEN 11:31; Israel still offers both jacob and exodus.
  const abramHits = (await runQuery("Abram")).filter((h) => h.type === "Bible" && h.track);
  assert.equal(abramHits[0].track, "abraham");
  assert.equal(`${abramHits[0].code} ${abramHits[0].cv}`, "GEN 11:31");
  assert.equal(abramHits[0].matchedName, "via Abram");
  const israelTracks = (await runQuery("Israel")).filter((h) => h.type === "Bible" && h.track).map((h) => h.track);
  assert.ok(israelTracks.includes("jacob"));
  assert.ok(israelTracks.includes("exodus"));

  // All 8 Visual Studies are discoverable by exact title, work, id, and question.
  for (const [id, title, work] of embeddedModel.studies) {
    const byTitle = await runQuery(title);
    assert.equal(byTitle[0]?.type, "Study", title);
    assert.equal(byTitle[0]?.studyId, id, title);
    assert.equal(byTitle[0]?.label, title, title);
    assert.equal(byTitle[0]?.item?.name, work, title);

    const byId = await runQuery(id);
    assert.ok(byId.some((h) => h.type === "Study" && h.studyId === id), `by id: ${id}`);

    const byWork = await runQuery(work);
    assert.ok(byWork.some((h) => h.type === "Study" && h.studyId === id), `by work: ${work}`);
  }
  const byQuestion = await runQuery("sentence pause");
  assert.equal(byQuestion[0]?.type, "Study");
  assert.equal(byQuestion[0]?.studyId, "voices");
  const galleryHits = await runQuery("Visual studies");
  assert.equal(galleryHits[0]?.type, "Study");
  assert.equal(galleryHits[0]?.studyId, "");

  // Clicking a Study hit invokes MR.openStudies(studyId), with clean fallback to window.location.href.
  await runQuery("An alphabet of prayer");
  await clickHit(0);
  assert.deepEqual(openedStudies, ["psalms"]);

  delete MR.openStudies;
  await runQuery("Names in shadow");
  await clickHit(0);
  assert.equal(sandbox.window.location.href, "studies.html#names");
});

test("Bible reader search normalizes leading zeros while preserving manual-link recovery alerts", () => {
  const elements = new Map();
  const dialogLog = [];
  const makeEl = (id) => ({
    id,
    value: "",
    innerHTML: "",
    textContent: "",
    href: "",
    hidden: false,
    disabled: false,
    open: false,
    scrollTop: 0,
    scrollLeft: 0,
    clientWidth: 1000,
    offsetTop: 0,
    offsetLeft: 0,
    offsetWidth: 50,
    dataset: {},
    style: {},
    classList: { toggle() {}, remove() {}, add() {} },
    previousElementSibling: { textContent: "" },
    onclick: null,
    onchange: null,
    oninput: null,
    focus() {},
    showModal() {
      this.open = true;
      dialogLog.push({ heading: $("heading").textContent, body: $("dialogBody").innerHTML });
    },
    close() {
      this.open = false;
    },
    remove() {},
    querySelector() {
      return {
        offsetLeft: 0,
        offsetWidth: 50,
        offsetTop: 0,
        focus() {},
        scrollIntoView() {},
      };
    },
    querySelectorAll() {
      return [];
    },
    insertAdjacentHTML() {},
  });
  const $ = (id) => {
    if (!elements.has(id)) elements.set(id, makeEl(id));
    return elements.get(id);
  };
  const corpus = collection();
  $("corpus").textContent = JSON.stringify(corpus);
  const mainEl = makeEl("main");
  const sandbox = {
    window: null,
    document: {
      body: { dataset: { start: "PSA/118:177" }, classList: { toggle() {}, remove() {} } },
      getElementById: $,
      querySelector: (sel) => (sel === "main" ? mainEl : null),
      addEventListener() {},
    },
    location: { hash: "" },
    history: { replaceState() {} },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    createBibleJourneys: () => ({
      pause() {},
      resume() {},
      locate() {},
      inspectPlace() {},
      forSearch: () => "",
      forVerse: () => "",
      header() {},
      render() {},
      fragment: () => [],
      read() {},
    }),
  };
  sandbox.window = sandbox;
  sandbox.window.top = sandbox;
  sandbox.window.addEventListener = () => {};
  const readerSrc = readFileSync(path.join(__dirname, "../atlas/bible/reader.js"), "utf8");
  vm.runInNewContext(readerSrc, sandbox, { filename: "atlas/bible/reader.js" });

  // Invalid incoming hash triggers the recovery warning dialog and opens Psalm 1:1.
  assert.equal($("reference").textContent, "Psalms 1:1");
  assert.ok(dialogLog.some((d) => d.heading === "Verse outside this edition" && d.body.includes("118:177")));

  // Bible search dialog normalizes leading zeros and rejects out-of-range verses.
  $("openSearch").onclick();
  $("find").value = "John 03:16";
  $("find").oninput();
  assert.match($("results").innerHTML, />John 3:16<\/button>/);

  $("find").value = "JHN 03:16";
  $("find").oninput();
  assert.match($("results").innerHTML, />John 3:16<\/button>/);

  $("find").value = "1 Kings 30:1";
  $("find").oninput();
  assert.match($("results").innerHTML, /1 Kings 30:1 · 1 Samuel/);
  assert.doesNotMatch($("results").innerHTML, /3 Kings/);

  $("find").value = "Psalm 118:177";
  $("find").oninput();
  assert.doesNotMatch($("results").innerHTML, /118:177/);
});
