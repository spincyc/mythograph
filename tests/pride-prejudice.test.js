const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { estimated } = require("../atlas/journeys");

const work = require("../data/works/britain.json").find(w => w.id === "pride-and-prejudice");
const { worlds: [sheet] } = compile({ ids: [work.sheet] });

test("Elizabeth’s joke about the grounds leaves out Darcy’s welcome to her uncle", () => {
  assert.match(work.question, /Darcy’s grounds/);
  const tour = sheet.books[0].routes.find(r => r.name === "Elizabeth and the Gardiners");
  const visit = tour.visits.find(v => v.id === "tour/trout");
  assert.equal(visit.locator, "Ch. 43");
  assert.match(visit.note, /Mr Gardiner.*Darcy.*offers him tackle.*where to fish/);
  assert.ok(estimated(sheet, visit.place));
  assert.ok(!estimated(sheet, "Bakewell"));
});

test("the centre map keeps its ruler and discloses estimated positions", () => {
  assert.equal(sheet.geography.scale.width, 245);
  assert.match(sheet.geography.scale.label, /50 miles.*centre map.*estimated/i);
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(review(sheet).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
