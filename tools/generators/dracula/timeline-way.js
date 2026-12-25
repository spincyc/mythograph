// The ring of the year: where each day of it lies on the sheet.
//
// One line runs clockwise from 1 May to 6 November, and along it every day has the same length. A day
// is counted as in sources/dracula/chronology.json: 121 is 1 May and 310 is 6 November.
// The line ends at sunset on that day.
"use strict";

const K = require("../../kit/shapes");

const FIRST = 121, LAST = 310.7;
// Up to the gate, down the rocky way from the castle, over the sea, up through England, and back over fog and snow.
const COURSE = [[1336, 216], [1290, 234], [1248, 256], [1262, 280], [1306, 290], [1314, 312], [1262, 326], [1190, 336], [1140, 354], [1150, 382], [1220, 396], [1310, 408], [1372, 432], [1376, 470], [1310, 496], [1216, 518], [1156, 554], [1196, 594], [1290, 618], [1356, 654], [1362, 714], [1306, 766], [1220, 806], [1130, 840], [1020, 866], [920, 876], [800, 882], [680, 884], [560, 882], [440, 878], [330, 876], [220, 874], [124, 852], [70, 800], [54, 726], [60, 654], [104, 620], [190, 616], [280, 616], [372, 614], [418, 590], [425, 536], [417, 478], [386, 446], [330, 438], [282, 420], [269, 376], [264, 320], [284, 296], [330, 294], [400, 297], [500, 297], [600, 294], [700, 290], [800, 285], [902, 280]];
const LINE = K.smooth(COURSE, 6);
const RUN = LINE.reduce((all, p, i) => [...all, i ? all[i - 1] + K.dist(LINE[i - 1], p) : 0], []);
const LONG = RUN.at(-1), DAY = LONG / (LAST - FIRST);

// The place on the line that is s units from its start, and the way it runs there.
function along(s) {
  const q = Math.max(0, Math.min(LONG, s));
  let i = 1;
  while (i < RUN.length - 1 && RUN[i] < q) i++;
  const [a, b] = [LINE[i - 1], LINE[i]], l = RUN[i] - RUN[i - 1] || 1, t = (q - RUN[i - 1]) / l;
  return { at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], dir: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] };
}
const on = (day) => along((day - FIRST) * DAY).at;
// A point beside the way: d units to the right hand of one who goes along it, or to the left below 0.
const beside = (day, d) => { const { at, dir } = along((day - FIRST) * DAY); return [at[0] - dir[1] * d, at[1] + dir[0] * d]; };
// The line between two days, one point for every few units.
function stretch(from, to, step = 6) {
  const a = (from - FIRST) * DAY, b = (to - FIRST) * DAY, n = Math.max(2, Math.round((b - a) / step));
  return K.times(n + 1, (i) => along(a + ((b - a) * i) / n));
}

module.exports = { FIRST, LAST, COURSE, LINE, DAY, LONG, along, on, beside, stretch };
