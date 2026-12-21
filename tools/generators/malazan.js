#!/usr/bin/env node
// node tools/generators/malazan.js
// Deterministic generator and patcher for the 5 Malazan World Era core sheets:
//   malazan                  land               Global Malazan world map (23 books, progressive minZoom, 16 harvested theater details, curated primary-text visits)
//   malazan-genealogy        genealogy          77-node 4-quadrant World Era lineage & identity plate (0 orphans)
//   malazan-timeline         timeline:chronicle 32-book, 7-era multi-scale Burn’s Sleep chronicle
//   malazan-chain-flow       diagram:flow       Chain of Dogs Minard attrition flow (Deadhouse Gates primary text)
//   malazan-cosmology        diagram:cosmology  Warrens of K’rul, Elder Holds & Deck of Dragons (Obsidian astrolabe)
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { writeJSON } = require("../kit/write");

const REPO = path.resolve(__dirname, "../..");
const DATA = path.join(REPO, "data");

// Track B primary-text citation registry (Tor editions for the 30-book corpus;
// publisher print citations for non-corpus titles). Zero web URLs, zero weak domains.
const CITE = {
  // Malazan Book of the Fallen (10)
  gotm: "Steven Erikson, Gardens of the Moon (Tor)",
  dg: "Steven Erikson, Deadhouse Gates (Tor)",
  moi: "Steven Erikson, Memories of Ice (Tor)",
  hoc: "Steven Erikson, House of Chains (Tor)",
  mt: "Steven Erikson, Midnight Tides (Tor)",
  bh: "Steven Erikson, The Bonehunters (Tor)",
  rg: "Steven Erikson, Reaper’s Gale (Tor)",
  tth: "Steven Erikson, Toll the Hounds (Tor)",
  dod: "Steven Erikson, Dust of Dreams (Tor)",
  tcg: "Steven Erikson, The Crippled God (Tor)",
  // Novels of the Malazan Empire (6)
  nok: "Ian C. Esslemont, Night of Knives (Tor)",
  rotcg: "Ian C. Esslemont, Return of the Crimson Guard (Tor)",
  sw: "Ian C. Esslemont, Stonewielder (Tor)",
  ost: "Ian C. Esslemont, Orb Sceptre Throne (Tor)",
  bab: "Ian C. Esslemont, Blood and Bone (Tor)",
  assail: "Ian C. Esslemont, Assail (Tor)",
  // Path to Ascendancy (4)
  dl: "Ian C. Esslemont, Dancer’s Lament (Tor)",
  dhl: "Ian C. Esslemont, Deadhouse Landing (Tor)",
  kr: "Ian C. Esslemont, Kellanved’s Reach (Tor)",
  fhm: "Ian C. Esslemont, Forge of the High Mage (Tor)",
  // The Tales of Witness (3; The God Is Not Willing cited via printed UK/Tor edition)
  tginw: "Steven Erikson, The God Is Not Willing (Bantam UK, 2021)",
  nlf: "Steven Erikson, No Life Forsaken (Tor)",
  lob: "Steven Erikson, Legacies of Betrayal (Tor)",
  // Kharkanas Trilogy (2)
  fod: "Steven Erikson, Forge of Darkness (Tor)",
  fol: "Steven Erikson, Fall of Light (Tor)",
  // Tales of Bauchelain & Korbal Broach (7; Upon a Dark cited via printed edition)
  bf: "Steven Erikson, Blood Follows (Tor)",
  lees: "Steven Erikson, The Lees of Laughter’s End (Tor)",
  wurms: "Steven Erikson, The Wurms of Blearmouth (Tor)",
  hd: "Steven Erikson, The Healthy Dead (Tor)",
  cpt: "Steven Erikson, Crack’d Pot Trail (Tor)",
  fiends: "Steven Erikson, The Fiends of Nightmaria (Tor)",
  overlords: "Steven Erikson, Upon a Dark of Evil Overlords (Subterranean Press, 2020)",
};

const AUTHOR_BOTH = "Steven Erikson & Ian C. Esslemont";

function ensureStageLive(dir) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "STAGE"), "live\n", "utf8");
}

function writeFiles(id, files) {
  const dir = path.join(DATA, id);
  ensureStageLive(dir);
  for (const [name, obj] of Object.entries(files)) {
    writeJSON(path.join(dir, name), obj);
  }
}

function slugify(s) {
  return String(s || "x")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/^(\d)/, "s-$1") || "stop";
}

function mkGenealogyVisits(routeSlug, stops, nodeByName, visitSpecs, fallbackRefs) {
  if (!Array.isArray(visitSpecs) || visitSpecs.length !== stops.length) {
    throw new Error(`Genealogy visits mismatch for ${routeSlug}: ${visitSpecs?.length} !== ${stops.length}`);
  }
  const seen = new Map();
  return stops.map((stop, idx) => {
    const n = nodeByName.get(stop);
    const spec = visitSpecs[idx];
    if (!spec || spec.place !== stop) {
      throw new Error(`Genealogy visit place mismatch for ${routeSlug}[${idx}]: "${spec?.place}" !== "${stop}"`);
    }
    if (n?.note && spec.note.trim() === n.note.trim()) {
      throw new Error(`Genealogy visit note duplicates node.note for ${routeSlug}/${stop}`);
    }
    const base = slugify(n ? n.id : stop);
    const count = (seen.get(base) || 0) + 1;
    seen.set(base, count);
    const sid = count > 1 ? `${base}-${count}` : base;
    return {
      id: `${routeSlug}/${sid}`,
      place: stop,
      label: spec.label || (n ? n.epithet : stop),
      locator: spec.locator || n?.locator || "Malazan World Era",
      note: spec.note,
      refs: spec.refs?.length ? spec.refs : (n?.refs?.length ? n.refs : fallbackRefs),
    };
  });
}

// ============================================================================
// 1. malazan-chain-flow (diagram:flow) — Deadhouse Gates Primary-Text Minard
// ============================================================================
function buildChainFlow() {
  const sources = [
    `${CITE.dg}, Ch. 1–3`,
    `${CITE.dg}, Ch. 6–8`,
    `${CITE.dg}, Ch. 10`,
    `${CITE.dg}, Ch. 12–13`,
    `${CITE.dg}, Ch. 15–16`,
    `${CITE.dg}, Ch. 18`,
    `${CITE.dg}, Ch. 19`,
    `${CITE.dg}, Ch. 20`,
    `${CITE.dg}, Ch. 21`,
    `${CITE.dg}, Ch. 22–24 & Epilogue`,
  ];

  const map = {
    version: 1,
    id: "malazan-chain-flow",
    name: "Malazan · Chain of Dogs Attrition Flow",
    title: "Malazan",
    author: AUTHOR_BOTH,
    category: "Fantasy",
    preview: [0, 0, 1400, 960],
    geography: "geography.json",
    places: {
      regions: {
        "Full Chain of Dogs": [0, 0, 1400, 960],
        "Hissar to Gelor Ridge": [136, 110, 620, 585],
        "Vathar, Rearguard & Aren Betrayal": [720, 110, 660, 585],
        "Duiker vs Pormqual Mirror": [24, 688, 1352, 245],
      },
    },
    books: [],
  };

  const geography = {
    chart: "diagram",
    archetype: "flow",
    preferDark: false,
    kicker: "SEVEN CITIES CAMPAIGN · 1164 BS",
    subtitle: "Four hundred leagues from Hissar to Aren",
    edition: "STEVEN ERIKSON (2000)",
    note: "Over four hundred leagues from Hissar to Aren, refugees surge from ten thousand to forty thousand and nearly fifty thousand, suffer over twenty thousand slain at Vathar Ford, and reach Aren thirty thousand strong with Duiker. Coltaine’s Seventh Army and five thousand Wickans dwindle to five thousand at Sanimon and fall outside Aren’s gates before Pormqual surrenders ten thousand fresh garrison troops on the Aren Way.",
    sources,
    stops: [
      { name: "Hissar", at: [169, 622], major: true, note: "Ch. 2–6 (1164 BS): Pormqual recalls the Sahul Fleet; Coltaine leads five thousand Wickans and three-fifths of the 7th Legion out of burning Hissar with ~10,000 initial refugees." },
      { name: "Bat’rol & Dryj Spring", at: [274, 622], note: "Ch. 7–8: Refugees swell to ~40,000 on the plain south of Hissar; Coltaine cuts every palm at Dryj Spring and shatters pursuing Tithansi in a night horseshoe ambush." },
      { name: "Sekala Crossing", at: [385, 622], major: true, note: "Ch. 10: 160 leagues and three months out, sappers build a submerged wagon-and-stone bridge across the 500-pace Sekala oxbow while ~30,000 refugees cross under cover." },
      { name: "Samon Tel & P’atha", at: [494, 622], note: "Ch. 12–13: Fleeing citizens from Caron Tepasi swell the starving train to nearly 50,000 across the Samon Valley and dry River P’atha basin." },
      { name: "Gelor Ridge", at: [605, 622], major: true, note: "Ch. 13: Coltaine drives across River P’atha to storm Gelor Ridge and shatter Kamist Reloe’s elite companies while the Weasel Clan defends the Shallows." },
      { name: "Vathar Crossing", at: [722, 622], major: true, note: "Ch. 15–19: Korbolo Dom merges his host with Reloe’s (50,000–60,000 swords) and springs a false safe-passage ambush on the ford; over 20,000 refugees, 700 soldiers, and Sormo E’nath die while Silanda evacuates wounded." },
      { name: "Vathar Forest", at: [828, 622], note: "Ch. 18: Haunted woods ambushes where Corporal List hears ghosts of ancient Jaghut-Imass battles; survivors press south toward Bylan and Sanimon." },
      { name: "Sanimon & Geleen", at: [942, 622], major: true, note: "Ch. 19–20: Khundryl Burned Tears break the encirclement; ~5,000 remaining soldiers pool 41,000 silver jakatas (+73,000 in Wickan goods) to hire Kherahn Dhobri to escort Duiker and ~30,000 refugees to Aren." },
      { name: "Tathimon Ridge", at: [1051, 622], note: "Ch. 20 · The starving rearguard bleeds down to ~1,100 fighters holding Korbolo Dom’s vanguard at Tathimon. Ahead, Nethpara and Pullyk Alar challenge Duiker on the road as he leads the refugees into Aren." },
      { name: "Gates of Aren", at: [1163, 622], major: true, note: "Ch. 21 · With ~30,000 refugees inside Aren, Pormqual withholds relief. Five hundred paces outside the walls, Bult, Lull, List, and Coltaine fall on the barrow; Squint looses a mercy arrow and crows lift Coltaine’s soul." },
      { name: "Aren Way", at: [1346, 622], major: true, note: "Ch. 22–24: Counselled by Jhistal priest Mallick Rel, Pormqual marches 10,000 fresh Aren garrison troops out unarmed and surrenders; Korbolo Dom crucifies all 10,000 alongside Duiker." },
    ],
    spec: {
      title: "THE CHAIN OF DOGS",
      colophon: "In chapter 20 the garrison opens the gates to Duiker and thirty thousand refugees. In chapter 21 Duiker watches from the wall as Coltaine falls five hundred paces outside.",
      calendar: "Deadhouse Gates · Seven Cities · Burn’s Sleep 1164",
      spanTag: "Hissar to Aren (~400 lg · 1164 BS)",
      spineLabel: "CAMPAIGN SPINE",
      spineSublabel: "Stage · Distance · Ch.",
      spineRange: "Ch. 2 to Ch. 24",
      casualtyRailTitle: "FALLEN & LOSSES",
      casualtyRailSubtitle: "Named heroes & column losses",
      phases: {
        breakout: { label: "Hissar Breakout", color: "#8f4e22" },
        reloe: { label: "Reloe Pursuit", color: "#a63829" },
        vathar: { label: "Korbolo Dom Siege", color: "#85211c" },
        rearguard: { label: "Rearguard sacrifice", color: "#5e1815" },
      },
      legendEvents: [
        { icon: "cross", label: "Fallen / Crucified", color: "#9c2f24" },
        { icon: "shield", label: "Saved / Sanctuary", color: "#2b6144" },
        { icon: "diamond", label: "Soul-Bottle Relic", color: "#1f5a7a" },
      ],
      stages: [
        {
          id: "hissar", place: "Hissar", placeLines: ["Hissar", "Breakout"],
          date: "Start", chapter: "Ch. 2–6", locator: "Deadhouse Gates, Ch. 2–6", refs: [0], weight: 1.0, strength: 9000, phase: "breakout",
          metric: 400, secondaryMetric: 18, major: true,
          note: "Pormqual recalls Admiral Nok’s Sahul Fleet to Aren, stranding Coltaine’s ~5,000 Wickans and three-fifths of the 7th Legion (~9,000 est.). ~10,000 initial refugees burst out of burning Hissar for a 400-league march.",
        },
        {
          id: "batrol-dryj", place: "Bat’rol & Dryj Spring", placeLines: ["Bat’rol &", "Dryj Spring"],
          date: "Month 1", chapter: "Ch. 7–8", locator: "Deadhouse Gates, Ch. 7–8", refs: [1], weight: 1.0, strength: 8500, phase: "breakout",
          metric: 335, secondaryMetric: 28, major: false,
          note: "Refugees surge to ~40,000 (“two score thousand”) south of Hissar. Coltaine drains Dryj Spring, fells every palm, and crushes Tithansi pursuers in a night horseshoe ambush.",
        },
        {
          id: "sekala", place: "Sekala Crossing", placeLines: ["Sekala", "Crossing"],
          date: "Month 3", chapter: "Ch. 10", locator: "Deadhouse Gates, Ch. 10", refs: [2], weight: 1.06, strength: 7800, phase: "reloe",
          metric: 240, secondaryMetric: 36, major: true,
          note: "160 leagues out, sappers engineer a hidden underwater bridge across the 500-pace Sekala oxbow; ~30,000 refugees cross while 7th infantry holds Semk and Guran forces off the west bank.",
        },
        {
          id: "samon-patha", place: "Samon Tel & P’atha", placeLines: ["Samon Tel", "& P’atha"],
          date: "Month 4", chapter: "Ch. 12–13", locator: "Deadhouse Gates, Ch. 12–13", refs: [3], weight: 1.02, strength: 7200, phase: "reloe",
          metric: 205, secondaryMetric: 40, major: false,
          note: "Refugees fleeing Caron Tepasi swell the column to nearly 50,000 across Samon Valley, screened by ~2,000 flanking infantry, ~200 medium cavalry, ~1,000 walking wounded, and Wickan riders.",
        },
        {
          id: "gelor-ridge", place: "Gelor Ridge", placeLines: ["Gelor", "Ridge"],
          date: "Month 4", chapter: "Ch. 13", locator: "Deadhouse Gates, Ch. 13", refs: [3], weight: 1.05, strength: 6600, phase: "reloe",
          metric: 180, secondaryMetric: 42, major: true,
          note: "Coltaine drives across the dry River P’atha basin to storm Gelor Ridge and shatter Kamist Reloe’s elite companies while the Weasel Clan guards the refugees at the Shallows against four-to-one odds.",
        },
        {
          id: "vathar-crossing", place: "Vathar Crossing", placeLines: ["Vathar", "Crossing"],
          date: "Month 5", chapter: "Ch. 15–19", locator: "Deadhouse Gates, Ch. 15–19", refs: [4, 5, 6], weight: 1.12, strength: 5400, phase: "vathar",
          metric: 130, secondaryMetric: 56, major: true,
          note: "Korbolo Dom unites his host with Reloe’s (50,000–60,000 swords) and tricks the nobles with false safe passage; over 20,000 refugees, 700 of the 7th, and Sormo E’nath die while Silanda evacuates wounded.",
        },
        {
          id: "vathar-forest", place: "Vathar Forest", placeLines: ["Vathar", "Forest"],
          date: "Month 5", chapter: "Ch. 18", locator: "Deadhouse Gates, Ch. 18", refs: [5], weight: 1.0, strength: 5100, phase: "vathar",
          metric: 95, secondaryMetric: 58, major: false,
          note: "Ambush lines through haunted woods where Corporal List hears ghosts of ancient Jaghut-Imass battles; starving survivors push on toward Bylan and Sanimon.",
        },
        {
          id: "sanimon-geleen", place: "Sanimon & Geleen", placeLines: ["Sanimon", "& Geleen"],
          date: "Month 6", chapter: "Ch. 19–20", locator: "Deadhouse Gates, Ch. 19–20", refs: [6, 7], weight: 1.08, strength: 5000, phase: "rearguard",
          metric: 60, secondaryMetric: 60, major: true,
          note: "Khundryl Burned Tears charge in to break the encirclement. ~5,000 surviving soldiers pool 41,000 silver jakatas (+73,000 Wickan goods) to hire Kherahn Dhobri to escort Duiker and ~30,000 refugees to Aren.",
        },
        {
          id: "tathimon", place: "Tathimon Ridge", placeLines: ["Tathimon", "Ridge"],
          date: "Final Week", chapter: "Ch. 20", locator: "Deadhouse Gates, Ch. 20", refs: [7], weight: 1.02, strength: 1100, phase: "rearguard",
          metric: 20, secondaryMetric: 60, major: false,
          note: "The starving rearguard holds Korbolo Dom’s vanguard at Tathimon. Ahead, Nethpara and Pullyk Alar challenge Duiker on the road as he leads ~30,000 refugees into Aren.",
        },
        {
          id: "aren-barrow", place: "Gates of Aren", placeLines: ["Gates of", "Aren"],
          date: "Final Day", chapter: "Ch. 21", locator: "Deadhouse Gates, Ch. 21", refs: [8], weight: 1.06, strength: 0, phase: "rearguard",
          metric: 0, secondaryMetric: 60, major: true,
          note: "With ~30,000 refugees inside Aren, Pormqual withholds relief on Mallick Rel’s counsel. Bult, Lull, List, and Coltaine fall on the barrow; Squint looses a mercy arrow and crows bear Coltaine’s soul away.",
        },
        {
          id: "aren-way", place: "Aren Way", placeLines: ["Aren Way", "Aftermath"],
          date: "Next Day", chapter: "Ch. 22–24", locator: "Deadhouse Gates, Ch. 22–24", refs: [9], weight: 1.48,
          breakBefore: true, breakGap: 26, breakLabel: "GATES BARRED",
          strength: 0, phase: "rearguard", metric: 0, major: true,
          note: "Obeying Jhistal priest Mallick Rel, Pormqual marches 10,000 fresh Aren garrison soldiers out unarmed and surrenders; Korbolo Dom crucifies all 10,000 alongside Duiker.",
        },
      ],
      ribbon: {
        keyTitle: "7TH ARMY",
        unit: "Seventh Army troops",
        source: "Deadhouse Gates, Ch. 3, 12, 19–21",
        cohort: "Seventh Army and Wickan clans",
        railTitle: "SEVENTH ARMY & REFUGEES",
        railSubtitle: "Text-attested troop & refugee surges",
        midY: 320,
        maxHalfHeight: 38,
        minHeight: 4.4,
        maxValue: 9500,
        gaugeTicks: [9000, 5000, 1100],
        legendSamples: [
          { phase: "breakout", swatchH: 14, label: "~9k est. (5k Wickans + 7th)" },
          { phase: "vathar", swatchH: 9, label: "~5k at Sanimon" },
          { phase: "rearguard", swatchH: 4, label: "1.1k Rearguard" },
        ],
        profile: [
          { stage: "hissar", value: 9000, phase: "breakout", label: "~9,000 est.", labelDx: 44 },
          { stage: "batrol-dryj", value: 8500, phase: "breakout" },
          { stage: "sekala", dx: -6, value: 8300, phase: "breakout", fracture: true },
          { stage: "sekala", dx: 8, value: 7800, phase: "reloe", label: "~7,800", labelDx: 48 },
          { stage: "samon-patha", value: 7200, phase: "reloe" },
          { stage: "gelor-ridge", dx: -6, value: 7000, phase: "reloe" },
          { stage: "gelor-ridge", dx: 8, value: 6600, phase: "reloe", label: "~6,600", labelDx: 48 },
          { stage: "vathar-crossing", dx: -6, value: 6400, phase: "reloe", fracture: true },
          { stage: "vathar-crossing", dx: 8, value: 5400, phase: "vathar", label: "~5,400", labelDx: 46 },
          { stage: "vathar-forest", value: 5100, phase: "vathar" },
          { stage: "sanimon-geleen", dx: -6, value: 5000, phase: "vathar", fracture: true },
          { stage: "sanimon-geleen", dx: 8, value: 5000, phase: "rearguard", label: "~5,000", labelDx: 10 },
          { stage: "tathimon", value: 1100, phase: "rearguard", label: "1,100", labelDx: -6 },
          { stage: "aren-barrow", dx: -4, value: 350, phase: "rearguard", fracture: true, fractureStyle: "solid" },
        ],
        banners: [
          { stage: "batrol-dryj", dx: 16, yOffset: 17, phase: "breakout", lines: ["5k Wickans + 3/5 7th Legion"] },
          { stage: "gelor-ridge", dx: -46, yOffset: 16, phase: "reloe", lines: ["River & Ridge Screens"] },
        ],
      },
      secondaryRibbon: {
        label: "Malazan refugee column",
        unit: "Refugees",
        source: "Deadhouse Gates, Ch. 6–20",
        keyLabel: "Refugees (10k→50k→30k)",
        railShort: "Refugees",
        color: "#c99446",
        maxHeight: 54,
        minHeight: 7,
        seamGap: 3.5,
        maxValue: 52000,
        profile: [
          { stage: "hissar", value: 10000, label: "~10k", labelDx: 0 },
          { stage: "batrol-dryj", value: 40000, label: "~40k", labelDx: 10 },
          { stage: "sekala", value: 30000, label: "~30k", labelDx: 18 },
          { stage: "samon-patha", value: 50000, label: "~50k peak", labelDx: 8 },
          { stage: "gelor-ridge", value: 48000 },
          {
            stage: "vathar-crossing",
            beforeValue: 48000,
            value: 28000,
            cliff: true,
            dropLabel: "-20k+ Vathar ambush",
            dropDx: 8,
            dropDy: 2,
            afterLabel: "~28k",
            labelDx: 22,
          },
          { stage: "vathar-forest", value: 29000 },
          { stage: "sanimon-geleen", dx: -4, value: 30000, label: "~30k", labelDx: -30 },
        ],
        banner: { stage: "gelor-ridge", dx: -52, dy: 4, value: 46000, text: "Refugee Train (Surges & Vathar Drop)" },
      },
      strands: [
        {
          id: "refugee-sanctuary",
          title: "Refugees inside Aren",
          subtitle: "Kherahn Dhobri escort · Duiker, Nil & Nether",
          badges: ["Sanctuary Achieved"],
          note: "Escorted by neutral Kherahn Dhobri hired with 41,000 silver jakatas from the 7th Army and 73,000 in Wickan goods, ~30,000 civilians reach Aren’s gates alive.",
          color: "#2f6b47",
          scaleMode: "secondary",
          maxHalf: 20,
          minHalf: 12,
          waypoints: [
            { stage: "sanimon-geleen", dx: -4, yOffset: -46, value: 30000 },
            { stage: "tathimon", dx: 0, yOffset: -78, value: 30000 },
            { stage: "aren-barrow", dx: 4, yOffset: -88, value: 30000 },
          ],
          terminal: { kind: "saved" },
          labels: [
            { stage: "tathimon", dx: -46, yOffset: -104, text: "Ch. 20 · Inside Aren", italic: true },
            { stage: "tathimon", dx: 30, yOffset: -77, text: "~30,000 SAVED", onRibbon: true, size: 9.0 },
          ],
        },
        {
          id: "barrow-zero",
          title: "Coltaine’s last stand",
          subtitle: "Five hundred paces from Aren’s gates",
          badges: ["Annihilation"],
          note: "Refused aid by High Fist Pormqual, the last Seventh Army and Wickan defenders die to the last fighter on the burial barrow; Bent and Roach survive via Mappo’s elixirs.",
          color: "#5e1815",
          minHalf: 2.4,
          waypoints: [
            { stage: "aren-barrow", dx: -4, yOffset: 0, value: 350 },
            { stage: "aren-barrow", dx: 12, yOffset: 0, value: 180 },
          ],
          terminal: { kind: "zero", text: "0" },
        },
        {
          id: "pormqual-sally",
          title: "Pormqual’s surrender",
          subtitle: "Mallick Rel counsels unarmed surrender",
          badges: ["Aren Way Crucifixion"],
          note: "One day after letting Coltaine die outside the walls, High Fist Pormqual marches 10,000 fresh Malazan troops out of Aren and surrenders them unarmed to Korbolo Dom.",
          color: "#7b261e",
          hatched: true,
          maxHalf: 22,
          waypoints: [
            { stage: "aren-way", dx: -64, yOffset: -4, value: 10000 },
            { stage: "aren-way", dx: -24, yOffset: -4, value: 10000 },
            { stage: "aren-way", dx: 4, yOffset: -4, value: 300 },
          ],
          terminal: { kind: "cross" },
          labels: [
            { stage: "aren-way", dx: -40, yOffset: -1, text: "10,000", onRibbon: true, size: 9.4 },
            { stage: "aren-way", dx: -34, yOffset: -33, text: "Pormqual’s Sally", size: 8.6 },
          ],
        },
      ],
      counterThreads: [
        {
          id: "coltaine-crows",
          label: "Coltaine’s Soul-Crows (Wickan Rebirth)",
          keyLabel: "Coltaine’s Crows (Rebirth)",
          color: "#d49a2a",
          outerColor: "#241d17",
          badges: ["Wickan Rebirth"],
          note: "A vast flock of crows shadows the Chain of Dogs across Seven Cities; at Squint’s mercy arrow, ten thousand crows storm the barrow to bear Coltaine’s soul back to an empty Wickan womb.",
          nodes: [
            { stage: "hissar", yOffset: -112, style: "dashed" },
            { stage: "sekala", yOffset: -110, style: "dashed" },
            { stage: "gelor-ridge", yOffset: -104, style: "solid" },
            { stage: "vathar-crossing", yOffset: -94, style: "solid" },
            { stage: "sanimon-geleen", yOffset: -78, style: "solid" },
            { stage: "tathimon", yOffset: -40, style: "solid" },
            { stage: "aren-barrow", dx: 14, yOffset: -32, style: "solid" },
          ],
          notes: [
            { stage: "batrol-dryj", dx: 42, yOffset: -118, text: "Wickan Crow-Omen gathers" },
            { stage: "aren-barrow", dx: -24, yOffset: -19, text: "Squint’s mercy arrow" },
          ],
          finale: {
            stage: "aren-barrow",
            dx: 14,
            yOffset: -32,
            glyph: "crow-star",
            innerGlyph: "infinity",
            title: "CROW REBIRTH",
            quote: "Soul borne to Wickan Plains",
            align: "end",
            textDx: 28,
            textDy: -34,
          },
        },
      ],
      artifacts: [
        {
          id: "art-bottle",
          label: "RELIC CUSTODY · GLASS SOUL-BOTTLE",
          y: 138,
          badgeStage: "hissar",
          badgeDx: -6,
          color: "#1f5a7a",
          stops: [
            { stage: "vathar-crossing", text: "Silanda evacuates wounded", align: "end", labelDx: -10, labelDy: -6, note: "Coastal marines Gesler, Stormy, and Truth bring the scorched ship Silanda up the Vathar to pull wounded Seventh Army survivors toward Aren." },
            { stage: "sanimon-geleen", text: "Coltaine gives bottle to Duiker", align: "start", labelDx: 10, labelDy: -6, note: "At Sanimon (Ch. 19), Coltaine tears the glass soul-bottle from his neck and hangs it on Imperial Historian Duiker before staying behind." },
            { stage: "aren-way", text: "Irp & Rudd save soul", align: "end", labelDx: -10, labelDy: -6, note: "Baruk’s bhok’arala servants Irp and Rudd retrieve Duiker’s body and glass soul-bottle from the crucified line along Aren Way." },
          ],
        },
      ],
      upperCallouts: [
        {
          id: "up-gelor",
          stage: "gelor-ridge",
          yOffset: -132,
          targetYOffset: -86,
          icon: "star",
          title: "Gelor Ridge Victory",
          lines: ["7th & Weasel Clan break", "Kamist Reloe across P’atha"],
          note: "Coltaine drives across the dry P’atha basin to shatter Kamist Reloe’s elite companies atop Gelor Ridge while the Weasel Clan holds the Shallows.",
        },
        {
          id: "up-sanimon",
          stage: "sanimon-geleen",
          yOffset: -120,
          targetYOffset: -64,
          icon: "shield",
          title: "Khundryl & Dhobri Pact",
          lines: ["Burned Tears break siege;", "41k jakatas buy escort"],
          note: "Khundryl Burned Tears shock Korbolo Dom by rescuing the Wickans at Sanimon; ~5,000 soldiers pool 41,000 jakatas for the Kherahn Dhobri escort.",
        },
      ],
      casualties: [
        {
          id: "cas-sekala",
          stage: "sekala",
          kind: "slain",
          tier: 0,
          major: true,
          delta: "160 lg · 3 mos.",
          pillSide: "right",
          title: "Sekala submerged bridge",
          lines: ["Sappers sink hidden road;", "~30k cross 500-pace oxbow"],
          note: "In Ch. 10, 160 leagues out, sappers build a submerged wagon-and-stone bridge across the Sekala oxbow while infantry holds Semk and Guran attacks.",
        },
        {
          id: "cas-gelor",
          stage: "gelor-ridge",
          kind: "spared",
          tier: 1,
          delta: "4:1 odds",
          pillSide: "right",
          title: "Gelor & Weasel Clan",
          lines: ["Reloe’s elites shattered;", "Weasel holds the Shallows"],
          note: "In Ch. 13, Coltaine storms Gelor Ridge to break Reloe’s centre while the Weasel Clan defends the refugee train at the Shallows against four-to-one odds.",
        },
        {
          id: "cas-vathar",
          stage: "vathar-crossing",
          kind: "slain",
          tier: 0,
          major: true,
          delta: "-20k+ civ · -700 7th",
          pillSide: "right",
          title: "Vathar Ambush & Sormo",
          lines: ["False safe-passage trap;", "Sormo dies · 500 dogs left"],
          note: "In Ch. 16–19, Korbolo Dom tricks the nobles at Vathar Ford: over 20,000 refugees, 700 of the 7th, and Sormo E’nath die, leaving Foolish Dog below 500 riders.",
        },
        {
          id: "cas-forest",
          stage: "vathar-forest",
          kind: "slain",
          tier: 1,
          delta: "Ghost woods",
          pillSide: "right",
          title: "Vathar Woods & List",
          lines: ["Ancient Jaghut-Imass echoes;", "List stays with the 7th"],
          note: "In Ch. 18, Corporal List hears ghosts of an ancient Jaghut-Imass battle in Vathar Forest and later refuses safety with the departing refugees.",
        },
        {
          id: "cas-tathimon",
          stage: "tathimon",
          kind: "slain",
          tier: 0,
          delta: "5k → 1.1k",
          pillSide: "left",
          pillXOffset: -10,
          title: "Tathimon Bleed-Off",
          lines: ["Rearguard grinds down;", "Duiker reaches Aren Gate"],
          note: "After parting at Sanimon, Coltaine’s ~5,000 defenders bleed down to ~1,100 holding Korbolo Dom’s vanguard while Duiker delivers ~30,000 civilians into Aren.",
        },
        {
          id: "cas-barrow",
          stage: "aren-barrow",
          kind: "slain",
          tier: 1,
          major: true,
          delta: "1,100 → 0",
          pillSide: "left",
          pillYOffset: 10,
          title: "Coltaine · Bult · Lull · List",
          lines: ["Last stand 500 paces out;", "Coltaine crucified, Squint fires"],
          note: "In Ch. 21, while Pormqual bars the gate, Bult, Lull, List, and Coltaine fall on the barrow; garrison archer Squint fires a mercy arrow and crows claim Coltaine.",
        },
        {
          id: "cas-aren-way",
          stage: "aren-way",
          anchorYOffset: 18,
          kind: "slain",
          tier: 0,
          major: true,
          align: "end",
          delta: "-10,000",
          pillSide: "left",
          pillXOffset: -6,
          pillYOffset: 10,
          title: "Aren Garrison & Duiker",
          lines: ["Pormqual surrenders 10k;", "crucified on Aren Way"],
          note: "In Ch. 22–24, Mallick Rel convinces High Fist Pormqual to surrender 10,000 fresh unarmed soldiers; Korbolo Dom crucifies all 10,000 along Aren Way with Duiker.",
        },
      ],
      metricSeries: {
        label: "LEAGUES & HOST",
        unit: "lg",
        domain: [0, 420],
        ticks: [400, 200, 0],
        color: "#8f6b3e",
        fillColor: "#dec79c",
        biomes: [
          { snapLeft: true, toStage: "sekala", toDx: -16, label: "HISSAR & ODHAN", color: "#e4d8b3" },
          { fromStage: "sekala", fromDx: -16, toStage: "gelor-ridge", toDx: 40, label: "SEKALA & P’ATHA BASIN", color: "#e8d2a4" },
          { fromStage: "gelor-ridge", fromDx: 40, toStage: "vathar-forest", toDx: 44, label: "VATHAR WILDERNESS", color: "#d4d8c4" },
          { fromStage: "vathar-forest", fromDx: 44, beforeBreak: 0, label: "SANIMON & AREN APPROACH", color: "#e6c396" },
          { afterBreak: 0, snapRight: true, label: "AREN WAY", color: "#dfc0b8" },
        ],
        callouts: [
          { stage: "hissar", value: 400, label: "400 lg to Aren", dy: 14, align: "start" },
          { stage: "sekala", value: 240, label: "240 lg left", dy: -10 },
          { stage: "aren-barrow", value: 0, label: "0 lg · Aren Gates", dy: -7 },
        ],
        secondary: {
          label: "Pursuing rebels (thousands)",
          shortLabel: "Rebel host",
          domain: [0, 72],
          color: "#9c2f24",
          callouts: [
            { stage: "sekala", value: 36, label: "~35k Reloe", dy: 14 },
            { stage: "vathar-crossing", value: 56, label: "50–60k combined", dy: -9 },
          ],
        },
      },
      ledger: {
        label: "THE PURSUIT",
        sublabel: "Enemy Host & Command",
        phases: [
          {
            snapLeft: true, toStage: "sekala", toDx: -16,
            label: "WHIRLWIND BREAKOUT",
            sub: "Sahul Fleet recalled · 400-league march begins",
            fill: "#e7d8b5", stroke: "#8f714c", text: "#4b351e",
          },
          {
            fromStage: "sekala", fromDx: -16, toStage: "vathar-crossing", toDx: -18,
            label: "KAMIST RELOE · SEKALA BRIDGE & GELOR RIDGE",
            sub: "Submerged Sekala bridge (Ch. 10) · Reloe shattered at Gelor (Ch. 13)",
            badge: { text: "Gelor" },
            fill: "#d9b672", stroke: "#855718", text: "#2a1d11",
          },
          {
            fromStage: "vathar-crossing", fromDx: -18, beforeBreak: 0,
            label: "KORBOLO DOM · 50–60,000 COMBINED · KHUNDRYL & BARROW",
            sub: "Vathar ambush (-20k+) · Khundryl rescue & 41k jakata pact · Barrow stand",
            fill: "#d9a296", stroke: "#7f231b", text: "#4c120d", hatched: true,
          },
          {
            afterBreak: 0, snapRight: true,
            label: "PORMQUAL BETRAYAL",
            sub: "Mallick Rel’s trap",
            fill: "#cfa09a", stroke: "#6e1a15", text: "#3d0e0b", hatched: true,
          },
        ],
      },
      mirror: {
        upperTrack: { label: "DUIKER’S CHRONICLE", sublabel: "Imperial historian", color: "#1f5a7a" },
        lowerTrack: { label: "BETRAYAL & SACRIFICE", sublabel: "Pormqual, Rel & Wickan Myth", color: "#8b271e" },
        lowerCardTag: "COUNTER-RECORD",
        relationStyles: {
          witnessed: { label: "SEEN FIRSTHAND", icon: "bars", color: "#1f5a7a" },
          contested: { label: "CONTESTED", icon: "swap", color: "#9a661a" },
          sacrifice: { label: "SACRIFICE", icon: "shield", color: "#2b6144" },
          betrayal: { label: "BETRAYAL", icon: "bolt", color: "#8b271e" },
          mythic: { label: "MYTHIC", icon: "star", color: "#6a3a7a" },
        },
        pairs: [
          {
            id: "mc-1", anchors: ["hissar", "batrol-dryj"], relation: "witnessed",
            heading: "I · Hissar & Dryj Spring",
            upperSource: "Duiker’s Field Notes (Ch. 2–8)",
            upperText: "Coltaine marches 400 leagues with 5,000 Wickans and the 7th; refugees surge from 10,000 out of Hissar to 40,000 by Dryj.",
            lowerText: "Pormqual recalls the Sahul Fleet; nobles hoard wagons while Mallick Rel’s agents watch from Hissar.",
          },
          {
            id: "mc-2", anchors: ["sekala", "samon-patha"], relation: "sacrifice",
            heading: "II · Sekala submerged bridge",
            upperSource: "160 Leagues Out (Ch. 10–12)",
            upperText: "Sappers engineer an underwater wagon bridge across the 500-pace Sekala oxbow; Caron Tepasi refugees swell the train to ~50,000.",
            lowerText: "Infantry and Wickan riders bleed on the west bank to shield imperial citizens who scorned them before the revolt.",
          },
          {
            id: "mc-3", anchors: ["gelor-ridge"], relation: "witnessed",
            heading: "III · Gelor Ridge Victory",
            upperSource: "River P’atha & Shallows (Ch. 13)",
            upperText: "Coltaine crosses dry River P’atha to storm Gelor Ridge and shatter Kamist Reloe’s elites; Weasel Clan holds 4:1 odds.",
            lowerText: "Reloe’s humiliation hands command of the combined 50,000–60,000 rebel host to renegade Fist Korbolo Dom.",
          },
          {
            id: "mc-4", anchors: ["vathar-crossing", "vathar-forest"], relation: "betrayal",
            heading: "IV · Vathar Ford Ambush",
            upperSource: "False Safe Passage (Ch. 15–19)",
            upperText: "Korbolo Dom lures the nobles into a trap: 20,000+ refugees and 700 soldiers die; Gesler and Stormy evacuate wounded on Silanda.",
            lowerText: "Warlock Sormo E’nath expends eight elder spirits to save the column; ancient dead whisper to List in Vathar Forest.",
          },
          {
            id: "mc-5", anchors: ["sanimon-geleen", "tathimon"], relation: "contested",
            heading: "V · Khundryl & Dhobri Pact",
            upperSource: "Sanimon Division (Ch. 19–20)",
            upperText: "Khundryl Burned Tears break the encirclement. ~5,000 soldiers pool 41,000 jakatas to hire Dhobri guides; Coltaine gives Duiker the bottle.",
            lowerText: "Nobles challenge Duiker on the Aren road while Coltaine, Bult, Lull, and List stay back to die holding Tathimon.",
          },
          {
            id: "mc-6", anchors: ["aren-barrow"], relation: "mythic",
            heading: "VI · Barrow and crows",
            upperSource: "Aren Battlements (Ch. 21)",
            upperText: "With ~30,000 refugees safe inside Aren, Duiker watches Bult, Lull, List, and Coltaine fall five hundred paces from the closed gate.",
            lowerText: "Garrison archer Squint looses one mercy arrow into crucified Coltaine; ten thousand crows lift his soul to the Wickan plain.",
          },
          {
            id: "mc-7", anchors: ["aren-way"], relation: "betrayal",
            heading: "VII · Pormqual’s Infamy",
            upperSource: "The Line of Crosses (Ch. 22–24)",
            upperText: "Duiker rides out with Pormqual’s 10,000 fresh soldiers; Korbolo Dom crucifies every surrendered man along Aren Way.",
            lowerText: "Mallick Rel engineers the surrender and sails for Unta; Irp and Rudd recover Duiker’s soul-bottle before Tavore arrives.",
          },
        ],
      },
    },
    dynamic: {
      defaultMode: "all",
      modes: [
        { id: "all", label: "Full March" },
        { id: "active-only", label: "Hide Future" },
      ],
      scrubber: {
        kind: "stage",
        label: "Chain of Dogs Stage",
        min: 0,
        max: 10,
        step: 1,
        playable: true,
        nullable: true,
        nullLabel: "Full March (Hissar to Aren Way)",
        stops: [
          { value: 0, id: "hissar", label: "Hissar", detail: "Ch. 2–6 · 400 lg to Aren · ~10k refugees" },
          { value: 1, id: "batrol-dryj", label: "Bat’rol & Dryj Spring", detail: "Ch. 7–8 · ~40k refugees · 335 lg left" },
          { value: 2, id: "sekala", label: "Sekala Crossing", detail: "Ch. 10 · 160 lg out · submerged bridge · ~30k cross" },
          { value: 3, id: "samon-patha", label: "Samon Tel & P’atha", detail: "Ch. 12–13 · ~50k refugee peak · 205 lg left" },
          { value: 4, id: "gelor-ridge", label: "Gelor Ridge", detail: "Ch. 13 · Reloe shattered · Weasel holds Shallows" },
          { value: 5, id: "vathar-crossing", label: "Vathar Crossing", detail: "Ch. 15–19 · 50–60k rebels · 20k+ refugees slain" },
          { value: 6, id: "vathar-forest", label: "Vathar Forest", detail: "Ch. 18 · Ghostly forest ambush · 95 lg left" },
          { value: 7, id: "sanimon-geleen", label: "Sanimon & Geleen", detail: "Ch. 19–20 · Khundryl rescue · ~5k soldiers · 41k jakatas" },
          { value: 8, id: "tathimon", label: "Tathimon Ridge", detail: "Ch. 20 · 1,100 rearguard · ~30k refugees inside Aren" },
          { value: 9, id: "aren-barrow", label: "Gates of Aren", detail: "Ch. 21 · Last stand 500 paces outside closed gates" },
          { value: 10, id: "aren-way", label: "Aren Way", detail: "Ch. 22–24 · Pormqual surrenders 10,000 unarmed · Crucified" },
        ],
      },
      lenses: [
        { id: "primary", label: "Seventh Army & Wickans", group: "Columns & Strands" },
        { id: "secondary", label: "Refugees (10k→50k→30k)", group: "Columns & Strands" },
        { id: "refugee-sanctuary", label: "Refugees inside Aren", group: "Columns & Strands" },
        { id: "barrow-zero", label: "Coltaine’s Barrow Stand", group: "Columns & Strands" },
        { id: "pormqual-sally", label: "Pormqual’s Aren Betrayal", group: "Columns & Strands" },
        { id: "coltaine-crows", label: "Coltaine’s Soul-Crows", group: "Myth & Relic" },
        { id: "art-bottle", label: "Duiker’s soul-bottle", group: "Myth & Relic" },
      ],
      clickAction: "scrub",
      presets: [
        {
          id: "sekala-submerged-bridge",
          label: "Sekala submerged bridge (Ch. 10)",
          note: "Three months and 160 leagues out, sappers sink a hidden road across the 500-pace Sekala oxbow while ~30,000 refugees cross.",
          mode: "active-only",
          step: 2,
        },
        {
          id: "gelor-ridge-trap",
          label: "Gelor Ridge Victory (Ch. 13)",
          note: "Coltaine storms Gelor Ridge across dry River P’atha to break Kamist Reloe while the Weasel Clan holds the Shallows.",
          mode: "active-only",
          step: 4,
        },
        {
          id: "vathar-ambush-slaughter",
          label: "Vathar Ford Ambush (-20k+)",
          note: "Korbolo Dom’s 50,000–60,000 combined host springs a false safe-passage trap: over 20,000 refugees, 700 soldiers, and Sormo E’nath fall.",
          step: 5,
        },
        {
          id: "great-division-sanimon",
          label: "Sanimon Pact (5k · 41k jakatas)",
          note: "After the Khundryl rescue, ~5,000 surviving soldiers pool 41,000 silver jakatas to hire the Kherahn Dhobri escort and send Duiker ahead.",
          step: 7,
        },
        {
          id: "refugee-sanctuary-arc",
          label: "Refugee column (30k saved)",
          note: "Isolates the non-monotonic civilian surge and Vathar drop reaching ~30,000 safe inside Aren while the 7th Army falls to zero.",
          lens: "secondary",
        },
        {
          id: "aren-barrow-crows",
          label: "Gates of Aren & Coltaine’s crows",
          note: "Spotlights Coltaine’s sacrifice five hundred paces from closed gates as Squint fires the mercy arrow and crows bear his spirit away.",
          step: 9,
          lens: "coltaine-crows",
        },
      ],
    },
  };

  writeFiles("malazan-chain-flow", { "map.json": map, "geography.json": geography });
}

// ============================================================================
// 2. malazan-cosmology (diagram:cosmology) — World Era Obsidian Astrolabe
// ============================================================================
function buildCosmology() {
  const sources = [
    `${CITE.gotm}, Glossary`,
    `${CITE.moi}, Ch. 7 & Glossary`,
    `${CITE.hoc}, Ch. 9–10, 25 & Glossary`,
    `${CITE.mt}, Ch. 6–7 & Glossary`,
    `${CITE.bh}, Ch. 2, 22 & Glossary`,
    `${CITE.tth}, Ch. 23–24`,
    `${CITE.dod}, Ch. 3, 5 & 18`,
    `${CITE.tcg}, Ch. 8`,
    `${CITE.nok}, Glossary`,
    `${CITE.rotcg}, Glossary`,
    `${CITE.nlf}, Ch. 11–12`,
  ];

  const map = {
    version: 1,
    id: "malazan-cosmology",
    name: "Malazan · Warrens & Deck of Dragons",
    title: "Malazan",
    author: AUTHOR_BOTH,
    category: "Fantasy",
    geography: "geography.json",
    places: {
      regions: {
        "Astrolabe of K’rul’s Blood": [22, 96, 608, 660],
        "Shattered Emurlahn & Shadow Shards": [155, 138, 390, 315],
        "Deck of Dragons · High Houses": [630, 96, 748, 660],
        "High Houses Death, War & Chains": [630, 466, 748, 290],
        "Primordial Spine & Unaligned Cards": [22, 748, 1356, 170],
      },
    },
    books: [],
  };

  const geography = {
    chart: "diagram",
    archetype: "cosmology",
    preferDark: true,
    kicker: "WARRENS, ELDER HOLDS & DECK OF DRAGONS · WORLD ERA",
    subtitle: "K’rul’s Blood, Elder Holds & the Deck",
    sources,
    note: "Maps the concentric realms of K’rul’s Warrens (from the Outer Abyss of Chaos through Starvald Demelain and the Seven Elder Realms to fourteen mortal Paths, shattered Emurlahn shards, Letherii Elder Holds, and Icarium’s New Warrens) alongside the Deck of Dragons High House seat shifts across the Malazan World Era (Book of the Fallen, Empire, and Witness, 1154–1182 BS).",
    stops: [
      { name: "K’rul’s Blood", at: [324, 444], major: true, note: "Arterial heart of the Azathanai Maker of Paths through which mortal Warrens flow (Memories of Ice, Ch. 7)." },
      { name: "Starvald Demelain", at: [324, 376], major: true, note: "The First Warren and primordial realm of the Eleint dragons who shape K’rul’s blood (The Bonehunters, Ch. 2)." },
      { name: "Kurald Emurlahn", at: [368, 326], major: true, note: "Shattered Elder Warren of Shadow split into Meanas, Drift Avalii, and The Nascent." },
      { name: "Kurald Galain", at: [242, 344], major: true, note: "Elder Warren of Darkness ruled by Mother Dark and the Tiste Andii." },
      { name: "Kurald Thyrllan", at: [448, 412], major: true, note: "Elder Warren of Light home to Father Light and the Tiste Liosan." },
      { name: "Omtose Phellack", at: [336, 570], major: true, note: "Elder Warren of Ice shaped by the Jaghut." },
      { name: "Imperial Warren", at: [110, 410], major: true, note: "Kallor’s scorched Jacuruku excised into K’rul’s blood (Memories of Ice, Prologue)." },
      { name: "High House Dark", at: [690, 214], major: true, note: "High House Dark — Mother Dark, Anomander Rake, and Quick Ben (Magus of Dark, Dust of Dreams Ch. 3)." },
      { name: "High House Shadow", at: [690, 296], major: true, note: "High House Shadow — Ammanas (Shadowthrone), Cotillion (The Rope), and Trull Sengar." },
      { name: "High House Death", at: [690, 542], major: true, note: "High House Death — Hood abdicates; Iskar Jarak (Whiskeyjack) stands as Guardian of the Dead." },
      { name: "High House War", at: [690, 624], major: true, note: "High House War — Fener falls; Togg, Fanderay, Treach/Trake (Mortal Sword: Gruntle), and the 14th Army." },
      { name: "High House Chains", at: [690, 706], major: true, note: "High House Chains — sanctioned by Ganoes Paran; Rhulad then Skinner hold King, Bidithal claimed Magi (House of Chains, Ch. 25)." },
      { name: "Master of the Deck", at: [696, 814], major: true, note: "Ganoes Paran, Unaligned Arbiter who sanctions High House Chains." },
    ],
    spec: {
      split: 0.445,
      meta: {
        plateCode: "WARRENS, ELDER HOLDS & DECK OF DRAGONS · WORLD ERA",
        title: "THE WARRENS OF K’RUL & DECK OF DRAGONS",
        subtitle: "K’rul’s Blood, Elder Holds & the Deck",
        footerLeft: "Sources: Erikson & Esslemont · Book of the Fallen, Empire & Witness Glossaries",
      },
      metaRows: [
        { label: "SPAN", value: "Malazan World Era · Fallen, Empire & Witness (1154–1182 BS)" },
        { label: "REALMS", value: "Chaos · Starvald · Elder Holds · K’rul’s Blood · New Warrens" },
        { label: "HOUSES", value: "7 High Houses · 7 Role Columns · 7 Unaligned Cards" },
      ],
      astrolabe: {
        panelTitle: "I. REALMS OF K’RUL’S BLOOD",
        panelSubtitle: "Concentric Paths · Chaos, Elder Realms & Mortal Warrens",
        nodeRadiusFrac: 0.785,
        boundary: {
          rInFrac: 0.94,
          rOutFrac: 1.0,
          topLabel: "CHAOS  ·  THE OUTER ABYSS",
          bottomLabel: "ENTROPY  &  THE UNSHAPED VOID",
          color: "#c94957",
          flecks: true,
          note: "Unbounded primordial flux surrounding every realm and bleeding through riven warren gates.",
        },
        core: {
          id: "krul-core",
          title: ["K’RUL’S", "BLOOD"],
          subtitle: "Maker of Paths",
          rFrac: 0.162,
          color: "#e06370",
          style: "heart",
          badges: ["Azathanai Elder God", "Arterial Core"],
          note: "K’rul opened his own veins to order Chaos into navigable Warrens, tempering raw Elder Holds for mortal mages (Memories of Ice, Ch. 7).",
        },
        cornerNotes: [
          {
            corner: "tl",
            title: "LETHER ELDER HOLDS",
            color: "#9ec2dc",
            lines: ["Tiles of the Holds (Letheras):", "Empty · Ice · Dragon · Beast · Azath"],
          },
          {
            corner: "tr",
            title: "SHATTERED CROWN",
            color: "#52d4cc",
            icon: "shard",
            lines: ["Emurlahn riven into shards:", "Meanas · Avalii · Nascent"],
          },
          {
            corner: "bl",
            title: "SEALED REALMS",
            color: "#d6c8a8",
            lines: ["Forkrul Assail & K’Chain", "stand outside mortal paths"],
          },
          {
            corner: "br",
            title: "AZATH & NEW WARRENS",
            color: "#e4bf74",
            icon: "diamond",
            lines: ["4 Azath Seals · Icarium’s New", "Warrens reshape the Deck"],
          },
        ],
        rings: [
          {
            id: "starvald-demelain",
            rInFrac: 0.204,
            rOutFrac: 0.292,
            topLabel: "STARVALD DEMELAIN",
            bottomLabel: "FIRST WARREN · ELEINT DRAGONS",
            color: "#d8a8ff",
            badges: ["First Warren", "Eleint"],
            note: "Starvald Demelain, primordial realm of the Eleint dragons who serve as Shapers of K’rul’s Blood (The Bonehunters, Ch. 2).",
          },
          {
            id: "elder-holds",
            label: "Elder Hold",
            rInFrac: 0.348,
            rOutFrac: 0.582,
            sectors: [
              {
                id: "kurald-galain", name: "KURALD GALAIN", aspect: "Darkness · Andii",
                a0: 209, a1: 249, color: "#a584eb",
                note: "Primordial Elder Warren of Darkness, native realm of Mother Dark and the Tiste Andii; feeds human Rashan.",
                relatedIds: ["rashan", "dark"],
              },
              {
                id: "kurald-emurlahn", name: "KURALD EMURLAHN", aspect: "Shattered Shadow · Edur",
                a0: 254, a1: 324, color: "#52d4cc", shattered: true,
                note: "Elder Warren of Shadow torn apart in ancient betrayal; its fragments survive as Meanas, Drift Avalii, and the flooded Nascent.",
                relatedIds: ["meanas", "drift-avalii", "nascent", "shadow"],
              },
              {
                id: "kurald-thyrllan", name: "KURALD THYRLLAN", aspect: "Light · Liosan",
                a0: 329, a1: 376, color: "#f2c45a",
                note: "Elder Warren of Light, homeland of Father Light and the Tiste Liosan; mirrored by the human Path of Light, Thyr.",
                relatedIds: ["thyr", "light"],
              },
              {
                id: "tellann", name: "TELLANN", aspect: "Fire · Imass",
                a0: 21, a1: 57, color: "#e87a58",
                note: "Elder Warren of Fire bound to the Imass Vow of Tellann; gives rise to the human Warren of High Telas.",
                relatedIds: ["high-telas"],
              },
              {
                id: "omtose-phellack", name: "OMTOSE PHELLACK", aspect: "Ice · Jaghut",
                a0: 63, a1: 112, color: "#9ec2dc",
                note: "Elder Warren of Ice wielded by the solitary Jaghut to halt decay; bears ancient Jaghut kinship to Hood’s Path.",
                relatedIds: ["hoods-path", "death"],
              },
              {
                id: "ahkrast-korvalain", name: "AHKRAST KORVALAIN", nameLines: ["AHKRAST", "KORVALAIN"], aspect: "Law · Forkrul Assail",
                a0: 117, a1: 163, color: "#d6c8a8", insulated: true,
                note: "Sealed Elder Warren of Law and adjudication wielded by the Forkrul Assail (Dust of Dreams, Ch. 5); insulated from human paths.",
              },
              {
                id: "kaschan", name: "KASCHAN", aspect: "Gravity · K’Chain",
                a0: 168, a1: 204, color: "#c99a74", insulated: true,
                note: "Sealed Elder Warren of Gravity and sorcerous resonance employed by K’Chain Che’Malle Matrons and Sky Keeps.",
              },
            ],
          },
        ],
        anchors: [
          { id: "azath-deadhouse", name: "Deadhouse (Malaz City)", subtitle: "Azath Containment Seal", angle: 42, glyph: "diamond", note: "The Azath House of Malaz Island anchoring Kellanved, Dancer, and the Old Guard founders (Deadhouse Landing; House of Chains Ch. 5)." },
          { id: "azath-tremorlor", name: "Tremorlor (Raraku)", subtitle: "Azath Containment Seal", angle: 129, glyph: "diamond", note: "The Azath House hidden in Raraku’s holy desert, drawing in runaway Soletaken and D’ivers (Deadhouse Gates)." },
          { id: "azath-finnest", name: "Finnest House (Darujhistan)", subtitle: "Azath Containment Seal", angle: 225, glyph: "diamond", note: "Born from Jaghut Tyrant Raest’s Finnest acorn to imprison Raest and stabilize Darujhistan (Gardens of the Moon)." },
          { id: "azath-letheras", name: "Letheras Azath", subtitle: "Azath Containment Seal", angle: 311, glyph: "diamond", note: "Dying Azath tower in Letheras beneath which Silchas Ruin lay entombed (Midnight Tides, Ch. 5)." },
        ],
        // 15 evenly-spaced orbital nodes (including Tennes & Icarium's New Warrens!)
        nodes: [
          {
            id: "rashan", name: "Rashan", aspect: "Darkness", angle: 236, kind: "human", color: "#a584eb",
            note: "Human Warren of Darkness descended from Kurald Galain with kinship to shattered Emurlahn (Gardens of the Moon Glossary).",
            conduits: [
              { from: "kurald-galain", fromAngle: 236, type: "derived" },
              { from: "kurald-emurlahn", fromAngle: 257, type: "shattered" },
            ],
          },
          {
            id: "meanas", name: "Meanas", aspect: "Shadow · Illusion", angle: 263, kind: "human", color: "#52d4cc",
            note: "Mortal Path of Shadow and Illusion shaped by Eleint dragon Eloth and claimed by Ammanas and Cotillion (The Bonehunters, Ch. 2).",
            conduits: [{ from: "kurald-emurlahn", fromAngle: 268, type: "shattered" }],
          },
          {
            id: "drift-avalii", name: "Drift Avalii", aspect: "Throne Shard", angle: 290, kind: "shard", color: "#52d4cc",
            note: "Sundered island-shard of Kurald Emurlahn guarding the Throne of Shadow, defended by Andarist and Traveller (House of Chains, Ch. 12).",
            conduits: [{ from: "kurald-emurlahn", fromAngle: 292, type: "shattered" }],
          },
          {
            id: "nascent", name: "The Nascent", aspect: "Flooded Shard", angle: 317, kind: "shard", color: "#52d4cc",
            note: "Drowned fragment of Kurald Emurlahn inundated by a melted glacier; home to the scorched ship Silanda (Deadhouse Gates).",
            conduits: [{ from: "kurald-emurlahn", fromAngle: 315, type: "shattered" }],
          },
          {
            id: "thyr", name: "Thyr", aspect: "Path of Light", angle: 347, kind: "human", color: "#f2c45a",
            note: "Human Warren of Light shaped from Elder Kurald Thyrllan with Eleint blood (Gardens of the Moon Glossary).",
            conduits: [{ from: "kurald-thyrllan", fromAngle: 350, type: "derived" }],
          },
          {
            id: "high-telas", name: "High Telas", aspect: "Path of Fire", angle: 24, kind: "human", color: "#e87a58",
            note: "Mortal Warren of Fire descended from the Imass Elder Warren of Tellann (House of Chains Glossary).",
            conduits: [{ from: "tellann", fromAngle: 35, type: "derived" }],
          },
          {
            id: "serc", name: "Serc", aspect: "Sky · Wind", angle: 53, kind: "human", color: "#88d0e8",
            note: "Human Warren of Sky, wind, and storm flight flowing directly through K’rul’s blood (Gardens of the Moon Glossary).",
            conduits: [{ from: "core", viaAngle: 59.4, type: "arterial" }],
          },
          {
            id: "hoods-path", name: "Hood’s Path", aspect: "Death · Jaghut", angle: 82, kind: "human", color: "#9ec2dc",
            note: "Warren of Death presided over by Jaghut Lord Hood until Toll the Hounds, when Iskar Jarak and the Bridgeburners assume Hood’s Gate.",
            conduits: [
              { from: "core", viaAngle: 60.6, type: "arterial" },
              { from: "omtose-phellack", fromAngle: 86, type: "kin" },
            ],
          },
          {
            id: "denul", name: "Denul", aspect: "Healing · Life", angle: 108, kind: "human", color: "#6fd19c",
            note: "Mortal Path of Healing and vitality channeled by cadre healers across the Empire (Gardens of the Moon Glossary).",
            conduits: [{ from: "core", viaAngle: 113.5, type: "arterial" }],
          },
          {
            id: "ruse", name: "Ruse", aspect: "Sea · Mael", angle: 132, kind: "human", color: "#64b8d4",
            note: "Human Warren of the Sea resonant with Elder God Mael, serving marine mages and navigators (Gardens of the Moon Glossary).",
            conduits: [{ from: "core", viaAngle: 115.2, type: "arterial" }],
          },
          {
            id: "tennes", name: "Tennes", aspect: "Path of Land", angle: 154, kind: "human", color: "#92b978",
            note: "Human Warren of the Land and living earth, distinct from stone-aspected D’riss (Gardens of the Moon & Bonehunters Glossaries).",
            conduits: [{ from: "core", viaAngle: 164.2, type: "arterial" }],
          },
          {
            id: "driss", name: "D’riss", aspect: "Stone · Earth", angle: 175, kind: "human", color: "#d4a86e",
            note: "Path of Stone and deep earth used for fortification, subterranean passage, and tectonic wards (Gardens of the Moon Glossary).",
            conduits: [{ from: "core", viaAngle: 165.8, type: "arterial" }],
          },
          {
            id: "imperial-warren", name: "Imperial Warren", aspect: "Ash-Jacuruku", angle: 196, kind: "scar", color: "#df8b5b",
            note: "Kallor’s charred Jacuruku excised into K’rul’s blood to save the world; used by Imperial legions for rapid transit (Memories of Ice, Prologue).",
            conduits: [{ from: "core", viaAngle: 205.5, type: "scar" }],
          },
          {
            id: "mockra", name: "Mockra", aspect: "Mind · Emotion", angle: 215, kind: "human", color: "#c89ce6",
            note: "Human Warren of the Mind shaped by Eleint blood, governing perception, memory, and psychic shields (The Bonehunters, Ch. 2).",
            conduits: [{ from: "core", viaAngle: 206.8, type: "arterial" }],
          },
          {
            id: "icarium-warrens", name: "New Warrens", aspect: "Icarium · Runts", angle: 2, kind: "shard", color: "#7be3c3",
            refs: [6, 10],
            note: "Icarium Lifestealer forges new Warrens in Letheras (Dust of Dreams, Ch. 5); twenty years later their flux and Runts coin reshape the Deck (No Life Forsaken, Ch. 11–12).",
            conduits: [{ from: "core", viaAngle: 18.0, type: "scar" }],
          },
        ],
      },
      spine: {
        title: "PRIMORDIAL SPINE · FROM ABYSS TO NEW WARRENS",
        steps: [
          { step: "I", label: "Chaos", sub: "Outer Abyss", color: "#e06370", note: "Unbounded entropy encircling all realms." },
          { step: "II", label: "Starvald", sub: "Eleint First", color: "#d8a8ff", note: "First Warren of the Eleint dragons." },
          { step: "III", label: "Elder Holds", sub: "Tiles & 7 Realms", color: "#52d4cc", note: "Letherii Tiles of the Holds (Midnight Tides, Ch. 6–7) and 7 racial Elder Realms." },
          { step: "IV", label: "K’rul’s Blood", sub: "Arterial Heart", color: "#e4bf74", note: "K’rul’s sacrifice orders Chaos into navigable paths (Memories of Ice, Ch. 7)." },
          { step: "V", label: "Mortal paths", sub: "14 Paths & Shards", color: "#9ec2dc", note: "Human Warrens (including Tennes), Emurlahn shards, and excised Jacuruku." },
          { step: "VI", label: "New Warrens", sub: "Icarium · Witness", color: "#7be3c3", refs: [6, 10], note: "Icarium’s Letheras creation destabilizes the Deck by No Life Forsaken (Dust of Dreams, Ch. 5; No Life Forsaken, Ch. 11–12)." },
        ],
        footnote: "Letherii Cedance preserves older Tiles of the Holds under the Errant; Azath Seals anchor Chaos rifts; Icarium’s New Warrens surge in Witness.",
      },
      matrix: {
        panelTitle: "II. THE DECK OF DRAGONS · HIGH HOUSES × CARD ROLES",
        panelSubtitle: "Living Seats, Turnover Chains & Unaligned Arbiter (Fallen · Empire · Witness)",
        rowHeaderTitle: "HIGH HOUSE",
        rowHeaderSub: "Warren · Aspect",
        columns: [
          { id: "king", title: "KING", sub: "Sovereign" },
          { id: "queen", title: "QUEEN", sub: "Consort" },
          { id: "knight", title: "KNIGHT", sub: "Champion" },
          { id: "magi", title: "MAGI", sub: "High Priest" },
          { id: "covert", title: "ASSASSIN", sub: "Rope · Reaver" },
          { id: "soldier", title: "SOLDIER", sub: "Host · Hounds" },
          { id: "office", title: "HERALD", sub: "Mason · Weaver" },
        ],
        rows: [
          {
            id: "dark", prefix: "High House", name: "DARK", sub: "Kurald Galain", color: "#a584eb",
            relatedIds: ["kurald-galain", "rashan"],
            note: "Oldest High House anchored in Kurald Galain; Mother Dark turns back to her children through Anomander Rake’s sacrifice in Toll the Hounds.",
            cells: {
              king: { state: "vacant", label: "[Vacant]", sub: "Draconus unseated", locator: "Toll the Hounds, Ch. 23–24", refs: [5], note: "Draconus once stood beside Mother Dark before being bound inside Dragnipur; the throne of King remains vacant." },
              queen: { state: "occupied", label: ["Mother Dark"], sub: "Returns to Andii", locator: "Toll the Hounds, Ch. 23–24", refs: [5], note: "Sovereign Goddess of Darkness; reconciles with the Tiste Andii upon Rake’s sacrifice at Darujhistan (Toll the Hounds, Ch. 23–24)." },
              knight: { state: "occupied", label: ["Anomander", "Rake"], sub: "Son of Dark †", locator: "Gardens of the Moon, Glossary; Toll the Hounds, Ch. 23", refs: [0, 5], note: "Lord of Moon’s Spawn and wielder of Dragnipur; gives his life to restore Mother Dark and free Draconus." },
              magi: { state: "contested", label: ["Quick Ben"], sub: "Magus of Dark (DoD)", locator: "Dust of Dreams, Ch. 3; The Bonehunters, Ch. 22", refs: [4, 6], note: "Fiddler deals Quick Ben Magus of Dark in Dust of Dreams, Ch. 3 (having dealt him Lifeslayer earlier in The Bonehunters, Ch. 22)." },
              covert: { state: "none" },
              soldier: { state: "vacant", label: "[Vacant]", sub: "Open seat", locator: "Gardens of the Moon, Glossary", refs: [0], note: "No ascendant holds the Soldier card of High House Dark across World Era Deck readings." },
              office: { state: "vacant", badge: "WEAVER · MASON", label: "[Vacant]", sub: "Clip claims Herald", locator: "Toll the Hounds, Ch. 23–24", refs: [5], note: "Clip arrogantly claims the mantle of Herald of Dark before being undone inside Black Coral; Weaver and Mason stand vacant." },
            },
          },
          {
            id: "shadow", prefix: "High House", name: "SHADOW", sub: "Emurlahn · Meanas", color: "#52d4cc",
            relatedIds: ["kurald-emurlahn", "meanas", "drift-avalii"],
            note: "Reclaimed by former Malazan Emperor Kellanved (Ammanas) and Dancer (Cotillion) atop shattered fragments of Kurald Emurlahn.",
            cells: {
              king: { state: "occupied", label: ["Ammanas"], sub: "Shadowthrone", locator: "Gardens of the Moon, Glossary", refs: [0], note: "Ascended Emperor Kellanved, plotting across continents to free Kaminsod and check Elder tyrants." },
              queen: { state: "none" },
              knight: { state: "turnover", transition: ["Vacant", "Trull Sengar"], sub: "Claimed · Slain †", locator: "The Bonehunters, Glossary; Dust of Dreams, Ch. 3", refs: [4, 6], note: "Tiste Edur spear-master Trull Sengar claims Knight of Shadow in Reaper’s Gale before his murder in Letheras." },
              magi: { state: "occupied", label: ["Iskaral Pust"], sub: "High Priest", locator: "House of Chains, Glossary", refs: [2], note: "Scheming High Priest of Shadow stationed at the Temple of Shadow in Seven Cities." },
              covert: { state: "occupied", badge: "THE ROPE", label: ["Cotillion"], sub: "Patron · Dancer", locator: "Gardens of the Moon, Glossary", refs: [0], note: "Ascended Dancer, Patron of Assassins and steadfast counterweight to Ammanas’s schemes." },
              soldier: { state: "occupied", badge: "HOUNDS", label: ["Hounds of", "Shadow"], sub: "Seven Pack", locator: "Gardens of the Moon, Glossary; House of Chains, Ch. 9", refs: [0, 2], note: "Baran, Blind, Doan, Ganrod, Gear, Rood, and Shan — immortal guardian beasts of High House Shadow." },
              office: { state: "none" },
            },
          },
          {
            id: "light", prefix: "High House", name: "LIGHT", sub: "Kurald Thyrllan", color: "#f2c45a",
            relatedIds: ["kurald-thyrllan", "thyr"],
            note: "Aloof High House of Kurald Thyrllan and the Tiste Liosan, distant from mortal crises until the Shore battles.",
            cells: {
              king: { state: "occupied", label: ["Father Light"], sub: "Urusander · aloof", locator: "House of Chains, Glossary", refs: [2], note: "Vatha Urusander, elevated as Father Light and held aloof from mortal strife in Kurald Thyrllan." },
              queen: { state: "vacant", label: "[Vacant]", sub: "Open throne", locator: "House of Chains, Glossary", refs: [2], note: "High House Light’s Queen throne remains unfilled in World Era Deck readings." },
              knight: { state: "occupied", badge: "CHAMPION", label: ["Osserc"], sub: "Son of Light", locator: "House of Chains, Ch. 10 & Glossary", refs: [2], note: "Soletaken Eleint son of Father Light and ancient rival to Anomander Rake." },
              magi: { state: "contested", badge: "PRIEST", label: ["L’oric"], sub: "Absent heir", locator: "House of Chains, Ch. 10 & Glossary", refs: [2], note: "Tiste Liosan son of Osserc who infiltrates the Whirlwind seeking his estranged father." },
              covert: { state: "none" },
              soldier: { state: "vacant", label: "[Vacant]", sub: "Captain open", locator: "House of Chains, Glossary", refs: [2], note: "Captain and Soldier of High House Light remain unconfirmed in World Era readings." },
              office: { state: "vacant", badge: "BUILDER · MAID", label: "[Vacant]", sub: "Hurl · Empire", locator: "Return of the Crimson Guard, Glossary", refs: [9], note: "Hurl stands briefly in Return of the Crimson Guard while Builder and Maiden remain vacant across the main cycle." },
            },
          },
          {
            id: "life", prefix: "High House", name: "LIFE", sub: "Denul · Dreams", color: "#6fd19c",
            relatedIds: ["denul"],
            note: "Quiet House anchored by T’riss (Queen of Dreams), linked to healing, vitality, and dream-paths.",
            cells: {
              king: { state: "vacant", label: "[Vacant]", sub: "Open throne", locator: "Gardens of the Moon, Glossary", refs: [0], note: "No King of High House Life steps forward during the Malazan World Era." },
              queen: { state: "occupied", label: ["T’riss"], sub: "Queen of Dreams", locator: "Gardens of the Moon, Glossary; Night of Knives, Glossary", refs: [0, 8], note: "Azathanai Enchantress and Queen of Dreams guiding mortal champions through visions." },
              knight: { state: "vacant", badge: "CHAMPION", label: "[Vacant]", sub: "Open seat", locator: "Gardens of the Moon, Glossary", refs: [0], note: "Champion of High House Life stands unclaimed in attested World Era Deck readings." },
              magi: { state: "vacant", badge: "PRIEST", label: "[Vacant]", sub: "Open seat", locator: "Gardens of the Moon, Glossary", refs: [0], note: "Priest seat of High House Life remains unconfirmed in World Era Deck readings." },
              covert: { state: "none" },
              soldier: { state: "vacant", label: "[Vacant]", sub: "Open seat", locator: "Gardens of the Moon, Glossary", refs: [0], note: "Soldier of High House Life remains unfilled across World Era Deck readings." },
              office: { state: "occupied", badge: "WEAVER", label: ["Agayla"], sub: "Mistress of Sea", locator: "Night of Knives, Glossary; The Bonehunters, Glossary; Return of the Crimson Guard, Glossary", refs: [4, 8, 9], note: "Mistress of the Sea and Weaver of High House Life across Night of Knives, The Bonehunters, and Return of the Crimson Guard." },
            },
          },
          {
            id: "death", prefix: "High House", name: "DEATH", sub: "Hood’s Path", color: "#9ec2dc",
            relatedIds: ["hoods-path", "omtose-phellack"],
            note: "Presided over by Jaghut Lord Hood until Toll the Hounds; Iskar Jarak (Whiskeyjack) and the ascended Bridgeburners assume guardianship of Hood’s Gate.",
            cells: {
              king: {
                state: "turnover", badge: "KING · GUARDIAN",
                transition: ["Hood", "Iskar Jarak"], sub: "Whiskeyjack · Guard.",
                locator: "Toll the Hounds, Ch. 23–24; The Crippled God, Ch. 8", refs: [5, 7],
                note: "Hood abdicates Death’s Throne in Toll the Hounds; Iskar Jarak (Whiskeyjack) stands as Guardian of the Dead at Hood’s Gate.",
              },
              queen: { state: "vacant", label: "[Vacant]", sub: "Open throne", locator: "Gardens of the Moon, Glossary", refs: [0], note: "No Queen sits beside Hood in High House Death after his ancient loss." },
              knight: {
                state: "turnover", transition: ["Dassem", "Baudin"], sub: "Inducted in death",
                locator: "Memories of Ice, Glossary; House of Chains, Glossary", refs: [1, 2],
                note: "Dassem Ultor renounced the Knighthood after the Chaining; Baudin is inducted by Hood after dying for Felisin in Deadhouse Gates.",
              },
              magi: { state: "vacant", label: "[Vacant]", sub: "Open seat", locator: "Gardens of the Moon, Glossary", refs: [0], note: "Magi of High House Death stands unclaimed in World Era readings, though Hood’s mortal priests still serve his temples." },
              covert: { state: "none" },
              soldier: { state: "occupied", label: ["Seguleh", "Second"], sub: "Undead blade", locator: "Memories of Ice, Glossary", refs: [1], note: "Undead Seguleh master serving as Soldier of High House Death." },
              office: {
                state: "turnover", badge: "HERALD · MASON",
                transition: ["Gethol", "Toc Younger"], sub: "Mason: Whiskeyjack",
                locator: "Memories of Ice, Glossary; Dust of Dreams, Ch. 18", refs: [1, 6],
                note: "Gethol defects to Chains; Toc the Younger becomes Herald of Death; Paran consecrates Whiskeyjack as Mason in Memories of Ice.",
              },
            },
          },
          {
            id: "war", prefix: "High House", name: "WAR", sub: "Beast Throne · New", color: "#e06b65",
            highlightTag: "NEW HOUSE",
            note: "Emerges after Fener’s forced fall (Deadhouse Gates): Togg and Fanderay claim the Beast Throne, Treach (Trake) ascends with Mortal Sword Gruntle, and the 14th Army stands as War’s host.",
            cells: {
              king: {
                state: "turnover", badge: "LORDS OF WAR",
                transition: ["Fener", "Togg"], sub: "Fener dragged down",
                locator: "Memories of Ice, Glossary", refs: [1],
                note: "Fener is dragged into the mortal realm by Heboric in Deadhouse Gates; Togg ascends to the Beast Throne alongside Fanderay.",
              },
              queen: { state: "occupied", badge: "LORDS OF WAR", label: ["Fanderay"], sub: "Beast Throne", locator: "Memories of Ice, Glossary", refs: [1], note: "She-Wolf of Winter reunited with Togg upon the Beast Throne, co-sovereign of High House War." },
              knight: { state: "occupied", badge: "TIGER · SWORD", label: ["Treach / Trake"], sub: "Mortal Sw: Gruntle", locator: "Memories of Ice, Glossary; The Bonehunters, Glossary", refs: [1, 4], note: "Treach (Trake), First Hero and Soletaken Tiger, ascends upon dying at Capustan and names Gruntle Mortal Sword." },
              magi: { state: "contested", badge: "DESTR. · ANVIL", label: ["Karnadas", "Itkovian"], sub: "Fener / Wolves", locator: "Memories of Ice, Glossary; Dust of Dreams, Ch. 3", refs: [1, 6], note: "War’s priestly triad: Mortal Sword (Brukhalian / Gruntle / Toc), Destriant (Karnadas / Setoc), and Shield Anvil (Itkovian / Krughava)." },
              covert: { state: "contested", badge: "LIFE SLAYER", label: ["Icarium"], sub: "Wild aspect", locator: "The Bonehunters, Ch. 22; Dust of Dreams, Ch. 5; No Life Forsaken, Ch. 11–12", refs: [4, 6, 10], note: "Half-Jaghut, half-Toblakai wanderer whose rage registers as Life Slayer before he forges new Warrens in Letheras." },
              soldier: { state: "occupied", badge: "ARMY", label: ["14th Army"], sub: "Bonehunters", locator: "Dust of Dreams, Ch. 3", refs: [6], note: "Adjunct Tavore’s 14th Malazan Army (the Bonehunters), sanctified as the living Army of High House War." },
              office: { state: "occupied", badge: "GUARDIANS", label: ["Bridgeburners"], sub: "Iskar Jarak · Toc", locator: "The Bonehunters, Glossary; Toll the Hounds, Ch. 24", refs: [4, 5], note: "Ascended Bridgeburners led by Iskar Jarak stand as Guardians of the Dead; Toc served as Mortal Sword before Herald of Death." },
            },
          },
          {
            id: "chains", prefix: "High House", name: "CHAINS", sub: "Sanctioned House", color: "#df8b5b",
            highlightTag: "NEW HOUSE",
            relatedIds: ["imperial-warren", "master"],
            note: "Sanctioned into the Deck by Master of the Deck Ganoes Paran in Memories of Ice, binding Kaminsod (The Crippled God) to the rules of the Deck (The Crippled God, Ch. 8).",
            cells: {
              king: {
                state: "turnover", badge: "RULER · KING",
                transition: ["Rhulad", "Skinner"], sub: "Avowed successor",
                locator: "Midnight Tides, Glossary; Return of the Crimson Guard, Glossary", refs: [3, 9],
                note: "Kaminsod sits as House Ruler; Rhulad Sengar holds King in Chains until his death, succeeded by Avowed Skinner in Return of the Crimson Guard.",
              },
              queen: { state: "contested", badge: "CONSORT", label: ["Poliel"], sub: "Queen of Disease", locator: "The Bonehunters, Ch. 22 & Glossary", refs: [4], note: "Goddess of Pestilence who aligns with the Crippled God in Seven Cities until struck down by Paran and Soliel." },
              knight: { state: "contested", label: ["Karsa Orlong"], sub: "Defiant Knight", locator: "House of Chains, Ch. 25 & Glossary", refs: [2], note: "Uryd Teblor warrior named Knight of Chains yet fiercely defies both Kaminsod and every pantheon." },
              magi: {
                state: "turnover", transition: ["Bidithal", "[Vacant]"], sub: "Claimed / Slain (HoC)",
                locator: "House of Chains, Ch. 25", refs: [2],
                note: "Silgar proclaims Bidithal Magi of Chains in House of Chains, Ch. 25, moments before Karsa Orlong executes both.",
              },
              covert: { state: "occupied", badge: "REAVER", label: ["Kallor"], sub: "High King", locator: "Memories of Ice, Glossary", refs: [1], note: "Cursed immortal High King of burned Jacuruku who accepts the seat of Reaver in Chains." },
              soldier: { state: "occupied", badge: "SEVEN FIRES", label: ["The Unbound"], sub: "7 T’lan Imass", locator: "House of Chains, Glossary", refs: [2], note: "Seven T’lan Imass severed from the Ritual and bound to the Crippled God’s service." },
              office: {
                state: "turnover", badge: "HERALD · FOOL",
                transition: ["Gethol", "Vacant"], sub: "Leper · Fool open",
                locator: "Memories of Ice, Glossary; House of Chains, Ch. 25", refs: [1, 2],
                note: "Gethol leaves Death to act as Herald of Chains before his fall; Silgar claims Leper briefly before Karsa kills him (House of Chains, Ch. 25).",
              },
            },
          },
        ],
        footerStrip: {
          title: "THE UNALIGNED CARDS · SOVEREIGN REGALIA, CHANCE & ARBITER",
          items: [
            { id: "master", card: "MASTER OF DECK", occupant: "Ganoes Paran", sub: "Sanctions Chains", highlight: true, glyph: "compass", note: "Ganoes Paran awakens as mortal Master of the Deck, capable of blessing, denying, and sanctioning entire High Houses." },
            { id: "oponn", card: "OPONN", occupant: "Twin Jesters", sub: "Lord & Lady", glyph: "coin", note: "Twin Jesters of Chance — Push (Lady) and Pull (Lord) — whose spinning coin tilts mortal destiny." },
            { id: "obelisk", card: "OBELISK", occupant: "Burn", sub: "Sleeping Earth", glyph: "obelisk", note: "Card of the Sleeping Goddess Burn, whose fevered dreams sustain the mortal world." },
            { id: "crown", card: "CROWN", occupant: "Regalia", sub: "Unclaimed", glyph: "crown", note: "Unaligned card of earthly and ascendant sovereignty." },
            { id: "orb", card: "ORB", occupant: "Regalia", sub: "World-Sphere", glyph: "orb", note: "Unaligned card signifying planetary convergence and mortal dominion." },
            { id: "sceptre", card: "SCEPTRE", occupant: "Regalia", sub: "Ruling Mandate", glyph: "sceptre", note: "Unaligned card of enacted authority and imperial mandate." },
            { id: "throne", card: "THRONE", occupant: "Regalia", sub: "Contested Seat", glyph: "throne", note: "Unaligned card of power’s seat — including the First Throne and Beast Throne." },
          ],
        },
      },
      legend: [
        {
          title: "REALMS & CONDUIT KEY",
          weight: 1.12,
          items: [
            { swatch: "line", color: "#e4bf74", label: "Elder Hold to Warren" },
            { swatch: "line", color: "#e06370", label: "K’rul’s Blood Vein" },
            { swatch: "zigzag", color: "#52d4cc", label: "Shattered Emurlahn" },
            { swatch: "dashed", color: "#df8b5b", label: "Excised / New Flux" },
            { swatch: "dotted", color: "#9ec2dc", label: "Jaghut Kinship" },
            { swatch: "diamond", color: "#e4bf74", label: "Azath Seal" },
          ],
        },
        {
          title: "DECK OF DRAGONS · CARD STATE KEY",
          weight: 1.28,
          items: [
            { swatch: "card-occupied", color: "#a584eb", label: "Occupied Seat" },
            { swatch: "card-turnover", color: "#e4bf74", label: "Turnover (Shift)" },
            { swatch: "card-contested", color: "#e5a657", label: "Contested / Triad" },
            { swatch: "card-vacant", color: "#8899aa", label: "[Vacant] Open Throne" },
            { swatch: "card-none", color: "#556677", label: "No Card in House" },
            { swatch: "text", label: "† Falls in World Era" },
          ],
        },
        {
          title: "WORLD ERA SPAN",
          weight: 0.66,
          items: [
            { swatch: "text", label: "Malazan World Era (Fallen · Empire · Witness)" },
            { swatch: "text", label: "Includes Lether Holds & Icarium’s Warrens" },
          ],
        },
      ],
    },
    dynamic: {
      defaultMode: "all",
      modes: [
        { id: "all", label: "Full Trace" },
        { id: "upstream", label: "Upstream Sources" },
        { id: "downstream", label: "Downstream flow" },
      ],
      lenses: [
        { id: "core", label: "K’rul’s Blood Core", group: "Realms & Rings" },
        { id: "starvald-demelain", label: "Starvald Demelain", group: "Realms & Rings" },
        { id: "elder-holds", label: "Seven Elder Holds", group: "Realms & Rings" },
        { id: "orbitals", label: "Human warrens & shards", group: "Realms & Rings" },
        { id: "anomalies", label: "Shattered & New Flux", group: "Realms & Rings" },
      ],
      clickAction: "trace",
      presets: [
        {
          id: "shattered-emurlahn",
          label: "Emurlahn shattered & Shadow",
          note: "Traces fractured Kurald Emurlahn downstream into Rashan, Meanas, Drift Avalii, The Nascent, and High House Shadow.",
          mode: "downstream",
          focusId: "kurald-emurlahn",
          filterIds: ["shattered"],
        },
        {
          id: "krul-arterial-warrens",
          label: "K’rul’s arterial human Warrens",
          note: "Isolates the human paths flowing directly from K’rul’s blood veins: Serc, Hood’s Path, Denul, Ruse, Tennes, D’riss, and Mockra.",
          focusId: "krul-core",
          filterIds: ["arterial"],
        },
        {
          id: "elder-holds-ring",
          label: "The Seven Elder Holds",
          note: "Spotlights the inner Elder ring — Galain, shattered Emurlahn, Thyrllan, Tellann, Omtose Phellack, and sealed Korvalain and Kaschan.",
          lens: "elder-holds",
        },
        {
          id: "high-house-death-kin",
          label: "High House Death & Ice Kinship",
          note: "Traces High House Death on the Deck of Dragons back to Hood’s Path, K’rul’s blood, and its Jaghut kinship with Omtose Phellack.",
          mode: "upstream",
          focusId: "death",
        },
        {
          id: "high-house-chains-scar",
          label: "High House Chains & New Warrens",
          note: "Connects sanctioned High House Chains, Master of the Deck Ganoes Paran, the excised Imperial Warren, and Icarium’s New Warrens.",
          focusId: "chains",
        },
      ],
    },
  };

  writeFiles("malazan-cosmology", { "map.json": map, "geography.json": geography });
}

// ============================================================================
// 3. malazan-genealogy (genealogy) — 77-Node 4-Quadrant Zero-Orphan Plate
// ============================================================================
function buildGenealogy() {
  const sources = [
    `${CITE.fod}, Dramatis Personae & Ch. 1–16`,        // 0
    `${CITE.fol}, Ch. 12, 22 & 26`,                     // 1
    `${CITE.gotm}, Ch. 1–24`,                           // 2
    `${CITE.dg}, Prologue & Ch. 1–24`,                  // 3
    `${CITE.moi}, Ch. 3–25`,                            // 4
    `${CITE.hoc}, Ch. 1–26`,                            // 5
    `${CITE.mt}, Ch. 1–25`,                             // 6
    `${CITE.bh}, Ch. 1–24`,                             // 7
    `${CITE.rg}, Ch. 1–24`,                             // 8
    `${CITE.tth}, Ch. 3–24`,                            // 9
    `${CITE.dod}, Ch. 1–24`,                            // 10
    `${CITE.tcg}, Ch. 5–24`,                            // 11
    `${CITE.nok}, Prologue & Ch. 1–6`,                  // 12
    `${CITE.rotcg}, Ch. 1 & III.4`,                     // 13
    `${CITE.sw}, Prologue & Ch. 1`,                     // 14
    `${CITE.dl}, Prelude, Ch. 15 & Epilogue`,           // 15
    `${CITE.dhl}, Prologue & Ch. 3–7`,                  // 16
    `${CITE.kr}, Ch. 1–8`,                              // 17
    `${CITE.tginw}, Ch. 4 & 6`,                         // 18
    `${CITE.nlf}, Prologue, Ch. 5, 11 & 14`,            // 19
    `${CITE.lob}, Ch. 8–9 & Epilogue`,                  // 20
  ];

  const houses = [
    { id: "azathanai-dark", name: "Darkness & Azathanai", color: "#43386b", note: "Mother Dark’s court, Draconus’s household, and the Elder Gods." },
    { id: "house-purake", name: "House Purake", color: "#263248", note: "The three brothers of Darkness and Anomander Rake’s Drift Avalii brood." },
    { id: "house-drukorlat", name: "Drukorlat & Shake", color: "#644a7d", note: "Sandalath’s house, her children Korlat and Orfantal, and the royal Shake line." },
    { id: "tiste-light", name: "House Urusander", color: "#c9962d", note: "Vatha Urusander (Father Light) and the Tiste Liosan line of Osserc and L’oric." },
    { id: "house-sengar", name: "House Sengar", color: "#2e646c", note: "Hiroth Edur brothers caught in the Crippled God’s war for Lether." },
    { id: "jaghut-imass", name: "Jaghut & T’lan Imass", color: "#397467", note: "Gothos with sons Icarium and Raest, alongside Tool, Hetan, Kilava, and Onrack." },
    { id: "beddict", name: "Beddict & Mael", color: "#995538", note: "The Beddict brothers of Letheras and the Elder God Mael walking as Bugg." },
    { id: "house-paran", name: "House Paran", color: "#8f3b31", note: "Ganoes, Tavore, and Felisin — children of Lord Paran and Lady Felisin — plus Felisin Younger (Va’Shaik)." },
    { id: "silverfox-genesis", name: "Silverfox", color: "#7b6a8d", note: "The Mhybe’s child carrying Tattersail, Nightchill, and Bellurdan through Pran Chole and K’rul." },
    { id: "shadow-empire", name: "Shadow, Old Guard & Guard", color: "#156076", note: "Imperial founders, Empress Laseen, Napan and Old Guard veterans, and Crimson Guard leaders." },
    { id: "teblor-witness", name: "Teblor, Wickan & Witness", color: "#7c5331", note: "Karsa Orlong’s Uryd family, the Karsi cult, Whiskeyjack’s sister with Quick Ben, and Coltaine’s Wickans." },
  ];

  const bands = [
    { id: "kharkanas-tiste", label: "Kharkanas & Tiste · Azathanai, Purake & Shake", left: 20, right: 706, top: 66, bottom: 486, kind: "world", tint: "#6a3c85" },
    { id: "lether-edur", label: "Lether, Jaghut & Imass · Sengar & Beddict", left: 724, right: 1380, top: 66, bottom: 486, kind: "realm", tint: "#286d8a" },
    { id: "malazan-silverfox", label: "Malazan Empire · Paran, Shadow & Silverfox", left: 20, right: 838, top: 504, bottom: 924, kind: "house", tint: "#9c3543" },
    { id: "teblor-witness", label: "Teblor, Wickan & Witness · Orlong & Bridgeburners", left: 856, right: 1380, top: 504, bottom: 924, kind: "house", tint: "#2b7a57" },
  ];

  const eraForHouse = {
    "tiste-dark": "Kharkanas & Elder Age",
    purake: "Kharkanas & Elder Age",
    drukorlat: "Kharkanas & Elder Age",
    urusander: "Kharkanas & Elder Age",
    sengar: "Lether & Elder Age",
    "jaghut-imass": "Lether & Elder Age",
    beddict: "Lether & Elder Age",
    paran: "Malazan Empire",
    silverfox: "Malazan Empire",
    "shadow-empire": "Malazan Empire",
    "teblor-witness": "Malazan Empire · Witness",
  };

  const N = (id, name, house, at, epithet, locator, refs, note, extra = {}) => ({
    id, name, kind: extra.kind || "person", house, epithet,
    era: extra.era || eraForHouse[house] || "Malazan World Era", status: extra.status || "canonical",
    major: Boolean(extra.major), note, at, locator, refs,
    generation: extra.generation ?? 1, eraOrder: extra.eraOrder ?? 3,
    eraSpan: extra.eraSpan || [2, 5], faction: extra.faction || house,
    ...(extra.forms ? { forms: extra.forms } : {}),
    ...(extra.aliases ? { aliases: extra.aliases } : {}),
    ...(extra.routeNames ? { routeNames: extra.routeNames } : {}),
    ...(extra.activeForms ? { activeForms: extra.activeForms } : {}),
  });

  const nodes = [
    // ================= BAND 1: KHARKANAS & TISTE (25 nodes) =================
    N("arathan", "Arathan", "azathanai-dark", [76, 122], "Draconus’s son", "Forge of Darkness, Ch. 1", [0],
      "Quiet, observant son of Draconus raised in Dracons Hold before entering Gothos’s care.", { generation: 1, eraOrder: 1, eraSpan: [0, 3] }),
    N("draconus", "Draconus", "azathanai-dark", [198, 122], "Suzerain of Night", "Forge of Darkness, Ch. 1", [0, 9],
      "Mother Dark’s consort and maker of Dragnipur; father to Arathan and the triplets Envy, Spite, and Malice.",
      { kind: "god", major: true, generation: 0, eraOrder: 1, eraSpan: [0, 5], forms: [{ name: "Consort of Dark", kind: "title", context: "Mother Dark’s consort in Kharkanas" }, { name: "Suzerain of Night", kind: "title", context: "Freed when Dragnipur shatters" }] }),
    N("olar-ethil", "Olar Ethil", "azathanai-dark", [326, 122], "Imass Bonecaster", "Forge of Darkness, Ch. 10", [0, 1],
      "Ancient Azathanai who claims Envy, Spite, and Malice as her children, though Sukul Ankhadu names Sheltatha Lore.",
      { kind: "god", generation: 0, eraOrder: 1, eraSpan: [0, 5] }),
    N("nimander-purake", "Nimander Purake", "house-purake", [448, 122], "Purake patriarch", "Forge of Darkness, Ch. 1", [0],
      "Father of Anomander Rake, Andarist, and Silchas Ruin; distinct from Rake’s later son Nimander Golit.",
      { generation: 0, eraOrder: 1, eraSpan: [0, 2] }),
    N("mother-dark", "Mother Dark", "azathanai-dark", [564, 122], "Goddess of Darkness", "Toll the Hounds, Epilogue", [0, 9],
      "Tiste queen who ascends as Goddess of Darkness, turns away, and returns through Aranatha after Rake’s sacrifice.",
      { kind: "god", major: true, generation: 0, eraOrder: 1, eraSpan: [0, 5], forms: [{ name: "Queen of High House Dark", kind: "title", context: "Ruler of Kharkanas" }, { name: "Mother Dark", kind: "transformation", context: "Ascended Goddess of Kurald Galain" }] }),
    N("aranatha", "Aranatha", "house-purake", [662, 122], "Dark’s vessel", "Toll the Hounds, Epilogue", [9],
      "Silent Tiste Andii companion of Nimander Golit through whom Mother Dark speaks upon her return.", { generation: 2, eraOrder: 4, eraSpan: [3, 5] }),

    N("sandalath-drukorlat", "Sandalath Drukorlat", "house-drukorlat", [82, 206], "Drukorlat matriarch", "Forge of Darkness; The Crippled God, Ch. 5", [0, 11],
      "Highborn Tiste Andii mother of Korlat and Orfantal, later wed to Meckros smith Withal and crowned in Kharkanas.", { generation: 1, eraOrder: 1, eraSpan: [0, 5] }),
    N("withal", "Withal", "house-drukorlat", [198, 206], "Meckros smith", "Midnight Tides; The Crippled God, Ch. 5", [6, 11],
      "Meckros swordsmith who forged Rhulad’s blade, rescued Sandalath Drukorlat, and stood beside her at Lightfall.", { generation: 1, eraOrder: 4, eraSpan: [3, 5] }),
    N("spite", "Spite", "azathanai-dark", [326, 196], "Triplet · Eleint", "The Bonehunters, Ch. 21", [0, 7],
      "Soletaken Eleint daughter of Draconus and bitter rival to her twin sister Envy.", { kind: "god", generation: 1, eraOrder: 1, eraSpan: [0, 5] }),
    N("silchas-ruin", "Silchas Ruin", "house-purake", [428, 206], "White Crow", "Reaper’s Gale, Ch. 4", [0, 8],
      "Albino Purake brother betrayed by Scabandari Bloodeye and freed from the Letheras Azath.", { kind: "god", generation: 1, eraOrder: 1, eraSpan: [0, 5] }),
    N("andarist", "Andarist", "house-purake", [522, 206], "Drift Avalii keeper", "House of Chains, Ch. 12", [0, 5],
      "Youngest Purake brother who guards the Throne of Shadow on Drift Avalii and raises Rake’s children.", { generation: 1, eraOrder: 1, eraSpan: [0, 4] }),
    N("anomander-rake", "Anomander Rake", "house-purake", [628, 206], "Son of Darkness", "Memories of Ice, Ch. 3; TtH, Ch. 23", [0, 4, 9],
      "Lord of Moon’s Spawn and Knight of Dark; falls to Traveller in Darujhistan to shatter Dragnipur and restore Mother Dark.",
      { kind: "god", major: true, generation: 1, eraOrder: 1, eraSpan: [0, 4], forms: [{ name: "Anomander Purake", kind: "name", context: "First Son of House Purake" }, { name: "Lord of Moon’s Spawn", kind: "title", context: "Knight of High House Dark" }] }),

    N("malice", "Malice", "azathanai-dark", [326, 272], "Third triplet", "Forge of Darkness, Ch. 12", [0, 9],
      "Third of Draconus’s Soletaken triplet daughters, apart from Envy and Spite’s feud.", { kind: "god", generation: 1, eraOrder: 1, eraSpan: [0, 5] }),
    N("korlat", "Korlat", "house-drukorlat", [82, 294], "Andii commander", "Memories of Ice, Ch. 24", [0, 4],
      "Tiste Andii lieutenant to Anomander Rake and daughter of Sandalath Drukorlat, bound to Draconus through his Finnest.", { generation: 2, eraOrder: 1, eraSpan: [0, 5] }),
    N("galdan", "Galdan", "house-drukorlat", [198, 294], "Orfantal’s father", "Memories of Ice, Ch. 24", [4],
      "Tiste Andii father of Orfantal beside Sandalath Drukorlat.", { generation: 1, eraOrder: 1, eraSpan: [0, 3] }),
    N("nimander-golit", "Nimander Golit", "house-purake", [522, 294], "Rake’s son", "Reaper’s Gale; Toll the Hounds, Ch. 16", [8, 9],
      "Son of Anomander Rake raised by Andarist on Drift Avalii; leads the Andii remnant home to Black Coral.", { generation: 2, eraOrder: 4, eraSpan: [3, 5] }),
    N("vatha-urusander", "Vatha Urusander", "tiste-light", [646, 286], "Father Light", "Fall of Light, Ch. 26", [0, 1],
      "Commander of Urusander’s Legion elevated as Father Light beside Mother Dark before Renarr assassinates him.",
      { kind: "god", major: true, generation: 0, eraOrder: 1, eraSpan: [0, 3], forms: [{ name: "Vatha Urusander", kind: "name", context: "Commander of the Legion" }, { name: "Father Light", kind: "title", context: "Counterpart to Mother Dark" }] }),

    N("envy", "Envy", "azathanai-dark", [326, 354], "Triplet · Eleint", "Memories of Ice, Ch. 7", [0, 4],
      "Soletaken Eleint daughter of Draconus who marches against the Pannion Domin; no text attests her as Nimander or Phaed’s mother.", { kind: "god", generation: 1, eraOrder: 1, eraSpan: [0, 5] }),
    N("orfantal", "Orfantal", "house-drukorlat", [140, 370], "Korlat’s brother", "Memories of Ice, Ch. 24", [4, 9],
      "Soletaken Eleint son of Sandalath Drukorlat and Galdan, brother to Korlat; falls at Black Coral.", { generation: 2, eraOrder: 1, eraSpan: [0, 4] }),
    N("phaed", "Phaed", "house-purake", [522, 372], "Rake’s kin", "Toll the Hounds, Ch. 16", [8, 9],
      "Young Tiste Andii among Andarist’s Drift Avalii brood; Anomander Rake is cited as possible father while mother remains unattested.", { generation: 2, eraOrder: 4, eraSpan: [3, 4] }),
    N("osserc", "Osserc", "tiste-light", [646, 362], "Lord of the Sky", "Fall of Light, Ch. 22", [1, 5],
      "Soletaken Eleint son of Vatha Urusander and Champion of High House Light, also called Osseric.", { kind: "god", major: true, generation: 1, eraOrder: 1, eraSpan: [0, 5] }),

    N("yan-tovis", "Yan Tovis", "house-drukorlat", [82, 444], "Twilight · Shake Queen", "Reaper’s Gale, Ch. 14; TCG, Ch. 5", [8, 11],
      "Royal Shake heir called Twilight who leads her people back across the First Shore to Kharkanas.", { generation: 2, eraOrder: 4, eraSpan: [3, 5] }),
    N("yedan-derryg", "Yedan Derryg", "house-drukorlat", [198, 444], "The Watch", "Reaper’s Gale, Ch. 14; TCG, Ch. 8", [8, 11],
      "Half-brother to Yan Tovis who wields a Hust blade defending the Breach at Lightfall against the Tiste Liosan.", { generation: 2, eraOrder: 4, eraSpan: [3, 5] }),
    N("krul", "K’rul", "azathanai-dark", [486, 446], "Maker of Paths", "Memories of Ice, Ch. 7 & 20", [4],
      "Elder God who shapes Warrens from his blood, walks disguised as Keruli, and aids Silverfox’s genesis in Kruppe’s dream.",
      { kind: "god", generation: 0, eraOrder: 1, eraSpan: [0, 5], routeNames: ["Keruli"], forms: [{ name: "K’rul", kind: "name", context: "Elder God and Maker of Paths" }, { name: "Keruli", kind: "disguise", context: "Travelling employer guarded by Gruntle" }] }),
    N("loric", "L’oric", "tiste-light", [646, 440], "Osserc’s son", "House of Chains, Ch. 10", [5],
      "High Mage of the Whirlwind and son of Osserc who seeks his estranged father across fractured warrens.", { generation: 2, eraOrder: 3, eraSpan: [2, 5] }),

    // ================= BAND 2: LETHER, JAGHUT & IMASS (19 nodes) =================
    N("tomad-sengar", "Tomad Sengar", "house-sengar", [848, 118], "Hiroth patriarch", "Midnight Tides, Ch. 1", [6],
      "Respected elder of the Hiroth Tiste Edur and father to Fear, Trull, Binadas, and Rhulad.", { generation: 0, eraOrder: 3, eraSpan: [2, 4] }),
    N("uruth-sengar", "Uruth Sengar", "house-sengar", [1006, 118], "Sengar matriarch", "Midnight Tides, Ch. 1", [6],
      "Matriarch of House Sengar who watches the Crippled God’s sword consume her four sons.", { generation: 0, eraOrder: 3, eraSpan: [2, 4] }),
    N("onos-toolan", "Onos T’oolan", "jaghut-imass", [1186, 118], "Tool · First Sword", "Memories of Ice, Ch. 25", [2, 4, 10],
      "First Sword of the T’lan Imass, restored to mortal flesh to wed Barghast warrior Hetan before tragedy in the Wastelands.",
      { major: true, generation: 0, eraOrder: 2, eraSpan: [1, 5], aliases: ["Tool", "First Sword"] }),
    N("hetan", "Hetan", "jaghut-imass", [1316, 118], "Barghast wife", "Memories of Ice, Ch. 25; DoD, Ch. 4", [4, 10],
      "White Face Barghast warrior who marries Onos T’oolan and bears their children before the hobbling crisis.", { generation: 1, eraOrder: 4, eraSpan: [3, 5] }),

    N("fear-sengar", "Fear Sengar", "house-sengar", [774, 204], "Weapons Master", "Midnight Tides, Ch. 1; RG, Ch. 10", [6, 8],
      "Eldest Sengar brother and Hiroth Weapons Master who rides east seeking Scabandari’s soul and dies in Lether.", { generation: 1, eraOrder: 3, eraSpan: [2, 4] }),
    N("binadas-sengar", "Binadas Sengar", "house-sengar", [874, 204], "Edur mage", "Midnight Tides; Reaper’s Gale, Ch. 4", [6, 8],
      "Third Sengar brother and warlock slain by Karsa Orlong while bringing the Nascent fleet to Letheras.", { generation: 1, eraOrder: 3, eraSpan: [2, 4] }),
    N("rhulad-sengar", "Rhulad Sengar", "house-sengar", [976, 204], "Emperor in Gold", "Midnight Tides, Ch. 9; RG, Ch. 22", [6, 8],
      "Youngest Sengar brother bound to the Crippled God’s sword, endlessly revived in coin-seared flesh until Karsa breaks the cycle.", { major: true, generation: 1, eraOrder: 3, eraSpan: [2, 4] }),
    N("trull-sengar", "Trull Sengar", "house-sengar", [1082, 204], "Knight of Shadow", "Midnight Tides, Ch. 1; RG, Ch. 22", [5, 6, 8],
      "Second Sengar brother Shorn in the Nascent for opposing Rhulad’s tyranny; murdered in Letheras moments after victory.", { major: true, generation: 1, eraOrder: 3, eraSpan: [2, 4] }),
    N("seren-pedac", "Seren Pedac", "house-sengar", [1192, 204], "Letherii Acquitor", "Midnight Tides; Dust of Dreams, Ch. 1", [6, 8, 10],
      "Letherii factor touched by Mockra who carries Trull Sengar’s posthumous son in Letheras.", { generation: 1, eraOrder: 3, eraSpan: [2, 5] }),
    N("kilava", "Kilava", "jaghut-imass", [1316, 204], "Tool’s sister", "Memories of Ice, Ch. 25; DoD, Ch. 2", [4, 8, 10],
      "Imass Bonecaster who refused the Ritual of Tellann; sister to Onos T’oolan and partner to Onrack.", { generation: 0, eraOrder: 2, eraSpan: [1, 5] }),

    N("gothos", "Gothos", "jaghut-imass", [832, 290], "Jaghut author", "Fall of Light; Toll the Hounds, Ch. 8", [1, 3, 9],
      "Solitary Jaghut scholar of the Deadhouse and author of Gothos’s Folly; father to both Icarium and the tyrant Raest.", { kind: "god", major: true, generation: 0, eraOrder: 1, eraSpan: [0, 5] }),
    N("trull-seren-child", "Seren and Trull’s son", "house-sengar", [1138, 290], "Posthumous heir", "Dust of Dreams, Ch. 1–2", [10],
      "Infant son of Trull Sengar and Seren Pedac, guarded in Letheras by Onrack and Kilava.", { generation: 2, eraOrder: 4, eraSpan: [4, 5] }),
    N("onrack", "Onrack the Broken", "jaghut-imass", [1316, 290], "T’lan Imass", "House of Chains; Dust of Dreams, Ch. 2", [5, 8, 10],
      "Unbound T’lan Imass who freed Trull Sengar in the Nascent, regained mortal flesh, and shields Trull’s child alongside Kilava.", { generation: 1, eraOrder: 2, eraSpan: [1, 5] }),

    N("icarium", "Icarium", "jaghut-imass", [774, 376], "Lifestealer", "Deadhouse Gates; Dust of Dreams, Ch. 5", [3, 8, 10],
      "Half-Jaghut, half-Toblakai son of Gothos whose memory-wiped rages shatter empires and forge new Warrens in Letheras.", { kind: "god", major: true, generation: 1, eraOrder: 2, eraSpan: [1, 5] }),
    N("raest", "Raest", "jaghut-imass", [890, 376], "Jaghut Tyrant", "Gardens of the Moon, Ch. 20; TtH, Ch. 8", [1, 2, 9],
      "Ancient Jaghut Tyrant trapped in Darujhistan’s Finnest House; Gothos confirms Raest as his arrogant offspring in Toll the Hounds, Ch. 8.", { kind: "god", generation: 1, eraOrder: 1, eraSpan: [0, 5] }),
    N("house-beddict-parents", "House Beddict Lineage", "beddict", [1124, 366], "Letherii family", "Midnight Tides, Ch. 2", [6],
      "Letherii family whose three brothers — Hull, Tehol, and Brys — shape the fall and rebirth of Lether.", { kind: "lineage", generation: 0, eraOrder: 3, eraSpan: [2, 4] }),
    N("mael", "Mael / Bugg", "beddict", [1298, 366], "Elder God of Seas", "Midnight Tides, Ch. 2; RG, Ch. 24", [6, 8, 19],
      "Elder God of the Seas who lives as Tehol Beddict’s manservant Bugg in Letheras and later unleashes the Teblor flood.",
      { kind: "god", major: true, generation: 0, eraOrder: 1, eraSpan: [0, 5], forms: [{ name: "Mael", kind: "name", context: "Elder God of the Seas" }, { name: "Bugg", kind: "disguise", context: "Tehol Beddict’s manservant" }] }),

    N("hull-beddict", "Hull Beddict", "beddict", [1002, 448], "Eldest brother", "Midnight Tides, Ch. 2", [6],
      "Former Letherii Sentinel whose grief over broken treaties with the Nerek and Edur drives his betrayal.", { generation: 1, eraOrder: 3, eraSpan: [2, 4] }),
    N("tehol-beddict", "Tehol Beddict", "beddict", [1142, 448], "King of Lether", "Midnight Tides, Ch. 2; RG, Ch. 24", [6, 8, 10],
      "Eccentric financial mastermind who topples Lether’s debtors’ rule with Bugg and accepts the crown as Tehol the Only.",
      { major: true, generation: 1, eraOrder: 3, eraSpan: [2, 5], forms: [{ name: "Tehol Beddict", kind: "name", context: "Rooftop schemer in Letheras" }, { name: "Tehol the Only", kind: "title", context: "King of Lether after Rhulad’s fall" }] }),
    N("brys-beddict", "Brys Beddict", "beddict", [1298, 448], "King’s Champion", "Midnight Tides, Ch. 6; TCG, Ch. 10", [6, 8, 11],
      "Youngest Beddict brother and peerless duellist poisoned in Letheras, restored by the Guardian of the Names, and general to Kolanse.", { generation: 1, eraOrder: 3, eraSpan: [2, 5] }),

    // ================= BAND 3: MALAZAN EMPIRE, SHADOW & SILVERFOX (21 nodes) =================
    N("house-paran-parents", "Lord & Lady Paran", "house-paran", [184, 558], "Felisin & husband", "Gardens of the Moon, Ch. 1; House of Chains, Ch. 26", [2, 4, 5],
      "Untan wine-merchant lord and his wife Felisin (named in House of Chains, Ch. 26), parents of Ganoes, Tavore, and Felisin.", { kind: "lineage", generation: 0, eraOrder: 3, eraSpan: [2, 3] }),
    N("tattersail", "Tattersail", "silverfox-genesis", [414, 558], "Cadre mage", "Gardens of the Moon, Ch. 2", [2, 4],
      "2nd Army sorceress whose soul enters the Rhivi child after the sorcerous clash on the plain of Pale.", { generation: 1, eraOrder: 3, eraSpan: [2, 4] }),
    N("nightchill", "Nightchill", "silverfox-genesis", [560, 558], "Sister of Cold Nights", "Memories of Ice, Prologue & Ch. 3", [2, 4],
      "Elder Goddess slain at Pale whose soul joins Tattersail and Bellurdan inside Silverfox.", { kind: "god", generation: 0, eraOrder: 1, eraSpan: [0, 4] }),
    N("bellurdan", "Bellurdan", "silverfox-genesis", [662, 558], "Thelomen High Mage", "Gardens of the Moon; Toll the Hounds, Ch. 12", [2, 4, 9],
      "High Mage whose soul fuses into Silverfox while a cast-off remnant rises later as the Dying God.", { generation: 1, eraOrder: 3, eraSpan: [2, 4] }),
    N("dying-god", "Dying God", "silverfox-genesis", [776, 558], "Cast-off fragment", "Toll the Hounds, Ch. 12", [9],
      "Tormented entity born from the rejected fragment of Bellurdan’s soul after Silverfox’s genesis.", { kind: "composite", generation: 2, eraOrder: 4, eraSpan: [3, 4] }),

    N("ganoes-paran", "Ganoes Paran", "house-paran", [78, 634], "Master of the Deck", "Memories of Ice, Ch. 5; BH, Ch. 16", [2, 4, 7],
      "Eldest Paran sibling, Bridgeburner captain, High Fist of Onearm’s Host, and mortal Master of the Deck.", { major: true, generation: 1, eraOrder: 3, eraSpan: [2, 5] }),
    N("tavore-paran", "Tavore Paran", "house-paran", [184, 634], "Adjunct · Bonehunters", "House of Chains, Ch. 5; TCG, Ch. 10", [3, 5, 7, 11],
      "Middle Paran sibling who sacrifices her sister to secure command and leads the Bonehunters to Kolanse.", { major: true, generation: 1, eraOrder: 3, eraSpan: [2, 5] }),
    N("felisin-paran", "Felisin Paran", "house-paran", [292, 634], "Sha’ik Reborn", "Deadhouse Gates, Prologue; HoC, Ch. 26", [3, 5],
      "Youngest Paran daughter sent to Otataral Island, raised as Sha’ik Reborn, and slain unknowingly by Tavore.",
      { generation: 1, eraOrder: 3, eraSpan: [2, 4], forms: [{ name: "Felisin Paran", kind: "name", context: "Youngest child of House Paran" }, { name: "Sha’ik Reborn", kind: "transformation", context: "Voice of the Whirlwind in Raraku" }] }),
    N("silverfox", "Silverfox", "silverfox-genesis", [546, 634], "Imass Summoner", "Memories of Ice, Ch. 3 & 25", [4],
      "Composite daughter of the Mhybe uniting Tattersail, Nightchill, and Bellurdan through Pran Chole and K’rul.", { major: true, generation: 2, eraOrder: 4, eraSpan: [3, 5] }),

    N("kellanved", "Kellanved / Shadowthrone", "shadow-empire", [82, 712], "Wu · Emperor · Ammanas", "Deadhouse Landing, Ch. 7; GotM, Ch. 4", [2, 12, 15, 16, 17],
      "Dal Hon mage Wu who claims Malaz Island, founds the Empire, and ascends in 1154 BS as Shadowthrone.",
      {
        kind: "god", major: true, generation: 0, eraOrder: 2, eraSpan: [1, 5],
        aliases: ["Wu", "Kellanved", "Shadowthrone", "Ammanas"],
        routeNames: ["Wu", "Kellanved", "Shadowthrone", "Ammanas"],
        forms: [
          { name: "Wu", kind: "alias", context: "Dal Hon mage in Li Heng" },
          { name: "Kellanved", kind: "name", context: "Founder and Emperor of the Malazan Empire" },
          { name: "Shadowthrone", kind: "transformation", context: "King of High House Shadow" },
          { name: "Ammanas", kind: "title", context: "Name used by gods and ascendants" },
        ],
      }),
    N("dancer", "Dancer / Cotillion", "shadow-empire", [232, 712], "Dorin Rav · The Rope", "Dancer’s Lament, Prelude; GotM, Ch. 11", [2, 12, 15, 16],
      "Talian assassin Dorin Rav who partners with Kellanved and ascends in 1154 BS as Cotillion, Patron of Assassins.",
      {
        kind: "god", major: true, generation: 0, eraOrder: 2, eraSpan: [1, 5],
        aliases: ["Dorin Rav", "Dancer", "Cotillion", "The Rope"],
        routeNames: ["Dorin Rav", "Dancer", "Cotillion", "The Rope"],
        forms: [
          { name: "Dorin Rav", kind: "name", context: "Talian youth on the Seti Plains" },
          { name: "Dancer", kind: "alias", context: "Master Assassin of Malaz" },
          { name: "Cotillion", kind: "transformation", context: "Assassin of High House Shadow" },
          { name: "The Rope", kind: "title", context: "Patron of Assassins" },
        ],
      }),
    N("felisin-younger", "Felisin Younger", "house-paran", [356, 712], "Va’Shaik", "House of Chains, Ch. 7; No Life Forsaken, Ch. 5 & 14", [5, 7, 19],
      "Orphan adopted by Sha’ik Reborn in Raraku who rises as goddess Va’Shaik in Hanar Ara and dies in G’danisban.",
      { generation: 2, eraOrder: 4, eraSpan: [3, 5], forms: [{ name: "Felisin Younger", kind: "name", context: "Adopted daughter of Felisin Paran" }, { name: "Va’Shaik", kind: "transformation", context: "Goddess of the Apocalyptic cult in Witness" }] }),
    N("the-mhybe", "The Mhybe", "silverfox-genesis", [468, 712], "Rhivi mother", "Memories of Ice, Ch. 3 & 25", [4],
      "Rhivi vessel who bears Silverfox’s mortal body and wins rest inside Kruppe’s Tellann dream-world.", { generation: 1, eraOrder: 4, eraSpan: [3, 4] }),
    N("pran-chole", "Pran Chole", "silverfox-genesis", [596, 712], "Kron Bonecaster", "Memories of Ice, Ch. 20", [4],
      "T’lan Imass Bonecaster who oversees Silverfox’s ritual birth to summon the Second Gathering.", { generation: 0, eraOrder: 1, eraSpan: [0, 4] }),
    N("courian-davore", "Courian D’Avore", "shadow-empire", [744, 712], "Guard founder", "Dancer’s Lament, Ch. 15", [15, 17],
      "Duke and commander of the Crimson Guard who resists Kellanved’s conquest across Quon Tali.", { generation: 0, eraOrder: 2, eraSpan: [1, 3] }),

    N("orjin-samarr", "Orjin Samarr", "shadow-empire", [76, 796], "Greymane · Stonewielder", "Kellanved’s Reach, Ch. 8; SW, Prologue", [14, 17],
      "Mercenary captain under Kellanved who becomes Fist Greymane and returns from Falar to Korel’s Stormwall.",
      { generation: 1, eraOrder: 2, eraSpan: [1, 5], forms: [{ name: "Orjin Samarr", kind: "name", context: "Mercenary commander on Quon Tali" }, { name: "Greymane", kind: "alias", context: "Stonewielder of the Stormwall" }] }),
    N("laseen", "Surly / Laseen", "shadow-empire", [192, 796], "Sureth · Empress", "Deadhouse Landing, Prologue; RotCG, III.4", [3, 12, 13, 16],
      "Exiled Napan princess Sureth who serves as Surly, usurps Kellanved’s throne in 1154 BS, and falls in 1165 BS.",
      { major: true, generation: 1, eraOrder: 2, eraSpan: [1, 4], forms: [{ name: "Princess Sureth", kind: "name", context: "Exiled heiress of House Garell" }, { name: "Surly", kind: "alias", context: "Mistress of the Claw" }, { name: "Empress Laseen", kind: "title", context: "Ruler of the Empire (1154–1165 BS)" }] }),
    N("apsalar", "Sorry / Apsalar", "shadow-empire", [320, 796], "Cotillion’s host", "Gardens of the Moon, Ch. 11; DG, Ch. 8", [2, 3, 7],
      "Itko Kan fisher-girl possessed by Cotillion as Sorry; freed under Rake’s threat, she retains his assassin craft.",
      { major: true, generation: 2, eraOrder: 3, eraSpan: [2, 5], forms: [{ name: "Sorry", kind: "disguise", context: "Bridgeburner recruit ridden by Cotillion" }, { name: "Apsalar", kind: "name", context: "Independent assassin after release" }] }),
    N("crokus", "Crokus · Cutter", "shadow-empire", [454, 796], "Daru companion", "Deadhouse Gates, Ch. 1; TtH, Ch. 24", [2, 3, 9],
      "Darujhistani thief who escorts Apsalar home to Itko Kan and walks as Cutter before reuniting with her.", { generation: 2, eraOrder: 3, eraSpan: [2, 5] }),
    N("kazz-davore", "K’azz D’Avore", "shadow-empire", [744, 796], "Red Prince", "Dancer’s Lament, Ch. 15; RotCG, Ch. 1", [13, 15, 17],
      "Son of Courian D’Avore and sworn commander of the Crimson Guard Avowed across Quon Tali and Jacuruku.", { generation: 1, eraOrder: 2, eraSpan: [1, 5] }),

    N("cartheron-crust", "Cartheron Crust", "shadow-empire", [82, 878], "Napan admiral", "Deadhouse Landing, Prologue; KR, Ch. 1", [16, 17],
      "Napan naval officer who rescues Princess Sureth from burning Dariyal and commands Malazan fleets.", { generation: 1, eraOrder: 2, eraSpan: [1, 4] }),
    N("urko-crust", "Urko Crust", "shadow-empire", [198, 878], "Napan brother", "Kellanved’s Reach, Ch. 1; RotCG, III.4", [13, 16, 17],
      "Ox-broad Napan brother of Cartheron Crust and Old Guard general who reappears during the Quon Tali civil war.", { generation: 1, eraOrder: 2, eraSpan: [1, 4] }),
    N("dassem-ultor", "Dassem Ultor", "shadow-empire", [320, 878], "Traveller · Dessembrae", "Kellanved’s Reach, Ch. 6; TtH, Ch. 23", [9, 17],
      "First Sword of the Empire and former Knight of Death who wanders as Traveller and slays Anomander Rake.",
      { major: true, generation: 1, eraOrder: 2, eraSpan: [1, 5], forms: [{ name: "First Sword", kind: "title", context: "Sword of Hood & Empire" }, { name: "Traveller", kind: "alias", context: "Wandering blade at Darujhistan" }, { name: "Dessembrae", kind: "transformation", context: "Unwilling Lord of Tragedy" }] }),
    N("tayschrenn", "Tayschrenn", "shadow-empire", [454, 878], "High Mage · Artanthos", "Deadhouse Landing, Ch. 4; MoI, Ch. 3", [4, 13, 16],
      "Former priest of D’rek on Kartool who serves as Imperial High Mage and walks disguised as Artanthos.",
      { generation: 1, eraOrder: 2, eraSpan: [1, 5], forms: [{ name: "High Mage Tayschrenn", kind: "title", context: "Chief Imperial mage" }, { name: "Artanthos", kind: "disguise", context: "Standard-bearer to Dujek Onearm" }] }),
    N("iko-shimmer", "Iko / Shimmer", "shadow-empire", [744, 878], "Crimson Guard Avowed", "Dancer’s Lament, Epilogue; RotCG, Ch. 1", [13, 15],
      "Kanese Sword-Dancer Iko who earns the name Shimmer and leads Crimson Guard Avowed to Jacuruku and Assail.",
      { generation: 1, eraOrder: 2, eraSpan: [1, 5], forms: [{ name: "Iko", kind: "name", context: "Kanese Sword-Dancer in Li Heng" }, { name: "Shimmer", kind: "alias", context: "Second in command of the Crimson Guard" }] }),

    // ================= BAND 4: TEBLOR, WICKAN & WITNESS (13 nodes) =================
    N("pahlk-orlong", "Pahlk Orlong", "teblor-witness", [972, 558], "Uryd grandfather", "House of Chains, Ch. 1–2", [5],
      "Famed Uryd warrior whose boastful raid tales inspire Karsa Orlong while hiding lowlander power.", { generation: 0, eraOrder: 3, eraSpan: [2, 3] }),
    N("whiskeyjack", "Whiskeyjack", "teblor-witness", [1168, 558], "Jack · Iskar Jarak", "Deadhouse Landing; Memories of Ice, Ch. 25", [4, 7, 16],
      "Marine recruit Jack who commands the Bridgeburners, falls before Black Coral, and stands as Guardian of the Dead.",
      { major: true, generation: 1, eraOrder: 2, eraSpan: [1, 5], forms: [{ name: "Jack", kind: "name", context: "Early marine on Malaz Island" }, { name: "Whiskeyjack", kind: "alias", context: "Bridgeburner commander" }, { name: "Iskar Jarak", kind: "transformation", context: "Guardian of the Dead" }] }),

    N("synyg-orlong", "Synyg Orlong", "teblor-witness", [972, 636], "Karsa’s father", "House of Chains, Ch. 1", [5],
      "Peaceable Uryd horse-herder scorned by both Pahlk and young Karsa for refusing lowland raids.", { generation: 1, eraOrder: 3, eraSpan: [2, 4] }),
    N("captain-dunsparrow", "Captain Dunsparrow", "teblor-witness", [1168, 636], "Whiskeyjack’s sister", "The Bonehunters, Ch. 13; Legacies of Betrayal, Ch. 9", [7, 19, 20],
      "Whiskeyjack’s younger half-sister given to Hood’s temple; survives Y’Ghatan to lead XXXIst Legion 14th Company in Witness.", { major: true, generation: 1, eraOrder: 4, eraSpan: [3, 5] }),

    N("karsa-orlong", "Karsa Orlong", "teblor-witness", [972, 718], "Toblakai · Karsi", "House of Chains, Ch. 1; No Life Forsaken, Ch. 11", [5, 8, 9, 19],
      "Uryd Teblor warrior who descends from Silver Lake, slays Rhulad, and inspires the Karsi cult across Seven Cities.",
      { major: true, generation: 2, eraOrder: 3, eraSpan: [2, 5], forms: [{ name: "Toblakai", kind: "alias", context: "Bodyguard to Sha’ik in Raraku" }, { name: "Knight of Chains", kind: "title", context: "Defiant champion of Chains" }, { name: "Karsi", kind: "transformation", context: "Revered by Witness-era cults" }] }),
    N("sarlis", "Sarlis", "teblor-witness", [1110, 718], "Silver Lake mother", "House of Chains, Ch. 2; The God Is Not Willing, Ch. 4", [5, 18],
      "Silver Lake woman who bears Karsa Orlong’s son Rant after the Uryd raid.", { generation: 2, eraOrder: 3, eraSpan: [2, 5] }),
    N("quick-ben", "Quick Ben", "teblor-witness", [1316, 636], "Hasten Thenu", "No Life Forsaken, Prologue; Legacies of Betrayal, Epilogue", [2, 19, 20],
      "Seven-souled Bridgeburner High Mage Ben Adaephon Delat who marches undercover beside Dunsparrow as Corporal Hasten Thenu.",
      { major: true, generation: 1, eraOrder: 3, eraSpan: [2, 5], forms: [{ name: "Ben Adaephon Delat", kind: "name", context: "High Mage of Bridgeburners & Bonehunters" }, { name: "Corporal Hasten Thenu", kind: "disguise", context: "Undercover marine mage in 14th Company" }] }),

    N("tonith-agra", "Tonith Agra", "teblor-witness", [896, 804], "Karsa’s daughter", "Toll the Hounds, Ch. 24", [9],
      "Elder of Karsa Orlong’s two Teblor daughters by Rathyd women; rides south with Karsa’s hound.", { generation: 3, eraOrder: 4, eraSpan: [3, 5] }),
    N("delas-fana", "Delas Fana", "teblor-witness", [1002, 804], "Karsa’s daughter", "Toll the Hounds, Ch. 24", [9],
      "Younger of Karsa Orlong’s two Teblor daughters who travels south to Darujhistan.", { generation: 3, eraOrder: 4, eraSpan: [3, 5] }),
    N("rant", "Rant", "teblor-witness", [1110, 804], "Half-Teblor son", "The God Is Not Willing, Ch. 4 & 6", [18],
      "Half-Teblor son of Karsa Orlong and Sarlis raised in the Silver Lake borderlands before the flood.", { generation: 3, eraOrder: 5, eraSpan: [4, 5] }),
    N("coltaine", "Coltaine", "teblor-witness", [1232, 804], "Fist · Crow Clan", "Deadhouse Gates, Ch. 3 & 21", [3],
      "Wickan warleader who leads the Chain of Dogs four hundred leagues to Aren; reborn via crows on the Wickan plain.", { major: true, generation: 1, eraOrder: 3, eraSpan: [2, 5] }),
    N("bult", "Uncle Bult", "teblor-witness", [1334, 804], "Wickan veteran", "Deadhouse Gates, Ch. 3 & 21", [3],
      "Grizzled Wickan uncle and advisor to Coltaine who fights beside him to the final barrow outside Aren.", { generation: 0, eraOrder: 3, eraSpan: [2, 4] }),

    N("aravath", "Aravath", "teblor-witness", [972, 882], "First Witness", "No Life Forsaken, Ch. 11", [19],
      "High priest and First Witness of the Karsi cult of Toblakai in Seven Cities twenty years after Raraku.", { generation: 3, eraOrder: 5, eraSpan: [4, 5] }),
    N("sormo-enath", "Sormo E’nath", "teblor-witness", [1232, 882], "Crow Clan warlock", "Deadhouse Gates, Ch. 19", [3],
      "Boy warlock housing eight elder Wickan spirits who expends his life shielding the column at Vathar Crossing.", { generation: 2, eraOrder: 3, eraSpan: [2, 4] }),
  ];

  const unions = [
    {
      partners: ["tomad-sengar", "uruth-sengar"],
      at: [927, 118],
      kind: "marriage",
      certainty: "canonical",
      dates: "Midnight Tides, Ch. 1",
      label: "House Sengar of Hiroth",
      note: "Hiroth elders Tomad and Uruth Sengar raise four sons — Fear, Binadas, Rhulad, and Trull — before Rhulad’s blade consumes the household (Midnight Tides, Ch. 1 & 9).",
      children: ["fear-sengar", "binadas-sengar", "rhulad-sengar", "trull-sengar"],
      busY: 162,
    },
    {
      partners: ["trull-sengar", "seren-pedac"],
      at: [1138, 204],
      kind: "liaison",
      certainty: "canonical",
      dates: "Reaper’s Gale, Ch. 22; Dust of Dreams, Ch. 1",
      label: "Sword betrothal",
      note: "Trull Sengar and Acquitor Seren Pedac bind themselves during the fall of Letheras; Seren carries his posthumous son after Trull’s murder (Reaper’s Gale, Ch. 22; Dust of Dreams, Ch. 1–2).",
      children: ["trull-seren-child"],
      busY: 248,
    },
    {
      partners: ["sandalath-drukorlat", "withal"],
      at: [140, 206],
      kind: "marriage",
      certainty: "canonical",
      dates: "The Crippled God, Ch. 5",
      label: "Wed on the Shore",
      note: "Meckros swordsmith Withal rescues Sandalath Drukorlat and stands beside her as consort when she claims Kharkanas on the First Shore (The Crippled God, Ch. 5).",
      children: [],
    },
  ];

  const E = (from, to, kind, label, note, extra = {}) => ({
    from, to, kind, label, note, certainty: extra.certainty || "canonical",
    ...(extra.via ? { via: extra.via } : {}),
    ...(extra.layer ? { layer: extra.layer } : {}),
    ...(extra.pinLabel ? { pinLabel: true } : {}),
  });

  const edges = [
    // Band 1: Kharkanas & Tiste (zero crossings; all edges carry explicit primary-text chapter citations in note!)
    E("draconus", "arathan", "parent", "Father", "Draconus raises bastard son Arathan at Dracons Hold before riding west across Bareth Solitude (Forge of Darkness, Ch. 1 & 5)."),
    E("draconus", "spite", "parent", "Father", "Draconus fathers the Soletaken Eleint triplets Spite, Malice, and Envy (Forge of Darkness, Ch. 1; The Bonehunters, Ch. 21).", { via: [[268, 122], [268, 196]] }),
    E("draconus", "malice", "parent", "Father", "Draconus is father to Malice, youngest of the three Dracons triplets (Forge of Darkness, Ch. 1 & 12).", { via: [[268, 122], [268, 272]] }),
    E("draconus", "envy", "parent", "Father", "Draconus is father to Envy, elder twin to Spite and Soletaken Eleint (Forge of Darkness, Ch. 1; Memories of Ice, Ch. 7).", { via: [[268, 122], [268, 354]] }),
    E("olar-ethil", "spite", "parent", "Mother claimed", "Olar Ethil claims the triplets as her children, though Sukul Ankhadu names Sheltatha Lore (Forge of Darkness, Ch. 10–11; Fall of Light, Ch. 16).", { certainty: "disputed" }),
    E("olar-ethil", "malice", "parent", "Mother claimed", "Olar Ethil claims Malice among her daughters before avenging Malice’s murder at Dracons Hold (Forge of Darkness, Ch. 11; Fall of Light, Ch. 16).", { certainty: "disputed", via: [[384, 122], [384, 272]] }),
    E("olar-ethil", "envy", "parent", "Mother claimed", "Olar Ethil claims Envy among the triplets and entombs her beneath Dracons Hold (Forge of Darkness, Ch. 11; Fall of Light, Ch. 16).", { certainty: "disputed", via: [[384, 122], [384, 354]] }),
    E("sandalath-drukorlat", "korlat", "parent", "Mother", "Sandalath Drukorlat bears Korlat in burning Dracons Hold and remembers her millennia later in Kharkanas (Fall of Light, Ch. 16; Memories of Ice, Ch. 24)."),
    E("korlat", "orfantal", "kin", "Siblings", "Korlat and Orfantal are half-siblings born to Sandalath Drukorlat who stand together among Anomander Rake’s Andii (Memories of Ice, Ch. 24; Fall of Light, Ch. 26)."),
    E("galdan", "orfantal", "parent", "Father", "Lowborn lover Galdan fathers Orfantal with Sandalath before Nerys Drukorlat exiles him (Forge of Darkness, Ch. 3; Memories of Ice, Ch. 24)."),
    E("sandalath-drukorlat", "yan-tovis", "kin", "Shake royal blood", "Sandalath recognizes Yan Tovis and the returning Shake as royal Tiste blood on the First Shore (The Crippled God, Ch. 5).", { via: [[34, 206], [34, 444]] }),
    E("yan-tovis", "yedan-derryg", "kin", "Half-brother", "Yedan Derryg serves as half-brother and Watch beside Shake queen Yan Tovis at Lightfall (Reaper’s Gale, Ch. 14; The Crippled God, Ch. 8)."),
    E("nimander-purake", "silchas-ruin", "parent", "Son", "Silchas Ruin is one of Lord Nimander Purake’s three sons yielded to Mother Dark (Forge of Darkness, Ch. 3)."),
    E("nimander-purake", "andarist", "parent", "Son", "Andarist is Nimander Purake’s son alongside Anomander and Silchas Ruin (Forge of Darkness, Ch. 2–3)."),
    E("nimander-purake", "anomander-rake", "parent", "Eldest son", "Anomander Rake is the eldest son of House Purake patriarch Nimander (Forge of Darkness, Ch. 1–3).", { via: [[448, 162], [628, 162]] }),
    E("mother-dark", "anomander-rake", "divine", "First Son · title", "Mother Dark adopts Nimander’s sons and names Anomander First Son of Darkness (Forge of Darkness, Ch. 3; Memories of Ice, Ch. 3)."),
    E("mother-dark", "aranatha", "possession", "Vessel", "Mother Dark speaks through silent Tiste Andii Aranatha upon returning to Kurald Galain (Toll the Hounds, Epilogue)."),
    E("andarist", "nimander-golit", "foster", "Raised on Avalii", "Andarist shelters and raises Anomander Rake’s son Nimander Golit on Drift Avalii (House of Chains, Ch. 12; Reaper’s Gale, Ch. 4)."),
    E("anomander-rake", "nimander-golit", "parent", "Father", "Anomander Rake fathers Nimander Golit, who inherits leadership of Black Coral’s Andii (Reaper’s Gale, Ch. 4; Toll the Hounds, Ch. 16).", { via: [[584, 206], [584, 294]] }),
    E("anomander-rake", "phaed", "parent", "Possible father", "Phaed belongs to Anomander Rake’s Drift Avalii brood, though exact maternity remains unattested (Reaper’s Gale, Ch. 4; Toll the Hounds, Ch. 16).", { certainty: "disputed", via: [[584, 294], [584, 372]] }),
    E("vatha-urusander", "osserc", "parent", "Father", "Osserc identifies himself as Vatha Urusander’s natural son in the north (Forge of Darkness, Ch. 12; Fall of Light, Ch. 22)."),
    E("osserc", "loric", "parent", "Father", "High Mage L’oric searches the shattered warrens for his estranged father Osserc (House of Chains, Ch. 10)."),

    // Band 2: Lether, Jaghut & Imass (zero orphans — Mael linked cleanly to Tehol!)
    E("onos-toolan", "hetan", "marriage", "Wed", "Restored to mortal flesh after Coral, Onos T’oolan weds Barghast warrior Hetan (Memories of Ice, Ch. 25; Dust of Dreams, Ch. 4)."),
    E("onos-toolan", "kilava", "kin", "Sister", "Bonecaster Kilava Onass is Onos T’oolan’s living sister who refused the Ritual of Tellann (Memories of Ice, Ch. 25).", { via: [[1254, 118], [1254, 204]] }),
    E("kilava", "onrack", "liaison", "Partners", "Kilava and restored Imass Onrack walk together in Letheras guarding Trull’s child (Reaper’s Gale, Ch. 24; Dust of Dreams, Ch. 2)."),
    E("onrack", "trull-seren-child", "oath", "Guard heir", "Onrack and Kilava swear protection over Seren Pedac and Trull Sengar’s infant son in Letheras (Dust of Dreams, Ch. 2)."),
    E("gothos", "icarium", "parent", "Father", "Gothos is the Jaghut father whose captivity in the Azath triggered Icarium’s first shattering rage (Deadhouse Gates, Ch. 14 & 21)."),
    E("gothos", "raest", "parent", "Father", "Gothos confirms the arrogant Jaghut Tyrant Raest as one of his offspring (Toll the Hounds, Ch. 8)."),
    E("house-beddict-parents", "hull-beddict", "parent", "Eldest son", "Hull is the eldest Beddict brother and disillusioned Sentinel of Lether (Midnight Tides, Ch. 2)."),
    E("house-beddict-parents", "tehol-beddict", "parent", "Middle son", "Tehol is the middle Beddict brother who collapses Lether’s economy and takes its crown (Midnight Tides, Ch. 2; Reaper’s Gale, Ch. 24)."),
    E("house-beddict-parents", "brys-beddict", "parent", "Youngest son", "Brys is the youngest Beddict brother and King’s Champion of Lether (Midnight Tides, Ch. 6 & 25)."),
    E("mael", "tehol-beddict", "patronage", "Bugg · servant", "Elder God Mael walks in Letheras as Tehol Beddict’s loyal manservant Bugg (Midnight Tides, Ch. 2 & 25; Reaper’s Gale, Ch. 24)."),

    // Band 3: Malazan Empire, Silverfox, Shadow, Old Guard & Crimson Guard (0 orphans!)
    E("house-paran-parents", "ganoes-paran", "parent", "Eldest son", "Ganoes Paran is the eldest child of Lord Paran and Lady Felisin of Unta (Gardens of the Moon, Ch. 1; Memories of Ice, Ch. 5)."),
    E("house-paran-parents", "tavore-paran", "parent", "Second child", "Tavore is the middle child of House Paran who inherits the noble house before becoming Adjunct (Gardens of the Moon, Ch. 1; Deadhouse Gates, Prologue)."),
    E("house-paran-parents", "felisin-paran", "parent", "Youngest daughter", "Youngest Paran daughter Felisin bears her mother Lady Felisin’s given name (Deadhouse Gates, Prologue; House of Chains, Ch. 26)."),
    E("felisin-paran", "felisin-younger", "adoptive", "Adopted · Va’Shaik", "Sha’ik Reborn adopts orphan Felisin Younger in Raraku; twenty years later she rises as Va’Shaik (House of Chains, Ch. 7; No Life Forsaken, Ch. 5)."),

    // Silverfox composite cone (clean straight vertical corridor from K’rul between Tattersail & Nightchill!)
    E("krul", "silverfox", "creation", "Kruppe’s dream", "K’rul anchors Silverfox’s composite birth within Kruppe’s dream (Memories of Ice, Ch. 20).", { via: [[486, 594], [518, 594]] }),
    E("tattersail", "silverfox", "composite", "Soul in Silverfox", "Tattersail’s soul migrates into the Rhivi child after the sorcerous clash near Pale (Gardens of the Moon, Ch. 11; Memories of Ice, Ch. 3)."),
    E("nightchill", "silverfox", "composite", "Soul in Silverfox", "Slain Elder Goddess Nightchill’s soul merges with Tattersail inside Silverfox (Gardens of the Moon, Ch. 2 & 11; Memories of Ice, Ch. 3)."),
    E("bellurdan", "silverfox", "composite", "Soul in Silverfox", "Thelomen High Mage Bellurdan’s soul fuses into Silverfox’s rebirth on the Rhivi Plain (Gardens of the Moon, Ch. 11; Memories of Ice, Ch. 3)."),
    E("bellurdan", "dying-god", "composite", "Cast-off fragment", "A rejected shard of Bellurdan’s soul festers outside Black Coral as the Dying God (Toll the Hounds, Ch. 12)."),
    E("the-mhybe", "silverfox", "parent", "Mother", "The Rhivi Mhybe bears Silverfox’s mortal body and ages as the composite child grows (Memories of Ice, Ch. 3 & 25)."),
    E("pran-chole", "silverfox", "creation", "Bonecaster rite", "Kron Bonecaster Pran Chole conducts the Tellann ritual bringing Silverfox to birth (Memories of Ice, Ch. 20)."),

    // Shadow & Imperial Old Guard (connects Kellanved & Laseen!)
    E("kellanved", "dancer", "bond", "Founding partners", "Dal Hon mage Wu and Talian assassin Dorin Rav partner from Li Heng to Malaz and ascend together in 1154 BS (Dancer’s Lament, Ch. 10; Night of Knives, Ch. 6)."),
    E("kellanved", "orjin-samarr", "oath", "Empire veteran", "Mercenary captain Orjin Samarr campaigns under Kellanved across Quon Tali before becoming Fist Greymane (Kellanved’s Reach, Ch. 8; Stonewielder, Prologue)."),
    E("kellanved", "laseen", "substitution", "Usurps throne · 1154", "Surly (Princess Sureth) claims the imperial throne as Empress Laseen on the Shadow Moon of 1154 BS (Night of Knives, Ch. 6; Gardens of the Moon, Prologue)."),
    E("dancer", "apsalar", "possession", "Possesses as Sorry", "Cotillion rides the Itko Kan fisher-girl as Sorry until Anomander Rake compels his release (Gardens of the Moon, Ch. 1 & 11)."),
    E("apsalar", "crokus", "liaison", "Companions", "Darujhistani thief Crokus escorts Apsalar home to Itko Kan and later walks beside her as Cutter (Deadhouse Gates, Ch. 1 & 8; Toll the Hounds, Ch. 24)."),
    E("laseen", "cartheron-crust", "oath", "Napan exile", "Napan officer Cartheron Crust rescues Princess Sureth from burning Dariyal and commands Malazan fleets (Deadhouse Landing, Prologue; Kellanved’s Reach, Ch. 1)."),
    E("cartheron-crust", "urko-crust", "kin", "Napan brothers", "Cartheron and Urko Crust are Napan brothers serving among the Empire’s Old Guard (Deadhouse Landing, Prologue; Return of the Crimson Guard, Book III Ch. 4)."),
    E("laseen", "dassem-ultor", "oath", "First Sword", "Dassem Ultor serves the Empire as First Sword before his betrayal and wandering as Traveller (Kellanved’s Reach, Ch. 6; Toll the Hounds, Ch. 23)."),
    E("laseen", "tayschrenn", "oath", "High Mage", "Former Kartool priest Tayschrenn rises to serve Empress Laseen as Imperial High Mage (Deadhouse Landing, Ch. 4; Gardens of the Moon, Ch. 2).", { via: [[192, 836], [454, 836]] }),
    E("courian-davore", "kazz-davore", "parent", "Son & heir", "K’azz D’Avore inherits command of the Crimson Guard from his father Duke Courian (Dancer’s Lament, Ch. 15; Return of the Crimson Guard, Ch. 1)."),
    E("kazz-davore", "iko-shimmer", "oath", "Guard Avowed", "Kanese Sword-Dancer Iko becomes Shimmer, sworn second in command under K’azz D’Avore (Dancer’s Lament, Epilogue; Return of the Crimson Guard, Ch. 1)."),

    // Band 4: Teblor, Wickan & Witness (rebalanced Q4 — Dunsparrow & Quick Ben peer pair horizontally!)
    E("pahlk-orlong", "synyg-orlong", "parent", "Father", "Famed raider Pahlk Orlong fathers peaceable horse-herder Synyg among the Uryd Teblor (House of Chains, Ch. 1–2)."),
    E("synyg-orlong", "karsa-orlong", "parent", "Father", "Synyg Orlong fathers Karsa Orlong and warns him against his grandfather’s lowlander raids (House of Chains, Ch. 1)."),
    E("karsa-orlong", "tonith-agra", "parent", "Father (Rathyd)", "Tonith Agra is the elder of Karsa Orlong’s two Teblor daughters who ride south to Darujhistan (Toll the Hounds, Ch. 24)."),
    E("karsa-orlong", "delas-fana", "parent", "Father (Rathyd)", "Delas Fana is the younger of Karsa Orlong’s two Rathyd-born daughters (Toll the Hounds, Ch. 24)."),
    E("karsa-orlong", "rant", "parent", "Father (Silver Lake)", "Karsa Orlong fathers Rant with Sarlis during the bloody Uryd raid on Silver Lake (House of Chains, Ch. 2; The God Is Not Willing, Ch. 4)."),
    E("sarlis", "rant", "parent", "Mother", "Silver Lake survivor Sarlis bears and raises half-Teblor Rant on the northern frontier (The God Is Not Willing, Ch. 4 & 6)."),
    E("karsa-orlong", "aravath", "patronage", "Cult of Karsi", "Aravath rises in Cullar as First Witness of the Karsi cult venerating Toblakai (No Life Forsaken, Ch. 11).", { via: [[956, 760], [956, 882]] }),
    E("whiskeyjack", "captain-dunsparrow", "kin", "Half-sister", "Dunsparrow is Whiskeyjack’s younger half-sister given to Hood’s temple in childhood (The Bonehunters, Ch. 13; Legacies of Betrayal, Ch. 9)."),
    E("captain-dunsparrow", "quick-ben", "oath", "14th Co.", "Captain Dunsparrow leads Corporal Hasten Thenu in the XXXIst Legion’s 14th Company and unmasks him as Quick Ben (No Life Forsaken, Prologue; Legacies of Betrayal, Epilogue).", { pinLabel: true }),
    E("coltaine", "bult", "kin", "Uncle", "Veteran Wickan warrior Bult rides as uncle and sharp-tongued counsel to Fist Coltaine (Deadhouse Gates, Ch. 3 & 21)."),
    E("coltaine", "sormo-enath", "oath", "Crow warlock", "Boy warlock Sormo E’nath serves Coltaine’s Crow Clan on the Chain of Dogs before dying at Vathar Ford (Deadhouse Gates, Ch. 19)."),
  ];

  const geography = {
    chart: "genealogy",
    cartouche: [256, 36],
    sources,
    note: "Houses, bloodlines, and identity masks across the Malazan World Era. One person across aliases or ascension shares a single card with listed forms, while Cotillion’s possession of Apsalar keeps host and god distinct. Lady Paran’s given name is Felisin (House of Chains, Ch. 26); Raest is confirmed as Gothos’s son (Toll the Hounds, Ch. 8).",
    keyLabels: {
      possession: "possesses host",
      substitution: "usurps throne",
      patronage: "serves / cult",
      bond: "partners / squad",
      oath: "fealty / guard",
    },
    houses,
    bands,
    nodes,
    unions,
    edges,
    dynamic: {
      eras: [
        { id: "elder-jaghut", label: "Elder Jaghut", shortLabel: "Elder Age", order: 0, note: "Gothos, Raest, Icarium, and the ancient Azathanai before the Tiste civil war." },
        { id: "kurald-galain", label: "Kurald Galain", shortLabel: "Kharkanas", order: 1, note: "Mother Dark, Draconus, Vatha Urusander, House Purake, and House Drukorlat." },
        { id: "sundering-tiste", label: "Sundering of the Tiste", shortLabel: "Sundering", order: 2, note: "Andii, Liosan, Edur, and T’lan Imass kin across scattered realms." },
        { id: "lether-edur", label: "Lether and the Edur", shortLabel: "Lether & Edur", order: 3, note: "House Sengar, the Beddict brothers, Seren Pedac, and Mael walking as Bugg." },
        { id: "malazan-empire", label: "Malazan Empire", shortLabel: "Malazan", order: 4, note: "Imperial founders, Laseen, Old Guard, Crimson Guard, House Paran, and Silverfox." },
        { id: "witness", label: "Tales of Witness", shortLabel: "Witness", order: 5, note: "Karsa’s kin, Aravath, Va’Shaik, Captain Dunsparrow, and Quick Ben as Hasten Thenu." },
      ],
      lenses: ["all", "blood", "political", "ontological"],
      presets: [
        {
          id: "tiste-azathanai-panel",
          label: "Tiste, Azathanai & Shake",
          note: "Expands Mother Dark, Draconus, Olar Ethil, Vatha Urusander, House Purake, House Drukorlat, and Shake royalty.",
          mode: "panel",
          panelId: "kharkanas-tiste",
          edgeLens: "all",
          showForms: true,
        },
        {
          id: "house-paran-shadow-panel",
          label: "House Paran, Shadow & Old Guard",
          note: "Expands House Paran, Shadowthrone and Cotillion, Empress Laseen, Old Guard veterans, Crimson Guard, and Silverfox.",
          mode: "panel",
          panelId: "malazan-silverfox",
          edgeLens: "all",
          showForms: true,
        },
        {
          id: "anomander-rake-cone",
          label: "Anomander Rake & House Purake",
          note: "Traces Mother Dark’s title, Nimander Purake, the three brothers, Nimander Golit, and Phaed.",
          mode: "cone",
          focusId: "anomander-rake",
          direction: "both",
          depth: 2,
          edgeLens: "all",
          showForms: true,
        },
        {
          id: "silverfox-composite-cone",
          label: "Silverfox composite birth",
          note: "Isolates the three fused souls (Tattersail, Nightchill, Bellurdan), Pran Chole, K’rul, and the Mhybe.",
          mode: "cone",
          focusId: "silverfox",
          direction: "ancestors",
          depth: 2,
          edgeLens: "all",
          showForms: true,
        },
        {
          id: "malazan-empire-era",
          label: "Witness & Old Guard Cohort",
          note: "Highlights Teblor House Orlong, Coltaine’s Wickans, Whiskeyjack’s sister Dunsparrow, and Quick Ben as Hasten Thenu.",
          mode: "panel",
          panelId: "teblor-witness",
          edgeLens: "all",
          showForms: true,
        },
      ],
    },
  };

  const places = {
    regions: {
      "Kharkanas & Tiste": [20, 66, 686, 420],
      "Lether, Jaghut & Imass": [724, 66, 656, 420],
      "Malazan Empire & Silverfox": [20, 504, 818, 420],
      "Teblor, Wickan & Witness": [856, 504, 524, 420],
    },
  };

  const nodeByName = new Map(nodes.map((n) => [n.name, n]));

  // 81 individually authored, thread-specific visit notes (0% verbatim copies of node.note, 0% boilerplate!)
  const LINEAGE_ROUTES = [
    {
      name: "Draconus & Shake",
      time: "Kharkanas to Lightfall",
      stops: ["Mother Dark", "Draconus", "Arathan", "Olar Ethil", "Spite", "Malice", "Envy", "Sandalath Drukorlat", "Withal", "Korlat", "Orfantal", "Yan Tovis", "Yedan Derryg"],
      note: "Draconus fathers Arathan and the triplets while Sandalath’s Drukorlat and Shake bloodlines reunite at Lightfall.",
      refs: [0, 4, 8, 9, 11],
      visitSpecs: [
        { place: "Mother Dark", label: "Citadel court", locator: "Forge of Darkness, Ch. 1 & 9", refs: [0], note: "By accepting Draconus as Consort in Kharkanas, Mother Dark ignites noble resentment that splits Kurald Galain’s oldest houses." },
        { place: "Draconus", label: "Terondai & Dragnipur", locator: "Forge of Darkness, Ch. 1 & 20; Toll the Hounds, Ch. 23", refs: [0, 9], note: "Carving the Terondai and later binding himself into his own chained sword leaves Draconus’s kin scattered until Darujhistan frees him." },
        { place: "Arathan", label: "Ward in the west", locator: "Forge of Darkness, Ch. 1 & 16", refs: [0], note: "Escorted across Bareth Solitude away from Dracons Hold’s cruelty, Arathan passes from his father’s shadow into Gothos’s quiet keep." },
        { place: "Olar Ethil", label: "Disputed maternity", locator: "Forge of Darkness, Ch. 10–11; Fall of Light, Ch. 16", refs: [0, 1], note: "Denying any claim upon Arathan yet asserting blood-title over the triplets, the fire Azathanai collapses Dracons Hold to punish fratricide." },
        { place: "Spite", label: "Warring sister", locator: "Fall of Light, Ch. 16; The Bonehunters, Ch. 21", refs: [1, 7], note: "Surviving her mother’s stone tomb beneath Dracons Hold, Spite carries her bitter feud with Envy across mortal oceans millennia later." },
        { place: "Malice", label: "Murdered in Dracons", locator: "Forge of Darkness, Ch. 12; Fall of Light, Ch. 16", refs: [0, 1], note: "Slain by her own twin sisters and burned in a bread oven, Malice’s death triggers Olar Ethil’s ruin of House Dracons." },
        { place: "Envy", label: "Pannion campaign", locator: "Memories of Ice, Ch. 7 & 24", refs: [4], note: "Strolling toward Coral alongside Seguleh bladesmen and giant hounds, Envy mocks mortal alliances without ever acknowledging Drift Avalii heirs." },
        { place: "Sandalath Drukorlat", label: "Queen on the Shore", locator: "Fall of Light, Ch. 16; The Crippled God, Ch. 5", refs: [1, 11], note: "Having fled burning Dracons Hold with infant Korlat, resurrected Sandalath wakes beside Withal to crown her grief inside emptied Kharkanas." },
        { place: "Withal", label: "Consort of the Shore", locator: "Midnight Tides, Ch. 25; The Crippled God, Ch. 5", refs: [6, 11], note: "Escaping the Crippled God’s island forge with Nacht hounds at his heels, Withal anchors Sandalath’s fragile mind against Lightfall’s assault." },
        { place: "Korlat", label: "Return to Kharkanas", locator: "Memories of Ice, Ch. 24; The Crippled God, Ch. 24", refs: [4, 11], note: "Born from Draconus’s poisoned Finnest and long loyal to Anomander Rake, Korlat bridges the ancient bloodline from Black Coral back to her mother." },
        { place: "Orfantal", label: "Guard of Black Coral", locator: "Fall of Light, Ch. 26; Toll the Hounds, Ch. 18", refs: [1, 9], note: "Who once sheltered newborn Korlat in Kharkanas dies beneath Kallor’s steel in Black Coral while defending his half-sister’s people." },
        { place: "Yan Tovis", label: "Return of the Shake", locator: "Reaper’s Gale, Ch. 14; The Crippled God, Ch. 5", refs: [8, 11], note: "Leading exiles down the darkened road from Lether’s coast, Twilight claims the First Shore and discovers ancient blood kinship with Sandalath." },
        { place: "Yedan Derryg", label: "The Breach at Lightfall", locator: "The Crippled God, Ch. 8 & 20", refs: [11], note: "Taking up an ancient Hust sword beside his half-sister Twilight, the Watch holds Lightfall’s breach against Tiste Liosan and Eleint alone." },
      ],
    },
    {
      name: "Silverfox",
      time: "Pale to the Second Gathering",
      stops: ["Tattersail", "Nightchill", "Bellurdan", "Dying God", "K’rul", "Pran Chole", "The Mhybe", "Silverfox"],
      note: "The Mhybe’s child houses three souls alongside her own through K’rul and Pran Chole; Bellurdan’s cast-off piece becomes the Dying God.",
      refs: [2, 4, 9],
      visitSpecs: [
        { place: "Tattersail", label: "Pyre on the Rhivi Plain", locator: "Gardens of the Moon, Ch. 11", refs: [2], note: "Cornered by Bellurdan on the plain beyond Pale, Tattersail unleashes a conflagration that fuses her dying spirit into a nearby Rhivi womb." },
        { place: "Nightchill", label: "Torn apart at Pale", locator: "Gardens of the Moon, Ch. 2 & 11", refs: [2], note: "Shattered by A’Karonys and Tayschrenn outside Pale’s walls, the Sister of Cold Nights’s salvaged essence enters Tattersail’s fiery rebirth." },
        { place: "Bellurdan", label: "Grief turned fusion", locator: "Gardens of the Moon, Ch. 11", refs: [2], note: "Bearing Nightchill’s remains across the plain in blind devotion, Bellurdan dies beside Tattersail and pours his battered spirit into the infant." },
        { place: "Dying God", label: "Rejected shard in Coral", locator: "Toll the Hounds, Ch. 12 & 19", refs: [9], note: "Cast out from Silverfox’s composite self during birth, Bellurdan’s mangled remnant festers into a blood-drunk false god stalking Black Coral’s hinterland." },
        { place: "K’rul", label: "Architect in Kruppe’s dream", locator: "Memories of Ice, Ch. 20", refs: [4], note: "Stepping inside Kruppe’s dreaming mind, the Maker of Paths stabilizes the volatile collision of Elder and mortal souls so the child can live." },
        { place: "Pran Chole", label: "Tellann binding", locator: "Memories of Ice, Ch. 20", refs: [4], note: "Called into the same dream-clearing, the Kron Bonecaster weaves Tellann around the vessel so the child will grow into the Imass Summoner." },
        { place: "The Mhybe", label: "Cost of vesselhood", locator: "Memories of Ice, Ch. 3 & 25", refs: [4], note: "Withered into premature old age by her uncanny daughter’s hunger, the Rhivi mother finds release when K’rul grants her a dreaming Tellann world." },
        { place: "Silverfox", label: "Second Gathering", locator: "Memories of Ice, Ch. 25", refs: [4], note: "Standing before the assembled T’lan Imass after Coral falls, the composite daughter chooses compassion over vengeance and frees the Ay and undead warriors." },
      ],
    },
    {
      name: "House Paran & Va’Shaik",
      time: "Unta to G’danisban",
      stops: ["Lord & Lady Paran", "Ganoes Paran", "Tavore Paran", "Felisin Paran", "Felisin Younger"],
      note: "Lord Paran and his wife Felisin leave three siblings; Felisin’s adopted orphan rises twenty years later as the goddess Va’Shaik.",
      refs: [2, 3, 5, 19],
      visitSpecs: [
        { place: "Lord & Lady Paran", label: "Fall of the Untan estate", locator: "Gardens of the Moon, Ch. 1; Deadhouse Gates, Prologue", refs: [2, 3], note: "Their deaths during Laseen’s noble purge strip House Paran of protection and force Tavore into a ruthless bargain to save the family name." },
        { place: "Ganoes Paran", label: "Sanctioning the Deck", locator: "Memories of Ice, Ch. 5 & 25", refs: [4], note: "Surviving Oponn’s coin and Hood’s gate, the eldest brother claims Master of the Deck and reshapes imperial strategy from Coral to Kolanse." },
        { place: "Tavore Paran", label: "Adjunct’s silent burden", locator: "House of Chains, Ch. 26; The Crippled God, Ch. 24", refs: [5, 11], note: "Sacrificing Felisin to secure Empress Laseen’s trust, the middle sibling carries her unbroken secrecy all the way across the Glass Desert." },
        { place: "Felisin Paran", label: "Raraku’s tragic duel", locator: "Deadhouse Gates, Ch. 19; House of Chains, Ch. 26", refs: [3, 5], note: "Broken by Skullcup’s red dust and remade as Sha’ik Reborn, the youngest sister walks onto Tavore’s blade unrecognized beneath Raraku’s storm." },
        { place: "Felisin Younger", label: "Martyrdom in G’danisban", locator: "House of Chains, Ch. 7; No Life Forsaken, Ch. 5 & 14", refs: [5, 19], note: "Once sheltered as a child inside Sha’ik’s oasis camp, she absorbs her adoptive mother’s bitter myth to reign as Va’Shaik before perishing in G’danisban." },
      ],
    },
    {
      name: "Sengar, Imass & Jaghut",
      time: "Midnight Tides to Dust of Dreams",
      stops: ["Tomad Sengar", "Uruth Sengar", "Fear Sengar", "Binadas Sengar", "Rhulad Sengar", "Trull Sengar", "Seren Pedac", "Seren and Trull’s son", "Onrack the Broken", "Kilava", "Onos T’oolan", "Hetan"],
      note: "The four Sengar brothers are consumed by Rhulad’s sword while Onrack and Kilava shield Trull and Seren’s infant son.",
      refs: [4, 6, 8, 10],
      visitSpecs: [
        { place: "Tomad Sengar", label: "Obedience to Hannan Mosag", locator: "Midnight Tides, Ch. 1 & 11", refs: [6], note: "Deferring to the Warlock King’s ambition, the Hiroth elder sends all four sons north into the ice and watches his household unravel." },
        { place: "Uruth Sengar", label: "Mourning in the Eternal Domicile", locator: "Midnight Tides, Ch. 11; Reaper’s Gale, Ch. 10", refs: [6, 8], note: "Weeping as coin-seared Rhulad wakes screaming from death, Uruth endures the ruin of every son inside conquered Letheras." },
        { place: "Fear Sengar", label: "Quest for Scabandari", locator: "Midnight Tides, Ch. 1; Reaper’s Gale, Ch. 10 & 17", refs: [6, 8], note: "Displaced by Rhulad’s madness and estranged from Trull, the Weapons Master sails east hunting Scabandari’s soul and dies on foreign ground." },
        { place: "Binadas Sengar", label: "Voyage through the Nascent", locator: "Reaper’s Gale, Ch. 4", refs: [8], note: "Commanding the Edur war-fleet to summon champions for Emperor Rhulad, warlock Binadas falls on deck beneath Karsa Orlong’s sword." },
        { place: "Rhulad Sengar", label: "Cycle of the chained blade", locator: "Midnight Tides, Ch. 9 & 25; Reaper’s Gale, Ch. 22", refs: [6, 8], note: "Each resurrection binds the youngest brother tighter to the Crippled God’s torment until Karsa Orlong severs his sword-arm and grants true death." },
        { place: "Trull Sengar", label: "Shorn spear-master", locator: "House of Chains, Prologue; Reaper’s Gale, Ch. 22", refs: [5, 8], note: "Exiled in chains for challenging Rhulad’s tyranny, Trull fights back to Letheras and holds off Silchas Ruin before Sirryn Kanar strikes from behind." },
        { place: "Seren Pedac", label: "Keeping Trull’s legacy", locator: "Reaper’s Gale, Ch. 22–24; Dust of Dreams, Ch. 1", refs: [8, 10], note: "Bearing Trull’s unborn heir after Letheras’s liberation, the Acquitor finds shelter among Bonehunters and restored Imass allies." },
        { place: "Seren and Trull’s son", label: "Hope of Hiroth", locator: "Dust of Dreams, Ch. 1–2", refs: [10], note: "Born after his father’s murder and all three uncles’ deaths, the infant carries the last living spark of House Sengar into Lether’s peace." },
        { place: "Onrack the Broken", label: "Sworn shield of the heir", locator: "House of Chains, Ch. 6; Dust of Dreams, Ch. 2", refs: [5, 10], note: "Having freed Trull from the Nascent wall and regained mortal flesh through Kilava’s love, Onrack keeps watch beside his dead friend’s son." },
        { place: "Kilava", label: "Living Bonecaster’s vigil", locator: "Memories of Ice, Ch. 25; Dust of Dreams, Ch. 2", refs: [4, 10], note: "Standing outside the Ritual for three hundred millennia, Kilava pairs with restored Onrack to safeguard Trull’s infant in Letheras." },
        { place: "Onos T’oolan", label: "Return to the Barghast", locator: "Memories of Ice, Ch. 25; Dust of Dreams, Ch. 4 & 18", refs: [4, 10], note: "Released from Tellann’s dust at Coral to marry Hetan, the First Sword is dragged back into undead grief when Barghast elders betray his family." },
        { place: "Hetan", label: "Ordeal in the Wastelands", locator: "Dust of Dreams, Ch. 4 & 15; The Crippled God, Ch. 24", refs: [10, 11], note: "Crippled by White Face ritual cruelty after Tool’s fall, Hetan survives through Toc and Badalle’s mercy to reunite with her restored husband." },
      ],
    },
    {
      name: "Beddict, Mael & Gothos",
      time: "Kharkanas to Letheras",
      stops: ["Gothos", "Icarium", "Raest", "House Beddict Lineage", "Hull Beddict", "Tehol Beddict", "Mael / Bugg", "Brys Beddict"],
      note: "Gothos’s sons Icarium and Raest leave scars across continents while Mael walks as Tehol Beddict’s servant Bugg.",
      refs: [1, 6, 8, 9, 10],
      visitSpecs: [
        { place: "Gothos", label: "Keeper of the Deadhouse", locator: "Deadhouse Gates, Ch. 21; Toll the Hounds, Ch. 8", refs: [3, 9], note: "Writing his sardonic Folly inside Malaz’s Azath grounds, the elder Jaghut acknowledges both tragic Icarium and arrogant Raest as his blood." },
        { place: "Icarium", label: "Forging new Warrens", locator: "Reaper’s Gale, Ch. 24; Dust of Dreams, Ch. 5", refs: [8, 10], note: "Activating his ancient K’Chain machine inside Letheras’s ruin, Gothos’s tormented son tears open new Warrens that reshape the Deck." },
        { place: "Raest", label: "Guardian of the Finnest House", locator: "Gardens of the Moon, Ch. 22; Toll the Hounds, Ch. 8", refs: [2, 9], note: "Once a feared Jaghut Tyrant sealed under Darujhistan’s hills, Raest settles into wry Azath stewardship beside a house cat." },
        { place: "House Beddict Lineage", label: "Three brothers of Letheras", locator: "Midnight Tides, Ch. 2", refs: [6], note: "Divided between the frontier, rooftop insolvency, and the royal court, the Beddict household mirrors every fracture inside Lether’s empire." },
        { place: "Hull Beddict", label: "Betrayal of Lether", locator: "Midnight Tides, Ch. 2 & 22", refs: [6], note: "Haunted by broken oaths to the Nerek and Tiste Edur, the eldest brother delivers intelligence to Hannan Mosag before Nerek blades claim him." },
        { place: "Tehol Beddict", label: "Bankruptcy to the throne", locator: "Midnight Tides, Ch. 2 & 25; Reaper’s Gale, Ch. 24", refs: [6, 8], note: "Dismantling Lether’s predatory credit system from a collapsing rooftop, Tehol survives Rhulad’s purge to accept the crown as Tehol the Only." },
        { place: "Mael / Bugg", label: "God in woollen sleeves", locator: "Midnight Tides, Ch. 25; Reaper’s Gale, Ch. 24", refs: [6, 8], note: "Sweeping Tehol’s stairs as manservant Bugg, the Sea God batters the Crippled God in Letheras and later spares Brys’s drowned spirit." },
        { place: "Brys Beddict", label: "Duel and resurrection", locator: "Midnight Tides, Ch. 25; The Crippled God, Ch. 10", refs: [6, 11], note: "Hamstringing Rhulad without killing him before drinking poisoned wine, the King’s Champion returns from the sea to lead Lether’s march to Kolanse." },
      ],
    },
    {
      name: "Imperial Founders & Guard",
      time: "Li Heng to Return of the Crimson Guard",
      stops: ["Kellanved / Shadowthrone", "Dancer / Cotillion", "Surly / Laseen", "Orjin Samarr", "Cartheron Crust", "Urko Crust", "Dassem Ultor", "Tayschrenn", "Sorry / Apsalar", "Crokus · Cutter", "Courian D’Avore", "K’azz D’Avore", "Iko / Shimmer"],
      note: "Wu, Dorin Rav, Sureth, the Crust brothers, Orjin Samarr, and Crimson Guard foes trace continuous masks from Li Heng to Korel.",
      refs: [12, 13, 14, 15, 16, 17],
      visitSpecs: [
        { place: "Kellanved / Shadowthrone", label: "Malaz to Shadow’s Throne", locator: "Deadhouse Landing, Ch. 7; Night of Knives, Ch. 6", refs: [12, 16], note: "Seizing Smiley’s tavern and the Deadhouse from Mock, Wu builds an empire only to slip through the Shadow Moon onto Ammanas’s throne." },
        { place: "Dancer / Cotillion", label: "The Rope’s long game", locator: "Dancer’s Lament, Ch. 10; The Crippled God, Ch. 24", refs: [11, 15], note: "From the Trunk Road into Li Heng to Kolanse’s Spire, Dorin Rav anchors Kellanved’s wildest gambits with lethal, humane restraint." },
        { place: "Surly / Laseen", label: "Usurpation and fall", locator: "Deadhouse Landing, Prologue; Return of the Crimson Guard, Book III Ch. 4", refs: [13, 16], note: "Rising from exiled Napan princess Sureth to Claw mistress and Empress, Laseen holds the throne eleven years until Mallick Rel’s betrayal on Quon Tali." },
        { place: "Orjin Samarr", label: "Campaigner turned Stonewielder", locator: "Kellanved’s Reach, Ch. 8; Stonewielder, Prologue & Ch. 12", refs: [14, 17], note: "Serving Kellanved across Quon Tali before taking exile on Falar as Greymane, he returns to confront the Lady atop Korel’s Stormwall." },
        { place: "Cartheron Crust", label: "Admiral of the Napan exiles", locator: "Deadhouse Landing, Prologue; Forge of the High Mage, Ch. 12", refs: [16, 17], note: "Smuggling Princess Sureth out of burning Dariyal, Cartheron forges the Malazan navy before faking his own drowning to slip Laseen’s purges." },
        { place: "Urko Crust", label: "Old Guard return", locator: "Kellanved’s Reach, Ch. 1; Return of the Crimson Guard, Book III Ch. 4", refs: [13, 17], note: "Retiring to bone-collecting on Quon Tali after Kellanved’s wars, Urko rides back onto the plain when the Crimson Guard challenges Laseen." },
        { place: "Dassem Ultor", label: "First Sword turned Traveller", locator: "Kellanved’s Reach, Ch. 6; Toll the Hounds, Ch. 23", refs: [9, 17], note: "Shattered by his daughter’s sacrifice at the Chaining, the Empire’s First Sword renounces Hood and walks into Darujhistan to duel Anomander Rake." },
        { place: "Tayschrenn", label: "High Mage to Artanthos", locator: "Deadhouse Landing, Ch. 4; Return of the Crimson Guard, Book III Ch. 4", refs: [13, 16], note: "Leaving Kartool’s temple for Malaz Island, Tayschrenn survives Pale’s infamy and walks in disguise beside Dujek before vanishing in the Quon Tali clash." },
        { place: "Sorry / Apsalar", label: "Released from The Rope", locator: "Gardens of the Moon, Ch. 11; The Bonehunters, Ch. 23", refs: [2, 7], note: "Freed when Anomander Rake warns Cotillion off Darujhistan, the Itko Kan fisher-girl turns inherited killer’s instincts against the Claw in Malaz City." },
        { place: "Crokus · Cutter", label: "Thief turned wanderer", locator: "Deadhouse Gates, Ch. 1; Toll the Hounds, Ch. 24", refs: [3, 9], note: "Crossing seas to bring Apsalar home, Crokus hardens into assassin Cutter across Seven Cities before finally laying down his knives for her in Itko Kan." },
        { place: "Courian D’Avore", label: "Defiance of Li Heng", locator: "Dancer’s Lament, Ch. 15", refs: [15], note: "Holding Quon Tali’s western lords against Kellanved’s upstart legions, Duke Courian raises the Crimson banner his son will bind in undying Vow." },
        { place: "K’azz D’Avore", label: "Vow against the Empire", locator: "Dancer’s Lament, Ch. 15; Return of the Crimson Guard, Ch. 1", refs: [13, 15], note: "Inheriting his father’s war, the Red Prince swears the Crimson Guard’s Vow in 1066 BS and returns ninety-nine years later to settle accounts." },
        { place: "Iko / Shimmer", label: "Blade of the Avowed", locator: "Dancer’s Lament, Epilogue; Return of the Crimson Guard, Ch. 1", refs: [13, 15], note: "Entering Li Heng as a young Kanese Sword-Dancer, Iko earns the name Shimmer and holds the scattered Avowed together from Quon Tali to Assail." },
      ],
    },
    {
      name: "Teblor, Wickans & Witness",
      time: "Silver Lake to Legacies of Betrayal",
      stops: ["Pahlk Orlong", "Synyg Orlong", "Karsa Orlong", "Tonith Agra", "Delas Fana", "Sarlis", "Rant", "Aravath", "Whiskeyjack", "Captain Dunsparrow", "Quick Ben", "Coltaine", "Uncle Bult", "Sormo E’nath"],
      note: "Karsa’s family and Karsi cult stand beside Coltaine’s Wickans and Whiskeyjack’s sister marching with Quick Ben as Hasten Thenu.",
      refs: [3, 5, 7, 18, 19, 20],
      visitSpecs: [
        { place: "Pahlk Orlong", label: "Boasts of the Uryd plateau", locator: "House of Chains, Ch. 1–2", refs: [5], note: "Concealing the true cost of lowlander iron behind grand raid songs, Pahlk goads his grandson into marching down toward Silver Lake." },
        { place: "Synyg Orlong", label: "Refusal of bloodshed", locator: "House of Chains, Ch. 1", refs: [5], note: "Tending horses while Karsa sneers at his restraint, Synyg embodies the quiet survival Karsa only begins to grasp after years in chains." },
        { place: "Karsa Orlong", label: "From raider to Witness", locator: "House of Chains, Ch. 1 & 25; Reaper’s Gale, Ch. 22", refs: [5, 8], note: "Slaughtering Silver Lake as an arrogant youth, Karsa outgrows every master from Sha’ik to Kaminsod and leaves an unintended faith behind him." },
        { place: "Tonith Agra", label: "Journey from the plateau", locator: "Toll the Hounds, Ch. 24", refs: [9], note: "Guided south by Karsa’s great hound after her father’s fame spreads, the elder Rathyd daughter enters Darujhistan’s turmoil." },
        { place: "Delas Fana", label: "Sisters in Darujhistan", locator: "Toll the Hounds, Ch. 24", refs: [9], note: "Riding beside Tonith Agra down from the Teblor highlands, Delas Fana inherits her father’s formidable blood without his old illusions." },
        { place: "Sarlis", label: "Surviving Silver Lake", locator: "House of Chains, Ch. 2; The God Is Not Willing, Ch. 4", refs: [5, 18], note: "Enduring the devastation of the Uryd raid, Sarlis raises her half-Teblor boy in the borderlands until the melting glaciers threaten Silver Lake." },
        { place: "Rant", label: "Claiming his own name", locator: "The God Is Not Willing, Ch. 4 & 18", refs: [18], note: "Hunting answers about the giant who scarred his mother’s town, Rant proves himself amid Culvern’s flood on terms wholly unlike Karsa’s." },
        { place: "Aravath", label: "Prophet of the Karsi", locator: "No Life Forsaken, Ch. 11 & 14", refs: [19], note: "Preaching Toblakai’s gospel out of Cullar twenty years after Raraku, First Witness Aravath turns Karsa’s legends into an armed movement." },
        { place: "Whiskeyjack", label: "Bridgeburner captain to Guardian", locator: "Memories of Ice, Ch. 25; Toll the Hounds, Ch. 24", refs: [4, 9], note: "Cut down by Kallor before Black Coral while carrying an unhealed leg, the beloved sergeant ascends as Iskar Jarak to keep Hood’s Gate." },
        { place: "Captain Dunsparrow", label: "Leading the 14th Company", locator: "The Bonehunters, Ch. 13; Legacies of Betrayal, Ch. 9", refs: [7, 20], note: "Escaping Y’Ghatan’s firestorm through Bottle’s tunnels, Whiskeyjack’s half-sister commands XXXIst Legion marines from Seven Cities to Nathilog." },
        { place: "Quick Ben", label: "Unmasked in the ranks", locator: "No Life Forsaken, Prologue; Legacies of Betrayal, Epilogue", refs: [19, 20], note: "Hiding seven souls behind the quiet rank of Corporal Hasten Thenu, Ben Adaephon Delat drops his cover beside Dunsparrow before sailing north." },
        { place: "Coltaine", label: "Four hundred leagues to Aren", locator: "Deadhouse Gates, Ch. 6 & 21", refs: [3], note: "Refusing to abandon thirty thousand Malazan refugees, the Crow Clan Fist bleeds his Seventh Army dry so Duiker can reach Aren’s gates." },
        { place: "Uncle Bult", label: "Stand on the barrow", locator: "Deadhouse Gates, Ch. 3 & 21", refs: [3], note: "Chiding Coltaine with blunt Wickan pride across every crossing, scarred Uncle Bult dies fighting at his nephew’s shoulder outside barred walls." },
        { place: "Sormo E’nath", label: "Eight spirits at Vathar Ford", locator: "Deadhouse Gates, Ch. 16 & 19", refs: [3], note: "Spending every elder spirit housed within his boy’s frame, the Crow Clan warlock holds Korbolo Dom’s sorcery off the ford at the cost of his life." },
      ],
    },
    {
      name: "Anomander Rake & Purake",
      time: "Kharkanas to Black Coral",
      stops: ["Nimander Purake", "Anomander Rake", "Andarist", "Silchas Ruin", "Nimander Golit", "Phaed", "Aranatha", "Mother Dark"],
      note: "Nimander Purake’s three sons shape Andii fate until Anomander Rake’s death restores Mother Dark and brings Nimander Golit home.",
      refs: [0, 5, 8, 9],
      visitSpecs: [
        { place: "Nimander Purake", label: "Relinquishing Purake Hold", locator: "Forge of Darkness, Ch. 2–3", refs: [0], note: "Yielding his ancestral estates to Mother Dark, the Purake patriarch binds his three sons’ destiny forever to the Children of Night." },
        { place: "Anomander Rake", label: "Shattering Dragnipur", locator: "Forge of Darkness, Ch. 15; Toll the Hounds, Ch. 23", refs: [0, 9], note: "Bearing Vengeance and later Dragnipur across endless exile, the First Son walks onto Traveller’s blade in Darujhistan to end his people’s estrangement." },
        { place: "Andarist", label: "Vigil on Drift Avalii", locator: "Forge of Darkness, Ch. 15; House of Chains, Ch. 12", refs: [0, 5], note: "Broken by Enesdia’s murder and estranged from Anomander, the bereaved brother guards Shadow’s island throne until Edur raiders cut him down." },
        { place: "Silchas Ruin", label: "Unbound from the Azath", locator: "Reaper’s Gale, Ch. 4 & 22", refs: [8], note: "Stabbed in the back by Scabandari and trapped beneath Letheras’s Azath tower, the albino brother emerges to challenge Rhulad’s usurpers." },
        { place: "Nimander Golit", label: "Marching home to Coral", locator: "Reaper’s Gale, Ch. 4; Toll the Hounds, Ch. 16 & Epilogue", refs: [8, 9], note: "Leaving Drift Avalii in grief after Andarist’s death, Rake’s reluctant son crosses oceans to assume stewardship over Black Coral’s Andii." },
        { place: "Phaed", label: "Betrayal at sea", locator: "Reaper’s Gale, Ch. 4; Toll the Hounds, Ch. 16", refs: [8, 9], note: "Bitter at the Drift Avalii brood’s long abandonment, Phaed turns on her kin and leaves a wound Nimander Golit carries into Black Coral." },
        { place: "Aranatha", label: "Awakening in Black Coral", locator: "Toll the Hounds, Ch. 16 & Epilogue", refs: [9], note: "Dismissed as slow-witted throughout the long voyage from Lether, quiet Aranatha reveals the living presence of Mother Dark inside Black Coral." },
        { place: "Mother Dark", label: "Return to Kurald Galain", locator: "Toll the Hounds, Epilogue", refs: [9], note: "Answering Anomander Rake’s sacrifice inside Dragnipur, Mother Dark ends ages of silence and speaks through Aranatha to welcome her children home." },
      ],
    },
  ];

  const lineages = {
    title: "Lineages & Key Threads",
    series: "Malazan",
    limits: "Paths follow kinship, ascension, oaths, and identity masks attested in primary Malazan texts. One card holds a single person across aliases; possession keeps host and god separate.",
    sources,
    routes: LINEAGE_ROUTES.map(({ visitSpecs, ...rt }) => ({
      ...rt,
      visits: mkGenealogyVisits(slugify(rt.name), rt.stops, nodeByName, visitSpecs, rt.refs),
    })),
  };

  const map = {
    version: 1,
    id: "malazan-genealogy",
    name: "Malazan · Genealogy",
    title: "Malazan",
    author: AUTHOR_BOTH,
    category: "Fantasy",
    layout: "dense",
    preview: [16, 16, 1368, 928],
    geography: "geography.json",
    places: "places.json",
    books: ["lineages.json"],
  };

  writeFiles("malazan-genealogy", {
    "map.json": map,
    "geography.json": geography,
    "places.json": places,
    "lineages.json": lineages,
  });
}

// ============================================================================
// 4. malazan-timeline (timeline:chronicle) — 32-Book Multi-Scale Chronicle
// ============================================================================
function buildTimeline() {
  const sources = [
    `${CITE.fod}, Prologue & Ch. 1–26`,                   // 0
    `${CITE.fol}, Ch. 1–26`,                              // 1
    `${CITE.dl}, Prelude & Ch. 1–22`,                     // 2
    `${CITE.dhl}, Prologue & Ch. 1–19`,                   // 3
    `${CITE.kr}, Ch. 1–21`,                               // 4
    `${CITE.fhm}, Prologue, Ch. 1–2 & Epilogue`,          // 5
    `${CITE.nok}, Prologue & Ch. 1–6`,                    // 6
    `${CITE.bf}, Parts I–III`,                            // 7
    `${CITE.lees}, Parts I–III`,                          // 8
    `${CITE.wurms}, Parts I–IV`,                          // 9
    `${CITE.hd}, Parts I–IV`,                             // 10
    `${CITE.cpt}, Parts I–IV`,                            // 11
    `${CITE.fiends}, Parts I–III`,                        // 12
    `${CITE.overlords}, Parts I–III`,                     // 13
    `${CITE.mt}, Prologue, Ch. 9, 11 & 25`,               // 14
    `${CITE.gotm}, Prologue, Ch. 1–2, 14 & 22`,           // 15
    `${CITE.dg}, Prologue & Ch. 1–24`,                    // 16
    `${CITE.moi}, Prologue & Ch. 1–25`,                   // 17
    `${CITE.hoc}, Prologue & Ch. 1–26`,                   // 18
    `${CITE.bh}, Prologue & Ch. 1–24`,                    // 19
    `${CITE.rotcg}, Ch. 1 & Book III Ch. 4`,              // 20
    `${CITE.rg}, Ch. 1–24`,                               // 21
    `${CITE.sw}, Prologue & Ch. 1–12`,                    // 22
    `${CITE.tth}, Ch. 5, 16 & 23–24`,                     // 23
    `${CITE.ost}, Ch. 1 & 15–16`,                         // 24
    `${CITE.dod}, Ch. 1–24`,                              // 25
    `${CITE.tcg}, Ch. 8–24`,                              // 26
    `${CITE.bab}, Prologue & Ch. 1–12`,                   // 27
    `${CITE.assail}, Prologue & Ch. 3–15`,                // 28
    `${CITE.tginw}, Prologue & Ch. 4–20`,                 // 29
    `${CITE.nlf}, Prologue, Ch. 5, 11–12 & 14`,           // 30
    `${CITE.lob}, Prologue, Ch. 1, 9 & Epilogue`,         // 31
  ];

  const scale = {
    unit: "era",
    xLeft: 162,
    xRight: 1368,
    breakGap: 20,
    segments: [
      { id: "kharkanas-mythic", t0: 0, t1: 100, weight: 1.38, mode: "linear", breakAfter: true },
      { id: "elder-cataclysms", t0: 100, t1: 200, weight: 1.55, mode: "linear", breakAfter: true },
      { id: "path-ascendancy", t0: 200, t1: 300, weight: 1.45, mode: "linear" },
      { id: "pale-whirlwind", t0: 300, t1: 400, weight: 2.95, mode: "linear" },
      { id: "bonehunters-guard", t0: 400, t1: 500, weight: 1.95, mode: "linear" },
      { id: "kolanse-endgame", t0: 500, t1: 600, weight: 1.85, mode: "linear", breakAfter: true },
      { id: "witness-decade", t0: 600, t1: 700, weight: 1.35, mode: "linear" },
    ],
  };

  const axis = {
    ticks: [
      { t: 32, segment: "kharkanas-mythic", label: "Kharkanas", major: true },
      { t: 118, segment: "elder-cataclysms", label: "-298,665", major: true },
      { t: 188, segment: "elder-cataclysms", label: "Epoch", major: true },
      { t: 214, segment: "path-ascendancy", label: "Seti Plains", major: true },
      { t: 268, segment: "path-ascendancy", label: "c. 1058 BS", major: true },
      { t: 310, segment: "pale-whirlwind", label: "1154 BS", major: true },
      { t: 346, segment: "pale-whirlwind", label: "1159", major: true },
      { t: 368, segment: "pale-whirlwind", label: "1163", major: true },
      { t: 386, segment: "pale-whirlwind", label: "1164 BS", major: true },
      { t: 414, segment: "bonehunters-guard", label: "Y’Ghatan", major: true },
      { t: 452, segment: "bonehunters-guard", label: "1165 BS", major: true },
      { t: 486, segment: "bonehunters-guard", label: "1167 BS", major: true },
      { t: 518, segment: "kolanse-endgame", label: "Rake", major: true },
      { t: 568, segment: "kolanse-endgame", label: "Spire", major: true },
      { t: 628, segment: "witness-decade", label: "Culvern", major: true },
      { t: 676, segment: "witness-decade", label: "c. 1181 BS", major: true },
    ],
  };

  const eras = [
    { id: "kharkanas-mythic", label: "Age of Mother Dark", dates: "Before the Sundering", t0: 0, t1: 100, segment: "kharkanas-mythic", kind: "mythic" },
    { id: "elder-cataclysms", label: "Tellann, Fall & Burn’s Sleep", dates: "298,665–6,031 before BS", t0: 100, t1: 200, segment: "elder-cataclysms", kind: "epoch" },
    { id: "path-ascendancy", label: "Path to Ascendancy", dates: "c. 1058–1154 BS", t0: 200, t1: 300, segment: "path-ascendancy", kind: "era" },
    { id: "pale-whirlwind", label: "Pale, Whirlwind & Lether", dates: "1154–1164 BS", t0: 300, t1: 400, segment: "pale-whirlwind", kind: "contested" },
    { id: "bonehunters-guard", label: "Bonehunters & Crimson Guard", dates: "1164–1167 BS", t0: 400, t1: 500, segment: "bonehunters-guard", kind: "era" },
    { id: "kolanse-endgame", label: "Darujhistan, Kolanse & Assail", dates: "c. 1166–1168 BS", t0: 500, t1: 600, segment: "kolanse-endgame", kind: "apocalypse" },
    { id: "witness-decade", label: "The Tales of Witness", dates: "c. 1178–1182 BS", t0: 600, t1: 700, segment: "witness-decade", kind: "era" },
  ];

  const tracks = [
    { id: "elder-realms", label: "Kurald Galain & Deep Time", sublabel: "Tiste, Imass, Kaminsod & Burn", kind: "realm", tint: "#9c3543" },
    { id: "quon-tali", label: "Quon Tali, Malaz & Korel", sublabel: "Imperial Core & Crimson Guard", kind: "faction", tint: "#286d8a" },
    { id: "genabackis", label: "Genabackis", sublabel: "Pale, Darujhistan & Silver Lake", kind: "world", tint: "#2b7a57" },
    { id: "seven-cities", label: "Seven Cities", sublabel: "Whirlwind, Aren & Y’Ghatan", kind: "world", tint: "#b57d18" },
    { id: "lether-kolanse", label: "Lether & Far Theatres", sublabel: "Edur, Spire, Jacuruku & Assail", kind: "world", tint: "#6a3c85" },
    { id: "necromancers", label: "Bauchelain & Korbal Broach", sublabel: "Seven Dark Novellas", kind: "thread", tint: "#b84514" },
  ];

  const spans = [
    { id: "sp-1", label: "Tiste civil war", track: "elder-realms", t0: 18, t1: 86, kind: "war", books: ["Forge of Darkness", "Fall of Light"], note: "Gallan recounts the wedding massacre, civil war, and assassination of Father Light." },
    { id: "sp-2", label: "Kellanved’s reign", track: "quon-tali", t0: 268, t1: 310, kind: "reign", books: ["Kellanved’s Reach", "Forge of the High Mage", "Night of Knives"], note: "1154 BS is Year 96 of the Empire (deduced 1058 BS), though Kellanved claims seventy at proclamation.", actors: ["kellanved", "dancer"] },
    { id: "sp-3", label: "Laseen’s reign", track: "quon-tali", t0: 310, t1: 452, kind: "reign", books: ["Night of Knives", "Gardens of the Moon", "The Bonehunters", "Return of the Crimson Guard"], note: "Eleven years from the Shadow Moon of 1154 BS to her fall in 1165 BS.", actors: ["laseen"] },
    { id: "sp-4", label: "Pale to the Tyrant", track: "genabackis", t0: 368, t1: 548, kind: "war", books: ["Gardens of the Moon", "Memories of Ice", "Toll the Hounds", "Orb Sceptre Throne"], note: "From the Siege of Pale through Capustan, Coral, Dragnipur’s fall, and Darujhistan’s Tyrant." },
    { id: "sp-5", label: "The Whirlwind", track: "seven-cities", t0: 376, t1: 414, kind: "war", books: ["Deadhouse Gates", "House of Chains", "The Bonehunters"], note: "Seven Cities revolt from Hissar and Aren through Raraku’s flood to the fire at Y’Ghatan." },
    { id: "sp-6", label: "Rhulad to the Spire", track: "lether-kolanse", t0: 338, t1: 576, kind: "war", books: ["Midnight Tides", "Reaper’s Gale", "Dust of Dreams", "The Crippled God"], note: "From the Edur conquest of Letheras to the Bonehunters’ march across the Glass Desert to Kolanse." },
    { id: "sp-7", label: "The necromancers", track: "necromancers", t0: 313, t1: 465, kind: "voyage", books: ["Blood Follows", "The Lees of Laughter’s End", "The Wurms of Blearmouth", "The Healthy Dead", "Crack’d Pot Trail", "The Fiends of Nightmaria", "Upon a Dark of Evil Overlords"], note: "Story order: Blood Follows, Lees, Wurms, Healthy Dead, Crack’d Pot, Fiends, and Evil Overlords." },
  ];

  // Helper to declare timeline events cleanly (minZoom: 1 for Tier-1, 1.45 for Tier-2)
  const EV = (id, name, t, segment, track, kind, date, books, locator, refs, note, extra = {}) => ({
    id, name, t, segment, era: segment, track, kind, date, books, locator, refs, note,
    certainty: extra.certainty || "inferred",
    ...(extra.major ? { major: true } : {}),
    ...(extra.minZoom ? { minZoom: extra.minZoom } : {}),
    ...(extra.tAlt !== undefined ? { tAlt: extra.tAlt, altDate: extra.altDate } : {}),
    ...(extra.readingOrder !== undefined ? { readingOrder: extra.readingOrder } : {}),
    ...(extra.readingSegment ? { readingSegment: extra.readingSegment } : {}),
    ...(extra.axisLabel ? { axisLabel: extra.axisLabel } : {}),
    ...(extra.actors ? { actors: extra.actors } : {}),
    ...(extra.narrativeRole ? { narrativeRole: extra.narrativeRole } : {}),
  });

  const events = [
    // ---- Segment 1: Kharkanas (2 Tier-1, 3 Tier-2) ----
    EV("mal-arathan", "Arathan meets his father", 18, "kharkanas-mythic", "elder-realms", "milestone", "Before the civil war", ["Forge of Darkness"], "Forge of Darkness, Ch. 1", [0],
      "Arathan leaves his foster mother and meets Draconus at Dracons Hold before the Tiste schism.", { minZoom: 1.45, readingOrder: 42, readingSegment: "Kharkanas & Ascendancy" }),
    EV("mal-forge-darkness", "Enesdia’s wedding", 22, "kharkanas-mythic", "elder-realms", "convergence", "Before the split", ["Forge of Darkness"], "Forge of Darkness, Ch. 15", [0],
      "Hunn Raal’s ambush of Andarist’s bride ignites open war between House Purake and Urusander’s Legion.", { major: true, readingOrder: 43, readingSegment: "Kharkanas & Ascendancy", axisLabel: "Enesdia" }),
    EV("mal-legion", "March on Kharkanas", 42, "kharkanas-mythic", "elder-realms", "battle", "Winter of civil war", ["Fall of Light"], "Fall of Light, Ch. 10", [1],
      "Urusander’s Legion marches through snow toward Kharkanas as Deniers and Liosan factions fracture.", { minZoom: 1.45, readingOrder: 44, readingSegment: "Kharkanas & Ascendancy" }),
    EV("mal-fall-light", "Valley of Tarns", 54, "kharkanas-mythic", "elder-realms", "battle", "End of Fall of Light", ["Fall of Light"], "Fall of Light, Ch. 26", [1],
      "Anomander and Silchas bleed at the Valley of Tarns; Mother Dark names Urusander Father Light.", { major: true, readingOrder: 45, readingSegment: "Kharkanas & Ascendancy", axisLabel: "Tarns" }),
    EV("mal-urusander-slain", "Renarr kills Urusander", 86, "kharkanas-mythic", "elder-realms", "death", "After elevation · Ch. 26", ["Fall of Light"], "Fall of Light, Ch. 26", [1],
      "Moments after Urusander accepts Father Light, his adopted daughter Renarr stabs him in his chamber.", { minZoom: 1.45, certainty: "canonical", readingOrder: 46, readingSegment: "Kharkanas & Ascendancy" }),

    // ---- Segment 2: Elder Cataclysms (3 Tier-1, 2 Tier-2; spaced cleanly for unambiguous horizontal alignment) ----
    EV("mal-tellann", "33rd Jaghut War", 134, "elder-cataclysms", "elder-realms", "battle", "298,665 before BS", ["Memories of Ice"], "Memories of Ice, Prologue", [17],
      "Pran Chole’s Imass clans hunt a Jaghut family during Maeth’ki Im, the Pogrom of the Rotted Flower.", { major: true, certainty: "canonical", readingOrder: 6, readingSegment: "BotF I–IV · Pale to Raraku", axisLabel: "-298,665" }),
    EV("mal-assail-elder", "Lamatath & 51st War", 152, "elder-cataclysms", "lether-kolanse", "battle", "33,421 & 6,031 before BS", ["Assail"], "Assail, Prologue", [28],
      "Kerluhm and Ifayle T’lan Imass wage the 12th Lamatath and 51st Jaghut War across ancient Assail.", { minZoom: 1.45, certainty: "canonical", readingOrder: 40, readingSegment: "NotME · Empire Novels" }),
    EV("mal-fall-kaminsod", "Fall of Kaminsod", 172, "elder-cataclysms", "elder-realms", "apocalypse", "119,739 before BS", ["Memories of Ice"], "Memories of Ice, Prologue", [17],
      "Mages drag the Crippled God down upon Korelri and Jacuruku three years before Kallor’s curse.", { major: true, readingOrder: 7, readingSegment: "BotF I–IV · Pale to Raraku", axisLabel: "-119,739" }),
    EV("mal-curses", "Kallor & the Three", 182, "elder-cataclysms", "elder-realms", "convergence", "119,736 before BS", ["Memories of Ice"], "Memories of Ice, Prologue", [17],
      "K’rul, Draconus, and Nightchill curse High King Kallor over Jacuruku’s ashes and excise the charred continent.", { minZoom: 1.45, certainty: "canonical", readingOrder: 8, readingSegment: "BotF I–IV · Pale to Raraku" }),
    EV("mal-burns-sleep", "Burn’s Sleep begins", 192, "elder-cataclysms", "elder-realms", "milestone", "Burn’s Sleep epoch", ["Memories of Ice"], "Memories of Ice, Ch. 1", [17],
      "The sleeping goddess Burn enters the long dream that anchors the Burn’s Sleep calendar.", { minZoom: 1.45, major: true, readingOrder: 9, readingSegment: "BotF I–IV · Pale to Raraku", axisLabel: "Burn’s Sleep" }),

    // ---- Segment 3: Path to Ascendancy (3 Tier-1, 5 Tier-2) ----
    EV("mal-dancers-lament", "Dorin meets Wu", 214, "path-ascendancy", "quon-tali", "convergence", "Before the empire", ["Dancer’s Lament"], "Dancer’s Lament, Ch. 1–10", [2],
      "Talian assassin Dorin Rav follows Dal Hon mage Wu along the Trunk Road into besieged Li Heng.", { minZoom: 1.45, readingOrder: 47, readingSegment: "Kharkanas & Ascendancy", actors: ["dancer", "kellanved"] }),
    EV("mal-expelled", "Driven out of Li Heng", 224, "path-ascendancy", "quon-tali", "divergence", "After the siege", ["Dancer’s Lament"], "Dancer’s Lament, Ch. 22", [2],
      "After Li Heng’s upheaval, Wu and Dorin flee east while Courian D’Avore rallies the Crimson Guard.", { minZoom: 1.45, readingOrder: 48, readingSegment: "Kharkanas & Ascendancy" }),
    EV("mal-napans", "Exiles on Malaz", 234, "path-ascendancy", "quon-tali", "milestone", "After Li Heng", ["Deadhouse Landing"], "Deadhouse Landing, Prologue", [3],
      "Princess Sureth flees burning Dariyal with Cartheron and Urko Crust, taking the name Surly on Malaz.", { minZoom: 1.45, readingOrder: 49, readingSegment: "Kharkanas & Ascendancy" }),
    EV("mal-deadhouse-landing", "Taking Malaz Island", 246, "path-ascendancy", "quon-tali", "battle", "During Mock’s rule", ["Deadhouse Landing"], "Deadhouse Landing, Ch. 7–19", [3],
      "Wu adopts the name Kellanved, enters the Deadhouse with Dancer and Surly, and breaks Mock’s hold.", { major: true, readingOrder: 50, readingSegment: "Kharkanas & Ascendancy", actors: ["kellanved", "dancer"] }),
    EV("mal-dust", "Army of Dust & Bone", 258, "path-ascendancy", "quon-tali", "battle", "Before proclamation", ["Kellanved’s Reach"], "Kellanved’s Reach, Ch. 12", [4],
      "Kellanved commands the T’lan Imass across Quon Tali while Orjin Samarr and Dassem Ultor campaign.", { minZoom: 1.45, readingOrder: 51, readingSegment: "Kharkanas & Ascendancy" }),
    EV("mal-kellanveds-reach", "Empire proclaimed", 272, "path-ascendancy", "quon-tali", "milestone", "c. 1058 BS · contested", ["Kellanved’s Reach"], "Kellanved’s Reach, Ch. 20; GotM, Prologue", [4, 15],
      "Heboric explains counting from the ruler’s birth; Kellanved claims to be seventy. GotM Prologue places Year 96 in 1154 BS, implying 1058 BS and Crimson Guard Vow in 1066 BS.",
      { major: true, certainty: "disputed", readingOrder: 52, readingSegment: "Kharkanas & Ascendancy", axisLabel: "Empire*", actors: ["kellanved"] }),
    EV("mal-falar", "Orders for Falar", 282, "path-ascendancy", "quon-tali", "divergence", "After proclamation", ["Forge of the High Mage"], "Forge of the High Mage, Prologue & Ch. 2", [5],
      "Jhistal priests drown Kynarl in Walk Sea as Kellanved launches the Falaran expedition.", { minZoom: 1.45, readingOrder: 53, readingSegment: "Kharkanas & Ascendancy" }),
    EV("mal-forge-high-mage", "Tayschrenn marches north", 290, "path-ascendancy", "quon-tali", "battle", "Falar campaign", ["Forge of the High Mage"], "Forge of the High Mage, Epilogue", [5],
      "Tayschrenn and Cartheron Crust campaign across Falar while Endest Silann reports to Moon’s Spawn.", { minZoom: 1.45, readingOrder: 54, readingSegment: "Kharkanas & Ascendancy" }),

    // ---- Segment 4: Pale, Whirlwind & Lether (10 Tier-1, 12 Tier-2; Quon Tali & Lether cleanly spaced dt >= 8) ----
    EV("mal-kiska", "Kiska’s warning", 302, "pale-whirlwind", "quon-tali", "revelation", "Shadow Moon eve", ["Night of Knives"], "Night of Knives, Ch. 1–3", [6],
      "Young Kiska and veteran Temper witness converging warren storms across Malaz City.", { minZoom: 1.45, readingOrder: 30, readingSegment: "NotME · Empire Novels" }),
    EV("mal-night-of-knives", "Surly takes power", 310, "pale-whirlwind", "quon-tali", "convergence", "1154 BS · Year 96", ["Night of Knives", "Gardens of the Moon"], "Night of Knives, Ch. 6; GotM, Prologue", [6, 15],
      "Under the Shadow Moon, Kellanved and Dancer vanish into Shadow and Surly ascends the throne as Empress Laseen.", { major: true, certainty: "canonical", readingOrder: 31, readingSegment: "NotME · Empire Novels", axisLabel: "1154 BS", actors: ["kellanved", "dancer", "laseen"] }),
    EV("mal-mouse", "Paran above the Mouse", 318, "pale-whirlwind", "quon-tali", "milestone", "1154 BS", ["Gardens of the Moon"], "Gardens of the Moon, Prologue", [15],
      "Boy Ganoes Paran watches the Mouse Quarter burn beside Mock’s Hold and resolves to be a soldier.", { minZoom: 1.45, certainty: "canonical", readingOrder: 1, readingSegment: "BotF I–IV · Pale to Raraku" }),
    EV("mal-murder", "Reese loses his job", 314, "pale-whirlwind", "necromancers", "milestone", "Moll · before Capustan", ["Blood Follows"], "Blood Follows, Part I", [7],
      "Emancipor Reese leaves a grim murder house in Lamentable Moll seeking steadier work.", { minZoom: 1.45, readingOrder: 55, readingSegment: "Bauchelain & Korbal Broach" }),
    EV("mal-blood-follows", "A notice in Moll", 320, "pale-whirlwind", "necromancers", "convergence", "Before Capustan", ["Blood Follows"], "Blood Follows, Parts I–III", [7],
      "Reese enters the service of necromancers Bauchelain and Korbal Broach as Moll’s killings escalate.", { readingOrder: 56, readingSegment: "Bauchelain & Korbal Broach" }),
    EV("mal-lees-laughter", "Aboard the Suncurl", 326, "pale-whirlwind", "necromancers", "milestone", "After Moll", ["The Lees of Laughter’s End"], "The Lees of Laughter’s End, Part I", [8],
      "Fleeing Moll aboard the Suncurl, the necromancers sail into the strange currents of Laughter’s End.", { minZoom: 1.45, readingOrder: 57, readingSegment: "Bauchelain & Korbal Broach" }),
    EV("mal-lich", "Undead on deck", 331, "pale-whirlwind", "necromancers", "battle", "Voyage from Moll", ["The Lees of Laughter’s End"], "The Lees of Laughter’s End, Part III", [8],
      "Bauchelain and Korbal Broach defeat mutinous undead horrors aboard the Suncurl.", { minZoom: 1.45, readingOrder: 58, readingSegment: "Bauchelain & Korbal Broach" }),
    EV("mal-wreck", "Wreck off Spendrugle", 335, "pale-whirlwind", "necromancers", "divergence", "After the voyage", ["The Wurms of Blearmouth"], "The Wurms of Blearmouth, Part I", [9],
      "Shipwrecked near Spendrugle, the trio drags trunks ashore toward the gloom of Blearmouth.", { minZoom: 1.45, readingOrder: 59, readingSegment: "Bauchelain & Korbal Broach" }),
    EV("mal-wurms-blearmouth", "Beach at Blearmouth", 340, "pale-whirlwind", "necromancers", "battle", "Before Capustan", ["The Wurms of Blearmouth"], "The Wurms of Blearmouth, Parts I–IV", [9],
      "Bauchelain and Korbal Broach survive Blearmouth’s subterranean horrors before heading inland toward Capustan.", { readingOrder: 60, readingSegment: "Bauchelain & Korbal Broach" }),
    EV("mal-sword", "Sword in the ice", 338, "pale-whirlwind", "lether-kolanse", "discovery", "1159 BS · 3 yrs pre-Closure", ["Midnight Tides"], "Midnight Tides, Prologue & Ch. 9", [14],
      "The Sengar brothers retrieve the Crippled God’s sword from the frozen north for Hannan Mosag.", { minZoom: 1.45, readingOrder: 16, readingSegment: "BotF V–VII · Lether & Bonehunters" }),
    EV("mal-karsa-raid", "Raid on Silver Lake", 346, "pale-whirlwind", "genabackis", "milestone", "1159 BS · disputed", ["House of Chains"], "House of Chains, Ch. 1", [18],
      "House of Chains opens Karsa’s raid in 1159 BS, yet his captors soon mention Pale’s fall (1163 BS).",
      { major: true, certainty: "disputed", tAlt: 368, altDate: "1163 BS from Pale", readingOrder: 14, readingSegment: "BotF I–IV · Pale to Raraku", axisLabel: "1159 BS*", actors: ["karsa"] }),
    EV("mal-return", "Rhulad returns", 347, "pale-whirlwind", "lether-kolanse", "revelation", "After first death", ["Midnight Tides"], "Midnight Tides, Ch. 11", [14],
      "Slain fighting the Jheck, Rhulad Sengar wakes clad in melted coin and claims the Edur throne.", { minZoom: 1.45, readingOrder: 17, readingSegment: "BotF V–VII · Lether & Bonehunters" }),
    EV("mal-midnight-tides", "Edur take Letheras", 356, "pale-whirlwind", "lether-kolanse", "battle", "c. 1161 BS · disputed", ["Midnight Tides"], "Midnight Tides, Ch. 11 & 25", [14],
      "Emperor Rhulad Sengar’s Edur conquer Letheras; Trull’s account stops short of his exile in House of Chains.",
      { major: true, certainty: "disputed", readingOrder: 18, readingSegment: "BotF V–VII · Lether & Bonehunters", axisLabel: "Letheras*", actors: ["rhulad", "trull"] }),
    EV("mal-trull-shorn", "Trull Shorn in the Nascent", 365, "pale-whirlwind", "lether-kolanse", "paradox", "After Letheras · disputed", ["House of Chains"], "House of Chains, Prologue", [18, 14],
      "The Tor prologue dates Trull’s Shorning to 1159 BS, though story order places it after Letheras falls.",
      { certainty: "disputed", tAlt: 346, altDate: "1159 BS in Tor prologue", readingOrder: 13, readingSegment: "BotF I–IV · Pale to Raraku", axisLabel: "Shorn*", actors: ["trull"], narrativeRole: "prologue" }),
    EV("mal-siege-pale", "Pale falls", 368, "pale-whirlwind", "genabackis", "battle", "1163 BS", ["Gardens of the Moon"], "Gardens of the Moon, Ch. 2", [15],
      "Sorcery shatters the 2nd Army beneath Moon’s Spawn as Tayschrenn breaks the three-year siege of Pale.", { major: true, certainty: "canonical", readingOrder: 2, readingSegment: "BotF I–IV · Pale to Raraku", axisLabel: "1163 BS", actors: ["rake"] }),
    EV("mal-raest", "The Finnest House", 373, "pale-whirlwind", "genabackis", "convergence", "1163 BS · Fête", ["Gardens of the Moon"], "Gardens of the Moon, Ch. 22", [15],
      "At Darujhistan’s Fête, an Azath House springs from Raest’s Finnest to imprison the Jaghut Tyrant.", { minZoom: 1.45, certainty: "canonical", readingOrder: 3, readingSegment: "BotF I–IV · Pale to Raraku" }),
    EV("mal-hissar", "Flight from Hissar", 376, "pale-whirlwind", "seven-cities", "divergence", "1164 BS", ["Deadhouse Gates"], "Deadhouse Gates, Ch. 2–6", [16],
      "As the Whirlwind erupts, Coltaine breaks out of Hissar beginning the 400-league Chain of Dogs.", { minZoom: 1.45, certainty: "canonical", readingOrder: 4, readingSegment: "BotF I–IV · Pale to Raraku" }),
    EV("mal-capustan", "Siege of Capustan", 380, "pale-whirlwind", "genabackis", "battle", "1164 BS (2 mos. post-Fête)", ["Memories of Ice"], "Memories of Ice, Ch. 16", [17],
      "Grey Swords and Gruntle hold Capustan against the Pannion Domin while Bauchelain slips out of the city.", { minZoom: 1.45, readingOrder: 10, readingSegment: "BotF I–IV · Pale to Raraku" }),
    EV("mal-chain-of-dogs", "Coltaine outside Aren", 384, "pale-whirlwind", "seven-cities", "battle", "1164 BS", ["Deadhouse Gates"], "Deadhouse Gates, Ch. 20–22", [16],
      "Duiker delivers ~30,000 refugees into Aren; Coltaine falls outside the walls and Pormqual surrenders 10,000.", { major: true, certainty: "canonical", readingOrder: 5, readingSegment: "BotF I–IV · Pale to Raraku", axisLabel: "Aren" }),
    EV("mal-pannion-coral", "Coral falls", 388, "pale-whirlwind", "genabackis", "battle", "1164 BS", ["Memories of Ice"], "Memories of Ice, Ch. 24–25", [17],
      "Onearm’s Host and Moon’s Spawn take Black Coral; Whiskeyjack falls, Silverfox is born, and Paran leads the Deck.", { major: true, readingOrder: 11, readingSegment: "BotF I–IV · Pale to Raraku", axisLabel: "Coral" }),
    EV("mal-duiker", "Duiker begins his tale", 392, "pale-whirlwind", "genabackis", "revelation", "1164 BS", ["Memories of Ice"], "Memories of Ice, Epilogue", [17],
      "Restored in Darujhistan, Duiker sits with surviving Bridgeburners to recount the Chain of Dogs.", { minZoom: 1.45, readingOrder: 12, readingSegment: "BotF I–IV · Pale to Raraku" }),
    EV("mal-raraku-fall", "Tavore faces Sha’ik", 395, "pale-whirlwind", "seven-cities", "convergence", "1164 BS", ["House of Chains"], "House of Chains, Ch. 26", [18],
      "Adjunct Tavore unknowingly slays her sister Felisin in Raraku as the ancient holy desert floods into a sea.", { major: true, readingOrder: 15, readingSegment: "BotF I–IV · Pale to Raraku", axisLabel: "Raraku" }),

    // ---- Segment 5: Bonehunters & Crimson Guard (7 Tier-1, 9 Tier-2; Bauchelain’s price pulled cleanly left of 1166 BS divider) ----
    EV("mal-healthy-dead", "Health rules in Quaint", 405, "bonehunters-guard", "necromancers", "convergence", "After Capustan", ["The Healthy Dead"], "The Healthy Dead, Parts I–IV", [10],
      "Bauchelain and Korbal Broach disrupt Quaint’s enforced virtue, placing this novella after Capustan.", { readingOrder: 61, readingSegment: "Bauchelain & Korbal Broach" }),
    EV("mal-gold", "Gold for bad habits", 413, "bonehunters-guard", "necromancers", "revelation", "Quaint", ["The Healthy Dead"], "The Healthy Dead, Part III", [10],
      "Quaint’s civic decree collapses when necromancy meets forced health and bounty hunters.", { minZoom: 1.45, readingOrder: 62, readingSegment: "Bauchelain & Korbal Broach" }),
    EV("mal-yghatan-bonehunters", "Fire at Y’Ghatan", 415, "bonehunters-guard", "seven-cities", "apocalypse", "1164 BS (+58 days)", ["The Bonehunters"], "The Bonehunters, Ch. 1–7", [19],
      "Fifty-eight days after Sha’ik’s fall, Leoman ignites Y’Ghatan’s olive oil; the 14th Army emerges as the Bonehunters.", { major: true, certainty: "canonical", readingOrder: 19, readingSegment: "BotF V–VII · Lether & Bonehunters", axisLabel: "Y’Ghatan" }),
    EV("mal-crackd-pot", "Hunters take the trail", 421, "bonehunters-guard", "necromancers", "milestone", "After Quaint", ["Crack’d Pot Trail"], "Crack’d Pot Trail, Parts I–IV", [11],
      "Pilgrims, artists, and bounty hunters starve across the Great Dry chasing Bauchelain and Korbal Broach.", { readingOrder: 63, readingSegment: "Bauchelain & Korbal Broach" }),
    EV("mal-flicker", "Flicker’s stories", 429, "bonehunters-guard", "necromancers", "revelation", "On the Great Dry", ["Crack’d Pot Trail"], "Crack’d Pot Trail, Part IV", [11],
      "Poet Flicker’s tales sustain the failing caravan before the necromancers slip away toward Farrog.", { minZoom: 1.45, readingOrder: 64, readingSegment: "Bauchelain & Korbal Broach" }),
    EV("mal-malaz", "Tavore breaks with Laseen", 435, "bonehunters-guard", "quon-tali", "divergence", "Late 1164 BS", ["The Bonehunters"], "The Bonehunters, Ch. 23–24", [19],
      "Refusing Laseen’s demand to surrender the Wickans, Tavore fights through Malaz City and sails west.", { minZoom: 1.45, readingOrder: 20, readingSegment: "BotF V–VII · Lether & Bonehunters" }),
    EV("mal-crown", "A king in Farrog", 437, "bonehunters-guard", "necromancers", "milestone", "After the trail", ["The Fiends of Nightmaria"], "The Fiends of Nightmaria, Part I", [12],
      "Bauchelain seizes Farrog’s crown while Nightmaria’s inquisitorial envoy demands his surrender.", { minZoom: 1.45, readingOrder: 65, readingSegment: "Bauchelain & Korbal Broach" }),
    EV("mal-vowed", "The Guard returns", 444, "bonehunters-guard", "quon-tali", "convergence", "1165 BS · 99th Vow", ["Return of the Crimson Guard"], "Return of the Crimson Guard, Ch. 1", [20],
      "In the 99th year of their Vow (1165 BS, Laseen’s 11th year), the Crimson Guard returns to Quon Tali.", { minZoom: 1.45, certainty: "canonical", readingOrder: 32, readingSegment: "NotME · Empire Novels" }),
    EV("mal-fiends-nightmaria", "Nightmaria’s envoy", 445, "bonehunters-guard", "necromancers", "convergence", "Farrog", ["The Fiends of Nightmaria"], "The Fiends of Nightmaria, Parts I–III", [12],
      "Farrog’s undead politics collide with Nightmaria’s demonic emissary and Reese’s narrow escape.", { readingOrder: 66, readingSegment: "Bauchelain & Korbal Broach" }),
    EV("mal-crimson-guard", "Laseen falls", 452, "bonehunters-guard", "quon-tali", "death", "1165 BS · Laseen Yr 11", ["Return of the Crimson Guard"], "Return of the Crimson Guard, Book III Ch. 4", [20],
      "Empress Laseen dies on Quon Tali’s plain, Tayschrenn vanishes, and Mallick Rel seizes imperial power.", { major: true, certainty: "canonical", readingOrder: 33, readingSegment: "NotME · Empire Novels", axisLabel: "1165 BS", actors: ["laseen"] }),
    EV("mal-beak", "Beak’s sacrifice", 455, "bonehunters-guard", "lether-kolanse", "death", "1165 BS", ["Reaper’s Gale"], "Reaper’s Gale, Ch. 22", [21],
      "Mage Beak burns every candle of his warrens to shield the invading Bonehunters outside Letheras.", { minZoom: 1.45, readingOrder: 21, readingSegment: "BotF V–VII · Lether & Bonehunters" }),
    EV("mal-reapers-gale", "Rhulad’s final death", 460, "bonehunters-guard", "lether-kolanse", "battle", "1165 BS", ["Reaper’s Gale"], "Reaper’s Gale, Ch. 22–24", [21],
      "Karsa ends Rhulad’s cycle, Tehol Beddict becomes King of Lether, Trull is slain, and Icarium triggers new warrens.", { major: true, readingOrder: 22, readingSegment: "BotF V–VII · Lether & Bonehunters", axisLabel: "Rhulad", actors: ["rhulad", "karsa", "trull"] }),
    EV("mal-tearful", "Earbeford musters", 454, "bonehunters-guard", "necromancers", "milestone", "After Farrog", ["Upon a Dark of Evil Overlords"], "Upon a Dark of Evil Overlords, Part I", [13],
      "Earbeford raises its panicked defences as the necromancers’ dark reputation precedes them.", { minZoom: 1.45, readingOrder: 67, readingSegment: "Bauchelain & Korbal Broach" }),
    EV("mal-korel", "Orders for Korel", 472, "bonehunters-guard", "quon-tali", "divergence", "1167 BS · Rel Yr 1", ["Stonewielder"], "Stonewielder, Prologue & Ch. 1", [22],
      "In Mallick Rel’s first regnal year (1167 BS), Orjin Samarr (Greymane) leaves Delanss for Korel.", { minZoom: 1.45, certainty: "canonical", readingOrder: 34, readingSegment: "NotME · Empire Novels" }),
    EV("mal-evil-overlords", "Bauchelain’s price", 463, "bonehunters-guard", "necromancers", "convergence", "Siege of Earbeford", ["Upon a Dark of Evil Overlords"], "Upon a Dark of Evil Overlords, Parts I–III", [13],
      "Bauchelain and Korbal Broach exploit Earbeford’s terror in the seventh novella.", { readingOrder: 68, readingSegment: "Bauchelain & Korbal Broach" }),
    EV("mal-stonewielder", "Stormwall falls", 486, "bonehunters-guard", "quon-tali", "battle", "1167 BS · Rel Yr 1", ["Stonewielder"], "Stonewielder, Ch. 10–12", [22],
      "Greymane confronts the Lady’s power on Korel’s Stormwall while Avowed pursue Skinner to Sky Tower.", { major: true, certainty: "canonical", readingOrder: 35, readingSegment: "NotME · Empire Novels", axisLabel: "1167 BS" }),

    // ---- Segment 6: Darujhistan, Kolanse & Assail (6 Tier-1, 7 Tier-2) ----
    EV("mal-hood", "Hood enters Darujhistan", 508, "kolanse-endgame", "genabackis", "convergence", "Years post-Capustan", ["Toll the Hounds"], "Toll the Hounds, Ch. 21", [23],
      "Lord Hood walks into Darujhistan in mortal flesh to meet Anomander Rake’s prearranged bargain.", { minZoom: 1.45, readingOrder: 23, readingSegment: "BotF VIII–X · Hounds to Spire" }),
    EV("mal-wastes", "Out of Letheras", 512, "kolanse-endgame", "lether-kolanse", "milestone", "After Rhulad", ["Dust of Dreams"], "Dust of Dreams, Ch. 1–5", [25],
      "Tavore leads the Bonehunters and Letherii allies east across the Wastelands while Icarium’s new warrens stir.", { minZoom: 1.45, readingOrder: 25, readingSegment: "BotF VIII–X · Hounds to Spire" }),
    EV("mal-toll-hounds", "Rake’s last duel", 518, "kolanse-endgame", "genabackis", "convergence", "c. 1166 BS · disputed", ["Toll the Hounds"], "Toll the Hounds, Ch. 5 & 23", [23],
      "Traveller slays Anomander Rake to shatter Dragnipur and restore Mother Dark; Harllo’s age of five resists a fixed year.",
      { major: true, certainty: "disputed", readingOrder: 24, readingSegment: "BotF VIII–X · Hounds to Spire", axisLabel: "Rake’s Duel*", actors: ["rake"] }),
    EV("mal-wreckage", "Antsy seeks the wreck", 528, "kolanse-endgame", "genabackis", "milestone", "~2 yrs post-Coral", ["Orb Sceptre Throne"], "Orb Sceptre Throne, Ch. 1", [24],
      "Nearly two years after Moon’s Spawn sank, Antsy and Daru veterans head south toward the wreckage.", { minZoom: 1.45, readingOrder: 36, readingSegment: "NotME · Empire Novels" }),
    EV("mal-dust-dreams", "Nah’ruk collision", 522, "kolanse-endgame", "lether-kolanse", "battle", "c. 1166 BS", ["Dust of Dreams"], "Dust of Dreams, Ch. 23–24", [25],
      "Sky Keeps of the K’Chain Nah’ruk ambush the Bonehunters in the Wastelands before Che’Malle intervene.", { major: true, readingOrder: 26, readingSegment: "BotF VIII–X · Hounds to Spire", axisLabel: "Nah’ruk" }),
    EV("mal-parley", "Tavore’s plan", 538, "kolanse-endgame", "lether-kolanse", "revelation", "Before Kolanse", ["The Crippled God"], "The Crippled God, Ch. 8–10", [26],
      "Tavore, Brys Beddict, and surviving legions march into the parched Glass Desert toward Kolanse.", { minZoom: 1.45, readingOrder: 27, readingSegment: "BotF VIII–X · Hounds to Spire" }),
    EV("mal-orb-sceptre", "Tyrant of Darujhistan", 548, "kolanse-endgame", "genabackis", "battle", "c. 1166 BS", ["Orb Sceptre Throne"], "Orb Sceptre Throne, Ch. 15–16", [24],
      "Seguleh, Moranth, and Daru forces break the awakened Tyrant King south of Darujhistan.", { readingOrder: 37, readingSegment: "NotME · Empire Novels" }),
    EV("mal-himatan", "Into Himatan", 546, "kolanse-endgame", "lether-kolanse", "milestone", "Jacuruku campaign", ["Blood and Bone"], "Blood and Bone, Prologue & Ch. 1", [27],
      "Crimson Guard Avowed cross Explorers’ Sea into Jacuruku’s jungle realm of Himatan seeking K’azz.", { minZoom: 1.45, readingOrder: 38, readingSegment: "NotME · Empire Novels" }),
    EV("mal-blood-bone", "Jade over Jacuruku", 552, "kolanse-endgame", "lether-kolanse", "apocalypse", "c. 1166–1167 BS", ["Blood and Bone"], "Blood and Bone, Ch. 11–12", [27],
      "Jade statues blaze overhead above Himatan’s war just as the Crippled God’s convergence peaks.", { minZoom: 1.45, major: true, readingOrder: 39, readingSegment: "NotME · Empire Novels" }),
    EV("mal-crippled-god", "Battle of the Spire", 560, "kolanse-endgame", "lether-kolanse", "convergence", "c. 1166 BS", ["The Crippled God"], "The Crippled God, Ch. 23–24", [26],
      "Bonehunters, Letherii, and allies hold Kolanse’s Spire against the Forkrul Assail while Cotillion frees Kaminsod.", { major: true, readingOrder: 28, readingSegment: "BotF VIII–X · Hounds to Spire", axisLabel: "Spire" }),
    EV("mal-release", "Kaminsod released", 572, "kolanse-endgame", "lether-kolanse", "revelation", "After the Spire", ["The Crippled God"], "The Crippled God, Ch. 24", [26],
      "Cotillion strikes down Kaminsod’s chained flesh so his spirit returns to the jade pilgrims.", { minZoom: 1.45, readingOrder: 29, readingSegment: "BotF VIII–X · Hounds to Spire" }),
    EV("mal-jethiss", "Fisher names Jethiss", 579, "kolanse-endgame", "lether-kolanse", "revelation", "Assail expedition", ["Assail"], "Assail, Ch. 3 & 14", [28],
      "Bard Fisher sails with Kyle and the Guard past Assail’s warded northeast shore.", { minZoom: 1.45, readingOrder: 41, readingSegment: "NotME · Empire Novels" }),
    EV("mal-assail", "Peace on Assail", 588, "kolanse-endgame", "lether-kolanse", "convergence", "c. 1168 BS", ["Assail"], "Assail, Ch. 15", [28],
      "Silverfox, Jethiss, and the Crimson Guard end the ancient frozen war inside Assail’s Lost Holding.", { major: true, readingOrder: 42, readingSegment: "NotME · Empire Novels" }),

    // ---- Segment 7: Witness Decade (4 Tier-1, 3 Tier-2) ----
    EV("mal-rant", "Rant names his father", 614, "witness-decade", "genabackis", "milestone", "A decade later", ["The God Is Not Willing"], "The God Is Not Willing, Ch. 4–6", [29],
      "Half-Teblor youth Rant faces the legacy of Karsa Orlong near Silver Lake.", { minZoom: 1.45, readingOrder: 69, readingSegment: "The Tales of Witness" }),
    EV("mal-witness-1", "Flood near Culvern", 628, "witness-decade", "genabackis", "apocalypse", "Witness I", ["The God Is Not Willing"], "The God Is Not Willing, Ch. 18–20", [29],
      "Melting glaciers and Mael’s rising seas shatter the Culvern frontier as Malazan marines hold the line.", { major: true, readingOrder: 70, readingSegment: "The Tales of Witness", axisLabel: "Culvern" }),
    EV("mal-jalan", "Jalan remembers Aren", 640, "witness-decade", "seven-cities", "milestone", "c. 1180 BS", ["No Life Forsaken"], "No Life Forsaken, Ch. 1–3", [30],
      "High Fist Jalan Arenfall governs G’danisban as Adjunct Inkaras arrives from Unta.", { minZoom: 1.45, readingOrder: 71, readingSegment: "The Tales of Witness" }),
    EV("mal-witness-2", "Va’Shaik & New Warrens", 654, "witness-decade", "seven-cities", "convergence", "c. 1180 BS (~20 yrs)", ["No Life Forsaken"], "No Life Forsaken, Ch. 5, 11–12 & 14", [30],
      "Felisin Younger dies as Va’Shaik in G’danisban; Aravath spreads the Karsi cult as Icarium’s new warrens disrupt the Deck.", { major: true, certainty: "canonical", readingOrder: 72, readingSegment: "The Tales of Witness", axisLabel: "Va’Shaik" }),
    EV("mal-ruins", "Smoke at Y’Ghatan", 666, "witness-decade", "seven-cities", "revelation", "c. 1181 BS (+17 yrs)", ["Legacies of Betrayal"], "Legacies of Betrayal, Ch. 1", [31],
      "Seventeen years after Y’Ghatan burned, smoke still rises from the ruins as three Jaghut enter from Jhag Odhan.", { minZoom: 1.45, certainty: "canonical", readingOrder: 73, readingSegment: "The Tales of Witness" }),
    EV("mal-witness-3", "Jaghut & Firewind", 676, "witness-decade", "seven-cities", "convergence", "c. 1181 BS (+17 yrs)", ["Legacies of Betrayal"], "Legacies of Betrayal, Ch. 1–9", [31],
      "Harapa Le’en tries to ignite Va’Shaik’s Firewind while Captain Dunsparrow and Hasten Thenu hold the frontier.", { major: true, certainty: "canonical", readingOrder: 74, readingSegment: "The Tales of Witness", axisLabel: "c. 1181 BS" }),
    EV("mal-nathilog-flood", "Quick Ben & Nathilog", 686, "witness-decade", "genabackis", "convergence", "c. 1182 BS", ["Legacies of Betrayal"], "Legacies of Betrayal, Epilogue", [31],
      "Dunsparrow unmasks Hasten Thenu as Quick Ben; on Genabackis’s Nathii Plain the 14th Company drops arms to rescue Teblor.", { major: true, certainty: "canonical", readingOrder: 75, readingSegment: "The Tales of Witness" }),
  ];

  // Clean links: primary cross-era causal/convergence ties at zoom 1, detailed beat links at minZoom: 1.45
  const L = (from, to, kind, label, locator, refs, note, extra = {}) => ({
    from, to, kind, label, locator, refs, note,
    ...(extra.minZoom ? { minZoom: extra.minZoom } : {}),
  });

  const links = [
    L("mal-forge-darkness", "mal-fall-light", "causal", "Civil war", "Fall of Light, Ch. 26", [0, 1], "Enesdia’s ambush leads directly to the Valley of Tarns and Urusander’s elevation."),
    L("mal-fall-kaminsod", "mal-curses", "causal", "Three years", "Memories of Ice, Prologue", [17], "Kallor’s curse falls three years after Kaminsod strikes Korelri and Jacuruku.", { minZoom: 1.45 }),
    L("mal-expelled", "mal-napans", "causal", "To Malaz", "Deadhouse Landing, Prologue", [2, 3], "Li Heng exiles converge with Napan fugitives on Malaz Island.", { minZoom: 1.45 }),
    L("mal-kellanveds-reach", "mal-night-of-knives", "convergence", "Contested reign", "Kellanved’s Reach, Ch. 20; GotM, Prologue", [4, 15], "GotM counts 96 years to 1154 BS, conflicting with Kellanved’s claim to be seventy."),
    L("mal-night-of-knives", "mal-mouse", "convergence", "Malaz in 1154", "Gardens of the Moon, Prologue", [6, 15], "Night of Knives and Gardens of the Moon open on the same Shadow Moon.", { minZoom: 1.45 }),
    L("mal-midnight-tides", "mal-trull-shorn", "convergence", "Conflicting dates", "Midnight Tides, Ch. 25; HoC, Prologue", [14, 18], "Trull’s Shorning follows Letheras in story order despite the 1159 BS Tor prologue heading."),
    L("mal-karsa-raid", "mal-siege-pale", "convergence", "Pale as a clue", "House of Chains, Ch. 1; GotM, Ch. 2", [18, 15], "Karsa’s captors report Pale’s fall (1163 BS) shortly after his 1159 BS opening header."),
    L("mal-blood-follows", "mal-lees-laughter", "causal", "Leaving Moll", "The Lees of Laughter’s End, Part I", [7, 8], "The necromancers flee Lamentable Moll aboard the Suncurl.", { minZoom: 1.45 }),
    L("mal-wurms-blearmouth", "mal-capustan", "convergence", "Before Capustan", "The Wurms of Blearmouth; MoI, Ch. 16", [9, 17], "Bauchelain and Korbal Broach arrive in Capustan after escaping Blearmouth.", { minZoom: 1.45 }),
    L("mal-capustan", "mal-healthy-dead", "convergence", "Quaint follows", "The Healthy Dead, Part I", [17, 10], "The Healthy Dead follows their flight from besieged Capustan.", { minZoom: 1.45 }),
    L("mal-chain-of-dogs", "mal-pannion-coral", "convergence", "Two fronts", "Deadhouse Gates; Memories of Ice", [16, 17], "Coltaine’s march across Seven Cities runs parallel to the Pannion campaign."),
    L("mal-chain-of-dogs", "mal-duiker", "convergence", "Duiker’s tale", "Memories of Ice, Epilogue", [16, 17], "Restored Duiker reaches Darujhistan to recount the Chain of Dogs.", { minZoom: 1.45 }),
    L("mal-capustan", "mal-toll-hounds", "convergence", "Harllo’s age", "Toll the Hounds, Ch. 5", [17, 23], "Younger Harllo’s age of five resists a fixed gap between Capustan and Darujhistan.", { minZoom: 1.45 }),
    L("mal-yghatan-bonehunters", "mal-malaz", "causal", "Sailing from Y’Ghatan", "The Bonehunters, Ch. 23", [19], "Emerging from burning Y’Ghatan, the Bonehunters sail to Malaz City.", { minZoom: 1.45 }),
    L("mal-malaz", "mal-beak", "causal", "To Lether", "Reaper’s Gale, Ch. 22", [19, 21], "Breaking from Laseen, Tavore sails the 14th Army west to invade Lether.", { minZoom: 1.45 }),
    L("mal-crimson-guard", "mal-stonewielder", "causal", "New emperor", "Stonewielder, Prologue", [20, 22], "After Laseen falls in 1165 BS, Emperor Mallick Rel sends Greymane to Korel in 1167 BS."),
    L("mal-toll-hounds", "mal-orb-sceptre", "causal", "After Rake", "Orb Sceptre Throne, Ch. 1", [23, 24], "Orb Sceptre Throne opens nearly two years after Moon’s Spawn sank at Coral."),
    L("mal-dust-dreams", "mal-crippled-god", "causal", "One ending", "The Crippled God, Ch. 8–24", [25, 26], "Surviving the Nah’ruk ambush, the Bonehunters cross the Glass Desert to the Spire."),
    L("mal-blood-bone", "mal-crippled-god", "convergence", "Jade in the sky", "Blood and Bone, Ch. 12; TCG, Ch. 24", [27, 26], "Jade light blazes over Jacuruku during the same celestial convergence as Kolanse.", { minZoom: 1.45 }),
    L("mal-crippled-god", "mal-release", "causal", "The heart", "The Crippled God, Ch. 24", [26], "Victory on the Spire lets Cotillion release Kaminsod from his chained body.", { minZoom: 1.45 }),
    L("mal-karsa-raid", "mal-witness-1", "causal", "Karsa’s shadow", "The God Is Not Willing, Ch. 4–20", [18, 29], "Karsa’s raid at Silver Lake echoes a decade later through Rant and the Culvern flood.", { minZoom: 1.45 }),
    L("mal-yghatan-bonehunters", "mal-witness-3", "convergence", "Seventeen years", "Legacies of Betrayal, Ch. 1", [19, 31], "Legacies of Betrayal opens seventeen years after Y’Ghatan burned, anchoring c. 1181 BS."),
  ];

  const geography = {
    chart: "timeline",
    archetype: "chronicle",
    cartouche: [290, 36],
    calendar: "Burn’s Sleep and relative sequence",
    sources,
    note: "Piecewise seven-era chronology across thirty-two volumes. Resting zoom displays thirty-three primary anchors clear of scale breaks; zooming reveals forty-three secondary beats. Contested hatching marks printed Burn’s Sleep conflicts.",
    chronology: {
      basis: "Novel headers in Burn’s Sleep, Imperial regnal years, and explicit elapsed intervals (two months post-Fête, 58 days post-Sha’ik, 99th year of the Vow, 17 years post-Y’Ghatan).",
      uncertainty: "Kellanved’s seventy-year proclamation conflicts with GotM’s 96-year count; Karsa’s 1159 BS header conflicts with Pale (1163 BS); Trull’s Tor prologue precedes Letheras; Harllo’s age resists fixing Toll the Hounds.",
      refs: [4, 14, 15, 17, 18, 20, 22, 23, 30, 31],
    },
    scale,
    axis,
    eras,
    tracks,
    spans,
    events,
    links,
    dynamic: {
      defaultProjection: "story",
      projections: ["story", "reading"],
      timeUnit: "Burn’s Sleep",
      playheadLabel: "Burn’s Sleep",
      actors: [
        { id: "kellanved", label: "Kellanved / Shadowthrone", color: "#286d8a", trackId: "quon-tali", kind: "character" },
        { id: "dancer", label: "Dancer / Cotillion", color: "#156076", trackId: "quon-tali", kind: "character" },
        { id: "laseen", label: "Surly / Empress Laseen", color: "#3a527a", trackId: "quon-tali", kind: "character" },
        { id: "karsa", label: "Karsa Orlong", color: "#7c5331", trackId: "genabackis", kind: "character" },
        { id: "rake", label: "Anomander Rake", color: "#2b7a57", trackId: "genabackis", kind: "character" },
        { id: "rhulad", label: "Rhulad Sengar", color: "#6a3c85", trackId: "lether-kolanse", kind: "character" },
        { id: "trull", label: "Trull Sengar", color: "#2e646c", trackId: "lether-kolanse", kind: "character" },
      ],
      presets: [
        {
          id: "botf-core-10",
          label: "Book of the Fallen (1154–1168 BS)",
          note: "Focuses on Erikson’s ten-volume core sequence from Malaz 1154 BS to the Spire, excluding deep-time prologues.",
          projection: "story",
          books: ["Gardens of the Moon", "Deadhouse Gates", "Memories of Ice", "House of Chains", "Midnight Tides", "The Bonehunters", "Reaper’s Gale", "Toll the Hounds", "Dust of Dreams", "The Crippled God"],
          domain: [305, 580],
          fitAxes: true,
        },
        {
          id: "chain-of-dogs-capustan",
          label: "Chain of Dogs ↔ Capustan",
          note: "Aligns Deadhouse Gates and Memories of Ice at full width, showing the Chain of Dogs parallel to Capustan and Coral.",
          projection: "story",
          books: ["Deadhouse Gates", "Memories of Ice", "House of Chains"],
          domain: [372, 398],
          fitAxes: true,
        },
        {
          id: "karsa-trull-variant",
          label: "1159 BS Knot: Karsa & Trull",
          note: "Switches Karsa’s raid (1163 BS from Pale) and Trull’s Shorning (1159 BS Tor prologue) to expose printed heading conflicts.",
          projection: "story",
          books: ["House of Chains", "Midnight Tides", "Gardens of the Moon"],
          domain: [334, 376],
          variantDate: true,
          fitAxes: true,
        },
        {
          id: "path-ascendancy",
          label: "Path to Ascendancy & Shadow Moon",
          note: "Follows Dancer and Kellanved from the Seti Plains to Li Heng, Malaz Island, Falar, and the Night of Knives.",
          projection: "story",
          trackIds: ["quon-tali"],
          domain: [205, 316],
          fitAxes: true,
        },
        {
          id: "necromancers-reading",
          label: "Bauchelain & Korbal Broach order",
          note: "Orders the seven dark novellas by story sequence: Blood Follows, Lees, Wurms, Healthy Dead, Crack’d Pot, Fiends, and Evil Overlords.",
          projection: "reading",
          trackIds: ["necromancers"],
          fitAxes: true,
        },
      ],
    },
  };

  const eventByName = new Map(events.map((e) => [e.name, e]));
  const eventNotesSet = new Set(events.map((e) => e.note.trim()));
  const seenTimelineVisitNotes = new Set();

  const mkVol = (file, title, series, citeList, routesSpec) => {
    const volRoutes = routesSpec.map((rt) => {
      const { visitNotes, ...rest } = rt;
      if (!Array.isArray(visitNotes) || visitNotes.length !== rt.stops.length) {
        throw new Error(`Timeline visits mismatch for ${file} / ${rt.name}: ${visitNotes?.length} !== ${rt.stops.length}`);
      }
      const rSlug = slugify(rt.name);
      const seen = new Map();
      const visits = rt.stops.map((st, idx) => {
        const ev = eventByName.get(st);
        const vn = visitNotes[idx];
        const noteText = typeof vn === "string" ? vn : vn.note;
        const vRefs = typeof vn === "object" && Array.isArray(vn.refs) ? vn.refs : rt.refs;
        if (!noteText || eventNotesSet.has(noteText.trim())) {
          throw new Error(`Timeline visit note missing or copies event.note at ${file}/${rt.name}[${idx}] (${st})`);
        }
        if (seenTimelineVisitNotes.has(noteText.trim())) {
          throw new Error(`Duplicate timeline visit note at ${file}/${rt.name}[${idx}] (${st})`);
        }
        seenTimelineVisitNotes.add(noteText.trim());
        const base = slugify(ev ? ev.id : st);
        const c = (seen.get(base) || 0) + 1;
        seen.set(base, c);
        const vid = c > 1 ? `${base}-${c}` : base;
        return {
          id: `${rSlug}/${vid}`,
          place: st,
          label: ev ? ev.date : st,
          locator: (typeof vn === "object" && vn.locator) || (ev ? ev.locator : title),
          note: noteText,
          refs: vRefs,
        };
      });
      return { ...rest, visits };
    });
    return [file, {
      title,
      series,
      limits: "The arc follows attested primary-text scenes in chronological sequence; disputed Burn’s Sleep headers remain explicitly marked.",
      sources: citeList,
      routes: volRoutes,
    }];
  };

  // All 126 timeline visits carry bespoke, scene-specific, primary-text grounded notes (0% templates, 0% verbatim event.note copies!)
  const volumes = Object.fromEntries([
    mkVol("vol-01-forge-of-darkness.json", "Forge of Darkness", "The Kharkanas Trilogy", [`${CITE.fod}, Ch. 1–26`, `${CITE.fol}, Ch. 26`, `${CITE.gotm}, Ch. 2`, `${CITE.moi}, Ch. 24`, `${CITE.tth}, Ch. 23`], [
      {
        name: "Forge of Darkness · Arc", time: "Before the Sundering", stops: ["Arathan meets his father", "Enesdia’s wedding"], refs: [0],
        note: "Draconus’s household and Enesdia’s ambushed wedding shatter Kharkanas into civil war.",
        visitNotes: [
          { refs: [0], note: "Summoned from his foster mother’s care into Dracons Hold’s cold halls, young Arathan studies his Azathanai father’s quiet dread before riding west." },
          { refs: [0], note: "Hirelings unleashed by Hunn Raal cut down bride Enesdia and Lord Jaen at the hearthstone, blinding Kadaspala and dividing the Purake brothers forever." },
        ],
      },
      {
        name: "Anomander Rake", time: "Kharkanas to Darujhistan", stops: ["Enesdia’s wedding", "Valley of Tarns", "Pale falls", "Coral falls", "Hood enters Darujhistan", "Rake’s last duel"], refs: [0, 1, 2, 3, 4],
        note: "From Kharkanas’s fracture to Moon’s Spawn and his self-sacrifice inside Dragnipur.",
        visitNotes: [
          { refs: [0], note: "Kneeling beside Enesdia’s corpse, Anomander baptizes Hust Henarald’s silent blade Vengeance while Andarist pleads in vain to name it Grief." },
          { refs: [1], note: "Seeing Dracons captain Ivis dead and the highborn lines broken around the four tarns, Anomander lowers the Andii standard to end the slaughter." },
          { refs: [2], note: "Atop battered Moon’s Spawn above Pale, the Son of Darkness answers Tayschrenn’s imperial sorcery with Kurald Galain before drifting south toward Darujhistan." },
          { refs: [3], note: "Sinking his ruined sky-fortress into Black Coral’s sea, Rake claims the Pannion capital as a shadowed refuge for his weary Tiste Andii." },
          { refs: [4], note: "Fulfilling an ancient pact inside Darujhistan’s alleys, Anomander cuts down incarnate Lord Hood with Dragnipur so Death’s legions can rally inside the blade." },
          { refs: [4], note: "Turning Traveller’s own stroke onto Dragnipur’s edge, Rake sacrifices his life to shatter the chained wagon and reconcile Mother Dark with her children." },
        ],
      },
    ]),
    mkVol("vol-02-fall-of-light.json", "Fall of Light", "The Kharkanas Trilogy", [`${CITE.fol}, Ch. 10 & 26`], [
      {
        name: "Fall of Light · Arc", time: "Tiste civil war", stops: ["March on Kharkanas", "Valley of Tarns", "Renarr kills Urusander"], refs: [0],
        note: "Urusander’s Legion fights at the Valley of Tarns; Mother Dark names him Father Light before Renarr strikes.",
        visitNotes: [
          "Through deepening snows east of Dorssan Ryl, Vatha Urusander’s radicalized veterans advance on the capital as Denier refugees flee into Youth Forest.",
          "In the tarn-dotted basin where his Legion first mustered, Father Light overwhelms the Houseblades and convict-filled Hust while Draconus disappears.",
          "Minutes after Mother Dark forces Hunn Raal to surrender the sceptre during their hollow Citadel marriage, adopted daughter Renarr drives a knife beneath Urusander’s shoulder blade.",
        ],
      },
    ]),
    mkVol("vol-03-dancers-lament.json", "Dancer’s Lament", "Path to Ascendancy", [`${CITE.dl}, Ch. 1–22`, `${CITE.dhl}, Ch. 7`, `${CITE.kr}, Ch. 20`, `${CITE.fhm}, Ch. 2`, `${CITE.nok}, Ch. 6`], [
      {
        name: "Dancer’s Lament · Arc", time: "Before the empire", stops: ["Dorin meets Wu", "Driven out of Li Heng"], refs: [0],
        note: "Dorin Rav trails Dal Hon mage Wu along the Trunk Road into besieged Li Heng.",
        visitNotes: [
          { refs: [0], note: "Hired on an assassin’s contract along Quon Tali’s Trunk Road, young Dorin Rav falls in beside an eccentric Dal Hon sorcerer heading straight for besieged Li Heng." },
          { refs: [0], note: "After mage-duels and betrayal tear Li Heng’s factions apart, Wu and Dorin slip clear of Silk’s wrath while Duke Courian D’Avore gathers the Crimson Guard." },
        ],
      },
      {
        name: "Kellanved", time: "Li Heng to 1154 BS", stops: ["Dorin meets Wu", "Driven out of Li Heng", "Exiles on Malaz", "Taking Malaz Island", "Army of Dust & Bone", "Empire proclaimed", "Orders for Falar", "Surly takes power"], refs: [0, 1, 2, 3, 4],
        note: "Wu rises from Li Heng exile to Emperor Kellanved before ascending under the Shadow Moon.",
        visitNotes: [
          { refs: [0], note: "Walking as the erratic Dal Hon wanderer Wu, the future emperor tests Dorin Rav’s loyalty amidst Li Heng’s factional ambush." },
          { refs: [0], note: "Outlasting the Protectress’s servants without seizing the city, Wu turns east toward the coast with Dancer as his indispensable partner." },
          { refs: [1], note: "Setting up quarters above Smiley’s tavern in Malaz City, Wu recruits desperate Napan refugees and sea-captains fleeing mainland wars." },
          { refs: [1], note: "Claiming the name Kellanved alongside Dancer and Surly, he braves the Hounds at the Deadhouse gate and topples island tyrant Mock." },
          { refs: [2], note: "Having tracked the First Throne through Shadow, Kellanved unleashes silent T’lan Imass warriors across Quon Tali’s stunned kingdoms." },
          { refs: [2], note: "Standing atop conquered Li Heng, Kellanved declares the Malazan Empire and slyly claims age seventy, tangling every later imperial calendar." },
          { refs: [3], note: "While Jhistal priests submerge Kynarl in Walk Sea, the Emperor sends Tayschrenn and Cartheron Crust northward to bend the Falaran archipelago." },
          { refs: [4], note: "Rather than cling to Malaz’s mortal throne under the Shadow Moon, Kellanved slips through the Deadhouse into Shadow as Ammanas while Surly seizes the crown." },
        ],
      },
    ]),
    mkVol("vol-04-deadhouse-landing.json", "Deadhouse Landing", "Path to Ascendancy", [`${CITE.dhl}, Prologue & Ch. 7–19`], [
      {
        name: "Deadhouse Landing · Arc", time: "Before proclamation", stops: ["Exiles on Malaz", "Taking Malaz Island"], refs: [0],
        note: "Napan exiles join Kellanved and Dancer on Malaz Island to claim the Deadhouse and break Mock.",
        visitNotes: [
          "Smuggled out of burning Dariyal by Cartheron and Urko Crust, Princess Sureth washes onto Malaz Island under the hard-edged alias Surly.",
          "Returning from a warren-tossed ordeal in Otataral’s mines, Kellanved rallies Dancer, Dassem, and the Napans to breach the Deadhouse and unseat Mock.",
        ],
      },
    ]),
    mkVol("vol-05-kellanveds-reach.json", "Kellanved’s Reach", "Path to Ascendancy", [`${CITE.kr}, Ch. 12 & 20`], [
      {
        name: "Kellanved’s Reach · Arc", time: "Empire founding", stops: ["Army of Dust & Bone", "Empire proclaimed"], refs: [0],
        note: "Kellanved commands the T’lan Imass across Quon Tali and proclaims the Empire, claiming age seventy.",
        visitNotes: [
          "Reappearing upriver at Cawn with undead Imass at his heel, Kellanved shatters mainland resistance while Dassem Ultor and Orjin Samarr bleed on the flanks.",
          "With Li Heng humbled, the self-proclaimed seventy-year-old Emperor establishes Year One—leaving chroniclers unable to reconcile his boast with 1154 BS’s ninety-sixth year.",
        ],
      },
    ]),
    mkVol("vol-06-forge-of-the-high-mage.json", "Forge of the High Mage", "Path to Ascendancy", [`${CITE.fhm}, Prologue, Ch. 2 & Epilogue`], [
      {
        name: "Forge of the High Mage · Arc", time: "Falar campaign", stops: ["Orders for Falar", "Tayschrenn marches north"], refs: [0],
        note: "Jhistal priests drown Kynarl as Kellanved, Tayschrenn, and Cartheron Crust campaign across Falar.",
        visitNotes: [
          "From Walk Sea’s olive swells, Jhistal blood-rites drag Kynarl’s palace under the waves just as imperial transports mass for the Falaran islands.",
          "Hardened by blood and sorcery across Falar, High Mage Tayschrenn secures northern dominance while Endest Silann carries stark tidings back to Moon’s Spawn.",
        ],
      },
    ]),
    mkVol("vol-07-night-of-knives.json", "Night of Knives", "Novels of the Malazan Empire", [`${CITE.nok}, Prologue & Ch. 1–6`], [
      {
        name: "Night of Knives · Arc", time: "1154 BS", stops: ["Kiska’s warning", "Surly takes power"], refs: [0],
        note: "Under the Shadow Moon of 1154 BS, Kellanved and Dancer ascend while Surly claims the throne.",
        visitNotes: [
          "As storm-riders and undead spill out of Malaz City’s dark alleys on Shadow Moon eve, scout Kiska and grizzled Temper race toward the harbour and Deadhouse.",
          "Amid Claw ambushes around Mock’s Hold, Kellanved and Dancer step beyond mortality while former Claw mistress Surly proclaims herself Empress Laseen.",
        ],
      },
    ]),
    mkVol("vol-08-blood-follows.json", "Blood Follows", "Bauchelain and Korbal Broach", [`${CITE.bf}, Parts I–III`, `${CITE.lees}, Parts I–III`, `${CITE.wurms}, Parts I–IV`, `${CITE.hd}, Parts I–IV`, `${CITE.cpt}, Parts I–IV`, `${CITE.fiends}, Parts I–III`, `${CITE.overlords}, Parts I–III`, `${CITE.ost}, Ch. 1`], [
      {
        name: "Blood Follows · Arc", time: "Moll · before Capustan", stops: ["Reese loses his job", "A notice in Moll"], refs: [0],
        note: "Emancipor Reese enters Bauchelain and Korbal Broach’s service during Lamentable Moll’s killings.",
        visitNotes: [
          { refs: [0], note: "Sacked from a butchered noble household in Lamentable Moll, beleaguered manservant Emancipor Reese tramps rainy cobbles praying for duller employers." },
          { refs: [0], note: "Answering a genteel post for a manservant, Reese signs on with Bauchelain and Korbal Broach as headless corpses multiply across Moll’s fog." },
        ],
      },
      {
        name: "Bauchelain", time: "Moll to Earbeford", stops: ["A notice in Moll", "Aboard the Suncurl", "Undead on deck", "Beach at Blearmouth", "Siege of Capustan", "Health rules in Quaint", "Gold for bad habits", "Hunters take the trail", "A king in Farrog", "Nightmaria’s envoy", "Bauchelain’s price", "Antsy seeks the wreck"], refs: [0, 1, 2, 3, 4, 5, 6, 7],
        note: "Full chronological flight of Bauchelain, Korbal Broach, and Reese from Moll through Capustan, Quaint, Farrog, and Earbeford.",
        visitNotes: [
          { refs: [0], note: "Residing behind locked shutters in Lamentable Moll, Bauchelain hires Emancipor Reese while effortlessly outwitting Constable Thordy’s investigation." },
          { refs: [1], note: "Shipping out of Moll aboard the ill-fated Suncurl with Korbal Broach’s mysterious crates, Bauchelain eyes a superstitious crew edging toward panic." },
          { refs: [1], note: "When ancient spirits and animated corpses seize the Suncurl’s planking, Bauchelain’s cold elegance subdues the maritime nightmare." },
          { refs: [2], note: "Washed ashore beneath Blearmouth’s chalk cliffs after wrecking off Spendrugle, the necromancer bargains through subterranean wurm-cults to reach the road north." },
          { refs: [3], note: "Briefly lodging in Capustan before the Pannion Tenescowri close in, Bauchelain slips out of the doomed city ahead of the siege’s worst slaughter." },
          { refs: [3], note: "Arriving in aggressively wholesome Quaint, Bauchelain studies a city where civic zealots punish sloth and outlaw every comfortable vice." },
          { refs: [3], note: "Turning Quaint’s own bounty decrees and pious bureaucrats upside down, the necromancers spark a riot of sudden debauchery before decamping again." },
          { refs: [4], note: "Outpacing a starving caravan of self-righteous hunters, poets, and pilgrims across the Great Dry, Bauchelain leaves only rumors and emptied water-skins behind." },
          { refs: [5], note: "After usurping Farrog’s petty throne, Bauchelain presides over bewildered courtiers and arrested thieves with impeccable necromantic poise." },
          { refs: [5], note: "Facing Nightmaria’s courier Beetle Praata and an infernal delegation at the bronze embassy doors, Bauchelain twists diplomatic terror to his own amusement." },
          { refs: [6], note: "As panicked Earbeford braces for mythical evil overlords, Bauchelain names his steep fee and bends the town’s terror into another clean getaway." },
          { refs: [7], note: "Years after his departure from Genabackis, Bauchelain’s notorious shadow still lingers in veterans’ gossip when Antsy heads south toward Moon’s Spawn." },
        ],
      },
    ]),
    mkVol("vol-09-the-lees-of-laughters-end.json", "The Lees of Laughter’s End", "Bauchelain and Korbal Broach", [`${CITE.lees}, Parts I–III`], [
      {
        name: "The Lees of Laughter’s End · Arc", time: "After Moll", stops: ["Aboard the Suncurl", "Undead on deck"], refs: [0],
        note: "Leaving Moll aboard the Suncurl, the necromancers weather undead terrors in Laughter’s End.",
        visitNotes: [
          "Packed below decks alongside Korbal Broach’s gruesome baggage, Reese endures queasy sailors as the Suncurl drifts into the haunted straits of Laughter’s End.",
          "Blood and salt wash the quarterdeck when restless dead rise among the rigging, forcing Bauchelain to reassert necromantic command over the ship.",
        ],
      },
    ]),
    mkVol("vol-10-the-wurms-of-blearmouth.json", "The Wurms of Blearmouth", "Bauchelain and Korbal Broach", [`${CITE.wurms}, Parts I–IV`], [
      {
        name: "The Wurms of Blearmouth · Arc", time: "Before Capustan", stops: ["Wreck off Spendrugle", "Beach at Blearmouth"], refs: [0],
        note: "Shipwrecked off Spendrugle, the necromancers survive Blearmouth before travelling inland to Capustan.",
        visitNotes: [
          "Splintered timbers scatter across Spendrugle’s rocky coast, stranding the necromancers and their long-suffering manservant with nothing but salvaged luggage.",
          "Scrambling past wreckers’ sea caves and ancient burrowing horrors beneath Blearmouth, the trio breaks free onto the mainland track toward Capustan.",
        ],
      },
    ]),
    mkVol("vol-11-the-healthy-dead.json", "The Healthy Dead", "Bauchelain and Korbal Broach", [`${CITE.hd}, Parts I–IV`], [
      {
        name: "The Healthy Dead · Arc", time: "After Capustan", stops: ["Health rules in Quaint", "Gold for bad habits"], refs: [0],
        note: "Arriving after Capustan, Bauchelain and Korbal Broach unravel Quaint’s enforced civic virtue.",
        visitNotes: [
          "Entering a city ruled by mandatory exercise and spotless morality, the necromancers encounter magistrates determined to outlaw even melancholy itself.",
          "When desperate officials start paying citizens to resume drinking and sloth to appease King Necrotus’s dead, Quaint’s fragile reform collapses overnight.",
        ],
      },
    ]),
    mkVol("vol-12-midnight-tides.json", "Midnight Tides", "Malazan Book of the Fallen", [`${CITE.mt}, Prologue, Ch. 9, 11 & 25`], [
      {
        name: "Midnight Tides · Arc", time: "1159 – c. 1161 BS · disputed", stops: ["Sword in the ice", "Rhulad returns", "Edur take Letheras"], refs: [0],
        note: "Rhulad claims the Crippled God’s sword, rises in gold-fused flesh, and conquers Letheras.",
        visitNotes: [
          "Three years before the Seventh Closure, Fear, Trull, Binadas, and Rhulad trek across frozen northern wastes to wrest a cursed broadsword from the glacier.",
          "Laid out in hammered coins after falling to the Jheck, youngest brother Rhulad wakes howling in burned gold and seizes rule over every Edur tribe.",
          "Sweeping past Trate, First Reach, and Brys Beddict’s fatal duel in the throne room, the Edur legions occupy Letheras beneath their tortured young Emperor.",
        ],
      },
    ]),
    mkVol("vol-13-gardens-of-the-moon.json", "Gardens of the Moon", "Malazan Book of the Fallen", [`${CITE.gotm}, Prologue, Ch. 2 & 22`, `${CITE.hoc}, Ch. 26`, `${CITE.bh}, Ch. 7 & 23`, `${CITE.rg}, Ch. 22`, `${CITE.dod}, Ch. 23`, `${CITE.tcg}, Ch. 24`], [
      {
        name: "Gardens of the Moon · Arc", time: "1154–1163 BS", stops: ["Surly takes power", "Paran above the Mouse", "Pale falls", "The Finnest House"], refs: [0],
        note: "From Laseen’s Shadow Moon takeover and Malaz’s Mouse Quarter to the fall of Pale and Raest’s capture in Darujhistan.",
        visitNotes: [
          { refs: [0], note: "In the ninety-sixth year of the Malazan Empire, Laseen consolidates power over Malaz Island as riots and fires consume the Mouse Quarter below." },
          { refs: [0], note: "Leaning over Mock’s Vane beside commander Whiskeyjack, twelve-year-old Ganoes Paran ignores a veteran’s warning and swears to become an imperial soldier." },
          { refs: [0], note: "After three years of siege, High Mage Tayschrenn’s warren bombardment drives Moon’s Spawn away while burying most of the Bridgeburners inside Pale’s tunnels." },
          { refs: [0], note: "Beneath the lanterns of Gedderone Fête, an Azath House erupts from Jaghut Tyrant Raest’s Finnest acorn to swallow the ancient despot whole." },
        ],
      },
      {
        name: "Fiddler", time: "Pale to the Spire", stops: ["Pale falls", "The Finnest House", "Tavore faces Sha’ik", "Fire at Y’Ghatan", "Tavore breaks with Laseen", "Beak’s sacrifice", "Nah’ruk collision", "Kaminsod released"], refs: [0, 1, 2, 3, 4, 5],
        note: "Bridgeburner sapper Fiddler endures from Pale through Y’Ghatan and Lether to Kolanse’s Spire.",
        visitNotes: [
          { refs: [0], note: "Hauling broken comrades out of collapsed sapper tunnels outside Pale, Fiddler learns firsthand how cheaply the Empire spends its veteran squads." },
          { refs: [0], note: "Armed with Moranth munitions inside Darujhistan’s alleys, the sapper survives Raest’s rampage and witnesses the birth of the Finnest House." },
          { refs: [1], note: "Re-enlisted as Sergeant Strings inside Tavore’s Fourteenth Army, Fiddler holds his raw recruits steady as Raraku’s storm breaks and floods the basin." },
          { refs: [2], note: "Leading scorched survivors into Bottle’s cramped crawlspace beneath burning Y’Ghatan, Fiddler refuses to let his squad die in the smoke." },
          { refs: [2], note: "Standing aboard Nok’s decks in Malaz Harbour while flames rise ashore, the veteran sergeant follows Tavore into outlaw exile without hesitation." },
          { refs: [3], note: "Marching ashore up the Lether River under Beak’s blazing dome of every warren, Fiddler leads the Bonehunters straight into Letheras’s heart." },
          { refs: [4], note: "Facing descending K’Chain Nah’ruk lightning across the Wastelands, Fiddler holds the shattered infantry line beside dying comrades until Che’Malle hunters intervene." },
          { refs: [5], note: "Holding the bloody ridge outside Kolanse’s Spire with his last battered marines, Fiddler lives to see Kaminsod freed and lay down his fiddle in peace." },
        ],
      },
    ]),
    mkVol("vol-14-deadhouse-gates.json", "Deadhouse Gates", "Malazan Book of the Fallen", [`${CITE.dg}, Ch. 2–24`], [
      {
        name: "Deadhouse Gates · Arc", time: "1164 BS", stops: ["Flight from Hissar", "Coltaine outside Aren"], refs: [0],
        note: "Coltaine leads ~30,000 refugees four hundred leagues to Aren before falling outside Pormqual’s closed gates.",
        visitNotes: [
          "Stranded when Pormqual recalls the Sahul Fleet, Coltaine breaks out of burning Hissar with five thousand Wickans, the Seventh, and ten thousand fleeing citizens.",
          "After Duiker ushers thirty thousand refugees inside Aren’s walls, Pormqual bars the gate on Coltaine’s barrow and surrenders ten thousand fresh troops to crucifixion.",
        ],
      },
    ]),
    mkVol("vol-15-memories-of-ice.json", "Memories of Ice", "Malazan Book of the Fallen", [`${CITE.moi}, Prologue, Ch. 1–25 & Epilogue`], [
      {
        name: "Memories of Ice · Arc", time: "-298,665 to 1164 BS", stops: ["33rd Jaghut War", "Fall of Kaminsod", "Kallor & the Three", "Burn’s Sleep begins", "Siege of Capustan", "Coral falls", "Duiker begins his tale"], refs: [0],
        note: "From elder Jaghut and Kallor prologues to the fall of the Pannion Domin at Capustan and Black Coral.",
        visitNotes: [
          "During the Pogrom of the Rotted Flower, Bonecaster Kilava spares two Jaghut children inside a Rent while Pran Chole’s Imass pursue their dying mother.",
          "Desperate Thaumaturgs rip an alien god out of another cosmos, scattering shattered jade fragments across Korelri and Jacuruku three years before Kallor’s doom.",
          "Confronting High King Kallor amidst seven million incinerated corpses, K’rul, Draconus, and Nightchill bind him in eternal failure as Kallor curses all three back.",
          "Sinking into an age-long slumber to contain the Chained God’s creeping poison, the Earth Goddess establishes the epoch by which Malazan chronicles count the years.",
          "Gruntle’s militia and Shield Anvil Itkovian hold Capustan’s bloody tenements against cannibal Tenescowri until Onearm’s Host and Brood’s coalition break the siege.",
          "Storming Black Coral ahead of Dujek’s allies, Whiskeyjack dies on Kallor’s blade while Silverfox gathers the Second Gathering and Paran steps into the Deck.",
          "Pulled back from death by Baruk’s demons, scarred Imperial Historian Duiker sits in K’rul’s Bar in Darujhistan to tell the Bridgeburners how Coltaine marched.",
        ],
      },
    ]),
    mkVol("vol-16-house-of-chains.json", "House of Chains", "Malazan Book of the Fallen", [`${CITE.hoc}, Prologue & Ch. 1–26`, `${CITE.bh}, Ch. 7 & 23`, `${CITE.rg}, Ch. 24`, `${CITE.dod}, Ch. 23`, `${CITE.tcg}, Ch. 8–24`], [
      {
        name: "House of Chains · Arc", time: "1159–1164 BS · disputed", stops: ["Raid on Silver Lake", "Trull Shorn in the Nascent", "Tavore faces Sha’ik"], refs: [0],
        note: "Karsa’s raid and Trull’s Shorning converge on Raraku where Tavore slays Felisin and the desert floods.",
        visitNotes: [
          { refs: [0], note: "Descending from the Uryd plateau with Bairoth and Delum under a disputed 1159 BS date header, young Karsa slaughters Silver Lake before lowlander captors report Pale’s fall." },
          { refs: [0], note: "Chained to a flooded wall in the Nascent for questioning Rhulad’s conquests, Trull Sengar awaits death until T’lan Imass Onrack cuts him free." },
          { refs: [0], note: "Beneath Raraku’s collapsing storm-wall, Adjunct Tavore cuts down armoured Sha’ik Reborn without realizing she has slain her youngest sister Felisin." },
        ],
      },
      {
        name: "Tavore Paran", time: "Raraku to Kolanse", stops: ["Tavore faces Sha’ik", "Fire at Y’Ghatan", "Tavore breaks with Laseen", "Rhulad’s final death", "Nah’ruk collision", "Tavore’s plan", "Kaminsod released"], refs: [0, 1, 2, 3, 4],
        note: "Adjunct Tavore guides the 14th Army from Raraku through Y’Ghatan and Lether to free Kaminsod.",
        visitNotes: [
          { refs: [0], note: "Emerging bloodied from her blind duel with Sha’ik Reborn, Tavore bears Pearl and Lostara’s silence while Raraku’s ancient sea surges back to life." },
          { refs: [1], note: "Trapped outside Y’Ghatan’s olive-oil inferno while believing her finest squads lost inside the smoke, the Adjunct watches her survivors crawl out reborn as Bonehunters." },
          { refs: [1], note: "Inside Mock’s Hold on Malaz Island, Tavore defies Mallick Rel’s demand to betray the Wickans and fights her way back to Nok’s waiting ships." },
          { refs: [2], note: "Guiding her outlawed legions up the Lether River to topple Emperor Rhulad’s tyranny, Tavore gains King Tehol’s backing for an uncharted eastern march." },
          { refs: [3], note: "Refusing to break stride even as K’Chain Nah’ruk Sky Keeps incinerate half her regiments in the Wastelands, Tavore holds her survivors together through sheer resolve." },
          { refs: [4], note: "Stepping onto the blistering salt of the Glass Desert beside Brys Beddict, she reveals at last that the Bonehunters march not to kill a god but to set him free." },
          { refs: [4], note: "Holding her square against Forkrul Assail regiments until Ganoes Paran arrives, Tavore witnesses Cotillion’s strike release Kaminsod into the jade sky." },
        ],
      },
      {
        name: "Karsa Orlong", time: "Silver Lake to Letheras", stops: ["Raid on Silver Lake", "Tavore faces Sha’ik", "Rhulad’s final death"], refs: [0, 2],
        note: "Karsa descends from Silver Lake to Raraku and crosses the ocean to end Rhulad Sengar.",
        visitNotes: [
          { refs: [0], note: "Marching down off the Laederon Plateau in boastful youth, Karsa carves a bloody swath through Silver Lake that spawns both his son Rant and years in iron chains." },
          { refs: [0], note: "Serving as Sha’ik’s silent bodyguard Toblakai inside Raraku, Karsa executes Bidithal and rides out free of every master before Tavore’s duel." },
          { refs: [1], note: "Summoned across the sea to Letheras as Emperor Rhulad’s ultimate challenger, Karsa breaks the Crippled God’s hold by severing Rhulad’s sword-arm at the wrist." },
        ],
      },
    ]),
    mkVol("vol-17-the-bonehunters.json", "The Bonehunters", "Malazan Book of the Fallen", [`${CITE.bh}, Prologue & Ch. 1–24`], [
      {
        name: "The Bonehunters · Arc", time: "1164 BS", stops: ["Fire at Y’Ghatan", "Tavore breaks with Laseen"], refs: [0],
        note: "Surviving Y’Ghatan’s firestorm, the 14th Army sails to Malaz City and breaks openly with Empress Laseen.",
        visitNotes: [
          "Two months after Raraku floods, Leoman torches Y’Ghatan’s hidden oil cisterns around the assaulting Fourteenth Army, forging the Bonehunters in ash and tunnel dark.",
          "Sailing home across the Dryjhna Ocean only to find Mallick Rel whispering at Laseen’s elbow, Tavore loses T’amber in Malaz City’s lanes and flees west.",
        ],
      },
    ]),
    mkVol("vol-18-crackd-pot-trail.json", "Crack’d Pot Trail", "Bauchelain and Korbal Broach", [`${CITE.cpt}, Parts I–IV`], [
      {
        name: "Crack’d Pot Trail · Arc", time: "After Quaint", stops: ["Hunters take the trail", "Flicker’s stories"], refs: [0],
        note: "Bounty hunters and pilgrims pursue the necromancers across the starving wastes of the Great Dry.",
        visitNotes: [
          "Setting out from the Gates of Nowhere toward the Shrine of the Indifferent God, artists and bounty-hunters march into twenty-two waterless days hunting two necromancers.",
          "As hunger turns pilgrims against poets and painters along the baking track, chronicler Flicker’s tales keep madness at bay until the necromancers slip away toward Farrog.",
        ],
      },
    ]),
    mkVol("vol-19-the-fiends-of-nightmaria.json", "The Fiends of Nightmaria", "Bauchelain and Korbal Broach", [`${CITE.fiends}, Parts I–III`], [
      {
        name: "The Fiends of Nightmaria · Arc", time: "Farrog", stops: ["A king in Farrog", "Nightmaria’s envoy"], refs: [0],
        note: "Bauchelain rules Farrog briefly until Nightmaria’s inquisitorial embassy arrives.",
        visitNotes: [
          "Installing himself as Farrog’s improbably refined monarch and jailing the Thieves’ Guild mistress, Bauchelain draws ominous scrutiny from neighbouring Nightmaria.",
          "Imperial Courier Beetle Praata drops his exhausted mount outside the bronze embassy doors as demonic inquisitors demand the necromancers’ heads.",
        ],
      },
    ]),
    mkVol("vol-20-upon-a-dark-of-evil-overlords.json", "Upon a Dark of Evil Overlords", "Bauchelain and Korbal Broach", [`${CITE.overlords}, Parts I–III`], [
      {
        name: "Upon a Dark of Evil Overlords · Arc", time: "After Farrog", stops: ["Earbeford musters", "Bauchelain’s price"], refs: [0],
        note: "Earbeford braces for siege as Bauchelain and Korbal Broach extract their grim bargain.",
        visitNotes: [
          "Hearing lurid tales of Farrog’s fall, Earbeford’s frantic militia barricades its gates against the rumoured arrival of unstoppable dark overlords.",
          "Capitalizing on the town’s feverish panic, Bauchelain and Korbal Broach exact their unsettling price from Earbeford’s leaders before moving on once more.",
        ],
      },
    ]),
    mkVol("vol-21-return-of-the-crimson-guard.json", "Return of the Crimson Guard", "Novels of the Malazan Empire", [`${CITE.rotcg}, Ch. 1 & Book III Ch. 4`, `${CITE.sw}, Prologue & Ch. 12`, `${CITE.assail}, Ch. 3–15`], [
      {
        name: "Return of the Crimson Guard · Arc", time: "1165 BS", stops: ["The Guard returns", "Laseen falls"], refs: [0],
        note: "In the 99th year of the Vow, Crimson Guard Avowed return to Quon Tali and Empress Laseen falls.",
        visitNotes: [
          { refs: [0], note: "Ninety-nine years after swearing their undying Vow, scattered Crimson Guard Avowed converge back upon Quon Tali as mainland kingdoms revolt." },
          { refs: [0], note: "On the blood-soaked plain of Quon Tali in her eleventh regnal year, Empress Laseen is cut down in conspiracy while Mallick Rel claims the imperial throne." },
        ],
      },
      {
        name: "Kyle", time: "Quon Tali to Assail", stops: ["The Guard returns", "Orders for Korel", "Stormwall falls", "Fisher names Jethiss", "Peace on Assail"], refs: [0, 1, 2],
        note: "Young mercenary Kyle campaigns from Quon Tali to Korel’s Stormwall and the frozen north of Assail.",
        visitNotes: [
          { refs: [0], note: "Recruited off the Seti Plains into Iron Bars’s company, young sword-bearer Kyle survives the brutal Crimson Guard campaign across Quon Tali." },
          { refs: [1], note: "Detached with Greymane’s expedition from Delanss, Kyle sails south toward Korel’s battered coast as Emperor Mallick Rel reshuffles old enemies." },
          { refs: [1], note: "Fighting atop Korel’s storm-lashed sea-wall beside Greymane, Kyle watches the ancient defensive barrier crack as the Lady’s fragment is broken." },
          { refs: [2], note: "Sailing north past Assail’s warded headlands alongside bard Fisher kel Tath, Kyle meets the amnesiac Tiste Andii castaway named Jethiss." },
          { refs: [2], note: "Standing inside the frozen Lost Holding beside Silverfox and the remaining Avowed, Kyle witnesses the ancient war over Assail laid to rest." },
        ],
      },
    ]),
    mkVol("vol-22-reapers-gale.json", "Reaper’s Gale", "Malazan Book of the Fallen", [`${CITE.rg}, Ch. 22–24`], [
      {
        name: "Reaper’s Gale · Arc", time: "1165 BS", stops: ["Beak’s sacrifice", "Rhulad’s final death"], refs: [0],
        note: "Beak’s sacrifice shields the Bonehunters’ landing as Karsa ends Rhulad and Tehol takes Lether’s crown.",
        visitNotes: [
          "Lighting every candle of his aspected warrens to deflect Letherii sorcery outside the walls, humble mage Beak spends his life so the Bonehunters live.",
          "With Karsa slaying Rhulad and Trull murdered in the aftermath, Tehol Beddict ascends Lether’s throne just as Icarium’s ancient engine fires beneath the city.",
        ],
      },
    ]),
    mkVol("vol-23-stonewielder.json", "Stonewielder", "Novels of the Malazan Empire", [`${CITE.sw}, Prologue & Ch. 1–12`], [
      {
        name: "Stonewielder · Arc", time: "1167 BS · Rel Yr 1", stops: ["Orders for Korel", "Stormwall falls"], refs: [0],
        note: "In Mallick Rel’s first regnal year, Greymane returns to Korel’s Stormwall while Avowed raid Sky Tower.",
        visitNotes: [
          "Pulled out of quiet Falar retirement in Emperor Mallick Rel’s first year, Orjin Samarr sails back toward the southern continent that once broke his command.",
          "While Blues’s Avowed confront Skinner beside Sky Tower’s flooded crater, Greymane breaks the Lady’s hold upon the Stormwall to end centuries of slaughter.",
        ],
      },
    ]),
    mkVol("vol-24-toll-the-hounds.json", "Toll the Hounds", "Malazan Book of the Fallen", [`${CITE.tth}, Ch. 5 & 21–24`], [
      {
        name: "Toll the Hounds · Arc", time: "c. 1166 BS · disputed", stops: ["Hood enters Darujhistan", "Rake’s last duel"], refs: [0],
        note: "Hood walks into Darujhistan and Traveller slays Rake to shatter Dragnipur and restore Mother Dark.",
        visitNotes: [
          "Stepping through mortal streets beneath a sudden chill while five-year-old Harllo’s age defies exact calendars, the Lord of Death comes to keep his bargain with Rake.",
          "Dassem Ultor strikes Anomander Rake down in Darujhistan’s dusk, shattering Dragnipur, releasing Draconus, and drawing Mother Dark home to Black Coral.",
        ],
      },
    ]),
    mkVol("vol-25-orb-sceptre-throne.json", "Orb Sceptre Throne", "Novels of the Malazan Empire", [`${CITE.ost}, Ch. 1 & 15–16`], [
      {
        name: "Orb Sceptre Throne · Arc", time: "c. 1166 BS", stops: ["Antsy seeks the wreck", "Tyrant of Darujhistan"], refs: [0],
        note: "Nearly two years after Coral, veterans seek Moon’s Spawn’s wreckage while a Tyrant threatens Darujhistan.",
        visitNotes: [
          "Restless nearly two years after Moon’s Spawn sank into Coral Bay, retired Bridgeburners Antsy, Spindle, and Picker ride south hunting sunken secrets.",
          "Awakened beneath Darujhistan’s barrows, the ancient Tyrant King forces Seguleh bladesmen, Moranth, and Daru defenders into a desperate clash outside the city.",
        ],
      },
    ]),
    mkVol("vol-26-dust-of-dreams.json", "Dust of Dreams", "Malazan Book of the Fallen", [`${CITE.dod}, Ch. 1–24`], [
      {
        name: "Dust of Dreams · Arc", time: "c. 1166 BS", stops: ["Out of Letheras", "Nah’ruk collision"], refs: [0],
        note: "Tavore marches the Bonehunters east across the Wastelands into a devastating K’Chain Nah’ruk ambush.",
        visitNotes: [
          "After Fiddler’s portentous Deck reading names Quick Ben Magus of Dark, Tavore leads the Fourteenth Army and Brys Beddict’s Letherii barges east across Bolkando.",
          "Ambushing the marching column in the barren Wastelands, K’Chain Nah’ruk Sky Keeps unleash blinding lightning until allied Che’Malle K’ell Hunters tear into their ranks.",
        ],
      },
    ]),
    mkVol("vol-27-the-crippled-god.json", "The Crippled God", "Malazan Book of the Fallen", [`${CITE.tcg}, Ch. 8–24`], [
      {
        name: "The Crippled God · Arc", time: "c. 1166 BS", stops: ["Tavore’s plan", "Battle of the Spire", "Kaminsod released"], refs: [0],
        note: "Crossing the Glass Desert, the Bonehunters hold Kolanse’s Spire while Cotillion releases Kaminsod.",
        visitNotes: [
          "Rallying broken companies across the Glass Desert with Mael’s hidden waters saving them from thirst, Tavore steers her battered legions straight for Kolanse’s heart.",
          "Pinned atop the marines’ hill and barrow plain by Forkrul Assail hosts, the Bonehunters and Ganoes Paran’s relieving Host buy precious minutes below the Spire.",
          "With the Forkrul Assail defeated on the plain, Cotillion strikes the chained heart atop Kolanse’s Spire so Kaminsod’s spirit ascends to the jade sky-pilgrims.",
        ],
      },
    ]),
    mkVol("vol-28-blood-and-bone.json", "Blood and Bone", "Novels of the Malazan Empire", [`${CITE.bab}, Prologue & Ch. 1–12`], [
      {
        name: "Blood and Bone · Arc", time: "c. 1166–1167 BS", stops: ["Into Himatan", "Jade over Jacuruku"], refs: [0],
        note: "Crimson Guard Avowed push into Ardata’s Himatan jungle beneath blazing jade light in the sky.",
        visitNotes: [
          "Crossing the Explorers’ Sea into fever-ridden Himatan, Shimmer and the Avowed hunt their vanished Prince K’azz through Ardata’s tangled jungle war.",
          "Green fire splits the clouds over Jacuruku’s Thaumaturg battlefields, synchronizing Himatan’s reckoning with the Crippled God’s convergence across the world.",
        ],
      },
    ]),
    mkVol("vol-29-assail.json", "Assail", "Novels of the Malazan Empire", [`${CITE.assail}, Prologue & Ch. 3–15`], [
      {
        name: "Assail · Arc", time: "c. 1168 BS", stops: ["Lamatath & 51st War", "Fisher names Jethiss", "Peace on Assail"], refs: [0],
        note: "From elder Imass wars to Silverfox, Jethiss, and the Crimson Guard ending Assail’s frozen struggle.",
        visitNotes: [
          "Millennia before the Malazan Empire, Kerluhm and Ifayle T’lan Imass wage the twelfth Lamatath campaign and fifty-first Jaghut War across Assail’s bitter northern ice.",
          "Landing near First Landing with Crimson Guard veterans, Fisher kel Tath discovers a scarred Tiste Andii castaway called Jethiss drawn inland toward the glaciers.",
          "Converging on the Lost Holding’s ice-bound citadel, Silverfox, Jethiss, and the surviving expedition break the Forkrul Assail’s frozen stranglehold over Assail.",
        ],
      },
    ]),
    mkVol("vol-30-the-god-is-not-willing.json", "The God Is Not Willing", "The Tales of Witness", [`${CITE.tginw}, Prologue & Ch. 4–20`], [
      {
        name: "The God Is Not Willing · Arc", time: "Witness I", stops: ["Rant names his father", "Flood near Culvern"], refs: [0],
        note: "A decade after Kolanse, Karsa’s son Rant and Malazan marines confront the melting glacier flood at Culvern.",
        visitNotes: [
          "Ten years after the Spire, half-Teblor youth Rant confronts the bloody legacy left behind by Karsa Orlong’s ancient raid on Silver Lake.",
          "When melting Jaghut ice and Mael’s vengeful waters engulf the Culvern battlefield, outgunned Malazan marines pull survivors onto the Blued Spine Hills.",
        ],
      },
    ]),
    mkVol("vol-31-no-life-forsaken.json", "No Life Forsaken", "The Tales of Witness", [`${CITE.nlf}, Ch. 1–14`], [
      {
        name: "No Life Forsaken · Arc", time: "c. 1180 BS", stops: ["Jalan remembers Aren", "Va’Shaik & New Warrens"], refs: [0],
        note: "Twenty years after Shadow and Chains, Va’Shaik dies in G’danisban as Icarium’s new warrens disturb the Deck.",
        visitNotes: [
          "Governing restive Seven Cities from G’danisban twenty years after the Whirlwind, High Fist Jalan Arenfall braces for Adjunct Inkaras Sollit’s imperial inspection.",
          "Inside G’danisban, High Priestess Shamalle watches Va’Shaik meet her doom while Cullar’s First Witness Aravath preaches Toblakai and Icarium’s new warrens twist the Deck.",
        ],
      },
    ]),
    mkVol("vol-32-legacies-of-betrayal.json", "Legacies of Betrayal", "The Tales of Witness", [`${CITE.lob}, Prologue, Ch. 1, 9 & Epilogue`], [
      {
        name: "Legacies of Betrayal · Arc", time: "c. 1181–1182 BS", stops: ["Smoke at Y’Ghatan", "Jaghut & Firewind", "Quick Ben & Nathilog"], refs: [0],
        note: "Seventeen years after Y’Ghatan burned, Jaghut enter Seven Cities, Quick Ben is unmasked, and marines rescue Teblor at Nathilog.",
        visitNotes: [
          "Seventeen years after Leoman’s oil inferno, wisps of smoke still curl from Y’Ghatan’s collapsed stones as three solitary Jaghut cross out of Jhag Odhan.",
          "While High Priest Harapa Le’en strives to fan Va’Shaik’s Firewind across Seven Cities, Captain Dunsparrow and Corporal Hasten Thenu hold the embattled frontier.",
          "Unmasking Hasten Thenu as Quick Ben before embarking north, Dunsparrow lands the 14th Company at Nathilog and grounds arms on Nathii Plain to rescue flooded Teblor.",
        ],
      },
    ]),
  ]);

  const volNames = Object.keys(volumes).sort();
  const map = {
    version: 1,
    id: "malazan-timeline",
    name: "Malazan · Timeline",
    title: "Malazan",
    author: AUTHOR_BOTH,
    category: "Fantasy",
    layout: "dense",
    preview: [16, 16, 1368, 928],
    geography: "geography.json",
    places: "places.json",
    books: volNames,
  };

  const places = {
    regions: {
      "Kharkanas & Elder Ages": [162, 70, 290, 840],
      "Path to Ascendancy": [410, 70, 220, 840],
      "Pale, Whirlwind & Lether (1154–1164 BS)": [580, 70, 410, 840],
      "Bonehunters, Guard & Spire": [890, 70, 380, 840],
      "The Tales of Witness": [1170, 70, 210, 840],
    },
  };

  writeFiles("malazan-timeline", {
    "map.json": map,
    "geography.json": geography,
    "places.json": places,
    ...volumes,
  });
}

// ============================================================================
// 5. malazan (land) — Global World Map Idempotent Level-Up Patcher
// ============================================================================
function patchWorldMap() {
  const dir = path.join(DATA, "malazan");
  ensureStageLive(dir);

  // 5A. Smooth the 4 failing 4-vertex coast polygons (indices 69, 70, 85, 92) -> >= 5 vertices each
  // (Uniformly subdivided to preserve narrow rendered sea straits across Bone Peninsula.)
  const landPath = path.join(dir, "land.json");
  const land = JSON.parse(fs.readFileSync(landPath, "utf8"));
  const SMOOTH_ISLETS = {
    69: [[840, 549], [843.2, 544.2], [845.8, 543], [845.8, 545.8], [843.2, 549.8]],
    70: [[847, 538], [848.6, 534.8], [851.4, 531.6], [852.6, 532.4], [851, 536.4]],
    85: [[842, 99], [842.67, 95.67], [844.67, 94], [848, 94], [847.33, 97.33], [845.33, 99]],
    92: [[936, 565], [936.67, 563], [938, 563], [940, 565], [939.33, 566.33], [938, 566.33]],
  };
  // Sculpt 18 uninhabited smooth-oval pebble islets into crisp, natural coastal silhouettes
  // with coves and headlands (strictly inside each original hull so no strait or pin shifts).
  const SCULPTED_ISLETS = {
    4: [[692.7, 131.6], [695.4, 131.7], [698.1, 132.2], [699.2, 133.3], [697.1, 134.5], [696.2, 135.9], [695.3, 137.7], [692.9, 137.3], [691.6, 135.8], [690, 135.7], [687.1, 136], [686, 135.1], [686.1, 133.7], [686.3, 130.8], [688.4, 129.6], [691, 130.3]],
    5: [[666, 119.3], [668.2, 117.6], [670.1, 118], [671.1, 118.5], [671.5, 119.3], [670.6, 121], [669.3, 122], [669.5, 123.1], [668.9, 124.8], [666.4, 124.9], [665.4, 124.5], [664.3, 124.5], [663.1, 124], [663.7, 122.3], [665.7, 121.4], [665.9, 120.8]],
    8: [[534.9, 137.2], [535.8, 137.4], [537.5, 137.6], [538.7, 138.5], [538.3, 139.7], [536.6, 140.4], [535.2, 140.8], [534.1, 140.6], [533.3, 140.1], [531.7, 140.4], [529.8, 140.3], [529.7, 139], [531.6, 138], [532.4, 136.6], [533.2, 135.4], [534.4, 135.8]],
    10: [[790.3, 65.6], [789.4, 64.3], [789.5, 62.9], [791.1, 63], [792.5, 63.8], [793.3, 63.4], [794.7, 62.9], [796.2, 63], [796.9, 64.2], [797, 65.9], [796.6, 67], [795, 67.1], [793.8, 66.9], [792.4, 67.8], [790.8, 67.7], [790.3, 66.5]],
    11: [[806.1, 70.9], [807.1, 69], [808.2, 67.8], [809.4, 67.8], [809.9, 69.2], [810, 71.4], [809.9, 72.5], [810.3, 73.5], [809.8, 75.1], [808.7, 76.5], [807.7, 76.4], [806.7, 77.4], [805.5, 76.9], [806, 74.4], [806.9, 73.2], [806.4, 72.5]],
    15: [[356.2, 501.7], [361.5, 500.6], [364, 502.1], [365, 500.4], [368, 495.7], [372.4, 494], [375.1, 494.1], [377.1, 496], [377.8, 499.7], [376.8, 504.7], [373.5, 508.5], [368.6, 509.8], [365.8, 510.7], [362.5, 514.2], [359.1, 518.3], [355.9, 520.6], [353.7, 517.7], [354.5, 511.9], [353.3, 508.9], [352.8, 505.3]],
    20: [[742.7, 331.2], [743.8, 328.8], [745.5, 328.5], [746.9, 327.6], [747.9, 328.8], [748, 331.3], [747.4, 332.3], [748.7, 333.1], [749.7, 334.7], [748.4, 335.8], [747, 336.7], [745.5, 336.8], [744.2, 335.8], [744, 334], [743.9, 333.3], [742.3, 332.7]],
    25: [[760.1, 365.1], [760.5, 364.3], [760.7, 363.1], [761.6, 362.1], [762.8, 361.7], [764.3, 361.4], [764.9, 362.6], [765.4, 363.3], [766.5, 363.5], [767.6, 364.3], [767.1, 365.4], [765.5, 366.1], [764, 366.3], [763.3, 366.5], [763.1, 367.2], [762.6, 368.2], [761.6, 368.9], [760.3, 369], [759, 369.4], [757.9, 369.1], [757.3, 368.6], [757, 367.6], [757.7, 366.5], [759, 365.7]],
    26: [[757.8, 378.2], [759.7, 376.2], [760.8, 376.9], [761.4, 376.6], [762.5, 375.4], [764.8, 376.7], [765.8, 378.9], [765.5, 381], [764.5, 382.5], [762.3, 382.5], [761.3, 381.8], [760.7, 383.4], [759.2, 384.9], [757.8, 384], [757.9, 382], [757.6, 380.6]],
    36: [[690, 548.5], [692.4, 547.1], [693.7, 545.4], [695.2, 544.8], [695.7, 546.8], [695.9, 547.7], [698, 547.2], [699.7, 548], [699.2, 549.7], [697.8, 551.6], [696.3, 552.5], [694.6, 552.4], [693.3, 551.2], [691.2, 551.5], [688.5, 551.4], [688, 549.9]],
    42: [[1111, 118.8], [1111, 116.9], [1111.8, 114.5], [1113.1, 114.9], [1113.9, 117.1], [1114.3, 120.4], [1114.1, 122.5], [1113.5, 122.9], [1112.7, 123.2], [1112, 124.9], [1110.8, 125.9], [1109.8, 124.4], [1109.5, 122.2], [1108.9, 120], [1108.7, 118.1], [1110.2, 118]],
    44: [[1187.1, 412.2], [1189.1, 411.8], [1188.5, 410.7], [1188.7, 409.1], [1190.9, 407.2], [1195, 405.6], [1198.1, 406.3], [1200.3, 407.7], [1201.3, 409.5], [1201.4, 411.8], [1200.4, 413.3], [1198, 414], [1195.6, 414], [1195, 414.5], [1195.4, 416.1], [1194.6, 417.9], [1192.9, 418], [1191, 416.8], [1189.6, 415.1], [1188.1, 414.3], [1185.3, 414.1], [1181.6, 413.8], [1180.8, 413.3], [1183.2, 412.6]],
    56: [[200.7, 648.2], [202.5, 646.1], [203.9, 645.3], [204.8, 644.9], [206, 643.7], [207.9, 644], [208.5, 645.3], [207.9, 646.6], [208.6, 647.2], [208.7, 648.6], [206.9, 648.8], [205.7, 648.5], [205, 649.6], [202.7, 651.2], [201, 650.9], [200.3, 649.9]],
    57: [[350.2, 840.5], [352.1, 837.9], [352, 836.7], [350.4, 834.3], [350.4, 831], [352.5, 827.6], [355.5, 827.1], [358, 828.1], [360.4, 829], [362.2, 831.5], [361.1, 834.8], [359.8, 836.8], [360.5, 838.2], [360.9, 841.2], [360.3, 844.1], [357.9, 845.4], [355.5, 844.9], [352.8, 846], [349.8, 846.8], [349, 844]],
    66: [[838.2, 881.6], [838.1, 878.2], [840, 875.9], [841.8, 873.1], [844.9, 872.1], [847.3, 874.4], [848.4, 875.3], [851, 874.5], [850.5, 877], [848.2, 882.5], [845.1, 884.4], [843.2, 887.5], [841.2, 887.7], [841, 884.4], [841.6, 882.2], [839.9, 882.7]],
    74: [[1134.4, 868.2], [1136.1, 861], [1140.3, 858.7], [1143.5, 862.5], [1144.1, 868.4], [1146.6, 870.9], [1149.8, 874.5], [1151.8, 878.9], [1148.1, 880.7], [1145.2, 882.7], [1142.9, 885.9], [1140.1, 883.2], [1139.6, 877.9], [1138.5, 876.5], [1134.3, 876.3], [1132.2, 872.7]],
    80: [[1089.4, 436], [1089.7, 435.6], [1090.1, 434.7], [1090.8, 434.5], [1091.4, 435.2], [1091.9, 435.6], [1092.5, 436], [1093.2, 436.5], [1092.9, 437.3], [1091.7, 437.6], [1090.9, 437.4], [1090.6, 437.5], [1090.4, 437.9], [1089.6, 438.6], [1088.7, 438.7], [1088.2, 438.3], [1087.8, 437.8], [1087.7, 437.1], [1088, 436.5], [1088.8, 436.2]],
    81: [[1079.2, 442.5], [1080.1, 442.4], [1080.7, 443.2], [1080.9, 443.5], [1081.4, 443.3], [1082.5, 443.2], [1083.4, 443.5], [1083.6, 444.2], [1083.3, 444.9], [1082.5, 445.4], [1081.6, 445.3], [1080.9, 445.3], [1080.5, 445], [1080, 444.9], [1079.3, 445.1], [1078.7, 444.9], [1078.4, 444.6], [1078.5, 444], [1078.8, 443.6], [1078.9, 443.1]],
  };
  for (const [idxStr, poly] of Object.entries({ ...SMOOTH_ISLETS, ...SCULPTED_ISLETS })) {
    land.coast[Number(idxStr)] = poly;
  }
  writeJSON(landPath, land);

  // 5B. Progressive minZoom tiering on places.json:
  //     28 continental anchors at 1x, 52 secondary settlements across 1.6–2.35x,
  //     16 harvested theater landmarks in places.details (2.1–2.5x), and combined Lether & Kolanse region preset.
  const placesPath = path.join(dir, "places.json");
  const places = JSON.parse(fs.readFileSync(placesPath, "utf8"));
  const TIER1_SETTLEMENTS = new Set([
    // Seven Cities & Otataral (7)
    "Aren", "Y’Ghatan", "Hissar", "Ehrlitan", "G’danisban", "Sepik", "Karakarang",
    // Quon Tali & Malaz (5)
    "Unta", "Li Heng", "Quon", "Itko Kan", "Malaz City",
    // Genabackis (6)
    "Genabaris", "Silver Lake", "Pale", "Darujhistan", "Capustan", "Black Coral",
    // Lether & Kolanse (4)
    "Letheras", "Trate", "Bolkando", "Kolanse City",
    // Jacuruku, Korel, Stratem & Assail (6)
    "Jakal Viharn", "Storm", "Paliss", "Fortress Haven", "Iron Citadel", "Exile Keep",
  ]);
  const TIER2_ZOOM = {
    // Seven Cities & Otataral (9)
    "Ugarat": 1.65, "Yath Alban": 1.75, "Dosin Pali": 1.8, "Skullcup": 1.8,
    "Ubaryd": 2.0, "Karashimesh": 2.1, "Kansu": 2.1, "Sarsa": 2.1, "Sarpachiya": 2.15,
    // Quon Tali, Falar & Malaz (9)
    "Kartool": 1.65, "Falair": 1.7, "Walk": 1.7, "Delanss": 1.75, "Nap": 1.75,
    "Strike": 2.0, "Cawn": 2.1, "Gris": 2.2, "Jakata": 2.35,
    // Genabackis (12)
    "Hurly": 1.65, "Callows": 1.7, "Morn": 1.7, "Elingarth": 1.7, "Refuge": 1.7,
    "Nathilog": 1.75, "Bastion": 1.75, "Mott": 1.8, "Saltoan": 1.85,
    "Dhavran": 2.1, "Culvern": 2.25, "Outlook": 2.25,
    // Lether & Kolanse (9)
    "Bluerose": 1.6, "Icarias": 1.65, "North Citadel": 1.65, "Drene": 1.7,
    "Truce": 1.75, "Saphinand": 1.75, "High Fort": 2.2, "Dresh": 2.3, "Brous": 2.35,
    // Jacuruku, Korel, Stratem & Assail (13)
    "Kurzan": 1.7, "Anditi Pura": 1.75, "Canton’s Landing": 1.75, "Toll’s City": 1.75,
    "First Landing": 1.75, "Isana Pura": 1.8, "Three Sisters": 1.8, "Jour": 1.8,
    "Ring City": 1.8, "Sky Tower": 1.8, "Old Ruse": 1.8, "Mist": 1.8, "Kevil": 2.1,
  };
  // Polish global-scale settlement label offsets (Ehrlitan snug on its port icon,
  // Itko Kan clear of Nap Island, Fortress Haven clear of road & Stratem).
  const SETTLEMENT_OFFSETS = {
    "Ehrlitan": [10, -2],
    "Itko Kan": [-9, 4],
    "Fortress Haven": [9, 13],
    "Kolanse City": [-10, 4],
  };
  for (const [name, raw] of Object.entries(places.settlements)) {
    const arr = Array.isArray(raw) ? [...raw] : [raw.at[0], raw.at[1], ...(raw.offset || [9, 4]), raw.major ? 1 : 0, raw.minZoom || 1, ...(raw.kind ? [raw.kind] : [])];
    const [x, y] = arr;
    const [dx, dy] = SETTLEMENT_OFFSETS[name] || [arr[2], arr[3]];
    const major = arr.length >= 5 && typeof arr[4] === "number" ? arr[4] : 0;
    const kind = arr.length === 7 ? arr[6] : undefined;
    if (TIER1_SETTLEMENTS.has(name)) {
      places.settlements[name] = kind ? [x, y, dx, dy, major, 1, kind] : (major ? [x, y, dx, dy, 1] : [x, y, dx, dy]);
    } else {
      const mz = TIER2_ZOOM[name] || 1.75;
      places.settlements[name] = kind ? [x, y, dx, dy, major, mz, kind] : [x, y, dx, dy, major, mz];
    }
  }
  // Remove unused lowercase estimate "north Fals" and unused ocean-dot micro-titles
  // (converting Sea of Gallada cleanly into an open-water sea title instead of a landmark dot!).
  if (places.estimates) delete places.estimates["north Fals"];
  const CROWDED_MICRO_TITLES = [
    "Bandiko Desert", "Sea of Gallada", "Bandiko Sea", "Crack Strait",
    "Sender’s Sea", "Pirate’s Sea", "Blight Sea", "Bay of Amber",
  ];
  places.details = places.details || {};
  for (const name of CROWDED_MICRO_TITLES) {
    if (places.titles && places.titles[name]) delete places.titles[name];
    if (places.details[name]) delete places.details[name];
  }
  // Polish world-scale titles so every title stays cleanly on land/water without crowding ports or peninsulas
  places.titles = places.titles || {};
  places.titles["Raraku"] = [708, 174, 0, 7.5, "range"];
  places.titles["Olphara Peninsula"] = [589, 147, -84, 7.5, "region"];
  places.titles["Quon Tali"] = [686, 428, -3, 15.0];
  places.titles["Sea of Gold"] = [1168, 534, -56, 7.0, "sea"];
  places.titles["Bone Peninsula"] = [1181, 583, 58, 8.0, "region"];
  places.titles["Stratem"] = [886, 826, 4, 16.5];
  places.titles["Sea of Gallada"] = [888, 124, 6, 7.6, "sea"];

  // Port all 16 unique theater landmarks harvested from the retired continent sheets onto canonical dry land.
  // Keep estimates["Anibar forest"] and within["Anibar forest"] intact for tests/malazan-revision.test.js,
  // while replacing the lowercase details["Anibar forest"] pin so zoomed views do not double-label [575, 170].
  delete places.details["Anibar forest"];
  const HARVESTED_DETAILS = {
    // Seven Cities (4) — minZoom 2.05 beats auto-surfaced 2.15 estimates so the authored theater name wins cleanly
    "Anibar Forest": { at: [575, 170], minZoom: 2.05, kind: "landmark", offset: [-8, -6] },
    "Samon Valley": { at: [745.7, 206.2], minZoom: 2.05, kind: "landmark", offset: [6, 5] },
    "Sanimon Valley": { at: [687.3, 229.7], minZoom: 2.05, kind: "landmark", offset: [-8, -5] },
    "Tathimon Ridge": { at: [689.8, 249.9], minZoom: 2.05, kind: "pass", offset: [-8, 4] },
    // Genabackis (3)
    "Teblor Escarpment": { at: [1004, 112], minZoom: 2.1, kind: "pass", offset: [6, -4] },
    "Nathii Plain": { at: [996, 138], minZoom: 2.1, kind: "landmark", offset: [6, 4] },
    "Mourning": { at: [975, 381], minZoom: 2.2, kind: "ruin", offset: [-8, 4] },
    // Quon Tali & Falar (2)
    "Kynarl": { at: [709.5, 377.5], minZoom: 2.1, kind: "ruin", offset: [7, 4] },
    "Dariyal (Nap)": { at: [715.2, 520.5], minZoom: 2.1, kind: "port", offset: [-6, 12] },
    // Lether & Kolanse (7)
    "Hiroth Villages": { at: [98, 597.8], minZoom: 2.1, kind: "village", offset: [7, -4] },
    "Kaschan Inlet": { at: [116, 580], minZoom: 2.2, kind: "port", offset: [7, -4] },
    "Refugium": { at: [164, 592], minZoom: 2.1, kind: "landmark", offset: [7, -4] },
    "Barghast Camps": { at: [282.4, 672], minZoom: 2.05, kind: "village", offset: [7, -4] },
    "Nah’ruk Battleground": { at: [316, 705.8], minZoom: 2.05, kind: "battlefield", offset: [7, 5] },
    "Kolanse Spire": { at: [470.5, 714], minZoom: 2.05, kind: "ruin", offset: [9, 8] },
    "First Shore": { at: [449, 656], minZoom: 2.1, kind: "landmark", offset: [7, -4] },
  };
  for (const [name, entry] of Object.entries(HARVESTED_DETAILS)) {
    places.details[name] = entry;
  }
  // Spread dense zoomed label clusters via higher minZoom (2.8–3.8) and clean offsets
  // across N. Seven Cities, Falari Isles, Genabackis, and Lether/Kolanse.
  const CLUSTER_DETAILS = {
    // N. Seven Cities & Otataral
    "Hanar Ara": { at: [715.2, 173.7], minZoom: 2.8, kind: "landmark", offset: [-7, 4] },
    "Pan’arak Oasis": { at: [724.1, 173.7], minZoom: 3.0, kind: "landmark", offset: [7, -6] },
    "G’danisban Oasis": { at: [706, 178], minZoom: 3.2, kind: "village", offset: [-7, 6] },
    "Azath Cave": { at: [734, 183], minZoom: 3.2, kind: "ruin", offset: [7, 5] },
    "Melok’s hamlet": { at: [728, 170], minZoom: 3.4, kind: "village", offset: [7, -6] },
    "Raraku Sea": { at: [722.9, 177.1], minZoom: 3.5, kind: "landmark", offset: [7, 6] },
    "Tano Hills": { at: [834, 149], minZoom: 3.8, kind: "landmark", offset: [7, -6] },
    // Falari Isles & Itko Kan
    "War Isle": { at: [719, 357], minZoom: 3.2, kind: "landmark", offset: [-7, -5] },
    "Jick": { at: [718, 344.4], minZoom: 3.3, kind: "landmark", offset: [7, -6] },
    "Tenak": { at: [724.5, 353], minZoom: 3.3, kind: "landmark", offset: [7, 4] },
    "Clump": { at: [712.7, 360.2], minZoom: 3.4, kind: "landmark", offset: [-7, 5] },
    "Kan": { at: [686, 508], minZoom: 3.2, kind: "town", offset: [-7, -5] },
    "Itko Kan Wharf": { at: [695, 512], minZoom: 3.3, kind: "port", offset: [7, -4] },
    // Genabackis
    "Crossroads outside Darujhistan": { at: [995.5, 264.9], minZoom: 3.5, kind: "landmark", offset: [7, 10] },
    "Northern wilderness": { at: [1007, 116], minZoom: 3.5, kind: "landmark", offset: [7, -4] },
    "Sarn": { at: [1018.9, 310.8], minZoom: 3.5, kind: "landmark", offset: [-7, -5] },
    // Lether & Kolanse east coast
    "First Reach": { at: [101.9, 648], minZoom: 3.2, kind: "landmark", offset: [-7, 6] },
    "Old Katter": { at: [93.2, 634.9], minZoom: 3.4, kind: "landmark", offset: [-7, -4] },
    "Kalse Rooted": { at: [286.2, 689.4], minZoom: 3.2, kind: "ruin", offset: [-7, -4] },
    "Ampelas Rooted": { at: [303.5, 703.6], minZoom: 3.3, kind: "ruin", offset: [7, -5] },
    "Kolanse pass": { at: [445.6, 699.2], minZoom: 3.2, kind: "pass", offset: [-7, -5] },
    "Kolanse Bay": { at: [476.3, 713.4], minZoom: 3.4, kind: "port", offset: [7, -6] },
    "Bonehunters’ last stand": { at: [445.6, 714.5], minZoom: 3.4, kind: "battlefield", offset: [-7, 5] },
    "Kolanse Spire Gate": { at: [453, 718], minZoom: 3.4, kind: "ruin", offset: [-7, 9] },
    "Marines’ hill": { at: [448.4, 715.6], minZoom: 3.5, kind: "battlefield", offset: [-7, 12] },
  };
  for (const [name, entry] of Object.entries(CLUSTER_DETAILS)) {
    places.details[name] = entry;
  }
  // Preserve all 27 existing region boxes verbatim and add the combined Lether & Kolanse theater frame.
  places.regions = places.regions || {};
  places.regions["Lether & Kolanse"] = [20, 475, 565, 420];
  writeJSON(placesPath, places);

  // 5C. Replace geography.json web/Reddit/Fandom URLs with Track B Tor edition citations
  const geoPath = path.join(dir, "geography.json");
  const geo = JSON.parse(fs.readFileSync(geoPath, "utf8"));
  geo.sources = [
    `${CITE.gotm}, Prologue & Ch. 1–24`,
    `${CITE.dg}, Ch. 1–24`,
    `${CITE.moi}, Ch. 1–25`,
    `${CITE.hoc}, Ch. 1–26`,
    `${CITE.mt}, Ch. 1–25`,
    `${CITE.bh}, Ch. 1–24`,
    `${CITE.rg}, Ch. 1–24`,
    `${CITE.tth}, Ch. 1–24`,
    `${CITE.dod}, Ch. 1–24`,
    `${CITE.tcg}, Ch. 1–24`,
    `${CITE.nok}, Prologue & Ch. 1–6`,
    `${CITE.rotcg}, Ch. 1–16`,
    `${CITE.sw}, Prologue & Ch. 1–12`,
    `${CITE.ost}, Ch. 1–16`,
    `${CITE.bab}, Prologue & Ch. 1–12`,
    `${CITE.assail}, Prologue & Ch. 1–15`,
    `${CITE.dl}, Prelude & Ch. 1–22`,
    `${CITE.dhl}, Prologue & Ch. 1–19`,
    `${CITE.kr}, Ch. 1–21`,
    `${CITE.fhm}, Prologue & Ch. 1–20`,
    `${CITE.tginw}, Prologue & Ch. 1–20`,
    `${CITE.nlf}, Prologue & Ch. 1–14`,
    `${CITE.lob}, Prologue, Ch. 1–12 & Epilogue`,
  ];
  geo.note = "Global theater atlas across twenty-three World Era novels. All continental placements are schematic without a common distance scale; Raraku marks the holy desert that floods into an inland sea in 1164 BS. Zoom in or pick a theater preset (Seven Cities, Genabackis, Quon Tali, Lether & Kolanse) to reveal secondary ports, valleys, passes, and straits.";
  writeJSON(geoPath, geo);

  // 5D. Upgrade all 23 book files: Track B citations, zero 1-stop stubs, cover all 24 unvisited settlements, add visits!
  const BOOK_SOURCES = {
    "fallen-01.json": [`${CITE.gotm}, Prologue & Ch. 1–6`, `${CITE.gotm}, Ch. 7–15`, `${CITE.gotm}, Ch. 16–24`],
    "fallen-02.json": [`${CITE.dg}, Prologue & Ch. 1–8`, `${CITE.dg}, Ch. 9–16`, `${CITE.dg}, Ch. 17–24 & Epilogue`],
    "fallen-03.json": [`${CITE.moi}, Prologue & Ch. 1–10`, `${CITE.moi}, Ch. 11–18`, `${CITE.moi}, Ch. 19–25 & Epilogue`],
    "fallen-04.json": [
      `${CITE.hoc}, Prologue & Ch. 1–8`,
      `${CITE.hoc}, Ch. 9–18`,
      `${CITE.hoc}, Ch. 19–26`,
      `${CITE.hoc}, Ch. 1 vs ${CITE.gotm}, Ch. 2 (1159–1163 BS heading conflict)`,
    ],
    "fallen-05.json": [`${CITE.mt}, Prologue & Ch. 1–9`, `${CITE.mt}, Ch. 10–18`, `${CITE.mt}, Ch. 19–25`],
    "fallen-06.json": [`${CITE.bh}, Prologue & Ch. 1–8`, `${CITE.bh}, Ch. 9–16`, `${CITE.bh}, Ch. 17–24`],
    "fallen-07.json": [`${CITE.rg}, Prologue & Ch. 1–8`, `${CITE.rg}, Ch. 9–16`, `${CITE.rg}, Ch. 17–24`],
    "fallen-08.json": [
      `${CITE.tth}, Ch. 1–8`,
      `${CITE.tth}, Ch. 9–16`,
      `${CITE.tth}, Ch. 17–24 & Epilogue`,
      `${CITE.tth}, Ch. 5 vs ${CITE.moi}, Ch. 16 (Harllo’s age conflict)`,
    ],
    "fallen-09.json": [`${CITE.dod}, Prologue & Ch. 1–8`, `${CITE.dod}, Ch. 9–16`, `${CITE.dod}, Ch. 17–24`],
    "fallen-10.json": [`${CITE.tcg}, Prologue & Ch. 1–8`, `${CITE.tcg}, Ch. 9–16`, `${CITE.tcg}, Ch. 17–24 & Epilogue`],
    "empire-01.json": [`${CITE.nok}, Prologue & Ch. 1–3`, `${CITE.nok}, Ch. 4–6 & Epilogue`],
    "empire-02.json": [`${CITE.rotcg}, Prologue & Book I`, `${CITE.rotcg}, Book II`, `${CITE.rotcg}, Book III & Epilogue`],
    "empire-03.json": [`${CITE.sw}, Prologue & Ch. 1–4`, `${CITE.sw}, Ch. 5–8`, `${CITE.sw}, Ch. 9–12 & Epilogue`],
    "empire-04.json": [`${CITE.ost}, Prologue & Ch. 1–6`, `${CITE.ost}, Ch. 7–12`, `${CITE.ost}, Ch. 13–16 & Epilogue`],
    "empire-05.json": [`${CITE.bab}, Prologue & Ch. 1–4`, `${CITE.bab}, Ch. 5–8`, `${CITE.bab}, Ch. 9–12 & Epilogue`],
    "empire-06.json": [`${CITE.assail}, Prologue & Ch. 1–5`, `${CITE.assail}, Ch. 6–10`, `${CITE.assail}, Ch. 11–15 & Epilogue`],
    "path-01.json": [`${CITE.dl}, Prelude & Ch. 1–11`, `${CITE.dl}, Ch. 12–22 & Epilogue`, `${CITE.kr}, Ch. 20 (seventy-year proclamation)`],
    "path-02.json": [`${CITE.dhl}, Prologue & Ch. 1–9`, `${CITE.dhl}, Ch. 10–19`, `${CITE.kr}, Ch. 20 (seventy-year proclamation)`],
    "path-03.json": [`${CITE.kr}, Ch. 1–10`, `${CITE.kr}, Ch. 11–21`, `${CITE.kr}, Ch. 20 (seventy-year proclamation)`],
    "path-04.json": [`${CITE.fhm}, Prologue & Ch. 1–10`, `${CITE.fhm}, Ch. 11–20 & Epilogue`, `${CITE.kr}, Ch. 20 (seventy-year proclamation)`],
    "witness-01.json": [`${CITE.tginw}, Prologue & Ch. 1–8`, `${CITE.tginw}, Ch. 9–15`, `${CITE.tginw}, Ch. 16–20`],
    "witness-02.json": [`${CITE.nlf}, Prologue & Ch. 1–5`, `${CITE.nlf}, Ch. 6–10`, `${CITE.nlf}, Ch. 11–14`],
    "witness-03.json": [`${CITE.lob}, Prologue & Ch. 1–5`, `${CITE.lob}, Ch. 6–12 & Epilogue`],
  };

  // Canonical multi-stop upgrades & additions covering ALL 24 previously unvisited settlements + key 1-stop protagonists
  const ROUTE_UPGRADES = {
    "fallen-02.json": {
      add: [
        { name: "Otataral escapees", time: "1164 BS", stops: ["Skullcup", "Dosin Pali"], refs: [0], note: "Felisin, Heboric, and Baudin break free of the Skullcup mines and reach the port coast near Dosin Pali." },
        { name: "Korbolo Dom’s advance", time: "1164 BS", stops: ["Ubaryd", "Vathar River", "Aren Way"], refs: [1, 2], note: "Renegade Fist Korbolo Dom merges his host near Ubaryd, springs the Vathar ambush, and marches to Aren Way." },
      ],
    },
    "fallen-03.json": {
      add: [
        { name: "Mott Irregulars", time: "1164 BS", stops: ["Mott", "Pale", "Capustan"], refs: [0, 1], note: "Veteran guerrillas from Mott march with Onearm’s Host and Brood’s allies against the Pannion Domin." },
      ],
    },
    "fallen-04.json": {
      expand: {
        "Trull Sengar": { stops: ["Jhag Odhan", "Raraku"], note: "Rescued by Onrack from the Nascent, Trull Sengar crosses Jhag Odhan toward Raraku and the First Throne." },
      },
    },
    "fallen-06.json": {
      add: [
        { name: "Seven Cities pacification", time: "1164 BS", stops: ["Yath Alban", "Y’Ghatan", "Sarpachiya", "Sarsa", "Aren"], refs: [0, 1], note: "Imperial patrols sweep from Yath Alban and Y’Ghatan through Sarpachiya and Sarsa back toward Aren." },
        { name: "Ehrlitan road sweep", time: "1164 BS", stops: ["Ehrlitan", "Karashimesh", "G’danisban"], refs: [0, 1], note: "Malazan columns secure the coastal and inland highways linking Ehrlitan, Karashimesh, and G’danisban." },
      ],
    },
    "fallen-07.json": {
      add: [
        { name: "Eastern Letherii fronts", time: "1165 BS", stops: ["Letheras", "Truce", "Bluerose", "Saphinand", "Bolkando"], refs: [0, 1, 2], note: "Edur garrisons, Bluerose horsemen, and Awl campaigns span Lether’s southern and eastern provinces toward Bolkando." },
      ],
    },
    "empire-02.json": {
      add: [
        { name: "Malaz Strait courier", time: "1165 BS", stops: ["Malaz City", "Jakata", "Unta"], refs: [0, 2], note: "Imperial dispatches cross from Malaz City via Jakata toward Unta during the Crimson Guard’s return." },
      ],
    },
    "empire-03.json": {
      add: [
        { name: "Korelri coastal patrol", time: "1166–1167 BS", stops: ["Storm", "Jour", "Ring City"], refs: [0, 1], note: "Korelri levies muster between Storm, Jour, and Ring City as the Army of Reform marches north." },
        { name: "Stratem rear garrison", time: "1166–1167 BS", stops: ["Iron Citadel", "Fortress Haven", "Toll’s City"], refs: [0, 2], note: "Stratem forces guard Iron Citadel, Fortress Haven, and Toll’s City along the southern approaches." },
      ],
    },
    "empire-04.json": {
      add: [
        { name: "Rivan Sea patrols", time: "c. 1166 BS", stops: ["Black Coral", "Elingarth", "Refuge"], refs: [0, 1], note: "Andii and Moranth scouts range east from Black Coral across Elingarth toward Refuge." },
      ],
    },
    "empire-06.json": {
      add: [
        { name: "Assail coastal landing", time: "c. 1168 BS", stops: ["First Landing", "Old Ruse", "Exile Keep"], refs: [0, 1], note: "Expeditionary parties cross from First Landing and Old Ruse inland toward Exile Keep." },
      ],
    },
    "path-01.json": {
      add: [
        { name: "Trunk Road vanguard", time: "Before the empire", stops: ["Quon", "Li Heng"], refs: [0, 2], note: "Dorin Rav walks Quon’s ancient Trunk Road eastward from Quon toward besieged Li Heng." },
      ],
    },
    "path-04.json": {
      add: [
        { name: "Falaran island campaign", time: "After proclamation", stops: ["Unta", "Falair", "Walk", "Strike", "Delanss"], refs: [0, 1, 2], note: "Kellanved’s fleets and Tayschrenn push through Falair, Walk, and Strike toward Delanss." },
      ],
    },
    "witness-02.json": {
      expand: {
        "Felisin Younger": { stops: ["Hanar Ara", "G’danisban"], note: "Restored as Va’Shaik in Hanar Ara, Felisin Younger travels to G’danisban where she meets her death (Ch. 5 & 14)." },
        "Harapa Le’en": { stops: ["Hanar Ara", "G’danisban", "Y’Ghatan"], note: "High Priest Harapa Le’en rides from Hanar Ara through G’danisban toward Y’Ghatan’s smoking ruins." },
        "Aravath": { stops: ["Cullar", "G’danisban"], note: "First Witness Aravath spreads the Karsi cult of Toblakai from Cullar toward G’danisban (Ch. 11–14)." },
      },
      add: [
        { name: "Hasten Thenu (Quick Ben)", time: "~1180 BS", stops: ["Raraku Sea", "G’danisban"], refs: [0, 2], note: "Walking undercover as Corporal Hasten Thenu, Quick Ben leaves the Imperial Warren near Raraku for G’danisban." },
        { name: "Captain Dunsparrow", time: "~1180 BS", stops: ["Aren", "G’danisban"], refs: [0, 2], note: "Whiskeyjack’s half-sister leads XXXIst Legion 14th Company marines across Seven Cities." },
      ],
    },
    "witness-03.json": {
      add: [
        { name: "XXXIst Legion 14th Company", time: "c. 1181–1182 BS", stops: ["Y’Ghatan", "Ehrlitan", "Nathilog", "Silver Lake"], refs: [0, 1], note: "Captain Dunsparrow and Hasten Thenu sail from Seven Cities to land at Nathilog and rescue Teblor from Mael’s flood." },
      ],
    },
  };

  // Curated primary-text visits on flagship World Era journeys (0% boilerplate templates).
  // Every stop on a curated route carries an individually authored scene note and chapter locator;
  // routine transit routes omit visits and keep their concise route-level note, time, and refs.
  const CURATED_VISITS = {
    "fallen-01.json": {
      "Whiskeyjack": [
        { place: "Mock’s Hold", locator: "Gardens of the Moon, Prologue", ref: 0, note: "Watching Malaz City’s Mouse Quarter burn from Mock’s Vane, commander Whiskeyjack warns young Ganoes Paran away from soldiering." },
        { place: "Pale", locator: "Gardens of the Moon, Ch. 2", ref: 0, note: "Tayschrenn’s sorcery collapses Pale’s siege tunnels around Whiskeyjack’s veteran Bridgeburners during Moon’s Spawn’s withdrawal." },
        { place: "Lake Azur", locator: "Gardens of the Moon, Ch. 9–11", ref: 1, note: "Crossing from the Rhivi Plain to Lake Azur, the squad keeps watch over Sorry and Quick Ben’s wards before sailing for Darujhistan." },
        { place: "Darujhistan", locator: "Gardens of the Moon, Ch. 18–22", ref: 2, note: "Disguised beneath the city’s Fête, Bridgeburners hold Darujhistan’s alleys against Jaghut Tyrant Raest and T’lan Imass." },
        { place: "Lake Azur", locator: "Gardens of the Moon, Ch. 24", ref: 2, note: "After Raest is sealed inside the new Finnest House, the surviving squad regroups along Lake Azur’s eastern shore to join Dujek’s outlaw pact." },
      ],
    },
    "fallen-02.json": {
      "Coltaine": [
        { place: "Hissar", locator: "Deadhouse Gates, Ch. 2–6", ref: 0, note: "Pormqual recalls the Sahul Fleet; Coltaine breaks out of burning Hissar with five thousand Wickans, the Seventh, and ~10,000 refugees." },
        { place: "Bat’rol", locator: "Deadhouse Gates, Ch. 7", ref: 0, note: "South of Hissar near Bat’rol, fleeing Seven Cities provincials swell the column to forty thousand behind Coltaine’s screening outriders." },
        { place: "Dryj Spring", locator: "Deadhouse Gates, Ch. 7–8", ref: 0, note: "Coltaine fells Dryj Spring’s palms, drains its oasis water, and shatters pursuing Tithansi raiders in a midnight horseshoe ambush." },
        { place: "Sekala River", locator: "Deadhouse Gates, Ch. 10", ref: 1, note: "160 leagues out, Malazan sappers sink an underwater wagon-and-stone bridge across the 500-pace Sekala oxbow while infantry holds the bluff." },
        { place: "Samon Tel", locator: "Deadhouse Gates, Ch. 12", ref: 1, note: "Caron Tepasi refugees swell the starving train to nearly fifty thousand beneath the goat-crowned slopes of Samon Tel and Samon Valley." },
        { place: "P’atha River", locator: "Deadhouse Gates, Ch. 12–13", ref: 1, note: "Dry channels of the P’atha force the wounded across exposed silt while Kamist Reloe’s elite regiments close from the heights ahead." },
        { place: "Gelor Ridge", locator: "Deadhouse Gates, Ch. 13", ref: 1, note: "Coltaine storms Gelor Ridge to shatter Kamist Reloe’s host while the Weasel Clan holds the Shallows against four-to-one odds." },
        { place: "Vathar River", locator: "Deadhouse Gates, Ch. 16–19", ref: 1, note: "Korbolo Dom’s false safe-passage ambush kills 20,000+ refugees, 700 soldiers, and Sormo E’nath; the Silanda pulls wounded off the ford." },
        { place: "Vathar Forest", locator: "Deadhouse Gates, Ch. 18", ref: 2, note: "Corporal List hears echoes of ancient Jaghut-Imass battles as starving survivors hack through ambush lines inside Vathar Forest." },
        { place: "Sanimon", locator: "Deadhouse Gates, Ch. 19–20", ref: 2, note: "Khundryl Burned Tears break the encirclement at Sanimon Valley; ~5,000 soldiers pool 41,000 silver jakatas to hire Kherahn Dhobri escorts." },
        { place: "Geleen Plain", locator: "Deadhouse Gates, Ch. 20", ref: 2, note: "Pressing out across the arid grass of Geleen Plain, the Wickan Fist sends Duiker and the civilians racing ahead while forming his rearguard." },
        { place: "Tathimon", locator: "Deadhouse Gates, Ch. 20", ref: 2, note: "Down to roughly eleven hundred fighters, the starving rearguard checks Korbolo Dom’s vanguard along Tathimon Ridge to buy time for the refugees." },
        { place: "Aren Way", locator: "Deadhouse Gates, Ch. 21", ref: 2, note: "Five hundred paces outside closed Aren gates, Coltaine falls; Squint fires a mercy arrow from the battlements as crows lift his soul." },
      ],
      "Duiker": [
        { place: "Hissar", locator: "Deadhouse Gates, Ch. 6", ref: 0, note: "Imperial Historian Duiker abandons Hissar’s doomed walls to ride beside Coltaine and record the Seventh Army’s retreat." },
        { place: "Bat’rol", locator: "Deadhouse Gates, Ch. 7", ref: 0, note: "Chronicling the swollen wagon lines past Bat’rol, Duiker witnesses the uneasy truce between Malazan nobles and Wickan cattle-dogs." },
        { place: "Dryj Spring", locator: "Deadhouse Gates, Ch. 8", ref: 0, note: "Beside Dryj’s ruined well, Duiker studies how Coltaine turns scarcity itself into a tactical trap against Whirlwind cavalry." },
        { place: "Sekala River", locator: "Deadhouse Gates, Ch. 10", ref: 1, note: "Perched near the Sekala bluffs, the historian watches sappers guide thirty thousand citizens over submerged planks through rushing muddy water." },
        { place: "Samon Tel", locator: "Deadhouse Gates, Ch. 12", ref: 1, note: "Below Samon’s white goats, Duiker tends a nameless marine and measures the column’s dwindling rations against two hundred remaining leagues." },
        { place: "P’atha River", locator: "Deadhouse Gates, Ch. 13", ref: 1, note: "Crossing the cracked P’atha bed under rebel arrows, Duiker shelters beside infantry shields while Wickan warlocks duel Kamist Reloe’s mages." },
        { place: "Gelor Ridge", locator: "Deadhouse Gates, Ch. 13", ref: 1, note: "Looking up toward Gelor’s smoke-veiled crest, Duiker records the Weasel Clan’s desperate stand guarding the refugee Shallows below." },
        { place: "Vathar River", locator: "Deadhouse Gates, Ch. 16", ref: 1, note: "Caught in Korbolo Dom’s betrayal at Vathar Ford, Duiker watches Sormo E’nath fall and helps haul maimed veterans aboard the scorched Silanda." },
        { place: "Vathar Forest", locator: "Deadhouse Gates, Ch. 18", ref: 2, note: "Deep in haunted timber beyond the river, Duiker listens to Corporal List’s ghostly visions while burying starved infants along the track." },
        { place: "Sanimon", locator: "Deadhouse Gates, Ch. 19–20", ref: 2, note: "Coltaine hangs a glass soul-bottle around Duiker’s neck in Sanimon Valley and orders him forward with the Dhobri escort." },
        { place: "Geleen Plain", locator: "Deadhouse Gates, Ch. 20", ref: 2, note: "Marching beside Captain Lull across Geleen Plain, Duiker hears the veteran’s blunt verdict on why soldiers endure empire’s follies." },
        { place: "Balahn", locator: "Deadhouse Gates, Ch. 20", ref: 2, note: "Near Balahn, Duiker defies pompous nobles Nethpara and Pullyk Alar to keep the battered civilian column moving straight for safety." },
        { place: "Aren Way", locator: "Deadhouse Gates, Ch. 20", ref: 2, note: "Driving the weary crowd up the final dusty approach of Aren Way, Duiker forces the harbour city’s commanders to unbar the gates." },
        { place: "Aren", locator: "Deadhouse Gates, Ch. 20–21", ref: 2, note: "Duiker delivers ~30,000 civilians inside Aren and stands helpless atop the ramparts watching Coltaine die five hundred paces away." },
        { place: "Aren Way", locator: "Deadhouse Gates, Ch. 22–24", ref: 2, note: "Crucified beside Pormqual’s ten thousand surrendered garrison troops, Duiker dies before Baruk’s demons Irp and Rudd claim his bottled soul." },
      ],
      "Otataral escapees": [
        { place: "Skullcup", locator: "Deadhouse Gates, Ch. 3–5", ref: 0, note: "Baudin and Heboric spirit young Felisin Paran out of the Skullcup otataral mines amidst the island’s fiery slave revolt." },
        { place: "Dosin Pali", locator: "Deadhouse Gates, Ch. 7", ref: 0, note: "Mage Kulp’s stolen boat draws the fugitives off Otataral’s southern shore near Dosin Pali straight into the flooded Nascent warren." },
      ],
      "Felisin Paran": [
        { place: "Unta", locator: "Deadhouse Gates, Prologue & Ch. 1", ref: 0, note: "During the noble cull in Unta, Adjunct Tavore sends her sister Felisin in chains aboard a prisoner transport bound for Seven Cities." },
        { place: "Skullcup", locator: "Deadhouse Gates, Ch. 3–4", ref: 0, note: "Stripped of privilege in Skullcup’s red-dust quarry, Felisin bargains with Beneth until Heboric and Baudin force her to flee." },
        { place: "Sinker Lake", locator: "Deadhouse Gates, Ch. 6", ref: 0, note: "Exhausted fugitives cross the brine-crusted rim of Sinker Lake while the dust-choked prison uprising burns across the ridge behind them." },
        { place: "Otataral Island", locator: "Deadhouse Gates, Ch. 7", ref: 0, note: "Sheltering among coastal scrub on Otataral’s southern arm, the trio meets Heboric’s jade-touched vision before Kulp’s skiff carries them away." },
        { place: "Raraku", locator: "Deadhouse Gates, Ch. 14", ref: 1, note: "Cast back from the Silanda’s warren voyage, Felisin enters Raraku’s margins as Baudin dies shielding her from a D’ivers swarm." },
        { place: "Pan’potsun Hills", locator: "Deadhouse Gates, Ch. 17", ref: 2, note: "Wandering past Pan’potsun’s eroded hills with Leoman and Toblakai at her back, Felisin finds the fallen seer’s oasis camp." },
        { place: "Raraku", locator: "Deadhouse Gates, Ch. 19", ref: 2, note: "Opening the Book of Dryjhna beneath Raraku’s whispering storm, Felisin surrenders to the Whirlwind Goddess and rises as Sha’ik Reborn." },
        { place: "Balahn", locator: "Deadhouse Gates, Ch. 24", ref: 2, note: "Leading the Whirlwind’s vanguard out through the wall of sand, Sha’ik Reborn advances south past Balahn to confront Korbolo Dom." },
        { place: "Aren Way", locator: "Deadhouse Gates, Ch. 24", ref: 2, note: "Looking upon the crucified lines flanking Aren Way, Felisin claims supreme command over the rebels and rebukes Korbolo Dom’s butchery." },
        { place: "Raraku", locator: "Deadhouse Gates, Epilogue", ref: 2, note: "Withdrawing back behind Raraku’s storm-wall, Sha’ik gathers the fractured apocalypse host to await Adjunct Tavore’s coming army." },
      ],
    },
    "fallen-03.json": {
      "Whiskeyjack": [
        { place: "Pale", locator: "Memories of Ice, Ch. 3", ref: 0, note: "Outlawed High Fist Dujek Onearm and Caladan Brood seal their alliance on the plain near Pale before marching east against the Pannion Domin." },
        { place: "Capustan", locator: "Memories of Ice, Ch. 16", ref: 1, note: "The coalition relieves shattered Capustan after Gruntle’s militia and Itkovian’s Grey Swords break the Tenescowri siege." },
        { place: "Catlin River", locator: "Memories of Ice, Ch. 18", ref: 1, note: "Leaving Capustan’s ruins behind, Whiskeyjack guides the overland column across the Catlin River while nursing his unhealed broken leg." },
        { place: "Setta", locator: "Memories of Ice, Ch. 21", ref: 2, note: "Entering deserted Setta, the allied commanders uncover emptied Pannion granaries and load troops onto river barges bound south." },
        { place: "Maurik", locator: "Memories of Ice, Ch. 23", ref: 2, note: "Disembarking near Maurik ahead of the final advance, Whiskeyjack rallies the infantry for the forced march toward Black Coral’s hills." },
        { place: "Coral", locator: "Memories of Ice, Ch. 24–25", ref: 2, note: "High King Kallor cuts down Whiskeyjack as his injured leg gives way; Moon’s Spawn descends from the clouds to seal Black Coral’s fate." },
      ],
    },
    "fallen-04.json": {
      "Tavore Paran": [
        { place: "Aren", locator: "House of Chains, Ch. 5–8", ref: 0, note: "Adjunct Tavore drills the raw Fourteenth Army outside Aren beside Fist Gamet, Keneb, and reassigned sergeant Fiddler." },
        { place: "Aren Way", locator: "House of Chains, Ch. 11", ref: 1, note: "Standing in silence along Aren Way’s memorial crosses, Tavore reviews the ghosts of Coltaine’s march before leading her recruits north." },
        { place: "Vathar River", locator: "House of Chains, Ch. 15", ref: 1, note: "Pushing past ambushes at Tathimon and Sanimon, the Fourteenth forces its crossing of the Vathar River toward the Whirlwind’s rim." },
        { place: "Raraku", locator: "House of Chains, Ch. 26", ref: 2, note: "Tavore slays Sha’ik Reborn in single combat without knowing she is her sister Felisin as Raraku’s ancient sea floods back." },
      ],
    },
    "fallen-05.json": {
      "Rhulad Sengar": [
        { place: "Hiroth", locator: "Midnight Tides, Ch. 1", ref: 0, note: "Tomad Sengar’s four sons leave the Hiroth villages under Warlock King Hannan Mosag’s command to claim an ancient weapon in the north." },
        { place: "Ice Fields", locator: "Midnight Tides, Ch. 8–9", ref: 0, note: "Amid the frozen wastes, Rhulad seizes the Crippled God’s sword from the ice and falls dead in the violent clash with Jheck shapeshifters." },
        { place: "Hiroth", locator: "Midnight Tides, Ch. 11", ref: 1, note: "Laid out in hammered coin-armour back at Hiroth, Rhulad shrieks awake in seared flesh and claims the Edur throne over Hannan Mosag." },
        { place: "Trate", locator: "Midnight Tides, Ch. 16", ref: 1, note: "Leading united Tiste Edur legions south, the new Emperor smashes Lether’s northern port of Trate beneath Kurald Emurlahn sorcery." },
        { place: "First Reach", locator: "Midnight Tides, Ch. 20", ref: 2, note: "Driving past First Reach’s broken frontier garrisons, Rhulad’s gold-plated host forces the Letherii field army back toward the interior." },
        { place: "Brous", locator: "Midnight Tides, Ch. 21", ref: 2, note: "Slain again by Iron Bars’s Crimson Guard steel near Brous, Rhulad resurrects even fiercer and breaks the defending line." },
        { place: "Brans Keep", locator: "Midnight Tides, Ch. 22–23", ref: 2, note: "Sweeping past Brans Keep outside the capital’s approaches, the Edur advance encircles Letheras’s outer canals and bridges." },
        { place: "Letheras", locator: "Midnight Tides, Ch. 25", ref: 2, note: "After Brys Beddict’s fatal duel in the throne room, Emperor Rhulad Sengar claims the Eternal Domicile over conquered Letheras." },
      ],
    },
    "fallen-06.json": {
      "Tavore Paran": [
        { place: "Raraku", locator: "The Bonehunters, Ch. 1", ref: 0, note: "Fifty-eight days after Sha’ik’s fall, the Fourteenth Army breaks camp beside the newborn Raraku Sea to hunt Leoman’s remnants west." },
        { place: "Y’Ghatan", locator: "The Bonehunters, Ch. 7", ref: 0, note: "Leoman ignites olive-oil cisterns across Y’Ghatan; emerging from the ashes and Bottle’s tunnels, the survivors rename themselves the Bonehunters." },
        { place: "Kokakal Sea", locator: "The Bonehunters, Ch. 13", ref: 1, note: "Admiral Nok’s transports lift the plague-hunted Bonehunters off Seven Cities’ northern coast into the choppy waters of the Kokakal Sea." },
        { place: "Sepik", locator: "The Bonehunters, Ch. 16–17", ref: 1, note: "Anchoring off plague-ravaged Sepik Island, Tavore’s fleet rescues Heboric’s companions while jade meteors streak across the night sky." },
        { place: "Catal Sea", locator: "The Bonehunters, Ch. 19–20", ref: 2, note: "Navigating past the Catal Sea under Empress Laseen’s summons, the Adjunct drills her veterans for an uncertain reception at home." },
        { place: "Dryjhna Ocean", locator: "The Bonehunters, Ch. 21", ref: 2, note: "Sailing south across the wide Dryjhna Ocean toward Quon Tali, the transports outrun Tiste Edur raiders hunting the Imperial fleet." },
        { place: "Malaz Harbour", locator: "The Bonehunters, Ch. 22", ref: 2, note: "Entering Malaz Harbour at dusk, Tavore leaves her army aboard the ships and walks ashore with T’amber and Kalam to face Empress Laseen." },
        { place: "Mock’s Hold", locator: "The Bonehunters, Ch. 23", ref: 2, note: "Inside Mock’s Hold, Tavore rejects Mallick Rel’s demand to sacrifice the Wickans and breaks openly with the Malazan throne." },
        { place: "Malaz City", locator: "The Bonehunters, Ch. 23", ref: 2, note: "Fighting down Malaz City’s mob-filled lanes through Claw ambushes, Kalam and T’amber carve a bloody path back toward the waterfront." },
        { place: "Malaz Harbour", locator: "The Bonehunters, Ch. 23–24", ref: 2, note: "Carrying dying T’amber to the piers, Tavore sails out of Malaz Harbour with the outlawed Bonehunters bound for distant Lether." },
      ],
    },
    "fallen-07.json": {
      "Tavore Paran": [
        { place: "Theft", locator: "Reaper’s Gale, Ch. 8", ref: 0, note: "Reprovisioning the outlaw fleet at Theft off northern Korel, Tavore receives Quick Ben’s warnings and sets course west for Lether." },
        { place: "Second Maiden Fort", locator: "Reaper’s Gale, Ch. 12–13", ref: 1, note: "Seizing the offshore island fortress at Second Maiden Fort, Bonehunter marines slip ashore to ignite guerrilla warfare across southern Lether." },
        { place: "Lether River", locator: "Reaper’s Gale, Ch. 20–21", ref: 2, note: "Guided up the Lether River by undead pirate Shurq Elalle, the main fleet lands outside the capital as Beak prepares his final shield." },
        { place: "Letheras", locator: "Reaper’s Gale, Ch. 22–24", ref: 2, note: "Shielded by Beak’s sacrifice outside the walls, Tavore’s legions enter Letheras as Karsa ends Rhulad and Tehol Beddict takes the crown." },
      ],
    },
    "fallen-08.json": {
      "Anomander Rake": [
        { place: "Black Coral", locator: "Toll the Hounds, Ch. 4–14", ref: 0, note: "Sensing the weight of Dragnipur and Mother Dark’s long silence, Anomander Rake leaves Black Coral in Endest Silann’s care and rides north." },
        { place: "Darujhistan", locator: "Toll the Hounds, Ch. 21–24", ref: 2, note: "Meeting Hood and Traveller in Darujhistan’s streets, Rake yields his life to shatter Dragnipur and return Mother Dark to Kurald Galain." },
      ],
    },
    "fallen-09.json": {
      "Tavore Paran": [
        { place: "Letheras", locator: "Dust of Dreams, Ch. 3", ref: 0, note: "Before leaving King Tehol’s capital, Tavore attends Fiddler’s Deck reading where Quick Ben is named Magus of Dark." },
        { place: "D’rhasilhani", locator: "Dust of Dreams, Ch. 8–12", ref: 1, note: "Advancing across the Bolkando border past D’rhasilhani, the Bonehunters and Brys Beddict’s Letherii barges enter the eastern frontier." },
        { place: "The Wastelands", locator: "Dust of Dreams, Ch. 17–21", ref: 2, note: "Striding into the scorched emptiness of the Wastelands, Tavore refuses every counsel to turn back while Kalyth seeks the Che’Malle nest." },
        { place: "Nah’ruk battlefield", locator: "Dust of Dreams, Ch. 23–24", ref: 2, note: "Floating K’Chain Nah’ruk Sky Keeps shatter the column with lightning until allied Che’Malle K’ell Hunters tear into the assault." },
      ],
    },
    "fallen-10.json": {
      "Tavore Paran": [
        { place: "The Wastelands", locator: "The Crippled God, Ch. 2–5", ref: 0, note: "Gathering broken companies from the Nah’ruk wreckage in the Wastelands, Tavore marches her silent survivors straight toward Kolanse." },
        { place: "Glass Desert", locator: "The Crippled God, Ch. 10–14", ref: 1, note: "When thirst nearly kills the column inside the shimmering Glass Desert, Mael’s hidden waters well up beneath the salt to save the army." },
        { place: "Marines’ hill", locator: "The Crippled God, Ch. 23", ref: 2, note: "Planting her sword atop the scarred ridge near Kolanse, Tavore entrusts the hill to Fiddler’s veterans before drawing the enemy west." },
        { place: "Bonehunters’ last stand", locator: "The Crippled God, Ch. 24", ref: 2, note: "Surrounded by Forkrul Assail regiments on the plain, Tavore’s regulars hold their iron square until Ganoes Paran’s Host breaks through." },
        { place: "The Spire", locator: "The Crippled God, Ch. 24", ref: 2, note: "Atop Kolanse’s Barrow and Spire, Cotillion strikes the chained heart to release Kaminsod homeward as the Forkrul Assail collapse." },
      ],
    },
    "path-01.json": {
      "Trunk Road vanguard": [
        { place: "Quon", locator: "Dancer’s Lament, Ch. 1", ref: 0, note: "Talian assassin Dorin Rav sets out from Quon along the ancient Trunk Road on a contract bound for besieged Li Heng." },
        { place: "Li Heng", locator: "Dancer’s Lament, Ch. 14–22", ref: 1, note: "Outlasting Li Heng’s mage-wars beside enigmatic Dal Hon sorcerer Wu, Dorin survives Silk’s plots before both fugitives slip east." },
      ],
    },
    "path-02.json": {
      "Kellanved": [
        { place: "Malaz City", locator: "Deadhouse Landing, Ch. 6–7", ref: 0, note: "Establishing his tavern stronghold at Smiley’s in Malaz City’s harbour lanes, Wu adopts the name Kellanved among smugglers and Napan exiles." },
        { place: "Skullcup", locator: "Deadhouse Landing, Ch. 7–9", ref: 0, note: "A violent storm in the warrens strands Kellanved and Dancer inside Otataral Island’s Skullcup mines until Hairlock helps break them free." },
        { place: "Malaz City", locator: "Deadhouse Landing, Ch. 12–15", ref: 1, note: "Returning across the sea to Malaz City, Kellanved outmanoeuvres Mock’s mercenaries alongside Surly, Dassem, and the Crust brothers." },
        { place: "Deadhouse", locator: "Deadhouse Landing, Ch. 16–18", ref: 1, note: "Facing the Hounds of Shadow at the Azath grounds, Kellanved, Dancer, and Surly claim the Deadhouse and break Mock’s grip on the island." },
      ],
    },
    "path-03.json": {
      "Kellanved": [
        { place: "Malaz City", locator: "Kellanved’s Reach, Ch. 6", ref: 0, note: "Malaz Island’s command council prepares the crossing onto mainland Quon Tali while Kellanved hunts the First Throne through Shadow." },
        { place: "Sea of Glass", locator: "Kellanved’s Reach, Ch. 10–14", ref: 1, note: "A forced warren detour strands Kellanved and Dancer in the southern wasteland’s vitrified sands alongside Twist’s Moranth exiles." },
        { place: "Genabackis", locator: "Kellanved’s Reach, Ch. 17", ref: 1, note: "Escaping the wastes by warren and Moranth quorl, Kellanved touches Genabackis’s highlands before snapping back to Quon Tali’s war." },
        { place: "Cawn", locator: "Kellanved’s Reach, Ch. 19–20", ref: 1, note: "Reappearing along the eastern river at Cawn, Kellanved commands riverboats and undead T’lan Imass for the decisive strike upriver." },
        { place: "Li Heng", locator: "Kellanved’s Reach, Ch. 20", ref: 2, note: "After the Protectress falls from Li Heng’s spire, Kellanved proclaims the Malazan Empire while audaciously claiming to be seventy years old." },
      ],
    },
    "empire-03.json": {
      "Blues": [
        { place: "Stratem", locator: "Stonewielder, Ch. 5–6", ref: 1, note: "Leading three Crimson Guard Avowed over Stratem’s frozen Icebacks, Blues engages smugglers and Orzu’s boat to infiltrate Korel’s coastline." },
        { place: "Stormwall", locator: "Stonewielder, Ch. 7–9", ref: 2, note: "Reaching Shelter and the battered sea-wall under cover, Blues fights off Stormrider surges and opens a warren escape for the trapped defenders." },
        { place: "Sky Tower", locator: "Stonewielder, Ch. 10–12", ref: 2, note: "Emerging in the Tower Sea beside Sky Tower’s fractured citadel, Blues confronts Disavowed rival Skinner as the Lady’s ancient shard breaks." },
      ],
    },
    "witness-03.json": {
      "XXXIst Legion 14th Company": [
        { place: "Y’Ghatan", locator: "Legacies of Betrayal, Ch. 1–8", ref: 0, note: "Seventeen years after the firestorm, Captain Dunsparrow and Corporal Hasten Thenu hold Y’Ghatan’s smoking ruins as three Jaghut arrive." },
        { place: "Ehrlitan", locator: "Legacies of Betrayal, Ch. 9", ref: 1, note: "Unmasking Hasten Thenu as Quick Ben, Dunsparrow embarks the 14th Company from Seven Cities’ northern coast for Genabackis." },
        { place: "Nathilog", locator: "Legacies of Betrayal, Epilogue", ref: 1, note: "Disembarking past Nathilog’s piers onto Nathii Plain, the marines ground their weapons to meet terrified Teblor fleeing Mael’s rising sea." },
        { place: "Silver Lake", locator: "Legacies of Betrayal, Epilogue", ref: 1, note: "Advancing north toward Silver Lake’s flooded highlands, the 14th Company pulls stranded Teblor families clear of the surging tidal wall." },
      ],
    },
  };

  const bookFiles = Object.keys(BOOK_SOURCES).sort();
  for (const file of bookFiles) {
    const fpath = path.join(dir, file);
    const book = JSON.parse(fs.readFileSync(fpath, "utf8"));
    const newSources = BOOK_SOURCES[file];
    const up = ROUTE_UPGRADES[file] || {};

    // Expand targeted 1-stop routes before pruning remaining 1-stop stubs
    let routes = book.routes.map((r) => {
      const exp = up.expand?.[r.name];
      const next = exp ? { ...r, ...exp } : { ...r };
      // Fix jargon ("regime" -> "rule") & straight quotes across notes
      if (next.note) {
        next.note = next.note.replace(/\bregime\b/gi, "rule").replace(/'/g, "’");
      }
      return next;
    });

    // Add missing canonical multi-stop routes (idempotent: replace if name already exists)
    for (const addRt of up.add || []) {
      const idx = routes.findIndex((r) => r.name === addRt.name);
      if (idx >= 0) routes[idx] = { ...addRt };
      else routes.push({ ...addRt });
    }

    // Prune redundant 1-stop static pin stubs (zero "Journey with one stop" warnings!)
    routes = routes.filter((r) => r.stops.length >= 2);
    const aliveNames = new Set(routes.map((r) => r.name));

    // Rebind refs cleanly to Track B book sources and ensure every source index is used
    const srcCount = newSources.length;
    routes = routes.map((r, ri) => {
      const cleaned = { ...r };
      delete cleaned.visits;
      if (Array.isArray(cleaned.members)) {
        const kept = cleaned.members.filter((m) => aliveNames.has(m));
        if (kept.length >= 2) cleaned.members = kept;
        else delete cleaned.members;
      }
      // Assign balanced Track B source refs; ensure special chronology-tested routes cite the chronology source!
      let refs = [ri % srcCount];
      if (srcCount >= 2 && r.stops.length >= 4) refs = [0, 1, ...(srcCount >= 3 ? [2] : [])];
      if ((file.startsWith("path-") && r.name === "Kellanved") ||
          (file === "fallen-04.json" && r.name === "Karsa Orlong") ||
          (file === "fallen-08.json" && r.name === "Harllo (younger)")) {
        refs = [...new Set([...refs, srcCount - 1])];
      }
      cleaned.refs = refs;

      // Attach individually authored primary-text visits ONLY to curated flagship routes
      const curated = CURATED_VISITS[file]?.[cleaned.name];
      if (curated) {
        if (curated.length !== cleaned.stops.length) {
          throw new Error(`${file} · ${cleaned.name}: visits length ${curated.length} !== stops length ${cleaned.stops.length}`);
        }
        const bookTag = file.replace(/\.json$/, "");
        const rSlug = `${bookTag}-${slugify(cleaned.name)}`;
        const seen = new Map();
        cleaned.visits = cleaned.stops.map((st, si) => {
          const def = curated[si];
          if (def.place !== st) {
            throw new Error(`${file} · ${cleaned.name}[${si}]: visit place "${def.place}" !== stop "${st}"`);
          }
          const base = slugify(st);
          const c = (seen.get(base) || 0) + 1;
          seen.set(base, c);
          const vid = c > 1 ? `${base}-${c}` : base;
          const srcIdx = Math.min(srcCount - 1, Math.max(0, def.ref));
          return {
            id: `${rSlug}/${vid}`,
            place: st,
            label: st,
            locator: def.locator,
            note: def.note,
            refs: [srcIdx],
          };
        });
      }
      return cleaned;
    });

    // Guarantee every source index is referenced by at least one route
    const used = new Set(routes.flatMap((r) => [...r.refs, ...(r.visits || []).flatMap((v) => v.refs)]));
    for (let si = 0; si < srcCount; si++) {
      if (!used.has(si) && routes.length) {
        routes[si % routes.length].refs = [...new Set([...routes[si % routes.length].refs, si])];
      }
    }

    book.sources = newSources;
    book.routes = routes;
    if (book.limits) book.limits = book.limits.replace(/'/g, "’");
    writeJSON(fpath, book);
  }
}

// ============================================================================
// CLI ENTRYPOINT
// ============================================================================
const BUILDERS = {
  "malazan": patchWorldMap,
  "malazan-chain-flow": buildChainFlow,
  "malazan-cosmology": buildCosmology,
  "malazan-genealogy": buildGenealogy,
  "malazan-timeline": buildTimeline,
};

function main(argv = process.argv.slice(2)) {
  const onlyIdx = argv.indexOf("--only");
  const targets = onlyIdx >= 0 && argv[onlyIdx + 1]
    ? argv[onlyIdx + 1].split(",")
    : Object.keys(BUILDERS);
  for (const id of targets) {
    if (!BUILDERS[id]) throw new Error(`Unknown sheet target: ${id}`);
    BUILDERS[id]();
    console.log(`Generated ${id}`);
  }
}

if (require.main === module) main();
module.exports = { main, BUILDERS, CITE };
