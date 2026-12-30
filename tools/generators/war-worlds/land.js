// Reference base map of The War of the Worlds: Victorian Surrey, London, the Thames valley,
// and the Essex coast to the North Sea steamer crossing toward Ostend.
// All names, notes, journeys, tours, and citations come from sources/war-worlds/ by id.
// The resting plate renders strictly the timeless geographic reference layer (real Ordnance
// Survey coast, rivers, rolling downs, pine woods, London's organic Victorian extent, parks,
// railways, and roads); every character journey and guided tour layers dynamically in the reader.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const M = require("../../kit/map");
const { weigh, writeJSON: writeText } = require("../../kit/write");
const { sheetWords, tagSheet, toldOf } = require("../../kit/source");
const {
  getGroup, scopeFilter, resolveSheetDir, writeStage, buildSourceIndex, sheetBooks, sheetTours, curly,
} = require("./common");
const G = require("./land-geo");

const { group, round, dist } = K;
const { facet, pen } = P;
const SHEET = "war-worlds";
const PAPER = "#f6ebd0", INK = "#2e241b", SEA_MARK = "#214b5c";

// Off-sheet eastern sea edge marker for Ostend, on the exact ESE steamer bearing (109.5 deg) from Off the Blackwater.
const OSTEND_AT = [1344, 335];

// Title plaque in the open SE Kent margin (zero coasts, zero zoom-1 roads, zero story stops).
const TITLE_BOX = [948, 754, 336, 166];
const COMPASS_AT = [1282, 496];

// Rich, distinct dynamic route tints for single-character journeys and guided tours.
const TINT = {
  narrator: "#a82424",
  "narrator-brother": "#1c5496",
  artilleryman: "#a85512",
  curate: "#6a327c",
  "mrs-elphinstone": "#0e6c75",
};
const TOUR_TINT = {
  "ww-ink": "#3b3248",
  "ww-stars": "#1f7a3e",
};
const GROUP_TINT = {
  "ww-narrator-curate": "#6a327c",
  "ww-narrator-artilleryman": "#a85512",
  "ww-brother-elphinstones": "#1c5496",
};
const GROUP_PLACES = {
  "ww-narrator-curate": ["walton", "halliford", "sunbury", "hampton-court", "richmond", "kew", "east-sheen"],
  "ww-narrator-artilleryman": ["maybury-hill", "byfleet", "weybridge", "shepperton-lock", "wimbledon-common", "putney-hill"],
  "ww-brother-elphinstones": ["high-barnet", "chipping-barnet", "east-barnet", "chipping-ongar", "chelmsford", "tillingham", "blackwater-estuary", "ostend"],
};

// Strictly text-evidenced toggleable world overlays (defaultOn: false so the resting base map
// remains 100% reference-only at rest, while layering Martian invasion phenomena on demand).
function buildOverlays(say, spot) {
  const gPts = (...pts) => pts.map((p) => G.to(p));
  const cylSites = [
    ["horsell-common", "ov-cyl-1", 1.0],
    ["byfleet-golf-links", "ov-cyl-2", 2.0],
    ["pyrford", "ov-cyl-3", 2.2],
    ["bushey-park", "ov-cyl-4", 1.0],
    ["east-sheen", "ov-cyl-5", 1.0],
    ["wimbledon", "ov-cyl-6", 1.0],
    ["primrose-hill", "ov-cyl-7", 1.0],
  ];
  return [
    {
      id: "martian-cylinders",
      label: say("ov-cylinders-label"),
      note: say("ov-cylinders-note"),
      defaultOn: false,
      kind: "annotation",
      color: "#1f7a3e",
      markers: [
        // All 7 text-fixed crater rings visible immediately at zoom 1; crowded II/III callout pills reveal on zoom.
        ...cylSites.map(([pid, key, lblZoom]) => ({
          at: spot[pid],
          r: 5.8,
          kind: "ring",
          ...(lblZoom <= 1 ? { label: say(key) } : {}),
        })),
        ...cylSites
          .filter(([, , lblZoom]) => lblZoom > 1)
          .map(([pid, key, lblZoom]) => ({
            at: spot[pid],
            r: 5.8,
            kind: "ring",
            label: say(key),
            minZoom: lblZoom,
          })),
      ],
    },
    {
      id: "black-smoke-advance",
      label: say("ov-smoke-label"),
      note: say("ov-smoke-note"),
      defaultOn: false,
      kind: "front",
      color: "#3b3248",
      polygons: [
        {
          // Broad Sunday-night & Monday-morning Black Smoke sweep across Surrey, Thames crossings, Wimbledon, and South London
          points: gPts(
            [-31.2, -19.2], [-25.5, -13.2], [-19.5, -8.5], [-13.0, -3.5],
            [-8.5, 2.2], [-2.0, 3.8], [4.5, 1.5], [8.5, -3.5],
            [7.5, -9.8], [2.5, -13.5], [-5.2, -14.2], [-13.5, -16.8],
            [-21.8, -20.5], [-28.5, -22.2],
          ),
          opacity: 0.12,
          hatch: "diag",
          smooth: true,
        },
      ],
      lines: [
        {
          // Sunday dusk Thames-bank smoke line (oriented SE -> NW so front teeth point NE across the Thames)
          points: gPts(
            [-13.5, -16.5], [-16.8, -12.8], [-20.5, -10.2], [-24.8, -8.8],
          ),
          width: 1.85,
          smooth: true,
        },
        {
          // Monday morning London encirclement front (oriented SE -> NW so front teeth face NE toward London & Essex)
          points: gPts(
            [4.0, -13.8], [8.5, -9.2], [9.2, -3.5], [5.5, 1.4], [-1.5, 4.2], [-8.5, 2.8],
          ),
          width: 2.2,
          smooth: true,
          label: say("ov-smoke-front"),
        },
      ],
    },
    {
      id: "red-weed-spread",
      label: say("ov-weed-label"),
      note: say("ov-weed-note"),
      defaultOn: false,
      kind: "zone",
      color: "#9c2b2b",
      polygons: [
        {
          // Watercourse-bound Red Weed growth choking the River Wey and Thames valley from Woking/Byfleet to Fulham & Chelsea
          points: gPts(
            [-30.0, -21.8], [-25.0, -17.5], [-21.8, -13.4], [-17.2, -12.0],
            [-13.0, -8.2], [-11.4, -3.8], [-7.5, -3.2], [-3.8, -2.0],
            [-0.8, -0.4], [-1.2, -2.8], [-5.2, -4.8], [-8.8, -5.8],
            [-11.8, -7.8], [-14.2, -11.4], [-19.4, -14.8], [-24.5, -16.2],
            [-28.2, -19.6],
          ),
          opacity: 0.16,
          hatch: "dots",
          smooth: true,
        },
      ],
      lines: [
        {
          // Wey-to-Thames watercourse spine (midpoint sits over open Surrey-Thames meadow clear of Halliford & Leatherhead)
          points: gPts(
            [-28.5, -20.5], [-23.4, -16.2], [-19.5, -14.2], [-15.2, -12.4], [-11.8, -7.8],
          ),
          width: 1.5,
          dash: [4, 3],
          smooth: true,
          label: say("ov-weed-zone"),
        },
      ],
    },
  ];
}

// Resting vs zoomed settlement hierarchy.
// Resting places (minZoom omitted) carry major: true (14.8u crisp typography) and well-spaced labels.
// Horsell Common fits cleanly to the left of its pin (clear of L&SWR and Golf Links by Byfleet at all zooms).
const REST = {
  "horsell-common": { offset: [-11, 3], kind: "city" },
  leatherhead: { offset: [11, 5], kind: "city" },
  halliford: { offset: [-11, -6], kind: "city" },
  "east-sheen": { offset: [-11, 5], kind: "city" },
  wimbledon: { offset: [11, 8], kind: "city" },
  "primrose-hill": { offset: [-12, 4], kind: "city" },
  "waterloo-station": { offset: [12, 6], kind: "city" },
  edgware: { offset: [-11, 4], kind: "city" },
  "high-barnet": { offset: [11, -6], kind: "city" },
  "chipping-ongar": { offset: [0, -11], kind: "city" },
  chelmsford: { offset: [0, -11], kind: "city" },
  tillingham: { offset: [0, 15], kind: "city" },
  "blackwater-estuary": { offset: [10, -4], kind: "port" },
  ostend: { offset: [-12, -8], kind: "illustrated" },
};

// Zoomed settlements visited by journeys (revealed progressively without resting clutter).
const ZOOMED = {
  ottershaw: { offset: [-9, -4], minZoom: 2.2, kind: "town" },
  woking: { offset: [-9, 5], minZoom: 1.8, kind: "town" },
  "maybury-hill": { offset: [9, 6], minZoom: 2.2, kind: "town" },
  pyrford: { offset: [9, 4], minZoom: 2.2, kind: "town" },
  byfleet: { offset: [9, 4], minZoom: 2.2, kind: "town" },
  "byfleet-golf-links": { offset: [11, 1], minZoom: 3.2, kind: "landmark" },
  weybridge: { offset: [-9, 6], minZoom: 1.7, kind: "town" },
  "shepperton-lock": { offset: [9, -4], minZoom: 3.0, kind: "landmark" },
  walton: { offset: [9, 6], minZoom: 2.2, kind: "town" },
  sunbury: { offset: [9, -4], minZoom: 2.4, kind: "town" },
  "hampton-court": { offset: [9, 5], minZoom: 2.0, kind: "landmark" },
  "bushey-park": { offset: [-9, -5], minZoom: 2.4, kind: "landmark" },
  richmond: { offset: [-9, -5], minZoom: 1.7, kind: "town" },
  kew: { offset: [-9, -5], minZoom: 2.2, kind: "town" },
  "wimbledon-common": { offset: [-9, 4], minZoom: 2.4, kind: "landmark" },
  "putney-hill": { offset: [9, 4], minZoom: 2.4, kind: "town" },
  fulham: { offset: [-9, 4], minZoom: 2.2, kind: "town" },
  "south-kensington": { offset: [-9, 4], minZoom: 2.2, kind: "town" },
  "hyde-park": { offset: [-9, -4], minZoom: 1.8, kind: "landmark" },
  "fleet-street": { offset: [9, -5], minZoom: 2.0, kind: "town" },
  "regents-park": { offset: [9, 4], minZoom: 1.8, kind: "landmark" },
  "st-johns-wood": { offset: [-9, 4], minZoom: 2.6, kind: "town" },
  "chalk-farm": { offset: [9, -5], minZoom: 2.6, kind: "town" },
  "chipping-barnet": { offset: [9, -6], minZoom: 2.8, kind: "town" },
  "east-barnet": { offset: [9, 5], minZoom: 2.0, kind: "town" },
};

// Geographic landmarks mentioned in the book but not direct journey stops: shown on zoom as details.
const DETAILS = {
  chobham: [2.4, "village"],
  ripley: [2.4, "village"],
  addlestone: [2.8, "town"],
  chertsey: [2.2, "town"],
  "st-georges-hill": [4.5, "landmark"],
  shepperton: [2.6, "village"],
  esher: [2.2, "town"],
  barnes: [2.6, "town"],
  foulness: [1.5, "landmark"],
  "off-blackwater": [1.6, "port"],
};

// Map each tour stop to a real geographic place (zero "balloon" stop).
const TOUR_STOPS = {
  "ww-ink": [
    ["ww-ink/halliford-smoke", "halliford"],
    ["ww-ink/london-alarm", "regents-park"],
    ["ww-ink/barnet-crossing", "high-barnet"],
    ["ww-ink/balloon-monday", "wimbledon"],
    ["ww-ink/two-brothers", "halliford"],
  ],
  "ww-stars": [
    ["ww-stars/cyl1-impact", "horsell-common"],
    ["ww-stars/cyl2-impact", "byfleet-golf-links"],
    ["ww-stars/cyl3-tripods", "pyrford"],
    ["ww-stars/cyl4-bushey", "bushey-park"],
    ["ww-stars/cyl5-sheen", "east-sheen"],
    ["ww-stars/cyl6-wimbledon", "wimbledon"],
    ["ww-stars/cyl7-primrose", "primrose-hill"],
  ],
};

// Engraved off-edge directional pointer for Ostend (small double circle + ESE arrow).
function ostendMarker([x, y]) {
  const ang = (19.5 * Math.PI) / 180;
  const u = [Math.cos(ang), Math.sin(ang)], v = [-u[1], u[0]];
  const pt = (d, s) => [round(x + u[0] * d + v[0] * s), round(y + u[1] * d + v[1] * s)];
  return group(
    facet(K.ring(x, y, 5.2, 5.2, 14), PAPER),
    facet(K.ring(x, y, 3.8, 3.8, 14), SEA_MARK),
    facet(K.ring(x, y, 1.8, 1.8, 10), PAPER),
    pen([pt(6, 0), pt(22, 0)], 1.6, { tint: SEA_MARK, press: [1, 1], curved: false }),
    facet([pt(25, 0), pt(16, -4.5), pt(18.5, 0), pt(16, 4.5)], SEA_MARK, false),
  );
}

// Small crisp vector "N" above the compass rose (avoids non-geographic single-letter title entries).
function northGlyph([cx, cy], r) {
  const y = cy - r - 11, h = 9, w = 6.5;
  return group(
    pen([[cx - w / 2, y + h / 2], [cx - w / 2, y - h / 2]], 1.4, { tint: INK, press: [1, 1], curved: false }),
    pen([[cx - w / 2, y - h / 2], [cx + w / 2, y + h / 2]], 1.5, { tint: INK, press: [1, 1], curved: false }),
    pen([[cx + w / 2, y + h / 2], [cx + w / 2, y - h / 2]], 1.4, { tint: INK, press: [1, 1], curved: false }),
  );
}

function stopOf(g, stops, visit) {
  const up = (id) => {
    for (let p = g.byId.places.get(id); p; p = g.byId.places.get(p.within_id)) {
      if (stops.has(p.id)) return p;
    }
  };
  const scene = g.byId.scenes.get(visit.scene_id);
  return [visit.place_id, scene?.place_id, ...(scene?.place_ids || [])].reduce(
    (found, id) => found || (id && up(id)),
    undefined,
  );
}

function buildLand(out) {
  const groupData = getGroup();
  const sheet = groupData.sheets[SHEET];
  const { say, road } = sheetWords(groupData, SHEET);
  const dir = resolveSheetDir(SHEET, out);

  const scoped = scopeFilter(groupData.geography.places, sheet.scope.place_ids);
  const byId = new Map(scoped.map((p) => [p.id, p]));

  // Project every scoped place from real OSGB36 coordinates (Ostend on the eastern North Sea bearing).
  const spot = {};
  const gridAt = {};
  for (const p of scoped) {
    if (p.id === "ostend") {
      spot[p.id] = OSTEND_AT;
      gridAt[p.id] = G.back(OSTEND_AT);
    } else if (p.real_geo) {
      gridAt[p.id] = G.grid(p.real_geo.lon, p.real_geo.lat);
      spot[p.id] = G.to(gridAt[p.id]);
    } else {
      throw Error(`${SHEET}: place ${p.id} lacks real_geo`);
    }
  }

  // Build clean settlements and details.
  const settlements = {}, estimates = {}, details = {}, titles = {};
  const tell = (text, spec) => {
    if (titles[text]) throw Error(`${SHEET}: duplicate title "${text}"`);
    titles[text] = spec;
  };
  for (const p of scoped) {
    if (DETAILS[p.id]) {
      const [minZoom, kind] = DETAILS[p.id];
      details[p.name] = [...spot[p.id], minZoom, kind];
    } else if (REST[p.id]) {
      const { offset, kind } = REST[p.id];
      settlements[p.name] = { at: spot[p.id], offset, major: true, kind };
    } else if (ZOOMED[p.id]) {
      const { offset, minZoom, kind } = ZOOMED[p.id];
      settlements[p.name] = { at: spot[p.id], offset, minZoom, kind };
    } else {
      throw Error(`${SHEET}: place ${p.id} missing from REST/ZOOMED/DETAILS`);
    }
  }

  // Helper to produce subtle natural bends between adjacent places when no road slice is needed.
  const midBend = (a, b, k = 0.08) => {
    const p = spot[a], q = spot[b];
    return [[round((p[0] + q[0]) / 2 - (q[1] - p[1]) * k), round((p[1] + q[1]) / 2 + (q[0] - p[0]) * k)]];
  };
  const roadSlice = (key, a, b) => G.sliceLine(G.D.roads[key], gridAt[a], gridAt[b], 1.8);
  const railSlice = (key, a, b) => G.sliceLine(G.D.rails[key], gridAt[a], gridAt[b], 1.8);
  const gPts = (...pts) => pts.map((p) => G.to(p));

  // Road-, rail-, river-, and sea-faithful bends for every scoped connection.
  const VIA = {
    "conn-ottershaw-horsell": gPts([-28.6, -17.8]),
    "conn-horsell-woking": midBend("horsell-common", "woking", 0.06),
    "conn-woking-maybury": midBend("woking", "maybury-hill", -0.06),
    "conn-horsell-maybury": midBend("horsell-common", "maybury-hill", -0.06),
    "conn-maybury-leatherhead": gPts([-25.4, -22.2], [-21.5, -23.0], [-17.5, -23.1]),
    "conn-leatherhead-pyrford": gPts([-18.2, -23.3], [-22.8, -22.6], [-24.6, -21.8]),
    "conn-pyrford-maybury": midBend("pyrford", "maybury-hill", 0.08),
    "conn-maybury-byfleet": midBend("maybury-hill", "byfleet", -0.06),
    "conn-byfleet-weybridge": gPts([-23.2, -16.6]),
    "conn-weybridge-shepperton": midBend("weybridge", "shepperton-lock", 0.04),
    "conn-weybridge-walton": gPts([-21.1, -14.2]),
    // River drift along the Thames from Shepperton Lock to Walton (mode: river)
    "conn-shepperton-walton": gPts([-21.2, -13.1], [-20.1, -13.2]),
    "conn-walton-halliford": midBend("walton", "halliford", 0.08),
    "conn-halliford-sunbury": midBend("halliford", "sunbury", -0.06),
    "conn-sunbury-hampton": gPts([-17.2, -11.4]),
    "conn-hampton-richmond": gPts([-13.5, -8.5], [-12.8, -6.4]),
    "conn-richmond-kew": gPts([-11.7, -4.0]),
    "conn-kew-sheen": gPts([-10.5, -3.9]),
    "conn-sheen-wimbledon-common": gPts([-8.8, -6.5]),
    "conn-wimbledon-common-putney": midBend("wimbledon-common", "putney-hill", 0.06),
    "conn-putney-fulham": gPts([-5.9, -5.0]),
    "conn-fulham-kensington": gPts([-4.1, -2.3]),
    "conn-kensington-hyde": midBend("south-kensington", "hyde-park", -0.06),
    "conn-hyde-regents": gPts([-2.3, 1.7]),
    "conn-regents-primrose": midBend("regents-park", "primrose-hill", 0.05),
    "conn-primrose-stjohns": midBend("primrose-hill", "st-johns-wood", -0.05),
    "conn-stjohns-waterloo": gPts([-1.6, 1.8], [0.2, 0.7]),
    "conn-waterloo-byfleet-rail": railSlice("lswr", "waterloo-station", "byfleet"),
    "conn-waterloo-fleet": gPts([1.2, 0.5]),
    "conn-fleet-regents": gPts([0.1, 2.2]),
    "conn-regents-chalkfarm": midBend("regents-park", "chalk-farm", 0.06),
    "conn-chalkfarm-edgware": gPts([-3.9, 6.2], [-6.8, 8.6], [-8.8, 10.4]),
    "conn-edgware-highbarnet": gPts([-8.6, 13.8], [-7.2, 15.3]),
    "conn-highbarnet-chippingbarnet": midBend("high-barnet", "chipping-barnet", 0.05),
    "conn-chippingbarnet-eastbarnet": midBend("chipping-barnet", "east-barnet", -0.05),
    "conn-eastbarnet-ongar": [
      ...G.sliceLine(G.D.roads.barnetcross, gridAt["east-barnet"], [15.96, 22.06], 2.0),
      ...G.sliceLine(G.D.roads.eastingold, [15.96, 22.06], gridAt["chipping-ongar"], 2.0),
    ],
    "conn-ongar-chelmsford": roadSlice("eastingold", "chipping-ongar", "chelmsford"),
    "conn-chelmsford-tillingham": roadSlice("tillingham", "chelmsford", "tillingham"),
    "conn-tillingham-blackwater": gPts([70.8, 25.9]),
    // Sea crossing strictly over open North Sea water from Blackwater Estuary to Ostend bearing
    "conn-blackwater-ostend": [G.to([76.8, 27.8]), G.to([80.2, 24.0]), G.to([91.0, 21.8])],
    "conn-blackwater-off": [G.to([76.8, 26.8])],
  };

  // Map legacy #war-worlds-timeline?visit=<stopId> cross-links cleanly onto the Tier-1 timeline ?event=<eventId>.
  const tlStopToEvent = new Map();
  for (const tour of groupData.sheets["war-worlds-timeline"]?.tours || []) {
    for (const st of tour.stops || []) {
      if (st.id && st.event_id) tlStopToEvent.set(st.id, st.event_id);
    }
  }
  const normalizeLink = (l) => {
    const m = /^#war-worlds-timeline\?visit=(.+)$/.exec(l.hash);
    if (!m) return l;
    const evId = tlStopToEvent.get(decodeURIComponent(m[1]));
    return evId ? { ...l, hash: `#war-worlds-timeline?event=${encodeURIComponent(evId)}` } : l;
  };

  // Build character routes from books[].routes (preserving all cross-sheet timeline links).
  const stops = new Set(scoped.filter((p) => !DETAILS[p.id]).map((p) => p.id));
  const books = sheetBooks(groupData, SHEET);
  const ways = scopeFilter(groupData.geography.connections, sheet.scope.connection_ids);
  const bookSrc = buildSourceIndex(groupData, [], { autoAdd: true });
  const usedWays = new Set();
  const missing = [];
  const soloByItId = new Map();

  const routes = books[0].routes.map((rt) => {
    const visits = rt.visits.flatMap((v) => {
      const at = stopOf(groupData, stops, v);
      if (!at) return [];
      const links = (v.links || []).filter((l) => /\?(visit|event|item)=/.test(l.hash)).map(normalizeLink);
      return [{
        at: at.id,
        id: v.id,
        place: at.name,
        label: v.label,
        locator: v.locator,
        note: v.note,
        refs: bookSrc.refs(v.refs),
        ...(links.length ? { links } : {}),
      }];
    });
    // Collapse consecutive duplicate visits to the same mapped stop if any
    const dedup = [];
    for (const v of visits) {
      if (dedup.length && dedup.at(-1).at === v.at) {
        if (v.links) dedup.at(-1).links = [...(dedup.at(-1).links || []), ...v.links];
        continue;
      }
      dedup.push(v);
    }
    dedup.slice(1).forEach((v, i) => {
      const a = dedup[i].at, b = v.at;
      const fit = ways.filter((c) => (c.from_id === a && c.to_id === b) || (!c.directed && c.from_id === b && c.to_id === a));
      const own = fit.filter((c) => c.traveler_ids?.some((id) => rt.traveler_ids.includes(id)));
      const way = own[0] || fit.find((c) => !c.traveler_ids) || fit[0];
      if (!way) missing.push(`${rt.name}: ${a} -> ${b}`);
      else usedWays.add(way.id);
    });
    const built = {
      name: rt.name,
      ...(rt.major && { major: true }),
      tint: TINT[rt.traveler_ids[0]] || "#2b5a86",
      ...(rt.time && { time: rt.time }),
      note: rt.note,
      stops: dedup.map((v) => v.place),
      refs: [...new Set(dedup.flatMap((v) => v.refs))],
      visits: dedup.map(({ at, ...v }) => v),
    };
    soloByItId.set(rt.id, built);
    return built;
  });
  if (missing.length) throw Error(`${SHEET}: missing connections for ${missing.join("; ")}`);

  const breaks = sheet.wording?.breaks || {};
  const passages = ways.filter((c) => usedWays.has(c.id)).map((c) => {
    if (breaks[c.id]) {
      return {
        from: byId.get(c.from_id).name,
        to: byId.get(c.to_id).name,
        ...(c.directed && { directed: true }),
        break: breaks[c.id],
      };
    }
    const mode = c.mode === "rail" ? "land" : c.mode === "water" ? (c.to_id === "walton" ? "river" : "sea") : c.mode;
    const rawBends = VIA[c.id]?.length ? VIA[c.id] : midBend(c.from_id, c.to_id);
    const full = G.cleanPolyline([spot[c.from_id], ...rawBends, spot[c.to_id]], { maxTurn: 128, minStep: 0.8, loopTol: 1.5 });
    G.assertCleanPolyline(`passage ${c.id}`, full, 136);
    const bends = full.slice(1, -1);
    return {
      from: byId.get(c.from_id).name,
      to: byId.get(c.to_id).name,
      ...(mode && { mode }),
      ...(c.directed && { directed: true }),
      ...(bends.length ? { via: bends } : {}),
    };
  });

  // Guided tours ("The ink" and "Seven stars") — all on real geographic places, zero "balloon".
  const tours = sheetTours(groupData, SHEET);
  const TOUR_VIA = {
    "ww-ink": [
      gPts([-14.5, -5.0], [-7.5, -0.5]),
      gPts([-4.2, 9.8]),
      gPts([-4.6, 5.2], [-4.4, -2.5], [-5.2, -5.8]),
      gPts([-12.5, -10.8]),
    ],
    "ww-stars": [
      midBend("horsell-common", "byfleet-golf-links", -0.06),
      midBend("byfleet-golf-links", "pyrford", 0.06),
      gPts([-20.5, -15.5]),
      gPts([-11.8, -7.2]),
      gPts([-7.2, -7.0]),
      gPts([-3.8, -2.6]),
    ],
  };
  for (const tour of tours) {
    const mapping = TOUR_STOPS[tour.id];
    if (!mapping) continue;
    const told = tour.stops.map((s) => {
      const pair = mapping.find(([sid]) => sid === s.id);
      if (!pair) throw Error(`${SHEET}: tour stop ${s.id} has no mapped place`);
      const place = byId.get(pair[1]);
      const ev = s.event_id ? groupData.byId.events.get(s.event_id) : null;
      return {
        id: s.id,
        place: place.name,
        label: s.heading || s.label || ev?.name || place.name,
        locator: s.locator || ev?.locator,
        note: s.note || ev?.note,
        refs: bookSrc.refs(s.refs || ev?.refs || []),
      };
    });
    routes.push({
      name: tour.name,
      ...(tour.major && { major: true }),
      tint: TOUR_TINT[tour.id] || "#2b2227",
      note: tour.note,
      stops: told.map((s) => s.place),
      refs: [...new Set(told.flatMap((s) => s.refs))],
      visits: told,
    });
    for (let i = 0; i < told.length - 1; i++) {
      passages.push({
        from: told[i].place,
        to: told[i + 1].place,
        mode: "land",
        directed: true,
        names: [tour.name],
        via: TOUR_VIA[tour.id][i],
      });
    }
  }

  // Reference-only geographic titles (every name verified in sources/war-worlds/, placed in clear parchment).
  const geoName = (id) => groupData.byId.places.get(id).name;
  tell(geoName("london"), { at: G.to([8.5, 9.0]), angle: 0, size: 22, kind: "polity" });
  tell(geoName("surrey"), { at: G.to([-20.5, -36.5]), angle: 0, size: 21, kind: "region" });
  tell(geoName("essex"), { at: G.to([43.8, 38.2]), angle: 0, size: 21, kind: "region" });
  tell(geoName("middlesex"), { at: G.to([-21.5, 5.2]), angle: 0, size: 16, kind: "region" });
  tell(geoName("surrey-hills"), { at: G.to([4.5, -28.0]), angle: -10, size: 15.5, kind: "range" });
  tell(geoName("thames"), { at: G.to([32.6, -1.3]), angle: -1, size: 14.5, kind: "river" });
  tell(geoName("wey"), { at: G.to([-28.8, -34.5]), angle: -62, size: 15, kind: "river" });
  tell(geoName("thames-estuary"), { at: G.to([74.0, 1.5]), angle: -7, size: 17, kind: "sea" });
  tell(say("sea"), { at: G.to([88.5, 29.5]), angle: 0, size: 20, kind: "sea" });

  // Reference furniture ONLY: title plaque + true 10-mile scale bar, wind compass rose, and Ostend directional pointer.
  const [tx, ty, tw, th] = TITLE_BOX, tm = round(tx + tw / 2);
  const scaleWidth = Math.round(10 * G.unit("mi"));
  const barX = round(tm - scaleWidth / 2), barY = ty + 128;
  const scene = [
    M.plaque(tx, ty, tw, th, { kind: "plate" }),
    M.bar(barX, barY, scaleWidth, 4),
    M.rose(COMPASS_AT[0], COMPASS_AT[1], 42, { kind: "wind" }),
    northGlyph(COMPASS_AT, 42),
    ostendMarker(OSTEND_AT),
  ];
  tell(say("name"), { at: [tm, ty + 34], size: 22, kind: "polity" });
  tell(say("name-end"), { at: [tm, ty + 61], size: 22, kind: "polity" });
  tell(say("book"), { at: [tm, ty + 88], size: 15.5, kind: "plain" });
  tell(say("by"), { at: [tm, ty + 109], size: 14.8, kind: "plain" });
  tell(sheet.scale_label, { at: [tm, barY + 23], size: 15, kind: "plain" });

  // Build real Ordnance Survey terrain layers (rendered natively in Parchment, Relief, and Ink).
  const { coast, lakes } = G.buildCoast();
  const land = {
    coast,
    lakes,
    rivers: G.buildRivers(),
    hills: G.buildHills(),
    forests: G.buildForests(TITLE_BOX),
    marshes: G.buildMarshes(),
    blocks: G.buildBlocks(),
    roads: G.buildRoads(road, OSTEND_AT),
  };

  const drawn = group(scene);
  const geoSrc = buildSourceIndex(groupData, sheet.sources);
  const regionBox = (r) => {
    const pts = r.place_ids.filter((id) => spot[id]).map((id) => spot[id]);
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x0 = Math.max(16, Math.min(...xs) - 56), y0 = Math.max(16, Math.min(...ys) - 56);
    const x1 = Math.min(1384, Math.max(...xs) + 56), y1 = Math.min(944, Math.max(...ys) + 56);
    return [round(x0), round(y0), round(x1 - x0), round(y1 - y0)];
  };

  const overlays = buildOverlays(say, spot);
  const geography = {
    chart: "land",
    climate: "none",
    symbolScale: 0.62,
    forestDensity: 0.72,
    note: sheet.note,
    sources: geoSrc.list,
    overlays,
    structures: drawn.structures
      .map((s) => ({ ...s, points: s.points.map((p) => p.map(round)) }))
      .filter((s) => s.points.length > 2),
    ...(drawn.lines.length ? { lines: drawn.lines } : {}),
  };

  const places = {
    settlements,
    estimates,
    details,
    titles,
    regions: Object.fromEntries(
      scopeFilter(groupData.geography.regions, sheet.scope.region_ids).map((r) => [r.name, regionBox(r)]),
    ),
  };
  const book = {
    title: books[0].title,
    unit: books[0].unit,
    series: books[0].series,
    limits: books[0].limits,
    sources: bookSrc.list,
    routes,
  };

  tagSheet(groupData, SHEET, { geography, places, books: [book] });

  // Append canonical members-backed character_groups after tagSheet using verified geographic stops.
  for (const cg of sheet.character_groups || []) {
    const matched = cg.itinerary_ids.map((id) => soloByItId.get(id)).filter(Boolean);
    if (!matched.length) continue;
    const placeIds = GROUP_PLACES[cg.id] || [];
    const visits = placeIds.map((pid) => {
      const p = byId.get(pid);
      return {
        id: `${cg.id}/${pid}`,
        place: p.name,
        label: p.name,
        locator: curly(p.locator),
        note: curly(p.note),
        refs: bookSrc.refs(p.refs),
        ...(toldOf(groupData, p) ? { told: toldOf(groupData, p) } : {}),
      };
    });
    book.routes.push({
      name: curly(cg.label),
      tint: GROUP_TINT[cg.id] || matched[0].tint,
      ...(cg.entity_id ? { entity_id: cg.entity_id } : {}),
      note: curly(cg.note),
      stops: visits.map((v) => v.place),
      refs: [...new Set([...matched.flatMap((m) => m.refs), ...visits.flatMap((v) => v.refs)])],
      members: [...new Set(matched.map((m) => m.name))],
      visits,
    });
  }

  const map = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "atlas",
    id: SHEET,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    companion: sheet.companion,
    preview: [0, 0, 1400, 960],
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: ["book-01.json"],
  };

  for (const [file, doc] of Object.entries({ map, geography, land, places, passages, "book-01": book })) {
    writeText(path.join(dir, `${file}.json`), doc);
  }
  writeStage(dir, "live");
  return weigh(path.join(dir, "map.json"));
}

module.exports = { generate: buildLand };
if (require.main === module) {
  console.log(buildLand(process.argv[2]));
}
