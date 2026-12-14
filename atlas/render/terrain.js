const AtlasTerrain = ((base) => {
  const {
    boundaryCurve,
    catmullRomCubics,
    closestOnPoly,
    contains,
    cubicsToPath,
    group,
    organicPoints,
    panelCells,
    path,
    pointsToPath,
    polyBox,
    random,
    rect,
    repeat,
    round,
    sampleCubics,
    smoothPolyPath,
    use,
    world,
  } = base;

  function insideAny(polys, boxes, x, y) {
    for (let i = 0; i < polys.length; i++) {
      if (contains(polys[i], x, y, boxes[i])) return true;
    }
    return false;
  }

  function nearAnyPoly(polys, boxes, x, y, margin) {
    for (let i = 0; i < polys.length; i++) {
      const b = boxes[i];
      if (x < b[0] - margin || x > b[2] + margin || y < b[1] - margin || y > b[3] + margin) continue;
      if (closestOnPoly(polys[i], x, y, true).dist <= margin) return true;
    }
    return false;
  }

  function snapEndpoint(pt, prev, coastPolys, coastBoxes, lakePolys, lakeBoxes) {
    let best = null;
    for (let i = 0; i < coastPolys.length; i++) {
      const b = coastBoxes[i];
      if (pt[0] < b[0] - 14 || pt[0] > b[2] + 14 || pt[1] < b[1] - 14 || pt[1] > b[3] + 14) continue;
      const hit = closestOnPoly(coastPolys[i], pt[0], pt[1], true);
      if (hit.dist <= 13 && (!best || hit.dist < best.dist)) best = { ...hit, push: 2.5 };
    }
    for (let i = 0; i < lakePolys.length; i++) {
      const b = lakeBoxes[i];
      if (pt[0] < b[0] - 10 || pt[0] > b[2] + 10 || pt[1] < b[1] - 10 || pt[1] > b[3] + 10) continue;
      const hit = closestOnPoly(lakePolys[i], pt[0], pt[1], true);
      if (hit.dist <= 9 && (!best || hit.dist < best.dist)) best = { ...hit, push: 1.5 };
    }
    if (!best) return null;
    const dx = best.x - pt[0], dy = best.y - pt[1];
    const d = Math.hypot(dx, dy);
    if (d < 0.25) {
      const vx = pt[0] - prev[0], vy = pt[1] - prev[1];
      const vl = Math.hypot(vx, vy) || 1;
      return [pt[0] + (vx / vl) * best.push, pt[1] + (vy / vl) * best.push];
    }
    return [best.x + (dx / d) * best.push, best.y + (dy / d) * best.push];
  }

  function polyLength(pts) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    return len;
  }

  function splitTaper(pts) {
    const total = polyLength(pts);
    if (total < 35 || pts.length < 3) return [pts, null, null];
    const cut1 = total * 0.34, cut2 = total * 0.7;
    const parts = [[pts[0]], [], []];
    let acc = 0, tier = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (tier === 0 && acc + seg >= cut1) {
        const t = seg > 1e-6 ? (cut1 - acc) / seg : 1;
        const m = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        parts[0].push(m);
        parts[1].push(m);
        tier = 1;
      }
      if (tier === 1 && acc + seg >= cut2) {
        const t = seg > 1e-6 ? (cut2 - acc) / seg : 1;
        const m = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        parts[1].push(m);
        parts[2].push(m);
        tier = 2;
      }
      parts[tier].push(b);
      acc += seg;
    }
    return parts.map((p) => (p.length >= 2 ? p : null));
  }

  // Precompute all deterministic organic terrain geometry & multi-LOD detail tiers once per world.
  // Shared identically by SVG export and live scale-adaptive Canvas2D renderer.
  function prepare(data) {
    const { land, geography: geo } = data;
    const hasCoast = land.coast.length > 0;
    const coastRand = random(7346);
    const cells = panelCells(geo.panels);

    function clampToPanel(pts, rawPoly) {
      if (!cells || !rawPoly.length) return pts;
      let sx = 0, sy = 0;
      for (const p of rawPoly) {
        sx += p[0];
        sy += p[1];
      }
      const cx = sx / rawPoly.length, cy = sy / rawPoly.length;
      const cell = cells.find(([x, y, w, h]) => cx >= x && cy >= y && cx <= x + w && cy <= y + h);
      if (!cell) return pts;
      const [x0, y0, cw, ch] = cell;
      const x1 = x0 + cw, y1 = y0 + ch;
      return pts.map(([x, y]) => [Math.min(x1, Math.max(x0, x)), Math.min(y1, Math.max(y0, y))]);
    }

    const survey = !!geo.survey;
    const coastPolys = hasCoast
      ? survey
        ? land.coast.map((p) => clampToPanel(p, p))
        : land.coast.map((p) => clampToPanel(organicPoints(p, coastRand, 0.28, true, 2.7, "coast"), p))
      : [];
    const coastBoxes = coastPolys.map(polyBox);
    const coastPath = hasCoast
      ? coastPolys.map((p) => (survey ? pointsToPath(p, true) : smoothPolyPath(p, true))).join("")
      : "M-100,-100H1500V1060H-100Z";

    const lakeRand = random(5113);
    const lakePolys = survey ? land.lakes : land.lakes.map((p) => organicPoints(p, lakeRand, 0.24, true, 3.0, "lake"));
    const lakeBoxes = lakePolys.map(polyBox);
    const lakePath = lakePolys.map((p) => (survey ? pointsToPath(p, true) : smoothPolyPath(p, true))).join("");

    const riverRand = random(6197);
    const riverGeoms = land.rivers.map((raw) => {
      const pts = survey ? raw.slice() : organicPoints(raw, riverRand, 0.17, false, 3.2, "river");
      if (!survey && pts.length >= 2 && hasCoast) {
        const end = pts[pts.length - 1], prev = pts[pts.length - 2];
        if (insideAny(coastPolys, coastBoxes, end[0], end[1])) {
          const snapped = snapEndpoint(end, prev, coastPolys, coastBoxes, lakePolys, lakeBoxes);
          if (snapped) pts.push(snapped);
        }
      }
      const len = polyLength(pts);
      const tiers = splitTaper(pts);
      return { pts, len, tiers };
    });

    const forestRand = random(37);
    const forestPolys = survey ? land.forests : land.forests.map((p) => organicPoints(p, forestRand, 0.34, true, 3.4, "forest"));
    const forestBoxes = forestPolys.map(polyBox);

    const desertRand = random(8819);
    const desertPolys = (land.deserts || []).map((p) =>
      survey ? p : clampToPanel(organicPoints(p, desertRand, 0.3, true, 4.0, "desert"), p),
    );
    const desertBoxes = desertPolys.map(polyBox);
    const desertPath = desertPolys.map((p) => (survey ? pointsToPath(p, true) : smoothPolyPath(p, true))).join("");

    const marshRand = random(9127);
    const marshPolys = (land.marshes || []).map((p) =>
      survey ? p : clampToPanel(organicPoints(p, marshRand, 0.3, true, 4.0, "marsh"), p),
    );
    const marshBoxes = marshPolys.map(polyBox);
    const marshPath = marshPolys.map((p) => (survey ? pointsToPath(p, true) : smoothPolyPath(p, true))).join("");

    const blockGeoms = (land.blocks || []).map((b) => ({
      ...b,
      d: pointsToPath(b.points, true),
      box: polyBox(b.points),
    }));

    // Smooth curved Catmull-Rom boundaries (or crisp straight polylines on survey maps).
    const boundaryCurves = (geo.boundaries || []).map(boundaryCurve).filter((b) => b.cubics.length);

    // Cartographic roads: smooth cubic splines for fantasy trails, crisp straight surveyed polylines for urban streets/rails/canals.
    const urbanRoadSet = new Set(["avenue", "street", "lane", "rail", "tram", "canal"]);
    const roadGeoms = (land.roads || []).map((r) => {
      const kind = r.kind || "road";
      const straight = survey || urbanRoadSet.has(kind);
      const cubics = straight ? [] : catmullRomCubics(r.points, false, 0.5);
      let midPt = null, angle = 0;
      if (straight) {
        const pts = r.points;
        const mi = Math.floor(pts.length / 2);
        const a = pts[Math.max(0, mi - 1)], b = pts[Math.min(pts.length - 1, mi)];
        midPt = [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5];
        angle = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
      } else {
        const samples = sampleCubics(cubics, 8);
        const mid = samples.length ? samples[Math.floor(samples.length / 2)] : null;
        midPt = mid ? [mid.x, mid.y] : null;
        angle = mid ? (Math.atan2(mid.ty, mid.tx) * 180) / Math.PI : 0;
      }
      if (angle > 90) angle -= 180;
      else if (angle < -90) angle += 180;
      return {
        name: r.name || "",
        kind,
        minZoom: r.minZoom ?? 1.8,
        straight,
        points: r.points,
        cubics,
        d: straight ? pointsToPath(r.points, false) : cubicsToPath(cubics, false),
        midPt,
        angle,
      };
    });

    // Multi-LOD normal-oriented mountain ranges with strict lake clearance!
    // Each peak: [x, y, size, kind, lod] where lod 0 = overview, 1 = regional zoom, 2 = local close-up.
    const scale = geo.symbolScale || 1;
    const peakRand = random(70);
    const peaks = [];
    const lakePeakClear = 10.5 * scale;

    function pushPeak(px, py, sz, kind, lod) {
      if (hasCoast && !insideAny(coastPolys, coastBoxes, px, py)) return;
      // Reject peaks whose base OR summit overlaps or crowds any lake polygon (fixes Tarbesh!).
      if (insideAny(lakePolys, lakeBoxes, px, py)) return;
      if (insideAny(lakePolys, lakeBoxes, px, py - 14 * sz)) return;
      if (nearAnyPoly(lakePolys, lakeBoxes, px, py, lakePeakClear)) return;
      peaks.push([px, py, sz, kind, lod]);
    }

    for (const ridge of land.ridges) {
      for (let i = 1; i < ridge.length; i++) {
        const [a, b] = ridge[i - 1];
        const dx = ridge[i][0] - a, dy = ridge[i][1] - b;
        const len = Math.hypot(dx, dy);
        if (len < 1e-4) continue;
        const nx = -dy / len, ny = dx / len;
        const tx = dx / len, ty = dy / len;
        // Break vertical N-S pancake/zipper artifacts by widening scatter & spacing along steep vertical segments.
        const vert = Math.abs(dy) / len;
        const latBoost = 1 + 0.42 * vert;
        const spaceBoost = 1 + 0.36 * vert;

        // LOD 0: Primary alpine spine + flanking foothills
        const spacing0 = Math.max(7.8, 10.8 * Math.sqrt(scale)) * spaceBoost;
        const count0 = Math.max(1, Math.ceil(len / spacing0));
        for (let j = 0; j < count0; j++) {
          const t = (j + 0.28 + peakRand() * 0.44) / count0;
          const bx = a + dx * t, by = b + dy * t;
          const spineJitter = ((j % 2 === 0 ? 1 : -1) * 3.8 * vert + (peakRand() - 0.5) * 4.8 * latBoost) * scale;
          for (const row of [-1, 0, 1]) {
            const flank = row !== 0;
            const lat = (row * 10.8 * latBoost + (flank ? (peakRand() - 0.5) * 6.0 * latBoost : spineJitter)) * scale;
            const along = (peakRand() - 0.5) * 6.2 * scale;
            const sz = (0.72 + 0.48 * peakRand()) * (flank ? 0.55 : 1.0) * scale;
            const kind = flank ? 6 + Math.floor(peakRand() * 2) : Math.floor(peakRand() * 6);
            pushPeak(bx + nx * lat + tx * along, by + ny * lat + ty * along, sz, kind, 0);
          }
        }

        // LOD 1: Regional interstitial peaks & outer spurs (revealed smoothly at zoom >= 1.6x!)
        const spacing1 = Math.max(5.5, 7.5 * Math.sqrt(scale)) * spaceBoost;
        const count1 = Math.max(1, Math.ceil(len / spacing1));
        for (let j = 0; j < count1; j++) {
          const t = (j + 0.15 + peakRand() * 0.7) / count1;
          const bx = a + dx * t, by = b + dy * t;
          for (const row of [-1.45, -0.45, 0.45, 1.45]) {
            const outer = Math.abs(row) > 1;
            const lat = (row * 10.4 * latBoost + (peakRand() - 0.5) * 4.8 * latBoost) * scale;
            const along = (peakRand() - 0.5) * 4.4 * scale;
            const sz = (outer ? 0.48 : 0.72) * (0.8 + 0.38 * peakRand()) * scale;
            const kind = outer ? 6 + Math.floor(peakRand() * 2) : Math.floor(peakRand() * 6);
            pushPeak(bx + nx * lat + tx * along, by + ny * lat + ty * along, sz, kind, 1);
          }
        }

        // LOD 2: Local close-up micro-crags & fine valley ridges (revealed at zoom >= 3.2x!)
        const spacing2 = Math.max(4.2, 5.8 * Math.sqrt(scale)) * spaceBoost;
        const count2 = Math.max(1, Math.ceil(len / spacing2));
        for (let j = 0; j < count2; j++) {
          const t = (j + peakRand()) / count2;
          const bx = a + dx * t, by = b + dy * t;
          const lat = ((peakRand() - 0.5) * 28 * latBoost) * scale;
          const sz = (0.42 + 0.35 * peakRand()) * scale;
          const kind = Math.abs(lat) > 9 * scale ? 6 + Math.floor(peakRand() * 2) : Math.floor(peakRand() * 6);
          pushPeak(bx + nx * lat, by + ny * lat, sz, kind, 2);
        }
      }
    }
    peaks.sort((a, b) => a[1] - b[1]);

    // Rolling hills, downs & escarpment hummocks (non-alpine terrain feature!)
    const hillRand = random(4409);
    const hills = [];
    for (const hline of land.hills || []) {
      for (let i = 1; i < hline.length; i++) {
        const [a, b] = hline[i - 1];
        const dx = hline[i][0] - a, dy = hline[i][1] - b;
        const len = Math.hypot(dx, dy);
        if (len < 1e-4) continue;
        const nx = -dy / len, ny = dx / len;
        const tx = dx / len, ty = dy / len;
        const spacing = Math.max(11, 15 * Math.sqrt(scale));
        const cnt = Math.max(1, Math.ceil(len / spacing));
        for (let j = 0; j < cnt; j++) {
          const t = (j + 0.25 + hillRand() * 0.5) / cnt;
          const bx = a + dx * t, by = b + dy * t;
          for (const row of [-0.9, 0, 0.9]) {
            const lat = (row * 11 + (hillRand() - 0.5) * 8) * scale;
            const along = (hillRand() - 0.5) * 7 * scale;
            const hx = bx + nx * lat + tx * along;
            const hy = by + ny * lat + ty * along;
            if (hasCoast && !insideAny(coastPolys, coastBoxes, hx, hy)) continue;
            if (insideAny(lakePolys, lakeBoxes, hx, hy) || nearAnyPoly(lakePolys, lakeBoxes, hx, hy, 6 * scale)) continue;
            if (insideAny(forestPolys, forestBoxes, hx, hy)) continue;
            hills.push([hx, hy, (0.68 + 0.42 * hillRand()) * (row === 0 ? 1 : 0.78) * scale, Math.floor(hillRand() * 4), row === 0 ? 0 : 1]);
          }
        }
      }
    }
    hills.sort((a, b) => a[1] - b[1]);

    // Multi-LOD tree stamping (skipped on surveyed urban maps so city parks render cleanly).
    // Each tree: [x, y, size, kind, lod]
    const treeRand = random(3803);
    const treeMult = Math.sqrt(scale);
    const stepX = Math.max(5.5, 7.2 * treeMult);
    const stepY = Math.max(4.8, 6.2 * treeMult);
    const lakeTreeClear = 4.5 * scale;
    const trees = [];

    function pushTree(tx, ty, sz, kind, lod, poly, box) {
      if (!contains(poly, tx, ty, box)) return;
      if (hasCoast && !insideAny(coastPolys, coastBoxes, tx, ty)) return;
      if (insideAny(lakePolys, lakeBoxes, tx, ty)) return;
      if (nearAnyPoly(lakePolys, lakeBoxes, tx, ty, lakeTreeClear)) return;
      trees.push([tx, ty, sz, kind, lod]);
    }

    if (!survey) {
      for (let fi = 0; fi < forestPolys.length; fi++) {
        const poly = forestPolys[fi], box = forestBoxes[fi];
        for (let y = box[1]; y < box[3]; y += stepY) {
          for (let x = box[0]; x < box[2]; x += stepX) {
            const tx = x + treeRand() * stepX * 1.1;
            const ty = y + treeRand() * stepY * 0.92;
            if (treeRand() >= 0.14) {
              pushTree(tx, ty, (0.48 + treeRand() * 0.5) * treeMult, Math.floor(treeRand() * 8), 0, poly, box);
            }
            // LOD 1 understory infill tree revealed when zoomed in!
            if (treeRand() < 0.65) {
              const ux = x + (0.45 + treeRand() * 0.8) * stepX;
              const uy = y + (0.45 + treeRand() * 0.8) * stepY;
              pushTree(ux, uy, (0.4 + treeRand() * 0.42) * treeMult, Math.floor(treeRand() * 8), 1, poly, box);
            }
          }
        }
      }
      trees.sort((a, b) => a[1] - b[1]);
    }

    // Culled ocean waves (strictly in open sea outside coast buffer, 0 on inland maps).
    const waveRand = random(1091);
    const waves = [];
    if (hasCoast) {
      for (let i = 0; i < 650; i++) {
        const wx = waveRand() * 1370 + 15, wy = waveRand() * 930 + 15;
        const ws = 0.4 + waveRand() * 0.5;
        if (insideAny(coastPolys, coastBoxes, wx, wy)) continue;
        if (nearAnyPoly(coastPolys, coastBoxes, wx, wy, 18)) continue;
        waves.push([wx, wy, ws]);
      }
    }

    // Culled grass tufts (skipped on surveyed urban maps and inside deserts/marshes).
    const grassRand = random(2083);
    const grass = [];
    if (!survey) {
      for (let i = 0; i < 1400; i++) {
        const gx = grassRand() * 1370 + 15, gy = grassRand() * 930 + 15;
        const gs = 0.22 + grassRand() * 0.52;
        if (hasCoast && !insideAny(coastPolys, coastBoxes, gx, gy)) continue;
        if (insideAny(lakePolys, lakeBoxes, gx, gy)) continue;
        if (insideAny(forestPolys, forestBoxes, gx, gy)) continue;
        if (desertPolys.length && insideAny(desertPolys, desertBoxes, gx, gy)) continue;
        if (marshPolys.length && insideAny(marshPolys, marshBoxes, gx, gy)) continue;
        grass.push([gx, gy, gs]);
      }
    }

    // Desert sand dunes & stippled erg dots (engraved desert cartography).
    const duneRand = random(6701);
    const dunes = [];
    const sandDots = [];
    if (!survey && desertPolys.length) {
      const dStepX = Math.max(14, 18 * Math.sqrt(scale));
      const dStepY = Math.max(10, 12.5 * Math.sqrt(scale));
      for (let di = 0; di < desertPolys.length; di++) {
        const poly = desertPolys[di], box = desertBoxes[di];
        for (let y = box[1]; y < box[3]; y += dStepY) {
          for (let x = box[0]; x < box[2]; x += dStepX) {
            const dx = x + duneRand() * dStepX * 0.9;
            const dy = y + duneRand() * dStepY * 0.85;
            if (!contains(poly, dx, dy, box)) continue;
            if (hasCoast && !insideAny(coastPolys, coastBoxes, dx, dy)) continue;
            if (insideAny(lakePolys, lakeBoxes, dx, dy)) continue;
            if (duneRand() < 0.44) {
              dunes.push([dx, dy, (0.65 + duneRand() * 0.55) * Math.sqrt(scale)]);
            } else {
              sandDots.push([dx, dy]);
              if (duneRand() < 0.6) sandDots.push([dx + (duneRand() - 0.5) * 9, dy + (duneRand() - 0.5) * 6]);
            }
          }
        }
      }
    }

    // Marsh horizontal water-dashes & reed tufts.
    const reedRand = random(7907);
    const reeds = [];
    if (!survey && marshPolys.length) {
      const mStepX = Math.max(12, 15 * Math.sqrt(scale));
      const mStepY = Math.max(8, 9.5 * Math.sqrt(scale));
      for (let mi = 0; mi < marshPolys.length; mi++) {
        const poly = marshPolys[mi], box = marshBoxes[mi];
        for (let y = box[1]; y < box[3]; y += mStepY) {
          for (let x = box[0]; x < box[2]; x += mStepX) {
            const mx = x + reedRand() * mStepX * 0.85;
            const my = y + reedRand() * mStepY * 0.7;
            if (!contains(poly, mx, my, box)) continue;
            if (hasCoast && !insideAny(coastPolys, coastBoxes, mx, my)) continue;
            if (insideAny(lakePolys, lakeBoxes, mx, my)) continue;
            if (reedRand() < 0.68) reeds.push([mx, my, (0.65 + reedRand() * 0.45) * Math.sqrt(scale)]);
          }
        }
      }
    }

    return {
      survey,
      hasCoast,
      coastPolys,
      coastBoxes,
      coastPath,
      lakePolys,
      lakeBoxes,
      lakePath,
      riverGeoms,
      forestPolys,
      forestBoxes,
      desertPolys,
      desertBoxes,
      desertPath,
      dunes,
      sandDots,
      marshPolys,
      marshBoxes,
      marshPath,
      reeds,
      blockGeoms,
      boundaryCurves,
      roadGeoms,
      peaks,
      hills,
      trees,
      waves,
      grass,
    };
  }

  function waveBatchPath(waves) {
    let d = "";
    for (let i = 0; i < waves.length; i++) {
      const [x, y, s] = waves[i];
      const w = round(6 * s), h = round(2.6 * s), w2 = round(4.5 * s), h2 = round(1.8 * s);
      d +=
        `M${round(x - 9 * s)},${round(y)}q${round(3 * s)},${-h} ${w},0t${w},0t${w},0` +
        `M${round(x - 4.5 * s)},${round(y + 3 * s)}q${round(2.2 * s)},${-h2} ${w2},0t${w2},0`;
    }
    return d;
  }

  function grassBatchPath(grass) {
    let d = "";
    for (let i = 0; i < grass.length; i++) {
      const [x, y, s] = grass[i];
      const rx = round(x), ry = round(y);
      d +=
        `M${round(x - 3 * s)},${ry}l${round(-1.8 * s)},${round(-3.2 * s)}` +
        `M${rx},${ry}l${round(-0.8 * s)},${round(-5 * s)}` +
        `M${round(x + 2 * s)},${ry}l${round(1.2 * s)},${round(-3.2 * s)}` +
        `M${round(x - 5.5 * s)},${round(y + s)}h${round(11 * s)}`;
    }
    return d;
  }

  function duneBatchPath(dunes) {
    let d = "";
    for (let i = 0; i < dunes.length; i++) {
      const [x, y, s] = dunes[i];
      d +=
        `M${round(x - 8 * s)},${round(y)}Q${round(x - 2 * s)},${round(y - 3.6 * s)} ${round(x + 3 * s)},${round(y - 1.2 * s)}` +
        `Q${round(x + 7 * s)},${round(y + 0.6 * s)} ${round(x + 9 * s)},${round(y + 0.2 * s)}` +
        `M${round(x + 1 * s)},${round(y - 1.8 * s)}L${round(x + 4.2 * s)},${round(y + 0.4 * s)}`;
    }
    return d;
  }

  function sandDotBatchPath(dots) {
    let d = "";
    for (let i = 0; i < dots.length; i++) d += `M${round(dots[i][0])},${round(dots[i][1])}h.45`;
    return d;
  }

  function reedBatchPath(reeds) {
    let d = "";
    for (let i = 0; i < reeds.length; i++) {
      const [x, y, s] = reeds[i];
      d +=
        `M${round(x - 7 * s)},${round(y)}H${round(x + 7 * s)}` +
        `M${round(x - 4.5 * s)},${round(y + 2.2 * s)}H${round(x + 5 * s)}` +
        `M${round(x - 2 * s)},${round(y)}l${round(-0.8 * s)},${round(-3.2 * s)}` +
        `M${round(x)},${round(y)}v${round(-4.2 * s)}` +
        `M${round(x + 2 * s)},${round(y)}l${round(0.9 * s)},${round(-3.0 * s)}`;
    }
    return d;
  }

  function definitions(c, assets, symbols, coastPath, panels, hasBlocks) {
    const fade = c.fade || "#6a4726";
    const cells = panelCells(panels);
    const panelClips = cells ? cells.map((box, i) => `<clipPath id="panel${i}">${rect(...box)}</clipPath>`).join("") : "";
    const blockDefs = hasBlocks
      ? `<pattern id="blkDiag" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 4.5H9" stroke="${c.pen}" stroke-width=".42" opacity="${c.ink ? 0.14 : 0.085}"/></pattern>` +
        `<pattern id="blkCross" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 0L10 10M10 0L0 10" stroke="${c.pen}" stroke-width=".4" opacity="${c.ink ? 0.14 : 0.085}"/></pattern>` +
        `<pattern id="blkHoriz" width="9" height="7" patternUnits="userSpaceOnUse"><path d="M0 3.5H9" stroke="${c.pen}" stroke-width=".42" opacity="${c.ink ? 0.14 : 0.085}"/></pattern>`
      : "";
    const inkPatterns = c.ink
      ? `<pattern id="inkWater" width="14" height="3.6" patternUnits="userSpaceOnUse"><path d="M0 1.8H14" stroke="${c.water}" stroke-width=".44" opacity=".25"/></pattern>` +
        `<pattern id="inkForest" width="10" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2.2" r=".42" fill="${c.pen}" opacity=".14"/><circle cx="7" cy="6.6" r=".42" fill="${c.pen}" opacity=".14"/></pattern>`
      : "";
    return `<defs>
      ${symbols}
      ${path(coastPath, 'id="land"')}
      <clipPath id="clipLand"><use href="#land"/></clipPath>
      ${panelClips}${blockDefs}${inkPatterns}
      <radialGradient id="landTint"><stop stop-color="${c.landCenter}"/><stop offset=".78" stop-color="${c.landMiddle}"/><stop offset="1" stop-color="${c.landEdge}"/></radialGradient>
      <radialGradient id="ocean" cx=".47" cy=".45" r=".76"><stop stop-color="${c.oceanCenter}"/><stop offset="1" stop-color="${c.oceanEdge}"/></radialGradient>
      <radialGradient id="fade"><stop offset=".68" stop-color="${fade}" stop-opacity="0"/><stop offset="1" stop-color="${fade}" stop-opacity=".26"/></radialGradient>
      ${c.layers.texture && assets.grain ? `<pattern id="paper" width="256" height="256" patternUnits="userSpaceOnUse"><image href="${assets.grain}" width="256" height="256"/></pattern>` : ""}
    </defs>`;
  }

  function ocean(c, geo, geom) {
    if (!geom.hasCoast) return "";
    let sea = rect(...world, 'fill="url(#ocean)"');
    if (c.modern && c.layers.frame) {
      // Subtle physical-atlas latitude/longitude graticule over open ocean.
      let grid = "";
      for (let x = 140; x < 1400; x += 140) grid += `M${x} 12V948`;
      for (let y = 120; y < 960; y += 120) grid += `M12 ${y}H1388`;
      sea += path(grid, `fill="none" stroke="${c.water}" stroke-width=".45" opacity=".14"`);
    }
    if (c.layers.rays && geo.compass) {
      const [cx, cy] = geo.compass;
      sea += group(
        `stroke="${c.water}" stroke-width=".55" opacity="${c.ink ? 0.1 : 0.22}"`,
        repeat(16, (i) => path(`M${cx} ${cy}v1700`, `transform="rotate(${i * 22.5} ${cx} ${cy})"`)),
      );
    }
    if (c.layers.waves && geom.waves.length) {
      sea += path(
        waveBatchPath(geom.waves),
        `fill="none" stroke="${c.water}" stroke-width="${c.ink ? ".46" : ".56"}" opacity="${c.ink ? ".32" : ".45"}"`,
      );
    }
    return sea;
  }

  function shoreline(c, geom) {
    if (!geom.hasCoast) return "";
    let out = "";
    if (c.layers.shore && !c.ink) {
      if (c.modern) {
        // Multi-tier Swiss/Times-Atlas continental shelf bathymetry + whisper-thin isobaths!
        const shelves = [
          [56, "#88bfd5", 0.38, true],
          [38, "#9ecfe1", 0.45, false],
          [24, "#b6dfed", 0.54, true],
          [13, "#cfeef6", 0.64, false],
          [6.0, "#e5f6fb", 0.76, false],
        ];
        for (const [w, col, op, isobath] of shelves) {
          if (isobath) {
            out += use("land", 0, 0, 1, `stroke="${c.water}" stroke-width="${round(w + 1.2)}" opacity=".12"`);
          }
          out += use("land", 0, 0, 1, `stroke="${col}" stroke-width="${w}" opacity="${op}"`);
        }
      } else {
        const bands = [
          [44, 0.06],
          [34, 0.08],
          [25, 0.1],
          [17, 0.13],
          [10, 0.16],
          [5, 0.18],
        ];
        out += bands
          .map(([w, op]) => use("land", 0, 0, 1, `stroke="${c.shore}" stroke-width="${w}" opacity="${op}"`))
          .join("");
      }
    }
    if (c.layers.contours) {
      if (c.ink) {
        // Crisp 6-ring copperplate engraved coastal water-lining (progressively tighter & darker toward shore!)
        const rings = [
          [27, 0.16, 1.2],
          [19.5, 0.22, 1.2],
          [13.2, 0.29, 1.25],
          [8.0, 0.38, 1.2],
          [4.2, 0.48, 1.1],
          [1.8, 0.6, 0.95],
        ];
        out += rings
          .map(
            ([w, op, gap]) =>
              use("land", 0, 0, 1, `stroke="${c.water}" stroke-width="${w}" opacity="${op}"`) +
              use("land", 0, 0, 1, `stroke="${c.foam}" stroke-width="${round(Math.max(0.4, w - gap))}" opacity="1"`),
          )
          .join("");
      } else {
        out += [20, 12, 5.5]
          .map(
            (w) =>
              use("land", 0, 0, 1, `stroke="${c.water}" stroke-width="${w}" opacity=".17"`) +
              use("land", 0, 0, 1, `stroke="${c.foam}" stroke-width="${w - 1.4}" opacity=".42"`),
          )
          .join("");
      }
    }
    return group('fill="none" stroke-linejoin="round"', out);
  }

  function riversMarkup(c, geom) {
    const rw = c.weights.river;
    const tiers = ["", "", ""];
    for (const r of geom.riverGeoms) {
      const [p0, p1, p2] = r.tiers;
      if (p0) tiers[0] += smoothPolyPath(p0, false);
      if (p1) tiers[1] += smoothPolyPath(p1, false);
      if (p2) tiers[2] += smoothPolyPath(p2, false);
    }
    const widths = [rw * 0.62, rw * 1.0, rw * 1.54];
    const haloOp = c.modern ? ".20" : c.ink ? ".76" : ".58";
    let halo = "", ink = "";
    for (let i = 0; i < 3; i++) {
      if (!tiers[i]) continue;
      halo += path(tiers[i], `stroke="${c.paper}" stroke-width="${round(widths[i] + (c.modern ? 1.0 : 1.4))}" opacity="${haloOp}"`);
      ink += path(tiers[i], `stroke="${c.water}" stroke-width="${round(widths[i])}"`);
    }
    return group('fill="none" stroke-linecap="round" stroke-linejoin="round"', halo + ink);
  }

  function lakesMarkup(c, geom) {
    if (!geom.lakePath) return "";
    if (c.ink) {
      return (
        path(geom.lakePath, `fill="${c.paper}" stroke="none"`) +
        path(geom.lakePath, `fill="url(#inkWater)" stroke="${c.water}" stroke-width="1.05" stroke-linejoin="round"`) +
        path(geom.lakePath, `fill="none" stroke="${c.water}" stroke-width="3.2" opacity=".16" stroke-linejoin="round"`)
      );
    }
    let body = path(geom.lakePath, `fill="${c.sea}" stroke="${c.water}" stroke-width=".95" stroke-linejoin="round"`);
    body += path(
      geom.lakePath,
      `fill="none" stroke="${c.shore}" stroke-width="${c.modern ? "2.6" : "3.2"}" opacity="${c.modern ? ".36" : ".28"}" stroke-linejoin="round"`,
    );
    return body;
  }

  function blocksMarkup(c, geom) {
    if (!geom.blockGeoms?.length) return "";
    let out = "";
    for (const b of geom.blockGeoms) {
      if (b.minZoom > 1.5) continue;
      const fill =
        b.kind === "civic"
          ? c.ink
            ? "#d4d4d4"
            : c.shadow || c.trim
          : b.kind === "cemetery"
            ? c.ink
              ? "#efefef"
              : c.forest
            : c.ink
              ? "#f3f3f3"
              : c.wash || c.landEdge;
      const fillOp = b.kind === "civic" ? (c.ink ? 0.9 : 0.44) : b.kind === "cemetery" ? 0.22 : c.ink ? 0.85 : 0.24;
      const stroke = b.kind === "civic" ? c.pen : c.trim;
      const sw = b.kind === "civic" ? 0.7 : 0.45;
      out += path(b.d, `fill="${fill}" fill-opacity="${fillOp}" stroke="${stroke}" stroke-width="${sw}" stroke-opacity="${b.kind === "civic" ? 0.72 : 0.35}"`);
      if (b.hatch && b.hatch !== "none") {
        const pat = b.hatch === "cross" ? "blkCross" : b.hatch === "horizontal" ? "blkHoriz" : "blkDiag";
        out += path(b.d, `fill="url(#${pat})" stroke="none"`);
      }
    }
    return out;
  }

  function roadsMarkup(c, geom) {
    if (!geom.roadGeoms.length) return "";
    let out = "";
    const hw = geom.roadGeoms.filter((r) => r.kind === "highway").map((r) => r.d).join("");
    if (hw) {
      out +=
        path(hw, `stroke="${c.paper}" stroke-width="2.1" opacity=".42"`) +
        path(hw, `stroke="${c.trim}" stroke-width=".95" stroke-dasharray="4 3" opacity=".48"`);
    }
    const canals = geom.roadGeoms.filter((r) => r.kind === "canal").map((r) => r.d).join("");
    if (canals) {
      out +=
        path(canals, `stroke="${c.water}" stroke-width="2.6" opacity=".88"`) +
        path(canals, `stroke="${c.ink ? "#ffffff" : c.sea}" stroke-width="1.25"`);
    }
    const avenues = geom.roadGeoms.filter((r) => r.kind === "avenue").map((r) => r.d).join("");
    if (avenues) {
      out +=
        path(avenues, `stroke="${c.pen}" stroke-width="2.15" opacity="${c.ink ? 0.72 : 0.56}"`) +
        path(avenues, `stroke="${c.ink ? "#ffffff" : c.paper}" stroke-width="1.15"`);
    }
    const streets = geom.roadGeoms.filter((r) => r.kind === "street" && r.minZoom <= 2.4).map((r) => r.d).join("");
    if (streets) {
      out +=
        path(streets, `stroke="${c.pen}" stroke-width=".95" opacity="${c.ink ? 0.45 : 0.34}"`) +
        path(streets, `stroke="${c.ink ? "#ffffff" : c.paper}" stroke-width=".42" opacity=".75"`);
    }
    const lanes = geom.survey ? geom.roadGeoms.filter((r) => r.kind === "lane").map((r) => r.d).join("") : "";
    if (lanes) {
      out += path(lanes, `stroke="${c.pen}" stroke-width=".36" opacity="${c.ink ? 0.28 : 0.22}"`);
    }
    const trams = geom.roadGeoms.filter((r) => r.kind === "tram" && r.minZoom <= 2.0).map((r) => r.d).join("");
    if (trams) {
      out += path(trams, `stroke="${c.ink ? c.pen : c.water}" stroke-width=".75" stroke-dasharray="3 2.5" opacity=".68"`);
    }
    const rails = geom.roadGeoms.filter((r) => r.kind === "rail").map((r) => r.d).join("");
    if (rails) {
      out +=
        path(rails, `stroke="${c.pen}" stroke-width="1.05" opacity=".82"`) +
        path(rails, `stroke="${c.pen}" stroke-width="2.8" stroke-dasharray="1 4.2" opacity=".62"`);
    }
    const walls = geom.roadGeoms.filter((r) => r.kind === "wall").map((r) => r.d).join("");
    if (walls) {
      out +=
        path(walls, `stroke="${c.paper}" stroke-width="3.6" opacity=".65"`) +
        path(walls, `stroke="${c.pen}" stroke-width="1.65" opacity=".9"`) +
        path(walls, `stroke="${c.pen}" stroke-width="4.2" stroke-dasharray="1.5 4.8" opacity=".78"`);
    }
    return out ? group('fill="none" stroke-linecap="round" stroke-linejoin="round"', out) : "";
  }

  function sealanesMarkup(c, geom) {
    const lanes = geom.roadGeoms.filter((r) => r.kind === "sealane").map((r) => r.d).join("");
    if (!lanes) return "";
    return path(
      lanes,
      `fill="none" stroke="${c.water}" stroke-width=".75" stroke-dasharray="1.8 4.4" stroke-linecap="round" opacity="${c.ink ? ".46" : ".38"}"`,
    );
  }

  function biomesMarkup(c, geom) {
    let out = "";
    // Arid deserts & wastes: feathered sand wash on Parchment + engraved barchan dunes & sand stipple!
    if (geom.desertPath) {
      if (!c.ink && !c.modern) {
        out +=
          path(geom.desertPath, `fill="#dfb87a" opacity=".24"`) +
          path(geom.desertPath, `fill="none" stroke="#dfb87a" stroke-width="10" opacity=".12" stroke-linejoin="round"`);
      }
      if (geom.dunes.length) {
        out += path(
          duneBatchPath(geom.dunes),
          `fill="none" stroke="${c.ink ? c.pen : c.trim}" stroke-width="${c.ink ? ".5" : ".55"}" stroke-linecap="round" opacity="${c.modern ? ".22" : c.ink ? ".46" : ".38"}"`,
        );
      }
      if (geom.sandDots.length) {
        out += path(
          sandDotBatchPath(geom.sandDots),
          `fill="none" stroke="${c.ink ? c.pen : c.trim}" stroke-width="${c.ink ? ".7" : ".75"}" stroke-linecap="round" opacity="${c.modern ? ".18" : c.ink ? ".34" : ".28"}"`,
        );
      }
    }
    // Marshes & swamps: damp alluvial wash on Parchment + engraved horizontal water-dashes & reed tufts!
    if (geom.marshPath) {
      if (!c.ink && !c.modern) {
        out +=
          path(geom.marshPath, `fill="${c.forest}" opacity=".20"`) +
          path(geom.marshPath, `fill="none" stroke="${c.forest}" stroke-width="8" opacity=".10" stroke-linejoin="round"`);
      }
      if (geom.reeds.length) {
        out += path(
          reedBatchPath(geom.reeds),
          `fill="none" stroke="${c.ink ? c.pen : c.water}" stroke-width="${c.ink ? ".46" : ".52"}" stroke-linecap="round" opacity="${c.modern ? ".24" : c.ink ? ".48" : ".42"}"`,
        );
      }
    }
    return out;
  }

  function mainland(c, data, geom) {
    const { relief } = data;
    const { layers } = c;
    let body =
      c.usesRelief && relief
        ? `<image width="1400" height="960" href="${relief}"/>`
        : rect(...world, `fill="${c.base === "tint" ? "url(#landTint)" : c.paper}"`);
    if (layers.wash && geom.hasCoast) {
      body += use("land", 0, 0, 1, `stroke="${c.wash}" fill="none" stroke-width="13" opacity=".2"`);
    } else if (c.ink && geom.hasCoast) {
      body += use("land", 0, 0, 1, `stroke="${c.pen}" fill="none" stroke-width="3.2" opacity=".08"`);
    }
    if (layers.grass && geom.grass.length) {
      body += path(grassBatchPath(geom.grass), `fill="none" stroke="${c.green}" stroke-width=".55" opacity=".46"`);
    }
    if (geom.blockGeoms?.length) body += blocksMarkup(c, geom);
    body += biomesMarkup(c, geom);
    if (geom.forestPolys.length) {
      const fPath = geom.forestPolys.map((p) => (geom.survey ? pointsToPath(p, true) : smoothPolyPath(p, true))).join("");
      if (layers.forest) {
        if (geom.survey) {
          body +=
            path(fPath, `fill="${c.ink ? "#eaeaea" : c.forest}" opacity="${c.ink ? 0.72 : 0.38}"`) +
            path(fPath, `fill="none" stroke="${c.ink ? c.pen : c.green}" stroke-width=".7" opacity=".65" stroke-linejoin="round"`);
        } else if (c.modern) {
          // Feathered organic woodland canopy tint over Relief — NO harsh green puddle outlines!
          body +=
            path(fPath, `fill="${c.forest}" opacity=".14"`) +
            path(fPath, `fill="none" stroke="${c.forest}" stroke-width="6.5" opacity=".07" stroke-linejoin="round"`) +
            path(fPath, `fill="none" stroke="${c.forest}" stroke-width="14" opacity=".035" stroke-linejoin="round"`);
        } else {
          body +=
            path(fPath, `fill="${c.forest}" opacity=".36"`) +
            path(fPath, `fill="none" stroke="${c.forest}" stroke-width="5.5" opacity=".16" stroke-linejoin="round"`);
        }
      } else if (c.ink && !geom.survey) {
        // Subtle stippled woodland floor unifies engraved Ink tree clusters.
        body += path(fPath, 'fill="url(#inkForest)" stroke="none"');
      }
    }
    // Physical z-order: highways -> rivers -> lakes -> hills -> trees -> peaks!
    if (geom.roadGeoms.length) body += roadsMarkup(c, geom);
    if (layers.rivers && geom.riverGeoms.length) body += riversMarkup(c, geom);
    if (layers.lakes && geom.lakePath) body += lakesMarkup(c, geom);
    if (layers.peaks && geom.hills?.length) {
      body += geom.hills
        .filter((h) => h[4] === 0)
        .map(([x, y, s, k]) => use("hill" + k, x, y, s))
        .join("");
    }
    if (layers.trees && geom.trees.length) {
      body += geom.trees
        .filter((t) => t[4] === 0)
        .map(([x, y, s, k]) => use("tree" + k, x, y, s))
        .join("");
    }
    if (layers.peaks && geom.peaks.length) {
      body += geom.peaks
        .filter((p) => p[4] === 0)
        .map(([x, y, s, k]) => use("peak" + k, x, y, s))
        .join("");
    }
    return group('clip-path="url(#clipLand)"', body);
  }

  function terrain(c, data, symbols, precomputed) {
    const { geography: geo, assets } = data;
    const { layers, weights } = c;
    const geom = precomputed || prepare(data);

    let body = definitions(c, assets, symbols, geom.coastPath, geo.panels, !!(geom.blockGeoms && geom.blockGeoms.length));
    let surface = ocean(c, geo, geom) + shoreline(c, geom) + sealanesMarkup(c, geom) + mainland(c, data, geom);
    if (layers.boundaries && geom.boundaryCurves.length) {
      let bPaths = "";
      for (const b of geom.boundaryCurves) {
        if (!c.ink) {
          bPaths += path(b.d, `stroke="${c.boundary}" fill="none" stroke-width="${round(weights.boundary + 3.2)}" opacity=".11" stroke-linecap="round" stroke-linejoin="round"`);
        }
        bPaths +=
          path(b.d, `stroke="${c.paper}" fill="none" stroke-width="${round(weights.boundary + 1.5)}" opacity="${c.modern ? ".36" : ".52"}" stroke-linecap="round" stroke-linejoin="round"`) +
          path(b.d, `stroke="${c.boundary}" stroke-dasharray="7 3 1.4 3" fill="none" stroke-width="${weights.boundary}" stroke-linecap="round" stroke-linejoin="round"`);
      }
      surface += bPaths;
    }
    if (layers.coast && geom.hasCoast) {
      surface += use("land", 0, 0, 1, `fill="none" stroke="${c.pen}" stroke-width="${weights.coast}" stroke-linejoin="round"`);
    }
    if (layers.texture && assets.grain) {
      surface += rect(...world, 'fill="url(#paper)" opacity=".78"') + rect(...world, 'fill="url(#fade)"');
    } else if (layers.texture) {
      surface += rect(...world, 'fill="url(#fade)"');
    }
    if (layers.ships) {
      for (const args of geo.ships || []) surface += use("ship", ...args);
    }
    body += surface;
    return body;
  }

  terrain.prepare = prepare;
  return terrain;
})(typeof module !== "undefined" ? require("./base") : AtlasBase);
if (typeof module !== "undefined") module.exports = AtlasTerrain;
