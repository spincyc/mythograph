// Sheet 1: pirate-freedom (The Caribbean, Spanish Main & Pacific Approaches)
// Built 100% from the 36-unit cold-room full-text cross-index (zero legacy data/pirate-freedom reads).
"use strict";

const path = require("path");
const { round } = require("../../kit/shapes");
const { faults, weigh } = require("../../kit/write");
const { DATA, BRIEF, TITLE, AUTHOR, CATEGORY, CITE, readJSON, writeJSON, writeStage, curly, sourceTable } = require("./common");

function organicCoastFromOctagon(ring) {
  if (ring.length !== 8) return ring;
  let cx = 0, cy = 0;
  for (const [x, y] of ring) { cx += x; cy += y; }
  cx /= ring.length;
  cy /= ring.length;
  const seed = Math.round(cx * 13.7 + cy * 31.3) & 0xffff;
  const wave = (k, freq, phase) => Math.sin(seed * 0.017 + k * freq + phase);
  const out = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const vx = a[0] - cx, vy = a[1] - cy;
    const rScale = 1 + 0.14 * wave(i, 1.9, 0.4) + 0.07 * wave(i, 3.7, 1.8);
    out.push([round(cx + vx * rScale), round(cy + vy * rScale)]);
    const mx = (a[0] + b[0]) * 0.5, my = (a[1] + b[1]) * 0.5;
    const mvx = mx - cx, mvy = my - cy;
    const mScale = 0.96 + 0.16 * wave(i + 0.5, 2.3, 2.1) - 0.06 * wave(i + 0.5, 4.1, 0.7);
    out.push([round(cx + mvx * mScale), round(cy + mvy * mScale)]);
  }
  return out;
}

function buildLandMap() {
  const dir = path.join(DATA, "pirate-freedom");
  const baseLand = readJSON(path.join(__dirname, "land-base.json"));
  const land = {
    ...baseLand,
    coast: baseLand.coast.map(organicCoastFromOctagon),
  };

  // Every settlement below is a real place directly visited in the 36-unit text, projected onto Natural Earth (±1px).
  const settlements = {
    "Havana": { at: [595, 234], offset: [-10, -8], major: true, kind: "capital" },
    "Miami": { at: [675, 130], offset: [9, 2], kind: "port" },
    "Veracruz": { at: [87, 392], offset: [11, 2], major: true, kind: "port" },
    "Port Royal": { at: [798, 442], offset: [11, 7], major: true, kind: "port" },
    "Long Bay": { at: [818, 436], offset: [10, -8], minZoom: 1.5, kind: "port" },
    "Tortuga": { at: [947, 358], offset: [0, -16], major: true, kind: "port" },
    "San Domingo": { at: [1053, 421], offset: [10, 5], kind: "port" },
    "Cow Island": { at: [917, 437], offset: [-10, 12], kind: "port" },
    "Fat Virgin Island": { at: [1258, 420], offset: [9, -8], kind: "port" },
    "Spanish Town (Virgin Gorda)": { at: [1259, 437], offset: [-10, 10], minZoom: 2.0, kind: "port" },
    "Curaçao": { at: [1090, 675], offset: [10, -4], kind: "port" },
    "Pearl Islands": { at: [556, 662], offset: [11, 3], kind: "port" },
    "Gulf of Saint Blaise": { at: [721, 777], offset: [10, -6], minZoom: 1.6, kind: "port" },
    "Portobelo": { at: [694, 778], offset: [-10, -10], major: true, kind: "port" },
    "Santa Maria": { at: [766, 835], offset: [10, 4], kind: "camp" },
    "Maracaibo": { at: [990, 734], offset: [-10, 4], major: true, kind: "port" },
    "Gibraltar": { at: [1011, 790], offset: [10, 4], kind: "port" },
    "Río Hato": { at: [676, 825], offset: [-10, 8], kind: "port" },
    "Puntarenas": { at: [504, 761], offset: [-10, 10], kind: "port" },
    "Managua": { at: [451, 675], offset: [-10, 6], kind: "camp" },
  };

  // Fictional sites, sea-battle grounds, and off-map approaches clearly marked as estimates.
  const estimates = {
    "Our Lady of Bethlehem": [579, 245],
    "Hispaniola Buccaneer Coast": [929, 374],
    "Valentin’s Cave": [953, 385],
    "Parlay Clearing": [988, 396],
    "Big Cayemite": [912, 415],
    "Vanderhorst’s Plantation": [1265, 433],
    "Pigeon Island Fort": [992, 720],
    "Caribbean Sea Lanes (Capture)": [457, 286],
    "Rosa Capture Grounds": [1028, 486],
    "Castillo Blanco Grounds": [845, 540],
    "Bay of Campeche (Shipwreck)": [173, 352],
    "Atlantic Passage (to Coruña)": [1352, 256],
    "South Atlantic Exit (Magellan)": [1371, 712],
    "Pacific Approach (Saddle Islands & Callao)": [741, 928],
    "Northern Approach (NJ & Parishes)": [704, 36],
  };

  const details = {
    "Castillo del Morro (Havana)": { at: [597, 232], minZoom: 2.4, kind: "fort" },
    "San Juan de Ulúa": { at: [89, 391], minZoom: 2.4, kind: "fort" },
    "Panama City": { at: [703, 811], offset: [10, 2], minZoom: 1.3, kind: "ruin" },
    "Lake Bayana (anachronistic)": { at: [726, 794], offset: [10, 3], minZoom: 2.0, kind: "landmark" },
    "Lookout Island": { at: [998, 716], minZoom: 2.1, kind: "fort" },
    "Morant Point": { at: [824, 444], minZoom: 2.0, kind: "landmark" },
    "Lady Marie Cape": { at: [892, 416], minZoom: 2.1, kind: "landmark" },
    "Gulf of Gonâve": { at: [935, 405], minZoom: 1.8, kind: "pass" },
    "Jamaica Channel": { at: [865, 432], minZoom: 1.8, kind: "pass" },
    "Windward Passage": { at: [895, 368], minZoom: 1.7, kind: "pass" },
    "Yucatán Channel": { at: [462, 294], minZoom: 1.8, kind: "pass" },
    "Florida Straits": { at: [648, 178], minZoom: 1.7, kind: "pass" },
    "Old Bahama Channel": { at: [742, 268], minZoom: 1.9, kind: "pass" },
    "Gulf of Venezuela": { at: [996, 684], minZoom: 1.7, kind: "pass" },
    "Kuna Village": { at: [730, 790], minZoom: 2.2, kind: "landmark" },
  };

  const regions = {
    "Cuba & Modern Threshold": [500, 100, 320, 220],
    "Gulf & New Spain": [40, 220, 440, 270],
    "Jamaica & Hispaniola": [740, 310, 360, 220],
    "Virgin Islands & Lesser Antilles": [1140, 340, 240, 210],
    "Nicaragua & Costa Rica": [410, 580, 230, 240],
    "Isthmus & Darien": [620, 720, 220, 210],
    "Maracaibo & Spanish Main": [910, 620, 240, 240],
  };

  const titles = {
    "Gulf of Mexico": [310, 148, 0, 18, "sea"],
    "Atlantic Ocean": [1148, 292, -8, 17, "sea"],
    "Caribbean Sea": [958, 578, -6, 20, "sea"],
    "Pacific Ocean": [485, 868, 18, 16, "sea"],
    "Cuba": [715, 296, 18, 13, "region"],
    "Hispaniola": [994, 396, 12, 11, "region"],
    "Jamaica": [775, 424, 0, 10, "region"],
    "Yucatán": [356, 366, 0, 13, "region"],
    "New Spain": [116, 466, 24, 13, "region"],
    "Spanish Main": [1082, 774, -6, 14, "region"],
    "Bahamas": [832, 210, 42, 10, "region"],
  };

  const geoSources = [
    CITE.PREFACE, CITE.CH01, CITE.CH03, CITE.CH05, CITE.CH07, CITE.CH09,
    CITE.CH11, CITE.CH18, CITE.CH20, CITE.CH21, CITE.CH23, CITE.CH24,
    CITE.CH26, CITE.CH28, CITE.CH29, CITE.CH30, CITE.CH31, CITE.CH33,
    CITE.CH34, CITE.GLOSSARY, CITE.NE_LAND, CITE.NE_PLACES,
  ];

  const geography = {
    chart: "land",
    brief: BRIEF,
    climate: "none",
    symbolScale: 0.62,
    compass: [1182, 162],
    cartouche: [215, 772],
    scale: { label: "300 NAUTICAL MILES (ESTIMATED)", width: 200 },
    ships: [
      [255, 198, 0.72],
      [674, 514, 0.76],
      [1146, 558, 0.72],
      [964, 168, 0.56],
    ],
    note: "Maps all thirty-six units of Pirate Freedom across real Natural Earth coastlines. Nicaragua’s Pearl Islands follow Wolfe’s Glossary (p. 318), Lake Bayana notes Chris’s 1976 anachronism in Darien, and dashed breaks mark unnarrated gaps for Brother Ignacio, Lesage’s Tortuga-to-Río Hato leap, and the monastery time-seam.",
    sources: geoSources,
  };

  // Passages: every sea lane, overland march, and explicit break
  const passages = [
    // Modern & Cuba threshold
    { from: "Northern Approach (NJ & Parishes)", to: "Havana", mode: "sea", via: [[686, 105], [648, 175]] },
    { from: "Northern Approach (NJ & Parishes)", to: "Miami", mode: "sea", via: [[692, 82]] },
    { from: "Havana", to: "Our Lady of Bethlehem", mode: "land", via: [[586, 240]] },
    { from: "Havana", to: "Veracruz", directed: true, names: ["Brother Ignacio"], break: "How Brother Ignacio crosses from colonial Havana to Veracruz goes unnarrated; no intervening itinerary appears." },
    { from: "Havana", to: "Veracruz", mode: "sea", via: [[462, 276], [286, 310], [166, 355]] },
    { from: "Veracruz", to: "Atlantic Passage (to Coruña)", mode: "sea", via: [[260, 290], [492, 240], [662, 186], [960, 200], [1200, 232]] },
    { from: "Atlantic Passage (to Coruña)", to: "Caribbean Sea Lanes (Capture)", mode: "sea", via: [[1160, 230], [835, 224], [610, 212], [500, 250]] },
    { from: "Veracruz", to: "Caribbean Sea Lanes (Capture)", mode: "sea", via: [[220, 326], [358, 296]] },
    { from: "Caribbean Sea Lanes (Capture)", to: "Port Royal", mode: "sea", via: [[516, 356], [662, 422]] },
    { from: "Port Royal", to: "Tortuga", mode: "sea", via: [[854, 412], [902, 368]] },
    { from: "Tortuga", to: "Hispaniola Buccaneer Coast", mode: "sea", via: [[938, 367]] },
    { from: "Hispaniola Buccaneer Coast", to: "Valentin’s Cave", mode: "land", via: [[941, 380]] },
    { from: "Hispaniola Buccaneer Coast", to: "Parlay Clearing", mode: "land", via: [[958, 385]] },
    { from: "Parlay Clearing", to: "San Domingo", mode: "sea", via: [[1036, 398], [1062, 412]] },
    { from: "Atlantic Passage (to Coruña)", to: "San Domingo", mode: "sea", via: [[1264, 322], [1142, 386]] },
    { from: "San Domingo", to: "Fat Virgin Island", mode: "sea", via: [[1145, 434], [1214, 428]] },
    { from: "Fat Virgin Island", to: "Vanderhorst’s Plantation", mode: "sea", via: [[1264, 427]] },
    { from: "Vanderhorst’s Plantation", to: "Spanish Town (Virgin Gorda)", mode: "land", via: [[1262, 435]] },
    { from: "Spanish Town (Virgin Gorda)", to: "Fat Virgin Island", mode: "sea", via: [[1254, 429]] },
    { from: "Port Royal", to: "Vanderhorst’s Plantation", directed: true, names: ["Azuka"], break: "Chris explicitly wonders how Azuka passed from Lesage on Windward to Vanderhorst’s Virgin Gorda kitchen; the novel never explains it." },
    { from: "Fat Virgin Island", to: "Rosa Capture Grounds", mode: "sea", via: [[1180, 466], [1100, 480]] },
    { from: "Caribbean Sea Lanes (Capture)", to: "Rosa Capture Grounds", mode: "sea", via: [[650, 440], [875, 488]] },
    { from: "Port Royal", to: "Rosa Capture Grounds", mode: "sea", via: [[890, 476], [966, 486]] },
    { from: "Rosa Capture Grounds", to: "Castillo Blanco Grounds", mode: "sea", via: [[944, 514]] },
    { from: "Atlantic Passage (to Coruña)", to: "Castillo Blanco Grounds", mode: "sea", via: [[1220, 395], [1050, 488], [938, 526]] },
    { from: "Castillo Blanco Grounds", to: "Port Royal", mode: "sea", via: [[818, 496]] },
    { from: "Port Royal", to: "Big Cayemite", mode: "sea", via: [[856, 432], [890, 420]] },
    { from: "Big Cayemite", to: "Tortuga", mode: "sea", via: [[922, 392], [932, 370]] },
    { from: "Tortuga", to: "Valentin’s Cave", mode: "land", via: [[948, 372]] },
    { from: "Valentin’s Cave", to: "Cow Island", mode: "sea", via: [[905, 392], [888, 424], [904, 436]] },
    { from: "Tortuga", to: "Cow Island", mode: "sea", via: [[900, 384], [888, 424], [906, 436]] },
    { from: "Castillo Blanco Grounds", to: "Cow Island", mode: "sea", via: [[882, 490]] },
    { from: "Port Royal", to: "Cow Island", mode: "sea", via: [[860, 450]] },
    { from: "Cow Island", to: "Long Bay", mode: "sea", via: [[868, 444]] },
    { from: "Port Royal", to: "Long Bay", mode: "sea", via: [[814, 448]] },
    { from: "Long Bay", to: "Pearl Islands", mode: "sea", via: [[732, 516], [642, 594]] },
    { from: "Port Royal", to: "Pearl Islands", mode: "sea", via: [[724, 520], [636, 596]] },
    { from: "Pearl Islands", to: "Gulf of Saint Blaise", mode: "sea", via: [[614, 712], [680, 746]] },
    { from: "Gulf of Saint Blaise", to: "Portobelo", mode: "land", via: [[708, 782]] },
    { from: "Portobelo", to: "Santa Maria", mode: "land", via: [[718, 796], [744, 816]] },
    { from: "Santa Maria", to: "Long Bay", mode: "sea", via: [[746, 756], [776, 608], [806, 494]] },
    { from: "Santa Maria", to: "Port Royal", mode: "sea", via: [[744, 752], [774, 606], [794, 496]] },
    { from: "Long Bay", to: "Curaçao", mode: "sea", via: [[922, 512], [1020, 600]] },
    { from: "Port Royal", to: "Curaçao", mode: "sea", via: [[912, 518], [1016, 604]] },
    { from: "Curaçao", to: "Pigeon Island Fort", mode: "sea", via: [[1046, 682], [1006, 696]] },
    { from: "Pigeon Island Fort", to: "Maracaibo", mode: "sea", via: [[991, 727]] },
    { from: "Maracaibo", to: "Gibraltar", mode: "sea", via: [[998, 764]] },
    { from: "Gibraltar", to: "Port Royal", mode: "sea", via: [[994, 716], [966, 646], [892, 540]] },
    { from: "Maracaibo", to: "Port Royal", mode: "sea", via: [[990, 704], [954, 632], [882, 530]] },
    { from: "Pearl Islands", to: "South Atlantic Exit (Magellan)", mode: "sea", via: [[710, 650], [920, 622], [1140, 648], [1280, 688]] },
    { from: "South Atlantic Exit (Magellan)", to: "Pacific Approach (Saddle Islands & Callao)", directed: true, break: "Seven ships round the Strait of Magellan off-map, spend two weeks curing scurvy on the Saddle Islands, and fight three treasure ships off Callao." },
    { from: "Pacific Approach (Saddle Islands & Callao)", to: "Río Hato", mode: "sea", via: [[706, 876]] },
    { from: "Tortuga", to: "Río Hato", directed: true, names: ["Captain Lesage"], break: "Lesage claims he missed Portobello after an unshipped rudder yet arrives on the Pacific coast at Río Hato with four ships; his intervening route is an intentional narrative hole." },
    { from: "Río Hato", to: "Puntarenas", mode: "land", via: [[622, 822], [558, 796]] },
    { from: "Puntarenas", to: "Managua", mode: "land", via: [[476, 720]] },
    { from: "Managua", to: "Veracruz", mode: "land", via: [[398, 636], [304, 578], [190, 502], [116, 444]] },
    { from: "Veracruz", to: "Bay of Campeche (Shipwreck)", mode: "sea", via: [[134, 372]] },
    { from: "Veracruz", to: "Northern Approach (NJ & Parishes)", directed: true, names: ["Chris"], break: "Rescued by Mexican fishermen with a weather radio, Chris works Mexican boats, crosses into the United States, enters seminary, and serves Saint Teresa’s and Holy Family parishes." },
    { from: "Port Royal", to: "Hispaniola Buccaneer Coast", mode: "sea", via: [[868, 408], [908, 384]] },
    // Additional verified direct sea/land legs across crew & fleet routes
    { from: "Valentin’s Cave", to: "Parlay Clearing", mode: "land", via: [[970, 391]] },
    { from: "Spanish Town (Virgin Gorda)", to: "Rosa Capture Grounds", mode: "sea", via: [[1178, 472], [1096, 482]] },
    { from: "Big Cayemite", to: "Cow Island", mode: "sea", via: [[894, 424], [904, 434]] },
    { from: "Cow Island", to: "Pearl Islands", mode: "sea", via: [[800, 534], [678, 608]] },
    { from: "Pearl Islands", to: "Portobelo", mode: "sea", via: [[610, 722], [662, 756]] },
    { from: "Long Bay", to: "Maracaibo", mode: "sea", via: [[912, 540], [968, 646]] },
    { from: "Hispaniola Buccaneer Coast", to: "Rosa Capture Grounds", mode: "sea", via: [[1020, 400], [1072, 444]] },
    { from: "Rosa Capture Grounds", to: "Long Bay", mode: "sea", via: [[926, 466], [858, 446]] },
    { from: "Curaçao", to: "Maracaibo", mode: "sea", via: [[1040, 686], [998, 706]] },
    { from: "Portobelo", to: "Maracaibo", mode: "sea", via: [[786, 726], [898, 678], [978, 696]] },
    { from: "Long Bay", to: "Portobelo", mode: "sea", via: [[772, 566], [730, 686]] },
    { from: "Castillo Blanco Grounds", to: "Portobelo", mode: "sea", via: [[790, 648], [736, 724]] },
    { from: "Castillo Blanco Grounds", to: "Big Cayemite", mode: "sea", via: [[878, 482]] },
    { from: "Cow Island", to: "Portobelo", mode: "sea", via: [[834, 578], [758, 692]] },
    { from: "Cow Island", to: "Santa Maria", mode: "sea", via: [[852, 594], [790, 720]] },
    { from: "Cow Island", to: "Maracaibo", mode: "sea", via: [[948, 562], [978, 660]] },
    { from: "Pigeon Island Fort", to: "Gibraltar", mode: "sea", via: [[998, 755]] },
    { from: "Santa Maria", to: "Curaçao", mode: "sea", via: [[834, 710], [964, 650]] },
    { from: "Gulf of Saint Blaise", to: "Santa Maria", mode: "land", via: [[744, 806]] },
    // Compressed Magellan transit breaks for secondary routes that summarize the Port Royal -> Pearl -> Magellan leg
    { from: "Maracaibo", to: "Pacific Approach (Saddle Islands & Callao)", directed: true, break: "After refitting at Port Royal and mustering at Nicaragua’s Pearls, the seven-ship squadron rounds the Strait of Magellan off-map to reach the Saddle Islands and Callao." },
    { from: "Port Royal", to: "Pacific Approach (Saddle Islands & Callao)", directed: true, break: "Sailing via Nicaragua’s Pearls and the Strait of Magellan off-map, Sabina reaches the Saddle Islands and Callao." },
    { from: "Maracaibo", to: "Río Hato", directed: true, break: "After Port Royal, Nicaragua’s Pearls, Magellan, and the Callao fight, Magdelena reaches Río Hato where Lesage’s planted men seize her." },
    { from: "Santa Maria", to: "Río Hato", directed: true, break: "Continuing through Maracaibo, Port Royal, Magellan, and Callao aboard Sabina, Mahu and Big Ned reach Río Hato before Lesage’s midnight ambush." },
  ];

  const st = sourceTable();
  const makeRoute = (name, time, note, visits) => {
    const outVisits = visits.map((v) => ({
      id: v.id,
      place: curly(v.place),
      label: curly(v.label),
      locator: curly(v.locator),
      note: curly(v.note),
      refs: st.refs(v.sources),
      ...(v.links ? { links: v.links.map((lk) => ({ label: curly(lk.label), hash: lk.hash })) } : {}),
    }));
    const refs = [...new Set(outVisits.flatMap((v) => v.refs))];
    return {
      name: curly(name),
      time: curly(time),
      note: curly(note),
      stops: outVisits.map((v) => v.place),
      refs,
      visits: outVisits,
    };
  };

  const routes = [
    makeRoute(
      "Chris",
      "21st-c. Cuba, late 17th-c. Caribbean & modern US",
      "Full 36-unit arc from New Jersey and Havana through Spain, piracy, Maracaibo, the Pacific, Veracruz, modern priesthood, and the unfinished flight to Miami.",
      [
        { id: "chris/nj-departure", place: "Northern Approach (NJ & Parishes)", label: "New Jersey roots", locator: "Ch. 1, p. 18; Ch. 5, p. 58", note: "Genetically engineered tall for a Sicilian-American casino operator, ten-year-old Chris leaves New Jersey when Cuba opens after communism.", sources: [CITE.CH01, CITE.CH03, CITE.CH05], links: [{ label: "A casino in Havana", hash: "#pirate-freedom-timeline?event=pf-nj-cuba" }] },
        { id: "chris/modern-havana", place: "Havana", label: "Modern Havana", locator: "Ch. 1, p. 18", note: "Chris lives east of Havana near his father’s casino and returns for holidays and eight-week summers until boarding ends.", sources: [CITE.CH01] },
        { id: "chris/monastery-gate", place: "Our Lady of Bethlehem", label: "Abbey novitiate and gate", locator: "Ch. 1, pp. 18–21; Glossary, p. 318", note: "Wristwatches vanish and Mass turns Latin while Chris works beside silent Brother Ignacio, who weeps when the Abbot releases him.", sources: [CITE.CH01, CITE.GLOSSARY], links: [{ label: "Working with Ignacio", hash: "#pirate-freedom-timeline?event=pf-monastery" }, { label: "Watches and chicken loop", hash: "#pirate-freedom-board?item=cl-chicken-loop" }] },
        { id: "chris/colonial-havana", place: "Havana", label: "Colonial Havana market", locator: "Ch. 1–2, pp. 21–32", note: "Entering walled colonial Havana, Chris steals a roast chicken, hears two parish priests recognize the abbey, and signs aboard Santa Charita.", sources: [CITE.CH01, CITE.CH02], links: [{ label: "Chris enters colonial Havana", hash: "#pirate-freedom-timeline?event=pf-gate-slip" }] },
        { id: "chris/veracruz-first", place: "Veracruz", label: "Veracruz pier and Burt", locator: "Ch. 3, pp. 33–41", note: "Taught navigation by Señor, Chris meets Captain Bram Burt of Macérer ashore and unwittingly reveals fort guns, silver mules, and Santa Lucía.", sources: [CITE.CH03], links: [{ label: "Santa Charita and Macérer", hash: "#pirate-freedom-board?item=sh-santa-charita" }] },
        { id: "chris/spain-coruna", place: "Atlantic Passage (to Coruña)", label: "Coruña parrots and guitar", locator: "Ch. 4, pp. 43–50", note: "In Coruña Chris carries Señor’s parrots to Sabina’s house, borrows a priest’s guitar to court maid Estrellita, and fights a forecastle bully.", sources: [CITE.CH04], links: [{ label: "Coruña household swap", hash: "#pirate-freedom-board?item=cl-sabina-swap" }] },
        { id: "chris/burt-capture", place: "Caribbean Sea Lanes (Capture)", label: "Santa Charita becomes Weald", locator: "Ch. 5–6, pp. 51–69", note: "Burt’s Macérer captures Santa Charita and renames her Weald; set over slaver Duquesa de Corruna (New Ark), Chris reads a 17th-c. logbook and frees Mahu and Big Ned.", sources: [CITE.CH05, CITE.CH06], links: [{ label: "Duquesa to New Ark", hash: "#pirate-freedom-board?item=sh-new-ark" }] },
        { id: "chris/port-royal-sale", place: "Port Royal", label: "Port Royal auction and Windward", locator: "Ch. 7, pp. 71–77", note: "Chris rationalizes selling the captives (Lesage kills one and buys Azuka), buys Windward, and sketches a triangular J-I-B sail recalling Fr. Luis.", sources: [CITE.CH07], links: [{ label: "Windward and J-I-B sail", hash: "#pirate-freedom-board?item=sh-windward" }] },
        { id: "chris/tortuga-refusal", place: "Tortuga", label: "Refusing Burt’s articles", locator: "Ch. 7, pp. 77–79", note: "Aboard Weald off Tortuga, Chris refuses Burt’s pirate oath, loses Windward and his crew, and is chained below decks for three days.", sources: [CITE.CH07] },
        { id: "chris/hispaniola-duel", place: "Hispaniola Buccaneer Coast", label: "Marooned and Gagne duel", locator: "Ch. 8, pp. 81–94", note: "Sheltered by Valentin and dog Francine, Chris shoots bully Gagne at twenty paces under Melind’s count using his father’s Mafia bluff.", sources: [CITE.CH08], links: [{ label: "Marooned and Gagne duel", hash: "#pirate-freedom-timeline?event=pf-marooned" }] },
        { id: "chris/valentin-cave-1", place: "Valentin’s Cave", label: "Boar cave and spare musket", locator: "Ch. 8, pp. 86–91", note: "Chris smokes wild boar with Valentin in a mountain bone cave and leaves his spare musket behind before joining the buccaneers.", sources: [CITE.CH08], links: [{ label: "Valentin’s empty musket", hash: "#pirate-freedom-board?item=cl-valentin-musket" }] },
        { id: "chris/parlay-clearing", place: "Parlay Clearing", label: "Broken Spanish truce", locator: "Ch. 9, pp. 95–97", note: "Walking unarmed with Melind into a broken truce parlay, Chris loses his Port Royal gold belt and survives a desperate night breakout.", sources: [CITE.CH09] },
        { id: "chris/san-domingo", place: "San Domingo", label: "Seizing Magdelena", locator: "Ch. 9–10, pp. 97–108", note: "Raiding San Domingo by piragua, buccaneers seize the 22-gun warship Magdelena; Melind dies, a disguised boy whispers Crisóforo, and Chris kills rival Yancy.", sources: [CITE.CH09, CITE.CH10], links: [{ label: "Command of Magdelena", hash: "#pirate-freedom-timeline?event=pf-tortuga-magdelena" }] },
        { id: "chris/fat-virgin-careen", place: "Fat Virgin Island", label: "Careening and Novia’s knife", locator: "Ch. 11, pp. 111–114", note: "Careening Magdelena on Virgin Gorda, Chris hears Novia speak Catalan and is slashed twice when he plans to rescue Azuka.", sources: [CITE.CH11] },
        { id: "chris/vanderhorst-azuka", place: "Spanish Town (Virgin Gorda)", label: "Azuka’s French manumission", locator: "Ch. 11, pp. 114–117", note: "Finding Azuka in Vanderhorst’s kitchen, Chris forces a one-doubloon bill of sale at gunpoint, writes her French freedom himself, and calls himself capo.", sources: [CITE.CH11], links: [{ label: "Azuka’s French papers", hash: "#pirate-freedom-board?item=cl-azuka-papers" }] },
        { id: "chris/rosa-prize", place: "Rosa Capture Grounds", label: "Rosa, Willy and Michet’s murder", locator: "Ch. 12–14, pp. 119–143", note: "Taking Rosa, Chris frees Mzwilili (Willy), hears Azuka’s rital from Lesage, murders mutineer Michet with a handspike alongside Paul Jarden, and strikes Burt’s Cape Horn pact.", sources: [CITE.CH12, CITE.CH13, CITE.CH14], links: [{ label: "Preface vs. Ch. 13 Michet", hash: "#pirate-freedom-board?item=cl-preface-michet" }] },
        { id: "chris/castillo-capture", place: "Castillo Blanco Grounds", label: "Castillo Blanco unmasking", locator: "Ch. 15–18, pp. 145–180", note: "Rombeau captures Don José’s galley Castillo Blanco; Pilar shatters Don José’s story, Chris traps Estrellita behind twin shallow cabinets, and soft hands prove Novia is Sabina.", sources: [CITE.CH15, CITE.CH16, CITE.CH17, CITE.CH18], links: [{ label: "Mistress and maid unmasked", hash: "#pirate-freedom-timeline?event=pf-novia-reveal" }] },
        { id: "chris/port-royal-1692", place: "Port Royal", label: "Releasing Estrellita and Ojeda", locator: "Ch. 19, pp. 181–188", note: "Chris frees Estrellita to Capt. Ojeda, signs Red Jack and Ben Benson, reconciles with Novia (who buys a long dagger), and notes Port Royal sank in 1692.", sources: [CITE.CH19] },
        { id: "chris/big-cayemite", place: "Big Cayemite", label: "Voice of God and Santa Lucía", locator: "Ch. 20, pp. 189–197", note: "After Ben Benson is strangled, Chris hears God’s voice in his cabin (heard on deck as thunder) and Novia cripples the 60-gun Santa Lucía with the stern chaser.", sources: [CITE.CH20], links: [{ label: "Voice of God and Santa Lucía", hash: "#pirate-freedom-timeline?event=pf-voice-santa-lucia" }] },
        { id: "chris/tortuga-ogeron", place: "Tortuga", label: "Governor d’Ogeron parley", locator: "Ch. 21, pp. 199–203", note: "Chris parlays with French Governor Bertrand d’Ogeron (1665–1675), learning Burt splits gold with him and Lesage commands Bretagne with a bounty on Valentin.", sources: [CITE.CH21], links: [{ label: "Governor d’Ogeron", hash: "#pirate-freedom-timeline?event=pf-tortuga-ogeron" }] },
        { id: "chris/valentin-cave-2", place: "Valentin’s Cave", label: "Valentin and Francine dead", locator: "Ch. 21, pp. 204–205", note: "Returning inland, Chris finds Valentin and Francine desiccated, shot once each, with his gifted musket lying present and empty; he seals the mouth with stones.", sources: [CITE.CH21, CITE.URTH_5248], links: [{ label: "Who killed Valentin?", hash: "#pirate-freedom-timeline?event=pf-valentin-dead" }] },
        { id: "chris/cow-island", place: "Cow Island", label: "Vincente and Jaime’s galley fire", locator: "Ch. 22–23, pp. 207–222", note: "After boarding San Vincente de Zaragozza off western Cuba, Chris careens at Cow Island, where stowaway Jaime strangles Don José and Pete before Castillo Blanco burns.", sources: [CITE.CH22, CITE.CH23], links: [{ label: "Jaime’s five victims", hash: "#pirate-freedom-board?item=cl-jaime-stowaway" }] },
        { id: "chris/long-bay", place: "Long Bay", label: "Burt’s council and Bowen ransom", locator: "Ch. 24, pp. 223–228", note: "Transferring Pilar to John Bowen, Chris joins Burt at Long Bay; Hal Harker reports Dobkin backed Maracaibo, while Lesage stays conspicuously absent.", sources: [CITE.CH24], links: [{ label: "Dobkin vote reversal", hash: "#pirate-freedom-board?item=cl-dobkin-vote" }] },
        { id: "chris/pearl-muster-1", place: "Pearl Islands", label: "Nicaragua Pearls muster", locator: "Ch. 24–25, pp. 228–233; Glossary, p. 318", note: "Renaming Vincente as Santa Sabina de Roma (Sabina), Chris musters with Burt’s eight ships at eastern Nicaragua’s Pearl Islands as Novia brawls with Azuka.", sources: [CITE.CH24, CITE.CH25, CITE.GLOSSARY] },
        { id: "chris/saint-blaise", place: "Gulf of Saint Blaise", label: "Kuna guides and Pinkie", locator: "Ch. 25, pp. 233–240", note: "Entering the Gulf of Saint Blaise, Burt’s 400 pirates hire Kuna scouts arranged by Capt. Cox; Chris nicknames albino scout Pinkie and gives her a gold cross.", sources: [CITE.CH25] },
        { id: "chris/portobelo", place: "Portobelo", label: "Landward capture of Portobelo", locator: "Ch. 25–26, pp. 235–249", note: "Marching four days behind Portobello while Novia forces the harbor, Chris takes the stockade and silver town before chasing a mule train inland.", sources: [CITE.CH25, CITE.CH26] },
        { id: "chris/santa-maria", place: "Santa Maria", label: "Lake Bayana and fleet split", locator: "Ch. 26, pp. 250–254", note: "Detouring around anachronistic Lake Bayana (Willy drowns), the fleet splits at Santa Maria: Dobkin marches for Panama while Burt leads sixty men back; Novia bars Pinkie.", sources: [CITE.CH26, CITE.CH28] },
        { id: "chris/long-bay-council", place: "Long Bay", label: "Novia argues three points", locator: "Ch. 27, pp. 255–261", note: "Back in Weald’s cabin, Burt contradicts Ch. 24 on Dobkin’s vote while Harker stays silent, and Novia argues three points for Maracaibo.", sources: [CITE.CH27] },
        { id: "chris/curacao", place: "Curaçao", label: "Fleet staging at Curaçao", locator: "Ch. 28, pp. 263–268", note: "Burt stages the fleet at Dutch Curaçao while Chris plans his Spanish-officer disguise using Sabina’s family name and Long Pierre’s carved wax seal.", sources: [CITE.CH28] },
        { id: "chris/pigeon-fort", place: "Pigeon Island Fort", label: "Hoodahs and fort bluff", locator: "Ch. 29, pp. 269–275", note: "Beaten Moskito slave Hoodahs (who greets him unprompted as ‘Chris’) warns of a camouflaged ambush trench; Chris bluffs the stone fort as Señor de Messina.", sources: [CITE.CH29], links: [{ label: "Hoodahs’s name slip", hash: "#pirate-freedom-board?item=cl-hoodahs-slip" }] },
        { id: "chris/maracaibo", place: "Maracaibo", label: "Sacking Maracaibo", locator: "Ch. 30, pp. 277–284", note: "Bluffing the harbor garrison, Burt’s crews rout General Sanchez, sack Maracaibo’s gold and cacao, and capture two Spanish ships.", sources: [CITE.CH30] },
        { id: "chris/gibraltar", place: "Gibraltar", label: "Lake Maracaibo sweeps", locator: "Ch. 29–30, pp. 273–285", note: "Operating along Lake Maracaibo toward Gibraltar, Chris notes Hoodahs missing at the inn where his former master’s sons lie butchered.", sources: [CITE.CH29, CITE.CH30] },
        { id: "chris/port-royal-pacific", place: "Port Royal", label: "Refit and Weald leaves early", locator: "Ch. 31, pp. 287–288", note: "Refitting seven ships at Port Royal, Chris watches Weald depart early—later realizing Burt visited his buried Pearl Coast treasure.", sources: [CITE.CH31] },
        { id: "chris/pearl-muster-2", place: "Pearl Islands", label: "Seven-ship Pacific departure", locator: "Ch. 31, pp. 288–290; Glossary, p. 318", note: "Weald, Sabina, Magdelena, Snow Lady, Princess, Fancy, and Rescue muster off eastern Nicaragua without Lesage and sail south for Magellan.", sources: [CITE.CH31, CITE.GLOSSARY], links: [{ label: "Seven-ship Pacific roster", hash: "#pirate-freedom-board?item=sh-pacific-seven" }] },
        { id: "chris/magellan", place: "South Atlantic Exit (Magellan)", label: "Strait of Magellan", locator: "Ch. 31, pp. 289–290", note: "Under strict peace orders so Spanish ports stay unwarned, Burt’s seven vessels round the Strait of Magellan into the Pacific.", sources: [CITE.CH31] },
        { id: "chris/pacific-callao", place: "Pacific Approach (Saddle Islands & Callao)", label: "Saddle Islands and Callao battle", locator: "Ch. 31–33, pp. 290–299", note: "After two weeks curing scurvy on Ecuador’s Saddle Islands and ten days off Callao, Sabina battles San Felipo, Socorro, and Zumaya; Azuka dies of wounds.", sources: [CITE.CH31, CITE.CH32, CITE.CH33] },
        { id: "chris/rio-hato", place: "Río Hato", label: "Lesage massacre and Burt’s maps", locator: "Ch. 33–34, pp. 300–306", note: "Sabina swears her full legal name; Lesage turns up unexpectedly with four ships to slaughter camp for Peruvian bullion; dying Burt smiles and hands Chris his Pearl Coast maps.", sources: [CITE.CH33, CITE.CH34], links: [{ label: "Lesage’s Río Hato hole", hash: "#pirate-freedom-board?item=cl-lesage-hole" }] },
        { id: "chris/puntarenas", place: "Puntarenas", label: "Overland flight and Mahu", locator: "Ch. 34, pp. 307–308", note: "Avoiding the Pearl Coast on Burt’s advice, Chris and pregnant Sabina flee overland via Puntarenas, where vanished cook Mahu rejoins them alive.", sources: [CITE.CH34] },
        { id: "chris/managua", place: "Managua", label: "Overland north through Managua", locator: "Ch. 34, pp. 308–309", note: "Riding north through Managua into New Spain, Chris examines the digging instructions written on the back of Burt’s Pearl Islands map.", sources: [CITE.CH34] },
        { id: "chris/veracruz-wedding", place: "Veracruz", label: "Wedding and hiring Ignacio", locator: "Ch. 34, pp. 309–311", note: "Chris marries Sabina in Veracruz and hires Brother Ignacio, who admits paying for Chris’s stolen Havana chicken; Novia notes their likeness.", sources: [CITE.CH34], links: [{ label: "Ignacio in Veracruz", hash: "#pirate-freedom-timeline?event=pf-ignacio-guards" }] },
        { id: "chris/campeche-wreck", place: "Bay of Campeche (Shipwreck)", label: "Solo sloop and weather radio", locator: "Ch. 34, pp. 311–312", note: "Five days out alone for Burt’s hoard, Chris wrecks in a hurricane and is pulled aboard by Mexican fishermen listening to a weather radio.", sources: [CITE.CH34] },
        { id: "chris/modern-veracruz", place: "Veracruz", label: "Modern Mexico return", locator: "Ch. 34, p. 312", note: "Brought ashore in modern Mexico, Chris works fishing boats, crosses north into the United States, and realizes he returned centuries before his boyhood.", sources: [CITE.CH34] },
        { id: "chris/us-priesthood", place: "Northern Approach (NJ & Parishes)", label: "Saint Teresa’s and Holy Family", locator: "Preface, pp. 13–15; Ch. 14, p. 139; Ch. 20–22; Ch. 30, p. 285; Ch. 32, p. 298", note: "Ordained at twenty-six under Bishop Scully, Father Chris serves Saint Teresa’s (Fr. Houdek, Fr. Phil, Youth Center) and Holy Family (Fr. Wahl) while writing his confession.", sources: [CITE.PREFACE, CITE.CH14, CITE.CH20, CITE.CH21, CITE.CH22, CITE.CH30, CITE.CH32] },
        { id: "chris/miami-flight", place: "Miami", label: "Miami flight and open plan", locator: "Ch. 34, p. 312", note: "Finishing aboard the plane to Miami for a Havana connection, Chris rationalizes his chastity vow and plans to become Brother Ignacio; touchdown stays unnarrated.", sources: [CITE.CH34], links: [{ label: "The plan to return", hash: "#pirate-freedom-timeline?event=pf-ignacio-plan" }] },
      ]
    ),

    makeRoute(
      "Brother Ignacio",
      "21st-c. Cuba, colonial Havana & Veracruz",
      "Appears at Our Lady of Bethlehem, admits repaying young Chris’s stolen Havana chicken, and guards Sabina in Veracruz; no scene narrates any intervening itinerary.",
      [
        { id: "ignacio/monastery", place: "Our Lady of Bethlehem", label: "Garden work and gate tears", locator: "Ch. 1, pp. 18, 21; Glossary, p. 318", note: "Silent lay brother who herds pigs and weeds beside young Chris, then escorts him to the abbey gate weeping silently.", sources: [CITE.CH01, CITE.GLOSSARY] },
        { id: "ignacio/havana-chicken", place: "Havana", label: "Repaying the stolen chicken", locator: "Ch. 1, p. 22; Ch. 34, p. 310", note: "In Veracruz Ignacio later grins that he paid the market stall in colonial Havana for the roast chicken runaway Chris stole.", sources: [CITE.CH01, CITE.CH34] },
        { id: "ignacio/veracruz", place: "Veracruz", label: "Guarding Sabina in Veracruz", locator: "Ch. 34, pp. 309–311", note: "Hired at double sailor’s pay to guard pregnant Sabina, Ignacio mentions the baby and wears Chris’s own older likeness.", sources: [CITE.CH34] },
      ]
    ),

    makeRoute(
      "Sabina Guzmán (Novia)",
      "Late 17th century",
      "From Coruña disguised as a cabin boy through Magdelena, Castillo Blanco, Santa Lucía, Portobello, Maracaibo, Callao, Río Hato, and Veracruz marriage.",
      [
        { id: "novia/spain", place: "Atlantic Passage (to Coruña)", label: "Fleeing Jaime Guzmán", locator: "Ch. 4, pp. 44–50; Ch. 18, pp. 174–176; Ch. 33, p. 301", note: "After thirty-four childless months married to sterile, violent Jaime Guzmán in Coruña, Sabina María de Vega Aranda flees dressed as a sailor.", sources: [CITE.CH04, CITE.CH18, CITE.CH33] },
        { id: "novia/san-domingo", place: "San Domingo", label: "Whispers Crisóforo", locator: "Ch. 9–10, pp. 100–108", note: "Aboard captured Magdelena, the disguised cabin boy whispers Crisóforo before Chris gives his name; Chris mistakes her for Estrellita and calls her Novia.", sources: [CITE.CH09, CITE.CH10] },
        { id: "novia/fat-virgin", place: "Fat Virgin Island", label: "Catalan and knife over Azuka", locator: "Ch. 11, pp. 112–118", note: "Speaking fluent Catalan on Virgin Gorda, Novia slashes Chris twice out of jealousy, then backs him at Spanish Town with twin brass pistols.", sources: [CITE.CH11] },
        { id: "novia/rosa", place: "Rosa Capture Grounds", label: "Escaping aboard Magdelena", locator: "Ch. 12–13, pp. 120–129", note: "Her escalating knife tension with Azuka moves Azuka onto Rosa; Novia stays aboard Magdelena when Rombeau sails clear of the Spanish.", sources: [CITE.CH12, CITE.CH13] },
        { id: "novia/castillo", place: "Castillo Blanco Grounds", label: "Unmasked beside Estrellita", locator: "Ch. 16–18, pp. 155–180", note: "Stiffening at Jaime’s name, Sabina tries to shoot hidden Estrellita dead when Chris opens the dividing wall; Estrellita’s soft hands expose the swap.", sources: [CITE.CH16, CITE.CH17, CITE.CH18] },
        { id: "novia/port-royal", place: "Port Royal", label: "Buying a long dagger", locator: "Ch. 19, p. 183; Ch. 22, p. 212", note: "Reconciling with Chris in Port Royal, Sabina slips ashore armed with her twin pistols and secretly buys a long dagger.", sources: [CITE.CH19, CITE.CH22] },
        { id: "novia/big-cayemite", place: "Big Cayemite", label: "Stern chaser against Santa Lucía", locator: "Ch. 20, pp. 190–196", note: "Drawing on prior warship experience, Novia takes command of Castillo Blanco’s stern chaser and brings down Santa Lucía’s foremast main yard.", sources: [CITE.CH20] },
        { id: "novia/cow-island", place: "Cow Island", label: "First up Vincente’s rope", locator: "Ch. 22–23, pp. 211–222", note: "Climbing San Vincente’s grappling rope first with twin pistols and her Port Royal dagger, Novia survives a face blow and reaches Cow Island.", sources: [CITE.CH22, CITE.CH23] },
        { id: "novia/pearl-islands", place: "Pearl Islands", label: "Ship’s namesake and brawl", locator: "Ch. 24, pp. 228–232; Glossary, p. 319", note: "Honored in the renamed Santa Sabina de Roma (Sabina), Novia brawls fiercely with Azuka during the Pearl Islands fleet muster.", sources: [CITE.CH24, CITE.GLOSSARY] },
        { id: "novia/portobelo", place: "Portobelo", label: "Forcing Portobello harbor", locator: "Ch. 25–26, pp. 235–249", note: "Commanding Sabina during the naval feint, Novia breaks aggressively into Portobello harbor and takes hull damage requiring patching.", sources: [CITE.CH25, CITE.CH26] },
        { id: "novia/santa-maria", place: "Santa Maria", label: "Barring Pinkie from Sabina", locator: "Ch. 26, p. 252; Ch. 28, p. 263", note: "Marching back with Burt’s sixty survivors from Santa Maria, Novia refuses to let Chris take Kuna scout Pinkie aboard.", sources: [CITE.CH26, CITE.CH28] },
        { id: "novia/long-bay", place: "Long Bay", label: "Three arguments in council", locator: "Ch. 27, pp. 255–261", note: "Speaking in Burt’s cabin at Long Bay, Novia argues three strategic points, suspects Lesage of treachery, and lends her family name to Chris’s forged letter.", sources: [CITE.CH27, CITE.CH29] },
        { id: "novia/maracaibo", place: "Maracaibo", label: "Maracaibo plunder", locator: "Ch. 28–30, pp. 263–285", note: "Sailing from Curaçao into Lake Maracaibo, Sabina shares the rich raid and refits at Port Royal for the Pacific.", sources: [CITE.CH28, CITE.CH30] },
        { id: "novia/pacific", place: "Pacific Approach (Saddle Islands & Callao)", label: "Pacific voyage and pact", locator: "Ch. 31–32, pp. 288–298", note: "Rounding Magellan to the Saddle Islands and Callao, Sabina makes a quiet mutual-death pact with Chris before the sea fight.", sources: [CITE.CH31, CITE.CH32] },
        { id: "novia/rio-hato", place: "Río Hato", label: "Guarding Magdelena and oath", locator: "Ch. 33–34, pp. 301–307", note: "Swearing her full legal name, pregnant Sabina stays aboard Magdelena with five guards when Lesage’s hundred planted men seize the ships.", sources: [CITE.CH33, CITE.CH34] },
        { id: "novia/puntarenas", place: "Puntarenas", label: "Escape via Puntarenas", locator: "Ch. 34, pp. 307–308", note: "Escaping Río Hato with Chris and reuniting with Mahu in Puntarenas, Sabina rides north across Nicaragua.", sources: [CITE.CH34] },
        { id: "novia/managua", place: "Managua", label: "North through Managua", locator: "Ch. 34, pp. 308–309", note: "Traveling overland through Managua into New Spain, Sabina reaches colonial Veracruz ahead of childbirth.", sources: [CITE.CH34] },
        { id: "novia/veracruz", place: "Veracruz", label: "Marriage and Ignacio’s likeness", locator: "Ch. 34, pp. 309–311", note: "Marrying Chris in Veracruz, Sabina notes immediately how closely newly hired guard Ignacio resembles an older Chris.", sources: [CITE.CH34] },
      ]
    ),

    makeRoute(
      "Captain Abraham Burt",
      "Late 17th century",
      "Former Royal Navy officer commanding Macérer then Weald; mentors and maroons Chris, leads Portobello, Maracaibo, and Pacific raids, and dies smiling at Río Hato.",
      [
        { id: "burt/veracruz", place: "Veracruz", label: "Scouting aboard Macérer", locator: "Ch. 3, pp. 39–41", note: "Commanding French ship Macérer, ex-Royal Navy officer Bram Burt mistakes New Jersey for Channel-Island Jersey and learns Veracruz’s defenses from Chris.", sources: [CITE.CH03] },
        { id: "burt/capture", place: "Caribbean Sea Lanes (Capture)", label: "Macérer takes Santa Charita", locator: "Ch. 5–6, pp. 51–63", note: "Capturing Santa Charita and renaming her Weald after his Surrey home, Burt sets Chris over Duquesa de Corruna while hinting at two buried treasure islands.", sources: [CITE.CH05, CITE.CH06] },
        { id: "burt/port-royal", place: "Port Royal", label: "Refitting Weald", locator: "Ch. 5, p. 58; Ch. 7, pp. 71–77", note: "Burt re-rigs Weald as a brigantine with two quarterdeck carronades at Port Royal and waits for Chris’s slave-prize proceeds.", sources: [CITE.CH05, CITE.CH07] },
        { id: "burt/tortuga", place: "Tortuga", label: "Pirate articles refused", locator: "Ch. 7, pp. 77–79; Ch. 21, p. 201", note: "Splitting gold unevenly with Governor d’Ogeron, Burt confiscates Windward and chains Chris when Chris refuses his articles.", sources: [CITE.CH07, CITE.CH21] },
        { id: "burt/hispaniola", place: "Hispaniola Buccaneer Coast", label: "Marooning Chris", locator: "Ch. 7–8, pp. 78–81", note: "Burt sets Chris ashore on western Hispaniola with his musket, dagger, and gold share rather than release him free.", sources: [CITE.CH07, CITE.CH08] },
        { id: "burt/rosa-meet", place: "Rosa Capture Grounds", label: "Cape Horn pact and Carteret", locator: "Ch. 12–14, pp. 122–143", note: "After taking San Mateo, Burt hails Rosa at night, lends twelve sailors, names Sir George Carteret of Jersey, and proposes raiding Callao via Cape Horn.", sources: [CITE.CH12, CITE.CH13, CITE.CH14] },
        { id: "burt/long-bay-1", place: "Long Bay", label: "Outvoted on Portobello", locator: "Ch. 24, pp. 226–228", note: "At Long Bay only Harker and Dobkin back Burt’s Maracaibo plan; outvoted, Burt accepts Portobello and orders a Pearl Islands muster.", sources: [CITE.CH24] },
        { id: "burt/pearl-1", place: "Pearl Islands", label: "Eight-ship Caribbean muster", locator: "Ch. 24–25, pp. 228–233; Glossary, p. 318", note: "Off eastern Nicaragua’s Pearl Coast, Burt gathers eight ships (without Lesage) and sets a one-week sailing deadline.", sources: [CITE.CH24, CITE.CH25, CITE.GLOSSARY] },
        { id: "burt/saint-blaise", place: "Gulf of Saint Blaise", label: "March behind Portobello", locator: "Ch. 25, pp. 233–238", note: "Leading four hundred pirates into Darien with Kuna guides, Burt plans a four-day jungle march behind Portobello.", sources: [CITE.CH25] },
        { id: "burt/portobelo", place: "Portobelo", label: "Seizing Portobello", locator: "Ch. 25–26, pp. 238–249", note: "Burt takes Portobello from the landward side and drives inland after the departing silver mules.", sources: [CITE.CH25, CITE.CH26] },
        { id: "burt/santa-maria", place: "Santa Maria", label: "Refusing Panama march", locator: "Ch. 26, pp. 250–254", note: "When the mule train escapes Santa Maria, Burt refuses Dobkin’s Panama gamble and leads sixty loyal men back to the ships.", sources: [CITE.CH26] },
        { id: "burt/long-bay-2", place: "Long Bay", label: "Recasting Dobkin’s vote", locator: "Ch. 27, pp. 255–261", note: "Consolidating four inner captains (Harker, Gosling, Chris, Rombeau), Burt contradicts Ch. 24 by claiming Dobkin opposed Maracaibo.", sources: [CITE.CH27] },
        { id: "burt/curacao", place: "Curaçao", label: "Staging off Curaçao", locator: "Ch. 28, pp. 263–268", note: "Burt waits at Curaçao while Harker inserts Chris into the Gulf of Venezuela to scout Pigeon Island fort.", sources: [CITE.CH28] },
        { id: "burt/maracaibo", place: "Maracaibo", label: "Taking Lake Maracaibo", locator: "Ch. 30, pp. 277–285", note: "Miscounting fort gunners as thirty-two before assault, Burt sacks Maracaibo richly yet refuses to retire to Surrey.", sources: [CITE.CH30] },
        { id: "burt/port-royal-2", place: "Port Royal", label: "Weald departs early", locator: "Ch. 31, pp. 287–288", note: "Refitting seven ships at Port Royal, Burt sails Weald ahead of the squadron—visiting his secret Surrey hoard on the Pearl Islands.", sources: [CITE.CH31, CITE.CH34] },
        { id: "burt/pearl-2", place: "Pearl Islands", label: "Buried Surrey hoard", locator: "Ch. 31, p. 288; Ch. 34, pp. 307–308; Glossary, p. 318", note: "Assembling his seven ships at Nicaragua’s Pearl Islands, Burt hides his retirement treasure on two cays with digging notes on his map.", sources: [CITE.CH31, CITE.CH34, CITE.GLOSSARY] },
        { id: "burt/magellan", place: "South Atlantic Exit (Magellan)", label: "Rounding Magellan", locator: "Ch. 31, pp. 288–290", note: "Burt leads Weald, Sabina, Magdelena, Snow Lady, Princess, Fancy, and Rescue through the Strait of Magellan.", sources: [CITE.CH31] },
        { id: "burt/pacific", place: "Pacific Approach (Saddle Islands & Callao)", label: "Saddle Islands and Callao", locator: "Ch. 31–32, pp. 290–298", note: "Curing scurvy on Ecuador’s Saddle Islands, Burt waits ten days off Callao and engages San Felipo, Socorro, and Zumaya.", sources: [CITE.CH31, CITE.CH32] },
        { id: "burt/rio-hato", place: "Río Hato", label: "Dying smile and Pearl maps", locator: "Ch. 33, pp. 300–304; Ch. 10, p. 109", note: "Mortally wounded in Lesage’s midnight massacre, Burt dies smiling after passing Chris the Pearl Coast maps from his blue coat, never reaching Surrey.", sources: [CITE.CH10, CITE.CH33, CITE.CH34] },
      ]
    ),

    makeRoute(
      "Azuka",
      "Late 17th century",
      "Stowaway on New Ark, bought by Lesage, mysteriously sold to Vanderhorst, freed by Chris’s French manumission, sails twenty-seven chapters, and dies off Callao.",
      [
        { id: "azuka/new-ark", place: "Caribbean Sea Lanes (Capture)", label: "Wardrobe on New Ark", locator: "Ch. 6, pp. 64–69", note: "Found hiding in Duquesa de Corruna’s wardrobe and rejected by Chris, Azuka moves into first mate Lesage’s cabin.", sources: [CITE.CH06] },
        { id: "azuka/port-royal", place: "Port Royal", label: "Bought by Lesage", locator: "Ch. 7, pp. 73–75", note: "Lesage purchases Azuka at Port Royal’s auction, teaching her French—including 20th-century slang rital—before sailing on Windward.", sources: [CITE.CH07, CITE.CH13] },
        { id: "azuka/vanderhorst", place: "Vanderhorst’s Plantation", label: "Vanderhorst’s kitchen", locator: "Ch. 11, pp. 114–115", note: "Chris stumbles on Azuka cooking for Dutch merchant Vanderhorst on Virgin Gorda; how she left Lesage goes completely unexplained.", sources: [CITE.CH11] },
        { id: "azuka/spanish-town", place: "Spanish Town (Virgin Gorda)", label: "Coerced French freedom", locator: "Ch. 11, pp. 116–117", note: "Translating Chris’s threat by drawing a finger across her throat, Azuka receives Chris’s handwritten French manumission on a one-doubloon bill of sale.", sources: [CITE.CH11] },
        { id: "azuka/fat-virgin", place: "Fat Virgin Island", label: "Joining Magdelena", locator: "Ch. 11, pp. 117–118", note: "Choosing to sail as a free crew member, Azuka begins a consensual affair with Paul Jarden despite Novia’s jealousy.", sources: [CITE.CH11] },
        { id: "azuka/rosa", place: "Rosa Capture Grounds", label: "Rital clue and Michet’s cross", locator: "Ch. 12–13, pp. 120–133", note: "Moved onto Rosa after Novia’s knife threat, Azuka hides with Chris’s dagger, cuts a cross on mutineer Michet’s cheek, calls Chris rital, and cuts him loose.", sources: [CITE.CH12, CITE.CH13] },
        { id: "azuka/castillo", place: "Castillo Blanco Grounds", label: "Three-man triangle", locator: "Ch. 15–18, pp. 146–180", note: "Slipping onto Rosa’s moonless quarterdeck, Azuka reveals she sleeps with Jarden, Willy, and Chris while sailing through Castillo Blanco’s capture.", sources: [CITE.CH15, CITE.CH18] },
        { id: "azuka/cow-island", place: "Cow Island", label: "Reassigned to Chris’s crew", locator: "Ch. 20, p. 191; Ch. 23, p. 221", note: "Rowing over with Willy during the Santa Lucía campaign, Azuka returns from Rombeau’s Magdelena to Chris’s flagship at Cow Island.", sources: [CITE.CH20, CITE.CH23] },
        { id: "azuka/pearl-1", place: "Pearl Islands", label: "Brawl with Novia", locator: "Ch. 24, pp. 229–232", note: "At Nicaragua’s Pearl Islands, jealous Novia and Azuka fight violently while Chris conceals the cause from Burt.", sources: [CITE.CH24] },
        { id: "azuka/portobelo", place: "Portobelo", label: "Portobello and Santa Maria", locator: "Ch. 25–26, pp. 235–254", note: "Azuka accompanies Chris’s company through Portobello and marches back from Santa Maria in Burt’s sixty-person column.", sources: [CITE.CH25, CITE.CH26] },
        { id: "azuka/maracaibo", place: "Maracaibo", label: "Inner crew at Maracaibo", locator: "Ch. 28–30, pp. 266–285", note: "Counted alongside Mahu and Big Ned among Chris’s most trusted hands on Sabina, Azuka shares the Maracaibo campaign.", sources: [CITE.CH28, CITE.CH30] },
        { id: "azuka/port-royal-2", place: "Port Royal", label: "Refit for the Pacific", locator: "Ch. 31, pp. 287–288", note: "Sailing out of Port Royal aboard Sabina, Azuka heads for Nicaragua’s Pearl Islands and the southern ocean.", sources: [CITE.CH31] },
        { id: "azuka/pearl-2", place: "Pearl Islands", label: "Pacific muster", locator: "Ch. 31, p. 288", note: "Azuka leaves the Caribbean Pearls with Burt’s seven-ship squadron.", sources: [CITE.CH31] },
        { id: "azuka/magellan", place: "South Atlantic Exit (Magellan)", label: "Through Magellan", locator: "Ch. 31, pp. 289–290", note: "She crosses the cold Strait of Magellan into Pacific waters.", sources: [CITE.CH31] },
        { id: "azuka/pacific-death", place: "Pacific Approach (Saddle Islands & Callao)", label: "Killed off Callao", locator: "Ch. 32–33, pp. 294–299", note: "In the broadside duel with San Felipo, Socorro, and Zumaya, Azuka is killed—the one woman Chris names among the dead.", sources: [CITE.CH32, CITE.CH33] },
      ]
    ),

    makeRoute(
      "Captain Lesage",
      "Late 17th century",
      "New Ark mate, buyer of Azuka, Valentin’s abusive former master, source of the 20th-century slang ‘rital’, absent at Portobello and Pacific muster before arriving at Río Hato with four ships.",
      [
        { id: "lesage/new-ark", place: "Caribbean Sea Lanes (Capture)", label: "First mate on New Ark", locator: "Ch. 6, pp. 62–69", note: "Quietly backing Chris against Magnan, Lesage becomes first mate of Duquesa de Corruna and takes Azuka into his cabin.", sources: [CITE.CH06] },
        { id: "lesage/port-royal", place: "Port Royal", label: "Murder and hoarded money", locator: "Ch. 7, pp. 73–75", note: "Between auctions Lesage kills an unsold captive without consequence, buys Azuka, and alone among the crew hoards his pay.", sources: [CITE.CH07] },
        { id: "lesage/hispaniola", place: "Hispaniola Buccaneer Coast", label: "Valentin’s former master", locator: "Ch. 8, pp. 85–88; Ch. 13, p. 130", note: "Described by Valentin as a cruel engagé master; Azuka later uses 20th-century French slang rital learned from Lesage.", sources: [CITE.CH08, CITE.CH13, CITE.CONTASTORIE] },
        { id: "lesage/tortuga", place: "Tortuga", label: "Bretagne and Valentin bounty", locator: "Ch. 19, p. 185; Ch. 21, p. 203; Ch. 24, p. 228; Ch. 27, p. 258", note: "Made captain of Windward then three-master Bretagne, Lesage puts 100 pieces of eight on Valentin’s head, claims an unshipped rudder, refuses Harker’s aid, and misses Long Bay and Portobello.", sources: [CITE.CH19, CITE.CH21, CITE.CH24, CITE.CH27] },
        { id: "lesage/rio-hato", place: "Río Hato", label: "Four ships and the big hole", locator: "Ch. 33–34, pp. 301–306", note: "Claiming he missed Portobello, Lesage turns up on the Pacific coast with four ships, plants a hundred men on Burt’s vessels, massacres camp, and sails off with the gold.", sources: [CITE.CH33, CITE.CH34] },
      ]
    ),

    makeRoute(
      "Captain Rombeau",
      "Late 17th century",
      "Chris’s literate first mate on Magdelena who takes command of the warship, captures Castillo Blanco, holds Don José and Pilar, and sails through the Pacific.",
      [
        { id: "rombeau/san-domingo", place: "San Domingo", label: "First mate of Magdelena", locator: "Ch. 9–10, pp. 97–106", note: "Veteran buccaneer promoted to first mate of Magdelena once Chris wins command after Melind’s death.", sources: [CITE.CH09, CITE.CH10] },
        { id: "rombeau/fat-virgin", place: "Fat Virgin Island", label: "Careening and sewing the jib", locator: "Ch. 11–12, pp. 113–122", note: "Guarding the Virgin Gorda careening beach while Chris rescues Azuka, Rombeau directs his watch sewing Chris’s jib sail.", sources: [CITE.CH11, CITE.CH12] },
        { id: "rombeau/rosa", place: "Rosa Capture Grounds", label: "Escaping with Magdelena", locator: "Ch. 13–14, pp. 128–141", note: "Sailing Magdelena clear of Spanish pursuers while Chris is pinned on Rosa, Rombeau uses logbooks and a captured navigator to track them.", sources: [CITE.CH13, CITE.CH14] },
        { id: "rombeau/castillo", place: "Castillo Blanco Grounds", label: "Capturing Castillo Blanco", locator: "Ch. 15–17, pp. 148–168", note: "Rombeau captures Don José de Santiago’s galley Castillo Blanco, locks the aft cabins, and reunites with Chris.", sources: [CITE.CH15, CITE.CH17] },
        { id: "rombeau/port-royal", place: "Port Royal", label: "Trim and navigation", locator: "Ch. 19, pp. 182–187", note: "Literate and studying navigation, Rombeau adjusts Magdelena’s trim with Dubec while holding Don José and Pilar for ransom.", sources: [CITE.CH19] },
        { id: "rombeau/big-cayemite", place: "Big Cayemite", label: "Splitting from Santa Lucía", locator: "Ch. 20, pp. 193–197", note: "Obeying Chris’s split signal toward Tortuga when the 60-gun Santa Lucía closes, Rombeau circles back once Novia disables her.", sources: [CITE.CH20] },
        { id: "rombeau/tortuga", place: "Tortuga", label: "Battery bribe and d’Ogeron", locator: "Ch. 21, pp. 199–203", note: "Haggling the Tortuga fort bribe alongside Chris, Rombeau attends d’Ogeron’s parley while keeping the Spanish prisoners aboard Magdelena.", sources: [CITE.CH21] },
        { id: "rombeau/cow-island", place: "Cow Island", label: "Prisoner transfer and fire", locator: "Ch. 22–23, pp. 214–222", note: "Rendezvousing at Cow Island, Rombeau sends Don José over to Chris, trades crew including Azuka and Willy, and watches Castillo Blanco burn.", sources: [CITE.CH22, CITE.CH23] },
        { id: "rombeau/long-bay", place: "Long Bay", label: "Burt’s loyal inner core", locator: "Ch. 24, p. 226; Ch. 27, p. 257", note: "Commanding Magdelena inside Burt’s fleet, Rombeau stays loyal through the Santa Maria split and joins Maracaibo and the Pacific.", sources: [CITE.CH24, CITE.CH26, CITE.CH27] },
        { id: "rombeau/portobelo", place: "Portobelo", label: "Portobello and Santa Maria", locator: "Ch. 25–26, pp. 235–254", note: "Rombeau marches into Darien and returns with Burt’s sixty loyal survivors after Dobkin breaks away.", sources: [CITE.CH25, CITE.CH26] },
        { id: "rombeau/maracaibo", place: "Maracaibo", label: "Maracaibo and Pacific fleet", locator: "Ch. 28–31, pp. 263–290", note: "Captaining Magdelena at Maracaibo and through the Strait of Magellan, Rombeau sails into the Callao fight and Río Hato.", sources: [CITE.CH28, CITE.CH30, CITE.CH31] },
        { id: "rombeau/rio-hato", place: "Río Hato", label: "Magdelena lost to Lesage", locator: "Ch. 32–34, pp. 294–306", note: "After fighting off Callao, Rombeau loses Magdelena when Lesage’s planted men seize Burt’s lightly guarded vessels at Río Hato.", sources: [CITE.CH32, CITE.CH33, CITE.CH34] },
      ]
    ),

    makeRoute(
      "Paul Jarden",
      "Late 17th century",
      "Magdelena second mate, prize captain of Rosa, accomplice in Michet’s murder, Azuka’s suitor, and member of Dobkin’s breakaway column at Santa Maria.",
      [
        { id: "jarden/san-domingo", place: "San Domingo", label: "Second mate of Magdelena", locator: "Ch. 10, p. 106", note: "Elected second mate under Chris and Rombeau after the boarding of Magdelena.", sources: [CITE.CH10] },
        { id: "jarden/fat-virgin", place: "Fat Virgin Island", label: "Lover of freed Azuka", locator: "Ch. 11, p. 118", note: "After Chris frees Azuka on Virgin Gorda, handsome Jarden becomes her lover aboard Magdelena.", sources: [CITE.CH11] },
        { id: "jarden/rosa", place: "Rosa Capture Grounds", label: "Rosa captain and Michet’s feet", locator: "Ch. 12–14, pp. 120–141", note: "Made prize captain of Rosa, Paul Jarden rescues Antonio, kills five castaways, proposes to Azuka, and takes Michet’s feet to heave him overboard.", sources: [CITE.PREFACE, CITE.CH12, CITE.CH13, CITE.CH14] },
        { id: "jarden/castillo", place: "Castillo Blanco Grounds", label: "Officers’ council and triangle", locator: "Ch. 15, pp. 146–150", note: "Reuniting with Magdelena before Castillo Blanco’s capture, Jarden shares Azuka unknowingly with Willy and Chris.", sources: [CITE.CH15] },
        { id: "jarden/portobelo", place: "Portobelo", label: "Isthmus campaign", locator: "Ch. 24–26, pp. 228–249", note: "Sailing with Burt’s confederate fleet from Nicaragua’s Pearls into Saint Blaise, Jarden fights in the Portobello march.", sources: [CITE.CH24, CITE.CH25, CITE.CH26] },
        { id: "jarden/santa-maria", place: "Santa Maria", label: "Splits with Dobkin", locator: "Ch. 26, pp. 252–254", note: "At Santa Maria Jarden votes with Dobkin, Cox, Isham, and Ogg to march on Panama rather than retreat with Burt and Chris.", sources: [CITE.CH26] },
      ]
    ),

    makeRoute(
      "Mzwilili (Willy)",
      "Late 17th century",
      "Enslaved African sailor freed aboard Rosa who shoots his former master, sails with Chris through Castillo Blanco and Cow Island, and drowns in Darien.",
      [
        { id: "willy/rosa", place: "Rosa Capture Grounds", label: "Freed on Rosa", locator: "Ch. 12–13, pp. 120–131", note: "Handed Chris’s pistol during Rosa’s capture, Mzwilili shoots his Spanish master dead and survives the hold mutiny.", sources: [CITE.CH12, CITE.CH13] },
        { id: "willy/castillo", place: "Castillo Blanco Grounds", label: "Azuka’s quiet partner", locator: "Ch. 15, pp. 146–148", note: "Aboard Rosa before reunion with Magdelena, Azuka reveals she sleeps with Willy alongside Jarden and Chris.", sources: [CITE.CH15] },
        { id: "willy/big-cayemite", place: "Big Cayemite", label: "Rowing with Azuka", locator: "Ch. 20, p. 191", note: "During the Gulf of Gonâve cruise, Willy rows over with Azuka in the jolly boat between vessels.", sources: [CITE.CH20] },
        { id: "willy/cow-island", place: "Cow Island", label: "Rejoining Chris’s crew", locator: "Ch. 23, p. 221", note: "At Cow Island Rombeau returns Willy and Azuka to Chris’s flagship before Castillo Blanco burns.", sources: [CITE.CH23] },
        { id: "willy/portobelo", place: "Portobelo", label: "Portobello assault", locator: "Ch. 25–26, pp. 235–249", note: "Willy marches with Chris’s company from the Gulf of Saint Blaise behind Portobello.", sources: [CITE.CH25, CITE.CH26] },
        { id: "willy/santa-maria", place: "Santa Maria", label: "Drowns in Darien", locator: "Ch. 26, pp. 250–254", note: "En route through the Darien waters toward Santa Maria, Willy dies by drowning.", sources: [CITE.CH26] },
      ]
    ),

    makeRoute(
      "Mahu & Big Ned",
      "Late 17th century",
      "Secretly unchained by Chris on New Ark as a loyal voting bloc; rejoin Chris as trusted flagship crew (Mahu as cook), and Mahu escapes Río Hato to Puntarenas.",
      [
        { id: "mahu/new-ark", place: "Caribbean Sea Lanes (Capture)", label: "Secretly freed on New Ark", locator: "Ch. 6, pp. 68–69", note: "Chris secretly unchains Mahu and Big Ned on Duquesa de Corruna, arms them with cutlasses, and gains two fiercely loyal starboard hands.", sources: [CITE.CH06] },
        { id: "mahu/port-royal", place: "Port Royal", label: "Full shares and mast climbing", locator: "Ch. 7, pp. 74–77", note: "Paid full shares at Port Royal while Mahu conquers his fear of climbing masts, both sail aboard Chris’s sloop Windward.", sources: [CITE.CH07] },
        { id: "mahu/tortuga", place: "Tortuga", label: "Separated at Tortuga", locator: "Ch. 7, pp. 78–79", note: "Waiting in the jolly boat off Tortuga when Burt arrests Chris, Mahu and Big Ned are separated from him.", sources: [CITE.CH07] },
        { id: "mahu/port-royal-2", place: "Port Royal", label: "Rejoining Chris", locator: "Ch. 19–20, pp. 185–191", note: "Reuniting with Chris’s crew, both vow vengeance for murdered Ben Benson; Mahu’s small frame rules him out as the strangler.", sources: [CITE.CH19, CITE.CH20] },
        { id: "mahu/cow-island", place: "Cow Island", label: "Cook on Vincente", locator: "Ch. 22–23, pp. 207–215", note: "Appointed cook (praising hippo meat and boiling lobsters), Mahu stays below in the galley with Big Ned while Jaime kills on deck.", sources: [CITE.CH22, CITE.CH23] },
        { id: "mahu/santa-maria", place: "Santa Maria", label: "Loyal column from Darien", locator: "Ch. 26, p. 253; Ch. 28, p. 266", note: "Both stay among Chris’s innermost trusted crew on Sabina across Darien and Maracaibo.", sources: [CITE.CH26, CITE.CH28] },
        { id: "mahu/rio-hato", place: "Río Hato", label: "Vanishing in midnight ambush", locator: "Ch. 33, p. 302", note: "During Lesage’s midnight slaughter at Río Hato, Mahu disappears suddenly into the dark.", sources: [CITE.CH33] },
        { id: "mahu/puntarenas", place: "Puntarenas", label: "Reunion in Puntarenas", locator: "Ch. 34, pp. 307–308", note: "Mahu turns up alive in Puntarenas and rejoins Chris and pregnant Sabina on their overland flight.", sources: [CITE.CH34] },
      ]
    ),

    makeRoute(
      "Bouton & Boucher",
      "Late 17th century",
      "Two distinct French officers (1st and 2nd mates of Castillo Blanco and Sabina, proven separate in Ch. 32) who serve Chris from the galley unmasking to Callao.",
      [
        { id: "bouton/castillo", place: "Castillo Blanco Grounds", label: "Unmasking aboard galley", locator: "Ch. 17–18, pp. 166–178", note: "Promoted first mate, Bouton hoists the black flag and steps between Novia and Estrellita while Boucher holds the quarterdeck.", sources: [CITE.CH17, CITE.CH18] },
        { id: "bouton/big-cayemite", place: "Big Cayemite", label: "Hearing the Voice of God", locator: "Ch. 20, pp. 191–194", note: "On deck Bouton mistakes God’s cabin voice for Magdelena’s larboard battery before the fight with Santa Lucía.", sources: [CITE.CH20] },
        { id: "bouton/tortuga", place: "Tortuga", label: "Enlisting buccaneers", locator: "Ch. 21, p. 203", note: "Bouton recruits three buccaneers at Tortuga and sails Castillo Blanco out while Chris grieves Valentin.", sources: [CITE.CH21] },
        { id: "bouton/cow-island", place: "Cow Island", label: "Boarding Vincente", locator: "Ch. 22–23, pp. 210–221", note: "Boucher holds Castillo Blanco while Bouton leads the boarding of San Vincente de Zaragozza and brings the prize to Cow Island.", sources: [CITE.CH22, CITE.CH23] },
        { id: "bouton/portobelo", place: "Portobelo", label: "Patching Sabina’s hull", locator: "Ch. 26, p. 248", note: "Bouton remains with damaged Sabina off Portobello to heel and patch her hull after Novia’s harbor run.", sources: [CITE.CH26] },
        { id: "bouton/maracaibo", place: "Maracaibo", label: "Sabina’s officers", locator: "Ch. 28–30, pp. 266–284", note: "Listed as Sabina’s first and second mates, Bouton and Boucher supervise new Cimaroon recruits during Maracaibo.", sources: [CITE.CH28, CITE.CH30] },
        { id: "bouton/pacific", place: "Pacific Approach (Saddle Islands & Callao)", label: "Two decks off Callao", locator: "Ch. 32, pp. 295–296; Glossary, p. 313", note: "Off Callao, Boucher directs Sabina’s lower gun deck while Bouton stands beside Chris on deck—proving them two distinct officers.", sources: [CITE.CH32, CITE.GLOSSARY] },
      ]
    ),

    makeRoute(
      "Red Jack & Ben Benson",
      "Late 17th century",
      "Veterans from New Ark and Windward who sign aboard Castillo Blanco at Port Royal; Ben is Jaime’s first victim, and Red Jack rises to captain Fancy in the Pacific.",
      [
        { id: "redjack/new-ark", place: "Caribbean Sea Lanes (Capture)", label: "Quartermaster on New Ark", locator: "Ch. 6–7, pp. 65–78", note: "Red Jack takes larboard watch as quartermaster on New Ark while Ben Benson serves alongside him through Port Royal and Tortuga.", sources: [CITE.CH06, CITE.CH07] },
        { id: "redjack/port-royal", place: "Port Royal", label: "Signing on Castillo Blanco", locator: "Ch. 19, pp. 185–186", note: "Leaving Windward, Red Jack and Ben Benson sign aboard Castillo Blanco and sling hammocks in the forecastle.", sources: [CITE.CH19] },
        { id: "redjack/big-cayemite", place: "Big Cayemite", label: "Ben Benson strangled", locator: "Ch. 20, pp. 189–193", note: "Ben Benson is strangled bare-handed outside the sail locker and buried at sea with a nine-pound shot; Red Jack vows vengeance.", sources: [CITE.CH20] },
        { id: "redjack/cow-island", place: "Cow Island", label: "Boarding Vincente", locator: "Ch. 22, pp. 211–213", note: "Leading the larboard jolly boat onto San Vincente, Red Jack recovers Novia’s two empty brass pistols.", sources: [CITE.CH22] },
        { id: "redjack/maracaibo", place: "Maracaibo", label: "Sabina quartermaster", locator: "Ch. 28–30, pp. 266–285", note: "Serving as Sabina’s quartermaster at Maracaibo, Red Jack wins promotion to command his own ship.", sources: [CITE.CH28, CITE.CH30] },
        { id: "redjack/pacific", place: "Pacific Approach (Saddle Islands & Callao)", label: "Captain of Fancy", locator: "Ch. 31–32, pp. 290–298", note: "Captaining Fancy in Burt’s seven-ship Pacific squadron, Red Jack rounds Magellan to fight off Callao.", sources: [CITE.CH31, CITE.CH32] },
      ]
    ),

    makeRoute(
      "Hoodahs",
      "Late 17th century (~1688+)",
      "Moskito castaway from Capt. Swan’s 1684 cruise (and Robinson Crusoe’s Friday) rescued at Maracaibo, who greets Chris by name unprompted and sails to the Pacific.",
      [
        { id: "hoodahs/pigeon", place: "Pigeon Island Fort", label: "‘North, Chris’ and ambush trench", locator: "Ch. 29, pp. 270–275", note: "Freed from a Maracaibo inn, Moskito sailor Hoodahs calls Chris by name unprompted, reveals the camouflaged gravel trench, and escapes aboard Princess.", sources: [CITE.CH29] },
        { id: "hoodahs/gibraltar", place: "Gibraltar", label: "Butchered former masters", locator: "Ch. 30, pp. 283–285", note: "During the Lake Maracaibo raid Hoodahs vanishes from the inn where his former master’s sons are found butchered.", sources: [CITE.CH30] },
        { id: "hoodahs/port-royal", place: "Port Royal", label: "Safely aboard Sabina", locator: "Ch. 31, pp. 287–291", note: "Confirmed safely aboard Sabina after Maracaibo, Hoodahs recounts two years with his castaway English ‘Master’ on goat islands.", sources: [CITE.CH31] },
        { id: "hoodahs/pacific", place: "Pacific Approach (Saddle Islands & Callao)", label: "Pacific scout", locator: "Ch. 31–32, pp. 290–298", note: "Sailing with Chris through the Strait of Magellan, Hoodahs reaches the Saddle Islands and Callao.", sources: [CITE.CH31, CITE.CH32] },
      ]
    ),

    makeRoute(
      "Hal Harker & Captain Gosling",
      "Late 17th century",
      "Burt’s loyal inner captains commanding Princess and Snow Lady (ex-Nuestra Señora de las Nieves) through Portobello, Maracaibo covert extraction, and the Pacific.",
      [
        { id: "harker/long-bay", place: "Long Bay", label: "Waiting for Lesage", locator: "Ch. 24, pp. 226–228; Ch. 27, p. 258", note: "Harker waits at Long Bay for absent Lesage (who declines his help) while Gosling initially backs Portobello over Maracaibo.", sources: [CITE.CH24, CITE.CH27] },
        { id: "harker/santa-maria", place: "Santa Maria", label: "Gosling stays loyal", locator: "Ch. 26–27, pp. 250–258", note: "Gosling reports intercepted letters and marches back with Burt’s sixty survivors from Santa Maria, winning a place in Burt’s inner four.", sources: [CITE.CH26, CITE.CH27] },
        { id: "harker/curacao", place: "Curaçao", label: "Snow Lady and Princess", locator: "Ch. 28, pp. 263–267", note: "Gosling’s Spanish prize Nuestra Señora de las Nieves sails as Snow Lady while Harker’s Princess slips Chris into the Gulf of Venezuela.", sources: [CITE.CH28] },
        { id: "harker/pigeon", place: "Pigeon Island Fort", label: "Day-14 extraction", locator: "Ch. 29, pp. 274–275", note: "On schedule on day fourteen, Hal Harker extracts Chris and newly freed Hoodahs cleanly off Pigeon Island.", sources: [CITE.CH29] },
        { id: "harker/maracaibo", place: "Maracaibo", label: "Maracaibo assault", locator: "Ch. 30, pp. 277–285", note: "Both Princess and Snow Lady fight in the sack of Lake Maracaibo and sail back to Port Royal.", sources: [CITE.CH30] },
        { id: "harker/pacific", place: "Pacific Approach (Saddle Islands & Callao)", label: "Pacific squadron", locator: "Ch. 31–32, pp. 288–298", note: "Harker (Princess) and Gosling (Snow Lady) round Magellan in Burt’s seven-ship fleet to battle off Callao.", sources: [CITE.CH31, CITE.CH32] },
      ]
    ),

    makeRoute(
      "Dobkin, Cox, Isham & Ogg",
      "Late 17th century",
      "The breakaway captains (with Emilia and Paul Jarden) who outvote Burt at Long Bay and split off at Santa Maria to march on Panama.",
      [
        { id: "dobkin/long-bay", place: "Long Bay", label: "Council vote reversal", locator: "Ch. 24, p. 228; Ch. 27, p. 259", note: "Harker says Dobkin backed Burt for Maracaibo while Cox, Isham, and Ogg forced Portobello; Burt later contradicts this unchallenged.", sources: [CITE.CH24, CITE.CH27] },
        { id: "dobkin/pearl-1", place: "Pearl Islands", label: "Delayed arrival at Pearls", locator: "Ch. 24–25, pp. 228–234", note: "Isham’s Emilia joins the Pearl Islands muster two days late before the eight-ship fleet crosses to Darien.", sources: [CITE.CH24, CITE.CH25] },
        { id: "dobkin/saint-blaise", place: "Gulf of Saint Blaise", label: "Cox brokers Kuna guides", locator: "Ch. 25, pp. 234–238", note: "Capt. Cox translates for the Kuna king’s son to secure jungle guides for the landward Portobello raid.", sources: [CITE.CH25] },
        { id: "dobkin/santa-maria", place: "Santa Maria", label: "Breakaway toward Panama", locator: "Ch. 26, pp. 252–254", note: "Rejecting Burt’s retreat at Santa Maria, Dobkin leads Cox, Isham, Ogg, and Jarden toward Panama while Kuna allies massacre the town behind them.", sources: [CITE.CH26] },
      ]
    ),

    makeRoute(
      "Jaime Guzmán",
      "Late 17th century",
      "Sabina’s violent Coruña husband who hides alive in Castillo Blanco’s secret compartments across careening, strangles five men, and dies in the Cow Island fire.",
      [
        { id: "guzman/spain", place: "Atlantic Passage (to Coruña)", label: "Wealthy Coruña husband", locator: "Ch. 4, p. 45; Ch. 16, pp. 157–161; Ch. 33, p. 301", note: "Refuting Don José’s suicide lie, Pilar describes Jaime as a tall, strong, wealthy investor whose sterile thirty-four-month marriage drove Sabina to flee.", sources: [CITE.CH04, CITE.CH16, CITE.CH33] },
        { id: "guzman/castillo", place: "Castillo Blanco Grounds", label: "Ghostly galley killings", locator: "Ch. 16–22, pp. 158–212", note: "Hidden aboard Castillo Blanco while sailors vanish, Jaime strangles Ben Benson, a French sailor, and a wounded sentry bare-handed.", sources: [CITE.CH16, CITE.CH18, CITE.CH20, CITE.CH22] },
        { id: "guzman/cow-island", place: "Cow Island", label: "Don José, Pete and the fire", locator: "Ch. 23, pp. 215–222", note: "Surviving careening inside a keel compartment, Jaime strangles Don José and Pete the Hangman before perishing in the blaze that destroys Castillo Blanco.", sources: [CITE.CH23] },
      ]
    ),

    makeRoute(
      "Don José de Santiago & Pilar",
      "Late 17th century",
      "Castillo Blanco’s owner and his candid companion Pilar, who refutes Don José’s lies before Jaime strangles Don José at Cow Island and Bowen repatriates Pilar.",
      [
        { id: "jose/spain", place: "Atlantic Passage (to Coruña)", label: "Voyage from Coruña", locator: "Ch. 15–16, pp. 149–161", note: "Sailing Castillo Blanco from Coruña with Estrellita and Jaime’s gold, Don José bars Pilar from viewing dead sailors’ bodies.", sources: [CITE.CH15, CITE.CH16] },
        { id: "jose/castillo", place: "Castillo Blanco Grounds", label: "Duel and Pilar’s testimony", locator: "Ch. 16, pp. 154–162", note: "Sliced across the hand in a deck duel with Chris, Don José lies about Jaime’s ruin until Pilar reveals Jaime was wealthy and sailors vanished.", sources: [CITE.CH16] },
        { id: "jose/port-royal", place: "Port Royal", label: "Three ransom letters", locator: "Ch. 19, pp. 183–186", note: "Held aboard Magdelena while Estrellita goes free, Don José writes three vetted ransom letters to family in Spain.", sources: [CITE.CH19] },
        { id: "jose/cow-island", place: "Cow Island", label: "Strangled in the hold", locator: "Ch. 23–24, pp. 216–225", note: "Tied overnight in Castillo Blanco’s hold at Cow Island, Don José is strangled by hiding Jaime; Chris transfers Pilar to John Bowen for Spain.", sources: [CITE.CH23, CITE.CH24] },
      ]
    ),

    makeRoute(
      "Estrellita & Captain Ojeda",
      "Late 17th century",
      "Sabina’s Spanish-only Coruña maid posing as Señora Guzmán behind Castillo Blanco’s shallow cabinets, unmasked by her soft hands and freed to Capt. Ojeda.",
      [
        { id: "estrellita/spain", place: "Atlantic Passage (to Coruña)", label: "Maid in Coruña", locator: "Ch. 4, pp. 44–50", note: "Young maid courted by Chris with a borrowed guitar in Coruña; later boards Castillo Blanco carrying on an affair with Don José.", sources: [CITE.CH04, CITE.CH18] },
        { id: "estrellita/castillo", place: "Castillo Blanco Grounds", label: "Twin cabinets and soft hands", locator: "Ch. 15–18, pp. 149–180", note: "Flushed from the secret wall by Chris’s bilingual pistol trap, Estrellita cries out to Señora Sabina and is unmasked by her uncalloused hands.", sources: [CITE.CH15, CITE.CH17, CITE.CH18] },
        { id: "estrellita/port-royal", place: "Port Royal", label: "Freed with two doubloons", locator: "Ch. 19, pp. 183–185", note: "Unchained from Magdelena at Port Royal, Estrellita walks off happily holding freed Capt. Carlos Ojeda’s hand with two doubloons for passage.", sources: [CITE.CH19] },
      ]
    ),

    makeRoute(
      "Valentin & Francine",
      "Late 17th century",
      "Former Languedoc engagé once bound to Lesage and his hunting dog Francine, who shelter marooned Chris before dying in the mountain cave.",
      [
        { id: "valentin/coast", place: "Hispaniola Buccaneer Coast", label: "Sheltering marooned Chris", locator: "Ch. 8, pp. 81–88", note: "Escaped from abusive master Lesage, Valentin and his dog Francine teach marooned Chris bushcraft, flintlocks, and boucaning.", sources: [CITE.CH08] },
        { id: "valentin/cave", place: "Valentin’s Cave", label: "Desiccated beside empty musket", locator: "Ch. 8, pp. 86–91; Ch. 21, pp. 204–205", note: "Returning in Ch. 21, Chris finds both desiccated, shot once each, with his gifted musket present and empty—leaving ambush vs. suicide unsettled.", sources: [CITE.CH08, CITE.CH21, CITE.URTH_5248] },
      ]
    ),

    makeRoute(
      "Señor (Gómez)",
      "Late 17th century",
      "Veteran pilot of Santa Charita who teaches Chris celestial navigation, sends him to Sabina’s Coruña house with parrots, and is set adrift by Burt.",
      [
        { id: "senor/havana", place: "Havana", label: "Pilot of Santa Charita", locator: "Ch. 2, pp. 27–32", note: "Keeping caged parrots aboard Santa Charita in colonial Havana, Señor takes runaway Chris under his wing.", sources: [CITE.CH02] },
        { id: "senor/veracruz", place: "Veracruz", label: "Teaching celestial reckoning", locator: "Ch. 3, pp. 33–41", note: "Across the Gulf to Veracruz, Señor teaches Chris cross-staff navigation and port caution.", sources: [CITE.CH03] },
        { id: "senor/spain", place: "Atlantic Passage (to Coruña)", label: "Parrots to Sabina’s house", locator: "Ch. 4, pp. 43–46", note: "In Coruña Señor sends Chris to deliver parrots to Sabina’s home, setting the novel’s disguise plot in motion.", sources: [CITE.CH04] },
        { id: "senor/capture", place: "Caribbean Sea Lanes (Capture)", label: "Cast adrift in ship’s boat", locator: "Ch. 5, pp. 51–56", note: "When Burt’s Macérer captures Santa Charita, Burt loads Señor and the married sailors into the ship’s boat with water and onions.", sources: [CITE.CH05] },
      ]
    ),

    makeRoute(
      "Melind",
      "Late 17th century",
      "Veteran French buccaneer who seconds Chris’s duel with Gagne, conceives the San Domingo raid, and dies after boarding Magdelena.",
      [
        { id: "melind/camp", place: "Hispaniola Buccaneer Coast", label: "Seconding Gagne’s duel", locator: "Ch. 8, pp. 89–94", note: "Melind counts twenty paces for Chris’s musket duel with bully Gagne and organizes the buccaneer evacuation.", sources: [CITE.CH08] },
        { id: "melind/parlay", place: "Parlay Clearing", label: "Ambush at the truce", locator: "Ch. 9, pp. 95–97", note: "Bound by treacherous Spanish negotiators during a truce parlay, Melind breaks free and plans a piragua counter-raid.", sources: [CITE.CH09] },
        { id: "melind/san-domingo", place: "San Domingo", label: "Mortally struck on Magdelena", locator: "Ch. 9–10, pp. 97–104", note: "Knocked senseless while boarding Magdelena at San Domingo, Melind dies days later and is buried at sea at sundown.", sources: [CITE.CH09, CITE.CH10] },
      ]
    ),

    makeRoute(
      "Chris’s Father",
      "21st-c. New Jersey & Havana",
      "Sicilian-American casino operator with two laser-sighted pistols who engineers Chris tall, pays fifty thousand to board him, and vanishes.",
      [
        { id: "father/nj", place: "Northern Approach (NJ & Parishes)", label: "New Jersey wiseguy roots", locator: "Ch. 1, p. 18; Ch. 7, p. 71", note: "Carrying two grip-activated laser-sighted handguns, Chris’s Sicilian-American father leaves New Jersey to open a Havana casino.", sources: [CITE.CH01, CITE.CH07] },
        { id: "father/havana", place: "Havana", label: "Havana casino and summers", locator: "Ch. 1, p. 18", note: "He runs a casino east of Havana and brings ten-year-old Chris home for holidays before boarding school closes.", sources: [CITE.CH01] },
        { id: "father/monastery", place: "Our Lady of Bethlehem", label: "Fifty thousand and silence", locator: "Ch. 1, pp. 18–19", note: "Paying roughly fifty thousand upfront to keep Chris out of organized crime, he never collects or writes to his son again.", sources: [CITE.CH01] },
      ]
    ),
  ];

  // Filter passages strictly to legs used by active routes
  const usedLegs = new Set();
  for (const rt of routes) {
    for (let i = 1; i < rt.stops.length; i++) {
      usedLegs.add(rt.stops[i - 1] + "||" + rt.stops[i]);
    }
  }
  const activePassages = passages.filter((p) =>
    p.directed
      ? usedLegs.has(p.from + "||" + p.to)
      : usedLegs.has(p.from + "||" + p.to) || usedLegs.has(p.to + "||" + p.from)
  );

  // Verify every leg has a passage!
  const missingLegs = [];
  for (const rt of routes) {
    for (let i = 1; i < rt.stops.length; i++) {
      const a = rt.stops[i - 1], b = rt.stops[i];
      if (a === b) continue;
      const ok = activePassages.some((p) =>
        (p.from === a && p.to === b && (!p.names || p.names.includes(rt.name))) ||
        (!p.directed && p.from === b && p.to === a)
      );
      if (!ok) missingLegs.push(`${rt.name}: ${a} -> ${b}`);
    }
  }
  if (missingLegs.length) {
    throw new Error("pirate-freedom missing passages:\n  " + missingLegs.join("\n  "));
  }

  const book = {
    title: TITLE,
    series: TITLE,
    limits: "Historical anchors span 1665–1692 (d’Ogeron at Tortuga, Morgan’s 1671 burning of Panama, Carteret’s New Jersey, Capt. Swan’s 1684 cruise, and the 1692 Port Royal earthquake) alongside anachronisms like Lake Bayana (1976). Fictional sites, sea battles, and off-map approaches appear as estimates.",
    sources: st.list,
    routes,
  };

  const places = {
    settlements,
    estimates,
    details,
    regions,
    titles,
    within: {},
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
    preview: [440, 115, 810, 505],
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
  writeStage(dir, "live");

  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildLandMap };
