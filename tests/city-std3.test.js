// The city kit: a town grown from a few points has to follow what those points fix,
// and must not fall back into a grid of equal blocks, which is what it replaces.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { city, STYLES, geometry } = require("../tools/kit/city");
const { citySheet, writeCity } = require("../tools/kit/sheets/city");
const { town } = require("../tools/kit/map");
const { smooth } = require("../tools/kit/shapes");
const { loadSourceGroup } = require("../tools/kit/source");
const { compile } = require("../tools/data");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const { review } = require("../tools/review");
const cartography = require("../atlas/cartography");
const { inside, signed, frame, toLine, lengthOf, pointAt } = geometry;

const loop = (points) => smooth([...points, points[0]], 24).slice(0, -1);
const spec = (more = {}) => ({
  seed: 9, style: "medieval", wall: { line: loop([[400, 300], [640, 200], [900, 230], [1010, 430], [930, 640], [660, 720], [430, 610], [360, 450]]), ditch: { width: 10 } },
  water: [{ id: "river", line: [[300, 380], [560, 440], [800, 400], [1100, 480]], width: 18 }],
  gates: [{ id: "north", at: [650, 205], road: [[650, 100], [630, -20]] }, { id: "south", at: [650, 720], road: [[640, 850], [650, 980]] }],
  squares: [{ id: "market", at: [660, 540], size: [60, 40], kind: "market" }],
  streets: [{ id: "high", line: ["north", [670, 330], [650, 470], "market", "south"] }, { id: "mill", line: ["market", [800, 560], [900, 500]] }],
  quarters: [{ id: "old", at: [600, 560], kind: "tenement" }, { id: "upper", at: [700, 300], kind: "mixed" }, { id: "lords", at: [880, 330], kind: "estate", r: 80 }],
  landmarks: [{ id: "minster", at: [560, 330], kind: "church" }, { id: "keep", at: [820, 620], kind: "keep" }], ...more,
});
// How much the blocks of a town differ in size, and in the way they lie.
function variety(outlines) {
  const sizes = outlines.map((p) => Math.abs(signed(p))), mean = sizes.reduce((a, b) => a + b) / sizes.length, spread = Math.sqrt(sizes.reduce((s, a) => s + (a - mean) ** 2, 0) / sizes.length) / mean;
  const turns = new Set(outlines.map((p) => { const { u } = frame(p); return Math.round((((Math.atan2(u[1], u[0]) * 180) / Math.PI + 360) % 90) / 6); }));
  return { spread, turns: turns.size };
}

test("blocks differ in size and direction, and a stamped grid would not pass", () => {
  const plan = city(spec()), v = variety(plan.blocks.map((b) => b.pts)), old = variety(town([700, 480], { cols: 14, rows: 12 }).blocks.map((b) => b.points));
  assert.ok(plan.blocks.length > 150 && plan.blocks.length < 520, `${plan.blocks.length} blocks`);
  assert.ok(v.spread > 0.3 && v.turns >= 6, `spread ${v.spread}, ${v.turns} directions`);
  assert.ok(!(old.spread > 0.3 && old.turns >= 6), "the measure has to fail the grid it was made against");
});

test("no block stands in the river, on a street, on a square or outside the wall", () => {
  for (const style of Object.keys(STYLES)) {
    const plan = city(spec({ style }));
    for (const b of plan.blocks) for (const p of [...b.pts, b.c]) {
      assert.ok(inside(plan.rim, p), `${style}: a block leaves the town at ${p}`);
      assert.ok(toLine(p, plan.water[0].line).d >= plan.water[0].width / 2 - 1.2, `${style}: a block stands in the river at ${p}`);
      for (const s of plan.streets) if (!inside(plan.squares[0].outline, p)) assert.ok(toLine(p, s.line).d >= 0.6, `${style}: a block stands in ${s.id} at ${p}`);
    }
    for (const b of plan.blocks) assert.ok(!inside(plan.squares[0].outline, b.c), `${style}: a block fills the market`);
  }
});

test("building thins toward the wall", () => {
  const plan = city(spec({ quarters: [] })), far = (b) => Math.hypot(b.c[0] - plan.heart[0], b.c[1] - plan.heart[1]), sorted = [...plan.blocks].sort((a, b) => far(a) - far(b)), third = Math.floor(sorted.length / 3), mean = (list) => list.reduce((s, b) => s + b.d, 0) / list.length;
  assert.ok(mean(sorted.slice(0, third)) > mean(sorted.slice(-third)) + 0.15);
});

test("the same points give the same town", () => {
  assert.equal(JSON.stringify(city(spec()).draw()), JSON.stringify(city(spec()).draw()));
  assert.notEqual(JSON.stringify(city(spec()).draw()), JSON.stringify(city(spec({ seed: 10 })).draw()));
});

test("a walk uses gates and bridges, and there is none without them", () => {
  const plan = city(spec()), way = plan.walk([650, 900], "minster");
  assert.ok(way.length > 3);
  let wet = 0;
  for (let s = 0, l = lengthOf(way); s < l; s += 1.5) {
    const { at } = pointAt(way, s);
    if (toLine(at, plan.water[0].line).d < plan.water[0].width / 2 - 2) { wet++; assert.ok(plan.bridges.some((b) => Math.hypot(b.at[0] - at[0], b.at[1] - at[1]) < b.length), `the walk wades at ${at}`); }
    if (toLine(at, plan.rim, true).d < 2) assert.ok(plan.gates.some((g) => Math.hypot(g.at[0] - at[0], g.at[1] - at[1]) < 14), `the walk goes through the wall at ${at}`);
  }
  assert.ok(wet > 0, "the minster is across the river");
  const shut = city(spec({ gates: [], streets: [{ id: "mill", line: [[660, 560], [800, 560]] }] }));
  assert.equal(shut.walk([650, 900], "market"), null);
  assert.ok(plan.walk([420, 405], [980, 440], { by: "water" }));
});

test("the plan says what contradicts itself", () => {
  const bad = city(spec({ landmarks: [{ id: "mill", at: [560, 440], kind: "hall" }], streets: [{ id: "lost", line: ["market", [1100, 600]] }] })).faults.join("\n");
  assert.match(bad, /mill stands in the water/);
  assert.match(bad, /lost goes through the wall .* no gate/);
  assert.deepEqual(city(spec()).faults, []);
  assert.throws(() => city(spec({ style: "baroque" })), /no style "baroque"/);
  assert.throws(() => city(spec({ quarters: [{ id: "x", at: [600, 500], kind: "slum" }] })), /no kind "slum"/);
  assert.throws(() => city(spec({ streets: [{ id: "x", line: ["market", "nowhere"] }] })), /nothing called "nowhere"/);
});

test("street names lie along their streets in readable type", () => {
  const plan = city(spec({ streets: spec().streets.map((s) => ({ ...s, name: s.id === "high" ? "High Street" : "Mill Lane" })), quarters: spec().quarters.map((q) => ({ ...q, name: q.id + " ward" })) })), { titles, missing } = plan.titles();
  assert.deepEqual(missing, []);
  for (const [name, id] of [["High Street", "high"], ["Mill Lane", "mill"]]) for (const p of titles[name].along) assert.ok(toLine(p, plan.streets.find((s) => s.id === id).line).d < 8, `${name} leaves its street`);
  for (const t of Object.values(titles)) assert.ok(t.size >= 11);
});

test("by night the lamps are lit points on the streets", () => {
  const plan = city(spec()), { structures } = plan.draw({ night: true }), lamps = structures.find((s) => s.tint === "#fff3cf");
  assert.ok(lamps, "lamps are drawn");
  for (const p of lamps.points) assert.ok(Math.min(...plan.streets.map((s) => toLine(p, s.line).d), ...plan.gates.map((g) => Math.hypot(g.at[0] - p[0], g.at[1] - p[1])), toLine(p, plan.squares[0].outline, true).d) < 8, `a lamp stands in a house at ${p}`);
  // A library plate has no see-through paint, so the light has to be plain colour.
  assert.ok(structures.every((s) => !["glow", "shade"].includes(s.kind)));
});

// ---- from sources ----
const ref = { note: "As the text says.", locator: "Ch. 1", refs: ["c1"] };
function group(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "mythograph-city-")), dir = path.join(root, "vale");
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const put = (file, doc) => { fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true }); fs.writeFileSync(path.join(dir, file), JSON.stringify(doc)); };
  const names = { north: "North Gate", south: "South Gate", market: "Corn Market", minster: "The Minster", keep: "The Keep" }, stops = ["south", "market", "keep", "minster", "north"];
  put("manifest.json", { version: 2, group: "vale", volumes: [{ work_id: "w1", title: "The Vale", order: 1, units: [{ unit: "u1", label: "Ch. 1", cite_id: "c1" }] }], sheets: [{ sheet_id: "vale-city", file: "sheets/city.json" }] });
  put("citations.json", { version: 2, sources: { c1: "A. Surveyor, The Vale (invented, 2026), Ch. 1" } });
  put("entities.json", { version: 2, houses: [], entities: [{ id: "ada", name: "Ada" }], unions: [], relationships: [] });
  put("geography.json", { version: 2, theaters: [], regions: [{ id: "old", name: "Old Ward", theater_id: "t", place_ids: [] }], places: Object.entries(names).map(([id, name]) => ({ id, name, theater_id: "t", kind: "landmark", ...ref })), named_features: [{ id: "river", name: "River Vale", kind: "river", theater_id: "t" }], named_roads: [{ id: "high", name: "High Street", kind: "road", theater_id: "t" }], connections: stops.slice(1).map((to, i) => ({ id: "leg-" + i, from_id: stops[i], to_id: to, directed: false, mode: "land" })) });
  put("itineraries.json", { version: 2, itineraries: [{ id: "w1/ada", work_id: "w1", traveler_ids: ["ada"], name: "Ada", refs: ["c1"], visits: stops.map((id, i) => ({ id: "ada/v" + i, place_id: id, label: names[id], ...ref })) }] });
  put("scenes.json", { version: 2, scenes: [] });
  put("chronology.json", { version: 2, events: [] });
  put("structures.json", { version: 2 });
  put("sheets/city.json", { version: 2, sheet_id: "vale-city", group: "vale", title: "The Vale", name: "Valeford", author: "A. Surveyor", category: "Specimen", note: "An invented town.", sources: ["c1"], scope: { theater_ids: ["t"], place_ids: Object.keys(names), settlement_place_ids: Object.keys(names) }, books: [{ work_id: "w1", routes: [{ itinerary_id: "w1/ada" }] }] });
  return { root, source: loadSourceGroup("vale", { sourcesDir: root }) };
}
const layout = (more) => ({ city: spec(), block: { at: [40, 60], width: 230 }, compass: { at: [1300, 120] }, ...more });

test("citySheet builds a sheet that compiles, within the weight of a plate, by day and by night", (t) => {
  const { root, source } = group(t);
  for (const night of [false, true]) {
    const built = citySheet(source, "vale-city", layout({ night }));
    assert.deepEqual(built.report.faults, []);
    const world = compile({ spec: writeCity(path.join(root, night ? "night" : "day"), built) }).worlds[0], bytes = Buffer.byteLength(renderThumbSVG(world));
    assert.equal(world.geography.standard ?? built.map.standard, 3);
    assert.ok(bytes < plateLimit(world), `the plate takes ${bytes} bytes`);
    assert.equal(Boolean(built.geography.night), night);
    for (const style of Object.keys(world.styles)) assert.match(cartography.plate({ ...world, assets: { grain: "", font: "" } }, style).ground, /<path/, style);
    assert.deepEqual(review(world).filter((f) => f.level === "must").map((f) => `${f.kind}: ${f.what}`), []);
    for (const name of ["River Vale", "High Street", "Old Ward"]) assert.ok(built.places.titles[name], `${name} is not on the plan`);
    // Each leg bends with the streets.
    assert.ok(built.passages.every((p) => p.via?.length), "a leg runs straight through the houses");
  }
});

test("the layout may not name what no source knows", (t) => {
  const { source } = group(t), named = spec();
  named.quarters[0].name = "Thieves’ Den";
  assert.throws(() => citySheet(source, "vale-city", layout({ city: named })), /takes the name from there/);
  const built = citySheet(source, "vale-city", layout());
  assert.ok(!Object.keys(built.places.titles).some((name) => /lords|upper|mill/i.test(name)), "an id was printed as a name");
});
