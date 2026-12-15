// Mythograph v3 Diagram Archetype #6: `phase-space`
// Data-driven 2D scientific phase-space plot + right analytical dossier sidebar + bottom synchronized scale strip.
// Renders identically in SVG and HiDPI Canvas2D across Obsidian, Folio, and Ink themes via AtlasScene.
(() => {
  const mod = typeof module !== "undefined" ? require("./diagram-00-scene") : null;
  const sceneMod = mod ? mod.AtlasScene : AtlasScene;
  const registry = mod ? mod.AtlasDiagramRegistry : AtlasDiagramRegistry;

  const {
    num,
    r1,
    r2,
    polar,
    theme,
    estWidth,
    wrapText,
    fitText,
    drawPlateChrome,
  } = sceneMod;

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, num(v, lo)));

  // Resolve semantic tones ("cyan", "gold", "coral", "emerald", "violet", "slate") or raw hex through AtlasScene theme
  function resolveColor(T, toneOrHex, role = "accent") {
    if (!toneOrHex) return role === "muted" ? T.muted : T.accent2;
    const s = String(toneOrHex).trim();
    if (s.startsWith("#")) return T.adapt(s, role);
    const k = s.toLowerCase();
    let base = T.accent2;
    if (k === "cyan" || k === "blue" || k === "teal") base = T.accent2;
    else if (k === "gold" || k === "amber" || k === "trim" || k === "yellow") base = T.dark ? T.highlight : T.trim;
    else if (k === "coral" || k === "crimson" || k === "red" || k === "danger") base = T.accent;
    else if (k === "emerald" || k === "green" || k === "bio" || k === "safe") base = T.accent3;
    else if (k === "violet" || k === "purple" || k === "cosmic") base = T.accent4;
    else if (k === "slate" || k === "muted" || k === "neutral") base = T.muted;
    else if (k === "pen" || k === "ink") base = T.pen;
    if (T.ink) {
      if (role === "fill") return "#f6f6f6";
      if (role === "tint") return "#ececec";
      if (role === "text") return "#121212";
      if (role === "muted") return "#4c4c4c";
      if (k === "coral" || k === "crimson" || k === "red" || k === "danger") return "#121212";
      if (k === "gold" || k === "amber" || k === "trim") return "#242424";
      if (k === "cyan" || k === "blue") return "#343434";
      if (k === "emerald" || k === "green") return "#444444";
      if (k === "violet" || k === "purple") return "#545454";
      return "#303030";
    }
    if (role === "fill") return T.mix(T.panel, base, T.dark ? 0.17 : 0.11);
    if (role === "tint") return T.mix(T.panelAlt, base, T.dark ? 0.28 : 0.2);
    if (role === "text") return T.adapt(base, "text");
    return T.adapt(base, role);
  }

  // Smooth Catmull-Rom spline -> cubic Bezier SVG path string
  function smoothPath(pts, tension = 0.48) {
    if (!Array.isArray(pts) || !pts.length) return "";
    if (pts.length === 1) return `M${r2(pts[0][0])} ${r2(pts[0][1])}`;
    if (pts.length === 2) return `M${r2(pts[0][0])} ${r2(pts[0][1])} L${r2(pts[1][0])} ${r2(pts[1][1])}`;
    let d = `M${r2(pts[0][0])} ${r2(pts[0][1])}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const k = (tension * 2) / 6;
      const cp1x = p1[0] + (p2[0] - p0[0]) * k;
      const cp1y = p1[1] + (p2[1] - p0[1]) * k;
      const cp2x = p2[0] - (p3[0] - p1[0]) * k;
      const cp2y = p2[1] - (p3[1] - p1[1]) * k;
      d += ` C${r2(cp1x)} ${r2(cp1y)} ${r2(cp2x)} ${r2(cp2y)} ${r2(p2[0])} ${r2(p2[1])}`;
    }
    return d;
  }

  function parseDash(dash) {
    if (Array.isArray(dash) && dash.length) return dash.map((v) => Math.max(0.5, num(v, 3)));
    if (dash === "dashed" || dash === true) return [6, 4];
    if (dash === "dotted") return [2.2, 3.2];
    if (dash === "long") return [10, 5];
    return null;
  }

  // Draw crisp framed panel chrome with non-overlapping header title & right italic tag
  function drawPanel(scene, T, x, y, w, h, title, rightTag, headerH = 28) {
    const panelBg = T.dark ? T.mix(T.panel, "#0a131c", 0.35) : T.ink ? "#ffffff" : T.panel;
    const headerBg = T.dark ? T.mix(T.panelAlt, T.accent2, 0.08) : T.ink ? "#f4f4f4" : T.panelAlt;
    const borderCol = T.dark ? T.mix(T.border, T.accent2, 0.2) : T.ink ? "#222222" : T.border;

    scene.rect(x, y, w, h, {
      rx: 2.5,
      fill: panelBg,
      stroke: borderCol,
      sw: T.ink ? 1.15 : 0.95,
      strokeOp: T.dark ? 0.72 : 0.85,
      layer: "bg",
    });
    scene.rect(x + 0.5, y + 0.5, w - 1, headerH - 0.5, {
      rx: 2,
      fill: headerBg,
      layer: "bg",
    });
    scene.rect(x + 1, y + 1, 3.5, headerH - 1.5, {
      fill: T.trim,
      opacity: 0.92,
      layer: "ornaments",
    });
    scene.line(x, y + headerH, x + w, y + headerH, {
      stroke: T.trim,
      sw: 0.85,
      opacity: T.ink ? 0.75 : 0.58,
      layer: "ornaments",
    });

    const titleStr = String(title || "").toUpperCase();
    const tagStr = String(rightTag || "");
    const availW = w - 26;
    const maxTagW = tagStr ? Math.min(availW * 0.42, estWidth(tagStr, 9.2, { italic: true, ls: 0.4 }) + 6) : 0;
    const maxTitleW = availW - maxTagW - (tagStr ? 14 : 0);

    if (titleStr) {
      const ft = fitText(titleStr, Math.max(80, maxTitleW), 11.2, 8.6, { ls: 1.0 });
      scene.text(ft.text, x + 13, y + headerH * 0.5 + ft.size * 0.34, {
        size: ft.size,
        weight: 700,
        ls: 1.0,
        fill: T.pen,
        anchor: "start",
        layer: "titles",
      });
    }
    if (tagStr) {
      const fr = fitText(tagStr, Math.max(60, maxTagW), 9.2, 7.6, { italic: true, ls: 0.35 });
      scene.text(fr.text, x + w - 11, y + headerH * 0.5 + fr.size * 0.34, {
        size: fr.size,
        weight: 700,
        italic: true,
        ls: 0.35,
        fill: T.ink ? T.muted : T.trim,
        anchor: "end",
        layer: "titles",
      });
    }
    return { panelBg, headerBg, borderCol };
  }

  // Pure inline vector scientific reticles by general semantic `kind` (zero story-specific IDs!)
  function drawEntityReticle(scene, x, y, r, kind, col, bgCol, T) {
    const k = String(kind || "default").toLowerCase();
    const rad = clamp(num(r, 7.5), 4.5, 16);
    const coreR = Math.max(2.4, rad * 0.46);
    const fillCore = T.ink ? "#ffffff" : bgCol;

    // Soft ambient aura (omitted in Ink mode for crisp monochrome)
    if (!T.ink && k !== "ghost" && k !== "ref") {
      scene.circle(x, y, rad + 4.8, {
        fill: col,
        fillOp: T.dark ? 0.14 : 0.1,
        layer: "nodes",
      });
    }

    if (k === "apex" || k === "radial") {
      // 9-spoke radial scientific reticle + dashed ring
      const outer = rad + 6.5;
      scene.circle(x, y, outer, {
        fill: col,
        fillOp: T.ink ? 0.05 : 0.12,
        stroke: col,
        sw: 0.95,
        dash: [3, 2],
        layer: "nodes",
      });
      for (let i = 0; i < 9; i++) {
        const a = (i * Math.PI * 2) / 9 - Math.PI / 2;
        scene.line(
          x + Math.cos(a) * (rad - 0.5),
          y + Math.sin(a) * (rad - 0.5),
          x + Math.cos(a) * (outer - 0.5),
          y + Math.sin(a) * (outer - 0.5),
          { stroke: col, sw: 1.1, opacity: 0.9, layer: "nodes" },
        );
      }
      scene.circle(x, y, rad - 0.5, { fill: fillCore, stroke: col, sw: 1.75, layer: "nodes" });
      scene.circle(x, y, coreR, { fill: T.ink ? "#121212" : col, layer: "nodes" });
      return;
    }

    if (k === "ai" || k === "diamond") {
      const d = rad + 4.5;
      scene.poly(
        [
          [x, y - d],
          [x + d, y],
          [x, y + d],
          [x - d, y],
        ],
        {
          fill: col,
          fillOp: T.ink ? 0.06 : 0.14,
          stroke: col,
          sw: 1.25,
          layer: "nodes",
        },
      );
      scene.circle(x, y, rad * 0.85, { fill: fillCore, stroke: col, sw: 1.4, layer: "nodes" });
      scene.circle(x, y, coreR * 0.9, { fill: col, layer: "nodes" });
      return;
    }

    if (k === "hive" || k === "hex") {
      const hr = rad + 3.8;
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 - Math.PI / 6;
        pts.push([x + Math.cos(a) * hr, y + Math.sin(a) * hr]);
      }
      scene.poly(pts, {
        fill: col,
        fillOp: T.ink ? 0.06 : 0.13,
        stroke: col,
        sw: 1.2,
        layer: "nodes",
      });
      scene.circle(x, y, rad * 0.82, { fill: fillCore, stroke: col, sw: 1.35, layer: "nodes" });
      scene.circle(x, y, coreR * 0.9, { fill: col, layer: "nodes" });
      return;
    }

    if (k === "cluster" || k === "quad") {
      const off = rad + 1.8;
      const sats = [
        [-off, -off * 0.65],
        [off, -off * 0.65],
        [-off, off * 0.65],
        [off, off * 0.65],
      ];
      for (const [dx, dy] of sats) {
        scene.circle(x + dx, y + dy, 2.2, { fill: col, stroke: fillCore, sw: 0.7, layer: "nodes" });
      }
      scene.circle(x, y, rad * 0.88, { fill: fillCore, stroke: col, sw: 1.5, layer: "nodes" });
      scene.circle(x, y, coreR * 0.9, { fill: col, layer: "nodes" });
      return;
    }

    if (k === "predator" || k === "double") {
      const or = rad + 3.5;
      scene.circle(x, y, or, {
        fill: col,
        fillOp: T.ink ? 0.04 : 0.1,
        stroke: col,
        sw: 1.0,
        dash: [4, 2.5],
        layer: "nodes",
      });
      scene.line(x - or - 2.5, y, x - rad - 1, y, { stroke: col, sw: 0.9, opacity: 0.8, layer: "nodes" });
      scene.line(x + rad + 1, y, x + or + 2.5, y, { stroke: col, sw: 0.9, opacity: 0.8, layer: "nodes" });
      scene.line(x, y - or - 2.5, x, y - rad - 1, { stroke: col, sw: 0.9, opacity: 0.8, layer: "nodes" });
      scene.line(x, y + rad + 1, x, y + or + 2.5, { stroke: col, sw: 0.9, opacity: 0.8, layer: "nodes" });
      scene.circle(x, y, rad * 0.9, { fill: fillCore, stroke: col, sw: 1.5, layer: "nodes" });
      scene.circle(x, y, coreR, { fill: col, layer: "nodes" });
      return;
    }

    if (k === "sanctuary" || k === "star") {
      const or = rad + 4.4;
      scene.circle(x, y, or, { fill: col, fillOp: T.ink ? 0.05 : 0.12, stroke: col, sw: 1.0, layer: "nodes" });
      // 4-point star compass ticks
      const sp = or + 3;
      scene.path(
        `M${r2(x)} ${r2(y - sp)} L${r2(x + 2.2)} ${r2(y - rad)} L${r2(x - 2.2)} ${r2(y - rad)} Z ` +
          `M${r2(x)} ${r2(y + sp)} L${r2(x + 2.2)} ${r2(y + rad)} L${r2(x - 2.2)} ${r2(y + rad)} Z ` +
          `M${r2(x - sp)} ${r2(y)} L${r2(x - rad)} ${r2(y + 2.2)} L${r2(x - rad)} ${r2(y - 2.2)} Z ` +
          `M${r2(x + sp)} ${r2(y)} L${r2(x + rad)} ${r2(y + 2.2)} L${r2(x + rad)} ${r2(y - 2.2)} Z`,
        { fill: col, opacity: 0.9, layer: "nodes" },
      );
      scene.circle(x, y, rad * 0.88, { fill: fillCore, stroke: col, sw: 1.5, layer: "nodes" });
      scene.circle(x, y, coreR, { fill: col, layer: "nodes" });
      return;
    }

    if (k === "bio" || k === "organic") {
      const or = rad + 3.2;
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        scene.circle(x + Math.cos(a) * or, y + Math.sin(a) * or, 2.1, {
          fill: col,
          fillOp: 0.78,
          layer: "nodes",
        });
      }
      scene.circle(x, y, rad * 0.88, { fill: fillCore, stroke: col, sw: 1.5, layer: "nodes" });
      scene.circle(x, y, coreR, { fill: col, layer: "nodes" });
      return;
    }

    if (k === "ghost" || k === "ref") {
      scene.circle(x, y, rad, {
        fill: col,
        fillOp: T.ink ? 0.04 : 0.1,
        stroke: col,
        sw: 1.0,
        dash: [2.2, 2.2],
        layer: "nodes",
      });
      scene.circle(x, y, Math.max(2.4, coreR * 0.85), { fill: col, layer: "nodes" });
      return;
    }

    if (k === "square" || k === "bunker") {
      const s = rad * 1.65;
      scene.rect(x - s * 0.5, y - s * 0.5, s, s, {
        rx: 1.5,
        fill: fillCore,
        stroke: col,
        sw: 1.55,
        layer: "nodes",
      });
      scene.rect(x - coreR * 0.85, y - coreR * 0.85, coreR * 1.7, coreR * 1.7, {
        fill: col,
        layer: "nodes",
      });
      return;
    }

    // Default precision circular reticle
    scene.circle(x, y, rad, { fill: fillCore, stroke: col, sw: 1.55, layer: "nodes" });
    scene.circle(x, y, coreR, { fill: col, layer: "nodes" });
  }

  // Pure inline vector geometric stage/dimension icons for bottom strip (ZERO Unicode symbols!)
  function drawStageIcon(scene, cx, cy, icon, col, bgCol, T) {
    const k = String(icon || "dot").toLowerCase();
    const box = 24;
    scene.rect(cx - box * 0.5, cy - box * 0.5, box, box, {
      rx: 3,
      fill: T.ink ? "#f5f5f5" : T.mix(bgCol, col, T.dark ? 0.18 : 0.12),
      stroke: col,
      sw: 0.9,
      strokeOp: 0.75,
      layer: "nodes",
    });

    if (k === "dim10" || k === "polytope") {
      // 10-vertex decagram star-web polytope
      const rOut = 8.4;
      const rIn = 4.2;
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI * 2) / 10 - Math.PI / 2;
        pts.push([cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut]);
      }
      scene.poly(pts, { fill: "none", stroke: col, sw: 0.9, opacity: 0.9, layer: "nodes" });
      for (let i = 0; i < 5; i++) {
        scene.line(pts[i][0], pts[i][1], pts[i + 5][0], pts[i + 5][1], {
          stroke: col,
          sw: 0.6,
          opacity: 0.55,
          layer: "nodes",
        });
      }
      scene.circle(cx, cy, rIn, { fill: bgCol, stroke: col, sw: 0.95, layer: "nodes" });
      scene.circle(cx, cy, 1.8, { fill: col, layer: "nodes" });
      return;
    }

    if (k === "dim4" || k === "ring") {
      // Tilted 4D nested hyper-rings
      scene.ellipse(cx, cy, 9.2, 4.4, {
        rotate: -24,
        fill: "none",
        stroke: col,
        sw: 1.15,
        layer: "nodes",
      });
      scene.ellipse(cx, cy, 9.2, 4.4, {
        rotate: 36,
        fill: "none",
        stroke: col,
        sw: 0.85,
        dash: [2.5, 1.8],
        opacity: 0.8,
        layer: "nodes",
      });
      scene.circle(cx, cy, 2.5, { fill: col, layer: "nodes" });
      return;
    }

    if (k === "dim3" || k === "cube") {
      // Crisp isometric 3D wireframe cube
      const r = 7.8;
      const top = [cx, cy - r];
      const ur = [cx + r * 0.86, cy - r * 0.45];
      const lr = [cx + r * 0.86, cy + r * 0.48];
      const bot = [cx, cy + r];
      const ll = [cx - r * 0.86, cy + r * 0.48];
      const ul = [cx - r * 0.86, cy - r * 0.45];
      scene.poly([top, ur, lr, bot, ll, ul], {
        fill: col,
        fillOp: T.ink ? 0.08 : 0.14,
        stroke: col,
        sw: 1.05,
        layer: "nodes",
      });
      scene.line(cx, cy, top[0], top[1], { stroke: col, sw: 0.7, dash: [2, 1.5], opacity: 0.5, layer: "nodes" });
      scene.line(cx, cy, ur[0], ur[1], { stroke: col, sw: 0.95, layer: "nodes" });
      scene.line(cx, cy, ul[0], ul[1], { stroke: col, sw: 0.95, layer: "nodes" });
      scene.line(cx, cy, bot[0], bot[1], { stroke: col, sw: 0.95, layer: "nodes" });
      return;
    }

    if (k === "dim2" || k === "plane" || k === "foil") {
      // Skewed flat 2D paper plane with collapsing grid line
      scene.poly(
        [
          [cx - 8.5, cy + 3.5],
          [cx - 3.0, cy - 4.8],
          [cx + 8.8, cy - 3.2],
          [cx + 3.4, cy + 5.2],
        ],
        {
          fill: col,
          fillOp: T.ink ? 0.12 : 0.24,
          stroke: col,
          sw: 1.2,
          layer: "nodes",
        },
      );
      scene.line(cx - 5.8, cy - 0.6, cx + 6.0, cy + 1.0, { stroke: col, sw: 0.75, opacity: 0.75, layer: "nodes" });
      scene.line(cx + 0.1, cy - 4.0, cx + 0.3, cy + 4.3, { stroke: col, sw: 0.75, opacity: 0.75, layer: "nodes" });
      return;
    }

    if (k === "dim0" || k === "singularity" || k === "crunch") {
      // Imploding concentric rings toward 0D singularity point
      scene.circle(cx, cy, 8.2, { fill: "none", stroke: col, sw: 0.8, dash: [2.2, 2.2], opacity: 0.65, layer: "nodes" });
      scene.circle(cx, cy, 5.0, { fill: "none", stroke: col, sw: 1.0, opacity: 0.85, layer: "nodes" });
      scene.circle(cx, cy, 2.2, { fill: col, layer: "nodes" });
      return;
    }

    if (k === "star" || k === "sol") {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        scene.line(cx + Math.cos(a) * 4.2, cy + Math.sin(a) * 4.2, cx + Math.cos(a) * 8.4, cy + Math.sin(a) * 8.4, {
          stroke: col,
          sw: 1.0,
          layer: "nodes",
        });
      }
      scene.circle(cx, cy, 3.6, { fill: col, layer: "nodes" });
      return;
    }

    // Fallback clean reticle badge
    scene.circle(cx, cy, 6.2, { fill: "none", stroke: col, sw: 1.1, layer: "nodes" });
    scene.circle(cx, cy, 2.6, { fill: col, layer: "nodes" });
  }

  // Pure inline vector origin emblem (solar orb / coordinate zero) for continuous ruler strips
  function drawOriginEmblem(scene, cx, cy, label, T) {
    const col = T.ink ? T.pen : T.dark ? T.highlight : T.trim;
    if (!T.ink) {
      const gid = "ps_origin_glow";
      const gUrl = scene.grad(gid, {
        kind: "radial",
        cx,
        cy,
        r: 22,
        stops: [
          { off: 0, color: col, op: T.dark ? 0.72 : 0.4 },
          { off: 0.55, color: col, op: T.dark ? 0.24 : 0.14 },
          { off: 1, color: col, op: 0 },
        ],
      });
      scene.circle(cx, cy, 22, { fill: gUrl, layer: "ornaments" });
    }
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      scene.line(cx + Math.cos(a) * 9.5, cy + Math.sin(a) * 9.5, cx + Math.cos(a) * 14.2, cy + Math.sin(a) * 14.2, {
        stroke: col,
        sw: 1.05,
        opacity: 0.85,
        layer: "ornaments",
      });
    }
    scene.circle(cx, cy, 7.6, {
      fill: T.ink ? "#ffffff" : T.mix(T.panel, col, T.dark ? 0.45 : 0.3),
      stroke: col,
      sw: 1.5,
      layer: "ornaments",
    });
    scene.circle(cx, cy, 3.2, { fill: col, layer: "ornaments" });
    if (label) {
      scene.text(String(label).toUpperCase(), cx, cy + 25, {
        size: 8.8,
        weight: 700,
        ls: 0.9,
        fill: col,
        anchor: "middle",
        layer: "labels",
      });
    }
  }

  // Closest point on label card boundary to connect leader line cleanly
  function cardAnchor(nx, ny, rect) {
    if (ny > rect.y + rect.h) return [clamp(nx, rect.x + 12, rect.x + rect.w - 12), rect.y + rect.h];
    if (ny < rect.y) return [clamp(nx, rect.x + 12, rect.x + rect.w - 12), rect.y];
    if (nx > rect.x + rect.w) return [rect.x + rect.w, clamp(ny, rect.y + 8, rect.y + rect.h - 8)];
    return [rect.x, clamp(ny, rect.y + 8, rect.y + rect.h - 8)];
  }

  // ========================== PANEL I: 2D SCIENTIFIC PHASE SPACE ==========================
  function buildPlotPanel(scene, spec, T, panel) {
    const plotTitle = spec.plotTitle || "I · PHASE SPACE";
    const plotTag = spec.plotTag || "";
    const { panelBg } = drawPanel(scene, T, panel.x, panel.y, panel.w, panel.h, plotTitle, plotTag, 28);

    const legendItems = Array.isArray(spec.legend) ? spec.legend : [];
    const hasLegend = legendItems.length > 0;
    const legendH = hasLegend ? 24 : 0;

    const px0 = panel.x + 114;
    const px1 = panel.x + panel.w - 16;
    const py0 = panel.y + 38;
    const py1 = panel.y + panel.h - legendH - 62;
    const plotW = Math.max(120, px1 - px0);
    const plotH = Math.max(120, py1 - py0);

    const X = (u) => px0 + (clamp(num(u, 50), 0, 100) / 100) * plotW;
    const Y = (v) => py1 - (clamp(num(v, 50), 0, 100) / 100) * plotH;

    const plotBg = T.dark ? "#09131c" : T.ink ? "#ffffff" : "#faf5e8";
    const gridBorder = T.dark ? T.mix(T.border, T.accent2, 0.25) : T.ink ? "#222222" : T.border;

    // Recessed plot surface
    scene.rect(px0, py0, plotW, plotH, {
      fill: plotBg,
      stroke: gridBorder,
      sw: 0.95,
      layer: "bg",
    });

    // Clip interior plot artwork strictly inside [px0..px1, py0..py1]
    scene.clipPush({ kind: "rect", x: px0, y: py0, w: plotW, h: plotH });

    const xAxis = spec.xAxis || {};
    const yAxis = spec.yAxis || {};
    const splitX = xAxis.splitX !== undefined ? clamp(num(xAxis.splitX, 50), 5, 95) : 50;
    const splitY = yAxis.splitY !== undefined ? clamp(num(yAxis.splitY, 50), 5, 95) : 50;

    // 1. Four Shaded Quadrant Zones (spec.quadrants)
    const quadrants = Array.isArray(spec.quadrants) ? spec.quadrants : [];
    const quadRects = {
      tl: [0, splitY, splitX, 100],
      tr: [splitX, splitY, 100, 100],
      bl: [0, 0, splitX, splitY],
      br: [splitX, 0, 100, splitY],
    };
    const defaultQuadPos = {
      tl: [3, 95, "start"],
      tr: [97, 95, "end"],
      bl: [3, 10, "start"],
      br: [97, 10, "end"],
    };

    quadrants.forEach((q, idx) => {
      const posKey = String(q.pos || ["tl", "tr", "bl", "br"][idx] || "bl").toLowerCase();
      const box = Array.isArray(q.rect) && q.rect.length === 4 ? q.rect : quadRects[posKey] || quadRects.bl;
      const rx = X(box[0]);
      const ry = Y(box[3]);
      const rw = Math.max(1, X(box[2]) - rx);
      const rh = Math.max(1, Y(box[1]) - ry);
      const col = resolveColor(T, q.tint || q.color || "slate", "accent");

      scene.rect(rx, ry, rw, rh, {
        fill: col,
        fillOp: T.ink ? (q.hatched ? 0.04 : 0.015) : clamp(num(q.opacity, T.dark ? 0.07 : 0.065), 0.01, 0.25),
        layer: "bands",
      });
      if (q.hatched) {
        const pid = "ps_qhatch_" + idx;
        const pUrl = scene.pattern(pid, {
          kind: "hatch",
          spacing: 10,
          angle: 42,
          color: col,
          op: T.ink ? 0.2 : T.dark ? 0.2 : 0.14,
          width: 0.85,
        });
        scene.rect(rx, ry, rw, rh, { fill: pUrl, layer: "bands" });
      }
      if (q.border) {
        scene.rect(rx + 0.5, ry + 0.5, rw - 1, rh - 1, {
          fill: "none",
          stroke: resolveColor(T, q.border === true ? q.tint || q.color : q.border, "stroke"),
          sw: 0.9,
          dash: [5, 4],
          opacity: 0.55,
          layer: "bands",
        });
      }

      // Subtle quadrant watermark label in open corner
      if (q.title) {
        const defP = defaultQuadPos[posKey] || [5, 95, "start"];
        const lp = Array.isArray(q.labelPos) ? q.labelPos : [defP[0], defP[1]];
        const align = q.align || defP[2];
        const lx = X(lp[0]);
        const ly = Y(lp[1]);
        const lCol = T.ink ? T.muted : resolveColor(T, q.tint || q.color || "slate", "text");
        scene.text(String(q.title).toUpperCase(), lx, ly, {
          size: 9.2,
          weight: 700,
          ls: 1.15,
          fill: lCol,
          anchor: align,
          opacity: T.ink ? 0.82 : 0.78,
          halo: plotBg,
          haloW: 3,
          layer: "bands",
        });
        if (q.subtitle) {
          scene.text(String(q.subtitle), lx, ly + 11.5, {
            size: 8.6,
            weight: 600,
            italic: true,
            fill: lCol,
            anchor: align,
            opacity: T.ink ? 0.72 : 0.66,
            halo: plotBg,
            haloW: 2.8,
            layer: "bands",
          });
        }
      }
    });

    // 2. Optional Custom Polygonal / Rect Regime Zones (spec.zones)
    const zones = Array.isArray(spec.zones) ? spec.zones : [];
    zones.forEach((z, idx) => {
      const col = resolveColor(T, z.color || z.tint || "cyan", "accent");
      const fillOp = T.ink ? 0.025 : clamp(num(z.opacity, T.dark ? 0.08 : 0.07), 0.01, 0.25);
      if (Array.isArray(z.rect) && z.rect.length === 4) {
        const rx = X(z.rect[0]);
        const ry = Y(z.rect[3]);
        const rw = Math.max(1, X(z.rect[2]) - rx);
        const rh = Math.max(1, Y(z.rect[1]) - ry);
        scene.rect(rx, ry, rw, rh, { fill: col, fillOp, layer: "bands" });
        if (z.border) {
          scene.rect(rx + 0.5, ry + 0.5, rw - 1, rh - 1, {
            fill: "none",
            stroke: col,
            sw: 0.95,
            dash: [5, 4],
            opacity: 0.58,
            layer: "bands",
          });
        }
      } else if (Array.isArray(z.polygon) && z.polygon.length >= 3) {
        const pts = z.polygon.map((p) => [X(p[0]), Y(p[1])]);
        scene.poly(pts, { fill: col, fillOp, layer: "bands" });
      }
      if (z.title && Array.isArray(z.labelPos)) {
        const lx = X(z.labelPos[0]);
        const ly = Y(z.labelPos[1]);
        const align = z.align || "middle";
        const lCol = T.ink ? T.muted : resolveColor(T, z.color || z.tint || "cyan", "text");
        scene.text(String(z.title).toUpperCase(), lx, ly, {
          size: 9.0,
          weight: 700,
          ls: 1.1,
          fill: lCol,
          anchor: align,
          opacity: 0.8,
          halo: plotBg,
          haloW: 3,
          layer: "bands",
        });
        let nextY = ly + 11.2;
        if (z.title2) {
          scene.text(String(z.title2).toUpperCase(), lx, nextY, {
            size: 9.0,
            weight: 700,
            ls: 1.1,
            fill: lCol,
            anchor: align,
            opacity: 0.8,
            halo: plotBg,
            haloW: 3,
            layer: "bands",
          });
          nextY += 11.2;
        }
        if (z.subtitle) {
          scene.text(String(z.subtitle), lx, nextY, {
            size: 8.6,
            weight: 600,
            italic: true,
            fill: lCol,
            anchor: align,
            opacity: 0.68,
            halo: plotBg,
            haloW: 2.8,
            layer: "bands",
          });
        }
      }
    });

    // 3. Scientific Reticle Grid & Optional Threshold Split Crosshairs
    const gridCol = T.grid;
    const majorX = [];
    const majorY = [];

    if (Array.isArray(xAxis.bands) && xAxis.bands.length) {
      for (const b of xAxis.bands) {
        const u0 = clamp(num(b.u0, 0), 0, 100);
        const u1 = clamp(num(b.u1, 100), 0, 100);
        const gx0 = X(u0);
        const gx1 = X(u1);
        if (u0 > 0 && u0 < 100) {
          majorX.push(gx0);
          scene.line(gx0, py0, gx0, py1, {
            stroke: T.dark ? T.accent2 : gridCol,
            sw: 0.7,
            dash: [3, 4],
            opacity: T.ink ? 0.35 : 0.3,
            layer: "grid",
          });
        }
        if (xAxis.scale === "log") {
          for (let m = 2; m <= 9; m++) {
            const sx = gx0 + Math.log10(m) * (gx1 - gx0);
            scene.line(sx, py0, sx, py1, {
              stroke: gridCol,
              sw: 0.4,
              opacity: T.ink ? 0.14 : 0.18,
              layer: "grid",
            });
          }
        } else {
          const sx = (gx0 + gx1) * 0.5;
          scene.line(sx, py0, sx, py1, {
            stroke: gridCol,
            sw: 0.45,
            opacity: T.ink ? 0.16 : 0.18,
            layer: "grid",
          });
        }
      }
    } else {
      for (let u = 10; u < 100; u += 10) {
        const isMaj = u % 25 === 0 || u === 50;
        const gx = X(u);
        if (isMaj) majorX.push(gx);
        scene.line(gx, py0, gx, py1, {
          stroke: isMaj && T.dark ? T.accent2 : gridCol,
          sw: isMaj ? 0.65 : 0.4,
          dash: isMaj ? [3, 4] : null,
          opacity: isMaj ? 0.28 : 0.15,
          layer: "grid",
        });
      }
    }

    if (Array.isArray(yAxis.bands) && yAxis.bands.length) {
      for (const b of yAxis.bands) {
        const v0 = clamp(num(b.v0, 0), 0, 100);
        const v1 = clamp(num(b.v1, 100), 0, 100);
        if (v0 > 0 && v0 < 100) {
          const gy = Y(v0);
          majorY.push(gy);
          scene.line(px0, gy, px1, gy, {
            stroke: T.dark ? T.accent2 : gridCol,
            sw: 0.7,
            dash: [3, 4],
            opacity: T.ink ? 0.35 : 0.3,
            layer: "grid",
          });
        }
        const gyMid = Y((v0 + v1) * 0.5);
        scene.line(px0, gyMid, px1, gyMid, {
          stroke: gridCol,
          sw: 0.4,
          opacity: T.ink ? 0.14 : 0.16,
          layer: "grid",
        });
      }
    } else {
      for (let v = 10; v < 100; v += 10) {
        const isMaj = v % 25 === 0 || v === 50;
        const gy = Y(v);
        if (isMaj) majorY.push(gy);
        scene.line(px0, gy, px1, gy, {
          stroke: isMaj && T.dark ? T.accent2 : gridCol,
          sw: isMaj ? 0.65 : 0.4,
          dash: isMaj ? [3, 4] : null,
          opacity: isMaj ? 0.28 : 0.15,
          layer: "grid",
        });
      }
    }

    // Precision drafting reticle `+` marks at major grid intersections
    for (const gx of majorX) {
      for (const gy of majorY) {
        scene.line(gx - 3.5, gy, gx + 3.5, gy, { stroke: T.trim, sw: 0.65, opacity: 0.42, layer: "grid" });
        scene.line(gx, gy - 3.5, gx, gy + 3.5, { stroke: T.trim, sw: 0.65, opacity: 0.42, layer: "grid" });
      }
    }

    // Explicit split threshold lines if defined
    if (xAxis.splitX !== undefined) {
      const sx = X(splitX);
      scene.line(sx, py0, sx, py1, {
        stroke: T.trim,
        sw: 1.0,
        dash: [6, 4],
        opacity: T.ink ? 0.52 : 0.48,
        layer: "grid",
      });
    }
    if (yAxis.splitY !== undefined) {
      const sy = Y(splitY);
      scene.line(px0, sy, px1, sy, {
        stroke: T.trim,
        sw: 1.0,
        dash: [6, 4],
        opacity: T.ink ? 0.52 : 0.48,
        layer: "grid",
      });
    }

    // 4. Optional Efficiency / Probability Iso-Contours (spec.contours)
    const contours = Array.isArray(spec.contours) ? spec.contours : [];
    for (const ct of contours) {
      if (!Array.isArray(ct.points) || ct.points.length < 2) continue;
      const pts = ct.points.map((p) => [X(p[0]), Y(p[1])]);
      const col = resolveColor(T, ct.color || "cyan", "stroke");
      scene.path(smoothPath(pts, 0.44), {
        fill: "none",
        stroke: col,
        sw: 0.9,
        dash: [4, 4],
        opacity: T.ink ? 0.45 : 0.4,
        layer: "grid",
      });
      if (ct.label) {
        const bp = Array.isArray(ct.badgePos) ? [X(ct.badgePos[0]), Y(ct.badgePos[1])] : pts[Math.floor(pts.length / 2)];
        const bw = Math.max(36, estWidth(ct.label, 8.6) + 12);
        scene.rect(bp[0] - bw * 0.5, bp[1] - 7.5, bw, 14.5, {
          rx: 2,
          fill: plotBg,
          fillOp: 0.92,
          stroke: col,
          sw: 0.6,
          strokeOp: 0.55,
          layer: "grid",
        });
        scene.text(ct.label, bp[0], bp[1] + 2.8, {
          size: 8.6,
          weight: 700,
          fill: col,
          anchor: "middle",
          layer: "grid",
        });
      }
    }

    // 5. Frontier Curves, Hatched Exclusion Regimes & Thesis Callout Boxes (spec.frontiers)
    const frontiers = Array.isArray(spec.frontiers) ? spec.frontiers : [];
    frontiers.forEach((fr, idx) => {
      const col = resolveColor(T, fr.color || "coral", "stroke");
      if (Array.isArray(fr.exclusionPolygon) && fr.exclusionPolygon.length >= 3) {
        const polyPts = fr.exclusionPolygon.map((p) => [X(p[0]), Y(p[1])]);
        scene.poly(polyPts, {
          fill: col,
          fillOp: T.ink ? 0.04 : T.dark ? 0.085 : 0.065,
          layer: "bands",
        });
        const patId = "ps_front_hatch_" + idx;
        const patUrl = scene.pattern(patId, {
          kind: "hatch",
          spacing: 9.5,
          angle: 42,
          color: col,
          op: T.ink ? 0.22 : T.dark ? 0.22 : 0.16,
          width: 0.85,
        });
        scene.poly(polyPts, { fill: patUrl, layer: "bands" });
      }

      if (Array.isArray(fr.points) && fr.points.length >= 2) {
        const pts = fr.points.map((p) => [X(p[0]), Y(p[1])]);
        const d = smoothPath(pts, 0.48);
        if (!T.ink) {
          scene.path(d, { fill: "none", stroke: col, sw: 5.5, opacity: 0.16, layer: "bands" });
        }
        scene.path(d, {
          fill: "none",
          stroke: col,
          sw: 2.05,
          dash: parseDash(fr.dash ?? "long"),
          layer: "bands",
        });

        // Tangent-aligned frontier label (100% Canvas2D + SVG parity without <textPath>)
        if (fr.label) {
          let segIdx = Math.floor((pts.length - 1) * 0.5);
          let lx, ly;
          if (Array.isArray(fr.labelPos)) {
            lx = X(fr.labelPos[0]);
            ly = Y(fr.labelPos[1]);
            // Find nearest segment for tangent orientation
            let bestD = Infinity;
            for (let i = 0; i < pts.length - 1; i++) {
              const mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
              const my = (pts[i][1] + pts[i + 1][1]) * 0.5;
              const dist = (mx - lx) * (mx - lx) + (my - ly) * (my - ly);
              if (dist < bestD) {
                bestD = dist;
                segIdx = i;
              }
            }
          } else {
            lx = (pts[segIdx][0] + pts[segIdx + 1][0]) * 0.5;
            ly = (pts[segIdx][1] + pts[segIdx + 1][1]) * 0.5;
          }
          const pA = pts[segIdx];
          const pB = pts[Math.min(pts.length - 1, segIdx + 1)];
          let deg = (Math.atan2(pB[1] - pA[1], pB[0] - pA[0]) * 180) / Math.PI;
          if (deg > 90) deg -= 180;
          if (deg < -90) deg += 180;
          if (Number.isFinite(fr.labelAngle)) deg = fr.labelAngle;
          // Perpendicular offset slightly away from curve line
          const radAng = (deg * Math.PI) / 180;
          const nOff = num(fr.labelOffsetN, -10);
          const tx = lx - Math.sin(radAng) * nOff;
          const ty = ly + Math.cos(radAng) * nOff;
          scene.text(String(fr.label).toUpperCase(), tx, ty, {
            size: 9.2,
            weight: 700,
            ls: 1.35,
            fill: col,
            anchor: "middle",
            baseline: "middle",
            rotate: r2(deg),
            halo: plotBg,
            haloW: 3.4,
            layer: "annotations",
          });
        }
      }

      // Optional engraved thesis callout box inside exclusion regime
      if (fr.callout && typeof fr.callout === "object") {
        const fc = fr.callout;
        const cw = clamp(num(fc.w, 212), 130, 320);
        const ch = clamp(num(fc.h, 96), 62, 160);
        const cx = clamp(X(num(fc.x, 66)), px0 + 6, px1 - cw - 6);
        const cy = clamp(Y(num(fc.y, 96)), py0 + 6, py1 - ch - 6);
        const cardBg = T.ink ? "#ffffff" : T.dark ? T.mix("#16151e", col, 0.14) : T.mix("#fffbf2", col, 0.08);
        scene.rect(cx, cy, cw, ch, {
          rx: 2.5,
          fill: cardBg,
          fillOp: 0.94,
          stroke: col,
          sw: 1.1,
          strokeOp: 0.85,
          layer: "annotations",
        });
        scene.rect(cx, cy, cw, 3.5, { fill: col, opacity: 0.92, layer: "annotations" });
        let ty = cy + 16;
        if (fc.kicker) {
          const fk = fitText(String(fc.kicker).toUpperCase(), cw - 20, 8.4, 7.2, { ls: 0.9 });
          scene.text(fk.text, cx + 10, ty, {
            size: fk.size,
            weight: 700,
            ls: 0.9,
            fill: col,
            anchor: "start",
            layer: "annotations",
          });
          ty += 15;
        }
        if (fc.title) {
          const ft = fitText(String(fc.title).toUpperCase(), cw - 20, 12.2, 9.2, { ls: 0.6 });
          scene.text(ft.text, cx + 10, ty, {
            size: ft.size,
            weight: 700,
            ls: 0.6,
            fill: T.pen,
            anchor: "start",
            layer: "annotations",
          });
          ty += 7;
          scene.line(cx + 10, ty, cx + cw - 10, ty, { stroke: col, sw: 0.6, opacity: 0.45, layer: "annotations" });
          ty += 12.5;
        }
        const rawLines = Array.isArray(fc.lines) ? fc.lines : fc.text ? wrapText(fc.text, cw - 20, 9.3, { italic: true, maxLines: 4 }) : [];
        for (const ln of rawLines) {
          if (ty > cy + ch - 4) break;
          const fl = fitText(ln, cw - 20, 9.3, 7.8, { italic: true });
          scene.text(fl.text, cx + 10, ty, {
            size: fl.size,
            weight: 600,
            italic: true,
            fill: T.muted,
            anchor: "start",
            layer: "annotations",
          });
          ty += 12.2;
        }
        scene.hit({
          id: fc.id || "frontier_" + idx,
          shape: "rect",
          x: cx,
          y: cy,
          w: cw,
          h: ch,
          rx: 2.5,
          title: fc.title || fr.label || "Frontier Regime",
          subtitle: fc.kicker || "",
          badges: ["Frontier"],
          note: fc.note || rawLines.join(" "),
          color: col,
        });
      }
    });

    // Build entity map first so vectors can reference entities by ID
    const entities = Array.isArray(spec.entities) ? spec.entities : [];
    const entById = new Map();
    const entMeta = entities.map((e, idx) => {
      const id = String(e.id || "ent_" + idx);
      const nx = X(num(e.x, 50));
      const ny = Y(num(e.y, 50));
      const rad = clamp(num(e.radius ?? e.size, 7.2), 4.8, 14);
      const col = resolveColor(T, e.color || e.tone || "cyan", "accent");
      const meta = { e, id, nx, ny, rad, col };
      entById.set(id, meta);
      return meta;
    });

    // 6. Directed State-Transition & Puppetry Vectors (spec.vectors)
    const vectors = Array.isArray(spec.vectors) ? spec.vectors : [];
    for (const v of vectors) {
      let p0, p1, r0 = 3, r1 = 3;
      if (typeof v.from === "string" && entById.has(v.from)) {
        const m = entById.get(v.from);
        p0 = [m.nx, m.ny];
        r0 = m.rad + 5;
      } else if (Array.isArray(v.from) && v.from.length >= 2) {
        p0 = [X(v.from[0]), Y(v.from[1])];
      }
      if (typeof v.to === "string" && entById.has(v.to)) {
        const m = entById.get(v.to);
        p1 = [m.nx, m.ny];
        r1 = m.rad + 6;
      } else if (Array.isArray(v.to) && v.to.length >= 2) {
        p1 = [X(v.to[0]), Y(v.to[1])];
      }
      if (!p0 || !p1) continue;

      const dx = p1[0] - p0[0];
      const dy = p1[1] - p0[1];
      const dist = Math.hypot(dx, dy);
      if (dist < 6) continue;

      // Quadratic Bezier control point
      let cx, cy;
      if (Array.isArray(v.control) && v.control.length >= 2) {
        cx = X(v.control[0]);
        cy = Y(v.control[1]);
      } else {
        const bend = num(v.curve, 0);
        const mx = (p0[0] + p1[0]) * 0.5;
        const my = (p0[1] + p1[1]) * 0.5;
        const nxNorm = -dy / dist;
        const nyNorm = dx / dist;
        cx = mx + nxNorm * bend;
        cy = my + nyNorm * bend;
      }

      // Trim start & end along initial/final tangent so arrowheads kiss outer reticles cleanly
      const aStart = Math.atan2(cy - p0[1], cx - p0[0]);
      const aEnd = Math.atan2(p1[1] - cy, p1[0] - cx);
      const sx = p0[0] + Math.cos(aStart) * Math.min(r0, dist * 0.35);
      const sy = p0[1] + Math.sin(aStart) * Math.min(r0, dist * 0.35);
      const ex = p1[0] - Math.cos(aEnd) * Math.min(r1, dist * 0.35);
      const ey = p1[1] - Math.sin(aEnd) * Math.min(r1, dist * 0.35);

      const col = resolveColor(T, v.color || v.tone || "cyan", "stroke");
      const dash = parseDash(v.dash ?? (v.style === "dashed" ? "dashed" : v.style === "dotted" ? "dotted" : null));
      const sw = clamp(num(v.sw, dash ? 1.45 : 1.9), 0.8, 4.0);
      const op = clamp(num(v.opacity, dash ? 0.82 : 0.92), 0.25, 1);
      const dPath = `M${r2(sx)} ${r2(sy)} Q${r2(cx)} ${r2(cy)} ${r2(ex)} ${r2(ey)}`;

      if (!dash && !T.ink) {
        scene.path(dPath, { fill: "none", stroke: col, sw: sw + 3.2, opacity: 0.14, layer: "links" });
      }
      scene.path(dPath, {
        fill: "none",
        stroke: col,
        sw,
        dash,
        opacity: op,
        cap: "round",
        layer: "links",
      });
      if (v.arrow !== false) {
        scene.arrow(ex, ey, aEnd, {
          len: clamp(num(v.arrowLen, 7.8), 5, 12),
          halfW: clamp(num(v.arrowW, 3.4), 2.2, 5.5),
          fill: col,
          opacity: op,
          layer: "links",
        });
      }

      if (v.label) {
        let lx, ly;
        if (Array.isArray(v.labelPos) && v.labelPos.length >= 2) {
          lx = X(v.labelPos[0]);
          ly = Y(v.labelPos[1]);
        } else {
          // Quadratic Bezier midpoint at t = 0.5
          lx = 0.25 * sx + 0.5 * cx + 0.25 * ex;
          ly = 0.25 * sy + 0.5 * cy + 0.25 * ey - 6;
        }
        const anchor = v.labelAnchor || "middle";
        const lblCol = T.ink ? T.pen : resolveColor(T, v.color || v.tone || "cyan", "text");
        scene.text(String(v.label), lx, ly, {
          size: 8.8,
          weight: 700,
          italic: true,
          fill: lblCol,
          anchor,
          halo: plotBg,
          haloW: 3.6,
          layer: "labels",
        });
        if (v.sublabel) {
          scene.text(String(v.sublabel), lx, ly + 10.6, {
            size: 8.2,
            weight: 600,
            italic: true,
            fill: T.muted,
            anchor,
            halo: plotBg,
            haloW: 3.4,
            layer: "labels",
          });
        }
      }
    }

    // 7. Compute Label Plate Geometries for Plotted Entities
    const plates = entMeta.map((m) => {
      const e = m.e;
      const fate = e.fate || e.status || e.badge || "";
      const role = e.shortRole || e.subtitle || "";
      const nameSz = 10.2;
      const roleSz = 8.4;
      const fateW = fate ? estWidth(fate.toUpperCase(), 7.1, { ls: 0.4 }) * 1.12 + 10 : 0;
      const nameW = estWidth(e.name, nameSz) * 1.05 + (fateW ? fateW + 10 : 0);
      const roleW = role ? estWidth(role, roleSz, { italic: true }) * 1.05 : 0;
      const boxW = clamp(num(e.cardW, Math.max(98, Math.max(nameW, roleW) + 20)), 96, 212);
      const boxH = role ? 32 : 20;

      let bx, by;
      const anchor = e.anchor || "start";
      if (Array.isArray(e.labelAt) && e.labelAt.length >= 2) {
        const ax = X(e.labelAt[0]);
        const ay = Y(e.labelAt[1]);
        bx = anchor === "end" ? ax - boxW : anchor === "middle" ? ax - boxW * 0.5 : ax;
        by = ay - boxH * 0.5;
      } else {
        const off = Array.isArray(e.labelOffset) ? e.labelOffset : [14, -16];
        const dx = num(off[0], 14);
        const dy = num(off[1], -16);
        bx = anchor === "end" ? m.nx + dx - boxW : anchor === "middle" ? m.nx + dx - boxW * 0.5 : m.nx + dx;
        by = m.ny + dy - boxH * 0.5;
      }
      bx = clamp(bx, px0 + 4, px1 - boxW - 4);
      by = clamp(by, py0 + 4, py1 - boxH - 4);

      return { ...m, fate, role, boxW, boxH, bx, by };
    });

    // Pass 7a: Leader lines from label plates to entity centers
    for (const p of plates) {
      const [ax, ay] = cardAnchor(p.nx, p.ny, { x: p.bx, y: p.by, w: p.boxW, h: p.boxH });
      const dist = Math.hypot(ax - p.nx, ay - p.ny);
      if (dist > p.rad + 4) {
        const ang = Math.atan2(ay - p.ny, ax - p.nx);
        const sx = p.nx + Math.cos(ang) * (p.rad + 2.5);
        const sy = p.ny + Math.sin(ang) * (p.rad + 2.5);
        scene.line(sx, sy, ax, ay, {
          stroke: p.col,
          sw: 0.95,
          opacity: T.ink ? 0.65 : 0.72,
          layer: "links",
        });
        scene.circle(ax, ay, 1.8, { fill: p.col, opacity: 0.88, layer: "links" });
      }
    }

    // Pass 7b: Scientific Reticle Markers
    for (const p of plates) {
      drawEntityReticle(scene, p.nx, p.ny, p.rad, p.e.kind, p.col, plotBg, T);
    }

    // Pass 7c: Compact Entity Label Plates + Dual Interactive Hit Targets
    for (const p of plates) {
      const cardFill = T.ink ? "#ffffff" : T.dark ? T.mix("#0e1c28", p.col, 0.14) : T.mix("#fffdf7", p.col, 0.08);
      scene.rect(p.bx, p.by, p.boxW, p.boxH, {
        rx: 2.5,
        fill: cardFill,
        fillOp: 0.94,
        stroke: p.col,
        sw: T.ink ? 1.0 : 0.9,
        strokeOp: T.ink ? 0.85 : 0.72,
        layer: "labels",
      });
      scene.rect(p.bx, p.by, 3.2, p.boxH, {
        rx: 1,
        fill: p.col,
        opacity: 0.95,
        layer: "labels",
      });

      const fateStr = p.fate ? String(p.fate).toUpperCase() : "";
      const fateW = fateStr ? estWidth(fateStr, 7.1, { ls: 0.4 }) * 1.12 + 10 : 0;
      const maxNameW = p.boxW - 14 - (fateW ? fateW + 5 : 0);
      const fn = fitText(p.e.name, Math.max(44, maxNameW), 10.2, 8.0);
      scene.text(fn.text, p.bx + 8, p.by + (p.role ? 13 : 13.5), {
        size: fn.size,
        weight: 700,
        fill: T.pen,
        anchor: "start",
        layer: "labels",
      });

      if (fateStr) {
        const fateTone = p.e.fateColor || (fateStr.includes("KIA") || fateStr.includes("2D") || fateStr.includes("CLEAN") || fateStr.includes("FAIL") ? "coral" : fateStr.includes("SURV") || fateStr.includes("100") || fateStr.includes("SANC") ? "emerald" : p.e.color || p.e.tone || "gold");
        const fCol = resolveColor(T, fateTone, "accent");
        const fBg = T.ink ? "#efefef" : T.mix(cardFill, fCol, T.dark ? 0.24 : 0.16);
        const fx = p.bx + p.boxW - fateW - 4;
        const fy = p.by + 3.5;
        scene.rect(fx, fy, fateW, 12.2, {
          rx: 2,
          fill: fBg,
          stroke: fCol,
          sw: 0.65,
          strokeOp: 0.75,
          layer: "labels",
        });
        scene.text(fateStr, fx + fateW * 0.5, fy + 8.7, {
          size: 7.2,
          weight: 700,
          ls: 0.45,
          fill: T.ink ? "#121212" : resolveColor(T, fateTone, "text"),
          anchor: "middle",
          layer: "labels",
        });
      }

      if (p.role) {
        const fr = fitText(p.role, p.boxW - 14, 8.4, 7.2, { italic: true });
        scene.text(fr.text, p.bx + 8, p.by + 25.5, {
          size: fr.size,
          weight: 600,
          italic: true,
          fill: T.ink ? T.muted : T.mix(T.muted, p.col, 0.3),
          anchor: "start",
          layer: "labels",
        });
      }

      const badges = [];
      if (p.fate) badges.push(String(p.fate));
      if (p.e.book) badges.push(String(p.e.book));
      if (p.e.era) badges.push(String(p.e.era));
      const rel = Array.isArray(p.e.relatedIds) ? p.e.relatedIds : [];

      scene.hit({
        id: p.id,
        shape: "circle",
        cx: p.nx,
        cy: p.ny,
        r: Math.max(13, p.rad + 5),
        title: p.e.name,
        subtitle: p.role,
        badges,
        note: p.e.note || "",
        color: p.col,
        relatedIds: rel,
      });
      scene.hit({
        id: p.id + "_card",
        shape: "rect",
        x: p.bx,
        y: p.by,
        w: p.boxW,
        h: p.boxH,
        rx: 2.5,
        title: p.e.name,
        subtitle: p.role,
        badges,
        note: p.e.note || "",
        color: p.col,
        relatedIds: [p.id, ...rel],
      });
    }

    // End plot interior clip
    scene.clipPop();

    // Crisp outer plot frame border drawn cleanly over clipped elements
    scene.rect(px0, py0, plotW, plotH, {
      fill: "none",
      stroke: gridBorder,
      sw: 1.05,
      layer: "ornaments",
    });

    // 8. X-Axis Ticks, Band Tiers, Low/High Labels & Axis Title with Pure-Vector Directional Arrow
    const tickCol = T.ink ? T.pen : T.trim;
    if (Array.isArray(xAxis.bands) && xAxis.bands.length) {
      for (const b of xAxis.bands) {
        const bx0 = X(b.u0);
        const bx1 = X(b.u1);
        const bm = (bx0 + bx1) * 0.5;
        scene.line(bx0, py1, bx0, py1 + 6.5, { stroke: tickCol, sw: 1.1, layer: "grid" });
        if (xAxis.scale === "log") {
          for (let m = 2; m <= 9; m++) {
            const sx = bx0 + Math.log10(m) * (bx1 - bx0);
            scene.line(sx, py1, sx, py1 + 3.2, { stroke: T.grid, sw: 0.6, opacity: 0.65, layer: "grid" });
          }
        }
        const maxBW = Math.max(40, bx1 - bx0 - 8);
        if (b.scale) {
          const fs = fitText(b.scale, maxBW, 9.2, 7.6);
          scene.text(fs.text, bm, py1 + 16, {
            size: fs.size,
            weight: 700,
            fill: tickCol,
            anchor: "middle",
            layer: "labels",
          });
        }
        if (b.label) {
          const fl = fitText(b.label, maxBW, 9.6, 7.6);
          scene.text(fl.text, bm, py1 + (b.scale ? 28.5 : 18), {
            size: fl.size,
            weight: 700,
            fill: T.pen,
            anchor: "middle",
            layer: "labels",
          });
        }
      }
      scene.line(px1, py1, px1, py1 + 6.5, { stroke: tickCol, sw: 1.1, layer: "grid" });
    } else if (Array.isArray(xAxis.ticks) && xAxis.ticks.length) {
      for (const tk of xAxis.ticks) {
        const tx = X(tk.value);
        scene.line(tx, py1, tx, py1 + 6, { stroke: tickCol, sw: 1.05, layer: "grid" });
        scene.text(String(tk.label), tx, py1 + 17, {
          size: 9.0,
          weight: 700,
          fill: T.pen,
          anchor: tk.value <= 2 ? "start" : tk.value >= 98 ? "end" : "middle",
          layer: "labels",
        });
      }
    }

    if (xAxis.lowLabel) {
      scene.text(String(xAxis.lowLabel), px0, py1 + 43, {
        size: 8.2,
        weight: 600,
        italic: true,
        fill: T.muted,
        anchor: "start",
        layer: "labels",
      });
    }
    if (xAxis.highLabel) {
      scene.text(String(xAxis.highLabel), px1, py1 + 43, {
        size: 8.2,
        weight: 600,
        italic: true,
        fill: T.muted,
        anchor: "end",
        layer: "labels",
      });
    }

    if (xAxis.label) {
      const xTitle = String(xAxis.label).toUpperCase();
      const fx = fitText(xTitle, plotW - 180, 10.0, 8.0, { ls: 1.2 });
      const xm = (px0 + px1) * 0.5 - 14;
      const xy = py1 + 49;
      const xCol = T.ink ? T.pen : T.accent2;
      scene.text(fx.text, xm, xy, {
        size: fx.size,
        weight: 700,
        ls: 1.2,
        fill: xCol,
        anchor: "middle",
        layer: "titles",
      });
      // Pure vector directional arrow cleanly right of X-axis title
      const tw = estWidth(fx.text, fx.size, { ls: 1.2 }) * 1.1 + 10;
      const ax0 = xm + tw * 0.5 + 8;
      const ax1 = Math.min(px1 - 4, ax0 + 24);
      const ay = xy - 3.2;
      if (ax1 - ax0 >= 10) {
        scene.line(ax0, ay, ax1 - 4, ay, { stroke: xCol, sw: 1.25, layer: "titles" });
        scene.arrow(ax1, ay, 0, { len: 6.2, halfW: 2.7, fill: xCol, layer: "titles" });
      }
    }

    // 9. Y-Axis Ticks, Strata Labels & Rotated Y-Axis Title with Pure-Vector Upward Arrow
    if (Array.isArray(yAxis.bands) && yAxis.bands.length) {
      for (const b of yAxis.bands) {
        const yBot = Y(b.v0);
        const yTop = Y(b.v1);
        const ym = (yBot + yTop) * 0.5;
        scene.line(px0 - 6.5, yBot, px0, yBot, { stroke: tickCol, sw: 1.1, layer: "grid" });
        scene.line(px0 - 3.5, ym, px0, ym, { stroke: T.grid, sw: 0.7, opacity: 0.75, layer: "grid" });
        const lines = Array.isArray(b.lines) ? b.lines : [String(b.label || "")];
        const baseY = ym - ((lines.length - 1) * 11.4) * 0.5 + 3.2;
        lines.forEach((ln, idx) => {
          const fl = fitText(ln, 76, 9.2, 7.6, { italic: idx > 0 });
          scene.text(fl.text, px0 - 10, baseY + idx * 11.4, {
            size: fl.size,
            weight: 700,
            italic: idx > 0,
            fill: idx === 0 ? T.pen : T.muted,
            anchor: "end",
            layer: "labels",
          });
        });
      }
      scene.line(px0 - 6.5, py0, px0, py0, { stroke: tickCol, sw: 1.1, layer: "grid" });
    } else if (Array.isArray(yAxis.ticks) && yAxis.ticks.length) {
      for (const tk of yAxis.ticks) {
        const ty = Y(tk.value);
        scene.line(px0 - 6, ty, px0, ty, { stroke: tickCol, sw: 1.05, layer: "grid" });
        const fl = fitText(String(tk.label), 76, 9.0, 7.4);
        scene.text(fl.text, px0 - 10, ty + 3.2, {
          size: fl.size,
          weight: 700,
          fill: T.pen,
          anchor: "end",
          layer: "labels",
        });
      }
    }

    if (yAxis.label) {
      const yTitle = String(yAxis.label).toUpperCase();
      const fy = fitText(yTitle, plotH - 92, 9.8, 7.8, { ls: 1.1 });
      const yx = panel.x + 17;
      const ym = (py0 + py1) * 0.5 + 14;
      const yCol = T.ink ? T.pen : T.accent2;
      scene.text(fy.text, yx, ym, {
        size: fy.size,
        weight: 700,
        ls: 1.1,
        fill: yCol,
        anchor: "middle",
        rotate: { deg: -90, cx: yx, cy: ym },
        layer: "titles",
      });
      // Pure vector upward arrow cleanly above rotated Y-axis title
      const tw = estWidth(fy.text, fy.size, { ls: 1.1 }) * 1.1 + 10;
      const ay0 = ym - tw * 0.5 - 8;
      const ay1 = Math.max(py0 + 4, ay0 - 22);
      if (ay0 - ay1 >= 10) {
        scene.line(yx - 3, ay0, yx - 3, ay1 + 4, { stroke: yCol, sw: 1.25, layer: "titles" });
        scene.arrow(yx - 3, ay1, -Math.PI / 2, { len: 6.2, halfW: 2.7, fill: yCol, layer: "titles" });
      }
    }

    // 10. Compact Horizontal Legend Ribbon at Bottom of Panel I
    if (hasLegend) {
      const lyTop = panel.y + panel.h - legendH;
      const lyMid = lyTop + legendH * 0.5;
      scene.line(panel.x + 10, lyTop, panel.x + panel.w - 10, lyTop, {
        stroke: T.border,
        sw: 0.7,
        opacity: 0.6,
        layer: "legend",
      });

      const items = legendItems.slice(0, 7);
      const colW = (panel.w - 28) / items.length;
      items.forEach((it, idx) => {
        const ix = panel.x + 14 + idx * colW;
        const col = resolveColor(T, it.color || it.tone || "cyan", "accent");
        const swKind = String(it.swatch || "dot").toLowerCase();
        if (swKind === "dashed" || swKind === "frontier") {
          scene.line(ix + 2, lyMid, ix + 18, lyMid, { stroke: col, sw: 1.8, dash: [4.5, 2.5], layer: "legend" });
        } else if (swKind === "vector" || swKind === "arrow") {
          scene.line(ix + 2, lyMid, ix + 14, lyMid, { stroke: col, sw: 1.6, layer: "legend" });
          scene.arrow(ix + 19, lyMid, 0, { len: 5.5, halfW: 2.5, fill: col, layer: "legend" });
        } else if (swKind === "hatch") {
          scene.rect(ix + 3, lyMid - 5, 14, 10, {
            rx: 1.5,
            fill: col,
            fillOp: T.ink ? 0.14 : 0.22,
            stroke: col,
            sw: 0.85,
            layer: "legend",
          });
        } else if (swKind === "diamond") {
          scene.poly(
            [
              [ix + 10, lyMid - 5],
              [ix + 15, lyMid],
              [ix + 10, lyMid + 5],
              [ix + 5, lyMid],
            ],
            { fill: panelBg, stroke: col, sw: 1.25, layer: "legend" },
          );
        } else if (swKind === "hex") {
          const pts = [];
          for (let j = 0; j < 6; j++) {
            const a = (j * Math.PI) / 3 - Math.PI / 6;
            pts.push([ix + 10 + Math.cos(a) * 5.2, lyMid + Math.sin(a) * 5.2]);
          }
          scene.poly(pts, { fill: panelBg, stroke: col, sw: 1.2, layer: "legend" });
        } else {
          scene.circle(ix + 10, lyMid, 4.8, { fill: panelBg, stroke: col, sw: 1.35, layer: "legend" });
          scene.circle(ix + 10, lyMid, 2.1, { fill: col, layer: "legend" });
        }
        const fl = fitText(String(it.label || ""), colW - 26, 8.6, 7.2);
        scene.text(fl.text, ix + 23, lyMid + 3, {
          size: fl.size,
          weight: 700,
          fill: T.pen,
          anchor: "start",
          layer: "legend",
        });
      });
    }
  }

  // ========================== PANEL II: RIGHT ANALYTICAL SIDEBAR ==========================
  function buildSidebarPanel(scene, spec, T, panel) {
    const sb = spec.sidebar;
    if (!sb) return;
    const { panelBg } = drawPanel(scene, T, panel.x, panel.y, panel.w, panel.h, sb.title || sb.heading || "II · ANALYTICAL DOSSIER", sb.tag || sb.subtitle || "", 28);

    const sx = panel.x + 12;
    const sw = panel.w - 24;
    const maxY = panel.y + panel.h - 10;
    let curY = panel.y + 38;

    const sections = Array.isArray(sb.sections)
      ? sb.sections
      : Array.isArray(sb.items)
        ? [{ kind: "cards", heading: sb.subheading || "", items: sb.items }]
        : [];

    const drawSubheading = (text, tone) => {
      if (!text) return;
      const col = T.ink ? T.pen : resolveColor(T, tone || "cyan", "text");
      const ft = fitText(String(text).toUpperCase(), sw, 9.2, 7.6, { ls: 0.95 });
      scene.text(ft.text, sx, curY + 10, {
        size: ft.size,
        weight: 700,
        ls: 0.95,
        fill: col,
        anchor: "start",
        layer: "titles",
      });
      curY += 18;
    };

    sections.forEach((sec, sIdx) => {
      if (curY >= maxY - 24) return;
      if (sIdx > 0) {
        scene.line(sx, curY, sx + sw, curY, {
          stroke: T.border,
          sw: 0.7,
          dash: [4, 3],
          opacity: 0.55,
          layer: "ornaments",
        });
        curY += 10;
      }

      const kind = String(sec.kind || "cards").toLowerCase();
      drawSubheading(sec.heading, sec.tone);

      if (kind === "chain") {
        // Horizontal directed hierarchy / puppetry chain
        const nodes = Array.isArray(sec.nodes) ? sec.nodes : [];
        const n = Math.max(1, Math.min(4, nodes.length));
        const gap = n > 1 ? 42 : 0;
        const boxW = (sw - gap * (n - 1)) / n;
        const boxH = 62;
        const coords = [];

        nodes.slice(0, n).forEach((nd, i) => {
          const bx = sx + i * (boxW + gap);
          const col = resolveColor(T, nd.tone || nd.color || "cyan", "accent");
          const cardFill = T.ink ? "#ffffff" : T.mix(panelBg, col, T.dark ? 0.14 : 0.08);
          scene.rect(bx, curY, boxW, boxH, {
            rx: 2.5,
            fill: cardFill,
            stroke: col,
            sw: 1.05,
            strokeOp: 0.85,
            layer: "nodes",
          });
          scene.rect(bx, curY, boxW, 3.2, { fill: col, opacity: 0.92, layer: "nodes" });
          if (nd.role) {
            const fr = fitText(String(nd.role).toUpperCase(), boxW - 10, 7.8, 6.8, { ls: 0.4 });
            scene.text(fr.text, bx + boxW * 0.5, curY + 14.5, {
              size: fr.size,
              weight: 700,
              ls: 0.4,
              fill: T.ink ? T.muted : resolveColor(T, nd.tone || nd.color || "cyan", "text"),
              anchor: "middle",
              layer: "labels",
            });
          }
          const ft = fitText(String(nd.title || ""), boxW - 10, 11.0, 8.4);
          scene.text(ft.text, bx + boxW * 0.5, curY + 31.5, {
            size: ft.size,
            weight: 700,
            fill: T.pen,
            anchor: "middle",
            layer: "labels",
          });
          if (nd.subtitle) {
            const subLines = wrapText(String(nd.subtitle), boxW - 10, 8.3, { italic: true, maxLines: 2 });
            subLines.forEach((ln, li) => {
              scene.text(ln, bx + boxW * 0.5, curY + 44 + li * 10.2, {
                size: 8.3,
                weight: 600,
                italic: true,
                fill: T.muted,
                anchor: "middle",
                layer: "labels",
              });
            });
          }
          coords.push({ x: bx, w: boxW, y: curY, h: boxH });
          scene.hit({
            id: nd.id || `sb_${sIdx}_n${i}`,
            shape: "rect",
            x: bx,
            y: curY,
            w: boxW,
            h: boxH,
            rx: 2.5,
            title: nd.title || "",
            subtitle: nd.role || "",
            badges: sec.badge ? [sec.badge] : [],
            note: nd.note || nd.subtitle || "",
            color: col,
            relatedIds: Array.isArray(nd.relatedIds) ? nd.relatedIds : [],
          });
        });

        // Directed horizontal arrows between chain nodes
        const edges = Array.isArray(sec.edges) ? sec.edges : [];
        for (const ed of edges) {
          const a = coords[ed.from];
          const b = coords[ed.to];
          if (!a || !b) continue;
          const x1 = a.x + a.w + 2;
          const x2 = b.x - 3;
          const ym = a.y + a.h * 0.5;
          const col = resolveColor(T, ed.tone || ed.color || "coral", "stroke");
          scene.line(x1, ym, x2 - 5, ym, { stroke: col, sw: 1.75, dash: parseDash(ed.dash), layer: "links" });
          scene.arrow(x2, ym, 0, { len: 6.5, halfW: 2.9, fill: col, layer: "links" });
          if (ed.label) {
            const fl = fitText(ed.label, Math.max(24, x2 - x1 + 4), 8.2, 7.0);
            scene.text(fl.text, (x1 + x2) * 0.5, ym - 6, {
              size: fl.size,
              weight: 700,
              fill: col,
              anchor: "middle",
              layer: "labels",
            });
          }
          if (ed.sub) {
            const fs = fitText(ed.sub, Math.max(24, x2 - x1 + 4), 7.8, 6.8, { italic: true });
            scene.text(fs.text, (x1 + x2) * 0.5, ym + 11.5, {
              size: fs.size,
              weight: 600,
              italic: true,
              fill: T.muted,
              anchor: "middle",
              layer: "labels",
            });
          }
        }

        curY += boxH + 4;

        // Optional dashed illusion/feedback loop underneath
        if (sec.illusionLoop && coords[sec.illusionLoop.from] && coords[sec.illusionLoop.to]) {
          const a = coords[sec.illusionLoop.from];
          const b = coords[sec.illusionLoop.to];
          const x1 = a.x + a.w * 0.5;
          const x2 = b.x + b.w * 0.5;
          const yBase = a.y + a.h + 2;
          const yDip = yBase + 18;
          const mx = (x1 + x2) * 0.5;
          const loopCol = T.muted;
          scene.path(`M${r2(x1)} ${r2(yBase)} Q${r2(mx)} ${r2(yDip)} ${r2(x2)} ${r2(yBase + 1)}`, {
            fill: "none",
            stroke: loopCol,
            sw: 0.95,
            dash: [3, 3],
            layer: "links",
          });
          const ang = Math.atan2(yBase + 1 - yDip, x2 - mx);
          scene.arrow(x2, yBase + 1, ang, { len: 5.5, halfW: 2.4, fill: loopCol, layer: "links" });
          if (sec.illusionLoop.label) {
            scene.text(sec.illusionLoop.label, mx, yDip + 7.5, {
              size: 8.3,
              weight: 600,
              italic: true,
              fill: loopCol,
              anchor: "middle",
              layer: "labels",
            });
          }
          curY += 29;
        }

        // Optional highlighted callout note strip
        if (sec.callout) {
          const cCol = resolveColor(T, sec.callout.tone || "coral", "accent");
          const prefix = sec.callout.prefix ? String(sec.callout.prefix) + " " : "";
          const fullText = prefix + String(sec.callout.text || "");
          const lines = wrapText(fullText, sw - 18, 8.9, { italic: true, maxLines: 3 });
          const ch = Math.max(30, lines.length * 12 + 12);
          const cBg = T.ink ? "#f5f5f5" : T.mix(panelBg, cCol, T.dark ? 0.14 : 0.08);
          scene.rect(sx, curY, sw, ch, {
            rx: 2,
            fill: cBg,
            stroke: cCol,
            sw: 0.8,
            strokeOp: 0.65,
            layer: "annotations",
          });
          scene.rect(sx, curY, 3, ch, { fill: cCol, opacity: 0.92, layer: "annotations" });
          lines.forEach((ln, li) => {
            scene.text(ln, sx + 9, curY + 13 + li * 12, {
              size: 8.9,
              weight: li === 0 ? 700 : 600,
              italic: true,
              fill: li === 0 ? T.pen : T.muted,
              anchor: "start",
              layer: "annotations",
            });
          });
          curY += ch + 10;
        } else {
          curY += 8;
        }
      } else if (kind === "dual-chain") {
        // Two parallel vertical chains with labeled cross-links
        const leftChain = sec.leftChain || { nodes: [], edges: [] };
        const rightChain = sec.rightChain || { nodes: [], edges: [] };
        const rows = Math.max(leftChain.nodes?.length || 0, rightChain.nodes?.length || 0);
        const colW = 186;
        const leftX = sx;
        const rightX = sx + sw - colW;
        const boxH = 44;
        const gapY = 22;

        const drawCol = (chain, cx, sideTag) => {
          const rects = [];
          (chain.nodes || []).forEach((nd, i) => {
            const by = curY + i * (boxH + gapY);
            const col = resolveColor(T, nd.tone || nd.color || "cyan", "accent");
            const cardFill = T.ink ? "#ffffff" : T.mix(panelBg, col, T.dark ? 0.13 : 0.08);
            scene.rect(cx, by, colW, boxH, {
              rx: 2.5,
              fill: cardFill,
              stroke: col,
              sw: 0.95,
              strokeOp: 0.82,
              layer: "nodes",
            });
            scene.rect(cx, by, 3.2, boxH, { rx: 1, fill: col, opacity: 0.92, layer: "nodes" });
            if (nd.role) {
              const fr = fitText(String(nd.role).toUpperCase(), colW - 14, 7.6, 6.8, { ls: 0.45 });
              scene.text(fr.text, cx + 9, by + 11.5, {
                size: fr.size,
                weight: 700,
                ls: 0.45,
                fill: T.ink ? T.muted : resolveColor(T, nd.tone || nd.color || "cyan", "text"),
                anchor: "start",
                layer: "labels",
              });
            }
            const ft = fitText(String(nd.title || ""), colW - 14, 10.6, 8.2);
            scene.text(ft.text, cx + 9, by + 25, {
              size: ft.size,
              weight: 700,
              fill: T.pen,
              anchor: "start",
              layer: "labels",
            });
            if (nd.subtitle) {
              const fs = fitText(String(nd.subtitle), colW - 14, 8.4, 7.2, { italic: true });
              scene.text(fs.text, cx + 9, by + 37.5, {
                size: fs.size,
                weight: 600,
                italic: true,
                fill: T.muted,
                anchor: "start",
                layer: "labels",
              });
            }
            rects.push({ x: cx, y: by, w: colW, h: boxH });
            scene.hit({
              id: nd.id || `sb_${sIdx}_${sideTag}_${i}`,
              shape: "rect",
              x: cx,
              y: by,
              w: colW,
              h: boxH,
              rx: 2.5,
              title: nd.title || "",
              subtitle: nd.role || "",
              badges: sec.badge ? [sec.badge] : [],
              note: nd.note || nd.subtitle || "",
              color: col,
              relatedIds: Array.isArray(nd.relatedIds) ? nd.relatedIds : [],
            });
          });

          (chain.edges || []).forEach((ed, i) => {
            if (!rects[i] || !rects[i + 1]) return;
            const ax = cx + 28;
            const y1 = rects[i].y + boxH + 1;
            const y2 = rects[i + 1].y - 2.5;
            const col = resolveColor(T, ed.tone || ed.color || "coral", "stroke");
            scene.line(ax, y1, ax, y2 - 5, { stroke: col, sw: 1.5, dash: parseDash(ed.dash ?? ed.dashed), layer: "links" });
            scene.arrow(ax, y2, Math.PI / 2, { len: 6.0, halfW: 2.6, fill: col, layer: "links" });
            if (ed.label) {
              const fl = fitText(ed.label, colW - 42, 8.3, 7.2, { italic: true });
              scene.text(fl.text, ax + 9, (y1 + y2) * 0.5 + 3, {
                size: fl.size,
                weight: 700,
                italic: true,
                fill: col,
                anchor: "start",
                layer: "labels",
              });
            }
          });
          return rects;
        };

        const lRects = drawCol(leftChain, leftX, "L");
        const rRects = drawCol(rightChain, rightX, "R");

        // Cross-links bridging left & right chains
        const crossLinks = Array.isArray(sec.crossLinks) ? sec.crossLinks : [];
        for (const cl of crossLinks) {
          const srcArr = cl.fromSide === "right" ? rRects : lRects;
          const dstArr = cl.toSide === "left" ? lRects : rRects;
          const a = srcArr[cl.fromIdx];
          const b = dstArr[cl.toIdx];
          if (!a || !b) continue;
          const goRight = a.x < b.x;
          const x1 = goRight ? a.x + a.w + 2 : a.x - 2;
          const x2 = goRight ? b.x - 3 : b.x + b.w + 3;
          const y1 = a.y + a.h * (cl.fromIdx === cl.toIdx ? 0.5 : 0.72);
          const y2 = b.y + b.h * (cl.fromIdx === cl.toIdx ? 0.5 : 0.28);
          const ang = Math.atan2(y2 - y1, x2 - x1);
          const col = resolveColor(T, cl.tone || cl.color || "gold", "stroke");
          scene.line(x1, y1, x2 - Math.cos(ang) * 5, y2 - Math.sin(ang) * 5, {
            stroke: col,
            sw: 1.4,
            dash: parseDash(cl.dash ?? "dashed"),
            layer: "links",
          });
          scene.arrow(x2, y2, ang, { len: 6.0, halfW: 2.6, fill: col, layer: "links" });
          if (cl.label) {
            const mx = (x1 + x2) * 0.5;
            const my = (y1 + y2) * 0.5 + (cl.fromIdx === cl.toIdx ? -7 : -3);
            scene.text(cl.label, mx, my, {
              size: 8.2,
              weight: 700,
              italic: true,
              fill: col,
              anchor: "middle",
              halo: panelBg,
              haloW: 4.5,
              layer: "labels",
            });
          }
        }

        curY += rows * boxH + Math.max(0, rows - 1) * gapY + 12;
      } else if (kind === "axioms") {
        // Numbered/tagged scholarly axiom & principle cards
        const items = Array.isArray(sec.items) ? sec.items : [];
        const cardGap = 7;
        items.forEach((it, i) => {
          if (curY >= maxY - 26) return;
          const col = resolveColor(T, it.tone || it.color || "cyan", "accent");
          const textLines = wrapText(String(it.text || ""), sw - 46, 8.8, { italic: true, maxLines: 2 });
          const ch = Math.max(44, 24 + textLines.length * 11.4);
          const cardFill = T.ink ? "#ffffff" : T.mix(panelBg, col, T.dark ? 0.13 : 0.08);
          scene.rect(sx, curY, sw, ch, {
            rx: 2.5,
            fill: cardFill,
            stroke: col,
            sw: 0.95,
            strokeOp: 0.78,
            layer: "nodes",
          });
          scene.rect(sx, curY, 3.2, ch, { rx: 1, fill: col, opacity: 0.92, layer: "nodes" });

          // Emblem pill for axiom numeral/code
          const code = String(it.code || i + 1);
          scene.rect(sx + 9, curY + 8, 22, 22, {
            rx: 3,
            fill: T.ink ? "#f0f0f0" : T.mix(cardFill, col, T.dark ? 0.24 : 0.16),
            stroke: col,
            sw: 0.8,
            layer: "nodes",
          });
          scene.text(code, sx + 20, curY + 22.5, {
            size: 9.2,
            weight: 700,
            fill: T.ink ? "#121212" : resolveColor(T, it.tone || it.color || "cyan", "text"),
            anchor: "middle",
            layer: "labels",
          });

          const ft = fitText(String(it.title || ""), sw - 46, 10.6, 8.2);
          scene.text(ft.text, sx + 38, curY + 16.5, {
            size: ft.size,
            weight: 700,
            fill: T.pen,
            anchor: "start",
            layer: "labels",
          });
          textLines.forEach((ln, li) => {
            scene.text(ln, sx + 38, curY + 29 + li * 11.2, {
              size: 8.8,
              weight: 600,
              italic: true,
              fill: T.muted,
              anchor: "start",
              layer: "labels",
            });
          });

          scene.hit({
            id: it.id || `ax_${sIdx}_${i}`,
            shape: "rect",
            x: sx,
            y: curY,
            w: sw,
            h: ch,
            rx: 2.5,
            title: `${code} · ${it.title || ""}`,
            subtitle: it.category || sec.heading || "",
            badges: [code],
            note: it.note || it.text || "",
            color: col,
            relatedIds: Array.isArray(it.relatedIds) ? it.relatedIds : [],
          });
          curY += ch + cardGap;
        });
        curY += 4;
      } else if (kind === "meters") {
        // Horizontal comparative probability / rating bar ledger with threshold marker
        const items = Array.isArray(sec.items) ? sec.items : [];
        const maxVal = Math.max(1, num(sec.max, 100));
        const threshold = sec.threshold !== undefined ? clamp(num(sec.threshold, 50), 0, maxVal) : null;
        const rowH = 44;
        const rowGap = 6;
        const barX = sx + 10;
        const barW = sw - 20;
        const topMetersY = curY;

        items.forEach((it, i) => {
          if (curY >= maxY - 26) return;
          const col = resolveColor(T, it.tone || it.color || "cyan", "accent");
          const cardFill = T.ink ? "#ffffff" : T.mix(panelBg, col, T.dark ? 0.1 : 0.06);
          scene.rect(sx, curY, sw, rowH, {
            rx: 2.5,
            fill: cardFill,
            stroke: T.border,
            sw: 0.8,
            strokeOp: 0.72,
            layer: "nodes",
          });
          scene.rect(sx, curY, 3, rowH, { rx: 1, fill: col, opacity: 0.92, layer: "nodes" });

          const valStr = String(it.metric || `${Math.round(num(it.value, 0))}%`);
          const valW = estWidth(valStr, 10.6) + 8;
          const statusStr = it.status ? String(it.status) : "";
          const statusW = statusStr ? estWidth(statusStr, 8.0, { italic: true }) + 12 : 0;
          const fn = fitText(String(it.name || it.title || ""), sw - valW - statusW - 22, 10.4, 8.2);

          scene.text(fn.text, barX, curY + 15.5, {
            size: fn.size,
            weight: 700,
            fill: T.pen,
            anchor: "start",
            layer: "labels",
          });
          if (statusStr) {
            scene.text(statusStr, sx + sw - valW - 10, curY + 15, {
              size: 8.2,
              weight: 600,
              italic: true,
              fill: T.muted,
              anchor: "end",
              layer: "labels",
            });
          }
          scene.text(valStr, sx + sw - 9, curY + 15.8, {
            size: 10.6,
            weight: 700,
            fill: T.ink ? T.pen : resolveColor(T, it.tone || it.color || "cyan", "text"),
            anchor: "end",
            layer: "labels",
          });

          // Horizontal bar track & filled meter
          const trackY = curY + 25;
          const trackH = 10;
          scene.rect(barX, trackY, barW, trackH, {
            rx: 2,
            fill: T.ink ? "#ececec" : T.dark ? "#09131c" : T.panelAlt,
            stroke: T.border,
            sw: 0.6,
            strokeOp: 0.6,
            layer: "nodes",
          });
          const frac = clamp(num(it.value, 0) / maxVal, 0, 1);
          if (frac > 0) {
            scene.rect(barX, trackY, Math.max(4, barW * frac), trackH, {
              rx: 2,
              fill: col,
              fillOp: T.ink ? 0.82 : 0.85,
              layer: "nodes",
            });
          }

          scene.hit({
            id: it.id || `mtr_${sIdx}_${i}`,
            shape: "rect",
            x: sx,
            y: curY,
            w: sw,
            h: rowH,
            rx: 2.5,
            title: `${it.name || it.title || ""} (${valStr})`,
            subtitle: statusStr,
            badges: [valStr],
            note: it.note || "",
            color: col,
            relatedIds: Array.isArray(it.relatedIds) ? it.relatedIds : [],
          });
          curY += rowH + rowGap;
        });

        // Vertical threshold line across all meters
        if (threshold !== null && items.length > 0) {
          const tx = barX + (threshold / maxVal) * barW;
          const tCol = resolveColor(T, "coral", "stroke");
          scene.line(tx, topMetersY - 2, tx, curY - rowGap + 2, {
            stroke: tCol,
            sw: 1.15,
            dash: [3, 2.5],
            opacity: 0.85,
            layer: "annotations",
          });
          if (sec.thresholdLabel) {
            scene.text(String(sec.thresholdLabel), tx, curY + 8, {
              size: 8.2,
              weight: 700,
              italic: true,
              fill: tCol,
              anchor: "middle",
              layer: "annotations",
            });
            curY += 16;
          }
        }
        curY += 6;
      } else if (kind === "ledger") {
        // Multi-row canon fate / outcome ledger box
        const rows = Array.isArray(sec.rows) ? sec.rows : [];
        const rowGap = 6;
        rows.forEach((rw, i) => {
          if (curY >= maxY - 20) return;
          const col = resolveColor(T, rw.tone || rw.color || "emerald", "accent");
          const lbl = rw.label ? String(rw.label).toUpperCase() : "";
          const lines = wrapText(String(rw.text || ""), sw - 18, 8.7, { italic: !!rw.italic, maxLines: 3 });
          const rh = Math.max(34, 15 + lines.length * 11.4 + 4);
          const rBg = T.ink ? "#f6f6f6" : T.dark ? "#0b1620" : T.panelAlt;
          scene.rect(sx, curY, sw, rh, {
            rx: 2,
            fill: rBg,
            stroke: col,
            sw: 0.8,
            strokeOp: 0.58,
            layer: "annotations",
          });
          scene.rect(sx, curY, 3.2, rh, { fill: col, opacity: 0.92, layer: "annotations" });
          if (lbl) {
            scene.text(lbl, sx + 9, curY + 12.5, {
              size: 8.3,
              weight: 700,
              ls: 0.65,
              fill: T.ink ? "#121212" : resolveColor(T, rw.tone || rw.color || "emerald", "text"),
              anchor: "start",
              layer: "labels",
            });
          }
          lines.forEach((ln, li) => {
            scene.text(ln, sx + 9, curY + (lbl ? 24.5 : 14) + li * 11.4, {
              size: 8.7,
              weight: 600,
              italic: !!rw.italic,
              fill: T.pen,
              anchor: "start",
              layer: "labels",
            });
          });
          scene.hit({
            id: rw.id || `ldg_${sIdx}_${i}`,
            shape: "rect",
            x: sx,
            y: curY,
            w: sw,
            h: rh,
            rx: 2,
            title: lbl || sec.heading || "Ledger Entry",
            subtitle: sec.heading || "",
            badges: lbl ? [lbl] : [],
            note: rw.note || rw.text || "",
            color: col,
          });
          curY += rh + rowGap;
        });
      } else {
        // Generic analytical cards fallback
        const items = Array.isArray(sec.items) ? sec.items : [];
        items.forEach((it, i) => {
          if (curY >= maxY - 26) return;
          const col = resolveColor(T, it.tone || it.color || "cyan", "accent");
          const lines = wrapText(String(it.text || it.note || ""), sw - 18, 8.8, { italic: true, maxLines: 2 });
          const ch = Math.max(40, 22 + lines.length * 11.5);
          const cardFill = T.ink ? "#ffffff" : T.mix(panelBg, col, T.dark ? 0.12 : 0.08);
          scene.rect(sx, curY, sw, ch, { rx: 2.5, fill: cardFill, stroke: col, sw: 0.9, strokeOp: 0.78, layer: "nodes" });
          scene.rect(sx, curY, 3, ch, { rx: 1, fill: col, opacity: 0.9, layer: "nodes" });
          const ft = fitText(String(it.title || it.name || ""), sw - 20, 10.4, 8.2);
          scene.text(ft.text, sx + 9, curY + 15, { size: ft.size, weight: 700, fill: T.pen, anchor: "start", layer: "labels" });
          lines.forEach((ln, li) => {
            scene.text(ln, sx + 9, curY + 27.5 + li * 11.2, {
              size: 8.8,
              weight: 600,
              italic: true,
              fill: T.muted,
              anchor: "start",
              layer: "labels",
            });
          });
          scene.hit({
            id: it.id || `card_${sIdx}_${i}`,
            shape: "rect",
            x: sx,
            y: curY,
            w: sw,
            h: ch,
            rx: 2.5,
            title: it.title || it.name || "",
            subtitle: it.subtitle || "",
            badges: it.badge ? [String(it.badge)] : [],
            note: it.note || it.text || "",
            color: col,
          });
          curY += ch + 7;
        });
      }
    });
  }

  // ========================== PANEL III: BOTTOM SYNCHRONIZED SCALE STRIP ==========================
  function buildStripPanel(scene, spec, T, panel) {
    const st = spec.strip;
    if (!st) return;
    const { panelBg } = drawPanel(scene, T, panel.x, panel.y, panel.w, panel.h, st.title || "III · SCALE STRIP", st.subtitle || st.tag || "", 26);

    const mode = String(st.mode || "cascade").toLowerCase();
    const milestones = Array.isArray(st.milestones) ? st.milestones : [];

    if (mode === "log" || mode === "linear") {
      // Continuous Physical Scale / Telemetry Ruler spanning full plate width
      const hasOrigin = !!st.origin;
      const rx0 = panel.x + (hasOrigin ? 86 : 44);
      const rx1 = panel.x + panel.w - 30;
      const ry = panel.y + 102;
      const dom = Array.isArray(st.domain) && st.domain.length === 2 ? st.domain : [0.03, 60000];
      const isLog = mode === "log";
      const d0 = isLog ? Math.log10(Math.max(1e-9, num(dom[0], 0.03))) : num(dom[0], 0);
      const d1 = isLog ? Math.log10(Math.max(1e-9, num(dom[1], 60000))) : num(dom[1], 100);
      const span = Math.max(1e-6, d1 - d0);
      const RX = (val) => {
        const v = isLog ? Math.log10(Math.max(1e-9, num(val, dom[0]))) : num(val, dom[0]);
        return rx0 + clamp((v - d0) / span, 0, 1) * (rx1 - rx0);
      };

      // Optional left origin emblem (e.g., Sol)
      if (hasOrigin) {
        drawOriginEmblem(scene, panel.x + 42, ry, st.origin.label || "", T);
      }

      // Optional highlighted horizon / threshold band along spine
      if (st.horizon && st.horizon.from !== undefined && st.horizon.to !== undefined) {
        const hx0 = RX(st.horizon.from);
        const hx1 = RX(st.horizon.to);
        const hCol = resolveColor(T, st.horizon.tone || "coral", "accent");
        scene.rect(hx0, ry - 13, Math.max(8, hx1 - hx0), 19, {
          rx: 2,
          fill: hCol,
          fillOp: T.ink ? 0.06 : T.dark ? 0.12 : 0.09,
          stroke: hCol,
          sw: 0.75,
          dash: [4, 3],
          strokeOp: 0.6,
          layer: "bands",
        });
        if (st.horizon.label) {
          const fh = fitText(String(st.horizon.label).toUpperCase(), Math.max(40, hx1 - hx0 - 16), 8.0, 6.8, { ls: 0.7 });
          scene.text(fh.text, (hx0 + hx1) * 0.5, ry - 4.5, {
            size: fh.size,
            weight: 700,
            ls: 0.7,
            fill: T.ink ? T.pen : resolveColor(T, st.horizon.tone || "coral", "text"),
            anchor: "middle",
            layer: "annotations",
          });
        }
      }

      // Main spine
      const spineCol = T.ink ? T.pen : T.accent2;
      scene.line(rx0, ry, rx1, ry, { stroke: spineCol, sw: 1.6, layer: "grid" });

      // Minor & Major ticks
      if (isLog) {
        const minExp = Math.floor(d0);
        const maxExp = Math.ceil(d1);
        for (let exp = minExp; exp <= maxExp; exp++) {
          const base = Math.pow(10, exp);
          for (let m = 1; m <= 9; m++) {
            const val = base * m;
            if (val < dom[0] || val > dom[1]) continue;
            const tx = RX(val);
            const isMaj = m === 1;
            scene.line(tx, ry - (isMaj ? 6.0 : 3.0), tx, ry + (isMaj ? 6.0 : 3.0), {
              stroke: isMaj ? (T.ink ? T.pen : T.trim) : spineCol,
              sw: isMaj ? 1.15 : 0.6,
              opacity: isMaj ? 0.92 : 0.45,
              layer: "grid",
            });
          }
        }
      }
      const ticks = Array.isArray(st.ticks) ? st.ticks : [];
      for (const tk of ticks) {
        const tx = RX(tk.value);
        scene.line(tx, ry - 6.0, tx, ry + 6.0, { stroke: T.ink ? T.pen : T.trim, sw: 1.15, layer: "grid" });
        scene.text(String(tk.label), tx, ry + 14.5, {
          size: 8.4,
          weight: 700,
          fill: T.muted,
          anchor: "middle",
          layer: "labels",
        });
      }

      // Optional directional telemetry / propagation beams above & below spine
      const beams = Array.isArray(st.beams) ? st.beams : [];
      for (const bm of beams) {
        const bx0 = RX(bm.from);
        const bx1 = RX(bm.to);
        const isTop = bm.side !== "bottom";
        const by = isTop ? ry - 22 : ry + 26;
        const bCol = resolveColor(T, bm.tone || (isTop ? "gold" : "coral"), "stroke");
        const dir = bx1 >= bx0 ? 0 : Math.PI;
        const endShift = bx1 >= bx0 ? -5 : 5;
        scene.line(bx0, by, bx1 + endShift, by, {
          stroke: bCol,
          sw: 1.85,
          dash: parseDash(bm.dash ?? bm.dashed),
          layer: "links",
        });
        scene.arrow(bx1, by, dir, { len: 6.8, halfW: 3.0, fill: bCol, layer: "links" });
        if (bm.label) {
          const frac = clamp(num(bm.labelFrac, 0.5), 0.12, 0.88);
          const lx = rx0 + frac * (rx1 - rx0);
          const fl = fitText(String(bm.label).toUpperCase(), 380, 8.0, 6.8, { ls: 0.65 });
          const pw = estWidth(fl.text, fl.size, { ls: 0.65 }) * 1.16 + 18;
          scene.rect(lx - pw * 0.5, by - 7.5, pw, 14, {
            rx: 2,
            fill: panelBg,
            fillOp: 0.96,
            stroke: bCol,
            sw: 0.65,
            strokeOp: 0.68,
            layer: "labels",
          });
          scene.text(fl.text, lx, by + 2.6, {
            size: fl.size,
            weight: 700,
            ls: 0.65,
            fill: T.ink ? T.pen : resolveColor(T, bm.tone || (isTop ? "gold" : "coral"), "text"),
            anchor: "middle",
            layer: "labels",
          });
        }
      }

      // Place alternating top & bottom milestone cards with automatic non-overlap resolution
      const cardWDef = 210;
      const topCards = [];
      const botCards = [];
      milestones.forEach((ms, idx) => {
        const mx = RX(ms.value);
        const side = ms.side || (idx % 2 === 0 ? "top" : "bottom");
        const cw = clamp(num(ms.cardW, cardWDef), 150, 260);
        const cx = clamp(mx - cw * 0.5, panel.x + 12, panel.x + panel.w - cw - 12);
        const rec = { ms, idx, mx, side, cw, cx };
        if (side === "top") topCards.push(rec);
        else botCards.push(rec);
      });

      const resolveOverlap = (arr) => {
        arr.sort((a, b) => a.cx - b.cx);
        for (let i = 1; i < arr.length; i++) {
          const minX = arr[i - 1].cx + arr[i - 1].cw + 12;
          if (arr[i].cx < minX) arr[i].cx = minX;
        }
        // Pull back from right edge if pushed past panel right
        for (let i = arr.length - 1; i >= 0; i--) {
          const maxRight = i === arr.length - 1 ? panel.x + panel.w - 12 : arr[i + 1].cx - 12;
          if (arr[i].cx + arr[i].cw > maxRight) {
            arr[i].cx = Math.max(panel.x + 12, maxRight - arr[i].cw);
          }
        }
      };
      resolveOverlap(topCards);
      resolveOverlap(botCards);

      const allPlaced = [...topCards, ...botCards];
      for (const item of allPlaced) {
        const { ms, idx, mx, side, cw, cx } = item;
        const isTop = side === "top";
        const cardH = 38;
        const cy = isTop ? panel.y + 32 : panel.y + panel.h - cardH - 5;
        const col = resolveColor(T, ms.tone || ms.color || "cyan", "accent");
        const anchorY = isTop ? cy + cardH : cy;
        const anchorX = clamp(mx, cx + 14, cx + cw - 14);
        const midY = isTop ? anchorY + 7 : anchorY - 7;

        // Hairline stepped leader from ruler dot to card
        scene.path(`M${r2(mx)} ${r2(ry)} L${r2(mx)} ${r2(midY)} L${r2(anchorX)} ${r2(anchorY)}`, {
          fill: "none",
          stroke: col,
          sw: 0.95,
          opacity: 0.72,
          layer: "links",
        });

        // Ruler dot
        if (!T.ink) scene.circle(mx, ry, 7, { fill: col, fillOp: 0.2, layer: "nodes" });
        scene.circle(mx, ry, 4.2, { fill: panelBg, stroke: col, sw: 1.65, layer: "nodes" });
        scene.circle(mx, ry, 1.8, { fill: col, layer: "nodes" });

        // Milestone card
        const cBg = T.ink ? "#ffffff" : T.mix(panelBg, col, T.dark ? 0.14 : 0.08);
        scene.rect(cx, cy, cw, cardH, {
          rx: 2.5,
          fill: cBg,
          stroke: col,
          sw: 0.9,
          strokeOp: 0.8,
          layer: "nodes",
        });
        scene.rect(cx, cy, 3, cardH, { rx: 1, fill: col, opacity: 0.92, layer: "nodes" });

        const metricStr = ms.metric ? String(ms.metric) : "";
        const mW = metricStr ? estWidth(metricStr, 8.2) + 8 : 0;
        const fn = fitText(String(ms.title || ms.name || ""), cw - mW - 14, 10.2, 8.0);
        scene.text(fn.text, cx + 8, cy + 14.5, {
          size: fn.size,
          weight: 700,
          fill: T.pen,
          anchor: "start",
          layer: "labels",
        });
        if (metricStr) {
          scene.text(metricStr, cx + cw - 7, cy + 14.5, {
            size: 8.2,
            weight: 700,
            fill: T.ink ? T.muted : resolveColor(T, ms.tone || ms.color || "cyan", "text"),
            anchor: "end",
            layer: "labels",
          });
        }
        if (ms.subtitle || ms.caption) {
          const fs = fitText(String(ms.subtitle || ms.caption), cw - 14, 8.6, 7.2, { italic: true });
          scene.text(fs.text, cx + 8, cy + 29.5, {
            size: fs.size,
            weight: 600,
            italic: true,
            fill: T.muted,
            anchor: "start",
            layer: "labels",
          });
        }

        const rel = Array.isArray(ms.relatedIds) ? ms.relatedIds : [];
        scene.hit({
          id: ms.id || "ms_" + idx,
          shape: "rect",
          x: cx,
          y: cy,
          w: cw,
          h: cardH,
          rx: 2.5,
          title: ms.title || ms.name || "",
          subtitle: metricStr,
          badges: ms.badge ? [String(ms.badge)] : [],
          note: ms.note || ms.subtitle || ms.caption || "",
          color: col,
          relatedIds: rel,
        });
      }
      return;
    }

    // Mode B: Ordered Stage / Dimensional Collapse Cascade across full width
    const n = milestones.length;
    if (!n) return;
    const padX = 14;
    const gap = 22;
    const innerW = panel.w - padX * 2;
    const cardW = (innerW - gap * (n - 1)) / n;
    const railY = panel.y + 42;
    const cardY = panel.y + 58;
    const cardH = panel.h - 66;

    // Top synchronized progression rail
    const railX0 = panel.x + padX + cardW * 0.5;
    const railX1 = panel.x + panel.w - padX - cardW * 0.5;
    if (n > 1) {
      scene.line(railX0, railY, railX1, railY, {
        stroke: T.border,
        sw: 1.4,
        opacity: 0.72,
        layer: "links",
      });
    }

    milestones.forEach((ms, idx) => {
      const cx = panel.x + padX + idx * (cardW + gap);
      const midX = cx + cardW * 0.5;
      const col = resolveColor(T, ms.tone || ms.color || "cyan", "accent");

      // Rail node & drop stem
      scene.line(midX, railY + 4, midX, cardY, { stroke: col, sw: 0.9, opacity: 0.65, layer: "links" });
      scene.circle(midX, railY, 4.5, { fill: panelBg, stroke: col, sw: 1.6, layer: "nodes" });
      scene.circle(midX, railY, 2.0, { fill: col, layer: "nodes" });

      // Transition arrow & label to next stage
      if (idx < n - 1) {
        const ax1 = cx + cardW + 3;
        const ax2 = cx + cardW + gap - 3;
        const ay = cardY + cardH * 0.5;
        const tCol = resolveColor(T, ms.transitionTone || "coral", "stroke");
        scene.line(ax1, ay, ax2 - 4, ay, { stroke: tCol, sw: 1.75, layer: "links" });
        scene.arrow(ax2, ay, 0, { len: 6.4, halfW: 2.9, fill: tCol, layer: "links" });

        // Rail transition arrow + tag
        const rMid = cx + cardW + gap * 0.5;
        if (ms.transition) {
          const ft = fitText(String(ms.transition), Math.max(44, cardW * 0.7), 7.8, 6.8, { italic: true });
          const pw = estWidth(ft.text, ft.size, { italic: true }) * 1.14 + 12;
          scene.rect(rMid - pw * 0.5, railY - 7, pw, 13.5, {
            rx: 2,
            fill: panelBg,
            stroke: tCol,
            sw: 0.6,
            strokeOp: 0.6,
            layer: "labels",
          });
          scene.text(ft.text, rMid, railY + 2.5, {
            size: ft.size,
            weight: 700,
            italic: true,
            fill: tCol,
            anchor: "middle",
            layer: "labels",
          });
        }
      }

      // Stage card body
      const cBg = T.ink ? "#ffffff" : T.mix(panelBg, col, T.dark ? 0.13 : 0.075);
      scene.rect(cx, cardY, cardW, cardH, {
        rx: 2.5,
        fill: cBg,
        stroke: col,
        sw: 1.0,
        strokeOp: 0.82,
        layer: "nodes",
      });
      scene.rect(cx, cardY, cardW, 3.2, { fill: col, opacity: 0.92, layer: "nodes" });

      // Pure vector stage/dimension geometric icon
      drawStageIcon(scene, cx + 21, cardY + 24, ms.icon, col, cBg, T);

      // Metric badge top-right
      const metric = ms.metric ? String(ms.metric) : "";
      const mW = metric ? estWidth(metric.toUpperCase(), 7.4, { ls: 0.45 }) * 1.12 + 12 : 0;
      if (metric) {
        const mx = cx + cardW - mW - 7;
        const my = cardY + 8.5;
        scene.rect(mx, my, mW, 13.5, {
          rx: 2,
          fill: T.ink ? "#efefef" : T.mix(cBg, col, T.dark ? 0.24 : 0.16),
          stroke: col,
          sw: 0.65,
          strokeOp: 0.72,
          layer: "labels",
        });
        scene.text(metric.toUpperCase(), mx + mW * 0.5, my + 9.5, {
          size: 7.4,
          weight: 700,
          ls: 0.45,
          fill: T.ink ? "#121212" : resolveColor(T, ms.tone || ms.color || "cyan", "text"),
          anchor: "middle",
          layer: "labels",
        });
      }

      // Title & subtitle next to icon
      const tx = cx + 39;
      const titleMaxW = Math.max(40, cardW - 46 - (mW ? mW + 5 : 0));
      const ft = fitText(String(ms.title || ms.name || ""), titleMaxW, 10.8, 8.2);
      scene.text(ft.text, tx, cardY + 19, {
        size: ft.size,
        weight: 700,
        fill: T.pen,
        anchor: "start",
        layer: "labels",
      });
      if (ms.subtitle) {
        const fs = fitText(String(ms.subtitle), cardW - 46, 8.6, 7.2, { italic: true });
        scene.text(fs.text, tx, cardY + 32.5, {
          size: fs.size,
          weight: 600,
          italic: true,
          fill: T.ink ? T.muted : resolveColor(T, ms.tone || ms.color || "cyan", "text"),
          anchor: "start",
          layer: "labels",
        });
      }

      scene.line(cx + 9, cardY + 42.5, cx + cardW - 9, cardY + 42.5, {
        stroke: col,
        sw: 0.55,
        opacity: 0.4,
        layer: "ornaments",
      });

      const bodyLines = Array.isArray(ms.lines)
        ? ms.lines
        : ms.summary
          ? wrapText(String(ms.summary), cardW - 18, 8.9, { maxLines: 4 })
          : [];
      let ly = cardY + 56.5;
      for (const ln of bodyLines) {
        if (ly > cardY + cardH - 5) break;
        const fl = fitText(ln, cardW - 18, 8.9, 7.4);
        scene.text(fl.text, cx + 9, ly, {
          size: fl.size,
          weight: 600,
          fill: T.muted,
          anchor: "start",
          layer: "labels",
        });
        ly += 12.6;
      }

      const rel = Array.isArray(ms.relatedIds) ? ms.relatedIds : [];
      scene.hit({
        id: ms.id || "stage_" + idx,
        shape: "rect",
        x: cx,
        y: cardY,
        w: cardW,
        h: cardH,
        rx: 2.5,
        title: ms.title || ms.name || "",
        subtitle: ms.subtitle || metric,
        badges: metric ? [metric] : [],
        note: ms.note || bodyLines.join(" "),
        color: col,
        relatedIds: rel,
      });
    });
  }

  // ========================== MAIN ARCHETYPE BUILDER ==========================
  function buildPhaseSpace(scene, spec, c, geo, data) {
    const T = theme(c);
    const s = spec && typeof spec === "object" ? spec : {};

    const box = drawPlateChrome(scene, c, {
      kicker: geo?.kicker || s.kicker || "MYTHOGRAPH ANALYTICAL FOLIO · PHASE-SPACE PLATE",
      title: s.title || data?.name || "Phase-Space Plate",
      subtitle: geo?.subtitle || s.subtitle || "",
      edition: geo?.edition || s.edition || "",
      footerLeft: s.footerLeft || "",
      footerRight: s.footerRight || "",
    });

    const hasSidebar = Boolean(s.sidebar && (Array.isArray(s.sidebar.sections) || Array.isArray(s.sidebar.items)));
    const hasStrip = Boolean(s.strip && Array.isArray(s.strip.milestones) && s.strip.milestones.length);

    const gapX = 14;
    const gapY = 12;
    const stripH = hasStrip ? 176 : 0;
    const upperH = box.height - (hasStrip ? stripH + gapY : 0);
    const sidebarW = hasSidebar ? 456 : 0;
    const plotW = box.width - (hasSidebar ? sidebarW + gapX : 0);

    const plotPanel = { x: box.leftX, y: box.topY, w: plotW, h: upperH };
    buildPlotPanel(scene, s, T, plotPanel);

    if (hasSidebar) {
      const sidePanel = { x: box.leftX + plotW + gapX, y: box.topY, w: sidebarW, h: upperH };
      buildSidebarPanel(scene, s, T, sidePanel);
    }

    if (hasStrip) {
      const stripPanel = { x: box.leftX, y: box.topY + upperH + gapY, w: box.width, h: stripH };
      buildStripPanel(scene, s, T, stripPanel);
    }
  }

  registry.register("phase-space", buildPhaseSpace);
})();
