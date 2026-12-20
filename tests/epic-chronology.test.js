const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { weakLinks } = require("../tools/citation-domains");

const isSupportedSource = (s) =>
  typeof s === "string" &&
  (/^https:\/\//.test(s) ||
    (weakLinks(s).length === 0 && /\S.*[,·]\s*\S/u.test(s) && !/^\s*[a-z][a-z\d+.-]*:/i.test(s)));

const ids = ["middle-earth", "wheel-of-time", "asoiaf", "malazan"].map((id) => id + "-timeline");
const { worlds } = compile({ ids });
const scene = (id) => worlds.flatMap((w) => w.geography.events).find((e) => e.id === id);

test("each volume follows multiple cited scenes and every assigned title exists", () => {
  for (const { geography: g, books } of worlds) {
    const titles = new Set(books.map((book) => book.title));
    for (const record of [...g.events, ...g.links, ...g.spans, ...(g.sessions || [])]) {
      for (const title of record.books || []) assert.ok(titles.has(title), title);
    }
    for (const e of g.events) {
      assert.ok(e.locator && e.refs.length, e.id);
      for (const ref of e.refs) assert.ok(isSupportedSource(g.sources[ref]), e.id);
    }
    for (const { title, routes } of books) {
      const scenes = g.events.filter((e) => e.books?.includes(title)).sort((a, b) => a.t - b.t);
      assert.ok(scenes.length >= 2, title);
      assert.deepEqual(routes[0].stops, scenes.map((e) => e.name), title);
    }
  }
});

test("the return to Frodo at the start of Book VI precedes the Pelennor", () => {
  assert.deepEqual(scene("me-cirith-ungol").books, ["The Two Towers"]);
  assert.deepEqual(scene("me-rescue").books, ["The Return of the King"]);
  assert.ok(scene("me-cirith-ungol").t < scene("me-rescue").t);
  assert.ok(scene("me-rescue").t < scene("me-pelennor").t);
  assert.equal(scene("me-gate").t, scene("me-mount-doom").t);
  assert.ok(scene("me-new-reckoning").t < scene("me-grey-havens").t);
});

test("the Wheel separates a time jump, a reversal and simultaneous viewpoints", () => {
  const { links } = worlds.find((w) => w.id === "wheel-of-time-timeline").geography;
  const arc = (from, to) => links.find((l) => l.from === from && l.to === to);
  assert.equal(arc("wot-stone", "wot-portal-jump").kind, "time-jump");
  assert.match(scene("wot-portal-jump").note, /four months/);
  assert.ok(scene("wot-stone").t < scene("wot-renna").t && scene("wot-renna").t < scene("wot-portal-jump").t);
  assert.equal(arc("wot-balefire", "wot-lightning").kind, "retrograde");
  assert.equal(scene("wot-cleansing").t, scene("wot-beacon").t);
  assert.equal(scene("wot-veins-gold").t, scene("wot-wolf").t);
  assert.equal(arc("wot-future", "wot-merrilor").certainty, "inferred");
  assert.match(scene("wot-clock").note, /two hours/);
});

test("Sam and Jon report a single meeting and Bran’s access to the past remains uncertain", () => {
  const shared = scene("asoiaf-sam-jon-mirror");
  assert.deepEqual(shared.books, ["A Feast for Crows", "A Dance with Dragons"]);
  assert.match(shared.locator, /Samwell I.*Jon II/);
  assert.equal(scene("asoiaf-roots").certainty, "inferred");
  assert.match(scene("asoiaf-roots").note, /whether Bran can change/);
  assert.match(scene("asoiaf-kevan").date, /300 AC/);
});

test("the necromancers reach Quaint after Capustan and Witness keeps its relative date", () => {
  const path = ["blood-follows", "lees-laughter", "wurms-blearmouth", "capustan", "healthy-dead", "crackd-pot"];
  const times = path.map((id) => scene("mal-" + id).t);
  for (let i = 1; i < times.length; i++) assert.ok(times[i] > times[i - 1], path[i]);
  assert.ok(scene("mal-crippled-god").t < scene("mal-release").t);
  assert.match(scene("mal-ruins").date, /\+17 yrs|17 years after/i);
  assert.equal(scene("mal-witness-3").date, scene("mal-ruins").date);
  assert.match(scene("mal-witness-3").locator, /Legacies of Betrayal/);
});
