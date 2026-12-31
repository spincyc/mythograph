// Unified Dynamic Visual-Forms controller: #dynamicPanel, #dynamicBar, Tier-1/Tier-2 updates, 60fps playback & callout actions.
((MR) => {
  const { esc, world, $, clamp, fold } = MR;

  const PROJECTION_LABELS = {
    default: "Default",
    story: "Story",
    reading: "Reading",
    "reading-2d": "Story × Reading",
    theaters: "By Theater",
    volumes: "By Volume",
    characters: "By Character",
    "curve-2d": "2D Curve",
    dual: "Dual Clocks",
    "clock-a": "Clock A",
    "clock-b": "Clock B",
    "clock-strip": "Clock Strip",
    "clock-dial": "Clock Dial",
    unrolled: "Unrolled",
    "calendar-worlds": "Worlds",
    "causal-loop": "Causal Loop",
    tracks: "Tracks",
    uniform: "Uniform",
    chronological: "Chronological",
    linear: "Linear",
  };

  const LENS_LABELS = {
    all: "All",
    blood: "Blood",
    political: "Political",
    ontological: "Ontological",
  };

  const GEN_MODE_LABELS = {
    atlas: "Full Atlas",
    panel: "Panel",
    cone: "Lineage Cone",
    era: "Eras",
  };

  const LINK_FILTER_OPTIONS = [
    { id: "all", label: "All" },
    { id: "causal", label: "Causal" },
    { id: "temporal", label: "Temporal" },
    { id: "none", label: "Hidden" },
  ];

  const TIER2_KEYS = new Set(["playhead"]);

  function humanizeId(id) {
    if (!id) return "";
    if (PROJECTION_LABELS[id]) return PROJECTION_LABELS[id];
    if (LENS_LABELS[id]) return LENS_LABELS[id];
    if (GEN_MODE_LABELS[id]) return GEN_MODE_LABELS[id];
    return String(id)
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  }

  function normalizeOptionList(list) {
    if (!Array.isArray(list)) return [];
    const out = [];
    const seen = new Set();
    for (const item of list) {
      if (!item) continue;
      const obj =
        typeof item === "string"
          ? { id: item, label: humanizeId(item) }
          : { ...item, id: String(item.id ?? item.value ?? ""), label: String(item.label || item.name || humanizeId(item.id)) };
      if (!obj.id || seen.has(obj.id)) continue;
      seen.add(obj.id);
      out.push(obj);
    }
    return out;
  }

  function defaultDynamicViewFor(worldObj = MR.data) {
    if (!MR.isDynamicChart(worldObj)) return null;
    const ch = worldObj.geography?.chart;
    if (ch === "timeline") {
      return {
        projection: "default",
        activeBooks: [],
        fitAxes: true,
        domain: null,
        actor: null,
        trackIds: null,
        phaseId: null,
        loopId: null,
        linkFilter: "all",
        variantDate: false,
        traceEventId: null,
        playhead: null,
      };
    }
    if (ch === "genealogy") {
      return {
        mode: "atlas",
        panelId: null,
        focusId: null,
        direction: "both",
        depth: 2,
        edgeLens: "all",
        eraIndex: null,
        eraMode: "cumulative",
        showForms: false,
        dissolveErased: false,
      };
    }
    if (ch === "diagram") {
      return {
        mode: null,
        hypothesis: null,
        lens: null,
        focusId: null,
        hops: 1,
        filterIds: null,
        step: null,
        playhead: null,
      };
    }
    return null;
  }

  function fallbackTimelineControls(geo) {
    const dyn = geo.dynamic || {};
    const arch = geo.archetype || "chronicle";
    const warpMode = geo.warp?.mode || "";
    let projs = normalizeOptionList(dyn.projections);
    if (dyn.projectionLabels) {
      projs = projs.map((p) => (dyn.projectionLabels[p.id] ? { ...p, label: dyn.projectionLabels[p.id] } : p));
    }
    if (!projs.length) {
      if (arch === "warp" && warpMode === "narrative") {
        projs = normalizeOptionList(["curve-2d", "story", "reading"]);
      } else if (arch === "warp" && warpMode === "dilation") {
        projs = normalizeOptionList(["dual", "clock-a", "clock-b"]);
      } else if (arch === "clock") {
        projs = normalizeOptionList(["clock-strip", "clock-dial", "unrolled"]);
      } else if (arch === "cycle") {
        projs = normalizeOptionList(["causal-loop", "story"]);
      } else if ((geo.events || []).some((e) => Number.isFinite(e.readingOrder))) {
        projs = normalizeOptionList(["story", "reading"]);
      } else {
        projs = [];
      }
    }
    const defaultProjection = dyn.defaultProjection || (projs[0]?.id ?? "default");
    const actors = Array.isArray(dyn.actors) && dyn.actors.length
      ? dyn.actors.map((a) => ({ id: a.id || a.label, label: a.label || a.id, color: a.color || "" }))
      : (geo.ribbons || []).map((r) => ({ id: r.id || r.label, label: r.label || r.id, color: r.color || "" }));
    const phases = (geo.clock?.phases || []).map((p, i) => ({
      id: p.id || `phase-${i}`,
      label: p.label || `Phase ${i + 1}`,
    }));
    const loops = (geo.cycle?.loops || []).map((lp) => ({
      id: lp.id,
      label: lp.label || lp.id,
    }));
    const hasVariantDates = (geo.events || []).some((e) => e.tAlt != null || Boolean(e.altDate) || Boolean(e.altCalendarDate));
    return {
      projections: projs,
      defaultProjection,
      hasActors: actors.length > 0,
      actors,
      hasPhases: phases.length > 0,
      phases,
      hasLoops: loops.length > 0,
      loops,
      hasLinks: (geo.links || []).length > 0,
      hasVariantDates,
      presets: Array.isArray(dyn.presets) ? dyn.presets : [],
      playheadLabel: dyn.playheadLabel || "Time",
    };
  }

  function fallbackGenealogyControls(geo) {
    const dyn = geo.dynamic || {};
    const houseById = new Map((geo.houses || []).map((h) => [h.id, h]));
    const panels = (geo.bands || []).map((b) => {
      const firstNode = (geo.nodes || []).find((n) => n.band === b.id && n.house);
      const house = firstNode ? houseById.get(firstNode.house) : null;
      return {
        id: b.id,
        label: b.label || b.id,
        color: b.color || house?.color || "",
        count: (geo.nodes || []).filter((n) => n.band === b.id).length,
      };
    });
    let eras = Array.isArray(dyn.eras) ? dyn.eras : [];
    if (!eras.length) {
      const seen = new Set();
      const derived = [];
      for (const n of geo.nodes || []) {
        if (!n.era || seen.has(n.era)) continue;
        seen.add(n.era);
        derived.push({ id: `era-${derived.length}`, label: n.era, order: derived.length + 1 });
      }
      if (derived.length >= 2) eras = derived;
    }
    const lenses = normalizeOptionList(
      Array.isArray(dyn.lenses) && dyn.lenses.length ? dyn.lenses : ["all", "blood", "political", "ontological"],
    );
    const modes = ["atlas"];
    if (panels.length > 1) modes.push("panel");
    modes.push("cone");
    if (eras.length >= 2) modes.push("era");
    return {
      modes: normalizeOptionList(modes),
      panels,
      eras,
      lenses,
      presets: Array.isArray(dyn.presets) ? dyn.presets : [],
      hasForms: (geo.nodes || []).some((n) => Array.isArray(n.forms) && n.forms.length > 0),
      hasErased: (geo.nodes || []).some((n) => n.status === "erased"),
    };
  }

  function fallbackDiagramControls(geo) {
    const dyn = geo.dynamic || {};
    const spec = geo.spec || {};
    const arch = geo.archetype || "";
    let modes = normalizeOptionList(dyn.modes);
    let scrubber = dyn.scrubber ? { ...dyn.scrubber } : null;
    let lenses = Array.isArray(dyn.lenses) ? dyn.lenses.map((l) => ({ ...l })) : [];
    let clickAction = dyn.clickAction || "callout";

    if (!modes.length) {
      if (arch === "mandala") modes = normalizeOptionList([{ id: "all", label: "Full Mandala" }, { id: "focalization", label: "Focalization" }, { id: "tunnels", label: "Memory Tunnels" }]);
      else if (arch === "flow") modes = normalizeOptionList([{ id: "all", label: "Full Flow" }, { id: "attrition", label: "Attrition" }, { id: "mirror", label: "Mirror" }]);
      else if (arch === "epistemic") modes = normalizeOptionList([{ id: "all", label: "All Layers" }, { id: "narrator-mask", label: "Narrator Mask" }, { id: "tier-1", label: "Verified" }, { id: "gaps-2-3", label: "Gaps" }]);
      else if (arch === "matrix") modes = normalizeOptionList([{ id: "chronological", label: "Chronological" }, { id: "density", label: "Motif Density" }]);
      else if (arch === "faction-board") modes = normalizeOptionList([{ id: "all", label: "Full Board" }, { id: "hub", label: "Hub Graph" }, { id: "evidence", label: "Evidence" }]);
      else if (arch === "phase-space") modes = normalizeOptionList([{ id: "all", label: "Phase Plot" }, { id: "vectors", label: "Vectors" }, { id: "horizon", label: "Horizon" }]);
      else if (arch === "cosmology") modes = normalizeOptionList([{ id: "all", label: "Full Cosmos" }, { id: "astrolabe", label: "Astrolabe" }, { id: "spine", label: "Spine" }]);
      else if (arch === "cast-hierarchy") modes = normalizeOptionList([{ id: "all", label: "Full Pyramid" }, { id: "hierarchy", label: "Hierarchy" }, { id: "subversion", label: "Subversion" }, { id: "patronage", label: "Patronage" }]);
    }

    if (!scrubber) {
      if (arch === "mandala" && spec.dial) {
        const closed = Boolean(spec.dial.closed);
        const stops = (spec.dial.phases || []).map((p, i) => ({
          value: i,
          label: p.label || p.name || `Phase ${i + 1}`,
          detail: p.time || "",
        }));
        scrubber = {
          kind: closed ? "meridian" : "hour",
          label: spec.dial.label || "Dial",
          continuous: true,
          min: 0,
          max: 1000,
          step: 1,
          stops,
        };
      } else if (arch === "flow" && Array.isArray(spec.stages) && spec.stages.length > 1) {
        scrubber = {
          kind: "stage",
          label: "Stage",
          min: 0,
          max: spec.stages.length - 1,
          step: 1,
          stops: spec.stages.map((s, i) => ({ value: i, label: s.label || s.name || `Stage ${i + 1}`, detail: s.date || "" })),
        };
      } else if (arch === "matrix" && Array.isArray(spec.columns) && spec.columns.length > 1) {
        scrubber = {
          kind: "episode",
          label: "Column",
          min: 0,
          max: spec.columns.length - 1,
          step: 1,
          stops: spec.columns.map((col, i) => ({ value: i, label: col.label || col.title || col.id || `#${i + 1}`, detail: col.time || "" })),
        };
      } else if (arch === "cast-hierarchy" && Array.isArray(spec.tiers) && spec.tiers.length > 1) {
        scrubber = {
          kind: "stage",
          label: "Tier",
          min: 0,
          max: spec.tiers.length - 1,
          step: 1,
          stops: spec.tiers.map((t, i) => ({ value: i, label: t.label || t.name || `Tier ${i + 1}` })),
        };
      }
    }

    if (!lenses.length) {
      if (arch === "matrix" && Array.isArray(spec.groups)) {
        lenses = spec.groups.map((g) => ({ id: g.id, label: g.label || g.id, group: "Groups" }));
      } else if (arch === "flow" && Array.isArray(spec.phases)) {
        lenses = spec.phases.map((p, i) => ({ id: p.id || `phase-${i}`, label: p.label || `Phase ${i + 1}`, group: "Phases" }));
      } else if (arch === "mandala" && Array.isArray(spec.tracks)) {
        lenses = spec.tracks.map((t) => ({ id: t.id, label: t.label || t.id, group: "Tracks", color: t.color }));
      } else if (arch === "faction-board" && Array.isArray(spec.edgeTypes)) {
        lenses = spec.edgeTypes.map((e) => ({ id: e.id || e.kind, label: e.label || e.id || e.kind, group: "Links", color: e.color }));
      } else if (arch === "phase-space" && Array.isArray(spec.quadrants)) {
        lenses = spec.quadrants.map((q, i) => ({ id: q.id || `q-${i}`, label: q.label || q.name || `Quadrant ${i + 1}`, group: "Regimes" }));
      } else if (arch === "cosmology" && Array.isArray(spec.astrolabe?.rings)) {
        lenses = spec.astrolabe.rings.map((r, i) => ({ id: r.id || `ring-${i}`, label: r.label || r.name || `Ring ${i + 1}`, group: "Realms" }));
      } else if (arch === "epistemic" && Array.isArray(spec.zones)) {
        lenses = spec.zones.map((z, i) => ({ id: z.id || `z-${i}`, label: z.label || z.name || `Zone ${i + 1}`, group: "Zones" }));
      } else if (arch === "cast-hierarchy" && Array.isArray(spec.groups)) {
        lenses = spec.groups.map((g, i) => ({ id: g.id || `g-${i}`, label: g.label || g.name || `Stratum ${i + 1}`, group: "Strata" }));
      }
    }

    if (!dyn.clickAction) {
      if (arch === "faction-board") clickAction = "ego";
      else if (arch === "cosmology" || arch === "cast-hierarchy") clickAction = "trace";
      else if (arch === "matrix" || arch === "flow") clickAction = "scrub";
    }

    return {
      defaultMode: dyn.defaultMode || modes[0]?.id || "all",
      modes,
      scrubber,
      lenses,
      presets: Array.isArray(dyn.presets) ? dyn.presets : [],
      clickAction,
      archetype: arch,
    };
  }

  function describeDynamicControls(worldObj = MR.data) {
    if (!MR.isDynamicChart(worldObj)) return null;
    const geo = worldObj.geography;
    const ch = geo.chart;

    if (ch === "timeline") {
      const raw =
        typeof AtlasTimelineLayout !== "undefined" && typeof AtlasTimelineLayout.describeControls === "function"
          ? AtlasTimelineLayout.describeControls(geo)
          : null;
      const fb = fallbackTimelineControls(geo);
      if (!raw) return fb;
      const projections = normalizeOptionList(raw.projections?.length ? raw.projections : fb.projections);
      const actors = (raw.actors || fb.actors || []).map((a) =>
        typeof a === "string" ? { id: a, label: a, color: "" } : { id: a.id || a.label, label: a.label || a.id, color: a.color || "" },
      );
      const phases = normalizeOptionList(raw.phases || fb.phases);
      const loops = normalizeOptionList(raw.loops || fb.loops);
      return {
        ...fb,
        ...raw,
        projections,
        defaultProjection: raw.defaultProjection || fb.defaultProjection,
        actors,
        hasActors: actors.length > 0,
        phases,
        hasPhases: phases.length > 0,
        loops,
        hasLoops: loops.length > 0,
        hasLinks: (geo.links || []).length > 0,
        presets: Array.isArray(raw.presets) ? raw.presets : fb.presets,
      };
    }

    if (ch === "genealogy") {
      const raw =
        typeof AtlasGenealogy !== "undefined" && typeof AtlasGenealogy.describeControls === "function"
          ? AtlasGenealogy.describeControls(geo)
          : null;
      const fb = fallbackGenealogyControls(geo);
      if (!raw) return fb;
      const panels = (raw.panels || fb.panels || []).map((p) =>
        typeof p === "string" ? { id: p, label: humanizeId(p) } : { ...p, id: p.id, label: p.label || p.name || humanizeId(p.id) },
      );
      const eras = Array.isArray(raw.eras) ? raw.eras : fb.eras;
      const lenses = normalizeOptionList(raw.lenses?.length ? raw.lenses : fb.lenses);
      const modes = normalizeOptionList(raw.modes?.length ? raw.modes : fb.modes);
      return {
        ...fb,
        ...raw,
        modes,
        panels,
        eras,
        lenses,
        presets: Array.isArray(raw.presets) ? raw.presets : fb.presets,
      };
    }

    if (ch === "diagram") {
      const raw =
        typeof AtlasDiagram !== "undefined" && typeof AtlasDiagram.describeControls === "function"
          ? AtlasDiagram.describeControls(geo)
          : null;
      const fb = fallbackDiagramControls(geo);
      if (!raw) return fb;
      return {
        ...fb,
        ...raw,
        modes: normalizeOptionList(raw.modes?.length ? raw.modes : fb.modes),
        lenses: Array.isArray(raw.lenses) ? raw.lenses : fb.lenses,
        presets: Array.isArray(raw.presets) ? raw.presets : fb.presets,
        scrubber: raw.scrubber !== undefined ? raw.scrubber : fb.scrubber,
        clickAction: raw.clickAction || fb.clickAction,
        archetype: geo.archetype || fb.archetype,
      };
    }

    return null;
  }

  function hasDynamicScrubber() {
    if (!MR.isDynamicChart() || !MR.dynamicControls) return false;
    const ch = MR.data?.geography?.chart;
    if (ch === "timeline") return true;
    if (ch === "genealogy") return (MR.dynamicControls.eras?.length || 0) >= 2;
    if (ch === "diagram") return Boolean(MR.dynamicControls.scrubber);
    return false;
  }

  function isDynamicScrubberActive() {
    if (!hasDynamicScrubber() || !MR.dynamicView) return false;
    const ch = MR.data?.geography?.chart;
    const dv = MR.dynamicView;
    if (MR.dynamicScrubOpen || MR.dynamicPlay?.playing || dv.playhead != null) return true;
    if (ch === "genealogy" && dv.mode === "era") return true;
    if (ch === "diagram" && dv.step != null) return true;
    return false;
  }

  function hasActiveDynamicOverlay() {
    if (!MR.isDynamicChart() || !MR.dynamicView) return false;
    return MR.dynamicView.playhead != null || Boolean(MR.dynamicPlay?.playing);
  }

  function stopDynamicPlay() {
    const dp = MR.dynamicPlay;
    if (!dp) return;
    if (dp.rafId) {
      cancelAnimationFrame(dp.rafId);
      dp.rafId = 0;
    }
    dp.playing = false;
    dp.lastTs = 0;
    const btn = $("dynPlay");
    if (btn) {
      btn.innerHTML = '<svg aria-hidden="true"><use href="#play"/></svg>';
      btn.setAttribute("aria-label", "Play");
    }
  }

  function syncPlayButtonIcon() {
    const btn = $("dynPlay");
    if (!btn) return;
    const playing = Boolean(MR.dynamicPlay?.playing);
    btn.innerHTML = `<svg aria-hidden="true"><use href="${playing ? "#pause" : "#play"}"/></svg>`;
    btn.setAttribute("aria-label", playing ? "Pause" : "Play");
  }

  function isContinuousScrubber() {
    const ch = MR.data?.geography?.chart;
    if (ch === "timeline") return true;
    if (ch === "diagram") {
      const sc = MR.dynamicControls?.scrubber;
      if (!sc) return false;
      if (sc.continuous) return true;
      return sc.kind === "hour" || sc.kind === "meridian" || (!sc.stops?.length && (sc.max - sc.min) > 25);
    }
    return false;
  }

  function resolveTimelineStops(geom) {
    if (Array.isArray(geom?.playheadStops) && geom.playheadStops.length) return geom.playheadStops;
    const evs = (geom?.events || []).filter((e) => Array.isArray(e.at) && Number.isFinite(e.at[0]));
    if (!evs.length) return [];
    const sorted = [...evs].sort((a, b) => a.at[0] - b.at[0]);
    const minX = geom.plotLeft ?? sorted[0].at[0];
    const maxX = geom.plotRight ?? sorted[sorted.length - 1].at[0];
    const span = Math.max(1, maxX - minX);
    return sorted.map((ev) => ({
      norm: clamp((ev.at[0] - minX) / span, 0, 1),
      t: ev.t,
      eventId: ev.id,
      label: ev.axisLabel || ev.date || ev.name,
      name: ev.name,
    }));
  }

  function formatDynamicReadout() {
    const ch = MR.data?.geography?.chart;
    const dv = MR.dynamicView;
    const ctrl = MR.dynamicControls;
    if (!ch || !dv) return "";

    if (ch === "timeline") {
      if (dv.playhead != null) {
        const geom = MR.getCurrentGeom?.();
        if (geom && typeof AtlasTimelineLayout !== "undefined" && typeof AtlasTimelineLayout.samplePlayhead === "function") {
          try {
            const s = AtlasTimelineLayout.samplePlayhead(geom, dv.playhead);
            if (s) {
              MR.syncSplitFromPlayhead?.(s.activeEvents || []);
              if (s.primaryLabel && s.secondaryLabel) {
                return s.deltaLabel
                  ? `${s.primaryLabel} ↔ ${s.secondaryLabel} (${s.deltaLabel})`
                  : `${s.primaryLabel} ↔ ${s.secondaryLabel}`;
              }
              if (s.primaryLabel) return s.primaryLabel;
              if (s.readout) return s.readout;
              const topEv = s.activeEvents?.[0];
              if (topEv) return [topEv.axisLabel || topEv.date, topEv.name].filter(Boolean).join(" · ");
            }
          } catch {}
        }
        const stops = resolveTimelineStops(geom);
        const norm = clamp(dv.playhead.norm ?? 0, 0, 1);
        if (stops.length) {
          let best = stops[0];
          let bestD = Infinity;
          for (const st of stops) {
            const d = Math.abs(st.norm - norm);
            if (d < bestD) {
              bestD = d;
              best = st;
            }
          }
          return [best.label, best.name && best.name !== best.label ? best.name : ""].filter(Boolean).join(" · ");
        }
        return `${Math.round(norm * 100)}%`;
      }
      if (dv.traceEventId) {
        const ev = (MR.data.geography.events || []).find((e) => e.id === dv.traceEventId);
        if (ev) return `Trace · ${ev.name}`;
      }
      if (dv.actor) return `Thread · ${MR.dynamicControls?.actors?.find((a) => a.id === dv.actor)?.label || dv.actor}`;
      if (dv.activeBooks?.length) {
        return dv.fitAxes !== false ? `${dv.activeBooks.length} fitted` : `${dv.activeBooks.length} highlighted`;
      }
      return ctrl?.playheadLabel || "Time";
    }

    if (ch === "genealogy") {
      const eras = ctrl?.eras || [];
      if (dv.mode === "era" && dv.eraIndex != null && eras[dv.eraIndex]) {
        return `${eras[dv.eraIndex].label} (${dv.eraIndex + 1}/${eras.length})`;
      }
      if (dv.mode === "cone" && dv.focusId) {
        const n = (MR.data.geography.nodes || []).find((x) => x.id === dv.focusId);
        return `Cone · ${n?.name || dv.focusId} (±${dv.depth || 2})`;
      }
      if (dv.mode === "panel" && dv.panelId) {
        const p = (ctrl?.panels || []).find((x) => x.id === dv.panelId);
        return `Panel · ${p?.label || dv.panelId}`;
      }
      return eras.length ? `All ${eras.length} eras` : "Full Atlas";
    }

    if (ch === "diagram") {
      const geom = MR.lastGeom;
      const metaReadout = geom?.sceneMeta?.readout || geom?._lastScene?.meta?.readout;
      if (metaReadout) {
        if (typeof metaReadout === "string") return metaReadout;
        if (metaReadout.title) return [metaReadout.title, metaReadout.subtitle].filter(Boolean).join(" · ");
      }
      const sc = ctrl?.scrubber;
      if (dv.playhead != null && sc) {
        const norm = clamp(dv.playhead.norm ?? 0, 0, 1);
        if (sc.stops?.length) {
          const idx = Math.min(sc.stops.length - 1, Math.round(norm * (sc.stops.length - 1)));
          const st = sc.stops[idx];
          return [st.label, st.detail].filter(Boolean).join(" · ");
        }
        if (dv.playhead.angle != null) return `${Math.round(dv.playhead.angle)}°`;
        return `${Math.round(norm * 100)}%`;
      }
      if (dv.step != null && sc?.stops?.length) {
        const st = sc.stops.find((s) => s.value === dv.step) || sc.stops[dv.step];
        if (st) return [st.label, st.detail].filter(Boolean).join(" · ");
      }
      if (dv.focusId) {
        const item = geom?.hitById?.get(dv.focusId);
        if (item?.title) return `Focus · ${item.title}`;
      }
      return sc?.label || "All";
    }

    return "";
  }

  function updateDynamicReadout() {
    const out = $("dynReadout");
    if (!out) return;
    const text = formatDynamicReadout();
    if (out.textContent !== text) {
      out.textContent = text;
      out.title = text;
    }
  }

  function syncScrubberValue() {
    const range = $("dynScrub");
    if (!range || !MR.dynamicView) return;
    const ch = MR.data?.geography?.chart;
    const dv = MR.dynamicView;
    if (ch === "timeline") {
      range.min = "0";
      range.max = "1000";
      range.step = "1";
      range.value = String(Math.round(clamp(dv.playhead?.norm ?? 0, 0, 1) * 1000));
    } else if (ch === "genealogy") {
      const eras = MR.dynamicControls?.eras || [];
      range.min = "-1";
      range.max = String(Math.max(0, eras.length - 1));
      range.step = "1";
      range.value = String(dv.mode === "era" && dv.eraIndex != null ? dv.eraIndex : -1);
    } else if (ch === "diagram") {
      const sc = MR.dynamicControls?.scrubber;
      if (!sc) return;
      if (isContinuousScrubber()) {
        range.min = "0";
        range.max = "1000";
        range.step = "1";
        range.value = String(Math.round(clamp(dv.playhead?.norm ?? 0, 0, 1) * 1000));
      } else {
        const min = sc.min ?? 0;
        const max = sc.max ?? Math.max(0, (sc.stops?.length || 1) - 1);
        range.min = String(min - 1);
        range.max = String(max);
        range.step = String(sc.step ?? 1);
        range.value = String(dv.step != null ? dv.step : min - 1);
      }
    }
  }

  function syncResetVisibility() {
    const btn = $("dynReset");
    if (btn) {
      const dirty = Boolean(MR.dynamicViewKey?.() || MR.dynamicView?.playhead != null);
      btn.hidden = !dirty;
    }
    MR.syncInspectorBadges?.();
  }

  function isPresetActive(preset, ch, dv) {
    if (!preset || !dv) return false;
    if (ch === "timeline") {
      if (preset.projection && (dv.projection || "default") !== preset.projection) return false;
      if (preset.actor && dv.actor !== preset.actor) return false;
      if (preset.phaseId && dv.phaseId !== preset.phaseId) return false;
      if (preset.loopId && dv.loopId !== preset.loopId) return false;
      if (Array.isArray(preset.books)) {
        const a = [...preset.books].sort().join("|");
        const b = [...(dv.activeBooks || [])].sort().join("|");
        if (a !== b) return false;
      }
      if (Array.isArray(preset.domain)) {
        if (!dv.domain || dv.domain[0] !== preset.domain[0] || dv.domain[1] !== preset.domain[1]) return false;
      }
      return Boolean(
        preset.projection || preset.actor || preset.phaseId || preset.loopId || preset.books?.length || preset.domain,
      );
    }
    if (ch === "genealogy") {
      if (preset.mode && dv.mode !== preset.mode) return false;
      if (preset.panelId && dv.panelId !== preset.panelId) return false;
      if (preset.focusId && dv.focusId !== preset.focusId) return false;
      if (preset.edgeLens && dv.edgeLens !== preset.edgeLens) return false;
      if (preset.eraIndex != null && dv.eraIndex !== preset.eraIndex) return false;
      return Boolean(preset.mode || preset.panelId || preset.focusId || preset.edgeLens || preset.eraIndex != null);
    }
    if (ch === "diagram") {
      if (preset.mode && dv.mode !== preset.mode) return false;
      if (preset.hypothesis && dv.hypothesis !== preset.hypothesis) return false;
      if (preset.lens && dv.lens !== preset.lens) return false;
      if (preset.focusId && dv.focusId !== preset.focusId) return false;
      if (preset.step != null && dv.step !== preset.step) return false;
      return Boolean(preset.mode || preset.hypothesis || preset.lens || preset.focusId || preset.step != null);
    }
    return false;
  }

  function renderDynamicPanel() {
    const panel = $("dynamicPanel");
    if (!panel) return;
    if (!MR.isDynamicChart() || !MR.dynamicView || !MR.dynamicControls) {
      panel.hidden = true;
      panel.innerHTML = "";
      return;
    }
    const ch = MR.data.geography.chart;
    const dv = MR.dynamicView;
    const ctrl = MR.dynamicControls;
    const parts = [];

    if (MR.hasFamilyTours() || MR.hasBoardTours()) {
      const boardMode = MR.hasBoardTours();
      const current = boardMode
        ? MR.data.books.flatMap((b) => b.routes).find((r) => r.name === MR.previousName)
        : MR.usesJourneyOverlay() && MR.routes[MR.activeRoute];
      for (const [bi, book] of MR.data.books.entries()) {
        if (!book.routes.length) continue;
        const active = current && (boardMode ? book.routes.includes(current) : MR.selectedBooks.includes(book)) ? current : null;
        parts.push(`<div class="dyn-group">
          <div class="dyn-group-head"><h3>${esc(boardMode ? "Tours" : `${book.title} · Tours`)}</h3></div>
          <div class="dyn-chips">${book.routes.map((r, i) =>
            `<button type="button" class="dyn-chip" data-tour-book="${bi}" data-tour-route="${i}" aria-pressed="${active?.name === r.name}">${esc(r.name)}</button>`
          ).join("")}</div>
          ${active ? `<div class="dyn-hint">${esc(active.stops.join(" → "))}</div>
          <div class="dyn-hint">${esc([active.time, active.note].filter(Boolean).join(" · "))}</div>` : ""}
        </div>`);
      }
    }

    // Keep authored presets alongside tours, without the automatic suggestions.
    if (ctrl.presets?.length && (!MR.hasFamilyTours() || MR.data.geography.dynamic?.presets)) {
      parts.push(`<details class="dyn-group dyn-presets-box" open>
        <summary class="dyn-group-head">
          <h3>Curated Views <span class="sec-count">${ctrl.presets.length}</span></h3>
        </summary>
        <div class="dyn-presets${ctrl.presets.length > 4 ? " scrollable" : ""}">${ctrl.presets
          .map((p, idx) => {
            const active = isPresetActive(p, ch, dv);
            return `<button type="button" class="dyn-preset-btn" data-dyn-preset="${idx}" aria-pressed="${active}">
              <strong>${esc(p.label || p.id)}</strong>${p.note ? `<small>${esc(p.note)}</small>` : ""}
            </button>`;
          })
          .join("")}</div>
      </details>`);
    }

    // 2. Chart-native controls
    if (ch === "timeline") {
      if (dv.traceEventId) {
        const ev = (MR.data.geography.events || []).find((e) => e.id === dv.traceEventId);
        parts.push(`<div class="dyn-focus-row">
          <span>Causal trace · ${esc(ev?.name || dv.traceEventId)}</span>
          <button type="button" class="dyn-focus-clear" data-dyn-clear="trace" aria-label="Clear causal trace" title="Clear causal trace"><svg aria-hidden="true"><use href="#cross"/></svg></button>
        </div>`);
      }
      if (dv.domain) {
        parts.push(`<div class="dyn-focus-row">
          <span>Window · ${esc(Math.round(dv.domain[0]))} – ${esc(Math.round(dv.domain[1]))}</span>
          <button type="button" class="dyn-focus-clear" data-dyn-clear="domain" aria-label="Clear time window" title="Clear time window"><svg aria-hidden="true"><use href="#cross"/></svg></button>
        </div>`);
      }
      if (ctrl.actors?.length) {
        parts.push(`<div class="dyn-group">
          <div class="dyn-group-head">
            <h3>Actors &amp; Threads</h3>
            ${dv.actor ? '<button type="button" class="quiet" data-dyn-clear="actor">Clear</button>' : ""}
          </div>
          <div class="dyn-chips">${ctrl.actors
            .slice(0, 18)
            .map((a) => {
              const active = dv.actor === a.id || dv.actor === a.label;
              const dot = a.color ? `<span class="dyn-dot" style="--chip-color:${esc(a.color)}" aria-hidden="true"></span>` : "";
              return `<button type="button" class="dyn-chip" data-dyn-actor="${esc(a.id)}" aria-pressed="${active}">${dot}<span>${esc(a.label)}</span></button>`;
            })
            .join("")}</div>
        </div>`);
      }
      if (ctrl.phases?.length) {
        parts.push(`<div class="dyn-group">
          <div class="dyn-group-head">
            <h3>Clock Phases</h3>
            ${dv.phaseId ? '<button type="button" class="quiet" data-dyn-clear="phase">All</button>' : ""}
          </div>
          <div class="dyn-chips">${ctrl.phases
            .map((p) => `<button type="button" class="dyn-chip" data-dyn-phase="${esc(p.id)}" aria-pressed="${dv.phaseId === p.id}">${esc(p.label)}</button>`)
            .join("")}</div>
        </div>`);
      }
      if (ctrl.loops?.length) {
        parts.push(`<div class="dyn-group">
          <div class="dyn-group-head">
            <h3>Causal Loops</h3>
            ${dv.loopId ? '<button type="button" class="quiet" data-dyn-clear="loop">All</button>' : ""}
          </div>
          <div class="dyn-chips">${ctrl.loops
            .map((lp) => `<button type="button" class="dyn-chip" data-dyn-loop="${esc(lp.id)}" aria-pressed="${dv.loopId === lp.id}">${esc(lp.label)}</button>`)
            .join("")}</div>
        </div>`);
      }
      if (ctrl.hasLinks) {
        parts.push(`<div class="dyn-group">
          <div class="dyn-group-head"><h3>Arcs &amp; Links</h3></div>
          <div class="dyn-seg" role="group" aria-label="Link filter">${LINK_FILTER_OPTIONS.map(
            (opt) => `<button type="button" data-dyn-link-filter="${opt.id}" aria-pressed="${(dv.linkFilter || "all") === opt.id}">${opt.label}</button>`,
          ).join("")}</div>
        </div>`);
      }
      if (ctrl.hasVariantDates) {
        const on = Boolean(dv.variantDate);
        parts.push(`<button type="button" class="dyn-toggle-btn" data-dyn-toggle="variantDate" aria-pressed="${on}">
          <span>Alternate / Disputed Dates</span><small>${on ? "Alt" : "Primary"}</small>
        </button>`);
      }
    } else if (ch === "genealogy") {
      const open = MR.data.geography.standard === 4;
      // Houses / Panels selector
      if (ctrl.panels?.length) {
        parts.push(`<div class="dyn-group">
          <div class="dyn-group-head"><h3>${open ? "Groups" : "Houses &amp; Panels"}</h3></div>
          <div class="dyn-chips">
            <button type="button" class="dyn-chip" data-dyn-panel="" aria-pressed="${dv.mode === "atlas"}">Full Atlas</button>
            ${ctrl.panels
              .map((p) => {
                const active = dv.mode === "panel" && dv.panelId === p.id;
                const dot = p.color ? `<span class="dyn-dot" style="--chip-color:${esc(p.color)}" aria-hidden="true"></span>` : "";
                return `<button type="button" class="dyn-chip" data-dyn-panel="${esc(p.id)}" aria-pressed="${active}">${dot}<span>${esc(p.label)}</span></button>`;
              })
              .join("")}
          </div>
        </div>`);
      }

      // Lineage Cone controls
      const focusNode = dv.focusId ? (MR.data.geography.nodes || []).find((n) => n.id === dv.focusId) : null;
      parts.push(`<div class="dyn-group">
        <div class="dyn-group-head"><h3>${open ? "Connections" : "Lineage Cone"}</h3></div>
        ${
          focusNode
            ? `<div class="dyn-focus-row">
                <span>Focus · ${esc(focusNode.name)}</span>
                <button type="button" class="dyn-focus-clear" data-dyn-clear="cone" aria-label="Exit ${open ? "connections" : "lineage cone"}" title="Exit ${open ? "connections" : "lineage cone"}"><svg aria-hidden="true"><use href="#cross"/></svg></button>
              </div>`
            : `<div class="dyn-hint">Click any figure on the plate or in People &amp; entities to isolate its ${open ? "connections" : "lineage cone"}.</div>`
        }
        <div class="dyn-seg" role="group" aria-label="Cone direction">
          ${[
            ["ancestors", open ? "Incoming" : "Ancestors"],
            ["both", "Both"],
            ["descendants", open ? "Outgoing" : "Descendants"],
          ]
            .map(
              ([id, lbl]) =>
                `<button type="button" data-dyn-dir="${id}" aria-pressed="${(dv.direction || "both") === id}">${lbl}</button>`,
            )
            .join("")}
        </div>
        <div class="dyn-seg" role="group" aria-label="Cone depth">
          ${[1, 2, 3, 4]
            .map((d) => `<button type="button" data-dyn-depth="${d}" aria-pressed="${(dv.depth || 2) === d}">${open ? d + (d === 1 ? " step" : " steps") : "±" + d + " gen"}</button>`)
            .join("")}
        </div>
      </div>`);

      // Relationship lens
      if (ctrl.lenses?.length > 1) {
        parts.push(`<div class="dyn-group">
          <div class="dyn-group-head"><h3>Relationship Lens</h3></div>
          <div class="dyn-seg" role="group" aria-label="Relationship lens">${ctrl.lenses
            .map((l) => `<button type="button" data-dyn-edge-lens="${esc(l.id)}" aria-pressed="${(dv.edgeLens || "all") === l.id}">${esc(l.label)}</button>`)
            .join("")}</div>
        </div>`);
      }

      // Era cohort mode (when eras exist)
      if (ctrl.eras?.length >= 2) {
        parts.push(`<div class="dyn-group">
          <div class="dyn-group-head">
            <h3>Era Cohorts</h3>
            ${dv.mode === "era" ? '<button type="button" class="quiet" data-dyn-clear="era">All</button>' : ""}
          </div>
          <div class="dyn-chips">${ctrl.eras
            .map((er, i) => `<button type="button" class="dyn-chip" data-dyn-era="${i}" aria-pressed="${dv.mode === "era" && dv.eraIndex === i}">${esc(er.label)}</button>`)
            .join("")}</div>
          ${
            dv.mode === "era"
              ? `<div class="dyn-seg" role="group" aria-label="Era scope">
                  <button type="button" data-dyn-era-mode="cohort" aria-pressed="${dv.eraMode === "cohort"}">Active Cohort</button>
                  <button type="button" data-dyn-era-mode="cumulative" aria-pressed="${dv.eraMode !== "cohort"}">Cumulative</button>
                </div>`
              : ""
          }
        </div>`);
      }

      if (ctrl.hasForms) {
        const on = Boolean(dv.showForms);
        parts.push(`<button type="button" class="dyn-toggle-btn" data-dyn-toggle="showForms" aria-pressed="${on}">
          <span>Show Names &amp; Forms</span><small>${on ? "On" : "Off"}</small>
        </button>`);
      }
      if (ctrl.hasErased) {
        const on = Boolean(dv.dissolveErased);
        parts.push(`<button type="button" class="dyn-toggle-btn" data-dyn-toggle="dissolveErased" aria-pressed="${on}">
          <span>Dissolve Erased Branches</span><small>${on ? "On" : "Off"}</small>
        </button>`);
      }
    } else if (ch === "diagram") {
      // Active focal element
      if (dv.focusId) {
        const item = MR.lastGeom?.hitById?.get(dv.focusId);
        parts.push(`<div class="dyn-focus-row">
          <span>Focus · ${esc(item?.title || dv.focusId)}</span>
          <button type="button" class="dyn-focus-clear" data-dyn-clear="focus" aria-label="Clear focus" title="Clear focus"><svg aria-hidden="true"><use href="#cross"/></svg></button>
        </div>`);
      }

      // Hops selector on faction-board
      if (ctrl.archetype === "faction-board") {
        parts.push(`<div class="dyn-group">
          <div class="dyn-group-head"><h3>Ego-Network Hops</h3></div>
          <div class="dyn-seg" role="group" aria-label="Ego-network hops">
            <button type="button" data-dyn-hops="1" aria-pressed="${(dv.hops || 1) === 1}">1 Hop</button>
            <button type="button" data-dyn-hops="2" aria-pressed="${dv.hops === 2}">2 Hops</button>
          </div>
        </div>`);
      }

      // Lenses grouped cleanly
      if (ctrl.lenses?.length) {
        const byGroup = new Map();
        for (const l of ctrl.lenses) {
          const grp = l.group || "Lenses & Filters";
          if (!byGroup.has(grp)) byGroup.set(grp, []);
          byGroup.get(grp).push(l);
        }
        for (const [grpName, list] of byGroup) {
          const activeFilterSet = new Set(dv.filterIds || []);
          const hasAnyActive = Boolean(dv.lens || activeFilterSet.size);
          parts.push(`<div class="dyn-group">
            <div class="dyn-group-head">
              <h3>${esc(grpName)}</h3>
              ${hasAnyActive ? '<button type="button" class="quiet" data-dyn-clear="lens">All</button>' : ""}
            </div>
            <div class="dyn-chips">${list
              .map((l) => {
                const active = dv.lens === l.id || activeFilterSet.has(l.id);
                const dot = l.color ? `<span class="dyn-dot" style="--chip-color:${esc(l.color)}" aria-hidden="true"></span>` : "";
                return `<button type="button" class="dyn-chip" data-dyn-lens="${esc(l.id)}" aria-pressed="${active}">${dot}<span>${esc(l.label || humanizeId(l.id))}</span></button>`;
              })
              .join("")}</div>
          </div>`);
        }
      }

      if (!parts.length && !MR.hasBoardBooks()) {
        parts.push(`<div class="dyn-hint">Click any plate element to inspect canonical notes, or open the Explore tab to filter the index.</div>`);
      }
    }

    panel.hidden = parts.length === 0;
    panel.innerHTML = parts.join("");
  }

  function renderDynamicBar() {
    const bar = $("dynamicBar");
    const modeSec = $("dynModeSec");
    if (!bar && !modeSec) return;
    if (!MR.isDynamicChart() || !MR.dynamicView || !MR.dynamicControls) {
      if (bar) bar.hidden = true;
      if (modeSec) modeSec.hidden = true;
      return;
    }
    // Mutually exclusive with geographic #dock
    const dock = $("dock");
    if (dock) dock.hidden = true;

    const ch = MR.data.geography.chart;
    const dv = MR.dynamicView;
    const ctrl = MR.dynamicControls;

    // 1. Unified View tab: #dynModes (Projections / Modes)
    const modeHeading = $("dynModeHeading");
    if (modeHeading) {
      modeHeading.textContent = ch === "timeline" ? "Projection" : "View mode";
    }
    const modesEl = $("dynModes");
    let modeButtons = [];
    if (ch === "timeline") {
      const defProj = ctrl.defaultProjection || ctrl.projections?.[0]?.id || "default";
      const activeProj = !dv.projection || dv.projection === "default" ? defProj : dv.projection;
      if (ctrl.projections?.length > 1) {
        modeButtons = ctrl.projections.map((p) => ({
          attr: `data-dyn-proj="${esc(p.id)}"`,
          label: p.label,
          active: activeProj === p.id,
        }));
      }
    } else if (ch === "genealogy") {
      modeButtons = (ctrl.modes || []).map((m) => ({
        attr: `data-dyn-gmode="${esc(m.id)}"`,
        label: m.label,
        active: (dv.mode || "atlas") === m.id,
      }));
    } else if (ch === "diagram") {
      const defMode = ctrl.defaultMode || ctrl.modes?.[0]?.id || "all";
      const activeMode = dv.mode || dv.hypothesis || defMode;
      if (ctrl.modes?.length > 1) {
        modeButtons = ctrl.modes.map((m) => ({
          attr: `data-dyn-dmode="${esc(m.id)}"`,
          label: m.label,
          active: activeMode === m.id,
        }));
      }
    }
    if (modesEl) {
      modesEl.hidden = modeButtons.length <= 1;
      modesEl.classList.toggle("cols-2", modeButtons.length === 4);
      modesEl.innerHTML = modeButtons
        .map((b) => `<button type="button" ${b.attr} aria-pressed="${b.active}">${esc(b.label)}</button>`)
        .join("");
    }

    // 2. Unified View tab: #dynScope (only non-duplicated scope options)
    const scopeEl = $("dynScope");
    let scopeHtml = "";
    // A painted line or painted-structure timeline stays where its painter laid it.
    if (ch === "timeline" && !MR.hasFixedTimelineAxes?.()) {
      const fit = dv.fitAxes !== false;
      scopeHtml =
        `<span class="dyn-scope-lbl">Axes</span>` +
        `<div class="dyn-scope-btns">` +
        `<button type="button" data-dyn-fit="1" aria-pressed="${fit}" title="Fit axes to active selection">Fit selection</button>` +
        `<button type="button" data-dyn-fit="0" aria-pressed="${!fit}" title="Show full timeline span">Full span</button>` +
        `</div>`;
    }
    if (scopeEl) {
      scopeEl.innerHTML = scopeHtml;
      scopeEl.hidden = !scopeHtml;
    }

    // 3. Unified View tab: Scrubber launcher + Contextual bottom #dynamicBar
    const canScrub = hasDynamicScrubber();
    const scrubActive = isDynamicScrubberActive();
    const hasEraModeBtn = ch === "genealogy" && modeButtons.some((b) => b.attr.includes('data-dyn-gmode="era"'));
    const scrubBtn = $("dynScrubToggle");
    if (scrubBtn) {
      scrubBtn.hidden = !canScrub || hasEraModeBtn;
      if (canScrub && !hasEraModeBtn) {
        const lbl =
          ch === "timeline"
            ? `${ctrl.playheadLabel || "Timeline"} scrubber`
            : ch === "genealogy"
              ? `Era scrubber (${ctrl.eras.length} eras)`
              : `${ctrl.scrubber?.label || "Stage"} scrubber`;
        if ($("dynScrubToggleLabel")) $("dynScrubToggleLabel").textContent = lbl;
        if ($("dynScrubToggleState")) $("dynScrubToggleState").textContent = scrubActive ? "Active" : "Open";
        scrubBtn.setAttribute("aria-pressed", String(scrubActive));
      }
    }

    if (modeSec) {
      modeSec.hidden = (modesEl ? modesEl.hidden : true) && !scopeHtml && !canScrub;
    }

    const scrubWrap = $("dynScrubWrap");
    if (scrubWrap) scrubWrap.hidden = !canScrub;
    if (canScrub) {
      const range = $("dynScrub");
      if (range) {
        const ariaLbl =
          ch === "timeline"
            ? ctrl.playheadLabel || "Timeline position"
            : ch === "genealogy"
              ? "Era cohort"
              : ctrl.scrubber?.label || "Diagram step";
        range.setAttribute("aria-label", ariaLbl);
      }
      syncPlayButtonIcon();
      syncScrubberValue();
      updateDynamicReadout();
    }

    syncResetVisibility();
    if (bar) bar.hidden = !scrubActive;
  }

  function renderDynamicUI() {
    renderDynamicPanel();
    renderDynamicBar();
  }

  function initDynamicView(worldObj = MR.data) {
    stopDynamicPlay();
    MR.dynamicScrubOpen = false;
    MR.lastGeom = null;
    MR.lastGeomKey = "";
    if (!MR.isDynamicChart(worldObj)) {
      MR.dynamicView = null;
      MR.dynamicControls = null;
      if ($("dynamicPanel")) {
        $("dynamicPanel").hidden = true;
        $("dynamicPanel").innerHTML = "";
      }
      if ($("dynModeSec")) $("dynModeSec").hidden = true;
      if ($("dynamicBar")) $("dynamicBar").hidden = true;
      if ($("dynReset")) $("dynReset").hidden = true;
      return null;
    }
    MR.dynamicView = defaultDynamicViewFor(worldObj);
    MR.dynamicControls = describeDynamicControls(worldObj);
    renderDynamicUI();
    return MR.dynamicView;
  }

  function isTier2OnlyPatch(patch) {
    if (!patch || typeof patch !== "object") return false;
    const keys = Object.keys(patch);
    return keys.length > 0 && keys.every((k) => TIER2_KEYS.has(k));
  }

  function updateDynamicView(patch, opts = {}) {
    if (!MR.isDynamicChart() || !patch || typeof patch !== "object") return;
    if (!MR.dynamicView) MR.dynamicView = defaultDynamicViewFor(MR.data);
    const ch = MR.data.geography.chart;
    const tier2Only = opts.tier === 2 || (opts.tier !== 1 && isTier2OnlyPatch(patch));

    // Tier 2: 60fps playhead/dial/crosshair overlay ONLY — zero plateCache invalidation!
    if (tier2Only) {
      MR.dynamicView.playhead = patch.playhead ?? null;
      if (MR.dynamicView.playhead == null && !MR.dynamicPlay?.playing) {
        // Keep scrubber bar visible only if user explicitly toggled it open
      }
      const bar = $("dynamicBar");
      const active = isDynamicScrubberActive();
      if (bar) bar.hidden = !active;
      const scrubBtn = $("dynScrubToggle");
      if (scrubBtn && !scrubBtn.hidden) {
        scrubBtn.setAttribute("aria-pressed", String(active));
        if ($("dynScrubToggleState")) $("dynScrubToggleState").textContent = active ? "Active" : "Open";
      }
      syncScrubberValue();
      updateDynamicReadout();
      syncResetVisibility();
      (MR.renderHover || MR.drawHover)?.();
      return;
    }

    // Tier 1: structural layout / projection / filter change
    if (!opts.keepPlaying) stopDynamicPlay();
    const prevKey = MR.dynamicViewKey();
    Object.assign(MR.dynamicView, patch);

    // Maintain chart-specific coherence
    if (ch === "genealogy") {
      const dv = MR.dynamicView;
      if (dv.mode === "atlas") {
        dv.panelId = null;
        dv.focusId = null;
        dv.eraIndex = null;
      } else if (dv.mode === "panel") {
        dv.focusId = null;
        dv.eraIndex = null;
        if (!dv.panelId && MR.dynamicControls?.panels?.length) {
          dv.panelId = MR.dynamicControls.panels[0].id;
        }
      } else if (dv.mode === "cone") {
        dv.panelId = null;
        dv.eraIndex = null;
        if (!dv.focusId) {
          const picked =
            (MR.selectedDiagHit?.kind === "gnode" ? MR.selectedDiagHit.node?.id : null) ||
            (MR.data.geography.nodes || []).find((n) => n.major)?.id ||
            MR.data.geography.nodes?.[0]?.id ||
            null;
          dv.focusId = picked;
        }
      } else if (dv.mode === "era") {
        dv.panelId = null;
        dv.focusId = null;
        if (dv.eraIndex == null || dv.eraIndex < 0) dv.eraIndex = 0;
      }
      if (dv.edgeLens === "ontological" && MR.displayOpts.genealogyOverlays === false) {
        MR.displayOpts.genealogyOverlays = true;
        MR.updateDisplayBadge?.();
      }
    }

    const nextKey = MR.dynamicViewKey();
    const keyChanged = prevKey !== nextKey;
    if (!opts.keepPlaying) MR.a11y?.viewChanged();

    if (keyChanged || opts.force) {
      MR.lastGeom = null;
      MR.lastGeomKey = "";
      MR.plateKey = "";
      MR.sharpBox = null;
      MR.lastLabelKey = "";
      MR.rendered.valid = false;
    }

    if (!opts.silentUI) renderDynamicUI();
    if (ch === "timeline" && ("fitAxes" in patch || "activeBooks" in patch)) {
      MR.renderBooks?.();
    }
    if (ch === "timeline" && "actor" in patch) {
      MR.renderRoster?.();
    }

    if (opts.refit) {
      MR.frame = world;
      // An alternate account has the same small type as the opening
      // chronicle. Keep a phone on its reading crop when changing axes.
      if (ch === "timeline" && MR.data.geography.standard === 4 && "projection" in patch &&
          typeof window !== "undefined" && window.innerWidth <= 720 && MR.openOnPhone)
        MR.openOnPhone();
      else MR.fit?.(world, true);
    } else if (keyChanged || opts.force) {
      (MR.render || MR.schedule)?.(true);
    } else if ("playhead" in patch) {
      (MR.renderHover || MR.drawHover)?.();
    }

    if (ch === "diagram" && keyChanged) {
      // A board selection can add links to the index and the current callout.
      const boardLinks = MR.data.geography.archetype === "board" && MR.data.geography.spec.some(m => m.onFocus);
      if (!opts.skipIndexRefresh || boardLinks) MR.renderDiagramIndex?.({ keepDrawer: boardLinks });
    }
    if (!opts.skipUrlSync) {
      syncDynamicUrlHash();
    }
  }

  function stepDynamic(dir = 1) {
    if (!MR.isDynamicChart() || !MR.dynamicView) return;
    stopDynamicPlay();
    MR.dynamicScrubOpen = true;
    const ch = MR.data.geography.chart;
    const dv = MR.dynamicView;
    const ctrl = MR.dynamicControls;

    if (ch === "timeline") {
      const geom = MR.getCurrentGeom?.();
      const stops = resolveTimelineStops(geom);
      if (!stops.length) {
        const nextNorm = clamp((dv.playhead?.norm ?? 0) + dir * 0.05, 0, 1);
        return updateDynamicView({ playhead: { norm: nextNorm } }, { tier: 2 });
      }
      const cur = dv.playhead?.norm;
      if (cur == null) {
        const first = dir > 0 ? stops[0] : stops[stops.length - 1];
        return updateDynamicView({ playhead: { norm: first.norm, t: first.t, eventId: first.eventId } }, { tier: 2 });
      }
      const eps = 1e-4;
      let target = null;
      if (dir > 0) {
        target = stops.find((s) => s.norm > cur + eps) || stops[stops.length - 1];
      } else {
        for (let i = stops.length - 1; i >= 0; i--) {
          if (stops[i].norm < cur - eps) {
            target = stops[i];
            break;
          }
        }
        if (!target) target = stops[0];
      }
      updateDynamicView({ playhead: { norm: target.norm, t: target.t, eventId: target.eventId } }, { tier: 2 });
      return;
    }

    if (ch === "genealogy") {
      const eras = ctrl?.eras || [];
      if (!eras.length) return;
      const cur = dv.mode === "era" && dv.eraIndex != null ? dv.eraIndex : -1;
      const next = cur < 0 ? (dir > 0 ? 0 : eras.length - 1) : clamp(cur + dir, 0, eras.length - 1);
      updateDynamicView({ mode: "era", eraIndex: next }, { tier: 1 });
      return;
    }

    if (ch === "diagram") {
      const sc = ctrl?.scrubber;
      if (!sc) return;
      if (isContinuousScrubber()) {
        const stops = sc.stops || [];
        const cur = dv.playhead?.norm ?? 0;
        if (stops.length > 1) {
          const curIdx = Math.round(cur * (stops.length - 1));
          const nextIdx = clamp(curIdx + dir, 0, stops.length - 1);
          const norm = nextIdx / (stops.length - 1);
          return updateDynamicView({ playhead: { norm, value: stops[nextIdx].value, angle: norm * 360 } }, { tier: 2 });
        }
        const nextNorm = clamp(cur + dir * 0.05, 0, 1);
        return updateDynamicView({ playhead: { norm: nextNorm, angle: nextNorm * 360 } }, { tier: 2 });
      }
      const min = sc.min ?? 0;
      const max = sc.max ?? Math.max(0, (sc.stops?.length || 1) - 1);
      const step = sc.step ?? 1;
      const cur = dv.step;
      const next = cur == null ? (dir > 0 ? min : max) : clamp(cur + dir * step, min, max);
      updateDynamicView({ step: next }, { tier: 1 });
    }
  }

  function toggleDynamicPlay() {
    if (!MR.isDynamicChart() || !MR.dynamicView) return;
    if (MR.dynamicPlay.playing) return stopDynamicPlay();

    const ch = MR.data.geography.chart;
    const ctrl = MR.dynamicControls;
    const continuous = isContinuousScrubber();
    if (ch === "genealogy" && !(ctrl?.eras?.length >= 2)) return;
    if (ch === "diagram" && !ctrl?.scrubber) return;

    MR.dynamicScrubOpen = true;
    MR.dynamicPlay.playing = true;
    MR.dynamicPlay.lastTs = performance.now();
    syncPlayButtonIcon();
    const bar = $("dynamicBar");
    if (bar) bar.hidden = false;

    if (continuous) {
      let curNorm = MR.dynamicView.playhead?.norm ?? 0;
      if (curNorm >= 0.995) curNorm = 0;
      updateDynamicView({ playhead: { norm: curNorm, angle: curNorm * 360 } }, { tier: 2 });

      const tick = (ts) => {
        if (!MR.dynamicPlay.playing || MR.dom.main.hidden || !MR.isDynamicChart()) {
          return stopDynamicPlay();
        }
        const dt = Math.min(0.1, Math.max(0, (ts - (MR.dynamicPlay.lastTs || ts)) / 1000));
        MR.dynamicPlay.lastTs = ts;
        const speed = MR.dynamicPlay.speed || 1;
        const nextNorm = (MR.dynamicView.playhead?.norm ?? 0) + dt * 0.055 * speed;
        if (nextNorm >= 1) {
          updateDynamicView({ playhead: { norm: 1, angle: 360 } }, { tier: 2 });
          return stopDynamicPlay();
        }
        updateDynamicView({ playhead: { norm: nextNorm, angle: nextNorm * 360 } }, { tier: 2 });
        MR.dynamicPlay.rafId = requestAnimationFrame(tick);
      };
      MR.dynamicPlay.rafId = requestAnimationFrame(tick);
    } else {
      // Discrete stepper loop via rAF elapsed threshold
      const stepMs = ch === "genealogy" ? 1500 : 1150;
      if (ch === "genealogy") {
        const eras = ctrl.eras;
        let idx = MR.dynamicView.mode === "era" && MR.dynamicView.eraIndex != null ? MR.dynamicView.eraIndex : -1;
        if (idx < 0 || idx >= eras.length - 1) idx = 0;
        updateDynamicView({ mode: "era", eraIndex: idx }, { tier: 1, keepPlaying: true });
      } else if (ch === "diagram") {
        const sc = ctrl.scrubber;
        const min = sc.min ?? 0;
        const max = sc.max ?? Math.max(0, (sc.stops?.length || 1) - 1);
        let st = MR.dynamicView.step;
        if (st == null || st >= max) st = min;
        updateDynamicView({ step: st }, { tier: 1, keepPlaying: true });
      }

      const tickDiscrete = (ts) => {
        if (!MR.dynamicPlay.playing || MR.dom.main.hidden || !MR.isDynamicChart()) {
          return stopDynamicPlay();
        }
        const speed = MR.dynamicPlay.speed || 1;
        if (ts - MR.dynamicPlay.lastTs >= stepMs / speed) {
          MR.dynamicPlay.lastTs = ts;
          if (ch === "genealogy") {
            const maxIdx = (ctrl?.eras?.length || 1) - 1;
            const nextIdx = (MR.dynamicView.eraIndex ?? 0) + 1;
            if (nextIdx > maxIdx) return stopDynamicPlay();
            updateDynamicView({ mode: "era", eraIndex: nextIdx }, { tier: 1, keepPlaying: true });
          } else if (ch === "diagram") {
            const sc = ctrl.scrubber;
            const max = sc.max ?? Math.max(0, (sc.stops?.length || 1) - 1);
            const nextStep = (MR.dynamicView.step ?? (sc.min ?? 0)) + (sc.step ?? 1);
            if (nextStep > max) return stopDynamicPlay();
            updateDynamicView({ step: nextStep }, { tier: 1, keepPlaying: true });
          }
        }
        MR.dynamicPlay.rafId = requestAnimationFrame(tickDiscrete);
      };
      MR.dynamicPlay.rafId = requestAnimationFrame(tickDiscrete);
    }
  }

  function applyDynamicPreset(preset) {
    if (!preset || !MR.isDynamicChart()) return;
    stopDynamicPlay();
    const ch = MR.data.geography.chart;
    const base = defaultDynamicViewFor(MR.data);

    if (ch === "timeline") {
      if (Array.isArray(preset.books) && preset.books.length) {
        const allMatched = (MR.data.books || []).filter((b) => preset.books.includes(b.title));
        if (allMatched.length) {
          MR.setBooks?.(allMatched, { fromPreset: true });
          base.activeBooks = allMatched.filter((b) => b.unit !== "overview").map((b) => b.title);
        } else {
          base.activeBooks = [...preset.books];
        }
      } else if (MR.selectedBooks?.length) {
        MR.setBooks?.([], { fromPreset: true });
      }
      if (preset.projection) base.projection = preset.projection;
      if (preset.fitAxes !== undefined) base.fitAxes = Boolean(preset.fitAxes);
      if (Array.isArray(preset.domain) && preset.domain.length === 2) base.domain = [...preset.domain];
      if (preset.actor) base.actor = preset.actor;
      if (Array.isArray(preset.trackIds)) base.trackIds = [...preset.trackIds];
      if (preset.phaseId) base.phaseId = preset.phaseId;
      if (preset.loopId) base.loopId = preset.loopId;
      if (preset.linkFilter) base.linkFilter = preset.linkFilter;
      if (preset.variantDate !== undefined) base.variantDate = Boolean(preset.variantDate);
      if (preset.traceEventId) base.traceEventId = preset.traceEventId;
      updateDynamicView(base, { tier: 1, refit: true, force: true });
      return;
    }

    if (ch === "genealogy") {
      if (preset.mode) base.mode = preset.mode;
      else if (preset.panelId) base.mode = "panel";
      else if (preset.focusId) base.mode = "cone";
      else if (preset.eraIndex != null) base.mode = "era";
      if (preset.panelId) base.panelId = preset.panelId;
      if (preset.focusId) base.focusId = preset.focusId;
      if (preset.direction) base.direction = preset.direction;
      if (preset.depth != null) base.depth = clamp(+preset.depth || 2, 1, 4);
      if (preset.edgeLens) base.edgeLens = preset.edgeLens;
      if (preset.eraIndex != null) base.eraIndex = +preset.eraIndex;
      if (preset.eraMode) base.eraMode = preset.eraMode;
      if (preset.showForms !== undefined) base.showForms = Boolean(preset.showForms);
      if (preset.dissolveErased !== undefined) base.dissolveErased = Boolean(preset.dissolveErased);
      updateDynamicView(base, { tier: 1, refit: true, force: true });
      return;
    }

    if (ch === "diagram") {
      if (preset.mode) base.mode = preset.mode;
      if (preset.hypothesis) base.hypothesis = preset.hypothesis;
      if (preset.step != null) base.step = preset.step;
      if (preset.lens) base.lens = preset.lens;
      if (preset.focusId) base.focusId = preset.focusId;
      if (preset.hops != null) base.hops = preset.hops === 2 ? 2 : 1;
      if (Array.isArray(preset.filterIds)) base.filterIds = [...preset.filterIds];
      if (preset.view && typeof preset.view === "object") Object.assign(base, preset.view);
      updateDynamicView(base, { tier: 1, refit: true, force: true });
    }
  }

  function resetDynamicView({ refit = true, fromHash = false } = {}) {
    if (!MR.isDynamicChart()) return;
    stopDynamicPlay();
    MR.dynamicScrubOpen = false;
    const ch = MR.data.geography.chart;
    if ((ch === "timeline" || MR.hasBoardBooks()) && MR.selectedBooks?.length) {
      MR.setBooks?.([], { fromPreset: true });
    }
    const fresh = defaultDynamicViewFor(MR.data);
    MR.dynamicView = fresh;
    MR.a11y?.viewChanged();
    MR.lastGeom = null;
    MR.lastGeomKey = "";
    MR.plateKey = "";
    MR.sharpBox = null;
    MR.lastLabelKey = "";
    MR.rendered.valid = false;
    renderDynamicUI();
    if (ch === "timeline") MR.renderBooks?.();
    if (refit) {
      MR.frame = world;
      MR.fit?.(world, true);
    } else {
      (MR.render || MR.schedule)?.(true);
    }
    if (ch === "diagram") MR.renderDiagramIndex?.();
    if (!fromHash) syncDynamicUrlHash();
  }

  function focusTimelinePlayheadOn(event) {
    if (!event || MR.data?.geography?.chart !== "timeline") return;
    stopDynamicPlay();
    const geom = MR.getCurrentGeom?.();
    const stops = resolveTimelineStops(geom);
    const hit = stops.find((s) => s.eventId === event.id || (geom?.course && s.id === event.id));
    let norm = hit?.norm;
    if (norm == null && Array.isArray(event.at) && Number.isFinite(event.at[0])) {
      const minX = geom?.plotLeft ?? 80;
      const maxX = geom?.plotRight ?? 1320;
      norm = clamp((event.at[0] - minX) / Math.max(1, maxX - minX), 0, 1);
    }
    if (norm == null) norm = 0.5;
    updateDynamicView({ playhead: { norm, t: event.t, eventId: event.id } }, { tier: 2 });
  }

  function traceTimelineChain(eventId) {
    if (!eventId || MR.data?.geography?.chart !== "timeline") return;
    const next = MR.dynamicView?.traceEventId === eventId ? null : eventId;
    updateDynamicView({ traceEventId: next }, { tier: 1 });
  }

  function focusGenealogyCone(nodeId, direction = MR.dynamicView?.direction || "both", depth = MR.dynamicView?.depth || 2) {
    if (!nodeId || MR.data?.geography?.chart !== "genealogy") return;
    if ($("callout")) $("callout").hidden = true;
    MR.selectedDiagHit = null;
    updateDynamicView(
      { mode: "cone", focusId: nodeId, panelId: null, eraIndex: null, direction, depth: clamp(+depth || 2, 1, 4) },
      { tier: 1, refit: true },
    );
  }

  function focusGenealogyPanel(panelId) {
    if (MR.data?.geography?.chart !== "genealogy") return;
    if ($("callout")) $("callout").hidden = true;
    MR.selectedDiagHit = null;
    if (!panelId) {
      return updateDynamicView({ mode: "atlas", panelId: null, focusId: null, eraIndex: null }, { tier: 1, refit: true });
    }
    updateDynamicView({ mode: "panel", panelId, focusId: null, eraIndex: null }, { tier: 1, refit: true });
  }

  function handleDynamicHit(hit, domEvent) {
    if (!hit || !MR.isDynamicChart()) return false;
    if (hit.kind === "gportal") {
      const portal = hit.portal || hit;
      if (domEvent?.shiftKey && portal.targetNodeId) {
        focusGenealogyCone(portal.targetNodeId);
        return true;
      }
      const bandId = portal.targetBandId || portal.bandId;
      if (bandId) {
        focusGenealogyPanel(bandId);
        return true;
      }
      if (portal.targetNodeId) {
        focusGenealogyCone(portal.targetNodeId);
        return true;
      }
      return false;
    }
    if (hit.kind === "gerastop") {
      const stop = hit.stop || hit;
      const idx = stop.index ?? stop.eraIndex ?? 0;
      updateDynamicView({ mode: "era", eraIndex: idx }, { tier: 1 });
      return true;
    }
    if (hit.kind === "gbandhdr") {
      const band = hit.band || hit;
      const bid = band.id || band.bandId || band.panelId;
      if (bid) {
        focusGenealogyPanel(bid);
        return true;
      }
      return false;
    }
    if (hit.kind === "ditem" && MR.data?.geography?.chart === "diagram") {
      const it = hit.item;
      if (!it) return false;
      if (it.meta?.clickPatch && typeof it.meta.clickPatch === "object") {
        updateDynamicView(it.meta.clickPatch, { tier: 1, skipIndexRefresh: true });
        return false; // keep callout opening for scholarly inspection
      }
      const action = MR.dynamicControls?.clickAction || MR.data.geography.dynamic?.clickAction;
      if (action === "trace" || action === "ego" || action === "isolate") {
        updateDynamicView({ focusId: it.id }, { tier: 1, skipIndexRefresh: true });
        return false;
      }
      if (action === "scrub") {
        const stepVal = it.step ?? it.colIdx ?? it.stageIdx;
        if (stepVal != null) {
          updateDynamicView({ step: stepVal }, { tier: 1, skipIndexRefresh: true });
          return false;
        }
        if (it.norm != null) {
          updateDynamicView({ playhead: { norm: clamp(it.norm, 0, 1) } }, { tier: 2 });
          return false;
        }
      }
    }
    return false;
  }

  function handleCalloutDynamicAction(btn) {
    if (!btn || !MR.isDynamicChart()) return false;
    const act = btn.dataset.dynAction;
    if (!act) return false;

    if (act === "seek-event") {
      const evId = btn.dataset.eventId;
      const geom = MR.getCurrentGeom?.();
      const ev = geom?.eventById?.get(evId) || (MR.data.geography.events || []).find((e) => e.id === evId);
      if (ev) focusTimelinePlayheadOn(ev);
      return true;
    }
    if (act === "trace-chain") {
      const evId = btn.dataset.eventId;
      if (evId) {
        traceTimelineChain(evId);
        const on = MR.dynamicView?.traceEventId === evId;
        btn.setAttribute("aria-pressed", String(on));
        btn.textContent = on ? "Show everything again" : "What led to it and what follows";
      }
      return true;
    }
    if (act === "fit-span") {
      const t0 = Number(btn.dataset.t0);
      const t1 = Number(btn.dataset.t1);
      if (Number.isFinite(t0) && Number.isFinite(t1) && t1 > t0) {
        if ($("callout")) $("callout").hidden = true;
        updateDynamicView({ domain: [t0, t1], fitAxes: true }, { tier: 1, refit: true });
      }
      return true;
    }
    if (act === "toggle-actor") {
      const actor = btn.dataset.actor;
      if (actor) {
        const next = MR.dynamicView?.actor === actor ? null : actor;
        updateDynamicView({ actor: next }, { tier: 1 });
        btn.setAttribute("aria-pressed", String(Boolean(next)));
        btn.textContent = next ? "Clear thread highlight" : "Highlight thread";
      }
      return true;
    }
    if (act === "focus-cone") {
      focusGenealogyCone(btn.dataset.nodeId, btn.dataset.dir || MR.dynamicView?.direction || "both", MR.dynamicView?.depth || 2);
      return true;
    }
    if (act === "exit-cone") {
      focusGenealogyPanel("");
      return true;
    }
    if (act === "focus-panel") {
      focusGenealogyPanel(btn.dataset.panelId || "");
      return true;
    }
    if (act === "focus-item") {
      const id = btn.dataset.itemId;
      if (id) {
        const next = MR.dynamicView?.focusId === id ? null : id;
        updateDynamicView({ focusId: next }, { tier: 1, skipIndexRefresh: true });
        btn.setAttribute("aria-pressed", String(Boolean(next)));
        btn.textContent = next ? "Clear focus" : "Focus element";
        if (MR.data.geography.archetype === "board" && MR.selectedDiagHit?.item?.meta?.clickPatch) {
          MR.openDiagramCallout?.(MR.selectedDiagHit, { announce: false });
          $("visits").querySelector('[data-dyn-action="focus-item"]')?.focus({ preventScroll: true });
        }
      }
      return true;
    }
    if (act === "seek-item") {
      const step = btn.dataset.step;
      const norm = btn.dataset.norm;
      if (step !== undefined && step !== "") {
        updateDynamicView({ step: Number(step) }, { tier: 1, skipIndexRefresh: true });
      } else if (norm !== undefined && norm !== "") {
        updateDynamicView({ playhead: { norm: clamp(Number(norm), 0, 1) } }, { tier: 2 });
      }
      return true;
    }
    return false;
  }

  function unwindDynamicOnEsc() {
    if (!MR.isDynamicChart() || !MR.dynamicView) return false;
    const ch = MR.data.geography.chart;
    const dv = MR.dynamicView;
    if (MR.dynamicPlay?.playing) {
      stopDynamicPlay();
      return true;
    }
    if (ch === "timeline") {
      if (dv.playhead != null) {
        updateDynamicView({ playhead: null }, { tier: 2 });
        return true;
      }
      if (dv.traceEventId) {
        updateDynamicView({ traceEventId: null }, { tier: 1 });
        return true;
      }
      if (dv.actor || dv.domain || dv.phaseId || dv.loopId) {
        updateDynamicView({ actor: null, domain: null, phaseId: null, loopId: null }, { tier: 1, refit: Boolean(dv.domain || dv.phaseId) });
        return true;
      }
    } else if (ch === "genealogy") {
      if (dv.mode === "cone" || dv.mode === "panel" || dv.mode === "era") {
        updateDynamicView({ mode: "atlas", panelId: null, focusId: null, eraIndex: null }, { tier: 1, refit: true });
        return true;
      }
    } else if (ch === "diagram") {
      if (dv.playhead != null) {
        updateDynamicView({ playhead: null }, { tier: 2 });
        return true;
      }
      if (dv.focusId) {
        updateDynamicView({ focusId: null }, { tier: 1 });
        return true;
      }
    }
    if (MR.dynamicScrubOpen) {
      closeDynamicScrubber();
      return true;
    }
    if (MR.dynamicViewKey()) {
      resetDynamicView({ refit: true });
      return true;
    }
    return false;
  }

  function closeDynamicScrubber() {
    if (!MR.isDynamicChart() || !MR.dynamicView) return;
    stopDynamicPlay();
    MR.dynamicScrubOpen = false;
    const ch = MR.data.geography.chart;
    if (ch === "genealogy" && MR.dynamicView.mode === "era") {
      updateDynamicView({ mode: "atlas", eraIndex: null }, { tier: 1, refit: true });
    } else if (ch === "diagram" && MR.dynamicView.step != null) {
      updateDynamicView({ step: null, playhead: null }, { tier: 1 });
    } else if (MR.dynamicView.playhead != null) {
      updateDynamicView({ playhead: null }, { tier: 2 });
    } else {
      renderDynamicBar();
    }
  }

  function toggleDynamicScrubber() {
    if (!hasDynamicScrubber() || !MR.dynamicView) return;
    if (isDynamicScrubberActive()) {
      closeDynamicScrubber();
      return;
    }
    MR.dynamicScrubOpen = true;
    const ch = MR.data.geography.chart;
    if (ch === "timeline") {
      if (MR.dynamicView.playhead == null) {
        updateDynamicView({ playhead: { norm: 0 } }, { tier: 2 });
      } else {
        renderDynamicBar();
      }
    } else if (ch === "genealogy") {
      updateDynamicView({ mode: "era", eraIndex: MR.dynamicView.eraIndex ?? 0 }, { tier: 1 });
    } else if (ch === "diagram") {
      const sc = MR.dynamicControls?.scrubber;
      if (isContinuousScrubber()) {
        updateDynamicView({ playhead: { norm: 0, angle: 0 } }, { tier: 2 });
      } else {
        updateDynamicView({ step: sc?.min ?? 0 }, { tier: 1 });
      }
    }
  }

  function getDynamicSummary() {
    if (!MR.isDynamicChart() || !MR.dynamicView) return "";
    const ch = MR.data.geography.chart;
    const dv = MR.dynamicView;
    const ctrl = MR.dynamicControls;
    const parts = [];
    if (ch === "timeline") {
      if (dv.projection && dv.projection !== "default" && dv.projection !== ctrl?.defaultProjection) {
        parts.push(humanizeId(dv.projection));
      }
      if (dv.activeBooks?.length) {
        parts.push(
          dv.fitAxes !== false
            ? `Fitted: ${dv.activeBooks.length === 1 ? dv.activeBooks[0] : dv.activeBooks.length + " volumes"}`
            : `Highlighted: ${dv.activeBooks.length} volumes`,
        );
      }
      if (dv.actor) parts.push(ctrl?.actors?.find((a) => a.id === dv.actor)?.label || dv.actor);
      if (dv.phaseId) parts.push(ctrl?.phases?.find((p) => p.id === dv.phaseId)?.label || dv.phaseId);
      if (dv.loopId) parts.push(ctrl?.loops?.find((l) => l.id === dv.loopId)?.label || dv.loopId);
      if (dv.playhead != null) {
        const rd = formatDynamicReadout();
        if (rd) parts.push(rd);
      }
    } else if (ch === "genealogy") {
      if (dv.mode === "panel" && dv.panelId) {
        const p = ctrl?.panels?.find((x) => x.id === dv.panelId);
        parts.push(`Panel · ${p?.label || dv.panelId}`);
      } else if (dv.mode === "cone" && dv.focusId) {
        const n = (MR.data.geography.nodes || []).find((x) => x.id === dv.focusId);
        parts.push(`${MR.data.geography.standard === 4 ? "Connections" : "Lineage Cone"} · ${n?.name || dv.focusId} (±${dv.depth || 2})`);
      } else if (dv.mode === "era" && dv.eraIndex != null) {
        const er = ctrl?.eras?.[dv.eraIndex];
        if (er) parts.push(`Era · ${er.label}`);
      }
      if (dv.edgeLens && dv.edgeLens !== "all") parts.push(`${humanizeId(dv.edgeLens)} lens`);
      if (dv.showForms) parts.push("With forms");
    } else if (ch === "diagram") {
      if (dv.mode && dv.mode !== "all" && dv.mode !== ctrl?.defaultMode) {
        parts.push(ctrl?.modes?.find((m) => m.id === dv.mode)?.label || humanizeId(dv.mode));
      }
      if (dv.lens) parts.push(ctrl?.lenses?.find((l) => l.id === dv.lens)?.label || humanizeId(dv.lens));
      if (dv.step != null) {
        const st = ctrl?.scrubber?.stops?.find((s) => s.value === dv.step) || ctrl?.scrubber?.stops?.[dv.step];
        if (st?.label) parts.push(st.label);
      }
      if (dv.focusId) {
        const it = MR.lastGeom?.hitById?.get(dv.focusId);
        parts.push(`Focus · ${it?.title || dv.focusId}`);
      }
    }
    return parts.filter(Boolean).join(" · ");
  }

  function bindDynamicEvents() {
    const bar = $("dynamicBar");
    const modeSec = $("dynModeSec");
    const panel = $("dynamicPanel");

    if ($("dynPlay")) $("dynPlay").onclick = toggleDynamicPlay;
    if ($("dynPrev")) $("dynPrev").onclick = () => stepDynamic(-1);
    if ($("dynNext")) $("dynNext").onclick = () => stepDynamic(1);
    if ($("dynLink")) $("dynLink").onclick = copyDynamicLink;
    if ($("dynReset")) $("dynReset").onclick = () => resetDynamicView({ refit: true });
    if ($("dynClose")) $("dynClose").onclick = closeDynamicScrubber;
    if ($("dynScrubToggle")) $("dynScrubToggle").onclick = toggleDynamicScrubber;
    if ($("navBackPill")) $("navBackPill").onclick = () => navigateBack();

    const range = $("dynScrub");
    if (range) {
      range.oninput = () => {
        if (!MR.isDynamicChart() || !MR.dynamicView) return;
        stopDynamicPlay();
        const ch = MR.data.geography.chart;
        const val = Number(range.value);
        if (ch === "timeline") {
          const norm = clamp(val / 1000, 0, 1);
          updateDynamicView({ playhead: { norm } }, { tier: 2 });
        } else if (ch === "genealogy") {
          if (val < 0) updateDynamicView({ mode: "atlas", eraIndex: null }, { tier: 1 });
          else updateDynamicView({ mode: "era", eraIndex: val }, { tier: 1 });
        } else if (ch === "diagram") {
          const sc = MR.dynamicControls?.scrubber;
          if (!sc) return;
          if (isContinuousScrubber()) {
            const norm = clamp(val / 1000, 0, 1);
            updateDynamicView({ playhead: { norm, angle: norm * 360 } }, { tier: 2 });
          } else {
            const min = sc.min ?? 0;
            updateDynamicView({ step: val < min ? null : val }, { tier: 1 });
          }
        }
      };
    }

    const handleModeClick = (e) => {
      const btn = e.target.closest("button");
      if (!btn || !MR.isDynamicChart()) return;
      const d = btn.dataset;
      if (d.dynProj !== undefined) {
        const defProj = MR.dynamicControls?.defaultProjection || "default";
        const nextProj = d.dynProj === defProj ? "default" : d.dynProj;
        return updateDynamicView({ projection: nextProj, playhead: null }, { tier: 1, refit: true });
      }
      if (d.dynGmode !== undefined) {
        const m = d.dynGmode;
        if (m === "atlas") {
          MR.dynamicScrubOpen = false;
          return updateDynamicView({ mode: "atlas", panelId: null, focusId: null, eraIndex: null }, { tier: 1, refit: true });
        }
        if (m === "panel") {
          MR.dynamicScrubOpen = false;
          return updateDynamicView({ mode: "panel" }, { tier: 1, refit: true });
        }
        if (m === "cone") {
          MR.dynamicScrubOpen = false;
          return updateDynamicView({ mode: "cone" }, { tier: 1, refit: true });
        }
        if (m === "era") {
          MR.dynamicScrubOpen = true;
          return updateDynamicView({ mode: "era", eraIndex: MR.dynamicView.eraIndex ?? 0 }, { tier: 1 });
        }
      }
      if (d.dynDmode !== undefined) {
        const defMode = MR.dynamicControls?.defaultMode || "all";
        return updateDynamicView({ mode: d.dynDmode === defMode ? null : d.dynDmode, hypothesis: null }, { tier: 1, refit: true });
      }
      if (d.dynFit !== undefined) {
        return updateDynamicView({ fitAxes: d.dynFit === "1" }, { tier: 1, refit: true });
      }
      if (d.dynDepth !== undefined) {
        return updateDynamicView({ depth: clamp(+d.dynDepth || 2, 1, 4) }, { tier: 1, refit: true });
      }
      if (d.dynHops !== undefined) {
        return updateDynamicView({ hops: d.dynHops === "2" ? 2 : 1 }, { tier: 1 });
      }
      if (d.dynCycleLens) {
        const lenses = MR.dynamicControls?.lenses || [];
        if (!lenses.length) return;
        const curIdx = lenses.findIndex((l) => l.id === (MR.dynamicView.edgeLens || "all"));
        const next = lenses[(curIdx + 1) % lenses.length];
        return updateDynamicView({ edgeLens: next.id }, { tier: 1 });
      }
      if (d.dynCycleDlens) {
        const lenses = MR.dynamicControls?.lenses || [];
        if (!lenses.length) return;
        const curIdx = lenses.findIndex((l) => l.id === MR.dynamicView.lens);
        const next = curIdx + 1 >= lenses.length ? null : lenses[curIdx + 1].id;
        return updateDynamicView({ lens: next }, { tier: 1 });
      }
    };
    if (bar) bar.onclick = handleModeClick;
    if (modeSec) modeSec.onclick = handleModeClick;

    if (panel) {
      panel.onclick = (e) => {
        const btn = e.target.closest("button");
        if (!btn || !MR.isDynamicChart()) return;
        const d = btn.dataset;
        if (d.tourBook !== undefined) {
          const book = MR.data.books[+d.tourBook];
          const route = book.routes[+d.tourRoute];
          if (btn.getAttribute("aria-pressed") === "true") {
            MR.previousName = "";
            MR.setBooks([]);
          } else {
            MR.selectVisit({ book, route, index: MR.hasBoardTours() ? 0 : -1 });
          }
          return;
        }
        if (d.dynPreset !== undefined) {
          const preset = MR.dynamicControls?.presets?.[+d.dynPreset];
          if (preset) applyDynamicPreset(preset);
          return;
        }
        if (d.dynClear) {
          if (d.dynClear === "trace") return updateDynamicView({ traceEventId: null }, { tier: 1 });
          if (d.dynClear === "domain") return updateDynamicView({ domain: null }, { tier: 1, refit: true });
          if (d.dynClear === "actor") return updateDynamicView({ actor: null }, { tier: 1 });
          if (d.dynClear === "phase") return updateDynamicView({ phaseId: null }, { tier: 1, refit: true });
          if (d.dynClear === "loop") return updateDynamicView({ loopId: null }, { tier: 1 });
          if (d.dynClear === "cone" || d.dynClear === "era") {
            return updateDynamicView({ mode: "atlas", focusId: null, panelId: null, eraIndex: null }, { tier: 1, refit: true });
          }
          if (d.dynClear === "focus") return updateDynamicView({ focusId: null }, { tier: 1 });
          if (d.dynClear === "lens") return updateDynamicView({ lens: null, filterIds: null }, { tier: 1 });
        }
        if (d.dynActor !== undefined) {
          const next = MR.dynamicView.actor === d.dynActor ? null : d.dynActor;
          return updateDynamicView({ actor: next }, { tier: 1 });
        }
        if (d.dynPhase !== undefined) {
          const next = MR.dynamicView.phaseId === d.dynPhase ? null : d.dynPhase;
          return updateDynamicView({ phaseId: next }, { tier: 1, refit: true });
        }
        if (d.dynLoop !== undefined) {
          const next = MR.dynamicView.loopId === d.dynLoop ? null : d.dynLoop;
          return updateDynamicView({ loopId: next }, { tier: 1 });
        }
        if (d.dynLinkFilter !== undefined) {
          return updateDynamicView({ linkFilter: d.dynLinkFilter }, { tier: 1 });
        }
        if (d.dynPanel !== undefined) {
          return focusGenealogyPanel(d.dynPanel);
        }
        if (d.dynDir !== undefined) {
          const patch = { direction: d.dynDir };
          if (MR.dynamicView.focusId) patch.mode = "cone";
          return updateDynamicView(patch, { tier: 1, refit: Boolean(MR.dynamicView.focusId) });
        }
        if (d.dynDepth !== undefined) {
          const patch = { depth: clamp(+d.dynDepth || 2, 1, 4) };
          if (MR.dynamicView.focusId) patch.mode = "cone";
          return updateDynamicView(patch, { tier: 1, refit: Boolean(MR.dynamicView.focusId) });
        }
        if (d.dynEdgeLens !== undefined) {
          return updateDynamicView({ edgeLens: d.dynEdgeLens }, { tier: 1 });
        }
        if (d.dynEra !== undefined) {
          const idx = +d.dynEra;
          if (MR.dynamicView.mode === "era" && MR.dynamicView.eraIndex === idx) {
            return updateDynamicView({ mode: "atlas", eraIndex: null }, { tier: 1 });
          }
          return updateDynamicView({ mode: "era", eraIndex: idx }, { tier: 1 });
        }
        if (d.dynEraMode !== undefined) {
          return updateDynamicView({ eraMode: d.dynEraMode }, { tier: 1 });
        }
        if (d.dynHops !== undefined) {
          return updateDynamicView({ hops: d.dynHops === "2" ? 2 : 1 }, { tier: 1 });
        }
        if (d.dynLens !== undefined) {
          const next = MR.dynamicView.lens === d.dynLens ? null : d.dynLens;
          return updateDynamicView({ lens: next }, { tier: 1 });
        }
        if (d.dynToggle) {
          const key = d.dynToggle;
          return updateDynamicView({ [key]: !MR.dynamicView[key] }, { tier: 1 });
        }
      };
    }
  }

  // ─────────────────────────── BOOKMARKABLE URL DEEP-LINKING ───────────────────────────
  function escRe(s) {
    return String(s || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function hasWordPhrase(foldedText, foldedPhrase) {
    if (!foldedText || !foldedPhrase || foldedPhrase.length < 3) return false;
    try {
      return new RegExp("(^|[^\\p{L}\\p{N}])" + escRe(foldedPhrase) + "([^\\p{L}\\p{N}]|$)", "u").test(foldedText);
    } catch {
      return new RegExp("(^|[^a-z0-9])" + escRe(foldedPhrase) + "([^a-z0-9]|$)", "i").test(foldedText);
    }
  }

  function parseBoolParam(v) {
    if (v === undefined || v === null || v === "") return undefined;
    const s = String(v).trim().toLowerCase();
    if (s === "1" || s === "true" || s === "yes") return true;
    if (s === "0" || s === "false" || s === "no") return false;
    return undefined;
  }

  function resolveOptionByIdOrWord(list, raw, getId, getLabel) {
    if (!Array.isArray(list) || !list.length || !raw) return null;
    const str = String(raw).trim();
    if (!str) return null;
    const q = fold(str);
    const exactId = list.find((it) => String(getId(it)) === str);
    if (exactId) return getId(exactId);
    const exactFold = list.find((it) => fold(getId(it)) === q || fold(getLabel(it)) === q);
    if (exactFold) return getId(exactFold);
    const wordHits = list.filter((it) => hasWordPhrase(fold(getLabel(it)), q));
    if (wordHits.length === 1) return getId(wordHits[0]);
    return null;
  }

  function syncDynamicUrlHash({ replace = true, preserveView = false } = {}) {
    if (!MR.data || MR.dom.main?.hidden || MR._syncingHash) return;
    const current = preserveView && MR.parseHashRoute();
    const params = current && current.worldId === MR.data.id
      ? current.params : MR.serializeDynamicParams();
    const hit = !$("callout")?.hidden && MR.selectedDiagHit;
    for (const key of ["node", "event", "item"]) {
      if (hit?.[key]?.id) params[key] = hit[key].id;
      else delete params[key];
    }
    if (MR.splitActive && MR.splitSheetId) params.with = MR.splitSheetId;
    else delete params.with;
    MR.updateUrlHash(MR.data.id, { replace, params });
    return params;
  }

  function copyDynamicLink() {
    if (!MR.data) return;
    MR.copyShareLink($("dynLink"));
  }

  function resolvePreset(ctrl, name) {
    if (!name) return null;
    const q = fold(name);
    return ctrl?.presets?.find(p => p.id === name || fold(p.id) === q || fold(p.label) === q);
  }
  MR.resolvePreset = resolvePreset;

  // Preview hit membership using the same view that the reader will apply.
  function diagramParams(target, params, ctrl = describeDynamicControls(target)) {
    const base = defaultDynamicViewFor(target);
    const preset = resolvePreset(ctrl, params.preset);
    if (preset) {
      if (preset.mode) base.mode = preset.mode;
      if (preset.hypothesis) base.hypothesis = preset.hypothesis;
      if (preset.step != null) base.step = preset.step;
      if (preset.lens) base.lens = preset.lens;
      if (preset.focusId) base.focusId = preset.focusId;
      if (preset.hops != null) base.hops = preset.hops === 2 ? 2 : 1;
      if (Array.isArray(preset.filterIds)) base.filterIds = [...preset.filterIds];
      if (preset.view && typeof preset.view === "object") Object.assign(base, preset.view);
    }
    if (params.mode) {
      const defMode = ctrl?.defaultMode || "all";
      const keepAll = params.mode === "all" && defMode !== "all" && (!ctrl || ctrl.modes?.some((m) => m.id === "all"));
      base.mode = params.mode === "default" || params.mode === defMode || (params.mode === "all" && !keepAll) ? null : String(params.mode);
    }
    if (params.hypothesis ?? params.hyp) {
      const rawHyp = String(params.hypothesis ?? params.hyp).trim();
      base.hypothesis = !rawHyp || rawHyp === "default" ? null : rawHyp;
    }
    if (params.step !== undefined && params.step !== "") {
      const n = Number(params.step);
      if (Number.isFinite(n)) {
        const sc = ctrl?.scrubber;
        const min = sc?.min ?? 0;
        const max = sc?.max ?? Math.max(0, (sc?.stops?.length || 1) - 1);
        // Only explicit URL steps use the bookmark order. Presets and
        // internal view snapshots already use the current scrubber order.
        const id = target.geography.spec?.bookmarkStepIds?.[n];
        const cue = id && sc?.stops?.find(s => s.id === id);
        if (id && id === target.geography.spec.inset?.id) {
          base.focusId = id;
          base.step = null;
        } else base.step = cue?.value ?? (sc ? clamp(Math.round(n), min, max) : Math.round(n));
      }
    }
    if (params.lens) {
      const resolved = resolveOptionByIdOrWord(ctrl?.lenses || [], params.lens, (l) => l.id, (l) => l.label);
      base.lens = resolved || (params.lens === "all" ? null : String(params.lens));
    }
    const rawFocus = params.focus ?? params.focusId;
    if (rawFocus) base.focusId = String(rawFocus);
    else if (params.item && target.geography.archetype === "board") {
      const marks = target.geography.spec;
      if (marks.some(m => m.onFocus === params.item || (m.id === params.item && m.onFocus))) base.focusId = params.item;
    }
    if (params.hops !== undefined) {
      const h = Number(params.hops);
      if (Number.isFinite(h)) base.hops = h === 2 ? 2 : 1;
    }
    const rawFilters = params.filters ?? params.filterIds;
    if (rawFilters) {
      const arr = String(rawFilters)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (arr.length) base.filterIds = arr;
    }
    return base;
  }
  MR.diagramParams = diagramParams;

  function applyDynamicParams(params, opts = {}) {
    if (!params || typeof params !== "object" || !MR.isDynamicChart()) return false;
    const keys = Object.keys(params);
    if (!keys.length) return false;
    stopDynamicPlay();
    const ch = MR.data.geography.chart;
    const ctrl = MR.dynamicControls || describeDynamicControls(MR.data);
    const base = defaultDynamicViewFor(MR.data);
    let presetBooks = null;

    // 1. Apply preset base first if specified (allowing explicit query params to override it!)
    if (ch !== "diagram" && params.preset && ctrl?.presets?.length) {
      const preset = resolvePreset(ctrl, params.preset);
      if (preset) {
        if (ch === "timeline") {
          if (Array.isArray(preset.books) && preset.books.length) presetBooks = [...preset.books];
          if (preset.projection) base.projection = preset.projection;
          if (preset.fitAxes !== undefined) base.fitAxes = Boolean(preset.fitAxes);
          if (Array.isArray(preset.domain) && preset.domain.length === 2) base.domain = [...preset.domain];
          if (preset.actor) base.actor = preset.actor;
          if (Array.isArray(preset.trackIds)) base.trackIds = [...preset.trackIds];
          if (preset.phaseId) base.phaseId = preset.phaseId;
          if (preset.loopId) base.loopId = preset.loopId;
          if (preset.linkFilter) base.linkFilter = preset.linkFilter;
          if (preset.variantDate !== undefined) base.variantDate = Boolean(preset.variantDate);
          if (preset.traceEventId) base.traceEventId = preset.traceEventId;
        } else if (ch === "genealogy") {
          if (preset.mode) base.mode = preset.mode;
          else if (preset.panelId) base.mode = "panel";
          else if (preset.focusId) base.mode = "cone";
          else if (preset.eraIndex != null) base.mode = "era";
          if (preset.panelId) base.panelId = preset.panelId;
          if (preset.focusId) base.focusId = preset.focusId;
          if (preset.direction) base.direction = preset.direction;
          if (preset.depth != null) base.depth = clamp(+preset.depth || 2, 1, 4);
          if (preset.edgeLens) base.edgeLens = preset.edgeLens;
          if (preset.eraIndex != null) base.eraIndex = +preset.eraIndex;
          if (preset.eraMode) base.eraMode = preset.eraMode;
          if (preset.showForms !== undefined) base.showForms = Boolean(preset.showForms);
          if (preset.dissolveErased !== undefined) base.dissolveErased = Boolean(preset.dissolveErased);
        }
      }
    }

    if (ch === "diagram") {
      Object.assign(base, diagramParams(MR.data, params, ctrl));
      if (MR.hasBoardBooks()) {
        const wanted = params.volumes || params.booksIdx ? MR.volumesFrom(MR.data, params).map(b => b.title)
          : (params.books || "").split("|");
        const matches = MR.cycles.filter(b => wanted.includes(b.title));
        MR.setBooks?.(matches, { fromPreset: true });
        base.activeBooks = matches.map(b => b.title);
      }
    }

    // 2. Layer explicit query parameters on top
    if (ch === "timeline") {
      const rawProj = params.proj ?? params.projection;
      if (rawProj) {
        const defProj = ctrl?.defaultProjection || "default";
        base.projection = rawProj === defProj ? "default" : String(rawProj);
      }
      const rawBooks = params.books
        ? String(params.books)
            .split("|")
            .map((s) => s.trim())
            .filter(Boolean)
        : params.volumes || params.booksIdx ? MR.volumesFrom(MR.data, params).map((b) => b.title)
        : presetBooks;
      if (rawBooks?.length) {
        const allMatched = (MR.data.books || []).filter((b) => rawBooks.includes(b.title));
        if (allMatched.length) {
          MR.setBooks?.(allMatched, { fromPreset: true });
          base.activeBooks = allMatched.filter((b) => b.unit !== "overview").map((b) => b.title);
        } else {
          base.activeBooks = [...rawBooks];
        }
      } else if (MR.selectedBooks?.length) {
        // A bare event following a book preset must clear the old drawer
        // selection as well as the timeline's filter and highlighting.
        MR.setBooks?.([], { fromPreset: true });
      }
      const rawDomain = params.domain;
      if (rawDomain) {
        const parts = String(rawDomain)
          .split(/,|\.\./)
          .map(Number);
        if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1]) && parts[1] > parts[0]) {
          base.domain = [parts[0], parts[1]];
        }
      }
      if (params.actor) {
        const resolved = resolveOptionByIdOrWord(ctrl?.actors || [], params.actor, (a) => a.id, (a) => a.label);
        base.actor = resolved || String(params.actor);
      }
      const rawPhase = params.phase ?? params.phaseId;
      if (rawPhase) {
        const resolved = resolveOptionByIdOrWord(ctrl?.phases || [], rawPhase, (p) => p.id, (p) => p.label);
        base.phaseId = resolved || String(rawPhase);
      }
      const rawLoop = params.loop ?? params.loopId;
      if (rawLoop) {
        const resolved = resolveOptionByIdOrWord(ctrl?.loops || [], rawLoop, (l) => l.id, (l) => l.label);
        base.loopId = resolved || String(rawLoop);
      }
      const rawLinks = params.links ?? params.linkFilter;
      if (rawLinks && ["all", "causal", "temporal", "none"].includes(rawLinks)) {
        base.linkFilter = rawLinks;
      }
      const rawAlt = parseBoolParam(params.alt ?? params.variantDate);
      if (rawAlt !== undefined) base.variantDate = rawAlt;
      const rawTrace = params.trace ?? params.traceEventId;
      if (rawTrace) base.traceEventId = String(rawTrace);
      const rawTracks = params.tracks ?? params.trackIds;
      if (rawTracks) {
        const arr = String(rawTracks)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        if (arr.length) base.trackIds = arr;
      }
      const rawFit = parseBoolParam(params.fit ?? params.fitAxes);
      if (rawFit !== undefined) base.fitAxes = rawFit;
    } else if (ch === "genealogy") {
      const validModes = new Set(["atlas", "panel", "cone", "era"]);
      if (params.mode && validModes.has(params.mode)) base.mode = params.mode;
      const rawPanel = params.panel ?? params.panelId;
      if (rawPanel) {
        const resolved = resolveOptionByIdOrWord(ctrl?.panels || [], rawPanel, (p) => p.id, (p) => p.label);
        if (resolved) {
          base.panelId = resolved;
          if (!params.mode) base.mode = "panel";
        }
      }
      const rawFocus = params.focus ?? params.focusId;
      if (rawFocus) {
        const nodes = MR.data.geography.nodes || [];
        const resolved = resolveOptionByIdOrWord(nodes, rawFocus, (n) => n.id, (n) => n.name);
        if (resolved) {
          base.focusId = resolved;
          if (!params.mode) base.mode = "cone";
        }
      }
      const rawDir = params.dir ?? params.direction;
      if (rawDir && ["both", "ancestors", "descendants"].includes(rawDir)) base.direction = rawDir;
      if (params.depth !== undefined) {
        const d = Number(params.depth);
        if (Number.isFinite(d)) base.depth = clamp(Math.round(d), 1, 4);
      }
      const rawLens = params.lens ?? params.edgeLens;
      if (rawLens && ["all", "blood", "political", "ontological"].includes(rawLens)) base.edgeLens = rawLens;
      const rawEra = params.era ?? params.eraIndex;
      if (rawEra !== undefined && ctrl?.eras?.length) {
        const n = Number(rawEra);
        if (rawEra !== "" && Number.isFinite(n) && /^\d+$/.test(String(rawEra).trim())) {
          base.eraIndex = clamp(Math.round(n), 0, ctrl.eras.length - 1);
          if (!params.mode) base.mode = "era";
        } else {
          const idx = ctrl.eras.findIndex((e) => e.id === rawEra || fold(e.id) === fold(rawEra) || fold(e.label) === fold(rawEra));
          if (idx >= 0) {
            base.eraIndex = idx;
            if (!params.mode) base.mode = "era";
          }
        }
      }
      const rawEraMode = params.eramode ?? params.eraMode;
      if (rawEraMode && ["cohort", "cumulative"].includes(rawEraMode)) base.eraMode = rawEraMode;
      const rawForms = parseBoolParam(params.forms ?? params.showForms);
      if (rawForms !== undefined) base.showForms = rawForms;
      const rawDissolve = parseBoolParam(params.dissolve ?? params.dissolveErased);
      if (rawDissolve !== undefined) base.dissolveErased = rawDissolve;
    }

    updateDynamicView(base, {
      tier: 1,
      refit: opts.refit !== false,
      force: true,
      skipUrlSync: Boolean(opts.fromHash),
    });
    if (params.preset && typeof window !== "undefined" && window.innerWidth > 720) {
      MR.setInspectorTab?.("view");
    }
    return true;
  }

  // ─────────────────────────── REVERSIBLE CROSS-SHEET NAVIGATION ───────────────────────────
  function cloneDynamicView(dv) {
    if (!dv || typeof dv !== "object") return null;
    const out = { ...dv };
    if (Array.isArray(dv.activeBooks)) out.activeBooks = [...dv.activeBooks];
    if (Array.isArray(dv.domain)) out.domain = [...dv.domain];
    if (Array.isArray(dv.trackIds)) out.trackIds = [...dv.trackIds];
    if (Array.isArray(dv.filterIds)) out.filterIds = [...dv.filterIds];
    if (dv.playhead && typeof dv.playhead === "object") out.playhead = { ...dv.playhead };
    return out;
  }

  function captureCurrentViewBox() {
    const leftInset = MR.drawerInsetLeft ? MR.drawerInsetLeft() : 0;
    const s = Math.max(1e-4, MR.scale || 1);
    const vw = Math.max(1, MR.viewW || 1400);
    const vh = Math.max(1, MR.viewH || 960);
    const x0 = clamp((leftInset - (MR.x || 0)) / s, 0, world[2]);
    const y0 = clamp((0 - (MR.y || 0)) / s, 0, world[3]);
    const x1 = clamp((vw - (MR.x || 0)) / s, 0, world[2]);
    const y1 = clamp((vh - (MR.y || 0)) / s, 0, world[3]);
    return [x0, y0, Math.max(10, x1 - x0), Math.max(10, y1 - y0)];
  }

  function captureNavSnapshot() {
    if (!MR.data) return null;
    const w = MR.data;
    const leftInset = MR.drawerInsetLeft ? MR.drawerInsetLeft() : 0;
    return {
      worldId: w.id,
      hash: MR.parseHashWorldId() === w.id ? location.hash : MR.formatHashRoute(w.id),
      worldName: w.name || w.title || w.id,
      title: w.title || "",
      chart: w.geography?.chart || "land",
      series: MR.activeSeries || "",
      selectedBookTitles: (MR.selectedBooks || []).map((b) => b.title),
      routeNames: (MR.routes || []).map((r) => r.name),
      activeRoute: MR.activeRoute || 0,
      currentStop: MR.current ?? -1,
      activeRegion: MR.activeRegion || "",
      dynamicView: cloneDynamicView(MR.dynamicView),
      viewBox: captureCurrentViewBox(),
      camera: {
        x: MR.x || 0,
        y: MR.y || 0,
        scale: MR.scale || 1,
        viewW: MR.viewW || 0,
        viewH: MR.viewH || 0,
        leftInset,
      },
      label: w.name || w.title || w.id,
    };
  }

  function renderNavBackPill() {
    const pill = $("navBackPill");
    if (!pill) return;
    const stack = MR.navReturnStack || [];
    if (!stack.length || MR.dom.main?.hidden) {
      pill.hidden = true;
      return;
    }
    const top = stack[stack.length - 1];
    const lbl = $("navBackLabel");
    const text = "Back to " + (top.label || top.worldName || top.worldId);
    if (lbl) lbl.textContent = text;
    const depthNote = stack.length > 1 ? ` · ${stack.length} steps in trail` : "";
    pill.title = `${text} (Alt+Left)${depthNote}`;
    pill.setAttribute("aria-label", text);
    pill.hidden = false;
  }

  function pushNavReturn(snap = captureNavSnapshot()) {
    if (!snap || !snap.worldId) return;
    if (!Array.isArray(MR.navReturnStack)) MR.navReturnStack = [];
    const cap = MR.MAX_NAV_RETURN || 8;
    while (MR.navReturnStack.length >= cap) MR.navReturnStack.shift();
    MR.navReturnStack.push(snap);
    renderNavBackPill();
  }

  function clearNavReturnStack() {
    if (Array.isArray(MR.navReturnStack)) MR.navReturnStack.length = 0;
    renderNavBackPill();
  }

  function navigateCrossSheet(targetWorld, applyTargetFn = null, opts = {}) {
    if (!targetWorld) return Promise.resolve(false);
    const snap = opts.skipSnapshot ? null : captureNavSnapshot();
    return MR.openReading(MR.formatHashRoute(targetWorld.id, opts.params), {
      configure(target) {
        if (opts.previousName) MR.previousName = opts.previousName;
        if (opts.series || opts.bookTitles || opts.previousName) {
          MR.selectMap(target, opts.series ?? null, opts.bookTitles ?? null);
        }
        applyTargetFn?.(target);
      },
      returnTo: snap && snap.worldId !== targetWorld.id ? snap : null,
    });
  }

  async function navigateBack() {
    const snap = MR.navReturnStack.at(-1);
    if (!snap?.hash) return false;
    // On a direct return, use the existing entry. Replacing the current
    // entry with a copy would make the next browser Back appear to do nothing.
    if (history.state?.sheetFrom === snap.hash) {
      history.back();
      return true;
    }
    return MR.openReading(snap.hash, { replace: true });
  }

  function restoreNavSnapshot(snap) {
    const target = MR.worldsById.get(snap.worldId);
    MR.selectMap(target, snap.series || null, snap.selectedBookTitles);
    if (MR.isDynamicChart(target) && snap.dynamicView) {
      const restored = cloneDynamicView(snap.dynamicView);
      const savedPlayhead = restored.playhead || null;
      restored.playhead = null;
      updateDynamicView(restored, { tier: 1, force: true, refit: false });
      if (savedPlayhead) {
        updateDynamicView({ playhead: savedPlayhead }, { tier: 2 });
      }
    } else if (!MR.isDynamicChart(target)) {
      if (snap.routeNames?.length && MR.mergedCatalog?.routes?.length) {
        const restoredRoutes = snap.routeNames
          .map((rn) => MR.mergedCatalog.routes.find((r) => r.name === rn))
          .filter(Boolean)
          .slice(0, MR.MAX_ROUTES)
          .map((r) => ({ ...r }));
        if (restoredRoutes.length) {
          MR.routes = restoredRoutes;
          MR.activeRoute = clamp(snap.activeRoute || 0, 0, MR.routes.length - 1);
          MR.refresh?.();
          if (snap.currentStop >= 0) MR.showStop?.(snap.currentStop, false);
        }
      }
      if (snap.activeRegion) {
        MR.setRegion?.(snap.activeRegion, { fitView: false, close: true });
      }
    }

    // Restore exact camera / viewBox
    const curLeft = MR.drawerInsetLeft ? MR.drawerInsetLeft() : 0;
    if (
      snap.camera &&
      Math.abs((MR.viewW || 0) - snap.camera.viewW) <= 2 &&
      Math.abs((MR.viewH || 0) - snap.camera.viewH) <= 2 &&
      Math.abs(curLeft - snap.camera.leftInset) <= 2
    ) {
      MR.anim = null;
      MR.x = snap.camera.x;
      MR.y = snap.camera.y;
      MR.scale = snap.camera.scale;
      if (snap.viewBox) MR.focused = [...snap.viewBox];
      MR.schedule?.(true);
    } else if (snap.viewBox) {
      MR.fit?.(snap.viewBox, false);
    }
  }

  // ─────────────────────────── ONE PERSON OR PLACE, EVERY SHEET ───────────────────────────
  // Sheets rebuilt from sources share entity ids. Older sheets join by name.
  const idsOf = (x) => [x?.entity_id || []].flat();
  const sharesId = (a, b) => idsOf(a).some((id) => idsOf(b).includes(id));

  function slashParts(str) {
    return String(str || "")
      .split(/\s*\/\s*/)
      .map(fold)
      .filter((p) => p.length >= 3);
  }

  function canonicalNamesForNode(node) {
    const out = new Set();
    const add = (s) => {
      const f = fold(s);
      if (f) out.add(f);
      for (const p of slashParts(s)) out.add(p);
    };
    if (!node) return out;
    const person = MR.lookupPerson?.(node.name);
    for (const n of new Set([node, ...(person?.node?.id === node.id ? person.account || [] : [])])) {
      add(n.name);
      for (const rn of n.routeNames || []) add(rn);
      for (const fm of n.forms || []) add(fm.name);
    }
    return out;
  }

  function timelineActorsFor(tlWorld) {
    const g = tlWorld?.geography;
    const seen = new Set();
    const out = [];
    for (const a of [...(g?.dynamic?.actors || []), ...(g?.ribbons || [])]) {
      const id = String(a.id || a.label || "");
      if (!id || seen.has(id)) continue;
      seen.add(id);
      out.push({ id, label: String(a.label || a.id || ""), entity_id: a.entity_id });
    }
    return out;
  }

  // A figure is what a card stands for, whichever sheet the card is on.
  function figureOf(source) {
    const names = source.at && source.name && MR.data.geography.nodes ? canonicalNamesForNode(source)
      : new Set([source.name, source.label, ...(source._names || [])].filter(Boolean).flatMap((n) => [fold(n), ...slashParts(n)]));
    return { entity_id: idsOf(source), names, id: source.id, label: source.name || source.label || source.title };
  }

  // Shared ids decide. A name counts only where one side has no id.
  function matches(figure, thing, thingNames) {
    if (figure.entity_id.length && idsOf(thing).length) return sharesId(figure, thing);
    return thingNames.some((n) => figure.names.has(fold(n)));
  }

  function journeysOf(figure, w) {
    return (w.books || []).flatMap((book, bookIdx) => book.routes
      .filter((r) => !r.members && matches(figure, r, [r.name]))
      .map((route) => ({ book, bookIdx, route })));
  }

  function actorsOf(figure, tlWorld) {
    const all = timelineActorsFor(tlWorld);
    const byId = all.filter((a) => sharesId(figure, a));
    if (byId.length) return byId;
    // A shared label such as "Ada & Ben" names nobody in particular.
    const found = all.filter((a) => !(figure.entity_id.length && idsOf(a).length) &&
      ((figure.id && fold(a.id) === fold(figure.id)) || figure.names.has(fold(a.label)) ||
        (!/[,&]/.test(a.label) && slashParts(a.label).some((p) => figure.names.has(p)))));
    return found.length === 1 ? found : [];
  }

  // The events a person lives through, and those that only speak of them.
  // A sheet that states roles lists in actors who is on stage, and in roles who
  // is told about. On an older sheet an actor may only be remembered, so
  // presence needs the person's own journey: a stop that cites the event, or a
  // stop at its place in the same volume. Without a journey the event must
  // name them.
  function eventsOf(figure, tlWorld) {
    const g = tlWorld?.geography;
    if (!g?.events) return { present: [], told: [] };
    const acting = new Set(actorsOf(figure, tlWorld).map((a) => fold(a.id)));
    const roleIn = (e) => figure.entity_id.map((id) => e.roles?.[id]).find(Boolean);
    const listed = (e) => (e.actors || []).some((a) => acting.has(fold(a)) || (figure.id && fold(a) === fold(figure.id)));
    const presentById = (e) => Array.isArray(e.present_ids) && figure.entity_id.some((id) => e.present_ids.includes(id));
    const cited = new Set();
    const walked = new Map();
    let ownJourney = false;
    for (const w of [MR.data, ...MR.companionsFor(MR.data)]) {
      if (MR.isDynamicChart(w)) continue;
      for (const { book, route } of journeysOf(figure, w)) {
        ownJourney = true;
        if (!walked.has(book.title)) walked.set(book.title, new Set());
        for (const s of route.stops) walked.get(book.title).add(w.places?.ids?.[s] || fold(s));
        for (const v of route.visits || []) for (const l of v.links || []) {
          const to = MR.parseHashRoute(l.hash);
          if (to.worldId === tlWorld.id && to.params.event) cited.add(to.params.event);
        }
      }
    }
    const spoken = [...figure.names].filter((n) => n.length >= 4);
    const inText = (e) => spoken.some((n) => hasWordPhrase(fold(e.name), n) || hasWordPhrase(fold(e.name), n + "s"));
    const inVolume = (e) => !e.books?.length || !ownJourney || e.books.some((b) => walked.has(b));
    const there = (e) => (e.place_ids || []).some((p) => (e.books || []).some((b) => walked.get(b)?.has(p)));
    let found;
    if (figure.entity_id.length && g.events.some((e) => e.present_ids)) {
      found = g.events.filter((e) => presentById(e) || (acting.size && listed(e) && (roleIn(e) || "present") === "present"));
    } else if (figure.entity_id.length && acting.size && g.events.some((e) => e.roles)) {
      found = g.events.filter((e) => listed(e) && (roleIn(e) || "present") === "present");
    } else {
      // Where the stops cite events, those are the ones the person lives through.
      // The same place in the same volume can also hold an event long before.
      found = g.events.filter((e) => cited.size ? cited.has(e.id) : listed(e) && there(e));
      if (!found.length) found = g.events.filter((e) => inVolume(e) && (inText(e) || (listed(e) && !figure.entity_id.length)));
    }
    // First as the books tell it. The earliest date can lie long before birth.
    const rank = (b) => { const i = MR.volumeAt(b, tlWorld.title); return i < 0 ? Infinity : i; };
    const at = (e) => Math.min(...(e.books?.length ? e.books : [""]).map(rank));
    const inOrder = (list) => list.sort((a, b) => (at(a) - at(b) || 0) || (a.t ?? Infinity) - (b.t ?? Infinity));
    return { present: inOrder(found), told: inOrder(g.events.filter((e) => !found.includes(e) && (roleIn(e) || listed(e)))) };
  }

  const presentEvents = (figure, tlWorld) => eventsOf(figure, tlWorld).present;

  function cardsOf(figure, w) {
    const spec = w.geography?.spec;
    return Array.isArray(spec) && figure.entity_id.length ? spec.filter((m) => m.id && sharesId(figure, m)) : [];
  }

  function nodeOf(figure, w) {
    const nodes = w.geography?.nodes || [];
    const byId = nodes.filter((n) => sharesId(figure, n));
    if (byId.length) return byId[0];
    const named = nodes.filter((n) => !(figure.entity_id.length && idsOf(n).length) &&
      [n.name, ...(n.routeNames || [])].some((x) => figure.names.has(fold(x))));
    return named.length === 1 ? named[0] : null;
  }

  function row(w, action, data, text, detail = "") {
    const attrs = Object.entries(data).filter(([, v]) => v).map(([k, v]) => ` data-xref-${k}="${esc(v)}"`).join("");
    return `<button type="button" class="also-row" data-xref-action="${action}" data-xref-world="${esc(w.id)}"${attrs}>` +
      `<span class="chart-dot ${esc(MR.chartKeyFor(w))}" aria-hidden="true"></span><span>${esc(text)}</span>${detail ? `<small>${esc(detail)}</small>` : ""}</button>`;
  }

  // Why an event names somebody who is not there.
  const ROLES = { subject: "told about", teller: "tells of it", descendant: "a descendant is there", mentioned: "only named", voice: "speaks from elsewhere" };

  // Every other sheet that holds this figure, one row each.
  function alsoOn(figure, skip = new Set()) {
    const rows = [];
    for (const w of MR.companionsFor(MR.data)) {
      const chart = w.geography?.chart;
      if (chart === "genealogy") {
        const node = nodeOf(figure, w);
        if (node) rows.push(row(w, "gen-cone", { node: node.id }, "Family tree", node.name === figure.label ? "" : node.name));
      } else if (chart === "timeline") {
        const { present: [event], told: [told] } = eventsOf(figure, w);
        const actor = actorsOf(figure, w)[0]?.id;
        if (event && skip.has(MR.formatHashRoute(w.id, { event: event.id }))) continue;
        if (event) rows.push(row(w, "tl-follow", { actor, event: event.id }, "Timeline", "from " + event.name));
        // Somebody who is only spoken of has no lifeline to follow.
        else if (told) rows.push(row(w, "tl-follow", { event: told.id }, "Timeline", "mentioned in " + told.name));
      } else if (chart === "diagram") {
        const cards = cardsOf(figure, w);
        if (cards.length) rows.push(row(w, "board-item", { item: cards[0].id }, MR.shortMapLabel(w), cards.length > 1 ? cards.length + " cards" : cards[0].name || cards[0].title || ""));
      } else {
        const found = journeysOf(figure, w);
        if (!found.length) continue;
        // One id is one joined journey. Without it, each name has its own.
        const byName = Map.groupBy(found, (f) => sharesId(figure, f.route) ? "" : f.route.name);
        for (const group of byName.values()) {
          const books = [...new Set(group.map((f) => f.book))];
          const name = group[0].route.name;
          rows.push(row(w, "map-route", { books: MR.formatVolumes(w, books), traveler: MR.slug(name) },
            (byName.size > 1 ? name + " · " : "") + MR.shortMapLabel(w), books.length > 1 ? books.length + " volumes" : books[0].title));
        }
      }
    }
    return rows;
  }

  MR.eventNames = (event, place) => {
    const q = fold(place);
    return q.length >= 4 && (hasWordPhrase(fold(event.name), q) || hasWordPhrase(fold(event.locator), q));
  };

  // Where an event happens, the main place first. When a place has no mark,
  // walk MR.data.geography.placeParents (up to depth 8, matching crosslink.js)
  // as well as w.places.within[name] to find the nearest enclosing mark, and say so.
  function mapPlacesFor(ev, maps) {
    const out = [];
    const placeParents = MR.data?.geography?.placeParents || null;
    const placeIds = ev.mobilePlace ? MR.spatialPlaceIds(ev) : ev.place_ids;
    for (const w of maps) {
      const names = MR.drawnPlaces?.(w.places || {}) || [];
      if (placeIds) {
        const ids = w.places?.ids || {};
        const byPlaceId = new Map();
        for (const [n, pid] of Object.entries(ids)) {
          if (!pid) continue;
          let arr = byPlaceId.get(pid);
          if (!arr) byPlaceId.set(pid, (arr = []));
          arr.push(n);
        }
        const withinById = new Map();
        for (const [childKey, parentVal] of Object.entries(w.places?.within || {})) {
          const cid = ids[childKey] || childKey;
          const pid = ids[parentVal] || parentVal;
          if (cid && pid && cid !== pid && !withinById.has(cid)) withinById.set(cid, pid);
        }
        const found = new Map();
        for (let idx = 0; idx < placeIds.length; idx++) {
          let cur = placeIds[idx];
          for (let depth = 0; depth < 8 && cur; depth++) {
            const all = byPlaceId.get(cur) || [];
            const drawn = all.find((n) => names.includes(n));
            const name = drawn || all.map((n) => w.places.within?.[n]).find((n) => names.includes(n));
            if (name) {
              const direct = depth === 0 && Boolean(drawn);
              const rank = idx + (direct ? 0 : 0.25 + depth * 0.05 + (drawn ? 0 : 0.1));
              if (direct || !found.has(name) || rank < found.get(name).rank) {
                const label = placeIds[idx] === ev.mobilePlace?.at ? ev.mobilePlace.label + " · " + name : name;
                found.set(name, { near: !direct, rank, label });
              }
              break;
            }
            cur = (placeParents && placeParents[cur]) || withinById.get(cur) || null;
          }
        }
        for (const [name, info] of found) out.push({ world: w, name, ...info });
        continue;
      }
      const hits = names.filter((n) => MR.eventNames(ev, n));
      // "Minas" inside "Minas Tirith" is the same mention.
      const longest = hits.filter((n) => !hits.some((o) => o.length > n.length && hasWordPhrase(fold(o), fold(n))));
      if (new Set(longest.map(fold)).size === 1) out.push({ world: w, name: longest[0], rank: 999 });
    }
    out.sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
    const books = new Set(ev.books || []);
    const inVolume = out.filter((o) => (o.world.books || []).some((b) => books.has(b.title)));
    return inVolume.length ? inVolume : ev.place_ids ? out : new Set(out.map((o) => o.world)).size === 1 ? out : [];
  }

  function crossSheetActionsForCallout(ctx) {
    if (!ctx || !MR.data || !MR.companionsFor(MR.data).length) return [];
    if (ctx.kind === "gnode" && ctx.node) return alsoOn(figureOf(ctx.node));
    if (ctx.kind === "ditem" && ctx.item) {
      const spec = MR.data.geography.spec;
      const mark = Array.isArray(spec) && spec.find((m) => m.id === ctx.item.id);
      return mark && idsOf(mark).length ? alsoOn(figureOf(mark)) : [];
    }
    if (ctx.kind === "tevent" && ctx.event) {
      const ev = ctx.event;
      const companions = MR.companionsFor(MR.data);
      const out = mapPlacesFor(ev, companions.filter((w) => !MR.isDynamicChart(w)))
        .map((p) => row(p.world, "map-place", { place: MR.slug(p.name) }, p.label || p.name, (p.near ? "nearest mark · " : "") + MR.shortMapLabel(p.world)));
      const tree = companions.find((w) => w.geography?.nodes);
      if (!tree) return out;
      const byId = new Map(timelineActorsFor(MR.data).map((a) => [fold(a.id), a]));
      const nodes = new Map();
      for (const a of ev.actors || []) {
        const actor = byId.get(fold(a)) || { id: a, label: a };
        for (const id of idsOf(actor).length ? idsOf(actor) : [undefined]) {
          const node = nodeOf(figureOf({ ...actor, entity_id: id }), tree);
          if (node) nodes.set(node.id, [node, "Family tree"]);
        }
      }
      for (const id of ev.present_ids || []) {
        const node = nodeOf({ entity_id: [id], names: new Set() }, tree);
        if (node && !nodes.has(node.id)) nodes.set(node.id, [node, "Family tree"]);
      }
      for (const [id, role] of Object.entries(ev.roles || {})) {
        const node = nodeOf({ entity_id: [id], names: new Set() }, tree);
        if (node && !nodes.has(node.id)) nodes.set(node.id, [node, "Family tree · " + (ROLES[role] || role)]);
      }
      return [...out, ...[...nodes.values()].map(([n, detail]) => row(tree, "gen-cone", { node: n.id }, n.name, detail))];
    }
    if (ctx.kind === "stop") {
      const visible = Array.isArray(ctx.visibleRoutes) ? ctx.visibleRoutes : [];
      const active = MR.routes?.[MR.activeRoute];
      const route = visible.includes(active) ? active : visible.length === 1 ? visible[0] : null;
      if (!route || route.members) return [];
      // A stop that already cites an event needs no second link to it.
      const cited = new Set((route.visits?.[MR.current]?.links || []).map((l) => l.hash));
      return alsoOn(figureOf(route), cited);
    }
    return [];
  }

  function handleCrossSheetAction(btn) {
    const d = btn?.dataset;
    const target = d && (MR.worldsById?.get(d.xrefWorld) || MR.companionsFor(MR.data).find((w) => w.id === d.xrefWorld));
    if (!target) return false;
    const params = {
      "tl-follow": { actor: d.xrefActor, event: d.xrefEvent },
      "gen-cone": { mode: "cone", focus: d.xrefNode, node: d.xrefNode },
      "board-item": { item: d.xrefItem },
      "map-route": { volumes: d.xrefBooks, journey: d.xrefTraveler },
      "map-place": { place: d.xrefPlace },
    }[d.xrefAction];
    if (!params) return false;
    navigateCrossSheet(target, null, { params });
    return true;
  }

  MR.defaultDynamicViewFor = defaultDynamicViewFor;
  MR.describeDynamicControls = describeDynamicControls;
  MR.initDynamicView = initDynamicView;
  MR.initDynamicForWorld = initDynamicView;
  MR.renderDynamicUI = renderDynamicUI;
  MR.updateDynamicView = updateDynamicView;
  MR.updateDynamicReadout = updateDynamicReadout;
  MR.hasDynamicScrubber = hasDynamicScrubber;
  MR.isDynamicScrubberActive = isDynamicScrubberActive;
  MR.hasActiveDynamicOverlay = hasActiveDynamicOverlay;
  MR.toggleDynamicScrubber = toggleDynamicScrubber;
  MR.closeDynamicScrubber = closeDynamicScrubber;
  MR.toggleDynamicPlay = toggleDynamicPlay;
  MR.stopDynamicPlay = stopDynamicPlay;
  MR.stepDynamic = stepDynamic;
  MR.applyDynamicPreset = applyDynamicPreset;
  MR.resetDynamicView = resetDynamicView;
  MR.focusTimelinePlayheadOn = focusTimelinePlayheadOn;
  MR.traceTimelineChain = traceTimelineChain;
  MR.focusGenealogyCone = focusGenealogyCone;
  MR.focusGenealogyPanel = focusGenealogyPanel;
  MR.handleDynamicHit = handleDynamicHit;
  MR.handleCalloutDynamicAction = handleCalloutDynamicAction;
  MR.unwindDynamicOnEsc = unwindDynamicOnEsc;
  MR.getDynamicSummary = getDynamicSummary;
  MR.syncDynamicUrlHash = syncDynamicUrlHash;
  MR.copyDynamicLink = copyDynamicLink;
  MR.applyDynamicParams = applyDynamicParams;
  MR.captureNavSnapshot = captureNavSnapshot;
  MR.restoreNavSnapshot = restoreNavSnapshot;
  MR.renderNavBackPill = renderNavBackPill;
  MR.pushNavReturn = pushNavReturn;
  MR.clearNavReturnStack = clearNavReturnStack;
  MR.navigateCrossSheet = navigateCrossSheet;
  MR.navigateBack = navigateBack;
  MR.crossSheetActionsForCallout = crossSheetActionsForCallout;
  MR.presentEvents = (source, timeline) => presentEvents(figureOf(source), timeline);
  MR.handleCrossSheetAction = handleCrossSheetAction;
  MR.bindDynamicEvents = bindDynamicEvents;
})(_MR);
