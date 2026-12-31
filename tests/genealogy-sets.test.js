const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const genealogy = require("../atlas/render/genealogy");
const { AtlasScene } = require("../atlas/render/diagram-00-scene");
const { relationshipLayers } = require("../tools/kit/sheets/genealogy");

const ink = {
  layers: { nodes: true, edges: true }, font: { face: "serif" }, ink: true,
  paper: "#fff", pen: "#232323", card: "#fff", trim: "#454545",
};
function example(standard = 4) {
  const plate = {
    layers: [
      { id: "duty", label: "Duty", relationship_ids: ["ab"] },
      { id: "aid", label: "Aid", relationship_ids: ["bc"] },
    ],
    sets: [{ id: "both", label: "Duty and aid", layer_ids: ["duty", "aid"] }],
  };
  return {
    chart: "genealogy", standard,
    nodes: ["A", "B", "C"].map((id, i) => ({ id, name: id, at: [150 + i * 250, 270] })),
    edges: [
      { id: "ab", from: "A", to: "B", kind: "service" },
      { id: "bc", from: "B", to: "C", kind: "rescue" },
    ],
    ...relationshipLayers(plate, { duty: { dash: [9, 2] }, aid: { dash: [2, 3] } }),
  };
}

// Read back the scene that the actual canvas entry point gives its painter.
function impression(geo, geom, opts = {}) {
  let drawing;
  const ac = { genealogyMod: genealogy, drawDiagramScene(ctx, c, art) { drawing = art; } };
  vm.runInNewContext(fs.readFileSync(require.resolve("../atlas/canvas/genealogy"), "utf8"), { _AtlasCanvasInternals: ac });
  ac.drawGenealogyBase({}, ink, { geography: geo }, geom, null, { ...opts, skipOrnaments: true });
  const svg = genealogy.render(ink, geo, geom, opts);
  assert.equal(AtlasScene.toSVG(drawing, ink, null, opts), svg);
  return drawing.cmds;
}

test("a set overprints both source ties on their actual lines, distinguishable in ink", () => {
  const geo = example(), geom = genealogy.prepare(geo);
  const base = impression(geo, geom);
  const activeOverlays = geo.sets[0].layer_ids;
  const marked = impression(geo, geom, { activeOverlays });
  for (const [i, edge] of geom.edges.entries()) {
    const marks = cmds => cmds.filter(row => row.d === edge.d && row.stroke === ink.pen);
    assert.ok(marks(base).length);
    assert.deepEqual(marks(marked).at(-1).dash, geo.overlays[i].dash);
    assert.equal(marks(marked).length, marks(base).length + 1);
  }
  const duty = impression(geo, geom, { displayOpts: { activeOverlays: { duty: true } } });
  assert.deepEqual(duty, impression(geo, geom, { activeOverlays, hiddenOverlays: ["aid"] }));
  assert.deepEqual(base, impression(geo, geom, { activeOverlays, displayOpts: { overlays: false } }));
  assert.deepEqual(base, impression(geo, geom));
});

test("layer selection leaves older genealogies unchanged", () => {
  const geo = example(3), geom = genealogy.prepare(geo);
  assert.deepEqual(impression(geo, geom), impression(geo, geom, { activeOverlays: ["duty", "aid"] }));
});

test("open names lead the plate, followed by offices and the evidence for each tie", () => {
  const geo = example();
  Object.assign(geo.nodes[0], { name: "Amy", major: true, size: 29, epithet: "Master" });
  Object.assign(geo.nodes[1], { name: "Hands", kind: "lineage" });
  Object.assign(geo.nodes[2], { name: "Sam", minZoom: 2.4 });
  Object.assign(geo.edges[0], { label: "Serves", locator: "II", note: "Amy takes the helm." });
  Object.assign(geo.edges[1], { label: "Rescues", locator: "IX", note: "The hands find Sam." });
  const geom = genealogy.prepare(geo);
  const words = zoomRatio => impression(geo, geom, { zoomRatio }).filter(r => r.op === "text");
  const atRest = words(1);
  assert.equal(atRest.find(r => r.text === "Amy").size, 29);
  assert.equal(atRest.find(r => r.text === "Hands").italic, true);
  assert.ok(atRest.every(r => r.size >= 11 && !r.halo));
  assert.equal(impression(geo, geom).filter(r => r.op === "rect").length, 1);
  assert.ok(!words(2.39).some(r => ["Sam", "Master"].includes(r.text)));
  assert.equal(geom.edges[1].minZoom, 2.4);
  const near = words(2.4);
  assert.ok(near.some(r => r.text === "Sam"));
  assert.ok(near.some(r => r.text === "Master" && r.size >= 6));
  assert.ok(!words(5.99).some(r => r.text.includes("helm")));
  const close = words(6);
  for (const e of geo.edges) {
    assert.ok(close.some(r => r.text === e.label + " · " + e.locator));
    assert.ok(close.some(r => r.text === e.note && r.size >= 2.5));
  }
  assert.deepEqual(words(1), atRest);
});

test("reciprocal ties take separate bearings without moving either person", () => {
  const geo = example();
  Object.assign(geo.edges[1], { from: "B", to: "A", kind: "command" });
  const geom = genealogy.prepare(geo), [there, back] = geom.edges;
  assert.ok(there.pts[0][0] < there.pts[1][0]);
  assert.ok(back.pts[0][0] > back.pts[1][0]);
  assert.ok(Math.abs(there.pts[0][1] - back.pts[0][1]) > 12);
  assert.notDeepEqual(there.mid, back.mid);
  const selected = impression(geo, geom, { activeOverlays: ["duty"], zoomRatio: 6 });
  assert.equal(selected.filter(cmd => cmd.d === there.d).length, 2);
  assert.equal(selected.filter(cmd => cmd.d === back.d).length, 1);
  assert.equal(geom.evidence.size, 2);
});

test("party and personal views retain open names and connections in their original positions", () => {
  const geo = example();
  geo.bands = [
    { id: "one", label: "Officers", left: 20, top: 70, right: 530, bottom: 780 },
    { id: "two", label: "Crew", left: 540, top: 70, right: 1080, bottom: 780 },
  ];
  const base = genealogy.prepare(geo);
  for (const mode of ["panel", "cone"]) {
    const geom = genealogy.prepare(geo, { mode, focusId: "A", panelId: "one" });
    assert.equal(geom.standard, 4);
    assert.ok(geom.nodeById.get("C")._opacity < 0.5);
    assert.deepEqual(geom.edges.map(e => e.pts), base.edges.map(e => e.pts));
    const cmds = impression(geo, geom, { activeOverlays: ["duty"] });
    assert.equal(cmds.filter(r => r.d === geom.edges[0].d).length, 2);
    assert.equal(cmds.filter(r => r.op === "rect").length, 1);
  }
});

test("the frame and key share their signs with the plate on clean paper", () => {
  const geo = { ...example(), cartouche: [700, 40], keyArrows: true };
  const c = { ...ink, layers: { ...ink.layers, frame: true, cartouche: true, texture: true } };
  const geom = genealogy.prepare(geo), data = { geography: geo, name: "The crew", assets: { grain: "sample" } };
  const frame = genealogy.drawPlateFrame(c, data, { geom }).cmds;
  assert.equal(frame.filter(r => r.op === "rect").length, 1);
  assert.ok(frame.some(r => r.text === data.name));
  assert.ok(frame.some(r => r.text === "serves"));
  assert.ok(frame.some(r => r.text === "s" && r.italic));
  assert.doesNotMatch(genealogy.render(c, geo, geom, data, {}), /gGrain|gFade/);
});

test("an ink service layer leaves a fine stem and a point wider than its dashes", () => {
  const geo = example(), geom = genealogy.prepare(geo);
  const rows = impression(geo, geom, { activeOverlays: ["duty"] });
  const i = rows.findIndex(r => r.d === geom.edges[0].d && r.dash);
  assert.ok(i > 0);
  const [pen, clear, stem, point] = rows.slice(i, i + 4);
  assert.ok(clear.stroke === ink.paper && clear.sw > pen.sw);
  assert.equal(clear.cap, "butt");
  assert.ok(stem.d === clear.d && stem.stroke === ink.pen && stem.sw < pen.sw);
  assert.equal(point.fill, ink.pen);
  const [x, y, , a, , b] = point.d.match(/-?[\d.]+/g).map(Number);
  assert.deepEqual([x, y], geom.edges[0].end);
  assert.ok(Math.abs(a - b) > pen.sw);
});
