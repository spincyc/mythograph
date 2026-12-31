// The vertical section through the roof gardens and buried palace.
"use strict";

const path = require("node:path");
const zlib = require("node:zlib");
const K = require("../../kit/shapes");
const { SECRET } = require("./house-absolute-pal");
const { tidy, lean, faults, weigh } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const { loadGround, onSection } = require("../../kit/ground");
const { tagSheet, tellNames, sheetWords } = require("../../kit/source");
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
const {
  drawSkyAndCelestialEmblems,
  drawDistantParklandHills,
  drawSurfaceGroundLine,
  drawSurfaceParkLandmarks,
} = require("./house-absolute-park");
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
const {
  drawEscapeStairAndChamberOfMirrors,
  drawHypogeumAmaranthine,
} = require("./house-absolute-deep");

const SHEET_ID = "solar-house-absolute";

// The engraving uses a local grid. A column identifies a joint in the existing
// masonry or garden artwork. Its position on this plate comes from the ground.
// Each entry gives [column, depth, label horizontal offset, label baseline, size,
// optional wrap, optional tier lettering]. The two periods share the stage site.
const ENGRAVING = {
  "house-absolute": [866, 240],
  "house-absolute-plum-grove": [152, 248, 0, 150, 17.6, 16],
  "gate-of-trees": [304, 239, 0, 138, 17.6],
  "green-room-house-absolute": [462, 248, 0, 174, 18.2, 0, "tier"],
  "house-absolute-old-herb-garden": [614, 236, 0, 147, 17.2, 12],
  "house-absolute-garden-river": [746, 258, 0, 178, 17.6],
  "gardens-of-house-absolute": [918, 238, -382, 107, 17.6, 0, "tier"],
  "thiasus-amphitheater": [1096, 251, -76, 154, 18.4, 12, "tier"],
  "blue-chalcedony-obelisk": [1096, 194, 145, 155, 16.8, 24],

  "well-of-green-chimes": [118, 522, 5, 356, 16.6, 12],
  "house-absolute-picture-gallery": [424, 386, -10, 316, 18.0],
  "chamber-of-the-picture": [738, 380, 0, 316, 16.2],
  "well-of-orchids": [956, 382, 0, 312, 17.6],
  "hypogeum-abscititious": [1145, 380, 0, 336, 16.2, 14],
  "hypotherm-classis": [1288, 380, 0, 336, 16.2, 14],

  "hypogeum-apotropaic": [316, 570, -26, 438, 16.2, 14],
  "antechamber-of-house-absolute": [518, 570, 30, 442, 16.8, 0, "tier"],
  "theclas-mirrored-chamber": [836, 560, 0, 614, 16.2, 18],
  "secret-house": [1024, 501, -8, 452, 17.2, 0, "tier"],
  "arched-loggia-secret-house": [1242, 508, 0, 450, 17.6],
  "path-of-air": [1242, 588, 0, 540, 17.6, 0, "tier"],

  "antechamber-escape-stair": [558, 650, -114, 639, 16.8, 16],
  "chamber-of-mirrors": [368, 874, -126, 710, 18.6, 12, "tier"],
  "hypogeum-amaranthine": [974, 874, 54, 690, 19.4, 0, "tier"],
};

function section(sheet) {
  const ids = sheet.scope.place_ids;
  const { at } = loadGround(sheet.group)[sheet.scope.theater_ids[0]];
  const projected = onSection(at, { ids, across: sheet.axes.across, x: [118, 1288] });
  const columns = new Map([[0, 0], [1400, 1400]]);
  const marks = {};
  for (const id of ids) {
    const [column, y] = ENGRAVING[id];
    const { x } = projected[id];
    if (columns.has(column) && columns.get(column) !== x) throw new Error(`Recut the shared column of ${id}`);
    columns.set(column, x);
    marks[id] = [x, y];
  }

  // Stretch the gaps between joints, keeping walls, shafts, lettering,
  // passages and both optional layers in register with the selected places.
  const joints = [...columns].sort(([a], [b]) => a - b);
  if (joints.some(([, x], i) => i && x <= joints[i - 1][1])) throw new Error("Recut the rooms in ground order");
  function point([x, y]) {
    const right = joints.findIndex(([column]) => column >= x);
    if (right < 1) return [x, y];
    const [a, leftX] = joints[right - 1], [b, rightX] = joints[right];
    return [leftX + ((x - a) * (rightX - leftX)) / (b - a), y];
  }
  const fit = (s) => ({ ...s, points: s.points.map(point) });
  return { marks, point, fit };
}

// Refine coarse urth-level `house-absolute` visits onto their exact on-sheet sub-chambers.
const VISIT_PLACE_OVERRIDE = {
  "ns5-sev/house-absolute-flood": "hypogeum-amaranthine",
  "ns5-valeria/house-absolute": "hypogeum-amaranthine",
  "ns5-bald/house-absolute": "hypogeum-amaranthine",
  "juturna/ch43-house-absolute": "house-absolute-garden-river",
  "ns2-sev/house-absolute-ante": "antechamber-of-house-absolute",
  "ns2-dorcas/house-absolute": "house-absolute-plum-grove",
  "ns2-talos/house-absolute": "house-absolute-plum-grove",
  "ns2-jolenta/house-absolute": "thiasus-amphitheater",
  "ns2-hethor/house-absolute": "hypogeum-apotropaic",
  "baldanders/ch14-house-absolute-plum-grove": "house-absolute-plum-grove",
};

// Canonical tour stop -> mapped House Absolute place_id
const TOUR_STOP_PLACE = {
  "ha-ns2/ambush": "house-absolute-plum-grove",
  "ha-ns2/antechamber": "antechamber-of-house-absolute",
  "ha-ns2/hethor": "hypogeum-apotropaic",
  "ha-ns2/mirrors": "chamber-of-mirrors",
  "ha-ns2/play": "thiasus-amphitheater",
  "ha-ns2/riot": "thiasus-amphitheater",
  "ha-ns2/flight": "gardens-of-house-absolute",
  "ha-ns5/assassin": "secret-house",
  "ha-ns5/valeria": "hypogeum-amaranthine",
  "ha-ns5/juturna": "hypogeum-amaranthine",
  "ha-ns5/flood": "hypogeum-amaranthine",
  "ha-ns5/strike": "hypogeum-amaranthine",
};

// Coordinated archival route colors (high contrast on Folio parchment, Blueprint navy & Ink)
const ROUTE_TINT = {
  Severian: "#b52b26",
  Jonas: "#2f6496",
  Dorcas: "#b8781e",
  Jolenta: "#b03d66",
  "Dr. Talos": "#2d7d56",
  Baldanders: "#744c98",
  Hethor: "#b46224",
  Juturna: "#267d74",
  Valeria: "#9c6c1e",
};

const TOUR_TINT = {
  "ha-claw-captivity": "#b87820",
  "ha-urth-flood": "#267b82",
};

// Waypoints in the local engraving grid. The courtyard descent hugs the
// carved steps to the left of the gongs. Returning to the gallery uses
// the broad stair, on the opposite side of the mirror chamber.
const CHIMES = [[84, 252], [77, 272], [68, 342], [65, 418], [66, 488], [78, 522]];
const GONG_DOOR = [[188, 522], [221, 500], [252, 548], [270, 571]];
const ESCAPE = [[558, 585], [558, 742], [577, 756], [636, 895], [514, 895]];
const BROAD_STAIR = [[235, 888], [133, 888], [133, 578]];
const GALLERY = [[225, 493], [225, 386]];
const FOUNTAIN = [[848, 366], [848, 248]];
const GATE = ENGRAVING["gate-of-trees"].slice(0, 2);
const HILLOCK = [[1330, 236], [1363, 244], [1363, 426], [SECRET.fountain, 426], [SECRET.fountain, 501]];
const ARRAS = [[SECRET.fountain, 590], [SECRET.fountain, 645], [SECRET.arras, 645], [SECRET.arras, 872], [826, 878]];
const WAY_GRAPH = [
  { from: "house-absolute-plum-grove", to: "well-of-green-chimes", via: CHIMES },
  { from: "house-absolute-plum-grove", to: "antechamber-of-house-absolute", via: [...CHIMES, ...GONG_DOOR, [348, 580]] },
  { from: "house-absolute-plum-grove", to: "green-room-house-absolute", via: [[226, 246], GATE, [386, 244]] },
  { from: "house-absolute", to: "green-room-house-absolute", via: [[748, 230], [614, 219], [460, 215], [334, 221], GATE, [386, 244]] },
  { from: "green-room-house-absolute", to: "house-absolute-old-herb-garden", via: [[538, 244]] },
  { from: "house-absolute-old-herb-garden", to: "house-absolute-garden-river", via: [[680, 244]] },
  { from: "house-absolute-garden-river", to: "thiasus-amphitheater", via: [[866, 254], [978, 248]] },
  { from: "green-room-house-absolute", to: "thiasus-amphitheater", via: [[614, 236], [748, 254], [918, 238]] },
  { from: "thiasus-amphitheater", to: "gardens-of-house-absolute", via: [[1006, 245]] },

  { from: "well-of-green-chimes", to: "antechamber-of-house-absolute", via: [...GONG_DOOR, [348, 580]] },
  { from: "antechamber-of-house-absolute", to: "hypogeum-apotropaic", via: [[348, 580]] },
  { from: "antechamber-of-house-absolute", to: "chamber-of-mirrors", via: ESCAPE },
  { from: "hypogeum-apotropaic", to: "chamber-of-mirrors", directed: true, via: [[348, 591], ...ESCAPE] },
  { from: "chamber-of-mirrors", to: "hypogeum-apotropaic", directed: true, via: [...BROAD_STAIR, [250, 578]] },
  { from: "chamber-of-mirrors", to: "thiasus-amphitheater",
    via: [...BROAD_STAIR, [268, 578], ...GALLERY, [634, 380], ...FOUNTAIN, [984, 246]] },
  { from: "hypogeum-apotropaic", to: "house-absolute-picture-gallery", via: [[276, 580], ...GALLERY] },
  { from: "house-absolute-picture-gallery", to: "chamber-of-the-picture", via: [[632, 386]] },
  { from: "chamber-of-the-picture", to: "house-absolute", via: FOUNTAIN },

  { from: "blue-chalcedony-obelisk", to: "secret-house",
    via: [[1096, 251], [1198, 244], ...HILLOCK] },
  { from: "secret-house", to: "arched-loggia-secret-house", via: [[1096, 505], [1184, 505]] },
  { from: "arched-loggia-secret-house", to: "hypogeum-amaranthine", via: [[1184, 516], [SECRET.fountain, 516], ...ARRAS] },
  { from: "secret-house", to: "hypogeum-amaranthine", via: [[SECRET.fountain, 506], ...ARRAS] },
  { from: "house-absolute-garden-river", to: "hypogeum-amaranthine",
    via: [[866, 244], [1080, 256], [1348, 236], [1374, 248], [1374, 862], [1190, 882]] },
];

// The reader curves every leg. Pin the approaches to a sharp corner so
// the curve stays inside a stair shaft, even along the edge of the plate.
function bends(points) {
  return points.flatMap(([x, y], i) => {
    if (!i) return [[x, y]];
    const [u, v] = points[i - 1], dx = x - u, dy = y - v;
    const length = Math.hypot(dx, dy);
    if (length < 52) return [[x, y]];
    const ux = Math.round((12 * dx) / length), uy = Math.round((12 * dy) / length);
    return [[u + ux, v + uy], [x - ux, y - uy], [x, y]];
  });
}

function buildPassages(books, point, nameOf) {
  const byDir = new Map();
  const byUndir = new Map();
  for (const w of WAY_GRAPH) {
    const a = nameOf(w.from);
    const b = nameOf(w.to);
    if (!a || !b) continue;
    if (w.directed) {
      byDir.set(`${a}||${b}`, bends(w.via));
    } else {
      const path = bends(w.via);
      byUndir.set(`${a}||${b}`, path);
      byUndir.set(`${b}||${a}`, path.slice().reverse());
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
      passages.push({ from, to, directed: true, via: dirVia.map(point), mode: "land" });
      emitted.add(`D:${dk}`);
      continue;
    }
    const revHasDir = byDir.has(`${to}||${from}`);
    if (!revHasDir && emitted.has(`U:${uk}`)) continue;
    const via = byUndir.get(dk)?.map(point);
    if (!via) throw new Error(`Missing architectural passage from ${from} to ${to}`);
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
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const { marks, point, fit } = section(sheet);
  const { say } = sheetWords(groupData, SHEET_ID);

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
      if (scopePlaceSet.has(cur) && cur in marks) return cur;
      seen.add(cur);
      cur = groupData.byId.places.get(cur)?.within_id;
    }
    return null;
  };

  // 1. Build both books: unbroken solo character routes + canonical reading tours
  // The continental itinerary has a single stop for the entire return.
  // Unfold its approach here using the place cards and the cited encounter.
  const toursByWork = new Map(sheetTours(groupData, SHEET_ID).map((t) => [t.work_id, t]));
  const floodTour = toursByWork.get("urth-of-the-new-sun");
  const approach = ["blue-chalcedony-obelisk", "secret-house", "arched-loggia-secret-house"].map((place_id) => {
    const site = groupData.byId.places.get(place_id);
    const source = place_id === "secret-house" ? floodTour.stops.find((s) => s.id === "ha-ns5/assassin") : site;
    return {
      id: `ns5-sev/${place_id}`,
      place_id,
      label: source.label || sheet.wording.names[place_id] || site.name,
      note: source.note,
      locator: source.locator,
      refs: source.refs,
    };
  });
  const bookSpecs = sheetBooks(groupData, SHEET_ID).map((bookSpec) => ({
    ...bookSpec,
    routes: bookSpec.routes.map((r) => ({
      ...r,
      visits: (r.visits || [])
        .flatMap((v) => v.id === "ns5-sev/house-absolute-flood" ? [...approach, v] : [v])
        .map((v) => {
          const pid = VISIT_PLACE_OVERRIDE[v.id] || projectPlace(v.place_id);
          return pid ? { ...v, place_id: pid, place: nameOf(pid) } : null;
        })
        .filter(Boolean)
        .filter((v, i, all) => i === 0 || all[i - 1].place !== v.place),
    })),
  }));

  const bookEntries = bookSpecs.map((bookSpec) => {
    const src = buildSourceIndex(groupData, [], { autoAdd: true });
    const activeRoutes = bookSpec.routes.filter((r) => Array.isArray(r.visits) && r.visits.length >= 1);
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
        refs: [...new Set([...src.refs(r.refs), ...visits.flatMap((v) => v.refs)])],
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
        tint: TOUR_TINT[tour.id] || "#b87820",
        note: shortNote(tour.note, 44),
        refs: [...new Set(tVisits.flatMap((v) => v.refs))],
        stops: tVisits.map((v) => v.place),
        visits: tVisits,
      });
    }

    return {
      itineraries: activeRoutes,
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

  // 2. Build places (settlements, details, strictly reference-only resting titles, regions)
  const visitedNames = new Set(bookEntries.flatMap((b) => b.doc.routes.flatMap((r) => r.stops)));
  const settlements = {};
  const details = {};
  const titles = {};
  const customIds = {};
  for (const pid of sheet.scope.place_ids) {
    const p = groupData.byId.places.get(pid);
    if (!p) throw new Error(`Unknown place ID in sheet scope: ${pid}`);
    const name = nameOf(pid);
    // Titles label every place at rest. Keep the selectable geography at
    // the object itself, without printing its full index name over the art.
    const at = marks[pid];
    if (visitedNames.has(name)) {
      settlements[name] = { at, offset: [10, 4], ...(p.major ? { major: true } : {}), minZoom: 16, kind: "illustrated" };
    } else {
      details[name] = { at, offset: [10, 4], minZoom: 16, kind: pid === "antechamber-escape-stair" ? "pass" : "landmark" };
    }
    const [column, , dx, baseline, size, wrap, kind = "plain"] = ENGRAVING[pid];
    if (!size) continue;
    const title = sheet.wording.names[pid] || name;
    titles[title] = { at: point([column + dx, baseline]), size, kind, ...(wrap ? { wrap } : {}) };
    customIds[title] = pid;
  }
  titles[say(sheet.axes.says)] = { at: [522, 50], size: 20, kind: "tier" };
  titles[say("depths")] = { at: [522, 74], size: 17, kind: "plain" };
  // Engraved museum title plaque text (top-right plaque x=1044..1368, y=24..112)
  titles[sheet.name] = { at: [1206, 54], size: 27, kind: "tier" };
  titles[sheet.title] = { at: [1206, 80], size: 16.8, kind: "plain" };
  titles[sheet.author] = { at: [1206, 100], size: 16.2, kind: "plain" };

  const regions = {};
  for (const rid of sheet.scope.region_ids || []) {
    const reg = groupData.byId.regions.get(rid);
    if (reg) regions[reg.name] = [18, 18, 1364, 924];
  }

  const places = { settlements, titles, details, regions };

  // 3. Assemble clean museum-print architectural cutaway scene (sOf = 0, tOf = 0)
  const building = K.group(
    drawDistantParklandHills(),
    drawSubterraneanBedrock(),
    drawSurfaceGroundLine(),
    drawSurfaceParkLandmarks(),
    drawWellOfGreenChimes(),
    drawPictureGallery(),
    drawChamberOfThePicture(),
    drawWellOfOrchids(),
    drawEstimatedUpperVaults(),
    drawHypogeumApotropaicAndAntechamber(),
    drawTheclasMirroredChamber(),
    drawSecretHouseAndPathOfAir(),
    drawEscapeStairAndChamberOfMirrors(),
    drawHypogeumAmaranthine(),
  );
  const rawScene = K.group(drawSkyAndCelestialEmblems(), {
    structures: building.structures.map(fit),
    lines: building.lines.map(fit),
  });
  const scene = tidy(lean(rawScene, { off: 0.22, under: 42 }));

  // Enforce strict reference-only invariants (sOf = 0, tOf = 0)
  if (scene.structures.some((s) => s.of) || scene.lines.some((l) => l.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep tOf = 0`);
  }

  // Two canonical, text-evidenced toggleable overlays (defaultOn: false),
  // every label & note drawn verbatim from sources/solar-cycle/.
  const secretHousePlace = groupData.byId.places.get("secret-house");
  const connSecret = groupData.byId.connections.get("conn-houseabs-secrethouse");
  const connHypogeum = groupData.byId.connections.get("conn-houseabs-hypogeum");
  const floodStop = floodTour?.stops.find((s) => s.id === "ha-ns5/flood");
  const juturnaStop = floodTour?.stops.find((s) => s.id === "ha-ns5/juturna");

  const overlays = [
    {
      id: "secret-house-corridors",
      label: secretHousePlace.name,
      note: `${connSecret.note} ${connHypogeum.note}`,
      defaultOn: false,
      kind: "route",
      color: "#8a5220",
      lines: [
        { points: [[848, 250], [848, 422], [SECRET.fountain, 422], [SECRET.fountain, 501]], width: 2.3 },
        { points: HILLOCK.slice(0, -1), width: 2.1, dash: [6, 3] },
        { points: [[SECRET.fountain, 501], [1242, 508]], width: 2, dash: [5, 3] },
        { points: [[SECRET.fountain, 501], ...ARRAS], width: 2.3 },
      ],
      markers: [
        { at: [848, 252], r: 4.5, kind: "portal" },
        { at: [1330, 236], r: 4.5, kind: "portal" },
        { at: [SECRET.fountain, 645], r: 4.2, kind: "junction" },
        { at: [SECRET.arras, 872], r: 4.8, kind: "portal" },
      ],
    },
    {
      id: "ocean-flood-surge",
      label: floodStop.label,
      note: `${floodStop.note} ${juturnaStop.note}`,
      defaultOn: false,
      kind: "current",
      color: "#1e6c7c",
      polygons: [
        // Rising saline floodwaters pouring through the flung-open lapis doors across Hypogeum Amaranthine
        {
          points: [
            [1366, 728], [1328, 748], [1268, 774], [1204, 804], [1132, 836],
            [1048, 868], [954, 898], [898, 914], [1366, 914],
          ],
          opacity: 0.22,
          hatch: "diag",
          smooth: true,
        },
      ],
      lines: [
        // Seaward floodwaters roaring in through the vaulted gallery & flung-open lapis doors
        {
          points: [[1362, 756], [1284, 796], [1192, 834], [1072, 874], [912, 902]],
          width: 2.6,
          smooth: true,
        },
        // Secondary curling saline wave crest across the lower throne gallery
        {
          points: [[1358, 804], [1264, 838], [1156, 868], [1018, 896]],
          width: 2.0,
          dash: [6, 3],
          smooth: true,
        },
      ],
      markers: [
        { at: [1214, 826], r: 5.0, kind: "vortex" },
        { at: [994, 894], r: 4.4, kind: "ring" },
      ],
    },
  ];

  // Unified archival standard: horizon: 960 (NO dark-ground horizon: 958 backdrop).
  const geography = {
    chart: "elevation",
    horizon: 960,
    allEstimated: true,
    overlays: overlays.map((layer) => ({
      ...layer,
      lines: layer.lines.map(fit),
      ...(layer.polygons ? { polygons: layer.polygons.map(fit) } : {}),
      markers: layer.markers.map((marker) => ({ ...marker, at: point(marker.at) })),
    })),
    structures: scene.structures,
    lines: scene.lines,
    note: sheet.note,
    sources: resolveCitations(groupData, sheet.sources),
  };

  // 4. Tag canonical IDs & populate complete places.about
  const books = bookEntries.map((b) => b.doc);
  tagSheet(groupData, SHEET_ID, { geography, places, books });
  places.ids = { ...(places.ids || {}), ...customIds };
  tellNames(groupData, SHEET_ID, places, books);

  // The travelling company has individual itineraries in Claw. Its group
  // selection follows the director, with each solo path still available.
  const company = groupData.byId.entities.get("dr-taloss-company");
  for (const { itineraries, doc } of bookEntries) {
    const members = itineraries.filter((r) => r.group_id === company.id).map((r) => r.name);
    if (members.length < 2) continue;
    const paths = doc.routes.filter((r) => members.includes(r.name));
    const lead = paths.find((r) => r.entity_id === "dr-talos");
    doc.routes.push({
      name: company.name,
      entity_id: company.id,
      note: company.role_summary,
      members,
      stops: lead.stops,
      refs: [...new Set(paths.flatMap((r) => r.refs))],
    });
  }

  // 5. Build architecturally routed passages for all walked legs
  const passages = buildPassages(books, point, nameOf);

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
    [766, 286, 608, 654],
    [1040, 20, 332, 96], // Museum title plaque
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
    `[${SHEET_ID}] wrote ${dir} | structures=${scene.structures.length} lines=${scene.lines.length} overlays=${overlays.length} passages=${passages.length} books=${books.length} routes=${routeCount} visits=${visits} | plate=${(stats.bytes / 1024).toFixed(1)} KiB raw / ${(gzipBytes / 1024).toFixed(1)} KiB gzip (limit ${stats.limit / 1024} KiB)`,
  );
  return {
    dir,
    spec: mapPath,
    ...stats,
    gzipBytes,
    structures: scene.structures.length,
    lines: scene.lines.length,
    overlays: overlays.length,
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
