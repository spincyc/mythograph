const assert = require("node:assert/strict");
const { test } = require("node:test");
const { plate } = require("../atlas/cartography");
const { contains } = require("../atlas/render/base");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const [island, timeline, kin, score] = require("./companion")(
  "a-song-for-arbonne", "a-song-for-arbonne", "a-song-for-arbonne-timeline",
  "a-song-for-arbonne-kin", "a-song-for-arbonne-score",
);
const byId = rows => Object.fromEntries(rows.map(row => [row.id, row]));
const events = byId(timeline.geography.events);
const [chapter, allard] = score.geography.sources;

test("Blaise hears the revisions and the flattery. Vanne receives no warning.", () => {
  for (const style of Object.keys(score.styles)) {
    const hits = byId(plate({ ...score, assets: { font: "" } }, style).geom.hits);
    for (const id of ["sky", "fall", "foam", "title"]) assert.ok(hits.blaise.relatedIds.includes(id));
    assert.ok(hits.poet.relatedIds.includes("title"));
    assert.ok(!hits.poet.relatedIds.includes("speech"));
    assert.deepEqual(hits.vanne.relatedIds, []);
    assert.ok(hits.corfe.relatedIds.includes("silence"));
    assert.match(hits.silence.note, /no sound/);
    assert.equal(score.geography.sources[hits.prayer.refs[0]], chapter);
    assert.match(hits.prayer.locator, /¶40/);
    assert.equal(score.geography.sources[hits.coda.refs[0]], allard);
    assert.match(allard, /legislatorsarbonne/);
  }
});

test("The two paths break at the change of viewpoint, and the rope tree opens the silent whistle", () => {
  const [reading, vanne] = island.books[0].routes;
  assert.deepEqual(reading.stops.slice(-4), ["Toward the wood", "Plateau", "Rope tree", "Forest"]);
  assert.equal(vanne.stops.at(-1), "Rocks");
  const gap = island.passages.find(p => p.from === "Toward the wood");
  assert.match(gap.break, /¶31–34/);
  assert.equal(gap.to, "Plateau");
  assert.equal(gap.via, undefined);
  const knot = byId(reading.visits)["watch/knot"];
  assert.equal(knot.links[0].hash, "#a-song-for-arbonne-score?item=silence");
  for (const r of [reading, vanne]) for (const v of r.visits) {
    assert.equal(island.books[0].sources[v.refs[0]], chapter);
    for (const link of v.links) {
      const m = score.geography.spec.find(m => link.hash === "#" + score.id + "?item=" + m.id);
      assert.ok(m?.note && m.locator);
      assert.deepEqual(m.books, [island.books[0].title]);
    }
  }
});

test("Vanne descends the plateau rim to the rocks, with relief confined to the watch", () => {
  const { coast, hills, rivers, ridges } = island.land;
  const { settlements, regions } = island.places;
  const [divide] = island.geography.panels.x;
  assert.equal(divide, regions["Luth’s watch"][0]);
  assert.equal(divide, regions["The garden"][2]);
  const garden = island.geography.structures.filter(s => s.points.every(([x]) => x <= divide));
  assert.ok(garden.length >= 120);
  assert.ok(coast[0].every(([x]) => x <= divide));
  assert.ok(coast[1].every(([x]) => x >= divide));
  assert.ok(hills.flat().every(([x, y]) => x > divide && contains(coast[1], x, y)));
  const [x, y] = settlements.Rocks;
  assert.ok(hills.some(line => line.every(([u]) => u < settlements["Rope tree"][0])));
  assert.ok(hills.some(line => line.every(([u]) => u > x)));
  assert.ok(coast[1].some(([u, v]) => u === x && v === y));
  assert.ok(hills.flat().some(([u, v]) => u === x && v > settlements["Rope tree"][1] && v < y));
  assert.deepEqual(rivers, []);
  assert.deepEqual(ridges, []); // The high crags are a memory of Castle Baude.
});

test("Luth remembers the murmur during his watch and tries to whistle before the blade stops his scream", () => {
  assert.ok(events.prayer.t < events.night.t && events.night.order < events.prayer.order);
  assert.equal(events.prayer.narrativeRole, "flashback");
  assert.ok(events.baude.t < events.prayer.t);
  assert.ok(events.descent.t < events.whistle.t && events.whistle.t < events.blade.t);
  for (const row of [...timeline.geography.events, ...timeline.geography.links]) {
    assert.deepEqual(row.books, [timeline.books[0].title]);
    assert.match(row.locator, /Chapter 1 · ¶/);
    assert.equal(timeline.geography.sources[row.refs[0]], chapter);
  }
});

test("Webb distinguishes named fathers from sponsors and Rosala’s husband", () => {
  const { edges, unions, nodes, sources } = kin.geography;
  const ties = kind => edges.filter(e => e.kind === kind).map(e => [e.from, e.to]);
  assert.deepEqual(ties("secret-parent"), [["bertran", "first"], ["blaise", "second"]]);
  assert.deepEqual(ties("parent"), [["aelis", "first"], ["rosala", "second"]]);
  assert.deepEqual(ties("bond").filter(([, to]) => to === "second"), [["bertran", "second"], ["signe", "second"]]);
  assert.deepEqual(unions[0].partners, ["rosala", "ranald"]);
  assert.ok(!unions[0].children?.length);
  for (const id of ["first", "second"]) {
    const son = byId(nodes)[id];
    assert.match(sources[son.refs[0]], /webbarbonne/);
    assert.match(son.locator, /Janeen Webb/);
  }
});

test("All four Arbonne views fit their illustration budgets", () => {
  for (const w of [island, timeline, kin, score])
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w), w.id);
});
