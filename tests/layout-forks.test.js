const test = require("node:test");
const assert = require("node:assert/strict");
const diagram = require("../atlas/render/diagram");
const { compile } = require("../engine/spec");
const { review } = require("../tools/review");
const { typeWidth } = require("../tools/type");

const activeIds = new Set(require("../data/collection.json").maps.map(p => p.split("/")[0]));
const forkIds = ["bas-lag-forks", "aegypt-forks", "pirate-freedom-forks"].filter(id => activeIds.has(id));
assert.ok(forkIds.length >= 2, "expected at least two live diagram:forks sheets");
const { worlds } = compile({ ids: forkIds });

test("forks keep branches and return paths clear of cards", () => {
  for (const world of worlds) {
    const problems = review(world).filter(f => /^(Type |Small type|Cards over|Line through|Bare ground)/.test(f.kind));
    assert.deepEqual(problems, [], world.id);
  }
});

function wordsIn(scene, id) {
  const box = scene.hits.find(h => h.id === id);
  assert.ok(box, id);
  const lines = scene.cmds.filter(c => c.op === "text" && c.x >= box.x && c.x <= box.x + box.w &&
    c.y > box.y && c.y <= box.y + box.h);
  for (const line of lines) {
    const width = typeWidth(line.text, line.size, line.italic, line.ls);
    const left = line.x - (line.anchor === "middle" ? width / 2 : line.anchor === "end" ? width : 0);
    assert.ok(left >= box.x && left + width <= box.x + box.w, line.text);
  }
  return lines.map(line => line.text).join(" ");
}

test("the selected reading keeps each condition, state and source inside its own target", () => {
  for (const world of worlds) {
    const geo = world.geography;
    for (const dynamicView of [{}, ...geo.dynamic.presets]) {
      const scene = diagram.buildScene(world.styles.parchment, geo, diagram.prepare(geo, dynamicView), world, { dynamicView });
      for (const state of geo.spec.states) {
        const words = wordsIn(scene, state.id);
        assert.ok(words.includes(state.label), state.id);
        assert.ok(words.includes(state.locator), state.id);
      }
      for (const tr of geo.spec.transitions) {
        assert.ok(wordsIn(scene, tr.id).includes(tr.guard), tr.id);
        const dossier = "dossier:" + tr.id;
        if (scene.hits.some(h => h.id === dossier)) {
          const words = wordsIn(scene, dossier);
          assert.ok(words.includes(tr.witness) && words.includes(tr.locator), tr.id);
        }
      }
    }
  }
});
