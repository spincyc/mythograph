const test = require("node:test");
const assert = require("node:assert/strict");
const diagram = require("../atlas/render/diagram");
const { compile } = require("../tools/data");
const { typeWidth } = require("../tools/type");
const { review } = require("../tools/review");

const ids = ["dying-earth-ledger", "green-bone-ledger", "iliad-ledger", "moby-dick-ledger"];
const { worlds } = compile({ ids });

function render(world, dynamicView = null) {
  const geo = world.geography;
  const geometry = diagram.prepare(geo, dynamicView);
  return diagram.buildScene(world.styles.parchment, geo, geometry, world, { dynamicView });
}

const labelsIn = (scene, box) => scene.cmds.filter(c => c.op === "text" &&
  c.x >= box.x && c.x <= box.x + box.w && c.y > box.y && c.y <= box.y + box.h);

test("ledger columns fit complete asset labels and keep the corresponding selection", () => {
  for (const world of worlds) {
    const scene = render(world);
    const problems = review(world).filter(f => /^(Type |Small type|Cards over|Line through)/.test(f.kind));
    assert.deepEqual(problems, [], world.id);
    let right = 0;
    for (const [step, entry] of world.geography.spec.entries.entries()) {
      const column = scene.hits.find(h => h.id === entry.id);
      assert.ok(column.x > right, entry.id);
      right = column.x + column.w;
      const labels = labelsIn(scene, column);
      const words = labels.map(c => c.text).join(" ");
      assert.ok(words.includes(entry.asset), words);
      if (entry.amount != null) assert.ok(words.includes(`${entry.amount} ${entry.unit}`), words);
      for (const label of labels) {
        const halfWidth = typeWidth(label.text, label.size, label.italic, label.ls) / 2;
        assert.ok(label.x - halfWidth > column.x && label.x + halfWidth < right, label.text);
      }
      assert.deepEqual(column.meta.clickPatch, { step });
      assert.equal(column.locator, entry.locator);
    }
  }
});

test("every selected step brings its passage and full condition into the register", () => {
  for (const world of worlds) {
    for (const [step, entry] of world.geography.spec.entries.entries()) {
      const scene = render(world, { step });
      const row = scene.hits.find(h => h.id === "row_" + entry.id);
      assert.ok(row, entry.id);
      const labels = labelsIn(scene, row);
      const words = labels.map(c => c.text).join(" ");
      assert.ok(words.includes(entry.locator), entry.id);
      assert.ok(words.includes(entry.condition), entry.id);
      const pip = scene.cmds.find(c => c.op === "circle" && c.cx > row.x + row.w - 20 &&
        c.cx < row.x + row.w && c.cy > row.y && c.cy < row.y + row.h);
      assert.ok(pip, entry.id);
      for (const label of labels) {
        assert.ok(label.x + typeWidth(label.text, label.size, label.italic, label.ls) < pip.cx - pip.r, label.text);
      }
      assert.ok(!scene.cmds.some(c => c.op === "text" && (c.text.endsWith("…") || c.size < 7)), entry.id);
    }
  }
});

test("the right column distinguishes the Iliad’s rejected offer from the two gold payments", () => {
  const iliad = worlds.find(w => w.id === "iliad-ledger");
  const scene = render(iliad);
  const summary = scene.cmds.filter(c => c.op === "text" && c.x > scene.meta.geometry.spineRight);
  const offer = iliad.geography.spec.entries.find(e => e.id === "e4-embassy-offer");
  assert.ok(summary.some(c => c.text.includes(offer.condition)));
  assert.ok(summary.some(c => c.text === "20 talents"));
  assert.ok(summary.some(c => c.text === iliad.geography.spec.entries.at(-1).asset));
});

test("a forfeiture without a recipient is a loss on one account", () => {
  const greenBone = render(worlds.find(w => w.id === "green-bone-ledger"));
  const loss = greenBone.hits.find(h => h.id === "ayt-stripped");
  assert.ok(loss.badges.includes("Loss"));
  assert.doesNotMatch(loss.subtitle, /→/);
  assert.ok(!greenBone.cmds.some(c => c.op === "text" && c.text.includes("The Mountain Clan → The Mountain Clan")));
});
