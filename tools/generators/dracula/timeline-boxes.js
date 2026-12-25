// The fifty boxes. Wherever they stand on the ring they have one size, so that they can be counted
// and compared. Beside one of them a grown man is 21 units high.
//
// "great wooden boxes", "with handles of thick rope" (Ch. 4). On 3 October a piece of the Wafer goes
// into each of forty-nine, and they turn pale. The box that gets away is black.
"use strict";

const K = require("../../kit/shapes");
const { flat, many, box } = require("./castle-stone");
const { black } = require("./cast-light");
const { group, times } = K;

const W = 26, H = 10.4;
const LOOK = {
  full: { side: "#8d7452", top: "#c3a77c", plank: "#5a4731", rope: "#e0cda6" },
  pale: { side: "#c9d2da", top: "#ffffff", plank: "#8c9cae", rope: "#6f8094" },
  black: { side: "#07080c", top: "#c8202c", plank: "#2b1216", rope: "#c8202c" },
};
// spots are the lower left corners of the boxes.
function boxes(spots, look = "full", { w = W, h = H, plain = false } = {}) {
  const t = LOOK[look], k = w / W;
  const body = many(spots.map(([x, y]) => box(x + 0.4, y - h + 0.3, w - 0.8, h - 0.5)), t.side);
  return group(
    look === "black" ? black(body, 60) : body, many(spots.map(([x, y]) => box(x + 0.4, y - h + 0.3, w - 0.8, 1.9 * k)), t.top),
    many(spots.map(([x, y]) => box(x + 0.4, y - h * 0.44, w - 0.8, 0.7 * k)), t.plank),
    !plain && many(spots.flatMap(([x, y]) => [0.2, 0.8].map((q) => { const c = x + w * q; return [[c - 2.6 * k, y - h * 0.7], [c - 1.6 * k, y - h * 0.2], [c + 1.6 * k, y - h * 0.2], [c + 2.6 * k, y - h * 0.7], [c + 0.8 * k, y - h * 0.34], [c - 0.8 * k, y - h * 0.34]]; })), t.rope));
}
// Rows from the ground up, each with its number of boxes: a heap with its foot at x, y.
const heap = (x, y, rows, { w = W, h = H, gap = 0.6, lean = 0 } = {}) => rows.flatMap((n, r) => times(n, (i) => [x + i * (w + gap) + ((rows[0] - n) * (w + gap)) / 2 + (r % 2) * lean, y - r * h]));

module.exports = { W, H, boxes, heap };
