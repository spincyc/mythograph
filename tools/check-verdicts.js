#!/usr/bin/env node
// Checks verdicts/<sheet>.json, the word of someone who looked at a sheet and did not
// draw it (docs/algorithm.md, stage 6). A verdict holds only for the data it judged.
//
//   node tools/check-verdicts.js coldfire          exits 1 unless the sheet stands accepted
//   node tools/check-verdicts.js                   every sheet at standard 3, and every verdict there is
//   node tools/check-verdicts.js --hash coldfire   the hash to write into a verdict
//   node tools/check-verdicts.js --blank coldfire  a verdict to fill in, with the next round's number
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { parseArgs } = require("node:util");

const ROOT = path.resolve(__dirname, "..");
const SCORES = ["composition", "craft", "legibility", "insight"];
const STAGES = ["draw", "choose", "source", "read"];
const LEAST = 7, MEAN = 7.5;

const readJSON = file => JSON.parse(fs.readFileSync(file, "utf8"));
const filesIn = (dir, at = "") => fs.readdirSync(path.join(dir, at), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? filesIn(dir, path.join(at, e.name)) : [path.join(at, e.name)]));

// STAGE says whether a sheet is shown, not what is on it.
function dataHash(sheet, dataDir = path.join(ROOT, "data")) {
  const dir = path.join(dataDir, sheet), sum = crypto.createHash("sha256");
  if (!/^[a-z0-9][a-z0-9-]*$/.test(sheet) || !fs.existsSync(path.join(dir, "map.json"))) throw new Error(`There is no sheet ${sheet}.`);
  for (const file of filesIn(dir).filter(f => f !== "STAGE").sort()) sum.update(file.split(path.sep).join("/") + "\0").update(fs.readFileSync(path.join(dir, file))).update("\0");
  return sum.digest("hex").slice(0, 16);
}

const mean = scores => SCORES.reduce((n, k) => n + scores[k], 0) / SCORES.length;
const passes = v => SCORES.every(k => v.scores[k] >= LEAST) && mean(v.scores) >= MEAN && !v.faults.some(f => f.misleads);

// What is wrong with the record itself, apart from what it says of the sheet.
function shape(v, sheet, earlier = false) {
  const out = [], want = (ok, text) => { if (!ok) out.push(text); }, text = s => typeof s === "string" && s.trim();
  if (!v || typeof v !== "object" || Array.isArray(v)) return ["is not a record"];
  const known = ["sheet", "data_hash", "round", "judge", "scores", "faults", "verdict", "return_to", ...(earlier ? [] : ["earlier"])];
  for (const k of Object.keys(v)) want(known.includes(k), `has the unknown field ${k}`);
  want(v.sheet === sheet, `says it is for ${JSON.stringify(v.sheet)}`);
  want(/^[0-9a-f]{16}$/.test(v.data_hash), "has no data_hash; --hash prints it");
  want(Number.isInteger(v.round) && v.round > 0, "has no round, counted from 1");
  want(text(v.judge), "names no judge");
  const scored = v.scores && Object.keys(v.scores).sort().join() === [...SCORES].sort().join() && SCORES.every(k => typeof v.scores[k] === "number" && v.scores[k] >= 0 && v.scores[k] <= 10);
  want(scored, `needs scores from 0 to 10 for ${SCORES.join(", ")}`);
  const faulted = Array.isArray(v.faults) && v.faults.every(f => f && text(f.what) && text(f.where) && (f.misleads === undefined || typeof f.misleads === "boolean"));
  want(faulted, "needs faults, each with what and where, and misleads: true when it tells the reader something false");
  want(["accept", "return"].includes(v.verdict), "needs a verdict of accept or return");
  if (v.verdict === "return") {
    want(STAGES.includes(v.return_to), `returns the sheet without saying to which stage: ${STAGES.join(", ")}`);
    want(v.faults?.length, "returns the sheet without naming a fault");
  } else want(v.return_to == null, "accepts the sheet and also returns it");
  if (scored && faulted && v.verdict === "accept" && !passes(v))
    out.push(v.faults.some(f => f.misleads) ? "accepts a sheet with a fault that misleads" : `accepts scores of ${SCORES.map(k => v.scores[k]).join(", ")}; each must reach ${LEAST} and their mean ${MEAN}`);
  return out;
}

function check(sheet, { dataDir = path.join(ROOT, "data"), dir = path.join(ROOT, "verdicts") } = {}) {
  const hash = dataHash(sheet, dataDir), file = path.join(dir, sheet + ".json");
  if (!fs.existsSync(file)) return { sheet, state: "missing", problems: ["has no verdict"] };
  let v;
  try { v = readJSON(file); } catch (e) { return { sheet, state: "broken", problems: ["is not JSON: " + e.message] }; }
  const problems = shape(v, sheet), earlier = v?.earlier || [];
  if (!problems.length) {
    if (!Array.isArray(earlier) || earlier.length !== v.round - 1) problems.push(`is round ${v.round} and keeps ${earlier.length} earlier verdicts in earlier; it must keep ${v.round - 1}`);
    else {
      earlier.forEach((e, i) => problems.push(...shape(e, sheet, true).map(p => `round ${i + 1} ${p}`), ...(e?.round === i + 1 ? [] : [`earlier[${i}] should be round ${i + 1}`])));
      const judges = [...earlier, v].map(e => e?.judge?.trim().toLowerCase());
      if (new Set(judges).size < judges.length) problems.push("has the same judge in two rounds; each round needs a new one");
    }
  }
  if (problems.length) return { sheet, state: "broken", problems };
  if (v.data_hash !== hash) return { sheet, state: "stale", problems: [`judged data ${v.data_hash}, and the sheet is now ${hash}. It needs a new round`] };
  if (v.verdict === "return") return { sheet, state: "returned", problems: [`was returned to ${v.return_to} in round ${v.round}: ${v.faults.slice(0, 3).map(f => f.what).join("; ")}`] };
  return { sheet, state: "accepted", problems: [], round: v.round, mean: mean(v.scores) };
}

function blank(sheet, { dataDir, dir = path.join(ROOT, "verdicts") } = {}) {
  const file = path.join(dir, sheet + ".json"), last = fs.existsSync(file) ? readJSON(file) : null, { earlier = [], ...before } = last || {};
  return { sheet, data_hash: dataHash(sheet, dataDir), round: last ? last.round + 1 : 1, judge: "", scores: Object.fromEntries(SCORES.map(k => [k, null])), faults: [{ what: "", where: "", misleads: false }], verdict: "", return_to: null,
    ...(last ? { earlier: [...earlier, before] } : {}) };
}

function main() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { hash: { type: "boolean" }, blank: { type: "boolean" }, json: { type: "boolean" }, help: { type: "boolean" } } });
  if (values.help) return console.log("node tools/check-verdicts.js [SHEET...] [--hash | --blank | --json]");
  if (values.hash || values.blank) {
    if (!positionals.length) throw new Error("Name a sheet.");
    for (const id of positionals) console.log(values.hash ? dataHash(id) : JSON.stringify(blank(id), null, 2));
    return;
  }
  const dir = path.join(ROOT, "verdicts"), data = path.join(ROOT, "data");
  const three = fs.readdirSync(data).filter(id => { const f = path.join(data, id, "map.json"); return fs.existsSync(f) && readJSON(f).standard === 3; });
  const written = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith(".json")).map(f => f.slice(0, -5)) : [];
  const ids = positionals.length ? positionals : [...new Set([...three, ...written])].sort();
  const results = ids.map(id => {
    try { return check(id); } catch (e) { return { sheet: id, state: "broken", problems: [e.message] }; }
  });
  if (values.json) console.log(JSON.stringify(results, null, 2));
  else {
    for (const r of results) console.log(r.problems.length ? `  ${r.sheet} ${r.problems.join("\n    ")}` : `  ${r.sheet} accepted in round ${r.round}, mean ${r.mean.toFixed(2)}`);
    console.log(`${results.filter(r => r.state === "accepted").length} of ${results.length} sheets accepted${positionals.length ? "" : `; ${three.length} at standard 3 need a verdict`}.`);
  }
  if (results.some(r => r.state !== "accepted")) process.exitCode = 1;
}

if (require.main === module) {
  try { main(); } catch (e) { console.error(e.message); process.exitCode = 1; }
}
module.exports = { blank, check, dataHash, passes };
