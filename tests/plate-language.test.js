const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { compile } = require("../engine/spec");
const D = require("../atlas/render/diagram");

const activeIds = new Set(require("../data/collection.json").maps.map(p => p.split("/")[0]));
const { worlds } = compile({ ids: [
  "gravitys-rainbow-phase", "foundation-phase", "three-body-phase",
  "moby-dick-hierarchy", "red-rising-hierarchy",
  ...(activeIds.has("pirate-freedom-forks") ? ["pirate-freedom-forks"] : []),
  "aegypt-forks", "bas-lag-forks",
] });

function draw(id, view = {}, style = "parchment") {
  const w = worlds.find((w) => w.id === id);
  const g = w.geography;
  const dynamicView = typeof view === "string" ? g.dynamic.presets.find((p) => p.id === view) : view;
  assert.ok(dynamicView, `${id} missing preset ${view}`);
  return D.buildScene(w.styles[style], g, D.prepare(g, dynamicView), w, { dynamicView });
}

const text = (scene) => scene.cmds.map((cmd) => cmd.text).filter(Boolean).join(" ");
const hit = (scene, id) => scene.hits.find((h) => h.id === id);

test("the Pynchon claim preset compares evidence, including the lost colours and the refused request", () => {
  const id = "gravitys-rainbow-phase";
  const scene = draw(id, "claim-validity-floor");
  for (const [row, label] of [["mtr-bloat", "Observation"], ["mtr-mexico", "Aggregate fit"], ["mtr-pointsman", "Refused prediction"]]) {
    assert.ok(text(scene).includes(label));
    assert.ok(scene.meta.readout.subtitle.includes(label));
    assert.ok(hit(scene, row).badges.includes(label));
  }
  assert.match(hit(scene, "mtr-bloat").note, /loses their colours/);
  assert.ok(hit(scene, "mtr-pointsman").relatedIds.includes("refusal"));
  assert.deepEqual(draw(id, { mode: "swordholder" }).meta.readout, scene.meta.readout);

  const threshold = draw("three-body-phase", "swordholder-cliff-drop");
  assert.match(text(threshold), /DARK FOREST STRIKE THRESHOLD \(~50%\)/);
  assert.match(threshold.meta.readout.title, /SWORDHOLDER/);
});

test("categorical cells and shipboard stations use the book's own words across stages and modes", () => {
  for (const id of ["gravitys-rainbow-phase", "foundation-phase", "moby-dick-hierarchy"]) {
    const { dynamic } = worlds.find((w) => w.id === id).geography;
    const views = [{}, ...dynamic.presets, ...dynamic.modes.map(({ id }) => ({ mode: id })),
      ...dynamic.scrubber.stops.map(({ value }) => ({ step: value }))];
    const forbidden = id.endsWith("-phase")
      ? /swordholder|strike threshold|deterrence|\d%|\b[XY][ =]\d|\bCoords\b/i
      : /insurgen|caste|rebellion|subversion|patronage|illegal mobility/i;
    for (const view of views) {
      const scene = draw(id, view);
      const r = scene.meta.readout;
      const words = [text(scene), r?.title, r?.subtitle, JSON.stringify(r?.metrics),
        ...scene.hits.flatMap((h) => [h.title, h.subtitle, ...(h.badges || [])])].join(" ");
      assert.equal(words.match(forbidden)?.[0], undefined, `${id} ${JSON.stringify(view)}`);
      if (view.step != null && id.endsWith("-hierarchy")) assert.equal(r.title, dynamic.scrubber.stops[view.step].label);
    }
  }
});

test("Foundation uses the same discrete cell for scene labels and live Canvas scrubbing", () => {
  const id = "foundation-phase";
  const scene = draw(id, "mule-exception");
  const r = scene.meta.readout;
  assert.equal(r.xBand, "Second Obscure");
  assert.equal(r.yBand, "Row III Disrupted");
  assert.equal(r.xVal, null);
  assert.equal(r.yVal, null);
  assert.equal(draw(id, { mode: "vectors", playhead: { norm: 0.31 } }).meta.readout.xBand, r.xBand);
  const AC = {};
  vm.runInNewContext(fs.readFileSync(require.resolve("../atlas/canvas/diagram"), "utf8"), { _AtlasCanvasInternals: AC });
  const chips = [];
  const ctx = new Proxy({ fillText: (s) => chips.push(s), measureText: (s) => ({ width: s.length * 6 }) }, { get: (o, key) => o[key] ?? (() => {}) });
  AC.drawDiagramDynamicOverlay(ctx, {}, {}, scene, { norm: 0.31 });
  assert.deepEqual(chips, [r.xBand, r.yBand]);
});

test("three working pairs exclude the narrator’s viewpoint and retain parallel crews", () => {
  const id = "moby-dick-hierarchy";
  const scene = draw(id, "boats-layer-pairs");
  assert.match(scene.meta.readout.subtitle, /Three equal working pairs/);
  assert.deepEqual(scene.meta.readout.activeVectorIds, ["pair-first", "pair-second", "pair-third"]);
  assert.equal(hit(scene, "vec_card_ishmael-witness").meta.priority, "dim");
  const first = draw(id, "starbuck-queequeg-col");
  assert.deepEqual(first.meta.readout.activeCellIds, ["starbuck", "queequeg", "boat1-crew"]);
  assert.equal(hit(first, "queequeg").meta.priority, "active");
  assert.equal(hit(first, "stubb").meta.priority, "dim");
  assert.match(draw("red-rising-hierarchy", "four-subversion-breaches").meta.readout.subtitle, /Obsidian revolt/);
});

test("diagram:forks flip-assumption isolates the hypothetical outcome, renders ink SVG, and rejects non-fork foci", () => {
  const id = "aegypt-forks";
  const scene = draw(id, "flip-fuel-pump-gate");
  const summary = scene.meta.readout.summary;
  assert.match(summary, /Diesel pumped.*Petrol Taken/);
  assert.ok(text(scene).includes(scene.meta.readout.subtitle));
  assert.deepEqual(scene.hits.filter((h) => h.id.startsWith("outcome:")).map((h) => h.id),
    ["outcome:ae-diesel-mistake", "outcome:ae-petrol-caught"]);
  const w = worlds.find((w) => w.id === id);
  const dynamicView = w.geography.dynamic.presets.find((p) => p.id === "flip-fuel-pump-gate");
  const svg = D(w.styles.ink, w.geography, D.prepare(w.geography, dynamicView), w, { dynamicView });
  assert.match(svg, /HYPOTHETICAL BRANCH/);
  assert.match(svg, /Diesel pumped/);
  for (const focusId of [null, "missing", "ae-petrol-caught"]) {
    const noFlip = draw(id, { mode: "flip-assumption", focusId });
    assert.equal(noFlip.meta.readout.title, "Select a fork");
    assert.ok(!noFlip.hits.some((h) => h.badges?.includes("FLIPPED")));
  }
  if (!activeIds.has("pirate-freedom-forks")) return;
  const pfId = "pirate-freedom-forks";
  const pfBase = draw(pfId);
  const pfScene = draw(pfId, "flip-veracruz-departure");
  const pfSummary = pfScene.meta.readout.summary;
  assert.match(pfSummary, /Hypothetical.*Remains in 17th-c. Veracruz.*Narrated.*Flight to Miami/);
  assert.ok(text(pfScene).includes(pfScene.meta.readout.subtitle));
  assert.doesNotMatch(pfSummary, /Father Collects Chris/);
  assert.deepEqual(pfScene.hits.filter((h) => h.id.startsWith("outcome:")).map((h) => h.id),
    ["outcome:st-stays-17c", "outcome:st-miami"]);
  assert.deepEqual(hit(pfScene, "tr-skips-hoard").badges, ["HYPOTHETICAL", "INFERRED"]);
  for (const key of ["tr-gulf-wreck", "tr-father-collects", "tr-valentin-doubt", "tr-plan-closes",
    "tr-loopback-ignacio", "tr-ends-midflight", "st-miami", "st-open-ending"]) {
    assert.deepEqual(hit(pfScene, key), hit(pfBase, key), key);
  }
  for (const focusId of ["gate:st-veracruz", "tr-skips-hoard", "tr-gulf-wreck", "dossier:tr-skips-hoard"]) {
    assert.equal(draw(pfId, { mode: "flip-assumption", focusId }, "ink").meta.readout.summary, pfSummary);
  }
  const pfW = worlds.find((w) => w.id === pfId);
  const pfView = pfW.geography.dynamic.presets.find((p) => p.id === "flip-veracruz-departure");
  const pfSvg = D(pfW.styles.ink, pfW.geography, D.prepare(pfW.geography, pfView), pfW, { dynamicView: pfView });
  assert.match(pfSvg, /Hypothetical · Remains in 17th-c. Veracruz/);
  assert.match(pfSvg, /Father Chris · Flight to Miami/);
  assert.match(pfSvg, /Actual return never/);
  const monastery = draw(pfId, { mode: "flip-assumption", focusId: "st-monastery" });
  assert.match(monastery.meta.readout.summary, /Father Collects Chris/);
  assert.deepEqual(hit(monastery, "tr-skips-hoard"), hit(pfBase, "tr-skips-hoard"));
});

test("the other forks keep retractions, parallel plots and convergent endings", () => {
  const fuel = draw("aegypt-forks", "flip-fuel-pump-gate");
  assert.match(fuel.meta.readout.summary, /Diesel pumped.*Petrol Taken/);
  assert.match(hit(fuel, "ae-diesel-mistake").subtitle, /retracted/);
  assert.ok(hit(fuel, "ae-book-renounced").badges.includes("CONVERGENT"));
  const train = draw("bas-lag-forks", "flip-time-golem-gate");
  assert.match(train.meta.readout.summary, /Militia destroys.*time-golem/);
  assert.doesNotMatch(train.meta.readout.summary, /Armada/);
  const armada = draw("bas-lag-forks", { mode: "flip-assumption", focusId: "bl-armada-tow" });
  assert.deepEqual(hit(armada, "bl-doul-open"), hit(train, "bl-doul-open"));
});
