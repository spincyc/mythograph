const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");

const collections = [
  "middle-earth", "wheel-of-time", "asoiaf", "first-law", "elderlings",
  "earthsea", "banished", "malazan", "black-company",
];
const timelines = collections.map((id) => id + "-timeline");
const ids = [
  ...timelines, "wheel-of-time-genealogy", "asoiaf-genealogy", "middle-earth",
  "first-law", "first-law-theaters", "elderlings", "earthsea", "banished", "malazan", "black-company",
];
const sheets = new Map(compile({ ids }).worlds.map((world) => [world.id, world]));
const geography = (id) => sheets.get(id).geography;
const book = (id, title) => sheets.get(id).books.find((b) => b.title === title);
const route = (volume, name) => volume.routes.find((r) => r.name === name);
const byId = (items, id) => items.find((x) => x.id === id);
const sources = (record, item) => item.refs.map((index) => record.sources[index]);

test("every visited timeline event has a matching volume, including historical recollections", () => {
  for (const id of timelines) {
    const { books, geography: g } = sheets.get(id);
    const titles = new Set(books.map((b) => b.title));
    const events = new Map(g.events.map((e) => [e.name, e]));
    for (const volume of books) {
      for (const r of volume.routes) {
        for (const stop of r.stops) {
          assert.ok(events.get(stop).books.some((b) => titles.has(b)), id + " / " + stop);
        }
      }
    }
    for (const scene of g.sessions ?? []) {
      assert.deepEqual(scene.books, byId(g.events, scene.eventId).books, id + " / " + scene.name);
    }
  }
});

test("Middle-earth places the discovery and the two quests in their own years and locations", () => {
  const g = geography("middle-earth-timeline");
  const at = (id) => byId(g.events, "me-" + id).t;
  const find = byId(g.events, "me-deagol-smeagol");
  assert.match(find.name, /^Déagol/);
  assert.ok(sources(g, find).some((url) => url.endsWith("Third_Age_2463")));
  assert.equal(g.axis.ticks.find((t) => t.label === "TA 3001").t, at("farewell-party"));
  const erebor = g.spans.find((s) => s.label === "Quest of Erebor");
  assert.ok(erebor.t0 < at("riddles") && at("five-armies") < erebor.t1);
  assert.ok(erebor.t1 < at("farewell-party"));
  const mordor = g.spans.find((s) => s.label === "Quest of Mount Doom");
  assert.deepEqual([mordor.t0, mordor.t1], [at("flight-shire"), at("mount-doom")]);
  const scene = g.sessions.find((x) => x.eventId === "me-mount-doom");
  assert.deepEqual(scene.members.map((m) => byId(g.ribbons, m).label).sort(), ["Frodo Baggins", "Samwise Gamgee"]);
  const title = "The Return of the King";
  assert.ok(!route(book("middle-earth-timeline", title), "Aragorn").stops.includes(scene.name));
  assert.ok(route(book("middle-earth", title), "Aragorn").stops.includes("Black Gate"));
});

test("Elayne’s twins and Aviendha’s possible children have separate parents and names", () => {
  const g = geography("wheel-of-time-genealogy");
  const family = (mother) => g.unions.find((u) => u.partners.includes(mother) && u.partners.includes("rand"));
  const twins = byId(g.nodes, family("elayne").children[0]);
  const vision = byId(g.nodes, family("aviendha").children[0]);
  assert.notEqual(twins.id, vision.id);
  assert.equal(twins.aliases?.length ?? 0, 0);
  assert.deepEqual(vision.aliases.slice().sort(), ["Alarch", "Janduin", "Marinna", "Padra"]);
  assert.equal(vision.status, "inferred");
  assert.equal(family("aviendha").certainty, "inferred");
  assert.ok(sources(g, vision).length > 0 && sources(g, twins).length > 0);
});

test("Jon Snow’s proposed parents remain inferences in the book genealogy", () => {
  const g = geography("asoiaf-genealogy");
  const pairs = g.unions.filter((u) => u.children?.includes("jon-snow"));
  assert.equal(pairs.length, 1);
  assert.deepEqual(pairs[0].partners.slice().sort(), ["lyanna", "rhaegar"]);
  assert.equal(pairs[0].kind, "secret");
  assert.equal(pairs[0].certainty, "inferred");
  for (const e of g.edges.filter((e) => e.to === "jon-snow")) assert.notEqual(e.kind, "parent");
  assert.equal(byId(g.nodes, "jon-snow").status, "inferred");
  const history = byId(geography("asoiaf-timeline").events, "asoiaf-summerhall");
  assert.ok(history.books.includes("A Feast for Crows"));
});

test("Friendly’s Sipani episode has the same date on both maps and the timeline", () => {
  const g = geography("first-law-timeline");
  const heist = byId(g.events, "fl-tough-times");
  assert.equal(heist.date, "Spring 592 AU");
  assert.equal(g.axis.ticks.find((t) => t.label === "592 AU").t, heist.t);
  for (const id of ["first-law", "first-law-theaters"]) {
    const volume = book(id, "Sharp Ends");
    const r = route(volume, "Friendly");
    assert.equal(r.time, heist.date);
    assert.ok(r.stops.includes("Sipani"));
    assert.ok(sources(volume, r).some((url) => sources(g, heist).includes(url)));
  }
});

test("the Aslevjal accounts identify Swift and Burrich’s part in defeating the stone dragon", () => {
  const g = geography("elderlings-timeline");
  const e = byId(g.events, "re-aslevjal-voyage");
  assert.match(e.note, /Burrich.*stone dragon.*Swift/);
  const volume = book("elderlings", "Fool’s Fate");
  for (const name of ["Burrich", "Swift"]) {
    const r = route(volume, name);
    assert.ok(r.stops.includes("Aslevjal"));
    assert.ok(sources(volume, r).some((url) => sources(g, e).includes(url)));
  }
});

test("Darkrose and Diamond opens in Glade on Havnor and has no fixed year", () => {
  const g = geography("earthsea-timeline");
  const e = byId(g.events, "es-darkrose");
  assert.match(e.note, /Glade.*Havnor/);
  assert.equal(e.certainty, "inferred");
  assert.doesNotMatch(JSON.stringify(g), /120 Yrs Pre-Reign/);
  const volume = book("earthsea", "Tales from Earthsea");
  for (const r of volume.routes.filter((r) => r.time.includes(e.name))) {
    assert.equal(r.stops[0], "Glade");
    assert.doesNotMatch(r.time, /120/);
  }
});

test("the Banished Lands distinguish Brina’s role and the two wars", () => {
  const g = geography("banished-timeline");
  const e = byId(g.events, "bn-haldis-fidele");
  assert.match(e.note, /Brina.*healer/);
  assert.ok(sources(g, e).some((s) => s.includes("9780230758469.pdf")));
  assert.match(route(book("banished", "Valour"), "Brina").note, /healer/);
  assert.deepEqual(byId(g.events, "bn-schism").books, ["Malice"]);
  assert.deepEqual(byId(g.events, "bn-benelim-rule").books, ["A Time of Dread"]);
});

test("Malazan separates the printed date of Trull’s exile from its place in the narrative", () => {
  const g = geography("malazan-timeline");
  const trull = byId(g.events, "ev-v4-prologue-5-shorning-strips-trull-of");
  const mt = byId(g.events, "ev-v5-ch25-8-rhulad-calls-his-brothers");
  const karsa = byId(g.events, "ev-v4-ch01-5-karsa-vows-to-raid");
  const nok = byId(g.events, "ev-v6-prologue-1-murl-refuses-the-last");
  const pale = byId(g.events, "ev-v1-ch03-15-toc-meets-paran-outside");
  assert.ok(trull.t > mt.t, "Trull’s Shorning follows Midnight Tides");
  assert.match(karsa.date, /1159/);
  assert.match(nok.date, /1154/);
  assert.match(pale.date, /1163/);
  assert.ok(sources(g, trull).some((s) => /House of Chains/.test(s)));
  assert.doesNotMatch(JSON.stringify(sheets.get("malazan-timeline").books), /1139/);
  const witness = book("malazan", "Legacies of Betrayal");
  assert.ok(route(witness, "Hasten Thenu"), "Hasten Thenu route present in Legacies of Betrayal");
});

test("Goblin and One-Eye avoid the stasis trap and help Sleepy in Taglios", () => {
  const before = book("black-company", "She Is the Darkness");
  const after = book("black-company", "Water Sleeps");
  const g = geography("black-company-timeline");
  const stasis = byId(g.spans, "sp-5");
  assert.equal(stasis.t0, byId(g.events, "bc-ice-stasis").t);
  assert.equal(stasis.t1, byId(g.events, "bc-stasis-rescue").t);
  assert.doesNotMatch(stasis.note, /Goblin|One-Eye/);
  for (const name of ["Goblin", "One-Eye"]) {
    assert.ok(!route(before, "The Captured").members.includes(name));
    assert.ok(!route(before, name).stops.includes("Shadowgate"));
    assert.ok(route(after, "Sleepy’s Underground").members.includes(name));
    assert.equal(route(after, name).stops[0], "Taglios");
  }
  for (const name of ["The Lady", "Murgen", "Croaker"]) {
    assert.ok(route(before, "The Captured").members.includes(name));
    assert.equal(route(after, name).stops[0], "Ice Caverns of Stasis");
  }
});
