const test = require("node:test");
const assert = require("node:assert/strict");
const { museum } = require("../tools/review/museum");

function faults(g) {
  const out = [];
  museum({ g, world: {}, spot: (x, y) => [x, y].join(), add: (_, key) => out.push(key) });
  return out;
}

test("use the size where the lettering appears and demand a measured section", () => {
  const g = { standard: 4, chart: "elevation", engraving: [{ text: "10", size: 4, minZoom: 2.4 }] };
  assert.deepEqual(faults(g), ["Line weights", "Small type at depth", "No graduated scale", "Unregistered cut", "Indistinct section", "Unmeasured section"]);
  g.engraving[0].minZoom = 6;
  assert.ok(!faults(g).includes("Small type at depth"));
  assert.deepEqual(faults({ ...g, standard: 3 }), []);
});

test("a repeated flight or beam is legitimate, a field of stamped hills is not", () => {
  const engraving = Array.from({ length: 6 }, (_, i) => ({ role: "joint", d: "M" + 40 * i + " 0l8 9 2 21 8 4 -18 0Z" }));
  const g = { standard: 4, chart: "land", engraving };
  assert.ok(!faults(g).includes("One stamp repeated"));
  engraving.forEach((r) => { r.role = "relief"; });
  assert.ok(faults(g).includes("One stamp repeated"));
  assert.ok(faults({ ...g, clouds: [{}] }).includes("Scenery over the drawing"));
});

test("the two ends of a single leader must tie the mark to the name", () => {
  const { ledBy } = require("../tools/review/strict");
  const at = [110, 40], box = [10, 20, 45, 35];
  const path = [[52, 27], [70, 27], [107, 40]];
  assert.ok(ledBy([path], at, box));
  assert.ok(ledBy([path.toReversed()], at, box));
  assert.ok(!ledBy([path.slice(0, 2), path.slice(1)], at, box));
  assert.ok(!ledBy([path], [45, 40], box));
});

test("a timeline must add legible marks at each promised depth in each projection", () => {
  const g = { ...require("../data/treasure-island-timeline/geography.json"), standard: 4 };
  const sheet = structuredClone(require("../sources/treasure-island/sheets/treasure-island-timeline.json"));
  const inspect = () => {
    const out = [];
    museum({ g, world: { sheet }, spot: (x, y) => [x, y].join(), add: (_, key) => out.push(key) });
    return out;
  };
  sheet.plate.depth.push({ from: 9, shows: "Detail absent from the plate" });
  assert.ok(inspect().includes("Empty depth"));
  sheet.plate.depth.pop();
  assert.deepEqual(inspect(), []);
});
