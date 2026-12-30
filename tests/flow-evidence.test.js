const test = require("node:test");
const assert = require("node:assert/strict");
const diagram = require("../atlas/render/diagram");
const { AtlasScene } = require("../atlas/render/diagram-00-scene");
const { compile } = require("../tools/data");

const path = require("node:path");
const stories = ["babel", "black-company", "expanse", "rifters", "blood-meridian"];
const { worlds } = compile({ ids: stories.map(name => name + "-flow") });
// malazan-chain-flow is retired (STAGE=off) but preserved on disk to prove measured-zero flow rendering.
worlds.push(compile({ spec: path.join(__dirname, "../data/malazan-chain-flow/map.json"), reliefTier: "none" }).worlds[0]);

function render(name, stage, change) {
  const world = worlds.find(w => w.id === name + "-flow");
  const geo = structuredClone(world.geography);
  if (change) change(geo.spec);
  const step = geo.spec.stages.findIndex(st => st.id === stage);
  if (stage) assert.ok(step >= 0);
  const dynamicView = stage ? { step } : null;
  const geometry = diagram.prepare(geo, dynamicView);
  const scene = diagram.buildScene(world.styles.parchment, geo, geometry, world, { dynamicView });
  const labels = scene.cmds.filter(cmd => cmd.op === "text");
  const words = labels.map(cmd => cmd.text).join("\n");
  return { scene, words, labels, readout: scene.meta.readout, hit: geometry.hitById.get("stage_" + stage) };
}

test("Babel stops Marya at the sisters and keeps projected journeys off the observed path", () => {
  const { readout, hit, words } = render("babel", "missing-trunk");
  // Previously the invented 100 → 10 bearing became “-90% from peak”.
  assert.match(words, /No transfer seen/);
  assert.match(readout.summary, /No transfer seen/);
  assert.match(hit.note, /No thief or trunk route/);
  assert.doesNotMatch([words, hit.subtitle, JSON.stringify(readout)].join("\n"),
    /%|attrition|strength|crew agency|Guide-Book Expectations|Market Loss/i);

  const { scene } = render("babel");
  const { stages, ribbonMidY } = scene.meta.geometry;
  const lastSeen = stages.find(st => st.id === "socks-cart");
  const paths = scene.cmds.filter(c => c.op === "path" && c.layer === "bands" && c.fill === "none");
  const plans = paths.filter(c => c.dash);
  assert.equal(plans.length, 2);
  for (const plan of plans) assert.ok(Number(plan.d.split(" ")[1].split("C")[0]) > ribbonMidY);
  const marya = paths.find(c => !c.dash);
  assert.equal(Number(marya.d.split(" ").at(-2)), lastSeen.x);
  assert.ok(Number(marya.d.split(" ").at(-1)) < ribbonMidY);
  const route = scene.cmds.filter(c => c.op === "line" && c.y1 === ribbonMidY && c.y2 === ribbonMidY && c.layer === "bands");
  assert.equal(route.length, stages.length - 2, "No connection across the Tower break");
  assert.equal(new Set(route.map(c => c.sw)).size, 1);
});

test("Babel's Split badge clears both lines in the observation ledger", () => {
  const { labels, scene } = render("babel");
  const split = labels.find(c => c.text === "Split");
  const box = scene.cmds.find(c => c.op === "rect" && c.layer === "nodes" &&
    c.x < split.x && split.x < c.x + c.w && c.y < split.y && split.y < c.y + c.h);
  assert.ok(box);
  const rows = labels.filter(c => /BAZAAR FRACTURE|Socks cart, roped sisters/.test(c.text));
  assert.equal(rows.length, 2);
  for (const row of rows) {
    assert.ok(row.x + AtlasScene.estWidth(row.text, row.size, row) * 0.57 < box.x, row.text);
  }
});

test("Fort Griffin withholds the Man's fate, and changing companies never yields attrition", () => {
  const { readout, hit, words } = render("blood-meridian", "fort-griffin");
  assert.match(words, /Fate unreported/);
  assert.match(hit.subtitle, /Fate unreported/);
  assert.doesNotMatch(JSON.stringify(readout), /100%|strength|riders|attrition|from peak/i);
  const joined = render("blood-meridian", "chihuahua-jail").readout;
  assert.deepEqual(joined.metrics[0], { label: "Riders", value: "24", delta: "" });
  assert.doesNotMatch(joined.summary, /%/);
});

test("A measured zero survives alongside a detached refugee column, without extrapolation", () => {
  const { readout, words, hit } = render("malazan-chain", "aren-barrow");
  assert.match(words, /Seventh Army troops 0/);
  assert.match(hit.subtitle, /Seventh Army troops 0/);
  assert.deepEqual(readout.metrics.slice(0, 2), [
    { label: "Seventh Army troops", value: "0", delta: "-1,100" },
    { label: "Refugees", value: "30k" },
  ]);
  const later = render("malazan-chain", "aren-way");
  assert.ok(!later.readout.metrics.some(m => m.label === "Refugees"));
  const absent = render("malazan-chain", "aren-barrow", s => { s.stages.at(-2).strength = null; });
  assert.ok(!absent.readout.metrics.some(m => m.label === "Seventh Army troops"));
  assert.doesNotMatch(absent.hit.subtitle, /troops/);
});

test("Records, traffic and containment use documentary cues in place of schematic percentages", () => {
  for (const [story, id, cue] of [
    ["black-company", "dejagore-siege", "Two lost volumes"],
    ["expanse", "archived-log", ">4h old"],
    ["rifters", "oregon-beachhead", "94 MB breeder"],
  ]) {
    const { words, readout } = render(story, id);
    assert.ok(words.includes(cue) && readout.summary.includes(cue), story);
    assert.doesNotMatch(words + JSON.stringify(readout), /%|from peak|0[-–]100/i);
    assert.deepEqual(readout.metrics, []);
  }
});

test("Uncited numbers and unitless scales cannot reinstate a quantitative ribbon", () => {
  for (const key of ["source", "unit"]) {
    const { scene, readout, hit } = render("blood-meridian", "bexar", s => { delete s.ribbon[key]; });
    assert.ok(!scene.cmds.some(c => c.fill?.includes("flow_seg_")));
    assert.doesNotMatch(hit.subtitle + JSON.stringify(readout), /Strength|Riders|from peak/);
    assert.equal(scene.meta.geometry.stages[2].strength, undefined);
  }
});
