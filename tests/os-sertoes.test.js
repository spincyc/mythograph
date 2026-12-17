const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const [street, days, road] = require("./companion")("os-sertoes", "os-sertoes", "os-sertoes-timeline", "os-sertoes-itinerary");

test("On Rua do Monte Alegre the party turns east before the church", () => {
  const reader = loadReader();
  const hash = "#os-sertoes?visit=walk%2Fturn";
  const { worldId, params } = reader.parseHashRoute(hash);
  assert.equal(worldId, street.id);
  const { route, index } = reader.findVisit(street, params.visit);
  assert.equal(route.stops[index], "The last barricade");
  assert.match(route.visits[index].note, /which of the two/);
  assert.deepEqual(route.stops.slice(index + 1), ["Joined roofs"]);
  assert.equal(street.geography.allEstimated, true);
  const [before, turn, after] = route.stops.slice(index-1).map(name => street.places.settlements[name]);
  assert.equal(before[0], turn[0]);
  assert.ok(before[1] < turn[1] && after[0] > turn[0]);
  assert.equal(turn[1], after[1]);
  assert.ok(street.places.titles["Church fragment"][1] > turn[1]);
  assert.ok(!route.stops.some(place => /church|square/i.test(place)));
});

test("The published count follows the fall, then the account returns to dawn", () => {
  const { events, links } = days.geography;
  const event = id => events.find(e => e.id === id);
  checkRoute(loadReader(), days, "#os-sertoes-timeline?event=count", "count");
  assert.match(event("fall").date, /Day 5/);
  assert.match(event("destruction").date, /Day 6/);
  assert.ok(event("turn").t < event("silence").t);
  assert.ok(event("dawn").t < event("count").t);
  assert.ok(event("dawn").readingOrder > event("count").readingOrder);
  assert.ok(links.some(l => l.from === "count" && l.to === "dawn" && l.kind === "retrograde"));
  assert.match(event("count").note, /5,200 houses.*Casas Mendoza cites Nogueira.*2,000.*Neither/);
  assert.equal(event("count").refs.length, 2);
  for (const mark of [...events, ...links]) {
    assert.deepEqual(mark.books, ["Os Sertões"]);
    assert.ok(mark.locator && mark.refs.length);
  }
});

test("The mission reaches the square and the September party sees it from the halt", () => {
  checkRoute(loadReader(), road, "#os-sertoes-itinerary?item=fragment", "fragment");
  const { samples, legs } = road.geography.spec;
  const sample = id => samples.find(s => s.id === id);
  assert.deepEqual(samples.filter(s => s.place === "Church square").map(s => s.kind), ["arrival", "sighting"]);
  assert.equal(sample("barrier").position, sample("fragment").position);
  assert.ok(sample("promise").position > sample("farm").position);
  assert.ok(sample("promise").position < sample("arrival").position);
  assert.deepEqual(samples.filter(s => s.kind === "dwell").map(s => [s.place, s.end - s.position, s.unit]),
    [["Monte Santo", 1, "night"]]);
  assert.match(sample("jua").note, /Only the more fortunate/);
  for (const leg of legs) {
    assert.equal(sample(leg.from).travelerId, sample(leg.to).travelerId);
    assert.ok(leg.locator && leg.refs.length);
  }
});

test("The campaigns have different limits and the June advances converge on Favela", () => {
  const route = id => street.books[0].routes.find(r => r.visits[0].id.startsWith(id + "/"));
  assert.equal(route("pires").stops.at(-1), "Uauá");
  assert.equal(route("febronio").stops.at(-1), "Tabuleirinhos");
  assert.equal(route("pursuit").stops.at(-1), "Monte Santo");
  assert.equal(route("cesar").stops.at(-1), "Canudos");
  assert.ok(route("oscar").stops.includes("Juá"));
  assert.ok(route("savaget").stops.includes("Cocorobó"));
  for (const id of ["oscar", "savaget"]) assert.equal(route(id).stops.at(-1), "Favela");
  assert.ok(street.passages.some(p => p.from === "Massete" && p.to === "Canudos" && p.break && !p.via));
  for (const route of street.books[0].routes) {
    for (const v of route.visits) assert.ok(v.locator && v.refs.length, v.id);
  }
});

test("The second column and the story of the gun raid both turn the clock back", () => {
  const { events, links } = days.geography;
  const event = id => events.find(e => e.id === id);
  for (const [earlier, later] of [["scouts", "trapped"], ["matadeira", "july"]]) {
    assert.ok(event(earlier).t < event(later).t);
    assert.ok(event(earlier).readingOrder > event(later).readingOrder);
  }
  assert.ok(links.some(l => l.from === "message" && l.to === "join" && l.kind === "convergence"));
  assert.ok(links.some(l => l.from === "claims" && l.to === "matadeira" && l.kind === "retrograde"));
  assert.ok(event("nation").readingOrder > event("skull").readingOrder);
});

test("The long return and the Fourth Infantry approach the square separately", () => {
  const { samples, legs } = road.geography.spec;
  const sequence = id => samples.filter(s => s.travelerId === id).map(s => s.id);
  assert.ok(!legs.some(l => l.from === "fragment"));
  assert.deepEqual(sequence("detour"), ["corridor", "yards", "fork", "forge", "ditch", "old", "cross", "height"]);
  assert.deepEqual(sequence("fourth"), ["signal", "bank", "entrance", "blocks"]);
  assert.match(samples.find(s => s.id === "old").locator, /Últimos Dias IV/);
  assert.match(samples.find(s => s.id === "entrance").locator, /Últimos Dias V/);
});

test("All three Os Sertões plates fit their publication limits", () => {
  for (const world of [street, days, road]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(world)) < plateLimit(world), world.id);
  }
});
