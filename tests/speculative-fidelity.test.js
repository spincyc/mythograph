const test = require("node:test");
const assert = require("node:assert/strict");
const { prepare } = require("../atlas/render/genealogy");

function data(sheet, file = "geography.json") {
  return require("../data/" + sheet + "/" + file);
}

function book(sheet, number = 1) {
  return data(sheet, data(sheet, "map.json").books[number - 1]);
}

function route(volume, name) {
  return volume.routes.find(r => r.name === name);
}

function event(sheet, id) {
  return data(sheet + "-timeline").events.find(e => e.id === id);
}

function cited(record, item, pattern) {
  assert.ok(item.refs.some(i => pattern.test(record.sources[i])), item.name + " needs a source for " + pattern);
}

function ordered(stops, ...sequence) {
  let cursor = -1;
  for (const stop of sequence) {
    const index = stops.indexOf(stop, cursor + 1);
    assert.ok(index > cursor, stop + " missing or out of order");
    cursor = index;
  }
}

test("Piranesi dates the opening convergence to day one in both calendars", () => {
  const tide = event("piranesi", "pir-three-tides");
  assert.match(tide.date, /First Day of the Fifth Month.*May 1,/);
  assert.match(route(book("piranesi"), "The Three Tides (Opening Convergence)").time, /First Day/);
  cited(data("piranesi-timeline"), tide, /betterreading/);
});

test("Armada seeks out Krüach Aum on his island", () => {
  const scar = book("bas-lag", 2);
  const scholar = route(scar, "Krüach Aum");
  assert.deepEqual(scholar.stops.slice(0, 2), ["Anophelii Island", "Armada (Garwater)"]);
  assert.doesNotMatch(scholar.time, /Cactacae/);
  assert.ok(!route(scar, "Anophelii Expedition").members.includes(scholar.name));
  cited(scar, scholar, /lehigh.edu/);
  assert.deepEqual(route(book("bas-lag-timeline", 2), scholar.name).stops, [
    event("bas-lag", "bl-anophelii").name, event("bas-lag", "bl-avanc").name,
  ]);
});

test("Mrs. Drinkwater, Daily Alice and the younger Sophie have distinct identities", () => {
  const g = data("little-big-genealogy");
  const mother = g.nodes.find(n => n.name === "Sophie Dale");
  const family = g.unions.find(u => u.partners.includes(mother.id));
  assert.ok(family.children.includes("daily-alice") && family.children.includes("sophie"));
  assert.ok(route(book("little-big"), "The Drinkwater Household").members.includes(mother.name));
  cited(g, mother, /LB25bk1ch1.pdf/);
});

test("Rose Ryder is Pierce’s lover and Rosie Rasmussen looks after Kraft’s papers", () => {
  const b = book("aegypt", 2);
  assert.deepEqual(route(b, "Pierce & Rose Ryder").members, ["Pierce Moffett", "Rose Ryder"]);
  assert.ok(!route(b, "Pierce & Rose Ryder").stops.includes("Rosie's Cottage"));
  const love = event("aegypt", "ae-pierce-rose-ryder");
  cited(data("aegypt-timeline"), love, /love-and-sleep/);
  assert.ok(route(book("aegypt-timeline", 2), "Rose Ryder").stops.includes(love.name));
  assert.ok(!route(book("aegypt-timeline"), "Rosie Rasmussen").stops.includes(love.name));
  assert.ok(route(book("aegypt", 3), "Rose Ryder").stops.includes("Powerhouse Church"));
  assert.match(route(book("aegypt", 4), "Spofford").note, /Rosie Rasmussen marries Brent Spofford/);
});

test("The plague reaches Marseille by January, ahead of the spring events", () => {
  const arrival = event("between-two-fires", "btf-black-death");
  assert.equal(arrival.date, "By January 1348");
  assert.ok(arrival.t < event("between-two-fires", "btf-council-hell").t);
  cited(data("between-two-fires-timeline"), arrival, /cambridge.org/);
});

test("Dominion distinguishes publication, revision and Erna dates", () => {
  const g = data("coldfire-timeline"), told = g.events.filter(e => e.books.includes("Dominion"));
  assert.ok(told.length);
  for (const e of told) assert.match(e.locator, /^Dominion/);
  assert.match(event("coldfire-timeline".replace(/-timeline$/, ""), "cf-dominion-amoril").date, /^Year 613/);
  assert.ok(g.sources.some(s => /Dominion.*Nightborn: Coldfire Rising.*2023/.test(s)));
});

test("Cugel encounters Pharesm between Magnatz and the pilgrims", () => {
  const g = data("dying-earth-timeline");
  const encounters = ["de-magnatz", "de-pharesm", "de-pilgrims"].map(id => event("dying-earth", id));
  assert.ok(encounters[0].t < encounters[1].t && encounters[1].t < encounters[2].t);
  for (const e of encounters) cited(g, e, /hachette/);
  ordered(route(book("dying-earth-timeline", 2), "Cugel the Clever").stops, ...encounters.map(e => e.name));
  for (const name of ["Cugel the Clever", "Cugel and Firx", "Firx"]) {
    ordered(route(book("dying-earth", 2), name).stops, "Mount Magnatz", "Pharesm's Tower", "The Silver Desert");
  }
});

test("Krait encounters Horn on Blue before the lander leaves for Green", () => {
  const places = data("solar-blue-green", "places.json");
  const [x, y] = places.settlements["The Pit on the Island"].at;
  const { contains } = require("../atlas/cartography");
  const island = data("solar-blue-green", "land.json").coast.find(ring =>
    contains(ring, ...places.settlements["The Island"].at));
  assert.ok(island && contains(island, x, y), "the pit lies on Horn’s island");
  assert.ok(x < places.regions["Green’s Jungles, Prison and Crossings Between Worlds"][0]);
  for (const name of ["Krait", "Horn / SilkHorn"]) {
    ordered(route(book("solar-blue-green"), name).stops, "The Pit on the Island", "Pajarocu", "City of the Inhumi");
  }
  const pit = event("solar-cycle", "sc-seawrack-pit");
  const death = event("solar-cycle", "sc-green-pit-silkhorn");
  assert.ok(pit.t < death.t && death.t < event("solar-cycle", "sc-whorl-darkday").t);
  assert.match(pit.note, /spirit.*returned/);
  assert.equal(death.kind, "death");
  assert.match(death.note, /ruined lander on Green/);
  assert.equal(death.tAlt, undefined);
  cited(data("solar-cycle-timeline"), pit, /On Blue’s Waters/);
  assert.ok(data("solar-cycle-timeline").links.some(l => l.from === death.id && l.to === "sc-whorl-darkday"));
  const blanko = event("solar-cycle", "sc-blanko-battle");
  const dorp = event("solar-cycle", "sc-dorp-trial");
  assert.ok(blanko.t < dorp.t);
  assert.doesNotMatch(blanko.note, /Dorp/);
  assert.deepEqual(dorp.books, ["Return to the Whorl"]);
});

test("Severian’s liaison stays separate from his parental line", () => {
  const prepared = prepare(data("solar-cycle-genealogy"));
  const edge = prepared.edges.find(e => e.kind === "recursive-liaison");
  const family = prepared.unions.find(u => u.id === "union-ouen-catherine");
  const [x, y] = family.childSegs.find(s => s.node.id === "severian").pts.at(-1);
  for (const [px, py] of edge.pts) {
    if (py >= family.busY && py <= y) assert.ok(Math.abs(px - x) > 5);
  }
  for (const id of ["solar-cycle-genealogy", "little-big-genealogy"]) {
    assert.doesNotMatch(JSON.stringify([data(id), book(id)]), /…/);
  }
});

test("Hadrian has already lived nearly 600 years during the Jadd exile", () => {
  const jadd = event("sun-eater", "jadd-exile-cassandra");
  for (const item of [jadd, data("sun-eater-timeline"), route(book("sun-eater", 6), "Exile in Jadd")]) {
    assert.match(item.note, /nearly 600 years/);
  }
  cited(data("sun-eater-timeline"), jadd, /fangs-of-oannos/);
});
