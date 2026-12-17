const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const diagram = require("../atlas/render/diagram");

const { worlds } = compile({ ids: ["malazan", "malazan-chain-flow"] });

test("Duiker gets the refugees inside Aren before the Seventh falls outside", () => {
  const map = worlds.find(w => w.id === "malazan");
  const routes = map.books.find(b => b.title === "Deadhouse Gates").routes;
  const stops = name => routes.find(r => r.name === name).stops;
  assert.deepEqual(stops("Duiker").slice(-3), ["Aren Way", "Aren", "Aren Way"]);
  assert.equal(stops("Coltaine").at(-1), "Aren Way");

  const flow = worlds.find(w => w.id === "malazan-chain-flow");
  const { hits } = diagram.buildScene(flow.styles.parchment, flow.geography, null, flow);
  const entry = hits.find(h => h.id === "stage_tathimon");
  const barrow = hits.find(h => h.id === "stage_aren-barrow");
  assert.match(entry.subtitle, /Ch\. 20.*troops 1,100/);
  assert.match(entry.note, /Duiker.*refugees into Aren/);
  assert.match(barrow.subtitle, /Ch\. 21.*troops 0/);
  assert.ok(entry.meta.step < barrow.meta.step);
});

test("the world map and the Chain of Dogs clear the visual review", () => {
  const severe = new Set(["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"]);
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.has(f.kind)), []);
});
