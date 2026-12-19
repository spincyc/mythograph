#!/usr/bin/env node
// Deterministic generator for all three Gene Wolfe Pirate Freedom sheets:
//   1. pirate-freedom           (Natural Earth Caribbean & Spanish Main + organic 16-vertex islands + clean Spanish Main routes)
//   2. pirate-freedom-genealogy (40 nodes with epithets, 69 orthogonally routed edges, all 40 connected at 1x, 2 unions, 4 bands, 9 eras, 8 presets)
//   3. pirate-freedom-timeline  (3-track cycle timeline, Ch. 21 Valentin fix, Ch. 1 recovered-summers beat, open Ignacio return loop, distinct route notes)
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

// Primary Track B edition citations (Tor Books, 2007 first edition, ISBN 978-0-7653-1878-7, pp. 13–320)
// plus explicit secondary scholarship restricted to interpretive debates.
const ED = (unit) => `Gene Wolfe, Pirate Freedom (Tor Books, 2007), ${unit}`;

const CITE = {
  PREFACE: ED("Preface"),
  CH01: ED("Ch. 1, “The Monastery”"),
  CH02: ED("Ch. 2, “The Santa Charita”"),
  CH03: ED("Ch. 3, “Veracruz”"),
  CH04: ED("Ch. 4, “Spain”"),
  CH05: ED("Ch. 5, “Pirates!”"),
  CH06: ED("Ch. 6, “Captain Chris”"),
  CH07: ED("Ch. 7, “The Windward”"),
  CH08: ED("Ch. 8, “How I Became a Buccaneer”"),
  CH09: ED("Ch. 9, “How I Became a Pirate”"),
  CH10: ED("Ch. 10, “He Was a Woman”"),
  CH11: ED("Ch. 11, “The Island and the Auction”"),
  CH12: ED("Ch. 12, “Our First Capture”"),
  CH13: ED("Ch. 13, “Escape, Murder, and Reunion”"),
  CH14: ED("Ch. 14, “Thousands of Miles”"),
  CH15: ED("Ch. 15, “A Woman Hiding”"),
  CH16: ED("Ch. 16, “The Accursed Galley”"),
  CH17: ED("Ch. 17, “God Has Punished Me”"),
  CH18: ED("Ch. 18, “This Horrible Ship”"),
  CH19: ED("Ch. 19, “Novia, Estrellita, and Some Others”"),
  CH20: ED("Ch. 20, “The Voice of God and the Santa Lucía”"),
  CH21: ED("Ch. 21, “Good-bye, Old Buddy”"),
  CH22: ED("Ch. 22, “The Vincente”"),
  CH23: ED("Ch. 23, “Jaime”"),
  CH24: ED("Ch. 24, “Our Pirate Fleet”"),
  CH25: ED("Ch. 25, “The March to Portobello”"),
  CH26: ED("Ch. 26, “Portobello and Santa Maria”"),
  CH27: ED("Ch. 27, “Novia in Council”"),
  CH28: ED("Ch. 28, “Maracaibo”"),
  CH29: ED("Ch. 29, “Hoodahs”"),
  CH30: ED("Ch. 30, “Our Attack”"),
  CH31: ED("Ch. 31, “To the Pacific”"),
  CH32: ED("Ch. 32, “The Sea Fight”"),
  CH33: ED("Ch. 33, “Gold!”"),
  CH34: ED("Ch. 34, “Afterward”"),
  GLOSSARY: ED("Glossary"),
  // Secondary scholarship strictly for explicit contested hypotheses (never for plot facts)
  URTH_5248: "https://urth.darkrealm.vip/thread/urth/5248",
  GOODBYE_OLD_BUDDY: "https://www.wolfewiki.com/pmwiki/pmwiki.php?n=PirateFreedom.GoodbyeOldBuddy",
  CONTASTORIE: "https://ilcontastorie.net/2021/02/10/pirate-freedom-un-mix-di-salgari-e-joyce/",
  CROOKALL: "https://mbc1955.wordpress.com/2019/01/16/a-lycanthrope-in-wolfes-clothing-gene-wolfes-pirate-freedom/",
  NE_LAND: "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
  NE_PLACES: "https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-populated-places/",
};

// Deterministic mapping from legacy Google Books / storefront / podcast URLs to primary Track B citations
const LEGACY_SOURCE_MAP = {
  "PA17": CITE.CH01,
  "PA18": CITE.CH01,
  "PA21": CITE.CH01,
  "PA26": CITE.CH02,
  "PA33": CITE.CH03,
  "PA43": CITE.CH04,
  "PA57": CITE.CH05,
  "PA59": CITE.CH05,
  "PA66": CITE.CH06,
  "PA73": CITE.CH07,
  "PA78": CITE.CH07,
  "PA83": CITE.CH08,
  "PA90": CITE.CH08,
  "PA96": CITE.CH09,
  "PA105": CITE.CH10,
  "PA111": CITE.CH11,
  "PA113": CITE.CH11,
  "PA116": CITE.CH11,
  "PA122": CITE.CH12,
  "PA139": CITE.CH14,
  "PA155": CITE.CH16,
  "PA176": CITE.CH18,
  "PA181": CITE.CH19,
  "PA200": CITE.CH21,
  "PA205": CITE.CH21,
  "PA233": CITE.CH25,
  "PA240": CITE.CH26,
  "PA252": CITE.CH26,
  "PA256": CITE.CH27,
  "PA288": CITE.CH31,
  "PA301": CITE.CH33,
  "PA307": CITE.CH34,
  "PA310": CITE.CH34,
  "PA311": CITE.CH34,
  "PA312": CITE.CH34,
  "PA314": CITE.CH34,
  "PA315": CITE.CH34,
  "PA316": CITE.CH34,
};

function normalizeSource(src) {
  if (!src) return null;
  if (src.includes("books.google.com/books?id=H9XILwIl01EC")) {
    const m = /[?&]pg=(PA\d+)/.exec(src);
    if (m && LEGACY_SOURCE_MAP[m[1]]) return LEGACY_SOURCE_MAP[m[1]];
    return CITE.CH01;
  }
  if (src.includes("bingebooks.com/book/pirate-freedom")) return CITE.CH01;
  if (src.includes("podcastrex.com/shows/alzabo-soup")) return CITE.CH07;
  if (src.includes("WolfeWiki.PirateFreedom")) return CITE.URTH_5248;
  if (src.includes("en.wikipedia.org/wiki/Pirate_Freedom")) return CITE.URTH_5248;
  if (src.includes("us.macmillan.com/books/9781429925228")) return CITE.CH01;
  if (src.includes("us.macmillan.com/books/9780765318794")) return CITE.CH01;
  return src;
}

const readJSON = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const writeJSON = (p, data) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(data, null, 2) + "\n", "utf8");
};

const curly = (s) =>
  String(s || "")
    .replace(/Magdalena/g, "Magdelena")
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

  // Clean Track B primary edition sources + Natural Earth geometry for geography.json
  const geoSources = [
    CITE.CH01,
    CITE.CH03,
    CITE.CH05,
    CITE.CH11,
    CITE.CH18,
    CITE.CH21,
    CITE.CH24,
    CITE.CH25,
    CITE.CH28,
    CITE.CH31,
    CITE.CH33,
    CITE.CH34,
    CITE.GLOSSARY,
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
    note: "Chris knows Brother Ignacio at Our Lady of Bethlehem outside Havana and hires him again in Veracruz; how Ignacio crossed remains unnarrated. Most Caribbean voyages fall between Morgan’s 1671 burning of Panama City and the 1692 Port Royal earthquake; d’Ogeron governed Tortuga in 1665–1675. Per Wolfe’s Glossary, the Pearl Islands lie off eastern Nicaragua. Dashed marks show fictional sites, sea captures, and off-map passages; Virgin Gorda is enlarged slightly for Fat Virgin Island.",
    sources: geoSources,
  };

  // 3. Clean places.json: restore canonical Magdelena spelling, relocate Pearl Islands to Nicaragua's Caribbean Pearl Coast
  //    (Glossary p. 318; Ch. 24, 31, 34), keep Panama City (Morgan's 1671 reference ruin) in details, and keep SW Pacific open
  const cleanSettlements = { ...oldPlaces.settlements };
  const panama = cleanSettlements["Panama City"];
  delete cleanSettlements["Panama City"];
  cleanSettlements["Pearl Islands"] = { at: [618, 658], offset: [14, 4] };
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

  // 4. Passages: remove bogus Pacific Pearl Islands legs, add Caribbean Pearl Islands legs and Lesage's Tortuga -> Río Hato break
  const passages = oldPassages
    .filter((p) => !(
      (p.from === "South America Approach" && p.to === "Pearl Islands") ||
      (p.from === "Pearl Islands" && p.to === "Río Hato") ||
      (p.from === "Port Royal" && p.to === "Pearl Islands") ||
      (p.from === "Pearl Islands" && p.to === "South Atlantic Exit") ||
      (p.from === "Tortuga" && p.to === "Río Hato")
    ))
    .map((p) => ({
      ...p,
      ...(p.break ? { break: curly(p.break) } : {}),
    }));
  const ensurePassage = (rec) => {
    if (!passages.some((p) => p.from === rec.from && p.to === rec.to)) passages.push(rec);
  };
  ensurePassage({
    from: "Port Royal",
    to: "South Atlantic Exit",
    mode: "sea",
    via: [[920, 520], [1110, 625], [1270, 678]],
  });
  ensurePassage({
    from: "Port Royal",
    to: "Pearl Islands",
    mode: "sea",
    via: [[738, 508], [680, 578], [648, 628]],
  });
  ensurePassage({
    from: "Pearl Islands",
    to: "South Atlantic Exit",
    mode: "sea",
    via: [[722, 652], [900, 626], [1095, 636], [1265, 668]],
  });
  ensurePassage({
    from: "Tortuga",
    to: "Río Hato",
    directed: true,
    names: ["Lesage"],
    break: "Lesage misses Portobello and turns up unannounced at Río Hato aboard Bretagne; his intervening voyage goes unverified.",
  });

  // 5. Book routes: apply verified primary-text corrections deterministically (idempotent across reruns)
  //    and replace all snippet/storefront/podcast URLs with Track B Tor 2007 chapter citations.
  const oldBookSources = oldBook.sources || [];
  const bookSources = [];
  const srcIndex = new Map();
  const addSrc = (src) => {
    const clean = normalizeSource(src);
    if (!clean) return null;
    if (!srcIndex.has(clean)) {
      srcIndex.set(clean, bookSources.length);
      bookSources.push(clean);
    }
    return srcIndex.get(clean);
  };
  const refsFor = (list) => {
    const out = [];
    const seen = new Set();
    for (const s of list || []) {
      const idx = addSrc(s);
      if (idx !== null && !seen.has(idx)) { seen.add(idx); out.push(idx); }
    }
    return out;
  };
  const remapRefs = (refs, extra = []) => {
    const raw = (refs || []).map((r) => oldBookSources[r]).filter(Boolean);
    return refsFor([...raw, ...extra]);
  };

  // Explicit primary-text visit overrides keyed by visit.id (guarantees byte-idempotence regardless of prior disk text)
  const VISIT_OVERRIDES = {
    "chris/nj-departure": {
      locator: "Ch. 1, p. 18",
      note: "Around age ten, Chris leaves New Jersey when his Sicilian-American father relocates to post-communist Cuba to run a Havana casino.",
      sources: [CITE.CH01],
    },
    "chris/modern-havana": {
      locator: "Ch. 1, p. 18",
      note: "Chris lives briefly with his father in modern Havana and returns there during eight-week summer vacations and school holidays until boarding ends.",
      sources: [CITE.CH01],
    },
    "chris/monastery-gate": {
      locator: "Ch. 1, pp. 18–21",
      note: "When boarding closes and his father stops coming, Chris becomes a novice, works beside Brother Ignacio, notices wristwatches vanish, asks the Abbot to leave, and sees Ignacio weep silently at the gate.",
      sources: [CITE.CH01],
    },
    "chris/colonial-havana": {
      locator: "Ch. 1–2, pp. 21–32",
      note: "On a dirt road into colonial Havana, Chris steals a roast chicken in market and signs aboard the Spanish merchant brig Santa Charita.",
      sources: [CITE.CH01, CITE.CH02],
    },
    "chris/veracruz-first": {
      locator: "Ch. 3, pp. 33–41",
      note: "Learning celestial reckoning from pilot Señor on the way to Veracruz, Chris meets English captain Abraham Burt of the French ship Macérer ashore.",
      sources: [CITE.CH03],
    },
    "chris/spain-coruna": {
      locator: "Ch. 4, pp. 43–50",
      note: "Unloading in Coruña, Chris carries parrots to Sabina’s house, courts her maid Estrellita with a borrowed guitar, and hears confession from an old Spanish priest.",
      sources: [CITE.CH04],
    },
    "chris/burt-capture": {
      locator: "Ch. 5–6, pp. 51–69",
      note: "Captain Burt’s Macérer captures Santa Charita on the return voyage and renames the brig Weald; Burt takes Chris aboard and later sets him over the slave ship Duquesa de Corruna (New Ark).",
      sources: [CITE.CH05, CITE.CH06],
    },
    "chris/port-royal-sale": {
      locator: "Ch. 7, pp. 71–79",
      note: "In Port Royal Chris sells the captives (Lesage buys Azuka) and New Ark, buys the sloop Windward, invents a jib sail, and refuses Burt’s pirate articles aboard Weald at Tortuga.",
      sources: [CITE.CH07],
    },
    "chris/hispaniola-duel": {
      locator: "Ch. 8, pp. 81–94",
      note: "Marooned by Burt, Chris survives with Valentin and his dog Francine. At the buccaneer camp bully Gagne forces a twenty-pace musket duel under Melind’s count and falls dead.",
      sources: [CITE.CH08],
    },
    "chris/parlay-clearing": {
      locator: "Ch. 9, pp. 95–100",
      note: "Walking unarmed with Melind into a broken Spanish truce parlay, Chris survives the ambush and helps buccaneers board the warship Magdelena; Melind dies and Chris takes command.",
      sources: [CITE.CH09],
    },
    "chris/valentin-cave": {
      locator: "Ch. 8, pp. 86–91; Ch. 21, pp. 204–205",
      note: "Chris smokes wild boar in Valentin’s mountain cave and leaves his spare musket there. Returning in Chapter 21, he finds Valentin and Francine shot dead and seals the mouth with stones.",
      sources: [CITE.CH08, CITE.CH21, CITE.URTH_5248],
    },
    "chris/tortuga-ogeron": {
      locator: "Ch. 9, p. 96; Ch. 21–22, pp. 199–214",
      note: "Operating out of Tortuga, Chris parlays with historical French governor Bertrand d’Ogeron (1665–1675) and boards the San Vincente de Zaragozza, renaming her Sabina.",
      sources: [CITE.CH09, CITE.CH21, CITE.CH22],
    },
    "chris/fat-virgin-careen": {
      locator: "Ch. 10–11, pp. 101–113",
      note: "Chris kills rival Yancy in a beach cutlass duel, names the disguised Coruña woman Novia, and careens Magdelena at Fat Virgin Island before rowing to Spanish Town.",
      sources: [CITE.CH10, CITE.CH11],
    },
    "chris/vanderhorst-azuka": {
      locator: "Ch. 11, pp. 113–117",
      note: "Finding Azuka in Dutch merchant Vanderhorst’s kitchen, Chris forces the Spanish Town sale for one gold doubloon at gunpoint and writes Azuka’s French manumission across the bill himself.",
      sources: [CITE.CH11],
    },
    "chris/fat-virgin-sail": {
      locator: "Ch. 11, pp. 117–118",
      note: "With Magdelena scraped clean and freed Azuka welcomed as a full member of the crew, Captain Chris sails west into Spanish trade lanes.",
      sources: [CITE.CH11],
    },
    "chris/rosa-prize": {
      locator: "Ch. 12, pp. 119–126",
      note: "Chris captures the merchantman Rosa, sets Jarden over her as prize captain, and frees enslaved African sailor Mzwilili (Willy), who shoots his former master.",
      sources: [CITE.CH12],
    },
    "chris/santa-lucia-cruise": {
      locator: "Ch. 13–15, 20, pp. 127–151, 193–197",
      note: "Sailing with Rombeau and Bouton, Chris kills mutineer Michet, hears an audible voice while praying for murdered Ben Benson, and outraces the 60-gun galleon Santa Lucía off Hispaniola.",
      sources: [CITE.CH13, CITE.CH15, CITE.CH20],
    },
    "chris/galley-reveal": {
      locator: "Ch. 15–18, 23, pp. 149–180, 215–222",
      note: "Rombeau captures Don José de Santiago’s galley Castillo Blanco (Ch. 15). Chris catches Estrellita hiding (Ch. 17) and recognizes her soft hands (Ch. 18, p. 176), proving Novia is Sabina; Jaime later burns the galley (Ch. 23).",
      sources: [CITE.CH15, CITE.CH16, CITE.CH17, CITE.CH18, CITE.CH23],
    },
    "chris/saint-blaise": {
      locator: "Ch. 24–25, pp. 228–238 · Gulf of Saint Blaise",
      note: "After rendezvousing with Burt’s confederate fleet at Nicaragua’s Pearl Islands, Chris enters the Gulf of Saint Blaise and marches with Kuna guides toward Portobello.",
      sources: [CITE.CH24, CITE.CH25],
    },
    "chris/portobelo": {
      locator: "Ch. 25–26, pp. 233–249 · Portobelo",
      note: "Chris marches overland with Burt’s allied captains to take Portobello from its landward side, rescuing stockade captives while Lesage stays absent from the fleet.",
      sources: [CITE.CH25, CITE.CH26],
    },
    "chris/darien": {
      locator: "Ch. 26, pp. 250–254 · Santa Maria, Darien",
      note: "Chasing a Spanish gold mule train to Santa Maria in Darien, Burt refuses further pursuit and leads Chris back to the ships while Dobkin and Cox press on.",
      sources: [CITE.CH26],
    },
    "chris/maracaibo": {
      locator: "Ch. 27–30, pp. 255–285 · Maracaibo",
      note: "After Novia argues three points at captains’ council, Chris bluffs the Spanish fort as an officer with Hoodahs’s help and sacks wealthy Maracaibo.",
      sources: [CITE.CH27, CITE.CH28, CITE.CH29, CITE.CH30],
    },
    "chris/port-royal-maracaibo": {
      locator: "Ch. 30–31, pp. 283, 287–288 · Port Royal",
      note: "Returning to Port Royal with Maracaibo gold, silver, and cacao, the seven-ship fleet refits and sets its rendezvous at Nicaragua’s Pearl Islands.",
      sources: [CITE.CH30, CITE.CH31],
    },
    "chris/south-atlantic": {
      locator: "Ch. 31, pp. 288–290",
      note: "From Nicaragua’s Pearl Islands, Burt’s seven-ship fleet (without Lesage) sails south under strict peace orders to round the Strait of Magellan.",
      sources: [CITE.CH31, CITE.GLOSSARY],
    },
    "chris/pacific-approach": {
      locator: "Ch. 31–33, pp. 290–300",
      note: "After curing scurvy for two weeks on the Saddle Islands off Ecuador, the squadron waits ten days off Callao and battles San Felipo, Socorro, and Zumaya; Azuka dies of wounds.",
      sources: [CITE.CH31, CITE.CH32, CITE.CH33],
    },
    "chris/rio-hato-betrayal": {
      locator: "Ch. 33, pp. 300–304",
      note: "Ambushing a Peruvian gold mule train at Río Hato, the camp is massacred by Lesage’s late-arriving Bretagne crew; dying Burt passes Chris his Pearl Coast hoard maps.",
      sources: [CITE.CH33],
    },
    "chris/veracruz-wedding": {
      locator: "Ch. 34, pp. 307–311",
      note: "Avoiding the Pearl Coast overland via Puntarenas (where Mahu joins) and Managua, Chris marries pregnant Novia in Veracruz and hires Ignacio, who admits paying for Chris’s stolen Havana chicken; Novia notes their likeness.",
      sources: [CITE.CH34],
    },
    "chris/campeche-wreck": {
      locator: "Ch. 34, pp. 311–312",
      note: "Five days out alone in a sloop bound for Burt’s Pearl Islands hoard, Chris is wrecked by an early hurricane and pulled from the Gulf by Mexican fishermen with a weather radio.",
      sources: [CITE.CH34],
    },
    "chris/modern-veracruz": {
      locator: "Ch. 34, p. 312",
      note: "Brought ashore in modern Mexico, Chris works Mexican boats, crosses into the United States, and realizes he has returned decades before his boyhood move.",
      sources: [CITE.CH34],
    },
    "chris/us-priesthood": {
      locator: "Ch. 14, pp. 139–140; Ch. 20–21, pp. 191–205; Ch. 34, p. 312",
      note: "Ordained at twenty-six under Bishop Scully, Father Chris runs the Youth Center, becomes pastor of Holy Family beside Father Wahl, and writes his confession in the evenings.",
      sources: [CITE.CH14, CITE.CH20, CITE.CH21, CITE.CH34],
    },
    "chris/miami-flight": {
      locator: "Ch. 34, p. 312 · flight to Miami",
      note: "Writing on the plane to Miami before a layover for Havana, Father Chris weighs his vows and states his plan to enter the abbey as Brother Ignacio and rejoin Novia; the crossing stays unnarrated.",
      sources: [CITE.CH34],
    },
    "ignacio/monastery": {
      locator: "Ch. 1, pp. 18, 21",
      note: "Brother Ignacio herds pigs and weeds the garden beside young Chris. When Chris demands to leave at once, Ignacio walks him silently to the gate and weeps.",
      sources: [CITE.CH01],
    },
    "ignacio/veracruz": {
      locator: "Ch. 34, pp. 310–311",
      note: "Chris meets Ignacio again in colonial Veracruz, hears that he paid for Chris’s stolen Havana chicken, and hires him to guard Novia, who immediately notes their likeness.",
      sources: [CITE.CH34],
    },
    "father/nj": {
      locator: "Ch. 1, p. 18",
      note: "A Sicilian-American casino operator leaves New Jersey for post-communist Cuba, bringing ten-year-old Chris south with him.",
      sources: [CITE.CH01],
    },
    "father/havana": {
      locator: "Ch. 1, p. 18",
      note: "He runs a Havana casino and brings Chris home for holidays and eight-week summer stays until the boarding school closes.",
      sources: [CITE.CH01],
    },
    "father/monastery": {
      locator: "Ch. 1, p. 18",
      note: "He boards Chris at Our Lady of Bethlehem outside Havana, then never collects him or writes once Chris becomes a novice.",
      sources: [CITE.CH01],
    },
    "senor/havana": {
      locator: "Ch. 2, pp. 27–32",
      note: "Pilot of the Spanish merchant brig Santa Charita, keeping caged parrots aboard when young Chris signs on in colonial Havana.",
      sources: [CITE.CH02],
    },
    "senor/veracruz": {
      locator: "Ch. 3, pp. 33–41",
      note: "On the Gulf passage to Veracruz, Señor teaches Chris celestial reckoning and warns him about port dangers.",
      sources: [CITE.CH03],
    },
    "senor/spain": {
      locator: "Ch. 4, pp. 43–50",
      note: "In Coruña, Señor sends Chris with his caged parrots to Sabina’s house, setting up Chris’s first sight of Sabina and her maid Estrellita.",
      sources: [CITE.CH04],
    },
    "senor/capture": {
      locator: "Ch. 5, pp. 51–58",
      note: "When Captain Burt’s Macérer captures Santa Charita and renames her Weald, Burt separates married men from bachelors and takes Chris away from Señor.",
      sources: [CITE.CH05],
    },
    "novia/spain": {
      locator: "Ch. 4, pp. 43–50; Ch. 18, pp. 174–176",
      note: "Sabina flees her abusive husband Jaime Guzmán in Coruña, binding her chest in sailor’s slops to pass as a boy at sea.",
      sources: [CITE.CH04, CITE.CH18],
    },
    "novia/tortuga": {
      locator: "Ch. 10, pp. 101–108",
      note: "Aboard the seized warship Magdelena, Sabina reveals she is a woman; Chris mistakes her for her maid Estrellita and calls her Novia.",
      sources: [CITE.CH10],
    },
    "novia/fat-virgin": {
      locator: "Ch. 11, pp. 111–118",
      note: "During the careening on Fat Virgin Island, jealous Novia pulls a knife and then a pistol before accepting freed Azuka aboard Magdelena.",
      sources: [CITE.CH11],
    },
    "novia/rosa": {
      locator: "Ch. 12, pp. 119–126",
      note: "Sailing beside Chris aboard Magdelena, Novia watches the capture of merchantman Rosa and the freeing of Willy.",
      sources: [CITE.CH12],
    },
    "novia/santa-lucia": {
      locator: "Ch. 13–15, pp. 127–151",
      note: "Novia sails with Chris and Azuka across the central Caribbean through Michet’s mutiny and the reunion with Rombeau.",
      sources: [CITE.CH13, CITE.CH15],
    },
    "novia/galley": {
      locator: "Ch. 15–19, pp. 149–188",
      note: "When Chris feels Estrellita’s soft hands aboard Castillo Blanco (Ch. 18, p. 176), Novia is revealed as Guzmán’s wife Sabina; she reconciles with Chris and dresses as a pirate second-in-command.",
      sources: [CITE.CH15, CITE.CH18, CITE.CH19, CITE.CH20],
    },
    "novia/saint-blaise": {
      locator: "Ch. 22–25, pp. 214, 233–235",
      note: "Honored in the renamed flagship Santa Sabina de Roma (Sabina), Novia accompanies Burt’s confederate fleet into the Gulf of Saint Blaise.",
      sources: [CITE.CH22, CITE.CH25, CITE.GLOSSARY],
    },
    "novia/portobelo": {
      locator: "Ch. 25–26, pp. 235–249",
      note: "Novia stays with the squadron off Portobello while half each crew marches overland behind the silver port.",
      sources: [CITE.CH25, CITE.CH26],
    },
    "novia/darien": {
      locator: "Ch. 26–27, pp. 250–256",
      note: "She rejoins Chris’s company when Burt leads the survivors back from Santa Maria to regroup for Maracaibo.",
      sources: [CITE.CH26, CITE.CH27],
    },
    "novia/maracaibo": {
      locator: "Ch. 27–30, pp. 255–285",
      note: "Novia argues three sharp objections in captains’ council before Maracaibo and shares the fleet’s return from Lake Maracaibo.",
      sources: [CITE.CH27, CITE.CH30],
    },
    "melind/camp": {
      locator: "Ch. 8, pp. 89–93",
      note: "Veteran French buccaneer Melind acts as second and counts twenty paces for Chris’s musket duel against bully Gagne.",
      sources: [CITE.CH08],
    },
    "melind/parlay": {
      locator: "Ch. 9, pp. 95–100",
      note: "Melind walks unarmed with Chris into a broken Spanish truce parlay; killed during the boarding of Magdelena, he is buried at sea.",
      sources: [CITE.CH09],
    },
    "yancy/tortuga": {
      locator: "Ch. 10, pp. 101–105",
      note: "Ambitious pirate aboard the seized warship Magdelena who challenges Chris’s command and covets the disguised woman.",
      sources: [CITE.CH10],
    },
    "yancy/fat-virgin": {
      locator: "Ch. 10, pp. 105–108",
      note: "Chris defeats and kills Yancy in a beach cutlass duel to hold command of Magdelena, then speaks over his grave.",
      sources: [CITE.CH10],
    },
    "willy/rosa": {
      locator: "Ch. 12, pp. 120–126",
      note: "Freed by Captain Chris and handed a pistol when Rosa is captured, Mzwilili (Willy) shoots his former master dead.",
      sources: [CITE.CH12],
    },
    "willy/santa-lucia": {
      locator: "Ch. 13–15, pp. 127–151",
      note: "Willy sails with Chris’s crew as a free hand through the central Caribbean cruises.",
      sources: [CITE.CH13, CITE.CH15],
    },
    "willy/galley": {
      locator: "Ch. 15–19, pp. 149–188",
      note: "He serves aboard Chris’s ships through the Castillo Blanco campaign and the crew reshuffling off Hispaniola.",
      sources: [CITE.CH15, CITE.CH18, CITE.CH19],
    },
    "novia/veracruz": {
      locator: "Ch. 34, pp. 307–311",
      note: "Riding pregnant overland from Río Hato via Puntarenas and Managua, Sabina marries Chris in Veracruz and remarks at once how closely Ignacio resembles him.",
      sources: [CITE.CH34],
    },
    "estrellita/spain": {
      locator: "Ch. 4, pp. 43–50",
      note: "Young maid in Sabina’s Coruña house whom Chris courts with a guitar after delivering Señor’s parrots.",
      sources: [CITE.CH04],
    },
    "estrellita/galley": {
      locator: "Ch. 15–19, pp. 155–188",
      note: "Hidden aboard Castillo Blanco posing in her mistress’s place, Estrellita is unmasked by her soft hands (Ch. 18, p. 176) and put ashore with Capt. Ojeda.",
      sources: [CITE.CH17, CITE.CH18, CITE.CH19],
    },
    "guzman/spain": {
      locator: "Ch. 4, pp. 43–50; Ch. 18, p. 175",
      note: "Ruined, abusive Coruña ship-investor whose beatings drive his wife Sabina to flee disguised as a sailor.",
      sources: [CITE.CH04, CITE.CH16, CITE.CH18],
    },
    "guzman/galley": {
      locator: "Ch. 16–18, 23, pp. 155–160, 215–222",
      note: "Hiding alive in a coffin-sized secret compartment in Castillo Blanco’s hold, Jaime strangles Don José de Santiago at Île à Vache and dies setting the galley ablaze.",
      sources: [CITE.CH16, CITE.CH23],
    },
    "valentin/coast": {
      locator: "Ch. 8, pp. 81–88",
      note: "Former Languedoc servant once bound to Lesage, Valentin shelters marooned Chris and teaches him to hunt wild boar.",
      sources: [CITE.CH08],
    },
    "valentin/cave": {
      locator: "Ch. 8, pp. 86–91; Ch. 21, pp. 204–205",
      note: "Valentin smokes pork in his mountain cave with his dog Francine. Returning in Chapter 21, Chris finds both shot dead; the killer remains unsettled.",
      sources: [CITE.CH08, CITE.CH21, CITE.URTH_5248],
    },
    "vanderhorst/plantation": {
      locator: "Ch. 11, pp. 113–115",
      note: "Dutch merchant outside Spanish Town who sells tar, oakum, and a jolly boat while keeping enslaved Azuka in his kitchen.",
      sources: [CITE.CH11],
    },
    "vanderhorst/auction": {
      locator: "Ch. 11, pp. 116–117",
      note: "At the Spanish Town auction, armed pirates force Vanderhorst to sign a bill of sale for one gold doubloon, after which Chris writes Azuka’s freedom on the bottom.",
      sources: [CITE.CH11],
    },
    "willy/tortuga": {
      locator: "Ch. 22, pp. 207–214",
      note: "Returning to Tortuga, Willy remains part of the company as Chris boards San Vincente de Zaragozza and refits her as Sabina.",
      sources: [CITE.CH22],
    },
    "fleet/tortuga": {
      locator: "Ch. 21–24, pp. 199–232",
      note: "After Chris parlays with Governor d’Ogeron and seizes Sabina, Harker summons the ships to Nicaragua’s Pearl Islands to join Burt’s Portobello expedition.",
      sources: [CITE.CH21, CITE.CH22, CITE.CH24],
    },
    "fleet/saint-blaise": {
      locator: "Ch. 25, pp. 233–238",
      note: "Sailing wide of Portobello into the Gulf of Saint Blaise, Burt’s fleet marches inland with Kuna guides arranged by Captain Cox.",
      sources: [CITE.CH25],
    },
    "fleet/portobelo": {
      locator: "Ch. 25–26, pp. 235–249",
      note: "Half each crew marches four days behind Portobello while the ships feint against the harbor fort, taking the silver town from landward.",
      sources: [CITE.CH25, CITE.CH26],
    },
    "fleet/darien": {
      locator: "Ch. 26, pp. 250–254",
      note: "After taking Santa Maria on the Pacific side of Darien and missing the mule train, the captains split: Burt leads Chris back while Dobkin and Cox chase the gold.",
      sources: [CITE.CH26],
    },
    "fleet/maracaibo": {
      locator: "Ch. 27–30, pp. 255–285",
      note: "Bluffing the harbor fort in Spanish disguise, the allied crews sack wealthy Maracaibo and load two captured Spanish ships with gold, silver, and cacao.",
      sources: [CITE.CH27, CITE.CH28, CITE.CH30],
    },
    "fleet/port-royal": {
      locator: "Ch. 30–31, pp. 283, 287–288",
      note: "Laden with Maracaibo plunder, the seven-ship fleet refits at Port Royal before rendezvousing at Nicaragua’s Pearl Islands for the Pacific.",
      sources: [CITE.CH30, CITE.CH31],
    },
  };

  // Canonical rebuilt routes for Burt (Caribbean Pearl Islands before Magellan), Lesage (absent at Portobello/Pacific, break to Río Hato),
  // and Azuka (extended through the Pacific battle to her Ch. 33 death).
  const ROUTE_REBUILDS = {
    "Captain Abraham Burt": {
      time: "Late 17th century",
      note: "From Veracruz on Macérer through renaming captured Santa Charita as Weald, marooning Chris, sacking Portobello and Maracaibo, rendezvousing at Nicaragua’s Pearl Islands, rounding Magellan, and dying at Río Hato.",
      visits: [
        { id: "burt/veracruz", place: "Veracruz", label: "Veracruz pier", locator: "Ch. 3, pp. 39–40", note: "Skipper of the French ship Macérer, Abraham Burt meets young Chris on a dark Veracruz pier long before capturing his brig.", sources: [CITE.CH03] },
        { id: "burt/capture", place: "Caribbean Sea Lanes (Capture)", label: "Taking Santa Charita", locator: "Ch. 5–6, pp. 51–63", note: "Commanding Macérer, Burt captures Santa Charita, renames her Weald, brings Chris aboard, and sets him over the slave prize Duquesa de Corruna.", sources: [CITE.CH05, CITE.CH06] },
        { id: "burt/port-royal", place: "Port Royal", label: "Prize share and articles", locator: "Ch. 7, pp. 71–78", note: "After Chris sells the captives and New Ark in Port Royal and returns to Tortuga in Windward, he refuses Burt’s pirate articles.", sources: [CITE.CH07] },
        { id: "burt/hispaniola", place: "Hispaniola Buccaneer Coast", label: "Marooning Chris", locator: "Ch. 7–8, pp. 78–81", note: "Burt chains Chris for three days and maroons him on western Hispaniola with his gold share rather than release a reluctant sailor.", sources: [CITE.CH07, CITE.CH08] },
        { id: "burt/galley", place: "Guzmán Galley Grounds", label: "Allied squadron", locator: "Ch. 24, pp. 226–228", note: "Reuniting with Chris as an equal pirate captain, Burt sends Harker to gather ships for a Spanish Main expedition.", sources: [CITE.CH24] },
        { id: "burt/saint-blaise", place: "Gulf of Saint Blaise", label: "Staging at Saint Blaise", locator: "Ch. 25, pp. 233–235", note: "After meeting at Nicaragua’s Pearl Islands, Burt’s fleet enters the Gulf of Saint Blaise and plans a four-day march behind Portobello with Kuna guides.", sources: [CITE.CH24, CITE.CH25] },
        { id: "burt/portobelo", place: "Portobelo", label: "Taking Portobello", locator: "Ch. 25–26, pp. 235–249", note: "Burt leads the landward column seizing Portobello while the ships feint against the harbor fort.", sources: [CITE.CH25, CITE.CH26] },
        { id: "burt/darien", place: "Darien", label: "Split at Santa Maria", locator: "Ch. 26, pp. 250–254", note: "When the gold mule train escapes Santa Maria, Burt refuses to follow Dobkin and Cox, leading Chris back to the ships.", sources: [CITE.CH26] },
        { id: "burt/maracaibo", place: "Maracaibo", label: "Sacking Maracaibo", locator: "Ch. 27–30, pp. 256–285", note: "Holding council with Chris and Novia, Burt captures the rich cacao and cattle port of Maracaibo plus two Spanish vessels.", sources: [CITE.CH27, CITE.CH30] },
        { id: "burt/port-royal-refit", place: "Port Royal", label: "Refitting seven ships", locator: "Ch. 31, pp. 287–290", note: "Refitting Weald, Sabina, Magdelena, Snow Lady, Princess, Fancy, and Rescue at Port Royal, Burt orders each ship to meet at the Pearls.", sources: [CITE.CH31] },
        { id: "burt/pearl-islands", place: "Pearl Islands", label: "Caribbean Pearls rendezvous", locator: "Ch. 24, p. 228; Ch. 31, p. 288; Glossary, p. 318", note: "Off Nicaragua’s eastern Pearl Coast, Burt assembles his seven ships for the southern voyage; among these islands lies his buried Surrey hoard.", sources: [CITE.CH24, CITE.CH31, CITE.CH34, CITE.GLOSSARY] },
        { id: "burt/south-atlantic", place: "South Atlantic Exit", label: "South to Magellan", locator: "Ch. 31, pp. 288–290", note: "Under strict orders not to alarm coastal towns, Burt takes his seven ships south to round the Strait of Magellan.", sources: [CITE.CH31] },
        { id: "burt/pacific", place: "South America Approach", label: "Saddle Islands and Callao", locator: "Ch. 31–32, pp. 290–298", note: "After two weeks curing scurvy on Ecuador’s Saddle Islands, Burt’s squadron lies off Callao and engages San Felipo, Socorro, and Zumaya.", sources: [CITE.CH31, CITE.CH32] },
        { id: "burt/rio-hato", place: "Río Hato", label: "Dying gift of maps", locator: "Ch. 33, pp. 300–304", note: "Mortally wounded when Lesage’s faction massacres the Río Hato camp for Peruvian bullion, Burt dies smiling after giving Chris the Pearl Coast maps in his coat.", sources: [CITE.CH33, CITE.CH34] },
      ],
    },
    "Lesage": {
      time: "Late 17th century",
      note: "Mate on New Ark and buyer of Azuka at Port Royal; former master of Valentin on Hispaniola; absent from Portobello and the seven-ship Pacific muster before turning up suddenly aboard Bretagne at Río Hato.",
      visits: [
        { id: "lesage/port-royal", place: "Port Royal", label: "Buying Azuka", locator: "Ch. 7, pp. 73–75", note: "Serving as Chris’s mate aboard New Ark, Lesage kills an unsold captive, buys Azuka at the second Port Royal auction, and retains his ship money.", sources: [CITE.CH07] },
        { id: "lesage/hispaniola", place: "Hispaniola Buccaneer Coast", label: "Valentin’s former master", locator: "Ch. 8, pp. 83–85; Ch. 21, pp. 204–205", note: "Named as Valentin’s former master on Hispaniola; readers debate his role in Valentin’s Chapter 21 cave murder alongside his 20th-century slang “rital” (Ch. 13, p. 130).", sources: [CITE.CH08, CITE.CH13, CITE.CH21, CITE.URTH_5248, CITE.CONTASTORIE] },
        { id: "lesage/tortuga", place: "Tortuga", label: "Corsair captain of Bretagne", locator: "Ch. 24, p. 228", note: "Commanding Bretagne out of Tortuga, Lesage is absent from Burt’s council before Portobello and never joins the seven-ship Pacific fleet.", sources: [CITE.CH24, CITE.CH31] },
        { id: "lesage/rio-hato", place: "Río Hato", label: "Late arrival and massacre", locator: "Ch. 33, pp. 302–303", note: "Claiming he missed Portobello and chased Burt’s plan, Lesage turns up aboard Bretagne at Río Hato, slaughters the sleeping camp, and escapes with the mule-train gold.", sources: [CITE.CH33] },
      ],
    },
    "Azuka": {
      time: "Late 17th century",
      note: "Sold at Port Royal to Lesage, freed by Chris’s handwritten manumission at Spanish Town, fights aboard Magdelena and Sabina across the Caribbean, and dies in the Pacific battle off Callao.",
      visits: [
        { id: "azuka/port-royal", place: "Port Royal", label: "Port Royal auction", locator: "Ch. 7, pp. 73–75", note: "Auctioned after New Ark reaches Port Royal, Azuka is bought by Lesage and cooks aboard Windward before ending up on Virgin Gorda.", sources: [CITE.CH07] },
        { id: "azuka/plantation", place: "Vanderhorst’s Plantation", label: "Vanderhorst’s kitchen", locator: "Ch. 11, pp. 114–115", note: "Chris recognizes Azuka working in Dutch merchant Vanderhorst’s kitchen while bargaining for tar and oakum.", sources: [CITE.CH11] },
        { id: "azuka/spanish-town", place: "Spanish Town (Virgin Gorda)", label: "Freed in French", locator: "Ch. 11, pp. 116–117", note: "After armed pirates force Vanderhorst to sign a bill of sale for one doubloon, Chris writes Azuka’s freedom across the paper in French and hands it to her.", sources: [CITE.CH11] },
        { id: "azuka/fat-virgin", place: "Fat Virgin Island", label: "Joining Magdelena", locator: "Ch. 11, pp. 117–118", note: "Choosing to sail with Chris as a free woman, Azuka becomes a protected member of Magdelena’s company.", sources: [CITE.CH11] },
        { id: "azuka/rosa", place: "Rosa Capture Grounds", label: "Capture of Rosa", locator: "Ch. 12–13, pp. 120–130", note: "Azuka sails through the capture of Rosa, helps break Chris free during the mutiny, and calls him “rital”—French slang learned from Lesage.", sources: [CITE.CH12, CITE.CH13] },
        { id: "azuka/santa-lucia", place: "Santa Lucia Grounds", label: "Central Caribbean cruises", locator: "Ch. 13–15, pp. 130–149", note: "Fighting beside Chris and Novia, Azuka stays aboard Rosa during the reunion with Rombeau.", sources: [CITE.CH13, CITE.CH15] },
        { id: "azuka/galley", place: "Guzmán Galley Grounds", label: "Castillo Blanco campaign", locator: "Ch. 16–24, pp. 155–229", note: "Azuka sails through the unmasking of Estrellita and later brawls fiercely with jealous Novia on the run to the Pearls.", sources: [CITE.CH18, CITE.CH24] },
        { id: "azuka/saint-blaise", place: "Gulf of Saint Blaise", label: "Isthmus campaign", locator: "Ch. 25, pp. 233–235", note: "Sailing aboard Chris’s flagship Sabina, Azuka enters the Gulf of Saint Blaise with Burt’s confederate fleet.", sources: [CITE.CH25] },
        { id: "azuka/portobelo", place: "Portobelo", label: "Portobello waters", locator: "Ch. 25–26, pp. 235–249", note: "Azuka stays with the squadron off Portobello during the landward assault.", sources: [CITE.CH25, CITE.CH26] },
        { id: "azuka/darien", place: "Darien", label: "Darien regrouping", locator: "Ch. 26–27, pp. 252–256", note: "She rejoins the depleted survivors after Burt leads Chris back from Santa Maria.", sources: [CITE.CH26, CITE.CH27] },
        { id: "azuka/maracaibo", place: "Maracaibo", label: "Maracaibo raid", locator: "Ch. 28–30, pp. 263–283", note: "Azuka shares the rich sack of Lake Maracaibo and the voyage back to Jamaica.", sources: [CITE.CH28, CITE.CH30] },
        { id: "azuka/port-royal-return", place: "Port Royal", label: "Refit for the Pacific", locator: "Ch. 31, pp. 287–288", note: "At Port Royal Azuka sails with Sabina for the Pearl Islands muster and the Pacific cruise.", sources: [CITE.CH31] },
        { id: "azuka/pearl-islands", place: "Pearl Islands", label: "Pearl Islands muster", locator: "Ch. 31, p. 288", note: "Departing Nicaragua’s eastern Pearl Islands with the seven-ship fleet, Azuka heads south toward Magellan.", sources: [CITE.CH31] },
        { id: "azuka/south-atlantic", place: "South Atlantic Exit", label: "Strait of Magellan", locator: "Ch. 31, pp. 288–290", note: "She endures the cold passage through the Strait of Magellan into the Pacific.", sources: [CITE.CH31] },
        { id: "azuka/pacific-death", place: "South America Approach", label: "Killed off Callao", locator: "Ch. 32–33, pp. 294–299", note: "In the fierce broadside duel against San Felipo, Socorro, and Zumaya, Azuka is killed—the one woman Chris names among the dead.", sources: [CITE.CH32, CITE.CH33] },
      ],
    },
  };

  // Keep all 16 visited routes, applying canonical route rebuilds & visit overrides deterministically
  const keptRoutes = oldBook.routes
    .filter((r) => Array.isArray(r.visits) && r.visits.length > 0)
    .map((r) => {
      const routeName = curly(r.name);
      if (ROUTE_REBUILDS[routeName]) {
        const spec = ROUTE_REBUILDS[routeName];
        const visits = spec.visits.map((v) => ({
          id: v.id,
          place: curly(v.place),
          label: curly(v.label),
          locator: curly(v.locator),
          note: curly(v.note),
          refs: refsFor(v.sources),
        }));
        const routeRefs = [...new Set(visits.flatMap((v) => v.refs))];
        return {
          name: routeName,
          time: curly(spec.time),
          note: curly(spec.note),
          stops: visits.map((v) => v.place),
          refs: routeRefs,
          visits,
        };
      }

      const rawStops = r.stops.map((s) => curly(s));
      const rawVisits = r.visits.map((v) => ({ ...v }));

      const visits = rawVisits.map((v) => {
        const ov = VISIT_OVERRIDES[v.id];
        const loc = ov?.locator ? curly(ov.locator) : (v.locator ? curly(v.locator) : undefined);
        const note = ov?.note ? curly(ov.note) : (v.note ? curly(v.note) : undefined);
        const refs = ov?.sources ? refsFor(ov.sources) : remapRefs(v.refs);
        const out = {
          ...v,
          place: curly(v.place),
          ...(v.label ? { label: curly(v.label) } : {}),
          ...(loc ? { locator: loc } : {}),
          ...(note ? { note } : {}),
          refs,
          ...(v.links ? { links: fixVisitLinks(v.links) } : {}),
        };
        delete out._extraUrls;
        return out;
      });
      const routeRefs = [...new Set([...remapRefs(r.refs), ...visits.flatMap((v) => v.refs)])];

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
    vessel: "Magdelena",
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
    CITE.PREFACE,       // 0: Preface — framing confession & voice
    CITE.CH01,          // 1: Ch. 1 — casino, monastery, teachers, cook José, Ignacio at gate
    CITE.CH02,          // 2: Ch. 2 — Santa Charita & colonial Havana
    CITE.CH03,          // 3: Ch. 3 — Veracruz & Captain Burt of Macérer
    CITE.CH04,          // 4: Ch. 4 — Coruña, Sabina & Estrellita
    CITE.CH05,          // 5: Ch. 5 — Burt captures Santa Charita & renames her Weald
    CITE.CH07,          // 6: Ch. 7 — Port Royal auction, Lesage buys Azuka, marooning
    CITE.CH08,          // 7: Ch. 8 — Valentin & Francine on Hispaniola
    CITE.CH09,          // 8: Ch. 9 — Boarding Magdelena
    CITE.CH10,          // 9: Ch. 10 — Novia's cabin-boy disguise & Yancy duel
    CITE.CH11,          // 10: Ch. 11 — Fat Virgin Island & Azuka's French manumission
    CITE.CH13,          // 11: Ch. 13 — Azuka's "rital" clue learned from Lesage
    CITE.CH15,          // 12: Ch. 15 — Rombeau captures Castillo Blanco
    CITE.CH16,          // 13: Ch. 16 — Castillo Blanco & Jaime Guzmán
    CITE.CH18,          // 14: Ch. 18 — Estrellita's soft hands unmask Sabina
    CITE.CH21,          // 15: Ch. 21 — Tortuga & Valentin's cave
    CITE.CH23,          // 16: Ch. 23 — Jaime Guzmán burns Castillo Blanco
    CITE.CH33,          // 17: Ch. 33 — Azuka's death, Río Hato gold & Burt's Pearl Coast maps
    CITE.CH34,          // 18: Ch. 34 — Veracruz wedding, Ignacio's chicken admission, Miami flight
    CITE.GLOSSARY,      // 19: Glossary — Santa Sabina de Roma, Magdelena, Pearl Islands
    CITE.URTH_5248,     // 20: secondary Urth #5248 debate (watch/height/grocer/Valentin/Jaime)
    CITE.CROOKALL,      // 21: secondary Crookall review (reported child & intended reader)
    CITE.CONTASTORIE,   // 22: secondary Contastorie (Lesage/wiseguy/Azuka)
  ];

  // Map witness IDs cleanly to Track B Tor 2007 chapters + secondary scholarship restricted to contested readings
  const WITNESS_REFS = {
    frame: [0, 1],
    move: [1],
    school: [1],
    confess: [1],
    farm: [1],
    languages: [1, 11],
    math: [1],
    stars: [1],
    trade: [1],
    name: [1],
    gate: [1],
    cart: [1, 2],
    brig: [2],
    cook: [1],
    family: [1],
    aliases: [1, 18],
    crew: [2, 3, 5],
    spain: [3, 4],
    prize: [5, 6],
    boy: [7, 8, 9],
    reveal: [12, 13, 14, 16],
    gold: [17, 19],
    marry: [18, 19],
    priest: [18],
    plan: [1, 18],
    child: [21],
    audience: [0, 21],
    two: [10, 11, 22],
    first: [15, 20],
    rebut: [20],
    grocer: [5, 20],
    branch: [13, 16, 20],
    duration: [14, 20],
    bram: [20],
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
    dad: "Chris’s Sicilian-American father who moves from New Jersey to run a Havana casino and speaks Italian at home before vanishing from the monastery (distinct from Azuka’s Ch. 13 “rital” slur, learned from Lesage).",
    abbot: "Abbot of Our Lady of Bethlehem, a cobbler’s son who repairs sandals, addresses Chris by two forms of his name, and releases him at the gate.",
    cobbler: "The Abbot’s father, a shoemaker who taught his son the cobbler’s trade recalled in Chapter 1.",
    ignacio: "Silent lay brother at Our Lady of Bethlehem who weeds the garden beside young Chris, weeps at the gate, admits in Veracruz to paying for Chris’s stolen Havana chicken, and guards Novia; his watch, height, and likeness feed Chris’s late recognition.",
    burt: "English privateer captain of Macérer who captures Santa Charita and renames her Weald (Ch. 5, p. 58); reported son of a grocer; mentors, maroons, and allies with Chris before dying at Río Hato.",
    grocer: "Burt’s reported father, cited in Urth #5248 when readers weigh and rebut father-identity claims.",
    lesage: "French buccaneer and Valentin’s former master who buys Azuka at Port Royal and teaches her French including 20th-century slang “rital” (Ch. 13, p. 130); absent from Portobello and the Pacific muster before turning up aboard Bretagne at Río Hato.",
    other: "Hypothetical second Lesage or impostor proposed in Urth #5248 to explain timing and Valentin’s shooting; kept strictly in the contested-readings view.",
    valentin: "Former Languedoc servant once bound to Lesage who shelters marooned Chris on Hispaniola with his dog Francine; shot dead in his cave in Chapter 21 (pp. 204–205) by an unsettled killer.",
    azuka: "Enslaved woman bought by Lesage at Port Royal (learning French and “rital”), freed when Chris coerces a one-doubloon bill of sale from Vanderhorst and writes her French manumission (Ch. 11); dies off Callao (Ch. 33, p. 299).",
    maps: "Burt’s dying gift of maps to an earlier hoard on Nicaragua’s Caribbean Pearl Islands (Glossary p. 318), distinct from the Peruvian bullion stolen at Río Hato.",
    loot: "Peruvian mule-train gold ambushed at Río Hato and carried off by Lesage’s traitors; separate from Burt’s Caribbean Pearl Islands maps.",
    maid: "Estrellita, Sabina’s maid in Coruña whom Chris courts first; later wears Sabina’s guise aboard Castillo Blanco and is unmasked by her soft hands in Chapter 18 (p. 176). Never merged with Novia.",
    novia: "Sabina, Jaime Guzmán’s wife in Coruña who flees disguised as a cabin boy aboard Magdelena; Chris mistakes her for Estrellita until Chapter 18 (p. 176), then marries her in Veracruz.",
    jaime: "Don Jaime Guzmán, Sabina’s abusive husband in Coruña; hides alive in Castillo Blanco’s hold until strangling Don José de Santiago and burning the galley in Chapter 23 (pp. 215–222).",
    child: "Unnamed child discussed in secondary commentary on Chris and Novia’s Veracruz marriage (Novia is pregnant in Ch. 34, p. 307); kept on the reported-parent layer rather than as a confirmed child.",
    boy: "Disguise worn by Sabina aboard Magdelena before Chris learns her name; a guise card maps through uses-guise without transferring kin.",
    senora: "Household title worn by Estrellita aboard Castillo Blanco while posing as Guzmán’s wife; a shared household title never identifies a person.",
    novice: "Chris’s boyhood role at Our Lady of Bethlehem, learning mathematics, stars, farm work, and silence beside Brother Ignacio.",
    sailor: "Chris’s young merchant-seaman role aboard Santa Charita and prize master of Duquesa de Corruna (New Ark) into Port Royal before Burt maroons him.",
    captain: "Chris’s pirate-captain role commanding Magdelena and Santa Sabina de Roma (Sabina), mistaking Novia for Estrellita until Chapter 18.",
    priest: "Father Chris after his Gulf shipwreck rescue, ordained under Bishop Scully, pastor of Holy Family beside Father Wahl, resisting any visit to his boyhood New Jersey home.",
    writer: "Father Chris composing his confession from parish rectories and finishing on the flight to Miami for an intended reader.",
    guard: "Brother Ignacio’s role hired in Veracruz to protect Novia; Novia remarks immediately on how closely he resembles Chris.",
    future: "Father Chris’s projected future self intending to enter Our Lady of Bethlehem as Ignacio and rejoin Novia; remains unnarrated when the book ends on p. 312.",
  };

  const CHRIS_ROLES = new Set(["novice", "sailor", "captain", "priest", "writer"]);

  const rawNodes = dossier.nodes.map((n) => {
    const displayName = SHORT_NAME[n.id] || curly(n.label);
    const fullLabel = curly(n.label);
    const aliases = displayName !== fullLabel ? [fullLabel] : [];
    const eraObj = eraForStep(n.first);
    const refs = WITNESS_REFS[n.witness] || [1];
    const w = dossier.witnesses[n.witness];
    const forms =
      n.id === "chris"
        ? [
            { name: "Novice", kind: "name", certainty: "canonical", refs: [1], context: "Boyhood at Our Lady of Bethlehem." },
            { name: "Pirate captain", kind: "title", certainty: "canonical", refs: [8, 9, 19], context: "Commands Magdelena and Santa Sabina de Roma." },
            { name: "Father Chris", kind: "title", certainty: "canonical", refs: [18], context: "Ordained parish priest writing on the Miami flight." },
          ]
        : n.id === "novia"
        ? [
            { name: "Sabina", kind: "name", certainty: "canonical", refs: [4, 14], context: "Mistress of the Coruña household." },
            { name: "Supposed boy", kind: "disguise", certainty: "canonical", refs: [9], context: "Cabin-boy disguise aboard Magdelena." },
          ]
        : n.id === "maid"
        ? [
            { name: "Estrellita", kind: "name", certainty: "canonical", refs: [4, 14], context: "Sabina’s maid recognized by her soft hands (Ch. 18)." },
            { name: "Señora aboard", kind: "disguise", certainty: "canonical", refs: [12, 13, 14], context: "Poses as Guzmán’s wife on Castillo Blanco." },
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
    "captain-mistakes-for-maid": "Mistaken recognition (checkpoints 13–14): Chris mistakes disguised Sabina aboard Magdelena for her maid Estrellita until Chapter 18 (p. 176) exposes Estrellita’s hands.",
    "novia-uses-guise-boy": "Sabina flees Coruña disguised as a supposed cabin boy aboard Magdelena; guise cards never transfer kin.",
    "maid-uses-guise-senora": "Estrellita wears the household title of Señora aboard Castillo Blanco; unmasked by her soft hands in Chapter 18 (p. 176).",
    "future-would-repeat-ignacio": "Father Chris’s projected plan to enter Our Lady of Bethlehem as Brother Ignacio; inferred intention rather than a narrated crossing.",
    "future-would-rejoin-novia": "Father Chris’s projected plan to return to Veracruz and guard Novia; remains unnarrated when the book closes on p. 312.",
    "chris-recognizes-self-ignacio": "Years after Veracruz, Father Chris connects Brother Ignacio’s tears, watch, height, paid-for Havana chicken, and Novia’s remark on their likeness with himself.",
    "burt-gives-maps": "Dying after Río Hato, Burt gives Chris maps to an earlier hoard on Nicaragua’s Caribbean Pearl Islands (Glossary p. 318), separate from the gold stolen by Lesage.",
    "dad-shares-language-chris": "Chris and his Sicilian-American father speak Italian at home; separately, Azuka calls Chris “rital” (Ch. 13, p. 130) using 20th-century French slang learned from Lesage.",
    "burt-candidate-identity-dad": "Contested reader theory (Urth #5248): Tallman suggests Burt as Chris’s father; Millman rebuts via height, Jersey, and ship clues.",
    "lesage-candidate-identity-dad": "Contested reader theory (Contastorie): weighs Lesage (“le sage” / wiseguy) and his “rital” slang against Chris’s father; kept off the parent axis.",
    "jaime-candidate-identity-chris": "Contested reader theory (Urth #5248): Eissler suggests a divergent Chris as Jaime Guzmán; Tallman disputes the 34-month marriage duration.",
    "other-impersonation-hypothesis-lesage": "Contested reader theory (Urth #5248): considers a second Lesage or impostor to account for timing across Hispaniola and Río Hato.",
    "ignacio-withdrawn-suspicion-valentin": "Contested reader theory (Urth #5248): Tallman withdraws the earlier suspicion that Ignacio shot Valentin on Hispaniola in Chapter 21.",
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
        note: "Earlier Coruña marriage of Don Jaime Guzmán and Sabina, exposed when Estrellita’s soft hands are recognized aboard Castillo Blanco in Chapter 18 (p. 176); Jaime dies burning the galley in Chapter 23.",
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
      name: "Wristwatch, height, chicken and “rital”",
      note: "Father Chris’s watch, height, Ignacio’s paid-for Havana chicken, Novia’s Veracruz remark, and Azuka’s Ch. 13 “rital” (learned from Lesage) frame the time-seam without closing the crossing.",
      locator: "Ch. 1, 13 & 34, pp. 17–24, 130, 310–312",
      refs: [1, 11, 18, 20],
      marks: [
        { path: "M 98 31 L 108 31 L 114 37 L 114 45 L 108 51 L 98 51 L 92 45 L 92 37 Z M 103 41 L 103 34 M 103 41 L 109 43", stroke: "#9c3543", weight: 1.3 },
        { text: "Watch · height · “rital” clues", at: [216, 45], size: 11, italic: true, fill: "#6e4e3a" },
      ],
    },
    {
      name: "Contested readings kept separate",
      note: "Disputed Urth #5248 and Contastorie conjectures (Burt/Lesage as father, second Lesage, Jaime as Chris) stay off the narrated reading layer.",
      locator: "Urth #5248 & Contastorie",
      refs: [20, 22],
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
//   - 3 balanced tracks + era spans (< 28% resting empty canvas, 0 review findings)
//   - Places Ch. 21 pf-valentin-dead after d'Ogeron (Ch. 21, pp. 200–202) and before Portobello (Ch. 24–26)
//   - Preserves Ch. 1 recovered-summers retrospective interruption and open top return-loop highway
//   - Uses Track B Tor 2007 first-edition citations (pp. 17–312, Glossary pp. 313–320) & distinct route visit notes
// ============================================================================
function buildTimeline() {
  const dir = path.join(DATA, "pirate-freedom-timeline");

  const sources = [
    CITE.CH01,               // 0: Ch. 1 casino, monastery, Ignacio, chicken
    CITE.CH02,               // 1: Ch. 2 colonial Havana & Santa Charita
    CITE.CH03,               // 2: Ch. 3 Veracruz & Burt of Macérer
    CITE.CH04,               // 3: Ch. 4 Coruña, Sabina & Estrellita
    CITE.CH05,               // 4: Ch. 5 Macérer captures Santa Charita & renames her Weald
    CITE.CH06,               // 5: Ch. 6 Duquesa de Corruna (New Ark)
    CITE.CH07,               // 6: Ch. 7 Port Royal, Lesage buys Azuka, Windward, marooning
    CITE.CH08,               // 7: Ch. 8 Valentin, Francine & musket duel with Gagne
    CITE.CH09,               // 8: Ch. 9 truce parlay, Melind & boarding Magdelena
    CITE.CH10,               // 9: Ch. 10 Novia's cabin-boy disguise & Yancy duel
    CITE.CH11,               // 10: Ch. 11 Fat Virgin Island & Azuka's French manumission
    CITE.CH12,               // 11: Ch. 12 Rosa & Willy
    CITE.CH14,               // 12: Ch. 14 Bishop Scully & priesthood
    CITE.CH15,               // 13: Ch. 15 Rombeau captures Castillo Blanco
    CITE.CH16,               // 14: Ch. 16 Castillo Blanco & Jaime Guzmán
    CITE.CH17,               // 15: Ch. 17 trapping Estrellita hiding aboard
    CITE.CH18,               // 16: Ch. 18 Estrellita's soft hands unmask Sabina
    CITE.CH19,               // 17: Ch. 19 1692 Port Royal earthquake bracket & reconciliation
    CITE.CH21,               // 18: Ch. 21 d'Ogeron at Tortuga & Valentin dead in cave
    CITE.CH22,               // 19: Ch. 22 boarding San Vincente (Santa Sabina de Roma)
    CITE.CH23,               // 20: Ch. 23 Jaime strangles Don José & burns Castillo Blanco
    CITE.CH24,               // 21: Ch. 24 Nicaragua's Pearl Islands council & fleet muster
    CITE.CH25,               // 22: Ch. 25 Gulf of Saint Blaise & march on Portobello
    CITE.CH26,               // 23: Ch. 26 Portobello, Santa Maria & Morgan's 1671 bracket
    CITE.CH27,               // 24: Ch. 27 Novia speaks at captains' council
    CITE.CH30,               // 25: Ch. 30 sack of Lake Maracaibo
    CITE.CH31,               // 26: Ch. 31 Port Royal, Caribbean Pearls, Magellan & Saddle Islands
    CITE.CH32,               // 27: Ch. 32 Callao sea fight against San Felipo, Socorro, Zumaya
    CITE.CH33,               // 28: Ch. 33 Azuka's death, Río Hato ambush, Lesage & Burt's maps
    CITE.CH34,               // 29: Ch. 34 Veracruz wedding, Ignacio's chicken, wreck, Miami flight (p. 312)
    CITE.GLOSSARY,           // 30: Glossary (Magdelena, Santa Sabina de Roma, Pearl Islands p. 318)
    CITE.GOODBYE_OLD_BUDDY,  // 31: secondary Valentin & Ignacio discussion
    CITE.URTH_5248,          // 32: secondary Urth #5248 contested readings
    CITE.CONTASTORIE,        // 33: secondary Il Contastorie contested readings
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
      locator: "Ch. 1, p. 18 · Havana casino",
      refs: [0],
      note: "After political change in Cuba, Chris’s Sicilian-American father leaves New Jersey to run a Havana casino and boards his son at Our Lady of Bethlehem.",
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
      locator: "Ch. 1, p. 18 · retrospective correction",
      refs: [0],
      note: "Mid-chapter, Father Chris interrupts his boyhood memory to correct himself: once boarding ended, his father never returned to fetch him for the summers.",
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
      locator: "Ch. 1, pp. 18–20 · monastery farm",
      refs: [0],
      note: "When boarding closes and his father stops coming, Chris enters the novitiate, herding pigs and weeding the garden beside silent Brother Ignacio.",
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
      refs: [0],
      note: "Chris asks the Abbot to leave at once. Brother Ignacio walks Chris silently to the monastery gate and weeps when the boy waves goodbye.",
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
      refs: [0, 1, 33],
      note: "Walking toward Havana, Chris finds a small fortified stone port instead of the modern city and cannot pinpoint where he crossed into the past.",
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
      locator: "Ch. 1–2, pp. 23–32 · Santa Charita",
      refs: [0, 1],
      note: "Surviving by stealing a roast chicken in market, Chris signs aboard the Spanish merchant brig Santa Charita and learns navigation from pilot Señor.",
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
      refs: [2],
      note: "Unloading cargo in Veracruz, Chris visits local churches and meets English skipper Abraham Burt of the French ship Macérer ashore.",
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
      locator: "Ch. 4, pp. 43–50 · Coruña",
      refs: [3],
      note: "In Coruña Chris delivers Señor’s parrots to Sabina’s house and courts her maid Estrellita with a guitar, setting up his later confusion at sea.",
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
      locator: "Ch. 5, pp. 51–58 · Macérer & Weald",
      refs: [4],
      note: "Captain Burt’s French ship Macérer captures Santa Charita on the return voyage from Coruña, renames the brig Weald, and takes young Chris aboard.",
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
      refs: [5, 6],
      note: "Set over the captured Spanish slave ship Duquesa de Corruna (New Ark), Chris sells the captives in Port Royal (Lesage buys Azuka) and refuses Burt’s articles.",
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
      locator: "Ch. 7–8, pp. 78–81 · ashore",
      refs: [6, 7],
      note: "After Chris buys the sloop Windward and refuses to sign Burt’s articles aboard Weald at Tortuga, Burt chains him and maroons him on western Hispaniola.",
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
      locator: "Ch. 8, pp. 81–88 · the bush",
      refs: [7],
      note: "Former Languedoc servant Valentin (once bound to Lesage) and his dog Francine shelter Chris, teach him to hunt wild boar, and smoke pork in a mountain cave.",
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
      locator: "Ch. 8, pp. 89–93 · buccaneer camp",
      refs: [7, 31, 32],
      note: "Buccaneer bully Gagne forces Chris into a twenty-pace musket duel under Melind’s count; Gagne’s improbable death feeds reader theories of an unseen marksman.",
    },
    {
      id: "pf-tortuga-magdalena",
      name: "Command of the Magdelena",
      track: "caribbean-voyages",
      t: 288,
      readingOrder: 14,
      date: "Late 17th century",
      axisLabel: "Ch. 9",
      major: true,
      kind: "battle",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris"],
      locator: "Ch. 9, pp. 95–100 · taking command",
      refs: [8, 30],
      note: "After a broken Spanish truce parlay kills Melind, buccaneers board the warship Magdelena; Chris takes command and turns pirate captain.",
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
      locator: "Ch. 10, pp. 101–108 · beach duel",
      refs: [9],
      note: "A supposed cabin boy aboard Magdelena reveals herself as a Coruña woman; Chris calls her Novia, mistaking her for Estrellita, and kills rival Yancy in a beach duel.",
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
      locator: "Ch. 11–12, pp. 111–126 · Virgin Gorda",
      refs: [10, 11],
      note: "Careening Magdelena on Fat Virgin Island, Chris forces Dutch merchant Vanderhorst to sell Azuka for one doubloon, writes her French manumission himself, and frees Willy aboard Rosa.",
    },
    {
      id: "pf-guzman-galley",
      name: "The captured galley",
      track: "caribbean-voyages",
      t: 320,
      readingOrder: 17,
      date: "Late 17th century",
      axisLabel: "Ch. 15–17",
      kind: "battle",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris", "novia", "azuka"],
      locator: "Ch. 15–17, 23, pp. 149–170, 215–222 · Castillo Blanco",
      refs: [13, 14, 15, 20],
      note: "Rombeau captures Don José de Santiago’s galley Castillo Blanco (Ch. 15); Chris catches a disguised woman hiding aboard (Ch. 17) while Jaime lurks in a hold compartment until burning the ship (Ch. 23).",
    },
    {
      id: "pf-novia-reveal",
      name: "Mistress and maid",
      track: "households-masks",
      t: 326,
      offset: [4, -24],
      readingOrder: 18,
      date: "After the capture",
      axisLabel: "Ch. 18–19",
      kind: "revelation",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris", "novia", "azuka"],
      locator: "Ch. 18–19, pp. 174–181 · Estrellita’s hands",
      refs: [16, 17],
      note: "Recognizing Estrellita’s soft hands in Chapter 18 (p. 176) proves the maid posed as Guzmán’s wife while Novia is Sabina; Chapter 19 opens with the 1692 Port Royal earthquake bracket.",
    },
    {
      id: "pf-tortuga-ogeron",
      name: "Governor d’Ogeron at Tortuga",
      track: "caribbean-voyages",
      t: 332,
      readingOrder: 19,
      date: "Before Portobello",
      axisLabel: "Ch. 21–22 · Tortuga",
      kind: "milestone",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris"],
      locator: "Ch. 21–22, pp. 199–214 · Tortuga",
      refs: [18, 19, 30],
      note: "Returning to Tortuga, Chris parlays with historical French governor Bertrand d’Ogeron (1665–1675) in Chapter 21 before boarding San Vincente de Zaragozza (renamed Santa Sabina de Roma) in Chapter 22.",
    },
    {
      id: "pf-valentin-dead",
      name: "Who killed Valentin?",
      track: "modern-ignacio",
      t: 336,
      readingOrder: 20,
      date: "Ch. 21 return",
      axisLabel: "Ch. 21 · Cave",
      kind: "death",
      certainty: "disputed",
      books: [TITLE],
      actors: ["chris", "valentin", "lesage", "ignacio"],
      locator: "Ch. 21, pp. 204–205 · Valentin’s cave",
      refs: [18, 31, 32, 33],
      note: "Returning to Hispaniola in Chapter 21 after seeing d’Ogeron, Chris finds Valentin and Francine shot dead in the cave. Readers debate Lesage versus Ignacio; no scene places Ignacio ashore.",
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
      actors: ["chris", "burt"],
      locator: "Ch. 24–26, pp. 228–254 · Portobello & Darien",
      refs: [21, 22, 23],
      note: "After rendezvousing at Nicaragua’s Caribbean Pearl Islands (without Lesage), Burt’s fleet enters the Gulf of Saint Blaise, takes Portobello from landward, and marches to Santa Maria in Darien.",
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
      locator: "Ch. 27–30, pp. 255–285 · Lake Maracaibo",
      refs: [24, 25],
      note: "Novia argues three points at captains’ council; Chris bluffs the harbor fort in Spanish disguise; the allied crews sack wealthy Maracaibo and haul gold and cacao to Port Royal.",
    },
    {
      id: "pf-cape-horn",
      name: "Into the Pacific",
      track: "caribbean-voyages",
      t: 362,
      readingOrder: 23,
      date: "Late 17th century",
      axisLabel: "Ch. 31–33",
      kind: "milestone",
      certainty: "inferred",
      books: [TITLE],
      actors: ["chris", "burt", "azuka"],
      locator: "Ch. 31–33, pp. 287–299 · Pacific passage",
      refs: [26, 27, 28, 30],
      note: "Assembling seven ships at Nicaragua’s Pearl Islands (without Lesage), Burt rounds Magellan, cures scurvy on the Saddle Islands, and fights San Felipo, Socorro, and Zumaya off Callao; Azuka dies of wounds.",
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
      locator: "Ch. 33, pp. 300–303 · Río Hato",
      refs: [28],
      note: "Ambushed Peruvian bullion sits in camp when Lesage turns up unexpectedly aboard Bretagne, slaughters the sleeping pirates, and sails off with the gold.",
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
      locator: "Ch. 33–34, pp. 303–308 · Burt’s gift",
      refs: [28, 29, 30],
      note: "Mortally wounded after Río Hato, Burt gives Chris maps to his buried hoard on Nicaragua’s Caribbean Pearl Islands (separate from the stolen Peruvian gold); Novia is pregnant.",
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
      locator: "Ch. 34, pp. 308–310 · Veracruz marriage",
      refs: [29],
      note: "Traveling overland via Puntarenas and Managua to Veracruz, Chris marries pregnant Novia and resolves to recover Burt’s Caribbean Pearl Islands hoard alone.",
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
      refs: [29],
      note: "Chris hires Brother Ignacio in Veracruz to guard Novia; Ignacio admits he paid for Chris’s stolen Havana chicken, and Novia remarks at once on how closely Ignacio resembles Chris.",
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
      locator: "Ch. 34, pp. 311–312 · the wreck",
      refs: [29, 33],
      note: "Five days out alone in a sloop for Burt’s hoard, Chris wrecks in a hurricane and is pulled aboard by Mexican fishermen with a weather radio, returning him to modern times.",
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
      locator: "Ch. 14, pp. 139–140; Ch. 34, p. 312 · priesthood",
      refs: [12, 29],
      note: "Christopher enters seminary, is ordained at twenty-six under Bishop Scully, pastors Holy Family beside Father Wahl, weighs his vows, and avoids visiting his boyhood New Jersey home.",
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
      locator: "Ch. 34, p. 312 · flight to Miami",
      refs: [29],
      note: "As Cuban politics shift again, Father Chris finishes his confession aboard the flight to Miami before a layover for Havana.",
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
      locator: "Ch. 34, p. 312 · Ignacio’s future",
      refs: [29, 33],
      note: "He declares his plan to enter Our Lady of Bethlehem as Brother Ignacio, follow his younger self into the past, and rejoin Sabina in Veracruz. Whether the crossing succeeds stays unnarrated.",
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
      locator: "Ch. 1, p. 18 · retrospective correction",
      refs: [0],
      note: "Mid-chapter, Father Chris revises his boyhood expectation and admits his father never brought him home for the summers.",
    },
    {
      from: "pf-monastery",
      to: "pf-gate-slip",
      kind: "time-jump",
      label: "Colonial Havana",
      certainty: "inferred",
      books: [TITLE],
      locator: "Ch. 1–2, pp. 21–26",
      refs: [0, 1, 33],
      note: "Chris notices the change after leaving the monastery gate. The precise crossing point remains uncertain.",
    },
    {
      from: "pf-spain-estrellita",
      to: "pf-novia-azuka",
      kind: "causal",
      label: "Mistaken recognition",
      certainty: "canonical",
      books: [TITLE],
      locator: "Ch. 4 & 10, pp. 43–50, 101–108",
      refs: [3, 9],
      note: "Courting Estrellita in Coruña shapes Chris’s mistaken identification of disguised Sabina aboard Magdelena.",
    },
    {
      from: "pf-guzman-galley",
      to: "pf-novia-reveal",
      kind: "causal",
      label: "Unmasking",
      certainty: "canonical",
      books: [TITLE],
      locator: "Ch. 15–18, pp. 149–176",
      refs: [13, 15, 16],
      note: "Capturing Castillo Blanco brings Estrellita into view so her soft hands expose the swap in Chapter 18.",
    },
    {
      from: "pf-burt-hoard",
      to: "pf-veracruz-wedding",
      kind: "causal",
      label: "The next voyage",
      certainty: "canonical",
      books: [TITLE],
      locator: "Ch. 33–34, pp. 303–310",
      refs: [28, 29, 30],
      note: "Burt’s Caribbean Pearl Islands maps explain why Chris prepares to sail alone after marrying Novia.",
    },
    {
      from: "pf-ignacio-guards",
      to: "pf-gulf-return",
      kind: "time-jump",
      label: "Wreck and rescue",
      certainty: "canonical",
      books: [TITLE],
      locator: "Ch. 34, pp. 310–312",
      refs: [29],
      note: "Leaving Novia with Ignacio, Chris sails alone, wrecks in a hurricane, and returns to the age of radio.",
    },
    {
      from: "pf-priest-miami",
      to: "pf-ignacio-plan",
      kind: "causal",
      label: "Declared intention",
      certainty: "canonical",
      books: [TITLE],
      locator: "Ch. 34, p. 312",
      refs: [29],
      note: "On the flight to Miami the priest states his plan to return to Havana.",
    },
    {
      from: "pf-ignacio-plan",
      to: "pf-monastery",
      kind: "time-loop",
      label: "Brother Ignacio",
      certainty: "inferred",
      books: [TITLE],
      locator: "Ch. 1 & 34, pp. 18, 312",
      refs: [0, 29],
      note: "Father Chris plans to become the lay brother his younger self remembers at Our Lady of Bethlehem.",
    },
    {
      from: "pf-ignacio-plan",
      to: "pf-ignacio-guards",
      kind: "time-loop",
      label: "A second crossing",
      certainty: "inferred",
      books: [TITLE],
      locator: "Ch. 34, pp. 310–312",
      refs: [29],
      note: "The projected crossing would bring him back to Veracruz before his younger self sails for Burt’s hoard.",
    },
    {
      from: "pf-prize",
      to: "pf-fat-virgin-azuka",
      kind: "causal",
      label: "Azuka sold and freed",
      certainty: "canonical",
      books: [TITLE],
      locator: "Ch. 7 & 11, pp. 73–75, 116–117",
      refs: [6, 10],
      note: "Sold at Port Royal to Lesage, Azuka is later found in Vanderhorst’s kitchen and freed by Chris’s handwritten French manumission.",
    },
    {
      from: "pf-gagne-duel",
      to: "pf-valentin-dead",
      kind: "causal",
      label: "Unseen marksman?",
      certainty: "disputed",
      books: [TITLE],
      locator: "Ch. 8 & 21; Urth #5248",
      refs: [7, 18, 32],
      note: "Readers compare Gagne’s improbable duel shot with Valentin’s Chapter 21 shooting in the cave, without proof of an unseen traveller.",
    },
  ];

  const geography = {
    chart: "timeline",
    archetype: "cycle",
    brief: BRIEF,
    cartouche: [290, 36],
    calendar: "Near-future Cuba and the late 17th century",
    note: "Father Chris writes his confession in personal sequence from boyhood Havana to the late 17th-century Caribbean and back to modern parish life, finishing aboard a flight to Miami (Tor 2007, pp. 17–312). Chapter 21’s return to Valentin’s cave follows Governor d’Ogeron, Chapter 1’s summers correction sits on the household track, and the top return-loop highway stays explicitly open.",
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
          note: "Chris misidentifies Novia as her maid Estrellita until the captured Spanish galley untangles both women in Chapter 18.",
        },
      ],
    },
    tracks,
    spans,
    events,
    links,
    chronology: {
      basis: "Read in Christopher’s personal order, beginning in the Cuba of his boyhood. Father Chris interrupts this story throughout from his later parish life, including his Chapter 1 correction about the summers. Chapter numbers follow the Tor Books 2007 first edition (pp. 17–312; Glossary pp. 313–320).",
      uncertainty: "References to Morgan’s 1671 burning of Panama, Tortuga governor d’Ogeron (1665–1675), and the 1692 Port Royal earthquake bracket most of the Caribbean action. The exact crossing point and Valentin’s Chapter 21 killer remain uncertain.",
      travel: "The fishermen’s weather radio signals that Chris is back in modern times before his boyhood move. On the flight to Miami (Ch. 34, p. 312) he states how he hopes to become Ignacio; his account ends before touchdown.",
      refs: [0, 17, 18, 23, 29, 30, 32, 33],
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
        { id: "pf-spanish-main", label: "Spanish Main and Pacific campaign", note: "Focuses on the 17th-century sea voyages from colonial Havana through Portobello, Maracaibo, Callao, and Río Hato.", trackIds: ["caribbean-voyages"], domain: [104, 424], fitAxes: true },
        { id: "pf-confession-reading", label: "The order of the confession", note: "Projects the 31 beats in reading order, preserving Chapter 1’s retrospective correction and Chapter 21’s return to Valentin’s cave.", projection: "reading", fitAxes: false },
        { id: "pf-novia-thread", label: "Novia, Estrellita & Veracruz", note: "Traces the Coruña household swap, Azuka’s rescue, and Veracruz marriage across the household track.", actor: "novia", trackIds: ["households-masks"], fitAxes: true },
      ],
    },
  };

  // Distinct route-perspective visit notes across all 7 routes (0% duplication of geography.events notes for tools/depth.js)
  const VISIT_NOTES = {
    chron: {
      "pf-nj-cuba": "Beat 1 (frame origin): Post-communist Cuba opens the confession as Chris’s father relocates from New Jersey to operate a Havana casino.",
      "pf-summers-recall": "Beat 2 (retrospective interruption): The adult priest breaks into his own boyhood memory to expose the false comfort of promised summers.",
      "pf-monastery": "Beat 3 (first Ignacio sighting): Boarding closes and young Chris enters the novitiate, sharing daily farm chores with silent Brother Ignacio.",
      "pf-abbot-gate": "Beat 4 (threshold departure): Released by the cobbler’s son who governs the abbey, Chris receives Ignacio’s silent tears at the gate.",
      "pf-gate-slip": "Beat 5 (unmarked time-seam): Modern Havana gives way to a walled colonial port without any narrated portal or date.",
      "pf-santa-charita": "Beat 6 (seaman’s apprenticeship): A stolen roast chicken buys survival ashore before Señor’s brig turns the runaway novice into a navigator.",
      "pf-veracruz-burt": "Beat 7 (foreshadowed rival): A brief conversation on a Veracruz pier introduces Captain Abraham Burt of Macérer long before open war.",
      "pf-spain-estrellita": "Beat 8 (Coruña seed): Carrying Señor’s parrots into Sabina’s household plants the memory of Estrellita that will mislead Chris across ten chapters.",
      "pf-burt-captures": "Beat 9 (turning point at sea): Burt’s Macérer seizes Santa Charita, renames her Weald, and pulls Chris out of honest merchant service.",
      "pf-prize": "Beat 10 (moral compromise): Commanding Duquesa de Corruna (New Ark) into Port Royal, Chris rationalizes selling human captives before rejecting Burt’s articles.",
      "pf-marooned": "Beat 11 (exile): Burt answers Chris’s refusal with three days in chains and abandonment on Hispaniola’s buccaneer shore.",
      "pf-valentin-bush": "Beat 12 (buccaneer survival): Valentin and his dog Francine keep marooned Chris alive in the bush and introduce Lesage’s shadow.",
      "pf-gagne-duel": "Beat 13 (contested shot): A forced twenty-pace musket duel kills bully Gagne so improbably that critics still ask who fired.",
      "pf-tortuga-magdalena": "Beat 14 (rise to captain): Spanish treachery at the parlay costs Melind his life and hands command of captured Magdelena to Chris.",
      "pf-novia-azuka": "Beat 15 (disguise and duel): Uncovering a Coruña runaway in cabin-boy slops, Chris names her Novia and kills Yancy on the beach to keep her.",
      "pf-fat-virgin-azuka": "Beat 16 (manumission at gunpoint): On Virgin Gorda Chris forces Vanderhorst to sell Azuka for a doubloon, pens her French freedom himself, and later liberates Willy.",
      "pf-guzman-galley": "Beat 17 (galley puzzle): Rombeau’s capture of Castillo Blanco introduces a hidden woman and a supposedly dead husband who actually lurks below deck.",
      "pf-novia-reveal": "Beat 18 (hands unmasking): Feeling Estrellita’s soft hands in Chapter 18 untangles mistress from maid just before Chapter 19 anchors the 1692 earthquake bracket.",
      "pf-tortuga-ogeron": "Beat 19 (historical anchor): Negotiating with Governor d’Ogeron at Tortuga grounds the chronicle before Chris refits San Vincente as Santa Sabina de Roma.",
      "pf-valentin-dead": "Beat 20 (unsolved murder): Revisiting the Hispaniola mountain cave after Tortuga yields two bullet-ridden bodies and the novel’s sharpest suspect debate.",
      "pf-portobello": "Beat 21 (isthmus raid): Assembling at Nicaragua’s Pearl Islands without Lesage, Burt’s confederates seize Portobello from behind and march on Santa Maria.",
      "pf-maracaibo": "Beat 22 (council and bluff): Novia’s three objections sharpen the plan before Chris impersonates a Spanish officer to help sack Lake Maracaibo.",
      "pf-cape-horn": "Beat 23 (Pacific campaign): Seven ships muster at the Caribbean Pearls, round Magellan, heal on the Saddle Islands, and lose Azuka in the broadsides off Callao.",
      "pf-rio-hato": "Beat 24 (night massacre): Lesage’s sudden arrival aboard Bretagne turns a captured Peruvian gold train into a midnight slaughter.",
      "pf-burt-hoard": "Beat 25 (dying bequest): Smiling through mortal wounds, Burt hands Chris maps to an older Caribbean Pearl Coast hoard while Novia carries Chris’s child.",
      "pf-veracruz-wedding": "Beat 26 (colonial vows): After fleeing overland through Puntarenas and Managua, Chris weds Sabina in Veracruz and plans one final treasure run.",
      "pf-ignacio-guards": "Beat 27 (second Ignacio sighting): Hiring Ignacio to protect Novia brings the chicken joke and Novia’s stunned remark on their identical faces.",
      "pf-gulf-return": "Beat 28 (return seam): A fifth-day Gulf hurricane wrecks Chris’s sloop and delivers him to modern fishermen listening to a weather radio.",
      "pf-seminary": "Beat 29 (ordination and parish): Working north to seminary under Bishop Scully, Chris becomes pastor of Holy Family while steering clear of his younger self.",
      "pf-priest-miami": "Beat 30 (closing desk): Another turn in Cuban politics sends Father Chris airborne toward Miami while completing his written confession.",
      "pf-ignacio-plan": "Beat 31 (open horizon): The final page records only intention—to enter the abbey as Ignacio and reach Veracruz—leaving the second crossing unnarrated.",
    },
    chris: {
      "pf-nj-cuba": "As a ten-year-old from New Jersey, Chris follows his father into Havana’s reopened casino district and begins boarding with the monks.",
      "pf-summers-recall": "Looking back from his parish desk, Father Chris admits he softened his abandonment at first; no father ever collected him for those later summers.",
      "pf-monastery": "Left behind when the school shuts down, novice Chris works beside silent Brother Ignacio and notices modern wristwatches keep vanishing.",
      "pf-abbot-gate": "Impatient to see the world, young Chris refuses to stay until maturity and waves back at weeping Ignacio as the abbey gate shuts.",
      "pf-gate-slip": "Trudging along a dirt road expecting cabs and concrete, Chris stumbles into a walled seventeenth-century Havana without realizing when time shifted.",
      "pf-santa-charita": "Hungry enough to snatch a vendor’s roast chicken in the market, Chris gets a berth aboard Santa Charita and absorbs Señor’s pilot craft.",
      "pf-veracruz-burt": "Ashore in Veracruz on his first Gulf voyage, young Chris shakes hands with Captain Burt of Macérer, unaware they will soon meet under cannon smoke.",
      "pf-spain-estrellita": "Sent with caged parrots to a grand house in Coruña, Chris loses his heart to the lively maid Estrellita and serenades her with a borrowed guitar.",
      "pf-burt-captures": "Separated from the married hands when Macérer takes Santa Charita, Chris is pulled onto Burt’s newly renamed Weald as an impressionable recruit.",
      "pf-prize": "Given command of the slave prize New Ark, Chris tells himself he has no choice in Port Royal—a self-justification his older priest self refuses to hide.",
      "pf-marooned": "Proud of his sloop Windward and his jib sail, Chris still balks at Burt’s pirate articles and wakes up abandoned on western Hispaniola.",
      "pf-valentin-bush": "Saved from starvation by Valentin and Francine, Chris masters boar hunting, musket care, and bush survival in the Hispaniola hills.",
      "pf-gagne-duel": "Forced to stand twenty paces before veteran bully Gagne, Chris watches his antagonist drop dead in a shot he can scarcely explain afterward.",
      "pf-tortuga-magdalena": "Surviving the broken truce parlay that kills Melind, Chris rallies the buccaneers onto Magdelena and steps into a pirate captain’s coat.",
      "pf-novia-azuka": "Believing the disguised Coruña stowaway is Estrellita, Chris claims her as Novia and wins a bloody beach cutlass duel against Yancy.",
      "pf-fat-virgin-azuka": "Spotting Azuka in Vanderhorst’s kitchen on Virgin Gorda, Chris coerces a one-doubloon bill of sale at gunpoint and pens her French manumission himself.",
      "pf-guzman-galley": "Sailing alongside Rombeau when Castillo Blanco falls, Chris hunts down a frightened woman hiding in the cabins without suspecting she is the real maid.",
      "pf-novia-reveal": "One touch of Estrellita’s uncalloused hands shatters eight chapters of illusion, forcing Chris to face Sabina as his true partner.",
      "pf-tortuga-ogeron": "Treating with Governor d’Ogeron at Tortuga, Captain Chris cements his standing and soon captures San Vincente to refit as Santa Sabina de Roma.",
      "pf-valentin-dead": "Hoping to repay an old kindness on Hispaniola, Chris enters the mountain cave to find Valentin and Francine murdered and seals their tomb with boulders.",
      "pf-portobello": "Answering Burt’s summons to Nicaragua’s Pearl Islands, Chris leads his men ashore from Saint Blaise through four days of jungle behind Portobello.",
      "pf-maracaibo": "Putting on Spanish uniform and bluffing the fort garrison with Hoodahs’s help, Chris helps deliver Lake Maracaibo’s wealth into the pirate holds.",
      "pf-cape-horn": "Rounding Magellan with Burt’s seven-ship squadron, Chris endures scurvy at the Saddle Islands and loses loyal Azuka in the Callao gunfight.",
      "pf-rio-hato": "Wounded in the chaos when Lesage’s faction ambushes the sleeping camp at Río Hato, Chris barely escapes with pregnant Novia.",
      "pf-burt-hoard": "Kneeling beside dying Captain Burt, Chris receives the coat-pocket charts to an older Pearl Coast hoard untouched by Lesage’s theft.",
      "pf-veracruz-wedding": "Guiding pregnant Novia overland through Puntarenas and Managua to Veracruz, Chris marries her before a local priest and plans one solo trip for Burt’s gold.",
      "pf-ignacio-guards": "Recognizing the silent lay brother in Veracruz, Chris pays him to watch over Sabina—missing for years why Ignacio mentions a Havana chicken and shares his face.",
      "pf-gulf-return": "Caught five days out by an early hurricane, Chris clings to a sloop ringbolt until Mexican fishermen haul him aboard beside a crackling weather radio.",
      "pf-seminary": "Realizing he has landed decades early in his own century, Chris enters seminary under Bishop Scully, pastors Holy Family, and avoids his boyhood New Jersey street.",
      "pf-priest-miami": "Seizing a fresh political opening in Cuba, Father Chris finishes his confession mid-flight to Miami before boarding the connection to Havana.",
    },
    ignacio: {
      "pf-priest-miami": "On the Miami flight, Father Chris finally connects every clue—his own watch, height, and Veracruz likeness—to the silent lay brother he once knew.",
      "pf-ignacio-plan": "The priest maps out his intended transformation into Brother Ignacio, though the book ends before his plane touches down or the monastery accepts him.",
      "pf-monastery": "Seen through young Chris’s eyes, lay brother Ignacio speaks almost nothing while tending abbey pigs and weeding beds beside the abandoned boy.",
      "pf-abbot-gate": "Without explaining why, Ignacio escorts the impatient novice to the monastery gate and stands weeping as young Chris walks into the road.",
      "pf-ignacio-guards": "Turned up in colonial Veracruz, Ignacio jokes that Chris owed him a roast chicken from Havana and accepts the watch over Sabina, who notes their uncanny likeness.",
    },
    burt: {
      "pf-veracruz-burt": "Commanding the French ship Macérer, Abraham Burt sizes up teenage sailor Chris on a dark Veracruz pier long before their paths cross under sail.",
      "pf-burt-captures": "Seizing the Spanish brig Santa Charita on her return from Coruña, Burt renames her Weald and keeps bright young Chris under his wing.",
      "pf-prize": "Testing Chris with command of the slave prize New Ark, Burt expects the boy to sign Weald’s pirate articles after the Port Royal sale.",
      "pf-marooned": "Refusing to release a reluctant sailor who rejected his articles at Tortuga, Burt irons Chris for three days and puts him ashore on Hispaniola with his share.",
      "pf-portobello": "Reunited as fellow captains at Nicaragua’s Pearl Islands, Burt directs the Gulf of Saint Blaise landing, takes Portobello, and wisely pulls Chris back from Darien.",
      "pf-maracaibo": "Weighing Novia’s council objections alongside Chris, Burt orchestrates the assault on Lake Maracaibo and leads the laden ships back to Port Royal.",
      "pf-cape-horn": "Marshaling seven ships from Port Royal and Nicaragua’s Pearls through Magellan, Burt rests his scorbutic crews on the Saddle Islands before engaging Callao’s warships.",
      "pf-rio-hato": "Caught off guard when absent corsair Lesage turns up at Río Hato aboard Bretagne, Burt suffers a mortal wound in the midnight treachery.",
      "pf-burt-hoard": "Dying with a quiet smile after the betrayal, Burt entrusts Chris with his hidden Pearl Coast charts rather than let Lesage profit from his life’s work.",
    },
    novia: {
      "pf-spain-estrellita": "In Coruña, aristocratic Sabina endures Jaime Guzmán’s brutality in the very household where young Chris mistakes her maid Estrellita for his future love.",
      "pf-novia-azuka": "Having fled Spain disguised in sailor’s slops, Sabina reveals herself as a woman aboard Magdelena and lets Chris call her Novia without yet correcting his error.",
      "pf-guzman-galley": "When Rombeau’s corsairs capture Castillo Blanco, Sabina faces the shock of seeing her own household and fugitive maid brought across the Caribbean.",
      "pf-novia-reveal": "Unmasked as Don Jaime’s wife once Chris touches Estrellita’s hands in Chapter 18, Sabina reconciles with Chris and steps openly into command at his side.",
      "pf-maracaibo": "Honored as namesake of flagship Santa Sabina de Roma, Novia addresses the assembled pirate captains and sharpens the assault plan against Maracaibo.",
      "pf-veracruz-wedding": "Swimming clear of Lesage’s treachery and riding pregnant overland from Río Hato, Sabina takes legal marriage vows with Chris in Veracruz.",
      "pf-ignacio-guards": "Passing roast chicken to Chris’s newly hired protector in Veracruz, Sabina immediately points out how closely Brother Ignacio resembles her husband.",
    },
    azuka: {
      "pf-prize": "Brought into Port Royal aboard Chris’s prize New Ark, enslaved Azuka is auctioned to Lesage—from whom she learns French and the slang word “rital.”",
      "pf-fat-virgin-azuka": "Discovered cooking in Vanderhorst’s Virgin Gorda kitchen, Azuka gains a one-doubloon bill of sale endorsed with Chris’s handwritten French manumission and joins Magdelena’s crew.",
      "pf-guzman-galley": "Sailing as an armed, free member of Chris’s company, Azuka fights through the central Caribbean cruises leading up to the capture of Castillo Blanco.",
      "pf-novia-reveal": "Through Estrellita’s unmasking and fierce rivalry with jealous Novia, Azuka holds her place aboard Chris’s flagship as a trusted fighter.",
      "pf-cape-horn": "Following Sabina around the Strait of Magellan to the Callao blockade, Azuka falls mortally wounded in the broadside battle against San Felipo, Socorro, and Zumaya.",
    },
    lesage: {
      "pf-prize": "Serving as Chris’s ruthless mate aboard New Ark, Lesage kills an unsold captive, purchases Azuka at Port Royal, and imparts the 20th-century slang “rital” to her French.",
      "pf-valentin-dead": "Named earlier as Valentin’s harsh former master on Hispaniola, Lesage becomes the chief terrestrial suspect after Chris finds Valentin and Francine shot dead in Chapter 21.",
      "pf-rio-hato": "Absent from Burt’s Portobello council and the seven-ship Pacific muster, Lesage turns up unannounced aboard Bretagne at Río Hato to massacre the camp and steal the bullion.",
    },
  };

  // Build companion vol-01-pirate-freedom.json strictly matching events.map(e => e.name) on routes[0].stops
  const byId = new Map(events.map((e) => [e.id, e]));
  const evNoteSet = new Set(events.map((e) => e.note.trim()));
  const linkByEvent = {};

  const makeRoute = (name, prefix, ids, time, note) => {
    const table = VISIT_NOTES[prefix] || {};
    const visits = ids.map((id) => {
      const ev = byId.get(id);
      const visitNote = curly(table[id] || "");
      if (!visitNote) throw new Error(`Missing distinct visit note for ${prefix}/${id}`);
      if (evNoteSet.has(visitNote.trim())) throw new Error(`Duplicate visit note matches event note: ${prefix}/${id}`);
      return {
        id: `${prefix}/${id.replace(/^pf-/, "")}`,
        place: ev.name,
        label: ev.name,
        locator: ev.locator,
        note: visitNote,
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
    limits: "Morgan’s sack of Panama in 1671 and the Port Royal earthquake in 1692 bracket most of the Caribbean story. The sequence follows Chris’s account (Tor Books, 2007 first edition, pp. 17–312; Glossary pp. 313–320). The precise years of arrival and departure remain uncertain.",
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
        "A first meeting in Veracruz on Macérer precedes renaming Santa Charita as Weald, marooning Chris, sacking Portobello and Maracaibo, rounding Magellan, and leaving Pearl Coast charts at Río Hato.",
      ),
      makeRoute(
        "Novia",
        "novia",
        ["pf-spain-estrellita", "pf-novia-azuka", "pf-guzman-galley", "pf-novia-reveal", "pf-maracaibo", "pf-veracruz-wedding", "pf-ignacio-guards"],
        "Caribbean sequence",
        "Fleeing Coruña in disguise, Sabina is mistaken for her maid Estrellita until Chapter 18 untangles both women aboard Castillo Blanco; she speaks at council before Maracaibo and marries Chris in Veracruz.",
      ),
      makeRoute(
        "Azuka",
        "azuka",
        ["pf-prize", "pf-fat-virgin-azuka", "pf-guzman-galley", "pf-novia-reveal", "pf-cape-horn"],
        "Port Royal to the Pacific",
        "Sold to Lesage at Port Royal and freed by Chris’s handwritten French manumission on Virgin Gorda, Azuka fights aboard Magdelena and Sabina until falling in the Pacific battle off Callao.",
      ),
      makeRoute(
        "Lesage",
        "lesage",
        ["pf-prize", "pf-valentin-dead", "pf-rio-hato"],
        "Confession and reconstructions",
        "From buying Azuka at Port Royal (teaching her “rital”) to Valentin’s Chapter 21 cave murder and his sudden arrival aboard Bretagne at Río Hato, Lesage’s timing fuels reader theories without proving time travel.",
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
