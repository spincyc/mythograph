const Journeys = ((map, labelsMod) => {
  const {
    catmullRomCubics,
    contains,
    coords,
    circle,
    group,
    maskTest,
    panelCells,
    path,
    pointsToPath,
    rect,
    round,
    sampleCubics,
    text,
    world,
  } = map;

  // Precomputed 16 search directions for conflict-free badge placement (computed once at module load).
  const BADGE_COS = new Float64Array(16);
  const BADGE_SIN = new Float64Array(16);
  for (let ai = 0; ai < 16; ai++) {
    const ang = (Math.PI * (ai * 7 - 1)) / 8;
    BADGE_COS[ai] = Math.cos(ang);
    BADGE_SIN[ai] = Math.sin(ang);
  }

  const letter = (i) => (i >= 26 ? letter(Math.floor(i / 26) - 1) : "") + String.fromCharCode(65 + (i % 26));
  const estimated = (data, name) =>
    !!data.geography.allEstimated || Object.hasOwn(data.places.estimates, name);
  const uncertainVisit = (route, step) => {
    const c = route?.visits?.[step]?.certainty;
    return !!c && c !== "canonical";
  };
  const color = (i, c, route) => {
    if (!route?.tint || c.ink) return c.routes[i % c.routes.length];
    if (!c.dark) return route.tint;
    // On dark/night maps, honor bright authored tints that clear the dark ground with strong contrast.
    return isHex(route.tint) && contrast(route.tint, isHex(c.paper) ? c.paper : "#141c2b") >= 3.2
      ? route.tint
      : c.routes[i % c.routes.length];
  };

  function position(data, name) {
    const p = Object.hasOwn(data.places.settlements, name)
      ? data.places.settlements[name]
      : Object.hasOwn(data.places.estimates, name)
        ? data.places.estimates[name]
        : null;
    if (!p) throw new Error("Unknown stop " + name);
    return p.slice(0, 2);
  }

  // Bounded LRU cache (capped at 4 worlds) storing per-world route segments + O(1) passage index.
  const SEG_CACHE_MAX = 4;
  const segCache = new Map();

  function clearSegCache() {
    segCache.clear();
  }

  function buildPassageIndex(data) {
    const passages = data.passages || [];
    const byPair = new Map();
    const coordsList = [];
    for (let i = 0; i < passages.length; i++) {
      const p = passages[i];
      const fwdKey = p.from + "\0" + p.to;
      let fwdArr = byPair.get(fwdKey);
      if (!fwdArr) {
        fwdArr = [];
        byPair.set(fwdKey, fwdArr);
      }
      fwdArr.push(p);
      if (!p.directed && p.from !== p.to) {
        const revKey = p.to + "\0" + p.from;
        let revArr = byPair.get(revKey);
        if (!revArr) {
          revArr = [];
          byPair.set(revKey, revArr);
        }
        revArr.push(p);
      }
      // A narrative break belongs to this pair only. Never snap it to nearby pins.
      if (p.break) continue;
      const pf = position(data, p.from);
      const pt = position(data, p.to);
      coordsList.push({ passage: p, fx: pf[0], fy: pf[1], tx: pt[0], ty: pt[1] });
    }
    return { byPair, coordsList };
  }

  function getSegCacheEntry(data) {
    const key = data.places || data;
    let entry = segCache.get(key);
    if (entry && entry.passages === data.passages && entry.geography === data.geography) {
      // Promote to MRU
      segCache.delete(key);
      segCache.set(key, entry);
      return entry;
    }
    if (entry) segCache.delete(key);
    while (segCache.size >= SEG_CACHE_MAX) {
      const oldestKey = segCache.keys().next().value;
      segCache.delete(oldestKey);
    }
    const { byPair, coordsList } = buildPassageIndex(data);
    entry = {
      passages: data.passages,
      geography: data.geography,
      segs: new Map(),
      passageIndex: byPair,
      passageCoords: coordsList,
      hasBreaks: coordsList.length < (data.passages?.length || 0),
    };
    segCache.set(key, entry);
    return entry;
  }

  function exactPassage(entry, a, b, name) {
    const relevant = entry.passageIndex.get(a + "\0" + b);
    return relevant?.find(p => p.names?.includes(name)) || relevant?.find(p => !p.names);
  }

  function breakBefore(data, route, i, entry = getSegCacheEntry(data), stops = route.stops) {
    if (!entry.hasBreaks || i <= 0 || i >= stops.length) return null;
    return exactPassage(entry, stops[i - 1], stops[i], route._stopNames?.[i] || route.name)?.break || null;
  }

  function findPassage(data, a, b, name, entry) {
    const exact = exactPassage(entry, a, b, name);
    if (exact) return { passage: exact, forward: exact.from === a, snapped: false };

    // Proximity-snapped passage fallback: heals colocated aliases (e.g. Malaz Harbour <-> Malaz City at 1.4u).
    const coordsList = entry.passageCoords;
    if (!coordsList.length) return null;
    const pa = position(data, a), pb = position(data, b);
    const pax = pa[0], pay = pa[1], pbx = pb[0], pby = pb[1];
    const spanDx = pbx - pax, spanDy = pby - pay;
    if (spanDx * spanDx + spanDy * spanDy < 784) return null; // 28^2 = 784

    let best = null;
    const maxSnapSq = 324; // 18^2 = 324
    for (let i = 0; i < coordsList.length; i++) {
      const item = coordsList[i];
      const p = item.passage;
      if (p.names && !p.names.includes(name)) continue;

      const dafX = pax - item.fx, dafY = pay - item.fy;
      const daf2 = dafX * dafX + dafY * dafY;
      if (daf2 <= maxSnapSq) {
        const dbtX = pbx - item.tx, dbtY = pby - item.ty;
        const dbt2 = dbtX * dbtX + dbtY * dbtY;
        if (dbt2 <= maxSnapSq) {
          const dFwd = Math.sqrt(daf2) + Math.sqrt(dbt2);
          if (!best || dFwd < best.score) {
            best = { passage: p, forward: true, snapped: true, score: dFwd };
          }
        }
      }
      if (!p.directed) {
        const datX = pax - item.tx, datY = pay - item.ty;
        const dat2 = datX * datX + datY * datY;
        if (dat2 <= maxSnapSq) {
          const dbfX = pbx - item.fx, dbfY = pby - item.fy;
          const dbf2 = dbfX * dbfX + dbfY * dbfY;
          if (dbf2 <= maxSnapSq) {
            const dRev = Math.sqrt(dat2) + Math.sqrt(dbf2);
            if (!best || dRev < best.score) {
              best = { passage: p, forward: false, snapped: true, score: dRev };
            }
          }
        }
      }
    }
    return best;
  }

  // Bends only shape a connector. They never become recorded visits.
  function segmentInfo(data, a, b, name, cacheEntry) {
    const entry = cacheEntry || getSegCacheEntry(data);
    const segs = entry.segs;
    const cacheKey = a + "\0" + b + "\0" + (name || "");
    const hit = segs.get(cacheKey);
    if (hit) return hit;
    const match = findPassage(data, a, b, name, entry);
    if (match?.passage.break) {
      const result = { points: [], mode: null, passage: match.passage };
      segs.set(cacheKey, result);
      return result;
    }
    const pa = position(data, a), pb = position(data, b);
    const via = match ? (match.forward ? match.passage.via : [...match.passage.via].reverse()) : [];
    const points = [pa, ...via, pb];
    let mode = match?.passage.mode || null;
    if (!mode) {
      if (data.geography?.chart === "stars") mode = "starship";
      else mode = inferLandOrSea(data, points);
    }
    const result = { points, mode, passage: match?.passage || null, _samples: null };
    segs.set(cacheKey, result);
    return result;
  }

  function inferLandOrSea(data, points) {
    if (!data.land?.coast?.length) return "land";
    const geom = map.prepareWorld ? map.prepareWorld(data, undefined, { maxLod: 0 }) : null;
    const landMask = geom?._landMask || null;
    const polys = !landMask ? geom?.coastPolys || data.land.coast : null;
    const boxes = !landMask ? geom?.coastBoxes || null : null;
    let waterHits = 0, samples = 0;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const steps = Math.max(2, Math.min(8, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 35)));
      for (let k = 1; k < steps; k++) {
        const t = k / steps;
        const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
        let onLand = false;
        if (landMask && maskTest) {
          onLand = maskTest(landMask, x, y);
        } else {
          for (let pi = 0; pi < polys.length; pi++) {
            if (contains(polys[pi], x, y, boxes ? boxes[pi] : undefined)) {
              onLand = true;
              break;
            }
          }
        }
        if (!onLand) waterHits++;
        samples++;
      }
    }
    return samples > 0 && waterHits / samples >= 0.45 ? "sea" : "land";
  }

  function legs(data, route) {
    if (data.geography.chart === "genealogy" || data.geography.chart === "timeline" || data.geography.chart === "diagram") return [];
    const entry = getSegCacheEntry(data);
    const result = [];
    for (let i = 1; i < route.stops.length; i++) {
      const info = segmentInfo(data, route.stops[i - 1], route.stops[i], route._stopNames?.[i] || route.name, entry);
      if (info.points.length) result.push(info.points);
    }
    return result;
  }

  // Follow only recorded branches whose endpoints belong to this tour,
  // including nonconsecutive stops.
  function pedigreeBranches(geom, names) {
    const selected = (seg) => names.has(seg.node.name);
    const branches = geom.edges.filter((e) =>
      e.certainty !== "false-belief" && names.has(e.fromNode.name) && names.has(e.toNode.name)
    );
    for (const union of geom.unions) {
      if (union.certainty === "false-belief") continue;
      const partners = union.partnerSegs.filter(selected);
      const children = union.childSegs.filter(selected);
      if (!partners.length || partners.length + children.length < 2) continue;
      for (const seg of [...partners, ...children]) branches.push({ d: seg.d, pts: seg.pts, union: true });
    }
    return branches;
  }

  function journeyLayers(data, routes) {
    return (data.geography.overlays || []).filter(layer => routes.some(route => route.layer_ids?.includes(layer.id)));
  }

  function journeyMarkers(data, routes, active, zoom) {
    return journeyLayers(data, routes).filter(layer => active?.[layer.id])
      .flatMap(layer => layer.markers || []).filter(marker => (marker.minZoom || 1) <= zoom);
  }

  function bounds(data, routes) {
    if (!routes.length) return world;
    // Timeline and schematic diagram coordinates only have meaning with their
    // full frame, scales, labels and (for cycles) channels around the plot.
    if (data.geography.chart === "timeline" || data.geography.chart === "diagram") return world;
    const pedigree = data.geography.chart === "genealogy" ? map.prepareWorld(data) : null;
    const points = pedigree
      ? routes.flatMap((route) => {
          const names = new Set(route.stops);
          const selected = pedigree.nodes.filter((n) => names.has(n.name));
          return [
            ...selected.flatMap(({ _rect: r }) => [[r.x, r.y], [r.x + r.w, r.y + r.h]]),
            ...pedigreeBranches(pedigree, names).flatMap((branch) => branch.pts),
          ];
        })
      : routes.flatMap((r) => [
          ...r.stops.map(name => position(data, name)),
          ...legs(data, r).flatMap(points => points.slice(1, -1)),
        ]);
    // A charted sight or a cross can lie well outside the traveller’s path.
    for (const layer of journeyLayers(data, routes)) {
      for (const marker of layer.markers || []) points.push(marker.at);
      for (const line of [...(layer.lines || []), ...(layer.polygons || [])]) points.push(...line.points);
    }
    if (!points.length) return world;
    const xs = points.map((p) => p[0]),
      ys = points.map((p) => p[1]);
    const left = Math.min(...xs),
      top = Math.min(...ys),
      w = Math.max(...xs) - left,
      h = Math.max(...ys) - top;
    if (pedigree || data.geography.panels) {
      const panel = Object.values(data.places.regions).find(([a, b, pw, ph]) =>
        points.every(([x, y]) => x >= a && y >= b && x <= a + pw && y <= b + ph),
      );
      if (panel) return panel;
    }
    const local = data.layout.local;
    const framing = local && Math.max(w, h) < local.below ? local : data.layout;
    const pad = Math.max(framing.padding, Math.max(w, h) * 0.095);
    // On a painted sheet a tour may stay in one place. The scene is there, and not the dot alone.
    const least = data.geography.standard >= 3 ? 560 : 0;
    const width = Math.min(world[2], Math.max(framing.minWidth, least, w + pad * 2, (h + pad * 2) * 1.1));
    const height = Math.min(world[3], Math.max(framing.minHeight, h + pad * 2, width * 0.58));
    return [
      Math.min(world[2] - width, Math.max(0, left + (w - width) / 2)),
      Math.min(world[3] - height, Math.max(0, top + (h - height) / 2)),
      width,
      height,
    ].map(round);
  }

  // Symmetric Catmull-Rom curve generation; adds gentle deterministic arch on long 2-point legs.
  function curveSamples(points, mode) {
    let pts = points;
    if (pts.length === 2) {
      const [a, b] = pts;
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy);
      if (len >= 26 && (mode === "starship" || mode === "sea" || mode === "portal" || mode === "air" || len > 70)) {
        const canonFwd = a[0] < b[0] || (a[0] === b[0] && a[1] <= b[1]);
        const cx = (a[0] + b[0]) * 0.5, cy = (a[1] + b[1]) * 0.5;
        let nx = -(canonFwd ? dy : -dy) / len, ny = (canonFwd ? dx : -dx) / len;
        const toCenter = (700 - cx) * nx + (480 - cy) * ny;
        if (toCenter > 0) {
          nx = -nx;
          ny = -ny;
        }
        const arch = Math.min(mode === "starship" ? 26 : 18, len * (mode === "starship" ? 0.065 : 0.048));
        pts = [a, [cx + nx * arch, cy + ny * arch], b];
      }
    }
    const cubics = catmullRomCubics(pts, false, 0.5);
    return sampleCubics(cubics, 4.5);
  }

  // Offset sampled curve points along true perpendicular normals, tapering smoothly back to stop pins at ends.
  function offsetCurve(samples, signedOffset, unit) {
    const n = samples.length;
    if (!n) return [];
    const total = samples[n - 1].s;
    const out = new Array(n);
    if (Math.abs(signedOffset) < 0.05 || total < 1e-3) {
      for (let i = 0; i < n; i++) {
        const p = samples[i];
        out[i] = [p.x, p.y, p.tx, p.ty, p.nx, p.ny, p.s];
      }
      return out;
    }
    const ramp = Math.min(total * 0.32, 16 * unit);
    for (let i = 0; i < n; i++) {
      const p = samples[i];
      let w = 1;
      if (ramp > 0.5) {
        if (p.s < ramp) {
          const t = p.s / ramp;
          w = t * t * (3 - 2 * t);
        } else if (total - p.s < ramp) {
          const t = (total - p.s) / ramp;
          w = t * t * (3 - 2 * t);
        }
      }
      const off = signedOffset * w;
      out[i] = [p.x + p.nx * off, p.y + p.ny * off, p.tx, p.ty, p.nx, p.ny, p.s];
    }
    return out;
  }

  // Whose scenes are lit: those of every journey on show, and of the one that is followed only the scene
  // of the stop that has been reached. With the full route all of them are.
  function lit(routes, active, current) {
    return routes.flatMap((r, i) => [r.name, ...(r.visits || []).filter((_, n) => current < 0 || (r._origIdx ?? i) !== active || n === current).map((v) => v.id)]);
  }
  function keys(routes) {
    return [...new Set(routes.flatMap((r) => r.stops))];
  }

  function corridorKey(a, b, points) {
    const canonFwd = a < b || (a === b && points[0][0] <= points[points.length - 1][0]);
    const p1 = canonFwd ? a : b, p2 = canonFwd ? b : a;
    const mid = points.length > 2 ? points[Math.floor(points.length / 2)].map((n) => Math.round(n / 4)).join(",") : "";
    return { key: p1 + "||" + p2 + "||" + mid, canonFwd };
  }

  // O(samples + count) chevron sampling with monotonic arc-length cursor.
  function chevronsFor(offsetPts, unit, chosen) {
    const n = offsetPts.length;
    if (n < 3) return [];
    const total = offsetPts[n - 1][6];
    const minLen = 22 * unit;
    if (total < minLen) return [];
    const spacing = Math.max(46 * unit, 32 * unit);
    const count = total < spacing * 1.45 ? 1 : Math.min(10, Math.floor((total - 24 * unit) / spacing) + 1);
    const arrows = new Array(count);
    const size = (chosen ? 4.8 : 3.9) * unit;
    let cursor = 1;
    for (let k = 0; k < count; k++) {
      const targetS = count === 1 ? total * 0.52 : 18 * unit + ((total - 36 * unit) * (k + 0.5)) / count;
      while (cursor < n - 1 && offsetPts[cursor][6] < targetS) cursor++;
      const pt = offsetPts[cursor][6] >= targetS ? offsetPts[cursor] : offsetPts[0];
      const x = pt[0], y = pt[1], tx = pt[2], ty = pt[3], nx = pt[4], ny = pt[5];
      const tip = [x + tx * size * 0.75, y + ty * size * 0.75];
      const leftWing = [x - tx * size * 0.65 + nx * size * 0.68, y - ty * size * 0.65 + ny * size * 0.68];
      const rightWing = [x - tx * size * 0.65 - nx * size * 0.68, y - ty * size * 0.65 - ny * size * 0.68];
      arrows[k] = { tip, leftWing, rightWing, x, y, tx, ty };
    }
    return arrows;
  }

  function dashFor(data, routeIdx, mode, unit) {
    if (mode === "sea" || mode === "river") return [5.5 * unit, 3.8 * unit, 1.4 * unit, 3.8 * unit];
    if (mode === "starship" || mode === "portal" || mode === "air") return [2.4 * unit, 4.2 * unit];
    const baseDash = data.journeys.dashes[routeIdx % data.journeys.dashes.length];
    return baseDash.map((n) => n * unit);
  }

  // Landmark-within-landmark containment check (explicit places.within + automatic forest/region containment).
  function isContainedIn(data, child, area) {
    // In a measured section both stops have projected positions. Arriving
    // at a palisade and entering the house inside it are distinct legs.
    const g = data.geography;
    if (g?.standard === 4 && g.chart === "elevation" && g.engraving) return false;
    if (!child || !area || child === area) return false;
    const within = data.places?.within;
    if (within) {
      let cur = child;
      for (let hops = 0; hops < 6 && Object.hasOwn(within, cur); hops++) {
        cur = within[cur];
        if (cur === area) return true;
      }
    }
    if (!Object.hasOwn(data.places?.estimates || {}, area)) return false;
    const title = data.places?.titles?.[area];
    const region = data.places?.regions?.[area];
    const areaKind = title?.[4];
    const isAreaLabel =
      !!region || areaKind === "forest" || areaKind === "region" || areaKind === "plain" || areaKind === "range";
    if (!isAreaLabel) return false;

    const pChild = position(data, child);
    const pArea = position(data, area);
    const dist = Math.hypot(pChild[0] - pArea[0], pChild[1] - pArea[1]);
    if (dist > 135) return false;
    if (region) {
      const [rx, ry, rw, rh] = region;
      return pChild[0] >= rx && pChild[0] <= rx + rw && pChild[1] >= ry && pChild[1] <= ry + rh;
    }
    if (areaKind === "forest" && data.land?.forests?.length) {
      const geom = map.prepareWorld ? map.prepareWorld(data, undefined, { maxLod: 0 }) : null;
      const polys = geom?.forestPolys || data.land.forests;
      const boxes = geom?.forestBoxes || null;
      for (let i = 0; i < polys.length; i++) {
        const box = boxes ? boxes[i] : undefined;
        const cIn = contains(polys[i], pChild[0], pChild[1], box) || map.closestOnPoly(polys[i], pChild[0], pChild[1], true).dist <= 16;
        const aIn = contains(polys[i], pArea[0], pArea[1], box) || map.closestOnPoly(polys[i], pArea[0], pArea[1], true).dist <= 18;
        if (cIn && aIn) return true;
      }
    }
    return dist <= 62;
  }

  function formatVisitNumbers(nums) {
    const sorted = [...new Set(nums)].sort((a, b) => a - b);
    if (sorted.length === 1) return String(sorted[0]);
    let contiguous = true;
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] !== sorted[i - 1] + 1) {
        contiguous = false;
        break;
      }
    }
    if (contiguous && sorted.length >= 2) return sorted[0] + "–" + sorted[sorted.length - 1];
    if (sorted.length === 2) return sorted[0] + "·" + sorted[1];
    return sorted[0] + "×" + sorted.length;
  }

  // Uniform 32u spatial grid helpers for zero-alloc badge collision scoring.
  const CELL = 32, GW = 44, GH = 30;
  const clampG = (v, max) => (v < 0 ? 0 : v >= max ? max - 1 : v);

  function createTaggedBoxGrid(capacity) {
    const cap = Math.max(1, capacity);
    const bx0 = new Float64Array(cap);
    const by0 = new Float64Array(cap);
    const bx1 = new Float64Array(cap);
    const by1 = new Float64Array(cap);
    const bBase = new Float64Array(cap);
    const bWeight = new Float64Array(cap);
    const cells = new Array(GW * GH);
    const seen = new Uint32Array(cap);
    let count = 0;
    let stamp = 0;

    function addBox(x0v, y0v, x1v, y1v, base, weight) {
      const idx = count++;
      bx0[idx] = x0v;
      by0[idx] = y0v;
      bx1[idx] = x1v;
      by1[idx] = y1v;
      bBase[idx] = base;
      bWeight[idx] = weight;
      const gx0 = clampG(Math.floor(x0v / CELL), GW);
      const gx1 = clampG(Math.floor(x1v / CELL), GW);
      const gy0 = clampG(Math.floor(y0v / CELL), GH);
      const gy1 = clampG(Math.floor(y1v / CELL), GH);
      for (let cy = gy0; cy <= gy1; cy++) {
        const row = cy * GW;
        for (let cx = gx0; cx <= gx1; cx++) {
          const k = row + cx;
          let bucket = cells[k];
          if (!bucket) cells[k] = bucket = [];
          bucket.push(idx);
        }
      }
    }

    function addList(boxes, base, weight) {
      if (!boxes) return;
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i];
        addBox(b[0], b[1], b[2], b[3], base, weight);
      }
    }

    function score(c0, c1, c2, c3) {
      if (!count) return 0;
      stamp = (stamp + 1) >>> 0;
      if (stamp === 0) {
        seen.fill(0);
        stamp = 1;
      }
      let total = 0;
      const gx0 = clampG(Math.floor(c0 / CELL), GW);
      const gx1 = clampG(Math.floor(c2 / CELL), GW);
      const gy0 = clampG(Math.floor(c1 / CELL), GH);
      const gy1 = clampG(Math.floor(c3 / CELL), GH);
      for (let cy = gy0; cy <= gy1; cy++) {
        const row = cy * GW;
        for (let cx = gx0; cx <= gx1; cx++) {
          const bucket = cells[row + cx];
          if (!bucket) continue;
          for (let i = 0; i < bucket.length; i++) {
            const idx = bucket[i];
            if (seen[idx] === stamp) continue;
            seen[idx] = stamp;
            const ow = (c2 < bx1[idx] ? c2 : bx1[idx]) - (c0 > bx0[idx] ? c0 : bx0[idx]);
            if (ow <= 0) continue;
            const oh = (c3 < by1[idx] ? c3 : by1[idx]) - (c1 > by0[idx] ? c1 : by0[idx]);
            if (oh > 0) total += bBase[idx] + ow * oh * bWeight[idx];
          }
        }
      }
      return total;
    }

    return { addBox, addList, score };
  }

  // The ordinary label pass skips diagram stops because their type is rendered
  // by the chart itself. Feed the same geometry into both badge renderers.
  function diagramLayout(data, routes, c) {
    const geom = map.prepareWorld(data);
    const cards = new Map();
    const boxes = [];
    const highlights = [];
    if (c.genealogy) {
      for (const { name, _rect: r } of geom.nodes) {
        cards.set(name, r);
        boxes.push([r.x, r.y, r.x + r.w, r.y + r.h]);
      }
      for (const band of geom.bands) boxes.push([band.left, band.top, band.right, band.top + 19]);
      for (const a of geom.annotations) {
        const [x, y] = a.at;
        boxes.push([x, y, x + a.width, y + a.h]);
      }
      for (const [x, y] of [...geom.edges.map((e) => e.mid), ...geom.unions.map((u) => u.at)]) {
        boxes.push([x - 6, y - 6, x + 6, y + 6]);
      }
      routes.forEach((route, index) => {
        const stroke = route.color || color(index, c, route);
        for (const branch of pedigreeBranches(geom, new Set(route.stops))) {
          if (branch.union ? !c.layers.unions : !c.layers.edges) continue;
          highlights.push({
            d: branch.d || pointsToPath(branch.pts, false),
            stroke,
            overlay: !!branch._overlay,
            minZoom: branch.minZoom ?? 1,
            routeIdx: route._origIdx ?? index,
            name: route.name,
          });
        }
      });
    } else if (c.timeline) {
      for (const event of geom.events) {
        if (event._labelBox) boxes.push(event._labelBox);
        const [x, y] = event.at;
        boxes.push([x - 7, y - 7, x + 7, y + 7]);
      }
      for (const span of geom.spans) if (span._box) boxes.push(span._box);
      if (geom.isV2) boxes.push([0, 0, geom.plotLeft, world[3]]);
      // On a painted line a tour runs along the line itself. Where it goes over a piece
      // twice, the piece is drawn once.
      if (geom.course) routes.forEach((route, index) => {
        const ways = route.stops.map((name) => geom.eventByName.get(name)?._way).filter(Number.isFinite);
        const pieces = ways.slice(1).map((w, i) => [Math.min(ways[i], w), Math.max(ways[i], w)]).sort((a, b) => a[0] - b[0]);
        // The marks stay open, so the line stops at the rim of each.
        const open = ([from, to]) => geom.events.map((e) => [e._way - e._r - 2, e._way + e._r + 2]).sort((a, b) => a[0] - b[0])
          .reduce((out, [lo, hi]) => { const last = out.pop(); return hi <= last[0] || lo >= last[1] ? [...out, last] : [...out, [last[0], lo], [hi, last[1]]]; }, [[from, to]]);
        const joined = pieces.reduce((out, p) => { const last = out.at(-1); if (last && p[0] <= last[1]) last[1] = Math.max(last[1], p[1]); else out.push(p); return out; }, []);
        for (const [from, to] of joined.flatMap(open)) if (to > from) highlights.push({
          d: geom.course.piece(from, to), stroke: route.color || color(index, c, route), minZoom: 1, width: 4.8, alpha: 0.95, routeIdx: route._origIdx ?? index, name: route.name,
        });
      });
    } else if (c.diagram) {
      for (const st of data.geography.stops || []) {
        const [x, y] = st.at;
        boxes.push([x - 7, y - 7, x + 7, y + 7]);
      }
    }
    return { cards, boxes, highlights };
  }

  // Compute full geometric layout for legs, chevrons, presence rings, pins, and conflict-free badges.
  // Shared identically by SVG overlay/sheet export AND live 60fps Canvas2D renderer!
  function compute(data, routes, c, unit, options = {}) {
    const active = options.active ?? -1;
    const activeRoute = options.activeRoute ?? 0;
    const allNames = options.allNames || keys(routes);
    const box = options.box || world;
    const labelScale = options.labelScale ?? Math.min(1, (data.layout?.printLabelBase ?? 0.25) + box[2] / 1250);
    const badgeMode = options.badgeMode || (routes.length === 1 && !options.forceLetters ? "numbers" : "letters");
    const buildSvgPaths = options.buildSvgPaths !== false;
    const diagram = c.genealogy || c.timeline || c.diagram ? diagramLayout(data, routes, c) : null;
    if (diagram) unit = Math.min(1, Math.max(0.64, unit));
    const cacheEntry = getSegCacheEntry(data);

    // 1. Resolve area-within-area containment & gather effective legs without artificial back/forth shuttles.
    const rawLegs = [];
    const corridors = new Map();
    const presenceRingMap = new Map();
    const absorbedVisits = new Map();
    const absorbedByRoute = routes.map((r) => new Array(r.stops.length).fill(null));
    const breaksByRoute = routes.map((r) => cacheEntry.hasBreaks
      ? r.stops.map((_, i) => breakBefore(data, r, i, cacheEntry))
      : []);
    const interrupted = breaksByRoute.some(row => row.some(Boolean));
    const standaloneStops = new Set();

    routes.forEach((route, ri) => {
      const stops = route.stops;
      if (diagram) {
        for (const name of stops) standaloneStops.add(name);
        return;
      }
      const fullStops = route.fullStops || stops;
      const L = stops.length;
      const absorbedInto = absorbedByRoute[ri];
      const breaks = breaksByRoute[ri];
      const stopSet = new Set(stops);

      // O(L) precomputation of nearest distinct preceding & following stops.
      const prevDiffArr = new Array(L);
      let lastDiff = null;
      for (let si = 0; si < L; si++) {
        if (breaks[si]) lastDiff = null;
        else if (si > 0 && stops[si] !== stops[si - 1]) lastDiff = stops[si - 1];
        prevDiffArr[si] = lastDiff;
      }
      // Single O(fullStops - L) peek for the trailing stop run when scrubbing step-by-step.
      let tailPeek = null;
      if (L > 0 && fullStops.length > L) {
        const tailStop = stops[L - 1];
        for (let k = L; k < fullStops.length; k++) {
          if (breakBefore(data, route, k, cacheEntry, fullStops)) break;
          if (fullStops[k] !== tailStop) {
            // Only peek-absorb when the next unrevealed stop is already revealed earlier in stops
            // AND is contained inside tailStop (avoids leaking spoilers or dropping visits from visitMap).
            if (stopSet.has(fullStops[k]) && isContainedIn(data, fullStops[k], tailStop)) {
              tailPeek = fullStops[k];
            }
            break;
          }
        }
      }

      let nextDiff = tailPeek;
      for (let si = L - 1; si >= 0; si--) {
        if (breaks[si + 1]) nextDiff = null;
        else if (si < L - 1 && stops[si] !== stops[si + 1]) nextDiff = stops[si + 1];
        const cur = stops[si];
        const prevDiff = prevDiffArr[si];

        const prevIn = !!(prevDiff && isContainedIn(data, prevDiff, cur));
        const nextIn = !!(nextDiff && isContainedIn(data, nextDiff, cur));

        if (prevIn && nextIn) {
          const pCur = position(data, cur);
          const pPrev = position(data, prevDiff);
          const pNext = position(data, nextDiff);
          const dPrev = Math.hypot(pPrev[0] - pCur[0], pPrev[1] - pCur[1]);
          const dNext = Math.hypot(pNext[0] - pCur[0], pNext[1] - pCur[1]);
          absorbedInto[si] = dNext <= dPrev ? nextDiff : prevDiff;
        } else if (prevIn) {
          absorbedInto[si] = prevDiff;
        } else if (nextIn) {
          absorbedInto[si] = nextDiff;
        }
      }

      // Build plotted stop list (non-absorbed stops) and collect presence rings for absorbed area visits.
      const plotted = [];
      let run = 0;
      for (let si = 0; si < L; si++) {
        // Count boundaries before absorption so collapsing an area into a
        // nearby child cannot reconnect the two sides of a break.
        if (breaks[si]) run++;
        const cur = stops[si];
        const anchor = absorbedInto[si];
        if (anchor) {
          let byChild = absorbedVisits.get(cur);
          if (!byChild) {
            byChild = new Map();
            absorbedVisits.set(cur, byChild);
          }
          let childList = byChild.get(anchor);
          if (!childList) {
            childList = [];
            byChild.set(anchor, childList);
          }
          childList.push({ routeIdx: ri, stopIdx: si, route });

          const ringKey = `${anchor}||${cur}||${ri}`;
          const pos = position(data, anchor);
          const existing = presenceRingMap.get(ringKey);
          const isActiveStep = ri === activeRoute && si === active;
          if (existing) {
            existing.stopIndices.push(si);
            if (isActiveStep) existing.chosen = true;
          } else {
            presenceRingMap.set(ringKey, {
              x: pos[0],
              y: pos[1],
              r: 14.5 * unit,
              area: cur,
              child: anchor,
              routeIdx: ri,
              stroke: route.color || color(ri, c, route),
              stopIndices: [si],
              chosen: isActiveStep,
            });
          }
        } else {
          standaloneStops.add(cur);
          plotted.push({ name: cur, stopIdx: si, run });
        }
      }

      for (let pi = 0; pi < plotted.length - 1; pi++) {
        const aObj = plotted[pi], bObj = plotted[pi + 1];
        const a = aObj.name, b = bObj.name;
        if (a === b || aObj.run !== bObj.run) continue;
        const info = segmentInfo(data, a, b, route._stopNames?.[bObj.stopIdx] || route.name, cacheEntry);
        if (!info.points.length) continue;
        const { key, canonFwd } = corridorKey(a, b, info.points);
        const chosen = ri === activeRoute && active > aObj.stopIdx && active <= bObj.stopIdx;
        let groupLegs = corridors.get(key);
        if (!groupLegs) {
          groupLegs = [];
          corridors.set(key, groupLegs);
        }
        const entry = {
          routeIdx: ri,
          route,
          legIdx: bObj.stopIdx - 1,
          from: a,
          to: b,
          mode: info.mode,
          points: info.points,
          _segInfo: info,
          _laneIdx: groupLegs.length,
          canonFwd,
          corridorKey: key,
          chosen,
          isTrunk: !!route.isTrunk,
          isBranch: !!route.isBranch,
        };
        rawLegs.push(entry);
        groupLegs.push(entry);
      }
    });

    const presenceRings = [...presenceRingMap.values()];

    // 2. Compute true normal-offset paths, per-leg AABBs & chevrons for every leg (preserving return trips).
    const basePitch = Math.max(data.journeys.offset, data.journeys.width + 1.8) * unit;
    const renderedLegs = new Array(rawLegs.length);
    const legSamplePts = [];

    for (let li = 0; li < rawLegs.length; li++) {
      const leg = rawLegs[li];
      const groupLegs = corridors.get(leg.corridorKey);
      const laneCount = groupLegs.length;
      const laneIdx = leg._laneIdx;
      const pitch = laneCount > 4 ? (basePitch * 3.4) / laneCount : basePitch;
      const centered = (laneIdx - (laneCount - 1) / 2) * pitch;
      const signedOffset = leg.canonFwd ? centered : -centered;

      const samples =
        leg._segInfo?._samples ||
        (leg._segInfo ? (leg._segInfo._samples = curveSamples(leg.points, leg.mode)) : curveSamples(leg.points, leg.mode));
      const offsetPts = offsetCurve(samples, signedOffset, unit);
      const width =
        (leg.chosen
          ? data.journeys.selectedWidth
          : leg.isTrunk
            ? data.journeys.width * 1.32
            : leg.isBranch
              ? data.journeys.width * 0.72
              : data.journeys.width) * unit;
      const dash = leg.isTrunk ? null : dashFor(data, leg.routeIdx, leg.mode, unit);
      const stroke = leg.route.color || color(leg.routeIdx, c, leg.route);
      const chevrons = chevronsFor(offsetPts, unit, leg.chosen);

      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      const ptsLen = offsetPts.length;
      const pts2d = new Array(ptsLen);
      for (let i = 0; i < ptsLen; i++) {
        const px = offsetPts[i][0], py = offsetPts[i][1];
        pts2d[i] = [px, py];
        if (px < minX) minX = px;
        if (py < minY) minY = py;
        if (px > maxX) maxX = px;
        if (py > maxY) maxY = py;
      }
      const d = buildSvgPaths ? pointsToPath(pts2d, false) : "";

      for (let i = 2; i < ptsLen - 2; i += 4) legSamplePts.push(pts2d[i]);

      renderedLegs[li] = {
        ...leg,
        pts: pts2d,
        d,
        minX,
        minY,
        maxX,
        maxY,
        width,
        dash,
        stroke,
        chevrons,
      };
    }
    renderedLegs.sort((a, b) => (a.isTrunk ? -1 : 0) - (b.isTrunk ? -1 : 0) || (a.chosen ? 1 : 0) - (b.chosen ? 1 : 0));

    // 3. Build per-stop visit summary.
    const stopNames = keys(routes);
    const mergeAreasIntoChild = badgeMode === "numbers" && routes.length === 1;
    const visitMap = new Map();
    const fullyAbsorbedAreas = new Map();

    for (let i = 0; i < stopNames.length; i++) {
      const name = stopNames[i];
      if (!standaloneStops.has(name) && absorbedVisits.has(name)) {
        const firstChild = absorbedVisits.get(name).keys().next().value;
        if (firstChild) fullyAbsorbedAreas.set(name, firstChild);
      }
    }

    for (let i = 0; i < stopNames.length; i++) {
      const name = stopNames[i];
      if (mergeAreasIntoChild && fullyAbsorbedAreas.has(name)) continue;
      const anchorChild = !mergeAreasIntoChild ? fullyAbsorbedAreas.get(name) : null;
      const basePos = position(data, anchorChild || name);
      visitMap.set(name, {
        name,
        pos: basePos,
        approx: estimated(data, name),
        confirmed: false,
        visits: [],
        routeSet: new Set(),
        isOrigin: false,
        isDest: false,
        absorbedAreas: new Set(),
        isRingAnchored: !!anchorChild,
        ringRadius: anchorChild ? 14.5 * unit : 0,
      });
    }

    routes.forEach((route, ri) => {
      const rStops = route.stops;
      const rLen = rStops.length;
      const absorbedRow = absorbedByRoute[ri];
      for (let si = 0; si < rLen; si++) {
        const name = rStops[si];
        const perVisitAnchor = absorbedRow ? absorbedRow[si] : null;
        const absorbedChild = mergeAreasIntoChild ? perVisitAnchor : null;
        const targetName = absorbedChild && visitMap.has(absorbedChild) ? absorbedChild : name;
        const info = visitMap.get(targetName);
        if (!info) continue;
        info.visits.push({ routeIdx: ri, stopIdx: si, route, stopName: name });
        if (!uncertainVisit(route, si)) info.confirmed = true;
        if (breaksByRoute[ri][si]) info.breakBefore = true;
        info.routeSet.add(ri);
        if (absorbedChild && targetName === absorbedChild) info.absorbedAreas.add(name);
        if (si === 0) info.isOrigin = true;
        if (si === rLen - 1 && rLen > 1) info.isDest = true;
      }
    });
    for (const info of visitMap.values()) {
      if (info.visits.length && !info.confirmed) info.approx = true;
    }

    // 4. Compute conflict-free badge positions with merged tagged static grid, precomputed sin/cos, zero-alloc scoring.
    const r = data.journeys.badgeRadius * unit;
    const labelLayout =
      options.labelLayout !== undefined
        ? options.labelLayout
        : labelsMod
          ? labelsMod.layout(c, data.places, box, labelScale)
          : null;
    const blockedLabels = labelLayout ? labelLayout.boxes.labels : [];
    const blockedMarkers = labelLayout ? labelLayout.boxes.markers : [];
    const blockedTitles = labelLayout ? labelLayout.boxes.titles : [];
    const cells = panelCells(data.geography.panels);

    const stopList = [...visitMap.values()];
    const placedBadges = new Array(stopList.length);
    const activeStopName = routes[activeRoute]?.stops[active];
    const activeColor = routes[activeRoute]?.color || color(activeRoute, c, routes[activeRoute]);

    // O(1) name -> global letter index lookup (eliminates O(N^2) allNames.indexOf).
    const nameIndex = new Map();
    for (let i = 0; i < allNames.length; i++) nameIndex.set(allNames[i], i);

    const totalStatic = blockedLabels.length + blockedMarkers.length + stopList.length + blockedTitles.length + (diagram?.boxes.length || 0);
    const staticGrid = createTaggedBoxGrid(totalStatic);
    staticGrid.addList(blockedLabels, 260, 4);
    staticGrid.addList(blockedMarkers, 180, 3);
    staticGrid.addList(blockedTitles, 120, 1.8);
    if (diagram) staticGrid.addList(diagram.boxes, 1600, 20);
    const pinPad = 3 * unit;
    for (let i = 0; i < stopList.length; i++) {
      const p = stopList[i].pos;
      staticGrid.addBox(p[0] - pinPad, p[1] - pinPad, p[0] + pinPad, p[1] + pinPad, 320, 6);
    }

    const placedGrid = createTaggedBoxGrid(stopList.length);

    const legPtCells = legSamplePts.length ? new Array(GW * GH) : null;
    if (legPtCells) {
      for (let i = 0; i < legSamplePts.length; i++) {
        const pt = legSamplePts[i];
        const cx = clampG(Math.floor(pt[0] / CELL), GW);
        const cy = clampG(Math.floor(pt[1] / CELL), GH);
        const k = cy * GW + cx;
        let bucket = legPtCells[k];
        if (!bucket) legPtCells[k] = bucket = [];
        bucket.push(pt);
      }
    }

    // Dense event labels occasionally occupy the entire first five rings.
    const radiiBuf = new Float64Array(c.timeline || c.diagram ? 8 : 5);

    for (let si = 0; si < stopList.length; si++) {
      const s = stopList[si];
      const x = s.pos[0], y = s.pos[1];
      const id = nameIndex.has(s.name) ? nameIndex.get(s.name) : -1;
      const chosen = activeStopName === s.name || s.absorbedAreas.has(activeStopName);

      let badgeLabel;
      let pillWidth = r * 2;
      if (badgeMode === "numbers" && routes.length === 1) {
        const nums = s.visits.map((v) => v.stopIdx + 1);
        badgeLabel = formatVisitNumbers(nums);
        if (badgeLabel.length >= 3) pillWidth = Math.max(r * 2, r * (1.28 + badgeLabel.length * 0.44));
      } else {
        badgeLabel = letter(id >= 0 ? id : 0);
        if (badgeLabel.length >= 2) pillWidth = r * 2.25;
      }
      const halfW = pillWidth * 0.5;
      const halfH = r;

      const offscreen = x < box[0] || x > box[0] + box[2] || y < box[1] || y > box[1] + box[3];
      let clampBox = (diagram || interrupted) && offscreen ? world : box;
      if (cells) {
        for (let ci = 0; ci < cells.length; ci++) {
          const cell = cells[ci];
          if (x >= cell[0] && y >= cell[1] && x <= cell[0] + cell[2] && y <= cell[1] + cell[3]) {
            clampBox = cell;
            break;
          }
        }
      }
      const pad = Math.max(halfW + 3 * unit, 6 * unit);
      const minX = clampBox[0] + pad, maxX = clampBox[0] + clampBox[2] - pad;
      const minY = clampBox[1] + halfH + 3 * unit, maxY = clampBox[1] + clampBox[3] - halfH - 3 * unit;

      const card = diagram?.cards.get(s.name);
      const extraR = c.timeline || c.diagram ? 8 : s.isRingAnchored ? s.ringRadius * 0.72 : 0;
      let bestU = Math.min(maxX, Math.max(minX, x + 1.9 * r + extraR));
      let bestV = Math.min(maxY, Math.max(minY, y - 1.5 * r));
      let bestScore = Infinity;

      radiiBuf[0] = 1.85 * r + extraR;
      radiiBuf[1] = 2.55 * r + extraR;
      radiiBuf[2] = 3.35 * r + extraR;
      radiiBuf[3] = 4.25 * r + extraR;
      radiiBuf[4] = 5.2 * r + extraR;
      if (c.timeline || c.diagram) {
        radiiBuf[5] = 6.2 * r + extraR;
        radiiBuf[6] = 7.2 * r + extraR;
        radiiBuf[7] = 8.2 * r + extraR;
      }

      const padR = Math.max(halfW, halfH) + 2.5 * unit;
      const padR2 = padR * padR;
      const candHalfW = halfW + unit;
      const candHalfH = halfH + unit;

      // Put a pedigree tab against an outside edge. Never send its leader
      // through the card or clamp an offscreen figure into a cropped view.
      if (card) {
        const gap = unit * 1.5;
        const left = card.x + halfW, right = card.x + card.w - halfW;
        const top = card.y - halfH - gap, bottom = card.y + card.h + halfH + gap;
        const slots = [
          [left, top], [right, top], [left, bottom], [right, bottom],
          [card.x - halfW - gap, card.cy], [card.x + card.w + halfW + gap, card.cy],
        ];
        for (const [u, v] of slots) {
          const area = [u - candHalfW, v - candHalfH, u + candHalfW, v + candHalfH];
          const clipped = u < minX || v < minY || u > maxX || v > maxY;
          const score = placedGrid.score(...area) + staticGrid.score(...area) + (clipped ? 1000 : 0);
          if (score < bestScore) {
            bestScore = score;
            bestU = round(u);
            bestV = round(v);
          }
          if (!score) break;
        }
      }
      outer: for (let ri = 0; !card && ri < radiiBuf.length; ri++) {
        const dist = radiiBuf[ri];
        const ringBase = ri * 14;
        for (let ai = 0; ai < 16; ai++) {
          const rawU = x + dist * BADGE_COS[ai];
          const rawV = y + dist * BADGE_SIN[ai];
          const u = round(rawU < minX ? minX : rawU > maxX ? maxX : rawU);
          const v = round(rawV < minY ? minY : rawV > maxY ? maxY : rawV);
          const c0 = u - candHalfW, c1 = v - candHalfH, c2 = u + candHalfW, c3 = v + candHalfH;

          const baseCost = ringBase + Math.hypot(u - x, v - y) * 0.15;
          if (baseCost >= bestScore) continue;

          let penalty = placedGrid.score(c0, c1, c2, c3);
          if (baseCost + penalty >= bestScore) continue;
          penalty += staticGrid.score(c0, c1, c2, c3);
          if (baseCost + penalty >= bestScore) continue;

          if (legPtCells) {
            const px0 = clampG(Math.floor((u - padR) / CELL), GW);
            const px1 = clampG(Math.floor((u + padR) / CELL), GW);
            const py0 = clampG(Math.floor((v - padR) / CELL), GH);
            const py1 = clampG(Math.floor((v + padR) / CELL), GH);
            for (let cy = py0; cy <= py1; cy++) {
              const row = cy * GW;
              for (let cx = px0; cx <= px1; cx++) {
                const bucket = legPtCells[row + cx];
                if (!bucket) continue;
                for (let j = 0; j < bucket.length; j++) {
                  const dx = bucket[j][0] - u, dy = bucket[j][1] - v;
                  if (dx * dx + dy * dy < padR2) penalty += 45;
                }
              }
            }
          }

          const score = baseCost + penalty;
          if (score < bestScore) {
            bestScore = score;
            bestU = u;
            bestV = v;
          }
          // Early-exit on ANY ring as soon as a clean unobstructed placement (penalty === 0) is found!
          if (penalty === 0) break outer;
        }
      }

      const placedPad = 1.5 * unit;
      placedGrid.addBox(bestU - halfW - placedPad, bestV - halfH - placedPad, bestU + halfW + placedPad, bestV + halfH + placedPad, 900, 12);
      const routeColors = [...s.routeSet].map((ri) => routes[ri].color || color(ri, c, routes[ri]));
      const fill = chosen
        ? activeColor
        : routes.length === 1
          ? routeColors[0]
          : c.dark
            ? "#182c3f"
            : "#1c2422";

      let anchorX = x, anchorY = y;
      if (s.isRingAnchored || c.timeline || c.diagram) {
        const dx = bestU - x, dy = bestV - y;
        const d = Math.hypot(dx, dy) || 1;
        const radius = c.timeline || c.diagram ? 9 : s.ringRadius;
        anchorX = round(x + (dx / d) * radius);
        anchorY = round(y + (dy / d) * radius);
      }

      placedBadges[si] = {
        name: s.name,
        ...(card ? { card } : {}),
        x,
        y,
        anchorX,
        anchorY,
        u: bestU,
        v: bestV,
        r,
        halfW,
        halfH,
        pillWidth,
        label: badgeLabel,
        approx: s.approx,
        chosen,
        fill,
        number: s.approx ? (c.dark ? "#f6e8c8" : deepened(fill)) : c.dark ? "#091725" : onDisc(fill),
        activeColor,
        routeColors,
        isOrigin: s.isOrigin,
        isDest: s.isDest,
        breakBefore: !!s.breakBefore,
        isRingAnchored: s.isRingAnchored,
        absorbedAreas: [...s.absorbedAreas],
        visits: s.visits,
      };
    }

    return {
      legs: renderedLegs, presenceRings, badges: placedBadges, activeColor,
      ...(diagram ? { badgeUnit: unit, highlights: diagram.highlights } : {}),
    };
  }

  function renderSVG(layout, c, unit, displayOpts = null, zoomRatio = 1) {
    if (displayOpts && displayOpts.routes === false) return { linework: "", badges: "" };
    unit = layout.badgeUnit ?? unit;
    const showPresenceRings = displayOpts ? displayOpts.presenceRings !== false : true;
    const showChevrons = displayOpts ? displayOpts.chevrons !== false : true;
    const showBadges = displayOpts ? displayOpts.badges !== false : true;

    const haloColor = c.dark ? c.paper : "#ffffff";
    let linework = "";

    if (displayOpts?.networks !== false) {
      for (const h of layout.highlights || []) {
        if (h.minZoom > zoomRatio || (h.overlay && displayOpts?.genealogyOverlays === false)) continue;
        linework += path(h.d, `fill="none" stroke="${h.stroke}" stroke-width="${h.width || 6}" stroke-linejoin="round" opacity="${h.alpha || ".28"}"`);
      }
    }

    if (showPresenceRings) {
      for (const pr of layout.presenceRings || []) {
        linework +=
          circle(pr.x, pr.y, pr.r, `fill="${pr.stroke}" fill-opacity="${pr.chosen ? 0.14 : 0.08}" stroke="${haloColor}" stroke-width="${round(3.2 * unit)}" opacity=".72"`) +
          circle(
            pr.x,
            pr.y,
            pr.r,
            `fill="none" stroke="${pr.stroke}" stroke-width="${round((pr.chosen ? 2.1 : 1.45) * unit)}" stroke-dasharray="${round(3.8 * unit)} ${round(2.8 * unit)}" opacity="${pr.chosen ? 0.95 : 0.78}"`,
          );
      }
    }

    for (const leg of layout.legs) {
      const dashAttr = leg.dash ? `stroke-dasharray="${leg.dash.map(round).join(" ")}"` : "";
      const haloW = round(leg.width + (leg.isTrunk ? 3.2 : 2.2) * unit);
      const legD = leg.d || pointsToPath(leg.pts, false);
      let piece =
        path(legD, `stroke="${haloColor}" stroke-width="${haloW}" opacity="${c.dark ? 0.85 : 0.92}"`) +
        path(legD, `stroke="${leg.stroke}" stroke-width="${round(leg.width)}" ${dashAttr}`);

      if (showChevrons && leg.chevrons.length) {
        let arrowD = "";
        for (const ch of leg.chevrons) {
          arrowD += `M${coords(ch.leftWing)}L${coords(ch.tip)}L${coords(ch.rightWing)}`;
        }
        piece +=
          path(arrowD, `stroke="${haloColor}" stroke-width="${round(leg.width + 1.8 * unit)}" opacity=".9"`) +
          path(arrowD, `stroke="${leg.stroke}" stroke-width="${round(Math.max(1.3 * unit, leg.width * 0.72))}"`);
      }
      linework += group('fill="none" stroke-linejoin="round" stroke-linecap="round"', piece);
    }

    let leaders = "", pins = "", badges = "";

    for (const b of layout.badges) {
      const lx = b.anchorX ?? b.x, ly = b.anchorY ?? b.y;
      if (showBadges && !b.card) {
        const lead = `M${round(lx)},${round(ly)}L${round(b.u)},${round(b.v)}`;
        const strokeEdge = c.dark ? "#eef4fa" : "#18201e";
        leaders +=
          path(lead, `stroke="${haloColor}" stroke-width="${round(unit * 2.8)}" opacity=".9"`) +
          path(lead, `stroke="${strokeEdge}" stroke-width="${round(unit * 1.15)}" opacity=".85"`);
      }

      if (b.card || c.timeline || c.diagram) {
        const ring = `fill="none" stroke="${b.chosen ? b.activeColor : b.fill}" stroke-width="${b.chosen ? 3.2 : 1.9}"`;
        if (b.card) {
          const { x, y, w, h } = b.card;
          pins += rect(x - 2, y - 2, w + 4, h + 4, `rx="6" ${ring}`);
        } else {
          pins += circle(b.x, b.y, 9, ring);
        }
      } else if (!b.isRingAnchored) {
        if (b.breakBefore) {
          if (b.approx) {
            pins += circle(b.x, b.y, unit * 6, `fill="${haloColor}" stroke="${b.routeColors[0]}" stroke-width="${round(unit * 1.5)}" stroke-dasharray="${round(2.8 * unit)} ${round(1.8 * unit)}"`) +
              text("‖", b.x, b.y + 3 * unit, 9 * unit, `fill="${b.routeColors[0]}"`);
          } else {
            pins += circle(b.x, b.y, unit * 6, `fill="${b.routeColors[0]}" stroke="${haloColor}" stroke-width="${round(unit * 1.5)}"`) +
              text("‖", b.x, b.y + 3 * unit, 9 * unit, `fill="${haloColor}"`);
          }
        } else if (b.isOrigin && !b.isDest) {
          pins +=
            circle(b.x, b.y, unit * 4.5, `fill="${haloColor}" stroke="${b.routeColors[0]}" stroke-width="${round(1.6 * unit)}"`) +
            circle(b.x, b.y, unit * 1.8, `fill="${b.routeColors[0]}"`);
        } else if (b.isDest) {
          if (b.approx) {
            pins += circle(b.x, b.y, unit * 4.8, `fill="${haloColor}" stroke="${b.routeColors[0]}" stroke-width="${round(1.6 * unit)}" stroke-dasharray="${round(2.8 * unit)} ${round(1.8 * unit)}"`);
          } else {
            pins +=
              circle(b.x, b.y, unit * 4.8, `fill="${b.routeColors[0]}" stroke="${haloColor}" stroke-width="${round(1.6 * unit)}"`) +
              circle(b.x, b.y, unit * 1.7, `fill="${haloColor}"`);
          }
        } else {
          pins += circle(
            b.x,
            b.y,
            unit * 3.1,
            `fill="${b.approx ? haloColor : b.fill}" stroke="${b.approx ? b.fill : haloColor}" stroke-width="${round(1.35 * unit)}"`,
          );
        }
      }

      if (b.chosen && !b.isRingAnchored && !b.card && !c.timeline && !c.diagram) {
        const ringColor = c.dark ? "#ffffff" : b.activeColor;
        pins +=
          circle(b.x, b.y, unit * 10.5, `fill="none" stroke="${haloColor}" stroke-width="${round(unit * 3.6)}" opacity=".85"`) +
          circle(b.x, b.y, unit * 10.5, `fill="none" stroke="${ringColor}" stroke-width="${round(unit * 2.0)}"`);
      }

      if (!showBadges) continue;

      const bgFill = b.approx ? haloColor : b.fill;
      const borderColor = b.approx ? b.fill : c.dark ? "#eef4fa" : b.fill;
      const dashAttr = b.approx ? `stroke-dasharray="${round(2.8 * unit)} ${round(1.8 * unit)}"` : "";
      const fontSize = (b.label.length > 2 ? 7.6 : b.label.length === 2 ? 8.6 : 10.6) * unit;

      if (b.pillWidth > b.r * 2.05) {
        const rx = b.halfH;
        badges +=
          rect(b.u - b.halfW - 1.5 * unit, b.v - b.halfH - 1.5 * unit, b.pillWidth + 3 * unit, b.r * 2 + 3 * unit, `rx="${round(rx + 1.5 * unit)}" fill="${haloColor}"`) +
          rect(b.u - b.halfW, b.v - b.halfH, b.pillWidth, b.r * 2, `rx="${round(rx)}" fill="${bgFill}" stroke="${borderColor}" stroke-width="${round(1.6 * unit)}" ${dashAttr}`);
      } else {
        badges +=
          circle(b.u, b.v, b.r + 1.5 * unit, `fill="${haloColor}"`) +
          circle(b.u, b.v, b.r, `fill="${bgFill}" stroke="${borderColor}" stroke-width="${round(1.6 * unit)}" ${dashAttr}`);
      }
      badges += text(b.label, b.u, b.v + fontSize * 0.35, fontSize, `fill="${b.number}"`);

      if (b.routeColors.length > 1) {
        const pipR = 2.1 * unit;
        const pipStep = 5.2 * unit;
        const startX = b.u - ((b.routeColors.length - 1) * pipStep) / 2;
        const pipY = b.v + (b.card && b.v < b.card.y ? -1 : 1) * (b.halfH + 2.5 * unit);
        for (let k = 0; k < b.routeColors.length; k++) {
          badges += circle(startX + k * pipStep, pipY, pipR, `fill="${b.routeColors[k]}" stroke="${haloColor}" stroke-width="${round(0.8 * unit)}"`);
        }
      }
    }

    return {
      linework,
      badges: group('font-family="Arial,sans-serif" font-weight="700" text-anchor="middle"', leaders + pins + badges),
    };
  }

  function overlay(data, routes, c, unit, active = -1, activeRoute = 0, allNames = keys(routes), options = {}) {
    const displayOpts = options.displayOpts || options.display || null;
    if (displayOpts && displayOpts.routes === false) return { linework: "", badges: "" };
    const layout = compute(data, routes, c, unit, {
      active,
      activeRoute,
      allNames,
      box: options.box || world,
      labelScale: options.labelScale,
      labelLayout: options.labelLayout,
      badgeMode: options.badgeMode || "letters",
      forceLetters: options.forceLetters ?? true,
      buildSvgPaths: true,
    });
    return renderSVG(layout, c, unit, displayOpts, options.zoomRatio);
  }

  function wrap(labels, max, sep = "   /   ") {
    const rows = [];
    for (const item of labels) {
      if (!rows.length || rows[rows.length - 1].length + sep.length + item.length > max) rows.push(item);
      else rows[rows.length - 1] += sep + item;
    }
    return rows;
  }

  function caption(data, box, c, title, routes, names) {
    const [x, y, w, h] = box;
    const worldLabel = data.name.toUpperCase();
    const availTitleW = Math.max(380, 940 - worldLabel.length * 10.5);
    const titleFont = Math.min(24, Math.max(13, Math.floor(availTitleW / Math.max(1, title.length * 0.56))));
    let body =
      text(title, 25, 35, titleFont, 'font-weight="700" text-anchor="start"') +
      text(worldLabel, 975, 33, 12.5, 'text-anchor="end" letter-spacing="2.2"');
    let height = 56;

    const nameIndex = new Map();
    for (let i = 0; i < names.length; i++) nameIndex.set(names[i], i);

    const totalStops = routes.reduce((n, r) => n + r.stops.length, 0);
    const useTwoCol = totalStops > 28 && routes.length === 1;
    let hasApprox = false;
    let hasMultiStop = false;
    let interrupted = false;

    routes.forEach((route, i) => {
      const explanations = [];
      const record = route.stops.map((name, step) => {
        const est = estimated(data, name) || uncertainVisit(route, step);
        if (est) hasApprox = true;
        const idx = nameIndex.has(name) ? nameIndex.get(name) : -1;
        const label = (c.genealogy || c.timeline || c.diagram) && routes.length === 1 ? step + 1 : letter(idx >= 0 ? idx : 0);
        const gap = breakBefore(data, route, step);
        if (gap) explanations.push("‖ Break before " + label + " · " + gap);
        return (gap ? "‖ " : "") + label + "  " + name + (est ? " *" : "");
      });
      if (route.stops.length > explanations.length + 1) hasMultiStop = true;
      if (explanations.length) interrupted = true;
      const rColor = route.color || color(i, c, route);
      const dash = c.genealogy || c.timeline || c.diagram ? [] : dashFor(data, i, data.geography?.chart === "stars" ? "starship" : "land", 1);
      body +=
        path(
          `M25,${height + 9}h26`,
          `stroke="${rColor}" stroke-width="3.2"${dash.length ? ` stroke-dasharray="${dash.map(round).join(" ")}"` : ""} stroke-linecap="round" fill="none"`,
        ) + text(route.name, 60, height + 14, 17, `font-weight="bold" fill="${rColor}" text-anchor="start"`);
      height += 34;

      if (useTwoCol) {
        const lines = wrap(record, 54);
        const half = Math.ceil(lines.length / 2);
        for (let r = 0; r < half; r++) {
          body += text(lines[r], 25, height, 13.2, 'text-anchor="start"');
          if (lines[r + half]) body += text(lines[r + half], 512, height, 13.2, 'text-anchor="start"');
          height += 20;
        }
      } else {
        for (const line of wrap(record, 94)) {
          body += text(line, 25, height, 14.2, 'text-anchor="start"');
          height += 21;
        }
      }
      for (const explanation of explanations) {
        for (const line of wrap(explanation.split(/\s+/), 110, " ")) {
          body += text(line, 25, height, 14.2, 'text-anchor="start"');
          height += 21;
        }
      }
      height += 6;
    });

    if (routes.length && (hasApprox || hasMultiStop)) {
      const notes = [];
      if (hasApprox) notes.push("* Approximate location.");
      if (hasMultiStop) {
        if (c.genealogy) notes.push("The list gives tour order. Lines show the relationships recorded in the family tree.");
        else if (c.timeline) notes.push("The list gives tour order. " + (data.geography.events?.some((e) => e.label) ? "The colour runs along the painted line from stop to stop." : "The axes show how the events fit the timeline."));
        else if (c.diagram) notes.push("The list gives tour order across the diagram.");
        else if (interrupted) notes.push("Arrows follow the sequence of stops between breaks.");
        else notes.push("Arrows follow the sequence of stops in each route.");
      }
      body += text(notes.join(" "), 25, height + 3, 13, 'text-anchor="start" opacity=".82"');
      height += 22;
    }

    return {
      height: (height * w) / 1000,
      body: group(
        `transform="translate(${round(x)} ${round(y + h)}) scale(${w / 1000})" fill="${c.pen}" font-family="Arial, sans-serif"`,
        rect(0, 0, 1000, height, `fill="${c.paper}"`) + rect(0, 0, 1000, 2, `fill="${c.pen}"`) + body,
      ),
    };
  }

  // The editor supplies tight slices of the plot for each era or track.
  // Reuse the original rail or ruler at the crop edge so its type, ticks and
  // breaks are identical to the full chart. Preserve explicit viewport crops.
  function timelineSlice(geom, region) {
    const [x, y, w, h] = region;
    if (geom.warpMeta?.mode === "dilation") {
      const axis = geom.secondaryAxes.find((a) => a.y <= y) || geom.axis;
      const sourceY = axis.y - 32;
      const headerH = Math.min(y - sourceY, 44);
      if (headerH <= 0) return null;
      const top = y - headerH;
      return {
        region,
        plot: region,
        page: [x, top, w, h + headerH],
        inset: [x, top, w, headerH],
        shift: [0, top - sourceY],
      };
    }
    // Keep the labels of milestones in this era intact, even when the
    // collision solver placed them a little outside the column.
    let left = x, right = x + w;
    for (const ev of geom.events) {
      if (ev.at[0] < x || ev.at[0] > x + w || !ev._labelBox) continue;
      left = Math.min(left, ev._labelBox[0] - 4);
      right = Math.max(right, ev._labelBox[2] + 4);
    }
    left = Math.max(left, geom.plotLeft);
    const width = Math.min(right, world[2]) - left;
    if (width <= 0) return null;
    const origin = left - geom.plotLeft;
    const top = 60, height = world[3] - top - 24;
    return {
      region,
      plot: [left, top, width, height],
      page: [origin, top, width + geom.plotLeft, height],
      inset: [origin, top, geom.plotLeft, height],
      shift: [origin, 0],
    };
  }

  function sheet(data, p, box, title, routes = [], size = 8400, names = keys(routes), opts = {}) {
    const displayOpts = opts.displayOpts || opts.display || p.displayOpts || null;
    const showRoutes = displayOpts ? displayOpts.routes !== false : true;
    const activeRoutes = showRoutes ? routes : [];
    const whole = box.every((n, i) => world[i] === n);
    const slice = !whole && !opts.preserveCrop && p.c.timeline && p.geom.isV2 &&
      Object.values(data.places.regions).some((r) => r.every((n, i) => n === box[i]))
      ? timelineSlice(p.geom, box) : null;
    if (slice) box = slice.plot;
    const unit = Math.min(1.12, Math.max(0.078, Math.max(box[2], box[3]) / 1100));
    const scale = Math.min(1, data.layout.printLabelBase + Math.max(box[2], box[3] * 1.45) / 1250);
    const full = whole && !activeRoutes.length;
    const zoomRatio = data.geography?.standard === 4 && opts.zoomRatio
      ? opts.zoomRatio : full ? 1 : Math.max(1, world[2] / Math.max(1, box[2]));
    const survey = !!data.geography?.survey;
    const showDetails =
      opts.showDetails ??
      (displayOpts ? displayOpts.zoomLandmarks !== false && displayOpts.labels !== false && zoomRatio >= 1.7 : zoomRatio >= 1.7);

    // Single-pass labelLayout shared identically by BOTH overlay() (badge collision blocker) and p.labelsAt()!
    const layoutOpts = {
      zoomRatio,
      showDetails,
      survey,
      displayOpts,
      ...(opts.chosen?.length ? { chosen: opts.chosen } : {}),
      peaks: p.geom?.peaks,
      trees: p.geom?.trees,
      roads: p.geom?.roadGeoms,
      lanes: p.geom?.laneGeoms,
      lines: p.geom?.lineGeoms,
      diagramStops: p.geom?.diagramStops,
    };

    const labelLayout =
      !full && p.labelsLayout
        ? p.labelsLayout(box, scale, layoutOpts)
        : !full && labelsMod
          ? labelsMod.layout(p.c, data.places, box, scale, layoutOpts)
          : null;

    const { linework, badges } = activeRoutes.length
      ? overlay(data, activeRoutes, p.c, unit, -1, 0, names, {
          box,
          labelScale: scale,
          labelLayout,
          zoomRatio,
          badgeMode: (p.c.genealogy || p.c.timeline || p.c.diagram) && activeRoutes.length === 1 ? "numbers" : "letters",
          forceLetters: true,
          displayOpts,
        })
      : { linework: "", badges: "" };

    const page = slice?.page || box;
    const footer = full ? { height: 0, body: "" } : caption(data, page, p.c, title, activeRoutes, names);
    const print = [...page];
    print[3] += footer.height;
    const terrainMarkup = full || (whole && (p.c.timeline || p.c.genealogy || p.c.diagram))
      ? p.ground
      : p.terrainAt
        ? p.terrainAt(box, zoomRatio, slice)
        : p.terrainLayer;
    const labelMarkup = full
      ? p.labels
      : p.labelsAt(box, scale, { ...layoutOpts, labelLayout });
    const art = terrainMarkup + linework + labelMarkup + badges;
    const body =
      `<defs><clipPath id="frame">${rect(...box)}</clipPath></defs>` +
      group('clip-path="url(#frame)"', slice ? group('id="timelineSlice"', art) : art) +
      (slice ? `<defs><clipPath id="axisInset">${rect(...slice.inset)}</clipPath></defs>` +
        group('clip-path="url(#axisInset)"', map.use("timelineSlice", ...slice.shift)) : "") +
      footer.body;
    return map.svg(body, print, p.font, size, title + (activeRoutes.length ? " · " + activeRoutes.map((r) => r.name).join(", ") : ""));
  }

  // A tour may be pale, for a dark picture. Its numbers must be read all the same.
  const light = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const isHex = (x) => /^#[0-9a-f]{6}$/i.test(x || "");
  const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  // The tour's own colour, darkened as far as its number on a pale ground needs it.
  function deepened(color, ground = "#ffffff") {
    if (!isHex(color) || !isHex(ground)) return color;
    let out = color.toLowerCase();
    for (let k = 1; k <= 20 && contrast(out, ground) < 4.5; k++) out = "#" + [1, 3, 5].map((i) => Math.round(parseInt(color.slice(i, i + 2), 16) * (1 - k / 20)).toString(16).padStart(2, "0")).join("");
    return out;
  }
  // The number on a disc of the tour's colour: as given, or dark where the disc is pale.
  const onDisc = (color, given = "#ffffff") => (isHex(color) && isHex(given) && contrast(color, given) < 2.6 ? "#1c1712" : given);

  return {
    deepened,
    onDisc,
    estimated,
    uncertainVisit,
    isContainedIn,
    sheet,
    position,
    breakBefore,
    segmentInfo,
    legs,
    bounds,
    journeyMarkers,
    compute,
    overlay,
    keys,
    lit,
    letter,
    color,
    dashFor,
    clearSegCache,
    SEG_CACHE_MAX,
  };
})(
  typeof module !== "undefined" ? require("./cartography") : Cartography,
  typeof module !== "undefined" ? require("./render/labels") : AtlasLabels,
);
if (typeof module !== "undefined") module.exports = Journeys;
