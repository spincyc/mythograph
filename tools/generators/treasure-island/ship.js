// Longitudinal section, open half-plan and body plan of the Hispaniola.
// Work in feet from the after perpendicular. Only the furniture of the sheet
// (type, key and border) is set out directly on paper.
"use strict";

const { loadSheetSource, sheetWords } = require("../../kit/source");
const { section } = require("../../kit/section");
const { lerp, limb, circle, ellipse, polyPath } = require("../../kit/paths");
const base = require("./base/hispaniola.json");

const { model, structure: hull, spaces, rig, fittings } = base;
const paper = { x: 156, y: 526, planY: 744, scale: 11.6 };
const range = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n));
const rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
const band = (a, b, edge, depth, n = 16) => [
  ...range(a, b, n, x => [x, edge(x)]),
  ...range(b, a, n, x => [x, edge(x) - depth]),
];
const between = (x, [a, b]) => x > a && x < b;
const cubic = (points, t) => points.length === 1 ? points[0] :
  cubic(points.slice(1).map((p, i) => lerp(points[i], p, t)), t);

// Cubic Hermite interpolation through the offsets, with a horizontal tangent
// at each extremum. The half-breadth, deck and rail share all their stations.
function fair(rows, column) {
  const slope = i => (rows[i + 1][column] - rows[i][column]) / (rows[i + 1][0] - rows[i][0]);
  const m = rows.map((_, i) => {
    if (!i) return slope(0);
    if (i === rows.length - 1) return slope(i - 1);
    const a = slope(i - 1), b = slope(i);
    return a * b <= 0 ? 0 : 2 * a * b / (a + b);
  });
  return x => {
    const i = Math.max(0, Math.min(rows.length - 2, rows.findLastIndex(p => p[0] <= x)));
    const a = rows[i], b = rows[i + 1], h = b[0] - a[0], t = Math.min(1, Math.max(0, (x - a[0]) / h));
    return a[column] + (b[column] - a[column]) * t * t * (3 - 2 * t)
      + h * t * (1 - t) * ((1 - t) * m[i] - t * m[i + 1]);
  };
}

function loft() {
  const k = Math.cbrt(model.burden / model.prototype);
  const L = k * model.length, B = k * model.beamInches / 12, H = k * model.depth;
  const offsets = model.offsets.map(row => row.map(value => k * value));
  const deck = fair(offsets, 2), rail = fair(offsets, 3);
  const beam = fair(offsets, 1), aft = offsets[1][0];
  const bottom = deck(L / 2) - H;
  const sole = x => deck(x) - k * model.ladderRise;
  const keelson = x => {
    const { limits, rise } = hull;
    return bottom + Math.max(0, limits[0] - x) ** 2 * rise[0] + Math.max(0, x - limits[1]) ** 2 * rise[1];
  };
  const stemHeight = fair(range(0, 1, 48, t => cubic(hull.stemInside, t)), 1);
  const stations = model.body.map(([st, ...widths]) => {
    const x = k * st;
    const heights = model.bodyLevels.map(z => k * z);
    const foot = stemHeight(x);
    const run = [[foot, hull.keelSided / 2]];
    for (const [i, w] of widths.entries()) if (w && heights[i] > foot) run.push([heights[i], Math.max(w * beam(x), run.at(-1)[1])]);
    run.push([deck(x), beam(x)], [rail(x), beam(x)]);
    return { x, beamAt: fair(run, 1), foot };
  });
  const masts = rig.masts.map((m, i) => {
    const station = rig.mainStation + i * k * model.mastSpacing;
    const heel = keelson(station) + rig.stepDepth, partner = deck(station);
    const at = z => station - (z - partner) * m.rake;
    return { ...m, station, heel, at, partner, head: partner + m.aboveDeck };
  });
  return { k, L, B, H, stations, deck, rail, beam, aft, bottom, sole, keelson, masts };
}

function ship() {
  const { group, sheet } = loadSheetSource("treasure-island", "treasure-island-hispaniola");
  const { say } = sheetWords(group, sheet.sheet_id);
  const [, arm, glass] = sheet.plate.depth.map(d => d.from);
  const s = section(paper), { rows, point, plan } = s;
  const g = loft();
  const close = { minZoom: arm }, fine = { minZoom: glass };
  const caption = k => say("lbl-" + k);
  const feet = n => String(Math.round(n * 10) / 10) + " " + caption("foot");
  const inches = n => String(Math.round(n * 120) / 10) + " " + caption("inch");
  const text = (value, [x, y], size, opts = {}) => rows.push({ text: value, x, y, size, role: "key", ...opts });
  const placeId = {
    "powder-space": "space-under-the-cabin", "after-cabin": "hispaniola-cabin",
    berth: "six-stern-berths", "sparred-gallery": "hispaniola-sparred-gallery",
    "galley": "hispaniola-galley", "forecastle": "hispaniola-forecastle", "fore-hold": "fore-hold",
    "companion": "companion", "main-deck": "hispaniola-deck", "apple-barrel": "apple-barrel",
    "bowsprit": "hispaniola-bowsprit", "fore-companion": "hispaniola-fore-companion",
    "main-mast": "hispaniola-main-mast", "cross-trees": "hispaniola-mizzen-cross-trees",
    "after-deck": "hispaniola-after-deck", "tiller": "hispaniola-tiller", "hawser": "hispaniola-cut-hawser",
  };
  const name = (key, p, size = 13, opts = {}) => text(caption(key), p, size, {
    ...(placeId[key] ? { place: placeId[key], role: "place" } : {}), ...opts,
  });
  const line = (pts, sw = 0.6, opts = {}) => s.line(pts, "beyond", { sw, ...opts });
  const seam = (pts, opts = {}) => s.line(pts, "joint", opts);
  const assumed = (pts, opts = {}) => s.line(pts, "assumed", opts);
  const beyond = (pts, opts = {}) => line(pts, 0.7, { closed: true, fill: "paper", ...opts });
  const body = (pts, material, opts = {}) => s.body(pts, material, { hatchZoom: arm, ...opts });
  const rule = (pts, sw = 0.4, { closed, ...opts } = {}) => rows.push({ d: polyPath(pts, closed), role: "leader", sw, stroke: "ink", ...opts });
  const d = { ...g, ...s, body, hidden: (p, opts) => s.line(p, "hidden", opts), line, name, text, rule, close, fine, seam, beyond, assumed, feet, inches, caption, arm, glass };
  hullSection(d);
  accommodation(d);
  deckFittings(d);
  deckPlan(d);
  bodyPlan(d);
  const scale = lettering(d, say(sheet.axes.says), sheet.name);
  return { rows, scale, positions: locations(d), point, plan, ...g, aloft };
}

function hullSection(d) {
  const { L, aft, deck, rail, bottom, body, line, seam, beyond, close, fine, arm, glass } = d;
  const h = hull, n = 48;
  const stem = range(0, 1, n, t => cubic(h.stem, t));
  const inner = range(0, 1, n, t => cubic(h.stemInside, t));
  const [heel, head] = h.sternpost, [root, knuckle, peak] = h.counter;
  const more = (pt, dx, dz) => [pt[0] + dx, pt[1] + dz];
  const start = h.stem[0][0], end = stem.at(-1)[0];
  // End the water at the outer edges of the cut, leaving the hold as paper.
  const bow = fair(stem.map(([x, z]) => [z, x]), 1);
  const portWater = [[-9, h.water], [heel[0], h.water], heel, [-9, 0]];
  const starWater = [[bow(h.water), h.water], [102.6, h.water], [102.6, 0], ...stem.filter(p => p[1] <= h.water)];
  for (const water of [portWater, starWater]) {
    d.rows.push({ role: "water", fill: "water", opacity: 0.52, d: polyPath(water.map(p => d.point(...p)), true) });
    line(water === portWater ? water.slice(0, 2) : [water[0], [86.38, h.water]], 0.65, { stroke: "blue" });
  }
  // The fine run is planking beyond the cut. Show seams through the rising
  // ends, sparing the white of the hold between the two platforms.
  const run = fair([[1, 7.2], [7, 5.6], [16, 4.1], [25, bottom], [48, bottom], [58, bottom + 0.36], [64, 4.5], [67, 6.5]], 1);
  for (let i = 0; i < 5; i++) {
    const f = i / 5;
    const edge = x => bottom + (run(x) - bottom) * (1 - f);
    const detail = { sw: i ? 0.24 : 0.4, opacity: i ? 0.61 : 0.85, ...(i ? fine : close) };
    seam(range(1.1, 25, 19, x => [x, edge(x)]), detail);
    seam(range(48, 66, 14, x => [x, edge(x)]), detail);
  }
  const railFrom = peak[0];
  for (const side of [0, 1]) {
    const upper = x => side ? rail(x) - h.railThickness : deck(x) + 0.31;
    line(range(side ? railFrom : aft, side ? end : L, n, x => [x, upper(x)]), side ? 1.1 : 0.69);
    seam(range(side ? railFrom : aft, side ? end : L, n, x => [x, upper(x) - 0.12]), close);
  }
  // Resume the seams at the first upright beyond the barrel and its measure.
  const [apple, , diameter, height] = fittings.apple;
  const upright = h.beamStations.find(x => x > apple + diameter / 2);
  for (let i = 1; i <= 5; i++) {
    const edge = x => deck(x) + (rail(x) - deck(x)) * i / 6;
    const resume = edge(apple) > deck(apple) + height ? apple : upright;
    for (const [a, b] of [[aft - 0.29 * i, apple], [resume, L + i * 0.12]])
      seam(range(a, b, Math.ceil(n * (b - a) / L), x => [x, edge(x)]), { sw: 0.24, opacity: 0.63, ...(i % 2 ? close : {}) });
  }
  for (const x of h.beamStations) {
    const z = deck(x), a = h.beamSided / 2;
    beyond([[x - a * 0.64, z], [x - a * 0.46, rail(x) - h.railThickness],
      [x + a * 0.46, rail(x) - h.railThickness], [x + a * 0.64, z]], { sw: 0.44 });
    const hole = Math.min(1.18, a * 3.3);
    beyond([[x + a, z + 0.06], [x + a, z + 0.38], [x + a + hole, z + 0.34],
      [x + a + hole + 0.06, z + 0.06]], { ...fine, sw: 0.26 });
    if (!between(x, spaces.hatch)) {
      body(rect(x - a, z - h.plank - h.beamDepth, x + a, z - h.plank), "timber", { sw: 0.71, hatchZoom: arm });
      line([[x - 0.07, z - h.plank], [x - 0.07, z + 0.12]], 0.36, fine);
    }
    if (x < h.stem[0][0]) {
      const f = h.floorSided / 2;
      const floor = d.keelson(x) - h.keelson;
      body(rect(x - f, h.keel, x + f, floor), "timber", { sw: 0.72, hatchZoom: arm });
    }
  }
  // The lower timber continues into the rising stem. The short sloping cuts
  // are scarfs. No portion is sized from the rule for tonnage.
  body([heel, ...stem, ...inner.reverse(), [heel[0], h.keel]], "plank", { sw: 1.85 });
  line([[heel[0], h.falseKeel], [start, h.falseKeel]], 0.66);
  // The rabbet carries the garboard from the after post into the turn.
  for (const t of [0.63, 0.77]) {
    const rebate = stem.map((p, i) => lerp(p, inner[n - i], t));
    line([[heel[0] + h.postThickness, h.keel * t], ...rebate], t > 0.7 ? 0.5 : 0.32);
  }
  for (const t of [0.23, 0.72]) line([lerp(stem[Math.round(n * t)], inner[n - Math.round(n * t)], 0.03),
    lerp(stem[Math.round(n * t) + 4], inner[n - Math.round(n * t) - 4], 0.48),
    lerp(stem[Math.round(n * t) + 3], inner[n - Math.round(n * t) - 3], 0.62),
    inner[n - Math.round(n * t) - 8]], 0.55, close);
  for (const x of h.scarfs) {
    const seamPts = [[x - 1.55, h.keel], [x - 1.55, h.keel * 0.8], [x, 0.6], [x, 0.8], [x + 1.55, 0.41], [x + 1.55, h.falseKeel]];
    line(seamPts, 0.67);
    for (const shift of [-1.08, 1.08]) {
      line([[x + shift, h.falseKeel], [x + shift, h.keel]], 0.56, fine);
      seam([[x + shift - 0.09, 0.25], [x + shift + 0.09, 0.25]], { sw: 0.71, ...fine });
    }
  }
  const rise = d.keelson;
  body(band(1.38, 65.2, rise, h.keelson, 36), "plank", { sw: 1.09 });
  // Rising knees take the forward and after ends of the keelson.
  for (const pts of [
    [[1.47, rise(1.47)], [1.36, 7.64], [1.87, 7.63], [2.12, 6.35], [2.72, 5.73], [3.62, 5.39], [5.74, rise(5.74)]],
    [[63.36, rise(63.36)], [64.92, 5.14], [66.69, 6.53], [67.74, 8.06], [68.48, 8.05], [65.18, rise(65.18)]]
  ]) body(pts, "timber", { sw: 1.08 });
  body([heel, head, more(head, h.postThickness, 0), more(heel, h.postThickness, h.keel)], "plank", { angle: 90, sw: 1.59 });
  body([root, knuckle, peak, ...[peak, knuckle, root].map(p => more(p, h.counterThickness, 0))], "plank", { sw: 1.52, angle: 65 });
  beyond(h.rudder, { sw: 1.24 });
  for (const f of [0.32, 0.6, 0.87]) {
    const [a, b, c, , , j] = h.rudder;
    seam([lerp(b, a, f), lerp(c, lerp(a, j, c[1] / j[1]), f)], { sw: 0.41 });
  }
  for (const z of h.gudgeons) {
    const back = z < h.water ? -3.1 + z * 0.07 : -1.65 + (z - 11.44) * 0.07;
    const x = heel[0] - z * 0.029;
    beyond([[back, z - 0.06], [x, z - 0.12], [x, z + 0.12], [back, z + 0.06]], { sw: 0.77 });
    beyond(rect(x - 0.39, z - 0.22, x, z + 0.29), { sw: 0.59 });
    body(rect(x - 0.24, z - 0.134, x + h.postThickness, z + 0.134), "iron", { sw: 0.58 });
    beyond(rect(x - 0.39, z - 0.32, x - 0.17, z + 0.18), { sw: 0.65 });
    for (const f of [0.2, 0.48, 0.76]) beyond(circle(back + (x - back) * f, z, 0.034, 7), { sw: 0.26, ...fine });
  }
  // Leave actual holes in the deck at both ladders and the main hatch.
  let last = aft;
  for (const opening of [spaces.ladderAft, spaces.hatch, spaces.ladderFore, [L, L]]) {
    body(band(last, opening[0], deck, h.plank, Math.max(5, Math.ceil(opening[0] - last))), "plank", { sw: 1.44, hatchZoom: glass });
    last = opening[1];
  }
  line(range(railFrom, end, n, x => [x, rail(x)]), 1.42);
  for (const x of spaces.hatch.slice(0, 2)) body(rect(x - 0.12, deck(x) - h.plank, x + 0.12, deck(x) + 0.49), "timber", { sw: 0.95 });
  beyond(band(spaces.hatch[0], spaces.hatch[1], x => deck(x) + 0.47, h.plank, 4), { sw: 0.96 });
}

// The gallery and its spars are to port. A faint line is all that meets the
// eye below it in the hold. Keep both the stair openings clear to the sole.
function accommodation(d) {
  const { deck, sole, bottom, body, line, beyond, close, fine, seam, assumed } = d;
  const { cabin, gallery, galley, forecastle, forwardSole, locker, table, ladderAft, ladderFore, berths } = spaces;
  const soleAt = x => x <= cabin[1] ? sole(x) : forwardSole;
  const division = x => {
    const low = x === cabin[1] ? sole(x) : forwardSole, high = deck(x) - hull.plank;
    assumed(rect(x - 0.095, low, x + 0.095, high), { closed: true, sw: 0.59 });
    for (const t of [-1, 1]) {
      const x1 = x + t * 0.1;
      beyond([[x1, high], [x1 + t * 0.84, high], [x1 + t * 0.48, high - 0.21],
        [x1 + t * 0.22, high - 0.55], [x1, high - 1.28]], { sw: 0.63 });
      line([[x1, low + 0.28], [x1 + t * 0.34, low + 0.28], [x1 + t * 0.34, low]], 0.58);
    }
  };
  const [aisle, mid] = gallery;
  // Inner edge of the platform, behind the two port shelves of the cabin.
  for (const x of hull.beamStations) {
    if (x < 2.8 || x > 63 || between(x, ladderAft) || between(x, ladderFore)) continue;
    if (x < aisle || x > mid) {
      const z = soleAt(x) - hull.plank;
      body(rect(x - 0.19, z - 0.43, x + 0.19, z), "timber", { sw: 0.56 });
    }
  }
  const passage = x => lerp([aisle, sole(aisle)], [mid, forwardSole], (x - aisle) / (mid - aisle))[1];
  const [first, last] = spaces.sternPort;
  const endOfHold = forecastle[1];
  beyond(band(aisle, mid, passage, hull.plank, 1), { sw: 0.64 });
  for (let x = aisle + spaces.sparPitch; x < mid; x += spaces.sparPitch)
    beyond(rect(x - 0.055, passage(x), x + 0.055, deck(x) - hull.plank), { opacity: 0.66, sw: 0.35 });
  for (const z of [0.39, 3.27]) line([[aisle, passage(aisle) + z], [mid, passage(mid) + z]], 0.34, close);
  for (const x of [aisle, mid, forecastle[0], endOfHold]) division(x);
  body(band(1.32, aisle, sole, hull.plank), "plank", { sw: 1.26 });
  body(rect(mid, forwardSole - hull.plank, endOfHold, forwardSole), "plank", { sw: 1.26 });
  // The covers are inferred between the beams for the transfer of powder.
  for (const [x, z] of [[(hull.beamStations[2] + hull.beamStations[3]) / 2, sole],
    [(ladderFore[0] + ladderFore[1]) / 2, () => forwardSole]]) {
    const w = spaces.ladderBreadth * 0.4;
    beyond(band(x - w, x + w, z, hull.plank, 2), { sw: 0.39 });
    assumed(band(x - w, x + w, a => z(a) + 0.14, hull.plank + 0.14, 2), { closed: true });
    seam([[x - w, z(x - w)], [x - w, z(x - w) - 0.53]], close);
    seam([[x + w, z(x + w)], [x + w, z(x + w) - 0.53]], close);
  }
  const floor = bottom + spaces.lockerRise;
  assumed([[locker[0], sole(locker[0]) - hull.plank], [locker[0], floor], [locker[1], floor],
    [locker[1], sole(locker[1]) - hull.plank]], { sw: 0.6 });
  for (const x of berths) {
    assumed([[x, sole(x)], [x, deck(x) - hull.plank]], { opacity: 0.78 });
  }
  for (let i = 1; i < berths.length; i++) {
    const x = berths[i - 1], w = berths[i] - x;
    beyond(band(x + 0.1, x + w - 0.1, u => sole(u) + 1.76, 0.4, 2), { sw: 0.41, ...close });
    for (const a of [x + 0.19, x + w - 0.19]) {
      line([[a, sole(a)], [a, sole(a) + 1.73]], 0.42, close);
      line([[a, sole(a) + 0.64], [a + (a < x + w / 2 ? 1 : -1) * 0.64, sole(a) + 1.24]], 0.31, fine);
    }
  }
  // The open stern window lies beside the post, beyond the section.
  // Profile the rebate and the projecting sill without cutting the post.
  const win = [[1.38, first], [2.29, first], [2.17, last], [1.27, last]];
  beyond(win, { sw: 0.92 });
  for (const [z, dir, reach] of [[first, -1, 2.68], [last, 1, 2.48]]) {
    const edge = z + dir * 0.24;
    beyond([[1.21, z], [reach, z], [reach, z + dir * 0.11], [reach - 0.17, edge],
      [1.21, edge]], { sw: 0.98 });
    seam([[1.27, z + dir * 0.11], [reach, z + dir * 0.11]], close);
    for (const j of [1.44, 2.12]) beyond(circle(j, z + dir * 0.12, 0.046, 9), { sw: 0.19, ...fine });
  }
  for (const f of [0.19, 0.64, 0.82]) {
    line([lerp(win[0], win[1], f), lerp(win[3], win[2], f)], 0.39, f === 0.82 ? close : {});
  }
  for (const f of [0.17, 0.83]) {
    const z = first + (last - first) * f;
    beyond(rect(1.44, z - 0.12, 1.92, z + 0.12), { sw: 0.45, ...close });
    seam([[1.63, z - 0.12], [1.63, z + 0.12]], fine);
  }

  const [a, b, , height] = table, top = sole(b) + height;
  beyond(rect(a, top - 0.14, b, top), { ...close, sw: 0.62 });
  // Carry the table on the two beams under it, clear of the powder cover.
  for (const x of hull.beamStations.filter(x => between(x, table))) {
    beyond(rect(x - 0.1, sole(x), x + 0.1, top - 0.14), { ...close, sw: 0.45 });
    for (const h of [0.29, 0.47]) seam([[x - 0.14, top - h], [x + 0.14, top - h]], fine);
  }
  const lamp = (a + b) / 2, lampZ = deck(lamp) - spaces.lampFall;
  line([[lamp, lampZ + 0.52], [lamp, deck(lamp) - hull.plank]], 0.35, close);
  beyond([[lamp - 0.19, lampZ - 0.32], [lamp - 0.235, lampZ + 0.27], [lamp, lampZ + 0.52],
    [lamp + 0.235, lampZ + 0.27], [lamp + 0.19, lampZ - 0.32]], { ...close, sw: 0.41 });
  for (const z of [lampZ + 0.24, lampZ - 0.26]) line([[lamp - 0.26, z], [lamp + 0.26, z]], 0.37, fine);
  rigging(d);
  for (const [ladder, house] of [[ladderAft, spaces.companion], [ladderFore, spaces.hood]]) {
    const [foot, head] = ladder, u = soleAt(foot), v = deck(head), [x, y, , rise] = house;
    const roof = deck((x + y) / 2) + rise;
    if (house === spaces.companion) {
      // Leave a reveal at the rail ends, but run the chains down to the
      // roof. The hidden portions are projected over the house below.
      const reveal = d.masts[0].chains[0] - rig.deadeye;
      d.rows.push({ d: polyPath([[x - 0.54, roof + 1.17], [reveal, roof + 1.17],
        [reveal, roof], [y + 0.66, roof],
        [y + 0.66, deck(y + 0.66) + 0.09], ...range(y + 0.66, x - 0.54, 14, t => [t, deck(t) + 0.09])]
        .map(p => d.point(...p)), true), fill: "paper", role: "beyond" });
    }
    // The far cheek can be seen between the treads.
    line([[foot - 0.23, u + 0.04], [head - 0.23, v]], 0.38, close);
    beyond(limb([[foot, u], [head, v]], 0.23), { sw: 0.71 });
    for (let i = 1; i < spaces.treads; i++) {
      const [r, z] = lerp([foot, u], [head, v], i / spaces.treads);
      beyond(rect(r - 0.43, z - 0.12, r + 0.27, z), { sw: 0.49 });
      seam([[r - 0.4, z - 0.07], [r + 0.23, z - 0.07]], fine);
    }
    beyond([[x, deck(x)], [x, roof - 0.13], [y, roof - 0.13], [y, deck(y)],
      ...range(y, x, 6, j => [j, deck(j)])], { sw: 0.79 });
    body(rect(x - 0.25, roof - 0.18, y + 0.26, roof), "plank", { sw: 1.27 });
    if (house === spaces.companion) {
      line([[x - 0.25, roof - 0.25], [y + 0.26, roof - 0.25]], 0.67);
      for (const j of [x, y]) {
        beyond(rect(j - 0.04, roof - 0.48, j + 0.19, roof - 0.26), { sw: 0.58 });
        seam([[j + 0.04, roof - 0.48], [j + 0.04, deck(j)]], fine);
      }
    }
    for (const j of [x, y]) body(rect(j, deck(j), j + 0.15, roof - 0.18), "timber", { sw: 0.83 });
    const splitAt = ladder === ladderAft ? foot - 0.29 : foot + 0.44;
    for (const j of [splitAt, head - 0.19]) {
      line([[j, deck(j)], [j, roof - 0.18]], 0.47, close);
      line([[j + 0.095, deck(j)], [j + 0.095, roof - 0.18]], 0.31, fine);
    }
    for (const j of [x + 0.51, y - 0.37])
      beyond([[j, roof - 0.18], [j, roof - 0.86], [j + (j > foot ? -0.63 : 0.63), roof - 0.18]], { sw: 0.49 });
    for (let z = roof - 0.82; z > deck(x); z -= hull.plankBreadth) seam([[x + 0.15, z], [y, z]], { opacity: 0.6, ...fine });
    if (ladder === ladderAft) {
      const hung = range(x + 0.46, y - 0.46, 18, j => [j, roof - 0.56 - 2.6 * Math.sin(Math.PI * (j - x) / (y - x))]);
      line(hung, 0.56);
      line(hung.map(([j, z]) => [j, z - 0.66 * Math.sin(Math.PI * (j - x) / (y - x))]), 0.51, close);
      for (const t of [0, 1]) {
        const j = t ? y : x;
        line([[j, roof - 0.52], hung[t * (hung.length - 1)]], 0.48, close);
      }
      for (const j of d.masts[0].chains.filter(j => between(j, house))) {
        const toe = hull.beamStations.findLast(t => t <= j), z = deck(toe);
        const bolt = z - hull.plank - hull.beamDepth / 2;
        d.hidden([[j, roof - 0.26], [toe, z]], { sw: 0.55 });
        line([[toe, z], [toe, bolt]], 0.88);
        beyond(circle(toe, bolt, 0.111), { sw: 0.59 });
      }
    }
  }
  const [bird, breadth, heightCage] = spaces.cage, baseZ = deck(bird) - heightCage - 1.52;
  const cageTop = t => baseZ + heightCage - 0.61 * (1 - Math.sqrt(Math.max(0, 1 - t * t)));
  const cage = range(-1, 1, 13, t => [bird + t * breadth / 2, cageTop(t)]);
  beyond([[bird - breadth / 2, baseZ], ...cage, [bird + breadth / 2, baseZ]], { sw: 0.51, ...close });
  line([[bird, cageTop(0)], [bird, deck(bird) - hull.plank]], 0.43, close);
  for (const [x, z] of cage.slice(1, -1)) seam([[x, baseZ], [x, z]], { ...fine, sw: 0.17 });
  const rack = galley[0] + 0.54;
  for (const [i, size] of [0.48, 0.37, 0.33].entries()) {
    const x = rack + i * 0.98, z = deck(x) - 1.42 - size;
    line([[x, z + size], [x, deck(x) - hull.plank]], 0.34, close);
    beyond(circle(x, z, size, 22), { ...close, sw: 0.35 });
    seam(circle(x, z, size * 0.7, 17), { ...fine, closed: true });
  }
}

// A single vertical interval is removed from the rig. Retain the actual rake
// and transverse projection of every stay on both sides of the break.
const aloft = z => z - (rig.gap[1] - rig.gap[0]) + 1.72;
function rigging(d) {
  const { deck, rail, bottom, masts, line, body, beyond, seam, close, fine } = d;
  const [low, high] = rig.gap;
  const [span, depth, cap] = rig.trees;
  for (const m of masts) {
    const { at, heel, head, diameter, partner, chains, station } = m;
    const step = at(heel);
    const half = rig.stepBreadth / 2;
    const seat = d.keelson;
    body([[step - half, seat(step - half)], [step - half + 0.33, heel], [step + half - 0.33, heel], [step + half, seat(step + half)]],
      "plank", { sw: 1.2 });
    for (const sign of [-1, 1]) {
      const f = step + sign * 1.18;
      line([[f, bottom - hull.keelson * 0.86], [f, heel]], 0.74, fine);
      line([[f - 0.09, heel], [f + 0.09, heel]], 0.67, fine);
    }
    const dead = rig.deadeye / 2;
    const [left, right, , rise] = spaces.companion;
    const roof = deck((left + right) / 2) + rise;
    // Keep the upper eyes on their shrouds. At the house the two lower
    // eyes sit just above the roof in projection, on shorter lanyards.
    const upperEye = x => rail(x) + 1.27 + (between(x, spaces.companion) ? 0.93 : 0);
    const shroud = (x, z) => {
      const foot = upperEye(x);
      return lerp([x, foot], [at(head), head], (z - foot) / (head - foot))[0];
    };
    for (const x of chains) {
      const behind = between(x, spaces.companion);
      const z = behind ? roof + dead + 0.17 : rail(x) - 0.49;
      const span = upperEye(x) - z;
      if (behind) line([[x, roof], [x, z]], 0.88);
      else {
        line([[x - 0.12, deck(x) - 0.23], [x, z]], 0.88);
        beyond(circle(x - 0.12, deck(x) - 0.24, 0.105), { sw: 0.61 });
      }
      for (const dz of [0, span]) {
        beyond(circle(x, z + dz, dead, 20), { sw: 0.83 });
        seam(circle(x, z + dz, dead * 0.79, 18), { ...close, closed: true });
        for (const [i, a] of [-1, 0, 1].entries()) {
          const v = z + dz + (dz ? 1 : -1) * (i === 1 ? 0.16 : -0.102);
          beyond(circle(x + a * 0.156, v, 0.057, 7), { sw: 0.19, fill: "ink", ...fine });
        }
      }
      for (const i of [-1, 0, 1]) {
        const offset = !i ? -0.16 : 0.102;
        line([[x + i * 0.156, z + offset], [x + i * 0.156, upperEye(x) - offset]], 0.36);
      }
      line([[x, upperEye(x) + dead], [shroud(x, low), low]], 0.75);
      line([[shroud(x, high), aloft(high)], [at(head), aloft(head)]], 0.75);
    }
    for (let z = Math.max(...chains.map(upperEye)) + 1.28; z <= head; z += rig.ratline) {
      if (between(z, rig.gap)) continue;
      const here = z > high ? aloft(z) : z;
      line(chains.flatMap((x, i) => {
        const p = shroud(x, z), next = chains[i + 1];
        return next ? [[p, here], [(p + shroud(next, z)) / 2, here - 0.061]] : [[p, here]];
      }), 0.34);
    }
    const lead = at(head);
    const sheave = [lead - 1.37, aloft(head) - 1.14];
    const falls = [station - 1.09, partner + 1.11];
    // Tackles lead out to the channels. The same missing interval cuts the
    // falls as cuts the masts, so no rope bridges a gap out of scale.
    for (const t of [-1, 1]) {
      const heelX = falls[0] + 0.092 * t;
      const atZ = z => heelX + (sheave[0] - falls[0]) * (z - falls[1]) / (head - 1.14 - falls[1]);
      line([[heelX, falls[1]], [atZ(low), low]], 0.46);
      line([[atZ(high), aloft(high)], [sheave[0] + 0.092 * t, sheave[1]]], 0.46);
    }
    for (const [x, z] of [falls, sheave]) {
      beyond(ellipse(x, z, 0.22, 0.37, 20), { sw: 0.7 });
      beyond(ellipse(x, z, 0.14, 0.24, 15), { sw: 0.31, ...close });
      beyond(circle(x, z, 0.046, 10), { sw: 0.24, ...fine });
    }
    line([[sheave[0], sheave[1] + 0.4], [lead - 1.44, aloft(head)]], 0.66);
    line([[falls[0], falls[1] - 0.36], [falls[0], partner]], 0.72);
    function spar(a, b, level) {
      const width = z => diameter * 0.5 * (1 - 0.36 * Math.max(0, (z - partner) / (head - partner)));
      const brokenEnd = (z, sign) => {
        const x = at(z), y = level(z), w = width(z);
        return [[x - w, y], [x - w * 0.42, y + sign * 0.13], [x, y - sign * 0.22], [x + w * 0.4, y + sign * 0.1], [x + w, y]];
      };
      const end = (z, sign) => z === low || z === high ? brokenEnd(z, sign) : [[at(z) - width(z), level(z)], [at(z) + width(z), level(z)]];
      const pts = [...end(a, -1), ...end(b, 1).reverse()];
      beyond(pts);
      body(pts, "plank", { sw: 1.39, angle: 90 - m.rake * 57.3 });
    }
    spar(heel, low, z => z);
    spar(high, head + cap, aloft);
    const top = at(head), z = aloft(head);
    // The end-on view of the after shrouds narrows to the hounds.
    for (const [i, x] of chains.entries()) {
      const lead = i === 0 || i === chains.length - 1;
      if (lead) line([[shroud(x, high), aloft(high)], [top + (i ? 1 : -1) * 1.29, z + depth]], 0.54, close);
    }
    beyond(rect(top + 0.42, z - 0.68, top + diameter, z + 0.32));
    const foot = z - 0.68, topHeight = aloft(rig.topEnd - (masts[0].head - head));
    const small = top + diameter * 0.76;
    beyond(limb([[small, foot], [small - m.rake * (topHeight - foot), topHeight]], [diameter * 0.55, diameter * 0.5]), { sw: 1.01 });
    beyond(rect(top - 0.72, z + cap - 0.47, top + diameter, z + cap), { sw: 0.92 });
    for (const sign of [-1, 1]) {
      const x = top + sign * diameter * 0.315;
      beyond([[x, z - 1.76], [x, z], [x + sign * 0.86, z], [x + sign * 0.82, z - 0.38],
        [x + sign * 0.45, z - 0.79], [x + sign * 0.23, z - 1.76]], { sw: 0.71 });
      for (const y of [0.47, 1.27]) beyond(circle(x + sign * 0.154, z - y, 0.061), { ...fine, sw: 0.37 });
      const edge = station + sign * diameter / 2;
      beyond([[edge, partner], [edge + sign * 0.76, partner], [edge + sign * 0.68, partner + 0.33],
        [edge + sign * 0.14, partner + 0.51], [edge, partner + 0.82]], { sw: 0.78 });
      for (const y of [-0.12, 0.69]) seam([[edge, partner + y], [edge + sign * 0.11, partner + y]], fine);
    }
    beyond(rect(top - span / 2, z, top + span / 2, z + depth), { sw: 0.96 });
    for (const x of [-1.85, -0.97, 1.64])
      body(rect(top + x, z + depth, top + x + depth, z + depth * 2.02), "timber", { sw: 0.68 });
    for (const sign of [-1, 1]) {
      const eye = [top + sign * 1.96, z + depth];
      line([eye, [top + sign * 0.67, z + cap - 0.13]], 0.45);
      line([[eye[0] + sign * 0.16, eye[1]], [top + sign * 0.6, z + cap - 0.13]], 0.37, close);
    }
    for (const y of [z + cap - 0.92, z - 1.77, partner + 1.57]) {
      const x = at(y > partner + 2 && y >= aloft(high) ? y + high - low - 1.72 : y);
      const width = y > partner + 2 ? diameter * 0.367 : diameter * 0.55;
      beyond(rect(x - width, y, x + width, y + 0.16), { sw: 0.45, ...close });
      for (const f of [0.04, 0.095]) seam([[x - width, y + f], [x + width, y + f]], { ...fine, sw: 0.17 });
    }
  }

  const sheetBand = 0.266;
  for (const spar of [rig.boom, rig.bowsprit, rig.jibBoom]) {
    const [a, b, width] = spar;
    const shape = limb([a, b], [width, width * 0.69]);
    beyond(shape, { sw: 1.1 });
    if (spar !== rig.boom) body(shape, "plank", { sw: 1.22, angle: -18 });
    for (const f of [0.25, 0.71]) seam([lerp(shape[0], shape[3], f), lerp(shape[1], shape[2], f)], fine);
    const bands = spar === rig.bowsprit ? [0.289, 0.356, 0.82, 0.93, 0.98] : [0.06, 0.875, 0.965];
    if (spar === rig.boom) bands.push(sheetBand);
    if (spar === rig.jibBoom)
      for (const x of [82.21, 84.68]) {
        const pointOn = s => lerp(s[0], s[1], (x - s[0][0]) / (s[1][0] - s[0][0]))[1];
        const low = [x + 0.14, pointOn(rig.bowsprit) - 0.47], high = [x - 0.41, pointOn(rig.jibBoom) + 0.27];
        beyond(limb([low, high], 0.3), { sw: 0.72 });
        for (const f of [-0.07, 0.07]) seam([[low[0] + f, low[1]], [high[0] + f, high[1]]], close);
      }
    for (const f of bands) {
      const start = lerp(shape[3], shape[2], f), end = lerp(shape[3], shape[2], f + 0.009);
      beyond([lerp(shape[0], shape[1], f), lerp(shape[0], shape[1], f + 0.009), end, start], { ...close, sw: 0.49 });
      if (spar === rig.boom && f === sheetBand) afterTackle(d, start, end);
    }
  }
  for (const [i, spar] of [rig.bowsprit, rig.jibBoom].entries()) {
    const a = [70.35, hull.water + 0.36 + i * 0.43], b = lerp(spar[0], spar[1], 0.935);
    const sag = lerp(a, b, 0.52);
    line(range(0, 1, 24, t => cubic([a, [sag[0], sag[1] - 0.44], b], t)), i ? 0.62 : 0.81);
    const lead = lerp(a, b, 0.16);
    for (const [x, z] of [a, lead, b]) {
      beyond(ellipse(x, z, 0.28, 0.13, 13), { sw: 0.64 });
      beyond(circle(x, z, 0.046), { sw: 0.26, ...fine });
    }
  }
}

// Lead both parts from the underside of the boom band to the sloping deck.
function afterTackle({ deck, line, beyond, fine }, a, b) {
  const foot = ([x]) => [x + 0.4, deck(x + 0.4)];
  for (const end of [a, b]) line([end, foot(end)], 0.45);
  const centre = lerp(a, b, 0.5);
  for (const f of [0.12, 0.84]) {
    const [x, z] = lerp(centre, foot(centre), f);
    beyond(ellipse(x, z, 0.23, 0.4, 17), { sw: 0.6 });
    beyond(circle(x, z, 0.138, 13), { ...fine, sw: 0.29 });
  }
}

function deckFittings(d) {
  const { deck, line, beyond, seam, close, fine, assumed } = d;
  const { gun, hawse, hawser } = fittings;
  const arm = hull.rudder.at(-1);
  const tiller = [arm[0] + hull.tillerArm, arm[1] + 0.74];
  beyond(limb([arm, lerp(arm, tiller, 0.72), tiller], [0.45, 0.31, 0.18]), { sw: 0.93 });
  for (const t of [0.03, 0.21, 0.82]) {
    const [x, y] = lerp(arm, tiller, t);
    beyond(rect(x, y - 0.23, x + 0.14, y + 0.23), { ...close, sw: 0.36 });
  }
  beyond(circle(hawse[0], hawse[1], hawse[2] * 0.61, 17));
  beyond(circle(hawse[0], hawse[1], hawse[2] * 0.47, 17), { ...close, sw: 0.52 });
  const cable = limb([hawse.slice(0, 2), hawser], 0.19);
  beyond(cable, { sw: 0.68 });
  for (let f = 0.06; f < 0.98; f += 0.027)
    seam([lerp(cable[0], cable[1], f), lerp(cable[3], cable[2], f + 0.012)], { ...fine, sw: 0.29 });

  const trunnion = gun.trunnionInches / 12, x = gun.station, z = deck(x) + gun.axisHeight;
  const a = x - trunnion, b = a + gun.length, bore = gun.boreInches / 24;
  assumed([[x - 1.69, deck(x)], [x - 0.37, deck(x) + 0.79], [x - 0.37, z - 1.34],
    [x + 0.37, z - 1.34], [x + 0.37, deck(x) + 0.79], [x + 1.69, deck(x)]], { sw: 0.78 });
  beyond([[x - 0.56, z - 1.34], [x - 0.78, z - 0.24], [x + 0.78, z - 0.24], [x + 0.56, z - 1.34]]);
  const pipe = [[a - 0.52, 0.08], [a - 0.31, 0.35], [a, gun.breech / 2],
    [x + 0.71, 0.54], [x + 1.24, 0.46], [b - 1.03, 0.355], [b - 0.68, 0.36], [b - 0.21, gun.muzzle / 2], [b, gun.muzzle / 2]];
  beyond([...pipe.map(([r, v]) => [r, z + v]), ...pipe.map(([r, v]) => [r, z - v]).reverse()], { sw: 0.88, fill: "land" });
  beyond(circle(a - 0.66, z, 0.196, 19), { sw: 0.53 });
  for (const [r, h] of [[a, 0.76], [a + 0.29, 0.67], [x - 1.27, 0.63], [x + 0.74, 0.57], [b - 1.28, 0.41], [b - 0.23, 0.49]])
    beyond(rect(r - 0.07, z - h, r + 0.07, z + h), { sw: 0.36 });
  for (const side of [-1, 1]) d.hidden([[a + 0.56, z + side * bore], [b, z + side * bore]], { ...fine, sw: 0.31, dash: [1, 0.68] });
  beyond(circle(x, z, bore * 1.43, 18), { sw: 0.7 });
  for (const [c, , diameter, height] of [fittings.apple, fittings.water]) {
    const floor = deck(c), bend = z => diameter / 2 * (1 - 0.164 * (2 * z / height - 1) ** 2);
    const edge = f => range(0, height, 14, z => [c + f * bend(z), floor + z]);
    beyond([...edge(1), ...edge(-1).reverse()], { sw: 0.94 });
    for (const f of [-0.92, -0.64, -0.25, 0.17, 0.53, 0.81, 0.94]) seam(edge(f), { sw: 0.33, ...(Math.abs(f) > 0.79 ? close : {}) });
    for (const ratio of [0.065, 0.22, 0.77, 0.93]) {
      const h = height * ratio, r = bend(h);
      beyond(rect(c - r, floor + h - 0.05, c + r, floor + h + 0.057), { sw: 0.46 });
      for (const f of [0.61, 0.72]) beyond(circle(c + f * r, floor + h, 0.027, 7), { ...fine, sw: 0.18 });
    }
  }
}

// Carry a few offsets from the half-plan to the body curves even when
// the page is seen whole. The numbers give distances, not frame counts.
const matched = new Set([10, 25, 50, 65]);
const stationMark = (d, at, label, st) => {
  const [x, y] = label;
  d.rule([at, [x, y + 3]], 0.56, { role: "plan" });
  d.rule(circle(...at, 1.53, 12), 0.46, { closed: true, fill: "ink", role: "plan" });
  d.text(d.feet(st), label, 11.3, { role: "dimension", italic: true });
};

function deckPlan(d) {
  const { L, B, beam, masts, stations, close, fine, line, assumed, beyond, cut, plan, point, text, rule } = d;
  const first = hull.counter.at(-1)[0], edge = hull.railBreadth;
  const sign = [1, -1];
  const outline = side => [...range(first, L - 5, 84, x => [x, side * beam(x)]), ...range(L - 5, L, 32, x => [x, side * beam(x)]).slice(1)];
  const inset = (side, shift) => outline(side).slice(0, -1).map(([x, y]) =>
    [x + shift * Math.max(0, -x / (-first)) - shift * Math.pow(x / L, 8), y - side * shift * (1 - Math.pow(Math.max(0, x / L), 21))]);
  const trace = (pts, sw, opts) => line(pts, sw, { plan: true, ...opts });
  const face = (pts, opts) => beyond(pts, { plan: true, ...opts });
  const divide = (pts, opts) => assumed(pts, { plan: true, sw: 0.57, ...opts });
  const mid = B / 2;
  // Fair the ends of the deck planks against the inside of the rail.
  const railEdge = inset(-1, edge);
  function limits(y) {
    const hits = [];
    for (const [i, a] of railEdge.slice(1).entries()) {
      const b = railEdge[i];
      if ((a[1] > y) !== (b[1] > y)) hits.push(lerp(a, b, (y - a[1]) / (b[1] - a[1]))[0]);
    }
    if (hits.length < 2 && y >= railEdge[0][1]) hits.unshift(railEdge[0][0]);
    return hits;
  }
  for (let y = -hull.plankBreadth, j = 0; y >= edge - mid; y -= hull.plankBreadth, j++) {
    const [a, b] = limits(y);
    if (!b) continue;
    const boxes = [[4.21, -4.28, 2.9], [34, -6.31, 5.88], [51.16, -3.96, 4.34]];
    let start = a;
    for (const [x, z, r] of boxes) if (y > z - 0.36 && y < z + 1.02) {
      trace([[start, y], [x - r, y]], 0.26, { opacity: 0.55 });
      start = x + r;
    }
    trace([[start, y], [b, y]], 0.26, { opacity: 0.55 });
    const prior = limits(y - hull.plankBreadth);
    for (const [i, x] of hull.beamStations.entries()) if (i % 5 === j % 5 && !boxes.some(([u,v,r]) => Math.abs(x-u) < r && Math.abs(y-v) < 1.7) && x > Math.max(a, prior[0]) && x < Math.min(b, prior[1])) {
      trace([[x, y], [x, y - hull.plankBreadth]], 0.34, fine);
      for (const f of [-1, 1]) face(circle(x + 0.156 * f, y - hull.plankBreadth / 2, 0.037, 7), { sw: 0.17, ...fine });
    }
  }
  for (const { x } of stations) {
    const e = beam(x);
    const p = point(x, 0), q = plan(x, e);
    for (const [a, b] of [[p[1] + 5, p[1] + 25], [p[1] + 46, q[1] - 16]])
      rule([[p[0], a], [q[0], b]], 0.33, { stroke: "faint", opacity: 0.69, role: "plan" });
    trace([[x, e], [x, e - 0.46]], 0.7);
    trace([[x, -e], [x, -e + 0.46]], 0.7);
    const index = Math.round(x / d.k);
    if (matched.has(index)) {
      stationMark(d, q, index === 65 ? [q[0] + 12, q[1] - 19] : [q[0], q[1] - 10], x);
    }
    else text(d.feet(x), [q[0], q[1] - 8], 6.2, { ...close, role: "dimension", italic: true });
  }
  for (const side of sign) {
    trace(outline(side), 1.53);
    trace(inset(side, edge), 0.97);
    trace(inset(side, edge * 0.44), 0.38);
    for (const x of hull.beamStations) {
      const y = u => side * beam(u);
      const a = hull.beamSided / 2;
      face([[x - a, y(x - a)], [x + a, y(x + a)], [x + a, y(x + a) - side * edge],
        [x - a, y(x - a) - side * edge]], { sw: 0.48 });
    }
  }
  const sternWidth = beam(first);
  trace([[first, -sternWidth], [first, sternWidth]], 1.4);
  trace([[first + edge, -sternWidth + edge], [first + edge, sternWidth - edge]], 0.87);
  face(rect(L, -beam(L), L + 0.82, beam(L)), { sw: 1.03 });
  const { table, gallery, berths, berthInboard, berthLength, galleryInner, galleryBreadth, galley, ladderAft, ladderFore } = spaces;
  const [aisle, midship] = gallery;
  divide([[aisle, 0], [aisle, galleryInner]]);
  divide([[aisle, galleryInner + galleryBreadth], [aisle, beam(aisle) - edge]]);
  divide([[midship, 0], [midship, galleryInner]]);
  divide([[midship, galleryInner + galleryBreadth], [midship, beam(midship) - edge]]);
  divide([[galley[1], 0], [galley[1], galleryInner]]);
  trace([[aisle, galleryInner], [midship, galleryInner]], 0.59);
  trace([[aisle, galleryInner + galleryBreadth], [midship, galleryInner + galleryBreadth]], 0.59);
  for (let x = aisle + spaces.sparPitch; x < midship; x += spaces.sparPitch)
    face(rect(x - 0.1, galleryInner - 0.11, x + 0.1, galleryInner + 0.11), { sw: 0.51 });
  face(rect(table[0], 0, table[1], table[2] / 2), { sw: 0.52 });
  for (let i = 1; i < berths.length; i++) {
    const a = berths[i - 1], b = berths[i], low = berthInboard, high = low + berthLength;
    divide([[a, low], [a, high], [b, high], [b, low]]);
    face(rect(a + 0.33, low + 0.09, b - 0.33, high - 0.09), { sw: 0.53 });
    for (const y of [low + 0.51, high - 0.56])
      trace([[a + 0.36, y], [b - 0.36, y]], 0.39, fine);
  }
  // Lower deck to port, upper deck to starboard, meeting exactly at A–A′.
  for (const [house, stair] of [[spaces.companion, ladderAft], [spaces.hood, ladderFore]]) {
    const [a, b, breadth] = house;
    face(rect(a, 0, b, -breadth / 2), { sw: 0.9 });
    face(rect(a + 0.22, -0.1, b - 0.24, -breadth / 2 + 0.21), { sw: 0.47 });
    const r = spaces.ladderBreadth / 2;
    face(rect(stair[0], r, stair[1], -r), { sw: 0.65 });
    for (let i = 1; i < spaces.treads; i++) {
      const x = stair[0] + (stair[1] - stair[0]) * i / spaces.treads;
      trace([[x, r], [x, -r]], 0.46);
      trace([[x + 0.085, r], [x + 0.085, -r]], 0.26, close);
    }
  }
  const [a, b, wide] = spaces.hatch;
  face(rect(a, 0, b, -wide / 2), { sw: 0.88 });
  face(rect(a + 0.21, 0, b - 0.21, 0.21 - wide / 2), { sw: 0.45 });
  for (let x = a + 0.41; x < b - 0.21; x += 0.25) trace([[x, 0], [x, 0.21 - wide / 2]], 0.29, close);
  for (let y = -0.26; y > 0.21 - wide / 2; y -= 0.23) trace([[a + 0.21, y], [b - 0.21, y]], 0.28, fine);
  for (const m of masts) {
    const { station: x, diameter, chains } = m;
    for (const r of [0.82, 0.51]) face(circle(x, 0, diameter * r, 28), { sw: 0.89 });
    const [left, right] = [chains[0] - 0.68, chains.at(-1) + 0.68];
    trace(band(left, right, j => -beam(j), 0.92, 12), 0.57, { closed: true });
    for (const x of chains) face(ellipse(x, -beam(x) - 0.73, rig.deadeye / 2, 0.14, 16), { sw: 0.73 });
  }
  const { gun } = fittings;
  const breech = gun.station - gun.trunnionInches / 12;
  face(rect(gun.station - 0.38, 0, gun.station + 0.38, -0.98));
  face([[breech, 0], [breech, -gun.breech / 2], [breech + gun.length, -gun.muzzle / 2], [breech + gun.length, 0]]);
  const heel = hull.rudder.at(-1)[0];
  face(circle(heel, 0, 0.48, 24));
  face([[heel, 0], [heel, -0.19], [heel + hull.tillerArm, -0.11], [heel + hull.tillerArm, 0]]);
  const [spritA, , thick] = rig.bowsprit;
  face([[spritA[0], 0], [spritA[0], -thick / 2], [L + 1.43, -thick * 0.44], [L + 1.43, 0]]);
  // The casks stand on the port half of the weather deck, above the
  // opened plan. A hidden rim gives their actual breadth and position.
  for (const [x, y, breadth] of [fittings.apple, fittings.water]) {
    d.hidden(circle(x, y, breadth / 2, 32), { plan: true, closed: true, sw: 0.46 });
    d.hidden(circle(x, y, breadth * 0.41, 29), { plan: true, closed: true, sw: 0.35, ...close });
  }
  cut(-7.62, L + 2.62, { size: 15 });
}

function bodyPlan(d) {
  const { B, stations, deck, rail, beam, rule, text, name, close, fine } = d;
  const x = 1195, y = 813;
  const at = (u, v) => [x + u * paper.scale, y - v * paper.scale];
  const line = (pts, sw, opts) => rule(pts.map(p => at(...p)), sw, { role: "plan", ...opts });
  const aft = stations.slice(0, 7), fore = stations.slice(6).reverse();
  const half = B / 2;
  line([[0, 0], [0, rail(aft[0].x) + 0.56]], 0.41);
  for (const level of [hull.keel, ...model.bodyLevels.map(z => z * d.k)]) {
    line([[-half, level], [half, level]], 0.36, { stroke: level === hull.water ? "blue" : "faint" });
    text(d.feet(level), at(half + 0.34, level - 0.15), 6, { ...close, anchor: "start", italic: true });
  }
  for (const [i, set] of [aft, fore].entries()) {
    const side = i ? 1 : -1;
    for (const [j, { x: st, beamAt, foot }] of set.entries()) {
      const top = deck(st);
      const curve = range(foot, top, 43, z => [side * beamAt(z), z]);
      if (foot > hull.keel) line([[0, foot], curve[0]], 0.52);
      line([...curve, [side * beam(st), rail(st)]], st === aft.at(-1).x ? 1.11 : 0.55);
      const dx = (j > 4 ? j - 4 : 0) * 0.38;
      if (matched.has(Math.round(st / d.k))) {
        const q = at(side * beam(st), rail(st));
        stationMark(d, q, [q[0] + (j === 1 ? 11 : -8), q[1] - (i ? 29 : 22)], st);
      } else text(d.feet(st), at(side * (beam(st) + dx), rail(st) + 0.54), 3.43,
        { ...fine, rotate: -70, anchor: "start" });
    }
    for (const edge of [deck, rail]) line(set.map(p => [side * beam(p.x), edge(p.x)]), 0.88);
    name(i ? "forward" : "after", at(side * 3.67, 16.19), 11.5, { italic: true });
  }
  line(rect(-hull.keelSided / 2, 0, hull.keelSided / 2, hull.keel), 1.08, { closed: true });
  name("offsets", [x, y + 26], 15, { ls: 2.5 });
}

// Night travel is along the outside of the ship in plan. All other
// stations, including the daylight boarding, are in section.
function locations(d) {
  const { deck, point, plan, sole, masts } = d, [m] = masts;
  const [barrel, , , h] = fittings.apple;
  const [heel, z] = hull.rudder.at(-1);
  const [hawser] = lerp(fittings.hawse, fittings.hawser,
    (fittings.hawse[1] - hull.water) / (fittings.hawse[1] - fittings.hawser[1]));
  const cover = (hull.beamStations[2] + hull.beamStations[3]) / 2;
  return {
    "hispaniola": point(34, 4.8),
    "space-under-the-cabin": point(cover, sole(cover) - 1.2),
    "hispaniola-cabin": point(6.3, sole(6.3) + 1.02),
    "six-stern-berths": point(18.78, sole(18.78) + 2.63),
    "hispaniola-sparred-gallery": point(33.6, 10.07),
    "hispaniola-galley": point(46.07, 7.93),
    "hispaniola-forecastle": point(61.74, 10.18),
    "fore-hold": point(spaces.ladderFore[0], spaces.forwardSole - 1.19),
    "companion": point(16.37, deck(16.37) + 2.17),
    "hispaniola-deck": point(fittings.gun.station, deck(fittings.gun.station) + 1.16),
    "apple-barrel": point(barrel, deck(barrel) + h / 2),
    "jolly-boat": point(-4.37, hull.water),
    "hispaniolas-gigs": point(hawser + 2.9, hull.water),
    "ben-gunns-handmade-boat": plan(hawser, -4.6),
    "hispaniola-bowsprit": point(...lerp(rig.jibBoom[0], rig.jibBoom[1], 0.36)),
    "hispaniola-fore-companion": point(53.36, deck(53.36) + 0.81),
    "hispaniola-main-mast": point(m.station, m.partner + 1.82),
    "hispaniola-mizzen-cross-trees": point(m.at(m.head), aloft(m.head) + rig.trees[1]),
    "hispaniola-after-deck": point(2.36, deck(2.36) + 0.87),
    "hispaniola-tiller": point(heel + 0.68 * hull.tillerArm, z + 0.68 * 0.74),
    "hispaniola-cut-hawser": point(...fittings.hawse),
    "coracle-at-stern-window": plan(-7.95, -2.95),
    "coracle-on-swell": point(93.06, hull.water + 4.26),
  };
}

function lettering(d, sectionLine, title) {
  const { L, B, H, deck, sole, masts, level, dimension, point, plan, caption, text, name, rule, close, fine, arm, feet, inches } = d;
  const [main, fore] = masts;
  const measured = (key, length) => {
    const label = caption(key);
    if (!label.includes(feet(length))) throw Error("Dimension changed for " + key);
    return label;
  };
  const left = { anchor: "start" }, right = { anchor: "end" };
  const italic = { italic: true }, heading = { ls: 2.7, role: "title" };
  const frame = rect(21, 21, 1379, 939);
  rule([...frame, frame[0]], 0.7, { role: "frame" });

  text(title.toUpperCase(), [62, 79], 28, { ...heading, ...left, ls: 3.5, weight: 600 });
  name("scale", [63, 111], 18, { ...left, ...italic, ls: 0.8 });
  text(sectionLine, [63, 142], 14, { ...left, role: "key" });
  rule([[63, 157], [312, 157]], 0.57);
  for (const [i, [key, role, sw, dash]] of [
    ["through", "cut", 1.8], ["beyond", "beyond", 0.75], ["obscured", "hidden", 0.5, [2.7, 1.8]], ["guide", "assumed", 0.5, [4, 2, 0.8, 2]]
  ].entries()) {
    const x = 63 + 141 * (i % 2), y = 179 + (i > 1 ? 20 : 0);
    rule([[x, y - 3.5], [x + 21, y - 3.5]], sw, { role, ...(dash ? {dash} : {}) });
    name(key, [x + 28, y], 11.5, left);
  }

  const leftX = 988, rightX = 1329;
  name("schedule", [leftX, 68], 16.6, { ...heading, ...left, ls: 1.37 });
  rule([[leftX, 80], [rightX, 80]], 0.76);
  for (const [i, [key, length]] of [["length", L], ["breadth", B], ["hold", H], ["spacing", fore.station - main.station]].entries()) {
    const y = 103 + i * 20;
    name(key, [leftX, y], 13.5, left);
    text(feet(length), [1250, y], 13.5, right);
    text(String((length * 0.3048).toFixed(2)) + " " + caption("metres"), [rightX, y], 13.5, right);
  }
  rule([[leftX, 174], [rightX, 174]], 0.53);
  name("estimates", [leftX, 194], 12.3, { ...left, ...italic });
  name("proportion", [leftX, 211], 11.3, left);
  name("assumptions", [leftX, 227], 11.3, left);

  name("cross-trees", [455, 84], 15, { ...left, ls: 0.81 });
  rule([[449, 80], [434, 80], point(main.at(main.head) + 0.59, aloft(main.head) + 0.53)]);
  name("mast-note", [455, 106], 11.3, { ...left, ...italic });
  name("tip", [600, 155], 11.5, italic);
  text(measured("break", rig.gap[1] - rig.gap[0]), [600, 188], 12.4, { ...italic, role: "dimension" });
  for (const m of masts) {
    const [u, v] = point(m.at(rig.gap[0]), rig.gap[0] + 0.78);
    rule([[u - 74, v], [u - 19, v], [u - 12, v - 4], [u - 12, v + 4], [u - 5, v], [u + 40, v]], 0.51);
  }
  name("main-mast", [458, 227], 13.3, left);
  rule([[454, 223], [447, 223], point(main.station + 0.65, main.partner + 1.82)]);
  name("foremast", [845, 227], 13.3, left);
  name("bowsprit", [1084, 268], 14.4, { rotate: -18.3, ls: 1.1 });
  rule([[1158, 244], [1165, 242], lerp(point(...rig.jibBoom[0]), point(...rig.jibBoom[1]), 0.36)]);
  name("hawser", [1082, 390], 12.6, left);
  rule([[1076, 386], [1060, 386], [1035, 360], point(69.94, 16.65)]);
  rule(circle(...point(69.94, 16.65), 1.04, 10), 0.39, { closed: true, fill: "ink" });
  name("tiller", point(4.88, 26.62), 11.5);
  rule([point(4.88, 26.51), point(5.28, 20.14)]);
  name("companion", point(13.51, 26.76), 12.6);
  rule([point(13.51, 26.31), point(13.51, 21.04), point(15.88, 18)]);
  name("swivel-gun", point(35.65, 23.69), 13.6);
  rule([point(35.65, 23.01), point(35.65, 20.1)], 0.48, { maxZoom: arm });
  name("apple-barrel", point(44.94, 20.64), 12.3);
  rule([point(44.68, 20.16), point(43.47, 17.64), point(43.32, 16.31)]);

  name("after-cabin", point(6.04, 13.16), 12.4, { maxZoom: arm });

  name("powder-space", point(8.5, 6.87), 12.1);
  name("main-hold", point(34.6, 4.97), 13.1, { ls: 1.89 });

  name("galley", point(44.88, 9.89), 11.8);
  name("forecastle", point(61.79, 9.68), 12.25);
  name("fore-hold", point(52.7, 4.85), 11.7);

  const inPlan = (key, p, size, opts = {}) =>
    name(key, p, size, { projection: "plan", target: p, ...opts });
  inPlan("after-cabin", plan(5.82, 3.97), 12.5);
  inPlan("berth", plan(24.91, 4.98), 11.7, { ...left, target: plan(19.66, 5.29) });
  rule([plan(24.43, 5.29), plan(20.14, 5.29)], 0.46);
  inPlan("sparred-gallery", plan(31.8, 8.22), 13.6, { ls: 1.51 });
  inPlan("fore-companion", plan(51.16, -3.96), 11.7);
  inPlan("galley", plan(45.22, 2.77), 11.1);
  inPlan("forecastle", plan(55.64, 5.23), 12.9, { ls: 1.15 });
  inPlan("after-deck", plan(4.21, -4.28), 11.5);
  inPlan("main-deck", plan(34, -6.31), 14.5, { ls: 2.13, maxZoom: arm });
  name("lower", [68, 596], 13.8, { ...left, ...italic, ls: 0.6 });
  name("upper", [68, 882], 13.8, { ...left, ...italic, ls: 0.6 });
  name("undercut", [570, 930], 13, { ls: 1.4 });

  level(hull.water, 86.38, 71.25, measured("water", hull.water), { italic: true });
  level(0, 86.38, 60.8, measured("sole", 0));
  level(deck(0), -5.08, 0, feet(deck(0)));
  level(sole(0), -5.08, 0, feet(sole(0)));
  dimension([0, 0], [L, 0], 42, measured("overall", L), { size: 12 });
  dimension([main.station, 27.57], [fore.station, 27.57], 6, feet(fore.station - main.station), { ...close, size: 7 });
  dimension([spaces.ladderAft[1], sole(spaces.ladderAft[1])], [spaces.ladderAft[1], deck(spaces.ladderAft[1])], 18, feet(d.k * model.ladderRise), { ...close, size: 6.2 });
  dimension([spaces.ladderFore[0], spaces.forwardSole], [spaces.ladderFore[0], deck(spaces.ladderFore[0])], -5, undefined, { ...fine });
  const { gun } = fittings, breech = gun.station - gun.trunnionInches / 12;
  dimension([breech, deck(gun.station) + gun.axisHeight + 0.72], [breech + gun.length, deck(gun.station) + gun.axisHeight + 0.72], -10, feet(gun.length), { ...close, size: 6.1 });
  name("cage", point(spaces.cage[0] + 0.62, 10.17), 2.83, fine);
  name("dishes", point(43.93, 10.94), 2.83, fine);
  name("light", point(7.78, 14.52), 3.4, fine);
  name("step", point(21.79, 4.74), 6.1, close);
  name("keelson", point(44.72, 3.92), 3.36, fine);
  name("joint", point(36.31, 1.87), 3.4, fine);
  name("hatch", plan(28.65, 1.54), 6.19, close);
  name("water-cask", point(62.09, 19.74), 6.5, close);
  name("boom", point(7.71, 25.92), 6.44, close);
  name("shrouds", point(17.18, 27.85), 6.11, { ...right, ...close });
  name("rudder", point(-4.12, 4.45), 6.28, { ...right, ...close });
  name("sternport", [48, 356], 11.4, left);
  rule([[118, 352], [136, 352], point(1.93, 14.83)], 0.51);
  rule(circle(...point(1.93, 14.83), 1.07, 10), 0.39, { closed: true, fill: "ink" });
  name("chain", point(58.19, 18.94), 3.5, { ...left, ...fine });
  name("frame", point(37.57, 12.19), 2.78, { ...fine, rotate: -90, anchor: "end" });
  const [apple, , barrel, height] = fittings.apple;
  dimension([apple + barrel / 2, d.deck(apple)], [apple + barrel / 2, d.deck(apple) + height], 5.7, feet(height), { ...fine, size: 3.54 });
  d.rows.at(-1).x -= 0.4; // Leave the descending 3 clear of the dimension line.
  const [first, second] = spaces.berths;
  dimension([first, spaces.berthInboard], [first, spaces.berthInboard + spaces.berthLength], -5, feet(spaces.berthLength), { ...fine, plan: true });
  dimension([second, spaces.berthInboard + spaces.berthLength], [spaces.berths[2], spaces.berthInboard + spaces.berthLength], -4.2, feet(second - first), { ...fine, plan: true });
  const gallery = spaces.galleryInner;
  dimension([spaces.gallery[1], gallery], [spaces.gallery[1], gallery + spaces.galleryBreadth], 5.82, inches(spaces.galleryBreadth), { ...fine, plan: true });
  dimension([fittings.gun.station - fittings.gun.trunnionInches / 12, deck(gun.station) + gun.axisHeight + 0.72],
    [fittings.gun.station, deck(gun.station) + gun.axisHeight + 0.72], -4.1, inches(gun.trunnionInches / 12), fine);
  dimension([main.station - main.diameter / 2, 0], [main.station + main.diameter / 2, 0], -22.6, inches(main.diameter), { ...fine, plan: true });
  dimension([fore.station - fore.diameter / 2, 0], [fore.station + fore.diameter / 2, 0], -22.6, inches(fore.diameter), { ...fine, plan: true });
  inPlan("main-deck", plan(34, -6.31), 8, { ...close, ls: 1.37 });
  return d.bars(1062, 892, { feet: 20, metres: 5 });
}

module.exports = { ship };
