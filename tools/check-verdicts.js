#!/usr/bin/env node
// Checks verdicts/<sheet>.json, the word of someone who looked at a sheet and did not
// draw it (docs/algorithm.md, stage 6). A verdict holds only for the picture it judged.
//
//   node tools/check-verdicts.js coldfire          exits 1 unless the sheet stands accepted
//   node tools/check-verdicts.js --group coldfire  the same for every sheet of a group
//   node tools/check-verdicts.js                   every sheet that needs a verdict, and every verdict there is
//   node tools/check-verdicts.js --picture coldfire   the mark of what the sheet looks like now
//   node tools/check-verdicts.js --blank coldfire --maker NAME > round.json    a round to fill in
//   node tools/check-verdicts.js --blank coldfire --words                      a short round, when only notes changed
//   node tools/check-verdicts.js --blank coldfire --mend                       a short round, when a small thing in the picture was mended
//   node tools/check-verdicts.js --record round.json                           puts it after the others
const crypto = require("node:crypto");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { parseArgs } = require("node:util");
const { readStage } = require("../engine/spec");
const { siteBooks } = require("./site-books");
const baseline = require("./review/baseline");
const { isName, plainName } = require("./review/names");

const ROOT = path.resolve(__dirname, "..");
const DATA = path.join(ROOT, "data"), DIR = path.join(ROOT, "verdicts");
const SCORES = ["composition", "craft", "legibility", "insight"];
const STAGES = ["draw", "choose", "source", "read"];
const FIELDS = ["round", "picture", "words", "maker", "judge", "scores", "faults", "answered", "captions", "siblings", "read", "mended", "changed", "pictures", "verdict", "return_to"];
const LEAST = 7, MEAN = 7.5;
const MEND = 0.05; // the share of a plate that may change before it is another picture
// A fault told in these words is one that misleads.
const UNTRUE = /\b(?:false(?:ly|hood)?|untrue|not true|incorrect(?:ly)?|(?:is|are) wrong|wrongly|contradicts?)\b/i;

const readJSON = file => JSON.parse(fs.readFileSync(file, "utf8"));
const text = s => typeof s === "string" && Boolean(s.trim());
const said = s => (String(s ?? "").match(/[\p{L}\d]+/gu) || []).length;
const mark = (...parts) => crypto.createHash("sha256").update(parts.join("\0")).digest("hex").slice(0, 16);
const count = (n, noun) => `${n} ${noun}${n === 1 ? "" : "s"}`;

function pictureOf(sheet, dataDir = DATA) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(sheet) || !fs.existsSync(path.join(dataDir, sheet, "map.json"))) throw new Error(`There is no sheet ${sheet}.`);
  return require("./review/likeness").pictureOf(sheet, dataDir);
}

// ── What a round looked at ─────────────────────────────────────────────────

const filesOf = (dir) => fs.readdirSync(dir, { recursive: true }).map(String).filter(f => f.endsWith(".json")).sort();

// A mark for the words that open on a click: names, dates, notes and places in the book.
// The picture does not show them, and a false one misleads all the same.
function wordsOf(sheet, dataDir = DATA, { limits = true } = {}) {
  const dir = path.join(dataDir, sheet), out = [], KEYS = new Set(["name", "label", "title", "text", "note", "date", "time", "locator", ...(limits ? ["limits"] : [])]);
  const walk = v => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === "object") for (const [k, s] of Object.entries(v)) if (typeof s === "string") { if (KEYS.has(k)) out.push(k + "=" + s.trim()); } else walk(s); };
  for (const f of filesOf(dir)) walk(readJSON(path.join(dir, f)));
  return mark(...out);
}

// The captions on a plate that rest on a record, each beside what the record says.
function captionsOf(sheet, dataDir = DATA) {
  const dir = path.join(dataDir, sheet), docs = filesOf(dir).map(f => readJSON(path.join(dir, f))), places = docs.find(d => d?.ids && d.titles);
  if (!places) return [];
  const { byId } = require("./review/facts").factsOf(require("./data").compile({ spec: path.join(dir, "map.json"), reliefTier: "none" }).worlds[0]) || { byId: {} };
  const visits = new Map(docs.flatMap(d => (Array.isArray(d?.routes) ? d.routes : [])).flatMap(r => r.visits || []).filter(v => v.id).map(v => [v.id, v]));
  // The name of a region has an id too. Only a happening can be told of falsely.
  return Object.entries(places.ids).filter(([t]) => places.titles[t]).flatMap(([t, id]) => { const r = byId.events?.get(id) || byId.scenes?.get(id) || visits.get(id); return r ? [{ text: t, source: id, says: r.note || r.name || r.label || r.title }] : []; });
}

// The pictures of a round, from the pack.json that tools/shots.py writes. Returns the mark of each file.
function looked(sheet, file, dataDir, { plates = false } = {}) {
  const how = `python3 tools/shots.py ${sheet} --reader --select "journey=NAME" --out DIR makes them, and pack is the path of the pack.json there`;
  if (!text(file) || !fs.existsSync(file)) throw new Error(`${sheet} was not recorded: the round names no pictures that were looked at. ${how}`);
  const shots = (readJSON(file).files || []).filter(s => s.sheet === sheet || String(s.file).startsWith(sheet + "-")), problems = [];
  const has = (what, test) => { if (!shots.some(test)) problems.push(`the pictures have no ${what}`); };
  has("plate", s => s.kind === "plate");
  if (!plates) {
    for (const view of ["desktop", "phone"]) has(`reader on a ${view}`, s => s.kind === "reader" && s.view === view);
    has("reader with something chosen in it", s => s.kind === "reader" && s.select);
  }
  const drawn = Math.max(...filesOf(path.join(dataDir, sheet)).map(f => fs.statSync(path.join(dataDir, sheet, f)).mtimeMs)), pictures = {};
  for (const s of shots) {
    const at = path.join(path.dirname(file), s.file);
    if (s.problem) problems.push(`${s.file}: ${s.problem}`);
    else if (!fs.existsSync(at)) problems.push(`${s.file} is in the list and not on disk`);
    else if (fs.statSync(at).mtimeMs < drawn) problems.push(`${s.file} is older than the sheet`);
    else pictures[s.file] = mark(fs.readFileSync(at).toString("base64"));
  }
  if (problems.length) throw new Error(`${sheet} was not recorded:\n  - ${problems.slice(0, 8).join("\n  - ")}\n  ${how}`);
  return pictures;
}

// How much of the plate a mend changed, held against the pictures of the last full round, so that
// many small mends cannot add up to another picture unseen.
function changedSince(sheet, before, after, full) {
  if (!text(before) || !fs.existsSync(before)) throw new Error(`${sheet} was not recorded: before is the path of the pack.json that round ${full.round} was judged from`);
  const plates = file => (readJSON(file).files || []).filter(s => s.kind === "plate" && String(s.file).startsWith(sheet + "-") && !s.box && Object.hasOwn(full.pictures, s.file)).map(s => s.file);
  const both = plates(before).filter(f => plates(after).includes(f)), out = [];
  if (!both.length) throw new Error(`${sheet} was not recorded: the two packs share no plate that round ${full.round} looked at`);
  for (const f of both) {
    const [a, b] = [before, after].map(p => path.join(path.dirname(p), f));
    if (!fs.existsSync(a) || mark(fs.readFileSync(a).toString("base64")) !== full.pictures[f]) throw new Error(`${sheet} was not recorded: ${a} is not the picture that was judged in round ${full.round}`);
    const run = spawnSync("python3", [path.join(__dirname, "changed.py"), a, b], { encoding: "utf8" });
    if (run.status !== 0) throw new Error(`${f} could not be compared: ${run.stderr.trim().split("\n").at(-1)}`);
    out.push(JSON.parse(run.stdout).share);
  }
  return Math.max(...out);
}

// The other plates that show places of this one, and what tools/check-ground.js finds wrong. A sheet
// alone can be beautiful and true and still put a village on the wrong side of the town.
const ALIKE = {
  siblings: (sheet, dataDir) => require("./check-ground").siblings(sheet, { dataDir }),
  held: (sheet, dataDir) => ["./check-ground", "./check-clock", "./check-journeys"].flatMap((tool) => require(tool).held(sheet, { dataDir })),
};

const mean = scores => SCORES.reduce((n, k) => n + scores[k], 0) / SCORES.length;
// The picture passed, and at most its words were sent back.
const stood = v => Boolean(v?.scores) && (v.verdict === "accept" || ["source", "read"].includes(v.return_to) && passes({ ...v, faults: [] }));
const passes = v => SCORES.every(k => v.scores[k] >= LEAST) && mean(v.scores) >= MEAN && !v.faults.some(f => f.misleads);

// What is wrong with one round, apart from what it says of the sheet.
function shape(v, n) {
  const out = [], want = (ok, says) => { if (!ok) out.push(says); };
  if (!v || typeof v !== "object" || Array.isArray(v)) return ["is not a record"];
  for (const k of Object.keys(v)) want(FIELDS.includes(k), `has the unknown field ${k}`);
  want(v.round === n, `says it is round ${JSON.stringify(v.round)} and stands in place ${n}`);
  want(/^[0-9a-f]{16}$/.test(v.picture), "does not say which picture it judged; --blank writes it");
  want(/^[0-9a-f]{16}$/.test(v.words), "does not say which words it read; --blank writes the mark");
  for (const who of ["maker", "judge"]) want(isName(v[who]), `names no ${who}${text(v[who]) ? `: ${JSON.stringify(v[who])} is a part in the work and no name` : ""}`);
  want(!plainName(v.judge) || plainName(v.judge) !== plainName(v.maker), `was judged by ${JSON.stringify(v.judge)}, who made the sheet as ${JSON.stringify(v.maker)}. A number does not make another person`);
  // A short round follows a change of words alone. It says what was read and gives no scores.
  // So does one that follows a small mend. It says what was mended and how much of the plate changed.
  const mend = v.mended !== undefined, short = v.read !== undefined || mend, scored = v.scores && Object.keys(v.scores).sort().join() === [...SCORES].sort().join() && SCORES.every(k => typeof v.scores[k] === "number" && v.scores[k] >= 0 && v.scores[k] <= 10);
  if (mend) {
    want(said(v.mended) >= 6, "needs mended: what changed in the picture, and what it was held against");
    want(v.read === undefined && v.scores === undefined, "is a round for a mend and also gives scores or read");
    want(typeof v.changed === "number" && v.changed <= MEND, `changed ${(100 * v.changed).toFixed(1)} % of the plate. More than ${100 * MEND} % is another picture and needs a full round`);
    want(v.pictures && Object.keys(v.pictures).length, "names no pictures that were looked at");
  } else if (short) { want(said(v.read) >= 6, "needs read: which words changed, and what they were held against"); want(v.scores === undefined, "is a round of words and gives scores"); }
  else {
    want(scored, `needs scores from 0 to 10 for ${SCORES.join(", ")}`);
    want(v.pictures && Object.keys(v.pictures).length, "names no pictures that were looked at");
  }
  const listed = Array.isArray(v.faults), faulted = listed && v.faults.every(f => f && text(f.what) && text(f.where) && typeof f.misleads === "boolean" && Object.keys(f).length === 3);
  want(faulted, "needs faults, each with what and where, and with misleads true or false: does it tell the reader something that is not so?");
  if (faulted) for (const f of v.faults) want(f.misleads || !UNTRUE.test(f.what), `says ${JSON.stringify(f.what)} and that it does not mislead. Say misleads: true, or say what is only ugly about it`);
  for (const c of v.captions || []) want(typeof c?.true === "boolean", `does not say whether the caption ${JSON.stringify(c?.text)} is true`);
  for (const s of v.siblings || []) {
    want(typeof s?.agrees === "boolean", `does not say whether the sheet agrees with ${s?.sheet}. Look at both side by side: does each place lie the same way from its neighbours, and does the same thing have the same name?`);
    want(s?.agrees !== false || said(s.note) >= 4, `says that it does not agree with ${s?.sheet} and not in note what differs`);
  }
  want(["accept", "return"].includes(v.verdict), "needs a verdict of accept or return");
  if (v.verdict === "return") {
    want(STAGES.includes(v.return_to), `returns the sheet without saying to which stage: ${STAGES.join(", ")}`);
    want(listed && v.faults.length, "returns the sheet without naming a fault");
  } else want(v.return_to == null, "accepts the sheet and also returns it");
  if (v.verdict === "accept") {
    want(short || !listed || v.faults.length, "accepts the sheet and names no fault. No picture is without one: write down its weakest thing");
    for (const c of v.captions || []) want(c?.true !== false, `accepts the sheet with the untrue caption ${JSON.stringify(c.text)}`);
    for (const s of v.siblings || []) want(s?.agrees !== false, `accepts the sheet although it does not agree with ${s.sheet}. One of the two is wrong: return this one, or have ${s.sheet} drawn again first`);
    if (short && faulted) want(!v.faults.some(f => f.misleads), "accepts a sheet with a fault that misleads");
  }
  if (scored && faulted && v.verdict === "accept" && !passes(v))
    out.push(v.faults.some(f => f.misleads) ? "accepts a sheet with a fault that misleads" : `accepts scores of ${SCORES.map(k => v.scores[k]).join(", ")}; each must reach ${LEAST} and their mean ${MEAN}`);
  return out;
}

// What is wrong with all the rounds of a sheet, one after the other.
function rejects(r, v) {
  return r.verdict === "return" && r.picture === v.picture && (r.words === v.words || ["draw", "choose"].includes(r.return_to));
}

function inOrder(rounds) {
  const out = rounds.flatMap((v, i) => shape(v, i + 1).map(p => `round ${i + 1} ${p}`));
  if (out.length) return out;
  const seen = new Map();
  rounds.forEach((v, i) => {
    const who = plainName(v.judge), before = rounds[i - 1], full = rounds.slice(0, i).findLast(r => r.scores), shown = rounds.slice(0, i).findLast(r => r.read === undefined);
    // Whoever knows the sheet may read its new words or look at a small mend. A picture needs new eyes.
    if (v.mended !== undefined) {
      if (!stood(full)) out.push(`round ${i + 1} looks at a mend, and the last full round did not accept the picture`);
    } else if (v.read !== undefined) {
      if (!stood(shown?.scores ? shown : shown?.verdict === "accept" && full) || shown.picture !== v.picture) out.push(`round ${i + 1} reads only the words, and no round has accepted this picture`);
    } else {
      if (seen.has(who)) out.push(`round ${i + 1} has the same judge as round ${seen.get(who)}; each round needs a new one`);
      seen.set(who, i + 1);
    }
    if (rounds.slice(0, i).some(r => plainName(r.maker) === who)) out.push(`round ${i + 1} was judged by ${JSON.stringify(v.judge)}, who made the sheet of an earlier round`);
    // Otherwise a second opinion would do instead of a better picture.
    if (v.verdict === "accept") for (const [k, r] of rounds.slice(0, i).entries()) if (rejects(r, v)) { out.push(`round ${i + 1} accepts the very picture that round ${k + 1} returned to ${r.return_to}`); break; }
    if (before?.verdict === "return") {
      const open = before.faults.filter(f => !(Array.isArray(v.answered) && v.answered.some(a => a?.fault === f.what && said(a.now) >= 3)));
      if (open.length) out.push(`round ${i + 1} does not say in answered what became of: ${open.map(f => f.what).join("; ")}`);
    }
  });
  return out;
}

// ── The ledger ─────────────────────────────────────────────────────────────

// verdicts/rounds.jsonl has a line for each round of each sheet, in the order they came.
// Its seal is made from the round and the seal before, so no round can be changed, left
// out or put in between without the ledger showing it. git shows a change of the ledger.
const sorted = v => (Array.isArray(v) ? v.map(sorted) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sorted(v[k])])) : v);
const seal = (sheet, before, round) => crypto.createHash("sha256").update([sheet, before || "", JSON.stringify(sorted(round))].join("\0")).digest("hex").slice(0, 16);
const lines = s => s.split("\n").filter(Boolean);

function ledger(dir) {
  const file = path.join(dir, "rounds.jsonl");
  return fs.existsSync(file) ? lines(fs.readFileSync(file, "utf8")).map((line, i) => { try { return JSON.parse(line); } catch { throw new Error(`verdicts/rounds.jsonl:${i + 1} is not JSON`); } }) : [];
}

function sealed(sheet, rounds, dir) {
  const rows = ledger(dir).filter(r => r.sheet === sheet);
  let last;
  for (const [i, round] of rounds.entries()) {
    last = seal(sheet, last, round);
    if (!rows[i]) return [`round ${i + 1} is not in verdicts/rounds.jsonl. Rounds are put in with --record`];
    if (rows[i].seal !== last) return [`round ${i + 1} is not as it was recorded. A round is never changed: put a new one after it with --record`];
  }
  return rows.length > rounds.length ? [`keeps ${count(rounds.length, "round")} of the ${rows.length} that were recorded`] : [];
}

// The lines that the last commit has and the ledger of today has not.
function dropped(dir) {
  const said = spawnSync("git", ["show", "HEAD:./rounds.jsonl"], { cwd: dir, encoding: "utf8" });
  if (said.status !== 0) return [];
  const file = path.join(dir, "rounds.jsonl"), now = new Set(fs.existsSync(file) ? lines(fs.readFileSync(file, "utf8")) : []);
  return lines(said.stdout).filter(line => !now.has(line)).map(line => JSON.parse(line));
}

// ── One sheet ──────────────────────────────────────────────────────────────

function roundsOf(sheet, dir) {
  const file = path.join(dir, sheet + ".json");
  if (!fs.existsSync(file)) return { rounds: [], problems: [] };
  let v;
  try { v = readJSON(file); } catch (e) { return { rounds: [], problems: ["is not JSON: " + e.message] }; }
  if (!v || typeof v !== "object" || !Array.isArray(v.rounds) || !v.rounds.length) return { rounds: [], problems: ["holds no rounds. verdicts/README.md has the format"] };
  const problems = [];
  if (v.sheet !== sheet) problems.push(`says it is for ${JSON.stringify(v.sheet)}`);
  for (const k of Object.keys(v)) if (!["sheet", "rounds"].includes(k)) problems.push(`has the unknown field ${k}`);
  return { rounds: v.rounds, problems };
}

function check(sheet, { dataDir = DATA, dir = DIR, picture } = {}) {
  const { rounds, problems } = roundsOf(sheet, dir), lost = dropped(dir).filter(r => r.sheet === sheet);
  const hasMap = fs.existsSync(path.join(dataDir, sheet, "map.json"));
  const stage = hasMap ? readStage(path.join(dataDir, sheet)) : "off";
  const retired = hasMap ? stage === "off" : Boolean(rounds.length || lost.length);
  if (lost.length) problems.push(`has lost ${count(lost.length, "round")} that the last commit had`);
  if (!rounds.length && !problems.length) {
    const gone = sealed(sheet, [], dir);
    return gone.length ? { sheet, state: "broken", retired, problems: gone } : { sheet, state: "missing", retired: false, problems: ["has no verdict"] };
  }
  if (!problems.length) problems.push(...sealed(sheet, rounds, dir));
  if (!problems.length) problems.push(...inOrder(rounds));
  if (problems.length) return { sheet, state: "broken", retired, problems };
  if (stage === "off") {
    const v = rounds.at(-1), scored = rounds.findLast(r => r.scores);
    if (v.verdict === "return") return { sheet, state: "returned", retired: true, problems: [`was returned to ${v.return_to} in round ${v.round} before retirement`], round: v.round };
    return { sheet, state: "accepted", retired: true, problems: [], round: v.round, mean: scored ? mean(scored.scores) : 0 };
  }
  const pic = picture ?? pictureOf(sheet, dataDir);
  const v = rounds.at(-1);
  if (v.picture !== pic) return { sheet, state: "stale", retired: false, problems: [`looks different from the picture of round ${v.round} (${v.picture} then, ${pic} now). A small mend needs a short look, --blank ${sheet} --mend, and anything more a new round`] };
  if (v.verdict === "return") return { sheet, state: "returned", retired: false, problems: [`was returned to ${v.return_to} in round ${v.round}: ${v.faults.slice(0, 3).map(f => f.what).join("; ")}`] };
  // Until December 2026 a round did not mark what a sheet says of its limits.
  if (v.words !== wordsOf(sheet, dataDir) && v.words !== wordsOf(sheet, dataDir, { limits: false })) return { sheet, state: "reread", retired: false, problems: [`has other words than in round ${v.round}, and the same picture. Someone who did not write them reads the new ones: --blank ${sheet} --words`] };
  return { sheet, state: "accepted", retired: false, problems: [], round: v.round, mean: mean(rounds.findLast(r => r.scores).scores) };
}

// words: a short round, for a sheet whose picture stands accepted and whose notes changed.
// mend: one for an accepted sheet in which a small thing was mended.
function blank(sheet, { dataDir = DATA, dir = DIR, maker = "", words = false, mend = false, alike = ALIKE } = {}) {
  const { rounds } = roundsOf(sheet, dir), captions = captionsOf(sheet, dataDir), before = rounds.at(-1), siblings = words || mend ? [] : alike.siblings(sheet, dataDir);
  return { sheet, round: rounds.length + 1, picture: pictureOf(sheet, dataDir), words: wordsOf(sheet, dataDir), maker, judge: "",
    ...(words ? { read: "" } : mend ? { mended: "", pack: "", before: "" } : { pack: "", scores: Object.fromEntries(SCORES.map(k => [k, null])) }),
    ...(before?.verdict === "return" && { answered: before.faults.map(f => ({ fault: f.what, now: "" })) }),
    ...(captions.length && { captions: captions.map(c => ({ ...c, true: null })) }),
    ...(siblings.length && { siblings: siblings.map(s => ({ ...s, agrees: null, note: "" })) }),
    faults: words || mend ? [] : [{ what: "", where: "", misleads: null }], verdict: "", return_to: null };
}

// Puts a filled round after the others. Nothing is written unless all of them are sound.
function record({ sheet, pack, before, ...round }, { dataDir = DATA, dir = DIR, alike = ALIKE } = {}) {
  if (!text(sheet)) throw new Error("The round does not say which sheet it is for.");
  const picture = pictureOf(sheet, dataDir), { rounds, problems } = roundsOf(sheet, dir), all = [...rounds, round];
  delete round.pictures;
  delete round.changed;
  if (round.mended !== undefined) {
    const full = rounds.findLast(r => r.scores);
    if (!stood(full)) throw new Error(`${sheet} was not recorded: a mend follows a round that accepted the picture, and there is none`);
    round.pictures = looked(sheet, pack, dataDir, { plates: true });
    round.changed = changedSince(sheet, before, pack, full);
  } else if (round.read === undefined) round.pictures = looked(sheet, pack, dataDir);
  const asked = captionsOf(sheet, dataDir), unread = asked.filter(c => !(round.captions || []).some(o => o?.text === c.text));
  if (unread.length) problems.push(`does not say of each caption whether it is true: ${unread.map(c => JSON.stringify(c.text)).join(", ")}`);
  if (round.captions) round.captions = round.captions.map(c => ({ text: c.text, source: c.source, true: c.true }));
  if (round.scores) {
    const beside = alike.siblings(sheet, dataDir).filter(s => !(round.siblings || []).some(o => o?.sheet === s.sheet));
    if (beside.length) problems.push(`does not say in siblings whether it agrees with ${beside.map(s => `${s.sheet} (${s.places} places on both)`).join(", ")}. --blank lists them`);
  }
  if (round.words !== wordsOf(sheet, dataDir)) problems.push("the words of the sheet have changed since the round was begun. Read them again");
  if (round.verdict === "accept") {
    // What the review can find, no judge may wave through.
    const must = require("./review").held(require("./data").compile({ spec: path.join(dataDir, sheet, "map.json"), reliefTier: "none" }).worlds[0]).findings.filter(f => f.level === "must");
    const off = round.scores ? alike.held(sheet, dataDir) : [];
    if (off.length) problems.push(`it is not yet right against the book and its siblings: ${off.slice(0, 3).map(f => `${f.kind}: ${f.text}`).join("; ")}`);
    if (must.length) problems.push(`the review says that ${count(must.length, "thing")} must be fixed first: ${must.slice(0, 4).map(f => `${f.kind}: ${f.what}`).join("; ")}`);
  }
  if (!problems.length) problems.push(...sealed(sheet, rounds, dir));
  if (!problems.length) problems.push(...inOrder(all));
  if (!problems.length && round.picture !== picture) problems.push(`round ${round.round} judged another picture (${round.picture}) than the sheet shows now (${picture}). Look at it again`);
  if (problems.length) throw new Error(`${sheet} was not recorded:\n  - ${problems.join("\n  - ")}`);
  const last = rounds.length ? ledger(dir).filter(r => r.sheet === sheet).at(-1).seal : undefined;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, sheet + ".json"), JSON.stringify({ sheet, rounds: all }, null, 2) + "\n");
  fs.appendFileSync(path.join(dir, "rounds.jsonl"), JSON.stringify({ sheet, round: round.round, judge: round.judge, verdict: round.verdict, seal: seal(sheet, last, round) }) + "\n");
  return check(sheet, { dataDir, dir, picture });
}

// ── Which sheets ───────────────────────────────────────────────────────────

// A sheet on the public site needs a verdict. So does every other one, unless it is one of the older ones.
function needed(dataDir = DATA) {
  const old = baseline.read(), out = { now: [], drafts: [] }, site = new Set(dataDir === DATA ? siteBooks().sheets : []);
  for (const id of fs.readdirSync(dataDir)) {
    const file = path.join(dataDir, id, "map.json");
    if (!fs.existsSync(file) || !site.has(id) && Object.hasOwn(old, id) && (readJSON(file).standard ?? 0) < 3) continue;
    const stage = readStage(path.join(dataDir, id));
    if (["live", "beta"].includes(stage)) out.now.push(id);
    else if (stage !== "off") out.drafts.push(id);
  }
  return out;
}

function sheetsOf(group) {
  const dir = path.join(process.env.MYTHOGRAPH_SOURCES || path.join(ROOT, "sources"), group, "sheets");
  if (!fs.existsSync(dir)) throw new Error(`The group ${group} has no sheets to examine.`);
  return fs.readdirSync(dir).filter(f => f.endsWith(".json")).map(f => f.slice(0, -5)).filter(id => fs.existsSync(path.join(DATA, id, "map.json")));
}

function main() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { published: { type: "boolean" }, words: { type: "boolean" }, mend: { type: "boolean" }, picture: { type: "boolean" }, blank: { type: "boolean" }, record: { type: "string" }, maker: { type: "string" }, group: { type: "string" }, json: { type: "boolean" }, help: { type: "boolean" } } });
  if (values.help) return console.log("node tools/check-verdicts.js [SHEET... | --group GROUP | --published] [--json]\nnode tools/check-verdicts.js --picture SHEET | --blank SHEET [--maker NAME] [--words | --mend] | --record FILE");
  if (values.record) {
    const r = record(readJSON(values.record));
    return console.log(r.state === "accepted" ? `${r.sheet} accepted in round ${r.round}, mean ${r.mean.toFixed(2)}` : `${r.sheet} ${r.problems.join("; ")}`);
  }
  if (values.picture || values.blank) {
    if (!positionals.length) throw new Error("Name a sheet.");
    for (const id of positionals) console.log(values.picture ? pictureOf(id) : JSON.stringify(blank(id, { maker: values.maker, words: values.words, mend: values.mend }), null, 2));
    return;
  }
  const { now, drafts } = needed(), written = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter(f => f.endsWith(".json")).map(f => f.slice(0, -5)) : [];
  const named = positionals.length > 0 || values.group !== undefined;
  const ids = named ? [...new Set([...positionals, ...(values.group === undefined ? [] : sheetsOf(values.group))])] : [...new Set([...now, ...written, ...ledger(DIR).map(r => r.sheet), ...dropped(DIR).map(r => r.sheet)])].sort();
  // Nothing examined is no pass.
  if (named && !ids.length) throw new Error(`The group ${values.group} has no drawn sheet, so nothing was examined.`);
  const shelf = new Map();
  if (values.published) {
    if (named) throw Error("Use --published for the whole site and --group for working sheets");
    const shown = siteBooks();
    for (const id of shown.sheets) if (!now.includes(id) || readStage(path.join(DATA, id)) !== "live")
      throw Error("Missing live sheet " + id);
    require("./editions").editions(shown, (id, _, result) => shelf.set(id, result));
  }
  const results = ids.map(id => {
    try {
      const working = check(id);
      if (!shelf.has(id) || working.retired || ["missing", "broken"].includes(working.state)) return working;
      return { ...shelf.get(id), working: working.state };
    } catch (e) { return { sheet: id, state: "broken", retired: false, problems: [e.message] }; }
  });
  const active = results.filter(r => !r.retired);
  const retired = results.filter(r => r.retired);
  const activeOk = active.filter(r => r.state === "accepted").length;
  const retiredOk = retired.filter(r => r.state === "accepted").length;
  if (values.json) {
    console.log(JSON.stringify({
      active,
      retired,
      summary: {
        active_accepted: activeOk,
        active_total: active.length,
        retired_verified: retiredOk,
        retired_total: retired.length,
      },
    }, null, 2));
  } else {
    for (const r of results) {
      const tag = r.edition ? ` [${r.edition.slice(0, 8)}, working sheet ${r.working}]` : r.retired ? " [retired]" : "";
      console.log(r.problems.length ? `  ${r.sheet}${tag} ${r.problems.join("\n    ")}` : `  ${r.sheet}${tag} accepted in round ${r.round}, mean ${r.mean.toFixed(2)}`);
    }
    if (ids.length) {
      const retPart = retired.length
        ? ` (${retiredOk === retired.length ? `${retiredOk} retired verified` : `${retiredOk} of ${retired.length} retired verified`})`
        : "";
      console.log(`${activeOk} of ${count(active.length, "active sheet")} accepted${retPart}.`);
    } else {
      console.log("Verdicts: not run. No published sheet needs one yet, and none has been written.");
    }
    if (!named && drafts.length) console.log(`${count(drafts.length, "draft")} will need a verdict before it is published: ${drafts.slice(0, 8).join(", ")}${drafts.length > 8 ? ` and ${drafts.length - 8} more` : ""}.`);
  }
  if (results.some(r => r.state !== "accepted")) process.exitCode = 1;
}

// The edition reader calls these checks during a --published run.
module.exports = { blank, captionsOf, check, needed, passes, pictureOf, record, rejects, wordsOf };

if (require.main === module) {
  try { main(); } catch (e) { console.error(e.message); process.exitCode = 1; }
}
