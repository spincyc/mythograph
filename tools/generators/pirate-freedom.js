#!/usr/bin/env node
// Deterministic generator for all three Gene Wolfe Pirate Freedom sheets:
//   1. pirate-freedom           (Natural Earth Caribbean & Spanish Main + organic 16-vertex islands + clean Spanish Main routes)
//   2. pirate-freedom-genealogy (40 nodes with epithets, 69 orthogonally routed edges, all 40 connected at 1x, 2 unions, 4 bands, 9 eras, 8 presets)
//   3. pirate-freedom-timeline  (3-track cycle timeline, Ch. 22 Valentin fix, Ch. 1 recovered-summers beat, open Ignacio return loop)
//
// Idempotent: running twice produces byte-identical JSON files.
"use strict";

const fs = require("fs");
const path = require("path");
const { round } = require("../kit/shapes");
const { faults, weigh } = require("../kit/write");

const ROOT = path.resolve(__dirname, "../..");
const DATA = path.join(ROOT, "data");

const BRIEF = "docs/briefs/memory.md#pirate-freedom";
const TITLE = "Pirate Freedom";
const AUTHOR = "Gene Wolfe";
const CATEGORY = "Literary & historical";

// Verified Google Books Tor 2007 first-edition (H9XILwIl01EC) primary citations + clean secondary scholarship.
// Zero WolfeWiki stub URLs, zero Macmillan marketing blurbs, and accurate pp. 312–316 closing pages.
const GB = (pg, vq) => `https://books.google.com/books?id=H9XILwIl01EC&pg=PA${pg}&vq=${vq}`;

const CITE = {
  PA17: GB(17, "casino"),
  PA18: GB(18, "Ignacio"),
  PA21: GB(21, "Ignacio"),
  PA26: GB(26, "Charita"),
  PA33: GB(33, "Veracruz"),
  PA43: GB(43, "Coru%C3%B1a"),
  PA57: GB(57, "Burt"),
  PA59: GB(59, "Port+Royal"),
  PA66: GB(66, "slaves"),
  PA73: GB(73, "Lesage"),
  PA78: GB(78, "maroon"),
  PA83: GB(83, "Valentin"),
  PA90: GB(90, "Gagne"),
  PA96: GB(96, "parlay"),
  PA105: GB(105, "Yancy"),
  PA111: GB(111, "Fat+Virgin"),
  PA113: GB(113, "Spanish+Town"),
  PA116: GB(116, "Azuka"),
  PA122: GB(122, "Willy"),
  PA139: GB(139, "bishop"),
  PA155: GB(155, "Guzman"),
  PA176: GB(176, "Estrellita"),
  PA181: GB(181, "earthquake"),
  PA200: GB(200, "governor"),
  PA205: GB(205, "cave"),
  PA233: GB(233, "Saint+Blaise"),
  PA240: GB(240, "Santa+Maria"),
  PA252: GB(252, "Morgan"),
  PA256: GB(256, "Maracaibo"),
  PA288: GB(288, "Pearl"),
  PA301: GB(301, "Hato"),
  PA307: GB(307, "Pearl"),
  PA310: GB(310, "Ignacio"),
  PA311: GB(311, "Ignacio"),
  PA312: GB(312, "Miami"),
  PA314: GB(314, "chastity"),
  PA315: GB(315, "Ignacio"),
  PA316: GB(316, "Ignacio"),
  // Secondary scholarship (no blocked wiki/study-guide domains)
  URTH_5248: "https://urth.darkrealm.vip/thread/urth/5248",
  GOODBYE_OLD_BUDDY: "https://www.wolfewiki.com/pmwiki/pmwiki.php?n=PirateFreedom.GoodbyeOldBuddy",
  CONTASTORIE: "https://ilcontastorie.net/2021/02/10/pirate-freedom-un-mix-di-salgari-e-joyce/",
  CROOKALL: "https://mbc1955.wordpress.com/2019/01/16/a-lycanthrope-in-wolfes-clothing-gene-wolfes-pirate-freedom/",
  ALZABO_CH7: "https://podcastrex.com/shows/alzabo-soup/chapter-7-gene-wolfes-pirate-freedom",
  BINGE_CH1: "https://bingebooks.com/book/pirate-freedom",
  NE_LAND: "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
  NE_PLACES: "https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-populated-places/",
};

const readJSON = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const writeJSON = (p, data) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(data, null, 2) + "\n", "utf8");
};

const curly = (s) =>
  String(s || "")
    .replace(/Magdelena/g, "Magdalena")
    .replace(/(^|[\s(\[—–-])'/g, "$1‘")
    .replace(/'/g, "’")
    .replace(/(^|[\s(\[—–-])"/g, "$1“")
    .replace(/"/g, "”");

// Redirect retired pirate-freedom-forks links cleanly to valid timeline ?event= targets (lint-canon.js)
const FORK_LINK_REDIRECT = {
  "#pirate-freedom-forks?item=st-monastery": { label: "Working with Ignacio", hash: "#pirate-freedom-timeline?event=pf-monastery" },
  "#pirate-freedom-forks?item=st-colonial-havana": { label: "Chris enters colonial Havana", hash: "#pirate-freedom-timeline?event=pf-gate-slip" },
  "#pirate-freedom-forks?item=st-joins-burt": { label: "The prize for Port Royal", hash: "#pirate-freedom-timeline?event=pf-prize" },
  "#pirate-freedom-forks?item=st-hispaniola": { label: "Left on Hispaniola", hash: "#pirate-freedom-timeline?event=pf-marooned" },
  "#pirate-freedom-forks?item=st-valentin-dispute": { label: "Who killed Valentin?", hash: "#pirate-freedom-timeline?event=pf-valentin-dead" },
  "#pirate-freedom-forks?item=st-veracruz": { label: "Ignacio in Veracruz", hash: "#pirate-freedom-timeline?event=pf-ignacio-guards" },
  "#pirate-freedom-forks?item=st-miami": { label: "The plan to return", hash: "#pirate-freedom-timeline?event=pf-ignacio-plan" },
  "#pirate-freedom-forks?item=st-modern-stays": { label: "A casino in Havana", hash: "#pirate-freedom-timeline?event=pf-nj-cuba" },
  "#pirate-freedom-forks?item=st-lesage-traveller": { label: "Río Hato raid and betrayal", hash: "#pirate-freedom-timeline?event=pf-rio-hato" },
  "#pirate-freedom-forks?item=st-closed-loop": { label: "The plan to return", hash: "#pirate-freedom-timeline?event=pf-ignacio-plan" },
  "#pirate-freedom-forks?item=st-open-ending": { label: "The manuscript on the plane", hash: "#pirate-freedom-timeline?event=pf-priest-miami" },
};

function fixVisitLinks(links) {
  if (!Array.isArray(links)) return links;
  const seen = new Set();
  const out = [];
  for (const lk of links) {
    if (lk.hash && lk.hash.startsWith("#pirate-freedom-genealogy?")) continue;
    const mapped = FORK_LINK_REDIRECT[lk.hash] || lk;
    if (seen.has(mapped.hash)) continue;
    seen.add(mapped.hash);
    out.push({ label: curly(mapped.label), hash: mapped.hash });
  }
  return out;
}

// ============================================================================
// SHEET 1: pirate-freedom (The Caribbean & Spanish Main)
// ============================================================================

// Deterministic organic shoreline subdivision for 8-vertex mechanical octagon islets.
// Preserves centroid & overall footprint while creating realistic coves & headlands (16 vertices).
// Because output polygons have 16 vertices (never 8), re-running is byte-identical.
function organicCoastFromOctagon(ring) {
  if (ring.length !== 8) return ring;
  let cx = 0, cy = 0;
  for (const [x, y] of ring) { cx += x; cy += y; }
  cx /= ring.length;
  cy /= ring.length;
  // Deterministic seed derived strictly from rounded centroid
  const seed = Math.round(cx * 13.7 + cy * 31.3) & 0xffff;
  const wave = (k, freq, phase) => Math.sin(seed * 0.017 + k * freq + phase);
  const out = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const vx = a[0] - cx, vy = a[1] - cy;
    const rScale = 1 + 0.14 * wave(i, 1.9, 0.4) + 0.07 * wave(i, 3.7, 1.8);
    out.push([round(cx + vx * rScale), round(cy + vy * rScale)]);
    // Subdivided midpoint pulled gently into cove or headland along outward normal
    const mx = (a[0] + b[0]) * 0.5, my = (a[1] + b[1]) * 0.5;
    const mvx = mx - cx, mvy = my - cy;
    const mScale = 0.96 + 0.16 * wave(i + 0.5, 2.3, 2.1) - 0.06 * wave(i + 0.5, 4.1, 0.7);
    out.push([round(cx + mvx * mScale), round(cy + mvy * mScale)]);
  }
  return out;
}

function buildLandMap() {
  const dir = path.join(DATA, "pirate-freedom");
  const oldLand = readJSON(path.join(dir, "land.json"));
  const oldGeo = readJSON(path.join(dir, "geography.json"));
  const oldPlaces = readJSON(path.join(dir, "places.json"));
  const oldPassages = readJSON(path.join(dir, "passages.json"));
  const oldBook = readJSON(path.join(dir, "pirate-freedom.json"));

  // 1. Reshape all 38 8-vertex mechanical octagon islets into organic 16-vertex coastlines
  const land = {
    ...oldLand,
    coast: oldLand.coast.map((ring) => organicCoastFromOctagon(ring)),
  };

  // Clean sources for geography.json (zero WolfeWiki stub, zero Macmillan blurb)
  const geoSources = [
    CITE.PA17,
    CITE.PA33,
    CITE.PA59,
    CITE.PA111,
    CITE.PA200,
    CITE.PA233,
    CITE.PA256,
    CITE.PA301,
    CITE.PA312,
    CITE.PA316,
    CITE.URTH_5248,
    CITE.NE_LAND,
    CITE.NE_PLACES,
  ];

  const geography = {
    chart: "land",
    brief: BRIEF,
    climate: oldGeo.climate || "none",
    symbolScale: oldGeo.symbolScale || 0.62,
    compass: oldGeo.compass || [1175, 165],
    cartouche: [225, 760],
    scale: { label: "300 NAUTICAL MILES (ESTIMATED)", width: 200 },
    ships: oldGeo.ships,
    note: "Chris knows Brother Ignacio at Our Lady of Bethlehem outside Havana and hires him again in Veracruz; how Ignacio crossed remains unnarrated. Most Caribbean voyages fall between Morgan’s 1671 burning of Panama City and the 1692 Port Royal earthquake; d’Ogeron governed Tortuga in 1665–1675. Dashed marks show fictional sites, sea captures, and off-map passages; Virgin Gorda is enlarged slightly for Fat Virgin Island.",
    sources: geoSources,
  };

  // 3. Clean places.json: standardize Magdalena spelling, keep Panama City (Morgan's 1671 reference ruin) in details,
  //    and keep the SW Pacific open around the lower-left cartouche
  const cleanSettlements = { ...oldPlaces.settlements };
  const panama = cleanSettlements["Panama City"];
  delete cleanSettlements["Panama City"];
  const cleanDetails = {};
  for (const [k, v] of Object.entries(oldPlaces.details || {})) {
    const nk = curly(k);
    cleanDetails[nk] = Array.isArray(v) ? v.map((x) => (typeof x === "string" ? curly(x) : x)) : v;
  }
  if (panama) {
    cleanDetails["Panama City"] = { at: panama.at, offset: panama.offset || [11, 2], kind: "ruin" };
  }
  const titles = { ...oldPlaces.titles };
  delete titles["21st-Century Threshold"];
  delete titles["Havana · Abbey Gate · Miami"];
  titles["Pacific Ocean"] = [485, 865, 12, 22, "sea"];
  const places = {
    settlements: cleanSettlements,
    estimates: oldPlaces.estimates,
    details: cleanDetails,
    regions: oldPlaces.regions,
    titles,
    within: oldPlaces.within,
  };

  // 4. Passages: keep all existing passages and ensure Port Royal -> South Atlantic Exit exists for Chris's return leg
  const passages = oldPassages.map((p) => ({
    ...p,
    ...(p.break ? { break: curly(p.break) } : {}),
  }));
  if (!passages.some((p) => p.from === "Port Royal" && p.to === "South Atlantic Exit")) {
    passages.push({
      from: "Port Royal",
      to: "South Atlantic Exit",
      mode: "sea",
      via: [[920, 520], [1110, 625], [1270, 678]],
    });
  }

  // 5. Book routes: drop the 10 zero-visit duplicate routes, complete Chris's Spanish Main campaign,
  //    standardize Magdalena, replace retired forks links, and rebuild clean primary+secondary sources.
  const oldBookSources = oldBook.sources || [];
  const bookSources = [];
  const srcIndex = new Map();
  const addSrc = (url) => {
    if (!url) return null;
    // Drop stub URL & Macmillan marketing blurb — substitute verified Google Books / scholarship
    if (url.includes("WolfeWiki.PirateFreedom")) url = CITE.URTH_5248;
    if (url.includes("en.wikipedia.org/wiki/Pirate_Freedom")) url = CITE.URTH_5248;
    if (url.includes("us.macmillan.com/books/9781429925228")) url = CITE.PA17;
    if (url.includes("us.macmillan.com/books/9780765318794")) url = CITE.PA17;
    if (!srcIndex.has(url)) {
      srcIndex.set(url, bookSources.length);
      bookSources.push(url);
    }
    return srcIndex.get(url);
  };
  const remapRefs = (refs, extraUrls = []) => {
    const out = [];
    const seen = new Set();
    for (const r of refs || []) {
      const idx = addSrc(oldBookSources[r]);
      if (idx !== null && !seen.has(idx)) { seen.add(idx); out.push(idx); }
    }
    for (const u of extraUrls) {
      const idx = addSrc(u);
      if (idx !== null && !seen.has(idx)) { seen.add(idx); out.push(idx); }
    }
    return out;
  };

  // Keep only the 16 visited routes (dropping the 10 zero-visit duplicate routes)
  const keptRoutes = oldBook.routes
    .filter((r) => Array.isArray(r.visits) && r.visits.length > 0)
    .map((r) => {
      const routeName = curly(r.name);
      const rawStops = r.stops.map((s) => curly(s));
      const rawVisits = r.visits.map((v) => ({ ...v }));

      // Splice Chris's Spanish Main stops BEFORE remapping refs so source array order is identical across reruns
      if (routeName === "Chris" && !rawStops.includes("Portobelo")) {
        const gIdx = rawStops.indexOf("Guzmán Galley Grounds");
        if (gIdx >= 0 && rawStops[gIdx + 1] === "South Atlantic Exit") {
          rawStops.splice(gIdx + 1, 0, "Gulf of Saint Blaise", "Portobelo", "Darien", "Maracaibo", "Port Royal");
          const vIdx = rawVisits.findIndex((v) => v.id === "chris/galley-reveal");
          const newVisits = [
            {
              id: "chris/saint-blaise",
              place: "Gulf of Saint Blaise",
              label: "Kuna guides at Saint Blaise",
              locator: "Ch. 25, p. 233 · Gulf of Saint Blaise",
              note: "Sailing with Burt’s confederate fleet, Chris enters the Gulf of Saint Blaise and recruits Kuna guides for the Isthmus assault.",
              _extraUrls: [CITE.PA233],
              links: [{ label: "March on Portobello", hash: "#pirate-freedom-timeline?event=pf-portobello" }],
            },
            {
              id: "chris/portobelo",
              place: "Portobelo",
              label: "Assault on Portobelo",
              locator: "Ch. 25–26, pp. 233–240 · Portobelo",
              note: "Chris fights alongside Burt and Lesage as the allied privateers take the Spanish silver port of Portobelo.",
              _extraUrls: [CITE.PA233, CITE.PA240],
              links: [{ label: "March on Portobello", hash: "#pirate-freedom-timeline?event=pf-portobello" }],
            },
            {
              id: "chris/darien",
              place: "Darien",
              label: "Jungle march to Santa Maria",
              locator: "Ch. 26, pp. 240–252 · Santa Maria, Darien",
              note: "The raiders endure a gruelling jungle march to Santa Maria in Darien, recalling Henry Morgan’s 1671 sack of Panama.",
              _extraUrls: [CITE.PA240, CITE.PA252],
              links: [{ label: "March on Portobello", hash: "#pirate-freedom-timeline?event=pf-portobello" }],
            },
            {
              id: "chris/maracaibo",
              place: "Maracaibo",
              label: "Sack of Lake Maracaibo",
              locator: "Ch. 27–30, pp. 256–283 · Maracaibo",
              note: "After Novia speaks in captains’ council, Chris bluffs the Spanish fort in disguise and helps sack rich Maracaibo.",
              _extraUrls: [CITE.PA256],
              links: [{ label: "Maracaibo", hash: "#pirate-freedom-timeline?event=pf-maracaibo" }],
            },
            {
              id: "chris/port-royal-maracaibo",
              place: "Port Royal",
              label: "Returning to Port Royal with gold",
              locator: "Ch. 30, p. 283 · Port Royal",
              note: "Chris and the allied fleet bring the Maracaibo gold and cacao back to Port Royal before refitting for the Pacific passage.",
              _extraUrls: [CITE.PA256, CITE.PA288],
              links: [{ label: "Into the Pacific", hash: "#pirate-freedom-timeline?event=pf-cape-horn" }],
            },
          ];
          rawVisits.splice(vIdx + 1, 0, ...newVisits);
        }
      }

      const routeExtra = routeName === "Chris"
        ? [CITE.PA233, CITE.PA240, CITE.PA252, CITE.PA256, CITE.PA314, CITE.PA315, CITE.PA316]
        : [];
      const routeRefs = remapRefs(r.refs, routeExtra);

      const visits = rawVisits.map((v) => {
        const extra = v._extraUrls ? [...v._extraUrls] : [];
        let loc = v.locator ? curly(v.locator) : undefined;
        let note = v.note ? curly(v.note) : undefined;
        if (v.id === "chris/miami-flight") {
          loc = "Ch. 34, pp. 312–316 · flight to Miami";
          note = "Writing his confession on the plane to Miami before a connecting flight to Havana, Father Chris weighs his vows and states his plan to become Brother Ignacio and rejoin Novia in Veracruz; the crossing stays unnarrated.";
          extra.push(CITE.PA312, CITE.PA314, CITE.PA315, CITE.PA316);
        }
        const out = {
          ...v,
          place: curly(v.place),
          ...(v.label ? { label: curly(v.label) } : {}),
          ...(loc ? { locator: loc } : {}),
          ...(note ? { note } : {}),
          refs: remapRefs(v.refs, extra),
          ...(v.links ? { links: fixVisitLinks(v.links) } : {}),
        };
        delete out._extraUrls;
        return out;
      });

      return {
        ...r,
        name: routeName,
        ...(r.note ? { note: curly(r.note) } : {}),
        ...(r.time ? { time: curly(r.time) } : {}),
        stops: rawStops,
        refs: routeRefs,
        visits,
      };
    });

  const usedLegs = new Set();
  for (const rt of keptRoutes) {
    for (let i = 1; i < rt.stops.length; i++) {
      usedLegs.add(rt.stops[i - 1] + "||" + rt.stops[i]);
    }
  }
  const activePassages = passages.filter((p) =>
    p.directed
      ? usedLegs.has(p.from + "||" + p.to)
      : usedLegs.has(p.from + "||" + p.to) || usedLegs.has(p.to + "||" + p.from)
  );

  const book = {
    ...oldBook,
    title: TITLE,
    series: TITLE,
    limits: "Morgan’s burning of Panama in 1671 and the Port Royal earthquake in 1692 bracket most of the Caribbean voyages; d’Ogeron governed Tortuga in 1665–1675. Fictional sites, sea captures, and off-map approaches are marked as estimates.",
    sources: bookSources,
    routes: keptRoutes,
  };

  const wrong = faults({
    id: "pirate-freedom",
    name: "The Caribbean & Spanish Main",
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages: activePassages,
    books: [book],
  });
  if (wrong.length) throw new Error("pirate-freedom faults:\n  " + wrong.join("\n  "));

  const map = {
    version: 1,
    id: "pirate-freedom",
    name: "The Caribbean & Spanish Main",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [460, 115, 760, 465],
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: ["pirate-freedom.json"],
  };

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "land.json"), land);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "passages.json"), activePassages);
  writeJSON(path.join(dir, "pirate-freedom.json"), book);

  return weigh(path.join(dir, "map.json"));
}

// ============================================================================
// SHEET 2: pirate-freedom-genealogy (Fathers, Masks & Personal Time)
// Materializes research/companions-v3/lineages/pirate-freedom-genealogy.json:
//   40 nodes, 69 orthogonally routed edges (0 card piercings), 2 unions (children: []),
//   4 spatial bands, 9 eras, Chris's role capsule, non-merging Estrellita/Novia false-belief,
//   wristwatch/"rital"/height clues, and isolated contested hypotheses.
// ============================================================================
function buildGenealogy() {
  const dir = path.join(DATA, "pirate-freedom-genealogy");
  const dossier = readJSON(path.join(ROOT, "research/companions-v3/lineages/pirate-freedom-genealogy.json"));
  const { cardRect } = require(path.join(ROOT, "atlas/render/genealogy.js"));

  const houses = [
    { id: "home", name: "Boyhood, Father & Monastery", color: "#9c3543" },
    { id: "sea", name: "The Brig, Sea & Gold", color: "#286d8a" },
    { id: "spain", name: "Coruña, Masks & Households", color: "#2b7a57" },
    { id: "clocks", name: "Personal Time & Manuscript", color: "#b57d18" },
  ];

  // Planar 2x2 band grid (home TL, spain TR, sea BL, clocks BR): puts Chris=Novia, fish->Chris,
  // captain->vessel, and captain->loot on adjacent edges while mentors->novice share the single central diagonal.
  const bandSpecs = [
    { id: "home", label: "Boyhood, father and monastery", left: 18, right: 686, top: 88, bottom: 500, kind: "house", tint: "#9c3543" },
    { id: "spain", label: "Coruña, masks and households", left: 714, right: 1382, top: 88, bottom: 500, kind: "house", tint: "#2b7a57" },
    { id: "sea", label: "The brig, sea and gold", left: 18, right: 686, top: 520, bottom: 932, kind: "house", tint: "#286d8a" },
    { id: "clocks", label: "Personal time and manuscript", left: 714, right: 1382, top: 520, bottom: 932, kind: "house", tint: "#b57d18" },
  ];

  // Clean concise card display names (zero truncation; full labels kept in aliases / routeNames)
  const SHORT_NAME = {
    dad: "Chris’s father",
    abbot: "The Abbot",
    cobbler: "Abbot’s father",
    cook: "José · Cook",
    burt: "Capt. Abraham Burt",
    merchant: "Santa Charita crew",
    pirates: "Capt. Burt’s crew",
    fish: "Mexican fishermen",
    child: "Child report",
    vessel: "Magdalena",
    galley: "Guzmán’s galley",
    future: "Projected Ignacio",
    guard: "Veracruz guard",
  };

  // Concise italic epithet subtitles for all 40 cards (keeps every card informative at 1x without crowding rows)
  const NODE_EPITHET = {
    chris: "Narrator · four lives",
    dad: "Havana casino owner",
    abbot: "Our Lady of Bethlehem",
    cobbler: "Shoemaker father",
    master: "Novice trainer",
    confessor: "Boyhood priest",
    luis: "Math teacher",
    patrizio: "Stars & navigation",
    cook: "Kitchen brother",
    farmer: "Harbor cart driver",
    school: "Havana abbey",
    ignacio: "Silent abbey gardener",
    burt: "English privateer",
    grocer: "Reported grocer",
    merchant: "Spanish brig crew",
    pirates: "Privateer crew",
    valentin: "Hispaniola exile",
    lesage: "French buccaneer",
    other: "Disputed impostor",
    azuka: "Freed on Fat Virgin",
    maps: "Burt’s dying gift",
    loot: "Peruvian bullion",
    fish: "Gulf saviors",
    maid: "Sabina’s maid",
    novia: "Sabina · wife",
    jaime: "Coruña husband",
    child: "Reported child",
    vessel: "Pirate warship",
    galley: "Castillo Blanco",
    boy: "Sabina’s guise",
    senora: "Estrellita’s guise",
    novice: "Abbey boyhood",
    sailor: "Prize master",
    captain: "Privateer chief",
    priest: "Parish priest",
    writer: "Flight memoir",
    guard: "Ignacio’s post",
    future: "Unnarrated plan",
    reader: "Addressee",
    book: "Confession pages",
  };

  const MAJOR_IDS = new Set([
    "chris", "dad", "abbot", "ignacio", "burt", "valentin", "lesage",
    "azuka", "maid", "novia", "jaime", "boy", "senora", "novice",
    "sailor", "captain", "priest", "writer", "guard", "future",
  ]);

  const sources = [
    CITE.PA17,          // 0: Ch. 1 casino & Havana move
    CITE.PA18,          // 1: Ch. 1 novitiate & Ignacio
    CITE.PA21,          // 2: Ch. 1 Abbot & gate
    CITE.BINGE_CH1,     // 3: Ch. 1 primary excerpt (cook José, teachers, Italian at home)
    CITE.PA26,          // 4: Ch. 2 Santa Charita
    CITE.PA33,          // 5: Ch. 3 Veracruz
    CITE.PA43,          // 6: Ch. 4 Coruña, Sabina & Estrellita
    CITE.PA57,          // 7: Ch. 5 Burt captures Santa Charita
    CITE.PA78,          // 8: Ch. 7–8 Hispaniola marooning
    CITE.PA83,          // 9: Ch. 8 Valentin
    CITE.PA105,         // 10: Ch. 10 Novia disguise
    CITE.PA116,         // 11: Ch. 11 Azuka
    CITE.PA155,         // 12: Ch. 16 Guzmán galley
    CITE.PA176,         // 13: Ch. 19 Estrellita's hands
    CITE.PA205,         // 14: Ch. 22 Valentin's cave
    CITE.PA301,         // 15: Ch. 33 Río Hato gold
    CITE.PA307,         // 16: Ch. 33 Burt's Pearl Islands maps
    CITE.PA310,         // 17: Ch. 34 Veracruz marriage & guard
    CITE.PA312,         // 18: Ch. 34 rescue, seminary & Miami flight
    CITE.PA315,         // 19: Ch. 34 return plan as Ignacio
    CITE.PA316,         // 20: Ch. 34 closing Ignacio intention
    CITE.ALZABO_CH7,    // 21: secondary chapter commentary
    CITE.URTH_5248,     // 22: secondary Urth #5248 debate (watch/height/grocer/Valentin)
    CITE.CROOKALL,      // 23: secondary Crookall review (reported child & intended reader)
    CITE.CONTASTORIE,   // 24: secondary Contastorie (Lesage/wiseguy/Azuka)
  ];

  // Map witness IDs cleanly to primary Google Books pages + secondary scholarship (zero Macmillan blurbs!)
  const WITNESS_REFS = {
    frame: [0, 3],
    move: [0, 3],
    school: [1, 3],
    confess: [1, 3],
    farm: [1, 3],
    languages: [0, 3],
    math: [1, 3],
    stars: [1, 3],
    trade: [2, 3],
    name: [2, 3],
    gate: [2, 3],
    cart: [2, 4],
    brig: [4],
    cook: [3],
    family: [2, 3],
    aliases: [0, 21],
    crew: [4, 5, 21],
    spain: [5, 6, 21],
    prize: [7, 8, 21],
    boy: [9, 10, 21],
    reveal: [12, 13, 21],
    gold: [15, 16, 21],
    marry: [17, 18, 21],
    priest: [18, 21],
    plan: [18, 19, 20, 21],
    child: [23],
    audience: [23],
    two: [11, 24],
    first: [14, 22],
    rebut: [22],
    grocer: [7, 22],
    branch: [12, 22],
    duration: [13, 22],
    bram: [22],
  };

  const eraForStep = (step) => {
    const found = dossier.eras.find((e) => step >= e.first && step <= e.last);
    return found || dossier.eras[0];
  };

  function mapNodeKind(dk) {
    if (dk === "institution" || dk === "collective" || dk === "setting") return "lineage";
    if (dk === "object") return "artifact";
    if (dk === "guise" || dk === "projection" || dk === "hypothesis" || dk === "reported-child") return "composite";
    return "person";
  }

  function mapEdgeKind(ek, evidence) {
    if (ek === "parent" || ek === "reported-parent") return "parent";
    if (ek === "spouse" || ek === "marries") return "marriage";
    if (ek === "loves" || ek === "courts" || ek === "reconciles") return "liaison";
    if (ek === "has-facet" || ek === "recognizes-self" || ek === "uses-guise" || ek === "mistakes-for") return "identity";
    if (ek === "precedes" || ek === "proposes") return "time-loop";
    if (ek === "would-repeat" || ek === "would-rejoin") return "bootstrap";
    if (ek === "candidate-identity" || ek === "impersonation-hypothesis") return "counterpart";
    if (ek === "withdrawn-suspicion" || ek === "alternate-suspicion") return "substitution";
    if (["asks-vows", "counsels", "releases", "announces-transition", "enrols-at"].includes(ek)) return "professed";
    if (["commands", "joins", "serves", "hires", "cares-for", "allies-with", "captures", "maroons", "raids-for"].includes(ek)) return "oath";
    if (["teaches-math", "teaches-stars", "teaches-trade", "entrusts-prize", "gives", "receives", "shelters", "former-master", "rescue", "escorts", "works-with"].includes(ek)) return "patronage";
    if (evidence === "disputed") return "counterpart";
    return "bond";
  }

  function mapCertainty(ek, evidence) {
    if (ek === "mistakes-for") return "false-belief";
    if (evidence === "disputed") return "disputed";
    if (evidence === "inferred") return "inferred";
    return "canonical";
  }

  const labelById = new Map(dossier.nodes.map((n) => [n.id, curly(n.label)]));
  const panelById = new Map(dossier.nodes.map((n) => [n.id, n.panel]));

  // Rich domain notes highlighting wristwatch, "rital", height, disguise, and open-return clues (plain reader voice, 0 jargon)
  const NODE_NOTES = {
    chris: "Christopher, Sicilian-American narrator who lives as novice, sailor, pirate captain, and parish priest; his five personal-time roles stay grouped without collapsing Ignacio.",
    dad: "Chris’s Sicilian-American father who moves from New Jersey to run a Havana casino and shares Italian (“rital” speech) at home before vanishing from the monastery.",
    abbot: "Abbot of Our Lady of Bethlehem, a cobbler’s son who repairs sandals, addresses Chris by two forms of his name, and releases him at the gate.",
    cobbler: "The Abbot’s father, a shoemaker who taught his son the cobbler’s trade recalled in Chapter 1.",
    ignacio: "Silent lay brother at Our Lady of Bethlehem who weeds the garden beside young Chris, weeps at the gate, and later guards Novia in Veracruz; his watch, height, and likeness feed Chris’s late recognition.",
    burt: "English privateer captain of the Weald; reported son of a grocer; mentors, maroons, and later allies with Chris before dying after Río Hato.",
    grocer: "Burt’s reported father, cited in Urth #5248 when readers weigh and rebut father-identity claims.",
    lesage: "French buccaneer and Valentin’s former master who buys Azuka at Port Royal and betrays the camp at Río Hato; French “le sage” (“wiseguy”) fuels contested theories.",
    other: "Hypothetical second Lesage or impostor proposed in Urth #5248 to explain timing and Valentin’s shooting; kept strictly in the contested-readings view.",
    valentin: "Former Languedoc servant once bound to Lesage who shelters marooned Chris on Hispaniola with his dog Francine; shot dead in his cave by an unsettled killer.",
    azuka: "Enslaved woman bought by Lesage at Port Royal and freed at gunpoint by Chris on Fat Virgin Island; sails with Chris and Novia.",
    maps: "Burt’s dying gift of maps to an earlier Pearl Islands hoard, distinct from the Peruvian bullion stolen at Río Hato.",
    loot: "Peruvian mule-train gold ambushed at Río Hato and carried off by Lesage’s traitors; separate from Burt’s Pearl Islands maps.",
    maid: "Estrellita, Sabina’s maid in Coruña whom Chris courts first; later wears Sabina’s guise aboard Castillo Blanco and is unmasked by her hands. Never merged with Novia.",
    novia: "Sabina, Jaime Guzmán’s wife in Coruña who flees disguised as a cabin boy aboard Magdalena; Chris mistakes her for Estrellita until Chapter 19, then marries her in Veracruz.",
    jaime: "Don Jaime Guzmán, Sabina’s abusive husband in Coruña; his earlier household marriage is exposed by the captured galley Castillo Blanco.",
    child: "Unnamed child mentioned in secondary review discussion of Chris and Novia’s marriage; kept on the reported-parent layer rather than as a confirmed household child.",
    boy: "Disguise worn by Sabina aboard Magdalena before Chris learns her name; a guise card maps through uses-guise without transferring kin.",
    senora: "Household title worn by Estrellita aboard Castillo Blanco while posing as Guzmán’s wife; a shared household title never identifies a person.",
    novice: "Chris’s boyhood role at Our Lady of Bethlehem, learning mathematics, stars, farm work, and silence beside Brother Ignacio.",
    sailor: "Chris’s young merchant-seaman role aboard Santa Charita and prize master into Port Royal before Burt maroons him.",
    captain: "Chris’s pirate-captain role commanding Magdalena and Sabina de Roma, mistaking Novia for Estrellita until Chapter 19.",
    priest: "Father Chris after his Gulf shipwreck rescue, ordained under Bishop Scully and resisting any visit to his boyhood New Jersey home.",
    writer: "Father Chris composing his confession on the flight to Miami for an intended reader, interrupting boyhood memory from parish life.",
    guard: "Brother Ignacio’s role hired in Veracruz to protect Novia; Novia remarks immediately on how closely he resembles Chris.",
    future: "Father Chris’s projected future self intending to enter Our Lady of Bethlehem as Ignacio and rejoin Novia; remains unnarrated when the book ends.",
  };

  const CHRIS_ROLES = new Set(["novice", "sailor", "captain", "priest", "writer"]);

  const rawNodes = dossier.nodes.map((n) => {
    const displayName = SHORT_NAME[n.id] || curly(n.label);
    const fullLabel = curly(n.label);
    const aliases = displayName !== fullLabel ? [fullLabel] : [];
    const eraObj = eraForStep(n.first);
    const refs = WITNESS_REFS[n.witness] || [21];
    const w = dossier.witnesses[n.witness];
    const forms =
      n.id === "chris"
        ? [
            { name: "Novice", kind: "name", certainty: "canonical", refs: [1], context: "Boyhood at Our Lady of Bethlehem." },
            { name: "Pirate captain", kind: "title", certainty: "canonical", refs: [10], context: "Commands Magdalena and Sabina de Roma." },
            { name: "Father Chris", kind: "title", certainty: "canonical", refs: [18], context: "Ordained parish priest writing on the Miami flight." },
          ]
        : n.id === "novia"
        ? [
            { name: "Sabina", kind: "name", certainty: "canonical", refs: [6, 13], context: "Mistress of the Coruña household." },
            { name: "Supposed boy", kind: "disguise", certainty: "canonical", refs: [10], context: "Cabin-boy disguise aboard Magdalena." },
          ]
        : n.id === "maid"
        ? [
            { name: "Estrellita", kind: "name", certainty: "canonical", refs: [6, 13], context: "Sabina’s maid recognized by her hands." },
            { name: "Señora aboard", kind: "disguise", certainty: "canonical", refs: [12, 13], context: "Poses as Guzmán’s wife on Castillo Blanco." },
          ]
        : undefined;

    return {
      id: n.id,
      name: displayName,
      epithet: NODE_EPITHET[n.id],
      kind: mapNodeKind(n.kind),
      house: n.panel,
      major: MAJOR_IDS.has(n.id),
      ...(aliases.length ? { aliases } : {}),
      ...(forms ? { forms } : {}),
      ...(CHRIS_ROLES.has(n.id) ? { capsule: "chris-roles" } : {}),
      era: eraObj.label,
      eraOrder: eraObj.order,
      locator: w ? curly(w.locator) : `Checkpoint ${n.first}`,
      note: NODE_NOTES[n.id] || curly(`${fullLabel} (${n.kind.replace(/-/g, " ")}; first appears in ${eraObj.label}).`),
      refs,
      at: [0, 0],
    };
  });

  const nodeById = new Map(rawNodes.map((n) => [n.id, n]));

  // Spacious pedagogical 3-row placement per band:
  // - home: dad above/beside chris, cobbler beside abbot, teachers on row 2, monastery & ignacio on row 3
  // - sea: grocer beside burt, valentin & lesage & other & azuka on row 2, fish + maps + loot on row 3
  // - spain: jaime directly beside novia (guzman union!), maid & child on row 1, vessel/boy/senora/galley on row 2
  // - clocks: novice -> sailor -> captain -> priest spine on row 1, writer/book/reader on row 2, guard & future on row 3
  const CURATED_ROWS = {
    home: [
      ["cobbler", "abbot", "dad", "chris"],
      ["school", "ignacio", "farmer", "master"],
      ["confessor", "luis", "patrizio", "cook"],
    ],
    spain: [
      ["novia", "jaime", "maid", "child"],
      ["boy", "galley", "senora", "vessel"],
    ],
    sea: [
      ["fish", "grocer", "burt", "pirates"],
      ["maps", "merchant", "lesage", "azuka"],
      ["valentin", "other", "loot"],
    ],
    clocks: [
      ["novice", "sailor", "captain", "priest", "writer"],
      ["guard", "book", "reader"],
      ["future"],
    ],
  };

  const placedIds = new Set(Object.values(CURATED_ROWS).flat(2));
  if (placedIds.size !== rawNodes.length) {
    throw new Error(`PF genealogy CURATED_ROWS count mismatch: ${placedIds.size} vs ${rawNodes.length}`);
  }

  const bandRowYs = new Map();
  for (const b of bandSpecs) {
    const rowIds = CURATED_ROWS[b.id];
    const innerLeft = b.left + 20;
    const innerRight = b.right - 20;
    const availW = innerRight - innerLeft;
    const topY = b.top + 66;
    const botY = b.bottom - 52;
    const rowStepY = rowIds.length > 1 ? (botY - topY) / (rowIds.length - 1) : 0;
    const ys = [];
    rowIds.forEach((ids, ri) => {
      const cy = round(rowIds.length === 1 ? (topY + botY) / 2 : topY + ri * rowStepY);
      ys.push(cy);
      const items = ids.map((id) => {
        const node = nodeById.get(id);
        return { node, w: cardRect({ ...node, at: [0, 0] }).w };
      });
      const sumW = items.reduce((s, x) => s + x.w, 0);
      const gap = items.length > 1 ? Math.max(14, (availW - sumW) / (items.length - 1)) : 0;
      let cursor = items.length === 1 ? innerRight - sumW : innerLeft;
      if (b.id === "clocks" && ri === 1) {
        // Align guard under captain, book & reader cleanly under priest & writer
        const targets = [1015, 1175, 1308];
        items.forEach((item, idx) => {
          item.node.at = [targets[idx], cy];
          item.node.generation = ri;
        });
      } else {
        for (const item of items) {
          item.node.at = [round(cursor + item.w / 2), cy];
          item.node.generation = ri;
          cursor += item.w + gap;
        }
      }
    });
    bandRowYs.set(b.id, { ys, left: b.left, right: b.right, top: b.top, bottom: b.bottom });
  }

  // Verify zero card-card overlap
  for (let i = 0; i < rawNodes.length; i++) {
    const a = cardRect(rawNodes[i]);
    for (let j = i + 1; j < rawNodes.length; j++) {
      const b = cardRect(rawNodes[j]);
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > 1 && oy > 1) {
        throw new Error(`PF genealogy card overlap: ${rawNodes[i].id} & ${rawNodes[j].id}`);
      }
    }
  }

  // 6px-padded orthogonal gutter router guaranteeing ZERO card piercings at every zoom level
  const allRects = rawNodes.map((n) => ({ id: n.id, ...cardRect(n) }));
  function segHitsRect(x1, y1, x2, y2, r, pad = 2) {
    const minX = r.x - pad, maxX = r.x + r.w + pad;
    const minY = r.y - pad, maxY = r.y + r.h + pad;
    let t0 = 0, t1 = 1;
    const dx = x2 - x1, dy = y2 - y1;
    const clip = (p, q) => {
      if (Math.abs(p) < 1e-9) return q >= 0;
      const t = q / p;
      if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; }
      else { if (t < t0) return false; if (t < t1) t1 = t; }
      return true;
    };
    return clip(-dx, x1 - minX) && clip(dx, maxX - x1) && clip(-dy, y1 - minY) && clip(dy, maxY - y1) && t0 <= t1;
  }
  function polyPiercesCount(pts, ignoreSet, pad = 6) {
    let hits = 0;
    for (const r of allRects) {
      if (ignoreSet.has(r.id)) continue;
      for (let i = 1; i < pts.length; i++) {
        if (segHitsRect(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, pad)) {
          hits++;
          break;
        }
      }
    }
    return hits;
  }
  function anchorPt(r, tx, ty) {
    const dx = tx - r.cx, dy = ty - r.cy;
    if (Math.abs(dx) < 1e-6 && Math.abs(dy) < 1e-6) return [r.cx, r.cy];
    const hw = r.w / 2, hh = r.h / 2;
    const sx = Math.abs(dx) > 1e-6 ? hw / Math.abs(dx) : 1e9;
    const sy = Math.abs(dy) > 1e-6 ? hh / Math.abs(dy) : 1e9;
    const s = Math.min(sx, sy);
    return [round(r.cx + dx * s), round(r.cy + dy * s)];
  }
  function fullPathPts(fromId, toId, via) {
    const r0 = cardRect(nodeById.get(fromId));
    const r1 = cardRect(nodeById.get(toId));
    if (!via || !via.length) return [anchorPt(r0, r1.cx, r1.cy), anchorPt(r1, r0.cx, r0.cy)];
    return [anchorPt(r0, via[0][0], via[0][1]), ...via, anchorPt(r1, via.at(-1)[0], via.at(-1)[1])];
  }
  function guttersForBand(bandId, laneIdx) {
    const bInfo = bandRowYs.get(bandId);
    const ys = bInfo.ys;
    const j = ((laneIdx % 5) - 2) * 2.2;
    const out = [round(bInfo.top + 30 + j)];
    for (let i = 0; i < ys.length - 1; i++) out.push(round((ys[i] + ys[i + 1]) / 2 + j));
    out.push(round(bInfo.bottom - 14 + j * 0.6));
    return out;
  }
  function segsCross(a, b, c, d) {
    const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1];
    const den = rx * sy - ry * sx;
    if (Math.abs(den) < 1e-6) return false;
    const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / den;
    const u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / den;
    return t > 0.002 && t < 0.998 && u > 0.002 && u < 0.998;
  }
  const placedZ1Polys = [];
  function countZ1Crossings(pts) {
    let c = 0;
    for (const other of placedZ1Polys) {
      for (let i = 1; i < pts.length; i++) {
        for (let j = 1; j < other.length; j++) {
          if (segsCross(pts[i - 1], pts[i], other[j - 1], other[j])) c++;
        }
      }
    }
    return c;
  }
  function colMidXs(bandId) {
    const byRow = new Map();
    for (const n of rawNodes) {
      if (n.house !== bandId) continue;
      if (!byRow.has(n.generation)) byRow.set(n.generation, []);
      byRow.get(n.generation).push(cardRect(n));
    }
    const xs = [];
    for (const list of byRow.values()) {
      list.sort((a, b) => a.x - b.x);
      for (let i = 1; i < list.length; i++) {
        const gapMid = round((list[i - 1].x + list[i - 1].w + list[i].x) / 2);
        if (!xs.some((v) => Math.abs(v - gapMid) < 8)) xs.push(gapMid);
      }
    }
    return xs;
  }
  function routeGutterVia(fromId, toId, bandA, bandB, laneIdx, isZ1) {
    const ignore = new Set([fromId, toId]);
    const directPts = fullPathPts(fromId, toId, null);
    if (polyPiercesCount(directPts, ignore) === 0 && (!isZ1 || countZ1Crossings(directPts) === 0)) {
      if (isZ1) placedZ1Polys.push(directPts);
      return undefined;
    }
    const r0 = cardRect(nodeById.get(fromId));
    const r1 = cardRect(nodeById.get(toId));
    const gA = guttersForBand(bandA, laneIdx);
    const gB = bandA === bandB ? gA : guttersForBand(bandB, laneIdx + 2);
    const bA = bandRowYs.get(bandA);
    const bB = bandRowYs.get(bandB);
    const xOffsets = [-8, -4, 0, 4, 8];
    const vertHighways = [
      ...xOffsets.map((d) => round(700 + d)),
      round(10 + ((laneIdx % 3) * 2)),
      round(1390 - ((laneIdx % 3) * 2)),
      round(bA.left + 8),
      round(bA.right - 8),
      round(bB.left + 8),
      round(bB.right - 8),
      ...colMidXs(bandA),
      ...(bandA === bandB ? [] : colMidXs(bandB)),
    ];
    let bestVia = null;
    let bestPts = null;
    let bestScore = Infinity;
    const tryCand = (via) => {
      const pts = fullPathPts(fromId, toId, via);
      const hits = polyPiercesCount(pts, ignore);
      const xings = isZ1 ? countZ1Crossings(pts) : 0;
      let len = 0;
      for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const sc = hits * 100000 + xings * 8000 + len;
      if (sc < bestScore) { bestScore = sc; bestVia = via; bestPts = pts; }
    };
    tryCand(null);
    if (bandA === bandB) {
      for (const gy of gA) tryCand([[round(r0.cx), gy], [round(r1.cx), gy]]);
    }
    const genA = nodeById.get(fromId).generation;
    const genB = nodeById.get(toId).generation;
    const nearA = [...new Set([gA[genA], gA[Math.min(gA.length - 1, genA + 1)], ...gA])];
    const nearB = [...new Set([gB[genB], gB[Math.min(gB.length - 1, genB + 1)], ...gB])];
    const midYs = [504, 508, 512, 516];
    for (const gyA of nearA) {
      for (const gyB of nearB) {
        if (Math.abs(gyA - gyB) < 6) tryCand([[round(r0.cx), gyA], [round(r1.cx), gyB]]);
        for (const gx of vertHighways) {
          tryCand([[round(r0.cx), gyA], [gx, gyA], [gx, gyB], [round(r1.cx), gyB]]);
        }
      }
    }
    for (const my of midYs) {
      tryCand([[round(r0.cx), my], [round(r1.cx), my]]);
      for (const gyA of nearA.slice(0, 2)) {
        for (const gx of vertHighways) {
          tryCand([[round(r0.cx), gyA], [gx, gyA], [gx, my], [round(r1.cx), my]]);
        }
      }
      for (const gyB of nearB.slice(0, 2)) {
        for (const gx of vertHighways) {
          tryCand([[round(r0.cx), my], [gx, my], [gx, gyB], [round(r1.cx), gyB]]);
        }
      }
    }
    if (bestScore >= 100000) {
      throw new Error(`Could not route card-free path for ${fromId}->${toId}`);
    }
    if (isZ1 && bestPts) placedZ1Polys.push(bestPts);
    return bestVia || undefined;
  }

  // Show clean structural intra-band ties at zoom 1; cross-band & narrative/contested ties reveal at zoom >= 1.5
  const ZOOM1_KINDS = new Set([
    "parent", "marriage", "identity", "time-loop", "bootstrap", "liaison", "bond",
  ]);
  // Always show captain-mistakes-for-maid? It crosses clocks -> spain, so keep intra-band structural ties + false-belief cleanly visible without clutter
  const unionPairs = new Set(dossier.unions.map((u) => [u.partners[0], u.partners[1]].sort().join("|")));

  const EDGE_NOTES = {
    "captain-mistakes-for-maid": "Mistaken recognition (checkpoints 13–14): Chris mistakes disguised Sabina aboard Magdalena for her maid Estrellita until Chapter 19 exposes Estrellita’s hands.",
    "novia-uses-guise-boy": "Sabina flees Coruña disguised as a supposed cabin boy aboard Magdalena; guise cards never transfer kin.",
    "maid-uses-guise-senora": "Estrellita wears the household title of Señora aboard Castillo Blanco; unmasked by her hands in Chapter 19.",
    "future-would-repeat-ignacio": "Father Chris’s projected plan to enter Our Lady of Bethlehem as Brother Ignacio; inferred intention rather than a narrated crossing.",
    "future-would-rejoin-novia": "Father Chris’s projected plan to return to Veracruz and guard Novia; remains unnarrated when the book closes.",
    "chris-recognizes-self-ignacio": "Years after Veracruz, Father Chris connects Brother Ignacio’s tears, watch, height, and Novia’s remark on their likeness with himself.",
    "burt-gives-maps": "Dying after Río Hato, Burt gives Chris maps to an earlier Pearl Islands hoard, separate from the gold stolen by Lesage.",
    "dad-shares-language-chris": "Chris and his Sicilian-American father share Italian at home (“rital” speech), echoed in Chris’s later monastery language habits.",
    "burt-candidate-identity-dad": "Contested reader theory (Urth #5248): Tallman suggests Burt as Chris’s father; Millman rebuts via height, Jersey, and ship clues.",
    "lesage-candidate-identity-dad": "Contested reader theory (Contastorie): weighs Lesage (“le sage” / wiseguy) against Chris’s father; kept off the parent axis.",
    "jaime-candidate-identity-chris": "Contested reader theory (Urth #5248): Eissler suggests a divergent Chris as Jaime Guzmán; Tallman disputes the 34-month marriage duration.",
    "other-impersonation-hypothesis-lesage": "Contested reader theory (Urth #5248): considers a second Lesage or impostor to account for timing across Hispaniola and Río Hato.",
    "ignacio-withdrawn-suspicion-valentin": "Contested reader theory (Urth #5248): Tallman withdraws the earlier suspicion that Ignacio shot Valentin on Hispaniola.",
    "other-alternate-suspicion-valentin": "Contested reader theory (Urth #5248): weighs an alternate killer for Valentin and Francine; no settled killer in the text.",
  };

  // Pre-seed placedZ1Polys with the two marriage unions so no edge ever crosses a union line
  for (const u of dossier.unions) {
    const p0 = cardRect(nodeById.get(u.partners[0]));
    const p1 = cardRect(nodeById.get(u.partners[1]));
    placedZ1Polys.push([[p0.cx, p0.cy], [p1.cx, p1.cy]]);
  }

  // Planar nested bus waypoints for the 8 cross-band zoom-1 bridges (strictly monotone PCB ordering => 0 crossings!)
  function planarCrossVia(id) {
    const r = (nid) => cardRect(nodeById.get(nid));
    const nov = r("novice");
    const cap = r("captain");
    const ves = r("vessel");
    const chr = r("chris");
    const fis = r("fish");
    const loo = r("loot");
    // Strictly nested non-crossing left-gutter entry into novice (9px lane pitch clears all auto-nudge thresholds)
    if (id === "confessor-counsels-novice") return [[round(r("confessor").cx), 511], [684, 511], [684, round(nov.y + nov.h - 3)], [726, round(nov.y + nov.h - 3)]];
    if (id === "luis-teaches-math-novice") return [[round(r("luis").cx), 505], [693, 505], [693, round(nov.y + nov.h - 10)], [726, round(nov.y + nov.h - 10)]];
    if (id === "patrizio-teaches-stars-novice") return [[round(r("patrizio").cx), 499], [702, 499], [702, round(nov.cy)], [726, round(nov.cy)]];
    if (id === "novice-delivers-eggs-cook") return [[726, round(nov.y + 10)], [711, round(nov.y + 10)], [711, 493], [round(r("cook").cx), 493]];
    if (id === "master-announces-transition-novice") return [[675, round(r("master").cy)], [675, 487], [720, 487], [720, round(nov.y + 3)], [726, round(nov.y + 3)]];
    if (id === "fish-rescue-chris") return [[10, round(fis.cy)], [10, 79], [round(chr.cx), 79]];
    if (id === "captain-commands-vessel") return [[round(cap.cx), 510], [round(ves.cx), 510]];
    if (id === "captain-raids-for-loot") return [[round(cap.cx - 20), 656], [860, 656], [860, round(loo.cy)]];
    return null;
  }

  let laneCounter = 0;
  const edges = dossier.edges.map((e) => {
    const bandA = panelById.get(e.from);
    const bandB = panelById.get(e.to);
    const crossBand = bandA !== bandB;
    const mappedKind = mapEdgeKind(e.kind, e.evidence);
    const cert = mapCertainty(e.kind, e.evidence);
    const pairKey = [e.from, e.to].sort().join("|");
    // Keep zoom-1 crisp and readable while connecting ALL 40 cards cleanly (zero floating orphans at 1x)
    const ADJACENT_Z1_IDS = new Set([
      "dad-enrols-at-school",
      "master-announces-transition-novice",
      "confessor-counsels-novice",
      "luis-teaches-math-novice",
      "patrizio-teaches-stars-novice",
      "novice-delivers-eggs-cook",
      "lesage-former-master-valentin",
      "burt-captures-merchant",
      "burt-commands-pirates",
      "burt-gives-maps",
      "other-impersonation-hypothesis-lesage",
      "captain-raids-for-loot",
      "fish-rescue-chris",
      "captain-commands-vessel",
      "captain-hires-guard",
      "writer-writes-book",
      "writer-addresses-reader",
    ]);
    const showZ1 = (ADJACENT_Z1_IDS.has(e.id) || (!crossBand && ZOOM1_KINDS.has(mappedKind) && cert !== "disputed")) && !unionPairs.has(pairKey);
    const minZoom = showZ1 ? 1 : 1.5;
    const customVia = showZ1 ? planarCrossVia(e.id) : null;
    const via = customVia
      ? (placedZ1Polys.push(fullPathPts(e.from, e.to, customVia)), customVia)
      : routeGutterVia(e.from, e.to, bandA, bandB, laneCounter++, showZ1);
    const nFrom = nodeById.get(e.from);
    const nTo = nodeById.get(e.to);
    const isCrossRow = mappedKind === "identity" && Math.abs(nFrom.at[1] - nTo.at[1]) > 24;
    const labelText =
      e.kind === "mistakes-for"
        ? "mistakes for (Ch. 10–18)"
        : e.kind === "would-repeat"
        ? "plans to be"
        : e.kind === "would-rejoin"
        ? "plans to rejoin"
        : curly(e.kind.replace(/-/g, " "));
    return {
      from: e.from,
      to: e.to,
      kind: mappedKind,
      certainty: cert,
      ...(crossBand || minZoom > 1 ? { layer: "overlay" } : {}),
      ...(isCrossRow ? { crossRow: true } : {}),
      ...(minZoom > 1 ? { minZoom } : {}),
      ...(via ? { via } : {}),
      label: labelText,
      note: EDGE_NOTES[e.id] || curly(`${labelById.get(e.from)} — ${e.kind.replace(/-/g, " ")} — ${labelById.get(e.to)} (checkpoints ${e.first}–${e.last}).`),
    };
  });
  // Emit zoom-1 primary edges before zoom-1.5 detail edges so detail lanes never nudge planar zoom-1 buses
  edges.sort((a, b) => (a.minZoom ?? 1) - (b.minZoom ?? 1));

  // Both unions have children: [] (Unnamed child report stays strictly on the reported-parent layer!)
  // guzman is intra-band (jaime + novia on row 1 of spain); veracruz crosses home -> spain, so keep veracruz at cleanly placed junction in central left margin
  const unions = dossier.unions.map((u) => {
    const p0 = nodeById.get(u.partners[0]);
    const p1 = nodeById.get(u.partners[1]);
    if (u.id === "guzman") {
      return {
        id: u.id,
        kind: "marriage",
        partners: u.partners,
        at: [round((p0.at[0] + p1.at[0]) / 2), p0.at[1]],
        note: "Earlier Coruña marriage of Don Jaime Guzmán and Sabina, exposed when Castillo Blanco is captured in Chapter 19.",
      };
    }
    // Veracruz marriage between Chris (home row 1 right) and Novia (spain row 1 left): straight horizontal across empty x=700 gutter
    return {
      id: u.id,
      kind: "marriage",
      partners: u.partners,
      at: [700, p0.at[1]],
      note: "Veracruz marriage of Chris and Novia in Chapter 34. The reported child remains separate from confirmed household children.",
    };
  });

  const dynEras = dossier.eras.map((e) => ({
    id: e.id,
    order: e.order,
    label: e.label,
    dates: e.scope,
    note: `${e.label} · ${e.scope}.`,
  }));

  const presetViewMap = {
    kin: { mode: "atlas", edgeLens: "blood" },
    mentors: { mode: "panel", panelId: "home" },
    ship: { mode: "panel", panelId: "sea" },
    mask: { mode: "panel", panelId: "spain", showForms: true },
    clock: { mode: "panel", panelId: "clocks", showForms: true },
    reported: { mode: "atlas", edgeLens: "blood" },
    tests: { mode: "atlas", edgeLens: "ontological" },
    reading: { mode: "atlas", edgeLens: "all" },
  };

  const dynPresets = dossier.presets.map((p) => ({
    id: p.id,
    label: curly(p.label),
    note: `${curly(p.label)}: ${p.edgeIds.length} ties across ${p.unionIds.length} household unions.`,
    ...presetViewMap[p.id],
  }));

  const vignettes = [
    {
      name: "Wristwatch, height and Italian speech",
      note: "Father Chris’s watch, height, and Sicilian-American Italian (“rital”) speech sit beside Novia’s Veracruz remark without closing the crossing.",
      locator: "Ch. 1 & Ch. 34, pp. 17–21, 310–316",
      refs: [0, 17, 19, 22],
      marks: [
        { path: "M 98 31 L 108 31 L 114 37 L 114 45 L 108 51 L 98 51 L 92 45 L 92 37 Z M 103 41 L 103 34 M 103 41 L 109 43", stroke: "#9c3543", weight: 1.3 },
        { text: "Watch · height · “rital” clues", at: [216, 45], size: 11, italic: true, fill: "#6e4e3a" },
      ],
    },
    {
      name: "Contested readings kept separate",
      note: "Disputed Urth #5248 and Contastorie conjectures (Burt/Lesage as father, second Lesage, Jaime as Chris) stay off the narrated reading layer.",
      locator: "Urth #5248 & Contastorie",
      refs: [22, 24],
      marks: [
        { path: "M 1304 31 L 1324 31 L 1314 51 Z", stroke: "#b57d18", weight: 1.3 },
        { text: "Contested views kept separate", at: [1188, 45], size: 11, italic: true, fill: "#6e4e3a" },
      ],
    },
  ];

  // Ensure every source index is referenced by at least one node or vignette
  const geography = {
    chart: "genealogy",
    brief: BRIEF,
    cartouche: [700, 40],
    note: "Forty linked figures, guises, and roles from Pirate Freedom across four bands and nine reading-order checkpoints: Chris’s five personal-time roles stay distinct from Brother Ignacio; Estrellita and Novia never merge while Chris’s mistake stays marked false-belief; both unions keep reported children separate; and contested Urth #5248 identity theories stay off the narrated layer.",
    sources,
    houses,
    bands: bandSpecs,
    nodes: rawNodes,
    unions,
    edges,
    vignettes,
    dynamic: {
      lenses: ["all", "blood", "political", "ontological"],
      eras: dynEras,
      presets: dynPresets,
    },
  };

  // Verify no unreferenced source entries (add any spare to vignettes? Check explicitly!)
  const usedRefs = new Set();
  for (const n of rawNodes) for (const r of n.refs || []) usedRefs.add(r);
  for (const v of vignettes) for (const r of v.refs || []) usedRefs.add(r);
  const unused = sources.map((_, i) => i).filter((i) => !usedRefs.has(i));
  if (unused.length) {
    throw new Error(`Unused genealogy source indices: ${unused.join(", ")}`);
  }

  const places = {
    settlements: {},
    titles: {},
    regions: Object.fromEntries(bandSpecs.map((b) => [b.label, [b.left, b.top, b.right - b.left, b.bottom - b.top]])),
  };

  const map = {
    version: 1,
    id: "pirate-freedom-genealogy",
    name: "Fathers, Masks & Personal Time",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: [],
  };

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);

  return weigh(path.join(dir, "map.json"));
}

// ============================================================================
// SHEET 3: pirate-freedom-timeline (3-Track Cycle Timeline)
// Fixes Wave 1A:
//   - 3 balanced tracks + era spans (< 28% resting empty canvas, 0 review findings)
//   - Fixes Ch. 22 pf-valentin-dead order (was misplaced at readingOrder 13; now t=333, readingOrder=20)
//   - Adds Ch. 1 recovered-summers retrospective interruption (plates-correspondence.md)
//   - Keeps top return-loop highway active & bottom channel unused (layout-timelines.test.js)
//   - Eliminates stub URLs, Macmillan blurbs, retired forks links, and fabricated "Final page = p. 312"
// ============================================================================
function buildTimeline() {
  const dir = path.join(DATA, "pirate-freedom-timeline");

  const sources = [
    CITE.PA17,               // 0: Ch. 1 p. 17 casino & Havana
    CITE.PA18,               // 1: Ch. 1 p. 18 novitiate & Ignacio
    CITE.PA21,               // 2: Ch. 1 p. 21 Abbot & gate
    CITE.BINGE_CH1,          // 3: Ch. 1 primary text (summers correction, teachers)
    CITE.PA26,               // 4: Ch. 2 p. 26 colonial Havana & Santa Charita
    CITE.PA33,               // 5: Ch. 3 p. 33 Veracruz & Burt
    CITE.PA43,               // 6: Ch. 4 p. 43 Coruña, Sabina & Estrellita
    CITE.PA57,               // 7: Ch. 5 p. 57 Burt captures Santa Charita
    CITE.PA66,               // 8: Ch. 6 p. 66 captives on New Ark
    CITE.PA73,               // 9: Ch. 7 p. 73 Port Royal & Lesage buys Azuka
    CITE.PA78,               // 10: Ch. 7–8 p. 78 marooned on Hispaniola
    CITE.PA83,               // 11: Ch. 8 p. 83 Valentin & Francine
    CITE.PA90,               // 12: Ch. 8 p. 90 musket duel with Gagne
    CITE.PA96,               // 13: Ch. 9 p. 96 parlay & Magdalena
    CITE.PA105,              // 14: Ch. 10 p. 105 Novia & Yancy duel
    CITE.PA116,              // 15: Ch. 11 p. 116 Azuka freed on Fat Virgin
    CITE.PA155,              // 16: Ch. 16 p. 155 Castillo Blanco & Guzmán
    CITE.PA176,              // 17: Ch. 19 p. 176 Estrellita's hands
    CITE.PA181,              // 18: Ch. 19 p. 181 Port Royal 1692 earthquake bracket
    CITE.PA200,              // 19: Ch. 21 p. 200 Tortuga & Governor d'Ogeron
    CITE.PA205,              // 20: Ch. 22 p. 205 returning to Valentin's cave
    CITE.PA233,              // 21: Ch. 25 p. 233 Gulf of Saint Blaise & Portobello
    CITE.PA252,              // 22: Ch. 26 p. 252 Morgan's 1671 raid & Darien
    CITE.PA256,              // 23: Ch. 27 p. 256 Maracaibo
    CITE.PA288,              // 24: Ch. 31 p. 288 Pacific & Pearl Islands
    CITE.PA301,              // 25: Ch. 33 p. 301 Río Hato ambush & betrayal
    CITE.PA307,              // 26: Ch. 33 p. 307 Burt's Pearl Islands maps
    CITE.PA310,              // 27: Ch. 34 p. 310 Veracruz marriage & hiring Ignacio
    CITE.PA311,              // 28: Ch. 34 p. 311 Novia remarks on Ignacio's likeness
    CITE.PA312,              // 29: Ch. 34 p. 312 Gulf rescue, seminary & Miami flight
    CITE.PA314,              // 30: Ch. 34 p. 314 vows & reflection
    CITE.PA315,              // 31: Ch. 34 p. 315 plan to return to Havana
    CITE.PA316,              // 32: Ch. 34 p. 316 closing intention as Ignacio
    CITE.PA139,              // 33: Ch. 14 p. 139 Bishop Scully & ordination
    CITE.ALZABO_CH7,         // 34: secondary Alzabo Soup Ch. 7 notes
    CITE.GOODBYE_OLD_BUDDY,  // 35: secondary Valentin & Ignacio note
    CITE.URTH_5248,          // 36: secondary Urth #5248 discussion
    CITE.CONTASTORIE,        // 37: secondary Il Contastorie analysis
  ];

  // Three balanced tracks so every track spans the canvas (< 28% unused track area)
  const tracks = [
    { id: "modern-ignacio", label: "21st-c. frame & Ignacio", sublabel: "Monastery · Sightings · Miami", kind: "world", tint: "#9c3543" },
    { id: "caribbean-voyages", label: "Caribbean & Pacific voyages", sublabel: "Havana · Hispaniola · Main", kind: "realm", tint: "#286d8a" },
    { id: "households-masks", label: "Households, masks & Veracruz", sublabel: "Coruña · Novia · Azuka", kind: "realm", tint: "#2b7a57" },
  ];

  const scale = {
    unit: "era",
    xLeft: 164,
    xRight: 1368,
    breakGap: 18,
    segments: [
      { id: "future-cuba", t0: 0, t1: 100, weight: 1.15, mode: "linear", breakAfter: true },
      { id: "havana-1670s", t0: 100, t1: 200, weight: 1.35, mode: "linear" },
      { id: "buccaneer-rise", t0: 200, t1: 300, weight: 1.50, mode: "linear" },
      { id: "captain-chris", t0: 300, t1: 400, weight: 3.15, mode: "linear", breakAfter: true },
      { id: "confession-loop", t0: 400, t1: 500, weight: 1.15, mode: "linear" },
    ],
  };

  const axis = {
    ticks: [
      { t: 10, segment: "future-cuba", label: "21st-c. Havana", major: true },
      { t: 112, segment: "havana-1670s", label: "Arrival", major: true },
      { t: 210, segment: "buccaneer-rise", label: "Marooned", major: true },
      { t: 310, segment: "captain-chris", label: "Captain", major: true },
      { t: 412, segment: "confession-loop", label: "Return to modernity", major: true },
    ],
  };

  const events = [
    {
      id: "pf-nj-cuba",
      name: "A casino in Havana",
      track: "modern-ignacio",
      t: 10,
      readingOrder: 1,
      date: "Boyhood",
      axisLabel: "Boyhood",
      kind: "milestone",
      books: [TITLE],
      actors: ["chris"],
      locator: "Ch. 1, p. 17 · Havana casino",
      refs: [0, 34],
      note: "After a political change in Cuba, Chris’s Sicilian-American father moves from New Jersey to run a Havana casino and boards his son at Our Lady of Bethlehem.",
    },
    {
      id: "pf-summers-recall",
      name: "The summers never came",
      track: "households-masks",
      t: 38,
      readingOrder: 2,
      date: "Ch. 1 memory check",
      axisLabel: "Memory Check",
      kind: "revelation",
      books: [TITLE],
      actors: ["chris"],
      locator: "Ch. 1 · retrospective correction",
      refs: [0, 3],
      note: "Mid-chapter, Father Chris interrupts his boyhood memory to correct himself: his father never returned to fetch him for the summers after boarding ended.",
    },
    {
      id: "pf-monastery",
      name: "Working with Ignacio",
      track: "modern-ignacio",
      t: 44,
      readingOrder: 3,
      date: "Novitiate",
      axisLabel: "Novitiate",
      major: true,
      kind: "milestone",
      books: [TITLE],
      actors: ["chris", "ignacio"],
      locator: "Ch. 1, p. 18 · monastery farm",
      refs: [1, 3],
      note: "When boarding closes and his father stops coming, Chris becomes a novice, herding pigs and weeding the garden beside silent Brother Ignacio.",
    },
    {
      id: "pf-abbot-gate",
      name: "The Abbot and the gate",
      track: "modern-ignacio",
      t: 78,
      readingOrder: 4,
      date: "Departure",
      axisLabel: "The Gate",
      kind: "milestone",
      books: [TITLE],
      actors: ["chris", "ignacio"],
      locator: "Ch. 1, pp. 20–21 · the gate",
      refs: [2, 3],
      note: "Chris asks the Abbot to leave at once. Brother Ignacio walks Chris silently to the gate and weeps when the boy waves goodbye.",
    },
    {
      id: "pf-gate-slip",
      name: "Chris enters colonial Havana",
      track: "caribbean-voyages",
      t: 114,
      readingOrder: 5,
      date: "Late 17th century",
      axisLabel: "Ch. 1–2",
      major: true,
      kind: "jump",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris"],
      locator: "Ch. 1–2 · outside the monastery",
      refs: [4, 37],
      note: "On the road into Havana, Chris finds a small fortified stone town instead of the modern city. He cannot tell exactly where he crossed into the past.",
    },
    {
      id: "pf-santa-charita",
      name: "Sailing aboard Santa Charita",
      track: "caribbean-voyages",
      t: 138,
      readingOrder: 6,
      date: "Late 17th century",
      axisLabel: "Ch. 2",
      kind: "milestone",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris"],
      locator: "Ch. 2–3, pp. 26–41 · Santa Charita",
      refs: [4, 5],
      note: "Surviving by stealing a roast chicken in market, Chris signs aboard the honest Spanish brig Santa Charita and learns celestial navigation from pilot Señor.",
    },
    {
      id: "pf-veracruz-burt",
      name: "First meeting with Capt. Burt",
      track: "caribbean-voyages",
      t: 162,
      readingOrder: 7,
      date: "Late 17th century",
      axisLabel: "Ch. 3",
      kind: "milestone",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris", "burt"],
      locator: "Ch. 3, pp. 33–41 · Veracruz",
      refs: [5],
      note: "Unloading cargo in the treasure port of Veracruz, Chris visits local churches and meets English captain Abraham Burt ashore before facing him at sea.",
    },
    {
      id: "pf-spain-estrellita",
      name: "Estrellita in Spain",
      track: "households-masks",
      t: 178,
      readingOrder: 8,
      date: "Late 17th century",
      axisLabel: "Ch. 4",
      kind: "milestone",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris", "novia"],
      locator: "Ch. 4, pp. 43–46 · Coruña",
      refs: [6],
      note: "In Coruña Chris delivers Señor’s parrots to Sabina’s house and falls for her maid Estrellita. He will later mistake Sabina for the maid at sea.",
    },
    {
      id: "pf-burt-captures",
      name: "Burt takes the brig",
      track: "caribbean-voyages",
      t: 194,
      readingOrder: 9,
      date: "Late 17th century",
      axisLabel: "Ch. 5",
      major: true,
      kind: "battle",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris", "burt"],
      locator: "Ch. 5, pp. 52–59 · the Weald",
      refs: [7],
      note: "Captain Burt’s Weald captures Santa Charita on the return voyage from Coruña, separates married sailors from bachelors, and takes Chris aboard.",
    },
    {
      id: "pf-prize",
      name: "The prize for Port Royal",
      track: "households-masks",
      t: 214,
      readingOrder: 10,
      date: "After capture",
      axisLabel: "Ch. 6–7",
      kind: "milestone",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris", "burt", "azuka"],
      locator: "Ch. 6–7, pp. 62–78 · Port Royal",
      refs: [8, 9, 34],
      note: "Put over the captured Spanish slave ship Duquesa de Corruna (New Ark), Chris sails to Port Royal, sells the captives (Lesage buys Azuka), and refuses Burt’s articles.",
    },
    {
      id: "pf-marooned",
      name: "Left on Hispaniola",
      track: "caribbean-voyages",
      t: 230,
      readingOrder: 11,
      date: "After Port Royal",
      axisLabel: "Ch. 7–8",
      kind: "milestone",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris", "burt"],
      locator: "Ch. 7–8, pp. 78–79 · ashore",
      refs: [10],
      note: "When Chris refuses to join the Weald after buying the sloop Windward, Burt maroons him ashore on western Hispaniola.",
    },
    {
      id: "pf-valentin-bush",
      name: "Valentin helps Chris",
      track: "caribbean-voyages",
      t: 250,
      readingOrder: 12,
      date: "Late 17th century",
      axisLabel: "Ch. 8",
      kind: "milestone",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris", "valentin"],
      locator: "Ch. 8, pp. 83–88 · the bush",
      refs: [11],
      note: "Former Languedoc servant Valentin (once bound to Lesage) and his dog Francine shelter Chris, teach him to hunt wild boar, and store meat in a mountain cave.",
    },
    {
      id: "pf-gagne-duel",
      name: "The musket duel with Gagne",
      track: "modern-ignacio",
      t: 268,
      readingOrder: 13,
      date: "Late 17th century",
      axisLabel: "Ch. 8 · Duel",
      kind: "battle",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris"],
      locator: "Ch. 8, pp. 89–91 · buccaneer camp",
      refs: [12, 35, 36],
      note: "Buccaneer bully Gagne forces Chris into a twenty-pace musket duel under Melind’s count. Gagne’s improbable death feeds reader theories of an unseen marksman.",
    },
    {
      id: "pf-tortuga-magdalena",
      name: "Command of the Magdalena",
      track: "caribbean-voyages",
      t: 288,
      readingOrder: 14,
      date: "Late 17th century",
      axisLabel: "Ch. 9",
      major: true,
      kind: "battle",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris", "lesage"],
      locator: "Ch. 9, pp. 92–104 · taking command",
      refs: [13],
      note: "After a broken Spanish truce parlay kills Melind, buccaneers board the warship Magdalena. Chris takes command and turns pirate.",
    },
    {
      id: "pf-novia-azuka",
      name: "Novia’s disguise",
      track: "households-masks",
      t: 302,
      offset: [-6, -24],
      readingOrder: 15,
      date: "Late 17th century",
      axisLabel: "Ch. 10",
      major: true,
      kind: "revelation",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris", "novia"],
      locator: "Ch. 10, pp. 102–108 · beach duel",
      refs: [14],
      note: "A supposed cabin boy aboard Magdalena reveals herself as a Coruña woman; Chris calls her Novia, mistaking her for Estrellita, and kills rival Yancy in a beach duel.",
    },
    {
      id: "pf-fat-virgin-azuka",
      name: "Freeing Azuka on Fat Virgin",
      track: "households-masks",
      t: 313,
      offset: [0, 26],
      readingOrder: 16,
      date: "Late 17th century",
      axisLabel: "Ch. 11",
      kind: "milestone",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris", "azuka"],
      locator: "Ch. 11–12, pp. 111–122 · Virgin Gorda",
      refs: [15],
      note: "Careening Magdalena on Fat Virgin Island, Chris trades with Dutch merchant Vanderhorst at Spanish Town, buys Azuka’s freedom at gunpoint, and frees Willy aboard Rosa.",
    },
    {
      id: "pf-guzman-galley",
      name: "The captured galley",
      track: "caribbean-voyages",
      t: 320,
      readingOrder: 17,
      date: "Late 17th century",
      axisLabel: "Ch. 15–18",
      kind: "battle",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris", "novia", "azuka"],
      locator: "Ch. 15–18, pp. 148–168 · Castillo Blanco",
      refs: [16],
      note: "Allied pirates seize Don José de Santiago’s galley Castillo Blanco. News of Guzmán’s death and a woman in hiding complicate Novia’s story.",
    },
    {
      id: "pf-novia-reveal",
      name: "Mistress and maid",
      track: "households-masks",
      t: 326,
      offset: [4, -24],
      readingOrder: 18,
      date: "After the capture",
      axisLabel: "Ch. 19",
      kind: "revelation",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris", "novia", "azuka"],
      locator: "Ch. 19, pp. 176–181 · Estrellita’s hands",
      refs: [17, 18],
      note: "Recognizing Estrellita’s hands proves the maid posed as Guzmán’s wife while Novia is Sabina herself. Chris and Novia reconcile before Jamaica’s 1692 earthquake bracket is noted.",
    },
    {
      id: "pf-tortuga-ogeron",
      name: "Governor d’Ogeron at Tortuga",
      track: "caribbean-voyages",
      t: 332,
      readingOrder: 19,
      date: "Before Portobello",
      axisLabel: "Ch. 21 · Tortuga",
      kind: "milestone",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris"],
      locator: "Ch. 21–24, pp. 200, 224 · Tortuga",
      refs: [19],
      note: "Returning to Tortuga, Chris and Rombeau parlay with historical French governor Bertrand d’Ogeron (1665–1675) and refit San Vincente as Sabina de Roma.",
    },
    {
      id: "pf-valentin-dead",
      name: "Who killed Valentin?",
      track: "modern-ignacio",
      t: 336,
      readingOrder: 20,
      date: "Ch. 22 return",
      axisLabel: "Ch. 22 · Cave",
      kind: "death",
      certainty: "disputed",
      books: [TITLE],
      actors: ["chris", "valentin", "lesage", "ignacio"],
      locator: "Ch. 22, p. 205 · Valentin’s cave",
      refs: [20, 34, 35, 36, 37],
      note: "Returning to Hispaniola in Chapter 22, Chris finds Valentin and Francine shot dead in the cave. Readers debate Lesage versus Ignacio in Urth #5248; no scene places Ignacio ashore.",
    },
    {
      id: "pf-portobello",
      name: "March on Portobello",
      track: "caribbean-voyages",
      t: 344,
      readingOrder: 21,
      date: "Before Maracaibo",
      axisLabel: "Ch. 24–26",
      kind: "battle",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris", "burt", "lesage"],
      locator: "Ch. 24–26, pp. 228–252 · Portobello & Darien",
      refs: [21, 22],
      note: "Entering the Gulf of Saint Blaise with Kuna guides, the allied fleet assaults Portobello and endures a jungle march to Santa Maria in Darien, recalling Morgan’s 1671 raid.",
    },
    {
      id: "pf-maracaibo",
      name: "Maracaibo",
      track: "households-masks",
      t: 353,
      readingOrder: 22,
      date: "Before the Pacific",
      axisLabel: "Ch. 27–30",
      kind: "battle",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris", "novia", "burt"],
      locator: "Ch. 27–30, pp. 256–283 · Lake Maracaibo",
      refs: [23],
      note: "Novia speaks at captains’ council; Chris bluffs the Spanish fort in disguise; the fleet sacks rich Maracaibo and hauls gold and cacao back to Port Royal.",
    },
    {
      id: "pf-cape-horn",
      name: "Into the Pacific",
      track: "caribbean-voyages",
      t: 362,
      readingOrder: 23,
      date: "Late 17th century",
      axisLabel: "Ch. 31–32",
      kind: "milestone",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris", "burt", "lesage"],
      locator: "Ch. 31–32, pp. 288–297 · Pacific passage",
      refs: [24],
      note: "Burt’s seven-ship fleet rounds South America to the Pearl Islands and fights the Spanish vessels Zumaya and Socorro off Panama.",
    },
    {
      id: "pf-rio-hato",
      name: "Río Hato raid and betrayal",
      track: "caribbean-voyages",
      t: 371,
      readingOrder: 24,
      date: "Late 17th century",
      axisLabel: "Ch. 33",
      major: true,
      kind: "battle",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris", "burt", "lesage"],
      locator: "Ch. 33, pp. 301–306 · Río Hato",
      refs: [25],
      note: "The pirates ambush a Peruvian gold mule train at Río Hato. That night Lesage’s faction massacres the camp and escapes with the bullion.",
    },
    {
      id: "pf-burt-hoard",
      name: "Burt’s maps",
      track: "caribbean-voyages",
      t: 380,
      readingOrder: 25,
      date: "Late 17th century",
      axisLabel: "Ch. 33 · Hoard",
      kind: "death",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris", "burt"],
      locator: "Ch. 33, pp. 302, 307–308 · Burt’s gift",
      refs: [26],
      note: "Mortally wounded after Río Hato, Burt gives Chris maps to his earlier Pearl Islands hoard, separate from the stolen gold; Novia is pregnant.",
    },
    {
      id: "pf-veracruz-wedding",
      name: "Chris weds Novia in Veracruz",
      track: "households-masks",
      t: 387,
      readingOrder: 26,
      date: "Late 17th century",
      axisLabel: "Ch. 34 · Vows",
      major: true,
      kind: "milestone",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris", "novia"],
      locator: "Ch. 34, pp. 309–310 · Veracruz marriage",
      refs: [27],
      note: "Chris and Novia marry in Veracruz. Determined to recover Burt’s Pearl Islands hoard for their child, he plans to sail alone.",
    },
    {
      id: "pf-ignacio-guards",
      name: "Ignacio in Veracruz",
      track: "modern-ignacio",
      t: 392,
      readingOrder: 27,
      date: "Late 17th century",
      axisLabel: "Veracruz",
      major: true,
      kind: "paradox",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris", "ignacio", "novia"],
      locator: "Ch. 34, pp. 310–311 · hiring Ignacio",
      refs: [27, 28, 34],
      note: "Chris hires the man he remembers as Brother Ignacio to guard Novia. Introduced to him, Novia remarks on their likeness; only years later does Chris identify Ignacio with himself.",
    },
    {
      id: "pf-gulf-return",
      name: "Fishermen with a radio",
      track: "caribbean-voyages",
      t: 416,
      readingOrder: 28,
      date: "Modern era",
      axisLabel: "Gulf Wreck",
      major: true,
      kind: "jump",
      books: [TITLE],
      actors: ["chris"],
      locator: "Ch. 34, p. 312 · the wreck",
      refs: [29, 37],
      note: "Sailing alone for the hoard, Chris is wrecked and rescued by Mexican fishermen with a weather radio, returning him to modern times before his boyhood move.",
    },
    {
      id: "pf-seminary",
      name: "From seminary to parish",
      track: "households-masks",
      t: 444,
      readingOrder: 29,
      date: "Before the opening move",
      axisLabel: "Seminary",
      kind: "milestone",
      books: [TITLE],
      actors: ["chris"],
      locator: "Ch. 14, p. 139; Ch. 34, pp. 312–314 · priesthood",
      refs: [29, 30, 33],
      note: "Christopher enters seminary, is ordained under Bishop Scully, serves alongside Father Wahl, weighs his vows, and resists visiting the home where his younger self lives.",
    },
    {
      id: "pf-priest-miami",
      name: "The manuscript on the plane",
      track: "modern-ignacio",
      t: 462,
      offset: [-10, -24],
      readingOrder: 30,
      date: "Flight to Miami",
      axisLabel: "Miami Flight",
      major: true,
      kind: "revelation",
      books: [TITLE],
      actors: ["chris", "ignacio"],
      locator: "Ch. 34, pp. 312–315 · flight to Miami",
      refs: [29, 30, 31],
      note: "As Cuban politics shift again in his lifetime, Father Chris finishes his confession on the plane to Miami before catching a connecting flight to Havana.",
    },
    {
      id: "pf-ignacio-plan",
      name: "The plan to return",
      track: "modern-ignacio",
      t: 492,
      offset: [-14, 26],
      readingOrder: 31,
      date: "Prospective",
      axisLabel: "Prospective",
      kind: "paradox",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris", "ignacio", "novia"],
      locator: "Ch. 34, pp. 315–316 · Ignacio’s future",
      refs: [31, 32, 37],
      note: "He intends to enter Our Lady of Bethlehem as Ignacio, follow his younger self into the past, and rejoin Novia in Veracruz. Whether the crossing succeeds remains unnarrated.",
    },
  ];

  // Contextual spans balancing all three tracks honestly across their active narrative ranges
  const spans = [
    {
      id: "sp-frame",
      label: "Novitiate, sightings and Miami confession",
      track: "modern-ignacio",
      t0: 10,
      t1: 494,
      kind: "cycle",
      books: [TITLE],
      note: "Chris remembers Ignacio at the Havana monastery and in Veracruz before forming his plan on the plane to Miami; the crossing itself remains unnarrated.",
      actors: ["chris", "ignacio"],
    },
    {
      id: "sp-voyages",
      label: "Golden age piracy and Pacific campaigns",
      track: "caribbean-voyages",
      t0: 108,
      t1: 422,
      kind: "voyage",
      books: [TITLE],
      note: "Morgan’s 1671 burning of Panama and the 1692 Port Royal earthquake bracket the Caribbean and Pacific voyages until the Gulf shipwreck.",
      actors: ["chris", "burt", "lesage"],
    },
    {
      id: "sp-boyhood-home",
      label: "Father’s absence",
      track: "households-masks",
      t0: 14,
      t1: 90,
      kind: "lifespan",
      books: [TITLE],
      note: "Boarded at Our Lady of Bethlehem after his father’s move to Havana, Chris later recognizes the promised summers never came.",
      actors: ["chris"],
    },
    {
      id: "sp-households",
      label: "Coruña masks, Azuka and Veracruz vows",
      track: "households-masks",
      t0: 170,
      t1: 454,
      kind: "quest",
      books: [TITLE],
      note: "From Coruña through Novia’s disguise, Azuka’s rescue, and Veracruz marriage to Father Chris’s parish reflections on vows and family.",
      actors: ["chris", "novia", "azuka"],
    },
  ];

  const links = [
    {
      from: "pf-nj-cuba",
      to: "pf-summers-recall",
      kind: "foreshadow",
      label: "Memory check",
      certainty: "canonical",
      books: [TITLE],
      locator: "Ch. 1, p. 17 · retrospective correction",
      refs: [0, 3],
      note: "Mid-chapter, Father Chris revises his boyhood expectation and admits his father never brought him home for the summers.",
    },
    {
      from: "pf-monastery",
      to: "pf-gate-slip",
      kind: "time-jump",
      label: "Colonial Havana",
      certainty: "inferred",
      books: [TITLE],
      locator: "Ch. 1–2, pp. 21–27",
      refs: [2, 4, 37],
      note: "Chris notices the change after leaving the monastery gate. The precise crossing point remains uncertain.",
    },
    {
      from: "pf-spain-estrellita",
      to: "pf-novia-azuka",
      kind: "causal",
      label: "Mistaken recognition",
      certainty: "canonical",
      books: [TITLE],
      locator: "Ch. 4 & 10, pp. 43–45, 102",
      refs: [6, 14],
      note: "Seeing Estrellita in Coruña shapes Chris’s mistaken identification of Novia aboard Magdalena.",
    },
    {
      from: "pf-guzman-galley",
      to: "pf-novia-reveal",
      kind: "causal",
      label: "Unmasking",
      certainty: "canonical",
      books: [TITLE],
      locator: "Ch. 15–19, pp. 148–178",
      refs: [16, 17],
      note: "Capturing Castillo Blanco brings Estrellita into view and corrects Chris’s assumption.",
    },
    {
      from: "pf-burt-hoard",
      to: "pf-veracruz-wedding",
      kind: "causal",
      label: "The next voyage",
      certainty: "canonical",
      books: [TITLE],
      locator: "Ch. 33–34, pp. 307–310",
      refs: [26, 27],
      note: "Burt’s Pearl Islands maps explain why Chris prepares to sail alone after marrying Novia.",
    },
    {
      from: "pf-ignacio-guards",
      to: "pf-gulf-return",
      kind: "time-jump",
      label: "Wreck and rescue",
      certainty: "canonical",
      books: [TITLE],
      locator: "Ch. 34, pp. 310–312",
      refs: [27, 29],
      note: "Leaving Novia with Ignacio, Chris sails alone, wrecks, and returns to the age of radio.",
    },
    {
      from: "pf-priest-miami",
      to: "pf-ignacio-plan",
      kind: "causal",
      label: "Declared intention",
      certainty: "canonical",
      books: [TITLE],
      locator: "Ch. 34, pp. 312–316",
      refs: [29, 31, 32],
      note: "On the flight to Miami the priest states his plan to return to Havana.",
    },
    {
      from: "pf-ignacio-plan",
      to: "pf-monastery",
      kind: "time-loop",
      label: "Brother Ignacio",
      certainty: "inferred",
      books: [TITLE],
      locator: "Ch. 1 & 34, pp. 18, 315–316",
      refs: [1, 31, 32],
      note: "Father Chris plans to become the lay brother his younger self remembers at Our Lady of Bethlehem.",
    },
    {
      from: "pf-ignacio-plan",
      to: "pf-ignacio-guards",
      kind: "time-loop",
      label: "A second crossing",
      certainty: "inferred",
      books: [TITLE],
      locator: "Ch. 34, pp. 310–316",
      refs: [27, 28, 31, 32],
      note: "The projected crossing would bring him back to Veracruz before his younger self sails for the hoard.",
    },
    {
      from: "pf-prize",
      to: "pf-fat-virgin-azuka",
      kind: "causal",
      label: "Azuka sold and freed",
      certainty: "canonical",
      books: [TITLE],
      locator: "Ch. 7 & 11, pp. 73, 116",
      refs: [9, 15],
      note: "Sold at Port Royal to Lesage, Azuka is later found in Vanderhorst’s kitchen and freed at gunpoint.",
    },
    {
      from: "pf-gagne-duel",
      to: "pf-valentin-dead",
      kind: "causal",
      label: "Unseen marksman?",
      certainty: "disputed",
      books: [TITLE],
      locator: "Ch. 8 & 22; Urth #5248",
      refs: [12, 20, 36],
      note: "Readers compare Gagne’s improbable duel shot with Valentin’s Chapter 22 shooting in the cave, without proof of an unseen traveller.",
    },
  ];

  const geography = {
    chart: "timeline",
    archetype: "cycle",
    brief: BRIEF,
    cartouche: [290, 36],
    calendar: "Near-future Cuba and the late 17th century",
    note: "Father Chris writes his confession on the plane to Miami in personal sequence from boyhood Havana to the late 17th-century Caribbean and back to modern parish life. Chapter 22’s return to Valentin’s cave sits in its proper order after Tortuga, Chapter 1’s retrospective correction about the summers sits on the household track, and the top return-loop highway stays explicitly open and projected.",
    sources,
    scale,
    axis,
    cycle: {
      closedLoop: false,
      topChannelHeight: 96,
      bottomChannelHeight: 96,
      causalRoots: ["pf-nj-cuba", "pf-monastery"],
      loops: [
        {
          id: "ignacio-mobius-loop",
          label: "The plan to become Ignacio",
          kind: "bootstrap",
          closed: false,
          eventIds: [
            "pf-nj-cuba", "pf-monastery", "pf-abbot-gate", "pf-gate-slip",
            "pf-veracruz-wedding", "pf-ignacio-guards", "pf-gulf-return",
            "pf-seminary", "pf-priest-miami", "pf-ignacio-plan",
          ],
          linkIds: [1, 5, 6, 7, 8],
          note: "Father Chris plans to join Our Lady of Bethlehem as Brother Ignacio, follow his younger self into the past, and guard Novia in Veracruz; the crossing stays unnarrated.",
        },
        {
          id: "novia-estrellita-arc",
          label: "Estrellita and Novia identity thread",
          kind: "causal",
          closed: false,
          eventIds: [
            "pf-spain-estrellita", "pf-novia-azuka", "pf-guzman-galley",
            "pf-novia-reveal", "pf-veracruz-wedding", "pf-ignacio-guards",
          ],
          linkIds: [2, 3],
          note: "Chris misidentifies Novia as her maid Estrellita until the captured Spanish galley untangles both women.",
        },
      ],
    },
    tracks,
    spans,
    events,
    links,
    chronology: {
      basis: "Read in Christopher’s personal order, beginning in the Cuba of his boyhood. Father Chris interrupts this story throughout from his later parish life, including his Chapter 1 correction about the summers. Chapter numbers follow the Tor 2007 first edition (pp. 17–316).",
      uncertainty: "References to Morgan’s 1671 burning of Panama, Tortuga governor d’Ogeron (1665–1675), and the 1692 Port Royal earthquake bracket most of the Caribbean action. The exact crossing point and Valentin’s Chapter 22 killer remain uncertain.",
      travel: "The fishermen’s radio signals that Chris is back in modern times before his boyhood move. On the flight to Miami (pp. 312–316) he explains how he hopes to become Ignacio; his account ends before touchdown.",
      refs: [0, 3, 18, 19, 20, 22, 29, 31, 32, 36, 37],
    },
    dynamic: {
      defaultProjection: "calendar-worlds",
      projections: ["calendar-worlds", "causal-loop", "reading"],
      timeUnit: "Personal sequence (21st-c. Cuba & late 17th-c. Caribbean)",
      actors: [
        { id: "chris", label: "Chris / Father Chris", color: "#9c3543", kind: "character" },
        { id: "ignacio", label: "Brother Ignacio", color: "#b57d18", kind: "character" },
        { id: "burt", label: "Captain Abraham Burt", color: "#286d8a", kind: "character" },
        { id: "novia", label: "Novia", color: "#2b7a57", kind: "character" },
        { id: "azuka", label: "Azuka", color: "#3f7c73", kind: "character" },
        { id: "valentin", label: "Valentin", color: "#6b5b47", kind: "character" },
        { id: "lesage", label: "Lesage", color: "#7c4d6b", kind: "character" },
      ],
      presets: [
        { id: "pf-ignacio-loop", label: "The plan to become Ignacio", note: "Follows Chris’s two sightings of Brother Ignacio and his projected return on the flight to Miami.", loopId: "ignacio-mobius-loop", trackIds: ["modern-ignacio"], fitAxes: true },
        { id: "pf-spanish-main", label: "Spanish Main and Pacific campaign", note: "Focuses on the 17th-century sea voyages from colonial Havana through Portobello, Maracaibo, and Río Hato.", trackIds: ["caribbean-voyages"], domain: [104, 424], fitAxes: true },
        { id: "pf-confession-reading", label: "The order of the confession", note: "Projects the 31 beats in reading order, preserving Chapter 1’s retrospective correction and Chapter 22’s return to Valentin’s cave.", projection: "reading", fitAxes: false },
        { id: "pf-novia-thread", label: "Novia, Estrellita & Veracruz", note: "Traces the Coruña household swap, Azuka’s rescue, and Veracruz marriage across the household track.", actor: "novia", trackIds: ["households-masks"], fitAxes: true },
      ],
    },
  };

  // Build companion vol-01-pirate-freedom.json strictly matching events.map(e => e.name) on routes[0].stops
  const byId = new Map(events.map((e) => [e.id, e]));
  const linkByEvent = {};

  const makeRoute = (name, prefix, ids, time, note) => {
    const visits = ids.map((id) => {
      const ev = byId.get(id);
      return {
        id: `${prefix}/${id.replace(/^pf-/, "")}`,
        place: ev.name,
        label: ev.name,
        locator: ev.locator,
        note: ev.note,
        refs: ev.refs,
        ...(linkByEvent[id] ? { links: linkByEvent[id] } : {}),
      };
    });
    const refs = [...new Set(visits.flatMap((v) => v.refs))];
    return {
      name,
      stops: ids.map((id) => byId.get(id).name),
      visits,
      time,
      note,
      refs,
    };
  };

  const vol01 = {
    title: TITLE,
    series: TITLE,
    limits: "Morgan’s sack of Panama in 1671 and the Port Royal earthquake in 1692 bracket most of the Caribbean story. The sequence follows Chris’s account (Tor 2007, pp. 17–316). The precise years of arrival and departure remain uncertain.",
    sources,
    routes: [
      makeRoute(
        "Complete Chronology",
        "chron",
        events.map((e) => e.id),
        "Personal sequence across two eras",
        "The confession interleaves two careers. This route follows Chris from boyhood Havana to pirate captain, then priest, ending with his stated plan on the plane to Miami.",
      ),
      makeRoute(
        "Chris",
        "chris",
        events.filter((e) => e.actors.includes("chris") && e.id !== "pf-ignacio-plan").map((e) => e.id),
        "Personal sequence",
        "Follow the crossings, duels, voyages, and parish years in the order Chris lives them from boyhood to the flight to Miami.",
      ),
      makeRoute(
        "Brother Ignacio",
        "ignacio",
        ["pf-priest-miami", "pf-ignacio-plan", "pf-monastery", "pf-abbot-gate", "pf-ignacio-guards"],
        "Confession and reconstructions",
        "The priest hopes to become the brother who walked beside him to the monastery gate and later guarded Novia in Veracruz. His plan leaves Valentin’s killer open.",
      ),
      makeRoute(
        "Captain Abraham Burt",
        "burt",
        ["pf-veracruz-burt", "pf-burt-captures", "pf-prize", "pf-marooned", "pf-portobello", "pf-maracaibo", "pf-cape-horn", "pf-rio-hato", "pf-burt-hoard"],
        "Caribbean and Pacific sequence",
        "A first meeting in Veracruz precedes capture, marooning on Hispaniola, allied raids on Portobello and Maracaibo, and a dying legacy of Pearl Islands maps at Río Hato.",
      ),
      makeRoute(
        "Novia",
        "novia",
        ["pf-spain-estrellita", "pf-novia-azuka", "pf-guzman-galley", "pf-novia-reveal", "pf-maracaibo", "pf-veracruz-wedding", "pf-ignacio-guards"],
        "Caribbean sequence",
        "Fleeing Coruña in disguise, Sabina is mistaken for her maid Estrellita until the captured galley untangles both women; she joins council at Maracaibo and marries Chris in Veracruz.",
      ),
      makeRoute(
        "Azuka",
        "azuka",
        ["pf-prize", "pf-fat-virgin-azuka", "pf-guzman-galley", "pf-novia-reveal"],
        "Port Royal to the Spanish Main",
        "Sold at Port Royal and freed at gunpoint by Chris on Fat Virgin Island, Azuka joins Magdalena as a full member of the crew.",
      ),
      makeRoute(
        "Lesage",
        "lesage",
        ["pf-prize", "pf-valentin-dead", "pf-portobello", "pf-rio-hato"],
        "Confession and reconstructions",
        "From buying Azuka at Port Royal to the Chapter 22 cave suspicion and Río Hato betrayal, Lesage’s timing fuels reader theories without proving he travels through time.",
      ),
    ],
  };

  const places = {
    settlements: {},
    titles: {},
    regions: Object.fromEntries(tracks.map((tr) => [tr.label, [0, 0, 1400, 960]])),
  };

  const map = {
    version: 1,
    id: "pirate-freedom-timeline",
    name: "Pirate Freedom · Timeline",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [16, 16, 1368, 928],
    geography: "geography.json",
    places: "places.json",
    books: ["vol-01-pirate-freedom.json"],
  };

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "vol-01-pirate-freedom.json"), vol01);

  return weigh(path.join(dir, "map.json"));
}

function main() {
  const results = [
    ["pirate-freedom", buildLandMap()],
    ["pirate-freedom-genealogy", buildGenealogy()],
    ["pirate-freedom-timeline", buildTimeline()],
  ];
  for (const [id, w] of results) {
    console.log(`${id}: ${Math.round(w.bytes / 1024)} KB / ${Math.round(w.limit / 1024)} KB`);
  }
}

if (require.main === module) main();
module.exports = { buildLandMap, buildGenealogy, buildTimeline };
