const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const K = require("../tools/kit/shapes");
const F = require("../tools/kit/figures");
const B = require("../tools/kit/buildings");
const M = require("../tools/kit/map");
const { tree, bands } = require("../tools/kit/tree");
const { PLATES } = require("../tools/kit/sheet");
const { LIMIT, faults, writeSheet, tidy, lean } = require("../tools/kit/write");
const { cardRect } = require("../atlas/render/genealogy");

const KINDS = ["masonry", "cutaway", "interior", "roof", "foundation", "water", "glass", "metal", "scaffold"];
const LINES = ["wall", "deck", "shaft", "cable", "canal", "rail", "guide"];
const HATCHES = ["horizontal", "diagonal", "cross", "brick", "wave"];
const finite = (points, least) => points.length >= least && points.every((p) => p.length === 2 && p.every(Number.isFinite));
const made = [];
const scratch = () => made[made.push(fs.mkdtempSync(path.join(os.tmpdir(), "kit-"))) - 1];
test("a part can belong to journeys, and the compiler numbers them", () => {
  const part = K.group(K.belongs("Ada", K.shape([[0, 0], [9, 0], [9, 9]], "pen")), K.belongs(["Ada", "Ben"], K.shape([[0, 0], [9, 0], [9, 9]], "pen")), K.shape([[0, 0], [9, 0], [9, 9]], "pen"));
  assert.deepEqual(part.structures.map((s) => s.of), ["Ada", ["Ada", "Ben"], undefined]);
  const lines = tidy(K.group(K.belongs("Ada", K.line([[0, 0], [50, 0]])), K.belongs("Ben", K.line([[50, 0], [99, 0]])))).lines;
  assert.deepEqual(lines.map((l) => l.of), ["Ada", "Ben"], "strokes of two people are not run together");
  assert.deepEqual(K.place(part, 5, 5).structures.map((s) => s.of), ["Ada", ["Ada", "Ben"], undefined]);
  const dir = scratch();
  const sheet = {
    version: 1,
    id: "owners-test", name: "Owners Test", title: "Owners Test", author: "Test", category: "Novel",
    geography: "geography.json", places: "places.json", passages: "passages.json", books: ["book-01.json"],
  };
  fs.writeFileSync(path.join(dir, "map.json"), JSON.stringify(sheet));
  fs.writeFileSync(path.join(dir, "geography.json"), JSON.stringify({
    chart: "elevation", horizon: 960,
    structures: [
      { points: [[100, 300], [300, 300], [300, 500], [100, 500]], kind: "masonry", of: "Ada" },
      { points: [[400, 300], [600, 300], [600, 500], [400, 500]], kind: "masonry", of: ["Ada", "Ben"] },
      { points: [[700, 300], [900, 300], [900, 500], [700, 500]], kind: "masonry" },
    ],
    lines: [], note: "Test sheet.", sources: ["Test source"],
  }));
  fs.writeFileSync(path.join(dir, "places.json"), JSON.stringify({
    settlements: { A: { at: [200, 400] }, B: { at: [500, 400] } }, titles: {}, details: {}, regions: {},
  }));
  fs.writeFileSync(path.join(dir, "passages.json"), JSON.stringify([{ from: "A", to: "B", via: [[350, 400]], mode: "land" }]));
  fs.writeFileSync(path.join(dir, "book-01.json"), JSON.stringify({
    title: "Book One", sources: ["Ch. 1"],
    routes: [
      { name: "Ada", tint: "#8c3a32", note: "Ada goes.", refs: [0], stops: ["A", "B"], visits: [{ id: "ada/a1", place: "A", label: "A", locator: "Ch. 1", note: "Start.", refs: [0] }, { id: "ada/a2", place: "B", label: "B", locator: "Ch. 1", note: "End.", refs: [0] }] },
      { name: "Ben", tint: "#2c5f7c", note: "Ben goes.", refs: [0], stops: ["B", "A"], visits: [{ id: "ben/b1", place: "B", label: "B", locator: "Ch. 1", note: "Start.", refs: [0] }, { id: "ben/b2", place: "A", label: "A", locator: "Ch. 1", note: "End.", refs: [0] }] },
    ],
  }));
  const ropes = require("../engine/spec").compile({ spec: path.join(dir, "map.json") }).worlds[0];
  const { owners, structures } = ropes.geography, travellers = ropes.books.flatMap((b) => b.routes.map((r) => r.name));
  assert.ok(owners.length > 1 && owners.every((n) => travellers.includes(n)));
  assert.ok(structures.some((s) => s.of?.length > 1) && structures.every((s) => !s.of || s.of.every((n) => owners[n])));
});
test("the scene of one stop is lit only while the reader stands there, or on the full route", () => {
  const { lit } = require("../atlas/journeys");
  const at = (...ids) => ids.map((id) => ({ id })), ada = { name: "Ada", _origIdx: 3, visits: at("ada/one", "ada/two") }, ben = { name: "Ben", _origIdx: 5, visits: at("ben/one") };
  assert.deepEqual(lit([ada], 3, 1), ["Ada", "ada/two"]);
  assert.deepEqual(lit([ada], 3, -1), ["Ada", "ada/one", "ada/two"]);
  assert.deepEqual(lit([ada, ben], 3, 0), ["Ada", "ada/one", "Ben", "ben/one"], "a second journey on show keeps all its scenes");
  assert.deepEqual(lit([], -1, -1), []);
});
test.after(() => made.forEach((dir) => fs.rmSync(dir, { recursive: true, force: true })));

function elevation(part, what) {
  assert.ok(part.structures.length + part.lines.length, `${what} draws nothing`);
  for (const s of part.structures) {
    assert.ok(finite(s.points, 3), `${what}: a shape has bad points`);
    assert.ok(KINDS.includes(s.kind), `${what}: shape kind ${s.kind}`);
    if (s.hatch) assert.ok(HATCHES.includes(s.hatch), `${what}: hatch ${s.hatch}`);
    if (s.tint) assert.match(s.tint, /^#[0-9a-f]{6}$/i, `${what}: tint ${s.tint}`);
  }
  for (const l of part.lines) {
    assert.ok(finite(l.points, 1), `${what}: a line has bad points`);
    assert.ok(!l.kind || LINES.includes(l.kind), `${what}: line kind ${l.kind}`);
    assert.ok(Number.isFinite(l.weight ?? 1) && (l.weight ?? 1) > 0, `${what}: weight ${l.weight}`);
  }
}

test("every part on the contact sheet draws valid elevation data, and every part is on it", () => {
  const source = fs.readFileSync(require.resolve("../tools/kit/sheet.js"), "utf8");
  for (const [name, mod] of [["F", F], ["B", B]]) {
    for (const key of Object.keys(mod).filter((k) => typeof mod[k] === "function" && !["shade", "drawnIn"].includes(k))) {
      assert.match(source, new RegExp(`${name}\\.${key}\\(`), `${name}.${key} is missing from the contact sheet`);
    }
  }
  for (const rows of PLATES) for (const { groups } of rows) for (const { items } of groups) {
    for (const [label, , draw] of items) elevation(K.group(draw(200, 400)), label || "swatches");
  }
});

test("a person can wear every hat and hold everything in every pose, flipped or not", () => {
  for (const pose of Object.keys(F.POSES)) for (const hat of Object.keys(F.HATS)) {
    elevation(F.person(50, 100, { pose, hat, scale: 3 }), `${pose} ${hat}`);
  }
  for (const hold of Object.keys(F.HELD)) for (const flip of [false, true]) {
    elevation(F.person(50, 100, { pose: "hold", hold, flip, scale: 3, dress: "robe", mask: true }), hold);
  }
  const plain = F.person(0, 0, { scale: 1 });
  assert.ok(plain.structures.length <= 3, "a small person is a plain silhouette");
});

test("place moves, scales and mirrors a part", () => {
  const part = K.group(K.shape(K.box(0, -10, 4, 10)), K.line([[0, 0], [4, 0]], 1));
  const moved = K.place(part, 100, 50, { scale: 2, flip: true });
  assert.deepEqual(moved.structures[0].points[1], [92, 30]);
  assert.equal(moved.lines[0].weight, 2);
  assert.throws(() => K.shape([[0, 0], [1, Number.NaN], [2, 2]]), /not a pair of numbers/);
});

test("rooms of a cutaway and a hull are named, inside the drawing and stacked from the ground up", () => {
  const house = B.cutaway(300, 500, { floors: [[1], [0.5, 0.5]], cellar: true, attic: true });
  assert.deepEqual(house.rooms.map((r) => r.name), ["cellar", "0", "1.1", "1.2", "attic"]);
  assert.ok(house.rooms.every((r) => r.left < r.right && r.top < r.y));
  assert.ok(house.rooms[1].y > house.rooms[2].y, "the ground floor is below the first");
  const ship = B.hull(700, 600, { scale: 0.5 });
  assert.equal(ship.rooms.length, 9);
  assert.ok(ship.rooms.every((r) => r.x > 600 && r.x < 800));
});

test("projections put places where they belong and give a true scale", () => {
  const pole = M.polar([500, 480], 400, { edge: 0, up: 180 });
  assert.deepEqual(pole.at(0, 90), [500, 480]);
  const [, y] = pole.at(0, 0);
  assert.equal(y, 880, "with up 180, longitude 0 hangs below the pole");
  assert.ok(pole.at(90, 0)[0] > 500, "east lies anticlockwise round the north pole");
  const india = M.conic([0, 0, 400, 800], [68, 6, 90, 32]);
  const [bx, by] = india.at(72.83, 18.94), [cx, cy] = india.at(88.36, 22.57);
  const miles = Math.hypot(cx - bx, cy - by) / india.unit("mi");
  assert.ok(Math.abs(miles - 1035) < 25, `Bombay to Calcutta is about 1035 miles, not ${Math.round(miles)}`);
  const bar = M.scale(india, 500);
  assert.equal(bar.label, "500 miles");
  assert.ok(bar.width > 0 && bar.width < 400);
});

test("traced coasts, rivers and land parts come out as valid land data", () => {
  const dir = scratch(), file = path.join(dir, "bits.geojson");
  const square = [[10, 10], [20, 10], [20, 20], [10, 20], [10, 10]];
  fs.writeFileSync(file, JSON.stringify({ type: "FeatureCollection", features: [
    { type: "Feature", properties: { name: "Isle" }, geometry: { type: "Polygon", coordinates: [square] } },
    { type: "Feature", properties: { name: "Flow" }, geometry: { type: "LineString", coordinates: [[12, 5], [14, 15], [16, 25]] } },
  ] }));
  const traced = M.trace(file, [0, 0, 18, 30], { reach: 0.1 });
  assert.equal(traced.land.length, 1);
  assert.ok(traced.land[0].every(([lon]) => lon <= 18), "the outline is cut to the bounds");
  const p = M.flat([100, 100, 600, 400], [0, 0, 30, 30]);
  const coast = M.shores(p, traced.land), rivers = M.streams(p, traced.rivers);
  assert.equal(coast.length, 1);
  assert.ok(finite(coast[0], 3) && rivers.every((r) => finite(r, 2)));
  assert.ok(finite(M.path(p, [[1, 1], [15, 15], [29, 2]]), 3));
  assert.ok(M.range([[100, 100], [300, 140]], { rows: 2 }).every((r) => finite(r, 3)));
  assert.ok(finite(M.wood([[0, 0], [100, 0], [100, 100], [0, 100]], [[50, 50, 10]]), 20));
  const town = M.town([700, 480], { cols: 3, rows: 2, skip: ["0,0"], civic: ["1,1"] });
  assert.equal(town.blocks.length, 5);
  assert.equal(town.blocks.filter((b) => b.kind === "civic").length, 1);
  assert.deepEqual(M.panel(952, 0, 1400, 960), [952, 0, 448, 960]);
});

test("a family tree hangs children under their parents, keeps cards apart and reports crossings", () => {
  const rows = [200, 420, 640], family = (tie) => {
    const t = tree({ rows });
    t.person("a", 0, "Old Man", "The first");
    t.person("b", 0, "Old Woman");
    t.person("c", 1, "Elder Child");
    t.person("d", 1, "Younger Child", "Who married late");
    t.person("e", 1, "In-law");
    t.person("f", 2, "Grandchild");
    t.marry("a", "b", ["c", "d"]);
    if (tie) t.link("a", "f", "kin");
    return t;
  };
  const small = tree({ rows });
  ["a", "b"].forEach((id) => small.person(id, 0, "Parent " + id));
  ["c", "d", "e"].forEach((id) => small.person(id, 1, "Child " + id, "Of the house"));
  small.marry("a", "b", ["c", "d", "e"]);
  const one = small.layout(), x = Object.fromEntries(one.nodes.map((n) => [n.id, n.at[0]]));
  assert.ok(Math.abs(one.unions[0].at[0] - (x.c + x.e) / 2) < 1, "the couple stands over the middle of their children");
  assert.ok(one.unions[0].busY > rows[0] && one.unions[0].busY < rows[1]);

  const drawn = family(false).layout();
  const row1 = drawn.nodes.filter((n) => n.generation === 1).sort((p, q) => p.at[0] - q.at[0]);
  row1.slice(1).forEach((n, i) => {
    const a = cardRect(row1[i]), b = cardRect(n);
    assert.ok(b.x - (a.x + a.w) >= 8, `${row1[i].name} and ${n.name} are too close`);
  });
  assert.deepEqual(drawn.crossings, []);
  const tangled = family(true);
  tangled.marry("d", "e", ["f"]);
  assert.match(tangled.layout().crossings.join("\n"), /Old Man to Grandchild (crosses|runs through)/);
  assert.equal(bands(rows, ["One", "Two", "Three"])[1].top, 360);

  const bridged = tree({ rows: [200] });
  bridged.person("x", 0, "X");
  bridged.person("y", 0, "Y");
  bridged.person("z", 0, "Z");
  bridged.marry("x", "z");
  const bridgeLayout = bridged.layout();
  assert.equal(bridgeLayout.unions.length, 1);
  assert.equal(bridgeLayout.unions[0].bridge, true, "non-adjacent same-generation partners bridge through the gutter");
  assert.ok(bridgeLayout.unions[0].at[1] > 200, "gutter bridge sits clear below row 0");
  assert.deepEqual(bridgeLayout.crossings, []);
  assert.throws(() => tree({ rows: [200] }).person("p", 3, "P"), /there is no row 3/);
});

test("the writer validates the bibliography it writes, including unlinked edition references", () => {
  const sheet = { id: "reading", name: "Reading", note: "The witnesses use different editions." };
  const sources = ["https://example.org/", "Iain M. Banks, The Player of Games (1988), Part 2", "The Player of Games · Part 2"];
  assert.deepEqual(faults({ ...sheet, sources }), []);
  assert.deepEqual(faults({ ...sheet, geography: { sources } }), []);
  for (const bad of ["a book", "example.org/book", "javascript:read(), chapter 3", "https://exa mple.org/", 4]) {
    const messages = faults({ ...sheet, sources, geography: { sources: [bad] } });
    assert.equal(messages.length, 1);
    assert.match(messages[0], /^sources:/);
  }
  assert.ok(faults({ ...sheet, sources, geography: { sources: [] } }).length);
});

test("the writer refuses obvious mistakes before anything reaches the disk", () => {
  const sheet = {
    id: "Bad Id", name: "", sources: ["a book"],
    geography: { chart: "elevation" },
    places: { settlements: { Hall: [300, 300], Annex: [303, 302], Moon: [1500, 20] } },
    passages: [{ from: "Hall", to: "Annex" }],
    books: [{ title: "B", sources: ["https://example.org/"], routes: [{ name: "Walk", stops: ["Hall", "Garden"], refs: [3] }] }],
  };
  const wrong = faults(sheet).join("\n");
  for (const want of [/^id:/m, /^name:/m, /^note:/m, /a book is not a web address/, /Moon .* outside the frame/, /Hall and Annex stand on top of each other/,
    /Hall → Annex needs via/, /Walk: there is no source 3/, /Walk: no place called Garden/, /Hall → Garden needs a passage/]) assert.match(wrong, want);
  const dir = path.join(scratch(), "bad");
  assert.throws(() => writeSheet(dir, { ...sheet, scene: F.person(10, 10) }), /The sheet was not written/);
  assert.equal(fs.existsSync(dir), false);
  const tidied = tidy(K.group(K.line([[0, 0], [10, 0]], 0.8), K.line([[10, 0], [20, 0]], 0.8), K.line([[0, 0], [1, 1]], 0.3)));
  assert.equal(tidied.lines.length, 2, "touching strokes are run together");
  assert.equal(tidied.lines[1].minZoom, 1.5, "a speck waits for the close view");
});

test("lean keeps the shapes and spends fewer points on them", () => {
  const { structurePath } = require("../atlas/render/elevation"), P = require("../tools/kit/paths");
  const disc = P.soft(P.circle(100, 100, 5, 12), "#aa3322"), big = P.soft(P.circle(100, 100, 80, 12), "#aa3322"), stroke = P.pen([[0, 0], [30, 8], [60, 0]], 3, { tint: "#221a1c" }), rings = P.strokes([[[0, 0], [9, 0]], [[0, 5], [9, 5]]], 1);
  const long = (part) => part.structures.reduce((n, s) => n + structurePath(s).length, 0), thin = lean(K.group(disc, stroke));
  assert.ok(long(thin) < 0.8 * long(K.group(disc, stroke)));
  for (const [x, y] of thin.structures[0].points) assert.ok(Math.abs(Math.hypot(x - 100, y - 100) - 5) < 0.4, "every point stays on the outline");
  assert.deepEqual(lean(big), big, "a large curve stays a curve");
  assert.deepEqual(lean(rings), rings, "rings joined into one shape stay as they are");
  assert.equal(thin.structures[0].tint, "#aa3322");
});

for (const name of ["red-death", "eighty-days", "middlemarch"]) {
  test(`the ${name} example compiles and stays under its plate limit`, () => {
    const sheet = require(`../examples/kit/${name}.js`);
    const { bytes, limit } = writeSheet(path.join(scratch(), name), sheet);
    assert.equal(limit, LIMIT[sheet.geography.chart] * 1024);
    assert.ok(bytes < limit, `${name}: the plate is ${Math.round(bytes / 1024)} KB`);
    assert.ok(sheet.note.length > 80 && sheet.sources.every((s) => s.startsWith("https://")));
  });
}
