const { test } = require("node:test");
const assert = require("node:assert/strict");
const { renderThumbSVG, plateLimit, plateBudget } = require("../tools/build");
const { compile } = require("../engine/spec");

test("the library keeps measured map line work within the same budget as a section", () => {
  const [w] = compile({ ids: ["treasure-island"] }).worlds;
  const measured = { ...w, geography: { ...w.geography, standard: 4, structures: [], lines: [],
    engraving: [{ d: "M25 28L158 212", stroke: "ink", sw: 0.23 }] }, places: { ...w.places, engraved: [] } };
  assert.match(renderThumbSVG(measured), /M25 28L158 212/);
  assert.equal(plateLimit(measured), plateBudget.elevation * 1024);
  assert.ok(plateLimit({ geography: { standard: 3, chart: "land" } }) < plateLimit(measured));
});
