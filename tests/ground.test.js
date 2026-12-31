// One ground and one clock: tools/kit/ground.js, tools/check-ground.js, tools/check-clock.js.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const G = require("../tools/kit/ground");
const { check, draft, siblings } = require("../tools/check-ground");
const clock = require("../tools/check-clock");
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
  assert.ok(kinds(run().clock).includes("Clock not said"));
  assert.ok(kinds(run().sheets[sheet]).includes("Tick without a source"));
  d.source("chronology", (c) => {
    for (const e of c.eras) e.clock = "order";
    c.events.sort((x, y) => x.story_order - y.story_order).forEach((e, i) => { e.t = c.events[0].t + i; });
  });
  const ref = Object.keys(read(path.join(d.at.sourcesDir, "treasure-island", "citations.json")).sources)[0];
  d.view(sheet, (v) => { for (const m of v.axis_marks) m.refs = [ref]; });
  assert.deepEqual(run().clock, []);
  assert.deepEqual(kinds(run().sheets[sheet]), ["Ruler not said"], "a title that only the reader shows is not on the plate");
  d.data(sheet, "geography", (g) => { g.axis.measures = g.axis.label; });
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
  });
  assert.ok(kinds(run().clock).includes("Chapter for a date"));
  assert.equal(run().clock.find((f) => f.kind === "Chapter for a date").n, 2);
  d.source("chronology", (c) => { c.spans = [{ id: "span-test", label: "A year", t0: c.events[0].t, t1: c.events[9].t, kind: "era", locator: "Ch. 1", refs: [ref], track_id: c.tracks[0].id, work_ids: ["treasure-island"] }]; });
  assert.ok(kinds(run().clock).includes("Span without a duration"));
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
