// Architectural sections of the Whorl. All markers, illustrations, headings,
// journeys and overlays refer to the same projections of the Solar Cycle ground.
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
  scopeFilter,
  writeCompactJSON,
  writeStage,
  legNames,
  sheetBooks,
  sheetTours,
  shortLabel,
  shortNote,
} = require("./common");
const { project } = require("./whorl-layout");
const { axialHull, sunlight, outside } = require("./whorl-shell");
const { polarWorks, flight, viron, coast } = require("./whorl-surface");
const { bedrock, gallery, passages: tunnelPaths } = require("./whorl-underworld");

const SHEET_ID = "solar-whorl";

// Names in the upper section and the urban and subterranean galleries.
// Offsets move type only. An optional leader ends short of the name.
function lettering(at, sheet, source, say) {
  const titles = {}, leads = [];
  function label(id, dx, dy, size, kind = "plain", wrap, leader) {
    const [x, y] = at[id];
    const name = source.byId.places.get(id).name;
    titles[name] = { at: [x + dx, y + dy], size, kind, ...(wrap && { wrap }) };
    if (leader) {
      const points = leader.map(([a, b]) => [x + a, y + b]);
      leads.push(K.line(points, 0.9, "wall"), K.shape(K.ring(...points[0], 2.2, 2.2, 8), "metal"));
    }
  }
  label("west-pole", 91, -53, 20, "tier", null, [[-4, -41], [24, -56]]);
  label("west-pole-reactor-viewing-room", 179, 2, 16.6, "plain", null, [[35, 0], [54, 0]]);
  label("skylands", -69, -1, 20, "tier");
  label("fabled-city-of-the-fliers", 114, 22, 16.4);
  label("general-sabas-airship", -159, 5, 17);
  label("mainframe-pylon", -123, -55, 17.8, "tier", 14, [[0, -48], [0, -61], [-41, -61]]);
  label("mountains-that-look-at-mountains", -106, -22, 16.6, "plain", 18);
  label("trivigaunti-camp", -108, 4, 16.5);
  label("bloods-villa", 2, -54, 17.8);
  label("endroad", 13, 49, 17);
  label("grand-manteion", -51, -84, 17, "plain", null, [[0, -52], [-22, -74]]);
  label("caldes-palace", 42, -83, 17.5, "plain", null, [[0, -55], [0, -65], [14, -72]]);
  label("viron", -14, -128, 24, "tier");
  label("sun-street-manteion", 41, -75, 17.4, "plain", null, [[0, -43], [0, -61]]);
  label("orchids-yellow-house", 107, -50, 16.2, "plain", 15, [[0, -38], [14, -50], [40, -50]]);
  label("the-orilla", 15, -43, 16.2, "plain", null, [[-8, 6], [-8, -28]]);
  label("the-alambrera", -78, 49, 16.2, "plain", null, [[-10, 5], [-31, 27]]);
  label("limna", -16, -63, 18);
  label("shrine-of-scylla", 8, -51, 18);
  label("pilgrims-way", 25, -26, 16.4);
  label("lake-limna", -7, 14, 18, "sea");
  label("ayuntamiento-submarine", 198, -2, 17.6, "plain", 16, [[45, 2], [68, -15], [119, -15]]);
  label("urbs", 0, -46, 17.6);
  label("trivigaunte", -36, -84, 21, "tier");
  label("palustria", 2, -87, 16.5, "plain", null, [[9, -6], [9, -70]]);
  label("mainframe-tunnels", 126, -46, 18.5, "tier", 10);
  label("division-headquarters", -8, 51, 16.5, "plain", 24);
  label("tartaros-dark-shrine", -32, -31, 16, "plain", 24);
  label("lander-bays", 0, 88, 17.4);
  label("blue", -1, -48, 17, "tier");
  label("green", -1, -33, 17, "tier");
  titles[say(sheet.axes.says)] = { at: [700, 370], size: 20.5, kind: "tier" };
  titles[say("pole-line")] = { at: [700, 43], size: 19, kind: "tier" };
  titles[say("outside")] = { at: [158, 780], size: 16, kind: "plain" };
  titles[say("scale-note")] = { at: [1170, 910], size: 16.5, kind: "plain" };
  titles[say("cap-long-sun")] = { at: [563, at["aureate-path"][1] - 25], size: 19, kind: "tier" };
  titles[sheet.name] = { at: [1170, 825], size: 27, kind: "tier" };
  titles[sheet.title] = { at: [1170, 855], size: 20, kind: "plain" };
  titles[sheet.author] = { at: [1170, 880], size: 17, kind: "plain" };
  for (const y of [37, 363]) {
    for (const x of [48, 1026]) leads.push(K.line([[x, y], [x + 326, y]], 0.9, "deck"));
  }
  return { titles, leads };
}

// The city plan carries room-level lettering. On the section, keep the
// individual addresses for journeys and reveal them in stages.
const detail = {
  "burned-quarter": { offset: [-12, -16], minZoom: 4.5, kind: "ruin" },
  wick: { offset: [0, -16], minZoom: 3.2, kind: "town" },
  "old-cemetery": { offset: [14, 12], minZoom: 3.2, kind: "ruin" },
  "sun-street-palaestra": { offset: [-8, -14], minZoom: 3.6, kind: "landmark" },
  "sun-street": { offset: [12, 16], minZoom: 3.6, kind: "landmark" },
  "manteion-garden-arbor": { offset: [10, 12], minZoom: 4.8, kind: "landmark" },
  "sun-street-manse": { offset: [8, -20], minZoom: 4.6, kind: "landmark" },
  "sun-street-cenoby": { offset: [12, 14], minZoom: 4.8, kind: "temple" },
  "brick-street-manteion": { offset: [12, -14], minZoom: 4.8, kind: "temple" },
  "the-cock-tavern": { offset: [12, 12], minZoom: 4.8, kind: "landmark" },
  "auks-bolthole": { offset: [-12, 12], minZoom: 4.8, kind: "ruin" },
  "sky-above-viron": { offset: [0, 16], minZoom: 4.6, kind: "landmark" },
  "aureate-path": { offset: [0, 18], minZoom: 2.8, kind: "pass" },
  "master-xiphias-house": { offset: [-12, -14], minZoom: 4.6, kind: "landmark" },
  "viron-market": { offset: [-8, 18], minZoom: 3.0, kind: "city" },
  "cage-street": { offset: [-12, 14], minZoom: 4.6, kind: "battlefield" },
  "the-juzgado": { offset: [-12, 20], minZoom: 3.6, kind: "fortress" },
  "gold-street": { offset: [12, 14], minZoom: 4.8, kind: "landmark" },
  "the-palatine": { offset: [-12, 12], minZoom: 3.2, kind: "capital" },
  "olivines-workshop": { offset: [12, -10], minZoom: 4.8, kind: "landmark" },
  "prolocutors-palace": { offset: [10, 21], minZoom: 3.1, kind: "fortress" },
  "the-alameda": { offset: [12, 14], minZoom: 4.8, kind: "landmark" },
  "viron-talus-foundry": { offset: [-10, -20], minZoom: 3.4, kind: "fortress" },
  "ermines": { offset: [14, 12], minZoom: 4.6, kind: "landmark" },
  "ermines-glasshouse-pool": { offset: [12, 12], minZoom: 4.8, kind: "landmark" },
  "mucors-room-conservatory": { offset: [-12, -12], minZoom: 4.8, kind: "landmark" },
  "scyllas-fountain": { offset: [10, 12], minZoom: 4.8, kind: "landmark" },
  "scyllas-cliff-cavern": { offset: [-11, -10], minZoom: 3.5, kind: "pass" },
  "the-rusty-lantern": { offset: [-11, -8], minZoom: 3.4, kind: "landmark" },
  "godlings-bridge": { offset: [10, 14], minZoom: 4.6, kind: "landmark" },
  "eastern-rocky-desert": { offset: [0, 16], minZoom: 2.8, kind: "landmark" },
  "quadrifons-iron-door": { minZoom: 2.6, kind: "pass", offset: [14, 6] },
  "oratorium-abolitus": { minZoom: 2.6, kind: "landmark", offset: [14, 6] },
  "crystal-observation-bubble": { minZoom: 3.2, kind: "station", offset: [18, 6] },
  "palace-of-trivigaunte": { minZoom: 4.6, kind: "fort", offset: [10, -12] },
  "pas-shaped-city": { minZoom: 3.2, kind: "town", offset: [0, -16] },
  "outer-space-blue-orbit": { offset: [9, 16], minZoom: 2.8, kind: "landmark" },
};
// Canonical tour stop -> mapped Whorl place_id (100% grounded in sources/solar-cycle/)
const TOUR_STOP_PLACE = {
  "whorl-ls1/ballcourt": "ball-court",
  "whorl-ls1/villa": "bloods-villa",
  "whorl-ls1/orchid": "orchids-yellow-house",
  "whorl-ls2/tunnels": "mainframe-tunnels",
  "whorl-ls2/submarine": "ayuntamiento-submarine",
  "whorl-ls3/revolt": "the-alambrera",
  "whorl-ls3/calde": "caldes-palace",
  "whorl-ls4/siyuf": "viron",
  "whorl-ls4/pas": "prolocutors-palace",
  "whorl-ls4/mainframe": "mainframe-pylon",
  "whorl-ls4/launch": "lander-bays",
  "whorl-ss3/darkday": "endroad",
  "whorl-ss3/viron": "grand-manteion",
  "whorl-ss3/westpole": "west-pole",
};

function regionsOf(sheet, groupData, at) {
  return Object.fromEntries(sheet.scope.region_ids.map(id => {
    const region = groupData.byId.regions.get(id);
    const marks = region.place_ids.map(pid => at[pid]).filter(Boolean);
    const bounds = [1400, 960].map((limit, axis) => [
      Math.max(20, Math.min(...marks.map(p => p[axis])) - 64),
      Math.min(limit - 20, Math.max(...marks.map(p => p[axis])) + 64),
    ]);
    const [[x, x2], [y, y2]] = bounds;
    return [region.name, [x, y, x2 - x, y2 - y]];
  }));
}

// Coordinated archival route colors per traveler, group, and tour.
const ROUTE_TINT = {
  "Patera Silk": "#b52b26",
  "SilkHorn": "#b52b26",
  "Oreb": "#2f6496",
  "Auk": "#b8641e",
  "Maytera Marble": "#267d70",
  "Maytera Mint": "#2f7d4c",
  "Doctor Crane": "#7c4896",
  "Blood": "#9e303e",
  "Chenille": "#b83d66",
  "Corporal Hammerstone": "#3d6a94",
  "Prolocutor Quetzal": "#637d2c",
  "Hyacinth": "#8e4a96",
  "Horn": "#b87420",
  "Patera Remora": "#665696",
  "General Saba": "#7a842c",
  "Mucor": "#2c8294",
  "Pig": "#96582e",
  "Hound": "#a65a2a",
  "Hari Mau": "#a87f1e",
};

const GROUP_TINT = {
  "sun-street-chapter": "#a8342e",
  "flash-and-orchids": "#b06224",
  "trivigaunti-and-soldiers": "#386890",
  "whorl-return-party": "#2d7d56",
};

const TOUR_TINT = {
  "whorl-nightside": "#b87822",
  "whorl-lake": "#287e84",
  "whorl-calde": "#b43630",
  "whorl-exodus": "#2f6ea8",
  "whorl-return": "#96406c",
};

// A line between independent projections would invent a route across the
// intervening rock. Keep the two visits and identify each change of frame.
function connector(a, b, conn, sheet, at, tunnels, say) {
  const frame = id => sheet.axes.insets.findIndex(f => f.place_ids.includes(id));
  const first = frame(a), last = frame(b);
  if (first !== last) {
    const key = [a, b].includes("mainframe-pylon") && [a, b].includes("lander-bays")
      ? "break-exodus-landers" : first === 1 || last === 1 ? "break-worlds" : "break-axial";
    return { break: say(key) };
  }
  const [x, y] = at[a], [end, bottom] = at[b];
  const flying = ["general-sabas-airship", "sky-above-viron"].some(id => id === a || id === b);
  const mode = conn?.mode || (first === 1 ? "starship" : flying ? "air" : "land");
  const bend = [Math.round((x + end) / 2), Math.round((y + bottom) / 2 - Math.min(5, Math.abs(x - end) * 0.11))];
  const leg = via => ({ via: via.length ? via : [bend], mode });
  if (mode === "air") {
    const rise = Math.min(44, Math.abs(x - end) / 7);
    return leg([[Math.round((x + end) / 2), Math.round(Math.min(y, bottom) - rise)]]);
  }
  const hub = "mainframe-tunnels", vents = tunnels.vents;
  const shaft = id => {
    if (id === hub) return [];
    if (id === "prolocutors-palace") return [at["oratorium-abolitus"], ...vents["oratorium-abolitus"]];
    if (id === "limna") return [at["pilgrims-way"], at["shrine-of-scylla"], ...vents["shrine-of-scylla"]];
    return vents[id];
  };
  if (a === hub || b === hub) {
    const path = shaft(a === hub ? b : a) || [];
    return leg(a === hub ? path.slice().reverse() : path);
  }
  const terminals = ["lander-bays", "division-headquarters", "tartaros-dark-shrine"];
  if ((terminals.includes(a) || terminals.includes(b)) && shaft(a) && shaft(b)) {
    const from = shaft(a), to = shaft(b);
    return leg(from.at(-1) === to.at(-1)
      ? [...from, ...to.slice(0, -1).reverse()]
      : [...from, at[hub], ...to.slice().reverse()]);
  }
  if ([a, b].includes("limna") && [a, b].includes("shrine-of-scylla")) return leg([at["pilgrims-way"]]);
  if ([a, b].includes("lake-limna")) {
    if (Math.min(x, end) < at.limna[0] - 60) return leg([at.limna]);
    return leg([]);
  }
  if ([a, b].includes("ayuntamiento-submarine") && shaft(a) && shaft(b)) {
    return leg([...shaft(a), at[hub], ...shaft(b).slice().reverse()]);
  }
  if (first < 0) {
    const also = (id, next) => a === id && b === next || a === next && b === id;
    const [school, gate] = at["sun-street-manteion"];
    const [street, paving] = at["sun-street"];
    const [market, stalls] = at["viron-market"];
    const [house, parlor] = at["orchids-yellow-house"];
    const [wharf, quay] = at["the-orilla"];
    const [villa, lawn] = at["bloods-villa"];
    const [palace, hill] = at["the-palatine"];
    const [court, step] = at["the-juzgado"];
    const [avenue, green] = at["the-alameda"];
    const doors = [
      ["the-alambrera", "caldes-palace", [[avenue, green - 4], [court - 4, step + 32],
        [palace + 18, hill + 28], [palace + 18, hill - 26]]],
      ["sun-street-palaestra", "viron-market", [[school - 25, gate - 10], [market + 17, stalls - 14]]],
      ["viron-market", "sun-street-manse", [[market + 24, stalls + 2], [street - 24, stalls + 2]]],
      ["sun-street-manse", "sun-street-manteion", [[school + 9, gate + 23]]],
      ["sun-street-manteion", "the-orilla", [[school + 21, gate + 10], [house + 25, parlor + 6], [wharf - 13, quay - 23]]],
      ["the-orilla", "the-cock-tavern", [[wharf, quay + 19]]],
      ["the-cock-tavern", "auks-bolthole", [[wharf + 18, quay + 15]]],
      ["sun-street-manteion", "sun-street", [[school - 14, gate + 22], [school - 14, paving - 7]]],
      ["sun-street", "orchids-yellow-house", [[house - 3, paving - 1]]],
      ["sun-street-manse", "orchids-yellow-house", [[house - 17, parlor + 12]]],
      ["orchids-yellow-house", "sun-street-manteion", [[school + 24, gate - 4]]],
      ["burned-quarter", "viron", [[house, paving - 6], [market + 26, stalls + 2]]],
    ];
    for (const [from, to, via] of doors) if (also(from, to)) return leg(a === from ? via : via.reverse());
    if (also("auks-bolthole", "bloods-villa") || also("orchids-yellow-house", "bloods-villa")) {
      const approach = [[villa + 42, lawn + 30], [palace - 44, hill + 15],
        [market - 64, stalls + 35], [street + 10, paving + 29], [house - 4, paving + 29]];
      if (a === "auks-bolthole" || b === "auks-bolthole") approach.push([wharf - 15, quay + 10]);
      return leg(a === "bloods-villa" ? approach : approach.reverse());
    }
  }
  if (first < 0 && Math.abs(x - end) > 170) {
    const corridor = [at["the-palatine"], at["gold-street"], at["sun-street"], at["the-orilla"]]
      .filter(([p]) => p > Math.min(x, end) + 28 && p < Math.max(x, end) - 28);
    return leg(x < end ? corridor : corridor.reverse());
  }
  return leg([]);
}

function buildPassages(groupData, sheet, bookSpecs, books, at, tunnels, say) {
  const ids = new Map(Object.keys(at).map(id => [groupData.byId.places.get(id).name, id]));
  const conns = scopeFilter(groupData.geography.connections, sheet.scope.connection_ids);
  const connByDir = new Map();
  const connByUndir = new Map();
  for (const c of conns) {
    connByDir.set(`${c.from}||${c.to}`, c);
    if (!c.directed) connByDir.set(`${c.to}||${c.from}`, c);
    const uk = [c.from, c.to].sort().join("||");
    if (!connByUndir.has(uk)) connByUndir.set(uk, c);
  }

  const walkedDir = new Map();
  for (const b of books) {
    for (const r of b.routes) {
      for (let i = 1; i < r.stops.length; i++) {
        const a = r.stops[i - 1];
        const c = r.stops[i];
        if (a === c) continue;
        const dk = `${a}||${c}`;
        if (!walkedDir.has(dk)) walkedDir.set(dk, new Set());
        walkedDir.get(dk).add(r.name);
      }
    }
  }

  const passages = [];
  const emittedKeys = new Set();
  const breakCovered = new Map();

  for (const c of conns) {
    if (!c.break) continue;
    const dk = `${c.from}||${c.to}`;
    const walkers = walkedDir.get(dk);
    if (!walkers || !walkers.size) continue;
    const reason = c.break;
    const matchingNamed = legNames(bookSpecs, c).filter((n) => walkers.has(n));
    const hasOtherWalkers = matchingNamed.length > 0 && [...walkers].some((w) => !matchingNamed.includes(w));
    if (hasOtherWalkers) {
      passages.push({ from: c.from, to: c.to, directed: true, names: matchingNamed, break: reason });
      breakCovered.set(dk, new Set(matchingNamed));
    } else {
      passages.push({ from: c.from, to: c.to, directed: true, break: reason });
      breakCovered.set(dk, "ALL");
      emittedKeys.add(`DIR:${dk}`);
    }
  }

  for (const dk of [...walkedDir.keys()].sort()) {
    const cov = breakCovered.get(dk);
    if (cov === "ALL") continue;
    const [from, to] = dk.split("||");
    const revDk = `${to}||${from}`;
    const uk = [from, to].sort().join("||");
    const revIsBreak = breakCovered.get(revDk) === "ALL";
    if (!revIsBreak && emittedKeys.has(`UNDIR:${uk}`)) continue;
    if (emittedKeys.has(`DIR:${dk}`)) continue;

    const conn = connByDir.get(dk) || connByUndir.get(uk);
    const passage = connector(ids.get(from), ids.get(to), conn, sheet, at, tunnels, say);
    if (revIsBreak || conn?.directed || passage.break) {
      passages.push({ from, to, directed: true, ...passage });
      emittedKeys.add(`DIR:${dk}`);
    } else {
      passages.push({ from, to, ...passage });
      emittedKeys.add(`UNDIR:${uk}`);
    }
  }

  return passages;
}

function generate(outBase) {
  const groupData = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const { say } = sheetWords(groupData, SHEET_ID);
  const dir = resolveSheetDir(SHEET_ID, outBase);

  const at = project(sheet);
  const tunnels = tunnelPaths(at);
  const scopePlaceSet = new Set(sheet.scope.place_ids);
  const projectPlace = (pid) => {
    const seen = new Set();
    let cur = pid;
    while (cur && !seen.has(cur)) {
      if (scopePlaceSet.has(cur) && at[cur]) return cur;
      seen.add(cur);
      cur = groupData.byId.places.get(cur)?.within_id;
    }
    return null;
  };

  // Project each volume’s solo routes and reading tour.
  const bookSpecs = sheetBooks(groupData, SHEET_ID).map((bookSpec) => ({
    ...bookSpec,
    routes: bookSpec.routes.map((r) => {
      let rawVisits = r.visits || [];
      if (bookSpec.work_id === "return-to-the-whorl" && r.name === "SilkHorn") {
        const startIdx = rawVisits.findIndex((v) => v.id === "silkhorn/ch01-blue" || v.id === "silkhorn/ss3-endroad-field");
        const endIdx = rawVisits.findIndex((v) => v.id === "silkhorn/ss3-outer-space-gaon");
        if (startIdx >= 0) {
          rawVisits = rawVisits.slice(startIdx, endIdx >= startIdx ? endIdx + 1 : undefined);
        }
      }
      return {
        ...r,
        visits: rawVisits
          .map((v) => {
            const pid = projectPlace(v.place_id);
            return pid ? { ...v, place_id: pid, place: groupData.byId.places.get(pid).name } : null;
          })
          .filter(Boolean)
          .filter((v, i, all) => i === 0 || all[i - 1].place !== v.place),
      };
    }),
  }));

  const toursByWork = new Map();
  for (const tour of sheetTours(groupData, SHEET_ID)) toursByWork.set(tour.work_id, tour);

  const bookEntries = bookSpecs.map((bookSpec) => {
    const src = buildSourceIndex(groupData, [], { autoAdd: true });
    const activeRoutes = bookSpec.routes.filter((r) => Array.isArray(r.visits) && r.visits.length >= 2);
    const routes = activeRoutes.map((r) => {
      const visits = r.visits.map((v) => ({
        id: v.id,
        place: v.place,
        label: shortLabel(v.label),
        locator: v.locator,
        note: shortNote(v.note),
        refs: src.refs(v.refs),
        ...(v.links ? { links: v.links } : {}),
      }));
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
        const p = groupData.byId.places.get(pid);
        if (!p) throw new Error(`${SHEET_ID}: unmapped tour stop "${st.id}"`);
        return {
          id: st.id,
          place: p.name,
          label: shortLabel(st.label, 7),
          locator: st.locator,
          note: shortNote(st.note, 42),
          refs: src.refs(st.refs),
        };
      });
      routes.push({
        name: tour.name,
        ...(tour.major ? { major: true } : {}),
        tint: TOUR_TINT[tour.id] || "#b87822",
        note: shortNote(tour.note, 44),
        refs: [...new Set(tVisits.flatMap((v) => v.refs))],
        stops: tVisits.map((v) => v.place),
        visits: tVisits,
      });
    }

    return {
      work_id: bookSpec.work_id,
      src,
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

  // Keep visit anchors even when the printed title replaces the normal pin.
  const visitedNames = new Set(bookEntries.flatMap((b) => b.doc.routes.flatMap((r) => r.stops)));
  const settlements = {}, details = {};
  const { titles, leads } = lettering(at, sheet, groupData, say);
  for (const [id, point] of Object.entries(at)) {
    const p = groupData.byId.places.get(id);
    const lay = detail[id] || { minZoom: 4.5, offset: [10, 4], kind: "landmark" };
    if (visitedNames.has(p.name)) {
      settlements[p.name] = {
        at: point,
        offset: lay.offset,
        ...(p.major ? { major: true } : {}),
        minZoom: titles[p.name] ? 16 : lay.minZoom,
        kind: titles[p.name] ? "illustrated" : lay.kind,
      };
    } else {
      details[p.name] = { at: point, ...lay, ...(titles[p.name] && { minZoom: 16 }) };
    }
  }
  const places = { settlements, titles, details, regions: regionsOf(sheet, groupData, at) };
  const rawScene = K.group(
    axialHull(at), polarWorks(at), flight(at),
    bedrock(at), viron(at), coast(at), gallery(at, tunnels),
    outside(at), leads,
  );
  const scene = tidy(lean(rawScene, { off: 0.22, under: 42 }));

  // Verify strict reference-only invariants (sOf = 0, tOf = 0)
  if (scene.structures.some((s) => s.of) || scene.lines.some((l) => l.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep tOf = 0`);
  }

  // Two canonical, text-evidenced toggleable overlays (defaultOn: false)
  const tunnelsPlace = groupData.byId.places.get("mainframe-tunnels");
  const landerPlace = groupData.byId.places.get("lander-bays");
  const overlays = [
    {
      id: "long-sun-shade",
      label: `${say("cap-long-sun")} · ${say("cap-rotating-shade")}`,
      note: say("about-rotating-shade"),
      defaultOn: false,
      kind: "zone",
      color: "#b07b20",
      ...sunlight(at),
    },
    {
      id: "mainframe-tunnel-network",
      label: tunnelsPlace.name,
      note: `${tunnelsPlace.note} ${landerPlace.note}`,
      defaultOn: false,
      kind: "route",
      color: "#2a6e54",
      lines: tunnels.unique.map(points => ({ points, width: 2.7 })),
      markers: ["mainframe-tunnels", "tartaros-dark-shrine", "division-headquarters",
        "ayuntamiento-submarine", "lander-bays"].map(id => ({ at: at[id], r: 4.5, kind: "junction" })),
    },
  ];

  const geography = {
    chart: "elevation",
    horizon: 960,
    allEstimated: true,
    overlays,
    structures: scene.structures,
    lines: scene.lines,
    note: sheet.note,
    sources: resolveCitations(groupData, sheet.sources),
  };

  // Tag solo routes, tours, places.ids, and places.about BEFORE appending character_groups
  const books = bookEntries.map((b) => b.doc);
  tagSheet(groupData, SHEET_ID, { geography, places, books });

  // Add each group to the volumes where its members travel.
  const returnStops = new Set([
    "endroad", "godlings-bridge", "bloods-villa", "viron", "sun-street", "caldes-palace",
    "prolocutors-palace", "grand-manteion", "west-pole", "outer-space-blue-orbit",
  ].map(id => groupData.byId.places.get(id).name));
  const itinById = new Map((groupData.itineraries.itineraries || []).map((it) => [it.id, it]));
  for (const cg of sheet.character_groups || []) {
    for (const bk of bookEntries) {
      const bookItinIds = cg.itinerary_ids.filter((iid) => itinById.get(iid)?.work_id === bk.work_id);
      if (!bookItinIds.length) continue;
      const memberNames = [];
      const stopPool = [];
      const refIds = new Set();
      for (const iid of bookItinIds) {
        const it = itinById.get(iid);
        const matchRoute = bk.doc.routes.find((r) => r.name === it.name);
        if (!matchRoute) continue;
        if (!memberNames.includes(matchRoute.name)) memberNames.push(matchRoute.name);
        for (const st of matchRoute.stops) {
          if (cg.id === "whorl-return-party" && !returnStops.has(st)) continue;
          if (!stopPool.includes(st)) stopPool.push(st);
        }
        for (const rid of it.refs || []) refIds.add(rid);
      }
      if (!memberNames.length || stopPool.length < 2) continue;
      const cleanStops = stopPool.filter((s, i) => i === 0 || stopPool[i - 1] !== s);
      bk.doc.routes.push({
        name: cg.label,
        entity_id: cg.entity_id,
        tint: GROUP_TINT[cg.id] || "#386890",
        note: shortNote(cg.note, 44),
        refs: bk.src.refs([...refIds]),
        stops: cleanStops,
        members: memberNames,
      });
    }
  }

  tellNames(groupData, SHEET_ID, places, books);

  const passages = buildPassages(groupData, sheet, bookSpecs, books, at, tunnels, say);
  // Validate geometry & structural integrity before writing
  const errs = faults({
    id: SHEET_ID,
    name: sheet.name,
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books,
  });
  if (errs.length) {
    throw new Error(`faults() failed for ${SHEET_ID}:\n  - ` + errs.join("\n  - "));
  }

  const bad = misdrawn({ geography, places });
  if (bad.length) {
    throw new Error(`misdrawn() failed for ${SHEET_ID}:\n  - ` + bad.join("\n  - "));
  }

  const bookFiles = ["books/long-01.json", "books/long-02.json", "books/long-03.json", "books/long-04.json", "books/short-03.json"];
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
