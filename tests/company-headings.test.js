const test = require("node:test");
const assert = require("node:assert/strict");
const { companyHeadings } = require("../tools/review/company-headings");
const { marks } = require("../tools/review/geometry");
const genealogy = require("../atlas/render/genealogy");
const { compile } = require("../tools/data");
const { plate } = require("../atlas/cartography");
const spec = require.resolve("../data/treasure-island-company/map.json");
const [company] = compile({ spec }).worlds;

function faults(g, drawn) {
  const out = [];
  companyHeadings(g, (what, why) => out.push([what, why]), drawn);
  return out;
}

test("the company’s printed headings hold with the key covered", () => {
  const impression = plate({ ...company, assets: { grain: "", font: "" } }, "ink");
  assert.deepEqual(faults(company.geography, marks(impression.ground + impression.labels)), []);
});

test("an invisible bottom cannot end a column, and a name must stand entirely on one side", () => {
  const band = { id: "faithful", label: "Faithful", top: 40, bottom: 180, left: 50, right: 350 };
  const g = { standard: 4, chart: "genealogy", bands: [band], nodes: [
    { id: "a", name: "Jim", faction: "faithful", at: [180, 125] },
    { id: "b", name: "Dick", faction: "mutiny", at: [170, 220] },
  ] };
  assert.deepEqual(faults(g), [["Wrong party heading", "“Dick” under “Faithful”"]]);
  band.bounded = true;
  assert.deepEqual(faults(g), []);
  assert.ok(faults(g, []).some(([what]) => what === "Missing bracket"));
  g.nodes[0].at[0] = 350;
  assert.equal(faults(g)[0][0], "Name across a bracket");
  delete g.nodes[0].faction;
  assert.equal(faults(g)[0][0], "Wrong party heading");
  g.nodes[0].at[0] = 410;
  assert.deepEqual(faults(g), []);
});

test("all six mutineers have a local heading and share the Walrus panel", () => {
  const g = company.geography;
  const mutiny = g.bands.find(b => b.id === "grp-mutineers");
  assert.ok(mutiny.bounded);
  assert.equal(mutiny.faction, "grp-buccaneers");
  const { panels } = genealogy.describeControls(g);
  assert.deepEqual(panels.map(p => p.count), [11, 9, 19]);
  const local = genealogy.prepare(g, { mode: "panel", panelId: mutiny.id });
  for (const id of ["mutineers", "job-anderson", "george-merry", "dick-johnson", "six-forecastle-mutineers", "mutineer-shot-on-deck"]) {
    const n = local.nodeById.get(id);
    assert.equal(n.faction, mutiny.faction, id);
    assert.equal(n._opacity ?? 1, 1, id);
    const [x, y] = n.at;
    assert.ok(x > mutiny.left && x < mutiny.right && y > mutiny.top && y < mutiny.bottom, id);
  }
});

test("museum review stops a wrong heading, including a name added at depth", () => {
  const { museum } = require("../tools/review/museum");
  const g = structuredClone(company.geography);
  const node = g.nodes.find(n => n.id === "job-anderson");
  node.faction = "grp-loyalists";
  node.minZoom = 6;
  const out = [];
  museum({ g, world: {}, add: (level, issue, name) => out.push([level, issue, name]) });
  assert.deepEqual(out, [["must", "Wrong party heading", "“Job Anderson” under “Silver’s men”"]]);
});
