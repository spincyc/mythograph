// Mythograph v3 Diagram Archetype #8: `cast-hierarchy`
// Generalized data-driven Stratified Pyramid / Realm Tower, Mobility & Rebellion Vectors,
// Comparative Schism / Patronage Split Panel, and Structured Correspondence / Vulnerability Matrix.
// Works identically in Node and Browser via AtlasScene & AtlasDiagramRegistry across Folio, Obsidian, and Ink themes.
(() => {
  const mod = typeof module !== "undefined" ? require("./diagram-00-scene") : null;
  const S = mod ? mod.AtlasScene : AtlasScene;
  const R = mod ? mod.AtlasDiagramRegistry : AtlasDiagramRegistry;

  const num = S.num;
  const r1 = S.r1;
  const r2 = S.r2;

  const ROMANS = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV"];
  const toRoman = (n) => ROMANS[n] || String(n);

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

  function emitReadoutChip(scene, x, y, label, value, T, opts = {}) {
    if (typeof scene.drawReadoutChip === "function") {
      scene.drawReadoutChip(x, y, label, value, scene.c || T, opts);
      return;
    }
    if (typeof S.drawReadoutChip === "function") {
      S.drawReadoutChip(scene, x, y, label, value, scene.c || T, opts);
      return;
    }
    const text = value ? `${label} · ${value}` : String(label || "");
    if (!text) return;
    const sz = num(opts.size, 8.2);
    const h = 15.5;
    const w = Math.min(num(opts.maxW, 380), Math.max(64, Math.round(estW(text, sz, { ls: 0.35 }) + 18)));
    const anchor = opts.anchor || "end";
    const bx = anchor === "start" ? x : anchor === "end" ? x - w : x - w * 0.5;
    const by = y - h * 0.5;
    const col = opts.color || (T.ink ? T.pen : T.dark ? T.highlight : T.trim);
    const bg = T.ink ? "#ffffff" : T.dark ? "#0d1b28" : "#fdf8ea";
    scene.rect(bx, by, w, h, { rx: 3, fill: bg, fillOp: 0.96, stroke: col, sw: 0.95, layer: "hud" });
    const f = fitSafe(text, w - 12, sz, 6.8, { ls: 0.35 });
    scene.text(f.text, bx + w * 0.5, y + f.size * 0.34, {
      size: f.size,
      weight: 700,
      ls: 0.35,
      fill: T.ink ? T.pen : col,
      anchor: "middle",
      layer: "hud",
    });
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
      "tierFocus",
      "railLens",
      "eraCompare",
      "stageIdx",
      "stage",
    ];
    for (const k of keys) {
      if (dvArg[k] !== undefined && dvArg[k] !== null) return dvArg;
    }
    return null;
  }

  function vectorTouchedRanks(vec) {
    const ranks = new Set();
    if (!vec || typeof vec !== "object") return ranks;
    if (Number.isFinite(vec.fromTier)) ranks.add(vec.fromTier);
    if (Number.isFinite(vec.toTier)) ranks.add(vec.toTier);
    if (Number.isFinite(vec.viaTier)) ranks.add(vec.viaTier);
    if (Array.isArray(vec.stops)) {
      for (const st of vec.stops) {
        const rk = typeof st === "number" ? st : st?.tier;
        if (Number.isFinite(rk)) ranks.add(rk);
      }
    }
    if (Array.isArray(vec.taps)) {
      for (const tp of vec.taps) {
        if (Number.isFinite(tp?.tier)) ranks.add(tp.tier);
      }
    }
    return ranks;
  }

  function derivePowerStages(sp, tiers, groups, vectors, geo) {
    if (Array.isArray(geo?.dynamic?.stages) && geo.dynamic.stages.length) {
      return geo.dynamic.stages;
    }
    const cols = Array.isArray(sp.splitPanel?.columns) ? sp.splitPanel.columns : [];
    const synth = sp.splitPanel?.synthesis || null;
    const isMultiColCaste = sp.matrixPanel?.columns === 2 || tiers.some((t) => t.cells.length > 1);
    const groupRanks = (gi) => {
      const g = groups[gi];
      if (!g) return [];
      const out = [];
      for (let r = num(g.fromTier, 1); r <= num(g.toTier, 1); r++) out.push(r);
      return out;
    };

    if (isMultiColCaste) {
      const midLowRanks = [];
      for (let gi = 1; gi < groups.length; gi++) midLowRanks.push(...groupRanks(gi));
      return [
        {
          id: "compact",
          label: "Stage I · Official Compact",
          detail: cols[0]?.name ? `${cols[0].name} · Stratified Caste Order` : "Official Stratified Hierarchy",
          railLens: "hierarchy",
          eraCompare: cols[0]?.id || null,
          ranks: groupRanks(0),
        },
        {
          id: "subversion-breaches",
          label: "Stage II · Insurgency & Breaches",
          detail: vectors.length ? `${vectors.length} illegal mobility & revolt vectors` : "Cross-stratum mobility breaches",
          railLens: "subversion",
          vectorIds: vectors.map((v, i) => v.id || `vec_${i}`),
        },
        {
          id: "institutional-schism",
          label: `Stage III · ${synth?.name || "Institutional Schism"}`,
          detail: synth?.domain || synth?.worlds || "Rival bloc & coalition realignment",
          eraCompare: synth ? "synthesis" : cols[1]?.id || null,
          ranks: midLowRanks.length ? midLowRanks : tiers.slice(1).map((t) => t.rank),
        },
        {
          id: "armed-mandate",
          label: `Stage IV · ${sp.threatRail?.title || sp.matrixPanel?.banner?.title || "Systemic Threat"}`,
          detail: sp.threatRail?.label || "Bilateral mandate across all strata",
          railLens: "patronage",
          highlightTargets: true,
        },
      ];
    }

    // Single-span multi-realm bureaucracy (e.g. Journey to the West)
    const firstVec = vectors[0] || null;
    const otherVecIds = vectors.slice(1).map((v, i) => v.id || `vec_${i + 1}`);
    const topRanks = tiers.slice(0, Math.min(2, tiers.length)).map((t) => t.rank);
    return [
      {
        id: "havoc",
        label: `Stage I · ${firstVec?.title || "Apex Challenge"}`,
        detail: cols[0]?.name ? `${cols[0].name} · ${firstVec?.tag || "Bureaucratic upheaval"}` : "Initial celestial defiance",
        vectorIds: firstVec ? [firstVec.id || "vec_0"] : [],
        eraCompare: cols[0]?.id || null,
        ranks: firstVec ? Array.from(vectorTouchedRanks(firstVec)) : groupRanks(0),
      },
      {
        id: "recruits",
        label: "Stage II · Exiles & Recruits",
        detail: "Fall-and-redemption trajectories bound by institutional locks",
        railLens: "subversion",
        vectorIds: otherVecIds.length ? otherVecIds : vectors.map((v, i) => v.id || `vec_${i}`),
        highlightLocks: true,
      },
      {
        id: "patronage-trials",
        label: `Stage III · ${sp.threatRail?.label || "Patronage & Trials"}`,
        detail: synth?.name ? `${synth.name} · Upper-realm immunity loop` : "Upper-realm patronage rail",
        railLens: "patronage",
        eraCompare: synth ? "synthesis" : null,
      },
      {
        id: "apotheosis",
        label: `Stage IV · ${cols[1]?.name || "Apotheosis"}`,
        detail: sp.matrixPanel?.title || "Final promotion & correspondence fulfillment",
        eraCompare: cols[1]?.id || null,
        ranks: topRanks,
        highlightMatrix: true,
      },
    ];
  }

  function computeHierarchyDynamic(dvRaw, sp, geo, tiers, groups, vectors) {
    const dv = dvRaw || {};
    const splitCols = Array.isArray(sp.splitPanel?.columns) ? sp.splitPanel.columns : [];
    const synth = sp.splitPanel?.synthesis || null;
    const matrixRows = Array.isArray(sp.matrixPanel?.rows) ? sp.matrixPanel.rows : [];
    const threatRanks = new Set([
      ...(Array.isArray(sp.threatRail?.sourceTiers) ? sp.threatRail.sourceTiers : []),
      ...(Array.isArray(sp.threatRail?.targetTiers) ? sp.threatRail.targetTiers : []),
    ]);

    const tierByRank = new Map(tiers.map((t) => [t.rank, t]));
    const cellToTier = new Map();
    const cellById = new Map();
    for (const t of tiers) {
      for (const cl of t.cells) {
        cellToTier.set(cl.id, t);
        cellById.set(cl.id, cl);
      }
    }
    const groupById = new Map(groups.map((g) => [String(g.id), g]));
    const vecById = new Map(vectors.map((v, i) => [String(v.id || `vec_${i}`), v]));
    const stops = geo?.dynamic?.scrubber?.stops || [];
    const stages = sp.stageViews
      ? stops.map((stop) => ({ ...stop, ...sp.stageViews[stop.id] }))
      : derivePowerStages(sp, tiers, groups, vectors, geo).map((stage) => ({
          ...stage, ...stops.find((stop) => stop.id === stage.id),
        }));

    let railLens = ""; // "hierarchy" | "subversion" | "patronage"
    let eraCompare = null; // col.id | "synthesis"
    let focusGroupId = null;
    let focusCellId = null;
    let focusRank = null;
    let focusVecId = null;
    let activeStage = null;
    let stageIndex = null;
    let highlightTargets = false;
    let highlightLocks = false;
    let highlightMatrix = false;
    const stageRanks = new Set();
    const stageVecIds = new Set();

    // Parse rail lens / mode
    const rawMode = String(dv.mode ?? dv.railLens ?? "").trim().toLowerCase();
    if (rawMode && rawMode !== "all" && rawMode !== "default") {
      if (rawMode === "hierarchy" || rawMode === "order" || rawMode === "official") {
        railLens = "hierarchy";
      } else if (rawMode === "subversion" || rawMode === "mobility" || rawMode === "insurgency" || rawMode === "rebellion") {
        railLens = "subversion";
      } else if (rawMode === "patronage" || rawMode === "threat" || rawMode === "immunity" || rawMode === "eidmi") {
        railLens = "patronage";
      } else if (rawMode === "synthesis" || (synth && rawMode === String(synth.id || "").toLowerCase())) {
        eraCompare = "synthesis";
      } else {
        const colMatch = splitCols.find((c) => String(c.id || "").toLowerCase() === rawMode);
        if (colMatch) eraCompare = colMatch.id;
      }
    }

    // Helper to resolve any ID token into group / cell / rank / vector / split-col / matrix-row
    const resolveTargetToken = (rawTok) => {
      const tok = String(rawTok || "").trim();
      if (!tok || tok.toLowerCase() === "all") return;
      const low = tok.toLowerCase();

      if (low.startsWith("era:")) {
        const sub = tok.slice(4).trim();
        const subLow = sub.toLowerCase();
        if (subLow === "synthesis" || (synth && subLow === String(synth.id || "").toLowerCase())) {
          eraCompare = "synthesis";
          return;
        }
        const cm = splitCols.find((c) => String(c.id || "").toLowerCase() === subLow);
        if (cm) {
          eraCompare = cm.id;
          return;
        }
      }
      if (low === "threat_rail_callout" || low === "threat" || low === "patronage" || low === "eidmi" || low === "escaped-mounts") {
        railLens = "patronage";
        return;
      }
      if (low === "synthesis" || low === "split_synth_main" || (synth && (low === String(synth.id || "").toLowerCase() || low === `split_synth_${String(synth.id || "").toLowerCase()}`))) {
        eraCompare = "synthesis";
        return;
      }
      const cleanCol = tok.replace(/^split_col_/, "");
      const colM = splitCols.find((c) => String(c.id || "").toLowerCase() === cleanCol.toLowerCase());
      if (colM) {
        eraCompare = colM.id;
        return;
      }

      const cleanGrp = tok.replace(/^group_/, "");
      if (groupById.has(cleanGrp)) {
        focusGroupId = cleanGrp;
        return;
      }
      const grpLow = groups.find((g) => String(g.id || "").toLowerCase() === cleanGrp.toLowerCase());
      if (grpLow) {
        focusGroupId = grpLow.id;
        return;
      }

      const cleanVec = tok.replace(/^vec_(?:rail|card)_/, "");
      if (vecById.has(cleanVec)) {
        focusVecId = cleanVec;
        return;
      }
      const vecLow = vectors.find((v) => String(v.id || "").toLowerCase() === cleanVec.toLowerCase());
      if (vecLow) {
        focusVecId = vecLow.id;
        return;
      }

      if (low.startsWith("mat_row_")) {
        const rKey = tok.slice(8);
        const rm = matrixRows.find((r, i) => String(r.id || i) === rKey);
        if (rm?.relatedId) {
          resolveTargetToken(rm.relatedId);
          return;
        }
      }

      const rankMatch = /^(?:rank[:\-_]?|tier[:\-_]?)(\d+)$/i.exec(tok);
      if (rankMatch) {
        const rk = Number(rankMatch[1]);
        if (tierByRank.has(rk)) {
          focusRank = rk;
          return;
        }
      }

      if (cellById.has(tok)) {
        focusCellId = tok;
        focusRank = cellToTier.get(tok).rank;
        return;
      }
      for (const [cid, cl] of cellById.entries()) {
        if (cid.toLowerCase() === low || String(cl.name || "").toLowerCase() === low) {
          focusCellId = cid;
          focusRank = cellToTier.get(cid).rank;
          return;
        }
      }

      // Check stage IDs if passed via lens/mode
      const stIdx = stages.findIndex((st) => String(st.id || "").toLowerCase() === low);
      if (stIdx >= 0) {
        stageIndex = stIdx;
        activeStage = stages[stIdx];
      }
    };

    if (dv.eraCompare && dv.eraCompare !== "all") resolveTargetToken(`era:${dv.eraCompare}`);
    if (dv.tierFocus && dv.tierFocus !== "all") resolveTargetToken(dv.tierFocus);
    if (dv.lens && dv.lens !== "all") resolveTargetToken(dv.lens);
    if (dv.focusId && dv.focusId !== "all") resolveTargetToken(dv.focusId);

    // Resolve filterIds (optional multi-group or multi-cell isolation)
    const filterRanks = new Set();
    const filterCellIds = new Set();
    if (Array.isArray(dv.filterIds)) {
      for (const fid of dv.filterIds) {
        const tok = String(fid || "").trim();
        if (!tok || tok === "all") continue;
        if (groupById.has(tok)) {
          const g = groupById.get(tok);
          for (let r = g.fromTier; r <= g.toTier; r++) filterRanks.add(r);
        } else if (cellById.has(tok)) {
          filterCellIds.add(tok);
          filterRanks.add(cellToTier.get(tok).rank);
        } else if (vecById.has(tok)) {
          stageVecIds.add(tok);
        }
      }
    }

    // Resolve Stage / Era Power-Shift Scrubber (`dv.step` / `dv.stageIdx` / `dv.stage`)
    const rawStep = dv.step ?? dv.stageIdx ?? dv.stage;
    if (rawStep !== undefined && rawStep !== null && rawStep !== "") {
      if (typeof rawStep === "string" && !/^-?\d+(?:\.\d+)?$/.test(rawStep.trim())) {
        const cleanSt = rawStep.trim().toLowerCase();
        const stIdx = stages.findIndex((st) => String(st.id || "").toLowerCase() === cleanSt);
        if (stIdx >= 0) {
          stageIndex = stIdx;
          activeStage = stages[stIdx];
        } else {
          resolveTargetToken(rawStep);
        }
      } else {
        const sv = Number(rawStep);
        if (Number.isFinite(sv)) {
          const idx = Math.max(0, Math.round(sv));
          if (idx < stages.length) {
            stageIndex = idx;
            activeStage = stages[idx];
          } else if (idx < tiers.length) {
            focusRank = tiers[idx].rank;
          } else if (stages.length) {
            stageIndex = stages.length - 1;
            activeStage = stages[stageIndex];
          }
        }
      }
    }

    if (activeStage) {
      if (activeStage.railLens && !railLens) railLens = activeStage.railLens;
      if (activeStage.eraCompare && !eraCompare) eraCompare = activeStage.eraCompare;
      if (Array.isArray(activeStage.ranks)) {
        for (const r of activeStage.ranks) stageRanks.add(r);
      }
      if (Array.isArray(activeStage.vectorIds)) {
        for (const vid of activeStage.vectorIds) stageVecIds.add(vid);
      }
      if (activeStage.highlightTargets) highlightTargets = true;
      if (activeStage.highlightLocks) highlightLocks = true;
      if (activeStage.highlightMatrix) highlightMatrix = true;
    }

    const mode = geo?.dynamic?.modes?.find((m) => m.id === railLens);
    const modeStage = stages.find((stage) => stage.railLens === railLens);
    if (sp.stageViews && mode && !activeStage && !stageVecIds.size) {
      for (const id of modeStage?.vectorIds || []) stageVecIds.add(id);
    }

    // Compute active ranks & active cells set
    const activeRanks = new Set();
    const activeCellIds = new Set();
    const activeVecIds = new Set();

    const addRank = (rk) => {
      const t = tierByRank.get(rk);
      if (!t) return;
      activeRanks.add(rk);
      for (const cl of t.cells) activeCellIds.add(cl.id);
    };

    const addVector = (id) => {
      const vec = vecById.get(id);
      if (!vec) return;
      activeVecIds.add(id);
      // Equal stations share ranks. Only the named members form the pair.
      if (vec.cellIds) {
        for (const cid of vec.cellIds) {
          if (!cellToTier.has(cid)) continue;
          activeCellIds.add(cid);
          activeRanks.add(cellToTier.get(cid).rank);
        }
      } else {
        for (const rk of vectorTouchedRanks(vec)) addRank(rk);
      }
    };
    if (focusCellId) {
      activeCellIds.add(focusCellId);
      if (focusRank !== null) activeRanks.add(focusRank);
    } else if (focusRank !== null) {
      addRank(focusRank);
    } else if (focusGroupId) {
      const g = groupById.get(focusGroupId);
      if (g) {
        for (let r = g.fromTier; r <= g.toTier; r++) addRank(r);
      }
    } else if (focusVecId) {
      addVector(focusVecId);
    } else if (filterRanks.size > 0 || filterCellIds.size > 0) {
      for (const cid of filterCellIds) activeCellIds.add(cid);
      for (const rk of filterRanks) {
        activeRanks.add(rk);
        if (!filterCellIds.size) addRank(rk);
      }
    } else if (stageRanks.size > 0) {
      for (const rk of stageRanks) addRank(rk);
    } else if (stageVecIds.size > 0) {
      for (const vid of stageVecIds) addVector(vid);
    }

    // Vectors synced to focal stratum / group / stage
    if (activeVecIds.size === 0 && stageVecIds.size > 0) {
      for (const vid of stageVecIds) activeVecIds.add(vid);
    }
    const hasStratumIsolation = Boolean(focusCellId || focusRank !== null || focusGroupId || focusVecId || filterRanks.size > 0 || stageRanks.size > 0 || stageVecIds.size > 0);
    const isDynamic = Boolean(railLens || eraCompare || hasStratumIsolation || activeStage);

    // Precompute touched vectors when isolating a stratum/group
    if (hasStratumIsolation && !activeVecIds.size && railLens !== "hierarchy" && railLens !== "patronage") {
      vectors.forEach((v, i) => {
        if (v.cellIds) {
          if (v.cellIds.some((cid) => activeCellIds.has(cid))) activeVecIds.add(v.id);
          return;
        }
        const touched = vectorTouchedRanks(v);
        for (const rk of touched) {
          if (activeRanks.has(rk)) {
            activeVecIds.add(v.id || `vec_${i}`);
            break;
          }
        }
      });
    }

    function cellState(tier, cell) {
      if (!isDynamic) return { active: true, focal: false, alpha: 1 };
      if (focusCellId) {
        if (cell.id === focusCellId) return { active: true, focal: true, alpha: 1 };
        return { active: false, focal: false, alpha: 0.16 };
      }
      if (hasStratumIsolation) {
        if (activeCellIds.has(cell.id)) {
          return { active: true, focal: focusRank === tier.rank, alpha: 1 };
        }
        return { active: false, focal: false, alpha: 0.17 };
      }
      if (railLens === "hierarchy") return { active: true, focal: false, alpha: 1 };
      if (railLens === "subversion") {
        const touchedByAnyVec = vectors.some((v) => vectorTouchedRanks(v).has(tier.rank));
        return { active: touchedByAnyVec, focal: false, alpha: touchedByAnyVec ? 0.56 : 0.24 };
      }
      if (railLens === "patronage") {
        const inThreat = threatRanks.has(tier.rank);
        const isUrgentTarget =
          highlightTargets &&
          matrixRows.some((r) => (r.relatedId === cell.id || r.relatedId === `tier_${tier.rank}`) && /TARGET|THREAT|ARMED/i.test(String(r.status || "")));
        if (isUrgentTarget) return { active: true, focal: true, alpha: 1 };
        return { active: inThreat, focal: false, alpha: inThreat ? 0.88 : 0.20 };
      }
      return { active: true, focal: false, alpha: eraCompare ? 0.72 : 1 };
    }

    function groupAlpha(gr) {
      if (!isDynamic) return 1;
      if (focusGroupId) return gr.id === focusGroupId ? 1 : 0.18;
      if (hasStratumIsolation) {
        for (let r = gr.fromTier; r <= gr.toTier; r++) {
          if (activeRanks.has(r)) return 1;
        }
        return 0.18;
      }
      if (railLens === "hierarchy") return 1;
      if (railLens === "subversion") return 0.34;
      if (railLens === "patronage") {
        for (let r = gr.fromTier; r <= gr.toTier; r++) {
          if (threatRanks.has(r)) return 0.86;
        }
        return 0.22;
      }
      return 1;
    }

    function vectorState(vec, idx) {
      if (!isDynamic) return { active: true, focal: false, alpha: 1, swBoost: 0 };
      const vid = vec.id || `vec_${idx}`;
      if (railLens === "hierarchy" && !focusVecId) {
        return { active: false, focal: false, alpha: 0.14, swBoost: 0 };
      }
      if (railLens === "patronage" && !focusVecId) {
        return { active: false, focal: false, alpha: 0.12, swBoost: 0 };
      }
      if (focusVecId) {
        if (vid === focusVecId) return { active: true, focal: true, alpha: 1, swBoost: 0.95 };
        return { active: false, focal: false, alpha: 0.14, swBoost: 0 };
      }
      if (stageVecIds.size > 0) {
        if (stageVecIds.has(vid)) return { active: true, focal: true, alpha: 1, swBoost: 0.85 };
        return { active: false, focal: false, alpha: 0.14, swBoost: 0 };
      }
      if (railLens === "subversion") {
        return { active: true, focal: true, alpha: 1, swBoost: 0.85 };
      }
      if (hasStratumIsolation) {
        if (activeVecIds.has(vid)) return { active: true, focal: false, alpha: 1, swBoost: 0.65 };
        return { active: false, focal: false, alpha: 0.14, swBoost: 0 };
      }
      return { active: true, focal: false, alpha: eraCompare ? 0.32 : 1, swBoost: 0 };
    }

    function threatRailState(allRanks) {
      if (!isDynamic) return { active: true, focal: false, alpha: 1, swBoost: 0, tapAlpha: () => 1 };
      if (railLens === "patronage") {
        return { active: true, focal: true, alpha: 1, swBoost: 0.95, tapAlpha: () => 1 };
      }
      if (railLens === "hierarchy" || railLens === "subversion") {
        return { active: false, focal: false, alpha: 0.13, swBoost: 0, tapAlpha: () => 0.13 };
      }
      if (hasStratumIsolation) {
        const hitsAny = allRanks.some((rk) => activeRanks.has(rk));
        if (!hitsAny) return { active: false, focal: false, alpha: 0.14, swBoost: 0, tapAlpha: () => 0.14 };
        return {
          active: true,
          focal: false,
          alpha: 0.92,
          swBoost: 0.35,
          tapAlpha: (rk) => (activeRanks.has(rk) ? 1 : 0.22),
        };
      }
      return { active: true, focal: false, alpha: eraCompare ? 0.32 : 1, swBoost: 0, tapAlpha: () => (eraCompare ? 0.32 : 1) };
    }

    function splitColState(col) {
      if (!isDynamic) return { alpha: 1, focal: false };
      if (eraCompare) {
        if (eraCompare === col.id) return { alpha: 1, focal: true };
        return { alpha: 0.22, focal: false };
      }
      if (railLens === "patronage") return { alpha: 0.34, focal: false };
      if (railLens === "subversion") return { alpha: 0.45, focal: false };
      if (hasStratumIsolation) return { alpha: 0.72, focal: false };
      return { alpha: 1, focal: false };
    }

    function splitSynthState(synthObj) {
      if (!isDynamic) return { alpha: 1, focal: false };
      if (eraCompare) {
        if (eraCompare === "synthesis" || (synthObj && eraCompare === synthObj.id)) return { alpha: 1, focal: true };
        return { alpha: 0.22, focal: false };
      }
      if (railLens === "patronage") return { alpha: 1, focal: true };
      if (railLens === "subversion") return { alpha: 0.65, focal: false };
      if (hasStratumIsolation) return { alpha: 0.78, focal: false };
      return { alpha: 1, focal: false };
    }

    function matrixBannerState() {
      if (!isDynamic) return { alpha: 1, focal: false };
      if (railLens === "patronage" || highlightTargets) return { alpha: 1, focal: true };
      if (railLens === "hierarchy" || railLens === "subversion") return { alpha: 0.32, focal: false };
      if (hasStratumIsolation) return { alpha: 0.82, focal: false };
      return { alpha: 1, focal: false };
    }

    function matrixRowState(row) {
      if (!isDynamic) return { alpha: 1, focal: false };
      const rel = row.relatedId || "";
      const isUrgent = /TARGET|THREAT|ARMED/i.test(String(row.status || ""));
      if (highlightTargets) {
        return isUrgent ? { alpha: 1, focal: true } : { alpha: 0.42, focal: false };
      }
      if (highlightMatrix) {
        return { alpha: 1, focal: true };
      }
      if (hasStratumIsolation) {
        if (rel && (activeCellIds.has(rel) || activeRanks.has(Number(String(rel).replace(/^tier_/, ""))))) {
          return { alpha: 1, focal: true };
        }
        return { alpha: 0.20, focal: false };
      }
      if (railLens === "patronage") {
        return isUrgent ? { alpha: 1, focal: true } : { alpha: 0.88, focal: false };
      }
      if (railLens === "subversion") return { alpha: 0.34, focal: false };
      if (railLens === "hierarchy") return { alpha: 0.52, focal: false };
      return { alpha: 1, focal: false };
    }

    function lockState() {
      if (!isDynamic) return { alpha: 1, focal: false };
      if (railLens === "patronage" || highlightLocks) return { alpha: 1, focal: true };
      if (railLens === "hierarchy") return { alpha: 0.75, focal: false };
      if (hasStratumIsolation) return { alpha: 0.65, focal: false };
      return { alpha: 0.85, focal: false };
    }

    // Build structured live HUD readout
    let readout = null;
    if (isDynamic) {
      let title = "";
      let subtitle = "";
      if (activeStage) {
        title = activeStage.label;
        subtitle = activeStage.detail || "";
      } else if (focusCellId) {
        const cl = cellById.get(focusCellId);
        const t = cellToTier.get(focusCellId);
        title = `${cl?.name || focusCellId} · TIER ${toRoman(t?.rank || 1)}`;
        subtitle = [cl?.role || cl?.domain || "", `${activeVecIds.size} links`].filter(Boolean).join(" · ");
      } else if (focusRank !== null) {
        const t = tierByRank.get(focusRank);
        title = `TIER ${t?.roman || focusRank} · ${(t?.cells || []).map((c) => c.name).join(" / ")}`;
        subtitle = [`${activeVecIds.size} links`, threatRanks.has(focusRank) && sp.threatRail?.label].filter(Boolean).join(" · ");
      } else if (focusGroupId) {
        const g = groupById.get(focusGroupId);
        title = g ? `${g.label} (TIERS ${toRoman(g.fromTier)}–${toRoman(g.toTier)})` : focusGroupId;
        subtitle = [g?.sublabel || "", `${activeCellIds.size} stations · ${activeVecIds.size} links`].filter(Boolean).join(" · ");
      } else if (focusVecId) {
        const v = vecById.get(focusVecId);
        title = v?.title || focusVecId;
        subtitle = v?.tag || v?.summary || `Spans ${activeRanks.size} strata`;
      } else if (railLens) {
        title = mode?.label || modeStage?.label || "Selected relationships";
        subtitle = mode?.note || modeStage?.detail || "";
      } else if (eraCompare) {
        const colObj = splitCols.find((c) => c.id === eraCompare);
        title = eraCompare === "synthesis" ? synth?.name || "SYNTHESIS BLOC" : colObj?.name || eraCompare;
        subtitle = (eraCompare === "synthesis" ? synth?.domain || synth?.worlds : colObj?.domain || colObj?.worlds) || "Comparative bloc focus";
      }

      readout = {
        title,
        subtitle,
        railLens: railLens || "all",
        eraCompare,
        stageIndex,
        stageId: activeStage?.id || null,
        focusCellId,
        focusGroupId,
        focusRank,
        focusVecId,
        activeRanks: Array.from(activeRanks).sort((a, b) => a - b),
        activeCellIds: Array.from(activeCellIds),
        activeVectorIds: Array.from(activeVecIds),
        metrics: [
          ...(activeStage ? [{ label: "Stage", value: `${stageIndex + 1}/${stages.length}` }] : []),
          ...(railLens ? [{ label: "Lens", value: mode?.label || title }] : []),
          ...(activeRanks.size ? [{ label: "Strata", value: `${activeRanks.size}/${tiers.length}` }] : []),
          ...(activeVecIds.size ? [{ label: "Links", value: String(activeVecIds.size) }] : []),
        ],
      };
    }

    return {
      isDynamic,
      railLens,
      eraCompare,
      focusGroupId,
      focusCellId,
      focusRank,
      focusVecId,
      activeStage,
      stageIndex,
      stages,
      activeRanks,
      activeCellIds,
      activeVecIds,
      cellState,
      groupAlpha,
      vectorState,
      threatRailState,
      splitColState,
      splitSynthState,
      matrixBannerState,
      matrixRowState,
      lockState,
      readout,
    };
  }

  // Calibrated Cormorant Garamond Bold/Italic width safety multipliers (prevents Chromium text grazing box edges)
  const BOLD_SCALE = 1.15;
  const ITAL_SCALE = 1.09;
  const estW = (str, size, opts = {}) => S.estWidth(str, size, opts) * (opts.italic ? ITAL_SCALE : BOLD_SCALE);
  const fitSafe = (str, maxW, size, minSize = 7.0, opts = {}) =>
    S.fitText(str, Math.max(12, maxW / (opts.italic ? ITAL_SCALE : BOLD_SCALE)), size, minSize, opts);
  const wrapSafe = (str, maxW, size, opts = {}) =>
    S.wrapText(str, Math.max(12, maxW / (opts.italic ? ITAL_SCALE : BOLD_SCALE)), size, opts);

  function drawPillBadge(scene, label, x, y, st = {}) {
    const sz = num(st.size, 8.0);
    const padX = num(st.padX, 6.5);
    const h = num(st.h, sz + 6.5);
    const ls = num(st.ls, 0.35);
    const w = Math.max(num(st.minW, 18), estW(label, sz, { ls, italic: !!st.italic }) + padX * 2);
    const rx = st.rx ?? h * 0.45;
    const align = st.anchor || "middle";
    const bx = align === "start" ? x : align === "end" ? x - w : x - w * 0.5;
    const by = y - h * 0.5;
    scene.rect(bx, by, w, h, {
      rx,
      fill: st.bg || "#efe5cf",
      stroke: st.border || "#bda986",
      sw: st.sw ?? 0.85,
      opacity: st.opacity,
      layer: st.layer || "labels",
    });
    scene.text(label, r2(bx + w * 0.5), r2(y + sz * 0.34), {
      size: sz,
      weight: st.weight ?? 700,
      italic: !!st.italic,
      ls,
      fill: st.color || "#261b11",
      anchor: "middle",
      layer: st.layer || "labels",
    });
    return { x: bx, y: by, w, h };
  }

  const LANE_DASHES = [
    null,
    [6, 3],
    [7, 2.5, 1.8, 2.5],
    [3.5, 2.2],
    [10, 2.8, 2.2, 2.8],
  ];

  // --- Pure Inline Vector Markers (zero Unicode glyph dependencies) ---
  function drawDiamond(scene, cx, cy, r, fill, stroke, sw, layer) {
    scene.poly(
      [
        [cx, cy - r],
        [cx + r, cy],
        [cx, cy + r],
        [cx - r, cy],
      ],
      { fill, stroke: stroke || "none", sw: sw || 0.8, layer: layer || "ornaments" },
    );
  }

  function drawInlineTri(scene, x, y, size, color, layer) {
    scene.poly(
      [
        [x, y - size * 0.55],
        [x + size * 0.9, y],
        [x, y + size * 0.55],
      ],
      { fill: color, stroke: "none", layer: layer || "labels" },
    );
  }

  function drawInlineArrow(scene, x1, y, x2, color, sw, layer) {
    const headLen = Math.min(4.6, Math.max(3.2, (x2 - x1) * 0.42));
    scene.line(x1, y, Math.max(x1, x2 - headLen * 0.7), y, {
      stroke: color,
      sw: sw || 1.0,
      cap: "round",
      layer: layer || "links",
    });
    scene.arrow(x2, y, 0, {
      len: headLen,
      halfW: headLen * 0.52,
      fill: color,
      layer: layer || "links",
    });
  }

  function drawInlinePlus(scene, cx, cy, r, color, layer) {
    scene.line(cx - r, cy, cx + r, cy, { stroke: color, sw: 1.1, cap: "round", layer: layer || "links" });
    scene.line(cx, cy - r, cx, cy + r, { stroke: color, sw: 1.1, cap: "round", layer: layer || "links" });
  }

  // --- Declarative Vector Sigil Library (25+ pure inline vector glyphs, 100% font-independent) ---
  function drawSigilGlyph(scene, kind, cx, cy, r, fg, layer) {
    const s = r / 10;
    const tx = (x) => cx + x * s;
    const ty = (y) => cy + y * s;
    const sw = Math.max(0.85, 1.32 * s);
    const st = { fill: "none", stroke: fg, sw, cap: "round", join: "round", layer: layer || "nodes" };
    const stFill = { fill: fg, fillOp: 0.22, stroke: fg, sw, cap: "round", join: "round", layer: layer || "nodes" };
    const dot = (x, y, dr) => scene.circle(tx(x), ty(y), Math.max(0.7, dr * s), { fill: fg, stroke: "none", layer: layer || "nodes" });
    const ln = (x1, y1, x2, y2, extra) => scene.line(tx(x1), ty(y1), tx(x2), ty(y2), extra ? { ...st, ...extra } : st);
    const pl = (pts, filled) =>
      scene.poly(
        pts.map((p) => [tx(p[0]), ty(p[1])]),
        filled ? stFill : st,
      );

    switch (kind) {
      case "gold":
        scene.circle(cx, cy, 3.1 * s, st);
        dot(0, 0, 1.15);
        scene.poly([[-3.2, 0], [-8.2, -3.4], [-6.4, 0.3], [-7.6, 3.0], [-3.2, 1.3]].map((p) => [tx(p[0]), ty(p[1])]), { ...st, closed: false });
        scene.poly([[3.2, 0], [8.2, -3.4], [6.4, 0.3], [7.6, 3.0], [3.2, 1.3]].map((p) => [tx(p[0]), ty(p[1])]), { ...st, closed: false });
        ln(0, -3.2, 0, -6.9);
        scene.poly([[-2.0, -5.8], [0, -7.5], [2.0, -5.8]].map((p) => [tx(p[0]), ty(p[1])]), { ...st, closed: false });
        break;
      case "silver":
        scene.path(
          `M${r2(tx(-2.0))} ${r2(ty(-5.8))} A${r2(5.6 * s)} ${r2(5.6 * s)} 0 1 0 ${r2(tx(-2.0))} ${r2(ty(5.8))} A${r2(4.0 * s)} ${r2(4.0 * s)} 0 1 1 ${r2(tx(-2.0))} ${r2(ty(-5.8))} Z`,
          stFill,
        );
        scene.path(
          `M${r2(tx(2.0))} ${r2(ty(-5.8))} A${r2(5.6 * s)} ${r2(5.6 * s)} 0 1 1 ${r2(tx(2.0))} ${r2(ty(5.8))} A${r2(4.0 * s)} ${r2(4.0 * s)} 0 1 0 ${r2(tx(2.0))} ${r2(ty(-5.8))} Z`,
          stFill,
        );
        ln(-6.5, 0, 6.5, 0);
        dot(0, 0, 1.5);
        break;
      case "white":
        pl([[0, -6.8], [6.4, 5.0], [-6.4, 5.0]], false);
        ln(0, -6.8, 0, 5.0);
        ln(-4.8, -0.6, 4.8, -0.6);
        dot(0, -0.6, 1.55);
        break;
      case "copper":
        scene.circle(tx(0), ty(-2.0), 3.7 * s, st);
        ln(0, 1.7, 0, 7.0);
        ln(-4.0, 4.4, 4.0, 4.4);
        ln(-6.2, -5.2, -6.2, 5.2);
        ln(6.2, -5.2, 6.2, 5.2);
        break;
      case "blue":
        scene.circle(cx, cy, 6.4 * s, { ...st, dash: [2.2 * s, 1.6 * s] });
        pl([[0, -7.2], [1.8, -1.8], [7.2, 0], [1.8, 1.8], [0, 7.2], [-1.8, 1.8], [-7.2, 0], [-1.8, -1.8]], true);
        dot(0, 0, 1.3);
        break;
      case "yellow":
        pl([[0, -7.0], [7.0, 0], [0, 7.0], [-7.0, 0]], true);
        ln(0, -4.4, 0, 4.4);
        ln(-4.4, 0, 4.4, 0);
        dot(0, 0, 1.5);
        break;
      case "green":
        pl([[0, -6.8], [5.9, -3.4], [5.9, 3.4], [0, 6.8], [-5.9, 3.4], [-5.9, -3.4]], false);
        ln(0, -6.8, 0, -2.2);
        ln(5.9, 3.4, 2.0, 1.1);
        ln(-5.9, 3.4, -2.0, 1.1);
        scene.circle(cx, cy, 2.1 * s, stFill);
        break;
      case "violet":
        scene.path(
          `M${r2(tx(0))} ${r2(ty(-7.2))} C${r2(tx(4.2))} ${r2(ty(-3.4))} ${r2(tx(4.2))} ${r2(ty(2.2))} ${r2(tx(0))} ${r2(ty(7.2))} C${r2(tx(-4.2))} ${r2(ty(2.2))} ${r2(tx(-4.2))} ${r2(ty(-3.4))} ${r2(tx(0))} ${r2(ty(-7.2))} Z`,
          stFill,
        );
        scene.path(`M${r2(tx(-6.8))} ${r2(ty(1.2))} Q${r2(tx(0))} ${r2(ty(-3.6))} ${r2(tx(6.8))} ${r2(ty(1.2))}`, st);
        dot(0, -1.5, 1.25);
        break;
      case "orange":
        pl([[0, -6.8], [5.9, -3.4], [5.9, 3.4], [0, 6.8], [-5.9, 3.4], [-5.9, -3.4]], true);
        scene.circle(cx, cy, 2.9 * s, st);
        ln(0, -6.8, 0, -4.6);
        ln(0, 4.6, 0, 6.8);
        ln(-5.9, -3.4, -4.0, -2.3);
        ln(4.0, 2.3, 5.9, 3.4);
        break;
      case "gray":
        pl([[-5.4, -6.2], [5.4, -6.2], [5.4, 0.6], [0, 7.0], [-5.4, 0.6]], true);
        scene.poly([[-3.3, -1.8], [0, 1.5], [3.3, -1.8]].map((p) => [tx(p[0]), ty(p[1])]), { ...st, closed: false });
        ln(0, -6.2, 0, 7.0);
        break;
      case "brown":
        ln(0, -6.4, 0, 6.4);
        ln(0, -3.0, -4.2, -5.6);
        ln(0, -3.0, 4.2, -5.6);
        ln(0, 0.6, -4.9, -2.0);
        ln(0, 0.6, 4.9, -2.0);
        ln(0, 4.1, -4.2, 1.5);
        ln(0, 4.1, 4.2, 1.5);
        ln(-5.2, 6.4, 5.2, 6.4);
        break;
      case "obsidian":
        pl([[0, -7.2], [6.2, 0.2], [3.2, 6.6], [-3.2, 6.6], [-6.2, 0.2]], true);
        scene.poly([[-3.8, -1.1], [0, -4.9], [3.8, -1.1]].map((p) => [tx(p[0]), ty(p[1])]), { ...st, closed: false });
        scene.poly([[-3.3, 3.2], [0, -0.4], [3.3, 3.2]].map((p) => [tx(p[0]), ty(p[1])]), { ...st, closed: false });
        ln(0, -7.2, 0, 6.6);
        break;
      case "pink":
        scene.path(
          `M${r2(tx(0))} ${r2(ty(6.2))} C${r2(tx(-6.5))} ${r2(ty(3.0))} ${r2(tx(-7.0))} ${r2(ty(-3.4))} ${r2(tx(-2.6))} ${r2(ty(-5.8))} C${r2(tx(-0.3))} ${r2(ty(-4.2))} ${r2(tx(0))} ${r2(ty(-1.0))} ${r2(tx(0))} ${r2(ty(1.2))} C${r2(tx(0))} ${r2(ty(-1.0))} ${r2(tx(0.3))} ${r2(ty(-4.2))} ${r2(tx(2.6))} ${r2(ty(-5.8))} C${r2(tx(7.0))} ${r2(ty(-3.4))} ${r2(tx(6.5))} ${r2(ty(3.0))} ${r2(tx(0))} ${r2(ty(6.2))} Z`,
          stFill,
        );
        dot(0, -2.1, 1.3);
        ln(-3.2, 6.2, 3.2, 6.2);
        break;
      case "red":
        pl([[-6.4, -5.0], [6.4, -5.0], [0, 6.8]], true);
        ln(0, -7.0, 0, 6.8);
        ln(-3.6, -1.0, 3.6, -1.0);
        dot(0, -5.0, 1.4);
        break;
      // --- Classical / Mythic / Celestial / Wuxing Vector Sigils ---
      case "lotus":
        scene.path(
          `M${r2(tx(0))} ${r2(ty(-7.0))} Q${r2(tx(3.4))} ${r2(ty(-2.0))} ${r2(tx(0))} ${r2(ty(4.2))} Q${r2(tx(-3.4))} ${r2(ty(-2.0))} ${r2(tx(0))} ${r2(ty(-7.0))} Z`,
          stFill,
        );
        scene.path(
          `M${r2(tx(-1.2))} ${r2(ty(3.6))} Q${r2(tx(-7.2))} ${r2(ty(1.0))} ${r2(tx(-6.6))} ${r2(ty(-3.8))} Q${r2(tx(-2.6))} ${r2(ty(-1.8))} ${r2(tx(-1.2))} ${r2(ty(3.6))} Z`,
          stFill,
        );
        scene.path(
          `M${r2(tx(1.2))} ${r2(ty(3.6))} Q${r2(tx(7.2))} ${r2(ty(1.0))} ${r2(tx(6.6))} ${r2(ty(-3.8))} Q${r2(tx(2.6))} ${r2(ty(-1.8))} ${r2(tx(1.2))} ${r2(ty(3.6))} Z`,
          stFill,
        );
        ln(-5.8, 5.6, 5.8, 5.6);
        dot(0, -1.5, 1.15);
        break;
      case "halo":
        scene.circle(cx, cy, 5.8 * s, st);
        scene.circle(cx, cy, 2.7 * s, stFill);
        ln(0, -7.6, 0, -5.8);
        ln(0, 5.8, 0, 7.6);
        ln(-7.6, 0, -5.8, 0);
        ln(5.8, 0, 7.6, 0);
        dot(0, 0, 1.2);
        break;
      case "crown":
        pl([[-6.5, 4.4], [-6.5, -2.6], [-3.0, 0.8], [0, -5.8], [3.0, 0.8], [6.5, -2.6], [6.5, 4.4]], true);
        ln(-6.5, 6.2, 6.5, 6.2);
        dot(0, -6.5, 1.1);
        break;
      case "halberd":
        ln(-5.6, 6.2, 5.6, -6.2);
        ln(5.6, 6.2, -5.6, -6.2);
        pl([[0, -7.2], [2.4, -4.0], [0, -0.8], [-2.4, -4.0]], true);
        dot(0, 0, 1.3);
        break;
      case "scroll":
        scene.rect(tx(-4.6), ty(-5.4), 9.2 * s, 10.8 * s, { ...stFill, rx: 1.2 * s });
        ln(-6.6, -5.4, 6.6, -5.4);
        ln(-6.6, 5.4, 6.6, 5.4);
        ln(-2.4, -2.0, 2.4, -2.0);
        ln(-2.4, 0.6, 2.4, 0.6);
        ln(-2.4, 3.0, 1.2, 3.0);
        break;
      case "throne":
        scene.poly([[-7.0, -2.2], [0, -6.8], [7.0, -2.2]].map((p) => [tx(p[0]), ty(p[1])]), { ...st, closed: false });
        ln(-5.6, -2.2, 5.6, -2.2);
        ln(-4.2, -2.2, -4.2, 5.2);
        ln(4.2, -2.2, 4.2, 5.2);
        ln(0, -2.2, 0, 5.2);
        ln(-6.5, 5.2, 6.5, 5.2);
        break;
      case "wave":
        scene.path(`M${r2(tx(-6.8))} ${r2(ty(-1.8))} Q${r2(tx(-3.4))} ${r2(ty(-5.8))} ${r2(tx(0))} ${r2(ty(-1.8))} T${r2(tx(6.8))} ${r2(ty(-1.8))}`, st);
        scene.path(`M${r2(tx(-6.8))} ${r2(ty(2.8))} Q${r2(tx(-3.4))} ${r2(ty(-1.2))} ${r2(tx(0))} ${r2(ty(2.8))} T${r2(tx(6.8))} ${r2(ty(2.8))}`, st);
        dot(0, -5.2, 1.35);
        break;
      case "staff":
        ln(0, -2.0, 0, 7.2);
        scene.circle(tx(0), ty(-4.4), 2.8 * s, stFill);
        scene.circle(tx(-3.8), ty(-2.6), 1.3 * s, st);
        scene.circle(tx(3.8), ty(-2.6), 1.3 * s, st);
        break;
      case "horn":
        scene.path(`M${r2(tx(-1.6))} ${r2(ty(2.6))} Q${r2(tx(-7.2))} ${r2(ty(0.2))} ${r2(tx(-5.8))} ${r2(ty(-6.4))} Q${r2(tx(-3.2))} ${r2(ty(-2.4))} ${r2(tx(0))} ${r2(ty(-1.8))} Q${r2(tx(3.2))} ${r2(ty(-2.4))} ${r2(tx(5.8))} ${r2(ty(-6.4))} Q${r2(tx(7.2))} ${r2(ty(0.2))} ${r2(tx(1.6))} ${r2(ty(2.6))} Z`, stFill);
        pl([[-3.4, 2.6], [3.4, 2.6], [0, 7.0]], false);
        break;
      case "ledger":
        scene.rect(tx(-5.0), ty(-6.0), 10.0 * s, 12.0 * s, { ...stFill, rx: 1.0 * s });
        ln(-2.8, -2.4, 2.8, -2.4);
        ln(-2.8, 0.4, 2.8, 0.4);
        ln(-2.8, 3.2, 2.8, 3.2);
        ln(-6.0, 4.6, 6.0, -4.6, { sw: sw * 1.25 });
        break;
      case "metal":
        pl([[0, -7.0], [5.8, -2.6], [4.2, 6.2], [-4.2, 6.2], [-5.8, -2.6]], true);
        ln(0, -7.0, 0, 6.2);
        ln(-5.8, -2.6, 5.8, -2.6);
        break;
      case "wood":
        ln(0, 6.8, 0, -6.2);
        ln(0, 1.6, -5.2, -2.4);
        ln(0, 1.6, 5.2, -2.4);
        ln(0, -2.4, -3.8, -5.6);
        ln(0, -2.4, 3.8, -5.6);
        ln(-4.4, 6.8, 4.4, 6.8);
        break;
      case "earth":
        pl([[-7.0, 5.6], [-2.8, -2.4], [0, 1.4], [2.4, -5.8], [7.0, 5.6]], true);
        ln(-7.0, 5.6, 7.0, 5.6);
        break;
      case "fire":
        scene.path(
          `M${r2(tx(0))} ${r2(ty(-7.2))} C${r2(tx(4.2))} ${r2(ty(-2.8))} ${r2(tx(6.6))} ${r2(ty(1.2))} ${r2(tx(4.6))} ${r2(ty(5.4))} C${r2(tx(2.8))} ${r2(ty(7.2))} ${r2(tx(-2.8))} ${r2(ty(7.2))} ${r2(tx(-4.6))} ${r2(ty(5.4))} C${r2(tx(-6.6))} ${r2(ty(1.2))} ${r2(tx(-4.2))} ${r2(ty(-2.8))} ${r2(tx(0))} ${r2(ty(-7.2))} Z`,
          stFill,
        );
        scene.path(
          `M${r2(tx(0))} ${r2(ty(-1.4))} C${r2(tx(2.2))} ${r2(ty(1.4))} ${r2(tx(2.2))} ${r2(ty(4.4))} ${r2(tx(0))} ${r2(ty(5.6))} C${r2(tx(-2.2))} ${r2(ty(4.4))} ${r2(tx(-2.2))} ${r2(ty(1.4))} ${r2(tx(0))} ${r2(ty(-1.4))} Z`,
          st,
        );
        break;
      case "water":
        scene.path(
          `M${r2(tx(0))} ${r2(ty(-7.0))} C${r2(tx(4.8))} ${r2(ty(-0.8))} ${r2(tx(6.0))} ${r2(ty(3.4))} ${r2(tx(3.6))} ${r2(ty(5.8))} C${r2(tx(1.6))} ${r2(ty(7.2))} ${r2(tx(-1.6))} ${r2(ty(7.2))} ${r2(tx(-3.6))} ${r2(ty(5.8))} C${r2(tx(-6.0))} ${r2(ty(3.4))} ${r2(tx(-4.8))} ${r2(ty(-0.8))} ${r2(tx(0))} ${r2(ty(-7.0))} Z`,
          stFill,
        );
        scene.path(`M${r2(tx(-2.4))} ${r2(ty(2.2))} Q${r2(tx(0))} ${r2(ty(4.6))} ${r2(tx(2.4))} ${r2(ty(2.2))}`, st);
        break;
      default:
        pl([[0, -6.2], [6.2, 0], [0, 6.2], [-6.2, 0]], true);
        dot(0, 0, 1.5);
        break;
    }
  }

  function resolveSwatchDisc(hex, T) {
    if (T.ink) {
      const lum = S.luminance(hex || "#888888");
      if (lum < 0.24) return { bg: "#1c1c1c", fg: "#ffffff", ring: "#121212" };
      if (lum > 0.72) return { bg: "#ffffff", fg: "#121212", ring: "#121212" };
      return { bg: "#efefef", fg: "#121212", ring: "#1e1e1e" };
    }
    const base = hex || T.trim;
    const lum = S.luminance(base);
    let bg = base;
    if (T.dark && lum < 0.16) bg = S.colorMix(base, "#4c6278", 0.34);
    const discLum = S.luminance(bg);
    const fg = discLum > 0.56 ? "#231a10" : "#fcf8ef";
    const ring = T.dark ? S.colorMix(bg, "#f0dfc0", 0.38) : S.colorMix(bg, "#1c140c", 0.36);
    return { bg, fg, ring };
  }

  function drawMedallion(scene, cx, cy, r, hex, sigilKind, T, layer) {
    const sw = resolveSwatchDisc(hex, T);
    scene.circle(cx, cy, r + 1.3, {
      fill: T.panel,
      stroke: sw.ring,
      sw: 0.85,
      layer: layer || "nodes",
    });
    scene.circle(cx, cy, r, {
      fill: sw.bg,
      stroke: sw.ring,
      sw: 0.75,
      layer: layer || "nodes",
    });
    if (r >= 9.5) {
      scene.circle(cx, cy, r - 1.7, {
        fill: "none",
        stroke: sw.fg,
        sw: 0.5,
        opacity: 0.32,
        layer: layer || "nodes",
      });
    }
    drawSigilGlyph(scene, sigilKind, cx, cy, r * 0.78, sw.fg, layer || "nodes");
  }

  function drawMiniCube(scene, x, y, sz, hex, T, layer) {
    const sw = resolveSwatchDisc(hex, T);
    const d = Math.max(2.0, sz * 0.17);
    const topFill = T.ink ? "#dcdcdc" : S.colorMix(sw.bg, "#ffffff", 0.28);
    const sideFill = T.ink ? "#444444" : S.colorMix(sw.bg, "#000000", 0.28);
    scene.poly(
      [
        [x + d, y - d],
        [x + sz + d, y - d],
        [x + sz, y],
        [x, y],
      ],
      { fill: topFill, stroke: sw.ring, sw: 0.65, layer: layer || "nodes" },
    );
    scene.poly(
      [
        [x + sz, y],
        [x + sz + d, y - d],
        [x + sz + d, y + sz - d],
        [x + sz, y + sz],
      ],
      { fill: sideFill, stroke: sw.ring, sw: 0.65, layer: layer || "nodes" },
    );
    scene.rect(x, y, sz, sz, {
      fill: sw.bg,
      stroke: sw.ring,
      sw: 0.8,
      layer: layer || "nodes",
    });
    scene.circle(x + sz * 0.5, y + sz * 0.5, Math.max(1.4, sz * 0.15), {
      fill: sw.fg,
      stroke: "none",
      opacity: 0.9,
      layer: layer || "nodes",
    });
  }

  // --- Normalize Tier Schema (supports both multi-cell and flat single-stratum tiers) ---
  function normalizeTiers(rawTiers) {
    const arr = Array.isArray(rawTiers) ? rawTiers : [];
    return arr.map((t, idx) => {
      const rank = num(t.rank, idx + 1);
      const roman = t.roman || toRoman(rank);
      const cells = Array.isArray(t.cells) && t.cells.length
        ? t.cells.map((c, ci) => ({
            id: c.id || `t${rank}_c${ci}`,
            name: c.name || `Tier ${rank}`,
            infix: c.infix || null,
            sigilKind: c.sigilKind || c.sigil || "diamond",
            color: c.color || "#8c6b3f",
            weight: num(c.weight, 1),
            darkHeader: !!c.darkHeader,
            domain: c.domain || c.popShare || "",
            subcastes: Array.isArray(c.subcastes) ? c.subcastes : [],
            role: Array.isArray(c.role) ? c.role.join(" ") : String(c.role || ""),
            exemplars: Array.isArray(c.exemplars) ? c.exemplars.join(" · ") : String(c.exemplars || ""),
            subdivisions: Array.isArray(c.subdivisions) ? c.subdivisions : null,
            banner: c.banner || "",
            note: c.note || "",
            badges: Array.isArray(c.badges) ? c.badges : [],
          }))
        : [
            {
              id: t.id || `tier_${rank}`,
              name: t.name || `Tier ${rank}`,
              infix: t.infix || null,
              sigilKind: t.sigilKind || t.sigil || "diamond",
              color: t.color || "#8c6b3f",
              weight: 1,
              darkHeader: !!t.darkHeader,
              domain: t.domain || t.popShare || "",
              subcastes: Array.isArray(t.subcastes) ? t.subcastes : [],
              role: Array.isArray(t.role) ? t.role.join(" ") : String(t.role || ""),
              exemplars: Array.isArray(t.exemplars) ? t.exemplars.join(" · ") : String(t.exemplars || ""),
              subdivisions: Array.isArray(t.subdivisions) ? t.subdivisions : null,
              banner: t.banner || "",
              note: t.note || "",
              badges: Array.isArray(t.badges) ? t.badges : [],
            },
          ];
      let layout = t.layout;
      if (!layout) {
        if (cells.length > 1) layout = "columns";
        else if (cells[0].subdivisions && cells[0].subdivisions.length) layout = "base-split";
        else if (rank === 1 && cells[0].subcastes.length) layout = "apex";
        else layout = "single";
      }
      return {
        rank,
        roman,
        group: t.group || null,
        heightWeight: num(t.heightWeight, layout === "base-split" ? 1.14 : 1.0),
        widthFrac: t.widthFrac !== undefined ? num(t.widthFrac, 0.5) : null,
        layout,
        cells,
      };
    });
  }

  // --- Pyramid Layout Engine (Guaranteed inside bounds, smooth linear outer-tangent envelope) ---
  function computePyramidLayout(tiers, groups, bounds) {
    const cx = bounds.cx;
    const minHW = bounds.minHW;
    const maxHW = bounds.maxHW;
    const hasCapstone = bounds.hasCapstone;
    const capH = hasCapstone ? 22 : 0;
    const n = tiers.length;
    if (!n) return { tiers: [], tierByRank: new Map(), groupRects: [], cx, topY: bounds.topY, botY: bounds.topY };

    // Map each tier rank to its macro-group start
    const groupStartByRank = new Map();
    for (const g of groups) {
      if (g && Number.isFinite(g.fromTier)) {
        groupStartByRank.set(g.fromTier, g);
      }
    }

    const ledgeH = n > 7 ? 15 : 16;
    const tierGap = n > 7 ? 4 : 5;
    const groupGap = 4;

    let fixedH = capH + (hasCapstone ? 4 : 0);
    let totalWeight = 0;
    for (let i = 0; i < n; i++) {
      const t = tiers[i];
      const startsGroup = groupStartByRank.has(t.rank);
      if (startsGroup) {
        fixedH += ledgeH + (i > 0 ? groupGap : 0);
      } else if (i > 0) {
        fixedH += tierGap;
      }
      totalWeight += t.heightWeight;
    }

    const availTierH = Math.max(120, bounds.botY - bounds.topY - fixedH);
    const unitH = availTierH / Math.max(1, totalWeight);

    // Compute smooth pyramid half-widths with gentle macro-group step-outs
    const totalSteps = groups.reduce((acc, g, gi) => acc + (gi > 0 ? num(g.stepOut, 12) : 0), 0);
    const taperSpan = Math.max(30, maxHW - minHW - totalSteps);

    let curY = bounds.topY + capH + (hasCapstone ? 4 : 0);
    let accStep = 0;
    const tierGeo = [];
    const tierByRank = new Map();
    const ledges = [];

    for (let i = 0; i < n; i++) {
      const t = tiers[i];
      const grp = groupStartByRank.get(t.rank);
      if (grp) {
        if (i > 0) {
          curY += groupGap;
          accStep += num(grp.stepOut, 12);
        }
        const yLedge = curY;
        const fracTop = n > 1 ? i / n : 0;
        const ledgeHW = t.widthFrac !== null
          ? minHW + (maxHW - minHW) * t.widthFrac
          : minHW + taperSpan * fracTop + accStep;
        ledges.push({ group: grp, y: r2(yLedge), h: ledgeH, hw: r2(ledgeHW) });
        curY += ledgeH;
      } else if (i > 0) {
        curY += tierGap;
      }

      const h = t.heightWeight * unitH;
      const yTop = curY;
      const yBot = curY + h;
      const f0 = i / n;
      const f1 = (i + 1) / n;
      let hwTop, hwBot;
      if (t.widthFrac !== null) {
        const nextT = tiers[i + 1];
        hwTop = minHW + (maxHW - minHW) * t.widthFrac;
        hwBot = nextT && nextT.widthFrac !== null && !groupStartByRank.has(nextT.rank)
          ? minHW + (maxHW - minHW) * (t.widthFrac + (nextT.widthFrac - t.widthFrac) * 0.85)
          : Math.min(maxHW, hwTop + (maxHW - minHW) / (n * 1.15));
      } else {
        hwTop = minHW + taperSpan * f0 + accStep;
        hwBot = minHW + taperSpan * f1 + accStep;
      }

      const tg = {
        ...t,
        yTop: r2(yTop),
        yBot: r2(yBot),
        yMid: r2((yTop + yBot) * 0.5),
        h: r2(h),
        hwTop: r2(hwTop),
        hwBot: r2(hwBot),
        cx,
        leftAt(y) {
          const u = Math.max(0, Math.min(1, (y - yTop) / Math.max(1, yBot - yTop)));
          return r2(cx - (hwTop + (hwBot - hwTop) * u));
        },
        rightAt(y) {
          const u = Math.max(0, Math.min(1, (y - yTop) / Math.max(1, yBot - yTop)));
          return r2(cx + (hwTop + (hwBot - hwTop) * u));
        },
      };
      tierGeo.push(tg);
      tierByRank.set(t.rank, tg);
      curY = yBot;
    }

    // Fit smooth straight outer-tangent envelope strictly enclosing every tier corner & ledge!
    const firstT = tierGeo[0];
    const lastT = tierGeo[tierGeo.length - 1];
    const yRefTop = firstT.yTop;
    const yRefBot = lastT.yBot;
    let envTopHW = firstT.hwTop;
    let envBotHW = lastT.hwBot;
    const spanY = Math.max(1, yRefBot - yRefTop);

    const checkPoint = (y, hw) => {
      const f = Math.max(0, Math.min(1, (y - yRefTop) / spanY));
      const lineHW = envTopHW + (envBotHW - envTopHW) * f;
      if (hw > lineHW) {
        const deficit = hw - lineHW;
        if (f < 0.88) envTopHW += deficit / Math.max(0.12, 1 - f);
        else envBotHW += deficit / Math.max(0.12, f);
      }
    };
    for (const t of tierGeo) {
      checkPoint(t.yTop, t.hwTop);
      checkPoint(t.yBot, t.hwBot);
    }
    for (const lg of ledges) {
      checkPoint(lg.y, lg.hw);
    }

    const envHWAt = (y) => {
      const f = (y - yRefTop) / spanY;
      return envTopHW + (envBotHW - envTopHW) * f;
    };

    const groupRects = groups
      .map((g) => {
        const t0 = tierByRank.get(g.fromTier);
        const t1 = tierByRank.get(g.toTier);
        if (!t0 || !t1) return null;
        return { ...g, yTop: t0.yTop, yBot: t1.yBot, yMid: r2((t0.yTop + t1.yBot) * 0.5) };
      })
      .filter(Boolean);

    return {
      cx,
      capTop: bounds.topY,
      capBot: bounds.topY + capH,
      capHW: Math.min(firstT.hwTop - 8, 138),
      tiers: tierGeo,
      tierByRank,
      ledges,
      groupRects,
      botY: r2(curY),
      leftTangentAt: (y) => r2(cx - envHWAt(y)),
      rightTangentAt: (y) => r2(cx + envHWAt(y)),
    };
  }

  // --- Section Header Helper ---
  function drawSectionHeader(scene, x, y, w, title, subtitle, accent, T) {
    const col = T.stroke(accent || T.trim);
    drawDiamond(scene, x + 5, y + 6.5, 3.8, col, "none", 0, "titles");
    const subStr = subtitle ? String(subtitle) : "";
    const subW = subStr ? S.estWidth(subStr, 8.8, { italic: true }) + 12 : 0;
    const fittedTitle = S.fitText(String(title || "").toUpperCase(), Math.max(80, w - 18 - subW), 10.6, 8.4, { ls: 1.2 });
    scene.text(fittedTitle.text, x + 15, y + 10.2, {
      size: fittedTitle.size,
      ls: 1.15,
      fill: T.pen,
      anchor: "start",
      layer: "titles",
    });
    if (subStr) {
      const fittedSub = S.fitText(subStr, Math.max(60, w * 0.44), 8.8, 7.6, { italic: true });
      scene.text(fittedSub.text, x + w, y + 10, {
        size: fittedSub.size,
        italic: true,
        fill: T.muted,
        anchor: "end",
        layer: "titles",
      });
    }
    scene.line(x, y + 16, x + w, y + 16, {
      stroke: col,
      sw: 1.0,
      opacity: T.ink ? 0.85 : 0.72,
      layer: "ornaments",
    });
  }

  // --- Draw Center-Left Stepped Pyramid / Stratified Realm Tower ---
  function drawPyramid(scene, pGeo, spec, T, dyn) {
    const { cx, tiers, ledges, capTop, capBot, capHW, botY } = pGeo;
    if (!tiers.length) return;
    const isDyn = Boolean(dyn && dyn.isDynamic);

    // Subtle stepped architectural drop shadow
    if (!T.ink) {
      const leftPts = [[cx, capTop]];
      const rightPts = [[cx, capTop]];
      for (const t of tiers) {
        leftPts.push([t.leftAt(t.yTop) - 4, t.yTop]);
        leftPts.push([t.leftAt(t.yBot) - 4, t.yBot]);
        rightPts.push([t.rightAt(t.yTop) + 4, t.yTop]);
        rightPts.push([t.rightAt(t.yBot) + 4, t.yBot]);
      }
      scene.poly([...leftPts, ...rightPts.reverse()], {
        fill: T.dark ? "#04080d" : T.trim,
        opacity: T.dark ? 0.36 : 0.055,
        stroke: "none",
        layer: "grid",
      });
    }

    // Ink hatch pattern for ledges / cornices
    const hatchUrl = T.ink
      ? scene.pattern("hier_ink_hatch", { kind: "hatch", spacing: 6, angle: 45, color: "#1c1c1c", op: 0.14, width: 0.7 })
      : null;

    // Capstone Pediment Triangle
    if (spec.capstone && spec.capstone.label) {
      const capAlpha = isDyn && dyn.railLens === "subversion" ? 0.34 : isDyn && (dyn.focusCellId || dyn.focusGroupId || dyn.focusRank !== null) && !dyn.activeRanks.has(1) ? 0.24 : 1;
      withAlpha(scene, capAlpha, () => {
        const capCol = T.stroke(spec.capstone.accent || T.highlight);
        const capFill = T.ink
          ? T.panelAlt
          : scene.grad("hier_cap_grad", {
              kind: "linear",
              x1: cx,
              y1: capTop,
              x2: cx,
              y2: capBot,
              stops: T.dark
                ? [
                    { off: 0, color: S.colorMix(T.panelAlt, capCol, 0.36), op: 1 },
                    { off: 1, color: T.panel, op: 1 },
                  ]
                : [
                    { off: 0, color: S.colorMix(T.panel, capCol, 0.24), op: 1 },
                    { off: 1, color: T.panel, op: 1 },
                  ],
            });
        scene.poly(
          [
            [cx, capTop],
            [cx + capHW, capBot],
            [cx - capHW, capBot],
          ],
          { fill: capFill, stroke: capCol, sw: 1.15, layer: "ornaments" },
        );
        scene.circle(cx, capTop + 7.5, 2.0, { fill: capCol, stroke: T.panel, sw: 0.6, layer: "ornaments" });
        const fitCap = S.fitText(String(spec.capstone.label).toUpperCase(), capHW * 1.56, 8.6, 7.2, { ls: 1.3 });
        scene.text(fitCap.text, cx, capBot - 3.6, {
          size: fitCap.size,
          ls: 1.2,
          fill: T.pen,
          anchor: "middle",
          layer: "titles",
        });
      });
    }

    // Macro-Stratum Cornice Ledges
    for (const lg of ledges) {
      const g = lg.group;
      const gAlpha = isDyn ? dyn.groupAlpha(g) : 1;
      withAlpha(scene, gAlpha, () => {
        const gCol = T.stroke(g.accent || T.trim);
        const lx = r2(cx - lg.hw);
        const lw = r2(lg.hw * 2);
        scene.rect(lx, lg.y + 1, lw, lg.h - 2, {
          rx: 1.5,
          fill: T.ink ? hatchUrl : T.fill(g.accent || T.trim),
          stroke: gCol,
          sw: 0.85,
          layer: "bands",
        });
        scene.line(lx, lg.y + 1, lx + lw, lg.y + 1, {
          stroke: gCol,
          sw: 1.5,
          layer: "bands",
        });
        const caption = g.sublabel ? `${String(g.label).toUpperCase()}  ·  ${String(g.sublabel).toUpperCase()}` : String(g.label).toUpperCase();
        const fitCap = S.fitText(caption, lw - 16, 8.5, 7.2, { ls: 1.1 });
        scene.text(fitCap.text, cx, lg.y + lg.h - 4.0, {
          size: fitCap.size,
          ls: 1.0,
          fill: T.ink ? T.pen : T.text(g.accent || T.trim),
          anchor: "middle",
          layer: "labels",
        });
      });
    }

    // Left Macro-Group Engraved Architectural Brackets (`x = 32..75`)
    for (const gr of pGeo.groupRects) {
      const gCol = T.stroke(gr.accent || T.trim);
      const bx = 68;
      const gAlpha = isDyn ? dyn.groupAlpha(gr) : 1;
      withAlpha(scene, gAlpha, () => {
        scene.path(
          `M${bx + 7} ${gr.yTop + 2} L${bx} ${gr.yTop + 2} L${bx} ${gr.yBot - 2} L${bx + 7} ${gr.yBot - 2}`,
          { fill: "none", stroke: gCol, sw: 1.25, opacity: 0.88, layer: "bands" },
        );
        scene.line(bx - 4.5, gr.yMid, bx, gr.yMid, { stroke: gCol, sw: 1.1, layer: "bands" });
        drawDiamond(scene, bx, gr.yMid, 2.8, gCol, T.paper, 0.7, "ornaments");

        const spanH = gr.yBot - gr.yTop - 12;
        const fitLbl = S.fitText(String(gr.label || "").toUpperCase(), Math.max(40, spanH), 8.9, 7.3, { ls: 1.3 });
        const hasSub = gr.sublabel && spanH >= 115;
        scene.text(fitLbl.text, hasSub ? 44 : 50, gr.yMid, {
          size: fitLbl.size,
          ls: 1.2,
          fill: T.ink ? T.pen : gCol,
          anchor: "middle",
          baseline: "middle",
          rotate: -90,
          layer: "labels",
        });
        if (hasSub) {
          const fitSub = S.fitText(String(gr.sublabel), Math.max(40, spanH - 10), 7.8, 6.8, { italic: true });
          scene.text(fitSub.text, 56.5, gr.yMid, {
            size: fitSub.size,
            italic: true,
            fill: T.muted,
            anchor: "middle",
            baseline: "middle",
            rotate: -90,
            layer: "labels",
          });
        }
      });
      scene.hit({
        id: `group_${gr.id || gr.fromTier}`,
        shape: "rect",
        x: 32,
        y: gr.yTop,
        w: 44,
        h: Math.max(24, gr.yBot - gr.yTop),
        title: gr.label,
        subtitle: gr.sublabel || `Tiers ${toRoman(gr.fromTier)}–${toRoman(gr.toTier)}`,
        badges: [`Tiers ${toRoman(gr.fromTier)}–${toRoman(gr.toTier)}`],
        note: gr.note || `Macro-stratum spanning Ranks ${toRoman(gr.fromTier)} through ${toRoman(gr.toTier)}.`,
        color: gCol,
        meta: gr.id ? { clickPatch: { lens: gr.id }, priority: gAlpha > 0.5 ? "active" : "dim" } : null,
      });
    }

    // Draw Each Ranked Tier & Its Cells
    for (const tier of tiers) {
      const { yTop, yBot, yMid, h, hwTop, hwBot, cells, layout } = tier;
      const xTL = r2(cx - hwTop);
      const xTR = r2(cx + hwTop);
      const xBL = r2(cx - hwBot);
      const xBR = r2(cx + hwBot);
      const totalW = cells.reduce((a, c) => a + num(c.weight, 1), 0);
      let acc = 0;

      for (let ci = 0; ci < cells.length; ci++) {
        const cell = cells[ci];
        const f0 = acc / totalW;
        acc += num(cell.weight, 1);
        const f1 = acc / totalW;

        const cTL = r2(xTL + (xTR - xTL) * f0);
        const cTR = r2(xTL + (xTR - xTL) * f1);
        const cBL = r2(xBL + (xBR - xBL) * f0);
        const cBR = r2(xBL + (xBR - xBL) * f1);
        const cellLeftAt = (y) => {
          const u = Math.max(0, Math.min(1, (y - yTop) / Math.max(1, h)));
          return cTL + (cBL - cTL) * u;
        };
        const cellRightAt = (y) => {
          const u = Math.max(0, Math.min(1, (y - yTop) / Math.max(1, h)));
          return cTR + (cBR - cTR) * u;
        };
        const cellMidX = r2((cTL + cTR + cBL + cBR) * 0.25);

        const cFill = T.fill(cell.color);
        const cTint = T.tint(cell.color);
        const cStroke = T.stroke(cell.color);
        const cText = T.text(cell.color);
        const cSt = isDyn ? dyn.cellState(tier, cell) : { active: true, focal: false, alpha: 1 };

        withAlpha(scene, cSt.alpha, () => {
          // Cell Trapezoid Background
          scene.poly(
            [
              [cTL, yTop],
              [cTR, yTop],
              [cBR, yBot],
              [cBL, yBot],
            ],
            {
              fill: cFill,
              stroke: T.ink ? "#1c1c1c" : T.dark ? T.border : S.colorMix(T.pen, cStroke, 0.3),
              sw: 0.95,
              layer: "bands",
            },
          );

        // Header Ribbon Strip across top of trapezoid
        const barH = layout === "single" ? Math.min(20.5, h * 0.38) : layout === "apex" ? 25 : 23.5;
        const bL = r2(cellLeftAt(yTop + barH));
        const bR = r2(cellRightAt(yTop + barH));
        const useDarkBar = cell.darkHeader && !T.ink;
        const barBg = T.ink
          ? (cell.darkHeader ? "#1f1f1f" : "#ebebeb")
          : useDarkBar
            ? (T.dark ? S.colorMix("#1b2633", cell.color, 0.5) : "#202730")
            : cTint;
        const barTitleCol = (useDarkBar || (T.ink && cell.darkHeader))
          ? (T.ink ? "#ffffff" : "#f7f2e6")
          : T.ink
            ? "#121212"
            : T.dark
              ? S.colorMix(cText, "#fbf5e6", 0.36)
              : S.colorMix(cText, T.pen, 0.36);
        const barSubCol = (useDarkBar || (T.ink && cell.darkHeader)) ? (T.ink ? "#ebebeb" : "#d5ccb8") : T.muted;

        scene.poly(
          [
            [cTL, yTop],
            [cTR, yTop],
            [bR, r2(yTop + barH)],
            [bL, r2(yTop + barH)],
          ],
          { fill: barBg, stroke: "none", layer: "bands" },
        );
        scene.line(cTL, yTop + 1.1, cTR, yTop + 1.1, {
          stroke: T.ink ? "#141414" : cStroke,
          sw: 2.2,
          layer: "bands",
        });
        scene.line(bL, yTop + barH, bR, yTop + barH, {
          stroke: T.ink ? "#262626" : cStroke,
          sw: 0.75,
          opacity: 0.65,
          layer: "bands",
        });

        // Render cell content by layout mode
        if (layout === "single") {
          // Single-Span Stratified Realm Band (supports 10-stratum towers like Journey to the West cleanly!)
          const compact = h < 54;
          const medR = compact ? 9.5 : 12.2;
          const medX = r2(cellLeftAt(yMid) + medR + 9);
          const medY = r2(yMid);
          const textX = r2(medX + medR + 9);

          // Draw medallion proud over left flank
          drawMedallion(scene, medX, medY, medR, cell.color, cell.sigilKind, T, "nodes");

          // Header row: Rank + Title on left, Domain tag on right
          const hdrRightX = r2(cellRightAt(yTop + barH * 0.6) - 10);
          const domText = cell.domain ? String(cell.domain) : "";
          const domW = domText ? Math.min((hdrRightX - textX) * 0.42, estW(domText, 8.2, { italic: true }) + 8) : 0;
          const titleAvail = Math.max(60, hdrRightX - textX - domW - 6);
          const titleStr = cell.infix ? `${cell.name} · ${cell.infix}` : cell.name;
          const fitT = fitSafe(titleStr, titleAvail, compact ? 10.0 : 10.9, 8.2, { ls: 0.35 });
          scene.text(fitT.text, textX, r2(yTop + barH * 0.71), {
            size: fitT.size,
            ls: 0.35,
            fill: barTitleCol,
            anchor: "start",
            layer: "labels",
          });
          if (domText) {
            const fitDom = fitSafe(domText, Math.max(40, domW + 10), 8.1, 7.0, { italic: true });
            scene.text(fitDom.text, hdrRightX, r2(yTop + barH * 0.70), {
              size: fitDom.size,
              italic: true,
              fill: barSubCol,
              anchor: "end",
              layer: "labels",
            });
          }

          // Body lines: Role + Exemplars strictly within trapezoidal inner width
          const bodyTop = yTop + barH;
          const bodyH = yBot - bodyTop;
          const yRole = r2(bodyTop + bodyH * 0.38);
          const yEx = r2(bodyTop + bodyH * 0.78);
          const roleAvail = r2(cellRightAt(yRole) - textX - 11);
          const exAvail = r2(cellRightAt(yEx) - textX - 11);

          if (cell.role) {
            const fitR = fitSafe(cell.role, Math.max(50, roleAvail), compact ? 8.5 : 9.1, 7.2);
            scene.text(fitR.text, textX, yRole + 2.5, {
              size: fitR.size,
              fill: T.pen,
              anchor: "start",
              layer: "labels",
            });
          }
          if (cell.exemplars) {
            const fitE = fitSafe(cell.exemplars, Math.max(50, exAvail), compact ? 8.3 : 8.8, 7.1, { italic: true });
            scene.text(fitE.text, textX, yEx + 2.0, {
              size: fitE.size,
              italic: true,
              fill: T.muted,
              anchor: "start",
              layer: "labels",
            });
          }
        } else if (layout === "apex") {
          // Apex Tier (e.g. Gold — Tier I)
          const medR = 10.2;
          const medX = r2(cTL + 24);
          const medY = r2(yTop + barH * 0.5);
          drawMedallion(scene, medX, medY, medR, cell.color, cell.sigilKind, T, "nodes");

          const titleStr = cell.infix ? `${cell.name}  ·  ${cell.infix}` : cell.name;
          const fitT = fitSafe(titleStr, (cTR - medX) * 0.56, 12.6, 9.2, { ls: 0.9 });
          scene.text(fitT.text, r2(medX + medR + 7), r2(yTop + barH * 0.68), {
            size: fitT.size,
            ls: 0.9,
            fill: barTitleCol,
            anchor: "start",
            layer: "labels",
          });
          const apexTag = cell.domain || `TIER ${tier.roman} · APEX`;
          const fitTag = fitSafe(apexTag.toUpperCase(), (cTR - cTL) * 0.36, 8.4, 7.0, { ls: 0.9 });
          scene.text(fitTag.text, r2(cTR - 12), r2(yTop + barH * 0.67), {
            size: fitTag.size,
            ls: 0.9,
            fill: T.ink ? T.pen : barTitleCol,
            anchor: "end",
            layer: "labels",
          });

          const bodyTop = yTop + barH;
          const bodyH = yBot - bodyTop;
          const subLine = cell.subcastes.join("   ·   ");
          const w1 = r2(cellRightAt(bodyTop + bodyH * 0.25) - cellLeftAt(bodyTop + bodyH * 0.25) - 24);
          if (subLine) {
            const fSub = fitSafe(subLine, w1, 9.4, 7.6, { ls: 0.35 });
            scene.text(fSub.text, cellMidX, r2(bodyTop + bodyH * 0.24), {
              size: fSub.size,
              ls: 0.35,
              fill: T.ink ? T.pen : barTitleCol,
              anchor: "middle",
              layer: "labels",
            });
          }
          if (cell.role) {
            const fRole = fitSafe(cell.role, w1 + 8, 9.4, 7.6);
            scene.text(fRole.text, cellMidX, r2(bodyTop + bodyH * 0.49), {
              size: fRole.size,
              fill: T.pen,
              anchor: "middle",
              layer: "labels",
            });
          }
          const divY = r2(bodyTop + bodyH * 0.62);
          scene.line(cellMidX - Math.min(104, w1 * 0.34), divY, cellMidX + Math.min(104, w1 * 0.34), divY, {
            stroke: cStroke,
            sw: 0.6,
            opacity: 0.45,
            layer: "ornaments",
          });
          if (cell.exemplars) {
            const fEx = fitSafe(cell.exemplars, w1 + 14, 9.3, 7.4, { italic: true });
            scene.text(fEx.text, cellMidX, r2(bodyTop + bodyH * 0.85), {
              size: fEx.size,
              italic: true,
              fill: T.muted,
              anchor: "middle",
              layer: "labels",
            });
          }
        } else if (layout === "base-split" && cell.subdivisions && cell.subdivisions.length) {
          // Foundation Split Chamber Tier (e.g. Red -> HighReds | LowReds)
          const medR = 9.8;
          const medX = r2(cTL + 22);
          const medY = r2(yTop + barH * 0.5);
          drawMedallion(scene, medX, medY, medR, cell.color, cell.sigilKind, T, "nodes");

          const titleStr = cell.infix ? `${cell.name} · ${cell.infix}` : cell.name;
          scene.text(titleStr, r2(medX + medR + 7), r2(yTop + barH * 0.69), {
            size: 12.2,
            ls: 1.0,
            fill: barTitleCol,
            anchor: "start",
            layer: "labels",
          });
          if (cell.banner) {
            const fitBan = S.fitText(String(cell.banner).toUpperCase(), (cTR - cTL) * 0.62, 8.2, 6.9, { ls: 0.7 });
            scene.text(fitBan.text, r2(cTR - 12), r2(yTop + barH * 0.68), {
              size: fitBan.size,
              ls: 0.65,
              fill: T.ink ? T.pen : cText,
              anchor: "end",
              layer: "labels",
            });
          }

          const subs = cell.subdivisions;
          const subTop = r2(yTop + barH + 5);
          const subH = r2(yBot - subTop - 6);
          const innerL = r2(cellLeftAt(subTop) + 12);
          const innerR = r2(cellRightAt(subTop) - 12);
          const gapMid = 10;
          const subW = r2((innerR - innerL - gapMid * (subs.length - 1)) / subs.length);

          for (let si = 0; si < subs.length; si++) {
            const sub = subs[si];
            const bx = r2(innerL + si * (subW + gapMid));
            const emphasis = si === subs.length - 1;
            scene.rect(bx, subTop, subW, subH, {
              rx: 2,
              fill: T.ink ? (emphasis ? "#f2f2f2" : "#ffffff") : emphasis ? T.panel : S.colorMix(T.panel, T.panelAlt, 0.4),
              stroke: cStroke,
              sw: emphasis ? 0.9 : 0.65,
              strokeOp: emphasis ? 0.78 : 0.45,
              layer: "bands",
            });
            const tagStr = sub.tag || "";
            const tagW = tagStr ? estW(tagStr, 8.2, { italic: true }) + 8 : 0;
            const fitSN = fitSafe(String(sub.name || "").toUpperCase(), Math.max(40, subW - 18 - tagW), 9.5, 7.6, { ls: 0.75 });
            scene.text(fitSN.text, bx + 9, subTop + 14.5, {
              size: fitSN.size,
              ls: 0.75,
              fill: T.ink ? T.pen : barTitleCol,
              anchor: "start",
              layer: "labels",
            });
            if (tagStr) {
              const fitST = fitSafe(tagStr, Math.max(40, subW * 0.56), 8.2, 7.0, { italic: true });
              scene.text(fitST.text, bx + subW - 9, subTop + 14.2, {
                size: fitST.size,
                italic: true,
                fill: T.muted,
                anchor: "end",
                layer: "labels",
              });
            }
            scene.line(bx + 9, subTop + 20, bx + subW - 9, subTop + 20, {
              stroke: cStroke,
              sw: 0.5,
              opacity: 0.35,
              layer: "ornaments",
            });
            const bodyLines = Array.isArray(sub.lines)
              ? sub.lines
              : wrapSafe(sub.text || "", subW - 18, 8.7, { maxLines: 2 });
            for (let li = 0; li < Math.min(2, bodyLines.length); li++) {
              const isEx = sub.exemplarLineIndex === li;
              const fitL = fitSafe(bodyLines[li], subW - 18, 8.7, 7.2, { italic: isEx });
              scene.text(fitL.text, bx + 9, r2(subTop + 34 + li * 13.5), {
                size: fitL.size,
                italic: isEx,
                fill: isEx ? (T.ink ? T.pen : barTitleCol) : T.pen,
                anchor: "start",
                layer: "labels",
              });
            }
          }
        } else {
          // Multi-Column Caste Cell (2, 3, or 4 cells per tier)
          const topW = cTR - cTL;
          const narrow = topW < 138;
          const medR = narrow ? 7.6 : 8.8;
          const hdrMidX = r2((cTL + cTR + bL + bR) * 0.25);
          const titleRaw = cell.infix ? `${cell.name} · ${cell.infix}` : cell.name;
          const maxHdrTextW = Math.max(36, topW - medR * 2 - 16);
          const fitH = fitSafe(titleRaw, maxHdrTextW, narrow ? 9.9 : 11.2, 7.5, { ls: narrow ? 0.3 : 0.6 });
          const textW = estW(fitH.text, fitH.size, { ls: narrow ? 0.3 : 0.6 });
          const grpW = medR * 2 + 5 + textW;
          const medX = r2(hdrMidX - grpW * 0.5 + medR);
          const medY = r2(yTop + barH * 0.5);

          drawMedallion(scene, medX, medY, medR, cell.color, cell.sigilKind, T, "nodes");
          scene.text(fitH.text, r2(medX + medR + 5), r2(yTop + barH * 0.68), {
            size: fitH.size,
            ls: narrow ? 0.3 : 0.6,
            fill: barTitleCol,
            anchor: "start",
            layer: "labels",
          });

          const bodyTop = yTop + barH;
          const bodyH = yBot - bodyTop;
          const roleY = r2(bodyTop + bodyH * 0.24);
          const roleW = r2(cellRightAt(roleY) - cellLeftAt(roleY) - 14);
          const roleLines = wrapSafe(cell.role, Math.max(46, roleW), narrow ? 8.5 : 9.1, { maxLines: 2 });
          const roleStart = roleLines.length === 1 ? bodyTop + bodyH * 0.31 : bodyTop + bodyH * 0.20;
          for (let li = 0; li < roleLines.length; li++) {
            scene.text(roleLines[li], cellMidX, r2(roleStart + li * 11.4), {
              size: narrow ? 8.5 : 9.1,
              fill: T.pen,
              anchor: "middle",
              layer: "labels",
            });
          }

          const divY = r2(bodyTop + bodyH * 0.52);
          const divHalf = Math.min(54, Math.max(22, (cellRightAt(divY) - cellLeftAt(divY)) * 0.3));
          scene.line(cellMidX - divHalf, divY, cellMidX + divHalf, divY, {
            stroke: cStroke,
            sw: 0.55,
            opacity: 0.45,
            layer: "ornaments",
          });

          const exY = r2(bodyTop + bodyH * 0.72);
          const exW = r2(cellRightAt(exY) - cellLeftAt(exY) - 14);
          const exLines = wrapSafe(cell.exemplars, Math.max(46, exW), narrow ? 8.1 : 8.8, { italic: true, maxLines: 2 });
          const exStart = exLines.length === 1 ? bodyTop + bodyH * 0.79 : bodyTop + bodyH * 0.70;
          for (let li = 0; li < exLines.length; li++) {
            scene.text(exLines[li], cellMidX, r2(exStart + li * 11.2), {
              size: narrow ? 8.1 : 8.8,
              italic: true,
              fill: T.muted,
              anchor: "middle",
              layer: "labels",
            });
          }
        }
        });

        if (cSt.focal) {
          const hlCol = T.ink ? T.pen : T.highlight;
          scene.poly(
            [
              [cTL, yTop],
              [cTR, yTop],
              [cBR, yBot],
              [cBL, yBot],
            ],
            { fill: "none", stroke: hlCol, sw: 2.35, layer: "hud" },
          );
        }

        // Interactive hit region for this caste/stratum cell
        const hitX = r2(Math.min(cTL, cBL));
        const hitW = r2(Math.max(cTR, cBR) - hitX);
        const badges = [`Rank ${tier.roman}`];
        if (cell.infix) badges.push(`Infix: ${cell.infix}`);
        if (cell.domain) badges.push(cell.domain);
        for (const b of cell.badges || []) badges.push(b);
        scene.hit({
          id: cell.id,
          shape: "rect",
          x: hitX,
          y: yTop,
          w: hitW,
          h,
          title: cell.name,
          subtitle: cell.role || cell.domain || `Tier ${tier.roman}`,
          badges,
          note: cell.note || (cell.exemplars ? `Canon exemplars: ${cell.exemplars}` : cell.role),
          color: cStroke,
          meta: { clickPatch: { focusId: cell.id }, priority: cSt.active ? "active" : "dim" },
        });
      }

      // Engraved Roman numeral tier index cleanly tucked 10px off the right slope
      const tierNumAlpha = isDyn ? Math.max(...tier.cells.map((cl) => dyn.cellState(tier, cl).alpha)) : 1;
      withAlpha(scene, tierNumAlpha, () => {
        const numX = r2(tier.rightAt(yMid) + 10.5);
        scene.text(tier.roman, numX, r2(yMid + 3.4), {
          size: tiers.length > 7 ? 8.6 : 9.4,
          ls: 0.4,
          fill: T.muted,
          anchor: "middle",
          layer: "labels",
        });
      });
    }

    // Architectural Plinth Base Rule
    const lastT = tiers[tiers.length - 1];
    scene.rect(r2(cx - lastT.hwBot - 4), botY, r2((lastT.hwBot + 4) * 2), 3.6, {
      fill: T.pen,
      opacity: T.dark ? 0.72 : 0.85,
      stroke: "none",
      layer: "ornaments",
    });
    scene.line(r2(cx - lastT.hwBot - 10), botY + 5.2, r2(cx + lastT.hwBot + 10), botY + 5.2, {
      stroke: T.trim,
      sw: 0.85,
      opacity: 0.75,
      layer: "ornaments",
    });
  }

  // --- Draw Smooth-Tangent Left Mobility / Rebellion / Fall-Rise Vectors ---
  function drawVectors(scene, pGeo, vectors, T, dyn) {
    if (!Array.isArray(vectors) || !vectors.length) return;
    const isDyn = Boolean(dyn && dyn.isDynamic);
    const laneStep = vectors.length > 4 ? 16 : 19;
    const baseOffset = 15;
    const maxLaneOffset = baseOffset + Math.max(0, ...vectors.map((v, i) => num(v.lane, i))) * laneStep;
    const usedBadgeYs = [];

    const claimBadgeY = (prefY, minY, maxY) => {
      let y = Math.max(minY, Math.min(maxY, prefY));
      for (let attempt = 0; attempt < 18; attempt++) {
        const clash = usedBadgeYs.some((uy) => Math.abs(uy - y) < 22);
        if (!clash) break;
        const delta = (attempt % 2 === 0 ? 1 : -1) * Math.ceil((attempt + 1) / 2) * 14;
        y = Math.max(minY, Math.min(maxY, prefY + delta));
      }
      usedBadgeYs.push(y);
      return r2(y);
    };

    const ptOnTier = (rank, yFrac, offset) => {
      const t = pGeo.tierByRank.get(rank);
      if (!t) return null;
      const y = r2(t.yTop + t.h * num(yFrac, 0.5));
      const xEdge = t.leftAt(y);
      const xLane = r2(pGeo.leftTangentAt(y) - offset);
      return { xEdge, xLane, y, tier: t };
    };

    const drawRailWithHalo = (d, col, sw, dash) => {
      scene.path(d, { fill: "none", stroke: T.paper, sw: sw + 2.8, cap: "round", join: "round", layer: "links" });
      scene.path(d, { fill: "none", stroke: col, sw, dash: dash || undefined, cap: "round", join: "round", layer: "links" });
    };

    const drawLineWithHalo = (x1, y1, x2, y2, col, sw, dash) => {
      scene.line(x1, y1, x2, y2, { stroke: T.paper, sw: sw + 2.8, cap: "round", layer: "links" });
      scene.line(x1, y1, x2, y2, { stroke: col, sw, dash: dash || undefined, cap: "round", layer: "links" });
    };

    const buildTangentSegment = (pA, pB, offset) => {
      const dir = pB.y < pA.y ? -1 : 1;
      const dy = Math.abs(pB.y - pA.y);
      const rA = Math.min(7, dy * 0.28);
      const rB = Math.min(11, dy * 0.32);
      const slope = (pB.xLane - pA.xLane) / Math.max(1, dy);
      const y1 = r2(pA.y + dir * rA);
      const x1 = r2(pA.xLane + slope * rA);
      const y2 = r2(pB.y - dir * rB);
      const x2 = r2(pB.xLane - slope * rB);
      return (
        `M${pA.xEdge} ${pA.y} L${r2(pA.xLane + rA)} ${pA.y} ` +
        `Q${pA.xLane} ${pA.y} ${x1} ${y1} ` +
        `L${x2} ${y2} ` +
        `Q${pB.xLane} ${pB.y} ${r2(pB.xLane + rB)} ${pB.y} ` +
        `L${r2(pB.xEdge - 4)} ${pB.y}`
      );
    };

    vectors.forEach((vec, idx) => {
      const vSt = isDyn ? dyn.vectorState(vec, idx) : { active: true, focal: false, alpha: 1, swBoost: 0 };
      const swB = vSt.swBoost || 0;
      const lane = num(vec.lane, idx);
      const offset = baseOffset + lane * laneStep;
      const col = T.stroke(vec.color || T.accent);
      const acc = T.stroke(vec.accent || vec.color || T.accent2);
      const dash = Array.isArray(vec.dash) ? vec.dash : (T.ink ? LANE_DASHES[idx % LANE_DASHES.length] : vec.style === "manifold" ? [6, 2.5, 1.8, 2.5] : vec.style === "union" ? [5, 2.5] : null);
      const style = vec.style || "ascent";
      const badgeLabel = vec.index || toRoman(idx + 1);

      let badgePrefY = 440;
      let hitMinY = 200;
      let hitMaxY = 500;

      let customBadgePos = null;
      let skipped = false;
      withAlpha(scene, vSt.alpha, () => {
        if (style === "breakout") {
          const pFrom = ptOnTier(vec.fromTier, vec.fromYFrac ?? 0.48, offset);
          if (!pFrom) { skipped = true; return; }
          const endY = r2(pFrom.y - 16);
          const endX = Math.max(102, r2(pGeo.leftTangentAt(endY) - maxLaneOffset - 18));
          const midX = r2((pFrom.xEdge + endX) * 0.5);
          const d = `M${pFrom.xEdge} ${pFrom.y} C${midX} ${pFrom.y} ${midX} ${endY} ${endX + 6} ${endY}`;
          drawRailWithHalo(d, col, 2.2 + swB, dash);
          scene.circle(pFrom.xEdge, pFrom.y, 3.8, { fill: col, stroke: T.paper, sw: 1.1, layer: "nodes" });
          scene.arrow(endX, endY, Math.PI, { len: 7.5, halfW: 3.6, fill: col, layer: "links" });
          badgePrefY = endY;
          customBadgePos = { x: Math.max(88, r2(endX - 11)), y: endY };
          hitMinY = endY - 12;
          hitMaxY = pFrom.y + 12;
        } else if (style === "manifold" && Array.isArray(vec.taps) && vec.taps.length >= 2) {
          const pts = vec.taps
            .map((tp) => {
              const p = ptOnTier(tp.tier, tp.yFrac ?? 0.5, offset);
              return p ? { ...p, color: T.stroke(tp.color || col) } : null;
            })
            .filter(Boolean)
            .sort((a, b) => a.y - b.y);
          if (pts.length < 2) { skipped = true; return; }
          const pTop = pts[0];
          const pBot = pts[pts.length - 1];
          drawLineWithHalo(pTop.xLane, pTop.y, pBot.xLane, pBot.y, col, 1.9 + swB, dash || [6, 2.5, 1.8, 2.5]);
          for (const tp of pts) {
            drawLineWithHalo(tp.xLane, tp.y, tp.xEdge, tp.y, col, 1.4 + swB * 0.5, null);
            scene.circle(tp.xEdge, tp.y, 3.4, { fill: tp.color, stroke: T.paper, sw: 1.0, layer: "nodes" });
            scene.circle(tp.xLane, tp.y, 2.2, { fill: col, stroke: "none", layer: "nodes" });
          }
          badgePrefY = (pTop.y + pBot.y) * 0.5;
          hitMinY = pTop.y;
          hitMaxY = pBot.y;
        } else if (style === "union") {
          const pUp = ptOnTier(vec.fromTier, vec.fromYFrac ?? 0.65, offset);
          const pLo = ptOnTier(vec.toTier, vec.toYFrac ?? 0.35, offset);
          if (!pUp || !pLo) { skipped = true; return; }
          const meetY = r2(vec.meetYFrac !== undefined ? pUp.y + (pLo.y - pUp.y) * vec.meetYFrac : (pUp.y + pLo.y) * 0.48);
          const meetX = r2(pGeo.leftTangentAt(meetY) - offset);
          const dUp = `M${pUp.xEdge} ${pUp.y} L${pUp.xLane + 8} ${pUp.y} Q${pUp.xLane} ${pUp.y} ${r2(pUp.xLane + ((meetX - pUp.xLane) / Math.max(1, meetY - pUp.y)) * 8)} ${r2(pUp.y + 8)} L${meetX} ${meetY}`;
          const dLo = `M${pLo.xEdge} ${pLo.y} L${pLo.xLane + 6} ${pLo.y} Q${pLo.xLane} ${pLo.y} ${r2(pLo.xLane + ((meetX - pLo.xLane) / Math.max(1, pLo.y - meetY)) * 6)} ${r2(pLo.y - 6)} L${meetX} ${meetY}`;
          drawRailWithHalo(dUp, col, 2.0 + swB, dash || [5, 2.5]);
          drawRailWithHalo(dLo, acc, 2.0 + swB, dash || [5, 2.5]);
          scene.circle(pUp.xEdge, pUp.y, 3.6, { fill: col, stroke: T.paper, sw: 1.1, layer: "nodes" });
          scene.circle(pLo.xEdge, pLo.y, 3.6, { fill: acc, stroke: T.paper, sw: 1.1, layer: "nodes" });
          drawDiamond(scene, meetX, meetY, 6.2, T.panel, col, 1.5, "nodes");
          scene.circle(meetX, meetY, 2.2, { fill: acc, stroke: "none", layer: "nodes" });
          badgePrefY = meetY;
          hitMinY = Math.min(pUp.y, pLo.y);
          hitMaxY = Math.max(pUp.y, pLo.y);
        } else if (style === "journey" && Array.isArray(vec.stops) && vec.stops.length >= 2) {
          // Multi-stage vertical trajectory along dedicated tangent rail (e.g. Sun Wukong)
          const pts = vec.stops
            .map((st, si) => {
              const rank = typeof st === "number" ? st : st.tier;
              const yf = typeof st === "object" && st.yFrac !== undefined ? st.yFrac : 0.35 + (si % 3) * 0.16;
              const p = ptOnTier(rank, yf, offset);
              return p ? { ...p, label: typeof st === "object" ? st.label : null, isLast: si === vec.stops.length - 1, isFirst: si === 0 } : null;
            })
            .filter(Boolean);
          if (pts.length < 2) { skipped = true; return; }
          const yMin = Math.min(...pts.map((p) => p.y));
          const yMax = Math.max(...pts.map((p) => p.y));
          const xTop = r2(pGeo.leftTangentAt(yMin) - offset);
          const xBot = r2(pGeo.leftTangentAt(yMax) - offset);
          drawLineWithHalo(xTop, yMin, xBot, yMax, col, 2.25 + swB, dash);
          for (const p of pts) {
            if (p.isLast) {
              drawLineWithHalo(p.xLane, p.y, p.xEdge - 5, p.y, col, 2.1 + swB * 0.5, null);
              scene.arrow(p.xEdge, p.y, 0, { len: 7.5, halfW: 3.5, fill: col, layer: "links" });
            } else if (p.isFirst) {
              drawLineWithHalo(p.xLane, p.y, p.xEdge, p.y, col, 1.8 + swB * 0.5, null);
              scene.circle(p.xEdge, p.y, 4.0, { fill: T.panel, stroke: col, sw: 1.6, layer: "nodes" });
              scene.circle(p.xLane, p.y, 2.5, { fill: col, stroke: T.paper, sw: 0.7, layer: "nodes" });
            } else {
              drawLineWithHalo(p.xLane, p.y, p.xEdge, p.y, col, 1.35 + swB * 0.4, [2.6, 2.0]);
              scene.circle(p.xEdge, p.y, 3.0, { fill: acc, stroke: T.paper, sw: 0.9, layer: "nodes" });
              drawDiamond(scene, p.xLane, p.y, 4.6, acc, T.paper, 1.0, "nodes");
            }
          }
          badgePrefY = vec.badgeYFrac !== undefined ? yMin + (yMax - yMin) * vec.badgeYFrac : yMin + (yMax - yMin) * 0.25;
          hitMinY = yMin;
          hitMaxY = yMax;
        } else if (style === "fall-rise" && vec.viaTier) {
          // Exile & Redemption trajectory (Origin -> Fall to viaTier -> Rise to toTier)
          // Twin-track offset separates dashed descent from solid ascent cleanly!
          const pStart = ptOnTier(vec.fromTier, vec.fromYFrac ?? 0.42, offset);
          const pVia = ptOnTier(vec.viaTier, vec.viaYFrac ?? 0.56, offset);
          const pEnd = ptOnTier(vec.toTier, vec.toYFrac ?? 0.55, offset);
          if (!pStart || !pVia || !pEnd) { skipped = true; return; }
          const yMin = Math.min(pStart.y, pVia.y, pEnd.y);
          const yMax = Math.max(pStart.y, pVia.y, pEnd.y);
          const fallShift = -2.4;
          const riseShift = 1.6;
          // Dashed fall spine from start to nadir, solid ascent spine from nadir to apotheosis
          drawLineWithHalo(pStart.xLane + fallShift, pStart.y, pVia.xLane + fallShift, pVia.y, col, 1.65 + swB * 0.6, [4.2, 2.5]);
          drawLineWithHalo(pVia.xLane + riseShift, pVia.y, pEnd.xLane + riseShift, pEnd.y, col, 2.1 + swB, dash);
          // Taps
          drawLineWithHalo(pStart.xLane + fallShift, pStart.y, pStart.xEdge, pStart.y, col, 1.45 + swB * 0.4, [3.2, 2.0]);
          scene.circle(pStart.xEdge, pStart.y, 3.6, { fill: T.panel, stroke: col, sw: 1.5, layer: "nodes" });
          drawLineWithHalo(pVia.xLane + fallShift, pVia.y, pVia.xEdge, pVia.y, acc, 1.4 + swB * 0.4, [2.5, 2.0]);
          scene.circle(pVia.xEdge, pVia.y, 3.2, { fill: acc, stroke: T.paper, sw: 0.9, layer: "nodes" });
          drawDiamond(scene, pVia.xLane, pVia.y, 4.8, acc, T.paper, 1.1, "nodes");
          drawLineWithHalo(pEnd.xLane + riseShift, pEnd.y, pEnd.xEdge - 5, pEnd.y, col, 2.0 + swB * 0.5, null);
          scene.arrow(pEnd.xEdge, pEnd.y, 0, { len: 7.4, halfW: 3.4, fill: col, layer: "links" });
          badgePrefY = vec.badgeYFrac !== undefined ? yMin + (yMax - yMin) * vec.badgeYFrac : (pStart.y + pVia.y) * 0.5;
          hitMinY = yMin;
          hitMaxY = yMax;
        } else {
          // Standard Carving / Ascent / Descent Leap (fromTier -> optional viaTier -> toTier)
          const pFrom = ptOnTier(vec.fromTier, vec.fromYFrac ?? 0.62, offset);
          const pTo = ptOnTier(vec.toTier, vec.toYFrac ?? 0.38, offset);
          if (!pFrom || !pTo) { skipped = true; return; }
          const d = buildTangentSegment(pFrom, pTo, offset);
          drawRailWithHalo(d, col, 2.3 + swB, dash);
          scene.circle(pFrom.xEdge, pFrom.y, 4.0, { fill: col, stroke: T.paper, sw: 1.2, layer: "nodes" });
          scene.arrow(pTo.xEdge, pTo.y, 0, { len: 7.8, halfW: 3.7, fill: col, layer: "links" });

          if (vec.viaTier) {
            const pVia = ptOnTier(vec.viaTier, vec.viaYFrac ?? 0.5, offset);
            if (pVia) {
              scene.line(pVia.xLane + 5, pVia.y, pVia.xEdge, pVia.y, {
                stroke: acc,
                sw: 1.2 + swB * 0.4,
                dash: [2.6, 2.0],
                layer: "links",
              });
              scene.circle(pVia.xEdge, pVia.y, 3.2, { fill: acc, stroke: T.paper, sw: 0.9, layer: "nodes" });
              drawDiamond(scene, pVia.xLane, pVia.y, 5.8, acc, T.paper, 1.2, "nodes");
              scene.circle(pVia.xLane, pVia.y, 1.8, { fill: T.panel, stroke: "none", layer: "nodes" });
              if (vec.viaLabel) {
                const pillW = Math.min(92, estW(vec.viaLabel, 8.1) + 14);
                const pillX = r2(pVia.xLane - pillW - 9);
                if (pillX >= 80) {
                  scene.rect(pillX, r2(pVia.y - 9), pillW, 18, {
                    rx: 2.5,
                    fill: T.fill(vec.accent || vec.color),
                    stroke: acc,
                    sw: 0.85,
                    layer: "annotations",
                  });
                  const fitV = fitSafe(vec.viaLabel, pillW - 10, 8.1, 6.9);
                  scene.text(fitV.text, r2(pillX + pillW * 0.5), r2(pVia.y + 2.8), {
                    size: fitV.size,
                    fill: T.ink ? T.pen : acc,
                    anchor: "middle",
                    layer: "annotations",
                  });
                  usedBadgeYs.push(pVia.y);
                }
              }
            }
          }
          badgePrefY = vec.badgeYFrac !== undefined
            ? Math.min(pFrom.y, pTo.y) + Math.abs(pFrom.y - pTo.y) * vec.badgeYFrac
            : pTo.y + (pFrom.y - pTo.y) * 0.24;
          hitMinY = Math.min(pFrom.y, pTo.y);
          hitMaxY = Math.max(pFrom.y, pTo.y);
        }

        if (skipped) return;

        // Numbered Vector Index Medallion along the rail
        const by = customBadgePos
          ? customBadgePos.y
          : claimBadgeY(badgePrefY, Math.max(pGeo.tiers[0].yTop + 14, hitMinY + 8), Math.min(pGeo.botY - 14, hitMaxY - 8));
        const bx = customBadgePos
          ? customBadgePos.x
          : r2(pGeo.leftTangentAt(by) - offset);
        const discFill = T.ink ? "#181818" : col;
        const discText = T.ink ? "#ffffff" : S.luminance(discFill) > 0.56 ? "#1f1810" : "#fcf8ef";
        scene.circle(bx, by, 8.6, { fill: T.paper, stroke: "none", layer: "nodes" });
        scene.circle(bx, by, 7.2, { fill: discFill, stroke: T.paper, sw: 0.9, layer: "nodes" });
        scene.text(badgeLabel, bx, r2(by + 2.9), {
          size: 8.1,
          fill: discText,
          anchor: "middle",
          layer: "labels",
        });

        // Optional concise rail callout tag in the airy upper-left wedge (only when ample space exists)
        if (vec.railCallout) {
          const cw = Math.min(104, S.estWidth(vec.railCallout, 8.1) + 12);
          const cxPill = r2(bx - cw - 11);
          if (cxPill >= 80) {
            scene.line(cxPill + cw, by, bx - 8.5, by, { stroke: col, sw: 0.85, dash: [2.2, 1.8], layer: "links" });
            scene.rect(cxPill, r2(by - 8.5), cw, 17, {
              rx: 2.5,
              fill: T.panel,
              stroke: col,
              sw: 0.8,
              layer: "annotations",
            });
            const fitC = S.fitText(vec.railCallout, cw - 8, 8.0, 6.9);
            scene.text(fitC.text, r2(cxPill + cw * 0.5), r2(by + 2.7), {
              size: fitC.size,
              fill: T.ink ? T.pen : col,
              anchor: "middle",
              layer: "annotations",
            });
          }
        }

        if (vSt.focal) {
          scene.circle(bx, by, 10.6, {
            fill: "none",
            stroke: T.ink ? T.pen : T.highlight,
            sw: 1.5,
            layer: "hud",
          });
        }

        scene.hit({
          id: `vec_rail_${vec.id || idx}`,
          shape: "circle",
          cx: bx,
          cy: by,
          r: 11,
          title: `${badgeLabel} · ${vec.title}`,
          subtitle: vec.tag || "Relationship",
          badges: (vec.route || []).map((r) => r.label),
          note: vec.note || vec.summary || "",
          color: col,
          meta: vec.id ? { clickPatch: { focusId: vec.id }, priority: vSt.active ? "active" : "dim" } : null,
        });
      });
    });
  }

  // --- Bilateral Right-Flank Systemic Threat / Patronage Rail ---
  function drawThreatRail(scene, pGeo, rail, sidebarX, T, dyn) {
    if (!rail) return;
    const isDyn = Boolean(dyn && dyn.isDynamic);
    const col = T.stroke(rail.color || T.accent);
    const offset = 22;
    const targetRanks = Array.isArray(rail.targetTiers) ? rail.targetTiers : [];
    const sourceRanks = Array.isArray(rail.sourceTiers) ? rail.sourceTiers : [];
    const allRanks = [...new Set([...sourceRanks, ...targetRanks])].sort((a, b) => a - b);
    if (!allRanks.length) return;

    const trSt = isDyn ? dyn.threatRailState(allRanks) : { active: true, focal: false, alpha: 1, swBoost: 0, tapAlpha: () => 1 };
    const swB = trSt.swBoost || 0;

    const yForRank = (rk) => {
      const t = pGeo.tierByRank.get(rk);
      if (!t) return null;
      const lastRank = pGeo.tiers[pGeo.tiers.length - 1].rank;
      // Keep well clear of Roman numeral at yMid!
      return rk === lastRank ? r2(t.yTop + Math.min(18, t.h * 0.28)) : r2(t.yTop + Math.min(18, t.h * 0.30));
    };

    const pts = allRanks
      .map((rk) => {
        const t = pGeo.tierByRank.get(rk);
        const y = yForRank(rk);
        if (!t || y === null) return null;
        return {
          rank: rk,
          y,
          xEdge: r2(t.rightAt(y) + 2),
          xRail: r2(Math.min(sidebarX - 18, pGeo.rightTangentAt(y) + offset)),
          isTarget: targetRanks.includes(rk),
          isSource: sourceRanks.includes(rk),
        };
      })
      .filter(Boolean);
    if (!pts.length) return;

    const pTop = pts[0];
    const pBot = pts[pts.length - 1];

    // Main bilateral spine + optional sidebar link
    withAlpha(scene, trSt.alpha, () => {
      scene.line(pTop.xRail, pTop.y, pBot.xRail, pBot.y, {
        stroke: col,
        sw: 1.5 + swB,
        dash: [4, 2.5],
        layer: "links",
      });

      // Optional horizontal link into the right sidebar
      if (rail.connectSidebarY !== false) {
        const connPt = rail.connectAt === "top" ? pTop : pBot;
        scene.line(connPt.xRail, connPt.y, sidebarX, connPt.y, {
          stroke: col,
          sw: 1.5 + swB,
          dash: [3.5, 2],
          layer: "links",
        });
        scene.circle(sidebarX, connPt.y, 3.2, { fill: col, stroke: T.paper, sw: 0.9, layer: "nodes" });
      }
    });

    for (const p of pts) {
      const tA = trSt.tapAlpha ? trSt.tapAlpha(p.rank) : trSt.alpha;
      withAlpha(scene, tA, () => {
        if (p.isTarget) {
          scene.line(p.xRail, p.y, p.xEdge + 5, p.y, {
            stroke: col,
            sw: 1.15 + swB * 0.65,
            dash: [2.5, 2],
            layer: "links",
          });
          scene.arrow(p.xEdge, p.y, Math.PI, { len: 6.4, halfW: 3.0, fill: col, layer: "links" });
          scene.circle(p.xRail, p.y, 2.1, { fill: col, stroke: "none", layer: "nodes" });
        } else if (p.isSource) {
          scene.line(p.xEdge, p.y, p.xRail, p.y, {
            stroke: col,
            sw: 1.15 + swB * 0.65,
            dash: [2.5, 2],
            layer: "links",
          });
          scene.circle(p.xEdge, p.y, 2.8, { fill: T.panel, stroke: col, sw: 1.3, layer: "nodes" });
          scene.circle(p.xRail, p.y, 2.1, { fill: col, stroke: "none", layer: "nodes" });
        }
      });
    }

    // Crisp callout pill tucked into the open upper-right wedge strictly left of the vertical divider
    if (rail.label) {
      const t1 = pGeo.tiers[0];
      const lblY = r2(t1.yMid + 14);
      const tFrac = (lblY - pTop.y) / Math.max(1, pBot.y - pTop.y);
      const lblRailX = r2(pTop.xRail + (pBot.xRail - pTop.xRail) * Math.max(0, Math.min(1, tFrac)));
      const pillX = r2(lblRailX + 9);
      const pillRightLimit = sidebarX - 15; // strictly left of x = 845 divider!
      const pillMaxW = r2(pillRightLimit - pillX);
      if (pillMaxW >= 58) {
        const upLabel = String(rail.label).toUpperCase();
        const oneLineW = estW(upLabel, 7.9, { ls: 0.45 }) + 12;
        const parts = upLabel.includes(" · ") ? upLabel.split(" · ") : [upLabel];
        const useTwoLines = oneLineW > pillMaxW && parts.length === 2;
        const pillW = useTwoLines
          ? Math.min(pillMaxW, Math.max(66, Math.max(estW(parts[0], 7.6, { ls: 0.4 }), estW(parts[1], 7.4, { ls: 0.4 })) + 12))
          : Math.min(pillMaxW, Math.max(76, oneLineW));
        const pillH = useTwoLines ? 27 : 20;
        const py0 = r2(lblY - pillH * 0.5);

        withAlpha(scene, trSt.alpha, () => {
          scene.line(lblRailX, lblY, pillX, lblY, { stroke: col, sw: 1.0 + swB * 0.4, dash: [2.2, 1.8], layer: "links" });
          scene.circle(lblRailX, lblY, 2.2, { fill: col, stroke: "none", layer: "nodes" });
          scene.rect(pillX, py0, pillW, pillH, {
            rx: 2.5,
            fill: T.fill(rail.color || T.accent),
            stroke: trSt.focal ? (T.ink ? T.pen : T.highlight) : col,
            sw: trSt.focal ? 1.55 : 0.85,
            dash: trSt.focal ? undefined : [2.6, 1.8],
            layer: "annotations",
          });
          if (useTwoLines) {
            const f1 = fitSafe(parts[0], pillW - 8, 7.6, 6.4, { ls: 0.4 });
            const f2 = fitSafe(parts[1], pillW - 8, 7.4, 6.4, { ls: 0.4 });
            scene.text(f1.text, r2(pillX + pillW * 0.5), r2(py0 + 11.2), {
              size: f1.size,
              ls: 0.4,
              fill: T.ink ? T.pen : col,
              anchor: "middle",
              layer: "annotations",
            });
            scene.text(f2.text, r2(pillX + pillW * 0.5), r2(py0 + 21.8), {
              size: f2.size,
              ls: 0.4,
              fill: T.ink ? T.muted : col,
              anchor: "middle",
              layer: "annotations",
            });
          } else {
            const fitL = fitSafe(upLabel, pillW - 8, 7.9, 6.5, { ls: 0.45 });
            scene.text(fitL.text, r2(pillX + pillW * 0.5), r2(lblY + 2.8), {
              size: fitL.size,
              ls: 0.45,
              fill: T.ink ? T.pen : col,
              anchor: "middle",
              layer: "annotations",
            });
          }
        });
        scene.hit({
          id: "threat_rail_callout",
          shape: "rect",
          x: pillX,
          y: py0,
          w: pillW,
          h: pillH,
          title: rail.title || rail.label,
          subtitle: rail.subtitle || "Systemic Mandate Across Tiers",
          badges: allRanks.map((rk) => `Tier ${toRoman(rk)}`),
          note: rail.note || "",
          color: col,
          meta: { clickPatch: { mode: "patronage" }, priority: trSt.active ? "active" : "dim" },
        });
      }
    }
  }

  // --- Bottom-Left Vector Dossier Strip + Scale Honesty Note ---
  function drawVectorDossiers(scene, x, y, w, h, vectors, scaleNote, T, dyn) {
    const isDyn = Boolean(dyn && dyn.isDynamic);
    const noteH = scaleNote ? 21 : 0;
    const cardsH = h - (noteH ? noteH + 6 : 0);
    const arr = Array.isArray(vectors) ? vectors : [];
    const n = arr.length;

    if (n > 0) {
      const gap = 7;
      const cardW = r2((w - gap * (n - 1)) / n);
      for (let i = 0; i < n; i++) {
        const vec = arr[i];
        const vSt = isDyn ? dyn.vectorState(vec, i) : { active: true, focal: false, alpha: 1, swBoost: 0 };
        const cx = r2(x + i * (cardW + gap));
        const col = T.stroke(vec.color || T.accent);
        const badgeLabel = vec.index || toRoman(i + 1);
        const route = Array.isArray(vec.route) ? vec.route : [];

        withAlpha(scene, vSt.alpha, () => {
          scene.rect(cx, y, cardW, cardsH, {
            rx: 2.5,
            fill: T.panel,
            stroke: T.border,
            sw: 0.85,
            layer: "bands",
          });
          scene.rect(cx, y, 3.6, cardsH, {
            rx: 1.5,
            fill: col,
            stroke: "none",
            layer: "bands",
          });

          // Header: Index medallion + Title
          const discFill = T.ink ? "#181818" : col;
          const discText = T.ink ? "#ffffff" : S.luminance(discFill) > 0.56 ? "#1f1810" : "#fcf8ef";
          scene.circle(cx + 14.5, y + 13.5, 6.6, { fill: discFill, stroke: "none", layer: "nodes" });
          scene.text(badgeLabel, cx + 14.5, y + 16.2, {
            size: 7.6,
            fill: discText,
            anchor: "middle",
            layer: "labels",
          });
          const fitTitle = fitSafe(vec.title || `Vector ${badgeLabel}`, cardW - 30, 9.5, 7.5);
          scene.text(fitTitle.text, cx + 24.5, y + 16.5, {
            size: fitTitle.size,
            fill: T.pen,
            anchor: "start",
            layer: "labels",
          });

          // Route Strip with pure inline vector arrows / pluses — auto-scaled so ALL stops fit with zero dangling arrows!
          const ry = y + 30.5;
          const routeAvailW = cardW - 17;
          let stepSz = n >= 5 ? 7.3 : 7.8;
          let arrowStep = 10.5;
          let plusStep = 8.0;
          let dotStep = 6.2;
          let itemGap = 3.0;
          const measureRoute = (sz, aW, pW, dW, gW) => {
            let tot = 0;
            for (let si = 0; si < route.length; si++) {
              if (si > 0) {
                const jk = si === route.length - 1 && vec.lastJoiner ? vec.lastJoiner : (vec.joiner || "arrow");
                tot += (jk === "plus" || jk === "+" ? pW : aW) + 1.5;
              }
              tot += dW + estW(String(route[si].label || ""), sz, { ls: 0.15 }) + (si < route.length - 1 ? gW : 0);
            }
            return tot;
          };
          const rawW = measureRoute(stepSz, arrowStep, plusStep, dotStep, itemGap);
          if (rawW > routeAvailW && rawW > 1) {
            stepSz = Math.max(7, r1(stepSz * routeAvailW / rawW));
            // Keep letters legible and spend the remaining space on separators.
            const textW = measureRoute(stepSz, 0, 0, 0, 0);
            const spacing = measureRoute(stepSz, arrowStep, plusStep, dotStep, itemGap) - textW;
            const ratio = Math.max(0.6, Math.min(1, (routeAvailW - textW) / spacing));
            arrowStep *= ratio;
            plusStep *= ratio;
            dotStep *= ratio;
            itemGap *= ratio;
          }

          let rx = cx + 9.5;
          const dotR = stepSz <= 7 ? 2.0 : 2.4;
          for (let si = 0; si < route.length; si++) {
            const step = route[si];
            if (si > 0) {
              const joinKind = si === route.length - 1 && vec.lastJoiner ? vec.lastJoiner : (vec.joiner || "arrow");
              if (joinKind === "plus" || joinKind === "+") {
                drawInlinePlus(scene, rx + plusStep * 0.45, ry - 2.4, 2.0, T.muted, "links");
                rx += plusStep + 1.2;
              } else {
                drawInlineArrow(scene, rx, ry - 2.4, rx + arrowStep - 1.5, T.muted, 0.85, "links");
                rx += arrowStep + 1.2;
              }
            }
            const lbl = String(step.label || "");
            const swCol = T.ink ? "#222222" : (step.color || col);
            scene.circle(rx + dotR, ry - 2.4, dotR, { fill: swCol, stroke: T.pen, sw: 0.45, layer: "nodes" });
            scene.text(lbl, r2(rx + dotStep), ry, {
              size: stepSz,
              ls: 0.15,
              fill: T.pen,
              anchor: "start",
              layer: "labels",
            });
            rx += dotStep + estW(lbl, stepSz, { ls: 0.15 }) + itemGap;
          }

          scene.line(cx + 9.5, y + 36.5, cx + cardW - 7.5, y + 36.5, {
            stroke: T.border,
            sw: 0.55,
            opacity: 0.7,
            layer: "ornaments",
          });

          // Summary text (3 lines max, calibrated width!)
          const bodySz = n >= 5 ? 8.0 : 8.5;
          const lines = wrapSafe(vec.summary || vec.note || "", cardW - 18, bodySz, { italic: true, maxLines: 3 });
          for (let li = 0; li < lines.length; li++) {
            scene.text(lines[li], cx + 9.5, r2(y + 49 + li * 11.4), {
              size: bodySz,
              italic: true,
              fill: T.muted,
              anchor: "start",
              layer: "labels",
            });
          }
        });

        if (vSt.focal) {
          scene.rect(cx, y, cardW, cardsH, {
            rx: 2.5,
            fill: "none",
            stroke: T.ink ? T.pen : T.highlight,
            sw: 1.55,
            layer: "hud",
          });
        }

        scene.hit({
          id: `vec_card_${vec.id || i}`,
          shape: "rect",
          x: cx,
          y,
          w: cardW,
          h: cardsH,
          title: `${badgeLabel} · ${vec.title}`,
          subtitle: vec.tag || "Relationship",
          badges: route.map((r) => r.label),
          note: vec.note || vec.summary || "",
          color: col,
          meta: vec.id ? { clickPatch: { focusId: vec.id }, priority: vSt.active ? "active" : "dim" } : null,
        });
      }
    }

    // Tufte Scale & Demographic Honesty Strip
    if (scaleNote) {
      const ny = r2(y + cardsH + 6);
      scene.rect(x, ny, w, noteH, {
        rx: 2,
        fill: T.panelAlt,
        stroke: T.trim,
        sw: 0.75,
        dash: [3.5, 2],
        layer: "annotations",
      });
      const tag = "SCALE NOTE";
      scene.text(tag, x + 9, ny + 13.8, {
        size: 7.9,
        ls: 1.0,
        fill: T.trim,
        anchor: "start",
        layer: "annotations",
      });
      scene.line(x + 69, ny + 4.5, x + 69, ny + noteH - 4.5, {
        stroke: T.border,
        sw: 0.7,
        layer: "annotations",
      });
      const fitNote = fitSafe(scaleNote, w - 86, 8.4, 7.0, { italic: true });
      scene.text(fitNote.text, x + 76, ny + 13.8, {
        size: fitNote.size,
        italic: true,
        fill: T.muted,
        anchor: "start",
        layer: "annotations",
      });
    }
  }

  // --- Upper-Right Comparative Schism / Patronage Panel (`spec.splitPanel`) ---
  function drawSplitPanel(scene, x, y, w, h, panel, T, dyn) {
    if (!panel) return;
    const isDyn = Boolean(dyn && dyn.isDynamic);
    drawSectionHeader(scene, x, y, w, panel.title || "II · INSTITUTIONAL SCHISM", panel.subtitle || "", panel.accent || T.highlight, T);

    const cols = Array.isArray(panel.columns) ? panel.columns : [];
    const synth = panel.synthesis || null;
    const bodyY = y + 23;
    const bodyH = h - 23;
    const synthH = synth ? Math.min(96, Math.max(78, bodyH * 0.31)) : 0;
    const colsH = synth ? bodyH - synthH - 8 : bodyH;

    if (cols.length) {
      const gap = 10;
      const colW = r2((w - gap * (cols.length - 1)) / cols.length);
      for (let i = 0; i < cols.length; i++) {
        const col = cols[i];
        const cx = r2(x + i * (colW + gap));
        const acc = T.stroke(col.accent || T.trim);
        const cSt = isDyn ? dyn.splitColState(col) : { alpha: 1, focal: false };
        const pts = Array.isArray(col.points) ? col.points : [];

        withAlpha(scene, cSt.alpha, () => {
          scene.rect(cx, bodyY, colW, colsH, {
            rx: 2.5,
            fill: T.fill(col.accent || T.trim),
            stroke: T.border,
            sw: 0.85,
            layer: "bands",
          });
          scene.rect(cx, bodyY, colW, 3.2, {
            rx: 1.5,
            fill: acc,
            stroke: "none",
            layer: "bands",
          });

          // Header: Title + Realm/Worlds + Constituency Pips
          const fitN = fitSafe(col.name || "", colW - 20, 11.0, 8.6);
          scene.text(fitN.text, cx + 10, bodyY + 18.5, {
            size: fitN.size,
            fill: T.pen,
            anchor: "start",
            layer: "labels",
          });
          const pips = Array.isArray(col.pips) ? col.pips : [];
          const pipsW = pips.length ? pips.length * 9 + 6 : 0;
          if (col.domain || col.worlds) {
            const fitW = fitSafe(col.domain || col.worlds, Math.max(40, colW - 22 - pipsW), 8.4, 7.0, { italic: true });
            scene.text(fitW.text, cx + 10, bodyY + 31.5, {
              size: fitW.size,
              italic: true,
              fill: T.ink ? T.muted : acc,
              anchor: "start",
              layer: "labels",
            });
          }
          for (let pi = 0; pi < pips.length; pi++) {
            const px = r2(cx + colW - 10 - (pips.length - 1 - pi) * 9);
            const pCol = T.ink ? (pi % 2 === 0 ? "#1a1a1a" : "#777777") : pips[pi];
            scene.circle(px, bodyY + 28.5, 3.0, { fill: pCol, stroke: T.pen, sw: 0.5, layer: "nodes" });
          }
          scene.line(cx + 10, bodyY + 38, cx + colW - 10, bodyY + 38, {
            stroke: acc,
            sw: 0.65,
            opacity: 0.45,
            layer: "ornaments",
          });

          // Structured bullets / key-value rows (calibrated wrapping!)
          const statusH = col.status ? 22 : 6;
          const ptsMaxY = bodyY + colsH - statusH;
          let py = bodyY + 50.5;
          for (let pi = 0; pi < pts.length && py < ptsMaxY - 4; pi++) {
            const item = pts[pi];
            const textStr = typeof item === "object" && item !== null
              ? (item.k ? `${item.k}: ${item.v || ""}` : String(item.v || ""))
              : String(item || "");
            const wrapped = wrapSafe(textStr, colW - 28, 8.5, { maxLines: 3 });
            drawDiamond(scene, cx + 12.5, py - 2.8, 2.0, acc, "none", 0, "ornaments");
            for (let wi = 0; wi < wrapped.length && py < ptsMaxY; wi++) {
              scene.text(wrapped[wi], cx + 18, py, {
                size: 8.5,
                fill: wi === 0 ? T.pen : T.muted,
                anchor: "start",
                layer: "labels",
              });
              py += 10.8;
            }
            py += 2.8;
          }

          // Bottom verdict/status line with inline vector triangle
          if (col.status) {
            const sy = r2(bodyY + colsH - 8.5);
            scene.line(cx + 10, sy - 11.5, cx + colW - 10, sy - 11.5, {
              stroke: T.border,
              sw: 0.5,
              opacity: 0.65,
              layer: "ornaments",
            });
            drawInlineTri(scene, cx + 10, sy - 3.0, 4.6, acc, "labels");
            const fitS = fitSafe(col.status, colW - 28, 8.3, 6.9, { italic: true });
            scene.text(fitS.text, cx + 17.5, sy, {
              size: fitS.size,
              italic: true,
              fill: T.ink ? T.pen : acc,
              anchor: "start",
              layer: "labels",
            });
          }
        });

        if (cSt.focal) {
          scene.rect(cx, bodyY, colW, colsH, {
            rx: 2.5,
            fill: "none",
            stroke: T.ink ? T.pen : T.highlight,
            sw: 1.75,
            layer: "hud",
          });
        }

        scene.hit({
          id: `split_col_${col.id || i}`,
          shape: "rect",
          x: cx,
          y: bodyY,
          w: colW,
          h: colsH,
          title: col.name,
          subtitle: col.domain || col.worlds || panel.title,
          badges: col.status ? [col.status] : [],
          note: col.note || pts.map((p) => (typeof p === "object" ? `${p.k}: ${p.v}` : p)).join(" · "),
          color: acc,
          meta: col.id ? { clickPatch: { lens: `era:${col.id}` }, priority: cSt.alpha > 0.5 ? "active" : "dim" } : null,
        });
      }
    }

    // Full-Width Synthesis / Third Bloc Card
    if (synth) {
      const sy = r2(bodyY + colsH + 8);
      const acc = T.stroke(synth.accent || T.accent);
      const sSt = isDyn ? dyn.splitSynthState(synth) : { alpha: 1, focal: false };
      const domStr = synth.domain || synth.worlds || "";

      withAlpha(scene, sSt.alpha, () => {
        scene.rect(x, sy, w, synthH, {
          rx: 2.5,
          fill: T.fill(synth.accent || T.accent),
          stroke: T.border,
          sw: 0.9,
          layer: "bands",
        });
        scene.rect(x, sy, 4.0, synthH, {
          rx: 1.5,
          fill: acc,
          stroke: "none",
          layer: "bands",
        });

        const pips = Array.isArray(synth.pips) ? synth.pips : [];
        const pipsW = pips.length ? pips.length * 9 + 10 : 0;
        const domW = domStr ? S.estWidth(domStr, 8.6, { italic: true }) + 10 : 0;
        const fitTitle = S.fitText(synth.name || "", Math.max(100, w - 26 - domW - pipsW), 10.8, 8.6);
        scene.text(fitTitle.text, x + 12, sy + 16.5, {
          size: fitTitle.size,
          fill: T.pen,
          anchor: "start",
          layer: "labels",
        });
        if (domStr) {
          scene.text(domStr, r2(x + w - 10 - pipsW), sy + 16.0, {
            size: 8.6,
            italic: true,
            fill: T.ink ? T.muted : acc,
            anchor: "end",
            layer: "labels",
          });
        }
        for (let pi = 0; pi < pips.length; pi++) {
          const px = r2(x + w - 11 - (pips.length - 1 - pi) * 9);
          const pCol = T.ink ? (pi % 2 === 0 ? "#1a1a1a" : "#777777") : pips[pi];
          scene.circle(px, sy + 13.0, 2.9, { fill: pCol, stroke: T.pen, sw: 0.5, layer: "nodes" });
        }
        scene.line(x + 12, sy + 22.5, x + w - 10, sy + 22.5, {
          stroke: acc,
          sw: 0.6,
          opacity: 0.45,
          layer: "ornaments",
        });

        const textLines = wrapSafe(synth.text || "", w - 26, 8.5, { maxLines: 3 });
        for (let li = 0; li < textLines.length; li++) {
          scene.text(textLines[li], x + 12, r2(sy + 35 + li * 11.4), {
            size: 8.5,
            fill: T.pen,
            anchor: "start",
            layer: "labels",
          });
        }
        if (synth.status) {
          const fy = r2(sy + synthH - 7.5);
          drawInlineTri(scene, x + 12, fy - 3.0, 4.5, acc, "labels");
          const fitSt = fitSafe(synth.status, w - 32, 8.3, 7.0, { italic: true });
          scene.text(fitSt.text, x + 19.5, fy, {
            size: fitSt.size,
            italic: true,
            fill: T.ink ? T.pen : acc,
            anchor: "start",
            layer: "labels",
          });
        }
      });

      if (sSt.focal) {
        scene.rect(x, sy, w, synthH, {
          rx: 2.5,
          fill: "none",
          stroke: T.ink ? T.pen : T.highlight,
          sw: 1.75,
          layer: "hud",
        });
      }

      scene.hit({
        id: `split_synth_${synth.id || "main"}`,
        shape: "rect",
        x,
        y: sy,
        w,
        h: synthH,
        title: synth.name,
        subtitle: domStr || panel.title,
        badges: synth.status ? [synth.status] : [],
        note: synth.note || synth.text || "",
        color: acc,
        meta: { clickPatch: { lens: "era:synthesis" }, priority: sSt.alpha > 0.5 ? "active" : "dim" },
      });
    }
  }

  // --- Lower-Right Structured Correspondence / Vulnerability Matrix (`spec.matrixPanel`) ---
  function drawMatrixPanel(scene, x, y, w, h, panel, T, dyn) {
    if (!panel) return;
    const isDyn = Boolean(dyn && dyn.isDynamic);
    const secAccent = T.stroke(panel.accent || T.accent);
    drawSectionHeader(scene, x, y, w, panel.title || "III · CORRESPONDENCE MATRIX", panel.subtitle || "", panel.accent || T.accent, T);

    let curY = y + 23;
    const locks = Array.isArray(panel.locks) ? panel.locks : [];
    const locksH = locks.length ? 84 : 0;
    const botLimit = y + h - (locksH ? locksH + 8 : 0);

    // Optional Framed Thesis / Weapon Banner
    if (panel.banner) {
      const b = panel.banner;
      const bAcc = T.stroke(b.accent || panel.accent || T.accent);
      const bh = 58;
      const bSt = isDyn ? dyn.matrixBannerState() : { alpha: 1, focal: false };
      withAlpha(scene, bSt.alpha, () => {
        scene.rect(x, curY, w, bh, {
          rx: 2.5,
          fill: T.fill(b.accent || panel.accent || T.accent),
          stroke: bAcc,
          sw: 1.25,
          layer: "bands",
        });
        scene.rect(x + 3, curY + 3, w - 6, bh - 6, {
          rx: 1.5,
          fill: "none",
          stroke: T.pen,
          sw: 0.55,
          dash: [3, 2],
          opacity: 0.45,
          layer: "ornaments",
        });
        drawDiamond(scene, x + 14, curY + 15, 3.8, bAcc, "none", 0, "ornaments");
        const badgeStr = b.badge ? String(b.badge).toUpperCase() : "";
        const badgeEstW = badgeStr ? estW(badgeStr, 7.3, { ls: 0.4 }) + 16 : 0;
        const fitBT = fitSafe(String(b.title || "").toUpperCase(), Math.max(96, w - 36 - badgeEstW), 9.9, 8.0, { ls: 0.7 });
        scene.text(fitBT.text, x + 23, curY + 18.2, {
          size: fitBT.size,
          ls: 0.7,
          fill: T.ink ? T.pen : bAcc,
          anchor: "start",
          layer: "labels",
        });
        if (badgeStr) {
          drawPillBadge(scene, badgeStr, x + w - 9, curY + 14.8, {
            size: 7.3,
            ls: 0.4,
            anchor: "end",
            padX: 7,
            h: 14.2,
            bg: T.panel,
            border: bAcc,
            color: T.ink ? T.pen : bAcc,
            layer: "annotations",
          });
        }
        const bLines = wrapSafe(b.text || "", w - 28, 8.4, { maxLines: 2 });
        for (let li = 0; li < bLines.length; li++) {
          scene.text(bLines[li], x + 12, r2(curY + 34 + li * 11.8), {
            size: 8.4,
            fill: T.pen,
            anchor: "start",
            layer: "labels",
          });
        }
      });
      if (bSt.focal) {
        scene.rect(x, curY, w, bh, {
          rx: 2.5,
          fill: "none",
          stroke: T.ink ? T.pen : T.highlight,
          sw: 1.85,
          layer: "hud",
        });
      }
      scene.hit({
        id: "matrix_banner",
        shape: "rect",
        x,
        y: curY,
        w,
        h: bh,
        title: b.title || panel.title,
        subtitle: b.badge || "",
        badges: b.badge ? [b.badge] : [],
        note: b.note || b.text || "",
        color: bAcc,
        meta: { clickPatch: { mode: "patronage" }, priority: bSt.alpha > 0.5 ? "active" : "dim" },
      });
      curY += bh + 7;
    }

    // Structured Matrix Body (`columns: 1` or `columns: 2`)
    const rows = Array.isArray(panel.rows) ? panel.rows : [];
    const colsCount = panel.columns === 2 ? 2 : 1;
    const matH = Math.max(80, botLimit - curY);

    if (colsCount === 2 && rows.length) {
      // 2-Column Compact Targeting / Caste Status Grid (e.g. 14 Colors = 7 rows × 2 cols)
      const colGap = 8;
      const cellW = r2((w - colGap) * 0.5);
      const hdrH = 17;
      for (let half = 0; half < 2; half++) {
        const hx = r2(x + half * (cellW + colGap));
        scene.rect(hx, curY, cellW, hdrH, {
          rx: 1.5,
          fill: T.panelAlt,
          stroke: T.border,
          sw: 0.65,
          layer: "bands",
        });
        const leftHdr = (panel.colHeaders && panel.colHeaders[0]) || "CASTE / KEY";
        const rightHdr = (panel.colHeaders && panel.colHeaders[1]) || "STATUS";
        scene.text(String(leftHdr).toUpperCase(), hx + 8, curY + 11.8, {
          size: 7.5,
          ls: 0.8,
          fill: T.muted,
          anchor: "start",
          layer: "labels",
        });
        scene.text(String(rightHdr).toUpperCase(), hx + cellW - 7, curY + 11.8, {
          size: 7.5,
          ls: 0.8,
          fill: T.muted,
          anchor: "end",
          layer: "labels",
        });
      }

      const numRows = Math.ceil(rows.length / 2);
      const gridTop = curY + hdrH + 4;
      const gridH = matH - hdrH - 4;
      const rowGap = 3.5;
      const rowH = r2((gridH - rowGap * Math.max(0, numRows - 1)) / Math.max(1, numRows));

      rows.forEach((row, idx) => {
        const half = idx < numRows ? 0 : 1;
        const rIdx = idx < numRows ? idx : idx - numRows;
        const rx = r2(x + half * (cellW + colGap));
        const ry = r2(gridTop + rIdx * (rowH + rowGap));
        const rAcc = T.stroke(row.color || secAccent);
        const mSt = isDyn ? dyn.matrixRowState(row) : { alpha: 1, focal: false };

        withAlpha(scene, mSt.alpha, () => {
          scene.rect(rx, ry, cellW, rowH, {
            rx: 2,
            fill: T.fill(row.color || T.panel),
            stroke: T.border,
            sw: 0.7,
            layer: "bands",
          });

          // Left icon: 3D viral cube or circular sigil medallion
          if (row.cubeIcon || panel.rowIcon === "cube") {
            const cSz = Math.min(13.5, rowH * 0.42);
            drawMiniCube(scene, rx + 7.5, r2(ry + (rowH - cSz) * 0.5 + 1), cSz, row.color, T, "nodes");
          } else {
            drawMedallion(scene, rx + 14.5, r2(ry + rowH * 0.5), Math.min(9.0, rowH * 0.3), row.color, row.sigilKind || row.sigil, T, "nodes");
          }

          // Right compact status badge (calibrated width!)
          let badgeRightW = 6;
          if (row.status) {
            const stCol = T.stroke(row.statusColor || row.color || secAccent);
            const bBox = drawPillBadge(scene, String(row.status).toUpperCase(), rx + cellW - 5, r2(ry + 11.2), {
              size: 6.8,
              ls: 0.3,
              anchor: "end",
              padX: 5.2,
              h: 12.6,
              bg: T.panel,
              border: stCol,
              color: T.ink ? T.pen : stCol,
              layer: "labels",
            });
            badgeRightW = bBox.w + 9;
          }

          const tx = rx + 27;
          const nameStr = row.sublabel ? `${row.label} · ${row.sublabel}` : row.label;
          const fitN = fitSafe(nameStr, Math.max(40, cellW - 28 - badgeRightW), 9.3, 7.4);
          scene.text(fitN.text, tx, r2(ry + rowH * 0.41), {
            size: fitN.size,
            fill: T.pen,
            anchor: "start",
            layer: "labels",
          });

          if (row.role) {
            const fitR = fitSafe(row.role, cellW - 35, 8.0, 6.7, { italic: true });
            scene.text(fitR.text, tx, r2(ry + rowH * 0.80), {
              size: fitR.size,
              italic: true,
              fill: T.muted,
              anchor: "start",
              layer: "labels",
            });
          }
        });

        if (mSt.focal) {
          scene.rect(rx, ry, cellW, rowH, {
            rx: 2,
            fill: "none",
            stroke: T.ink ? T.pen : T.highlight,
            sw: 1.55,
            layer: "hud",
          });
        }

        scene.hit({
          id: `mat_row_${row.id || idx}`,
          shape: "rect",
          x: rx,
          y: ry,
          w: cellW,
          h: rowH,
          title: row.label,
          subtitle: row.status || row.sublabel || panel.title,
          badges: [row.sublabel, row.status].filter(Boolean),
          note: row.note || row.role || "",
          color: rAcc,
          relatedIds: row.relatedId ? [row.relatedId] : [],
          meta: row.relatedId ? { clickPatch: { focusId: row.relatedId }, priority: mSt.alpha > 0.5 ? "active" : "dim" } : null,
        });
      });
    } else if (rows.length) {
      // 1-Column Rich Correspondence Table (e.g. 5-Row Wuxing Pilgrim Alchemy Matrix)
      const hdrH = 18;
      const colW1 = 98;
      const colW2 = 104;
      const colW4 = 104;
      const colW3 = w - colW1 - colW2 - colW4;
      const c1x = x;
      const c2x = x + colW1;
      const c3x = c2x + colW2;
      const c4x = c3x + colW3;

      scene.rect(x, curY, w, hdrH, {
        rx: 1.5,
        fill: T.panelAlt,
        stroke: T.border,
        sw: 0.7,
        layer: "bands",
      });
      const hdrs = Array.isArray(panel.colHeaders) && panel.colHeaders.length >= 4
        ? panel.colHeaders
        : ["ELEMENT", "AGENT", "CORRESPONDENCE", "OUTCOME"];
      scene.text(String(hdrs[0]).toUpperCase(), c1x + 10, curY + 12.4, { size: 7.5, ls: 0.85, fill: T.muted, anchor: "start", layer: "labels" });
      scene.text(String(hdrs[1]).toUpperCase(), c2x + 6, curY + 12.4, { size: 7.5, ls: 0.85, fill: T.muted, anchor: "start", layer: "labels" });
      scene.text(String(hdrs[2]).toUpperCase(), c3x + 6, curY + 12.4, { size: 7.5, ls: 0.85, fill: T.muted, anchor: "start", layer: "labels" });
      scene.text(String(hdrs[3]).toUpperCase(), c4x + colW4 * 0.5, curY + 12.4, { size: 7.5, ls: 0.85, fill: T.muted, anchor: "middle", layer: "labels" });

      const gridTop = curY + hdrH + 4;
      const gridH = matH - hdrH - 4;
      const rowGap = 4.5;
      const rowH = r2((gridH - rowGap * Math.max(0, rows.length - 1)) / rows.length);

      rows.forEach((row, idx) => {
        const ry = r2(gridTop + idx * (rowH + rowGap));
        const rAcc = T.stroke(row.color || secAccent);
        const mSt = isDyn ? dyn.matrixRowState(row) : { alpha: 1, focal: false };

        withAlpha(scene, mSt.alpha, () => {
          scene.rect(x, ry, w, rowH, {
            rx: 2,
            fill: T.fill(row.color || T.panel),
            stroke: T.border,
            sw: 0.75,
            layer: "bands",
          });
          scene.rect(x, ry, 3.6, rowH, {
            rx: 1.5,
            fill: rAcc,
            stroke: "none",
            layer: "bands",
          });

          // Subtle column rules
          for (const vx of [c2x, c3x, c4x]) {
            scene.line(vx, ry + 5, vx, ry + rowH - 5, { stroke: T.border, sw: 0.5, opacity: 0.55, layer: "grid" });
          }

          // Col 1: Vector Sigil + Element/Aspect Name
          const medR = Math.min(10.8, rowH * 0.27);
          drawMedallion(scene, c1x + 17.5, r2(ry + rowH * 0.5), medR, row.color, row.sigilKind || row.sigil, T, "nodes");
          const fitE1 = fitSafe(row.label || "", colW1 - 35, 9.6, 7.6);
          scene.text(fitE1.text, c1x + 32, r2(ry + rowH * 0.42), {
            size: fitE1.size,
            fill: T.ink ? T.pen : rAcc,
            anchor: "start",
            layer: "labels",
          });
          if (row.sublabel) {
            const fitE2 = fitSafe(row.sublabel, colW1 - 35, 7.9, 6.7, { italic: true });
            scene.text(fitE2.text, c1x + 32, r2(ry + rowH * 0.74), {
              size: fitE2.size,
              italic: true,
              fill: T.muted,
              anchor: "start",
              layer: "labels",
            });
          }

          // Col 2: Pilgrim / Agent + Origin
          if (row.agent) {
            const fitA1 = fitSafe(row.agent, colW2 - 12, 9.1, 7.4);
            scene.text(fitA1.text, c2x + 6, r2(ry + rowH * 0.42), {
              size: fitA1.size,
              fill: T.pen,
              anchor: "start",
              layer: "labels",
            });
          }
          if (row.origin) {
            const fitA2 = fitSafe(row.origin, colW2 - 12, 7.9, 6.7, { italic: true });
            scene.text(fitA2.text, c2x + 6, r2(ry + rowH * 0.74), {
              size: fitA2.size,
              italic: true,
              fill: T.muted,
              anchor: "start",
              layer: "labels",
            });
          }

          // Col 3: Wrapped Alchemical / Canon Role
          const roleLines = wrapSafe(row.role || "", colW3 - 14, 8.3, { maxLines: 3 });
          const lineStep = 10.8;
          const startY = r2(ry + (rowH - (roleLines.length - 1) * lineStep) * 0.5 + 2.8);
          for (let li = 0; li < roleLines.length; li++) {
            scene.text(roleLines[li], c3x + 6, r2(startY + li * lineStep), {
              size: 8.3,
              fill: T.pen,
              anchor: "start",
              layer: "labels",
            });
          }

          // Col 4: Outcome / Apotheosis Pill (calibrated pill width!)
          if (row.status) {
            const stCol = T.stroke(row.statusColor || row.color || secAccent);
            const fitSt = fitSafe(row.status, colW4 - 22, 8.0, 6.6, { ls: 0.25 });
            drawPillBadge(scene, fitSt.text, r2(c4x + colW4 * 0.5), r2(ry + rowH * 0.5), {
              size: fitSt.size,
              ls: 0.25,
              anchor: "middle",
              padX: 6.5,
              h: 18.0,
              bg: T.panel,
              border: stCol,
              color: T.ink ? T.pen : stCol,
              layer: "labels",
            });
          }
        });

        if (mSt.focal) {
          scene.rect(x, ry, w, rowH, {
            rx: 2,
            fill: "none",
            stroke: T.ink ? T.pen : T.highlight,
            sw: 1.55,
            layer: "hud",
          });
        }

        scene.hit({
          id: `mat_row_${row.id || idx}`,
          shape: "rect",
          x,
          y: ry,
          w,
          h: rowH,
          title: `${row.label}${row.agent ? " · " + row.agent : ""}`,
          subtitle: row.status || row.sublabel || panel.title,
          badges: [row.sublabel, row.origin, row.status].filter(Boolean),
          note: row.note || row.role || "",
          color: rAcc,
          relatedIds: row.relatedId ? [row.relatedId] : [],
          meta: row.relatedId ? { clickPatch: { focusId: row.relatedId }, priority: mSt.alpha > 0.5 ? "active" : "dim" } : null,
        });
      });
    }

    // Optional Enforcement / Control Locks Footer Strip (2 or 3 compact cards)
    if (locks.length) {
      const ly = r2(y + h - locksH);
      const gap = 8;
      const lw = r2((w - gap * (locks.length - 1)) / locks.length);
      const lSt = isDyn ? dyn.lockState() : { alpha: 1, focal: false };
      for (let i = 0; i < locks.length; i++) {
        const lk = locks[i];
        const lx = r2(x + i * (lw + gap));
        const lAcc = T.stroke(lk.accent || T.trim);
        withAlpha(scene, lSt.alpha, () => {
          scene.rect(lx, ly, lw, locksH, {
            rx: 2.5,
            fill: T.panel,
            stroke: T.border,
            sw: 0.85,
            layer: "bands",
          });
          scene.rect(lx, ly, lw, 2.8, {
            rx: 1.5,
            fill: lAcc,
            stroke: "none",
            layer: "bands",
          });
          if (lk.badge) {
            const fitB = S.fitText(String(lk.badge).toUpperCase(), lw - 14, 7.3, 6.5, { ls: 0.8 });
            scene.text(fitB.text, lx + 8, ly + 13.5, {
              size: fitB.size,
              ls: 0.75,
              fill: T.ink ? T.muted : lAcc,
              anchor: "start",
              layer: "labels",
            });
          }
          const fitT = S.fitText(lk.title || "", lw - 14, 9.6, 7.8);
          scene.text(fitT.text, lx + 8, ly + 26, {
            size: fitT.size,
            fill: T.pen,
            anchor: "start",
            layer: "labels",
          });
          scene.line(lx + 8, ly + 31.5, lx + lw - 8, ly + 31.5, {
            stroke: T.border,
            sw: 0.55,
            opacity: 0.7,
            layer: "ornaments",
          });
          const lLines = wrapSafe(lk.text || "", lw - 18, 8.0, { italic: true, maxLines: 4 });
          for (let li = 0; li < lLines.length; li++) {
            scene.text(lLines[li], lx + 8, r2(ly + 43 + li * 10.5), {
              size: 8.0,
              italic: true,
              fill: T.muted,
              anchor: "start",
              layer: "labels",
            });
          }
        });
        if (lSt.focal) {
          scene.rect(lx, ly, lw, locksH, {
            rx: 2.5,
            fill: "none",
            stroke: T.ink ? T.pen : T.highlight,
            sw: 1.35,
            layer: "hud",
          });
        }
        scene.hit({
          id: `lock_${lk.id || i}`,
          shape: "rect",
          x: lx,
          y: ly,
          w: lw,
          h: locksH,
          title: lk.title,
          subtitle: lk.badge || "Enforcement Mechanism",
          badges: lk.badge ? [lk.badge] : [],
          note: lk.note || lk.text || "",
          color: lAcc,
        });
      }
    }
  }

  // --- Master Archetype Entry Point ---
  function buildHierarchy(scene, spec, c, geo, data, dvArg) {
    const T = S.theme(c);
    const sp = spec && typeof spec === "object" ? spec : {};

    const frame = S.drawPlateChrome(scene, c, {
      kicker: sp.kicker || geo?.kicker || "STRATIFIED HIERARCHY",
      title: sp.title || data?.name || "Cast Hierarchy",
      subtitle: sp.subtitle || geo?.subtitle || "",
      edition: sp.edition || geo?.edition || "",
      footerLeft: sp.footerLeft || geo?.note || "",
      footerRight: sp.footerRight || "MYTHOGRAPH · CAST-HIERARCHY PLATE",
      compactHeader: false,
    });

    const contentTop = frame.topY + 2; // 102
    const contentBot = frame.bottomY - 2; // 913
    const leftX = frame.leftX; // 28
    const rightX = frame.rightX; // 1372

    // Primary Two-Column Archival Split:
    // Left-Center Pyramid & Vector Field (~60% usable width, x = 28..838)
    // Right-Hand Comparative Schism & Matrix Sidebar (~39% usable width, x = 852..1372, w = 520)
    const leftZoneW = 810;
    const sidebarX = leftX + leftZoneW + 14; // 852
    const sidebarW = rightX - sidebarX; // 520

    // Subtle engraved vertical rule dividing the two halves
    scene.line(sidebarX - 7, contentTop, sidebarX - 7, contentBot, {
      stroke: T.border,
      sw: 0.85,
      opacity: 0.7,
      layer: "grid",
    });

    // Section I Header (Left-Center Pyramid)
    drawSectionHeader(
      scene,
      leftX,
      contentTop,
      leftZoneW,
      sp.pyramidTitle || "I · STRATIFIED HIERARCHY & MOBILITY VECTORS",
      sp.pyramidSubtitle || "",
      sp.pyramidAccent || T.trim,
      T,
    );

    const tiers = normalizeTiers(sp.tiers);
    const groups = Array.isArray(sp.groups) ? sp.groups : [];
    const vectors = Array.isArray(sp.vectors) ? sp.vectors : [];

    const dv = unwrapDynamicView(dvArg);
    const dyn = computeHierarchyDynamic(dv, sp, geo, tiers, groups, vectors);

    // Reserve clean bottom strip under pyramid for Vector Dossier Cards + Tufte Scale Honesty Note
    const hasBottomStrip = vectors.length > 0 || !!sp.scaleNote;
    const dossierStripH = vectors.length > 0 ? (sp.scaleNote ? 114 : 88) : (sp.scaleNote ? 24 : 0);
    const pyrTopY = contentTop + 23;
    const pyrBotY = hasBottomStrip ? contentBot - dossierStripH - 12 : contentBot - 8;

    const pGeo = computePyramidLayout(tiers, groups, {
      cx: leftX + 466, // 494 -> generous left bracket + vector rail channel AND right-flank callout wedge!
      minHW: tiers.length > 7 ? 172 : 162,
      maxHW: 286,
      topY: pyrTopY,
      botY: pyrBotY,
      hasCapstone: !!(sp.capstone && sp.capstone.label),
    });

    // Draw Left Pyramid, Vectors, Right-Flank Mandate Rail, and Bottom Dossier Strip
    drawPyramid(scene, pGeo, sp, T, dyn);
    drawVectors(scene, pGeo, vectors, T, dyn);
    drawThreatRail(scene, pGeo, sp.threatRail, sidebarX, T, dyn);
    if (hasBottomStrip) {
      drawVectorDossiers(scene, leftX, contentBot - dossierStripH, leftZoneW, dossierStripH, vectors, sp.scaleNote || "", T, dyn);
    }

    // Draw Right-Hand Comparative Split Panel (Top) & Structured Correspondence Matrix (Bottom)
    const splitH = sp.splitPanel && sp.matrixPanel ? 308 : sp.splitPanel ? contentBot - contentTop : 0;
    if (sp.splitPanel) {
      drawSplitPanel(scene, sidebarX, contentTop, sidebarW, splitH, sp.splitPanel, T, dyn);
    }
    if (sp.matrixPanel) {
      const matTop = sp.splitPanel ? contentTop + splitH + 14 : contentTop;
      const matH = contentBot - matTop;
      drawMatrixPanel(scene, sidebarX, matTop, sidebarW, matH, sp.matrixPanel, T, dyn);
    }

    if (dyn.isDynamic && dyn.readout) {
      emitReadoutChip(scene, leftX + leftZoneW - 2, contentTop + 7.5, dyn.readout.title.toUpperCase(), "", T, {
        anchor: "end",
        maxW: 390,
      });
    }

    setSceneMeta(scene, {
      dynamicActive: dyn.isDynamic,
      readout: dyn.readout,
      geometry: {
        archetype: "cast-hierarchy",
        kind: "cast-hierarchy",
        cx: pGeo.cx,
        topY: pyrTopY,
        botY: pGeo.botY,
        tiers: pGeo.tiers.map((t) => ({
          rank: t.rank,
          roman: t.roman,
          group: t.group,
          yTop: t.yTop,
          yBot: t.yBot,
          yMid: t.yMid,
          cells: t.cells.map((cl) => ({ id: cl.id, name: cl.name })),
        })),
        groups: pGeo.groupRects.map((g) => ({
          id: g.id,
          label: g.label,
          fromTier: g.fromTier,
          toTier: g.toTier,
          yTop: g.yTop,
          yBot: g.yBot,
        })),
        stages: dyn.stages.map((st, i) => ({
          index: i,
          id: st.id,
          label: st.label,
          detail: st.detail,
        })),
      },
    });
  }

  R.register("cast-hierarchy", buildHierarchy);

  if (typeof module !== "undefined") {
    module.exports = { buildHierarchy };
  }
})();
