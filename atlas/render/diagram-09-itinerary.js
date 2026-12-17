// Mythograph v3 Diagram Archetype 09: "itinerary" (Marey Space-Time Itinerary Chart)
// Pure AtlasScene declarative vector renderer with 100% SVG/Canvas2D parity across Folio, Obsidian & Ink themes.
// Enforces Marey's invariants: explicit clock/unit scale breaks, ordinal sequence vs calibrated distance,
// horizontal confirmed dwell bars separated from sightings, requested stays, and uncertain transit gaps.
((sceneMod, registry) => {
  "use strict";
  if (!sceneMod || !registry) return;

  const S = sceneMod;
  const { W, H, num, r1, r2, colorMix, luminance, estWidth, wrapText, fitText, truncate, drawPlateChrome } = S;

  const TRAVELER_PALETTE = [
    "#1f5a7a", // maritime sapphire
    "#9c2f24", // cinnabar vermilion
    "#2b6144", // botanical viridian
    "#7c4d1a", // umber ochre
    "#6a3a7a", // royal plum
    "#3a5f6b", // slate teal
  ];

  const INK_DASHES = [null, [6.5, 3.2], [2.2, 2.6], [7.5, 2.5, 2.0, 2.5], [10, 3.5], [4, 2.5]];

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, num(v, lo)));
  }

  const TYPE_ALLOWANCE = 1.13;
  function upperWidth(str, size, ls = 0) {
    return estWidth(str, size, { ls }) * TYPE_ALLOWANCE;
  }

  function cleanStr(v, fb = "") {
    if (v === undefined || v === null) return fb;
    const s = String(v).trim();
    return s || fb;
  }

  function slugId(str, fb = "item") {
    const s = cleanStr(str, fb)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return s || fb;
  }

  function normKind(raw) {
    const k = cleanStr(raw, "stop").toLowerCase().replace(/[\s_]+/g, "-");
    if (k === "dwell" || k === "stay" || k === "confirmed-dwell" || k === "confirmed-stay") return "dwell";
    if (k === "requested-dwell" || k === "requested-stay" || k === "invitation" || k === "proposed-dwell" || k === "proposed") {
      return "requested-dwell";
    }
    if (k === "sighting" || k === "view" || k === "offshore-sighting") return "sighting";
    if (k === "report" || k === "retrospective" || k === "testimony" || k === "recalled") return "report";
    if (k === "departure" || k === "depart" || k === "embark") return "departure";
    if (k === "arrival" || k === "arrive" || k === "landfall") return "arrival";
    if (k === "elapsed" || k === "passage" || k === "waypoint") return "elapsed";
    if (k === "uncertain" || k === "unplaced" || k === "estimated" || k === "gap") return "uncertain";
    return "stop";
  }

  function normEvidence(raw) {
    const e = cleanStr(raw, "primary").toLowerCase();
    if (e === "secondary" || e === "inferred" || e === "disputed") return e;
    return "primary";
  }

  function isConfirmedStopKind(kind) {
    return kind === "dwell" || kind === "departure" || kind === "arrival" || kind === "elapsed" || kind === "stop";
  }

  function isVerifiedSample(sm) {
    return (
      isConfirmedStopKind(sm.kind) &&
      !sm.uncertain &&
      sm.status !== "unplaced" &&
      sm.status !== "estimated" &&
      sm.evidence !== "disputed" &&
      sm.evidence !== "inferred"
    );
  }

  function kindMeta(kind, T) {
    const map = {
      dwell: { label: "CONFIRMED DWELL", short: "Dwell", color: T.accent3 },
      "requested-dwell": { label: "REQUESTED STAY", short: "Requested", color: T.highlight },
      sighting: { label: "SIGHTING", short: "Sighting", color: T.accent2 },
      report: { label: "RETROSPECTIVE REPORT", short: "Report", color: T.accent4 },
      departure: { label: "DEPARTURE", short: "Depart", color: T.trim },
      arrival: { label: "ARRIVAL", short: "Arrive", color: T.accent3 },
      elapsed: { label: "ELAPSED MARK", short: "Elapsed", color: T.accent2 },
      uncertain: { label: "UNPLACED / ESTIMATED", short: "Uncertain", color: T.accent },
      stop: { label: "WAYPOINT", short: "Stop", color: T.trim },
    };
    const info = map[kind] || map.stop;
    return {
      ...info,
      stroke: T.ink ? "#181818" : T.stroke(info.color),
      fill: T.ink ? "#f2f2f2" : T.fill(info.color),
      text: T.ink ? "#141414" : T.text(info.color),
    };
  }

  function formatUnitValue(val, unit, compact = false) {
    const n = num(val, 0);
    const vStr = Math.abs(n - Math.round(n)) < 0.001 ? String(Math.round(n)) : String(r1(n));
    const u = cleanStr(unit, "");
    if (!u) return vStr;
    if (compact) {
      if (u === "day" || u === "days") return `${vStr}d`;
      if (u === "month" || u === "months") return `${vStr}mo`;
      if (u === "hour" || u === "hours") return `${vStr}h`;
      if (u === "year" || u === "years") return `${vStr}y`;
      return `${vStr} ${u}`;
    }
    const plural = Math.abs(n - 1) > 0.001 && !u.endsWith("s") ? `${u}s` : u;
    return `${vStr} ${plural}`;
  }

  const isOrdinalUnit = unit => /^steps?$/i.test(unit);

  function formatSampleRange(sm) {
    const pos = num(sm.position, 0);
    const end = sm.end !== null && sm.end !== undefined ? num(sm.end, pos) : null;
    if (end !== null && end > pos && !isOrdinalUnit(sm.unit)) {
      const dur = end - pos;
      return `${formatUnitValue(pos, "", true)}–${formatUnitValue(end, sm.unit, false)} (${formatUnitValue(dur, sm.unit, false)})`;
    }
    return formatUnitValue(pos, sm.unit, false);
  }

  // Pure inline vector iconography (zero Unicode fallback glyphs)
  function drawEvidencePip(scene, evidence, cx, cy, r, T, layer = "nodes") {
    const ev = normEvidence(evidence);
    const fg = T.ink
      ? "#181818"
      : ev === "primary"
        ? T.accent3
        : ev === "inferred"
          ? T.highlight
          : ev === "disputed"
            ? T.accent
            : T.accent2;
    if (ev === "primary") {
      scene.circle(cx, cy, r, { fill: fg, stroke: fg, sw: 0.75, layer });
    } else if (ev === "secondary" || ev === "inferred") {
      scene.circle(cx, cy, r, { fill: T.panel, stroke: fg, sw: 1.05, layer });
      scene.path(`M${r2(cx)} ${r2(cy - r)} A${r2(r)} ${r2(r)} 0 0 0 ${r2(cx)} ${r2(cy + r)} Z`, {
        fill: fg,
        stroke: "none",
        layer,
      });
    } else {
      scene.circle(cx, cy, r, { fill: T.panel, stroke: fg, sw: 1.2, layer });
      scene.circle(cx, cy, r * 0.36, { fill: fg, stroke: "none", layer });
    }
  }

  function drawSightingEye(scene, cx, cy, r, strokeCol, bgCol, layer = "nodes") {
    const rx = r * 1.45;
    const ry = r * 0.85;
    const d =
      `M${r2(cx - rx)} ${r2(cy)} ` +
      `Q${r2(cx)} ${r2(cy - ry * 1.6)} ${r2(cx + rx)} ${r2(cy)} ` +
      `Q${r2(cx)} ${r2(cy + ry * 1.6)} ${r2(cx - rx)} ${r2(cy)} Z`;
    scene.path(d, { fill: bgCol, stroke: strokeCol, sw: 1.3, layer });
    scene.circle(cx, cy, r * 0.42, { fill: strokeCol, stroke: "none", layer });
  }

  function drawStopMarker(scene, kind, cx, cy, r, col, bg, T, layer = "nodes") {
    const x = r2(cx);
    const y = r2(cy);
    const rad = Math.max(3.2, num(r, 4.6));
    scene.circle(x, y, rad + 2.0, { fill: T.panel, fillOp: 0.9, stroke: "none", layer });

    if (kind === "sighting") {
      drawSightingEye(scene, x, y, rad, col, bg, layer);
      return;
    }
    if (kind === "report") {
      const rr = rad * 1.15;
      scene.path(
        `M${x} ${r2(y - rr)} L${r2(x + rr)} ${y} L${x} ${r2(y + rr)} L${r2(x - rr)} ${y} Z`,
        { fill: bg, stroke: col, sw: 1.45, layer },
      );
      scene.circle(x, y, rad * 0.35, { fill: col, stroke: "none", layer });
      return;
    }
    if (kind === "departure") {
      scene.circle(x, y, rad, { fill: bg, stroke: col, sw: 1.45, layer });
      scene.path(`M${x} ${r2(y - rad)} A${r2(rad)} ${r2(rad)} 0 0 1 ${x} ${r2(y + rad)} Z`, {
        fill: col,
        stroke: "none",
        layer,
      });
      return;
    }
    if (kind === "arrival") {
      scene.circle(x, y, rad + 0.4, { fill: col, stroke: bg, sw: 1.1, layer });
      scene.circle(x, y, rad * 0.42, { fill: bg, stroke: "none", layer });
      return;
    }
    if (kind === "uncertain") {
      scene.circle(x, y, rad, { fill: bg, stroke: col, sw: 1.35, dash: [2.2, 1.8], layer });
      scene.circle(x, y, rad * 0.3, { fill: col, stroke: "none", layer });
      return;
    }
    if (kind === "elapsed") {
      scene.line(x, y - rad * 1.15, x, y + rad * 1.15, { stroke: col, sw: 1.7, cap: "round", layer });
      scene.circle(x, y, rad * 0.56, { fill: bg, stroke: col, sw: 1.25, layer });
      return;
    }
    // Default stop / waypoint
    scene.circle(x, y, rad * 0.85, { fill: col, stroke: bg, sw: 1.0, layer });
  }

  function zigzagPath(x, y0, y1, amp = 2.6, step = 11) {
    let d = `M${r2(x)} ${r2(y0)}`;
    let y = y0;
    let dir = 1;
    while (y + step < y1) {
      y += step;
      d += ` L${r2(x + dir * amp)} ${r2(y)}`;
      dir = -dir;
    }
    d += ` L${r2(x)} ${r2(y1)}`;
    return d;
  }

  function niceTicks(minV, maxV, maxTicks = 5) {
    const lo = num(minV, 0);
    const hi = num(maxV, lo + 1);
    const span = Math.max(0.0001, hi - lo);
    const rawStep = span / Math.max(1, maxTicks - 1);
    const pow = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const norm = rawStep / pow;
    let step = pow;
    if (norm <= 1.2) step = 1 * pow;
    else if (norm <= 2.2) step = 2 * pow;
    else if (norm <= 5.2) step = 5 * pow;
    else step = 10 * pow;

    const out = [];
    const start = Math.ceil(lo / step - 1e-9) * step;
    for (let v = start; v <= hi + step * 1e-6; v += step) {
      const rv = Math.round(v * 1000) / 1000;
      if (rv >= lo - 1e-6 && rv <= hi + 1e-6) out.push(rv);
      if (out.length >= 12) break;
    }
    if (!out.length) return [r1(lo), r1(hi)];
    if (out[0] > lo + step * 0.35) out.unshift(r1(lo));
    if (out[out.length - 1] < hi - step * 0.35) out.push(r1(hi));
    return out;
  }

  // Normalize BOTH research dossier Marey examples AND generalized multi-traveler Mythograph specs
  function normalizeSpec(spec, geo, data) {
    const s = spec && typeof spec === "object" ? spec : {};
    const defaultTravellerName = cleanStr(s.traveller || s.traveler, "Traveller");

    // 1. Collect raw stops/samples/events + optional explicit dwells
    const rawItems = [];
    const sourceList = Array.isArray(s.samples)
      ? s.samples
      : Array.isArray(s.stops)
        ? s.stops
        : Array.isArray(s.events)
          ? s.events
          : [];
    sourceList.forEach((it, idx) => {
      if (!it || typeof it !== "object") return;
      rawItems.push({ ...it, _rawIdx: idx });
    });
    if (Array.isArray(s.dwells)) {
      s.dwells.forEach((dw, idx) => {
        if (!dw || typeof dw !== "object") return;
        const id = cleanStr(dw.id, `dwell_${idx + 1}`);
        if (rawItems.some((r) => r.id === id)) return;
        rawItems.push({
          ...dw,
          id,
          kind: dw.confirmed === false ? "requested-dwell" : dw.kind || "dwell",
          position: dw.start ?? dw.position ?? dw.time ?? 0,
          end: dw.end ?? dw.position ?? 0,
          _rawIdx: rawItems.length,
        });
      });
    }

    // 2. Build ordered stations list
    const stationList = [];
    const stationById = new Map();
    const stationByName = new Map();
    const stationByRow = new Map();

    const addStation = (stObj) => {
      const name = cleanStr(stObj.name || stObj.place || stObj.label, `Station ${stationList.length + 1}`);
      const id = cleanStr(stObj.id, slugId(name, `st_${stationList.length + 1}`));
      if (stationById.has(id)) return stationById.get(id);
      if (stationByName.has(name.toLowerCase())) return stationByName.get(name.toLowerCase());
      const st = {
        id,
        name,
        row: Number.isFinite(stObj.row) ? stObj.row : Number.isFinite(stObj.order) ? stObj.order : stationList.length + 1,
        visit: Number.isFinite(stObj.visit) ? stObj.visit : null,
        distance: Number.isFinite(stObj.distance) ? stObj.distance : null,
        distanceUnit: cleanStr(stObj.distanceUnit || s.distanceUnit, ""),
        sublabel: cleanStr(stObj.sublabel || stObj.region, ""),
        note: cleanStr(stObj.note, ""),
        color: stObj.color || null,
      };
      stationList.push(st);
      stationById.set(st.id, st);
      stationByName.set(st.name.toLowerCase(), st);
      if (!stationByRow.has(st.row)) stationByRow.set(st.row, st);
      return st;
    };

    if (Array.isArray(s.stations)) {
      s.stations.forEach((st, idx) => {
        if (!st) return;
        if (typeof st === "string") addStation({ name: st, row: idx + 1 });
        else addStation({ ...st, row: st.row ?? st.order ?? idx + 1 });
      });
    }
    rawItems.forEach((it) => {
      const place = cleanStr(it.place || it.station || it.stationName, "");
      const stId = cleanStr(it.stationId, "");
      if (stId && stationById.has(stId)) {
        const existing = stationById.get(stId);
        if (existing.visit === null && Number.isFinite(it.visit)) existing.visit = it.visit;
        if (existing.distance === null && Number.isFinite(it.distance)) existing.distance = it.distance;
        return;
      }
      if (place && stationByName.has(place.toLowerCase())) {
        const existing = stationByName.get(place.toLowerCase());
        if (existing.visit === null && Number.isFinite(it.visit)) existing.visit = it.visit;
        if (existing.distance === null && Number.isFinite(it.distance)) existing.distance = it.distance;
        return;
      }
      if (place || stId) {
        addStation({
          id: stId || undefined,
          name: place || stId,
          row: Number.isFinite(it.row) ? it.row : stationList.length + 1,
          visit: Number.isFinite(it.visit) ? it.visit : null,
          distance: Number.isFinite(it.distance) ? it.distance : null,
          distanceUnit: it.distanceUnit,
        });
      }
    });
    if (!stationList.length) {
      addStation({ id: "origin", name: "Origin Station", row: 1 });
    }
    stationList.sort((a, b) => a.row - b.row);

    // Determine ordinate mode (never enable distance/speed unless genuinely calibrated!)
    const distStations = stationList.filter((st) => Number.isFinite(st.distance));
    const ordinateMode =
      cleanStr(s.ordinate, "stop-sequence").toLowerCase() === "distance" && distStations.length >= 2
        ? "distance"
        : "stop-sequence";

    // 3. Build travelers / cohorts table
    const travelers = [];
    const travelerById = new Map();
    const travelerByName = new Map();
    const addTraveler = (tObj) => {
      const name = cleanStr(tObj.name || tObj.label, defaultTravellerName);
      const id = cleanStr(tObj.id, slugId(name, `tr_${travelers.length + 1}`));
      if (travelerById.has(id)) return travelerById.get(id);
      if (travelerByName.has(name.toLowerCase())) return travelerByName.get(name.toLowerCase());
      const idx = travelers.length;
      const tr = {
        id,
        name,
        role: cleanStr(tObj.role, ""),
        color: tObj.color || TRAVELER_PALETTE[idx % TRAVELER_PALETTE.length],
        inkDash: Array.isArray(tObj.dash) ? tObj.dash : INK_DASHES[idx % INK_DASHES.length],
        note: cleanStr(tObj.note, ""),
        idx,
      };
      travelers.push(tr);
      travelerById.set(tr.id, tr);
      travelerByName.set(tr.name.toLowerCase(), tr);
      return tr;
    };

    const rawTravelers = Array.isArray(s.travelers)
      ? s.travelers
      : Array.isArray(s.travellers)
        ? s.travellers
        : Array.isArray(s.cohorts)
          ? s.cohorts
          : [];
    rawTravelers.forEach((tr) => {
      if (!tr) return;
      if (typeof tr === "string") addTraveler({ name: tr });
      else addTraveler(tr);
    });
    if (!travelers.length) {
      addTraveler({ name: defaultTravellerName });
    }
    rawItems.forEach((it) => {
      const tRef = cleanStr(it.travelerId || it.travellerId || it.traveler || it.traveller || it.cohort, "");
      if (tRef && !travelerById.has(tRef) && !travelerByName.has(tRef.toLowerCase())) {
        addTraveler({ name: tRef });
      }
    });

    // 4. Normalize samples in chronological order
    const breakAfterSet = new Set();
    const breakBeforeMap = new Map();
    for (const br of Array.isArray(s.breaks) ? s.breaks : []) {
      if (!br) continue;
      if (br.afterSample || br.after) breakAfterSet.add(String(br.afterSample || br.after));
      if (br.beforeSample || br.before) {
        breakBeforeMap.set(String(br.beforeSample || br.before), cleanStr(br.label, "SCALE BREAK"));
      }
    }

    const samples = rawItems
      .map((it, idx) => {
        const stObj =
          (it.stationId && stationById.get(String(it.stationId))) ||
          (it.place && stationByName.get(String(it.place).toLowerCase())) ||
          (Number.isFinite(it.row) && stationByRow.get(it.row)) ||
          stationList[0];
        const tRef = cleanStr(it.travelerId || it.travellerId || it.traveler || it.traveller || it.cohort, "");
        const trObj =
          (tRef && (travelerById.get(tRef) || travelerByName.get(tRef.toLowerCase()))) ||
          travelers[0];

        const pos = Math.max(0, num(it.position ?? it.start ?? it.time, idx));
        const rawEnd = it.end !== undefined && it.end !== null ? num(it.end, pos) : it.dwell > 0 ? pos + num(it.dwell, 0) : null;
        // Enforce Marey Invariant #2: end must be >= start
        const end = rawEnd !== null ? Math.max(pos, rawEnd) : null;
        const kind = normKind(it.kind);
        const unit = cleanStr(it.unit, "day");
        // Ordinal intervals locate stops in the telling. Neither those steps
        // nor the span covered by a report is a measured stay.
        const stay = kind === "dwell" || kind === "requested-dwell";
        const dwellLen = stay && !isOrdinalUnit(unit) && end !== null ? end - pos : 0;
        const evidence = normEvidence(it.evidence);
        const id = cleanStr(it.id, `s_${idx + 1}`);
        const status = cleanStr(it.status, "").toLowerCase();
        const uncertain = Boolean(
          it.uncertain || kind === "uncertain" || status === "unplaced" || status === "estimated" || status === "uncertain",
        );

        return {
          id,
          order: Number.isFinite(it.order) ? it.order : idx + 1,
          _rawIdx: idx,
          stationId: stObj.id,
          place: stObj.name,
          stationRow: stObj.row,
          travelerId: trObj.id,
          travelerName: trObj.name,
          clock: cleanStr(it.clock || it.panel || it.clockOrigin, "local clock"),
          clockGroup: cleanStr(it.panelId || it.clockGroup, ""),
          unit,
          position: pos,
          end,
          dwellLen,
          kind,
          status,
          uncertain,
          evidence,
          locator: cleanStr(it.locator || it.source, ""),
          label: cleanStr(it.label, ""),
          note: cleanStr(it.note, ""),
          visit: Number.isFinite(it.visit) ? it.visit : stObj.visit,
          breakBefore: Boolean(it.breakBefore || breakBeforeMap.has(id)),
          breakLabel: cleanStr(it.breakLabel || breakBeforeMap.get(id), ""),
          refs: Array.isArray(it.refs) ? it.refs : [],
        };
      })
      .sort((a, b) => a.order - b.order || a._rawIdx - b._rawIdx);

    // 5. Partition samples into aligned local clock panels separated by explicit scale breaks
    const panels = [];
    const breaks = [];
    const panelSpecsById = new Map();
    for (const ps of Array.isArray(s.panels) ? s.panels : Array.isArray(s.clocks) ? s.clocks : []) {
      if (ps && ps.id) panelSpecsById.set(String(ps.id), ps);
    }

    samples.forEach((sm, idx) => {
      const prev = idx > 0 ? samples[idx - 1] : null;
      const curPanel = panels.length ? panels[panels.length - 1] : null;
      const groupKey = sm.clockGroup || `${sm.clock.toLowerCase()}||${sm.unit.toLowerCase()}`;

      let needBreak = false;
      let breakReason = "";
      if (!curPanel) {
        needBreak = true;
      } else if (sm.breakBefore || (prev && breakAfterSet.has(prev.id))) {
        needBreak = true;
        breakReason = sm.breakLabel || "EXPLICIT BREAK";
      } else if (curPanel.groupKey !== groupKey) {
        needBreak = true;
        if (curPanel.unit.toLowerCase() !== sm.unit.toLowerCase()) {
          breakReason = `${curPanel.unit.toUpperCase()} / ${sm.unit.toUpperCase()}`;
        } else {
          breakReason = "NEW CLOCK";
        }
      } else if (prev && prev.travelerId === sm.travelerId && sm.position < (prev.end ?? prev.position)) {
        needBreak = true;
        breakReason = "CLOCK RESET";
      }

      if (needBreak) {
        if (curPanel) {
          breaks.push({
            id: `brk_${breaks.length + 1}`,
            afterPanelIdx: panels.length - 1,
            beforePanelIdx: panels.length,
            label: sm.breakLabel || breakReason || "SCALE BREAK",
            fromClock: `${curPanel.clock} (${curPanel.unit})`,
            toClock: `${sm.clock} (${sm.unit})`,
          });
        }
        const pSpec = sm.clockGroup ? panelSpecsById.get(sm.clockGroup) : null;
        panels.push({
          id: sm.clockGroup || `panel_${panels.length + 1}`,
          idx: panels.length,
          groupKey,
          clock: cleanStr(pSpec?.label || sm.clock, `Clock ${panels.length + 1}`),
          unit: cleanStr(pSpec?.unit || sm.unit, "day"),
          min: pSpec && Number.isFinite(pSpec.min) ? pSpec.min : null,
          max: pSpec && Number.isFinite(pSpec.max) ? pSpec.max : null,
          samples: [],
        });
      }
      const targetPanel = panels[panels.length - 1];
      sm.panelIdx = targetPanel.idx;
      sm.panelId = targetPanel.id;
      targetPanel.samples.push(sm);
    });

    if (!panels.length) {
      panels.push({
        id: "panel_1",
        idx: 0,
        groupKey: "default||day",
        clock: "local clock",
        unit: "day",
        min: 0,
        max: 1,
        samples: [],
      });
    }

    // Compute calibrated local domains per panel
    for (const pan of panels) {
      let lo = Infinity;
      let hi = -Infinity;
      for (const sm of pan.samples) {
        lo = Math.min(lo, sm.position);
        hi = Math.max(hi, sm.end !== null ? sm.end : sm.position);
      }
      if (!Number.isFinite(lo)) lo = 0;
      if (!Number.isFinite(hi)) hi = 1;
      let domMin = pan.min !== null ? pan.min : lo > 0 && lo <= 6 && hi - lo < 1 ? 0 : lo === hi ? 0 : Math.max(0, lo);
      let domMax = pan.max !== null ? pan.max : hi;
      if (domMax <= domMin) {
        domMax = domMin + Math.max(1, hi > 0 ? hi : 1);
      }
      pan.domMin = domMin;
      pan.domMax = domMax;
      pan.span = Math.max(0.001, domMax - domMin);
    }

    // 6. Optional explicit legs & gaps overrides
    const explicitLegs = Array.isArray(s.legs) ? s.legs : [];
    const explicitGaps = Array.isArray(s.gaps) ? s.gaps : [];

    return {
      title: cleanStr(s.title || s.work || data?.title || data?.name, "Space-Time Itinerary"),
      subtitle: cleanStr(geo?.subtitle || s.subtitle, s.work ? `${s.work} — Marey Space-Time Schedule & Dwell Audit` : ""),
      kicker: cleanStr(geo?.kicker || s.kicker, "MYTHOGRAPH · MAREY SPACE-TIME ITINERARY"),
      edition: cleanStr(geo?.edition || s.edition, ""),
      colophon: cleanStr(s.colophon || geo?.note, ""),
      work: cleanStr(s.work || data?.name, ""),
      anchors: Array.isArray(s.anchors) ? s.anchors.map(String) : [],
      notes: Array.isArray(s.notes) ? s.notes.map(String) : Array.isArray(s.dossier) ? s.dossier.map(String) : [],
      ordinate: ordinateMode,
      stations: stationList,
      stationById,
      travelers,
      travelerById,
      samples,
      panels,
      breaks,
      explicitLegs,
      explicitGaps,
    };
  }

  function buildItinerary(scene, spec, c, geo, data, dv = null) {
    const T = S.theme(c);
    const M = normalizeSpec(spec, geo, data);

    // Resolve dynamic state (default / empty = zero dynamic overlays, zero clips, full resting plate)
    const rawMode = cleanStr(dv?.mode, "").toLowerCase();
    const dynMode =
      rawMode === "verified-only" || rawMode === "confirmed" || rawMode === "confirmed-only"
        ? "verified-only"
        : rawMode === "dwells" || rawMode === "stays"
          ? "dwells"
          : null;
    const dynLens = cleanStr(dv?.lens, "") || null;
    const dynFocusId = cleanStr(dv?.focusId, "") || null;
    const dynStep = dv?.step !== undefined && dv?.step !== null && Number.isFinite(dv.step) ? Math.round(dv.step) : null;
    const dynPlayhead = dv?.playhead && typeof dv.playhead === "object" ? dv.playhead : null;
    const isDynamic = Boolean(dynMode || dynLens || dynFocusId || dynStep !== null || dynPlayhead);

    // Resolve isolation targets (traveler, station, panel, or specific sample)
    let focusTravelerId = null;
    let focusStationId = null;
    let focusPanelId = null;
    let focusSampleId = null;

    const matchTarget = (tok) => {
      if (!tok || tok === "all") return;
      const lo = tok.toLowerCase();
      const tr = M.travelers.find((t) => t.id === tok || t.name.toLowerCase() === lo);
      if (tr) {
        focusTravelerId = tr.id;
        return;
      }
      const st = M.stations.find((x) => x.id === tok || x.name.toLowerCase() === lo);
      if (st) {
        focusStationId = st.id;
        return;
      }
      const pan = M.panels.find((p) => p.id === tok || p.clock.toLowerCase() === lo);
      if (pan) {
        focusPanelId = pan.id;
        return;
      }
      const sm = M.samples.find((x) => x.id === tok);
      if (sm) {
        focusSampleId = sm.id;
      }
    };
    if (isDynamic) {
      if (dynLens) matchTarget(dynLens);
      if (dynFocusId) matchTarget(dynFocusId);
    }

    const activeStepIdx =
      isDynamic && dynStep !== null && M.samples.length
        ? clamp(dynStep, 0, M.samples.length - 1)
        : null;

    const sampleAlpha = (sm) => {
      if (!isDynamic) return 1;
      let a = 1;
      if (dynMode === "verified-only" && !isVerifiedSample(sm)) a = Math.min(a, 0.16);
      if (dynMode === "dwells" && sm.kind !== "dwell") a = Math.min(a, sm.kind === "requested-dwell" ? 0.34 : 0.2);
      if (focusTravelerId && sm.travelerId !== focusTravelerId) a = Math.min(a, 0.15);
      if (focusStationId && sm.stationId !== focusStationId) a = Math.min(a, 0.2);
      if (focusPanelId && sm.panelId !== focusPanelId) a = Math.min(a, 0.18);
      if (focusSampleId && sm.id !== focusSampleId) a = Math.min(a, 0.24);
      return a;
    };

    // -------------------------------------------------------------------------
    // 1. PLATE CHROME & MASTER ARCHIVAL GRID
    // -------------------------------------------------------------------------
    const chrome = drawPlateChrome(scene, c, {
      compactHeader: true,
      kicker: M.kicker,
      title: M.title,
      subtitle: M.subtitle,
      edition: M.edition,
      footerLeft:
        M.colophon ||
        (M.ordinate === "distance"
          ? "Calibrated distance ordinate · Local clock breaks strictly prevent cross-origin speed interpolation."
          : "Ordinal stop sequence · Speed scale suppressed · Sightings & requested stays excluded from confirmed dwell totals."),
      footerRight: M.work ? `${M.work.toUpperCase()} · MAREY SCHEDULE` : "MYTHOGRAPH · ITINERARY PLATE",
    });

    const keyY = chrome.topY - 2; // 88
    const keyH = 26;
    const footerH = 88;
    const mainY = keyY + keyH + 8; // 122
    const mainH = chrome.bottomY - mainY - footerH - 8;
    const footerY = mainY + mainH + 8;

    const dossierW = 336;
    const gutter = 12;
    const chartPanel = {
      x: chrome.leftX,
      y: mainY,
      w: chrome.width - dossierW - gutter,
      h: mainH,
    };
    const dossierPanel = {
      x: chartPanel.x + chartPanel.w + gutter,
      y: mainY,
      w: dossierW,
      h: mainH,
    };
    const panelHdrH = 26;

    // -------------------------------------------------------------------------
    // 2. COMPACT TOP VISUAL GRAMMAR KEY BAR
    // -------------------------------------------------------------------------
    scene.rect(chrome.leftX, keyY, chrome.width, keyH, {
      rx: 3,
      fill: T.panel,
      stroke: T.border,
      sw: 0.9,
      layer: "legend",
    });
    const kMid = r2(keyY + keyH * 0.5);
    let kx = chrome.leftX + 12;

    const drawKeySep = (xPos) => {
      scene.line(xPos, keyY + 5, xPos, keyY + keyH - 5, {
        stroke: T.border,
        sw: 0.75,
        dash: [2, 2],
        layer: "legend",
      });
    };

    // Travelers swatches
    const trTag = M.travelers.length > 1 ? "TRAVELERS" : "TRAVELLER";
    scene.text(trTag, kx, kMid + 3, { size: 8.2, ls: 1.0, fill: T.trim, anchor: "start", layer: "legend" });
    kx += upperWidth(trTag, 8.2, 1.0) + 10;

    M.travelers.slice(0, 4).forEach((tr) => {
      const col = T.ink ? "#181818" : T.stroke(tr.color);
      scene.line(kx, kMid, kx + 18, kMid, {
        stroke: col,
        sw: 2.3,
        dash: T.ink ? tr.inkDash : null,
        cap: "round",
        layer: "legend",
      });
      scene.circle(kx + 9, kMid, 2.7, { fill: col, stroke: T.panel, sw: 0.8, layer: "legend" });
      kx += 23;
      const lbl = truncate(tr.name, 95, 8.5);
      scene.text(lbl, kx, kMid + 3, { size: 8.5, fill: T.pen, anchor: "start", layer: "legend" });
      kx += estWidth(lbl, 8.5) * 1.06 + 10;
    });

    drawKeySep(kx - 3);
    kx += 8;

    // Confirmed Dwell swatch
    const dwCol = T.ink ? "#181818" : T.accent3;
    scene.rect(kx, kMid - 4, 20, 8, { rx: 2, fill: dwCol, fillOp: T.ink ? 0.72 : 0.82, stroke: dwCol, sw: 0.9, layer: "legend" });
    scene.line(kx, kMid - 5.5, kx, kMid + 5.5, { stroke: dwCol, sw: 1.3, layer: "legend" });
    scene.line(kx + 20, kMid - 5.5, kx + 20, kMid + 5.5, { stroke: dwCol, sw: 1.3, layer: "legend" });
    kx += 25;
    scene.text("Confirmed Dwell", kx, kMid + 3, { size: 8.4, fill: T.pen, anchor: "start", layer: "legend" });
    kx += estWidth("Confirmed Dwell", 8.4) * 1.06 + 10;

    // Requested Stay swatch
    const rqCol = T.ink ? "#3a3a3a" : T.highlight;
    scene.rect(kx, kMid - 4, 18, 8, { rx: 1.5, fill: T.panel, stroke: rqCol, sw: 1.1, dash: [3, 2], layer: "legend" });
    kx += 23;
    scene.text("Requested Stay", kx, kMid + 3, { size: 8.4, fill: T.pen, anchor: "start", layer: "legend" });
    kx += estWidth("Requested Stay", 8.4) * 1.06 + 10;

    // Sighting swatch
    const sgCol = T.ink ? "#202020" : T.accent2;
    scene.line(kx, kMid + 3, kx + 10, kMid - 1, { stroke: sgCol, sw: 1.25, dash: [3, 2], layer: "legend" });
    drawSightingEye(scene, kx + 15, kMid - 1, 3.3, sgCol, T.panel, "legend");
    kx += 24;
    scene.text("Sighting", kx, kMid + 3, { size: 8.4, fill: T.pen, anchor: "start", layer: "legend" });
    kx += estWidth("Sighting", 8.4) * 1.06 + 10;

    // Uncertain / Break swatch
    const brCol = T.ink ? "#222222" : T.accent;
    scene.line(kx, kMid, kx + 18, kMid, { stroke: brCol, sw: 1.4, dash: [4, 2.5], layer: "legend" });
    kx += 23;
    scene.text("Gap / Scale Break", kx, kMid + 3, { size: 8.4, fill: T.pen, anchor: "start", layer: "legend" });

    // Right-aligned ordinate status badge (prints "sequence" explicitly when ordinal!)
    const ordText = M.ordinate === "distance" ? "CALIBRATED DISTANCE" : "ORDINAL SEQUENCE · NO SPEED SCALE";
    const ordCol = M.ordinate === "distance" ? T.accent3 : T.trim;
    const ordW = Math.ceil(upperWidth(ordText, 7.6, 0.5) + 18);
    if (chrome.rightX - 10 - ordW > kx + 80) {
      scene.rect(chrome.rightX - 10 - ordW, kMid - 8.5, ordW, 17, {
        rx: 8.5,
        fill: T.ink ? "#efefef" : T.fill(ordCol),
        stroke: T.ink ? "#222222" : T.stroke(ordCol),
        sw: 0.85,
        layer: "legend",
      });
      scene.text(ordText, chrome.rightX - 10 - ordW * 0.5, kMid + 2.7, {
        size: 7.6,
        ls: 0.5,
        fill: T.ink ? "#141414" : T.text(ordCol),
        anchor: "middle",
        layer: "legend",
      });
    }

    // -------------------------------------------------------------------------
    // 3. OUTER ARCHITECTURAL FRAMES (LEFT MAREY CHART + RIGHT DOSSIER)
    // -------------------------------------------------------------------------
    for (const pan of [chartPanel, dossierPanel]) {
      scene.rect(pan.x, pan.y, pan.w, pan.h, {
        rx: 4,
        fill: T.panel,
        fillOp: T.ink ? 1 : 0.94,
        stroke: T.border,
        sw: 1.1,
        layer: "bg",
      });
      scene.rect(pan.x + 0.6, pan.y + 0.6, pan.w - 1.2, panelHdrH, {
        rx: 3.5,
        fill: T.panelAlt,
        stroke: "none",
        layer: "bg",
      });
      scene.line(pan.x, pan.y + panelHdrH, pan.x + pan.w, pan.y + panelHdrH, {
        stroke: T.border,
        sw: 0.9,
        layer: "ornaments",
      });
    }

    // Chart header
    scene.text("MAREY SPACE–TIME SCHEDULE", chartPanel.x + 12, chartPanel.y + 17, {
      size: 9.4,
      ls: 1.35,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });
    const chartSubRight =
      M.ordinate === "distance"
        ? `${M.stations.length} stations · ${M.panels.length} clock panel${M.panels.length === 1 ? "" : "s"}`
        : `Stop sequence (${M.stations.length} stations) · ${M.panels.length} local clock panel${M.panels.length === 1 ? "" : "s"}`;
    scene.text(chartSubRight, chartPanel.x + chartPanel.w - 12, chartPanel.y + 17, {
      size: 8.8,
      italic: true,
      fill: T.muted,
      anchor: "end",
      layer: "titles",
    });

    // Dossier header
    scene.text("ITINERARY DOSSIER & DWELL AUDIT", dossierPanel.x + 12, dossierPanel.y + 17, {
      size: 9.4,
      ls: 1.25,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });

    // -------------------------------------------------------------------------
    // 4. STATION Y-COORDINATES & ALIGNED CLOCK-PANEL X-GEOMETRY
    // -------------------------------------------------------------------------
    const stationRailW = clamp(Math.ceil(Math.max(...M.stations.map(st => upperWidth(st.name, 9.8))) + 56), 158, 220);
    const clockHdrH = 38;
    const axisFootH = 42;
    const plotX0 = r2(chartPanel.x + stationRailW + 6);
    const plotX1 = r2(chartPanel.x + chartPanel.w - 14);
    const plotY0 = r2(chartPanel.y + panelHdrH + clockHdrH + 8);
    const plotY1 = r2(chartPanel.y + chartPanel.h - axisFootH - 8);
    const plotW = Math.max(120, plotX1 - plotX0);
    const plotH = Math.max(100, plotY1 - plotY0);

    // Station vertical positions (ordered top-to-bottom along itinerary sequence or distance)
    const stPadTop = Math.min(44, plotH * 0.14);
    const stPadBot = Math.min(44, plotH * 0.14);
    const stUsableH = Math.max(20, plotH - stPadTop - stPadBot);
    const stationY = new Map();
    const stationLayouts = [];

    if (M.ordinate === "distance") {
      const minD = Math.min(...M.stations.map((s) => num(s.distance, 0)));
      const maxD = Math.max(...M.stations.map((s) => num(s.distance, 0)));
      const dSpan = Math.max(0.001, maxD - minD);
      M.stations.forEach((st, idx) => {
        const frac = M.stations.length === 1 ? 0.5 : (num(st.distance, minD) - minD) / dSpan;
        const y = r2(plotY0 + stPadTop + frac * stUsableH);
        stationY.set(st.id, y);
        stationLayouts.push({ ...st, idx, y });
      });
    } else {
      M.stations.forEach((st, idx) => {
        const frac = M.stations.length === 1 ? 0.5 : idx / (M.stations.length - 1);
        const y = r2(plotY0 + stPadTop + frac * stUsableH);
        stationY.set(st.id, y);
        stationLayouts.push({ ...st, idx, y });
      });
    }

    // Horizontal layout of aligned local clock panels separated by visible scale-break gutters
    const nPanels = M.panels.length;
    const breakGapW = nPanels > 1 ? Math.min(28, Math.max(18, Math.floor((plotW * 0.14) / (nPanels - 1)))) : 0;
    const totalBreakW = Math.max(0, nPanels - 1) * breakGapW;
    const availPanelW = Math.max(80, plotW - totalBreakW);

    // Even a clock with just one event needs room for its title and that event.
    // Share the remaining space by traffic, leaving the scale breaks intact.
    const panelMin = M.panels.map(p => Math.max(
      upperWidth(p.clock.toUpperCase(), 8.2, 0.5) + 12,
      ...p.samples.map(sm => upperWidth(sm.label, 8) + 12),
    ));
    const minTotal = panelMin.reduce((a, b) => a + b, 0);
    const panelWeights = M.panels.map((p) => {
      const hasDwell = p.samples.some((sm) => sm.dwellLen > 0);
      return Math.max(1.0, p.samples.length * 0.9 + (hasDwell ? 0.85 : 0.35));
    });
    const weightSum = panelWeights.reduce((a, b) => a + b, 0) || 1;

    const panelLayouts = [];
    let curPx = plotX0;
    M.panels.forEach((p, idx) => {
      const pw = r2(minTotal > availPanelW
        ? availPanelW * panelMin[idx] / minTotal
        : panelMin[idx] + (availPanelW - minTotal) * panelWeights[idx] / weightSum);
      const innerPadL = Math.min(22, Math.max(12, pw * 0.1));
      const innerPadR = Math.min(22, Math.max(12, pw * 0.1));
      const x0 = r2(curPx);
      const x1 = r2(curPx + pw);
      const ix0 = r2(x0 + innerPadL);
      const ix1 = r2(Math.max(ix0 + 16, x1 - innerPadR));
      const toX = (val) => {
        const frac = clamp((num(val, p.domMin) - p.domMin) / p.span, 0, 1);
        return r2(ix0 + frac * (ix1 - ix0));
      };
      panelLayouts.push({ ...p, x0, x1, w: pw, ix0, ix1, toX });
      curPx = x1 + breakGapW;
    });

    // Use the same shifted points for travelers, labels, hit targets and legs.
    const travelerSpan = Math.min(18, (M.travelers.length - 1) * 7);
    const sampleCoords = M.samples.map((sm, idx) => {
      const pan = panelLayouts[sm.panelIdx] || panelLayouts[0];
      const rowY = stationY.get(sm.stationId) ?? r2((plotY0 + plotY1) * 0.5);
      const traveler = M.travelerById.get(sm.travelerId);
      const dy = sm.kind === "sighting"
        ? (idx > 0 && stationY.get(M.samples[idx - 1].stationId) <= rowY ? -14 : 14)
        : (traveler.idx / Math.max(1, M.travelers.length - 1) - 0.5) * travelerSpan;
      const startX = pan.toX(sm.position);
      const endX = sm.dwellLen > 0 ? pan.toX(sm.end) : startX;
      const midX = r2((startX + endX) * 0.5);
      return {
        ...sm,
        idx,
        rowY,
        y: r2(rowY + dy),
        bar: endX > startX + 2,
        startX,
        endX,
        midX,
        panel: pan,
        clockReadout: `${sm.clock} · ${formatSampleRange(sm)}`,
      };
    });
    const sampleById = new Map(sampleCoords.map((sc) => [sc.id, sc]));

    // A report, arrival or invitation can coincide with the end of a stay.
    // Keep its clock position and move just the mark within the station row.
    // Reserve all marks before placing any labels, including later visits.
    const occupied = [];
    const overlapsAny = (box, gapX = 3, gapY = 2) =>
      occupied.some(
        (b) => !(box.x + box.w + gapX < b.x || box.x > b.x + b.w + gapX || box.y + box.h + gapY < b.y || box.y > b.y + b.h + gapY),
      );
    for (const sc of [...sampleCoords].sort((a, b) => b.bar - a.bar)) {
      const box = {
        x: sc.bar ? sc.startX : sc.startX - 9,
        y: sc.y - 9,
        w: sc.bar ? sc.endX - sc.startX : 18,
        h: 18,
      };
      if (M.ordinate === "stop-sequence" && overlapsAny(box)) {
        for (const y of [sc.rowY - 21, sc.rowY + 21]) {
          if (overlapsAny({ ...box, y: y - 9 })) continue;
          sc.y = y;
          box.y = y - 9;
          break;
        }
      }
      occupied.push(box);
    }

    // -------------------------------------------------------------------------
    // 5. STATION AXIS RAIL & HORIZONTAL GUIDE RAILS
    // -------------------------------------------------------------------------
    const bandHalfH =
      stationLayouts.length > 1
        ? Math.min(34, (stationLayouts[1].y - stationLayouts[0].y) * 0.44)
        : Math.min(40, plotH * 0.35);

    // Subtle left station axis column background
    scene.rect(chartPanel.x + 6, plotY0 - 4, stationRailW - 6, plotH + 8, {
      rx: 3,
      fill: T.panelAlt,
      fillOp: T.ink ? 0.55 : 0.45,
      stroke: T.border,
      sw: 0.7,
      layer: "bands",
    });

    // Vertical divider between Station Rail and Plot Field
    scene.line(plotX0 - 3, chartPanel.y + panelHdrH + 4, plotX0 - 3, chartPanel.y + chartPanel.h - 6, {
      stroke: T.border,
      sw: 0.9,
      layer: "grid",
    });

    // Ordinate axis caption in the top-left corner cell
    const ordCornerTitle = M.ordinate === "distance" ? "DISTANCE" : "SEQUENCE";
    scene.text(ordCornerTitle, chartPanel.x + stationRailW * 0.5, chartPanel.y + panelHdrH + 17, {
      size: 8.6,
      ls: 1.25,
      fill: T.trim,
      anchor: "middle",
      layer: "titles",
    });
    scene.text(
      M.ordinate === "distance" ? "Calibrated ordinate" : "Ordered stop key",
      chartPanel.x + stationRailW * 0.5,
      chartPanel.y + panelHdrH + 30,
      {
        size: 8.1,
        italic: true,
        fill: T.muted,
        anchor: "middle",
        layer: "labels",
      },
    );

    stationLayouts.forEach((st, idx) => {
      const stFocused = Boolean(focusStationId && focusStationId === st.id);
      const stDim = Boolean(focusStationId && focusStationId !== st.id);
      const stVisits = sampleCoords.filter((sc) => sc.stationId === st.id);
      const stAlpha = stDim ? 0.28 : 1;

      scene.withAlpha(stAlpha, () => {
        // Alternating horizontal guide tint across the full chart width
        if (idx % 2 === 0 || stFocused) {
          scene.rect(plotX0, st.y - bandHalfH, plotW, bandHalfH * 2, {
            fill: stFocused ? (T.ink ? "#e6e6e6" : T.fill(T.highlight)) : T.panelAlt,
            fillOp: stFocused ? (T.ink ? 0.55 : 0.45) : T.ink ? 0.25 : 0.36,
            stroke: "none",
            layer: "bands",
          });
        }

        // Crisp station guide rail across all clock panels
        for (const pan of panelLayouts) {
          scene.line(pan.x0, st.y, pan.x1, st.y, {
            stroke: stFocused ? (T.ink ? T.pen : T.highlight) : T.grid,
            sw: stFocused ? 1.4 : 0.85,
            dash: stFocused ? null : [3.5, 3],
            opacity: stFocused ? 0.95 : T.dark ? 0.55 : 0.72,
            layer: "grid",
          });
        }

        // Left rail station plaque
        const badgeText = st.visit !== null ? `v.${st.visit}` : String(idx + 1).padStart(2, "0");
        const bx = chartPanel.x + 12;
        scene.rect(bx, st.y - 9.5, 28, 19, {
          rx: 3,
          fill: stFocused ? (T.ink ? "#1a1a1a" : T.highlight) : T.panel,
          stroke: stFocused ? (T.ink ? "#1a1a1a" : T.highlight) : T.border,
          sw: 0.85,
          layer: "nodes",
        });
        scene.text(badgeText, bx + 14, st.y + 3.2, {
          size: 8.2,
          weight: 700,
          fill: stFocused ? (T.ink ? "#ffffff" : "#1c1208") : T.trim,
          anchor: "middle",
          layer: "labels",
        });

        const nameFit = fitText(st.name, (stationRailW - 56) / TYPE_ALLOWANCE, 11.2, 8.6);
        const hasSub = Boolean(st.sublabel || (M.ordinate === "distance" && st.distance !== null));
        scene.text(nameFit.text, bx + 34, st.y + (hasSub ? -0.5 : 3.6), {
          size: nameFit.size,
          weight: 700,
          fill: T.pen,
          anchor: "start",
          layer: "labels",
        });
        if (hasSub) {
          const subTxt =
            st.sublabel || formatUnitValue(st.distance, st.distanceUnit || "km", false);
          const subFit = fitText(subTxt, stationRailW - 56, 8.2, 7.2, { italic: true });
          scene.text(subFit.text, bx + 34, st.y + 11.5, {
            size: subFit.size,
            italic: true,
            fill: T.muted,
            anchor: "start",
            layer: "labels",
          });
        }

        // Registration tick connecting station rail to plot edge
        scene.line(chartPanel.x + stationRailW - 4, st.y, plotX0, st.y, {
          stroke: stFocused ? (T.ink ? T.pen : T.highlight) : T.border,
          sw: stFocused ? 1.5 : 1.0,
          layer: "grid",
        });
      });

      const confirmedDwells = stVisits.filter((sc) => sc.kind === "dwell" && isVerifiedSample(sc));
      const visitNote = stVisits.map((sc) => `${sc.travelerName}: ${sc.kind} (${sc.clockReadout})`).join(" | ");
      scene.hit({
        id: st.id,
        shape: "rect",
        x: chartPanel.x + 8,
        y: st.y - Math.max(15, bandHalfH * 0.65),
        w: stationRailW - 10,
        h: Math.max(30, bandHalfH * 1.3),
        title: st.name,
        subtitle:
          st.visit !== null
            ? `Stop ${idx + 1} · Stored visit index ${st.visit}`
            : `Ordered Station ${idx + 1} of ${stationLayouts.length}`,
        badges: [
          `${stVisits.length} record${stVisits.length === 1 ? "" : "s"}`,
          ...(confirmedDwells.length ? [`${confirmedDwells.length} confirmed dwell${confirmedDwells.length === 1 ? "" : "s"}`] : []),
        ],
        note: st.note || visitNote || "Ordered itinerary station.",
        color: T.trim,
        relatedIds: stVisits.map((sc) => sc.id),
        meta: { kind: "station", action: "isolate", entityId: st.id, clickPatch: { focusId: st.id } },
      });
    });

    // -------------------------------------------------------------------------
    // 6. CLOCK PANELS, LOCAL TIME AXES & EXPLICIT SCALE BREAKS
    // -------------------------------------------------------------------------
    const hdrTop = chartPanel.y + panelHdrH + 4;
    const axisTop = plotY1 + 6;

    panelLayouts.forEach((pan, idx) => {
      const pAlpha = isDynamic && focusPanelId && focusPanelId !== pan.id ? 0.25 : 1;
      scene.withAlpha(pAlpha, () => {
        // Clock panel frame
        scene.rect(pan.x0, plotY0 - 4, pan.w, plotH + 8, {
          rx: 2.5,
          fill: "none",
          stroke: T.border,
          sw: 0.85,
          opacity: 0.72,
          layer: "grid",
        });

        // Clock Origin Header cartouche above panel
        scene.rect(pan.x0, hdrTop, pan.w, clockHdrH - 4, {
          rx: 2.5,
          fill: T.panelAlt,
          fillOp: T.ink ? 0.75 : 0.88,
          stroke: T.border,
          sw: 0.8,
          layer: "bands",
        });
        const cTitleFit = fitText(pan.clock.toUpperCase(), (pan.w - 12) / TYPE_ALLOWANCE, 8.2, 7, { ls: 0.5 });
        scene.text(cTitleFit.text, r2(pan.x0 + pan.w * 0.5), hdrTop + 13.5, {
          size: cTitleFit.size,
          ls: 0.5,
          fill: T.pen,
          anchor: "middle",
          layer: "titles",
        });
        const unitRangeTxt = `unit: ${pan.unit} · ${r1(pan.domMin)}–${r1(pan.domMax)}`;
        const uFit = fitText(unitRangeTxt, pan.w - 10, 7.9, 7, { italic: true });
        scene.text(uFit.text, r2(pan.x0 + pan.w * 0.5), hdrTop + 26.5, {
          size: uFit.size,
          italic: true,
          fill: T.muted,
          anchor: "middle",
          layer: "labels",
        });

        // Local Time Axis baseline + calibrated ticks
        scene.line(pan.x0, axisTop, pan.x1, axisTop, {
          stroke: T.pen,
          sw: 1.05,
          opacity: 0.82,
          layer: "grid",
        });
        const maxTicks = Math.max(2, Math.min(6, Math.floor(pan.w / 42)));
        const ticks = niceTicks(pan.domMin, pan.domMax, maxTicks);
        ticks.forEach((tv) => {
          const tx = pan.toX(tv);
          scene.line(tx, plotY0, tx, plotY1, {
            stroke: T.grid,
            sw: 0.55,
            opacity: T.dark ? 0.25 : 0.38,
            layer: "grid",
          });
          scene.line(tx, axisTop, tx, axisTop + 5, {
            stroke: T.pen,
            sw: 0.9,
            layer: "grid",
          });
          scene.text(formatUnitValue(tv, "", true), tx, axisTop + 16, {
            size: 8.2,
            fill: T.pen,
            anchor: "middle",
            layer: "labels",
          });
        });
        // Unit label under local time axis
        const axLblFit = fitText(`${pan.unit}s (${pan.clock})`, pan.w - 6, 7.8, 6.8, { italic: true });
        scene.text(axLblFit.text, r2(pan.x0 + pan.w * 0.5), axisTop + 29, {
          size: axLblFit.size,
          italic: true,
          fill: T.muted,
          anchor: "middle",
          layer: "labels",
        });
      });

      // Explicit Scale Break column to the right of this panel
      if (idx < nPanels - 1) {
        const br = M.breaks[idx] || { id: `brk_${idx + 1}`, label: "SCALE BREAK", fromClock: pan.clock, toClock: panelLayouts[idx + 1].clock };
        const bx0 = pan.x1;
        const bx1 = panelLayouts[idx + 1].x0;
        const bMid = r2((bx0 + bx1) * 0.5);
        const bw = Math.max(8, bx1 - bx0);

        scene.rect(bx0 + 1, hdrTop, bw - 2, axisTop + 20 - hdrTop, {
          fill: T.ink ? "#efefef" : T.mix(T.paper, T.accent, T.dark ? 0.14 : 0.08),
          fillOp: 0.88,
          stroke: "none",
          layer: "bands",
        });
        scene.path(zigzagPath(bx0 + 3, plotY0 - 4, plotY1 + 4, 2.2, 12), {
          fill: "none",
          stroke: T.ink ? "#222222" : T.stroke(T.accent),
          sw: 0.95,
          opacity: 0.78,
          layer: "ornaments",
        });
        scene.path(zigzagPath(bx1 - 3, plotY0 - 4, plotY1 + 4, 2.2, 12), {
          fill: "none",
          stroke: T.ink ? "#222222" : T.stroke(T.accent),
          sw: 0.95,
          opacity: 0.78,
          layer: "ornaments",
        });
        // Diagonal double-slash break mark on time axis
        scene.line(bMid - 4, axisTop + 4, bMid - 0.5, axisTop - 4, { stroke: T.ink ? T.pen : T.accent, sw: 1.35, layer: "ornaments" });
        scene.line(bMid + 0.5, axisTop + 4, bMid + 4, axisTop - 4, { stroke: T.ink ? T.pen : T.accent, sw: 1.35, layer: "ornaments" });

        // Rotated vertical scale-break tag in middle of gutter
        const brFit = fitText(br.label.toUpperCase(), plotH * 0.45, 7.2, 7, { ls: 0.8 });
        scene.text(brFit.text, bMid, r2((plotY0 + plotY1) * 0.5), {
          size: brFit.size,
          ls: 0.8,
          fill: T.ink ? "#242424" : T.text(T.accent),
          anchor: "middle",
          baseline: "middle",
          rotate: -90,
          halo: T.paper,
          haloW: 2.8,
          layer: "annotations",
        });

        scene.hit({
          id: br.id,
          shape: "rect",
          x: bx0,
          y: plotY0,
          w: bw,
          h: plotH,
          title: `Scale Break · ${br.label}`,
          subtitle: `${br.fromClock} → ${br.toClock}`,
          badges: ["Explicit Clock Break", "No Speed Scale"],
          note: "Time origin or unit changes across this break; elapsed slopes cannot be compared directly across separate clocks.",
          color: T.accent,
        });
      }
    });

    // -------------------------------------------------------------------------
    // 7. TRAJECTORIES: OBLIQUE TRANSIT LEGS, UNCERTAIN GAPS, DWELL BARS & STOPS
    // -------------------------------------------------------------------------
    // Group samples by traveler to trace each traveler's space-time path
    const byTraveler = new Map();
    for (const tr of M.travelers) byTraveler.set(tr.id, []);
    for (const sc of sampleCoords) {
      if (!byTraveler.has(sc.travelerId)) byTraveler.set(sc.travelerId, []);
      byTraveler.get(sc.travelerId).push(sc);
    }

    // Track drawn segments for live playhead interpolation
    const interpolatedSegments = [];

    // 7A. Transit Legs & Sighting Rays
    M.travelers.forEach((tr) => {
      const seq = byTraveler.get(tr.id) || [];
      const trCol = T.ink ? "#181818" : T.stroke(tr.color);
      const trFill = T.ink ? "#d8d8d8" : T.adapt(tr.color, "accent");

      for (let i = 1; i < seq.length; i++) {
        const prev = seq[i - 1];
        const curr = seq[i];

        // Skip connecting retrospective reports or requested-dwells as physical motion legs
        const crossBreak = curr.panelIdx !== prev.panelIdx;
        const isSighting = curr.kind === "sighting";
        const isRetro = curr.kind === "report";
        const isReq = curr.kind === "requested-dwell";

        // Check if explicit leg override exists
        const expLeg = M.explicitLegs.find((lg) => lg.from === prev.id && lg.to === curr.id);
        const uncertain = Boolean(
          crossBreak ||
            curr.uncertain ||
            prev.uncertain ||
            curr.evidence === "inferred" ||
            curr.evidence === "disputed" ||
            expLeg?.uncertain ||
            expLeg?.dashed ||
            expLeg?.status === "unplaced" ||
            expLeg?.status === "estimated",
        );

        let legAlpha = Math.min(sampleAlpha(prev), sampleAlpha(curr));
        if (isDynamic && dynMode === "dwells") legAlpha = Math.min(legAlpha, 0.22);
        if (isDynamic && dynMode === "verified-only" && (uncertain || isSighting || isRetro || isReq)) {
          legAlpha = Math.min(legAlpha, 0.14);
        }

        const x0 = prev.endX;
        const y0 = prev.y;
        const x1 = curr.startX;
        const y1 = curr.y;

        const segCol = isSighting
          ? T.ink
            ? "#262626"
            : T.accent2
          : isRetro || isReq
            ? T.ink
              ? "#444444"
              : T.accent4
            : trCol;

        scene.withAlpha(legAlpha, () => {
          if (isSighting) {
            // Open sightline ending short of the station row + delicate vertical projection ray to station
            scene.line(x0, y0, x1, y1, {
              stroke: segCol,
              sw: 1.65,
              dash: [5, 3],
              cap: "round",
              layer: "links",
            });
            scene.line(x1, y1, curr.startX, curr.rowY, {
              stroke: segCol,
              sw: 0.9,
              dash: [1.8, 2.4],
              opacity: 0.72,
              layer: "links",
            });
          } else if (isRetro) {
            // Curved dotted voice-testimony bridge (distinct from physical travel!)
            const cx = r2((x0 + x1) * 0.5);
            const cy = r2(Math.min(y0, y1) - 18);
            scene.path(`M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}`, {
              fill: "none",
              stroke: segCol,
              sw: 1.25,
              dash: [2.5, 3],
              layer: "links",
            });
          } else if (isReq) {
            // Thin dashed pointer from arrival to requested-dwell proposal
            scene.line(x0, y0, x1, y1, {
              stroke: T.ink ? "#3a3a3a" : T.highlight,
              sw: 1.25,
              dash: [3, 2.5],
              layer: "links",
            });
          } else if (uncertain) {
            // Broken connector across scale break or uncertain interval (never implies constant speed!)
            scene.line(x0, y0, x1, y1, {
              stroke: T.paper,
              sw: 3.4,
              opacity: 0.7,
              layer: "links",
            });
            scene.line(x0, y0, x1, y1, {
              stroke: segCol,
              sw: 1.75,
              dash: [5.5, 3.8],
              cap: "round",
              layer: "links",
            });
            const mx = r2((x0 + x1) * 0.5);
            const my = r2((y0 + y1) * 0.5);
            scene.circle(mx, my, 4.2, { fill: T.panel, stroke: segCol, sw: 0.9, dash: [2, 1.5], layer: "links" });
          } else {
            // Verified solid oblique Marey transit leg
            scene.line(x0, y0, x1, y1, {
              stroke: T.paper,
              sw: 4.2,
              opacity: 0.75,
              layer: "links",
            });
            scene.line(x0, y0, x1, y1, {
              stroke: trFill,
              sw: 2.35,
              dash: T.ink ? tr.inkDash : null,
              cap: "round",
              layer: "links",
            });
            // Subtle directional midpoint arrowhead on oblique legs longer than 26px
            const dist = Math.hypot(x1 - x0, y1 - y0);
            if (dist > 26) {
              const ang = Math.atan2(y1 - y0, x1 - x0);
              const mx = r2((x0 + x1) * 0.5);
              const my = r2((y0 + y1) * 0.5);
              scene.arrow(mx + Math.cos(ang) * 4, my + Math.sin(ang) * 4, ang, {
                len: 7.2,
                halfW: 3.1,
                fill: trFill,
                layer: "links",
              });
            }
          }
        });

        interpolatedSegments.push({
          travelerId: tr.id,
          travelerName: tr.name,
          color: tr.color,
          x0,
          y0,
          x1,
          y1,
          kind: isSighting ? "sighting" : uncertain ? "gap" : "transit",
          fromPlace: prev.place,
          toPlace: curr.place,
          label: expLeg?.label || `${prev.place} → ${curr.place}`,
        });

        // Interactive midpoint hit target for the leg
        const mx = r2((x0 + x1) * 0.5);
        const my = r2((y0 + y1) * 0.5);
        scene.hit({
          id: expLeg?.id || `leg_${prev.id}_${curr.id}`,
          shape: "circle",
          cx: mx,
          cy: my,
          r: 8,
          title: expLeg?.label || `${prev.place} → ${curr.place}`,
          subtitle: `${tr.name} · ${isSighting ? "Open Sightline" : uncertain ? "Uncertain / Cross-Break Transition" : "Verified Transit Leg"}`,
          badges: [
            tr.name,
            crossBreak ? "Across Scale Break" : `${curr.clock} (${curr.unit})`,
            ...(uncertain ? ["No Calibrated Speed"] : []),
          ],
          note:
            expLeg?.note ||
            (isSighting
              ? `Sighting toward ${curr.place} (${curr.locator || curr.clockReadout}); adds no arrival or measured stay.`
              : uncertain
                ? `Transition crosses a clock break or unplaced interval; slope does not imply constant velocity.`
                : `Transit from ${prev.place} (${formatSampleRange(prev)}) to ${curr.place} (${formatSampleRange(curr)}).`),
          color: tr.color,
          relatedIds: [prev.id, curr.id, prev.stationId, curr.stationId],
        });
      }
    });

    // 7B. Horizontal Dwell Bars, Sighting Markers, Stop Medallions & Smart Collision-Free Labels
    // Subtle ink hatch pattern for confirmed dwells in monochrome Ink mode
    const dwellInkHatch = T.ink
      ? scene.pattern("itin_dwell_hatch", { kind: "hatch", angle: 45, spacing: 5, width: 0.85, color: "#141414", op: 0.35 })
      : null;

    // Prefer a position clear of the route. Clip each leg to the label's
    // vertical span before testing its horizontal extent.
    const coversLeg = (box) => interpolatedSegments.some(({ x0, y0, x1, y1 }) => {
      const top = Math.max(box.y - 2, Math.min(y0, y1));
      const bottom = Math.min(box.y + box.h + 2, Math.max(y0, y1));
      if (top > bottom) return false;
      const xAt = (y) => x0 + (x1 - x0) * (y - y0) / (y1 - y0);
      const a = y0 === y1 ? x0 : xAt(top);
      const b = y0 === y1 ? x1 : xAt(bottom);
      return Math.min(a, b) <= box.x + box.w + 2 && Math.max(a, b) >= box.x - 2;
    });

    sampleCoords.forEach((sc, idx) => {
      const tr = M.travelerById.get(sc.travelerId) || M.travelers[0];
      const km = kindMeta(sc.kind, T);
      const smAlpha = sampleAlpha(sc);
      const isStepHit = activeStepIdx === idx || focusSampleId === sc.id;
      const y = sc.y;
      const col = sc.kind === "dwell" || sc.kind === "departure" || sc.kind === "arrival" ? (T.ink ? "#181818" : T.stroke(tr.color)) : km.stroke;

      scene.withAlpha(smAlpha, () => {
        if (sc.bar) {
          const bw = r2(sc.endX - sc.startX);
          const bh = sc.kind === "dwell" ? 11.5 : 10.5;
          const by = r2(y - bh * 0.5);

          if (sc.kind === "dwell") {
            // Confirmed horizontal dwell bar with closed vertical end-caps
            const fillCol = T.ink ? "#d8d8d8" : T.adapt(tr.color, "accent");
            scene.rect(sc.startX, by, bw, bh, {
              rx: 2.5,
              fill: fillCol,
              fillOp: T.ink ? 0.85 : T.dark ? 0.78 : 0.82,
              stroke: isStepHit ? (T.ink ? T.pen : T.highlight) : col,
              sw: isStepHit ? 1.9 : 1.15,
              layer: "nodes",
            });
            if (T.ink && dwellInkHatch) {
              scene.rect(sc.startX, by, bw, bh, { rx: 2.5, fill: dwellInkHatch, stroke: "none", layer: "nodes" });
            }
            // Engraved end-caps
            scene.line(sc.startX, by - 2.5, sc.startX, by + bh + 2.5, { stroke: col, sw: 1.65, layer: "nodes" });
            scene.line(sc.endX, by - 2.5, sc.endX, by + bh + 2.5, { stroke: col, sw: 1.65, layer: "nodes" });

            // Duration readout centered inside or just above bar
            const durTxt = formatUnitValue(sc.dwellLen, sc.unit, true);
            const durW = estWidth(durTxt, 8.2);
            if (bw >= durW + 10) {
              const fgOnBar = T.ink ? "#121212" : luminance(fillCol) < 0.52 ? "#fbf6ea" : "#1f150c";
              scene.text(durTxt, sc.midX, y + 2.8, {
                size: 8.2,
                weight: 700,
                fill: fgOnBar,
                anchor: "middle",
                halo: T.ink ? "#ffffff" : undefined,
                haloW: T.ink ? 2.2 : undefined,
                layer: "labels",
              });
            }
          } else {
            // Requested dwell: open dashed hollow bracket bar (visually NEVER confused with confirmed stay!)
            const rCol = T.ink ? "#2d2d2d" : T.highlight;
            scene.rect(sc.startX, by, bw, bh, {
              rx: 2,
              fill: T.panel,
              fillOp: 0.92,
              stroke: isStepHit ? (T.ink ? T.pen : T.accent) : rCol,
              sw: isStepHit ? 1.8 : 1.25,
              dash: [3.6, 2.4],
              layer: "nodes",
            });
            // Open square brackets at ends
            scene.path(`M${r2(sc.startX + 4)} ${r2(by - 2)} H${sc.startX} V${r2(by + bh + 2)} H${r2(sc.startX + 4)}`, {
              fill: "none",
              stroke: rCol,
              sw: 1.4,
              layer: "nodes",
            });
            scene.path(`M${r2(sc.endX - 4)} ${r2(by - 2)} H${sc.endX} V${r2(by + bh + 2)} H${r2(sc.endX - 4)}`, {
              fill: "none",
              stroke: rCol,
              sw: 1.4,
              layer: "nodes",
            });
            const reqTxt = `req. ${formatUnitValue(sc.dwellLen, sc.unit, true)}`;
            if (bw >= estWidth(reqTxt, 7.8, { italic: true }) + 8) {
              scene.text(reqTxt, sc.midX, y + 2.7, {
                size: 7.8,
                italic: true,
                fill: T.ink ? "#222222" : T.text(T.highlight),
                anchor: "middle",
                layer: "labels",
              });
            }
          }

          interpolatedSegments.push({
            travelerId: tr.id,
            travelerName: tr.name,
            color: tr.color,
            x0: sc.startX,
            y0: y,
            x1: sc.endX,
            y1: y,
            kind: sc.kind,
            fromPlace: sc.place,
            toPlace: sc.place,
            label: `${sc.place} · ${sc.kind === "dwell" ? "Confirmed dwell" : "Requested stay"} (${formatSampleRange(sc)})`,
          });
        } else {
          // Point marker (departure, arrival, sighting, report, elapsed, stop)
          if (isStepHit) {
            scene.circle(sc.startX, y, 8.8, {
              fill: "none",
              stroke: T.ink ? T.pen : T.highlight,
              sw: 1.8,
              layer: "nodes",
            });
          }
          drawStopMarker(scene, sc.kind, sc.startX, y, 4.9, col, T.panel, T, "nodes");
        }

        // Smart collision-avoided compact callout label near each marker / dwell bar
        const shortTag =
          sc.label ||
          (sc.kind === "dwell" && sc.dwellLen
            ? `${formatUnitValue(sc.dwellLen, sc.unit, true)} stay`
            : sc.kind === "requested-dwell" && sc.dwellLen
              ? `Req. ${formatUnitValue(sc.dwellLen, sc.unit, true)}`
              : sc.kind === "sighting"
                ? `Sighting · ${formatUnitValue(sc.position, sc.unit, true)}`
                : sc.kind === "report"
                  ? `Recalled · ${formatUnitValue(sc.position, sc.unit, true)}`
                  : `${km.short} · ${formatUnitValue(sc.position, sc.unit, true)}`);

        const lblFit = fitText(shortTag, (sc.panel.w - 12) / TYPE_ALLOWANCE, 8, 7);
        const lw = upperWidth(lblFit.text, lblFit.size) + 8;
        const lh = 13;
        const candidates = [
          { x: sc.endX + 13, y: y - lh / 2 },
          { x: sc.startX - lw - 13, y: y - lh / 2 },
        ];
        for (const offset of [12, 28, 44]) {
          for (const top of [y - offset - lh, y + offset]) {
            for (const x of [sc.midX - lw / 2, sc.midX - lw, sc.midX]) {
              candidates.push({ x, y: top });
            }
          }
        }
        let chosen = null;
        let bestScore = Infinity;
        for (const cand of candidates) {
          const bx = clamp(cand.x, sc.panel.x0 + 2, sc.panel.x1 - lw - 2);
          const by = clamp(cand.y, plotY0 + 2, plotY1 - lh - 2);
          const box = { x: bx, y: by, w: lw, h: lh };
          if (overlapsAny(box)) continue;
          // A far label can read as belonging to a neighboring station.
          const dx = Math.max(sc.startX - bx - lw, bx - sc.endX, 0);
          const score = Math.hypot(dx, by + lh / 2 - y) + (coversLeg(box) ? 14 : 0);
          if (score < bestScore) {
            chosen = box;
            bestScore = score;
          }
        }
        // In a narrow clock the three nearby rows can all be full.
        // Search their remaining gaps before placing a more distant callout.
        if (!chosen) {
          const left = sc.panel.x0 + 2, right = sc.panel.x1 - lw - 2;
          for (let offset = 0; offset <= 96 && !chosen; offset += 2) {
            for (const top of [y - lh / 2 - offset, y - lh / 2 + offset]) {
              if (top < plotY0 + 2 || top + lh > plotY1 - 2) continue;
              for (const x of [clamp(sc.midX - lw / 2, left, right), left, right]) {
                const box = { x, y: top, w: lw, h: lh };
                if (overlapsAny(box, 1, 1)) continue;
                chosen = box;
                // Keep the long part of a leader outside the callouts.
                const toRight = sc.midX >= (sc.panel.x0 + sc.panel.x1) / 2;
                const side = toRight ? sc.panel.x1 - 1 : sc.panel.x0 + 1;
                const end = toRight ? x + lw : x;
                scene.path(`M${sc.midX} ${y} H${side} V${top + lh / 2} H${end}`, {
                  fill: "none", stroke: col, sw: 0.8, strokeOp: 0.7, layer: "grid",
                });
                break;
              }
              if (chosen) break;
            }
          }
        }
        if (chosen) {
          occupied.push(chosen);
          scene.rect(chosen.x, chosen.y, chosen.w, chosen.h, {
            rx: 2.5,
            fill: T.panel,
            fillOp: 0.9,
            stroke: isStepHit ? (T.ink ? T.pen : T.highlight) : col,
            strokeOp: isStepHit ? 0.95 : 0.45,
            sw: isStepHit ? 1.15 : 0.7,
            layer: "annotations",
          });
          scene.text(lblFit.text, r2(chosen.x + chosen.w * 0.5), r2(chosen.y + 9.4), {
            size: lblFit.size,
            italic: sc.kind === "sighting" || sc.kind === "report" || sc.kind === "requested-dwell",
            fill: sc.kind === "dwell" ? T.pen : km.text,
            anchor: "middle",
            layer: "annotations",
          });
        }
      });

      // Interactive hit region for this sample/dwell
      const hitW = Math.max(16, sc.endX - sc.startX + 6);
      scene.hit(
        sc.bar
          ? {
              id: sc.id,
              shape: "rect",
              x: sc.midX - hitW / 2,
              y: y - 9,
              w: hitW,
              h: 18,
              title: `${sc.place} · ${km.short}`,
              subtitle: `${tr.name} · ${sc.clockReadout}`,
              badges: [km.label, `Evidence: ${sc.evidence}`, ...(sc.visit !== null ? [`Visit #${sc.visit}`] : [])],
              note: [sc.locator, sc.note].filter(Boolean).join(" — ") || `${km.label} at ${sc.place}.`,
              color: tr.color,
              relatedIds: [sc.stationId, tr.id],
              meta: { kind: "stop", action: "scrub", step: idx, entityId: sc.id, clickPatch: { step: idx } },
            }
          : {
              id: sc.id,
              shape: "circle",
              cx: sc.startX,
              cy: y,
              r: 10,
              title: `${sc.place} · ${km.short}`,
              subtitle: `${tr.name} · ${sc.clockReadout}`,
              badges: [km.label, `Evidence: ${sc.evidence}`, ...(sc.visit !== null ? [`Visit #${sc.visit}`] : [])],
              note: [sc.locator, sc.note].filter(Boolean).join(" — ") || `${km.label} at ${sc.place}.`,
              color: tr.color,
              relatedIds: [sc.stationId, tr.id],
              meta: { kind: "stop", action: "scrub", step: idx, entityId: sc.id, clickPatch: { step: idx } },
            },
      );
    });

    // -------------------------------------------------------------------------
    // 8. RIGHT ITINERARY DOSSIER & CONFIRMED DWELL AUDIT PANEL
    // -------------------------------------------------------------------------
    const dX = dossierPanel.x + 10;
    const dW = dossierPanel.w - 20;
    let dY = dossierPanel.y + panelHdrH + 10;

    // 8A. Confirmed Dwell Totals Card (strictly excludes sightings, requested-dwells, retrospective reports!)
    const confirmedDwells = sampleCoords.filter(
      (sc) => sc.kind === "dwell" && isVerifiedSample(sc) && (!focusTravelerId || sc.travelerId === focusTravelerId) && (!focusStationId || sc.stationId === focusStationId),
    );
    const excludedNonDwells = sampleCoords.filter(
      (sc) => (sc.kind === "requested-dwell" || sc.kind === "sighting" || sc.kind === "report") && (!focusTravelerId || sc.travelerId === focusTravelerId) && (!focusStationId || sc.stationId === focusStationId),
    );

    // Aggregate confirmed dwells ONLY within identical (clock, unit) or per-station/unit
    const dwellBuckets = new Map();
    for (const dw of confirmedDwells) {
      if (!dw.dwellLen) continue;
      const key = `${dw.unit}||${dw.place}`;
      const cur = dwellBuckets.get(key) || { place: dw.place, unit: dw.unit, total: 0, clock: dw.clock };
      cur.total += dw.dwellLen;
      dwellBuckets.set(key, cur);
    }
    const dwellSummaryList = Array.from(dwellBuckets.values());

    const sumCardH = Math.min(136, 56 + Math.max(1, Math.min(3, dwellSummaryList.length)) * 18 + (excludedNonDwells.length ? 22 : 0));
    scene.rect(dX, dY, dW, sumCardH, {
      rx: 3.5,
      fill: T.panelAlt,
      fillOp: T.ink ? 0.72 : 0.84,
      stroke: T.border,
      sw: 0.9,
      layer: "bands",
    });
    scene.rect(dX, dY, 3.5, sumCardH, {
      rx: 1.5,
      fill: T.ink ? "#181818" : T.accent3,
      stroke: "none",
      layer: "bands",
    });
    scene.text("CONFIRMED DWELL AUDIT", dX + 12, dY + 15.5, {
      size: 8.4,
      ls: 1.1,
      fill: T.ink ? T.pen : T.text(T.accent3),
      anchor: "start",
      layer: "titles",
    });
    scene.text(
      dynMode === "verified-only" ? "VERIFIED FILTER ACTIVE" : "STRICT STAY TOTALS",
      dX + dW - 8,
      dY + 15.5,
      {
        size: 7.4,
        ls: 0.5,
        fill: T.muted,
        anchor: "end",
        layer: "labels",
      },
    );
    scene.line(dX + 10, dY + 21, dX + dW - 8, dY + 21, { stroke: T.border, sw: 0.6, opacity: 0.65, layer: "grid" });

    let sy = dY + 35;
    if (!dwellSummaryList.length) {
      scene.text("No confirmed measured stays in current scope.", dX + 12, sy, {
        size: 8.8,
        italic: true,
        fill: T.muted,
        anchor: "start",
        layer: "labels",
      });
      sy += 18;
    } else {
      dwellSummaryList.slice(0, 3).forEach((bk) => {
        const leftLbl = fitText(`${bk.place} (${bk.clock})`, dW - 92, 8.8, 7.5);
        scene.text(leftLbl.text, dX + 12, sy, { size: leftLbl.size, fill: T.pen, anchor: "start", layer: "labels" });
        scene.text(formatUnitValue(bk.total, bk.unit, false), dX + dW - 10, sy, {
          size: 9.0,
          weight: 700,
          fill: T.ink ? T.pen : T.text(T.accent3),
          anchor: "end",
          layer: "labels",
        });
        sy += 17.5;
      });
    }
    if (excludedNonDwells.length) {
      const exKinds = excludedNonDwells.map((x) => `${x.place} (${kindMeta(x.kind, T).short.toLowerCase()})`).slice(0, 2).join(", ");
      const exFit = fitText(`Outside total: ${exKinds}`, dW - 20, 8.0, 7.0, { italic: true });
      scene.text(exFit.text, dX + 12, dY + sumCardH - 10, {
        size: exFit.size,
        italic: true,
        fill: T.ink ? "#3a3a3a" : T.text(T.highlight),
        anchor: "start",
        layer: "annotations",
      });
    }

    dY += sumCardH + 10;

    // 8B. Chronological Stop & Dwell Manifest Cards
    scene.text("CHRONOLOGICAL LOG", dX + 2, dY + 8, {
      size: 8.3,
      ls: 1.15,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });
    scene.text(`${sampleCoords.length} entries`, dX + dW - 2, dY + 8, {
      size: 8.0,
      italic: true,
      fill: T.muted,
      anchor: "end",
      layer: "labels",
    });
    dY += 15;

    const availDossierH = dossierPanel.y + dossierPanel.h - dY - 8;
    const maxVisibleCards = Math.min(sampleCoords.length, Math.max(1, Math.floor(availDossierH / 56)));
    const cardGap = 6;
    const cardH = Math.min(82, Math.max(46, Math.floor((availDossierH - (maxVisibleCards - 1) * cardGap) / maxVisibleCards)));

    // If scrubbed past maxVisibleCards, keep active step smoothly in view
    let startCardIdx = 0;
    if (activeStepIdx !== null && activeStepIdx >= maxVisibleCards) {
      startCardIdx = Math.min(sampleCoords.length - maxVisibleCards, activeStepIdx - maxVisibleCards + 1);
    }

    for (let ci = 0; ci < maxVisibleCards; ci++) {
      const idx = startCardIdx + ci;
      const sc = sampleCoords[idx];
      if (!sc) break;
      const km = kindMeta(sc.kind, T);
      const isFocusedCard = activeStepIdx === idx || focusSampleId === sc.id;
      const cAlpha = sampleAlpha(sc);
      const cy = r2(dY + ci * (cardH + cardGap));

      scene.withAlpha(cAlpha, () => {
        scene.rect(dX, cy, dW, cardH, {
          rx: 3,
          fill: isFocusedCard ? (T.ink ? "#efefef" : T.mix(T.panel, T.highlight, T.dark ? 0.2 : 0.14)) : T.panel,
          stroke: isFocusedCard ? (T.ink ? T.pen : T.highlight) : T.border,
          sw: isFocusedCard ? 1.45 : 0.85,
          layer: "nodes",
        });
        scene.rect(dX, cy, 3.2, cardH, {
          rx: 1.4,
          fill: km.stroke,
          stroke: "none",
          layer: "nodes",
        });

        // Header line: index + place + kind pill
        const idxTxt = `${String(sc.order).padStart(2, "0")}`;
        scene.text(idxTxt, dX + 10, cy + 14.5, {
          size: 8.6,
          weight: 700,
          fill: T.trim,
          anchor: "start",
          layer: "labels",
        });
        const pillW = Math.min(104, Math.ceil(upperWidth(km.short, 7.2, 0.4) + 14));
        const pFit = fitText(sc.place, dW - pillW - 40, 10.2, 8.2);
        scene.text(pFit.text, dX + 28, cy + 14.5, {
          size: pFit.size,
          weight: 700,
          fill: T.pen,
          anchor: "start",
          layer: "labels",
        });
        scene.rect(dX + dW - pillW - 7, cy + 5, pillW, 14, {
          rx: 7,
          fill: km.fill,
          stroke: km.stroke,
          sw: 0.75,
          layer: "nodes",
        });
        scene.text(km.short.toUpperCase(), dX + dW - pillW * 0.5 - 7, cy + 14.2, {
          size: 7.1,
          ls: 0.4,
          fill: km.text,
          anchor: "middle",
          layer: "labels",
        });

        // Clock & position reading
        const clkLine = fitText(`${sc.clock} · ${formatSampleRange(sc)}`, dW - 30, 8.4, 7.2);
        scene.text(clkLine.text, dX + 10, cy + 28.5, {
          size: clkLine.size,
          fill: T.ink ? "#222222" : T.text(T.accent2),
          anchor: "start",
          layer: "labels",
        });
        drawEvidencePip(scene, sc.evidence, dX + dW - 12, cy + 25.5, 3.2, T, "nodes");

        // Passage locator / note
        if (cardH >= 48) {
          const locLines = wrapText(sc.locator || sc.note || "", dW - 20, 8.0, { italic: true, maxLines: cardH >= 66 ? 2 : 1 });
          locLines.forEach((ln, li) => {
            scene.text(ln, dX + 10, cy + 41 + li * 10.8, {
              size: 8.0,
              italic: true,
              fill: T.muted,
              anchor: "start",
              layer: "annotations",
            });
          });
        }
      });

      scene.hit({
        id: `dossier_${sc.id}`,
        shape: "rect",
        x: dX,
        y: cy,
        w: dW,
        h: cardH,
        title: `${sc.place} · ${km.short}`,
        subtitle: `${sc.travelerName} · ${sc.clockReadout}`,
        badges: [km.label, `Evidence: ${sc.evidence}`],
        note: [sc.locator, sc.note].filter(Boolean).join(" — "),
        color: km.stroke,
        relatedIds: [sc.id, sc.stationId],
        meta: { kind: "stop", action: "scrub", step: idx, entityId: sc.id, clickPatch: { step: idx } },
      });
    }

    // -------------------------------------------------------------------------
    // 9. BOTTOM CLOCK-ORIGIN & EVIDENCE FOOTER STRIP
    // -------------------------------------------------------------------------
    scene.rect(chrome.leftX, footerY, chrome.width, footerH, {
      rx: 4,
      fill: T.panel,
      fillOp: T.ink ? 1 : 0.94,
      stroke: T.border,
      sw: 1.0,
      layer: "bg",
    });
    const chipGap = 8;
    // Reserve space in proportion to the title, unit range or two lines of stops, whichever
    // needs more. Keep a place together when the route turns onto the next line.
    const chips = panelLayouts.map((pan, i) => {
      const title = `P${i + 1} · ${pan.clock}`;
      const places = Array.from(new Set(pan.samples.map(x => x.place)));
      const range = `Unit: ${pan.unit} (${r1(pan.domMin)}–${r1(pan.domMax)})`;
      const weight = 12 + Math.max(upperWidth(title, 8.4), upperWidth(range, 7.9), upperWidth(places.join(" → "), 7.9) / 2);
      return { title, range, places, weight };
    });
    const chipWeight = chips.reduce((sum, chip) => sum + chip.weight, 0);
    // Allow a long sequence to use more of the strip while reserving
    // at least a fifth of its width for the source notes.
    const gutters = 24 + (chips.length - 1) * chipGap;
    const clocksW = clamp(chipWeight + gutters, chrome.width * 0.62, chrome.width * 0.8);
    const fSplitX = r2(chrome.leftX + clocksW);
    scene.line(fSplitX, footerY + 8, fSplitX, footerY + footerH - 8, {
      stroke: T.border,
      sw: 0.8,
      dash: [3, 2.5],
      layer: "grid",
    });

    // Left footer: Local Clock Panels & Scale-Break Summary
    scene.text("LOCAL CLOCK ORIGINS & SCALE BREAKS", chrome.leftX + 12, footerY + 16, {
      size: 8.3,
      ls: 1.15,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });
    const chipAreaW = clocksW - gutters;
    let cx = chrome.leftX + 12;
    for (const { title, range, places, weight } of chips) {
      const chipW = r2(chipAreaW * weight / chipWeight);
      const cy = footerY + 24;
      const ch = footerH - 32;
      scene.rect(cx, cy, chipW, ch, {
        rx: 3,
        fill: T.panelAlt,
        fillOp: T.ink ? 0.72 : 0.82,
        stroke: T.border,
        sw: 0.75,
        layer: "bands",
      });
      const available = (chipW - 12) / TYPE_ALLOWANCE;
      const pHdr = fitText(title, available, 8.4, 7);
      scene.text(pHdr.text, cx + 6, cy + 12, { size: pHdr.size, weight: 700, fill: T.pen, anchor: "start", layer: "labels" });
      const pRng = fitText(range, available, 7.9, 7, { italic: true });
      scene.text(pRng.text, cx + 6, cy + 23, { size: pRng.size, italic: true, fill: T.muted, anchor: "start", layer: "labels" });
      const route = [];
      for (const place of places) {
        const next = route.length ? route[route.length - 1] + " → " + place : place;
        if (!route.length || (route.length < 3 && estWidth(next, 7.9) > available)) {
          route.push(route.length ? "→ " + place : place);
        } else {
          route[route.length - 1] = next;
        }
      }
      route.forEach((line, i) => {
        const fit = fitText(line, available, 7.9, 7);
        scene.text(fit.text, cx + 6, cy + 33 + i * 9, { size: fit.size, fill: T.trim, anchor: "start", layer: "labels" });
      });
      cx += chipW + chipGap;
    }

    // Right footer: Source Anchors & Epistemic Notes
    scene.text("SOURCE ANCHORS & INVARIANTS", fSplitX + 12, footerY + 16, {
      size: 8.3,
      ls: 1.15,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });
    const rightFootW = chrome.rightX - fSplitX - 24;
    const anchorStr = M.anchors.length ? M.anchors.slice(0, 3).join(" · ") : M.notes.slice(0, 2).join(" · ");
    const invText =
      anchorStr ||
      "Rows encode ordered itinerary stops; horizontal segments record confirmed stays; sightings and requested stays never increment dwell totals.";
    const fLines = wrapText(invText, rightFootW, 8.4, { italic: true, maxLines: 3 });
    fLines.forEach((ln, li) => {
      scene.text(ln, fSplitX + 12, footerY + 32 + li * 13.5, {
        size: 8.4,
        italic: true,
        fill: T.muted,
        anchor: "start",
        layer: "annotations",
      });
    });

    // -------------------------------------------------------------------------
    // 10. DYNAMIC TIME-AXIS PLAYHEAD & LIVE TELEMETRY METADATA (ZERO-OP DEFAULT!)
    // -------------------------------------------------------------------------
    let readout = null;
    if (isDynamic) {
      let sweepX = null;
      let sweepTitle = "";
      let sweepSub = "";
      const pips = [];

      if (activeStepIdx !== null && sampleCoords[activeStepIdx]) {
        const sc = sampleCoords[activeStepIdx];
        sweepX = sc.midX;
        sweepTitle = `${sc.place} · ${kindMeta(sc.kind, T).short}`;
        sweepSub = sc.clockReadout;
      } else if (dynPlayhead) {
        if (Number.isFinite(dynPlayhead.step) && sampleCoords.length) {
          const idx = clamp(Math.round(dynPlayhead.step), 0, sampleCoords.length - 1);
          const sc = sampleCoords[idx];
          sweepX = sc.midX;
          sweepTitle = `${sc.place} · ${kindMeta(sc.kind, T).short}`;
          sweepSub = sc.clockReadout;
        } else {
          const norm = clamp(dynPlayhead.norm ?? 0, 0, 1);
          sweepX = r2(plotX0 + norm * plotW);
          // Find nearest sample to sweepX
          let nearest = sampleCoords[0] || null;
          let bestD = Infinity;
          for (const sc of sampleCoords) {
            const d = Math.abs(sc.midX - sweepX);
            if (d < bestD) {
              bestD = d;
              nearest = sc;
            }
          }
          if (nearest) {
            sweepTitle = `${nearest.place} · ${nearest.clock}`;
            sweepSub = formatSampleRange(nearest);
          }
        }
      }

      if (sweepX !== null) {
        // Compute live intersection pips across every active traveler segment at sweepX
        const activeTravelerStatus = [];
        for (const seg of interpolatedSegments) {
          if (focusTravelerId && seg.travelerId !== focusTravelerId) continue;
          const xLo = Math.min(seg.x0, seg.x1);
          const xHi = Math.max(seg.x0, seg.x1);
          if (sweepX >= xLo - 2 && sweepX <= xHi + 2) {
            const frac = xHi > xLo ? clamp((sweepX - seg.x0) / (seg.x1 - seg.x0), 0, 1) : 0;
            const py = r2(seg.y0 + (seg.y1 - seg.y0) * frac);
            pips.push({ y: py, color: seg.color, r: 4.0 });
            activeTravelerStatus.push(seg.label);
          }
        }
        if (!pips.length && activeStepIdx !== null && sampleCoords[activeStepIdx]) {
          const sc = sampleCoords[activeStepIdx];
          const tr = M.travelerById.get(sc.travelerId);
          pips.push({ y: sc.y, color: tr?.color || T.highlight, r: 4.2 });
        }

        scene.drawPlayheadLine(sweepX, plotY0 - 4, plotY1 + 4, T.highlight, sweepTitle, {
          sublabel: sweepSub,
          pips,
          minX: plotX0,
          maxX: plotX1,
          labelY: plotY0 + 16,
          layer: "hud",
        });

        const metrics = [
          { label: "Confirmed Dwells", value: String(confirmedDwells.length) },
          { label: "Clock Panels", value: String(panelLayouts.length) },
          { label: "Scale Breaks", value: String(M.breaks.length) },
        ];
        if (activeStepIdx !== null && sampleCoords[activeStepIdx]) {
          const sc = sampleCoords[activeStepIdx];
          metrics.unshift({ label: "Clock Reading", value: formatSampleRange(sc) });
        }
        readout = {
          title: sweepTitle || M.title,
          subtitle: sweepSub || activeTravelerStatus[0] || "",
          summary: [sweepTitle, sweepSub].filter(Boolean).join(" · "),
          metrics,
          note: activeStepIdx !== null && sampleCoords[activeStepIdx] ? sampleCoords[activeStepIdx].locator : "",
        };
      } else {
        const modeTitle =
          dynMode === "verified-only"
            ? "VERIFIED STAYS ONLY"
            : dynMode === "dwells"
              ? "DWELL DURATION FOCUS"
              : focusStationId
                ? `STATION · ${M.stationById.get(focusStationId)?.name || focusStationId}`
                : focusTravelerId
                  ? `TRAVELLER · ${M.travelerById.get(focusTravelerId)?.name || focusTravelerId}`
                  : focusSampleId && sampleById.has(focusSampleId)
                    ? `STOP · ${sampleById.get(focusSampleId).place}`
                    : "ITINERARY FILTER";
        const subText = `${confirmedDwells.length} confirmed dwell${confirmedDwells.length === 1 ? "" : "s"} · ${excludedNonDwells.length} excluded sighting/request`;
        scene.drawReadoutChip(r2((plotX0 + plotX1) * 0.5), plotY0 + 16, modeTitle, subText, c, {
          color: dynMode === "verified-only" ? T.accent3 : T.highlight,
          minX: plotX0 + 6,
          maxX: plotX1 - 6,
          maxW: Math.min(360, plotW - 20),
          layer: "hud",
        });
        readout = {
          title: modeTitle,
          subtitle: subText,
          summary: `${modeTitle} · ${subText}`,
          metrics: [
            { label: "Confirmed Dwells", value: String(confirmedDwells.length) },
            { label: "Excluded Non-Stays", value: String(excludedNonDwells.length) },
            { label: "Stations", value: String(M.stations.length) },
          ],
        };
      }
    }

    scene.setMeta({
      dynamicActive: isDynamic,
      readout,
      geometry: {
        kind: "flow",
        archetype: "flow",
        grammar: "itinerary",
        spineLeft: plotX0,
        spineRight: plotX1,
        band1Top: plotY0,
        band3Bottom: plotY1,
        xs: sampleCoords.map((sc) => sc.midX),
        stages: sampleCoords.map((sc, idx) => ({
          id: sc.id,
          idx,
          x: sc.midX,
          y: sc.y,
          place: sc.place,
          date: formatSampleRange(sc),
          clock: sc.clock,
          kind: sc.kind,
          dwellLen: sc.dwellLen,
        })),
        plot: { x: plotX0, y: plotY0, w: plotW, h: plotH },
        stations: stationLayouts.map((st) => ({ id: st.id, name: st.name, y: st.y })),
        panels: panelLayouts.map((p) => ({ id: p.id, clock: p.clock, unit: p.unit, x0: p.x0, x1: p.x1 })),
      },
    });
  }

  registry.register("itinerary", buildItinerary);

  if (typeof module !== "undefined") {
    module.exports = { buildItinerary, normalizeSpec };
  }
})(
  typeof module !== "undefined" ? require("./diagram-00-scene").AtlasScene : typeof AtlasScene !== "undefined" ? AtlasScene : null,
  typeof module !== "undefined" ? require("./diagram-00-scene").AtlasDiagramRegistry : typeof AtlasDiagramRegistry !== "undefined" ? AtlasDiagramRegistry : null,
);
