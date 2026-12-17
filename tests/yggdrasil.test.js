const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const journeys = require("../atlas/journeys");
const diagram = require("../atlas/render/diagram");
const board = require("../engine/board");

const sheet = id => compile({ spec: require.resolve("../data/" + id + "/map.json") }).worlds[0];
const tree = sheet("yggdrasil"), kin = sheet("eddas-kin");
const [poems, prose] = tree.books;
const routes = tree.books.flatMap(b => b.routes);
const marks = kin.geography.spec, mark = id => marks.find(m => m.id === id);

test("the two accounts of the roots can be followed without drawing journeys between scenes", () => {
  const grimnir = poems.routes[0], har = prose.routes[0];
  assert.ok(grimnir.stops.includes("Mankind") && !har.stops.includes("Mankind"));
  assert.ok(grimnir.stops.includes("Hel") && !grimnir.stops.includes("Hel’s gate"));
  assert.match(grimnir.visits[0].note, /Odin/);
  assert.match(grimnir.visits.find(v => v.place === "Laerad").note, /Neither book/);
  for (const name of ["Vedurfolnir", "Urd’s well", "Mimir’s well", "Hvergelmir", "Hel’s gate"])
    assert.ok(har.stops.includes(name), name);
  assert.match(har.visits.find(v => v.place === "Hvergelmir").note, /Niflheim/);
  for (const r of [grimnir, har]) assert.deepEqual(journeys.legs(tree, r), []);
  for (const visit of routes.flatMap(r => r.visits)) {
    assert.ok(visit.note && visit.locator && visit.refs.length, visit.id);
    for (const link of visit.links) assert.ok(mark(link.hash.split("?item=")[1])?.note, link.hash);
  }
});

test("the journeys retain every leg and one stream runs from the antlers to the spring", () => {
  for (const [name, ...stops] of [
    ["Ratatosk", "The eagle", "Ratatosk", "Nidhogg"],
    ["The gods, every day", "Valhalla", "Bifrost", "Urd’s well"],
    ["Thor, every day", "Thor’s four rivers", "Urd’s well"],
    ["Hermod, nine nights", "Valhalla", "Gjoll bridge", "Hel’s gate", "Baldr’s seat"],
    ["Odin, for one drink", "Hlidskjalf", "Mimir’s well"],
    ["Water from the antlers", "Eikthyrnir", "Hvergelmir"],
  ]) {
    const r = routes.find(r => r.name === name);
    assert.deepEqual(r.stops, stops);
    assert.equal(journeys.legs(tree, r).length, stops.length - 1, name);
  }
  const { Eikthyrnir, Hvergelmir } = tree.places.estimates;
  const stream = tree.geography.lines.find(l => l.kind === "canal" && l.points[0][0] === Eikthyrnir[0]);
  assert.deepEqual(stream.points[0], Eikthyrnir);
  assert.deepEqual(stream.points.at(-1), Hvergelmir);
});

test("Vigrid distinguishes killings and vengeance from Hel keeping Baldr", () => {
  const red = marks.filter(m => m.mark === "link" && m.tint === "red");
  assert.deepEqual(Object.fromEntries(red.map(m => [m.from + "-" + m.to, m.arrow])), {
    "surt-frey": "end", "thor-serpent": "both", "fenrir-odin": "end", "vidar-fenrir": "end",
    "tyr-garm": "both", "heimdall-loki": "both", "hod-baldr": "end", "vali-hod": "end",
  });
  assert.equal(mark("hel-baldr").line, "dotted");
  assert.deepEqual(marks.filter(m => m.mark === "card" && m.tint === "green").map(m => m.id).sort(),
    ["baldr", "hod", "magni", "modi", "vali", "vidar"]);
  for (const [id, volume] of [["tyr-odin", prose], ["tyr-hymir", poems]]) {
    assert.equal(mark(id).line, "dashed");
    assert.deepEqual(mark(id).books, [volume.title]);
  }
  for (const id of ["tyr-garm", "heimdall-loki"]) assert.deepEqual(mark(id).books, [prose.title]);
});

test("the board reuses its layout when switching volumes and keeps a focused card readable", () => {
  const g = kin.geography, geom = diagram.prepare(g);
  function opacity(activeBooks, focusId) {
    const view = { activeBooks, focusId };
    const scene = diagram.buildScene(kin.styles.parchment, g, geom, kin, { dynamicView: view });
    return ["Buri", "Hymir", "Odin"].map(word => scene.cmds.find(c => c.text === word).opacity ?? 1);
  }
  assert.deepEqual(opacity([poems.title]), [0.24, 1, 1]);
  assert.deepEqual(opacity([prose.title]), [1, 0.24, 1]);
  assert.equal(opacity([prose.title], "hymir")[1], 1);
  assert.deepEqual(opacity([poems.title, prose.title]), [1, 1, 1]);
  assert.deepEqual(opacity([]), [1, 1, 1]);
  const read = books => board.read([{ mark: "rule", points: [[50, 50], [120, 50]], books }], "spec", 1);
  assert.throws(() => read([]), /books/);
  assert.throws(() => read([prose.title, prose.title]), /duplicate/);
});
