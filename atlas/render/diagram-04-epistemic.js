// Mythograph v3 Diagram Archetype 04: Epistemic Nesting & Confidence Ledger
// Renders nested/overlapping Euler containment hulls, cognitive/epistemic transfer vectors,
// and a synchronized multi-tier epistemic confidence audit ledger via AtlasScene.
((sceneMod, registry) => {
  "use strict";
  if (!sceneMod || !registry) return;

  const { num, r1, r2, theme, estWidth, wrapText, fitText, drawPlateChrome, luminance } = sceneMod;

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, num(v, lo)));
  }

  function normCertainty(raw) {
    const s = String(raw || "stated").toLowerCase().trim();
    if (s === "stated" || s === "confirmed" || s === "canonical" || s === "solid" || s === "i" || s === "1" || s === "tier-1") {
      return "stated";
    }
    if (s === "implied" || s === "inferred" || s === "deduced" || s === "dashed" || s === "ii" || s === "2" || s === "tier-2") {
      return "implied";
    }
    return "unreliable";
  }

  function strokeDashFor(style) {
    const s = String(style || "solid").toLowerCase();
    if (s === "dashed") return [6, 3.4];
    if (s === "dotted") return [2.1, 2.7];
    if (s === "dashdot") return [6.5, 2.5, 1.8, 2.5];
    return null;
  }

  function chamferRectPath(x, y, w, h, c) {
    const ch = Math.max(2, Math.min(num(c, 8), w * 0.25, h * 0.25));
    return (
      `M${r2(x + ch)} ${r2(y)} H${r2(x + w - ch)} L${r2(x + w)} ${r2(y + ch)} ` +
      `V${r2(y + h - ch)} L${r2(x + w - ch)} ${r2(y + h)} H${r2(x + ch)} ` +
      `L${r2(x)} ${r2(y + h - ch)} V${r2(y + ch)} Z`
    );
  }

  function capsulePath(cx, cy, rx, ry) {
    const x = cx - rx;
    const y = cy - ry;
    const w = rx * 2;
    const h = ry * 2;
    const rad = Math.min(rx * 0.56, ry * 0.72, 44);
    return (
      `M${r2(x + rad)} ${r2(y)} H${r2(x + w - rad)} ` +
      `Q${r2(x + w)} ${r2(y)} ${r2(x + w)} ${r2(y + rad)} ` +
      `V${r2(y + h - rad)} Q${r2(x + w)} ${r2(y + h)} ${r2(x + w - rad)} ${r2(y + h)} ` +
      `H${r2(x + rad)} Q${r2(x)} ${r2(y + h)} ${r2(x)} ${r2(y + h - rad)} ` +
      `V${r2(y + rad)} Q${r2(x)} ${r2(y)} ${r2(x + rad)} ${r2(y)} Z`
    );
  }

  function star4Path(cx, cy, r) {
    const ir = r * 0.34;
    return (
      `M${r2(cx)} ${r2(cy - r)} L${r2(cx + ir)} ${r2(cy - ir)} ` +
      `L${r2(cx + r)} ${r2(cy)} L${r2(cx + ir)} ${r2(cy + ir)} ` +
      `L${r2(cx)} ${r2(cy + r)} L${r2(cx - ir)} ${r2(cy + ir)} ` +
      `L${r2(cx - r)} ${r2(cy)} L${r2(cx - ir)} ${r2(cy - ir)} Z`
    );
  }

  function diamondPath(cx, cy, rx, ry) {
    return `M${r2(cx)} ${r2(cy - ry)} L${r2(cx + rx)} ${r2(cy)} L${r2(cx)} ${r2(cy + ry)} L${r2(cx - rx)} ${r2(cy)} Z`;
  }

  function quadPoint(p0, cp, p1, t) {
    const u = 1 - t;
    return [
      u * u * p0[0] + 2 * u * t * cp[0] + t * t * p1[0],
      u * u * p0[1] + 2 * u * t * cp[1] + t * t * p1[1],
    ];
  }

  function quadTangentAngle(p0, cp, p1, t) {
    const dx = 2 * (1 - t) * (cp[0] - p0[0]) + 2 * t * (p1[0] - cp[0]);
    const dy = 2 * (1 - t) * (cp[1] - p0[1]) + 2 * t * (p1[1] - cp[1]);
    return Math.atan2(dy, dx);
  }

  function contrastOn(bgHex, T) {
    const lum = luminance(bgHex);
    if (T.ink) return lum < 0.5 ? "#ffffff" : "#121212";
    return lum < 0.48 ? "#fbf6ea" : "#21170e";
  }

  function tierColors(certainty, rawTint, T) {
    const cert = normCertainty(certainty);
    const defaultHex =
      cert === "stated" ? "#245b43" : cert === "implied" ? "#9c6012" : "#8c2b40";
    const baseHex = rawTint || defaultHex;
    if (T.ink) {
      if (cert === "stated") {
        return {
          stroke: "#141414",
          fill: "#181818",
          headerBg: "#e9e9e9",
          cardTint: "#f7f7f7",
          text: "#121212",
          onFill: "#ffffff",
        };
      }
      if (cert === "implied") {
        return {
          stroke: "#2e2e2e",
          fill: "#4b4b4b",
          headerBg: "#f0f0f0",
          cardTint: "#fafafa",
          text: "#222222",
          onFill: "#ffffff",
        };
      }
      return {
        stroke: "#262626",
        fill: "#ffffff",
        headerBg: "#f5f5f5",
        cardTint: "#ffffff",
        text: "#181818",
        onFill: "#121212",
      };
    }
    if (T.dark) {
      const stroke = T.stroke(baseHex);
      const fill = T.mix(T.panel, baseHex, cert === "unreliable" ? 0.28 : 0.42);
      const headerBg = T.mix(T.panelAlt, baseHex, 0.34);
      const cardTint = T.mix(T.panel, baseHex, 0.14);
      const text = T.text(baseHex);
      return {
        stroke,
        fill,
        headerBg,
        cardTint,
        text,
        onFill: "#f7efe0",
      };
    }
    const stroke = T.stroke(baseHex);
    const fill = stroke;
    const headerBg = T.mix(T.panel, baseHex, 0.19);
    const cardTint = T.mix(T.panel, baseHex, 0.08);
    const text = T.text(baseHex);
    return {
      stroke,
      fill,
      headerBg,
      cardTint,
      text,
      onFill: contrastOn(fill, T),
    };
  }

  // Crisp inline vector certainty glyph (zero Unicode glyph fallback)
  function drawCertaintyGlyph(scene, certainty, cx, cy, r, fg, bg, layer) {
    const cert = normCertainty(certainty);
    if (cert === "stated") {
      scene.circle(cx, cy, r, { fill: fg, stroke: fg, sw: 0.8, layer });
      return;
    }
    if (cert === "implied") {
      scene.circle(cx, cy, r, { fill: bg || "none", stroke: fg, sw: 1.15, layer });
      scene.path(`M${r2(cx)} ${r2(cy - r)} A${r2(r)} ${r2(r)} 0 0 0 ${r2(cx)} ${r2(cy + r)} Z`, {
        fill: fg,
        stroke: "none",
        layer,
      });
      return;
    }
    scene.circle(cx, cy, r, { fill: bg || "none", stroke: fg, sw: 1.35, layer });
    scene.circle(cx, cy, r * 0.42, { fill: "none", stroke: fg, sw: 0.75, layer });
  }

  // Numbered cross-reference medallion anchoring left Euler items to right ledger claims
  function drawRefMedallion(scene, refLabel, cx, cy, r, certainty, tintHex, T, layer) {
    const cert = normCertainty(certainty);
    const col = tierColors(cert, tintHex, T);
    scene.circle(cx, cy, r + 1.6, { fill: T.panel, fillOp: 0.94, stroke: "none", layer });
    if (cert === "unreliable") {
      const bg = T.dark ? T.mix(T.panel, col.stroke, 0.22) : T.ink ? "#ffffff" : T.mix(T.panel, col.stroke, 0.14);
      scene.circle(cx, cy, r, { fill: bg, stroke: col.stroke, sw: 1.35, layer });
      scene.circle(cx, cy, r - 2.1, { fill: "none", stroke: col.stroke, sw: 0.8, dash: [2.1, 1.5], layer });
      scene.text(String(refLabel), cx, cy + r * 0.34, {
        size: Math.max(8.2, r * 1.05),
        weight: 700,
        fill: T.dark ? col.stroke : col.text,
        anchor: "middle",
        layer,
      });
      return;
    }
    if (cert === "implied") {
      const bg = T.dark ? col.fill : T.ink ? "#464646" : col.fill;
      scene.circle(cx, cy, r, { fill: bg, stroke: col.stroke, sw: 1.3, layer });
      scene.circle(cx, cy, r - 2.0, {
        fill: "none",
        stroke: T.dark ? col.stroke : "#fbf6ea",
        sw: 0.65,
        opacity: 0.6,
        layer,
      });
      scene.text(String(refLabel), cx, cy + r * 0.34, {
        size: Math.max(8.2, r * 1.05),
        weight: 700,
        fill: col.onFill,
        anchor: "middle",
        layer,
      });
      return;
    }
    scene.circle(cx, cy, r, { fill: col.fill, stroke: col.stroke, sw: 1.25, layer });
    scene.text(String(refLabel), cx, cy + r * 0.34, {
      size: Math.max(8.2, r * 1.05),
      weight: 700,
      fill: col.onFill,
      anchor: "middle",
      layer,
    });
  }

  // Distinct pure-vector archival entity emblems (person, memory, persona, artifact, voice, god, dead, composite)
  function drawEntitySeal(scene, kind, cx, cy, r, rawColor, T, layer) {
    const k = String(kind || "person").toLowerCase();
    const stroke = T.ink ? "#181818" : T.stroke(rawColor);
    const fillSoft = T.ink ? "#ffffff" : T.dark ? T.mix(T.panel, rawColor, 0.32) : T.mix(T.panel, rawColor, 0.16);
    const accent = T.ink ? "#1c1c1c" : T.dark ? T.stroke(rawColor) : stroke;

    // Outer halo ring so emblem separates sharply from crossing container boundaries
    scene.circle(cx, cy, r + 2.3, { fill: T.panel, fillOp: 0.94, stroke: "none", layer });

    if (k === "artifact") {
      const rx = r * 1.02;
      const ry = r * 1.18;
      scene.path(diamondPath(cx, cy, rx, ry), { fill: fillSoft, stroke, sw: 1.45, layer });
      scene.path(diamondPath(cx, cy, rx * 0.48, ry * 0.48), { fill: accent, stroke: "none", layer });
      return;
    }

    if (k === "voice" || k === "god") {
      const s = r * 2.02;
      scene.path(chamferRectPath(cx - s * 0.5, cy - s * 0.5, s, s, r * 0.54), {
        fill: fillSoft,
        stroke,
        sw: 1.4,
        layer,
      });
      scene.circle(cx, cy, r * 0.38, { fill: accent, stroke: "none", layer });
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2;
        scene.line(
          cx + Math.cos(ang) * (r * 0.54),
          cy + Math.sin(ang) * (r * 0.54),
          cx + Math.cos(ang) * (r * 0.82),
          cy + Math.sin(ang) * (r * 0.82),
          { stroke: accent, sw: 1.0, layer },
        );
      }
      return;
    }

    if (k === "memory") {
      scene.circle(cx, cy, r, { fill: fillSoft, stroke, sw: 1.3, dash: [2.4, 1.8], layer });
      scene.path(star4Path(cx, cy, r * 0.64), { fill: accent, stroke: "none", layer });
      return;
    }

    if (k === "persona") {
      scene.circle(cx, cy, r, { fill: fillSoft, stroke, sw: 1.45, layer });
      const ir = r * 0.66;
      scene.path(`M${r2(cx)} ${r2(cy - ir)} A${r2(ir)} ${r2(ir)} 0 0 0 ${r2(cx)} ${r2(cy + ir)} Z`, {
        fill: accent,
        stroke: "none",
        layer,
      });
      scene.circle(cx, cy, ir, { fill: "none", stroke: accent, sw: 0.9, layer });
      return;
    }

    if (k === "composite") {
      scene.circle(cx, cy, r, { fill: fillSoft, stroke, sw: 1.45, layer });
      const d = r * 0.25;
      const ir = r * 0.44;
      scene.circle(cx - d, cy, ir, { fill: accent, fillOp: 0.35, stroke: accent, sw: 1.05, layer });
      scene.circle(cx + d, cy, ir, { fill: "none", stroke: accent, sw: 1.05, layer });
      return;
    }

    if (k === "dead") {
      scene.circle(cx, cy, r, { fill: fillSoft, stroke, sw: 1.35, layer });
      scene.circle(cx, cy, r * 0.58, { fill: "none", stroke: accent, sw: 0.9, dash: [2, 1.6], layer });
      const arm = r * 0.36;
      scene.line(cx - arm, cy, cx + arm, cy, { stroke: accent, sw: 1.1, layer });
      scene.line(cx, cy - arm, cx, cy + arm, { stroke: accent, sw: 1.1, layer });
      return;
    }

    // Default: "person"
    scene.circle(cx, cy, r, { fill: fillSoft, stroke, sw: 1.45, layer });
    scene.circle(cx, cy, r * 0.46, { fill: accent, stroke: "none", layer });
  }

  function kindLabel(kind) {
    const map = {
      person: "Person",
      composite: "Composite Mind",
      memory: "Memory / Echo",
      persona: "Persona / Mask",
      artifact: "Artifact / Record",
      voice: "Voice / Authority",
      god: "Divine / Upload",
      dead: "Deceased / Remains",
    };
    return map[String(kind || "person").toLowerCase()] || String(kind || "Entity");
  }

  function resolveCoordX(v, box) {
    const n = num(v, 0.5);
    if (n >= 0 && n <= 1.0001) return box.x + n * box.w;
    return clamp(n, box.x + 2, box.x + box.w - 2);
  }

  function resolveCoordY(v, box) {
    const n = num(v, 0.5);
    if (n >= 0 && n <= 1.0001) return box.y + n * box.h;
    return clamp(n, box.y + 2, box.y + box.h - 2);
  }

  function resolveSizeX(v, box) {
    const n = num(v, 0.15);
    if (n >= 0 && n <= 1.0001) return n * box.w;
    return clamp(n, 4, box.w);
  }

  function resolveSizeY(v, box) {
    const n = num(v, 0.15);
    if (n >= 0 && n <= 1.0001) return n * box.h;
    return clamp(n, 4, box.h);
  }

  function buildEpistemic(scene, spec, c, geo, data, dv = null) {
    const T = theme(c);
    const S = spec && typeof spec === "object" ? spec : {};

    const dynMode = dv?.mode || null;
    const dynLens = dv?.lens || null;
    const dynFocusId = dv?.focusId || null;
    const dynStep = dv?.step !== undefined && dv?.step !== null && Number.isFinite(dv.step) ? Math.round(dv.step) : null;
    const isDynamic = Boolean(dynMode || dynLens || dynFocusId || dynStep !== null);
    const epiMode = dynMode || "all"; // "all" | "narrator-mask" | "tier-1" | "gaps-2-3"
    const stagesSpec = Array.isArray(S.stages) ? S.stages : [];
    const activeStageIdx =
      dynStep !== null && stagesSpec.length
        ? Math.max(0, Math.min(stagesSpec.length - 1, dynStep))
        : null;
    const maskSpec = geo?.dynamic?.narratorMask || S.narratorMask || {};
    const concealedContainerSet = new Set(Array.isArray(maskSpec.concealedContainers) ? maskSpec.concealedContainers.map(String) : []);
    const concealedEntitySet = new Set(Array.isArray(maskSpec.concealedEntities) ? maskSpec.concealedEntities.map(String) : []);
    const concealedTransferSet = new Set(Array.isArray(maskSpec.concealedTransfers) ? maskSpec.concealedTransfers.map(String) : []);

    const chrome = drawPlateChrome(scene, c, {
      kicker: geo?.kicker || S.kicker || "MYTHOGRAPH · EPISTEMIC ARCHITECTURE",
      title: S.title || data?.name || data?.title || "Epistemic Containment & Confidence Ledger",
      subtitle: geo?.subtitle || S.subtitle || "",
      edition: geo?.edition || S.edition || "",
      footerLeft: S.footerLeft || geo?.note || "",
      footerRight: S.footerRight || "MYTHOGRAPH · EPISTEMIC PLATE",
      compactHeader: false,
    });

    // Bottom visual grammar key strip sits cleanly inside chrome above colophon divider
    const keyH = 34;
    const keyGap = 8;
    const mainTop = chrome.topY;
    const mainH = chrome.bottomY - mainTop - keyH - keyGap;
    const keyY = mainTop + mainH + keyGap;

    const gutter = 14;
    const leftRatio = clamp(S.leftRatio ?? 0.582, 0.48, 0.66);
    const leftW = r1((chrome.width - gutter) * leftRatio);
    const rightW = r1(chrome.width - gutter - leftW);
    const leftPanel = { x: chrome.leftX, y: mainTop, w: leftW, h: mainH };
    const rightPanel = { x: chrome.leftX + leftW + gutter, y: mainTop, w: rightW, h: mainH };
    const headerH = 28;

    // ------------------------------------------------------------------
    // 1. OUTER ARCHIVAL PANEL FRAMES (LEFT EULER FIELD + RIGHT LEDGER)
    // ------------------------------------------------------------------
    for (const pan of [leftPanel, rightPanel]) {
      scene.rect(pan.x, pan.y, pan.w, pan.h, {
        rx: 4,
        fill: T.panel,
        fillOp: T.ink ? 1 : 0.92,
        stroke: T.border,
        sw: 1.15,
        layer: "bg",
      });
      scene.rect(pan.x + 0.6, pan.y + 0.6, pan.w - 1.2, headerH, {
        rx: 3.5,
        fill: T.panelAlt,
        stroke: "none",
        layer: "bg",
      });
      scene.line(pan.x, pan.y + headerH, pan.x + pan.w, pan.y + headerH, {
        stroke: T.border,
        sw: 0.95,
        layer: "ornaments",
      });
    }

    // Left panel header
    const fieldTitle = S.fieldTitle || "NESTED CONTAINMENT & COGNITIVE TOPOLOGY";
    const fieldSub = S.fieldSubtitle || "";
    const ftFit = fitText(fieldTitle.toUpperCase(), leftPanel.w * (fieldSub ? 0.58 : 0.92), 9.6, 8.2, { ls: 1.25 });
    scene.text(ftFit.text, leftPanel.x + 12, leftPanel.y + 18, {
      size: ftFit.size,
      ls: 1.25,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });
    if (fieldSub) {
      const fsFit = fitText(fieldSub, leftPanel.w * 0.39, 9.4, 8.0, { italic: true });
      scene.text(fsFit.text, leftPanel.x + leftPanel.w - 12, leftPanel.y + 18, {
        size: fsFit.size,
        italic: true,
        fill: T.muted,
        anchor: "end",
        layer: "titles",
      });
    }

    // ------------------------------------------------------------------
    // 2. TIER LOOKUP & COLOR MAP (FROM spec.tiers)
    // ------------------------------------------------------------------
    const rawTiers = Array.isArray(S.tiers) ? S.tiers : [];
    const tierById = new Map();
    const tierByCert = new Map();
    const tierByIdx = [];
    const tierDefaults = [
      { id: "I", numeral: "I", certainty: "stated", tint: "#245b43", label: "TEXTUALLY STATED" },
      { id: "II", numeral: "II", certainty: "implied", tint: "#9c6012", label: "STRONGLY IMPLIED" },
      { id: "III", numeral: "III", certainty: "unreliable", tint: "#8c2b40", label: "UNRELIABLE / CONTESTED" },
    ];
    rawTiers.forEach((tr, idx) => {
      const def = tierDefaults[idx] || tierDefaults[2];
      const cert = normCertainty(tr.certainty || tr.strokeStyle || def.certainty);
      const info = {
        ...tr,
        id: String(tr.id || def.id),
        numeral: String(tr.numeral || def.numeral),
        certainty: cert,
        tint: tr.tint || def.tint,
        label: String(tr.label || def.label),
        sublabel: tr.sublabel ? String(tr.sublabel) : "",
        items: Array.isArray(tr.items) ? tr.items : [],
      };
      tierById.set(info.id.toLowerCase(), info);
      tierById.set(info.numeral.toLowerCase(), info);
      tierById.set(String(idx + 1), info);
      if (!tierByCert.has(cert)) tierByCert.set(cert, info);
      tierByIdx.push(info);
    });

    function resolveTierInfo(ref) {
      if (ref !== undefined && ref !== null && ref !== "") {
        const key = String(ref).toLowerCase();
        if (tierById.has(key)) return tierById.get(key);
        const cert = normCertainty(key);
        if (tierByCert.has(cert)) return tierByCert.get(cert);
      }
      return tierByIdx[0] || tierDefaults[0];
    }

    // Index ref numerals -> certainty & tint from ledger items so entity badges match ledger automatically
    const refMeta = new Map();
    for (const tr of tierByIdx) {
      for (const it of tr.items) {
        if (it.ref !== undefined && it.ref !== null) {
          refMeta.set(String(it.ref), { certainty: tr.certainty, tint: tr.tint, tierLabel: tr.label, itemId: it.id || null });
        }
      }
    }

    // ------------------------------------------------------------------
    // 3. LEFT PLOT BOX: SUBTLE RETICULE, OPTIONAL ZONES & CONTAINERS
    // ------------------------------------------------------------------
    const plot = {
      x: leftPanel.x + 8,
      y: leftPanel.y + headerH + 6,
      w: leftPanel.w - 16,
      h: leftPanel.h - headerH - 12,
    };

    // Subtle astrolabe / coordinate reticule behind Euler sets
    if (!T.ink) {
      scene.line(plot.x + plot.w * 0.5, plot.y + 8, plot.x + plot.w * 0.5, plot.y + plot.h - 8, {
        stroke: T.grid,
        sw: 0.65,
        dash: [3, 5],
        opacity: T.dark ? 0.25 : 0.35,
        layer: "grid",
      });
      scene.line(plot.x + 8, plot.y + plot.h * 0.5, plot.x + plot.w - 8, plot.y + plot.h * 0.5, {
        stroke: T.grid,
        sw: 0.65,
        dash: [3, 5],
        opacity: T.dark ? 0.25 : 0.35,
        layer: "grid",
      });
    }
    // Delicate engraved corner registration ticks inside plot
    const tick = 8;
    for (const [tx, ty, dx, dy] of [
      [plot.x + 4, plot.y + 4, 1, 1],
      [plot.x + plot.w - 4, plot.y + 4, -1, 1],
      [plot.x + 4, plot.y + plot.h - 4, 1, -1],
      [plot.x + plot.w - 4, plot.y + plot.h - 4, -1, -1],
    ]) {
      scene.line(tx, ty, tx + dx * tick, ty, { stroke: T.border, sw: 0.8, opacity: 0.55, layer: "grid" });
      scene.line(tx, ty, tx, ty + dy * tick, { stroke: T.border, sw: 0.8, opacity: 0.55, layer: "grid" });
    }

    // Optional architectural sub-zones inside left Euler field (spec.zones)
    const zones = Array.isArray(S.zones) ? S.zones : [];
    const zoneBoxes = [];
    zones.forEach((z) => {
      const zx = resolveCoordX(z.x ?? 0, plot);
      const zy = resolveCoordY(z.y ?? 0, plot);
      const zw = resolveSizeX(z.w ?? 0.5, plot);
      const zh = resolveSizeY(z.h ?? 0.5, plot);
      zoneBoxes.push({ id: String(z.id || ""), label: z.label || z.id || "", x: zx, y: zy, w: zw, h: zh });
      const zTint = z.tint || T.trim;
      const zStroke = T.ink ? "#555555" : T.stroke(zTint);
      const zFill = T.ink ? "#fafafa" : T.dark ? T.mix(T.panel, zTint, 0.09) : T.mix(T.panel, zTint, 0.055);
      const zAlpha = isDynamic && dynLens && zones.some((zz) => zz.id === dynLens) ? (z.id === dynLens ? 1 : 0.24) : 1;
      scene.withAlpha(zAlpha, () => {
        scene.rect(zx, zy, zw, zh, {
          rx: 5,
          fill: zFill,
          fillOp: T.ink ? 0.65 : 0.85,
          stroke: zStroke,
          sw: isDynamic && dynLens === z.id ? 1.55 : 0.85,
          strokeOp: T.ink ? 0.55 : 0.45,
          dash: z.dashed ? [4, 3] : null,
          layer: "bands",
        });
        if (z.label) {
          const lblFit = fitText(String(z.label).toUpperCase(), zw - 20, 8.6, 7.6, { ls: 1.1 });
          scene.text(lblFit.text, zx + 9, zy + 13.5, {
            size: lblFit.size,
            ls: 1.1,
            fill: T.ink ? "#222222" : T.text(zTint),
            anchor: "start",
            layer: "titles",
          });
        }
        if (z.sublabel) {
          const subFit = fitText(String(z.sublabel), zw * 0.48, 8.4, 7.5, { italic: true });
          scene.text(subFit.text, zx + zw - 9, zy + 13.5, {
            size: subFit.size,
            italic: true,
            fill: T.muted,
            anchor: "end",
            layer: "titles",
          });
        }
      });
    });

    // Ink monochrome hatch patterns for overlapping / nested Euler hulls
    let inkPatterns = null;
    if (T.ink) {
      inkPatterns = [
        scene.pattern("ep_ink_h0", { kind: "lines", spacing: 9, angle: 45, color: "#1a1a1a", op: 0.075, width: 0.7 }),
        scene.pattern("ep_ink_h1", { kind: "lines", spacing: 8, angle: -45, color: "#1a1a1a", op: 0.09, width: 0.7 }),
        scene.pattern("ep_ink_d2", { kind: "dots", spacing: 7, color: "#1a1a1a", op: 0.14, r: 0.85 }),
        scene.pattern("ep_ink_c3", { kind: "cross", spacing: 10, color: "#1a1a1a", op: 0.08, width: 0.65 }),
      ];
    }

    // Cross-hatch veil pattern ONLY created in narrator-mask mode (preserves default <defs> byte-for-byte!)
    const veilHatch =
      epiMode === "narrator-mask"
        ? scene.pattern("ep_veil_hatch", {
            kind: "cross",
            spacing: 7.5,
            color: T.ink ? "#1a1a1a" : T.dark ? "#9bb0c2" : "#5c4835",
            op: T.ink ? 0.3 : T.dark ? 0.34 : 0.28,
            width: 0.85,
          })
        : null;

    // Resolve and sort containers by depth ascending (outer first so inner draws & hits on top!)
    const rawContainers = Array.isArray(S.containers) ? S.containers : [];
    const containers = rawContainers
      .map((ct, idx) => {
        const shape = String(ct.shape || "ellipse").toLowerCase();
        let cx, cy, rx, ry;
        if (Array.isArray(ct.box) && ct.box.length === 4) {
          cx = resolveCoordX(ct.box[0], plot);
          cy = resolveCoordY(ct.box[1], plot);
          rx = resolveSizeX(ct.box[2], plot);
          ry = resolveSizeY(ct.box[3], plot);
        } else {
          cx = resolveCoordX(ct.cx ?? ct.x ?? 0.5, plot);
          cy = resolveCoordY(ct.cy ?? ct.y ?? 0.5, plot);
          rx = resolveSizeX(ct.rx ?? ct.r ?? 0.2, plot);
          ry = shape === "circle" ? rx : resolveSizeY(ct.ry ?? ct.r ?? 0.16, plot);
        }
        return {
          ...ct,
          _idx: idx,
          id: String(ct.id || "c" + idx),
          shape,
          cx,
          cy,
          rx: Math.max(18, rx),
          ry: Math.max(16, ry),
          depth: num(ct.depth, 0),
          strokeStyle: String(ct.strokeStyle || "solid").toLowerCase(),
          tint: ct.tint || [T.accent2, T.accent, T.accent3, T.accent4, T.highlight][idx % 5],
        };
      })
      .sort((a, b) => a.depth - b.depth || a._idx - b._idx);

    // Pre-resolve entities so dynamic focus / stage / lens visibility is consistent across containers, transfers, entities & ledger!
    const rawEntities = Array.isArray(S.entities) ? S.entities : [];
    const entities = rawEntities.map((ent, idx) => {
      const ex = resolveCoordX(ent.x ?? 0.5, plot);
      const ey = resolveCoordY(ent.y ?? 0.5, plot);
      const szKey = String(ent.size || "md").toLowerCase();
      const rad = szKey === "lg" ? 10.2 : szKey === "sm" ? 7.2 : 8.6;
      const tierInfo = resolveTierInfo(ent.tier);
      const meta = ent.ref !== undefined && ent.ref !== null ? refMeta.get(String(ent.ref)) : null;
      const certainty = meta ? meta.certainty : normCertainty(ent.certainty || tierInfo.certainty);
      const color = ent.color || (meta ? meta.tint : tierInfo.tint);
      return {
        ...ent,
        _idx: idx,
        id: String(ent.id || "e" + idx),
        x: ex,
        y: ey,
        r: rad,
        certainty,
        color,
        tierInfo,
      };
    });

    // Dynamic classification helpers (completely inactive when !isDynamic!)
    const containerCertainty = (ct) => {
      if (ct.ref !== undefined && ct.ref !== null && refMeta.has(String(ct.ref))) {
        return refMeta.get(String(ct.ref)).certainty;
      }
      if (ct.strokeStyle === "dotted") return "unreliable";
      if (ct.strokeStyle === "dashed") return "implied";
      return "stated";
    };
    const isContainerConcealed = (ct) =>
      epiMode === "narrator-mask" &&
      (ct.strokeStyle === "dotted" || ct.depth >= 2 || concealedContainerSet.has(ct.id));
    const isEntityConcealed = (ent) =>
      epiMode === "narrator-mask" &&
      (ent.certainty === "unreliable" || String(ent.tier || "").toUpperCase() === "III" || concealedEntitySet.has(ent.id));
    const isTransferConcealed = (tr, style) =>
      epiMode === "narrator-mask" &&
      (tr.kind === "erasure" || tr.kind === "blindspot" || style === "dotted" || concealedTransferSet.has(String(tr.kind || "")));

    // Focus set (entity, container, or numbered claim) with symmetric relatedIds resolution
    const focusSet = new Set();
    let focusLabel = "";
    if (isDynamic && dynFocusId) {
      focusSet.add(dynFocusId);
      const mRef = /^claim-(\d+)$/i.exec(dynFocusId);
      const targetRef = mRef ? mRef[1] : null;
      for (const tr of tierByIdx) {
        for (const it of tr.items) {
          const cid = String(it.id || (it.ref != null ? `claim-${it.ref}` : ""));
          if (cid === dynFocusId || (targetRef && String(it.ref) === targetRef)) {
            focusSet.add(cid);
            if (it.ref != null) focusSet.add(`claim-${it.ref}`);
            focusLabel = it.ref != null ? `#${it.ref} · ${it.title || it.claim}` : it.title || it.claim || cid;
            for (const rid of it.relatedIds || []) focusSet.add(String(rid));
          }
        }
      }
      for (const ct of containers) {
        if (ct.id === dynFocusId || (targetRef && String(ct.ref) === targetRef)) {
          focusSet.add(ct.id);
          if (!focusLabel) focusLabel = ct.label || ct.id;
          for (const rid of ct.relatedIds || []) focusSet.add(String(rid));
        }
      }
      for (const ent of entities) {
        if (ent.id === dynFocusId || (targetRef && String(ent.ref) === targetRef)) {
          focusSet.add(ent.id);
          if (!focusLabel) focusLabel = ent.label || ent.id;
          for (const rid of ent.relatedIds || []) focusSet.add(String(rid));
          if (ent.ref != null) {
            focusSet.add(`claim-${ent.ref}`);
            const rm = refMeta.get(String(ent.ref));
            if (rm?.itemId) focusSet.add(String(rm.itemId));
          }
        }
      }
    }

    // Stage accretion active set (when spec.stages present, or graceful ref-accretion fallback)
    const stageIdSet = new Set();
    let stageAccretionActive = false;
    if (activeStageIdx !== null) {
      stageAccretionActive = true;
      for (let si = 0; si <= activeStageIdx; si++) {
        const stg = stagesSpec[si];
        for (const id of stg?.ids || stg?.revealIds || []) stageIdSet.add(String(id));
      }
    }
    const itemInStage = (obj) => {
      if (activeStageIdx !== null) {
        if (Number.isFinite(obj.stage)) return obj.stage <= activeStageIdx;
        if (Number.isFinite(obj.stageIdx)) return obj.stageIdx <= activeStageIdx;
        if (stageIdSet.size && obj.id) return stageIdSet.has(String(obj.id));
        return true;
      }
      if (dynStep !== null && !stagesSpec.length && obj.ref !== undefined && obj.ref !== null) {
        return Number(obj.ref) <= dynStep + 1;
      }
      return true;
    };

    // Zone / Container spatial lens check
    const activeZoneBox = dynLens ? zoneBoxes.find((zb) => zb.id === dynLens) : null;
    const activeLensContainer = !activeZoneBox && dynLens ? containers.find((ct) => ct.id === dynLens) : null;
    const inSpatialLens = (x, y, id) => {
      if (!dynLens) return true;
      if (activeZoneBox) {
        return (
          x >= activeZoneBox.x - 10 &&
          x <= activeZoneBox.x + activeZoneBox.w + 10 &&
          y >= activeZoneBox.y - 10 &&
          y <= activeZoneBox.y + activeZoneBox.h + 10
        );
      }
      if (activeLensContainer) {
        if (id === activeLensContainer.id) return true;
        const dx = (x - activeLensContainer.cx) / Math.max(1, activeLensContainer.rx * 1.05);
        const dy = (y - activeLensContainer.cy) / Math.max(1, activeLensContainer.ry * 1.05);
        return dx * dx + dy * dy <= 1.05;
      }
      return true;
    };

    const containerAlpha = (ct) => {
      if (!isDynamic) return 1;
      let a = 1;
      if (!itemInStage(ct)) a = Math.min(a, 0.12);
      if (dynLens && !inSpatialLens(ct.cx, ct.cy, ct.id)) a = Math.min(a, 0.16);
      if (focusSet.size) {
        const hit = focusSet.has(ct.id) || (ct.ref != null && focusSet.has(`claim-${ct.ref}`));
        a = Math.min(a, hit ? 1 : 0.22);
      }
      const cert = containerCertainty(ct);
      if (epiMode === "narrator-mask") {
        if (isContainerConcealed(ct)) a = Math.min(a, 0.24);
      } else if (epiMode === "tier-1") {
        if (cert !== "stated") a = Math.min(a, 0.15);
      } else if (epiMode === "gaps-2-3") {
        if (cert === "stated") a = Math.min(a, 0.24);
      }
      return a;
    };

    const entityAlpha = (ent) => {
      if (!isDynamic) return 1;
      let a = 1;
      if (!itemInStage(ent)) a = Math.min(a, 0.12);
      if (dynLens && !inSpatialLens(ent.x, ent.y, ent.id)) a = Math.min(a, 0.16);
      if (focusSet.size) {
        const hit = focusSet.has(ent.id) || (ent.ref != null && focusSet.has(`claim-${ent.ref}`));
        a = Math.min(a, hit ? 1 : 0.16);
      }
      if (epiMode === "narrator-mask") {
        if (isEntityConcealed(ent)) a = Math.min(a, 0.14);
      } else if (epiMode === "tier-1") {
        if (ent.certainty !== "stated") a = Math.min(a, 0.14);
      } else if (epiMode === "gaps-2-3") {
        if (ent.certainty === "stated") a = Math.min(a, 0.2);
      }
      return a;
    };

    const transferAlpha = (tr, style, aPt, bPt) => {
      if (!isDynamic) return 1;
      let a = 1;
      if (!itemInStage(tr)) a = Math.min(a, 0.12);
      if (dynLens && !inSpatialLens((aPt.x + bPt.x) * 0.5, (aPt.y + bPt.y) * 0.5, "")) a = Math.min(a, 0.14);
      if (focusSet.size) {
        const touches = focusSet.has(String(tr.from)) || focusSet.has(String(tr.to));
        a = Math.min(a, touches ? 1 : 0.14);
      }
      const isGapTransfer =
        style === "dashed" ||
        style === "dotted" ||
        tr.kind === "erasure" ||
        tr.kind === "blindspot" ||
        tr.kind === "riding" ||
        tr.kind === "imprint";
      if (epiMode === "narrator-mask") {
        if (isTransferConcealed(tr, style)) a = Math.min(a, 0.12);
      } else if (epiMode === "tier-1") {
        if (isGapTransfer) a = Math.min(a, 0.14);
      } else if (epiMode === "gaps-2-3") {
        if (!isGapTransfer) a = Math.min(a, 0.16);
      }
      return a;
    };

    const anchorMap = new Map();
    const veiledContainers = [];

    function drawContainerShape(ct, dx, dy, st) {
      const rx = Math.max(4, ct.rx + dx);
      const ry = Math.max(4, ct.ry + dy);
      if (ct.shape === "circle") {
        scene.circle(ct.cx, ct.cy, Math.min(rx, ry), st);
      } else if (ct.shape === "capsule") {
        scene.path(capsulePath(ct.cx, ct.cy, rx, ry), st);
      } else if (ct.shape === "octagon" || ct.shape === "chamfer") {
        const ch = Math.min(rx, ry) * 0.24;
        scene.path(chamferRectPath(ct.cx - rx, ct.cy - ry, rx * 2, ry * 2, ch), st);
      } else if (ct.shape === "rect") {
        scene.rect(ct.cx - rx, ct.cy - ry, rx * 2, ry * 2, { ...st, rx: 6 });
      } else {
        scene.ellipse(ct.cx, ct.cy, rx, ry, st);
      }
    }

    containers.forEach((ct, idx) => {
      anchorMap.set(ct.id, { x: ct.cx, y: ct.cy, rx: ct.rx, ry: ct.ry, shape: ct.shape, isContainer: true });
      const stroke = T.ink ? (ct.depth === 0 ? "#141414" : "#2c2c2c") : T.stroke(ct.tint);
      const isDouble = ct.strokeStyle === "double";
      const dash = strokeDashFor(ct.strokeStyle);
      const sw = isDouble ? 1.85 : ct.depth === 0 ? 1.75 : ct.depth === 1 ? 1.45 : 1.3;
      const cAlpha = containerAlpha(ct);
      const concealed = isContainerConcealed(ct);
      if (concealed) veiledContainers.push(ct);

      // Translucent theme-adapted wash fill
      let fillPaint;
      let fillOp;
      if (T.ink) {
        fillPaint = ct.depth === 0 ? "#ffffff" : ct.depth === 1 ? "#f7f7f7" : "#efefef";
        fillOp = ct.depth === 0 ? 0.55 : 0.72;
      } else {
        const gid = `ep_cg_${ct._idx}`;
        const cIn = T.dark
          ? T.mix(T.panel, ct.tint, 0.25 + ct.depth * 0.05)
          : T.mix(T.panel, ct.tint, 0.08 + ct.depth * 0.04);
        const cOut = T.dark
          ? T.mix(T.panelAlt, ct.tint, 0.14 + ct.depth * 0.04)
          : T.mix(T.panel, ct.tint, 0.20 + ct.depth * 0.06);
        fillPaint = scene.grad(gid, {
          kind: "radial",
          cx: ct.cx,
          cy: ct.cy - ct.ry * 0.12,
          r: Math.max(ct.rx, ct.ry) * 1.08,
          stops: [
            { off: 0, color: cIn, op: 1 },
            { off: 1, color: cOut, op: 1 },
          ],
        });
        fillOp = ct.fillOpacity ?? (T.dark ? 0.46 + ct.depth * 0.08 : 0.60 + ct.depth * 0.07);
      }

      scene.withAlpha(cAlpha, () => {
        drawContainerShape(ct, 0, 0, {
          fill: fillPaint,
          fillOp,
          stroke,
          sw,
          dash,
          layer: "bands",
        });

        // Subtle monochrome hatch texture inside Ink hulls to distinguish overlapping Venn intersections
        if (T.ink && inkPatterns) {
          const pat = inkPatterns[(idx + ct.depth) % inkPatterns.length];
          drawContainerShape(ct, -1.5, -1.5, {
            fill: pat,
            fillOp: 1,
            stroke: "none",
            layer: "bands",
          });
        }

        // Double engraved inner rim for primary/double hulls
        if (isDouble || (ct.depth === 0 && ct.strokeStyle === "solid")) {
          drawContainerShape(ct, -4.2, -4.2, {
            fill: "none",
            stroke,
            sw: 0.7,
            strokeOp: T.dark ? 0.52 : 0.58,
            layer: "bands",
          });
        }

        // Optional concentric engraved ripple halos (e.g., hive/legion nested minds)
        const halos = Math.min(3, Math.max(0, Math.round(num(ct.halos, 0))));
        for (let h = 1; h <= halos; h++) {
          const frac = 1 - h * 0.14;
          const hdx = -ct.rx * (1 - frac);
          const hdy = -ct.ry * (1 - frac);
          drawContainerShape(ct, hdx, hdy, {
            fill: "none",
            stroke,
            sw: 0.65,
            dash: h % 2 === 1 ? [2.5, 2.5] : null,
            strokeOp: 0.42,
            layer: "bands",
          });
        }
      });

      // Diagnostic highlight ring on Gap hulls in "gaps-2-3" mode
      if (epiMode === "gaps-2-3" && containerCertainty(ct) !== "stated" && cAlpha >= 0.99) {
        drawContainerShape(ct, 2.2, 2.2, {
          fill: "none",
          stroke: T.ink ? T.pen : T.accent,
          sw: 1.65,
          dash: [4, 2.5],
          layer: "hud",
        });
      }

      // Register container interactive hit BEFORE entities (reverse hitTest gives entities priority!)
      const badges = [];
      if (ct.badge) badges.push(ct.badge);
      badges.push(
        ct.strokeStyle === "dashed"
          ? "Implied / Permeable"
          : ct.strokeStyle === "dotted"
            ? "Unreliable / Erased"
            : "Canonical Hull",
      );
      scene.hit({
        id: ct.id,
        shape: ct.shape === "circle" ? "circle" : "rect",
        ...(ct.shape === "circle"
          ? { cx: ct.cx, cy: ct.cy, r: Math.min(ct.rx, ct.ry) }
          : { x: ct.cx - ct.rx, y: ct.cy - ct.ry, w: ct.rx * 2, h: ct.ry * 2, rx: ct.shape === "ellipse" ? Math.min(ct.rx, ct.ry) * 0.6 : 12 }),
        title: ct.label || ct.id,
        subtitle: ct.sublabel || "",
        badges,
        note: ct.note || "",
        color: stroke,
        relatedIds: Array.isArray(ct.relatedIds) ? ct.relatedIds : [],
        meta: { kind: "container", action: "isolate", entityId: ct.id },
      });
    });

    // Register entity anchor coordinates for transfer routing
    for (const item of entities) {
      anchorMap.set(item.id, { x: item.x, y: item.y, rx: item.r + 3, ry: item.r + 3, isContainer: false });
    }

    // ------------------------------------------------------------------
    // 4. COGNITIVE / EPISTEMIC TRANSFER VECTORS (spec.transfers)
    // ------------------------------------------------------------------
    const transfers = Array.isArray(S.transfers) ? S.transfers : [];
    transfers.forEach((tr) => {
      const resolveEndpoint = (ep) => {
        if (Array.isArray(ep) && ep.length >= 2) {
          return { x: resolveCoordX(ep[0], plot), y: resolveCoordY(ep[1], plot), rx: 4, ry: 4, isContainer: false };
        }
        if (typeof ep === "string" && anchorMap.has(ep)) return anchorMap.get(ep);
        return null;
      };
      const a = resolveEndpoint(tr.from);
      const b = resolveEndpoint(tr.to);
      if (!a || !b) return;

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) return;

      // Compute quadratic control point (explicit via or perpendicular curve factor)
      let cp;
      if (Array.isArray(tr.via) && tr.via.length >= 2) {
        cp = [resolveCoordX(tr.via[0], plot), resolveCoordY(tr.via[1], plot)];
      } else {
        const bend = num(tr.curve, 0.16);
        const mx = (a.x + b.x) * 0.5;
        const my = (a.y + b.y) * 0.5;
        const nx = -dy / dist;
        const ny = dx / dist;
        cp = [mx + nx * dist * bend, my + ny * dist * bend];
      }

      // Trim start & end cleanly outside node radii (or exact container boundary intersection)
      const trimEndpoint = (pt, towards) => {
        const vx = towards[0] - pt.x;
        const vy = towards[1] - pt.y;
        const vl = Math.hypot(vx, vy) || 1;
        const ux = vx / vl;
        const uy = vy / vl;
        let pad;
        if (pt.isContainer) {
          if (pt.shape === "rect" || pt.shape === "capsule" || pt.shape === "octagon" || pt.shape === "chamfer") {
            const tx = Math.abs(ux) > 1e-4 ? pt.rx / Math.abs(ux) : 1e6;
            const ty = Math.abs(uy) > 1e-4 ? pt.ry / Math.abs(uy) : 1e6;
            const boxD = Math.min(tx, ty);
            const ellDenom = Math.hypot(ux / Math.max(1, pt.rx), uy / Math.max(1, pt.ry)) || 1;
            const ellD = 1 / ellDenom;
            pad = (pt.shape === "capsule" ? boxD * 0.72 + ellD * 0.28 : boxD * 0.92) + 4;
          } else {
            const denom = Math.hypot(ux / Math.max(1, pt.rx), uy / Math.max(1, pt.ry)) || 1;
            pad = 1 / denom + 4;
          }
        } else {
          pad = pt.rx + 4;
        }
        return [pt.x + ux * pad, pt.y + uy * pad];
      };

      const p0 = trimEndpoint(a, cp);
      const p1 = trimEndpoint(b, cp);
      const colHex = tr.color || (tr.tier ? resolveTierInfo(tr.tier).tint : T.trim);
      const stroke = T.ink ? "#1c1c1c" : T.stroke(colHex);
      const style = String(tr.strokeStyle || (tr.kind === "erasure" || tr.kind === "blindspot" ? "dotted" : tr.kind === "riding" || tr.kind === "imprint" ? "dashed" : "solid")).toLowerCase();
      const dash = strokeDashFor(style);
      const pathD = `M${r2(p0[0])} ${r2(p0[1])} Q${r2(cp[0])} ${r2(cp[1])} ${r2(p1[0])} ${r2(p1[1])}`;
      const trAlpha = transferAlpha(tr, style, a, b);
      const boostGap = epiMode === "gaps-2-3" && trAlpha >= 0.99;

      scene.withAlpha(trAlpha, () => {
        // Soft paper halo under vector so crossing container rims remains legible
        scene.path(pathD, {
          fill: "none",
          stroke: T.panel,
          sw: boostGap ? 4.6 : 4.0,
          strokeOp: 0.72,
          cap: "round",
          layer: "links",
        });

        if (style === "double" || tr.kind === "merge") {
          // Offset twin rail effect using thicker colored + crisp thin inner panel cutout
          scene.path(pathD, { fill: "none", stroke, sw: 3.4, cap: "round", layer: "links" });
          scene.path(pathD, { fill: "none", stroke: T.panel, sw: 1.25, cap: "round", layer: "links" });
        } else {
          scene.path(pathD, {
            fill: "none",
            stroke,
            sw: boostGap ? 2.15 : 1.55,
            dash,
            cap: "round",
            layer: "links",
          });
        }

        // Pure vector arrowheads
        const endAng = quadTangentAngle(p0, cp, p1, 1);
        scene.arrow(p1[0], p1[1], endAng, { len: 7.5, halfW: 3.3, fill: stroke, layer: "links" });
        if (tr.bidirectional) {
          const startAng = quadTangentAngle(p0, cp, p1, 0) + Math.PI;
          scene.arrow(p0[0], p0[1], startAng, { len: 7.2, halfW: 3.1, fill: stroke, layer: "links" });
        }

        // Optional pure-vector semantic midpoint glyph for erasure / blindspot
        const midPt = quadPoint(p0, cp, p1, 0.5);
        if (tr.kind === "erasure") {
          const s = 3.2;
          scene.circle(midPt[0], midPt[1], 5.2, { fill: T.panel, stroke, sw: 0.85, layer: "links" });
          scene.line(midPt[0] - s, midPt[1] - s, midPt[0] + s, midPt[1] + s, { stroke, sw: 1.2, layer: "links" });
          scene.line(midPt[0] + s, midPt[1] - s, midPt[0] - s, midPt[1] + s, { stroke, sw: 1.2, layer: "links" });
        } else if (tr.kind === "blindspot") {
          scene.circle(midPt[0], midPt[1], 4.2, { fill: T.panel, stroke, sw: 1.25, dash: [2, 1.5], layer: "links" });
        }

        // Haloed vector label along curve
        if (tr.label) {
          const lt = clamp(tr.labelT ?? 0.5, 0.15, 0.85);
          const lp = quadPoint(p0, cp, p1, lt);
          const off = Array.isArray(tr.labelOffset) ? tr.labelOffset : [0, -8];
          const lx = clamp(lp[0] + num(off[0], 0), plot.x + 36, plot.x + plot.w - 36);
          const ly = clamp(lp[1] + num(off[1], 0), plot.y + 12, plot.y + plot.h - 8);
          const fit = fitText(tr.label, 142, 8.6, 7.6, { italic: true });
          const pw = estWidth(fit.text, fit.size, { italic: true }) + 9;
          const ph = fit.size + 4.5;
          scene.rect(lx - pw * 0.5, ly - ph * 0.5, pw, ph, {
            rx: ph * 0.45,
            fill: T.panel,
            fillOp: 0.9,
            stroke: T.ink ? "#444444" : stroke,
            sw: 0.6,
            strokeOp: 0.6,
            layer: "annotations",
          });
          scene.text(fit.text, lx, ly + fit.size * 0.32, {
            size: fit.size,
            italic: true,
            fill: T.ink ? "#181818" : T.text(colHex),
            anchor: "middle",
            layer: "annotations",
          });
        }
      });
    });

    // ------------------------------------------------------------------
    // 5. CONTAINER LABELS (DRAWN CLEANLY ABOVE RIMS & TRANSFERS)
    // ------------------------------------------------------------------
    containers.forEach((ct) => {
      if (!ct.label) return;
      const cAlpha = containerAlpha(ct);
      scene.withAlpha(cAlpha, () => {
        const pos = String(ct.labelPos || "top").toLowerCase();
        const off = Array.isArray(ct.labelOffset) ? ct.labelOffset : [0, 0];
        let lx = ct.cx + num(off[0], 0);
        let ly = ct.cy + num(off[1], 0);
        let anchor = "middle";
        const hasRef = ct.ref !== undefined && ct.ref !== null;
        const maxW = Math.max(76, ct.rx * 1.66 - (hasRef ? 26 : 0));

        if (pos === "top") {
          ly = ct.cy - ct.ry + (ct.depth === 0 ? 19 : 16.5) + num(off[1], 0);
        } else if (pos === "above") {
          ly = ct.cy - ct.ry - 9 + num(off[1], 0);
        } else if (pos === "bottom") {
          ly = ct.cy + ct.ry - (ct.sublabel ? 28 : 15) + num(off[1], 0);
        } else if (pos === "below") {
          ly = ct.cy + ct.ry + 14 + num(off[1], 0);
        } else if (pos === "top-left") {
          lx = ct.cx - ct.rx * 0.46 + num(off[0], 0);
          ly = ct.cy - ct.ry + 24 + num(off[1], 0);
          anchor = "start";
        } else if (pos === "top-right") {
          lx = ct.cx + ct.rx * 0.46 + num(off[0], 0);
          ly = ct.cy - ct.ry + 24 + num(off[1], 0);
          anchor = "end";
        } else if (pos === "bottom-left") {
          lx = ct.cx - ct.rx * 0.46 + num(off[0], 0);
          ly = ct.cy + ct.ry - 28 + num(off[1], 0);
          anchor = "start";
        } else if (pos === "bottom-right") {
          lx = ct.cx + ct.rx * 0.46 + num(off[0], 0);
          ly = ct.cy + ct.ry - 28 + num(off[1], 0);
          anchor = "end";
        } else {
          // "inner"
          ly = ct.cy - (ct.sublabel ? 3 : -3) + num(off[1], 0);
        }

        const titleSize = ct.depth === 0 ? 11.2 : ct.depth === 1 ? 10.0 : 9.2;
        const titleCol = T.ink ? "#121212" : T.text(ct.tint);
        const upperLabel = String(ct.label).toUpperCase();
        const fitT = fitText(upperLabel, maxW, titleSize, 8.2, { ls: 0.85 });
        // Shift centered title slightly left when paired with a right-hand ref medallion so pair stays optically centered
        const drawX = hasRef && anchor === "middle" ? lx - 9 : lx;
        scene.text(fitT.text, drawX, ly, {
          size: fitT.size,
          weight: 700,
          ls: 0.85,
          fill: titleCol,
          anchor,
          halo: T.panel,
          haloW: 3.4,
          layer: "labels",
        });
        if (ct.sublabel) {
          const fitS = fitText(String(ct.sublabel), maxW * 1.06, 8.7, 8.0, { italic: true });
          scene.text(fitS.text, lx, ly + 12.2, {
            size: fitS.size,
            italic: true,
            fill: T.muted,
            anchor,
            halo: T.panel,
            haloW: 3.0,
            layer: "labels",
          });
        }
        if (hasRef) {
          const meta = refMeta.get(String(ct.ref));
          // Cormorant uppercase tracks ~14% wider than generic mixed-case metrics; pad generously so medallion never clips text!
          const tw = estWidth(fitT.text, fitT.size, { ls: 0.85 }) * 1.16;
          const badgeR = 7.4;
          const badgeX =
            anchor === "start"
              ? drawX + tw + badgeR + 6
              : anchor === "end"
                ? drawX - tw - badgeR - 6
                : drawX + tw * 0.5 + badgeR + 6;
          drawRefMedallion(
            scene,
            ct.ref,
            badgeX,
            ly - 3.4,
            badgeR,
            meta ? meta.certainty : ct.strokeStyle,
            meta ? meta.tint : ct.tint,
            T,
            "nodes",
          );
        }
      });
    });

    // ------------------------------------------------------------------
    // 6. ENTITIES INSIDE / ACROSS CONTAINERS (spec.entities)
    // ------------------------------------------------------------------
    entities.forEach((ent) => {
      const eAlpha = entityAlpha(ent);
      scene.withAlpha(eAlpha, () => {
        if (epiMode === "gaps-2-3" && ent.certainty !== "stated" && eAlpha >= 0.99) {
          scene.circle(ent.x, ent.y, ent.r + 4.4, {
            fill: "none",
            stroke: T.ink ? T.pen : T.accent,
            sw: 1.6,
            dash: [3, 2],
            layer: "hud",
          });
        }
        drawEntitySeal(scene, ent.kind, ent.x, ent.y, ent.r, ent.color, T, "nodes");

        // Optional cross-reference numeral medallion tucked crisply on upper-right shoulder
        if (ent.ref !== undefined && ent.ref !== null) {
          drawRefMedallion(
            scene,
            ent.ref,
            ent.x + ent.r + 3.5,
            ent.y - ent.r + 1.5,
            7.2,
            ent.certainty,
            ent.color,
            T,
            "nodes",
          );
        } else if (ent.showTierPip) {
          drawCertaintyGlyph(
            scene,
            ent.certainty,
            ent.x + ent.r + 3.2,
            ent.y - ent.r + 2.2,
            3.4,
            T.ink ? "#141414" : T.stroke(ent.color),
            T.panel,
            "nodes",
          );
        }

        // Label placement with crisp background halo
        const align = String(ent.labelAlign || "below").toLowerCase();
        const maxLW = num(ent.labelWidth, 126);
        const lSize = ent.size === "lg" ? 10.4 : 9.6;
        const fitL = fitText(ent.label || ent.id, maxLW, lSize, 8.2);
        const fitSub = ent.sublabel ? fitText(ent.sublabel, maxLW + 12, 8.4, 7.5, { italic: true }) : null;
        let tx = ent.x;
        let ty = ent.y + ent.r + 12;
        let anchor = "middle";

        if (align === "above") {
          ty = ent.y - ent.r - (fitSub ? 15 : 6);
        } else if (align === "right") {
          tx = ent.x + ent.r + (ent.ref !== undefined ? 13 : 8);
          ty = ent.y + (fitSub ? -1.5 : 3.2);
          anchor = "start";
        } else if (align === "left") {
          tx = ent.x - ent.r - 8;
          ty = ent.y + (fitSub ? -1.5 : 3.2);
          anchor = "end";
        }

        scene.text(fitL.text, tx, ty, {
          size: fitL.size,
          weight: 700,
          fill: T.pen,
          anchor,
          halo: T.panel,
          haloW: 3.4,
          layer: "labels",
        });
        if (fitSub) {
          scene.text(fitSub.text, tx, ty + 10.8, {
            size: fitSub.size,
            italic: true,
            fill: T.muted,
            anchor,
            halo: T.panel,
            haloW: 3.0,
            layer: "labels",
          });
        }
      });

      // Interactive hit on entity (registered AFTER containers so entities always win hover!)
      const badges = [kindLabel(ent.kind)];
      if (ent.tierInfo?.label) badges.push(ent.tierInfo.label);
      if (ent.ref !== undefined && ent.ref !== null) badges.push(`Ledger #${ent.ref}`);
      const related = Array.isArray(ent.relatedIds) ? [...ent.relatedIds] : [];
      if (ent.ref !== undefined && ent.ref !== null) {
        const m = refMeta.get(String(ent.ref));
        if (m && m.itemId && !related.includes(m.itemId)) related.push(m.itemId);
      }
      scene.hit({
        id: ent.id,
        shape: "circle",
        cx: ent.x,
        cy: ent.y,
        r: Math.max(14, ent.r + 6),
        title: ent.label || ent.id,
        subtitle: ent.sublabel || "",
        badges,
        note: ent.note || "",
        color: T.ink ? "#141414" : T.stroke(ent.color),
        relatedIds: related,
        meta: {
          kind: "entity",
          action: "isolate",
          entityId: ent.ref !== undefined && ent.ref !== null ? `claim-${ent.ref}` : ent.id,
        },
      });
    });

    // Narrator-mask cross-hatch redaction veils drawn cleanly OVER concealed hulls
    if (epiMode === "narrator-mask" && veilHatch) {
      for (const ct of veiledContainers) {
        drawContainerShape(ct, -0.5, -0.5, {
          fill: T.panel,
          fillOp: T.dark ? 0.55 : 0.62,
          stroke: T.muted,
          sw: 1.15,
          dash: [3.5, 2.5],
          layer: "hud",
        });
        drawContainerShape(ct, -1.5, -1.5, {
          fill: veilHatch,
          fillOp: 0.95,
          stroke: "none",
          layer: "hud",
        });
        const stampTxt = /memory|erased/i.test(ct.id) ? "MEMORY GAP" : "REDACTED BY NARRATOR";
        const sw = Math.min(ct.rx * 1.75, Math.max(82, estWidth(stampTxt, 7.6, { ls: 0.6 }) + 16));
        scene.rect(ct.cx - sw * 0.5, ct.cy - 8.5, sw, 17, {
          rx: 2.5,
          fill: T.panel,
          fillOp: 0.95,
          stroke: T.muted,
          sw: 0.9,
          dash: [3, 2],
          layer: "hud",
        });
        const sf = fitText(stampTxt, sw - 8, 7.6, 6.6, { ls: 0.6 });
        scene.text(sf.text, ct.cx, ct.cy + 2.8, {
          size: sf.size,
          ls: 0.6,
          fill: T.muted,
          anchor: "middle",
          layer: "hud",
        });
      }
    }

    // ------------------------------------------------------------------
    // 7. RIGHT COLUMN: THREE-TIER EPISTEMIC CONFIDENCE LEDGER
    // ------------------------------------------------------------------
    const ledgerTitle = S.ledgerTitle || "THREE-TIER EPISTEMIC CONFIDENCE LEDGER";
    const ltFit = fitText(ledgerTitle.toUpperCase(), rightPanel.w - 150, 9.6, 8.2, { ls: 1.2 });
    scene.text(ltFit.text, rightPanel.x + 12, rightPanel.y + 18, {
      size: ltFit.size,
      ls: 1.2,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });

    // Compact right-aligned certainty tally chips in ledger panel header
    let chipCursorX = rightPanel.x + rightPanel.w - 10;
    for (let i = tierByIdx.length - 1; i >= 0; i--) {
      const tr = tierByIdx[i];
      const tc = tierColors(tr.certainty, tr.tint, T);
      const chipText = `${tr.numeral}:${tr.items.length}`;
      const cw = 42;
      chipCursorX -= cw;
      const chipBg = tr.certainty === "unreliable" ? (T.dark ? tc.cardTint : T.panel) : tc.fill;
      const chipFg = tr.certainty === "unreliable" ? (T.dark ? tc.stroke : tc.text) : tc.onFill;
      scene.rect(chipCursorX, rightPanel.y + 6, cw, 16, {
        rx: 3,
        fill: chipBg,
        stroke: tc.stroke,
        sw: 0.85,
        layer: "legend",
      });
      drawCertaintyGlyph(scene, tr.certainty, chipCursorX + 9.5, rightPanel.y + 14, 2.8, chipFg, chipBg, "legend");
      scene.text(chipText, chipCursorX + 27, rightPanel.y + 17.2, {
        size: 8.6,
        weight: 700,
        fill: chipFg,
        anchor: "middle",
        layer: "legend",
      });
      chipCursorX -= 5;
    }

    const ledgerBox = {
      x: rightPanel.x + 8,
      y: rightPanel.y + headerH + 7,
      w: rightPanel.w - 16,
      h: rightPanel.h - headerH - 14,
    };

    const tierGap = 8;
    const tierHeaderH = 24;
    const textColXOff = 36;
    const textMaxW = ledgerBox.w - textColXOff - 14;
    // Conservative wrap width guards against Cormorant bold/uppercase widening so no line ever touches right border
    const wrapMaxW = Math.floor(textMaxW * 0.89);

    // Filter visible ledger tiers dynamically in "tier-1" and "gaps-2-3" modes (default "all" keeps all tiers!)
    let visibleTiers = tierByIdx;
    let hiddenNotice = "";
    if (epiMode === "tier-1") {
      const f = tierByIdx.filter((tr) => tr.certainty === "stated");
      if (f.length) {
        const hiddenCnt = tierByIdx.filter((tr) => tr.certainty !== "stated").reduce((a, tr) => a + tr.items.length, 0);
        visibleTiers = f;
        hiddenNotice = `TIERS II–III HIDDEN · ${hiddenCnt} IMPLIED / UNRELIABLE CLAIM${hiddenCnt === 1 ? "" : "S"}`;
      }
    } else if (epiMode === "gaps-2-3") {
      const f = tierByIdx.filter((tr) => tr.certainty !== "stated");
      if (f.length) {
        const hiddenCnt = tierByIdx.filter((tr) => tr.certainty === "stated").reduce((a, tr) => a + tr.items.length, 0);
        visibleTiers = f;
        hiddenNotice = `TIER I HIDDEN · ${hiddenCnt} CANONICAL STATED CLAIM${hiddenCnt === 1 ? "" : "S"}`;
      }
    }
    const footerNoticeH = hiddenNotice ? 26 : 0;
    const ledgerAvailH = ledgerBox.h - footerNoticeH;
    const isNarratorMask = epiMode === "narrator-mask";

    // Measure & scale typography dynamically so EVERY ledger item fits cleanly without clipping!
    function measureLedger(scale) {
      const titleSz = r1(10.3 * scale);
      const bodySz = r1(9.1 * scale);
      const noteSz = r1(8.7 * scale);
      const bodyLH = r1(bodySz * 1.24);
      const noteLH = r1(noteSz * 1.22);
      const padTop = r1(6 * scale);
      const padBot = r1(6 * scale);

      let totalH = Math.max(0, visibleTiers.length - 1) * tierGap;
      const measuredTiers = visibleTiers.map((tr) => {
        let itemsH = 0;
        const mItems = tr.items.map((it) => {
          const scopeStr = it.realm || it.scope || "";
          const scopeW = scopeStr ? estWidth(scopeStr.toUpperCase(), 8.2, { ls: 0.7 }) * 1.15 + 16 : 0;
          const tFit = fitText(it.title || it.claim || "Claim", textMaxW - scopeW, titleSz, 8.4);
          const bodyText = it.evidence || it.claim || "";
          const evLines = bodyText ? wrapText(bodyText, wrapMaxW, bodySz, { maxLines: visibleTiers.length === 1 ? 4 : 2 }) : [];
          const distText = it.distortion || it.subtext || it.mask || "";
          const distLines = distText ? wrapText(distText, wrapMaxW - 11, noteSz, { italic: true, maxLines: visibleTiers.length === 1 ? 3 : 2 }) : [];
          const contentH =
            titleSz +
            (evLines.length ? 3 + evLines.length * bodyLH : 0) +
            (distLines.length ? 2.5 + distLines.length * noteLH : 0);
          const h = Math.max(42, padTop + contentH + padBot);
          itemsH += h;
          return { it, tFit, scopeStr, evLines, distLines, minH: h };
        });
        const bandMinH = tierHeaderH + Math.max(24, itemsH);
        totalH += bandMinH;
        return { tr, mItems, bandMinH };
      });
      return { totalH, measuredTiers, titleSz, bodySz, noteSz, bodyLH, noteLH, padTop };
    }

    let layout = measureLedger(visibleTiers.length < tierByIdx.length ? 1.12 : 1.0);
    for (const sc of [1.0, 0.95, 0.90, 0.86, 0.82]) {
      if (layout.totalH <= ledgerAvailH) break;
      layout = measureLedger(sc);
    }

    // Distribute any leftover vertical space evenly across ledger items for balanced archival rhythm
    const totalItemsCount = layout.measuredTiers.reduce((acc, mt) => acc + mt.mItems.length, 0);
    const maxExtra = visibleTiers.length < tierByIdx.length ? 42 : 14;
    const extraPerItem =
      totalItemsCount > 0 && layout.totalH < ledgerAvailH
        ? Math.min(maxExtra, (ledgerAvailH - layout.totalH) / totalItemsCount)
        : 0;
    const shrinkRatio = layout.totalH > ledgerAvailH ? ledgerAvailH / layout.totalH : 1;

    let curY = ledgerBox.y;
    layout.measuredTiers.forEach((mt) => {
      const tr = mt.tr;
      const tc = tierColors(tr.certainty, tr.tint, T);
      const itemHeights = mt.mItems.map((mi) => (mi.minH + extraPerItem) * shrinkRatio);
      const bandH = tierHeaderH + itemHeights.reduce((a, b) => a + b, 0);

      // Tier outer card
      scene.rect(ledgerBox.x, curY, ledgerBox.w, bandH, {
        rx: 4,
        fill: T.panel,
        stroke: tc.stroke,
        sw: 1.15,
        dash: tr.certainty === "implied" ? [6, 3] : tr.certainty === "unreliable" ? [2.2, 2.5] : null,
        layer: "bands",
      });

      // Tier header bar
      scene.rect(ledgerBox.x + 0.6, curY + 0.6, ledgerBox.w - 1.2, tierHeaderH - 0.6, {
        rx: 3.4,
        fill: tc.headerBg,
        stroke: "none",
        layer: "bands",
      });
      scene.line(ledgerBox.x, curY + tierHeaderH, ledgerBox.x + ledgerBox.w, curY + tierHeaderH, {
        stroke: tc.stroke,
        sw: 0.9,
        layer: "bands",
      });

      // Certainty vector icon + Roman numeral + Tier label
      drawCertaintyGlyph(scene, tr.certainty, ledgerBox.x + 14, curY + tierHeaderH * 0.5, 4.2, tc.stroke, T.panel, "nodes");
      const headLabel = `TIER ${tr.numeral} · ${tr.label.toUpperCase()}`;
      const hlFit = fitText(headLabel, ledgerBox.w * 0.56, 9.2, 8.0, { ls: 0.95 });
      scene.text(hlFit.text, ledgerBox.x + 25, curY + 15.6, {
        size: hlFit.size,
        weight: 700,
        ls: 0.95,
        fill: T.ink ? "#121212" : tc.text,
        anchor: "start",
        layer: "titles",
      });
      if (tr.sublabel) {
        const hsFit = fitText(tr.sublabel, ledgerBox.w * 0.39, 8.5, 7.6, { italic: true });
        scene.text(hsFit.text, ledgerBox.x + ledgerBox.w - 10, curY + 15.6, {
          size: hsFit.size,
          italic: true,
          fill: T.muted,
          anchor: "end",
          layer: "titles",
        });
      }

      // Render each claim row inside this tier
      let rowY = curY + tierHeaderH;
      mt.mItems.forEach((mi, rIdx) => {
        const rh = itemHeights[rIdx];
        const it = mi.it;
        const itemId = String(it.id || `tier-${tr.numeral}-${rIdx}`);
        const claimKey = it.ref !== undefined && it.ref !== null ? `claim-${it.ref}` : itemId;
        let itemAlpha = 1;
        if (isDynamic) {
          if (!itemInStage(it)) itemAlpha = Math.min(itemAlpha, 0.16);
          if (focusSet.size) {
            const focused =
              focusSet.has(itemId) ||
              focusSet.has(claimKey) ||
              (Array.isArray(it.relatedIds) && it.relatedIds.some((rid) => focusSet.has(String(rid))));
            itemAlpha = Math.min(itemAlpha, focused ? 1 : 0.22);
          }
        }

        scene.withAlpha(itemAlpha, () => {
          if (rIdx % 2 === 1 && !T.ink) {
            scene.rect(ledgerBox.x + 1, rowY, ledgerBox.w - 2, rh, {
              fill: tc.cardTint,
              fillOp: 0.72,
              stroke: "none",
              layer: "bands",
            });
          }
          // Left vertical certainty accent bar
          scene.rect(ledgerBox.x + 1, rowY + 1.5, 3.6, rh - 3, {
            fill: tr.certainty === "unreliable" ? "none" : tc.fill,
            stroke: tc.stroke,
            sw: tr.certainty === "unreliable" ? 1.1 : 0,
            dash: tr.certainty === "unreliable" ? [2, 2] : null,
            layer: "bands",
          });

          if (rIdx > 0) {
            scene.line(ledgerBox.x + 8, rowY, ledgerBox.x + ledgerBox.w - 8, rowY, {
              stroke: T.border,
              sw: 0.6,
              opacity: 0.65,
              layer: "grid",
            });
          }

          // Cross-reference medallion (left column of item)
          const refVal = it.ref !== undefined && it.ref !== null ? it.ref : tr.numeral;
          drawRefMedallion(scene, refVal, ledgerBox.x + 19, rowY + rh * 0.5, 8.6, tr.certainty, tr.tint, T, "nodes");

          // Vertically center the text block cleanly inside row height
          const blockH =
            layout.titleSz +
            (mi.evLines.length ? 3 + mi.evLines.length * layout.bodyLH : 0) +
            (mi.distLines.length ? 2.5 + mi.distLines.length * layout.noteLH : 0);
          let textY = rowY + Math.max(4, (rh - blockH) * 0.5) + layout.titleSz * 0.85;
          const textX = ledgerBox.x + textColXOff;

          // Claim title
          scene.text(mi.tFit.text, textX, textY, {
            size: mi.tFit.size,
            weight: 700,
            fill: T.pen,
            anchor: "start",
            layer: "labels",
          });

          // Optional right-aligned realm/scope pill (or NARRATOR CLAIM badge in narrator-mask mode!)
          if (isNarratorMask && mi.distLines.length) {
            const maskBadge = "NARRATOR CLAIM";
            const mbW = estWidth(maskBadge, 7.2, { ls: 0.5 }) + 10;
            scene.rect(ledgerBox.x + ledgerBox.w - mbW - 8, textY - 8.5, mbW, 11.5, {
              rx: 2,
              fill: T.ink ? "#141414" : T.highlight,
              fillOp: T.ink ? 0.9 : 0.22,
              stroke: T.ink ? "#141414" : T.trim,
              sw: 0.7,
              layer: "hud",
            });
            scene.text(maskBadge, ledgerBox.x + ledgerBox.w - mbW * 0.5 - 8, textY - 0.5, {
              size: 7.2,
              weight: 700,
              ls: 0.5,
              fill: T.ink ? "#ffffff" : T.trim,
              anchor: "middle",
              layer: "hud",
            });
          } else if (mi.scopeStr) {
            scene.text(mi.scopeStr.toUpperCase(), ledgerBox.x + ledgerBox.w - 10, textY - 0.5, {
              size: 8.2,
              weight: 700,
              ls: 0.7,
              fill: T.ink ? "#333333" : tc.text,
              anchor: "end",
              layer: "labels",
            });
          }

          if (isNarratorMask && mi.distLines.length) {
            // Narrator-mask inversion: elevate narrator distortion/mask to bold primary line, mute canonical evidence below!
            textY += 3;
            const dCy = textY + layout.bodyLH * 0.58;
            scene.path(diamondPath(textX + 3.2, dCy, 2.9, 2.9), {
              fill: T.ink ? T.pen : T.highlight,
              stroke: "none",
              layer: "annotations",
            });
            for (let li = 0; li < mi.distLines.length; li++) {
              textY += layout.bodyLH;
              scene.text(mi.distLines[li], textX + 9.5, textY - 1.4, {
                size: layout.bodySz,
                weight: 700,
                fill: T.ink ? "#121212" : T.trim,
                anchor: "start",
                layer: "labels",
              });
            }
            if (mi.evLines.length) {
              textY += 2.5;
              for (let li = 0; li < mi.evLines.length; li++) {
                textY += layout.noteLH;
                scene.text(mi.evLines[li], textX, textY - 1.2, {
                  size: layout.noteSz,
                  italic: true,
                  fill: T.muted,
                  opacity: 0.28,
                  anchor: "start",
                  layer: "annotations",
                });
              }
            }
          } else {
            // Canonical Evidence / Mechanism lines
            if (mi.evLines.length) {
              textY += 3;
              for (let li = 0; li < mi.evLines.length; li++) {
                textY += layout.bodyLH;
                scene.text(mi.evLines[li], textX, textY - 1.5, {
                  size: layout.bodySz,
                  weight: 600,
                  fill: T.pen,
                  opacity: T.ink ? 0.92 : 0.86,
                  anchor: "start",
                  layer: "labels",
                });
              }
            }

            // Narrator distortion / subtext note (with inline vector diamond marker!)
            if (mi.distLines.length) {
              textY += 2.5;
              const dCy = textY + layout.noteLH * 0.62;
              scene.path(diamondPath(textX + 3.2, dCy, 2.7, 2.7), {
                fill: tc.stroke,
                stroke: "none",
                layer: "annotations",
              });
              for (let li = 0; li < mi.distLines.length; li++) {
                textY += layout.noteLH;
                scene.text(mi.distLines[li], textX + 9.5, textY - 1.2, {
                  size: layout.noteSz,
                  italic: epiMode !== "gaps-2-3",
                  ...(epiMode === "gaps-2-3" ? { weight: 700 } : {}),
                  fill: T.ink ? "#3a3a3a" : tc.text,
                  anchor: "start",
                  layer: "annotations",
                });
              }
            }
          }
        });

        // Register interactive ledger item hit linking straight back to left-hand entities!
        const fullNote = [it.evidence || it.claim || "", it.distortion || it.subtext || it.mask || ""]
          .filter(Boolean)
          .join(" — ");
        const itemBadges = [`Tier ${tr.numeral}: ${tr.label}`];
        if (mi.scopeStr) itemBadges.push(mi.scopeStr);
        scene.hit({
          id: itemId,
          shape: "rect",
          x: ledgerBox.x + 2,
          y: rowY + 1,
          w: ledgerBox.w - 4,
          h: rh - 2,
          rx: 3,
          title: it.ref !== undefined ? `#${it.ref} · ${it.title || it.claim}` : it.title || it.claim || "Claim",
          subtitle: tr.sublabel || tr.label,
          badges: itemBadges,
          note: it.note || fullNote,
          color: tc.stroke,
          relatedIds: Array.isArray(it.relatedIds) ? it.relatedIds : [],
          meta: { kind: "claim", action: "isolate", entityId: claimKey },
        });

        rowY += rh;
      });

      curY += bandH + tierGap;
    });

    if (hiddenNotice) {
      const noticeY = ledgerBox.y + ledgerBox.h - 20;
      scene.rect(ledgerBox.x, noticeY, ledgerBox.w, 20, {
        rx: 3,
        fill: T.panelAlt,
        stroke: T.border,
        sw: 0.8,
        dash: [3, 2],
        layer: "hud",
      });
      const nf = fitText(hiddenNotice, ledgerBox.w - 16, 8.2, 7.0, { ls: 0.8 });
      scene.text(nf.text, ledgerBox.x + ledgerBox.w * 0.5, noticeY + 13.0, {
        size: nf.size,
        ls: 0.8,
        fill: T.muted,
        anchor: "middle",
        layer: "hud",
      });
    }

    // ------------------------------------------------------------------
    // 8. COMPACT BOTTOM VISUAL GRAMMAR KEY STRIP
    // ------------------------------------------------------------------
    scene.rect(chrome.leftX, keyY, chrome.width, keyH, {
      rx: 4,
      fill: T.panel,
      fillOp: T.ink ? 1 : 0.92,
      stroke: T.border,
      sw: 1.0,
      layer: "legend",
    });

    const kyMid = keyY + keyH * 0.5;
    let kx = chrome.leftX + 14;

    // Group 1: Boundary Stroke Grammar
    const bLabel = (S.key && S.key.boundaryTitle) || "BOUNDARIES";
    scene.text(bLabel.toUpperCase(), kx, kyMid + 3, {
      size: 8.2,
      ls: 1.1,
      fill: T.trim,
      anchor: "start",
      layer: "legend",
    });
    kx += estWidth(bLabel.toUpperCase(), 8.2, { ls: 1.1 }) + 12;

    const boundarySwatches =
      (S.key && Array.isArray(S.key.boundaries) && S.key.boundaries.length)
        ? S.key.boundaries
        : [
            { style: "solid", label: "Stated / Canonical", color: tierByIdx[0]?.tint || "#245b43" },
            { style: "dashed", label: "Implied / Inferred", color: tierByIdx[1]?.tint || "#9c6012" },
            { style: "dotted", label: "Unreliable / Erased", color: tierByIdx[2]?.tint || "#8c2b40" },
          ];

    boundarySwatches.forEach((bs) => {
      const col = T.ink ? "#1c1c1c" : T.stroke(bs.color || T.trim);
      const dash = strokeDashFor(bs.style);
      scene.ellipse(kx + 11, kyMid, 10, 5.5, {
        fill: T.ink ? "#f4f4f4" : T.fill(bs.color || T.trim),
        stroke: col,
        sw: 1.3,
        dash,
        layer: "legend",
      });
      scene.text(bs.label, kx + 26, kyMid + 3, {
        size: 8.7,
        fill: T.pen,
        anchor: "start",
        layer: "legend",
      });
      kx += 26 + estWidth(bs.label, 8.7) + 14;
    });

    // Divider 1
    scene.line(kx - 4, keyY + 7, kx - 4, keyY + keyH - 7, { stroke: T.border, sw: 0.75, layer: "legend" });
    kx += 8;

    // Group 2: Vector Transfer Swatch
    const arrowCol = T.ink ? "#1c1c1c" : T.stroke(T.accent2);
    scene.line(kx, kyMid, kx + 20, kyMid, { stroke: arrowCol, sw: 1.45, dash: [4.5, 2.4], layer: "legend" });
    scene.arrow(kx + 22, kyMid, 0, { len: 6, halfW: 2.7, fill: arrowCol, layer: "legend" });
    const vecLbl = (S.key && S.key.vectorLabel) || "Transfer / Riding / Bridge";
    scene.text(vecLbl, kx + 28, kyMid + 3, { size: 8.7, fill: T.pen, anchor: "start", layer: "legend" });
    kx += 28 + estWidth(vecLbl, 8.7) + 14;

    // Divider 2
    scene.line(kx - 4, keyY + 7, kx - 4, keyY + keyH - 7, { stroke: T.border, sw: 0.75, layer: "legend" });
    kx += 8;

    // Group 3: Entity Seals present on this plate (auto-derived or from spec.key.seals)
    const uniqueKinds =
      S.key && Array.isArray(S.key.seals) && S.key.seals.length
        ? S.key.seals
        : Array.from(new Set(entities.map((e) => String(e.kind || "person").toLowerCase()))).slice(0, 5).map((k) => ({
            kind: k,
            label: kindLabel(k),
          }));

    const maxKeyX = chrome.rightX - 10;
    for (let i = 0; i < uniqueKinds.length; i++) {
      const sk = uniqueKinds[i];
      const lbl = sk.label || kindLabel(sk.kind);
      const itemW = 19 + estWidth(lbl, 8.5) + 12;
      if (kx + itemW > maxKeyX) break;
      drawEntitySeal(scene, sk.kind, kx + 6.5, kyMid, 5.8, sk.color || T.trim, T, "legend");
      scene.text(lbl, kx + 16.5, kyMid + 3, {
        size: 8.5,
        fill: T.pen,
        anchor: "start",
        layer: "legend",
      });
      kx += itemW;
    }

    // ------------------------------------------------------------------
    // 9. DYNAMIC HUD DIAGNOSTIC BANNER & TELEMETRY METADATA (ZERO-OP DEFAULT)
    // ------------------------------------------------------------------
    let readout = null;
    if (isDynamic) {
      const modeNames = {
        all: "All Epistemic Layers",
        "narrator-mask": maskSpec.surfaceLabel || "SURFACE VIEW · NARRATOR'S SELF-ACCOUNT",
        "tier-1": "CANONICAL EVIDENCE · TIER I STATED TRUTH",
        "gaps-2-3": "UNRELIABLE GAPS & COUNTER-READINGS · TIERS II–III",
      };
      const bannerTitle =
        activeStageIdx !== null && stagesSpec[activeStageIdx]
          ? `STAGE ${activeStageIdx + 1}/${stagesSpec.length} · ${stagesSpec[activeStageIdx].label || stagesSpec[activeStageIdx].title || ""}`
          : focusLabel
            ? `CLAIM FOCUS · ${focusLabel}`
            : modeNames[epiMode] || epiMode.toUpperCase();

      const visContainers = containers.filter((ct) => containerAlpha(ct) >= 0.99).length;
      const visEntities = entities.filter((e) => entityAlpha(e) >= 0.99).length;
      const visClaims = visibleTiers.reduce((acc, tr) => acc + tr.items.length, 0);
      const totalClaims = tierByIdx.reduce((acc, tr) => acc + tr.items.length, 0);
      const subStr =
        epiMode === "narrator-mask"
          ? `${veiledContainers.length} hull${veiledContainers.length === 1 ? "" : "s"} veiled · narrator claims elevated`
          : `${visClaims}/${totalClaims} claims · ${visContainers}/${containers.length} hulls · ${visEntities}/${entities.length} entities`;

      scene.drawReadoutChip(plot.x + plot.w * 0.5, plot.y + 15, bannerTitle, subStr, c, {
        color: epiMode === "gaps-2-3" ? T.accent : T.highlight,
        minX: plot.x + 6,
        maxX: plot.x + plot.w - 6,
        maxW: Math.min(380, plot.w - 24),
        layer: "hud",
      });

      readout = {
        title: bannerTitle,
        subtitle: subStr,
        summary: `${bannerTitle} · ${subStr}`,
        metrics: [
          { label: "Active Claims", value: `${visClaims}/${totalClaims}` },
          { label: "Visible Hulls", value: `${visContainers}/${containers.length}` },
          { label: "Visible Entities", value: `${visEntities}/${entities.length}` },
          ...(epiMode === "narrator-mask" ? [{ label: "Veiled Hulls", value: String(veiledContainers.length) }] : []),
        ],
      };
    }

    scene.setMeta({
      dynamicActive: isDynamic,
      readout,
      geometry: {
        archetype: "epistemic",
        plot,
        ledgerBox,
      },
    });
  }

  registry.register("epistemic", buildEpistemic);
})(
  typeof module !== "undefined" ? require("./diagram-00-scene").AtlasScene : AtlasScene,
  typeof module !== "undefined" ? require("./diagram-00-scene").AtlasDiagramRegistry : AtlasDiagramRegistry,
);
