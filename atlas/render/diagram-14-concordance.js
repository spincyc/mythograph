// Mythograph v3 Diagram Archetype 14: "concordance" (Motif & Lexical Concordance Grid)
// Calibrated Textual Units (columns) x Motifs/Terms (rows) concordance matrix with positional
// token-offset tick strips, marginal row & column frequency histograms, exact/inflected/thematic
// token-rule toggles with live count-delta readout, and clickable passage excerpt bar.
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

  function fitCal(str, maxW, size, minSize = 6.8, opts = {}) {
    const s = String(str ?? "").trim();
    if (!s) return { size: r1(num(size, 10)), text: "" };
    let sz = num(size, 10);
    const min = num(minSize, 6.8);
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

  function fmtInt(n) {
    const v = Math.round(num(n, 0));
    return v >= 1000 ? v.toLocaleString("en-US") : String(v);
  }

  function fmtRate(per1k) {
    const v = num(per1k, 0);
    if (v <= 0) return "0.0";
    if (v >= 100) return String(Math.round(v));
    if (v >= 10) return v.toFixed(1);
    return v.toFixed(2);
  }

  function normRule(raw) {
    const s = String(raw || "exact").toLowerCase().trim();
    if (s === "inflected" || s === "plural" || s === "lemma" || s === "variant") return "inflected";
    if (s === "thematic" || s === "motif" || s === "conceptual" || s === "semantic") return "thematic";
    return "exact";
  }

  function rulePalette(rule, T, customColor = null) {
    if (T.ink) {
      if (rule === "exact") return { stroke: "#141414", fill: "#181818", tint: "#e6e6e6", bg: "#f8f8f8", text: "#121212", onFill: "#ffffff" };
      if (rule === "inflected") return { stroke: "#343434", fill: "#5a5a5a", tint: "#efefef", bg: "#fafafa", text: "#242424", onFill: "#ffffff" };
      return { stroke: "#4c4c4c", fill: "#ffffff", tint: "#f4f4f4", bg: "#ffffff", text: "#262626", onFill: "#121212" };
    }
    let base;
    if (customColor) {
      base = T.adapt(customColor, "accent");
    } else if (rule === "exact") {
      base = T.dark ? T.accent2 : "#1f5a7a";
    } else if (rule === "inflected") {
      base = T.dark ? T.highlight : "#b86b11";
    } else {
      base = T.dark ? T.accent4 : "#6a3a7a";
    }
    const stroke = T.adapt(base, "stroke");
    const tint = T.mix(T.panelAlt, base, T.dark ? 0.30 : 0.16);
    const bg = T.mix(T.panel, base, T.dark ? 0.16 : 0.07);
    const text = T.dark ? T.adapt(base, "text") : T.adapt(base, "stroke");
    const onFill = luminance(stroke) < 0.52 ? "#fbf6ea" : "#1f150c";
    return { stroke, fill: stroke, tint, bg, text, onFill };
  }

  function unionSortedOffsets(...lists) {
    const set = new Set();
    for (const arr of lists) {
      if (!Array.isArray(arr)) continue;
      for (const v of arr) {
        if (Number.isFinite(v) && v >= 0) set.add(Math.round(v));
      }
    }
    return Array.from(set).sort((a, b) => a - b);
  }

  // Normalize both research-dossier `rows[].positions[]` and matrix-style `units[] + motifs[] + cells[]`
  function normalizeConcordanceData(spec) {
    const s = spec || {};
    const units = [];
    const motifs = [];
    const motifById = new Map();
    const cellMap = new Map(); // key = `${motifId}::${unitId}`

    const metaMotifMap = new Map();
    for (const m of [...(Array.isArray(s.motifs) ? s.motifs : []), ...(Array.isArray(s.terms) ? s.terms : [])]) {
      if (!m) continue;
      const obj = typeof m === "string" ? { id: m, term: m, label: m } : m;
      const id = String(obj.id || obj.term || obj.label || "");
      if (!id) continue;
      metaMotifMap.set(id.toLowerCase(), obj);
      if (obj.term) metaMotifMap.set(String(obj.term).toLowerCase(), obj);
    }

    const addMotif = (rawId, extra = {}) => {
      const id = String(rawId || "");
      if (!id) return null;
      if (motifById.has(id)) return motifById.get(id);
      const meta = metaMotifMap.get(id.toLowerCase()) || {};
      const term = String(extra.term || meta.term || id);
      const label = String(extra.label || meta.label || term);
      const explicitRule = extra.rule || meta.rule || meta.matchKind || null;
      const obj = {
        id,
        term,
        label,
        rule: explicitRule ? normRule(explicitRule) : "exact",
        explicitRule: Boolean(explicitRule),
        group: String(extra.group || meta.group || meta.lemma || ""),
        inflectedOf: extra.inflectedOf || meta.inflectedOf || null,
        color: extra.color || meta.color || null,
        note: String(extra.note || meta.note || ""),
        origIdx: motifs.length,
      };
      motifById.set(id, obj);
      motifs.push(obj);
      return obj;
    };

    // Format A: research dossier `rows[]` (each row is a textual unit with `positions: [{ term, offsets }]`)
    if (Array.isArray(s.rows) && s.rows.length) {
      // Seed motif order from explicit motifs/terms first, then from first row's positions
      for (const m of Array.isArray(s.motifs) ? s.motifs : Array.isArray(s.terms) ? s.terms : []) {
        if (!m) continue;
        const obj = typeof m === "string" ? { id: m, term: m, label: m } : m;
        addMotif(obj.id || obj.term || obj.label, obj);
      }

      s.rows.forEach((row, rIdx) => {
        if (!row) return;
        const uid = String(row.id || `u-${rIdx}`);
        const rawLoc = String(row.locator || row.label || uid);
        const shortLbl = row.shortLabel
          ? String(row.shortLabel)
          : row.label
            ? String(row.label)
            : uid
                .replace(/^ch-/i, "Ch. ")
                .replace(/^v-/i, "v.")
                .replace(/^sec-/i, "§");
        const tokens = Number.isFinite(row.tokens) ? Math.max(0, Math.round(row.tokens)) : 0;
        const unavailable = Boolean(row.unavailable || row.status === "unavailable" || (tokens === 0 && !Array.isArray(row.positions)));
        units.push({
          id: uid,
          label: String(row.label || rawLoc),
          shortLabel: shortLbl,
          locator: rawLoc,
          tokens,
          unavailable,
          sha256: row.sha256 ? String(row.sha256) : "",
          evidence: String(row.evidence || "primary"),
          group: row.group ? String(row.group) : "",
          excerpt: row.excerpt ? String(row.excerpt) : "",
          idx: rIdx,
        });

        for (const pos of Array.isArray(row.positions) ? row.positions : []) {
          if (!pos) continue;
          const mid = String(pos.motifId || pos.term || pos.id || "");
          if (!mid) continue;
          const motif = addMotif(mid, pos);
          const rawOff = Array.isArray(pos.offsets) ? pos.offsets.filter((x) => Number.isFinite(x) && x >= 0).sort((a, b) => a - b) : [];
          const exOff = Array.isArray(pos.exactOffsets) ? pos.exactOffsets : motif.rule === "exact" ? rawOff : [];
          const infOff = Array.isArray(pos.inflectedOffsets) ? pos.inflectedOffsets : motif.rule === "inflected" ? rawOff : [];
          const thmOff = Array.isArray(pos.thematicOffsets) ? pos.thematicOffsets : motif.rule === "thematic" ? rawOff : [];
          const exactCount = Number.isFinite(pos.exact) ? Math.max(0, Math.round(pos.exact)) : exOff.length;
          const inflectedCount = Number.isFinite(pos.inflected) ? Math.max(0, Math.round(pos.inflected)) : infOff.length;
          const thematicCount = Number.isFinite(pos.thematic) ? Math.max(0, Math.round(pos.thematic)) : thmOff.length;
          cellMap.set(`${motif.id}::${uid}`, {
            motifId: motif.id,
            unitId: uid,
            exactOffsets: exOff,
            inflectedOffsets: infOff,
            thematicOffsets: thmOff,
            exactCount,
            inflectedCount,
            thematicCount,
            excerpt: pos.excerpt ? String(pos.excerpt) : "",
            locator: pos.locator ? String(pos.locator) : rawLoc,
            unavailable,
          });
        }
      });
    } else {
      // Format B: `units`/`sections`/`columns` + `motifs`/`terms` + `cells`/`occurrences`
      const rawUnits = Array.isArray(s.units) ? s.units : Array.isArray(s.sections) ? s.sections : Array.isArray(s.columns) ? s.columns : [];
      const rawMotifs = Array.isArray(s.motifs) ? s.motifs : Array.isArray(s.terms) ? s.terms : [];
      for (const rm of rawMotifs) {
        if (!rm) continue;
        const obj = typeof rm === "string" ? { id: rm, term: rm, label: rm } : rm;
        addMotif(obj.id || obj.term || obj.label, obj);
      }
      rawUnits.forEach((ru, uIdx) => {
        if (!ru) return;
        const uid = String(ru.id || `u-${uIdx}`);
        units.push({
          id: uid,
          label: String(ru.label || ru.title || uid),
          shortLabel: String(ru.shortLabel || ru.short || ru.label || uid),
          locator: String(ru.locator || ru.label || uid),
          tokens: Number.isFinite(ru.tokens) ? Math.max(0, Math.round(ru.tokens)) : 1000,
          unavailable: Boolean(ru.unavailable || ru.status === "unavailable"),
          sha256: ru.sha256 ? String(ru.sha256) : "",
          evidence: String(ru.evidence || "primary"),
          group: ru.group ? String(ru.group) : "",
          excerpt: ru.excerpt ? String(ru.excerpt) : "",
          idx: uIdx,
        });
      });

      const rawCells = Array.isArray(s.cells) ? s.cells : Array.isArray(s.occurrences) ? s.occurrences : [];
      for (const rc of rawCells) {
        if (!rc) continue;
        const mid = String(rc.motifId || rc.term || rc.motif || "");
        const uid = String(rc.unitId || rc.sectionId || rc.unit || rc.column || "");
        if (!mid || !uid) continue;
        const motif = addMotif(mid, {});
        const exOff = Array.isArray(rc.exactOffsets)
          ? rc.exactOffsets
          : Array.isArray(rc.offsets) && motif.rule === "exact"
            ? rc.offsets
            : [];
        const infOff = Array.isArray(rc.inflectedOffsets)
          ? rc.inflectedOffsets
          : Array.isArray(rc.offsets) && motif.rule === "inflected"
            ? rc.offsets
            : [];
        const thmOff = Array.isArray(rc.thematicOffsets)
          ? rc.thematicOffsets
          : Array.isArray(rc.offsets) && motif.rule === "thematic"
            ? rc.offsets
            : [];
        const exactCount = Number.isFinite(rc.exact)
          ? Math.max(0, Math.round(rc.exact))
          : exOff.length || (Number.isFinite(rc.count) && motif.rule === "exact" ? Math.round(rc.count) : 0);
        const inflectedCount = Number.isFinite(rc.inflected)
          ? Math.max(0, Math.round(rc.inflected))
          : infOff.length || (Number.isFinite(rc.count) && motif.rule === "inflected" ? Math.round(rc.count) : 0);
        const thematicCount = Number.isFinite(rc.thematic)
          ? Math.max(0, Math.round(rc.thematic))
          : thmOff.length || (Number.isFinite(rc.count) && motif.rule === "thematic" ? Math.round(rc.count) : 0);
        cellMap.set(`${motif.id}::${uid}`, {
          motifId: motif.id,
          unitId: uid,
          exactOffsets: exOff.sort((a, b) => a - b),
          inflectedOffsets: infOff.sort((a, b) => a - b),
          thematicOffsets: thmOff.sort((a, b) => a - b),
          exactCount,
          inflectedCount,
          thematicCount,
          excerpt: rc.excerpt ? String(rc.excerpt) : "",
          locator: rc.locator ? String(rc.locator) : "",
          unavailable: Boolean(rc.unavailable),
        });
      }
    }

    // Auto-detect singular/plural morphological pairs when rule wasn't explicitly set
    // (e.g., Moby-Dick "doubloon" <-> "doubloons", Psalm 118 "way" <-> "ways")
    const termLookup = new Map(motifs.map((m) => [m.term.toLowerCase(), m]));
    for (const m of motifs) {
      if (m.inflectedOf) continue;
      const t = m.term.toLowerCase();
      let base = null;
      if (t.endsWith("es") && t.length > 3 && termLookup.has(t.slice(0, -2))) base = termLookup.get(t.slice(0, -2));
      else if (t.endsWith("s") && t.length > 2 && termLookup.has(t.slice(0, -1))) base = termLookup.get(t.slice(0, -1));
      if (base && base.id !== m.id) {
        m.inflectedOf = base.id;
        if (!m.group) m.group = base.term;
        if (!base.group) base.group = base.term;
        if (!m.explicitRule) {
          m.rule = "inflected";
          // Re-tag cells of this auto-inflected motif so its offsets/counts register as inflected!
          for (const u of units) {
            const c = cellMap.get(`${m.id}::${u.id}`);
            if (c && c.inflectedCount === 0 && c.exactCount > 0) {
              c.inflectedOffsets = c.exactOffsets;
              c.inflectedCount = c.exactCount;
              c.exactOffsets = [];
              c.exactCount = 0;
            }
          }
        }
      }
    }

    // Ensure every (motif, unit) pair has a cell record
    for (const m of motifs) {
      for (const u of units) {
        const key = `${m.id}::${u.id}`;
        if (!cellMap.has(key)) {
          cellMap.set(key, {
            motifId: m.id,
            unitId: u.id,
            exactOffsets: [],
            inflectedOffsets: [],
            thematicOffsets: [],
            exactCount: 0,
            inflectedCount: 0,
            thematicCount: 0,
            excerpt: "",
            locator: u.locator,
            unavailable: u.unavailable,
          });
        }
      }
    }

    // Parse optional explicit passage excerpts
    const excerpts = Array.isArray(s.excerpts) ? s.excerpts.filter(Boolean) : [];

    return { units, motifs, motifById, cellMap, excerpts };
  }

  // With no measured text there is no grid, denominator or meaningful rule switch.
  // Keep publication order intact while a lens brings individual passages forward.
  function buildSceneIndex(scene, s, c, geo, dv, units) {
    const T = theme(c);
    const { leftX, rightX, topY, height, width } = drawPlateChrome(scene, c, {
      title: s.work, subtitle: geo.subtitle, edition: geo.edition, ...s.header,
    });
    const { inset } = s;
    const events = inset?.events || [];
    const steps = geo.dynamic?.scrubber?.stops;
    const stepId = steps?.find(st => st.value === dv?.step)?.id ?? units[dv?.step]?.id;
    // Legacy links may name a motif, a cell or one of the original excerpt cards.
    const focus = dv?.focusId;
    const cell = focus?.startsWith("cell:") ? focus.split(":") : null;
    const excerpt = focus && s.excerpts?.find(ex => ex.id === focus);
    const focusId = cell?.[2] || excerpt?.unitId || focus;
    const lensId = dv?.lens || cell?.[1] || excerpt?.motifId || focus;
    const lens = s.motifs?.find(m => m.id === lensId);
    const selection = stepId || focusId;
    const stripWidth = inset ? 790 : width;
    const stepHeight = height / units.length;

    function panel(item, kind, box, marked = false, index = null) {
      const { x, y, w, h } = box;
      const selected = item.id === selection;
      const color = kind === "scene" ? T.accent2 : T.accent;
      const ink = selected ? T.pen : color;
      const bg = kind === "scene" ? T.panel : T.panelAlt;
      const title = item.label;
      const note = (item.excerpt || item.locator || title).replace(/^Paraphrase · /, "");
      const subtitle = item.locator || item.shortLabel || "";
      const evidence = item.evidence || "inferred";
      scene.rect(x, y, w, h, {
        rx: 4, fill: selected || marked ? T.mix(bg, color, 0.12) : bg,
        stroke: selected ? T.pen : marked ? color : T.border, sw: selected ? 2.5 : 1, layer: "nodes",
      });
      if (marked || selected) scene.rect(x + 5, y + 5, 6, h - 10, { fill: ink, layer: "nodes" });
      const text = (str, dx, dy, size, opts = {}) => scene.text(str, x + dx, y + dy, {
        size, fill: T.pen, anchor: "start", layer: "labels", ...opts,
      });
      const stacked = kind !== "scene";
      const textX = stacked ? 24 : inset ? 301 : 414;
      const titleWidth = stacked ? w - 48 : textX - 48;
      const heading = fitCal(title, titleWidth, stacked ? 23 : 20, 14);
      text(heading.text, 24, stacked ? 35 : h / 2 - 6, heading.size, { fill: ink });
      const loc = fitCal(subtitle, titleWidth, stacked ? 17 : 16, 12, { italic: true });
      text(loc.text, 24, stacked ? 60 : h / 2 + 20, loc.size, { italic: true });
      const size = stacked ? 18 : 17;
      const lines = wrapCal(note, w - textX - 28, size);
      const first = stacked ? 92 : (h - (lines.length - 1) * 24) / 2;
      lines.forEach((line, i) => text(line, textX, first + i * 24, size, { weight: 500 }));
      text(evidence.toUpperCase(), w - 18, h - 9, 10, { anchor: "end", ls: 1.1, fill: T.muted });
      const relatedIds = kind === "inset" ? events.map(e => e.id)
        : kind === "event" ? [inset.id, item.unitId]
          : events.filter(e => e.unitId === item.id).map(e => e.id);
      const clickPatch = kind === "scene"
        ? { step: steps?.find(st => st.id === item.id)?.value ?? index, focusId: null }
        : { step: null, focusId: item.id };
      scene.hit({
        ...box, id: item.id, title, subtitle, note, badges: [evidence], color, relatedIds,
        meta: {
          kind, clickPatch, refs: item.refs || [],
          ...(kind === "event" ? { eventId: item.id } : {}),
        },
      });
    }

    units.forEach((u, i) => {
      const passage = lens && s.cells?.find(cell => cell.unitId === u.id && cell.motifId === lens.id && cell.excerpt);
      const marked = lens && (u.motifIds ? u.motifIds.includes(lens.inflectedOf || lens.id) : !!passage);
      const item = marked && !u.motifIds ? { ...u, ...passage, refs: passage.refs } : u;
      panel(item, "scene", { x: leftX, y: topY + i * stepHeight + 4, w: stripWidth, h: stepHeight - 8 }, marked, i);
    });
    if (inset) {
      const x = leftX + stripWidth + 32;
      const pitch = height / (events.length + 1);
      [inset, ...events].forEach((item, i) => {
        const y = topY + i * pitch;
        panel(item, i ? "event" : "inset", { x, y: y + 10, w: rightX - x, h: pitch - 20 },
          i && (item.unitId === selection || selection === inset.id));
        if (i) {
          const mid = (x + rightX) / 2;
          scene.line(mid, y - 10, mid, y + 6, { stroke: T.accent, sw: 2, layer: "links" });
          scene.path(`M${mid - 5} ${y} L${mid} ${y + 8} L${mid + 5} ${y} Z`, { fill: T.accent, layer: "links" });
        }
      });
    }
    const selected = scene.hits.find(h => h.id === selection);
    const readout = selected ? { title: selected.title, subtitle: selected.subtitle, note: selected.note }
      : lens ? { title: lens.label } : null;
    scene.setMeta({ dynamicActive: !!readout, readout, geometry: { kind: "scene-index", archetype: "concordance" } });
  }

  function buildConcordance(scene, spec, c, geo, data, dvArg = null) {
    const T = theme(c || {});
    const s = spec || {};
    const dv = unwrapDv(dvArg);

    const source = s.rows || s.units;
    if (source?.length && source.every(u => u.unavailable || u.status === "unavailable")) {
      return buildSceneIndex(scene, s, c, geo, dv, source);
    }

    const norm = normalizeConcordanceData(s);
    const { units, motifs: rawMotifs, motifById, cellMap, excerpts } = norm;

    const hdr = s.header || {};
    const title = hdr.title || data?.name || (s.work ? `${s.work} — Motif & Lexical Concordance` : "Motif & Lexical Concordance Grid");
    const subtitle =
      hdr.subtitle ||
      geo?.subtitle ||
      s.summary ||
      "Calibrated recurrence matrix comparing exact, inflected, and thematic token rules across textual units";
    const kicker = hdr.kicker || geo?.kicker || "MYTHOGRAPH · LEXICAL CONCORDANCE";
    const edition = hdr.edition || geo?.edition || s.edition || "";
    const anchorsStr = Array.isArray(s.anchors) && s.anchors.length ? `Anchors: ${s.anchors.join(" · ")}` : "";
    const chrome = drawPlateChrome(scene, c, {
      kicker,
      title,
      subtitle,
      edition,
      footerLeft: hdr.footerLeft || anchorsStr || "Solid = Exact · Hatched = Inflected · Hollow/Dotted = Thematic · Crosshatch = Unavailable (excluded from denom.)",
      footerRight: hdr.footerRight || (s.tokenizer ? `Tokenizer: ${s.tokenizer}` : "Reversible Token Concordance"),
    });

    if (!units.length || !rawMotifs.length) {
      scene.text("No textual units or motifs defined for concordance grid.", (chrome.leftX + chrome.rightX) * 0.5, (chrome.topY + chrome.bottomY) * 0.5, {
        size: 14,
        italic: true,
        fill: T.muted,
        anchor: "middle",
        layer: "labels",
      });
      scene.setMeta({ dynamicActive: false, readout: null, geometry: { kind: "matrix", archetype: "matrix", grammar: "concordance" } });
      return;
    }

    // Dynamic view resolution
    const rawMode = dv?.mode ? String(dv.mode).toLowerCase().trim() : null;
    const dynMode =
      !rawMode || rawMode === "all" || rawMode === "default"
        ? null
        : rawMode === "per-1k" || rawMode === "density" || rawMode === "rate"
          ? "density-sort"
          : rawMode === "merged" || rawMode === "expanded" || rawMode === "lemma"
            ? "thematic"
            : rawMode;
    const dynLens = dv?.lens && dv.lens !== "all" ? String(dv.lens).trim() : null;
    const dynFocusId = dv?.focusId && dv.focusId !== "all" ? String(dv.focusId).trim() : null;
    const dynFilterIds = Array.isArray(dv?.filterIds) ? dv.filterIds.map(String).filter((x) => x && x !== "all") : [];
    const dynStep = dv?.step !== undefined && dv?.step !== null && Number.isFinite(Number(dv.step))
      ? clamp(Math.round(Number(dv.step)), 0, Math.max(0, units.length - 1))
      : null;
    const isDynamic = Boolean(dynMode || dynLens || dynFocusId || dynFilterIds.length || dynStep !== null);
    const isDensity = dynMode === "density-sort";
    const isExactOnly = dynMode === "exact";
    const isThematicMode = dynMode === "thematic";

    // Processed corpus denominator (excluding unavailable units per invariant)
    const processedUnits = units.filter((u) => !u.unavailable && u.tokens > 0);
    const totalCorpusTokens = processedUnits.reduce((acc, u) => acc + u.tokens, 0);

    // Build lemma-partner lookup so in "thematic" mode singular+plural union deltas are computed reversibly!
    const childrenOfMotif = new Map(rawMotifs.map((m) => [m.id, []]));
    for (const m of rawMotifs) {
      if (m.inflectedOf && childrenOfMotif.has(m.inflectedOf)) {
        childrenOfMotif.get(m.inflectedOf).push(m);
      }
    }

    // Compute cell metrics under BOTH all-rules, exact-only, and active counting rule
    const evalCell = (m, u) => {
      const c = cellMap.get(`${m.id}::${u.id}`);
      if (!c || u.unavailable || c.unavailable) {
        return {
          unavailable: true,
          exact: 0,
          inflected: 0,
          thematic: 0,
          allTotal: 0,
          activeCount: 0,
          deltaVsExact: 0,
          deltaVsAll: 0,
          per1k: 0,
          exactOffsets: [],
          inflectedOffsets: [],
          thematicOffsets: [],
          activeOffsets: [],
          mergedInflectedPartner: 0,
          excerpt: c?.excerpt || "",
          locator: c?.locator || u.locator,
        };
      }

      const exact = c.exactCount;
      let inflected = c.inflectedCount;
      let thematic = c.thematicCount;
      let exactOffsets = c.exactOffsets;
      let inflectedOffsets = c.inflectedOffsets;
      let thematicOffsets = c.thematicOffsets;

      // In "thematic" mode, if a singular base term has inflected child rows (e.g. doubloon <- doubloons, way <- ways),
      // compute reversible union-of-offsets so the reader immediately sees the combined lemma total (e.g. 11 + 6 = 17)!
      let mergedInflectedPartner = 0;
      if (isThematicMode) {
        const kids = childrenOfMotif.get(m.id) || [];
        if (kids.length) {
          const extraInf = [];
          let extraCnt = 0;
          for (const km of kids) {
            const kc = cellMap.get(`${km.id}::${u.id}`);
            if (!kc || kc.unavailable) continue;
            extraCnt += kc.inflectedCount + kc.exactCount;
            extraInf.push(kc.inflectedOffsets, kc.exactOffsets);
          }
          if (extraCnt > 0) {
            const merged = unionSortedOffsets(inflectedOffsets, ...extraInf);
            mergedInflectedPartner = merged.length ? merged.length - inflectedOffsets.length : extraCnt;
            inflectedOffsets = merged;
            inflected = merged.length || inflected + extraCnt;
          }
        }
      }

      const allOffsets = unionSortedOffsets(c.exactOffsets, c.inflectedOffsets, c.thematicOffsets);
      const allTotal = allOffsets.length || c.exactCount + c.inflectedCount + c.thematicCount;

      let activeCount;
      let activeOffsets;
      if (isExactOnly) {
        activeCount = exact;
        activeOffsets = exactOffsets;
      } else if (isThematicMode) {
        activeOffsets = unionSortedOffsets(exactOffsets, inflectedOffsets, thematicOffsets);
        activeCount = activeOffsets.length || exact + inflected + thematic;
      } else {
        activeOffsets = allOffsets;
        activeCount = allTotal;
      }

      const per1k = u.tokens > 0 ? (activeCount * 1000) / u.tokens : 0;
      return {
        unavailable: false,
        exact,
        inflected,
        thematic,
        allTotal,
        activeCount,
        deltaVsExact: activeCount - exact,
        deltaVsAll: activeCount - allTotal,
        per1k,
        exactOffsets,
        inflectedOffsets,
        thematicOffsets,
        activeOffsets,
        mergedInflectedPartner,
        excerpt: c.excerpt || "",
        locator: c.locator || u.locator,
      };
    };

    // Evaluate full grid matrix & compute row/col totals
    const evalGrid = new Map();
    const rowStats = new Map();
    for (const m of rawMotifs) {
      let totActive = 0;
      let totAll = 0;
      let totExact = 0;
      let totInf = 0;
      let totThm = 0;
      let maxCellVal = 0;
      for (const u of units) {
        const ec = evalCell(m, u);
        evalGrid.set(`${m.id}::${u.id}`, ec);
        if (!ec.unavailable) {
          totActive += ec.activeCount;
          totAll += ec.allTotal;
          totExact += ec.exact;
          totInf += ec.inflected;
          totThm += ec.thematic;
          const v = isDensity ? ec.per1k : ec.activeCount;
          if (v > maxCellVal) maxCellVal = v;
        }
      }
      const per1k = totalCorpusTokens > 0 ? (totActive * 1000) / totalCorpusTokens : 0;
      rowStats.set(m.id, {
        totActive,
        totAll,
        totExact,
        totInf,
        totThm,
        deltaVsAll: totActive - totAll,
        deltaVsExact: totActive - totExact,
        per1k,
        maxCellVal,
      });
    }

    // Order motif rows (sort by density/frequency descending when in "density-sort" mode!)
    const motifs = isDensity
      ? [...rawMotifs].sort((a, b) => {
          const ra = rowStats.get(a.id);
          const rb = rowStats.get(b.id);
          return rb.per1k - ra.per1k || rb.totActive - ra.totActive || a.origIdx - b.origIdx;
        })
      : [...rawMotifs];

    // Column (unit) marginal stats (avoiding double-counting merged partner rows in corpus sum!)
    const colStats = new Map();
    let grandActive = 0;
    let grandAll = 0;
    let grandExact = 0;
    let maxColMetric = 1;
    for (const u of units) {
      let totActive = 0;
      let totAll = 0;
      let totExact = 0;
      let totInf = 0;
      let totThm = 0;
      let topMotif = null;
      let topVal = -1;
      for (const m of motifs) {
        const ec = evalGrid.get(`${m.id}::${u.id}`);
        if (ec.unavailable) continue;
        // Avoid double-counting an inflected child row's hits when already merged into its parent in thematic mode
        const skipDouble = isThematicMode && m.inflectedOf && motifById.has(m.inflectedOf);
        if (!skipDouble) {
          totActive += ec.activeCount;
          totExact += ec.exact;
          totInf += ec.inflected;
          totThm += ec.thematic;
        }
        totAll += ec.allTotal;
        if (ec.activeCount > topVal) {
          topVal = ec.activeCount;
          topMotif = m;
        }
      }
      const per1k = u.tokens > 0 && !u.unavailable ? (totActive * 1000) / u.tokens : 0;
      const metric = isDensity ? per1k : totActive;
      if (!u.unavailable && metric > maxColMetric) maxColMetric = metric;
      if (!u.unavailable) {
        grandActive += totActive;
        grandAll += totAll;
        grandExact += totExact;
      }
      colStats.set(u.id, { totActive, totAll, totExact, totInf, totThm, per1k, topMotif, topVal });
    }

    let maxRowMetric = 1;
    let maxCellMetric = 1;
    for (const m of motifs) {
      const rs = rowStats.get(m.id);
      const rm = isDensity ? rs.per1k : rs.totActive;
      if (rm > maxRowMetric) maxRowMetric = rm;
      if (rs.maxCellVal > maxCellMetric) maxCellMetric = rs.maxCellVal;
    }

    // Parse focusId (supports "cell:<mId>:<uId>", motif ID, or unit ID)
    let focusMotifId = null;
    let focusUnitId = null;
    if (dynFocusId) {
      if (dynFocusId.startsWith("cell:")) {
        const parts = dynFocusId.slice(5).split("::");
        if (parts.length === 2) {
          focusMotifId = parts[0];
          focusUnitId = parts[1];
        } else {
          const p2 = dynFocusId.slice(5).split(":");
          if (p2.length >= 2) {
            focusMotifId = p2[0];
            focusUnitId = p2.slice(1).join(":");
          }
        }
      } else if (motifById.has(dynFocusId)) {
        focusMotifId = dynFocusId;
      } else if (units.some((u) => u.id === dynFocusId)) {
        focusUnitId = dynFocusId;
      }
    }
    if (dynStep !== null && units[dynStep]) {
      focusUnitId = units[dynStep].id;
    }

    const filterSet = new Set(dynFilterIds.map((x) => x.toLowerCase()));
    const matchesMotifFilter = (m) => {
      if (dynLens) {
        const l = dynLens.toLowerCase();
        if (["exact", "inflected", "thematic"].includes(l)) {
          if (m.rule !== l) return false;
        } else if (m.id.toLowerCase() !== l && m.term.toLowerCase() !== l && m.group.toLowerCase() !== l) {
          // Check if lens targets a unit instead
          if (!units.some((u) => u.id.toLowerCase() === l || u.group.toLowerCase() === l)) return false;
        }
      }
      if (filterSet.size) {
        const anyMotifMatch = motifs.some((x) => filterSet.has(x.id.toLowerCase()) || filterSet.has(x.term.toLowerCase()));
        if (anyMotifMatch && !filterSet.has(m.id.toLowerCase()) && !filterSet.has(m.term.toLowerCase())) return false;
      }
      return true;
    };

    const matchesUnitFilter = (u) => {
      if (dynLens) {
        const l = dynLens.toLowerCase();
        const isUnitLens = units.some((x) => x.id.toLowerCase() === l || (x.group && x.group.toLowerCase() === l));
        if (isUnitLens && u.id.toLowerCase() !== l && u.group.toLowerCase() !== l) return false;
      }
      if (filterSet.size) {
        const anyUnitMatch = units.some((x) => filterSet.has(x.id.toLowerCase()));
        if (anyUnitMatch && !filterSet.has(u.id.toLowerCase())) return false;
      }
      return true;
    };

    // Engraving hatch patterns for Inflected & Unavailable cells (100% Ink-safe!)
    const patInflected = scene.pattern("conc_hatch_inf", {
      kind: "hatch",
      spacing: 5.5,
      angle: 45,
      color: rulePalette("inflected", T).stroke,
      op: T.ink ? 0.45 : 0.42,
      width: 1.05,
    });
    const patUnavail = scene.pattern("conc_hatch_na", {
      kind: "cross",
      spacing: 7,
      color: T.muted,
      op: T.ink ? 0.35 : 0.28,
      width: 0.75,
    });

    // Layout Geometry
    const marginL = chrome.leftX + 6;
    const rightEdge = chrome.rightX - 6;
    const fullW = rightEdge - marginL;
    const legendY = chrome.topY + 2;
    const legendH = 36; // Reserve room for a two-line chapter readout while scrubbing.
    const topHistY = legendY + legendH + 8;
    const topHistH = 104;
    const excerptH = 144;
    const matrixY = topHistY + topHistH + 6;
    const matrixH = chrome.bottomY - matrixY - excerptH - 12;
    const excerptY = matrixY + matrixH + 10;

    const leftColW = 180;
    const rightHistW = 202;
    const gridGap = 8;
    const gridX = marginL + leftColW + gridGap;
    const gridW = fullW - leftColW - rightHistW - gridGap * 2;
    const rightHistX = gridX + gridW + gridGap;

    const colW = gridW / Math.max(1, units.length);
    const rowH = matrixH / Math.max(1, motifs.length);

    // 1. Top Counting-Rule Key & Live Delta Bar
    scene.rect(marginL, legendY, fullW, legendH, {
      rx: 4,
      fill: T.panel,
      stroke: T.border,
      sw: 0.9,
      layer: "bands",
    });

    const exPal = rulePalette("exact", T);
    const infPal = rulePalette("inflected", T);
    const thmPal = rulePalette("thematic", T);
    let lx = marginL + 12;
    const ly = legendY + legendH * 0.5;
    const ruleKeys = [
      { kind: "exact", label: "Exact Match", pal: exPal },
      { kind: "inflected", label: "Inflected Form", pal: infPal },
      { kind: "thematic", label: "Thematic Match", pal: thmPal },
      { kind: "zero", label: "Measured Zero (0)", pal: null },
      { kind: "na", label: "Unavailable (excl.)", pal: null },
    ];
    for (const rk of ruleKeys) {
      if (rk.kind === "exact") {
        scene.rect(lx, ly - 5, 13, 10, { rx: 1.5, fill: rk.pal.stroke, stroke: rk.pal.stroke, sw: 0.8, layer: "legend" });
      } else if (rk.kind === "inflected") {
        scene.rect(lx, ly - 5, 13, 10, { rx: 1.5, fill: rk.pal.tint, stroke: rk.pal.stroke, sw: 0.9, layer: "legend" });
        scene.rect(lx, ly - 5, 13, 10, { rx: 1.5, fill: patInflected, stroke: "none", layer: "legend" });
      } else if (rk.kind === "thematic") {
        scene.rect(lx, ly - 5, 13, 10, { rx: 1.5, fill: T.panel, stroke: rk.pal.stroke, sw: 1.15, dash: [2.2, 1.8], layer: "legend" });
      } else if (rk.kind === "zero") {
        scene.rect(lx, ly - 5, 13, 10, { rx: 1.5, fill: T.panelAlt, stroke: T.border, sw: 0.7, layer: "legend" });
        scene.circle(lx + 6.5, ly, 1.6, { fill: T.muted, stroke: "none", layer: "legend" });
      } else {
        scene.rect(lx, ly - 5, 13, 10, { rx: 1.5, fill: patUnavail, stroke: T.border, sw: 0.7, layer: "legend" });
      }
      lx += 18;
      scene.text(rk.label, lx, ly + 3.2, {
        size: 8.3,
        weight: 700,
        fill: T.pen,
        anchor: "start",
        layer: "legend",
      });
      lx += measureW(rk.label, 8.3) + 14;
    }

    // Right side: Active Counting-Rule & Live Delta Pill
    const ruleDelta = grandActive - grandExact;
    const ruleDeltaVsAll = grandActive - grandAll;
    const modeLabel = isExactOnly
      ? `EXACT ONLY · ${fmtInt(grandActive)} (${ruleDeltaVsAll < 0 ? ruleDeltaVsAll : "0"} vs All)`
      : isThematicMode
        ? `THEMATIC / MERGED · ${fmtInt(grandActive)} (+${fmtInt(Math.max(0, ruleDelta))} over Exact)`
        : isDensity
          ? `DENSITY SORT · ${fmtRate(totalCorpusTokens ? (grandActive * 1000) / totalCorpusTokens : 0)} / 1k tok`
          : `ALL RULES · ${fmtInt(grandActive)} hits / ${fmtInt(totalCorpusTokens)} tok`;
    const pillCol = isExactOnly ? exPal.stroke : isThematicMode ? infPal.stroke : isDensity ? thmPal.stroke : T.border;
    const modeBadge = scene.badge(modeLabel, rightEdge - 8, ly, {
      anchor: "end",
      size: 8.0,
      ls: 0.4,
      minW: measureW(modeLabel, 8, { ls: 0.4 }) + 14,
      bg: isDynamic ? T.mix(T.panel, pillCol, T.ink ? 0.08 : 0.16) : T.panelAlt,
      border: pillCol,
      color: isDynamic && !T.ink ? pillCol : T.pen,
      layer: "hud",
    });

    // 2. Top-Left Corpus Rule Inspector Box
    scene.rect(marginL, topHistY, leftColW, topHistH, {
      rx: 4.5,
      fill: T.panelAlt,
      stroke: T.border,
      sw: 0.95,
      layer: "bands",
    });
    scene.text("CORPUS DENOMINATOR", marginL + 10, topHistY + 15.5, {
      size: 7.8,
      weight: 700,
      ls: 1.1,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });
    scene.text(`${fmtInt(totalCorpusTokens)} tokens`, marginL + 10, topHistY + 33, {
      size: 13.5,
      weight: 700,
      fill: T.pen,
      anchor: "start",
      layer: "titles",
    });
    scene.text(`${processedUnits.length} / ${units.length} processed units`, marginL + 10, topHistY + 46.5, {
      size: 8.1,
      italic: true,
      fill: T.muted,
      anchor: "start",
      layer: "labels",
    });
    scene.line(marginL + 10, topHistY + 55, marginL + leftColW - 10, topHistY + 55, {
      stroke: T.border,
      sw: 0.65,
      opacity: 0.7,
      layer: "grid",
    });
    const activeRuleDesc = isExactOnly
      ? "Rule: Exact literal forms only"
      : isThematicMode
        ? "Rule: Lemma union + thematic"
        : isDensity
          ? "Scale: Rate per 1,000 tokens"
          : "Rule: Exact + inflected + theme";
    const fRuleD = fitCal(activeRuleDesc, leftColW - 18, 8.2, 6.8);
    scene.text(fRuleD.text, marginL + 10, topHistY + 69, {
      size: fRuleD.size,
      weight: 700,
      fill: T.pen,
      anchor: "start",
      layer: "labels",
    });
    const deltaNote =
      grandAll !== grandExact
        ? `Exact ${fmtInt(grandExact)} · Expanded ${fmtInt(grandAll)} (+${fmtInt(grandAll - grandExact)})`
        : `${motifs.length} motifs tracked`;
    const fDelta = fitCal(deltaNote, leftColW - 18, 7.6, 6.5, { italic: true });
    scene.text(fDelta.text, marginL + 10, topHistY + 83, {
      size: fDelta.size,
      italic: true,
      fill: T.muted,
      anchor: "start",
      layer: "labels",
    });
    scene.text("MOTIFS / TERMS  ->", marginL + 10, topHistY + topHistH - 6.5, {
      size: 7.2,
      weight: 700,
      ls: 0.9,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });

    // 3. Top Marginal Column Frequency Histogram (aligned over Textual Unit columns!)
    scene.rect(gridX, topHistY, gridW, topHistH, {
      rx: 4.5,
      fill: T.panel,
      stroke: T.border,
      sw: 0.95,
      layer: "bands",
    });
    const colLabelH = 34;
    const histPlotTop = topHistY + 14;
    const histPlotBot = topHistY + topHistH - colLabelH;
    const histPlotH = Math.max(24, histPlotBot - histPlotTop);

    // Subtle horizontal guide lines in column histogram
    scene.line(gridX + 2, histPlotTop + histPlotH * 0.5, gridX + gridW - 2, histPlotTop + histPlotH * 0.5, {
      stroke: T.grid,
      sw: 0.55,
      dash: [2, 3],
      opacity: 0.45,
      layer: "grid",
    });
    scene.line(gridX, histPlotBot, gridX + gridW, histPlotBot, {
      stroke: T.border,
      sw: 0.85,
      layer: "grid",
    });

    const colBounds = [];
    units.forEach((u, ui) => {
      const cx0 = r2(gridX + ui * colW);
      const cx1 = r2(cx0 + colW);
      const cxMid = r2(cx0 + colW * 0.5);
      const cs = colStats.get(u.id);
      const isFocU = focusUnitId === u.id;
      const uMatch = matchesUnitFilter(u);
      const uAlpha = (!uMatch ? 0.2 : focusUnitId && !isFocU ? 0.42 : 1);

      colBounds.push({
        x0: cx0,
        x1: cx1,
        cx: cxMid,
        w: r2(colW),
        id: u.id,
        roman: u.shortLabel,
        label: u.label,
      });

      if (ui > 0) {
        scene.line(cx0, topHistY + 2, cx0, topHistY + topHistH - 2, {
          stroke: T.grid,
          sw: 0.55,
          opacity: 0.42,
          layer: "grid",
        });
      }

      if (isFocU) {
        scene.rect(cx0 + 0.5, topHistY + 1, colW - 1, topHistH - 2, {
          fill: T.ink ? T.pen : T.highlight,
          fillOp: T.ink ? 0.06 : 0.11,
          stroke: "none",
          layer: "grid",
        });
      }

      scene.withAlpha(uAlpha, () => {
        const barW = r2(clamp(colW * 0.54, 10, 46));
        const bx = r2(cxMid - barW * 0.5);

        if (u.unavailable) {
          scene.rect(bx, histPlotTop + 8, barW, histPlotH - 8, {
            rx: 2,
            fill: patUnavail,
            stroke: T.border,
            sw: 0.7,
            layer: "nodes",
          });
          scene.text("N/A", cxMid, histPlotTop + 6, {
            size: 7.0,
            fill: T.muted,
            anchor: "middle",
            layer: "labels",
          });
        } else {
          const metric = isDensity ? cs.per1k : cs.totActive;
          const totalBarH = metric > 0 ? Math.max(3, (metric / Math.max(1e-6, maxColMetric)) * (histPlotH - 4)) : 0;

          if (totalBarH > 0) {
            const denomSum = Math.max(1, cs.totExact + cs.totInf + cs.totThm);
            const hEx = isExactOnly ? totalBarH : (cs.totExact / denomSum) * totalBarH;
            const hInf = isExactOnly ? 0 : (cs.totInf / denomSum) * totalBarH;
            const hThm = isExactOnly ? 0 : Math.max(0, totalBarH - hEx - hInf);

            let yBot = histPlotBot;
            if (hEx > 0.3) {
              scene.rect(bx, r2(yBot - hEx), barW, r2(hEx), {
                fill: exPal.stroke,
                stroke: "none",
                layer: "nodes",
              });
              yBot -= hEx;
            }
            if (hInf > 0.3) {
              scene.rect(bx, r2(yBot - hInf), barW, r2(hInf), {
                fill: infPal.tint,
                stroke: infPal.stroke,
                sw: 0.7,
                layer: "nodes",
              });
              scene.rect(bx, r2(yBot - hInf), barW, r2(hInf), {
                fill: patInflected,
                stroke: "none",
                layer: "nodes",
              });
              yBot -= hInf;
            }
            if (hThm > 0.3) {
              scene.rect(bx, r2(yBot - hThm), barW, r2(hThm), {
                fill: T.panel,
                stroke: thmPal.stroke,
                sw: 1.0,
                dash: [2, 1.6],
                layer: "nodes",
              });
              yBot -= hThm;
            }
            // Crisp value label atop histogram bar
            const topLbl = isDensity ? fmtRate(cs.per1k) : String(cs.totActive);
            scene.text(topLbl, cxMid, r2(Math.max(topHistY + 9.5, histPlotBot - totalBarH - 3.5)), {
              size: colW < 52 ? 7.3 : 8.2,
              weight: 700,
              fill: isFocU ? (T.ink ? T.pen : T.highlight) : T.pen,
              anchor: "middle",
              layer: "labels",
            });
          } else {
            scene.circle(cxMid, histPlotBot - 4, 1.5, { fill: T.muted, stroke: "none", layer: "nodes" });
          }
        }

        // Unit Column Header Label & Token Denominator
        const fUnit = fitCal(u.shortLabel, colW - 6, colW < 60 ? 8.2 : 9.4, 6.8);
        scene.text(fUnit.text, cxMid, histPlotBot + 13.5, {
          size: fUnit.size,
          weight: 700,
          fill: isFocU ? (T.ink ? T.pen : T.highlight) : T.pen,
          anchor: "middle",
          layer: "titles",
        });
        const tokStr = u.unavailable ? "unavail." : colW < 66 ? `${fmtInt(u.tokens)}t` : `${fmtInt(u.tokens)} tok`;
        const fTok = fitCal(tokStr, colW - 6, colW < 60 ? 6.9 : 7.6, 6.2, { italic: true });
        scene.text(fTok.text, cxMid, histPlotBot + 25.5, {
          size: fTok.size,
          italic: true,
          fill: T.muted,
          anchor: "middle",
          layer: "labels",
        });

        scene.hit({
          id: u.id,
          x: cx0,
          y: topHistY,
          w: colW,
          h: topHistH,
          rx: 3,
          title: u.label,
          subtitle: u.unavailable ? "Unavailable unit (excluded from denominator)" : `${u.locator} · ${fmtInt(u.tokens)} tokens`,
          badges: u.unavailable ? ["UNAVAILABLE"] : [`${cs.totActive} HITS`, `${fmtRate(cs.per1k)} / 1K`],
          note: [
            u.sha256 ? `Digest: ${u.sha256.slice(0, 12)}` : "",
            cs.topMotif ? `Peak motif: ${cs.topMotif.label} (${cs.topVal})` : "",
          ]
            .filter(Boolean)
            .join(" · "),
          color: exPal.stroke,
          relatedIds: motifs.map((m) => `cell:${m.id}:${u.id}`),
          meta: { kind: "unit", idx: ui, tokens: u.tokens },
        });
      });
    });

    // 4. Top-Right Marginal Header Box
    scene.rect(rightHistX, topHistY, rightHistW, topHistH, {
      rx: 4.5,
      fill: T.panelAlt,
      stroke: T.border,
      sw: 0.95,
      layer: "bands",
    });
    scene.text("MOTIF MARGINALS", rightHistX + 10, topHistY + 16, {
      size: 8.2,
      weight: 700,
      ls: 1.2,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });
    scene.text(isDensity ? "Rate per 1,000 tokens (sorted)" : "Corpus frequency & rule delta", rightHistX + 10, topHistY + 30.5, {
      size: 8.1,
      italic: true,
      fill: T.muted,
      anchor: "start",
      layer: "labels",
    });
    // Mini axis scale for right marginal bars
    const mBarX = rightHistX + 10;
    const mBarMaxW = rightHistW - 72;
    const axisY = topHistY + topHistH - 16;
    scene.line(mBarX, axisY, mBarX + mBarMaxW, axisY, { stroke: T.border, sw: 0.9, layer: "grid" });
    for (const frac of [0, 0.5, 1]) {
      const tx = r2(mBarX + mBarMaxW * frac);
      scene.line(tx, axisY - 3, tx, axisY + 3, { stroke: T.pen, sw: 0.8, opacity: 0.65, layer: "grid" });
      const val = maxRowMetric * frac;
      scene.text(isDensity ? fmtRate(val) : String(Math.round(val)), tx, axisY - 6, {
        size: 7.3,
        weight: 700,
        fill: T.muted,
        anchor: frac === 0 ? "start" : frac === 1 ? "end" : "middle",
        layer: "labels",
      });
    }
    scene.text(isDensity ? "/1k" : "hits · Δ", rightHistX + rightHistW - 8, axisY - 6, {
      size: 7.4,
      weight: 700,
      fill: T.trim,
      anchor: "end",
      layer: "labels",
    });

    // 5. Main Motif × Textual Unit Concordance Grid + Left Motif Headers + Right Marginal Bars
    scene.rect(marginL, matrixY, leftColW, matrixH, {
      rx: 4.5,
      fill: T.panel,
      stroke: T.border,
      sw: 0.95,
      layer: "bands",
    });
    scene.rect(gridX, matrixY, gridW, matrixH, {
      rx: 4.5,
      fill: T.panel,
      stroke: T.border,
      sw: 1.0,
      layer: "bands",
    });
    scene.rect(rightHistX, matrixY, rightHistW, matrixH, {
      rx: 4.5,
      fill: T.panel,
      stroke: T.border,
      sw: 0.95,
      layer: "bands",
    });

    motifs.forEach((m, mi) => {
      const ry0 = r2(matrixY + mi * rowH);
      const ryMid = r2(ry0 + rowH * 0.5);
      const rs = rowStats.get(m.id);
      const mPal = rulePalette(m.rule, T, m.color);
      const isFocM = focusMotifId === m.id;
      const mMatch = matchesMotifFilter(m);
      const isSuppressedByExact = isExactOnly && rs.totActive === 0 && rs.totAll > 0;
      const isMergedChild = isThematicMode && Boolean(m.inflectedOf && motifById.has(m.inflectedOf));
      const rowAlpha = isSuppressedByExact ? 0.24 : isMergedChild ? 0.44 : !mMatch ? 0.2 : focusMotifId && !isFocM ? 0.34 : 1;

      // Alternating row band
      if (mi % 2 === 1) {
        scene.rect(marginL + 1, ry0, leftColW - 2, rowH, { fill: T.panelAlt, fillOp: 0.35, stroke: "none", layer: "grid" });
        scene.rect(gridX + 1, ry0, gridW - 2, rowH, { fill: T.panelAlt, fillOp: 0.28, stroke: "none", layer: "grid" });
        scene.rect(rightHistX + 1, ry0, rightHistW - 2, rowH, { fill: T.panelAlt, fillOp: 0.35, stroke: "none", layer: "grid" });
      }
      if (isFocM) {
        scene.rect(marginL + 1, ry0, leftColW - 2, rowH, { fill: mPal.stroke, fillOp: T.ink ? 0.08 : 0.12, stroke: "none", layer: "grid" });
        scene.rect(gridX + 1, ry0, gridW - 2, rowH, { fill: mPal.stroke, fillOp: T.ink ? 0.06 : 0.09, stroke: "none", layer: "grid" });
        scene.rect(rightHistX + 1, ry0, rightHistW - 2, rowH, { fill: mPal.stroke, fillOp: T.ink ? 0.08 : 0.12, stroke: "none", layer: "grid" });
      }
      if (mi > 0) {
        scene.line(marginL, ry0, marginL + leftColW, ry0, { stroke: T.grid, sw: 0.65, opacity: 0.6, layer: "grid" });
        scene.line(gridX, ry0, gridX + gridW, ry0, { stroke: T.grid, sw: 0.65, opacity: 0.6, layer: "grid" });
        scene.line(rightHistX, ry0, rightHistX + rightHistW, ry0, { stroke: T.grid, sw: 0.65, opacity: 0.6, layer: "grid" });
      }

      // Left Motif Row Header
      scene.withAlpha(rowAlpha, () => {
        const textW = leftColW - 40;
        const fM = fitCal(m.label, textW, rowH >= 52 ? 11.2 : 9.8, 8.0);
        const children = childrenOfMotif.get(m.id);
        const subTxt = m.inflectedOf
          ? `${isMergedChild ? "merged into" : "inflected of"} “${motifById.get(m.inflectedOf)?.term || m.inflectedOf}”`
          : isThematicMode && children.length
            ? `merged +${children.map((k) => k.term).join("/")}`
            : m.note || `${m.rule} token rule`;
        // Centre the complete note with its term. In dense rows keep the full note on the hit.
        const lines = wrapCal(subTxt, textW, 9.2, { italic: true });
        const lineH = 12;
        const fits = fM.size + lines.length * lineH + 14 <= rowH &&
          lines.every(line => measureW(line, 9.2, { italic: true }) <= textW);
        const titleY = r2(ryMid + fM.size * 0.35 - (fits ? lines.length * lineH / 2 : 0));
        const badgeChar = m.rule === "exact" ? "E" : m.rule === "inflected" ? "I" : "T";
        const bx = marginL + 10;
        const by = titleY - 10;
        if (m.rule === "exact") {
          scene.rect(bx, by, 14, 14, { rx: 2.5, fill: mPal.stroke, stroke: "none", layer: "nodes" });
        } else if (m.rule === "inflected") {
          scene.rect(bx, by, 14, 14, { rx: 2.5, fill: mPal.tint, stroke: mPal.stroke, sw: 1.0, layer: "nodes" });
          scene.rect(bx, by, 14, 14, { rx: 2.5, fill: patInflected, stroke: "none", layer: "nodes" });
        } else {
          scene.rect(bx, by, 14, 14, { rx: 2.5, fill: T.panel, stroke: mPal.stroke, sw: 1.15, dash: [2, 1.5], layer: "nodes" });
        }
        scene.text(badgeChar, bx + 7, by + 10, {
          size: 8.2,
          weight: 700,
          fill: m.rule === "exact" ? mPal.onFill : mPal.text,
          anchor: "middle",
          layer: "labels",
        });

        scene.text(fM.text, marginL + 30, titleY, {
          size: fM.size,
          weight: 700,
          fill: T.pen,
          anchor: "start",
          layer: "titles",
        });
        if (fits) lines.forEach((line, i) => {
          scene.text(line, marginL + 30, titleY + 14 + i * lineH, {
            size: 9.2,
            italic: true,
            fill: isThematicMode && children.length ? infPal.text : T.muted,
            anchor: "start",
            layer: "labels",
          });
        });

        scene.hit({
          id: m.id,
          x: marginL,
          y: ry0,
          w: leftColW,
          h: rowH,
          rx: 3,
          title: `Motif: ${m.label}`,
          subtitle: `${m.rule.toUpperCase()} rule · ${fmtInt(rs.totActive)} total (${fmtRate(rs.per1k)} / 1k)`,
          badges: [m.rule.toUpperCase(), `${fmtInt(rs.totActive)} HITS`],
          note: m.note || (m.inflectedOf ? `Inflected form paired with "${m.inflectedOf}".` : `Tracked across ${processedUnits.length} processed units.`),
          color: mPal.stroke,
          relatedIds: units.map((u) => `cell:${m.id}:${u.id}`),
          meta: { kind: "motif", rule: m.rule, total: rs.totActive },
        });
      });

      // Right Marginal Row Frequency Histogram Bar
      scene.withAlpha(rowAlpha, () => {
        const metric = isDensity ? rs.per1k : rs.totActive;
        const barH = clamp(rowH * 0.38, 10, 22);
        const by = r2(ryMid - barH * 0.5);
        const totalW = metric > 0 ? Math.max(3, (metric / Math.max(1e-6, maxRowMetric)) * mBarMaxW) : 0;

        // Track background
        scene.rect(mBarX, by, mBarMaxW, barH, {
          rx: 2,
          fill: T.panelAlt,
          fillOp: 0.55,
          stroke: T.border,
          sw: 0.45,
          layer: "grid",
        });

        if (totalW > 0) {
          const denom = Math.max(1, rs.totExact + rs.totInf + rs.totThm);
          const wEx = isExactOnly ? totalW : (rs.totExact / denom) * totalW;
          const wInf = isExactOnly ? 0 : (rs.totInf / denom) * totalW;
          const wThm = isExactOnly ? 0 : Math.max(0, totalW - wEx - wInf);
          let curX = mBarX;
          if (wEx > 0.3) {
            scene.rect(curX, by, r2(wEx), barH, { fill: exPal.stroke, stroke: "none", layer: "nodes" });
            curX += wEx;
          }
          if (wInf > 0.3) {
            scene.rect(curX, by, r2(wInf), barH, { fill: infPal.tint, stroke: infPal.stroke, sw: 0.7, layer: "nodes" });
            scene.rect(curX, by, r2(wInf), barH, { fill: patInflected, stroke: "none", layer: "nodes" });
            curX += wInf;
          }
          if (wThm > 0.3) {
            scene.rect(curX, by, r2(wThm), barH, { fill: T.panel, stroke: thmPal.stroke, sw: 1.0, dash: [2, 1.5], layer: "nodes" });
          }
        }

        // Right-aligned total & delta readout
        const valStr = isDensity ? `${fmtRate(rs.per1k)}‰` : fmtInt(rs.totActive);
        scene.text(valStr, rightHistX + rightHistW - 8, ryMid + (rowH >= 46 ? -1 : 3.5), {
          size: 9.8,
          weight: 700,
          fill: T.pen,
          anchor: "end",
          layer: "labels",
        });
        if (rowH >= 46) {
          const deltaVal = isExactOnly ? rs.deltaVsAll : isThematicMode ? rs.deltaVsExact : 0;
          const subR =
            deltaVal !== 0
              ? `${deltaVal > 0 ? "+" : ""}${deltaVal} Δ`
              : `${fmtRate(rs.per1k)}/1k`;
          scene.text(subR, rightHistX + rightHistW - 8, ryMid + 11, {
            size: 7.4,
            weight: deltaVal !== 0 ? 700 : 600,
            italic: deltaVal === 0,
            fill: deltaVal !== 0 ? (T.ink ? T.pen : deltaVal > 0 ? infPal.text : exPal.text) : T.muted,
            anchor: "end",
            layer: "labels",
          });
        }
        scene.hit({
          id: `marginal:${m.id}`,
          x: rightHistX,
          y: ry0,
          w: rightHistW,
          h: rowH,
          rx: 3,
          title: `Corpus Total: "${m.label}"`,
          subtitle: `${fmtInt(rs.totActive)} hits across ${processedUnits.length} units (${fmtRate(rs.per1k)} / 1k tokens)`,
          badges: [m.rule.toUpperCase(), `${fmtInt(rs.totActive)} TOTAL`],
          note: `Exact: ${rs.totExact} · Inflected: ${rs.totInf} · Thematic: ${rs.totThm}`,
          color: mPal.stroke,
          relatedIds: [m.id],
        });
      });

      // Concordance Matrix Cells for this Motif Row
      units.forEach((u, ui) => {
        const cx0 = r2(gridX + ui * colW);
        const ec = evalGrid.get(`${m.id}::${u.id}`);
        const isFocU = focusUnitId === u.id;
        const isFocCell = isFocM && isFocU;
        const uMatch = matchesUnitFilter(u);
        const cAlpha = Math.min(rowAlpha, !uMatch ? 0.2 : focusUnitId && !isFocU ? 0.38 : 1);

        if (mi === 0 && ui > 0) {
          scene.line(cx0, matrixY, cx0, matrixY + matrixH, {
            stroke: T.grid,
            sw: 0.55,
            opacity: 0.48,
            layer: "grid",
          });
        }

        if (isFocU) {
          scene.rect(cx0 + 0.5, ry0 + 0.5, colW - 1, rowH - 1, {
            fill: T.ink ? T.pen : T.highlight,
            fillOp: T.ink ? 0.05 : 0.08,
            stroke: "none",
            layer: "grid",
          });
        }

        scene.withAlpha(cAlpha, () => {
          const padX = clamp(colW * 0.07, 3, 9);
          const padY = clamp(rowH * 0.1, 3, 8);
          const ix = r2(cx0 + padX);
          const iy = r2(ry0 + padY);
          const iw = r2(Math.max(10, colW - padX * 2));
          const ih = r2(Math.max(12, rowH - padY * 2));

          if (ec.unavailable) {
            scene.rect(ix, iy, iw, ih, { rx: 2.5, fill: patUnavail, stroke: T.border, sw: 0.6, layer: "nodes" });
          } else if (ec.activeCount === 0) {
            // In short rows the numeral alone distinguishes absence from unavailable text.
            const zeroX = r2(cx0 + colW * 0.5);
            if (rowH >= 36) scene.circle(zeroX, ryMid, colW >= 70 ? 2.1 : 1.5, {
              fill: T.muted,
              opacity: 0.48,
              stroke: "none",
              layer: "nodes",
            });
            scene.text("0", zeroX, ryMid + (rowH >= 36 ? 13 : 3), {
              size: 8.2,
              fill: T.muted,
              anchor: "middle",
              layer: "labels",
            });
          } else {
            // Non-zero cell: soft calibrated intensity wash + proportional bar + positional token-offset tick strip!
            const cellMetric = isDensity ? ec.per1k : ec.activeCount;
            const normInt = clamp(cellMetric / Math.max(1e-6, maxCellMetric), 0.08, 1);
            const domRule = ec.exact > 0 && !isThematicMode ? "exact" : ec.inflected > 0 && ec.exact === 0 ? "inflected" : ec.thematic > 0 && ec.exact === 0 && ec.inflected === 0 ? "thematic" : m.rule;
            const cPal = rulePalette(domRule, T, m.color);

            scene.rect(ix, iy, iw, ih, {
              rx: 3,
              fill: cPal.stroke,
              fillOp: T.ink ? 0.05 + normInt * 0.08 : 0.06 + normInt * 0.14,
              stroke: isFocCell ? (T.ink ? T.pen : T.highlight) : cPal.stroke,
              sw: isFocCell ? 1.8 : 0.65,
              strokeOp: isFocCell ? 1 : 0.45,
              layer: "nodes",
            });

            // Count / Rate label in upper half
            const topY = iy + Math.min(12.5, ih * 0.45);
            const countTxt = isDensity ? fmtRate(ec.per1k) : String(ec.activeCount);
            const showWideInfo = iw >= 88 && ih >= 42;
            scene.text(countTxt, showWideInfo ? ix + 7 : cx0 + colW * 0.5, topY, {
              size: iw < 44 || ih < 22 ? 9.0 : 10.6,
              weight: 700,
              fill: T.pen,
              anchor: showWideInfo ? "start" : "middle",
              layer: "labels",
            });

            if (showWideInfo) {
              const secondary =
                isThematicMode && ec.mergedInflectedPartner > 0
                  ? `+${ec.mergedInflectedPartner} plural · ${fmtRate(ec.per1k)}/1k`
                  : isDensity
                    ? `${ec.activeCount} hits`
                    : `${fmtRate(ec.per1k)} / 1k`;
              scene.text(secondary, ix + iw - 6, topY, {
                size: 7.5,
                weight: ec.mergedInflectedPartner > 0 ? 700 : 600,
                italic: ec.mergedInflectedPartner === 0,
                fill: ec.mergedInflectedPartner > 0 ? infPal.text : T.muted,
                anchor: "end",
                layer: "labels",
              });
            }

            // Proportional engraved occurrence bar (stacked by exact / inflected / thematic!)
            const barH = ih >= 44 ? 7.5 : Math.min(5.5, ih * 0.25);
            const barY = iy + Math.min(18, ih - barH - 2);
            const maxBW = Math.max(6, iw - 12);
            const barX = ix + 6;
            const fillBW = Math.max(3, maxBW * normInt);

            scene.rect(barX, barY, maxBW, barH, {
              rx: 1.5,
              fill: T.panel,
              fillOp: 0.72,
              stroke: T.border,
              sw: 0.4,
              layer: "nodes",
            });

            const cDen = Math.max(1, ec.exact + ec.inflected + ec.thematic);
            const bwEx = isExactOnly ? fillBW : (ec.exact / cDen) * fillBW;
            const bwInf = isExactOnly ? 0 : (ec.inflected / cDen) * fillBW;
            const bwThm = isExactOnly ? 0 : Math.max(0, fillBW - bwEx - bwInf);
            let bxCur = barX;
            if (bwEx > 0.3) {
              scene.rect(bxCur, barY, r2(bwEx), barH, { fill: exPal.stroke, stroke: "none", layer: "nodes" });
              bxCur += bwEx;
            }
            if (bwInf > 0.3) {
              scene.rect(bxCur, barY, r2(bwInf), barH, { fill: infPal.tint, stroke: infPal.stroke, sw: 0.65, layer: "nodes" });
              scene.rect(bxCur, barY, r2(bwInf), barH, { fill: patInflected, stroke: "none", layer: "nodes" });
              bxCur += bwInf;
            }
            if (bwThm > 0.3) {
              scene.rect(bxCur, barY, r2(bwThm), barH, { fill: T.panel, stroke: thmPal.stroke, sw: 0.9, dash: [1.8, 1.4], layer: "nodes" });
            }

            // Positional Token-Offset Tick Strip at (offset + 0.5) / tokenCount when space permits!
            const stripY = r2(iy + ih - (ih >= 44 ? 9.5 : 7));
            if (u.tokens > 0 && ec.activeOffsets.length > 0 && stripY - 7 > barY + barH && iw >= 34) {
              const stripX = ix + 6;
              const stripW = Math.max(10, iw - 12);
              scene.line(stripX, stripY, stripX + stripW, stripY, {
                stroke: T.border,
                sw: 0.75,
                opacity: 0.78,
                layer: "nodes",
              });

              const drawTicks = (offs, tRule) => {
                const tPal = rulePalette(tRule, T);
                for (const off of offs) {
                  const frac = clamp((off + 0.5) / Math.max(1, u.tokens), 0, 1);
                  const tx = r2(stripX + frac * stripW);
                  if (tRule === "exact") {
                    scene.line(tx, stripY - 5.2, tx, stripY + 3.2, {
                      stroke: tPal.stroke,
                      sw: iw < 54 ? 1.35 : 1.55,
                      cap: "round",
                      layer: "nodes",
                    });
                  } else if (tRule === "inflected") {
                    scene.line(tx, stripY - 4.2, tx, stripY + 3.0, {
                      stroke: tPal.stroke,
                      sw: 1.25,
                      layer: "nodes",
                    });
                    scene.path(`M${tx} ${r2(stripY - 6.6)} L${r2(tx + 2.2)} ${r2(stripY - 4.4)} L${tx} ${r2(stripY - 2.2)} L${r2(tx - 2.2)} ${r2(stripY - 4.4)} Z`, {
                      fill: T.panel,
                      stroke: tPal.stroke,
                      sw: 0.9,
                      layer: "nodes",
                    });
                  } else {
                    scene.circle(tx, stripY - 1.5, 2.2, {
                      fill: T.panel,
                      stroke: tPal.stroke,
                      sw: 1.0,
                      layer: "nodes",
                    });
                  }
                }
              };
              drawTicks(ec.exactOffsets, "exact");
              if (!isExactOnly) {
                drawTicks(ec.inflectedOffsets, "inflected");
                drawTicks(ec.thematicOffsets, "thematic");
              }
            }
          }

          const offPreview = ec.activeOffsets.length
            ? `Offsets: ${ec.activeOffsets.slice(0, 8).join(", ")}${ec.activeOffsets.length > 8 ? ` (+${ec.activeOffsets.length - 8} more)` : ""}`
            : ec.unavailable
              ? "Unavailable unit"
              : "Measured zero (0 hits)";
          scene.hit({
            id: `cell:${m.id}:${u.id}`,
            x: cx0,
            y: ry0,
            w: colW,
            h: rowH,
            rx: 3,
            title: `"${m.label}" in ${u.label}`,
            subtitle: ec.unavailable ? "Unavailable" : `${ec.activeCount} hits in ${fmtInt(u.tokens)} tokens (${fmtRate(ec.per1k)} / 1k)`,
            badges: [
              m.rule.toUpperCase(),
              ...(ec.exact ? [`EXACT ${ec.exact}`] : []),
              ...(ec.inflected && !isExactOnly ? [`INFLECTED ${ec.inflected}`] : []),
              ...(ec.thematic && !isExactOnly ? [`THEMATIC ${ec.thematic}`] : []),
            ],
            note: [offPreview, ec.excerpt || u.excerpt].filter(Boolean).join(" — "),
            color: mPal.stroke,
            relatedIds: [m.id, u.id],
            meta: { kind: "cell", motifId: m.id, unitId: u.id, count: ec.activeCount, per1k: ec.per1k },
          });
        });
      });
    });

    // 6. Active Section Scrubber Highlight Frame & Live Count Delta Chip (when dv.step is active)
    if (dynStep !== null && units[dynStep] && colBounds[dynStep]) {
      const cb = colBounds[dynStep];
      const u = units[dynStep];
      const cs = colStats.get(u.id);
      const hlCol = T.ink ? T.pen : T.highlight;
      scene.rect(cb.x0, topHistY, cb.w, matrixY + matrixH - topHistY, {
        rx: 3,
        fill: "none",
        stroke: hlCol,
        sw: 1.75,
        layer: "hud",
      });
      const uDelta = isExactOnly ? cs.totActive - cs.totAll : cs.totActive - cs.totExact;
      const chipSub = u.unavailable
        ? "Unavailable (excluded)"
        : `${cs.totActive} hits (${uDelta !== 0 ? (uDelta > 0 ? `+${uDelta}` : `${uDelta}`) + " Δ · " : ""}${fmtRate(cs.per1k)}/1k · ${fmtInt(u.tokens)} tok)`;
      scene.drawReadoutChip(cb.cx, ly, u.label, chipSub, c, {
        color: hlCol,
        minX: lx,
        maxX: modeBadge.x - 8,
        layer: "hud",
      });
    }

    // 7. Bottom Clickable Passage Excerpt Bar
    scene.rect(marginL, excerptY, fullW, excerptH, {
      rx: 5,
      fill: T.panel,
      stroke: T.border,
      sw: 1.0,
      layer: "bands",
    });
    const exHdrH = 24;
    scene.rect(marginL, excerptY, fullW, exHdrH, { rx: 5, fill: T.panelAlt, stroke: "none", layer: "bands" });
    scene.line(marginL, excerptY + exHdrH, marginL + fullW, excerptY + exHdrH, { stroke: T.border, sw: 0.85, layer: "bands" });
    scene.text("PASSAGE EXCERPT & TOKEN-OFFSET CONCORDANCE BAR", marginL + 12, excerptY + 15.5, {
      size: 8.6,
      weight: 700,
      ls: 1.4,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });

    const scopeNote = focusUnitId
      ? (() => {
          const fu = units.find((u) => u.id === focusUnitId);
          return fu ? `${fu.locator}${fu.sha256 ? " · sha256:" + fu.sha256.slice(0, 10) : ""}` : "";
        })()
      : focusMotifId
        ? `Motif focus: "${motifById.get(focusMotifId)?.label || focusMotifId}"`
        : s.scope
          ? fitCal(s.scope, 460, 7.8, 6.8, { italic: true }).text
          : `${processedUnits.length} verified textual units`;
    scene.text(scopeNote, rightEdge - 12, excerptY + 15.5, {
      size: 7.9,
      italic: true,
      fill: T.muted,
      anchor: "end",
      layer: "titles",
    });

    // Assemble top 4 relevant excerpt/concordance cards based on focus/step/mode
    const excerptCards = [];
    // Prefer explicit matching `spec.excerpts` first
    for (const ex of excerpts) {
      const mId = String(ex.motifId || ex.term || "");
      const uId = String(ex.unitId || ex.sectionId || "");
      if (focusMotifId && mId && mId !== focusMotifId) continue;
      if (focusUnitId && uId && uId !== focusUnitId) continue;
      const uObj = units.find((u) => u.id === uId);
      const mObj = motifById.get(mId);
      const ec = mObj && uObj ? evalGrid.get(`${mObj.id}::${uObj.id}`) : null;
      excerptCards.push({
        id: ex.id || `ex:${mId}:${uId}:${excerptCards.length}`,
        motif: mObj || { id: mId, label: mId || "Motif", rule: normRule(ex.rule) },
        unit: uObj || { id: uId, label: ex.locator || uId || "Passage", tokens: 0, sha256: "" },
        ec,
        locator: ex.locator || uObj?.locator || "",
        text: String(ex.text || ex.quote || ""),
        rule: normRule(ex.rule || mObj?.rule),
      });
    }

    // Fill up to 4 cards from the highest-signal (or focused) non-zero cells
    if (excerptCards.length < 4) {
      const candidates = [];
      for (const m of motifs) {
        if (focusMotifId && m.id !== focusMotifId) continue;
        for (const u of units) {
          if (focusUnitId && u.id !== focusUnitId) continue;
          const ec = evalGrid.get(`${m.id}::${u.id}`);
          if (ec.unavailable || ec.activeCount === 0) continue;
          const already = excerptCards.some((c) => c.motif.id === m.id && c.unit.id === u.id);
          if (already) continue;
          // Prioritize cells with rule deltas or high count
          const score = ec.activeCount + (ec.mergedInflectedPartner > 0 ? 50 : 0) + (ec.inflected > 0 || ec.thematic > 0 ? 10 : 0);
          candidates.push({ m, u, ec, score });
        }
      }
      candidates.sort((a, b) => b.score - a.score);
      for (const cand of candidates) {
        if (excerptCards.length >= 4) break;
        const offList = cand.ec.activeOffsets;
        const offStr = offList.length
          ? `Token offsets (${offList.length}): ${offList.slice(0, 10).join(", ")}${offList.length > 10 ? ` (+${offList.length - 10} more)` : ""}`
          : `${cand.ec.activeCount} recorded matches in ${fmtInt(cand.u.tokens)} tokens`;
        excerptCards.push({
          id: `ex:${cand.m.id}:${cand.u.id}`,
          motif: cand.m,
          unit: cand.u,
          ec: cand.ec,
          locator: cand.ec.locator || cand.u.locator,
          text: cand.ec.excerpt || cand.u.excerpt || offStr,
          rule: cand.m.rule,
        });
      }
    }

    const showEx = excerptCards.slice(0, 4);
    const exPad = 8;
    const exCardW = (fullW - exPad * (Math.max(1, showEx.length) + 1)) / Math.max(1, showEx.length);
    const exCardY = excerptY + exHdrH + 7;
    const exCardH = excerptH - exHdrH - 14;

    if (!showEx.length) {
      scene.text("No non-zero occurrences match the active filter.", marginL + fullW * 0.5, exCardY + exCardH * 0.5, {
        size: 11,
        italic: true,
        fill: T.muted,
        anchor: "middle",
        layer: "labels",
      });
    } else {
      showEx.forEach((card, idx) => {
        const cx = r2(marginL + exPad + idx * (exCardW + exPad));
        const pal = rulePalette(card.rule, T, card.motif.color);
        scene.rect(cx, exCardY, exCardW, exCardH, {
          rx: 4,
          fill: T.panel,
          stroke: pal.stroke,
          sw: 0.95,
          layer: "nodes",
        });
        scene.rect(cx, exCardY, 4, exCardH, { rx: 2, fill: pal.stroke, stroke: "none", layer: "nodes" });

        // Top line: Motif term + Unit locator
        const headTxt = `"${card.motif.label}" · ${card.unit.shortLabel || card.unit.label}`;
        const fH = fitCal(headTxt, exCardW - 76, 9.6, 7.8);
        scene.text(fH.text, cx + 11, exCardY + 16, {
          size: fH.size,
          weight: 700,
          fill: T.pen,
          anchor: "start",
          layer: "labels",
        });
        scene.badge(card.rule.toUpperCase(), cx + exCardW - 8, exCardY + 13, {
          anchor: "end",
          size: 6.8,
          padX: 4.5,
          h: 13,
          bg: pal.tint,
          border: pal.stroke,
          color: pal.text,
          layer: "labels",
        });

        // Count / Density / Delta line
        const ec = card.ec;
        const statTxt = ec
          ? `${ec.activeCount} hits in ${fmtInt(card.unit.tokens)} tok · ${fmtRate(ec.per1k)} / 1k${ec.mergedInflectedPartner > 0 ? ` (+${ec.mergedInflectedPartner} plural)` : ""}`
          : card.locator;
        const fSt = fitCal(statTxt, exCardW - 20, 8.0, 6.8);
        scene.text(fSt.text, cx + 11, exCardY + 30.5, {
          size: fSt.size,
          weight: 700,
          fill: pal.text,
          anchor: "start",
          layer: "labels",
        });

        // Passage excerpt or offset trace (wrapped up to 3 lines)
        const exLines = wrapCal(card.text, exCardW - 20, 8.2, { maxLines: 3, italic: true });
        exLines.forEach((ln, li) => {
          scene.text(ln, cx + 11, exCardY + 45 + li * 11.4, {
            size: 8.2,
            italic: true,
            weight: 600,
            fill: T.pen,
            anchor: "start",
            layer: "labels",
          });
        });

        // Bottom locator + verified digest
        const digTxt = [card.locator, card.unit.sha256 ? `sha256:${card.unit.sha256.slice(0, 8)}` : ""].filter(Boolean).join(" · ");
        const fDig = fitCal(digTxt, exCardW - 20, 7.2, 6.4);
        scene.text(fDig.text, cx + 11, exCardY + exCardH - 7, {
          size: fDig.size,
          fill: T.muted,
          anchor: "start",
          layer: "labels",
        });

        scene.hit({
          id: card.id,
          x: cx,
          y: exCardY,
          w: exCardW,
          h: exCardH,
          rx: 4,
          title: headTxt,
          subtitle: statTxt,
          badges: [card.rule.toUpperCase(), ...(card.unit.sha256 ? ["DIGEST VERIFIED"] : [])],
          note: [card.text, card.locator].filter(Boolean).join(" · "),
          color: pal.stroke,
          relatedIds: [card.motif.id, card.unit.id, `cell:${card.motif.id}:${card.unit.id}`],
        });
      });
    }

    // 8. Dynamic Metadata & Matrix-Compatible Geometry
    let readout = null;
    if (isDynamic) {
      const focU = focusUnitId ? units.find((u) => u.id === focusUnitId) : null;
      const focM = focusMotifId ? motifById.get(focusMotifId) : null;
      const focCS = focU ? colStats.get(focU.id) : null;
      const focRS = focM ? rowStats.get(focM.id) : null;
      const rTitle = focM && focU
        ? `"${focM.label}" · ${focU.label}`
        : focU
          ? focU.label
          : focM
            ? `Motif: ${focM.label}`
            : isExactOnly
              ? "Exact-Match Rule"
              : isThematicMode
                ? "Thematic & Lemma-Merged Rule"
                : isDensity
                  ? "Density-Sorted (/1k Tokens)"
                  : `Lens: ${dynLens || dynFilterIds[0]}`;
      const rSub = focM && focU
        ? (() => {
            const ec = evalGrid.get(`${focM.id}::${focU.id}`);
            return ec.unavailable ? "Unavailable" : `${ec.activeCount} hits · ${fmtRate(ec.per1k)} / 1k (${fmtInt(focU.tokens)} tok)`;
          })()
        : focU && focCS
          ? `${focCS.totActive} hits · ${fmtRate(focCS.per1k)} / 1k (${fmtInt(focU.tokens)} tok)`
          : focM && focRS
            ? `${focRS.totActive} hits · ${fmtRate(focRS.per1k)} / 1k`
            : `${fmtInt(grandActive)} total hits (${ruleDelta >= 0 ? "+" : ""}${fmtInt(ruleDelta)} vs exact)`;

      readout = {
        title: rTitle,
        subtitle: rSub,
        summary: `${rTitle} · ${rSub}`,
        metrics: [
          { label: "Active Hits", value: fmtInt(grandActive), delta: ruleDeltaVsAll !== 0 ? `${ruleDeltaVsAll > 0 ? "+" : ""}${ruleDeltaVsAll}` : "" },
          { label: "Exact Base", value: fmtInt(grandExact) },
          { label: "Corpus Tokens", value: fmtInt(totalCorpusTokens) },
          { label: "Corpus Rate", value: `${fmtRate(totalCorpusTokens ? (grandActive * 1000) / totalCorpusTokens : 0)} / 1k` },
        ],
        note: focU?.locator || focM?.note || "",
      };
    }

    scene.setMeta({
      dynamicActive: isDynamic,
      readout,
      geometry: {
        kind: "matrix",
        archetype: "matrix",
        grammar: "concordance",
        matrixX: r2(gridX),
        matrixRight: r2(gridX + gridW),
        gridTop: r2(topHistY),
        gridBottom: r2(matrixY + matrixH),
        colBounds,
      },
    });
  }

  R.register("concordance", buildConcordance);
})();
