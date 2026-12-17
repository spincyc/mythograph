const assert = require("node:assert/strict");
const { test } = require("node:test");
const { plate } = require("../atlas/cartography");
const { plateLimit, renderThumbSVG } = require("../tools/build");

const group = "echoes-of-the-fall";
const [land, timeline, kin, steps] = require("./companion")(
  group, group, group + "-timeline", group + "-kin", group + "-steps",
);
const byId = rows => Object.fromEntries(rows.filter(r => r.id).map(r => [r.id, r]));
const events = byId(timeline.geography.events);
const marks = byId(steps.geography.spec);
const titles = ["The Tiger and the Wolf", "The Bear and the Serpent"];
const [chase] = land.books[0].routes;
function expectSource(title, url, opening, locator) {
  assert.ok(url);
  if (!locator.includes(" · PT")) return assert.equal(url, opening);
  const preview = new URL(url);
  assert.equal(preview.hostname, "books.google.com");
  const ids = ["atoUCwAAQBAJ", "ubvBDAAAQBAJ", "llQ7DwAAQBAJ"];
  assert.equal(preview.searchParams.get("id"), ids[[...titles, "The Hyena and the Hawk"].indexOf(title)]);
  assert.ok(preview.searchParams.get("vq"));
  assert.match(preview.searchParams.get("pg"), /^PT[0-9]+$/);
  assert.match(locator, / · (Chapter [0-9]+|Recap) · PT[0-9]+ · /);
}
const [raid, envoy] = land.books[1].routes;

test("Both wounds survive a Step and Akrit imposes Running Deer as a title", () => {
  const links = timeline.geography.links.map(e => [e.from, e.to]);
  assert.deepEqual(links.slice(0, 3), [["gash", "man"], ["tines", "boy"], ["attempt", "decree"]]);
  const order = ["gash", "tines", "boy", "man", "address", "attempt", "decree"];
  for (let i = 1; i < order.length; i++) assert.ok(events[order[i - 1]].t < events[order[i]].t);
  assert.equal(marks["wolf-boy"].name, "The side");
  assert.equal(marks["stag-man"].name, "The leg");
  assert.equal(marks.tribute.title, "Running Deer");
  assert.match(marks.tribute.note, /Akrit Stone River cuts him off/);
  assert.match(marks.name.note, /unknown/);
  const glade = chase.visits.find(v => v.id === "hunt/glade");
  assert.equal(glade.links[0].hash, "#echoes-of-the-fall-steps?item=tribute");
  for (const style of Object.keys(steps.styles)) {
    const hits = focusId => byId(plate({ ...steps, assets: { font: "" } }, style, { dynamicView: { focusId } }).geom.hits);
    assert.ok(hits("tribute").tribute.relatedIds.includes("name"));
    assert.ok(hits("guest").guest.relatedIds.includes("horse"));
    assert.ok(!hits("hunt").hunt.relatedIds.includes("horse"));
  }
});

test("Horse boats follow the river in memory and the water stays out of the raid", () => {
  const { geography, places, passages } = land;
  assert.deepEqual(land.land.coast, []);
  assert.ok(geography.structures.length >= 120);
  assert.equal(land.land.rivers.length, 1);
  const [river] = land.land.rivers;
  const [left, top, width, height] = places.regions["The river in memory"];
  const inFrame = ([x, y]) => x > left && x < left + width && y > top && y < top + height;
  assert.ok(river.every(inFrame));
  const course = passages.find(p => p.from === "Crown of the World" && p.to === "Where the Fords Meet");
  const at = name => places.settlements[name].slice(0, 2);
  const leg = [at(course.from), ...course.via, at(course.to)];
  const start = river.findIndex(([x, y]) => x === leg[0][0] && y === leg[0][1]);
  assert.deepEqual(river.slice(start, start + leg.length), leg);
  const channel = geography.structures.filter(s => s.kind === "water");
  assert.equal(channel.length, 1);
  assert.ok(channel[0].points.every(inFrame));
});

test("Only Asmander goes beyond the fords and Dog offers two different things", () => {
  assert.deepEqual(envoy.stops, ["Where the Fords Meet", "Farther south"]);
  assert.deepEqual(raid.stops, ["Plains", "Crown of the World", "Where the Fords Meet", "Plains Dogs",
    "Shaded face", "Lookout", "Lion fire"]);
  const cuts = land.passages.filter(p => p.break);
  assert.deepEqual(cuts.map(p => p.to), ["Winter Runners’ mound", "Crown of the World", "Plains Dogs",
    "Herder’s hut", "Winter Runners’ mound", "Stone Place", "Wolf camp", "Hill of stones", "Shining Halls", "Hill of stones",
    "Bear council", "Seal beach", "Tsokawan", "Jetties", "Bluegreen Reach", "Loose horses"]);
  assert.ok(cuts.every(p => p.directed && !p.via && !p.mode));
  assert.equal(events.fords.narrativeRole, "flashback");
  assert.equal(events.prince.narrativeRole, "flashback");
  const order = ["grass", "fords", "prince", "reply", "human", "beast", "allies", "climb", "again", "rope", "welcome", "return"];
  for (let i = 1; i < order.length; i++) assert.ok(events[order[i - 1]].readingOrder < events[order[i]].readingOrder);
  assert.match(timeline.geography.chronology.uncertainty, /no elapsed time/);
  assert.ok(timeline.geography.links.some(link => link.from === "fords" && link.to === "return"));
  assert.equal(marks["hunt-yes"].to, "yes");
  assert.equal(marks["guest-horse"].to, "horse");
  assert.equal(raid.visits.at(-1).links[0].hash, "#echoes-of-the-fall-steps?item=guest");
  assert.match(marks.horse.note, /return of its messenger/);
});

test("Maniye has two parents and three forms, while the scouts have a nickname", () => {
  const { nodes, edges, unions, sources } = kin.geography;
  assert.deepEqual(unions, []);
  assert.deepEqual(edges.map(e => [e.from, e.to, e.kind]), [
    ["builder", "akrit", "ancestor"], ["akrit", "maniye", "parent"], ["queen", "maniye", "parent"],
    ["tecuman", "sister", "kin"], ["feeds", "sathewe", "bond"], ["takes", "maniye", "secret-parent"],
    ["akrit", "axe", "bond"], ["axe", "maniye", "bond"], ["maniye", "hesprec", "bond"], ["asman", "son", "parent"],
    ["son", "tecuman", "bond"], ["esumit", "sister", "bond"], ["venat", "asman", "bond"],
  ]);
  const family = byId(nodes);
  assert.deepEqual(family.maniye.forms.map(f => f.name), ["Wolf", "Tiger", "Champion"]);
  assert.equal(family.maniye.generation - family.builder.generation, 3);
  assert.match(family.maniye.forms[2].context, /Loud Thunder.*Lord Thunder/);
  assert.equal(edges[1].certainty, "false-belief");
  assert.equal(edges[5].certainty, "canonical");
  assert.equal(family.takes.name, "Kalameshli");
  assert.equal(family.sister.name, "Tecumet");
  assert.equal(family.queen.name, "Joalpey");
  assert.equal(family.sister.refs[0], 3);
  assert.match(sources[family.sister.refs[1]], /ubvBDAAAQBAJ/);
  assert.deepEqual(family.feeds.refs, [1]);
  assert.equal(family.queen.refs[0], 2);
  assert.match(sources[family.queen.refs[1]], /atoUCwAAQBAJ/);
  assert.match(sources[3], /panmacmillan.com\/authors/);
  assert.match(sources[2], /adriantchaikovsky.com/);
});

test("Every opening, scene and deep link leads to the right volume", () => {
  for (const world of [land, timeline, kin, steps]) {
    assert.deepEqual(world.books.map(b => b.title), titles);
    assert.ok(Buffer.byteLength(renderThumbSVG(world)) < plateLimit(world));
    for (const { routes, title, sources, limits } of world.books) {
      assert.ok(limits);
      for (const r of routes) {
        assert.ok(r.note && r.refs.length);
        for (const v of r.visits || []) {
          assert.ok(v.locator.includes(title) && v.note && v.refs.length);
          expectSource(title, sources[v.refs[0]], world.geography.sources[titles.indexOf(title)], v.locator);
          for (const { hash } of v.links) {
            const [id, key, value] = hash.slice(1).split(/[?=]/);
            assert.equal(id, key === "event" ? timeline.id : steps.id);
            assert.deepEqual((key === "event" ? events : marks)[value].books, [title]);
          }
        }
      }
    }
    const { nodes = [], vignettes = [], events: ticks = [], links = [], spec = [], sources } = world.geography;
    for (const claim of [...nodes, ...vignettes, ...ticks, ...links, ...spec.filter(m => m.id)]) {
      assert.ok(claim.locator && claim.note && claim.refs.length);
      for (const i of claim.refs) assert.ok(sources[i]);
      if (claim.books) {
        assert.equal(claim.books.length, 1);
        const [title] = claim.books;
        assert.ok(titles.includes(title));
        const parts = claim.locator.split(" · " + title + " · ");
        for (const [index, ref] of claim.refs.entries())
          expectSource(title, sources[ref], sources[titles.indexOf(title)], index && parts[index] ? title + " · " + parts[index] : parts[0]);
      }
    }
  }
});

require("node:test").describe("The Hyena and the Hawk · the opening", () => {
  const {loadReader, checkRoute} = require("./reader-route");
  const id = group + "-basin";
  const [basin, sequence, family, departure] = require("./companion")(
    group, id, id + "-timeline", id + "-kin", id + "-farewells",
  );
  const moments = byId(sequence.geography.events);
  const [ride] = basin.books[0].routes;
  const reader = loadReader();

  test("The first chapter stops at the rim and the later audience is inside the palace", () => {
    assert.deepEqual(ride.stops, ["Dry lands", "The fire", "Cactus", "The brink", "Descent"]);
    const audience = basin.books[0].routes.find(r => r.name === "Hesprec and the ambassador");
    assert.match(audience.visits.find(v => v.place === "Old halls").locator, /Chapter 5 · PT54/);
    const rim = ride.visits.find(v => v.id === "riders/rim");
    assert.match(rim.note, /no life inside the city/);
    assert.match(ride.visits.at(-1).note, /cannot establish/);
    assert.equal(basin.land.rivers.length, 4);
    const divide = basin.places.regions["The Tsotec"][1];
    assert.ok(basin.land.rivers.slice(0, 3).flat().every(([, y]) => y < divide));
    assert.ok(basin.land.rivers[3].every(([, y]) => y > divide));
    assert.ok(basin.geography.structures.length >= 120);
    assert.ok(basin.land.rivers.flat().every(([, y]) => y > basin.places.regions["The basin"][1]));
    checkRoute(reader, sequence, rim.links[0].hash, "veil");
    assert.ok(moments.veil.t < moments.life.t && moments.life.t < moments.down.t);
    assert.match(moments.life.note, /cannot be sure/);
  });

  test("The prologue names both places, but Venat can still challenge Asman’s report", () => {
    assert.equal(moments.camp.narrativeRole, "prologue");
    assert.match(moments.camp.note, /Maniye.*Horse/);
    assert.match(moments.coast.note, /northern coast/);
    assert.equal(moments.fall.certainty, "disputed");
    assert.equal(moments.news.narrativeRole, "flashback");
    assert.match(sequence.geography.chronology.uncertainty, /No common clock/);
    assert.ok(sequence.geography.links.some(l => l.from === "fall" && l.to === "doubt"));
    assert.deepEqual(sequence.geography.events.map(e => e.readingOrder), sequence.geography.events.map((_, i) => i + 1));
  });

  test("One consort, two names, and a brother still raising troops", () => {
    const {nodes, edges, vignettes} = family.geography;
    assert.deepEqual(byId(nodes).asman.aliases, ["Asmander"]);
    assert.equal(nodes.filter(n => n.name === "Asmander").length, 0);
    assert.deepEqual(edges.map(e => [e.from, e.to, e.kind]), [
      ["father", "asman", "parent"], ["tecumet", "tecuman", "kin"], ["venat", "asman", "bond"],
      ["matsur", "tecuman", "bond"], ["tecumet", "esumit", "bond"], ["therumit", "hesprec", "bond"],
      ["hesprec", "esumit", "bond"], ["hesprec", "galethea", "bond"], ["queen", "galethea", "bond"], ["takes", "maniye", "parent"],
    ]);
    assert.deepEqual(family.geography.unions.map(u => [u.kind, ...u.partners]), [["marriage", "asman", "tecumet"]]);
    assert.match(family.geography.unions[0].note, /PT95/);
    assert.match(vignettes.find(v => v.name === "The other half").note, /yet to meet/);
    checkRoute(reader, family, "#" + family.id + "?node=asman", "asman");
  });

  test("Later campaigns preserve edition, episode and sequence", () => {
    for (const w of [basin, sequence, family]) {
      const b = w.books[0];
      for (const r of b.routes) for (const v of r.visits || []) expectSource(b.title, b.sources[v.refs[0]], b.sources[0], v.locator);
    }
    for (const t of [timeline, sequence]) {
      const events = t.geography.events;
      assert.equal(new Set(events.map(e => e.name)).size, events.length);
      assert.deepEqual(events.map(e => e.readingOrder), events.map((_,i) => i+1));
    }
    const landing = byId(timeline.geography.events).cloth;
    assert.match(landing.locator, /Chapter 33 · PT339/);
    assert.deepEqual(landing.refs.map(r => new URL(timeline.geography.sources[r]).searchParams.get("vq")), ["Bluegreen", "father"]);
    assert.match(byId(timeline.geography.events).father.locator, /Chapter 47 · PT592/);
    assert.match(byId(timeline.geography.events).trapped.locator, /Chapter 44 · PT457/);
    assert.match(moments.back.locator, /Chapter 35 · PT403/);
    assert.ok(moments.seeds.t < moments.loss.t && moments.loss.t < moments.grief.t);
  });

  test("Esumit speaks in public and arranges the private meeting", () => {
    const marks = byId(departure.geography.spec);
    assert.equal(marks.priestess.title, "Esumit");
    assert.deepEqual(Object.values(marks).filter(m => m.from === "priestess").map(m => m.to), ["mask", "door"]);
    assert.equal(marks["door-asman"].name, "In her own voice");
    checkRoute(reader, departure, "#" + departure.id + "?item=priestess", "priestess");
    for (const world of [basin, sequence, family, departure]) {
      const {nodes = [], events = [], links = [], spec = [], vignettes = [], sources} = world.geography;
      assert.deepEqual(world.books.map(b => b.title), ["The Hyena and the Hawk"]);
      assert.match(world.books[0].limits, /ebook sample/);
      for (const m of [...nodes, ...events, ...links, ...vignettes, ...spec.filter(m => m.id), ...world.books[0].routes.flatMap(r => r.visits || [])]) {
        assert.ok(m.locator && m.note && m.refs.length);
        for (const ref of m.refs) assert.ok(sources[ref]);
      }
    }
  });
});
