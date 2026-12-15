// Mythograph v3 Diagram Archetype 05: Faction & Polymorphic-Entity Evidence Board ("faction-board").
// Pure AtlasScene declarative vector renderer with 100% SVG/Canvas2D parity across Folio, Obsidian & Ink themes.
((sceneMod, registry) => {
  "use strict";

  const { W, H, num, r1, r2, polar, parseHex, colorMix, luminance, theme, estWidth, fitText, wrapText } = sceneMod;

  // Conservative Bold Cartographer width estimator (Cormorant Garamond 700 runs ~10% wider than default estWidth).
  function boldWidth(str, size, opts = {}) {
    return estWidth(str, size, opts) * (opts.italic ? 1.04 : 1.12);
  }

  function boldFit(str, maxW, size, minSize = 7.4, opts = {}) {
    const s = String(str ?? "");
    let sz = num(size, 12);
    const min = num(minSize, 7.4);
    while (sz > min && boldWidth(s, sz, opts) > maxW) {
      sz = Math.max(min, sz - 0.35);
    }
    if (boldWidth(s, sz, opts) <= maxW) return { size: r1(sz), text: s };
    return fitText(s, maxW * 0.9, sz, min, opts);
  }

  function toHex(rgb) {
    const ch = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
    return "#" + ch(rgb[0]) + ch(rgb[1]) + ch(rgb[2]);
  }

  // Hue-preserving luminance lift for Obsidian dark slate so every semantic color stays vivid & WCAG-legible.
  function liftForDark(hex, targetLum = 0.56) {
    const rgb = parseHex(hex);
    if (!rgb) return hex;
    const lum = luminance(hex);
    if (lum >= targetLum) return hex;
    const t = Math.min(0.72, Math.max(0.22, (targetLum - lum) / Math.max(0.15, 0.96 - lum)));
    const maxCh = Math.max(rgb[0], rgb[1], rgb[2], 1);
    const satBoost = [
      Math.min(255, Math.round(rgb[0] + (255 - rgb[0]) * t * (0.78 + 0.22 * (rgb[0] / maxCh)))),
      Math.min(255, Math.round(rgb[1] + (255 - rgb[1]) * t * (0.78 + 0.22 * (rgb[1] / maxCh)))),
      Math.min(255, Math.round(rgb[2] + (255 - rgb[2]) * t * (0.78 + 0.22 * (rgb[2] / maxCh)))),
    ];
    return toHex(satBoost);
  }

  function makePalette(T, c) {
    const inkRanks = ["#121212", "#262626", "#3b3b3b", "#505050", "#646464"];
    const inkCache = new Map();
    let inkSeq = 0;

    function inkTone(hex, darkMin = false) {
      const k = String(hex || "") + (darkMin ? "|d" : "");
      if (inkCache.has(k)) return inkCache.get(k);
      const val = darkMin ? inkRanks[inkSeq % 3] : inkRanks[inkSeq % inkRanks.length];
      inkSeq++;
      inkCache.set(k, val);
      return val;
    }

    function stroke(hex) {
      if (!hex) return T.pen;
      if (T.ink) return inkTone(hex, false);
      if (T.dark) return liftForDark(hex, 0.57);
      const lum = luminance(hex);
      return lum > 0.65 ? colorMix(hex, "#24180d", 0.35) : hex;
    }

    function headerBg(hex) {
      if (!hex) return T.ink ? "#1c1c1c" : T.dark ? "#203446" : T.pen;
      if (T.ink) return inkTone(hex, true);
      if (T.dark) {
        const lum = luminance(hex);
        const rich = lum < 0.24 ? liftForDark(hex, 0.30) : colorMix(hex, "#0d161f", 0.22);
        return rich;
      }
      const lum = luminance(hex);
      return lum > 0.48 ? colorMix(hex, "#221509", 0.26) : hex;
    }

    function headerFg() {
      return T.ink ? "#ffffff" : T.dark ? "#f6eedc" : "#fbf6ea";
    }

    function zoneWash(hex) {
      if (T.ink) return "#fafafa";
      if (T.dark) return colorMix(T.panel, liftForDark(hex, 0.52), 0.12);
      return hex;
    }

    function zoneHeaderFill(hex) {
      if (T.ink) return "#ececec";
      if (T.dark) return colorMix(T.panelAlt, liftForDark(hex, 0.52), 0.24);
      return hex;
    }

    function pillFill(hex, emphasis, isHyp) {
      if (T.ink) return emphasis ? "#f0f0f0" : "#ffffff";
      if (T.dark) {
        if (emphasis) return colorMix(T.panelAlt, liftForDark(hex, 0.60), 0.26);
        return isHyp ? colorMix(T.panel, T.paper, 0.25) : "#162432";
      }
      if (emphasis) return colorMix("#fdf8ea", hex || T.highlight, 0.14);
      return isHyp ? "#f7f0e2" : "#fdf9ef";
    }

    const card = T.ink ? "#ffffff" : T.dark ? T.panel : "#fbf6ea";
    const cardElevated = T.ink ? "#ffffff" : T.dark ? "#192938" : "#fdf9ef";
    const cardBorder = T.ink ? "#1c1c1c" : T.dark ? "#4b6880" : T.pen;
    const shadow = T.ink ? "#121212" : T.dark ? "#03070b" : T.pen;
    const shadowOp = T.ink ? 0.08 : T.dark ? 0.38 : 0.085;
    const sepia = T.ink ? "#3a3a3a" : T.dark ? "#c4d2de" : "#564331";
    const brass = T.ink ? "#2a2a2a" : T.dark ? T.trim : "#9c6d27";
    const brassLight = T.ink ? "#d8d8d8" : T.dark ? "#f0cf86" : "#d8b467";
    const grid = T.ink ? "#969696" : T.dark ? T.grid : "#b9a88c";
    const medallionFill = T.ink ? "#141414" : T.dark ? "#0a131c" : "#152f30";
    const medallionFg = T.ink ? "#ffffff" : T.dark ? "#f4ebd7" : "#f6efe0";
    const medallionGold = T.ink ? "#dcdcdc" : T.dark ? "#ecc674" : "#ddb86a";

    return {
      T,
      c,
      card,
      cardElevated,
      cardBorder,
      shadow,
      shadowOp,
      sepia,
      brass,
      brassLight,
      grid,
      medallionFill,
      medallionFg,
      medallionGold,
      stroke,
      headerBg,
      headerFg,
      zoneWash,
      zoneHeaderFill,
      pillFill,
    };
  }

  function chamferRectPath(x, y, w, h, cut = 6) {
    const k = Math.min(cut, w * 0.25, h * 0.25);
    return (
      `M${r2(x + k)} ${r2(y)}` +
      `L${r2(x + w - k)} ${r2(y)}` +
      `L${r2(x + w)} ${r2(y + k)}` +
      `L${r2(x + w)} ${r2(y + h - k)}` +
      `L${r2(x + w - k)} ${r2(y + h)}` +
      `L${r2(x + k)} ${r2(y + h)}` +
      `L${r2(x)} ${r2(y + h - k)}` +
      `L${r2(x)} ${r2(y + k)}Z`
    );
  }

  function chamferHeaderPath(x, y, w, hdrH, cut = 6) {
    const k = Math.min(cut, w * 0.25, hdrH * 0.5);
    return (
      `M${r2(x + k)} ${r2(y)}` +
      `L${r2(x + w - k)} ${r2(y)}` +
      `L${r2(x + w)} ${r2(y + k)}` +
      `L${r2(x + w)} ${r2(y + hdrH)}` +
      `L${r2(x)} ${r2(y + hdrH)}` +
      `L${r2(x)} ${r2(y + k)}Z`
    );
  }

  function roundedPolyline(pts, radius = 7, shortenEnd = 0) {
    if (!Array.isArray(pts) || pts.length < 2) return { d: "", end: [0, 0], angle: 0, mid: [0, 0] };
    const clean = pts.map((p) => [num(p[0], 0), num(p[1], 0)]);
    const lastIdx = clean.length - 1;
    const rawEnd = clean[lastIdx];
    const prevEnd = clean[lastIdx - 1];
    const edx = rawEnd[0] - prevEnd[0];
    const edy = rawEnd[1] - prevEnd[1];
    const elen = Math.hypot(edx, edy) || 1;
    const angle = Math.atan2(edy, edx);
    const trim = Math.min(shortenEnd, elen * 0.45);
    const drawPts = clean.map((p) => [p[0], p[1]]);
    if (trim > 0) {
      drawPts[lastIdx] = [rawEnd[0] - (edx / elen) * trim, rawEnd[1] - (edy / elen) * trim];
    }

    let d = `M${r2(drawPts[0][0])} ${r2(drawPts[0][1])}`;
    if (drawPts.length === 2) {
      d += ` L${r2(drawPts[1][0])} ${r2(drawPts[1][1])}`;
    } else {
      for (let i = 1; i < drawPts.length - 1; i++) {
        const p0 = drawPts[i - 1];
        const p1 = drawPts[i];
        const p2 = drawPts[i + 1];
        const dx1 = p1[0] - p0[0];
        const dy1 = p1[1] - p0[1];
        const dx2 = p2[0] - p1[0];
        const dy2 = p2[1] - p1[1];
        const l1 = Math.hypot(dx1, dy1) || 1;
        const l2 = Math.hypot(dx2, dy2) || 1;
        const rr = Math.min(radius, l1 * 0.4, l2 * 0.4);
        const ax = r2(p1[0] - (dx1 / l1) * rr);
        const ay = r2(p1[1] - (dy1 / l1) * rr);
        const bx = r2(p1[0] + (dx2 / l2) * rr);
        const by = r2(p1[1] + (dy2 / l2) * rr);
        d += ` L${ax} ${ay} Q${r2(p1[0])} ${r2(p1[1])} ${bx} ${by}`;
      }
      d += ` L${r2(drawPts[lastIdx][0])} ${r2(drawPts[lastIdx][1])}`;
    }
    const midIdx = Math.floor(clean.length / 2);
    const mid =
      clean.length === 2
        ? [(clean[0][0] + clean[1][0]) * 0.5, (clean[0][1] + clean[1][1]) * 0.5]
        : clean[midIdx];
    return { d, end: rawEnd, angle, mid };
  }

  // Pure inline vector arrowheads (zero SVG <marker> dependencies -> 100% Canvas2D + SVG parity).
  function drawTypedArrow(scene, x, y, angle, kind, color, bgFill, layer = "links") {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const pt = (lx, ly) => [r2(x + cos * lx - sin * ly), r2(y + sin * lx + cos * ly)];
    const pStr = (arr) => arr.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]} ${p[1]}`).join(" ");

    if (kind === "barbed") {
      const pts = [pt(0, 0), pt(-9.2, 4.1), pt(-6.6, 0), pt(-9.2, -4.1)];
      scene.path(pStr(pts) + " Z", { fill: color, stroke: "none", layer });
    } else if (kind === "chevron") {
      const pts = [pt(0, 0), pt(-8.6, 3.8), pt(-8.6, -3.8)];
      scene.path(pStr(pts) + " Z", { fill: color, stroke: "none", layer });
    } else if (kind === "needle") {
      const pts = [pt(0, 0), pt(-8.8, 3.4), pt(-6.4, 0), pt(-8.8, -3.4)];
      scene.path(pStr(pts) + " Z", { fill: bgFill, stroke: color, sw: 1.25, join: "round", layer });
    } else if (kind === "open") {
      const p1 = pt(-7.8, 3.7);
      const p0 = pt(-0.6, 0);
      const p2 = pt(-7.8, -3.7);
      scene.path(`M${p1[0]} ${p1[1]} L${p0[0]} ${p0[1]} L${p2[0]} ${p2[1]}`, {
        fill: "none",
        stroke: color,
        sw: 1.55,
        cap: "round",
        join: "round",
        layer,
      });
    } else if (kind === "diamond") {
      const pts = [pt(0, 0), pt(-4.8, 3.3), pt(-9.4, 0), pt(-4.8, -3.3)];
      scene.path(pStr(pts) + " Z", { fill: color, stroke: bgFill, sw: 0.7, layer });
    } else {
      const pts = [pt(0, 0), pt(-8.4, 3.6), pt(-8.4, -3.6)];
      scene.path(pStr(pts) + " Z", { fill: color, stroke: "none", layer });
    }
  }

  // Pure inline vector semantic glyphs (zero fragile Unicode symbols!).
  function drawVectorGlyph(scene, kind, x, y, r, fg, bg, layer = "labels") {
    const k = String(kind || "square").toLowerCase();
    const s = Math.max(2.2, num(r, 4));
    if (k === "square" || k === "violence" || k === "block") {
      const side = s * 1.45;
      scene.rect(x - side * 0.5, y - side * 0.5, side, side, { rx: 0.7, fill: fg, stroke: "none", layer });
    } else if (k === "dagger" || k === "diamond" || k === "murder") {
      scene.path(
        `M${r2(x)} ${r2(y - s * 1.15)} L${r2(x + s * 0.72)} ${r2(y)} L${r2(x)} ${r2(y + s * 1.15)} L${r2(x - s * 0.72)} ${r2(y)} Z`,
        { fill: fg, stroke: "none", layer },
      );
    } else if (k === "coin" || k === "custody" || k === "debt" || k === "money") {
      scene.circle(x, y, s * 1.05, { fill: bg, stroke: fg, sw: 1.15, layer });
      scene.line(x, y - s * 0.75, x, y + s * 0.75, { stroke: fg, sw: 1.1, cap: "round", layer });
      scene.path(
        `M${r2(x - s * 0.48)} ${r2(y - s * 0.25)} L${r2(x + s * 0.48)} ${r2(y - s * 0.25)} M${r2(x - s * 0.48)} ${r2(y + s * 0.25)} L${r2(x + s * 0.48)} ${r2(y + s * 0.25)}`,
        { fill: "none", stroke: fg, sw: 0.95, cap: "round", layer },
      );
    } else if (k === "eye" || k === "surveillance" || k === "target") {
      scene.circle(x, y, s * 1.05, { fill: bg, stroke: fg, sw: 1.15, layer });
      scene.circle(x, y, s * 0.44, { fill: fg, stroke: "none", layer });
    } else if (k === "link" || k === "proxy") {
      scene.circle(x - s * 0.38, y, s * 0.62, { fill: "none", stroke: fg, sw: 1.2, layer });
      scene.circle(x + s * 0.38, y, s * 0.62, { fill: "none", stroke: fg, sw: 1.2, layer });
    } else if (k === "weave" || k === "counter") {
      const d = s * 0.85;
      scene.path(
        `M${r2(x - d)} ${r2(y - d)} L${r2(x + d)} ${r2(y + d)} M${r2(x + d)} ${r2(y - d)} L${r2(x - d)} ${r2(y + d)}`,
        { fill: "none", stroke: fg, sw: 1.3, cap: "round", layer },
      );
      scene.circle(x, y, s * 0.32, { fill: fg, stroke: "none", layer });
    } else if (k === "star" || k === "magi" || k === "rivalry") {
      const o = s * 1.18;
      const m = s * 0.32;
      scene.path(
        `M${r2(x)} ${r2(y - o)} L${r2(x + m)} ${r2(y - m)} L${r2(x + o)} ${r2(y)} L${r2(x + m)} ${r2(y + m)} L${r2(x)} ${r2(y + o)} L${r2(x - m)} ${r2(y + m)} L${r2(x - o)} ${r2(y)} L${r2(x - m)} ${r2(y - m)} Z`,
        { fill: fg, stroke: "none", layer },
      );
    } else if (k === "question" || k === "hypothesis") {
      scene.text("?", x, y + s * 0.85, {
        size: Math.max(8.5, r1(s * 2.45)),
        weight: 700,
        fill: fg,
        anchor: "middle",
        layer,
      });
    } else {
      scene.circle(x, y, s * 0.78, { fill: fg, stroke: "none", layer });
    }
  }

  // Crisp numbered circular chain badge (pure vector circle + ASCII digit, zero Unicode circled digits).
  function drawStepDisc(scene, stepStr, x, y, r, fillCol, textCol, layer = "labels") {
    scene.circle(x, y, r, { fill: fillCol, stroke: "none", layer });
    scene.text(String(stepStr), x, y + r * 0.56, {
      size: Math.max(7.6, r1(r * 1.52)),
      weight: 700,
      fill: textCol,
      anchor: "middle",
      layer,
    });
  }

  // Minimalist engraved hub crest emblems (pure architectural vector geometry, zero clipart).
  function drawHubEmblem(scene, kind, cx, cy, col, layer = "ornaments") {
    const k = String(kind || "prism").toLowerCase();
    if (k === "fang" || k === "prism") {
      scene.path(
        `M${r2(cx - 9)} ${r2(cy - 6)} L${r2(cx - 3.5)} ${r2(cy + 8)} L${r2(cx)} ${r2(cy - 1)} L${r2(cx + 3.5)} ${r2(cy + 8)} L${r2(cx + 9)} ${r2(cy - 6)} L${r2(cx)} ${r2(cy - 10)} Z`,
        { fill: "none", stroke: col, sw: 1.1, join: "round", layer },
      );
      scene.path(
        `M${r2(cx - 4.5)} ${r2(cy - 5)} L${r2(cx - 2.4)} ${r2(cy + 3)} L${r2(cx)} ${r2(cy - 2)} L${r2(cx + 2.4)} ${r2(cy + 3)} L${r2(cx + 4.5)} ${r2(cy - 5)} Z`,
        { fill: col, opacity: 0.85, stroke: "none", layer },
      );
    } else if (k === "scales" || k === "coin" || k === "bank") {
      // Engraved sovereign bank scales & vault crest
      scene.line(cx, cy - 9.5, cx, cy + 7.5, { stroke: col, sw: 1.2, cap: "round", layer });
      scene.line(cx - 10, cy - 5, cx + 10, cy - 5, { stroke: col, sw: 1.15, cap: "round", layer });
      scene.line(cx - 4.5, cy + 7.5, cx + 4.5, cy + 7.5, { stroke: col, sw: 1.25, cap: "round", layer });
      scene.path(
        `M${r2(cx - 10)} ${r2(cy - 5)} L${r2(cx - 13)} ${r2(cy + 2)} L${r2(cx - 7)} ${r2(cy + 2)} Z` +
          ` M${r2(cx + 10)} ${r2(cy - 5)} L${r2(cx + 7)} ${r2(cy + 2)} L${r2(cx + 13)} ${r2(cy + 2)} Z`,
        { fill: col, fillOp: 0.35, stroke: col, sw: 0.95, join: "round", layer },
      );
      scene.path(
        `M${r2(cx)} ${r2(cy - 11.5)} L${r2(cx + 2.5)} ${r2(cy - 8.5)} L${r2(cx)} ${r2(cy - 5.5)} L${r2(cx - 2.5)} ${r2(cy - 8.5)} Z`,
        { fill: col, stroke: "none", layer },
      );
    } else if (k === "crown") {
      scene.path(
        `M${r2(cx - 9)} ${r2(cy + 5)} L${r2(cx - 10)} ${r2(cy - 4)} L${r2(cx - 4)} ${r2(cy)} L${r2(cx)} ${r2(cy - 7)} L${r2(cx + 4)} ${r2(cy)} L${r2(cx + 10)} ${r2(cy - 4)} L${r2(cx + 9)} ${r2(cy + 5)} Z`,
        { fill: col, fillOp: 0.3, stroke: col, sw: 1.1, join: "round", layer },
      );
    } else {
      scene.path(
        `M${r2(cx)} ${r2(cy - 8)} L${r2(cx + 8)} ${r2(cy)} L${r2(cx)} ${r2(cy + 8)} L${r2(cx - 8)} ${r2(cy)} Z`,
        { fill: "none", stroke: col, sw: 1.1, layer },
      );
      scene.circle(cx, cy, 2.4, { fill: col, stroke: "none", layer });
    }
  }

  function drawBackdropAndChrome(scene, P, hubCenter) {
    const { T } = P;
    scene.rect(0, 0, W, H, { fill: T.paper, layer: "bg" });
    if (!T.ink) {
      const bgGrad = scene.grad("fb_bg_vig", {
        kind: "radial",
        cx: W * 0.5,
        cy: H * 0.46,
        r: W * 0.64,
        stops: T.dark
          ? [
              { off: 0, color: colorMix(T.paper, "#1b3348", 0.45), op: 1 },
              { off: 0.72, color: T.paper, op: 1 },
              { off: 1, color: T.fade, op: 1 },
            ]
          : [
              { off: 0, color: colorMix(T.paper, "#fffdf6", 0.46), op: 1 },
              { off: 0.78, color: T.paper, op: 1 },
              { off: 1, color: colorMix(T.paper, T.fade, 0.14), op: 1 },
            ],
      });
      scene.rect(0, 0, W, H, { fill: bgGrad, layer: "bg" });
    }

    // Subtle archival border ticks along double neatline
    const tickOp = T.ink ? 0.18 : T.dark ? 0.22 : 0.18;
    for (let x = 16; x < 1384; x += 68) {
      const tw = Math.min(34, 1384 - x);
      scene.rect(x, 8.5, tw, 3.5, { fill: T.pen, opacity: tickOp, layer: "ornaments" });
      scene.rect(x, 948, tw, 3.5, { fill: T.pen, opacity: tickOp, layer: "ornaments" });
    }
    for (let y = 16; y < 944; y += 64) {
      const th = Math.min(32, 944 - y);
      scene.rect(8.5, y, 3.5, th, { fill: T.pen, opacity: tickOp, layer: "ornaments" });
      scene.rect(1388, y, 3.5, th, { fill: T.pen, opacity: tickOp, layer: "ornaments" });
    }

    // Outer double neatline & corner engraved finials
    scene.rect(8, 8, W - 16, H - 16, {
      fill: "none",
      stroke: T.pen,
      sw: 1.8,
      opacity: T.dark ? 0.62 : 0.86,
      layer: "ornaments",
    });
    scene.rect(13, 13, W - 26, H - 26, {
      fill: "none",
      stroke: P.brass,
      sw: 0.8,
      opacity: T.dark ? 0.6 : 0.68,
      layer: "ornaments",
    });
    const corners = [
      [13, 13, 1, 1],
      [W - 13, 13, -1, 1],
      [13, H - 13, 1, -1],
      [W - 13, H - 13, -1, -1],
    ];
    for (const [cx, cy, sx, sy] of corners) {
      scene.path(
        `M${cx} ${cy + sy * 16} L${cx + sx * 16} ${cy} M${cx} ${cy + sy * 8} L${cx + sx * 8} ${cy}`,
        { fill: "none", stroke: P.brass, sw: 0.9, opacity: 0.85, layer: "ornaments" },
      );
      scene.path(
        `M${cx + sx * 3} ${cy + sy * 3} L${cx + sx * 11} ${cy + sy * 6.5} L${cx + sx * 6.5} ${cy + sy * 11} Z`,
        { fill: P.brass, opacity: 0.82, layer: "ornaments" },
      );
    }

    // Drafting grid inside main evidence stage (y = 132..774)
    const gridOp = T.ink ? 0.16 : T.dark ? 0.24 : 0.30;
    for (let x = 100; x <= 1300; x += 100) {
      scene.line(x, 132, x, 774, { stroke: P.grid, sw: 0.45, dash: [2, 6], opacity: gridOp, layer: "grid" });
    }
    for (let y = 180; y <= 740; y += 80) {
      scene.line(28, y, 1372, y, { stroke: P.grid, sw: 0.45, dash: [2, 6], opacity: gridOp, layer: "grid" });
    }
    if (hubCenter) {
      const [hcx, hcy] = hubCenter;
      scene.line(28, hcy, 1372, hcy, { stroke: P.brass, sw: 0.65, dash: [6, 6], opacity: 0.26, layer: "grid" });
      scene.line(hcx, 158, hcx, 774, { stroke: P.brass, sw: 0.65, dash: [6, 6], opacity: 0.26, layer: "grid" });
    }
    const crosses = [
      [486, 152],
      [914, 152],
      [486, 758],
      [914, 758],
    ];
    for (const [rx, ry] of crosses) {
      scene.path(`M${rx - 5} ${ry} H${rx + 5} M${rx} ${ry - 5} V${ry + 5}`, {
        fill: "none",
        stroke: P.brass,
        sw: 0.7,
        opacity: 0.48,
        layer: "grid",
      });
    }
  }

  function drawHeaderAndLegend(scene, P, spec, geo, data, edgeTypes) {
    const { T } = P;
    const meta = spec.meta || {};
    const eyebrow = meta.eyebrow || geo?.kicker || "MYTHOGRAPH · ARCHIVAL EVIDENCE PLATE";
    const title = meta.title || data?.title || data?.name || "EVIDENCE BOARD";
    const subtitle = meta.subtitle || geo?.subtitle || "";
    const provenance = meta.provenance || geo?.edition || (data?.author ? data.author.toUpperCase() : "");

    // Left: Engraved Title Cartouche (x=28..532, y=24..118)
    const tx = 28;
    const ty = 24;
    const tw = 504;
    const th = 94;
    const tcx = tx + tw * 0.5;

    scene.rect(tx + 2, ty + 2, tw, th, { rx: 3, fill: P.shadow, opacity: P.shadowOp, layer: "ornaments" });
    scene.rect(tx, ty, tw, th, { rx: 3, fill: P.card, stroke: P.cardBorder, sw: 1.35, layer: "ornaments" });
    scene.rect(tx + 4.5, ty + 4.5, tw - 9, th - 9, {
      rx: 1.5,
      fill: "none",
      stroke: P.brass,
      sw: 0.7,
      opacity: 0.8,
      layer: "ornaments",
    });
    for (const [rx, ry] of [
      [tx + 10, ty + 10],
      [tx + tw - 10, ty + 10],
      [tx + 10, ty + th - 10],
      [tx + tw - 10, ty + th - 10],
    ]) {
      scene.circle(rx, ry, 1.6, { fill: P.brass, layer: "ornaments" });
    }

    const ebFit = fitText(eyebrow.toUpperCase(), tw - 44, 9.2, 7.6, { ls: 1.8 });
    scene.text(ebFit.text, tcx, ty + 17, {
      size: ebFit.size,
      ls: 1.8,
      fill: P.brass,
      anchor: "middle",
      layer: "titles",
    });

    const tiFit = fitText(title.toUpperCase(), tw - 44, 28, 17, { ls: 2.2 });
    scene.text(tiFit.text, tcx, ty + 44, {
      size: tiFit.size,
      ls: 2.2,
      fill: T.pen,
      anchor: "middle",
      layer: "titles",
    });

    // Filigree divider under title
    const dy = ty + 52.5;
    scene.path(
      `M${r2(tcx - 146)} ${dy} H${r2(tcx - 14)} L${tcx} ${dy - 3.6} L${r2(tcx + 14)} ${dy} H${r2(tcx + 146)}` +
        ` M${r2(tcx - 46)} ${dy} Q${r2(tcx - 18)} ${dy} ${r2(tcx - 13)} ${dy + 3.6} Q${r2(tcx - 8)} ${dy + 6.2} ${tcx} ${dy} Q${r2(tcx + 8)} ${dy + 6.2} ${r2(tcx + 13)} ${dy + 3.6} Q${r2(tcx + 18)} ${dy} ${r2(tcx + 46)} ${dy}`,
      { fill: "none", stroke: T.pen, sw: 0.85, opacity: 0.78, layer: "ornaments" },
    );
    scene.circle(tcx, dy, 2.3, { fill: P.brass, layer: "ornaments" });
    scene.circle(tcx - 146, dy, 1.5, { fill: T.pen, layer: "ornaments" });
    scene.circle(tcx + 146, dy, 1.5, { fill: T.pen, layer: "ornaments" });

    if (subtitle) {
      const subFit = fitText(subtitle, tw - 36, 11.6, 8.8, { italic: true });
      scene.text(subFit.text, tcx, ty + 70, {
        size: subFit.size,
        italic: true,
        fill: P.sepia,
        anchor: "middle",
        layer: "titles",
      });
    }
    if (provenance) {
      const provFit = fitText(provenance.toUpperCase(), tw - 36, 8.8, 7.4, { ls: 0.85 });
      scene.text(provFit.text, tcx, ty + 84.5, {
        size: provFit.size,
        ls: 0.85,
        fill: T.muted,
        anchor: "middle",
        layer: "titles",
      });
    }

    // Right: Two-Compartment Visual Key / Legend (x=544..1372, y=24..118)
    const lx = 544;
    const ly = 24;
    const lw = 828;
    const lh = 94;
    const manyEdges = edgeTypes.length > 4;
    const splitX = manyEdges ? 1022 : 972;

    scene.rect(lx + 2, ly + 2, lw, lh, { rx: 3, fill: P.shadow, opacity: P.shadowOp * 0.85, layer: "legend" });
    scene.rect(lx, ly, lw, lh, { rx: 3, fill: P.card, stroke: P.cardBorder, sw: 1.15, layer: "legend" });
    scene.rect(lx + 4, ly + 4, lw - 8, lh - 8, {
      rx: 1.5,
      fill: "none",
      stroke: P.brass,
      sw: 0.55,
      opacity: 0.62,
      layer: "legend",
    });
    scene.line(splitX, ly + 8, splitX, ly + lh - 8, { stroke: P.grid, sw: 0.85, layer: "legend" });

    const edgeKeyTitle = spec.legend?.edgeKeyTitle || "EVIDENCE EDGE KEY · TYPED RELATIONS";
    scene.text(edgeKeyTitle.toUpperCase(), lx + 14, ly + 15.5, {
      size: 9.1,
      ls: 1.5,
      fill: T.pen,
      anchor: "start",
      layer: "legend",
    });

    const cols = manyEdges ? 3 : 2;
    const innerLeftW = splitX - lx - 22;
    const colW = innerLeftW / cols;
    const lineLen = manyEdges ? 28 : 35;

    edgeTypes.forEach((et, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const sx = lx + 14 + col * colW;
      const sy = ly + 35 + row * 33;
      const colStroke = P.stroke(et.stroke || et.color);
      const textMaxW = colW - lineLen - 12;

      scene.line(sx, sy, sx + lineLen - 2, sy, {
        stroke: colStroke,
        sw: 2.05,
        dash: et.dash || null,
        cap: "round",
        layer: "legend",
      });
      drawTypedArrow(scene, sx + lineLen, sy, 0, et.arrow || "chevron", colStroke, P.card, "legend");
      scene.circle(sx + lineLen * 0.36, sy, 5.8, { fill: P.card, stroke: colStroke, sw: 1.1, layer: "legend" });
      drawVectorGlyph(scene, et.glyph || et.id, sx + lineLen * 0.36, sy, 3.2, colStroke, P.card, "legend");

      const lblFit = fitText(et.label, textMaxW, manyEdges ? 9.8 : 10.6, 8.2);
      scene.text(lblFit.text, sx + lineLen + 8, sy - 1.5, {
        size: lblFit.size,
        fill: colStroke,
        anchor: "start",
        layer: "legend",
      });
      if (et.desc) {
        const descFit = fitText(et.desc, textMaxW, manyEdges ? 8.8 : 9.3, 7.6, { italic: true });
        scene.text(descFit.text, sx + lineLen + 8, sy + 10.5, {
          size: descFit.size,
          italic: true,
          fill: P.sepia,
          anchor: "start",
          layer: "legend",
        });
      }
    });

    // If 5 edge types in a 3x2 grid, fill slot 6 cleanly with print/epistemic key note
    if (edgeTypes.length === 5) {
      const sx = lx + 14 + 2 * colW;
      const sy = ly + 35 + 33;
      const slotW = colW - 8;
      scene.rect(sx, sy - 12, slotW, 25, {
        rx: 2.5,
        fill: T.ink ? "#f4f4f4" : T.dark ? T.panelAlt : "#f5ecda",
        stroke: P.grid,
        sw: 0.75,
        dash: [2.5, 2],
        layer: "legend",
      });
      const n1 = fitText("Ink & Colorblind Safe", slotW - 10, 8.8, 7.5);
      const n2 = fitText("Dash + icon + tip", slotW - 10, 8.2, 7.2, { italic: true });
      scene.text(n1.text, sx + slotW * 0.5, sy - 1.5, { size: n1.size, fill: T.pen, anchor: "middle", layer: "legend" });
      scene.text(n2.text, sx + slotW * 0.5, sy + 9.2, {
        size: n2.size,
        italic: true,
        fill: T.muted,
        anchor: "middle",
        layer: "legend",
      });
    }

    // Right Compartment: Epistemic Status & Entity Grammar
    const gx = splitX + 14;
    const gw = lx + lw - gx - 12;
    const grammar = spec.legend?.grammar || {};
    const gramTitle = grammar.title || "EPISTEMIC STATUS & ENTITY GRAMMAR";
    const gtFit = fitText(gramTitle.toUpperCase(), gw, 9.1, 7.8, { ls: 1.35 });
    scene.text(gtFit.text, gx, ly + 15.5, {
      size: gtFit.size,
      ls: 1.35,
      fill: T.pen,
      anchor: "start",
      layer: "legend",
    });

    // Row 1: Solid Confirmed vs Dashed Hypothesis/Rumor
    const r1y = ly + 25;
    const chip1Label = grammar.confirmedLabel || "CONFIRMED";
    const chip1Desc = grammar.confirmedDesc || "Verified canon";
    const chip1W = Math.min(74, Math.max(58, Math.round(estWidth(chip1Label, 8.5, { ls: 0.6 }) + 12)));
    scene.rect(gx, r1y, chip1W, 15.5, { rx: 2, fill: T.pen, layer: "legend" });
    scene.text(chip1Label, gx + chip1W * 0.5, r1y + 10.8, {
      size: 8.4,
      ls: 0.6,
      fill: T.paper,
      anchor: "middle",
      layer: "legend",
    });
    const d1Max = Math.max(40, gw * 0.48 - chip1W - 8);
    const d1Fit = fitText(chip1Desc, d1Max, 9.2, 7.6);
    scene.text(d1Fit.text, gx + chip1W + 6, r1y + 11, {
      size: d1Fit.size,
      fill: P.sepia,
      anchor: "start",
      layer: "legend",
    });

    const chip2X = gx + gw * 0.48;
    const chip2Label = grammar.altLabel || "? HYPOTHESIS";
    const chip2Desc = grammar.altDesc || "Rumor / claim";
    const hypCol = P.stroke(grammar.altColor || "#7c5c3e");
    const chip2W = Math.min(82, Math.max(64, Math.round(estWidth(chip2Label, 8.4, { ls: 0.4 }) + 12)));
    scene.rect(chip2X, r1y, chip2W, 15.5, {
      rx: 2,
      fill: P.cardElevated,
      stroke: hypCol,
      sw: 1.05,
      dash: [2.5, 2],
      layer: "legend",
    });
    scene.text(chip2Label, chip2X + chip2W * 0.5, r1y + 10.8, {
      size: 8.3,
      ls: 0.4,
      fill: hypCol,
      anchor: "middle",
      layer: "legend",
    });
    const d2Max = Math.max(40, lx + lw - 12 - (chip2X + chip2W + 6));
    const d2Fit = fitText(chip2Desc, d2Max, 9.2, 7.6, { italic: true });
    scene.text(d2Fit.text, chip2X + chip2W + 6, r1y + 11, {
      size: d2Fit.size,
      italic: true,
      fill: P.sepia,
      anchor: "start",
      layer: "legend",
    });

    // Row 2: Hatched Target/Puppet warning ribbon
    const r2y = ly + 47.5;
    const targetCol = P.stroke(grammar.targetColor || "#9e2a2b");
    const targetHatch = scene.pattern("fb_target_hatch", {
      kind: "hatch",
      spacing: 6,
      angle: 45,
      color: targetCol,
      op: T.dark ? 0.36 : 0.24,
      width: 1.3,
    });
    const tLabel = grammar.targetLabel || "DETAINEE / TARGET";
    const tDesc = grammar.targetDesc || "Target or puppet, NOT syndicate";
    const twChip = Math.min(112, Math.max(82, Math.round(estWidth(tLabel, 8.4, { ls: 0.4 }) + 14)));
    scene.rect(gx, r2y, twChip, 15.5, { rx: 2, fill: P.cardElevated, layer: "legend" });
    scene.rect(gx, r2y, twChip, 15.5, { rx: 2, fill: targetHatch, stroke: targetCol, sw: 1, layer: "legend" });
    scene.text(tLabel, gx + twChip * 0.5, r2y + 10.8, {
      size: 8.4,
      ls: 0.4,
      fill: targetCol,
      halo: P.cardElevated,
      haloW: 2.5,
      anchor: "middle",
      layer: "legend",
    });
    const tdFit = fitText(tDesc, gw - twChip - 8, 9.3, 7.8);
    scene.text(tdFit.text, gx + twChip + 7, r2y + 11, {
      size: tdFit.size,
      fill: P.sepia,
      anchor: "start",
      layer: "legend",
    });

    // Row 3: Facet Pentagon Emblem + Numbered Chain Disc
    const r3y = ly + 71;
    const pentPts = [
      [gx + 8, r3y - 1],
      [gx + 15.5, r3y + 4],
      [gx + 12.5, r3y + 12.5],
      [gx + 3.5, r3y + 12.5],
      [gx + 0.5, r3y + 4],
    ];
    scene.poly(pentPts, { fill: P.medallionFill, stroke: P.medallionGold, sw: 1, layer: "legend" });
    const fKeyLabel = grammar.facetsText || "I-V Five masks of core hub";
    const fMax = gw * 0.5 - 24;
    const fkFit = fitText(fKeyLabel, fMax, 9.1, 7.6);
    scene.text(fkFit.text, gx + 21, r3y + 9.8, {
      size: fkFit.size,
      fill: P.sepia,
      anchor: "start",
      layer: "legend",
    });

    const chX = gx + gw * 0.52;
    const chCol = P.stroke(grammar.chainColor || "#b87618");
    drawStepDisc(scene, "1", chX + 6, r3y + 6.5, 6.8, chCol, P.headerFg(), "legend");
    const chText = grammar.chainText || "1-5 Master leverage chain";
    const chFit = fitText(chText, lx + lw - 12 - (chX + 18), 9.1, 7.6);
    scene.text(chFit.text, chX + 18, r3y + 9.8, {
      size: chFit.size,
      fill: P.sepia,
      anchor: "start",
      layer: "legend",
    });

    return targetHatch;
  }

  function drawZones(scene, P, zones) {
    const { T } = P;
    for (const q of zones) {
      const box = q.box;
      if (!Array.isArray(box) || box.length < 4) continue;
      const [x, y, w, h] = box;
      const acc = P.stroke(q.accent || q.color || T.trim);
      scene.rect(x, y, w, h, {
        rx: 3,
        fill: P.zoneWash(q.tint || q.accent || T.trim),
        fillOp: T.ink ? 0.9 : T.dark ? 0.52 : 0.048,
        stroke: acc,
        strokeOp: T.ink ? 0.48 : T.dark ? 0.55 : 0.45,
        sw: 1,
        layer: "bands",
      });
      scene.rect(x, y, w, 24, {
        rx: 2,
        fill: P.zoneHeaderFill(q.accent || T.trim),
        fillOp: T.ink ? 0.95 : T.dark ? 0.72 : 0.12,
        layer: "bands",
      });
      scene.line(x, y + 24, x + w, y + 24, {
        stroke: acc,
        strokeOp: T.ink ? 0.55 : 0.58,
        sw: 0.9,
        layer: "bands",
      });
      scene.rect(x, y, 4.2, 24, { fill: acc, layer: "bands" });
      // Subtle archival tack dots at bottom corners of each zone
      scene.circle(x + 8, y + h - 8, 1.5, { fill: acc, opacity: 0.45, layer: "bands" });
      scene.circle(x + w - 8, y + h - 8, 1.5, { fill: acc, opacity: 0.45, layer: "bands" });

      const titleStr = (q.numeral ? `${q.numeral} · ` : "") + (q.title || "");
      const subStr = q.subtitle || "";
      const subW = subStr ? Math.min(w * 0.46, estWidth(subStr, 8.8, { ls: 0.7 }) + 8) : 0;
      const titleFit = fitText(titleStr, w - subW - 26, 10.2, 8.2, { ls: 0.75 });
      scene.text(titleFit.text, x + 12, y + 15.6, {
        size: titleFit.size,
        ls: 0.75,
        fill: T.pen,
        anchor: "start",
        layer: "titles",
      });
      if (subStr) {
        const subFit = fitText(subStr, subW + 12, 8.8, 7.4, { ls: 0.75 });
        scene.text(subFit.text, x + w - 10, y + 15.4, {
          size: subFit.size,
          ls: 0.75,
          fill: acc,
          opacity: T.ink ? 0.85 : 0.92,
          anchor: "end",
          layer: "titles",
        });
      }
    }
  }

  function resolveHubFacets(hub) {
    const cx = num(hub.center?.[0], 700);
    const cy = num(hub.center?.[1], 456);
    const rx = num(hub.ringRadiusX, 144);
    const ry = num(hub.ringRadiusY, 138);
    const facets = Array.isArray(hub.facets) ? hub.facets : [];
    const n = facets.length;
    return facets.map((f, i) => {
      let at = f.at;
      if (!Array.isArray(at) || at.length < 2) {
        const deg = f.angleDeg !== undefined ? num(f.angleDeg, -90) : -90 + (360 / Math.max(1, n)) * i;
        const rad = (deg * Math.PI) / 180;
        at = [r2(cx + Math.cos(rad) * rx), r2(cy + Math.sin(rad) * ry)];
      }
      const size = Array.isArray(f.size) && f.size.length >= 2 ? f.size : [138, 66];
      return { ...f, at, size };
    });
  }

  function drawHub(scene, P, hub, relatedMap, edgeMeta) {
    if (!hub) return;
    const { T } = P;
    const cx = num(hub.center?.[0], 700);
    const cy = num(hub.center?.[1], 456);
    const mr = num(hub.medallionRadius, 55);
    const rComp = num(hub.compassRadius, 172);
    const facets = resolveHubFacets(hub);

    // Top gallery banner
    if (hub.banner) {
      const bx = num(hub.bannerBox?.[0], 484);
      const by = num(hub.bannerBox?.[1], 134);
      const bw = num(hub.bannerBox?.[2], 432);
      const bh = num(hub.bannerBox?.[3], 22);
      scene.rect(bx, by, bw, bh, {
        rx: 2,
        fill: T.ink ? "#f2f2f2" : T.dark ? T.panelAlt : T.pen,
        fillOp: T.ink ? 0.95 : T.dark ? 0.72 : 0.065,
        stroke: P.brass,
        sw: 0.7,
        strokeOp: 0.65,
        layer: "bands",
      });
      const bFit = fitText(hub.banner.toUpperCase(), bw - 18, 9.6, 7.8, { ls: 1.4 });
      scene.text(bFit.text, bx + bw * 0.5, by + 14.5, {
        size: bFit.size,
        ls: 1.4,
        fill: T.pen,
        anchor: "middle",
        layer: "titles",
      });
    }

    // Compass rings & 60 ticks behind facet ring
    scene.circle(cx, cy, rComp + 4, {
      fill: P.card,
      fillOp: T.ink ? 0.35 : T.dark ? 0.34 : 0.44,
      stroke: P.brass,
      sw: 0.65,
      strokeOp: 0.55,
      layer: "bands",
    });
    scene.circle(cx, cy, rComp - 10, {
      fill: "none",
      stroke: T.pen,
      sw: 0.55,
      dash: [4, 4],
      opacity: 0.22,
      layer: "bands",
    });
    for (let i = 0; i < 60; i++) {
      const ang = (i * 6 * Math.PI) / 180;
      const major = i % 5 === 0;
      const r0 = rComp - (major ? 7 : 3.5);
      scene.line(
        cx + Math.cos(ang) * r0,
        cy + Math.sin(ang) * r0,
        cx + Math.cos(ang) * rComp,
        cy + Math.sin(ang) * rComp,
        { stroke: P.brass, sw: major ? 1.1 : 0.55, opacity: major ? 0.65 : 0.35, layer: "ornaments" },
      );
    }

    // Structural polygon chassis connecting facet centers
    if (facets.length >= 3) {
      const polyPts = facets.map((f) => f.at);
      scene.poly(polyPts, {
        fill: P.brass,
        fillOp: T.ink ? 0.04 : 0.06,
        stroke: T.pen,
        sw: 1.15,
        strokeOp: 0.48,
        layer: "links",
      });
      scene.poly(polyPts, {
        fill: "none",
        stroke: P.brass,
        sw: 1.9,
        dash: [6, 4],
        opacity: 0.68,
        layer: "links",
      });
    }

    // Radial spokes from core medallion to each facet
    for (const f of facets) {
      const [fx, fy] = f.at;
      const dx = fx - cx;
      const dy = fy - cy;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const x1 = cx + ux * (mr + 4);
      const y1 = cy + uy * (mr + 4);
      const x2 = fx - ux * 35;
      const y2 = fy - uy * 35;
      const mx = (x1 + x2) * 0.5;
      const my = (y1 + y2) * 0.5;
      scene.line(x1, y1, x2, y2, { stroke: P.brass, sw: 2.3, opacity: 0.44, layer: "links" });
      scene.line(x1, y1, x2, y2, { stroke: T.pen, sw: 0.85, opacity: 0.85, layer: "links" });
      scene.circle(mx, my, 2.5, { fill: P.brass, stroke: P.card, sw: 0.8, layer: "links" });
    }

    // Optional internal pipeline arc between two facets (100% spec-driven)
    const ie = hub.internalEdge;
    if (ie && facets.length >= 2) {
      const fromF = facets.find((f) => f.id === ie.from) || facets[0];
      const toF = facets.find((f) => f.id === ie.to) || facets[1];
      const et = edgeMeta[ie.kind] || { stroke: "#b87618", arrow: "chevron" };
      const col = P.stroke(ie.color || et.stroke);
      const p0 = ie.startAt || [fromF.at[0] - 28, fromF.at[1] - 32];
      const p2 = ie.endAt || [toF.at[0] - 12, toF.at[1] + 34];
      const ctrl = ie.ctrlAt || [(fromF.at[0] + toF.at[0]) * 0.5 - 30, (fromF.at[1] + toF.at[1]) * 0.5];
      const pillAt = ie.pillAt || [(fromF.at[0] + toF.at[0]) * 0.5 - 27, (fromF.at[1] + toF.at[1]) * 0.5];
      const endAng = Math.atan2(p2[1] - ctrl[1], p2[0] - ctrl[0]);

      scene.path(`M${r2(p0[0])} ${r2(p0[1])} Q${r2(ctrl[0])} ${r2(ctrl[1])} ${r2(p2[0])} ${r2(p2[1])}`, {
        fill: "none",
        stroke: T.paper,
        sw: 5.2,
        cap: "round",
        opacity: 0.82,
        layer: "links",
      });
      scene.path(`M${r2(p0[0])} ${r2(p0[1])} Q${r2(ctrl[0])} ${r2(ctrl[1])} ${r2(p2[0])} ${r2(p2[1])}`, {
        fill: "none",
        stroke: col,
        sw: 2.5,
        cap: "round",
        layer: "links",
      });
      drawTypedArrow(scene, p2[0], p2[1], endAng, et.arrow || "chevron", col, P.cardElevated, "links");

      const lbl = ie.label || "";
      const hasStep = ie.step !== undefined && ie.step !== null && ie.step !== "";
      const txtW = estWidth(lbl, 9.2, {});
      const pillW = Math.max(54, Math.round(txtW + (hasStep ? 28 : 16)));
      const pillH = 19;
      const px = pillAt[0] - pillW * 0.5;
      const py = pillAt[1] - pillH * 0.5;
      scene.rect(px, py, pillW, pillH, {
        rx: 9.5,
        fill: P.pillFill(col, true, false),
        stroke: col,
        sw: 1.25,
        layer: "labels",
      });
      if (hasStep) {
        drawStepDisc(scene, ie.step, px + 10.5, pillAt[1], 6.4, col, P.headerFg(), "labels");
        scene.text(lbl, px + 21 + (pillW - 25) * 0.5, pillAt[1] + 3.2, {
          size: 9.2,
          fill: col,
          anchor: "middle",
          layer: "labels",
        });
      } else {
        scene.text(lbl, pillAt[0], pillAt[1] + 3.2, {
          size: 9.2,
          fill: col,
          anchor: "middle",
          layer: "labels",
        });
      }
    }

    // Optional circulation caption
    if (hub.cycleCaption) {
      const capAt = hub.cycleCaptionAt || [cx, cy - rComp - 16];
      scene.text(hub.cycleCaption, capAt[0], capAt[1], {
        size: 9.2,
        italic: true,
        fill: T.muted,
        anchor: "middle",
        layer: "annotations",
      });
    }

    // Facet chamfered architectural shields
    const hdrFg = P.headerFg();
    for (const f of facets) {
      const [fx, fy] = f.at;
      const [fw, fh] = f.size;
      const x = fx - fw * 0.5;
      const y = fy - fh * 0.5;
      const hdrBg = P.headerBg(f.accent);
      const borderCol = T.dark ? P.stroke(f.accent) : P.cardBorder;

      scene.path(chamferRectPath(x + 2, y + 2.5, fw, fh, 6), {
        fill: P.shadow,
        opacity: P.shadowOp,
        layer: "nodes",
      });
      scene.path(chamferRectPath(x, y, fw, fh, 6), {
        fill: P.cardElevated,
        stroke: borderCol,
        sw: 1.3,
        layer: "nodes",
      });
      scene.path(chamferHeaderPath(x, y, fw, 18, 6), {
        fill: hdrBg,
        stroke: "none",
        layer: "nodes",
      });
      scene.line(x, y + 18, x + fw, y + 18, { stroke: P.brassLight, sw: 0.85, opacity: 0.85, layer: "nodes" });

      const hdrText = (f.numeral ? `${f.numeral} · ` : "") + (f.domain || "");
      const hdrLS = hdrText.length > 22 ? 0.35 : 0.7;
      const hdrFit = boldFit(hdrText.toUpperCase(), fw - 14, 8.8, 7.0, { ls: hdrLS });
      scene.text(hdrFit.text, fx, y + 12.6, {
        size: hdrFit.size,
        ls: hdrLS,
        fill: hdrFg,
        anchor: "middle",
        layer: "labels",
      });

      const nameFit = boldFit(f.name || "", fw - 12, 10.9, 8.4);
      scene.text(nameFit.text, fx, y + 33.5, {
        size: nameFit.size,
        fill: T.pen,
        anchor: "middle",
        layer: "labels",
      });
      if (f.line1) {
        const l1Fit = boldFit(f.line1, fw - 12, 9.2, 7.5, { italic: true });
        scene.text(l1Fit.text, fx, y + 46.8, {
          size: l1Fit.size,
          italic: true,
          fill: P.sepia,
          anchor: "middle",
          layer: "labels",
        });
      }
      if (f.line2) {
        const l2Fit = boldFit(f.line2, fw - 12, 8.9, 7.3);
        scene.text(l2Fit.text, fx, y + 59.2, {
          size: l2Fit.size,
          fill: T.muted,
          anchor: "middle",
          layer: "labels",
        });
      }

      const rel = new Set(relatedMap.get(f.id) || []);
      if (hub.id) rel.add(hub.id);
      scene.hit({
        id: f.id,
        shape: "rect",
        x,
        y,
        w: fw,
        h: fh,
        rx: 5,
        title: f.name || f.domain || "Facet",
        subtitle: hdrText,
        badges: [hub.kindLabel || "CORE FACET"],
        note: f.note || [f.line1, f.line2].filter(Boolean).join(" · "),
        color: P.stroke(f.accent),
        relatedIds: Array.from(rel),
      });
    }

    // Central Engraved Core Medallion
    scene.circle(cx, cy, mr + 6, {
      fill: T.paper,
      stroke: P.brass,
      sw: 1.1,
      dash: [3, 2.5],
      layer: "nodes",
    });
    scene.circle(cx, cy, mr, {
      fill: P.medallionFill,
      stroke: P.medallionGold,
      sw: 2,
      layer: "nodes",
    });
    scene.circle(cx, cy, mr - 4.5, {
      fill: "none",
      stroke: P.brass,
      sw: 0.85,
      layer: "nodes",
    });

    drawHubEmblem(scene, hub.emblem || "prism", cx, cy - 33.5, P.medallionGold, "ornaments");

    const lines = Array.isArray(hub.titleLines) ? hub.titleLines : [hub.title || "CORE"];
    if (lines.length >= 2) {
      const t0 = fitText(lines[0], mr * 1.55, 10, 7.8, { ls: 1.5 });
      scene.text(t0.text, cx, cy - 10.5, {
        size: t0.size,
        ls: 1.5,
        fill: P.medallionFg,
        anchor: "middle",
        layer: "titles",
      });
      const t1 = fitText(lines[1], mr * 1.65, 17.5, 11.5, { ls: 2.0 });
      scene.text(t1.text, cx, cy + 7.2, {
        size: t1.size,
        ls: 2.0,
        fill: P.medallionGold,
        anchor: "middle",
        layer: "titles",
      });
    } else {
      const t0 = fitText(lines[0], mr * 1.65, 15.5, 10.5, { ls: 1.5 });
      scene.text(t0.text, cx, cy + 3, {
        size: t0.size,
        ls: 1.5,
        fill: P.medallionGold,
        anchor: "middle",
        layer: "titles",
      });
    }

    scene.line(cx - 32, cy + 14, cx + 32, cy + 14, {
      stroke: P.medallionGold,
      sw: 0.7,
      opacity: 0.8,
      layer: "ornaments",
    });
    if (hub.sublabel) {
      const sl = fitText(hub.sublabel, mr * 1.48, 8.9, 7.2, { ls: 1.0 });
      scene.text(sl.text, cx, cy + 25.5, {
        size: sl.size,
        ls: 1.0,
        fill: P.medallionFg,
        anchor: "middle",
        layer: "labels",
      });
    }
    if (hub.kindLabel) {
      const kl = fitText(hub.kindLabel, mr * 1.25, 8.6, 7.0, { italic: true });
      scene.text(kl.text, cx, cy + 36.2, {
        size: kl.size,
        italic: true,
        fill: P.medallionGold,
        anchor: "middle",
        layer: "labels",
      });
    }

    const hubRel = new Set(relatedMap.get(hub.id) || []);
    for (const f of facets) hubRel.add(f.id);
    scene.hit({
      id: hub.id || "core-hub",
      shape: "circle",
      cx,
      cy,
      r: mr + 5,
      title: lines.join(" "),
      subtitle: [hub.sublabel, hub.kindLabel].filter(Boolean).join(" · "),
      badges: facets.map((f) => f.domain || f.name).filter(Boolean).slice(0, 5),
      note: hub.note || hub.banner || "",
      color: P.medallionGold,
      relatedIds: Array.from(hubRel),
    });
  }

  function resolveBadgeStyle(tone, P) {
    const { T } = P;
    const toneMap = {
      crimson: "#9e2a2b",
      target: "#9e2a2b",
      amber: "#b87618",
      gold: "#b87618",
      cobalt: "#24527a",
      pine: "#142f30",
      emerald: "#1f6a4e",
      plum: "#6d3b7d",
    };
    if (tone === "sepia" || tone === "hypothesis") {
      const col = P.stroke("#7c5c3e");
      return {
        bg: T.ink ? "#f5f5f5" : T.dark ? T.panelAlt : "#efe4cf",
        fg: col,
        border: col,
      };
    }
    const baseHex = toneMap[tone] || (typeof tone === "string" && tone.startsWith("#") ? tone : null);
    if (baseHex) {
      const bg = P.headerBg(baseHex);
      return { bg, fg: P.headerFg(), border: T.dark ? P.stroke(baseHex) : bg };
    }
    return { bg: T.pen, fg: T.paper, border: T.pen };
  }

  function drawNodeCard(scene, P, node, zoneAccent, targetHatch, relatedMap) {
    const { T } = P;
    const [x, y, w, h] = node.box;
    const cx = x + w * 0.5;
    const compact = w <= 134;
    const status = String(node.status || "active").toLowerCase();
    const isProtagonist = status === "protagonist" || status === "mastermind";
    const isDetainee = status === "detainee" || status === "target" || status === "puppet";
    const isHypothesis = status === "hypothesis" || status === "rumor";
    const isDeceased = status === "deceased" || status === "fallen";
    const isRogue = status === "rogue" || status === "defector" || status === "counter";

    const acc = P.stroke(node.color || zoneAccent || T.trim);
    const targetCol = P.stroke("#9e2a2b");
    const hypCol = P.stroke("#7c5c3e");
    const bc = resolveBadgeStyle(node.badgeTone || node.color, P);

    // Card drop shadow
    scene.rect(x + 2, y + 2.5, w, h, { rx: 2.5, fill: P.shadow, opacity: P.shadowOp, layer: "nodes" });

    // Card body & epistemic border grammar
    if (isDetainee) {
      scene.rect(x, y, w, h, { rx: 2.5, fill: P.cardElevated, stroke: targetCol, sw: 1.6, layer: "nodes" });
      scene.rect(x, y, w, 17, { rx: 2, fill: targetHatch, layer: "nodes" });
      scene.line(x, y + 17, x + w, y + 17, { stroke: targetCol, sw: 1, layer: "nodes" });

      const pLabel = node.badge || "DETAINEE / TARGET";
      const sLabel = node.canonStamp || "";
      const pW = Math.min(w - (sLabel ? 86 : 12), Math.max(66, Math.round(estWidth(pLabel, 8.6, { ls: 0.4 }) + 12)));
      scene.rect(x + 5, y + 2, pW, 13, { rx: 1.5, fill: P.headerBg("#9e2a2b"), layer: "nodes" });
      const pf = fitText(pLabel, pW - 6, 8.5, 7.0, { ls: 0.4 });
      scene.text(pf.text, x + 5 + pW * 0.5, y + 11.2, {
        size: pf.size,
        ls: 0.4,
        fill: P.headerFg(),
        anchor: "middle",
        layer: "labels",
      });
      if (sLabel) {
        const sW = Math.min(w - pW - 14, Math.max(58, Math.round(estWidth(sLabel, 8.4, { ls: 0.3 }) + 10)));
        const sx = x + w - sW - 5;
        scene.rect(sx, y + 2, sW, 13, { rx: 1.5, fill: P.cardElevated, stroke: targetCol, sw: 0.9, layer: "nodes" });
        const sf = fitText(sLabel, sW - 6, 8.3, 7.0, { ls: 0.3 });
        scene.text(sf.text, sx + sW * 0.5, y + 11.2, {
          size: sf.size,
          ls: 0.3,
          fill: targetCol,
          anchor: "middle",
          layer: "labels",
        });
      }
    } else if (isProtagonist) {
      scene.rect(x, y, w, h, { rx: 2.5, fill: P.cardElevated, stroke: T.pen, sw: 1.85, layer: "nodes" });
      scene.rect(x + 3.5, y + 3.5, w - 7, h - 7, { rx: 1.5, fill: "none", stroke: P.brass, sw: 0.8, layer: "nodes" });
      scene.rect(x, y, 4.5, h, { rx: 1, fill: T.dark ? P.brass : T.pen, layer: "nodes" });
    } else if (isHypothesis) {
      scene.rect(x, y, w, h, {
        rx: 2.5,
        fill: P.card,
        stroke: hypCol,
        sw: 1.2,
        dash: [3.5, 2.5],
        layer: "nodes",
      });
      scene.rect(x, y, 3.5, h, { rx: 1, fill: hypCol, opacity: 0.68, layer: "nodes" });
    } else {
      scene.rect(x, y, w, h, { rx: 2.5, fill: P.card, stroke: P.cardBorder, sw: 1.15, layer: "nodes" });
      scene.rect(x, y, 3.5, h, { rx: 1, fill: acc, layer: "nodes" });
      if (isRogue) {
        scene.line(x + 5.8, y + 4, x + 5.8, y + h - 4, { stroke: acc, sw: 0.9, opacity: 0.72, layer: "nodes" });
      }
    }

    // Subtle archival pin-rivet centered on top edge (for non-detainee cards)
    if (!isDetainee && node.pin !== false) {
      const pinX = compact ? cx : x + 13;
      const pinY = y + (compact ? 4.2 : 8.5);
      if (!compact) {
        scene.circle(pinX, pinY, 2.6, { fill: P.brass, stroke: P.cardElevated, sw: 0.7, layer: "ornaments" });
      }
    }

    // Mourning corner mark for deceased figures
    if (isDeceased) {
      scene.path(`M${r2(x + w - 12)} ${r2(y)} L${r2(x + w)} ${r2(y)} L${r2(x + w)} ${r2(y + 12)} Z`, {
        fill: targetCol,
        opacity: 0.85,
        layer: "nodes",
      });
    }

    // Badge chip (top-right on wide cards, bottom-center on compact cards)
    if (!isDetainee && node.badge) {
      const bw = Math.min(w - 14, Math.max(46, Math.round(estWidth(node.badge, 8.8, { ls: 0.45 }) + 12)));
      const bx = compact ? cx - bw * 0.5 : x + w - bw - (isDeceased ? 12 : 7);
      const by = compact ? y + h - 18 : y + 6.5;
      scene.rect(bx, by, bw, 14, {
        rx: 2,
        fill: bc.bg,
        stroke: bc.border,
        sw: 0.75,
        dash: isHypothesis ? [2.5, 2] : null,
        layer: "nodes",
      });
      const bf = fitText(node.badge, bw - 6, 8.7, 7.2, { ls: 0.45 });
      scene.text(bf.text, bx + bw * 0.5, by + 10, {
        size: bf.size,
        ls: 0.45,
        fill: bc.fg,
        anchor: "middle",
        layer: "labels",
      });
    }

    // Card typography (strictly fitted to interior width -> zero clipping or overflow)
    if (isDetainee) {
      const nf = fitText(node.name || "", w - 18, 12.8, 9.6);
      scene.text(nf.text, x + 10, y + 36.5, { size: nf.size, fill: T.pen, anchor: "start", layer: "labels" });
      if (node.role) {
        const rf = fitText(node.role, w - 18, 10, 8.2, { italic: true });
        scene.text(rf.text, x + 10, y + 52.5, {
          size: rf.size,
          italic: true,
          fill: P.sepia,
          anchor: "start",
          layer: "labels",
        });
      }
      scene.line(x + 10, y + 59.5, x + w - 10, y + 59.5, { stroke: P.grid, sw: 0.6, opacity: 0.75, layer: "nodes" });
      if (node.detail) {
        const df = fitText(node.detail, w - 18, 9.3, 7.6);
        scene.text(df.text, x + 10, y + 73.5, { size: df.size, fill: T.muted, anchor: "start", layer: "labels" });
      }
    } else if (compact) {
      const nf = fitText(node.name || "", w - 14, 11, 8.4);
      scene.text(nf.text, cx + 1, y + 20.5, { size: nf.size, fill: T.pen, anchor: "middle", layer: "labels" });
      scene.line(x + 11, y + 26.5, x + w - 10, y + 26.5, { stroke: P.grid, sw: 0.55, opacity: 0.75, layer: "nodes" });
      if (node.role) {
        const rf = fitText(node.role, w - 12, 9.4, 7.6, { italic: true });
        scene.text(rf.text, cx + 1, y + 40.5, {
          size: rf.size,
          italic: true,
          fill: P.sepia,
          anchor: "middle",
          layer: "labels",
        });
      }
      if (node.detail) {
        const df = fitText(node.detail, w - 12, 9.0, 7.4);
        scene.text(df.text, cx + 1, y + 54.5, { size: df.size, fill: T.muted, anchor: "middle", layer: "labels" });
      }
    } else {
      const nf = fitText(node.name || "", w - 20, 12.4, 9.2);
      scene.text(nf.text, x + 11, y + 34, { size: nf.size, fill: T.pen, anchor: "start", layer: "labels" });
      if (node.role) {
        const rf = fitText(node.role, w - 20, 10, 8.0, { italic: true });
        scene.text(rf.text, x + 11, y + 50, {
          size: rf.size,
          italic: true,
          fill: P.sepia,
          anchor: "start",
          layer: "labels",
        });
      }
      scene.line(x + 11, y + 57.5, x + w - 10, y + 57.5, { stroke: P.grid, sw: 0.6, opacity: 0.75, layer: "nodes" });
      if (node.detail) {
        const df = fitText(node.detail, w - 20, 9.3, 7.6);
        scene.text(df.text, x + 11, y + 71.5, { size: df.size, fill: T.muted, anchor: "start", layer: "labels" });
      }
    }

    const badges = [node.badge, node.canonStamp].filter(Boolean);
    scene.hit({
      id: node.id,
      shape: "rect",
      x,
      y,
      w,
      h,
      rx: 3,
      title: node.name || node.id,
      subtitle: node.role || "",
      badges,
      note: node.note || node.detail || "",
      color: acc,
      relatedIds: Array.from(relatedMap.get(node.id) || []),
    });
  }

  function buildEdgeFallbackPoints(edge, nodeCenterMap) {
    const a = nodeCenterMap.get(edge.from);
    const b = nodeCenterMap.get(edge.to);
    if (!a || !b) return null;
    if (Math.abs(a[0] - b[0]) < 8 || Math.abs(a[1] - b[1]) < 8) return [a, b];
    const mx = (a[0] + b[0]) * 0.5;
    return [a, [mx, a[1]], [mx, b[1]], b];
  }

  function drawEdges(scene, P, edges, edgeMeta, nodeCenterMap) {
    const { T } = P;
    const labelCmds = [];

    for (const edge of edges) {
      const et = edgeMeta[edge.kind] || { id: edge.kind, stroke: "#5f4e3a", glyph: "square", arrow: "chevron", dash: null };
      const col = P.stroke(edge.color || et.stroke);
      const pts = Array.isArray(edge.points) && edge.points.length >= 2 ? edge.points : buildEdgeFallbackPoints(edge, nodeCenterMap);
      if (!pts) continue;

      const width = edge.emphasis ? 2.75 : edge.sw || (et.sw ?? 2.0);
      const dash = edge.dash !== undefined ? edge.dash : et.dash || null;
      const shorten = edge.noArrow ? 0 : 3.2;
      const poly = roundedPolyline(pts, num(edge.radius, 7), shorten);

      // Theme-matched paper casing underneath for clean over/under separation
      scene.path(poly.d, {
        fill: "none",
        stroke: T.paper,
        sw: width + 2.7,
        cap: "round",
        join: "round",
        opacity: 0.86,
        layer: "links",
      });
      scene.path(poly.d, {
        fill: "none",
        stroke: col,
        sw: width,
        dash,
        cap: "round",
        join: "round",
        layer: "links",
      });

      if (!edge.noArrow) {
        drawTypedArrow(scene, poly.end[0], poly.end[1], poly.angle, edge.arrow || et.arrow || "chevron", col, P.cardElevated, "links");
      }

      if (edge.glyphPin) {
        labelCmds.push({ kind: "glyphPin", edge, et, col });
      }
      if (!edge.suppressLabel && edge.label) {
        labelCmds.push({ kind: "pill", edge, et, col, fallbackMid: poly.mid });
      }
    }

    // Draw all edge pills & glyph pins AFTER all link strokes so labels always sit cleanly on top
    for (const item of labelCmds) {
      const { edge, et, col } = item;
      if (item.kind === "glyphPin") {
        const [gx, gy] = edge.glyphPin;
        scene.circle(gx, gy, 6.4, { fill: P.cardElevated, stroke: col, sw: 1.1, layer: "labels" });
        drawVectorGlyph(scene, et.glyph || et.id, gx, gy, 3.3, col, P.cardElevated, "labels");
        continue;
      }

      const anchorPt = edge.labelAt || item.fallbackMid || [700, 456];
      const basePt = edge.labelPos || edge.labelPillAt || anchorPt;
      let lx = num(basePt[0], 700);
      let ly = num(basePt[1], 456);
      if (Array.isArray(edge.labelOffset)) {
        lx += num(edge.labelOffset[0], 0);
        ly += num(edge.labelOffset[1], 0);
      }

      const isHyp = edge.epistemic === "hypothesis" || et.epistemic === "hypothesis";
      const hasStep = edge.step !== undefined && edge.step !== null && edge.step !== "";
      const fontSize = edge.emphasis ? 9.6 : 9.0;
      const textW = boldWidth(edge.label, fontSize, { italic: isHyp, ls: 0.1 });
      const iconPad = hasStep ? 19 : 16;
      const pillW = Math.round(textW + iconPad + 14);
      const pillH = edge.emphasis ? 19.5 : 16.8;
      const px = lx - pillW * 0.5;
      const py = ly - pillH * 0.5;

      // Delicate dotted leader when pill is offset from anchor point
      const dist = Math.hypot(lx - anchorPt[0], ly - anchorPt[1]);
      if (dist > 4) {
        scene.line(anchorPt[0], anchorPt[1], lx, ly, {
          stroke: col,
          sw: 0.8,
          dash: [2, 2],
          opacity: 0.65,
          layer: "labels",
        });
        scene.circle(anchorPt[0], anchorPt[1], 2.2, { fill: col, layer: "labels" });
      }

      scene.rect(px, py, pillW, pillH, {
        rx: edge.emphasis ? pillH * 0.48 : 3,
        fill: P.pillFill(col, !!edge.emphasis, isHyp),
        stroke: col,
        sw: edge.emphasis ? 1.3 : 0.9,
        dash: isHyp ? [2.5, 2] : null,
        layer: "labels",
      });

      const iconX = px + (hasStep ? 10.5 : 9);
      if (hasStep) {
        drawStepDisc(scene, edge.step, iconX, ly, 5.8, col, P.headerFg(), "labels");
      } else {
        drawVectorGlyph(scene, et.glyph || et.id, iconX, ly, 3.0, col, P.cardElevated, "labels");
      }

      const textCenterX = px + iconPad + (pillW - iconPad - 6) * 0.5;
      scene.text(edge.label, textCenterX, ly + (edge.emphasis ? 3.2 : 3.0), {
        size: fontSize,
        italic: isHyp,
        ls: 0.1,
        fill: col,
        anchor: "middle",
        layer: "labels",
      });
    }
  }

  function drawLedgers(scene, P, ledgers) {
    if (!Array.isArray(ledgers) || !ledgers.length) return;
    const { T } = P;
    const y0 = 786;
    const h = 148;
    const gap = 18;
    const totalW = W - 56;
    const n = ledgers.length;
    const w = (totalW - gap * (n - 1)) / n;
    const hdrFg = P.headerFg();

    ledgers.forEach((ldg, idx) => {
      const x = 28 + idx * (w + gap);
      const acc = P.stroke(ldg.accent || T.trim);
      const hdrBg = P.headerBg(ldg.accent || T.trim);
      const innerW = w - 22;

      scene.rect(x + 2, y0 + 2, w, h, { rx: 3, fill: P.shadow, opacity: P.shadowOp * 0.85, layer: "annotations" });
      scene.rect(x, y0, w, h, { rx: 3, fill: P.card, stroke: P.cardBorder, sw: 1.15, layer: "annotations" });
      scene.rect(x, y0, w, 23, { rx: 2, fill: hdrBg, layer: "annotations" });

      // Vector glyph inside ledger header bar
      drawVectorGlyph(scene, ldg.glyph || "square", x + 15, y0 + 11.5, 3.8, hdrFg, hdrBg, "annotations");
      const titleStr = (ldg.numeral ? `${ldg.numeral} · ` : "") + (ldg.title || "");
      const tf = fitText(titleStr.toUpperCase(), w - 36, 9.7, 7.8, { ls: 0.95 });
      scene.text(tf.text, x + 26, y0 + 15.2, {
        size: tf.size,
        ls: 0.95,
        fill: hdrFg,
        anchor: "start",
        layer: "titles",
      });

      // Embedded Tufte micro-schematic
      let textStartY = y0 + 72;
      if (ldg.flowKind === "chain" && Array.isArray(ldg.steps) && ldg.steps.length) {
        const steps = ldg.steps;
        const stepGap = 9;
        const availW = innerW - stepGap * (steps.length - 1);
        const rawW = steps.map((st) => Math.max(48, boldWidth(st.text || "", 8.8, {}) + (st.tag ? 24 : 12)));
        const rawSum = rawW.reduce((a, b) => a + b, 0) || 1;
        const widths = rawW.map((rw) => (rw / rawSum) * availW);
        let curX = x + 11;
        const sy = y0 + 33;

        steps.forEach((st, si) => {
          const sw = widths[si];
          const isLast = si === steps.length - 1;
          scene.rect(curX, sy, sw, 19.5, {
            rx: 2.5,
            fill: isLast ? hdrBg : T.ink ? "#f8f8f8" : T.dark ? T.panelAlt : T.paper,
            stroke: acc,
            sw: 1,
            layer: "annotations",
          });
          const fg = isLast ? hdrFg : acc;
          const hasTag = st.tag !== undefined && st.tag !== null && st.tag !== "";
          if (hasTag) {
            drawStepDisc(
              scene,
              st.tag,
              curX + 9.5,
              sy + 9.75,
              5.3,
              isLast ? hdrFg : acc,
              isLast ? hdrBg : hdrFg,
              "annotations",
            );
            const sf = boldFit(st.text || "", sw - 21, 8.8, 7.1);
            scene.text(sf.text, curX + 18 + (sw - 20) * 0.5, sy + 12.8, {
              size: sf.size,
              fill: fg,
              anchor: "middle",
              layer: "labels",
            });
          } else {
            const sf = fitText(st.text || "", sw - 8, 8.9, 7.2);
            scene.text(sf.text, curX + sw * 0.5, sy + 12.8, {
              size: sf.size,
              fill: fg,
              anchor: "middle",
              layer: "labels",
            });
          }
          if (!isLast) {
            const ax1 = curX + sw + 1.5;
            const ax2 = curX + sw + stepGap - 1.5;
            const ay = sy + 9.75;
            scene.line(ax1, ay, ax2 - 1, ay, { stroke: acc, sw: 1.2, cap: "round", layer: "annotations" });
            scene.path(`M${r2(ax2 - 3.2)} ${r2(ay - 2.8)} L${r2(ax2)} ${r2(ay)} L${r2(ax2 - 3.2)} ${r2(ay + 2.8)}`, {
              fill: "none",
              stroke: acc,
              sw: 1.2,
              cap: "round",
              join: "round",
              layer: "annotations",
            });
          }
          curX += sw + stepGap;
        });
      } else if (ldg.flowKind === "compare") {
        const sy = y0 + 29.5;
        const hypCol = P.stroke("#7c5c3e");
        const factCol = acc;
        scene.rect(x + 11, sy, innerW, 16, {
          rx: 2,
          fill: T.ink ? "#fafafa" : T.dark ? T.panelAlt : T.paper,
          stroke: hypCol,
          sw: 0.85,
          dash: [2.5, 2],
          layer: "annotations",
        });
        drawVectorGlyph(scene, "question", x + 20, sy + 8, 3.2, hypCol, P.card, "annotations");
        const rf = fitText(ldg.rumor || "", innerW - 24, 9.0, 7.4, { italic: true });
        scene.text(rf.text, x + 28, sy + 11.2, {
          size: rf.size,
          italic: true,
          fill: hypCol,
          anchor: "start",
          layer: "labels",
        });

        scene.rect(x + 11, sy + 19, innerW, 16, {
          rx: 2,
          fill: T.ink ? "#efefef" : T.dark ? colorMix(T.panel, factCol, 0.14) : colorMix("#fbf6ea", factCol, 0.14),
          stroke: factCol,
          sw: 0.9,
          layer: "annotations",
        });
        drawVectorGlyph(scene, "square", x + 20, sy + 27, 2.8, factCol, P.card, "annotations");
        const cf = fitText(ldg.confirmed || "", innerW - 24, 9.0, 7.4);
        scene.text(cf.text, x + 28, sy + 30.2, {
          size: cf.size,
          fill: factCol,
          anchor: "start",
          layer: "labels",
        });
        textStartY = y0 + 81;
      } else if (ldg.flowKind === "triad" && Array.isArray(ldg.nodes) && ldg.nodes.length) {
        const sy = y0 + 33;
        const tGap = 12;
        const tn = ldg.nodes.length;
        const tw = (innerW - tGap * (tn - 1)) / tn;
        ldg.nodes.forEach((lbl, ti) => {
          const cx0 = x + 11 + ti * (tw + tGap);
          scene.rect(cx0, sy, tw, 19.5, {
            rx: 2.5,
            fill: T.ink ? "#f8f8f8" : T.dark ? T.panelAlt : T.paper,
            stroke: acc,
            sw: 1,
            layer: "annotations",
          });
          const tf2 = fitText(lbl, tw - 10, 9.0, 7.4);
          scene.text(tf2.text, cx0 + tw * 0.5, sy + 12.8, {
            size: tf2.size,
            fill: acc,
            anchor: "middle",
            layer: "labels",
          });
          if (ti < tn - 1) {
            scene.line(cx0 + tw + 2, sy + 9.75, cx0 + tw + tGap - 2, sy + 9.75, {
              stroke: acc,
              sw: 1.3,
              dash: [2.2, 1.8],
              layer: "annotations",
            });
          }
        });
      } else {
        textStartY = y0 + 42;
      }

      // Synthesis prose lines (explicit lines array OR auto-wrapped summary string)
      const lines = Array.isArray(ldg.lines)
        ? ldg.lines
        : ldg.summary
          ? wrapText(ldg.summary, innerW - 4, 9.9, { maxLines: 4 })
          : [];
      lines.forEach((ln, li) => {
        const lf = fitText(ln, innerW - 2, 9.9, 8.0);
        scene.text(lf.text, x + 12, textStartY + li * 14.2, {
          size: lf.size,
          fill: T.pen,
          anchor: "start",
          layer: "labels",
        });
      });

      if (ldg.footer) {
        scene.line(x + 10, y0 + h - 22, x + w - 10, y0 + h - 22, {
          stroke: P.grid,
          sw: 0.65,
          opacity: 0.8,
          layer: "annotations",
        });
        const ff = fitText(ldg.footer.toUpperCase(), innerW, 8.7, 7.2, { ls: 0.65 });
        scene.text(ff.text, x + 12, y0 + h - 8.5, {
          size: ff.size,
          ls: 0.65,
          fill: T.muted,
          anchor: "start",
          layer: "labels",
        });
      }

      scene.hit({
        id: ldg.id || `ledger_${idx + 1}`,
        shape: "rect",
        x,
        y: y0,
        w,
        h,
        rx: 3,
        title: titleStr,
        subtitle: ldg.footer || "Archival Synthesis",
        badges: [ldg.numeral || `DOSSIER ${idx + 1}`],
        note: ldg.note || lines.join(" "),
        color: acc,
        relatedIds: Array.isArray(ldg.relatedIds) ? ldg.relatedIds : [],
      });
    });
  }

  function buildFactionBoard(scene, spec, c, geo, data) {
    const T = theme(c);
    const P = makePalette(T, c);
    const s = spec || {};

    const hub = s.hub || s.core || null;
    const zones = Array.isArray(s.zones) ? s.zones : Array.isArray(s.quadrants) ? s.quadrants : [];
    const rawEdgeTypes = Array.isArray(s.edgeTypes)
      ? s.edgeTypes
      : Array.isArray(s.legend?.edgeTypes)
        ? s.legend.edgeTypes
        : [
            { id: "violence", label: "Violence / Coercion", desc: "Force, murder, detention", glyph: "square", stroke: "#9e2a2b", arrow: "barbed" },
            { id: "custody", label: "Money / Debt", desc: "Credit, cargo, trade", glyph: "coin", stroke: "#b87618", arrow: "chevron" },
            { id: "surveillance", label: "Surveillance / Proxy", desc: "Agents, intel, oversight", glyph: "eye", stroke: "#24527a", dash: [7, 3.5], arrow: "needle" },
            { id: "hypothesis", label: "Hypothesis / Rumor", desc: "Unconfirmed claim", glyph: "question", stroke: "#7c5c3e", dash: [2.4, 3.4], arrow: "open", epistemic: "hypothesis" },
          ];
    const edgeTypes = rawEdgeTypes.map((et) => ({
      ...et,
      dash: typeof et.dash === "string" ? et.dash.trim().split(/\s+/).map(Number).filter(Number.isFinite) : Array.isArray(et.dash) ? et.dash : null,
    }));
    const edgeMeta = Object.create(null);
    for (const et of edgeTypes) edgeMeta[et.id] = et;

    const edges = Array.isArray(s.edges) ? s.edges : [];
    const ledgers = Array.isArray(s.ledgers) ? s.ledgers : Array.isArray(s.callouts) ? s.callouts : [];

    // Build bidirectional adjacency map for rich interactive hover spotlighting
    const relatedMap = new Map();
    const addRel = (a, b) => {
      if (!a || !b || a === b) return;
      if (!relatedMap.has(a)) relatedMap.set(a, new Set());
      relatedMap.get(a).add(b);
    };
    for (const e of edges) {
      addRel(e.from, e.to);
      addRel(e.to, e.from);
    }
    if (hub?.internalEdge) {
      addRel(hub.internalEdge.from, hub.internalEdge.to);
      addRel(hub.internalEdge.to, hub.internalEdge.from);
    }

    // Collect node centers (from both nested zone.nodes and optional top-level spec.nodes)
    const nodeCenterMap = new Map();
    const allNodes = [];
    for (const z of zones) {
      const zNodes = Array.isArray(z.nodes) ? z.nodes : [];
      for (const n of zNodes) {
        const box = Array.isArray(n.box) ? n.box : [num(n.x, 40), num(n.y, 160), num(n.w, 160), num(n.h, 80)];
        const norm = { ...n, box };
        allNodes.push({ node: norm, accent: z.accent || z.color });
        nodeCenterMap.set(norm.id, [box[0] + box[2] * 0.5, box[1] + box[3] * 0.5]);
      }
    }
    if (Array.isArray(s.nodes)) {
      const zoneById = new Map(zones.map((z) => [z.id, z]));
      for (const n of s.nodes) {
        if (nodeCenterMap.has(n.id)) continue;
        const box = Array.isArray(n.box) ? n.box : [num(n.x, 40), num(n.y, 160), num(n.w, 160), num(n.h, 80)];
        const z = zoneById.get(n.zone || n.faction);
        const norm = { ...n, box };
        allNodes.push({ node: norm, accent: n.color || z?.accent || T.trim });
        nodeCenterMap.set(norm.id, [box[0] + box[2] * 0.5, box[1] + box[3] * 0.5]);
      }
    }
    if (hub) {
      for (const f of resolveHubFacets(hub)) {
        nodeCenterMap.set(f.id, f.at);
      }
      if (hub.id && Array.isArray(hub.center)) {
        nodeCenterMap.set(hub.id, hub.center);
      }
    }

    // Render archival layers in strict bottom-to-top painter's order
    drawBackdropAndChrome(scene, P, hub?.center || [700, 456]);
    const targetHatch = drawHeaderAndLegend(scene, P, s, geo, data, edgeTypes);
    drawZones(scene, P, zones);
    drawHub(scene, P, hub, relatedMap, edgeMeta);
    for (const entry of allNodes) {
      drawNodeCard(scene, P, entry.node, entry.accent, targetHatch, relatedMap);
    }
    drawEdges(scene, P, edges, edgeMeta, nodeCenterMap);
    drawLedgers(scene, P, ledgers);
  }

  registry.register("faction-board", buildFactionBoard);
})(
  typeof module !== "undefined" ? require("./diagram-00-scene").AtlasScene : AtlasScene,
  typeof module !== "undefined" ? require("./diagram-00-scene").AtlasDiagramRegistry : AtlasDiagramRegistry,
);
