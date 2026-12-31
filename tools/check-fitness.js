#!/usr/bin/env node
// Checks sources/<group>/fitness.json: which pictures were thought of, which were
// admitted, and why (docs/algorithm.md, stage 4). Everything that can be counted is
// counted here from the sources, so the file holds only judgements.
//
//   node tools/check-fitness.js --group coldfire          exits 1 when something is wrong
//   node tools/check-fitness.js --group coldfire --plan   the same, and every admitted sheet has its plate planned
//   node tools/check-fitness.js                           every group of sources/registry.json
//   node tools/check-fitness.js --group coldfire --json   the counts as data
//   node tools/check-fitness.js --group coldfire --draft  a first fitness.json from the views, to fill in
//   node tools/check-fitness.js --group coldfire --blind  the candidates for the second reader, with letters for ids
//   node tools/check-fitness.js --group coldfire --key    which letter is which, for you and not for them
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { parseArgs } = require("node:util");
const { SOURCES_DIR, loadRegistry, loadSourceGroup } = require("./kit/source");
const { loadSchemas } = require("./kit/schema");
const { FLOOR, isPedigreeForm, lineage } = require("./review/lineage");
const { stems } = require("./review/joins");
const { isName, plainName } = require("./review/names");

const TIER_RANK = { timeline: 1, atlas: 2, relations: 3, structure: 4 };
function inferTier(form, explicit) {
  if (explicit && (Object.hasOwn(TIER_RANK, explicit) || explicit === "canonical")) return explicit;
  const chart = String(form || "").split(":")[0];
  if (chart === "timeline") return "timeline";
  if (["land", "city", "stars", "elevation", "phases"].includes(chart)) return "atlas";
  if (["genealogy", "relations"].includes(chart)) return "relations";
  return "structure";
}

const SAME_QUESTION = 0.7, SAME_IDS = 0.8;
// The fewest words that can say what a picture looks like, and why it was chosen.
const LEAST_IDEA = 8, LEAST_REASON = 6;
// A field of ids, and the list of records it points into.
const POINTS_TO = {
  entity_ids: "entities", house_ids: "houses", union_ids: "unions", relationship_ids: "relationships", era_ids: "eras reading_eras",
  place_ids: "places", settlement_place_ids: "places", estimate_place_ids: "places", detail_place_ids: "places", title_place_ids: "places",
  connection_ids: "connections", region_ids: "regions named_features", road_ids: "named_roads", theater_ids: "theaters", itinerary_ids: "itineraries", scene_ids: "scenes",
  event_ids: "events", event_link_ids: "event_links", span_ids: "spans", track_ids: "tracks", calendar_seam_ids: "calendar_seams", frame_interruption_ids: "frame_interruptions",
  item_ids: "items", link_ids: "item_links", custody_chain_ids: "custody_chains", epistemic_thread_ids: "epistemic_threads", hypothesis_ids: "hypotheses", system_ids: "systems_and_motifs",
};
// The parts of a view that can answer one volume, and where the view lists them.
const PARTS = {
  region: v => v.scope?.region_ids, theater: v => v.scope?.theater_ids, era: v => v.scope?.era_ids, phase: v => v.scope?.era_ids, house: v => v.scope?.house_ids, track: v => v.scope?.track_ids,
  preset: v => v.presets?.map(p => p.id), lens: v => v.presets?.map(p => p.lens_id).filter(Boolean), book: v => v.books?.map(b => b.work_id),
};
const RECORDS = { region: ["regions", "named_features"], theater: ["theaters"], era: ["eras", "reading_eras"], phase: ["eras", "reading_eras"], house: ["houses"], track: ["tracks"], lens: ["lenses"] };
// Kinds that only a source uses, beside those a tree can draw.
const ALSO_LINEAGE = { adoption: "adoptive", betrothal: "marriage", planned: "marriage", "foster-sibling": "foster" };
const STOP = new Set("the a an all any one two and or of to in on at by for from with as is are was were do does did how what which who whom whose when where why that this it its their his her each every across between into".split(" "));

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

// The volumes that a part of a view tells of: those its own record is cited from, and
// those of every shown record that belongs to it.
function volumesOf(source, view, shown, { kind, id, work_id }) {
  const volumeOf = refs => refs.map(r => source.unitOf.get(r)?.work_id).filter(Boolean);
  if (kind === "book") return new Set([...shown.values()].flatMap(r => [...r.volumes]).filter(w => w === id && w === work_id));
  const own = (RECORDS[kind] || []).map(k => source.byId[k]?.get(id)).filter(Boolean), presets = (view.presets || []).filter(p => (kind === "preset" ? p.id === id : kind === "lens" && p.lens_id === id));
  const belongs = record => Object.values(record).some(v => v === id || Array.isArray(v) && v.includes(id));
  return new Set([...volumeOf(refsIn([...own, ...presets])), ...presets.flatMap(p => [...evidence(source, p, () => {}).values()].flatMap(r => [...r.volumes])),
    // focus_id and its like name one record.
    ...[...shown.values()].filter(r => presets.some(p => Object.values(p).includes(r.record.id))).flatMap(r => [...r.volumes]),
    ...(kind === "preset" ? [] : [...shown.values()].filter(r => belongs(r.record)).flatMap(r => [...r.volumes]))]);
}

// The shown records that a text speaks of, by a word of their names. A sentence that names
// none of them fits any sheet of any book.
const namesOf = r => [r.name, r.label, r.title, r.item_name, ...(r.aliases || [])].filter(Boolean).join(" ");
function told(text, shown) {
  const own = stems([...words(text)].join(" ")), hit = new Set();
  for (const r of shown) for (const w of stems(namesOf(r.record))) if (own.has(w)) hit.add(w);
  return hit;
}
const someNames = shown => [...shown].map(r => r.record.name || r.record.label || r.record.title || r.record.item_name).filter(Boolean).slice(0, 4).join(", ");

const said = s => (s.match(/[\p{L}\d][\p{L}\d’'-]*/gu) || []).length;
const wordCount = n => `${n} word${n === 1 ? "" : "s"}`;

// The plan of a museum plate (docs/briefs/README.md): what it is measured against, what lies under
// the layers, which layers there are, and what a closer look adds. The schema holds its shape.
const LEAST_TAKE = 6;
function planned(source, { plate, tier }, complain) {
  const { references, layers, sets = [], depth, print } = plate, laid = new Set();
  for (const r of references) if (said(r.take) < LEAST_TAKE) complain(`has the reference “${r.title}” and takes from it only “${r.take}”. Say in ${LEAST_TAKE} words or more what our plate has to do as well`);
  if (tier === "atlas" && !plate.base.ids?.length) complain("has a base and does not name in ids the file it is computed from");
  if (new Set(references.map(r => r.url)).size < 2) complain("is measured against one plate twice. Name two different ones");
  for (const l of layers) {
    if (laid.has(l.id)) complain(`has two layers “${l.id}”`);
    laid.add(l.id);
    if (!Object.keys(l).some(k => k.endsWith("_ids"))) complain(`has a layer “${l.id}” that names no records. Say with ids what it shows`);
    evidence(source, l, text => complain(`has a layer “${l.id}” that ${text}`));
  }
  const names = new Set();
  for (const s of sets) {
    if (names.has(s.id)) complain(`has two sets “${s.id}”`);
    names.add(s.id);
    for (const id of s.layer_ids) if (!laid.has(id)) complain(`has a set “${s.id}” with the layer “${id}”, which it does not have. It has ${[...laid].join(", ")}`);
  }
  if (print.set_id && !names.has(print.set_id)) complain(`prints the set “${print.set_id}”, which it does not have`);
  if (depth[0].from !== 1) complain(`says first what can be seen from zoom ${depth[0].from}. The first step is the whole plate, from 1`);
  for (const [i, d] of depth.entries()) if (i && d.from <= depth[i - 1].from) complain(`has a step of depth from ${d.from} after one from ${depth[i - 1].from}. Each lies closer than the one before`);
  for (const [i, d] of depth.entries()) if (depth.slice(0, i).some(b => [...words(b.shows)].join(" ") === [...words(d.shows)].join(" "))) complain(`shows the same from zoom ${d.from} as before: “${d.shows}”. A closer look adds something`);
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

function check(group, { sourcesDir = process.env.MYTHOGRAPH_SOURCES || SOURCES_DIR, plan = false } = {}) {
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
        if (c.tier && view.tier && c.tier !== "canonical" && view.tier !== "canonical" && view.tier !== c.tier) wrong(`is tier "${c.tier}" here and "${view.tier}" in its view`);
        if (view.reader_question.trim() !== c.question.trim()) wrong("asks a different question in its view");
        if (!view.idea) wrong("has no idea written in its view");
        else if (said(view.idea) < LEAST_IDEA) wrong(`has an idea of ${wordCount(said(view.idea))} in its view: “${view.idea}”. Say what the picture looks like, in ${LEAST_IDEA} words or more`);
        if (view.plate) planned(source, view, text => wrong(`${text} (plate, in its view)`));
        else if (plan) wrong("has no plan of its plate. Write plate in its view: references, base, layers, depth and print");
        if (plan && view.tier === "atlas" && !view.axes) wrong("does not say in its view which way it is cut (axes)");
      }
    } else if (view) wrong("is rejected but the group still has a view of it");

    if (said(c.idea) < LEAST_IDEA) wrong(`has an idea of ${wordCount(said(c.idea))}: “${c.idea}”. Say what the picture looks like, in ${LEAST_IDEA} words or more`);
    if (said(c.reason) < LEAST_REASON) wrong(`gives a reason of ${wordCount(said(c.reason))}: “${c.reason}”. Say why it was ${c.decision}, in ${LEAST_REASON} words or more`);

    const shown = evidence(source, c.shows || view?.scope, wrong), cited = new Set([...shown.values()].flatMap(r => [...r.volumes]));
    if (c.tier === "speculative") wrong('uses tier "speculative", which is disallowed; speculative visuals are not admitted');
    if (c.decision === "admitted") {
      const sc = c.shows || view?.scope || {};
      if ((sc.epistemic_thread_ids?.length || 0) > 0 || (sc.hypothesis_ids?.length || 0) > 0) {
        wrong("scopes epistemic_thread_ids or hypothesis_ids; speculative threads and hypotheses stay strictly archival in structures.json and may not be admitted as visual sheets");
      }
    }
    if (!shown.size) wrong("names no ids that answer its question");
    const least = Math.min(2, shown.size);
    if (shown.size && said(c.idea) >= LEAST_IDEA && told(c.idea, shown.values()).size < least) wrong(`has an idea that would fit any sheet: “${c.idea}”. Name in it at least ${least === 1 ? "one thing" : "two things"} that the picture shows, such as ${someNames(shown.values())}`);
    if (c.decision === "admitted") for (const w of c.work_ids) if (shown.size && !cited.has(w)) wrong(`says it covers “${w}” but shows nothing cited from it`);
    const taken = new Map();
    c._parts = new Set();
    for (const p of c.parts || []) {
      if (!c.work_ids.includes(p.work_id)) { wrong(`has a part for “${p.work_id}”, which it does not cover`); continue; }
      if (c.decision !== "admitted" || !view) continue;
      const has = [...new Set(PARTS[p.kind](view) || [])], what = `the ${p.kind} “${p.id}”`;
      if (!has.includes(p.id)) wrong(`answers ${p.work_id} with ${what}, which its view does not have. ${has.length ? `It has ${has.slice(0, 8).join(", ")}` : `It has no ${p.kind} at all`}`);
      else if (!volumesOf(source, view, shown, p).has(p.work_id)) wrong(`answers ${p.work_id} with ${what}, where nothing is cited from that volume`);
      // Every sheet cites every book it draws on. Only what it shows of the book answers it.
      else if (p.kind === "book" && told(p.part || "", [...shown.values()].filter(r => r.volumes.has(p.work_id))).size < 2) wrong(`answers ${p.work_id} with the book itself. Say in part what the sheet shows of that volume, and name two things, such as ${someNames([...shown.values()].filter(r => r.volumes.has(p.work_id)))}`);
      else if (taken.has(p.kind + " " + p.id)) wrong(`answers ${p.work_id} and ${taken.get(p.kind + " " + p.id)} with ${what}. A volume needs a part of its own`);
      else { taken.set(p.kind + " " + p.id, p.work_id); c._parts.add(p.work_id); }
    }

    const row = { id: c.id, decision: c.decision, form: c.form, level: c.level, volumes: c.work_ids.length, records: shown.size, better: 0, worse: 0 };
    if (isPedigreeForm(c.form)) {
      const kindOf = r => ({ kind: ALSO_LINEAGE[r.kind] || r.kind }), of = k => [...shown.values()].filter(r => r.kind === k).map(r => r.record);
      const sum = lineage(of("unions").map(u => ({ partners: (u.partner_ids || []).length, children: (u.child_ids || []).length })), of("relationships").map(kindOf));
      row.lineage = Math.round(sum.share * 100) / 100;
      row.links = sum.of;
      if (c.decision === "admitted" && !sum.of) wrong("is a family tree with no unions or relationships");
      else if (c.decision === "admitted" && sum.share < FLOOR) wrong(`is no family tree: ${percent(sum.share)} of ${sum.of} links pass on life or self, and ${percent(FLOOR)} is the least. The rest are ${[...sum.company].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => n + " " + k).join(", ")}. Use tier "relations" with form "relations" or "diagram:*" for non-blood character relations and progressions`);
    }
    c._ids = new Set(shown.keys());
    report.candidates.push(row);
  }

  admitted.forEach((a, i) => admitted.slice(i + 1).forEach(b => {
    if (overlap(words(a.question), words(b.question)) >= SAME_QUESTION) say(`${a.id} and ${b.id} ask the same question`);
    else if (a.form === b.form && a._ids.size && overlap(a._ids, b._ids) >= SAME_IDS) say(`${a.id} and ${b.id} are both ${a.form} and share ${percent(overlap(a._ids, b._ids))} of their ids`);
  }));

  // One sentence for all of them was written without looking at any.
  for (const [field, all] of [["idea", fitness.candidates.map(c => [c.idea, c.id])], ["reason", [...fitness.candidates.map(c => [c.reason, c.id]), ...fitness.ranking.map(p => [p.reason, `${p.better} over ${p.worse}`])]]])
    for (const [, same] of Map.groupBy(all, ([t]) => [...words(t)].join(" "))) if (same.length > 1) say(`${same.map(([, id]) => id).slice(0, 4).join(", ")} have the same ${field}: “${same[0][0]}”`);

  const rows = new Map(report.candidates.map(r => [r.id, r])), decided = new Set();
  for (const { better, worse, reason } of fitness.ranking) {
    for (const id of [better, worse]) if (!byId.has(id)) say(`the ranking names “${id}”, which is no candidate`);
    if (!byId.has(better) || !byId.has(worse)) continue;
    if (said(reason) < LEAST_REASON) say(`the ranking of ${better} over ${worse} gives a reason of ${wordCount(said(reason))}: “${reason}”. Say what a reader would miss, in ${LEAST_REASON} words or more`);
    if (better === worse) say(`${better} is ranked against itself`);
    const key = [better, worse].sort().join(" ");
    if (decided.has(key)) say(`${better} and ${worse} are ranked twice`);
    decided.add(key);
    rows.get(better).better++;
    rows.get(worse).worse++;
    if (byId.get(better).decision === "rejected" && byId.get(worse).decision === "admitted") say(`${better} was preferred to ${worse}, yet ${worse} is admitted and ${better} is not`);
  }
  // One hand can fill in any file. Whether the choice is a good one is for a second reader.
  const { ranked_by: first, agreed_by: second } = fitness;
  for (const [field, who] of [["ranked_by", first], ["agreed_by", second]]) if (who && !isName(who)) say(`${field} is “${who}”, which is a part in the work and no name`);
  if (first && second && plainName(first) === plainName(second)) say(`${second} agreed to a ranking of their own. A second reader of the books has to`);
  if (!first || !second) notes.push(`${first ? "nobody has agreed to the ranking" : "nobody has put a name to the ranking"}. Write ranked_by, and let another reader of the books check the pairs and write agreed_by`);
  const circle = ring(fitness.ranking.filter(p => p.better !== p.worse));
  if (circle) say(`the ranking runs in a ring: ${circle.join(" over ")}`);
  if (fitness.candidates.length > 1) for (const c of fitness.candidates) if (!c.same_as && !rows.get(c.id).better && !rows.get(c.id).worse) say(`${c.id} is in no pair of the ranking`);
  if (!fitness.ranking.length) say("nothing is ranked. Say in pairs which picture a lover of the book would rather have");
  if (!fitness.candidates.some(c => c.decision === "rejected")) say("nothing was rejected. A choice between one thing is no choice: write down the pictures that were thought of and not taken");
  for (const c of fitness.candidates) if (c.decision === "rejected" && !c.same_as && byId.size > 1 && !fitness.ranking.some(p => p.worse === c.id && byId.get(p.better)?.decision === "admitted")) say(`${c.id} is rejected, and no admitted sheet was preferred to it`);

  for (const id of Object.keys(source.sheets)) if (!byId.has(id)) say(`${id} has a view but is no candidate`);

  // Four-tier canonical artifact hierarchy: when admitted sheets declare 4-tier values
  // (timeline, atlas, relations, structure), enforce strict monotonic order
  // (timeline <= atlas <= relations <= structure) and require a Tier 1 timeline first
  // for works with chronology (>= 4 events). Legacy "canonical" groups stay allowed until refactored.
  const usesFourTier = admitted.some(c => Object.hasOwn(TIER_RANK, c.tier));
  if (usesFourTier) {
    let maxRank = 0;
    for (const c of admitted) {
      if (!c.tier || !Object.hasOwn(TIER_RANK, c.tier)) {
        say(`${c.id} has tier ${JSON.stringify(c.tier ?? null)} while sibling admitted sheets use the 4-tier hierarchy (timeline, atlas, relations, structure)`);
        continue;
      }
      const rank = TIER_RANK[c.tier];
      if (rank < maxRank) {
        say(`${c.id} has tier "${c.tier}" (Tier ${rank}) after a higher-tier sheet; admitted sheets must follow strict order: timeline → atlas → relations → structure`);
      }
      maxRank = Math.max(maxRank, rank);
      if (c.tier === "timeline" && c.form.split(":")[0] !== "timeline") {
        say(`${c.id} has tier "timeline" but form "${c.form}"; Tier 1 sheets must use a timeline form`);
      }
    }
    const hasChronology = (source.chronology?.events?.length || 0) >= 4;
    const first = admitted[0];
    if (hasChronology && first && (first.tier !== "timeline" || first.form.split(":")[0] !== "timeline")) {
      say(`first admitted sheet "${first.id}" is ${first.tier || "untiered"} ${first.form}; works with chronology must lead with a Tier 1 timeline (tier: "timeline")`);
    }
  } else if (admitted.some(c => c.tier)) {
    for (const c of admitted) {
      if (!c.tier) say(`${c.id} has no tier while sibling admitted sheets declare one`);
    }
  }

  for (const v of source.manifest.volumes) {
    if (v.locator_mode === "unavailable" || !(v.units && v.units.length)) {
      report.volumes.push({ work_id: v.work_id, answered_by: [], unavailable: true });
      report.notes.push(`${v.title} (${v.work_id}) is marked unavailable in the source manifest (mark as limited in data/site.json).`);
      continue;
    }
    const by = admitted.filter(c => c.work_ids.includes(v.work_id)).flatMap(c => {
      if (c.work_ids.length === 1) return [{ sheet: c.id }];
      const part = c._parts.has(v.work_id) && c.parts.find(p => p.work_id === v.work_id);
      return part ? [{ sheet: c.id, part: `${part.kind} ${part.id}` }] : [];
    });
    report.volumes.push({ work_id: v.work_id, answered_by: by });
    if (!by.length) say(`no admitted sheet answers ${v.title} (${v.work_id}). Give it a sheet, or name in parts the region, era, preset, lens or book that is its own on a shared one`);
  }
  return report;
}

// What the views already say, with the judgements left blank.
function draft(group, options) {
  const source = loadSourceGroup(group, options), all = source.manifest.volumes.map(v => v.work_id);
  const candidates = Object.entries(source.sheets)
    .filter(([, view]) => view.tier !== "speculative")
    .map(([id, view]) => {
      const cited = new Set([...evidence(source, view.scope, () => {}).values()].flatMap(r => [...r.volumes])), own = PARTS.book(view), work_ids = all.filter(w => cited.has(w) && (!own?.length || own.includes(w)));
      const tier = inferTier(view.recommended_form, view.tier);
      return { id, level: work_ids.length === 1 ? "volume" : "series", work_ids, question: view.reader_question, form: view.recommended_form, tier, idea: view.idea || "", ...(work_ids.length > 1 ? { parts: work_ids.map(work_id => ({ work_id, kind: "", id: "" })) } : {}), decision: "admitted", reason: "" };
    })
    .sort((a, b) => (TIER_RANK[a.tier] || 2) - (TIER_RANK[b.tier] || 2));
  return { version: 2, group, candidates, ranking: candidates.slice(1).map((c, i) => ({ better: candidates[i].id, worse: c.id, reason: "" })) };
}

// The list for the one who ranks a second time. It must not say what the first
// one chose: no ids, an order that means nothing, and ideas of the same fullness.
const EVEN = 1.4;
function blind(group, fitness) {
  const middle = decision => fitness.candidates.filter(c => c.decision === decision).map(c => c.idea.length).sort((a, b) => a - b).reduce((_, n, i, all) => all[all.length >> 1], 0);
  const [taken, left] = ["admitted", "rejected"].map(middle);
  if (Math.max(taken, left) > EVEN * Math.min(taken, left)) throw new Error(`The ideas give the choice away: those of the admitted sheets have about ${taken} letters, those of the others ${left}. Write all of them at the same length. The long form belongs in the view.`);
  const mark = c => crypto.createHash("sha256").update(group + " " + c.id).digest("hex");
  return [...fitness.candidates].sort((a, b) => mark(a) < mark(b) ? -1 : 1)
    .map(({ id, question, form, idea }, i) => ({ letter: String.fromCharCode(65 + i % 26).repeat(1 + Math.floor(i / 26)), id, question, form, idea }));
}

function print(r) {
  console.log(`\n${r.group} · ${r.candidates.length} candidates, ${r.candidates.filter(c => c.decision === "admitted").length} admitted · ${r.errors.length} to fix`);
  for (const c of r.candidates) console.log(`  ${c.decision.padEnd(9)} ${c.id.padEnd(34)} ${c.form.padEnd(20)} ${String(c.records).padStart(4)} records · ${c.volumes} vol. · wins ${c.better}, loses ${c.worse}${c.lineage === undefined ? "" : ` · ${percent(c.lineage)} of ${c.links} links are lineage`}`);
  for (const v of r.volumes) console.log(`  ${v.work_id}: ${v.answered_by.map(a => a.sheet + (a.part ? ` (${a.part})` : "")).join(", ") || "nothing"}`);
  for (const e of r.errors) console.log(`  FIX  ${e}`);
  for (const n of r.notes) console.log(`  LOOK ${n}`);
}

function main() {
  const { values } = parseArgs({ options: { group: { type: "string" }, json: { type: "boolean" }, draft: { type: "boolean" }, blind: { type: "boolean" }, key: { type: "boolean" }, plan: { type: "boolean" }, help: { type: "boolean" } } });
  if (values.help) return console.log("node tools/check-fitness.js [--group GROUP] [--plan] [--json | --draft | --blind | --key]");
  if (values.plan && !values.group) throw new Error("--plan needs --group. Most books are not planned yet.");
  const groups = values.group
    ? [values.group]
    : Object.entries(loadRegistry().groups)
        .filter(([, entry]) => entry.status !== "pending")
        .map(([group]) => group);
  if (!groups.length) throw new Error("There is no group to check.");
  if (values.draft) {
    if (!values.group) throw new Error("--draft needs --group.");
    return console.log(JSON.stringify(draft(values.group), null, 2));
  }
  if (values.blind || values.key) {
    if (!values.group) throw new Error("--blind and --key need --group.");
    const list = blind(values.group, JSON.parse(fs.readFileSync(path.join(SOURCES_DIR, values.group, "fitness.json"), "utf8")));
    return console.log(JSON.stringify(values.key ? Object.fromEntries(list.map(c => [c.letter, c.id])) : list.map(({ id, ...rest }) => rest), null, 1));
  }
  const reports = groups.map(g => check(g, { plan: values.plan }));
  if (values.json) console.log(JSON.stringify(values.group ? reports[0] : reports, null, 2));
  else reports.forEach(print);
  if (reports.some(r => r.errors.length)) process.exitCode = 1;
}

if (require.main === module) {
  try { main(); } catch (e) { console.error(e.message); process.exitCode = 1; }
}
module.exports = { blind, check, draft, evidence };
