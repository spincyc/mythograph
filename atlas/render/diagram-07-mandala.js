// Mythograph v3 Diagram Archetype 07: Horological & Cyclical Mandala Renderer.
// Supports both open horological focalization relays and closed 360-degree cyclical wheels.
// 100% data-driven via AtlasScene with full SVG / Canvas2D parity across Folio, Obsidian & Ink themes.
((sceneMod, registry) => {
  "use strict";

  const {
    W,
    H,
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
  } = sceneMod;

  const INK_TRACK_GRAYS = ["#121212", "#333333", "#4c4c4c", "#666666", "#222222", "#595959"];

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, num(v, lo)));
  }

  // Safe adapters coordinating with AtlasScene dynamic helpers (with full fallback parity).
  function withAlpha(scene, a, fn) {
    if (a === undefined || a === null || a >= 0.999) {
      fn();
      return;
    }
    const clamped = Math.max(0.02, Math.min(1, num(a, 1)));
    if (typeof scene.withAlpha === "function") {
      scene.withAlpha(clamped, fn);
      return;
    }
    const start = scene.cmds.length;
    fn();
    for (let i = start; i < scene.cmds.length; i++) {
      const cmd = scene.cmds[i];
      if (cmd.op === "clipPush" || cmd.op === "clipPop") continue;
      cmd.opacity = Math.round((cmd.opacity ?? 1) * clamped * 1000) / 1000;
    }
  }

  function setSceneMeta(scene, meta) {
    if (typeof scene.setMeta === "function") {
      scene.setMeta(meta);
    } else {
      scene.meta = Object.assign(scene.meta || { readout: null, geometry: {}, dynamicActive: false }, meta);
    }
  }

  function emitDialHand(scene, cx, cy, rIn, rOut, deg, T, opts = {}) {
    const col = opts.color || (T.ink ? T.pen : T.dark ? T.highlight : T.trim);
    const halfW = num(opts.halfW, 18);
    if (typeof scene.drawDialHand === "function") {
      scene.drawDialHand(cx, cy, rIn, rOut, deg2rad(deg), col, opts.label || "", {
        ...opts,
        halfWindowDeg: halfW,
      });
      return;
    }
    if (typeof sceneMod.drawDialHand === "function") {
      sceneMod.drawDialHand(scene, cx, cy, rIn, rOut, deg2rad(deg), col, opts.label || "", {
        ...opts,
        halfWindowDeg: halfW,
      });
      return;
    }
    const rBeamOut = num(opts.rBezelIn, rOut - 4);
    const bg = T.ink ? "#ffffff" : T.dark ? "#0d1a26" : "#fdf8ea";

    // Subtle translucent angular phase beam sweeping across concentric tracks
    if (!T.ink && halfW > 0.5) {
      scene.path(wedgePath(cx, cy, rIn, rBeamOut, deg - halfW, deg + halfW), {
        fill: col,
        fillOp: T.dark ? 0.14 : 0.11,
        stroke: col,
        sw: 0.6,
        strokeOp: 0.28,
        layer: "hud",
      });
    }

    // Counterweight tail extending behind pivot + pierced ring finial
    const tailLen = Math.max(16, rIn * 0.28);
    const pTail = polar(cx, cy, tailLen, deg + 180);
    const pTip = polar(cx, cy, rOut + 8, deg);
    const pLeft = polar(cx, cy, 4.2, deg - 90);
    const pRight = polar(cx, cy, 4.2, deg + 90);

    // Tapered horological pointer needle + backing halo for crisp contrast
    scene.line(pTail[0], pTail[1], pTip[0], pTip[1], {
      stroke: bg,
      sw: 4.4,
      cap: "round",
      opacity: 0.72,
      layer: "hud",
    });
    scene.line(pTail[0], pTail[1], cx, cy, { stroke: col, sw: 1.9, cap: "round", layer: "hud" });
    scene.circle(pTail[0], pTail[1], 3.8, { fill: bg, stroke: col, sw: 1.4, layer: "hud" });
    scene.poly([pLeft, pTip, pRight], { fill: col, stroke: bg, sw: 0.7, layer: "hud" });

    // Engraved central pivot jewel
    scene.circle(cx, cy, 6.2, { fill: bg, stroke: col, sw: 1.6, layer: "hud" });
    scene.circle(cx, cy, 2.5, { fill: col, layer: "hud" });

    // Bezel vernier index triangle at rOut
    const vTip = polar(cx, cy, rOut - 2, deg);
    const vL = polar(cx, cy, rOut + 8, deg - 1.7);
    const vR = polar(cx, cy, rOut + 8, deg + 1.7);
    scene.poly([vTip, vL, vR], { fill: col, stroke: bg, sw: 0.7, layer: "hud" });

    // Live time / meridian crown chip docked outside the vernier
    if (opts.label) {
      const pLbl = polar(cx, cy, rOut + 22, deg);
      const txt = String(opts.label);
      const pw = Math.max(52, Math.min(180, Math.round(estWidth(txt, 8.4, { ls: 0.45 }) * 1.1 + 16)));
      const ph = 15.5;
      const lx = clamp(pLbl[0] - pw * 0.5, 24, (opts.maxX || 896) - pw);
      const ly = clamp(pLbl[1] - ph * 0.5, 92, H - 36 - ph);
      scene.rect(lx, ly, pw, ph, {
        rx: ph * 0.48,
        fill: bg,
        fillOp: 0.97,
        stroke: col,
        sw: 1.1,
        layer: "hud",
      });
      const fl = fitText(txt, pw - 10, 8.4, 7.0, { ls: 0.4 });
      scene.text(fl.text, lx + pw * 0.5, ly + ph * 0.5 + 0.3, {
        size: fl.size,
        ls: 0.4,
        fill: T.ink ? T.pen : col,
        anchor: "middle",
        baseline: "middle",
        layer: "hud",
      });
    }
  }

  function unwrapDynamicView(dvArg) {
    if (!dvArg || typeof dvArg !== "object") return null;
    if ("dynamicView" in dvArg) {
      const inner = dvArg.dynamicView;
      return inner && typeof inner === "object" ? inner : null;
    }
    const keys = [
      "mode",
      "lens",
      "focusId",
      "hops",
      "filterIds",
      "step",
      "playhead",
      "dialPos",
      "dialWindowDeg",
      "isolateTracks",
      "showChords",
    ];
    for (const k of keys) {
      if (dvArg[k] !== undefined && dvArg[k] !== null) return dvArg;
    }
    return null;
  }

  function formatMinutesClock(mins) {
    const mTotal = ((Math.round(num(mins, 600)) % 1440) + 1440) % 1440;
    const h24 = Math.floor(mTotal / 60);
    const mm = String(mTotal % 60).padStart(2, "0");
    const ampm = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${mm} ${ampm}`;
  }

  function contrastText(bgHex, T) {
    const lum = luminance(bgHex);
    if (T.ink) return lum < 0.52 ? "#ffffff" : "#121212";
    return lum < 0.48 ? "#fbf6ea" : "#1b140d";
  }

  function resolveColor(col, T, role, fallback) {
    if (!col) return fallback;
    return T.adapt(col, role || "accent");
  }

  function trackColor(tr, idx, T) {
    if (T.ink) return INK_TRACK_GRAYS[idx % INK_TRACK_GRAYS.length];
    return T.stroke(tr.color || T.accent);
  }

  function panelHeaderColors(accentHex, T, subtle) {
    if (subtle) {
      if (T.ink) return { bg: "#ececec", title: "#121212", tag: "#383838", border: "#2a2a2a" };
      if (T.dark) return { bg: T.panelAlt, title: T.pen, tag: T.trim, border: T.border };
      return { bg: T.panelAlt, title: T.pen, tag: T.trim, border: T.border };
    }
    if (T.ink) return { bg: "#181818", title: "#ffffff", tag: "#d8d8d8", border: "#181818" };
    if (T.dark) {
      const base = accentHex ? colorMix(T.panelAlt, accentHex, 0.34) : T.panelAlt;
      return {
        bg: base,
        title: T.pen,
        tag: T.trim,
        border: accentHex ? T.stroke(accentHex) : T.border,
      };
    }
    let bg = accentHex ? T.adapt(accentHex, "accent") : T.pen;
    if (luminance(bg) > 0.34) bg = colorMix(bg, "#1a1410", 0.48);
    return {
      bg,
      title: "#faf4e6",
      tag: "#edd39b",
      border: bg,
    };
  }

  // Draw a full circle or open arc cleanly (avoids degenerate 360-deg SVG arc collapse)
  function drawArcOrCircle(scene, cx, cy, r, a0, a1, st) {
    const span = Math.abs(a1 - a0);
    if (span >= 359.5) {
      scene.circle(cx, cy, r, { ...st, fill: "none" });
    } else if (span > 0.05) {
      scene.path(arcPath(cx, cy, r, a0, a1, false), { ...st, fill: "none" });
    }
  }

  // Draw a full annular ring or annular sector cleanly
  function drawAnnulusOrWedge(scene, cx, cy, rIn, rOut, a0, a1, st) {
    const span = Math.abs(a1 - a0);
    if (span >= 359.5) {
      const rMid = (rIn + rOut) * 0.5;
      const bw = Math.max(0.5, rOut - rIn);
      if (st.fill && st.fill !== "none") {
        scene.circle(cx, cy, rMid, {
          fill: "none",
          stroke: st.fill,
          sw: bw,
          opacity: st.fillOp ?? st.opacity,
          layer: st.layer,
        });
      }
      if (st.stroke && st.stroke !== "none") {
        scene.circle(cx, cy, rOut, {
          fill: "none",
          stroke: st.stroke,
          sw: st.sw ?? 0.6,
          opacity: st.strokeOp ?? st.opacity,
          layer: st.layer,
        });
        scene.circle(cx, cy, rIn, {
          fill: "none",
          stroke: st.stroke,
          sw: st.sw ?? 0.6,
          opacity: st.strokeOp ?? st.opacity,
          layer: st.layer,
        });
      }
    } else if (span > 0.05) {
      scene.path(wedgePath(cx, cy, rIn, rOut, a0, a1), st);
    }
  }

  // Curved text along a quadratic Bezier B(t), rendered identically in SVG and Canvas2D
  function drawQuadBezierText(scene, str, p0, pc, p1, normalOffset, st) {
    const s = String(str || "");
    if (!s) return;
    // Ensure left-to-right reading order
    let a = p0, c = pc, b = p1;
    let nSign = 1;
    if (b[0] < a[0]) {
      a = p1;
      b = p0;
      nSign = -1;
    }
    const N = 64;
    const pts = [];
    const cum = [0];
    let prev = a;
    pts.push(a);
    for (let i = 1; i <= N; i++) {
      const t = i / N;
      const u = 1 - t;
      const x = u * u * a[0] + 2 * u * t * c[0] + t * t * b[0];
      const y = u * u * a[1] + 2 * u * t * c[1] + t * t * b[1];
      const pt = [x, y];
      pts.push(pt);
      cum.push(cum[i - 1] + Math.hypot(x - prev[0], y - prev[1]));
      prev = pt;
    }
    const totalLen = cum[N];
    if (totalLen < 12) return;

    const sz = num(st.size, 9.5);
    const ls = num(st.ls, 0.35);
    const italic = !!st.italic;
    const widths = [];
    let textW = 0;
    for (let i = 0; i < s.length; i++) {
      const cw = estWidth(s[i], sz, { italic });
      widths.push(cw);
      textW += cw + (i < s.length - 1 ? ls : 0);
    }

    function sampleAtDist(dist) {
      const d = clamp(dist, 0, totalLen);
      let lo = 0, hi = N;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (cum[mid] < d) lo = mid + 1;
        else hi = mid;
      }
      const idx = Math.max(1, Math.min(N, lo));
      const segLen = Math.max(1e-6, cum[idx] - cum[idx - 1]);
      const frac = (d - cum[idx - 1]) / segLen;
      const t = (idx - 1 + frac) / N;
      const u = 1 - t;
      const x = u * u * a[0] + 2 * u * t * c[0] + t * t * b[0];
      const y = u * u * a[1] + 2 * u * t * c[1] + t * t * b[1];
      const dx = 2 * u * (c[0] - a[0]) + 2 * t * (b[0] - c[0]);
      const dy = 2 * u * (c[1] - a[1]) + 2 * t * (b[1] - c[1]);
      const mag = Math.hypot(dx, dy) || 1;
      return { x, y, tx: dx / mag, ty: dy / mag };
    }

    const startDist = (totalLen - textW) * 0.5;
    let cursor = startDist;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      const cw = widths[i];
      const midDist = cursor + cw * 0.5;
      cursor += cw + ls;
      if (ch === " " || midDist < 2 || midDist > totalLen - 2) continue;
      const sp = sampleAtDist(midDist);
      // Consistent upward-normal (ty, -tx) relative to left-to-right reading tangent:
      // positive normalOffset always sits ABOVE the curve, negative BELOW.
      const nx = sp.ty;
      const ny = -sp.tx;
      const gx = sp.x + nx * normalOffset;
      const gy = sp.y + ny * normalOffset;
      const angDeg = (Math.atan2(sp.ty, sp.tx) * 180) / Math.PI;
      scene.text(ch, gx, gy, {
        ...st,
        size: sz,
        ls: 0,
        anchor: "middle",
        baseline: "middle",
        rotate: r2(angDeg),
      });
    }
  }

  // Pure inline vector crest icons (zero Unicode glyph dependencies)
  function drawCrestIcon(scene, kind, x, y, accent, stroke, layer) {
    if (kind === "bell") {
      scene.path(
        `M${r2(x - 7.5)} ${r2(y + 5.5)} Q${r2(x - 6.5)} ${r2(y - 4.5)} ${r2(x)} ${r2(y - 6.5)} Q${r2(x + 6.5)} ${r2(y - 4.5)} ${r2(x + 7.5)} ${r2(y + 5.5)} Z`,
        { fill: accent, stroke, sw: 0.9, layer },
      );
      scene.circle(x, y + 7.5, 2.0, { fill: stroke, layer });
      scene.line(x, y - 10.5, x, y - 6.5, { stroke, sw: 1.2, layer });
    } else if (kind === "triquetra") {
      drawTriquetraMotif(scene, x, y, 8.5, accent, stroke, 0.92, layer);
    } else if (kind === "diamond") {
      scene.path(
        `M${r2(x)} ${r2(y - 6)} L${r2(x + 5.2)} ${r2(y)} L${r2(x)} ${r2(y + 6)} L${r2(x - 5.2)} ${r2(y)} Z`,
        { fill: accent, stroke, sw: 0.9, layer },
      );
    }
  }

  // Pure geometric interwoven Triquetra motif (3 vesica arcs at 120 deg + inscribed circle)
  function drawTriquetraMotif(scene, cx, cy, R, primaryStroke, secondaryStroke, op, layer) {
    const k = R * 0.96;
    const pts = [
      polar(cx, cy, k, -90),
      polar(cx, cy, k, 30),
      polar(cx, cy, k, 150),
    ];
    const arcR = R * 1.08;
    // Outer circle
    scene.circle(cx, cy, R * 0.62, {
      fill: "none",
      stroke: secondaryStroke,
      sw: Math.max(0.85, R * 0.03),
      opacity: op * 0.78,
      layer,
    });
    // Three interwoven pointed vesica petals
    for (let i = 0; i < 3; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % 3];
      const d = `M${a[0]} ${a[1]} A${r2(arcR)} ${r2(arcR)} 0 0 1 ${b[0]} ${b[1]} A${r2(arcR)} ${r2(arcR)} 0 0 1 ${a[0]} ${a[1]}`;
      scene.path(d, {
        fill: "none",
        stroke: primaryStroke,
        sw: Math.max(1.1, R * 0.042),
        opacity: op,
        layer,
      });
    }
    // Inner golden triangle hairline
    scene.poly(
      [
        polar(cx, cy, R * 0.34, -90),
        polar(cx, cy, R * 0.34, 30),
        polar(cx, cy, R * 0.34, 150),
      ],
      {
        fill: "none",
        stroke: secondaryStroke,
        sw: Math.max(0.6, R * 0.02),
        opacity: op * 0.55,
        layer,
      },
    );
  }

  function drawTrianglePointer(scene, x, y, dir, sz, fill, layer) {
    let pts;
    if (dir === "left") {
      pts = [
        [x - sz, y],
        [x + sz * 0.65, y - sz * 0.72],
        [x + sz * 0.65, y + sz * 0.72],
      ];
    } else if (dir === "right") {
      pts = [
        [x + sz, y],
        [x - sz * 0.65, y - sz * 0.72],
        [x - sz * 0.65, y + sz * 0.72],
      ];
    } else if (dir === "down") {
      pts = [
        [x, y + sz],
        [x - sz * 0.72, y - sz * 0.65],
        [x + sz * 0.72, y - sz * 0.65],
      ];
    } else {
      pts = [
        [x, y - sz],
        [x - sz * 0.72, y + sz * 0.65],
        [x + sz * 0.72, y + sz * 0.65],
      ];
    }
    scene.poly(pts, { fill, stroke: "none", layer: layer || "ornaments" });
  }

  function drawNumberMedallion(scene, x, y, numVal, rad, fill, textFill, ringFill, layer) {
    if (ringFill) {
      scene.circle(x, y, rad + 1.4, { fill: ringFill, layer: layer || "nodes" });
    }
    scene.circle(x, y, rad, {
      fill,
      stroke: ringFill || "none",
      sw: ringFill ? 0.9 : 0,
      layer: layer || "nodes",
    });
    scene.text(String(numVal), x, y + rad * 0.04, {
      size: Math.max(8.8, rad * 1.18),
      weight: 700,
      fill: textFill,
      anchor: "middle",
      baseline: "middle",
      layer: layer || "labels",
    });
  }

  function drawCessationMark(scene, cx, cy, R, deg, color, bg, layer) {
    const p = polar(cx, cy, R, deg);
    const barIn = polar(cx, cy, R - 9.5, deg);
    const barOut = polar(cx, cy, R + 9.5, deg);
    scene.line(barIn[0], barIn[1], barOut[0], barOut[1], { stroke: bg, sw: 5.0, cap: "round", layer });
    scene.line(barIn[0], barIn[1], barOut[0], barOut[1], { stroke: color, sw: 2.6, cap: "round", layer });
    scene.circle(p[0], p[1], 7.0, { fill: bg, stroke: color, sw: 1.9, layer });
    const d = 3.2;
    scene.path(
      `M${r2(p[0] - d)} ${r2(p[1] - d)} L${r2(p[0] + d)} ${r2(p[1] + d)} M${r2(p[0] + d)} ${r2(p[1] - d)} L${r2(p[0] - d)} ${r2(p[1] + d)}`,
      { fill: "none", stroke: color, sw: 1.7, cap: "round", layer },
    );
  }

  function drawLegendGlyph(scene, item, gx, gy, T, dialBg) {
    const col = resolveColor(item.color, T, "stroke", T.trim);
    const col2 = resolveColor(item.secondaryColor, T, "stroke", T.highlight);
    const kind = item.glyph || "chime";
    const layer = "legend";
    if (kind === "chime" || kind === "epoch") {
      scene.line(gx, gy, gx + 22, gy, { stroke: col, sw: 1.2, dash: [2.5, 2.5], layer });
      scene.circle(gx + 11, gy, 3.6, { fill: col, stroke: T.pen, sw: 0.75, layer });
    } else if (kind === "secondary-chime") {
      scene.circle(gx + 11, gy, 3.5, { fill: dialBg, stroke: col, sw: 1.35, layer });
    } else if (kind === "bridge") {
      scene.line(gx, gy, gx + 16, gy, { stroke: col, sw: 2.2, cap: "round", layer });
      scene.arrow(gx + 22, gy, 0, { len: 6.5, halfW: 3.1, fill: col, layer });
    } else if (kind === "chord") {
      const d = `M${r2(gx)} ${r2(gy + 2.5)} Q${r2(gx + 11)} ${r2(gy - 5)} ${r2(gx + 22)} ${r2(gy + 2.5)}`;
      scene.path(d, { fill: "none", stroke: col, sw: 2.4, layer });
      if (item.dashed || item.secondaryColor) {
        scene.path(d, { fill: "none", stroke: col2, sw: 1.0, dash: [2.5, 2.5], layer });
      }
    } else if (kind === "tunnel") {
      scene.path(`M${r2(gx)} ${r2(gy - 2.2)} Q${r2(gx + 11)} ${r2(gy - 6.2)} ${r2(gx + 22)} ${r2(gy - 2.2)}`, {
        fill: "none",
        stroke: col,
        sw: 1.75,
        layer,
      });
      scene.path(`M${r2(gx)} ${r2(gy + 3.8)} Q${r2(gx + 11)} ${r2(gy + 0.8)} ${r2(gx + 22)} ${r2(gy + 3.8)}`, {
        fill: "none",
        stroke: col2,
        sw: 1.5,
        dash: [2.4, 2.0],
        layer,
      });
    } else if (kind === "terminus") {
      scene.line(gx, gy, gx + 8.5, gy, { stroke: col, sw: 2.5, layer });
      scene.line(gx + 13.5, gy, gx + 22, gy, { stroke: col, sw: 1.1, dash: [2, 3], opacity: 0.4, layer });
      scene.circle(gx + 11, gy, 4.4, { fill: dialBg, stroke: col, sw: 1.4, layer });
      scene.path(
        `M${r2(gx + 8.9)} ${r2(gy - 2.1)} L${r2(gx + 13.1)} ${r2(gy + 2.1)} M${r2(gx + 13.1)} ${r2(gy - 2.1)} L${r2(gx + 8.9)} ${r2(gy + 2.1)}`,
        { fill: "none", stroke: col, sw: 1.3, layer },
      );
    } else if (kind === "split") {
      scene.line(gx, gy, gx + 10, gy, { stroke: col, sw: 1.9, layer });
      scene.line(gx + 10, gy, gx + 20, gy - 4.5, { stroke: col, sw: 1.6, layer });
      scene.line(gx + 10, gy, gx + 20, gy + 4.5, { stroke: col2, sw: 1.6, dash: [2.2, 1.8], layer });
      scene.circle(gx + 10, gy, 2.4, { fill: dialBg, stroke: col, sw: 1.2, layer });
    } else if (kind === "paradox") {
      const mx = gx + 11;
      scene.path(`M${r2(mx)} ${r2(gy - 5)} L${r2(mx + 5)} ${r2(gy)} L${r2(mx)} ${r2(gy + 5)} L${r2(mx - 5)} ${r2(gy)} Z`, {
        fill: dialBg,
        stroke: col,
        sw: 1.5,
        layer,
      });
      scene.circle(mx, gy, 1.8, { fill: col, layer });
    } else if (kind === "triquetra") {
      drawTriquetraMotif(scene, gx + 11, gy, 6.2, col, col2, 0.95, layer);
    } else {
      scene.line(gx, gy, gx + 22, gy, { stroke: col, sw: 3.2, cap: "round", layer });
      scene.circle(gx + 11, gy, 3.0, { fill: col, stroke: dialBg, sw: 0.9, layer });
    }
  }

  // Render a chain string like "A -> B -> C" or "A <-> B" cleanly with pure vector arrows
  function drawChainText(scene, rawStr, x, y, maxW, size, fill, layer, opts = {}) {
    const str = String(rawStr || "");
    if (!str) return;
    const italic = !!opts.italic;
    const parts = str.split(/\s*(->|<->)\s*/);
    if (parts.length === 1) {
      const f = fitText(str, maxW * 0.94, size, 7.8, { italic });
      scene.text(f.text, x, y, { size: f.size, italic, fill, anchor: "start", layer });
      return;
    }
    const arrowW = 18;
    const widthScale = 1.14;
    let sz = size;
    const measure = (testSz) => {
      let tot = 0;
      for (let i = 0; i < parts.length; i++) {
        if (parts[i] === "->" || parts[i] === "<->") tot += arrowW;
        else tot += estWidth(parts[i], testSz, { italic }) * widthScale;
      }
      return tot;
    };
    while (sz > 7.8 && measure(sz) > maxW) sz = Math.max(7.8, sz - 0.3);
    let cx = x;
    const midY = y - sz * 0.30;
    for (let i = 0; i < parts.length; i++) {
      const tok = parts[i];
      if (tok === "->") {
        scene.line(cx + 4.0, midY, cx + arrowW - 6.8, midY, { stroke: fill, sw: 1.05, layer });
        scene.arrow(cx + arrowW - 3.2, midY, 0, { len: 4.4, halfW: 2.2, fill, layer });
        cx += arrowW;
      } else if (tok === "<->") {
        scene.line(cx + 5.8, midY, cx + arrowW - 5.8, midY, { stroke: fill, sw: 1.05, layer });
        scene.arrow(cx + arrowW - 2.6, midY, 0, { len: 3.9, halfW: 2.0, fill, layer });
        scene.arrow(cx + 2.6, midY, Math.PI, { len: 3.9, halfW: 2.0, fill, layer });
        cx += arrowW;
      } else if (tok) {
        const remain = Math.max(16, x + maxW - cx);
        const rawW = estWidth(tok, sz, { italic }) * widthScale;
        const clipped = rawW > remain ? truncate(tok, remain / widthScale, sz, { italic }) : tok;
        scene.text(clipped, cx, y, { size: r1(sz), italic, fill, anchor: "start", layer });
        cx += estWidth(clipped, sz, { italic }) * widthScale;
      }
    }
  }

  function buildMandala(scene, spec, c, geo, data, dvArg) {
    const T = theme(c);
    const frame = drawPlateChrome(scene, c, {
      kicker: geo.kicker || spec.kicker || "MYTHOGRAPH · HOROLOGICAL & CYCLICAL MANDALA",
      title: spec.title || data.title || data.name || "Mandala",
      subtitle: geo.subtitle || spec.subtitle || "",
      edition: geo.edition || spec.edition || "",
      footerLeft: spec.footerLeft || geo.note || "",
      footerRight: spec.footerRight || "",
      compactHeader: true,
    });

    const layout = spec.layout || {};
    const sx = num(layout.sidebarX, 914);
    const sw = clamp(num(layout.sidebarW, frame.rightX - sx), 360, 500);
    const divX = sx - 10;

    // Subtle folio vertical divider separating mandala & right analytical panel
    scene.line(divX, frame.topY + 4, divX, frame.bottomY - 4, {
      stroke: T.border,
      sw: 0.8,
      dash: [3, 4],
      opacity: 0.72,
      layer: "ornaments",
    });

    const cx = num(layout.cx, Math.round((frame.leftX + divX) * 0.5));
    const cy = num(layout.cy, Math.round((frame.topY + frame.bottomY) * 0.5 + 3));
    const rBezelOut = clamp(num(layout.outerRadius, 268), 210, 305);
    const rBezelIn = rBezelOut - 4.0;
    const rNumeral = rBezelOut - 18.0;
    const rTickOut = rBezelOut - 34.0;
    const rTickIn = rBezelOut - 43.0;
    const rPhaseOut = rTickIn;
    const rPhaseIn = rPhaseOut - 16.0;
    const rCore = clamp(num(layout.coreRadius, 86), 54, 118);

    const dial = spec.dial || {};
    const isClosed = !!dial.closed;
    const hasTimeDomain = Number.isFinite(dial.t0) && Number.isFinite(dial.t1) && dial.t1 !== dial.t0;
    const startDeg = num(dial.startDeg, isClosed ? -90 : -63);
    const endDeg = num(
      dial.endDeg,
      isClosed
        ? startDeg + 360
        : hasTimeDomain && Number.isFinite(dial.degPerUnit)
          ? startDeg + (dial.t1 - dial.t0) * dial.degPerUnit
          : 243,
    );
    const activeStart = isClosed ? 0 : startDeg;
    const activeEnd = isClosed ? 360 : endDeg;

    function toDeg(objOrVal) {
      if (objOrVal && typeof objOrVal === "object") {
        if (Number.isFinite(objOrVal.deg)) return objOrVal.deg;
        if (Number.isFinite(objOrVal.t) && hasTimeDomain) {
          const span = isClosed ? 360 : endDeg - startDeg;
          return startDeg + ((objOrVal.t - dial.t0) / (dial.t1 - dial.t0)) * span;
        }
        return startDeg;
      }
      if (Number.isFinite(objOrVal)) {
        if (hasTimeDomain && objOrVal >= Math.min(dial.t0, dial.t1) - 10 && objOrVal <= Math.max(dial.t0, dial.t1) + 10) {
          const span = isClosed ? 360 : endDeg - startDeg;
          return startDeg + ((objOrVal - dial.t0) / (dial.t1 - dial.t0)) * span;
        }
        return objOrVal;
      }
      return startDeg;
    }

    function tValToDeg(val, degOverride) {
      if (Number.isFinite(degOverride)) return degOverride;
      if (Number.isFinite(val) && hasTimeDomain) {
        const span = isClosed ? 360 : endDeg - startDeg;
        return startDeg + ((val - dial.t0) / (dial.t1 - dial.t0)) * span;
      }
      return num(val, startDeg);
    }

    const dialBg = T.ink ? "#ffffff" : T.dark ? colorMix(T.panel, "#091119", 0.35) : "#fcf9f0";
    const bezelBg = T.ink ? "#f5f5f5" : T.dark ? T.panelAlt : "#f9f4e7";
    const laneEven = T.ink ? "#ffffff" : T.dark ? colorMix(T.panel, "#162636", 0.55) : "#f8f3e6";
    const laneOdd = T.ink ? "#f4f4f4" : T.dark ? colorMix(T.panelAlt, "#12202e", 0.55) : "#efe7d3";

    // Compute concentric track radii dynamically from tracks.length
    const tracks = Array.isArray(spec.tracks) ? spec.tracks : [];
    const trackCount = Math.max(1, tracks.length);
    const trackZoneIn = rCore + 4;
    const trackZoneOut = rPhaseIn - 2;
    const bandWidth = (trackZoneOut - trackZoneIn) / trackCount;
    const bandHalf = bandWidth * 0.5;
    const trackMap = Object.create(null);
    const trackRadii = Object.create(null);
    const trackIdxMap = Object.create(null);
    tracks.forEach((tr, idx) => {
      const rCenter = trackZoneOut - bandHalf - idx * bandWidth;
      trackMap[tr.id] = tr;
      trackRadii[tr.id] = rCenter;
      trackIdxMap[tr.id] = idx;
    });

    // =========================================================================
    // 0. DYNAMIC STATE RESOLUTION (Dial Hand, Track Isolation, Untie Mode)
    // =========================================================================
    const ticks = Array.isArray(dial.ticks) ? dial.ticks : [];
    const majorTicks = ticks.filter((tk) => tk.major);
    const phases = Array.isArray(dial.phases) ? dial.phases : [];
    const centerSpec = spec.center || {};
    const motif = centerSpec.motif || "compass";

    // Build canonical dial stops for 60fps Tier-2 rotation calibration
    const dialStops = hasTimeDomain
      ? Array.from({ length: Math.max(2, Math.round((dial.t1 - dial.t0) / 60) + 1) }, (_, i) => {
          const tv = dial.t0 + i * 60;
          const deg = tValToDeg(tv);
          const matchTick = ticks.find((tk) => Number.isFinite(tk.t) && Math.abs(tk.t - tv) <= 2);
          return {
            value: tv,
            step: i,
            deg: r2(deg),
            label: formatMinutesClock(tv),
            detail: matchTick?.hitTitle || matchTick?.label || "",
          };
        })
      : majorTicks.map((tk, i) => ({
          value: Number.isFinite(Number(tk.label)) ? Number(tk.label) : i,
          step: i,
          deg: r2(toDeg(tk)),
          label: String(tk.label || i),
          detail: tk.hitTitle || "",
        }));

    const dv = unwrapDynamicView(dvArg) || {};
    let mode = String(dv.mode || "").trim().toLowerCase();
    if (mode === "all") mode = "";
    const isUntie = mode === "untie" || mode === "origin" || mode === "untie-knot";
    const isDoublesMode = mode === "doubles" || mode === "double-mirror";
    const isChordsMode = mode === "chords" || mode === "tunnels";
    const showChords = dv.showChords === false || mode === "no-chords" ? false : true;

    const trackSet = new Set();
    let phaseLensObj = null;
    const rawTrackList = Array.isArray(dv.filterIds) ? dv.filterIds : Array.isArray(dv.isolateTracks) ? dv.isolateTracks : [];
    for (const tid of rawTrackList) {
      if (typeof tid === "string" && trackMap[tid]) trackSet.add(tid);
    }
    const rawLens = typeof dv.lens === "string" ? dv.lens.trim() : "";
    if (rawLens && rawLens.toLowerCase() !== "all") {
      const lowL = rawLens.toLowerCase();
      if (trackMap[rawLens]) trackSet.add(rawLens);
      else if (trackMap[lowL]) trackSet.add(lowL);
      else if (lowL === "doubles" && trackMap.clarissa && trackMap.septimus) {
        trackSet.add("clarissa");
        trackSet.add("septimus");
      } else if (lowL === "worlds" && trackMap.adam && trackMap.eva) {
        trackSet.add("adam");
        trackSet.add("eva");
      } else if (lowL === "untie" || lowL === "origin") {
        mode = "untie";
      } else {
        const phMatch = phases.find(
          (ph, i) => String(ph.id || `p${i}`).toLowerCase() === lowL || String(ph.label || "").toLowerCase() === lowL,
        );
        if (phMatch) phaseLensObj = phMatch;
      }
    }
    if (isDoublesMode && trackMap.clarissa && trackMap.septimus && trackSet.size === 0) {
      trackSet.add("clarissa");
      trackSet.add("septimus");
    }
    if (trackSet.size === tracks.length) trackSet.clear();

    // Resolve live dial hand position (handDeg + handT)
    let handDeg = null;
    let handT = null;
    const phObj = dv.playhead && typeof dv.playhead === "object" ? dv.playhead : null;
    const rawDialPos = dv.dialPos;
    const rawStep = dv.step;
    const focusId = typeof dv.focusId === "string" ? dv.focusId.trim() : "";

    if (phObj) {
      if (Number.isFinite(phObj.deg)) {
        handDeg = isClosed ? phObj.deg : clamp(phObj.deg, startDeg, endDeg);
        if (hasTimeDomain) {
          handT = dial.t0 + ((handDeg - startDeg) / (endDeg - startDeg)) * (dial.t1 - dial.t0);
        }
      } else if (Number.isFinite(phObj.angle)) {
        const degVal = Math.abs(phObj.angle) <= Math.PI * 2 + 0.05 ? (phObj.angle * 180) / Math.PI : phObj.angle;
        handDeg = isClosed ? degVal : clamp(degVal, startDeg, endDeg);
        if (hasTimeDomain) {
          handT = dial.t0 + ((handDeg - startDeg) / (endDeg - startDeg)) * (dial.t1 - dial.t0);
        }
      } else if (Number.isFinite(phObj.value)) {
        if (hasTimeDomain && phObj.value >= dial.t0 - 10 && phObj.value <= dial.t1 + 10) {
          handT = clamp(phObj.value, dial.t0, dial.t1);
          handDeg = tValToDeg(handT);
        } else if (isClosed && (phObj.value < 0 || phObj.value > 1)) {
          handDeg = phObj.value;
        } else {
          const norm = clamp(phObj.value, 0, 1);
          if (hasTimeDomain) {
            handT = dial.t0 + norm * (dial.t1 - dial.t0);
            handDeg = tValToDeg(handT);
          } else {
            handDeg = startDeg + norm * (isClosed ? 360 : endDeg - startDeg);
          }
        }
      } else if (Number.isFinite(phObj.norm)) {
        const norm = clamp(phObj.norm, 0, 1);
        if (hasTimeDomain) {
          handT = dial.t0 + norm * (dial.t1 - dial.t0);
          handDeg = tValToDeg(handT);
        } else {
          handDeg = startDeg + norm * (isClosed ? 360 : endDeg - startDeg);
        }
      }
    } else if (rawDialPos !== undefined && rawDialPos !== null && rawDialPos !== "" && Number.isFinite(Number(rawDialPos))) {
      const vp = Number(rawDialPos);
      if (hasTimeDomain && !isClosed) {
        handT = clamp(vp, dial.t0, dial.t1);
        handDeg = tValToDeg(handT);
      } else {
        handDeg = vp;
      }
    } else if (rawStep !== undefined && rawStep !== null && rawStep !== "" && Number.isFinite(Number(rawStep))) {
      const sv = Number(rawStep);
      const dynScr = geo?.dynamic?.scrubber || null;
      const dynStops = Array.isArray(dynScr?.stops) ? dynScr.stops : null;
      if (hasTimeDomain && !isClosed) {
        if (sv >= dial.t0 - 1 && sv <= dial.t1 + 1) {
          handT = clamp(sv, dial.t0, dial.t1);
        } else if (!Number.isInteger(sv) && sv > 0 && sv < 1) {
          handT = dial.t0 + sv * (dial.t1 - dial.t0);
        } else if (dynStops && dynStops[Math.round(sv)] && Number.isFinite(dynStops[Math.round(sv)].t)) {
          handT = clamp(dynStops[Math.round(sv)].t, dial.t0, dial.t1);
        } else if (sv >= 0 && sv <= dialStops.length - 1) {
          handT = clamp(dial.t0 + sv * 60, dial.t0, dial.t1);
        } else {
          handT = clamp(dial.t0 + sv * 15, dial.t0, dial.t1);
        }
        handDeg = tValToDeg(handT);
      } else {
        // Closed 360-deg dial (e.g. Dark 1888..2053 meridians):
        // Supports degree scrubber (-90..270), year (1888..2053), normalized (0..1), or meridian index (0..5 when stage-indexed)
        const isStageIndexed = dynScr && Number.isFinite(dynScr.max) && dynScr.max <= majorTicks.length;
        if (!Number.isInteger(sv) && sv > 0 && sv < 1) {
          handDeg = startDeg + sv * 360;
        } else if (sv >= 1850 && sv <= 2100 && majorTicks.length >= 2) {
          const y0 = Number(majorTicks[0].label) || 1888;
          const stepYrs = Math.max(1, (Number(majorTicks[1].label) || 1921) - y0);
          const totalYrs = stepYrs * majorTicks.length;
          handDeg = startDeg + ((sv - y0) / totalYrs) * 360;
        } else if (isStageIndexed && Number.isInteger(sv) && sv >= 0 && sv < majorTicks.length) {
          handDeg = toDeg(majorTicks[sv]);
        } else if (Number.isInteger(sv) && sv >= 1 && sv <= majorTicks.length - 1 && sv % 5 !== 0) {
          // Unambiguous meridian stop index (1, 2, 3, 4) — does not collide with 5-deg slider steps (0, 5, 10...)
          handDeg = toDeg(majorTicks[sv]);
        } else {
          handDeg = sv;
        }
      }
    } else if (focusId && focusId !== "all") {
      // Optional click-to-focus on a node, bridge, tick, or track
      if (trackMap[focusId]) {
        trackSet.add(focusId);
      } else {
        const cleanId = focusId.replace(/^(node_|bridge_|tick_|callout_|phase_)/, "");
        const ndMatch = (spec.nodes || []).find((n) => n.id === focusId || n.id === cleanId);
        const brMatch = (spec.bridges || []).find((b) => b.id === focusId || b.id === cleanId);
        const tkMatch = ticks.find((t) => t.id === focusId || t.id === cleanId);
        const target = ndMatch || brMatch || tkMatch;
        if (target) {
          handDeg = toDeg(target);
          if (hasTimeDomain && Number.isFinite(target.t)) handT = target.t;
        }
      }
    } else if (phaseLensObj) {
      // Snap angular spotlight beam to the center of the selected phase sector
      const pa0 = tValToDeg(phaseLensObj.t0, phaseLensObj.startDeg);
      const pa1 = tValToDeg(phaseLensObj.t1, phaseLensObj.endDeg);
      handDeg = (pa0 + pa1) * 0.5;
      if (hasTimeDomain && Number.isFinite(phaseLensObj.t0) && Number.isFinite(phaseLensObj.t1)) {
        handT = (phaseLensObj.t0 + phaseLensObj.t1) * 0.5;
      }
    }

    const untieActive = isUntie || mode === "untie";
    const isDynamic = Boolean(handDeg !== null || trackSet.size > 0 || untieActive || isDoublesMode || isChordsMode || phaseLensObj || !showChords);
    const halfW = phaseLensObj
      ? Math.max(16, Math.abs(tValToDeg(phaseLensObj.t1, phaseLensObj.endDeg) - tValToDeg(phaseLensObj.t0, phaseLensObj.startDeg)) * 0.52)
      : num(dv.dialWindowDeg, isClosed ? 26 : 18);
    const hasTriquetraLocks = Boolean(handDeg !== null && isClosed && motif === "triquetra");
    const companionDegs = hasTriquetraLocks ? [handDeg + 120, handDeg + 240] : [];

    function angDist(a, b) {
      if (isClosed) {
        const diff = ((((a - b) % 360) + 540) % 360) - 180;
        return Math.abs(diff);
      }
      return Math.abs(a - b);
    }

    function isNearHand(deg) {
      if (handDeg === null) return false;
      return angDist(deg, handDeg) <= halfW;
    }

    function isNearCompanion(deg) {
      if (!hasTriquetraLocks) return false;
      return companionDegs.some((cd) => angDist(deg, cd) <= 14);
    }

    function isDegInRange(deg, a0, a1) {
      if (!isClosed) return deg >= Math.min(a0, a1) - 0.5 && deg <= Math.max(a0, a1) + 0.5;
      const norm = (x) => ((x % 360) + 360) % 360;
      const d = norm(deg);
      const s0 = norm(a0);
      const s1 = norm(a1);
      if (s0 <= s1) return d >= s0 - 0.5 && d <= s1 + 0.5;
      return d >= s0 - 0.5 || d <= s1 + 0.5;
    }

    function trackAlpha(tid) {
      if (!isDynamic) return 1;
      if (untieActive) {
        if (tid === "families") return 0.42;
        return 0.16;
      }
      if (trackSet.size > 0) return trackSet.has(tid) ? 1 : 0.12;
      if (isChordsMode) return 0.34;
      return 1;
    }

    // Determine active hand label (clock time or 33-yr meridian year)
    let handLabel = "";
    let activePhaseObj = null;
    if (handDeg !== null) {
      activePhaseObj = phases.find((ph) => isDegInRange(handDeg, tValToDeg(ph.t0, ph.startDeg), tValToDeg(ph.t1, ph.endDeg))) || null;
      if (hasTimeDomain && handT !== null) {
        // A hand position may space events in reading order within an
        // inferred interval. Keep the witness's own time label on selection.
        const authored = spec.callouts?.find(co => co.t === handT)?.time
          || spec.nodes?.find(nd => nd.t === handT && nd.timeLabel)?.timeLabel;
        const matchTk = ticks.find((tk) => Number.isFinite(tk.t) && Math.abs(tk.t - handT) <= 8 && tk.hitTitle);
        handLabel = authored || [formatMinutesClock(handT), !matchTk && activePhaseObj?.label].filter(Boolean).join(" · ");
      } else if (majorTicks.length) {
        let bestTk = majorTicks[0];
        let bestD = Infinity;
        for (const tk of ticks) {
          const d = angDist(toDeg(tk), handDeg);
          if (d < bestD) {
            bestD = d;
            bestTk = tk;
          }
        }
        if (bestD <= 14 && bestTk?.label) {
          handLabel = `${bestTk.label}${bestTk.hitTitle ? " · " + bestTk.hitTitle.replace(/^\d+\s*·\s*/, "") : ""}`;
        } else {
          const y0 = Number(majorTicks[0].label) || 1888;
          const stepY = majorTicks[1] ? (Number(majorTicks[1].label) || 1921) - y0 : 33;
          const normDeg = (((handDeg - startDeg) % 360) + 360) % 360;
          const estYear = Math.round(y0 + (normDeg / 360) * (stepY * majorTicks.length));
          handLabel = `${estYear}${activePhaseObj?.label ? " · " + activePhaseObj.label : ""}`;
        }
      }
    }

    // =========================================================================
    // 1. DIAL BACKPLATE & CONCENTRIC TRACK LANES
    // =========================================================================
    scene.circle(cx, cy, rBezelOut + 2, {
      fill: dialBg,
      opacity: T.ink ? 1 : 0.85,
      layer: "bg",
    });

    tracks.forEach((tr, idx) => {
      const R = trackRadii[tr.id];
      const baseFill = idx % 2 === 0 ? laneEven : laneOdd;
      const laneTint = !T.ink && tr.tintLane ? colorMix(baseFill, T.fill(tr.color), 0.32) : baseFill;
      const la = isDynamic && (trackSet.size > 0 || untieActive) ? Math.max(0.24, trackAlpha(tr.id)) : 1;
      withAlpha(scene, la, () => {
        drawAnnulusOrWedge(scene, cx, cy, R - bandHalf, R + bandHalf, activeStart, activeEnd, {
          fill: laneTint,
          stroke: "none",
          layer: "bands",
        });
        drawArcOrCircle(scene, cx, cy, R + bandHalf, activeStart, activeEnd, {
          stroke: T.border,
          sw: 0.55,
          opacity: T.dark ? 0.45 : 0.72,
          layer: "grid",
        });
      });
    });

    // Innermost track boundary
    drawArcOrCircle(scene, cx, cy, rCore, activeStart, activeEnd, {
      stroke: T.pen,
      sw: 0.9,
      opacity: T.dark ? 0.55 : 0.68,
      layer: "grid",
    });

    // Open-keyhole radial seam walls
    if (!isClosed) {
      for (const edgeDeg of [startDeg, endDeg]) {
        const pIn = polar(cx, cy, rCore, edgeDeg);
        const pOut = polar(cx, cy, rBezelOut, edgeDeg);
        scene.line(pIn[0], pIn[1], pOut[0], pOut[1], {
          stroke: T.pen,
          sw: 0.95,
          opacity: 0.58,
          layer: "grid",
        });
      }
    }

    // =========================================================================
    // 2. AMBIENT OUTER PHASE / EPOCH SECTOR BAND
    // =========================================================================
    phases.forEach((ph, idx) => {
      const a0 = tValToDeg(ph.t0, ph.startDeg);
      const a1 = tValToDeg(ph.t1, ph.endDeg);
      const midA = (a0 + a1) * 0.5;
      const isActivePhase = isDynamic && handDeg !== null && isDegInRange(handDeg, a0, a1);
      const phAlpha = isDynamic && untieActive ? 0.22 : isDynamic && handDeg !== null ? (isActivePhase ? 1 : 0.36) : 1;
      const phFill = T.ink
        ? idx % 2 === 0
          ? "#f0f0f0"
          : "#e3e3e3"
        : T.dark
          ? colorMix(T.panelAlt, ph.color || T.trim, 0.34)
          : ph.color
            ? colorMix(T.panel, ph.color, 0.48)
            : T.panelAlt;
      let phText = T.ink
        ? "#141414"
        : T.text(ph.textColor || ph.color || T.pen);
      if (!T.ink) {
        if (T.dark && luminance(phText) < 0.66) phText = colorMix(phText, T.pen, 0.58);
        if (!T.dark && luminance(phText) > 0.36) phText = colorMix(phText, T.pen, 0.62);
      }

      withAlpha(scene, phAlpha, () => {
        drawAnnulusOrWedge(scene, cx, cy, rPhaseIn, rPhaseOut, a0, a1, {
          fill: phFill,
          fillOp: 0.94,
          stroke: isActivePhase ? (T.ink ? T.pen : T.highlight) : T.border,
          sw: isActivePhase ? 1.45 : 0.55,
          layer: "bands",
        });

        if (ph.label) {
          const spanRad = Math.abs(deg2rad(a1 - a0));
          const arcLen = spanRad * ((rPhaseIn + rPhaseOut) * 0.5);
          const fitted = fitText(ph.label, Math.max(24, arcLen - 12), 8.6, 7.6, { ls: 1.25 });
          scene.arcText(fitted.text, cx, cy, (rPhaseIn + rPhaseOut) * 0.5, midA, {
            size: fitted.size,
            ls: 1.2,
            fill: phText,
            opacity: 0.96,
            layer: "labels",
          });
        }
      });

      if (ph.note || ph.label) {
        const hp = polar(cx, cy, (rPhaseIn + rPhaseOut) * 0.5, midA);
        const clickStep = hasTimeDomain && Number.isFinite(ph.t0) && Number.isFinite(ph.t1) ? Math.round((ph.t0 + ph.t1) * 0.5) : r1(midA);
        scene.hit({
          id: "phase_" + (ph.id || idx),
          shape: "circle",
          cx: hp[0],
          cy: hp[1],
          r: 12,
          title: ph.title || ph.label || "Cycle Phase",
          subtitle: ph.subtitle || "Outer Dial Sector",
          badges: ph.badges || ["Dial Phase"],
          note: ph.note || "",
          color: phText,
          meta: { clickPatch: { step: clickStep } },
        });
      }
    });

    // =========================================================================
    // 3. ENGRAVED OUTER DIAL BEZEL, TICKS, MERIDIANS & CHIMES
    // =========================================================================
    drawAnnulusOrWedge(scene, cx, cy, rTickIn, rBezelOut, activeStart, activeEnd, {
      fill: bezelBg,
      stroke: "none",
      layer: "bands",
    });
    drawArcOrCircle(scene, cx, cy, rTickIn, activeStart, activeEnd, {
      stroke: T.pen,
      sw: 1.1,
      layer: "ornaments",
    });
    drawArcOrCircle(scene, cx, cy, rBezelIn, activeStart, activeEnd, {
      stroke: T.highlight,
      sw: 1.05,
      layer: "ornaments",
    });
    drawArcOrCircle(scene, cx, cy, rBezelOut, activeStart, activeEnd, {
      stroke: T.pen,
      sw: 1.75,
      layer: "ornaments",
    });

    // Subtle brass seam arch closing an open top keyhole
    if (!isClosed) {
      scene.path(arcPath(cx, cy, rBezelOut, endDeg, startDeg + 360, false), {
        fill: "none",
        stroke: T.highlight,
        sw: 0.9,
        dash: [3, 3],
        opacity: 0.68,
        layer: "ornaments",
      });
    }

    // Fine bezel graduation ticks
    if (dial.minorTicks) {
      const mt = dial.minorTicks;
      if (hasTimeDomain && Number.isFinite(mt.stepT) && mt.stepT > 0) {
        const majorT = num(mt.majorT, 60);
        const halfT = num(mt.halfT, 30);
        for (let t = dial.t0; t <= dial.t1 + 0.001; t += mt.stepT) {
          const a = tValToDeg(t);
          const isMaj = majorT > 0 && Math.abs(t % majorT) < 0.01;
          const isHalf = !isMaj && halfT > 0 && Math.abs(t % halfT) < 0.01;
          const r1t = isMaj ? rTickOut : isHalf ? rTickIn + 7.5 : rTickIn + 4.5;
          const p0 = polar(cx, cy, rTickIn, a);
          const p1 = polar(cx, cy, r1t, a);
          scene.line(p0[0], p0[1], p1[0], p1[1], {
            stroke: isMaj ? T.pen : T.muted,
            sw: isMaj ? 1.45 : isHalf ? 0.9 : 0.55,
            opacity: isMaj ? 0.95 : 0.65,
            layer: "grid",
          });
        }
      } else if (Number.isFinite(mt.stepDeg) && mt.stepDeg > 0) {
        const step = mt.stepDeg;
        const majStep = num(mt.majorDeg, 60);
        const halfStep = num(mt.halfDeg, 30);
        const maxSpan = isClosed ? 360 - step * 0.5 : Math.abs(endDeg - startDeg);
        for (let off = 0; off <= maxSpan + 0.001; off += step) {
          const a = startDeg + off;
          const isMaj = majStep > 0 && Math.abs(off % majStep) < 0.1;
          const isHalf = !isMaj && halfStep > 0 && Math.abs(off % halfStep) < 0.1;
          const r1t = isMaj ? rTickOut : isHalf ? rTickIn + 7.5 : rTickIn + 4.2;
          const p0 = polar(cx, cy, rTickIn, a);
          const p1 = polar(cx, cy, r1t, a);
          scene.line(p0[0], p0[1], p1[0], p1[1], {
            stroke: isMaj ? T.pen : T.muted,
            sw: isMaj ? 1.5 : isHalf ? 0.95 : 0.55,
            opacity: isMaj ? 0.95 : 0.6,
            layer: "grid",
          });
        }
      }
    }

    // Major dial markers, acoustic chimes, epoch pips & inward meridians
    ticks.forEach((tk, idx) => {
      const a = toDeg(tk);
      const col = resolveColor(tk.color, T, "stroke", T.highlight);
      const near = isNearHand(a);
      const comp = isNearCompanion(a);
      const tkAlpha = isDynamic && untieActive ? 0.25 : isDynamic && handDeg !== null ? (near ? 1 : comp ? 0.82 : 0.45) : 1;

      withAlpha(scene, tkAlpha, () => {
        if (tk.meridian) {
          const mIn = polar(cx, cy, rCore, a);
          const mOut = polar(cx, cy, rTickIn, a);
          scene.line(mIn[0], mIn[1], mOut[0], mOut[1], {
            stroke: col,
            sw: near ? 1.55 : tk.major ? 1.05 : 0.7,
            dash: tk.major ? [2.6, 3.0] : [1.6, 3.4],
            opacity: near ? 0.85 : tk.major ? (T.dark ? 0.48 : 0.45) : 0.28,
            layer: "grid",
          });
        }

        if (tk.chime === "primary") {
          const dp = polar(cx, cy, rTickOut + 2.2, a);
          scene.circle(dp[0], dp[1], tk.major ? 3.7 : 2.5, {
            fill: tk.major ? col : dialBg,
            stroke: T.pen,
            sw: 0.85,
            layer: "ornaments",
          });
          if (tk.ripple || tk.major) {
            scene.path(arcPath(cx, cy, rBezelOut + 3.8, a - 2.4, a + 2.4, false), {
              fill: "none",
              stroke: col,
              sw: 1.15,
              opacity: 0.8,
              layer: "ornaments",
            });
            scene.path(arcPath(cx, cy, rBezelOut + 7.2, a - 1.5, a + 1.5, false), {
              fill: "none",
              stroke: col,
              sw: 0.72,
              opacity: 0.48,
              layer: "ornaments",
            });
          }
        } else if (tk.chime === "secondary") {
          const sp = polar(cx, cy, rTickOut + 2.2, a);
          scene.circle(sp[0], sp[1], 3.0, {
            fill: dialBg,
            stroke: col,
            sw: 1.15,
            layer: "ornaments",
          });
        } else if (tk.chime === "quarter") {
          const qp = polar(cx, cy, rTickOut + 1.8, a);
          scene.circle(qp[0], qp[1], 2.1, {
            fill: col,
            opacity: 0.78,
            layer: "ornaments",
          });
        }

        if (tk.label) {
          const p = polar(cx, cy, rNumeral, a);
          const isWide = String(tk.label).length >= 4;
          const fs = tk.major ? (isWide ? 9.4 : 10.2) : 9.1;
          scene.text(tk.label, p[0], p[1] + 0.4, {
            size: fs,
            fill: near ? (T.ink ? T.pen : col) : tk.major ? T.pen : T.muted,
            anchor: "middle",
            baseline: "middle",
            halo: bezelBg,
            haloW: 2.8,
            opacity: tk.major ? 1 : 0.88,
            layer: "labels",
          });
        }
      });

      if (tk.major || tk.note) {
        const hp = polar(cx, cy, rNumeral, a);
        const clickVal = hasTimeDomain && Number.isFinite(tk.t) ? tk.t : r1(a);
        scene.hit({
          id: "tick_" + (tk.id || idx),
          shape: "circle",
          cx: hp[0],
          cy: hp[1],
          r: 13,
          title: tk.hitTitle || tk.label || "Dial Marker",
          subtitle: tk.sublabel || (tk.major ? "Major Dial Marker" : "Dial Chime"),
          badges: tk.badges || (tk.major ? ["Major Marker"] : ["Marker"]),
          note: tk.note || "",
          color: col,
          meta: { clickPatch: { step: clickVal } },
        });
      }
    });

    // =========================================================================
    // 4. INTERIOR CORE, RETICLE / TRIQUETRA, MEMORY WELLS & CONVERGENCE CHORDS
    // =========================================================================
    scene.circle(cx, cy, rCore, {
      fill: dialBg,
      stroke: untieActive ? resolveColor(centerSpec.color, T, "stroke", T.accent3) : T.pen,
      sw: untieActive ? 2.0 : 1.1,
      layer: "bands",
    });
    scene.circle(cx, cy, rCore - 3.5, {
      fill: "none",
      stroke: T.highlight,
      sw: 0.65,
      dash: [2.2, 2.5],
      opacity: 0.78,
      layer: "ornaments",
    });

    if (motif === "triquetra") {
      withAlpha(scene, untieActive ? 0.20 : 1, () => {
        drawTriquetraMotif(
          scene,
          cx,
          cy,
          rCore - 10,
          resolveColor(centerSpec.motifColor, T, "stroke", T.highlight),
          T.border,
          T.dark ? 0.46 : 0.36,
          "ornaments",
        );
      });
    } else if (motif === "compass") {
      for (let i = 0; i < 12; i++) {
        const p0 = polar(cx, cy, 10, i * 30);
        const p1 = polar(cx, cy, rCore - 5, i * 30);
        scene.line(p0[0], p0[1], p1[0], p1[1], {
          stroke: T.border,
          sw: 0.45,
          opacity: 0.34,
          layer: "grid",
        });
      }
      scene.circle(cx, cy, rCore * 0.42, {
        fill: "none",
        stroke: T.border,
        sw: 0.48,
        opacity: 0.36,
        layer: "grid",
      });
    }

    // Memory Wells & Smooth Continuous Cubic Bezier Tunnels
    const wells = Array.isArray(spec.memoryWells) ? spec.memoryWells : [];
    const activeWellIds = new Set();
    wells.forEach((well, wIdx) => {
      const wx = cx + num(well.dx, 0);
      const wy = cy + num(well.dy, 0);
      const wCol = resolveColor(well.color, T, "stroke", T.accent3);
      let anyTunnelActive = false;
      (well.tunnels || []).forEach((tun) => {
        const a = toDeg(tun);
        const trR = trackRadii[tun.track];
        if (!Number.isFinite(trR)) return;
        const trOk = trackSet.size === 0 || trackSet.has(tun.track);
        const handOk = handDeg === null || isNearHand(a);
        const tunActive = !isDynamic || (trOk && handOk && !untieActive);
        if (tunActive) anyTunnelActive = true;
        const tunAlpha = !isDynamic ? 1 : tunActive ? 1 : 0.16;

        withAlpha(scene, tunAlpha, () => {
          const startPt = polar(cx, cy, trR, a);
          const entryPt = polar(cx, cy, rCore, a);
          const ctrl1 = polar(cx, cy, trR * 0.56, a);
          const ctrl2x = (entryPt[0] + wx) * 0.5;
          const ctrl2y = (entryPt[1] + wy) * 0.5;
          const d = `M${startPt[0]} ${startPt[1]} C${ctrl1[0]} ${ctrl1[1]}, ${r2(ctrl2x)} ${r2(ctrl2y)}, ${r2(wx)} ${r2(wy)}`;
          scene.path(d, {
            fill: "none",
            stroke: wCol,
            sw: (tun.dashed || well.dashed ? 1.55 : 1.75) + (isDynamic && tunActive && handDeg !== null ? 0.65 : 0),
            dash: tun.dashed || well.dashed ? [3, 2.6] : undefined,
            opacity: T.dark ? 0.8 : 0.65,
            layer: "links",
          });
        });
      });
      if (anyTunnelActive) activeWellIds.add(well.id || wIdx);
    });

    // Interior Convergence, Mirror & Paradox Chords
    const chords = Array.isArray(spec.chords) ? spec.chords : [];
    const deferredChordLabels = [];
    const activeChords = [];
    chords.forEach((ch, idx) => {
      const col = resolveColor(ch.color, T, "stroke", T.accent4);
      const accCol = resolveColor(ch.accentColor, T, "stroke", T.highlight);
      const fromA = toDeg(ch.from || {});
      const toA = toDeg(ch.to || {});
      const fromR = ch.from?.track === "center" ? 0 : trackRadii[ch.from?.track];
      const toR = ch.to?.track === "center" ? 0 : trackRadii[ch.to?.track];
      if (!Number.isFinite(fromR) || !Number.isFinite(toR)) return;

      const isOriginChord = ch.to?.track === "center" || ch.from?.track === "center" || String(ch.id || "").includes("claudia");
      let chAlpha = 1;
      let chActive = true;
      if (isDynamic) {
        if (!showChords) {
          chActive = false;
          chAlpha = 0.06;
        } else if (untieActive) {
          chActive = isOriginChord;
          chAlpha = isOriginChord ? 1 : 0.14;
        } else {
          const trackOk =
            trackSet.size === 0 ||
            trackSet.has(ch.from?.track) ||
            trackSet.has(ch.to?.track) ||
            ch.from?.track === "center" ||
            ch.to?.track === "center";
          const handOk = handDeg === null || isNearHand(fromA) || isNearHand(toA) || isNearCompanion(fromA) || isNearCompanion(toA);
          chActive = trackOk && handOk;
          chAlpha = chActive ? 1 : 0.14;
        }
      }
      if (isDynamic && chActive) activeChords.push(ch);

      const pStart = ch.from?.track === "center" ? [cx, cy] : polar(cx, cy, fromR, fromA);
      const pEnd = ch.to?.track === "center" ? [cx, cy] : polar(cx, cy, toR, toA);

      if (ch.kind === "local-tie") {
        withAlpha(scene, chAlpha, () => {
          const midR = (fromR + toR) * 0.5;
          const midA = (fromA + toA) * 0.5 + num(ch.angleBow, 3.2);
          const pMid = polar(cx, cy, midR, midA);
          const d = `M${pStart[0]} ${pStart[1]} Q${pMid[0]} ${pMid[1]} ${pEnd[0]} ${pEnd[1]}`;
          scene.path(d, { fill: "none", stroke: col, sw: 2.2 + (isDynamic && chActive ? 0.6 : 0), opacity: 0.86, layer: "links" });
          if (ch.doubleLine) {
            scene.path(d, { fill: "none", stroke: accCol, sw: 1.0, dash: [2, 2], layer: "links" });
          }
        });
        return;
      }

      if (ch.kind === "core-sweep") {
        const cStart = ch.from?.track === "center" ? [cx, cy] : polar(cx, cy, rCore, fromA);
        const cEnd = ch.to?.track === "center" ? [cx, cy] : polar(cx, cy, rCore, toA);
        const ctrl = Array.isArray(ch.ctrlOffset)
          ? [cx + ch.ctrlOffset[0], cy + ch.ctrlOffset[1]]
          : [cx + (cStart[0] + cEnd[0] - 2 * cx) * 0.15, cy + (cStart[1] + cEnd[1] - 2 * cy) * 0.15];
        withAlpha(scene, chAlpha, () => {
          if (ch.from?.track !== "center") {
            scene.line(pStart[0], pStart[1], cStart[0], cStart[1], {
              stroke: col,
              sw: 2.0 + (isDynamic && chActive ? 0.5 : 0),
              dash: [4, 2.5],
              opacity: 0.74,
              layer: "links",
            });
          }
          if (ch.to?.track !== "center") {
            scene.line(pEnd[0], pEnd[1], cEnd[0], cEnd[1], {
              stroke: col,
              sw: 2.0 + (isDynamic && chActive ? 0.5 : 0),
              dash: [4, 2.5],
              opacity: 0.74,
              layer: "links",
            });
          }
          const d = `M${cStart[0]} ${cStart[1]} Q${r2(ctrl[0])} ${r2(ctrl[1])} ${cEnd[0]} ${cEnd[1]}`;
          scene.path(d, { fill: "none", stroke: dialBg, sw: 6.2, opacity: 0.88, layer: "links" });
          scene.path(d, { fill: "none", stroke: col, sw: 2.7 + (isDynamic && chActive ? 0.7 : 0), opacity: 0.94, layer: "links" });
          if (ch.doubleLine) {
            scene.path(d, { fill: "none", stroke: accCol, sw: 1.15, dash: [3, 3], opacity: 0.95, layer: "links" });
          }
          if (ch.motto) {
            drawQuadBezierText(scene, ch.motto, cStart, ctrl, cEnd, 6.2, {
              size: 9.4,
              italic: true,
              fill: col,
              halo: dialBg,
              haloW: 3.4,
              layer: "labels",
            });
          }
          if (ch.submotto) {
            drawQuadBezierText(scene, ch.submotto, cStart, ctrl, cEnd, -9.2, {
              size: 8.6,
              ls: 0.35,
              fill: resolveColor(ch.submottoColor, T, "text", T.trim),
              halo: dialBg,
              haloW: 3.0,
              layer: "labels",
            });
          }
        });
        const midPt = [
          0.25 * cStart[0] + 0.5 * ctrl[0] + 0.25 * cEnd[0],
          0.25 * cStart[1] + 0.5 * ctrl[1] + 0.25 * cEnd[1],
        ];
        scene.hit({
          id: "chord_" + (ch.id || idx),
          shape: "circle",
          cx: midPt[0],
          cy: midPt[1],
          r: 14,
          title: ch.title || ch.label || ch.motto || "Convergence Chord",
          subtitle: ch.subtitle || ch.submotto || "Interior Resonance",
          badges: ch.badges || ["Interior Chord"],
          note: ch.note || "",
          color: col,
        });
        return;
      }

      // General smooth interior chord curving across/around the core
      const useViaCore = !!ch.viaCore;
      const cStart = useViaCore && ch.from?.track !== "center" ? polar(cx, cy, rCore, fromA) : pStart;
      const cEnd = useViaCore && ch.to?.track !== "center" ? polar(cx, cy, rCore, toA) : pEnd;
      const pull = num(ch.curvePull, 0.36);
      let ctrl;
      if (Array.isArray(ch.ctrlOffset)) {
        ctrl = [cx + ch.ctrlOffset[0], cy + ch.ctrlOffset[1]];
      } else {
        const mx = (cStart[0] + cEnd[0]) * 0.5;
        const my = (cStart[1] + cEnd[1]) * 0.5;
        ctrl = [cx + (mx - cx) * (1 - pull), cy + (my - cy) * (1 - pull)];
      }
      withAlpha(scene, chAlpha, () => {
        if (useViaCore && ch.from?.track !== "center") {
          scene.line(pStart[0], pStart[1], cStart[0], cStart[1], {
            stroke: col,
            sw: 1.45,
            dash: [3.2, 2.4],
            opacity: 0.72,
            layer: "links",
          });
        }
        if (useViaCore && ch.to?.track !== "center") {
          scene.line(pEnd[0], pEnd[1], cEnd[0], cEnd[1], {
            stroke: col,
            sw: 1.45,
            dash: [3.2, 2.4],
            opacity: 0.72,
            layer: "links",
          });
        }
        const d = `M${cStart[0]} ${cStart[1]} Q${r2(ctrl[0])} ${r2(ctrl[1])} ${cEnd[0]} ${cEnd[1]}`;
        scene.path(d, { fill: "none", stroke: dialBg, sw: 4.2, opacity: 0.75, layer: "links" });
        scene.path(d, {
          fill: "none",
          stroke: col,
          sw: num(ch.width, 2.0) + (isDynamic && chActive ? 0.65 : 0),
          dash: ch.dash || (ch.dashed ? [4, 2.8] : undefined),
          opacity: num(ch.opacity, 0.92),
          cap: "round",
          layer: "links",
        });
        if (ch.doubleLine) {
          scene.path(d, { fill: "none", stroke: accCol, sw: 0.95, dash: [2.5, 2.8], opacity: 0.92, layer: "links" });
        }
        if (ch.arrow === "end" || ch.arrow === "both") {
          const angEnd = Math.atan2(cEnd[1] - ctrl[1], cEnd[0] - ctrl[0]);
          const endPull = ch.to?.track === "center" ? num(centerSpec.radius, 48) + 4 : 5.5;
          const tip = [cEnd[0] - Math.cos(angEnd) * endPull, cEnd[1] - Math.sin(angEnd) * endPull];
          scene.arrow(tip[0], tip[1], angEnd, { len: 6.8, halfW: 3.1, fill: col, layer: "links" });
        }
        if (ch.arrow === "start" || ch.arrow === "both") {
          const angSt = Math.atan2(cStart[1] - ctrl[1], cStart[0] - ctrl[0]);
          const tip = [cStart[0] - Math.cos(angSt) * 5.5, cStart[1] - Math.sin(angSt) * 5.5];
          scene.arrow(tip[0], tip[1], angSt, { len: 6.8, halfW: 3.1, fill: col, layer: "links" });
        }
      });

      let lx, ly;
      if (Array.isArray(ch.labelAt)) {
        lx = cx + num(ch.labelAt[0], 0);
        ly = cy + num(ch.labelAt[1], 0);
      } else {
        const lt = clamp(num(ch.labelT, 0.5), 0.15, 0.85);
        const lu = 1 - lt;
        lx = lu * lu * cStart[0] + 2 * lu * lt * ctrl[0] + lt * lt * cEnd[0] + num(ch.labelDx, 0);
        ly = lu * lu * cStart[1] + 2 * lu * lt * ctrl[1] + lt * lt * cEnd[1] + num(ch.labelDy, 0);
      }
      if (ch.label) {
        deferredChordLabels.push({ ch, idx, lx, ly, col, chAlpha });
      } else {
        scene.hit({
          id: "chord_" + (ch.id || idx),
          shape: "circle",
          cx: lx,
          cy: ly,
          r: 12,
          title: ch.title || "Paradox Chord",
          subtitle: ch.subtitle || "Causal Link",
          badges: ch.badges || ["Chord"],
          note: ch.note || "",
          color: col,
        });
      }
    });

    // Render Memory Well medallions on top of tunnels
    wells.forEach((well, idx) => {
      const wx = cx + num(well.dx, 0);
      const wy = cy + num(well.dy, 0);
      const wCol = resolveColor(well.color, T, "stroke", T.accent3);
      const bw = num(well.width, Math.max(82, estWidth(well.label, 9.5, { ls: 1.0 }) + 26));
      const bh = 35;
      const wAlpha = !isDynamic ? 1 : activeWellIds.has(well.id || idx) ? 1 : 0.24;
      withAlpha(scene, wAlpha, () => {
        scene.rect(wx - bw * 0.5, wy - bh * 0.5, bw, bh, {
          rx: bh * 0.5,
          fill: T.panel,
          stroke: wCol,
          sw: isDynamic && wAlpha >= 0.99 ? 1.8 : 1.35,
          layer: "nodes",
        });
        scene.rect(wx - bw * 0.5 + 2.5, wy - bh * 0.5 + 2.5, bw - 5, bh - 5, {
          rx: (bh - 5) * 0.5,
          fill: "none",
          stroke: wCol,
          sw: 0.5,
          opacity: 0.55,
          layer: "nodes",
        });
        scene.text(well.label, wx, wy - 2.2, {
          size: 9.4,
          ls: 0.9,
          fill: wCol,
          anchor: "middle",
          layer: "labels",
        });
        if (well.sublabel) {
          scene.text(well.sublabel, wx, wy + 9.6, {
            size: 9.0,
            italic: true,
            fill: T.muted,
            anchor: "middle",
            layer: "labels",
          });
        }
      });
      scene.hit({
        id: "well_" + (well.id || idx),
        shape: "rect",
        x: wx - bw * 0.5,
        y: wy - bh * 0.5,
        w: bw,
        h: bh,
        rx: bh * 0.5,
        title: well.label,
        subtitle: well.sublabel || "Interior Memory Well",
        badges: well.badges || ["Memory Well"],
        note: well.note || well.detail || "",
        color: wCol,
      });
    });

    // Render Central Medallion Card (when spec.center.title is specified, e.g. Origin World)
    if (centerSpec.title) {
      const cAccent = resolveColor(centerSpec.color, T, "stroke", T.highlight);
      const medR = Math.min(rCore - 14, num(centerSpec.radius, 64));
      const medBg = T.ink ? "#ffffff" : T.dark ? colorMix(T.panel, cAccent, 0.16) : T.panel;
      if (untieActive && !T.ink) {
        scene.circle(cx, cy, medR + 10, { fill: cAccent, fillOp: 0.22, stroke: cAccent, sw: 1.5, dash: [4, 3], layer: "hud" });
      }
      scene.circle(cx, cy, medR, {
        fill: medBg,
        fillOp: 0.95,
        stroke: cAccent,
        sw: untieActive ? 2.4 : 1.65,
        layer: "nodes",
      });
      scene.circle(cx, cy, medR - 4, {
        fill: "none",
        stroke: cAccent,
        sw: 0.65,
        dash: [2.2, 2.2],
        opacity: 0.72,
        layer: "ornaments",
      });
      const compactMed = medR < 52;
      if (centerSpec.kicker) {
        const fk = fitText(centerSpec.kicker.toUpperCase(), medR * 1.38, compactMed ? 7.6 : 8.2, 7.0, { ls: 0.85 });
        scene.text(fk.text, cx, cy - medR * (compactMed ? 0.48 : 0.42), {
          size: fk.size,
          ls: 0.85,
          fill: cAccent,
          anchor: "middle",
          layer: "labels",
        });
      }
      const titleLines = wrapText(centerSpec.title, medR * 1.56, compactMed ? 10.2 : 11.4, { maxLines: 2 });
      const titleStartY = cy - (titleLines.length > 1 ? (compactMed ? 8 : 10) : (compactMed ? 3 : 4));
      titleLines.forEach((ln, li) => {
        scene.text(ln, cx, titleStartY + li * (compactMed ? 11.5 : 13), {
          size: compactMed ? 10.0 : 11.2,
          ls: 0.5,
          fill: T.pen,
          anchor: "middle",
          layer: "titles",
        });
      });
      if (centerSpec.subtitle) {
        const subLines = wrapText(centerSpec.subtitle, medR * 1.54, compactMed ? 8.4 : 9.0, { italic: true, maxLines: 2 });
        const subY = titleStartY + titleLines.length * (compactMed ? 11.5 : 13) + (compactMed ? 1.5 : 3);
        subLines.forEach((ln, li) => {
          scene.text(ln, cx, subY + li * (compactMed ? 9.8 : 10.6), {
            size: compactMed ? 8.4 : 9.0,
            italic: true,
            fill: T.muted,
            anchor: "middle",
            layer: "labels",
          });
        });
      }
      const coreItems = Array.isArray(centerSpec.items) ? centerSpec.items : [];
      if (coreItems.length) {
        const itemY = cy + medR * 0.50;
        const joined = coreItems.join(" · ");
        const fi = fitText(joined, medR * 1.32, compactMed ? 7.4 : 8.2, 6.2, {});
        scene.text(fi.text, cx, itemY, {
          size: fi.size,
          fill: cAccent,
          anchor: "middle",
          layer: "labels",
        });
      }
      scene.hit({
        id: "center_core",
        shape: "circle",
        cx,
        cy,
        r: medR,
        title: centerSpec.title,
        subtitle: centerSpec.subtitle || centerSpec.kicker || "Mandala Core",
        badges: centerSpec.badges || ["Core"],
        note: centerSpec.note || "",
        color: cAccent,
        meta: { clickPatch: { mode: "untie" } },
      });
    }

    // =========================================================================
    // 5. CONCENTRIC TRACKS, SPANS, SEGMENTS, FOCAL ARCS & CESSATION MARKS
    // =========================================================================
    const terminatedStates = [];
    tracks.forEach((tr, idx) => {
      const R = trackRadii[tr.id];
      const col = trackColor(tr, idx, T);
      const tAlpha = trackAlpha(tr.id);
      const termT = tr.terminatesAt && Number.isFinite(tr.terminatesAt.t) ? tr.terminatesAt.t : null;
      const isGhostTransition = Boolean(isDynamic && handT !== null && termT !== null && handT >= termT);
      if (termT !== null && handT !== null) {
        terminatedStates.push({ id: tr.id, name: tr.name, state: isGhostTransition ? "ghost" : "active", termT });
      }

      withAlpha(scene, tAlpha, () => {
        // Continuous spans (active / ghost / silent / dashed)
        (tr.spans || []).forEach((sp) => {
          const sa0 = tValToDeg(sp.t0, sp.startDeg);
          const sa1 = tValToDeg(sp.t1, sp.endDeg);
          if (sp.mode === "ghost") {
            const ghostOp = !isDynamic || handT === null ? 0.28 : isGhostTransition ? 0.72 : 0.12;
            const ghostSw = !isDynamic || handT === null ? 1.15 : isGhostTransition ? 2.1 : 0.9;
            drawArcOrCircle(scene, cx, cy, R, sa0, sa1, {
              stroke: col,
              sw: ghostSw,
              dash: [2.5, 5],
              opacity: ghostOp,
              layer: "nodes",
            });
          } else if (sp.mode === "silent") {
            drawArcOrCircle(scene, cx, cy, R, sa0, sa1, {
              stroke: col,
              sw: 0.9,
              dash: [1.5, 5.5],
              opacity: 0.22,
              layer: "nodes",
            });
          } else if (sp.mode === "dashed") {
            drawArcOrCircle(scene, cx, cy, R, sa0, sa1, {
              stroke: col,
              sw: 2.1,
              dash: [5, 3.2],
              cap: "round",
              opacity: 0.85,
              layer: "nodes",
            });
          } else {
            const actOp = isGhostTransition ? 0.36 : 0.9;
            drawArcOrCircle(scene, cx, cy, R, sa0, sa1, {
              stroke: col,
              sw: 2.45,
              cap: "round",
              opacity: actOp,
              layer: "nodes",
            });
          }
        });

        // Discrete labeled track segments (ideal for 360-deg cycle worlds!)
        (tr.segments || []).forEach((seg, sIdx) => {
          const a0 = tValToDeg(seg.t0, seg.startDeg);
          const a1 = tValToDeg(seg.t1, seg.endDeg);
          const sCol = seg.color ? (T.ink ? col : T.stroke(seg.color)) : col;
          const active = seg.active !== false;
          const gap = Math.abs(a1 - a0) >= 359 ? 0 : 1.6;
          const sa0 = a0 + gap;
          const sa1 = a1 - gap;
          if (sa1 > sa0) {
            const segInHand = isDynamic && handDeg !== null && isDegInRange(handDeg, a0, a1);
            const segInComp = isDynamic && hasTriquetraLocks && companionDegs.some((cd) => isDegInRange(cd, a0, a1));
            const segAlpha = isDynamic && handDeg !== null && !untieActive ? (segInHand ? 1 : segInComp ? 0.74 : 0.32) : 1;
            const bandFill = T.ink
              ? active
                ? "#ececec"
                : "#f7f7f7"
              : T.dark
                ? colorMix(T.panel, sCol, active ? 0.28 : 0.12)
                : colorMix(T.panel, sCol, active ? 0.18 : 0.08);
            const midA = (sa0 + sa1) * 0.5;
            withAlpha(scene, segAlpha, () => {
              drawAnnulusOrWedge(scene, cx, cy, R - bandHalf + 2.2, R + bandHalf - 2.2, sa0, sa1, {
                fill: bandFill,
                fillOp: active ? 0.94 : 0.65,
                stroke: segInHand ? (T.ink ? T.pen : T.highlight) : sCol,
                sw: segInHand ? 1.85 : active ? 1.15 : 0.65,
                strokeOp: segInHand ? 1 : active ? 0.78 : 0.42,
                layer: "bands",
              });
              drawArcOrCircle(scene, cx, cy, R + bandHalf - 2.6, sa0, sa1, {
                stroke: sCol,
                sw: active ? 2.2 : 1.1,
                dash: seg.dashed ? [4, 3] : undefined,
                opacity: active ? 0.92 : 0.5,
                layer: "nodes",
              });

              if (seg.label) {
                const spanRad = Math.abs(deg2rad(sa1 - sa0));
                const availLen = spanRad * R - 10;
                if (availLen > 22) {
                  const fitted = fitText(seg.label, availLen, 9.0, 7.6, { ls: 0.45 });
                  scene.arcText(fitted.text, cx, cy, R, midA, {
                    size: fitted.size,
                    ls: 0.4,
                    fill: T.ink ? "#121212" : T.pen,
                    halo: bandFill,
                    haloW: 2.2,
                    layer: "labels",
                  });
                }
              }
            });
            const hp = polar(cx, cy, R, midA);
            scene.hit({
              id: "seg_" + (seg.id || tr.id + "_" + sIdx),
              shape: "circle",
              cx: hp[0],
              cy: hp[1],
              r: Math.max(10, bandHalf - 1),
              title: seg.title || seg.label || tr.name,
              subtitle: seg.subtitle || tr.name,
              badges: seg.badges || [tr.shortLabel || tr.name],
              note: seg.note || tr.note || "",
              color: sCol,
              meta: { clickPatch: { step: r1(midA) } },
            });
          }
        });

        // Active focalization emphasis arcs
        (tr.focalArcs || []).forEach((fa) => {
          const fa0 = tValToDeg(fa.t0, fa.startDeg);
          const fa1 = tValToDeg(fa.t1, fa.endDeg);
          const faAlpha = isGhostTransition ? 0.35 : 1;
          withAlpha(scene, faAlpha, () => {
            drawArcOrCircle(scene, cx, cy, R, fa0, fa1, {
              stroke: col,
              sw: 5.4,
              cap: "round",
              opacity: T.dark ? 0.34 : 0.24,
              layer: "nodes",
            });
            drawArcOrCircle(scene, cx, cy, R, fa0, fa1, {
              stroke: col,
              sw: 3.5,
              cap: "round",
              opacity: 0.96,
              layer: "nodes",
            });
          });
        });

        // Cessation / rupture mark (pure vector bar + X)
        if (tr.terminatesAt) {
          const aTerm = toDeg(tr.terminatesAt);
          const termCol = resolveColor(tr.terminatesAt.color, T, "stroke", col);
          const termAlpha = !isDynamic || handT === null ? 1 : isGhostTransition ? 1 : 0.34;
          withAlpha(scene, termAlpha, () => {
            drawCessationMark(scene, cx, cy, R, aTerm, termCol, dialBg, "nodes");
          });
          const tp = polar(cx, cy, R, aTerm);
          if (isGhostTransition) {
            scene.circle(tp[0], tp[1], 11.5, { fill: "none", stroke: termCol, sw: 1.7, dash: [3, 2], layer: "hud" });
          }
          scene.hit({
            id: "term_" + tr.id,
            shape: "circle",
            cx: tp[0],
            cy: tp[1],
            r: 11,
            title: tr.terminatesAt.label || tr.name + " Terminus",
            subtitle: tr.name,
            badges: ["Cessation"],
            note: tr.terminatesAt.note || "",
            color: termCol,
            meta: termT !== null ? { clickPatch: { step: termT } } : null,
          });
        }
      });
    });

    // =========================================================================
    // 6. RADIAL CROSS-TRACK BRIDGES (FOCALIZATION CATALYSTS / QUANTUM SPLITS)
    // =========================================================================
    const bridges = Array.isArray(spec.bridges) ? spec.bridges : [];
    const activeBridges = [];
    bridges.forEach((br, idx) => {
      const aFrom = tValToDeg(br.tFrom !== undefined ? br.tFrom : br.t, br.fromDeg ?? br.deg);
      const aTo = tValToDeg(br.tTo !== undefined ? br.tTo : br.t, br.toDeg ?? br.deg);
      const rFrom = trackRadii[br.fromTrack];
      const rTo = trackRadii[br.toTrack];
      if (!Number.isFinite(rFrom) || !Number.isFinite(rTo)) return;
      const pFrom = polar(cx, cy, rFrom, aFrom);
      const pTo = polar(cx, cy, rTo, aTo);
      const bCol = resolveColor(br.color, T, "stroke", T.accent2);

      const brTrackOk = trackSet.size === 0 || trackSet.has(br.fromTrack) || trackSet.has(br.toTrack);
      const brNear = handDeg === null || isNearHand((aFrom + aTo) * 0.5) || isNearCompanion((aFrom + aTo) * 0.5);
      const brActive = !isDynamic || (!untieActive && brTrackOk && brNear);
      const brAlpha = !isDynamic ? 1 : brActive ? (trackSet.size > 0 && !(trackSet.has(br.fromTrack) && trackSet.has(br.toTrack)) ? 0.88 : 1) : 0.16;
      if (isDynamic && brActive) activeBridges.push(br);

      const dx = pTo[0] - pFrom[0];
      const dy = pTo[1] - pFrom[1];
      const dist = Math.hypot(dx, dy) || 1;
      const ang = Math.atan2(dy, dx);
      const tipX = pTo[0] - (dx / dist) * 6.0;
      const tipY = pTo[1] - (dy / dist) * 6.0;

      withAlpha(scene, brAlpha, () => {
        scene.line(pFrom[0], pFrom[1], tipX, tipY, {
          stroke: dialBg,
          sw: 5.0,
          cap: "round",
          opacity: 0.92,
          layer: "links",
        });
        scene.line(pFrom[0], pFrom[1], tipX, tipY, {
          stroke: bCol,
          sw: 2.4 + (isDynamic && brActive && handDeg !== null ? 0.85 : 0),
          dash: br.dashed ? [3.5, 2.5] : undefined,
          cap: "round",
          layer: "links",
        });
        scene.arrow(tipX, tipY, ang, { len: 7.8, halfW: 3.5, fill: bCol, layer: "links" });
        if (br.bidirectional) {
          const sTipX = pFrom[0] + (dx / dist) * 6.0;
          const sTipY = pFrom[1] + (dy / dist) * 6.0;
          scene.arrow(sTipX, sTipY, ang + Math.PI, { len: 7.2, halfW: 3.2, fill: bCol, layer: "links" });
        }
      });

      if (br.num !== undefined) {
        const aBadge = (aFrom + aTo) * 0.5 + num(br.badgeAngleOffset, 0);
        const defaultR = (rFrom + rTo) * 0.5;
        const bR = num(br.badgeRadius, defaultR);
        const bPt = polar(cx, cy, bR, aBadge);
        withAlpha(scene, brAlpha, () => {
          if (br.badgeAngleOffset) {
            scene.line(pTo[0], pTo[1], bPt[0], bPt[1], { stroke: bCol, sw: 1.3, opacity: 0.85, layer: "links" });
          } else if (br.badgeStemTo && Number.isFinite(trackRadii[br.badgeStemTo])) {
            const stemPt = polar(cx, cy, trackRadii[br.badgeStemTo], aBadge);
            scene.line(stemPt[0], stemPt[1], bPt[0], bPt[1], { stroke: bCol, sw: 1.45, opacity: 0.88, layer: "links" });
          }
          const badgeText = contrastText(bCol, T);
          drawNumberMedallion(scene, bPt[0], bPt[1], br.num, 7.6, bCol, badgeText, dialBg, "nodes");
        });
        if (isDynamic && brActive && handDeg !== null) {
          scene.circle(bPt[0], bPt[1], 11, { fill: "none", stroke: T.ink ? T.pen : T.highlight, sw: 1.5, layer: "hud" });
        }
        const clickVal = hasTimeDomain && Number.isFinite(br.t) ? br.t : r1((aFrom + aTo) * 0.5);
        scene.hit({
          id: "bridge_" + (br.id || idx),
          shape: "circle",
          cx: bPt[0],
          cy: bPt[1],
          r: 11,
          title: (br.num ? br.num + ". " : "") + (br.name || "Bridge"),
          subtitle: br.timeLabel || br.handoff || "Cross-Track Bridge",
          badges: [br.timeLabel || "Catalyst"].filter(Boolean),
          note: (br.handoff ? br.handoff + " — " : "") + (br.detail || ""),
          color: bCol,
          meta: { clickPatch: { step: clickVal }, priority: brActive ? "active" : "dim" },
        });
      }
    });

    // =========================================================================
    // 7. DISCRETE TRACK EVENT NODES
    // =========================================================================
    const nodes = Array.isArray(spec.nodes) ? spec.nodes : [];
    const activeNodes = [];
    nodes.forEach((nd, idx) => {
      if (nd.kind === "termination") return;
      const tr = trackMap[nd.track];
      const baseR = trackRadii[nd.track];
      if (!tr || !Number.isFinite(baseR)) return;
      const R = nd.ringEdge === "inner" ? baseR - bandHalf + 1.2 : nd.ringEdge === "outer" ? baseR + bandHalf - 1.2 : baseR;
      const trIdx = trackIdxMap[nd.track] || 0;
      const col = nd.color ? (T.ink ? trackColor(tr, trIdx, T) : T.stroke(nd.color)) : trackColor(tr, trIdx, T);
      const ndDeg = toDeg(nd);
      const pt = polar(cx, cy, R, ndDeg);

      const trA = trackAlpha(nd.track);
      const near = isNearHand(ndDeg);
      const comp = isNearCompanion(ndDeg);
      const ndActive = !isDynamic || (trA > 0.5 && (handDeg === null || near));
      const ndAlpha = !isDynamic ? 1 : untieActive ? trA : trA < 0.5 ? 0.12 : handDeg === null ? 1 : near ? 1 : comp ? 0.78 : 0.26;
      if (isDynamic && ndActive && (handDeg !== null || trackSet.size > 0)) activeNodes.push(nd);

      withAlpha(scene, ndAlpha, () => {
        if (nd.kind === "catalyst") {
          const catCol = resolveColor(nd.ringColor, T, "stroke", T.accent2);
          scene.circle(pt[0], pt[1], 4.2, { fill: dialBg, stroke: catCol, sw: 1.8, layer: "nodes" });
          scene.circle(pt[0], pt[1], 1.65, { fill: col, layer: "nodes" });
        } else if (nd.kind === "paradox") {
          const s = 5.2;
          scene.path(
            `M${r2(pt[0])} ${r2(pt[1] - s)} L${r2(pt[0] + s)} ${r2(pt[1])} L${r2(pt[0])} ${r2(pt[1] + s)} L${r2(pt[0] - s)} ${r2(pt[1])} Z`,
            { fill: dialBg, stroke: col, sw: 1.65, layer: "nodes" },
          );
          scene.circle(pt[0], pt[1], 1.8, { fill: col, layer: "nodes" });
        } else if (nd.kind === "split") {
          const spCol = resolveColor(nd.ringColor, T, "stroke", T.highlight);
          scene.circle(pt[0], pt[1], 6.4, { fill: dialBg, stroke: spCol, sw: 1.6, layer: "nodes" });
          scene.circle(pt[0] - 2.0, pt[1], 1.8, { fill: col, layer: "nodes" });
          scene.circle(pt[0] + 2.0, pt[1], 1.8, { fill: spCol, layer: "nodes" });
        } else if (nd.kind === "major") {
          scene.circle(pt[0], pt[1], 4.3, { fill: col, stroke: dialBg, sw: 1.35, layer: "nodes" });
          if (nd.innerPip || tr.innerPip) {
            scene.circle(pt[0], pt[1], 1.55, { fill: T.highlight, layer: "nodes" });
          }
        } else {
          scene.circle(pt[0], pt[1], 3.0, { fill: dialBg, stroke: col, sw: 1.3, layer: "nodes" });
        }
      });

      if (isDynamic && near && trA > 0.5 && !untieActive) {
        scene.circle(pt[0], pt[1], 8.2, { fill: "none", stroke: T.ink ? T.pen : T.highlight, sw: 1.45, layer: "hud" });
      }

      if (nd.label) {
        const clickVal = hasTimeDomain && Number.isFinite(nd.t) ? nd.t : r1(ndDeg);
        scene.hit({
          id: "node_" + (nd.id || idx),
          shape: "circle",
          cx: pt[0],
          cy: pt[1],
          r: 8.5,
          title: nd.label,
          subtitle: nd.subtitle || tr.shortLabel || tr.name,
          badges: nd.badges || [nd.kind || "event"],
          note: nd.note || "",
          color: col,
          meta: { clickPatch: { step: clickVal }, priority: ndActive ? "active" : "dim" },
        });
      }
    });

    // Deferred Chord Pill Labels (rendered cleanly above tracks & nodes)
    deferredChordLabels.forEach(({ ch, idx, lx, ly, col, chAlpha }) => {
      const f = fitText(ch.label, num(ch.maxLabelW, 118), 8.2, 7.2, { ls: 0.2 });
      const bg = T.ink ? "#ffffff" : T.dark ? colorMix(T.panel, col, 0.24) : T.panel;
      const pillW = Math.max(24, estWidth(f.text, f.size, { ls: 0.2 }) * 1.12 + 12);
      const pillH = 14.2;
      const bx = lx - pillW * 0.5;
      const by = ly - pillH * 0.5;
      withAlpha(scene, chAlpha ?? 1, () => {
        scene.rect(bx, by, pillW, pillH, {
          rx: pillH * 0.5,
          fill: bg,
          fillOp: 0.96,
          stroke: col,
          sw: 0.9,
          layer: "labels",
        });
        scene.text(f.text, lx, ly + 0.35, {
          size: f.size,
          ls: 0.2,
          fill: T.ink ? "#121212" : T.pen,
          anchor: "middle",
          baseline: "middle",
          layer: "labels",
        });
      });
      scene.hit({
        id: "chord_" + (ch.id || idx),
        shape: "rect",
        x: bx,
        y: by,
        w: pillW,
        h: pillH,
        rx: pillH * 0.5,
        title: ch.title || ch.label,
        subtitle: ch.subtitle || "Causal & Paradox Chord",
        badges: ch.badges || ["Chord"],
        note: ch.note || "",
        color: col,
      });
    });

    // =========================================================================
    // 8. TOP KEYHOLE TRACK INDEX (OPEN DIALS) OR RADIAL CREST
    // =========================================================================
    if (!isClosed) {
      const crest = dial.crest || {};
      const crestY = cy - rBezelOut + 22;
      if (crest.icon) {
        drawCrestIcon(scene, crest.icon, cx, crestY, T.highlight, T.pen, "ornaments");
      }
      if (crest.label) {
        scene.text(crest.label.toUpperCase(), cx, crestY - 14, {
          size: 8.8,
          ls: 1.5,
          fill: T.trim,
          anchor: "middle",
          layer: "titles",
        });
      }
      if (crest.leftTag) {
        const lx = cx - 16;
        const ly = crestY + 21;
        scene.text(crest.leftTag, lx, ly, {
          size: 8.8,
          ls: 0.4,
          fill: T.muted,
          anchor: "end",
          layer: "labels",
        });
        const tw = estWidth(crest.leftTag, 8.8, { ls: 0.4 });
        drawTrianglePointer(scene, lx - tw - 6, ly - 3, "left", 3.2, T.muted, "ornaments");
      }
      if (crest.rightTag) {
        const rx = cx + 16;
        const ry = crestY + 21;
        scene.text(crest.rightTag, rx, ry, {
          size: 8.8,
          ls: 0.4,
          fill: T.trim,
          anchor: "start",
          layer: "labels",
        });
        const tw = estWidth(crest.rightTag, 8.8, { ls: 0.4 });
        drawTrianglePointer(scene, rx + tw + 6, ry - 3, "right", 3.2, T.trim, "ornaments");
      }

      // Horizontal track pill labels aligned directly with each concentric ring!
      tracks.forEach((tr, idx) => {
        const R = trackRadii[tr.id];
        const ly = cy - R;
        const col = trackColor(tr, idx, T);
        const labelStr = (tr.keyholeLabel || tr.shortLabel || tr.name).toUpperCase();
        const fitted = fitText(labelStr, num(tr.keyholeMaxW, 128), 8.6, 7.5, { ls: 0.45 });
        const pillW = Math.max(70, estWidth(fitted.text, fitted.size, { ls: 0.45 }) * 1.12 + 28);
        const pillH = 15.8;
        const tA = trackAlpha(tr.id);
        withAlpha(scene, tA, () => {
          scene.rect(cx - pillW * 0.5, ly - pillH * 0.5, pillW, pillH, {
            rx: pillH * 0.5,
            fill: T.panel,
            stroke: col,
            sw: isDynamic && trackSet.has(tr.id) ? 1.65 : 0.9,
            opacity: 0.97,
            layer: "nodes",
          });
          scene.circle(cx - pillW * 0.5 + 6, ly, 2.0, { fill: col, layer: "nodes" });
          scene.circle(cx + pillW * 0.5 - 6, ly, 2.0, { fill: col, layer: "nodes" });
          scene.text(fitted.text, cx, ly + 0.3, {
            size: fitted.size,
            ls: 0.45,
            fill: T.ink ? "#121212" : col,
            anchor: "middle",
            baseline: "middle",
            layer: "labels",
          });
        });
        scene.hit({
          id: "track_" + tr.id,
          shape: "rect",
          x: cx - pillW * 0.5,
          y: ly - pillH * 0.5,
          w: pillW,
          h: pillH,
          rx: pillH * 0.5,
          title: tr.name,
          subtitle: tr.role || "Concentric Track",
          badges: ["Ring " + (idx + 1)],
          note: tr.note || "",
          color: col,
          meta: { clickPatch: { lens: tr.id }, priority: tA > 0.5 ? "active" : "dim" },
        });
      });
    }

    // =========================================================================
    // 9. PERIMETER CALLOUTS & EPOCH PLATES
    // =========================================================================
    const callouts = Array.isArray(spec.callouts) ? spec.callouts : [];
    callouts.forEach((co, idx) => {
      const a = toDeg(co);
      const pBezel = polar(cx, cy, rBezelOut + 2, a);
      const col = resolveColor(co.color, T, "stroke", T.trim);
      const side = co.side || "right";
      let hitBox = null;
      const near = isNearHand(a);
      const comp = isNearCompanion(a);
      const coAlpha = isDynamic && untieActive ? 0.22 : isDynamic && handDeg !== null ? (near ? 1 : comp ? 0.78 : 0.28) : 1;

      withAlpha(scene, coAlpha, () => {
        if (side === "right") {
          const pOut = polar(cx, cy, rBezelOut + 11, a);
          const anchorX = Math.max(num(co.xMin, cx + 150), pOut[0] + 12);
          const elbowX = anchorX - 8;
          const yH = num(co.yHint, pOut[1]);
          const availW = Math.max(80, divX - 8 - anchorX);
          scene.path(`M${pBezel[0]} ${pBezel[1]} L${pOut[0]} ${pOut[1]} L${r2(elbowX)} ${r2(yH)} L${r2(anchorX - 3)} ${r2(yH)}`, {
            fill: "none",
            stroke: col,
            sw: 0.9,
            opacity: 0.82,
            layer: "annotations",
          });
          scene.circle(pBezel[0], pBezel[1], 2.2, { fill: col, layer: "annotations" });
          const headX = co.badgeNum !== undefined ? anchorX + 14 : anchorX;
          if (co.badgeNum !== undefined) {
            drawNumberMedallion(scene, anchorX + 5.5, yH - 4.2, co.badgeNum, 5.8, col, contrastText(col, T), null, "annotations");
          }
          const headAvail = Math.max(60, divX - 8 - headX);
          const timeStr = co.time ? co.time + " · " : "";
          const timeW = timeStr ? estWidth(timeStr, 9.6, {}) * 1.09 + 2 : 0;
          const titleFit = fitText(co.title || "", Math.max(40, (headAvail - timeW) * 0.94), 9.6, 8.2, {});
          if (timeStr) {
            scene.text(timeStr, headX, yH - 1.2, { size: 9.6, fill: col, anchor: "start", layer: "annotations" });
          }
          scene.text(titleFit.text, headX + timeW, yH - 1.2, { size: titleFit.size, fill: T.pen, anchor: "start", layer: "annotations" });
          if (co.sub) {
            const subFit = fitText(co.sub, availW * 0.94, 9.0, 8.0, { italic: true });
            scene.text(subFit.text, anchorX, yH + 10.6, { size: subFit.size, italic: true, fill: T.muted, anchor: "start", layer: "annotations" });
          }
          hitBox = { x: anchorX - 2, y: yH - 12, w: Math.min(availW, 195), h: 26 };
        } else if (side === "left") {
          const pOut = polar(cx, cy, rBezelOut + 11, a);
          const anchorX = Math.min(num(co.xMax, cx - 150), pOut[0] - 12);
          const elbowX = anchorX + 8;
          const yH = num(co.yHint, pOut[1]);
          const availW = Math.max(80, anchorX - (frame.leftX + 4));
          scene.path(`M${pBezel[0]} ${pBezel[1]} L${pOut[0]} ${pOut[1]} L${r2(elbowX)} ${r2(yH)} L${r2(anchorX + 3)} ${r2(yH)}`, {
            fill: "none",
            stroke: col,
            sw: 0.9,
            opacity: 0.82,
            layer: "annotations",
          });
          scene.circle(pBezel[0], pBezel[1], 2.2, { fill: col, layer: "annotations" });
          const fullHead = (co.time ? co.time + " · " : "") + (co.title || "");
          const hFit = fitText(fullHead, availW * 0.92, 9.6, 8.2, {});
          const titleW = estWidth(co.title || "", hFit.size, {}) * 1.11 + 3;
          if (co.time && estWidth(fullHead, hFit.size, {}) * 1.11 <= availW) {
            scene.text(co.title || "", anchorX, yH - 1.2, { size: hFit.size, fill: T.pen, anchor: "end", layer: "annotations" });
            scene.text(co.time + " · ", anchorX - titleW, yH - 1.2, { size: hFit.size, fill: col, anchor: "end", layer: "annotations" });
          } else {
            scene.text(hFit.text, anchorX, yH - 1.2, { size: hFit.size, fill: T.pen, anchor: "end", layer: "annotations" });
          }
          if (co.sub) {
            const subFit = fitText(co.sub, availW * 0.94, 9.0, 8.0, { italic: true });
            scene.text(subFit.text, anchorX, yH + 10.6, { size: subFit.size, italic: true, fill: T.muted, anchor: "end", layer: "annotations" });
          }
          hitBox = { x: Math.max(frame.leftX + 2, anchorX - Math.min(availW, 195)), y: yH - 12, w: Math.min(availW, 195), h: 26 };
        } else if (side === "left-compact") {
          const pOut = polar(cx, cy, rBezelOut + 9, a);
          const anchorX = Math.min(num(co.xMax, 152), pOut[0] - 8);
          const yH = num(co.yHint, pOut[1]);
          const availW = Math.max(70, anchorX - (frame.leftX + 4));
          scene.line(pBezel[0], pBezel[1], anchorX + 3, yH, {
            stroke: col,
            sw: 1.0,
            opacity: 0.88,
            layer: "annotations",
          });
          scene.circle(pBezel[0], pBezel[1], 2.4, { fill: col, layer: "annotations" });
          if (co.badgeNum !== undefined) {
            drawNumberMedallion(scene, anchorX - 6, yH - 12.5, co.badgeNum, 5.6, col, contrastText(col, T), null, "annotations");
          }
          const timeX = co.badgeNum !== undefined ? anchorX - 15 : anchorX;
          const tFit = fitText(co.time || "", availW - 14, 9.0, 8.0, { ls: 0.3 });
          scene.text(tFit.text, timeX, yH - 9.2, { size: tFit.size, ls: 0.3, fill: col, anchor: "end", layer: "annotations" });
          const tiFit = fitText(co.title || "", availW, 10.0, 8.4, {});
          scene.text(tiFit.text, anchorX, yH + 3.2, { size: tiFit.size, fill: T.pen, anchor: "end", layer: "annotations" });
          if (co.sub) {
            const sFit = fitText(co.sub, availW, 9.0, 8.0, { italic: true });
            scene.text(sFit.text, anchorX, yH + 15.2, { size: sFit.size, italic: true, fill: T.muted, anchor: "end", layer: "annotations" });
          }
          hitBox = { x: frame.leftX + 4, y: yH - 20, w: availW, h: 40 };
        } else if (side === "bottom-right" || side === "bottom-left") {
          const isRight = side === "bottom-right";
          const boxW = num(co.cardW, 224);
          const boxH = 31;
          const ly = num(co.yHint, cy + rBezelOut + 58);
          const bx = isRight ? cx + num(co.dx, 32) : cx - num(co.dx, 28) - boxW;
          const by = ly - 14;
          const pOut = polar(cx, cy, rBezelOut + 15, a);
          const connX = isRight ? bx : bx + boxW;
          scene.path(`M${pBezel[0]} ${pBezel[1]} L${pOut[0]} ${pOut[1]} L${r2(connX + (isRight ? -8 : 8))} ${r2(ly)} L${r2(connX)} ${r2(ly)}`, {
            fill: "none",
            stroke: col,
            sw: 1.1,
            opacity: 0.88,
            layer: "annotations",
          });
          scene.circle(pBezel[0], pBezel[1], 2.5, { fill: col, layer: "annotations" });
          scene.rect(bx, by, boxW, boxH, {
            rx: 3,
            fill: T.panel,
            fillOp: 0.95,
            stroke: col,
            sw: 0.95,
            layer: "annotations",
          });
          const textX = isRight ? bx + 8 : bx + boxW - 8;
          const anchor = isRight ? "start" : "end";
          const innerW = boxW - 16 - (co.badgeNum !== undefined ? 15 : 0);
          if (co.badgeNum !== undefined) {
            const mx = isRight ? bx + boxW - 12 : bx + 12;
            drawNumberMedallion(scene, mx, ly + 1.5, co.badgeNum, 6.2, col, contrastText(col, T), null, "annotations");
          }
          const head = (co.time ? co.time + " · " : "") + (co.title || "");
          const hFit = fitText(head, innerW, 9.8, 8.2, {});
          scene.text(hFit.text, textX, ly - 1.2, { size: hFit.size, fill: T.pen, anchor, layer: "annotations" });
          if (co.sub) {
            const sFit = fitText(co.sub, innerW, 9.0, 8.0, { italic: true });
            scene.text(sFit.text, textX, ly + 11.0, { size: sFit.size, italic: true, fill: T.muted, anchor, layer: "annotations" });
          }
          hitBox = { x: bx, y: by, w: boxW, h: boxH };
        } else if (side === "epoch-card") {
          const cardW = num(co.cardW, 184);
          const subLines = wrapText(co.sub || "", (cardW - 20) * 0.92, 9.0, { italic: true, maxLines: 2 });
          const cardH = 30 + subLines.length * 11.2;
          const cxCard = clamp(num(co.x, cx), frame.leftX + cardW * 0.5 + 2, divX - cardW * 0.5 - 6);
          const cyCard = clamp(num(co.y, cy), frame.topY + cardH * 0.5 + 2, frame.bottomY - cardH * 0.5 - 16);
          const bx = cxCard - cardW * 0.5;
          const by = cyCard - cardH * 0.5;

          const connX = clamp(pBezel[0], bx + 8, bx + cardW - 8);
          const connY = clamp(pBezel[1], by + 6, by + cardH - 6);
          scene.line(pBezel[0], pBezel[1], connX, connY, {
            stroke: col,
            sw: 1.15,
            opacity: 0.85,
            layer: "annotations",
          });
          scene.circle(pBezel[0], pBezel[1], 2.8, { fill: col, stroke: dialBg, sw: 0.8, layer: "annotations" });

          scene.rect(bx, by, cardW, cardH, {
            rx: 3.5,
            fill: T.panel,
            fillOp: 0.96,
            stroke: near ? (T.ink ? T.pen : T.highlight) : col,
            sw: near ? 1.8 : 1.0,
            layer: "annotations",
          });
          scene.rect(bx, by, 3.5, cardH, {
            rx: 1.5,
            fill: col,
            layer: "annotations",
          });

          const badgeText = co.time || "";
          let titleX = bx + 10;
          if (badgeText) {
            const bw = Math.max(36, estWidth(badgeText, 9.2, { ls: 0.4 }) + 10);
            scene.rect(bx + 9, by + 5.5, bw, 15.5, {
              rx: 3,
              fill: col,
              layer: "annotations",
            });
            scene.text(badgeText, bx + 9 + bw * 0.5, by + 13.5, {
              size: 9.2,
              ls: 0.4,
              fill: contrastText(col, T),
              anchor: "middle",
              baseline: "middle",
              layer: "annotations",
            });
            titleX = bx + 14 + bw;
          }
          const tFit = fitText(co.title || "", Math.max(40, bx + cardW - 7 - titleX), 9.8, 8.2, {});
          scene.text(tFit.text, titleX, by + 16.5, {
            size: tFit.size,
            fill: T.pen,
            anchor: "start",
            layer: "annotations",
          });
          subLines.forEach((ln, li) => {
            scene.text(ln, bx + 10, by + 31.5 + li * 11.2, {
              size: 9.0,
              italic: true,
              fill: T.muted,
              anchor: "start",
              layer: "annotations",
            });
          });
          hitBox = { x: bx, y: by, w: cardW, h: cardH };
        }
      });

      if (hitBox) {
        const clickVal = hasTimeDomain && Number.isFinite(co.t) ? co.t : r1(a);
        scene.hit({
          id: "callout_" + (co.id || idx),
          shape: "rect",
          x: hitBox.x,
          y: hitBox.y,
          w: hitBox.w,
          h: hitBox.h,
          rx: 3,
          title: (co.time ? co.time + " · " : "") + (co.title || "Annotation"),
          subtitle: co.sub || "",
          badges: co.badges || [co.time || "Milestone"].filter(Boolean),
          note: co.note || co.sub || "",
          color: col,
          meta: { clickPatch: { step: clickVal }, priority: near ? "active" : "dim" },
        });
      }
    });

    // Optional centered italicized epigraph directly under the mandala
    if (layout.epigraph) {
      const eFit = fitText(layout.epigraph, divX - frame.leftX - 16, 9.3, 8.0, { italic: true });
      scene.text(eFit.text, (frame.leftX + divX) * 0.5, frame.bottomY - 3, {
        size: eFit.size,
        italic: true,
        fill: T.muted,
        anchor: "middle",
        layer: "annotations",
      });
    }

    // =========================================================================
    // 10. RIGHT-HAND ANALYTICAL SIDEBAR PANELS + LEGEND
    // =========================================================================
    const sidebarDyn = {
      isDynamic,
      handDeg,
      handT,
      handLabel,
      untieActive,
      isDoublesMode,
      trackSet,
      activeBridges,
      activeNodes,
      activeChords,
      isClosed,
      angDist,
      halfW,
    };

    const panels = [];
    if (Array.isArray(spec.panels)) {
      for (const p of spec.panels) panels.push(p);
    }
    if (spec.legend) {
      panels.push({ type: "legend", ...spec.legend });
    }

    if (panels.length) {
      const sbTop = frame.topY + 4;
      const sbBot = frame.bottomY - 2;
      const sbTotalH = sbBot - sbTop;
      const gap = panels.length >= 4 ? 8 : 10;
      const availH = sbTotalH - gap * (panels.length - 1);

      const weights = panels.map((p) => {
        if (Number.isFinite(p.heightWeight) && p.heightWeight > 0) return p.heightWeight;
        if (p.type === "numbered-list") return Math.max(1.2, (p.items?.length || 4) * 0.48);
        if (p.type === "comparison-table") return Math.max(1.5, (p.rows?.length || 4) * 0.58);
        if (p.type === "split-card") return 1.65;
        if (p.type === "stage-chain") return 1.45;
        if (p.type === "legend") return 1.85;
        return 1.4;
      });
      const wSum = weights.reduce((a, b) => a + b, 0) || 1;
      let curY = sbTop;

      panels.forEach((panel, pIdx) => {
        const ph = pIdx === panels.length - 1 ? Math.max(60, sbBot - curY) : Math.round((availH * weights[pIdx]) / wSum);
        renderSidebarPanel(scene, panel, sx, curY, sw, ph, T, tracks, dialBg, pIdx, sidebarDyn);
        curY += ph + gap;
      });
    }

    // =========================================================================
    // 11. LIVE ROTATING HOROLOGICAL DIAL HAND & 120-DEG TRIQUETRA LOCKS (HUD)
    // =========================================================================
    if (handDeg !== null && !untieActive) {
      const handCol = T.ink ? T.pen : T.dark ? T.highlight : T.trim;
      if (hasTriquetraLocks) {
        // 120-degree triquetra companion locks + inscribed golden resonance triangle
        const triPts = [
          polar(cx, cy, rCore, handDeg),
          polar(cx, cy, rCore, companionDegs[0]),
          polar(cx, cy, rCore, companionDegs[1]),
        ];
        scene.poly(triPts, {
          fill: "none",
          stroke: handCol,
          sw: 1.2,
          dash: [4, 2.5],
          opacity: 0.72,
          layer: "hud",
        });
        for (const cDeg of companionDegs) {
          const cIn = polar(cx, cy, rCore, cDeg);
          const cOut = polar(cx, cy, rBezelOut + 4, cDeg);
          scene.line(cIn[0], cIn[1], cOut[0], cOut[1], {
            stroke: handCol,
            sw: 1.35,
            dash: [4, 3],
            opacity: 0.78,
            layer: "hud",
          });
          scene.circle(cOut[0], cOut[1], 3.4, { fill: dialBg, stroke: handCol, sw: 1.3, layer: "hud" });
        }
      }
      emitDialHand(scene, cx, cy, rCore, rBezelOut, handDeg, T, {
        halfW,
        rBezelIn,
        closed: isClosed,
        label: handLabel,
        color: handCol,
        maxX: divX - 8,
      });
    }

    // Build live telemetry readout & exact dial calibration metadata
    let readout = null;
    if (isDynamic) {
      let title = "";
      let subtitle = "";
      if (untieActive) {
        title = centerSpec.title ? `${centerSpec.title} · KNOT UNTIED` : "ORIGIN CORE ISOLATED";
        subtitle = centerSpec.subtitle || "Erased loop tracks faded; unsplit Origin core highlighted";
      } else if (handDeg !== null) {
        title = handLabel || `${Math.round(handDeg)}°`;
        subtitle = [
          activePhaseObj?.label || "",
          activeBridges.length ? `${activeBridges.length} bridge(s)` : "",
          activeChords.length ? `${activeChords.length} chord(s)` : "",
          terminatedStates.some((t) => t.state === "ghost") ? "Septimus: Ghost Arc" : "",
        ]
          .filter(Boolean)
          .join(" · ");
      } else if (trackSet.size > 0) {
        title = Array.from(trackSet)
          .map((id) => trackMap[id]?.shortLabel || trackMap[id]?.name || id)
          .join(" + ");
        subtitle = `${trackSet.size} of ${tracks.length} concentric tracks isolated`;
      } else if (isChordsMode) {
        title = mode === "tunnels" ? "MEMORY TUNNELS & CHORDS" : "CHORDS & CAUSAL BRIDGES";
        subtitle = `${(spec.chords || []).length} chords · ${(spec.bridges || []).length} radial bridges spotlighted`;
      } else {
        title = "CHORDS HIDDEN";
        subtitle = "Concentric track view";
      }

      readout = {
        title,
        subtitle,
        mode: untieActive ? "untie" : isChordsMode ? mode : isDoublesMode ? "doubles" : "all",
        handDeg: handDeg !== null ? r2(handDeg) : null,
        handT: handT !== null ? r1(handT) : null,
        timeLabel: handLabel,
        phaseLabel: activePhaseObj?.label || "",
        companionDegs: companionDegs.map(r2),
        isolatedTracks: Array.from(trackSet),
        activeNodes: activeNodes.map((n) => ({ id: n.id, track: n.track, label: n.label })),
        activeBridges: activeBridges.map((b) => ({ id: b.id, name: b.name, timeLabel: b.timeLabel })),
        activeChords: activeChords.map((ch) => ({ id: ch.id, title: ch.title || ch.label })),
        terminatedStates,
        metrics: [
          ...(handLabel ? [{ label: isClosed ? "Meridian" : "Time", value: handLabel }] : []),
          { label: "Nodes", value: `${activeNodes.length}` },
          ...(activeBridges.length ? [{ label: "Bridges", value: `${activeBridges.length}` }] : []),
          ...(hasTriquetraLocks ? [{ label: "Locks", value: "+/-120 deg Triquetra" }] : []),
        ],
      };
    }

    setSceneMeta(scene, {
      dynamicActive: isDynamic,
      readout,
      geometry: {
        archetype: "mandala",
        kind: "mandala",
        cx: r2(cx),
        cy: r2(cy),
        rInner: r2(rCore),
        rOuter: r2(rBezelOut),
        rCore: r2(rCore),
        rBezelIn: r2(rBezelIn),
        rBezelOut: r2(rBezelOut),
        closed: isClosed,
        startAngle: r2(startDeg),
        startDeg: r2(startDeg),
        endDeg: r2(endDeg),
        sweep: r2(isClosed ? 360 : endDeg - startDeg),
        t0: hasTimeDomain ? dial.t0 : null,
        t1: hasTimeDomain ? dial.t1 : null,
        stops: dialStops,
      },
    });
  }

  function renderPanelChrome(scene, x, y, w, h, title, tag, accentHex, T, subtle) {
    const hc = panelHeaderColors(accentHex, T, subtle);
    const hdrH = h < 175 ? 23 : 25;
    scene.rect(x, y, w, h, {
      rx: 3,
      fill: T.panel,
      stroke: hc.border,
      sw: 1.05,
      layer: "bands",
    });
    scene.rect(x, y, w, hdrH, {
      rx: 2.5,
      fill: hc.bg,
      layer: "bands",
    });
    // Square off bottom corners of header strip
    scene.rect(x, y + hdrH - 4, w, 4, {
      fill: hc.bg,
      layer: "bands",
    });
    if (subtle) {
      scene.line(x, y + hdrH, x + w, y + hdrH, {
        stroke: hc.border,
        sw: 0.85,
        layer: "ornaments",
      });
    }
    const tagStr = (tag || "").toUpperCase();
    const tagW = tagStr ? estWidth(tagStr, 8.6, { ls: 1.1 }) + 14 : 0;
    const tFit = fitText((title || "").toUpperCase(), w - 26 - tagW, 10.4, 8.6, { ls: 1.25 });
    scene.text(tFit.text, x + 12, y + hdrH * 0.5 + 0.5, {
      size: tFit.size,
      ls: 1.2,
      fill: hc.title,
      anchor: "start",
      baseline: "middle",
      layer: "titles",
    });
    if (tagStr) {
      scene.text(tagStr, x + w - 12, y + hdrH * 0.5 + 0.5, {
        size: 8.6,
        ls: 1.1,
        fill: hc.tag,
        anchor: "end",
        baseline: "middle",
        layer: "titles",
      });
    }
    return hdrH;
  }

  function renderSidebarPanel(scene, panel, sx, py, sw, ph, T, tracks, dialBg, pIdx, dyn) {
    const type = panel.type || "numbered-list";
    const subtle = type === "legend" || !!panel.subtleHeader;
    const isDyn = Boolean(dyn && dyn.isDynamic);
    const panelAlpha =
      !isDyn
        ? 1
        : dyn.untieActive
          ? type === "stage-chain" || type === "legend"
            ? 1
            : 0.28
          : dyn.isDoublesMode
            ? type === "comparison-table" || type === "legend"
              ? 1
              : 0.34
            : 1;

    const hdrH = renderPanelChrome(scene, sx, py, sw, ph, panel.title, panel.tag, panel.accent, T, subtle);
    const bodyY = py + hdrH;
    const bodyH = Math.max(24, ph - hdrH);

    const activeBridgeNums = isDyn ? new Set((dyn.activeBridges || []).map((b) => String(b.num))) : null;
    const handYearStr = isDyn && dyn.isClosed && dyn.handLabel ? (/\b(18|19|20)\d{2}\b/.exec(dyn.handLabel)?.[0] || "") : "";
    const handHour24 = isDyn && !dyn.isClosed && dyn.handT !== null ? String(Math.floor(((Math.round(dyn.handT) % 1440) + 1440) % 1440 / 60)).padStart(2, "0") : "";

    if (type === "numbered-list") {
      const items = Array.isArray(panel.items) ? panel.items : [];
      if (!items.length) return;
      const padTop = 6;
      const padBot = 5;
      const rowH = (bodyH - padTop - padBot) / items.length;
      const compact = rowH < 44;
      const badgeCol = resolveColor(panel.badgeColor || panel.accent, T, "stroke", T.accent2);

      items.forEach((it, idx) => {
        const ry = bodyY + padTop + idx * rowH;
        let rowAlpha = panelAlpha;
        let rowSpot = false;
        if (isDyn && dyn.handDeg !== null && !dyn.untieActive) {
          const numStr = String(it.num ?? idx + 1);
          const metaStr = String(it.meta || it.timeLabel || "");
          const hitBridge = activeBridgeNums && activeBridgeNums.size > 0 && activeBridgeNums.has(numStr);
          const hitYear = handYearStr && metaStr.includes(handYearStr);
          if (hitBridge || hitYear) {
            rowSpot = true;
            rowAlpha = 1;
          } else if ((activeBridgeNums && activeBridgeNums.size > 0) || handYearStr) {
            rowAlpha = Math.min(rowAlpha, 0.38);
          }
        }

        withAlpha(scene, rowAlpha, () => {
          if (idx > 0) {
            scene.line(sx + 10, ry - 2.5, sx + sw - 10, ry - 2.5, {
              stroke: T.border,
              sw: 0.6,
              opacity: 0.72,
              layer: "grid",
            });
          }
          const iCol = it.color ? resolveColor(it.color, T, "stroke", badgeCol) : badgeCol;
          if (rowSpot) {
            scene.rect(sx + 5, ry - 1, sw - 10, Math.max(18, rowH - 2), {
              rx: 2.5,
              fill: iCol,
              fillOp: T.ink ? 0.06 : 0.12,
              stroke: T.ink ? T.pen : T.highlight,
              sw: 1.0,
              layer: "hud",
            });
          }
          const medR = compact ? 7.6 : 9.0;
          const medY = compact ? ry + rowH * 0.45 : ry + 15.5;
          drawNumberMedallion(scene, sx + 21, medY, it.num ?? idx + 1, medR, iCol, contrastText(iCol, T), null, "nodes");

          const tx = sx + 37;
          const metaStr = it.meta || it.timeLabel || "";
          const metaW = metaStr ? estWidth(metaStr, 9.0, {}) + 10 : 0;
          const titleMaxW = sw - 48 - metaW;
          const tFit = fitText(it.name || it.title || "", titleMaxW, compact ? 10.0 : 10.8, 8.6, {});
          const line1Y = compact ? ry + 11.5 : ry + 13.0;
          scene.text(tFit.text, tx, line1Y, { size: tFit.size, fill: T.pen, anchor: "start", layer: "labels" });
          if (metaStr) {
            scene.text(metaStr, sx + sw - 12, line1Y, { size: 9.0, fill: T.trim, anchor: "end", layer: "labels" });
          }

          if (compact) {
            const detailStr = it.detail || it.chain || "";
            const maxL = rowH >= 36 ? 2 : 1;
            const lines = wrapText(detailStr, (sw - 50) * 0.92, 9.0, { italic: true, maxLines: maxL });
            lines.forEach((ln, li) => {
              scene.text(ln, tx, line1Y + 11.6 + li * 10.4, {
                size: 9.0,
                italic: true,
                fill: T.muted,
                anchor: "start",
                layer: "labels",
              });
            });
          } else {
            let nextY = line1Y + 14.2;
            if (it.chain || it.handoff) {
              drawChainText(scene, it.chain || it.handoff, tx, nextY, sw - 50, 9.4, iCol, "labels");
              nextY += 13.6;
            }
            if (it.detail) {
              const availLines = Math.max(1, Math.min(2, Math.floor((ry + rowH - nextY + 6) / 11.2)));
              const lines = wrapText(it.detail, (sw - 50) * 0.92, 9.1, { italic: true, maxLines: availLines });
              lines.forEach((ln, li) => {
                scene.text(ln, tx, nextY + li * 11.2, {
                  size: 9.1,
                  italic: true,
                  fill: T.muted,
                  anchor: "start",
                  layer: "labels",
                });
              });
            }
          }
        });

        const metaStrHit = it.meta || it.timeLabel || "";
        const iColHit = it.color ? resolveColor(it.color, T, "stroke", badgeCol) : badgeCol;
        scene.hit({
          id: "panel_" + pIdx + "_row_" + idx,
          shape: "rect",
          x: sx + 4,
          y: ry - 1,
          w: sw - 8,
          h: Math.max(18, rowH - 2),
          rx: 3,
          title: (it.num !== undefined ? it.num + ". " : "") + (it.name || it.title || ""),
          subtitle: metaStrHit || it.chain || it.handoff || "",
          badges: [panel.tag || panel.title].filter(Boolean),
          note: it.note || it.detail || "",
          color: iColHit,
        });
      });
    } else if (type === "comparison-table") {
      const cols = Array.isArray(panel.columns) ? panel.columns : [];
      const rows = Array.isArray(panel.rows) ? panel.rows : [];
      if (!cols.length || !rows.length) return;
      const stripH = 21;
      const stripBg = T.ink ? "#f2f2f2" : T.dark ? colorMix(T.panelAlt, T.paper, 0.25) : T.panelAlt;
      withAlpha(scene, panelAlpha, () => {
        scene.rect(sx + 1, bodyY, sw - 2, stripH, { fill: stripBg, layer: "bands" });
        scene.line(sx + 1, bodyY + stripH, sx + sw - 1, bodyY + stripH, { stroke: T.border, sw: 0.8, layer: "grid" });
      });

      const cWeights = cols.map((col) => num(col.weight, 1));
      const cwSum = cWeights.reduce((a, b) => a + b, 0) || 1;
      const colRects = [];
      let cxPos = sx;
      cols.forEach((col, ci) => {
        const cw = ci === cols.length - 1 ? sx + sw - cxPos : Math.round((sw * cWeights[ci]) / cwSum);
        const colFill = col.color ? resolveColor(col.color, T, "text", T.pen) : T.pen;
        colRects.push({ x: cxPos, w: cw, key: col.key, color: colFill });
        withAlpha(scene, panelAlpha, () => {
          if (ci > 0) {
            scene.line(cxPos, bodyY, cxPos, py + ph - 1, {
              stroke: T.border,
              sw: 0.6,
              opacity: 0.72,
              layer: "grid",
            });
          }
          const hFit = fitText((col.label || "").toUpperCase(), cw - 12, 8.8, 7.6, { ls: 0.85 });
          scene.text(hFit.text, cxPos + 8, bodyY + stripH * 0.5 + 0.5, {
            size: hFit.size,
            ls: 0.8,
            fill: colFill,
            anchor: "start",
            baseline: "middle",
            layer: "titles",
          });
        });
        cxPos += cw;
      });

      const tableTop = bodyY + stripH + 4;
      const rowH = (py + ph - 4 - tableTop) / rows.length;
      rows.forEach((row, rIdx) => {
        const ry = tableTop + rIdx * rowH;
        let rAlpha = panelAlpha;
        let rSpot = false;
        if (isDyn && handHour24 && row.meta) {
          const matchesHour = String(row.meta).includes(handHour24 + ":") || (handHour24 === "12" && String(row.meta).includes("12:00"));
          if (matchesHour) {
            rSpot = true;
            rAlpha = 1;
          } else if (dyn.handDeg !== null) {
            rAlpha = Math.min(rAlpha, 0.44);
          }
        }
        withAlpha(scene, rAlpha, () => {
          if (rIdx > 0) {
            scene.line(sx + 8, ry - 2.5, sx + sw - 8, ry - 2.5, {
              stroke: T.border,
              sw: 0.6,
              opacity: 0.7,
              layer: "grid",
            });
          }
          if (rSpot) {
            scene.rect(sx + 4, ry - 1, sw - 8, Math.max(20, rowH - 2), {
              rx: 2.5,
              fill: T.highlight,
              fillOp: T.ink ? 0.06 : 0.12,
              stroke: T.ink ? T.pen : T.highlight,
              sw: 1.0,
              layer: "hud",
            });
          }
          colRects.forEach((cr, ci) => {
            const val = row[cr.key];
            if (ci === 0) {
              const mLines = wrapText(val || "", cr.w - 14, 9.8, { maxLines: 2 });
              mLines.forEach((ln, li) => {
                scene.text(ln, cr.x + 8, ry + 11.5 + li * 11.5, {
                  size: 9.8,
                  fill: T.pen,
                  anchor: "start",
                  layer: "labels",
                });
              });
              if (row.meta) {
                const mFit = fitText(row.meta, cr.w - 14, 8.8, 7.8, {});
                scene.text(mFit.text, cr.x + 8, ry + 11.5 + mLines.length * 11.5 + 1.5, {
                  size: mFit.size,
                  fill: T.trim,
                  anchor: "start",
                  layer: "labels",
                });
              }
            } else {
              const maxLines = Math.max(2, Math.min(4, Math.floor((rowH - 4) / 11.5)));
              const cLines = wrapText(val || "", (cr.w - 16) * 0.90, 9.1, { maxLines });
              cLines.forEach((ln, li) => {
                scene.text(ln, cr.x + 8, ry + 11.5 + li * 11.6, {
                  size: 9.1,
                  fill: cr.color,
                  anchor: "start",
                  layer: "labels",
                });
              });
            }
          });
        });
        scene.hit({
          id: "panel_" + pIdx + "_cmp_" + rIdx,
          shape: "rect",
          x: sx + 4,
          y: ry - 1,
          w: sw - 8,
          h: Math.max(20, rowH - 2),
          rx: 3,
          title: row[colRects[0].key] || "Comparison Row",
          subtitle: row.meta || panel.title,
          badges: [panel.tag || "Mirror"].filter(Boolean),
          note: row.note || colRects.slice(1).map((cr) => row[cr.key]).filter(Boolean).join(" / "),
          color: resolveColor(panel.accent, T, "stroke", T.accent),
        });
      });
    } else if (type === "split-card") {
      const pad = 10;
      const triggerLines = wrapText(panel.trigger || "", (sw - pad * 2 - 14) * 0.92, 9.1, { italic: true, maxLines: 2 });
      const trigH = Math.max(28, 12 + triggerLines.length * 11.2);
      const trigY = bodyY + 6;
      const accCol = resolveColor(panel.accent, T, "stroke", T.highlight);
      const splitNear = isDyn && dyn.handDeg !== null && !dyn.untieActive && dyn.angDist(150, dyn.handDeg) <= dyn.halfW;
      const spAlpha = isDyn && dyn.untieActive ? 0.25 : isDyn && dyn.handDeg !== null ? (splitNear ? 1 : 0.42) : panelAlpha;

      withAlpha(scene, spAlpha, () => {
        scene.rect(sx + pad, trigY, sw - pad * 2, trigH, {
          rx: 3,
          fill: T.ink ? "#f4f4f4" : T.dark ? colorMix(T.panelAlt, accCol, 0.16) : T.panelAlt,
          stroke: splitNear ? (T.ink ? T.pen : T.highlight) : T.border,
          sw: splitNear ? 1.4 : 0.8,
          layer: "bands",
        });
        triggerLines.forEach((ln, li) => {
          scene.text(ln, sx + sw * 0.5, trigY + 13 + li * 11.2, {
            size: 9.2,
            italic: true,
            fill: T.pen,
            anchor: "middle",
            layer: "labels",
          });
        });
      });

      const branches = Array.isArray(panel.branches) ? panel.branches : [];
      if (branches.length) {
        const branchGap = 8;
        const forkH = 14;
        const brY = trigY + trigH + forkH;
        const footerH = panel.footnote ? 20 : 6;
        const brH = Math.max(48, py + ph - footerH - brY);
        const brW = (sw - pad * 2 - branchGap * (branches.length - 1)) / branches.length;
        const originX = sx + sw * 0.5;
        const originY = trigY + trigH;

        branches.forEach((br, bi) => {
          const bx = sx + pad + bi * (brW + branchGap);
          const bCol = resolveColor(br.color, T, "stroke", bi === 0 ? T.accent : T.accent2);
          const midX = bx + brW * 0.5;
          withAlpha(scene, spAlpha, () => {
            scene.path(`M${r2(originX)} ${r2(originY)} Q${r2(originX)} ${r2(originY + forkH * 0.6)} ${r2(midX)} ${r2(brY - 3)}`, {
              fill: "none",
              stroke: bCol,
              sw: 1.4,
              dash: br.dashed ? [3, 2] : undefined,
              layer: "links",
            });
            scene.arrow(midX, brY - 1, Math.PI * 0.5, { len: 5.5, halfW: 2.8, fill: bCol, layer: "links" });

            scene.rect(bx, brY, brW, brH, {
              rx: 3,
              fill: T.ink ? "#ffffff" : T.dark ? colorMix(T.panel, bCol, 0.16) : T.fill(br.color || T.panel),
              stroke: bCol,
              sw: 1.0,
              layer: "bands",
            });
            scene.rect(bx, brY, brW, 3.2, { rx: 1.5, fill: bCol, layer: "bands" });

            const hFit = fitText(br.title || "", (brW - 14) * 0.92, 9.5, 8.2, {});
            scene.text(hFit.text, bx + 8, brY + 15.5, { size: hFit.size, fill: T.ink ? "#121212" : bCol, anchor: "start", layer: "titles" });
            const maxL = Math.max(2, Math.min(5, Math.floor((brH - 22) / 11.2)));
            const dLines = wrapText(br.detail || "", (brW - 18) * 0.90, 9.0, { maxLines: maxL });
            dLines.forEach((ln, li) => {
              scene.text(ln, bx + 8, brY + 28.5 + li * 11.2, {
                size: 9.0,
                fill: T.pen,
                anchor: "start",
                layer: "labels",
              });
            });
          });
          scene.hit({
            id: "panel_" + pIdx + "_branch_" + bi,
            shape: "rect",
            x: bx,
            y: brY,
            w: brW,
            h: brH,
            rx: 3,
            title: br.title || "Branch",
            subtitle: panel.title,
            badges: [br.badge || "Superposition"].filter(Boolean),
            note: br.note || br.detail || "",
            color: bCol,
          });
        });

        if (panel.footnote) {
          withAlpha(scene, spAlpha, () => {
            const fnFit = fitText(panel.footnote, sw - pad * 2, 8.9, 7.8, { italic: true });
            scene.text(fnFit.text, sx + sw * 0.5, py + ph - 6, {
              size: fnFit.size,
              italic: true,
              fill: T.trim,
              anchor: "middle",
              layer: "annotations",
            });
          });
        }
      }
    } else if (type === "stage-chain") {
      const stages = Array.isArray(panel.stages) ? panel.stages : [];
      if (!stages.length) return;
      const pad = 9;
      const cols = stages.length >= 4 ? 2 : stages.length;
      const rows = Math.ceil(stages.length / cols);
      const colGap = 14;
      const rowGap = 9;
      const cardW = (sw - pad * 2 - colGap * (cols - 1)) / cols;
      const cardH = (bodyH - pad * 2 - rowGap * (rows - 1)) / rows;

      stages.forEach((st, si) => {
        const rr = Math.floor(si / cols);
        const cc = si % cols;
        const bx = sx + pad + cc * (cardW + colGap);
        const by = bodyY + pad + rr * (cardH + rowGap);
        const sCol = resolveColor(st.color || panel.accent, T, "stroke", T.accent3);
        const stMatch = isDyn && handYearStr && (String(st.title || "").includes(handYearStr) || String(st.detail || "").includes(handYearStr));
        const stAlpha = isDyn && dyn.untieActive ? 1 : isDyn && handYearStr ? (stMatch ? 1 : 0.42) : panelAlpha;

        withAlpha(scene, stAlpha, () => {
          scene.rect(bx, by, cardW, cardH, {
            rx: 3,
            fill: T.ink ? "#fafafa" : T.dark ? colorMix(T.panelAlt, sCol, 0.14) : T.fill(st.color || T.panelAlt),
            stroke: dyn?.untieActive || stMatch ? (T.ink ? T.pen : T.highlight) : sCol,
            sw: dyn?.untieActive || stMatch ? 1.55 : 0.95,
            layer: "bands",
          });
          drawNumberMedallion(scene, bx + 12, by + 13, st.num ?? si + 1, 6.8, sCol, contrastText(sCol, T), null, "nodes");
          const tFit = fitText(st.title || "", cardW - 28, 9.6, 8.2, {});
          scene.text(tFit.text, bx + 23, by + 16, { size: tFit.size, fill: T.pen, anchor: "start", layer: "titles" });

          const maxL = Math.max(1, Math.min(3, Math.floor((cardH - 22) / 10.8)));
          const lines = wrapText(st.detail || "", (cardW - 16) * 0.90, 9.0, { italic: true, maxLines: maxL });
          lines.forEach((ln, li) => {
            scene.text(ln, bx + 8, by + 29 + li * 10.8, {
              size: 9.0,
              italic: true,
              fill: T.muted,
              anchor: "start",
              layer: "labels",
            });
          });

          if (cc < cols - 1 && si + 1 < stages.length) {
            const ax0 = bx + cardW + 2;
            const ax1 = bx + cardW + colGap - 2;
            const ay = by + cardH * 0.5;
            scene.line(ax0, ay, ax1 - 3, ay, { stroke: sCol, sw: 1.4, layer: "links" });
            scene.arrow(ax1, ay, 0, { len: 5.0, halfW: 2.6, fill: sCol, layer: "links" });
          } else if (cc === cols - 1 && si + 1 < stages.length) {
            const midY = by + cardH + rowGap * 0.5;
            const nextBx = sx + pad + cardW * 0.5;
            const curBx = bx + cardW * 0.5;
            scene.path(`M${r2(curBx)} ${r2(by + cardH)} L${r2(curBx)} ${r2(midY)} L${r2(nextBx)} ${r2(midY)} L${r2(nextBx)} ${r2(by + cardH + rowGap - 2)}`, {
              fill: "none",
              stroke: T.border,
              sw: 1.1,
              dash: [3, 2.2],
              layer: "links",
            });
            scene.arrow(nextBx, by + cardH + rowGap - 1, Math.PI * 0.5, { len: 4.5, halfW: 2.3, fill: sCol, layer: "links" });
          }
        });

        scene.hit({
          id: "panel_" + pIdx + "_stage_" + si,
          shape: "rect",
          x: bx,
          y: by,
          w: cardW,
          h: cardH,
          rx: 3,
          title: (st.num ?? si + 1) + ". " + (st.title || "Stage"),
          subtitle: panel.title,
          badges: [st.badge || "Untying"].filter(Boolean),
          note: st.note || st.detail || "",
          color: sCol,
        });
      });
    } else if (type === "legend") {
      const colophonH = panel.colophon ? 20 : 4;
      const contentH = Math.max(40, bodyH - colophonH);
      const midX = sx + Math.round(sw * 0.48);

      scene.text((panel.tracksHeading || "CONCENTRIC RINGS").toUpperCase(), sx + 12, bodyY + 14, {
        size: 8.6,
        ls: 0.9,
        fill: T.muted,
        anchor: "start",
        layer: "legend",
      });
      scene.text((panel.encodingsHeading || "SIGNALS & CHORDS").toUpperCase(), midX + 10, bodyY + 14, {
        size: 8.6,
        ls: 0.9,
        fill: T.muted,
        anchor: "start",
        layer: "legend",
      });
      scene.line(midX, bodyY + 6, midX, bodyY + contentH - 4, {
        stroke: T.border,
        sw: 0.65,
        layer: "legend",
      });

      const listTop = bodyY + 24;
      const listH = Math.max(20, contentH - 28);
      const legTracks = Array.isArray(panel.tracks) ? panel.tracks : tracks;
      const trStep = legTracks.length ? listH / legTracks.length : 24;
      legTracks.forEach((tr, idx) => {
        const ty = listTop + idx * trStep + trStep * 0.44;
        const col = trackColor(tr, idx, T);
        const legA = isDyn && dyn.trackSet && dyn.trackSet.size > 0 && !dyn.trackSet.has(tr.id) ? 0.22 : 1;
        withAlpha(scene, legA, () => {
          scene.line(sx + 12, ty, sx + 30, ty, { stroke: col, sw: 3.4, cap: "round", layer: "legend" });
          scene.circle(sx + 21, ty, 3.0, { fill: col, stroke: dialBg, sw: 0.9, layer: "legend" });
          const nameW = midX - (sx + 38) - 4;
          const nf = fitText((idx + 1) + ". " + (tr.shortLabel || tr.name), nameW, 9.4, 8.2, {});
          scene.text(nf.text, sx + 37, ty - 1.0, { size: nf.size, fill: T.pen, anchor: "start", layer: "legend" });
          if (tr.role) {
            drawChainText(scene, tr.role, sx + 37, ty + 9.8, nameW, 8.6, T.muted, "legend", { italic: true });
          }
        });
      });

      const encs = Array.isArray(panel.encodings) ? panel.encodings : [];
      const enStep = encs.length ? listH / encs.length : 24;
      encs.forEach((enc, idx) => {
        const ey = listTop + idx * enStep + enStep * 0.44;
        drawLegendGlyph(scene, enc, midX + 10, ey, T, dialBg);
        const encW = sx + sw - (midX + 38) - 8;
        const lf = fitText(enc.label || "", encW, 9.4, 8.2, {});
        scene.text(lf.text, midX + 38, ey - 1.0, { size: lf.size, fill: T.pen, anchor: "start", layer: "legend" });
        if (enc.sub) {
          const sf = fitText(enc.sub, encW, 8.8, 7.8, { italic: true });
          scene.text(sf.text, midX + 38, ey + 9.8, { size: sf.size, italic: true, fill: T.muted, anchor: "start", layer: "legend" });
        }
      });

      if (panel.colophon) {
        scene.line(sx + 10, py + ph - 19, sx + sw - 10, py + ph - 19, {
          stroke: T.border,
          sw: 0.6,
          layer: "legend",
        });
        const cf = fitText(panel.colophon, sw - 20, 8.6, 7.6, { ls: 0.25 });
        scene.text(cf.text, sx + sw * 0.5, py + ph - 6.5, {
          size: cf.size,
          ls: 0.25,
          fill: T.muted,
          anchor: "middle",
          layer: "legend",
        });
      }
    }
  }

  registry.register("mandala", buildMandala);
})(
  typeof module !== "undefined" ? require("./diagram-00-scene").AtlasScene : AtlasScene,
  typeof module !== "undefined" ? require("./diagram-00-scene").AtlasDiagramRegistry : AtlasDiagramRegistry,
);
