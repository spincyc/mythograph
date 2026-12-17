// Spoken descriptions use the selected record and its own clock, never screen
// pixels, animation frames or an assumed common chronology.
(() => {
  const trips = typeof module !== "undefined" ? require("../journeys") : _MR.trips;
  const plain = value => (Array.isArray(value) ? value.join(" ") : String(value ?? "")).replace(/\s+/g, " ").trim();
  const say = (...parts) => parts.map(plain).filter(Boolean).map(s => /[.!?]$/.test(s) ? s : s + ".").join(" ");
  const value = v => plain(v) || "unavailable";
  const byId = (rows, id) => rows?.find(r => r.id === id);
  const name = (rows, id) => {
    const r = byId(rows, id);
    return value(r?.name ?? r?.label);
  };
  const calendar = g => {
    const label = g.calendar || g.spec?.calendar;
    return label && "Local calendar " + label;
  };
  function witness(r) {
    const status = r.evidence || r.certainty || r.status;
    return say(r.witness && "Witness " + r.witness, status && "Evidence " + status, r.locator);
  }

  function sheetSummary({ title, name, geography: g }) {
    const type = g.chart === "diagram" ? g.archetype.replaceAll("-", " ") + " diagram" : g.chart || "land";
    return say(title, name === title ? "" : name, type, calendar(g));
  }

  function stopSummary(world, place, route, index) {
    const { geography: g, places } = world;
    const reading = route?.visits?.[index];
    const visit = route && say(route.name, "Stop " + (index + 1) + " of " + route.stops.length,
      reading?.label, reading?.locator, reading?.note);
    const interruption = route && trips.breakBefore(world, route, index);
    const level = g.levels?.levels?.find(l => l.name === place);
    if (level) {
      const status = level.canonical === true ? "listed" : level.canonical === false ? "reconstructed" : "unclassified";
      return say(visit, place, "Level " + value(level.level) + ", " + status, level.summary, interruption);
    }
    const point = key => places.settlements?.[key] || places.estimates?.[key] || places.details?.[key];
    const here = point(place);
    const prev = !interruption && route?.stops[index - 1];
    const there = prev && point(prev);
    const estimate = g.allEstimated || Object.hasOwn(places.estimates || {}, place);
    const type = g.chart === "stars" ? "chart" : g.chart === "elevation" ? "section" : "map";
    let position = "";
    if (Array.isArray(here) && Array.isArray(there) && prev !== place && type !== "section") {
      const split = (axis, i) => g.panels?.[axis]?.some(v => (here[i] < v) !== (there[i] < v));
      const dx = here[0] - there[0], dy = here[1] - there[1];
      if ((dx || dy) && !split("x", 0) && !split("y", 1)) {
        const sides = [];
        if (Math.abs(dy) * 2 >= Math.abs(dx)) sides.push(dy < 0 ? "above" : "below");
        if (Math.abs(dx) * 2 >= Math.abs(dy)) sides.push(dx < 0 ? "left of" : "right of");
        position = "Drawn " + sides.join(" and ") + " " + prev;
      }
    }
    return say(visit, place, here?.[6], estimate ? "Estimated " + type + " position" : "Mapped landmark", interruption || position);
  }

  function band(bands, key, coordinate) {
    const b = bands?.find(b => b[key + "0"] <= coordinate && coordinate < b[key + "1"]);
    return value(b?.label || b?.lines?.[0]);
  }

  // The scene's hit IDs join back to records in the original sheet, even
  // when a lens has reordered the columns or filtered the visible entries.
  function diagramSummary(g, item) {
    const { spec: s, archetype } = g;
    const { id, meta = {} } = item;
    const describe = (r, ...parts) => say(...parts, witness(r), calendar(g));
    switch (archetype) {
      case "matrix": {
        const column = byId(s.columns, meta.entityId);
        const row = column && s.rows.find(r => id === "cell_" + r.id + "_" + column.id);
        if (row) return describe(item, row.label, "Column " + value(column.title), value(item.subtitle));
        break;
      }
      case "flow": {
        const stage = byId(s.stages, meta.entityId);
        if (stage && meta.kind === "stage") {
          const amount = Number.isFinite(stage.strength) && s.ribbon?.unit && s.ribbon.source
            ? [stage.strength, s.ribbon.unit] : stage.eventLabel;
          return describe(stage, stage.place, stage.date, amount,
            stage.metric != null ? [s.metricSeries?.unit, stage.metric] : "");
        }
        break;
      }
      case "cosmology": {
        const step = s.spine?.steps?.find((r, i) => id === (r.id || "spine_" + i));
        if (step) return describe(step, "Step " + value(step.step), step.label, step.sub, step.note);
        break;
      }
      case "epistemic": {
        const entity = byId(s.entities, id);
        if (entity) {
          const transfer = s.transfers?.find(t => t.from === id);
          return describe(entity, entity.label, transfer && [transfer.label || transfer.kind, name(s.entities, transfer.to)],
            entity.sublabel, byId(s.tiers, entity.tier)?.certainty);
        }
        break;
      }
      case "faction-board": {
        const nodes = s.zones.flatMap(z => z.nodes);
        const node = byId(nodes, id);
        if (node) {
          const edge = s.edges?.find(e => e.from === id);
          return say(node.name, node.role, node.status, edge && ["To", name(nodes, edge.to)], edge?.kind, edge?.label, node.locator);
        }
        break;
      }
      case "phase-space": {
        const r = byId(s.entities, meta.clickPatch?.focusId || id);
        if (r) return describe(r, r.name, "Horizontal band " + band(s.xAxis?.bands, "u", r.x),
          "Vertical band " + band(s.yAxis?.bands, "v", r.y), r.fate);
        break;
      }
      case "mandala": {
        const b = s.bridges?.find(r => id === "bridge_" + r.id);
        if (b) return describe(b, b.name, [name(s.tracks, b.fromTrack), "to", name(s.tracks, b.toTrack)],
          b.bidirectional === true ? "both directions" : b.bidirectional === false ? "one way" : "direction unavailable", b.timeLabel);
        const node = s.nodes?.find(r => id === "node_" + r.id);
        if (node) return describe(node, node.label, name(s.tracks, node.track), node.timeLabel);
        break;
      }
      case "cast-hierarchy": {
        const tier = s.tiers.find(t => byId(t.cells, id));
        if (tier) {
          const cell = byId(tier.cells, id);
          return describe(cell, "Rank " + value(tier.rank), cell.name, cell.role, cell.infix);
        }
        break;
      }
      case "itinerary": {
        const r = byId(s.samples, id);
        if (r) return describe(r, name(s.travelers, r.travelerId), name(s.stations, r.stationId),
          r.kind, r.clock, [r.unit, value(r.position)]);
        break;
      }
      case "ledger": {
        const r = byId(s.entries, id);
        if (r) return describe(r, r.asset, r.kind, [r.actor, "and", r.object], r.qualitative, r.condition);
        break;
      }
      case "testimony": {
        if (meta.kind === "witness") return describe(item, item.title, item.subtitle, item.badges, item.note);
        const r = byId(s.actions, meta.entityId || id);
        if (r) return describe(r, r.actor, r.kind, name(s.carriers, r.carrier), r.claim);
        break;
      }
      case "forks": {
        const r = byId(s.transitions, id);
        if (r) return describe(r, [name(s.states, r.from), "to", name(s.states, r.to)], r.mode, "Condition " + value(r.guard));
        const state = byId(s.states, id);
        if (state) return describe(state, state.label, state.scope);
        break;
      }
      case "score": {
        const r = byId(s.cues, id);
        if (r) return describe(r, name(s.staves, r.lane), "Line " + value(r.line), r.agent, r.sound, "Marking " + value(r.dynamic));
        break;
      }
      case "concordance": {
        if (["scene", "inset", "event"].includes(meta.kind)) {
          return describe(item, item.title, item.subtitle, item.badges, item.note);
        }
        const row = byId(s.rows, meta.unitId);
        if (row) return describe(row, row.label, name(s.motifs, meta.motifId),
          "Matches " + value(meta.count), "Tokens " + value(row.tokens));
        break;
      }
      case "board":
        return describe(item, item.title, item.subtitle, item.note);
    }
    // Headings, legends and supporting annotations also have selectable hits.
    return describe(item, item.title, item.subtitle, item.badges);
  }

  function hitSummary(g, hit) {
    if (hit.item) return diagramSummary(g, hit.item);
    if (hit.event) {
      const e = hit.event;
      return say(e.name, "Local date " + value(e.date), e.altDate && "Alternate date " + e.altDate,
        e.readingOrder != null ? "Reading position " + e.readingOrder : "", witness(e), calendar(g));
    }
    if (hit.node) {
      const n = hit.node;
      return say(n.name, n.kind, n._houseObj?.name, n.era, n.dates, n.epithet, witness(n));
    }
    if (hit.edge || hit.link) {
      const r = hit.edge || hit.link;
      return say(r.kind, [r.fromNode?.name || r.fromEv?.name, "to", r.toNode?.name || r.toEv?.name],
        r.label, witness(r), calendar(g));
    }
    const r = hit.union || hit.span || hit.ribbon;
    return r ? say(r.kind, r.partnerNodes?.map(p => p.name).join(" and "), r.label, r.dates, witness(r), calendar(g)) : "";
  }

  function viewSummary(chart, view, controls) {
    if (!view || !controls) return "";
    if (chart === "timeline") {
      const id = view.projection === "default" ? controls.defaultProjection : view.projection;
      return say("Projection " + (byId(controls.projections, id)?.label || id || "default"));
    }
    const id = view.mode || controls.defaultMode || "all";
    return say("Mode " + (byId(controls.modes, id)?.label || id));
  }

  const api = { sheetSummary, stopSummary, hitSummary, viewSummary };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
    return;
  }

  const MR = _MR;
  // Merge a deep link's sheet, projection and selection in one polite update.
  // Subsequent selections replace only the pending selection.
  const view = () => viewSummary(MR.data.geography.chart, MR.dynamicView, MR.dynamicControls);
  let timer, lastView, pending = {};
  function announce(key, message) {
    clearTimeout(timer);
    pending[key] = message;
    const world = MR.data;
    timer = setTimeout(() => {
      if (world === MR.data && !MR.dom.main.hidden) {
        const region = MR.$("atlasLiveRegion");
        const text = say(pending.sheet, pending.view, pending.selection);
        if (region.textContent !== text) region.textContent = text;
      }
      pending = {};
    }, 250);
  }
  MR.a11y = {
    clear() {
      clearTimeout(timer);
      pending = {};
      MR.$("atlasLiveRegion").textContent = "";
    },
    sheet() {
      lastView = view();
      pending = { view: lastView };
      announce("sheet", sheetSummary(MR.data));
    },
    viewChanged() {
      const current = view();
      if (current !== lastView) announce("view", current);
      lastView = current;
    },
    stop: (place, route, index) => announce("selection", stopSummary(MR.data, place, route, index)),
    hit: hit => announce("selection", hitSummary(MR.data.geography, hit)),
  };
})();
