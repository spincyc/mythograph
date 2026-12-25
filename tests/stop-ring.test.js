const assert = require("node:assert/strict");
const test = require("node:test");
const labels = require("../atlas/render/labels");
const { geometry } = require("../engine/geography");
const styles = require("../engine/styles").loadStyles();

// The stop where a reader is has a ring round it. The names of the stops beside it give way to it, but a name
// that gives way stays in the part of the sheet that is seen, and does not go to the marker of another place.
const ring = { name: "Hall", r: 14 };
const spots = (own, more = {}) => ({ settlements: { Hall: { at: [700, 500], offset: [9, 4] }, ...own }, ...more });
const lay = (places, ringed, chart = "elevation") => {
  const map = geometry({ standard: 3, geography: { chart }, places }, "ring");
  return Object.fromEntries(labels.layout(styles[chart].parchment, map.places, undefined, 1, { ring: ringed }).settlements.map((s) => [s.name, s]));
};
const words = (s) => { const { ox, oy, anchor, fontSize } = s.label, w = labels.typeWidth(s.name, fontSize), x = s.x + ox - (anchor === "end" ? w : anchor === "middle" ? w / 2 : 0); return [x, s.y + oy - fontSize * 0.7, x + w, s.y + oy + fontSize * 0.2]; };
const gap = ([a, b, c, d], [x, y]) => Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - y, 0, y - d));

test("a name whose letters end before the ring stays where it is", () => {
  const wide = labels.typeWidth("Closed window", 12.2), places = spots({ "Closed window": { at: [700 - 14 - 2 - wide - 11, 500], offset: [11, 4] } });
  assert.deepEqual([lay(places, ring), lay(places)].map((l) => [l["Closed window"].label.ox, l["Closed window"].label.oy]), [[11, 4], [11, 4]]);
});

test("a name under the ring gives way, stays in view and keeps to its own marker", () => {
  const places = spots({ "Closed window": { at: [622, 500], offset: [11, 4] }, Porch: { at: [606, 511], offset: [-9, -9] } });
  const frame = [610, 300, 300, 400], bare = lay(places)["Closed window"], moved = lay(places, { ...ring, frame })["Closed window"];
  assert.ok(gap(words(bare), [700, 500]) < ring.r, "without the ring the name would lie under it");
  const box = words(moved);
  assert.ok(gap(box, [700, 500]) >= ring.r - 1, `the name still lies under the ring: ${box}`);
  assert.ok(box[0] >= frame[0] && box[2] <= frame[0] + frame[2], `the name leaves the view: ${box}`);
  assert.ok(gap(box, [622, 500]) < gap(box, [606, 511]), "the name stands beside the marker of another place");
});

test("the words of a key begin where they are put, at every size of type", () => {
  const at = [900, 600], map = geometry({ standard: 3, geography: { chart: "elevation" }, places: { titles: { "to be married": { at, size: 16, kind: "plain", align: "left" }, "born an Earnshaw": { at: [900, 640], size: 16, kind: "plain" } } } }, "key");
  for (const scale of [1, 0.4]) {
    const [left, middle] = labels.layout(styles.elevation.parchment, map.places, undefined, scale).titles;
    assert.equal(left.start, 900);
    assert.ok(Math.abs(left.aabb[0] - 900) < 1 && left.x > 900, `at ${scale} the words begin at ${left.aabb[0]}`);
    assert.ok(middle.start === undefined && middle.x === 900);
  }
  assert.throws(() => geometry({ standard: 3, geography: { chart: "elevation" }, places: { titles: { a: { at, size: 16, kind: "plain", align: "right" } } } }, "key"), /align/);
});
