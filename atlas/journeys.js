const Journeys = ((map, labelsMod) => {
  const {
    catmullRomCubics,
    contains,
    coords,
    circle,
    group,
    panelCells,
    path,
    pointsToPath,
    rect,
    round,
    sampleCubics,
    text,
    world,
  } = map;

  const letter = (i) => (i >= 26 ? letter(Math.floor(i / 26) - 1) : "") + String.fromCharCode(65 + (i % 26));
  const estimated = (data, name) =>
    !!data.geography.allEstimated || Object.hasOwn(data.places.estimates, name);
  const color = (i, c) => c.routes[i % c.routes.length];

  function position(data, name) {
    const p = Object.hasOwn(data.places.settlements, name)
      ? data.places.settlements[name]
      : Object.hasOwn(data.places.estimates, name)
        ? data.places.estimates[name]
        : null;
    if (!p) throw new Error("Unknown stop " + name);
    return p.slice(0, 2);
  }

  function findPassage(data, a, b, name) {
    const passages = data.passages || [];
    const relevant = passages.filter(
      (p) => (p.from === a && p.to === b) || (!p.directed && p.from === b && p.to === a),
    );
    const exact = relevant.find((p) => p.names?.includes(name)) || relevant.find((p) => !p.names);
    if (exact) return { passage: exact, forward: exact.from === a, snapped: false };

    // Proximity-snapped passage fallback: heals colocated aliases (e.g. Malaz Harbour <-> Malaz City at 1.4u).
    const pa = position(data, a), pb = position(data, b);
    if (Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) < 28) return null;
    let best = null;
    const maxSnap = 18;
    for (const p of passages) {
      if (p.names && !p.names.includes(name)) continue;
      const pf = position(data, p.from), pt = position(data, p.to);
      const dFwd = Math.hypot(pa[0] - pf[0], pa[1] - pf[1]) + Math.hypot(pb[0] - pt[0], pb[1] - pt[1]);
      if (
        Math.hypot(pa[0] - pf[0], pa[1] - pf[1]) <= maxSnap &&
        Math.hypot(pb[0] - pt[0], pb[1] - pt[1]) <= maxSnap &&
        (!best || dFwd < best.score)
      ) {
        best = { passage: p, forward: true, snapped: true, score: dFwd };
      }
      if (!p.directed) {
        const dRev = Math.hypot(pa[0] - pt[0], pa[1] - pt[1]) + Math.hypot(pb[0] - pf[0], pb[1] - pf[1]);
        if (
          Math.hypot(pa[0] - pt[0], pa[1] - pt[1]) <= maxSnap &&
          Math.hypot(pb[0] - pf[0], pb[1] - pf[1]) <= maxSnap &&
          (!best || dRev < best.score)
        ) {
          best = { passage: p, forward: false, snapped: true, score: dRev };
        }
      }
    }
    return best;
  }

  // Per-world memoization for route segment geometry & sampled curves (eliminates redundant ray-casts on zoom).
  const segCache = new WeakMap();
  function getSegMap(data) {
    const key = data.places || data;
    let entry = segCache.get(key);
    if (!entry || entry.passages !== data.passages || entry.geography !== data.geography) {
      entry = { passages: data.passages, geography: data.geography, segs: new Map() };
      segCache.set(key, entry);
    }
    return entry.segs;
  }

  // Bends only shape a connector. They never become recorded visits.
  function segmentInfo(data, a, b, name) {
    const segs = getSegMap(data);
    const cacheKey = a + "\0" + b + "\0" + (name || "");
    const hit = segs.get(cacheKey);
    if (hit) return hit;
    const match = findPassage(data, a, b, name);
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
    const geom = map.prepareWorld ? map.prepareWorld(data) : null;
    const polys = geom?.coastPolys || data.land.coast;
    const boxes = geom?.coastBoxes || null;
    let waterHits = 0, samples = 0;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const steps = Math.max(2, Math.min(8, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 35)));
      for (let k = 1; k < steps; k++) {
        const t = k / steps;
        const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
        let onLand = false;
        for (let pi = 0; pi < polys.length; pi++) {
          if (contains(polys[pi], x, y, boxes ? boxes[pi] : undefined)) {
            onLand = true;
            break;
          }
        }
        if (!onLand) waterHits++;
        samples++;
      }
    }
    return samples > 0 && waterHits / samples >= 0.45 ? "sea" : "land";
  }

  function segment(data, a, b, name) {
    return segmentInfo(data, a, b, name).points;
  }

  function legs(data, route) {
    return route.stops.slice(1).map((end, i) => segment(data, route.stops[i], end, route.name));
  }

  function bounds(data, routes) {
    if (!routes.length) return world;
    const points = routes.flatMap((r) => [position(data, r.stops[0]), ...legs(data, r).flat()]);
    const xs = points.map((p) => p[0]),
      ys = points.map((p) => p[1]);
    const left = Math.min(...xs),
      top = Math.min(...ys),
      w = Math.max(...xs) - left,
      h = Math.max(...ys) - top;
    if (data.geography.panels) {
      const panel = Object.values(data.places.regions).find(([a, b, pw, ph]) =>
        points.every(([x, y]) => x >= a && y >= b && x <= a + pw && y <= b + ph),
      );
      if (panel) return panel;
    }
    const local = data.layout.local;
    const framing = local && Math.max(w, h) < local.below ? local : data.layout;
    const pad = Math.max(framing.padding, Math.max(w, h) * 0.095);
    const width = Math.min(world[2], Math.max(framing.minWidth, w + pad * 2, (h + pad * 2) * 1.1));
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
        // Canonical orientation ensures A->B and B->A share the exact same centerline before lane offset.
        const canonFwd = a[0] < b[0] || (a[0] === b[0] && a[1] <= b[1]);
        const cx = (a[0] + b[0]) * 0.5, cy = (a[1] + b[1]) * 0.5;
        let nx = -(canonFwd ? dy : -dy) / len, ny = (canonFwd ? dx : -dx) / len;
        // Bow gently away from map center for balanced cartographic sweep.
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
    if (!samples.length) return [];
    const total = samples[samples.length - 1].s;
    if (Math.abs(signedOffset) < 0.05 || total < 1e-3) {
      return samples.map((p) => [p.x, p.y, p.tx, p.ty, p.nx, p.ny, p.s]);
    }
    const ramp = Math.min(total * 0.32, 16 * unit);
    const out = new Array(samples.length);
    for (let i = 0; i < samples.length; i++) {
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

  function keys(routes) {
    return [...new Set(routes.flatMap((r) => r.stops))];
  }

  function corridorKey(a, b, points) {
    const canonFwd = a < b || (a === b && points[0][0] <= points[points.length - 1][0]);
    const p1 = canonFwd ? a : b, p2 = canonFwd ? b : a;
    const mid = points.length > 2 ? points[Math.floor(points.length / 2)].map((n) => Math.round(n / 4)).join(",") : "";
    return { key: p1 + "||" + p2 + "||" + mid, canonFwd };
  }

  function chevronsFor(offsetPts, unit, chosen) {
    if (offsetPts.length < 3) return [];
    const total = offsetPts[offsetPts.length - 1][6];
    const minLen = 22 * unit;
    if (total < minLen) return [];
    const spacing = Math.max(46 * unit, 32 * unit);
    const count = total < spacing * 1.45 ? 1 : Math.min(10, Math.floor((total - 24 * unit) / spacing) + 1);
    const arrows = [];
    const size = (chosen ? 4.8 : 3.9) * unit;
    for (let k = 0; k < count; k++) {
      const targetS = count === 1 ? total * 0.52 : 18 * unit + ((total - 36 * unit) * (k + 0.5)) / count;
      let pt = offsetPts[0];
      for (let i = 1; i < offsetPts.length; i++) {
        if (offsetPts[i][6] >= targetS) {
          pt = offsetPts[i];
          break;
        }
      }
      const [x, y, tx, ty, nx, ny] = pt;
      const tip = [x + tx * size * 0.75, y + ty * size * 0.75];
      const leftWing = [x - tx * size * 0.65 + nx * size * 0.68, y - ty * size * 0.65 + ny * size * 0.68];
      const rightWing = [x - tx * size * 0.65 - nx * size * 0.68, y - ty * size * 0.65 - ny * size * 0.68];
      arrows.push({ tip, leftWing, rightWing, x, y, tx, ty });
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
  // Prevents artificial back-and-forth shuttle lines when a route alternates between an enclosing
  // forest/region/city (e.g. "Forn Forest") and a specific landmark inside it (e.g. "Drassil").
  function isContainedIn(data, child, area) {
    if (!child || !area || child === area) return false;
    const within = data.places?.within;
    if (within) {
      let cur = child;
      for (let hops = 0; hops < 6 && Object.hasOwn(within, cur); hops++) {
        cur = within[cur];
        if (cur === area) return true;
      }
    }
    // Automatic geometric containment fallback when area is an estimated region/forest/plain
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
      const geom = map.prepareWorld ? map.prepareWorld(data) : null;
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
    // Collapse contiguous runs (e.g. [9, 10, 11] -> "9–11") for clean readability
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

  // Compute full geometric layout for legs, chevrons, presence rings, pins, and conflict-free badges.
  // Shared identically by SVG overlay/sheet export AND live 60fps Canvas2D renderer!
  function compute(data, routes, c, unit, options = {}) {
    const active = options.active ?? -1;
    const activeRoute = options.activeRoute ?? 0;
    const allNames = options.allNames || keys(routes);
    const box = options.box || world;
    const labelScale = options.labelScale ?? Math.min(1, (data.layout?.printLabelBase ?? 0.25) + box[2] / 1250);
    const badgeMode = options.badgeMode || (routes.length === 1 && !options.forceLetters ? "numbers" : "letters");

    // 1. Resolve area-within-area containment & gather effective legs without artificial back/forth shuttles.
    const rawLegs = [];
    const corridors = new Map();
    const presenceRingMap = new Map(); // key: `${child}||${area}||${ri}`
    const absorbedVisits = new Map(); // area -> Map<child, Array<{routeIdx, stopIdx, route}>>
    const absorbedByRoute = routes.map((r) => new Array(r.stops.length).fill(null));
    const standaloneStops = new Set();

    routes.forEach((route, ri) => {
      const stops = route.stops;
      const fullStops = route.fullStops || stops;
      const L = stops.length;
      const absorbedInto = absorbedByRoute[ri];

      for (let si = 0; si < L; si++) {
        const cur = stops[si];
        // Find nearest distinct neighbor before and after (peek into fullStops for smooth step-by-step scrubbing!)
        let prevDiff = null;
        for (let k = si - 1; k >= 0; k--) {
          if (stops[k] !== cur) {
            prevDiff = stops[k];
            break;
          }
        }
        let nextDiff = null;
        for (let k = si + 1; k < L; k++) {
          if (stops[k] !== cur) {
            nextDiff = stops[k];
            break;
          }
        }
        if (!nextDiff && fullStops.length > L) {
          for (let k = L; k < fullStops.length; k++) {
            if (fullStops[k] !== cur) {
              // Only peek ahead if the very next unrevealed stop is a child inside cur
              if (isContainedIn(data, fullStops[k], cur)) nextDiff = fullStops[k];
              break;
            }
          }
        }

        const prevIn = !!(prevDiff && isContainedIn(data, prevDiff, cur));
        const nextIn = !!(nextDiff && isContainedIn(data, nextDiff, cur) && stops.includes(nextDiff));
        if (prevIn && nextIn) {
          // When bridging two children inside the same enclosing area, attach to the closer child!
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

      // Build plotted stop list (non-absorbed stops) and collect presence rings for absorbed area visits
      const plotted = [];
      for (let si = 0; si < L; si++) {
        const cur = stops[si];
        const anchor = absorbedInto[si];
        if (anchor) {
          if (!absorbedVisits.has(cur)) absorbedVisits.set(cur, new Map());
          const byChild = absorbedVisits.get(cur);
          if (!byChild.has(anchor)) byChild.set(anchor, []);
          byChild.get(anchor).push({ routeIdx: ri, stopIdx: si, route });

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
              stroke: route.color || color(ri, c),
              stopIndices: [si],
              chosen: isActiveStep,
            });
          }
        } else {
          standaloneStops.add(cur);
          plotted.push({ name: cur, stopIdx: si });
        }
      }

      for (let pi = 0; pi < plotted.length - 1; pi++) {
        const aObj = plotted[pi], bObj = plotted[pi + 1];
        const a = aObj.name, b = bObj.name;
        if (a === b) continue;
        const info = segmentInfo(data, a, b, route.name);
        const { key, canonFwd } = corridorKey(a, b, info.points);
        const chosen = ri === activeRoute && active > aObj.stopIdx && active <= bObj.stopIdx;
        const entry = {
          routeIdx: ri,
          route,
          legIdx: bObj.stopIdx - 1,
          from: a,
          to: b,
          mode: info.mode,
          points: info.points,
          _segInfo: info,
          canonFwd,
          corridorKey: key,
          chosen,
          isTrunk: !!route.isTrunk,
          isBranch: !!route.isBranch,
        };
        rawLegs.push(entry);
        if (!corridors.has(key)) corridors.set(key, []);
        corridors.get(key).push(entry);
      }
    });

    const presenceRings = [...presenceRingMap.values()];

    // 2. Compute true normal-offset paths & chevrons for every leg (preserving return trips!).
    const basePitch = Math.max(data.journeys.offset, data.journeys.width + 1.8) * unit;
    const renderedLegs = [];
    const legSamplePts = []; // Coarse samples for badge-vs-linework avoidance.

    for (const leg of rawLegs) {
      const groupLegs = corridors.get(leg.corridorKey);
      const laneCount = groupLegs.length;
      const laneIdx = groupLegs.indexOf(leg);
      // Cap total fan width so 6-8 route expanded groups stay crisp and compact.
      const pitch = laneCount > 4 ? (basePitch * 3.4) / laneCount : basePitch;
      const centered = (laneIdx - (laneCount - 1) / 2) * pitch;
      // Align signed offset to canonical corridor normal so opposing directions separate cleanly!
      const signedOffset = leg.canonFwd ? centered : -centered;

      const samples = leg._segInfo?._samples || (leg._segInfo ? (leg._segInfo._samples = curveSamples(leg.points, leg.mode)) : curveSamples(leg.points, leg.mode));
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
      const stroke = leg.route.color || color(leg.routeIdx, c);
      const chevrons = chevronsFor(offsetPts, unit, leg.chosen);
      const pts2d = offsetPts.map((p) => [p[0], p[1]]);
      const d = pointsToPath(pts2d, false);

      // Collect sparse points along leg for badge collision scoring.
      for (let i = 2; i < pts2d.length - 2; i += 4) legSamplePts.push(pts2d[i]);

      renderedLegs.push({
        ...leg,
        pts: pts2d,
        d,
        width,
        dash,
        stroke,
        chevrons,
      });
    }
    renderedLegs.sort((a, b) => (a.isTrunk ? -1 : 0) - (b.isTrunk ? -1 : 0) || (a.chosen ? 1 : 0) - (b.chosen ? 1 : 0));

    // 3. Build per-stop visit summary (single-route merges absorbed area visits into child's presence ring;
    //    multi-route/letter export anchors absorbed area letter badge neatly to the presence ring rim!).
    const stopNames = keys(routes);
    const mergeAreasIntoChild = badgeMode === "numbers" && routes.length === 1;
    const visitMap = new Map();
    const fullyAbsorbedAreas = new Map(); // area -> primary child anchor

    for (const name of stopNames) {
      if (!standaloneStops.has(name) && absorbedVisits.has(name)) {
        const children = [...absorbedVisits.get(name).keys()];
        if (children.length) fullyAbsorbedAreas.set(name, children[0]);
      }
    }

    for (const name of stopNames) {
      if (mergeAreasIntoChild && fullyAbsorbedAreas.has(name)) continue;
      const anchorChild = !mergeAreasIntoChild ? fullyAbsorbedAreas.get(name) : null;
      const basePos = position(data, anchorChild || name);
      visitMap.set(name, {
        name,
        pos: basePos,
        approx: estimated(data, name),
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
      route.stops.forEach((name, si) => {
        const perVisitAnchor = absorbedByRoute[ri]?.[si] || null;
        const absorbedChild = mergeAreasIntoChild ? perVisitAnchor : null;
        const targetName = absorbedChild && visitMap.has(absorbedChild) ? absorbedChild : name;
        const info = visitMap.get(targetName);
        if (!info) return;
        info.visits.push({ routeIdx: ri, stopIdx: si, route, stopName: name });
        info.routeSet.add(ri);
        if (absorbedChild && targetName === absorbedChild) info.absorbedAreas.add(name);
        if (si === 0) info.isOrigin = true;
        if (si === route.stops.length - 1 && route.stops.length > 1) info.isDest = true;
      });
    });

    // 4. Compute conflict-free badge positions using exact placed settlement labels + titles + linework + box/panel clamp.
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
    const placedBadges = [];
    const pinBoxes = stopList.map((s) => [s.pos[0] - 3 * unit, s.pos[1] - 3 * unit, s.pos[0] + 3 * unit, s.pos[1] + 3 * unit]);
    const activeStopName = routes[activeRoute]?.stops[active];
    const activeColor = routes[activeRoute]?.color || color(activeRoute, c);

    const boxOverlap = (a, b) => {
      const ow = Math.min(a[2], b[2]) - Math.max(a[0], b[0]);
      if (ow <= 0) return 0;
      const oh = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
      return oh > 0 ? ow * oh : 0;
    };

    // Uniform 32u spatial hash grids for O(1) collision scoring (bit-for-bit identical to linear scan!).
    const CELL = 32, GW = 44, GH = 30;
    const clampG = (v, max) => (v < 0 ? 0 : v >= max ? max - 1 : v);
    const makeBoxGrid = (initial) => {
      const grid = new Array(GW * GH);
      const list = [];
      let seen = new Uint32Array(Math.max(64, (initial?.length || 0) + 32));
      let stamp = 0;
      const add = (b) => {
        const idx = list.length;
        list.push(b);
        if (idx >= seen.length) {
          const next = new Uint32Array(seen.length * 2);
          next.set(seen);
          seen = next;
        }
        const x0 = clampG(Math.floor(b[0] / CELL), GW), x1 = clampG(Math.floor(b[2] / CELL), GW);
        const y0 = clampG(Math.floor(b[1] / CELL), GH), y1 = clampG(Math.floor(b[3] / CELL), GH);
        for (let cy = y0; cy <= y1; cy++) {
          const row = cy * GW;
          for (let cx = x0; cx <= x1; cx++) {
            let bucket = grid[row + cx];
            if (!bucket) grid[row + cx] = bucket = [];
            bucket.push(idx);
          }
        }
      };
      if (initial) for (let i = 0; i < initial.length; i++) add(initial[i]);
      return {
        add,
        score(cand, base, weight) {
          if (!list.length) return 0;
          stamp = (stamp + 1) >>> 0;
          if (stamp === 0) {
            seen.fill(0);
            stamp = 1;
          }
          let total = 0;
          const x0 = clampG(Math.floor(cand[0] / CELL), GW), x1 = clampG(Math.floor(cand[2] / CELL), GW);
          const y0 = clampG(Math.floor(cand[1] / CELL), GH), y1 = clampG(Math.floor(cand[3] / CELL), GH);
          for (let cy = y0; cy <= y1; cy++) {
            const row = cy * GW;
            for (let cx = x0; cx <= x1; cx++) {
              const bucket = grid[row + cx];
              if (!bucket) continue;
              for (let i = 0; i < bucket.length; i++) {
                const idx = bucket[i];
                if (seen[idx] === stamp) continue;
                seen[idx] = stamp;
                const ov = boxOverlap(cand, list[idx]);
                if (ov > 0) total += base + ov * weight;
              }
            }
          }
          return total;
        },
      };
    };

    const placedGrid = makeBoxGrid();
    const labelGrid = makeBoxGrid(blockedLabels);
    const markerGrid = makeBoxGrid(blockedMarkers);
    const pinGrid = makeBoxGrid(pinBoxes);
    const titleGrid = makeBoxGrid(blockedTitles);

    const legPtCells = new Array(GW * GH);
    for (let i = 0; i < legSamplePts.length; i++) {
      const pt = legSamplePts[i];
      const cx = clampG(Math.floor(pt[0] / CELL), GW);
      const cy = clampG(Math.floor(pt[1] / CELL), GH);
      const k = cy * GW + cx;
      let bucket = legPtCells[k];
      if (!bucket) legPtCells[k] = bucket = [];
      bucket.push(pt);
    }

    for (const s of stopList) {
      const [x, y] = s.pos;
      const id = allNames.indexOf(s.name);
      const chosen = activeStopName === s.name || s.absorbedAreas.has(activeStopName);
      // Label text inside badge: 1-based numbers/ranges for single-route, letters for multi-route/export.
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

      // Determine active clamp box (respect panel cell if multi-panel map).
      let clampBox = box;
      if (cells) {
        const cell = cells.find(([cx, cy, cw, ch]) => x >= cx && y >= cy && x <= cx + cw && y <= cy + ch);
        if (cell) clampBox = cell;
      }
      const pad = Math.max(halfW + 3 * unit, 6 * unit);
      const minX = clampBox[0] + pad, maxX = clampBox[0] + clampBox[2] - pad;
      const minY = clampBox[1] + halfH + 3 * unit, maxY = clampBox[1] + clampBox[3] - halfH - 3 * unit;

      // Scored candidate search across 5 radii × 16 angles (never teleports 118px away or leaves frame!).
      const extraR = s.isRingAnchored ? s.ringRadius * 0.72 : 0;
      let bestU = Math.min(maxX, Math.max(minX, x + 1.9 * r + extraR));
      let bestV = Math.min(maxY, Math.max(minY, y - 1.5 * r));
      let bestScore = Infinity;
      const radii = [1.85 * r + extraR, 2.55 * r + extraR, 3.35 * r + extraR, 4.25 * r + extraR, 5.2 * r + extraR];
      const padR = Math.max(halfW, halfH) + 2.5 * unit;
      const padR2 = padR * padR;

      outer: for (let ri = 0; ri < radii.length; ri++) {
        const dist = radii[ri];
        for (let ai = 0; ai < 16; ai++) {
          const ang = (Math.PI * (ai * 7 - 1)) / 8;
          const u = round(Math.min(maxX, Math.max(minX, x + dist * Math.cos(ang))));
          const v = round(Math.min(maxY, Math.max(minY, y + dist * Math.sin(ang))));
          const cand = [u - halfW - unit, v - halfH - unit, u + halfW + unit, v + halfH + unit];

          let score = ri * 14 + Math.hypot(u - x, v - y) * 0.15;
          score += placedGrid.score(cand, 900, 12);
          score += labelGrid.score(cand, 260, 4);
          score += markerGrid.score(cand, 180, 3);
          score += pinGrid.score(cand, 320, 6);
          score += titleGrid.score(cand, 120, 1.8);
          // Penalize landing directly on active route linework.
          if (legSamplePts.length) {
            const px0 = clampG(Math.floor((u - padR) / CELL), GW), px1 = clampG(Math.floor((u + padR) / CELL), GW);
            const py0 = clampG(Math.floor((v - padR) / CELL), GH), py1 = clampG(Math.floor((v + padR) / CELL), GH);
            for (let cy = py0; cy <= py1; cy++) {
              const row = cy * GW;
              for (let cx = px0; cx <= px1; cx++) {
                const bucket = legPtCells[row + cx];
                if (!bucket) continue;
                for (let j = 0; j < bucket.length; j++) {
                  const dx = bucket[j][0] - u, dy = bucket[j][1] - v;
                  if (dx * dx + dy * dy < padR2) score += 45;
                }
              }
            }
          }
          if (score < bestScore) {
            bestScore = score;
            bestU = u;
            bestV = v;
          }
          if (ri === 0 && score < 16) break outer;
        }
      }

      placedGrid.add([bestU - halfW - 1.5 * unit, bestV - halfH - 1.5 * unit, bestU + halfW + 1.5 * unit, bestV + halfH + 1.5 * unit]);
      const routeColors = [...s.routeSet].map((ri) => routes[ri].color || color(ri, c));
      const fill = chosen
        ? activeColor
        : routes.length === 1
          ? routeColors[0]
          : c.dark
            ? "#182c3f"
            : "#1c2422";

      // If this badge is anchored to a presence ring (multi-route/letter mode), start leader cleanly on the ring rim!
      let anchorX = x, anchorY = y;
      if (s.isRingAnchored) {
        const dx = bestU - x, dy = bestV - y;
        const d = Math.hypot(dx, dy) || 1;
        anchorX = round(x + (dx / d) * s.ringRadius);
        anchorY = round(y + (dy / d) * s.ringRadius);
      }

      placedBadges.push({
        name: s.name,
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
        activeColor,
        routeColors,
        isOrigin: s.isOrigin,
        isDest: s.isDest,
        isRingAnchored: s.isRingAnchored,
        absorbedAreas: [...s.absorbedAreas],
        visits: s.visits,
      });
    }

    return { legs: renderedLegs, presenceRings, badges: placedBadges, activeColor };
  }

  function renderSVG(layout, c, unit) {
    const haloColor = c.dark ? c.paper : "#ffffff";
    let linework = "";

    // Soft dashed area-presence rings around contained landmarks (replaces artificial back/forth shuttles!).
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

    for (const leg of layout.legs) {
      const dashAttr = leg.dash ? `stroke-dasharray="${leg.dash.map(round).join(" ")}"` : "";
      const haloW = round(leg.width + (leg.isTrunk ? 3.2 : 2.2) * unit);
      let piece =
        path(leg.d, `stroke="${haloColor}" stroke-width="${haloW}" opacity="${c.dark ? 0.85 : 0.92}"`) +
        path(leg.d, `stroke="${leg.stroke}" stroke-width="${round(leg.width)}" ${dashAttr}`);

      // Directional chevrons along the curve tangent.
      if (leg.chevrons.length) {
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
    const textDark = c.dark ? "#091725" : "#ffffff";

    for (const b of layout.badges) {
      const lx = b.anchorX ?? b.x, ly = b.anchorY ?? b.y;
      const lead = `M${round(lx)},${round(ly)}L${round(b.u)},${round(b.v)}`;
      const strokeEdge = c.dark ? "#eef4fa" : "#18201e";
      leaders +=
        path(lead, `stroke="${haloColor}" stroke-width="${round(unit * 2.8)}" opacity=".9"`) +
        path(lead, `stroke="${strokeEdge}" stroke-width="${round(unit * 1.15)}" opacity=".85"`);

      // Distinct origin (double open ring) & destination (target ring) stop pins (skip duplicate pin for ring-anchored area badges).
      if (!b.isRingAnchored) {
        if (b.isOrigin && !b.isDest) {
          pins +=
            circle(b.x, b.y, unit * 4.5, `fill="${haloColor}" stroke="${b.routeColors[0]}" stroke-width="${round(1.6 * unit)}"`) +
            circle(b.x, b.y, unit * 1.8, `fill="${b.routeColors[0]}"`);
        } else if (b.isDest) {
          pins +=
            circle(b.x, b.y, unit * 4.8, `fill="${b.routeColors[0]}" stroke="${haloColor}" stroke-width="${round(1.6 * unit)}"`) +
            circle(b.x, b.y, unit * 1.7, `fill="${haloColor}"`);
        } else {
          pins += circle(
            b.x,
            b.y,
            unit * 3.1,
            `fill="${b.approx ? haloColor : b.fill}" stroke="${b.approx ? b.fill : haloColor}" stroke-width="${round(1.35 * unit)}"`,
          );
        }
      }

      if (b.chosen && !b.isRingAnchored) {
        const ringColor = c.dark ? "#ffffff" : b.activeColor;
        pins +=
          circle(b.x, b.y, unit * 10.5, `fill="none" stroke="${haloColor}" stroke-width="${round(unit * 3.6)}" opacity=".85"`) +
          circle(b.x, b.y, unit * 10.5, `fill="none" stroke="${ringColor}" stroke-width="${round(unit * 2.0)}"`);
      }

      // Badge capsule (circle for 1-char, rounded pill for 2+ char visit counts).
      const bgFill = b.approx ? haloColor : b.fill;
      const borderColor = b.approx ? b.fill : c.dark ? "#eef4fa" : b.fill;
      const dashAttr = b.approx ? `stroke-dasharray="${round(2.8 * unit)} ${round(1.8 * unit)}"` : "";
      const txtFill = b.approx ? (c.dark ? "#f6e8c8" : b.fill) : c.dark && b.chosen ? "#091725" : textDark;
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
      badges += text(b.label, b.u, b.v + fontSize * 0.35, fontSize, `fill="${txtFill}"`);

      // Multi-route colored membership pips below badge when >1 route shares a stop.
      if (b.routeColors.length > 1) {
        const pipR = 2.1 * unit;
        const pipStep = 5.2 * unit;
        const startX = b.u - ((b.routeColors.length - 1) * pipStep) / 2;
        const pipY = b.v + b.halfH + 2.5 * unit;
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
    const layout = compute(data, routes, c, unit, {
      active,
      activeRoute,
      allNames,
      box: options.box || world,
      labelScale: options.labelScale,
      badgeMode: options.badgeMode || "letters",
      forceLetters: options.forceLetters ?? true,
    });
    return renderSVG(layout, c, unit);
  }

  function wrap(labels, max) {
    const rows = [];
    const sep = "   /   ";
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

    const totalStops = routes.reduce((n, r) => n + r.stops.length, 0);
    const useTwoCol = totalStops > 28 && routes.length === 1;
    let hasApprox = false;
    let hasMultiStop = false;

    routes.forEach((route, i) => {
      if (route.stops.length > 1) hasMultiStop = true;
      const record = route.stops.map((name) => {
        const est = estimated(data, name);
        if (est) hasApprox = true;
        return letter(names.indexOf(name)) + "  " + name + (est ? " *" : "");
      });
      const rColor = route.color || color(i, c);
      const dash = dashFor(data, i, data.geography?.chart === "stars" ? "starship" : "land", 1);
      body +=
        path(
          `M25,${height + 9}h26`,
          `stroke="${rColor}" stroke-width="3.2" stroke-dasharray="${dash.map(round).join(" ")}" stroke-linecap="round" fill="none"`,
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
      height += 6;
    });

    if (routes.length && (hasApprox || hasMultiStop)) {
      const notes = [];
      if (hasApprox) notes.push("* Approximate location.");
      if (hasMultiStop) notes.push("Lines link reported stops in reading order with arrows showing direction.");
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

  function sheet(data, p, box, title, routes = [], size = 8400, names = keys(routes)) {
    const unit = Math.min(1.12, Math.max(0.078, Math.max(box[2], box[3]) / 1100));
    const scale = Math.min(1, data.layout.printLabelBase + Math.max(box[2], box[3] * 1.45) / 1250);
    const { linework, badges } = overlay(data, routes, p.c, unit, -1, 0, names, {
      box,
      labelScale: scale,
      forceLetters: true,
    });
    const full = box.every((n, i) => world[i] === n) && !routes.length;
    const footer = full ? { height: 0, body: "" } : caption(data, box, p.c, title, routes, names);
    const print = [...box];
    print[3] += footer.height;
    const art = full ? p.ground + p.labels : p.terrainLayer + linework + p.labelsAt(box, scale) + badges;
    const body =
      `<defs><clipPath id="frame">${rect(...box)}</clipPath></defs>` +
      group('clip-path="url(#frame)"', art) +
      footer.body;
    return map.svg(body, print, p.font, size, title + (routes.length ? " · " + routes.map((r) => r.name).join(", ") : ""));
  }

  return {
    estimated,
    isContainedIn,
    sheet,
    position,
    segmentInfo,
    legs,
    bounds,
    compute,
    overlay,
    keys,
    letter,
    color,
    dashFor,
  };
})(
  typeof module !== "undefined" ? require("./cartography") : Cartography,
  typeof module !== "undefined" ? require("./render/labels") : AtlasLabels,
);
if (typeof module !== "undefined") module.exports = Journeys;
