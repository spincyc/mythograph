// tools/check-fitness.js on a copy of a real group, once put in order and then broken.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { blind, check, draft, evidence } = require("../tools/check-fitness");
const { loadSourceGroup } = require("../tools/kit/source");

const root = path.resolve(__dirname, "..");
const read = file => JSON.parse(fs.readFileSync(file, "utf8"));

const ERA = { "nightborn-coldfire-rising": "era-landing", "black-sun-rising": "era-bsr", "when-true-night-falls": "era-wtnf", "crown-of-shadows": "era-cos" };

// The group as a careful author would leave it: every blank of the draft filled, a view
// with an idea for each sheet, and a tree that keeps to its families.
function group(t) {
  const sourcesDir = fs.mkdtempSync(path.join(os.tmpdir(), "fitness-"));
  t.after(() => fs.rmSync(sourcesDir, { recursive: true, force: true }));
  const dir = path.join(sourcesDir, "coldfire");
  fs.cpSync(path.join(root, "sources", "coldfire"), dir, { recursive: true });
  const tree = path.join(dir, "sheets", "coldfire-genealogy.json"), kept = new Set(["parent", "biological", "kin", "creation", "possession", "blood-imprint", "identity", "memory-transfer", "substitution", "foster", "adoptive"]);
  const facts = read(path.join(dir, "entities.json"));
  const kind = new Map(facts.relationships.map(r => [r.id, r.kind]));
  for (const file of fs.readdirSync(path.join(dir, "sheets"))) {
    const at = path.join(dir, "sheets", file), view = read(at);
    if (!view.sheet_id) continue;
    view.idea ||= `The world of ${view.name} seen in one picture that no other sheet has.`;
    // Strip legacy archival epistemic_thread_ids / hypothesis_ids from admitted visual sheet views (D3).
    delete view.scope?.epistemic_thread_ids;
    delete view.scope?.hypothesis_ids;
    // The published tree is a painting. Here it is drawn as cards and lines, and so has to be a tree.
    if (at === tree) { view.recommended_form = "genealogy"; view.scope.relationship_ids = facts.relationships.map(r => r.id).filter(id => kept.has(kind.get(id))); }
    fs.writeFileSync(at, JSON.stringify(view));
  }
  const fitness = draft("coldfire", { sourcesDir }), source = loadSourceGroup("coldfire", { sourcesDir });
  Object.assign(fitness, { ranked_by: "Hand One", agreed_by: "Eye One" });
  for (const c of fitness.candidates) {
    const shown = [...evidence(source, source.sheets[c.id].scope, () => {}).values()], two = rows => rows.map(r => r.record.name || r.record.label || r.record.title).filter(Boolean).slice(0, 2).join(" and ");
    Object.assign(c, { reason: `It shows at one glance what the pages of ${c.id} tell slowly.`, idea: `${two(shown)} stand at the two ends of one wide picture.` });
    // The timeline has an era for each volume but one, and the others say it by volume.
    for (const p of c.parts || []) Object.assign(p, ERA[p.work_id] && c.id === "coldfire-timeline" ? { kind: "era", id: ERA[p.work_id] } : { kind: "book", id: p.work_id, part: two(shown.filter(r => r.volumes.has(p.work_id))) });
  }
  fitness.ranking.forEach(p => { p.reason = `A reader would hang ${p.better} on the wall and only look up ${p.worse}.`; });
  fitness.candidates.push({ id: "coldfire-swords", level: "volume", work_ids: ["black-sun-rising"], question: "Which blades does Tarrant carry?", form: "diagram:board", idea: "Three swords of Gerald Tarrant side by side, each at its true length.",
    shows: { entity_ids: ["gerald-tarrant"] }, decision: "rejected", reason: "One blade matters, and the tree has it." });
  fitness.ranking.push({ better: fitness.candidates[0].id, worse: "coldfire-swords", reason: "A map of Erna is worth more than a rack of swords." });
  return {
    fitness, dir,
    run: change => {
      const f = structuredClone(fitness);
      change?.(f);
      fs.writeFileSync(path.join(dir, "fitness.json"), JSON.stringify(f));
      return check("coldfire", { sourcesDir });
    },
  };
}
const says = (report, pattern) => assert.ok(report.errors.some(e => pattern.test(e)), `${pattern} not in: ${report.errors.join(" / ") || "no errors"}`);

test("the plan of a plate names real plates, real layers and three depths", t => {
  const { run, dir } = group(t), file = path.join(dir, "sheets", "coldfire.json"), view = read(file), route = read(path.join(dir, "itineraries.json")).itineraries[0].id;
  const plate = {
    references: [{ title: "Isle of Skye", url: "https://example.org/skye", take: "hills modelled by light alone, without one drawn symbol" }, { title: "Mount Rainier", url: "https://example.org/rainier", take: "contours that carry their heights at every fifth line" }],
    base: { ids: ["erna"], shows: ["relief", "coast"], basis: "Distances from the text, heights estimated." },
    layers: [{ id: "road", label: "The road east", itinerary_ids: [route] }],
    sets: [{ id: "all", label: "Everything", layer_ids: ["road"] }],
    depth: [{ from: 1, shows: "ranges and seas" }, { from: 2, shows: "towns and passes" }, { from: 5, shows: "single buildings and spot heights" }],
    print: { format: "A2", set_id: "all" },
  };
  const as = change => { const p = structuredClone(plate); change?.(p); fs.writeFileSync(file, JSON.stringify({ ...view, plate: p })); return run(); };
  assert.deepEqual(as().errors, []);
  says(as(p => { p.references[1].url = p.references[0].url; }), /measured against one plate twice/);
  says(as(p => { p.references[0].take = "nice hills"; }), /takes from it only “nice hills”/);
  says(as(p => { delete p.base.ids; }), /does not name in ids the file it is computed from/);
  says(as(p => { delete p.layers[0].itinerary_ids; }), /layer “road” that names no records/);
  says(as(p => { p.layers[0].itinerary_ids = ["nobody"]; }), /layer “road” that shows itinerary_ids “nobody”, which is not in the sources/);
  says(as(p => { p.sets[0].layer_ids = ["river"]; }), /set “all” with the layer “river”, which it does not have/);
  says(as(p => { p.print.set_id = "night"; }), /prints the set “night”/);
  says(as(p => { p.depth[0].from = 1.5; }), /The first step is the whole plate/);
  says(as(p => { p.depth[2].from = 2; }), /Each lies closer than the one before/);
  says(as(p => { p.depth[2].shows = p.depth[1].shows; }), /A closer look adds something/);
  // A book that was never planned passes, and does not when its plan is asked for.
  as();
  const asked = check("coldfire", { sourcesDir: path.dirname(dir), plan: true }).errors;
  assert.ok(asked.some(e => /coldfire-timeline.*has no plan of its plate/.test(e)), asked.join("\n"));
  assert.ok(!asked.some(e => /^coldfire has no plan/.test(e)));
  fs.writeFileSync(file, JSON.stringify({ ...view, plate, axes: undefined }));
  assert.ok(check("coldfire", { sourcesDir: path.dirname(dir), plan: true }).errors.some(e => /^coldfire does not say .* which way it is cut/.test(e)));
});

test("a full record passes, and its counts come from the sources", t => {
  const { run } = group(t), report = run();
  assert.deepEqual([report.errors, report.notes], [[], []]);
  const tree = report.candidates.find(c => c.id === "coldfire-genealogy");
  assert.ok(tree.records > 40 && tree.lineage >= 0.6);
  assert.equal(report.volumes.length, 5);
  assert.ok(report.volumes.every(v => v.answered_by.length));
});

test("a company of friends is not admitted as a family tree", t => {
  // Every tie of the books, most of them oaths, bonds and patronage.
  const { run, dir } = group(t), file = path.join(dir, "sheets", "coldfire-genealogy.json"), view = read(file);
  fs.writeFileSync(file, JSON.stringify({ ...view, scope: { ...view.scope, relationship_ids: read(path.join(dir, "entities.json")).relationships.map(r => r.id) } }));
  says(run(), /coldfire-genealogy is no family tree: \d\d% of \d+ links pass on life.*The rest are \d+ /);
});

test("two admitted sheets may not ask one question", t => {
  const { run } = group(t);
  says(run(f => { f.candidates[1].question = f.candidates[0].question; }), /ask the same question/);
  says(run(f => { f.candidates[1].question = "What is it"; }), /does not ask its question as a question/);
});

test("every volume is answered by a sheet of its own or a named part of a shared one", t => {
  const { run } = group(t);
  says(run(f => { for (const c of f.candidates) c.parts = c.parts?.filter(p => p.work_id !== "dominion"); }), /no admitted sheet answers Dominion/);
  says(run(f => { f.candidates[0].parts[0] = { work_id: f.candidates[0].parts[0].work_id, part: "the north-east" }; }), /lacks kind/);
});

test("a part is a real part of the view, and tells of its volume", t => {
  const { run } = group(t), line = f => f.candidates.find(c => c.id === "coldfire-timeline"), land = f => f.candidates.find(c => c.id === "coldfire"), part = (f, work, to) => Object.assign(line(f).parts.find(p => p.work_id === work), to);
  // The words of the skeptic: a place that no view has.
  says(run(f => part(f, "crown-of-shadows", { kind: "region", id: "the-top-left-corner" })), /with the region “the-top-left-corner”, which its view does not have/);
  says(run(f => part(f, "crown-of-shadows", { kind: "era", id: "era-of-nothing" })), /It has era-landing, era-centuries/);
  says(run(f => part(f, "crown-of-shadows", { kind: "era", id: "era-landing" })), /answers crown-of-shadows with the era “era-landing”, where nothing is cited from that volume/);
  says(run(f => part(f, "crown-of-shadows", { kind: "book", id: "dominion" })), /nothing is cited from that volume/);
  const twice = run(f => { for (const p of land(f).parts) if (p.work_id !== "dominion") Object.assign(p, { kind: "theater", id: "western-continent" }); });
  says(twice, /A volume needs a part of its own/);
});

test("ideas and reasons say something, each its own", t => {
  const { run } = group(t);
  says(run(f => { f.candidates[0].idea = "A map."; }), /an idea of 2 words: “A map\.”/);
  // Eight words of nonsense once passed for every sheet of a group.
  const lorem = run(f => f.candidates.forEach((c, i) => { c.idea = `Lorem ipsum dolor sit amet consectetur adipiscing elit ${i}`; }));
  assert.equal(lorem.errors.filter(e => /would fit any sheet/.test(e)).length, lorem.candidates.length);
  says(run(f => { f.candidates[0].idea = "The matter of this sheet laid out in one picture for all readers."; }), /Name in it at least two things that the picture shows, such as/);
  says(run(f => { f.candidates[0].reason = "It is good."; }), /a reason of 3 words/);
  says(run(f => { f.ranking[0].reason = "Better."; }), /the ranking of .* gives a reason of 1 word:/);
  says(run(f => { f.candidates[1].idea = f.candidates[0].idea; }), /have the same idea/);
  says(run(f => { for (const p of f.ranking) p.reason = "The first is the picture a reader would hang."; }), /have the same reason/);
});

test("a book answers for a volume only by what is shown of it", t => {
  const { run } = group(t), book = f => f.candidates.flatMap(c => c.parts || []).find(p => p.kind === "book");
  says(run(f => { delete book(f).part; }), /with the book itself\. Say in part what the sheet shows of that volume/);
  says(run(f => { book(f).part = "everything in this book"; }), /with the book itself/);
});

test("a second reader agrees to the ranking", t => {
  const { run } = group(t);
  assert.match(run(f => { delete f.agreed_by; }).notes[0], /nobody has agreed to the ranking/);
  says(run(f => { f.agreed_by = "hand one 2"; }), /agreed to a ranking of their own/);
  says(run(f => { f.agreed_by = "the second reviewer"; }), /a part in the work and no name/);
});

test("something was weighed and something was turned down", t => {
  const { run } = group(t);
  says(run(f => { f.candidates.pop(); f.ranking.pop(); }), /nothing was rejected/);
  says(run(f => { f.ranking = []; }), /nothing is ranked/);
});

test("the ranking decides, without rings or gaps", t => {
  const { run } = group(t);
  says(run(f => { const p = f.ranking.at(-1); [p.better, p.worse] = [p.worse, p.better]; }), /coldfire-swords was preferred to/);
  says(run(f => { f.ranking.push({ better: f.candidates[2].id, worse: f.candidates[0].id, reason: "x" }); }), /runs in a ring/);
  says(run(f => { f.ranking.pop(); }), /coldfire-swords is in no pair/);
  says(run(f => { f.ranking[0].reason = ""; }), /ranking\[0\]\.reason is empty/);
});

test("ids must be in the sources, and a view must agree", t => {
  const { run } = group(t);
  says(run(f => { f.candidates.at(-1).shows.entity_ids = ["nobody"]; }), /“nobody”, which is not in the sources/);
  says(run(f => { f.candidates.find(c => c.id === "coldfire").form = "stars"; }), /is stars here and land in its view/);
  says(run(f => { f.candidates.splice(1, 1); }), /has a view but is no candidate/);
  says(run(f => { delete f.ranking; }), /lacks ranking/);
});

test("4-tier hierarchy enforces timeline-first monotonic order, disallows speculative visuals, and allows non-blood Tier 3 relations", t => {
  const { run, dir } = group(t);
  // 1. Disallow tier "speculative" via schema validation.
  says(run(f => { f.candidates[1].tier = "speculative"; }), /is not one of timeline, atlas, relations, structure, canonical/);

  // 2. Disallow epistemic_thread_ids or hypothesis_ids on admitted sheets.
  const epId = read(path.join(dir, "structures.json")).epistemic_threads[0]?.id;
  if (epId) {
    const viewFile = path.join(dir, "sheets", "coldfire-timeline.json");
    const orig = read(viewFile);
    fs.writeFileSync(viewFile, JSON.stringify({ ...orig, scope: { ...orig.scope, epistemic_thread_ids: [epId] } }));
    says(run(), /epistemic_thread_ids or hypothesis_ids/);
    fs.writeFileSync(viewFile, JSON.stringify(orig));
  }

  // 3. Enforce monotonic order (timeline <= atlas <= relations <= structure) and timeline first.
  says(run(f => {
    const tlIdx = f.candidates.findIndex(c => c.id === "coldfire-timeline");
    const mapIdx = f.candidates.findIndex(c => c.id === "coldfire");
    [f.candidates[tlIdx], f.candidates[mapIdx]] = [f.candidates[mapIdx], f.candidates[tlIdx]];
  }), /must lead with a Tier 1 timeline|strict order: timeline → atlas → relations → structure/);

  // 4. Gracefully allow transitional legacy "canonical" tier groups.
  assert.deepEqual(run(f => { for (const c of f.candidates) if (c.decision === "admitted") c.tier = "canonical"; }).errors, []);

  // 5. Tier 3 relations sheet with oaths/bonds (form: "relations" or "genealogy:relations") is NOT rejected by blood-only 60% floor.
  const treeFile = path.join(dir, "sheets", "coldfire-genealogy.json");
  const origTree = read(treeFile);
  const allRels = read(path.join(dir, "entities.json")).relationships.map(r => r.id);
  fs.writeFileSync(treeFile, JSON.stringify({ ...origTree, recommended_form: "genealogy:relations", scope: { ...origTree.scope, relationship_ids: allRels } }));
  const relReport = run(f => {
    const c = f.candidates.find(x => x.id === "coldfire-genealogy");
    c.tier = "relations";
    c.form = "genealogy:relations";
  });
  assert.deepEqual(relReport.errors, []);
  fs.writeFileSync(treeFile, JSON.stringify(origTree));
});

test("the old form, a missing file and an unknown group all exit with 1", t => {
  const { run } = group(t);
  says(run(f => { f.version = 1; }), /version 1 of the format/);
  const done = spawnSync(process.execPath, ["tools/check-fitness.js", "--group", "no-such-group"], { cwd: root, encoding: "utf8" });
  assert.equal(done.status, 1);
  assert.match(done.stderr, /no-such-group/);
});

test("the list for the second reader does not say what the first one chose", () => {
  const candidates = ["a-tree", "a-map", "a-house"].map((id, i) => ({ id, question: "Who " + i + "?", form: "land", idea: "A picture with a river in it.", decision: i ? "rejected" : "admitted", reason: "Because." }));
  const list = blind("book", { candidates });
  assert.deepEqual(list.map(c => c.letter), ["A", "B", "C"]);
  assert.deepEqual(list.map(c => c.id).sort(), ["a-house", "a-map", "a-tree"]);
  for (const c of list) assert.deepEqual(Object.keys(c), ["letter", "id", "question", "form", "idea"]);
  candidates[0].idea = candidates[0].idea.repeat(2);
  assert.throws(() => blind("book", { candidates }), /give the choice away/);
  // On the command line the letters stand alone.
  const run = flag => spawnSync(process.execPath, ["tools/check-fitness.js", flag], { cwd: root, encoding: "utf8" });
  assert.match(run("--blind").stderr, /need --group/);
});
