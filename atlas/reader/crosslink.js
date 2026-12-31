// Cross-Sheet Spatial & Entity Resolver (Timeline <-> Map bidirectional linking across multi-volume works).
((MR) => {
  const { fold } = MR;

  const SPATIAL_CHARTS = new Set(["land", "stars", "elevation"]);

  // A moving place keeps its own history. For both directions of a map
  // link, use its position in the event before resolving any parent marks.
  function spatialPlaceIds(event) {
    const ids = event.place_ids || [], mobile = event.mobilePlace;
    if (!mobile) return ids;
    return [...new Set(ids.map(id => id === mobile.id ? mobile.at : id))];
  }

  function placeCoordOf(sheet, name) {
    const p = sheet?.places;
    if (!p || !name) return null;
    const s = p.settlements?.[name];
    if (s) {
      const at = Array.isArray(s) ? s : s.at;
      if (Array.isArray(at) && at.length >= 2) return { x: at[0], y: at[1], kind: "settlement" };
    }
    const e = p.estimates?.[name];
    if (e) {
      const at = Array.isArray(e) ? e : e.at;
      if (Array.isArray(at) && at.length >= 2) return { x: at[0], y: at[1], kind: "estimate" };
    }
    const d = p.details?.[name];
    if (d) {
      const at = Array.isArray(d) ? d : d.at;
      if (Array.isArray(at) && at.length >= 2) return { x: at[0], y: at[1], kind: "detail" };
    }
    return null;
  }

  function buildShelfCrossIndex(shelfItems = MR.shelfItems) {
    const sheets = Array.isArray(shelfItems) ? shelfItems.filter(Boolean) : [];
    const bySheet = new Map();
    const globalWithin = new Map(); // childPlaceId -> parentPlaceId
    const placeIdToTargets = new Map(); // placeId -> [{ sheet, placeName, x, y, kind, depth }]

    // Pass 1: collect all direct place IDs + parent chains across all shelf spatial sheets
    // Also ingest canonical placeParents tables from timeline sheets so sub-places resolve to continental stops
    // without mutating each event's verbatim place_ids array.
    for (const w of sheets) {
      const pp = w.geography?.placeParents;
      if (pp && typeof pp === "object") {
        for (const [cid, pid] of Object.entries(pp)) {
          if (cid && pid && cid !== pid && !globalWithin.has(cid)) globalWithin.set(cid, pid);
        }
      }
      const chart = w.geography?.chart || "land";
      if (!SPATIAL_CHARTS.has(chart)) continue;
      const ids = w.places?.ids || {};
      const within = w.places?.within || {};
      const directById = new Map(); // placeId -> { placeName, x, y, kind }
      const idByName = new Map();

      for (const [displayName, pid] of Object.entries(ids)) {
        if (!pid) continue;
        idByName.set(displayName, pid);
        const pt = placeCoordOf(w, displayName);
        if (pt && !directById.has(pid)) {
          directById.set(pid, { placeName: displayName, ...pt });
        }
      }
      // Build global within_id parent pointers (prefer ID->ID; also normalize display-name keys via ids)
      for (const [childKey, parentVal] of Object.entries(within)) {
        const cid = ids[childKey] || childKey;
        const pid = ids[parentVal] || parentVal;
        if (cid && pid && cid !== pid && !globalWithin.has(cid)) {
          globalWithin.set(cid, pid);
        }
      }
      bySheet.set(w.id, { sheet: w, chart, directById, idByName });
    }

    // Helper: resolve any placeId on a specific spatial sheet (direct or via within_id ancestry)
    function resolveOnOne(sheetRec, placeId) {
      let cur = placeId;
      for (let depth = 0; depth < 8 && cur; depth++) {
        const hit = sheetRec.directById.get(cur);
        if (hit) return { sheet: sheetRec.sheet, ...hit, depth, matchedId: cur };
        cur = globalWithin.get(cur) || null;
      }
      return null;
    }

    // Pass 2: index every placeId known anywhere in shelf (spatial sheets + timeline events)
    const allPlaceIds = new Set(globalWithin.keys());
    for (const rec of bySheet.values()) {
      for (const pid of rec.directById.keys()) allPlaceIds.add(pid);
    }
    for (const w of sheets) {
      if (w.geography?.chart !== "timeline") continue;
      for (const ev of w.geography.events || []) {
        for (const pid of spatialPlaceIds(ev)) allPlaceIds.add(pid);
      }
    }
    for (const pid of allPlaceIds) {
      const hits = [];
      for (const rec of bySheet.values()) {
        const m = resolveOnOne(rec, pid);
        if (m) hits.push(m);
      }
      if (hits.length) {
        // Sort: direct match (depth 0) first, prefer land/world maps before city/elevation unless direct
        hits.sort((a, b) => {
          if (a.depth !== b.depth) return a.depth - b.depth;
          const rank = (w) => (w.geography?.chart === "land" && !w.geography?.survey ? 0 : w.geography?.chart === "elevation" ? 1 : 2);
          return rank(a.sheet) - rank(b.sheet);
        });
        placeIdToTargets.set(pid, hits);
      }
    }

    // Pass 3: index timeline events by placeId (including ancestors via globalWithin)
    const timelineBySheet = new Map();
    for (const w of sheets) {
      if (w.geography?.chart !== "timeline") continue;
      const byPlaceId = new Map(); // placeId -> Set<eventId>
      const add = (pid, evId) => {
        let s = byPlaceId.get(pid);
        if (!s) byPlaceId.set(pid, (s = new Set()));
        s.add(evId);
      };
      for (const ev of w.geography.events || []) {
        for (const pid of spatialPlaceIds(ev)) {
          let cur = pid;
          for (let d = 0; d < 8 && cur; d++) {
            add(cur, ev.id);
            cur = globalWithin.get(cur) || null;
          }
        }
      }
      timelineBySheet.set(w.id, { sheet: w, byPlaceId });
    }

    const index = {
      sheets,
      bySheet,
      globalWithin,
      placeIdToTargets,
      timelineBySheet,
      resolveOnOne,
    };
    MR._shelfCrossIndex = index;
    return index;
  }

  function getCrossIndex() {
    if (!MR._shelfCrossIndex || MR._shelfCrossIndex.sheets !== MR.shelfItems) {
      return buildShelfCrossIndex(MR.shelfItems);
    }
    return MR._shelfCrossIndex;
  }

  // Resolve a timeline event (or array of events from playhead) onto a target spatial sheet + report alternate maps.
  function resolveEventOnSheet(evOrList, targetSheet, activeRoutes = []) {
    const events = Array.isArray(evOrList) ? evOrList.filter(Boolean) : evOrList ? [evOrList] : [];
    const empty = { places: [], routeIndices: new Set(), otherSheets: [], label: "" };
    if (!events.length) return empty;
    const idx = getCrossIndex();
    const sheetRec = targetSheet ? idx.bySheet.get(targetSheet.id) : null;
    const seenPlace = new Set();
    const places = [];
    const otherBySheet = new Map();

    for (const ev of events) {
      const pids = spatialPlaceIds(ev);
      let matchedHere = false;
      for (let i = 0; i < pids.length; i++) {
        const pid = pids[i];
        const isPrimary = i === 0;
        if (sheetRec) {
          const m = idx.resolveOnOne(sheetRec, pid);
          if (m) {
            matchedHere = true;
            if (!seenPlace.has(m.placeName)) {
              seenPlace.add(m.placeName);
              places.push({
                name: m.placeName,
                x: m.x,
                y: m.y,
                primary: isPrimary,
                label: m.placeName,
                depth: m.depth,
                placeIdx: i,
              });
            } else if (isPrimary) {
              const existing = places.find((p) => p.name === m.placeName);
              if (existing) {
                existing.primary = true;
                existing.placeIdx = 0;
              }
            }
          }
        }
        const allTargets = idx.placeIdToTargets.get(pid) || [];
        for (const t of allTargets) {
          if (targetSheet && t.sheet.id === targetSheet.id) continue;
          let rec = otherBySheet.get(t.sheet.id);
          if (!rec) {
            rec = {
              sheet: t.sheet,
              places: [],
              bestDepth: t.depth,
              hasPrimary: false,
              primaryDepth: Infinity,
              bestPlaceIdx: i,
            };
            otherBySheet.set(t.sheet.id, rec);
          }
          if (t.depth < rec.bestDepth) rec.bestDepth = t.depth;
          if (i < rec.bestPlaceIdx) rec.bestPlaceIdx = i;
          if (isPrimary) {
            rec.hasPrimary = true;
            if (t.depth < rec.primaryDepth) rec.primaryDepth = t.depth;
          }
          const existingOther = rec.places.find((p) => p.name === t.placeName);
          if (!existingOther) {
            rec.places.push({ name: t.placeName, x: t.x, y: t.y, primary: isPrimary, label: t.placeName, depth: t.depth, placeIdx: i });
          } else if (isPrimary) {
            existingOther.primary = true;
            existingOther.placeIdx = 0;
          }
        }
      }
      // Best-effort name fallback for legacy sheets without place_ids
      if (!matchedHere && sheetRec && !pids.length && ev.name) {
        const hay = fold(ev.name + " " + (ev.note || ""));
        for (const name of Object.keys(targetSheet.places?.settlements || {})) {
          if (name.length >= 4 && hay.includes(fold(name)) && !seenPlace.has(name)) {
            const pt = placeCoordOf(targetSheet, name);
            if (pt) {
              seenPlace.add(name);
              places.push({ name, x: pt.x, y: pt.y, primary: true, label: name, depth: 0, placeIdx: 0 });
              break;
            }
          }
        }
      }
    }

    places.sort((a, b) => {
      if (a.primary !== b.primary) return a.primary ? -1 : 1;
      if ((a.placeIdx ?? 99) !== (b.placeIdx ?? 99)) return (a.placeIdx ?? 99) - (b.placeIdx ?? 99);
      return (a.depth ?? 0) - (b.depth ?? 0);
    });

    // Match participating character routes on the map sheet via entity_id or actor names
    const routeIndices = new Set();
    if (activeRoutes?.length) {
      const evEntityIds = new Set();
      const evActorNames = new Set();
      for (const ev of events) {
        for (const a of ev.actors || []) evActorNames.add(fold(a));
        for (const eid of ev.present_ids || []) evEntityIds.add(eid);
        for (const eid of Object.keys(ev.roles || {})) evEntityIds.add(eid);
      }
      activeRoutes.forEach((r, rIdx) => {
        if (r.hidden) return;
        const orig = r._origIdx ?? rIdx;
        const routeIds = Array.isArray(r.entity_id) ? r.entity_id : r.entity_id ? [r.entity_id] : [];
        if (routeIds.some((id) => evEntityIds.has(id))) {
          routeIndices.add(orig);
        } else if (evActorNames.size && evActorNames.has(fold(r.name))) {
          routeIndices.add(orig);
        } else if (places.length && r.stops?.some((s) => seenPlace.has(s))) {
          // Only highlight route by stop overlap if few routes match
          if (activeRoutes.length <= 2) routeIndices.add(orig);
        }
      });
    }

    // Prioritize sheets matching place_ids[0] (the event's primary location) ahead of generic chart-type tie-breaking.
    const otherSheets = [...otherBySheet.values()].sort((a, b) => {
      if (a.hasPrimary !== b.hasPrimary) return a.hasPrimary ? -1 : 1;
      if (a.primaryDepth !== b.primaryDepth) return a.primaryDepth - b.primaryDepth;
      if (a.bestPlaceIdx !== b.bestPlaceIdx) return a.bestPlaceIdx - b.bestPlaceIdx;
      if (a.bestDepth !== b.bestDepth) return a.bestDepth - b.bestDepth;
      const rank = (w) => (w.geography?.chart === "land" && !w.geography?.survey ? 0 : w.geography?.chart === "elevation" ? 1 : 2);
      return rank(a.sheet) - rank(b.sheet) || b.places.length - a.places.length;
    });

    return {
      places,
      routeIndices,
      otherSheets,
      label: events.length === 1 ? events[0].name : `${events.length} active events`,
    };
  }

  // Pick the best companion map sheet for an event when Auto-Follow is active in multi-map works.
  function bestCompanionMapForEvent(ev, currentSheet) {
    if (!ev) return null;
    const res = resolveEventOnSheet(ev, currentSheet || null);
    if (currentSheet && res.places.some((p) => p.primary)) return currentSheet;
    if (res.otherSheets.length && res.otherSheets[0].hasPrimary) return res.otherSheets[0].sheet;
    if (currentSheet && res.places.length) return currentSheet;
    return res.otherSheets[0]?.sheet || null;
  }

  // Reverse resolution: hovering/selecting a map place highlights all matching events on a timeline sheet.
  function resolvePlaceOnTimeline(placeName, mapSheet, timelineSheet) {
    const empty = { eventIds: new Set(), label: placeName || "" };
    if (!placeName || !mapSheet || !timelineSheet || timelineSheet.geography?.chart !== "timeline") return empty;
    const idx = getCrossIndex();
    const tlRec = idx.timelineBySheet.get(timelineSheet.id);
    if (!tlRec) return empty;
    const eventIds = new Set();
    const pid = mapSheet.places?.ids?.[placeName];
    if (pid && tlRec.byPlaceId.has(pid)) {
      for (const id of tlRec.byPlaceId.get(pid)) eventIds.add(id);
    }
    // Also check places.about[placeName].holds (absorbed sub-places)
    const holds = mapSheet.places?.about?.[placeName]?.holds || [];
    for (const sub of holds) {
      const spid = mapSheet.places?.ids?.[sub] || sub;
      if (spid && tlRec.byPlaceId.has(spid)) {
        for (const id of tlRec.byPlaceId.get(spid)) eventIds.add(id);
      }
    }
    // Fallback substring match for legacy timelines without place_ids
    if (!eventIds.size && placeName.length >= 4) {
      const needle = fold(placeName);
      for (const ev of timelineSheet.geography.events || []) {
        if (!ev.mobilePlace && fold(ev.name || "").includes(needle)) eventIds.add(ev.id);
      }
    }
    return { eventIds, label: placeName };
  }

  // Choose the default side-by-side companion sheet for the currently active sheet.
  function defaultSplitPartner(primarySheet, shelfItems = MR.shelfItems) {
    const list = (shelfItems || []).filter((w) => w && w.id !== primarySheet?.id);
    if (!primarySheet || !list.length) return null;
    const isTl = primarySheet.geography?.chart === "timeline";
    if (isTl) {
      // Score spatial companions by place overlap with this timeline, preferring land maps over cutaways/cities
      const idx = getCrossIndex();
      const evPlaceIds = new Set((primarySheet.geography.events || []).flatMap(spatialPlaceIds));
      let best = null;
      let bestScore = -1;
      for (const w of list) {
        const ch = w.geography?.chart || "land";
        if (!SPATIAL_CHARTS.has(ch)) continue;
        const rec = idx.bySheet.get(w.id);
        let hits = 0;
        if (rec) {
          for (const pid of evPlaceIds) if (idx.resolveOnOne(rec, pid)) hits++;
        }
        const bonus = ch === "land" && !w.geography?.survey ? 1000 : ch === "elevation" ? 200 : 100;
        const score = bonus + hits;
        if (score > bestScore) {
          bestScore = score;
          best = w;
        }
      }
      return best || list[0];
    }
    // From a map/cutaway/genealogy/diagram: prefer the Tier-1 timeline
    return (
      list.find((w) => w.geography?.chart === "timeline" && w.tier === "timeline") ||
      list.find((w) => w.geography?.chart === "timeline") ||
      list.find((w) => w.geography?.chart === "land" && !w.geography?.survey) ||
      list[0]
    );
  }

  MR.buildShelfCrossIndex = buildShelfCrossIndex;
  MR.spatialPlaceIds = spatialPlaceIds;
  MR.resolveEventOnSheet = resolveEventOnSheet;
  MR.bestCompanionMapForEvent = bestCompanionMapForEvent;
  MR.resolvePlaceOnTimeline = resolvePlaceOnTimeline;
  MR.defaultSplitPartner = defaultSplitPartner;
  MR.placeCoordOf = placeCoordOf;
})(window._MR);
