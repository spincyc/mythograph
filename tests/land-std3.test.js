const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { plate } = require("../atlas/cartography");
const base = require("../atlas/render/base");
const terrain = require("../atlas/render/terrain");
const labels = require("../atlas/render/labels");
const { geometry } = require("../engine/geography");
const { library } = require("../tools/data");
const styles = require("../engine/styles").loadStyles().land;
const T = require("../tools/kit/terrain");
const M = require("../tools/kit/map");
const { network, road, drawn } = require("../tools/kit/route");
const { loadSourceGroup } = require("../tools/kit/source");
const { landSheet, writeLand } = require("../tools/kit/sheets/land");

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const bend = (r) => r.slice(1).reduce((s, p, i) => s + dist(r[i], p), 0) / dist(r[0], r.at(-1));

// Two shores with a strait between them, as the review's sheet had.
const north = [[-60, -60], [1460, -60], [1460, 400], [700, 410], [-60, 400]];
const south = [[-60, 500], [700, 490], [1460, 500], [1460, 1020], [-60, 1020]];
const strait = { coast: [north, south] };
const at3 = (land, places = {}) => ({
  ...geometry({ standard: 3, geography: { chart: "land" }, land, places }, "std3"), geography: { chart: "land", standard: 3 },
  id: "std3", name: "Test", title: "Test", author: "Test", assets: {}, styles,
});

test("a coast has bays and capes at several scales and never crosses itself", () => {
  const plain = [[100, 200], [500, 150], [900, 220], [1000, 600], [600, 800], [150, 700]];
  for (let seed = 1; seed <= 12; seed++) {
    const c = T.coastline(plain, { seed, rough: 1.2, spits: [{ path: [[1000, 600], [1060, 660], [1130, 670]], width: 16 }] });
    assert.equal(T.crosses(c), false, `seed ${seed}`);
    assert.ok(bend([...c, [c[0][0] + 1, c[0][1]]]) > 0 && c.length > 120, `seed ${seed} has ${c.length} points`);
    const long = (line) => line.reduce((s, p, i) => s + dist(p, line[(i + 1) % line.length]), 0);
    assert.ok(long(c) > long(plain) * 1.15, `seed ${seed} is too smooth`);
  }
  assert.deepEqual(T.coastline(plain, { seed: 4 }), T.coastline(plain, { seed: 4 }));
});

test("rivers wander, reach the water, and are faulted when they do not", () => {
  const on = T.ground(strait), points = [[300, 120], [420, 200], [380, 300], [440, 404]];
  const r = T.river(points, { on, seed: 3 });
  assert.ok(bend(r) > bend(points) + 0.04, `${bend(r)} against ${bend(points)}`);
  assert.ok(on.shore(r.at(-1)).far < 4);
  assert.deepEqual(T.groundFaults({ ...strait, rivers: [r] }), []);
  // The review's bad rivers: a canal, one that stops in a field, and one that climbs a range.
  assert.match(T.groundFaults({ ...strait, rivers: [[[300, 120], [340, 260], [380, 404]]] }).join(), /straight as a canal/);
  assert.match(T.groundFaults({ ...strait, rivers: [r.slice(0, Math.floor(r.length / 2))] }).join(), /ends on dry land/);
  const over = { ...strait, rivers: [r], ridges: [[[250, 250], [520, 250]]] }, faults = T.groundFaults(over);
  assert.match(faults.join(), /runs over a range/);
  const [x, y] = faults[0].match(/range at (\d+\.?\d*),(\d+\.?\d*)/).slice(1).map(Number);
  assert.deepEqual(T.groundFaults(over, { gorges: [[x, y, 60]] }), []);
});

test("a range that runs north and south is staggered and stays inside the frame", () => {
  const ridges = [[[500, 40], [506, 240], [496, 460], [502, 700], [500, 930]], [[1380, 300], [1384, 600]]];
  const land = { coast: [[[-60, -60], [1460, -60], [1460, 1020], [-60, 1020]]], ridges };
  const all = terrain.prepare(at3(land), { maxLod: 0 }).peaks, peaks = all.filter((p) => p[0] < 700);
  // The fault on the old sheets: the same glyph stamped over itself all the way down.
  const clones = (list) => list.filter((a) => list.some((b) => b !== a && a[3] === b[3] && Math.abs(a[0] - b[0]) < 6 && Math.abs(a[1] - b[1]) < 26 * Math.max(a[2], b[2]))).length / list.length;
  const before = terrain.prepare({ ...at3(land), geography: { chart: "land" } }, { maxLod: 0 }).peaks.filter((p) => p[0] < 700);
  assert.ok(clones(before) > 0.2, "the old drawing stacks clones");
  assert.ok(clones(peaks) < 0.04, `${clones(peaks)} of the peaks repeat a neighbour`);
  const xs = peaks.map((p) => p[0]);
  assert.ok(Math.max(...xs) - Math.min(...xs) > 40, "the range has width");
  assert.ok(new Set(peaks.map((p) => p[3])).size >= 5, "the peaks vary");
  for (const [x, , size] of all) assert.ok(x + 12 * size < 1394, `a peak at ${x} leaves the frame`);
});

test("a leg follows a drawn road, and a walk across a strait is a fault", () => {
  const on = T.ground(strait), high = road([[100, 200], [600, 120], [1100, 220]], { on, kind: "road" });
  const net = network({ on, roads: [{ name: "High Road", kind: "road", points: high }] });
  const via = net.way([100, 200], [1100, 220], "land"), line = drawn([100, 200], via, [1100, 220]);
  assert.ok(line.every((p) => base.closestOnPoly(high, ...p, false).dist < 9));
  assert.deepEqual(net.faults([{ from: [100, 200], to: [1100, 220], mode: "land", via }]), []);
  assert.match(net.faults([{ from: [100, 200], to: [1100, 220], mode: "land", via: [[600, 330]] }])[0].text, /leaves High Road/);
  // conn-030 of the review: a journey by land drawn straight over the strait.
  const [wet] = net.faults([{ from: [700, 300], to: [700, 600], mode: "land", via: [[700, 450]] }]);
  assert.equal(wet.kind, "land leg in water");
  assert.ok(wet.long > 60);
  assert.equal(net.faults([{ from: [300, 200], to: [900, 200], mode: "sea", via: [[600, 200]] }])[0].kind, "ship on land");
  // A ferry that is drawn may be used.
  const lane = { kind: "sealane", points: [[700, 404], [704, 450], [700, 494]] }, ferry = network({ on, roads: [lane] });
  assert.deepEqual(ferry.faults([{ from: [700, 300], to: [700, 600], mode: "land", via: ferry.way([700, 300], [700, 600], "land") }]), []);
});

test("names leave the coast, titles follow their range, and nothing at rest is under 11", () => {
  const places = {
    settlements: { "Long Haven": { at: [700, 411], offset: [9, 4] }, Upper: { at: [400, 200], offset: [9, 4] } },
    titles: { "The Spine": { at: [900, 200], size: 14, kind: "range", along: [[800, 120], [840, 200], [820, 300]] } },
  };
  const map = at3(strait, places), geom = terrain.prepare(map, { maxLod: 0 }), ground = geom.roadGeoms._ground;
  const haven = labels.layout(styles.parchment, map.places, undefined, 1, { roads: geom.roadGeoms, peaks: geom.peaks, trees: geom.trees }).settlements.find((s) => s.name === "Long Haven");
  const old = [709, 405, 709 + haven.label.lb[2] - haven.label.lb[0], 416];
  assert.ok(labels.inkUnder({ shore: ground.shore }, old) > 20, "the old place is on the coast");
  assert.ok(labels.inkUnder({ shore: ground.shore }, haven.label.lb) < 20, "the new place is not");
  for (const style of ["parchment", "relief", "ink"]) {
    const drawing = plate(map, style);
    assert.match(drawing.labels, /<textPath/);
    for (const [, size] of drawing.labels.matchAll(/font-size[=:]"?([\d.]+)/g)) assert.ok(+size >= 11, `${style} sets type at ${size}`);
  }
  assert.throws(() => geometry({ geography: { chart: "land" }, land: strait, places: { titles: places.titles } }, "old"), /along/);
});

test("pins keep to the projection, and a drawing that contradicts the text is named", () => {
  const p = M.flat([0, 0, 1400, 960], [0, 40, 20, 52]), places = [{ id: "a", name: "A", real_geo: { lon: 5, lat: 45 } }];
  const plain = M.pins(p, places).at.a, moved = M.pins(p, places, { nudge: { a: [6, 0] } });
  assert.equal(moved.at.a[0], Math.round((plain[0] + 6) * 10) / 10);
  assert.equal(moved.moved[0].name, "A");
  assert.throws(() => M.pins(p, places, { nudge: { a: [60, 0] } }), /moved 60 units/);
  const at = { a: [100, 100], b: [200, 100], c: [300, 100], d: [900, 100] };
  assert.deepEqual(M.contradictions([{ from_id: "a", to_id: "b", bearing: "E" }], at), []);
  assert.match(M.contradictions([{ from_id: "a", to_id: "b", bearing: "W" }], at)[0], /180 degrees/);
  const far = [["a", "b"], ["b", "c"], ["c", "d"]].map(([from_id, to_id]) => ({ from_id, to_id, distance: 5, unit: "day" }));
  assert.match(M.contradictions(far, at)[0], /6.0 times as long/);
});

// An invented campaign: six counts out, five back.
function campaign(change = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "land-std3-")), dir = path.join(root, "grey-host");
  fs.mkdirSync(path.join(dir, "sheets"), { recursive: true });
  const put = (file, doc) => fs.writeFileSync(path.join(dir, file), JSON.stringify({ version: 2, ...doc }));
  const refs = ["gh-ch01"], names = { carrow: "Carrow", ford: "Tansel Ford", ormsby: "Ormsby", hask: "Hask", mill: "The Mill", vashenk: "Vashenk", perrin: "Perrin" };
  const stops = [["carrow", 120000], ["ford", 104000], ["ormsby", 88000], ["hask", 70000], ["mill", 56000], ["vashenk", 41000], ["perrin", 30000]].slice(0, change.stops || 7);
  put("manifest.json", { group: "grey-host", title: "The Grey Host", author: "A. Writer", category: "History", volumes: [{ work_id: "grey", title: "The Grey Host", author: "A. Writer", order: 1, year: 1901, units: [{ unit: "ch01", label: "Ch. 1", cite_id: "gh-ch01" }] }], sheets: [{ sheet_id: "grey-host", chart: "land", name: "The March", file: "sheets/grey-host.json" }] });
  put("citations.json", { sources: { "gh-ch01": "A. Writer, The Grey Host (Example Press, 1901), Ch. 1" } });
  put("entities.json", { entities: [{ id: "host", name: "The Grey Host" }], unions: [], relationships: [] });
  put("chronology.json", { events: [] });
  put("structures.json", {});
  put("scenes.json", { scenes: [] });
  put("geography.json", {
    theaters: [{ id: "marches", name: "The Marches" }], regions: [], named_roads: [], named_features: [{ id: "sea", name: "Cold Sea", kind: "sea", theater_id: "marches", refs }],
    places: Object.entries(names).map(([id, name]) => ({ id, name, kind: "city", theater_id: "marches", estimated: true, visited_in_text: true, note: "Invented.", refs })),
    connections: Object.keys(names).slice(1).map((id, i) => ({ id: "c" + i, from_id: Object.keys(names)[i], to_id: id, mode: "land" })),
  });
  put("itineraries.json", { itineraries: [{ id: "grey/host", work_id: "grey", traveler_ids: ["host"], name: "The Grey Host", major: true, time: "Winter", note: "Out.", refs, visits: stops.map(([place_id, value], i) => ({ id: `host/stop-${i + 1}`, seq: i + 1, place_id, label: "Stop", locator: "Ch. 1", note: "Invented.", refs, count: { value } })) }] });
  put("sheets/grey-host.json", { sheet_id: "grey-host", group: "grey-host", title: "The Grey Host", name: "The March", author: "A. Writer", category: "History", note: "Invented.", sources: refs, all_estimated: true, scope: { theater_ids: ["marches"], place_ids: Object.keys(names) }, books: [{ work_id: "grey", title: "The Grey Host", limits: "Invented.", routes: [{ itinerary_id: "grey/host" }] }] });
  const group = loadSourceGroup("grey-host", { sourcesDir: root });
  const at = { carrow: [150, 640], ford: [360, 560], ormsby: [540, 640], hask: [720, 560], mill: [900, 640], vashenk: [1200, 560], perrin: [1040, 820] };
  const layout = { ground: { coast: [south] }, at, features: { sea: { at: [700, 300], size: 20 } }, march: { unit: "men", columns: [{ from: "host/stop-1", to: `host/stop-${stops.length}` }] }, block: { at: [60, 60], width: 250 }, scale: "The stages are not spaced to scale", ...change.layout };
  const built = landSheet(group, "grey-host", layout);
  return { root, built, done: () => fs.rmSync(root, { recursive: true }) };
}

test("a march is drawn on one scale and needs five counts", () => {
  const { root, built, done } = campaign();
  try {
    assert.deepEqual(built.report.faults, []);
    assert.equal(built.map.standard, 3);
    assert.ok(built.places.titles["120,000 at Carrow"] && built.places.titles["30,000 at Perrin"]);
    const { worlds } = library({ spec: writeLand(path.join(root, "out"), built), vectorOnly: true });
    assert.equal(worlds[0].geography.standard, 3);
    // The band is as wide as its count at both ends, and the key is drawn at the same scale.
    const key = built.geography.structures.filter((s) => s.kind === "facet" && s.points.length === 4 && Math.abs(Math.abs(s.points[0][0] - s.points[1][0]) - 40) < 0.2 && s.points[0][0] < 100);
    const tall = key.map((s) => Math.max(...s.points.map((p) => p[1])) - Math.min(...s.points.map((p) => p[1]))).sort((a, b) => b - a);
    assert.ok(Math.abs(tall[0] - (100000 / 120000) * 44) < 0.3, `100,000 men are ${tall[0]} units`);
    assert.ok(Math.abs(tall[0] / tall[1] - 100000 / 30000) < 0.1);
  } finally { done(); }
  const few = campaign({ stops: 4 });
  few.done();
  assert.match(few.built.report.faults.join(), /has 4 counts from the text. A march needs at least 5/);
});

test("the story at rest has 4 to 7 captions, and no panel lies on it", () => {
  const captions = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`host/stop-${i + 1}`, `Turn ${i + 1}`]));
  const story = (n, more) => { const c = campaign({ layout: { march: undefined, story: { from: "host/stop-1", to: "host/stop-6", key: "The host", captions: captions(n) }, ...more } }); c.done(); return c.built; };
  const good = story(4);
  assert.deepEqual(good.report.faults, []);
  assert.equal(good.report.numbers.captions, 4);
  assert.match(story(2).report.faults.join(), /has 2 captions. Give it 4 to 7/);
  assert.match(story(4, { block: { at: [420, 540], width: 250 } }).report.faults.join(), /covers part of the story/);
});

test("a place of another world stands in its own inset, never in the sea", () => {
  const inset = { title: "The Moon", box: [1180, 60, 150, 120], ground: "void", at: { perrin: [1230, 130] } };
  const good = campaign({ layout: { march: undefined, insets: [inset] } });
  good.done();
  assert.deepEqual(good.built.report.faults, []);
  assert.match(good.built.passages.find((p) => p.to === "Perrin").break, /between the map and the inset “The Moon”/);
  assert.deepEqual(good.built.places.settlements.Perrin.at, [1230, 130]);
  const bad = campaign({ layout: { march: undefined, insets: [{ ...inset, at: { perrin: [900, 200] } }] } });
  bad.done();
  assert.match(bad.built.report.faults.join(), /Perrin belongs to the inset "The Moon" but stands outside it/);
});

test("a sheet without standard 3 is drawn as it was", () => {
  const land = { ...strait, ridges: [[[300, 100], [300, 300]]], rivers: [[[500, 100], [520, 400]]], forests: [[[800, 100], [1000, 100], [1000, 300], [800, 300]]] };
  const geom = terrain.prepare({ ...at3(land), geography: { chart: "land" } }, { maxLod: 0 });
  assert.equal(geom.roadGeoms._ground, undefined);
  assert.ok(!geom.fine);
  assert.ok(terrain.prepare(at3(land), { maxLod: 0 }).fine);
});
