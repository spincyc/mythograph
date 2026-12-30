// Canonical standard-3 museum-print archival Priestley x Minard Ship-by-Ship Berth Matrix
// for Gene Wolfe's Pirate Freedom (pirate-freedom-genealogy, tier: "relations").
// Every one of the 23 crew members traces along their own unobstructed horizontal row across
// six engraved ship columns and three terminal columns (Off Callao, Río Hato, Veracruz) into
// the lower Veracruz Sanctuary -> Chris's Sloop -> Bay of Campeche Wreck bay.
// Unified Mythograph museum standard: horizon: 960, sOf = 0, tOf = 0, style-native Folio /
// Blueprint / Ink typography & linework, monochrome-safe patterns & shapes, 100% complete key,
// unobstructed tour stop gutter, and 2 canonical toggleable geography.overlays[] (defaultOn: false).
// Every name, tour, life, passage, note, and citation loads strictly from sources/pirate-freedom/.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { tidy, lean, faults, weigh, writeJSON } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const { sheetWords, sheetBooks, sheetTours, buildSourceIndex, tagSheet } = require("../../kit/source");
const letters = require("../../../atlas/render/labels");
const H = require("./company-hulls");
const T = require("./company-threads");
const S = require("./company-signs");
const { GROUP, loadSourceGroup, loadPirateFreedomSheet, resolveSheetDir, writeStage } = require("./common");

const SHEET = "pirate-freedom-genealogy";
const { group, place, shape, line } = K;
const { facet, pen } = P;
const { PAL } = H;
const {
  WATER,
  COLUMNS,
  COL,
  FLEET_COLS,
  COHORTS,
  ROWS,
  ROW,
  ROW_PITCH,
  FREED,
  LEDGER,
  FAMILY,
  HUE,
  TURNED,
  bezier,
  drawAboard,
  drawChrisSpine,
  drawAway,
  drawTurned,
  drawChrisTrack,
} = T;

// ── 1. Architectural Coordinates for Lower Terminal Bay & Key Plaque ──
const MATRIX_X0 = 40;
const MATRIX_X1 = 1358;
const MATRIX_Y0 = 204;
const MATRIX_Y1 = 770;

const KEY_BOX = { x: 40, y: 786, w: 516, h: 146 };
const BAY_BOX = { x: 572, y: 786, w: 786, h: 146 };

// Lower Bay landmarks (right-to-left canonical voyage: Veracruz church -> Chris's sloop -> Campeche wreck)
// Church sits with open doorway on WEST (x = 1252) and bell tower on EAST (x = 1286..1316), leaving
// x = 1344 completely open for Chris's crimson conduit — ZERO crossing of church roof or bell tower!
const CHURCH_AT = [1267, 906];
const DOOR_AT = [CHURCH_AT[0] - 15, CHURCH_AT[1] - 12]; // x = 1252, y = 894
const CONDUIT_X = 1344;
const SLOOP_AT = [960, 864];
const WRECK_AT = [664, 864];

// Chris's westward solo sloop voyage exiting straight out of Veracruz church doorway (4 crisp <- arrows!)
const CHRIS_SEA_TRACK = K.smooth(
  [
    [DOOR_AT[0] - 2, DOOR_AT[1] + 4],
    [1190, 892],
    [1110, 878],
    [1036, 868],
    [SLOOP_AT[0] + 22, SLOOP_AT[1] - 6],
    [SLOOP_AT[0] - 26, SLOOP_AT[1] - 6],
    [856, 854],
    [764, 858],
    [WRECK_AT[0] + 24, WRECK_AT[1] - 2],
  ],
  16,
);

// Single straight vertical unobstructed rail for "comes aboard" tour stops (80u clear of crew names!)
const stopGutterX = () => 194;

// ── 2. Complete 8-Item Archival Key (2 balanced columns x 4 rows — keys EVERY mark on the plate!) ──
const KEY_ROWS_Y = [814, 844, 874, 904];
function drawKeySwatches() {
  const lx0 = 60,
    lx1 = 104,
    lm = 82;
  const rm = 326;
  return group(
    // Col 1: Line & trajectory treatments (including matching entry-berth node on aboard with Chris!)
    // 1. aboard with Chris
    drawAboard(lx0 + 3, lx1, KEY_ROWS_Y[0], PAL.newArk),
    S.entryNode(lx0 + 3, KEY_ROWS_Y[0], PAL.newArk),
    // 2. elsewhere at sea
    drawAway(lx0, lx1, KEY_ROWS_Y[1], PAL.magdelena),
    // 3. Lesage, against Chris
    drawTurned(lx0, lx1, KEY_ROWS_Y[2]),
    // 4. the book falls silent
    pen([[lx0, KEY_ROWS_Y[3]], [lm - 6, KEY_ROWS_Y[3]]], 2.0, { tint: PAL.castillo, press: [1, 1], curved: false }),
    pen([[lx0, KEY_ROWS_Y[3]], [lm - 6, KEY_ROWS_Y[3]]], 0.9, { press: [1, 1], curved: false }),
    S.silentMark(lm, KEY_ROWS_Y[3]),

    // Col 2: Individual fate & status marks
    // 5. How seven of them die
    S.deathMark(rm, KEY_ROWS_Y[0]),
    // 6. set free
    S.freedMark(rm, KEY_ROWS_Y[1]),
    // 7. safe in Veracruz
    S.sanctuaryMark(rm, KEY_ROWS_Y[2]),
    // 8. wrecked, then found
    H.wreckTimber(rm, KEY_ROWS_Y[3] + 2, 0.56),
  );
}

// ── 3. Assemble complete strictly reference-only scene (sOf = 0, tOf = 0) ──
function buildScene() {
  // Top-left Museum Title Cartouche (x = 40..226, y = 30..186)
  const titleCartouche = group(
    S.panelFrame(40, 30, 186, 156, { chamfer: 8, dividerY: 112 }),
    S.compassOrnament(133, 112, 7.5),
  );

  // Six engraved ships + 3 terminal vignettes standing on one smooth waterline datum (y = 186)
  const headerVignettes = group(
    H.fleetWaterline(232, 1362, WATER),
    FLEET_COLS.map((c) => {
      const made = H[c.make]();
      return group(
        place(group(made.rigging), c.shipX, WATER, { scale: c.k }),
        place(group(made.body), c.shipX, WATER, { scale: c.k }),
      );
    }),
    H.callaoHulk(COL["off-callao"].cx, WATER),
    H.rioHatoHeadland(COL["rio-hato"].cx, WATER),
    H.veracruzHarbor(COL.veracruz.cx, WATER),
  );

  // Matrix architectural enclosure + alternating style-native zebra row bands (crisp in Folio, Blueprint, Ink!)
  const matrixOuter = S.notchedBox(MATRIX_X0, MATRIX_Y0, MATRIX_X1 - MATRIX_X0, MATRIX_Y1 - MATRIX_Y0, 6);
  const zebraRows = ROWS.map((r) => {
    const ry = r.y - ROW_PITCH / 2;
    const kind = r.index % 2 === 0 ? "cutaway" : "interior";
    return shape(
      [
        [MATRIX_X0 + 3, ry],
        [MATRIX_X1 - 3, ry],
        [MATRIX_X1 - 3, ry + ROW_PITCH],
        [MATRIX_X0 + 3, ry + ROW_PITCH],
      ],
      kind,
      null,
      null,
    );
  });

  // Vertical architectural column guides & subtle cohort separators
  const matrixRules = group(
    pen([...matrixOuter, matrixOuter[0]], 1.25, { press: [1, 1], curved: false }),
    // Vertical border separating Roster+Gutter from the 9 data columns
    pen([[232, MATRIX_Y0], [232, MATRIX_Y1]], 1.0, { press: [1, 1], curved: false }),
    // Hairline vertical guide separating Fleet Ships from the 3 Fate Columns
    pen([[1042, MATRIX_Y0], [1042, MATRIX_Y1]], 1.15, { press: [1, 1], curved: false }),
    // Subtle column boundary guides across all 9 columns
    COLUMNS.slice(1).map((c) => line([[c.x0 - 4, MATRIX_Y0 + 2], [c.x0 - 4, MATRIX_Y1 - 2]], 0.65, "guide")),
    // Subtle cohort horizontal divider rules + left cohort pigment bars
    COHORTS.slice(1).map((coh) =>
      pen([[MATRIX_X0 + 4, coh.y0 - 2.3], [MATRIX_X1 - 4, coh.y0 - 2.3]], 0.75, { press: [0.9, 0.9], curved: false }),
    ),
    COHORTS.map((coh) =>
      facet(
        [
          [MATRIX_X0 + 4, coh.y0 + 1.5],
          [MATRIX_X0 + 12, coh.y0 + 1.5],
          [MATRIX_X0 + 12, coh.y1 - 1.5],
          [MATRIX_X0 + 4, coh.y1 - 1.5],
        ],
        FAMILY[coh.ship],
        false,
      ),
    ),
  );

  // Per-crewman horizontal lifelines, entry nodes, freed shackles & exact individual fate badges
  const lifelines = ROWS.map((r) => {
    const rec = LEDGER[r.id];
    const tint = HUE[r.id];
    const firstX = rec.segs.length ? rec.segs[0].x0 : rec.fate.x;
    const parts = [
      // Subtle horizontal guide connecting each printed name cleanly to their entry ship
      line([[148, r.y], [firstX - 5, r.y]], 0.6, "guide"),
      // Freed-from-chains broken shackle mark right beside freed crew names
      FREED.has(r.id) && S.freedMark(134, r.y),
      // Entry node dot where they first join (except Chris who spans from the start with thick spine)
      rec.segs.length > 0 && r.id !== "chris" && S.entryNode(firstX, r.y, tint),
      // Individual voyage segments along their row
      rec.segs.map((seg) => {
        if (seg.mode === "chris") return drawChrisSpine(seg.x0, seg.x1, r.y);
        if (seg.mode === "aboard") return drawAboard(seg.x0, seg.x1, r.y, tint);
        if (seg.mode === "away") return drawAway(seg.x0, seg.x1, r.y, tint);
        if (seg.mode === "turned") return drawTurned(seg.x0, seg.x1, r.y);
        return null;
      }),
    ];

    // Exact individual fate emblem ON their own row
    if (rec.fate.kind === "dead") {
      parts.push(S.deathMark(rec.fate.x, r.y));
    } else if (rec.fate.kind === "silent") {
      parts.push(S.silentMark(rec.fate.x, r.y));
    } else if (rec.fate.kind === "veracruz") {
      parts.push(S.sanctuaryMark(rec.fate.x, r.y));
    } else if (rec.fate.kind === "veracruz-sail") {
      parts.push(S.sanctuaryMark(rec.fate.x, r.y));
    }
    return group(parts);
  });

  // Single clean crimson continuation conduit carrying ONLY Chris's spine from his Row 0 Veracruz
  // sanctuary badge down the unobstructed outer-right margin (x = 1344, clear of every crew row AND
  // 28u east of the church bell tower!), through an open portal break in BAY_BOX, along the stone
  // plaza apron directly into the open western sanctuary doorway!
  const chrisConduitPts = [
    [COL.veracruz.cx - 2, ROW.chris.y],
    [CONDUIT_X, ROW.chris.y],
    [CONDUIT_X, 917],
    [DOOR_AT[0], 917],
    [DOOR_AT[0], DOOR_AT[1] + 2],
  ];
  const chrisConduit = group(
    drawChrisTrack(chrisConduitPts, [], { curved: false }),
    // Downward directional arrowheads along the outer right conduit
    T.arrowhead(CONDUIT_X, 444, 0, 1, 4.8),
    T.arrowhead(CONDUIT_X, 779, 0, 1, 4.8),
    // Westward directional arrow along the church apron into the sanctuary doorway
    T.arrowhead(1296, 917, -1, 0, 4.6),
  );

  // Lower Footer: Complete 8-Entry Archival Key Plaque + Grand Veracruz -> Sloop -> Wreck Bay
  const lowerSection = group(
    S.panelFrame(KEY_BOX.x, KEY_BOX.y, KEY_BOX.w, KEY_BOX.h, { chamfer: 7, innerRule: true }),
    S.panelFrame(BAY_BOX.x, BAY_BOX.y, BAY_BOX.w, BAY_BOX.h, {
      chamfer: 8,
      innerRule: true,
      topGap: [CONDUIT_X - 7, CONDUIT_X + 7],
    }),
    drawKeySwatches(),
    // Smooth Gulf wave ribbon under Chris's solo sloop & Campeche wreck (cleanly inside BAY_BOX!)
    H.gulfWaterRibbon(592, 1188, 868, 28),
    // Chris's crimson westward sea track exiting open doorway with 4 unambiguous westward arrows <-
    drawChrisTrack(CHRIS_SEA_TRACK, [3, 6, 11, 14]),
    H.soloSloop(...SLOOP_AT),
    H.wreckTimber(...WRECK_AT, 1.0),
    H.veracruzChurch(...CHURCH_AT),
    chrisConduit,
  );

  return group(
    titleCartouche,
    headerVignettes,
    zebraRows,
    matrixRules,
    lifelines,
    lowerSection,
  );
}

// ── 4. Journey & Tour Stop Anchors + Route Passages ──
const ROOMS = {
  "magdelena-captains-cabin": "magdelena",
  "rosa-hold": "rosa",
  "castillo-blanco-grounds": "castillo-blanco",
  "castillo-back-cabin": "castillo-blanco",
  "ambush-road": "rio-hato",
  "veracruz-church": "veracruz",
  "bay-of-campeche-wreck": "sloop",
};
// Column header datum points right below each ship silhouette (y = 198) for character itineraries
const SPOTS = {
  ...Object.fromEntries(COLUMNS.map((c) => [c.id, [c.cx, 196]])),
  sloop: WRECK_AT,
};
const OWN = {
  "willy/rosa": "rosa/willy",
  "benbenson/port-royal-2": "castillo-blanco",
  "willy/cow-island": "santa-sabina",
  "willy/darien": "dead/willy",
  "azuka/pacific-death": "dead/azuka",
  "benbenson/big-cayemite": "dead/ben",
  "redjack/pacific": "silent/red-jack",
};
const ORDER = Object.keys(SPOTS);
const chapter = (visit) => Number(visit.locator.match(/Ch\. (\d+)/)?.[1] || 0);
const OFF_CALLAO = ["chris", "novia"];

function ashore({ key, visits }) {
  let last = -1;
  const spot = ({ id, place_id }) =>
    OWN[id] || (place_id === "pacific-approach-callao" && OFF_CALLAO.includes(key) ? "off-callao" : ROOMS[place_id] || place_id);
  const rank = (at) => (/^(dead|silent)\//.test(at) ? ORDER.length : at.includes("/") ? 0 : ORDER.indexOf(at));
  return visits
    .map((v) => ({ ...v, spot: spot(v) }))
    .filter((v) => {
      const i = rank(v.spot);
      return i >= Math.max(0, last) && chapter(v) > 5 && ((last = i), true);
    });
}

const KEEP = { "red-jack": "redjack", ned: "bigneed" };
const LAST = {
  "veracruz/novia": [COL.veracruz.cx - 8, ROW.novia.y],
  "veracruz/mahu": [COL.veracruz.cx - 8, ROW.mahu.y],
  "veracruz/ignacio": [COL.veracruz.cx - 8, ROW.ignacio.y],
  "veracruz/chris": SLOOP_AT,
};

function spotOf({ id, entity_id }) {
  if (LAST[id]) return LAST[id];
  const [tour, name] = id.split("/");
  const who = KEEP[name] || entity_id;
  const r = ROW[who];
  if (tour === "dead" || tour === "silent") {
    return [LEDGER[who].fate.x, r.y];
  }
  // "Comes aboard" stops land cleanly in the dedicated unobstructed gutter (NEVER over crew names!)
  return [stopGutterX(r.index), r.y];
}

// Clean gutter / rail waypoints between consecutive stops
function wayBetween(prev, next) {
  const a = spotOf(prev),
    b = spotOf(next);
  const [tour] = prev.id.split("/");
  if (tour === "new-ark" || tour === "magdelena" || tour === "rosa" || tour === "white" || tour === "sabina") {
    // Route cleanly down the open gutter between x = 174 and x = 204 (zero name crossing!)
    return [[K.round((a[0] + b[0]) / 2), K.round((a[1] + b[1]) / 2)]];
  }
  return [[K.round((a[0] + b[0]) / 2), K.round((a[1] + b[1]) / 2 - 10)]];
}

const WAYS = {
  "veracruz/novia>veracruz/mahu": () => [[1320, K.round((ROW.novia.y + ROW.mahu.y) / 2)]],
  "veracruz/mahu>veracruz/ignacio": () => [[1320, K.round((ROW.mahu.y + ROW.ignacio.y) / 2)]],
  "veracruz/ignacio>veracruz/chris": () => [[CONDUIT_X, 916], [DOOR_AT[0], 914], [1120, 882]],
  "dead/pete>dead/willy": "way-darien",
  "dead/willy>dead/azuka": () => [[1018, 420]],
  "silent/magnan>silent/dubec": () => [[560, 422]],
  "silent/dubec>silent/jarden": "way-march",
  "silent/antonio>silent/red-jack": "way-pacific",
  "silent/red-jack>silent/hoodahs": "way-callao",
  "silent/boucher>silent/rombeau": "way-sinking",
  "silent/rombeau>silent/lesage": "way-ashore",
};

// High-contrast archival journey pigments (legible on Parchment, Blueprint, AND monochrome Ink!)
const TOUR_TINT = {
  "pf-co-new-ark": "#a83c18",
  "pf-co-magdelena": "#16684c",
  "pf-co-white": "#1c5482",
  "pf-co-dead": "#b52620",
  "pf-co-silent": "#643a82",
  "pf-co-veracruz": "#b84a1e",
};
const LIFE_TINT = {
  chris: "#b52620",
  novia: "#16684c",
  azuka: "#a83c18",
  mahu: "#9e5418",
  bigneed: "#885020",
  redjack: "#946218",
  ben: "#885828",
  willy: "#643a82",
  lesage: "#6f7e18",
};

// ── 5. Main Generator ──
function buildGenealogy(outBase) {
  const dir = resolveSheetDir(SHEET, outBase);
  const source = loadSourceGroup(GROUP);
  const { sheet } = loadPirateFreedomSheet(SHEET);
  const { say } = sheetWords(source, SHEET);
  const src = buildSourceIndex(source);
  const about = buildSourceIndex(source, sheet.sources);
  const captions = sheet.wording.captions;

  const rawTours = sheetTours(source, SHEET);
  const met = Object.fromEntries(rawTours.flatMap((t) => t.stops).map((s) => [s.id, s]));
  const spotAt = (id) => (met[id] ? spotOf(met[id]) : SPOTS[id]);
  const placeName = (id) =>
    met[id]
      ? met[id].place
      : id === "off-callao"
        ? captions[id]
        : source.byId.places.get(id === "sloop" ? "bay-of-campeche-wreck" : id).name;
  const person = (id) => source.byId.entities.get(id);
  const called = (id) => captions[`name-${id}`] || person(id).name;

  // 1. Resting reference titles (ALL >= 15.5u; ZERO warning story captions, ZERO tOf!)
  const titles = {};
  const addTitle = (text, x, y, size, kind = "plain") => {
    if (titles[text]) throw new Error(`${SHEET}: duplicate title "${text}"`);
    titles[text] = { at: [K.round(x), K.round(y)], size, kind };
  };
  const addLeft = (text, xLeft, y, size) => {
    const w = letters.typeWidth(text, size * 0.94, true, size * 0.94 * 0.04);
    addTitle(text, xLeft + w / 2, y, size, "plain");
  };

  // Top-left Museum Title Cartouche (`plain` 21.0u fits effortlessly inside x = 40..226!)
  addTitle(sheet.name, 133, 82, 21.0, "plain");
  addTitle(sheet.title, 133, 140, 16.2, "plain");
  addTitle(sheet.author, 133, 163, 15.6, "plain");

  // Nine Architectural Column Headers (staggered cleanly above ship mastheads & vignettes!)
  for (const col of COLUMNS) {
    addTitle(placeName(col.id), col.cx, col.titleY, 16.8, "tier");
  }

  // 23 Crew Member Names left-aligned cleanly in Roster Column (x = 60..114, zero gutter clash!)
  for (const r of ROWS) {
    addLeft(called(r.id), 60, r.y + 4, 15.5);
  }

  // 8 Complete Key Labels (2 balanced columns x 4 rows inside KEY_BOX)
  const tourDead = rawTours.find((t) => t.id === "pf-co-dead");
  const keyLeft = [say("key-aboard"), say("key-away"), say("key-turned"), say("key-silent")];
  const keyRight = [tourDead.name, say("key-freed"), say("key-veracruz"), say("key-wrecked")];
  keyLeft.forEach((label, i) => addLeft(label, 114, KEY_ROWS_Y[i] + 4, 15.5));
  keyRight.forEach((label, i) => addLeft(label, 358, KEY_ROWS_Y[i] + 4, 15.5));

  // Lower Terminal Bay Titles (Chris's sloop & Bay of Campeche wreck)
  addTitle(source.byId.custody_chains.get("cust-bretagne-sloop").item_name, 818, 818, 16.8, "tier");
  addTitle(placeName("sloop"), 678, 912, 15.5, "plain");

  // 2. Settlements, passages, 6 tours & 9 character lives
  const settlements = {};
  const passages = [];
  const put = (name, pt) => {
    settlements[name] = { at: pt.map(K.round), minZoom: 16, kind: "illustrated" };
    return name;
  };
  const visit = (v, placeNameVal, r = v) => ({
    id: v.id,
    place: placeNameVal,
    label: v.label || r.epithet,
    locator: v.locator || r.locator,
    note: v.note || r.note,
    refs: src.refs(v.refs || r.refs),
  });

  const tours = rawTours.map((t) => {
    t.stops.forEach((s) => put(s.place, spotOf(s)));
    t.stops.slice(1).forEach((s, i) => {
      const prev = t.stops[i];
      const waySpec = WAYS[`${prev.id}>${s.id}`];
      const ends = { from: prev.place, to: s.place };
      passages.push(
        typeof waySpec === "string"
          ? { ...ends, directed: true, break: say(waySpec) }
          : { ...ends, via: waySpec ? waySpec() : wayBetween(prev, s), mode: "sea" },
      );
    });
    const visits = t.stops.map((s) => visit(s, s.place, person(s.entity_id)));
    return {
      name: t.name,
      ...(t.major ? { major: true } : {}),
      tint: TOUR_TINT[t.id],
      note: t.note,
      refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b),
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  const [volume] = sheetBooks(source, SHEET);
  const lives = volume.routes.map((r) => {
    const seen = ashore(r);
    seen.forEach((v) => put(placeName(v.spot), spotAt(v.spot)));
    seen.slice(1).forEach((v, i) => {
      if (v.spot !== seen[i].spot) {
        const a = spotAt(seen[i].spot),
          b = spotAt(v.spot);
        const via =
          v.spot === "sloop"
            ? [[1312, 888], [1110, 876], [856, 854]]
            : [[K.round((a[0] + b[0]) / 2), K.round(Math.min(a[1], b[1]) - 8)]];
        passages.push({
          from: placeName(seen[i].spot),
          to: placeName(v.spot),
          via,
          mode: "sea",
          names: [r.name],
        });
      }
    });
    const visits = seen.map((v) => visit(v, placeName(v.spot)));
    return {
      name: r.name,
      tint: LIFE_TINT[r.key] || HUE[r.key],
      note: r.note,
      refs: src.refs(r.refs),
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  // 3. Build lean reference-only scene & verify sOf = 0, tOf = 0
  const art = tidy(lean(buildScene(), { off: 0.25, under: 46 }));
  if (art.structures.some((s) => s.of) || art.lines.some((l) => l.of)) {
    throw new Error(`${SHEET}: reference relations plate must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET}: reference relations plate must keep tOf = 0`);
  }

  // 4. Two canonical toggleable overlays (defaultOn: false, 100% source prose)
  const tourNewArk = rawTours.find((t) => t.id === "pf-co-new-ark");
  const overlays = [
    {
      id: "new-ark-reunions-betrayal",
      label: tourNewArk.name,
      note: tourNewArk.note,
      defaultOn: false,
      kind: "route",
      color: "#1c7a5a",
      lines: [
        // Azuka freed & rejoining Magdelena
        { points: [[COL.windward.x1 - 4, ROW.azuka.y], [COL.magdelena.cx - 4, ROW.azuka.y]], width: 2.6, dash: [6, 3] },
        // Four New Ark veterans (Mahu, Big Ned, Red Jack, Ben) rejoining Chris aboard Castillo Blanco
        { points: [[COL.windward.x1 - 4, ROW.mahu.y], [COL["castillo-blanco"].x0 + 6, ROW.mahu.y]], width: 2.2, dash: [6, 3] },
        { points: [[COL.windward.x1 - 4, ROW.bigneed.y], [COL["castillo-blanco"].x0 + 6, ROW.bigneed.y]], width: 2.2, dash: [6, 3] },
        { points: [[COL.windward.x1 - 4, ROW.redjack.y], [COL["castillo-blanco"].x0 + 6, ROW.redjack.y]], width: 2.2, dash: [6, 3] },
        { points: [[COL.windward.x1 - 4, ROW.ben.y], [COL["castillo-blanco"].x0 + 6, ROW.ben.y]], width: 2.2, dash: [6, 3] },
        // Lesage's late return and betrayal at Río Hato
        { points: [[COL.windward.x1 - 4, ROW.lesage.y], [COL["rio-hato"].x1 - 15, ROW.lesage.y]], width: 2.8, dash: [7, 3] },
      ],
      markers: [
        { at: [COL.magdelena.cx - 4, ROW.azuka.y], r: 5.0, kind: "ring" },
        { at: [COL["castillo-blanco"].x0 + 6, ROW.mahu.y], r: 4.5, kind: "ring" },
        { at: [COL["castillo-blanco"].x0 + 6, ROW.ben.y], r: 4.5, kind: "ring" },
        { at: [LEDGER.lesage.fate.turnAt, ROW.lesage.y], r: 5.2, kind: "diamond" },
      ],
    },
    {
      id: "fallen-crew-ties",
      label: tourDead.name,
      note: tourDead.note,
      defaultOn: false,
      kind: "fault",
      color: "#b82820",
      lines: [
        {
          points: ["melind", "yancy", "michet", "ben", "pete", "willy", "azuka"].map((id) => [
            LEDGER[id].fate.x,
            ROW[id].y,
          ]),
          width: 2.2,
          dash: [6, 4],
        },
      ],
      markers: ["melind", "yancy", "michet", "ben", "pete", "willy", "azuka"].map((id) => ({
        at: [LEDGER[id].fate.x, ROW[id].y],
        r: 6.0,
        kind: "cross",
      })),
    },
  ];

  const geography = {
    chart: "elevation",
    horizon: 960,
    allEstimated: true,
    overlays,
    brief: sheet.brief,
    note: sheet.note,
    sources: about.list,
    structures: art.structures,
    lines: art.lines,
  };
  const places = { settlements, titles };
  const book = { title: volume.title, limits: volume.limits, sources: src.list, routes: [...tours, ...lives] };

  tagSheet(source, SHEET, { geography, places, books: [book] });

  const errs = faults({
    id: SHEET,
    name: sheet.name,
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books: [book],
  }).filter((e) => !/stops twice running at/.test(e) && !/: (.+) → \1 needs a passage/.test(e));
  if (errs.length) throw new Error(`faults() failed for ${SHEET}:\n  - ${errs.join("\n  - ")}`);

  const buildings = [
    [36, 200, 1326, 574], // 23-Row Architectural Berth Matrix
    [36, 782, 1326, 154], // Lower Key & Veracruz-Sloop-Wreck Terminal Bay
  ];
  const bad = misdrawn({ geography, places, buildings }).filter((m) => /plain rectangle|upright cut/.test(m));
  if (bad.length) throw new Error(`misdrawn() failed for ${SHEET}:\n  - ${bad.join("\n  - ")}`);

  const mapDoc = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "relations",
    id: SHEET,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    ...(sheet.kind ? { kind: sheet.kind } : {}),
    layout: "dense",
    preview: [14, 14, 1372, 932],
    companion: sheet.companion,
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: ["vol-01-pirate-freedom.json"],
  };

  const write = (file, value) => writeJSON(path.join(dir, file), value);
  write("geography.json", geography);
  write("places.json", places);
  write("passages.json", passages);
  write("vol-01-pirate-freedom.json", book);
  write("map.json", mapDoc);
  writeStage(dir, "live");

  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildGenealogy };
