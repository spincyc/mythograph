const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync, readdirSync } = require("node:fs");
const path = require("node:path");
const { collection, compileTravels, travelIndex } = require("../tools/bible");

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
