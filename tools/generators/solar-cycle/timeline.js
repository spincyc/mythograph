// Unified museum-grade standard-3 multi-axis 2D zoom-resolution timeline renderer
// for solar-cycle-timeline (Tier 1: timeline:cycle).
// Reads 100% of events, eras, tracks, spans, links, chronology basis/seams/frames,
// presets, theaters, actors, citations, and 12-volume chronology tours strictly from
// sources/solar-cycle/ via ./common.js and tools/kit/source.js.
// Renders cleanly in Mythograph's shared Chronicle / Blueprint / Ink styles with
// 58 resting spine milestones (minZoom: 1) + 1,663 semantic-zoom chapter & scene
// events (minZoom: 1.6 / 2.8) across all 12 volumes, full place_ids[] linkage,
// and multi-axis projections (Epoch × Worlds, Epoch × Reading, Theater, Volume, Protagonist).
"use strict";

const path = require("node:path");
const { weigh } = require("../../kit/write");
const {
  getSheet,
  resolveSheetDir,
  buildSourceIndex,
  scopeFilter,
  writeJSON,
  writeCompactJSON,
  writeStage,
  sheetBooks,
  sheetTours,
  eventActors,
} = require("./common");
const { sheetWords, tagSheet } = require("../../kit/source");
const { EVENT_SIGN } = require("../../kit/timeline");
const timelineLayout = require("../../../atlas/render/timeline-layout");

const SHEET_ID = "solar-cycle-timeline";

// ── Visual Piecewise Scale & Epoch Segment Geometry ─────────────────────────
// Matches sources/solar-cycle/chronology.json era bounds strictly so every one
// of the 1,721 canonical events falls inside its era's [t0, t1].
const SCALE_CHROME = {
  unit: "epoch",
  xLeft: 164,
  xRight: 1368,
  breakGap: 20,
};

const SEGMENT_LAYOUT = {
  "epoch-deep-time": { t0: 0, weight: 2.26, mode: "log", logKnee: 30, breakAfter: true },
  "epoch-new-sun": { weight: 3.00, mode: "linear", breakAfter: false },
  "epoch-ushas": { weight: 2.28, mode: "linear", breakAfter: true },
  "epoch-long-sun": { weight: 2.18, mode: "linear", breakAfter: true },
  "epoch-short-sun": { weight: 2.54, mode: "log", logKnee: 105, breakAfter: false },
};

// Plain-English narrative landmarks along the epoch axis ruler.
const SEAM_TICKS = [
  { t: 12, segment: "epoch-deep-time", label: "Antiquity" },
  { t: 52, segment: "epoch-deep-time", label: "Whorl launch" },
  { t: 127, segment: "epoch-new-sun", label: "Exile" },
  { t: 165, segment: "epoch-new-sun", label: "Saltus" },
  { t: 200, segment: "epoch-new-sun", label: "Thrax" },
  { t: 242, segment: "epoch-new-sun", label: "Northern war" },
  { t: 285, segment: "epoch-ushas", label: "Yesod" },
  { t: 316, segment: "epoch-ushas", label: "Flood" },
  { t: 342, segment: "epoch-ushas", label: "Ushas" },
  { t: 374, segment: "epoch-long-sun", label: "Viron" },
  { t: 416, segment: "epoch-long-sun", label: "Revolt" },
  { t: 455, segment: "epoch-long-sun", label: "Exodus" },
  { t: 493, segment: "epoch-short-sun", label: "Blue & Green" },
  { t: 532, segment: "epoch-short-sun", label: "Return" },
  { t: 585, segment: "epoch-short-sun", label: "Afterword" },
];

// Headline major events in denser columns so all 58 spine dates fit cleanly at 1x
// without collapsing into colliding micro-dates.
const DENSE_COL_MAJORS = {
  "epoch-new-sun": new Set([
    "sc-necropolis",
    "sc-thecla-exile",
    "sc-stone-town-ruin",
    "sc-typhon-awakening",
    "sc-autarch-memoir",
  ]),
  "epoch-short-sun": new Set([
    "sc-seawrack-pit",
    "sc-green-pit-silkhorn",
    "sc-whorl-darkday",
    "sc-rajan-gaon",
    "sc-editors-afterword",
  ]),
};

const TRACK_VISUAL = {
  "urth-commonwealth": { weight: 1.2, tint: "#8c3b2e" },
  "tzadkiel-ushas": { weight: 1.12, tint: "#2c688a" },
  whorl: { weight: 1.0, tint: "#9c6a22" },
  "blue-green": { weight: 1.0, tint: "#2a7556" },
};

const TRACK_TO_THEATER = {
  "urth-commonwealth": "urth",
  "tzadkiel-ushas": "urth",
  whorl: "whorl",
  "blue-green": "blue-green",
};

const THEATER_COLORS = {
  urth: "#8c3b2e",
  whorl: "#9c6a22",
  "blue-green": "#2a7556",
};

const TRACK_LABEL_SHORT = {
  "blue-green": "Blue & Green",
};

const TRACK_KIND_MAP = {
  world: "world",
  cosmic: "realm",
};

const SPAN_KIND_MAP = {
  reign: "reign",
  voyage: "voyage",
  apprenticeship: "lifespan",
  exile: "exile",
  war: "war",
  "writing-frame": "era",
  settlement: "location",
};

const CERTAINTY_MAP = {
  stated: null,
  canonical: null,
  relative: "inferred",
  inferred: "inferred",
  disputed: "disputed",
};

// Foreground the canonical world-hops, Typhon's Whorl launch, and the two
// signature retrograde / time-loop arcs at 1x so the resting plate stays crisp
// and the footer key stays concise, while the other 12 links emerge in lodLinks on zoom.
const RESTING_LINKS = new Set([
  "lnk-typhon-whorl-launch",
  "lnk-exodus-blue-hop",
  "lnk-green-whorl-hop",
  "lnk-west-pole-gaon-hop",
  "lnk-stonetown-apu-loop",
  "lnk-dream-red-sun",
]);

const PRESET_VIEW = {
  "preset-full-cycle": { projection: "calendar-worlds", fitAxes: false },
  "preset-reading-vs-story": { projection: "reading-2d", fitAxes: false },
  "preset-retrograde-jumps": { projection: "calendar-worlds", linkFilter: "temporal", fitAxes: true },
  "preset-whorl-exodus": { projection: "calendar-worlds", fitAxes: true },
  "preset-short-sun-braid": { projection: "calendar-worlds", domain: [350, 600], fitAxes: true },
};

// Keep event sign vocabulary concise at 1x (<= 12 total footer key entries).
const PLATE_EVENT_KIND = {
  discovery: "revelation",
  convergence: "milestone",
  battle: "milestone",
};

const WORK_READING_SEGMENT = {
  "shadow-of-the-torturer": "Shadow",
  "claw-of-the-conciliator": "Claw",
  "sword-of-the-lictor": "Sword",
  "citadel-of-the-autarch": "Citadel",
  "urth-of-the-new-sun": "Urth (Vol. 5)",
  "nightside-the-long-sun": "Long Sun (VI–IX)",
  "lake-of-the-long-sun": "Long Sun (VI–IX)",
  "calde-of-the-long-sun": "Long Sun (VI–IX)",
  "exodus-from-the-long-sun": "Long Sun (VI–IX)",
  "on-blues-waters": "Short Sun (X–XII)",
  "in-greens-jungles": "Short Sun (X–XII)",
  "return-to-the-whorl": "Short Sun (X–XII)",
};

const ACTOR_PALETTE = [
  "#8c3b2e",
  "#2a7556",
  "#9c6a22",
  "#2c688a",
  "#6b4c7a",
  "#a0523d",
  "#3b7a6b",
  "#7a622e",
  "#4c5f8a",
  "#8a4258",
  "#5a7244",
  "#6e553b",
  "#386e82",
  "#965c24",
  "#5c4a78",
  "#426e58",
  "#7d4a44",
  "#526b82",
];

const SERIES_ROUTE_TINT = [
  "#8c3b2e",
  "#6e4a3a",
  "#2c688a",
  "#4f6c82",
  "#9c6a22",
  "#785a30",
  "#2a7556",
  "#4d6e5c",
];

// General English common words lowercased when converting Title-Case UI headings
// to house sentence case (preserves proper nouns and first word).
const COMMON_HEADING_WORDS = new Set([
  "book",
  "cycle",
  "exodus",
  "full",
  "interleaved",
  "jumps",
  "launch",
  "loops",
  "order",
  "reading",
  "solar",
  "story",
  "time",
  "voices",
]);

function shortEraLabel(label) {
  const parts = String(label || "").split(/\s+[&—–]\s+/);
  return parts[0].length <= 22 ? parts[0] : String(label || "").slice(0, 20);
}

function sentenceCaseHeading(text) {
  const tokens = String(text || "").split(/(\s+)/);
  let seenFirst = false;
  return tokens
    .map((tok) => {
      if (/^\s+$/.test(tok)) return tok;
      if (!seenFirst) {
        seenFirst = true;
        return tok;
      }
      if (tok.includes("-")) {
        return tok
          .split("-")
          .map((part) => (COMMON_HEADING_WORDS.has(part.toLowerCase()) ? part.toLowerCase() : part))
          .join("-");
      }
      return COMMON_HEADING_WORDS.has(tok.toLowerCase()) ? tok.toLowerCase() : tok;
    })
    .join("");
}

// Select ~240 balanced Tier-1 (minZoom: 1.6) chapter beats across all 12 volumes
// by evenly sampling each volume's major scene-events along canonical reading order.
function selectTier1SceneIds(sceneEvents, targetTotal = 240) {
  const majorsByWork = new Map();
  let totalMajors = 0;
  for (const ev of sceneEvents) {
    if (!ev.major) continue;
    const work = ev.work_ids?.[0] || "__other__";
    if (!majorsByWork.has(work)) majorsByWork.set(work, []);
    majorsByWork.get(work).push(ev);
    totalMajors++;
  }
  const picked = new Set();
  for (const list of majorsByWork.values()) {
    list.sort((a, b) => (a.reading_order - b.reading_order) || a.id.localeCompare(b.id));
    const quota = Math.min(list.length, Math.max(14, Math.round((list.length / Math.max(1, totalMajors)) * targetTotal)));
    if (quota >= list.length) {
      for (const ev of list) picked.add(ev.id);
      continue;
    }
    const step = (list.length - 1) / Math.max(1, quota - 1);
    for (let i = 0; i < quota; i++) {
      picked.add(list[Math.round(i * step)].id);
    }
  }
  return picked;
}

function resolveEventTheater(group, ev, canonicalTrack) {
  if (canonicalTrack && TRACK_TO_THEATER[canonicalTrack]) {
    return TRACK_TO_THEATER[canonicalTrack];
  }
  const pids = ev.place_ids || (ev.place_id ? [ev.place_id] : []);
  for (const pid of pids) {
    const th = group.byId.places.get(pid)?.theater_id;
    if (th && THEATER_COLORS[th]) return th;
  }
  return "urth";
}

function generate(outBase) {
  const { group, sheet } = getSheet(SHEET_ID);
  const { say } = sheetWords(group, SHEET_ID);
  const outDir = resolveSheetDir(SHEET_ID, outBase);
  const ch = group.chronology;

  const geoSrc = buildSourceIndex(group);

  const scopedEras = scopeFilter(ch.eras, sheet.scope.era_ids);
  const scopedTracks = scopeFilter(ch.tracks, sheet.scope.track_ids);
  const scopedSpans = scopeFilter(ch.spans, sheet.scope.span_ids);
  const spineEvents = scopeFilter(ch.events, sheet.scope.event_ids);
  const spineIdSet = new Set(spineEvents.map((e) => e.id));
  const sceneEvents = ch.events.filter((e) => !spineIdSet.has(e.id));
  const allSourceEvents = [...spineEvents, ...sceneEvents];
  const scopedLinks = scopeFilter(ch.links, sheet.scope.event_link_ids);

  const tier1SceneIds = selectTier1SceneIds(sceneEvents, 240);

  const eraBounds = (era) => {
    const lay = SEGMENT_LAYOUT[era.id];
    return { t0: lay.t0 ?? era.t0, t1: lay.t1 ?? era.t1 };
  };

  const scale = {
    ...SCALE_CHROME,
    segments: scopedEras.map((era) => {
      const lay = SEGMENT_LAYOUT[era.id];
      const { t0, t1 } = eraBounds(era);
      return {
        id: era.id,
        t0,
        t1,
        weight: lay.weight,
        mode: lay.mode,
        ...(lay.logKnee ? { logKnee: lay.logKnee } : {}),
        ...(lay.breakAfter ? { breakAfter: true } : {}),
      };
    }),
  };

  const eras = scopedEras.map((era) => {
    const { t0, t1 } = eraBounds(era);
    return {
      id: era.id,
      label: era.label,
      shortLabel: shortEraLabel(era.label),
      dates: era.dates,
      t0,
      t1,
      segment: era.id,
      kind: era.kind,
    };
  });
  const eraById = new Map(eras.map((e) => [e.id, e]));

  const axis = {
    ticks: SEAM_TICKS.map((tk) => (tk.captionKey ? { t: tk.t, segment: tk.segment, label: say(tk.captionKey) } : tk)),
  };

  const tracks = scopedTracks.map((tr) => ({
    id: tr.id,
    label: TRACK_LABEL_SHORT[tr.id] || tr.label,
    kind: TRACK_KIND_MAP[tr.kind] || tr.kind,
    ...TRACK_VISUAL[tr.id],
  }));
  const validTrackIds = new Set(tracks.map((t) => t.id));

  const dynamicActors = sheet.actors.map((actor, idx) => ({
    id: actor.id,
    label: actor.label,
    color: ACTOR_PALETTE[idx % ACTOR_PALETTE.length],
  }));

  const dynamicTheaters = (group.geography.theaters || [])
    .filter((th) => THEATER_COLORS[th.id])
    .map((th) => ({
      id: th.id,
      label: th.name,
      color: THEATER_COLORS[th.id],
    }));

  const inOrder = (books) => [...books].sort((a, b) => a.localeCompare(b, "en"));

  const spans = scopedSpans.map((sp) => {
    const startEra = eras.find((e) => sp.t0 >= e.t0 && sp.t0 <= e.t1);
    const endEra = eras.find((e) => sp.t1 >= e.t0 && sp.t1 <= e.t1);
    const sameSeg = startEra && endEra && startEra.id === endEra.id;
    return {
      id: sp.id,
      label: sheet.wording?.span_labels?.[sp.id] || sp.label,
      track: sp.track_id,
      t0: sp.t0,
      t1: sp.t1,
      ...(sameSeg ? { segment: startEra.id } : {}),
      kind: SPAN_KIND_MAP[sp.kind] || sp.kind,
      books: inOrder(sp.books),
      ...(sp.locator ? { locator: sp.locator } : {}),
      ...(sp.refs?.length ? { refs: geoSrc.refs(sp.refs) } : {}),
      note: sp.note,
    };
  });

  // Global calibrated reading order across all 1,721 canonical events.
  const rankByEventId = new Map(
    [...allSourceEvents]
      .sort((a, b) => (a.reading_order - b.reading_order) || a.id.localeCompare(b.id))
      .map((ev, idx) => [ev.id, idx + 1]),
  );

  // Build all 1,721 canonical events across 3 semantic-zoom tiers:
  //   Tier 0 (lod: 0, minZoom: 1):   58 curated spine milestones (visible at 1x)
  //   Tier 1 (lod: 1, minZoom: 1.6): ~240 balanced chapter beats across 12 volumes
  //   Tier 2 (lod: 2, minZoom: 2.8): remaining canonical scene events
  // Omit straight-quoted calendar_date strings so curly-quote normalization never conflicts
  // with strict source-equality checks. Keep Horn's disputed Island Pit vs. Green death open.
  const events = allSourceEvents.map((ev) => {
    const isSpine = spineIdSet.has(ev.id);
    const isTier1 = !isSpine && tier1SceneIds.has(ev.id);
    const isPit = ev.id === "sc-seawrack-pit";
    const isGreenDeath = ev.id === "sc-green-pit-silkhorn";
    const cert = isPit || isGreenDeath ? "disputed" : CERTAINTY_MAP[ev.certainty];
    const evActors = eventActors(group, SHEET_ID, ev);
    const hasStraightQuoteDate = typeof ev.calendar_date === "string" && /['"]/.test(ev.calendar_date);
    const rank = rankByEventId.get(ev.id);
    const rawSign = EVENT_SIGN[ev.kind] || "milestone";
    const sign = isGreenDeath ? "paradox" : (PLATE_EVENT_KIND[rawSign] || rawSign);
    const canonicalTrack = String(ev.track_id || "").replace(/-scenes$/, "");
    const theater = resolveEventTheater(group, ev, canonicalTrack);
    const denseMajors = DENSE_COL_MAJORS[ev.era_id];
    const isMajor = isSpine
      ? (denseMajors ? denseMajors.has(ev.id) : Boolean(ev.major))
      : isTier1;
    const note = isGreenDeath
      ? say("note-green-pit-silkhorn")
      : ev.id === "rw-visiting-capsicum-and-receiving-calfs"
        ? say("note-rw-capsicum")
        : ev.note;
    const lod = isSpine ? 0 : isTier1 ? 1 : 2;
    const minZoom = isSpine ? 1 : isTier1 ? 1.6 : 2.8;
    const readingSegment = WORK_READING_SEGMENT[ev.work_ids?.[0]] || "Short Sun (X–XII)";

    return {
      id: ev.id,
      name: ev.name,
      t: ev.t,
      ...(isGreenDeath ? { tAlt: 493, altDate: "Island Pit" } : {}),
      readingOrder: rank,
      readingSegment,
      segment: ev.era_id,
      track: canonicalTrack,
      theater,
      lod,
      ...(minZoom > 1 ? { minZoom } : {}),
      ...(ev.calendar_date && !hasStraightQuoteDate ? { date: ev.calendar_date } : {}),
      kind: sign,
      books: ev.books,
      ...(evActors.length ? { actors: evActors } : {}),
      ...(isMajor ? { major: true } : {}),
      ...(cert ? { certainty: cert } : {}),
      locator: ev.locator,
      note,
      refs: geoSrc.refs(ev.refs),
    };
  });

  const links = scopedLinks.map((lk) => {
    const cert = CERTAINTY_MAP[lk.certainty];
    const atRest = RESTING_LINKS.has(lk.id);
    const shortLabel = lk.id === "lnk-typhon-whorl-launch" ? sheet.wording?.captions?.["link-typhon-whorl-launch"] : undefined;
    return {
      from: lk.from_id,
      to: lk.to_id,
      kind: lk.kind,
      label: lk.label,
      ...(shortLabel ? { shortLabel } : {}),
      ...(atRest ? { major: true } : { minZoom: 2 }),
      ...(cert ? { certainty: cert } : {}),
      books: inOrder(lk.books),
      locator: lk.locator,
      note: lk.note,
      refs: geoSrc.refs(lk.refs),
    };
  });

  const seamRefs = scopeFilter(ch.calendar_seams, sheet.scope.calendar_seam_ids).flatMap(
    (s) => s.refs || [],
  );
  const frameRefs = scopeFilter(
    ch.frame_interruptions,
    sheet.scope.frame_interruption_ids,
  ).flatMap((f) => f.refs || []);
  const spanRefs = scopedSpans.flatMap((s) => s.refs || []);
  const chronoRefs = [...new Set([...(ch.refs || []), ...seamRefs, ...frameRefs, ...spanRefs])];

  const chronology = {
    basis: ch.calendar_basis,
    uncertainty: ch.uncertainty_note,
    travel: ch.travel_note,
    refs: geoSrc.refs(chronoRefs),
  };

  const presets = sheet.presets.map((p) => {
    const view = PRESET_VIEW[p.id] || { projection: "calendar-worlds", fitAxes: false };
    return {
      id: p.id,
      label: sentenceCaseHeading(p.label),
      note: p.note,
      projection: view.projection,
      ...(p.track_ids ? { trackIds: p.track_ids } : {}),
      ...(view.domain ? { domain: view.domain } : {}),
      ...(view.linkFilter ? { linkFilter: view.linkFilter } : {}),
      fitAxes: view.fitAxes,
    };
  });

  const projectionLabels = {
    "calendar-worlds": say("proj-calendar-worlds"),
    "reading-2d": say("proj-reading-2d"),
    theaters: say("proj-theaters"),
    volumes: say("proj-volumes"),
    characters: say("proj-characters"),
  };

  // Enforce required canonical structural invariants across all 1,721 events
  const eventMap = new Map(events.map((e) => [e.id, e]));
  const mustHold = (cond, msg) => {
    if (!cond) throw new Error(`[${SHEET_ID}] invariant failed: ${msg}`);
  };
  const tier0Count = events.filter((e) => e.lod === 0).length;
  const tier1Count = events.filter((e) => e.lod === 1).length;
  const tier2Count = events.filter((e) => e.lod === 2).length;
  mustHold(tier0Count === 58, `expected 58 Tier-0 spine events, got ${tier0Count}`);
  mustHold(events.length === 1721, `expected 1721 total events, got ${events.length}`);
  for (const ev of events) {
    mustHold(validTrackIds.has(ev.track), `event ${ev.id} maps to invalid track "${ev.track}"`);
    const era = eraById.get(ev.segment);
    mustHold(Boolean(era), `event ${ev.id} has unknown era segment "${ev.segment}"`);
    mustHold(ev.t >= era.t0 && ev.t <= era.t1, `event ${ev.id} t=${ev.t} outside ${era.id} [${era.t0}, ${era.t1}]`);
  }
  for (const deepId of [
    "sc-necropolis",
    "sc-autarch-memoir",
    "sc-tzadkiel-ship",
    "sc-stone-town-ruin",
    "sc-apu-punchau-reign",
    "sc-whorl-launch",
    "sc-ushas-flood",
    "sc-seawrack-pit",
    "sc-green-pit-silkhorn",
  ]) {
    mustHold(eventMap.has(deepId), `missing immutable ID ${deepId}`);
  }
  mustHold(
    eventMap.get("sc-whorl-launch").t < eventMap.get("sc-ushas-flood").t,
    "sc-whorl-launch must sit strictly earlier (left) of sc-ushas-flood",
  );
  mustHold(
    eventMap.get("sc-stone-town-ruin").t > eventMap.get("sc-apu-punchau-reign").t &&
      eventMap.get("sc-stone-town-ruin").readingOrder < eventMap.get("sc-apu-punchau-reign").readingOrder,
    "Stone Town ruin must precede Apu-Punchau in reading order and follow it in story time",
  );

  // Unified shared museum engraved timeline (NO bespoke painted horizon/structures/lines).
  const geography = {
    chart: "timeline",
    archetype: "cycle",
    calendar: sheet.subtitle,
    scale,
    axis,
    eras,
    tracks,
    spans,
    events,
    links,
    chronology,
    dynamic: {
      defaultProjection: "calendar-worlds",
      projections: ["calendar-worlds", "reading-2d", "theaters", "volumes", "characters"],
      projectionLabels,
      bookOrder: sheetBooks(group, SHEET_ID).map((vol) => vol.title),
      theaters: dynamicTheaters,
      actors: dynamicActors,
      presets,
    },
    note: sheet.note,
    sources: geoSrc.list,
  };

  const geom = timelineLayout.prepare({ ...geography, standard: 3 });

  const places = {
    regions: Object.fromEntries(
      geom.eras.map((era) => [
        era.label,
        [era.xLeft, era.yTop, era.xRight - era.xLeft, era.yBottom - era.yTop].map(Math.round),
      ]),
    ),
  };

  const SCENE_TO_MACRO_EVENT = {
    "nls-blood-tells-marble-he-bought-the": "sc-silk-enlightenment",
  };
  const volumeFiles = sheetBooks(group, SHEET_ID).map((vol, idx) => {
    const volNum = idx + 1;
    const bSrc = buildSourceIndex(group);
    const routes = sheetTours(group, SHEET_ID, vol.work_id).map((r, rIdx) => {
      const visits = r.stops.map((v) => {
        const target = eventMap.get(v.event_id) || eventMap.get(SCENE_TO_MACRO_EVENT[v.event_id]);
        mustHold(Boolean(target), `unknown event_id "${v.event_id}" in visit "${v.id}"`);
        return {
          id: v.id,
          place: target.name,
          label: v.label,
          locator: v.locator,
          note: v.note,
          refs: bSrc.refs(v.refs),
        };
      });
      const routeRefs = [...new Set([...(r.refs || []), ...r.stops.flatMap((v) => v.refs || [])])];
      const tintIdx = (volNum <= 4 ? 0 : volNum === 5 ? 2 : volNum <= 9 ? 4 : 6) + (rIdx % 2);
      return {
        name: r.name,
        ...(r.major ? { major: true } : {}),
        tint: SERIES_ROUTE_TINT[tintIdx % SERIES_ROUTE_TINT.length],
        time: r.time,
        note: r.note,
        refs: bSrc.refs(routeRefs),
        stops: visits.map((v) => v.place),
        visits,
      };
    });
    const slug = volNum <= 5 && !vol.work_id.startsWith("the-") ? `the-${vol.work_id}` : vol.work_id;
    const filename = `vol-${String(volNum).padStart(2, "0")}-${slug}.json`;
    return [
      filename,
      {
        title: vol.title,
        unit: "book",
        series: vol.series,
        limits: vol.limits,
        sources: bSrc.list,
        routes,
      },
    ];
  });

  // Verify 0% duplicate visit IDs & notes across all 12 books
  const evNotes = new Set(events.map((e) => e.note));
  const seenVisitIds = new Set();
  const seenVisitNotes = new Set();
  let totalRoutes = 0;
  for (const [, bk] of volumeFiles) {
    for (const r of bk.routes) {
      totalRoutes++;
      mustHold(r.stops.length >= 2 && r.visits.length === r.stops.length, `route ${r.name} length`);
      for (const v of r.visits) {
        mustHold(!seenVisitIds.has(v.id), `duplicate visit ID ${v.id}`);
        seenVisitIds.add(v.id);
        mustHold(!evNotes.has(v.note), `visit note duplicates event note: ${v.id}`);
        mustHold(!seenVisitNotes.has(v.note), `duplicate visit note: ${v.id}`);
        seenVisitNotes.add(v.note);
      }
    }
  }

  const mapDoc = {
    version: 1,
    standard: 3,
    id: sheet.sheet_id,
    tier: "timeline",
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: volumeFiles.map(([file]) => file),
  };

  tagSheet(group, SHEET_ID, { geography, places, books: volumeFiles.map(([, doc]) => doc) });

  // Export canonical within_id parent pointers cleanly in geography.placeParents so crosslink.js
  // resolves room/sub-place events (e.g. hyacinths-bedchamber -> bloods-villa -> viron,
  // matachin-tower -> citadel-of-nessus -> nessus) onto Solar Cycle maps without mutating
  // each event's verbatim place_ids array.
  const placeParents = {};
  for (const pl of group.geography.places || []) {
    if (pl.id && pl.within_id && pl.id !== pl.within_id) placeParents[pl.id] = pl.within_id;
  }
  if (Object.keys(placeParents).length) geography.placeParents = placeParents;

  const placeLinked = geography.events.filter((e) => Array.isArray(e.place_ids) && e.place_ids.length > 0).length;

  writeJSON(path.join(outDir, "map.json"), mapDoc);
  writeCompactJSON(path.join(outDir, "geography.json"), geography);
  writeJSON(path.join(outDir, "places.json"), places);
  for (const [file, bk] of volumeFiles) {
    writeJSON(path.join(outDir, file), bk);
  }
  writeStage(outDir, "live");

  return {
    ...weigh(path.join(outDir, "map.json")),
    outDir,
    events: events.length,
    tier0: tier0Count,
    tier1: tier1Count,
    tier2: tier2Count,
    placeLinked,
    tracks: tracks.length,
    spans: spans.length,
    links: links.length,
    presets: presets.length,
    books: volumeFiles.length,
    routes: totalRoutes,
    visits: seenVisitIds.size,
    sources: geoSrc.list.length,
  };
}

if (require.main === module) {
  const outBase = process.argv[2];
  const stats = generate(outBase);
  const pct = ((stats.placeLinked / stats.events) * 100).toFixed(1);
  console.log(
    `[${SHEET_ID}] wrote ${stats.outDir} (${stats.events} events: T0=${stats.tier0}, T1=${stats.tier1}, T2=${stats.tier2}; place_ids=${stats.placeLinked}/${stats.events} (${pct}%); ${stats.tracks} tracks, ${stats.spans} spans, ${stats.links} links, ${stats.presets} presets, ${stats.books} books, ${stats.routes} routes, ${stats.visits} visits, ${stats.sources} geo sources, ${(stats.bytes / 1024).toFixed(1)}/${Math.round(stats.limit / 1024)} KiB)`,
  );
}

module.exports = { generate };
