// Mythograph v3 Diagram Archetype: "flow" (Minard Campaign Attrition & Source-Mirror Flow)
// 100% declarative AtlasScene vector renderer with Folio / Obsidian / Ink theme parity.
(() => {
  const mod = typeof module !== "undefined" ? require("./diagram-00-scene") : null;
  const S = mod ? mod.AtlasScene : typeof AtlasScene !== "undefined" ? AtlasScene : null;
  const R = mod ? mod.AtlasDiagramRegistry : typeof AtlasDiagramRegistry !== "undefined" ? AtlasDiagramRegistry : null;
  if (!S || !R) return;

  const { W, H, num, r1, r2, colorMix, luminance, estWidth, wrapText, fitText, truncate } = S;

  // Tracked uppercase Cormorant Bold renders ~13% wider than mixed-case estimates in Chromium
  function upperWidth(str, size, ls = 0) {
    return estWidth(str, size, { ls }) * 1.14;
  }

  // The nearest clear position lies at the requested position or a gap boundary.
  function nearestGap(wanted, min, max, blocked) {
    const candidates = [wanted, min, max, ...blocked.flat()];
    return candidates.filter(p => p >= min && p <= max && !blocked.some(([lo, hi]) => p > lo && p < hi))
      .sort((a, b) => Math.abs(a - wanted) - Math.abs(b - wanted))[0] ?? wanted;
  }

  // Preserve authored line breaks. Rewrap at a smaller size before falling
  // back to a visible ellipsis, so the line limit never silently drops words.
  function fitLines(value, width, maxLines, size, min, opts = {}) {
    const rows = Array.isArray(value) ? value : [value];
    let lines;
    for (;;) {
      lines = rows.flatMap(row => wrapText(row, width, size, opts));
      if (lines.length <= maxLines || size <= min) break;
      size = Math.max(min, r1(size - 0.4));
    }
    if (lines.length > maxLines) {
      lines.splice(maxLines - 1, lines.length, lines.slice(maxLines - 1).join(" "));
    }
    return lines.map(ln => fitText(ln, width, size, min, opts));
  }

  // Pure inline vector iconography (zero fragile Unicode symbols)
  function drawIcon(scene, kind, cx, cy, rad, col, bg, layer = "nodes") {
    const r = Math.max(2.2, num(rad, 4));
    const x = r2(cx);
    const y = r2(cy);
    if (kind === "cross" || kind === "slain" || kind === "hanged" || kind === "fallen" || kind === "crucified") {
      const arm = r2(r * 0.72);
      const barY = r2(y - r * 0.22);
      scene.path(`M${x} ${r2(y - r)}L${x} ${r2(y + r)}M${r2(x - arm)} ${barY}L${r2(x + arm)} ${barY}`, {
        fill: "none",
        stroke: col,
        sw: Math.max(1.35, r * 0.34),
        cap: "round",
        layer,
      });
    } else if (kind === "ring" || kind === "spared" || kind === "vanished" || kind === "escaped") {
      scene.circle(x, y, r * 0.78, { fill: bg, stroke: col, sw: Math.max(1.35, r * 0.32), layer });
    } else if (kind === "plus" || kind === "reinforce" || kind === "join") {
      const a = r2(r * 0.82);
      scene.path(`M${x} ${r2(y - a)}L${x} ${r2(y + a)}M${r2(x - a)} ${y}L${r2(x + a)} ${y}`, {
        fill: "none",
        stroke: col,
        sw: Math.max(1.5, r * 0.36),
        cap: "round",
        layer,
      });
    } else if (kind === "diamond" || kind === "artifact" || kind === "custody") {
      scene.path(
        `M${x} ${r2(y - r)}L${r2(x + r)} ${y}L${x} ${r2(y + r)}L${r2(x - r)} ${y}Z`,
        { fill: col, stroke: bg, sw: 0.9, layer },
      );
    } else if (kind === "star" || kind === "invented" || kind === "milestone" || kind === "mythic") {
      const ir = r * 0.34;
      scene.path(
        `M${x} ${r2(y - r)}L${r2(x + ir)} ${r2(y - ir)}L${r2(x + r)} ${y}L${r2(x + ir)} ${r2(y + ir)}L${x} ${r2(y + r)}L${r2(x - ir)} ${r2(y + ir)}L${r2(x - r)} ${y}L${r2(x - ir)} ${r2(y - ir)}Z`,
        { fill: col, stroke: "none", layer },
      );
    } else if (kind === "bars" || kind === "anchored" || kind === "witnessed" || kind === "verified") {
      const hw = r2(r * 0.92);
      const dy = r2(r * 0.62);
      scene.path(
        `M${r2(x - hw)} ${r2(y - dy)}H${r2(x + hw)}M${r2(x - hw)} ${y}H${r2(x + hw)}M${r2(x - hw)} ${r2(y + dy)}H${r2(x + hw)}`,
        { fill: "none", stroke: col, sw: Math.max(1.1, r * 0.27), cap: "round", layer },
      );
    } else if (kind === "swap" || kind === "transmuted" || kind === "contested") {
      const hw = r2(r * 0.95);
      const dy = r2(r * 0.48);
      const tip = r2(r * 0.45);
      scene.path(
        `M${r2(x - hw)} ${r2(y - dy)}H${r2(x + hw)}M${r2(x + hw - tip)} ${r2(y - dy - tip * 0.8)}L${r2(x + hw)} ${r2(y - dy)}L${r2(x + hw - tip)} ${r2(y - dy + tip * 0.8)}` +
          `M${r2(x + hw)} ${r2(y + dy)}H${r2(x - hw)}M${r2(x - hw + tip)} ${r2(y + dy - tip * 0.8)}L${r2(x - hw)} ${r2(y + dy)}L${r2(x - hw + tip)} ${r2(y + dy + tip * 0.8)}`,
        { fill: "none", stroke: col, sw: Math.max(1.05, r * 0.25), cap: "round", join: "round", layer },
      );
    } else if (kind === "shield" || kind === "saved" || kind === "sanctuary" || kind === "defense") {
      scene.path(
        `M${x} ${r2(y - r)}L${r2(x + r * 0.82)} ${r2(y - r * 0.55)}V${r2(y + r * 0.15)}Q${r2(x + r * 0.68)} ${r2(y + r * 0.72)} ${x} ${r2(y + r)}Q${r2(x - r * 0.68)} ${r2(y + r * 0.72)} ${r2(x - r * 0.82)} ${r2(y + r * 0.15)}V${r2(y - r * 0.55)}Z`,
        { fill: col, stroke: bg, sw: 0.9, layer },
      );
    } else if (kind === "bolt" || kind === "betrayal" || kind === "ambush" || kind === "fracture") {
      scene.path(
        `M${r2(x + r * 0.2)} ${r2(y - r)}L${r2(x - r * 0.65)} ${r2(y + r * 0.08)}H${r2(x + r * 0.05)}L${r2(x - r * 0.22)} ${r2(y + r)}L${r2(x + r * 0.68)} ${r2(y - r * 0.12)}H${r2(x - r * 0.02)}Z`,
        { fill: col, stroke: "none", layer },
      );
    } else if (kind === "infinity" || kind === "eternal") {
      const rx = r * 1.15;
      const ry = r * 0.58;
      scene.path(
        `M${x} ${y}C${r2(x + rx * 0.45)} ${r2(y - ry * 1.25)} ${r2(x + rx)} ${r2(y - ry * 0.95)} ${r2(x + rx)} ${y}` +
          `C${r2(x + rx)} ${r2(y + ry * 0.95)} ${r2(x + rx * 0.45)} ${r2(y + ry * 1.25)} ${x} ${y}` +
          `C${r2(x - rx * 0.45)} ${r2(y - ry * 1.25)} ${r2(x - rx)} ${r2(y - ry * 0.95)} ${r2(x - rx)} ${y}` +
          `C${r2(x - rx)} ${r2(y + ry * 0.95)} ${r2(x - rx * 0.45)} ${r2(y + ry * 1.25)} ${x} ${y}`,
        { fill: "none", stroke: col, sw: Math.max(1.25, r * 0.28), cap: "round", layer },
      );
    } else if (kind === "starburst" || kind === "crow-star") {
      let d = "";
      const pts = 16;
      for (let i = 0; i < pts; i++) {
        const ang = (i * Math.PI * 2) / pts - Math.PI / 2;
        const rr = i % 2 === 0 ? r : r * 0.45;
        d += (i === 0 ? "M" : "L") + `${r2(x + Math.cos(ang) * rr)} ${r2(y + Math.sin(ang) * rr)}`;
      }
      scene.path(d + "Z", { fill: col, stroke: bg, sw: 0.9, layer });
      scene.circle(x, y, r * 0.3, { fill: bg, stroke: "none", layer });
    } else if (kind === "arrow") {
      const hw = r2(r * 0.9);
      const tip = r2(r * 0.5);
      scene.path(
        `M${r2(x - hw)} ${y}H${r2(x + hw)}M${r2(x + hw - tip)} ${r2(y - tip)}L${r2(x + hw)} ${y}L${r2(x + hw - tip)} ${r2(y + tip)}`,
        { fill: "none", stroke: col, sw: Math.max(1.2, r * 0.28), cap: "round", join: "round", layer },
      );
    } else {
      scene.circle(x, y, r * 0.68, { fill: col, stroke: bg, sw: 0.85, layer });
    }
  }

  // Theme-adapted ribbon pigment & engraving hatch patterns
  function resolveRibbonFill(hex, T) {
    if (!hex) return T.accent;
    if (T.ink) {
      const lum = luminance(hex);
      const g = Math.round(92 + Math.min(0.65, lum) * 145);
      const ch = Math.max(68, Math.min(216, g)).toString(16).padStart(2, "0");
      return `#${ch}${ch}${ch}`;
    }
    if (T.dark) {
      const lum = luminance(hex);
      if (lum < 0.26) return colorMix(hex, "#e8c284", 0.38);
      if (lum < 0.42) return colorMix(hex, "#f3d8a4", 0.24);
      return hex;
    }
    return hex;
  }

  function contrastOnFill(fillHex, T) {
    if (T.ink) {
      const lum = luminance(fillHex);
      return lum < 0.48
        ? { fg: "#ffffff", halo: "#121212" }
        : { fg: "#121212", halo: "#ffffff" };
    }
    const lum = luminance(fillHex);
    if (lum < 0.52) {
      return { fg: "#fbf6ea", halo: T.dark ? "#091018" : "#22160c" };
    }
    return { fg: "#1f150c", halo: "#fbf6ea" };
  }

  function formatMetricTick(val, unit = "") {
    const abs = Math.abs(val);
    let s;
    if (abs >= 10000) s = `${Math.round(val / 1000)}k`;
    else if (abs >= 1000 && val % 1000 === 0) s = `${val / 1000}k`;
    else if (abs >= 1000) s = `${(val / 1000).toFixed(1)}k`;
    else s = String(Math.round(val));
    return unit ? `${s} ${unit}` : s;
  }

  function formatCount(val) {
    const n = num(val, 0);
    if (n >= 10000) return `${Math.round(n / 100) / 10}k`;
    if (n >= 1000) return n.toLocaleString("en-US");
    return String(Math.round(n));
  }

  // Compute deterministic horizontal positions for all stages + temporal/narrative rift breaks
  function layoutStages(stages, spineLeft, spineRight, padL = 22, padR = 26) {
    const n = stages.length;
    if (!n) return { stageX: new Map(), breaks: [], stageById: new Map() };
    const stageById = new Map();
    const breaks = [];
    const intervals = [];
    let totalWeight = 0;
    let breakGapTotal = 0;

    for (let i = 0; i < n; i++) {
      stageById.set(stages[i].id, stages[i]);
      if (i > 0) {
        const isBreak = !!stages[i].breakBefore;
        const gap = isBreak ? num(stages[i].breakGap, 28) : 0;
        const w = Math.max(0.25, num(stages[i].weight, 1));
        intervals.push({ w, gap, isBreak, idx: i });
        totalWeight += w;
        breakGapTotal += gap;
      }
    }

    const usable = Math.max(80, spineRight - padR - (spineLeft + padL) - breakGapTotal);
    const stageX = new Map();
    let curX = spineLeft + padL;
    stageX.set(stages[0].id, r2(curX));

    for (const iv of intervals) {
      const step = (iv.w / Math.max(0.01, totalWeight)) * usable;
      if (iv.isBreak) {
        const bx = r2(curX + (step + iv.gap) * 0.5);
        breaks.push({
          x: bx,
          gap: iv.gap,
          label: stages[iv.idx].breakLabel || "RIFT",
          afterStage: stages[iv.idx - 1].id,
          beforeStage: stages[iv.idx].id,
          afterX: r2(curX),
          beforeX: r2(curX + step + iv.gap),
        });
      }
      curX += step + iv.gap;
      stageX.set(stages[iv.idx].id, r2(curX));
    }
    return { stageX, breaks, stageById };
  }

  function buildFlow(scene, spec, c, geo, data, dv = null) {
    const T = S.theme(c);
    const s = spec || {};
    const stages = Array.isArray(s.stages) ? s.stages : [];
    const phasesSpec = s.phases || {};
    const ribbonSpec = s.ribbon || {};
    const secRibbonSpec = s.secondaryRibbon || null;
    const strandsSpec = Array.isArray(s.strands) ? s.strands : [];
    const counterThreads = Array.isArray(s.counterThreads) ? s.counterThreads : [];
    const casualties = Array.isArray(s.casualties) ? s.casualties : [];
    const upperCallouts = Array.isArray(s.upperCallouts) ? s.upperCallouts : [];
    const artifacts = Array.isArray(s.artifacts) ? s.artifacts : [];
    const metricSpec = s.metricSeries || null;
    const ledgerSpec = s.ledger || null;
    const mirrorSpec = s.mirror || null;

    // Dynamic state resolution (null/empty/default runs exact static pipeline with zero clips/alpha!)
    const dynMode = dv?.mode || null;
    const dynLens = dv?.lens || null;
    const dynFocusId = dv?.focusId || null;
    const dynFilterArr = Array.isArray(dv?.filterIds) ? dv.filterIds : [];
    const dynStep = dv?.step !== undefined && dv?.step !== null && Number.isFinite(dv.step) ? Math.round(dv.step) : null;
    const isDynamic = Boolean(dynMode || dynLens || dynFocusId || dynStep !== null || dynFilterArr.length);
    const showFutureGhost = dynMode !== "active-only";

    const stageIdxById = new Map();
    stages.forEach((st, idx) => stageIdxById.set(st.id, idx));

    const strandIdSet = new Set(strandsSpec.map((st) => String(st.id)));
    const counterIdSet = new Set(counterThreads.map((ct) => String(ct.id)));
    const artifactIdSet = new Set(artifacts.map((a) => String(a.id)));

    let stageIdx = null;
    if (isDynamic) {
      if (dynStep !== null && stages.length) {
        stageIdx = Math.max(0, Math.min(stages.length - 1, dynStep));
      } else if (dynFocusId && stageIdxById.has(dynFocusId)) {
        stageIdx = stageIdxById.get(dynFocusId);
      }
    }

    // Resolve stream / cohort isolation lens (supports "primary", "secondary", strand/counter/artifact ID, or phase key)
    let isolateId = null;
    if (isDynamic) {
      const cand = dynLens || (dynFocusId && !stageIdxById.has(dynFocusId) ? dynFocusId : null) || dynFilterArr[0] || null;
      if (cand && cand !== "all") isolateId = String(cand);
    }

    const streamAlpha = (kind, id = "") => {
      if (!isolateId) return 1;
      if (isolateId === "primary") return kind === "primary" || kind === "casualty" ? 1 : 0.15;
      if (isolateId === "secondary") {
        if (kind === "secondary") return 1;
        if (kind === "strand") {
          const stObj = strandsSpec.find((x) => x.id === id);
          if (stObj && (stObj.scaleMode === "secondary" || String(id).includes("refugee"))) return 1;
        }
        return 0.16;
      }
      if (Object.hasOwn(phasesSpec, isolateId)) {
        if (kind === "phase") return id === isolateId ? 1 : 0.18;
        return 0.85;
      }
      if (strandIdSet.has(isolateId)) return kind === "strand" && id === isolateId ? 1 : 0.15;
      if (counterIdSet.has(isolateId)) return kind === "counter" && id === isolateId ? 1 : 0.15;
      if (artifactIdSet.has(isolateId)) return kind === "artifact" && id === isolateId ? 1 : 0.15;
      return id === isolateId ? 1 : 0.18;
    };

    const isStreamBoosted = (kind, id = "") =>
      Boolean(isolateId && ((kind === "strand" && id === isolateId) || (kind === "counter" && id === isolateId) || (kind === "artifact" && id === isolateId)));

    const stageTimeAlpha = (stId) => {
      if (stageIdx === null) return 1;
      if (!stId || !stageIdxById.has(stId)) return 1;
      const idx = stageIdxById.get(stId);
      if (idx <= stageIdx) return 1;
      return showFutureGhost ? 0.16 : 0;
    };

    // 1. Plate chrome (masthead + colophon footer)
    const chrome = S.drawPlateChrome(scene, c, {
      compactHeader: true,
      kicker: geo?.kicker || s.kicker || "MYTHOGRAPH · CAMPAIGN ATTRITION & CHRONICLE PLATE",
      title: s.title || data?.title || data?.name || "Campaign Attrition Flow",
      subtitle: geo?.subtitle || s.subtitle || "",
      edition: geo?.edition || s.edition || "",
      footerLeft: s.colophon || "",
      footerRight: s.calendar || (data?.author ? `${data.author}` : ""),
    });

    // Core grid coordinates (strictly inside [28..1372, 88..914])
    const railLeft = chrome.leftX; // 28
    const railW = 108;
    const spineLeft = railLeft + railW + 10; // 146
    const spineRight = chrome.rightX; // 1372
    const spineW = spineRight - spineLeft; // 1226

    const keyY = chrome.topY - 2; // 88
    const keyH = 26;

    const band1Y = keyY + keyH + 6; // 120
    const band1H = 362; // 120..482

    const band2Y = band1Y + band1H + 8; // 490
    const band2H = 198; // 490..688
    const metricTop = band2Y + 4; // 494
    const metricH = 72; // 494..566
    const ledgerY = metricTop + metricH + 6; // 572
    const ledgerH = 36; // 572..608
    const axisY = ledgerY + ledgerH + 14; // 622

    const band3Y = band2Y + band2H + 8; // 696
    const band3H = chrome.bottomY - band3Y - 2; // ~214 (696..910)
    const mirrorMidY = r2(band3Y + band3H * 0.5);

    const { stageX, breaks, stageById } = layoutStages(stages, spineLeft, spineRight);
    const xOf = (stageId, dx = 0) => {
      const baseX = stageX.has(stageId) ? stageX.get(stageId) : spineLeft + 24;
      return r2(Math.max(spineLeft + 4, Math.min(spineRight - 4, baseX + num(dx, 0))));
    };

    // Build phase color/pattern registry (works cleanly across Folio, Obsidian & Ink)
    const inkHatchSpecs = [
      { kind: "hatch", angle: 45, spacing: 6, width: 0.75, op: 0.34 },
      { kind: "hatch", angle: -45, spacing: 5.5, width: 0.85, op: 0.42 },
      { kind: "cross", angle: 45, spacing: 6.5, width: 0.75, op: 0.38 },
      { kind: "hatch", angle: 0, spacing: 5, width: 0.8, op: 0.36 },
      { kind: "dots", angle: 0, spacing: 5.5, r: 0.9, op: 0.42 },
    ];
    const phaseInfo = Object.create(null);
    const phaseKeys = Object.keys(phasesSpec);
    phaseKeys.forEach((pk, idx) => {
      const ps = phasesSpec[pk] || {};
      const raw = ps.color || T.accent;
      const fill = resolveRibbonFill(raw, T);
      const patId = `flow_pat_${pk.replace(/[^a-z0-9]/gi, "_")}`;
      let inkPat = null;
      if (T.ink) {
        const hs = inkHatchSpecs[idx % inkHatchSpecs.length];
        inkPat = scene.pattern(patId, { ...hs, color: "#141414" });
      }
      phaseInfo[pk] = {
        key: pk,
        label: ps.label || pk,
        raw,
        fill,
        stroke: T.ink ? "#121212" : T.stroke(raw),
        inkPat,
      };
    });
    const getPhase = (pk) => phaseInfo[pk] || { key: pk || "default", label: pk || "", raw: T.accent, fill: resolveRibbonFill(T.accent, T), stroke: T.pen, inkPat: null };

    // Diagonal hazard hatch pattern for outlawed / siege / hostile ledger phases
    const ledgerHatch = scene.pattern("flow_ledger_hatch", {
      kind: "hatch",
      angle: 45,
      spacing: 6.5,
      width: 0.9,
      color: T.ink ? "#141414" : T.dark ? "#f5d7b0" : "#5c1710",
      op: T.ink ? 0.32 : T.dark ? 0.22 : 0.25,
    });

    // Helper: scale count -> half-height in pixels
    const hasArtifacts = artifacts.length > 0;
    // Width needs a cited quantity. Narrative sequence alone carries no magnitude.
    const hasMeasure = (ribbon) => Boolean(ribbon?.unit && ribbon.source);
    const measured = hasMeasure(ribbonSpec);
    const hasCount = (stage) => measured && Number.isFinite(stage?.strength);
    const stageDetail = (stage) => hasCount(stage)
      ? `${ribbonSpec.unit} ${formatCount(stage.strength)}`
      : stage.eventLabel || "";
    const hasSecRibbon = hasMeasure(secRibbonSpec) && Array.isArray(secRibbonSpec.profile) && secRibbonSpec.profile.length >= 2;
    const ribbonMidY = num(
      ribbonSpec.midY,
      hasSecRibbon ? band1Y + 196 : hasArtifacts ? band1Y + 174 : band1Y + 158,
    );
    const maxRibbonHalf = num(ribbonSpec.maxHalfHeight, hasSecRibbon ? 44 : 58);
    const minRibbonHalf = num(ribbonSpec.minHeight, 4.4) * 0.5;

    // Build primary profile points
    const rawProfile =
      Array.isArray(ribbonSpec.profile) && ribbonSpec.profile.length >= 2
        ? ribbonSpec.profile
        : stages.map((st) => ({
            stage: st.id,
            value: st.strength,
            phase: st.phase || phaseKeys[0] || "default",
            label: st.strengthLabel,
          }));

    const profilePts = (measured ? rawProfile : []).map((p) => ({
      ...p,
      x: p.stage ? xOf(p.stage, p.dx || 0) : r2(num(p.x, spineLeft + 24)),
    }));
    const maxVal = Math.max(
      1,
      num(ribbonSpec.maxValue, 0),
      ...profilePts.map((p) => num(p.value, 0)),
    );
    const halfHeight = (val) => {
      const v = Math.max(0, num(val, 0));
      if (v <= 0) return 0;
      return Math.max(minRibbonHalf, (v / maxVal) * maxRibbonHalf);
    };

    const ribbonHalfAtX = (x) => {
      if (!profilePts.length) return 2;
      if (x <= profilePts[0].x) return halfHeight(profilePts[0].value);
      if (x >= profilePts[profilePts.length - 1].x) return halfHeight(profilePts[profilePts.length - 1].value);
      for (let i = 0; i < profilePts.length - 1; i++) {
        const a = profilePts[i];
        const b = profilePts[i + 1];
        if (x >= a.x && x <= b.x) {
          const span = Math.max(0.001, b.x - a.x);
          const t = (x - a.x) / span;
          return halfHeight(a.value + (b.value - a.value) * t);
        }
      }
      return minRibbonHalf;
    };

    // Secondary companion ribbon helper (rides neatly along the upper rim of the primary ribbon;
    // supports non-monotonic surges and sharp cliff drops via consecutive same-x points, beforeValue/afterValue/dropTo, or cliff/step flags)
    let secPts = [];
    let secMaxVal = 1;
    const secMaxH = num(secRibbonSpec?.maxHeight, 54);
    const secMinH = num(secRibbonSpec?.minHeight, 6);
    const secGap = num(secRibbonSpec?.seamGap, 3.2);
    if (hasSecRibbon) {
      for (const p of secRibbonSpec.profile) {
        const px = p.stage ? xOf(p.stage, p.dx || 0) : r2(num(p.x, spineLeft + 24));
        if (Number.isFinite(p.beforeValue)) {
          secPts.push({ ...p, value: p.beforeValue, label: p.beforeLabel, _cliffEdge: "before", x: px });
          secPts.push({ ...p, _cliffEdge: "after", x: px });
        } else if (Number.isFinite(p.afterValue) || Number.isFinite(p.dropTo)) {
          const post = Number.isFinite(p.afterValue) ? p.afterValue : p.dropTo;
          secPts.push({ ...p, _cliffEdge: "before", x: px });
          secPts.push({ ...p, value: post, label: p.afterLabel, _cliffEdge: "after", x: px });
        } else {
          secPts.push({ ...p, x: px });
        }
      }
      secMaxVal = Math.max(1, num(secRibbonSpec.maxValue, 0), ...secPts.map((p) => num(p.value, 0)));
    }
    const secHeight = (val) => {
      const v = Math.max(0, num(val, 0));
      if (v <= 0) return 0;
      return Math.max(secMinH, (v / secMaxVal) * secMaxH);
    };
    const secValAtX = (x) => {
      if (!hasSecRibbon || !secPts.length) return { val: 0, maxVal: 0 };
      if (x < secPts[0].x - 4 || x > secPts[secPts.length - 1].x + 4) return { val: 0, maxVal: 0 };
      let val = secPts[0].value;
      let peak = 0;
      let matched = false;
      for (let i = 0; i < secPts.length; i++) {
        if (Math.abs(secPts[i].x - x) <= 0.6 && Number.isFinite(secPts[i].value)) {
          peak = Math.max(peak, secPts[i].value);
          val = secPts[i].value;
          matched = true;
        }
      }
      if (matched) return { val, maxVal: peak };
      for (let i = 0; i < secPts.length - 1; i++) {
        const a = secPts[i];
        const b = secPts[i + 1];
        if (!Number.isFinite(a.value) || !Number.isFinite(b.value)) continue;
        if (x >= a.x && x <= b.x && b.x - a.x > 0.5) {
          const isStep = Boolean(b.cliff || b.step || b.transition === "cliff" || b.transition === "step");
          if (isStep) {
            const dropW = Math.min(8, (b.x - a.x) * 0.14);
            const t = x < b.x - dropW ? 0 : (x - (b.x - dropW)) / Math.max(0.001, dropW);
            const v = a.value + (b.value - a.value) * t;
            return { val: v, maxVal: Math.max(v, Math.abs(x - b.x) < dropW ? Math.max(a.value, b.value) : v) };
          }
          const t = (x - a.x) / (b.x - a.x);
          const v = a.value + (b.value - a.value) * t;
          return { val: v, maxVal: v };
        }
      }
      return { val, maxVal: val };
    };
    const secTopAtX = (x) => {
      const baseTop = ribbonMidY - ribbonHalfAtX(x);
      if (!hasSecRibbon || !secPts.length) return baseTop;
      if (x < secPts[0].x - 4 || x > secPts[secPts.length - 1].x + 4) return baseTop;
      const { maxVal: v } = secValAtX(x);
      return baseTop - secGap - secHeight(v);
    };

    // Relation badge palette for Band III Mirror
    const defaultRelations = {
      anchored: { label: "ANCHORED", icon: "bars", color: T.accent2 },
      witnessed: { label: "WITNESSED", icon: "bars", color: T.accent2 },
      transmuted: { label: "TRANSMUTED", icon: "swap", color: T.highlight },
      contested: { label: "CONTESTED", icon: "swap", color: T.highlight },
      invented: { label: "INVENTED", icon: "star", color: T.accent },
      mythic: { label: "MYTHIC", icon: "star", color: T.accent4 },
      betrayal: { label: "BETRAYAL", icon: "bolt", color: T.accent },
      sacrifice: { label: "SACRIFICE", icon: "shield", color: T.accent3 },
    };
    const relStyles = { ...defaultRelations };
    if (mirrorSpec?.relationStyles) {
      for (const [rk, rv] of Object.entries(mirrorSpec.relationStyles)) {
        relStyles[rk] = {
          label: rv.label || rk.toUpperCase(),
          icon: rv.icon || "bars",
          color: rv.color || T.trim,
        };
      }
    }
    const getRel = (rk) => {
      const def = relStyles[rk] || defaultRelations.transmuted;
      return {
        label: def.label,
        icon: def.icon,
        fg: T.text(def.color),
        border: T.stroke(def.color),
        bg: T.fill(def.color),
      };
    };

    // =========================================================================
    // 2. COMPACT VISUAL KEY BAR (y = 88 .. 114)
    // =========================================================================
    scene.rect(railLeft, keyY, spineRight - railLeft, keyH, {
      rx: 3,
      fill: T.panel,
      stroke: T.border,
      sw: 0.9,
      layer: "legend",
    });

    const keyMidY = r2(keyY + keyH * 0.5);
    let kx = railLeft + 12;

    // Zone A: Ribbon Scale Samples
    const keyScaleLabel = (ribbonSpec.keyTitle || "RIBBON WIDTH").toUpperCase();
    scene.text(keyScaleLabel, kx, keyMidY + 3.2, {
      size: 8.4,
      ls: 0.9,
      fill: T.trim,
      anchor: "start",
      layer: "legend",
    });
    kx += upperWidth(keyScaleLabel, 8.4, 0.9) + 10;

    const samples = measured && Array.isArray(ribbonSpec.legendSamples) ? ribbonSpec.legendSamples.slice(0, 3) : [];
    for (const sm of samples) {
      const ph = getPhase(sm.phase);
      const swH = Math.max(4, Math.min(15, num(sm.swatchH, 10)));
      const swW = 15;
      scene.rect(kx, keyMidY - swH * 0.5, swW, swH, {
        rx: 1,
        fill: ph.fill,
        stroke: T.pen,
        sw: 0.65,
        layer: "legend",
      });
      if (T.ink && ph.inkPat) {
        scene.rect(kx, keyMidY - swH * 0.5, swW, swH, { rx: 1, fill: ph.inkPat, stroke: "none", layer: "legend" });
      }
      kx += swW + 5;
      const lbl = sm.label || "";
      scene.text(lbl, kx, keyMidY + 3.2, { size: 8.6, fill: T.pen, anchor: "start", layer: "legend" });
      kx += estWidth(lbl, 8.6) * 1.06 + 10;
    }

    // Divider 1
    const drawKeySep = (xPos) =>
      scene.line(xPos, keyY + 5, xPos, keyY + keyH - 5, {
        stroke: T.border,
        sw: 0.75,
        dash: [2, 2],
        layer: "legend",
      });

    // Zone B: Secondary Ribbon or Counter-Thread Swatch
    if (hasSecRibbon || counterThreads.length) {
      drawKeySep(kx - 4);
      kx += 7;
      if (hasSecRibbon) {
        const sFill = resolveRibbonFill(secRibbonSpec.color || "#c8964b", T);
        scene.rect(kx, keyMidY - 5, 15, 10, {
          rx: 1.5,
          fill: sFill,
          fillOp: T.ink ? 0.45 : 0.78,
          stroke: T.ink ? "#121212" : T.stroke(secRibbonSpec.color || "#8f6224"),
          sw: 0.85,
          layer: "legend",
        });
        kx += 20;
        const sl = secRibbonSpec.keyLabel || secRibbonSpec.label || "Secondary Column";
        scene.text(sl, kx, keyMidY + 3.2, { size: 8.6, fill: T.pen, anchor: "start", layer: "legend" });
        kx += estWidth(sl, 8.6) * 1.06 + 10;
      }
      if (counterThreads.length) {
        const ct = counterThreads[0];
        const ctOuter = T.ink ? "#121212" : T.dark ? "#0d161f" : ct.outerColor || "#342a21";
        const ctInner = T.ink ? "#ffffff" : ct.color || T.highlight;
        scene.line(kx, keyMidY, kx + 20, keyMidY, { stroke: ctOuter, sw: 3.0, layer: "legend" });
        scene.line(kx, keyMidY, kx + 20, keyMidY, { stroke: ctInner, sw: 1.3, layer: "legend" });
        scene.circle(kx + 20, keyMidY, 2.6, { fill: ctInner, stroke: ctOuter, sw: 0.9, layer: "legend" });
        kx += 27;
        const cl = ct.keyLabel || ct.label || "Persistent Thread";
        scene.text(cl, kx, keyMidY + 3.2, { size: 8.6, fill: T.pen, anchor: "start", layer: "legend" });
        kx += estWidth(cl, 8.6) * 1.06 + 10;
      }
    }

    // Zone C: Event / Casualty Vector Icons
    drawKeySep(kx - 4);
    kx += 8;
    const keyEvents = Array.isArray(s.legendEvents)
      ? s.legendEvents
      : [
          { icon: "cross", label: "Slain / Fallen", color: T.accent },
          { icon: "ring", label: "Spared / Escaped", color: T.trim },
          { icon: "diamond", label: "Relic / Custody", color: T.accent2 },
        ];
    for (const ke of keyEvents) {
      drawIcon(scene, ke.icon, kx + 4, keyMidY, 3.9, T.stroke(ke.color || T.accent), T.panel, "legend");
      kx += 12;
      scene.text(ke.label, kx, keyMidY + 3.2, { size: 8.5, fill: T.pen, anchor: "start", layer: "legend" });
      kx += estWidth(ke.label, 8.5) * 1.06 + 10;
    }

    // Zone D: Mirror Relation Badges (right-aligned neatly inside key bar)
    if (mirrorSpec && Array.isArray(mirrorSpec.pairs) && mirrorSpec.pairs.length) {
      const usedRels = [];
      for (const p of mirrorSpec.pairs) {
        if (p.relation && !usedRels.includes(p.relation)) usedRels.push(p.relation);
      }
      let rx = spineRight - 8;
      for (let i = usedRels.length - 1; i >= 0; i--) {
        const rel = getRel(usedRels[i]);
        const tw = upperWidth(rel.label, 7.6, 0.35);
        const pw = Math.ceil(tw + 24);
        if (rx - pw < kx + 8) break;
        const px = rx - pw;
        scene.rect(px, keyMidY - 8, pw, 16, {
          rx: 8,
          fill: rel.bg,
          stroke: rel.border,
          sw: 0.8,
          layer: "legend",
        });
        drawIcon(scene, rel.icon, px + 9.5, keyMidY, 3.1, rel.fg, rel.bg, "legend");
        scene.text(rel.label, px + 16.5, keyMidY + 2.7, {
          size: 7.6,
          ls: 0.35,
          fill: rel.fg,
          anchor: "start",
          layer: "legend",
        });
        rx = px - 5;
      }
      if (rx - 3 > kx + 6) drawKeySep(rx - 1);
    }

    // =========================================================================
    // 3. LEFT RAIL CALIBRATION PLAQUES (Bands I, II, III)
    // =========================================================================
    const railCx = r2(railLeft + railW * 0.5);

    // Band I Left Rail
    scene.rect(railLeft, band1Y, railW, band1H, {
      rx: 3,
      fill: T.panel,
      stroke: T.border,
      sw: 0.95,
      layer: "bands",
    });
    scene.text("BAND I", railCx, band1Y + 18, { size: 8.8, ls: 1.5, fill: T.trim, layer: "titles" });
    const r1TitleLines = wrapText(ribbonSpec.railTitle || "MINARD ATTRITION RIBBON", railW - 14, 10.6, { maxLines: 3 });
    r1TitleLines.forEach((ln, idx) => {
      scene.text(ln.toUpperCase(), railCx, band1Y + 34 + idx * 13, { size: 10.6, fill: T.pen, layer: "titles" });
    });
    const r1SubY = band1Y + 34 + r1TitleLines.length * 13 + 3;
    const r1SubLines = wrapText(ribbonSpec.railSubtitle || "Width scales force strength", railW - 14, 8.8, { italic: true, maxLines: 2 });
    r1SubLines.forEach((ln, idx) => {
      scene.text(ln, railCx, r1SubY + idx * 11, { size: 8.8, italic: true, fill: T.muted, layer: "labels" });
    });

    // Calibrated Vertical Thickness Gauge aligned exactly with ribbonMidY!
    const gaugeTicks = !measured ? [] : Array.isArray(ribbonSpec.gaugeTicks) && ribbonSpec.gaugeTicks.length
      ? [...ribbonSpec.gaugeTicks].sort((a, b) => b - a).slice(0, 3)
      : [maxVal, Math.round(maxVal * 0.5), Math.max(1, Math.round(maxVal * 0.2))];
    const gaugeBarX = railLeft + 74;
    const gaugeColors = gaugeTicks.map((_, idx) => {
      const pk = phaseKeys[Math.min(idx + 1, phaseKeys.length - 1)] || phaseKeys[0];
      return getPhase(pk);
    });
    gaugeTicks.forEach((tv, idx) => {
      const hh = halfHeight(tv);
      const bw = 14 - idx * 3.5;
      const bx = gaugeBarX + idx * 3.5;
      const ph = gaugeColors[idx];
      scene.rect(bx, ribbonMidY - hh, bw, hh * 2, {
        fill: ph.fill,
        fillOp: idx === 0 ? 0.34 : idx === 1 ? 0.58 : 0.84,
        stroke: T.ink ? "#121212" : ph.stroke,
        sw: 0.85,
        layer: "grid",
      });
      if (T.ink && ph.inkPat) {
        scene.rect(bx, ribbonMidY - hh, bw, hh * 2, {
          fill: ph.inkPat,
          stroke: "none",
          layer: "grid",
        });
      }
      if (idx < 2) {
        const tCol = idx === 0 ? T.pen : T.accent;
        const lbl = formatCount(tv);
        scene.line(gaugeBarX - 10, ribbonMidY - hh, bx, ribbonMidY - hh, { stroke: tCol, sw: 0.75, layer: "grid" });
        scene.text(lbl, gaugeBarX - 13, ribbonMidY - hh + 3.2, { size: 8.6, fill: tCol, anchor: "end", layer: "labels" });
        scene.line(gaugeBarX - 10, ribbonMidY + hh, bx, ribbonMidY + hh, { stroke: tCol, sw: 0.75, layer: "grid" });
        scene.text(lbl, gaugeBarX - 13, ribbonMidY + hh + 3.2, { size: 8.6, fill: tCol, anchor: "end", layer: "labels" });
      }
    });
    if (measured) {
      scene.line(gaugeBarX - 4, ribbonMidY, gaugeBarX + 18, ribbonMidY, {
        stroke: T.pen, sw: 0.7, dash: [2, 1.5], layer: "grid",
      });
      scene.text("axis", gaugeBarX - 13, ribbonMidY + 3, { size: 8.4, italic: true, fill: T.muted, anchor: "end", layer: "labels" });
    } else {
      phaseKeys.forEach((key, i) => {
        const phase = getPhase(key);
        const y = ribbonMidY + (i - phaseKeys.length / 2) * 23;
        scene.line(railLeft + 9, y, railLeft + 20, y, { stroke: phase.fill, sw: 4, layer: "legend" });
        const label = fitText(phase.label, railW - 30, 8.6, 7.2);
        scene.text(label.text, railLeft + 24, y + 3, { size: label.size, anchor: "start", fill: T.pen, layer: "legend" });
      });
    }

    // Optional secondary ribbon thickness indicator on Left Rail
    if (hasSecRibbon) {
      const secBarY = Math.max(r1SubY + 26, ribbonMidY - halfHeight(gaugeTicks[0]) - secMaxH - 6);
      const sCol = resolveRibbonFill(secRibbonSpec.color || "#c8964b", T);
      scene.rect(gaugeBarX + 2, secBarY, 12, Math.min(34, secMaxH * 0.75), {
        fill: sCol,
        fillOp: T.ink ? 0.35 : 0.72,
        stroke: T.ink ? "#121212" : T.stroke(secRibbonSpec.color || "#8f6224"),
        sw: 0.8,
        layer: "grid",
      });
      scene.text(secRibbonSpec.railShort || "Refugees", gaugeBarX - 4, secBarY + 12, {
        size: 8.2,
        fill: T.text(secRibbonSpec.color || T.trim),
        anchor: "end",
        layer: "labels",
      });
      scene.text(formatCount(secMaxVal), gaugeBarX - 4, secBarY + 23, {
        size: 8.4,
        fill: T.pen,
        anchor: "end",
        layer: "labels",
      });
    }

    // Bottom Left Rail caption for Drop-Ticks
    scene.line(railLeft + 10, band1Y + band1H - 68, railLeft + railW - 10, band1Y + band1H - 68, {
      stroke: T.border,
      sw: 0.65,
      opacity: 0.75,
      layer: "grid",
    });
    scene.text((s.casualtyRailTitle || "LOSS OFFSHOOTS").toUpperCase(), railCx, band1Y + band1H - 52, {
      size: 8.6,
      ls: 0.6,
      fill: T.accent,
      layer: "titles",
    });
    const casSub = wrapText(s.casualtyRailSubtitle || "Named losses, splits & attrition", railW - 14, 8.5, { italic: true, maxLines: 2 });
    casSub.forEach((ln, idx) => {
      scene.text(ln, railCx, band1Y + band1H - 39 + idx * 10.5, { size: 8.5, italic: true, fill: T.muted, layer: "labels" });
    });
    if (s.spanTag) {
      const lines = fitLines(s.spanTag, (railW - 12) / 1.1, 2, 8.6, 7.0);
      lines.forEach(({ text, size }, i) => {
        scene.text(text, railCx, band1Y + band1H - 9 - (lines.length - 1 - i) * 10, { size, fill: T.trim, layer: "labels" });
      });
    }

    // Band II Left Rail (Metric + Ledger + Route Spine)
    scene.rect(railLeft, band2Y, railW, band2H, {
      rx: 3,
      fill: T.panel,
      stroke: T.border,
      sw: 0.95,
      layer: "bands",
    });
    scene.text("BAND II", railLeft + 9, metricTop + 13, { size: 8.6, ls: 1.2, fill: T.trim, anchor: "start", layer: "titles" });
    const mTitleLines = wrapText(metricSpec?.label || "CAMPAIGN METRIC", railW - 44, 9.6, { maxLines: 2 });
    mTitleLines.forEach((ln, idx) => {
      scene.text(ln.toUpperCase(), railLeft + 9, metricTop + 26 + idx * 11.5, { size: 9.6, fill: T.pen, anchor: "start", layer: "titles" });
    });
    if (metricSpec?.secondary?.label) {
      const secCol = T.stroke(metricSpec.secondary.color || T.accent);
      scene.line(railLeft + 9, metricTop + 56, railLeft + 21, metricTop + 56, {
        stroke: secCol,
        sw: 1.4,
        dash: [3, 2],
        layer: "grid",
      });
      const secLbl = truncate(metricSpec.secondary.shortLabel || metricSpec.secondary.label, railW - 30, 8.0, { italic: true });
      scene.text(secLbl, railLeft + 24, metricTop + 59, { size: 8.0, italic: true, fill: secCol, anchor: "start", layer: "labels" });
    }
    // Primary metric Y-axis ticks on right rim of Band II Left Rail
    const mDom = Array.isArray(metricSpec?.domain) && metricSpec.domain.length === 2 ? metricSpec.domain : [0, 100];
    const mTicks = !metricSpec?.unit ? [] : Array.isArray(metricSpec?.ticks) && metricSpec.ticks.length
      ? metricSpec.ticks
      : [mDom[1], (mDom[0] + mDom[1]) * 0.5, mDom[0]];
    const mBot = metricTop + metricH;
    const mToY = (val) => {
      const frac = (num(val, mDom[0]) - mDom[0]) / Math.max(0.001, mDom[1] - mDom[0]);
      return r2(mBot - Math.max(0, Math.min(1, frac)) * (metricH - 12));
    };
    for (const tv of mTicks) {
      const ty = mToY(tv);
      scene.text(formatMetricTick(tv, metricSpec?.unit || ""), railLeft + railW - 6, Math.max(metricTop + 10, Math.min(mBot - 2, ty + 3)), {
        size: 8.3,
        fill: T.muted,
        anchor: "end",
        layer: "labels",
      });
    }

    // Ledger rail section
    scene.line(railLeft + 8, ledgerY - 3, railLeft + railW - 8, ledgerY - 3, { stroke: T.border, sw: 0.7, layer: "grid" });
    scene.text((ledgerSpec?.label || "PHASE LEDGER").toUpperCase(), railCx, ledgerY + 14, { size: 9.4, fill: T.pen, layer: "titles" });
    scene.text(truncate(ledgerSpec?.sublabel || "Phases & Stakes", railW - 12, 8.4, { italic: true }), railCx, ledgerY + 26, {
      size: 8.4,
      italic: true,
      fill: T.muted,
      layer: "labels",
    });

    // Route Spine rail section
    scene.line(railLeft + 8, axisY - 10, railLeft + railW - 8, axisY - 10, { stroke: T.border, sw: 0.7, layer: "grid" });
    scene.text((s.spineLabel || "ROUTE SPINE").toUpperCase(), railCx, axisY + 10, { size: 9.4, fill: T.pen, layer: "titles" });
    scene.text(truncate(s.spineSublabel || "Place · Date · Ch.", railW - 12, 8.5, { italic: true }), railCx, axisY + 23, {
      size: 8.5,
      italic: true,
      fill: T.muted,
      layer: "labels",
    });
    if (s.spineRange) {
      scene.text(s.spineRange, railCx, axisY + 37, { size: 8.5, fill: T.trim, layer: "labels" });
    }

    // Band III Left Rail (Comparative Mirror)
    scene.rect(railLeft, band3Y, railW, band3H, {
      rx: 3,
      fill: T.panel,
      stroke: T.border,
      sw: 0.95,
      layer: "bands",
    });
    const upTrack = mirrorSpec?.upperTrack || { label: "CHRONICLE RECORD", sublabel: "Primary Witness", color: T.accent2 };
    const loTrack = mirrorSpec?.lowerTrack || { label: "COUNTER-RECORD", sublabel: "Transmutation", color: T.accent };
    const upCol = T.text(upTrack.color || T.accent2);
    const loCol = T.text(loTrack.color || T.accent);

    scene.line(railLeft + 8, mirrorMidY, railLeft + railW - 8, mirrorMidY, { stroke: T.trim, sw: 0.9, layer: "grid" });
    scene.text("BAND III", railCx, band3Y + 17, { size: 8.6, ls: 1.4, fill: T.trim, layer: "titles" });
    const upLines = fitLines(upTrack.label?.toUpperCase(), (railW - 14) / 1.2, 2, 9.8, 7.6);
    upLines.forEach(({ text, size }, idx) => {
      scene.text(text, railCx, band3Y + 33 + idx * 12.5, { size, fill: upCol, layer: "titles" });
    });
    const upSub = wrapText(upTrack.sublabel || "", railW - 14, 8.5, { italic: true, maxLines: 2 });
    upSub.forEach((ln, idx) => {
      scene.text(ln, railCx, band3Y + 33 + upLines.length * 12.5 + 4 + idx * 10.5, { size: 8.5, italic: true, fill: T.muted, layer: "labels" });
    });

    scene.badge("MIRROR", railCx, mirrorMidY, {
      size: 8.4,
      ls: 0.9,
      bg: T.paper,
      border: T.trim,
      color: T.trim,
      h: 16,
      padX: 10,
      layer: "titles",
    });

    const loLines = fitLines(loTrack.label?.toUpperCase(), (railW - 14) / 1.2, 2, 9.6, 7.6);
    loLines.forEach(({ text, size }, idx) => {
      scene.text(text, railCx, mirrorMidY + 24 + idx * 12.5, { size, fill: loCol, layer: "titles" });
    });
    const loSub = wrapText(loTrack.sublabel || "", railW - 14, 8.5, { italic: true, maxLines: 3 });
    loSub.forEach((ln, idx) => {
      scene.text(ln, railCx, mirrorMidY + 24 + loLines.length * 12.5 + 4 + idx * 10.5, { size: 8.5, italic: true, fill: T.muted, layer: "labels" });
    });

    // =========================================================================
    // 4. BAND BACKDROPS & SYNCHRONIZED VERTICAL SPINE GUIDES
    // =========================================================================
    // Band I container
    scene.rect(spineLeft, band1Y, spineW, band1H, {
      fill: T.panel,
      fillOp: T.dark ? 0.52 : T.ink ? 0.0 : 0.42,
      stroke: T.border,
      sw: 0.75,
      layer: "bands",
    });
    scene.line(spineLeft, ribbonMidY, spineRight, ribbonMidY, {
      stroke: T.grid,
      sw: 0.65,
      dash: [3, 4],
      opacity: 0.42,
      layer: "grid",
    });

    // Band II container border
    scene.rect(spineLeft, band2Y, spineW, band2H, {
      fill: T.panel,
      fillOp: T.dark ? 0.36 : T.ink ? 0.0 : 0.28,
      stroke: T.border,
      sw: 0.75,
      layer: "bands",
    });

    // Band III dual-track backdrop
    scene.rect(spineLeft, band3Y, spineW, mirrorMidY - band3Y, {
      fill: T.fill(upTrack.color || T.accent2),
      fillOp: T.ink ? 0.35 : 0.55,
      stroke: T.border,
      sw: 0.7,
      layer: "bands",
    });
    scene.rect(spineLeft, mirrorMidY, spineW, band3Y + band3H - mirrorMidY, {
      fill: T.fill(loTrack.color || T.accent),
      fillOp: T.ink ? 0.55 : 0.55,
      stroke: T.border,
      sw: 0.7,
      layer: "bands",
    });
    scene.line(spineLeft, mirrorMidY - 1.1, spineRight, mirrorMidY - 1.1, { stroke: T.trim, sw: 0.95, layer: "grid" });
    scene.line(spineLeft, mirrorMidY + 1.1, spineRight, mirrorMidY + 1.1, { stroke: T.trim, sw: 0.5, opacity: 0.6, layer: "grid" });

    // Vertical synchronized stage guide hairlines (Band I + Band II)
    for (const st of stages) {
      const sx = stageX.get(st.id);
      scene.line(sx, band1Y, sx, axisY, {
        stroke: T.trim,
        sw: st.major ? 0.8 : 0.65,
        dash: st.major ? [2, 3] : [1.5, 4],
        opacity: st.major ? 0.24 : 0.13,
        layer: "grid",
      });
    }

    // Temporal / Narrative Rift Vertical Bands drawn BEHIND Band I/II text labels (zero occlusion!)
    for (const br of breaks) {
      scene.rect(br.x - 9, band1Y, 18, axisY - band1Y + 4, {
        fill: T.paper,
        opacity: 0.88,
        stroke: "none",
        layer: "grid",
      });
      scene.line(br.x - 5, band1Y, br.x - 5, axisY, { stroke: T.accent, sw: 1.0, dash: [4, 3], opacity: 0.58, layer: "grid" });
      scene.line(br.x + 5, band1Y, br.x + 5, axisY, { stroke: T.accent, sw: 1.0, dash: [4, 3], opacity: 0.58, layer: "grid" });
      const rLbl = (br.label || "RIFT").toUpperCase();
      const pillW = Math.max(58, Math.ceil(upperWidth(rLbl, 7.8, 0.5) + 12));
      // Place compact vertical rift tag cleanly in the Band II Metric rift gap (100% collision-free!)
      const ry = r2(metricTop + metricH * 0.5);
      scene.rect(br.x - pillW * 0.5, ry - 7.5, pillW, 15, {
        rx: 3,
        fill: T.panel,
        stroke: T.accent,
        sw: 0.85,
        rotate: { deg: -90, cx: br.x, cy: ry },
        layer: "annotations",
      });
      scene.text(rLbl, br.x, ry + 2.8, {
        size: 7.8,
        ls: 0.5,
        fill: T.accent,
        anchor: "middle",
        rotate: { deg: -90, cx: br.x, cy: ry },
        layer: "annotations",
      });
    }

    // =========================================================================
    // 5. BAND I: ARTIFACT / CUSTODY RAILS, RIBBONS, STRANDS, THREADS, LOSSES
    // =========================================================================
    const activeStageObj = stageIdx !== null && stages[stageIdx] ? stages[stageIdx] : null;
    const stageXVal = activeStageObj ? stageX.get(activeStageObj.id) : null;

    function drawWithProgressClip(y0, h, drawFn) {
      if (stageXVal === null) {
        drawFn(false);
        return;
      }
      if (showFutureGhost && stageXVal < spineRight) {
        scene.withClip(
          { kind: "rect", x: r2(stageXVal + 0.5), y: y0, w: r2(Math.max(1, spineRight - stageXVal + 10)), h },
          () => scene.withAlpha(0.16, () => drawFn(true)),
        );
      }
      scene.withClip(
        { kind: "rect", x: r2(spineLeft - 8), y: y0, w: r2(Math.max(1, stageXVal - spineLeft + 8.5)), h },
        () => drawFn(false),
      );
    }

    // 5A. Artifact / Trophy Custody Rails (upper Band I gallery)
    const badges = [];
    artifacts.forEach((art, aIdx) => {
      const artA = streamAlpha("artifact", art.id);
      const artBoost = isStreamBoosted("artifact", art.id);
      const ay = num(art.y, band1Y + 18 + aIdx * 25);
      const artCol = T.stroke(art.color || T.accent2);
      const artTextCol = T.text(art.color || T.accent2);
      const stops = (art.stops || []).map(st => {
        const x = st.stage ? xOf(st.stage, st.dx || 0) : r2(num(st.x, spineLeft + 40));
        const align = st.align || (x > spineRight - 140 ? "end" : "start");
        const tx = r2(x + (st.labelDx ?? (align === "end" ? -9 : align === "middle" ? 0 : 9)));
        const width = estWidth(st.text, 8.6, { italic: true }) * 1.12;
        const left = tx - (align === "end" ? width : align === "middle" ? width / 2 : 0);
        return { ...st, x, align, tx, left };
      });
      if (!stops.length) return;
      const firstStopX = Math.min(...stops.map(st => Math.min(st.x, st.left)));
      const lastStopX = Math.max(...stops.map((st) => st.x));

      const lbl = (art.label || "CUSTODY ARC").toUpperCase();
      // Tracked capitals need more space than mixed-case body type. A second
      // line keeps the full title clear of the first stop on short rails.
      const badgeW = Math.max(128, Math.ceil(estWidth(lbl, 8.2, { ls: 0.35 }) * 1.24 + 24));
      let badgeX = art.badgeStage ? xOf(art.badgeStage, art.badgeDx || 0) : spineLeft + 10 + aIdx * 12;
      // Invariant: pill badge NEVER collides with first stop diamond!
      if (badgeX + badgeW + 12 > firstStopX) {
        badgeX = Math.max(spineLeft + 6, firstStopX - badgeW - 14);
      }
      const finalW = Math.min(badgeW, Math.max(92, firstStopX - spineLeft - 18));
      const labelW = (finalW - 24) / 1.24;
      const badgeLines = fitLines(lbl, labelW, 2, 8.2, 7.0, { ls: 0.35 });
      const badgeH = badgeLines.length > 1 ? 22 : 18;
      badges.push({ left: badgeX, right: badgeX + finalW, top: ay - badgeH / 2, bottom: ay + badgeH / 2 });

      const firstStageIdx = stops.reduce((m, st) => {
        const si = st.stage && stageIdxById.has(st.stage) ? stageIdxById.get(st.stage) : 0;
        return Math.min(m, si);
      }, Infinity);
      const railVisibleA = stageIdx !== null && firstStageIdx > stageIdx ? (showFutureGhost ? 0.16 : 0) : 1;
      if (railVisibleA <= 0) return;

      scene.withAlpha(artA * railVisibleA, () => {
        scene.line(badgeX + finalW, ay, stageXVal !== null && !showFutureGhost ? Math.min(lastStopX, stageXVal) : lastStopX, ay, {
          stroke: artCol,
          sw: artBoost ? 2.0 : 1.2,
          dash: [4, 2.5],
          layer: "links",
        });
        scene.rect(badgeX, ay - badgeH / 2, finalW, badgeH, {
          rx: 2.5,
          fill: T.panel,
          stroke: artCol,
          sw: artBoost ? 1.5 : 0.9,
          layer: "nodes",
        });
        drawIcon(scene, "diamond", badgeX + 10, ay, 3.8, artCol, T.panel, "nodes");
        badgeLines.forEach((fit, i) => {
          scene.text(fit.text, badgeX + 18, ay + 3 + (i - (badgeLines.length - 1) / 2) * 9.6, {
            size: fit.size,
            ls: 0.35,
            fill: artTextCol,
            anchor: "start",
            layer: "labels",
          });
        });
      });

      stops.forEach((st, sIdx) => {
        const stTimeA = stageTimeAlpha(st.stage);
        if (stTimeA <= 0) return;
        scene.withAlpha(artA * stTimeA, () => {
          const dropEnd = Math.min(secTopAtX(st.x) - 8, ay + 36);
          if (dropEnd > ay + 8) {
            scene.line(st.x, ay + 5, st.x, dropEnd, {
              stroke: artCol,
              sw: 0.7,
              dash: [2, 2],
              opacity: 0.5,
              layer: "links",
            });
          }
          drawIcon(scene, "diamond", st.x, ay, 4.4, artCol, T.panel, "nodes");
          const { align, tx } = st;
          const ty = r2(ay + (st.labelDy !== undefined ? st.labelDy : -6.5));
          const txt = st.text || "";
          if (txt) {
            const maxTw = align === "start" ? Math.max(60, spineRight - tx - 6) : align === "end" ? Math.max(60, tx - spineLeft - 6) : 180;
            const fitted = fitText(txt, maxTw, 8.6, 7.6, { italic: true });
            scene.text(fitted.text, tx, ty, {
              size: fitted.size,
              italic: true,
              fill: T.pen,
              anchor: align,
              halo: T.paper,
              haloW: 3.0,
              layer: "annotations",
            });
          }
        });
        scene.hit({
          id: `${art.id || "art_" + aIdx}_s${sIdx}`,
          shape: "circle",
          cx: st.x,
          cy: ay,
          r: 10,
          title: art.label || "Custody Artifact",
          subtitle: st.stage ? stageById.get(st.stage)?.place || st.stage : "",
          badges: ["Provenance"],
          note: st.note || st.text || "",
          color: artCol,
          relatedIds: st.stage ? [`stage_${st.stage}`] : [],
          meta: { kind: "artifact", action: "isolate", entityId: String(art.id || "art_" + aIdx) },
        });
      });
    });

    // Pre-create Band I gradients/patterns ONCE so two-pass active-vs-ghost clipping never duplicates SVG <defs> IDs!
    let sFill = null;
    let sStroke = null;
    let sGrad = null;
    let secHatch = null;
    if (hasSecRibbon) {
      const sRawCol = secRibbonSpec.color || "#c8964b";
      sFill = resolveRibbonFill(sRawCol, T);
      sStroke = T.ink ? "#121212" : T.stroke(sRawCol);
      sGrad = T.ink
        ? sFill
        : scene.grad("flow_sec_grad", {
            kind: "linear",
            x1: 0,
            y1: ribbonMidY - maxRibbonHalf - secMaxH,
            x2: 0,
            y2: ribbonMidY,
            stops: [
              { off: 0, color: colorMix(sFill, T.dark ? "#fff5dd" : "#ffffff", 0.22), op: 0.84 },
              { off: 0.55, color: sFill, op: 0.78 },
              { off: 1, color: colorMix(sFill, "#1b1006", 0.14), op: 0.84 },
            ],
          });
      secHatch = T.ink
        ? scene.pattern("flow_sec_ink_hatch", { kind: "dots", spacing: 5, r: 0.85, color: "#141414", op: 0.34 })
        : null;
    }

    const segFills = [];
    for (let i = 0; i < profilePts.length - 1; i++) {
      const a = profilePts[i];
      const b = profilePts[i + 1];
      if (!Number.isFinite(a.value) || !Number.isFinite(b.value) || breaks.some((br) => a.x < br.x && b.x > br.x)) {
        segFills.push(null);
        continue;
      }
      const ha = halfHeight(a.value);
      const hb = halfHeight(b.value);
      const dx = b.x - a.x;
      if (dx <= 0.1) {
        segFills.push(null);
        continue;
      }
      const yATop = r2(ribbonMidY - ha);
      const yBTop = r2(ribbonMidY - hb);
      const yABot = r2(ribbonMidY + ha);
      const yBBot = r2(ribbonMidY + hb);
      const phA = getPhase(a.phase);
      const phB = getPhase(b.phase);
      const segFill = T.ink
        ? phA.fill
        : scene.grad(`flow_seg_${i}`, {
            kind: "linear",
            x1: a.x,
            y1: Math.min(yATop, yBTop),
            x2: b.x,
            y2: Math.max(yABot, yBBot),
            stops: [
              { off: 0, color: colorMix(phA.fill, T.dark ? "#fff3d6" : "#ffffff", 0.12), op: 0.96 },
              { off: 0.5, color: colorMix(phA.fill, phB.fill, 0.5), op: 0.98 },
              { off: 1, color: colorMix(phB.fill, "#160c05", T.dark ? 0.12 : 0.2), op: 0.96 },
            ],
          });
      segFills.push(segFill);
    }

    // 5B..5F rendered cleanly inside synchronized active-vs-ghost progress clip!
    const strandGeom = new Map();
    // Keep labels tied to their x (stage) when another stream occupies the
    // same space. Move all lines of a callout together, including its hit box.
    const occupied = [...badges];
    function placeLabel(x, y, width, align = "middle", lastOffset = 0, maxY = band1Y + band1H - 6) {
      const left = x - (align === "end" ? width : align === "start" ? 0 : width / 2);
      const right = left + width;
      const blocked = occupied.filter(b => b.right + 4 > left && b.left - 4 < right)
        .map(b => [b.top - lastOffset - 3, b.bottom + 9]);
      const baseline = r2(nearestGap(y, band1Y + 9, maxY - lastOffset, blocked));
      occupied.push({ left, right, top: baseline - 8, bottom: baseline + lastOffset + 2 });
      return baseline;
    }
    drawWithProgressClip(band1Y, band1H, (isGhostPass) => {
      // Recreate the same layout on both sides of the moving progress clip.
      occupied.length = badges.length;
      // 5B. Optional Secondary Companion Ribbon (e.g., Malazan Refugee Column)
      if (hasSecRibbon) {
        scene.withAlpha(streamAlpha("secondary"), () => {
          // Precompute top/bottom coordinates and Fritsch-Carlson monotone-preserving Hermite slopes
          // so non-monotonic surges rise smoothly without staircase flattening and cliff drops stay crisp with zero overshoot.
          const geomPts = secPts.map((pt) => {
            const bot = r2(ribbonMidY - ribbonHalfAtX(pt.x) - secGap);
            const h = Number.isFinite(pt.value) ? secHeight(pt.value) : 0;
            return { pt, x: pt.x, bot, top: r2(bot - h), h };
          });
          const secSlopes = new Array(geomPts.length).fill(0);
          const isStepSeg = (i) => {
            const a = geomPts[i], b = geomPts[i + 1];
            return b.x - a.x <= 1 || Boolean(b.pt.cliff || b.pt.step || b.pt.transition === "cliff" || b.pt.transition === "step") ||
              breaks.some((br) => a.x < br.x && b.x > br.x);
          };
          for (let i = 1; i < geomPts.length - 1; i++) {
            const prev = geomPts[i - 1], cur = geomPts[i], next = geomPts[i + 1];
            if (!Number.isFinite(prev.pt.value) || !Number.isFinite(cur.pt.value) || !Number.isFinite(next.pt.value)) continue;
            if (isStepSeg(i - 1) || isStepSeg(i)) continue;
            const dx0 = cur.x - prev.x, dx1 = next.x - cur.x;
            if (dx0 <= 1 || dx1 <= 1) continue;
            const s0 = (cur.top - prev.top) / dx0;
            const s1 = (next.top - cur.top) / dx1;
            if (s0 * s1 > 0) {
              // Weighted harmonic mean preserves monotonicity at surges/drops without flat shelves or overshoot
              const w0 = 2 * dx1 + dx0, w1 = dx1 + 2 * dx0;
              secSlopes[i] = (w0 + w1) / (w0 / s0 + w1 / s1);
            }
          }

          for (let i = 0; i < geomPts.length - 1; i++) {
            const gA = geomPts[i], gB = geomPts[i + 1];
            const a = gA.pt, b = gB.pt;
            if (!Number.isFinite(a.value) || !Number.isFinite(b.value) || breaks.some((br) => a.x < br.x && b.x > br.x)) continue;
            if (a.value <= 0 && b.value <= 0) continue;
            const dx = gB.x - gA.x;
            const aBot = gA.bot, bBot = gB.bot, aTop = gA.top, bTop = gB.top;

            // Instantaneous vertical cliff or surge at the same stage (dx <= 1)
            if (dx <= 1) {
              if (Math.abs(bTop - aTop) >= 0.5) {
                scene.path(`M${gA.x} ${aTop}L${gB.x} ${bTop}`, {
                  fill: "none",
                  stroke: sStroke,
                  sw: 1.35,
                  cap: "round",
                  layer: "bands",
                });
              }
              continue;
            }

            const isCliff = Boolean(b.cliff || b.step || b.transition === "cliff" || b.transition === "step");
            // Bottom seam tracks any intermediate primary-ribbon profile bends so the seam stays flush
            const midPrims = profilePts.filter((p) => p.x > gA.x + 2 && p.x < gB.x - 2);
            let botRevD;
            let botFwdD;
            if (midPrims.length) {
              const seam = [
                [gA.x, aBot],
                ...midPrims.map((p) => [p.x, r2(ribbonMidY - halfHeight(p.value) - secGap)]),
                [gB.x, bBot],
              ];
              botFwdD = `M${seam[0][0]} ${seam[0][1]}` + seam.slice(1).map(([x, y]) => `L${x} ${y}`).join("");
              botRevD = [...seam].reverse().slice(1).map(([x, y]) => `L${x} ${y}`).join("");
            } else {
              const bc1x = r2(gA.x + dx * 0.42);
              const bc2x = r2(gB.x - dx * 0.42);
              botFwdD = `M${gA.x} ${aBot}C${bc1x} ${aBot} ${bc2x} ${bBot} ${gB.x} ${bBot}`;
              botRevD = `C${bc2x} ${bBot} ${bc1x} ${aBot} ${gA.x} ${aBot}`;
            }

            let topSegD;
            if (isCliff) {
              // Hold pre-cliff height across the reach, then execute a sharp cliff drop right at stage b
              const dropW = Math.min(8, dx * 0.14);
              const preX = r2(gB.x - dropW);
              const preBot = r2(ribbonMidY - ribbonHalfAtX(preX) - secGap);
              const preTop = r2(preBot - secHeight(a.value));
              const m1x = r2(gA.x + (preX - gA.x) * 0.45);
              const m2x = r2(preX - (preX - gA.x) * 0.45);
              topSegD = `M${gA.x} ${aTop}C${m1x} ${aTop} ${m2x} ${preTop} ${preX} ${preTop}L${gB.x} ${bTop}`;
            } else {
              const c1x = r2(gA.x + dx / 3);
              const c2x = r2(gB.x - dx / 3);
              const c1y = r2(aTop + (secSlopes[i] * dx) / 3);
              const c2y = r2(bTop - (secSlopes[i + 1] * dx) / 3);
              topSegD = `M${gA.x} ${aTop}C${c1x} ${c1y} ${c2x} ${c2y} ${gB.x} ${bTop}`;
            }

            const polyD = `${topSegD}L${gB.x} ${bBot}${botRevD}Z`;
            scene.path(polyD, { fill: sGrad, fillOp: T.ink ? 0.32 : 1, stroke: "none", layer: "bands" });
            if (T.ink && secHatch) {
              scene.path(polyD, { fill: secHatch, stroke: "none", layer: "bands" });
            }
            scene.path(topSegD, {
              fill: "none",
              stroke: sStroke,
              sw: 1.15,
              join: "round",
              layer: "bands",
            });
            scene.path(botFwdD, {
              fill: "none",
              stroke: sStroke,
              sw: 0.8,
              opacity: 0.72,
              layer: "bands",
            });
          }

          // Secondary ribbon count labels & optional cliff/surge delta annotations
          const secContrast = contrastOnFill(sFill, T);
          const countSpans = [];
          for (const sp of secPts) {
            if (!Number.isFinite(sp.value)) continue;
            if (sp.label) {
              const lx = sp.labelStage ? xOf(sp.labelStage, sp.labelDx || 0) : r2(sp.x + num(sp.labelDx, 0));
              const h = secHeight(sp.value);
              const bot = ribbonMidY - ribbonHalfAtX(lx) - secGap;
              const outside = h < 14;
              const ly = outside ? r2(bot - h - 4.5) : r2(bot - h * 0.5 + 3.2);
              const size = h >= 24 ? 10.2 : 9.0;
              const radius = estWidth(sp.label, size) * 0.55 + 6;
              countSpans.push([lx - radius, lx + radius]);
              scene.text(sp.label, lx, ly, {
                size,
                fill: outside ? (T.ink ? "#121212" : T.text(secRibbonSpec.color || T.trim)) : (T.ink ? "#121212" : secContrast.fg),
                halo: outside ? T.paper : (T.ink ? "#ffffff" : secContrast.halo),
                haloW: T.ink ? 3.2 : 2.4,
                layer: "labels",
              });
            }
            const deltaText = sp.dropLabel || sp.deltaLabel;
            if (deltaText && sp._cliffEdge !== "after") {
              const lx = r2(sp.x + num(sp.dropDx, 4));
              const topY = secTopAtX(sp.x);
              scene.text(deltaText, lx, r2(topY - 6 + num(sp.dropDy, 0)), {
                size: 8.6,
                italic: true,
                anchor: "start",
                fill: T.ink ? "#121212" : T.accent,
                halo: T.paper,
                haloW: 2.6,
                layer: "labels",
              });
            }
          }
          if (secRibbonSpec.banner) {
            const bn = secRibbonSpec.banner;
            const first = secPts[0].x, last = secPts[secPts.length - 1].x;
            const desired = bn.stage ? xOf(bn.stage, bn.dx || 0) : (first + last) / 2;
            const radius = estWidth(bn.text, 9.2, { italic: true }) * 0.56;
            const bx = nearestGap(desired, first + radius, last - radius,
              countSpans.map(([left, right]) => [left - radius, right + radius]));
            const bot = ribbonMidY - ribbonHalfAtX(bx) - secGap;
            const actualVal = secValAtX(bx).val;
            const h = secHeight(Number.isFinite(bn.value) ? Math.min(bn.value, actualVal || bn.value) : (actualVal || secMaxVal * 0.85));
            scene.text(bn.text, bx, r2(bot - h * 0.5 + num(bn.dy, 3.2)), {
              size: 9.2,
              italic: true,
              fill: T.ink ? "#121212" : secContrast.fg,
              halo: T.ink ? "#ffffff" : secContrast.halo,
              haloW: T.ink ? 3.2 : 2.0,
              layer: "labels",
            });
          }
        });
      }

      // 5C. Event paths have a constant stroke and stop at each narrative break.
      if (!measured) {
        scene.withAlpha(streamAlpha("primary"), () => {
          stages.forEach((st, idx) => {
            const sx = xOf(st.id);
            const color = getPhase(st.phase).fill;
            if (idx && !st.breakBefore) {
              scene.line(xOf(stages[idx - 1].id), ribbonMidY, sx, ribbonMidY, {
                stroke: color, sw: 4, layer: "bands",
              });
            }
            scene.circle(sx, ribbonMidY, 5, { fill: T.paper, stroke: color, sw: 2, layer: "nodes" });
          });
        });
      }

      // Tapered Minard ribbon for quantities
      scene.withAlpha(streamAlpha("primary"), () => {
        for (let i = 0; i < profilePts.length - 1; i++) {
          const a = profilePts[i];
          const b = profilePts[i + 1];
          const segFill = segFills[i];
          if (!segFill) continue;
          const ha = halfHeight(a.value);
          const hb = halfHeight(b.value);
          const dx = b.x - a.x;
          const sharp = Math.abs(b.value - a.value) >= maxVal * 0.24 || dx <= 16;
          const f = sharp ? 0.25 : 0.44;
          const c1x = r2(a.x + dx * f);
          const c2x = r2(b.x - dx * f);

          const yATop = r2(ribbonMidY - ha);
          const yBTop = r2(ribbonMidY - hb);
          const yABot = r2(ribbonMidY + ha);
          const yBBot = r2(ribbonMidY + hb);
          const phA = getPhase(a.phase);
          const phaseMul = Object.hasOwn(phasesSpec, isolateId || "") ? streamAlpha("phase", a.phase) : 1;

          scene.withAlpha(phaseMul, () => {
            const d = `M${a.x} ${yATop}C${c1x} ${yATop} ${c2x} ${yBTop} ${b.x} ${yBTop}L${b.x} ${yBBot}C${c2x} ${yBBot} ${c1x} ${yABot} ${a.x} ${yABot}Z`;
            scene.path(d, { fill: segFill, stroke: "none", layer: "bands" });
            if (T.ink && phA.inkPat) {
              scene.path(d, { fill: phA.inkPat, stroke: "none", layer: "bands" });
            }
            scene.path(`M${a.x} ${yATop}C${c1x} ${yATop} ${c2x} ${yBTop} ${b.x} ${yBTop}`, {
              fill: "none",
              stroke: T.pen,
              sw: 1.35,
              layer: "bands",
            });
            scene.path(`M${a.x} ${yABot}C${c1x} ${yABot} ${c2x} ${yBBot} ${b.x} ${yBBot}`, {
              fill: "none",
              stroke: T.pen,
              sw: 1.35,
              layer: "bands",
            });
            if (!T.ink && Math.min(ha, hb) > 8) {
              scene.path(`M${a.x} ${r2(yATop + 2.4)}C${c1x} ${r2(yATop + 2.4)} ${c2x} ${r2(yBTop + 2.4)} ${b.x} ${r2(yBTop + 2.4)}`, {
                fill: "none",
                stroke: T.dark ? "#fff6de" : "#fbf6ea",
                sw: 1.15,
                opacity: 0.28,
                layer: "bands",
              });
            }

            // Optional catastrophic fracture line
            if (a.fracture) {
              const fh = Math.max(ha, hb) + 5;
              scene.line(a.x, ribbonMidY - fh, a.x, ribbonMidY + fh, {
                stroke: T.accent,
                sw: 2.0,
                dash: a.fractureStyle === "solid" ? undefined : [3, 2],
                layer: "nodes",
              });
            }
          });
        }
        // Check terminal fracture on last profile point
        const lastProf = profilePts[profilePts.length - 1];
        if (lastProf?.fracture) {
          const fh = halfHeight(lastProf.value) + 6;
          scene.line(lastProf.x, ribbonMidY - fh, lastProf.x, ribbonMidY + fh, {
            stroke: T.accent,
            sw: 2.1,
            layer: "nodes",
          });
        }
      });

      // 5D. Split / Detached / Sanctuary / Aftermath Strands
      for (const st of strandsSpec) {
        const wps = (st.waypoints || []).map((wp) => ({
          x: wp.stage ? xOf(wp.stage, wp.dx || 0) : r2(num(wp.x, spineLeft + 40)),
          y: r2(ribbonMidY + num(wp.yOffset, 0)),
          value: wp.value,
          scaleMax: st.scaleMode === "secondary" && hasSecRibbon ? secMaxVal : maxVal,
          scaleHalf: st.scaleMode === "secondary" && hasSecRibbon ? secMaxH * 0.5 : maxRibbonHalf,
        }));
        if (wps.length < 2) continue;
        if (!isGhostPass) strandGeom.set(st.id, wps);

        const scaled = (st.scaleMode === "secondary" ? hasSecRibbon : measured) &&
          !st.projected && wps.every((wp) => Number.isFinite(wp.value));
        const sHalf = (wp) => {
          if (!scaled || wp.value <= 0) return 0;
          const hh = (wp.value / Math.max(1, wp.scaleMax)) * wp.scaleHalf;
          return Math.max(st.minHalf || 2.1, Math.min(st.maxHalf || 24, hh));
        };

        const stCol = resolveRibbonFill(st.color || T.accent, T);
        const stA = streamAlpha("strand", st.id);
        const stBoost = isStreamBoosted("strand", st.id);

        scene.withAlpha(stA, () => {
          const topPts = wps.map((wp) => [wp.x, r2(wp.y - sHalf(wp))]);
          let dTop = `M${topPts[0][0]} ${topPts[0][1]}`;
          for (let i = 1; i < topPts.length; i++) {
            const mx = r2((topPts[i - 1][0] + topPts[i][0]) * 0.5);
            dTop += `C${mx} ${topPts[i - 1][1]} ${mx} ${topPts[i][1]} ${topPts[i][0]} ${topPts[i][1]}`;
          }
          if (!scaled) {
            scene.path(dTop, {
              fill: "none", stroke: stCol, sw: stBoost ? 4 : 3,
              dash: st.projected ? [6, 4] : undefined, layer: "bands",
            });
          } else {
            const botPts = wps.map((wp) => [wp.x, r2(wp.y + sHalf(wp))]);
            let dBot = `L${botPts[botPts.length - 1][0]} ${botPts[botPts.length - 1][1]}`;
            for (let i = botPts.length - 2; i >= 0; i--) {
              const mx = r2((botPts[i + 1][0] + botPts[i][0]) * 0.5);
              dBot += `C${mx} ${botPts[i + 1][1]} ${mx} ${botPts[i][1]} ${botPts[i][0]} ${botPts[i][1]}`;
            }
            scene.path(`${dTop}${dBot}Z`, {
              fill: stCol,
              fillOp: st.opacity ?? (T.ink ? 0.55 : 0.92),
              stroke: T.pen,
              sw: stBoost ? 1.85 : 1.0,
              layer: "bands",
            });
            if (T.ink && st.hatched) {
              scene.path(`${dTop}${dBot}Z`, { fill: ledgerHatch, stroke: "none", layer: "bands" });
            }
          }

          // Strand inline labels
          for (const lbl of st.labels || []) {
            const lx = lbl.stage ? xOf(lbl.stage, lbl.dx || 0) : r2(num(lbl.x, wps[0].x));
            const width = estWidth(lbl.text, num(lbl.size, 8.8), lbl) * 1.12;
            const ly = placeLabel(lx, ribbonMidY + num(lbl.yOffset, 0), width, lbl.align);
            const col = scaled && lbl.onRibbon ? contrastOnFill(stCol, T).fg : T.text(st.color || T.pen);
            const halo = scaled && lbl.onRibbon ? contrastOnFill(stCol, T).halo : T.paper;
            scene.text(lbl.text, lx, ly, {
              size: num(lbl.size, 8.8),
              italic: !!lbl.italic,
              fill: col,
              anchor: lbl.align || "middle",
              halo,
              haloW: 2.8,
              layer: "labels",
            });
          }

          // Terminal medallion (slain cross, sanctuary shield, or 0 counter)
          if (st.terminal) {
            const lastWp = wps[wps.length - 1];
            const termCol = st.terminal.kind === "saved" || st.terminal.kind === "sanctuary" ? T.accent3 : T.accent;
            const termFg = T.ink ? "#ffffff" : "#fbf6ea";
            scene.circle(lastWp.x, lastWp.y, 6.0, {
              fill: termCol,
              stroke: T.panel,
              sw: 1.25,
              layer: "nodes",
            });
            if (st.terminal.text) {
              scene.text(st.terminal.text, lastWp.x, lastWp.y + 3.1, {
                size: 8.8,
                fill: termFg,
                anchor: "middle",
                layer: "labels",
              });
            } else {
              drawIcon(scene, st.terminal.kind || "cross", lastWp.x, lastWp.y, 3.6, termFg, termCol, "nodes");
            }
          }
        });

        // Interactive hit on strand midpoint (emit once!)
        if (!isGhostPass && st.title) {
          const midWp = wps[Math.floor(wps.length / 2)];
          scene.hit({
            id: `strand_${st.id}`,
            shape: "rect",
            x: Math.min(wps[0].x, wps[wps.length - 1].x),
            y: midWp.y - Math.max(10, sHalf(midWp)),
            w: Math.max(24, Math.abs(wps[wps.length - 1].x - wps[0].x)),
            h: Math.max(20, sHalf(midWp) * 2),
            title: st.title,
            subtitle: st.subtitle || "",
            badges: st.badges || [],
            note: st.note || "",
            color: stCol,
            meta: { kind: "strand", action: "isolate", entityId: String(st.id) },
          });
        }
      }

      // Optional crossovers between strands
      for (const cx of s.crossovers || []) {
        const ax = xOf(cx.fromStage, cx.fromDx || 0);
        const ay = r2(ribbonMidY + num(cx.fromYOffset, 0));
        const bx = xOf(cx.toStage, cx.toDx || 0);
        const by = r2(ribbonMidY + num(cx.toYOffset, 0));
        const mx = r2((ax + bx) * 0.5);
        scene.path(`M${ax} ${ay}C${mx} ${ay} ${mx} ${by} ${bx} ${by}`, {
          fill: "none",
          stroke: T.stroke(cx.color || T.trim),
          sw: 1.85,
          dash: [3, 2],
          layer: "links",
        });
      }

      // 5E. Direct Minard Headcount Numerals & Inner Phase Banners
      scene.withAlpha(streamAlpha("primary"), () => {
        for (const p of profilePts) {
          if (!Number.isFinite(p.value) || !p.label) continue;
          const lx = p.labelStage ? xOf(p.labelStage, p.labelDx || 0) : r2(p.x + num(p.labelDx, 0));
          const hh = halfHeight(p.value);
          const isNarrow = hh < 13;
          const ph = getPhase(p.phase);
          const ly = isNarrow ? r2(ribbonMidY - hh - 6.5) : r2(ribbonMidY + 4.2);
          const ct = contrastOnFill(ph.fill, T);
          const fg = isNarrow ? T.pen : T.ink ? "#121212" : ct.fg;
          const halo = isNarrow ? T.paper : T.ink ? "#ffffff" : ct.halo;
          const fs = hh >= 42 ? 16.5 : hh >= 22 ? 12.2 : 9.6;
          scene.text(p.label, lx, ly, {
            size: fs,
            fill: fg,
            halo,
            haloW: isNarrow ? 3.0 : T.ink ? 3.5 : 2.4,
            layer: "labels",
          });
        }

        for (const bn of measured ? ribbonSpec.banners || [] : []) {
          const bx = bn.stage ? xOf(bn.stage, bn.dx || 0) : r2(num(bn.x, spineLeft + spineW * 0.5));
          const ph = getPhase(bn.phase);
          const ct = contrastOnFill(ph.fill, T);
          const lines = Array.isArray(bn.lines) ? bn.lines : [bn.text || ""];
          lines.forEach((ln, idx) => {
            scene.text(ln, bx, r2(ribbonMidY + num(bn.yOffset, 18) + idx * 10.5), {
              size: num(bn.size, 9.0),
              italic: true,
              fill: T.ink ? "#121212" : ct.fg,
              halo: T.ink ? "#ffffff" : ct.halo,
              haloW: T.ink ? 3.2 : 1.9,
              opacity: 0.94,
              layer: "labels",
            });
          });
        }
      });

      // 5F. Persistent Counter-Threads (e.g., Judge Holden, Coltaine's Soul-Crows)
      for (const ct of counterThreads) {
        const nodes = (ct.nodes || []).map((nd) => ({
          ...nd,
          x: nd.stage ? xOf(nd.stage, nd.dx || 0) : r2(num(nd.x, spineLeft + 24)),
          y: r2(ribbonMidY + num(nd.yOffset, -40)),
        }));
        if (nodes.length < 2) continue;
        const outerCol = T.ink ? "#121212" : T.dark ? "#091018" : ct.outerColor || "#342a21";
        const innerCol = T.ink ? "#ffffff" : ct.color || T.highlight;
        const ctA = streamAlpha("counter", ct.id);
        const ctBoost = isStreamBoosted("counter", ct.id) ? 0.9 : 0;

        scene.withAlpha(ctA, () => {
          for (let i = 0; i < nodes.length - 1; i++) {
            const a = nodes[i];
            const b = nodes[i + 1];
            const spansBreak = breaks.some((br) => a.x < br.x && b.x > br.x);
            if (spansBreak) {
              scene.line(a.x, a.y, b.x, b.y, {
                stroke: T.ink ? "#121212" : innerCol,
                sw: 1.6 + ctBoost,
                dash: [2.5, 3],
                layer: "links",
              });
              continue;
            }
            const mx = r2((a.x + b.x) * 0.5);
            const segD = `M${a.x} ${a.y}C${mx} ${a.y} ${mx} ${b.y} ${b.x} ${b.y}`;
            if (b.style === "dashed") {
              scene.path(segD, { fill: "none", stroke: outerCol, sw: 2.3 + ctBoost, dash: [5, 3.5], opacity: 0.78, layer: "links" });
              scene.path(segD, { fill: "none", stroke: innerCol, sw: 1.0 + ctBoost * 0.5, dash: [5, 3.5], layer: "links" });
            } else {
              scene.path(segD, { fill: "none", stroke: outerCol, sw: 3.2 + ctBoost, layer: "links" });
              scene.path(segD, { fill: "none", stroke: innerCol, sw: 1.35 + ctBoost * 0.5, layer: "links" });
            }
          }

          // Origin medallion
          scene.circle(nodes[0].x, nodes[0].y, 3.8, { fill: innerCol, stroke: outerCol, sw: 1.3, layer: "nodes" });

          // Mid-thread annotations
          for (const note of ct.notes || []) {
            const nx = note.stage ? xOf(note.stage, note.dx || 0) : r2(num(note.x, spineLeft + 200));
            const width = estWidth(note.text, 8.6, { italic: true }) * 1.12;
            const ny = placeLabel(nx, ribbonMidY + num(note.yOffset, -54), width, note.align);
            scene.text(note.text, nx, ny, {
              size: 8.6,
              italic: true,
              fill: T.ink ? "#121212" : T.dark ? innerCol : outerCol,
              anchor: note.align || "middle",
              halo: T.paper,
              haloW: 3.0,
              layer: "annotations",
            });
          }

          // Finale emblem (e.g., starburst / crow-star / infinity medallion)
          if (ct.finale) {
            const fn = ct.finale;
            const lastN = nodes[nodes.length - 1];
            const fx = fn.stage ? xOf(fn.stage, fn.dx || 0) : lastN.x;
            const fy = fn.yOffset !== undefined ? r2(ribbonMidY + fn.yOffset) : lastN.y;
            const fCol = T.ink ? "#121212" : innerCol;
            drawIcon(scene, fn.glyph || "starburst", fx, fy, 10.5, fCol, T.panel, "nodes");
            if (fn.innerGlyph) {
              drawIcon(scene, fn.innerGlyph, fx, fy, 3.6, T.ink ? "#121212" : outerCol, T.panel, "nodes");
            }
            const tx = Math.min(spineRight - 6, r2(fx + num(fn.textDx, 18)));
            const tAlign = fn.align || (fx > spineRight - 90 ? "end" : "middle");
            const width = Math.max(upperWidth(fn.title?.toUpperCase(), 8.9), estWidth(fn.quote, 8.5, { italic: true }) * 1.12);
            const ty = placeLabel(tx, fy + num(fn.textDy, -26), width, tAlign, fn.quote ? 11 : 0);
            if (fn.title) {
              scene.text(fn.title.toUpperCase(), tx, ty, {
                size: 8.9,
                fill: T.ink ? "#121212" : T.dark ? innerCol : outerCol,
                anchor: tAlign,
                halo: T.paper,
                haloW: 3.0,
                layer: "labels",
              });
            }
            if (fn.quote) {
              scene.text(fn.quote, tx, ty + 11, {
                size: 8.5,
                italic: true,
                fill: T.trim,
                anchor: tAlign,
                halo: T.paper,
                haloW: 3.0,
                layer: "annotations",
              });
            }
            if (!isGhostPass) {
              scene.hit({
                id: `thread_${ct.id || "ct"}`,
                shape: "circle",
                cx: fx,
                cy: fy,
                r: 14,
                title: ct.label || fn.title || "Persistent Thread",
                subtitle: fn.quote || "",
                badges: ct.badges || ["Counter-Thread"],
                note: ct.note || "",
                color: fCol,
                meta: { kind: "counter", action: "isolate", entityId: String(ct.id || "ct") },
              });
            }
          }
          // Callouts may cross above or below this thread, but stay off its stroke.
          for (let i = 1; i < nodes.length; i++) {
            const a = nodes[i - 1], b = nodes[i];
            occupied.push({ left: a.x, right: b.x, top: Math.min(a.y, b.y) - 1, bottom: Math.max(a.y, b.y) + 1 });
          }
        });
      }
    });

    // Keep the active label whole when the progress clip cuts through a stage.
    if (!measured) {
      stages.forEach((st, idx) => {
        if (!st.eventLabel || !stageTimeAlpha(st.id)) return;
        const anchor = idx === 0 ? "start" : idx === stages.length - 1 ? "end" : "middle";
        scene.text(st.eventLabel, xOf(st.id), ribbonMidY - 12, {
          size: 10.5, anchor, fill: T.pen, halo: T.paper, haloW: 3,
          opacity: stageTimeAlpha(st.id) * streamAlpha("primary"), layer: "labels",
        });
      });
    }

    // 5G. Upper Inflection & Reinforcement Callouts
    for (const uc of upperCallouts) {
      const ucTimeA = stageTimeAlpha(uc.stage);
      if (ucTimeA <= 0) continue;
      const ux = uc.stage ? xOf(uc.stage, uc.dx || 0) : r2(num(uc.x, spineLeft + 60));
      const targetY =
        uc.targetYOffset !== undefined
          ? r2(ribbonMidY + uc.targetYOffset)
          : r2(secTopAtX(ux) - 2);
      const lines = Array.isArray(uc.lines) ? uc.lines : uc.detail ? wrapText(uc.detail, num(uc.maxW, 138), 8.6, { italic: true, maxLines: 2 }) : [];
      const align = uc.align || (ux < spineLeft + 70 ? "start" : ux > spineRight - 70 ? "end" : "middle");
      const uCol = T.stroke(uc.color || T.trim);
      const titleText = uc.title || "";
      const titleW = estWidth(titleText, 9.2) * 1.08;
      let tx = ux;
      if (align === "middle") {
        tx = Math.max(spineLeft + titleW * 0.5 + 14, Math.min(spineRight - titleW * 0.5 - 14, ux));
      }
      const width = Math.max(titleW + 13, ...lines.map(ln => estWidth(ln, 8.5, { italic: true }) * 1.12));
      const uy = placeLabel(tx, ribbonMidY + num(uc.yOffset, -86), width, align, lines.length * 10.5, targetY - 14);
      const stemStartY = r2(uy + 10 + lines.length * 10.5);

      scene.withAlpha(ucTimeA, () => {
        if (targetY > stemStartY + 3) {
          scene.line(ux, stemStartY, ux, targetY, {
            stroke: uCol,
            sw: 0.9,
            dash: [2, 2],
            layer: "links",
          });
          scene.circle(ux, targetY, 2.5, { fill: uCol, stroke: T.panel, sw: 0.8, layer: "nodes" });
        }
        let titleX = tx;
        if (uc.icon) {
          if (align === "start") {
            drawIcon(scene, uc.icon, tx + 4, uy - 3.2, 3.6, uCol, T.panel, "nodes");
            titleX = tx + 13;
          } else if (align === "end") {
            drawIcon(scene, uc.icon, tx - titleW - 9, uy - 3.2, 3.6, uCol, T.panel, "nodes");
          } else {
            // Shift icon+title together so visual center sits at tx with a crisp 5px gap
            const totalW = titleW + 12;
            const startX = tx - totalW * 0.5;
            drawIcon(scene, uc.icon, startX + 3.6, uy - 3.2, 3.5, uCol, T.panel, "nodes");
            titleX = startX + 11.5;
          }
        }
        scene.text(titleText, titleX, uy, {
          size: 9.2,
          fill: T.pen,
          anchor: uc.icon && align === "middle" ? "start" : align,
          halo: T.paper,
          haloW: 3.0,
          layer: "labels",
        });
        lines.forEach((ln, idx) => {
          scene.text(ln, tx, r2(uy + 10.8 + idx * 10.2), {
            size: 8.5,
            italic: true,
            fill: T.muted,
            anchor: align,
            halo: T.paper,
            haloW: 3.0,
            layer: "annotations",
          });
        });
      });

      scene.hit({
        id: uc.id || `uc_${uc.stage || ux}`,
        shape: "rect",
        x: align === "start" ? tx - 4 : align === "end" ? tx - Math.max(80, titleW) - 4 : tx - Math.max(48, titleW * 0.55),
        y: uy - 12,
        w: Math.max(88, titleW + 16),
        h: 18 + lines.length * 11,
        title: titleText,
        subtitle: uc.stage ? stageById.get(uc.stage)?.place || "" : "",
        badges: uc.badges || ["Inflection"],
        note: uc.note || lines.join(" "),
        color: uCol,
        relatedIds: uc.stage ? [`stage_${uc.stage}`] : [],
      });
    }

    // 5H. Two-Tier Interleaved Casualty / Attrition Offshoots (Below Ribbon)
    const tierY = [band1Y + band1H - 80, band1Y + band1H - 32]; // [402, 450]
    casualties.forEach((cas, cIdx) => {
      const casTimeA = stageTimeAlpha(cas.stage);
      if (casTimeA <= 0) return;
      const casA = streamAlpha("casualty") * casTimeA;
      const cx = cas.stage ? xOf(cas.stage, cas.dx || 0) : r2(num(cas.x, spineLeft + 80));
      const tier = cas.tier !== undefined ? Math.max(0, Math.min(1, cas.tier)) : cIdx % 2;
      const endY = tierY[tier];
      const startY =
        cas.anchorYOffset !== undefined
          ? r2(ribbonMidY + cas.anchorYOffset)
          : r2(ribbonMidY + ribbonHalfAtX(cx));
      const kind = cas.kind || "slain";
      const col = kind === "spared" || kind === "vanished" ? T.trim : kind === "saved" ? T.accent3 : T.accent;
      const align = cas.align || (cx > spineRight - 88 ? "end" : cx < spineLeft + 68 ? "start" : "middle");
      const lx = cas.labelDx !== undefined ? r2(cx + cas.labelDx) : cx;
      const tx = align === "end" ? Math.min(spineRight - 8, lx + 14) : align === "start" ? Math.max(spineLeft + 8, lx - 14) : lx;
      const title = cas.title || "";
      const tw = estWidth(title, 9.4) * 1.08;
      const lines = Array.isArray(cas.lines)
        ? cas.lines
        : cas.detail
          ? wrapText(cas.detail, num(cas.maxW, 152), 8.7, { italic: true, maxLines: 2 })
          : [];

      scene.withAlpha(casA, () => {
        // Curved bleed-off drop stem
        const stemEndY = endY - 11.5;
        const midStemY = r2(startY + (stemEndY - startY) * 0.55);
        scene.path(`M${cx} ${startY}C${cx} ${midStemY} ${lx} ${midStemY} ${lx} ${stemEndY}`, {
          fill: "none",
          stroke: col,
          sw: cas.major ? 2.0 : 1.3,
          layer: "links",
        });
        drawIcon(scene, kind === "spared" || kind === "vanished" ? "ring" : kind === "saved" ? "shield" : "dot", lx, stemEndY, 3.6, col, T.panel, "nodes");

        // Obstacle-aware Delta Pill
        if (cas.delta) {
          const dText = String(cas.delta);
          const pillW = Math.max(28, Math.ceil(estWidth(dText, 8.6) + 12));
          const pSide = cas.pillSide || (cx > spineRight - 96 ? "left" : "right");
          const pillX = r2((pSide === "left" ? cx - pillW - 6 : cx + 6) + num(cas.pillXOffset, 0));
          const pillY = r2(startY + num(cas.pillYOffset, 5));
          scene.rect(pillX, pillY, pillW, 14, {
            rx: 7,
            fill: T.panel,
            stroke: col,
            sw: 0.85,
            layer: "nodes",
          });
          scene.text(dText, r2(pillX + pillW * 0.5), r2(pillY + 10.1), {
            size: 8.6,
            fill: col,
            anchor: "middle",
            layer: "labels",
          });
        }

        // Casualty label block with inline vector icon (non-overlapping icon spacing)
        const iconKind = kind === "spared" || kind === "vanished" ? "ring" : kind === "saved" ? "shield" : "cross";
        let titleDrawX = tx;
        let titleAnchor = align;
        if (align === "start") {
          drawIcon(scene, iconKind, tx + 4, endY - 3.3, 3.5, col, T.panel, "nodes");
          titleDrawX = tx + 13;
        } else if (align === "end") {
          drawIcon(scene, iconKind, tx - tw - 9, endY - 3.3, 3.5, col, T.panel, "nodes");
        } else {
          const totalW = tw + 12;
          const startX = tx - totalW * 0.5;
          drawIcon(scene, iconKind, startX + 3.6, endY - 3.3, 3.5, col, T.panel, "nodes");
          titleDrawX = startX + 11.5;
          titleAnchor = "start";
        }
        scene.text(title, titleDrawX, endY, {
          size: 9.4,
          fill: col,
          anchor: titleAnchor,
          halo: T.paper,
          haloW: 3.0,
          layer: "labels",
        });
        lines.forEach((ln, idx) => {
          scene.text(ln, tx, r2(endY + 10.8 + idx * 10.2), {
            size: 8.6,
            italic: true,
            fill: T.pen,
            anchor: align,
            halo: T.paper,
            haloW: 3.0,
            layer: "annotations",
          });
        });
      });

      const hitW = Math.max(96, tw + 22);
      const hitX = align === "start" ? tx - 4 : align === "end" ? tx - hitW + 4 : tx - hitW * 0.5;
      scene.hit({
        id: cas.id || `cas_${cIdx}`,
        shape: "rect",
        x: Math.max(spineLeft, hitX),
        y: endY - 12,
        w: Math.min(spineRight - Math.max(spineLeft, hitX), hitW),
        h: 16 + lines.length * 11,
        title: title,
        subtitle: `${cas.delta ? cas.delta + " · " : ""}${cas.stage ? stageById.get(cas.stage)?.place || "" : ""}`,
        badges: cas.badges || [kind.toUpperCase()],
        note: cas.note || lines.join(" "),
        color: col,
        relatedIds: cas.stage ? [`stage_${cas.stage}`] : [],
      });
    });

    // =========================================================================
    // 6. BAND II: METRIC PLOT, PHASE LEDGER & MASTER ROUTE SPINE
    // =========================================================================

    // Helper to convert [fromStage, toStage] range into pixel [x0, x1] respecting breaks
    function resolveSpanX(item) {
      let x0 = item.fromStage ? xOf(item.fromStage, item.fromDx || 0) : spineLeft;
      let x1 = item.toStage ? xOf(item.toStage, item.toDx || 0) : spineRight;
      if (item.snapLeft) x0 = spineLeft;
      if (item.snapRight) x1 = spineRight;
      if (item.afterBreak !== undefined && breaks[item.afterBreak]) {
        x0 = r2(breaks[item.afterBreak].x + breaks[item.afterBreak].gap * 0.38);
      }
      if (item.beforeBreak !== undefined && breaks[item.beforeBreak]) {
        x1 = r2(breaks[item.beforeBreak].x - breaks[item.beforeBreak].gap * 0.38);
      }
      return [r2(Math.max(spineLeft, x0)), r2(Math.min(spineRight, x1))];
    }

    // 6A. Biome / Zone backdrop strips inside Metric Chart
    if (metricSpec && Array.isArray(metricSpec.biomes)) {
      for (const bm of metricSpec.biomes) {
        const [bx0, bx1] = resolveSpanX(bm);
        const bw = bx1 - bx0;
        if (bw < 6) continue;
        const bmFill = T.ink ? "#f5f5f5" : T.dark ? T.fill(bm.color || "#3a566e") : bm.color || T.panelAlt;
        scene.rect(bx0, metricTop, bw, metricH, {
          fill: bmFill,
          fillOp: T.ink ? 0.5 : T.dark ? 0.6 : 0.48,
          stroke: T.grid,
          sw: 0.5,
          layer: "bands",
        });
        const fitted = fitText((bm.label || "").toUpperCase(), bw - 8, 8.4, 7.0, { ls: 0.7 });
        scene.text(fitted.text, r2((bx0 + bx1) * 0.5), metricTop + 10.5, {
          size: fitted.size,
          ls: 0.7,
          fill: T.muted,
          opacity: 0.9,
          layer: "labels",
        });
      }
    }

    // Horizontal metric calibration gridlines
    for (const tv of mTicks) {
      if (tv === mDom[0]) continue;
      const gy = mToY(tv);
      scene.line(spineLeft, gy, spineRight, gy, {
        stroke: T.grid,
        sw: 0.6,
        dash: [2, 3],
        opacity: 0.55,
        layer: "grid",
      });
    }

    // Primary Metric Area & Line Curve (split cleanly across temporal rifts + synchronized progress clip)
    let secMetricToY = null;
    if (!metricSpec?.unit) {
      // Documentary cues share a baseline. They supply no numeric axis or trend.
      stages.forEach((st, idx) => {
        if (!st.recordLabel || !stageTimeAlpha(st.id)) return;
        const anchor = idx === 0 ? "start" : idx === stages.length - 1 ? "end" : "middle";
        scene.text(st.recordLabel, xOf(st.id), metricTop + 46, {
          size: 10, anchor, fill: T.pen, halo: T.paper, haloW: 3,
          opacity: stageTimeAlpha(st.id) * streamAlpha("secondary"), layer: "labels",
        });
      });
    } else {
      const mStroke = T.ink ? "#141414" : T.stroke(metricSpec.color || "#8f6b3e");
      const mTopCol = T.ink ? "#c8c8c8" : T.dark ? colorMix(mStroke, "#1b3348", 0.35) : metricSpec.fillColor || "#dec79c";
      const mAreaGrad = T.ink
        ? mTopCol
        : scene.grad("flow_metric_grad", {
            kind: "linear",
            x1: 0,
            y1: metricTop,
            x2: 0,
            y2: mBot,
            stops: [
              { off: 0, color: mTopCol, op: T.dark ? 0.52 : 0.78 },
              { off: 1, color: T.panel, op: 0.16 },
            ],
          });

      // Partition stages by breakBefore into continuous segments
      const chunks = [];
      let curChunk = [];
      for (const st of stages) {
        if (st.breakBefore && curChunk.length) {
          chunks.push(curChunk);
          curChunk = [];
        }
        if (Number.isFinite(st.metric)) curChunk.push(st);
      }
      if (curChunk.length) chunks.push(curChunk);

      let secM = null;
      let secCol = null;
      const sChunks = [];
      if (metricSpec.secondary) {
        secM = metricSpec.secondary;
        const sDom = Array.isArray(secM.domain) ? secM.domain : [0, 100];
        secMetricToY = (val) => {
          const frac = (num(val, sDom[0]) - sDom[0]) / Math.max(0.001, sDom[1] - sDom[0]);
          return r2(mBot - Math.max(0, Math.min(1, frac)) * (metricH - 14));
        };
        secCol = T.ink ? "#121212" : T.stroke(secM.color || T.accent);
        let sc = [];
        for (const st of stages) {
          if (st.breakBefore && sc.length) {
            sChunks.push(sc);
            sc = [];
          }
          if (Number.isFinite(st.secondaryMetric)) sc.push(st);
        }
        if (sc.length) sChunks.push(sc);
      }

      drawWithProgressClip(metricTop - 4, metricH + 8, () => {
        chunks.forEach((chunk, ci) => {
          const leftEdge = ci === 0 ? spineLeft : r2(breaks[ci - 1].x + breaks[ci - 1].gap * 0.38);
          const rightEdge = ci < breaks.length ? r2(breaks[ci].x - breaks[ci].gap * 0.38) : spineRight;
          const pts = chunk.map((st) => [stageX.get(st.id), mToY(st.metric)]);
          if (!pts.length) return;
          let lineD = `M${leftEdge} ${pts[0][1]}L${pts[0][0]} ${pts[0][1]}`;
          for (let i = 1; i < pts.length; i++) {
            const mx = r2((pts[i - 1][0] + pts[i][0]) * 0.5);
            lineD += `C${mx} ${pts[i - 1][1]} ${mx} ${pts[i][1]} ${pts[i][0]} ${pts[i][1]}`;
          }
          lineD += `L${rightEdge} ${pts[pts.length - 1][1]}`;
          const fillD = `${lineD}L${rightEdge} ${mBot}L${leftEdge} ${mBot}Z`;
          scene.path(fillD, { fill: mAreaGrad, fillOp: T.ink ? 0.25 : 0.88, stroke: "none", layer: "bands" });
          scene.path(lineD, { fill: "none", stroke: mStroke, sw: 1.65, layer: "links" });
        });

        // Optional Secondary Synchronized Dashed Metric Overlay
        if (secM && secMetricToY) {
          for (const chunk of sChunks) {
            const pts = chunk.map((st) => [stageX.get(st.id), secMetricToY(st.secondaryMetric)]);
            if (pts.length < 2) continue;
            let d = `M${pts[0][0]} ${pts[0][1]}`;
            for (let i = 1; i < pts.length; i++) {
              const mx = r2((pts[i - 1][0] + pts[i][0]) * 0.5);
              d += `C${mx} ${pts[i - 1][1]} ${mx} ${pts[i][1]} ${pts[i][0]} ${pts[i][1]}`;
            }
            scene.path(d, { fill: "none", stroke: secCol, sw: 1.45, dash: [4, 2.5], layer: "links" });
            for (const pt of pts) {
              scene.circle(pt[0], pt[1], 2.1, { fill: secCol, stroke: T.panel, sw: 0.65, layer: "nodes" });
            }
          }
          // Secondary callouts
          for (const co of secM.callouts || []) {
            const cx = co.stage ? xOf(co.stage, co.dx || 0) : r2(num(co.x, spineLeft + 100));
            const cy = secMetricToY(co.value);
            const align = co.align || (cx > spineRight - 80 ? "end" : cx < spineLeft + 80 ? "start" : "middle");
            scene.circle(cx, cy, 2.7, { fill: secCol, stroke: T.panel, sw: 0.8, layer: "nodes" });
            scene.text(co.label, cx, r2(cy + num(co.dy, -6.5)), {
              size: 8.3,
              fill: secCol,
              anchor: align,
              halo: T.paper,
              haloW: 2.8,
              layer: "annotations",
            });
          }
        }

        // Primary metric callouts
        for (const co of metricSpec.callouts || []) {
          const cx = co.stage ? xOf(co.stage, co.dx || 0) : r2(num(co.x, spineLeft + 100));
          const cy = mToY(co.value);
          const align = co.align || (cx > spineRight - 80 ? "end" : cx < spineLeft + 80 ? "start" : "middle");
          scene.circle(cx, cy, 2.4, { fill: mStroke, stroke: T.panel, sw: 0.75, layer: "nodes" });
          scene.text(co.label, cx, r2(cy + num(co.dy, -6.5)), {
            size: 8.4,
            fill: T.pen,
            anchor: align,
            halo: T.paper,
            haloW: 2.8,
            layer: "annotations",
          });
        }
      });
    }

    // 6B. Phase / Economy / Pressure Ledger Strip (y = 572 .. 608)
    if (ledgerSpec && Array.isArray(ledgerSpec.phases)) {
      ledgerSpec.phases.forEach((lp, idx) => {
        const [lx0, lx1] = resolveSpanX(lp);
        const pw = lx1 - lx0;
        if (pw < 10) return;
        const rawFill = lp.fill || T.panelAlt;
        const fillCol = T.ink ? (lp.hatched ? "#e6e6e6" : "#f4f4f4") : T.dark ? T.fill(lp.stroke || rawFill) : rawFill;
        const strokeCol = T.ink ? "#1a1a1a" : T.stroke(lp.stroke || T.border);
        const txtCol = T.ink ? "#121212" : T.dark ? T.pen : lp.text || T.pen;
        // Reserve the badge at the right edge before centering either line.
        const bText = lp.badge?.text || "";
        const bw = bText ? Math.max(48, Math.ceil(estWidth(bText, 8.2) + 20)) : 0;
        const badgeReserve = bw ? bw + 12 : 0;
        const cx = r2((lx0 + lx1 - badgeReserve) * 0.5);

        scene.rect(lx0, ledgerY, pw, ledgerH, {
          rx: 2,
          fill: fillCol,
          stroke: strokeCol,
          sw: 1.0,
          layer: "bands",
        });
        if (lp.hatched) {
          scene.rect(lx0, ledgerY, pw, ledgerH, { rx: 2, fill: ledgerHatch, stroke: "none", layer: "bands" });
        }
        const fitMain = fitText((lp.label || "").toUpperCase(), Math.max(32, (pw - 16 - badgeReserve) / 1.12), 8.9, 7.0, { ls: 0.3 });
        scene.text(fitMain.text, cx, ledgerY + 14.5, {
          size: fitMain.size,
          ls: 0.3,
          fill: txtCol,
          halo: fillCol,
          haloW: 2.0,
          layer: "labels",
        });
        if (lp.sub) {
          const fitSub = fitText(lp.sub, Math.max(36, pw - 14 - badgeReserve), 8.4, 6.8, { italic: true });
          scene.text(fitSub.text, cx, ledgerY + 27.5, {
            size: fitSub.size,
            italic: true,
            fill: txtCol,
            opacity: 0.9,
            layer: "labels",
          });
        }
        if (bw) {
          const bx = r2(lx1 - 6 - bw * 0.5);
          const bFill = T.ink ? "#141414" : T.highlight;
          const bFg = contrastOnFill(bFill, T).fg;
          scene.rect(bx - bw * 0.5, ledgerY + 8, bw, 20, {
            rx: 10,
            fill: bFill,
            stroke: T.pen,
            sw: 0.85,
            layer: "nodes",
          });
          drawIcon(scene, "star", bx - bw * 0.5 + 9.5, ledgerY + 18, 3.4, bFg, bFill, "nodes");
          scene.text(bText, bx + 4.5, ledgerY + 21, { size: 8.2, fill: bFg, anchor: "middle", layer: "labels" });
        }

        scene.hit({
          id: lp.id || `ledger_${idx}`,
          shape: "rect",
          x: lx0,
          y: ledgerY,
          w: pw,
          h: ledgerH,
          title: lp.label || "Campaign Phase",
          subtitle: lp.sub || "",
          badges: [ledgerSpec.label || "Ledger"],
          note: lp.note || lp.sub || "",
          color: strokeCol,
        });
      });
    }

    // 6C. Master Double-Ruled Route / Stage Spine Axis (y = 622)
    let segStart = spineLeft;
    for (const br of breaks) {
      const segEnd = r2(br.x - br.gap * 0.36);
      scene.line(segStart, axisY, segEnd, axisY, { stroke: T.pen, sw: 1.6, layer: "grid" });
      scene.line(segStart, axisY + 3, segEnd, axisY + 3, { stroke: T.trim, sw: 0.65, opacity: 0.72, layer: "grid" });
      // Diagonal rift slashes on the spine axis
      scene.line(br.x - 5.5, axisY + 6, br.x - 1.5, axisY - 5, { stroke: T.accent, sw: 1.35, layer: "ornaments" });
      scene.line(br.x + 1.5, axisY + 6, br.x + 5.5, axisY - 5, { stroke: T.accent, sw: 1.35, layer: "ornaments" });
      segStart = r2(br.x + br.gap * 0.36);
    }
    scene.line(segStart, axisY, spineRight, axisY, { stroke: T.pen, sw: 1.6, layer: "grid" });
    scene.line(segStart, axisY + 3, spineRight, axisY + 3, { stroke: T.trim, sw: 0.65, opacity: 0.72, layer: "grid" });

    // Stage markers + labels + interactive hit targets
    stages.forEach((st, idx) => {
      const sx = stageX.get(st.id);
      const prevX = idx > 0 ? stageX.get(stages[idx - 1].id) : spineLeft;
      const nextX = idx < stages.length - 1 ? stageX.get(stages[idx + 1].id) : spineRight;
      // End stages can use the inward half of their column. Keep the tick on
      // the stage and move only the lines that would cross a column boundary.
      const left = (idx ? (prevX + sx) / 2 : spineLeft) + 4;
      const right = (idx + 1 < stages.length ? (sx + nextX) / 2 : spineRight) - 4;
      const colMaxW = Math.max(1, Math.min(110, (right - left) / 1.1));
      const labelX = (fit, italic = false) => {
        const radius = estWidth(fit.text, fit.size, { italic }) * 0.55;
        return Math.max(left + radius, Math.min(right - radius, sx));
      };
      const stAlpha = stageIdx === null || idx <= stageIdx ? 1 : showFutureGhost ? 0.28 : 0.14;
      const isCurrentStage = stageIdx !== null && idx === stageIdx;

      scene.withAlpha(stAlpha, () => {
        if (isCurrentStage) {
          scene.circle(sx, axisY, 7.2, { fill: "none", stroke: T.ink ? T.pen : T.highlight, sw: 1.75, layer: "hud" });
        }
        if (st.major) {
          scene.line(sx, axisY - 5, sx, axisY + 6, { stroke: T.pen, sw: 1.35, layer: "nodes" });
          scene.circle(sx, axisY, 3.6, { fill: T.panel, stroke: T.pen, sw: 1.4, layer: "nodes" });
          scene.circle(sx, axisY, 1.5, { fill: T.accent, stroke: "none", layer: "nodes" });
        } else {
          scene.line(sx, axisY - 3.5, sx, axisY + 4.5, { stroke: T.trim, sw: 0.95, layer: "nodes" });
          scene.circle(sx, axisY, 2.2, { fill: T.trim, stroke: "none", layer: "nodes" });
        }

        const pLines = fitLines(st.placeLines ?? st.place ?? st.id, colMaxW, 2, st.major ? 9.0 : 8.5, 7.2);
        pLines.forEach((fitted, li) => {
          scene.text(fitted.text, labelX(fitted), r2(axisY + 16 + li * 10.2), {
            size: fitted.size,
            fill: T.pen,
            layer: "labels",
          });
        });
        const dateY = r2(axisY + 16 + Math.max(1, pLines.length) * 10.2 + 2.5);
        if (st.date) {
          const fd = fitText(st.date, colMaxW, 8.2, 6.9, { italic: true });
          scene.text(fd.text, labelX(fd, true), dateY, { size: fd.size, italic: true, fill: T.muted, layer: "labels" });
        }
        if (st.chapter) {
          const fc = fitText(st.chapter, colMaxW, 8.1, 6.8);
          scene.text(fc.text, labelX(fc), r2(dateY + 10.2), { size: fc.size, fill: T.trim, layer: "labels" });
        }
      });

      // Interactive stage hit region covering spine marker & ribbon slice
      const stageCasIds = casualties.filter((cs) => cs.stage === st.id).map((cs, ci) => cs.id || `cas_${ci}`);
      const stageMirrorIds = (mirrorSpec?.pairs || [])
        .filter((mp) => Array.isArray(mp.anchors) && mp.anchors.includes(st.id))
        .map((mp, mi) => mp.id || `mp_${mi}`);
      scene.hit({
        id: `stage_${st.id}`,
        shape: "rect",
        x: left,
        y: axisY - 12,
        w: right - left,
        h: 72,
        title: st.place || st.id,
        subtitle: [st.date, st.chapter, stageDetail(st)].filter(Boolean).join(" · "),
        badges: st.badges || (st.phase ? [getPhase(st.phase).label] : []),
        note: st.note || "",
        color: getPhase(st.phase).fill,
        relatedIds: [...stageCasIds, ...stageMirrorIds],
        meta: { kind: "stage", action: "scrub", step: idx, entityId: String(st.id) },
      });
    });

    // =========================================================================
    // 7. BAND III: COMPARATIVE SOURCE / CHRONICLE MIRROR (y = 696 .. 910)
    // =========================================================================
    if (mirrorSpec && Array.isArray(mirrorSpec.pairs) && mirrorSpec.pairs.length) {
      const pairs = mirrorSpec.pairs;
      const count = pairs.length;
      const slotW = spineW / count;
      const cardGap = 8;
      const cardW = slotW - cardGap;
      // Allow for wide glyphs in the bold face on both tracks.
      const bodyW = (cardW - 14) / 1.1;
      const upY = band3Y + 12;
      const upH = mirrorMidY - upY - 12; // ~83
      const loY = mirrorMidY + 13;
      const loH = band3Y + band3H - loY - 6; // ~83
      const upBorder = T.ink ? "#141414" : T.stroke(upTrack.color || T.accent2);
      const loBorder = T.ink ? "#262626" : T.stroke(loTrack.color || T.accent);
      const lowerTag = (mirrorSpec.lowerCardTag || "TRANSMUTATION").toUpperCase();

      pairs.forEach((pm, pIdx) => {
        const x0 = r2(spineLeft + pIdx * slotW + cardGap * 0.5);
        const cx = r2(x0 + cardW * 0.5);
        const rel = getRel(pm.relation);

        const anchorIdxs = (pm.anchors || [])
          .filter((sid) => stageIdxById.has(sid))
          .map((sid) => stageIdxById.get(sid));
        const minAnchor = anchorIdxs.length ? Math.min(...anchorIdxs) : 0;
        const hitsActive = stageIdx !== null && anchorIdxs.includes(stageIdx);
        const pairAlpha =
          stageIdx === null
            ? 1
            : minAnchor <= stageIdx
              ? 1
              : showFutureGhost
                ? 0.18
                : 0.08;

        scene.withAlpha(pairAlpha, () => {
          // Umbilical curves connecting upward to anchored stages on Band II Route Spine
          for (const sid of pm.anchors || []) {
            if (!stageX.has(sid)) continue;
            const sx = stageX.get(sid);
            const sy0 = band2Y + band2H - 2; // bottom of Band II
            const sy1 = upY; // top of upper mirror card
            const midY = r2((sy0 + sy1) * 0.5);
            scene.path(`M${sx} ${sy0}C${sx} ${midY} ${cx} ${midY} ${cx} ${sy1}`, {
              fill: "none",
              stroke: hitsActive ? (T.ink ? T.pen : T.highlight) : rel.border,
              sw: hitsActive ? 1.8 : 1.0,
              opacity: hitsActive ? 0.96 : 0.72,
              layer: "links",
            });
            scene.circle(sx, sy0, hitsActive ? 3.0 : 2.2, { fill: rel.border, stroke: "none", layer: "nodes" });
          }

          // Vertical connector bridging Upper and Lower mirror cards
          scene.line(cx, upY + upH, cx, loY, { stroke: rel.border, sw: 1.15, layer: "links" });

          // Upper Track Card
          scene.rect(x0, upY, cardW, upH, {
            rx: 2.5,
            fill: T.panel,
            stroke: hitsActive ? (T.ink ? T.pen : T.highlight) : upBorder,
            sw: hitsActive ? 1.65 : 0.85,
            layer: "nodes",
          });
          scene.rect(x0, upY, cardW, 3, { rx: 1, fill: upBorder, stroke: "none", layer: "nodes" });

          const fitHead = fitText(pm.heading || "", cardW - 14, 9.3, 7.6);
          scene.text(fitHead.text, x0 + 7, upY + 15.5, {
            size: fitHead.size,
            fill: upCol,
            anchor: "start",
            layer: "labels",
          });
          if (pm.upperSource) {
            const fitSrc = fitText(pm.upperSource, cardW - 14, 8.3, 7.0, { italic: true });
            scene.text(fitSrc.text, x0 + 7, upY + 26.8, {
              size: fitSrc.size,
              italic: true,
              fill: T.muted,
              anchor: "start",
              layer: "labels",
            });
          }
          scene.line(x0 + 7, upY + 31, x0 + cardW - 7, upY + 31, {
            stroke: upBorder,
            sw: 0.45,
            opacity: 0.45,
            layer: "grid",
          });
          const upBodyLines = fitLines(pm.upperLines ?? pm.upperText, bodyW, 4, 8.8, 7.4);
          upBodyLines.forEach((fl, li) => {
            scene.text(fl.text, x0 + 7, r2(upY + 43 + li * 11.8), {
              size: fl.size,
              fill: T.pen,
              anchor: "start",
              layer: "annotations",
            });
          });

          // Central Relation Pill on Mirror Axis
          const pillText = rel.label;
          const pW = Math.min(cardW - 6, Math.max(84, Math.ceil(upperWidth(pillText, 7.9, 0.35) + 28)));
          const px = r2(cx - pW * 0.5);
          scene.rect(px, mirrorMidY - 8.5, pW, 17, {
            rx: 8.5,
            fill: rel.bg,
            stroke: rel.border,
            sw: 0.9,
            layer: "nodes",
          });
          drawIcon(scene, rel.icon, px + 11, mirrorMidY, 3.2, rel.fg, rel.bg, "nodes");
          scene.text(pillText, r2(px + 19 + (pW - 24) * 0.5), mirrorMidY + 2.8, {
            size: 7.9,
            ls: 0.35,
            fill: rel.fg,
            anchor: "middle",
            layer: "labels",
          });

          // Lower Track Card
          scene.rect(x0, loY, cardW, loH, {
            rx: 2.5,
            fill: T.panel,
            stroke: hitsActive ? (T.ink ? T.pen : T.highlight) : loBorder,
            sw: hitsActive ? 1.65 : 0.85,
            layer: "nodes",
          });
          scene.rect(x0, loY + loH - 3, cardW, 3, { rx: 1, fill: loBorder, stroke: "none", layer: "nodes" });
          if (T.ink) {
            scene.line(x0 + 2, loY + loH - 5.5, x0 + cardW - 2, loY + loH - 5.5, { stroke: loBorder, sw: 0.7, layer: "nodes" });
          }
          drawIcon(scene, "dot", x0 + 10, loY + 11.5, 3.1, loCol, T.panel, "nodes");
          const lTag = fitText(pm.lowerTitle ? pm.lowerTitle.toUpperCase() : lowerTag, cardW - 24, 8.3, 7.0, { ls: 0.45 });
          scene.text(lTag.text, x0 + 16.5, loY + 14.2, {
            size: lTag.size,
            ls: 0.45,
            fill: loCol,
            anchor: "start",
            layer: "labels",
          });
          scene.line(x0 + 7, loY + 19, x0 + cardW - 7, loY + 19, {
            stroke: loBorder,
            sw: 0.45,
            opacity: 0.4,
            layer: "grid",
          });
          const loBodyLines = fitLines(pm.lowerLines ?? pm.lowerText, bodyW, 4, 8.8, 7.4);
          loBodyLines.forEach((fl, li) => {
            scene.text(fl.text, x0 + 7, r2(loY + 32 + li * 12.2), {
              size: fl.size,
              fill: T.pen,
              anchor: "start",
              layer: "annotations",
            });
          });
        });

        // Interactive hit region covering the mirror card pair
        scene.hit({
          id: pm.id || `mp_${pIdx}`,
          shape: "rect",
          x: x0,
          y: upY,
          w: cardW,
          h: loY + loH - upY,
          title: pm.heading || `Mirror Pair ${pIdx + 1}`,
          subtitle: `${rel.label} · ${pm.upperSource || upTrack.label}`,
          badges: [rel.label, upTrack.label, loTrack.label],
          note:
            pm.note ||
            `${upTrack.label}: ${(pm.upperLines || [pm.upperText || ""]).join(" ")} | ${loTrack.label}: ${(pm.lowerLines || [pm.lowerText || ""]).join(" ")}`,
          color: rel.border,
          relatedIds: (pm.anchors || []).map((sid) => `stage_${sid}`),
          ...(anchorIdxs.length ? { meta: { kind: "stage", action: "scrub", step: anchorIdxs[0], entityId: pm.anchors[0] } } : {}),
        });
      });
    }

    // =========================================================================
    // 8. DYNAMIC HUD PLAYHEAD & LIVE TELEMETRY METADATA (ZERO-OP IN DEFAULT!)
    // =========================================================================
    let readout = null;
    if (isDynamic) {
      if (stageIdx !== null && activeStageObj && stageXVal !== null) {
        const st = activeStageObj;
        const prevSt = stageIdx > 0 ? stages[stageIdx - 1] : null;
        // Only report an observation at this stage, including a detached
        // continuation. Interpolating geometry cannot establish a headcount.
        const secStagePts = hasSecRibbon ? secPts.filter((p) => p.stage === st.id && Number.isFinite(p.value)) : [];
        const secPoint = secStagePts.length ? secStagePts[secStagePts.length - 1] : null;
        const secPrePoint = secStagePts.length >= 2 ? secStagePts[0] : null;
        const continuation = hasSecRibbon && strandsSpec
          .find((strand) => strand.scaleMode === "secondary")
          ?.waypoints?.find((p) => p.stage === st.id);
        const secValue = secPoint?.value ?? continuation?.value;
        const pips = [{ y: ribbonMidY, color: getPhase(st.phase).fill, r: 4.0 }];
        if (Number.isFinite(secValue)) {
          const y = secPoint ? secTopAtX(secPoint.x) : ribbonMidY + num(continuation.yOffset, 0);
          pips.push({ y, color: secRibbonSpec.color || T.highlight, r: 3.4 });
        }
        if (metricSpec?.unit && Number.isFinite(st.metric)) {
          pips.push({ y: mToY(st.metric), color: metricSpec.color || T.trim, r: 3.4 });
        }
        if (secMetricToY && Number.isFinite(st.secondaryMetric)) {
          pips.push({ y: secMetricToY(st.secondaryMetric), color: metricSpec.secondary?.color || T.accent, r: 3.2 });
        }

        const headTitle = `${st.place || st.id}${st.date ? " · " + st.date : ""}`;
        const detail = stageDetail(st);
        const metricTxt = metricSpec?.unit && Number.isFinite(st.metric) ? formatMetricTick(st.metric, metricSpec?.unit || "") : st.recordLabel;
        const sublabel = [detail, metricTxt].filter(Boolean).join(" · ");

        scene.drawPlayheadLine(stageXVal, band1Y - 2, band3Y + band3H, T.highlight, headTitle, {
          sublabel,
          pips,
          minX: spineLeft,
          maxX: spineRight,
          labelY: band1Y + 14,
          layer: "hud",
        });

        const metrics = [];
        if (hasCount(st)) {
          // Adjacent companies may count the same unit without sharing a roster.
          const delta = ribbonSpec.cohort && hasCount(prevSt) && !st.breakBefore ? st.strength - prevSt.strength : 0;
          metrics.push({
            label: ribbonSpec.unit,
            value: formatCount(st.strength),
            delta: delta ? (delta > 0 ? "+" : "-") + formatCount(Math.abs(delta)) : "",
          });
        }
        if (Number.isFinite(secValue)) {
          const secDelta = secPrePoint ? secPoint.value - secPrePoint.value : 0;
          metrics.push({
            label: secRibbonSpec.unit,
            value: formatCount(secValue),
            ...(secDelta ? { delta: (secDelta > 0 ? "+" : "-") + formatCount(Math.abs(secDelta)) } : {}),
          });
        }
        if (metricSpec?.unit && Number.isFinite(st.metric)) {
          const mDelta = !st.breakBefore && Number.isFinite(prevSt?.metric) ? st.metric - prevSt.metric : 0;
          metrics.push({
            label: metricSpec?.label || "Metric",
            value: formatMetricTick(st.metric, metricSpec?.unit || ""),
            delta: mDelta !== 0 ? `${mDelta > 0 ? "+" : ""}${formatMetricTick(mDelta, metricSpec?.unit || "")}` : "",
          });
        }
        if (metricSpec?.secondary && Number.isFinite(st.secondaryMetric)) {
          metrics.push({
            label: metricSpec?.secondary?.label || "Secondary Metric",
            value: formatCount(st.secondaryMetric),
          });
        }

        readout = {
          title: st.place || st.id,
          subtitle: [st.date, st.chapter, getPhase(st.phase).label].filter(Boolean).join(" · "),
          summary: [headTitle, sublabel].filter(Boolean).join(" · "),
          metrics,
          note: st.note || "",
        };
      } else if (isolateId) {
        readout = {
          title: `Isolated Stream: ${isolateId}`,
          subtitle: `${stages.length} stages`,
          summary: `Stream isolated: ${isolateId}`,
          metrics: [{ label: "Stages", value: String(stages.length) }],
        };
      }
    }

    scene.setMeta({
      dynamicActive: isDynamic,
      readout,
      geometry: {
        archetype: "flow",
        spineLeft,
        spineRight,
        band1Top: band1Y,
        band3Bottom: band3Y + band3H,
        ribbonMidY,
        xs: stages.map((st) => stageX.get(st.id)),
        stages: stages.map((st, idx) => ({
          id: st.id,
          idx,
          x: stageX.get(st.id),
          place: st.place || st.id,
          date: st.date || "",
          strength: hasCount(st) ? st.strength : undefined,
          metric: st.metric,
          secondaryMetric: st.secondaryMetric,
        })),
      },
    });
  }

  R.register("flow", buildFlow);
})();
