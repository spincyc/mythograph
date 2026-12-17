const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");

function sheets(...ids) {
  return compile({ ids }).worlds;
}

function route(world, name, volume = 0) {
  const entry = world.books[volume].routes.find((r) => r.name === name);
  assert.ok(entry, `${world.id} has a route for ${name}`);
  return entry;
}

function event(timeline, id) {
  const entry = timeline.geography.events.find((e) => e.id === id);
  assert.ok(entry, `${timeline.id} has event ${id}`);
  assert.ok(entry.refs?.length, `${id} cites its sources`);
  return entry;
}

function inOrder(stops, ...wanted) {
  let next = 0;
  for (const name of wanted) {
    const i = stops.indexOf(name, next);
    assert.ok(i >= 0, `Expected ${name} after stop ${next} in ${stops.join(" → ")}`);
    next = i + 1;
  }
}

test("Toadvine returns to Yuma and accompanies the wounded Kid to the well", () => {
  const [map, time] = sheets("blood-meridian", "blood-meridian-timeline");
  const well = "Colorado Desert Crossing (The Well)";
  inOrder(route(map, "Louis Toadvine").stops, "Yuma Crossing", "San Diego", "Yuma Crossing", well);
  const escape = map.books[0].routes.find((r) => r.members?.includes("Louis Toadvine") && r.stops.includes(well));
  assert.ok(escape.members.includes("The Kid (The Man)"));
  assert.equal(escape.stops.at(-1), well);
  inOrder(route(time, "Louis Toadvine").stops, event(time, "bm-yuma-massacre").name, event(time, "bm-desert-well").name);
  assert.ok(!route(map, "Sproule").stops.includes("Chihuahua City"));
});

test("The Border Trilogy reads in publication order while its story dates run independently", () => {
  const [time] = sheets("border-trilogy-timeline");
  const { eras, axis, events } = time.geography;
  const titles = ["All the Pretty Horses", "The Crossing", "Cities of the Plain"];
  assert.deepEqual(time.books.map((b) => b.title), titles);
  assert.deepEqual(eras.map((era) => era.label), titles);
  assert.deepEqual(axis.ticks.map((tick) => tick.label), titles);
  const reading = [...events].sort((a, b) => a.order - b.order);
  for (const [i, book] of time.books.entries()) {
    const column = reading.filter((e) => e.orderSegment === eras[i].segment);
    assert.deepEqual(column.map((e) => e.name), book.routes[0].stops);
    assert.ok(column.every((e) => e.order >= eras[i].t0 && e.order < eras[i].t1 && e.books.includes(book.title)));
  }
  const horses = event(time, "bt-rio-grande");
  const billy = events.find((e) => e.id === "bt-wolf-trapped");
  assert.ok(horses.order < billy.order && horses.t > billy.t);
  assert.ok(event(time, "bt-blind-rev").order > event(time, "bt-babicona-shot").order);
});

test("The maps preserve the gap between Magdalena’s last encounter and the morgue", () => {
  const [map, time] = sheets("border-trilogy", "border-trilogy-timeline");
  const death = event(time, "bt-magdalena-slain");
  assert.match(death.note, /Tiburcio.*morgue/);
  assert.doesNotMatch(JSON.stringify([map.books[2], time.books[2], death]), /(?:Tiburcio|Eduardo) (?:slays|murders|kills|slashes)/i);
  assert.ok(!route(time, "Eduardo", 2).stops.includes(death.name));
});

test("Suttree visits the Smokies before meeting Reese and losing Wanda", () => {
  const [map, time] = sheets("suttree", "suttree-timeline");
  const sequence = ["sut-cavern-rescue", "sut-smokies-trek", "sut-mussel-camp", "sut-wanda-slide"].map((id) => event(time, id));
  assert.ok(sequence.every((e, i) => !i || e.t > sequence[i - 1].t));
  for (const name of ["Complete Chronology", "Cornelius Suttree"]) {
    inOrder(route(time, name).stops, ...sequence.map((e) => e.name));
  }
  assert.ok(!time.geography.links.some((l) => l.from === "sut-wanda-slide" && l.to === "sut-smokies-trek"));
  inOrder(route(map, "Cornelius Suttree").stops, "Gatlinburg & Great Smoky Mountains", "French Broad Mussel Camp");
});

test("Culla joins Rinthy and their child at the birth in Outer Dark", () => {
  const [time] = sheets("outer-dark-timeline");
  const { ribbons, sessions } = time.geography;
  const birth = event(time, "od-birth");
  const scene = sessions.find((s) => s.eventId === birth.id);
  assert.equal(scene.name, birth.name);
  for (const name of ["Culla Holme", "Rinthy Holme", "The Infant"]) {
    assert.ok(scene.members.includes(ribbons.find((r) => r.label === name).id));
    assert.ok(route(time, name).stops.includes(birth.name));
  }
});

test("Pökler’s visit is separate from the historical US liberation of Dora", () => {
  const [time] = sheets("gravitys-rainbow-timeline");
  const visit = event(time, "gr-dora-visit");
  const liberation = event(time, "gr-dora-liberation");
  assert.equal(visit.certainty, "inferred");
  assert.ok(visit.t < liberation.t);
  assert.equal(liberation.date, "Apr 11, 1945");
  assert.match(liberation.name, /US Forces/);
  assert.ok(liberation.refs.some((i) => time.geography.sources[i].includes("ushmm.org/")));
  const stops = route(time, "Franz Pökler", 2).stops;
  assert.ok(stops.includes(visit.name) && !stops.includes(liberation.name));
  inOrder(time.books[2].routes[0].stops, visit.name, liberation.name);
});

test("Mason and Dixon measure south from the observatory to a different post", () => {
  const [map, time] = sheets("mason-dixon", "mason-dixon-timeline");
  const stone = "Star-Gazers' Stone (Harlan's Farm)";
  const post = event(time, "md-post-west").name;
  const positions = map.places.settlements;
  assert.equal(positions[post][0], positions[stone][0]);
  assert.ok(positions[post][1] > positions[stone][1]);
  for (const name of ["Charles Mason", "Jeremiah Dixon"]) {
    inOrder(route(map, name, 1).stops, stone, post, "Susquehanna River Crossing");
    inOrder(route(time, name, 1).stops, event(time, "md-stargazers-stone").name, post);
  }
});

test("Vineland links Sasha to both Jess and Eula", () => {
  const [tree] = sheets("vineland-genealogy");
  const parents = tree.geography.edges
    .filter((e) => e.to === "sasha-gates" && e.kind === "parent" && e.certainty === "canonical")
    .map((e) => e.from);
  for (const u of tree.geography.unions) {
    if (u.children?.includes("sasha-gates")) parents.push(...u.partners);
  }
  assert.deepEqual(parents.sort(), ["eula-becker", "jess-traverse"]);
});

test("Inherent Vice ends Bigfoot’s trail at the handoff and excludes the film encounter", () => {
  const [map, time, board] = sheets("inherent-vice", "inherent-vice-timeline", "inherent-vice-board");
  const name = 'Christian “Bigfoot” Bjornsen';
  const trade = event(time, "iv-heroin-trade");
  assert.equal(route(time, name).stops.at(-1), trade.name);
  assert.match(trade.note, /Bigfoot following/);
  assert.doesNotMatch(JSON.stringify([map.books, time.books, time.geography.events, board.geography]), /iv-bigfoot-stash|Bigfoot Eats|devour his stash|eat Doc.s weed/i);
  assert.notEqual(route(map, name).stops.at(-1), "Doc Sportello's Office (Gordita Beach)");
  inOrder(time.books[0].routes[0].stops, trade.name, event(time, "iv-fang-boarded").name, event(time, "iv-game7-fog").name);
});
