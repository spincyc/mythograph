// Mythograph v3 Diagram Archetype 12: "forks" (Counterfactual & Condition Fork Tree)
// Distinguishes Pivot/Condition Gates, Asserted/Canonical Branches, Counterfactual/Hypothetical
// Branches, Disputed/Unconfirmed Branches, and Convergent Outcomes across Folio / Obsidian / Ink.
(() => {
  "use strict";
  const mod = typeof module !== "undefined" ? require("./diagram-00-scene") : null;
  const S = mod ? mod.AtlasScene : typeof AtlasScene !== "undefined" ? AtlasScene : null;
  const R = mod ? mod.AtlasDiagramRegistry : typeof AtlasDiagramRegistry !== "undefined" ? AtlasDiagramRegistry : null;
  if (!S || !R) return;

  const { num, r1, r2, colorMix, luminance, theme, estWidth, wrapText, fitText, drawPlateChrome } = S;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, num(v, lo)));

  function measureW(str, size, opts = {}) {
    const s = String(str ?? "");
    if (!s) return 0;
    const base = estWidth(s, size, opts);
    if (opts.italic) return base * 1.07;
    let upper = 0;
    for (let i = 0; i < s.length; i++) {
      if (s[i] >= "A" && s[i] <= "Z") upper++;
    }
    return base * (1.09 + (upper / Math.max(1, s.length)) * 0.14);
  }

  function fitCal(str, maxW, size, minSize = 7.2, opts = {}) {
    const s = String(str ?? "").trim();
    if (!s) return { size: r1(num(size, 10)), text: "" };
    let sz = num(size, 10);
    const min = num(minSize, 7.2);
    while (sz > min && measureW(s, sz, opts) > maxW) sz = Math.max(min, sz - 0.35);
    if (measureW(s, sz, opts) <= maxW) return { size: r1(sz), text: s };
    return fitText(s, maxW * 0.92, sz, min, opts);
  }

  function wrapCal(str, maxW, size, opts = {}) {
    return wrapText(str, Math.max(24, maxW * 0.9), size, opts);
  }

  function romanNum(n) {
    const table = [
      [10, "X"],
      [9, "IX"],
      [5, "V"],
      [4, "IV"],
      [1, "I"],
    ];
    let v = Math.max(1, Math.round(num(n, 1)));
    let out = "";
    for (const [k, sym] of table) {
      while (v >= k) {
        out += sym;
        v -= k;
      }
    }
    return out;
  }

  function unwrapDv(dvArg) {
    if (!dvArg || typeof dvArg !== "object") return null;
    if ("dynamicView" in dvArg) {
      const inner = dvArg.dynamicView;
      return inner && typeof inner === "object" ? inner : null;
    }
    return dvArg;
  }

  function classifyBranchMode(raw) {
    const s = String(raw || "enacted").toLowerCase().trim();
    if (["enacted", "canonical", "asserted", "actual", "confirmed", "reported", "historical"].includes(s)) {
      return {
        cls: "canonical",
        mode: s === "reported" ? "reported" : "enacted",
        label: s === "reported" ? "REPORTED" : "ENACTED",
        shortLabel: s === "reported" ? "Reported" : "Canonical",
      };
    }
    if (["predicted", "counterfactual", "hypothetical", "averted", "foreseen", "conditional", "vision", "oracle"].includes(s)) {
      const lbl = s === "averted" ? "AVERTED" : s === "predicted" ? "PREDICTED" : "COUNTERFACTUAL";
      return {
        cls: "counterfactual",
        mode: s,
        label: lbl,
        shortLabel: s === "averted" ? "Averted" : s === "predicted" ? "Predicted" : "Counterfactual",
      };
    }
    return {
      cls: "disputed",
      mode: s === "open" ? "open" : "disputed",
      label: s === "open" ? "OPEN" : "DISPUTED",
      shortLabel: s === "open" ? "Open" : "Disputed",
    };
  }

  function branchPalette(cls, T, customColor = null) {
    if (T.ink) {
      if (cls === "canonical") {
        return { stroke: "#141414", fill: "#141414", tint: "#ececec", bg: "#f9f9f9", text: "#121212", onFill: "#ffffff", dash: null, sw: 2.5 };
      }
      if (cls === "flipped-active") {
        return { stroke: "#101010", fill: "#101010", tint: "#e0e0e0", bg: "#f3f3f3", text: "#101010", onFill: "#ffffff", dash: null, sw: 2.8 };
      }
      if (cls === "flipped-suspended") {
        return { stroke: "#777777", fill: "#ffffff", tint: "#f5f5f5", bg: "#ffffff", text: "#555555", onFill: "#333333", dash: [5, 4], sw: 1.5 };
      }
      if (cls === "counterfactual") {
        return { stroke: "#3a3a3a", fill: "#ffffff", tint: "#f3f3f3", bg: "#ffffff", text: "#262626", onFill: "#121212", dash: [7, 4], sw: 2.0 };
      }
      if (cls === "gate") {
        return { stroke: "#1a1a1a", fill: "#ffffff", tint: "#eaeaea", bg: "#f7f7f7", text: "#121212", onFill: "#121212", dash: null, sw: 1.8 };
      }
      return { stroke: "#4c4c4c", fill: "#ffffff", tint: "#f5f5f5", bg: "#ffffff", text: "#262626", onFill: "#121212", dash: [2.2, 3.2], sw: 2.0 };
    }

    let base;
    if (customColor) {
      base = T.adapt(customColor, "accent");
    } else if (cls === "canonical") {
      base = T.dark ? T.accent3 : "#225b44";
    } else if (cls === "flipped-active") {
      base = T.dark ? T.highlight : "#b86b11";
    } else if (cls === "flipped-suspended") {
      base = T.muted;
    } else if (cls === "counterfactual") {
      base = T.dark ? T.accent : "#a13528";
    } else if (cls === "gate") {
      base = T.dark ? T.highlight : T.trim;
    } else {
      base = T.dark ? T.accent4 : "#6a3a7a";
    }

    const stroke = T.adapt(base, "stroke");
    const tint = T.mix(T.panelAlt, base, T.dark ? 0.30 : 0.18);
    const bg = T.mix(T.panel, base, T.dark ? 0.16 : 0.08);
    const text = T.dark ? T.adapt(base, "text") : T.adapt(base, "stroke");
    const onFill = luminance(stroke) < 0.52 ? "#fbf6ea" : "#1f150c";

    if (cls === "canonical") return { stroke, fill: stroke, tint, bg, text, onFill, dash: null, sw: 2.5 };
    if (cls === "flipped-active") return { stroke, fill: stroke, tint, bg, text, onFill, dash: null, sw: 2.8 };
    if (cls === "flipped-suspended") return { stroke: T.muted, fill: T.panel, tint: T.panelAlt, bg: T.panel, text: T.muted, onFill: T.pen, dash: [5, 4], sw: 1.5 };
    if (cls === "counterfactual") return { stroke, fill: T.panel, tint, bg, text, onFill: stroke, dash: [7, 4], sw: 2.1 };
    if (cls === "gate") return { stroke, fill: T.panel, tint, bg, text, onFill: stroke, dash: null, sw: 1.8 };
    return { stroke, fill: T.panel, tint, bg, text, onFill: stroke, dash: [2.2, 3.2], sw: 2.1 };
  }

  function diamondPath(cx, cy, rx, ry) {
    return `M${r2(cx)} ${r2(cy - ry)} L${r2(cx + rx)} ${r2(cy)} L${r2(cx)} ${r2(cy + ry)} L${r2(cx - rx)} ${r2(cy)} Z`;
  }

  function chamferPath(x, y, w, h, ch = 7) {
    const c = Math.max(2, Math.min(ch, w * 0.2, h * 0.25));
    return (
      `M${r2(x + c)} ${r2(y)} H${r2(x + w - c)} L${r2(x + w)} ${r2(y + c)} ` +
      `V${r2(y + h - c)} L${r2(x + w - c)} ${r2(y + h)} H${r2(x + c)} ` +
      `L${r2(x)} ${r2(y + h - c)} V${r2(y + c)} Z`
    );
  }

  // Pure inline vector glyphs (zero Unicode glyph dependencies)
  function drawGateGlyph(scene, cx, cy, r, pal, T, flipped = false, layer = "nodes") {
    scene.path(diamondPath(cx, cy, r + 2.4, r + 2.4), {
      fill: T.paper,
      stroke: "none",
      opacity: 0.9,
      layer,
    });
    scene.path(diamondPath(cx, cy, r, r), {
      fill: flipped ? pal.stroke : pal.bg,
      stroke: pal.stroke,
      sw: flipped ? 2.0 : 1.7,
      layer,
    });
    scene.path(diamondPath(cx, cy, r * 0.66, r * 0.66), {
      fill: "none",
      stroke: flipped ? pal.onFill : pal.stroke,
      sw: 0.85,
      opacity: 0.78,
      layer,
    });
    const fg = flipped ? pal.onFill : pal.stroke;
    if (flipped) {
      // Inverted / flipped twin-arrow exchange mark
      const d = r * 0.34;
      scene.path(
        `M${r2(cx - d)} ${r2(cy - d * 0.55)} H${r2(cx + d)} M${r2(cx + d * 0.45)} ${r2(cy - d)} L${r2(cx + d)} ${r2(cy - d * 0.55)} L${r2(cx + d * 0.45)} ${r2(cy - d * 0.1)}` +
          ` M${r2(cx + d)} ${r2(cy + d * 0.55)} H${r2(cx - d)} M${r2(cx - d * 0.45)} ${r2(cy + d * 0.1)} L${r2(cx - d)} ${r2(cy + d * 0.55)} L${r2(cx - d * 0.45)} ${r2(cy + d)}`,
        { fill: "none", stroke: fg, sw: 1.15, cap: "round", join: "round", layer },
      );
    } else {
      // Crisp fork Y-split icon inside condition diamond
      const s = r * 0.34;
      scene.path(
        `M${r2(cx - s)} ${r2(cy)} H${r2(cx)} L${r2(cx + s)} ${r2(cy - s * 0.85)} M${r2(cx)} ${r2(cy)} L${r2(cx + s)} ${r2(cy + s * 0.85)}`,
        { fill: "none", stroke: fg, sw: 1.25, cap: "round", join: "round", layer },
      );
    }
  }

  function drawTerminalSeal(scene, kind, cx, cy, r, pal, T, layer = "nodes") {
    scene.circle(cx, cy, r + 2, { fill: T.panel, stroke: "none", opacity: 0.92, layer });
    if (kind === "canonical" || kind === "flipped-active") {
      // Filled wax-seal terminal for narrated / active outcome
      scene.circle(cx, cy, r, { fill: pal.stroke, stroke: T.panel, sw: 1.2, layer });
      scene.circle(cx, cy, r * 0.62, { fill: "none", stroke: pal.onFill, sw: 0.9, opacity: 0.85, layer });
      scene.circle(cx, cy, r * 0.25, { fill: pal.onFill, stroke: "none", layer });
    } else if (kind === "convergent") {
      // Double-framed diamond convergence seal
      scene.path(diamondPath(cx, cy, r * 1.12, r * 1.12), { fill: pal.bg, stroke: pal.stroke, sw: 1.5, layer });
      scene.path(diamondPath(cx, cy, r * 0.65, r * 0.65), { fill: pal.stroke, stroke: "none", layer });
    } else if (kind === "counterfactual" || kind === "flipped-suspended") {
      // Unfilled hollow dashed ring for forecast / counterfactual terminal
      scene.circle(cx, cy, r, { fill: T.panel, stroke: pal.stroke, sw: 1.55, dash: [3.2, 2.2], layer });
      scene.circle(cx, cy, r * 0.42, { fill: "none", stroke: pal.stroke, sw: 1.0, layer });
    } else {
      // Split-diamond dotted seal for open / disputed terminal
      scene.path(diamondPath(cx, cy, r * 1.05, r * 1.05), {
        fill: T.panel,
        stroke: pal.stroke,
        sw: 1.45,
        dash: [2, 2],
        layer,
      });
      scene.path(`M${r2(cx)} ${r2(cy - r * 0.55)} V${r2(cy + r * 0.55)}`, {
        stroke: pal.stroke,
        sw: 1.1,
        layer,
      });
    }
  }

  function drawEvidencePip(scene, evidence, cx, cy, r, col, T, layer = "nodes") {
    const ev = String(evidence || "primary").toLowerCase();
    if (ev === "primary") {
      scene.circle(cx, cy, r, { fill: col, stroke: "none", layer });
    } else if (ev === "inferred" || ev === "secondary") {
      scene.circle(cx, cy, r, { fill: T.panel, stroke: col, sw: 1.15, layer });
      scene.path(`M${r2(cx)} ${r2(cy - r)} A${r2(r)} ${r2(r)} 0 0 1 ${r2(cx)} ${r2(cy + r)} Z`, {
        fill: col,
        stroke: "none",
        layer,
      });
    } else {
      // Disputed X-ring
      scene.circle(cx, cy, r, { fill: T.panel, stroke: col, sw: 1.15, dash: [1.8, 1.5], layer });
      const d = r * 0.55;
      scene.path(`M${r2(cx - d)} ${r2(cy - d)}L${r2(cx + d)} ${r2(cy + d)}M${r2(cx + d)} ${r2(cy - d)}L${r2(cx - d)} ${r2(cy + d)}`, {
        stroke: col,
        sw: 1.0,
        layer,
      });
    }
  }

  function drawOpenArrow(scene, x, y, angleRad, len, halfW, stroke, sw, layer = "links") {
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);
    const bx = x - cos * len;
    const by = y - sin * len;
    const lx = bx - sin * halfW;
    const ly = by + cos * halfW;
    const rx = bx + sin * halfW;
    const ry = by - cos * halfW;
    scene.path(`M${r2(lx)} ${r2(ly)} L${r2(x)} ${r2(y)} L${r2(rx)} ${r2(ry)}`, {
      fill: "none",
      stroke,
      sw,
      cap: "round",
      join: "round",
      layer,
    });
  }

  function buildForks(scene, spec, c, geo, data, dvArg = null) {
    const T = theme(c || {});
    const s = spec || {};
    const dv = unwrapDv(dvArg);

    const rawStates = Array.isArray(s.states) ? s.states : Array.isArray(s.nodes) ? s.nodes : [];
    const rawTransitions = Array.isArray(s.transitions)
      ? s.transitions
      : Array.isArray(s.branches)
        ? s.branches
        : Array.isArray(s.edges)
          ? s.edges
          : [];
    const rawGates = Array.isArray(s.gates) ? s.gates : Array.isArray(s.pivots) ? s.pivots : [];
    const customStages = Array.isArray(s.stages) ? s.stages : [];

    // Header chrome
    const hdr = s.header || {};
    const workTitle = hdr.title || data?.name || (s.work ? `${s.work} — Condition & Outcome Fork Tree` : "Counterfactual & Condition Fork Tree");
    const subtitle =
      hdr.subtitle ||
      geo?.subtitle ||
      s.summary ||
      "Branching condition gates separating asserted outcomes from counterfactual forecasts and disputed paths";
    const kicker = hdr.kicker || geo?.kicker || "MYTHOGRAPH · CONDITION FORK TREE";
    const edition = hdr.edition || geo?.edition || s.edition || "";
    const anchorsStr = Array.isArray(s.anchors) && s.anchors.length ? `Anchors: ${s.anchors.join(" · ")}` : "";
    const chrome = drawPlateChrome(scene, c, {
      kicker,
      title: workTitle,
      subtitle,
      edition,
      footerLeft: hdr.footerLeft || anchorsStr || "Solid = Asserted/Enacted · Dashed = Counterfactual/Predicted · Dotted = Disputed/Open",
      footerRight: hdr.footerRight || (s.work ? `${s.work} · Fork Grammar` : "Fork Grammar"),
    });

    if (!rawStates.length) {
      scene.text("No states defined for condition fork tree.", (chrome.leftX + chrome.rightX) * 0.5, (chrome.topY + chrome.bottomY) * 0.5, {
        size: 14,
        italic: true,
        fill: T.muted,
        anchor: "middle",
        layer: "labels",
      });
      scene.setMeta({ dynamicActive: false, readout: null, geometry: { kind: "flow", archetype: "flow", grammar: "forks" } });
      return;
    }

    // Build normalized states and transitions
    const states = rawStates.map((st, idx) => ({
      id: String(st.id || `s-${idx}`),
      label: String(st.label || st.name || st.title || st.id || `State ${idx + 1}`),
      subtitle: st.subtitle ? String(st.subtitle) : "",
      scope: String(st.scope || st.account || "narrated"),
      kind: st.kind ? String(st.kind).toLowerCase() : "",
      status: st.status ? String(st.status).toLowerCase() : "",
      explicitStage: Number.isFinite(st.stage) ? Math.max(0, Math.round(st.stage)) : null,
      locator: st.locator ? String(st.locator) : "",
      evidence: String(st.evidence || "primary"),
      note: st.note ? String(st.note) : "",
      color: st.color || null,
      terminal: st.terminal === true,
      idx,
    }));

    const stateById = new Map(states.map((st) => [st.id, st]));
    const gateByStateId = new Map();
    for (const g of rawGates) {
      if (g?.stateId) gateByStateId.set(String(g.stateId), g);
    }

    const transitions = [];
    for (let i = 0; i < rawTransitions.length; i++) {
      const tr = rawTransitions[i];
      if (!tr) continue;
      const from = String(tr.from ?? "");
      const to = String(tr.to ?? "");
      if (!stateById.has(from) || !stateById.has(to)) continue;
      const clsInfo = classifyBranchMode(tr.mode || tr.branchType || tr.status || (tr.evidence === "disputed" ? "disputed" : "enacted"));
      transitions.push({
        id: String(tr.id || `tr-${i}`),
        from,
        to,
        event: String(tr.event || tr.label || "Transition"),
        guard: String(tr.guard || tr.condition || tr.assumption || ""),
        witness: String(tr.witness || tr.account || "Narrator"),
        evidence: String(tr.evidence || "primary"),
        locator: tr.locator ? String(tr.locator) : "",
        note: tr.note ? String(tr.note) : "",
        color: tr.color || null,
        cls: clsInfo.cls,
        rawMode: clsInfo.mode,
        modeLabel: clsInfo.label,
        shortLabel: clsInfo.shortLabel,
        idx: i,
        isLoopback: false,
      });
    }

    const outAll = new Map(states.map((st) => [st.id, []]));
    const inAll = new Map(states.map((st) => [st.id, []]));
    for (const tr of transitions) {
      outAll.get(tr.from).push(tr);
      inAll.get(tr.to).push(tr);
    }

    // Root identification
    const startId = s.start && stateById.has(String(s.start)) ? String(s.start) : null;
    const roots = [];
    if (startId) roots.push(startId);
    for (const st of states) {
      if (inAll.get(st.id).length === 0 && !roots.includes(st.id)) roots.push(st.id);
    }
    if (!roots.length) roots.push(states[0].id);

    // Cycle-safe DFS to classify back-edges (loopbacks)
    const dfsColor = new Map(); // 0=unvisited, 1=visiting, 2=done
    function markCycles(uid) {
      dfsColor.set(uid, 1);
      for (const tr of outAll.get(uid) || []) {
        const cState = dfsColor.get(tr.to) || 0;
        if (cState === 1 || tr.to === uid) {
          tr.isLoopback = true;
        } else if (cState === 0) {
          markCycles(tr.to);
        }
      }
      dfsColor.set(uid, 2);
    }
    for (const rId of roots) {
      if (!dfsColor.get(rId)) markCycles(rId);
    }
    for (const st of states) {
      if (!dfsColor.get(st.id)) markCycles(st.id);
    }

    const fwdOut = new Map(states.map((st) => [st.id, []]));
    const fwdIn = new Map(states.map((st) => [st.id, []]));
    for (const tr of transitions) {
      if (!tr.isLoopback) {
        fwdOut.get(tr.from).push(tr);
        fwdIn.get(tr.to).push(tr);
      }
    }

    // Longest-path DAG layering (respecting explicit stage overrides)
    const layerOf = new Map();
    const indeg = new Map(states.map((st) => [st.id, fwdIn.get(st.id).length]));
    const queue = [];
    for (const rId of roots) {
      layerOf.set(rId, stateById.get(rId).explicitStage ?? 0);
      if (indeg.get(rId) === 0) queue.push(rId);
    }
    for (const st of states) {
      if (indeg.get(st.id) === 0 && !queue.includes(st.id)) {
        layerOf.set(st.id, st.explicitStage ?? 0);
        queue.push(st.id);
      }
    }
    let qi = 0;
    while (qi < queue.length) {
      const uid = queue[qi++];
      const uLayer = layerOf.get(uid) ?? 0;
      for (const tr of fwdOut.get(uid) || []) {
        const v = stateById.get(tr.to);
        const cand = v.explicitStage ?? uLayer + 1;
        layerOf.set(tr.to, Math.max(layerOf.get(tr.to) ?? 0, cand));
        indeg.set(tr.to, indeg.get(tr.to) - 1);
        if (indeg.get(tr.to) === 0) queue.push(tr.to);
      }
    }
    for (const st of states) {
      if (!layerOf.has(st.id)) layerOf.set(st.id, st.explicitStage ?? 0);
    }
    // Any forward edge whose target ended up at <= source layer due to explicitStage becomes loopback
    for (const tr of transitions) {
      if (!tr.isLoopback && (layerOf.get(tr.to) ?? 0) <= (layerOf.get(tr.from) ?? 0)) {
        tr.isLoopback = true;
      }
    }

    let maxLayer = 0;
    for (const st of states) {
      st.layer = layerOf.get(st.id) ?? 0;
      if (st.layer > maxLayer) maxLayer = st.layer;
    }

    // Annotate node structural roles and dominant incoming branch class
    for (const st of states) {
      const ins = fwdIn.get(st.id) || [];
      const outs = fwdOut.get(st.id) || [];
      st.isRoot = roots.includes(st.id);
      st.isPivot = outs.length >= 2 || gateByStateId.has(st.id) || st.kind === "pivot" || st.kind === "gate";
      st.isConvergent = ins.length >= 2 || st.kind === "convergent";
      st.isTerminal = st.terminal || outs.length === 0;

      if (st.isRoot) {
        st.domClass = "canonical";
      } else if (ins.some((e) => e.cls === "canonical")) {
        st.domClass = "canonical";
      } else if (ins.some((e) => e.cls === "counterfactual")) {
        st.domClass = "counterfactual";
      } else if (ins.some((e) => e.cls === "disputed")) {
        st.domClass = "disputed";
      } else {
        const sc = st.scope.toLowerCase();
        st.domClass = /oracle|vision|forecast|dream|hypo/.test(sc) ? "counterfactual" : "canonical";
      }
    }

    // Dynamic state resolution
    const rawMode = dv?.mode ? String(dv.mode).toLowerCase().trim() : null;
    const dynMode =
      !rawMode || rawMode === "all" || rawMode === "default"
        ? null
        : rawMode === "enacted" || rawMode === "canonical"
          ? "canonical-only"
          : rawMode === "predicted" || rawMode === "hypothetical"
            ? "counterfactual"
            : rawMode === "flip"
              ? "flip-assumption"
              : rawMode;
    const dynLens = dv?.lens && dv.lens !== "all" ? String(dv.lens).trim() : null;
    const dynFocusId = dv?.focusId && dv.focusId !== "all" ? String(dv.focusId).trim() : null;
    const dynFilterIds = Array.isArray(dv?.filterIds) ? dv.filterIds.map(String).filter((x) => x && x !== "all") : [];
    const dynStep = dv?.step !== undefined && dv?.step !== null && Number.isFinite(Number(dv.step))
      ? clamp(Math.round(Number(dv.step)), 0, maxLayer)
      : null;
    const isDynamic = Boolean(dynMode || dynLens || dynFocusId || dynFilterIds.length || dynStep !== null);
    const isFlipped = dynMode === "flip-assumption";

    // Determine effective branch classes (accounting for flip-assumption!)
    const flippedGateIds = new Set();
    if (isFlipped) {
      // If a pivot or transition is focused, flip its pivot; otherwise flip all pivots that have a counterfactual branch
      if (dynFocusId && stateById.has(dynFocusId) && stateById.get(dynFocusId).isPivot) {
        flippedGateIds.add(dynFocusId);
      } else if (dynFocusId) {
        const focTr = transitions.find((t) => t.id === dynFocusId || `gate:${t.from}` === dynFocusId);
        if (focTr) flippedGateIds.add(focTr.from);
      }
      if (!flippedGateIds.size) {
        for (const st of states) {
          const outs = outAll.get(st.id) || [];
          if (outs.some((e) => e.cls === "counterfactual" || e.cls === "disputed") && outs.some((e) => e.cls === "canonical")) {
            flippedGateIds.add(st.id);
          }
        }
        if (!flippedGateIds.size) {
          for (const st of states) {
            if (st.isPivot) flippedGateIds.add(st.id);
          }
        }
      }
    }

    // Compute flip-promoted & flip-suspended state reachability
    const flipPromotedStates = new Set();
    const flipSuspendedStates = new Set();
    for (const tr of transitions) {
      if (isFlipped && flippedGateIds.has(tr.from)) {
        if (tr.cls === "counterfactual" || tr.cls === "disputed") {
          tr.effectiveCls = "flipped-active";
          tr.effectiveLabel = "SUPPOSED ACTIVE";
        } else if (tr.cls === "canonical") {
          tr.effectiveCls = "flipped-suspended";
          tr.effectiveLabel = "SUSPENDED";
        } else {
          tr.effectiveCls = tr.cls;
          tr.effectiveLabel = tr.modeLabel;
        }
      } else {
        tr.effectiveCls = tr.cls;
        tr.effectiveLabel = tr.modeLabel;
      }
    }

    if (isFlipped) {
      // BFS downstream from flipped-active edges vs flipped-suspended edges
      const walkFrom = (startEdgeCls, destSet) => {
        const q = [];
        for (const tr of transitions) {
          if (tr.effectiveCls === startEdgeCls) {
            destSet.add(tr.to);
            q.push(tr.to);
          }
        }
        let i = 0;
        while (i < q.length) {
          const u = q[i++];
          for (const tr of fwdOut.get(u) || []) {
            if (!destSet.has(tr.to)) {
              destSet.add(tr.to);
              q.push(tr.to);
            }
          }
        }
      };
      walkFrom("flipped-active", flipPromotedStates);
      walkFrom("flipped-suspended", flipSuspendedStates);
      // Downstream edges of promoted/suspended states inherit their status
      for (const tr of transitions) {
        if (flippedGateIds.has(tr.from)) continue;
        if (flipPromotedStates.has(tr.from) && !flipSuspendedStates.has(tr.from)) {
          tr.effectiveCls = "flipped-active";
          tr.effectiveLabel = "FOLLOWS SUPPOSITION";
        } else if (flipSuspendedStates.has(tr.from) && !flipPromotedStates.has(tr.from)) {
          tr.effectiveCls = "flipped-suspended";
          tr.effectiveLabel = "SUSPENDED";
        }
      }
    }

    // Compute lineage focus set (root -> node -> leaf) when dynFocusId is active
    const focusStateIds = new Set();
    const focusTransIds = new Set();
    let focusTargetLabel = "";
    let focusTransition = null;
    let focusState = null;

    if (dynFocusId) {
      let seedStates = [];
      if (stateById.has(dynFocusId)) {
        focusState = stateById.get(dynFocusId);
        focusTargetLabel = focusState.label;
        seedStates = [focusState.id];
      } else if (dynFocusId.startsWith("gate:") && stateById.has(dynFocusId.slice(5))) {
        focusState = stateById.get(dynFocusId.slice(5));
        focusTargetLabel = `Gate · ${focusState.label}`;
        seedStates = [focusState.id];
      } else {
        const trHit = transitions.find((t) => t.id === dynFocusId);
        if (trHit) {
          focusTransition = trHit;
          focusTargetLabel = trHit.event;
          focusTransIds.add(trHit.id);
          seedStates = [trHit.from, trHit.to];
        }
      }

      if (seedStates.length) {
        // Walk ancestors (backward)
        const upQ = [...seedStates];
        for (const id of seedStates) focusStateIds.add(id);
        let ui = 0;
        while (ui < upQ.length) {
          const cur = upQ[ui++];
          for (const tr of inAll.get(cur) || []) {
            if (tr.isLoopback && cur !== tr.to) continue;
            if (!focusTransition || cur === focusTransition.from || focusStateIds.has(tr.from)) {
              focusTransIds.add(tr.id);
              if (!focusStateIds.has(tr.from)) {
                focusStateIds.add(tr.from);
                upQ.push(tr.from);
              }
            }
          }
        }
        // Walk descendants (forward)
        const downSeed = focusTransition ? [focusTransition.to] : seedStates;
        const dnQ = [...downSeed];
        let di = 0;
        while (di < dnQ.length) {
          const cur = dnQ[di++];
          for (const tr of outAll.get(cur) || []) {
            focusTransIds.add(tr.id);
            if (!focusStateIds.has(tr.to)) {
              focusStateIds.add(tr.to);
              dnQ.push(tr.to);
            }
          }
        }
      }
    }

    // Compute reachable canonical / counterfactual sets for mode filters
    const canonicalStates = new Set(roots);
    const canonicalTrans = new Set();
    {
      const q = [...roots];
      let i = 0;
      while (i < q.length) {
        const u = q[i++];
        for (const tr of outAll.get(u) || []) {
          if (tr.cls === "canonical") {
            canonicalTrans.add(tr.id);
            if (!canonicalStates.has(tr.to)) {
              canonicalStates.add(tr.to);
              q.push(tr.to);
            }
          }
        }
      }
    }

    const counterfactualTrans = new Set();
    const counterfactualStates = new Set();
    for (const tr of transitions) {
      if (tr.cls === "counterfactual" || tr.cls === "disputed") {
        counterfactualTrans.add(tr.id);
        counterfactualStates.add(tr.from);
        counterfactualStates.add(tr.to);
      }
    }
    // Include upstream prefixes of counterfactual forks & downstream consequences
    {
      const upQ = Array.from(counterfactualStates);
      let i = 0;
      while (i < upQ.length) {
        const u = upQ[i++];
        for (const tr of fwdIn.get(u) || []) {
          if (!counterfactualStates.has(tr.from)) {
            counterfactualStates.add(tr.from);
            counterfactualTrans.add(tr.id);
            upQ.push(tr.from);
          }
        }
      }
    }

    // Lens matching helper
    const matchesLens = (item, isTransition) => {
      if (!dynLens && !dynFilterIds.length) return true;
      const targets = new Set([...(dynLens ? [dynLens.toLowerCase()] : []), ...dynFilterIds.map((x) => x.toLowerCase())]);
      if (isTransition) {
        return (
          targets.has(item.cls) ||
          targets.has(item.rawMode) ||
          targets.has(item.witness.toLowerCase()) ||
          targets.has(item.evidence.toLowerCase()) ||
          targets.has(item.id.toLowerCase())
        );
      }
      return (
        targets.has(item.domClass) ||
        targets.has(item.scope.toLowerCase()) ||
        targets.has(item.evidence.toLowerCase()) ||
        targets.has(item.id.toLowerCase()) ||
        (inAll.get(item.id) || []).some((e) => targets.has(e.cls) || targets.has(e.rawMode) || targets.has(e.witness.toLowerCase())) ||
        (outAll.get(item.id) || []).some((e) => targets.has(e.cls) || targets.has(e.rawMode) || targets.has(e.witness.toLowerCase()))
      );
    };

    const stateAlpha = (st) => {
      let a = 1;
      if (dynStep !== null && st.layer > dynStep) a = Math.min(a, 0.22);
      if (dynMode === "canonical-only" && !canonicalStates.has(st.id)) a = Math.min(a, 0.16);
      if (dynMode === "counterfactual" && !counterfactualStates.has(st.id)) a = Math.min(a, 0.18);
      if (isFlipped && flipSuspendedStates.has(st.id) && !flipPromotedStates.has(st.id)) a = Math.min(a, 0.26);
      if (focusStateIds.size && !focusStateIds.has(st.id)) a = Math.min(a, 0.16);
      if (!matchesLens(st, false)) a = Math.min(a, 0.2);
      return a;
    };

    const transAlpha = (tr) => {
      let a = 1;
      const toLayer = stateById.get(tr.to)?.layer ?? 0;
      if (dynStep !== null && toLayer > dynStep) a = Math.min(a, 0.18);
      if (dynMode === "canonical-only" && !canonicalTrans.has(tr.id)) a = Math.min(a, 0.14);
      if (dynMode === "counterfactual" && !counterfactualTrans.has(tr.id)) a = Math.min(a, 0.16);
      if (isFlipped && tr.effectiveCls === "flipped-suspended") a = Math.min(a, 0.26);
      if (focusTransIds.size && !focusTransIds.has(tr.id)) a = Math.min(a, 0.14);
      if (!matchesLens(tr, true)) a = Math.min(a, 0.18);
      return a;
    };

    // Layout geometry
    const mainX = chrome.leftX + 6;
    const dossierW = 324;
    const dossierGap = 12;
    const mainW = chrome.width - dossierW - dossierGap - 12;
    const dossierX = mainX + mainW + dossierGap;
    const topStripY = chrome.topY + 2;
    const topStripH = 28;
    const treeY = topStripY + topStripH + 8;
    const bottomStripH = 66;
    const treeH = chrome.bottomY - treeY - bottomStripH - 10;
    const bottomStripY = treeY + treeH + 8;

    // 1. Top Legend & Branch Mode Key Strip
    scene.rect(mainX, topStripY, mainW, topStripH, {
      rx: 4,
      fill: T.panel,
      stroke: T.border,
      sw: 0.9,
      layer: "bands",
    });

    const keyItems = [
      { kind: "gate", label: "Condition Gate", pal: branchPalette("gate", T) },
      { kind: "canonical", label: "Asserted / Enacted", pal: branchPalette("canonical", T) },
      { kind: "counterfactual", label: "Counterfactual / Forecast", pal: branchPalette("counterfactual", T) },
      { kind: "disputed", label: "Disputed / Open", pal: branchPalette("disputed", T) },
      { kind: "convergent", label: "Convergent Outcome", pal: branchPalette("canonical", T) },
    ];
    let kx = mainX + 12;
    const ky = topStripY + topStripH * 0.5;
    for (const ki of keyItems) {
      if (ki.kind === "gate") {
        drawGateGlyph(scene, kx + 7, ky, 6.2, ki.pal, T, false, "legend");
        kx += 18;
      } else if (ki.kind === "convergent") {
        drawTerminalSeal(scene, "convergent", kx + 7, ky, 5.5, ki.pal, T, "legend");
        kx += 18;
      } else {
        scene.line(kx, ky, kx + 22, ky, {
          stroke: ki.pal.stroke,
          sw: ki.kind === "canonical" ? 2.4 : 1.9,
          dash: ki.pal.dash || undefined,
          cap: "round",
          layer: "legend",
        });
        if (ki.kind === "canonical") {
          scene.circle(kx + 22, ky, 3.0, { fill: ki.pal.stroke, stroke: "none", layer: "legend" });
        } else if (ki.kind === "counterfactual") {
          scene.circle(kx + 22, ky, 3.2, { fill: T.panel, stroke: ki.pal.stroke, sw: 1.3, layer: "legend" });
        } else {
          scene.path(diamondPath(kx + 22, ky, 3.4, 3.4), { fill: T.panel, stroke: ki.pal.stroke, sw: 1.2, layer: "legend" });
        }
        kx += 29;
      }
      scene.text(ki.label, kx, ky + 3.2, {
        size: 8.6,
        weight: 700,
        fill: T.pen,
        anchor: "start",
        layer: "legend",
      });
      kx += measureW(ki.label, 8.6) + 15;
    }

    if (isDynamic) {
      const modeTag = isFlipped
        ? "SUPPOSITION FLIPPED"
        : dynMode === "canonical-only"
          ? "CANONICAL ONLY"
          : dynMode === "counterfactual"
            ? "COUNTERFACTUAL LENS"
            : dynStep !== null
              ? `STAGE ${romanNum(dynStep + 1)} / ${romanNum(maxLayer + 1)}`
              : dynFocusId
                ? "LINEAGE ISOLATED"
                : `LENS: ${(dynLens || dynFilterIds[0] || "").toUpperCase()}`;
      const tagCol = isFlipped ? branchPalette("flipped-active", T).stroke : T.ink ? T.pen : T.highlight;
      scene.badge(modeTag, mainX + mainW - 8, ky, {
        anchor: "end",
        size: 8.1,
        bg: T.mix(T.panel, tagCol, T.ink ? 0.08 : 0.16),
        border: tagCol,
        color: T.ink ? T.pen : tagCol,
        layer: "hud",
      });
    }

    // 2. Main Fork Tree Frame & Stage Columns
    scene.rect(mainX, treeY, mainW, treeH, {
      rx: 5,
      fill: T.panel,
      stroke: T.border,
      sw: 1.0,
      layer: "bands",
    });

    const numCols = Math.max(1, maxLayer + 1);
    const stageHdrH = 30;
    const innerY = treeY + stageHdrH;
    const innerH = treeH - stageHdrH - 12;
    const colW = mainW / numCols;

    // Organize nodes per layer with counterfactual branches smoothly separated from canonical spine
    const layers = Array.from({ length: numCols }, () => []);
    for (const st of states) layers[st.layer].push(st);

    const nodeOrderScore = (st) => {
      if (st.domClass === "counterfactual") return 0; // upper counterfactual corridor
      if (st.domClass === "canonical") return 1; // middle-lower canonical spine
      return 2; // lower disputed corridor
    };
    const prevYRank = new Map();
    for (let li = 0; li < numCols; li++) {
      const col = layers[li];
      col.sort((a, b) => {
        const sa = nodeOrderScore(a);
        const sb = nodeOrderScore(b);
        if (sa !== sb) return sa - sb;
        // Barycenter of incoming parents
        const bc = (st) => {
          const ins = fwdIn.get(st.id) || [];
          if (!ins.length) return st.idx;
          return ins.reduce((acc, e) => acc + (prevYRank.get(e.from) ?? 0), 0) / ins.length;
        };
        const d = bc(a) - bc(b);
        return Math.abs(d) > 0.01 ? d : a.idx - b.idx;
      });
      col.forEach((st, idx) => prevYRank.set(st.id, idx));
    }

    // Draw stage column bands & headers
    const stageMetaList = [];
    const defaultStageNames = (li) => {
      if (li === 0) return "Initial Condition";
      if (li === numCols - 1) return "Terminal Outcome";
      if (li === 1) return "Branch Divergence";
      return `Consequence ${romanNum(li)}`;
    };

    for (let li = 0; li < numCols; li++) {
      const cx0 = mainX + li * colW;
      const cxMid = cx0 + colW * 0.5;
      const stInfo = customStages[li] || {};
      const stTitle = stInfo.label || defaultStageNames(li);
      const isActiveStage = dynStep !== null && dynStep === li;

      if (li % 2 === 1) {
        scene.rect(cx0, innerY, colW, innerH + 12, {
          fill: T.panelAlt,
          fillOp: T.ink ? 0.35 : 0.36,
          stroke: "none",
          layer: "grid",
        });
      }
      if (isActiveStage) {
        scene.rect(cx0 + 1, treeY + 1, colW - 2, treeH - 2, {
          fill: T.ink ? T.pen : T.highlight,
          fillOp: T.ink ? 0.05 : 0.09,
          stroke: "none",
          layer: "grid",
        });
      }
      if (li > 0) {
        scene.line(cx0, treeY + 4, cx0, treeY + treeH - 4, {
          stroke: T.grid,
          sw: 0.75,
          dash: [3, 4],
          opacity: 0.55,
          layer: "grid",
        });
      }

      // Stage header bar
      scene.line(cx0, innerY, cx0 + colW, innerY, {
        stroke: T.border,
        sw: 0.85,
        opacity: 0.75,
        layer: "grid",
      });
      const headLbl = `${romanNum(li + 1)} · ${stTitle.toUpperCase()}`;
      const fHead = fitCal(headLbl, colW - 18, 8.8, 7.2, { ls: 1.1 });
      scene.text(fHead.text, cxMid, treeY + 19.5, {
        size: fHead.size,
        ls: 1.1,
        weight: 700,
        fill: isActiveStage ? (T.ink ? T.pen : T.highlight) : T.trim,
        anchor: "middle",
        layer: "titles",
      });

      stageMetaList.push({
        id: stInfo.id || `stage-${li}`,
        idx: li,
        x: r2(cxMid),
        place: stTitle,
        date: `Stage ${romanNum(li + 1)}`,
      });
    }

    // Compute State Card boxes
    const cardW = clamp(colW * (numCols <= 3 ? 0.62 : 0.68), 128, 224);
    const hasLoopbacks = transitions.some((t) => t.isLoopback);
    const usableH = innerH - (hasLoopbacks ? 46 : 16);
    const boxById = new Map();

    for (let li = 0; li < numCols; li++) {
      const col = layers[li];
      const n = col.length;
      const cx0 = mainX + li * colW;
      // Bias cards slightly left in non-final columns so condition gates & guard labels sit comfortably to the right
      const cardX = li < numCols - 1
        ? r2(cx0 + Math.max(12, (colW - cardW) * 0.24))
        : r2(cx0 + (colW - cardW) * 0.5);
      const maxCardH = n <= 1 ? 104 : n === 2 ? 100 : clamp((usableH - (n - 1) * 26) / n, 64, 92);
      const gapY = n <= 1 ? 0 : Math.min(82, Math.max(22, (usableH - n * maxCardH) / (n + 1)));
      const totalH = n * maxCardH + Math.max(0, n - 1) * gapY;
      const startY = innerY + Math.max(18, (usableH - totalH) * 0.5);

      col.forEach((st, idx) => {
        const y = r2(startY + idx * (maxCardH + gapY));
        boxById.set(st.id, {
          x: cardX,
          y,
          w: r2(cardW),
          h: r2(maxCardH),
          cx: r2(cardX + cardW * 0.5),
          cy: r2(y + maxCardH * 0.5),
          rightX: r2(cardX + cardW),
        });
      });
    }

    // Place Condition Gates beside every pivot (or state with guarded outgoing edges)
    const gateById = new Map();
    for (const st of states) {
      const outs = fwdOut.get(st.id) || [];
      if (!outs.length) continue;
      const needsGate = st.isPivot || outs.some((e) => e.guard);
      if (!needsGate) continue;
      const b = boxById.get(st.id);
      const nextXs = outs.map((e) => boxById.get(e.to)?.x ?? b.rightX + 90);
      const minNextX = Math.min(...nextXs);
      const spanX = Math.max(36, minNextX - b.rightX);
      const gx = r2(b.rightX + Math.min(34, spanX * 0.24));
      const gy = b.cy;
      const customGate = gateByStateId.get(st.id);
      gateById.set(st.id, {
        id: `gate:${st.id}`,
        stateId: st.id,
        x: gx,
        y: gy,
        r: outs.length >= 2 ? 12.5 : 9.5,
        isFork: outs.length >= 2,
        flipped: isFlipped && flippedGateIds.has(st.id),
        label: customGate?.label || (outs.length >= 2 ? "Condition Gate" : "Guard"),
        condition: customGate?.condition || outs.map((e) => e.guard).filter(Boolean).join(" / "),
        note: customGate?.note || "",
      });
    }

    // 3. Render Forward Branch Corridors & Guard Callout Pills
    const placedGuardBoxes = [];
    const overlapsBox = (x, y, w, h) =>
      placedGuardBoxes.some((b) => x < b.x + b.w + 4 && x + w + 4 > b.x && y < b.y + b.h + 3 && y + h + 3 > b.y);

    for (const tr of transitions) {
      if (tr.isLoopback) continue;
      const bFrom = boxById.get(tr.from);
      const bTo = boxById.get(tr.to);
      if (!bFrom || !bTo) continue;

      const gate = gateById.get(tr.from);
      const pal = branchPalette(tr.effectiveCls, T, tr.color);
      const alpha = transAlpha(tr);

      // Determine start port (from diamond gate if present, else right edge of source card)
      const sx = gate ? r2(gate.x + gate.r + 1) : bFrom.rightX;
      const sy = gate ? gate.y : bFrom.cy;
      const tx = r2(bTo.x - 2);
      const ty = bTo.cy;

      // Offset entry Y slightly if target is convergent (in-degree >= 2)
      const targetIns = fwdIn.get(tr.to) || [];
      let adjTy = ty;
      if (targetIns.length >= 2) {
        const idxIn = targetIns.indexOf(tr);
        const spread = Math.min(26, bTo.h * 0.42);
        adjTy = r2(ty - spread * 0.5 + (idxIn / Math.max(1, targetIns.length - 1)) * spread);
      }

      const dx = Math.max(24, tx - sx);
      const cp1x = r2(sx + dx * 0.46);
      const cp2x = r2(tx - dx * 0.44);
      const dPath = `M${sx} ${sy} C${cp1x} ${sy}, ${cp2x} ${adjTy}, ${tx} ${adjTy}`;

      scene.withAlpha(alpha, () => {
        // Paper halo under corridor
        scene.path(dPath, {
          fill: "none",
          stroke: T.paper,
          sw: pal.sw + 3.2,
          opacity: 0.78,
          layer: "links",
        });

        // Double rail sheen for flipped-active or canonical primary corridors
        if (tr.effectiveCls === "flipped-active") {
          scene.path(dPath, {
            fill: "none",
            stroke: pal.stroke,
            sw: pal.sw + 3.8,
            opacity: T.ink ? 0.14 : 0.24,
            layer: "links",
          });
        }

        scene.path(dPath, {
          fill: "none",
          stroke: pal.stroke,
          sw: pal.sw,
          dash: pal.dash || undefined,
          cap: "round",
          layer: "links",
        });

        // Endpoint directional marker (solid arrow for canonical/flipped-active, open chevron for counterfactual, diamond for disputed)
        if (tr.effectiveCls === "canonical" || tr.effectiveCls === "flipped-active") {
          scene.arrow(tx, adjTy, 0, { fill: pal.stroke, len: 8.5, halfW: 3.8, layer: "links" });
        } else if (tr.effectiveCls === "counterfactual" || tr.effectiveCls === "flipped-suspended") {
          drawOpenArrow(scene, tx, adjTy, 0, 8.2, 4.0, pal.stroke, 1.85, "links");
        } else {
          drawOpenArrow(scene, tx, adjTy, 0, 7.2, 3.6, pal.stroke, 1.7, "links");
          const mx = r2((sx + tx) * 0.5);
          const my = r2((sy + adjTy) * 0.5);
          scene.path(diamondPath(mx, my, 4.2, 4.2), {
            fill: T.panel,
            stroke: pal.stroke,
            sw: 1.35,
            layer: "links",
          });
        }

        // Guard / Condition pill beside the split
        const guardText = tr.guard || tr.event;
        const maxPillW = clamp(dx - 14, 96, 178);
        const pillLines = wrapCal(guardText, maxPillW - 14, 8.2, { maxLines: 2, italic: true });
        const badgeLbl = tr.effectiveLabel;
        const pillW = r2(
          clamp(
            Math.max(
              measureW(badgeLbl, 7.2, { ls: 0.7 }) + 22,
              ...pillLines.map((ln) => measureW(ln, 8.2, { italic: true }) + 16),
            ),
            84,
            maxPillW,
          ),
        );
        const pillH = r2(16 + pillLines.length * 10.6);

        // Anchor pill along corridor midpoint (t=0.52 along cubic Bezier)
        const t = 0.52;
        const mt = 1 - t;
        const bxMid = mt * mt * mt * sx + 3 * mt * mt * t * cp1x + 3 * mt * t * t * cp2x + t * t * t * tx;
        const byMid = mt * mt * mt * sy + 3 * mt * mt * t * sy + 3 * mt * t * t * adjTy + t * t * t * adjTy;

        let px = r2(clamp(bxMid - pillW * 0.5, mainX + 8, mainX + mainW - pillW - 8));
        // Push upper branches' labels slightly above and lower branches' labels slightly below
        const preferAbove = adjTy <= sy;
        let py = r2(preferAbove ? byMid - pillH - 6 : byMid + 7);
        py = r2(clamp(py, innerY + 6, treeY + treeH - pillH - 8));

        // Simple vertical de-overlapper against previously placed guard pills & cards
        const hitsCard = (x, y, w, h) => {
          for (const cb of boxById.values()) {
            if (x < cb.x + cb.w + 3 && x + w + 3 > cb.x && y < cb.y + cb.h + 3 && y + h + 3 > cb.y) return true;
          }
          return false;
        };
        let tries = 0;
        while ((overlapsBox(px, py, pillW, pillH) || hitsCard(px, py, pillW, pillH)) && tries < 10) {
          tries++;
          const stepY = (tries % 2 === 1 ? -1 : 1) * Math.ceil(tries / 2) * 14;
          const candY = r2(clamp(py + stepY, innerY + 6, treeY + treeH - pillH - 8));
          if (!overlapsBox(px, candY, pillW, pillH) && !hitsCard(px, candY, pillW, pillH)) {
            py = candY;
            break;
          }
        }
        placedGuardBoxes.push({ x: px, y: py, w: pillW, h: pillH });

        // Fine leader tick from corridor midpoint to pill
        const anchorY = py + pillH < byMid ? py + pillH : py > byMid ? py : byMid;
        scene.line(r2(bxMid), r2(byMid), r2(clamp(bxMid, px + 6, px + pillW - 6)), r2(anchorY), {
          stroke: pal.stroke,
          sw: 0.75,
          opacity: 0.65,
          layer: "annotations",
        });

        scene.rect(px, py, pillW, pillH, {
          rx: 3.5,
          fill: T.panel,
          fillOp: 0.96,
          stroke: pal.stroke,
          sw: tr.effectiveCls === "flipped-active" ? 1.45 : 0.95,
          dash: tr.effectiveCls === "counterfactual" ? [4, 2.5] : tr.effectiveCls === "disputed" ? [1.8, 2.2] : undefined,
          layer: "annotations",
        });
        // Top micro-ribbon inside guard pill
        scene.rect(px, py, pillW, 13.2, {
          rx: 3,
          fill: pal.tint,
          stroke: "none",
          layer: "annotations",
        });
        scene.text(badgeLbl, px + 6, py + 9.4, {
          size: 7.0,
          weight: 700,
          ls: 0.65,
          fill: pal.text,
          anchor: "start",
          layer: "annotations",
        });
        drawEvidencePip(scene, tr.evidence, px + pillW - 7.5, py + 6.6, 2.6, pal.stroke, T, "annotations");

        pillLines.forEach((ln, li) => {
          scene.text(ln, px + 6, py + 22.8 + li * 10.4, {
            size: 8.1,
            italic: true,
            weight: 600,
            fill: T.pen,
            anchor: "start",
            layer: "annotations",
          });
        });

        scene.hit({
          id: tr.id,
          x: px,
          y: py,
          w: pillW,
          h: pillH,
          rx: 3.5,
          title: tr.event,
          subtitle: `${tr.modeLabel} · ${tr.witness}${tr.locator ? " · " + tr.locator : ""}`,
          badges: [tr.effectiveLabel, tr.evidence.toUpperCase()],
          note: [tr.guard ? `Guard: ${tr.guard}` : "", tr.note].filter(Boolean).join(" — "),
          color: pal.stroke,
          relatedIds: [tr.from, tr.to, ...(gate ? [gate.id] : [])],
          meta: { kind: "transition", from: tr.from, to: tr.to, mode: tr.rawMode },
        });
      });
    }

    // 4. Render Loopback Return Arcs (cycle-safe!)
    let loopIdx = 0;
    for (const tr of transitions) {
      if (!tr.isLoopback) continue;
      const bFrom = boxById.get(tr.from);
      const bTo = boxById.get(tr.to);
      if (!bFrom || !bTo) continue;
      const pal = branchPalette(tr.effectiveCls, T, tr.color);
      const alpha = transAlpha(tr);
      const arcY = r2(treeY + treeH - 18 - loopIdx * 16);
      loopIdx++;
      const sx = bFrom.cx;
      const sy = r2(bFrom.y + bFrom.h);
      const tx = bTo.cx;
      const ty = r2(bTo.y + bTo.h);
      const dLoop = `M${sx} ${sy} C${sx} ${arcY}, ${tx} ${arcY}, ${tx} ${ty + 3}`;

      scene.withAlpha(alpha, () => {
        scene.path(dLoop, { fill: "none", stroke: T.paper, sw: 4.0, opacity: 0.75, layer: "links" });
        scene.path(dLoop, {
          fill: "none",
          stroke: pal.stroke,
          sw: 1.85,
          dash: [5, 3],
          layer: "links",
        });
        scene.arrow(tx, ty + 2, -Math.PI * 0.5, { fill: pal.stroke, len: 7.5, halfW: 3.5, layer: "links" });
        const lx = r2((sx + tx) * 0.5);
        const ly = r2(arcY - 5);
        const lbl = `LOOPBACK · ${tr.guard || tr.event}`;
        const fL = fitCal(lbl, 190, 7.6, 6.8, { italic: true });
        const b = scene.badge(fL.text, lx, ly, {
          size: fL.size,
          italic: true,
          bg: T.panel,
          border: pal.stroke,
          color: pal.text,
          layer: "annotations",
        });
        scene.hit({
          id: tr.id,
          x: b.x,
          y: b.y,
          w: b.w,
          h: b.h,
          rx: 4,
          title: `Loopback: ${tr.event}`,
          subtitle: `${tr.modeLabel} · ${tr.witness}`,
          badges: ["LOOPBACK", tr.effectiveLabel],
          note: tr.guard || tr.note,
          color: pal.stroke,
          relatedIds: [tr.from, tr.to],
        });
      });
    }

    // 5. Render Diamond Condition Gates
    for (const gate of gateById.values()) {
      const st = stateById.get(gate.stateId);
      const bFrom = boxById.get(gate.stateId);
      const pal = gate.flipped ? branchPalette("flipped-active", T) : branchPalette("gate", T);
      const a = stateAlpha(st);
      scene.withAlpha(a, () => {
        if (bFrom) {
          scene.line(bFrom.rightX, bFrom.cy, gate.x - gate.r, gate.y, {
            stroke: pal.stroke,
            sw: 1.75,
            layer: "links",
          });
        }
        drawGateGlyph(scene, gate.x, gate.y, gate.r, pal, T, gate.flipped, "nodes");
        scene.hit({
          id: gate.id,
          shape: "circle",
          cx: gate.x,
          cy: gate.y,
          r: gate.r + 3,
          title: `${gate.label}: ${st.label}`,
          subtitle: gate.flipped ? "Supposition Flipped — Counterfactual Active" : "Branching Condition Gate",
          badges: [gate.flipped ? "FLIPPED" : "CONDITION GATE"],
          note: gate.condition || gate.note || "Click to inspect branch lineage or flip assumption.",
          color: pal.stroke,
          relatedIds: [st.id, ...(fwdOut.get(st.id) || []).map((e) => e.id)],
        });
      });
    }

    // 6. Render State & Outcome Cards
    for (const st of states) {
      const b = boxById.get(st.id);
      if (!b) continue;
      let effCls = st.domClass;
      if (isFlipped) {
        if (flipPromotedStates.has(st.id)) effCls = "flipped-active";
        else if (flipSuspendedStates.has(st.id) && !st.isRoot) effCls = "flipped-suspended";
      }
      const pal = branchPalette(effCls, T, st.color);
      const a = stateAlpha(st);
      const isFocused = dynFocusId === st.id;

      scene.withAlpha(a, () => {
        // Subtle archival shadow (non-Ink)
        if (!T.ink) {
          scene.rect(b.x + 2.5, b.y + 3, b.w, b.h, {
            rx: 4.5,
            fill: T.fade,
            fillOp: T.dark ? 0.36 : 0.14,
            stroke: "none",
            layer: "nodes",
          });
        }

        // Card chassis (double engraved chamfered frame for Convergent Outcomes!)
        if (st.isConvergent) {
          scene.path(chamferPath(b.x - 3, b.y - 3, b.w + 6, b.h + 6, 8), {
            fill: "none",
            stroke: pal.stroke,
            sw: 1.0,
            opacity: 0.72,
            layer: "nodes",
          });
          scene.path(chamferPath(b.x, b.y, b.w, b.h, 6), {
            fill: pal.bg,
            stroke: pal.stroke,
            sw: isFocused ? 2.4 : 1.75,
            layer: "nodes",
          });
        } else {
          scene.rect(b.x, b.y, b.w, b.h, {
            rx: 4.5,
            fill: pal.bg,
            stroke: pal.stroke,
            sw: isFocused ? 2.5 : st.isRoot ? 1.9 : 1.45,
            dash: effCls === "counterfactual" || effCls === "flipped-suspended" ? [6, 3.2] : effCls === "disputed" ? [2.2, 2.8] : undefined,
            layer: "nodes",
          });
        }

        // Focused glow halo
        if (isFocused) {
          scene.rect(b.x - 3.5, b.y - 3.5, b.w + 7, b.h + 7, {
            rx: 6,
            fill: "none",
            stroke: T.ink ? T.pen : T.highlight,
            sw: 1.6,
            layer: "hud",
          });
        }

        // Left semantic bar
        scene.rect(b.x, b.y, 4.5, b.h, {
          rx: 2,
          fill: pal.stroke,
          stroke: "none",
          layer: "nodes",
        });

        // Header ribbon inside card
        const hdrH = 17.5;
        scene.rect(b.x + 4.5, b.y + 0.8, b.w - 5.5, hdrH, {
          fill: pal.tint,
          stroke: "none",
          layer: "nodes",
        });
        scene.line(b.x + 4.5, b.y + hdrH + 0.8, b.x + b.w - 1, b.y + hdrH + 0.8, {
          stroke: pal.stroke,
          sw: 0.6,
          opacity: 0.45,
          layer: "nodes",
        });

        const rolePrefix = st.isRoot
          ? "INITIAL"
          : st.isConvergent
            ? "CONVERGENT"
            : isFlipped && flipPromotedStates.has(st.id)
              ? "SUPPOSED"
              : isFlipped && flipSuspendedStates.has(st.id)
                ? "SUSPENDED"
                : st.scope.toUpperCase();
        const fScope = fitCal(rolePrefix, b.w - 30, 7.5, 6.6, { ls: 0.85 });
        scene.text(fScope.text, b.x + 10, b.y + 12.2, {
          size: fScope.size,
          weight: 700,
          ls: 0.85,
          fill: pal.text,
          anchor: "start",
          layer: "labels",
        });
        drawEvidencePip(scene, st.evidence, b.x + b.w - 10, b.y + 9.4, 3.0, pal.stroke, T, "nodes");

        // Body title (wrapped cleanly, up to 3 lines)
        const textMaxW = b.w - (st.isTerminal ? 28 : 18);
        const bodyLines = wrapCal(st.label, textMaxW, 10.6, { maxLines: b.h >= 86 ? 3 : 2 });
        const bodyStartY = b.y + hdrH + 14.5;
        bodyLines.forEach((ln, li) => {
          scene.text(ln, b.x + 10, bodyStartY + li * 13.0, {
            size: 10.4,
            weight: 700,
            fill: T.pen,
            anchor: "start",
            layer: "labels",
          });
        });

        // Locator footer inside card
        const footerTxt = st.locator || st.subtitle || st.scope;
        if (footerTxt) {
          const fLoc = fitCal(footerTxt, b.w - 26, 8.0, 6.8, { italic: true });
          scene.text(fLoc.text, b.x + 10, b.y + b.h - 7.5, {
            size: fLoc.size,
            italic: true,
            weight: 600,
            fill: T.muted,
            anchor: "start",
            layer: "labels",
          });
        }

        // Terminal or Root medallion seal on card edge
        if (st.isTerminal) {
          drawTerminalSeal(
            scene,
            st.isConvergent ? "convergent" : effCls,
            b.rightX - 1,
            b.cy,
            7.2,
            pal,
            T,
            "nodes",
          );
        } else if (st.isRoot) {
          scene.circle(b.x, b.cy, 4.6, { fill: pal.stroke, stroke: T.panel, sw: 1.2, layer: "nodes" });
        }

        const relIds = [
          ...(inAll.get(st.id) || []).flatMap((e) => [e.id, e.from]),
          ...(outAll.get(st.id) || []).flatMap((e) => [e.id, e.to]),
          ...(gateById.has(st.id) ? [gateById.get(st.id).id] : []),
        ];
        scene.hit({
          id: st.id,
          x: b.x,
          y: b.y,
          w: b.w,
          h: b.h,
          rx: 4.5,
          title: st.label,
          subtitle: `${st.scope}${st.locator ? " · " + st.locator : ""}`,
          badges: [
            rolePrefix,
            st.isTerminal ? "OUTCOME" : st.isPivot ? "PIVOT" : "STATE",
            st.evidence.toUpperCase(),
          ],
          note: st.note || (st.isTerminal ? `Terminal outcome under ${st.scope} account.` : `State in ${st.scope} scope.`),
          color: pal.stroke,
          relatedIds: Array.from(new Set(relIds)),
          meta: { kind: "state", layer: st.layer, scope: st.scope, terminal: st.isTerminal },
        });
      });
    }

    // 7. Decision-Stage Scrubber Playhead Line (when dv.step is active)
    if (dynStep !== null && stageMetaList[dynStep]) {
      const stMeta = stageMetaList[dynStep];
      const stageStates = layers[dynStep] || [];
      const pips = stageStates
        .map((st) => {
          const b = boxById.get(st.id);
          return b ? { y: b.cy, color: branchPalette(st.domClass, T, st.color).stroke, r: 3.8 } : null;
        })
        .filter(Boolean);
      scene.drawPlayheadLine(stMeta.x, treeY + 4, treeY + treeH - 4, T.ink ? T.pen : T.highlight, `${stMeta.date} · ${stMeta.place}`, {
        sublabel: `${stageStates.length} reachable state${stageStates.length === 1 ? "" : "s"}`,
        pips,
        minX: mainX + 8,
        maxX: mainX + mainW - 8,
        labelY: treeY - 12,
        layer: "hud",
      });
    }

    // 8. Bottom Outcome Comparison Strip
    scene.rect(mainX, bottomStripY, mainW, bottomStripH, {
      rx: 4.5,
      fill: T.panelAlt,
      fillOp: T.ink ? 0.45 : 0.72,
      stroke: T.border,
      sw: 0.9,
      layer: "bands",
    });

    const terminals = states.filter((st) => st.isTerminal);
    const enactedTerms = terminals.filter((st) => st.domClass === "canonical");
    const counterTerms = terminals.filter((st) => st.domClass === "counterfactual");
    const disputedTerms = terminals.filter((st) => st.domClass === "disputed");

    const stripCards = [];
    for (const st of enactedTerms) {
      stripCards.push({
        st,
        cls: isFlipped && flipSuspendedStates.has(st.id) ? "flipped-suspended" : "canonical",
        kicker: isFlipped && flipSuspendedStates.has(st.id) ? "SUSPENDED ENACTED OUTCOME" : "ENACTED OUTCOME",
      });
    }
    for (const st of counterTerms) {
      stripCards.push({
        st,
        cls: isFlipped && flipPromotedStates.has(st.id) ? "flipped-active" : "counterfactual",
        kicker: isFlipped && flipPromotedStates.has(st.id) ? "SUPPOSED ACTIVE OUTCOME" : "COUNTERFACTUAL FORECAST",
      });
    }
    for (const st of disputedTerms) {
      stripCards.push({
        st,
        cls: isFlipped && flipPromotedStates.has(st.id) ? "flipped-active" : "disputed",
        kicker: "OPEN / DISPUTED OUTCOME",
      });
    }

    const showStrip = stripCards.slice(0, 4);
    if (showStrip.length) {
      const pad = 8;
      const cw = (mainW - pad * (showStrip.length + 1)) / showStrip.length;
      showStrip.forEach((item, idx) => {
        const cx = r2(mainX + pad + idx * (cw + pad));
        const cy = bottomStripY + 7;
        const ch = bottomStripH - 14;
        const pal = branchPalette(item.cls, T, item.st.color);
        scene.rect(cx, cy, cw, ch, {
          rx: 3.5,
          fill: T.panel,
          stroke: pal.stroke,
          sw: item.cls === "flipped-active" ? 1.6 : 1.0,
          dash: pal.dash || undefined,
          layer: "nodes",
        });
        drawTerminalSeal(scene, item.st.isConvergent ? "convergent" : item.cls, cx + 14, cy + ch * 0.5, 6.2, pal, T, "nodes");
        const fK = fitCal(item.kicker, cw - 34, 7.2, 6.4, { ls: 0.7 });
        scene.text(fK.text, cx + 27, cy + 14, {
          size: fK.size,
          weight: 700,
          ls: 0.7,
          fill: pal.text,
          anchor: "start",
          layer: "labels",
        });
        const fT = fitCal(item.st.label, cw - 34, 9.6, 7.6);
        scene.text(fT.text, cx + 27, cy + 29, {
          size: fT.size,
          weight: 700,
          fill: T.pen,
          anchor: "start",
          layer: "labels",
        });
        const sub = [item.st.scope, item.st.locator].filter(Boolean).join(" · ");
        if (sub) {
          const fS = fitCal(sub, cw - 34, 7.8, 6.6, { italic: true });
          scene.text(fS.text, cx + 27, cy + 43, {
            size: fS.size,
            italic: true,
            fill: T.muted,
            anchor: "start",
            layer: "labels",
          });
        }
        scene.hit({
          id: `outcome:${item.st.id}`,
          x: cx,
          y: cy,
          w: cw,
          h: ch,
          rx: 3.5,
          title: item.st.label,
          subtitle: `${item.kicker} · ${sub || item.st.scope}`,
          badges: [item.kicker, item.st.evidence.toUpperCase()],
          note: item.st.note || `Terminal state under ${item.st.scope} scope.`,
          color: pal.stroke,
          relatedIds: [item.st.id],
        });
      });
    }

    // 9. Right-Hand Evidence & Condition Dossier Panel
    const dossierH = chrome.bottomY - topStripY;
    scene.rect(dossierX, topStripY, dossierW, dossierH, {
      rx: 5,
      fill: T.panel,
      stroke: T.border,
      sw: 1.05,
      layer: "bands",
    });

    // Panel double-rule header
    const dHdrH = 34;
    scene.rect(dossierX, topStripY, dossierW, dHdrH, {
      rx: 5,
      fill: T.panelAlt,
      stroke: "none",
      layer: "bands",
    });
    scene.line(dossierX, topStripY + dHdrH, dossierX + dossierW, topStripY + dHdrH, {
      stroke: T.border,
      sw: 1.0,
      layer: "bands",
    });
    scene.text(String(s.panel?.title || "CONDITIONS & EVIDENCE").toUpperCase(), dossierX + 12, topStripY + 15, {
      size: 9.2,
      weight: 700,
      ls: 1.6,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });
    scene.text(`${transitions.length} branches · ${states.length} states`, dossierX + 12, topStripY + 27.5, {
      size: 8.2,
      italic: true,
      fill: T.muted,
      anchor: "start",
      layer: "titles",
    });

    let curY = topStripY + dHdrH + 10;
    const innerDX = dossierX + 10;
    const innerDW = dossierW - 20;

    // Supposition / Branch Audit Summary Box
    const auditH = isFlipped ? 82 : 66;
    const auditPal = isFlipped ? branchPalette("flipped-active", T) : branchPalette("gate", T);
    scene.rect(innerDX, curY, innerDW, auditH, {
      rx: 4,
      fill: auditPal.bg,
      stroke: auditPal.stroke,
      sw: isFlipped ? 1.5 : 0.9,
      layer: "bands",
    });
    const auditTitle = isFlipped
      ? "ASSUMPTION FLIP ACTIVE"
      : dynMode === "canonical-only"
        ? "CANONICAL TRAJECTORY"
        : dynMode === "counterfactual"
          ? "COUNTERFACTUAL ISOLATION"
          : focusTargetLabel
            ? `LINEAGE · ${focusTargetLabel}`
            : "BRANCH AUDIT SUMMARY";
    const fAT = fitCal(auditTitle, innerDW - 16, 8.4, 7.0, { ls: 0.9 });
    scene.text(fAT.text, innerDX + 9, curY + 15, {
      size: fAT.size,
      weight: 700,
      ls: 0.9,
      fill: auditPal.text,
      anchor: "start",
      layer: "labels",
    });

    const nCanon = transitions.filter((t) => t.cls === "canonical").length;
    const nCounter = transitions.filter((t) => t.cls === "counterfactual").length;
    const nDisp = transitions.filter((t) => t.cls === "disputed").length;
    const auditBody = isFlipped
      ? `Guard inverted at ${flippedGateIds.size} gate${flippedGateIds.size > 1 ? "s" : ""}: ${counterTerms[0]?.label || "counterfactual branch"} promoted while ${enactedTerms[0]?.label || "canonical branch"} is suspended.`
      : `${nCanon} asserted, ${nCounter} counterfactual, ${nDisp} disputed transitions across ${numCols} decision stages. Guard, witness & status remain separate.`;
    const aLines = wrapCal(auditBody, innerDW - 18, 8.6, { maxLines: isFlipped ? 4 : 3, italic: false });
    aLines.forEach((ln, li) => {
      scene.text(ln, innerDX + 9, curY + 29 + li * 11.8, {
        size: 8.5,
        weight: 600,
        fill: T.pen,
        anchor: "start",
        layer: "labels",
      });
    });
    curY += auditH + 10;

    // Order transitions for dossier display (focused/active first!)
    const orderedTrs = [...transitions].sort((a, b) => {
      const fa = focusTransIds.has(a.id) ? 0 : 1;
      const fb = focusTransIds.has(b.id) ? 0 : 1;
      if (fa !== fb) return fa - fb;
      return a.idx - b.idx;
    });

    const footerReserve = 42;
    const availListH = topStripY + dossierH - footerReserve - curY;
    const maxVisibleCards = Math.min(orderedTrs.length, Math.max(3, Math.floor(availListH / 88)));
    const cardGapD = 7;
    const dCardH = maxVisibleCards
      ? clamp((availListH - Math.max(0, maxVisibleCards - 1) * cardGapD) / maxVisibleCards, 74, 118)
      : 80;

    for (let i = 0; i < maxVisibleCards; i++) {
      const tr = orderedTrs[i];
      const pal = branchPalette(tr.effectiveCls, T, tr.color);
      const isFoc = dynFocusId === tr.id || (focusTransIds.size > 0 && focusTransIds.has(tr.id));
      const dAlpha = transAlpha(tr);

      scene.withAlpha(Math.max(0.32, dAlpha), () => {
        scene.rect(innerDX, curY, innerDW, dCardH, {
          rx: 4,
          fill: isFoc ? pal.bg : T.panel,
          stroke: isFoc ? pal.stroke : T.border,
          sw: isFoc ? 1.55 : 0.9,
          layer: "nodes",
        });
        scene.rect(innerDX, curY, 3.8, dCardH, {
          rx: 1.8,
          fill: pal.stroke,
          stroke: "none",
          layer: "nodes",
        });

        // Header line: stroke sample + mode label + evidence
        scene.line(innerDX + 10, curY + 13, innerDX + 26, curY + 13, {
          stroke: pal.stroke,
          sw: 2.0,
          dash: pal.dash || undefined,
          layer: "labels",
        });
        scene.text(tr.effectiveLabel, innerDX + 31, curY + 16, {
          size: 7.4,
          weight: 700,
          ls: 0.8,
          fill: pal.text,
          anchor: "start",
          layer: "labels",
        });
        scene.text(tr.evidence.toUpperCase(), innerDX + innerDW - 8, curY + 16, {
          size: 7.0,
          weight: 700,
          ls: 0.6,
          fill: T.muted,
          anchor: "end",
          layer: "labels",
        });

        // Event + path
        const fromLbl = stateById.get(tr.from)?.label || tr.from;
        const toLbl = stateById.get(tr.to)?.label || tr.to;
        const fEv = fitCal(tr.event, innerDW - 18, 9.6, 7.8);
        scene.text(fEv.text, innerDX + 10, curY + 30.5, {
          size: fEv.size,
          weight: 700,
          fill: T.pen,
          anchor: "start",
          layer: "labels",
        });

        // Guard clause
        const gLines = wrapCal(tr.guard ? `If: ${tr.guard}` : `${fromLbl} -> ${toLbl}`, innerDW - 18, 8.3, {
          maxLines: dCardH >= 96 ? 2 : 1,
          italic: true,
        });
        gLines.forEach((ln, li) => {
          scene.text(ln, innerDX + 10, curY + 44 + li * 11, {
            size: 8.3,
            italic: true,
            weight: 600,
            fill: T.pen,
            anchor: "start",
            layer: "labels",
          });
        });

        // Witness + locator footer
        const witLine = `Witness: ${tr.witness}${tr.locator ? " · " + tr.locator : ""}`;
        const fW = fitCal(witLine, innerDW - 18, 7.8, 6.6);
        scene.text(fW.text, innerDX + 10, curY + dCardH - 8, {
          size: fW.size,
          weight: 600,
          fill: T.muted,
          anchor: "start",
          layer: "labels",
        });

        scene.hit({
          id: `dossier:${tr.id}`,
          x: innerDX,
          y: curY,
          w: innerDW,
          h: dCardH,
          rx: 4,
          title: tr.event,
          subtitle: `${tr.effectiveLabel} · ${tr.witness}`,
          badges: [tr.effectiveLabel, tr.evidence.toUpperCase()],
          note: [tr.guard ? `Guard: ${tr.guard}` : "", `${fromLbl} -> ${toLbl}`, tr.locator].filter(Boolean).join(" · "),
          color: pal.stroke,
          relatedIds: [tr.id, tr.from, tr.to],
        });
      });
      curY += dCardH + cardGapD;
    }

    if (orderedTrs.length > maxVisibleCards) {
      scene.text(`+${orderedTrs.length - maxVisibleCards} additional branches (click node to isolate)`, dossierX + dossierW * 0.5, curY + 8, {
        size: 7.8,
        italic: true,
        fill: T.muted,
        anchor: "middle",
        layer: "labels",
      });
    }

    // Dossier bottom invariant colophon
    const footY = topStripY + dossierH - 26;
    scene.line(innerDX, footY - 8, innerDX + innerDW, footY - 8, { stroke: T.border, sw: 0.7, opacity: 0.6, layer: "ornaments" });
    const invNote = fitCal(
      s.panel?.footnote || "Filled seal = narrated result · Hollow ring = unfulfilled forecast",
      innerDW,
      7.6,
      6.6,
      { italic: true },
    );
    scene.text(invNote.text, innerDX, footY + 6, {
      size: invNote.size,
      italic: true,
      fill: T.muted,
      anchor: "start",
      layer: "ornaments",
    });

    // 10. Scene Dynamic Metadata & Readout
    let readout = null;
    if (isDynamic) {
      const activeStage = dynStep !== null ? stageMetaList[dynStep] : null;
      const title = isFlipped
        ? "Assumption Flipped"
        : activeStage
          ? `${activeStage.date} · ${activeStage.place}`
          : focusTargetLabel || (dynMode === "canonical-only" ? "Canonical Path" : dynMode === "counterfactual" ? "Counterfactual Branches" : `Lens: ${dynLens || dynFilterIds[0]}`);
      const sub = isFlipped
        ? `Promoted: ${counterTerms[0]?.label || "Counterfactual"}`
        : focusState
          ? `${focusState.scope}${focusState.locator ? " · " + focusState.locator : ""}`
          : focusTransition
            ? `${focusTransition.modeLabel} · ${focusTransition.witness}`
            : `${nCanon} enacted · ${nCounter} counterfactual · ${nDisp} disputed`;
      readout = {
        title,
        subtitle: sub,
        summary: `${title} · ${sub}`,
        metrics: [
          { label: "Enacted", value: String(nCanon) },
          { label: "Counterfactual", value: String(nCounter) },
          ...(nDisp ? [{ label: "Disputed", value: String(nDisp) }] : []),
          { label: "Enacted End", value: enactedTerms[0]?.label || "—" },
        ],
        note: focusTransition?.guard || focusState?.note || "",
      };
    }

    scene.setMeta({
      dynamicActive: isDynamic,
      readout,
      geometry: {
        kind: "flow",
        archetype: "flow",
        grammar: "forks",
        spineLeft: r2(mainX),
        spineRight: r2(mainX + mainW),
        band1Top: r2(treeY),
        band3Bottom: r2(treeY + treeH),
        xs: stageMetaList.map((sm) => sm.x),
        stages: stageMetaList,
      },
    });
  }

  R.register("forks", buildForks);
})();
