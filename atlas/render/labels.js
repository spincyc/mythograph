const AtlasLabels = ((base) => {
  const { circle, closestOnEdgeIndex, group, path, round, text, use, world } = base;

  let cachedSymbols = null;
  function getSymbols() {
    if (cachedSymbols) return cachedSymbols;
    if (typeof AtlasSymbols !== "undefined") cachedSymbols = AtlasSymbols;
    else if (typeof module !== "undefined") cachedSymbols = require("./symbols");
    return cachedSymbols;
  }

  let cachedElevObjs = null;
  function getElevObjs() {
    if (cachedElevObjs) return cachedElevObjs;
    if (typeof AtlasElevationObjects !== "undefined") cachedElevObjs = AtlasElevationObjects;
    else if (typeof module !== "undefined") cachedElevObjs = require("./elevation-objects");
    return cachedElevObjs;
  }

  const NARROW_CHARS = new Set("ilI1|.,:;'!jtfr()[] /·`");
  const WIDE_CHARS = new Set("MWmw@#%&QGOD");
  function estimateTextWidth(str, fontSize, factor = 0.5, tracking = 0) {
    if (!str) return 0;
    let units = 0;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (NARROW_CHARS.has(ch)) units += 0.62;
      else if (WIDE_CHARS.has(ch)) units += 1.32;
      else if (ch >= "A" && ch <= "Z") units += 1.12;
      else units += 0.98;
    }
    return units * fontSize * factor + Math.max(0, str.length - 1) * tracking;
  }

  function marker(c, x, y, fort, survey = false, kind = "") {
    const sym = getSymbols();
    if (sym && sym.settlementMarkerCommands && sym.commandsToSVG) {
      const cmds = sym.settlementMarkerCommands(c, kind, { fort: !!fort, survey: !!survey });
      if (cmds.defId) return use(cmds.defId, x, y, cmds.scale);
      return sym.commandsToSVG(cmds, "", x, y);
    }
    return (
      circle(x, y, fort ? 5.2 : 3.3, `stroke="${c.paper}" stroke-width="1.5" fill="${c.pen}"`) +
      (fort ? circle(x, y, 1.9, `fill="${c.paper}"`) : "")
    );
  }

  function titleStyle(c, kind, size, scale) {
    const isItalic =
      kind === "river" || kind === "sea" || kind === "forest" || kind === "range" || kind === "nebula" || kind === "plain" || kind === "desert" || kind === "marsh" || kind === "chamber" || kind === "warning";
    const upper = !kind || kind === "polity" || kind === "arm" || kind === "region" || kind === "tier";
    let fill = c.pen;
    if (kind === "river" || kind === "sea" || kind === "arm") fill = c.water;
    else if (kind === "forest" || kind === "marsh" || kind === "nebula") fill = c.green;
    else if (kind === "range" || kind === "plain" || kind === "desert" || kind === "region" || kind === "tier") fill = c.trim;
    else if (kind === "warning") fill = c.ink ? c.pen : c.dark ? "#ffa6a8" : "#891d23";
    else if (kind === "polity" && (c.star || c.elevation)) fill = c.trim;

    const fontSize = size * scale * c.font.titleScale * (kind === "polity" ? 1.02 : kind === "region" || kind === "tier" ? 0.92 : 1);
    const tracking = upper ? fontSize * (kind === "arm" || kind === "tier" ? 0.16 : 0.115) : fontSize * 0.04;
    // Soft translucent ocean-blended halo for sea labels; stronger parchment halo over dark forests/mountains.
    const haloColor = kind === "sea" ? (c.ink ? c.paper : c.oceanCenter || c.sea) : c.paper;
    const denseTerrain = kind === "forest" || kind === "range" || kind === "marsh";
    const haloOpacity = kind === "sea" ? (c.ink ? 0.96 : 0.54) : c.ink ? 0.98 : denseTerrain ? 0.96 : 0.93;
    const haloWidth = (c.ink ? (isItalic ? 3.2 : 3.8) : denseTerrain ? 3.7 : isItalic ? 3.2 : 3.6) * scale;
    return { isItalic, upper, fill, fontSize, tracking, haloColor, haloOpacity, haloWidth };
  }

  function overlapArea(a, b) {
    const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]);
    if (w <= 0) return 0;
    const h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
    return h > 0 ? w * h : 0;
  }

  // Uniform 32u spatial hash grid over the 1400×960 world for O(1) AABB overlap queries
  // (produces bit-for-bit identical collision scores to full linear scan!).
  const GRID_CELL = 32, GRID_W = 44, GRID_H = 30;
  function createBoxGrid() {
    const cells = new Array(GRID_W * GRID_H);
    const boxes = [];
    let seen = new Uint32Array(64);
    let stamp = 0;
    const clampC = (v, max) => (v < 0 ? 0 : v >= max ? max - 1 : v);
    return {
      boxes,
      add(box) {
        const idx = boxes.length;
        boxes.push(box);
        if (idx >= seen.length) {
          const next = new Uint32Array(seen.length * 2);
          next.set(seen);
          seen = next;
        }
        const x0 = clampC(Math.floor(box[0] / GRID_CELL), GRID_W);
        const x1 = clampC(Math.floor(box[2] / GRID_CELL), GRID_W);
        const y0 = clampC(Math.floor(box[1] / GRID_CELL), GRID_H);
        const y1 = clampC(Math.floor(box[3] / GRID_CELL), GRID_H);
        for (let cy = y0; cy <= y1; cy++) {
          const row = cy * GRID_W;
          for (let cx = x0; cx <= x1; cx++) {
            const k = row + cx;
            let bucket = cells[k];
            if (!bucket) cells[k] = bucket = [];
            bucket.push(idx);
          }
        }
      },
      overlapScore(cand, basePenalty, areaWeight, skipBox) {
        if (!boxes.length) return 0;
        stamp = (stamp + 1) >>> 0;
        if (stamp === 0) {
          seen.fill(0);
          stamp = 1;
        }
        let total = 0;
        const x0 = clampC(Math.floor(cand[0] / GRID_CELL), GRID_W);
        const x1 = clampC(Math.floor(cand[2] / GRID_CELL), GRID_W);
        const y0 = clampC(Math.floor(cand[1] / GRID_CELL), GRID_H);
        const y1 = clampC(Math.floor(cand[3] / GRID_CELL), GRID_H);
        for (let cy = y0; cy <= y1; cy++) {
          const row = cy * GRID_W;
          for (let cx = x0; cx <= x1; cx++) {
            const bucket = cells[row + cx];
            if (!bucket) continue;
            for (let i = 0; i < bucket.length; i++) {
              const idx = bucket[i];
              if (seen[idx] === stamp) continue;
              seen[idx] = stamp;
              const b = boxes[idx];
              if (b === skipBox) continue;
              const ov = overlapArea(cand, b);
              if (ov > 0) total += basePenalty + ov * areaWeight;
            }
          }
        }
        return total;
      },
      hasOverlap(cand) {
        if (!boxes.length) return false;
        const x0 = clampC(Math.floor(cand[0] / GRID_CELL), GRID_W);
        const x1 = clampC(Math.floor(cand[2] / GRID_CELL), GRID_W);
        const y0 = clampC(Math.floor(cand[1] / GRID_CELL), GRID_H);
        const y1 = clampC(Math.floor(cand[3] / GRID_CELL), GRID_H);
        for (let cy = y0; cy <= y1; cy++) {
          const row = cy * GRID_W;
          for (let cx = x0; cx <= x1; cx++) {
            const bucket = cells[row + cx];
            if (!bucket) continue;
            for (let i = 0; i < bucket.length; i++) {
              if (overlapArea(cand, boxes[bucket[i]]) > 0) return true;
            }
          }
        }
        return false;
      },
    };
  }

  // Detail landmark miniature markers for zoomed SVG crops & parity with Canvas2D.
  function detailMarker(c, x, y, kind) {
    const sym = getSymbols();
    if (sym && sym.detailMarkerCommands && sym.commandsToSVG) {
      return sym.commandsToSVG(sym.detailMarkerCommands(c, kind), "", x, y);
    }
    return circle(x, y, 2.2, `fill="${c.pen}" stroke="${c.paper}" stroke-width="1.1" opacity=".88"`);
  }

  // ── Standard 3 ──
  // Widths of the letters from space to tilde, in hundredths of the type size.
  const ADVANCE = [
    "23 26 30 53 42 57 72 15 31 31 45 40 22 32 21 35 48 33 40 39 46 41 47 43 49 47 21 23 41 47 41 34 73 72 60 68 71 55 52 73 76 34 34 66 55 86 74 77 55 77 70 52 64 70 66 91 65 62 61 27 35 27 39 40 21 42 52 43 51 42 31 45 51 26 26 49 27 78 53 49 51 50 38 34 34 51 44 69 44 43 41 29 17 28 44",
    "23 22 33 44 39 53 76 14 29 29 45 40 23 31 20 31 45 29 37 35 43 37 42 39 44 42 20 22 41 47 41 30 73 60 55 59 63 53 48 63 67 33 31 62 50 74 65 65 52 65 63 47 55 62 60 83 58 53 55 25 31 25 35 36 17 44 45 35 45 35 27 39 45 25 25 41 24 68 47 41 41 42 35 31 30 47 44 63 43 45 34 26 15 26 44",
  ].map((row) => row.split(" ").map(Number));
  const letterWidth = (ch, size, italic) => ((ADVANCE[italic ? 1 : 0][ch.charCodeAt(0) - 32] ?? (ch === "’" ? 19 : 45)) * size) / 100;
  const typeWidth = (str, size, italic = false, tracking = 0) => {
    let w = 0;
    for (const ch of str) w += letterWidth(ch, size, italic) + tracking;
    return w - (str ? tracking : 0);
  };
  const FLOOR = 11; // No type at rest is smaller.

  // A caption broken into lines of at most n letters, as even as they can be.
  function wrapped(str, n) {
    const most = broken(str, n), longest = Math.max(...str.split(" ").map((w) => w.length));
    for (let k = n - 1; k > longest; k--) {
      const lines = broken(str, k);
      if (lines.length > most.length) return broken(str, k + 1);
    }
    return most;
  }
  function broken(str, n) {
    const lines = [""];
    for (const word of str.split(" ")) {
      const last = lines[lines.length - 1];
      if (last && last.length + word.length >= n) lines.push(word);
      else lines[lines.length - 1] = last ? last + " " + word : word;
    }
    return lines;
  }

  // A title set along a curve, letter by letter. The first pass lays every halo and the
  // second every letter, so that no halo covers its neighbour. SVG sets the whole line
  // on a path instead: the first entry carries it and the rest are marked as its letters.
  function setAlong(name, display, along, kind, st) {
    const pts = along[0][0] <= along[along.length - 1][0] ? along : along.slice().reverse(), run = [0];
    for (let i = 1; i < pts.length; i++) run.push(run[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = run[run.length - 1], width = typeWidth(display, st.fontSize, st.isItalic, st.tracking);
    const letters = [];
    let s = (total - width) / 2, i = 1;
    for (const ch of display) {
      const w = letterWidth(ch, st.fontSize, st.isItalic), at = s + w / 2;
      while (i < pts.length - 1 && run[i] < at) i++;
      const a = pts[i - 1], b = pts[i], t = (at - run[i - 1]) / (run[i] - run[i - 1] || 1);
      const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, r = st.fontSize * 0.55;
      if (ch !== " ") letters.push({ name, display: ch, x, y, angle: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, kind, st, aabb: [x - r, y - r, x + r, y + r], letter: true });
      s += w + st.tracking;
    }
    const plain = { ...st, haloOpacity: 0, haloWidth: 0.1 };
    const out = [...letters.map((l) => ({ ...l, st: { ...st, haloOnly: true } })), ...letters.map((l) => ({ ...l, st: plain }))];
    out[0] = { ...out[0], letter: false, set: { display, d: base.smoothPolyPath(pts, false), long: total } };
    return out;
  }

  // Every entry of the titles, or null for one that the view cuts.
  function setTitle(c, name, [x, y, angle, size, kind, along, wrap, align], scale) {
    const st = titleStyle(c, kind, size, scale);
    st.fontSize = Math.max(st.fontSize, FLOOR * scale);
    const display = st.upper ? name.toUpperCase() : name;
    if (along) return setAlong(name, display, along, kind, st);
    const lines = wrap ? wrapped(display, wrap) : [display], lead = st.fontSize * 1.14, rad = (angle * Math.PI) / 180;
    return lines.map((line, i) => {
      const w = typeWidth(line, st.fontSize, st.isItalic, st.tracking) / 2, off = (i - (lines.length - 1) / 2) * lead, on = align === "left" ? w : 0;
      const cx = x - Math.sin(rad) * off + Math.cos(rad) * on, cy = y + Math.cos(rad) * off + Math.sin(rad) * on;
      const h = st.fontSize * 0.5, cos = Math.abs(Math.cos(rad)), sin = Math.abs(Math.sin(rad));
      const mx = cx + Math.sin(rad) * h * 0.6, my = cy - Math.cos(rad) * h * 0.6;
      return { name, display: line, x: cx, y: cy, ...(on ? { start: cx - w } : {}), angle, kind, st, aabb: [mx - cos * w - sin * h, my - sin * w - cos * h, mx + cos * w + sin * h, my + sin * w + cos * h] };
    });
  }

  // The boxes a title fills, small enough to follow it when it slants.
  function bodyOf(entries) {
    return entries.flatMap((t) => {
      if (t.letter || t.set) return [t.aabb];
      const w = t.aabb[2] - t.aabb[0], h = t.aabb[3] - t.aabb[1], rad = (t.angle * Math.PI) / 180, n = Math.abs(t.angle) < 4 ? 1 : Math.max(2, Math.ceil(Math.max(w, h) / 22));
      if (n === 1) return [t.aabb];
      const long = typeWidth(t.display, t.st.fontSize, t.st.isItalic, t.st.tracking), r = t.st.fontSize * 0.55, mx = (t.aabb[0] + t.aabb[2]) / 2, my = (t.aabb[1] + t.aabb[3]) / 2;
      return Array.from({ length: n }, (_, k) => { const d = ((k + 0.5) / n - 0.5) * long; return [mx + Math.cos(rad) * d - r, my + Math.sin(rad) * d - r, mx + Math.cos(rad) * d + r, my + Math.sin(rad) * d + r]; });
    });
  }

  // How much ink a level box of type would lie on: a shore through the letters is worst.
  // A name that floats on open water touches none.
  function inkUnder(ground, [x0, y0, x1, y1]) {
    const h = y1 - y0, n = Math.max(2, Math.ceil((x1 - x0) / 7)), y = (y0 + y1) / 2, reach = h * 0.52;
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
      if (closestOnEdgeIndex(ground.shore, x, y, reach)) sum += 20;
      if (closestOnEdgeIndex(ground.inked, x, y, reach)) sum += 11;
      if (ground.marks && closestOnEdgeIndex(ground.marks, x, y, reach)) sum += 16;
    }
    return sum;
  }

  const NEAR = [[9, 4], [-9, 4], [8, -5], [-8, -5], [8, 12], [-8, 12], [0, -10], [0, 17], [14, 4], [-14, 4], [11, -11], [-11, -11], [11, 18], [-11, 18]];
  const FAR = [24, 34, 46].flatMap((r) => Array.from({ length: 12 }, (_, k) => { const a = ((k + 0.5) * Math.PI) / 6; return [Math.round(r * Math.cos(a)), Math.round(r * Math.sin(a)) + 4]; }));
  // The stop where a reader is has a ring round it, of r units of type. A name begins outside it.
  function outside(r, [ox, oy], size) {
    const up = size * 0.7, down = size * 0.24, away = Math.max(0, oy - up, -oy - down);
    if (!oy && !ox || away >= r) return [ox, oy];
    if (!ox) return [0, oy < 0 ? -r - down : r + up];
    return [Math.sign(ox) * Math.max(Math.abs(ox), Math.sqrt(r * r - away * away)), oy];
  }
  const discOf = (ring, items, scale) => { const at = ring && items.find((it) => it.name === ring.name), r = at && ring.r * scale; return at && { x: at.x, y: at.y, r, box: [at.x - r, at.y - r, at.x + r, at.y + r] }; };
  const apart = (a, b) => Math.hypot(Math.max(b[0] - a[2], a[0] - b[2], 0), Math.max(b[1] - a[3], a[1] - b[3], 0));
  // What the ring costs the name of another stop in the box lb. own is the box that it has without the ring, mine its
  // marker. A name that gives way stays in the frame of the view, and beside no marker but its own.
  function crowded(disc, frame, lb, own, mine, markers, scale) {
    const under = apart(lb, [disc.x, disc.y, disc.x, disc.y]) < disc.r, held = (b) => b[0] >= frame[0] && b[2] <= frame[0] + frame[2] && b[1] >= frame[1] && b[3] <= frame[1] + frame[3];
    const lost = lb !== own && frame && held(own) && !held(lb), wrong = lb !== own && markers.some((m) => m !== mine && apart(lb, m) < apart(lb, mine) + 2 * scale);
    return (under ? 160 + (overlapArea(lb, disc.box) * 3) / (scale * scale) : 0) + (lost ? 400 : 0) + (wrong ? 200 : 0);
  }

  /**
   * Chooses the side of its marker for every name at once. items carry x, y, offset, w, h,
   * size and mBox; the author's side is kept unless something is under it. With far, a name
   * that has no room beside its marker moves off and is tied to it by a dotted leader. No name
   * stays under ring, { name, r, frame }, the circle round the stop where a reader is, in the frame
   * [x, y, width, height] that the view shows.
   */
  function choose(items, { scale, fits, ground, titles, blocks, markers, density, ring, far = false, passes = 1 }) {
    const over = (a, list, base, weight, skip) => { let sum = 0; for (const b of list) if (b !== skip) { const o = overlapArea(a, b); if (o > 0) sum += base + (o * weight) / (scale * scale); } return sum; };
    const disc = discOf(ring, items, scale);
    for (const it of items) {
      const lift = it.tall ? -7 : 0, own = it.fixed ? [it.offset[0] / scale, it.offset[1] / scale] : it.offset;
      const spots = [own, ...NEAR.map(([x, y]) => [x + Math.sign(x) * it.grow, y < 0 ? y + lift : y]), ...(far ? FAR : [])];
      let first = null;
      it.spots = spots.map((spot, k) => {
        const [ox, oy] = disc && it.name === ring.name ? outside(ring.r, spot, it.size) : spot;
        const anchor = ox < 0 ? "end" : ox > 0 ? "start" : "middle", w = it.w * scale, x0 = it.x + ox * scale - (anchor === "end" ? w : anchor === "middle" ? w / 2 : 0), y0 = it.y + (oy - it.size * 0.7) * scale;
        const lb = [x0, y0, x0 + w, y0 + it.h * scale], away = Math.hypot(ox, oy);
        // Once a sheet is built its choice stands, unless the view has changed what is near.
        let cost = k ? (far ? 10 : 34) + k * (k > NEAR.length ? 0.4 : 1.6) + (away > 20 ? 34 + away * 0.8 : 0) : 0;
        for (const b of blocks) if (overlapArea(lb, b) && !(it.x > b[0] && it.x < b[2] && it.y > b[1] && it.y < b[3])) cost += 400;
        if (!fits(lb)) cost += 4000;
        cost += inkUnder(ground, lb) + over(lb, titles, 70, 1.4) + over(lb, markers, 90, 3, it.mBox) + density(lb) * 0.5;
        first ||= lb;
        if (disc && it.name !== ring.name) cost += crowded(disc, ring.frame, lb, first, it.mBox, markers, scale);
        // A name that stands nearer to another town reads as that town's.
        if (it.mBox) { const mine = apart(lb, it.mBox); for (const m of markers) if (m !== it.mBox && apart(lb, m) < mine + 2 * scale) cost += 60; }
        return { ox, oy, anchor, lb, cost };
      });
    }
    for (let pass = 0; pass < passes; pass++) {
      let moved = false;
      for (const it of items) {
        let best = null, low = Infinity;
        for (const s of it.spots) {
          if (s.cost >= low) continue;
          let cost = s.cost;
          for (const other of items) if (other !== it && other.pick) { const o = overlapArea(s.lb, other.pick.lb); if (o > 0) cost += 220 + (o * 4) / (scale * scale); }
          if (cost < low) { low = cost; best = s; }
        }
        if (best !== it.pick) { it.pick = best; moved = true; }
        it.cost = low;
      }
      if (!moved) break;
    }
  }

  // A row of points from the marker to a name that stands away from it. Set in type, so that
  // both painters draw it, and it shrinks and grows with the name.
  function leader(c, it, scale) {
    const { ox, lb } = it.pick, to = [Math.max(lb[0], Math.min(lb[2], it.x)), Math.max(lb[1] + 1, Math.min(lb[3] - 1, it.y))];
    if (ox > 0) to[0] = Math.max(to[0], lb[0]);
    const l = Math.hypot(to[0] - it.x, to[1] - it.y), a = 7 * scale, b = l - 2 * scale, size = FLOOR * scale, dot = letterWidth(".", size, false), n = Math.floor((b - a) / (dot * 1.35));
    if (n < 2) return null;
    const mid = (a + b) / 2 / l, x = it.x + (to[0] - it.x) * mid, y = it.y + (to[1] - it.y) * mid;
    let angle = (Math.atan2(to[1] - it.y, to[0] - it.x) * 180) / Math.PI;
    if (angle > 90) angle -= 180;
    else if (angle < -90) angle += 180;
    const st = { isItalic: false, upper: false, fill: c.pen, fontSize: size, tracking: dot * 0.35, haloColor: c.paper, haloOpacity: 0.7, haloWidth: 1.6 * scale };
    return { name: it.name, display: ".".repeat(n), x, y, angle, kind: "leader", st, aabb: [Math.min(it.x, to[0]), Math.min(it.y, to[1]), Math.max(it.x, to[0]), Math.max(it.y, to[1])] };
  }

  // Lettering is already on the impression. Its actual bounds still govern
  // picking, journey badges and review, even for a second name on a key plan.
  function engravedLayout(places, opts) {
    const press = typeof module !== "undefined" ? require("./engraving") : AtlasEngraving;
    const names = new Map(Object.entries(places.ids || {}).map(([name, id]) => [id, name]));
    const settlements = [], labels = [];
    for (const row of places.engraved) {
      if (!press.visible(row, opts.zoomRatio ?? 1) || opts.displayOpts?.labels === false) continue;
      if (opts.displayOpts?.settlements === false && row.role === "place") continue;
      const { x, y, size, text, anchor = "middle", rotate = 0 } = row;
      const width = typeWidth(text, size, row.italic, row.ls || 0);
      const a = rotate * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
      const dx = anchor === "start" ? width / 2 : anchor === "end" ? -width / 2 : 0;
      const cx = x + cos * dx + sin * size * 0.36, cy = y + sin * dx - cos * size * 0.36;
      const w = Math.abs(cos) * width / 2 + Math.abs(sin) * size * 0.56;
      const h = Math.abs(sin) * width / 2 + Math.abs(cos) * size * 0.56;
      const lb = [cx - w, cy - h, cx + w, cy + h];
      labels.push(lb);
      const name = names.get(row.place);
      // A second projection opens the same place. Routes retain the primary point.
      const point = row.target || places.settlements[name] || places.estimates[name] || places.details[name];
      if (point) settlements.push({ name, display: text, x: point[0], y: point[1], kind: "illustrated", suppressMarker: true, bodyR: 0,
        label: { lb, ox: x - point[0], oy: y - point[1], anchor, fontSize: size, fits: true } });
    }
    return { engraved: true, titles: [], settlements, details: [], roads: [], boxes: { titles: [], labels, markers: [] } };
  }

  // Compute exact label layout with OBB/AABB collision avoidance and progressive zoom detail reveal.
  // Shared by SVG labels, Canvas2D live renderer, and Journeys badge collision blocker.
  function layout(c, places, box = world, scale = 1, opts = {}) {
    if (places.engraved) return engravedLayout(places, opts);
    const [left, top, w, h] = box;
    const right = left + w, bottom = top + h;
    const pad = c.layers.frame && box === world ? 14 : 3;
    const fitsBox = (b) => b[0] >= left + pad && b[2] <= right - pad && b[1] >= top + pad && b[3] <= bottom - pad;
    const disp = opts.displayOpts || opts.display || null;
    const labelsEnabled = disp ? disp.labels !== false : true;
    const zoomRatio = opts.zoomRatio ?? 1;
    const survey = !!opts.survey;
    const showTitles = opts.showTitles ?? (labelsEnabled && (disp ? disp.titles !== false : true));
    const showSettlements = opts.showSettlements ?? (labelsEnabled && (disp ? disp.settlements !== false : true));
    const detailsOpt = opts.showDetails !== undefined ? opts.showDetails : labelsEnabled && (disp ? disp.zoomLandmarks !== false : false);
    const showDetails = detailsOpt === true && zoomRatio >= 1.25;
    const showRoadLabels = labelsEnabled && (disp ? disp.networks !== false && disp.zoomLandmarks !== false : true);

    const ground = opts.roads?._ground || null;
    const placedTitles = [];
    const titleGrid = createBoxGrid();
    const markerGrid = createBoxGrid();
    const labelGrid = createBoxGrid();

    if (c.layers.titles && showTitles) {
      const opens = (name) => (places.about?.[name] ? { opens: true } : {});
      const chosenSet = opts.chosen?.length ? new Set(opts.chosen) : null;
      for (const [name, [x, y, angle, size, kind]] of Object.entries(places.titles || {})) {
        const owners = chosenSet && places.titleOwners?.[name];
        if (owners && !owners.some((o) => chosenSet.has(o))) continue;
        if (ground || places.titles[name].length > 5) { // a map, or any title that is wrapped or follows a line
          const entries = setTitle(c, name, places.titles[name], scale);
          if (entries.some(({ aabb: b }) => b[0] < left || b[2] > right || b[1] < top || b[3] > bottom)) continue;
          placedTitles.push(...entries.map((t) => ({ ...t, ...opens(name) })));
          for (const b of bodyOf(entries)) titleGrid.add(b);
          continue;
        }
        const st = titleStyle(c, kind, size, scale);
        const display = st.upper ? name.toUpperCase() : name;
        const rad = (angle * Math.PI) / 180;
        const halfW = estimateTextWidth(display, st.fontSize, st.upper ? 0.47 : 0.44, st.tracking) * 0.5;
        const halfH = st.fontSize * 0.55;
        const cos = Math.abs(Math.cos(rad)), sin = Math.abs(Math.sin(rad));
        const rx = cos * halfW + sin * halfH;
        const ry = sin * halfW + cos * halfH;
        const aabb = [x - rx, y - ry, x + rx, y + ry];
        if (aabb[0] < left || aabb[2] > right || aabb[1] < top || aabb[3] > bottom) continue;
        placedTitles.push({ name, display, x, y, angle, kind, st, aabb, ...opens(name) });
        // Store tighter core box along the rotated title for collision checks (avoids rejecting neighbors near diagonal corners).
        const samples = Math.max(1, Math.min(5, Math.ceil((halfW * 2) / Math.max(14, st.fontSize * 2.2))));
        for (let k = 0; k < samples; k++) {
          const frac = samples === 1 ? 0 : (k / (samples - 1)) * 2 - 1;
          const sx = x + Math.cos(rad) * halfW * 0.72 * frac;
          const sy = y + Math.sin(rad) * halfW * 0.72 * frac;
          const segW = (halfW / samples) * 0.95 + st.fontSize * 0.35;
          const segH = st.fontSize * 0.52;
          titleGrid.add([sx - segW, sy - segH, sx + segW, sy + segH]);
        }
      }
    }

    const placedSettlements = [];
    // Elevation architectural engraving obstacle grid so room labels lift cleanly above buildings/objects.
    const elevObjects = c.elevation ? (opts.objects || opts.lines?._objects || null) : null;
    const objGrid = elevObjects && elevObjects.length ? createBoxGrid() : null;
    if (objGrid) {
      const eo = getElevObjs();
      const maxObjZ = Math.max(1.35, zoomRatio);
      for (let i = 0; i < elevObjects.length; i++) {
        const o = elevObjects[i];
        if ((o.minZoom ?? 1) > maxObjZ || !o.at) continue;
        const b = eo && typeof eo.objectBounds === "function" ? eo.objectBounds(o.kind) : [-26, -38, 26, 2];
        const s = o.scale ?? 1;
        const [ox, oy] = o.at;
        const x0 = ox + (o.flip ? -b[2] : b[0]) * s;
        const x1 = ox + (o.flip ? -b[0] : b[2]) * s;
        const y0 = oy + b[1] * s;
        const y1 = oy + b[3] * s;
        objGrid.add([x0 + 1, y0 + 1, x1 - 1, y1 - 1]);
      }
    }
    const bodies = c.star ? (opts.bodies || opts.lanes?._bodies || null) : null;

    // Lightweight terrain ink-density grid nudges labels off heavy mountain/tree clusters when open space is adjacent.
    let inkDensity = null;
    if (!c.modern && !c.star && !c.elevation && !survey && (opts.peaks?.length || opts.trees?.length)) {
      inkDensity = new Uint8Array(GRID_W * GRID_H);
      const stamp = (arr, weight) => {
        if (!arr) return;
        for (let i = 0; i < arr.length; i++) {
          if (arr[i][4] > 0) continue;
          const cx = Math.floor(arr[i][0] / GRID_CELL);
          const cy = Math.floor(arr[i][1] / GRID_CELL);
          if (cx >= 0 && cx < GRID_W && cy >= 0 && cy < GRID_H) {
            const idx = cy * GRID_W + cx;
            inkDensity[idx] = Math.min(255, inkDensity[idx] + weight);
          }
        }
      };
      stamp(opts.peaks, 3);
      stamp(opts.trees, 2);
    }
    const densityPenalty = (lb) => {
      if (!inkDensity) return 0;
      const x0 = Math.max(0, Math.min(GRID_W - 1, Math.floor(lb[0] / GRID_CELL)));
      const x1 = Math.max(0, Math.min(GRID_W - 1, Math.floor(lb[2] / GRID_CELL)));
      const y0 = Math.max(0, Math.min(GRID_H - 1, Math.floor(lb[1] / GRID_CELL)));
      const y1 = Math.max(0, Math.min(GRID_H - 1, Math.floor(lb[3] / GRID_CELL)));
      let sum = 0;
      for (let cy = y0; cy <= y1; cy++) {
        const row = cy * GRID_W;
        for (let cx = x0; cx <= x1; cx++) sum += inkDensity[row + cx];
      }
      return Math.min(48, sum * 1.4);
    };

    if (showSettlements && !c.genealogy && !c.timeline && !c.diagram) {
      const entries = Object.entries(places.settlements || {});
      const diagramStops = opts.diagramStops || null;
      // Reserve all visible markers first so labels avoid stamping over neighboring town dots.
      const visibleEntries = [];
      for (const [name, tuple] of entries) {
        if (diagramStops && diagramStops.has(name)) continue;
        const [x, y, dx, dy, fort, minZoom, kind] = tuple;
        if (minZoom && minZoom > 1 && zoomRatio < minZoom) continue;
        if (x - 8 * scale < left || x + 8 * scale > right || y - 13 * scale < top || y + 13 * scale > bottom) continue;
        const hostBody = bodies
          ? bodies.find((b) => b.at && Math.hypot(b.at[0] - x, b.at[1] - y) <= Math.max(4, (b.r || 0) + 2))
          : null;
        const tallIcon = !c.modern && !c.star && !c.elevation && !survey && (fort || kind === "capital" || kind === "fortress" || kind === "temple" || kind === "camp" || kind === "ruin");
        const r = hostBody ? (hostBody.r + 2) * scale : (fort || kind === "capital" ? 6.8 : 4.4) * scale;
        const mBox = hostBody
          ? [hostBody.at[0] - r, hostBody.at[1] - r, hostBody.at[0] + r, hostBody.at[1] + r]
          : [x - r, y - (tallIcon ? 14.5 * scale : r), x + r, y + r];
        markerGrid.add(mBox);
        visibleEntries.push({
          name,
          x,
          y,
          dx,
          dy,
          fort: !!fort,
          kind: kind || "",
          tallIcon,
          mBox,
          suppressMarker: Boolean(hostBody) || (kind === "illustrated" && disp?.terrain !== false),
          bodyR: hostBody ? hostBody.r : 0,
        });
      }
      // Sort major strongholds & capitals ahead of minor settlements so capitals win clean placement.
      visibleEntries.sort((a, b) => ((b.kind === "capital" ? 2 : b.fort ? 1 : 0) - (a.kind === "capital" ? 2 : a.fort ? 1 : 0)));

      if (ground && c.layers.names) {
        for (const it of visibleEntries) {
          it.size = Math.max(FLOOR, (it.kind === "capital" ? 15.6 : it.fort ? 14.8 : 12.2) * c.font.placeScale);
          Object.assign(it, { w: typeWidth(it.name, it.size), h: it.size * 0.92, offset: [it.dx, it.dy], tall: it.tallIcon, grow: it.kind === "illustrated" ? 18 : it.fort || it.kind === "capital" ? 2 : 0, fixed: it.suppressMarker && scale < 1 });
        }
        choose(visibleEntries, { scale, fits: fitsBox, ground, titles: titleGrid.boxes, blocks: ground.blocks || [], markers: markerGrid.boxes, density: densityPenalty, ring: opts.ring, far: opts.far, passes: opts.passes ?? 2 });
      }
      const disc = discOf(opts.ring, visibleEntries, scale);
      for (const item of visibleEntries) {
        const { name, x, y, dx, dy, fort, kind, tallIcon, mBox, suppressMarker, bodyR } = item;
        if (item.pick) {
          const { ox, oy, anchor, lb } = item.pick, shown = item.cost < 3000;
          if (shown) labelGrid.add(lb);
          const tie = shown && Math.hypot(ox, oy) > 20 ? leader(c, item, scale) : null;
          if (tie) placedTitles.push(tie);
          placedSettlements.push({ name, x, y, fort, kind, cost: item.cost, ...(suppressMarker ? { suppressMarker: true, bodyR } : {}), label: shown ? { ox, oy, anchor, fontSize: item.size, lb, fits: true } : null });
          continue;
        }
        const fontSize = (kind === "capital" ? 15.6 : fort ? 14.8 : 12.2) * c.font.placeScale;
        const widthFactor = c.elevation
          ? fort || kind === "capital"
            ? 0.62
            : 0.56
          : fort || kind === "capital"
            ? 0.54
            : 0.5;
        const estW = estimateTextWidth(name, fontSize, widthFactor);
        const estH = fontSize * 0.95;

        let chosen = null;
        if (c.layers.names) {
          // A drawn house grows with the map. Keep its caption outside the
          // walls as the reader zooms in, even while the type stays small.
          const fixed = kind === "illustrated" && suppressMarker && scale < 1;
          const candidates = [fixed ? [dx / scale, dy / scale] : [dx, dy]];
          // Standard cardinal/diagonal fallback offsets (+ headroom lift options above architectural engravings on elevations).
          const fallbacks = c.elevation
            ? [
                [10, -8],
                [-10, -8],
                [0, -13],
                [12, 4],
                [-12, 4],
                [14, -16],
                [-14, -16],
                [0, -21],
                [22, -6],
                [-22, -6],
                [0, -27],
                [0, 14],
                [14, 13],
                [-14, 13],
              ]
            : [
                [9, 4],
                [-9, 4],
                [0, tallIcon ? -17 : -9],
                [0, 14],
                [9, -7],
                [-9, -7],
                [9, 12],
                [-9, 12],
              ];
          for (const f of fallbacks) {
            if (Math.hypot(f[0] - dx, f[1] - dy) > 3) candidates.push(f);
          }

          // Beside the ring a name is as wide as its letters, and no wider.
          const spare = disc && name !== opts.ring.name ? Math.max(0, estW - typeWidth(name, fontSize)) * scale : 0;
          let bestScore = Infinity, own = null;
          for (let ci = 0; ci < candidates.length; ci++) {
            let [ox, oy] = disc && name === opts.ring.name ? outside(opts.ring.r, candidates[ci], fontSize) : candidates[ci];
            let anchor = ox < 0 ? "end" : ox > 0 ? "start" : "middle";
            const calcBox = (cx, cy, anc) => {
              const x0 = x + cx * scale - (anc === "end" ? estW * scale : anc === "middle" ? (estW * scale) / 2 : 0);
              const y0 = y + (cy - fontSize * 0.78) * scale;
              return [x0, y0, x0 + estW * scale, y0 + estH * scale];
            };
            let lb = calcBox(ox, oy, anchor);
            // Clean edge shift (fixes dx=0 diagonal detachment bug!).
            if (lb[0] < left + pad) {
              if (ox === 0) ox += (left + pad - lb[0]) / scale;
              else {
                ox = Math.max(9, Math.abs(ox));
                anchor = "start";
              }
              lb = calcBox(ox, oy, anchor);
            } else if (lb[2] > right - pad) {
              if (ox === 0) ox -= (lb[2] - (right - pad)) / scale;
              else {
                ox = -Math.max(9, Math.abs(ox));
                anchor = "end";
              }
              lb = calcBox(ox, oy, anchor);
            }

            let score = ci === 0 ? 0 : 12 + ci * 2;
            if (!fitsBox(lb)) score += 2000;
            score += labelGrid.overlapScore(lb, 220, 4, null);
            score += markerGrid.overlapScore(lb, 160, 3, mBox);
            score += titleGrid.overlapScore(lb, 85, 1.6, null);
            if (disc && name !== opts.ring.name) {
              const side = anchor === "end" ? 1 : anchor === "middle" ? 0.5 : 0, type = [lb[0] + spare * side, lb[1], lb[2] - spare * (1 - side), lb[3]];
              own ||= type;
              score += crowded(disc, opts.ring.frame, type, own, mBox, markerGrid.boxes, scale);
            }
            if (objGrid) score += objGrid.overlapScore(lb, 90, 1.8, null);
            score += densityPenalty(lb);
            if (score < bestScore) {
              bestScore = score;
              chosen = { ox, oy, anchor, fontSize, lb, fits: fitsBox(lb) };
            }
            if (ci === 0 && score === 0) break;
          }
          if (chosen && chosen.fits) {
            labelGrid.add(
              c.elevation
                ? [chosen.lb[0] - 4, chosen.lb[1] - 1, chosen.lb[2] + 4, chosen.lb[3] + 1]
                : chosen.lb,
            );
          } else {
            chosen = null;
          }
        }

        placedSettlements.push({
          name,
          x,
          y,
          fort,
          kind,
          ...(suppressMarker ? { suppressMarker: true, bodyR } : {}),
          label: chosen,
        });
      }
    }

    // Progressive zoom-revealed local towns, villages, forts, ruins, ports, bridges, passes & deep-zoom estimates!
    const placedDetails = [];
    const placedRoads = [];
    // Route badges need the same exclusion boxes as the label solver.
    const detailGrid = showDetails ? createBoxGrid() : null;
    if (showDetails) {
      const detailCandidates = [];
      const seenDetail = new Set(Object.keys(places.settlements || {}));
      const kindRank = { town: 0, fort: 1, port: 2, station: 2, village: 3, bridge: 4, pass: 4, ruin: 5, landmark: 5, estimate: 6 };

      for (const [name, raw] of Object.entries(places.details || {})) {
        const entry = Array.isArray(raw)
          ? { at: [raw[0], raw[1]], minZoom: raw[2] ?? 1.8, kind: raw[3] || "town", offset: [raw[4] ?? 7, raw[5] ?? 3] }
          : raw;
        if (!entry?.at || zoomRatio < (entry.minZoom ?? 1.8)) continue;
        const [dx, dy] = entry.at;
        if (dx < left + pad || dx > right - pad || dy < top + pad || dy > bottom - pad) continue;
        seenDetail.add(name);
        detailCandidates.push({
          name,
          x: dx,
          y: dy,
          minZoom: entry.minZoom ?? 1.8,
          kind: entry.kind || "town",
          offset: entry.offset || [7, 3],
          rank: kindRank[entry.kind || "town"] ?? 5,
        });
      }

      // At deeper regional zoom (>= 2.15x, or an estimate's own minZoom), also surface non-regional estimate landmarks cleanly.
      if (places.estimates) {
        const parentAreas = new Set(Object.values(places.within || {}));
        const regionNames = new Set(Object.keys(places.regions || {}));
        const titleNames = new Set(Object.keys(places.titles || {}));
        for (const [name, coords] of Object.entries(places.estimates)) {
          if (seenDetail.has(name) || parentAreas.has(name) || regionNames.has(name) || titleNames.has(name)) continue;
          const [ex, ey, minZoom = 2.15] = coords;
          if (zoomRatio < minZoom) continue;
          if (ex < left + pad || ex > right - pad || ey < top + pad || ey > bottom - pad) continue;
          detailCandidates.push({
            name,
            x: ex,
            y: ey,
            minZoom,
            kind: "estimate",
            // An active stop draws a larger ring around the estimate.
            offset: [16, 3],
            rank: 6,
          });
        }
      }

      detailCandidates.sort((a, b) => a.minZoom - b.minZoom || a.rank - b.rank || (a.name < b.name ? -1 : 1));

      for (const d of detailCandidates) {
        // Avoid dropping a detail dot directly on top of an existing primary settlement marker
        const dRad = 3.6 * scale;
        const dmBox = [d.x - dRad, d.y - dRad, d.x + dRad, d.y + dRad];
        if (markerGrid.hasOverlap(dmBox)) continue;

        const alpha = Math.min(1, 0.22 + (zoomRatio - d.minZoom) / 0.55);
        const majorDetail = d.kind === "town" || d.kind === "fort" || d.kind === "port" || d.kind === "station";
        const fontSize = (majorDetail ? 10.2 : 9.0) * c.font.placeScale;
        const italic = d.kind === "ruin" || d.kind === "landmark" || d.kind === "pass" || d.kind === "estimate";
        const estW = estimateTextWidth(d.name, fontSize, italic ? 0.46 : 0.49);
        const estH = fontSize * 0.92;

        let chosen = null;
        if (c.layers.names) {
          const cands = d.kind === "estimate"
            ? [d.offset, [-16, 3], [0, -16], [0, 22], [16, -6], [-16, -6]]
            : [d.offset, [7, 3], [-7, 3], [0, -7], [0, 11], [7, -6], [-7, -6]];
          let bestScore = Infinity;
          for (let ci = 0; ci < cands.length; ci++) {
            const [ox, oy] = cands[ci];
            const anchor = ox < 0 ? "end" : ox > 0 ? "start" : "middle";
            const x0 = d.x + ox * scale - (anchor === "end" ? estW * scale : anchor === "middle" ? (estW * scale) / 2 : 0);
            const y0 = d.y + (oy - fontSize * 0.78) * scale;
            const lb = [x0, y0, x0 + estW * scale, y0 + estH * scale];
            if (!fitsBox(lb)) continue;
            let score = ci === 0 ? 0 : 8 + ci * 2;
            score += labelGrid.overlapScore(lb, 260, 5, null);
            score += detailGrid.overlapScore(lb, 220, 5, null);
            score += markerGrid.overlapScore(lb, 200, 4, null);
            score += titleGrid.overlapScore(lb, 90, 2, null);
            if (score < bestScore) {
              bestScore = score;
              chosen = { ox, oy, anchor, fontSize, italic, lb, score };
            }
            if (score === 0) break;
          }
          // Only stamp detail label if it avoids colliding with primary settlements and fellow detail labels!
          if (chosen && chosen.score < 110) {
            detailGrid.add(chosen.lb);
          } else {
            chosen = null;
          }
        }
        // Only surface an estimate when its label has room; always show explicit authored details (dot + label if clean)
        if (d.kind === "estimate" && !chosen) continue;
        if (c.layers.markers) markerGrid.add(dmBox);
        placedDetails.push({
          name: d.name,
          x: d.x,
          y: d.y,
          kind: d.kind,
          minZoom: d.minZoom,
          alpha,
          label: chosen,
        });
      }

      // Road, hyperlane & architectural line inline italic labels revealed on zoom
      if (showRoadLabels) {
        const pathList = [
          ...(opts.roads || []).map((r) => ({ ...r, isLane: false })),
          ...(opts.lanes || []).map((l) => ({ ...l, isLane: true })),
          ...(opts.lines || []).filter((l) => l.name).map((l) => ({ ...l, isLane: true })),
        ];
        for (const r of pathList) {
          const threshold = (r.minZoom ?? 1.8) + 0.35;
          if (!r.name || !r.midPt || zoomRatio < threshold) continue;
          const [rx, ry] = r.midPt;
          if (rx < left + pad || rx > right - pad || ry < top + pad || ry > bottom - pad) continue;
          const fontSize = (r.kind === "highway" || r.kind === "hyperlane" ? 9.4 : 8.4) * c.font.placeScale;
          const rad = ((r.angle || 0) * Math.PI) / 180;
          const halfW = estimateTextWidth(r.name, fontSize, 0.48, 0.5) * 0.5 * scale;
          const halfH = fontSize * 0.55 * scale;
          const bx = Math.abs(Math.cos(rad)) * halfW + Math.abs(Math.sin(rad)) * halfH;
          const by = Math.abs(Math.sin(rad)) * halfW + Math.abs(Math.cos(rad)) * halfH;
          // The road name sits above the path, including when rotated.
          const rise = (2.6 + fontSize * 0.3) * scale;
          const cx = rx + Math.sin(rad) * rise, cy = ry - Math.cos(rad) * rise;
          const lb = [cx - bx, cy - by, cx + bx, cy + by];
          if (!fitsBox(lb)) continue;
          if (labelGrid.hasOverlap(lb) || detailGrid.hasOverlap(lb)) continue;
          detailGrid.add(lb);
          placedRoads.push({
            name: r.name,
            x: rx,
            y: ry,
            angle: r.angle || 0,
            kind: r.kind,
            isLane: r.isLane,
            fontSize,
            alpha: Math.min(0.88, 0.25 + (zoomRatio - threshold) / 0.6),
          });
        }
      }
    }

    // On a standard 3 cutaway each word takes its tone from the ground under it.
    const toneOf = opts.lines?._letter;
    if (toneOf) {
      let line = null; // the tone of a title along a curve or of a wrapped caption, which all its letters and lines share
      placedTitles.forEach((t, i) => {
        if (t.set) {
          let end = i + 1;
          while (placedTitles[end]?.letter) end++;
          line = toneOf(c, placedTitles.slice(i, end).map((l) => [l.x, l.y - t.st.fontSize * 0.3]));
        }
        const lines = t.set || t.letter ? [] : placedTitles.filter((l) => l.name === t.name), wide = (l) => typeWidth(l.display, t.st.fontSize, t.st.isItalic, t.st.tracking);
        if (lines[1] && lines[0] === t) line = toneOf(c, lines.flatMap((l) => pointsUnder(l.x - wide(l) / 2, l.x, l.y, wide(l), t.st.fontSize * 1.3, t.angle)));
        const { fill, halo, haloWidth, haloOpacity } = t.set || t.letter || lines[1] ? line
          : toneUnder(c, toneOf, t.x, t.y, t.display, (t.st.fontSize * 1.3) / scale, scale, "middle", wide(t), t.angle);
        t.st = { ...t.st, fill, haloColor: halo, ...(t.st.haloOpacity ? { haloWidth: haloWidth * scale, haloOpacity } : {}) };
      });
      for (const s of placedSettlements) if (s.label) s.tone = toneUnder(c, toneOf, s.x + s.label.ox * scale, s.y + s.label.oy * scale, s.name, s.label.fontSize, scale, s.label.anchor);
    }
    return {
      titles: placedTitles,
      settlements: placedSettlements,
      details: placedDetails,
      roads: placedRoads,
      boxes: {
        titles: titleGrid.boxes,
        labels: detailGrid?.boxes.length ? labelGrid.boxes.concat(detailGrid.boxes) : labelGrid.boxes,
        markers: markerGrid.boxes,
      },
    };
  }

  // Words that slant are measured on their slant.
  function toneUnder(c, toneOf, x, y, words, size, scale, anchor, wide, angle = 0) {
    const w = wide ?? words.length * size * 0.5 * scale, x0 = anchor === "end" ? x - w : anchor === "middle" ? x - w / 2 : x;
    if (!angle) return toneOf(c, [x0, y - size * 0.8 * scale, x0 + w, y + size * 0.2 * scale]);
    return toneOf(c, pointsUnder(x0, x, y, w, size * scale, angle));
  }
  // Points under a line of words that begins at x0 and turns about x, y.
  function pointsUnder(x0, x, y, w, size, angle = 0) {
    const rad = (angle * Math.PI) / 180, cos = Math.cos(rad), sin = Math.sin(rad);
    return Array.from({ length: 21 }, (_, n) => {
      const dx = x0 + (w * (Math.floor(n / 3) + 0.5)) / 7 - x, dy = ((n % 3) - 1.9) * 0.33 * size;
      return [x + cos * dx - sin * dy, y + sin * dx + cos * dy];
    });
  }

  function lettering(c, places, box = world, scale = 1, opts = {}) {
    if (places.engraved) return "";
    const disp = opts.displayOpts || opts.display || null;
    if (disp && disp.labels === false) return "";
    const inferredZoom = box === world ? 1 : Math.max(1, world[2] / Math.max(1, box[2]));
    const survey = !!opts.survey;
    const placed =
      opts.labelLayout ||
      layout(c, places, box, scale, {
        zoomRatio: opts.zoomRatio ?? inferredZoom,
        showDetails: opts.showDetails ?? (disp ? disp.zoomLandmarks !== false && inferredZoom >= 1.7 : inferredZoom >= 1.7),
        displayOpts: disp,
        roads: opts.roads,
        lanes: opts.lanes,
        lines: opts.lines,
        peaks: opts.peaks,
        trees: opts.trees,
        diagramStops: opts.diagramStops,
        survey,
      });
    let content = "";
    // Road, street, hyperlane & architectural-line inline italic labels (matches Canvas2D atlas/canvas.js:3568-3587)
    if (placed.roads?.length) {
      const roadHalo = `paint-order="stroke" stroke="${c.paper}" stroke-width="2.8" stroke-opacity="${c.ink ? 0.96 : 0.82}"`;
      for (const r of placed.roads) {
        const fill = r.isLane ? c.trim : c.ink ? c.pen : c.bark || c.trim;
        const rot = r.angle ? ` rotate(${round(r.angle)})` : "";
        const sc = scale !== 1 ? ` scale(${round(scale)})` : "";
        content += group(
          `opacity="${round(r.alpha)}" transform="translate(${round(r.x)} ${round(r.y)})${rot}${sc}"`,
          text(r.name, 0, -2.6, r.fontSize, `fill="${fill}" font-style="italic" letter-spacing=".5" ${roadHalo}`),
        );
      }
    }
    for (const t of placed.titles) {
      const { st } = t;
      if (t.letter) continue;
      if (t.set) {
        // Titles are few and their names differ, so a name makes an id that no other mark on the page has.
        const id = "along-" + t.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        content += path(t.set.d, `id="${id}" fill="none"`) +
          `<text font-size="${round(st.fontSize)}" text-anchor="middle" fill="${st.fill}" paint-order="stroke" stroke="${st.haloColor}" stroke-width="${round(st.haloWidth)}" stroke-opacity="${st.haloOpacity}" letter-spacing="${round(st.tracking)}" font-style="${st.isItalic ? "italic" : "normal"}"><textPath href="#${id}" startOffset="50%">${base.esc(t.set.display)}</textPath></text>`;
        continue;
      }
      const halo = `paint-order="stroke" stroke="${st.haloColor}" stroke-width="${round(st.haloWidth)}" stroke-opacity="${st.haloOpacity}"`;
      const attrs =
        `transform="rotate(${t.angle} ${round(t.x)} ${round(t.y)})" fill="${st.fill}" ${halo} ` +
        `letter-spacing="${round(st.tracking)}" font-style="${st.isItalic ? "italic" : "normal"}"`;
      content += text(t.display, t.start ?? t.x, t.y, st.fontSize, attrs + (t.start === undefined ? "" : ' text-anchor="start"'));
    }
    if (!c.layers.markers && !c.layers.names) return content;
    const haloW = c.elevation ? "3.6" : c.ink ? "3.8" : "3.3";
    const haloOp = c.elevation ? (c.dark ? 0.9 : 0.92) : c.ink ? 0.98 : 0.91;
    const halo = `paint-order="stroke" stroke="${c.paper}" stroke-width="${haloW}" stroke-opacity="${haloOp}"`;
    for (const d of placed.details) {
      let mark = c.layers.markers ? detailMarker(c, d.x, d.y, d.kind) : "";
      if (d.label) {
        const fs = d.label.italic ? ' font-style="italic"' : "";
        const fill = d.kind === "ruin" || d.kind === "pass" ? c.trim : c.pen;
        mark += text(
          d.name,
          d.x + d.label.ox,
          d.y + d.label.oy,
          d.label.fontSize,
          `text-anchor="${d.label.anchor}" fill="${fill}"${fs} ${halo}`,
        );
      }
      if (mark) {
        content += group(
          `opacity="${round(d.alpha)}" transform="translate(${round(d.x)} ${round(d.y)}) scale(${round(scale)}) translate(${round(-d.x)} ${round(-d.y)})"`,
          mark,
        );
      }
    }
    for (const s of placed.settlements) {
      let mark = c.layers.markers && !s.suppressMarker ? marker(c, s.x, s.y, s.fort, survey, s.kind) : "";
      if (s.label) {
        mark += text(
          s.name,
          s.x + s.label.ox,
          s.y + s.label.oy,
          s.label.fontSize,
          `text-anchor="${s.label.anchor}" ${s.tone ? `fill="${s.tone.fill}" paint-order="stroke" stroke="${s.tone.halo}" stroke-width="${s.tone.haloWidth}" stroke-opacity="${s.tone.haloOpacity}"` : halo}`,
        );
      }
      if (mark) {
        content += group(`transform="translate(${round(s.x)} ${round(s.y)}) scale(${round(scale)}) translate(${round(-s.x)} ${round(-s.y)})"`, mark);
      }
    }
    return content;
  }

  lettering.layout = layout;
  lettering.marker = marker;
  lettering.detailMarker = detailMarker;
  lettering.estimateTextWidth = estimateTextWidth;
  // For the kit, which finds room for titles and captions while it builds a sheet.
  lettering.setTitle = setTitle;
  // For the timeline, whose words on a painting are set as these titles are.
  lettering.titleStyle = titleStyle;
  lettering.toneUnder = toneUnder;
  lettering.typeWidth = typeWidth;
  lettering.bodyOf = bodyOf;
  lettering.wrapped = wrapped;
  lettering.inkUnder = inkUnder;
  return lettering;
})(typeof module !== "undefined" ? require("./base") : AtlasBase);
if (typeof module !== "undefined") module.exports = AtlasLabels;
