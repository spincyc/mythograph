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
    assert.ok(hits.clutch.relatedIds.includes("prayer"));
    assert.ok(hits.clutch.relatedIds.includes("outcry"));
    assert.ok(hits.outcry.relatedIds.includes("hail"));
    assert.ok(!hits.prayer.relatedIds.includes("hail"));
    assert.ok(hits.coda.relatedIds.includes("arrow"));
    assert.ok(hits.soft.relatedIds.includes("oath"));
    assert.ok(hits.arrow.relatedIds.includes("soft"));
    assert.ok(hits.lullaby.relatedIds.includes("call"));
    assert.ok(hits.music.relatedIds.includes("lullaby"));
    assert.ok(hits.anthem.relatedIds.includes("music"));
    assert.match(score.geography.sources[hits.anthem.refs[0]], /closing vidan/);
    assert.ok(!hits.music.relatedIds.includes("coda"));
    const sequence = score.geography.spec.filter(m => m.mark === "link" && ["clutch", "outcry", "hail"].includes(m.to));
    assert.equal(sequence.length, 3);
    assert.ok(sequence.every(m => m.arrow === "none" && m.tint === "gold"));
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

test("Vanne descends the plateau rim to the rocks. All other relief belongs to the mainland", () => {
  const { coast, hills, rivers, ridges } = island.land;
  const { settlements, regions } = island.places;
  const [mainland, divide] = island.geography.panels.x;
  assert.equal(divide, regions["Luth’s watch"][0]);
  assert.equal(mainland, regions["The garden"][0]);
  assert.equal(divide, mainland + regions["The garden"][2]);
  const garden = island.geography.structures.filter(s => s.points.every(([x, y]) => x >= mainland && x <= divide && y < regions["The garden"][3]));
  assert.ok(garden.length >= 120);
  assert.ok(coast[0].every(([x]) => x >= mainland && x <= divide));
  assert.ok(coast[2].every(([x]) => x <= mainland));
  assert.ok(coast.every(p => new Set(p.map(pt => pt.join())).size > 4));
  assert.ok(coast[1].every(([x]) => x >= divide));
  const rim = hills.filter(line => line.every(([x]) => x > divide));
  const upland = hills.filter(line => line.every(([x]) => x < mainland));
  assert.equal(rim.length, 3);
  assert.equal(rim.length + upland.length, hills.length);
  assert.ok(rim.flat().every(([x, y]) => contains(coast[1], x, y)));
  assert.ok(upland.flat().every(([x, y]) => contains(coast[2], x, y)));
  const [x, y] = settlements.Rocks;
  assert.ok(rim.some(line => line.every(([u]) => u < settlements["Rope tree"][0])));
  assert.ok(rim.some(line => line.every(([u]) => u > x)));
  assert.ok(coast[1].some(([u, v]) => u === x && v === y));
  assert.ok(rim.flat().some(([u, v]) => u === x && v > settlements["Rope tree"][1] && v < y));
  // No river or mountain chain on Rian’s Island. The crags are a memory of Baude.
  assert.ok(rivers.length && ridges.length);
  for (const lines of [rivers, ridges]) assert.ok(lines.flat().every(([u]) => u < mainland));
  const [lake] = island.land.lakes;
  assert.ok(!contains(lake, ...settlements.Battle.slice(0, 2)));
  assert.ok(lake.every(([u, v]) => u < divide && u > mainland && v > regions["The garden"][3]));
});

test("Luth remembers the murmur during his watch and tries to whistle before the blade stops his scream", () => {
  assert.ok(events.prayer.t < events.night.t && events.night.order < events.prayer.order);
  assert.equal(events.prayer.narrativeRole, "flashback");
  assert.ok(events.baude.t < events.prayer.t);
  assert.ok(events.descent.t < events.whistle.t && events.whistle.t < events.blade.t);
  const g = timeline.geography;
  const watch = new Set(timeline.books[0].routes[0].stops);
  assert.equal(watch.size, 15);
  assert.equal(events.prayer.t, events.thanks.t);
  assert.ok(events.thanks.order < events.night.order);
  assert.ok(events.ride.order < events.promise.order && events.ride.t > events.promise.t);
  assert.ok(events.forest.t < events.price.t && events.price.t < events.owl.t);
  assert.ok(events.cadar.t < events.kneel.t && events.kneel.t < events.battle.t);
  assert.ok(events.battle.t < events.arrow.t && events.arrow.t < events.road.t);
  assert.equal(events.road.id, g.events.filter(row => row.narrativeRole !== "appendix").at(-1).id);
  assert.deepEqual(g.events.slice(-3).map(row => row.id), ["road", "lament", "elegy"]);
  assert.deepEqual(g.tracks.map(track => track.id), ["heirs", "song", "watch", "north", "singers", "blaise"]);
  assert.ok(g.links.some(link => link.from === "prayer" && link.to === "thanks"));
  for (const row of [...g.events, ...g.links]) {
    assert.deepEqual(row.books, [timeline.books[0].title]);
    assert.ok(row.refs.length && row.refs.every(i => g.sources[i]));
    assert.ok(row.locator && row.note);
    if (watch.has(row.name) || ["alone", "eight", "prayer"].includes(row.from)) {
      assert.match(row.locator, /Chapter 1 · ¶/);
      assert.equal(g.sources[row.refs[0]], chapter);
    } else if (row.locator.startsWith("Prologue")) {
      assert.ok(row.refs.some(i => g.sources[i].includes("everand.com")));
    }
  }
});

test("The last chapters replay the birth and the kill before the closing life of Lisseut", () => {
  const { events: ordered, sources } = timeline.geography;
  assert.equal(ordered[0].id, "anselme");
  assert.equal(events.shot.t, events.arrow.t);
  assert.ok(events.arrow.order < events.shot.order && events.shot.order < events.road.order);
  assert.ok(events.practice.t < events.help.t && events.help.t < events.hide.t && events.hide.t < events.battle.t);
  for (const id of ["practice", "help", "hide", "shot", "trap", "son", "second-birth", "crossing"])
    assert.equal(events[id].narrativeRole, "flashback");
  assert.ok(events["second-birth"].t < events.release.t && events["second-birth"].order > events.release.order);
  assert.ok(events.cadar.order < events.standard.order && events.renamed.order > events.dart.order);
  assert.equal(events.renamed.t, events.battle.t);
  assert.ok(events.council.order < events.trap.order && events.council.t > events.trap.t);
  assert.ok(events.defer.order < events.own.order && events.own.order < events.lament.order);
  for (const id of ["lament", "elegy"]) {
    assert.equal(events[id].narrativeRole, "appendix");
    assert.match(sources[events[id].refs[0]], /vidan/);
  }
});

test("Webb distinguishes named fathers from sponsors and Rosala’s husband", () => {
  const { edges, unions, nodes, sources } = kin.geography;
  const ties = kind => edges.filter(e => e.kind === kind).map(e => [e.from, e.to]);
  assert.deepEqual(ties("liaison"), [["ariane", "blaise"]]);
  assert.deepEqual(ties("secret-parent"), [["bertran", "first"], ["bertran", "rinette"], ["blaise", "second"]]);
  assert.deepEqual(ties("parent"), [
    ["bernart", "bertran"], ["duke-cadar", "rosala"], ["duke-cadar", "fulk"],
    ["aelis", "first"], ["aelis", "rinette"], ["rosala", "second"],
    ["galbert", "ranald"], ["galbert", "blaise"],
  ]);
  assert.deepEqual(ties("bond").filter(([, to]) => to === "second"), [["bertran", "second"], ["signe", "second"]]);
  assert.deepEqual(unions[0].partners, ["rosala", "ranald"]);
  assert.ok(!unions[0].children?.length);
  const marriage = id => unions.find(u => u.kind === "marriage" && u.partners.includes(id));
  assert.deepEqual(marriage("guibor").children, ["beatritz", "aelis"]);
  assert.deepEqual(marriage("aelis").partners, ["urte", "aelis"]);
  assert.ok(!marriage("aelis").children?.length);
  assert.deepEqual(marriage("rinette").partners, ["rinette", "blaise"]);
  assert.match(marriage("rinette").label, /pledged/);
  assert.deepEqual(byId(nodes).second.aliases, ["Cadar"]);
  assert.equal(byId(nodes)["duke-cadar"].house, "savaric");
  assert.equal(byId(nodes).fulk.house, "savaric");
  assert.ok(edges.some(e => e.kind === "kin" && e.from === "first" && e.to === "rinette"));
  assert.ok(!unions.some(u => u.partners.includes("rosala") && u.partners.includes("bertran")));
  assert.match(byId(nodes).first.note, /Urté says/);
  assert.match(byId(nodes).second.note, /if Rosala agreed/);
  const inheritance = kin.books[0].routes.find(r => r.name === "Cadar’s three houses");
  assert.equal(inheritance.stops[0], "Cadar de Savaric");
  assert.deepEqual(inheritance.stops.slice(-3), ["Bertran", "Rosala’s son", "Rinette"]);
  assert.match(inheritance.visits.find(v => v.place === "Blaise").note, /Savaric.*Garsenc/);
  for (const id of ["first", "second"]) {
    const son = byId(nodes)[id];
    assert.match(sources[son.refs[0]], /webbarbonne/);
    assert.match(son.locator, /Janeen Webb/);
  }
});

test("The high road crosses the pass. Panel and time changes keep the patrol and landing routes distinct", () => {
  const byName = new Map(island.books[0].routes.map(r => [r.name, r]));
  assert.deepEqual(byName.get("The road of the Ancients").stops,
    ["Tavernel", "Barbentain", "Lussan", "Mountain pass", "Gorhaut"]);
  assert.equal(byName.get("Aelis and her escort").stops.at(-1), "The cottage");
  assert.equal(byName.get("Luth the archer").stops.at(-1), "Battle");
  assert.deepEqual(byName.get("The landing").stops,
    ["Lamp", "Sailboat", "Rocks", "Rope tree", "Plateau", "Rough track"]);
  assert.deepEqual(byName.get("Blaise looks for Luth").stops,
    ["Plateau", "Forest", "Rope tree", "Rocks"]);
  assert.deepEqual(byName.get("Rinette’s two homes").stops,
    ["Miraval", "Vineyards", "Signal hut", "Rian’s isle", "Talair"]);
  assert.deepEqual(byName.get("Following Bertran").stops,
    ["Battle", "Elm avenue", "The arch", "The cottage"]);
  const [lake] = island.land.lakes;
  for (const place of ["Signal hut", "Talair"])
    assert.ok(!contains(lake, ...island.places.settlements[place].slice(0, 2)));
  assert.ok(contains(lake, ...island.places.settlements["Rian’s isle"].slice(0, 2)));
  for (const pair of [["Lamp", "Sailboat"], ["Swimmers", "Rough track"], ["Forest", "Battle"], ["The coast", "Island retreat"], ["Rian’s isle", "Talair"]]) {
    const p = island.passages.find(p => p.from === pair[0] && p.to === pair[1]);
    assert.ok(p.break && p.directed && !p.via);
  }
  for (const w of [island, kin]) for (const r of w.books[0].routes) {
    assert.deepEqual(r.visits.map(v => v.place), r.stops);
    for (const v of r.visits) assert.ok(v.locator && v.refs.length && v.refs.every(i => w.books[0].sources[i]));
  }
});

test("All four Arbonne views fit their illustration budgets", () => {
  for (const w of [island, timeline, kin, score])
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w), w.id);
});
