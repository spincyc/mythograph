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
const { landSheet, writeLand, numbersIn } = require("../tools/kit/sheets/land");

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

test("a range that runs up the page is a file of massifs and not one wall", () => {
  // The review saw a caterpillar: one crest, as wide as a pen stroke, from top to bottom.
  const across = ({ ridges }) => { const xs = ridges.flat().map((p) => p[0]); return Math.max(...xs) - Math.min(...xs); };
  for (let seed = 1; seed <= 6; seed++) {
    const north = T.range([[500, 100], [505, 300], [498, 520]], { seed }), east = T.range([[200, 300], [420, 306], [640, 298]], { seed });
    assert.ok(across(north) > 34, `seed ${seed} is ${across(north)} wide`);
    for (const { ridges, hills } of [north, east]) {
      assert.ok(ridges.length > 5 && hills.length > 8, `seed ${seed} has ${ridges.length} crests and ${hills.length} hills`);
      assert.ok([...ridges, ...hills].flat(2).every(Number.isFinite));
    }
    // It still keeps to its line, and leaves a pass open.
    assert.ok(north.ridges.flat().every(([x]) => Math.abs(x - 501) < 60), `seed ${seed} strays`);
    const open = T.range([[500, 100], [505, 300], [498, 520]], { seed, passes: [[503, 300, 24]] });
    assert.ok(open.ridges.flat().every((p) => dist(p, [503, 300]) >= 24));
  }
  assert.deepEqual(T.range([[1, 1], [90, 40]], { seed: 2 }), T.range([[1, 1], [90, 40]], { seed: 2 }));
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

test("a relation of an unknown place, or one that cannot be read, is a fault and not a silence", () => {
  const at = { a: [100, 100], b: [200, 100], c: [300, 100] }, say = (r, more) => M.contradictions([].concat(r), at, more).join("\n");
  assert.match(say({ from_id: "a", to_id: "atlantis", bearing: "E" }), /"atlantis", and there is no such place/);
  // A place that the sources have and this sheet leaves out is no fault.
  assert.equal(say({ from_id: "a", to_id: "z", bearing: "E" }, { names: { z: "Zell" } }), "");
  for (const bearing of ["e", "E", "East", "east", " E "]) assert.equal(say({ from_id: "a", to_id: "b", bearing }), "", bearing);
  for (const bearing of ["w", "west", "North-West", "nnw"]) assert.match(say({ from_id: "a", to_id: "b", bearing }), /should lie/, bearing);
  assert.match(say({ from_id: "a", to_id: "b", bearing: "left" }), /which is no bearing/);
  assert.match(say({ from_id: "a", to_id: "b", distance: "far" }), /no number above 0/);
  assert.match(say({ from_id: "a", to_id: "b" }), /neither a bearing nor a distance/);
  // Two distances can already disagree. One alone is reported as untested.
  assert.match(say([{ from_id: "a", to_id: "b", distance: 10, unit: "miles" }, { from_id: "b", to_id: "c", distance: 90, unit: "mile" }]), /9.0 times as long/);
  const notes = [];
  say({ from_id: "a", to_id: "b", distance: 10 }, { notes });
  assert.match(notes[0], /only distance in miles/);
});

test("numbers are read in figures and in words", () => {
  const of = (t) => [...numbersIn(t)];
  assert.deepEqual(of("7 million dead"), [7e6]);
  assert.deepEqual(of("A hundred and twenty thousand men, of whom forty-two came back"), [120000, 42]);
  assert.deepEqual(of("120,000 on 3 November 1812"), [120000, 3, 1812]);
  assert.deepEqual(of("two and three"), [2, 3]);
  assert.deepEqual(of("the one who stayed for hundreds of nights"), []);
});

// An invented campaign: six counts out, five back.
function campaign(change = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "land-std3-")), dir = path.join(root, "grey-host");
  fs.mkdirSync(path.join(dir, "sheets"), { recursive: true });
  const put = (file, doc) => fs.writeFileSync(path.join(dir, file), JSON.stringify({ version: 2, ...doc }));
  const refs = ["gh-ch01"], names = { carrow: "Carrow", ford: "Tansel Ford", ormsby: "Ormsby", hask: "Hask", mill: "The Mill", vashenk: "Vashenk", perrin: "Perrin" };
  const stops = [["carrow", 120000], ["ford", 104000], ["ormsby", 88000], ["hask", 70000], ["mill", 56000], ["vashenk", 41000], ["perrin", 30000]].slice(0, change.stops || 7);
  const visits = stops.map(([place_id, value], i) => ({ id: `host/stop-${i + 1}`, seq: i + 1, place_id, label: "The host halts", locator: "Ch. 1", note: `${value.toLocaleString("en")} men stand at ${names[place_id]}.`, refs, count: { value } }));
  change.visits?.(visits);
  put("manifest.json", { group: "grey-host", title: "The Grey Host", author: "A. Writer", category: "History", volumes: [{ work_id: "grey", title: "The Grey Host", author: "A. Writer", order: 1, year: 1901, units: [{ unit: "ch01", label: "Ch. 1", cite_id: "gh-ch01" }] }], sheets: [{ sheet_id: "grey-host", chart: "land", name: "The March", file: "sheets/grey-host.json" }] });
  put("citations.json", { sources: { "gh-ch01": "A. Writer, The Grey Host (Example Press, 1901), Ch. 1" } });
  put("entities.json", { entities: [{ id: "host", name: "The Grey Host" }], unions: [], relationships: [] });
  put("chronology.json", { events: [{ id: "ev-mill", name: "Battle at the Mill", calendar_date: "3 November", place_ids: ["mill"], note: "The two armies meet on 3 November.", locator: "Ch. 1", refs }, { id: "ev-bare", name: "A rumour", note: "Nobody knows.", refs: [] }] });
  put("structures.json", {});
  put("scenes.json", { scenes: [] });
  put("geography.json", {
    theaters: [{ id: "marches", name: "The Marches" }, { id: "moon", name: "The Moon" }], regions: [], named_roads: [], named_features: [{ id: "sea", name: "Cold Sea", kind: "sea", theater_id: "marches", refs }],
    places: Object.entries(names).map(([id, name]) => ({ id, name, kind: (id === "perrin" && change.kind) || "city", theater_id: (id === "perrin" && change.theater) || "marches", estimated: true, visited_in_text: true, note: "Invented.", refs })),
    connections: Object.keys(names).slice(1).map((id, i) => ({ id: "c" + i, from_id: Object.keys(names)[i], to_id: id, mode: "land" })),
  });
  put("itineraries.json", { itineraries: [{ id: "grey/host", work_id: "grey", traveler_ids: ["host"], name: "The Grey Host", major: true, time: "Winter", note: "Out.", refs, visits }] });
  put("sheets/grey-host.json", { sheet_id: "grey-host", group: "grey-host", title: "The Grey Host", name: "The March", author: "A. Writer", category: "History", note: "Invented.", sources: refs, all_estimated: true, scope: { theater_ids: ["marches", ...(change.theater ? [change.theater] : [])], place_ids: Object.keys(names) }, books: [{ work_id: "grey", title: "The Grey Host", limits: "Invented.", routes: [{ itinerary_id: "grey/host" }] }] });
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

const faultsOf = (change) => { const c = campaign(change); c.done(); return c.built.report.faults.join("\n"); };

test("every count of a march is a number that its note gives", () => {
  // The review let a host grow from 30,000 to 300,000 on its way home.
  assert.match(faultsOf({ visits: (v) => { v[6].count.value = 300000; v[6].note = "300,000 men stand at Perrin."; } }), /grows from 41,000 at Vashenk to 300,000 at Perrin/);
  assert.equal(faultsOf({ visits: (v) => { v[6].count = { value: 52000, why: "with the corps of the north" }; v[6].note = "The corps of the north has joined them, and 52,000 men stand at Perrin."; } }), "");
  assert.match(faultsOf({ visits: (v) => { v[3].count.value = 90; } }), /count at Hask is 90, and the note of host\/stop-4 does not give that number/);
  assert.equal(faultsOf({ visits: (v) => { v[3].note = "Seventy thousand men are left at Hask."; } }), "", "a note may give it in words");
  // The layout may give the counts, as the sources have no field for them. They are judged alike.
  const counts = (more) => faultsOf({ visits: (v) => v.forEach((k) => delete k.count), layout: { march: { columns: [{ from: "host/stop-1", to: "host/stop-7" }], counts: { ...Object.fromEntries([120000, 104000, 88000, 70000, 56000, 41000].map((value, i) => [`host/stop-${i + 1}`, { value }])), ...more } } } });
  assert.equal(counts(), "");
  assert.match(counts({ "host/stop-6": { value: 90 } }), /count at Vashenk is 90/);
  assert.match(counts({ "host/stop-77": { value: 90 } }), /march.counts names "host\/stop-77"/);
  assert.match(faultsOf({ visits: (v) => { v[3].refs = []; } }), /count at Hask rests on host\/stop-4, which cites nothing/);
  assert.match(faultsOf({ visits: (v) => { v[3].count.source = "ev-nowhere"; } }), /which the sources do not have/);
  assert.match(faultsOf({ visits: (v) => { v[3].count.said = "before Moscow"; } }), /the name Moscow/);
  // Text in place of a number gets a sentence and not a crash.
  assert.throws(() => campaign({ visits: (v) => { v[2].count.value = "many"; } }), /count at ormsby \(host\/stop-3\) is "many". It must be a number above 0/i);
  assert.match(faultsOf({ visits: (v) => { delete v[1].count; delete v[2].count; delete v[3].count; } }), /has 4 counts from the text/);
  const two = [{ from: "host/stop-1", to: "host/stop-5", tint: "#b0562f" }, { from: "host/stop-3", to: "host/stop-7", tint: "#3f5468" }];
  assert.match(faultsOf({ layout: { march: { columns: two } } }), /colour of its own and no name for the key/);
  const named = campaign({ layout: { march: { columns: two.map((c, i) => ({ ...c, name: ["The way out", "The way home"][i] })) } } });
  named.done();
  assert.deepEqual(named.built.report.faults, []);
  assert.ok(named.built.places.titles["The way home"], "both colours are in the key");
});

test("a battle and an arrow say where they come from, and no more than is there", () => {
  const battle = (b) => faultsOf({ layout: { battles: [{ place: "mill", ...b }] } }), arrow = (a) => faultsOf({ layout: { arrows: [{ points: [[700, 700], [800, 760], [900, 700]], ...a }] } });
  assert.equal(battle({ source: "ev-mill" }), "");
  assert.equal(battle({ source: "ev-mill", text: "The battle of 3 November" }), "");
  assert.match(battle({ text: "7 million dead" }), /does not say where it comes from/);
  assert.match(battle({ source: "ev-mill", text: "7 million dead" }), /gives the number 7,000,000, which ev-mill does not/);
  assert.match(battle({ source: "ev-mill", text: "Battle won by Bonaparte" }), /the name Bonaparte/);
  assert.match(battle({ source: "ev-none", text: "Battle" }), /which the sources do not have/);
  assert.match(battle({ source: "ev-bare", text: "A rumour" }), /cites nothing/);
  assert.match(faultsOf({ layout: { battles: [{ place: "hask", source: "ev-mill" }] } }), /drawn at Hask, but ev-mill happens at The Mill/);
  assert.match(arrow({ text: "Reinforcements from the moon" }), /does not say where it comes from/);
  assert.match(arrow({ text: "Dragons fly south", source: "ev-mill" }), /words of which none is in it/);
  assert.match(arrow({ text: "Relief from the south", locator: "Ch. 1", refs: ["gh-ch99"] }), /cites gh-ch99/);
  assert.match(arrow({ text: "9,000 from the south", locator: "Ch. 1", refs: ["gh-ch01"] }), /number 9,000 with a locator alone/);
  assert.equal(arrow({ text: "Armies from the south", locator: "Ch. 1", refs: ["gh-ch01"] }), "");
  // A page number says nothing by itself. The review let dragons through on one.
  assert.match(arrow({ text: "Dragons burn the camp", locator: "Ch. 1", refs: ["gh-ch01"] }), /names a passage where the sources record nothing like it/);
});

test("the scale, the insets, the keys and the columns say no more than the sources", () => {
  const box = [1180, 60, 150, 120], inset = (title, more) => faultsOf({ layout: { march: undefined, insets: [{ title, box, ...more }] } });
  assert.match(inset("The tomb of the king"), /speaks of tomb and king, which no name on the sheet holds/);
  assert.equal(inset("The road by the Mill", { source: "ev-mill", title: "The Mill" }), "");
  const scale = (s) => faultsOf({ layout: { march: undefined, scale: s } });
  assert.match(scale("One inch to ten miles, surveyed 1812"), /gives the number 10 and the number 1,812 and no source/);
  assert.match(scale("Surveyed by the Church in 1240"), /the number 1,240 and the name Church and no source/);
  assert.equal(scale("The stages are not spaced to scale"), "");
  assert.match(faultsOf({ layout: { march: { unit: "dragons", columns: [{ from: "host/stop-1", to: "host/stop-7" }] } } }), /counts "dragons", and no note of a count speaks of them/);
  const captions = Object.fromEntries(["Carrow", "the ford", "Ormsby", "Hask"].map((name, i) => [`host/stop-${i + 1}`, `The host is at ${name}`]));
  const key = (text) => faultsOf({ layout: { march: undefined, story: { from: "host/stop-1", to: "host/stop-6", key: text, captions } } });
  assert.match(key("Hesseth’s road, Crown of Shadows"), /names (?:Hesseth’s and )?Crown and Shadows, and the drawn journey is/);
  assert.match(key("The host on its way"), /Base maps are reference-only/);
});

test("a column that is called what the other one does has the wrong name", () => {
  const home = (names) => { const c = campaign({ visits: (v) => { v.at(-1).note += " They are home."; }, layout: { march: { unit: "men", columns: [{ from: "host/stop-1", to: "host/stop-5", name: names[0], tint: "#b0562f" }, { from: "host/stop-3", to: "host/stop-7", name: names[1], tint: "#3d4c5c" }] } } }); c.done(); return c.built.report.faults.join(); };
  assert.match(home(["The way home", "The way out"]), /is called "The way home", which is what the notes say of the column from/);
  assert.doesNotMatch(home(["The way out", "The way home"]), /is called/);
});

test("a title stands on ground of its own sort", () => {
  assert.match(faultsOf({ layout: { march: undefined, features: { sea: { at: [700, 500], size: 20 } } } }), /is a sea, and its title stands on land/);
});

test("each printed text goes with the record it rests on", () => {
  const c = campaign({ layout: { battles: [{ place: "mill", source: "ev-mill" }] } });
  c.done();
  assert.equal(c.built.places.ids["Battle at the Mill"], "ev-mill");
  assert.deepEqual(c.built.report.told.find((t) => t.source === "ev-mill"), { text: "Battle at the Mill", says: "The two armies meet on 3 November.", source: "ev-mill", locator: "Ch. 1" });
});

test("an id that no source has is refused wherever the layout names one", () => {
  for (const [what, more] of Object.entries({ features: { features: { sea: { at: [700, 300], size: 20 }, atlantis: { at: [700, 380], size: 14 } } }, regions: { regions: { narnia: { at: [300, 800] } } }, nudge: { nudge: { oz: [1, 1] } } }))
    assert.match(faultsOf({ layout: { march: undefined, ...more } }), new RegExp(`layout.${what} names`), what);
});

test("a sheet with a fault is not written, and leaves nothing behind", () => {
  const { root, built, done } = campaign({ layout: { battles: [{ place: "mill", text: "7 million dead" }] } }), out = path.join(root, "out");
  try {
    assert.throws(() => writeLand(out, built), /grey-host was not written:[\s\S]*7 million dead/);
    assert.ok(!fs.existsSync(out));
    // A draft can be looked at while it is being drawn, but not from data/.
    assert.throws(() => writeLand(path.join(__dirname, "../data/grey-host-draft"), built, { draft: true }), /a draft does not go into data/);
    const say = console.error; console.error = () => {};
    try { assert.ok(fs.existsSync(writeLand(out, built, { draft: true }))); } finally { console.error = say; }
  } finally { done(); }
  // What only the review finds stops it as well: here an instruction to a button that paper does not have.
  const dead = campaign({ layout: { scale: "Click a place to open its note" } });
  try { assert.throws(() => writeLand(path.join(dead.root, "out"), dead.built), /was not written/); } finally { dead.done(); }
});

test("base maps refuse baked layout.story and pass cleanly without it", () => {
  const clean = campaign({
    layout: {
      march: undefined,
      compass: { at: [1260, 120] },
      ground: { coast: [south], ridges: [[[180, 740], [520, 720], [860, 760]]], forests: [[[240, 770], [420, 750], [470, 840], [360, 880], [210, 840]]] },
    },
  });
  try {
    assert.deepEqual(clean.built.report.faults, []);
    const out = path.join(clean.root, "clean-ref");
    assert.ok(fs.existsSync(writeLand(out, clean.built)));
  } finally { clean.done(); }
  const captions = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`host/stop-${i + 1}`, `The host is at ${["Carrow", "the ford", "Ormsby", "Hask", "the Mill", "Vashenk"][i]}`]));
  const baked = campaign({ layout: { march: undefined, story: { from: "host/stop-1", to: "host/stop-6", key: "The host", captions: captions(4) } } });
  baked.done();
  assert.match(baked.built.report.faults.join("\n"), /Base maps are reference-only/);
});

test("a place of another world stands in its own inset, never in the sea", () => {
  const inset = { title: "The men at Perrin", box: [1180, 60, 150, 120], ground: "void", at: { perrin: [1230, 130] } };
  const good = campaign({ layout: { march: undefined, insets: [inset] } });
  good.done();
  assert.deepEqual(good.built.report.faults, []);
  assert.match(good.built.passages.find((p) => p.to === "Perrin").break, /between the map and the inset “The men at Perrin”/);
  assert.deepEqual(good.built.places.settlements.Perrin.at, [1230, 130]);
  const bad = campaign({ layout: { march: undefined, insets: [{ ...inset, at: { perrin: [900, 200] } }] } });
  bad.done();
  assert.match(bad.built.report.faults.join(), /Perrin belongs to the inset "The men at Perrin" but stands outside it/);
  // The review put an orbit into the open sea. The kind of the place gives it away, and so does its theater.
  const orbit = (more) => faultsOf({ kind: "orbit", layout: { march: undefined, ...more } });
  assert.match(orbit(), /Perrin is a place of the kind "orbit" and stands on the ground/);
  assert.equal(orbit({ insets: [inset] }), "");
  const abroad = (more) => faultsOf({ theater: "moon", layout: { march: undefined, ...more } });
  assert.match(abroad(), /holds places of 2 theaters/);
  assert.match(abroad({ ground: { coast: [south], theaters: ["marches"] } }), /Perrin is in The Moon and stands on the ground/);
  assert.equal(abroad({ ground: { coast: [south], theaters: ["marches"] }, insets: [inset] }), "");
});

test("a sheet without standard 3 is drawn as it was", () => {
  const land = { ...strait, ridges: [[[300, 100], [300, 300]]], rivers: [[[500, 100], [520, 400]]], forests: [[[800, 100], [1000, 100], [1000, 300], [800, 300]]] };
  const geom = terrain.prepare({ ...at3(land), geography: { chart: "land" } }, { maxLod: 0 });
  assert.equal(geom.roadGeoms._ground, undefined);
  assert.ok(!geom.fine);
  assert.ok(terrain.prepare(at3(land), { maxLod: 0 }).fine);
});
