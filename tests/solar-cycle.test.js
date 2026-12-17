const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");
const { plate } = require("../atlas/cartography");
const timeline = require("../atlas/render/timeline-layout");

const ids = ["urth", "solar-whorl", "solar-blue-green", "solar-cycle-genealogy", "solar-cycle-timeline", "solar-cycle-epistemic"];
const { worlds } = compile({ ids });
const urth = worlds.find(w => w.id === "urth");

test("Severian reaches Stone Town as a ruin before he lives there as Apu-Punchau", () => {
  assert.match(require("../data/questions.json")["solar-cycle"], /Severian.*own history/);
  const g = worlds.find(w => w.id === "solar-cycle-timeline").geography;
  const { eventById } = timeline.prepare(g);
  const ritual = eventById.get("sc-stone-town");
  const returnVisit = eventById.get("sc-apu-punchau");
  assert.ok(ritual.readingOrder < returnVisit.readingOrder && ritual.t > returnVisit.t);
  assert.ok(g.links.some(l => l.from === returnVisit.id && l.to === ritual.id && l.kind === "time-loop"));
  const stops = (event, name) => urth.books.find(b => b.title === event.books[0]).routes.find(r => r.name === name).stops;
  assert.equal(stops(ritual, "Severian").at(-1), "Stone Town");
  assert.deepEqual(stops(returnVisit, "Severian as Apu-Punchau"), ["Stone Town"]);
});

test("the Citadel stays visible as smaller landmarks appear on zooming into Nessus", () => {
  const labels = layout => new Set(layout.settlements.filter(s => s.label).map(s => s.name));
  for (const style of Object.keys(urth.styles)) {
    const map = plate({ ...urth, assets: { grain: "", font: "" } }, style);
    const overview = labels(map.labelsLayout());
    const city = labels(map.labelsLayout(urth.places.regions.Nessus, 0.4, { zoomRatio: 2.5 }));
    assert.ok(overview.has("Citadel") && city.has("Citadel"), style);
    for (const name of ["House Azure", "Ultan’s library", "Hall of Justice"]) {
      assert.ok(!overview.has(name) && city.has(name), style + " " + name);
    }
  }
});

test("all Solar Cycle sheets clear the required and severe visual checks", () => {
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
