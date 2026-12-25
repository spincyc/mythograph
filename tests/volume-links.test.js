const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const vm = require("node:vm");
const { library } = require("../tools/data");
const { writeSheet } = require("../tools/build");
const { series } = require("../atlas/reader/progress");

const { worlds } = library({ ids: ["coldfire", "wizard-knight-mythgarthr", "urth"], vectorOnly: true, reliefTier: "none" });
const world = id => worlds.find(w => w.id === id);

function reader() {
  const context = vm.createContext({
    Cartography: {}, AtlasCanvas: {}, AtlasLabels: {}, Journeys: {}, AtlasTimelineLayout: {}, AtlasGenealogy: {}, AtlasDiagram: {},
    URLSearchParams, MythographSeries: series, document: { getElementById: () => null },
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../atlas/reader/state.js"), "utf8"), context);
  const MR = context._MR;
  for (const w of worlds) MR.shelves.set(w.title, [w]);
  return MR;
}
const titles = books => Array.from(books, b => b.title);

// Links in use name volumes by position in the published list. That list may
// grow at its end. Any other change sends old links to other volumes.
test("the order that older volume links count on has not moved", () => {
  const starts = {
    "wizard-knight-mythgarthr": ["The Knight", "The Wizard"],
    urth: ["The Shadow of the Torturer", "The Claw of the Conciliator", "The Sword of the Lictor", "The Citadel of the Autarch", "The Urth of the New Sun"],
  };
  for (const [id, list] of Object.entries(starts)) assert.deepEqual(titles(world(id).books).slice(0, list.length), list, id);
  // A sheet that was drawn again with other volumes keeps its old list for the old links.
  assert.deepEqual(Array.from(world("coldfire").former), ["Nightborn: Coldfire Rising", "Dominion", "Black Sun Rising", "When True Night Falls", "Crown of Shadows"]);
});

test("b2,3 opens the volumes it always did", () => {
  const MR = reader(), w = world("coldfire");
  const { params } = MR.parseHashRoute("#coldfire/b2,3");
  const unknown = [];
  assert.deepEqual(titles(MR.volumesFrom(w, params, unknown)), ["Black Sun Rising"]);
  assert.deepEqual(unknown, ["When True Night Falls"], "a volume that has moved to another sheet is named");
  assert.deepEqual(titles(MR.volumesFrom(w, MR.parseHashRoute("#coldfire/b1,2,4").params)), ["Dominion", "Black Sun Rising", "Crown of Shadows"]);
});

test("the site hands the old list of volumes to the reader", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "volume-links-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, "data"));
  writeSheet(world("coldfire"), dir, {}, { skipThumb: true, vectorOnly: true });
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, "data/coldfire.json"), "utf8")).former, world("coldfire").former);
});

test("a volume link names its volumes and survives the round trip", () => {
  const MR = reader();
  for (const id of ["coldfire", "urth", "wizard-knight-mythgarthr"]) {
    const w = world(id), n = w.books.length;
    for (const pick of [[0], [0, 1], [0, n - 1], w.books.map((_, i) => i)]) {
      const books = [...new Set(pick)].map(i => w.books[i]);
      const names = MR.formatVolumes(w, books);
      assert.doesNotMatch(names, /^\d|\s/);
      const { params } = MR.parseHashRoute(`#${id}/b:${names}`);
      assert.deepEqual(titles(MR.volumesFrom(w, params)), titles(books), names);
    }
  }
  assert.equal(MR.formatVolumes(world("urth"), world("urth").books.slice(0, 4)), "the-shadow-of-the-torturer..the-citadel-of-the-autarch");
  assert.deepEqual(titles(MR.volumesFrom(world("urth"), { volumes: "no-such-book" })), []);
});

test("a plain journey has an address, and a repeated place says which visit", () => {
  const MR = reader(), w = world("coldfire");
  const route = w.books.flatMap(b => b.routes).find(r => new Set(r.stops).size < r.stops.length);
  const index = route.stops.findIndex((s, i) => route.stops.indexOf(s) < i);
  Object.assign(MR, { data: w, routes: [route], activeRoute: 0, current: index });
  const { journey, at } = MR.formatJourney();
  assert.equal(journey, MR.slug(route.name));
  assert.match(at, /~2$/);
  assert.equal(MR.stopFrom(route, at), index);
  const back = MR.parseHashRoute(`#coldfire/b:black-sun-rising/j:${journey}/at:${at}`).params;
  assert.deepEqual([back.volumes, back.journey, back.at], ["black-sun-rising", journey, at]);
  assert.equal(MR.parseHashRoute("#coldfire/pl:jaggonath").params.place, "jaggonath");
});
