// Painted illuminated chiaroscuro dual-axis scene for solar-new-sun-loops (standard 3).
//
// Holds ONLY pure visual geometry aligned deterministically to new-sun-loops-way.js:
//   - Five cohesive Solar Cycle atmospheric strata rising from Primeval Stone Town
//     and Typhon's Empire through the Dying Commonwealth and Briah/Yesod to Ushas's shore
//   - Calm two-axis architectural grid (reading order X x Urth's deep ages Y)
//   - Framed dashed speculative inset box for the hypothesized earlier clawless cycle
//     (Mausoleum with rose/fountain/flying ship, hollow First Severian, three-legged Triskele)
//   - Sculpted New Sun landmarks anchored directly to their own dots & cast.js figures/roundels
//   - Confirmed solid physical loops vs unmistakable dashed/dotted open & future-corridor arcs
//   - Per-tour and per-stop K.belongs() wrappers so choosing any loop tour or stepping
//     through stops lights each scene and arc cleanly on desktop and 390px phone.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const { person, roundel, triskele, PALETTE } = require("./cast");
const W = require("./new-sun-loops-way");

const { group, belongs, place, times, dice, dist, smooth, ribbon, box } = K;
const { facet, soft, shadow, glow, pen, strokes, joined } = P;

// ── Five Cohesive Solar Cycle Pigment Families ──
const C = {
  // 1. Old Sun crimson-vermilion & Urth terracotta
  red: "#b83a24",
  redLit: "#e06d42",
  oldSun: "#c44e32",
  oldSunGlow: "#e89b6e",
  terracotta: "#7a4432",
  // 2. Briah indigo, Brook Madregot silver-azure & Ushas sea-teal
  briahTop: "#16263d",
  briahBot: "#243b57",
  brook: "#3e9cc2",
  brookLit: "#9ee2f5",
  ushasSea: "#1d586e",
  ushasLit: "#5ba4b8",
  juturna: "#2a8b82",
  juturnaLit: "#7ad0c4",
  // 3. Sovereign gold, New Sun white-gold & Primeval solar ochre
  gold: PALETTE.GOLD,
  goldLit: PALETTE.GOLD_LIGHT,
  goldDeep: "#9e6b1e",
  amber: "#d47e28",
  newSun: "#fae4a2",
  cream: "#f6ead0",
  // 4. Dusk Commonwealth parchment & stone
  skyCream: "#f3e5c6",
  skyWarm: "#ead4ab",
  commTop: "#ebd8b5",
  commBot: "#d9bc90",
  stone: "#b69c74",
  stoneDark: "#6a523c",
  // 5. Primeval basalt, speculative inset slate, fuligin & deep archival ink
  typhonTop: "#54382c",
  typhonBot: "#3f2720",
  primevalTop: "#38231c",
  primevalBot: "#241612",
  insetFill: "#231e2c",
  insetInner: "#2d2638",
  fuligin: "#181520",
  ink: "#261a14",
  grid: "#8a7052",
  emerald: "#32885c",
  emeraldLit: "#78cba0",
};

const disc = (x, y, r, tint, n = 16) => soft(P.circle(x, y, r, n), tint);
const star = (x, y, r, tint = C.goldLit) => facet(P.star(x, y, 4, r, r * 0.36), tint, false);
const HEAD = [[6.2, 0], [-3.8, -4.5], [-1.0, 0], [-3.8, 4.5]];

// Dashed stroke ribbon builder (with optional fading/feathered end for open hypotheses)
function strokesOf(points, on = 14, off = 9) {
  const out = [];
  let run = [], d = 0;
  smooth(points, 3).forEach((p, i, all) => {
    if (i) d += dist(all[i - 1], p);
    if (d % (on + off) < on) run.push(p);
    else if (run.length) {
      out.push(run);
      run = [];
    }
  });
  return [...out, run]
    .filter((q) => q.length > 1)
    .map((q) => [q[0], q[q.length >> 1], q.at(-1)]);
}

function dashes(runs, w, tint, openEnd = false) {
  if (!runs.length) return group();
  return facet(
    joined(
      runs.map((q, i) =>
        ribbon(q, w * (openEnd ? Math.min(1, 0.22 + (runs.length - 1 - i) * 0.14) : 1)),
      ),
    ),
    tint,
    false,
  );
}

// Hollow open outline of a cast figure (exact silhouette perimeter, empty inside)
function hollowOutline(part, { w = 2.0, tint = C.redLit, dashed = true, on = 10, off = 5 } = {}) {
  const bodies = part.structures
    .filter((s) => !["shade", "glow"].includes(s.kind))
    .map((s) => (s.soft ? smooth([...s.points, s.points[0]], 3) : s.points));
  const all = bodies.flat();
  if (!all.length) return group();
  const g = 0.65;
  const x0 = Math.min(...all.map((p) => p[0])) - 2;
  const y0 = Math.min(...all.map((p) => p[1])) - 2;
  const nx = Math.ceil((Math.max(...all.map((p) => p[0])) - x0) / g) + 3;
  const ny = Math.ceil((Math.max(...all.map((p) => p[1])) - y0) / g) + 3;
  const onGrid = new Uint8Array(nx * ny);
  for (const b of bodies) {
    for (let j = 0; j < ny; j++) {
      const y = y0 + j * g, cuts = [];
      b.forEach((p, i) => {
        const q = b[(i + 1) % b.length];
        if (p[1] > y !== q[1] > y) cuts.push(p[0] + ((y - p[1]) * (q[0] - p[0])) / (q[1] - p[1]));
      });
      cuts.sort((a, z) => a - z);
      for (let k = 0; k + 1 < cuts.length; k += 2) {
        for (let i = Math.max(0, Math.ceil((cuts[k] - x0) / g)); i <= (cuts[k + 1] - x0) / g; i++) {
          onGrid[j * nx + i] = 1;
        }
      }
    }
  }
  const is = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny && onGrid[j * nx + i];
  const next = new Map();
  const key = (i, j) => j * (nx + 1) + i;
  const add = (a, b) => next.set(a, [...(next.get(a) || []), b]);
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      if (!is(i, j)) continue;
      if (!is(i, j - 1)) add(key(i, j), key(i + 1, j));
      if (!is(i + 1, j)) add(key(i + 1, j), key(i + 1, j + 1));
      if (!is(i, j + 1)) add(key(i + 1, j + 1), key(i, j + 1));
      if (!is(i - 1, j)) add(key(i, j + 1), key(i, j));
    }
  }
  let way = [];
  for (const start of [...next.keys()].sort((a, b) => a - b)) {
    while (next.get(start)?.length) {
      const loop = [];
      for (let at = start; next.get(at)?.length;) {
        loop.push([x0 + ((at % (nx + 1)) - 0.5) * g, y0 + (Math.floor(at / (nx + 1)) - 0.5) * g]);
        at = next.get(at).pop();
        if (at === start) break;
      }
      if (loop.length > way.length) way = loop;
    }
  }
  for (let k = 0; k < 3; k++) {
    way = way.map((p, i) => {
      const a = way[(i + way.length - 1) % way.length];
      const b = way[(i + 1) % way.length];
      return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4];
    });
  }
  way = way.filter((_, i) => i % 4 === 0);
  if (way.length < 4) return group();
  if (dashed) return dashes(strokesOf([...way, way[0]], on, off), w, tint, false);
  const m = way.length >> 1;
  return facet(joined([way.slice(0, m + 1), [...way.slice(m), way[0], way[1]]].map((q) => ribbon(q, w))), tint, false);
}

// ── 1. Five Atmospheric Strata (bottom -> top: Primeval, Typhon, Commonwealth, Briah/Yesod, Ushas) ──
function strata() {
  const rnd = dice(97);
  const wave = (y, amp, seed) => {
    const r = dice(seed);
    return smooth(
      times(15, (i) => [i * 100, y + Math.sin(i * 0.85 + seed) * amp + r(-1.5, 1.5)]),
      18,
    );
  };
  const topBriah = wave(244, 4.5, 11);
  const topComm = wave(358, 4.5, 19);
  const topTyphon = wave(668, 5.5, 29);
  const topPrimeval = wave(796, 5.0, 43);

  // Subtle distant northern hills along the middle Commonwealth horizon
  const distantHills = smooth(
    [[70, 560], [210, 540], [360, 548], [520, 526], [680, 540], [840, 518], [1020, 534], [1200, 528], [1400, 546]],
    20,
  );

  // Ushas Flood ocean swelling across far upper-right (kept cleanly below Mausoleum Threshold,
  // Cenotaph, and Corridors Return to Ushas so EVERY upper-right label sits on bright uniform sky!)
  const ushasSwell = smooth(
    [[1088, 246], [1142, 224], [1208, 206], [1282, 198], [1346, 186], [1400, 178]],
    14,
  );
  const ushasDeep = smooth(
    [[1114, 246], [1182, 232], [1258, 220], [1338, 212], [1400, 206]],
    14,
  );
  // Coastal promontory bluff for Ushas's bower (top right)
  const shoreBeach = smooth([[1322, 122], [1346, 114], [1374, 114], [1400, 122]], 8);

  // Subtle submerged spires of drowned Nessus beneath Ushas's waters (x = 1152..1260)
  const drownedSpires = [
    [[1156, 244], [1160, 214], [1164, 244]],
    [[1168, 244], [1173, 204], [1178, 244]],
    [[1218, 244], [1223, 206], [1228, 244]],
    [[1232, 244], [1236, 218], [1240, 244]],
  ].map((pts) => facet(pts, "#153d4e", false));

  // Starfield twinkles across Briah & Yesod band (y = 252..350), strictly excluding all Briah labels!
  const stars = [];
  for (let k = 0; k < 44; k++) {
    const sx = rnd(70, 1360), sy = rnd(252, 350);
    if (sx > 64 && sx < 248 && sy > 256 && sy < 308) continue; // BRIAH & YESOD
    if (sx > 768 && sx < 1036 && sy > 250 && sy < 346) continue; // Starship / Trial / Tender Past Dis
    stars.push(P.diamond(sx, sy, rnd(1.1, 2.2), rnd(1.1, 2.2)));
  }

  // New Sun dawn burst cleanly at (1062, 74) — luminous and clear of EVERY label and corridor arc!
  const newSunBurst = group(
    glow(P.circle(1062, 74, 104, 22), C.newSun),
    glow(P.circle(1062, 74, 52, 18), C.goldLit),
    disc(1062, 74, 18, "#fff8dc", 20),
    strokes(
      times(14, (i) => {
        const a = (i * 360) / 14;
        return [P.polar(1062, 74, 22, a), P.polar(1062, 74, i % 2 ? 37 : 29, a)];
      }),
      1.1,
      C.goldLit,
    ),
  );

  // Dying red Old Sun with dark worm-core in upper-left Commonwealth sky (clear of all labels!)
  const dyingSun = group(
    glow(P.circle(272, 434, 48, 20), C.oldSunGlow),
    disc(272, 434, 19, C.oldSun, 20),
    disc(269, 431, 13.0, C.redLit, 16),
    disc(272, 434, 7.0, C.fuligin, 14),
  );

  // Undimmed Old Sun shining above primeval Stone Town
  const primevalSun = group(
    glow(P.circle(1254, 818, 46, 18), C.goldLit),
    disc(1254, 818, 12.5, C.gold, 18),
    disc(1252, 816, 8.5, C.newSun, 14),
  );

  return group(
    // Top band: calm luminous dawn sky (clean across parchment, relief, and ink!)
    S.atmosphere([C.skyCream, C.skyWarm, "#e4c99e", "#d6b889"], { box: [0, 0, 1400, 256], seed: 3, drift: 6 }),
    newSunBurst,
    facet([...ushasSwell, [1400, 252], [1088, 252]], C.ushasLit, false),
    facet([...ushasDeep, [1400, 252], [1114, 252]], C.ushasSea, false),
    ...drownedSpires,
    strokes(
      times(12, () => {
        const x = rnd(1126, 1348), y = rnd(192, 238);
        return [[x, y], [x + rnd(16, 34), y + rnd(-1, 1)]];
      }),
      1.1,
      C.brookLit,
    ),
    facet([...shoreBeach, [1400, 130], [1322, 130]], "#d9c294", false),

    // Upper-mid band: Briah & Yesod celestial indigo outside linear time
    facet([...topBriah, [1400, 368], [0, 368]], C.briahTop, false),
    facet([...wave(306, 3.8, 15), [1400, 368], [0, 368]], C.briahBot, false),
    facet(joined(stars), C.cream, false),
    pen(topBriah, 1.5, { tint: C.gold, press: [1, 1] }),

    // Middle band: Late Commonwealth dusk parchment with gentle distant hills
    facet([...topComm, [1400, 678], [0, 678]], C.commTop, false),
    facet([...distantHills, [1400, 678], [70, 678]], "#e1c89d", false),
    facet([...wave(574, 5, 23), [1400, 678], [0, 678]], C.commBot, false),
    dyingSun,
    pen(topComm, 1.4, { tint: C.goldDeep, press: [1, 1] }),

    // Lower-mid band: Deep Time — Typhon's Volcanic Empire
    facet([...topTyphon, [1400, 804], [0, 804]], C.typhonTop, false),
    facet([...wave(738, 5, 33), [1400, 804], [0, 804]], C.typhonBot, false),
    shadow([...topTyphon, ...[...topTyphon].reverse().map(([x, y]) => [x, y + 12])], false),
    pen(topTyphon, 1.5, { tint: C.amber, press: [1, 1] }),

    // Bottom band: Primeval Stone Town antiquity under undimmed Old Sun
    facet([...topPrimeval, [1400, 960], [0, 960]], C.primevalTop, false),
    facet([...wave(858, 4.5, 47), [1400, 960], [0, 960]], C.primevalBot, false),
    primevalSun,
    pen(topPrimeval, 1.3, { tint: C.goldDeep, press: [1, 1] }),

    // Quiet archival footer plinth for bottom Reading Order axis (y = 904..958)
    facet(box(0, 904, 1400, 56), "#1d1310", false),
    strokes([[[24, 904], [1376, 904]]], 1.2, C.goldDeep),
  );
}

// ── 2. Calm Two-Axis Architectural Grid (Reading Order X x Urth's Deep Ages Y) ──
function axisGrid() {
  const { books, ages, left, right, top, bottom } = W.GRID;
  const colLines = books.slice(1).map((b) => [[b.x0, top + 10], [b.x0, bottom]]);
  const ticks = books.flatMap((b) => [
    [[b.x0, bottom], [b.x0, bottom + 9]],
    [[b.x1, bottom], [b.x1, bottom + 9]],
  ]);
  const ageTicks = ages.map((a) => [[left - 8, a.y0], [left, a.y0]]);
  const upArrow = facet([[left, top - 2], [left - 4, top + 8], [left + 4, top + 8]], C.goldDeep, false);
  const rightArrow = facet([[right + 4, bottom], [right - 6, bottom - 4], [right - 6, bottom + 4]], C.gold, false);

  return group(
    strokes(colLines, 0.75, C.grid),
    strokes([[[left, top + 4], [left, bottom]]], 1.2, C.goldDeep),
    strokes(ageTicks, 1.1, C.goldDeep),
    strokes(ticks, 1.0, C.gold),
    upArrow,
    rightArrow,
  );
}

// ── 3. Framed Speculative Inset Panel (Earlier Clawless Cycle, Crisp 90-deg Dashed Frame) ──
function dashedEdge(a, b, on = 9, off = 6) {
  const len = dist(a, b);
  const out = [];
  for (let d = 0; d < len; d += on + off) {
    const t0 = d / len;
    const t1 = Math.min(len, d + on) / len;
    if (t1 - t0 > 0.005) {
      out.push([
        [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0],
        [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1],
      ]);
    }
  }
  return out;
}

function firstSeverianInsetFrame() {
  const { x0, y0, x1, y1 } = W.FIRST_INSET;
  const edgeDashes = [
    ...dashedEdge([x0, y0], [x1, y0]),
    ...dashedEdge([x1, y0], [x1, y1]),
    ...dashedEdge([x1, y1], [x0, y1]),
    ...dashedEdge([x0, y1], [x0, y0]),
  ];
  return group(
    shadow(box(x0 + 5, y0 + 5, x1 - x0, y1 - y0), false),
    facet(box(x0, y0, x1 - x0, y1 - y0), C.insetFill, false),
    facet(box(x0 + 6, y0 + 28, x1 - x0 - 12, y1 - y0 - 34), C.insetInner, false),
    strokes([[[x0 + 10, y0 + 28], [x1 - 10, y0 + 28]]], 0.9, C.goldDeep),
    strokes(edgeDashes, 2.2, C.redLit),
  );
}

// ── 4. Sculpted Landmarks & cast.js Figures (anchored directly to their own dots!) ──
function mausoleum(x, y) {
  return group(
    glow(P.circle(x, y - 34, 46, 16), C.amber),
    facet([[x - 38, y], [x - 34, y - 6], [x + 34, y - 6], [x + 38, y]], C.stoneDark, false),
    facet([[x - 32, y - 6], [x - 32, y - 46], [x, y - 62], [x + 32, y - 46], [x + 32, y - 6]], C.stone, false),
    shadow([[x, y - 62], [x + 32, y - 46], [x + 32, y - 6], [x, y - 6]], false),
    facet([[x - 38, y - 45], [x, y - 66], [x + 38, y - 45], [x + 32, y - 42], [x, y - 59], [x - 32, y - 42]], C.stoneDark, false),
    facet([[x - 12, y - 6], [x - 12, y - 33], [x + 12, y - 33], [x + 12, y - 6]], C.fuligin, false),
    facet([[x - 12, y - 6], [x - 4, y - 10], [x - 4, y - 31], [x - 12, y - 33]], C.goldDeep, false),
    disc(x + 5, y - 11, 2.2, C.goldLit, 10),
    facet(box(x + 17, y - 33, 6, 14), C.fuligin, false),
    strokes([[[x + 20, y - 33], [x + 20, y - 19]]], 1.0, C.stone),
    facet(box(x - 16, y - 44, 32, 9), C.goldDeep, false),
    disc(x - 9, y - 39.5, 2.5, C.redLit, 10),
    strokes([[[x, y - 36], [x, y - 43]], [[x - 3, y - 41], [x + 3, y - 41]]], 0.9, C.brookLit),
    facet([[x + 6, y - 39.5], [x + 10, y - 42.5], [x + 14, y - 39.5], [x + 10, y - 37.5]], C.goldLit, false),
    strokes([[[x - 44, y], [x + 44, y]]], 1.3, C.stoneDark),
  );
}

function matachinSilhouette(x, y) {
  const spire = (sx, h, w) => [
    facet([[sx - w * 0.5, y], [sx - w * 0.36, y - h * 0.78], [sx, y - h], [sx + w * 0.36, y - h * 0.78], [sx + w * 0.5, y]], C.fuligin, false),
    facet([[sx - w * 0.68, y], [sx - w * 0.38, y - h * 0.34], [sx - w * 0.25, y]], C.terracotta, false),
    facet([[sx + w * 0.68, y], [sx + w * 0.38, y - h * 0.34], [sx + w * 0.25, y]], C.terracotta, false),
  ];
  return group(spire(x - 14, 42, 9), spire(x, 56, 12), spire(x + 14, 34, 8));
}

function clerestoryDesk(x, y) {
  // Grounded House Absolute clerestory alcove right beside Autarch Completes Memoir:
  // solid stepped stone terrace plinth + arched clerestory window + seated Autarch + welded lead coffer
  return group(
    glow(P.circle(x + 6, y - 26, 32, 16), C.goldLit),
    // Grounded carved stone floor terrace plinth so the vignette never floats!
    facet([[x - 36, y + 6], [x - 30, y], [x + 64, y], [x + 70, y + 6]], C.stoneDark, false),
    facet(box(x - 32, y - 2, 98, 4), C.stone, false),
    // Tall arched clerestory window
    facet([...K.arc(x + 6, y - 36, 22, 20, 180, 360, 12), [x + 28, y - 2], [x - 16, y - 2]], C.stone, false),
    facet([...K.arc(x + 6, y - 34, 17, 15, 180, 360, 10), [x + 23, y - 5], [x - 11, y - 5]], C.briahBot, false),
    // Seated Autarch Severian writing at desk
    person("severian", { state: "autarch", x: x - 14, y: y - 2, scale: 0.48, pose: "sit", seat: 13 }),
    // Writing desk, open manuscript pages, glowing taper, and welded lead coffer
    facet(box(x - 2, y - 20, 38, 4.2), C.stoneDark, false),
    strokes([[[x + 2, y - 16], [x + 2, y - 2]], [[x + 32, y - 16], [x + 32, y - 2]]], 2.6, C.stoneDark),
    facet([[x + 4, y - 21], [x + 18, y - 21], [x + 20, y - 24], [x + 6, y - 24]], C.cream, false),
    facet(box(x + 23, y - 28, 2.8, 8), C.cream, false),
    soft(P.flame(x + 24.4, y - 28, 3.4, 7.5, 0), C.newSun),
    // Welded lead coffer resting cleanly on the stone floor beside desk
    facet(box(x + 40, y - 13, 17, 11), "#585c66", false),
    facet(box(x + 39, y - 15, 19, 3.2), "#7c828f", false),
    strokes([[[x + 44, y - 13], [x + 44, y - 2]], [[x + 53, y - 13], [x + 53, y - 2]]], 1.0, C.ink),
  );
}

function tzadkielShip(x, y, scale = 1) {
  const sailUp = smooth([[-28, -2], [-18, -28], [2, -36], [22, -22], [11, -2]], 4);
  const sailLo = smooth([[-20, 2], [-10, 24], [8, 28], [18, 15], [8, 2]], 4);
  const sailFore = smooth([[10, -2], [22, -20], [38, -5], [22, 2]], 4);
  const hull = [[-34, 0], [-14, -4], [22, -3], [36, 0], [22, 3], [-14, 4]];
  return place(
    group(
      glow(P.circle(2, 0, 36, 18), C.goldLit),
      soft(sailUp, "#f8e8be"),
      soft(sailLo, "#d9c28a"),
      soft(sailFore, "#fff6da"),
      facet(hull, C.goldDeep, false),
      strokes(
        [[[-5, -34], [-5, 26]], [[10, -2], [24, -18]], [[-34, 0], [36, 0]], [[-28, -2], [2, -36]]],
        1.0,
        C.gold,
      ),
      star(38, 0, 4.2, "#fff8e0"),
      star(-36, 0, 2.8, C.brookLit),
    ),
    x,
    y,
    { scale },
  );
}

function mountTyphon(x, y) {
  // Compact volcanic massif peaking cleanly below y = 716 so Ymar's off-path spur is 100% unobstructed!
  const massif = smooth(
    [[x - 54, y], [x - 36, y - 22], [x - 16, y - 40], [x, y - 36], [x + 16, y - 42], [x + 36, y - 22], [x + 50, y]],
    8,
  );
  const shadeFace = [[x - 2, y - 38], [x + 16, y - 42], [x + 36, y - 22], [x + 50, y], [x, y]];
  const crag = [[x - 36, y], [x - 20, y - 26], [x - 6, y - 16], [x + 10, y - 28], [x + 24, y]];
  return group(
    glow(P.circle(x + 12, y - 24, 34, 16), C.amber),
    facet(massif, "#764f3e", false),
    shadow(shadeFace, false),
    facet(crag, "#5e3d2f", false),
    strokes([[[x - 18, y - 30], [x - 8, y - 30]], [[x + 6, y - 32], [x + 16, y - 32]]], 1.0, C.gold),
    // Glowing black rose thorn in crimson-gold radiance right at Mount Typhon
    glow(P.circle(x + 16, y - 18, 16, 14), C.redLit),
    facet([[x + 12, y - 12], [x + 17, y - 27], [x + 21, y - 13], [x + 16, y - 10]], C.fuligin, false),
    pen([[x + 17, y - 27], [x + 16, y - 10]], 1.3, { tint: C.goldLit, press: [1, 1] }),
  );
}

function stoneTownTemple(x, y) {
  return group(
    facet([[x - 42, y], [x - 36, y - 13], [x + 36, y - 13], [x + 42, y]], C.stone, false),
    facet([[x - 30, y - 13], [x - 25, y - 26], [x + 25, y - 26], [x + 30, y - 13]], "#9a7d58", false),
    facet([[x - 20, y - 26], [x - 15, y - 38], [x + 15, y - 38], [x + 20, y - 26]], C.terracotta, false),
    shadow([[x, y - 38], [x + 15, y - 38], [x + 42, y], [x, y]], false),
    facet([[x - 6, y], [x - 6, y - 17], [x + 6, y - 17], [x + 6, y]], C.fuligin, false),
    strokes([[[x - 9, y], [x - 9, y - 38]], [[x + 9, y], [x + 9, y - 38]]], 0.85, C.cream),
  );
}

function stoneTownRuin(x, y) {
  // Broken pampas columns & golden séance flame sitting directly atop Stone Town Ruin Séance dot!
  return group(
    glow(P.circle(x, y - 14, 22, 14), C.goldLit),
    facet(box(x - 16, y - 22, 5, 22), C.stone, false),
    facet(box(x - 8, y - 15, 5, 15), C.stoneDark, false),
    facet(box(x + 9, y - 24, 5, 24), C.stone, false),
    facet([[x - 19, y - 22], [x - 5, y - 22], [x - 7, y - 19], [x - 19, y - 19]], C.stoneDark, false),
    soft(P.flame(x, y - 4, 9, 20, -1), C.amber),
    soft(P.flame(x, y - 4, 4.5, 11, 0), C.newSun),
  );
}

function corridorsPortal(x, y) {
  // Angled emerald-gold flashing tunnel portal directly on Green Man Departs Corridors dot!
  return place(
    group(
      glow(P.circle(0, 0, 18, 14), C.emeraldLit),
      facet(P.ellipse(0, 0, 7.5, 13.5, 14), C.emerald, false),
      facet(P.ellipse(0, 0, 4.4, 9.2, 12), C.fuligin, false),
      facet(P.ellipse(0, 0, 2.0, 5.2, 10), C.cream, false),
    ),
    x,
    y,
    { turn: 24 },
  );
}

function ushasBower(x, y) {
  const arch = smooth([[x - 17, y], [x - 15, y - 21], [x, y - 28], [x + 15, y - 21], [x + 17, y]], 5);
  return group(
    glow(P.circle(x, y - 14, 24, 14), C.newSun),
    facet([...arch, [x + 17, y], [x - 17, y]], C.emerald, false),
    facet([[x - 10, y], [x - 9, y - 15], [x, y - 20], [x + 9, y - 15], [x + 10, y]], C.ink, false),
    disc(x - 10, y - 18, 2.2, C.goldLit, 8),
    disc(x + 2, y - 24, 2.2, C.cream, 8),
    disc(x + 11, y - 16, 2.2, C.redLit, 8),
    disc(x - 12, y - 7, 2.0, C.cream, 8),
  );
}

function eataSkiff(x, y) {
  return group(
    soft([[x - 18, y - 2], [x - 12, y + 4], [x + 12, y + 4], [x + 18, y - 2], [x + 10, y], [x - 10, y]], "#785236"),
    strokes([[[x - 6, y], [x - 14, y + 7]], [[x + 6, y], [x + 14, y + 7]]], 1.1, C.stone),
  );
}

function saltusTent(x, y) {
  return group(
    facet([[x - 14, y], [x - 12, y - 14], [x, y - 23], [x + 12, y - 14], [x + 14, y]], "#8a362a", false),
    facet([[x - 6, y], [x - 5, y - 14], [x, y - 23], [x + 5, y - 14], [x + 6, y]], C.cream, false),
    facet([[x - 3.5, y], [x - 3.5, y - 11], [x + 3.5, y - 11], [x + 3.5, y]], C.fuligin, false),
    disc(x, y - 8, 2.2, C.emerald, 10),
    facet(box(x - 1.8, y - 6.5, 3.6, 6.5), C.emerald, false),
  );
}

function baldandersCastle(x, y) {
  // Compact Castle + shattered sapphire & lightning spark directly atop Baldanders's Castle dot!
  return group(
    facet(box(x - 13, y - 18, 26, 18), C.stoneDark, false),
    facet(box(x - 15, y - 28, 8, 28), C.fuligin, false),
    facet(box(x + 7, y - 25, 8, 25), C.fuligin, false),
    glow(P.circle(x, y - 16, 12, 12), C.brookLit),
    star(x, y - 16, 5.2, C.brookLit),
    soft(P.flame(x + 4, y - 19, 3.8, 9.5, 0.5), C.amber),
    facet([[x - 2, y - 13], [x + 1, y - 20], [x + 3, y - 13]], C.fuligin, false),
  );
}

function cenotaph(x, y) {
  return group(
    glow(P.circle(x, y - 18, 20, 14), C.brookLit),
    facet([[x - 13, y], [x - 10, y - 5], [x + 10, y - 5], [x + 13, y]], C.ushasSea, false),
    facet([[x - 6.5, y - 5], [x - 4.5, y - 32], [x, y - 38], [x + 4.5, y - 32], [x + 6.5, y - 5]], C.ushasLit, false),
    shadow([[x, y - 38], [x + 4.5, y - 32], [x + 6.5, y - 5], [x, y - 5]], false),
  );
}

function vignettes(showEvent, showStop) {
  return group(
    // Framed Speculative Inset Panel (Earlier Clawless Cycle: Mausoleum + Hollow First Severian + Triskele)
    showStop(
      ["lp-first/triskele", "lp-first/coin", "lp-first/deduction"],
      firstSeverianInsetFrame(),
      mausoleum(402, 848),
      hollowOutline(
        person("severian", { state: "journeyman", hold: null, x: 332, y: 848, scale: 0.70 }),
        { w: 2.1, tint: C.redLit, dashed: true, on: 10, off: 5 },
      ),
      glow(P.circle(470, 836, 18, 14), C.goldLit),
      triskele({ pose: "walk", x: 470, y: 848, scale: 0.42 }),
    ),

    // Boyhood Severian & Matachin Tower at start of diagonal (Shadow Ch. 1, on dot [126, 586])
    showEvent(
      ["sc-necropolis", "sc-triskele-valeria"],
      matachinSilhouette(102, 584),
      person("severian", { state: "journeyman", pose: "walk", x: 84, y: 586, scale: 0.46 }),
    ),

    // Botanic Gardens Claw radiance ON dot [290, 538]
    showStop(
      ["lp-claw/dorcas"],
      glow(P.circle(290, 538, 22, 16), C.goldLit),
      star(290, 538, 8.5, C.newSun),
    ),

    // Saltus Fair tent directly ON Chained Green Man dot [404, 510]
    showStop(["lp-first/greenman"], saltusTent(404, 508)),

    // Burning Stone Town Ruin directly ON Stone Town Ruin Séance dot [462, 494]
    showStop(["lp-stone/seance"], stoneTownRuin(462, 490)),

    // Golden séance radiance directly ON Rebuilt Stone Town and Apu-Punchau dot [520, 478]
    showStop(
      ["lp-stone/seance"],
      glow(P.circle(520, 478, 18, 14), C.goldLit),
      star(520, 478, 7.0, C.newSun),
    ),

    // Baldanders's Castle & shattered sapphire spark directly ON dot [584, 462]
    showStop(["lp-claw/castle"], baldandersCastle(586, 458)),

    // Angled Corridors of Time portal directly ON Green Man Departs Corridors dot [642, 446]
    showEvent(["ca-the-green-man-departs-down"], corridorsPortal(654, 440)),

    // Gold chrisos glint directly ON Reclaiming Vodalus's Coin dot [694, 430]
    showStop(
      ["lp-first/coin"],
      glow(P.circle(694, 430, 14, 12), C.goldLit),
      disc(694, 418, 4.0, C.gold, 12),
      disc(693, 417, 2.2, C.newSun, 10),
    ),

    // Grounded Clerestory Desk + Seated Autarch + Lead Coffer right beside Autarch Completes Memoir!
    showEvent(
      ["sc-autarch-memoir", "ca-deductions-on-the-first-severian", "ca-reclaiming-vodaluss-coin-in-the"],
      clerestoryDesk(880, 482),
    ),

    // Tzadkiel's luminous solar-sailed starship & Tzadkiel angel roundel cleanly inside Briah/Yesod band
    showStop(
      ["lp-claw/dis"],
      tzadkielShip(736, 294, 0.74),
      roundel("tzadkiel", { state: "angel", x: 944, y: 328, r: 18, ground: "#162a42", rim: C.goldLit, flip: true }),
      // Silver tender pod plunging downward past Dis
      place(
        group(
          glow(P.circle(0, 0, 13, 12), C.goldLit),
          facet([[0, -9], [5.5, -2], [2.8, 8], [-2.8, 8], [-5.5, -2]], C.cream, false),
          facet([[0, -9], [5.5, -2], [2.8, 8], [0, 8]], C.stone, false),
        ),
        988,
        366,
        { turn: 168 },
      ),
    ),

    // Typhon's Empire: Compact Mount Typhon massif + Typhon medallion lifted 20u+ clear of Blood-thorn ribbon!
    showStop(
      ["lp-claw/gyoll", "lp-claw/thorn"],
      mountTyphon(1038, 760),
      roundel("typhon", { state: "monarch", x: 908, y: 690, r: 18, ground: "#2b1d24", rim: C.gold }),
    ),

    // Brook Madregot: shimmering silver-azure brook, tiny winged fairy Tzadkiel, seven stones & Cenotaph
    showStop(
      ["lp-mad/brook", "lp-mad/cenotaph"],
      glow(P.circle(1104, 472, 30, 16), C.brookLit),
      person("tzadkiel", { state: "fairy", x: 1068, y: 478, scale: 0.72 }),
      facet(
        joined(
          times(7, (i) => {
            const ty = 674 - i * 64;
            const tx = 1106 - Math.sin(i * 0.9) * 5;
            return P.ellipse(tx, ty, 5.2, 2.8, 10);
          }),
        ),
        C.brookLit,
        false,
      ),
      cenotaph(1096, 218),
    ),

    // Flooded Nessus: Juturna medallion directly beside New Sun and Flood (where her teal arc starts!) + Eata's skiff
    showStop(
      ["lp-mad/flood", "lp-mad/juturna"],
      roundel("juturna", { x: 1148, y: 214, r: 20, ground: "#133236", rim: C.juturnaLit, flip: true }),
    ),
    showStop(
      ["lp-mad/mausoleum", "lp-mad/juturna"],
      eataSkiff(1272, 198),
    ),

    // Primeval Stone Town: Temple of Day + Apu-Punchau + Barbatus & Famulimus + slain second body bier + rising ghost
    showStop(
      ["lp-stone/reign", "lp-stone/corpse"],
      stoneTownTemple(1214, 850),
      person("severian", { state: "apu-punchau", x: 1194, y: 852, scale: 0.56 }),
      person("barbatus", { x: 1244, y: 852, scale: 0.49, flip: true }),
      person("famulimus", { x: 1262, y: 852, scale: 0.47, flip: true }),
      facet(box(1274, 840, 34, 8), C.stoneDark, false),
      facet(box(1277, 835, 28, 5), C.goldDeep, false),
      glow(P.circle(1292, 804, 22, 14), C.goldLit),
      hollowOutline(
        person("severian", { state: "apu-punchau", hold: null, x: 1292, y: 832, scale: 0.56 }),
        { w: 1.9, tint: C.goldLit, dashed: false },
      ),
    ),

    // Settled Ushas coastal bower (top-right promontory)
    showStop(["lp-stone/bower"], ushasBower(1352, 114)),
  );
}

// ── 5. Sweeping Retrograde, Bootstrap & Forward Arcs + Severian's Lived Road ──
function arrowheadsAlong(pts, step, tint, skipNear = []) {
  const heads = [];
  let since = step * 0.45;
  for (let i = 2; i < pts.length - 2; i++) {
    since += dist(pts[i - 1], pts[i]);
    const p = pts[i];
    if (since >= step && skipNear.every((m) => dist(m, p) > 22)) {
      since = 0;
      const a = pts[i - 2], b = pts[i + 2];
      const turn = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
      heads.push(K.place(K.shape(HEAD, "facet"), ...p, { turn }).structures[0].points);
    }
  }
  return heads.length ? facet(joined(heads), tint, false) : group();
}

function styledArc(pts, { tint, edge = C.cream, width = 5.4, arrows = 95, skipNear = [] } = {}) {
  const s = smooth(pts, 5);
  return group(
    facet(ribbon(s, width + 2.6), C.ink, false),
    facet(ribbon(s, width + 1.2), edge, false),
    facet(ribbon(s, width), tint, false),
    arrowheadsAlong(s, arrows, edge, skipNear),
  );
}

function roadsAndLoops(marks, showTour) {
  // Replace Ymar's snapped course mark with its off-path causal spur position W.YMAR_AT!
  const placedMarks = marks.map((m) => (m.id === "sc-ymar-commonwealth" ? { ...m, at: W.YMAR_AT } : m));
  const markPts = placedMarks.map((m) => m.at);
  const { LIFE, SEG_INDICES, ARCS, OPEN_ARCS, YMAR_AT } = W;

  const forwardDiag = LIFE.slice(0, SEG_INDICES.dis + 1);
  const typhonWalk = LIFE.slice(SEG_INDICES.gyoll, SEG_INDICES.typhon + 1);
  const floodWalk = LIFE.slice(SEG_INDICES.cenotaph, SEG_INDICES.sunken + 1);
  const stoneWalk = LIFE.slice(SEG_INDICES.apu, SEG_INDICES.corpse + 1);

  // Subtle short leader pins tying every central spine label directly to its own dot!
  const spinePins = [];
  for (const m of placedMarks) {
    const spec = W.EVENTS[m.id];
    if (!spec || m.at[0] > 800 || m.at[1] < 380) continue;
    const dy = spec.up ? -14 : 14;
    const targetY = spec.up ? spec.y + 4 : spec.y - 3;
    if (Math.abs(targetY - m.at[1]) > 14) {
      spinePins.push([
        [m.at[0], m.at[1] + dy * 0.55],
        [spec.x, targetY],
      ]);
    }
  }

  // Upward causal spur for Ymar founding the Autarchy (strictly off Severian's lived amber road!)
  const ymarSpur = group(
    facet(ribbon(smooth(ARCS.ymarSpur, 4), 5.6), C.ink, false),
    facet(ribbon(smooth(ARCS.ymarSpur, 4), 3.4), C.goldLit, false),
    // Faint upward pointer from Ymar into the Commonwealth stratum
    strokes([[[YMAR_AT[0], YMAR_AT[1] - 6], [YMAR_AT[0], 666]]], 1.8, C.goldLit),
    facet([[YMAR_AT[0], 661], [YMAR_AT[0] - 4.5, 670], [YMAR_AT[0] + 4.5, 670]], C.goldLit, false),
  );

  const dots = placedMarks.map(({ at: [x, y], major }) =>
    group(
      disc(x, y, major ? 8.6 : 6.0, C.ink, 14),
      disc(x, y, major ? 7.0 : 4.6, C.cream, 14),
      disc(x, y, major ? 4.6 : 3.0, major ? C.red : C.goldDeep, 12),
    ),
  );

  const seamTicks = W.SEAMS.map(({ at: [sx, sy], leader }) =>
    group(
      leader ? strokes(dashedEdge(leader[0], leader[1], 4.5, 4.0), 1.4, C.gold) : group(),
      disc(sx, sy, 6.0, C.ink, 12),
      disc(sx, sy, 4.6, C.goldLit, 12),
      strokes(
        [[[sx - 2.5, sy + 3.0], [sx - 0.3, sy - 3.0]], [[sx + 0.4, sy + 3.0], [sx + 2.6, sy - 3.0]]],
        1.1,
        C.ink,
      ),
    ),
  );

  return group(
    // ── SPECULATIVE OPEN DASHED & FUTURE CORRIDOR ARCS (clear of EVERY label!) ──
    showTour(
      ["loops-first-severian"],
      dashes(strokesOf(OPEN_ARCS.firstSeverianLeft, 10, 7), 3.2, C.redLit, false),
      dashes(strokesOf(OPEN_ARCS.firstSeverian, 11, 8), 3.4, C.redLit, true),
      dashes(strokesOf(OPEN_ARCS.greenManIn, 5, 7), 2.5, C.emerald, false),
      dashes(strokesOf(OPEN_ARCS.greenManOut, 5, 7), 2.5, C.emerald, true),
    ),
    showTour(
      ["loops-stone-town"],
      dashes(strokesOf(OPEN_ARCS.sleeperGhost, 10, 7.5), 3.2, C.goldLit, true),
    ),

    // ── CONFIRMED CROSS-MILLENNIAL & VERTICAL LOOPS (solid bold ink!) ──
    showTour(
      ["loops-claw-conciliator"],
      styledArc(ARCS.disRetro, { tint: C.amber, edge: C.newSun, width: 5.8, arrows: 112, skipNear: markPts }),
      styledArc(typhonWalk, { tint: C.amber, edge: C.cream, width: 4.8, arrows: 72, skipNear: markPts }),
      ymarSpur,
      styledArc(ARCS.clawBoot, { tint: C.redLit, edge: C.newSun, width: 4.8, arrows: 120, skipNear: markPts }),
    ),

    showTour(
      ["loops-madregot-mausoleum"],
      styledArc(ARCS.madregot, { tint: C.brook, edge: C.brookLit, width: 5.8, arrows: 110, skipNear: markPts }),
      styledArc(floodWalk, { tint: C.ushasLit, edge: C.cream, width: 4.8, arrows: 80, skipNear: markPts }),
      styledArc(ARCS.juturna, { tint: C.juturna, edge: C.juturnaLit, width: 4.2, arrows: 145, skipNear: markPts }),
    ),

    showTour(
      ["loops-stone-town"],
      styledArc(ARCS.sunkenRetro, { tint: C.oldSun, edge: C.newSun, width: 5.8, arrows: 125, skipNear: markPts }),
      styledArc(stoneWalk, { tint: C.gold, edge: C.cream, width: 4.8, arrows: 80, skipNear: markPts }),
      styledArc(ARCS.seanceLoop, { tint: C.gold, edge: C.newSun, width: 4.2, arrows: 140, skipNear: markPts }),
      styledArc(ARCS.corridorsUp, { tint: C.goldLit, edge: C.cream, width: 5.4, arrows: 125, skipNear: markPts }),
    ),

    // ── SEVERIAN'S FORWARD DIAGONAL (Shadow -> Citadel -> Briah/Yesod) ──
    showTour(
      ["loops-claw-conciliator", "loops-madregot-mausoleum", "loops-stone-town", "loops-first-severian"],
      styledArc(forwardDiag, { tint: C.red, edge: C.cream, width: 6.2, arrows: 98, skipNear: markPts }),
    ),

    strokes(spinePins, 1.0, C.stoneDark),
    ...dots,
    ...seamTicks,
  );
}

// ── 6. Crisp Five-Row Painted Key Swatches directly on the calm upper-left dawn sky ──
const KEY = { x: 88, y: 127, step: 18.8, w: 38 };

function keySwatches() {
  const row = (i) => KEY.y + i * KEY.step;
  return group(
    // Row 0: Severian's lived road
    facet(ribbon([[KEY.x, row(0)], [KEY.x + KEY.w, row(0)]], 5.6), C.red, false),
    facet(HEAD.map(([a, b]) => [KEY.x + KEY.w * 0.55 + a, row(0) + b]), C.cream, false),
    // Row 1: Confirmed jump or loop
    facet(ribbon([[KEY.x, row(1)], [KEY.x + KEY.w, row(1)]], 5.0), C.amber, false),
    facet(HEAD.map(([a, b]) => [KEY.x + KEY.w * 0.55 + a, row(1) + b]), C.newSun, false),
    // Row 2: Unproved loop (First Severian, Sleeper)
    dashes(strokesOf([[KEY.x, row(2)], [KEY.x + KEY.w, row(2)]], 9, 5), 3.4, C.redLit, false),
    // Row 3: Future visitor (Green Man's Corridors)
    dashes(strokesOf([[KEY.x, row(3)], [KEY.x + KEY.w, row(3)]], 4.5, 5.5), 2.8, C.emerald, false),
    // Row 4: Calendar slip or time seam
    disc(KEY.x + KEY.w * 0.5, row(4), 6.0, C.ink, 12),
    disc(KEY.x + KEY.w * 0.5, row(4), 4.6, C.goldLit, 12),
    strokes(
      [
        [[KEY.x + KEY.w * 0.5 - 2.3, row(4) + 2.8], [KEY.x + KEY.w * 0.5 - 0.2, row(4) - 2.8]],
        [[KEY.x + KEY.w * 0.5 + 0.3, row(4) + 2.8], [KEY.x + KEY.w * 0.5 + 2.4, row(4) - 2.8]],
      ],
      1.1,
      C.ink,
    ),
  );
}

function buildScene(tours) {
  const byId = new Map(tours.map((t) => [t.id, t.name]));
  const showTour = (tourIds, ...parts) => {
    const names = tourIds.map((id) => byId.get(id)).filter(Boolean);
    return names.length ? belongs(names, ...parts) : group(...parts);
  };
  const showStop = (stopIds, ...parts) => {
    const owners = new Set();
    for (const sid of stopIds) {
      owners.add(sid);
      for (const t of tours) {
        if (t.stops.some((s) => s.id === sid)) owners.add(t.name);
      }
    }
    return owners.size ? belongs([...owners], ...parts) : group(...parts);
  };
  const showEvent = (eventIds, ...parts) => {
    const owners = new Set();
    for (const t of tours) {
      for (const s of t.stops) {
        if (eventIds.includes(s.event_id)) {
          owners.add(t.name);
          owners.add(s.id);
        }
      }
    }
    return owners.size ? belongs([...owners], ...parts) : group(...parts);
  };

  return (marks) =>
    group(
      strata(),
      axisGrid(),
      vignettes(showEvent, showStop),
      roadsAndLoops(marks, showTour),
      keySwatches(),
    );
}

module.exports = { buildScene, KEY, C };
