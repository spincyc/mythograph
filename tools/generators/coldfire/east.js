// Canonical standard-3 archival museum-print coastal & subterranean cutaway for
// coldfire-east ("What the Water Shows").
// Renders cleanly in Mythograph's shared Folio (Parchment), Blueprint (Relief), and Ink styles
// with horizon: 960, strictly reference-only resting art (sOf = 0, tOf = 0, zero cartoon figures,
// zero baked story captions), honest vertical label hierarchy (coastal landmarks at the coast,
// sea labels ON the water, ONLY subterranean chasm/chamber below seabed), unified upper region
// typographic baseline (y=178), clean directed sea/coastal/shaft passages, two canonical toggleable
// geography.overlays[] (defaultOn: false), all 35 canonical places, both canonical regions, all
// 5 unbroken solo character itineraries plus all 3 curated reading tours loaded strictly from
// sources/coldfire/.
"use strict";

const path = require("node:path");
const { writeCutaway, misdrawn } = require("../../kit/sheets/cutaway");
const {
  loadSourceGroup,
  buildSourceIndex,
  sheetBooks,
  sheetTours,
  tagSheet,
  tellNames,
} = require("../../kit/source");
const { faults, weigh } = require("../../kit/write");
const { resolveSheetDir, writeStage } = require("./common");
const { scene } = require("./east-scene");
const { SHORE } = require("./east-water");

const SHEET = "coldfire-east";

// Coordinated archival route colors for the 5 solo itineraries and 3 reading tours.
const ROUTE_TINT = {
  "Damien Vryce": "#b52b26",
  "Gerald Tarrant": "#4b4b7a",
  "Hesseth": "#2a7d66",
  "Jenseny": "#8e4a8c",
  "Andir Toshida": "#b86a1e",
};
const TOUR_TINT = {
  "east-way": "#b87822",
  "east-masks": "#2b6e78",
  "east-back": "#a8362e",
};

// All 35 canonical Eastern & Southern Coast places from sources/coldfire/sheets/coldfire-east.json.
// Anchors sit strictly on navigable straits, harbor quays, coastal benches, mountain saddles,
// and chamber thresholds (NEVER mid-cliff, mid-sky, or atop sheer waterfall summits!).
const PLACE_LAYOUT = {
  // Stop 1 anchored cleanly IN the navigable strait water channel between the twin gate cliffs!
  "det-inland-sea-gate": { at: [69, SHORE + 16], name: "The gates of the inland sea", titled: true, kind: "port" },
  "inland-sea": { at: [156, SHORE + 18], name: "The inland sea", titled: true, kind: "port" },
  "matrias-sanctuary": { at: [256, SHORE - 80], name: "The Matria’s Sanctuary", offset: [0, -20], minZoom: 2.0, kind: "temple" },
  "guardian-mountain": { at: [346, 224], offset: [12, 4], minZoom: 2.0, kind: "landmark" },
  "mercia-cathedral": { at: [348, SHORE - 42], name: "The cathedral of Mercia", titled: true, kind: "temple" },
  mercia: { at: [348, SHORE - 6], titled: true, kind: "city" },
  "regents-manor": { at: [434, SHORE - 80], name: "The Regent’s Manor", offset: [0, -20], minZoom: 2.0, kind: "fortress" },
  // Penitencia zoom label sits cleanly over open harbor water below the quay (zero roof/pine overlap!)
  penitencia: { at: [518, SHORE + 12], offset: [0, 14], minZoom: 2.2, kind: "city" },
  // Protectorates coastal lowland hub on the eastern Protectorate road bench (eliminates Kierstaad cliff knots!)
  protectorates: { at: [734, SHORE - 16], titled: true, kind: "landmark" },
  "iseldas-house": { at: [576, 396], offset: [0, -16], minZoom: 2.6, tier: "detail", kind: "fort" },
  "kierstaad-protectorate": { at: [626, 356], name: "The Kierstaad Protectorate", offset: [0, -16], minZoom: 2.2, kind: "landmark" },
  "kierstaad-keep": { at: [652, 474], titled: true, kind: "fortress" },
  "grave-of-jenseny": { at: [716, SHORE - 16], name: "The grave", offset: [0, -16], minZoom: 2.2, kind: "landmark" },
  "jensenys-hiding-place": { at: [722, SHORE - 54], offset: [0, -14], minZoom: 2.4, kind: "landmark" },
  "massacred-village": { at: [762, SHORE - 14], name: "The dead village", offset: [0, -16], minZoom: 2.1, kind: "camp" },
  // Low mountain saddle pass into the Terata Valley (NOT on a jagged mountain peak!)
  "pass-to-the-terata-valley": { at: [798, 494], name: "The pass to the valley", offset: [0, -14], minZoom: 2.2, kind: "pass" },
  // Valley floor & boulder island shore (NOT floating in upper sky!)
  "valley-of-the-terata": { at: [834, SHORE - 26], name: "The valley of the Terata", titled: true, kind: "landmark" },
  "terata-island": { at: [864, SHORE - 18], name: "The island of the Terata", titled: true, kind: "landmark" },
  "camp-south-of-the-lake": { at: [894, SHORE - 26], name: "The camp south of the lake", offset: [0, -14], minZoom: 2.2, kind: "camp" },
  // Low coastal road shelf beside the waterfall foot (NOT climbing a 200-ft vertical waterfall!)
  "valley-of-the-southern-cities": { at: [936, SHORE - 32], name: "The valley of the southern cities", offset: [0, -16], minZoom: 2.2, kind: "landmark" },
  "matrias-house-in-esperanova": { at: [988, SHORE - 86], name: "The house of Esperanova’s Matria", offset: [0, -14], minZoom: 2.4, kind: "temple" },
  esperanova: { at: [1002, SHORE - 10], titled: true, kind: "city" },
  "sea-of-dreams": { at: [1068, SHORE + 18], name: "The Sea of Dreams", titled: true, kind: "port" },
  hellsport: { at: [1114, SHORE - 12], titled: true, kind: "port" },
  "road-south-to-the-wasting": { at: [1138, SHORE - 48], name: "The way south from Hellsport", offset: [0, -14], minZoom: 2.3, kind: "pass" },
  "the-wasting": { at: [1166, SHORE - 46], titled: true, kind: "landmark" },
  "granite-island-of-the-wasting": { at: [1196, SHORE - 54], name: "The granite island", offset: [0, -14], minZoom: 2.2, kind: "landmark" },
  // Anchored cleanly at the fallen white-trunk bridge across the Chasm lip
  "chasm-where-hesseth-fell": { at: [1222, SHORE - 46], name: "The chasm", titled: true, kind: "pass" },
  "second-granite-island": { at: [1245, SHORE - 52], name: "The haven", offset: [0, -14], minZoom: 2.3, kind: "landmark" },
  freeshore: { at: [1264, SHORE - 6], offset: [0, 16], minZoom: 2.2, kind: "port" },
  "det-black-lands-canyon": { at: [1278, SHORE - 10], name: "The river of the Black Lands", offset: [0, 18], minZoom: 2.3, kind: "port" },
  "black-lands": { at: [1298, SHORE - 42], offset: [0, -14], minZoom: 2.2, kind: "landmark" },
  // Ground vaulted hall entrance of the Crystal Palace (linked vertically via interior shaft to Roof & Vault!)
  "citadel-undying-prince": { at: [1338, SHORE - 34], name: "The crystal palace", titled: true, kind: "capital" },
  "crystal-roof": { at: [1346, 292], name: "The roof of the palace", offset: [-12, -10], minZoom: 2.2, kind: "landmark" },
  "vat-chamber": { at: [1334, 746], name: "The chamber underground", titled: true, kind: "landmark" },
};

// Canonical tour stop -> mapped Eastern Coast place_id (100% grounded in sources/coldfire/).
const TOUR_STOP_PLACE = {
  "way/harbor": "mercia",
  "way/fireworks": "mercia-cathedral",
  "way/maps": "regents-manor",
  "way/flight": "mercia",
  "way/village": "massacred-village",
  "way/pass": "pass-to-the-terata-valley",
  "way/valley": "valley-of-the-terata",
  "way/island": "terata-island",
  "way/ridge": "valley-of-the-southern-cities",
  "way/wharf": "esperanova",
  "way/sirens": "sea-of-dreams",
  "way/hellsport": "hellsport",
  "way/lava": "the-wasting",
  "way/chasm": "chasm-where-hesseth-fell",
  "way/river": "det-black-lands-canyon",
  "way/towers": "citadel-undying-prince",
  "masks/bait": "penitencia",
  "masks/keep": "kierstaad-keep",
  "masks/glass": "kierstaad-protectorate",
  "masks/dance": "terata-island",
  "masks/faith": "esperanova",
  "masks/matria": "matrias-house-in-esperanova",
  "masks/bones": "the-wasting",
  "masks/roots": "granite-island-of-the-wasting",
  "masks/tank": "vat-chamber",
  "back/bound": "citadel-undying-prince",
  "back/home": "freeshore",
  "back/vengeance": "protectorates",
  "back/grave": "grave-of-jenseny",
  "back/stake": "mercia-cathedral",
  "back/futures": "regents-manor",
};

// Two canonical zoomable region boxes matching sources/coldfire/sheets/coldfire-east.json.
const REGION_BOX = {
  "reg-mercia-terata": [18, 160, 1026, 510],
  "reg-wasting-black-lands": [1038, 148, 344, 676],
};

// Two canonical, text-evidenced toggleable overlays grounded strictly in sources/coldfire/
// (every label & note comes verbatim from sources/coldfire/ and defaults off at rest).
function buildOverlays(group) {
  const tidalFae = group.byId.systems_and_motifs.get("motif-fae-tidal");
  const seaOfDreams = group.byId.places.get("sea-of-dreams");
  const wasting = group.byId.places.get("the-wasting");
  const blackLands = group.byId.places.get("black-lands");

  return [
    {
      id: "tidal-fae-currents",
      label: `${tidalFae.name} · ${seaOfDreams.name}`,
      note: seaOfDreams.note,
      defaultOn: false,
      kind: "current",
      color: "#2b6782",
      polygons: [
        {
          points: [[1036, 446], [1102, 446], [1102, 676], [1036, 676]],
          opacity: 0.14,
          hatch: "diag",
        },
      ],
      lines: [
        {
          points: [
            [28, SHORE + 24], [156, SHORE + 36], [348, SHORE + 24], [518, SHORE + 32],
            [680, SHORE + 24], [864, SHORE + 34], [1002, SHORE + 26], [1068, SHORE + 58],
            [1142, SHORE + 28], [1274, SHORE + 42], [1368, SHORE + 30],
          ],
          width: 2.3,
          smooth: true,
        },
        {
          points: [
            [184, SHORE + 64], [386, SHORE + 68], [612, SHORE + 62], [848, SHORE + 72],
            [1048, SHORE + 86], [1068, SHORE + 112], [1100, SHORE + 80], [1282, SHORE + 72],
          ],
          width: 1.8,
          dash: [6, 3],
          smooth: true,
        },
      ],
      markers: [
        { at: [69, SHORE + 28], r: 4.4, kind: "current" },
        { at: [1068, SHORE + 58], r: 5.0, kind: "ring" },
        { at: [1278, SHORE + 42], r: 4.4, kind: "current" },
      ],
    },
    {
      id: "princes-land",
      label: `${wasting.name} · ${blackLands.name}`,
      note: wasting.note,
      defaultOn: false,
      kind: "zone",
      color: "#9c3224",
      polygons: [
        {
          points: [[1136, SHORE - 58], [1214, SHORE - 56], [1214, SHORE + 2], [1136, SHORE + 2]],
          opacity: 0.14,
          hatch: "diag",
        },
        {
          points: [[1278, SHORE - 56], [1382, SHORE - 56], [1382, 800], [1284, 800]],
          opacity: 0.12,
          hatch: "cross",
        },
      ],
      lines: [
        {
          points: [[1152, SHORE - 34], [1196, SHORE - 52], [1222, SHORE - 42], [1245, SHORE - 50], [1298, SHORE - 36], [1338, SHORE - 34]],
          width: 2.1,
          dash: [6, 3],
          smooth: true,
        },
        {
          points: [[1222, SHORE - 48], [1222, 780]],
          width: 2.0,
        },
        {
          points: [[1338, 298], [1338, SHORE - 34], [1334, 746]],
          width: 2.0,
          dash: [5, 3],
        },
      ],
      markers: [
        { at: [1196, SHORE - 56], r: 4.5, kind: "square" },
        { at: [1222, SHORE - 46], r: 4.8, kind: "diamond" },
        { at: [1245, SHORE - 54], r: 4.5, kind: "square" },
        { at: [1334, 746], r: 4.8, kind: "square" },
      ],
    },
  ];
}

// Compute clean, architecturally grounded directed coastal / sea / interior-shaft waypoints
// keyed strictly by canonical place_id pairs (zero multi-word prose literals in code!).
const SEA_PLACE_IDS = new Set([
  "det-inland-sea-gate",
  "inland-sea",
  "sea-of-dreams",
  "freeshore",
  "hellsport",
]);

function directedVia(fromId, toId, ptA, ptB) {
  const [ax, ay] = ptA;
  const [bx, by] = ptB;
  const mx = Math.round((ax + bx) * 0.5);
  const key = `${fromId}>${toId}`;

  // 1. Exact Crystal Palace vertical spire shaft & subterranean vault transitions (ZERO spire-slashing!)
  if (key === "citadel-undying-prince>crystal-roof") return [[1338, 412], [1338, 336]];
  if (key === "crystal-roof>citadel-undying-prince") return [[1346, 336], [1346, 412]];
  if (key === "crystal-roof>freeshore") return [[1338, 376], [1338, SHORE - 26], [1302, SHORE - 8]];
  if (key === "citadel-undying-prince>vat-chamber") return [[1334, SHORE + 28], [1334, 650]];
  if (key === "vat-chamber>citadel-undying-prince") return [[1342, 650], [1342, SHORE + 28]];
  if (fromId === "vat-chamber" || toId === "vat-chamber") {
    return [[1334, 672], [Math.round(bx), 672]];
  }
  if (key === "det-black-lands-canyon>citadel-undying-prince") return [[1308, SHORE - 14]];
  if (key === "black-lands>citadel-undying-prince" || key === "citadel-undying-prince>black-lands") {
    return [[1318, SHORE - 34]];
  }
  if (key === "citadel-undying-prince>freeshore") return [[1302, SHORE - 10]];

  // 2. Clean open-water Strait & Inland Sea entry (Stop 1 -> Stop 2 -> Mercia harbor)
  if (key === "det-inland-sea-gate>inland-sea") return [[112, SHORE + 18]];
  if (key === "inland-sea>mercia") return [[246, SHORE + 16]];

  // 3. Separated Mercia waterfront terrace legs (ZERO spire-piercing!)
  if (key === "mercia>regents-manor") return [[396, SHORE - 14], [430, SHORE - 42]];
  if (key === "regents-manor>mercia-cathedral") return [[392, SHORE - 54]];
  if (key === "mercia-cathedral>regents-manor") return [[392, SHORE - 36]];
  if (key === "regents-manor>mercia") return [[392, SHORE - 24]];
  if (key === "mercia>mercia-cathedral") return [[340, SHORE - 24]];
  if (key === "mercia-cathedral>mercia") return [[356, SHORE - 24]];

  // 4. Clean coastal road skirt from Mercia/Regent's Manor along foot of Kierstaad Cliff
  // to the eastern Protectorate coastal valley (NEVER climbing over cliffs or knotting!)
  if (key === "regents-manor>protectorates") {
    return [[492, SHORE - 12], [608, SHORE - 6], [696, SHORE - 10]];
  }
  if (key === "mercia>protectorates") {
    return [[488, SHORE - 6], [612, SHORE - 4], [700, SHORE - 8]];
  }

  // 5. Separated parallel directed lanes inside the Protectorates -> Dead Village -> Pass -> Terata Valley
  if (key === "protectorates>massacred-village") return [[748, SHORE - 22]];
  if (key === "massacred-village>protectorates") return [[748, SHORE - 8]];
  if (key === "protectorates>pass-to-the-terata-valley") return [[768, SHORE - 38]];
  if (key === "pass-to-the-terata-valley>protectorates") return [[766, SHORE - 26]];
  if (key === "protectorates>valley-of-the-terata") return [[796, SHORE - 12]];
  if (key === "pass-to-the-terata-valley>valley-of-the-terata") return [[816, 510]];

  // 6. Smooth valley floor & low coastal saddle road through Terata -> Esperanova (ZERO peak/waterfall climbing!)
  if (key === "valley-of-the-terata>terata-island") return [[849, SHORE - 24]];
  if (key === "terata-island>camp-south-of-the-lake") return [[879, SHORE - 24]];
  if (key === "camp-south-of-the-lake>valley-of-the-southern-cities") return [[916, SHORE - 28]];
  if (key === "valley-of-the-southern-cities>esperanova") return [[968, SHORE - 14]];

  // 7. Sea of Dreams coastal strait crossing (Esperanova -> Sea of Dreams -> Hellsport)
  if (key === "esperanova>sea-of-dreams") return [[1034, SHORE + 16]];
  if (key === "sea-of-dreams>hellsport") return [[1094, SHORE + 14]];

  // 8. Hellsport -> Wasting -> Granite Island -> Chasm bridge -> Haven -> Black Lands river mouth
  if (key === "hellsport>road-south-to-the-wasting") return [[1126, SHORE - 34]];
  if (key === "road-south-to-the-wasting>the-wasting") return [[1152, SHORE - 48]];
  if (key === "the-wasting>granite-island-of-the-wasting") return [[1181, SHORE - 54]];
  if (key === "granite-island-of-the-wasting>chasm-where-hesseth-fell") return [[1209, SHORE - 54]];
  if (key === "chasm-where-hesseth-fell>second-granite-island") return [[1234, SHORE - 52]];
  if (key === "second-granite-island>det-black-lands-canyon") return [[1262, SHORE - 26]];

  // 9. Clean lower coastal sea return lane (Freeshore -> Protectorates -> Grave -> Mercia)
  if (key === "freeshore>protectorates") {
    return [[1236, SHORE + 46], [998, SHORE + 52], [752, SHORE + 44]];
  }
  if (key === "protectorates>grave-of-jenseny") return [[725, SHORE - 22]];
  if (key === "grave-of-jenseny>mercia") return [[688, SHORE + 42], [534, SHORE + 44], [376, SHORE + 38]];

  // 10. Clean fallback for all remaining solo itineraries & curated reading tours
  const distX = Math.abs(bx - ax);
  const eastward = bx >= ax;
  if (distX > 320) {
    const seaY = eastward ? SHORE + 30 : SHORE + 48;
    return [[Math.round(ax), seaY], [mx, seaY + (eastward ? 6 : 8)], [Math.round(bx), seaY]];
  }
  if (distX < 90) {
    const arcY = Math.min(ay, by) - (eastward ? 14 : 6);
    return [[mx, Math.max(SHORE - 88, Math.round(arcY))]];
  }
  const corridorY = (SEA_PLACE_IDS.has(fromId) || SEA_PLACE_IDS.has(toId))
    ? (eastward ? SHORE + 20 : SHORE + 34)
    : (eastward ? SHORE - 12 : SHORE - 24);
  return [[Math.round(ax + (bx - ax) * 0.25), corridorY], [Math.round(ax + (bx - ax) * 0.75), corridorY]];
}

function inferMode(fromId, toId) {
  if (fromId === "sea-of-dreams" || toId === "sea-of-dreams" ||
      fromId === "inland-sea" || toId === "inland-sea" ||
      fromId === "det-inland-sea-gate" || toId === "det-inland-sea-gate" ||
      (fromId === "esperanova" && toId === "hellsport") ||
      (fromId === "hellsport" && toId === "esperanova") ||
      (fromId === "grave-of-jenseny" && toId === "mercia") ||
      (fromId === "freeshore" && toId !== "black-lands" && toId !== "citadel-undying-prince" && toId !== "crystal-roof") ||
      (toId === "freeshore" && fromId !== "black-lands" && fromId !== "citadel-undying-prince" && fromId !== "crystal-roof")) {
    return "sea";
  }
  if (fromId === "det-black-lands-canyon" || toId === "det-black-lands-canyon") return "river";
  return "land";
}

function buildEast(out) {
  const group = loadSourceGroup("coldfire");
  const sheet = group.sheets[SHEET];
  const dir = resolveSheetDir(SHEET, out);
  const scopeSet = new Set(sheet.scope.place_ids);

  const nameOf = (pid) => PLACE_LAYOUT[pid]?.name || group.byId.places.get(pid)?.name;

  // 1. Build Book 1: all 5 unbroken solo character routes + all 3 curated reading tours
  const src = buildSourceIndex(group, [], { autoAdd: true });
  const [bookSpec] = sheetBooks(group, SHEET);
  const routes = [];

  for (const r of bookSpec.routes) {
    const visits = r.visits
      .filter((v) => scopeSet.has(v.place_id))
      .map((v) => ({
        id: v.id,
        place: nameOf(v.place_id),
        label: v.label,
        locator: v.locator,
        note: v.note,
        refs: src.refs(v.refs || []),
        ...(v.links ? { links: v.links } : {}),
      }))
      .filter((v, i, all) => i === 0 || all[i - 1].place !== v.place);
    if (visits.length < 2) continue;
    routes.push({
      name: r.name,
      ...(r.major ? { major: true } : {}),
      ...(ROUTE_TINT[r.name] ? { tint: ROUTE_TINT[r.name] } : {}),
      ...(r.time ? { time: r.time } : {}),
      note: r.note,
      refs: src.refs(r.refs || []),
      stops: visits.map((v) => v.place),
      visits,
    });
  }

  for (const tour of sheetTours(group, SHEET)) {
    const visits = tour.stops.map((st) => {
      const pid = TOUR_STOP_PLACE[st.id];
      const rec = group.byId.events.get(st.event_id) || {};
      if (!pid || !scopeSet.has(pid)) throw new Error(`${SHEET}: unmapped tour stop "${st.id}"`);
      return {
        id: st.id,
        place: nameOf(pid),
        label: st.label || st.place,
        locator: st.locator || rec.locator,
        note: st.note || rec.note || rec.description,
        refs: src.refs(st.refs || rec.refs || []),
        ...(st.links ? { links: st.links } : {}),
      };
    });
    routes.push({
      name: tour.name,
      ...(tour.major ? { major: true } : {}),
      tint: TOUR_TINT[tour.id] || "#b87822",
      ...(tour.time ? { time: tour.time } : {}),
      note: tour.note,
      refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b),
      stops: visits.map((v) => v.place),
      visits,
    });
  }

  const books = [
    {
      title: bookSpec.title,
      series: bookSpec.series,
      limits: bookSpec.limits,
      sources: src.list,
      routes,
    },
  ];

  // 2. Build places (settlements, zoom-gated details, resting engraved titles >= 16.2u, and regions)
  const settlements = {};
  const details = {};
  const placeAt = new Map();
  const displayToId = new Map();

  for (const pid of sheet.scope.place_ids) {
    const lay = PLACE_LAYOUT[pid];
    if (!lay) throw new Error(`${SHEET}: missing PLACE_LAYOUT for "${pid}"`);
    const disp = nameOf(pid);
    placeAt.set(disp, lay.at);
    displayToId.set(disp, pid);
    if (lay.tier === "detail") {
      details[disp] = {
        at: lay.at,
        offset: lay.offset || [10, 4],
        kind: lay.kind || "landmark",
        minZoom: lay.minZoom ?? 2.2,
      };
    } else {
      settlements[disp] = {
        at: lay.at,
        offset: lay.offset || [10, 4],
        major: false,
        kind: lay.titled ? "illustrated" : lay.kind || "landmark",
        minZoom: lay.titled ? 16 : lay.minZoom ?? 2.0,
      };
    }
  }

  // Strictly reference-only engraved resting titles (ALL >= 16.2u, ZERO warning/story captions!):
  // - ONE crisp unified horizontal typographic baseline at y=178 for ALL SIX upper region headers!
  // - ALL coastal landmarks placed honestly right beside their coastal/surface architecture!
  // - BOTH sea labels placed honestly ON THE WATER inside the sea band!
  // - ONLY genuinely subterranean landmarks (The chasm, The chamber underground) below the seabed!
  const title = (x, y, size = 16.6, kind = "plain", more = {}) => ({ at: [x, y], size, kind, ...more });
  const titles = {
    // Unified horizontal museum typographic baseline across the upper third (y = 178)
    Mercia: title(342, 178, 20.5, "tier"),
    "The Protectorates": title(594, 178, 17.8, "tier"),
    "The valley of the Terata": title(804, 178, 16.8, "tier", { wrap: 13 }),
    Esperanova: title(978, 178, 17.6, "tier"),
    "The Wasting": title(1148, 178, 17.6, "tier"),
    "The crystal palace": title(1316, 178, 17.8, "tier", { wrap: 11 }),

    // Coastal & surface architectural landmarks cleanly beside their actual drawn landmarks
    "The gates of the inland sea": title(78, 266, 16.6, "plain", { wrap: 15 }),
    "The cathedral of Mercia": title(348, 326, 16.6, "plain", { wrap: 14 }),
    "Kierstaad’s keep": title(692, 236, 16.6, "plain", { wrap: 12 }),
    "The island of the Terata": title(860, 272, 16.6, "plain", { wrap: 13 }),
    Hellsport: title(1100, 376, 16.6, "plain"),

    // Sea labels cleanly ON THE WATER inside the uniform upper wave-hatched sea band (y = 548..620)
    "The inland sea": title(156, 594, 17.2, "sea"),
    "The Sea of Dreams": title(1068, 588, 16.8, "sea", { wrap: 10 }),

    // Genuinely subterranean geological & vaulted landmarks ONLY below the seabed (crisp white in Blueprint!)
    "The chasm": title(1206, 824, 16.6, "plain"),
    "The chamber underground": title(1322, 838, 16.6, "plain", { wrap: 12 }),

    // Engraved museum title plaque lines (upper-left open sky, x=36..418, y=28..146)
    [sheet.name]: title(227, 55, 22.0, "tier"),
    [sheet.title]: title(227, 92, 16.8, "plain"),
    [sheet.author]: title(227, 112, 16.5, "plain"),
    "Positions are estimated": title(227, 132, 16.2, "plain"),
  };

  const regions = {};
  for (const rid of sheet.scope.region_ids || []) {
    const reg = group.byId.regions.get(rid);
    if (!reg) throw new Error(`${SHEET}: unknown region "${rid}"`);
    regions[reg.name] = REGION_BOX[rid];
  }

  const places = { settlements, estimates: {}, details, titles, regions };

  // 3. Build clean directed passages for EVERY ordered walked leg across all 5 solo routes + 3 tours
  // (directed:true prevents outbound & return legs from overlapping or colliding!)
  const walkedDirected = new Map();
  for (const r of routes) {
    for (let i = 1; i < r.stops.length; i++) {
      const a = r.stops[i - 1], b = r.stops[i];
      if (a === b) continue;
      const key = `${a}>${b}`;
      if (!walkedDirected.has(key)) walkedDirected.set(key, [a, b]);
    }
  }
  const passages = [];
  for (const key of [...walkedDirected.keys()].sort()) {
    const [from, to] = walkedDirected.get(key);
    const fromId = displayToId.get(from);
    const toId = displayToId.get(to);
    passages.push({
      from,
      to,
      directed: true,
      via: directedVia(fromId, toId, placeAt.get(from), placeAt.get(to)),
      mode: inferMode(fromId, toId),
    });
  }

  // 4. Assemble clean museum-print architectural cutaway geography (horizon: 960, sOf = 0, tOf = 0)
  const art = scene();
  const geoSrc = buildSourceIndex(group, sheet.sources);
  const geography = {
    chart: "elevation",
    horizon: 960,
    note: sheet.note,
    allEstimated: true,
    overlays: buildOverlays(group),
    sources: geoSrc.list,
    structures: art.structures,
    lines: art.lines,
  };

  // Verify strict reference-only invariants
  if (geography.structures.some((s) => s.of) || geography.lines.some((l) => l.of)) {
    throw new Error(`${SHEET}: reference cutaway must keep sOf = 0`);
  }
  if (Object.values(places.titles).some((t) => t.of)) {
    throw new Error(`${SHEET}: reference cutaway must keep tOf = 0`);
  }

  tagSheet(group, SHEET, { geography, places, books });
  for (const pid of sheet.scope.place_ids) {
    const disp = nameOf(pid);
    if (disp !== group.byId.places.get(pid).name) (places.ids ||= {})[disp] ??= pid;
  }
  tellNames(group, SHEET, places, books);

  const map = {
    version: 1,
    id: SHEET,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    kind: sheet.kind,
    standard: 3,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: ["book-01.json"],
    tier: sheet.tier || "atlas",
  };

  const built = {
    id: SHEET,
    geography,
    places,
    passages,
    books: { "book-01.json": books[0] },
    map,
    buildings: [[12, 130, 1376, 680]],
    report: {
      places: Object.keys(settlements).length + Object.keys(details).length,
      elsewhere: [],
      unwalked: [],
      structures: geography.structures.length,
      bytes: JSON.stringify(geography).length,
    },
  };

  const wrong = [
    ...faults({ id: SHEET, name: sheet.name, note: geography.note, sources: geography.sources, geography, places, passages, books }),
    ...misdrawn(built),
  ];
  if (wrong.length) throw new Error(`${SHEET} was not built:\n  - ${wrong.join("\n  - ")}`);

  writeCutaway(dir, built, { draft: Boolean(out) });
  writeStage(dir, "live");
  return { dir, spec: path.join(dir, "map.json"), ...weigh(path.join(dir, "map.json")), report: built.report };
}

module.exports = { buildEast };

if (require.main === module) {
  const { report, ...size } = buildEast(process.argv[2] && path.resolve(process.argv[2]));
  console.log(`${SHEET}: ${(size.bytes / 1024).toFixed(0)} of ${(size.limit / 1024).toFixed(0)} KiB, ${report.places} places`);
}
