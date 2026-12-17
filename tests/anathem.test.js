const assert = require("node:assert/strict");
const { test } = require("node:test");
const { lintCanon } = require("../tools/lint-canon");
const [walk, time, accounts] = require("./companion")("anathem", "anathem", "anathem-timeline", "anathem-witness");
const scene = id => time.geography.events.find(e => e.id === id);
const mark = id => accounts.geography.spec.find(m => m.id === id);
const route = walk.books[0].routes[0];

test("Flec gets through the wall, and Erasmas sees the Clock without walking to it", () => {
  assert.deepEqual(route.stops, ["New Library", "Scriptorium", "Old Library", "Cloister gallery", "Cloister garden"]);
  assert.equal(walk.geography.lines.filter(l => l.kind === "cable").length, 2);
  assert.equal(route.visits[0].id, "walk/flec");
  assert.match(route.visits[0].note, /repair.*Communications.*off/);
  assert.equal(route.visits[0].links[0].hash, "#anathem-timeline?event=chime");
  assert.ok(scene("chime").order < scene("arch").order);
  assert.ok(scene("arch").order < scene("floor").order);
  assert.ok(scene("floor").order < scene("dial").order);
  assert.equal(scene("dial").name, "Ten minutes left");
});

test("Orolo recalls two arrivals backwards and the Eye supplies a different observation", () => {
  assert.ok(scene("older").t < scene("younger").t);
  assert.ok(scene("older").order > scene("younger").order);
  assert.match(scene("insert").note, /telescope empty.*own tablet.*Clesthyra’s Eye/);
  const stages = ["insert", "exclude", "sighting", "detour", "image"].map(id => scene(id).order);
  assert.deepEqual(stages, stages.slice().sort((a,b) => a-b));
  assert.match(scene("image").note, /earlier recording uncertain/);
  assert.equal(scene("sighting").certainty, "inferred");
});

test("Orolo’s path stops at Orithena and only the hospital report points back to launch", () => {
  assert.equal(mark("teacher-end").arrow, "none");
  assert.equal(mark("visitor-end").arrow, "end");
  assert.equal(mark("student-end").line, "dotted");
  const alternatives = ["command", "parley", "hospital"];
  const links = accounts.geography.spec.filter(m => m.mark === "link");
  assert.deepEqual(links.filter(l => l.from === "launch").map(l => l.to), alternatives);
  assert.deepEqual(links.filter(l => l.to === "death").map(l => l.from), ["hospital"]);
  assert.equal(route.visits.at(-1).links.at(-1).hash, "#anathem-witness?item=hospital");
  assert.match(mark("hospital").note, /aboard ship.*died during launch/);
  assert.equal(scene("awake").t, scene("command").t);
  assert.equal(scene("awake").t, scene("parley").t);
  assert.ok(scene("death").order > scene("awake").order);
  assert.equal(scene("death").t, scene("prepare").t);
  assert.equal(scene("death").certainty, "disputed");
  for (const id of ["command", "parley"]) {
    assert.match(time.geography.sources[scene(id).refs[0]], /575050\.pdf#page=1048$/);
    assert.match(accounts.geography.sources[mark(id).refs[0]], /575050\.pdf#page=1048$/);
  }
  assert.match(mark("hospital").locator, /disputed/);
  assert.deepEqual(time.geography.links.map(l => [l.from,l.to,l.kind]), [["awake","prepare","retrograde"]]);
});

test("Every account, scene and jump in Anathem has a local source", () => {
  const worlds = [walk,time,accounts];
  assert.deepEqual(lintCanon({worlds, chapters:{}, comparisons:{atlases:[]}, tours:{tours:[]}}), []);
  for (const { geography: g } of [time,accounts]) {
    const items = g.spec ? g.spec.filter(m => m.mark === "link" || m.note) : [...g.events,...g.links];
    for (const item of items) {
      assert.deepEqual(item.books, ["Anathem"]);
      assert.ok(item.locator && item.refs.length && item.refs.every(i => g.sources[i]));
    }
  }
});
