// On a phone a long leg of a tour once shrank the sheet until no name could be read.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const compositor = fs.readFileSync(require.resolve("../atlas/reader/compositor"), "utf8");
function reader(viewW) {
  const mr = { viewW, viewH: 700, world: [0, 0, 1400, 960], $: () => ({}), dom: {}, clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)) };
  vm.runInNewContext(compositor, { _MR: mr, window: { innerWidth: viewW }, requestAnimationFrame: () => 1 });
  return mr;
}

test("a phone shows the end of a long leg at a size that can be read", () => {
  const { readableBox } = reader(390), leg = [60, 100, 1280, 620];
  for (const stop of [[80, 110], [1330, 700], [700, 400]]) {
    const [x, y, w, h] = readableBox(leg, stop);
    assert.ok(390 / w >= 0.7 && w < leg[2], "names of 14 units are 10 pixels high");
    assert.ok(stop[0] > x + w * 0.1 && stop[0] < x + w * 0.9 && stop[1] > y + h * 0.1 && stop[1] < y + h * 0.9, "the stop is well inside the view");
  }
});

test("a short leg, and every leg on a desk, is framed as before", () => {
  const short = [300, 300, 320, 200], long = [60, 100, 1280, 620];
  assert.equal(reader(390).readableBox(short, [310, 310]), short);
  assert.equal(reader(1360).readableBox(long, [80, 110]), long);
});

test("a painted sheet opens on its name, and stays inside the frame", () => {
  const open = (at) => {
    const mr = reader(390);
    Object.assign(mr, { $: () => ({ offsetHeight: 48 }), updateViewMetrics() {}, data: { geography: { standard: 3 }, places: { settlements: {}, titles: { "A Sea": [700, 500, 0, 19, "sea"], "The Name": [...at, 0, 40, "polity"] } } } });
    try { mr.openOnPhone(); } catch { /* the stub has no canvas to fit */ }
    return mr.openFrame;
  };
  for (const at of [[300, 128], [1192, 74], [190, 880]]) {
    const [x, y, w, h] = open(at);
    assert.ok(at[0] > x && at[0] < x + w && at[1] > y && at[1] < y + h, "the name is in view");
    assert.ok(x >= 0 && x + w <= 1400 && y >= 0 && y + h <= 960);
  }
});

test("a stop on a painted sheet is shown with room round it, and on an older sheet as before", () => {
  const dot = [605, 236, 190, 128], at = [700, 300];
  const paint = (viewW, standard) => { const mr = reader(viewW); mr.data = { geography: { standard } }; return mr.roomyBox(dot, at); };
  assert.equal(paint(390, 2), dot);
  for (const viewW of [390, 1360]) {
    const [x, y, w, h] = paint(viewW, 3);
    assert.ok(w > dot[2] * 1.5 && h > dot[3] * 1.5);
    assert.ok(at[0] > x && at[0] < x + w && at[1] > y && at[1] < y + h);
  }
});

test("a frame at the edge of the sheet does not show the table beside it", () => {
  const mr = reader(1360), el = { hidden: true, style: {}, classList: { contains: () => true } };
  Object.assign(mr, { $: () => el, dom: { drawer: el, main: el }, viewH: 848, scale: 1 });
  const frame = (box) => { try { mr.fit(box, false); } catch { /* the stub has no canvas to paint */ } return mr; };
  for (const box of [[980, 100, 420, 700], [0, 100, 420, 700], [500, 0, 420, 700]]) {
    const { x, y, scale } = frame(box), [left, right] = [x, x + 1400 * scale];
    assert.ok(left <= 24 + 1e-6 && right >= 1336 - 1e-6, "the sheet fills the width");
    assert.ok(x + box[0] * scale >= 24 - 1e-6 && x + (box[0] + box[2]) * scale <= 1336 + 1e-6, "the frame is in view");
    assert.ok(y + box[1] * scale >= 24 - 1e-6);
  }
  const { x, scale } = frame([0, 0, 1400, 960]);
  assert.ok(Math.abs(x + 700 * scale - 680) < 1, "a whole sheet stands in the middle");
});

test("the west coast and eastern names of an engraved island both open on the phone", () => {
  const mr = reader(390);
  const engraving = [
    { place: "point", x: 425, text: "Western Point", size: 16, anchor: "end" },
    { place: "cove", x: 915, text: "East Cove", size: 16, anchor: "start" },
    { place: "rock", x: 28, text: "Rock", size: 7, minZoom: 2.4 },
    { x: 1220, text: "Scale", size: 16 },
  ];
  Object.assign(mr, { updateViewMetrics() {}, data: {
    geography: { standard: 4, chart: "land", engraving },
    places: { settlements: { "Western Point": [525, 440], "East Cove": [850, 548] } },
  } });
  try { mr.openOnPhone(); } catch { /* the stub has no canvas to fit */ }
  const [x, , width] = mr.openFrame;
  assert.ok(x <= 305 && x + width >= 1000);
  assert.ok(x > 240 && x + width < 1100, "exclude sidelights and close marks");
});

test("the phone frames a battle on the plan at one end of a long section", () => {
  const mr = reader(390);
  const overlays = [
    { markers: [{ at: [155, 541] }], lines: [{ points: [[223, 520], [333, 520]] }] },
    { polygons: [{ points: [[516, 520], [343, 551], [343, 494]] }] },
  ];
  Object.assign(mr, { updateViewMetrics() {}, data: {
    geography: { standard: 4, chart: "elevation", engraving: [], overlays },
    places: { settlements: { Door: [386, 385], Shore: [1100, 535] } },
  } });
  try { mr.openOnPhone(); } catch { /* the stub has no canvas to fit */ }
  const [x, , width] = mr.openFrame;
  assert.ok(x < 80 && x + width > 595 && width < 700);
});
