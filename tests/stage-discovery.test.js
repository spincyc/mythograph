const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { compile, discoverMaps, listStages, readStage, STAGES } = require("../engine/spec");
const { deriveTaxonomy, deriveTours } = require("../tools/library");
const { buildSite } = require("../tools/build");

function makeFixtureRoot(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mytho-stage-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const sampleSrc = path.join(__dirname, "../data/treasure-island");

  function addSheet(id, stage, extra = {}) {
    const dst = path.join(dir, id);
    fs.cpSync(sampleSrc, dst, { recursive: true });
    const mapFile = path.join(dst, "map.json");
    const map = JSON.parse(fs.readFileSync(mapFile, "utf8"));
    map.id = id;
    map.name = extra.name || `Sheet ${id}`;
    map.title = extra.title || `Title ${id}`;
    delete map.companion;
    if (extra.lead) map.lead = true;
    fs.writeFileSync(mapFile, JSON.stringify(map, null, 2) + "\n");
    if (stage !== null) fs.writeFileSync(path.join(dst, "STAGE"), stage + "\n");
    else fs.rmSync(path.join(dst, "STAGE"), { force: true });
    return dst;
  }

  addSheet("live-a", "live");
  addSheet("live-lead", "live", { title: "Title live-a", lead: true });
  addSheet("beta-sheet", "beta");
  addSheet("wip-sheet", "wip");
  addSheet("off-sheet", "off");
  addSheet("unstaged-sheet", null);

  // Broken draft JSON in wip/note/off/unstaged must never break live builds.
  const brokenNote = path.join(dir, "research-only");
  fs.mkdirSync(brokenNote);
  fs.writeFileSync(path.join(brokenNote, "STAGE"), "note\n");
  fs.writeFileSync(path.join(brokenNote, "notes.md"), "# Research only, no map.json\n");

  const brokenWip = path.join(dir, "broken-wip");
  fs.mkdirSync(brokenWip);
  fs.writeFileSync(path.join(brokenWip, "STAGE"), "wip\n");
  fs.writeFileSync(path.join(brokenWip, "map.json"), "{ invalid json");

  // Non-sheet helper folder without STAGE is ignored.
  fs.mkdirSync(path.join(dir, "works"));

  const spec = path.join(dir, "collection.json");
  fs.writeFileSync(spec, JSON.stringify({
    version: 1,
    maps: "*/map.json",
    aliases: {
      "old-live": "live-a",
      "old-off": "off-sheet",
    },
  }, null, 2) + "\n");

  return { dir, spec, addSheet };
}

test("STAGE discovery enforces fail-closed defaults, stage thresholds, lead ordering, and draft isolation", (t) => {
  const { dir, spec } = makeFixtureRoot(t);

  assert.deepEqual(STAGES, ["note", "wip", "beta", "live", "off"]);
  assert.equal(readStage(path.join(dir, "live-a")), "live");
  assert.equal(readStage(path.join(dir, "unstaged-sheet")), null);

  const summary = listStages(dir);
  assert.deepEqual(summary.live, ["live-a", "live-lead"]);
  assert.deepEqual(summary.beta, ["beta-sheet"]);
  assert.deepEqual(summary.wip, ["broken-wip", "wip-sheet"]);
  assert.deepEqual(summary.note, ["research-only"]);
  assert.deepEqual(summary.off, ["off-sheet"]);
  assert.deepEqual(summary.unstaged, ["unstaged-sheet"]);

  // Default stage is live: lead sheet comes first, drafts/off/note/unstaged are excluded, broken wip JSON is ignored.
  assert.deepEqual(discoverMaps(spec, { stage: "live" }), ["live-lead/map.json", "live-a/map.json"]);

  // Beta includes beta + live, grouped by collection with lead first inside its collection.
  assert.deepEqual(discoverMaps(spec, { stage: "beta" }), ["beta-sheet/map.json", "live-lead/map.json", "live-a/map.json"]);

  // Live compile ignores aliases targeting off-sheet while keeping aliases targeting live-a.
  const live = compile({ spec, stage: "live" });
  assert.deepEqual(live.worlds.map((w) => w.id), ["live-lead", "live-a"]);
  assert.deepEqual(live.aliases, { "old-live": "live-a" });

  // Targeting a wip or beta sheet explicitly via ids works even when default stage is live.
  const targeted = compile({ spec, stage: "live", ids: ["wip-sheet"] });
  assert.deepEqual(targeted.worlds.map((w) => w.id), ["wip-sheet"]);

  // Invalid STAGE value fails loudly.
  fs.writeFileSync(path.join(dir, "off-sheet", "STAGE"), "bogus\n");
  assert.throws(() => readStage(path.join(dir, "off-sheet")), /unknown stage/);
});

test("promoting or demoting a sheet updates built site, pruning stale outputs with zero registry edits", (t) => {
  const { dir, spec, addSheet } = makeFixtureRoot(t);
  const siteDir = path.join(dir, "_site");

  const first = compile({ spec, stage: "live" });
  buildSite({ ...first, shared: { grain: "", font: "" } }, siteDir, { vectorOnly: true, pack: false });
  let manifest = JSON.parse(fs.readFileSync(path.join(siteDir, "data/manifest.json"), "utf8"));
  assert.deepEqual(manifest.worlds.map((w) => w.id), ["live-lead", "live-a"]);
  assert.ok(fs.existsSync(path.join(siteDir, "data/live-a.json")));

  // Add a brand-new live sheet and demote live-a to off — zero edits to collection.json!
  addSheet("brand-new", "live");
  fs.writeFileSync(path.join(dir, "live-a", "STAGE"), "off\n");

  const second = compile({ spec, stage: "live" });
  buildSite({ ...second, shared: { grain: "", font: "" } }, siteDir, { vectorOnly: true, pack: false });
  manifest = JSON.parse(fs.readFileSync(path.join(siteDir, "data/manifest.json"), "utf8"));
  assert.deepEqual(manifest.worlds.map((w) => w.id), ["brand-new", "live-lead"]);
  assert.ok(fs.existsSync(path.join(siteDir, "data/brand-new.json")));
  assert.ok(!fs.existsSync(path.join(siteDir, "data/live-a.json")), "demoted sheet must be pruned from _site");
});

test("deriveTaxonomy and deriveTours track live worlds dynamically when sheets are edited or withdrawn", () => {
  const subset = [
    {
      id: "urth",
      title: "The Solar Cycle",
      category: "Science fiction",
      geography: { chart: "land" },
    },
    {
      id: "solar-cycle-epistemic",
      title: "The Solar Cycle",
      category: "Science fiction",
      geography: { chart: "diagram", archetype: "epistemic" },
    },
  ];
  const tax = deriveTaxonomy(subset);
  assert.equal(tax.collections.length, 1);
  assert.equal(tax.collections[0].id, "solar-cycle");
  assert.equal(tax.collections[0].worldId, "urth");
  assert.deepEqual(tax.collections[0].visualForms, ["diagram", "epistemic", "land"]);
  assert.deepEqual(tax.vocabulary.visualForms, ["diagram", "epistemic", "land"]);
  assert.deepEqual(tax.heritageLinks, []);

  const tours = deriveTours(subset);
  assert.ok(tours.tours.every((tour) => tour.stops.every((s) => s.kind === "bible" || ["urth", "solar-cycle-epistemic"].includes(s.worldId))));
});
