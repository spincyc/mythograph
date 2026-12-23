// tools/check-fitness.js on a copy of a real group, once put in order and then broken.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { check, draft } = require("../tools/check-fitness");

const root = path.resolve(__dirname, "..");
const read = file => JSON.parse(fs.readFileSync(file, "utf8"));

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
    view.idea ||= "One picture that no other sheet has.";
    if (at === tree) view.scope.relationship_ids = view.scope.relationship_ids.filter(id => kept.has(kind.get(id)));
    fs.writeFileSync(at, JSON.stringify(view));
  }
  const fitness = draft("coldfire", { sourcesDir });
  for (const c of fitness.candidates) {
    Object.assign(c, { reason: "It shows what the text cannot.", idea: "One picture that no other sheet has." });
    for (const p of c.parts || []) p.part = "its own quarter of the sheet";
  }
  fitness.ranking.forEach(p => { p.reason = "The first is the picture a reader would hang."; });
  fitness.candidates.push({ id: "coldfire-swords", level: "volume", work_ids: ["black-sun-rising"], question: "Which blades does Tarrant carry?", form: "diagram:board", idea: "Three swords side by side.",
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

test("a full record passes, and its counts come from the sources", t => {
  const { run } = group(t), report = run();
  assert.deepEqual(report.errors, []);
  const tree = report.candidates.find(c => c.id === "coldfire-genealogy");
  assert.ok(tree.records > 40 && tree.lineage >= 0.6);
  assert.equal(report.volumes.length, 5);
  assert.ok(report.volumes.every(v => v.answered_by.length));
});

test("a company of friends is not admitted as a family tree", t => {
  // The published tree: 64 ties, most of them oaths, bonds and patronage.
  const { run, dir } = group(t), file = path.join(dir, "sheets", "coldfire-genealogy.json"), view = read(file);
  view.scope.relationship_ids = read(path.join(root, "sources", "coldfire", "sheets", "coldfire-genealogy.json")).scope.relationship_ids;
  fs.writeFileSync(file, JSON.stringify({ ...view, scope: { ...view.scope, relationship_ids: read(path.join(dir, "entities.json")).relationships.map(r => r.id) } }));
  says(run(), /coldfire-genealogy is no family tree: \d\d% of \d+ links.*oath/);
});

test("two admitted sheets may not ask one question", t => {
  const { run } = group(t);
  says(run(f => { f.candidates[1].question = f.candidates[0].question; }), /ask the same question/);
  says(run(f => { f.candidates[1].question = "What is it"; }), /does not ask its question as a question/);
});

test("every volume is answered by a sheet of its own or a named part of a shared one", t => {
  const { run } = group(t);
  says(run(f => { for (const c of f.candidates) c.parts = c.parts?.filter(p => p.work_id !== "dominion"); }), /no admitted sheet answers Dominion/);
  says(run(f => { f.candidates[0].parts[0].part = ""; }), /part is empty/);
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
  says(run(f => { f.candidates[0].form = "stars"; }), /is stars here and land in its view/);
  says(run(f => { f.candidates.splice(1, 1); }), /has a view but is no candidate/);
  says(run(f => { delete f.ranking; }), /lacks ranking/);
});

test("the old form, a missing file and an unknown group all exit with 1", t => {
  const { run } = group(t);
  says(run(f => { f.version = 1; }), /version 1 of the format/);
  const done = spawnSync(process.execPath, ["tools/check-fitness.js", "--group", "no-such-group"], { cwd: root, encoding: "utf8" });
  assert.equal(done.status, 1);
  assert.match(done.stderr, /no-such-group/);
});
