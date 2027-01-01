// One ground and one clock: tools/kit/ground.js, tools/check-ground.js, tools/check-clock.js, tools/check-journeys.js.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const G = require("../tools/kit/ground");
const { check, draft, siblings } = require("../tools/check-ground");
const clock = require("../tools/check-clock");
const journeys = require("../tools/check-journeys");
const { checkSources } = require("../tools/check-sources");
const known = require("../tools/review/known");

const root = path.resolve(__dirname, "..");
const read = (f) => JSON.parse(fs.readFileSync(f, "utf8")), write = (f, v) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(v)); };
const PLAN = { across: "E", down: "S" }, CUT = { across: "E", down: "depth", says: "line" };

// A copy of one small group that can be spoiled.
function desk(t, group) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "ground-")), at = { sourcesDir: path.join(base, "sources"), dataDir: path.join(base, "data"), generatorsDir: path.join(base, "generators") };
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  for (const f of ["schema", "registry.json", group]) fs.cpSync(path.join(root, "sources", f), path.join(at.sourcesDir, f), { recursive: true });
  for (const f of fs.readdirSync(path.join(at.sourcesDir, group, "sheets"))) fs.cpSync(path.join(root, "data", f.slice(0, -5)), path.join(at.dataDir, f.slice(0, -5)), { recursive: true });
  const edit = (f, change) => { const v = read(f); change(v); write(f, v); };
  return { at, source: (f, change) => edit(path.join(at.sourcesDir, group, f + ".json"), change), view: (s, change) => edit(path.join(at.sourcesDir, group, "sheets", s + ".json"), change),
    data: (s, f, change) => edit(path.join(at.dataDir, s, f + ".json"), change), ground: (v) => write(path.join(at.generatorsDir, group, "ground.json"), v) };
}
const kinds = (list) => list.map((f) => f.kind);

test("a plan is held both ways, a section along its line, and a plate without direction not at all", () => {
  assert.equal(G.kindOf(PLAN), "plan");
  assert.equal(G.kindOf(CUT), "section");
  assert.equal(G.kindOf({ across: "none", down: "none" }), "none");
  // The page has y downward, the ground has north upward.
  assert.equal(G.against(PLAN, [0, 0], [0, 50], G.WAY.S, 100), null);
  assert.equal(G.against(PLAN, [0, 0], [0, 50], G.WAY.N, 100).how, "turned");
  assert.equal(G.against({ across: "W", down: "N" }, [0, 0], [50, 0], G.WAY.W, 100), null, "a plate that looks south has west at its right");
  assert.equal(G.against(CUT, [0, 0], [50, 0], G.WAY.W, 100).how, "reversed");
  assert.equal(G.against(CUT, [0, 0], [50, 0], G.WAY.E, 100), null);
  assert.equal(G.against(CUT, [0, 0], [50, 0], G.WAY.S, 100).how, "apart", "what lies across the line does not stand far along it");
  assert.equal(G.against(CUT, [0, 0], [10, 90], G.WAY.S, 100), null);
  assert.equal(G.against({ across: "none", down: "depth" }, [0, 0], [50, 0], G.WAY.W, 100), null);
  assert.deepEqual(G.axesFaults(PLAN), []);
  assert.match(G.axesFaults({ across: "E", down: "E" })[0], /right angles/);
});

test("a section laid from the ground keeps the order of the ground, however evenly it is spread", () => {
  const at = { a: [0, 0], b: [1, 40], c: [2, -40], d: [100, 0] };
  for (const even of [0, 0.5, 1]) {
    const x = G.onSection(at, { across: "E", x: [100, 1300], even });
    assert.ok(x.a.x < x.b.x && x.b.x < x.c.x && x.c.x < x.d.x);
    assert.ok(x.b.behind > 0 && x.c.behind < 0, "one lies beyond the cut and one before it");
  }
  const west = G.onSection(at, { across: "W", x: [100, 1300] });
  assert.ok(west.d.x < west.a.x);
  const plan = G.onPlan(at, { box: [100, 100, 1000, 800] });
  assert.ok(plan.b[1] < plan.a[1] && plan.a[1] < plan.c[1], "north is up");
  assert.throws(() => G.onPlan(at, { box: [0, 0, 1, 1], ids: ["z"] }), /no place for z/);
});

test("two plates of one ground that disagree are found, and the plan leads", (t) => {
  const d = desk(t, "wuthering-heights"), run = () => check("wuthering-heights", d.at), map = "wuthering-heights-map", moors = "wuthering-heights-moors";
  assert.ok(kinds(run().sheets[moors]).includes("Axes not said"));
  assert.deepEqual(kinds(run().ground), ["No ground"]);
  d.view(map, (v) => { v.axes = PLAN; });
  d.view(moors, (v) => { v.axes = CUT; });
  const r = run();
  assert.ok(!kinds(r.sheets[map]).includes("Otherwise than its sibling"), "a plan is not charged with the fault of a section");
  assert.ok(kinds(r.sheets[moors]).includes("Otherwise than its sibling"));
  assert.ok(kinds(r.sheets[moors]).includes("Direction not printed"), "axes.says names no caption yet");
  // The other way out: to say that the plate has no direction.
  d.view(moors, (v) => { v.axes = { across: "none", down: "depth", says: "line", why: "It is only a picture of the heights" }; });
  assert.ok(kinds(run().sheets[moors]).includes("Direction denied"));
  assert.deepEqual(siblings(map, d.at).map((s) => s.sheet), [moors]);
  assert.ok(siblings("wuthering-heights-timeline", d.at).some((s) => s.sheet === map && s.places > 3), "a timeline is judged beside the maps that its events light up");

  // From one ground both come out right.
  d.view(moors, (v) => { v.axes = CUT; v.wording = { ...v.wording, captions: { ...v.wording?.captions, line: "Cut from west to east, looking north" } }; });
  const { doc } = draft("wuthering-heights", map, d.at), at = Object.assign({}, ...Object.values(doc.grounds).map((g) => g.at));
  for (const g of Object.values(doc.grounds)) g.basis = "The plan of the moors, estimated from the walks";
  for (const s of read(path.join(d.at.dataDir, moors, "places.json")) && Object.values(read(path.join(d.at.dataDir, moors, "places.json")).ids)) at[s] ||= null;
  d.ground(doc);
  const x = G.onSection(Object.fromEntries(Object.entries(at).filter(([, v]) => v)), { across: "E", x: [60, 1340], even: 0.5 });
  d.data(moors, "places", (p) => {
    for (const part of ["settlements", "estimates", "details"]) for (const [name, v] of Object.entries(p[part] || {})) { const to = x[p.ids[name]]; if (to) (Array.isArray(v) ? v : v.at)[0] = to.x; }
    p.titles = { ...p.titles, "Cut from west to east, looking north": { at: [700, 940] } };
  });
  const after = run();
  assert.ok(!kinds(after.sheets[moors]).some((k) => ["Off the ground", "Otherwise than its sibling", "Direction not printed"].includes(k)), JSON.stringify(after.sheets[moors]));
  assert.deepEqual(kinds(after.sheets[map]), ["Scale that nothing holds"], "its bar is drawn by hand");
});

test("bearings and levels of the book are held against the plate and the ground", (t) => {
  const d = desk(t, "wuthering-heights"), map = "wuthering-heights-map", places = read(path.join(d.at.dataDir, map, "places.json")), at = {};
  for (const [name, v] of Object.entries(places.settlements)) at[places.ids[name]] = Array.isArray(v) ? v : v.at;
  const [a, b] = Object.keys(at).filter((id) => id !== "undefined").sort((p, q) => at[p][0] - at[q][0]).filter((id, i, all) => i === 0 || i === all.length - 1);
  d.view(map, (v) => { v.axes = PLAN; });
  const say = (bearing, more) => d.source("geography", (g) => { g.bearings = [{ id: "brg-test", from_id: a, to_id: b, bearing, locator: "Ch. 1", refs: [g.places.find((p) => p.refs?.length).refs[0]], ...more }]; });
  const book = () => check("wuthering-heights", d.at).sheets[map].filter((f) => f.kind === "Against the book");
  say("E"); assert.equal(book().length, 0);
  say("W"); assert.equal(book().length, 1);
  say("W", { certainty: "disputed", note: "One letter says so" }); assert.equal(book().length, 0, "a doubted bearing binds nobody");
  say("W", { certainty: "inferred" }); assert.equal(book().length, 0);
  assert.ok(check("wuthering-heights", d.at).looks.some((l) => l.kind === "Against the book"));
  d.view(map, (v) => { v.axes = { across: "none", down: "depth", why: "A vessel can turn around", says: "cut" }; });
  d.data(map, "places", (p) => {
    for (const [name, v] of Object.entries(p.settlements)) {
      const id = p.ids[name];
      if (id === a || id === b) (Array.isArray(v) ? v : v.at)[1] = id === a ? 100 : 800;
    }
  });
  say("W", { level: "above" });
  assert.equal(book().length, 1, "a vessel still has an up and a down");
  say("W", { level: "below" });
  assert.equal(book().length, 0, "no compass heading is assumed");
});

test("a scale bar and the evidence for each place are held against the sources", (t) => {
  const d = desk(t, "wuthering-heights"), map = "wuthering-heights-map", file = path.join(d.at.dataDir, map, "places.json"), places = read(file);
  const spots = Object.entries(places.settlements).map(([name, v]) => [places.ids[name], Array.isArray(v) ? v : v.at]).filter(([id]) => id), [[a, p], [b, q]] = spots, far = Math.hypot(p[0] - q[0], p[1] - q[1]);
  d.view(map, (v) => { v.axes = PLAN; });
  const say = (distance) => d.source("geography", (g) => { g.bearings = [{ id: "brg-far", from_id: a, to_id: b, distance, unit: "miles", locator: "Ch. 1", refs: [g.places.find((r) => r.refs?.length).refs[0]] }]; });
  const found = () => kinds(check("wuthering-heights", d.at).sheets[map]);
  d.data(map, "geography", (g) => { g.scale = { label: "1 mile", units: "mi", width: 50 }; });
  say(far / 50); assert.ok(!found().includes("Distance against the book"));
  say(far / 50 / 5); assert.ok(found().includes("Distance against the book"));
  d.data(map, "geography", (g) => { delete g.scale; });
  d.data(map, "places", (g) => { g.titles = { ...g.titles, "4 miles": { at: [100, 900] } }; });
  assert.ok(found().includes("Scale that nothing holds"));
  assert.ok(!found().includes("Placed without evidence"));
  d.source("geography", (g) => { g.bearings = []; g.connections = g.connections.filter((c) => c.from_id !== a && c.to_id !== a); const r = g.places.find((x) => x.id === a); for (const k of ["spatial_clues", "within_id", "real_geo"]) delete r[k]; });
  assert.ok(found().includes("Placed without evidence"));
});

test("the clock says what it measures, and no ruler holds a date of its own", (t) => {
  const d = desk(t, "treasure-island"), sheet = "treasure-island-timeline", run = () => clock.check("treasure-island", d.at);
  assert.deepEqual(run().clock, []);
  assert.deepEqual(run().sheets[sheet], []);
  d.source("chronology", (c) => { delete c.eras[0].clock; });
  d.view(sheet, (v) => { delete v.axis_marks[0].refs; });
  d.data(sheet, "geography", (g) => { delete g.axis.measures; });
  assert.ok(kinds(run().clock).includes("Clock not said"));
  assert.ok(kinds(run().sheets[sheet]).includes("Tick without a source"));
  d.source("chronology", (c) => {
    // This fixture deliberately leaves only story order. An era with
    // numbered dates can no longer be used to test an ordinal ruler.
    for (const e of c.eras) e.clock = "order";
    for (const e of c.events) delete e.calendar_date;
    c.events.sort((x, y) => x.story_order - y.story_order).forEach((e, i) => { e.t = c.events[0].t + i; });
  });
  const ref = Object.keys(read(path.join(d.at.sourcesDir, "treasure-island", "citations.json")).sources)[0];
  d.view(sheet, (v) => { for (const m of v.axis_marks) m.refs = [ref]; });
  assert.deepEqual(run().clock, []);
  assert.deepEqual(kinds(run().sheets[sheet]), ["Ruler not said"], "a title that only the reader shows is not on the plate");
  const ruler = read(path.join(d.at.sourcesDir, "treasure-island", "sheets", sheet + ".json")).axis_title;
  d.data(sheet, "geography", (g) => { g.axis.measures = ruler; });
  assert.deepEqual(run().sheets[sheet], []);
  d.data(sheet, "geography", (g) => { g.axis.ticks.push({ t: 1, label: "1745" }); });
  assert.match(run().sheets[sheet][0].text, /“1745” at 1 is on the ruler and not in axis_marks/);
  let ids;
  d.source("chronology", (c) => { ids = c.events.slice(5, 8).map((e) => e.id); c.events[20].covers = ids; });
  assert.deepEqual(kinds(run().clock), ["Milestone outside what it covers"]);
  d.source("chronology", (c) => {
    c.events[20].t = c.events[6].t;
    c.events[3].calendar_date = "TI Ch. 4";
    c.events[4].calendar_date = "Childhood in Bristol";
    c.events[5].calendar_date = "Appendix";
    c.events[6].calendar_date = "Three years later (Appendix)";
    c.events[7].calendar_date = "A chill morning";
  });
  assert.ok(kinds(run().clock).includes("Chapter for a date"));
  assert.equal(run().clock.find((f) => f.kind === "Chapter for a date").n, 2);
  d.source("chronology", (c) => { c.spans = [{ id: "span-test", label: "A year", t0: c.events[0].t, t1: c.events[9].t, kind: "era", locator: "Ch. 1", refs: [ref], track_id: c.tracks[0].id, work_ids: ["treasure-island"] }]; });
  assert.ok(kinds(run().clock).includes("Span without a duration"));
});

test("a way is read from the words of the book, and a wind or a name is none", () => {
  const ways = { "Six weeks coasting north then straight out to sea": "N", "Overnight gale southwest plus calm drift": "SW", "almost due west": "W", "rides to the north": "N", "a brisk north-northeast run": "NE", "southwards, then east": "S,E",
    "a north wind": "", "from the north": "", "north of the Wall": "", "the west bank": "", "bound for the West Indies": "", "over West Hill": "", "northern bay": "" };
  for (const [words, way] of Object.entries(ways)) assert.equal(G.coursesIn(words).join(","), way, words);
});

test("a journey stops where its traveller acts, or says why it goes by", (t) => {
  const group = "wuthering-heights", id = `${group}/edgar-linton`, d = desk(t, group), map = "wuthering-heights-map", stops = () => (journeys.held(map, d.at)[0]?.list || []).filter((l) => l.startsWith(id));
  const wrong = () => checkSources({ group, sourcesDir: d.at.sourcesDir, facts: true }).errors.filter((e) => /passes by/.test(e));
  const passes = (list) => d.source("itineraries", (i) => { i.itineraries.find((x) => x.id === id).passes = list; });
  assert.match(stops()[0], /the-nab \(Terrified Linton/);
  assert.equal(journeys.held("wuthering-heights-timeline", d.at).length, 0, "a timeline has no journeys");
  passes([{ place_id: "the-nab", why: "Edgar lies ill at the Grange and only hears of it" }]);
  assert.deepEqual(stops(), []);
  assert.deepEqual(wrong(), []);
  passes([{ place_id: "the-nab", why: "not needed" }]); assert.match(wrong()[0], /is no reason/);
  passes([{ place_id: "sand-pillar-guidepost", why: "The child stands there and nobody of this journey" }]); assert.match(wrong()[0], /where nobody of this journey acts/);
  let at;
  d.source("itineraries", (i) => { const it = i.itineraries.find((x) => x.id === id); at = it.visits[0].place_id; it.passes = [{ place_id: at, why: "It is a stop of this very journey" }]; });
  assert.match(wrong()[0], /where it has a stop/);
});

test("a way that only words tell is found, and so is a milestone that leaves the map dark", (t) => {
  const group = "wuthering-heights", d = desk(t, group), run = () => journeys.check(group, d.at), of = (kind) => run().facts.find((f) => f.kind === kind), ref = Object.keys(read(path.join(d.at.sourcesDir, group, "citations.json")).sources)[0];
  assert.deepEqual(run().facts, []);
  d.source("geography", (g) => { g.connections.find((c) => c.id === "conn-wh-crags").duration_or_distance = "A mile and a half due north"; });
  assert.match(of("Course in words only").list[0], /wuthering-heights to penistone-crags/);
  d.source("geography", (g) => { g.bearings = [{ id: "brg-crags", from_id: "penistone-crags", to_id: "wuthering-heights", bearing: "S", locator: "Ch. 11", refs: [ref] }]; });
  assert.equal(of("Course in words only"), undefined, "a bearing of the two holds the plates from now on");
  d.source("geography", (g) => { delete g.bearings; g.connections.find((c) => c.id === "conn-wh-crags").allow = { course: "The letter means the wind and not the road" }; });
  assert.equal(of("Course in words only"), undefined);
  assert.ok(!checkSources({ group, sourcesDir: d.at.sourcesDir, facts: true }).errors.some((e) => /excuses nothing/.test(e)), "the reason is known to be needed");
  let sum;
  d.source("chronology", (c) => { const far = c.events.find((e) => e.name.startsWith("Terrified Linton")); sum = c.events.find((e) => e.id !== far.id && e.scene_id !== far.scene_id && e.place_ids?.every((p) => p !== "the-nab") !== false); sum.covers = [far.id]; });
  assert.match(of("Milestone elsewhere").list[0], /the-nab/);
  assert.ok(journeys.held("wuthering-heights-timeline", d.at).some((f) => f.kind === "Milestone elsewhere"), "its timeline is held to it");
  for (const s of ["wuthering-heights-map", "wuthering-heights-moors", "wuthering-heights-house"]) fs.rmSync(path.join(d.at.dataDir, s), { recursive: true });
  d.source("geography", (g) => { delete g.connections.find((c) => c.id === "conn-wh-crags").allow; });
  assert.deepEqual(kinds(run().facts), ["Course in words only", "Milestone elsewhere"], "a book is held to it before its plates are drawn");
});

test("a journey is read off the plate leg by leg, beside the words of the book", () => {
  const out = journeys.walk("wuthering-heights-map", { of: "wuthering-heights/heathcliff" });
  assert.match(out, /^\nwuthering-heights\/heathcliff · /);
  assert.match(out, /\n {4}2 {2}\S/);
  assert.throws(() => journeys.walk("wuthering-heights-timeline"), /no map, plan or cutaway/);
  assert.throws(() => journeys.walk("wuthering-heights-map", { of: "nobody" }), /is no main journey/);
});

test("an older sheet may be behind, a new one may not, and nobody joins the list", (t) => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "known-")), "known.json");
  t.after(() => fs.rmSync(path.dirname(file), { recursive: true, force: true }));
  write(file, { ground: ["old", "mended"] });
  assert.deepEqual(known.hold("ground", { old: 5, fresh: 1 }, file), { fresh: ["fresh"], open: ["old"], clean: ["mended"] });
  assert.deepEqual(known.settle("ground", { old: 5, fresh: 1 }, file), ["mended"]);
  assert.deepEqual(read(file), { ground: ["old"] });
});

test("a sheet without a ruler is not blamed for the clock of its book", () => {
  const run = (sheet) => spawnSync(process.execPath, [path.join(__dirname, "..", "tools", "check-clock.js"), "--sheet", sheet], { encoding: "utf8" });
  const tree = run("solar-cycle-genealogy");
  assert.equal(tree.status, 0, tree.stdout + tree.stderr);
  assert.match(tree.stdout, /is no timeline/);
});

test("a numbered day or a date in half the scenes rules out order alone", (t) => {
  const d = desk(t, "treasure-island");
  const dated = () => clock.check("treasure-island", d.at).clock.find(f => f.kind === "Days left unmeasured");
  d.source("chronology", c => { for (const e of c.eras) e.clock = "order"; });
  const found = dated();
  assert.equal(found?.n, 3);
  for (const id of ["era-shore-stockade", "era-sea-adventure", "era-captain-silver"]) assert.ok(found.text.includes(id));
  d.source("chronology", c => {
    for (const e of c.events) delete e.calendar_date;
    c.events = c.events.filter(e => e.era_id === c.eras[0].id).slice(0, 4);
    c.events[0].calendar_date = "Day 17";
    c.events[1].calendar_date = "March 2nd";
    c.events[2].calendar_date = "January 1890";
    c.events[3].calendar_date = "The day after the fire";
  });
  assert.equal(dated()?.n, 1);
  d.source("chronology", c => { c.events[1].calendar_date = "During April"; });
  assert.equal(dated(), undefined);
  d.source("chronology", c => { c.events[2].calendar_date = "3 June"; });
  assert.equal(dated()?.n, 1);
});

test("a second clock needs a printed measure on both sides and a visible break", (t) => {
  const d = desk(t, "treasure-island"), id = "treasure-island-timeline";
  const faults = () => kinds(clock.check("treasure-island", d.at).sheets[id]);
  d.source("chronology", c => { c.eras[2].clock = "hours"; });
  d.data(id, "geography", g => { delete g.keyLabels.hours; });
  assert.ok(faults().includes("Unmarked change of clock"));
});
