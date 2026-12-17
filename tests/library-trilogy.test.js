const assert = require("node:assert/strict");
const { describe, test } = require("node:test");
const { plate } = require("../atlas/cartography");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const [map, time, kin, board] = require("./companion")(
  "library-trilogy", "library-trilogy", "library-trilogy-timeline", "library-trilogy-kin", "library-trilogy-witnesses",
);
const index = rows => Object.fromEntries(rows.filter(r => r.id).map(r => [r.id, r]));
const events = index(time.geography.events);
const marks = index(board.geography.spec);
const [room, dig, shop] = map.books;

test("Three framed views keep the western mountains and eastern salt lake at Arthran", () => {
  const { geography, places, land } = map;
  assert.deepEqual(land.coast, []);
  assert.ok(geography.structures.length >= 120);
  assert.equal(Object.keys(places.regions).length, 3);
  for (const [x, y, w, h] of Object.values(places.regions)) {
    const inside = ([a, b]) => x < a && a < x + w && y < b && b < y + h;
    assert.ok(geography.lines.some(({ points }) => points.length === 5 && points.every(inside) &&
      points[0][0] === points[4][0] && points[0][1] === points[4][1] &&
      points[2][0] - points[0][0] > w * .9 && points[2][1] - points[0][1] > h * .9));
  }
  const [rise, crest] = places.settlements.Rise;
  const [left, top, width, height] = places.regions.Arthran;
  assert.ok(land.hills.flat().some(([x, y]) => x === rise && y === crest));
  const lake = geography.structures.filter(s => s.kind === "water");
  assert.equal(lake.length, 1);
  assert.ok(lake[0].points.every(([x]) => x > rise));
  assert.ok(land.ridges.length && land.ridges.flat().every(([x]) => x < rise));
  for (const [x, y] of [...land.ridges, ...land.hills, lake[0].points].flat()) {
    assert.ok(x > left && x < left + width && y > top && y < top + height);
  }
});

test("Evar sees the Mechanism from the wall and Livira learns to go back after the guided crossing", () => {
  const walk = room.routes[0];
  assert.deepEqual(walk.stops, ["Wall", "North door", "Second opening"]);
  assert.match(walk.visits[2].note, /hundred yards/);
  assert.equal(walk.visits[2].links[0].hash, "#library-trilogy-witnesses?item=learn");
  assert.match(board.geography.sources[marks.drop.refs[0]], /goodreads/);
  assert.match(board.geography.sources[marks.learn.refs[0]], /supersummary/);
  assert.ok(events.raven.t < events.quarters.t && events.quarters.t < events.alone.t);
  assert.equal(marks["rooms-learn"].to, "learn");
  assert.equal(marks["learn-return"].to, "return");
});

test("One book changes hands at Arthran ten years before the breach beyond chamber 79", () => {
  const route = dig.routes[0];
  assert.deepEqual(route.stops, ["Rise", "Tunnel mouth", "Chamber 79", "Breach"]);
  assert.equal(route.visits[0].links[0].hash, "#library-trilogy-witnesses?item=handoff");
  assert.equal(route.visits.at(-1).links[0].hash, "#library-trilogy-timeline?event=breach");
  assert.match(events.breach.name, /Ten years/);
  assert.ok(events.lashes.t < events.pages.t && events.pages.t < events.snatch.t && events.snatch.t < events.breach.t);
  assert.equal(events.snatch.narrativeRole, "recap");
  assert.ok(time.geography.links.some(l => l.from === "snatch" && l.to === "lashes" && l.kind === "causal"));
  for (const style of Object.keys(board.styles)) {
    const drawing = plate({ ...board, assets: { font: "" } }, style, { dynamicView: { focusId: "handoff" } });
    const { handoff } = index(drawing.geom.hits);
    assert.match(handoff.note, /bad timing.*fear/);
    assert.ok(handoff.relatedIds.includes("finder") && handoff.relatedIds.includes("holder"));
    assert.ok(!handoff.relatedIds.includes("collection"));
  }
});

test("Anne leaves the counter before seeing the reflection and only Schmidt leaves on the first exit", () => {
  const [anne, schmidt] = shop.routes;
  assert.deepEqual(shop.routes.map(r => r.name), ["Anne", "Schmidt"]);
  assert.deepEqual(anne.stops, ["Counter", "Shop floor"]);
  assert.equal(anne.visits[1].id, "anne/turn");
  assert.equal(anne.visits[1].links[0].hash, "#library-trilogy-witnesses?item=glass");
  assert.deepEqual(schmidt.stops, ["Far side", "Street door", "Street"]);
  assert.equal(marks["glass-yute"].to, "yute");
  const steps = ["noise", "drops", "bell", "glass", "exit", "names", "fall"];
  steps.slice(1).forEach((step, i) => assert.ok(events[steps[i]].t < events[step].t));
  const crossing = time.geography.links.find(link => link.to === "fall");
  assert.equal(crossing.from, "blood");
  assert.deepEqual(crossing.books, [dig.title, shop.title]);
});

test("Possession and care are separate from descent and ownership", () => {
  const { nodes, edges, unions } = kin.geography;
  const byKind = kind => edges.filter(e => e.kind === kind).map(e => [e.from, e.to]);
  assert.deepEqual(unions, []);
  assert.deepEqual(byKind("possession"), [["livira", "assistant"], ["malar", "soldier"]]);
  assert.deepEqual(byKind("foster"), [["assistant", "evar"], ["soldier", "evar"]]);
  assert.deepEqual(byKind("parent"), [
    ["ganar-father", "celcha"], ["ganar-father", "hellet"], ["ruth", "grandfather"], ["repairer", "anne"],
  ]);
  assert.deepEqual(byKind("ancestor"), [["grandfather", "anne"]]);
  assert.match(index(nodes).kerrol.note, /sincerity/);
  assert.match(index(nodes).ruth.epithet, /Owns/);
});

test("All three novels have sourced selections and every companion target resolves", () => {
  for (const w of [map, time, kin, board]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w));
    assert.deepEqual(w.books.map(b => b.title), [
      "The Book That Wouldn’t Burn", "The Book That Broke the World", "The Book That Held Her Heart",
    ]);
    for (const b of w.books) {
      assert.ok(b.limits && b.sources.length);
      for (const r of b.routes) {
        assert.ok(r.note && r.refs.length && r.refs.every(i => b.sources[i]));
        for (const stop of r.visits || []) {
          assert.ok(stop.note && stop.locator && stop.refs.length && stop.refs.every(i => b.sources[i]));
          for (const { hash } of stop.links || []) {
            const [id, key, value] = hash.slice(1).split(/[?=]/);
            assert.equal(id, key === "event" ? time.id : board.id);
            assert.ok((key === "event" ? events : marks)[value].note);
          }
        }
      }
    }
    const { events: beats = [], links = [], nodes = [], vignettes = [], spec = [], sources } = w.geography;
    for (const e of [...beats, ...links, ...nodes, ...vignettes, ...spec.filter(m => m.id)]) {
      assert.ok(e.note && e.locator && e.refs.length && e.refs.every(i => sources[i]));
    }
    for (const e of beats) assert.deepEqual(e.books, [w.books[w.geography.eras.findIndex(r => r.id === e.era)].title]);
  }
});

describe("Missing Pages · Overdue", () => {
  const [pages] = require("./companion")("library-trilogy", "library-trilogy-missing-pages");
  const { checkRoute, loadReader } = require("./reader-route");
  const scene = index(pages.geography.spec);

  test("Lawrence lists Tabula Rasa in all three formats of Missing Pages", () => {
    const { sources, events } = require("../data/plates/series.json")["missing-pages"];
    const formats = events.find(([when]) => when.startsWith("Tabula Rasa"));
    assert.match(formats[2], /ebook, paperback and hardcover/);
    assert.equal(new URL(sources[formats[3] - 1][1]).hostname, "www.marklawrence.buzz");
  });

  test("Only Sarah’s throw is imaginary. Wentworth follows the gesture.", () => {
    const { toss, chase, key, marie, nod } = scene;
    assert.deepEqual([toss.from, toss.to, toss.line], ["sarah", "key", "dashed"]);
    assert.deepEqual([chase.from, chase.to, chase.line ?? "solid"], ["wentworth", "key", "solid"]);
    assert.match(marie.note, /dust/);
    assert.match(key.locator, /Overdue .*187–200/);
    assert.match(key.note, /Wentworth chases.*imaginary/);
    assert.match(nod.note, /seems to nod/);
    assert.match(scene.follow.note, /Yute.*Wentworth following/);
  });

  test("The key opens on the two actions in the Kindle sample", () => {
    checkRoute(loadReader(), pages, "#library-trilogy-missing-pages?item=key", "key");
    assert.deepEqual(pages.books.map(b => b.title), ["Missing Pages"]);
    assert.match(pages.books[0].limits, /ends in Overdue/);
    for (const mark of Object.values(scene)) {
      assert.match(mark.locator, /^Overdue · Kindle sample, locations \d+–\d+$/);
      assert.match(pages.geography.sources[mark.refs[0]], /asin=B0DNZM5TL3$/);
    }
    for (const style of Object.keys(pages.styles)) {
      const drawing = plate({ ...pages, assets: { font: "" } }, style, { dynamicView: { focusId: "key" } });
      const hits = index(drawing.geom.hits);
      assert.deepEqual(Object.keys(hits).sort(), Object.keys(scene).sort());
      assert.deepEqual(hits.key.relatedIds.toSorted(), ["chase", "sarah", "toss", "wentworth"]);
    }
  });
});
