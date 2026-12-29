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

function exportBundle(group, { mode = "canonical", workIds = null, sourcesDir } = {}) {
  if (!["canonical", "full"].includes(mode)) throw new Error(`--mode must be "canonical" or "full" (got "${mode}")`);
  const g = loadSourceGroup(group, { sourcesDir });
  const canon = sliceSource(g, { work_ids: workIds, canonicalOnly: true });
  const routes = groupItineraries(g, { work_ids: workIds, canonicalOnly: true });
  const bundle = {
    schema: "mythograph-research-bundle/1",
    group,
    mode,
    title: g.manifest.title,
    author: g.manifest.author,
    volumes: canon.manifest.volumes.map((v) => ({
      work_id: v.work_id,
      title: v.title,
      author: v.author,
      order: v.order,
      story_order: v.story_order,
      arc_id: v.arc_id || null,
      edition: v.edition,
    })),
    citations: g.citations.sources,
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
        items: canon.structures.items || [],
        links: canon.structures.links || [],
      },
    },
    sheets: Object.values(g.sheets)
      .filter((s) => s.tier !== "speculative")
      .map((s) => ({
        sheet_id: s.sheet_id,
        name: s.name,
        tier: canonicalTier(s),
        recommended_form: s.recommended_form,
        reader_question: s.reader_question,
        idea: s.idea || null,
        character_groups: s.character_groups || [],
        scope: s.scope,
      })),
  };
  if (mode === "full") {
    const full = sliceSource(g, { work_ids: workIds, canonicalOnly: false });
    const nonCanon = (list) => (list || []).filter((r) => r?.certainty && r.certainty !== "canonical");
    bundle.archival_research = {
      visual_admitted: false,
      epistemic_threads: full.structures.epistemic_threads || [],
      hypotheses: full.structures.hypotheses || [],
      non_canonical_entities: nonCanon(full.entities.entities),
      non_canonical_relationships: nonCanon(full.entities.relationships),
      non_canonical_unions: nonCanon(full.entities.unions),
      non_canonical_places: nonCanon(full.geography.places),
      non_canonical_events: nonCanon(full.chronology.events),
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
