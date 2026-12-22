// Pure visual timeline renderer for solar-cycle-timeline (timeline:cycle).
// Reads 100% of events, eras, tracks, spans, links, chronology basis/seams/frames,
// presets, citations, and 12-volume chronology tours strictly from sources/solar-cycle/
// via ./common.js. Holds ONLY visual piecewise scale geometry, cycle highway heights,
// track weights/tints, link channel/curve routing, label offsets, zoom tiers,
// actor/route palettes, and camera region boxes.
"use strict";

const path = require("node:path");
const { weigh } = require("../../kit/write");
const {
  getSheet,
  resolveSheetDir,
  buildSourceIndex,
  scopeFilter,
  writeJSON,
  writeStage,
} = require("./common");

const SHEET_ID = "solar-cycle-timeline";

// ── Visual Piecewise Scale & Cycle Highway Geometry ─────────────────────────
const SCALE_CHROME = {
  unit: "epoch",
  xLeft: 164,
  xRight: 1368,
  breakGap: 20,
};

const SEGMENT_LAYOUT = {
  "epoch-deep-time": { weight: 2.26, mode: "linear", breakAfter: true, tickT: 50 },
  "epoch-new-sun": { weight: 3.00, mode: "linear", breakAfter: false, tickT: 180 },
  "epoch-ushas": { weight: 2.28, mode: "linear", breakAfter: true, tickT: 305 },
  "epoch-long-sun": { weight: 2.18, mode: "linear", breakAfter: true, tickT: 410 },
  "epoch-short-sun": { weight: 2.54, mode: "linear", breakAfter: false, tickT: 535 },
};

const CYCLE_CHROME = {
  closedLoop: false,
  topChannelHeight: 118,
  bottomChannelHeight: 68,
};

const TRACK_VISUAL = {
  "urth-commonwealth": { weight: 1.34, tint: "#8c3b2e" },
  "tzadkiel-ushas": { weight: 1.12, tint: "#2c688a" },
  whorl: { weight: 1.12, tint: "#9c6a22" },
  "blue-green": { weight: 1.14, tint: "#2a7556" },
};

// Map source ontology kinds onto validated timeline schema kinds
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

// Visual routing for all 18 causal, retrograde, bootstrap, and world-hop links:
// Top highway ("BACKWARD & LOOPS"): all Urth <-> Yesod / dream-travel temporal arcs,
// keeping the Epoch 3 corridor above Tzadkiel's Ship clear of labels.
// Bottom highway ("LEAPS & BREACHES"): Whorl & Short Sun long multi-epoch bridges.
// Inline: short local transitions between adjacent events/tracks.
const LINK_VISUAL = {
  "lnk-stonetown-apu-loop": { channel: "top" },
  "lnk-typhon-whorl-launch": { channel: "inline", curve: -24 },
  "lnk-dis-conciliator-retro": { channel: "top" },
  "lnk-claw-bootstrap": { channel: "top" },
  "lnk-ymar-autarchy": { channel: "inline", curve: -18 },
  "lnk-madregot-forward": { channel: "top" },
  "lnk-juturna-bootstrap": { channel: "top" },
  "lnk-sunken-apu-retro": { channel: "top" },
  "lnk-apu-ushas-jump": { channel: "top" },
  "lnk-memoir-coffer": { channel: "inline", curve: -16 },
  "lnk-whorl-pas-awakening": { channel: "bottom" },
  "lnk-exodus-blue-hop": { channel: "inline", curve: 16 },
  "lnk-silk-gospel-quest": { channel: "inline", curve: 18 },
  "lnk-green-whorl-hop": { channel: "inline", curve: -26 },
  "lnk-west-pole-gaon-hop": { channel: "inline", curve: -60 },
  "lnk-dream-red-sun": { channel: "top" },
  "lnk-dream-young-severian": { channel: "top" },
  "lnk-notebooks-afterword": { channel: "inline", curve: 26 },
};

// Precision local offsets keep callouts anchored beside their own dots, clear of
// vertical highway risers and // scale-break corridors across all projections.
const EVENT_OFFSET = {
  "sc-tzadkiel-ship": [0, 24],
  "sc-ushas-flood": [18, -28],
  "sc-silk-enlightenment": [62, -26],
  "sc-exodus-landing": [0, 26],
};

// Progressive disclosure: intermediate stops reveal callouts at 2.0x zoom so the
// zoom-1 plate and all 5 presets keep zero label spillover across epoch breaks
// and zero link-riser collisions, while all 58 events remain on-spine and routable.
const EVENT_MIN_ZOOM = new Set([
  // Epoch 1 (keep 3 Urth + 1 Whorl pillars at z1)
  "sc-starfaring-age",
  "sc-conciliator-gyoll",
  "sc-ymar-commonwealth",
  // Epoch 2 (keep 4 evenly spaced NS1–NS4 pillars at z1)
  "sc-triskele-valeria",
  "sc-thecla-exile",
  "sc-botanic-dorcas",
  "sc-agilus-wall",
  "sc-house-absolute",
  "sc-thrax-flight",
  "sc-alzabo-cabin",
  "sc-typhon-awakening",
  "sc-baldanders-castle",
  "sc-lazaret-last-house",
  "sc-orithyia-ascension",
  // Epoch 3 (keep 2 iconic NS5 pillars at z1: Tzadkiel's Starship & Flood of Ushas)
  "sc-yesod-trial",
  "sc-dis-tender-jump",
  "sc-madregot-return",
  "sc-sunken-nessus",
  "sc-ushas-bower",
  "sc-ushas-chronicle",
  // Epoch 4 (keep 3 Whorl + 2 Blue pillars at z1)
  "sc-blood-villa",
  "sc-orchid-kypris",
  "sc-limna-tunnels",
  "sc-rose-lemur",
  "sc-viron-revolt",
  "sc-calde-silk",
  "sc-siyuf-fliers",
  // Epoch 5 (keep 3 cleanly spaced Blue + 1 Whorl + 1 Urth pillars at z1 so zero labels slide across // breaks)
  "sc-lizard-departure",
  "sc-new-viron-mucor",
  "sc-seawrack-pit",
  "sc-shadelow-pajarocu",
  "sc-quadrifons-viron",
  "sc-west-pole-gaon",
  "sc-blanko-battle",
  "sc-red-sun-dream",
  "sc-dorp-trial",
  "sc-lizard-jahlee",
  "sc-wedding-silk",
  "sc-editors-afterword",
]);

const PRESET_VIEW = {
  "preset-full-cycle": { projection: "calendar-worlds", fitAxes: false },
  "preset-reading-vs-story": { projection: "reading", fitAxes: false },
  "preset-retrograde-jumps": { projection: "calendar-worlds", fitAxes: false },
  "preset-whorl-exodus": { projection: "calendar-worlds", fitAxes: false },
  "preset-short-sun-braid": { projection: "calendar-worlds", domain: [350, 600], fitAxes: false },
};

const EPOCH_REGION_BOXES = [
  [152, 66, 232, 860],
  [388, 66, 292, 860],
  [664, 66, 232, 860],
  [902, 66, 218, 860],
  [1124, 66, 252, 860],
];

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

function slugify(label) {
  return String(label || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function shortEraLabel(label) {
  const parts = String(label || "").split(/\s+[&—–]\s+/);
  return parts[0].length <= 22 ? parts[0] : String(label || "").slice(0, 20);
}

// Pure typographic caption fitter: condenses Oxford ", and " to ", " only if
// a span pill exceeds the 7-word caption ceiling.
function fitCaption(text, maxWords = 7) {
  const words = String(text || "").trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
  if (words.length <= maxWords) return text;
  return String(text || "").replace(/,\s+and\s+/i, ", ");
}

// Pure typographic sentence-case normalizer for UI preset headings.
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
      // Handle hyphenated compound like "12-Book" -> "12-book"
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

// Split three-part comma-and-ampersand track labels ("A, B & C") cleanly into
// primary label ("C") + sublabel ("A & B") so track gutter typography mirrors
// sibling tracks ("The Long Sun Whorl" / "Short Sun · Blue & Green") cleanly.
function formatTrackHeading(tr) {
  const m = String(tr.label || "").match(/^([^,]+),\s*([^&]+?)\s*&\s*(.+)$/);
  if (!m) return { label: tr.label };
  const [, first, second, third] = m;
  const words = String(tr.label || "").split(/\s+/).filter((w) => /^[A-Z]/.test(w));
  if (words.length >= 4 && first.length <= 10 && second.length <= 10) {
    return { label: third.trim(), sublabel: `${first.trim()} & ${second.trim()}` };
  }
  return { label: tr.label };
}

function generate(outBase) {
  const { group, sheet } = getSheet(SHEET_ID);
  const outDir = resolveSheetDir(SHEET_ID, outBase);
  const ch = group.chronology;

  // Auto-populate geography.sources strictly from cited IDs (zero uncited sources)
  const geoSrc = buildSourceIndex(group);

  const scopedEras = scopeFilter(ch.eras, sheet.scope.era_ids);
  const scopedTracks = scopeFilter(ch.tracks, sheet.scope.track_ids);
  const scopedSpans = scopeFilter(ch.spans, sheet.scope.span_ids);
  const scopedEvents = scopeFilter(ch.events, sheet.scope.event_ids);
  const scopedLinks = scopeFilter(ch.links, sheet.scope.link_ids);
  const scopedPresets = scopeFilter(ch.presets, sheet.scope.preset_ids);

  const scale = {
    ...SCALE_CHROME,
    segments: scopedEras.map((era) => {
      const lay = SEGMENT_LAYOUT[era.id];
      return {
        id: era.id,
        t0: era.t0,
        t1: era.t1,
        weight: lay.weight,
        mode: lay.mode,
        ...(lay.breakAfter ? { breakAfter: true } : {}),
      };
    }),
  };

  const eras = scopedEras.map((era) => ({
    id: era.id,
    label: era.label,
    shortLabel: shortEraLabel(era.label),
    dates: era.dates,
    t0: era.t0,
    t1: era.t1,
    segment: era.id,
    kind: era.kind,
  }));

  const axis = {
    ticks: scopedEras.map((era) => ({
      t: SEGMENT_LAYOUT[era.id].tickT,
      segment: era.id,
      label: era.dates,
      major: true,
    })),
  };

  const tracks = scopedTracks.map((tr) => ({
    id: tr.id,
    ...formatTrackHeading(tr),
    kind: TRACK_KIND_MAP[tr.kind] || tr.kind,
    ...TRACK_VISUAL[tr.id],
  }));

  // Derive top recurring actors strictly from chronology.json participants (no hardcoded names)
  const participantFreq = new Map();
  for (const ev of scopedEvents) {
    for (const p of ev.participants || []) {
      participantFreq.set(p, (participantFreq.get(p) || 0) + 1);
    }
  }
  const topParticipants = [...participantFreq.entries()]
    .filter(([, count]) => count >= 4)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, ACTOR_PALETTE.length);
  const actorIdByName = new Map(topParticipants.map(([name]) => [name, slugify(name)]));
  const dynamicActors = topParticipants.map(([name], idx) => ({
    id: actorIdByName.get(name),
    label: name,
    color: ACTOR_PALETTE[idx % ACTOR_PALETTE.length],
  }));

  const volumeTitleByNum = new Map(
    group.manifest.volumes.map((v, idx) => [idx + 1, v.title]),
  );
  const mapBooks = (books) =>
    (books || []).map((b) => (typeof b === "number" ? volumeTitleByNum.get(b) : b)).filter(Boolean);
  const mapSpanLinkBooks = (books) => mapBooks(books).sort((a, b) => a.localeCompare(b, "en"));

  const spans = scopedSpans.map((sp) => {
    const startEra = scopedEras.find((e) => sp.t0 >= e.t0 && sp.t0 <= e.t1);
    const endEra = scopedEras.find((e) => sp.t1 >= e.t0 && sp.t1 <= e.t1);
    const sameSeg = startEra && endEra && startEra.id === endEra.id;
    return {
      id: sp.id,
      label: fitCaption(sp.label, 7),
      track: sp.track,
      t0: sp.t0,
      t1: sp.t1,
      ...(sameSeg ? { segment: startEra.id } : {}),
      kind: SPAN_KIND_MAP[sp.kind] || sp.kind,
      books: mapSpanLinkBooks(sp.books),
      note: sp.note,
    };
  });

  const events = scopedEvents.map((ev) => {
    const cert = CERTAINTY_MAP[ev.certainty];
    const offset = EVENT_OFFSET[ev.id];
    const evActors = (ev.participants || [])
      .map((p) => actorIdByName.get(p))
      .filter(Boolean);
    return {
      id: ev.id,
      name: ev.name,
      t: ev.t,
      readingOrder: ev.reading_order,
      segment: ev.era,
      track: ev.track,
      date: ev.calendar_date,
      kind: ev.kind,
      books: mapBooks(ev.books),
      ...(evActors.length ? { actors: evActors } : {}),
      ...(ev.major ? { major: true } : {}),
      ...(EVENT_MIN_ZOOM.has(ev.id) ? { minZoom: 2.0 } : {}),
      ...(cert ? { certainty: cert } : {}),
      ...(offset ? { offset } : {}),
      locator: ev.locator,
      note: ev.note,
      refs: geoSrc.refs(ev.refs),
    };
  });

  const links = scopedLinks.map((lk) => {
    const vis = LINK_VISUAL[lk.id] || {};
    const cert = CERTAINTY_MAP[lk.certainty];
    return {
      from: lk.from,
      to: lk.to,
      kind: lk.kind,
      label: lk.label,
      ...(vis.channel ? { channel: vis.channel } : {}),
      ...(vis.curve !== undefined ? { curve: vis.curve } : {}),
      ...(vis.via ? { via: vis.via } : {}),
      ...(cert ? { certainty: cert } : {}),
      books: mapSpanLinkBooks(lk.books),
      locator: lk.locator,
      note: lk.note,
      refs: geoSrc.refs(lk.refs),
    };
  });

  // Collect chronology basis + calendar seams + frame interruptions + span citations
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

  const presets = scopedPresets.map((p) => {
    const view = PRESET_VIEW[p.id] || { projection: "calendar-worlds", fitAxes: false };
    return {
      id: p.id,
      label: sentenceCaseHeading(p.label),
      note: p.description,
      projection: view.projection,
      ...(p.track_ids ? { trackIds: p.track_ids } : {}),
      ...(view.domain ? { domain: view.domain } : {}),
      fitAxes: view.fitAxes,
    };
  });

  // Enforce required structural invariants
  const eventMap = new Map(events.map((e) => [e.id, e]));
  const mustHold = (cond, msg) => {
    if (!cond) throw new Error(`[${SHEET_ID}] invariant failed: ${msg}`);
  };
  mustHold(events.length === 58, `expected 58 events, got ${events.length}`);
  mustHold(eventMap.has("sc-necropolis"), "missing immutable ID sc-necropolis");
  mustHold(eventMap.has("sc-autarch-memoir"), "missing immutable ID sc-autarch-memoir");
  mustHold(eventMap.has("sc-tzadkiel-ship"), "missing immutable ID sc-tzadkiel-ship");
  mustHold(
    eventMap.get("sc-whorl-launch").t < eventMap.get("sc-ushas-flood").t,
    "sc-whorl-launch must sit strictly earlier (left) of sc-ushas-flood",
  );

  const geography = {
    chart: "timeline",
    archetype: "cycle",
    cartouche: [700, 36],
    calendar: sheet.subtitle,
    scale,
    axis,
    cycle: CYCLE_CHROME,
    eras,
    tracks,
    spans,
    events,
    links,
    chronology,
    dynamic: {
      defaultProjection: "calendar-worlds",
      projections: ["calendar-worlds", "reading"],
      actors: dynamicActors,
      presets,
    },
    note: sheet.note,
    sources: geoSrc.list,
  };

  const places = {
    regions: Object.fromEntries(
      scopedEras.map((era, idx) => [era.label, EPOCH_REGION_BOXES[idx]]),
    ),
  };

  // Build all 12 per-volume chronology books strictly from chronology.json tours[]
  const tourByVolume = new Map(ch.tours.map((t) => [t.volume, t]));
  const volumeFiles = group.manifest.volumes.map((vol, idx) => {
    const volNum = idx + 1;
    const tour = tourByVolume.get(volNum);
    mustHold(Boolean(tour), `missing chronology tour for volume ${volNum} (${vol.title})`);
    const bSrc = buildSourceIndex(group);
    const routes = tour.routes.map((r, rIdx) => {
      const visits = r.visits.map((v) => {
        const target = eventMap.get(v.event_id);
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
      const routeRefs = [...new Set([...(r.refs || []), ...r.visits.flatMap((v) => v.refs || [])])];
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
        title: tour.title,
        unit: "book",
        series: tour.series,
        limits: tour.limits,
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
    id: sheet.sheet_id,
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

  writeJSON(path.join(outDir, "map.json"), mapDoc);
  writeJSON(path.join(outDir, "geography.json"), geography);
  writeJSON(path.join(outDir, "places.json"), places);
  for (const [file, bk] of volumeFiles) {
    writeJSON(path.join(outDir, file), bk);
  }
  writeStage(outDir, "live");

  return {
    ...weigh(path.join(outDir, "map.json")),
    outDir,
    events: events.length,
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
  console.log(
    `[${SHEET_ID}] wrote ${stats.outDir} (${stats.events} events, ${stats.tracks} tracks, ${stats.spans} spans, ${stats.links} links, ${stats.presets} presets, ${stats.books} books, ${stats.routes} routes, ${stats.visits} visits, ${stats.sources} geo sources)`,
  );
}

module.exports = { generate };
