// The castle from the east at sunset: "every stone of its broken battlements was articulated against
// the light of the setting sun", a thousand feet up on a precipice, with a great gap on every side (Ch. 27).
"use strict";

const K = require("../../kit/shapes");
const { black, TINT } = require("./cast-light");
const { f, flat, line, many, battlements } = require("./castle-stone");
const { mesh, jag, COLD, WARM } = require("./race-ground");
const { group } = K;

const D = TINT.BLACK, HOT = "#ff8a5a";
const wall = (x0, x1, top, foot, o = {}) => flat([[x0, foot], ...battlements(x0, x1, top, { tooth: 8, gap: 5.6, high: 8, ruin: 0.34, ...o }), [x1, foot]], D);
// A wall that has fallen in: its top is a broken line.
const fallen = (points) => flat(points, D);

function castle() {
  return group(
    black(group(
      wall(576, 624, 156, 232, { seed: 4 }), fallen([[624, 232], [624, 168], [630, 160], [636, 164], [644, 150], [652, 152], [660, 140], [672, 142], [672, 232]]),
      // The look-out tower, on corbels.
      flat([[618, 232], [618, 70], [666, 70], [668, 232]], D), wall(612, 672, 48, 74, { seed: 9, tooth: 9, gap: 6.4, high: 11, ruin: 0.3 }), many([[[612, 74], [620, 74], [620, 84]], [[664, 74], [672, 74], [664, 84]]], D),
      // The great hall without a roof, one gable left.
      fallen([[668, 232], [668, 132], [676, 136], [682, 128], [690, 132], [698, 104], [707, 84], [712, 88], [718, 106], [724, 112], [727, 126], [736, 130], [742, 126], [750, 138], [750, 232]]),
      flat([[746, 232], [747, 104], [782, 104], [784, 232]], D), wall(742, 787, 88, 110, { seed: 15, ruin: 0.5, high: 9 }), wall(782, 826, 158, 236, { seed: 21, ruin: 0.42 }),
      fallen([[806, 240], [808, 148], [813, 132], [817, 136], [820, 122], [826, 130], [829, 146], [832, 160], [834, 240]]),
    )),
    // The sky looks through the empty windows.
    many([[[634, 96], [634, 86], [637, 82], [640, 86], [640, 96]], [[646, 96], [646, 86], [649, 82], [652, 86], [652, 96]]], "#8f222c"), many([[[702, 146], [702, 124], [706, 116], [710, 124], [710, 146]], [[688, 164], [688, 150], [691, 145], [694, 150], [694, 164]], [[732, 164], [732, 150], [735, 145], [738, 150], [738, 164]]], "#a3252d"), many([[[762, 136], [762, 126], [765, 122], [768, 126], [768, 136]], [[596, 190], [596, 180], [598.6, 176], [601, 180], [601, 190]]], "#a3252d"),
    // The edge that the sun touches.
    line([[576.6, 230], [576.6, 158]], 1.6, HOT, [1, 0.8]), line([[618.6, 150], [618.6, 84]], 1.6, HOT, [0.8, 1]), line([[612.6, 74], [612.6, 50]], 1.6, HOT, [1, 1]), line([[698.4, 104], [707, 84.6]], 1.5, HOT, [0.6, 1]), line([[747.4, 134], [747.6, 110]], 1.4, HOT, [0.7, 1]), line([[742.6, 108], [742.6, 92]], 1.4, HOT, [1, 1]), line([[813, 133], [808.6, 148]], 1.2, HOT, [1, 0.5]),
  );
}
// The rock. We see its side in the shadow; the left edge of it has the sun.
const LEFT = [[574, 226], [562, 262], [566, 306], [548, 350], [540, 392], [516, 428], [494, 462]], RIB = [[600, 228], [592, 268], [604, 318], [586, 366], [584, 408], [566, 440], [556, 470]], RIGHT = [[836, 236], [830, 274], [842, 316], [838, 356], [850, 394], [848, 428], [872, 466]];
function crag() {
  const mid = [[716, 232], [706, 280], [726, 330], [708, 380], [722, 424], [712, 478]];
  return group(
    mesh(RIB, mid, { cols: 4, rows: 6, seed: 31, ramp: ["#101a28", "#172436", "#203047", "#2d405a", "#40566f", "#5d7690", "#8ba2b8"], light: [-0.45, -0.75, 0.6], bulge: 0.26, lift: -0.02 }),
    mesh(mid, RIGHT, { cols: 4, rows: 6, seed: 36, ramp: ["#0b131e", "#101a28", "#182537", "#223247", "#2f435b", "#46607c", "#6f89a2"], light: [-0.4, -0.75, 0.6], bulge: 0.26, lift: -0.05 }),
    mesh(LEFT, RIB, { cols: 2, rows: 7, seed: 44, ramp: ["#8a4640", "#b75a48", "#de7c58", "#f39c70", "#ffc095"], light: [-0.8, -0.3, 0.5], bulge: 0.1, lift: 0.02 }),
    line(LEFT, 2, "#ffd0a4", [1, 0.6]),
    flat([[573, 228], [838, 232], [832, 252], [812, 246], [796, 268], [772, 250], [750, 258], [728, 282], [712, 252], [676, 248], [656, 268], [634, 246], [604, 256], [588, 244], [574, 246]], "#0a0e16"),
  );
}

module.exports = { castle, crag, LEFT, RIB, RIGHT };
