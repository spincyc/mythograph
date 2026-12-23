#!/usr/bin/env node
// Checks sources/<group>/fitness.json: which pictures were thought of, which were
// admitted, and why (docs/algorithm.md, stage 4). Everything that can be counted is
// counted here from the sources, so the file holds only judgements.
//
//   node tools/check-fitness.js --group coldfire          exits 1 when something is wrong
//   node tools/check-fitness.js                           every group of sources/registry.json
//   node tools/check-fitness.js --group coldfire --json   the counts as data
//   node tools/check-fitness.js --group coldfire --draft  a first fitness.json from the views, to fill in
const fs = require("node:fs");
const path = require("node:path");
const { parseArgs } = require("node:util");
const { SOURCES_DIR, loadRegistry, loadSourceGroup } = require("./kit/source");
const { loadSchemas } = require("./kit/schema");
const { FLOOR, lineage } = require("./review/lineage");

const SAME_QUESTION = 0.7, SAME_IDS = 0.8;
// A field of ids, and the list of records it points into.
const POINTS_TO = {
  entity_ids: "entities", house_ids: "houses", union_ids: "unions", relationship_ids: "relationships", era_ids: "eras reading_eras",
  place_ids: "places", settlement_place_ids: "places", estimate_place_ids: "places", detail_place_ids: "places", title_place_ids: "places",
  connection_ids: "connections", region_ids: "regions named_features", road_ids: "named_roads", theater_ids: "theaters", itinerary_ids: "itineraries", scene_ids: "scenes",
  event_ids: "events", event_link_ids: "event_links", span_ids: "spans", track_ids: "tracks", calendar_seam_ids: "calendar_seams", frame_interruption_ids: "frame_interruptions",
  item_ids: "items", link_ids: "item_links", custody_chain_ids: "custody_chains", epistemic_thread_ids: "epistemic_threads", hypothesis_ids: "hypotheses", system_ids: "systems_and_motifs",
};
// Kinds that only a source uses, beside those a tree can draw.
const ALSO_LINEAGE = { adoption: "adoptive", betrothal: "marriage", planned: "marriage", "foster-sibling": "foster" };
const STOP = new Set("the a an and or of to in on at by for from with as is are was were do does did how what which who whom whose when where why that this it its their his her each every across between into".split(" "));

const percent = n => Math.round(n * 100) + "%";
const words = s => new Set(s.toLowerCase().match(/[\p{L}\d]+/gu)?.filter(w => !STOP.has(w)) || []);
const overlap = (a, b) => { const both = [...a].filter(x => b.has(x)).length; return both / (a.size + b.size - both || 1); };
const refsIn = node => (Array.isArray(node) ? node.flatMap(refsIn) : node && typeof node === "object" ? Object.entries(node).flatMap(([k, v]) => (k === "refs" ? v : refsIn(v))) : []);

// The records behind a set of ids, each with the volumes it is cited from.
function evidence(source, shows, complain) {
  const found = new Map();
  for (const [field, ids] of Object.entries(shows || {})) {
    if (!POINTS_TO[field]) continue;
    for (const id of ids) {
      const kind = POINTS_TO[field].split(" ").find(k => source.byId[k]?.has(id));
      if (!kind) { complain(`shows ${field} “${id}”, which is not in the sources`); continue; }
      const record = source.byId[kind].get(id);
      found.set(kind + " " + id, { kind, record, volumes: new Set(refsIn(record).map(r => source.unitOf.get(r)?.work_id).filter(Boolean)) });
    }
  }
  return found;
}

// Who beats whom, followed through. Returns a ring of candidates, or null.
function ring(pairs) {
  const below = Map.groupBy(pairs, p => p.better), state = new Map();
  const visit = (id, trail) => {
    if (state.get(id) === "done") return null;
    if (trail.includes(id)) return [...trail.slice(trail.indexOf(id)), id];
    for (const p of below.get(id) || []) { const r = visit(p.worse, [...trail, id]); if (r) return r; }
    state.set(id, "done");
    return null;
  };
  for (const id of below.keys()) { const r = visit(id, []); if (r) return r; }
  return null;
}

function check(group, { sourcesDir = process.env.MYTHOGRAPH_SOURCES || SOURCES_DIR } = {}) {
  const file = path.join(sourcesDir, group, "fitness.json"), errors = [], notes = [];
  const say = text => errors.push(text);
  const report = { group, errors, notes, candidates: [], volumes: [] };
  const source = loadSourceGroup(group, { sourcesDir });
  if (!fs.existsSync(file)) { say("there is no fitness.json. --draft prints a first one from the views"); return report; }
  const fitness = JSON.parse(fs.readFileSync(file, "utf8"));
  if (fitness.version !== 2) { say(`fitness.json is version ${fitness.version ?? "unknown"} of the format, which scored each sheet alone. Write version 2: --draft prints a first one from the views`); return report; }
  const shape = loadSchemas(path.join(SOURCES_DIR, "schema"))("fitness", fitness);
  if (shape.length) { errors.push(...shape); return report; }
  if (fitness.group !== group) say(`fitness.json says it is for “${fitness.group}”`);

  const volumes = source.manifest.volumes.map(v => v.work_id), byId = new Map();
  for (const c of fitness.candidates) {
    if (byId.has(c.id)) say(`${c.id} is listed twice`);
    byId.set(c.id, c);
  }
  const admitted = fitness.candidates.filter(c => c.decision === "admitted");
  if (!admitted.length) say("no candidate is admitted");

  for (const c of fitness.candidates) {
    const wrong = text => say(`${c.id} ${text}`), view = source.sheets[c.id];
    if (!c.question.trim().endsWith("?")) wrong("does not ask its question as a question");
    for (const w of c.work_ids) if (!volumes.includes(w)) wrong(`covers “${w}”, which is no volume of the group`);
    if (!c.work_ids.length) wrong("covers no volume");
    if (c.level === "volume" && c.work_ids.length !== 1) wrong(`is for one volume but covers ${c.work_ids.length}`);
    if (c.level === "arc" && !source.manifest.arcs?.some(a => (a.arc_id || a.id) === c.arc_id)) wrong(`names no arc of the group${c.arc_id ? `: “${c.arc_id}”` : ""}`);
    if (c.same_as && (!byId.has(c.same_as) || byId.get(c.same_as).decision !== "admitted")) wrong(`is dropped for “${c.same_as}”, which is not admitted`);
    if (c.same_as && c.decision === "admitted") wrong("is admitted although another sheet answers its question");
    if (c.decision === "admitted") {
      if (!view) wrong(`is admitted but has no view at sheets/${c.id}.json listed in the manifest`);
      else {
        if (view.recommended_form !== c.form) wrong(`is ${c.form} here and ${view.recommended_form} in its view`);
        if (view.reader_question.trim() !== c.question.trim()) wrong("asks a different question in its view");
        if (!view.idea) wrong("has no idea written in its view");
      }
    } else if (view) wrong("is rejected but the group still has a view of it");

    const shown = evidence(source, c.shows || view?.scope, wrong), cited = new Set([...shown.values()].flatMap(r => [...r.volumes]));
    if (!shown.size) wrong("names no ids that answer its question");
    if (c.decision === "admitted") for (const w of c.work_ids) if (shown.size && !cited.has(w)) wrong(`says it covers “${w}” but shows nothing cited from it`);
    for (const p of c.parts || []) if (!c.work_ids.includes(p.work_id)) wrong(`has a part for “${p.work_id}”, which it does not cover`);

    const row = { id: c.id, decision: c.decision, form: c.form, level: c.level, volumes: c.work_ids.length, records: shown.size, better: 0, worse: 0 };
    if (c.form.split(":")[0] === "genealogy") {
      const kindOf = r => ({ kind: ALSO_LINEAGE[r.kind] || r.kind }), of = k => [...shown.values()].filter(r => r.kind === k).map(r => r.record);
      const sum = lineage(of("unions").map(u => ({ partners: (u.partner_ids || []).length, children: (u.child_ids || []).length })), of("relationships").map(kindOf));
      row.lineage = Math.round(sum.share * 100) / 100;
      row.links = sum.of;
      if (c.decision === "admitted" && !sum.of) wrong("is a family tree with no unions or relationships");
      else if (c.decision === "admitted" && sum.share < FLOOR) wrong(`is no family tree: ${percent(sum.share)} of ${sum.of} links pass on life or self, and ${percent(FLOOR)} is the least. The rest are ${[...sum.company].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => n + " " + k).join(", ")}`);
    }
    c._ids = new Set(shown.keys());
    report.candidates.push(row);
  }

  admitted.forEach((a, i) => admitted.slice(i + 1).forEach(b => {
    if (overlap(words(a.question), words(b.question)) >= SAME_QUESTION) say(`${a.id} and ${b.id} ask the same question`);
    else if (a.form === b.form && a._ids.size && overlap(a._ids, b._ids) >= SAME_IDS) say(`${a.id} and ${b.id} are both ${a.form} and share ${percent(overlap(a._ids, b._ids))} of their ids`);
  }));

  const rows = new Map(report.candidates.map(r => [r.id, r])), decided = new Set();
  for (const { better, worse } of fitness.ranking) {
    for (const id of [better, worse]) if (!byId.has(id)) say(`the ranking names “${id}”, which is no candidate`);
    if (!byId.has(better) || !byId.has(worse)) continue;
    if (better === worse) say(`${better} is ranked against itself`);
    const key = [better, worse].sort().join(" ");
    if (decided.has(key)) say(`${better} and ${worse} are ranked twice`);
    decided.add(key);
    rows.get(better).better++;
    rows.get(worse).worse++;
    if (byId.get(better).decision === "rejected" && byId.get(worse).decision === "admitted") say(`${better} was preferred to ${worse}, yet ${worse} is admitted and ${better} is not`);
  }
  const circle = ring(fitness.ranking.filter(p => p.better !== p.worse));
  if (circle) say(`the ranking runs in a ring: ${circle.join(" over ")}`);
  if (fitness.candidates.length > 1) for (const c of fitness.candidates) if (!c.same_as && !rows.get(c.id).better && !rows.get(c.id).worse) say(`${c.id} is in no pair of the ranking`);
  if (!fitness.candidates.some(c => c.decision === "rejected")) notes.push("nothing was rejected. A choice between one thing is no choice");

  for (const id of Object.keys(source.sheets)) if (!byId.has(id)) say(`${id} has a view but is no candidate`);

  for (const v of source.manifest.volumes) {
    const by = admitted.filter(c => c.work_ids.includes(v.work_id)).flatMap(c => {
      if (c.work_ids.length === 1) return [{ sheet: c.id }];
      const part = c.parts?.find(p => p.work_id === v.work_id);
      return part ? [{ sheet: c.id, part: part.part }] : [];
    });
    report.volumes.push({ work_id: v.work_id, answered_by: by });
    if (!by.length) say(`no admitted sheet answers ${v.title} (${v.work_id}). Give it a sheet, or name in parts the region, phase or layer that is its own on a shared one`);
  }
  return report;
}

// What the views already say, with the judgements left blank.
function draft(group, options) {
  const source = loadSourceGroup(group, options), all = source.manifest.volumes.map(v => v.work_id);
  const candidates = Object.entries(source.sheets).map(([id, view]) => {
    const cited = new Set([...evidence(source, view.scope, () => {}).values()].flatMap(r => [...r.volumes])), work_ids = all.filter(w => cited.has(w));
    return { id, level: work_ids.length === 1 ? "volume" : "series", work_ids, question: view.reader_question, form: view.recommended_form, idea: view.idea || "", ...(work_ids.length > 1 ? { parts: work_ids.map(work_id => ({ work_id, part: "" })) } : {}), decision: "admitted", reason: "" };
  });
  return { version: 2, group, candidates, ranking: candidates.slice(1).map((c, i) => ({ better: candidates[i].id, worse: c.id, reason: "" })) };
}

function print(r) {
  console.log(`\n${r.group} · ${r.candidates.length} candidates, ${r.candidates.filter(c => c.decision === "admitted").length} admitted · ${r.errors.length} to fix`);
  for (const c of r.candidates) console.log(`  ${c.decision.padEnd(9)} ${c.id.padEnd(34)} ${c.form.padEnd(20)} ${String(c.records).padStart(4)} records · ${c.volumes} vol. · wins ${c.better}, loses ${c.worse}${c.lineage === undefined ? "" : ` · ${percent(c.lineage)} of ${c.links} links are lineage`}`);
  for (const v of r.volumes) console.log(`  ${v.work_id}: ${v.answered_by.map(a => a.sheet + (a.part ? ` (${a.part})` : "")).join(", ") || "nothing"}`);
  for (const e of r.errors) console.log(`  FIX  ${e}`);
  for (const n of r.notes) console.log(`  LOOK ${n}`);
}

function main() {
  const { values } = parseArgs({ options: { group: { type: "string" }, json: { type: "boolean" }, draft: { type: "boolean" }, help: { type: "boolean" } } });
  if (values.help) return console.log("node tools/check-fitness.js [--group GROUP] [--json | --draft]");
  const groups = values.group ? [values.group] : Object.keys(loadRegistry().groups);
  if (!groups.length) throw new Error("There is no group to check.");
  if (values.draft) {
    if (!values.group) throw new Error("--draft needs --group.");
    return console.log(JSON.stringify(draft(values.group), null, 2));
  }
  const reports = groups.map(g => check(g));
  if (values.json) console.log(JSON.stringify(values.group ? reports[0] : reports, null, 2));
  else reports.forEach(print);
  if (reports.some(r => r.errors.length)) process.exitCode = 1;
}

if (require.main === module) {
  try { main(); } catch (e) { console.error(e.message); process.exitCode = 1; }
}
module.exports = { check, draft };
