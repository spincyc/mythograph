const assert = require("node:assert/strict");
const { test } = require("node:test");
const { checkRoute, loadReader } = require("./reader-route");
const diagram = require("../atlas/render/diagram");
const [listeners, flight] = require("./companion")("panchatantra","panchatantra","panchatantra-flight");

function marks(view) {
  return new Map(view.geography.spec.filter(m => m.id).map(m => [m.id,m]));
}

test("The heron heading covers two returns to different listeners", () => {
  const m = marks(listeners);
  const reader = loadReader();
  for (const [id,from,to] of [["first-return","crab","advice"],["second-return","chain","rabbit"]]) {
    assert.equal(m.get(id).from,from);
    assert.equal(m.get(id).to,to);
    assert.ok(m.get(from).box[1] > m.get(to).box[1]);
    for (const mark of [m.get(from),m.get(id),m.get(to)]) {
      assert.match(mark.locator,/Book I · pp. 76–81/);
      assert.deepEqual(mark.refs.map(i => listeners.geography.sources[i]),
        [flight.geography.sources[0]]);
    }
    checkRoute(reader,listeners,"#panchatantra?item="+id,id);
  }
  assert.match(m.get("advice").name,/crow/);
  assert.match(m.get("rabbit").name,/Cheek/);
  assert.match(flight.geography.sources[0],/The_Heron_That_Liked_Crab-Meat$/);
});

test("Sprawl objects on shore before the plovers lose the eggs", () => {
  const m = marks(listeners);
  const path = ["comparison","tide","third-story"].map(id => [m.get(id).from,m.get(id).to]);
  assert.deepEqual(path,[["fish","objection"],["objection","eggs"],["eggs","sparrow"]]);
  assert.equal(m.get("objection").box[1],m.get("eggs").box[1]);
  assert.ok(m.get("objection").box[1] < m.get("fish").box[1]);
  assert.ok(![...m.values()].some(mark => mark.from === "sparrow"));
});

test("The crab sees the rock from the air and goes back to the old pond", () => {
  const m = marks(flight);
  const paths = [...m.values()].filter(mark => mark.mark === "link");
  assert.deepEqual(paths.map(({from,to,line="solid"}) => [from,to,line]), [
    ["pond","rock","double"], ["pond","passenger","solid"], ["passenger","rock","dotted"],
    ["passenger","strike","solid"], ["strike","pond","solid"],
  ]);
  assert.ok(!paths.some(mark => [mark.from,mark.to].includes("promise")));
  checkRoute(loadReader(),flight,"#panchatantra-flight?item=sight","sight");

  for (const world of [listeners,flight]) {
    const scene = diagram.prepare(world.geography,{});
    diagram.buildScene({},world.geography,scene,world,{dynamicView:{}});
    for (const [id,mark] of marks(world)) {
      assert.ok(mark.locator && mark.refs.length && scene.hitById.has(id),id);
    }
  }
});
