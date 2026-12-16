const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");

const ids = ["first-law", "earthsea", "elderlings", "banished", "black-company", "red-rising"];
const worlds = compile({ ids: ids.map((id) => id + "-timeline") }).worlds;
function chronology(id) {
  const g = worlds.find((w) => w.id === id + "-timeline").geography;
  const event = (key) => g.events.find((e) => e.id === key);
  const times = (...keys) => keys.map((k) => event(k).t);
  const ordered = (...keys) => {
    const t = times(...keys);
    assert.ok(t.every((v, i) => !i || v > t[i - 1]), keys.join(" → "));
  };
  return { g, event, times, ordered };
}

test("every volume follows its own cited scenes and all sessions refer back to them", () => {
  for (const w of worlds) {
    const g = w.geography;
    const names = new Set(w.books.map((b) => b.title));
    assert.ok(g.chronology.refs.length && g.chronology.uncertainty, w.id);
    for (const e of g.events) {
      assert.ok(e.locator && e.refs?.length && e.books.length, e.id);
      assert.ok(e.books.every((name) => names.has(name)), e.id);
      assert.ok(e.refs.every((i) => g.sources[i]), e.id);
    }
    for (const s of g.sessions || []) {
      const e = g.events.find((item) => item.id === s.eventId);
      assert.equal(s.name, e.name);
      assert.equal(s.region, e.track);
      assert.deepEqual(s.books, e.books);
      assert.ok(s.t0 <= e.t && e.t <= s.t1);
    }
    for (const book of w.books) {
      const stops = g.events.filter((e) => e.books.includes(book.title)).map((e) => e.name);
      assert.ok(stops.length >= 3, book.title);
      assert.deepEqual(book.routes[0].stops, stops);
      for (const r of book.routes) assert.ok(r.stops.every((s) => stops.includes(s)), r.name);
    }
  }
});

test("Sharp Ends keeps the corrected and printed dates and the northern coup precedes Wisdom", () => {
  const { event, ordered } = chronology("first-law");
  const story = event("fl-made-monster");
  assert.equal(story.certainty, "disputed");
  assert.match(story.altDate, /570/);
  assert.ok(story.tAlt > event("fl-glokta-ulrioch").t);
  ordered("fl-made-monster", "fl-glokta-ulrioch", "fl-cardottis-fire", "fl-tough-times");
  assert.deepEqual(event("fl-rikke-carleon").books, ["The Trouble with Peace"]);
});

test("Earthsea overlaps at Kalessin’s flight and keeps rival endings for Ged", () => {
  const { event, ordered } = chronology("earthsea");
  ordered("es-therru", "es-kalessin-roke", "es-gont", "es-tehanu-kalessin", "es-dragonfly", "es-wall-unbuilt");
  assert.equal(event("es-lebannen-crowned").certainty, "disputed");
  assert.match(event("es-gont").locator, /Chapter 4/);
});

test("Dragon Keeper reaches back before Aslevjal and two different pillar journeys lose time", () => {
  const { g, event, ordered } = chronology("elderlings");
  ordered("re-serpent-run", "re-cassarick-hatch", "re-aslevjal-voyage", "re-keepers");
  assert.deepEqual(event("re-paragon-amber").books, ["Ship of Destiny"]);
  assert.equal(g.links.find((l) => l.to === "re-lost-month").kind, "time-jump");
  ordered("re-lost-month", "re-bee-pillar", "re-prince-city", "re-bee-chalced", "re-four");
});

test("the Banished Lands separate the stolen hand, broken seal and final doorway", () => {
  const { g, ordered } = chronology("banished");
  assert.match(g.chronology.basis, /130/);
  assert.match(g.chronology.uncertainty, /one hundred/);
  ordered("bn-prophecy", "bn-drassil-final", "bn-hand", "bn-starstone", "bn-veil-torn", "bn-second-drassil", "bn-door");
});

test("the Annals branch at the Barrowland and Murgen relives one siege", () => {
  const { g, event, ordered } = chronology("black-company");
  assert.equal(g.links.filter((l) => l.from === "bc-barrowland-battle" && l.kind === "divergence").length, 2);
  assert.equal(event("bc-siege").t, event("bc-lady-taglios").t);
  assert.ok(g.links.some((l) => l.kind === "retrograde" && l.from === "bc-murgen-slips" && l.to === "bc-siege"));
  ordered("bc-siege", "bc-murgen-slips", "bc-ice-stasis", "bc-stasis-rescue", "bc-hsien-expedition", "bc-annalist");
});

test("Pax’s birth precedes the rescue and Cassius survives Io but dies before the Garter burns", () => {
  const { event, ordered } = chronology("red-rising");
  ordered("triumph-betrayal", "pax-birth", "attica-rescue-phobos", "pax-intro");
  ordered("io-bleeding-place", "fall-of-heliopolis", "sack-garter-hangar-17b", "garter");
  assert.match(event("sack-garter-hangar-17b").locator, /Chapters 83–84 .*Hangar 17B/);
});
