const test = require("node:test");
const assert = require("node:assert/strict");
const { plate } = require("../atlas/cartography");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");

const ids = ["wizard-knight-cosmology", "wizard-knight-mythgarthr", "wizard-knight-timeline", "wizard-knight-worlds"];
const { worlds } = compile({ ids });
function geometry(id) {
  const world = worlds.find(w => w.id === id);
  return plate({ ...world, assets: { font: "", grain: "" } }, "parchment").geom;
}

test("Mythgarthr separates three higher worlds from three lower ones", () => {
  assert.match(require("../data/questions.json")["wizard-knight"], /above Mythgarthr.*beneath/);
  const { hits } = geometry("wizard-knight-cosmology");
  const tiers = hits.filter(h => /^row-t\d+$/.test(h.id)).sort((a, b) => a.y - b.y);
  assert.deepEqual(tiers.map(h => h.title), [
    "Tier 7 ELYSION", "Tier 6 KLEOS", "Tier 5 SKAI", "Tier 4 MYTHGARTHR",
    "Tier 3 AELFRICE", "Tier 2 MUSPEL", "Tier 1 NIFLHEIM",
  ]);
});

test("the Skai cell and timeline compare Able’s years with the embassy’s days", () => {
  const cell = geometry("wizard-knight-cosmology").hitById.get("row-t5_time");
  assert.match(cell.note, /roughly twenty years.*days.*embassy/);
  assert.ok(cell.relatedIds.includes("skai-dilation"));
  const service = geometry("wizard-knight-timeline").eventById.get("wk-skai-battles");
  assert.match(service.properLabel, /Skai.*about 20 years/);
  assert.match(service.worldLabel, /Mythgarthr.*few days/);
  assert.equal(service.certainty, "inferred");
});

test("all four Wizard Knight sheets pass mandatory and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
