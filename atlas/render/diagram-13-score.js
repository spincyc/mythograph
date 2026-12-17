// Mythograph v3 Diagram Archetype 13: "score" (Performance, Cue & Acoustic Score)
// Multi-stave musical & editorial score separating External/Stage Cues, Spoken/Sung Voices,
// and Internal Recollections/Reports along a synchronized measure/through-line ruler.
(() => {
  "use strict";
  const mod = typeof module !== "undefined" ? require("./diagram-00-scene") : null;
  const S = mod ? mod.AtlasScene : typeof AtlasScene !== "undefined" ? AtlasScene : null;
  const R = mod ? mod.AtlasDiagramRegistry : typeof AtlasDiagramRegistry !== "undefined" ? AtlasDiagramRegistry : null;
  if (!S || !R) return;

  const { num, r1, r2, luminance, theme, estWidth, wrapText, fitText, drawPlateChrome } = S;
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

  function fitCal(str, maxW, size, minSize = 7.0, opts = {}) {
    const s = String(str ?? "").trim();
    if (!s) return { size: r1(num(size, 10)), text: "" };
    let sz = num(size, 10);
    const min = num(minSize, 7.0);
    while (sz > min && measureW(s, sz, opts) > maxW) sz = Math.max(min, sz - 0.35);
    if (measureW(s, sz, opts) <= maxW) return { size: r1(sz), text: s };
    return fitText(s, maxW * 0.92, sz, min, opts);
  }

  function wrapCal(str, maxW, size, opts = {}) {
    return wrapText(str, Math.max(24, maxW * 0.9), size, opts);
  }

  function unwrapDv(dvArg) {
    if (!dvArg || typeof dvArg !== "object") return null;
    if ("dynamicView" in dvArg) {
      const inner = dvArg.dynamicView;
      return inner && typeof inner === "object" ? inner : null;
    }
    return dvArg;
  }

  const DEFAULT_STAVE_META = {
    music: {
      label: "Music & Instruments",
      subtitle: "Cued instruments & stage music",
      category: "external",
      staffLines: 5,
      order: 0,
    },
    ambient: {
      label: "External & Stage Cues",
      subtitle: "Directions, bells, storms & physical cues",
      category: "external",
      staffLines: 3,
      order: 1,
    },
    stage: {
      label: "Stage Directions",
      subtitle: "Printed stage & physical actions",
      category: "external",
      staffLines: 3,
      order: 1,
    },
    external: {
      label: "External Cues",
      subtitle: "Environmental & offstage attacks",
      category: "external",
      staffLines: 3,
      order: 1,
    },
    imitation: {
      label: "Vocal Imitation & Song",
      subtitle: "Sung refrains, burdens & mimicry",
      category: "voice",
      staffLines: 5,
      order: 2,
    },
    voice: {
      label: "Spoken Voices & Lines",
      subtitle: "Spoken speeches & overlapping dialogue",
      category: "voice",
      staffLines: 3,
      order: 3,
    },
    voices: {
      label: "Spoken Voices & Lines",
      subtitle: "Spoken speeches & overlapping dialogue",
      category: "voice",
      staffLines: 3,
      order: 3,
    },
    report: {
      label: "Recollections & Reports",
      subtitle: "Witness reports, echoes & interruptions",
      category: "recollection",
      staffLines: 2,
      order: 4,
    },
    recollection: {
      label: "Internal Recollections",
      subtitle: "Reported sounds & backward echoes",
      category: "recollection",
      staffLines: 2,
      order: 4,
    },
  };

  function normCategory(rawCat, laneId) {
    const s = String(rawCat || "").toLowerCase().trim();
    if (s === "external" || s === "stage" || s === "cue" || s === "cues" || s === "music" || s === "ambient") return "external";
    if (s === "voice" || s === "voices" || s === "spoken" || s === "sung" || s === "imitation") return "voice";
    if (s === "recollection" || s === "recollections" || s === "report" || s === "reports" || s === "memory") return "recollection";
    const preset = DEFAULT_STAVE_META[String(laneId || "").toLowerCase()];
    return preset ? preset.category : "voice";
  }

  function normCueKind(rawKind, cat) {
    const s = String(rawKind || "").toLowerCase().trim();
    if (["direction", "cue", "attack", "stage", "external", "chime", "bell", "action"].includes(s)) return "direction";
    if (["sung", "imitation", "song", "music", "refrain", "chant"].includes(s)) return "sung";
    if (["spoken", "voice", "line", "speech", "dialogue"].includes(s)) return "spoken";
    if (["interruption", "pause", "caesura", "silence", "fermata"].includes(s)) return "interruption";
    if (["resumption", "return", "reentry", "resume"].includes(s)) return "resumption";
    if (["reported", "recollection", "echo", "memory", "recall"].includes(s)) return "reported";
    if (cat === "external") return "direction";
    if (cat === "recollection") return "reported";
    return "spoken";
  }

  function categoryPalette(cat, T, customColor = null) {
    if (T.ink) {
      if (cat === "external") return { stroke: "#141414", fill: "#141414", tint: "#e9e9e9", bg: "#f9f9f9", text: "#121212", onFill: "#ffffff" };
      if (cat === "voice") return { stroke: "#2c2c2c", fill: "#383838", tint: "#efefef", bg: "#fafafa", text: "#1c1c1c", onFill: "#ffffff" };
      return { stroke: "#484848", fill: "#ffffff", tint: "#f4f4f4", bg: "#ffffff", text: "#262626", onFill: "#121212" };
    }
    let base;
    if (customColor) {
      base = T.adapt(customColor, "accent");
    } else if (cat === "external") {
      base = T.dark ? T.accent : "#9c2f24";
    } else if (cat === "voice") {
      base = T.dark ? T.accent2 : "#1f5a7a";
    } else {
      base = T.dark ? T.accent4 : "#6a3a7a";
    }
    const stroke = T.adapt(base, "stroke");
    const tint = T.mix(T.panelAlt, base, T.dark ? 0.30 : 0.16);
    const bg = T.mix(T.panel, base, T.dark ? 0.15 : 0.06);
    const text = T.dark ? T.adapt(base, "text") : T.adapt(base, "stroke");
    const onFill = luminance(stroke) < 0.52 ? "#fbf6ea" : "#1f150c";
    return { stroke, fill: stroke, tint, bg, text, onFill };
  }

  function niceStep(span, targetTicks = 8) {
    const raw = Math.max(1, span) / Math.max(2, targetTicks);
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const norm = raw / mag;
    if (norm <= 1.5) return mag;
    if (norm <= 3) return 2 * mag;
    if (norm <= 7) return 5 * mag;
    return 10 * mag;
  }

  function parseDynamicLevel(dyn, intensity) {
    if (Number.isFinite(intensity)) return clamp(intensity, 0.1, 1);
    const d = String(dyn || "").toLowerCase().trim();
    if (d === "ppp") return 0.15;
    if (d === "pp") return 0.25;
    if (d === "p") return 0.38;
    if (d === "mp") return 0.52;
    if (d === "mf") return 0.66;
    if (d === "f") return 0.82;
    if (d === "ff") return 0.94;
    if (d === "fff") return 1.0;
    return null;
  }

  // Pure inline vector musical & acoustic glyphs (zero Unicode glyph fallbacks!)
  function drawStaveEmblem(scene, cat, cx, cy, col, T, layer = "ornaments") {
    if (cat === "external") {
      // Engraved acoustic bell / sound-wave attack emblem
      scene.path(
        `M${r2(cx - 5)} ${r2(cy + 4)} Q${r2(cx - 4.5)} ${r2(cy - 5)} ${r2(cx)} ${r2(cy - 6.5)} Q${r2(cx + 4.5)} ${r2(cy - 5)} ${r2(cx + 5)} ${r2(cy + 4)} Z`,
        { fill: col, stroke: "none", opacity: 0.85, layer },
      );
      scene.circle(cx, cy + 5.6, 1.7, { fill: col, stroke: "none", layer });
      scene.path(`M${r2(cx + 7.5)} ${r2(cy - 4)} Q${r2(cx + 10.5)} ${r2(cy)} ${r2(cx + 7.5)} ${r2(cy + 4)}`, {
        fill: "none",
        stroke: col,
        sw: 1.15,
        cap: "round",
        layer,
      });
    } else if (cat === "voice") {
      // Engraved vocal notehead + stem + flag
      scene.ellipse(cx - 2.2, cy + 3.2, 4.4, 3.0, {
        fill: T.panel,
        stroke: col,
        sw: 1.55,
        rotate: -22,
        layer,
      });
      scene.line(cx + 1.8, cy + 2.4, cx + 1.8, cy - 8.5, { stroke: col, sw: 1.5, cap: "round", layer });
      scene.path(`M${r2(cx + 1.8)} ${r2(cy - 8.5)} C${r2(cx + 7.5)} ${r2(cy - 6.5)}, ${r2(cx + 8)} ${r2(cy - 1.5)}, ${r2(cx + 4.5)} ${r2(cy + 1)}`, {
        fill: "none",
        stroke: col,
        sw: 1.35,
        cap: "round",
        layer,
      });
    } else {
      // Engraved recollection / echo concentric open rings
      scene.circle(cx, cy, 4.2, { fill: T.panel, stroke: col, sw: 1.4, layer });
      scene.path(`M${r2(cx - 8.5)} ${r2(cy - 4.5)} A 9.5 9.5 0 0 0 ${r2(cx - 8.5)} ${r2(cy + 4.5)}`, {
        fill: "none",
        stroke: col,
        sw: 1.2,
        dash: [2.2, 1.8],
        cap: "round",
        layer,
      });
      scene.path(`M${r2(cx + 7.5)} ${r2(cy - 3.5)} A 8 8 0 0 1 ${r2(cx + 7.5)} ${r2(cy + 3.5)}`, {
        fill: "none",
        stroke: col,
        sw: 1.1,
        cap: "round",
        layer,
      });
    }
  }

  function drawFermata(scene, cx, cy, col, layer = "nodes") {
    scene.path(`M${r2(cx - 8.2)} ${r2(cy + 1)} A 8.2 6.8 0 0 1 ${r2(cx + 8.2)} ${r2(cy + 1)}`, {
      fill: "none",
      stroke: col,
      sw: 1.65,
      cap: "round",
      layer,
    });
    scene.circle(cx, cy - 0.8, 1.8, { fill: col, stroke: "none", layer });
  }

  function drawCueGlyph(scene, kind, cx, cy, pal, T, opts = {}) {
    const layer = opts.layer || "nodes";
    const scale = num(opts.scale, 1);
    const r = 6.2 * scale;
    // Paper halo so glyph pops crisply against stave lines
    scene.circle(cx, cy, r + 3.0, { fill: T.panel, stroke: "none", opacity: 0.86, layer });

    if (kind === "direction") {
      // Solid tilted attack notehead + bold stem + accent chevron ">" above
      scene.ellipse(cx, cy, r * 1.1, r * 0.78, {
        fill: pal.stroke,
        stroke: T.panel,
        sw: 0.9,
        rotate: -22,
        layer,
      });
      scene.line(cx + r * 0.9, cy - 1, cx + r * 0.9, cy - 19 * scale, {
        stroke: pal.stroke,
        sw: 1.85,
        cap: "round",
        layer,
      });
      // Accent chevron (>)
      const ay = cy - 23 * scale;
      scene.path(`M${r2(cx - 4.5)} ${r2(ay - 2.6)} L${r2(cx + 4.5)} ${r2(ay)} L${r2(cx - 4.5)} ${r2(ay + 2.6)}`, {
        fill: "none",
        stroke: pal.stroke,
        sw: 1.45,
        cap: "round",
        join: "round",
        layer,
      });
    } else if (kind === "sung") {
      // Outlined hollow notehead + vertical stem + lyrical flag
      scene.ellipse(cx, cy, r * 1.12, r * 0.82, {
        fill: T.panel,
        stroke: pal.stroke,
        sw: 1.95,
        rotate: -22,
        layer,
      });
      scene.line(cx + r * 0.92, cy - 1, cx + r * 0.92, cy - 19 * scale, {
        stroke: pal.stroke,
        sw: 1.65,
        cap: "round",
        layer,
      });
      scene.path(
        `M${r2(cx + r * 0.92)} ${r2(cy - 19 * scale)} C${r2(cx + r * 0.92 + 8.5)} ${r2(cy - 15 * scale)}, ${r2(cx + r * 0.92 + 7.5)} ${r2(cy - 8 * scale)}, ${r2(cx + r * 0.92 + 2.5)} ${r2(cy - 5 * scale)}`,
        { fill: "none", stroke: pal.stroke, sw: 1.5, cap: "round", layer },
      );
    } else if (kind === "spoken") {
      // Engraved diamond vocal onset marker
      const rx = r * 1.05;
      const ry = r * 0.85;
      scene.path(`M${r2(cx)} ${r2(cy - ry)} L${r2(cx + rx)} ${r2(cy)} L${r2(cx)} ${r2(cy + ry)} L${r2(cx - rx)} ${r2(cy)} Z`, {
        fill: pal.tint,
        stroke: pal.stroke,
        sw: 1.75,
        layer,
      });
      scene.circle(cx, cy, 2.0, { fill: pal.stroke, stroke: "none", layer });
    } else if (kind === "interruption") {
      // Open square bracket "[" + caesura slashes "//" + fermata crown above
      const h = 11 * scale;
      scene.path(`M${r2(cx + 3)} ${r2(cy - h)} H${r2(cx - 5)} V${r2(cy + h)} H${r2(cx + 3)}`, {
        fill: "none",
        stroke: pal.stroke,
        sw: 2.0,
        cap: "round",
        join: "round",
        layer,
      });
      scene.line(cx + 2, cy - 6, cx + 6, cy + 6, { stroke: pal.stroke, sw: 1.4, cap: "round", layer });
      scene.line(cx + 6.5, cy - 6, cx + 10.5, cy + 6, { stroke: pal.stroke, sw: 1.4, cap: "round", layer });
      drawFermata(scene, cx + 1, cy - h - 5, pal.stroke, layer);
    } else if (kind === "resumption") {
      // Closing bracket "]" + musical repeat entry barline "|:"
      const h = 11 * scale;
      scene.path(`M${r2(cx - 3)} ${r2(cy - h)} H${r2(cx + 5)} V${r2(cy + h)} H${r2(cx - 3)}`, {
        fill: "none",
        stroke: pal.stroke,
        sw: 2.0,
        cap: "round",
        join: "round",
        layer,
      });
      scene.line(cx - 5.5, cy - h + 1, cx - 5.5, cy + h - 1, { stroke: pal.stroke, sw: 2.2, layer });
      scene.circle(cx + 1.2, cy - 3.5, 1.7, { fill: pal.stroke, stroke: "none", layer });
      scene.circle(cx + 1.2, cy + 3.5, 1.7, { fill: pal.stroke, stroke: "none", layer });
    } else {
      // Reported / Recollection: double hollow concentric ring
      scene.circle(cx, cy, r * 1.05, {
        fill: T.panel,
        stroke: pal.stroke,
        sw: 1.6,
        dash: [3.2, 2.2],
        layer,
      });
      scene.circle(cx, cy, r * 0.52, {
        fill: T.panel,
        stroke: pal.stroke,
        sw: 1.45,
        layer,
      });
      scene.circle(cx, cy, 1.5, { fill: pal.stroke, stroke: "none", layer });
    }
  }

  function buildScore(scene, spec, c, geo, data, dvArg = null) {
    const T = theme(c || {});
    const s = spec || {};
    const dv = unwrapDv(dvArg);

    const rawCues = Array.isArray(s.cues)
      ? s.cues
      : Array.isArray(s.events)
        ? s.events
        : Array.isArray(s.entries)
          ? s.entries
          : [];
    const rawStaves = Array.isArray(s.staves) ? s.staves : [];
    const rawSections = Array.isArray(s.sections) ? s.sections : Array.isArray(s.measures) ? s.measures : [];
    const axisLabel = String(s.axis || s.rulerLabel || "Measure / Line");

    const hdr = s.header || {};
    const title = hdr.title || data?.name || (s.work ? `${s.work} — Performance & Acoustic Score` : "Performance, Cue & Acoustic Score");
    const subtitle =
      hdr.subtitle ||
      geo?.subtitle ||
      s.summary ||
      "Multi-stave score distinguishing direct stage cues, vocal lines, and internal recollections";
    const kicker = hdr.kicker || geo?.kicker || "MYTHOGRAPH · ACOUSTIC & CUE SCORE";
    const edition = hdr.edition || geo?.edition || s.edition || "";
    const anchorsStr = Array.isArray(s.anchors) && s.anchors.length ? `Anchors: ${s.anchors.join(" · ")}` : "";
    const chrome = drawPlateChrome(scene, c, {
      kicker,
      title,
      subtitle,
      edition,
      footerLeft: hdr.footerLeft || anchorsStr || "Solid Attack = Stage Cue · Outlined Note = Sung/Voice · Bracket+Fermata = Interruption · Backward Tie = Recollection",
      footerRight: hdr.footerRight || (s.work ? `${s.work} · ${axisLabel}` : axisLabel),
    });

    if (!rawCues.length) {
      scene.text("No cues defined for acoustic score.", (chrome.leftX + chrome.rightX) * 0.5, (chrome.topY + chrome.bottomY) * 0.5, {
        size: 14,
        italic: true,
        fill: T.muted,
        anchor: "middle",
        layer: "labels",
      });
      scene.setMeta({ dynamicActive: false, readout: null, geometry: { kind: "flow", archetype: "flow", grammar: "score" } });
      return;
    }

    // Build stave list (declared staves first, plus any extra lanes referenced by cues)
    const staveMap = new Map();
    const staveList = [];
    const addStave = (id, raw = {}) => {
      const key = String(id || "ambient");
      if (staveMap.has(key)) return staveMap.get(key);
      const preset = DEFAULT_STAVE_META[key.toLowerCase()] || {};
      const cat = normCategory(raw.category || preset.category, key);
      const obj = {
        id: key,
        label: String(raw.label || raw.title || preset.label || key.charAt(0).toUpperCase() + key.slice(1)),
        subtitle: String(raw.subtitle || preset.subtitle || ""),
        category: cat,
        staffLines: Number.isFinite(raw.staffLines) ? raw.staffLines : Number.isFinite(raw.lines) ? raw.lines : preset.staffLines || 3,
        color: raw.color || null,
        order: Number.isFinite(raw.order) ? raw.order : preset.order ?? staveList.length + 10,
      };
      staveMap.set(key, obj);
      staveList.push(obj);
      return obj;
    };

    for (const rs of rawStaves) {
      if (rs && rs.id) addStave(rs.id, rs);
    }
    const inferredLanes = new Set();
    for (const rc of rawCues) {
      if (!rc) continue;
      const laneId = String(rc.lane || rc.stave || (rc.kind === "direction" ? "ambient" : rc.kind === "reported" ? "report" : "voice"));
      if (!staveMap.has(laneId)) inferredLanes.add(laneId);
    }
    const sortedInferred = Array.from(inferredLanes).sort((a, b) => {
      const oa = DEFAULT_STAVE_META[a.toLowerCase()]?.order ?? 50;
      const ob = DEFAULT_STAVE_META[b.toLowerCase()]?.order ?? 50;
      return oa - ob || a.localeCompare(b);
    });
    for (const ln of sortedInferred) addStave(ln, {});

    // Normalize cues, preserving coincident-position order separately from printed line position
    const cues = rawCues
      .filter(Boolean)
      .map((rc, idx) => {
        const lane = String(rc.lane || rc.stave || staveList[0].id);
        const stave = staveMap.get(lane) || staveList[0];
        const line = num(rc.line ?? rc.pos ?? rc.measure ?? rc.x, idx + 1);
        const rawEnd = rc.endLine ?? (Number.isFinite(rc.duration) && rc.duration > 0 ? line + rc.duration : null);
        const endLine = Number.isFinite(rawEnd) && rawEnd > line ? rawEnd : null;
        const kind = normCueKind(rc.kind, stave.category);
        return {
          id: String(rc.id || `cue-${idx}`),
          line,
          endLine,
          order: Number.isFinite(rc.order) ? rc.order : idx,
          lane: stave.id,
          category: stave.category,
          kind,
          agent: String(rc.agent || rc.speaker || rc.voice || "Ensemble"),
          sound: String(rc.sound || rc.label || rc.text || rc.id || "Cue"),
          dynamic: rc.dynamic ? String(rc.dynamic) : "",
          intensity: parseDynamicLevel(rc.dynamic, rc.intensity),
          echoOf: rc.echoOf ? String(rc.echoOf) : null,
          syncGroup: rc.syncGroup || null,
          locator: rc.locator ? String(rc.locator) : `${axisLabel} ${line}`,
          evidence: String(rc.evidence || "primary"),
          note: rc.note ? String(rc.note) : "",
          color: rc.color || stave.color || null,
          origIdx: idx,
        };
      })
      .sort((a, b) => a.line - b.line || a.order - b.order || a.origIdx - b.origIdx);

    const cueById = new Map(cues.map((q) => [q.id, q]));
    const sharesMoment = (q, other) => q === other || (q.syncGroup && q.syncGroup === other.syncGroup);

    // Build bidirectional echo graph so clicking either source or echo highlights the full chain
    const echoChildren = new Map(cues.map((q) => [q.id, []]));
    for (const q of cues) {
      if (q.echoOf && cueById.has(q.echoOf)) {
        echoChildren.get(q.echoOf).push(q);
      }
    }

    // Dynamic state resolution
    const rawMode = dv?.mode ? String(dv.mode).toLowerCase().trim() : null;
    const dynMode =
      !rawMode || rawMode === "all" || rawMode === "default"
        ? null
        : rawMode === "cues" || rawMode === "directions"
          ? "cues-only"
          : rawMode === "voices" || rawMode === "spoken" || rawMode === "sung"
            ? "voices-only"
            : rawMode === "reports" || rawMode === "echoes"
              ? "recollections"
              : rawMode;
    const dynLens = dv?.lens && dv.lens !== "all" ? String(dv.lens).trim() : null;
    const dynFocusId = dv?.focusId && dv.focusId !== "all" ? String(dv.focusId).trim() : null;
    const dynFilterIds = Array.isArray(dv?.filterIds) ? dv.filterIds.map(String).filter((x) => x && x !== "all") : [];
    const dynStep = dv?.step !== undefined && dv?.step !== null && Number.isFinite(Number(dv.step))
      ? clamp(Math.round(Number(dv.step)), 0, Math.max(0, cues.length - 1))
      : null;
    const dynPlayhead = dv?.playhead && typeof dv.playhead === "object" ? dv.playhead : typeof dv?.playhead === "number" ? { norm: clamp(dv.playhead, 0, 1) } : null;
    const isDynamic = Boolean(dynMode || dynLens || dynFocusId || dynFilterIds.length || dynStep !== null || dynPlayhead);

    // Focus echo-chain resolution
    const focusCueIds = new Set();
    let focusTieKey = null;
    let focusLabel = "";
    if (dynFocusId) {
      if (dynFocusId.startsWith("tie:")) {
        const parts = dynFocusId.slice(4).split("->");
        if (parts.length === 2) {
          focusTieKey = dynFocusId;
          if (cueById.has(parts[0])) focusCueIds.add(parts[0]);
          if (cueById.has(parts[1])) focusCueIds.add(parts[1]);
          focusLabel = `Tie: ${cueById.get(parts[0])?.sound || parts[0]} -> ${cueById.get(parts[1])?.agent || parts[1]}`;
        }
      } else if (cueById.has(dynFocusId)) {
        const q = cueById.get(dynFocusId);
        focusLabel = `${q.sound} (${q.agent})`;
        // Trace backward to root origin and forward to all echoes
        let root = q;
        const guardVis = new Set([root.id]);
        while (root.echoOf && cueById.has(root.echoOf) && !guardVis.has(root.echoOf)) {
          root = cueById.get(root.echoOf);
          guardVis.add(root.id);
        }
        const bfs = [root.id];
        focusCueIds.add(root.id);
        let bi = 0;
        while (bi < bfs.length) {
          const id = bfs[bi++];
          for (const ch of echoChildren.get(id) || []) {
            if (!focusCueIds.has(ch.id)) {
              focusCueIds.add(ch.id);
              bfs.push(ch.id);
            }
          }
        }
        for (const c of cues) if (sharesMoment(q, c)) focusCueIds.add(c.id);
      } else if (staveMap.has(dynFocusId)) {
        focusLabel = staveMap.get(dynFocusId).label;
        for (const q of cues) {
          if (q.lane === dynFocusId) focusCueIds.add(q.id);
        }
      } else {
        // Match by agent or sound name
        const low = dynFocusId.toLowerCase();
        for (const q of cues) {
          if (q.agent.toLowerCase() === low || q.sound.toLowerCase() === low) {
            focusCueIds.add(q.id);
            if (!focusLabel) focusLabel = dynFocusId;
          }
        }
      }
    }

    // Echo anchor set (when in recollections mode, keep referenced origin attacks softly visible so ties anchor cleanly)
    const echoedSourceIds = new Set(cues.filter((q) => q.echoOf && cueById.has(q.echoOf)).map((q) => q.echoOf));

    const matchesMode = (q) => {
      if (!dynMode) return true;
      if (dynMode === "cues-only") return q.kind === "direction" || q.category === "external";
      if (dynMode === "voices-only") return q.category === "voice" || q.kind === "sung" || q.kind === "spoken";
      if (dynMode === "recollections") return q.category === "recollection" || q.kind === "reported" || q.kind === "interruption" || q.kind === "resumption";
      return true;
    };

    const matchesLens = (q) => {
      if (!dynLens && !dynFilterIds.length) return true;
      const set = new Set([...(dynLens ? [dynLens.toLowerCase()] : []), ...dynFilterIds.map((x) => x.toLowerCase())]);
      return (
        set.has(q.lane.toLowerCase()) ||
        set.has(q.category.toLowerCase()) ||
        set.has(q.kind.toLowerCase()) ||
        set.has(q.agent.toLowerCase()) ||
        set.has(q.sound.toLowerCase()) ||
        set.has(q.id.toLowerCase())
      );
    };

    // Layout geometry
    const marginL = chrome.leftX + 6;
    const rightEdge = chrome.rightX - 6;
    const fullW = rightEdge - marginL;
    const legendY = chrome.topY + 2;
    const legendH = 28;
    const rulerY = legendY + legendH + 8;
    const rulerH = 38;
    const staveRailW = 194;
    const scoreX0 = marginL + staveRailW + 8;
    const scoreX1 = rightEdge - 14;
    const scoreW = Math.max(200, scoreX1 - scoreX0);
    const railH = 158;
    const stavesTopY = rulerY + rulerH + 4;
    const stavesBottomY = chrome.bottomY - railH - 12;
    const stavesTotalH = Math.max(180, stavesBottomY - stavesTopY);
    const railY = stavesBottomY + 10;

    // Horizontal through-line / measure scale
    let minLine = Infinity;
    let maxLine = -Infinity;
    for (const q of cues) {
      if (q.line < minLine) minLine = q.line;
      const hi = q.endLine ?? q.line;
      if (hi > maxLine) maxLine = hi;
    }
    for (const sec of rawSections) {
      if (Number.isFinite(sec?.startLine)) minLine = Math.min(minLine, sec.startLine);
      if (Number.isFinite(sec?.endLine)) maxLine = Math.max(maxLine, sec.endLine);
    }
    if (!Number.isFinite(minLine)) minLine = 1;
    if (!Number.isFinite(maxLine) || maxLine <= minLine) maxLine = minLine + 10;

    const rawSpan = Math.max(1, maxLine - minLine);
    const padSpan = Math.max(1.5, rawSpan * 0.08);
    const domMin = Math.max(0, minLine - padSpan);
    const domMax = maxLine + padSpan;
    const xOf = (val) => r2(scoreX0 + ((num(val, domMin) - domMin) / Math.max(1e-6, domMax - domMin)) * scoreW);

    // Resolve active conductor bar line/X from dv.step or dv.playhead
    let conductorLine = null;
    let conductorX = null;
    let conductorCue = null;
    if (dynStep !== null && cues[dynStep]) {
      conductorCue = cues[dynStep];
      conductorLine = conductorCue.line;
      conductorX = xOf(conductorLine);
    } else if (dynPlayhead) {
      if (Number.isFinite(dynPlayhead.step) && cues[clamp(Math.round(dynPlayhead.step), 0, cues.length - 1)]) {
        conductorCue = cues[clamp(Math.round(dynPlayhead.step), 0, cues.length - 1)];
        conductorLine = conductorCue.line;
        conductorX = xOf(conductorLine);
      } else if (Number.isFinite(dynPlayhead.value)) {
        conductorLine = clamp(dynPlayhead.value, minLine, maxLine);
        conductorX = xOf(conductorLine);
      } else if (Number.isFinite(dynPlayhead.norm)) {
        conductorLine = minLine + clamp(dynPlayhead.norm, 0, 1) * (maxLine - minLine);
        conductorX = xOf(conductorLine);
      }
    }

    // Pages and measures locate text. Only an explicit group joins a selected
    // cue to other staves. A free playhead shows the text at its position.
    const activeAtConductor = new Set();
    if (conductorLine !== null) {
      for (const q of cues) {
        const active = conductorCue
          ? sharesMoment(q, conductorCue)
          : q.line <= conductorLine && conductorLine <= (q.endLine ?? q.line);
        if (active) activeAtConductor.add(q.id);
      }
    }

    const cueAlpha = (q) => {
      let a = 1;
      if (!matchesMode(q)) {
        a = dynMode === "recollections" && echoedSourceIds.has(q.id) ? 0.56 : 0.14;
      }
      if (!matchesLens(q)) a = Math.min(a, 0.15);
      if (focusCueIds.size && !focusCueIds.has(q.id)) a = Math.min(a, 0.16);
      if (conductorLine !== null && activeAtConductor.size && !activeAtConductor.has(q.id)) {
        // Keep echoed origin of an active recollection visible at medium alpha
        const isOriginOfActive = (echoChildren.get(q.id) || []).some((ch) => activeAtConductor.has(ch.id));
        a = Math.min(a, isOriginOfActive ? 0.62 : 0.34);
      }
      return a;
    };

    // 1. Top Notation Key & Acoustic Census Strip
    scene.rect(marginL, legendY, fullW, legendH, {
      rx: 4,
      fill: T.panel,
      stroke: T.border,
      sw: 0.9,
      layer: "bands",
    });

    const legItems = [
      { kind: "direction", label: "Stage Cue / Direction", cat: "external" },
      { kind: "sung", label: "Sung / Vocal Imitation", cat: "voice" },
      { kind: "spoken", label: "Spoken Voice / Bar", cat: "voice" },
      { kind: "interruption", label: "Interruption / Fermata", cat: "recollection" },
      { kind: "reported", label: "Recollection & Echo Tie", cat: "recollection" },
    ];
    let lx = marginL + 14;
    const ly = legendY + legendH * 0.5;
    for (const li of legItems) {
      const pal = categoryPalette(li.cat, T);
      drawCueGlyph(scene, li.kind, lx + 4, ly + (li.kind === "direction" || li.kind === "sung" ? 3 : 0), pal, T, {
        scale: 0.62,
        layer: "legend",
      });
      lx += 17;
      scene.text(li.label, lx, ly + 3.2, {
        size: 8.4,
        weight: 700,
        fill: T.pen,
        anchor: "start",
        layer: "legend",
      });
      lx += measureW(li.label, 8.4) + 16;
    }

    // Acoustic Census right side of legend bar
    const visibleCues = cues.filter((q) => matchesMode(q) && matchesLens(q) && (!focusCueIds.size || focusCueIds.has(q.id)));
    const directCount = visibleCues.filter((q) => q.kind === "direction").length;
    const voiceCount = visibleCues.filter((q) => q.kind === "sung" || q.kind === "spoken").length;
    const reportCount = visibleCues.filter((q) => q.kind === "reported" || q.kind === "interruption" || q.kind === "resumption").length;
    const censusTxt = `${directCount} Cues · ${voiceCount} Voices · ${reportCount} Reports`;
    scene.badge(censusTxt, rightEdge - 8, ly, {
      anchor: "end",
      size: 8.1,
      bg: T.panelAlt,
      border: T.border,
      color: T.pen,
      layer: "legend",
    });

    // 2. Synchronized Measure / Through-Line Ruler
    scene.rect(marginL, rulerY, staveRailW, rulerH, {
      rx: 4,
      fill: T.panelAlt,
      stroke: T.border,
      sw: 0.9,
      layer: "bands",
    });
    const fAxis = fitCal(axisLabel.toUpperCase(), staveRailW - 18, 8.6, 7.0, { ls: 1.3 });
    scene.text(fAxis.text, marginL + staveRailW * 0.5, rulerY + 15.5, {
      size: fAxis.size,
      weight: 700,
      ls: 1.3,
      fill: T.trim,
      anchor: "middle",
      layer: "titles",
    });
    scene.text(`Range ${Math.round(minLine)} – ${Math.round(maxLine)} · ${cues.length} entries`, marginL + staveRailW * 0.5, rulerY + 29, {
      size: 7.9,
      italic: true,
      fill: T.muted,
      anchor: "middle",
      layer: "titles",
    });

    scene.rect(scoreX0 - 6, rulerY, scoreW + 12, rulerH, {
      rx: 4,
      fill: T.panel,
      stroke: T.border,
      sw: 0.9,
      layer: "bands",
    });

    // Section / Measure bands on top of ruler if present
    for (const sec of rawSections) {
      if (!sec || !Number.isFinite(sec.startLine)) continue;
      const sx0 = clamp(xOf(sec.startLine), scoreX0, scoreX1);
      const sx1 = clamp(xOf(sec.endLine ?? sec.startLine + rawSpan * 0.2), sx0 + 24, scoreX1);
      scene.rect(sx0, rulerY + 2, sx1 - sx0, 14, {
        rx: 2,
        fill: T.panelAlt,
        stroke: T.border,
        sw: 0.65,
        layer: "grid",
      });
      const fSec = fitCal(sec.label || "", sx1 - sx0 - 8, 7.6, 6.5, { ls: 0.7 });
      if (fSec.text) {
        scene.text(fSec.text, (sx0 + sx1) * 0.5, rulerY + 11.5, {
          size: fSec.size,
          weight: 700,
          ls: 0.7,
          fill: T.trim,
          anchor: "middle",
          layer: "titles",
        });
      }
      // Double barline down through all staves at section start
      scene.line(sx0, rulerY + rulerH, sx0, stavesBottomY, { stroke: T.border, sw: 1.15, opacity: 0.65, layer: "grid" });
      scene.line(sx0 + 3, rulerY + rulerH, sx0 + 3, stavesBottomY, { stroke: T.border, sw: 0.65, opacity: 0.45, layer: "grid" });
    }

    // Calibrated ruler ticks & subtle vertical barlines across all staves
    const tickStep = niceStep(domMax - domMin, 10);
    const firstTick = Math.ceil(domMin / tickStep) * tickStep;
    const rulerBaseY = rulerY + rulerH;
    for (let v = firstTick; v <= domMax + 1e-6; v += tickStep) {
      const tx = xOf(v);
      if (tx < scoreX0 + 4 || tx > scoreX1 - 4) continue;
      scene.line(tx, rulerBaseY - 7, tx, rulerBaseY, { stroke: T.pen, sw: 0.9, opacity: 0.65, layer: "grid" });
      scene.line(tx, stavesTopY, tx, stavesBottomY, {
        stroke: T.grid,
        sw: 0.65,
        dash: [2.5, 4.5],
        opacity: 0.48,
        layer: "grid",
      });
      const tickStr = rawSpan >= 100 ? String(Math.round(v)).padStart(4, "0") : String(Math.round(v));
      scene.text(tickStr, tx, rulerBaseY - 11, {
        size: 8.1,
        weight: 700,
        fill: T.muted,
        anchor: "middle",
        layer: "labels",
      });
    }

    // 3. Multi-Stave Engraved Score Layout
    const nStaves = Math.max(1, staveList.length);
    const staveGap = nStaves <= 2 ? 18 : nStaves === 3 ? 14 : 10;
    const staveH = clamp((stavesTotalH - Math.max(0, nStaves - 1) * staveGap) / nStaves, 84, 240);
    const totalUsedH = nStaves * staveH + Math.max(0, nStaves - 1) * staveGap;
    const staveStartY = stavesTopY + Math.max(0, (stavesTotalH - totalUsedH) * 0.5);

    // Classic grand-staff left accolade bracket uniting all staves
    const braceX = marginL + 4;
    const braceTop = staveStartY + 4;
    const braceBot = staveStartY + totalUsedH - 4;
    const braceMid = (braceTop + braceBot) * 0.5;
    scene.path(
      `M${r2(braceX + 6)} ${r2(braceTop)} C${r2(braceX - 1)} ${r2(braceTop + 14)}, ${r2(braceX + 4)} ${r2(braceMid - 14)}, ${r2(braceX - 3)} ${r2(braceMid)}` +
        ` C${r2(braceX + 4)} ${r2(braceMid + 14)}, ${r2(braceX - 1)} ${r2(braceBot - 14)}, ${r2(braceX + 6)} ${r2(braceBot)}`,
      { fill: "none", stroke: T.pen, sw: 1.75, cap: "round", opacity: 0.78, layer: "ornaments" },
    );

    const staveLayoutById = new Map();
    staveList.forEach((st, idx) => {
      const sy = r2(staveStartY + idx * (staveH + staveGap));
      const cy = r2(sy + staveH * 0.5);
      const pal = categoryPalette(st.category, T, st.color);
      const staveCues = cues.filter((q) => q.lane === st.id);
      const staveActive =
        (!dynLens && !dynFilterIds.length && !dynMode && !focusCueIds.size) ||
        staveCues.some((q) => cueAlpha(q) > 0.4);

      staveLayoutById.set(st.id, { st, y: sy, h: staveH, cy, pal, cues: staveCues });

      scene.withAlpha(staveActive ? 1 : 0.28, () => {
        // Left Stave Cartouche
        const cartX = marginL + 12;
        const cartW = staveRailW - 12;
        scene.rect(cartX, sy, cartW, staveH, {
          rx: 4.5,
          fill: pal.bg,
          stroke: pal.stroke,
          sw: 1.05,
          layer: "bands",
        });
        scene.rect(cartX, sy, 4.2, staveH, { rx: 2, fill: pal.stroke, stroke: "none", layer: "bands" });

        const catTag = st.category === "external" ? "EXTERNAL CUE" : st.category === "voice" ? "VOCAL STAVE" : "RECOLLECTION";
        scene.text(catTag, cartX + 11, sy + 15, {
          size: 7.3,
          weight: 700,
          ls: 1.0,
          fill: pal.text,
          anchor: "start",
          layer: "titles",
        });

        drawStaveEmblem(scene, st.category, cartX + cartW - 19, sy + 18, pal.stroke, T, "ornaments");

        const titleLines = wrapCal(st.label, cartW - 44, 10.6, { maxLines: 2 });
        titleLines.forEach((ln, li) => {
          scene.text(ln, cartX + 11, sy + 32 + li * 13.5, {
            size: 10.6,
            weight: 700,
            fill: T.pen,
            anchor: "start",
            layer: "titles",
          });
        });
        if (st.subtitle && staveH >= 96) {
          const subLines = wrapCal(st.subtitle, cartW - 22, 8.0, { maxLines: 2, italic: true });
          const subBase = sy + 34 + titleLines.length * 13.5 + 4;
          subLines.forEach((ln, li) => {
            scene.text(ln, cartX + 11, subBase + li * 10.5, {
              size: 8.0,
              italic: true,
              fill: T.muted,
              anchor: "start",
              layer: "labels",
            });
          });
        }
        const visInStave = staveCues.filter((q) => matchesMode(q) && matchesLens(q)).length;
        scene.text(`${visInStave} / ${staveCues.length} marked`, cartX + 11, sy + staveH - 8.5, {
          size: 7.8,
          weight: 700,
          fill: pal.text,
          anchor: "start",
          layer: "labels",
        });

        scene.hit({
          id: st.id,
          x: cartX,
          y: sy,
          w: cartW,
          h: staveH,
          rx: 4.5,
          title: st.label,
          subtitle: `${catTag} · ${staveCues.length} entries`,
          badges: [catTag],
          note: st.subtitle || "Click to solo this stave.",
          color: pal.stroke,
          relatedIds: staveCues.map((q) => q.id),
          meta: { kind: "stave", category: st.category },
        });

        // Right Stave Track Surface
        scene.rect(scoreX0 - 6, sy, scoreW + 12, staveH, {
          rx: 4,
          fill: T.panel,
          stroke: T.border,
          sw: 0.9,
          layer: "bands",
        });
        // Subtle category wash
        scene.rect(scoreX0 - 5, sy + 1, scoreW + 10, staveH - 2, {
          rx: 3.5,
          fill: pal.bg,
          fillOp: T.ink ? 0.35 : 0.45,
          stroke: "none",
          layer: "bands",
        });

        // Engraved horizontal stave lines
        const nLines = clamp(Math.round(st.staffLines || 3), 2, 5);
        const lineGap = nLines === 5 ? 8.0 : nLines === 3 ? 11.5 : 16.0;
        const staffSpan = (nLines - 1) * lineGap;
        const staffTop = cy - staffSpan * 0.5;
        for (let i = 0; i < nLines; i++) {
          const lyPos = r2(staffTop + i * lineGap);
          scene.line(scoreX0 - 4, lyPos, scoreX1 + 4, lyPos, {
            stroke: T.border,
            sw: i === Math.floor(nLines / 2) ? 0.95 : 0.72,
            dash: st.category === "recollection" && i === nLines - 1 ? [4, 3] : undefined,
            opacity: T.dark ? 0.62 : 0.78,
            layer: "grid",
          });
        }
        // Opening barline & double closing final barline
        scene.line(scoreX0 - 4, staffTop, scoreX0 - 4, staffTop + staffSpan, {
          stroke: pal.stroke,
          sw: 1.8,
          layer: "grid",
        });
        scene.line(scoreX1 + 1, staffTop, scoreX1 + 1, staffTop + staffSpan, {
          stroke: T.pen,
          sw: 0.9,
          opacity: 0.75,
          layer: "grid",
        });
        scene.line(scoreX1 + 4.5, staffTop, scoreX1 + 4.5, staffTop + staffSpan, {
          stroke: T.pen,
          sw: 2.2,
          opacity: 0.85,
          layer: "grid",
        });
      });
    });

    // Compute exact (x, y) for every cue (packing coincident / overlapping bars into clean sub-lanes)
    const cuePos = new Map();
    for (const st of staveList) {
      const sl = staveLayoutById.get(st.id);
      const stCues = sl.cues;
      // Pack overlapping durations/coincident lines into sub-lanes: 0, -1, +1, -2, +2
      const laneEndX = [];
      const subLaneStep = Math.min(18, sl.h * 0.17);
      for (const q of stCues) {
        const x0 = xOf(q.line);
        const x1 = q.endLine !== null ? Math.max(x0 + 18, xOf(q.endLine)) : x0 + 14;
        let subIdx = 0;
        while (subIdx < laneEndX.length && laneEndX[subIdx] > x0 - 4) subIdx++;
        laneEndX[subIdx] = x1;
        const offsetSign = subIdx === 0 ? 0 : subIdx % 2 === 1 ? -Math.ceil(subIdx / 2) : Math.ceil(subIdx / 2);
        const cy = r2(clamp(sl.cy + offsetSign * subLaneStep, sl.y + 24, sl.y + sl.h - 24));
        cuePos.set(q.id, { x: x0, x1: q.endLine !== null ? xOf(q.endLine) : x0, y: cy, stave: sl, subIdx });
      }
    }

    // 4. Render Backward Recollection / Echo Ties (drawn before cue heads so glyphs sit cleanly on top!)
    const echoBoxes = [];
    for (const q of cues) {
      if (!q.echoOf || !cueById.has(q.echoOf)) continue;
      const src = cueById.get(q.echoOf);
      const pFrom = cuePos.get(q.id);
      const pTo = cuePos.get(src.id);
      if (!pFrom || !pTo) continue;

      const pal = categoryPalette(q.category, T, q.color);
      const tieId = `tie:${src.id}->${q.id}`;
      const isFocusedTie = focusTieKey === tieId || (focusCueIds.has(q.id) && focusCueIds.has(src.id));
      const a = Math.min(cueAlpha(q), Math.max(cueAlpha(src), dynMode === "recollections" ? 0.72 : 0.14));

      scene.withAlpha(isFocusedTie ? 1 : a, () => {
        const dx = pFrom.x - pTo.x;
        const sameStave = q.lane === src.lane;
        const curveLift = sameStave ? -clamp(Math.abs(dx) * 0.22 + 22, 24, 52) : (pTo.y < pFrom.y ? -22 : 22);
        const cp1x = r2(pFrom.x - dx * 0.3);
        const cp1y = r2(pFrom.y + curveLift);
        const cp2x = r2(pTo.x + dx * 0.32);
        const cp2y = r2(pTo.y + curveLift);
        const dTie = `M${pFrom.x} ${pFrom.y} C${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${pTo.x} ${pTo.y}`;

        // Paper halo + curved dashed/dotted echo tie
        scene.path(dTie, { fill: "none", stroke: T.paper, sw: isFocusedTie ? 4.8 : 3.6, opacity: 0.78, layer: "links" });
        scene.path(dTie, {
          fill: "none",
          stroke: pal.stroke,
          sw: isFocusedTie ? 2.2 : 1.55,
          dash: isFocusedTie ? [6, 2.5] : [4.5, 3.2],
          cap: "round",
          layer: "links",
        });

        // Backward arrow barb near the earlier source cue
        const tEnd = 0.94;
        const mt = 1 - tEnd;
        const ax = mt * mt * mt * pFrom.x + 3 * mt * mt * tEnd * cp1x + 3 * mt * tEnd * tEnd * cp2x + tEnd * tEnd * tEnd * pTo.x;
        const ay = mt * mt * mt * pFrom.y + 3 * mt * mt * tEnd * cp1y + 3 * mt * tEnd * tEnd * cp2y + tEnd * tEnd * tEnd * pTo.y;
        const ang = Math.atan2(pTo.y - ay, pTo.x - ax);
        scene.arrow(pTo.x - Math.cos(ang) * 8, pTo.y - Math.sin(ang) * 8, ang, {
          fill: pal.stroke,
          len: 7.2,
          halfW: 3.1,
          layer: "links",
        });

        // Micro "ECHO" tag at curve apex
        const mx = r2(0.125 * pFrom.x + 0.375 * cp1x + 0.375 * cp2x + 0.125 * pTo.x);
        const my = r2(0.125 * pFrom.y + 0.375 * cp1y + 0.375 * cp2y + 0.125 * pTo.y);
        const b = scene.badge(q.kind === "sung" ? "REPEAT" : "ECHO", mx, my, {
          size: 6.8,
          padX: 4.5,
          h: 12.5,
          bg: T.panel,
          border: pal.stroke,
          color: pal.text,
          layer: "annotations",
        });
        echoBoxes.push(b);
        scene.hit({
          id: tieId,
          x: b.x,
          y: b.y,
          w: b.w,
          h: b.h,
          rx: 4,
          title: `Echo Tie: ${q.sound}`,
          subtitle: `${q.agent} (${q.locator}) recalls ${src.agent} (${src.locator})`,
          badges: ["BACKWARD TIE", q.kind.toUpperCase()],
          note: "Preserves distinction between original sound attack and later report/repetition without multiplying attacks.",
          color: pal.stroke,
          relatedIds: [src.id, q.id],
          meta: { kind: "tie", sourceId: src.id, reportId: q.id },
        });
      });
    }

    // 5. Render Cue Glyphs, Sustained Voice Bars, Dynamic Intensity Marks & Collision-Free Callouts
    for (const st of staveList) {
      const sl = staveLayoutById.get(st.id);
      const placedLabels = [...echoBoxes];
      const collides = (x, y, w, h) =>
        placedLabels.some((b) => x < b.x + b.w + 5 && x + w + 5 > b.x && y < b.y + b.h + 2 && y + h + 2 > b.y);

      for (const q of sl.cues) {
        const p = cuePos.get(q.id);
        const pal = categoryPalette(q.category, T, q.color);
        const a = cueAlpha(q);
        const isFoc = dynFocusId === q.id || activeAtConductor.has(q.id);

        scene.withAlpha(a, () => {
          // Ruler position pip at top
          scene.path(
            `M${p.x} ${r2(rulerBaseY - 4)} L${r2(p.x + 3.2)} ${r2(rulerBaseY)} L${p.x} ${r2(rulerBaseY + 4)} L${r2(p.x - 3.2)} ${r2(rulerBaseY)} Z`,
            { fill: pal.stroke, stroke: T.panel, sw: 0.7, layer: "nodes" },
          );

          // Subtle cue drop-tick onto stave
          scene.line(p.x, sl.y + 4, p.x, sl.y + sl.h - 4, {
            stroke: pal.stroke,
            sw: 0.7,
            dash: [2, 3],
            opacity: 0.34,
            layer: "grid",
          });

          // Untied off-excerpt tail for reported cues with no echoOf
          if (q.kind === "reported" && !q.echoOf && !q.syncGroup) {
            const tailX = Math.max(scoreX0, p.x - 24);
            scene.line(tailX, p.y, p.x - 8, p.y, {
              stroke: pal.stroke,
              sw: 1.2,
              dash: [2.5, 2.5],
              opacity: 0.75,
              layer: "links",
            });
            scene.path(`M${r2(tailX + 4)} ${r2(p.y - 2.6)} L${r2(tailX)} ${r2(p.y)} L${r2(tailX + 4)} ${r2(p.y + 2.6)}`, {
              fill: "none",
              stroke: pal.stroke,
              sw: 1.1,
              cap: "round",
              layer: "links",
            });
          }

          // Sustained duration / overlapping voice bar if endLine > line
          if (q.endLine !== null && p.x1 > p.x + 4) {
            const bw = r2(p.x1 - p.x);
            const bh = 12;
            scene.rect(p.x, r2(p.y - bh * 0.5), bw, bh, {
              rx: 5,
              fill: pal.tint,
              fillOp: 0.92,
              stroke: pal.stroke,
              sw: 1.4,
              dash: q.category === "recollection" ? [4, 2.5] : undefined,
              layer: "nodes",
            });
            // Sustained slur arc beneath duration bar
            scene.path(
              `M${r2(p.x + 4)} ${r2(p.y + bh * 0.5 + 2)} Q${r2(p.x + bw * 0.5)} ${r2(p.y + bh * 0.5 + 9)} ${r2(p.x1 - 4)} ${r2(p.y + bh * 0.5 + 2)}`,
              { fill: "none", stroke: pal.stroke, sw: 1.1, opacity: 0.8, layer: "links" },
            );
          }

          // Active focus halo
          if (isFoc) {
            scene.circle(p.x, p.y, 13.5, {
              fill: pal.stroke,
              fillOp: T.ink ? 0.08 : 0.16,
              stroke: pal.stroke,
              sw: 1.3,
              layer: "hud",
            });
          }

          // Primary pure-vector cue glyph
          drawCueGlyph(scene, q.kind, p.x, p.y, pal, T, { scale: 1.0, layer: "nodes" });

          // Optional dynamic intensity marking (p / mf / f + micro loudness bar)
          if (q.dynamic || q.intensity !== null) {
            const dyY = r2(p.y + 16);
            if (q.dynamic) {
              scene.text(q.dynamic, p.x, dyY, {
                size: 8.6,
                italic: true,
                weight: 700,
                fill: pal.text,
                anchor: "middle",
                layer: "annotations",
              });
            }
            if (q.intensity !== null) {
              const barW = 24;
              const bx = r2(p.x - barW * 0.5);
              const by = r2(dyY + (q.dynamic ? 3 : -3));
              scene.rect(bx, by, barW, 3.2, { rx: 1.5, fill: T.border, fillOp: 0.4, stroke: "none", layer: "annotations" });
              scene.rect(bx, by, r2(barW * q.intensity), 3.2, { rx: 1.5, fill: pal.stroke, stroke: "none", layer: "annotations" });
            }
          }

          // Collision-free callout label (Sound + Agent)
          const fSound = fitCal(q.sound, 132, 9.2, 7.6);
          const fAgent = fitCal(q.agent, 132, 7.9, 6.8, { italic: true });
          const tagW = r2(clamp(Math.max(measureW(fSound.text, fSound.size), measureW(fAgent.text, fAgent.size, { italic: true })) + 14, 58, 146));
          const tagH = 26;

          const candidates = [
            sl.y + 6,
            sl.y + sl.h - tagH - 6,
            sl.y + 6 + tagH + 4,
            sl.y + sl.h - tagH * 2 - 10,
          ].filter((yy) => yy >= sl.y + 3 && yy + tagH <= sl.y + sl.h - 3);

          let tx = r2(clamp(p.x - tagW * 0.5, scoreX0 - 2, scoreX1 - tagW + 2));
          let ty = candidates[0] ?? r2(sl.y + 5);
          let placed = false;
          for (const cyCand of candidates) {
            for (const dxShift of [0, 18, -18, 36, -36]) {
              const cxCand = r2(clamp(tx + dxShift, scoreX0 - 2, scoreX1 - tagW + 2));
              if (!collides(cxCand, cyCand, tagW, tagH)) {
                tx = cxCand;
                ty = r2(cyCand);
                placed = true;
                break;
              }
            }
            if (placed) break;
          }
          placedLabels.push({ x: tx, y: ty, w: tagW, h: tagH });

          // Fine stem connecting glyph to label pill
          const stemY = ty + tagH < p.y ? ty + tagH : ty > p.y ? ty : p.y;
          scene.line(p.x, r2(p.y + (stemY < p.y ? -9 : 9)), r2(clamp(p.x, tx + 6, tx + tagW - 6)), r2(stemY), {
            stroke: pal.stroke,
            sw: 0.7,
            opacity: 0.55,
            layer: "annotations",
          });

          scene.rect(tx, ty, tagW, tagH, {
            rx: 3,
            fill: T.panel,
            fillOp: 0.94,
            stroke: isFoc ? pal.stroke : T.border,
            sw: isFoc ? 1.35 : 0.75,
            layer: "annotations",
          });
          scene.text(fSound.text, tx + tagW * 0.5, ty + 10.8, {
            size: fSound.size,
            weight: 700,
            fill: T.pen,
            anchor: "middle",
            layer: "labels",
          });
          scene.text(fAgent.text, tx + tagW * 0.5, ty + 21.4, {
            size: fAgent.size,
            italic: true,
            weight: 600,
            fill: pal.text,
            anchor: "middle",
            layer: "labels",
          });

          const relIds = [
            st.id,
            ...cues.filter((c) => c !== q && sharesMoment(q, c)).map((c) => c.id),
            ...(q.echoOf ? [q.echoOf, `tie:${q.echoOf}->${q.id}`] : []),
            ...(echoChildren.get(q.id) || []).flatMap((ch) => [ch.id, `tie:${q.id}->${ch.id}`]),
          ];
          scene.hit({
            id: q.id,
            x: Math.min(tx, p.x - 10),
            y: Math.min(ty, p.y - 10),
            w: Math.max(tx + tagW, p.x + 10, p.x1 + 4) - Math.min(tx, p.x - 10),
            h: Math.max(ty + tagH, p.y + 10) - Math.min(ty, p.y - 10),
            rx: 4,
            title: `${q.sound} — ${q.agent}`,
            subtitle: `${q.locator} · ${st.label}`,
            badges: [q.kind.toUpperCase(), q.evidence.toUpperCase(), ...(q.dynamic ? [q.dynamic] : [])],
            note: [
              q.echoOf ? `Echoes ${cueById.get(q.echoOf)?.sound || q.echoOf} (${cueById.get(q.echoOf)?.locator || q.echoOf}).` : "",
              q.note,
            ]
              .filter(Boolean)
              .join(" "),
            color: pal.stroke,
            relatedIds: Array.from(new Set(relIds)),
            meta: { kind: "cue", line: q.line, lane: q.lane, cueKind: q.kind, agent: q.agent, clickPatch: { step: cues.indexOf(q), focusId: null } },
          });
        });
      }
    }

    // 6. Live Vertical Conductor Bar (when dv.step or dv.playhead is active)
    if (conductorX !== null && conductorLine !== null) {
      const pips = [];
      for (const q of cues) {
        if (activeAtConductor.has(q.id)) {
          const p = cuePos.get(q.id);
          if (p) pips.push({ y: p.y, color: categoryPalette(q.category, T, q.color).stroke, r: 4.0 });
        }
      }
      const actList = cues.filter((q) => activeAtConductor.has(q.id));
      const barTitle = conductorCue
        ? `${conductorCue.locator} · ${conductorCue.sound}`
        : `${axisLabel} ${Math.round(conductorLine)}`;
      const barSub = actList.length
        ? actList.map((q) => `${q.agent} (${q.kind})`).slice(0, 2).join(" · ")
        : "Interval between printed cues";

      scene.drawPlayheadLine(conductorX, rulerY + 2, stavesBottomY + 4, T.ink ? T.pen : T.highlight, barTitle, {
        sublabel: barSub,
        pips,
        minX: scoreX0,
        maxX: scoreX1,
        labelY: rulerY - 12,
        layer: "hud",
      });
    }

    // 7. Bottom Passage Annotation Rail
    scene.rect(marginL, railY, fullW, railH, {
      rx: 5,
      fill: T.panel,
      stroke: T.border,
      sw: 1.0,
      layer: "bands",
    });
    const rHdrH = 24;
    scene.rect(marginL, railY, fullW, rHdrH, { rx: 5, fill: T.panelAlt, stroke: "none", layer: "bands" });
    scene.line(marginL, railY + rHdrH, marginL + fullW, railY + rHdrH, { stroke: T.border, sw: 0.85, layer: "bands" });
    scene.text("PASSAGE ANNOTATION RAIL · PRINTED LOCATORS & WITNESS ATTRIBUTION", marginL + 12, railY + 15.5, {
      size: 8.6,
      weight: 700,
      ls: 1.4,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });
    const modeSummary = dynMode
      ? `FILTER: ${dynMode.toUpperCase()} (${visibleCues.length}/${cues.length})`
      : conductorCue
        ? `CONDUCTOR: ${conductorCue.locator}`
        : focusLabel
          ? `SOLO: ${focusLabel}`
          : `${cues.length} cues in reading order`;
    scene.text(modeSummary, rightEdge - 12, railY + 15.5, {
      size: 8.1,
      italic: true,
      weight: 700,
      fill: T.muted,
      anchor: "end",
      layer: "titles",
    });

    // Select up to 7 annotation cards for the bottom rail (centered around active/focused cue if > 7)
    let railCues = cues;
    if (cues.length > 7) {
      const centerIdx = conductorCue
        ? cues.indexOf(conductorCue)
        : dynFocusId && cueById.has(dynFocusId)
          ? cues.findIndex((q) => q.id === dynFocusId)
          : 0;
      const startI = clamp(centerIdx - 3, 0, Math.max(0, cues.length - 7));
      railCues = cues.slice(startI, startI + 7);
    }

    const cardPad = 8;
    const cardW = (fullW - cardPad * (railCues.length + 1)) / Math.max(1, railCues.length);
    const cardY = railY + rHdrH + 8;
    const cardH = railH - rHdrH - 16;

    railCues.forEach((q, idx) => {
      const cx = r2(marginL + cardPad + idx * (cardW + cardPad));
      const pal = categoryPalette(q.category, T, q.color);
      const isAct = activeAtConductor.has(q.id) || focusCueIds.has(q.id) || dynFocusId === q.id;
      const a = Math.max(0.32, cueAlpha(q));
      const p = cuePos.get(q.id);

      scene.withAlpha(a, () => {
        // Vertical sync leader from cue X down to annotation card
        if (p) {
          scene.line(p.x, stavesBottomY, clamp(p.x, cx + 12, cx + cardW - 12), railY, {
            stroke: pal.stroke,
            sw: isAct ? 1.25 : 0.65,
            dash: [2, 2.5],
            opacity: isAct ? 0.85 : 0.35,
            layer: "annotations",
          });
        }

        scene.rect(cx, cardY, cardW, cardH, {
          rx: 4,
          fill: isAct ? pal.bg : T.panel,
          stroke: isAct ? pal.stroke : T.border,
          sw: isAct ? 1.55 : 0.85,
          layer: "nodes",
        });
        scene.rect(cx, cardY, cardW, 3.5, { rx: 1.5, fill: pal.stroke, stroke: "none", layer: "nodes" });

        // Locator & kind pill
        const fLoc = fitCal(q.locator, cardW - 22, 7.6, 6.5, { ls: 0.4 });
        scene.text(fLoc.text, cx + 8, cardY + 15.5, {
          size: fLoc.size,
          weight: 700,
          ls: 0.4,
          fill: pal.text,
          anchor: "start",
          layer: "labels",
        });

        // Sound title (wrapped up to 2 lines)
        const sLines = wrapCal(q.sound, cardW - 16, 9.6, { maxLines: 2 });
        sLines.forEach((ln, li) => {
          scene.text(ln, cx + 8, cardY + 30 + li * 12.2, {
            size: 9.5,
            weight: 700,
            fill: T.pen,
            anchor: "start",
            layer: "labels",
          });
        });

        // Agent + Kind line
        const agY = cardY + 32 + sLines.length * 12.2 + 4;
        const fAg = fitCal(`${q.agent} · ${q.kind}`, cardW - 16, 8.2, 6.8, { italic: true });
        scene.text(fAg.text, cx + 8, agY, {
          size: fAg.size,
          italic: true,
          weight: 600,
          fill: T.muted,
          anchor: "start",
          layer: "labels",
        });

        // Echo / Note footer
        const footStr = q.echoOf
          ? `Echoes: ${cueById.get(q.echoOf)?.sound || q.echoOf} (${cueById.get(q.echoOf)?.line ?? ""})`
          : q.note || (q.kind === "reported" ? "Untied report (prior to excerpt)" : q.kind === "direction" ? "Direct stage cue" : `${q.evidence} attestation`);
        const fLines = wrapCal(footStr, cardW - 16, 7.8, { maxLines: 2 });
        fLines.forEach((ln, li) => {
          scene.text(ln, cx + 8, cardY + cardH - 17 + li * 9.8, {
            size: 7.7,
            weight: 600,
            fill: q.echoOf ? pal.text : T.muted,
            anchor: "start",
            layer: "labels",
          });
        });

        scene.hit({
          id: `rail:${q.id}`,
          x: cx,
          y: cardY,
          w: cardW,
          h: cardH,
          rx: 4,
          title: `${q.sound} (${q.agent})`,
          subtitle: q.locator,
          badges: [q.kind.toUpperCase(), q.evidence.toUpperCase()],
          note: footStr,
          color: pal.stroke,
          relatedIds: [q.id, q.lane, ...(q.echoOf ? [q.echoOf] : [])],
          meta: { clickPatch: { step: cues.indexOf(q), focusId: null } },
        });
      });
    });

    // 8. Dynamic Metadata & Flow-Compatible Geometry for 60fps Live Conductor Overlay
    let readout = null;
    if (isDynamic) {
      const actList = cues.filter((q) => activeAtConductor.has(q.id));
      const rTitle = conductorCue
        ? `${conductorCue.locator} · ${conductorCue.sound}`
        : conductorLine !== null
          ? `${axisLabel} ${Math.round(conductorLine)}`
          : focusLabel || (dynMode ? `Mode: ${dynMode}` : `Solo: ${dynLens || dynFilterIds[0]}`);
      const source = cueById.get(conductorCue?.echoOf);
      const rSub = actList.length
        ? [actList.map((q) => q.agent).join(", "), source && `Echo of ${source.agent} (${source.locator})`].filter(Boolean).join(" · ")
        : `${directCount} direct cues · ${voiceCount} voices · ${reportCount} reports`;
      readout = {
        title: rTitle,
        subtitle: rSub,
        summary: `${rTitle} · ${rSub}`,
        activeCueIds: actList.map((q) => q.id),
        metrics: [
          { label: "Direct Cues", value: String(directCount) },
          { label: "Voices", value: String(voiceCount) },
          { label: "Reports", value: String(reportCount) },
          ...(conductorLine !== null ? [{ label: axisLabel, value: String(Math.round(conductorLine)) }] : []),
        ],
        note: conductorCue?.note || "",
      };
    }

    const stagesMeta = cues.map((q, idx) => ({
      id: q.id,
      idx,
      x: xOf(q.line),
      place: `${q.sound} (${q.agent})`,
      date: q.locator,
      line: q.line,
      lane: q.lane,
      kind: q.kind,
    }));

    scene.setMeta({
      dynamicActive: isDynamic,
      readout,
      geometry: {
        kind: "flow",
        archetype: "flow",
        grammar: "score",
        spineLeft: r2(scoreX0),
        spineRight: r2(scoreX1),
        band1Top: r2(rulerY),
        band3Bottom: r2(stavesBottomY),
        xs: stagesMeta.map((m) => m.x),
        stages: stagesMeta,
        lineMin: minLine,
        lineMax: maxLine,
        staves: staveList.map((st) => ({ id: st.id, label: st.label, category: st.category })),
      },
    });
  }

  R.register("score", buildScore);
})();
