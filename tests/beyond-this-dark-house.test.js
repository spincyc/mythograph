const assert = require("node:assert/strict");
const { test } = require("node:test");
const diagram = require("../atlas/render/diagram");
const { loadReader, checkRoute } = require("./reader-route");
const [stanzas, streets] = require("./companion")(
  "beyond-this-dark-house", "beyond-this-dark-house", "beyond-this-dark-house-mathers",
);

function hits(world, focusId) {
  const view = { focusId }, g = world.geography;
  const geometry = diagram.prepare(g, view);
  diagram.buildScene({}, g, geometry, world, { dynamicView: view });
  return geometry.hitById;
}

test("The son drives first on the page. Each wheel opens the comparison from its own stanza.", () => {
  const reader = loadReader();
  const still = hits(stanzas);
  assert.ok(!still.has("recognition") && !still.has("anticipation"));
  assert.match(still.get("son").locator, /stanza 8 · lines 96–98$/);
  assert.match(still.get("father").locator, /stanza 13 · lines 157–159$/);
  for (const [driver, other, arc] of [["father", "son", "recognition"], ["son", "father", "anticipation"]]) {
    checkRoute(reader, stanzas, "#beyond-this-dark-house?item=" + driver, driver);
    assert.equal(reader.dynamicView.focusId, driver);
    const focused = hits(stanzas, driver);
    assert.ok(focused.get(driver).relatedIds.includes(other));
    assert.match(focused.get(arc).locator, /96–98 and 157–159/);
    for (const id of [driver, other]) {
      assert.equal(focused.get(id).x, still.get(id).x);
      assert.match(focused.get(id).note, /hand.*top.*wheel.*elbow/i);
    }
  }
});

test("All fifteen stanzas keep the drive, memory, family story and conjecture apart", () => {
  const dots = stanzas.geography.spec.filter(m => m.mark === "dot");
  const columns = [...new Set(dots.map(m => m.at[0]))].sort((a, b) => a - b);
  assert.equal(columns.length, 15);
  for (const m of dots) assert.match(m.locator, new RegExp("stanza " + (columns.indexOf(m.at[0]) + 1) + " ·"));
  const point = id => dots.find(m => m.id === id).at;
  assert.equal(new Set(["turn", "campus", "date", "riders"].map(id => point(id)[1])).size, 4);
  assert.equal(point("visors")[1], point("riders")[1]);
  assert.match(hits(stanzas).get("visors").note, /summer.*visor.*autumn/);
  assert.deepEqual(hits(stanzas).get("return").relatedIds, ["answer", "weight"]);
});

test("The boys in the driver’s path belong to the remembered race. Grant stays off the autumn drive.", () => {
  const reader = loadReader();
  checkRoute(reader, streets, "#beyond-this-dark-house-mathers?item=driver", "driver");
  const street = hits(streets, reader.dynamicView.focusId);
  assert.match(street.get("driver").note, /imagination/);
  assert.match(street.get("crossing").locator, /28–37 and 71–73/);
  assert.ok(street.get("driver").relatedIds.includes("race"));
  const drive = streets.geography.spec.filter(m => m.mark === "link" && !m.onFocus);
  assert.deepEqual(drive.map(m => [m.from, m.to]), [
    ["waterloo", "mathers-bay"], ["mathers-bay", "second"], ["mathers", "waverley"],
  ]);
  assert.match(street.get("grant").note, /possible version/);
  for (const world of [stanzas, streets]) {
    const shown = hits(world);
    for (const m of world.geography.spec.filter(m => m.id)) {
      assert.ok((m.onFocus ? hits(world, m.onFocus) : shown).has(m.id), m.id);
      assert.deepEqual(m.refs, [0]);
      assert.match(m.locator, /^Night Drive · .*lines [0-9]+–[0-9]+/);
    }
  }
});
