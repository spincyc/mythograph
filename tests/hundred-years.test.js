const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const [board, kin, town] = require("./companion")("hundred-years", "hundred-years", "hundred-years-kin", "hundred-years-macondo");
const item = id => board.geography.spec.find(m => m.id === id);

test("Meme’s son receives the survivor’s account in Melquíades’s room", () => {
  checkRoute(loadReader(), board, "#hundred-years?item=pupil", "pupil");
  const lesson = item("lesson");
  assert.equal(lesson.from, "survivor");
  assert.equal(lesson.to, "pupil");
  assert.equal(item(lesson.from).title, "José Arcadio Segundo");
  assert.equal(item(lesson.to).name, "Aureliano Babilonia");
  assert.match(item("eyewitness").note, /boy sees the guns/);
  assert.match(item("pupil").note, /Meme’s son.*great-uncle/);
  assert.match(item("workshop").note, /Melquíades’s room/);
  assert.match(board.geography.sources[lesson.refs[0]], /CAP17\.HTM$/);
});

test("Úrsula hears a precise figure and the pupil hears a lower bound", () => {
  assert.deepEqual(["coffee", "hiding", "ursula"].map(id => item(id).title), ["About 3,000", "More than 3,000", "3,408"]);
  assert.match(item("ursula").locator, /Úrsula/);
  assert.match(item("ursula").note, /Later he tells the boy.*more than three thousand/);
  assert.match(item("last-words").note, /more than three thousand/);
  assert.match(item("last-words").locator, /9 August.*Melquíades/);
  assert.match(item("bed").locator, /9 August.*Fernanda/);
  assert.match(item("coffins").locator, /funeral/);
  assert.match(item("kitchens").note, /no deaths/);
  assert.match(item("decree").note, /left peacefully/);
});

test("The seven generations distinguish a great-uncle’s testimony from descent", () => {
  checkRoute(loadReader(), kin, "#hundred-years-kin?node=babilonia", "babilonia");
  const { edges, nodes, unions } = kin.geography;
  const node = id => nodes.find(n => n.id === id);
  assert.equal(new Set(nodes.map(n => n.generation)).size, 7);
  for (const [a, b] of [["survivor", "grandfather"], ["grandfather", "survivor"]]) {
    assert.equal(node(a).forms[0].name, node(b).name);
    assert.equal(node(a).generation, node(b).generation);
  }
  assert.ok(unions.some(u => u.partners.includes("grandfather") && u.children.includes("meme") && u.children.includes("aunt")));
  assert.deepEqual(node("meme").aliases, ["Renata", "Meme"]);
  assert.deepEqual(edges.filter(e => e.to === "babilonia").map(e => [e.from, e.kind]), [
    ["mauricio", "secret-parent"], ["meme", "secret-parent"], ["survivor", "bond"], ["aunt", "kin"],
  ]);
  assert.deepEqual(edges.filter(e => e.to === "last" && e.kind === "parent").map(e => node(e.from).generation), [5, 4]);
  assert.equal(node("last").generation, 6);
});

test("One station square, two visits and a gap before the freight car", () => {
  const [witness, pupil] = town.books[0].routes;
  assert.equal(town.geography.allEstimated, true);
  assert.equal(witness.stops.filter(name => name === "Station square").length, 2);
  assert.deepEqual(town.passages.filter(p => p.break).map(p => [p.from, p.to, p.directed]), [
    ["Station square", "Freight car", true], ["Old workshop", "Melquíades’s room", true],
  ]);
  assert.equal(witness.stops.at(-1), pupil.stops.at(-1));
  const reader = loadReader();
  const { params } = reader.parseHashRoute("#hundred-years-macondo?visit=pupil%2Flesson");
  const { route, index } = reader.findVisit(town, params.visit);
  assert.equal(route, pupil);
  assert.equal(route.visits[index].place, "Melquíades’s room");
  for (const r of [witness, pupil]) for (const visit of r.visits) for (const link of visit.links ?? []) {
    checkRoute(reader, board, link.hash, reader.parseHashRoute(link.hash).params.item);
  }
});

test("The two pairs of twins and the named sons stay in their own branches", () => {
  const { nodes, edges, unions } = kin.geography;
  const children = (a, b) => unions.find(u => u.partners.includes(a) && u.partners.includes(b)).children;
  assert.deepEqual(children("colonel", "remedios"), ["unborn"]);
  assert.deepEqual(children("sofia", "arcadio"), ["beauty", "survivor", "grandfather"]);
  const brothers = edges.filter(e => e.from === "seventeen" && e.kind === "bond").map(e => e.to);
  assert.deepEqual(brothers.sort(), ["amador", "arcaya", "centeno", "serrador", "triste"]);
  const generation = id => nodes.find(n => n.id === id).generation;
  for (const id of brothers) assert.equal(generation(id), generation("seventeen"));
});

test("The family and town routes use all twenty chapters, including the pupil’s last reading", () => {
  const chapters = require("../data/plates/travel.json")["one-hundred-years-of-solitude"].sources;
  for (const w of [kin, town]) {
    const { sources, routes } = w.books[0];
    const read = routes.flatMap(r => r.visits.flatMap(v => v.refs.map(i => sources[i])));
    assert.deepEqual(new Set(read), new Set(chapters.map(s => s[1])), w.id);
  }
  const visits = town.books[0].routes.flatMap(r => r.visits);
  const reader = loadReader();
  for (const [id, target] of [["ruins/books", "books"], ["ruins/phone", "telephone"],
    ["ruins/friends", "gabriel"], ["ruins/records", "register"], ["last/read", "wind"]]) {
    const visit = visits.find(v => v.id === id);
    checkRoute(reader, board, visit.links[0].hash, target);
    assert.equal(town.books[0].sources[visit.refs[0]], board.geography.sources[item(target).refs[0]]);
  }
  assert.match(item("telephone").note, /never saw the shooting/);
  assert.equal(visits.at(-1).place, "Melquíades’s room");
});

test("All three Buendía views fit their plate budgets", () => {
  for (const w of [board, kin, town]) assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w), w.id);
});
