// Phased plans: 3 to 6 states of one place on one base, each with its date and with
// nothing on it that no source gives.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { city, geometry } = require("../tools/kit/city");
const { phases, MARKS } = require("../tools/kit/phases");
const { phasesSheet, writePhases } = require("../tools/kit/sheets/phases");
const { smooth } = require("../tools/kit/shapes");
const { loadSourceGroup } = require("../tools/kit/source");
const { compile } = require("../tools/data");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const { review } = require("../tools/review");
const cartography = require("../atlas/cartography");
const { toLine } = geometry;

const loop = (points) => smooth([...points, points[0]], 24).slice(0, -1);
const base = {
  seed: 5, style: "hill", wall: { line: loop([[430, 330], [720, 215], [960, 330], [980, 520], [760, 690], [480, 620]]), ditch: { width: 12, water: false } },
  gates: [{ id: "west", at: [420, 440], road: [[280, 470], [-20, 520]] }, { id: "south", at: [700, 690], road: [[690, 800], [640, 980]] }],
  squares: [{ id: "market", at: [660, 500], size: [60, 40] }], streets: [{ id: "steep", line: ["west", "market", "south"] }],
  quarters: [{ id: "low", at: [580, 580], kind: "tenement" }, { id: "high", at: [760, 320], kind: "mixed" }], landmarks: [{ id: "keep", at: [780, 340], kind: "keep" }],
};
const plan = city(base);
const mark = (id, kind, side, points, more) => ({ id, kind, side, points, name: "Event " + id, locator: "Ch. 1", ...more });
const state = (id, date, ...marks) => ({ id, title: "State " + id, date, marks });
const three = () => [
  state("a", "1 May", mark("a1", "camp", "crown", [[340, 520]]), mark("a2", "held", "town", plan.along("west", "south"))),
  state("b", "9 May", mark("b1", "breach", "crown", [[560, 660]]), mark("b2", "attack", "crown", [[520, 760], [600, 600]]), mark("b3", "loss", "crown", [[580, 580]], { quarter: "low" })),
  state("c", "11 May", mark("c1", "fire", undefined, [[780, 340]])),
];
const told = (list, more) => phases({ plan, window: [300, 140, 800, 660], sides: { town: { label: "The town" }, crown: { label: "The Crown" } }, phases: list, heading: { name: "Holt" }, ...more });

test("one frozen state, or a crowd of them, is refused", () => {
  assert.throws(() => told([three()[0]]), /3 to 6 states, not 1/);
  assert.throws(() => told(Array.from({ length: 7 }, (_, i) => state("s" + i, i + " May", mark("m" + i, "camp", "crown", [[340, 520]])))), /not 7/);
  const still = three(); still[2].marks = [];
  assert.throws(() => told(still), /shows nothing that changed/);
});

test("a state without a date and a mark without evidence are refused", () => {
  const undated = three(); delete undated[1].date;
  assert.throws(() => told(undated), /"State b" has no date/);
  const bare = three(); delete bare[1].marks[1].locator;
  assert.throws(() => told(bare), /b2 has no locator/);
  const short = three(); short[1].marks[1].points = [[600, 600]];
  assert.throws(() => told(short), /b2 \(attack\) needs 2 places and has 1/);
  const odd = three(); odd[0].marks[0].kind = "rout";
  assert.throws(() => told(odd), /no kind "rout"/);
});

test("every state stands on the same plan, and keeps what was lost before it", () => {
  const { frames, part } = told(three()), char = "#94816f";
  assert.equal(new Set(frames.map((f) => f.scale)).size, 1, "the states differ in scale");
  const within = (f, s) => s.points.every(([x, y]) => x >= f.area[0] - 1 && x <= f.area[0] + f.area[2] + 1 && y >= f.area[1] - 1 && y <= f.area[1] + f.area[3] + 1);
  const burnt = frames.map((f) => part.structures.find((s) => s.tint === char && within(f, s)));
  assert.deepEqual(burnt.map(Boolean), [false, true, true]);
  const back = (f, s) => s.points.map((p) => [0, 1].map((k) => Math.round(((p[k] - f.put([0, 0])[k]) / f.scale) / 3)).join());
  const [b, c] = [1, 2].map((i) => back(frames[i], burnt[i]));
  assert.ok(b.filter((p) => c.includes(p)).length > b.length * 0.8, "the quarter moved between two states");
  // The keep is drawn in all of them at the same spot.
  for (const f of frames) assert.ok(part.structures.some((s) => s.tint === "#7c5547" && within(f, s) && s.points.some((p) => Math.hypot(p[0] - f.put([780, 340])[0], p[1] - f.put([780, 340])[1]) < 24)));
});

test("frames, numbers and words keep clear of each other for 3 to 6 states, and with one large", () => {
  const list = Array.from({ length: 6 }, (_, i) => state("s" + i, i + 1 + " May", mark("m" + i, "camp", "crown", [[340, 520]]), mark("n" + i, "held", "town", plan.along("west", "south"))));
  for (const [n, lead] of [[3], [4], [5], [6], [4, 3], [6, 0]]) {
    const out = told(list.slice(0, n), { lead }), boxes = [...out.frames.map((f) => f.box), out.title];
    boxes.forEach(([x, y, w, h], i) => { assert.ok(x > 20 && y > 20 && x + w < 1380 && y + h < 940, `${n} states: a frame leaves the sheet`); for (const [a, b, c, d] of boxes.slice(i + 1)) assert.ok(x + w <= a || a + c <= x || y + h <= b || b + d <= y, `${n} states: two frames overlap`); });
    for (const [text, t] of Object.entries(out.titles)) assert.ok(t.size >= 11, `"${text}" is set at ${t.size}`);
    assert.deepEqual(out.faults, []);
    for (let i = 1; i <= 2 * n; i++) assert.ok(out.titles[String(i)] && Object.keys(out.titles).some((k) => k.startsWith(i + ". ")), `mark ${i} has no number or no words`);
  }
});

test("every sign that is drawn is in the key, and the sides differ without colour", () => {
  const out = told(three());
  for (const kind of ["camp", "held", "breach", "attack", "loss", "fire"]) assert.ok(out.titles[MARKS[kind].says], `${kind} is not in the key`);
  assert.ok(!out.titles[MARKS.trench.says], "the key lists a sign that is not on the plan");
  // Only the second side has a pale core.
  assert.ok(out.part.structures.some((s) => s.tint === "#f6d9cf"));
});

// ---- from sources ----
const ref = { note: "As the text says.", locator: "Ch. 1", refs: ["c1"] };
function group(t, change = () => {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "mythograph-phases-")), dir = path.join(root, "holt");
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const places = ["west", "south", "market", "keep", "camp", "field"];
  const event = (id, name, kind, date, who, ...at) => ({ id, name, kind, calendar_date: date, work_ids: ["w1"], people: who ? [{ entity_id: who }] : [], place_ids: at, ...ref, note: name + ", on " + date + "." });
  const docs = {
    "manifest.json": { version: 2, group: "holt", volumes: [{ work_id: "w1", title: "The Siege of Holt", order: 1, units: [{ unit: "u1", label: "Ch. 1", cite_id: "c1" }] }], sheets: [{ sheet_id: "holt-siege", file: "sheets/siege.json" }] },
    "citations.json": { version: 2, sources: { c1: "A. Surveyor, The Siege of Holt (invented, 2026), Ch. 1" } },
    "entities.json": { version: 2, houses: [{ id: "town", name: "The town" }, { id: "crown", name: "The Crown" }], entities: [{ id: "ilse", name: "Ilse", house_id: "town" }, { id: "ruyt", name: "Ruyt", house_id: "crown" }], unions: [], relationships: [] },
    "geography.json": { version: 2, theaters: [], regions: [{ id: "low", name: "Low Town", theater_id: "t", place_ids: [] }], places: places.map((id) => ({ id, name: "Place " + id, theater_id: "t", kind: "landmark", ...ref })), named_features: [], named_roads: [{ id: "steep", name: "Steep Street", theater_id: "t", kind: "road" }], connections: [] },
    "itineraries.json": { version: 2, itineraries: [] }, "scenes.json": { version: 2, scenes: [] }, "structures.json": { version: 2 },
    "chronology.json": { version: 2, events: [event("e1", "The Crown camps", "camp", "1 May 1431", "ruyt", "camp"), event("e2", "The south wall is manned", "held", "2 May 1431", "ilse", "west", "south"), event("e3", "The gate is stormed", "assault", "9 May 1431", "ruyt", "field", "south"), event("e4", "The town holds the market", "held", "9 May 1431", "ilse", "market", "west"), event("e5", "The keep burns", "burning", "11 May 1431", null, "keep"), event("e6", "A bell is heard", "omen", "11 May 1431", null, "market")] },
    "sheets/siege.json": { version: 2, sheet_id: "holt-siege", group: "holt", title: "The Siege of Holt", name: "Holt in Three States", author: "A. Surveyor", category: "Specimen", note: "An invented siege.", reader_question: "How did Holt fall?", sources: ["c1"], scope: { theater_ids: ["t"] }, books: [{ work_id: "w1" }], presets: [["ring", "The ring", ["e1", "e2"]], ["storm", "The storm", ["e3", "e4"]], ["end", "The end", ["e5", "e6"]]].map(([id, label, event_ids]) => ({ id, label, event_ids, ...ref })),
      tours: [{ id: "tour-ilse", work_id: "w1", name: "Ilse on the wall", note: "The siege as Ilse saw it.", refs: ["c1"], stops: [{ id: "ilse/wall", event_id: "e2", label: "On the wall", locator: "Ch. 1", note: "Ilse counts the tents.", refs: ["c1"] }, { id: "ilse/market", event_id: "e4", label: "In the market", locator: "Ch. 1", note: "Ilse bars the street.", refs: ["c1"] }] }] },
  };
  change(docs);
  for (const [file, doc] of Object.entries(docs)) { fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true }); fs.writeFileSync(path.join(dir, file), JSON.stringify(doc)); }
  return { root, source: loadSourceGroup("holt", { sourcesDir: root }) };
}
const layout = { city: base, at: { camp: [330, 540], field: [720, 780] }, sides: { town: {}, crown: {} } };

test("phasesSheet draws the events of the sources and the reader can follow them", (t) => {
  const { root, source } = group(t), built = phasesSheet(source, "holt-siege", layout);
  assert.deepEqual(built.report.faults, []);
  assert.deepEqual(built.report.marks, { held: 2, attack: 1, camp: 1, fire: 1, note: 1 });
  assert.deepEqual(built.report.numbersOnly, ["e6"], "a kind that nobody can draw is a number, not a guess");
  assert.ok(built.places.titles["1 to 2 May 1431"], "the date of a state comes from its events");
  const world = compile({ spec: writePhases(path.join(root, "out"), built) }).worlds[0], bytes = Buffer.byteLength(renderThumbSVG(world));
  assert.ok(bytes < plateLimit(world), `the plate takes ${bytes} bytes`);
  for (const style of Object.keys(world.styles)) assert.match(cartography.plate({ ...world, assets: { grain: "", font: "" } }, style).ground, /<path/, style);
  assert.deepEqual(review(world).filter((f) => f.level === "must").map((f) => `${f.kind}: ${f.what}`), []);
  const [all, ilse] = built.books["book-01.json"].routes;
  assert.equal(all.stops.length, 6);
  assert.ok(all.visits.every((v) => v.locator && v.refs.length));
  assert.deepEqual(ilse.stops, ["The south wall is manned", "The town holds the market"]);
  // Nobody walks from one state to the next.
  assert.equal(built.passages.filter((p) => p.break).length, 3);
});

test("a line held between two gates follows the wall", (t) => {
  const { source } = group(t), { plan: town } = phasesSheet(source, "holt-siege", layout), path_ = town.along("west", "south");
  assert.ok(path_.length > 10 && path_.every((p) => toLine(p, town.rim, true).d < 0.5));
});

test("events that nobody cites, that have no date or that stand in two states are refused", (t) => {
  const refuse = (change, message) => assert.throws(() => phasesSheet(group(t, change).source, "holt-siege", layout), message);
  refuse((d) => { d["chronology.json"].events[2].refs = []; }, /e3 cites nothing/);
  refuse((d) => { delete d["chronology.json"].events[2].calendar_date; }, /e3 has no date/);
  refuse((d) => { d["sheets/siege.json"].presets[2].event_ids.push("e1"); }, /e1 is in two states/);
  refuse((d) => { d["sheets/siege.json"].presets.pop(); }, /3 to 6 states, not 2/);
  refuse((d) => { d["chronology.json"].events[0].place_ids = ["keep", "nowhere"]; }, /no place on the plan for nowhere/);
  // A name given in the layout may shorten the event and add nothing to it.
  const named = (name) => phasesSheet(group(t).source, "holt-siege", { ...layout, marks: { e3: { name } } });
  assert.ok(named("Gate stormed").places.settlements["Gate stormed"]);
  assert.throws(() => named("9,000 storm the gate"), /the number 9,000, which e3 does not/);
  assert.throws(() => named("Dragons arrive"), /words of which none is in it/);
});
