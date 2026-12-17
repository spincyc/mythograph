const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const { normalizeSpec } = require("../atlas/render/diagram-09-itinerary");
const [names, time, land, journey] = require("./companion")("reamde-and-fall",
  "reamde-and-fall", "reamde-and-fall-timeline", "reamde-and-fall-land", "reamde-and-fall-itinerary");
const index = records => Object.fromEntries(records.filter(r => r.id).map(r => [r.id, r]));
const marks = index(names.geography.spec);
const events = index(time.geography.events);

test("Reamde · one adopted niece and a possible delay in the news", () => {
  assert.deepEqual([marks["adopt-first"].to, marks["adopt-second"].to], ["zula", "zula"]);
  assert.deepEqual([marks.first.title, marks.second.title], ["Patricia and Bob", "John and Alice"]);
  assert.ok(events.correction.t < events.first.t && events.second.t < events.peter.t);
  assert.deepEqual([marks.delay.from, marks.delay.to], ["sighting", "note"]);
  assert.ok(events.seen.t < events.news.t && events.news.t < events.flight.t);
  assert.equal(events.news.date, "Days later");
  assert.match(events.news.note, /remains unknown/);
  for (const id of ["seen", "news", "flight"]) assert.equal(events[id].certainty, "inferred");
  assert.ok(events.avatar.refs.some(i => time.geography.sources[i].includes("eprints.gla.ac.uk")));
  assert.equal(events.gold.track, "digital");
  assert.ok(time.geography.links.some(l => l.from === "seen" && l.to === "news" && l.kind === "time-jump"));
  checkRoute(loadReader(), names, "#reamde-and-fall?item=delay", "delay");
});

test("Fall · Daisy speaks before the flash that separates player from avatar", () => {
  assert.equal(marks.avatar.title, marks.maker.title);
  assert.match(marks.avatar.locator, /chalk portrait/);
  assert.match(marks.maker.locator, /p\. 491/);
  assert.equal(marks.memory.line, "dotted");
  assert.ok(events.run.t < events.daisy.t && events.daisy.t < events.el.t && events.el.t < events.light.t);
  assert.equal(events.daisy.date, "p. 486");
  assert.equal(events.light.date, "p. 491");
  assert.match(time.geography.sources[events.light.refs[0]], /#page=209$/);
  const reader = loadReader();
  checkRoute(reader, names, "#reamde-and-fall?item=maker", "maker");
  checkRoute(reader, time, "#reamde-and-fall-timeline?event=light", "light");
});

test("Forthrasts · the note carries no location and the ferry sightings bracket Sophia’s stay", () => {
  const g = journey.geography;
  const { samples, panels } = normalizeSpec(g.spec, g, journey);
  assert.deepEqual(panels.map(p => p.unit), ["step", "step", "hour"]);
  const { earlier, heard, outward, stay, inward } = index(samples);
  assert.equal(earlier.place, "Place unknown");
  assert.equal(heard.kind, "report");
  assert.equal(heard.evidence, "inferred");
  assert.deepEqual(samples.filter(s => s.dwellLen > 0).map(s => [s.id, s.dwellLen, s.travelerId]), [["stay", 48, "sophia"]]);
  assert.deepEqual([outward.kind, inward.kind], ["sighting", "sighting"]);
  assert.deepEqual([outward.position, inward.position], [stay.position, stay.end]);
  checkRoute(loadReader(), journey, "#reamde-and-fall-itinerary?item=stay", "stay");
});

test("Forthrasts · Sokolov follows Olivia, Richard never flies, no invented ferry crossing", () => {
  const reader = loadReader();
  const [captives, pursuit, parents] = land.books.flatMap(b => b.routes);
  assert.deepEqual(captives.stops, ["Seattle", "Xiamen"]);
  assert.equal(pursuit.name, "Sokolov");
  assert.deepEqual(pursuit.stops, ["Xiamen", "Gulangyu", "Kinmen"]);
  assert.equal(parents.name, "Zula and Csongor");
  assert.deepEqual(parents.stops, ["Seattle", "Port Townsend", "Seattle"]);
  assert.ok(land.passages.every(p => p.directed && p.break && !p.via && !p.mode));
  assert.equal(land.passages.length, 5);
  const S = land.places.settlements;
  assert.ok(S.Gulangyu[0] < S.Xiamen[0] && S.Xiamen[0] < S.Kinmen[0]);
  assert.ok(S["Port Townsend"][1] < S.Seattle[1]);
  for (const v of [captives, pursuit, parents].flatMap(route => route.visits)) {
    assert.ok(v.locator && v.refs.length && v.note);
    for (const { hash } of v.links) {
      const { params } = reader.parseHashRoute(hash);
      checkRoute(reader, journey, hash, params.item);
    }
  }
});

test("Across the water · two separate landscapes and the Snohomish confluence", () => {
  const { coast, hills, ridges, rivers, lakes } = land.land;
  const inPanel = left => line => line.every(([x, y]) => left <= x && x <= left + 648 && 204 <= y && y <= 747);
  for (const left of [26, 726]) {
    assert.ok(coast.some(inPanel(left)));
    assert.ok(ridges.some(inPanel(left)));
    assert.ok(hills.some(inPanel(left)));
  }
  for (const line of [...coast, ...hills, ...ridges]) assert.ok(inPanel(26)(line) || inPanel(726)(line));
  assert.ok(lakes.length && [...rivers, ...lakes].every(inPanel(726)));
  const [skykomish, snoqualmie, snohomish] = rivers;
  assert.deepEqual(skykomish.at(-1), snohomish[0]);
  assert.deepEqual(snoqualmie.at(-1), snohomish[0]);
  const [mouthX, mouthY] = snohomish.at(-1);
  assert.ok(mouthX < snohomish[0][0] && mouthY < snohomish[0][1]);
});

test("Reamde and Fall · citations, volume filters and plate budgets", () => {
  for (const view of [names, time, land, journey]) {
    assert.deepEqual(view.books.map(b => b.title), ["Reamde", "Fall; or, Dodge in Hell"]);
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view), view.id);
    const g = view.geography;
    const claims = Array.isArray(g.spec) ? g.spec.filter(m => m.id) :
      [...g.events || [], ...g.links || [], ...g.spec?.samples || [], ...g.spec?.legs || []];
    for (const c of claims) {
      assert.ok(c.locator && c.refs.length && c.note);
      assert.equal(c.books.length, 1);
      for (const ref of c.refs) assert.match(g.sources[ref], /^https:\/\//);
    }
  }
});
