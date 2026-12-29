// Real Ordnance Survey geometry for The War of the Worlds reference base map.
// Uses a north-up conformal British National Grid projection (1:1 km from TQ 30 80)
// over land-ground.json so coast, rivers, rolling chalk downs, Surrey & Essex woods,
// Victorian London's organic urban footprint, railways, and high roads align cleanly.
"use strict";

const K = require("../../kit/shapes");
const M = require("../../kit/map");
const S = require("./sculpt");
const D = require("./land-ground.json");

const { round, dist } = K;

// Conformal OS grid frame: x in [-43.5, +103.87] km, y in [-48.05, +53.0] km (1400 x 960).
// Gives Horsell Common & western Surrey ample left margin while framing Essex to Ostend cleanly.
const SCALE = 9.5;
const X0 = -43.5;
const Y1 = 53.0;
const MI_KM = 1.609344;
const DEG = 180 / Math.PI;
const BLEED = [-48, -48, 1448, 1008];
const RIVER_BOX = [-36, -36, 1436, 996];
const ROAD_BOX = [-24, -24, 1424, 984];

// Longitude & latitude (WGS84) to OSGB36 grid km relative to TQ 30 80 (530 km E, 180 km N).
function grid(lon, lat) {
  const a = 6377563.396, b = 6356256.909, F = 0.9996012717;
  const la0 = 49 / DEG, lo0 = -2 / DEG;
  const la = (lat - 0.000512) / DEG, lo = (lon + 0.00159) / DEG;
  const e2 = 1 - (b * b) / (a * a), n = (a - b) / (a + b);
  const s = Math.sin(la), c = Math.cos(la), t = Math.tan(la) ** 2;
  const nu = (a * F) / Math.sqrt(1 - e2 * s * s);
  const rho = (a * F * (1 - e2)) / (1 - e2 * s * s) ** 1.5;
  const et = nu / rho - 1, d = lo - lo0;
  const m = b * F * (
    (1 + n + 1.25 * n * n + 1.25 * n ** 3) * (la - la0)
    - (3 * n + 3 * n * n + 2.625 * n ** 3) * Math.sin(la - la0) * Math.cos(la + la0)
    + (1.875 * n * n + 1.875 * n ** 3) * Math.sin(2 * (la - la0)) * Math.cos(2 * (la + la0))
    - (35 / 24) * n ** 3 * Math.sin(3 * (la - la0)) * Math.cos(3 * (la + la0))
  );
  const N = m - 100000 + (nu / 2) * s * c * d * d + (nu / 24) * s * c ** 3 * (5 - t + 9 * et) * d ** 4;
  const E = 400000 + nu * c * d + (nu / 6) * c ** 3 * (nu / rho - t) * d ** 3 + (nu / 120) * c ** 5 * (5 - 18 * t + t * t + 14 * et - 58 * t * et) * d ** 5;
  return [E / 1000 - 530, N / 1000 - 180];
}

const to = ([gx, gy]) => [round((gx - X0) * SCALE), round((Y1 - gy) * SCALE)];
const back = ([x, y]) => [X0 + x / SCALE, Y1 - y / SCALE];
const place = (lon, lat) => to(grid(lon, lat));
const unit = (u = "mi") => (u === "km" ? SCALE : SCALE * MI_KM);
const pairs = (flat) => Array.from({ length: flat.length / 2 }, (_, i) => [flat[2 * i], flat[2 * i + 1]]);
const signedArea = (r) => r.reduce((s, [x, y], i) => { const [X, Y] = r[(i + 1) % r.length]; return s + x * Y - X * y; }, 0) / 2;

function table({ x0, y0, c, nx, ny, step, data }) {
  const b = Buffer.from(data, "base64");
  return ([x, y]) => {
    const u = Math.max(0, Math.min(nx - 1.001, (x - x0) / c));
    const v = Math.max(0, Math.min(ny - 1.001, (y - y0) / c));
    const i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j;
    const g = (a, d) => b[(j + d) * nx + i + a];
    return step * ((g(0, 0) * (1 - p) + g(1, 0) * p) * (1 - q) + (g(0, 1) * (1 - p) + g(1, 1) * p) * q);
  };
}
const wideHeight = table(D.height), fineHeight = table(D.near), woodGrid = table(D.wood), NBOX = D.near;
const inNear = ([x, y]) => Math.min(x - NBOX.x0, y - NBOX.y0, NBOX.x0 + NBOX.c * (NBOX.nx - 1) - x, NBOX.y0 + NBOX.c * (NBOX.ny - 1) - y);
const height = (p) => { const t = Math.max(0, Math.min(1, inNear(p) / 4)); return t <= 0 ? wideHeight(p) : t >= 1 ? fineHeight(p) : wideHeight(p) * (1 - t) + fineHeight(p) * t; };

const beyond = ([x, y]) => x < -12 || y < -12 || x > 1412 || y > 972;
const densifyOuter = (pts) => pts.flatMap((a, i) => {
  const b = pts[(i + 1) % pts.length];
  const n = beyond(a) && beyond(b) ? Math.max(1, Math.ceil(dist(a, b) / 40)) : 1;
  return K.times(n, (k) => (k ? [round(a[0] + ((b[0] - a[0]) * k) / n), round(a[1] + ((b[1] - a[1]) * k) / n)] : a));
});

const inside = (p, ring) => {
  let on = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i], [c, d] = ring[j];
    if (b > p[1] !== d > p[1] && p[0] < ((c - a) * (p[1] - b)) / (d - b) + a) on = !on;
  }
  return on;
};

// Polyline topology cleaner & validator: excises braided river/road self-loops,
// duplicate points, and hairpin reversal spikes (> maxTurn) so every channel,
// railway, road, and passage is a single smooth non-crossing path.
function cross2(a, b, c) {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

function segHit(a, b, c, d) {
  const d1 = cross2(c, d, a), d2 = cross2(c, d, b);
  const d3 = cross2(a, b, c), d4 = cross2(a, b, d);
  if (!(((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0)))) return null;
  const denom = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
  if (Math.abs(denom) < 1e-9) return null;
  const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / denom;
  return [round(a[0] + t * (b[0] - a[0])), round(a[1] + t * (b[1] - a[1]))];
}

function turnDeg(a, b, c) {
  const ux = b[0] - a[0], uy = b[1] - a[1];
  const vx = c[0] - b[0], vy = c[1] - b[1];
  const lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy);
  if (lu < 1e-6 || lv < 1e-6) return 180;
  return (Math.acos(Math.max(-1, Math.min(1, (ux * vx + uy * vy) / (lu * lv)))) * 180) / Math.PI;
}

function cleanPolyline(raw, { maxTurn = 128, minStep = 0.8, loopTol = 1.6 } = {}) {
  let pts = raw.map((p) => [p[0], p[1]]);
  for (let pass = 0; pass < 60; pass++) {
    let changed = false;
    // 1. Remove consecutive near-duplicate vertices (preserving endpoints).
    const dedup = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const keep = i === pts.length - 1 || dist(pts[i], dedup.at(-1)) >= minStep;
      if (keep) {
        if (i === pts.length - 1 && dedup.length > 1 && dist(pts[i], dedup.at(-1)) < 0.25) dedup[dedup.length - 1] = pts[i];
        else dedup.push(pts[i]);
      } else {
        changed = true;
      }
    }
    pts = dedup;
    if (pts.length < 3) break;

    // 2. Excise closed / out-and-back spurs where a later vertex revisits an earlier vertex.
    let cutLoop = false;
    for (let i = 0; i < pts.length - 2 && !cutLoop; i++) {
      for (let j = pts.length - 1; j >= i + 2; j--) {
        if (dist(pts[i], pts[j]) < loopTol && j - i < pts.length * 0.7) {
          pts = [...pts.slice(0, i + 1), ...pts.slice(j + 1)];
          cutLoop = true;
          changed = true;
          break;
        }
      }
    }
    if (cutLoop) continue;

    // 3. Excise self-intersections (smallest span first so real bends stay intact).
    let bestHit = null;
    for (let i = 0; i < pts.length - 2; i++) {
      for (let j = i + 2; j < pts.length - 1; j++) {
        const hit = segHit(pts[i], pts[i + 1], pts[j], pts[j + 1]);
        if (hit && (!bestHit || j - i < bestHit.j - bestHit.i)) {
          bestHit = { i, j, hit };
        }
      }
    }
    if (bestHit) {
      pts = [...pts.slice(0, bestHit.i + 1), bestHit.hit, ...pts.slice(bestHit.j + 1)];
      changed = true;
      continue;
    }

    // 4. Strip sharpest reversal spike exceeding maxTurn.
    let worst = -1, worstAng = maxTurn;
    for (let i = 1; i < pts.length - 1; i++) {
      const ang = turnDeg(pts[i - 1], pts[i], pts[i + 1]);
      if (ang > worstAng) {
        worstAng = ang;
        worst = i;
      }
    }
    if (worst > 0) {
      pts.splice(worst, 1);
      changed = true;
      continue;
    }
    if (!changed) break;
  }
  return pts.map((p) => [round(p[0]), round(p[1])]);
}

function assertCleanPolyline(label, pts, maxTurn = 138) {
  for (let i = 0; i < pts.length - 2; i++) {
    for (let j = i + 2; j < pts.length - 1; j++) {
      if (segHit(pts[i], pts[i + 1], pts[j], pts[j + 1])) {
        throw Error(`war-worlds geometry: self-intersection on ${label} between seg ${i} and ${j}`);
      }
    }
  }
  for (let i = 1; i < pts.length - 1; i++) {
    const ang = turnDeg(pts[i - 1], pts[i], pts[i + 1]);
    if (ang > maxTurn) {
      throw Error(`war-worlds geometry: sharp reversal (${round(ang)} deg) on ${label} at vertex ${i} ${JSON.stringify(pts[i])}`);
    }
  }
}

// Adaptive simplification: fine along narrow tidal Thames, crisp along open sea coast.
function simplifyCoast(pts) {
  const out = [];
  let run = [], fine = pts[0][0] < 680;
  for (const p of pts) {
    const f = p[0] < 680;
    if (f !== fine && run.length > 1) {
      out.push(...M.simplify(run, fine ? 0.55 : 0.95).slice(0, -1));
      run = [run.at(-1)];
      fine = f;
    }
    run.push(p);
  }
  if (run.length) out.push(...M.simplify(run, fine ? 0.55 : 0.95));
  return out.map((p) => p.map(round));
}

// Build mainland & island polygons for land.coast (land = inside) cleanly from OS coast rings.
function buildCoast() {
  const rawRings = D.coast.map(pairs);
  const sea0 = rawRings[0];
  const shoreChain = sea0.filter(([gx]) => gx < 170);
  const southIdx = shoreChain.findIndex(([gx, gy]) => gx < 60 && gy < -68);
  const ordered = southIdx > 0 ? [...shoreChain.slice(southIdx), ...shoreChain.slice(0, southIdx)] : shoreChain;
  const mainlandGrid = [...ordered, [-65, ordered.at(-1)[1]], [-65, ordered[0][1]]];
  const mainlandClipped = M.clip(mainlandGrid.map(to), BLEED);
  const mainland = densifyOuter(simplifyCoast(mainlandClipped));

  const islands = [];
  for (let i = 1; i < rawRings.length; i++) {
    const a = signedArea(rawRings[i]);
    if (a <= 0) continue; // drop disconnected inland creek loops so no stray "lakes" appear in Essex
    const proj = M.clip(rawRings[i].map(to), BLEED);
    if (proj.length < 3 || Math.abs(signedArea(proj)) < 18) continue;
    const simp = M.ensureMinVertices(M.simplify([...proj, proj[0]], 0.85).slice(0, -1), 5, 1).map((p) => p.map(round));
    islands.push(simp);
  }
  return { coast: [mainland, ...islands], lakes: [] };
}

// Stitch real OS river segments strictly source -> mouth so standard-3 tapering widens downstream,
// every tributary meets its confluence cleanly, and every channel has zero knots or reversals.
function buildRivers() {
  const byName = new Map();
  for (const [name, , flat] of D.rivers) {
    if (!byName.has(name)) byName.set(name, []);
    byName.get(name).push(pairs(flat));
  }
  const seg = (name, idx, rev = false) => {
    const pts = byName.get(name)?.[idx];
    if (!pts) return [];
    return rev ? [...pts].reverse() : pts;
  };
  const join = (...parts) => {
    const out = [];
    for (const part of parts) {
      if (!part.length) continue;
      if (out.length && dist(out.at(-1), part[0]) < 0.05) out.push(...part.slice(1));
      else out.push(...part);
    }
    return out;
  };

  // Truncate upper Thames cleanly where it enters the tidal Thames polygon near Barnes/Kew (gx ~ -7.5).
  const thames0 = seg("River Thames", 0);
  const cutIdx = thames0.findIndex(([gx]) => gx > -7.5);
  const thamesLower = cutIdx > 1 ? thames0.slice(0, cutIdx + 1) : thames0;

  // River Wey: slice seg[0] cleanly up to the Weybridge junction before the Basingstoke/canal backtrack.
  const wey0 = seg("River Wey", 0);
  const weyCut = wey0.findIndex(([gx, gy]) => gx > -26.7 && gy > -23.5);
  const weyMid = weyCut > 0 ? wey0.slice(0, weyCut + 1) : wey0;

  // River Lea: single continuous Lea Valley channel (no canal figure-8 loop or northern knot).
  const lea1 = seg("River Lea", 1).slice(15, 23); // monotonically southward through Edmonton/Tottenham
  const lea3 = seg("River Lea", 3).slice(0, -1); // drop backward tail hook
  const lea4 = [seg("River Lea", 4)[0], ...seg("River Lea", 4).slice(5, 8)]; // clean channel past Hackney Marshes

  // River Blackwater: drop north-backtracking tail of seg[0] & canal loop at head of seg[2].
  const bw0 = seg("River Blackwater", 0).slice(3).reverse();
  const bw2 = seg("River Blackwater", 2).slice(5);

  const rawRivers = [
    // River Thames (Henley/Marlow -> Maidenhead/Windsor -> Chertsey -> Weybridge -> Walton -> Hampton -> Richmond -> Kew -> tidal mouth)
    ["River Thames", join(seg("River Thames", 3), seg("River Thames", 7), seg("River Thames", 8, true), seg("River Thames", 2), thamesLower)],
    // River Wey (Farnham -> Guildford -> Ripley -> Pyrford -> Byfleet -> Thames at Weybridge)
    ["River Wey", join([[-48.0, -37.2]], seg("River Wey", 1), weyMid, seg("River Wey", 2).slice(2))],
    // River Mole (Dorking -> Leatherhead -> Esher -> exact Thames confluence SW of Hampton Court)
    ["River Mole", join(seg("River Mole", 0), [[-14.46, -11.6]])],
    // River Wandle (Croydon -> Wimbledon -> tidal Thames at Wandsworth)
    ["River Wandle", join(seg("River Wandle", 1), seg("River Wandle", 0).slice(0, -1).reverse(), [[-4.8, -4.3]])],
    // River Brent (Hendon -> Brentford -> Thames)
    ["River Brent", join(seg("River Brent", 0), [[-11.9, -3.2]])],
    // River Colne (Herts/Middlesex -> Staines -> Thames)
    ["River Colne (Middlesex)", join(seg("River Colne", 4), seg("River Colne", 2), seg("River Colne", 5, true), seg("River Colne", 1), [[-26.5, -9.2]])],
    // River Lea (Luton -> Hertford -> Waltham Abbey -> clean single Lea Valley channel -> tidal Thames at Blackwall)
    ["River Lea", join(seg("River Lea", 2), seg("River Lea", 5), seg("River Lea", 0), lea3, lea1, lea4, [[6.4, 5.2], [7.2, 2.8], [8.5, 0.8], [9.4, -0.3]])],
    // River Stort (Bishop's Stortford -> exact River Lea confluence)
    ["River Stort", join(seg("River Stort", 0, true), seg("River Stort", 1, true), [[9.12, 29.12]])],
    // River Roding (Dunmow -> Chipping Ongar -> Barking Creek -> tidal Thames)
    ["River Roding", join(seg("River Roding", 1, true), seg("River Roding", 0).slice(1), [[15.7, 1.2], [16.2, -0.1]])],
    // River Chelmer (Thaxted -> Chelmsford -> exact Blackwater confluence at Maldon)
    ["River Chelmer", join(seg("River Chelmer", 0), [[55.53, 27.23]])],
    // River Blackwater (Braintree -> Coggeshall -> Maldon -> Blackwater Estuary)
    ["River Blackwater", join(seg("River Blackwater", 1), bw0, bw2, [[71.5, 29.6]])],
    // River Crouch (Billericay -> Wickford -> Crouch Estuary)
    ["River Crouch", join(seg("River Crouch", 0), seg("River Crouch", 1), [[72.5, 15.0]])],
    // River Colne (Essex -> Colchester -> Colne Estuary)
    ["River Colne (Essex)", join(seg("River Colne", 3), seg("River Colne", 0), [[79.2, 34.4]])],
    // River Medway (Tonbridge -> Maidstone -> Rochester -> tidal Medway Estuary)
    ["River Medway", join(seg("River Medway", 0), [[43.4, -12.0]])],
    // River Darent (Sevenoaks -> Dartford -> tidal Thames)
    ["River Darent", join(seg("River Darent", 0), seg("River Darent", 1, true), seg("River Darent", 2).slice(1), [[24.5, -0.8]])],
  ];

  const rivers = [];
  for (const [name, line] of rawRivers) {
    if (line.length < 2) continue;
    const cleaned = cleanPolyline(line.map(to), { maxTurn: 126, minStep: 0.9, loopTol: 2.2 });
    for (const piece of M.cut(cleaned, RIVER_BOX)) {
      const s = cleanPolyline(M.simplify(piece, 0.9), { maxTurn: 128, minStep: 0.8, loopTol: 1.8 });
      const totalLen = s.slice(1).reduce((sum, p, i) => sum + dist(p, s[i]), 0);
      if (s.length < 2 || totalLen < 12) continue; // drop tiny border edge-clip stubs
      assertCleanPolyline(name, s, 136);
      rivers.push(s);
    }
  }
  return rivers;
}

// Rolling chalk downs & uplands (in grid km) — broken cleanly at river gaps so no hill line crosses a river.
function buildHills() {
  const linesKm = [
    // Hog's Back (west of River Wey)
    [[-40.5, -31.5], [-36.5, -31.2], [-31.8, -30.8]],
    // Surrey Hills / North Downs between Wey and Mole (Newlands Corner -> Ranmore)
    [[-26.5, -29.8], [-21.5, -29.5], [-17.2, -28.8]],
    // North Downs between Mole and Darent (Box Hill -> Reigate -> Caterham -> Westerham)
    [[-11.8, -28.2], [-6.2, -27.2], [1.5, -26.2], [8.5, -24.8], [14.5, -22.8], [18.5, -22.2]],
    // Kent North Downs between Darent and Medway (Wrotham -> Halling)
    [[26.5, -20.2], [32.0, -19.2], [37.5, -17.2]],
    // East Kent Downs (east of Medway, ending cleanly west of the title plaque)
    [[48.5, -20.5], [52.5, -22.2], [55.2, -23.4]],
    // Greensand Ridge (Leith Hill / Pitch Hill south of Surrey Hills)
    [[-24.2, -36.5], [-18.0, -35.6], [-11.8, -34.8]],
    // Surrey Downs subtle secondary fold (Epsom / Banstead)
    [[-8.5, -23.5], [-2.5, -22.5], [4.0, -21.8]],
    // Chiltern Hills (west of Colne, and northeast Herts)
    [[-38.5, 19.5], [-34.0, 22.8], [-28.5, 26.8], [-23.0, 29.0]],
    [[3.0, 45.0], [11.0, 46.5], [19.0, 47.0]],
    // Highgate / Barnet / Epping upland ridge
    [[11.0, 15.0], [15.0, 19.5], [18.5, 22.5]],
    // Essex Danbury & Laindon hills
    [[32.0, 8.2], [38.5, 9.8]],
    [[48.5, 22.2], [54.0, 24.0]],
  ];
  return linesKm.map((line) => K.smooth(line.map(to), 16).map((p) => p.map(round)));
}

// Victorian London's real 1898 built-up extent (OS grid km) and Royal Parks / Commons.
const LONDON_EDGE = [
  [-9.9, 0.2], [-9.6, 1.6], [-8.6, 2.2], [-8.8, 3.9], [-7.2, 4.9], [-6.6, 6.0], [-5.2, 5.4],
  [-4.2, 6.6], [-2.9, 5.6], [-1.5, 5.9], [-1.7, 7.4], [-0.4, 7.9], [-0.2, 9.4], [0.8, 10.9],
  [2.2, 9.6], [3.1, 11.4], [3.7, 13.9], [4.8, 13.7], [4.6, 11.0], [4.7, 8.6], [5.5, 6.9],
  [6.2, 5.4], [6.9, 5.0], [7.3, 6.3], [6.8, 8.2], [7.0, 10.0], [8.9, 10.4], [9.9, 8.6],
  [11.3, 6.7], [13.4, 6.2], [13.5, 3.3], [12.3, 1.9], [13.7, 0.5], [13.9, -0.4], [16.2, -1.2],
  [15.6, -2.4], [12.6, -2.3], [11.2, -2.7], [10.6, -5.2], [9.1, -5.5], [8.8, -7.4], [7.6, -7.2],
  [6.9, -5.8], [6.2, -7.2], [6.6, -9.4], [5.2, -10.2], [3.4, -9.9], [2.2, -9.0], [0.4, -9.8],
  [-0.6, -8.4], [-1.9, -9.4], [-3.0, -8.4], [-2.3, -6.8], [-4.2, -6.3], [-6.7, -5.6], [-6.9, -3.6],
  [-8.4, -2.2],
];

const PARKS_KM = {
  hyde: [[-2.2, 1.0], [-2.0, -0.4], [-3.2, -0.6], [-4.6, -0.5], [-4.4, 0.7]],
  james: [[-0.3, -0.1], [-0.4, -0.5], [-1.1, -0.5], [-2.0, -0.2], [-1.6, 0.15]],
  regent: [[-1.5, 2.0], [-1.9, 2.0], [-2.8, 2.9], [-2.4, 3.6], [-1.6, 3.6], [-1.3, 2.9]],
  primrose: [[-2.4, 3.7], [-2.8, 4.1], [-2.3, 4.4], [-1.9, 3.9]],
  battersea: [[-2.6, -2.5], [-1.4, -2.6], [-1.5, -3.2], [-2.6, -3.3]],
  victoria: [[5.2, 3.4], [6.4, 4.2], [6.8, 3.9], [5.6, 3.0]],
  greenwich: [[8.6, -2.3], [9.4, -2.5], [9.6, -4.0], [8.5, -3.9]],
  heath: [[-3.5, 6.2], [-2.2, 5.6], [-1.9, 6.6], [-2.6, 7.6], [-3.8, 7.3]],
  clapham: [[-1.6, -4.9], [-0.8, -4.9], [-0.9, -5.8], [-1.9, -5.4]],
  richmond: [[-11.2, -5.2], [-9.2, -5.4], [-8.8, -7.8], [-10.4, -8.8], [-11.8, -7.5]],
  bushey: [[-15.4, -9.8], [-13.4, -9.6], [-13.2, -11.2], [-14.8, -11.4]],
  wimbledon: [[-8.6, -7.8], [-6.8, -7.6], [-6.6, -9.4], [-8.4, -9.6]],
};

// Signed distance from point p to polygon ring (positive inside, negative outside).
function polyDepth(p, ring) {
  let best = Infinity;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const ux = b[0] - a[0], uy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ux + (p[1] - a[1]) * uy) / (ux * ux + uy * uy || 1)));
    const d = Math.hypot(p[0] - a[0] - ux * t, p[1] - a[1] - uy * t);
    if (d < best) best = d;
  }
  return inside(p, ring) ? best : -best;
}

// Minimum distance from point p to a polyline.
function lineDist(p, line) {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i];
    const ux = b[0] - a[0], uy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ux + (p[1] - a[1]) * uy) / (ux * ux + uy * uy || 1)));
    const d = Math.hypot(p[0] - a[0] - ux * t, p[1] - a[1] - uy * t);
    if (d < best) best = d;
  }
  return best;
}

// Organic Victorian London urban blocks sculpted strictly inside the contiguous 1898 London extent:
// zero stray outlying town hexagons, zero bow-ties, cleanly divided by the Thames, arterial roads,
// and open green Royal Parks (Hyde Park, Regent's Park, Primrose Hill, Greenwich, etc.).
function buildBlocks() {
  const londonPx = LONDON_EDGE.map(to);
  const parkPolys = ["hyde", "james", "regent", "primrose", "battersea", "victoria", "greenwich", "heath", "clapham"]
    .map((k) => PARKS_KM[k].map(to));

  const THAMES_CORRIDOR = [
    [-11.0, -3.2], [-8.5, -3.5], [-6.5, -3.8], [-4.5, -4.4], [-2.5, -2.5], [0.0, -1.6],
    [1.4, -0.1], [3.5, 0.2], [5.8, -0.5], [8.5, -2.1], [11.0, -0.3], [14.0, -0.7], [17.5, -0.4],
  ].map(to);
  const ARTERIALS = [
    [[-10.2, 0.6], [-5.2, 0.9], [-2.0, 1.3], [1.6, 1.4], [5.0, 1.9], [9.5, 3.2], [14.0, 4.4]],
    [[-4.5, 2.0], [-1.5, 2.5], [1.4, 3.1], [4.5, 3.5], [8.5, 5.2], [12.5, 5.6]],
    [[-2.2, 1.2], [-4.6, 3.2], [-7.5, 5.8]],
    [[0.4, 2.5], [-0.4, 5.5], [0.6, 9.8], [3.8, 13.8]],
    [[3.3, 1.8], [3.6, 5.8], [4.4, 11.2]],
    [[-1.8, -0.5], [-4.5, -2.2], [-7.4, -4.4]],
    [[1.1, -0.2], [0.2, -3.5], [-1.4, -7.2], [-2.6, -9.8]],
    [[2.6, -0.5], [4.8, -3.2], [7.2, -5.8], [8.6, -8.2]],
    [[-5.5, -5.2], [-1.5, -4.6], [3.2, -4.4], [7.8, -3.6], [12.6, -2.6]],
  ].map((l) => l.map(to));

  const xs = londonPx.map((p) => p[0]), ys = londonPx.map((p) => p[1]);
  const bx0 = Math.floor(Math.min(...xs) - 14), by0 = Math.floor(Math.min(...ys) - 14);
  const bw = Math.ceil(Math.max(...xs) - bx0 + 14), bh = Math.ceil(Math.max(...ys) - by0 + 14);
  const cell = 2.0;
  const w = Math.round(bw / cell) + 1, h = Math.round(bh / cell) + 1;
  const field = new Float32Array(w * h);
  const nz = S.noise(37);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const x = bx0 + i * cell, y = by0 + j * cell;
      let d = polyDepth([x, y], londonPx) + (nz.many(x / 18, y / 18, 2) - 0.5) * 4.2;
      if (d <= 0) { field[j * w + i] = -4; continue; }
      const dt = lineDist([x, y], THAMES_CORRIDOR);
      if (dt < 5.5) d = Math.min(d, dt - 5.5);
      for (const pk of parkPolys) {
        const dp = polyDepth([x, y], pk);
        if (dp > -2.3) d = Math.min(d, -(dp + 2.3));
      }
      for (const av of ARTERIALS) {
        const da = lineDist([x, y], av);
        if (da < 2.2) d = Math.min(d, da - 2.2);
      }
      field[j * w + i] = d;
    }
  }

  const center = to([0.8, 0.2]);
  const blocks = [];
  for (const r of S.contours(field, w, h, 0)) {
    const pts = r.map(([x, y]) => [round(bx0 + x * cell), round(by0 + y * cell)]);
    const a = Math.abs(signedArea(pts));
    if (a < 55) continue;
    const simp = M.simplify([...pts, pts[0]], 1.25).slice(0, -1).map((p) => p.map(round));
    if (simp.length < 4) continue;
    const cx = simp.reduce((s, p) => s + p[0], 0) / simp.length;
    const cy = simp.reduce((s, p) => s + p[1], 0) / simp.length;
    const isCore = dist([cx, cy], center) < 42;
    blocks.push({
      points: M.ensureMinVertices(simp, 4, 1),
      kind: isCore ? "civic" : "district",
      hatch: isCore ? "cross" : "diagonal",
    });
  }
  return blocks;
}

// Organic Surrey pine woods, Epping Forest, North Downs woods (from OS D.wood), and London Royal Parks.
function buildForests(titleBox) {
  const cell = 10;
  const w = Math.round(1400 / cell) + 1, h = Math.round(960 / cell) + 1;
  let field = new Float32Array(w * h);
  const [tx, ty, tw, th] = titleBox;
  const inTitle = (x, y) => x > tx - 18 && x < tx + tw + 18 && y > ty - 18 && y < ty + th + 18;
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const x = i * cell, y = j * cell;
      if (inTitle(x, y)) continue;
      const g = back([x, y]);
      if (inside(g, LONDON_EDGE)) continue;
      if (g[0] > 65 && g[1] > 18) continue;
      const v = g[0] > -29 ? woodGrid(g) / 14 : (g[1] < -10 ? 0.55 : 0.2);
      field[j * w + i] = v;
    }
  }
  field = S.blur(field, w, h, 1);
  const raw = S.contours(field, w, h, 0.52);
  const woods = [];
  for (const r of raw) {
    const pts = r.map(([x, y]) => [round(x * cell), round(y * cell)]);
    const a = Math.abs(signedArea(pts));
    if (a < 580 || a > 42000) continue;
    const simp = M.simplify([...pts, pts[0]], 2.2).slice(0, -1).map((p) => p.map(round));
    if (simp.length >= 5) woods.push(simp);
  }
  const parks = ["hyde", "regent", "primrose", "heath", "richmond", "bushey", "wimbledon", "victoria", "greenwich", "battersea"].map((k) => {
    const pts = PARKS_KM[k].map(to);
    return M.ensureMinVertices(pts, 5, 1).map((p) => p.map(round));
  });
  return [...woods, ...parks];
}

// Estuarine saltings & coastal marshes (Foulness/Dengie flats, North Kent / Hoo marshes).
function buildMarshes() {
  const polyKm = [
    [[69.0, 12.2], [72.5, 11.4], [75.8, 14.0], [74.5, 18.2], [70.8, 19.6], [68.4, 16.5]],
    [[45.2, -3.8], [52.0, -3.6], [56.2, -5.2], [53.8, -7.2], [47.2, -6.8]],
    [[64.2, -13.0], [72.5, -13.5], [75.5, -16.2], [69.0, -17.2], [63.8, -15.6]],
  ];
  return polyKm.map((r) => K.smooth(r.map(to), 12, true).map((p) => p.map(round)));
}

// Trace a clean, spike-free slice of a real OS road or rail line between two grid-km coordinates.
function sliceLine(flat, fromG, toG, reach = 1.6) {
  const pts = cleanPolyline(pairs(flat).map(to), { maxTurn: 128, minStep: 0.8, loopTol: 1.8 });
  const aPx = to(fromG), bPx = to(toG);
  const near = (p) => pts.reduce((best, q, i) => (dist(q, p) < dist(pts[best], p) ? i : best), 0);
  const i = near(aPx), j = near(bPx);
  const part = i <= j ? pts.slice(i, j + 1) : pts.slice(j, i + 1).reverse();
  const simplified = M.simplify(part, reach);
  return cleanPolyline(simplified, { maxTurn: 128, minStep: 0.8, loopTol: 1.5 }).slice(1, -1).map((p) => p.map(round));
}

// Geographic border continuations (OS grid km) so trunk railways & high roads continue
// cleanly to the frame margin along their real Victorian corridors instead of stubbing mid-field.
const RAIL_TAIL_KM = {
  lswr: [[-35.5, -24.5], [-46.5, -29.2]],
  ger: [[85.0, 56.5]],
  gwr: [[-37.0, 0.5], [-47.5, -0.2]],
  lnwr: [[-36.5, 31.8], [-47.5, 39.5]],
  midland: [[-25.0, 48.0], [-29.0, 56.5]],
  "lswr-windsor": [[-31.0, -10.5], [-47.0, -13.5]],
  lbscr: [[-1.0, -54.0]],
  ser: [[88.0, -40.5], [106.0, -39.0]],
};
const ROAD_TAIL_KM = {
  portsmouth: [[-35.0, -35.5], [-47.0, -44.5]],
  bath: [[-38.0, -0.2], [-47.5, -1.0]],
  exeter: [[-36.5, -12.5], [-47.5, -17.5]],
  holyhead: [[-36.0, 49.5], [-43.0, 56.5]],
  epping: [[19.5, 48.5], [20.5, 56.5]],
  brighton: [[-3.5, -54.0]],
  dover: [[109.0, -42.0]],
};

// Victorian railways, high roads, London streets, and the Ostend steamer crossing for land.roads.
function buildRoads(roadName, ostendPt) {
  const roads = [];
  const addLine = (pts, kind, { name, minZoom = 1, reach = 1.4, label = kind } = {}) => {
    const clean = cleanPolyline(pts, { maxTurn: 128, minStep: 0.8, loopTol: 2.0 });
    for (const piece of M.cut(clean, ROAD_BOX)) {
      const s = cleanPolyline(M.simplify(piece, reach), { maxTurn: 128, minStep: 0.8, loopTol: 1.6 });
      if (s.length < 2) continue;
      assertCleanPolyline(name || label, s, 136);
      roads.push({ ...(name ? { name } : {}), kind, minZoom, points: s });
    }
  };
  const railPts = (key) => {
    let raw = pairs(D.rails[key]);
    // LTSR raw data includes a Pitsea-Upminster-Shenfield-Southend loop; keep the direct Thames-side line.
    if (key === "ltsr") raw = [...raw.slice(0, 18), ...raw.slice(90)];
    const tail = RAIL_TAIL_KM[key] || [];
    return [...raw, ...tail].map(to);
  };
  const roadPts = (key) => {
    let raw = pairs(D.roads[key]);
    // Maidstone road raw data doubles back from Maidstone to Staines; keep the London -> Maidstone leg.
    if (key === "maidstone") raw = raw.slice(0, 60);
    const tail = ROAD_TAIL_KM[key] || [];
    return [...raw, ...tail].map(to);
  };
  const rail = (key, name, minZoom = 1) => addLine(railPts(key), "rail", { name, minZoom, reach: 1.3, label: `rail.${key}` });
  const hwy = (key, name, kind = "highway", minZoom = 1) => addLine(roadPts(key), kind, { name, minZoom, reach: 1.5, label: `road.${key}` });

  // Named canonical railways & roads from sources/war-worlds/geography.json
  rail("lswr", roadName("road-lswr-main-line"), 1);
  rail("gnr", roadName("road-great-northern-railway"), 1);
  rail("ger", roadName("road-great-eastern-railway"), 1);
  // Essex Escape Road: Barnet -> Chipping Ongar -> Chelmsford (eastingold[0..32]) -> Tillingham -> Blackwater
  const eastToChelmsford = pairs(D.roads.eastingold).slice(0, 33);
  const essexPts = [
    ...pairs(D.roads.barnetcross),
    ...eastToChelmsford.slice(1),
    ...pairs(D.roads.tillingham),
    [72.8, 27.9],
  ].map(to);
  addLine(essexPts, "highway", { name: roadName("road-essex-escape"), minZoom: 1, reach: 1.5, label: "Essex Escape Road" });
  hwy("portsmouth", roadName("road-portsmouth"), "highway", 1);
  // Leatherhead Road: Woking/Maybury -> Pyrford -> Ripley -> Leatherhead -> Epsom -> London
  const leatherheadPts = [
    [-29.5, -21.6], [-28.0, -21.0], [-25.9, -20.2], [-24.7, -23.4], [-19.5, -23.5], [-13.7, -23.4],
    ...pairs(D.roads.epsomroad).reverse().filter(([, gy]) => gy > -23.4),
  ].map(to);
  addLine(leatherheadPts, "road", { name: roadName("road-leatherhead"), minZoom: 1.4, reach: 1.4, label: "Leatherhead Road" });

  // Secondary Victorian railways & arterial highways (uncluttered at zoom 1, rich on zoom)
  for (const k of ["gwr", "lnwr", "midland", "ser", "lbscr"]) rail(k, undefined, 1.4);
  for (const k of ["ltsr", "lswr-windsor", "crouch"]) rail(k, undefined, 1.8);
  for (const k of ["north", "edgware", "dover", "brighton", "bath", "southend"]) hwy(k, undefined, "road", 1.3);
  for (const k of ["epping", "hertford", "holyhead", "exeter", "maidstone", "weybridgeroad"]) hwy(k, undefined, "road", 1.8);

  // Real Victorian London main streets (revealed crisply on zooming into London)
  for (const flat of D.streets) {
    const pts = pairs(flat);
    if (!pts.some((p) => inside(p, LONDON_EDGE))) continue;
    const clipped = pts.filter((p) => inside(p, LONDON_EDGE)).map(to);
    if (clipped.length < 2) continue;
    const len = clipped.slice(1).reduce((s, p, i) => s + dist(p, clipped[i]), 0);
    if (len < 22) continue;
    const s = cleanPolyline(M.simplify(clipped, 1.1), { maxTurn: 128, minStep: 0.8, loopTol: 1.5 });
    if (s.length >= 2) {
      assertCleanPolyline("london-street", s, 136);
      roads.push({ kind: "street", minZoom: 2.0, points: s });
    }
  }

  // Ostend Steamer Crossing sea lane (Blackwater Estuary -> Off the Blackwater -> Ostend at eastern margin)
  roads.push({
    name: roadName("road-ostend-steamer-crossing"),
    kind: "sealane",
    minZoom: 1,
    points: [to([72.8, 27.9]), to([77.2, 27.6]), to([80.2, 24.0]), to([91.0, 21.8]), ostendPt],
  });
  return roads;
}

module.exports = {
  D, SCALE, X0, Y1,
  grid, to, back, place, unit, pairs, signedArea, inside, height,
  cleanPolyline, assertCleanPolyline,
  buildCoast, buildRivers, buildHills, buildBlocks, buildForests, buildMarshes, buildRoads, sliceLine,
};
