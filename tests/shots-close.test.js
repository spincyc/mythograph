// tools/shots.py --close draws the plate as it is at a zoom. An enlarged crop of the plate at rest
// cannot show what appears only on the way in, and a judge would think that nothing does.
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const test = require("node:test");
const { library } = require("../tools/data");
const map = require("../atlas/cartography");
const journeys = require("../atlas/journeys");

const root = path.join(__dirname, "..");
const python = code => spawnSync("python3", ["-c", `import sys, json; sys.path.insert(0, "tools"); import shots; ${code}`], { cwd: root, encoding: "utf8" });

test("a closer look stays inside the frame and names a point and a zoom", () => {
  const run = python("print(json.dumps([shots.closer(700, 480, 4), shots.closer(0, 960, 2), shots.look('10,20,6')]))");
  assert.equal(run.status, 0, run.stderr);
  assert.deepEqual(JSON.parse(run.stdout), [[525, 360, 350, 240], [0, 480, 700, 480], [10, 20, 6]]);
  for (const wrong of ["700,480", "700,480,1", "1500,0,2"]) assert.notEqual(python(`shots.look('${wrong}')`).status, 0, wrong);
});

test("what waits for a zoom is on the close view and not on the plate at rest", () => {
  const { worlds: [w], shared } = library({ ids: ["treasure-island"], vectorOnly: true });
  const { text: name, x, y } = w.geography.engraving.find(r => r.text === "Cemetery" && r.minZoom === 2.4);
  const box = [Math.min(Math.max(x - 175, 0), 1050), Math.min(Math.max(y - 120, 0), 720), 350, 240];
  const p = map.plate({ ...w, assets: shared }, "parchment"), text = svg => svg.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const word = name.split(/\s+/).at(-1);
  assert.ok(!text(p.ground + p.labels).includes(word), `${name} is on the plate at rest`);
  assert.ok(text(journeys.sheet({ ...w, assets: shared }, p, box, "close", [], 1400, undefined, { preserveCrop: true })).includes(word), `${name} is missing at zoom 4`);
});

test("a rounded crop cannot hide the people who appear at exactly 4.8×", () => {
  const run = python(`views = [(650, 420, z) for z in (2.8, 4.8)]; options = {"ids": ["treasure-island-timeline"], "spec": None, "styles": ["ink"], "close": [shots.closer(*view) for view in views], "zooms": [v[2] for v in views]}; print(json.dumps(["Cabin · Anchorage · Livesey" in svg for svg in shots.node(shots.DRAW, options)[0]["drawings"][0]["close"]]))`);
  assert.equal(run.status, 0, run.stderr);
  assert.deepEqual(JSON.parse(run.stdout), [false, true]);
});
