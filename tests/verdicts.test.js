const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { blank, check, dataHash } = require("../tools/check-verdicts");

const root = path.resolve(__dirname, "..");

function desk(t) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "verdicts-")), at = { dataDir: path.join(base, "data"), dir: path.join(base, "verdicts") };
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  fs.mkdirSync(path.join(at.dataDir, "isle"), { recursive: true });
  fs.mkdirSync(at.dir);
  fs.writeFileSync(path.join(at.dataDir, "isle", "map.json"), "{\"id\":\"isle\"}");
  fs.writeFileSync(path.join(at.dataDir, "isle", "STAGE"), "wip");
  const good = { sheet: "isle", data_hash: dataHash("isle", at.dataDir), round: 1, judge: "first reader", scores: { composition: 8, craft: 7, legibility: 8, insight: 7 },
    faults: [{ what: "The sea is a little empty.", where: "the south-east" }], verdict: "accept", return_to: null };
  return { at, good, put: v => { fs.writeFileSync(path.join(at.dir, "isle.json"), JSON.stringify(v)); return check("isle", at); } };
}

test("a sound verdict stands until the data changes", t => {
  const { at, good, put } = desk(t);
  assert.equal(check("isle", at).state, "missing");
  assert.equal(put(good).state, "accepted");
  fs.writeFileSync(path.join(at.dataDir, "isle", "STAGE"), "live");
  assert.equal(check("isle", at).state, "accepted", "publishing a sheet does not change it");
  fs.writeFileSync(path.join(at.dataDir, "isle", "map.json"), "{\"id\":\"isle\",\"name\":\"Isle\"}");
  assert.equal(check("isle", at).state, "stale");
});

test("no sheet is accepted below the bar", t => {
  const { good, put } = desk(t);
  for (const scores of [{ composition: 9, craft: 9, legibility: 6, insight: 9 }, { composition: 7, craft: 7, legibility: 7, insight: 8 }]) {
    const r = put({ ...good, scores });
    assert.equal(r.state, "broken");
    assert.match(r.problems[0], /each must reach 7 and their mean 7\.5/);
  }
  assert.match(put({ ...good, faults: [{ what: "Two armies on two scales.", where: "the band", misleads: true }] }).problems[0], /misleads/);
});

test("a returned sheet says where to and why, and does not pass", t => {
  const { good, put } = desk(t);
  assert.match(put({ ...good, verdict: "return" }).problems[0], /without saying to which stage/);
  const r = put({ ...good, verdict: "return", return_to: "draw" });
  assert.equal(r.state, "returned");
  assert.match(r.problems[0], /returned to draw in round 1/);
});

test("each round has a new judge and keeps the ones before", t => {
  const { at, good, put } = desk(t);
  put({ ...good, verdict: "return", return_to: "draw" });
  const next = { ...blank("isle", at), judge: "second reader", scores: good.scores, faults: [], verdict: "accept" };
  assert.equal(next.round, 2);
  assert.equal(put(next).state, "accepted");
  assert.match(put({ ...next, judge: "First reader" }).problems[0], /same judge in two rounds/);
  assert.match(put({ ...next, earlier: [] }).problems[0], /must keep 1/);
});

test("a record with holes is refused", t => {
  const { good, put } = desk(t);
  for (const [change, says] of [[{ scores: { craft: 9 } }, /needs scores/], [{ judge: " " }, /names no judge/], [{ faults: ["dull"] }, /needs faults/], [{ verdict: "fine" }, /accept or return/], [{ mood: 1 }, /unknown field mood/], [{ sheet: "other" }, /is for "other"/]])
    assert.ok(put({ ...good, ...change }).problems.some(p => says.test(p)), String(says));
});

test("the command fails for an unknown sheet and for one never judged", () => {
  const run = (...args) => spawnSync(process.execPath, ["tools/check-verdicts.js", ...args], { cwd: root, encoding: "utf8" });
  assert.equal(run("no-such-sheet").status, 1);
  assert.match(run("--hash", "treasure-island").stdout, /^[0-9a-f]{16}\n$/);
  assert.match(run("--blank", "treasure-island").stdout, /"round": 1/);
});
