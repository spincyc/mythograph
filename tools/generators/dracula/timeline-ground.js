// The way itself, as it changes: a mountain road, a wake with nine lights on it, a railway, a street,
// and at last one dark track over fog and snow. As long as fifty boxes travel on it, it is broad.
// Every sleeper of it is a day, and a long one begins a month.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { f, flat, line, glow, box, many } = require("./castle-stone");
const Y = require("./timeline-way");
const { warm } = require("./timeline-sky");
const { black } = require("./cast-light");
const { group, dice, times } = K;

const MONTHS = { may: 121, june: 152, july: 182, august: 213, september: 244, october: 274, november: 305 };
// The last day on which each of the nine is aboard and alive. The captain’s last word in the log is of
// 4 August, and on the 8th he had been dead "for quite two days" (Ch. 7).
// Petrofsky, another, the second mate, two in one night, the watchman, the steersman, the mate, the captain.
const LOST = [197, 204.9, 210, 211, 211.2, 214.98, 215.8, 216, 217.5];
const pts = (a, b, step) => Y.stretch(a, b, step).map((p) => p.at);
const side = (a, b, d, step) => { const s = Y.stretch(a, b, step); return s.map(({ at, dir }) => [at[0] - dir[1] * d, at[1] + dir[0] * d]); };
const band = (a, b, w, tint, step) => flat([...side(a, b, -w / 2, step), ...side(a, b, w / 2, step).reverse()], tint);
// A tick across the way on each day from a to b.
const ticks = (a, b, w, thick = 1.6, over = 1.7) => times(b - a + 1, (i) => { const day = a + i, big = Object.values(MONTHS).includes(day), k = big ? over : 1, { at, dir } = Y.along((day - Y.FIRST) * Y.DAY), n = [-dir[1], dir[0]], t = (big ? 2 : 1) * thick / 2, h = (w / 2) * k; return [[at[0] + n[0] * h - dir[0] * t, at[1] + n[1] * h - dir[1] * t], [at[0] + n[0] * h + dir[0] * t, at[1] + n[1] * h + dir[1] * t], [at[0] - n[0] * h + dir[0] * t, at[1] - n[1] * h + dir[1] * t], [at[0] - n[0] * h - dir[0] * t, at[1] - n[1] * h - dir[1] * t]]; });

// Down from the castle. It is narrow until the boxes go.
const road = () => group(band(121, 187, 19, "#0f1a27", 14), band(121, 181, 10, "#9babbd", 11), band(181, 187.4, 17, "#c3ced9"), many(ticks(121, 181, 10, 1.3, 1.9), "#3a4a5e"), many(ticks(182, 187, 17, 1.4, 1.5), "#3a4a5e"));
// Where the year begins: a finger-post that points along the way.
const start = () => group(flat(box(1326, 164, 3.6, 54), "#4a392d"), flat([[1326, 164], [1327.8, 160], [1329.6, 164]], "#8a6a4c"), flat([[1260, 179], [1270, 168.6], [1333, 168.6], [1333, 189.4], [1270, 189.4]], "#8a6a4c"), flat([[1263, 179], [1271, 170.4], [1331.4, 170.4], [1331.4, 187.6], [1271, 187.6]], "#2b211d"));
// Over the sea: a dark lane, white at its edges, and nine lights that go out one after the other.
function wake(show) {
  const lane = 27, gap = 2.75, at = (i) => (i - 4) * gap, order = [1, 7, 2, 6, 3, 0, 8, 4, 5];
  const lights = LOST.map((day, i) => { const d = at(order[i]), last = i === LOST.length - 1, a = last ? [...side(187, 216, d, 34), ...side(216.7, day, 0, 8)] : side(187, day, d, 34), end = a.at(-1); return { a, end }; });
  return group(band(187, 220.4, lane, "#0a1422"), P.pen(side(187, 220.4, -lane / 2, 14), 2.2, { tint: "#b9cbdb", press: [0.8, 0.5] }), P.pen(side(187, 220.4, lane / 2, 14), 2.2, { tint: "#b9cbdb", press: [0.8, 0.5] }),
    many(ticks(188, 219, lane, 1, 1), "#22344b"), many(ticks(213, 213, lane, 1.6, 1.4), "#b9cbdb"),
    show("ev-mate-overboard", warm(lights.map(({ a }) => P.pen(a, 1.75, { tint: "#ffc562", press: [1, 1] })), 2), glow([...side(187, 216, -lane / 2, 14), ...side(187, 216, lane / 2, 14).reverse()], "#ffb14a"),
    many(lights.map(({ end: [x, y] }) => P.diamond(x, y, 2.6)), "#ff7a3c")));
}
// Through England: rails from Whitby to London, then paving.
const rails = () => group(band(220.4, 233, 25, "#223145"), many(ticks(221, 233, 23, 4.4, 1), "#8d9db0"), [-7, 7].map((d) => P.pen(side(220.6, 233, d, 14), 2, { tint: "#e3ebf2", press: [1, 1] })));
const street = () => group(band(233, 276.4, 25, "#93a4b7"), band(233, 276.4, 19, "#c3ced9"), many(ticks(233, 276, 19, 1.4, 1.5), "#5a6c81"));
// The one that is left. It is his, so it is black, with a red edge in the last days.
function track() {
  return group(black([band(276.4, 288, 7, "#07080c", 8), band(287.8, 301, 7, "#07080c", 40), band(301, 310, 6, "#07080c", 30)], 60), many(ticks(277, 310, 12, 1.5, 1.8), "#07080c"));
}

module.exports = { MONTHS, LOST, band, side, ticks, start, road, wake, rails, street, track };
