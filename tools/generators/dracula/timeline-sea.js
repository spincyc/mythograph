// The ships of the ring: the Demeter below, with fifty boxes and nine men, and the Czarina Catherine
// above, in fog, with one box.
//
// The Demeter is a schooner from Varna, "almost entirely in ballast of silver sand, with only a small
// amount of cargo" (Ch. 7). Her side is left open, so that the boxes can be counted. She has two masts
// and all sails set, and she goes west, so her bow is on the left.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { f, flat, line, glow, box, many } = require("./castle-stone");
const { boxes, heap, W: BW, H: BH } = require("./timeline-boxes");
const Y = require("./timeline-way");
const { group, dice, times, place } = K;

const SPAR = "#0c121b", ROPE = "#141c28", RAIL = "#9fb1c4";
const mast = (a, b, w0, w1, t = SPAR) => flat([[a[0] - w0, a[1]], [a[0] + w0, a[1]], [b[0] + w1, b[1]], [b[0] - w1, b[1]]], t);

// Local units are those of the sheet; the water line is at 0 and the middle of the hull at 0.
const DECK = (x) => -58 + ((x / 190) ** 2) * (x < 0 ? 17 : 9);
const deck = (x) => -(58 + ((x / 190) ** 2) * (x < 0 ? 18 : 10));
function hull() {
  const xs = times(21, (i) => -196 + i * 19), sheer = xs.map((x) => [x, deck(x) - 7]), HOLD = [[-150, -51], [146, -50], [146, 20], [-118, 20], [-140, 6]];
  const count = heap(-128, 19, [10, 10, 10, 10, 10], { gap: 0.8 });
  return group(
    f([...sheer, [192, -40], [180, -2], [160, 24], [120, 30], [-108, 30], [-142, 18], [-168, -12], [-190, -50]], "#0c121b"),
    // Her open side: ribs, the sand of the ballast, and the boxes on it.
    f(HOLD, "#241b17", false), many(times(13, (i) => box(-140 + i * 24, -50, 3.4, 66)), "#3b2c22"),
    flat([[-150, -54], [150, -53], [150, -49], [-150, -50]], "#5d4a38"), flat([[-122, 19], [146, 19], [146, 25], [-114, 25]], "#aebccb"),
    boxes(count.map(([x, y]) => [x + 4, y]), "full"),
    // What is left of her planks round the opening.
    many([[[-196, -72], [-150, -58], [-154, -40], [-146, -26], [-150, -8], [-138, 8], [-120, 21], [-122, 30], [-142, 18], [-168, -12], [-190, -50]], [[192, -72], [147, -60], [150, -44], [145, -30], [149, -14], [144, 2], [148, 20], [120, 30], [160, 24], [180, -2]]], "#111926"),
    P.pen(sheer, 2.6, { tint: RAIL, press: [0.7, 0.7] }), P.pen(xs.map((x) => [x, deck(x) + 1]), 1, { tint: "#5c6c80", press: [0.6, 0.6] }),
    line([[-186, -44], [-160, -12], [-140, 12]], 1.2, "#5c6c80", [0.5, 0.5]), line([[186, -44], [170, -8], [156, 16]], 1.2, "#5c6c80", [0.5, 0.5]),
  );
}
function rig() {
  const fore = -76, main = 64, sail = (pts, t) => f(pts, t), dark = "#33445a", mid = "#43566e", lit = "#dfe9f2", seam = (a, b) => [[a[0], a[1]], [a[0] + 1.1, a[1]], [b[0] + 1.1, b[1]], [b[0], b[1]]];
  const rope = (a, b, w = 1) => line([a, b], w, ROPE, [1, 1]);
  return group(
    mast([fore, -58], [fore + 8, -372], 3.4, 1.5), mast([main, -58], [main + 10, -392], 3.6, 1.6),
    // Stays and shrouds.
    rope([fore + 8, -366], [-262, -96]), rope([fore + 7, -300], [-222, -88]), rope([main + 10, -386], [fore + 6, -290]), rope([main + 8, -300], [fore + 1, -80]), rope([fore + 7, -300], [fore - 24, -66]), rope([fore + 7, -300], [fore + 26, -64]), rope([main + 8, -310], [main - 26, -64]), rope([main + 8, -310], [main + 28, -66]), rope([main + 10, -386], [196, -76]),
    // Bowsprit.
    line([[-180, -72], [-272, -98]], 5, SPAR, [1, 0.5]),
    // The east wind is behind her: every sail bellies to the left.
    sail([[fore - 4, -300], [-262, -100], [-206, -92], [fore - 14, -116], [fore - 20, -200]], mid), sail([[fore - 2, -346], [-268, -99], [-214, -140], [fore - 22, -250]], dark),
    sail([[fore + 5, -290], [fore + 78, -318], [fore + 104, -200], [fore + 126, -92], [fore + 40, -80], [fore - 26, -86], [fore - 30, -180], [fore - 10, -262]], dark),
    sail([[main + 6, -300], [main + 96, -334], [main + 124, -206], [main + 146, -92], [main + 50, -76], [main - 20, -84], [main - 28, -186], [main - 8, -270]], mid),
    sail([[fore + 7, -364], [fore + 74, -322], [fore + 8, -296]], mid), sail([[main + 9, -384], [main + 92, -338], [main + 9, -306]], dark),
    // The edges that the moon finds.
    [[[fore - 4, -300], [fore - 20, -200], [fore - 14, -118]], [[fore + 5, -290], [fore - 10, -262], [fore - 30, -180], [fore - 26, -88]], [[main + 6, -300], [main - 8, -270], [main - 28, -186], [main - 20, -86]], [[main + 9, -384], [main + 92, -338]], [[fore + 7, -364], [fore + 74, -322]]].map((p) => P.pen(p, 2, { tint: lit, press: [0.4, 0.4] })),
    many([seam([fore + 26, -296], [fore + 40, -86]), seam([fore + 54, -306], [fore + 82, -88]), seam([fore - 4, -270], [fore + 2, -86]), seam([main + 30, -308], [main + 46, -84]), seam([main + 62, -320], [main + 96, -88]), seam([main - 4, -276], [main + 6, -86])], "#1f2d40"),
    // Gaffs and booms.
    line([[fore + 4, -288], [fore + 84, -322]], 3, SPAR, [1, 0.7]), line([[main + 5, -298], [main + 102, -338]], 3.2, SPAR, [1, 0.7]), line([[fore, -84], [fore + 130, -90]], 3.2, SPAR, [1, 0.8]), line([[main, -82], [main + 156, -90]], 3.4, SPAR, [1, 0.8]),
  );
}
const SHIP = { x: 585, y: 830, scale: 0.8 };
const demeter = () => place(group(rig(), hull()), SHIP.x, SHIP.y, { scale: SHIP.scale });

module.exports = { SHIP, demeter, deck, hull, rig };
