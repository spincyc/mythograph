#!/usr/bin/env node
// Exports an engine-agnostic Research Bundle from sources/<group>/ so any agent
// (Claude, Gemini, Codex) or any visual rendering engine can share the exact same
// verified literary facts, cleanly separated into the four-tier canonical visual
// layer (timeline, atlas, relations, structure — including per-character and
// per-character-group routes) and an optional non-visual archival research layer
// (epistemic_threads, hypotheses, outside research — never admitted as visual sheets).
//
//   node tools/export-research.js --group coldfire --mode canonical --out .scratch/coldfire-canon.json
//   node tools/export-research.js --group coldfire --mode full --work black-sun-rising
const fs = require("node:fs");
const path = require("node:path");
const { parseArgs } = require("node:util");
const { loadSourceGroup, sliceSource, groupItineraries } = require("./kit/source");

const CANONICAL_TIERS = new Set(["timeline", "atlas", "relations", "structure", "canonical"]);

function canonicalTier(sheet) {
  if (CANONICAL_TIERS.has(sheet.tier)) return sheet.tier;
  const chart = String(sheet.recommended_form || "").split(":")[0];
  if (chart === "timeline") return "timeline";
  if (["land", "city", "stars", "elevation", "phases"].includes(chart)) return "atlas";
  if (["genealogy", "relations"].includes(chart)) return "relations";
  return "structure";
}

const SCOPE_POINTS_TO = {
  entity_ids: ["entities"], house_ids: ["houses"], union_ids: ["unions"], relationship_ids: ["relationships"],
  era_ids: ["eras", "reading_eras"], place_ids: ["places"], settlement_place_ids: ["places"],
  estimate_place_ids: ["places"], detail_place_ids: ["places"], title_place_ids: ["places"],
  connection_ids: ["connections"], region_ids: ["regions"], road_ids: ["named_roads"], theater_ids: ["theaters"],
  itinerary_ids: ["itineraries"], scene_ids: ["scenes"], event_ids: ["events"], event_link_ids: ["event_links"],
  span_ids: ["spans"], track_ids: ["tracks"], calendar_seam_ids: ["calendar_seams"],
  frame_interruption_ids: ["frame_interruptions"], item_ids: ["items"], link_ids: ["item_links"],
  custody_chain_ids: ["custody_chains"], system_ids: ["systems_and_motifs"],
};

function sheetOverlapsWorks(g, sheet, keepWorks) {
  if (!keepWorks) return true;
  if (Array.isArray(sheet.books) && sheet.books.length) {
    return sheet.books.some((b) => keepWorks.has(b.work_id));
  }
  if (Array.isArray(sheet.book_order) && sheet.book_order.length) {
    return sheet.book_order.some((id) => keepWorks.has(id));
  }
  if (Array.isArray(sheet.tours) && sheet.tours.some((t) => t.work_id)) {
    return sheet.tours.some((t) => t.work_id && keepWorks.has(t.work_id));
  }
  const refsWork = (refs) => (refs || []).some((ref) => keepWorks.has(g.unitOf.get(ref)?.work_id));
  for (const [field, ids] of Object.entries(sheet.scope || {})) {
    const kinds = SCOPE_POINTS_TO[field];
    if (!kinds || !Array.isArray(ids)) continue;
    for (const id of ids) {
      for (const kind of kinds) {
        const rec = g.byId[kind]?.get(id);
        if (!rec) continue;
        if (rec.work_id && keepWorks.has(rec.work_id)) return true;
        if (Array.isArray(rec.work_ids) && rec.work_ids.some((w) => keepWorks.has(w))) return true;
        if (refsWork(rec.refs)) return true;
      }
    }
  }
  return refsWork(sheet.sources);
}

function cleanCanonicalScope(scope) {
  if (!scope || typeof scope !== "object") return scope;
  const out = { ...scope };
  delete out.epistemic_thread_ids;
  delete out.hypothesis_ids;
  return out;
}

function exportBundle(group, { mode = "canonical", workIds = null, sourcesDir } = {}) {
  if (!["canonical", "full"].includes(mode)) throw new Error(`--mode must be "canonical" or "full" (got "${mode}")`);
  const g = loadSourceGroup(group, { sourcesDir });
  const keepWorks = workIds ? new Set(workIds) : null;
  const canon = sliceSource(g, { work_ids: workIds, canonicalOnly: true });
  const full = mode === "full" ? sliceSource(g, { work_ids: workIds, canonicalOnly: false }) : null;
  const routes = groupItineraries(g, { work_ids: workIds, canonicalOnly: true });
  const activeSlice = full || canon;
  const bundle = {
    schema: "mythograph-research-bundle/1",
    group,
    mode,
    title: g.manifest.title,
    author: g.manifest.author,
    volumes: activeSlice.manifest.volumes.map((v) => ({
      work_id: v.work_id,
      title: v.title,
      author: v.author,
      order: v.order,
      story_order: v.story_order,
      arc_id: v.arc_id || null,
      edition: v.edition,
    })),
    citations: activeSlice.citations.sources,
    canonical_facts: {
      geography: canon.geography,
      entities: canon.entities,
      scenes: canon.scenes.scenes,
      itineraries: canon.itineraries.itineraries,
      routes_by_character: routes.byCharacter.map((c) => ({
        entity_id: c.entity_id,
        name: c.name,
        itinerary_ids: c.itineraries.map((i) => i.id),
      })),
      routes_by_group: routes.byGroup.map((gr) => ({
        id: gr.id,
        entity_id: gr.entity_id,
        label: gr.label,
        itinerary_ids: gr.itineraries.map((i) => i.id),
      })),
      chronology: canon.chronology,
      structures: {
        custody_chains: canon.structures.custody_chains || [],
        systems_and_motifs: canon.structures.systems_and_motifs || [],
        lenses: canon.structures.lenses || [],
        items: canon.structures.items || [],
        links: canon.structures.links || [],
      },
    },
    sheets: Object.values(g.sheets)
      .filter((s) => s.tier !== "speculative" && sheetOverlapsWorks(g, s, keepWorks))
      .map((s) => ({
        sheet_id: s.sheet_id,
        name: s.name,
        tier: canonicalTier(s),
        recommended_form: s.recommended_form,
        reader_question: s.reader_question,
        idea: s.idea || null,
        character_groups: s.character_groups || [],
        scope: cleanCanonicalScope(s.scope),
      })),
  };
  if (mode === "full") {
    const isNonCanon = (r) => Boolean(r?.certainty && r.certainty !== "canonical");
    const omittedOrNonCanon = (fullList, canonList) => {
      const kept = new Set((canonList || []).map((r) => r.id));
      return (fullList || []).filter((r) => !kept.has(r.id) || isNonCanon(r));
    };
    const canonItineraries = new Map((canon.itineraries.itineraries || []).map((it) => [it.id, it]));
    const nonCanonVisits = [];
    for (const it of full.itineraries.itineraries || []) {
      const keptIt = canonItineraries.get(it.id);
      if (!keptIt) continue; // whole non-canonical itinerary is in non_canonical_itineraries with all its visits
      const keptVisitKeys = new Set((keptIt.visits || []).map((v) => `${v.id}\0${v.seq}`));
      for (const v of it.visits || []) {
        if (!keptVisitKeys.has(`${v.id}\0${v.seq}`) || isNonCanon(v)) {
          nonCanonVisits.push({ itinerary_id: it.id, ...v });
        }
      }
    }
    const canonChains = new Map((canon.structures.custody_chains || []).map((c) => [c.id, c]));
    const nonCanonTransitions = [];
    for (const ch of full.structures.custody_chains || []) {
      const keptCh = canonChains.get(ch.id);
      if (!keptCh) continue;
      const keptSteps = new Set((keptCh.transitions || []).map((t) => JSON.stringify([t.from?.label, t.to?.label, t.event, t.locator])));
      for (const t of ch.transitions || []) {
        if (!keptSteps.has(JSON.stringify([t.from?.label, t.to?.label, t.event, t.locator])) || isNonCanon(t)) {
          nonCanonTransitions.push({ custody_chain_id: ch.id, ...t });
        }
      }
    }
    const canonEntities = new Map((canon.entities.entities || []).map((e) => [e.id, e]));
    const nonCanonForms = [];
    for (const ent of full.entities.entities || []) {
      const keptEnt = canonEntities.get(ent.id);
      if (!keptEnt || isNonCanon(ent)) continue;
      const keptFormKeys = new Set((keptEnt.forms || []).map((f) => `${f.name}\0${f.kind}`));
      for (const f of ent.forms || []) {
        if (!keptFormKeys.has(`${f.name}\0${f.kind}`) || isNonCanon(f)) {
          nonCanonForms.push({ entity_id: ent.id, ...f });
        }
      }
    }
    bundle.archival_research = {
      visual_admitted: false,
      epistemic_threads: full.structures.epistemic_threads || [],
      hypotheses: full.structures.hypotheses || [],
      non_canonical_entities: omittedOrNonCanon(full.entities.entities, canon.entities.entities),
      non_canonical_entity_forms: nonCanonForms,
      non_canonical_relationships: omittedOrNonCanon(full.entities.relationships, canon.entities.relationships),
      non_canonical_unions: omittedOrNonCanon(full.entities.unions, canon.entities.unions),
      non_canonical_places: omittedOrNonCanon(full.geography.places, canon.geography.places),
      non_canonical_connections: omittedOrNonCanon(full.geography.connections, canon.geography.connections),
      non_canonical_scenes: omittedOrNonCanon(full.scenes.scenes, canon.scenes.scenes),
      non_canonical_itineraries: omittedOrNonCanon(full.itineraries.itineraries, canon.itineraries.itineraries),
      non_canonical_visits: nonCanonVisits,
      non_canonical_spans: omittedOrNonCanon(full.chronology.spans, canon.chronology.spans),
      non_canonical_events: omittedOrNonCanon(full.chronology.events, canon.chronology.events),
      non_canonical_event_links: omittedOrNonCanon(full.chronology.links, canon.chronology.links),
      non_canonical_calendar_seams: omittedOrNonCanon(full.chronology.calendar_seams, canon.chronology.calendar_seams),
      non_canonical_frame_interruptions: omittedOrNonCanon(full.chronology.frame_interruptions, canon.chronology.frame_interruptions),
      non_canonical_custody_chains: omittedOrNonCanon(full.structures.custody_chains, canon.structures.custody_chains),
      non_canonical_custody_transitions: nonCanonTransitions,
      non_canonical_systems_and_motifs: omittedOrNonCanon(full.structures.systems_and_motifs, canon.structures.systems_and_motifs),
      non_canonical_items: omittedOrNonCanon(full.structures.items, canon.structures.items),
      non_canonical_item_links: omittedOrNonCanon(full.structures.links, canon.structures.links),
      outside_research: g.research || null,
    };
  }
  return bundle;
}

function main() {
  const { values } = parseArgs({
    options: {
      group: { type: "string" },
      mode: { type: "string", default: "canonical" },
      work: { type: "string", multiple: true },
      out: { type: "string" },
      help: { type: "boolean" },
    },
  });
  if (values.help || !values.group) {
    console.log("node tools/export-research.js --group GROUP [--mode canonical|full] [--work WORK ...] [--out FILE]");
    return;
  }
  const bundle = exportBundle(values.group, { mode: values.mode, workIds: values.work?.length ? values.work : null });
  const text = JSON.stringify(bundle, null, 2) + "\n";
  if (values.out) {
    fs.mkdirSync(path.dirname(path.resolve(values.out)), { recursive: true });
    fs.writeFileSync(path.resolve(values.out), text, "utf8");
    console.log(`wrote ${values.out} (${bundle.mode}, ${bundle.canonical_facts.geography.places.length} places, ${bundle.canonical_facts.itineraries.length} itineraries, ${bundle.canonical_facts.routes_by_group.length} groups)`);
  } else {
    process.stdout.write(text);
  }
}

if (require.main === module) {
  try { main(); } catch (err) { console.error(err.message); process.exitCode = 1; }
}
module.exports = { exportBundle };
