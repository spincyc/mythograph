const AtlasTerrain = ((base) => {
  const {
    closestOnPoly,
    contains,
    coords,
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
    use,
    world,
  } = base;

  function insideAny(polys, boxes, x, y) {
    for (let i = 0; i < polys.length; i++) {
      if (contains(polys[i], x, y, boxes[i])) return true;
    }
    return false;
  }

  function nearAnyCoast(polys, boxes, x, y, margin) {
    for (let i = 0; i < polys.length; i++) {
      const b = boxes[i];
      if (x < b[0] - margin || x > b[2] + margin || y < b[1] - margin || y > b[3] + margin) continue;
      if (closestOnPoly(polys[i], x, y, true).dist <= margin) return true;
    }
    return false;
  }

  function snapEndpoint(pt, prev, coastPolys, coastBoxes, lakePolys, lakeBoxes) {
    // Only extend if endpoint is inside land and within 14u of a coastline or lake edge.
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
    // Split a river polyline into 3 progressive width tiers (upper, mid, lower) based on cumulative length.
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

  // Precompute all deterministic organic terrain geometry once per world.
  // Shared identically by SVG export and live Canvas2D renderer.
  function prepare(data) {
    const { land, geography: geo } = data;
    const hasCoast = land.coast.length > 0;
    const coastRand = random(7346);
    const cells = panelCells(geo.panels);
    function clampToPanel(pts, rawPoly) {
      if (!cells || !rawPoly.length) return pts;
      // Assign polygon to the panel cell containing its centroid.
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
    const coastPolys = hasCoast
      ? land.coast.map((p) => clampToPanel(organicPoints(p, coastRand, 0.22, true, 4.4), p))
      : [];
    const coastBoxes = coastPolys.map(polyBox);
    const coastPath = hasCoast
      ? coastPolys.map((p) => pointsToPath(p, true)).join("")
      : "M-100,-100H1500V1060H-100Z";

    const lakeRand = random(5113);
    const lakePolys = land.lakes.map((p) => organicPoints(p, lakeRand, 0.18, true, 4.0));
    const lakeBoxes = lakePolys.map(polyBox);
    const lakePath = lakePolys.map((p) => pointsToPath(p, true)).join("");

    const riverRand = random(6197);
    const riverGeoms = land.rivers.map((raw) => {
      const pts = organicPoints(raw, riverRand, 0.14, false, 4.0);
      if (pts.length >= 2 && hasCoast) {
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
    const forestPolys = land.forests.map((p) => organicPoints(p, forestRand, 0.21, true, 4.5));
    const forestBoxes = forestPolys.map(polyBox);

    // Normal-oriented 3-row mountain stamping (fixes N-S mountain range compression!).
    const scale = geo.symbolScale || 1;
    const peakRand = random(70);
    const peaks = [];
    for (const ridge of land.ridges) {
      for (let i = 1; i < ridge.length; i++) {
        const [a, b] = ridge[i - 1];
        const dx = ridge[i][0] - a, dy = ridge[i][1] - b;
        const len = Math.hypot(dx, dy);
        if (len < 1e-4) continue;
        const nx = -dy / len, ny = dx / len;
        const spacing = Math.max(7.5, 10.5 * Math.sqrt(scale));
        const count = Math.max(1, Math.ceil(len / spacing));
        for (let j = 0; j < count; j++) {
          const t = (j + 0.35 + peakRand() * 0.3) / count;
          const bx = a + dx * t, by = b + dy * t;
          for (const row of [-1, 0, 1]) {
            const flank = row !== 0;
            // Offset flanks perpendicular to ridge direction, plus gentle natural jitter.
            const lat = (row * 10.5 + (peakRand() - 0.5) * 5.5) * scale;
            const along = (peakRand() - 0.5) * 6.0 * scale;
            const px = bx + nx * lat + (dx / len) * along;
            const py = by + ny * lat + (dy / len) * along;
            if (hasCoast && !insideAny(coastPolys, coastBoxes, px, py)) continue;
            if (insideAny(lakePolys, lakeBoxes, px, py)) continue;
            const sz = (0.72 + 0.48 * peakRand()) * (flank ? 0.56 : 1.0) * scale;
            const kind = flank ? 6 + Math.floor(peakRand() * 2) : Math.floor(peakRand() * 6);
            peaks.push([px, py, sz, kind]);
          }
        }
      }
    }
    peaks.sort((a, b) => a[1] - b[1]);

    // Tree placement tested against actual organic forest polygons minus lakes & outside coast.
    const treeRand = random(3803);
    const treeMult = Math.sqrt(scale);
    const stepX = Math.max(5.5, 7.2 * treeMult);
    const stepY = Math.max(4.8, 6.2 * treeMult);
    const trees = [];
    for (let fi = 0; fi < forestPolys.length; fi++) {
      const poly = forestPolys[fi], box = forestBoxes[fi];
      for (let y = box[1]; y < box[3]; y += stepY) {
        for (let x = box[0]; x < box[2]; x += stepX) {
          const tx = x + treeRand() * stepX * 1.15;
          const ty = y + treeRand() * stepY * 0.92;
          if (!contains(poly, tx, ty, box)) continue;
          if (hasCoast && !insideAny(coastPolys, coastBoxes, tx, ty)) continue;
          if (insideAny(lakePolys, lakeBoxes, tx, ty)) continue;
          if (treeRand() < 0.14) continue;
          const kind = Math.floor(treeRand() * 8);
          const sz = (0.48 + treeRand() * 0.52) * treeMult;
          trees.push([tx, ty, sz, kind]);
        }
      }
    }
    trees.sort((a, b) => a[1] - b[1]);

    // Culled ocean waves (strictly in open sea outside coast buffer, 0 on inland maps).
    const waveRand = random(1091);
    const waves = [];
    if (hasCoast) {
      for (let i = 0; i < 650; i++) {
        const wx = waveRand() * 1370 + 15, wy = waveRand() * 930 + 15;
        const ws = 0.4 + waveRand() * 0.5;
        if (insideAny(coastPolys, coastBoxes, wx, wy)) continue;
        if (nearAnyCoast(coastPolys, coastBoxes, wx, wy, 18)) continue;
        waves.push([wx, wy, ws]);
      }
    }

    // Culled grass tufts (strictly on open plains inside coast, outside lakes/forests).
    const grassRand = random(2083);
    const grass = [];
    for (let i = 0; i < 1400; i++) {
      const gx = grassRand() * 1370 + 15, gy = grassRand() * 930 + 15;
      const gs = 0.22 + grassRand() * 0.52;
      if (hasCoast && !insideAny(coastPolys, coastBoxes, gx, gy)) continue;
      if (insideAny(lakePolys, lakeBoxes, gx, gy)) continue;
      if (insideAny(forestPolys, forestBoxes, gx, gy)) continue;
      grass.push([gx, gy, gs]);
    }

    return {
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
      peaks,
      trees,
      waves,
      grass,
    };
  }

  // Batch wave & grass micro-marks into single compact SVG <path>s (cuts ~2,900 <use> DOM nodes to 2!).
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

  function definitions(c, assets, symbols, coastPath, panels) {
    const fade = c.fade || "#6a4726";
    const cells = panelCells(panels);
    const panelClips = cells
      ? cells
          .map((box, i) => `<clipPath id="panel${i}">${rect(...box)}</clipPath>`)
          .join("")
      : "";
    return `<defs>
      ${symbols}
      ${path(coastPath, 'id="land"')}
      <clipPath id="clipLand"><use href="#land"/></clipPath>
      ${panelClips}
      <radialGradient id="landTint"><stop stop-color="${c.landCenter}"/><stop offset=".78" stop-color="${c.landMiddle}"/><stop offset="1" stop-color="${c.landEdge}"/></radialGradient>
      <radialGradient id="ocean" cx=".47" cy=".45" r=".76"><stop stop-color="${c.oceanCenter}"/><stop offset="1" stop-color="${c.oceanEdge}"/></radialGradient>
      <radialGradient id="fade"><stop offset=".68" stop-color="${fade}" stop-opacity="0"/><stop offset="1" stop-color="${fade}" stop-opacity=".26"/></radialGradient>
      ${c.layers.texture && assets.grain ? `<pattern id="paper" width="256" height="256" patternUnits="userSpaceOnUse"><image href="${assets.grain}" width="256" height="256"/></pattern>` : ""}
    </defs>`;
  }

  function ocean(c, geo, geom) {
    if (!geom.hasCoast) return "";
    let sea = rect(...world, 'fill="url(#ocean)"');
    // Guard rhumb rays behind an explicit compass position (fixes phantom rays in panel diagrams!).
    if (c.layers.rays && geo.compass) {
      const [cx, cy] = geo.compass;
      sea += group(
        `stroke="${c.water}" stroke-width=".6" opacity="${c.ink ? 0.14 : 0.24}"`,
        repeat(16, (i) => path(`M${cx} ${cy}v1700`, `transform="rotate(${i * 22.5} ${cx} ${cy})"`)),
      );
    }
    if (c.layers.waves && geom.waves.length) {
      sea += path(waveBatchPath(geom.waves), `fill="none" stroke="${c.water}" stroke-width=".58" opacity=".48"`);
    }
    return sea;
  }

  function shoreline(c, geom) {
    if (!geom.hasCoast) return "";
    let out = "";
    // Reuse <use href="#land"/> instead of duplicating 10k-vertex coastline paths 8 times!
    if (c.layers.shore && !c.ink) {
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
    if (c.layers.contours) {
      if (c.ink) {
        // Crisp antique copperplate bathymetry ripples without muddy grey outer smudge.
        out += [18, 11, 5.5]
          .map(
            (w) =>
              use("land", 0, 0, 1, `stroke="${c.water}" stroke-width="${w}" opacity=".26"`) +
              use("land", 0, 0, 1, `stroke="${c.foam}" stroke-width="${w - 1.4}" opacity="1"`),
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
      const majorBoost = r.len > 220 ? 1.18 : r.len > 100 ? 1.0 : 0.82;
      const [p0, p1, p2] = r.tiers;
      if (p0) tiers[0] += pointsToPath(p0, false);
      if (p1) tiers[1] += pointsToPath(p1, false);
      if (p2) tiers[2] += pointsToPath(p2, false);
      else if (!p1 && p0 && majorBoost < 1) {
        // Short brook already in tiers[0].
      }
    }
    const widths = [rw * 0.68, rw * 1.02, rw * 1.48];
    let halo = "", ink = "";
    for (let i = 0; i < 3; i++) {
      if (!tiers[i]) continue;
      halo += path(tiers[i], `stroke="${c.paper}" stroke-width="${round(widths[i] + 1.4)}" opacity=".62"`);
      ink += path(tiers[i], `stroke="${c.water}" stroke-width="${round(widths[i])}"`);
    }
    return group('fill="none" stroke-linecap="round" stroke-linejoin="round"', halo + ink);
  }

  function lakesMarkup(c, geom) {
    if (!geom.lakePath) return "";
    // Drawn AFTER rivers so river paper halos never slash across lake interiors.
    let body = path(geom.lakePath, `fill="${c.sea}" stroke="${c.water}" stroke-width="1" stroke-linejoin="round"`);
    if (!c.ink) {
      body += path(
        geom.lakePath,
        `fill="none" stroke="${c.shore}" stroke-width="3.2" opacity=".28" stroke-linejoin="round"`,
      );
    }
    return body;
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
    }
    if (layers.grass && geom.grass.length) {
      body += path(grassBatchPath(geom.grass), `fill="none" stroke="${c.green}" stroke-width=".55" opacity=".46"`);
    }
    if (layers.forest && geom.forestPolys.length) {
      const fPath = geom.forestPolys.map((p) => pointsToPath(p, true)).join("");
      if (c.modern) {
        // Soft multi-pass woodland tint on relief so forests blend into hillshade rather than hard green stickers.
        body +=
          path(fPath, `fill="${c.forest}" opacity=".24"`) +
          path(fPath, `fill="none" stroke="${c.forest}" stroke-width="4.5" opacity=".16" stroke-linejoin="round"`);
      } else {
        body += path(fPath, `fill="${c.forest}" opacity=".44"`);
      }
    }
    if (layers.trees && geom.trees.length) {
      body += geom.trees.map(([x, y, s, k]) => use("tree" + k, x, y, s)).join("");
    }
    if (layers.peaks && geom.peaks.length) {
      body += geom.peaks.map(([x, y, s, k]) => use("peak" + k, x, y, s)).join("");
    }
    // Draw rivers BEFORE lakes to completely eliminate white river-casing stripes across lakes!
    if (layers.rivers && geom.riverGeoms.length) body += riversMarkup(c, geom);
    if (layers.lakes && geom.lakePath) body += lakesMarkup(c, geom);
    return group('clip-path="url(#clipLand)"', body);
  }

  function terrain(c, data, symbols, precomputed) {
    const { geography: geo, assets } = data;
    const { layers, weights } = c;
    const geom = precomputed || prepare(data);

    let body = definitions(c, assets, symbols, geom.coastPath, geo.panels);
    let surface = ocean(c, geo, geom) + shoreline(c, geom) + mainland(c, data, geom);
    if (layers.boundaries) {
      for (const points of geo.boundaries || []) {
        surface += path(
          pointsToPath(points, false),
          `stroke="${c.boundary}" stroke-dasharray="5 3" fill="none" stroke-width="${weights.boundary}" stroke-linecap="round"`,
        );
      }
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
