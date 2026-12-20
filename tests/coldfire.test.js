const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const depth = require("../tools/depth");
const { prepare } = require("../atlas/render/genealogy");
const { checkCitationEntry, isPrintCitation } = require("../tools/cite-check");

const ROOT = path.resolve(__dirname, "..");
const DATA = path.join(ROOT, "data");
const IDS = ["coldfire", "coldfire-genealogy", "coldfire-timeline", "coldfire-phase"];
const EXPECTED_BOOKS = [
  "Nightborn: Coldfire Rising",
  "Dominion",
  "Black Sun Rising",
  "When True Night Falls",
  "Crown of Shadows",
];

// Compile each sheet cleanly so parallel wave work outside Coldfire never blocks isolated runs;
// also verify full collection discovery when all sheets are present.
const worlds = IDS.map((id) => compile({ spec: path.join(DATA, id, "map.json"), reliefTier: "none" }).worlds[0]);
const byId = Object.fromEntries(worlds.map((w) => [w.id, w]));
const refThresholds = depth.thresholds(require("../research/depth-reference.json").sheets);

test("all four Coldfire sheets preserve collection title, exact book titles, STAGE=live, and Track B sourcing", () => {
  for (const id of IDS) {
    const w = byId[id];
    assert.ok(w, `missing sheet ${id}`);
    assert.equal(w.title, "The Coldfire Trilogy", `${id} must preserve collection title`);
    assert.equal(fs.readFileSync(path.join(DATA, id, "STAGE"), "utf8").trim(), "live", `${id} STAGE must be live`);
    assert.deepEqual(
      w.books.map((b) => b.title),
      EXPECTED_BOOKS,
      `${id} must preserve all five canonical book titles`,
    );
    const allSources = [...(w.geography.sources || []), ...w.books.flatMap((b) => b.sources || [])];
    assert.ok(allSources.length >= 10, `${id} should carry granular Track B sources`);
    assert.equal(allSources.filter((s) => /https?:\/\//i.test(s)).length, 0, `${id} must contain zero web URLs`);
    for (const b of w.books) {
      for (const r of b.routes) {
        assert.ok(r.stops.length >= 2, `${id} / ${b.title} / ${r.name} must not be a 1-stop stub`);
        assert.ok(Array.isArray(r.visits) && r.visits.length === r.stops.length, `${id} / ${r.name} must have full visits`);
      }
    }
  }
});

test("coldfire map preserves canonical Erna topology, painterly Year 1 inset, landmarks, and corrected itineraries", () => {
  const w = byId.coldfire;
  assert.equal(w.geography.chart, "land");
  assert.deepEqual(w.geography.panels?.x, [1080]);
  for (const poly of w.land.coast) {
    const distinctPts = new Set(poly.map((p) => JSON.stringify(p))).size;
    assert.ok(distinctPts >= 5, `coast polygon has only ${distinctPts} vertices`);
  }
  const s = w.places.settlements;
  for (const landmark of ["Briand", "Gastine Pass", "Raksha Valley", "Sansha Crater", "Lema", "Valley of Mists", "Colony Palisade", "Landing Module Plateau"]) {
    assert.ok(s[landmark], `missing landmark ${landmark}`);
  }
  assert.ok(w.places.titles["INLAND SEA"], "missing Inland Sea title");
  // Northern Shelf orientation: Sattin < Hade < Asmody < Faraday (eastward)
  assert.ok(s.Sattin[0] < s.Hade[0] && s.Hade[0] < s.Asmody[0] && s.Asmody[0] < s.Faraday[0]);
  // Dominion (Year 613) must not route through anachronistic Black Keep
  const dom = w.books.find((b) => b.title === "Dominion");
  for (const r of dom.routes) {
    assert.ok(!r.stops.includes("Black Keep"), `Dominion route ${r.name} must not use anachronistic Black Keep`);
  }
  // When True Night Falls Blacklands direction: Hellsport in -> Iso Rashi's Citadel -> Freeshore out
  const wtnfDamien = w.books.find((b) => b.title === "When True Night Falls").routes.find((r) => r.name === "Damien Kilcannon Vryce");
  assert.ok(wtnfDamien.stops.indexOf("Hellsport") < wtnfDamien.stops.indexOf("Iso Rashi’s Citadel"));
  assert.ok(wtnfDamien.stops.indexOf("Iso Rashi’s Citadel") < wtnfDamien.stops.indexOf("Freeshore"));
});

test("coldfire-genealogy has 40 connected figures, 0 orphans, 0 crossings, and corrected canon edges", () => {
  const w = byId["coldfire-genealogy"];
  const g = w.geography;
  assert.equal(g.chart, "genealogy");
  assert.equal(g.nodes.length, 40);
  assert.equal(depth.genealogyOrphans(g).length, 0, "genealogy must have 0 orphans");
  // Katassah pronoun fix (WTNF Ch. 49: male)
  const katassah = g.nodes.find((n) => n.id === "katassah");
  assert.match(katassah.note, /\bhe releases Damien\b/);
  assert.doesNotMatch(katassah.note, /\bshe\b/i);
  // Danika Lin -> Faith must not be blood ancestor
  const linFaith = g.edges.find((e) => e.from === "lin" && e.to === "faith");
  assert.ok(linFaith && linFaith.kind !== "ancestor");
  // Core story edges present
  assert.ok(g.edges.some((e) => (e.from === "gerald" && e.to === "damien") || (e.from === "damien" && e.to === "gerald")));
  assert.ok(g.edges.some((e) => e.from === "gerald" && e.to === "riven"));
  // Zero crossings in prepared layout
  const prep = prepare(g);
  const segs = [];
  for (const e of prep.edges) {
    if (!e._hidden && Array.isArray(e.pts)) segs.push({ own: new Set([e.from, e.to]), pts: e.pts });
  }
  for (const u of prep.unions) {
    if (u._hidden) continue;
    const own = new Set([...u.partnerNodes, ...u.childNodes].map((n) => n.id));
    for (const s of [...u.partnerSegs, ...u.childSegs]) segs.push({ own, pts: s.pts });
  }
  const cross = ([a, b], [c, d]) => {
    const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1];
    const den = rx * sy - ry * sx;
    if (Math.abs(den) < 1e-6) return false;
    const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / den;
    const u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / den;
    return t > 0.001 && t < 0.999 && u > 0.001 && u < 0.999;
  };
  let crossings = 0;
  for (let i = 0; i < segs.length; i++) {
    for (let j = i + 1; j < segs.length; j++) {
      if ([...segs[i].own].some((id) => segs[j].own.has(id))) continue;
      for (let p = 1; p < segs[i].pts.length; p++) {
        for (let q = 1; q < segs[j].pts.length; q++) {
          if (cross([segs[i].pts[p - 1], segs[i].pts[p]], [segs[j].pts[q - 1], segs[j].pts[q]])) crossings++;
        }
      }
    }
  }
  assert.equal(crossings, 0, "genealogy must have 0 edge crossings");
});

test("coldfire-timeline preserves cf-halos, uses two-tier multi-scale beats, Wave 0B keyLabels, and fixed 1248 purge", () => {
  const w = byId["coldfire-timeline"];
  const g = w.geography;
  assert.equal(g.chart, "timeline");
  assert.equal(g.archetype, "chronicle");
  assert.equal(g.scale.segments.length, 3);
  assert.equal(g.keyLabels?.apocalypse, "Pattern shift");
  assert.ok(g.keyLabels?.["world-hop"], "expected custom keyLabel for world-hop");
  const ev = (id) => g.events.find((e) => e.id === id);
  assert.ok(ev("cf-halos"), "preserved event cf-halos must exist");
  const tier1 = g.events.filter((e) => (e.minZoom ?? 1) <= 1);
  const tier2 = g.events.filter((e) => (e.minZoom ?? 1) > 1);
  assert.ok(tier1.length >= 24 && tier1.length <= 28, `expected 24-28 Tier 1 events, got ${tier1.length}`);
  assert.ok(tier2.length >= 18, `expected >= 18 Tier 2 events, got ${tier2.length}`);
  // Andrys's 8th Merentha purge happens in 1248 (after Jaggonath departure, before Shaitan)
  assert.ok(ev("cf-jaggonath").t < ev("cf-merentha-massacre").t);
  assert.ok(ev("cf-merentha-massacre").t < ev("cf-mount-shaitan").t);
  // Zero unflagged Patreon dates in primary event dates
  for (const e of g.events) {
    assert.doesNotMatch(e.date || "", /\b(?:305|418|673|719)\b/, `unflagged Patreon date on ${e.id}`);
  }
});

test("coldfire-phase is upgraded to parchment Economy of the Fae diagram:board with >=50 marks and fixed Phase II/Senzei", () => {
  const w = byId["coldfire-phase"];
  const g = w.geography;
  assert.equal(g.chart, "diagram");
  assert.equal(g.archetype, "board");
  assert.ok(!g.preferDark, "board must use parchment register, not preferDark");
  assert.ok(Array.isArray(g.spec) && g.spec.length >= 50, `expected >= 50 spec marks, got ${g.spec?.length}`);
  assert.doesNotMatch(JSON.stringify(g), /NIGHTBORN GUARD|SCHOLARLY SCOPE GUARD/i);
  const mark = (id) => g.spec.find((m) => m.id === id);
  assert.ok(mark("dark-merentha") && mark("dark-dominion"), "Merentha and Forest Dominion must be separate cards");
  assert.equal(mark("solar-senzei").tint, "gold", "Senzei's theft must use Solar gold tint");
  assert.ok(g.spec.some((m) => m.mark === "text" && /0–1248/.test(m.text || "")), "Phase II header must cover 0–1248");
});

test("all four Coldfire sheets achieve 0 MUST / 0 LOOK in review.js and 100% PASS in depth.js", () => {
  for (const id of IDS) {
    const w = byId[id];
    const findings = review(w);
    assert.deepEqual(findings, [], `${id} review findings: ${JSON.stringify(findings)}`);
    const row = depth.measure(w, depth.directoryBytes(path.join(DATA, id)));
    assert.equal(row.weak.length, 0, `${id} has weak links: ${row.weak}`);
    const req = depth.floors(row.archetype, row.metrics);
    const res = depth.evaluate(row.metrics, req);
    res.failed.push(...depth.integrity(w, row.metrics, req));
    res.failed.push(...depth.craftChecks(w));
    const cls = depth.classify(row, id === "coldfire-genealogy" ? "new" : "orig", refThresholds[row.chart], res);
    assert.equal(cls.status, "pass", `${id} depth deficits: ${cls.deficits.join(", ")}`);
    assert.equal(cls.band, "atOrAboveP25", `${id} dirBytes=${row.metrics.dirBytes} below p25`);
    for (const s of [...(w.geography.sources || []), ...w.books.flatMap((b) => b.sources || [])]) {
      assert.ok(isPrintCitation(s), `${id} non-print citation: ${s}`);
      assert.deepEqual(checkCitationEntry(s, { sheet: id, group: "coldfire" }), [], `${id} citation finding on ${s}`);
    }
  }
});
