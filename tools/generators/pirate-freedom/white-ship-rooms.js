// Clean museum-print architectural interiors of the Castillo Blanco (standard: 3):
// quarterdeck balustrade & wheel, stern Back cabin, false-wall first hiding place,
// Guzmans' cabin with hinged cabinet, main waist & stowed galley sweeps, sail locker,
// deep main hold with stanchion, companion ladders & doorways, brick-hatched galley
// hearth, forecastle hammocks, iron-strapped guarded door, and dashed keel-space void.
// Uses style-native tintless cutaway/interior fills so Folio, Blueprint, and Ink all render
// with crisp architectural hierarchy and high-contrast typography.
// Strictly reference-only: ZERO cartoon figures, ZERO K.belongs(), ZERO resting highlights.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const H = require("./white-ship-hull");
const { times, group, shape, line, box: rectBox, ring } = K;
const { facet, pen, strokes, joined } = P;
const { L, PAL, mix, flat, MAIN, FORE, at } = H;

const WALL = 334,
  FALSE = 414,
  FRONT = 542;

const bars = (pairs, w, tint) =>
  facet(
    joined(
      pairs.map(([a, b]) => {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const nx = (-(b[1] - a[1]) / l) * (w / 2);
        const ny = ((b[0] - a[0]) / l) * (w / 2);
        return [
          [a[0] + nx, a[1] + ny],
          [b[0] + nx, b[1] + ny],
          [b[0] - nx, b[1] - ny],
          [a[0] - nx, a[1] - ny],
        ];
      }),
    ),
    tint,
    false,
  );

// ---- Clean architectural furnishings ----
function lantern(x, y) {
  return group(
    strokes(
      [
        [
          [x - 3, y - 13],
          [x, y - 17],
        ],
        [
          [x + 3, y - 13],
          [x, y - 17],
        ],
      ],
      0.9,
    ),
    shape(rectBox(x - 4, y - 13, 8, 12.5), "metal", PAL.brass, null),
    shape(rectBox(x - 2.4, y - 10.8, 4.8, 8.2), "glass", "#fff4c6", null),
  );
}

function cask(x, y, w, h) {
  return group(
    shape(
      [
        [x - w * 0.42, y],
        [x - w * 0.5, y - h / 2],
        [x - w * 0.42, y - h],
        [x + w * 0.42, y - h],
        [x + w * 0.5, y - h / 2],
        [x + w * 0.42, y],
      ],
      "masonry",
      PAL.oakMid,
      null,
    ),
    bars(
      [0.22, 0.78].map((t) => [
        [x - w * 0.46, y - h * t],
        [x + w * 0.46, y - h * t],
      ]),
      1.8,
      PAL.ironDk,
    ),
    strokes(
      [-0.2, 0.04, 0.24].map((t) => [
        [x + w * t, y - 2],
        [x + w * t * 1.12, y - h + 2],
      ]),
      0.7,
    ),
  );
}

function chest(x, y, w, h, tint = PAL.oakMid) {
  return group(
    shape(rectBox(x, y - h, w, h), "masonry", tint, null),
    facet(rectBox(x, y - h, w, h * 0.34), PAL.oakLit, false),
    flat(
      [
        [x, y - h * 0.66],
        [x + w, y - h * 0.66],
      ],
      1.0,
    ),
    shape(rectBox(x + w / 2 - 1.6, y - h * 0.72, 3.2, 3.8), "metal", PAL.brass, null),
  );
}

function chair(x, y, s) {
  return group(
    [
      [0, -42, 1.4, 0],
      [1, -21, 1.2, 0],
      [15, -21, 15.4, 0],
    ].map(([a, b, c, d]) =>
      flat(
        [
          [x + a * s, y + b],
          [x + c * s, y + d],
        ],
        2.2,
        PAL.oakDk,
      ),
    ),
    shape(
      [
        [x - s, y - 23],
        [x + 17 * s, y - 23],
        [x + 17 * s, y - 20],
        [x - s, y - 20],
      ],
      "masonry",
      PAL.oakMid,
      null,
    ),
    flat(
      [
        [x - s * 0.5, y - 41],
        [x + s * 1.2, y - 28],
      ],
      3.6,
      PAL.oakDk,
    ),
  );
}

function bunk(x, y, w, cloth, away = false) {
  return group(
    shape(rectBox(x, y - 3.5, w, 5), "masonry", PAL.oakMid, null),
    shape(
      [
        [x + 2, y - 3.5],
        [x + 3, y - 10],
        [x + 14, y - 11.4],
        [x + w - 4, y - 9],
        [x + w - 1, y - 3.5],
      ],
      "masonry",
      cloth,
      null,
    ),
    facet(
      [
        [3, 8],
        [4, 13.5],
        [16, 14],
        [17, 8],
      ].map(([a, b]) => [away ? x + w - a : x + a, y - b]),
      PAL.canvas,
      false,
    ),
  );
}

function goldBag(x, y, w, h) {
  const p = (u, v) => [x + u * w, y - v * h];
  return group(
    shape([p(-0.4, 0), p(-0.48, 0.32), p(-0.32, 0.66), p(-0.12, 0.8), p(0.12, 0.8), p(0.34, 0.64), p(0.48, 0.3), p(0.4, 0)], "masonry", PAL.oakMid, null),
    shape([p(-0.12, 0.78), p(-0.22, 0.98), p(0, 0.92), p(0.22, 0.98), p(0.12, 0.78)], "masonry", PAL.oakLit, null),
    flat([p(-0.15, 0.79), p(0.15, 0.79)], 1.6, PAL.brass),
  );
}

function bottle(x, y) {
  return shape(
    [
      [x - 2.6, y],
      [x - 2.6, y - 8.5],
      [x - 1.1, y - 12],
      [x - 1.1, y - 16.5],
      [x + 1.1, y - 16.5],
      [x + 1.1, y - 12],
      [x + 2.6, y - 8.5],
      [x + 2.6, y],
    ],
    "glass",
    "#9ab8a4",
    null,
  );
}

// ---- Quarterdeck balustrade, relocated signal chest (clear of x=374!), steering wheel ----
function quarterdeck() {
  const y = L.quarter,
    top = y - 30,
    posts = times(15, (i) => 104 + i * 31.4).filter((x) => x < 450 || x > 490),
    [wx, wy] = [472, y - 24];
  // Relocated cleanly aft (x=264..298) so x=371 between posts 355 & 387 is unobstructed!
  const chestAt = 264;
  const wheel = group(
    shape(
      [
        [wx - 6.5, y],
        [wx - 3.8, wy],
        [wx + 3.8, wy],
        [wx + 6.5, y],
      ],
      "masonry",
      PAL.oakMid,
      null,
    ),
    strokes(
      times(8, (i) => {
        const a = (i * Math.PI) / 4 + 0.2;
        return [
          [wx - Math.cos(a) * 1, wy - Math.sin(a)],
          [wx + Math.cos(a) * 23, wy + Math.sin(a) * 23],
        ];
      }),
      2.0,
    ),
    pen(ring(wx, wy, 15.8, 15.8, 20).concat([[wx + 15.8, wy]]), 3.0, { tint: PAL.oakDk, press: [1, 1] }),
    pen(ring(wx, wy, 15.8, 15.8, 20).concat([[wx + 15.8, wy]]), 1.0, { tint: PAL.brass, press: [1, 1] }),
    shape(ring(wx, wy, 3.8, 3.8, 10), "metal", PAL.brass, null),
  );
  return group(
    posts.map((x) => shape(rectBox(x - 1.3, top, 2.6, 30), "cutaway", null, null)),
    shape(
      [
        [84, top - 4],
        [450, top - 2],
        [450, top + 2],
        [85, top + 1],
      ],
      "cutaway",
      null,
      null,
    ),
    shape(
      [
        [490, top - 2],
        [554, top - 2],
        [554, top + 2],
        [490, top + 2],
      ],
      "cutaway",
      null,
      null,
    ),
    shape(
      [
        [74, y - 44],
        [86, y - 44],
        [96, y],
        [88, y],
      ],
      "cutaway",
      null,
      null,
    ),
    chest(chestAt, y, 34, 17, PAL.oakMid),
    wheel,
  );
}

// ---- Stern Back cabin, concealed false-wall compartment, and Guzmans' cabin ----
const beams = (x0, x1, y, h, step = 28) =>
  times(Math.floor((x1 - x0) / step), (i) => shape(rectBox(x0 + 8 + i * step, y, 12, h), "masonry", PAL.oakMid, null));

function backCabin() {
  const top = 414,
    floor = L.sole;
  const pane = (x) => {
    const k = 0.28,
      a = [x, 426],
      b = [x + 13, 426],
      c = [x + 13 + 38 * k, 464],
      d = [x + 38 * k, 464];
    const m = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    return group(
      shape(
        [
          [a[0] - 2.2, a[1] - 2.4],
          [b[0] + 2, b[1] - 2.4],
          [c[0] + 2.8, c[1] + 2.4],
          [d[0] - 1.5, d[1] + 2.4],
        ],
        "masonry",
        PAL.oakDk,
        null,
      ),
      shape([a, b, c, d], "glass", PAL.glass, null),
      bars(
        [
          [m(a, d, 0.5), m(b, c, 0.5)],
          [m(a, b, 0.5), m(d, c, 0.5)],
        ],
        1.4,
        PAL.oakDk,
      ),
    );
  };
  return group(
    shape(
      [
        [94, 408],
        [WALL, 408],
        [WALL, floor],
        [126, floor],
      ],
      "cutaway",
      null,
      null,
    ),
    strokes(
      times(9, (i) => [
        [176 + i * 17, top],
        [176 + i * 17, floor],
      ]),
      0.55,
      PAL.oakMid,
    ),
    shape(
      [
        [94, 408],
        [146, 408],
        [178, floor],
        [126, floor],
      ],
      "masonry",
      PAL.oakLit,
      "horizontal",
    ),
    pane(108),
    pane(130),
    bunk(256, 474, 58, "#a8baa0", true),
    bunk(256, 510, 58, "#cbb88a", true),
    flat(
      [
        [255, 444],
        [255, floor],
      ],
      2.6,
      PAL.oakDk,
    ),
    shape(rectBox(WALL - 15, 424, 15, floor - 424), "masonry", PAL.oakMid, null),
    flat(
      [
        [WALL - 7.5, 428],
        [WALL - 7.5, floor - 4],
      ],
      0.9,
    ),
    chair(164, floor, -1),
    chair(260, floor, 1),
    shape(rectBox(194, 496, 50, 4), "masonry", PAL.oakDk, null),
    bars(
      [
        [
          [200, 500],
          [236, floor],
        ],
        [
          [238, 500],
          [202, floor],
        ],
      ],
      2.4,
      PAL.oakDk,
    ),
    shape(rectBox(215, 487, 3, 9), "masonry", PAL.canvas, null),
    bottle(232, 496),
  );
}

// Style-native architectural void with crisp cross-hatching & dashed framing (reads clearly in Folio, Blueprint & Ink!)
function firstHidingPlace() {
  const [x0, x1, y0, y1] = [WALL + 2, FALSE, 414, L.sole];
  return group(
    shape(rectBox(x0, y0, x1 - x0, y1 - y0), "interior", null, "cross"),
    line(
      [
        [x0 + 3, y0 + 3],
        [x1 - 3, y0 + 3],
        [x1 - 3, y1 - 3],
        [x0 + 3, y1 - 3],
        [x0 + 3, y0 + 3],
      ],
      1.3,
      "thread",
    ),
    shape(rectBox(WALL - 2, y0, 4.5, y1 - y0), "foundation", PAL.oakDk, null),
    shape(rectBox(FALSE - 2, y0, 4.5, y1 - y0), "foundation", PAL.oakDk, null),
    shape(rectBox(x0 + 2, 452, x1 - x0 - 4, 3.5), "masonry", PAL.oakDk, null),
    bottle(x0 + 14, 452),
    bottle(x0 + 24, 452),
    shape(
      [
        [x0 + 4, y1],
        [x0 + 6, y1 - 8],
        [x0 + 26, y1 - 10],
        [x0 + 48, y1 - 7],
        [x0 + 50, y1],
      ],
      "masonry",
      PAL.canvas,
      null,
    ),
    goldBag(x0 + 56, y1, 20, 22),
    goldBag(x0 + 66, y1, 16, 17),
  );
}

function guzmansCabin() {
  const floor = L.sole,
    wx = 486,
    wy = 428;
  return group(
    shape(rectBox(FALSE + 2.5, 414, FRONT - FALSE - 2.5, floor - 414), "cutaway", null, null),
    strokes(
      times(7, (i) => [
        [432 + i * 16, 414],
        [432 + i * 16, floor],
      ]),
      0.55,
      PAL.oakMid,
    ),
    shape(rectBox(wx - 3, wy - 3, 34, 30), "masonry", PAL.oakDk, null),
    shape(rectBox(wx, wy, 28, 24), "glass", PAL.glass, null),
    bars(
      [
        [
          [wx + 14, wy],
          [wx + 14, wy + 24],
        ],
        [
          [wx, wy + 12],
          [wx + 28, wy + 12],
        ],
      ],
      1.4,
      PAL.oakDk,
    ),
    bunk(474, 488, 66, "#ba9ea8", false),
    bunk(474, 516, 66, "#9eb2be", false),
    flat(
      [
        [473, 466],
        [473, floor],
      ],
      2.6,
      PAL.oakDk,
    ),
    lantern(462, 456),
    flat(
      [
        [462, 414],
        [462, 439],
      ],
      0.9,
    ),
    chest(492, floor, 40, 15, PAL.oakMid),
  );
}

function cabinetDoor() {
  const a = [FALSE + 3, 422],
    b = [FALSE + 35, 413],
    c = [FALSE + 35, 544],
    d = [FALSE + 3, L.sole - 1];
  const y = (t, v) => a[1] + (b[1] - a[1]) * t + v * (d[1] - a[1] + (c[1] - b[1] - (d[1] - a[1])) * t);
  const p = (t, v) => [a[0] + (b[0] - a[0]) * t, y(t, v)];
  return group(
    shape([b, [b[0] + 6, b[1] + 2.5], [c[0] + 6, c[1] - 3], c], "masonry", PAL.oakDk, null),
    shape([a, b, c, d], "masonry", PAL.oakMid, null),
    shape([p(0.12, 0.06), p(0.88, 0.06), p(0.88, 0.94), p(0.12, 0.94)], "masonry", PAL.oakLit, null),
    flat([p(0.15, 0.16), p(0.86, 0.16)], 2.2),
    shape(ring(...p(0.36, 0.16), 1.8, 1.8, 8), "metal", PAL.brass, null),
    shape(ring(...p(0.72, 0.16), 1.8, 1.8, 8), "metal", PAL.brass, null),
  );
}

function cabins() {
  const y = L.quarter,
    floor = L.sole;
  return group(
    backCabin(),
    firstHidingPlace(),
    guzmansCabin(),
    cabinetDoor(),
    shape(rectBox(88, y + 16, FRONT + 8 - 88, 9), "masonry", PAL.oakDk, null),
    beams(96, FRONT, y + 15, 10),
    shape(
      [
        [86, y],
        [560, y],
        [558, y + 18],
        [91, y + 18],
      ],
      "cutaway",
      null,
      null,
    ),
    shape(
      [
        [82, y],
        [96, y],
        [131, floor + 2],
        [118, floor + 2],
      ],
      "cutaway",
      null,
      null,
    ),
    shape(rectBox(FRONT, y + 18, 8, floor - y - 18), "cutaway", null, null),
    shape(rectBox(120, floor, FRONT + 8 - 120, 4.5), "foundation", PAL.oakMid, null),
    shape(
      [
        [FRONT + 8, 442],
        [FRONT + 24, 450],
        [FRONT + 24, floor + 1],
        [FRONT + 8, floor],
      ],
      "masonry",
      PAL.oakMid,
      null,
    ),
    shape(ring(FRONT + 20, 496, 1.7, 1.7, 8), "metal", PAL.brass, null),
  );
}

function companionSteps() {
  return group(
    // Quarterdeck companion stair descending to the main deck waist (x=556..592)
    line(
      [
        [556, L.quarter + 10],
        [588, 504],
      ],
      1.4,
      "stair",
    ),
    times(4, (i) =>
      shape(
        [
          [566 + i * 11, 504 + 8.5 * (3 - i)],
          [612, 504 + 8.5 * (3 - i)],
          [612, 540],
          [566 + i * 11, 540],
        ],
        "masonry",
        mix(PAL.oakLit, PAL.oakMid, (3 - i) * 0.25),
        null,
      ),
    ),
  );
}

// ---- Below-deck compartments (style-native interior/cutaway fills + drawn stairs/ladders!) ----
const plankFloor = (x0, x1, y) =>
  group(
    shape(rectBox(x0, y, x1 - x0, 6.5), "foundation", PAL.oakMid, null),
    line(
      [
        [x0, y],
        [x1, y],
      ],
      1.3,
      "deck",
    ),
  );

function sailLocker() {
  const cloth = [PAL.canvas, PAL.canvasShd, "#e6dec8", "#d2c9b4"];
  const roll = (x, yy, r, i) =>
    group(
      shape(ring(x, yy, r, r, 12), "masonry", cloth[i % 4], null),
      pen(
        times(10, (k) => {
          const a = k * 0.95,
            q = r * 0.82 * (1 - k / 11);
          return [x + Math.cos(a) * q, yy + Math.sin(a) * q];
        }),
        0.9,
        { tint: PAL.oakDk, press: [1, 1] },
      ),
    );
  const bolt = (x0, x1, yy, r, i) =>
    group(
      shape(
        [
          [x0, yy - r],
          [x1, yy - r + 1],
          [x1 + r * 0.45, yy],
          [x1, yy + r - 1],
          [x0, yy + r],
          [x0 - r * 0.45, yy],
        ],
        "masonry",
        cloth[i % 4],
        null,
      ),
      strokes(
        times(3, (k) => {
          const x = x0 + ((x1 - x0) * (k + 0.6)) / 3.2;
          return [
            [x, yy - r],
            [x + 1.8, yy + r],
          ];
        }),
        1.4,
      ),
    );
  const y = L.locker;
  return group(
    shape(rectBox(216, 594, 420, y - 594), "cutaway", null, null),
    shape(rectBox(234, 618, 160, 4), "masonry", PAL.oakMid, null),
    bolt(260, 374, 610, 7.2, 0),
    bolt(268, 356, 598, 5.2, 1),
    roll(268, y - 9.2, 9, 2),
    roll(288, y - 8.8, 8.6, 3),
    bolt(316, 382, y - 8.2, 8, 2),
    shape(rectBox(396, 592, 7, y - 592), "foundation", PAL.oakDk, null),
    shape(
      [
        [403, 597],
        [424, 592],
        [424, y + 4],
        [403, y],
      ],
      "masonry",
      PAL.oakMid,
      null,
    ),
    bars(
      [
        [
          [404, 608],
          [420, 605],
        ],
        [
          [404, y - 12],
          [420, y - 11],
        ],
      ],
      2.2,
      PAL.ironDk,
    ),
    lantern(578, y - 4),
    // Aft-hold companion stair descending from Sail Locker deck (y=644) down to Hold floor (y=694)
    line(
      [
        [640, y + 4],
        [672, L.hold],
      ],
      1.4,
      "stair",
    ),
  );
}

function hold() {
  const y = L.hold,
    m = (t) => at(MAIN, t);
  const mastTrunk = shape(
    [
      [m(590) - 9.5, 590],
      [m(590) + 9.5, 590],
      [m(y) + 9.5, y],
      [m(y) - 9.5, y],
    ],
    "masonry",
    PAL.spar,
    "horizontal",
  );
  const stanchion = group(
    shape(rectBox(746, 512, 15, y - 512), "foundation", PAL.oakMid, null),
    facet(rectBox(746, 512, 4, y - 512), PAL.oakDk, false),
  );
  // Main-hatch ladder & forward hold ladder up to galley tween-deck
  const mainLadder = line(
    [
      [730, 508],
      [698, y],
    ],
    1.5,
    "stair",
  );
  const foreLadder = line(
    [
      [914, y],
      [914, 578],
    ],
    1.4,
    "stair",
  );
  return group(
    cask(834, y, 24, 32),
    cask(864, y, 26, 35),
    cask(892, y, 22, 30),
    mastTrunk,
    mainLadder,
    foreLadder,
    stanchion,
  );
}

function hatchAndWaist() {
  const y = 504,
    m = (t) => at(MAIN, t);
  return group(
    shape(
      [
        [m(522) - 9.5, 522],
        [m(522) + 9.5, 522],
        [m(590) + 9.5, 590],
        [m(590) - 9.5, 590],
      ],
      "masonry",
      PAL.spar,
      null,
    ),
    // Interior waist bulkhead panel (style-native interior with horizontal hatch — no sky hole in Blueprint!)
    shape(
      [
        [700, H.rail(700) + 3],
        [850, H.rail(850) + 3],
        [850, y],
        [700, y],
      ],
      "interior",
      null,
      "horizontal",
    ),
    shape(
      [
        [604, y],
        [740, y],
        [740, y + 8],
        [604, y + 8],
      ],
      "masonry",
      PAL.oakLit,
      null,
    ),
    shape(
      [
        [822, y],
        [1132, H.deck(1132)],
        [1132, H.deck(1132) + 8],
        [822, y + 8],
      ],
      "masonry",
      PAL.oakLit,
      null,
    ),
    beams(612, 740, y + 8, 12, 32),
    shape(rectBox(736, y - 10, 6, 18), "cutaway", null, null),
    shape(rectBox(818, y - 10, 6, 18), "cutaway", null, null),
  );
}

function foreRooms() {
  const y = L.fore,
    m = (t) => at(FORE, t),
    stove = 996,
    wall = 1062;
  const hammock = (x0, x1, yy, sag) => {
    const mid = (x0 + x1) / 2;
    return group(
      strokes(
        [
          [
            [x0, yy],
            [x0 + 12, yy + sag * 0.62],
          ],
          [
            [x1, yy],
            [x1 - 12, yy + sag * 0.62],
          ],
        ],
        1.1,
      ),
      shape(
        [
          [x0 + 10, yy + sag * 0.56],
          [mid, yy + sag * 0.96],
          [x1 - 10, yy + sag * 0.56],
          [x1 - 16, yy + sag * 0.92],
          [mid, yy + sag * 1.32],
          [x0 + 16, yy + sag * 0.92],
        ],
        "masonry",
        PAL.canvas,
        null,
      ),
    );
  };
  return group(
    // Style-native cutaway fill in Galley & Forecastle (ensures crisp white text in Blueprint!)
    shape(rectBox(928, 530, wall - 928, y - 530), "cutaway", null, null),
    shape(
      [
        [wall, 530],
        [1132, 522],
        [1146, 525],
        [1146, 540],
        [1160, 544],
        [1160, 560],
        [1152, 566],
        [1154, y],
        [wall, y],
      ],
      "interior",
      null,
      null,
    ),
    shape(
      [
        [m(524) - 8.5, 524],
        [m(524) + 8.5, 524],
        [m(L.hold) + 8.5, L.hold],
        [m(L.hold) - 8.5, L.hold],
      ],
      "masonry",
      PAL.spar,
      null,
    ),
    // Brick-hatched galley hearth + iron cauldron
    shape(rectBox(stove - 4, y - 28, 46, 28), "roof", PAL.terracotta, "brick"),
    shape(rectBox(stove + 6, y - 19, 26, 13), "masonry", PAL.oakLit, null),
    shape(
      [
        [stove + 9, y - 28],
        [stove + 6, y - 35],
        [stove + 10, y - 39],
        [stove + 28, y - 39],
        [stove + 32, y - 35],
        [stove + 29, y - 28],
      ],
      "metal",
      PAL.ironMid,
      null,
    ),
    bars(
      [
        [
          [944, 570],
          [944, 582],
        ],
        [
          [958, 570],
          [958, 578],
        ],
        [
          [936, 570],
          [968, 570],
        ],
      ],
      1.4,
      PAL.oakDk,
    ),
    shape(ring(944, 585, 4.2, 4.2, 10), "metal", PAL.brass, null),
    shape(ring(958, 581, 3.4, 3.4, 10), "metal", PAL.oakMid, null),
    cask(974, y, 18, 22),
    shape(rectBox(wall, 528, 6, y - 528), "foundation", PAL.oakDk, null),
    hammock(1070, 1146, 550, 20),
    hammock(1070, 1146, 574, 15),
    chest(1084, y, 32, 12, PAL.oakMid),
  );
}

function guardedDoor() {
  const y = L.hold,
    x = 940,
    t = L.fore + 6,
    lamp = 1054;
  return group(
    shape(
      [
        [930, t],
        [1156, t],
        [1130, 654],
        [1080, y],
        [930, y],
      ],
      "interior",
      null,
      null,
    ),
    shape(rectBox(x - 4, t, 42, y - t), "foundation", PAL.oakMid, null),
    shape(rectBox(x, t + 4, 34, y - t - 4), "masonry", PAL.oakLit, "horizontal"),
    bars(
      [
        [
          [x, t + 15],
          [x + 28, t + 15],
        ],
        [
          [x, y - 17],
          [x + 28, y - 17],
        ],
      ],
      3.0,
      PAL.ironDk,
    ),
    shape(rectBox(x + 25, 654, 6, 9), "metal", PAL.brass, null),
    lantern(lamp, 678),
    shape(rectBox(992, y - 22, 30, 4), "masonry", PAL.oakMid, null),
    bars(
      [
        [
          [996, y - 18],
          [993, y],
        ],
        [
          [1018, y - 18],
          [1021, y],
        ],
        [
          [995, y - 8],
          [1020, y - 8],
        ],
      ],
      2.2,
      PAL.oakDk,
    ),
  );
}

// Conjectured second hiding place near the keel: style-native architectural void + crisp cross-hatch + dashed outline
function keelSpace() {
  const x0 = 494,
    x1 = 698,
    y0 = L.hold + 9,
    y1 = 749;
  const poly = [
    [x0 + 8, y0],
    [x1 - 14, y0],
    [x1, y0 + 16],
    [x1 - 5, y1],
    [x0 + 3, y1 - 3],
    [x0, y0 + 12],
  ];
  const floorTimbers = times(21, (i) => 318 + i * 33)
    .filter((x) => (x < x0 - 12 || x > x1 + 12) && x <= 972)
    .map((x) =>
      shape(
        [
          [x - 4, L.hold + 6],
          [x + 4, L.hold + 6],
          [x + 5, H.floorOf(x)],
          [x - 5, H.floorOf(x)],
        ],
        "foundation",
        PAL.oakMid,
        null,
      ),
    );
  return group(
    shape([[292, L.hold + 6], [1078, L.hold + 6], ...H.curve(H.floorOf, 292, 984, 14).reverse()], "foundation", null, "horizontal"),
    floorTimbers,
    // Style-native cutaway + crisp cross-hatch (NO resting pink tint; overlay lights it when toggled!)
    shape(poly, "cutaway", null, "cross"),
    line([...poly, poly[0]], 1.8, "thread"),
    // Removable keel-access floorboard hatch directly above the forward end of the cavity
    shape(rectBox(646, L.hold + 1, 24, 5), "masonry", PAL.oakMid, null),
    line([[646, L.hold + 1], [646, L.hold + 6]], 1.0, "wall"),
    line([[670, L.hold + 1], [670, L.hold + 6]], 1.0, "wall"),
  );
}

function gunsAndSweeps() {
  const port = (x) => {
    const y = H.rowAt(2)(x) - 1;
    return group(
      shape(rectBox(x - 9, y - 9, 18, 17), "masonry", PAL.oakMid, null),
      shape(rectBox(x - 6.5, y - 6.5, 13, 12), "interior", null, null),
      shape(ring(x, y, 4.4, 4.4, 10), "metal", PAL.ironDk, null),
      shape(
        [
          [x - 10, y - 18],
          [x + 10, y - 18],
          [x + 9, y - 9.5],
          [x - 9, y - 9.5],
        ],
        "cutaway",
        null,
        null,
      ),
    );
  };
  const lock = (x) => {
    const y = H.rail(x) + 1;
    return group(
      bars(
        [
          [
            [x, y],
            [x, y - 5],
          ],
        ],
        2.2,
        PAL.brass,
      ),
      pen(
        [
          [x - 4.2, y - 10.5],
          [x - 3.6, y - 6],
          [x, y - 4],
          [x + 3.6, y - 6],
          [x + 4.2, y - 10.5],
        ],
        2.0,
        { tint: PAL.brass, press: [1, 1] },
      ),
    );
  };
  const oar = ([x0, y0], [x1, y1], tint) => {
    const l = Math.hypot(x1 - x0, y1 - y0),
      [u, v] = [(x1 - x0) / l, (y1 - y0) / l],
      p = (t, d) => [x0 + u * t - v * d, y0 + v * t + u * d];
    return shape(
      [
        p(0, -1.5),
        p(20, -2),
        p(l - 64, -1.8),
        p(l - 52, -4),
        p(l - 3, -4.4),
        p(l, -2.8),
        p(l, 2.8),
        p(l - 3, 4.4),
        p(l - 52, 4),
        p(l - 64, 1.8),
        p(20, 2),
        p(0, 1.5),
      ],
      "masonry",
      tint,
      null,
    );
  };
  const stand = (x) =>
    group(
      bars(
        [
          [
            [x, 434],
            [x, H.rail(x) + 2],
          ],
        ],
        3.6,
        PAL.oakDk,
      ),
      bars(
        [
          [
            [x - 7, 452],
            [x + 7, 452],
          ],
        ],
        2.8,
        PAL.oakDk,
      ),
    );
  return group(
    [880, 1000, 1096].map(port),
    [712, 752, 792, 832, 872, 1034, 1070, 1106, 1142].map(lock),
    [738, 858].map(stand),
    oar([932, 447], [650, 448], PAL.oakMid),
    oar([652, 440], [934, 439], PAL.oakLit),
    oar([924, 432.5], [664, 433.5], PAL.spar),
  );
}

function anchor() {
  const x = 1172,
    y = 448;
  return group(
    flat(
      [
        [x, y - 22],
        [x, y + 4],
      ],
      1.4,
    ),
    bars(
      [
        [
          [x - 8, y - 21],
          [x + 15, y - 26],
        ],
      ],
      4.0,
      PAL.oakDk,
    ),
    pen(ring(x, y + 5, 4, 4, 10).concat([[x + 4, y + 5]]), 1.6, { tint: PAL.ironDk, press: [1, 1] }),
    flat(
      [
        [x, y + 9],
        [x, y + 56],
      ],
      3.8,
      PAL.ironDk,
    ),
    bars(
      [
        [
          [x - 16, y + 15],
          [x + 16, y + 15],
        ],
      ],
      4.5,
      PAL.oakDk,
    ),
    pen(
      [
        [x - 20, y + 40],
        [x - 13, y + 52],
        [x, y + 58],
        [x + 13, y + 52],
        [x + 20, y + 40],
      ],
      4.0,
      { tint: PAL.ironDk, press: [0.8, 0.8] },
    ),
    shape(
      [
        [x - 26, y + 44],
        [x - 20, y + 34],
        [x - 13, y + 43],
      ],
      "metal",
      PAL.ironDk,
      null,
    ),
    shape(
      [
        [x + 26, y + 44],
        [x + 20, y + 34],
        [x + 13, y + 43],
      ],
      "metal",
      PAL.ironDk,
      null,
    ),
  );
}

// Assemble the complete reference-only naval-architectural cutaway (sOf = 0, NO scale bar!)
function scene() {
  const belowDecks = group(
    sailLocker(),
    hold(),
    foreRooms(),
    guardedDoor(),
    keelSpace(),
    plankFloor(222, 638, L.locker),
    plankFloor(928, 1174, L.fore),
    plankFloor(292, 1080, L.hold),
  );
  const ship = group(
    H.waterlineEnvelope(),
    H.rig(),
    H.hullInterior(),
    hatchAndWaist(),
    belowDecks,
    H.bottom(),
    H.topsides(),
    gunsAndSweeps(),
    anchor(),
    cabins(),
    companionSteps(),
    quarterdeck(),
  );
  return group(H.titlePlaque(), K.place(ship, 0, L.down));
}

module.exports = { scene };
