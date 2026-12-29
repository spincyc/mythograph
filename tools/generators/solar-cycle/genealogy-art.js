// Pure visual portrait medallions (via ./cast.js) and engraved Solar Cycle
// masthead emblems for `solar-cycle-genealogy` (standard 3 engraved plate).
// Converts cast.js roundel() parts into color-merged compound SVG path marks
// for geography.vignettes, preserving crisp facial features (eyes, brows, crowns,
// masks) while staying comfortably within the 96 KiB genealogy plate SVG budget.
"use strict";

const K = require("../../kit/shapes");
const { tidy, lean, merge } = require("../../kit/write");
const { roundel, PALETTE } = require("./cast");

const { round } = K;

function fmt(n) {
  return String(Math.round(n));
}

function fmt1(n) {
  const r = Math.round(n * 2) / 2;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

function ringD(pts) {
  if (!pts || pts.length < 3) return "";
  let d = `M${fmt(pts[0][0])} ${fmt(pts[0][1])}`;
  let lx = Math.round(pts[0][0]), ly = Math.round(pts[0][1]);
  let count = 1;
  for (let i = 1; i < pts.length; i++) {
    const x = Math.round(pts[i][0]), y = Math.round(pts[i][1]);
    if (x === lx && y === ly) continue;
    d += `L${x} ${y}`;
    lx = x;
    ly = y;
    count++;
  }
  return count >= 3 ? d + "Z" : "";
}

function circleD(cx, cy, r) {
  const k = r * 0.5523;
  const x0 = fmt(cx - r), x1 = fmt(cx + r), y0 = fmt(cy - r), y1 = fmt(cy + r);
  const cxS = fmt(cx), cyS = fmt(cy);
  const xL = fmt(cx - k), xR = fmt(cx + k), yT = fmt(cy - k), yB = fmt(cy + k);
  return `M${x0} ${cyS}C${x0} ${yT} ${xL} ${y0} ${cxS} ${y0}C${xR} ${y0} ${x1} ${yT} ${x1} ${cyS}C${x1} ${yB} ${xR} ${y1} ${cxS} ${y1}C${xL} ${y1} ${x0} ${yB} ${x0} ${cyS}Z`;
}

function ringBox(pts) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) {
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
  }
  return [x0 - 0.5, y0 - 0.5, x1 + 0.5, y1 + 0.5];
}

function boxesTouch(a, b) {
  return a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
}

function parseHex(hex) {
  if (!hex || hex[0] !== "#" || hex.length !== 7) return [34, 34, 34];
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

// Greedy perceptual RGB clustering across all prepared portrait layers: keeps
// exact true cast.js hues (preserving crisp dark inks & eye whites) while
// collapsing ~180 near-duplicate blended hexes into ~45 shared fills so DAG
// layer pooling saves ~5 KiB of SVG wrapper overhead without dropping detail.
function harmonizePalette(prepared, threshold = 26) {
  const freq = new Map();
  for (const p of prepared) {
    for (const L of p.layers) {
      freq.set(L.fill, (freq.get(L.fill) || 0) + 1);
    }
  }
  const palette = [
    { hex: "#171311", rgb: [23, 19, 17] },
    { hex: "#faf4e8", rgb: [250, 244, 232] },
  ];
  const mapping = new Map();
  const ranked = [...freq.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  for (const [hex] of ranked) {
    const rgb = parseHex(hex);
    if (Math.max(...rgb) <= 38) {
      mapping.set(hex, "#171311");
      continue;
    }
    if (Math.min(...rgb) >= 232) {
      mapping.set(hex, "#faf4e8");
      continue;
    }
    let best = null, bestD = Infinity;
    for (const c of palette) {
      const d = Math.hypot(rgb[0] - c.rgb[0], rgb[1] - c.rgb[1], rgb[2] - c.rgb[2]);
      if (d < bestD) {
        bestD = d;
        best = c.hex;
      }
    }
    if (bestD <= threshold) {
      mapping.set(hex, best);
    } else {
      palette.push({ hex, rgb });
      mapping.set(hex, hex);
    }
  }
  for (const p of prepared) {
    for (const L of p.layers) L.fill = mapping.get(L.fill) || L.fill;
  }
}

// Convert one cast.js roundel into painter-ordered { fill, path, box } layers.
// Uses tiny: 1.0 and off: 0.52 so eyes, pupils, crowns, and facial curves stay crisp!
function roundelLayers(spec) {
  const { who, state, x, y, r = 18, flip = false, ground = "#222936", rim = PALETTE.GOLD } = spec;
  const raw = roundel(who, {
    ...(state ? { state } : {}),
    x,
    y,
    r,
    flip,
    ground: null,
    rim: null,
    fine: false,
  });
  const compact = tidy(
    lean(merge(raw, { crisp: 24, reach: 0.74, tiny: 1.0, back: 400 }), { off: 0.52, under: 75 }),
  );
  const out = [];
  for (const s of compact.structures) {
    const fill = s.tint || "#222222";
    const d = ringD(s.points);
    if (!d) continue;
    out.push({ fill, path: d, box: ringBox(s.points) });
  }
  return { ...spec, rim, ground, x, y, r, layers: out };
}

// Exact bounding-box DAG wave-scheduler: pools identical-fill polygons across
// spatially disjoint roundels AND non-overlapping parts within a roundel while
// strictly preserving pixel-exact painter's order whenever two shapes touch.
function poolDisjointLayers(prepared) {
  const nodes = [];
  for (const p of prepared) {
    const base = nodes.length;
    for (let i = 0; i < p.layers.length; i++) {
      const L = p.layers[i];
      const deps = [];
      for (let j = 0; j < i; j++) {
        if (boxesTouch(p.layers[j].box, L.box)) deps.push(base + j);
      }
      nodes.push({ fill: L.fill, path: L.path, indeg: deps.length, next: [], done: false });
      for (const d of deps) nodes[d].next.push(base + i);
    }
  }
  const ready = new Set();
  for (let i = 0; i < nodes.length; i++) if (nodes[i].indeg === 0) ready.add(i);

  const marks = [];
  while (ready.size) {
    const counts = new Map();
    for (const idx of ready) {
      const f = nodes[idx].fill;
      counts.set(f, (counts.get(f) || 0) + 1);
    }
    let bestFill = null, bestN = -1;
    for (const [fill, n] of counts) {
      if (n > bestN || (n === bestN && fill < bestFill)) {
        bestFill = fill;
        bestN = n;
      }
    }
    let combined = "";
    // Drain all ready shapes of bestFill (including any newly unlocked of same fill!)
    for (;;) {
      const batch = [];
      for (const idx of ready) if (nodes[idx].fill === bestFill) batch.push(idx);
      if (!batch.length) break;
      batch.sort((a, b) => a - b);
      for (const idx of batch) {
        ready.delete(idx);
        nodes[idx].done = true;
        combined += nodes[idx].path;
        for (const nxt of nodes[idx].next) {
          nodes[nxt].indeg--;
          if (nodes[nxt].indeg === 0) ready.add(nxt);
        }
      }
    }
    marks.push({ path: combined, fill: bestFill });
  }
  return marks;
}

// Build crisp hairline mounting brackets linking each portrait medallion directly
// to its paired figure's card border so every likeness reads unambiguously.
function tetherPath(p, nodeById) {
  if (!p.for || !nodeById) return "";
  const node = nodeById.get(p.for);
  if (!node || !node._rect) return "";
  const r = node._rect;
  const rr = p.r * 1.12;
  // Horizontal mount when vertically aligned with card
  if (Math.abs(p.y - r.cy) <= r.h * 0.65) {
    if (p.x < r.x) {
      return `M${fmt1(p.x + rr)} ${fmt1(p.y)}L${fmt1(r.x)} ${fmt1(p.y)}`;
    }
    if (p.x > r.x + r.w) {
      return `M${fmt1(r.x + r.w)} ${fmt1(p.y)}L${fmt1(p.x - rr)} ${fmt1(p.y)}`;
    }
  }
  // Vertical mount when horizontally aligned with card
  if (p.x >= r.x && p.x <= r.x + r.w) {
    if (p.y > r.y + r.h) {
      return `M${fmt1(p.x)} ${fmt1(r.y + r.h)}L${fmt1(p.x)} ${fmt1(p.y - rr)}`;
    }
    if (p.y < r.y) {
      return `M${fmt1(p.x)} ${fmt1(p.y + rr)}L${fmt1(p.x)} ${fmt1(r.y)}`;
    }
  }
  return "";
}

// Pool rims, grounds, portrait layers, inner trim rings, and card mounting brackets.
function buildPortraitMarks(specs, nodeById) {
  if (!specs.length) return [];
  const prepared = specs.map(roundelLayers);
  harmonizePalette(prepared, 26);

  const rimsByColor = new Map();
  const groundsByColor = new Map();
  let innerRingD = "";
  let tethersD = "";
  for (const p of prepared) {
    const rimD = circleD(p.x, p.y, p.r * 1.12);
    rimsByColor.set(p.rim, (rimsByColor.get(p.rim) || "") + rimD);
    const gndD = circleD(p.x, p.y, p.r);
    groundsByColor.set(p.ground, (groundsByColor.get(p.ground) || "") + gndD);
    innerRingD += circleD(p.x, p.y, p.r * 1.02);
    tethersD += tetherPath(p, nodeById);
  }

  const marks = [];
  if (tethersD) {
    marks.push({ path: tethersD, stroke: "trim", weight: 1.05, dash: [2, 2] });
  }
  for (const [col, path] of rimsByColor) {
    marks.push({ path, fill: col, stroke: "pen", weight: 0.7 });
  }
  for (const [col, path] of groundsByColor) {
    marks.push({ path, fill: col });
  }
  marks.push(...poolDisjointLayers(prepared));
  marks.push({ path: innerRingD, stroke: "pen", weight: 0.75 });
  return marks;
}

// Check that every portrait medallion sits cleanly inside the frame and does
// not overlap any card, annotation, band title, union sign, or resting line.
function checkPortraitClearance(specs, geom) {
  const issues = [];
  const distSeg = (px, py, a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
    let t = l2 > 1e-6 ? ((px - a[0]) * dx + (py - a[1]) * dy) / l2 : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return Math.hypot(px - (a[0] + t * dx), py - (a[1] + t * dy));
  };
  const rectDist = (px, py, x0, y0, x1, y1) =>
    Math.hypot(Math.max(x0 - px, 0, px - x1), Math.max(y0 - py, 0, py - y1));

  for (const s of specs) {
    const rr = s.r * 1.15 + 2;
    if (s.x - rr < 18 || s.x + rr > 1382 || s.y - rr < 66 || s.y + rr > 870) {
      issues.push(`Portrait ${s.id} (${s.x},${s.y} r=${s.r}) near/outside frame`);
    }
    for (const n of geom.nodes) {
      const r = n._rect;
      if (rectDist(s.x, s.y, r.x, r.y, r.x + r.w, r.y + r.h) < rr) {
        issues.push(`Portrait ${s.id} touches card ${n.id}`);
      }
    }
    for (const a of geom.annotations || []) {
      if (rectDist(s.x, s.y, a.at[0], a.at[1], a.at[0] + a.width, a.at[1] + a.h) < rr) {
        issues.push(`Portrait ${s.id} touches annotation "${a.title}"`);
      }
    }
    for (const b of geom.bands || []) {
      if (b._title && rectDist(s.x, s.y, b._title.x - 24, b._title.y - 8, b._title.x + b._title.w + 24, b._title.y + 8) < rr) {
        issues.push(`Portrait ${s.id} touches band title "${b.label}"`);
      }
    }
    for (const e of geom.edges) {
      if ((e.minZoom ?? 1) > 1) continue;
      for (let i = 1; i < e.pts.length; i++) {
        if (distSeg(s.x, s.y, e.pts[i - 1], e.pts[i]) < rr) {
          issues.push(`Portrait ${s.id} touches edge ${e.from}->${e.to}`);
          break;
        }
      }
    }
    for (const u of geom.unions) {
      for (const seg of [...u.partnerSegs, ...u.childSegs]) {
        for (let i = 1; i < seg.pts.length; i++) {
          if (distSeg(s.x, s.y, seg.pts[i - 1], seg.pts[i]) < rr) {
            issues.push(`Portrait ${s.id} touches union ${u.id}`);
            break;
          }
        }
      }
    }
    for (const other of specs) {
      if (other.id <= s.id) continue;
      const d = Math.hypot(s.x - other.x, s.y - other.y);
      if (d < (s.r + other.r) * 1.18 + 3) {
        issues.push(`Portraits ${s.id} and ${other.id} overlap (d=${round(d)})`);
      }
    }
  }
  return issues;
}

// Engraved Solar Cycle cosmological masthead crests flanking the title [700, 34].
function buildMastheadMarks(slot) {
  if (slot === "left") {
    return [
      { path: "M30 18L24 22L24 50L30 54M132 18L138 22L138 50L132 54M148 36L226 36", stroke: "trim", weight: 0.8 },
      { path: "M58 17L58 22M58 50L58 55M38 36L43 36M73 36L78 36", stroke: "#9c6816", weight: 1.15 },
      { path: "M44 22L47.5 25.5M68.5 46.5L72 50M72 22L68.5 25.5M47.5 46.5L44 50", stroke: "#8f352e", weight: 0.95 },
      { path: circleD(58, 36, 11.5), fill: "#8f352e", stroke: "pen", weight: 0.9 },
      { path: circleD(58, 36, 7), fill: "paper", stroke: "pen", weight: 0.85 },
      { path: circleD(58, 36, 2.8), fill: "pen" },
      { path: "M84 20L84 52", stroke: "trim", weight: 0.7, dash: [2, 2] },
      { path: "M102 19L110 19L109 41L103 41Z", fill: "paper", stroke: "pen", weight: 1.0 },
      { path: "M106 21L106 40", stroke: "#4b3e72", weight: 1.15 },
      { path: "M94 41L118 41L116 43.8L96 43.8Z", fill: "#4b3e72", stroke: "pen", weight: 0.8 },
      { path: "M104.2 43.8L107.8 43.8L107.4 51L104.6 51Z", fill: "#8f352e", stroke: "pen", weight: 0.7 },
      { path: circleD(106, 52.5, 2.4), fill: "#9c6816", stroke: "pen", weight: 0.7 },
    ];
  }
  return [
    { path: "M1268 18L1262 22L1262 50L1268 54M1370 18L1376 22L1376 50L1370 54M1174 36L1252 36", stroke: "trim", weight: 0.8 },
    { path: "M1278 45Q1319 14 1360 45", stroke: "trim", weight: 0.75, dash: [2.5, 2] },
    { path: "M1298 21L1340 21C1343 21 1345 24 1345 27C1345 30 1343 33 1340 33L1298 33C1295 33 1293 30 1293 27C1293 24 1295 21 1298 21Z", fill: "paper", stroke: "pen", weight: 0.95 },
    { path: "M1302 27L1342 27", stroke: "#9c6816", weight: 1.55 },
    { path: "M1310 21.5L1310 32.5M1322 21.5L1322 32.5M1334 21.5L1334 32.5", stroke: "trim", weight: 0.55 },
    { path: circleD(1292.5, 45, 8.2), fill: "#246e68", stroke: "pen", weight: 0.9 },
    { path: "M1286 45Q1292.5 42 1299 45", stroke: "paper", weight: 0.75 },
    { path: circleD(1345.5, 45, 8.2), fill: "#2c7250", stroke: "pen", weight: 0.9 },
    { path: "M1339 44Q1345.5 48 1352 44", stroke: "paper", weight: 0.75 },
    { path: "M1303 45L1335 45", stroke: "pen", weight: 0.8, dash: [2, 2] },
  ];
}

module.exports = {
  buildPortraitMarks,
  checkPortraitClearance,
  buildMastheadMarks,
};
