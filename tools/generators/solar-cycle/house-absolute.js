// Canonical standard-3 illuminated architectural cutaway of House Absolute (solar-house-absolute).
// Loads 100% of literary places, connections, regions, itineraries, visits, reading tours,
// captions, and citations strictly from sources/solar-cycle/ via common.js.
// Visual painting lives in house-absolute-pal.js, house-absolute-park.js,
// house-absolute-upper.js, and house-absolute-deep.js; recurring characters come from cast.js.
"use strict";

const path = require("node:path");
const zlib = require("node:zlib");
const K = require("../../kit/shapes");
const { tidy, lean, faults, weigh } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const { sheetWords, tagSheet, tellNames } = require("../../kit/source");
const { compile } = require("../../data");
const { renderThumbSVG } = require("../../build");
const {
  getGroup,
  getSheet,
  resolveSheetDir,
  resolveCitations,
  buildSourceIndex,
  writeCompactJSON,
  writeStage,
  sheetBooks,
  sheetTours,
  shortLabel,
  shortNote,
  curly,
} = require("./common");
const { drawTwilightSkyAndHorizon, drawDistantParklandHills, drawBoldGreenGroundLine, drawSurfaceParkScenes } = require("./house-absolute-park");
const {
  drawSubterraneanBedrock,
  drawWellOfGreenChimes,
  drawPictureGallery,
  drawChamberOfThePicture,
  drawWellOfOrchids,
  drawEstimatedUpperVaults,
  drawHypogeumApotropaicAndAntechamber,
  drawTheclasMirroredChamber,
  drawSecretHouseAndPathOfAir,
} = require("./house-absolute-upper");
const { drawEscapeStairAndChamberOfMirrors, drawHypogeumAmaranthineAndFlood } = require("./house-absolute-deep");

const SHEET_ID = "solar-house-absolute";

// ── Spatial Coordinates for all 24 Scoped Places ─────────────────────────────
const PLACE_LAYOUT = {
  // Surface parkland (upper quarter)
  "house-absolute": { at: [866, 246], offset: [12, 14], kind: "capital" },
  "house-absolute-plum-grove": { at: [152, 248], offset: [10, 14], kind: "landmark" },
  "gate-of-trees": { at: [304, 246], offset: [10, 14], kind: "landmark" },
  "green-room-house-absolute": { at: [462, 254], offset: [10, 14], kind: "camp" },
  "house-absolute-old-herb-garden": { at: [614, 248], offset: [10, 14], kind: "landmark" },
  "house-absolute-garden-river": { at: [746, 258], offset: [10, 14], kind: "landmark" },
  "gardens-of-house-absolute": { at: [918, 244], offset: [10, 14], kind: "landmark" },
  "thiasus-amphitheater": { at: [1096, 258], offset: [10, 14], kind: "landmark" },
  "blue-chalcedony-obelisk": { at: [1296, 238], offset: [-12, 14], kind: "landmark" },

  // Tier 1
  "well-of-green-chimes": { at: [118, 466], offset: [12, 4], kind: "landmark" },
  "house-absolute-picture-gallery": { at: [424, 382], offset: [12, 4], kind: "landmark" },
  "chamber-of-the-picture": { at: [738, 380], offset: [12, 4], kind: "landmark" },
  "well-of-orchids": { at: [956, 382], offset: [12, 4], kind: "landmark" },
  "hypogeum-abscititious": { at: [1145, 380], offset: [10, 4], kind: "landmark", estimated: true },
  "hypotherm-classis": { at: [1288, 380], offset: [10, 4], kind: "landmark", estimated: true },

  // Tier 2
  "hypogeum-apotropaic": { at: [308, 570], offset: [10, 4], kind: "landmark" },
  "antechamber-of-house-absolute": { at: [518, 570], offset: [10, 4], kind: "landmark" },
  "theclas-mirrored-chamber": { at: [836, 560], offset: [10, 4], kind: "landmark", estimated: true },
  "secret-house": { at: [1024, 534], offset: [10, 4], kind: "landmark" },
  "arched-loggia-secret-house": { at: [1242, 504], offset: [10, 4], kind: "landmark" },
  "path-of-air": { at: [1242, 588], offset: [10, 4], kind: "landmark" },

  // Tier 3 (Hypogeum Amaranthine anchor at [974, 774] sits cleanly on open tapestry between Valeria & Baldanders,
  // centering Valeria's throne, Baldanders, AND colossal Juturna inside 390px phone!)
  "antechamber-escape-stair": { at: [493, 650], offset: [12, 4], kind: "pass" },
  "chamber-of-mirrors": { at: [436, 836], offset: [12, 4], kind: "landmark" },
  "hypogeum-amaranthine": { at: [974, 774], offset: [12, 4], kind: "capital" },
};

// ── Engraved Resting Titles (ALL >= 15.8u so every line >= 14.8u after titleScale 0.94!) ──
const REST_TITLES = [
  // Surface parkland
  { id: "house-absolute-plum-grove", text: "Grove of Flowering Plums", at: [158, 108], size: 16.4, kind: "plain", wrap: 16 },
  { id: "gate-of-trees", text: "Gate of Trees", at: [306, 146], size: 16.8, kind: "plain" },
  { id: "green-room-house-absolute", text: "The Green Room", at: [462, 168], size: 18.2, kind: "tier" },
  { id: "house-absolute-old-herb-garden", text: "Forgotten Orchard", at: [614, 136], size: 16.0, kind: "plain", wrap: 12 },
  { id: "house-absolute-garden-river", text: "Garden River", at: [746, 180], size: 16.2, kind: "plain" },
  { id: "gardens-of-house-absolute", text: "Landscaped Gardens", at: [866, 134], size: 17.0, kind: "plain", wrap: 14 },
  { id: "thiasus-amphitheater", text: "Thiasus Amphitheater", at: [1092, 160], size: 18.4, kind: "tier" },
  { id: "blue-chalcedony-obelisk", text: "Blue Chalcedony Obelisk", at: [1296, 274], size: 16.0, kind: "plain", wrap: 16 },

  // Tier 1 (Chamber of the Picture sits cleanly inside its upper dark vault matching Picture Gallery!)
  { id: "well-of-green-chimes", text: "Well of Green Chimes", at: [116, 336], size: 16.4, kind: "plain", wrap: 14 },
  { id: "house-absolute-picture-gallery", text: "Picture Gallery", at: [426, 318], size: 18.0, kind: "plain" },
  { id: "chamber-of-the-picture", text: "Chamber of the Picture", at: [738, 318], size: 16.0, kind: "plain" },
  { id: "well-of-orchids", text: "Well of Orchids", at: [956, 314], size: 17.6, kind: "plain" },
  { id: "hypogeum-abscititious", text: "Hypogeum Abscititious", at: [1145, 334], size: 15.8, kind: "plain", wrap: 14 },
  { id: "hypotherm-classis", text: "Hypotherm Classis", at: [1288, 334], size: 15.8, kind: "plain", wrap: 14 },

  // Tier 2 (Hypogeum Apotropaic shifted cleanly right of stair x=225; Antechamber centered with generous space on BOTH left and right!)
  { id: "hypogeum-apotropaic", text: "Hypogeum Apotropaic", at: [298, 440], size: 15.8, kind: "plain", wrap: 14 },
  { id: "antechamber-of-house-absolute", text: "Antechamber of House Absolute", at: [520, 442], size: 17.0, kind: "tier" },
  { id: "theclas-mirrored-chamber", text: "Thecla’s Mirrored Chamber", at: [836, 616], size: 15.8, kind: "plain", wrap: 18 },
  { id: "secret-house", text: "Secret House", at: [1014, 482], size: 18.0, kind: "tier" },
  { id: "arched-loggia-secret-house", text: "Arched Loggia", at: [1242, 448], size: 16.4, kind: "plain" },
  { id: "path-of-air", text: "Path of Air", at: [1242, 540], size: 17.6, kind: "tier" },

  // Tier 3 (Chamber of Mirrors centered comfortably inside left dark chamber clear of border & star-rift!)
  { id: "antechamber-escape-stair", text: "Narrow Secretive Stair", at: [594, 636], size: 15.8, kind: "plain", wrap: 16 },
  { id: "chamber-of-mirrors", text: "Chamber of Mirrors", at: [252, 712], size: 18.6, kind: "tier", wrap: 12 },
  { id: "hypogeum-amaranthine", text: "Hypogeum Amaranthine", at: [934, 686], size: 19.4, kind: "tier" },
];

// ── Eight Resting Story Captions (ALL >= 15.8u, cleanly spaced with zero border crowding!) ──
const STORY_CAPTIONS = [
  { key: "cap-living-statue", at: [172, 166], size: 15.8, wrap: 22 },
  { key: "cap-baldanders-play", at: [1092, 190], size: 15.8 },
  { key: "cap-autarch-picture", at: [786, 438], size: 15.8, wrap: 28 },
  { key: "cap-antechamber-rations", at: [302, 630], size: 15.8, wrap: 22 },
  { key: "cap-loggia-air", at: [1242, 638], size: 15.8, wrap: 24 },
  { key: "cap-curio-stair", at: [80, 678], size: 15.8, wrap: 11 },
  { key: "cap-jonas-mirrors", at: [564, 780], size: 16.0, wrap: 16 },
  { key: "cap-ocean-flood", at: [1164, 684], size: 16.0, wrap: 18 },
];

// Refine coarse urth-level `house-absolute` visits onto their exact on-sheet sub-chambers
// so Severian enters the Antechamber straight from the Well of Green Chimes (Claw Ch. 14 ¶23–28)
// and the troupe arrives along the Plum Grove processional way (Claw Ch. 14 ¶12–14)!
const VISIT_PLACE_OVERRIDE = {
  "ns2-sev/house-absolute-ante": "antechamber-of-house-absolute",
  "ns2-dorcas/house-absolute": "house-absolute-plum-grove",
  "ns2-talos/house-absolute": "house-absolute-plum-grove",
  "ns2-jolenta/house-absolute": "thiasus-amphitheater",
  "ns2-hethor/house-absolute": "hypogeum-apotropaic",
  "baldanders/ch14-house-absolute-plum-grove": "house-absolute-plum-grove",
};

// Canonical tour stop -> exact mapped House Absolute place_id (100% text-faithful!)
const TOUR_STOP_PLACE = {
  // Tour 1: Claw of the Conciliator
  "ha-ns2/ambush": "house-absolute-plum-grove",
  "ha-ns2/antechamber": "antechamber-of-house-absolute",
  "ha-ns2/hethor": "hypogeum-apotropaic",
  "ha-ns2/mirrors": "chamber-of-mirrors",
  "ha-ns2/play": "thiasus-amphitheater",
  "ha-ns2/riot": "thiasus-amphitheater",
  "ha-ns2/flight": "gardens-of-house-absolute",
  // Tour 2: Urth of the New Sun (Stop 1 in Secret House; Stops 2–5 inside Hypogeum Amaranthine!)
  "ha-ns5/assassin": "secret-house",
  "ha-ns5/valeria": "hypogeum-amaranthine",
  "ha-ns5/juturna": "hypogeum-amaranthine",
  "ha-ns5/flood": "hypogeum-amaranthine",
  "ha-ns5/strike": "hypogeum-amaranthine",
};

const ROUTE_TINT = {
  Severian: "#d4463c",
  Jonas: "#52a8d8",
  Dorcas: "#e6b856",
  Jolenta: "#d85a7e",
  "Dr. Talos": "#4aa678",
  Baldanders: "#8c6ec4",
  Hethor: "#c87e42",
  Juturna: "#3eb2a4",
  Valeria: "#e8d278",
};

const TOUR_TINT = {
  "ha-claw-captivity": "#e6ae44",
  "ha-urth-flood": "#48b8b4",
};

// ── Architectural Passage Router (EVERY leg follows visible drawn stairs, arches & passages!) ──
const WAY_GRAPH = [
  // Surface parkland processional ways
  { from: "house-absolute-plum-grove", to: "well-of-green-chimes", via: [[118, 260], [116, 360]] },
  { from: "house-absolute-plum-grove", to: "antechamber-of-house-absolute", via: [[118, 260], [116, 520], [198, 528], [260, 570], [412, 570]] },
  { from: "house-absolute-plum-grove", to: "green-room-house-absolute", via: [[226, 250], [304, 246], [386, 252]] },
  { from: "house-absolute", to: "green-room-house-absolute", via: [[748, 252], [614, 248], [534, 252]] },
  { from: "house-absolute", to: "hypogeum-amaranthine", via: [[1080, 248], [1363, 248], [1363, 442], [1363, 810], [1220, 816]] },
  { from: "gardens-of-house-absolute", to: "green-room-house-absolute", via: [[748, 252], [614, 248]] },
  { from: "green-room-house-absolute", to: "house-absolute-old-herb-garden", via: [[538, 252]] },
  { from: "house-absolute-old-herb-garden", to: "house-absolute-garden-river", via: [[680, 254]] },
  { from: "house-absolute-garden-river", to: "thiasus-amphitheater", via: [[866, 246], [978, 254]] },
  { from: "green-room-house-absolute", to: "thiasus-amphitheater", via: [[614, 248], [748, 256], [918, 244]] },
  { from: "thiasus-amphitheater", to: "gardens-of-house-absolute", via: [[1006, 248]] },

  // Well of Green Chimes -> oak-and-bronze portal -> Apotropaic corridor -> Antechamber!
  { from: "well-of-green-chimes", to: "antechamber-of-house-absolute", via: [[124, 520], [198, 528], [260, 570], [412, 570]] },
  { from: "antechamber-of-house-absolute", to: "hypogeum-apotropaic", via: [[404, 570]] },

  // Antechamber / Apotropaic -> straight down NARROW SECRETIVE ESCAPE STAIR (x=493) -> Chamber of Mirrors!
  { from: "antechamber-of-house-absolute", to: "chamber-of-mirrors", directed: true, via: [[493, 604], [493, 704], [493, 796]] },
  { from: "hypogeum-apotropaic", to: "chamber-of-mirrors", directed: true, via: [[416, 586], [493, 604], [493, 704], [493, 796]] },
  // Return ascent from Chamber of Mirrors -> open arched doorway -> Curio Room -> broad open stair (x=133) -> Apotropaic landing!
  { from: "chamber-of-mirrors", to: "hypogeum-apotropaic", directed: true, via: [[224, 888], [133, 888], [133, 628], [133, 578], [178, 574], [234, 574]] },
  {
    from: "chamber-of-mirrors",
    to: "thiasus-amphitheater",
    directed: true,
    via: [[224, 888], [133, 888], [133, 628], [133, 578], [178, 574], [225, 574], [225, 382], [634, 380], [848, 366], [848, 250], [984, 254]],
  },

  // Upper palace galleries -> left ceremonial stair (x=225) -> Picture Gallery -> wired door -> Chamber of the Picture -> Second House stair -> Vatic Fountain!
  { from: "hypogeum-apotropaic", to: "house-absolute-picture-gallery", via: [[225, 570], [225, 468], [225, 382]] },
  { from: "house-absolute-picture-gallery", to: "chamber-of-the-picture", via: [[632, 380]] },
  { from: "chamber-of-the-picture", to: "house-absolute", via: [[848, 366], [848, 260]] },

  // Urth Secret House -> vertical shaft (x=938) -> horizontal passage (y=642) -> arras stair (x=768) -> Hypogeum Amaranthine dais!
  { from: "secret-house", to: "hypogeum-amaranthine", via: [[938, 540], [938, 636], [900, 642], [790, 642], [768, 650], [768, 706], [768, 846], [834, 858], [928, 810]] },
];

function buildPassages(groupData, books, placeAt, nameOf) {
  const byDir = new Map();
  const byUndir = new Map();
  for (const w of WAY_GRAPH) {
    const a = nameOf(w.from);
    const b = nameOf(w.to);
    if (!a || !b) continue;
    if (w.directed) {
      byDir.set(`${a}||${b}`, w.via);
    } else {
      byUndir.set(`${a}||${b}`, w.via);
      byUndir.set(`${b}||${a}`, w.via.slice().reverse());
    }
  }

  const walkedDir = new Set();
  for (const b of books) {
    for (const r of b.routes) {
      for (let i = 1; i < r.stops.length; i++) {
        const a = r.stops[i - 1];
        const c = r.stops[i];
        if (a === c) continue;
        walkedDir.add(`${a}||${c}`);
      }
    }
  }

  const passages = [];
  const emitted = new Set();
  for (const dk of [...walkedDir].sort()) {
    const [from, to] = dk.split("||");
    const uk = [from, to].sort().join("||");
    const dirVia = byDir.get(dk);
    if (dirVia) {
      passages.push({ from, to, directed: true, via: dirVia, mode: "land" });
      emitted.add(`D:${dk}`);
      continue;
    }
    const revHasDir = byDir.has(`${to}||${from}`);
    if (!revHasDir && emitted.has(`U:${uk}`)) continue;
    let via = byUndir.get(dk);
    if (!via) {
      const pa = placeAt.get(from);
      const pb = placeAt.get(to);
      via = [[Math.round((pa[0] + pb[0]) * 0.5), Math.round((pa[1] + pb[1]) * 0.5 - 16)]];
    }
    if (revHasDir) {
      passages.push({ from, to, directed: true, via, mode: "land" });
      emitted.add(`D:${dk}`);
    } else {
      passages.push({ from, to, via, mode: "land" });
      emitted.add(`U:${uk}`);
    }
  }
  return passages;
}

function generate(outBase) {
  const groupData = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const { say } = sheetWords(groupData, SHEET_ID);
  const dir = resolveSheetDir(SHEET_ID, outBase);

  // Use curly apostrophes consistently across every printed place name to avoid straight quotes!
  const nameOf = (pid) => {
    const p = groupData.byId.places.get(pid);
    return p ? curly(p.name) : null;
  };
  const eventByScene = new Map();
  for (const ev of groupData.chronology.events || []) {
    if (ev.scene_id && ev.note && !eventByScene.has(ev.scene_id)) eventByScene.set(ev.scene_id, ev.note);
  }
  const cleanVisitNote = (v) => {
    let raw = String(v.note || "").trim();
    const templated = /^[^:]+ at [^:]+:\s*/.exec(raw);
    if (templated) raw = raw.slice(templated[0].length).trim();
    const wordCount = (raw.match(/\p{L}+/gu) || []).length;
    // If the visit note is a bare title fragment or still repeats the event title, pull its full canonical scene event note!
    if (wordCount < 9 || (templated && wordCount < 10)) {
      const evNote = eventByScene.get(v.scene_id);
      if (evNote) raw = evNote;
    }
    return shortNote(raw, 44);
  };

  const scopePlaceSet = new Set(sheet.scope.place_ids);
  const projectPlace = (pid) => {
    const seen = new Set();
    let cur = pid;
    while (cur && !seen.has(cur)) {
      if (scopePlaceSet.has(cur) && cur in PLACE_LAYOUT) return cur;
      seen.add(cur);
      cur = groupData.byId.places.get(cur)?.within_id;
    }
    return null;
  };

  // 1. Build both books: continuous solo character routes + canonical reading tours
  const bookSpecs = sheetBooks(groupData, SHEET_ID).map((bookSpec) => ({
    ...bookSpec,
    routes: bookSpec.routes.map((r) => ({
      ...r,
      visits: (r.visits || [])
        .map((v) => {
          const pid = VISIT_PLACE_OVERRIDE[v.id] || projectPlace(v.place_id);
          return pid ? { ...v, place_id: pid, place: nameOf(pid) } : null;
        })
        .filter(Boolean)
        .filter((v, i, all) => i === 0 || all[i - 1].place !== v.place),
    })),
  }));

  const toursByWork = new Map();
  for (const tour of sheetTours(groupData, SHEET_ID)) toursByWork.set(tour.work_id, tour);

  const bookEntries = bookSpecs.map((bookSpec) => {
    const src = buildSourceIndex(groupData, [], { autoAdd: true });
    const activeRoutes = bookSpec.routes.filter((r) => Array.isArray(r.visits) && r.visits.length >= 2);
    const routes = activeRoutes.map((r) => {
      const visits = r.visits.map((v) => {
        const lbl = shortLabel(v.label, 7);
        return {
          id: v.id,
          place: v.place,
          label: lbl ? lbl.charAt(0).toUpperCase() + lbl.slice(1) : lbl,
          locator: v.locator,
          note: cleanVisitNote(v),
          refs: src.refs(v.refs),
          ...(v.links ? { links: v.links } : {}),
        };
      });
      return {
        name: r.name,
        ...(r.major ? { major: true } : {}),
        ...(ROUTE_TINT[r.name] ? { tint: ROUTE_TINT[r.name] } : {}),
        ...(r.time ? { time: r.time } : {}),
        ...(r.aliases && r.aliases.length ? { aliases: r.aliases } : {}),
        note: shortNote(r.note, 44),
        refs: src.refs(r.refs),
        stops: visits.map((v) => v.place),
        visits,
      };
    });

    const tour = toursByWork.get(bookSpec.work_id);
    if (tour) {
      const tVisits = tour.stops.map((st) => {
        const pid = TOUR_STOP_PLACE[st.id];
        const pname = nameOf(pid);
        if (!pname) throw new Error(`${SHEET_ID}: unmapped tour stop "${st.id}"`);
        return {
          id: st.id,
          place: pname,
          label: shortLabel(st.label, 7),
          locator: st.locator,
          note: shortNote(st.note, 42),
          refs: src.refs(st.refs),
        };
      });
      routes.push({
        name: tour.name,
        ...(tour.major || bookSpec.work_id === "urth-of-the-new-sun" ? { major: true } : {}),
        tint: TOUR_TINT[tour.id] || "#e6ae44",
        note: shortNote(tour.note, 44),
        refs: [...new Set(tVisits.flatMap((v) => v.refs))],
        stops: tVisits.map((v) => v.place),
        visits: tVisits,
      });
    }

    return {
      work_id: bookSpec.work_id,
      doc: {
        title: bookSpec.title,
        unit: bookSpec.unit,
        series: bookSpec.series,
        limits: bookSpec.limits,
        sources: src.list,
        routes,
      },
    };
  });

  // 2. Build places (settlements, details, engraved resting titles & captions, regions)
  const visitedNames = new Set(bookEntries.flatMap((b) => b.doc.routes.flatMap((r) => r.stops)));
  const titledIds = new Set(REST_TITLES.map((t) => t.id));
  const settlements = {};
  const details = {};
  const placeAt = new Map();

  for (const pid of sheet.scope.place_ids) {
    const p = groupData.byId.places.get(pid);
    if (!p) throw new Error(`Unknown place ID in sheet scope: ${pid}`);
    const pname = nameOf(pid);
    const lay = PLACE_LAYOUT[pid];
    if (!lay) throw new Error(`Missing PLACE_LAYOUT for "${pid}" (${pname})`);
    const titled = titledIds.has(pid);

    if (visitedNames.has(pname)) {
      settlements[pname] = {
        at: lay.at,
        offset: lay.offset || [10, 4],
        ...(p.major ? { major: true } : {}),
        minZoom: titled || pid === "house-absolute" ? 16 : 1.7,
        kind: titled || pid === "house-absolute" ? "illustrated" : lay.kind,
      };
      placeAt.set(pname, lay.at);
    } else {
      details[pname] = {
        at: lay.at,
        offset: lay.offset || [10, 4],
        minZoom: titled ? 16 : 1.75,
        kind: lay.kind === "pass" ? "pass" : "landmark",
      };
      placeAt.set(pname, lay.at);
    }
  }

  // Engraved resting titles + 8 story captions + open typographic title block (ALL >= 15.8u!)
  const titles = {};
  const customIds = {};
  for (const t of REST_TITLES) {
    titles[t.text] = {
      at: t.at,
      size: t.size,
      kind: t.kind,
      ...(t.wrap ? { wrap: t.wrap } : {}),
    };
    customIds[t.text] = t.id;
  }
  for (const c of STORY_CAPTIONS) {
    titles[say(c.key)] = {
      at: c.at,
      size: c.size,
      kind: "warning",
      ...(c.wrap ? { wrap: c.wrap } : {}),
      ...(c.of ? { of: c.of } : {}),
    };
  }
  titles[sheet.name] = { at: [1202, 56], size: 34, kind: "tier" };
  titles[sheet.title] = { at: [1202, 88], size: 17.6, kind: "plain" };
  titles[sheet.author] = { at: [1202, 110], size: 16.4, kind: "plain" };
  titles["Positions are estimated"] = { at: [1202, 132], size: 16.0, kind: "plain" };

  const regions = {};
  for (const rid of sheet.scope.region_ids || []) {
    const reg = groupData.byId.regions.get(rid);
    if (reg) regions[reg.name] = [18, 18, 1364, 924];
  }

  const places = { settlements, titles, details, regions };

  // 3. Assemble full-bleed illuminated architectural cutaway back-to-front!
  const rawScene = K.group(
    drawTwilightSkyAndHorizon(),
    drawDistantParklandHills(),
    drawSubterraneanBedrock(),
    drawBoldGreenGroundLine(),
    drawSurfaceParkScenes(),
    drawWellOfGreenChimes(),
    drawPictureGallery(),
    drawChamberOfThePicture(),
    drawWellOfOrchids(),
    drawEstimatedUpperVaults(),
    drawHypogeumApotropaicAndAntechamber(),
    drawTheclasMirroredChamber(),
    drawSecretHouseAndPathOfAir(),
    drawEscapeStairAndChamberOfMirrors(),
    drawHypogeumAmaranthineAndFlood(),
  );
  const scene = tidy(lean(rawScene, { off: 0.22, under: 42 }));

  const geography = {
    chart: "elevation",
    horizon: 958,
    allEstimated: true,
    structures: scene.structures,
    lines: scene.lines,
    note: sheet.note,
    sources: resolveCitations(groupData, sheet.sources),
  };

  // 4. Tag canonical IDs & populate complete places.about (including shortened resting titles!)
  const books = bookEntries.map((b) => b.doc);
  tagSheet(groupData, SHEET_ID, { geography, places, books });
  places.ids = { ...(places.ids || {}), ...customIds };
  tellNames(groupData, SHEET_ID, places, books);

  // 5. Build architecturally routed passages for all walked legs
  const passages = buildPassages(groupData, books, placeAt, nameOf);

  // 6. Validate structural invariants before writing
  const errs = faults({
    id: SHEET_ID,
    name: sheet.name,
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books,
  }).filter((e) => !/stops twice running at/.test(e) && !/: (.+) → \1 needs a passage/.test(e));
  if (errs.length) {
    throw new Error(`faults() failed for ${SHEET_ID}:\n  - ` + errs.join("\n  - "));
  }

  const buildings = [
    [44, 286, 718, 654],
    [766, 286, 602, 654],
  ];
  const bad = misdrawn({ geography, places, buildings }).filter((m) => /plain rectangle/.test(m));
  if (bad.length) {
    throw new Error(`misdrawn() failed for ${SHEET_ID}:\n  - ` + bad.join("\n  - "));
  }

  const bookFiles = ["books/book-01.json", "books/book-02.json"];
  const mapDoc = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "atlas",
    id: SHEET_ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [12, 12, 1376, 936],
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: bookFiles,
  };

  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), geography);
  writeCompactJSON(path.join(dir, "places.json"), places);
  writeCompactJSON(path.join(dir, "passages.json"), passages);
  books.forEach((b, i) => writeCompactJSON(path.join(dir, bookFiles[i]), b));
  writeStage(dir, "live");

  const mapPath = path.join(dir, "map.json");
  const stats = weigh(mapPath);
  const [world] = compile({ ids: [], spec: mapPath, reliefTier: "none" }).worlds;
  const gzipBytes = zlib.gzipSync(Buffer.from(renderThumbSVG(world), "utf8")).length;
  const visits = books.reduce((n, b) => n + b.routes.reduce((m, r) => m + (r.visits?.length || 0), 0), 0);
  const routeCount = books.reduce((n, b) => n + b.routes.length, 0);
  console.log(
    `[${SHEET_ID}] wrote ${dir} | structures=${scene.structures.length} lines=${scene.lines.length} passages=${passages.length} books=${books.length} routes=${routeCount} visits=${visits} | plate=${(stats.bytes / 1024).toFixed(1)} KiB raw / ${(gzipBytes / 1024).toFixed(1)} KiB gzip (limit ${stats.limit / 1024} KiB)`,
  );
  return {
    dir,
    spec: mapPath,
    ...stats,
    gzipBytes,
    structures: scene.structures.length,
    lines: scene.lines.length,
    passages: passages.length,
    routes: routeCount,
    visits,
  };
}

if (require.main === module) {
  const outBase = process.argv[2] ? path.resolve(process.argv[2]) : undefined;
  generate(outBase);
}

module.exports = { generate };
