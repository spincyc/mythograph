const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../engine/spec");
const genealogy = require("../atlas/render/genealogy");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

test("all 9 Wolfean transmission edge kinds compile, prepare, and render with legend entries", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mytho-gen-c3-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const kinds = [
    "biological", "reclone", "memory-transfer", "blood-imprint",
    "doppelganger", "counterpart", "oath", "patronage", "professed",
  ];
  const nodes = Array.from({ length: 10 }, (_, i) => ({
    id: `n-${i}`,
    name: `Figure ${i}`,
    at: [180 + (i % 5) * 240, 220 + Math.floor(i / 5) * 260],
    note: `Figure ${i} note.`,
    locator: `Ch. ${i + 1}`,
    refs: [0],
  }));
  const edges = kinds.map((kind, i) => ({
    from: `n-${i}`,
    to: `n-${i + 1}`,
    kind,
    note: `${kind} link.`,
  }));
  const geo = {
    chart: "genealogy",
    cartouche: [1180, 100],
    sources: ["https://example.org/p"],
    nodes,
    edges,
  };
  const mapSpec = {
    version: 1,
    id: "wolfe-gen-smoke",
    name: "Wolfe Transmission Smoke",
    title: "Smoke",
    author: "Test",
    category: "Speculative",
    geography: geo,
    books: [],
  };
  const file = path.join(dir, "map.json");
  fs.writeFileSync(file, JSON.stringify(mapSpec));
  const { worlds } = compile({ spec: file });
  const w = worlds[0];
  const geom = genealogy.prepare(w.geography);
  assert.equal(geom.edges.length, 9);
  const svg = genealogy(w.styles.parchment, w.geography, geom, w);
  assert.ok(svg.length > 500);
  const orn = genealogy.ornament(w.styles.parchment, w, { geom, displayOpts: { genealogyOverlays: true } });
  for (const label of ["re-cloning", "memory transfer", "blood-imprint", "doppelganger", "counterpart", "oath", "patronage", "professed"]) {
    assert.ok(orn.includes(label), "legend renders " + label);
  }
});

test("signed-path rank consistency suppresses numeric GEN labels on acyclic diamond contradiction and cyclic paradox", () => {
  const style = {
    ink: false, dark: false, paper: "#f5eedc", card: "#fbf7ec", pen: "#2b2118",
    trim: "#8c6d3f", grid: "#c8b99d", band: "#efe6d2", bandAlt: "#e6dbc2",
    accent: "#9a2d22", loop: "#7d3c68", font: { face: "serif", weight: 600 }, layers: { frame: false },
  };
  // Consistent cousin diamond: A->B, A->C, B->D, C->D (both paths to D have length 2)
  const consistentGeo = {
    chart: "genealogy",
    nodes: [
      { id: "a", name: "A", at: [500, 200] },
      { id: "b", name: "B", at: [380, 380] },
      { id: "c", name: "C", at: [620, 380] },
      { id: "d", name: "D", at: [500, 560] },
    ],
    edges: [
      { from: "a", to: "b", kind: "parent" },
      { from: "a", to: "c", kind: "parent" },
      { from: "b", to: "d", kind: "parent" },
      { from: "c", to: "d", kind: "parent" },
    ],
    unions: [],
  };
  const okView = genealogy.prepare(consistentGeo, { mode: "cone", focusId: "a", direction: "both", depth: 3 });
  assert.equal(okView.axisRuler.rankConsistent, true);
  assert.ok(okView.axisRuler.layers.some(l => /^GEN \+/.test(l.tag)));

  // Exact cyclic-genealogies.md acceptance case: A parents both B and C, and B also parents C (acyclic, yet inconsistent!)
  const inconsistentGeo = {
    chart: "genealogy",
    nodes: [
      { id: "a", name: "A", at: [500, 200] },
      { id: "b", name: "B", at: [380, 380] },
      { id: "c", name: "C", at: [620, 560] },
    ],
    edges: [
      { from: "a", to: "b", kind: "parent" },
      { from: "a", to: "c", kind: "parent" },
      { from: "b", to: "c", kind: "parent" },
    ],
    unions: [],
  };
  const badView = genealogy.prepare(inconsistentGeo, { mode: "cone", focusId: "a", direction: "both", depth: 3 });
  assert.equal(badView.axisRuler.hasParadoxLoops, false);
  assert.equal(badView.axisRuler.rankConsistent, false);
  assert.ok(badView.axisRuler.layers.every(l => !/^GEN /.test(l.tag)), "numeric GEN ±N tags suppressed when rank inconsistent");
  const badSvg = genealogy(style, inconsistentGeo, badView, { id: "t", name: "T", title: "T", author: "T", geography: inconsistentGeo });
  assert.match(badSvg, /Rank inconsistent/);

  // Cyclic paradox in dark-genealogy
  const darkGeo = require("../data/dark-genealogy/geography.json");
  const darkPreset = darkGeo.dynamic.presets.find(p => p.id === "charlotte-elisabeth-paradox");
  const darkView = genealogy.prepare(darkGeo, darkPreset);
  assert.equal(darkView.axisRuler.hasParadoxLoops, true);
  assert.equal(darkView.axisRuler.rankConsistent, false);
  assert.ok(darkView.axisRuler.layers.every(l => !/^GEN /.test(l.tag)));
});
