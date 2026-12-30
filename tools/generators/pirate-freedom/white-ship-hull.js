// Museum-print naval-architectural hull cutaway and standing rig of the Castillo Blanco
// (standard: 3). Engineered for Mythograph's shared Folio (Parchment), Blueprint (Relief),
// and monochrome Ink styles: style-native cutaway/interior fills for crisp typography across
// all three styles, high-contrast pen rigging, organic smooth wave-hatched sea collar, and
// zero unlabelled scale bars or dark backdrop bands.
// Strictly reference-only: ZERO K.belongs() story layers.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { times, dice, group, shape, line, smooth, ring } = K;
const { facet, soft, pen, strokes, joined, diamond } = P;
const lerp = (a, b, t) => a + (b - a) * t;

const mix = (a, b, t) =>
  "#" +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
const curve = (f, x0, x1, n = 22) =>
  times(n + 1, (i) => {
    const x = lerp(x0, x1, i / n);
    return [x, f(x)];
  });
const flat = (pts, w, tint) => pen(pts, w, { tint, press: [1, 1], curved: false });

// ---- Deck levels (ship local coordinates; lowered onto the plate by L.down) ----
const L = { water: 590, quarter: 392, sole: 538, fore: 610, locker: 644, hold: 694, down: 34 };
const rail = (x) => (x > 760 ? 464 - 46 * ((x - 760) / 472) ** 2 : 464);
const deck = (x) => rail(x) + 38;
const low = (x) => (x > 700 ? 586 - 20 * ((x - 700) / 500) ** 2 : 586);

// ---- High-to-mid-luma archival museum pigment palette ----
const PAL = {
  oakLit: "#e0c89f",
  oakMid: "#c8aa7a",
  oakDk: "#a28256",
  spar: "#d8be92",
  sparShd: "#b59668",
  canvas: "#f5eee0",
  canvasShd: "#dcd2bc",
  waterMid: "#8bb4be",
  ironLit: "#c2ccd4",
  ironMid: "#96a4b0",
  ironDk: "#74828f",
  terracotta: "#c26b4a",
  brass: "#dfb052",
  glass: "#d4e8ec",
};

// ---- Hull ends & bottom rabbet ----
const COUNTER = smooth(
  [
    [126, 538],
    [138, 560],
    [158, 578],
    [192, 590],
  ],
  10,
);
const POST = [
  [192, 590],
  [228, 694],
];
const STEM = smooth(
  [
    [1234, 410],
    [1228, 472],
    [1217, 532],
    [1199, 590],
    [1164, 646],
    [1110, 696],
    [1048, 732],
    [985, 750],
  ],
  14,
);
const cross = (pts, y) => {
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) {
      return lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1]));
    }
  }
  return y < pts[0][1] ? pts[0][0] : pts.at(-1)[0];
};

const RABBET = smooth(
  [
    [228, 694],
    [300, 717],
    [390, 737],
    [500, 750],
    [640, 757],
    [830, 758],
    [985, 750],
  ],
  14,
);
const EDGE = curve(low, 192, 1206, 18);
const POSTS = [[192, 586], ...POST.slice(1)];
const BOW = [EDGE.at(-1), ...STEM.filter((p) => p[1] > 568)];
const on = (pts, t) => P.along(pts, t).at;
const floorOf = (x) => {
  const cx = Math.max(RABBET[0][0], Math.min(RABBET.at(-1)[0], x));
  const i = Math.max(1, RABBET.findIndex((p) => p[0] >= cx));
  const [a, b] = [RABBET[i - 1], RABBET[i]];
  return lerp(a[1], b[1], (cx - a[0]) / (b[0] - a[0] || 1));
};
function skin(s, t) {
  const [a, b, c, d] = [on(EDGE, s), on(RABBET, s), on(POSTS, t), on(BOW, t)];
  const end = [EDGE[0], EDGE.at(-1), RABBET[0], RABBET.at(-1)];
  return [0, 1].map(
    (k) =>
      (1 - t) * a[k] +
      t * b[k] +
      (1 - s) * c[k] +
      s * d[k] -
      ((1 - s) * (1 - t) * end[0][k] +
        s * (1 - t) * end[1][k] +
        (1 - s) * t * end[2][k] +
        s * t * end[3][k]),
  );
}

// ---- Engraved notched museum title plaque (upper-left clear sky) ----
function titlePlaque() {
  const x = 58,
    y = 46,
    w = 372,
    h = 104,
    c = 9;
  const outer = [
    [x + c, y],
    [x + w - c, y],
    [x + w, y + c],
    [x + w, y + h - c],
    [x + w - c, y + h],
    [x + c, y + h],
    [x, y + h - c],
    [x, y + c],
  ];
  const d = 5;
  const inner = [
    [x + c + 2, y + d],
    [x + w - c - 2, y + d],
    [x + w - d, y + c + 2],
    [x + w - d, y + h - c - 2],
    [x + w - c - 2, y + h - d],
    [x + c + 2, y + h - d],
    [x + d, y + h - c - 2],
    [x + d, y + c + 2],
  ];
  const pins = [
    [x + c, y + c],
    [x + w - c, y + c],
    [x + w - c, y + h - c],
    [x + c, y + h - c],
  ].map(([px, py]) => diamond(px, py, 2.4, 2.4));

  return group(
    shape(outer, "cutaway", null, null),
    pen([...outer, outer[0]], 1.4, { press: [1, 1], curved: false }),
    pen([...inner, inner[0]], 0.65, { press: [1, 1], curved: false }),
    facet(joined(pins), PAL.brass, false),
    pen(
      [
        [x + 42, y + 52],
        [x + w - 42, y + 52],
      ],
      0.7,
      { press: [0.8, 0.8], curved: false },
    ),
  );
}

// ---- Smooth organic wave-hatched sea collar hugging the submerged hull ----
function waterlineEnvelope() {
  const bowW = cross(STEM, L.water);
  const topLeft = times(10, (i) => {
    const x = lerp(42, 190, i / 9);
    return [x, L.water + Math.sin(i * 1.1) * 2.0];
  });
  const topRight = times(10, (i) => {
    const x = lerp(bowW, 1358, i / 9);
    return [x, L.water + Math.sin(i * 1.1 + 0.8) * 2.0];
  });
  // Smooth organic underside curving gracefully beneath the hull with zero angular corners
  const belly = smooth(
    [
      [1358, L.water + 1],
      [1330, 646],
      [1264, 704],
      [1146, 756],
      [970, 788],
      [700, 798],
      [410, 788],
      [212, 754],
      [98, 696],
      [42, L.water + 1],
    ],
    16,
  );
  const seaPoly = [
    ...topLeft,
    [192, L.water + 4],
    [226, 696],
    ...RABBET.map(([x, y]) => [x, y + 14]),
    [1044, 744],
    [1128, 690],
    [1180, 628],
    ...topRight,
    ...belly.slice(1, -1),
  ];
  const deepWave = smooth(
    [
      [116, 668],
      [226, 728],
      [430, 770],
      [700, 780],
      [970, 772],
      [1158, 724],
      [1272, 658],
    ],
    18,
  );
  const crestLeft = curve((x) => L.water + Math.sin(x * 0.032) * 1.4, 38, 174, 14);
  const crestRight = curve((x) => L.water + Math.sin(x * 0.032) * 1.4, bowW + 2, 1362, 14);

  return group(
    shape(seaPoly, "water", null, "wave"),
    pen(deepWave, 0.75, { tint: PAL.waterMid, press: [0.6, 0.6] }),
    line(
      [
        [34, L.water],
        [1366, L.water],
      ],
      0.85,
      "guide",
    ),
    pen(crestLeft, 1.35, { press: [0.9, 0.9] }),
    pen(crestRight, 1.35, { press: [0.9, 0.9] }),
  );
}

// ---- Unified style-native architectural cutaway interior cavity & far-side ship frames ----
// Uses tint: null ("interior" + "cutaway") so Folio shows warm archival cream, Blueprint shows
// cohesive architectural navy (zero exterior-sky hole in the upper hold!), and Ink stays pure white,
// guaranteeing maximum typography contrast for every interior room label in all 3 styles.
const INSIDE = [
  [126, 538],
  [604, 538],
  [604, 474],
  [1202, 474],
  ...STEM.filter((p) => p[1] > 484),
  ...[...RABBET].reverse(),
  [192, 590],
  [150, 568],
];
function hullInterior() {
  const ribs = times(17, (i) => {
    const s = 0.09 + i * 0.05;
    const k = Math.max(0, (s - 0.62) / 0.38);
    const foot = times(6, (j) => {
      const p = skin(s, j / 5);
      return [p[0] - (j / 5) ** 2 * 24 * k, p[1]];
    });
    return [[foot[0][0] + 2, foot[0][0] < 640 ? 592 : 510], ...foot];
  });
  return group(
    shape(INSIDE, "interior", null, null),
    // Subtle architectural deck-planking horizontal line texture inside the lower hold wall
    shape(
      [
        [194, 512],
        [1204, 512],
        ...STEM.filter((p) => p[1] > 518),
        ...[...RABBET].reverse(),
      ],
      "interior",
      null,
      "horizontal",
    ),
    ribs.map((r) => pen(r, 3.8, { tint: PAL.oakMid, press: [1, 1], curved: false })),
  );
}

// ---- White topsides planking (style-native "cutaway" tint: null -> ivory in Folio,
// crisp blueprint blue in Blueprint so cabin titles pop in white, pure white in Ink!) ----
const STRAKE = [0, 0.14, 0.28, 0.42, 0.56, 0.7, 0.85, 1];
const rowAt = (k) => (x) => lerp(rail(x), low(x), STRAKE[k]);
const TOP = [
  [
    [590, 720],
    [826, 1240],
  ],
  [
    [598, 732],
    [816, 1240],
  ],
  [
    [586, 718],
    [830, 1240],
  ],
  [
    [602, 726],
    [822, 1240],
  ],
  [
    [592, 614],
    [1142, 1240],
  ],
  [
    [104, 636],
    [1152, 1240],
  ],
  [
    [104, 646],
    [1164, 1240],
  ],
];
function topsides() {
  const rnd = dice(41),
    planks = [],
    seams = [],
    butts = [],
    ends = [];
  TOP.forEach((runs, k) =>
    runs.forEach(([a, b]) => {
      const [top, bot] = [rowAt(k), rowAt(k + 1)];
      const edge = (y, x) => Math.min(cross(STEM, y), Math.max(k > 4 ? cross(COUNTER, y) : 0, x));
      const [ta, tb, ba, bb] = [edge(top(a), a), edge(top(b), b), edge(bot(a), a), edge(bot(b), b)];
      const n = Math.max(4, Math.round((b - a) / 48));
      const torn = (x) => (x > 104 && x < 1240 ? rnd(-4, 4) : 0);
      const [ja, jb] = [torn(a), torn(b)];
      const hi = curve(top, ta, tb, n);
      const lo = curve(bot, ba + ja, bb + jb, n);
      // Style-native cutaway fill (ivory-white #f8f0dc in Folio, deep blueprint #1f4d78 in Blueprint, #fff in Ink)
      planks.push(shape([...hi, ...[...lo].reverse()], "cutaway", null, null));
      seams.push(lo);
      for (let x = Math.max(a, 140) + rnd(70, 140); x < Math.min(b, 1212) - 42; x += rnd(120, 210)) {
        if (k < 4 || k > 5 || x > 640) butts.push([[x, top(x)], [x, bot(x)]]);
      }
      if (b < 1240) {
        ends.push(
          facet(
            [
              hi.at(-1),
              lo.at(-1),
              [lo.at(-1)[0] + 6, lo.at(-1)[1] - 1],
              [hi.at(-1)[0] + 6, hi.at(-1)[1] + 1.5],
            ],
            PAL.oakMid,
            false,
          ),
        );
      }
      if (a > 104) {
        ends.push(
          facet(
            [
              hi[0],
              lo[0],
              [lo[0][0] - 6, lo[0][1] - 1],
              [hi[0][0] - 6, hi[0][1] + 1.5],
            ],
            PAL.oakLit,
            false,
          ),
        );
      }
    }),
  );
  const sheer = curve(rail, 588, 1234, 18);
  return group(
    ends,
    planks,
    seams.map((l) => flat(l, 0.8)),
    strokes(butts, 0.65),
    flat(sheer, 1.8),
    flat(STEM, 2.0),
  );
}

// ---- Underwater planking, oak sternpost, continuous keel & rudder ----
const CUT = [
  [0.032, 0.968],
  [0.058, 0.98],
  [0.04, 0.96],
  [0.086, 0.965],
  [0.072, 0.945],
  [0.135, 0.95],
  [0.112, 0.962],
  [0.185, 0.982],
];
function bottom() {
  const rnd = dice(77),
    planks = [],
    seams = [],
    ends = [],
    N = CUT.length;
  CUT.forEach(([aft, fore], i) =>
    [
      [0, aft],
      [fore, 1],
    ].forEach(([s0, s1], side) => {
      const t0 = i / N,
        t1 = (i + 1) / N,
        jag = rnd(-0.005, 0.005),
        n = side ? 7 : 4;
      const hi = times(n + 1, (k) => skin(lerp(s0, s1, k / n), t0));
      const lo = times(n + 1, (k) => skin(lerp(s0 + (side ? jag : 0), s1 + (side ? 0 : jag), k / n), t1));
      const tone = mix(PAL.oakLit, PAL.oakMid, Math.min(1, t0 * 0.95 + rnd(0, 0.08)));
      planks.push(shape([...hi, ...[...lo].reverse()], "masonry", tone, null));
      seams.push(lo);
      const [p, q, d] = side ? [hi[0], lo[0], -5.5] : [hi.at(-1), lo.at(-1), 5.5];
      ends.push(facet([p, q, [q[0] + d, q[1]], [p[0] + d, p[1]]], PAL.oakDk, false));
    }),
  );
  const post = shape(
    [
      [180, 586],
      [194, 590],
      [231, 696],
      [216, 708],
    ],
    "foundation",
    PAL.oakMid,
    "diagonal",
  );
  const under = RABBET.map(([x, y], i) => [x, y + 12.5 - 2 * (i / (RABBET.length - 1))]);
  const keel = shape(
    [[214, 688], ...RABBET, [1030, 737], [1044, 736], [1016, 752], ...[...under].reverse(), [214, 705]],
    "foundation",
    PAL.oakMid,
    "diagonal",
  );
  return group(ends, planks, seams.map((l) => flat(l, 0.75)), post, keel, rudder());
}

function rudder() {
  return group(
    shape(
      [
        [166, 590],
        [178, 592],
        [215, 704],
        [212, 713],
        [176, 715],
        [160, 648],
      ],
      "masonry",
      PAL.oakMid,
      "horizontal",
    ),
    shape(
      [
        [146, 552],
        [163, 566],
        [178, 592],
        [166, 590],
      ],
      "cutaway",
      null,
      null,
    ),
    strokes(
      [
        [
          [161, 624],
          [189, 621],
        ],
        [
          [165, 662],
          [202, 657],
        ],
        [
          [173, 698],
          [213, 692],
        ],
      ],
      2.6,
    ),
    flat(
      [
        [179, 590],
        [217, 705],
      ],
      1.4,
    ),
  );
}

// ---- Standing rig, raked masts, furled gaff sails & twin spritsail yards ----
// All standing rigging uses style-native tintless pen ink so it reads crisply on Blueprint navy,
// Folio parchment, and monochrome Ink alike!
const GAFF = 0.86;
const MAIN = [
  [628, 476],
  [572, 16],
];
const FORE = [
  [956, 476],
  [1008, 16],
];
const SPRIT = [
  [1206, 440],
  [1354, 344],
];
const at = ([a, b], y) => lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1]));

function sailOn([x0, y0], [x1, y1], seed) {
  const rnd = dice(seed),
    n = 8,
    bump = (t) => (10 + 12 * t) * Math.min(1, (1 - t) * 9 + 0.42) + rnd(-1.2, 1.2),
    p = (t, d) => [lerp(x0, x1, t), lerp(y0, y1, t) - d];
  const top = times(2 * n + 1, (i) => {
    const t = i / (2 * n);
    return p(t, i % 2 ? bump(t) + 2.2 : bump(t) - 1.2);
  });
  const body = [...top, p(1, 1), p(0, 1)];
  const ties = times(n - 1, (i) => {
    const t = (i + 1) / n,
      [x, y] = p(t, bump(t) - 1);
    return [
      [x, y - 1],
      [x + 1.2, p(t, 0)[1] - 5.5],
      [x - 0.5, p(t, -5)[1]],
    ];
  });
  return group(
    soft(body, PAL.canvas, "masonry"),
    facet([p(0, bump(0) * 0.42), ...times(n, (i) => p((i + 1) / n, bump(i / n) * 0.4)), p(1, 0), p(0, 0)], PAL.canvasShd, false),
    shape([p(-0.02, -1), p(1, -1), p(1, -6.5), p(-0.02, -5.8)], "masonry", PAL.spar, null),
    strokes(ties, 1.2),
    shape([p(-0.03, 16), p(GAFF, 36), p(GAFF, 40.5), p(-0.03, 22)], "masonry", PAL.spar, null),
    strokes(
      [0.2, 0.5, 0.74].map((t) => {
        const d = 16.5 + 20 * (t / GAFF);
        return [p(t, d + 5.5), p(t + 0.004, bump(t) * 0.5)];
      }),
      1.2,
    ),
  );
}

function squareOn([x, y], half, seed) {
  const rnd = dice(seed),
    n = 5,
    [dx, dy] = [0.33, 0.944],
    p = (t, d) => [x + dx * half * t + dy * d, y + dy * half * t - dx * d],
    fat = (t) => 3 + 8.5 * Math.sqrt(1 - 0.94 * t * t) + rnd(-0.5, 0.5);
  const edge = times(2 * n + 1, (i) => {
    const t = -0.88 + (1.76 * i) / (2 * n);
    return p(t, fat(t) + (i % 2 ? 2 : -1));
  });
  const ties = times(n - 1, (i) => {
    const t = -0.88 + (1.76 * (i + 1)) / n;
    return [p(t, fat(t) - 1), p(t, -3.6)];
  });
  return group(
    soft([...edge, p(0.88, 0), p(-0.88, 0)], PAL.canvas, "masonry"),
    facet([p(-0.86, 4), p(0, 5.6), p(0.86, 4), p(0.88, 0), p(-0.88, 0)], PAL.canvasShd, false),
    shape([p(-1, 1.2), p(0, 2.3), p(1, 1.2), p(1, -1.2), p(0, -2.6), p(-1, -1.2)], "masonry", PAL.spar, null),
    strokes(ties, 1.2),
  );
}

function mast(pts, w) {
  const [a, b] = pts;
  const side = (d, e) => [
    [a[0] + d * w, a[1]],
    [b[0] + e * w, b[1]],
  ];
  return group(
    shape([...side(-0.5, -0.34), ...side(0.5, 0.34).reverse()], "masonry", PAL.spar, null),
    facet([...side(-0.5, -0.34), ...side(-0.1, -0.06).reverse()], PAL.sparShd, false),
    times(5, (i) => {
      const y = 412 - i * 82,
        x = at(pts, y);
      return flat(
        [
          [x - w * 0.52, y + 0.5],
          [x + w * 0.52, y - 0.5],
        ],
        2.0,
      );
    }),
  );
}

function shrouds(pts, spread) {
  const y0 = rail(pts[0][0]) - 2,
    top = [at(pts, 46), 46],
    feet = spread.map((d) => [pts[0][0] + d, y0]);
  const rat = [];
  for (let y = y0 - 18; y > 96; y -= 18) {
    const xs = feet.map((f) => lerp(f[0], top[0], (y - y0) / (top[1] - y0)));
    rat.push([
      [Math.min(...xs), y],
      [Math.max(...xs), y],
    ]);
  }
  return group(
    strokes(
      feet.map((f) => [f, top]),
      1.15,
    ),
    strokes(rat, 0.7),
    feet.map((f) => shape(ring(f[0], f[1] - 3, 2.5, 2.5, 8), "metal", PAL.ironDk, null)),
  );
}

function rig() {
  const [a, b] = SPRIT,
    tip = [1352, 346];
  const stays = [
    [
      [1002, 48],
      [1348, 348],
    ],
    [
      [1000, 62],
      [1296, 382],
    ],
    [
      [996, 86],
      [1254, 412],
    ],
    [
      [576, 48],
      [112, 364],
    ],
    [
      [578, 56],
      [996, 78],
    ],
  ];
  const yards = [
    [0.44, 46, 9],
    [0.82, 32, 4],
  ].map(([t, half, seed]) => {
    const pt = [lerp(a[0], b[0], t) + 3.2, lerp(a[1], b[1], t) + 7.5];
    return {
      at: pt,
      half,
      seed,
      arms: [-1, 1].map((k) => [pt[0] + 0.33 * half * k, pt[1] + 0.944 * half * k]),
    };
  });
  const slings = yards.flatMap(({ arms }, i) =>
    arms.map((q) => [q, [lerp(a[0], b[0], i ? 0.98 : 0.72), lerp(a[1], b[1], i ? 0.98 : 0.72)]]),
  );
  const lifts = [
    [
      [592, 162],
      [124, 266],
    ],
    [
      [990, 162],
      [676, 288],
    ],
    [
      [594, 192],
      [340, 270],
    ],
    [
      [987, 192],
      [804, 286],
    ],
  ];
  return group(
    strokes(stays, 1.15),
    strokes(lifts, 0.85),
    shrouds(MAIN, [-34, -14, 34, 56]),
    shrouds(FORE, [-44, -22, 26, 50]),
    mast(MAIN, 18),
    mast(FORE, 17),
    shape(
      [
        [a[0], a[1] - 8.5],
        [tip[0], tip[1] - 2.8],
        [tip[0], tip[1] + 2.2],
        [a[0] + 4, a[1] + 8.5],
      ],
      "masonry",
      PAL.spar,
      null,
    ),
    facet(
      [
        [a[0], a[1] + 1],
        [tip[0], tip[1]],
        [tip[0], tip[1] + 2.2],
        [a[0] + 4, a[1] + 8.5],
      ],
      PAL.sparShd,
      false,
    ),
    flat(
      [
        [1216, 522],
        [1348, 350],
      ],
      1.2,
    ),
    strokes(slings, 0.9),
    yards.map((q) => squareOn(q.at, q.half, q.seed)),
    sailOn([598, 290], [116, 266], 3),
    sailOn([970, 302], [666, 288], 8),
  );
}

module.exports = {
  L,
  PAL,
  MAIN,
  FORE,
  at,
  mix,
  flat,
  curve,
  rail,
  deck,
  low,
  rowAt,
  skin,
  floorOf,
  titlePlaque,
  waterlineEnvelope,
  hullInterior,
  topsides,
  bottom,
  rig,
};
