const assert = require("node:assert/strict");
const { test } = require("node:test");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const [map, time, kin, board] = require("./companion")(
  "the-lions-of-al-rassan", "the-lions-of-al-rassan", "the-lions-of-al-rassan-timeline",
  "the-lions-of-al-rassan-kin", "the-lions-of-al-rassan-testimony",
);
const { anchors } = require("../data/the-lions-of-al-rassan/map.json");
const index = items => Object.fromEntries(items.filter(i => i.id).map(i => [i.id, i]));
const events = index(time.geography.events), marks = index(board.geography.spec);
const [ride] = map.books[0].routes;

test("Garcia’s charge stops short of the wall and never reaches the southern pasture", () => {
  assert.deepEqual(ride.stops, ["Western wood", "By the pool", "The pit", "Wood’s edge", "Wet grass"]);
  assert.deepEqual(map.land.roads[0].points.at(-1), anchors.halt);
  assert.deepEqual(map.places.settlements["Wet grass"].slice(0, 2), anchors.halt);
  assert.ok(anchors.wood[0] < anchors.edge[0] && anchors.edge[0] < anchors.halt[0]);
  assert.ok(anchors.halt[0] < anchors.wall[0]);
  assert.equal(anchors.halt[1], anchors.wall[1]);
  assert.equal(anchors.wall[0], anchors.pasture[0]);
  assert.ok(anchors.pasture[1] > anchors.wall[1]);
  assert.deepEqual(map.books[0].routes.filter(r => r.name === "Garcia de Rada"), [ride]);
  for (const route of map.books[0].routes) {
    assert.ok(route.stops.every(s => !/pasture/i.test(s)));
  }
  assert.equal(ride.visits.at(-1).id, "garcia/halt");
  assert.match(ride.visits.at(-1).note, /walk towards the wall under guard/);
  assert.equal(ride.visits.at(-1).links[0].hash, "#the-lions-of-al-rassan-testimony?item=walls");
});

test("The Duric and Jaloña frame Valledo in the inset, clear of the level ranch approach", () => {
  const { coast, lakes, rivers, hills, ridges, roads } = map.land;
  const [left, top, width, height] = map.places.regions.Valledo;
  const inside = ([x, y]) => x >= left && x <= left + width && y >= top && y <= top + height;
  const [grassland] = map.places.titles["Grasslands of Valledo"];
  assert.equal(coast.length, 0);
  assert.equal(ridges.length, 1);
  assert.equal(rivers.length, 3);
  assert.equal(hills.length, 2);
  const [duric, tavares, stream] = rivers;
  assert.ok(duric.every(point => inside(point) && point[0] < grassland));
  assert.ok([...tavares, ...stream].every(point => !inside(point)));
  assert.ok(ridges.flat().every(point => inside(point) && point[0] > grassland));
  assert.ok(roads[1].points.some(point => inside(point)));
  assert.ok(hills.flat().every(point => inside(point) && point[0] > grassland));
  assert.ok(roads[0].points.every(point => !inside(point)));
  assert.equal(lakes.length, 2);
  const [lakeX, lakeY, lakeWidth, lakeHeight] = map.places.regions["Ragosa and Lake Serrana"];
  assert.ok(lakes[1].length > 8);
  assert.ok(lakes[1].every(([x, y]) => x > lakeX && x < lakeX + lakeWidth && y > lakeY && y < lakeY + lakeHeight));
  assert.ok(lakes[0].every(point => point[1] > anchors.pool[1] && !inside(point)));
  assert.match(ride.visits.at(-1).note, /two hollows/);
});

test("Miranda can question the direction. Only the reader gets the private plan and the order", () => {
  const links = Object.values(marks).filter(m => m.mark === "link");
  assert.deepEqual(links.filter(m => m.to === "walls").map(m => m.from), ["horses", "charge"]);
  assert.deepEqual(links.filter(m => m.onFocus).map(m => [m.from, m.to, m.onFocus]),
    [["thought", "reader", "reader"], ["order", "reader", "reader"]]);
  assert.equal(marks.walls.locator, "Chapter 5 · ¶65–68");
  assert.equal(marks.order.locator, "Chapter 5 · ¶28–31");
  assert.equal(marks.judgment.line, "dashed");
  assert.ok(links.every(l => l.to !== "judgment" && l.from !== "judgment"));
  assert.equal(ride.visits.at(-2).links[0].hash, "#the-lions-of-al-rassan-testimony?item=reader");
});

test("The two mentions of a wet boot bracket the journey to the wood", () => {
  assert.equal(time.geography.warp.mode, "narrative");
  assert.ok(events.boot.order < events.parazor.order && events.parazor.order < events.rain.order);
  assert.ok(events.parazor.t < events.boot.t);
  assert.equal(events.boot.t, events.rain.t);
  assert.deepEqual(time.geography.links.map(l => [l.from, l.to]), [
    ["boot", "rain"], ["birds", "moat"], ["raid", "fire"], ["sword", "parazor"],
    ["question", "verdict"], ["fall", "rope"], ["river", "trees"], ["bargain", "termsmet"], ["duel", "survivor"],
  ]);
  assert.equal(ride.visits[0].links[0].hash, "#the-lions-of-al-rassan-timeline?event=rain");
  assert.match(events.four.note, /sends four men/);
  assert.match(events.two.note, /decides against it/);
  assert.match(events.report.note, /may report/);
  assert.ok(events.rain.t < events.order.t && events.order.t < events.halt.t && events.halt.t < events.question.t);
  const extract = time.geography.events.filter(e => e.locator.startsWith("Chapter 5 · ¶"));
  assert.equal(extract.at(-1).id, "west");
  assert.deepEqual(time.books[0].routes[0].stops, extract.map(e => e.name));
});

test("The cousin and brother are kin. The questioner belongs to the other family", () => {
  const { unions, edges, nodes } = kin.geography;
  assert.equal(unions.length, 9);
  assert.deepEqual(unions.filter(u => u.note.startsWith("Epilogue")).map(u => u.partners),
    [["diego", "wife"], ["ammar", "jehane"]]);
  assert.equal(unions.filter(u => u.partners.includes("miranda")).length, 1);
  assert.deepEqual(unions[0].partners, ["miranda", "rodrigo"]);
  assert.deepEqual(unions[0].children, ["fernan", "diego"]);
  const ranch = edges.filter(e => e.note.startsWith("Chapter 5 · ¶"));
  assert.deepEqual(ranch.map(e => [e.from, e.to, e.kind]), [
    ["parazor", "garcia", "kin"], ["garcia", "constable", "kin"], ["miranda", "garcia", "bond"],
  ]);
  assert.equal(index(nodes).miranda.generation, index(nodes).garcia.generation);
  assert.deepEqual(edges.filter(e => e.from === "miranda" || e.to === "miranda"), [ranch[2]]);
  assert.ok(unions[0].note.startsWith("Chapter 5 · ¶"));
  const earlier = [...unions.filter(u => !u.note.startsWith("Epilogue")), ...edges];
  assert.equal(earlier.length, 22);
  assert.ok(earlier.every(relation => /^(Principal Characters|Chapter \d)/.test(relation.note)));
});

test("Visits keep the five scales separate and stop at the last known location", () => {
  const routes = map.books[0].routes;
  assert.equal(routes.length, 14);
  assert.equal(map.passages.length, 65);
  const [charge, tribute, north, market, refuge, village, palace, diego, miranda] = routes;
  assert.deepEqual(tribute.stops.slice(-4), ["Lobar", "Open plateau", "Camp above Fezana", "Orvilla"]);
  assert.deepEqual(north.stops, ["Orvilla", "The hamlet", "Isolated farm", "Lobar", charge.stops[0]]);
  assert.deepEqual(market.stops, ["Orvilla", "Fezana", "Orvilla"]);
  assert.equal(refuge.stops.at(-1), "Camp above Fezana");
  assert.equal(village.stops.at(-1), "Beyond Orvilla");
  assert.deepEqual(palace.stops.slice(1), ["Court of Lions", "Oranges", "Almonds", "Cypress", "Desire", "Court of Lions"]);
  assert.equal(diego.stops[0], miranda.stops[0]);
  assert.deepEqual(map.places.settlements[miranda.stops.at(-1)].slice(0, 2), anchors.wall);
  assert.deepEqual(map.passages.filter(p => p.break).map(p => [p.from, p.to]), [
    ["Lobar", "Western wood"], ["Cartada Gate", "Husari’s chamber"], ["Ishak’s study", "Camp above Fezana"],
    ["Ragosa", "Eastern rise"], ["Fezana", "Gate of the Moat"], ["Outer wall", "Below the wall"],
    ["By the wall", "Muster plain"], ["Narrow bridge", "Fezana"], ["North of Fezana", "Ragosa"], ["Jaloñan camp", "Ronizza"],
  ]);
});

test("The reckoning at the hunt is separate from the unanswered message in the extract", () => {
  assert.ok(board.geography.spec.length >= 50 && board.geography.spec.some(m => m.mark === "key"));
  for (const id of ["ibero", "objection", "support", "acquittal", "parias", "censure", "sentence", "surety"])
    assert.match(marks[id].locator, /^Chapter 6 ·/);
  assert.match(marks.ibero.note, /Miranda supplies those names/);
  assert.match(marks.support.note, /no survivor contradicts/);
  assert.match(marks.sentence.note, /conduct at Orvilla/);
  assert.ok(events.west.order < events.hunt.order && events.hunt.order < events.verdict.order);
  assert.ok(events.verdict.order < events.exile.order && events.exile.order < events.oath.order);
});

test("The telling returns to the birth, the killing in Orvilla and the outcome of the duel", () => {
  assert.equal(time.geography.tracks.length, 5);
  assert.equal(time.geography.events[0].id, "khalif");
  assert.ok(events.study.order < events.birth.order && events.birth.t < events.market.t);
  assert.equal(events.sword.t, events.parazor.t);
  assert.ok(events.duel.order < events.rebuilt.order && events.rebuilt.order < events.survivor.order);
  assert.ok(events.duel.t < events.survivor.t && events.survivor.t < events.rebuilt.t);
  assert.equal(time.geography.events.at(-1).id, "glasses");
  const steps = time.books[0].routes.flatMap(route => route.stops);
  assert.deepEqual(new Set(steps), new Set(time.geography.events.map(event => event.name)));
});

test("The partition and the two families of physicians and patients keep descent separate from service", () => {
  const { nodes, edges, unions } = kin.geography;
  const children = parent => edges.filter(e => e.from === parent && e.kind === "parent").map(e => e.to);
  assert.deepEqual(children("sancho"), ["raimundo", "ramiro", "sanchez"]);
  assert.deepEqual(children("almalik"), ["prince", "hazem"]);
  assert.deepEqual(unions.find(u => u.partners.includes("zabira")).children, ["third", "fourth"]);
  assert.deepEqual(unions.find(u => u.partners.includes("ishak")).children, ["jehane"]);
  assert.deepEqual(unions.find(u => u.partners.includes("father")).children, ["ziri", "sisters"]);
  assert.ok(edges.some(e => e.from === "constable" && e.to === "rodrigo" && e.kind === "bond"));
  assert.ok(edges.some(e => e.from === "ammar" && e.to === "prince" && e.kind === "bond"));
  assert.deepEqual(kin.books[0].routes[0].stops.slice(0, 4), ["Sancho the Fat", "Raimundo", "Ramiro", "Bermudo"]);
  assert.equal(nodes.length, 36);
});

test("The 81-paragraph extract keeps index zero, separate from the longer edition and late passages", () => {
  for (const [sheet, count] of [[map, 14], [time, 25], [kin, 20], [board, 5]]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(sheet)) < plateLimit(sheet));
    const { sources } = sheet.geography;
    assert.equal(sources.length, count);
    assert.equal(sources[0], "https://brightweavings.com/lions-2/");
    assert.equal(sources[1], "https://litres.com/book/guy-gavriel-kay/the-lions-of-al-rassan-39798569/read/");
    assert.deepEqual(sheet.books[0].sources, sources);
    const { nodes = [], events = [], links = [], vignettes = [], spec = [] } = sheet.geography;
    const items = [...nodes, ...events, ...links, ...vignettes, ...spec.filter(m => m.id),
      ...sheet.books[0].routes.flatMap(route => route.visits || [])];
    assert.ok(items.some(i => i.refs.includes(0)));
    for (const item of items) {
      assert.ok(item.note && item.locator);
      assert.ok(item.refs.length && item.refs.every(i => sources[i]));
      if (item.refs.includes(0)) assert.match(item.locator, /Chapter 5 · ¶\d+/);
      if (/Chapter 5 · ¶/.test(item.locator)) assert.ok(item.refs.includes(0));
    }
  }
  for (const item of [...ride.visits, ...kin.geography.vignettes, events.boot, events.rain, marks.walls, marks.order]) {
    assert.match(item.locator, /^Chapter 5 · ¶\d+/);
    assert.deepEqual(item.refs, [0]);
  }
  for (const item of [...Object.values(events), ...time.geography.links, ...Object.values(marks)]) {
    assert.deepEqual(item.books, ["The Lions of Al-Rassan"]);
  }
});

test("The two visits to Fezana share the family house but use different gates and different exits", () => {
  const [five, boys, sortie, boats, campaign] = map.books[0].routes.slice(9);
  assert.deepEqual(five.stops, ["Ragosa", "Eastern rise", "Fezana", "Gate of the Moat", "Iron gates",
    "The family house", "Outer wall", "Below the wall", "Far bank", "Orvilla"]);
  assert.equal(map.passages.filter(p => p.from === "Iron gates" && p.to === "The family house").length, 1);
  assert.deepEqual(boys.stops.slice(-3), ["Beech and oak", "Orvilla", "Village green"]);
  assert.deepEqual(sortie.stops, ["Fezana", "Slow bend", "Above the wagons", "Orvilla", "Narrow bridge", "Fezana"]);
  assert.match(sortie.visits.at(-1).label, /southern gate/);
  assert.deepEqual(boats.stops.slice(-5), ["Ragosa", "Lake Serrana", "The beach", "Fishing village", "Ragosa"]);
  assert.deepEqual(campaign.stops, ["Jaloñan camp", "Ronizza", "North of Silvenes"]);
  const site = name => map.places.settlements[name];
  assert.ok(site("Eastern rise")[0] > site("Fezana")[0]);
  assert.ok(site("Far bank")[1] < site("Below the wall")[1]);
  assert.ok(site("Fishing village")[0] > site("Ragosa")[0] && site("Fishing village")[1] < site("Ragosa")[1]);
  assert.ok(site("North of Silvenes")[0] < site("Ronizza")[0]);
  for (const route of [five, boys, sortie, boats, campaign]) {
    assert.ok(route.visits.every(v => /^Chapters? 1[3-8]/.test(v.locator)));
  }
});

test("The river, the siege and Miranda’s letter reverse the order of events", () => {
  const chapters = new Set(time.geography.events.flatMap(e => e.refs.map(ref => time.geography.sources[ref]))
    .map(source => Number(source.match(/, Chapter (\d+),/)?.[1])));
  for (let chapter = 1; chapter <= 18; chapter++) assert.ok(chapters.has(chapter));
  for (const [shown, remembered] of [["fall", "rope"], ["river", "trees"], ["besieged", "boats"],
    ["height", "ghalib"], ["grandson", "chapel"]]) {
    assert.ok(events[shown].order < events[remembered].order);
    assert.ok(events[shown].t > events[remembered].t);
    assert.equal(events[remembered].narrativeRole, "flashback");
  }
  assert.ok(events.sixdays.order < events.shirts.order);
  assert.ok(events.shirts.order < events.delay.order);
  assert.ok(events.bargain.t < events.termsmet.t && events.termsmet.t === events.straits.t);
  assert.match(events.glasses.note, /table, a bench and the rim of the fountain/);
});

test("The two changes of ruler and the children in the epilogue preserve lines of descent", () => {
  const { nodes, unions } = kin.geography;
  const descendants = first => unions.find(u => u.partners[0] === first).children;
  assert.deepEqual(descendants("bermudo"), ["benedo"]);
  assert.deepEqual(descendants("diego"), ["grandson"]);
  assert.deepEqual(descendants("ammar"), ["children"]);
  assert.match(index(nodes).benedo.locator, /Chapter 18/);
  assert.match(index(nodes).hazem.note, /succeeds his elder brother/);
  assert.match(index(nodes).zabira.locator, /Chapters 3 and 7/);
  assert.equal(index(nodes).grandson.generation, index(nodes).rodrigo.generation + 2);
  assert.match(index(nodes).wife.note, /does not give the mother’s name/);
  const visits = kin.books[0].routes.flatMap(r => r.visits);
  assert.match(visits.find(v => v.id === "namesake/diego").label, /chancellor/);
  assert.match(visits.find(v => v.id === "namesake/fernan").label, /constable/);
});
