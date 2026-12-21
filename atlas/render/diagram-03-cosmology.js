// Mythograph v3 Archetype 03: Concentric Cosmology Astrolabe & Structural Role/System Matrix.
// 100% data-driven from geography.spec with full Folio / Obsidian / Ink 3-theme parity.
(() => {
  const sceneMod = typeof module !== "undefined" ? require("./diagram-00-scene").AtlasScene : AtlasScene;
  const registry = typeof module !== "undefined" ? require("./diagram-00-scene").AtlasDiagramRegistry : AtlasDiagramRegistry;

  const {
    num,
    r1,
    r2,
    deg2rad,
    polar,
    wedgePath,
    arcPath,
    colorMix,
    luminance,
    theme,
    estWidth,
    truncate,
    wrapText,
    fitText,
    drawPlateChrome,
    random,
  } = sceneMod;

  function normDeg(a) {
    return ((num(a, 0) % 360) + 360) % 360;
  }

  function isLowerHemisphere(midDeg) {
    const m = normDeg(midDeg);
    return m > 12 && m < 168;
  }

  // Jagged displaced tectonic shard polygon for shattered planar sectors
  function shatteredShardPath(cx, cy, rIn, rOut, a0, a1, seedShift, jaggedLeft, jaggedRight) {
    const pts = [];
    const outSteps = 8;
    const radSteps = 6;
    for (let i = 0; i <= outSteps; i++) {
      const t = i / outSteps;
      const a = a0 + (a1 - a0) * t;
      const wobble = Math.sin((t * 3 + seedShift) * Math.PI) * 1.35;
      pts.push(polar(cx, cy, rOut + wobble, a));
    }
    for (let i = 1; i < radSteps; i++) {
      const t = i / radSteps;
      const r = rOut - (rOut - rIn) * t;
      const jag = jaggedRight ? (i % 2 === 0 ? 1.7 : -1.8) : 0;
      pts.push(polar(cx, cy, r, a1 + jag));
    }
    for (let i = outSteps; i >= 0; i--) {
      const t = i / outSteps;
      const a = a0 + (a1 - a0) * t;
      const wobble = Math.cos((t * 3 + seedShift) * Math.PI) * 1.15;
      pts.push(polar(cx, cy, rIn + wobble, a));
    }
    for (let i = radSteps - 1; i >= 1; i--) {
      const t = i / radSteps;
      const r = rOut - (rOut - rIn) * t;
      const jag = jaggedLeft ? (i % 2 === 0 ? -1.7 : 1.8) : 0;
      pts.push(polar(cx, cy, r, a0 + jag));
    }
    return "M" + pts.map(([x, y]) => `${x} ${y}`).join(" L") + " Z";
  }

  // Compute exact termination point on rectangular node rim so conduits never pierce node text
  function anchorOnBox(box, fromX, fromY, pad = 1.5) {
    const dx = fromX - box.cx;
    const dy = fromY - box.cy;
    const hw = box.bw * 0.5 + pad;
    const hh = box.bh * 0.5 + pad;
    const sx = Math.abs(dx) > 1e-4 ? hw / Math.abs(dx) : 1e9;
    const sy = Math.abs(dy) > 1e-4 ? hh / Math.abs(dy) : 1e9;
    const s = Math.min(sx, sy, 1);
    return [r2(box.cx + dx * s), r2(box.cy + dy * s)];
  }

  // Pure inline vector glyphs (zero fragile Unicode symbols)
  function drawGlyph(scene, kind, x, y, rad, stroke, fill, layer = "ornaments") {
    const k = String(kind || "orb").toLowerCase();
    const s = num(rad, 7);
    const st = { fill: "none", stroke, sw: 1.15, cap: "round", join: "round", layer };
    const softFill = fill || stroke;

    if (k === "compass") {
      const d = `M${r2(x)} ${r2(y - s)} L${r2(x + s * 0.28)} ${r2(y - s * 0.28)} L${r2(x + s)} ${r2(y)} L${r2(x + s * 0.28)} ${r2(y + s * 0.28)} L${r2(x)} ${r2(y + s)} L${r2(x - s * 0.28)} ${r2(y + s * 0.28)} L${r2(x - s)} ${r2(y)} L${r2(x - s * 0.28)} ${r2(y - s * 0.28)} Z`;
      scene.path(d, { fill: softFill, fillOp: 0.24, stroke, sw: 1.05, join: "round", layer });
      scene.circle(x, y, s * 0.22, { fill: stroke, layer });
      return;
    }
    if (k === "coin") {
      scene.circle(x - s * 0.44, y, s * 0.62, st);
      scene.circle(x + s * 0.44, y, s * 0.62, st);
      scene.line(x, y - s * 0.82, x, y + s * 0.82, { stroke, sw: 0.9, layer });
      return;
    }
    if (k === "obelisk") {
      const d = `M${r2(x)} ${r2(y - s)} L${r2(x + s * 0.4)} ${r2(y - s * 0.52)} L${r2(x + s * 0.54)} ${r2(y + s * 0.88)} L${r2(x - s * 0.54)} ${r2(y + s * 0.88)} L${r2(x - s * 0.4)} ${r2(y - s * 0.52)} Z`;
      scene.path(d, { fill: softFill, fillOp: 0.18, stroke, sw: 1.1, join: "round", layer });
      scene.line(x - s * 0.78, y + s * 0.88, x + s * 0.78, y + s * 0.88, st);
      return;
    }
    if (k === "crown") {
      const d = `M${r2(x - s * 0.88)} ${r2(y + s * 0.62)} L${r2(x - s * 0.75)} ${r2(y - s * 0.5)} L${r2(x - s * 0.32)} ${r2(y + s * 0.12)} L${r2(x)} ${r2(y - s * 0.76)} L${r2(x + s * 0.32)} ${r2(y + s * 0.12)} L${r2(x + s * 0.75)} ${r2(y - s * 0.5)} L${r2(x + s * 0.88)} ${r2(y + s * 0.62)} Z`;
      scene.path(d, { fill: softFill, fillOp: 0.2, stroke, sw: 1.1, join: "round", layer });
      scene.line(x - s * 0.88, y + s * 0.88, x + s * 0.88, y + s * 0.88, st);
      return;
    }
    if (k === "orb") {
      scene.circle(x, y + s * 0.12, s * 0.68, { fill: softFill, fillOp: 0.16, stroke, sw: 1.1, layer });
      scene.ellipse(x, y + s * 0.12, s * 0.68, s * 0.28, st);
      scene.path(`M${r2(x)} ${r2(y - s * 0.56)} V${r2(y - s * 1.05)} M${r2(x - s * 0.28)} ${r2(y - s * 0.84)} H${r2(x + s * 0.28)}`, st);
      return;
    }
    if (k === "sceptre") {
      scene.line(x - s * 0.74, y + s * 0.74, x + s * 0.54, y - s * 0.54, { stroke, sw: 1.35, cap: "round", layer });
      const d = `M${r2(x + s * 0.54)} ${r2(y - s * 0.54)} L${r2(x + s * 0.8)} ${r2(y - s * 0.94)} L${r2(x + s * 0.98)} ${r2(y - s * 0.48)} L${r2(x + s * 0.54)} ${r2(y - s * 0.3)} Z`;
      scene.path(d, { fill: stroke, stroke, sw: 0.8, join: "round", layer });
      scene.circle(x - s * 0.74, y + s * 0.74, s * 0.18, { fill: stroke, layer });
      return;
    }
    if (k === "throne") {
      const d = `M${r2(x - s * 0.68)} ${r2(y + s * 0.86)} V${r2(y - s * 0.68)} H${r2(x + s * 0.68)} V${r2(y + s * 0.86)} M${r2(x - s * 0.92)} ${r2(y + s * 0.18)} H${r2(x + s * 0.92)} M${r2(x - s * 0.92)} ${r2(y + s * 0.18)} V${r2(y + s * 0.86)} M${r2(x + s * 0.92)} ${r2(y + s * 0.18)} V${r2(y + s * 0.86)} M${r2(x - s * 0.68)} ${r2(y - s * 0.18)} H${r2(x + s * 0.68)}`;
      scene.path(d, st);
      return;
    }
    if (k === "eye") {
      const d = `M${r2(x - s * 0.98)} ${r2(y)} Q${r2(x)} ${r2(y - s * 0.82)} ${r2(x + s * 0.98)} ${r2(y)} Q${r2(x)} ${r2(y + s * 0.82)} ${r2(x - s * 0.98)} ${r2(y)} Z`;
      scene.path(d, { fill: softFill, fillOp: 0.16, stroke, sw: 1.15, join: "round", layer });
      scene.circle(x, y, s * 0.36, { fill: "none", stroke, sw: 1.05, layer });
      scene.circle(x, y, s * 0.15, { fill: stroke, layer });
      return;
    }
    if (k === "ark") {
      // Twin-horned golden vessel silhouette
      const d = `M${r2(x - s * 0.78)} ${r2(y - s * 0.78)} Q${r2(x - s * 0.25)} ${r2(y - s * 0.22)} ${r2(x - s * 0.45)} ${r2(y + s * 0.78)} L${r2(x)} ${r2(y + s * 0.52)} L${r2(x + s * 0.45)} ${r2(y + s * 0.78)} Q${r2(x + s * 0.25)} ${r2(y - s * 0.22)} ${r2(x + s * 0.78)} ${r2(y - s * 0.78)} Q${r2(x)} ${r2(y - s * 0.32)} ${r2(x - s * 0.78)} ${r2(y - s * 0.78)} Z`;
      scene.path(d, { fill: softFill, fillOp: 0.22, stroke, sw: 1.1, join: "round", layer });
      scene.circle(x, y + s * 0.08, s * 0.2, { fill: stroke, layer });
      return;
    }
    if (k === "void") {
      // Inverse fire / eclipsed sun ring
      scene.circle(x, y, s * 0.82, { fill: "none", stroke, sw: 1.15, dash: [2.6, 1.8], layer });
      scene.circle(x, y, s * 0.48, { fill: softFill, fillOp: 0.28, stroke, sw: 1.1, layer });
      for (let i = 0; i < 4; i++) {
        const a = i * 90 + 45;
        const p0 = polar(x, y, s * 0.52, a);
        const p1 = polar(x, y, s * 0.96, a);
        scene.line(p0[0], p0[1], p1[0], p1[1], { stroke, sw: 0.85, layer });
      }
      return;
    }
    if (k === "spear") {
      scene.line(x - s * 0.78, y + s * 0.78, x + s * 0.72, y - s * 0.72, { stroke, sw: 1.25, cap: "round", layer });
      const head = `M${r2(x + s * 0.92)} ${r2(y - s * 0.92)} L${r2(x + s * 0.36)} ${r2(y - s * 0.76)} L${r2(x + s * 0.76)} ${r2(y - s * 0.36)} Z`;
      scene.path(head, { fill: stroke, stroke, sw: 0.7, join: "round", layer });
      scene.line(x + s * 0.05, y - s * 0.38, x + s * 0.38, y - s * 0.05, { stroke, sw: 1.0, layer });
      return;
    }
    if (k === "tusk") {
      const d = `M${r2(x - s * 0.78)} ${r2(y + s * 0.65)} Q${r2(x + s * 0.28)} ${r2(y + s * 0.58)} ${r2(x + s * 0.82)} ${r2(y - s * 0.76)} Q${r2(x + s * 0.05)} ${r2(y + s * 0.08)} ${r2(x - s * 0.62)} ${r2(y + s * 0.2)} Z`;
      scene.path(d, { fill: softFill, fillOp: 0.22, stroke, sw: 1.1, join: "round", layer });
      return;
    }
    if (k === "twins") {
      scene.circle(x - s * 0.34, y, s * 0.58, { fill: softFill, fillOp: 0.14, stroke, sw: 1.1, layer });
      scene.circle(x + s * 0.34, y, s * 0.58, { fill: "none", stroke, sw: 1.1, dash: [2.2, 1.5], layer });
      scene.circle(x - s * 0.34, y, s * 0.14, { fill: stroke, layer });
      return;
    }
    if (k === "salt") {
      // Geometric Chorae inscribed sphere
      scene.circle(x, y, s * 0.76, { fill: softFill, fillOp: 0.18, stroke, sw: 1.15, layer });
      const d = `M${r2(x)} ${r2(y - s * 0.72)} L${r2(x + s * 0.72)} ${r2(y)} L${r2(x)} ${r2(y + s * 0.72)} L${r2(x - s * 0.72)} ${r2(y)} Z`;
      scene.path(d, { fill: "none", stroke, sw: 0.85, layer });
      scene.circle(x, y, s * 0.18, { fill: stroke, layer });
      return;
    }
    if (k === "diamond" || k === "seal") {
      const d1 = `M${r2(x)} ${r2(y - s)} L${r2(x + s)} ${r2(y)} L${r2(x)} ${r2(y + s)} L${r2(x - s)} ${r2(y)} Z`;
      const d2 = `M${r2(x)} ${r2(y - s * 0.48)} L${r2(x + s * 0.48)} ${r2(y)} L${r2(x)} ${r2(y + s * 0.48)} L${r2(x - s * 0.48)} ${r2(y)} Z`;
      scene.path(d1, { fill: fill || "none", stroke, sw: 1.15, join: "round", layer });
      scene.path(d2, { fill: stroke, opacity: 0.9, layer });
      return;
    }
    if (k === "star") {
      const d = `M${r2(x)} ${r2(y - s)} L${r2(x + s * 0.32)} ${r2(y - s * 0.32)} L${r2(x + s)} ${r2(y)} L${r2(x + s * 0.32)} ${r2(y + s * 0.32)} L${r2(x)} ${r2(y + s)} L${r2(x - s * 0.32)} ${r2(y + s * 0.32)} L${r2(x - s)} ${r2(y)} L${r2(x - s * 0.32)} ${r2(y - s * 0.32)} Z`;
      scene.path(d, { fill: stroke, stroke: "none", layer });
      return;
    }
    if (k === "shard") {
      const d = `M${r2(x - s * 0.7)} ${r2(y - s * 0.55)} L${r2(x + s * 0.25)} ${r2(y - s * 0.85)} L${r2(x + s * 0.8)} ${r2(y + s * 0.2)} L${r2(x - s * 0.2)} ${r2(y + s * 0.85)} Z`;
      scene.path(d, { fill: softFill, fillOp: 0.2, stroke, sw: 1.05, dash: [2.5, 1.5], layer });
      return;
    }
    if (k === "arrowright") {
      const half = s * 0.65;
      scene.line(x - half, y, x + half - 1.5, y, { stroke, sw: 1.15, cap: "round", layer });
      scene.path(`M${r2(x + half - 4.2)} ${r2(y - 2.6)} L${r2(x + half)} ${r2(y)} L${r2(x + half - 4.2)} ${r2(y + 2.6)}`, {
        fill: "none",
        stroke,
        sw: 1.15,
        cap: "round",
        join: "round",
        layer,
      });
      return;
    }
    scene.circle(x, y, s * 0.55, st);
  }

  // Vertex-mounted circular engraved medallion for turnover / contested / anomaly matrix states
  function drawStateMedallion(scene, state, x, y, T, layer = "ornaments") {
    const rad = 5.8;
    if (state === "turnover") {
      const bg = T.ink ? "#ffffff" : T.dark ? colorMix(T.panel, "#1d152a", 0.5) : colorMix(T.panel, T.highlight, 0.16);
      const col = T.ink ? "#121212" : T.trim;
      scene.circle(x, y, rad, { fill: bg, stroke: col, sw: 1.1, layer });
      // Pure vector circular refresh arrow
      const arc = arcPath(x, y, 2.9, -40, 250, false);
      scene.path(arc, { fill: "none", stroke: col, sw: 1.05, cap: "round", layer });
      const tip = polar(x, y, 2.9, 250);
      scene.path(`M${r2(tip[0] - 2.1)} ${r2(tip[1] - 0.6)} L${r2(tip[0] + 0.9)} ${r2(tip[1] - 1.4)} L${r2(tip[0] + 0.5)} ${r2(tip[1] + 1.8)} Z`, {
        fill: col,
        layer,
      });
      return;
    }
    if (state === "contested") {
      const bg = T.ink ? "#ffffff" : T.dark ? colorMix(T.panel, "#241e16", 0.5) : colorMix(T.panel, T.highlight, 0.14);
      const col = T.ink ? "#1e1e1e" : T.adapt("#e5a657", "stroke");
      scene.circle(x, y, rad, { fill: bg, stroke: col, sw: 1.05, layer });
      const d = `M${r2(x)} ${r2(y - 3.3)} L${r2(x + 3.3)} ${r2(y)} L${r2(x)} ${r2(y + 3.3)} L${r2(x - 3.3)} ${r2(y)} Z`;
      scene.path(d, { fill: "none", stroke: col, sw: 1.0, join: "round", layer });
      scene.circle(x, y, 1.15, { fill: col, layer });
      return;
    }
    if (state === "anomaly") {
      const bg = T.ink ? "#121212" : T.dark ? colorMix(T.panel, "#2b131b", 0.6) : colorMix(T.panel, T.accent, 0.16);
      const col = T.ink ? "#ffffff" : T.accent;
      const rim = T.ink ? "#121212" : T.accent;
      scene.circle(x, y, rad, { fill: bg, stroke: rim, sw: 1.1, layer });
      scene.circle(x, y, 2.6, { fill: "none", stroke: col, sw: 0.95, layer });
      scene.line(x - 3.1, y + 3.1, x + 3.1, y - 3.1, { stroke: col, sw: 1.1, cap: "round", layer });
    }
  }

  // Fit and draw circular-arc text safely within an angular span (with optional curved halo backing for shattered shards)
  function drawFittedArcText(scene, str, cx, cy, r, midDeg, spanDeg, baseSize, minSize, st = {}) {
    const s = String(str ?? "").trim();
    if (!s || r <= 6) return;
    const ls = num(st.ls, 0.5);
    const italic = !!st.italic;
    const availPx = Math.max(12, r * deg2rad(Math.max(8, spanDeg - 2.5)));
    let sz = baseSize;
    let curLs = ls;
    while (sz > minSize && estWidth(s, sz, { italic, ls: curLs }) > availPx) {
      if (curLs > 0.15) curLs = Math.max(0, curLs - 0.25);
      else sz = Math.max(minSize, sz - 0.35);
    }
    const text = estWidth(s, sz, { italic, ls: curLs }) > availPx ? truncate(s, availPx, sz, { italic, ls: curLs }) : s;
    const { arcBacking, ...textSt } = st;
    if (arcBacking) {
      const bw = estWidth(text, sz, { italic, ls: curLs });
      const halfDeg = Math.min(spanDeg * 0.49, ((bw * 0.5 + (arcBacking.padX ?? 5.5)) / r) * (180 / Math.PI));
      if (halfDeg > 0.5) {
        const backD = arcPath(cx, cy, r, midDeg - halfDeg, midDeg + halfDeg, false);
        const backSw = r1(sz + (arcBacking.padY ?? 4.2));
        if (arcBacking.border) {
          scene.path(backD, {
            fill: "none",
            stroke: arcBacking.border.color,
            sw: r1(backSw + (arcBacking.border.extra ?? 1.8)),
            cap: "round",
            opacity: arcBacking.border.opacity ?? 0.42,
            layer: textSt.layer || "labels",
          });
        }
        scene.path(backD, {
          fill: "none",
          stroke: arcBacking.color,
          sw: backSw,
          cap: "round",
          opacity: arcBacking.opacity ?? 0.94,
          layer: textSt.layer || "labels",
        });
      }
    }
    scene.arcText(text, cx, cy, r, midDeg, { ...textSt, size: r1(sz), ls: r2(curLs) });
  }

  function buildCosmology(scene, spec, c, geo, data, dv = null) {
    const T = theme(c);
    const meta = spec.meta || {};
    const hasMetaRows = Array.isArray(spec.metaRows) && spec.metaRows.length > 0;

    // Archival chrome (shared Mythograph v3 neatline, masthead, colophon)
    const area = drawPlateChrome(scene, c, {
      kicker: geo?.kicker || meta.plateCode || "MYTHOGRAPH COSMOLOGICAL ATLAS",
      title: meta.title || data?.name || "Cosmological Atlas",
      subtitle: geo?.subtitle || meta.subtitle || "",
      edition: hasMetaRows ? "" : geo?.edition || meta.edition || "",
      compactHeader: false,
      footerLeft:
        meta.footerLeft ||
        (data?.author ? `${data.title || data.name} · ${data.author}` : data?.name || ""),
      footerRight: meta.footerRight || (T.dark ? "OBSIDIAN EDITION" : T.ink ? "INK EDITION" : "FOLIO EDITION"),
    });

    // Optional top-right archival metadata cartouche inside masthead
    if (hasMetaRows) {
      const mx = 1006;
      const my = 24;
      const mw = 366;
      const mh = 62;
      const boxFill = T.ink ? "#ffffff" : T.dark ? colorMix(T.paper, "#060c13", 0.55) : colorMix(T.panel, "#ffffff", 0.35);
      scene.rect(mx, my, mw, mh, {
        rx: 2.5,
        fill: boxFill,
        fillOp: T.ink ? 1 : 0.88,
        stroke: T.trim,
        sw: 0.9,
        strokeOp: T.ink ? 0.85 : 0.62,
        layer: "ornaments",
      });
      scene.rect(mx + 3.5, my + 3.5, mw - 7, mh - 7, {
        rx: 1.5,
        fill: "none",
        stroke: T.trim,
        sw: 0.45,
        opacity: T.ink ? 0.4 : 0.36,
        layer: "ornaments",
      });
      const rows = spec.metaRows.slice(0, 3);
      const rowStep = (mh - 12) / Math.max(1, rows.length);
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const ry = my + 16 + i * rowStep;
        scene.text(String(row.label || "").toUpperCase() + ":", mx + 12, ry, {
          size: 8.6,
          ls: 0.9,
          fill: T.trim,
          anchor: "start",
          layer: "titles",
        });
        const valFit = fitText(String(row.value || ""), mw - 98, 9.2, 7.6, { italic: true });
        scene.text(valFit.text, mx + 86, ry, {
          size: valFit.size,
          italic: true,
          fill: T.pen,
          anchor: "start",
          layer: "titles",
        });
      }
    }

    // Determine balanced two-panel split ratio generically from matrix column count or explicit spec.split
    const matrix = spec.matrix || {};
    const mCols = Array.isArray(matrix.columns) ? matrix.columns : [];
    const defaultSplit = mCols.length >= 6 ? 0.445 : mCols.length === 5 ? 0.475 : mCols.length === 4 ? 0.505 : 0.54;
    const split = Math.max(0.42, Math.min(0.58, num(spec.split, defaultSplit)));

    const padX = area.leftX; // 28
    const totalW = area.width; // 1344
    const divGap = 16;
    const pw1 = Math.round((totalW - divGap) * split);
    const pw2 = totalW - divGap - pw1;
    const p1x = padX;
    const divX = p1x + pw1 + divGap * 0.5;
    const p2x = p1x + pw1 + divGap;

    // Vertical zoning inside area (y = 100..915)
    const headerTop = area.topY; // 100
    const mainTop = headerTop + 40; // 140
    const legendH = Array.isArray(spec.legend) && spec.legend.length ? 54 : 0;
    const legendY = area.bottomY - legendH - 2; // 859
    const hasBottomStrip = Boolean(spec.spine || matrix.footerStrip);
    const stripH = hasBottomStrip ? 98 : 0;
    const stripY = legendH ? legendY - stripH - 7 : area.bottomY - stripH - 2; // 754
    const mainBot = hasBottomStrip ? stripY - 7 : legendH ? legendY - 8 : area.bottomY - 4; // 747
    const mainH = mainBot - mainTop; // ~607

    // Astrolabe center and outer radius
    const cx = r2(p1x + pw1 * 0.5);
    const cy = r2(mainTop + mainH * 0.5);
    const R = r2(Math.min((pw1 - 18) * 0.475, (mainH - 18) * 0.47));

    // Theme-aware high-contrast colored ink helper (guarantees crisp legibility on Folio parchment)
    function accentInk(hex) {
      if (T.ink) return "#262626";
      const base = T.text(hex || T.trim);
      if (T.dark) {
        return luminance(base) < 0.56 ? colorMix(base, "#f8efe0", 0.35) : base;
      }
      // Folio light parchment: darken medium-bright pastels (cyan, lavender, mint, gold) for >= 5.5:1 contrast
      const lum = luminance(base);
      if (lum > 0.46) return colorMix(base, "#23160b", Math.min(0.55, (lum - 0.32) * 1.15));
      return base;
    }

    function accentStroke(hex) {
      if (T.ink) return "#1e1e1e";
      const base = T.stroke(hex || T.trim);
      if (!T.dark) {
        const lum = luminance(base);
        if (lum > 0.54) return colorMix(base, "#24170c", 0.38);
      }
      return base;
    }
    const hatchPat = scene.pattern("cosmo_hatch", {
      kind: "hatch",
      spacing: 6.5,
      angle: 45,
      color: T.ink ? "#222222" : T.dark ? T.trim : T.muted,
      op: T.ink ? 0.14 : T.dark ? 0.11 : 0.09,
      width: 0.7,
    });
    const dotPat = scene.pattern("cosmo_dots", {
      kind: "dots",
      spacing: 6,
      r: 0.75,
      color: T.ink ? "#222222" : T.trim,
      op: T.ink ? 0.18 : 0.14,
    });

    // Subtle astrolabe atmosphere & compass meridians
    if (!T.ink) {
      const haloGrad = scene.grad("cosmo_halo", {
        kind: "radial",
        cx,
        cy,
        r: R * 1.16,
        stops: T.dark
          ? [
              { off: 0, color: colorMix(T.paper, spec.core?.color || T.accent, 0.24), op: 0.55 },
              { off: 0.5, color: colorMix(T.paper, T.accent2, 0.14), op: 0.28 },
              { off: 1, color: T.paper, op: 0 },
            ]
          : [
              { off: 0, color: colorMix(T.panel, "#ffffff", 0.55), op: 0.65 },
              { off: 0.6, color: colorMix(T.paper, T.highlight, 0.08), op: 0.22 },
              { off: 1, color: T.paper, op: 0 },
            ],
      });
      scene.circle(cx, cy, R * 1.16, { fill: haloGrad, layer: "grid" });
    }

    if (T.dark) {
      const rand = random(42191);
      for (let i = 0; i < 120; i++) {
        const sx = 24 + rand() * (scene.W - 48);
        const sy = headerTop + rand() * (area.bottomY - headerTop - 8);
        const sr = 0.45 + rand() * 0.85;
        const sop = 0.07 + rand() * 0.2;
        const pick = rand();
        const col = pick > 0.72 ? T.trim : pick > 0.42 ? T.accent2 : T.pen;
        scene.circle(sx, sy, sr, { fill: col, opacity: sop, layer: "grid" });
      }
    }

    // Radial astrolabe compass hairlines clipped to panel 1
    scene.clipPush({ kind: "rect", x: p1x, y: mainTop, w: pw1, h: mainH });
    for (let a = 0; a < 360; a += 15) {
      const p0 = polar(cx, cy, R * 0.18, a);
      const p1 = polar(cx, cy, R * 1.06, a);
      const major = a % 45 === 0;
      scene.line(p0[0], p0[1], p1[0], p1[1], {
        stroke: T.grid,
        sw: major ? 0.65 : 0.35,
        opacity: T.ink ? (major ? 0.24 : 0.12) : major ? 0.26 : 0.13,
        layer: "grid",
      });
    }
    scene.clipPop();

    // Central panel divider with diamond boss
    scene.line(divX, headerTop + 2, divX, hasBottomStrip ? stripY + stripH : mainBot, {
      stroke: T.border,
      sw: 0.85,
      opacity: T.ink ? 0.65 : 0.55,
      layer: "ornaments",
    });
    scene.path(`M${r2(divX)} ${r2(cy - 6)} L${r2(divX + 4.2)} ${r2(cy)} L${r2(divX)} ${r2(cy + 6)} L${r2(divX - 4.2)} ${r2(cy)} Z`, {
      fill: T.paper,
      stroke: T.trim,
      sw: 0.95,
      layer: "ornaments",
    });

    // ───────────────────────── PANEL I: COSMOLOGICAL ASTROLABE ─────────────────────────
    const cosmo = spec.astrolabe || spec.cosmology || spec;
    const p1Title = cosmo.panelTitle || spec.leftTitle || "I. PLANAR COSMOLOGY";
    const p1Sub = cosmo.panelSubtitle || spec.leftSubtitle || "";
    const p1Fit = fitText(p1Title, pw1 - 4, 12.6, 9.6, { ls: 1.35 });
    scene.text(p1Fit.text, p1x + 2, headerTop + 13, {
      size: p1Fit.size,
      ls: 1.35,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });
    if (p1Sub) {
      const subFit = fitText(p1Sub, pw1 - 4, 9.6, 8.0, { italic: true });
      scene.text(subFit.text, p1x + 2, headerTop + 27.5, {
        size: subFit.size,
        italic: true,
        fill: T.muted,
        anchor: "start",
        layer: "titles",
      });
    }
    scene.line(p1x, headerTop + 34, p1x + pw1, headerTop + 34, {
      stroke: T.trim,
      sw: 0.7,
      opacity: T.ink ? 0.65 : 0.45,
      layer: "ornaments",
    });

    // Corner Astrolabe Glosses (tl, tr, bl, br)
    if (Array.isArray(cosmo.cornerNotes)) {
      const cornerPos = {
        tl: { x: p1x + 4, y: mainTop + 14, anchor: "start" },
        tr: { x: p1x + pw1 - 4, y: mainTop + 14, anchor: "end" },
        bl: { x: p1x + 4, y: mainBot - 31, anchor: "start" },
        br: { x: p1x + pw1 - 4, y: mainBot - 31, anchor: "end" },
      };
      for (const cn of cosmo.cornerNotes) {
        const pos = cornerPos[cn.corner];
        if (!pos) continue;
        const col = accentInk(cn.color || T.trim);
        const isEnd = pos.anchor === "end";
        const hasIcon = Boolean(cn.icon);
        const tx = hasIcon ? (isEnd ? pos.x - 13 : pos.x + 13) : pos.x;
        if (hasIcon) {
          drawGlyph(scene, cn.icon, isEnd ? pos.x - 5.5 : pos.x + 5.5, pos.y - 3, 4.6, col, T.panel, "annotations");
        }
        const tFit = fitText(String(cn.title || "").toUpperCase(), 132, 8.7, 7.4, { ls: 0.95 });
        scene.text(tFit.text, tx, pos.y, {
          size: tFit.size,
          ls: 0.95,
          fill: col,
          anchor: pos.anchor,
          layer: "annotations",
        });
        const rx0 = isEnd ? pos.x - 76 : pos.x;
        scene.line(rx0, pos.y + 4, rx0 + 76, pos.y + 4, {
          stroke: col,
          sw: 0.55,
          opacity: 0.45,
          layer: "annotations",
        });
        const cLines = Array.isArray(cn.lines) ? cn.lines : [];
        for (let li = 0; li < Math.min(2, cLines.length); li++) {
          const lFit = fitText(cLines[li], 146, 8.7, 7.4, { italic: true });
          scene.text(lFit.text, pos.x, pos.y + 15 + li * 11, {
            size: lFit.size,
            italic: true,
            fill: T.muted,
            anchor: pos.anchor,
            layer: "annotations",
          });
        }
      }
    }

    // 1. OUTER BOUNDARY RING
    const boundary = cosmo.boundary || null;
    const rBoundIn = R * num(boundary?.rInFrac, 0.935);
    const rBoundOut = R * num(boundary?.rOutFrac, 1.0);
    if (boundary) {
      const bCol = boundary.color || T.accent;
      const bStroke = T.stroke(bCol);
      const bText = T.ink ? "#121212" : T.dark ? colorMix(bCol, "#fff2f2", 0.42) : T.text(bCol);
      const bFill = T.ink
        ? dotPat
        : T.dark
          ? colorMix(T.paper, bCol, 0.22)
          : colorMix(T.panelAlt, bCol, 0.2);

      const annulusD = `${wedgePath(cx, cy, rBoundIn, rBoundOut, 0, 180)} ${wedgePath(cx, cy, rBoundIn, rBoundOut, 180, 360)}`;
      scene.path(annulusD, {
        fill: bFill,
        fillOp: T.ink ? 1 : T.dark ? 0.86 : 0.78,
        stroke: "none",
        layer: "bands",
      });

      // Outer chaotic / entropic flecks
      if (boundary.flecks !== false) {
        const frand = random(9917);
        const fStep = 4;
        for (let a = 0; a < 360; a += fStep) {
          const len = 2.6 + frand() * 5.8;
          const jitter = (frand() - 0.5) * 1.4;
          const p0 = polar(cx, cy, rBoundOut + 0.5, a);
          const p1 = polar(cx, cy, rBoundOut + len, a + jitter);
          const col = T.ink ? "#3a3a3a" : frand() > 0.35 ? bStroke : T.stroke(T.accent4);
          scene.line(p0[0], p0[1], p1[0], p1[1], {
            stroke: col,
            sw: 0.8,
            opacity: T.ink ? 0.24 : 0.18 + frand() * 0.28,
            layer: "ornaments",
          });
        }
      }

      // Degree ticks along inner boundary rim
      for (let a = 0; a < 360; a += 10) {
        const major = a % 30 === 0;
        const p0 = polar(cx, cy, rBoundIn, a);
        const p1 = polar(cx, cy, rBoundIn - (major ? 5.2 : 2.8), a);
        scene.line(p0[0], p0[1], p1[0], p1[1], {
          stroke: T.trim,
          sw: major ? 0.85 : 0.45,
          opacity: T.ink ? 0.55 : 0.46,
          layer: "grid",
        });
      }

      // Outer & inner boundary circles (optionally shattered / blind-spot fractured)
      scene.circle(cx, cy, rBoundOut, {
        fill: "none",
        stroke: bStroke,
        sw: 1.25,
        dash: boundary.shattered ? [12, 4, 3, 4] : [9, 3, 2, 3],
        opacity: T.ink ? 0.9 : 0.82,
        layer: "bands",
      });
      scene.circle(cx, cy, rBoundIn, {
        fill: "none",
        stroke: T.trim,
        sw: 0.9,
        opacity: T.ink ? 0.8 : 0.65,
        layer: "bands",
      });

      const rBoundMid = (rBoundIn + rBoundOut) * 0.5;
      if (boundary.topLabel || boundary.name) {
        drawFittedArcText(
          scene,
          boundary.topLabel || boundary.name,
          cx,
          cy,
          rBoundMid,
          270,
          128,
          9.6,
          7.6,
          { ls: 2.2, fill: bText, layer: "labels" },
        );
      }
      if (boundary.bottomLabel) {
        drawFittedArcText(scene, boundary.bottomLabel, cx, cy, rBoundMid, 90, 128, 9.0, 7.4, {
          ls: 1.8,
          fill: bText,
          opacity: 0.92,
          layer: "labels",
        });
      }
    }

    // Core geometry pre-computation
    const core = cosmo.core || { title: ["CORE"], subtitle: "", color: T.accent };
    const rCore = r2(R * num(core.rFrac, 0.162));

    // Resolve rings (continuous bands + partitioned sector rings)
    const rawRings = Array.isArray(cosmo.rings) ? cosmo.rings : [];
    const rings = rawRings.map((ring, rIdx) => {
      const rIn = r2(R * num(ring.rInFrac ?? ring.rIn, 0.22 + rIdx * 0.2));
      const rOut = r2(R * num(ring.rOutFrac ?? ring.rOut, rIn / R + 0.2));
      const rawSectors = Array.isArray(ring.sectors) ? ring.sectors : [];
      const gapDeg = num(ring.gapDeg, 4.5);
      const startOffset = num(ring.startOffset, -90);
      const sectors = rawSectors.map((sec, sIdx) => {
        const hasExplicit = sec.startDeg !== undefined || sec.a0 !== undefined;
        let a0, a1;
        if (hasExplicit) {
          a0 = num(sec.startDeg ?? sec.a0, 0);
          a1 = num(sec.endDeg ?? sec.a1, a0 + 30);
        } else {
          const step = 360 / Math.max(1, rawSectors.length);
          a0 = startOffset + sIdx * step + gapDeg * 0.5;
          a1 = startOffset + (sIdx + 1) * step - gapDeg * 0.5;
        }
        return {
          ...sec,
          id: sec.id || `r${rIdx}_s${sIdx}`,
          a0,
          a1,
          midDeg: (a0 + a1) * 0.5,
          spanDeg: Math.abs(a1 - a0),
        };
      });
      return { ...ring, rIn, rOut, sectors };
    });

    // Build lookup maps for sectors and orbital nodes
    const sectorById = new Map();
    for (const rg of rings) {
      for (const s of rg.sectors) {
        sectorById.set(s.id, { ring: rg, sector: s, rIn: rg.rIn, rOut: rg.rOut });
      }
    }

    // Orbital nodes pre-computation
    const rawNodes = Array.isArray(cosmo.nodes) ? cosmo.nodes : [];
    const defaultNodeRFrac = num(cosmo.nodeRadiusFrac, 0.785);
    if (rawNodes.length) {
      scene.circle(cx, cy, R * defaultNodeRFrac, {
        fill: "none",
        stroke: T.grid,
        sw: 0.65,
        dash: [2.2, 5],
        opacity: T.ink ? 0.35 : 0.4,
        layer: "grid",
      });
    }

    // Optional vertical primordial meridian axis
    if (cosmo.meridian !== false && rings.length) {
      const innerR = rings[0].rOut;
      const outerR = boundary ? rBoundIn : R;
      const mCol = T.ink ? "#555555" : T.stroke(rings[0].color || T.accent4);
      scene.line(cx, cy - outerR, cx, cy - innerR, {
        stroke: mCol,
        sw: 0.8,
        dash: [3, 3],
        opacity: 0.36,
        layer: "grid",
      });
      scene.line(cx, cy + innerR, cx, cy + outerR, {
        stroke: mCol,
        sw: 0.8,
        dash: [3, 3],
        opacity: 0.36,
        layer: "grid",
      });
    }

    const nodeBoxes = rawNodes.map((nd, idx) => {
      const nr = R * num(nd.rFrac, defaultNodeRFrac);
      const [nx, ny] = polar(cx, cy, nr, num(nd.angle, 0));
      const nameW = estWidth(nd.name || "", 9.6, { ls: 0.2 });
      const subW = estWidth(nd.aspect || nd.sub || "", 8.6, { italic: true });
      const maxBw = num(nd.maxW, 134);
      const bw = Math.min(maxBw, Math.max(76, Math.ceil(Math.max(nameW, subW) + 17)));
      const bh = 30;
      const x = r2(Math.max(p1x + 3, Math.min(p1x + pw1 - bw - 3, nx - bw * 0.5)));
      const y = r2(Math.max(mainTop + 3, Math.min(mainBot - bh - 3, ny - bh * 0.5)));
      return {
        node: nd,
        id: nd.id || `node_${idx}`,
        cx: r2(x + bw * 0.5),
        cy: r2(y + bh * 0.5),
        x,
        y,
        bw,
        bh,
        r: nr,
      };
    });
    const nodeById = new Map(nodeBoxes.map((b) => [b.id, b]));

    // ───────────────────────── DYNAMIC POWER-FLOW GRAPH & LENS STATE ─────────────────────────
    const dynMode = dv?.mode || null;
    const dynLens = dv?.lens || null;
    const dynFocusRaw = dv?.focusId || null;
    const dynConduits = Array.isArray(dv?.filterIds) && dv.filterIds.length ? new Set(dv.filterIds.map(String)) : null;
    const isDynamic = Boolean(dynMode || dynLens || dynFocusRaw || dynConduits);

    const coreId = String(core.id || "core");
    const normId = (id) => (id === "core" ? coreId : String(id || ""));

    // Build label lookup & directed power-flow adjacency + Panel I <-> Panel II semantic association map
    const labelById = new Map();
    labelById.set(coreId, Array.isArray(core.title || core.name) ? (core.title || core.name).join(" ") : String(core.title || core.name || "Core"));
    for (const rg of rings) {
      if (rg.id) labelById.set(String(rg.id), String(rg.topLabel || rg.label || rg.id));
      for (const s of rg.sectors) labelById.set(String(s.id), String(s.name || s.id));
    }
    for (const b of nodeBoxes) labelById.set(b.id, String(b.node.name || b.id));
    const mRowsPre = Array.isArray(matrix.rows) ? matrix.rows : [];
    const fItemsPre = Array.isArray(matrix.footerStrip?.items) ? matrix.footerStrip.items : [];
    for (const row of mRowsPre) {
      if (row?.id) labelById.set(String(row.id), row.prefix ? `${row.prefix} ${row.name}` : String(row.name || row.id));
    }
    for (const fi of fItemsPre) {
      if (fi?.id) labelById.set(String(fi.id), [fi.card, fi.occupant].filter(Boolean).join(" — ") || String(fi.id));
    }

    const outAdj = new Map(); // u -> [{ to, type }]
    const inAdj = new Map();  // v -> [{ from, type }]
    const assocAdj = new Map(); // bidirectional Panel I <-> Panel II relatedIds
    const addDir = (u, v, type) => {
      if (!u || !v) return;
      if (!outAdj.has(u)) outAdj.set(u, []);
      outAdj.get(u).push({ to: v, type });
      if (!inAdj.has(v)) inAdj.set(v, []);
      inAdj.get(v).push({ from: u, type });
    };
    const addAssoc = (a, b) => {
      if (!a || !b || a === b) return;
      if (!assocAdj.has(a)) assocAdj.set(a, new Set());
      if (!assocAdj.has(b)) assocAdj.set(b, new Set());
      assocAdj.get(a).add(b);
      assocAdj.get(b).add(a);
    };

    for (const b of nodeBoxes) {
      for (const cd of b.node.conduits || []) {
        addDir(normId(cd.from), b.id, String(cd.type || "derived"));
      }
      for (const rid of b.node.relatedIds || []) addAssoc(b.id, normId(rid));
    }
    for (const lk of Array.isArray(cosmo.links) ? cosmo.links : []) {
      addDir(normId(lk.from), normId(lk.to), String(lk.type || "derived"));
    }
    for (const rid of core.relatedIds || []) addAssoc(coreId, normId(rid));
    for (const rg of rings) {
      for (const rid of rg.relatedIds || []) addAssoc(String(rg.id || ""), normId(rid));
      for (const s of rg.sectors) {
        for (const rid of s.relatedIds || []) addAssoc(String(s.id), normId(rid));
      }
    }
    for (const row of mRowsPre) {
      for (const rid of row.relatedIds || []) addAssoc(String(row.id), normId(rid));
    }
    for (const fi of fItemsPre) {
      for (const rid of fi.relatedIds || []) addAssoc(String(fi.id), normId(rid));
    }

    // BFS Power-Flow Tracing when focusId is set
    const focalId = dynFocusRaw ? normId(dynFocusRaw) : null;
    const upstreamSet = new Set();
    const downstreamSet = new Set();
    const tracedNodes = new Set();
    const tracedEdgeKeys = new Set();

    if (focalId) {
      tracedNodes.add(focalId);
      const astrolabeSeeds = [focalId];
      // If user clicked a Panel II row or footer card, also seed astrolabe BFS from its relatedIds!
      const isAstro = focalId === coreId || sectorById.has(focalId) || nodeById.has(focalId);
      if (!isAstro && assocAdj.has(focalId)) {
        for (const rel of assocAdj.get(focalId)) {
          if (rel === coreId || sectorById.has(rel) || nodeById.has(rel)) {
            astrolabeSeeds.push(rel);
            tracedNodes.add(rel);
          }
        }
      }
      // Upstream BFS (ancestors)
      if (dynMode !== "downstream") {
        const q = [...astrolabeSeeds];
        const seen = new Set(q);
        while (q.length) {
          const cur = q.shift();
          for (const e of inAdj.get(cur) || []) {
            if (dynConduits && !dynConduits.has(e.type)) continue;
            tracedEdgeKeys.add(`${e.from}->${cur}:${e.type}`);
            if (!seen.has(e.from)) {
              seen.add(e.from);
              upstreamSet.add(e.from);
              tracedNodes.add(e.from);
              q.push(e.from);
            }
          }
        }
      }
      // Downstream BFS (descendants)
      if (dynMode !== "upstream") {
        const q = [...astrolabeSeeds];
        const seen = new Set(q);
        while (q.length) {
          const cur = q.shift();
          for (const e of outAdj.get(cur) || []) {
            if (dynConduits && !dynConduits.has(e.type)) continue;
            tracedEdgeKeys.add(`${cur}->${e.to}:${e.type}`);
            if (!seen.has(e.to)) {
              seen.add(e.to);
              downstreamSet.add(e.to);
              tracedNodes.add(e.to);
              q.push(e.to);
            }
          }
        }
      }
      // Sync Panel II rows & footer cards semantically linked to any traced Astrolabe entity
      for (const tid of Array.from(tracedNodes)) {
        for (const rel of assocAdj.get(tid) || []) {
          tracedNodes.add(rel);
        }
      }
    }

    // Conduit Layer multi-filter endpoints
    const conduitTouchedIds = new Set();
    if (dynConduits) {
      for (const b of nodeBoxes) {
        for (const cd of b.node.conduits || []) {
          if (dynConduits.has(String(cd.type || "derived"))) {
            conduitTouchedIds.add(normId(cd.from));
            conduitTouchedIds.add(b.id);
          }
        }
      }
      for (const lk of Array.isArray(cosmo.links) ? cosmo.links : []) {
        if (dynConduits.has(String(lk.type || "derived"))) {
          conduitTouchedIds.add(normId(lk.from));
          conduitTouchedIds.add(normId(lk.to));
        }
      }
      for (const tid of Array.from(conduitTouchedIds)) {
        for (const rel of assocAdj.get(tid) || []) conduitTouchedIds.add(rel);
      }
    }

    // Realm / Tier Lens active set
    const lensActiveIds = new Set();
    if (dynLens) {
      if (dynLens === "core") {
        lensActiveIds.add(coreId);
        for (const e of outAdj.get(coreId) || []) lensActiveIds.add(e.to);
      } else if (dynLens === "orbitals") {
        for (const b of nodeBoxes) lensActiveIds.add(b.id);
      } else if (dynLens === "anomalies") {
        for (const b of nodeBoxes) {
          const k = String(b.node.kind || "");
          if (k === "scar" || k === "shard" || k === "anomaly" || (b.node.conduits || []).some((cd) => cd.type === "shattered" || cd.type === "blind" || cd.type === "scar")) {
            lensActiveIds.add(b.id);
            for (const cd of b.node.conduits || []) lensActiveIds.add(normId(cd.from));
          }
        }
        for (const rg of rings) {
          for (const s of rg.sectors) {
            if (s.shattered || s.insulated) lensActiveIds.add(String(s.id));
          }
        }
      } else {
        const matchRing = rings.find((rg) => String(rg.id) === dynLens);
        if (matchRing) {
          lensActiveIds.add(String(matchRing.id));
          for (const s of matchRing.sectors) lensActiveIds.add(String(s.id));
        } else {
          lensActiveIds.add(dynLens);
        }
      }
      for (const lid of Array.from(lensActiveIds)) {
        for (const rel of assocAdj.get(lid) || []) lensActiveIds.add(rel);
      }
    }

    function entityAlpha(id, ringId = null) {
      if (!isDynamic) return 1;
      const nid = normId(id);
      let a = 1;
      if (focalId) {
        a = Math.min(a, tracedNodes.has(nid) || (ringId && tracedNodes.has(ringId)) ? 1 : 0.15);
      }
      if (dynLens) {
        const inLens = lensActiveIds.has(nid) || (ringId && lensActiveIds.has(ringId));
        a = Math.min(a, inLens ? 1 : 0.16);
      }
      if (dynConduits) {
        a = Math.min(a, conduitTouchedIds.has(nid) ? 1 : 0.24);
      }
      return a;
    }

    function conduitState(fromIdRaw, toIdRaw, typeStr) {
      if (!isDynamic) return { alpha: 1, boost: false };
      const u = normId(fromIdRaw);
      const v = normId(toIdRaw);
      const t = String(typeStr || "derived");
      if (dynConduits && !dynConduits.has(t)) return { alpha: 0.08, boost: false };
      if (focalId) {
        const onTrace = tracedEdgeKeys.has(`${u}->${v}:${t}`);
        return { alpha: onTrace ? 1 : 0.12, boost: onTrace };
      }
      if (dynLens) {
        const touches = lensActiveIds.has(u) || lensActiveIds.has(v);
        return { alpha: touches ? 1 : 0.12, boost: touches && !!dynConduits };
      }
      if (dynConduits) return { alpha: 1, boost: true };
      return { alpha: 1, boost: false };
    }

    function traceRingColor(id) {
      if (!focalId) return null;
      const nid = normId(id);
      if (nid === focalId) return T.ink ? T.pen : T.highlight;
      if (upstreamSet.has(nid)) return T.ink ? T.pen : T.accent2;
      if (downstreamSet.has(nid)) return T.ink ? T.pen : T.accent;
      return null;
    }

    // Max outer radius of sector rings for arterial clearance
    const maxSectorROut = rings.reduce((acc, rg) => (rg.sectors.length ? Math.max(acc, rg.rOut) : acc), rCore + 20);
    const firstSectorRIn = rings.reduce((acc, rg) => (rg.sectors.length ? Math.min(acc, rg.rIn) : acc), rCore + 36);

    // 2. CONDUITS & CROSS-LINKS (rendered BEFORE rings so arterial veins cleanly underpass inner bands!)
    const conduitCasing = T.ink ? "#ffffff" : T.dark ? colorMix(T.paper, "#060c13", 0.4) : T.paper;
    function drawConduit(box, cond) {
      const type = String(cond.type || "derived");
      const cs = conduitState(cond.from, box.id, type);
      const swAdd = cs.boost ? 1.05 : 0;
      const targetAngle = num(box.node.angle, 0);

      scene.withAlpha(cs.alpha, () => {
        if (type === "derived" || type === "elder-derived") {
          const parent = sectorById.get(cond.from);
          const startR = parent ? parent.rOut + 1 : maxSectorROut + 1;
          const fromA = num(cond.fromAngle, parent ? parent.sector.midDeg : targetAngle);
          const p0 = polar(cx, cy, startR, fromA);
          const midA = (fromA + targetAngle) * 0.5;
          const cp = polar(cx, cy, (startR + box.r) * 0.5 - 3, midA);
          const p1 = anchorOnBox(box, cp[0], cp[1]);
          const col = T.ink ? "#181818" : T.stroke(cond.color || T.trim);
          const d = `M${p0[0]} ${p0[1]} Q${cp[0]} ${cp[1]} ${p1[0]} ${p1[1]}`;
          scene.path(d, { stroke: conduitCasing, sw: 3.4 + swAdd, opacity: 0.72, layer: "links" });
          scene.path(d, { stroke: col, sw: 1.75 + swAdd, opacity: 0.92, layer: "links" });
          scene.circle(p0[0], p0[1], 2.4, { fill: col, stroke: conduitCasing, sw: 0.7, layer: "links" });
          scene.circle(p1[0], p1[1], 2.0, { fill: col, layer: "links" });
          if (cs.boost) {
            const mx = 0.25 * p0[0] + 0.5 * cp[0] + 0.25 * p1[0];
            const my = 0.25 * p0[1] + 0.5 * cp[1] + 0.25 * p1[1];
            scene.arrow(mx, my, Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), { len: 7.5, halfW: 3.4, fill: col, layer: "hud" });
          }
        } else if (type === "shattered" || type === "shattered-shard") {
          const parent = sectorById.get(cond.from);
          const startR = parent ? parent.rOut + 2.5 : maxSectorROut + 2.5;
          const fromA = num(cond.fromAngle, parent ? parent.sector.midDeg : targetAngle);
          const p0 = polar(cx, cy, startR, fromA);
          const p1 = anchorOnBox(box, p0[0], p0[1]);
          const mx = (p0[0] + p1[0]) * 0.5;
          const my = (p0[1] + p1[1]) * 0.5;
          const nx = -(p1[1] - p0[1]) * 0.08;
          const ny = (p1[0] - p0[0]) * 0.08;
          const q1 = [r2(p0[0] * 0.65 + p1[0] * 0.35 + nx), r2(p0[1] * 0.65 + p1[1] * 0.35 + ny)];
          const q2 = [r2(mx - nx * 0.85), r2(my - ny * 0.85)];
          const d = `M${p0[0]} ${p0[1]} L${q1[0]} ${q1[1]} L${q2[0]} ${q2[1]} L${p1[0]} ${p1[1]}`;
          const col = T.ink ? "#1e1e1e" : T.stroke(cond.color || box.node.color || T.accent2);
          if (!T.ink) scene.path(d, { stroke: col, sw: 3.2 + swAdd, opacity: 0.2, layer: "links" });
          scene.path(d, { stroke: col, sw: 1.5 + swAdd, dash: [4.8, 2.2], opacity: 0.94, layer: "links" });
          scene.circle(p0[0], p0[1], 2.3, { fill: col, stroke: conduitCasing, sw: 0.65, layer: "links" });
          if (cs.boost) {
            scene.arrow(mx, my, Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), { len: 7.5, halfW: 3.4, fill: col, layer: "hud" });
          }
        } else if (type === "arterial" || type === "krul-vein" || type === "scar" || type === "excised-scar") {
          const via = num(cond.viaAngle, targetAngle);
          const isScar = type === "scar" || type === "excised-scar";
          const p0 = polar(cx, cy, rCore + 1, via);
          const pMid1 = polar(cx, cy, firstSectorRIn - 2, via);
          const pMid2 = polar(cx, cy, maxSectorROut + 13, via);
          const pCtrl = polar(cx, cy, maxSectorROut + 22, (via + targetAngle) * 0.5);
          const p1 = anchorOnBox(box, pCtrl[0], pCtrl[1]);
          const d = `M${p0[0]} ${p0[1]} L${pMid1[0]} ${pMid1[1]} L${pMid2[0]} ${pMid2[1]} Q${pCtrl[0]} ${pCtrl[1]} ${p1[0]} ${p1[1]}`;
          const col = T.ink ? "#222222" : T.stroke(cond.color || (isScar ? "#df8b5b" : core.color || T.accent));
          scene.path(d, { stroke: conduitCasing, sw: 3.0 + swAdd, opacity: 0.74, layer: "links" });
          scene.path(d, {
            stroke: col,
            sw: (isScar ? 1.75 : 1.5) + swAdd,
            dash: isScar ? [5.2, 2.4] : undefined,
            opacity: 0.92,
            layer: "links",
          });
          scene.circle(p1[0], p1[1], 2.0, { fill: col, layer: "links" });
          if (cs.boost) {
            scene.arrow(pMid2[0], pMid2[1], Math.atan2(p1[1] - pMid2[1], p1[0] - pMid2[0]), { len: 7.5, halfW: 3.4, fill: col, layer: "hud" });
          }
        } else if (type === "kin" || type === "elder-kin" || type === "blind") {
          const parent = sectorById.get(cond.from);
          const startR = parent ? parent.rOut + 1 : maxSectorROut + 1;
          const fromA = num(cond.fromAngle, parent ? parent.sector.midDeg : targetAngle);
          const p0 = polar(cx, cy, startR, fromA);
          const p1 = anchorOnBox(box, p0[0], p0[1]);
          const col = T.ink ? "#3a3a3a" : T.stroke(cond.color || box.node.color || T.accent2);
          scene.line(p0[0], p0[1], p1[0], p1[1], {
            stroke: col,
            sw: 1.25 + swAdd,
            dash: type === "blind" ? [3.5, 2.2, 1.2, 2.2] : [2, 2.8],
            opacity: 0.86,
            layer: "links",
          });
          scene.circle(p0[0], p0[1], 2.0, { fill: col, layer: "links" });
          if (cs.boost) {
            scene.arrow((p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5, Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), { len: 7.2, halfW: 3.2, fill: col, layer: "hud" });
          }
        }
      });
    }

    for (const box of nodeBoxes) {
      for (const cond of box.node.conduits || []) drawConduit(box, cond);
    }

    // Optional explicit cross-links between sectors, nodes, or core
    if (Array.isArray(cosmo.links)) {
      const resolveAnchor = (refId, fallbackAngle) => {
        if (refId === "core") return polar(cx, cy, rCore + 2, fallbackAngle);
        if (nodeById.has(refId)) {
          const b = nodeById.get(refId);
          return [b.cx, b.cy, b];
        }
        if (sectorById.has(refId)) {
          const s = sectorById.get(refId);
          return polar(cx, cy, (s.rIn + s.rOut) * 0.5, s.sector.midDeg);
        }
        return null;
      };
      for (const lk of cosmo.links) {
        const aNode = nodeById.get(lk.from);
        const bNode = nodeById.get(lk.to);
        const aSec = sectorById.get(lk.from);
        const bSec = sectorById.get(lk.to);
        const angA = aNode ? num(aNode.node.angle, 0) : aSec ? aSec.sector.midDeg : 0;
        const angB = bNode ? num(bNode.node.angle, 0) : bSec ? bSec.sector.midDeg : 0;
        let p0 = resolveAnchor(lk.from, angB);
        let p1 = resolveAnchor(lk.to, angA);
        if (!p0 || !p1) continue;
        // Adjust endpoints to rims when linking sector -> node
        if (aSec && bNode) {
          p0 = polar(cx, cy, aSec.rOut + 1, num(lk.fromAngle, aSec.sector.midDeg));
          p1 = anchorOnBox(bNode, p0[0], p0[1]);
        } else if (aNode && bSec) {
          p1 = polar(cx, cy, bSec.rOut + 1, num(lk.toAngle, bSec.sector.midDeg));
          p0 = anchorOnBox(aNode, p1[0], p1[1]);
        } else if (aNode && bNode) {
          p0 = anchorOnBox(aNode, bNode.cx, bNode.cy);
          p1 = anchorOnBox(bNode, aNode.cx, aNode.cy);
        }
        const mx = (p0[0] + p1[0]) * 0.5;
        const my = (p0[1] + p1[1]) * 0.5;
        const pull = num(lk.curve, 0.16);
        const ctrlX = r2(mx + (cx - mx) * pull);
        const ctrlY = r2(my + (cy - my) * pull);
        const col = T.ink ? "#262626" : T.stroke(lk.color || T.trim);
        const dash =
          lk.type === "blind" || lk.type === "shattered"
            ? [4.5, 2.4]
            : lk.type === "kin"
              ? [2, 2.8]
              : undefined;
        const d = `M${p0[0]} ${p0[1]} Q${ctrlX} ${ctrlY} ${p1[0]} ${p1[1]}`;
        const lks = conduitState(lk.from, lk.to, lk.type || "derived");
        const swAdd = lks.boost ? 1.1 : 0;
        scene.withAlpha(lks.alpha, () => {
          scene.path(d, { stroke: conduitCasing, sw: 2.8 + swAdd, opacity: 0.65, layer: "links" });
          scene.path(d, { stroke: col, sw: 1.45 + swAdd, dash, opacity: 0.88, layer: "links" });
          scene.circle(p0[0], p0[1], 2.1, { fill: col, layer: "links" });
          scene.circle(p1[0], p1[1], 2.1, { fill: col, layer: "links" });
          if (lks.boost) {
            const qx = 0.25 * p0[0] + 0.5 * ctrlX + 0.25 * p1[0];
            const qy = 0.25 * p0[1] + 0.5 * ctrlY + 0.25 * p1[1];
            scene.arrow(qx, qy, Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), { len: 7.5, halfW: 3.4, fill: col, layer: "hud" });
          }
        });
      }
    }

    // 3. CONCENTRIC RINGS (continuous primordial bands + partitioned sector rings)
    for (let rIdx = 0; rIdx < rings.length; rIdx++) {
      const rg = rings[rIdx];
      const { rIn, rOut } = rg;
      const rMid = (rIn + rOut) * 0.5;
      const thick = rOut - rIn;

      if (!rg.sectors.length) {
        // Continuous labeled annular band (e.g., Starvald Demelain)
        const baseCol = rg.color || T.accent4;
        const strokeCol = T.stroke(baseCol);
        const fillCol = T.ink
          ? "#f4f4f4"
          : T.dark
            ? colorMix(T.paper, baseCol, 0.2)
            : colorMix(T.panelAlt, baseCol, 0.24);
        const txtCol = T.ink ? "#121212" : T.dark ? colorMix(baseCol, "#ffffff", 0.62) : T.pen;
        const subCol = T.ink ? "#3a3a3a" : T.dark ? colorMix(baseCol, "#f5efe0", 0.35) : T.text(baseCol);

        const rgAlpha = entityAlpha(rg.id || `ring_${rIdx}`, rg.id);
        scene.withAlpha(rgAlpha, () => {
          const fullD = `${wedgePath(cx, cy, rIn, rOut, 0, 180)} ${wedgePath(cx, cy, rIn, rOut, 180, 360)}`;
          scene.path(fullD, { fill: fillCol, fillOp: T.ink ? 1 : 0.96, stroke: "none", layer: "bands" });
          for (let a = 0; a < 360; a += 15) {
            const p0 = polar(cx, cy, rOut, a);
            const p1 = polar(cx, cy, rOut + 3.0, a);
            scene.line(p0[0], p0[1], p1[0], p1[1], {
              stroke: strokeCol,
              sw: 0.7,
              opacity: T.ink ? 0.5 : 0.48,
              layer: "ornaments",
            });
          }
          scene.circle(cx, cy, rOut, { fill: "none", stroke: strokeCol, sw: 1.15, opacity: 0.85, layer: "bands" });
          scene.circle(cx, cy, rIn, { fill: "none", stroke: T.trim, sw: 0.85, opacity: 0.72, layer: "bands" });

          if (rg.topLabel || rg.label) {
            drawFittedArcText(scene, rg.topLabel || rg.label, cx, cy, rMid, 270, 146, 9.2, 7.2, {
              ls: 1.4,
              fill: txtCol,
              layer: "labels",
            });
          }
          if (rg.bottomLabel || rg.subtitle) {
            drawFittedArcText(scene, rg.bottomLabel || rg.subtitle, cx, cy, rMid + 1.5, 90, 148, 8.6, 7.0, {
              italic: true,
              ls: 0.35,
              fill: subCol,
              layer: "labels",
            });
          }
        });
        if (rg.note) {
          const topPt = polar(cx, cy, rMid, 270);
          scene.hit({
            id: rg.id || `ring_${rIdx}`,
            shape: "circle",
            cx: topPt[0],
            cy: topPt[1],
            r: Math.max(10, thick * 0.52),
            title: rg.topLabel || rg.label || "Primordial Ring",
            subtitle: rg.bottomLabel || rg.subtitle || "",
            badges: rg.badges || ["Primordial Stratum"],
            note: rg.note,
            color: T.stroke(baseCol),
            relatedIds: rg.relatedIds || [],
            meta: { kind: "ring", action: "trace", entityId: String(rg.id || `ring_${rIdx}`) },
          });
        }
        continue;
      }

      // Optional subtle guide ring label for multi-ring cosmologies
      if (rg.ringRimStroke) {
        scene.circle(cx, cy, rOut + 2, {
          fill: "none",
          stroke: T.border,
          sw: 0.55,
          opacity: 0.4,
          layer: "grid",
        });
      }

      // Partitioned sectors
      for (let sIdx = 0; sIdx < rg.sectors.length; sIdx++) {
        const s = rg.sectors[sIdx];
        const sCol = s.color || T.accent2;
        const sStroke = accentStroke(sCol);
        const sTextCol = accentInk(sCol);
        const isBottom = isLowerHemisphere(s.midDeg);
        const haloCol = T.ink ? "#ffffff" : T.dark ? colorMix(T.paper, "#081018", 0.5) : T.paper;
        const availMidPx = rMid * deg2rad(Math.max(10, s.spanDeg - 4));
        const secAlpha = entityAlpha(s.id, rg.id);
        const secGlow = traceRingColor(s.id);

        scene.withAlpha(secAlpha, () => {
          if (s.shattered) {
            // 4 jagged displaced shards + glowing fault cracks!
            const pieces = 4;
            const totalSpan = s.a1 - s.a0;
            const gap = Math.min(3.0, totalSpan * 0.042);
            const pieceSpan = (totalSpan - gap * (pieces - 1)) / pieces;
            const drOffsets = [-2.4, 3.0, -2.0, 2.6];

            for (let p = 0; p < pieces; p++) {
              const sa0 = s.a0 + p * (pieceSpan + gap);
              const sa1 = sa0 + pieceSpan;
              const dr = drOffsets[p % drOffsets.length];
              const jl = p > 0;
              const jr = p < pieces - 1;
              const dShard = shatteredShardPath(cx, cy, rIn + dr, rOut + dr, sa0, sa1, p * 1.7 + sIdx, jl, jr);
              scene.path(dShard, {
                fill: T.ink ? hatchPat : sCol,
                fillOp: T.ink ? 1 : T.dark ? 0.19 : 0.17,
                stroke: sStroke,
                sw: 1.3,
                strokeOp: 0.92,
                layer: "bands",
              });
              const dInner = shatteredShardPath(cx, cy, rIn + dr + 3, rOut + dr - 3, sa0 + 0.9, sa1 - 0.9, p, false, false);
              scene.path(dInner, {
                fill: "none",
                stroke: T.trim,
                sw: 0.45,
                dash: [3, 2],
                opacity: T.ink ? 0.55 : 0.45,
                layer: "bands",
              });
              // Fault crack along gap after shard
              if (p < pieces - 1) {
                const gapA = sa1 + gap * 0.5;
                const c0 = polar(cx, cy, rIn - 5, gapA + (p - 1) * 0.6);
                const c1 = polar(cx, cy, rIn + thick * 0.3, gapA - 1.4);
                const c2 = polar(cx, cy, rIn + thick * 0.64, gapA + 1.6);
                const c3 = polar(cx, cy, rOut + 10, gapA - 0.8);
                const crackD = `M${c0[0]} ${c0[1]} L${c1[0]} ${c1[1]} L${c2[0]} ${c2[1]} L${c3[0]} ${c3[1]}`;
                scene.path(crackD, {
                  stroke: T.ink ? "#121212" : T.accent,
                  sw: 1.4,
                  opacity: T.ink ? 0.85 : 0.8,
                  layer: "bands",
                });
                scene.path(crackD, {
                  stroke: sStroke,
                  sw: 0.65,
                  dash: [2.4, 2.4],
                  opacity: 0.68,
                  layer: "bands",
                });
              }
            }
          } else {
            const dWedge = wedgePath(cx, cy, rIn, rOut, s.a0, s.a1);
            const dInner = wedgePath(cx, cy, rIn + 3.2, rOut - 3.2, s.a0 + 0.9, s.a1 - 0.9);
            scene.path(dWedge, {
              fill: T.ink ? (s.insulated ? dotPat : "#ffffff") : sCol,
              fillOp: T.ink ? 1 : T.dark ? 0.16 : 0.15,
              stroke: sStroke,
              sw: 1.2,
              strokeOp: 0.88,
              layer: "bands",
            });
            scene.path(dInner, {
              fill: "none",
              stroke: T.trim,
              sw: 0.45,
              opacity: T.ink ? 0.45 : 0.36,
              layer: "bands",
            });
            if (s.insulated) {
              scene.path(arcPath(cx, cy, rOut + 3.8, s.a0 + 1.5, s.a1 - 1.5, false), {
                stroke: sStroke,
                sw: 1.15,
                dash: [2.5, 2.4],
                opacity: T.ink ? 0.85 : 0.68,
                layer: "bands",
              });
            }
          }

          if (secGlow) {
            scene.path(wedgePath(cx, cy, rIn - 1.5, rOut + 1.5, s.a0, s.a1), {
              fill: "none",
              stroke: secGlow,
              sw: s.id === focalId ? 2.4 : 1.75,
              layer: "hud",
            });
          }

          // Hemisphere-aware curved sector typography
          const nameStr = String(s.name || "");
          const aspectStr = String(s.aspect || "");
          let lines = Array.isArray(s.nameLines) && s.nameLines.length ? s.nameLines : null;
          if (!lines && nameStr.includes(" ") && estWidth(nameStr, 9.2, { ls: 0.5 }) > availMidPx * 0.94 && thick >= 48) {
            // Auto-split long sector titles onto 2 concentric arc lines!
            const words = nameStr.split(/\s+/);
            const half = Math.ceil(words.length / 2);
            lines = [words.slice(0, half).join(" "), words.slice(half).join(" ")];
          }

          const primaryFill = T.ink ? "#121212" : T.dark ? (s.shattered ? colorMix(sCol, "#ffffff", 0.84) : T.pen) : T.pen;
          const aspectFill = T.ink ? "#3a3a3a" : T.dark ? colorMix(sCol, "#ffffff", 0.4) : sTextCol;
          const backingCol = T.ink ? "#ffffff" : T.dark ? colorMix(T.paper, "#060b12", 0.65) : colorMix(T.paper, T.panel, 0.45);
          // Avoid per-glyph text halo on arcText (subsequent glyphs' halos overwrite preceding letters);
          // rely on an opaque curved pill ribbon above the fault cracks so letters stay sharp and un-sliced.
          const haloOpts = s.shattered
            ? {
                arcBacking: {
                  color: backingCol,
                  opacity: T.ink ? 0.98 : T.dark ? 0.95 : 0.96,
                  padX: 7.0,
                  padY: 5.2,
                  border: { color: sStroke, opacity: T.ink ? 0.42 : T.dark ? 0.48 : 0.36, extra: 1.8 },
                },
              }
            : {};
          const effectiveSpan = s.shattered ? Math.max(20, s.spanDeg - 7) : s.spanDeg;

          if (lines && lines.length >= 2) {
            const rL1 = isBottom ? rIn + thick * 0.29 : rOut - thick * 0.25;
            const rL2 = isBottom ? rIn + thick * 0.52 : rOut - thick * 0.49;
            const rSub = isBottom ? rOut - thick * 0.2 : rIn + thick * 0.23;
            drawFittedArcText(scene, lines[0], cx, cy, rL1, s.midDeg, effectiveSpan, 9.2, 7.2, {
              ls: 0.55,
              fill: primaryFill,
              layer: "labels",
              ...haloOpts,
            });
            drawFittedArcText(scene, lines[1], cx, cy, rL2, s.midDeg, effectiveSpan, 9.2, 7.2, {
              ls: 0.55,
              fill: primaryFill,
              layer: "labels",
              ...haloOpts,
            });
            if (aspectStr) {
              drawFittedArcText(scene, aspectStr, cx, cy, rSub, s.midDeg, effectiveSpan, 8.6, 6.8, {
                italic: true,
                ls: 0.2,
                fill: aspectFill,
                layer: "labels",
                ...haloOpts,
              });
            }
          } else {
            const rTitle = aspectStr ? (isBottom ? rIn + thick * 0.41 : rOut - thick * 0.35) : rMid;
            const rSub = isBottom ? rOut - thick * 0.26 : rIn + thick * 0.31;
            drawFittedArcText(scene, nameStr, cx, cy, rTitle, s.midDeg, effectiveSpan, thick >= 54 ? 9.6 : 8.9, 7.0, {
              ls: s.shattered ? 0.7 : 0.55,
              fill: primaryFill,
              layer: "labels",
              ...haloOpts,
            });
            if (aspectStr) {
              drawFittedArcText(scene, aspectStr, cx, cy, rSub, s.midDeg, effectiveSpan, 8.6, 6.8, {
                italic: true,
                ls: 0.15,
                fill: aspectFill,
                layer: "labels",
                ...haloOpts,
              });
            }
          }
        });

        // Interactive hit region at sector midpoint
        const hitPt = polar(cx, cy, rMid, s.midDeg);
        const hitRad = Math.max(10, Math.min(thick * 0.44, availMidPx * 0.38));
        scene.hit({
          id: s.id,
          shape: "circle",
          cx: hitPt[0],
          cy: hitPt[1],
          r: hitRad,
          title: s.name || s.id,
          subtitle: s.aspect || rg.label || "",
          badges: s.badges || [
            ...(rg.label ? [rg.label] : []),
            ...(s.shattered ? ["Shattered"] : []),
            ...(s.insulated ? ["Sealed"] : []),
          ],
          note: s.note || "",
          color: sStroke,
          relatedIds: s.relatedIds || [],
          meta: { kind: "sector", action: "trace", entityId: String(s.id) },
        });
      }
    }

    // 4. CENTRAL CORE MEDALLION
    const coreCol = core.color || T.accent;
    const coreStroke = T.stroke(coreCol);
    const coreStyle = String(core.style || "heart");
    let coreFill;
    let coreIsDark;
    if (T.ink) {
      coreFill = "#f7f7f7";
      coreIsDark = false;
    } else if (T.dark) {
      coreFill = scene.grad("cosmo_core_grad", {
        kind: "radial",
        cx: cx - rCore * 0.16,
        cy: cy - rCore * 0.2,
        r: rCore * 1.15,
        stops:
          coreStyle === "void"
            ? [
                { off: 0, color: "#0b0e14", op: 1 },
                { off: 0.52, color: colorMix("#151922", coreCol, 0.32), op: 1 },
                { off: 1, color: colorMix("#261910", coreCol, 0.45), op: 1 },
              ]
            : [
                { off: 0, color: colorMix("#240b12", coreCol, 0.56), op: 1 },
                { off: 0.58, color: colorMix("#17070c", coreCol, 0.32), op: 1 },
                { off: 1, color: "#12060a", op: 1 },
              ],
      });
      coreIsDark = true;
    } else {
      // Folio: deep antique jewel medallion for bold contrast OR rich warm vellum
      coreFill = scene.grad("cosmo_core_grad", {
        kind: "radial",
        cx: cx - rCore * 0.15,
        cy: cy - rCore * 0.18,
        r: rCore * 1.15,
        stops:
          coreStyle === "void"
            ? [
                { off: 0, color: "#2d241c", op: 1 },
                { off: 0.6, color: colorMix("#3f2e1f", coreCol, 0.3), op: 1 },
                { off: 1, color: "#241910", op: 1 },
              ]
            : [
                { off: 0, color: colorMix("#7d272c", coreCol, 0.38), op: 1 },
                { off: 0.65, color: colorMix("#571c20", coreCol, 0.25), op: 1 },
                { off: 1, color: "#3d1417", op: 1 },
              ],
      });
      coreIsDark = true;
    }

    const coreTitleLines = Array.isArray(core.title || core.name)
      ? core.title || core.name
      : wrapText(String(core.title || core.name || ""), rCore * 1.55, 10.4, { maxLines: 2 });
    const coreAlpha = entityAlpha(coreId);
    const coreGlow = traceRingColor(coreId);

    scene.withAlpha(coreAlpha, () => {
      scene.circle(cx, cy, rCore + 4, {
        fill: "none",
        stroke: coreStroke,
        sw: 1.2,
        dash: coreStyle === "void" ? [4, 2.5] : undefined,
        opacity: T.ink ? 0.55 : 0.38,
        layer: "nodes",
      });
      scene.circle(cx, cy, rCore, {
        fill: coreFill,
        stroke: T.ink ? "#121212" : T.trim,
        sw: 1.6,
        layer: "nodes",
      });
      scene.circle(cx, cy, rCore - 3.6, {
        fill: "none",
        stroke: T.ink ? "#262626" : coreStroke,
        sw: 0.85,
        opacity: T.ink ? 0.7 : 0.72,
        layer: "nodes",
      });
      if (coreGlow) {
        scene.circle(cx, cy, rCore + 7.5, {
          fill: "none",
          stroke: coreGlow,
          sw: coreId === focalId ? 2.5 : 1.75,
          layer: "hud",
        });
      }

      if (coreStyle === "void") {
        // Eclipsed inverse-fire fracture rays inside core
        for (let a = 0; a < 360; a += 30) {
          const p0 = polar(cx, cy, rCore * 0.55, a);
          const p1 = polar(cx, cy, rCore - 5, a);
          scene.line(p0[0], p0[1], p1[0], p1[1], {
            stroke: T.ink ? "#444444" : T.highlight,
            sw: 0.7,
            opacity: 0.38,
            layer: "nodes",
          });
        }
      } else {
        // Subtle radiating arterial filigree inside core
        for (let a = 0; a < 360; a += 30) {
          const p1 = polar(cx, cy, rCore - 5, a);
          const pc = polar(cx, cy, rCore * 0.52, a + 14);
          scene.path(`M${cx} ${cy} Q${pc[0]} ${pc[1]} ${p1[0]} ${p1[1]}`, {
            stroke: T.ink ? "#666666" : coreStroke,
            sw: 0.6,
            opacity: 0.3,
            layer: "nodes",
          });
        }
      }

      const coreTxtCol = coreIsDark ? "#faf3e4" : T.pen;
      const coreSubCol = coreIsDark ? "#f2cfa2" : T.muted;
      const chordAt = (dy) => {
        const innerR = Math.max(12, rCore - 7.5);
        const sq = innerR * innerR - dy * dy;
        return sq > 16 ? Math.sqrt(sq) * 1.88 : innerR * 1.1;
      };

      if (coreTitleLines.length >= 2) {
        const f0 = fitText(coreTitleLines[0], chordAt(11), 10.4, 7.6, { ls: 0.85 });
        const f1 = fitText(coreTitleLines[1], chordAt(5), 10.4, 7.6, { ls: 0.85 });
        scene.text(f0.text, cx, cy - 8.5, { size: f0.size, ls: 0.85, fill: coreTxtCol, layer: "labels" });
        scene.text(f1.text, cx, cy + 4.8, { size: f1.size, ls: 0.85, fill: coreTxtCol, layer: "labels" });
        if (core.subtitle) {
          const fs = fitText(core.subtitle, chordAt(20), 8.6, 6.8, { italic: true });
          scene.text(fs.text, cx, cy + 18.2, { size: fs.size, italic: true, fill: coreSubCol, layer: "labels" });
        }
      } else if (coreTitleLines.length === 1) {
        const f0 = fitText(coreTitleLines[0], chordAt(4), 10.8, 8.0, { ls: 0.85 });
        scene.text(f0.text, cx, cy - 1.5, { size: f0.size, ls: 0.85, fill: coreTxtCol, layer: "labels" });
        if (core.subtitle) {
          const fs = fitText(core.subtitle, chordAt(15), 8.6, 6.8, { italic: true });
          scene.text(fs.text, cx, cy + 13.5, { size: fs.size, italic: true, fill: coreSubCol, layer: "labels" });
        }
      }
    });

    scene.hit({
      id: core.id || "core",
      shape: "circle",
      cx,
      cy,
      r: rCore,
      title: coreTitleLines.join(" "),
      subtitle: core.subtitle || "",
      badges: core.badges || ["Cosmological Core"],
      note: core.note || "",
      color: coreStroke,
      relatedIds: core.relatedIds || [],
      meta: { kind: "core", action: "trace", entityId: coreId },
    });

    // 5. PERIMETER ANCHORS / SEALS / ANOMALIES
    const anchors = Array.isArray(cosmo.anchors)
      ? cosmo.anchors
      : Array.isArray(cosmo.anomalies)
        ? cosmo.anomalies
        : [];
    for (let i = 0; i < anchors.length; i++) {
      const an = anchors[i];
      const ar = R * num(an.rFrac, boundary ? num(boundary.rInFrac, 0.935) : 0.94);
      const [ax, ay] = polar(cx, cy, ar, num(an.angle, 0));
      const aCol = T.ink ? "#121212" : T.stroke(an.color || T.trim);
      const aBg = T.ink ? "#ffffff" : T.dark ? colorMix(T.panel, "#0e1d26", 0.5) : T.panel;
      drawGlyph(scene, an.glyph || "diamond", ax, ay, 6.2, aCol, aBg, "ornaments");
      scene.hit({
        id: an.id || `anchor_${i}`,
        shape: "circle",
        cx: ax,
        cy: ay,
        r: 9,
        title: an.name || "Seal",
        subtitle: an.subtitle || "",
        badges: an.badges || ["Containment Seal"],
        note: an.note || "",
        color: aCol,
        relatedIds: an.relatedIds || [],
      });
    }

    // 6. ORBITAL NODES (Warrens / Shards / Scars / Satellites)
    for (const b of nodeBoxes) {
      const nd = b.node;
      const nCol = accentStroke(nd.color || T.accent2);
      const kind = String(nd.kind || "human");
      const nAlpha = entityAlpha(b.id);
      const nGlow = traceRingColor(b.id);

      scene.withAlpha(nAlpha, () => {
        const cardBg = T.ink
          ? kind === "anomaly"
            ? hatchPat
            : "#ffffff"
          : T.dark
            ? kind === "scar"
              ? colorMix(T.panel, "#291416", 0.55)
              : kind === "shard"
                ? colorMix(T.panel, "#0c1f28", 0.55)
                : colorMix(T.panel, "#0a141f", 0.45)
            : kind === "scar"
              ? colorMix(T.panel, nd.color || T.accent, 0.14)
              : kind === "anomaly"
                ? colorMix(T.panelAlt, nd.color || T.accent4, 0.16)
                : T.panel;
        const nameFill = T.pen;
        const subFill = T.ink ? "#3d3d3d" : T.dark ? colorMix(nd.color || T.muted, "#dce8f2", 0.55) : accentInk(nd.color || T.muted);

        if (kind === "shard") {
          const ch = 6.5;
          const d = `M${r2(b.x + ch)} ${b.y} L${r2(b.x + b.bw - ch)} ${b.y} L${r2(b.x + b.bw)} ${r2(b.y + b.bh * 0.5)} L${r2(b.x + b.bw - ch)} ${r2(b.y + b.bh)} L${r2(b.x + ch)} ${r2(b.y + b.bh)} L${b.x} ${r2(b.y + b.bh * 0.5)} Z`;
          scene.path(d, {
            fill: cardBg,
            fillOp: 0.97,
            stroke: nCol,
            sw: 1.3,
            dash: [4, 1.8],
            layer: "nodes",
          });
        } else if (kind === "scar") {
          scene.rect(b.x, b.y, b.bw, b.bh, {
            rx: 2.8,
            fill: cardBg,
            fillOp: 0.97,
            stroke: nCol,
            sw: 1.35,
            dash: [5, 2],
            layer: "nodes",
          });
          scene.rect(b.x + 2.4, b.y + 2.4, b.bw - 4.8, b.bh - 4.8, {
            rx: 1.4,
            fill: "none",
            stroke: T.ink ? "#333333" : T.accent,
            sw: 0.55,
            opacity: 0.58,
            layer: "nodes",
          });
        } else if (kind === "anomaly") {
          scene.rect(b.x, b.y, b.bw, b.bh, {
            rx: 2.8,
            fill: T.ink ? "#ffffff" : cardBg,
            fillOp: 0.98,
            stroke: nCol,
            sw: 1.45,
            layer: "nodes",
          });
          if (T.ink) {
            scene.rect(b.x, b.y, b.bw, b.bh, { rx: 2.8, fill: hatchPat, stroke: "none", layer: "nodes" });
          }
          scene.rect(b.x + 2.5, b.y + 2.5, b.bw - 5, b.bh - 5, {
            rx: 1.4,
            fill: "none",
            stroke: nCol,
            sw: 0.6,
            dash: [2.5, 2],
            layer: "nodes",
          });
        } else {
          scene.rect(b.x, b.y, b.bw, b.bh, {
            rx: 3.2,
            fill: cardBg,
            fillOp: 0.97,
            stroke: nCol,
            sw: 1.2,
            layer: "nodes",
          });
          scene.rect(b.x, b.y + 3.5, 3, b.bh - 7, {
            rx: 1,
            fill: nCol,
            opacity: 0.92,
            layer: "nodes",
          });
        }

        if (nGlow) {
          scene.rect(b.x - 2.6, b.y - 2.6, b.bw + 5.2, b.bh + 5.2, {
            rx: 4.5,
            fill: "none",
            stroke: nGlow,
            sw: b.id === focalId ? 2.4 : 1.75,
            layer: "hud",
          });
        }

        const txtX = kind === "human" ? b.cx + 1.5 : b.cx;
        const avail = b.bw - (kind === "shard" ? 14 : 10);
        const nf = fitText(nd.name || "", avail, 9.5, 7.6, { ls: 0.2 });
        scene.text(nf.text, txtX, b.y + 13, { size: nf.size, ls: 0.2, fill: nameFill, layer: "labels" });
        if (nd.aspect || nd.sub) {
          const sf = fitText(nd.aspect || nd.sub, avail, 8.6, 7.0, { italic: true });
          scene.text(sf.text, txtX, b.y + 24.2, { size: sf.size, italic: true, fill: subFill, layer: "labels" });
        }
      });

      scene.hit({
        id: b.id,
        shape: "rect",
        x: b.x,
        y: b.y,
        w: b.bw,
        h: b.bh,
        rx: 3,
        title: nd.name || b.id,
        subtitle: nd.aspect || nd.sub || "",
        badges: nd.badges || [kind === "shard" ? "Shattered Shard" : kind === "scar" ? "Scar / Relic" : kind === "anomaly" ? "Blind-Spot" : "Orbital Path"],
        note: nd.note || "",
        color: nCol,
        relatedIds: nd.relatedIds || [],
        meta: { kind: "node", action: "trace", entityId: b.id },
      });
    }

    // 7. LEFT BOTTOM ONTOLOGICAL SPINE STRIP
    const spine = spec.spine || cosmo.spine || null;
    if (spine && hasBottomStrip) {
      const stripBg = T.ink ? "#ffffff" : T.dark ? colorMix(T.paper, "#070e16", 0.5) : T.panel;
      scene.rect(p1x, stripY, pw1, stripH, {
        rx: 3,
        fill: stripBg,
        fillOp: T.ink ? 1 : 0.9,
        stroke: T.trim,
        sw: 0.85,
        strokeOp: T.ink ? 0.85 : 0.56,
        layer: "bands",
      });
      const stFit = fitText(String(spine.title || "ONTOLOGICAL CASCADE").toUpperCase(), pw1 - 24, 9.0, 7.6, { ls: 1.4 });
      scene.text(stFit.text, p1x + 12, stripY + 15.5, {
        size: stFit.size,
        ls: 1.4,
        fill: T.trim,
        anchor: "start",
        layer: "titles",
      });
      scene.line(p1x + 12, stripY + 21, p1x + pw1 - 12, stripY + 21, {
        stroke: T.trim,
        sw: 0.5,
        opacity: 0.35,
        layer: "ornaments",
      });

      const steps = Array.isArray(spine.steps) ? spine.steps : [];
      if (steps.length) {
        const sgap = 13;
        const padIn = 12;
        const sw = r2((pw1 - padIn * 2 - (steps.length - 1) * sgap) / steps.length);
        const by = stripY + 27;
        const bh = 42;
        for (let i = 0; i < steps.length; i++) {
          const st = steps[i];
          const bx = r2(p1x + padIn + i * (sw + sgap));
          const stCol = T.stroke(st.color || T.trim);
          const stepBg = T.ink ? "#f9f9f9" : T.dark ? T.panel : T.panelAlt;
          scene.rect(bx, by, sw, bh, {
            rx: 2.5,
            fill: stepBg,
            stroke: stCol,
            sw: 1.0,
            strokeOp: 0.85,
            layer: "nodes",
          });
          scene.rect(bx, by, sw, 2.5, { fill: stCol, opacity: 0.9, layer: "nodes" });
          const lbl = st.step ? `${st.step}. ${st.label}` : st.label;
          const lf = fitText(lbl || "", sw - 8, 9.6, 7.6);
          scene.text(lf.text, bx + sw * 0.5, by + 18, { size: lf.size, fill: T.pen, layer: "labels" });
          if (st.sub) {
            const sf = fitText(st.sub, sw - 8, 8.6, 7.0, { italic: true });
            scene.text(sf.text, bx + sw * 0.5, by + 32.5, {
              size: sf.size,
              italic: true,
              fill: accentInk(st.color || T.trim),
              layer: "labels",
            });
          }
          if (i < steps.length - 1) {
            drawGlyph(scene, "arrowRight", bx + sw + sgap * 0.5, by + bh * 0.5, 6.2, T.trim, T.trim, "links");
          }
          if (st.note) {
            scene.hit({
              id: st.id || `spine_${i}`,
              shape: "rect",
              x: bx,
              y: by,
              w: sw,
              h: bh,
              rx: 2.5,
              title: lbl || "Stage",
              subtitle: st.sub || "",
              badges: ["Ontological Spine"],
              note: st.note,
              color: stCol,
            });
          }
        }
      }
      if (spine.footnote) {
        const fnFit = fitText(spine.footnote, pw1 - 24, 8.7, 7.2, { italic: true });
        scene.text(fnFit.text, p1x + pw1 * 0.5, stripY + stripH - 11, {
          size: fnFit.size,
          italic: true,
          fill: T.muted,
          layer: "annotations",
        });
      }
    }

    // ───────────────────────── PANEL II: STRUCTURAL ROLE / SYSTEM MATRIX ─────────────────────────
    const p2Title = matrix.panelTitle || matrix.title || "II. STRUCTURAL MATRIX";
    const p2Sub = matrix.panelSubtitle || matrix.subtitle || "";
    const p2Fit = fitText(p2Title, pw2 - 4, 12.6, 9.6, { ls: 1.35 });
    scene.text(p2Fit.text, p2x + 2, headerTop + 13, {
      size: p2Fit.size,
      ls: 1.35,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });
    if (p2Sub) {
      const subFit = fitText(p2Sub, pw2 - 4, 9.6, 8.0, { italic: true });
      scene.text(subFit.text, p2x + 2, headerTop + 27.5, {
        size: subFit.size,
        italic: true,
        fill: T.muted,
        anchor: "start",
        layer: "titles",
      });
    }
    scene.line(p2x, headerTop + 34, p2x + pw2, headerTop + 34, {
      stroke: T.trim,
      sw: 0.7,
      opacity: T.ink ? 0.65 : 0.45,
      layer: "ornaments",
    });

    const mRows = Array.isArray(matrix.rows) ? matrix.rows : [];
    const colCount = mCols.length;
    const rowCount = mRows.length;
    if (colCount && rowCount) {
      const rowHeaderW = num(matrix.rowHeaderW, colCount >= 6 ? 102 : colCount === 5 ? 112 : 122);
      const colGap = colCount >= 6 ? 5 : 6;
      const rowGap = 5;
      const colStartX = p2x + rowHeaderW + 6;
      const availColsW = pw2 - rowHeaderW - 6 - (colCount - 1) * colGap;
      const totalWeight = mCols.reduce((acc, col) => acc + Math.max(0.4, num(col.weight, 1)), 0);
      const colXs = [];
      const colWs = [];
      let curX = colStartX;
      for (let ci = 0; ci < colCount; ci++) {
        const w = r2((availColsW * Math.max(0.4, num(mCols[ci].weight, 1))) / totalWeight);
        colXs.push(r2(curX));
        colWs.push(w);
        curX += w + colGap;
      }

      const colHeaderY = mainTop;
      const colHeaderH = 34;
      const gridStartY = colHeaderY + colHeaderH + 6;
      const cardH = r2((mainBot - gridStartY - (rowCount - 1) * rowGap) / rowCount);

      // Column headers
      const headBg = T.ink ? "#f4f4f4" : T.dark ? colorMix(T.panel, T.paper, 0.35) : T.panelAlt;
      scene.rect(p2x, colHeaderY, rowHeaderW, colHeaderH, {
        rx: 2.5,
        fill: headBg,
        stroke: T.trim,
        sw: 0.75,
        strokeOp: T.ink ? 0.8 : 0.48,
        layer: "bands",
      });
      const rht = fitText(String(matrix.rowHeaderTitle || "DOMAIN").toUpperCase(), rowHeaderW - 8, 9.2, 7.6, { ls: 0.9 });
      scene.text(rht.text, p2x + rowHeaderW * 0.5, colHeaderY + 14.5, {
        size: rht.size,
        ls: 0.9,
        fill: T.trim,
        layer: "titles",
      });
      if (matrix.rowHeaderSub) {
        const rhs = fitText(matrix.rowHeaderSub, rowHeaderW - 8, 8.6, 7.2, { italic: true });
        scene.text(rhs.text, p2x + rowHeaderW * 0.5, colHeaderY + 26.8, {
          size: rhs.size,
          italic: true,
          fill: T.muted,
          layer: "titles",
        });
      }

      for (let ci = 0; ci < colCount; ci++) {
        const col = mCols[ci];
        const x = colXs[ci];
        const w = colWs[ci];
        scene.rect(x, colHeaderY, w, colHeaderH, {
          rx: 2.5,
          fill: headBg,
          stroke: T.trim,
          sw: 0.75,
          strokeOp: T.ink ? 0.8 : 0.48,
          layer: "bands",
        });
        const ct = fitText(String(col.title || "").toUpperCase(), w - 8, 9.4, 7.4, { ls: 0.8 });
        scene.text(ct.text, x + w * 0.5, colHeaderY + 14.5, {
          size: ct.size,
          ls: 0.8,
          fill: T.pen,
          layer: "titles",
        });
        if (col.sub) {
          const cs = fitText(col.sub, w - 8, 8.6, 7.0, { italic: true });
          scene.text(cs.text, x + w * 0.5, colHeaderY + 26.8, {
            size: cs.size,
            italic: true,
            fill: T.ink ? "#444444" : T.dark ? colorMix(T.trim, T.muted, 0.45) : T.muted,
            layer: "titles",
          });
        }
      }

      // Queue corner medallions so they always draw cleanly above card rims
      const pendingMedallions = [];

      for (let ri = 0; ri < rowCount; ri++) {
        const row = mRows[ri];
        const ry = r2(gridStartY + ri * (cardH + rowGap));
        const rCol = accentStroke(row.color || T.trim);
        const rSubCol = accentInk(row.color || T.trim);
        const rowIdStr = String(row.id || `row_${ri}`);
        const rowAlpha = entityAlpha(rowIdStr);
        const rowSynced = isDynamic && rowAlpha >= 0.99 && (focalId || dynLens || dynConduits);

        scene.withAlpha(rowAlpha, () => {
          const rowBg = T.ink
            ? ri % 2 === 0
              ? "#ffffff"
              : "#f7f7f7"
            : T.dark
              ? ri % 2 === 0
                ? T.panel
                : colorMix(T.panel, T.paper, 0.35)
              : ri % 2 === 0
                ? T.panel
                : colorMix(T.panel, T.panelAlt, 0.55);

          // Row header plaque
          scene.rect(p2x, ry, rowHeaderW, cardH, {
            rx: 2.5,
            fill: rowBg,
            stroke: rowSynced && focalId === rowIdStr ? (T.ink ? T.pen : T.highlight) : rCol,
            sw: rowSynced ? 1.55 : 1.05,
            strokeOp: T.ink ? 0.9 : 0.78,
            layer: "nodes",
          });
          scene.rect(p2x, ry, 4.5, cardH, { rx: 1.5, fill: rCol, layer: "nodes" });

          const rhAvail = rowHeaderW - 16;
          const hasPrefix = Boolean(row.prefix);
          const hasTag = Boolean(row.highlightTag);
          if (hasPrefix) {
            const pf = fitText(row.prefix, rhAvail, 8.8, 7.2, { italic: true });
            scene.text(pf.text, p2x + 10, ry + 17.5, {
              size: pf.size,
              italic: true,
              fill: T.muted,
              anchor: "start",
              layer: "labels",
            });
          }
          const nameY = hasPrefix ? ry + 35.5 : ry + 26;
          const nf = fitText(String(row.name || ""), rhAvail * 0.88, 12.2, 8.8, { ls: 0.75 });
          scene.text(nf.text, p2x + 10, nameY, {
            size: nf.size,
            ls: 0.75,
            fill: T.pen,
            anchor: "start",
            layer: "labels",
          });
          const ruleY = nameY + 7;
          scene.line(p2x + 10, ruleY, p2x + rowHeaderW - 8, ruleY, {
            stroke: rCol,
            sw: 0.65,
            opacity: 0.55,
            layer: "ornaments",
          });
          if (row.sub) {
            const sf = fitText(row.sub, rhAvail, 8.7, 7.1, { italic: true });
            scene.text(sf.text, p2x + 10, ruleY + 12.5, {
              size: sf.size,
              italic: true,
              fill: rSubCol,
              anchor: "start",
              layer: "labels",
            });
          }
          if (hasTag) {
            const tagY = Math.min(ry + cardH - 6.5, ruleY + 25.5);
            drawGlyph(scene, "star", p2x + 13.5, tagY - 3, 3.3, T.ink ? "#121212" : T.trim, T.trim, "ornaments");
            const tf = fitText(String(row.highlightTag).toUpperCase(), rhAvail - 10, 8.0, 6.8, { ls: 0.35 });
            scene.text(tf.text, p2x + 19.5, tagY, {
              size: tf.size,
              ls: 0.35,
              fill: T.trim,
              anchor: "start",
              layer: "labels",
            });
          }

          scene.hit({
            id: row.id || `row_${ri}`,
            shape: "rect",
            x: p2x,
            y: ry,
            w: rowHeaderW,
            h: cardH,
            rx: 2.5,
            title: row.prefix ? `${row.prefix} ${row.name}` : row.name || `Row ${ri + 1}`,
            subtitle: row.sub || "",
            badges: row.badges || (row.highlightTag ? [row.highlightTag] : []),
            note: row.note || "",
            color: rCol,
            relatedIds: row.relatedIds || [],
            meta: { kind: "matrix-row", action: "trace", entityId: rowIdStr },
          });

          // Row cells
          const cellsObj = row.cells || {};
          for (let ci = 0; ci < colCount; ci++) {
            const col = mCols[ci];
            const cxCard = colXs[ci];
            const cw = colWs[ci];
            const midX = r2(cxCard + cw * 0.5);
            const cell = cellsObj[col.id] || { state: "none" };
            const state = String(cell.state || "occupied");

            if (state === "none") {
              const noneBg = T.ink ? "#fcfcfc" : T.dark ? colorMix(T.paper, "#060b12", 0.5) : colorMix(T.paper, T.panelAlt, 0.55);
              scene.rect(cxCard, ry, cw, cardH, {
                rx: 2.5,
                fill: noneBg,
                stroke: T.ink ? "#b8b8b8" : T.border,
                sw: 0.65,
                strokeOp: T.ink ? 0.9 : 0.45,
                layer: "nodes",
              });
              scene.line(midX - 9, ry + cardH * 0.5, midX + 9, ry + cardH * 0.5, {
                stroke: T.muted,
                sw: 1.1,
                opacity: 0.55,
                layer: "ornaments",
              });
              continue;
            }

            if (state === "vacant") {
              const vacBg = T.ink ? "#ffffff" : T.dark ? colorMix(T.paper, T.panel, 0.4) : colorMix(T.paper, T.panel, 0.55);
              scene.rect(cxCard, ry, cw, cardH, {
                rx: 2.5,
                fill: vacBg,
                stroke: T.ink ? "#666666" : T.border,
                sw: 0.95,
                dash: [3.4, 2.4],
                opacity: T.ink ? 0.9 : 0.82,
                layer: "nodes",
              });
              const hasBadge = Boolean(cell.badge);
              if (hasBadge) {
                const bf = fitText(cell.badge, cw - 10, 8.2, 6.8, { ls: 0.15 });
                scene.text(bf.text, midX, ry + 14.5, { size: bf.size, ls: 0.15, fill: T.muted, layer: "labels" });
              }
              const vLbl = Array.isArray(cell.label) ? cell.label[0] : cell.label || "[Vacant]";
              const vf = fitText(vLbl, cw - 10, 9.5, 7.6, { italic: true });
              scene.text(vf.text, midX, ry + (hasBadge ? 37 : 34), {
                size: vf.size,
                italic: true,
                fill: T.muted,
                layer: "labels",
              });
              if (cell.sub) {
                const sf = fitText(cell.sub, cw - 10, 8.6, 7.0, { italic: true });
                scene.text(sf.text, midX, ry + (hasBadge ? 55 : 51), {
                  size: sf.size,
                  italic: true,
                  fill: T.muted,
                  opacity: 0.85,
                  layer: "labels",
                });
              }
              if (cell.note || cell.sub) {
                scene.hit({
                  id: `${row.id}_${col.id}`,
                  shape: "rect",
                  x: cxCard,
                  y: ry,
                  w: cw,
                  h: cardH,
                  rx: 2.5,
                  title: `${row.name} · ${cell.badge || col.title}`,
                  subtitle: `${vLbl}${cell.sub ? " — " + cell.sub : ""}`,
                  badges: ["Vacant"],
                  note: cell.note || row.note || cell.sub,
                  color: T.muted,
                  relatedIds: cell.relatedIds || row.relatedIds || [],
                  meta: { kind: "matrix-row", action: "trace", entityId: rowIdStr },
                });
              }
              continue;
            }

            // Active card states: occupied | turnover | contested | anomaly
            const isTurn = state === "turnover";
            const isCont = state === "contested";
            const isAnom = state === "anomaly";
            const hasCornerSeal = isTurn || isCont || isAnom;

            const cardBg = T.ink
              ? isAnom
                ? "#f5f5f5"
                : "#ffffff"
              : T.dark
                ? isTurn
                  ? colorMix(T.panel, "#3c2856", 0.34)
                  : isCont
                    ? colorMix(T.panel, "#3b2c19", 0.32)
                    : isAnom
                      ? colorMix(T.panel, "#3b1720", 0.38)
                      : T.panel
                : isTurn
                  ? colorMix(T.panel, T.highlight, 0.12)
                  : isCont
                    ? colorMix(T.panel, "#c47d2b", 0.1)
                    : isAnom
                      ? colorMix(T.panel, T.accent, 0.11)
                      : T.panel;

            const borderCol = T.ink
              ? isTurn || isAnom
                ? "#121212"
                : isCont
                  ? "#333333"
                  : "#262626"
              : isTurn
                ? T.trim
                : isCont
                  ? T.adapt("#e5a657", "stroke")
                  : isAnom
                    ? T.accent
                    : rCol;

            const innerRimCol = T.ink
              ? "#555555"
              : isTurn
                ? T.accent
                : isAnom
                  ? T.accent
                  : borderCol;

            scene.rect(cxCard, ry, cw, cardH, {
              rx: 2.5,
              fill: cardBg,
              stroke: borderCol,
              sw: isTurn || isAnom ? 1.35 : 1.05,
              dash: isCont ? [4.5, 2.2] : undefined,
              layer: "nodes",
            });
            if (isAnom) {
              scene.rect(cxCard, ry, cw, cardH, { rx: 2.5, fill: hatchPat, stroke: "none", layer: "nodes" });
            }
            scene.rect(cxCard + 2.6, ry + 2.6, cw - 5.2, cardH - 5.2, {
              rx: 1.4,
              fill: "none",
              stroke: innerRimCol,
              sw: 0.45,
              opacity: isTurn || isAnom ? 0.62 : 0.34,
              layer: "nodes",
            });

            if (hasCornerSeal) {
              pendingMedallions.push({ state, x: r2(cxCard + cw - 1.0), y: r2(ry + 1.0), alpha: rowAlpha });
            } else {
              scene.circle(cxCard + 6.2, ry + 6.2, 1.1, { fill: rCol, opacity: 0.72, layer: "ornaments" });
              scene.circle(cxCard + cw - 6.2, ry + cardH - 6.2, 1.1, { fill: rCol, opacity: 0.72, layer: "ornaments" });
            }

            // Optional top badge inside card
            const hasBadge = Boolean(cell.badge);
            if (hasBadge) {
              const bx = hasCornerSeal ? r2(cxCard + 5.5) : midX;
              const bAnchor = hasCornerSeal ? "start" : "middle";
              const availBadgeW = hasCornerSeal ? cw - 16 : cw - 10;
              const bf = fitText(String(cell.badge).toUpperCase(), availBadgeW, 8.3, 6.7, { ls: 0.2 });
              scene.text(bf.text, bx, ry + 14.5, {
                size: bf.size,
                ls: bf.size <= 7.2 ? 0 : 0.2,
                fill: T.ink ? "#121212" : isAnom ? T.accent : T.trim,
                anchor: bAnchor,
                layer: "labels",
              });
              scene.line(cxCard + 6, ry + 18.8, cxCard + cw - (hasCornerSeal ? 10 : 6), ry + 18.8, {
                stroke: borderCol,
                sw: 0.45,
                opacity: 0.42,
                layer: "ornaments",
              });
            }

            // Card primary body: supports transition [from, to] OR multi-line label
            const innerW = cw - 9;
            const bodyTop = hasBadge ? ry + 21 : ry + 6;
            const bodyBot = ry + cardH - 5;
            const bodyH = bodyBot - bodyTop;
            const subColor = T.ink ? "#3a3a3a" : T.dark ? colorMix(T.pen, T.muted, 0.55) : T.muted;
            const turnHiColor = T.ink ? "#121212" : T.dark ? colorMix(T.trim, "#fff4d4", 0.45) : T.trim;

            if (Array.isArray(cell.transition) && cell.transition.length >= 2) {
              const fromStr = String(cell.transition[0]);
              const toStr = String(cell.transition[1]);
              const hasSub = Boolean(cell.sub);
              const y1 = hasBadge ? ry + 32 : ry + 24.5;
              const y2 = y1 + 14.5;
              const ySub = hasBadge ? ry + cardH - 9.5 : ry + cardH - 12.5;

              const fFrom = fitText(fromStr, innerW - 18, 9.6, 7.4);
              const fromW = estWidth(fFrom.text, fFrom.size) * 1.07;
              const arrowGap = 6.2;
              const arrowW = 8.5;
              const groupStart = midX - (fromW + arrowGap + arrowW) * 0.5;
              scene.text(fFrom.text, groupStart, y1, {
                size: fFrom.size,
                fill: T.pen,
                anchor: "start",
                layer: "labels",
              });
              drawGlyph(
                scene,
                "arrowRight",
                groupStart + fromW + arrowGap + arrowW * 0.45,
                y1 - fFrom.size * 0.31,
                5.0,
                turnHiColor,
                turnHiColor,
                "labels",
              );

              const fTo = fitText(toStr, innerW, 9.9, 7.4);
              scene.text(fTo.text, midX, y2, { size: fTo.size, fill: turnHiColor, layer: "labels" });

              if (hasSub) {
                const fs = fitText(cell.sub, innerW, 8.5, 6.9, { italic: true });
                scene.text(fs.text, midX, ySub, { size: fs.size, italic: true, fill: subColor, layer: "labels" });
              }
            } else {
              let lines;
              if (Array.isArray(cell.label)) {
                lines = cell.label.map((s) => String(s));
              } else {
                const raw = String(cell.label || "");
                const maxL = cell.sub ? 2 : 3;
                lines = wrapText(raw, innerW, cw >= 110 ? 9.8 : 9.6, { maxLines: maxL });
              }
              const subLines = cell.sub
                ? Array.isArray(cell.sub)
                  ? cell.sub
                  : wrapText(String(cell.sub), innerW, 8.5, { italic: true, maxLines: lines.length <= 1 && cw >= 110 ? 2 : 1 })
                : [];

              const lineH = lines.length >= 3 ? 11.4 : 12.8;
              const subH = subLines.length ? subLines.length * 10.5 + 3.5 : 0;
              const totalContentH = lines.length * lineH + subH;
              const startY = bodyTop + Math.max(9.5, (bodyH - totalContentH) * 0.5 + 9.2);

              for (let li = 0; li < lines.length; li++) {
                const baseSz = cw >= 110 ? 9.9 : 9.8;
                const f = fitText(lines[li], innerW, baseSz, 7.4);
                const anomHi = T.ink ? "#121212" : T.dark ? colorMix(T.accent, "#ffe4e0", 0.42) : T.accent;
                const lFill = isAnom && li === 0 ? anomHi : T.pen;
                scene.text(f.text, midX, startY + li * lineH, { size: f.size, fill: lFill, layer: "labels" });
              }
              const subStartY = startY + lines.length * lineH + 2.5;
              for (let si = 0; si < subLines.length; si++) {
                const f = fitText(subLines[si], innerW, 8.6, 6.9, { italic: true });
                scene.text(f.text, midX, subStartY + si * 10.5, {
                  size: f.size,
                  italic: true,
                  fill: subColor,
                  layer: "labels",
                });
              }
            }

            const titleTxt = Array.isArray(cell.transition)
              ? `${cell.transition[0]} -> ${cell.transition[1]}`
              : Array.isArray(cell.label)
                ? cell.label.join(" ")
                : String(cell.label || col.title);
            scene.hit({
              id: `${row.id}_${col.id}`,
              shape: "rect",
              x: cxCard,
              y: ry,
              w: cw,
              h: cardH,
              rx: 2.5,
              title: `${row.name} · ${cell.badge || col.title}`,
              subtitle: titleTxt + (cell.sub ? ` (${Array.isArray(cell.sub) ? cell.sub.join(" ") : cell.sub})` : ""),
              badges: cell.badges || [state === "occupied" ? col.title : state.charAt(0).toUpperCase() + state.slice(1)],
              note: cell.note || row.note || "",
              color: borderCol,
              relatedIds: cell.relatedIds || row.relatedIds || [],
              meta: { kind: "matrix-row", action: "trace", entityId: rowIdStr },
            });
          }
        });
      }

      // Draw queued corner medallions cleanly above all cards
      for (const m of pendingMedallions) {
        scene.withAlpha(m.alpha ?? 1, () => {
          drawStateMedallion(scene, m.state, m.x, m.y, T, "ornaments");
        });
      }
    }

    // 8. RIGHT BOTTOM FOOTER STRIP (Unaligned Cards / Key Artifacts & Anomalies)
    const fStrip = matrix.footerStrip || null;
    if (fStrip && hasBottomStrip) {
      const stripBg = T.ink ? "#ffffff" : T.dark ? colorMix(T.paper, "#070e16", 0.5) : T.panel;
      scene.rect(p2x, stripY, pw2, stripH, {
        rx: 3,
        fill: stripBg,
        fillOp: T.ink ? 1 : 0.9,
        stroke: T.trim,
        sw: 0.9,
        strokeOp: T.ink ? 0.85 : 0.58,
        layer: "bands",
      });
      const ftFit = fitText(String(fStrip.title || "UNALIGNED & KEY ARTIFACTS").toUpperCase(), pw2 - 24, 9.0, 7.6, {
        ls: 1.4,
      });
      scene.text(ftFit.text, p2x + 12, stripY + 15.5, {
        size: ftFit.size,
        ls: 1.4,
        fill: T.trim,
        anchor: "start",
        layer: "titles",
      });
      scene.line(p2x + 12, stripY + 21, p2x + pw2 - 12, stripY + 21, {
        stroke: T.trim,
        sw: 0.5,
        opacity: 0.35,
        layer: "ornaments",
      });

      const items = Array.isArray(fStrip.items) ? fStrip.items : [];
      if (items.length) {
        const uPad = 10;
        const uGap = 7;
        const uW = r2((pw2 - uPad * 2 - (items.length - 1) * uGap) / items.length);
        const uY = stripY + 26;
        const uH = stripH - 33;

        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          const ux = r2(p2x + uPad + i * (uW + uGap));
          const umx = r2(ux + uW * 0.5);
          const hl = Boolean(it.highlight);
          const itId = String(it.id || `footer_${i}`);
          const itAlpha = entityAlpha(itId);
          const uFill = T.ink
            ? hl
              ? "#f3f3f3"
              : "#ffffff"
            : T.dark
              ? hl
                ? colorMix(T.panel, "#362a16", 0.5)
                : T.panel
              : hl
                ? colorMix(T.panel, T.highlight, 0.16)
                : T.panelAlt;
          const uStroke = T.ink ? "#121212" : hl ? T.trim : T.stroke(it.color || T.border);
          const glyphCol = T.ink ? "#121212" : hl ? T.trim : T.stroke(it.color || T.trim);

          scene.withAlpha(itAlpha, () => {
            scene.rect(ux, uY, uW, uH, {
              rx: 2.5,
              fill: uFill,
              stroke: focalId === itId ? (T.ink ? T.pen : T.highlight) : uStroke,
              sw: focalId === itId ? 1.85 : hl ? 1.4 : 0.95,
              layer: "nodes",
            });
            if (hl) {
              scene.rect(ux + 2.4, uY + 2.4, uW - 4.8, uH - 4.8, {
                rx: 1.4,
                fill: "none",
                stroke: T.trim,
                sw: 0.55,
                opacity: 0.65,
                layer: "nodes",
              });
            }

            drawGlyph(scene, it.glyph || "orb", umx, uY + 13.5, 6.2, glyphCol, glyphCol, "ornaments");
            const cf = fitText(String(it.card || "").toUpperCase(), uW - 8, 8.6, 6.9, { ls: 0.3 });
            scene.text(cf.text, umx, uY + 30.5, {
              size: cf.size,
              ls: 0.3,
              fill: T.ink ? "#121212" : hl ? T.trim : T.text(it.color || T.trim),
              layer: "labels",
            });
            const of = fitText(String(it.occupant || ""), uW - 8, 9.7, 7.5);
            scene.text(of.text, umx, uY + 44.5, { size: of.size, fill: T.pen, layer: "labels" });
            if (it.sub) {
              const sf = fitText(String(it.sub), uW - 8, 8.5, 6.9, { italic: true });
              scene.text(sf.text, umx, uY + 57.5, {
                size: sf.size,
                italic: true,
                fill: hl && T.dark ? colorMix(T.trim, T.pen, 0.4) : T.muted,
                layer: "labels",
              });
            }
          });

          scene.hit({
            id: it.id || `footer_${i}`,
            shape: "rect",
            x: ux,
            y: uY,
            w: uW,
            h: uH,
            rx: 2.5,
            title: `${it.card || ""}${it.occupant ? " — " + it.occupant : ""}`,
            subtitle: it.sub || "",
            badges: hl ? ["Key Arbiter / Anomaly"] : ["Unaligned"],
            note: it.note || "",
            color: glyphCol,
            relatedIds: it.relatedIds || [],
            meta: { kind: "footer-item", action: "trace", entityId: itId },
          });
        }
      }
    }

    // ───────────────────────── BOTTOM DATA-DRIVEN LEGEND BAR ─────────────────────────
    if (legendH > 0) {
      const sections = spec.legend;
      const legBg = T.ink ? "#ffffff" : T.dark ? colorMix(T.paper, "#060c13", 0.55) : T.panel;
      scene.rect(padX, legendY, totalW, legendH, {
        rx: 3,
        fill: legBg,
        fillOp: T.ink ? 1 : 0.92,
        stroke: T.trim,
        sw: 0.85,
        strokeOp: T.ink ? 0.85 : 0.56,
        layer: "legend",
      });

      const secTotalW = sections.reduce((acc, s) => acc + Math.max(0.5, num(s.weight, 1)), 0);
      let sx = padX;
      for (let si = 0; si < sections.length; si++) {
        const sec = sections[si];
        const sw = r2((totalW * Math.max(0.5, num(sec.weight, 1))) / secTotalW);
        if (si > 0) {
          scene.line(sx, legendY + 8, sx, legendY + legendH - 8, {
            stroke: T.trim,
            sw: 0.55,
            opacity: 0.36,
            layer: "legend",
          });
        }
        const stFit = fitText(String(sec.title || "").toUpperCase(), sw - 24, 8.8, 7.4, { ls: 1.3 });
        scene.text(stFit.text, sx + 12, legendY + 15, {
          size: stFit.size,
          ls: 1.3,
          fill: T.trim,
          anchor: "start",
          layer: "legend",
        });

        const items = Array.isArray(sec.items) ? sec.items : [];
        const perRow = Math.ceil(items.length / 2);
        const colW = (sw - 24) / Math.max(1, perRow);
        for (let ii = 0; ii < items.length; ii++) {
          const it = items[ii];
          const rowIdx = ii < perRow ? 0 : 1;
          const colIdx = rowIdx === 0 ? ii : ii - perRow;
          const ix = r2(sx + 12 + colIdx * colW);
          const iy = legendY + (rowIdx === 0 ? 30 : 45);
          const swCol = T.stroke(it.color || T.trim);
          const swKind = String(it.swatch || "line");
          let lblOffset = 28;

          if (swKind === "line") {
            scene.line(ix, iy - 2.5, ix + 20, iy - 2.5, { stroke: swCol, sw: 1.85, layer: "legend" });
            scene.circle(ix + 1, iy - 2.5, 2.0, { fill: swCol, layer: "legend" });
            lblOffset = 26;
          } else if (swKind === "dashed") {
            scene.line(ix, iy - 2.5, ix + 20, iy - 2.5, { stroke: swCol, sw: 1.75, dash: [4.8, 2.2], layer: "legend" });
            lblOffset = 26;
          } else if (swKind === "dotted") {
            scene.line(ix, iy - 2.5, ix + 20, iy - 2.5, { stroke: swCol, sw: 1.4, dash: [2, 2.8], layer: "legend" });
            lblOffset = 26;
          } else if (swKind === "zigzag") {
            const zd = `M${ix} ${r2(iy - 2.5)} L${r2(ix + 6)} ${r2(iy - 5)} L${r2(ix + 13)} ${r2(iy)} L${r2(ix + 20)} ${r2(iy - 2.5)}`;
            scene.path(zd, { stroke: swCol, sw: 1.55, dash: [4, 1.8], layer: "legend" });
            lblOffset = 26;
          } else if (swKind === "diamond") {
            drawGlyph(scene, "diamond", ix + 6, iy - 2.5, 4.8, swCol, T.panel, "legend");
            lblOffset = 17;
          } else if (swKind === "card-occupied") {
            scene.rect(ix, iy - 8, 15, 10.5, { rx: 1.5, fill: T.panel, stroke: swCol, sw: 1.05, layer: "legend" });
            lblOffset = 21;
          } else if (swKind === "card-turnover") {
            drawStateMedallion(scene, "turnover", ix + 6, iy - 2.5, T, "legend");
            lblOffset = 17;
          } else if (swKind === "card-contested") {
            drawStateMedallion(scene, "contested", ix + 6, iy - 2.5, T, "legend");
            lblOffset = 17;
          } else if (swKind === "card-anomaly") {
            drawStateMedallion(scene, "anomaly", ix + 6, iy - 2.5, T, "legend");
            lblOffset = 17;
          } else if (swKind === "card-vacant") {
            scene.rect(ix, iy - 8, 15, 10.5, { rx: 1.5, fill: T.paper, stroke: T.muted, sw: 0.9, dash: [2.8, 1.8], layer: "legend" });
            lblOffset = 21;
          } else if (swKind === "card-none") {
            scene.rect(ix, iy - 8, 15, 10.5, { rx: 1.5, fill: T.paper, stroke: T.border, sw: 0.7, layer: "legend" });
            scene.line(ix + 3.5, iy - 2.7, ix + 11.5, iy - 2.7, { stroke: T.muted, sw: 1.0, layer: "legend" });
            lblOffset = 21;
          } else if (swKind === "text") {
            lblOffset = 0;
          }

          const lf = fitText(String(it.label || ""), colW - lblOffset - 4, 8.9, 7.2, { italic: swKind === "text" });
          scene.text(lf.text, ix + lblOffset, iy, {
            size: lf.size,
            italic: swKind === "text",
            fill: rowIdx === 0 && swKind !== "text" ? T.pen : T.muted,
            anchor: "start",
            layer: "legend",
          });
        }
        sx += sw;
      }
    }

    // ───────────────────────── DYNAMIC HUD TELEMETRY & METADATA ─────────────────────────
    let readout = null;
    if (isDynamic) {
      if (focalId) {
        const focalLbl = labelById.get(focalId) || focalId;
        const upList = Array.from(upstreamSet).map((id) => labelById.get(id) || id);
        const downList = Array.from(downstreamSet).map((id) => labelById.get(id) || id);
        const syncedRows = mRowsPre
          .filter((r) => tracedNodes.has(String(r.id)))
          .map((r) => (r.prefix ? `${r.prefix} ${r.name}` : r.name || r.id));

        const sub = [
          upList.length ? `↑ ${upList.length} source${upList.length > 1 ? "s" : ""}` : "",
          downList.length ? `↓ ${downList.length} derived` : "",
          syncedRows.length ? `${syncedRows.length} matrix aligned` : "",
        ]
          .filter(Boolean)
          .join(" · ");

        scene.drawReadoutChip(p1x + pw1 * 0.5, mainTop + 14, `TRACE: ${focalLbl}`, sub || "Isolated entity", c, {
          color: T.highlight,
          minX: p1x + 6,
          maxX: p1x + pw1 - 6,
          layer: "hud",
        });

        readout = {
          title: focalLbl,
          subtitle: sub || "Power-Flow Trace",
          summary: `Trace: ${focalLbl}${sub ? " · " + sub : ""}`,
          metrics: [
            { label: "Upstream", value: upList.length ? upList.join(", ") : "Origin" },
            { label: "Downstream", value: downList.length ? downList.join(", ") : "Terminal" },
            ...(syncedRows.length ? [{ label: "Panel II", value: syncedRows.join(", ") }] : []),
          ],
        };
      } else {
        const parts = [];
        if (dynLens) parts.push(`Realm: ${labelById.get(dynLens) || dynLens}`);
        if (dynConduits) parts.push(`Conduits: ${Array.from(dynConduits).join(", ")}`);
        const summary = parts.join(" · ") || "Cosmology Filter Active";
        scene.drawReadoutChip(p1x + pw1 * 0.5, mainTop + 14, summary, "", c, {
          color: T.highlight,
          minX: p1x + 6,
          maxX: p1x + pw1 - 6,
          layer: "hud",
        });
        readout = {
          title: parts[0] || "Cosmology Lens",
          subtitle: parts.slice(1).join(" · "),
          summary,
          metrics: [
            ...(dynLens ? [{ label: "Realm Lens", value: labelById.get(dynLens) || dynLens }] : []),
            ...(dynConduits ? [{ label: "Conduit Layers", value: Array.from(dynConduits).join(", ") }] : []),
          ],
        };
      }
    }

    scene.setMeta({
      dynamicActive: isDynamic,
      readout,
      geometry: {
        archetype: "cosmology",
        cx,
        cy,
        R,
        rCore,
        p1x,
        pw1,
        mainTop,
        mainBot,
      },
    });
  }

  registry.register("cosmology", buildCosmology);
})();
