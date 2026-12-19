const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const map = require("../atlas/cartography");
const layout = require("../atlas/render/timeline-layout");

function syntheticTieredGeo(includeDetail) {
  const events = [
    { id: "e1", t: 10, track: "main", name: "Opening Departure", date: "Ch. 1", major: true, books: ["Book I"] },
    { id: "e2", t: 45, track: "main", name: "The River Crossing", date: "Ch. 12", major: true, books: ["Book I"] },
    { id: "e3", t: 85, track: "main", name: "Winter Siege", date: "Ch. 24", major: true, books: ["Book II"] },
    { id: "e4", t: 130, track: "main", name: "Final Return", date: "Ch. 40", major: true, books: ["Book II"] },
  ];
  if (includeDetail) {
    events.push(
      { id: "d1", t: 18, track: "main", name: "Inn of the Bell", date: "Ch. 4", minZoom: 1.5, books: ["Book I"] },
      { id: "d2", t: 28, track: "main", name: "Bridge Toll", date: "Ch. 7", minZoom: 1.5, books: ["Book I"] },
      { id: "d3", t: 36, track: "main", name: "Scout Report", date: "Ch. 9", minZoom: 1.5, books: ["Book I"] },
      { id: "d4", t: 60, track: "main", name: "Council of Elders", date: "Ch. 16", minZoom: 1.5, books: ["Book II"] },
      { id: "d5", t: 72, track: "main", name: "Night Sortie", date: "Ch. 20", minZoom: 1.5, books: ["Book II"] },
      { id: "d6", t: 105, track: "main", name: "Treaty Signed", date: "Ch. 32", minZoom: 1.5, books: ["Book II"] },
    );
  }
  return {
    chart: "timeline",
    archetype: "chronicle",
    cartouche: [1240, 56],
    scale: { unit: "ch", segments: [{ id: "all", t0: 0, t1: 140, weight: 1, label: "All" }] },
    tracks: [{ id: "main", label: "Main Narrative", tint: "#286d8a" }],
    events,
    links: [],
    spans: [],
  };
}

test("multi-scale timeline places Tier 1 landmarks first, draws quiet pips at zoom 1, and reveals Tier 2 labels on zoom or refit", () => {
  const compiled = compile({ ids: ["wizard-knight-timeline"] });
  const wk = compiled.worlds[0];
  const styleName = Object.keys(wk.styles)[0];

  const baseGeom = layout.prepare(syntheticTieredGeo(false));
  const fullGeom = layout.prepare(syntheticTieredGeo(true));

  // Tier 1 landmarks should keep clean non-overlapping positions without being crowded by Tier 2 beats
  for (const id of ["e1", "e2", "e3", "e4"]) {
    const a = baseGeom.eventById.get(id);
    const b = fullGeom.eventById.get(id);
    assert.ok(b._labelBox, `${id} has labelBox`);
    assert.equal(b._effMinZoom, 1);
    assert.ok(Math.abs(a._ly - b._ly) <= 20, `${id} Tier 1 label stays anchored near baseline (${a._ly} vs ${b._ly})`);
  }

  // Tier 2 detail events have non-overlapping boxes against Tier 1 and each other
  const boxes = fullGeom.events.map(e => ({ id: e.id, box: e._labelBox }));
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i].box, b = boxes[j].box;
      const ox = Math.min(a[2], b[2]) - Math.max(a[0], b[0]);
      const oy = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
      assert.ok(Math.min(ox, oy) < 2, `no label overlap between ${boxes[i].id} and ${boxes[j].id}`);
    }
  }

  const world = { ...wk, assets: wk.assets || compiled.assets || { font: "" }, name: "Test", title: "Test", geography: syntheticTieredGeo(true), books: [] };
  const plateObj = map.plate(world, styleName);
  // At zoom 1, SVG omits Tier 2 text but draws quiet clickable pips (r="2.4")
  const svg1 = plateObj.terrainAt(map.world, 1) + plateObj.labelsAt(map.world, 1);
  assert.ok(svg1.includes("Opening") && svg1.includes("Departure"), "Tier 1 label rendered at zoom 1");
  assert.ok(!svg1.includes("Bridge Toll") && !svg1.includes("Scout Report"), "Tier 2 labels hidden at zoom 1");
  assert.ok(svg1.includes('r="2.4"'), "Tier 2 quiet pip drawn at zoom 1");

  // At zoom 1.6, SVG renders Tier 2 full labels
  const svg2 = plateObj.terrainAt(map.world, 1.6) + plateObj.labelsAt(map.world, 1.6);
  assert.ok(svg2.includes("Bridge Toll") || (svg2.includes("Bridge") && svg2.includes("Toll")), "Tier 2 label revealed at zoom 1.6");
  assert.ok(svg2.includes("Scout Report") || (svg2.includes("Scout") && svg2.includes("Report")), "Tier 2 Scout Report revealed at zoom 1.6");

  // Refitting to a single book promotes its Tier 2 beats to _effMinZoom = 1 automatically
  const refitGeom = layout.prepare(syntheticTieredGeo(true), { books: ["Book I"], fitAxes: true });
  assert.ok(refitGeom.dynamicMeta.isRefitted, "book-filtered view refits axes");
  const d1Refit = refitGeom.eventById.get("d1");
  assert.ok(d1Refit, "Book I detail event present in refit");
  assert.equal(d1Refit._effMinZoom, 1, "refitted single-book detail beat promoted to zoom 1");
});
