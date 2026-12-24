const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("../tools/kit/map");

test("a globe shows the near side and keeps the far side on its rim", () => {
  const p = M.globe([200, 300], 100, { lon: -55, lat: -5 }), far = (q) => Math.hypot(q[0] - 200, q[1] - 300);
  assert.deepEqual(p.at(-55, -5), [200, 300]);
  assert.ok(p.at(-55, 40)[1] < 300 && p.at(-20, -5)[0] > 200, "north is up and east is right");
  assert.ok(p.seen(-70.9, -53.5) && !p.seen(125, 5));
  for (const place of [[125, 5], [100, 60], [35, 0]]) assert.ok(far(p.at(...place)) <= 100.2);
  assert.ok(Math.abs(far(p.at(125, 30)) - 100) < 0.2, "a point behind the globe stands on the rim");
});

test("outlines and lines behind a globe are not drawn", () => {
  const p = M.globe([0, 0], 100, { lon: 0, lat: 0 }), square = (lon) => [[lon - 5, -5], [lon + 5, -5], [lon + 5, 5], [lon - 5, 5]];
  assert.equal(M.shores(p, [square(0), square(180)]).length, 1);
  assert.deepEqual(M.streams(p, [[[170, 0], [175, 0]]]), []);
  assert.equal(M.streams(p, [[[-20, 0], [0, 0], [20, 0], [120, 0], [150, 0]]])[0].length, 3);
});
