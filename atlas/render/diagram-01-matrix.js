// Mythograph v3 Diagram Archetype 01: Structural Correspondence & Synchronization Matrix (`archetype: "matrix"`).
// 100% data-driven declarative AtlasScene builder with Folio / Obsidian / Ink 3-theme parity
// and identical SVG + Canvas2D execution in both Node and browser environments.
((sceneMod, registry) => {
  const {
    num,
    r1,
    r2,
    parseHex,
    colorMix,
    luminance,
    theme,
    estWidth,
    wrapText,
    fitText,
    drawPlateChrome,
  } = sceneMod;

  // Calibrated Cormorant Garamond Bold / SemiBoldItalic width estimator verified against Chromium getBBox().
  // Bold uppercase characters in Cartographer/Bold.woff2 track ~18-22% wider than AtlasScene's base metric.
  function measureW(str, size, opts = {}) {
    const s = String(str ?? "");
    if (!s) return 0;
    const base = estWidth(s, size, opts);
    if (opts.italic) return base * 1.07;
    let upper = 0;
    for (let i = 0; i < s.length; i++) {
      if (s[i] >= "A" && s[i] <= "Z") upper++;
    }
    const upperFrac = upper / Math.max(1, s.length);
    return base * (1.10 + upperFrac * 0.14);
  }

  function fitCal(str, maxW, size, minSize = 7.5, opts = {}) {
    const s = String(str ?? "");
    let sz = num(size, 12);
    const min = num(minSize, 7.5);
    while (sz > min && measureW(s, sz, opts) > maxW) {
      sz = Math.max(min, sz - 0.35);
    }
    if (measureW(s, sz, opts) <= maxW) return { size: r1(sz), text: s };
    // Binary-search clean truncation using calibrated width
    const ell = "…";
    const ellW = measureW(ell, sz, opts);
    let lo = 1;
    let hi = s.length;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (measureW(s.slice(0, mid), sz, opts) + ellW <= maxW) lo = mid;
      else hi = mid - 1;
    }
    return { size: r1(sz), text: s.slice(0, Math.max(1, lo)).replace(/[\s,;:–-]+$/, "") + ell };
  }

  // Translate and uniformly scale an absolute-command SVG path string (M, L, H, V, C, Q, A, Z).
  function shiftPath(d, dx, dy, s = 1) {
    const tokens = String(d).match(/[A-Za-z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g);
    if (!tokens) return "";
    let out = "";
    let i = 0;
    let cmd = "";
    const nx = (v) => r2(parseFloat(v) * s + dx);
    const ny = (v) => r2(parseFloat(v) * s + dy);
    const ns = (v) => r2(parseFloat(v) * s);
    while (i < tokens.length) {
      if (/^[A-Za-z]$/.test(tokens[i])) {
        cmd = tokens[i++];
        if (cmd === "Z" || cmd === "z") {
          out += "Z ";
          continue;
        }
        out += cmd + " ";
      }
      if (cmd === "M" || cmd === "L" || cmd === "T") {
        out += `${nx(tokens[i++])} ${ny(tokens[i++])} `;
      } else if (cmd === "H") {
        out += `${nx(tokens[i++])} `;
      } else if (cmd === "V") {
        out += `${ny(tokens[i++])} `;
      } else if (cmd === "Q" || cmd === "S") {
        out += `${nx(tokens[i++])} ${ny(tokens[i++])} ${nx(tokens[i++])} ${ny(tokens[i++])} `;
      } else if (cmd === "C") {
        out += `${nx(tokens[i++])} ${ny(tokens[i++])} ${nx(tokens[i++])} ${ny(tokens[i++])} ${nx(tokens[i++])} ${ny(tokens[i++])} `;
      } else if (cmd === "A") {
        const rx = ns(tokens[i++]);
        const ry = ns(tokens[i++]);
        const rot = r2(parseFloat(tokens[i++]));
        const large = tokens[i++];
        const sweep = tokens[i++];
        out += `${rx} ${ry} ${rot} ${large} ${sweep} ${nx(tokens[i++])} ${ny(tokens[i++])} `;
      } else {
        i++;
      }
    }
    return out.trim();
  }

  function toGrayscaleHex(hex, minG = 28, maxG = 242) {
    const lum = luminance(hex);
    const g = Math.round(minG + Math.max(0, Math.min(1, lum)) * (maxG - minG));
    const h = g.toString(16).padStart(2, "0");
    return `#${h}${h}${h}`;
  }

  function adaptPhaseFill(hex, T) {
    if (!hex) return T.panelAlt;
    const lum = luminance(hex);
    if (T.ink) {
      if (lum > 0.55) {
        const g = Math.round(224 + Math.min(1, (lum - 0.55) / 0.45) * 26);
        const h = g.toString(16).padStart(2, "0");
        return `#${h}${h}${h}`;
      }
      const g = Math.round(32 + (lum / 0.55) * 44);
      const h = g.toString(16).padStart(2, "0");
      return `#${h}${h}${h}`;
    }
    if (T.dark) {
      // Preserve day->night rhythm in Obsidian: warm antique gilded ochre for bright phases,
      // deep velvety slate-indigo for twilight/night phases.
      if (lum > 0.56) return colorMix(hex, "#5e4622", 0.34);
      if (lum > 0.35) return colorMix(hex, "#1a293a", 0.32);
      return colorMix(hex, "#0b1220", 0.2);
    }
    return hex;
  }

  function phaseInkFor(bgHex, T) {
    const lum = luminance(bgHex);
    if (T.ink) return lum > 0.5 ? "#121212" : "#ffffff";
    if (T.dark) return lum > 0.52 ? "#1b1209" : "#f5ecd8";
    return lum > 0.52 ? "#261b11" : "#faf2dd";
  }

  function adaptSwatchColor(hex, T) {
    if (!hex) return T.panelAlt;
    if (T.ink) return toGrayscaleHex(hex, 24, 246);
    if (T.dark) {
      const lum = luminance(hex);
      if (lum < 0.14) return colorMix(hex, "#39485a", 0.25);
    }
    return hex;
  }

  function inkTrackTone(idx, total) {
    const palette = ["#141414", "#3d3d3d", "#636363", "#858585", "#292929", "#525252"];
    return palette[idx % palette.length];
  }

  function resolveAccent(hex, T, fallback, inkIdx = 0) {
    if (T.ink) return inkTrackTone(inkIdx, 5);
    return T.adapt(hex || fallback || T.trim, "accent");
  }

  // Pure inline vector 5-point engraved star (zero Unicode glyph dependencies).
  function drawStar(scene, cx, cy, outerR, fill, layer = "ornaments") {
    const innerR = outerR * 0.42;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? outerR : innerR;
      pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
    }
    scene.poly(pts, { fill, stroke: "none", layer });
  }

  // Pure inline vector infinity lemniscate (avoids WOFF2 missing Unicode glyphs).
  function drawInfinitySymbol(scene, cx, cy, rx, ry, stroke, sw, layer = "labels") {
    const d =
      `M ${r2(cx)} ${r2(cy)} ` +
      `C ${r2(cx + rx * 0.42)} ${r2(cy - ry)}, ${r2(cx + rx)} ${r2(cy - ry)}, ${r2(cx + rx)} ${r2(cy)} ` +
      `C ${r2(cx + rx)} ${r2(cy + ry)}, ${r2(cx + rx * 0.42)} ${r2(cy + ry)}, ${r2(cx)} ${r2(cy)} ` +
      `C ${r2(cx - rx * 0.42)} ${r2(cy - ry)}, ${r2(cx - rx)} ${r2(cy - ry)}, ${r2(cx - rx)} ${r2(cy)} ` +
      `C ${r2(cx - rx)} ${r2(cy + ry)}, ${r2(cx - rx * 0.42)} ${r2(cy + ry)}, ${r2(cx)} ${r2(cy)}`;
    scene.path(d, { fill: "none", stroke, sw, cap: "round", join: "round", layer });
  }

  // Pure inline vector break medallion (clock-reset rewind loop OR diamond threshold seal).
  function drawBreakMedallion(scene, cx, cy, rad, kind, color, T, layer = "ornaments") {
    const fillCol = T.ink ? "#141414" : T.adapt(color || T.accent, "accent");
    const fg = T.ink ? "#ffffff" : T.dark ? "#0d161f" : T.panel;
    const s = rad / 7.4;
    if (kind === "threshold") {
      const pts = [
        [cx, cy - rad * 1.08],
        [cx + rad * 1.08, cy],
        [cx, cy + rad * 1.08],
        [cx - rad * 1.08, cy],
      ];
      scene.poly(pts, { fill: fillCol, stroke: fg, sw: 1.2, layer });
      scene.line(cx - rad * 0.45, cy, cx + rad * 0.45, cy, { stroke: fg, sw: 1.15, cap: "round", layer });
      scene.line(cx, cy - rad * 0.45, cx, cy + rad * 0.45, { stroke: fg, sw: 1.15, cap: "round", layer });
      return;
    }
    scene.circle(cx, cy, rad, { fill: fillCol, stroke: fg, sw: 1.25, layer });
    scene.path(shiftPath("M 3.3 -1.2 A 3.6 3.6 0 1 1 0.8 -3.5", cx, cy, s), {
      fill: "none",
      stroke: fg,
      sw: Math.max(1.0, 1.35 * s),
      cap: "round",
      layer,
    });
    scene.poly(
      [
        [cx + 1.8 * s, cy - 5.4 * s],
        [cx - 1.6 * s, cy - 3.4 * s],
        [cx + 1.6 * s, cy - 1.6 * s],
      ],
      { fill: fg, stroke: "none", layer },
    );
  }

  // Celestial & maritime micro-emblems placed cleanly in the upper half of a phase-strip cell.
  function drawPhaseEmblem(scene, kind, cx, cy, bgHex, T, layer = "ornaments") {
    const darkBg = luminance(bgHex) < 0.52;
    const gold = T.ink ? (darkBg ? "#ffffff" : "#141414") : darkBg ? "#f7cf86" : T.trim;
    const pale = T.ink ? (darkBg ? "#e6e6e6" : "#303030") : darkBg ? "#faf2dd" : T.pen;
    if (kind === "firework") {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const r0 = 1.5;
        const rOut = i % 2 === 0 ? 5.2 : 3.4;
        scene.line(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut, {
          stroke: gold,
          sw: 0.95,
          cap: "round",
          layer,
        });
      }
      scene.circle(cx, cy, 1.25, { fill: pale, layer });
    } else if (kind === "moon") {
      scene.path(
        `M ${r2(cx + 2.2)} ${r2(cy - 4)} A 4.2 4.2 0 1 0 ${r2(cx + 2.2)} ${r2(cy + 4)} A 3.2 3.2 0 1 1 ${r2(cx + 2.2)} ${r2(cy - 4)} Z`,
        { fill: gold, opacity: 0.94, layer },
      );
    } else if (kind === "stars") {
      scene.circle(cx - 11, cy - 1.5, 1.05, { fill: gold, opacity: 0.88, layer });
      scene.circle(cx + 12, cy - 3.0, 1.3, { fill: pale, opacity: 0.92, layer });
      scene.circle(cx + 1, cy + 2.8, 0.95, { fill: gold, opacity: 0.8, layer });
    } else if (kind === "comet") {
      scene.path(`M ${r2(cx - 12)} ${r2(cy + 2.6)} Q ${r2(cx - 3)} ${r2(cy - 0.2)} ${r2(cx + 6)} ${r2(cy - 3.2)}`, {
        fill: "none",
        stroke: gold,
        sw: 1.2,
        cap: "round",
        opacity: 0.9,
        layer,
      });
      scene.path(`M ${r2(cx - 10)} ${r2(cy + 4)} Q ${r2(cx - 2)} ${r2(cy + 1.2)} ${r2(cx + 6)} ${r2(cy - 3.2)}`, {
        fill: "none",
        stroke: pale,
        sw: 0.65,
        opacity: 0.72,
        layer,
      });
      scene.circle(cx + 6.4, cy - 3.3, 1.8, { fill: pale, layer });
    } else if (kind === "infinity") {
      scene.circle(cx - 16, cy - 1, 1.0, { fill: gold, opacity: 0.8, layer });
      scene.circle(cx + 16, cy - 2, 1.15, { fill: pale, opacity: 0.85, layer });
    } else if (kind === "sun") {
      scene.circle(cx, cy, 2.5, { fill: gold, stroke: pale, sw: 0.6, layer });
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        scene.line(cx + Math.cos(a) * 3.6, cy + Math.sin(a) * 3.6, cx + Math.cos(a) * 5.6, cy + Math.sin(a) * 5.6, {
          stroke: gold,
          sw: 0.85,
          cap: "round",
          layer,
        });
      }
    } else if (kind === "wave" || kind === "calm") {
      const amp = kind === "calm" ? 1.4 : 2.5;
      scene.path(
        `M ${r2(cx - 13)} ${r2(cy)} Q ${r2(cx - 9.5)} ${r2(cy - amp)} ${r2(cx - 6)} ${r2(cy)} Q ${r2(cx - 2.5)} ${r2(cy + amp)} ${r2(cx + 1)} ${r2(cy)} Q ${r2(cx + 4.5)} ${r2(cy - amp)} ${r2(cx + 8)} ${r2(cy)} Q ${r2(cx + 11)} ${r2(cy + amp)} ${r2(cx + 14)} ${r2(cy)}`,
        { fill: "none", stroke: gold, sw: 1.05, cap: "round", opacity: 0.88, layer },
      );
    } else if (kind === "fog") {
      scene.line(cx - 12, cy - 2.5, cx + 10, cy - 2.5, { stroke: gold, sw: 0.95, cap: "round", opacity: 0.78, layer });
      scene.line(cx - 9, cy + 0.5, cx + 13, cy + 0.5, { stroke: pale, sw: 0.9, cap: "round", opacity: 0.68, layer });
      scene.line(cx - 11, cy + 3.5, cx + 7, cy + 3.5, { stroke: gold, sw: 0.85, cap: "round", opacity: 0.65, layer });
    } else if (kind === "flame") {
      scene.path(
        shiftPath("M 0 -5.2 C 2.4 -2.2 3.8 0.4 3.4 2.8 C 3.0 4.6 1.6 5.4 0 5.4 C -1.6 5.4 -3.0 4.6 -3.4 2.8 C -3.8 0.4 -2.4 -2.2 0 -5.2 Z", cx, cy, 0.95),
        { fill: gold, fillOp: 0.35, stroke: gold, sw: 1.0, join: "round", layer },
      );
      scene.path(shiftPath("M 0 -1.5 C 1.2 0.2 1.4 2.4 0 3.8 C -1.4 2.4 -1.2 0.2 0 -1.5 Z", cx, cy, 0.95), {
        fill: pale,
        opacity: 0.85,
        layer,
      });
    } else if (kind === "compass") {
      scene.circle(cx, cy, 4.4, { fill: "none", stroke: gold, sw: 0.85, opacity: 0.85, layer });
      scene.poly(
        [
          [cx, cy - 5.5],
          [cx + 1.5, cy],
          [cx, cy + 5.5],
          [cx - 1.5, cy],
        ],
        { fill: gold, layer },
      );
      scene.poly(
        [
          [cx - 5.2, cy],
          [cx, cy - 1.3],
          [cx + 5.2, cy],
          [cx, cy + 1.3],
        ],
        { fill: pale, opacity: 0.8, layer },
      );
    } else if (kind === "storm") {
      scene.path(shiftPath("M 1.2 -5.2 L -2.6 0.2 H 0.6 L -1.2 5.2 L 3.0 -0.4 H -0.2 Z", cx, cy, 0.95), {
        fill: gold,
        stroke: pale,
        sw: 0.45,
        layer,
      });
    }
  }

  // Minimalist steel-engraved vector micro-emblems (~19x16px centered at cx, cy),
  // covering both anatomical and maritime/literary symbol vocabularies using pure AtlasScene commands.
  function drawEmblem(scene, kind, cx, cy, scale, T, layer = "nodes") {
    if (!kind) return;
    const s = num(scale, 1);
    const stroke = T.pen;
    const accent = T.ink ? "#444444" : T.trim;
    const crimson = T.ink ? "#222222" : T.accent;
    const fillOp = T.ink ? 0.14 : T.dark ? 0.26 : 0.16;
    const p = (d, st) => scene.path(shiftPath(d, cx, cy, s), { cap: "round", join: "round", layer, ...st });
    const c = (ox, oy, r, st) => scene.circle(cx + ox * s, cy + oy * s, r * s, { layer, ...st });

    switch (kind) {
      case "kidney":
        p("M -2.8 -7 C 3.8 -7.5 8 -3.6 8 0 C 8 4.2 3.8 7.5 -2.2 7 C -5.5 6.5 -7 3.8 -4.6 1.6 C -3.2 0.5 -3.2 -0.5 -4.6 -1.6 C -7 -3.8 -6 -6.8 -2.8 -7 Z", {
          fill: accent, fillOp, stroke, sw: 1.15,
        });
        p("M -4.2 0 H -8.5 M -5.2 -1.4 L -8 -2.8", { fill: "none", stroke, sw: 0.9 });
        break;
      case "genitals":
        p("M 0 -7.4 C 3.2 -4.2 3.8 0.8 0 6 C -3.8 0.8 -3.2 -4.2 0 -7.4 Z", { fill: accent, fillOp, stroke, sw: 1.1 });
        p("M -1 5.6 C -5.6 4.2 -8 -1 -6 -5.2 C -3.2 -3.2 -1.8 0.4 -1 5.6 Z", { fill: accent, fillOp, stroke, sw: 0.95 });
        p("M 1 5.6 C 5.6 4.2 8 -1 6 -5.2 C 3.2 -3.2 1.8 0.4 1 5.6 Z", { fill: accent, fillOp, stroke, sw: 0.95 });
        p("M -5.2 7 Q 0 5.2 5.2 7", { fill: "none", stroke, sw: 0.95 });
        break;
      case "heart":
        p("M 0 7 C -4.8 3.2 -7.6 -0.5 -7.6 -3.2 C -7.6 -6 -5.2 -7.4 -2.8 -6.8 C -1.1 -6.2 -0.4 -4.8 0 -3.6 C 0.4 -4.8 1.3 -6.2 3 -6.8 C 5.4 -7.4 7.6 -5.8 7.6 -3.2 C 7.6 -0.5 4.8 3.2 0 7 Z", {
          fill: crimson, fillOp: fillOp + 0.04, stroke, sw: 1.15,
        });
        p("M -1.4 -5.4 V -8 M 1.4 -5.8 L 2.8 -8.2", { fill: "none", stroke, sw: 0.9 });
        break;
      case "lungs":
        p("M 0 -7.8 V 1.4 M 0 -2.2 L -3.2 0 M 0 -2.2 L 3.2 0", { fill: "none", stroke, sw: 1.05 });
        p("M -1.8 -4.2 C -6 -3.8 -8.4 0.4 -8 4.6 C -7.6 7 -5.2 7.4 -2 6 L -1.6 -4.2 Z", { fill: accent, fillOp, stroke, sw: 1.05 });
        p("M 1.8 -4.2 C 6 -3.8 8.4 0.4 8 4.6 C 7.6 7 5.2 7.4 2 6 L 1.6 -4.2 Z", { fill: accent, fillOp, stroke, sw: 1.05 });
        break;
      case "oesophagus":
        p("M -4.2 -7.4 C -4.2 -3.8 -1.8 -2.2 -1.8 0.5 C -1.8 3.2 -3.2 5.2 -1.8 7.4 M 4.2 -7.4 C 4.2 -3.8 1.8 -2.2 1.8 0.5 C 1.8 3.2 3.2 5.2 1.8 7.4", {
          fill: "none", stroke, sw: 1.15,
        });
        p("M -3.8 -7 Q 0 -5.2 3.8 -7", { fill: "none", stroke, sw: 0.9 });
        p("M -1.6 -1.4 Q 0 0 1.6 -1.4 M -1.6 2.2 Q 0 3.6 1.6 2.2", { fill: "none", stroke, sw: 0.85, opacity: 0.72 });
        break;
      case "brain":
        p("M -0.6 -6.5 C -4.8 -7 -8 -4.2 -8 -0.5 C -8.2 2.8 -5.8 6 -2 6.4 C -1.1 6.4 -0.6 5.6 -0.6 4.6 Z", { fill: accent, fillOp, stroke, sw: 1.1 });
        p("M 0.6 -6.5 C 4.8 -7 8 -4.2 8 -0.5 C 8.2 2.8 5.8 6 2 6.4 C 1.1 6.4 0.6 5.6 0.6 4.6 Z", { fill: accent, fillOp, stroke, sw: 1.1 });
        p("M -5.2 -2.8 Q -2.8 -1.4 -4.6 1.4 M 5.2 -2.8 Q 2.8 -1.4 4.6 1.4 M -4.2 3.2 Q -2.4 2.2 -1.8 4.2 M 4.2 3.2 Q 2.4 2.2 1.8 4.2", {
          fill: "none", stroke, sw: 0.8,
        });
        break;
      case "blood":
        p("M 0 -7.4 C 3 -3 5.6 0.2 5.6 3 C 5.6 6 3.2 7.6 0 7.6 C -3.2 7.6 -5.6 6 -5.6 3 C -5.6 0.2 -3 -3 0 -7.4 Z", {
          fill: crimson, fillOp: fillOp + 0.08, stroke, sw: 1.15,
        });
        p("M -2.2 2.6 C -2.2 4.2 -1.2 5.2 0 5.4", { fill: "none", stroke, sw: 0.85, opacity: 0.75 });
        break;
      case "ear":
        p("M -3.8 -4.2 C -3.2 -7.4 1.4 -8.2 4.4 -5.8 C 7.2 -3.6 7 1.2 4.2 4 C 2.6 5.6 1.4 7.6 -1.1 7.4 C -3.4 7.2 -4.2 5.4 -3.2 3.8", {
          fill: accent, fillOp, stroke, sw: 1.15,
        });
        p("M -1.4 -3 C 0 -4.6 3.2 -3.8 3.5 -1.4 C 3.6 0.9 1.4 2.4 0 1.6 C -1.1 1 -0.9 -0.7 0.5 -0.9", { fill: "none", stroke, sw: 0.95 });
        break;
      case "muscle":
        p("M -8.5 0 C -4.8 -5 4.8 -5 8.5 0 C 4.8 5 -4.8 5 -8.5 0 Z", { fill: accent, fillOp, stroke, sw: 1.15 });
        p("M -6 0 Q 0 -2.4 6 0 M -6 0 Q 0 2.4 6 0 M -8.5 0 H -10 M 8.5 0 H 10", { fill: "none", stroke, sw: 0.85 });
        break;
      case "eye":
        p("M -8.8 0 C -5.5 -5 5.5 -5 8.8 0 C 5.5 5 -5.5 5 -8.8 0 Z", { fill: accent, fillOp, stroke, sw: 1.15 });
        c(0, 0, 3.2, { fill: "none", stroke, sw: 1.05 });
        c(0, 0, 1.35, { fill: stroke });
        p("M -6.6 -5.4 Q 0 -7.6 6.6 -5.4", { fill: "none", stroke, sw: 0.8, opacity: 0.7 });
        break;
      case "womb":
        p("M 0 -7 C 4.2 -7 6.5 -3.6 5.4 0.5 C 4.5 3.8 2 5.8 0 7.4 C -2 5.8 -4.5 3.8 -5.4 0.5 C -6.5 -3.6 -4.2 -7 0 -7 Z", {
          fill: accent, fillOp, stroke, sw: 1.15,
        });
        p("M -4.6 -4.2 C -7 -5.6 -8.8 -4.6 -8.4 -2.6 M 4.6 -4.2 C 7 -5.6 8.8 -4.6 8.4 -2.6", { fill: "none", stroke, sw: 0.95 });
        c(0, -0.8, 2, { fill: "none", stroke, sw: 0.9 });
        break;
      case "locomotor":
        c(0, -5.8, 2, { fill: accent, fillOp, stroke, sw: 1.1 });
        p("M 0 -3.8 L -3.6 1.8 L -6.8 7 M 0 -3.8 L 4 1.4 L 6.4 7 M -4.2 -0.8 L 4.2 -0.8", { fill: "none", stroke, sw: 1.15 });
        p("M -8.5 7.2 H 8.5", { fill: "none", stroke, sw: 0.75, opacity: 0.65 });
        break;
      case "nerves":
        p("M 0 -7.4 V 7.4 M 0 -3.8 L -5.6 -6.5 M 0 -2.8 L 5.6 -6 M 0 0 L -7 -1.4 M 0 0.4 L 7 -0.4 M 0 3.2 L -5.6 6 M 0 3.8 L 5.6 6.4", {
          fill: "none", stroke, sw: 1.05,
        });
        c(0, 0, 1.9, { fill: T.panel, stroke, sw: 1.05 });
        break;
      case "skeleton":
        p("M 0 -7.4 V 7.4", { fill: "none", stroke, sw: 1.2 });
        p("M -5.6 -5 C -5.6 -6.4 5.6 -6.4 5.6 -5 M -6.5 -2 C -6.5 -3.3 6.5 -3.3 6.5 -2 M -5.6 1.2 C -5.6 -0.1 5.6 -0.1 5.6 1.2 M -4.2 4.2 C -4.2 3.1 4.2 3.1 4.2 4.2", {
          fill: "none", stroke, sw: 1.05,
        });
        c(0, -6.8, 1.35, { fill: stroke });
        break;
      case "flesh":
        p("M -8 -2.8 C -4.2 -6 -1 -6 1.8 -2.8 C 4.2 -0.4 6.5 -0.8 8 -2.8", { fill: "none", stroke, sw: 1.1 });
        p("M -8.4 1 C -4.2 -2.2 0.4 -2.2 3.8 1 C 5.6 2.8 7.2 2.5 8.4 1", { fill: "none", stroke, sw: 1.15 });
        p("M -7.5 5 C -3.2 2 1.4 2 4.6 5 C 6 6.2 7 6 8 5", { fill: "none", stroke, sw: 1.05, opacity: 0.82 });
        break;
      // Maritime & literary symbolic set
      case "trumpet":
        p("M -8.5 1.8 L 4.5 -4.2 L 7.8 3.2 L -7.0 4.6 Z", { fill: accent, fillOp, stroke, sw: 1.15 });
        p("M 4.5 -4.2 C 7.2 -5.2 9.4 -1.2 7.8 3.2", { fill: "none", stroke, sw: 1.05 });
        p("M -9.2 6.8 Q -3 4.8 3.5 6.8 Q 7 7.8 9.8 6.4", { fill: "none", stroke, sw: 0.85, opacity: 0.72 });
        break;
      case "chains":
        p("M -8.8 -2.6 H -2.2 C -0.4 -2.6 -0.4 2.6 -2.2 2.6 H -8.8 C -10.5 2.6 -10.5 -2.6 -8.8 -2.6 Z", { fill: accent, fillOp, stroke, sw: 1.1 });
        p("M 2.2 -2.6 H 8.8 C 10.5 -2.6 10.5 2.6 8.8 2.6 H 2.2 C 0.4 2.6 0.4 -2.6 2.2 -2.6 Z", { fill: accent, fillOp, stroke, sw: 1.1 });
        p("M -3.5 0 H 3.5 M -1.6 -5.6 L 1.6 5.6", { fill: "none", stroke: crimson, sw: 1.15 });
        break;
      case "letter":
        p("M -8.6 -5.2 H 8.6 V 5.6 H -8.6 Z", { fill: accent, fillOp, stroke, sw: 1.1 });
        p("M -8.6 -5.2 L 0 1.4 L 8.6 -5.2", { fill: "none", stroke, sw: 1.0 });
        c(0, 1.4, 2.3, { fill: crimson, fillOp: 0.82, stroke, sw: 0.75 });
        break;
      case "lamp":
        p("M -5.5 5.4 H 5.5 L 4.4 -1.8 H -4.4 Z", { fill: accent, fillOp, stroke, sw: 1.1 });
        p("M -2.6 -1.8 V -4.8 H 2.6 V -1.8 M 4.4 0.4 C 7.6 0.4 7.6 4.0 4.8 4.0", { fill: "none", stroke, sw: 1.0 });
        p("M -7.6 6.8 H 7.6 M -1.8 -6.6 L 1.8 -3.4 M 1.8 -6.6 L -1.8 -3.4", { fill: "none", stroke, sw: 0.85, opacity: 0.72 });
        break;
      case "ambergris":
        p("M -5.8 -4.4 C -1.5 -7.2 4.8 -6.2 7.2 -2.2 C 9.2 1.2 6.8 6.4 1.6 6.8 C -3.8 7.2 -8.4 4.2 -8.0 -0.4 C -7.8 -2.2 -7.0 -3.6 -5.8 -4.4 Z", {
          fill: accent, fillOp: fillOp + 0.08, stroke, sw: 1.1,
        });
        c(-0.5, 0.2, 2.5, { fill: T.panel, stroke, sw: 0.9 });
        p("M -4.2 -8.0 Q -2.8 -6.2 -4.2 -4.6 M 0.8 -8.6 Q 2.2 -6.8 0.8 -5.0 M 5.2 -7.4 Q 6.4 -5.8 5.2 -4.2", {
          fill: "none", stroke, sw: 0.8, opacity: 0.72,
        });
        break;
      case "ivory-arm":
        p("M -7.8 -5.6 L 7.8 5.6 M -7.8 5.6 L 7.8 -5.6", { fill: "none", stroke, sw: 2.0 });
        c(-8.0, -5.8, 1.8, { fill: T.panel, stroke, sw: 0.95 });
        c(8.0, 5.8, 1.8, { fill: T.panel, stroke, sw: 0.95 });
        c(-8.0, 5.8, 1.8, { fill: T.panel, stroke, sw: 0.95 });
        c(8.0, -5.8, 1.8, { fill: T.panel, stroke, sw: 0.95 });
        c(0, 0, 2.2, { fill: accent, fillOp: 0.45, stroke, sw: 0.9 });
        break;
      case "flag":
        p("M -6.8 7.2 V -7.4", { fill: "none", stroke, sw: 1.25 });
        p("M -6.8 -6.6 C -2.0 -8.2 3.2 -4.2 8.4 -5.8 V 1.0 C 3.2 2.6 -2.0 -1.4 -6.8 0.2 Z", {
          fill: accent, fillOp: fillOp + 0.08, stroke, sw: 1.05,
        });
        p("M -3.5 -3.6 L 4.5 -2.2", { fill: "none", stroke, sw: 0.85, opacity: 0.72 });
        break;
      case "whaleboat":
        p("M -9.8 1.2 C -6.2 5.4 6.2 5.4 9.8 1.2 L 7.2 -0.6 H -7.2 Z", { fill: accent, fillOp, stroke, sw: 1.15 });
        p("M -3.6 -0.6 L -6.8 -6.4 M 3.6 -0.6 L 6.8 -6.4 M -1.2 -0.6 V -5.0", { fill: "none", stroke, sw: 0.95 });
        p("M -10.5 6.2 Q -5 4.4 0 6.2 Q 5 8.0 10.5 6.2", { fill: "none", stroke, sw: 0.85, opacity: 0.72 });
        break;
      case "harpoon":
        p("M -8.2 6.8 L 6.6 -6.4", { fill: "none", stroke, sw: 1.35 });
        p("M 6.6 -6.4 L 1.6 -5.6 L 5.4 -1.6 Z", { fill: crimson, fillOp: 0.65, stroke, sw: 1.0 });
        p("M -4.2 3.2 C -1.8 5.8 3.2 6.4 6.4 3.6 C 8.4 1.8 7.6 -1.0 5.4 -1.6", {
          fill: "none", stroke, sw: 0.85, dash: [2, 1.5],
        });
        break;
      case "whale":
        p("M -9.2 1.2 C -7.6 -4.6 0.4 -6.2 6.0 -2.6 C 8.2 -1.2 9.4 1.4 8.6 3.6 C 5.4 4.8 -4.4 4.8 -9.2 1.2 Z", {
          fill: accent, fillOp, stroke, sw: 1.15,
        });
        p("M -9.2 1.2 L -11.6 -2.4 M -9.2 1.2 L -11.4 4.2", { fill: "none", stroke, sw: 1.05 });
        c(4.2, -0.4, 0.9, { fill: stroke });
        break;
      case "compass":
        c(0, 0, 6.8, { fill: accent, fillOp, stroke, sw: 1.1 });
        scene.poly([[cx, cy - 6.2 * s], [cx + 1.8 * s, cy], [cx, cy + 6.2 * s], [cx - 1.8 * s, cy]], { fill: stroke, layer });
        scene.poly([[cx - 6.0 * s, cy], [cx, cy - 1.5 * s], [cx + 6.0 * s, cy], [cx, cy + 1.5 * s]], { fill: accent, stroke, sw: 0.6, layer });
        break;
      case "coin":
        c(0, 0, 6.8, { fill: accent, fillOp: fillOp + 0.1, stroke, sw: 1.15 });
        c(0, 0, 4.4, { fill: "none", stroke, sw: 0.75, dash: [1.8, 1.4] });
        c(0, 0, 1.4, { fill: stroke });
        break;
      case "anchor":
        p("M 0 -6.4 V 6.6 M -4.2 -3.2 H 4.2 M -6.8 2.4 C -5.8 6.4 -2.8 7.2 0 6.6 C 2.8 7.2 5.8 6.4 6.8 2.4", {
          fill: "none", stroke, sw: 1.15,
        });
        c(0, -6.8, 1.6, { fill: "none", stroke, sw: 1.0 });
        break;
      default:
        c(0, 0, 5.2, { fill: accent, fillOp, stroke, sw: 1.1 });
        c(0, 0, 1.8, { fill: stroke });
        break;
    }
  }

  function normalizeLines(val) {
    if (Array.isArray(val)) return val.map((x) => String(x)).filter(Boolean);
    if (val === undefined || val === null || val === "") return [];
    return [String(val)];
  }

  function getCell(spec, rowId, col, colIdx) {
    if (spec.cells && Object.hasOwn(spec.cells, rowId)) {
      const bucket = spec.cells[rowId];
      if (Array.isArray(bucket)) return bucket[colIdx];
      if (bucket && typeof bucket === "object") {
        if (Object.hasOwn(bucket, col.id)) return bucket[col.id];
        if (Object.hasOwn(bucket, String(colIdx))) return bucket[String(colIdx)];
      }
    }
    if (col.cells && Object.hasOwn(col.cells, rowId)) return col.cells[rowId];
    return undefined;
  }

  function canonicalRowType(t) {
    if (t === "phase-strip") return "phase";
    if (t === "column-header") return "header";
    if (t === "emblem-text") return "emblem";
    if (t === "text-symmetry") return "pill";
    return t || "text";
  }

  // Draw right-aligned masthead archival key / legend plaque inside chrome header band.
  function drawLegendPlaque(scene, legend, T, rightX) {
    if (!legend) return;
    const lx = num(legend.x, 774);
    const ly = 23;
    const lw = rightX - lx;
    const lh = 63;

    scene.rect(lx, ly, lw, lh, {
      rx: 3,
      fill: T.panel,
      fillOp: 0.94,
      stroke: T.pen,
      sw: 1.1,
      layer: "legend",
    });
    scene.rect(lx + 2.8, ly + 2.8, lw - 5.6, lh - 5.6, {
      rx: 2,
      fill: "none",
      stroke: T.trim,
      sw: 0.6,
      opacity: 0.72,
      layer: "legend",
    });

    const hdrTitle = legend.title || "KEY TO SCHEMAS & VISUAL ENCODINGS";
    scene.text(hdrTitle.toUpperCase(), lx + 11, ly + 14.2, {
      size: 8.6,
      ls: 1.2,
      fill: T.trim,
      anchor: "start",
      layer: "legend",
    });
    scene.line(lx + 11, ly + 18.2, lx + lw - 11, ly + 18.2, {
      stroke: T.grid,
      sw: 0.65,
      opacity: 0.75,
      layer: "legend",
    });

    const rows = Array.isArray(legend.rows) ? legend.rows : [];
    const hasFoot = Boolean(legend.footnote);
    const rowYs = rows.length === 1 ? [ly + 35] : hasFoot ? [ly + 30.8, ly + 45.8] : [ly + 33, ly + 50];

    for (let ri = 0; ri < Math.min(2, rows.length); ri++) {
      const items = rows[ri] || [];
      const ry = rowYs[ri];
      const leftItems = items.filter((it) => it.align !== "end");
      const rightItems = items.filter((it) => it.align === "end");

      // Measure natural widths and distribute smoothly across available plaque width.
      const rightW = rightItems.reduce((acc, it) => acc + measureW(it.label, 8.7, { italic: !!it.italic }) + 12, 0);
      const availW = lw - 22 - rightW;
      let cx = lx + 11;

      const measured = leftItems.map((it) => {
        const iconW = it.kind === "text" ? 0 : it.kind === "ribbon" ? 21 : it.kind === "break" ? 15 : 18;
        const txtW = measureW(it.label, 8.8, { italic: !!it.italic });
        return { it, iconW, total: iconW + (iconW ? 4 : 0) + txtW };
      });
      const sumW = measured.reduce((a, m) => a + m.total, 0);
      const extraGap = leftItems.length > 1 ? Math.max(5, Math.min(28, (availW - sumW) / (leftItems.length - 1))) : 0;

      for (let idx = 0; idx < measured.length; idx++) {
        const { it, iconW } = measured[idx];
        const col = resolveAccent(it.color, T, T.trim, idx);
        if (it.kind === "swatch" || it.kind === "swatch-inset") {
          const swFill = adaptSwatchColor(it.color || T.accent, T);
          scene.rect(cx, ry - 7.5, 14.5, 8.8, {
            rx: 1.2,
            fill: swFill,
            stroke: T.pen,
            sw: 0.75,
            layer: "legend",
          });
          if (it.kind === "swatch-inset") {
            scene.rect(cx + 1.8, ry - 5.7, 10.9, 5.2, {
              fill: "none",
              stroke: T.ink ? "#ffffff" : T.panel,
              sw: 0.7,
              layer: "legend",
            });
          }
        } else if (it.kind === "blank") {
          scene.rect(cx, ry - 7.5, 14.5, 8.8, {
            rx: 1.2,
            fill: "none",
            stroke: T.muted,
            sw: 0.8,
            dash: [2, 1.5],
            layer: "legend",
          });
        } else if (it.kind === "break") {
          drawBreakMedallion(scene, cx + 6, ry - 3.1, 5.4, it.breakKind || "clock-reset", it.color || T.accent, T, "legend");
        } else if (it.kind === "pill") {
          scene.rect(cx, ry - 7.5, 14.5, 8.8, {
            rx: 1.8,
            fill: col,
            fillOp: T.ink ? 0.14 : 0.2,
            stroke: col,
            sw: 0.85,
            layer: "legend",
          });
        } else if (it.kind === "ribbon") {
          scene.path(
            `M ${r2(cx)} ${r2(ry - 3.2)} C ${r2(cx + 5.5)} ${r2(ry - 7)}, ${r2(cx + 11.5)} ${r2(ry + 0.6)}, ${r2(cx + 17)} ${r2(ry - 3.2)}`,
            { fill: "none", stroke: col, sw: 3.2, cap: "round", layer: "legend" },
          );
        } else if (it.kind === "meter") {
          scene.rect(cx, ry - 6.6, 15, 6.2, { rx: 1.5, fill: T.panelAlt, stroke: T.border, sw: 0.7, layer: "legend" });
          scene.rect(cx + 0.8, ry - 5.8, 9.5, 4.6, { rx: 1, fill: col, layer: "legend" });
        }
        const tx = cx + (iconW ? iconW + 3.5 : 0);
        scene.text(it.label, tx, ry, {
          size: 8.8,
          italic: !!it.italic,
          fill: it.kind === "break" ? col : it.italic ? T.muted : T.pen,
          anchor: "start",
          layer: "legend",
        });
        cx += measured[idx].total + extraGap;
      }

      if (rightItems.length) {
        const rit = rightItems[0];
        scene.text(rit.label, lx + lw - 11, ry, {
          size: 8.6,
          italic: rit.italic !== false,
          fill: T.muted,
          anchor: "end",
          layer: "legend",
        });
      }
    }

    if (hasFoot) {
      const f = fitText(legend.footnote, lw - 22, 8.4, 7.4, { italic: true });
      scene.text(f.text, lx + 11, ly + lh - 5.5, {
        size: f.size,
        italic: true,
        fill: T.muted,
        anchor: "start",
        layer: "legend",
      });
    }
  }

  function buildMatrix(scene, spec, c, geo, data, dv = null) {
    const T = theme(c);
    const allCols = Array.isArray(spec.columns) ? spec.columns : [];
    const allN = allCols.length;
    const hasLegend = Boolean(spec.legend);

    const chrome = drawPlateChrome(scene, c, {
      kicker: geo?.kicker || spec.eyebrow || "MYTHOGRAPH · STRUCTURAL MATRIX",
      title: spec.title || data?.title || data?.name || "Structural Matrix",
      subtitle: geo?.subtitle || spec.subtitle || "",
      edition: hasLegend ? "" : geo?.edition || "",
      headerAlign: "left",
      footerLeft: spec.colophon?.left || (geo?.note ? geo.note.slice(0, 150) : ""),
      footerRight: spec.colophon?.right || "MYTHOGRAPH · ARCHETYPE: MATRIX",
    });

    if (hasLegend) {
      drawLegendPlaque(scene, spec.legend, T, chrome.rightX);
    }

    if (!allN) {
      scene.text("No columns defined in matrix specification.", 700, 480, {
        size: 16,
        italic: true,
        fill: T.muted,
        anchor: "middle",
        layer: "labels",
      });
      return;
    }

    // Dynamic state normalization (null/empty/default keeps exact static pipeline!)
    const dynMode = dv?.mode || null;
    const dynLens = dv?.lens || null;
    const dynFocusId = dv?.focusId || null;
    const dynStep = dv?.step !== undefined && dv?.step !== null && Number.isFinite(dv.step) ? Math.round(dv.step) : null;
    const dynFilterArr = Array.isArray(dv?.filterIds) ? dv.filterIds : [];
    const isDynamic = Boolean(dynMode || dynLens || dynFocusId || dynStep !== null || dynFilterArr.length);
    const isDensity = dynMode === "density";

    const groupsAll = Array.isArray(spec.groups) ? spec.groups : [];
    const motifLanesAll = Array.isArray(spec.motifs?.lanes) ? spec.motifs.lanes : [];
    const ribbonTracksAll = Array.isArray(spec.ribbons?.tracks) ? spec.ribbons.tracks : [];
    const groupIdSet = new Set(groupsAll.map((g) => String(g.id)));
    const motifIdSet = new Set(motifLanesAll.map((m) => String(m.id)));
    const colIdSet = new Set(allCols.map((cl) => String(cl.id)));

    const filterGroups = new Set();
    const filterMotifs = new Set();
    const filterCols = new Set();
    if (isDynamic) {
      if (dynLens && groupIdSet.has(dynLens)) filterGroups.add(dynLens);
      else if (dynLens && motifIdSet.has(dynLens)) filterMotifs.add(dynLens);
      for (const fid of dynFilterArr) {
        if (groupIdSet.has(fid)) filterGroups.add(fid);
        else if (motifIdSet.has(fid)) filterMotifs.add(fid);
        else if (colIdSet.has(fid)) filterCols.add(fid);
      }
    }

    // Compute per-column density score (motifStopCount * 3 + ribbonWeightSum)
    const colMotifCounts = new Array(allN).fill(0);
    for (const lane of motifLanesAll) {
      if (filterMotifs.size && !filterMotifs.has(String(lane.id))) continue;
      for (const st of lane.stops || []) {
        if (Number.isInteger(st.col) && st.col >= 0 && st.col < allN) colMotifCounts[st.col]++;
      }
    }
    const colRibbonSums = new Array(allN).fill(0);
    for (const tr of ribbonTracksAll) {
      const wts = Array.isArray(tr.weights) ? tr.weights : [];
      for (let i = 0; i < allN; i++) colRibbonSums[i] += num(wts[i], 0);
    }

    let activeEntries = allCols.map((col, idx) => ({
      col,
      origIdx: idx,
      motifCount: colMotifCounts[idx],
      ribbonSum: r1(colRibbonSums[idx]),
      density: r1(colMotifCounts[idx] * 3 + colRibbonSums[idx]),
    }));

    if (isDynamic && (filterGroups.size || filterCols.size)) {
      const filtered = activeEntries.filter((e) => {
        const gId = String(e.col.group ?? e.col.part ?? "");
        const matchG = !filterGroups.size || filterGroups.has(gId);
        const matchC = !filterCols.size || filterCols.has(String(e.col.id));
        return matchG && matchC;
      });
      if (filtered.length) activeEntries = filtered;
    }

    if (isDensity) {
      activeEntries.sort((a, b) => b.density - a.density || a.origIdx - b.origIdx);
    }

    const cols = activeEntries.map((e) => e.col);
    const origIdxs = activeEntries.map((e) => e.origIdx);
    const origToVis = new Map();
    for (let i = 0; i < activeEntries.length; i++) origToVis.set(activeEntries[i].origIdx, i);
    const N = cols.length;
    const isFiltered = N !== allN;

    // Resolve active scrubbed/focused column
    let activeOrigIdx = -1;
    if (isDynamic) {
      if (dynFocusId) {
        const byId = allCols.findIndex((cl) => String(cl.id) === dynFocusId);
        if (byId >= 0) activeOrigIdx = byId;
      }
      if (activeOrigIdx < 0 && dynStep !== null) {
        activeOrigIdx = Math.max(0, Math.min(allN - 1, dynStep));
      }
    }
    const activeVisIdx = activeOrigIdx >= 0 && origToVis.has(activeOrigIdx) ? origToVis.get(activeOrigIdx) : -1;
    const colAlpha = (visIdx) => (!isDynamic || activeVisIdx < 0 ? 1 : visIdx === activeVisIdx ? 1 : 0.34);

    // Shared archival patterns (created once per scene)
    const emptyHatchPaint = scene.pattern("mat_empty_hatch", {
      kind: "hatch",
      spacing: 7,
      angle: 45,
      color: T.grid,
      op: T.ink ? 0.25 : 0.34,
      width: 0.65,
    });
    const inkDotsPaint = T.ink
      ? scene.pattern("mat_ink_dots", { kind: "dots", spacing: 5, color: "#141414", op: 0.24, r: 0.8 })
      : null;
    const inkHatchPaint = T.ink
      ? scene.pattern("mat_ink_hatch", { kind: "hatch", spacing: 5, angle: 45, color: "#141414", op: 0.24, width: 0.7 })
      : null;

    // -----------------------------------------------------------------------
    // 1. HORIZONTAL GEOMETRY (Left Axis Rail + Grouped Column Spine)
    // -----------------------------------------------------------------------
    const railX = chrome.leftX;
    const railW = num(spec.railWidth, 134);
    const railGap = 6;
    const matrixX = railX + railW + railGap;
    const matrixRight = chrome.rightX;
    const matrixW = matrixRight - matrixX;

    const groups = groupsAll;
    const groupTransitions = new Set();
    if (!isDensity) {
      if (!isFiltered && groups.length > 1) {
        for (let gi = 1; gi < groups.length; gi++) {
          const startCol = groups[gi]?.columns?.[0];
          if (Number.isInteger(startCol) && startCol > 0 && startCol < N) {
            groupTransitions.add(startCol);
          }
        }
      } else {
        for (let i = 1; i < N; i++) {
          const gPrev = cols[i - 1].group ?? cols[i - 1].part;
          const gCur = cols[i].group ?? cols[i].part;
          if (gCur && gPrev && gCur !== gPrev) groupTransitions.add(i);
        }
      }
    }
    const groupGutter = N <= 10 ? 12 : N <= 14 ? 10 : 8;
    const totalGutters = groupTransitions.size * groupGutter;
    const colW = (matrixW - totalGutters) / N;

    const colBounds = [];
    let cursorX = matrixX;
    for (let i = 0; i < N; i++) {
      if (groupTransitions.has(i)) cursorX += groupGutter;
      colBounds.push({
        x0: cursorX,
        x1: cursorX + colW,
        cx: cursorX + colW * 0.5,
        w: colW,
      });
      cursorX += colW;
    }

    // -----------------------------------------------------------------------
    // 2. VERTICAL LAYOUT ALLOCATOR (Exact fit inside chrome.topY .. chrome.bottomY)
    // -----------------------------------------------------------------------
    const rows = Array.isArray(spec.rows) ? spec.rows : [];
    const ribbons = spec.ribbons && Array.isArray(spec.ribbons.tracks) && spec.ribbons.tracks.length ? spec.ribbons : null;
    const motifs = spec.motifs && Array.isArray(spec.motifs.lanes) && spec.motifs.lanes.length ? spec.motifs : null;
    const substrip = spec.substrip || spec.insetStrip || null;
    const hasSubstrip = Boolean(substrip && Array.isArray(substrip.items) && substrip.items.length);

    const rowGap = 2;
    const secGap = 6;
    const availH = chrome.bottomY - chrome.topY;

    const groupH = groups.length ? 23 : 0;
    const bridgeH = hasSubstrip ? 18 : 0;

    const defaultRowH = (row) => {
      if (Number.isFinite(row.height) && row.height > 0) return row.height;
      const t = canonicalRowType(row.type);
      if (t === "phase") return 42;
      if (t === "header") return 52;
      if (t === "swatch") return 46;
      if (t === "emblem") return 58;
      if (t === "meter") return 40;
      if (t === "pill") {
        const hasSym = Array.isArray(row.symmetries) && row.symmetries.length > 0;
        const needsDedicatedLegend = hasSym && !Array.isArray(row.symmetryLegendSpan);
        return needsDedicatedLegend ? 72 : hasSym ? 60 : 42;
      }
      return 38;
    };

    const rowDesired = rows.map(defaultRowH);
    const ribDesired = ribbons ? Math.max(112, 34 + ribbons.tracks.length * 29) : 0;
    const motDesired = motifs ? 16 + motifs.lanes.length * 26 : 0;
    const subThreadCount = hasSubstrip && Array.isArray(substrip.threads) ? substrip.threads.length : 0;
    const subDesired = hasSubstrip ? 74 + (subThreadCount >= 2 ? 40 : subThreadCount === 1 ? 24 : 8) : 0;

    const fixedGaps =
      (groupH ? 2 : 0) +
      Math.max(0, rows.length - 1) * rowGap +
      (ribbons ? secGap : 0) +
      (motifs ? secGap : 0) +
      (hasSubstrip ? (motifs || ribbons ? 2 : secGap) + bridgeH : 0);

    const totalDesired =
      groupH +
      rowDesired.reduce((a, b) => a + b, 0) +
      ribDesired +
      motDesired +
      subDesired +
      fixedGaps;

    // Proportional scaling so layout fills [chrome.topY .. chrome.bottomY] cleanly without overflow or wasted gap.
    const flexDesired = totalDesired - fixedGaps - groupH;
    const flexTarget = availH - fixedGaps - groupH;
    const scaleY = flexDesired > 0 ? flexTarget / flexDesired : 1;

    let y = chrome.topY;
    const groupY = groupH ? { y0: y, y1: y + groupH } : null;
    if (groupH) y += groupH + 2;

    const rowLayouts = [];
    for (let ri = 0; ri < rows.length; ri++) {
      const h = Math.max(28, r1(rowDesired[ri] * scaleY));
      rowLayouts.push({ row: rows[ri], y0: y, y1: y + h, h });
      y += h + (ri < rows.length - 1 ? rowGap : 0);
    }
    const matrixTopY = rowLayouts.length ? rowLayouts[0].y0 : y;
    const matrixBotY = rowLayouts.length ? rowLayouts[rowLayouts.length - 1].y1 : y;

    let ribBox = null;
    if (ribbons) {
      y += secGap;
      const h = Math.max(96, r1(ribDesired * scaleY));
      ribBox = { y0: y, y1: y + h, h };
      y += h;
    }

    let motBox = null;
    if (motifs) {
      y += secGap;
      const h = Math.max(76, r1(motDesired * scaleY));
      motBox = { y0: y, hdrBot: y + 16, y1: y + h, h };
      y += h;
    }

    let subBox = null;
    if (hasSubstrip) {
      y += motifs || ribbons ? 2 : secGap;
      const brgY0 = y;
      const brgY1 = y + bridgeH;
      const bodyY0 = brgY1;
      const bodyY1 = chrome.bottomY;
      subBox = { brgY0, brgY1, y0: bodyY0, y1: bodyY1, h: Math.max(78, bodyY1 - bodyY0) };
    }

    // Helper fills adapted across Folio / Obsidian / Ink
    const rowFillA = T.panel;
    const rowFillB = T.ink ? "#f9f9f9" : T.dark ? colorMix(T.panel, T.panelAlt, 0.55) : colorMix(T.panel, T.panelAlt, 0.44);
    const hlColFill = T.ink ? "#ececec" : T.dark ? colorMix(T.panelAlt, T.highlight, 0.16) : colorMix(T.panel, T.highlight, 0.22);
    const hlColFillAlt = T.ink ? "#e6e6e6" : T.dark ? colorMix(T.panelAlt, T.highlight, 0.22) : colorMix(T.panelAlt, T.highlight, 0.26);
    const railFillA = T.panelAlt;
    const railFillB = T.panel;
    const gridStroke = T.grid;
    const softGrid = T.ink ? "#bcbcbc" : T.dark ? colorMix(T.border, T.panel, 0.35) : colorMix(T.grid, T.panel, 0.38);

    const drawRail = (y0, y1, title, sub, fill = railFillA) => {
      const mid = (y0 + y1) * 0.5;
      scene.rect(railX, y0, railW, y1 - y0, {
        fill,
        stroke: gridStroke,
        sw: 0.75,
        layer: "bands",
      });
      const maxTW = railW - 16;
      if (sub) {
        const ft = fitText(title, maxTW, 9.5, 7.8, { ls: 0.8 });
        const fs = fitText(sub, maxTW, 8.9, 7.6, { italic: true });
        scene.text(ft.text, railX + 9, mid - 2.0, {
          size: ft.size,
          ls: 0.8,
          fill: T.pen,
          anchor: "start",
          layer: "labels",
        });
        scene.text(fs.text, railX + 9, mid + 10.2, {
          size: fs.size,
          italic: true,
          fill: T.trim,
          anchor: "start",
          layer: "labels",
        });
      } else {
        const ft = fitText(title, maxTW, 9.5, 7.8, { ls: 0.8 });
        scene.text(ft.text, railX + 9, mid + 3.4, {
          size: ft.size,
          ls: 0.8,
          fill: T.pen,
          anchor: "start",
          layer: "labels",
        });
      }
    };

    // -----------------------------------------------------------------------
    // 3. GROUP PEDIMENT HEADERS
    // -----------------------------------------------------------------------
    if (groupY) {
      scene.rect(railX, groupY.y0, railW, groupH, {
        fill: railFillA,
        stroke: gridStroke,
        sw: 0.8,
        layer: "bands",
      });
      const rt = fitText(spec.railTitle || "SCHEMA AXIS", railW - 16, 9.2, 7.8, { ls: 1.1 });
      scene.text(rt.text, railX + 9, groupY.y0 + 15.2, {
        size: rt.size,
        ls: 1.1,
        fill: T.trim,
        anchor: "start",
        layer: "titles",
      });

      if (isDensity) {
        scene.rect(matrixX, groupY.y0, matrixW, groupH, {
          fill: T.panel,
          stroke: gridStroke,
          sw: 0.8,
          layer: "bands",
        });
        scene.rect(matrixX, groupY.y0, matrixW, 3.2, {
          fill: T.ink ? T.pen : T.highlight,
          stroke: "none",
          layer: "bands",
        });
        const bannerText = "SORTED BY MOTIF & PRESENCE DENSITY (DESCENDING)";
        const fb = fitCal(bannerText, matrixW - 20, 9.8, 8.0, { ls: 0.9 });
        scene.text(fb.text, matrixX + matrixW * 0.5, groupY.y0 + 16.0, {
          size: fb.size,
          ls: 0.9,
          fill: T.trim,
          anchor: "middle",
          layer: "titles",
        });
      } else {
        for (let gi = 0; gi < groups.length; gi++) {
          const grp = groups[gi];
          let c0;
          let c1;
          if (!isFiltered) {
            c0 = Math.max(0, Math.min(N - 1, grp.columns[0]));
            c1 = Math.max(c0, Math.min(N - 1, grp.columns[1]));
          } else {
            const visIdxs = [];
            for (let oi = grp.columns[0]; oi <= grp.columns[1]; oi++) {
              if (origToVis.has(oi)) visIdxs.push(origToVis.get(oi));
            }
            if (!visIdxs.length) continue;
            c0 = Math.min(...visIdxs);
            c1 = Math.max(...visIdxs);
          }
          const x0 = colBounds[c0].x0;
          const x1 = colBounds[c1].x1;
          const gw = x1 - x0;
          const gcx = (x0 + x1) * 0.5;
          const accent = resolveAccent(grp.accent, T, T.trim, gi);

          scene.rect(x0, groupY.y0, gw, groupH, {
            fill: T.panel,
            stroke: gridStroke,
            sw: 0.8,
            layer: "bands",
          });
          scene.rect(x0, groupY.y0, gw, 3.2, {
            fill: accent,
            stroke: "none",
            layer: "bands",
          });

          const labelText = String(grp.label || "");
          const subText = grp.subtitle ? `—  ${grp.subtitle}` : "";
          const gapSpan = 8;
          const wA = measureW(labelText, 9.8, { ls: 0.75 });
          const wB = subText ? measureW(subText, 9.4, { italic: true }) : 0;

          if (subText && wA + gapSpan + wB <= gw - 16) {
            const startX = gcx - (wA + gapSpan + wB) * 0.5;
            scene.text(labelText, startX, groupY.y0 + 16.0, {
              size: 9.8,
              ls: 0.75,
              fill: T.pen,
              anchor: "start",
              layer: "titles",
            });
            scene.text(subText, startX + wA + gapSpan, groupY.y0 + 16.0, {
              size: 9.4,
              italic: true,
              fill: T.trim,
              anchor: "start",
              layer: "titles",
            });
          } else {
            const fl = fitCal(labelText, gw - 14, 9.8, 8.0, { ls: 0.75 });
            scene.text(fl.text, gcx, groupY.y0 + 16.0, {
              size: fl.size,
              ls: 0.75,
              fill: T.pen,
              anchor: "middle",
              layer: "titles",
            });
          }

          scene.hit({
            id: "grp_" + (grp.id || gi),
            x: x0,
            y: groupY.y0,
            w: gw,
            h: groupH,
            title: labelText,
            subtitle: grp.subtitle || `Columns ${c0 + 1}–${c1 + 1}`,
            badges: [`Columns ${c0 + 1}–${c1 + 1}`],
            note: grp.note || `${labelText}${grp.subtitle ? ": " + grp.subtitle : ""}`,
            color: accent,
            meta: { kind: "group", action: "isolate", entityId: String(grp.id || gi) },
          });
        }
      }
    }

    // Track structural break indices (mapped to visible indices; suppressed in density sort mode)
    const rawBreaks = Array.isArray(spec.breaks) ? spec.breaks : [];
    const breaks = [];
    const breakAfterSet = new Set();
    if (!isDensity) {
      for (const brk of rawBreaks) {
        const oi = brk.afterColumn;
        if (!isFiltered) {
          breaks.push(brk);
          breakAfterSet.add(oi);
        } else if (origToVis.has(oi) && origToVis.has(oi + 1) && origToVis.get(oi + 1) === origToVis.get(oi) + 1) {
          const vi = origToVis.get(oi);
          breaks.push({ ...brk, afterColumn: vi });
          breakAfterSet.add(vi);
        }
      }
    }

    // -----------------------------------------------------------------------
    // 4. CORRESPONDENCE MATRIX ROWS
    // -----------------------------------------------------------------------
    let phaseLayout = null;
    for (let ri = 0; ri < rowLayouts.length; ri++) {
      const { row, y0, y1, h } = rowLayouts[ri];
      const rType = canonicalRowType(row.type);
      const isAlt = ri % 2 === 1;
      const baseCellFill = isAlt ? rowFillB : rowFillA;
      const hlFill = isAlt ? hlColFillAlt : hlColFill;

      drawRail(y0, y1, row.label || row.id, row.sublabel || "", isAlt ? railFillB : railFillA);

      if (rType === "phase") {
        phaseLayout = { row, y0, y1, h };
        // Pass 1: cell atmospheric backgrounds & upper celestial/maritime emblems
        const phaseBgs = [];
        for (let i = 0; i < N; i++) {
          const col = cols[i];
          const oi = origIdxs[i];
          const b = colBounds[i];
          const cell = getCell(spec, row.id, col, oi) || {};
          const rawFill = cell.fill || T.panelAlt;
          const adaptedFill = adaptPhaseFill(rawFill, T);
          phaseBgs.push(adaptedFill);

          scene.withAlpha(colAlpha(i), () => {
            let paint = adaptedFill;
            if (Array.isArray(cell.gradient) && cell.gradient.length >= 2 && !T.ink) {
              const g0 = adaptPhaseFill(cell.gradient[0], T);
              const g1 = adaptPhaseFill(cell.gradient[cell.gradient.length - 1], T);
              paint = scene.grad(`mat_ph_${ri}_${i}`, {
                kind: "linear",
                x1: b.x0,
                y1: y0,
                x2: b.x1,
                y2: y1,
                stops: [
                  { off: 0, color: g0, op: 1 },
                  { off: 1, color: g1, op: 1 },
                ],
              });
            }

            scene.rect(b.x0, y0, b.w, h, {
              fill: paint,
              stroke: gridStroke,
              sw: 0.65,
              layer: "bands",
            });

            if (cell.emblem) {
              drawPhaseEmblem(scene, cell.emblem, b.cx, y0 + h * 0.27, adaptedFill, T, "ornaments");
            }
          });
        }

        // Pass 2: smooth trend / solar altitude curve segmented cleanly across breaks & zero/missing gaps (chronological only)
        const curveRuns = [];
        if (!isDensity) {
          let curRun = [];
          for (let i = 0; i < N; i++) {
            const cell = getCell(spec, row.id, cols[i], origIdxs[i]) || {};
            const v = cell.curveValue;
            const hasCurve = Number.isFinite(v) && (row.curveIncludeZero ? true : v > 0) && !cell.emblem;
            if (hasCurve) {
              curRun.push({ idx: i, val: Math.max(0, Math.min(1, v)) });
            } else {
              if (curRun.length >= 2) curveRuns.push(curRun);
              curRun = [];
            }
            if (breakAfterSet.has(i)) {
              if (curRun.length >= 2) curveRuns.push(curRun);
              curRun = [];
            }
          }
          if (curRun.length >= 2) curveRuns.push(curRun);
        }

        const curveTop = y0 + 5.0;
        const curveBot = y0 + h * 0.39;
        const curveStroke = T.ink ? "#222222" : T.dark ? "#f5d790" : T.trim;
        const dotFill = T.ink ? "#141414" : T.highlight;

        for (const run of curveRuns) {
          const pts = run.map((pt) => [
            colBounds[pt.idx].cx,
            curveBot - pt.val * (curveBot - curveTop),
          ]);
          let d = `M ${r2(pts[0][0])} ${r2(pts[0][1])}`;
          for (let k = 1; k < pts.length; k++) {
            const p0 = pts[k - 1];
            const p1 = pts[k];
            const mx = (p0[0] + p1[0]) * 0.5;
            d += ` C ${r2(mx)} ${r2(p0[1])}, ${r2(mx)} ${r2(p1[1])}, ${r2(p1[0])} ${r2(p1[1])}`;
          }
          scene.path(d, {
            fill: "none",
            stroke: curveStroke,
            sw: 1.15,
            dash: [2.4, 2.0],
            opacity: 0.72,
            layer: "links",
          });
          // Soft setting tail if the next column dips into an emblem/twilight cell
          const lastIdx = run[run.length - 1].idx;
          if (lastIdx + 1 < N && !breakAfterSet.has(lastIdx)) {
            const nextCell = getCell(spec, row.id, cols[lastIdx + 1], origIdxs[lastIdx + 1]) || {};
            if (Number.isFinite(nextCell.curveValue) && nextCell.curveValue > 0 && nextCell.emblem) {
              const lp = pts[pts.length - 1];
              const nx = colBounds[lastIdx + 1].x0 + 6;
              const ny = curveBot + 1.5;
              scene.path(`M ${r2(lp[0])} ${r2(lp[1])} Q ${r2(colBounds[lastIdx].x1)} ${r2(curveBot - 1)} ${r2(nx)} ${r2(ny)}`, {
                fill: "none",
                stroke: curveStroke,
                sw: 0.9,
                dash: [2, 2],
                opacity: 0.48,
                layer: "links",
              });
            }
          }
          for (const [px, py] of pts) {
            scene.circle(px, py, 2.15, {
              fill: dotFill,
              stroke: T.ink ? "#ffffff" : T.pen,
              sw: 0.6,
              layer: "nodes",
            });
          }
        }

        // Pass 3: lower high-contrast numerals/labels & interactive hits
        for (let i = 0; i < N; i++) {
          const col = cols[i];
          const oi = origIdxs[i];
          const b = colBounds[i];
          const cell = getCell(spec, row.id, col, oi) || {};
          const inkCol = phaseInkFor(phaseBgs[i], T);
          const lbl = String(cell.label || "");
          const sub = String(cell.sublabel || "");
          const isInf = lbl === "∞" || cell.vectorSymbol === "infinity";

          scene.withAlpha(colAlpha(i), () => {
            if (isInf) {
              drawInfinitySymbol(scene, b.cx, sub ? y0 + h * 0.48 : y1 - 10, 5.2, 2.8, inkCol, 1.45, "labels");
              if (sub) {
                const fs = fitText(sub, b.w - 6, 8.8, 7.6, { italic: true });
                scene.text(fs.text, b.cx, y1 - 4.8, {
                  size: fs.size,
                  italic: true,
                  fill: inkCol,
                  opacity: 0.94,
                  anchor: "middle",
                  layer: "labels",
                });
              }
            } else if (sub) {
              const fl = fitCal(lbl, b.w - 8, 10.0, 8.2);
              const fs = fitCal(sub, b.w - 8, 8.6, 7.4, { italic: true });
              scene.text(fl.text, b.cx, y0 + h * 0.68, {
                size: fl.size,
                fill: inkCol,
                anchor: "middle",
                layer: "labels",
              });
              scene.text(fs.text, b.cx, y1 - 3.8, {
                size: fs.size,
                italic: true,
                fill: inkCol,
                opacity: 0.9,
                anchor: "middle",
                layer: "labels",
              });
            } else if (lbl) {
              const fl = fitText(lbl, b.w - 8, 10.4, 8.2);
              scene.text(fl.text, b.cx, y1 - 6.0, {
                size: fl.size,
                fill: inkCol,
                anchor: "middle",
                layer: "labels",
              });
            }
          });

          const colTitle = normalizeLines(col.title).join(" ");
          scene.hit({
            id: `cell_${row.id}_${col.id}`,
            x: b.x0,
            y: y0,
            w: b.w,
            h,
            title: `${colTitle} · ${row.label}`,
            subtitle: [lbl, sub].filter(Boolean).join(" · "),
            badges: [col.numeral || col.roman || String(oi + 1), row.label],
            note: cell.note || `${colTitle}: ${[lbl, sub].filter(Boolean).join(" — ")}`,
            color: T.adapt(col.accentColor || T.trim, "accent"),
            meta: { kind: "column", action: "scrub", step: oi, entityId: String(col.id) },
          });
        }
      } else if (rType === "header") {
        for (let i = 0; i < N; i++) {
          const col = cols[i];
          const oi = origIdxs[i];
          const b = colBounds[i];
          const fill = col.highlight ? hlFill : baseCellFill;
          const numeral = col.numeral || (col.roman ? `${col.roman} · ${col.index ?? oi + 1}` : String(col.index ?? oi + 1));

          scene.withAlpha(colAlpha(i), () => {
            scene.rect(b.x0, y0, b.w, h, {
              fill,
              stroke: gridStroke,
              sw: 0.7,
              layer: "bands",
            });
            if (col.accentColor) {
              scene.rect(b.x0, y0, b.w, 2.4, {
                fill: resolveAccent(col.accentColor, T, T.trim, oi),
                stroke: "none",
                layer: "bands",
              });
            }

            const fNum = fitText(numeral, b.w - 8, 8.9, 7.6, { ls: 0.4 });
            scene.text(fNum.text, b.cx, y0 + 11.8, {
              size: fNum.size,
              ls: 0.4,
              fill: col.accentColor && !T.ink ? T.text(col.accentColor) : T.trim,
              anchor: "middle",
              layer: "labels",
            });

            if (isDensity) {
              const dScore = activeEntries[i].density;
              const pillTxt = `${dScore.toFixed(1)}`;
              const pw = Math.max(22, estWidth(pillTxt, 7.4) + 7);
              scene.rect(b.x1 - pw - 2.5, y0 + 3.2, pw, 10.5, {
                rx: 2,
                fill: T.ink ? "#141414" : T.highlight,
                fillOp: T.ink ? 0.85 : 0.22,
                stroke: T.ink ? "#141414" : T.trim,
                sw: 0.65,
                layer: "hud",
              });
              scene.text(pillTxt, b.x1 - pw * 0.5 - 2.5, y0 + 10.6, {
                size: 7.4,
                fill: T.ink ? "#ffffff" : T.trim,
                anchor: "middle",
                layer: "hud",
              });
            }

            const rawTitle = col.shortTitle || col.title;
            let titleLines = normalizeLines(rawTitle);
            if (titleLines.length === 1 && estWidth(titleLines[0], 10.6) > b.w - 8) {
              titleLines = wrapText(titleLines[0], b.w - 8, 10.0, { maxLines: 2 });
            }
            if (titleLines.length === 1) {
              const ft = fitText(titleLines[0], b.w - 8, 10.8, 8.4);
              scene.text(ft.text, b.cx, y0 + h * 0.54, {
                size: ft.size,
                fill: T.pen,
                anchor: "middle",
                layer: "titles",
              });
            } else {
              const ft0 = fitText(titleLines[0], b.w - 7, 10.1, 8.2);
              const ft1 = fitText(titleLines[1], b.w - 7, 10.1, 8.2);
              scene.text(ft0.text, b.cx, y0 + h * 0.45, {
                size: ft0.size,
                fill: T.pen,
                anchor: "middle",
                layer: "titles",
              });
              scene.text(ft1.text, b.cx, y0 + h * 0.66, {
                size: ft1.size,
                fill: T.pen,
                anchor: "middle",
                layer: "titles",
              });
            }

            if (col.sublabel) {
              const fs = fitText(col.sublabel, b.w - 8, 9.0, 7.6, { italic: true });
              scene.text(fs.text, b.cx, y1 - 5.2, {
                size: fs.size,
                italic: true,
                fill: T.muted,
                anchor: "middle",
                layer: "labels",
              });
            }
          });

          const fullTitle = normalizeLines(col.title).join(" ");
          scene.hit({
            id: "col_" + (col.id || oi),
            x: b.x0,
            y: y0,
            w: b.w,
            h,
            title: `${numeral} — ${fullTitle}`,
            subtitle: col.location || col.sublabel || "",
            badges: Array.isArray(col.badges) ? col.badges : [numeral],
            note: col.note || `${fullTitle}${col.location ? " (" + col.location + ")" : ""}`,
            color: resolveAccent(col.accentColor, T, T.trim, oi),
            meta: { kind: "column", action: "scrub", step: oi, entityId: String(col.id) },
          });
        }
      } else if (rType === "swatch") {
        const swStroke = T.dark ? colorMix(T.pen, T.border, 0.42) : T.pen;
        for (let i = 0; i < N; i++) {
          const col = cols[i];
          const oi = origIdxs[i];
          const b = colBounds[i];
          const cell = getCell(spec, row.id, col, oi) || { kind: "none", label: "—" };
          const swatches = Array.isArray(cell.swatches || cell.colors) ? cell.swatches || cell.colors : [];
          const kind = cell.kind || (swatches.length > 2 ? "rainbow" : swatches.length === 2 ? "split" : swatches.length === 1 ? "solid" : "none");
          const lblText = normalizeLines(cell.label).join(" ") || "—";

          scene.withAlpha(colAlpha(i), () => {
            scene.rect(b.x0, y0, b.w, h, {
              fill: col.highlight ? hlFill : baseCellFill,
              stroke: gridStroke,
              sw: 0.65,
              layer: "bands",
            });

            const swW = Math.min(b.w - 14, 72);
            const swH = Math.max(15, Math.min(21, h - 22));
            const swX = b.cx - swW * 0.5;
            const swY = y0 + 5.5;

            if (kind === "solid" && swatches.length >= 1) {
              const c0 = adaptSwatchColor(swatches[0], T);
              scene.rect(swX, swY, swW, swH, { rx: 2, fill: c0, stroke: swStroke, sw: 0.85, layer: "nodes" });
              if (T.ink && oi % 3 === 1 && inkDotsPaint) {
                scene.rect(swX, swY, swW, swH, { rx: 2, fill: inkDotsPaint, stroke: "none", layer: "nodes" });
              }
              if (!T.ink) {
                scene.line(swX + 1.5, swY + 1.2, swX + swW - 1.5, swY + 1.2, {
                  stroke: "#ffffff",
                  sw: 0.7,
                  opacity: 0.34,
                  layer: "nodes",
                });
              }
            } else if (kind === "split" && swatches.length >= 2) {
              const c0 = adaptSwatchColor(swatches[0], T);
              const c1 = adaptSwatchColor(swatches[1], T);
              scene.clipPush({ kind: "rect", x: swX, y: swY, w: swW, h: swH, rx: 2 });
              scene.rect(swX, swY, swW, swH, { fill: c0, layer: "nodes" });
              scene.poly(
                [
                  [swX + swW, swY],
                  [swX + swW, swY + swH],
                  [swX, swY + swH],
                ],
                { fill: c1, stroke: "none", layer: "nodes" },
              );
              if (T.ink && inkHatchPaint) {
                scene.poly(
                  [
                    [swX + swW, swY],
                    [swX + swW, swY + swH],
                    [swX, swY + swH],
                  ],
                  { fill: inkHatchPaint, stroke: "none", layer: "nodes" },
                );
              }
              scene.line(swX, swY + swH, swX + swW, swY, { stroke: swStroke, sw: 0.6, opacity: 0.55, layer: "nodes" });
              scene.clipPop();
              scene.rect(swX, swY, swW, swH, { rx: 2, fill: "none", stroke: swStroke, sw: 0.85, layer: "nodes" });
            } else if (kind === "rainbow" && swatches.length >= 2) {
              const stops = swatches.map((hex, si) => ({
                off: si / Math.max(1, swatches.length - 1),
                color: adaptSwatchColor(hex, T),
                op: 1,
              }));
              const rbGrad = scene.grad(`mat_rb_${ri}_${i}`, {
                kind: "linear",
                x1: swX,
                y1: swY,
                x2: swX + swW,
                y2: swY,
                stops,
              });
              scene.rect(swX, swY, swW, swH, { rx: 2, fill: rbGrad, stroke: swStroke, sw: 0.85, layer: "nodes" });
            } else {
              scene.rect(swX, swY, swW, swH, {
                rx: 2,
                fill: T.paper,
                fillOp: 0.55,
                stroke: T.muted,
                sw: 0.75,
                dash: [2.5, 2.0],
                layer: "nodes",
              });
              scene.text("—", b.cx, swY + swH * 0.68, {
                size: 10.5,
                fill: T.muted,
                anchor: "middle",
                layer: "labels",
              });
            }

            if (cell.secondary || cell.badge) {
              const badgeTxt = String(cell.badge || "L");
              const bW = Math.max(13, estWidth(badgeTxt, 8.4) + 5.5);
              scene.rect(swX + 2.1, swY + 2.1, swW - 4.2, swH - 4.2, {
                rx: 1,
                fill: "none",
                stroke: T.ink ? "#ffffff" : T.panel,
                sw: 0.8,
                opacity: 0.9,
                layer: "nodes",
              });
              scene.rect(swX + swW - bW - 1, swY + swH - 9.8, bW, 9.0, {
                rx: 1.2,
                fill: T.panel,
                fillOp: 0.95,
                stroke: T.pen,
                sw: 0.5,
                layer: "labels",
              });
              scene.text(badgeTxt, swX + swW - bW * 0.5 - 1, swY + swH - 2.6, {
                size: 8.4,
                fill: T.pen,
                anchor: "middle",
                layer: "labels",
              });
            }

            const isBlank = kind === "none" || lblText === "—";
            const fLbl = fitText(lblText, b.w - 6, 9.1, 7.6, { italic: !!cell.secondary });
            scene.text(fLbl.text, b.cx, y1 - 5.2, {
              size: fLbl.size,
              italic: !!cell.secondary,
              fill: isBlank ? T.muted : cell.secondary ? T.trim : T.pen,
              anchor: "middle",
              layer: "labels",
            });
          });

          const colTitle = normalizeLines(col.title).join(" ");
          scene.hit({
            id: `cell_${row.id}_${col.id}`,
            x: b.x0,
            y: y0,
            w: b.w,
            h,
            title: `${colTitle} · ${row.label}`,
            subtitle: lblText + (cell.sublabel ? ` (${cell.sublabel})` : ""),
            badges: [row.label, ...(cell.badge ? [`Source: ${cell.badge}`] : [])],
            note: cell.note || `${colTitle} — ${row.label}: ${lblText}`,
            color: swatches[0] ? resolveAccent(swatches[0], T, T.trim, oi) : T.trim,
            meta: { kind: "column", action: "scrub", step: oi, entityId: String(col.id) },
          });
        }
      } else if (rType === "emblem") {
        const me = row.mergedEmpty;
        let meFrom = -1;
        let meTo = -1;
        if (!isDensity && me && Number.isInteger(me.from) && Number.isInteger(me.to) && me.to >= me.from) {
          if (!isFiltered) {
            meFrom = me.from;
            meTo = me.to;
          } else {
            const visSpan = [];
            for (let oi = me.from; oi <= me.to; oi++) {
              if (origToVis.has(oi)) visSpan.push(origToVis.get(oi));
            }
            const contiguous =
              visSpan.length >= 2 &&
              visSpan.every((v, idx) => idx === 0 || v === visSpan[idx - 1] + 1);
            if (contiguous) {
              meFrom = visSpan[0];
              meTo = visSpan[visSpan.length - 1];
            }
          }
        }

        if (me && meFrom >= 0 && meTo >= meFrom && meTo < N) {
          const mx0 = colBounds[meFrom].x0;
          const mx1 = colBounds[meTo].x1;
          const mw = mx1 - mx0;
          const mcx = (mx0 + mx1) * 0.5;
          const meAlpha =
            !isDynamic || activeVisIdx < 0 || (activeVisIdx >= meFrom && activeVisIdx <= meTo) ? 1 : 0.34;
          scene.withAlpha(meAlpha, () => {
            scene.rect(mx0, y0, mw, h, { fill: T.paper, stroke: gridStroke, sw: 0.7, layer: "bands" });
            scene.rect(mx0, y0, mw, h, { fill: emptyHatchPaint, layer: "grid" });
            for (let k = meFrom + 1; k <= meTo; k++) {
              scene.line(colBounds[k].x0, y0 + 4, colBounds[k].x0, y1 - 4, {
                stroke: gridStroke,
                sw: 0.55,
                dash: [2, 2],
                opacity: 0.55,
                layer: "grid",
              });
            }
            for (let k = meFrom; k <= meTo; k++) {
              scene.text("—", colBounds[k].cx, y0 + 14.5, { size: 10.5, fill: T.muted, anchor: "middle", layer: "labels" });
            }
            const cardY = y0 + 20;
            const cardH = Math.max(28, h - 24);
            scene.rect(mx0 + 7, cardY, mw - 14, cardH, {
              rx: 2.5,
              fill: T.panel,
              fillOp: 0.93,
              stroke: gridStroke,
              sw: 0.65,
              layer: "bands",
            });
            const fT = fitText(me.title || "", mw - 24, 9.2, 7.6);
            scene.text(fT.text, mcx, cardY + cardH * 0.42, {
              size: fT.size,
              fill: T.trim,
              anchor: "middle",
              layer: "labels",
            });
            if (me.subtitle) {
              const fS = fitText(me.subtitle, mw - 24, 8.8, 7.4, { italic: true });
              scene.text(fS.text, mcx, cardY + cardH * 0.80, {
                size: fS.size,
                italic: true,
                fill: T.muted,
                anchor: "middle",
                layer: "labels",
              });
            }
          });
          scene.hit({
            id: `cell_${row.id}_merged`,
            x: mx0,
            y: y0,
            w: mw,
            h,
            title: `${row.label} · Columns ${meFrom + 1}–${meTo + 1}`,
            subtitle: me.title || "",
            badges: [row.label, "Authentic Schema Blank"],
            note: me.note || [me.title, me.subtitle].filter(Boolean).join(" — "),
            color: T.trim,
          });
        }

        for (let i = 0; i < N; i++) {
          if (i >= meFrom && i <= meTo) continue;
          const col = cols[i];
          const oi = origIdxs[i];
          const b = colBounds[i];
          const cell = getCell(spec, row.id, col, oi) || {};
          let lines = normalizeLines(cell.label || cell.primary);
          if (!lines.length) lines = ["—"];
          if (lines.length === 1 && estWidth(lines[0], 9.6) > b.w - 7) {
            lines = wrapText(lines[0], b.w - 7, 9.2, { maxLines: 2 });
          }

          scene.withAlpha(colAlpha(i), () => {
            scene.rect(b.x0, y0, b.w, h, {
              fill: col.highlight ? hlFill : baseCellFill,
              stroke: gridStroke,
              sw: 0.7,
              layer: "bands",
            });

            const embScale = h < 54 ? 0.88 : 1.0;
            if (cell.glyph) {
              drawEmblem(scene, cell.glyph, b.cx, y0 + h * 0.29, embScale, T, "nodes");
            }

            if (lines.length === 1) {
              const yName = cell.variant ? y0 + h * 0.71 : y0 + h * 0.79;
              const fl = fitText(lines[0], b.w - 7, 9.6, 7.8);
              scene.text(fl.text, b.cx, yName, {
                size: fl.size,
                fill: lines[0] === "—" ? T.muted : T.pen,
                anchor: "middle",
                layer: "labels",
              });
              if (cell.variant) {
                const fv = fitText(cell.variant, b.w - 7, 8.7, 7.4, { italic: true });
                scene.text(fv.text, b.cx, y1 - 4.8, {
                  size: fv.size,
                  italic: true,
                  fill: T.trim,
                  anchor: "middle",
                  layer: "labels",
                });
              }
            } else {
              const f0 = fitText(lines[0], b.w - 7, 9.3, 7.6);
              const f1 = fitText(lines[1], b.w - 7, 9.3, 7.6);
              scene.text(f0.text, b.cx, y0 + h * 0.69, { size: f0.size, fill: T.pen, anchor: "middle", layer: "labels" });
              scene.text(f1.text, b.cx, y1 - 5.2, { size: f1.size, fill: T.pen, anchor: "middle", layer: "labels" });
            }
          });

          const colTitle = normalizeLines(col.title).join(" ");
          scene.hit({
            id: `cell_${row.id}_${col.id}`,
            x: b.x0,
            y: y0,
            w: b.w,
            h,
            title: `${colTitle} · ${row.label}`,
            subtitle: lines.join(" ") + (cell.variant ? ` · ${cell.variant}` : ""),
            badges: [row.label, ...(cell.glyph ? [cell.glyph] : [])],
            note: cell.note || `${colTitle} — ${row.label}: ${lines.join(" ")}${cell.variant ? " (" + cell.variant + ")" : ""}`,
            color: resolveAccent(col.accentColor, T, T.trim, oi),
            meta: { kind: "column", action: "scrub", step: oi, entityId: String(col.id) },
          });
        }
      } else if (rType === "meter") {
        for (let i = 0; i < N; i++) {
          const col = cols[i];
          const oi = origIdxs[i];
          const b = colBounds[i];
          const cell = getCell(spec, row.id, col, oi) || {};
          const maxVal = num(cell.max, 1);
          const ratio = Math.max(0, Math.min(1, num(cell.value, 0) / Math.max(0.0001, maxVal)));
          const fillCol = resolveAccent(cell.color || col.accentColor || T.accent, T, T.accent, oi);
          const lbl = String(cell.label || `${Math.round(ratio * 100)}%`);
          const sub = String(cell.sublabel || "");

          scene.withAlpha(colAlpha(i), () => {
            scene.rect(b.x0, y0, b.w, h, {
              fill: col.highlight ? hlFill : baseCellFill,
              stroke: gridStroke,
              sw: 0.65,
              layer: "bands",
            });

            const barW = Math.min(b.w - 20, 102);
            const barH = 9.5;
            const barX = b.cx - barW * 0.5;
            const barY = y0 + 7.5;

            scene.rect(barX, barY, barW, barH, {
              rx: 2,
              fill: T.paper,
              stroke: T.border,
              sw: 0.75,
              layer: "nodes",
            });
            if (ratio > 0.01) {
              scene.rect(barX + 0.8, barY + 0.8, Math.max(3, (barW - 1.6) * ratio), barH - 1.6, {
                rx: 1.4,
                fill: fillCol,
                fillOp: T.ink ? 0.85 : 0.88,
                layer: "nodes",
              });
            }
            // Quarter calibration ticks
            for (const f of [0.25, 0.5, 0.75]) {
              const tx = barX + barW * f;
              scene.line(tx, barY, tx, barY + barH, {
                stroke: T.panel,
                sw: 0.65,
                opacity: 0.65,
                layer: "nodes",
              });
            }

            if (sub && h >= 42) {
              const fl = fitText(lbl, b.w - 10, 9.3, 7.8);
              const fs = fitText(sub, b.w - 10, 8.5, 7.4, { italic: true });
              scene.text(fl.text, b.cx, y0 + 27.5, { size: fl.size, fill: T.pen, anchor: "middle", layer: "labels" });
              scene.text(fs.text, b.cx, y1 - 4.4, { size: fs.size, italic: true, fill: T.muted, anchor: "middle", layer: "labels" });
            } else {
              const fl = fitText(lbl, b.w - 10, 9.4, 7.8);
              scene.text(fl.text, b.cx, y1 - 6.0, { size: fl.size, fill: T.pen, anchor: "middle", layer: "labels" });
            }
          });

          const colTitle = normalizeLines(col.title).join(" ");
          scene.hit({
            id: `cell_${row.id}_${col.id}`,
            x: b.x0,
            y: y0,
            w: b.w,
            h,
            title: `${colTitle} · ${row.label}`,
            subtitle: [lbl, sub].filter(Boolean).join(" · "),
            badges: [row.label, `${Math.round(ratio * 100)}%`],
            note: cell.note || `${colTitle} — ${row.label}: ${lbl}${sub ? " (" + sub + ")" : ""}`,
            color: fillCol,
            meta: { kind: "column", action: "scrub", step: oi, entityId: String(col.id) },
          });
        }
      } else if (rType === "pill") {
        const syms = Array.isArray(row.symmetries) ? row.symmetries : [];
        const symMap = Object.create(null);
        syms.forEach((s, idx) => {
          symMap[s.id] = { ...s, _idx: idx };
        });
        const hasSym = syms.length > 0;
        // An inline key can share only empty cells, even after a filter changes the visible columns.
        const span = row.symmetryLegendSpan;
        const inlineSpan = hasSym && Array.isArray(span) && !cols.some((column, i) => {
          if (origIdxs[i] < span[0] || origIdxs[i] > span[1]) return false;
          const cell = getCell(spec, row.id, column, origIdxs[i]);
          return cell?.tag || cell?.symmetryTag;
        }) ? span : null;
        const dedicatedLegendH = hasSym && !inlineSpan ? 16 : 0;
        const tagChannelH = hasSym ? 20 : 0;
        const textAreaH = h - tagChannelH - dedicatedLegendH;
        const symStripY = y0 + textAreaH;

        for (let i = 0; i < N; i++) {
          const col = cols[i];
          const oi = origIdxs[i];
          const b = colBounds[i];
          const cell = getCell(spec, row.id, col, oi) || {};
          const rawText = cell.text ?? cell.primary ?? cell.label;
          let lines = normalizeLines(rawText);
          if (lines.length === 1 && estWidth(lines[0], 9.5) > b.w - 8) {
            lines = wrapText(lines[0], b.w - 8, 9.2, { maxLines: 2 });
          }
          const tag = cell.tag || cell.symmetryTag;

          scene.withAlpha(colAlpha(i), () => {
            scene.rect(b.x0, y0, b.w, h - dedicatedLegendH, {
              fill: col.highlight ? hlFill : baseCellFill,
              stroke: gridStroke,
              sw: 0.65,
              layer: "bands",
            });

            if (lines.length === 1) {
              const fl = fitText(lines[0], b.w - 8, 9.6, 7.8, { italic: !!row.italic });
              scene.text(fl.text, b.cx, y0 + textAreaH * 0.56, {
                size: fl.size,
                italic: !!row.italic,
                fill: lines[0] === "—" ? T.muted : T.pen,
                anchor: "middle",
                layer: "labels",
              });
            } else if (lines.length >= 2) {
              const f0 = fitText(lines[0], b.w - 8, 9.3, 7.6);
              const f1 = fitText(lines[1], b.w - 8, 9.0, 7.4, { italic: true });
              scene.text(f0.text, b.cx, y0 + textAreaH * 0.42, {
                size: f0.size,
                fill: T.pen,
                anchor: "middle",
                layer: "labels",
              });
              scene.text(f1.text, b.cx, y0 + textAreaH * 0.78, {
                size: f1.size,
                italic: true,
                fill: T.muted,
                anchor: "middle",
                layer: "labels",
              });
            }

            if (tag && (tag.code || tag.label)) {
              const sDef = symMap[tag.group] || {};
              const tagCol = resolveAccent(tag.color || sDef.color, T, T.trim, sDef._idx ?? oi);
              const tagTxt = String(tag.code || tag.label);
              const pillW = Math.min(b.w - 10, Math.max(36, estWidth(tagTxt, 9.0) + 14));
              const pillH = 14.5;
              const py = hasSym ? symStripY + (tagChannelH - pillH) * 0.5 : y0 + (h - pillH) * 0.5;
              scene.rect(b.cx - pillW * 0.5, py, pillW, pillH, {
                rx: 2.5,
                fill: tagCol,
                fillOp: T.ink ? 0.12 : T.dark ? 0.22 : 0.15,
                stroke: tagCol,
                sw: 0.9,
                layer: "nodes",
              });
              const ft = fitCal(tagTxt, pillW - 6, 9.0, 7.5);
              scene.text(ft.text, b.cx, py + pillH * 0.74, {
                size: ft.size,
                fill: T.ink ? "#141414" : T.dark ? T.text(tag.color || sDef.color || T.trim) : tagCol,
                anchor: "middle",
                layer: "labels",
              });
            }
          });

          const colTitle = normalizeLines(col.title).join(" ");
          const tagInfo = tag ? ` [${tag.code || tag.label}]` : "";
          scene.hit({
            id: `cell_${row.id}_${col.id}`,
            x: b.x0,
            y: y0,
            w: b.w,
            h: h - dedicatedLegendH,
            title: `${colTitle} · ${row.label}`,
            subtitle: lines.join(" ") + tagInfo,
            badges: [row.label, ...(tag ? [String(tag.code || tag.label)] : [])],
            note: cell.note || `${colTitle} — ${row.label}: ${lines.join(" ")}${tagInfo}`,
            color: tag && symMap[tag.group] ? resolveAccent(symMap[tag.group].color, T, T.trim, symMap[tag.group]._idx) : T.trim,
            meta: { kind: "column", action: "scrub", step: oi, entityId: String(col.id) },
          });
        }

        if (hasSym) {
          scene.line(matrixX, symStripY, matrixRight, symStripY, { stroke: softGrid, sw: 0.65, layer: "grid" });
          const drawSymLegendIn = (lx0, lx1, ly0, lh) => {
            if (lx1 - lx0 < 40) return;
            scene.rect(lx0, ly0, lx1 - lx0, lh, {
              rx: 2,
              fill: T.panel,
              fillOp: 0.92,
              stroke: softGrid,
              sw: 0.6,
              layer: "legend",
            });
            const segs = [];
            if (row.symmetryTitle) {
              segs.push({ text: row.symmetryTitle, fill: T.trim, padAfter: 10 });
            }
            syms.forEach((s, si) => {
              if (si > 0) segs.push({ text: "·", fill: T.muted, padBefore: 6, padAfter: 6 });
              segs.push({ text: s.label, fill: T.ink ? T.pen : T.dark ? T.text(s.color) : resolveAccent(s.color, T, T.trim, si) });
            });
            let sz = 8.9;
            const maxW = lx1 - lx0 - 18;
            const measureSegs = (size) =>
              segs.reduce((a, sg) => a + (sg.padBefore || 0) + measureW(sg.text, size) + (sg.padAfter || 0), 0);
            while (sz > 7.4 && measureSegs(sz) > maxW) sz -= 0.3;
            const totalW = measureSegs(sz);
            let curX = (lx0 + lx1) * 0.5 - totalW * 0.5;
            const ty = ly0 + lh * 0.72;
            for (const sg of segs) {
              curX += sg.padBefore || 0;
              scene.text(sg.text, curX, ty, {
                size: r1(sz),
                fill: sg.fill,
                anchor: "start",
                layer: "legend",
              });
              curX += measureW(sg.text, sz) + (sg.padAfter || 0);
            }
          };

          if (inlineSpan && !isFiltered && !isDensity) {
            const ix0 = colBounds[Math.max(0, inlineSpan[0])].x0 + 6;
            const ix1 = colBounds[Math.min(N - 1, inlineSpan[1])].x1 - 6;
            drawSymLegendIn(ix0, ix1, symStripY + 2.5, tagChannelH - 5);
          } else if (!inlineSpan) {
            scene.rect(matrixX, y1 - dedicatedLegendH, matrixW, dedicatedLegendH, {
              fill: rowFillB,
              stroke: gridStroke,
              sw: 0.65,
              layer: "bands",
            });
            drawSymLegendIn(matrixX + 6, matrixRight - 6, y1 - dedicatedLegendH + 1.5, dedicatedLegendH - 3);
          } else if (isFiltered && !isDensity) {
            // Map inlineSpan cleanly onto visible span if any untouched columns exist
            const spanVis = [];
            for (let oi = inlineSpan[0]; oi <= inlineSpan[1]; oi++) {
              if (origToVis.has(oi)) spanVis.push(origToVis.get(oi));
            }
            if (spanVis.length >= 2) {
              const ix0 = colBounds[spanVis[0]].x0 + 6;
              const ix1 = colBounds[spanVis[spanVis.length - 1]].x1 - 6;
              drawSymLegendIn(ix0, ix1, symStripY + 2.5, tagChannelH - 5);
            }
          }
        }
      } else {
        // Generic archival text row (`type: "text"`)
        for (let i = 0; i < N; i++) {
          const col = cols[i];
          const oi = origIdxs[i];
          const b = colBounds[i];
          const raw = getCell(spec, row.id, col, oi);
          const cell = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : { text: raw };
          const rawTxt = cell.text ?? cell.primary ?? cell.label;
          let lines = normalizeLines(rawTxt);
          if (!lines.length) lines = ["—"];
          const isItalic = cell.italic !== undefined ? !!cell.italic : !!row.italic;
          const maxL = h >= 44 ? 3 : 2;
          if (lines.length === 1 && estWidth(lines[0], 9.6, { italic: isItalic }) > b.w - 8) {
            lines = wrapText(lines[0], b.w - 8, 9.2, { maxLines: maxL, italic: isItalic });
          }

          scene.withAlpha(colAlpha(i), () => {
            scene.rect(b.x0, y0, b.w, h, {
              fill: col.highlight ? hlFill : baseCellFill,
              stroke: gridStroke,
              sw: 0.65,
              layer: "bands",
            });

            const isBlank = lines.length === 1 && lines[0] === "—";
            if (lines.length === 1) {
              const fl = fitText(lines[0], b.w - 8, 9.7, 7.8, { italic: isItalic });
              const hasSub = Boolean(cell.sublabel);
              scene.text(fl.text, b.cx, hasSub ? y0 + h * 0.42 : y0 + h * 0.56, {
                size: fl.size,
                italic: isItalic,
                fill: isBlank ? T.muted : T.pen,
                anchor: "middle",
                layer: "labels",
              });
              if (hasSub) {
                const fs = fitText(cell.sublabel, b.w - 8, 8.6, 7.4, { italic: true });
                scene.text(fs.text, b.cx, y0 + h * 0.78, {
                  size: fs.size,
                  italic: true,
                  fill: T.muted,
                  anchor: "middle",
                  layer: "labels",
                });
              }
            } else {
              const lineCount = Math.min(maxL, lines.length);
              const step = lineCount >= 3 ? 11.2 : 12.0;
              const szBase = lineCount >= 3 ? 8.8 : 9.3;
              const startY = y0 + h * 0.5 - ((lineCount - 1) * step) * 0.5 + 3.2;
              for (let li = 0; li < lineCount; li++) {
                const fl = fitText(lines[li], b.w - 8, szBase, 7.5, { italic: isItalic });
                scene.text(fl.text, b.cx, startY + li * step, {
                  size: fl.size,
                  italic: isItalic,
                  fill: T.pen,
                  anchor: "middle",
                  layer: "labels",
                });
              }
            }
          });

          const colTitle = normalizeLines(col.title).join(" ");
          scene.hit({
            id: `cell_${row.id}_${col.id}`,
            x: b.x0,
            y: y0,
            w: b.w,
            h,
            title: `${colTitle} · ${row.label}`,
            subtitle: lines.join(" ") + (cell.sublabel ? ` (${cell.sublabel})` : ""),
            badges: [row.label],
            note: cell.note || `${colTitle} — ${row.label}: ${lines.join(" ")}${cell.sublabel ? " — " + cell.sublabel : ""}`,
            color: resolveAccent(col.accentColor, T, T.trim, oi),
            meta: { kind: "column", action: "scrub", step: oi, entityId: String(col.id) },
          });
        }
      }
    }

    // Draw structural break dividers & vector medallions across matrix rows
    for (let bi = 0; bi < breaks.length; bi++) {
      const brk = breaks[bi];
      const idx = brk.afterColumn;
      if (!Number.isInteger(idx) || idx < 0 || idx >= N - 1) continue;
      const bx = (colBounds[idx].x1 + colBounds[idx + 1].x0) * 0.5;
      const col = resolveAccent(brk.color || T.accent, T, T.accent, bi);
      scene.line(bx, matrixTopY, bx, matrixBotY, {
        stroke: col,
        sw: 1.3,
        dash: [3.5, 2.5],
        opacity: 0.78,
        layer: "ornaments",
      });
      if (phaseLayout) {
        const my = (phaseLayout.y0 + phaseLayout.y1) * 0.5;
        drawBreakMedallion(scene, bx, my, 7.4, brk.kind || "clock-reset", brk.color || T.accent, T, "ornaments");
        if (brk.label || brk.note) {
          scene.hit({
            id: "brk_" + bi,
            shape: "circle",
            cx: bx,
            cy: my,
            r: 10,
            title: brk.label || "Structural Break",
            subtitle: `Between columns ${idx + 1} and ${idx + 2}`,
            badges: [brk.kind || "Break"],
            note: brk.note || brk.label || "",
            color: col,
          });
        }
      }
    }

    // -----------------------------------------------------------------------
    // 5. OPTIONAL NARRATIVE PRESENCE & CONVERGENCE RIBBON BAND
    // -----------------------------------------------------------------------
    const trackColorMap = Object.create(null);
    if (ribbons && ribBox) {
      const { y0: rTop, y1: rBot, h: rH } = ribBox;
      const tracks = ribbons.tracks;
      const T_count = tracks.length;

      scene.rect(railX, rTop, railW, rH, { fill: railFillA, stroke: gridStroke, sw: 0.8, layer: "bands" });
      scene.rect(matrixX, rTop, matrixW, rH, { fill: T.panel, stroke: gridStroke, sw: 0.8, layer: "bands" });

      const rTitle = fitText(ribbons.title || "NARRATIVE THREADS", railW - 16, 9.2, 7.8, { ls: 1.0 });
      scene.text(rTitle.text, railX + 9, rTop + 14.5, {
        size: rTitle.size,
        ls: 1.0,
        fill: T.trim,
        anchor: "start",
        layer: "titles",
      });
      scene.line(railX + 8, rTop + 19.5, railX + railW - 8, rTop + 19.5, {
        stroke: softGrid,
        sw: 0.65,
        layer: "grid",
      });

      // Column zebra guides & highlight column wash
      for (let i = 0; i < N; i++) {
        const b = colBounds[i];
        if (i % 2 === 1) {
          scene.rect(b.x0, rTop, b.w, rH, { fill: T.paper, opacity: T.ink ? 0.35 : 0.25, layer: "grid" });
        }
        if (cols[i].highlight) {
          scene.rect(b.x0, rTop, b.w, rH, { fill: hlColFill, opacity: 0.55, layer: "bands" });
        }
        scene.line(b.cx, rTop, b.cx, rBot, { stroke: softGrid, sw: 0.55, opacity: 0.6, layer: "grid" });
      }
      for (const tIdx of groupTransitions) {
        const gx = (colBounds[tIdx - 1].x1 + colBounds[tIdx].x0) * 0.5;
        const isBrk = breakAfterSet.has(tIdx - 1);
        scene.line(gx, rTop, gx, rBot, {
          stroke: isBrk ? resolveAccent(T.accent, T, T.accent, 0) : gridStroke,
          sw: 1.1,
          dash: [3.2, 2.4],
          opacity: isBrk ? 0.6 : 0.72,
          layer: "grid",
        });
      }

      const galleryTop = 23;
      const usableH = rH - galleryTop - 10;
      const trackYs = tracks.map((_, ti) => rTop + galleryTop + ((ti + 0.5) * usableH) / T_count);

      // Convergence Envelopes (chronological mode only)
      if (!isDensity) {
        for (let ei = 0; ei < (ribbons.envelopes || []).length; ei++) {
          const env = ribbons.envelopes[ei];
          let fCol;
          let tCol;
          if (!isFiltered) {
            fCol = Math.max(0, Math.min(N - 1, env.from));
            tCol = Math.max(fCol, Math.min(N - 1, env.to));
          } else {
            const visSpan = [];
            for (let oi = env.from; oi <= env.to; oi++) {
              if (origToVis.has(oi)) visSpan.push(origToVis.get(oi));
            }
            if (!visSpan.length) continue;
            fCol = Math.min(...visSpan);
            tCol = Math.max(...visSpan);
          }
          const trA = Math.max(0, Math.min(T_count - 1, env.tracks[0]));
          const trB = Math.max(trA, Math.min(T_count - 1, env.tracks[1]));
          const ex0 = colBounds[fCol].x0 + 3;
          const ex1 = colBounds[tCol].x1 - 3;
          const ey0 = Math.max(rTop + 20, trackYs[trA] - 16);
          const ey1 = Math.min(rBot - 4, trackYs[trB] + 15);
          const envCol = resolveAccent(env.color, T, T.trim, ei);

          scene.rect(ex0, ey0, ex1 - ex0, ey1 - ey0, {
            rx: 5,
            fill: envCol,
            fillOp: T.ink ? 0.08 : T.dark ? 0.14 : 0.13,
            stroke: envCol,
            sw: 1.05,
            dash: [4, 2.5],
            layer: "bands",
          });

          const fl = fitCal(env.label, ex1 - ex0 - 20, 8.8, 7.4, { ls: 0.35 });
          const pillW = Math.min(ex1 - ex0 - 4, Math.max(120, measureW(fl.text, fl.size, { ls: 0.35 }) + 18));
          const pillCx = (ex0 + ex1) * 0.5;
          const pillY = rTop + 3.5;
          const pillInk = T.ink ? T.pen : T.dark ? T.text(env.color || T.trim) : envCol;
          scene.rect(pillCx - pillW * 0.5, pillY, pillW, 14.5, {
            rx: 2.5,
            fill: T.panel,
            stroke: envCol,
            sw: 0.85,
            layer: "annotations",
          });
          scene.text(fl.text, pillCx, pillY + 10.4, {
            size: fl.size,
            ls: 0.35,
            fill: pillInk,
            anchor: "middle",
            layer: "annotations",
          });

          scene.hit({
            id: "rib_env_" + ei,
            x: pillCx - pillW * 0.5,
            y: pillY,
            w: pillW,
            h: 15,
            title: env.label,
            subtitle: `Columns ${fCol + 1}–${tCol + 1}`,
            badges: ["Convergence"],
            note: env.note || env.label,
            color: envCol,
          });
        }
      }

      // Variable-width Minard / Marey ribbons per track (or calibrated vertical density bars in density mode)
      const leadReach = Math.min(24, colW * 0.35);
      for (let ti = 0; ti < T_count; ti++) {
        const tr = tracks[ti];
        const cy = trackYs[ti];
        const col = resolveAccent(tr.color, T, T.accent, ti);
        trackColorMap[tr.id] = col;

        scene.circle(railX + 13, cy - 2, 4.0, { fill: col, stroke: T.panel, sw: 1.0, layer: "nodes" });
        const fL = fitText(tr.label, railW - 28, 9.5, 7.8);
        scene.text(fL.text, railX + 22, cy + 1.0, {
          size: fL.size,
          fill: T.pen,
          anchor: "start",
          layer: "labels",
        });
        if (tr.sublabel) {
          const fS = fitText(tr.sublabel, railW - 28, 8.7, 7.4, { italic: true });
          scene.text(fS.text, railX + 22, cy + 10.8, {
            size: fS.size,
            italic: true,
            fill: T.trim,
            anchor: "start",
            layer: "labels",
          });
        }

        scene.line(matrixX + 4, cy, matrixRight - 4, cy, {
          stroke: col,
          sw: 0.7,
          dash: [2, 3.5],
          opacity: 0.35,
          layer: "grid",
        });

        const rawWts = Array.isArray(tr.weights) ? tr.weights : [];
        const wts = origIdxs.map((oi) => rawWts[oi]);
        const halfW = (w) => (w <= 0 ? 0 : Math.max(1.2, Math.min(9.5, w * 2.45)));

        if (isDensity) {
          // Calibrated vertical density bars per column (no misleading temporal splines across sorted cols)
          const barW = Math.max(8, Math.min(24, colW * 0.44));
          for (let i = 0; i < N; i++) {
            const w = num(wts[i], 0);
            if (w <= 0) continue;
            const hw = halfW(w);
            scene.withAlpha(colAlpha(i), () => {
              scene.rect(colBounds[i].cx - barW * 0.5, cy - hw, barW, hw * 2, {
                rx: 2,
                fill: col,
                fillOp: T.ink ? 0.65 - (ti % 3) * 0.14 : 0.82,
                stroke: col,
                sw: 0.9,
                layer: "links",
              });
              if (w >= 2.5) {
                scene.circle(colBounds[i].cx, cy, 2.5, {
                  fill: T.panel,
                  stroke: col,
                  sw: 1.25,
                  layer: "nodes",
                });
              }
            });
          }
        } else {
          const emitSeg = (sIdx, eIdx) => {
            const ptsTop = [];
            const ptsBot = [];
            const xLead = Math.max(matrixX + 4, colBounds[sIdx].cx - leadReach);
            ptsTop.push([xLead, cy]);
            ptsBot.push([xLead, cy]);
            for (let k = sIdx; k <= eIdx; k++) {
              const hw = halfW(wts[k]);
              ptsTop.push([colBounds[k].cx, cy - hw]);
              ptsBot.push([colBounds[k].cx, cy + hw]);
            }
            const xTrail = Math.min(matrixRight - 4, colBounds[eIdx].cx + leadReach);
            ptsTop.push([xTrail, cy]);
            ptsBot.push([xTrail, cy]);

            let d = `M ${r2(ptsTop[0][0])} ${r2(ptsTop[0][1])}`;
            for (let k = 1; k < ptsTop.length; k++) {
              const p0 = ptsTop[k - 1];
              const p1 = ptsTop[k];
              const mx = (p0[0] + p1[0]) * 0.5;
              d += ` C ${r2(mx)} ${r2(p0[1])}, ${r2(mx)} ${r2(p1[1])}, ${r2(p1[0])} ${r2(p1[1])}`;
            }
            for (let k = ptsBot.length - 1; k > 0; k--) {
              const p0 = ptsBot[k];
              const p1 = ptsBot[k - 1];
              const mx = (p0[0] + p1[0]) * 0.5;
              d += ` C ${r2(mx)} ${r2(p0[1])}, ${r2(mx)} ${r2(p1[1])}, ${r2(p1[0])} ${r2(p1[1])}`;
            }
            d += " Z";

            scene.path(d, {
              fill: col,
              fillOp: T.ink ? 0.62 - (ti % 3) * 0.14 : 0.78,
              stroke: col,
              sw: 0.9,
              layer: "links",
            });

            let cLine = `M ${r2(colBounds[sIdx].cx)} ${r2(cy)}`;
            for (let k = sIdx + 1; k <= eIdx; k++) cLine += ` L ${r2(colBounds[k].cx)} ${r2(cy)}`;
            scene.path(cLine, {
              fill: "none",
              stroke: T.panel,
              sw: 0.7,
              opacity: 0.45,
              layer: "links",
            });
          };

          const ribAlpha = isDynamic && activeVisIdx >= 0 ? 0.58 : 1;
          scene.withAlpha(ribAlpha, () => {
            let segStart = -1;
            for (let i = 0; i <= N; i++) {
              const active = i < N && num(wts[i], 0) > 0;
              if (active && segStart === -1) segStart = i;
              else if (!active && segStart !== -1) {
                emitSeg(segStart, i - 1);
                segStart = -1;
              }
            }
          });

          for (let i = 0; i < N; i++) {
            if (num(wts[i], 0) >= 2.5) {
              scene.withAlpha(colAlpha(i), () => {
                scene.circle(colBounds[i].cx, cy, 2.6, {
                  fill: T.panel,
                  stroke: col,
                  sw: 1.35,
                  layer: "nodes",
                });
              });
            }
          }
        }

        // Illuminated presence marker on active scrubbed column
        if (isDynamic && activeVisIdx >= 0 && num(wts[activeVisIdx], 0) > 0) {
          const aw = num(wts[activeVisIdx], 0);
          scene.circle(colBounds[activeVisIdx].cx, cy, Math.max(4.0, Math.min(7.5, halfW(aw) + 1.5)), {
            fill: T.panel,
            stroke: col,
            sw: 2.0,
            layer: "hud",
          });
          scene.circle(colBounds[activeVisIdx].cx, cy, 2.2, {
            fill: col,
            stroke: "none",
            layer: "hud",
          });
        }

        scene.hit({
          id: "rib_tr_" + (tr.id || ti),
          x: railX,
          y: cy - 13,
          w: railW,
          h: 26,
          title: tr.label,
          subtitle: tr.sublabel || "Narrative Thread",
          badges: [ribbons.title || "Thread"],
          note: tr.note || `${tr.label}${tr.sublabel ? " — " + tr.sublabel : ""}`,
          color: col,
        });
      }

      // Vertical narrative clasps (chronological only)
      if (!isDensity) {
        for (let ci = 0; ci < (ribbons.clasps || []).length; ci++) {
          const cl = ribbons.clasps[ci];
          const visCol = origToVis.has(cl.col) ? origToVis.get(cl.col) : -1;
          if (visCol < 0 || visCol >= N) continue;
          const cx = colBounds[visCol].cx;
          const tA = Math.max(0, Math.min(T_count - 1, cl.tracks[0]));
          const tB = Math.max(0, Math.min(T_count - 1, cl.tracks[1]));
          const yA = trackYs[tA];
          const yB = trackYs[tB];
          const col = resolveAccent(cl.color, T, T.trim, ci);
          const isTop = cl.position === "top" || cl.kind === "sync";
          const pillY = isTop ? rTop + 10.8 : (yA + yB) * 0.5;
          const pillW = Math.max(60, measureW(cl.label, 8.8) + 16);
          const pillInk = T.ink ? T.pen : T.dark ? T.text(cl.color || T.trim) : col;
          const dash = cl.kind === "near-miss" ? [2.5, 2.0] : undefined;

          scene.withAlpha(colAlpha(visCol), () => {
            scene.line(cx, isTop ? pillY + 7.2 : yA, cx, yB, {
              stroke: col,
              sw: 1.65,
              dash,
              layer: "annotations",
            });
            scene.circle(cx, yA, 3.3, { fill: T.panel, stroke: col, sw: 1.35, layer: "annotations" });
            scene.circle(cx, yB, 3.3, { fill: T.panel, stroke: col, sw: 1.35, layer: "annotations" });

            const px = Math.max(matrixX + 4, Math.min(matrixRight - pillW - 4, cx - pillW * 0.5));
            scene.rect(px, pillY - 7.2, pillW, 14.4, {
              rx: 2.5,
              fill: T.panel,
              fillOp: 0.96,
              stroke: col,
              sw: 0.9,
              layer: "annotations",
            });
            scene.text(cl.label, px + pillW * 0.5, pillY + 3.0, {
              size: 8.8,
              fill: pillInk,
              anchor: "middle",
              layer: "annotations",
            });
          });

          const px = Math.max(matrixX + 4, Math.min(matrixRight - pillW - 4, cx - pillW * 0.5));
          scene.hit({
            id: "rib_cl_" + ci,
            x: px,
            y: pillY - 7.5,
            w: pillW,
            h: 15,
            title: cl.label,
            subtitle: normalizeLines(cols[visCol].title).join(" "),
            badges: [cl.kind || "Clasp"],
            note: cl.note || `${cl.label} at ${normalizeLines(cols[visCol].title).join(" ")}`,
            color: col,
            meta: { kind: "column", action: "scrub", step: origIdxs[visCol], entityId: String(cols[visCol].id) },
          });
        }
      }

      if (ribbons.coda && origToVis.has(ribbons.coda.col)) {
        const coda = ribbons.coda;
        const visCoda = origToVis.get(coda.col);
        const cx = colBounds[visCoda].cx;
        const cy = trackYs[Math.max(0, Math.min(T_count - 1, coda.track))];
        const col = resolveAccent(coda.color || tracks[coda.track]?.color, T, T.trim, coda.track);
        const fC = fitText(coda.label, colW + 24, 9.5, 8.0, { italic: true });
        const clampedX = Math.min(matrixRight - estWidth(fC.text, fC.size, { italic: true }) * 0.5 - 6, cx);
        scene.withAlpha(colAlpha(visCoda), () => {
          scene.text(fC.text, clampedX, cy - 12.5, {
            size: fC.size,
            italic: true,
            fill: T.ink ? T.pen : col,
            halo: T.panel,
            haloW: 2.6,
            anchor: "middle",
            layer: "annotations",
          });
        });
      }
    }

    // -----------------------------------------------------------------------
    // 6. OPTIONAL CIRCULATING OBJECTS & MOTIFS HOP-ARC LANES
    // -----------------------------------------------------------------------
    if (motifs && motBox) {
      const { y0: mTop, hdrBot: mHdrBot, y1: mBot } = motBox;
      const lanes = motifs.lanes;
      const laneH = (mBot - mHdrBot) / lanes.length;

      // Section header strip
      scene.rect(railX, mTop, railW, mHdrBot - mTop, {
        fill: T.ink ? "#ececec" : T.dark ? colorMix(T.panelAlt, T.border, 0.25) : colorMix(T.panelAlt, T.grid, 0.18),
        stroke: gridStroke,
        sw: 0.8,
        layer: "bands",
      });
      const mTitle = fitText(motifs.title || "CIRCULATING MOTIFS", railW - 16, 8.9, 7.6, { ls: 0.9 });
      scene.text(mTitle.text, railX + 9, mTop + 11.4, {
        size: mTitle.size,
        ls: 0.9,
        fill: T.trim,
        anchor: "start",
        layer: "titles",
      });

      scene.rect(matrixX, mTop, matrixW, mHdrBot - mTop, {
        fill: railFillA,
        fillOp: 0.78,
        stroke: gridStroke,
        sw: 0.8,
        layer: "bands",
      });
      if (motifs.subtitle) {
        const mSub = fitText(motifs.subtitle, matrixW - 20, 8.9, 7.6, { italic: true });
        scene.text(mSub.text, matrixX + 10, mTop + 11.4, {
          size: mSub.size,
          italic: true,
          fill: T.muted,
          anchor: "start",
          layer: "labels",
        });
      }

      // Containers
      scene.rect(railX, mHdrBot, railW, mBot - mHdrBot, { fill: railFillA, stroke: gridStroke, sw: 0.8, layer: "bands" });
      scene.rect(matrixX, mHdrBot, matrixW, mBot - mHdrBot, { fill: T.panel, stroke: gridStroke, sw: 0.8, layer: "bands" });

      for (let i = 0; i < N; i++) {
        const b = colBounds[i];
        if (i % 2 === 1) {
          scene.rect(b.x0, mHdrBot, b.w, mBot - mHdrBot, { fill: T.paper, opacity: T.ink ? 0.32 : 0.24, layer: "grid" });
        }
        if (cols[i].highlight) {
          scene.rect(b.x0, mHdrBot, b.w, mBot - mHdrBot, { fill: hlColFill, opacity: 0.55, layer: "bands" });
        }
        scene.line(b.cx, mHdrBot, b.cx, mBot, { stroke: softGrid, sw: 0.5, opacity: 0.55, layer: "grid" });
      }

      for (let li = 0; li < lanes.length; li++) {
        const lane = lanes[li];
        const ly0 = mHdrBot + li * laneH;
        const baseY = ly0 + Math.min(11.0, laneH * 0.42);
        const col = resolveAccent(lane.color, T, T.trim, li);
        const laneSelected = !filterMotifs.size || filterMotifs.has(String(lane.id));
        const laneAlpha = isDynamic && !laneSelected ? 0.14 : 1;

        if (li > 0) {
          scene.line(railX, ly0, matrixRight, ly0, { stroke: softGrid, sw: 0.65, layer: "grid" });
        }

        scene.withAlpha(laneAlpha, () => {
          scene.circle(railX + 13, ly0 + laneH * 0.5, 3.4, { fill: col, layer: "nodes" });
          const fLbl = fitText(lane.label, railW - 26, 9.3, 7.6);
          scene.text(fLbl.text, railX + 22, ly0 + laneH * 0.5 + 3.2, {
            size: fLbl.size,
            fill: T.pen,
            anchor: "start",
            layer: "labels",
          });

          scene.line(matrixX + 4, baseY, matrixRight - 4, baseY, {
            stroke: col,
            sw: 0.6,
            dash: [1.5, 3.5],
            opacity: 0.34,
            layer: "grid",
          });

          const rawStops = Array.isArray(lane.stops) ? lane.stops : [];
          const visStops = [];
          for (let s = 0; s < rawStops.length; s++) {
            const st = rawStops[s];
            if (!origToVis.has(st.col)) continue;
            visStops.push({ st, visCol: origToVis.get(st.col), origIdx: st.col, sIdx: s });
          }

          for (let s = 0; s < visStops.length - 1; s++) {
            const a = visStops[s];
            const bStop = visStops[s + 1];
            const xA = colBounds[a.visCol].cx;
            const xB = colBounds[bStop.visCol].cx;
            const span = Math.abs(bStop.visCol - a.visCol);
            const arcH = Math.min(Math.max(4.5, baseY - ly0 - 2.2), 4.6 + span * 0.75);
            const midX = (xA + xB) * 0.5;
            const ctrlY = baseY - arcH * 2;
            const touchesActive = isDynamic && activeVisIdx >= 0 && (a.visCol === activeVisIdx || bStop.visCol === activeVisIdx);
            const arcAlpha = isDynamic && activeVisIdx >= 0 ? (touchesActive ? 1 : 0.28) : 1;

            scene.withAlpha(arcAlpha, () => {
              scene.path(`M ${r2(xA)} ${r2(baseY)} Q ${r2(midX)} ${r2(ctrlY)} ${r2(xB)} ${r2(baseY)}`, {
                fill: "none",
                stroke: col,
                sw: touchesActive ? 2.15 : 1.45,
                opacity: touchesActive ? 1 : 0.84,
                layer: "links",
              });
              // Pure vector directional chevron at arc apex
              const apexY = baseY - arcH;
              const dir = xB >= xA ? 1 : -1;
              scene.path(
                `M ${r2(midX - 2.3 * dir)} ${r2(apexY - 1.9)} L ${r2(midX + 2.0 * dir)} ${r2(apexY)} L ${r2(midX - 2.3 * dir)} ${r2(apexY + 1.9)}`,
                { fill: "none", stroke: col, sw: touchesActive ? 1.3 : 1.05, cap: "round", join: "round", opacity: 0.9, layer: "links" },
              );
            });
          }

          for (let s = 0; s < visStops.length; s++) {
            const { st, visCol, origIdx, sIdx } = visStops[s];
            const sx = colBounds[visCol].cx;
            const prevClose = s > 0 && Math.abs(visCol - visStops[s - 1].visCol) <= 1;
            const nextClose = s + 1 < visStops.length && Math.abs(visStops[s + 1].visCol - visCol) <= 1;
            const tagMaxW = prevClose || nextClose ? Math.max(48, colW - 6) : Math.min(colW * 1.35, 112);
            const isActiveStop = isDynamic && visCol === activeVisIdx;

            scene.withAlpha(colAlpha(visCol), () => {
              if (isActiveStop) {
                scene.circle(sx, baseY, 6.2, { fill: "none", stroke: T.ink ? T.pen : T.highlight, sw: 1.6, layer: "hud" });
              }
              scene.circle(sx, baseY, 3.3, { fill: T.panel, stroke: col, sw: isActiveStop ? 2.0 : 1.55, layer: "nodes" });
              scene.circle(sx, baseY, 1.3, { fill: col, layer: "nodes" });

              const ft = fitText(st.tag || "", tagMaxW, 8.9, 7.4);
              scene.text(ft.text, sx, ly0 + laneH - 4.0, {
                size: ft.size,
                fill: T.pen,
                halo: T.panel,
                haloW: 2.5,
                anchor: "middle",
                layer: "labels",
              });
            });

            if (isDynamic && filterMotifs.size && laneSelected) {
              scene.circle(sx, matrixTopY - 1.5, 2.4, { fill: col, stroke: T.panel, sw: 0.6, layer: "hud" });
            }

            scene.hit({
              id: `mot_${lane.id || li}_${sIdx}`,
              x: sx - Math.min(colW * 0.48, 36),
              y: ly0 + 1,
              w: Math.min(colW * 0.96, 72),
              h: laneH - 2,
              title: `${lane.label} · ${st.tag}`,
              subtitle: normalizeLines(cols[visCol].title).join(" "),
              badges: [motifs.title || "Motif", cols[visCol].numeral || cols[visCol].roman || String(origIdx + 1)],
              note: st.note || lane.note || `${lane.label} appears at ${normalizeLines(cols[visCol].title).join(" ")}: ${st.tag}`,
              color: col,
              meta: { kind: "column", action: "scrub", step: origIdx, entityId: String(cols[visCol].id) },
            });
          }
        });
      }
    }

    // -----------------------------------------------------------------------
    // 7. OPTIONAL BOTTOM SUBSTRIP (Zoom Funnel OR Companion Progression Strip)
    // -----------------------------------------------------------------------
    const upperBottomY = motBox ? motBox.y1 : ribBox ? ribBox.y1 : matrixBotY;
    let threadReadout = null;
    if (hasSubstrip && subBox) {
      const { brgY0, brgY1, y0: iTop, y1: iBot, h: iH } = subBox;
      const items = substrip.items;
      const M = items.length;
      const brgMid = (brgY0 + brgY1) * 0.5;
      const funnelVis =
        Number.isInteger(substrip.sourceColumn) && origToVis.has(substrip.sourceColumn)
          ? origToVis.get(substrip.sourceColumn)
          : -1;
      const hasFunnel = funnelVis >= 0 && funnelVis < N;
      const funnelLit = isDynamic && hasFunnel && activeVisIdx === funnelVis;

      // Bridge bar or cartographic zoom funnel
      if (hasFunnel) {
        const src = colBounds[funnelVis];
        scene.poly(
          [
            [src.x0, upperBottomY],
            [src.x1, upperBottomY],
            [matrixRight, iTop],
            [matrixX, iTop],
          ],
          {
            fill: funnelLit ? (T.ink ? "#cccccc" : T.highlight) : hlColFill,
            opacity: funnelLit ? 0.28 : T.ink ? 0.45 : 0.42,
            stroke: "none",
            layer: "bands",
          },
        );
        scene.line(src.x0, upperBottomY, matrixX, iTop, {
          stroke: funnelLit ? (T.ink ? T.pen : T.highlight) : T.trim,
          sw: funnelLit ? 1.65 : 0.95,
          opacity: funnelLit ? 0.96 : 0.72,
          layer: "ornaments",
        });
        scene.line(src.x1, upperBottomY, matrixRight, iTop, {
          stroke: funnelLit ? (T.ink ? T.pen : T.highlight) : T.trim,
          sw: funnelLit ? 1.65 : 0.95,
          opacity: funnelLit ? 0.96 : 0.72,
          layer: "ornaments",
        });
      } else {
        scene.line(railX, brgMid, matrixRight, brgMid, {
          stroke: T.border,
          sw: 0.85,
          dash: [3, 2.5],
          opacity: 0.7,
          layer: "ornaments",
        });
      }

      if (substrip.bridgeLabel) {
        const bTxt = String(substrip.bridgeLabel).toUpperCase();
        const fb = fitCal(bTxt, matrixW - 48, 8.9, 7.6, { ls: 0.8 });
        const pillW = Math.min(matrixW - 12, measureW(fb.text, fb.size, { ls: 0.8 }) + 26);
        const pillCx = (matrixX + matrixRight) * 0.5;
        scene.rect(pillCx - pillW * 0.5, brgY0 + 1.0, pillW, brgY1 - brgY0 - 2.0, {
          rx: 2.5,
          fill: T.panel,
          stroke: T.trim,
          sw: 0.85,
          layer: "titles",
        });
        scene.text(fb.text, pillCx, brgMid + 3.1, {
          size: fb.size,
          ls: 0.8,
          fill: T.trim,
          anchor: "middle",
          layer: "titles",
        });
      }

      // Left rail descriptor box
      const stripAccent = resolveAccent(substrip.accentColor, T, T.highlight, 3);
      scene.rect(railX, iTop, railW, iH, { fill: railFillA, stroke: gridStroke, sw: 0.85, layer: "bands" });
      scene.rect(railX, iTop, railW, 3.0, { fill: stripAccent, stroke: "none", layer: "bands" });

      const fSL = fitText(substrip.label || "DETAIL STRIP", railW - 16, 9.8, 8.0, { ls: 0.9 });
      scene.text(fSL.text, railX + 9, iTop + 19.5, {
        size: fSL.size,
        ls: 0.9,
        fill: T.pen,
        anchor: "start",
        layer: "titles",
      });
      if (substrip.sublabel) {
        const fSub = fitText(substrip.sublabel, railW - 16, 9.4, 7.8, { italic: true });
        scene.text(fSub.text, railX + 9, iTop + 32.5, {
          size: fSub.size,
          italic: true,
          fill: T.trim,
          anchor: "start",
          layer: "labels",
        });
      }
      if (substrip.meta || substrip.timeRange) {
        const fM = fitText(substrip.meta || substrip.timeRange, railW - 16, 8.8, 7.4);
        scene.text(fM.text, railX + 9, iTop + 45.0, {
          size: fM.size,
          fill: T.muted,
          anchor: "start",
          layer: "labels",
        });
      }
      const summaryLines = Array.isArray(substrip.summaryLines)
        ? substrip.summaryLines
        : substrip.note
          ? wrapText(substrip.note, railW - 16, 8.7, { maxLines: 3, italic: true })
          : [];
      if (summaryLines.length && iH >= 86) {
        scene.line(railX + 8, iTop + 52.5, railX + railW - 8, iTop + 52.5, {
          stroke: softGrid,
          sw: 0.65,
          layer: "grid",
        });
        const maxLines = Math.min(3, summaryLines.length);
        for (let sl = 0; sl < maxLines; sl++) {
          const ly = iTop + 66.5 + sl * 11.4;
          if (ly > iBot - 4) break;
          const fl = fitText(summaryLines[sl], railW - 16, 8.7, 7.4, { italic: true });
          scene.text(fl.text, railX + 9, ly, {
            size: fl.size,
            italic: true,
            fill: T.muted,
            anchor: "start",
            layer: "labels",
          });
        }
      }

      // Main card strip container
      scene.rect(matrixX, iTop, matrixW, iH, { fill: T.paper, stroke: T.trim, sw: 0.9, layer: "bands" });

      const threads = Array.isArray(substrip.threads) ? substrip.threads : [];
      const threadGalleryH = threads.length >= 2 ? 37 : threads.length === 1 ? 22 : 4;
      const cardTop = iTop + 4.5;
      const cardH = Math.max(54, iH - threadGalleryH - 7);
      const cardBot = cardTop + cardH;

      const gap = M > 15 ? 3.2 : 5.0;
      const padX = 5;
      const cardW = (matrixW - padX * 2 - gap * (M - 1)) / M;
      const itemCenters = [];

      for (let idx = 0; idx < M; idx++) {
        const it = items[idx];
        const cx0 = matrixX + padX + idx * (cardW + gap);
        const ccx = cx0 + cardW * 0.5;
        itemCenters.push(ccx);

        const col = it.color
          ? resolveAccent(it.color, T, T.trim, idx)
          : it.track && trackColorMap[it.track]
            ? trackColorMap[it.track]
            : stripAccent;
        const isSpecial = Boolean(it.bookend || it.center);
        const cardFill = it.center ? hlColFill : it.bookend ? (T.ink ? "#f5f5f5" : T.dark ? colorMix(T.panel, T.trim, 0.14) : colorMix(T.panel, T.highlight, 0.12)) : T.panel;

        scene.rect(cx0, cardTop, cardW, cardH, {
          rx: 2,
          fill: cardFill,
          stroke: isSpecial ? T.trim : gridStroke,
          sw: isSpecial ? 1.15 : 0.7,
          layer: "nodes",
        });
        if (it.bookend) {
          scene.rect(cx0 + 2, cardTop + 2, cardW - 4, cardH - 4, {
            rx: 1.2,
            fill: "none",
            stroke: T.trim,
            sw: 0.55,
            opacity: 0.8,
            layer: "ornaments",
          });
        }
        scene.rect(cx0, cardTop, cardW, 3.2, { rx: 1, fill: col, stroke: "none", layer: "nodes" });

        // Top row: index/star left + meta/time right
        const idxLbl = String(it.index ?? it.sec ?? idx + 1);
        const metaLbl = String(it.meta || it.time || "");
        if (it.center) {
          drawStar(scene, cx0 + 7.2, cardTop + 10.6, 3.2, T.trim, "ornaments");
          scene.text(idxLbl, cx0 + 12.6, cardTop + 13.6, {
            size: 8.9,
            fill: T.trim,
            anchor: "start",
            layer: "labels",
          });
        } else {
          scene.text(idxLbl, cx0 + 4.2, cardTop + 13.6, {
            size: 8.9,
            fill: T.ink ? T.pen : col,
            anchor: "start",
            layer: "labels",
          });
        }
        if (metaLbl) {
          const maxMetaW = cardW - (it.center ? 24 : 18);
          const fm = fitText(metaLbl, Math.max(18, maxMetaW), 8.6, 7.2, { italic: true });
          scene.text(fm.text, cx0 + cardW - 4.0, cardTop + 13.6, {
            size: fm.size,
            italic: true,
            fill: T.muted,
            anchor: "end",
            layer: "labels",
          });
        }

        // Middle: 1–2 line bold title
        let tLines = normalizeLines(it.title || it.who);
        if (tLines.length === 1 && estWidth(tLines[0], 9.4) > cardW - 6) {
          tLines = wrapText(tLines[0], cardW - 6, 9.0, { maxLines: 2 });
        }
        const divY = cardBot - 19.5;
        const midAreaTop = cardTop + 16;
        if (tLines.length === 1) {
          const f0 = fitText(tLines[0], cardW - 6, 9.6, 7.6);
          scene.text(f0.text, ccx, (midAreaTop + divY) * 0.5 + 3.0, {
            size: f0.size,
            fill: T.pen,
            anchor: "middle",
            layer: "labels",
          });
        } else if (tLines.length >= 2) {
          const f0 = fitText(tLines[0], cardW - 6, 9.2, 7.5);
          const f1 = fitText(tLines[1], cardW - 6, 9.2, 7.5);
          scene.text(f0.text, ccx, midAreaTop + (divY - midAreaTop) * 0.42, {
            size: f0.size,
            fill: T.pen,
            anchor: "middle",
            layer: "labels",
          });
          scene.text(f1.text, ccx, midAreaTop + (divY - midAreaTop) * 0.84, {
            size: f1.size,
            fill: T.pen,
            anchor: "middle",
            layer: "labels",
          });
        }

        // Bottom hairline + badge/sublabel
        scene.line(cx0 + 5, divY, cx0 + cardW - 5, divY, { stroke: softGrid, sw: 0.55, layer: "grid" });
        const botLabel = it.badge || (typeof it.bookend === "string" ? it.bookend : "") || it.sublabel || it.place || "";
        const isCapsBadge = Boolean(it.badge || typeof it.bookend === "string");
        const fB = fitText(botLabel, cardW - 6, 8.7, 7.2, { italic: !isCapsBadge, ls: isCapsBadge ? 0.45 : 0 });
        scene.text(fB.text, ccx, cardBot - 6.2, {
          size: fB.size,
          italic: !isCapsBadge,
          ls: isCapsBadge ? 0.45 : 0,
          fill: isCapsBadge ? (it.center && !T.ink ? col : T.trim) : T.muted,
          anchor: "middle",
          layer: "labels",
        });

        const fullItTitle = tLines.join(" ");
        scene.hit({
          id: "sub_" + (it.id || idx),
          x: cx0,
          y: cardTop,
          w: cardW,
          h: cardH,
          title: `${idxLbl}. ${fullItTitle}`,
          subtitle: [metaLbl, it.sublabel || it.place || botLabel, substrip.timeRange].filter(Boolean).join(" · "),
          badges: [substrip.sublabel || substrip.label, ...(isCapsBadge ? [botLabel] : [])],
          note: it.note || `${fullItTitle}${metaLbl ? " (" + metaLbl + ")" : ""}${botLabel ? " — " + botLabel : ""}`,
          color: col,
        });
      }

      // Cross-cut interpolation thread rails below substrip cards
      if (threads.length) {
        // Count how many threads share each card index so overlapping drop-ticks separate cleanly
        const secUsage = Object.create(null);
        threads.forEach((th, ti) => {
          const listIdx = th.items || th.sections || [];
          for (const rawS of listIdx) {
            const s0 = th.zeroBased ? rawS : rawS - 1;
            if (!secUsage[s0]) secUsage[s0] = [];
            secUsage[s0].push(ti);
          }
        });

        const railBaseY = cardBot + 12.5;
        const railStep = threads.length > 1 ? Math.min(16, (iBot - cardBot - 17) / (threads.length - 1)) : 0;

        // Pass 1: draw all horizontal thread rails, vertical card drop-ticks, and diamond nodes
        const threadMeta = [];
        for (let ti = 0; ti < threads.length; ti++) {
          const th = threads[ti];
          const railY = railBaseY + ti * railStep;
          const col = resolveAccent(th.color, T, T.accent, ti);
          const rawList = th.items || th.sections || [];
          const xs = [];
          const relatedIds = [];
          const selected = substrip.selectableThreads && th.id === dynFocusId;
          for (const rawS of rawList) {
            const s0 = th.zeroBased ? rawS : rawS - 1;
            if (s0 < 0 || s0 >= M) continue;
            const shared = secUsage[s0] || [ti];
            const slot = shared.indexOf(ti);
            const dx = shared.length > 1 ? (slot - (shared.length - 1) * 0.5) * 7.5 : 0;
            xs.push(itemCenters[s0] + dx);
            relatedIds.push("sub_" + (items[s0].id || s0));
            if (selected) {
              scene.rect(itemCenters[s0] - cardW / 2, cardTop, cardW, cardH, {
                rx: 2, fill: col, fillOp: 0.1, stroke: col, sw: 2.4, layer: "hud",
              });
            }
          }
          if (xs.length < 2) continue;

          scene.line(xs[0], railY, xs[xs.length - 1], railY, {
            stroke: col,
            sw: selected ? 2.4 : 1.4,
            dash: th.dashed ? [4, 2.5] : undefined,
            layer: "links",
          });
          for (const x of xs) {
            scene.line(x, cardBot, x, railY, { stroke: col, sw: 0.9, opacity: 0.76, layer: "links" });
            scene.poly(
              [
                [x, railY - 3.4],
                [x + 3.4, railY],
                [x, railY + 3.4],
                [x - 3.4, railY],
              ],
              { fill: col, stroke: "none", layer: "nodes" },
            );
          }
          threadMeta.push({ th, railY, col, xs, relatedIds, selected });
        }

        // Pass 2: draw all thread label masks & text strictly on top so drop-ticks never strike through text
        for (const { th, railY, col, xs, relatedIds, selected } of threadMeta) {
          if (!th.label) continue;
          const fL = fitCal(th.label, matrixW * 0.45, 8.9, 7.6);
          const pillW = measureW(fL.text, fL.size) + 18;
          let anchorX = (xs[0] + xs[1]) * 0.5;
          if (th.labelPos === "left") {
            anchorX = xs[0] - 10 - pillW * 0.5;
          } else if (th.labelPos === "right") {
            anchorX = xs[xs.length - 1] + 10 + pillW * 0.5;
          } else if (th.labelPos === "center") {
            anchorX = (xs[0] + xs[xs.length - 1]) * 0.5;
          }
          anchorX = Math.max(matrixX + 8 + pillW * 0.5, Math.min(matrixRight - 8 - pillW * 0.5, anchorX));
          scene.rect(anchorX - pillW * 0.5, railY - 6.6, pillW, 13.2, {
            rx: 2,
            fill: T.paper,
            layer: "annotations",
          });
          scene.text(fL.text, anchorX, railY + 3.0, {
            size: fL.size,
            fill: T.ink ? T.pen : T.dark ? T.text(th.color || T.accent) : col,
            anchor: "middle",
            layer: "annotations",
          });
          if (substrip.selectableThreads && th.id) {
            const x = Math.min(xs[0], anchorX - pillW / 2);
            const right = Math.max(xs[xs.length - 1], anchorX + pillW / 2);
            const subtitle = substrip.timeRange || substrip.sublabel || "";
            scene.hit({
              id: th.id, x, y: railY - 7, w: right - x, h: 14,
              title: th.label, subtitle, note: th.note, color: col, relatedIds,
              meta: { clickPatch: { focusId: selected ? null : th.id } },
            });
            if (selected) {
              threadReadout = {
                title: th.label, subtitle, summary: [th.label, subtitle].filter(Boolean).join(" · "),
                note: th.note, metrics: [], relatedIds,
              };
            }
          }
        }
      }
    }

    // -----------------------------------------------------------------------
    // 8. DYNAMIC HUD SPOTLIGHT & LIVE TELEMETRY METADATA (ZERO-OP IN DEFAULT!)
    // -----------------------------------------------------------------------
    let readout = null;
    if (isDynamic) {
      const hlCol = T.ink ? T.pen : T.highlight;
      if (activeVisIdx >= 0) {
        const actCol = cols[activeVisIdx];
        const actOrig = origIdxs[activeVisIdx];
        const b = colBounds[activeVisIdx];
        const actTitle = normalizeLines(actCol.title).join(" ");
        const actPrefix = actCol.roman ? `${actCol.roman} · ` : "";
        const fullHead = `${actPrefix}${actTitle}`;

        // Full-height column spotlight band + crown ticks on HUD layer
        scene.rect(b.x0, matrixTopY, b.w, upperBottomY - matrixTopY, {
          fill: hlCol,
          fillOp: T.ink ? 0.06 : 0.09,
          stroke: hlCol,
          sw: 1.55,
          layer: "hud",
        });
        scene.line(b.cx, matrixTopY - 5, b.cx, matrixTopY, { stroke: hlCol, sw: 1.8, layer: "hud" });

        // Gather active motifs & top ribbon weights for live readout
        const activeMotifs = [];
        for (const lane of motifLanesAll) {
          for (const st of lane.stops || []) {
            if (st.col === actOrig) activeMotifs.push({ label: lane.label, tag: st.tag || "", note: st.note || "" });
          }
        }
        const activeRibs = [];
        for (const tr of ribbonTracksAll) {
          const w = num(tr.weights?.[actOrig], 0);
          if (w > 0) activeRibs.push({ label: tr.label, weight: w });
        }
        const subParts = [actCol.location || actCol.sublabel || ""];
        if (activeMotifs.length) subParts.push(`${activeMotifs.length} motif${activeMotifs.length > 1 ? "s" : ""}`);
        if (isDensity) subParts.push(`Density ${activeEntries[activeVisIdx].density.toFixed(1)}`);

        scene.drawReadoutChip(b.cx, Math.max(36, matrixTopY - 14), fullHead, subParts.filter(Boolean).join(" · "), c, {
          color: hlCol,
          minX: matrixX,
          maxX: matrixRight,
          layer: "hud",
        });

        const metrics = [];
        for (const rl of rowLayouts) {
          const rType = canonicalRowType(rl.row.type);
          if (rType === "header") continue;
          const cell = getCell(spec, rl.row.id, actCol, actOrig);
          const val =
            typeof cell === "string"
              ? cell
              : cell && typeof cell === "object"
                ? normalizeLines(cell.label || cell.text || cell.primary).join(" ")
                : "";
          if (val && val !== "—") metrics.push({ label: rl.row.label, value: val });
        }
        for (const rb of activeRibs.slice(0, 3)) {
          metrics.push({ label: rb.label, value: String(rb.weight) });
        }
        readout = {
          title: fullHead,
          subtitle: actCol.location || actCol.sublabel || "",
          summary: [fullHead, activeMotifs.length ? `${activeMotifs.length} motifs` : "", activeRibs[0] ? `${activeRibs[0].label} ${activeRibs[0].weight}` : ""].filter(Boolean).join(" · "),
          metrics,
          motifs: activeMotifs,
        };
      } else {
        const parts = [];
        if (isDensity) parts.push("Sorted by Motif Density");
        if (filterGroups.size) parts.push(`Filtered: ${Array.from(filterGroups).join(", ")}`);
        if (filterMotifs.size) parts.push(`Motifs: ${Array.from(filterMotifs).join(", ")}`);
        readout = {
          title: parts[0] || "Filtered Matrix",
          subtitle: `${N} of ${allN} columns`,
          summary: `${parts.join(" · ")} (${N}/${allN} cols)`,
          metrics: [
            { label: "Columns", value: `${N}/${allN}` },
            ...(isDensity && activeEntries.length ? [{ label: "Top", value: `${normalizeLines(activeEntries[0].col.title).join(" ")} (${activeEntries[0].density.toFixed(1)})` }] : []),
          ],
        };
      }
    }

    scene.setMeta({
      dynamicActive: isDynamic,
      readout: threadReadout || readout,
      geometry: {
        archetype: "matrix",
        matrixX,
        matrixRight,
        gridTop: matrixTopY,
        gridBottom: upperBottomY,
        colBounds: colBounds.map((b, i) => ({
          x0: b.x0,
          x1: b.x1,
          cx: b.cx,
          w: b.w,
          id: String(cols[i].id || origIdxs[i]),
          origIdx: origIdxs[i],
          roman: cols[i].roman || "",
          label: normalizeLines(cols[i].title).join(" "),
        })),
      },
    });
  }

  registry.register("matrix", buildMatrix);
})(
  typeof module !== "undefined" ? require("./diagram-00-scene").AtlasScene : AtlasScene,
  typeof module !== "undefined" ? require("./diagram-00-scene").AtlasDiagramRegistry : AtlasDiagramRegistry,
);
