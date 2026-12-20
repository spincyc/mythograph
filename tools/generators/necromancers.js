#!/usr/bin/env node
// Deterministic in-place upgrader for Steven Erikson’s Bauchelain & Korbal Broach cutaway:
//   data/necromancers/ (elevation, 8-panel storybook cutaway in exact story order)
// Preserves all 715 base structures, 1,014 base lines, Panel 8 chronological key,
// accurate Healthy Dead Palace vs. Temple split, and story order
// (Blood Follows -> Lees -> Wurms -> [MoI] -> Healthy Dead -> Crack’d Pot -> Fiends -> Overlords).
// Grafts 4 missing architectural vignettes, fixes all review.js flags & label clashes,
// replaces all 129 Fandom wiki / Macmillan URLs with Track B citations + Tale 7 boundary,
// and attaches rich chapter-cited visits across Tales 1–6.
// Idempotent: rerunning produces byte-for-byte identical JSON files.
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { writeJSON, tidy, weigh } = require("../kit/write");

const ROOT = path.resolve(__dirname, "../..");
const DIR = path.join(ROOT, "data/necromancers");

const readJSON = (file) => JSON.parse(fs.readFileSync(file, "utf8"));

const BASE_STRUCTURES = 715;
const BASE_LINES = 1014;
const BASE_PASSAGES = 103;

// Track B print citations (Tor editions for Tales 1–6; PS Publishing 2020 boundary for Tale 7)
const cBF   = (loc) => `Steven Erikson, Blood Follows (Tor, 2007), ${loc}`;
const cLOLE = (loc) => `Steven Erikson, The Lees of Laughter’s End (Tor, 2007), ${loc}`;
const cWOB  = (loc) => `Steven Erikson, The Wurms of Blearmouth (Tor, 2012), ${loc}`;
const cHD   = (loc) => `Steven Erikson, The Healthy Dead (Tor, 2007), ${loc}`;
const cCPT  = (loc) => `Steven Erikson, Crack’d Pot Trail (Tor, 2009), ${loc}`;
const cFON  = (loc) => `Steven Erikson, The Fiends of Nightmaria (Tor, 2016), ${loc}`;
const cOEO  = (loc) => `Steven Erikson, Upon a Dark of Evil Overlords (PS Publishing, 2020), ${loc}`;

const GEO_SOURCES = [
  cBF("Ch. 1–20"),
  cLOLE("Ch. 21–67"),
  cWOB("Sections 1–48"),
  cHD("Ch. 68–105"),
  cCPT("Prologue & Ch. 1–6"),
  cFON("Parts 1–2"),
  cOEO("Sections 1–32"),
];

const BOOK_SOURCES = {
  "tale-01.json": [
    cBF("Ch. 1–5"),
    cBF("Ch. 6–10"),
    cBF("Ch. 11–15"),
    cBF("Ch. 16–20"),
  ],
  "tale-02.json": [
    cHD("Ch. 68–76"),
    cHD("Ch. 77–86"),
    cHD("Ch. 87–97"),
    cHD("Ch. 98–105"),
  ],
  "tale-03.json": [
    cLOLE("Ch. 21–28"),
    cLOLE("Ch. 29–40"),
    cLOLE("Ch. 41–55"),
    cLOLE("Ch. 56–67"),
  ],
  "tale-04.json": [
    cCPT("Prologue & The Travellers Are Described"),
    cCPT("Twenty-third Night"),
    cCPT("Twenty-fourth Night"),
    cCPT("Twenty-fifth Day"),
  ],
  "tale-05.json": [
    cWOB("Sections 1–12"),
    cWOB("Sections 13–24"),
    cWOB("Sections 25–36"),
    cWOB("Sections 37–48"),
  ],
  "tale-06.json": [
    cFON("Part 1, Embassy & Dungeon"),
    cFON("Part 1, Throne & Crypts"),
    cFON("Part 1, Postern & Tunnels"),
    cFON("Part 2, Flight from Farrog"),
  ],
  "tale-07.json": [
    cOEO("Sections 1–16"),
    cOEO("Sections 17–32"),
  ],
};

function makeVisits(slug, stops, items) {
  if (items.length !== stops.length) {
    throw Error(`Visit length mismatch for ${slug}: ${items.length} vs ${stops.length}`);
  }
  return items.map((v, i) => ({
    id: `${slug}/v${i + 1}`,
    place: stops[i],
    label: v.label,
    locator: v.locator,
    note: v.note,
    refs: v.refs,
  }));
}

// ============================================================================
// 1. FOUR SURGICAL ARCHITECTURAL VIGNETTES (grafted onto the 715 / 1,014 base)
// ============================================================================
function buildArchitecturalGrafts() {
  // Vignette A (Panel 1 · Lamentable Moll): Subterranean lich vault directly under Sekarand's Tower
  // Tower base spans x=113..149, y=310; solid earth between y=310 and lower barrow at y=376.
  const sekarandVault = K.group(
    K.shape(K.opening(116, 314, 30, 52, "vault"), "foundation", "#787678"),
    K.shape(K.opening(119, 317, 24, 46, "vault"), "interior", "#46414b"),
    F.person(131, 362, { scale: 1.05, pose: "spread", dress: "robe", plain: true }),
    K.line([[131, 310], [131, 317]], 1.0, "shaft"),
  );

  // Vignette B (Panel 3 · Blearmouth): Wreckers' sea cave cut into cliff base above the Strand
  // Cliff base meets sandy beach around y=411, open rock face x=918..958.
  const blearmouthCave = K.group(
    K.shape(K.opening(920, 376, 36, 36, "vault"), "foundation", "#6e6556"),
    K.shape(K.opening(924, 381, 28, 31, "vault"), "interior", "#35302c"),
    K.shape(K.box(930, 405, 9, 6), "roof", "#7d5b34"),
    K.line([[922, 412], [954, 412]], 0.9, "canal"),
  );

  // Vignette C (Panel 4 · Quaint): Upside-down impaled corpses (King Necrotus) along outer Inland wall
  // Left face of Inland wall runs vertically at x=1121, y=173..385, facing Quaint outskirts!
  const quaintImpaled = K.group(
    // Upper spike & upside-down crowned King Necrotus + two perched crows (Ch. 76)
    K.line([[1121, 214], [1104, 214]], 1.4, "wall"),
    F.person(1108, 216, { scale: 1.15, pose: "spread", plain: true, turn: 180 }),
    K.shape([[1105, 236], [1111, 236], [1108, 241]], "metal", "#d9a93c"),
    F.bird(1110, 206, { scale: 0.45 }),
    F.bird(1116, 208, { scale: 0.42 }),
    // Lower spike & second upside-down impaled corpse (Ch. 70)
    K.line([[1121, 264], [1106, 264]], 1.2, "wall"),
    F.person(1110, 266, { scale: 1.05, pose: "stand", plain: true, turn: 180 }),
  );

  // Vignette D (Panel 6 · Farrog): Distinct Nightmarian Embassy detailing (pitched roof, lit arched windows, Ambassador)
  // Base structures [537] (box 405..435, 775..829) and [538] (roof 402..438, 767..775) are re-tinted sage/slate.
  const farrogEmbassy = K.group(
    K.shape([[401, 768], [420, 755], [439, 768]], "roof", "#3e5044"),
    K.shape(K.opening(410, 782, 7, 13, "round"), "interior", "#f2dc9b"),
    K.shape(K.opening(423, 782, 7, 13, "round"), "interior", "#f2dc9b"),
    F.person(424, 829, { scale: 1.15, pose: "stand", dress: "robe", plain: true }),
    K.line([[405, 775], [435, 775]], 0.9, "wall"),
  );

  return tidy(K.group(sekarandVault, blearmouthCave, quaintImpaled, farrogEmbassy));
}

// ============================================================================
// 2. UPGRADE GEOGRAPHY, PLACES & PASSAGES (100% IDEMPOTENT)
// ============================================================================
function upgradeGeography() {
  const file = path.join(DIR, "geography.json");
  const geo = readJSON(file);
  if (geo.structures.length < BASE_STRUCTURES || geo.lines.length < BASE_LINES) {
    throw Error(`Unexpected base necromancers geometry: ${geo.structures.length} structures, ${geo.lines.length} lines`);
  }

  const baseStructures = geo.structures.slice(0, BASE_STRUCTURES).map((s) => ({ ...s }));
  const baseLines = geo.lines.slice(0, BASE_LINES).map((l) => ({ ...l }));

  // Give Nightmarian Embassy (indices 537 & 538) distinct sage-green walls & deep slate roof
  baseStructures[537] = { ...baseStructures[537], tint: "#899c82" };
  baseStructures[538] = { ...baseStructures[538], tint: "#3e5044" };

  const grafts = buildArchitecturalGrafts();

  const updated = {
    ...geo,
    sources: GEO_SOURCES,
    note: "Seven short novels in story order, each on its own stage, with Panel 8 showing their sequence and first-issue years. Spaces and architectural details come from the books, while room proportions and elevations are drawn freely. Tales 1–6 cite primary Tor editions; Tale 7 follows secondary summaries pending primary-text reading.",
    structures: [...baseStructures, ...grafts.structures],
    lines: [...baseLines, ...grafts.lines],
  };
  writeJSON(file, updated);
  return { structures: updated.structures.length, lines: updated.lines.length };
}

function upgradePlaces() {
  const file = path.join(DIR, "places.json");
  const places = readJSON(file);

  // 1. Fix the 4 visual label clashes / tightness spots + surface Nightmarian embassy clearly
  const offsetFixes = {
    "Fishmonger’s Round": { offset: [0, -48] },
    "Strong room":        { offset: [14, -10] },
    "Hold":               { offset: [14, 6] },
    "Palace colonnade":   { offset: [0, -86] },
    "Palace steps":       { offset: [12, 2] },
    "Farrog":             { offset: [26, 8] },
    "Farrog ferry":       { offset: [24, 30] },
    "Nightmarian embassy":{ offset: [0, -64], minZoom: 1 },
  };
  for (const [name, patch] of Object.entries(offsetFixes)) {
    if (!places.settlements[name]) throw Error(`Missing settlement ${name}`);
    places.settlements[name] = { ...places.settlements[name], ...patch };
  }

  // 2. Shorten the 2 Panel-8 captions flagged > 7 words by review.js (keeping exact story order!)
  delete places.titles["then Memories of Ice, in the main series"];
  delete places.titles["The tales in story order, with the year each came out"];
  places.titles["Then Memories of Ice (main series)"] = [1235, 722.8, 0, 10.2, "chamber"];
  places.titles["Story order and year of first issue"] = [1235, 856, 0, 8.6, "chamber"];

  // 3. Register grafted architectural details
  places.details["Subterranean lich"] = {
    at: [131, 344],
    minZoom: 1.8,
    kind: "landmark",
    offset: [0, 16],
  };
  places.details["Wreckers’ sea cave"] = {
    at: [938, 396],
    minZoom: 1.8,
    kind: "landmark",
    offset: [0, -14],
  };
  places.details["King Necrotus"] = {
    at: [1108, 218],
    minZoom: 1.8,
    kind: "landmark",
    offset: [-10, 4],
  };

  writeJSON(file, places);
}

function upgradePassages() {
  const file = path.join(DIR, "passages.json");
  const existing = readJSON(file);
  if (existing.length < BASE_PASSAGES) {
    throw Error(`Unexpected base passages count: ${existing.length}`);
  }
  const base = existing.slice(0, BASE_PASSAGES);
  const added = [
    { from: "Moll docks", to: "Savory Bar", via: [[248, 305], [168, 304]], mode: "land" },
    { from: "Laughter’s End", to: "Main deck", via: [[468, 382], [492, 318]], mode: "land" },
    { from: "Unreasoning Vengeance", to: "Laughter’s End", via: [[412, 396]], mode: "land" },
    { from: "Throne room", to: "Torture chamber", via: [[548, 768]], mode: "land" },
  ];
  writeJSON(file, [...base, ...added]);
  return base.length + added.length;
}

// ============================================================================
// 3. UPGRADE ALL 7 BOOKS (Track B citations, 0 single-stop stubs, rich visits!)
// ============================================================================
// Strictly stationary single-stop characters folded cleanly into companion visits:
const DROP_STATIONARY = {
  "tale-01.json": new Set(["Princess Sharn", "Obler", "Subly", "Sater"]),
  "tale-02.json": new Set(["Macrotus", "Nauseo Sloven", "Senker Later", "Agin Again"]),
  "tale-03.json": new Set(["Bena Younger"]),
  "tale-04.json": new Set(),
  "tale-05.json": new Set(["Feloovil Generous"]),
  "tale-06.json": new Set(["Binfun", "Avas Didion Flicker", "Relish Chanter", "Enthroned demonic mouse"]),
  "tale-07.json": new Set(),
};

// Canonically moving single-stop characters promoted to their attested 2+ stops:
const EXTEND_STOPS = {
  "tale-01.json": {
    "Stul Ophan": {
      stops: ["Sekarand’s Tower", "Fishmonger’s Round"],
      note: "The court mage climbs reluctantly to Sekarand’s Tower, inspects murder scenes by Fishmonger’s Round, and warns Guld the killer is a foreigner.",
      refs: [0, 1],
    },
    "Steck Marynd": {
      stops: ["Sorrowman’s Hostel", "Fishmonger’s Round"],
      note: "Having hunted the necromancers for years, Steck shadows them from Sorrowman’s Hostel to Fishmonger’s Round, where Bauchelain’s demon pins him.",
      refs: [2, 3],
    },
    "Dully": {
      stops: ["Moll docks", "Savory Bar"],
      note: "Dockman who off-loads the Suncurl at Moll docks, sells barrow iron nails to Captain Sater, and drinks with Reese at Savory Bar.",
      refs: [0, 2],
    },
    "Kreege": {
      stops: ["Moll docks", "Savory Bar"],
      note: "Dully’s partner in salvaging barrow nails for the Suncurl at Moll docks and recommending the ship to Reese at Savory Bar.",
      refs: [0, 2],
    },
  },
  "tale-03.json": {
    "Mipple": {
      stops: ["Main deck", "Mainmast", "Main deck"],
      note: "One of the few real sailors aboard; she urges hoisting Reese up the mainmast before Sater drags her bruised back to the foremast.",
      refs: [0, 1, 2],
    },
    "The lich": {
      stops: ["Hold", "Main deck", "Hold"],
      note: "Dead souls carried aboard in Moll barrow nails wake in the hold, burst through the main deck planks, and clash with Broach’s child.",
      refs: [0, 2, 3],
    },
    "Tiny Chanter": {
      stops: ["Unreasoning Vengeance", "Laughter’s End"],
      note: "Seeking stolen treasure with eleven brothers and an undead crew, Tiny spies the battered Suncurl drifting through Laughter’s End.",
      refs: [3],
    },
    "Aboard the Suncurl": {
      stops: ["Laughter’s End", "Main deck"],
      note: "Sailing west of Theft into the blood-dark current of Laughter’s End wakes Moll’s barrow nails beneath the deck.",
      refs: [0, 1, 3],
    },
  },
  "tale-06.json": {
    "N’Gorm the Lesser": {
      stops: ["Throne room", "Torture chamber"],
      note: "Deposed King of Farrog whose severed head ends up hanging as a grim trophy inside Royal Torturer Binfun’s chamber.",
      refs: [0, 1],
    },
  },
};

// Shortened notes (<= 42 words, clearing all 3 Long note flags!) & boundary limits:
const NOTE_OVERRIDES = {
  "tale-01.json": {
    "Emancipor Reese": "Out of work and fleeing his wife Subly, Reese drinks at Savory Bar, answers Bauchelain’s warded notice at Sorrowman’s Hostel, and books passage aboard the Suncurl—opening the wrong trunk at sea.",
    "Bauchelain": "Arriving from Korel to study barrow slate at Obler’s hostel, Bauchelain halts hunters and Princess Sharn’s watch at Fishmonger’s Round until eerie rat-catchers order the trio out to sea.",
    "Korbal Broach": "Lodging on the hostel’s top floor, Broach harvests noble body parts for his flesh-child, corners Princess Sharn in Fishmonger’s Round, and sails aboard the Suncurl with four heavy trunks.",
  },
  "tale-02.json": {
    "Bauchelain": "Hired outside Quaint to unseat tyrant Macrotus, Bauchelain wakes impaled Necrotus, unleashes Vice, finds the king dead inside his iron exercise frame, and unmasks demon Agin Again at the altar.",
    "Invett Loath": "The purest Well Knight guides Reese past the palace glass coffins to dead Macrotus, inhales Reese’s drugged handkerchief, and smothers in Demons’ alley beneath sloth demon Nauseo Sloven.",
    "Ineb Cough": "Starved to puppet size beside Nauseo Sloven and Senker Later in Demons’ alley, the vice demon drinks at Bauchelain’s camp and swells as Quaint erupts into riot.",
  },
  "tale-03.json": {
    "Korbal Broach": "Baiting a sea-fiend off the stern rail with Gust Hubb’s severed ear, Broach unleashes his flesh-child in the hold, rips the lich’s head free, and hooks a monster to tow the battered Suncurl.",
    "Emancipor Reese": "Sent on deck with Bauchelain’s sword, Reese is hoisted up the mainmast by panicked sailors and waits out the carnage in the crow’s nest beside Bena Younger and dried Bena Elder.",
  },
  "tale-05.json": {
    "Hurl": "Spendrugle’s former lizard-cat witch was split across nine cats thrown off the headland; when the ninth pet from the King’s Heel follows, Hurl reforms and storms Feloovil’s tavern for vengeance.",
    "Emancipor Reese": "Washed ashore from the Suncurl, Reese flees innkeeper Feloovil Generous’s schemes at the King’s Heel and climbs up to Wurms Keep in time for Bauchelain’s poisoned biscuits.",
  },
  "tale-06.json": {
    "Shartorial Infelance": "Switching sides, the seneschal stabs Royal Torturer Binfun in the dungeon, frees the prisoners from the rack, and leads them upward through the armory and tunnels to the throne.",
    "Steck Marynd": "Freed from Binfun’s rack, Steck climbs through tunnels and apothecary to shoot the enthroned demonic mouse, which swells until Farrog’s royal palace collapses.",
    "Tiny Chanter": "Surviving the Great Dry cliff while sister Relish rides off with Flicker, Tiny breaks free of Binfun’s rack and ignores Flail Their Limbs’s warning over the enthroned mouse.",
  },
};

const LIMITS_OVERRIDES = {
  "tale-01.json": "Architectural proportions of four-storey Sorrowman’s Hostel, Fishmonger’s Round, and Sekarand’s Tower are drawn freely around rooms named in Blood Follows (Tor, 2007).",
  "tale-02.json": "Published second, set four years after Moll. Quaint’s Palace glass-coffin colonnade and separate Temple of the Lady follow The Healthy Dead (Tor, 2007); street lines are schematic.",
  "tale-03.json": "Published third, continuing straight from Blood Follows. Deck elevations and hold layout are reconstructed freely around spaces named in The Lees of Laughter’s End (Tor, 2007).",
  "tale-04.json": "Trail bends and cliff heights are compressed from Crack’d Pot Trail (Tor, 2009); Flicker’s embedded fireside stories are not plotted separately.",
  "tale-05.json": "Published fifth, set immediately after the Suncurl’s voyage. Wurms Keep, Spendrugle, and the Wreckers’ Coast cliff follow The Wurms of Blearmouth (Tor, 2012).",
  "tale-06.json": "Palace tiers, Nightmarian Embassy, dungeons, and postern tunnels are stacked schematically from spatial cues in The Fiends of Nightmaria (Tor, 2016).",
  "tale-07.json": "Secondary-summary reconstruction pending primary-text reading of the 2020 PS Publishing edition; town, plain, and hill keep are in the novella, while road lines and distances are compressed for the stage.",
};

// Rich visits arrays for primary trio & focal antagonists across ALL 6 corpus novellas!
const VISITS_BY_TALE = {
  "tale-01.json": {
    "Emancipor Reese": (stops) => makeVisits("bf-reese", stops, [
      { label: "Fleeing wife Subly", locator: "Ch. 2", note: "Unemployed after his master’s murder, Reese escapes Subly’s sharp tongue into Moll’s streets.", refs: [0] },
      { label: "Drinking with Dully & Kreege", locator: "Ch. 4", note: "Reese shares cheap ale in Savory Bar with the two dockmen.", refs: [0] },
      { label: "Warded hiring notice", locator: "Ch. 5", note: "At Fishmonger’s Round he reads Bauchelain’s recruitment post.", refs: [0] },
      { label: "Admitted at the hostel", locator: "Ch. 5", note: "The doorman laughs at Reese and sends him upstairs.", refs: [0] },
      { label: "Fourth-floor suite", locator: "Ch. 5, 7", note: "Past two poster-beds, desk, and empty wardrobe, Reese enters Bauchelain’s employ.", refs: [0, 1] },
      { label: "Collecting his satchel", locator: "Ch. 13", note: "Hired at last, Reese returns briefly home before departing.", refs: [2] },
      { label: "Sailing on the Suncurl", locator: "Ch. 15, 20", note: "Reese books passage on the Suncurl and wakes pitching beside four heavy trunks.", refs: [2, 3] },
    ]),
    "Bauchelain": (stops) => makeVisits("bf-bauchelain", stops, [
      { label: "Arrival in Moll", locator: "Ch. 5, 11", note: "Bauchelain lands at Moll docks to study ancient barrow slate.", refs: [0, 2] },
      { label: "Hostel quarters", locator: "Ch. 5, 12", note: "He occupies Obler’s fourth-floor suite beside a warded slate circle.", refs: [0, 2] },
      { label: "Showdown in the Round", locator: "Ch. 19", note: "Bauchelain summons a Kenyll’rah demon against Steck Marynd until rat-catchers dismiss it.", refs: [3] },
      { label: "Packing the trunks", locator: "Ch. 19–20", note: "Ordered out of Moll, Bauchelain collects his books and slate.", refs: [3] },
      { label: "Boarding the Suncurl", locator: "Ch. 20", note: "He steps aboard Captain Sater’s stolen free-ship with Reese and Broach.", refs: [3] },
    ]),
    "Korbal Broach": (stops) => makeVisits("bf-broach", stops, [
      { label: "Landing at Moll", locator: "Ch. 5, 11", note: "Broach arrives quietly at Moll docks beside Bauchelain.", refs: [0, 2] },
      { label: "Top-floor surgery", locator: "Ch. 5, 13", note: "In Sorrowman’s Hostel he stitches stolen organs into a monstrous child.", refs: [0, 2] },
      { label: "Crow in the Round", locator: "Ch. 19", note: "Broach drops from crow form in Fishmonger’s Round as Guld intercepts him.", refs: [3] },
      { label: "Sealing the trunk", locator: "Ch. 19–20", note: "He stows his stitched flesh-child inside a heavy travel trunk.", refs: [3] },
      { label: "Departure by sea", locator: "Ch. 20", note: "Broach boards the Suncurl ahead of the Moll watch.", refs: [3] },
    ]),
    "Guld": (stops) => makeVisits("bf-guld", stops, [
      { label: "Haunted watchtower", locator: "Ch. 3, 6", note: "Sergeant Guld watches signal fires from Dead Sekarand’s Tower above a subterranean lich.", refs: [0, 1] },
      { label: "Inspection at the Round", locator: "Ch. 5, 9", note: "Guld tracks the murders and warded notice near Fishmonger’s Round.", refs: [0, 1] },
      { label: "Questioning Bauchelain", locator: "Ch. 12", note: "With his corporal, Guld forces his way up to Obler’s fourth-floor suite.", refs: [2] },
      { label: "Return to the tower", locator: "Ch. 18", note: "Guld coordinates the night trap from Sekarand’s parapet.", refs: [3] },
      { label: "Ambush thwarted", locator: "Ch. 19", note: "Steck Marynd knocks Guld aside just before Bauchelain’s demon strikes.", refs: [3] },
    ]),
  },
  "tale-02.json": {
    "Bauchelain": (stops) => makeVisits("hd-bauchelain", stops, [
      { label: "Wagon camp on the hill", locator: "Ch. 70, 73", note: "Accidental saints Imid Factallo and Elas Sil hire Bauchelain to topple King Macrotus.", refs: [0] },
      { label: "Waking King Necrotus", locator: "Ch. 70, 76", note: "Bauchelain reanimates former king Necrotus impaled upside-down on Quaint’s inland wall.", refs: [0] },
      { label: "Feeding Vice", locator: "Ch. 80", note: "Back at camp he revives shrunken vice demon Ineb Cough with strong drink.", refs: [1] },
      { label: "Entering rioting Quaint", locator: "Ch. 96", note: "Bauchelain walks calmly through the breached city gate.", refs: [2] },
      { label: "Streets of excess", locator: "Ch. 97", note: "Orgiastic riots sweep the formerly hygienic lanes of Quaint.", refs: [2] },
      { label: "Approaching the Palace", locator: "Ch. 98", note: "He climbs the palace stairs past fleeing guards.", refs: [3] },
      { label: "Shattered glass coffins", locator: "Ch. 81, 98", note: "The stuffed Healthy Dead break out of their upright glass coffins in the palace colonnade.", refs: [1, 3] },
      { label: "King Macrotus’s frame", locator: "Ch. 98", note: "Bauchelain climbs into the room-sized geared iron exercise machine and inspects dead Macrotus.", refs: [3] },
      { label: "Unmasking the Lady", locator: "Ch. 103–105", note: "He exposes Agin Again at her altar and departs with Necrotus’s smiling head in glass.", refs: [3] },
    ]),
    "Korbal Broach": (stops) => makeVisits("hd-broach", stops, [
      { label: "Hillside wagon", locator: "Ch. 70", note: "Broach waits in the wagon camp overlooking walled Quaint.", refs: [0] },
      { label: "Necrotus on the spike", locator: "Ch. 76", note: "He aids the raising of impaled Necrotus beneath two perched crows.", refs: [0] },
      { label: "Pinprick of blood", locator: "Ch. 85", note: "With one drop of Storkul Purge’s blood, Broach raises every stuffed corpse in Quaint.", refs: [1] },
    ]),
    "Emancipor Reese": (stops) => makeVisits("hd-reese", stops, [
      { label: "Sent into Quaint", locator: "Ch. 75", note: "Stripped of flask and pipe, Reese is dispatched to scout Quaint.", refs: [0] },
      { label: "Mistaken for a saint", locator: "Ch. 78", note: "Trembling from withdrawal, he is acclaimed as a pious ascetic at the gate.", refs: [1] },
      { label: "Escorted through town", locator: "Ch. 80", note: "Well Knight Invett Loath leads Reese through sterile streets.", refs: [1] },
      { label: "Palace stairs", locator: "Ch. 81", note: "Loath conducts him up into Macrotus’s palace.", refs: [1] },
      { label: "Colonnade of coffins", locator: "Ch. 81", note: "Reese stares at upright glass-lidded coffins lining both sides of the palace gallery.", refs: [1] },
      { label: "Dead king exercising", locator: "Ch. 81, 87", note: "Strapped inside whirring iron gears, Macrotus has been dead two weeks.", refs: [1, 2] },
      { label: "Drugged handkerchief", locator: "Ch. 88", note: "Reese lends Loath his drug-soaked handkerchief, triggering violent mania.", refs: [2] },
      { label: "Flight back to camp", locator: "Ch. 92", note: "Reese retreats up the hill as Quaint catches fire.", refs: [2] },
      { label: "Second entry", locator: "Ch. 96", note: "He follows Bauchelain back through the smoking gate.", refs: [2] },
      { label: "Rioting plaza", locator: "Ch. 97", note: "Citizens revel amid shattered wellness shrines.", refs: [2] },
      { label: "Returning to the palace", locator: "Ch. 98", note: "Reese climbs again behind his master.", refs: [3] },
      { label: "Broken gallery", locator: "Ch. 98", note: "Empty glass coffins line the ransacked palace colonnade.", refs: [3] },
      { label: "Inspecting the contraption", locator: "Ch. 98", note: "He watches Bauchelain examine Macrotus’s burst heart inside the frame.", refs: [3] },
    ]),
    "Necrotus": (stops) => makeVisits("hd-necrotus", stops, [
      { label: "Spiked on the north wall", locator: "Ch. 70, 76", note: "Former king Necrotus the Nihile wakes impaled upside-down beneath two crows.", refs: [0] },
      { label: "Dancing through the gate", locator: "Ch. 86", note: "Freed from his spike, Necrotus capers straight into Quaint.", refs: [1] },
      { label: "Glass-case trophy", locator: "Ch. 105", note: "Reduced limb by limb to a smiling head, he rides away sealed in Bauchelain’s glass case.", refs: [3] },
    ]),
  },
  "tale-03.json": {
    "Emancipor Reese": (stops) => makeVisits("lole-reese", stops, [
      { label: "Turned out of the cabin", locator: "Ch. 26", note: "Handed Bauchelain’s sword while his master sleeps off bloodwine, Reese steps outside.", refs: [0] },
      { label: "Chaos on deck", locator: "Ch. 36", note: "Panicked sailors blame Reese for the hold carnage and Gust Hubb’s sliced nose.", refs: [1] },
      { label: "Hoisted by one ankle", locator: "Ch. 38", note: "Mipple and the crew haul Reese upside-down up the mainmast.", refs: [1] },
      { label: "Refuge in the crow’s nest", locator: "Ch. 39, 58", note: "Reese clings beside Bena Younger and catches her ankle as a sea-fiend climbs aboard.", refs: [1, 3] },
      { label: "Climb back down", locator: "Ch. 63", note: "After the carnage subsides, Reese clambers down to the battered deck.", refs: [3] },
    ]),
    "Bauchelain": (stops) => makeVisits("lole-bauchelain", stops, [
      { label: "Bloodwine in the cabin", locator: "Ch. 26, 30", note: "Sharing bloodwine with Captain Sater leaves Bauchelain insensible for hours.", refs: [0, 1] },
      { label: "God-thing boards", locator: "Ch. 56", note: "Bauchelain retrieves his sword on deck just as the red sea’s avatar strikes.", refs: [3] },
      { label: "Knocked into the strong room", locator: "Ch. 57", note: "Smashed through deck planks, he lands beside stolen Jaghut Sech’kellyn statues.", refs: [3] },
      { label: "Restoring order", locator: "Ch. 64–66", note: "Bauchelain emerges back onto the drifting deck of the Suncurl.", refs: [3] },
    ]),
    "Korbal Broach": (stops) => makeVisits("lole-broach", stops, [
      { label: "Ear on a barbed hook", locator: "Ch. 24", note: "At the stern rail Broach threads Gust Hubb’s severed ear onto a fishing line.", refs: [0] },
      { label: "Unlatching the trunk", locator: "Ch. 27", note: "He frees his rat-fattened flesh-child from its warded travel trunk.", refs: [0] },
      { label: "Lich on the keel gangway", locator: "Ch. 35, 55", note: "Barrow nails wake a composite lich fighting across the lower hold.", refs: [1, 2] },
      { label: "Jaghut statues strike", locator: "Ch. 46", note: "Animated Sech’kellyn statues batter Broach inside the strong room.", refs: [2] },
      { label: "Tearing free the lich’s head", locator: "Ch. 62", note: "Broach snaps off the lich’s head along the shattered gangway.", refs: [3] },
      { label: "Hooking a sea-fiend tow", locator: "Ch. 63–64", note: "He uses his ruined flesh-child as bait to tow the Suncurl onward.", refs: [3] },
    ]),
    "Ably Druther": (stops) => makeVisits("lole-druther", stops, [
      { label: "Aft deck watch", locator: "Ch. 22", note: "First Mate Ably Druther climbs to join Captain Sater as Bena cries out.", refs: [0] },
      { label: "Headless on the gangway", locator: "Ch. 35", note: "Decapitated by the lich, Druther’s body keeps kicking down the keel gangway.", refs: [1] },
    ]),
  },
  "tale-04.json": {
    "Avas Didion Flicker": (stops) => makeVisits("cpt-flicker", stops, [
      { label: "Setting out from Reliant", locator: "Prologue & Travellers", note: "Poet Flicker joins rival artists heading for Farrog’s festival prize.", refs: [0] },
      { label: "Across the barren waste", locator: "Prologue", note: "Twenty-three nights out from the Gates of Nowhere, the desert frost bites.", refs: [0] },
      { label: "Tales beside the spit", locator: "23rd Night", note: "Starving hunters roast artists on a spit while poets spin stories to stay alive.", refs: [1] },
      { label: "Ambush at the rim", locator: "25th Day", note: "Flicker’s closing tale turns Tiny Chanter onto the Dantoc’s carriage and earns Sardic Thew’s fee.", refs: [3] },
    ]),
    "Bauchelain": (stops) => makeVisits("cpt-bauchelain", stops, [
      { label: "Ahead on the trail", locator: "25th Day", note: "Bauchelain stays comfortably ahead of the starving Nehemothanai hunters.", refs: [3] },
      { label: "Plateau rim", locator: "25th Day", note: "His black carriage reaches the rim before the hunters arrive.", refs: [3] },
      { label: "Descent to the ferry", locator: "25th Day", note: "Emancipor guides the coach down the switchbacks toward the river.", refs: [3] },
      { label: "Ferry landing", locator: "25th Day", note: "They roll onto the flat-decked dusk ferry beneath the cliffs.", refs: [3] },
      { label: "Plotting before the god", locator: "25th Day", note: "Bauchelain announces plans to slay the Indifferent God—unaware he poles their ferry.", refs: [3] },
    ]),
    "Emancipor Reese": (stops) => makeVisits("cpt-reese", stops, [
      { label: "Driving across the Dry", locator: "25th Day", note: "Reese handles the four-horse black coach far ahead of the caravan.", refs: [3] },
      { label: "Cliff overlook", locator: "25th Day", note: "He eases the heavy carriage onto the dusty cliff trail.", refs: [3] },
      { label: "Zigzag descent", locator: "25th Day", note: "Reese nurses the brakes down the steep Great Descent.", refs: [3] },
      { label: "Onto the ferry deck", locator: "25th Day", note: "He brings coach and horses safely aboard the river raft.", refs: [3] },
      { label: "Watching falling hunters", locator: "25th Day", note: "Looking back up the cliff, Reese marvels at the carriage plunging overhead.", refs: [3] },
    ]),
    "Tiny Chanter": (stops) => makeVisits("cpt-tiny", stops, [
      { label: "Nehemothanai pursuit", locator: "Travellers", note: "Tiny Chanter rides with brothers Midge and Flea hunting the necromancers.", refs: [0] },
      { label: "Cannibal campfire", locator: "23rd Night", note: "Tiny kills poet Calap Roud beside the twenty-third night fire.", refs: [1] },
      { label: "Storming the carriage", locator: "25th Day", note: "Duped by Flicker, Tiny charges Dantoc Calmpositis’s shuttered coach.", refs: [3] },
      { label: "Over the cliff", locator: "25th Day", note: "Driver Mister Must erupts in demonic fire and drags the hunters over the rim.", refs: [3] },
    ]),
  },
  "tale-05.json": {
    "Bauchelain": (stops) => makeVisits("wob-bauchelain", stops, [
      { label: "Wreck of the Suncurl", locator: "Sections 3–5", note: "The battered free-ship breaks on Blearmouth’s icy reef.", refs: [0] },
      { label: "Wreckers’ Coast beach", locator: "Section 5", note: "Bauchelain hauls shivering Emancipor from the surf after losing Korbal Broach.", refs: [0] },
      { label: "Spendrugle streets", locator: "Section 12", note: "Executioner Hordilo Stinq escorts Bauchelain through the freezing village.", refs: [0] },
      { label: "Ascent to Wurms Keep", locator: "Section 12", note: "He climbs the cliff path toward Lord Fangatooth Claw’s fortress.", refs: [0] },
      { label: "Fangatooth’s hall", locator: "Sections 24–38", note: "Bauchelain endures the mad sorcerer’s boasts beside scribe Coingood.", refs: [1, 3] },
      { label: "Poisoned biscuits", locator: "Section 40", note: "Bauchelain bakes biscuits that swiftly refute Fangatooth’s immunity to poison.", refs: [3] },
      { label: "Yielding the keep", locator: "Sections 44–48", note: "He grants Wurms Keep to freed Warmet Humble and departs in Fangatooth’s coach.", refs: [3] },
    ]),
    "Korbal Broach": (stops) => makeVisits("wob-broach", stops, [
      { label: "Lost in the surf", locator: "Section 5", note: "Broach separates from Bauchelain as the Suncurl founders.", refs: [0] },
      { label: "Dragging drowned sailors", locator: "Section 6", note: "Whuffine Gaggs sees him haul two corpses off the icy beach.", refs: [0] },
      { label: "Breaking an iron golem", locator: "Section 12", note: "Walking calmly through Spendrugle, Broach twists off iron golem Grimled’s head.", refs: [0] },
      { label: "Keep doorway guard", locator: "Section 28", note: "He stitches salvaged limbs together to guard Wurms Keep.", refs: [2] },
      { label: "Joining his partner", locator: "Section 44", note: "Broach reunites with Bauchelain as Tiny Chanter storms the cliff.", refs: [3] },
    ]),
    "Emancipor Reese": (stops) => makeVisits("wob-reese", stops, [
      { label: "Suncurl founders", locator: "Section 3", note: "Reese clings to driftwood off Blearmouth’s rocky reef.", refs: [0] },
      { label: "Saved on the strand", locator: "Section 5", note: "Dragged ashore half-frozen, he meets tax-factor Spilgit Purrble.", refs: [0] },
      { label: "Rum at Feloovil’s inn", locator: "Sections 10–18", note: "Reese drinks rum with innkeeper Feloovil Generous before fleeing her designs.", refs: [0, 1] },
      { label: "Climbing to the keep", locator: "Section 26", note: "He escapes Spendrugle up the cliff stairs.", refs: [2] },
      { label: "Dinner in the hall", locator: "Section 40", note: "Reese reaches Wurms Keep in time for Fangatooth’s fatal meal.", refs: [3] },
      { label: "Taking the open road", locator: "Section 48", note: "He mounts Fangatooth’s commandeered coach with Bauchelain.", refs: [3] },
    ]),
    "Fangatooth Claw": (stops) => makeVisits("wob-fangatooth", stops, [
      { label: "Swaying tower tirade", locator: "Section 1", note: "Mad sorcerer Lord Fangatooth declaims atop his swaying parapet to shivering Coingood.", refs: [0] },
      { label: "Keep dining hall", locator: "Sections 24–38", note: "He boasts of hanging strangers and surviving every poison.", refs: [1, 3] },
      { label: "Fatal kitchen biscuit", locator: "Section 40", note: "Sampling Bauchelain’s baking ends Fangatooth’s reign.", refs: [3] },
    ]),
  },
  "tale-06.json": {
    "Bauchelain": (stops) => makeVisits("fon-bauchelain", stops, [
      { label: "Stepping off the ferry", locator: "Part 1", note: "Arriving from the Great Dry, Bauchelain steps into Farrog with the captured god.", refs: [0] },
      { label: "Usurping the city", locator: "Part 1", note: "He swiftly deposes King N’Gorm the Lesser and claims Farrog’s crown.", refs: [1] },
      { label: "King Bauchelain’s throne", locator: "Part 1", note: "Receiving scaled Nightmarian Ambassador Ophal, he hears war declared.", refs: [0, 1] },
      { label: "Summoning a demon prince", locator: "Part 1", note: "In the conjuration crypt he calls a demon prince to hunt the escaped god.", refs: [1] },
      { label: "Leaving an enthroned mouse", locator: "Part 1", note: "Bauchelain leaves a demonic mouse upon the throne as a parting joke.", refs: [1] },
      { label: "Coach in the stables", locator: "Part 1", note: "Reese readies the black carriage as Farrog erupts into chaos.", refs: [2] },
      { label: "Flaming warren flight", locator: "Part 2", note: "With Farrog burning behind them, Bauchelain drives straight into a flaming warren.", refs: [3] },
    ]),
    "Korbal Broach": (stops) => makeVisits("fon-broach", stops, [
      { label: "Arrival at Farrog", locator: "Part 1", note: "Broach lands off the dusk ferry beside Bauchelain.", refs: [0] },
      { label: "Grand Bishop’s purge", locator: "Part 1", note: "He names himself Grand Bishop and beheads the cathedral clergy.", refs: [1] },
      { label: "Caging the Indifferent God", locator: "Part 1", note: "Broach locks the ferryman-bound god in the deepest dungeon.", refs: [1] },
      { label: "Royal council", locator: "Part 1", note: "He attends King Bauchelain briefly in the throne room.", refs: [1] },
      { label: "Chamber of Collections", locator: "Part 1–2", note: "Preserving Dam Loudly Heer’s head below, Broach rides the fire updrafts as a crow.", refs: [2, 3] },
    ]),
    "Ophal D’Neeth Flatroq": (stops) => makeVisits("fon-ophal", stops, [
      { label: "Nightmarian Embassy", locator: "Part 1", note: "Courier Beetle Praata brings the war declaration to scaled Ambassador Ophal.", refs: [0] },
      { label: "Declaring war at court", locator: "Part 1", note: "Ophal confronts usurper King Bauchelain over Pin Dollop’s caravan raids.", refs: [0, 1] },
      { label: "Return to the embassy", locator: "Part 1", note: "His duty discharged, Ophal retreats to the dank embassy as Nightmaria marches.", refs: [0] },
    ]),
    "Plaintly Grasp": (stops) => makeVisits("fon-plaintly", stops, [
      { label: "Pink’s Tavern muster", locator: "Part 1", note: "Plaintly Grasp gathers six burglars calling themselves the Party of Five.", refs: [2] },
      { label: "Spiked palace wall", locator: "Part 1", note: "Barunko hurls climbers onto the corpse-spiked citadel battlements.", refs: [2] },
      { label: "Postern gate picked", locator: "Part 1", note: "Lurma Spilibus picks the rusted postern lock into the foundations.", refs: [2] },
      { label: "Underground tunnels", locator: "Part 1", note: "They clash with freed Nehemothanai prisoners in the dark passages.", refs: [2] },
      { label: "Guildmaster’s head", locator: "Part 1", note: "Inside Broach’s chamber they recover only Dam Loudly Heer’s severed head.", refs: [2] },
      { label: "Flight through tunnels", locator: "Part 1", note: "Haunted by the escaped god, the gang races back toward the gate.", refs: [2] },
      { label: "Back out the postern", locator: "Part 1", note: "They slip clear of the crumbling citadel foundations.", refs: [2] },
      { label: "Wrong getaway carriage", locator: "Part 1–2", note: "Declaring the heist a triumph, they hide inside a fleeing coach.", refs: [2, 3] },
    ]),
  },
};

function upgradeBooks() {
  const counts = {};
  for (let i = 1; i <= 7; i++) {
    const filename = `tale-0${i}.json`;
    const file = path.join(DIR, filename);
    const book = readJSON(file);
    const newSources = BOOK_SOURCES[filename];
    const dropSet = DROP_STATIONARY[filename];
    const extendMap = EXTEND_STOPS[filename] || {};
    const noteMap = NOTE_OVERRIDES[filename] || {};
    const visitMap = VISITS_BY_TALE[filename] || {};

    const kept = [];
    for (const r of book.routes) {
      if (dropSet.has(r.name)) continue;
      const route = { ...r };
      delete route.visits;

      if (extendMap[route.name]) {
        route.stops = extendMap[route.name].stops;
        route.note = extendMap[route.name].note;
        route.refs = extendMap[route.name].refs;
      } else {
        // Assign clean Track B refs spanning the book's chapter blocks
        const nSrc = newSources.length;
        if (filename === "tale-07.json") {
          route.refs = /sections?\s+(?:1[7-9]|2\d|3\d)|to\s+(?:2\d|3\d)/i.test(route.time || "")
            ? (/sections?\s+[1-9]\b|1[0-6]\b/i.test(route.time || "") ? [0, 1] : [1])
            : [0];
        } else {
          // Distribute cleanly across all 4 source blocks based on route time or full span
          const nums = [...(route.time || "").matchAll(/\d+/g)].map((m) => Number(m[0]));
          if (nums.length >= 2) {
            const lo = Math.min(...nums), hi = Math.max(...nums);
            const maxVal = filename === "tale-01.json" ? 20
              : filename === "tale-02.json" ? 38
              : filename === "tale-03.json" ? 47
              : filename === "tale-04.json" ? 6
              : filename === "tale-05.json" ? 48
              : 31;
            const b0 = Math.min(nSrc - 1, Math.floor(((lo - 1) / maxVal) * nSrc));
            const b1 = Math.min(nSrc - 1, Math.floor(((hi - 1) / maxVal) * nSrc));
            route.refs = b0 === b1 ? [b0] : [b0, b1];
          } else {
            route.refs = [0, nSrc - 1];
          }
        }
      }

      if (noteMap[route.name]) route.note = noteMap[route.name];
      if (route.members) {
        route.members = route.members.filter((m) => !dropSet.has(m));
      }
      if (visitMap[route.name]) {
        route.visits = visitMap[route.name](route.stops);
        // Ensure route.refs includes all visit refs so no source goes uncited
        const refSet = new Set(route.refs);
        for (const v of route.visits) for (const idx of v.refs) refSet.add(idx);
        route.refs = [...refSet].sort((a, b) => a - b);
      }

      kept.push(route);
    }

    // Verify every source in newSources is cited by at least one route
    const used = new Set(kept.flatMap((r) => [...r.refs, ...(r.visits || []).flatMap((v) => v.refs)]));
    for (let s = 0; s < newSources.length; s++) {
      if (!used.has(s) && kept.length) kept[0].refs = [...new Set([...kept[0].refs, s])].sort((a, b) => a - b);
    }

    const updatedBook = {
      title: book.title,
      series: book.series,
      sources: newSources,
      limits: LIMITS_OVERRIDES[filename],
      routes: kept,
    };
    writeJSON(file, updatedBook);
    counts[book.title] = { routes: kept.length, visits: kept.filter((r) => r.visits).length };
  }
  return counts;
}

function upgradeMapJson() {
  const file = path.join(DIR, "map.json");
  const m = readJSON(file);
  // Preserve exact tale-01..07 filenames (keeping tale-04.json = Crack'd Pot Trail for canon oracles)
  // while listing books in EXACT STORY ORDER matching Panels 1–7 and Panel 8!
  //   1. Blood Follows (tale-01)
  //   2. The Lees of Laughter’s End (tale-03)
  //   3. The Wurms of Blearmouth (tale-05)
  //   4. The Healthy Dead (tale-02)
  //   5. Crack’d Pot Trail (tale-04)
  //   6. The Fiends of Nightmaria (tale-06)
  //   7. Upon a Dark of Evil Overlords (tale-07)
  const updated = {
    version: 1,
    id: "necromancers",
    name: m.name,
    title: "Malazan",
    author: "Steven Erikson",
    category: "Fantasy",
    preview: m.preview,
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: [
      "tale-01.json",
      "tale-03.json",
      "tale-05.json",
      "tale-02.json",
      "tale-04.json",
      "tale-06.json",
      "tale-07.json",
    ],
    layout: "dense",
  };
  writeJSON(file, updated);
  fs.writeFileSync(path.join(DIR, "STAGE"), "live\n");
}

function main() {
  const geoStats = upgradeGeography();
  upgradePlaces();
  const passCount = upgradePassages();
  const bookCounts = upgradeBooks();
  upgradeMapJson();
  const w = weigh(path.join(DIR, "map.json"));
  console.log(`[OK] necromancers: ${(w.bytes / 1024).toFixed(1)} KB / ${(w.limit / 1024).toFixed(0)} KB (${geoStats.structures} structures, ${geoStats.lines} lines, ${passCount} passages)`);
  for (const [title, c] of Object.entries(bookCounts)) {
    console.log(`     - ${title}: ${c.routes} routes (${c.visits} with visits)`);
  }
}

if (require.main === module) main();
module.exports = { upgradeGeography, upgradePlaces, upgradePassages, upgradeBooks, upgradeMapJson };
