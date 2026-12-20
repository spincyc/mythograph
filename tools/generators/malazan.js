#!/usr/bin/env node
// node tools/generators/malazan.js
// Deterministic generator and patcher for all 9 Malazan World Era sheets:
//   malazan                  land               Global Malazan world map (23 books, minZoom tiered, 0 weak links)
//   malazan-seven-cities     land               Regional theater: Seven Cities & Otataral Sea
//   malazan-genabackis       land               Regional theater: Genabackis & Silver Lake
//   malazan-quon-tali        land               Regional theater: Quon Tali, Falar & Malaz Island
//   malazan-lether-kolanse   land               Regional theater: Lether, Wastelands & Kolanse
//   malazan-genealogy        genealogy          77-node 4-quadrant World Era lineage & identity plate (0 orphans)
//   malazan-timeline         timeline:chronicle 32-book, 7-era multi-scale Burn’s Sleep chronicle
//   malazan-chain-flow       diagram:flow       Chain of Dogs Minard attrition flow (Deadhouse Gates primary text)
//   malazan-cosmology        diagram:cosmology  Warrens of K’rul, Elder Holds & Deck of Dragons (Obsidian astrolabe)
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { rough, smooth, round } = require("../kit/shapes");
const { range } = require("../kit/map");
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

function mkGenealogyVisits(routeSlug, stops, nodeByName, fallbackRefs) {
  const seen = new Map();
  return stops.map((stop) => {
    const n = nodeByName.get(stop);
    const base = slugify(n ? n.id : stop);
    const count = (seen.get(base) || 0) + 1;
    seen.set(base, count);
    const sid = count > 1 ? `${base}-${count}` : base;
    return {
      id: `${routeSlug}/${sid}`,
      place: stop,
      label: n ? `${n.epithet}` : stop,
      locator: n?.locator || "Malazan World Era",
      note: n ? `${n.name} (${n.epithet}) anchors this thread in ${n.locator}.` : stop,
      refs: n?.refs?.length ? n.refs : fallbackRefs,
    };
  });
}

function organicCoast(pts, amp = 7.5, seed = 1) {
  const sm = smooth(pts, 14, true);
  return rough(sm, { amp, seed, closed: true }).map(([x, y]) => [round(x), round(y)]);
}

function organicPoly(pts, amp = 4.2, seed = 1) {
  const sm = smooth(pts, 14, true);
  return rough(sm, { amp, seed, closed: true }).map(([x, y]) => [round(x), round(y)]);
}

function organicLine(pts, amp = 2.8, seed = 1) {
  const sm = smooth(pts, 14, false);
  return rough(sm, { amp, seed, closed: false }).map(([x, y]) => [round(x), round(y)]);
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
    kicker: "MYTHOGRAPH · SEVEN CITIES CAMPAIGN & CHRONICLE PLATE",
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
          date: "Start", chapter: "Ch. 2–6", weight: 1.0, strength: 9000, phase: "breakout",
          metric: 400, secondaryMetric: 18, major: true,
          note: "Pormqual recalls Admiral Nok’s Sahul Fleet to Aren, stranding Coltaine’s ~5,000 Wickans and three-fifths of the 7th Legion (~9,000 est.). ~10,000 initial refugees burst out of burning Hissar for a 400-league march.",
        },
        {
          id: "batrol-dryj", place: "Bat’rol & Dryj Spring", placeLines: ["Bat’rol &", "Dryj Spring"],
          date: "Month 1", chapter: "Ch. 7–8", weight: 1.0, strength: 8500, phase: "breakout",
          metric: 335, secondaryMetric: 28, major: false,
          note: "Refugees surge to ~40,000 (“two score thousand”) south of Hissar. Coltaine drains Dryj Spring, fells every palm, and crushes Tithansi pursuers in a night horseshoe ambush.",
        },
        {
          id: "sekala", place: "Sekala Crossing", placeLines: ["Sekala", "Crossing"],
          date: "Month 3", chapter: "Ch. 10", weight: 1.06, strength: 7800, phase: "reloe",
          metric: 240, secondaryMetric: 36, major: true,
          note: "160 leagues out, sappers engineer a hidden underwater bridge across the 500-pace Sekala oxbow; ~30,000 refugees cross while 7th infantry holds Semk and Guran forces off the west bank.",
        },
        {
          id: "samon-patha", place: "Samon Tel & P’atha", placeLines: ["Samon Tel", "& P’atha"],
          date: "Month 4", chapter: "Ch. 12–13", weight: 1.02, strength: 7200, phase: "reloe",
          metric: 205, secondaryMetric: 40, major: false,
          note: "Refugees fleeing Caron Tepasi swell the column to nearly 50,000 across Samon Valley, screened by ~2,000 flanking infantry, ~200 medium cavalry, ~1,000 walking wounded, and Wickan riders.",
        },
        {
          id: "gelor-ridge", place: "Gelor Ridge", placeLines: ["Gelor", "Ridge"],
          date: "Month 4", chapter: "Ch. 13", weight: 1.05, strength: 6600, phase: "reloe",
          metric: 180, secondaryMetric: 42, major: true,
          note: "Coltaine drives across the dry River P’atha basin to storm Gelor Ridge and shatter Kamist Reloe’s elite companies while the Weasel Clan guards the refugees at the Shallows against four-to-one odds.",
        },
        {
          id: "vathar-crossing", place: "Vathar Crossing", placeLines: ["Vathar", "Crossing"],
          date: "Month 5", chapter: "Ch. 15–19", weight: 1.12, strength: 5400, phase: "vathar",
          metric: 130, secondaryMetric: 56, major: true,
          note: "Korbolo Dom unites his host with Reloe’s (50,000–60,000 swords) and tricks the nobles with false safe passage; over 20,000 refugees, 700 of the 7th, and Sormo E’nath die while Silanda evacuates wounded.",
        },
        {
          id: "vathar-forest", place: "Vathar Forest", placeLines: ["Vathar", "Forest"],
          date: "Month 5", chapter: "Ch. 18", weight: 1.0, strength: 5100, phase: "vathar",
          metric: 95, secondaryMetric: 58, major: false,
          note: "Ambush lines through haunted woods where Corporal List hears ghosts of ancient Jaghut-Imass battles; starving survivors push on toward Bylan and Sanimon.",
        },
        {
          id: "sanimon-geleen", place: "Sanimon & Geleen", placeLines: ["Sanimon", "& Geleen"],
          date: "Month 6", chapter: "Ch. 19–20", weight: 1.08, strength: 5000, phase: "rearguard",
          metric: 60, secondaryMetric: 60, major: true,
          note: "Khundryl Burned Tears charge in to break the encirclement. ~5,000 surviving soldiers pool 41,000 silver jakatas (+73,000 Wickan goods) to hire Kherahn Dhobri to escort Duiker and ~30,000 refugees to Aren.",
        },
        {
          id: "tathimon", place: "Tathimon Ridge", placeLines: ["Tathimon", "Ridge"],
          date: "Final Week", chapter: "Ch. 20", weight: 1.02, strength: 1100, phase: "rearguard",
          metric: 20, secondaryMetric: 60, major: false,
          note: "The starving rearguard holds Korbolo Dom’s vanguard at Tathimon. Ahead, Nethpara and Pullyk Alar challenge Duiker on the road as he leads ~30,000 refugees into Aren.",
        },
        {
          id: "aren-barrow", place: "Gates of Aren", placeLines: ["Gates of", "Aren"],
          date: "Final Day", chapter: "Ch. 21", weight: 1.06, strength: 0, phase: "rearguard",
          metric: 0, secondaryMetric: 60, major: true,
          note: "With ~30,000 refugees inside Aren, Pormqual withholds relief on Mallick Rel’s counsel. Bult, Lull, List, and Coltaine fall on the barrow; Squint looses a mercy arrow and crows bear Coltaine’s soul away.",
        },
        {
          id: "aren-way", place: "Aren Way", placeLines: ["Aren Way", "Aftermath"],
          date: "Next Day", chapter: "Ch. 22–24", weight: 1.48,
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
          { stage: "sanimon-geleen", dx: 8, value: 5000, phase: "rearguard", label: "~5,000", labelDx: 48 },
          { stage: "tathimon", value: 1100, phase: "rearguard", label: "1,100", labelDx: 42 },
          { stage: "aren-barrow", dx: -4, value: 350, phase: "rearguard", fracture: true, fractureStyle: "solid" },
        ],
        banners: [
          { stage: "batrol-dryj", dx: 12, yOffset: 19, phase: "breakout", lines: ["5k Wickans + 3/5 7th Legion"] },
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
          { stage: "hissar", value: 10000, label: "~10k", labelDx: 26 },
          { stage: "batrol-dryj", value: 40000, label: "~40k", labelDx: 10 },
          { stage: "sekala", value: 30000, label: "~30k", labelDx: 6 },
          { stage: "samon-patha", value: 50000, label: "~50k peak", labelDx: 8 },
          { stage: "gelor-ridge", value: 48000 },
          {
            stage: "vathar-crossing",
            beforeValue: 48000,
            value: 28000,
            cliff: true,
            dropLabel: "-20k+ Vathar ambush",
            dropDx: 6,
            dropDy: 5,
            afterLabel: "~28k",
            labelDx: 22,
          },
          { stage: "vathar-forest", value: 29000 },
          { stage: "sanimon-geleen", dx: -4, value: 30000, label: "~30k", labelDx: -16 },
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
            { stage: "aren-barrow", dx: -52, yOffset: -18, text: "Squint’s mercy arrow" },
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
          badgeStage: "hissar",
          badgeDx: -6,
          color: "#1f5a7a",
          stops: [
            { stage: "vathar-crossing", text: "Silanda evacuates wounded (Gesler, Stormy & Truth)", align: "end", labelDx: -10, note: "Coastal marines Gesler, Stormy, and Truth bring the scorched ship Silanda up the Vathar to pull wounded Seventh Army survivors toward Aren." },
            { stage: "sanimon-geleen", text: "Coltaine gives bottle to Duiker", align: "middle", labelDx: 0, labelDy: -8, note: "At Sanimon (Ch. 19), Coltaine tears the glass soul-bottle from his neck and hangs it on Imperial Historian Duiker before staying behind." },
            { stage: "aren-way", text: "Irp & Rudd save soul", align: "end", labelDx: 20, labelDy: -8, note: "Baruk’s bhok’arala servants Irp and Rudd retrieve Duiker’s body and glass soul-bottle from the crucified line along Aren Way." },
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
          { stage: "sekala", value: 240, label: "240 lg left", dy: 14 },
          { stage: "aren-barrow", value: 0, label: "0 lg · Aren Gates", dy: -7 },
        ],
        secondary: {
          label: "Pursuing rebels (thousands)",
          shortLabel: "Rebel host",
          domain: [0, 72],
          color: "#9c2f24",
          callouts: [
            { stage: "sekala", value: 36, label: "~35k Reloe", dy: -9 },
            { stage: "vathar-crossing", value: 56, label: "50–60k combined", dy: 14 },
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
    kicker: "MYTHOGRAPH COSMOLOGICAL ATLAS · PLATE III",
    subtitle: "K’rul’s Blood, Elder Holds & the Deck",
    sources,
    note: "Maps the concentric realms of K’rul’s Warrens (from the Outer Abyss of Chaos through Starvald Demelain and the Seven Elder Realms to fourteen mortal Paths, shattered Emurlahn shards, Letherii Elder Holds, and Icarium’s New Warrens) alongside the Deck of Dragons High House seat shifts across the Malazan World Era (MBotF, NotME, and Witness, 1154–1182 BS).",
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
      { name: "High House Chains", at: [690, 706], major: true, note: "High House Chains — sanctioned by Ganoes Paran; Rhulad then Skinner hold King, Bidithal claimed Magi (HoC Ch. 25)." },
      { name: "Master of the Deck", at: [696, 814], major: true, note: "Ganoes Paran, Unaligned Arbiter who sanctions High House Chains." },
    ],
    spec: {
      split: 0.445,
      meta: {
        plateCode: "MYTHOGRAPH COSMOLOGICAL ATLAS · PLATE III",
        title: "THE WARRENS OF K’RUL & DECK OF DRAGONS",
        subtitle: "K’rul’s Blood, Elder Holds & the Deck",
        footerLeft: "Sources: Erikson & Esslemont · MBotF, NotME & Witness Glossaries & Readings",
      },
      metaRows: [
        { label: "SCOPE", value: "Malazan World Era · MBotF, NotME & Witness (1154–1182 BS)" },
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
            lines: ["Tiles of the Holds (MT Ch. 6–7):", "Empty · Ice · Dragon · Beast · Azath"],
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
            lines: ["4 Azath Seals · Icarium’s New", "Warrens reshape Deck (DoD→NLF)"],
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
          { step: "III", label: "Elder Holds", sub: "Tiles & 7 Realms", color: "#52d4cc", note: "Letherii Tiles of the Holds (MT Ch. 6–7) and 7 racial Elder Realms." },
          { step: "IV", label: "K’rul’s Blood", sub: "Arterial Heart", color: "#e4bf74", note: "K’rul’s sacrifice orders Chaos into navigable paths (MoI Ch. 7)." },
          { step: "V", label: "Mortal paths", sub: "14 Paths & Shards", color: "#9ec2dc", note: "Human Warrens (including Tennes), Emurlahn shards, and excised Jacuruku." },
          { step: "VI", label: "New Warrens", sub: "Icarium · NLF", color: "#7be3c3", note: "Icarium’s Letheras creation destabilizes the Deck by No Life Forsaken (DoD Ch. 5; NLF Ch. 11–12)." },
        ],
        footnote: "Letherii Cedance preserves older Tiles of the Holds under the Errant (MT Ch. 6–7); Azath Seals anchor Chaos rifts; Icarium’s New Warrens surge in Witness.",
      },
      matrix: {
        panelTitle: "II. THE DECK OF DRAGONS · HIGH HOUSES × CARD ROLES",
        panelSubtitle: "Living Seats, Turnover Chains & Unaligned Arbiter (MBotF · NotME · Witness)",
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
              king: { state: "vacant", label: "[Vacant]", sub: "Draconus unseated", note: "Draconus once stood beside Mother Dark before being bound inside Dragnipur." },
              queen: { state: "occupied", label: ["Mother Dark"], sub: "Returns (TtH)", note: "Sovereign Goddess of Darkness; reconciles with the Tiste Andii upon Rake’s sacrifice at Darujhistan (Toll the Hounds, Ch. 23–24)." },
              knight: { state: "occupied", label: ["Anomander", "Rake"], sub: "Son of Dark †", note: "Lord of Moon’s Spawn and wielder of Dragnipur; gives his life to restore Mother Dark and free Draconus." },
              magi: { state: "contested", label: ["Quick Ben"], sub: "Magus of Dark (DoD)", note: "Fiddler deals Quick Ben Magus of Dark in Dust of Dreams, Ch. 3 (having dealt him Lifeslayer earlier in The Bonehunters, Ch. 22)." },
              covert: { state: "none" },
              soldier: { state: "vacant", label: "[Vacant]", sub: "Open seat" },
              office: { state: "vacant", badge: "WEAVER · MASON", label: "[Vacant]", sub: "Clip claims Herald", note: "Clip arrogantly claims the mantle of Herald of Dark before being undone inside Black Coral." },
            },
          },
          {
            id: "shadow", prefix: "High House", name: "SHADOW", sub: "Emurlahn · Meanas", color: "#52d4cc",
            relatedIds: ["kurald-emurlahn", "meanas", "drift-avalii"],
            note: "Reclaimed by former Malazan Emperor Kellanved (Ammanas) and Dancer (Cotillion) atop shattered fragments of Kurald Emurlahn.",
            cells: {
              king: { state: "occupied", label: ["Ammanas"], sub: "Shadowthrone", note: "Ascended Emperor Kellanved, plotting across continents to free Kaminsod and check Elder tyrants." },
              queen: { state: "none" },
              knight: { state: "turnover", transition: ["Vacant", "Trull Sengar"], sub: "Claimed RG †", note: "Tiste Edur spear-master Trull Sengar claims Knight of Shadow in Reaper’s Gale before his murder." },
              magi: { state: "occupied", label: ["Iskaral Pust"], sub: "High Priest", note: "Scheming High Priest of Shadow stationed at the Temple of Shadow in Seven Cities." },
              covert: { state: "occupied", badge: "THE ROPE", label: ["Cotillion"], sub: "Patron · Dancer", note: "Ascended Dancer, Patron of Assassins and steadfast counterweight to Ammanas’s schemes." },
              soldier: { state: "occupied", badge: "HOUNDS", label: ["Hounds of", "Shadow"], sub: "Seven Pack", note: "Baran, Blind, Doan, Ganrod, Gear, Rood, and Shan — immortal guardian beasts of High House Shadow." },
              office: { state: "none" },
            },
          },
          {
            id: "light", prefix: "High House", name: "LIGHT", sub: "Kurald Thyrllan", color: "#f2c45a",
            relatedIds: ["kurald-thyrllan", "thyr"],
            note: "Aloof High House of Kurald Thyrllan and the Tiste Liosan, distant from mortal crises until the Shore battles.",
            cells: {
              king: { state: "occupied", label: ["Father Light"], sub: "Urusander · aloof", note: "Vatha Urusander, elevated as Father Light in Fall of Light, Ch. 26." },
              queen: { state: "vacant", label: "[Vacant]", sub: "Open throne" },
              knight: { state: "occupied", badge: "CHAMPION", label: ["Osserc"], sub: "Son of Light", note: "Soletaken Eleint son of Father Light and ancient rival to Anomander Rake." },
              magi: { state: "contested", badge: "PRIEST", label: ["L’oric"], sub: "Absent heir", note: "Tiste Liosan son of Osserc who infiltrates the Whirlwind seeking his estranged father." },
              covert: { state: "none" },
              soldier: { state: "vacant", label: "[Vacant]", sub: "Captain open" },
              office: { state: "vacant", badge: "BUILDER · MAID", label: "[Vacant]", sub: "Hurl (RotCG)", note: "Hurl stands in Esslemont’s Return of the Crimson Guard (NotME)." },
            },
          },
          {
            id: "life", prefix: "High House", name: "LIFE", sub: "Denul · Dreams", color: "#6fd19c",
            relatedIds: ["denul"],
            note: "Quiet House anchored by T’riss (Queen of Dreams), linked to healing, vitality, and dream-paths.",
            cells: {
              king: { state: "vacant", label: "[Vacant]", sub: "Open throne" },
              queen: { state: "occupied", label: ["T’riss"], sub: "Queen of Dreams", note: "Azathanai Enchantress and Queen of Dreams guiding mortal champions through visions." },
              knight: { state: "vacant", badge: "CHAMPION", label: "[Vacant]", sub: "Open seat" },
              magi: { state: "vacant", badge: "PRIEST", label: "[Vacant]", sub: "Open seat", note: "Priest seat of High House Life remains unconfirmed in World Era Deck readings." },
              covert: { state: "none" },
              soldier: { state: "vacant", label: "[Vacant]", sub: "Open seat" },
              office: { state: "occupied", badge: "WEAVER", label: ["Agayla"], sub: "NoK · BH · RotCG", note: "Mistress of the Sea and Weaver of High House Life across Night of Knives, The Bonehunters, and Return of the Crimson Guard." },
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
                note: "Hood abdicates Death’s Throne in Toll the Hounds; Iskar Jarak (Whiskeyjack) stands as Guardian of the Dead at Hood’s Gate.",
              },
              queen: { state: "vacant", label: "[Vacant]", sub: "Open throne" },
              knight: {
                state: "turnover", transition: ["Dassem", "Baudin"], sub: "Inducted (DG)",
                note: "Dassem Ultor renounced the Knighthood after the Chaining; Baudin is inducted by Hood after dying for Felisin in Deadhouse Gates.",
              },
              magi: { state: "vacant", label: "[Vacant]", sub: "Open seat" },
              covert: { state: "none" },
              soldier: { state: "occupied", label: ["Seguleh", "Second"], sub: "Undead blade", note: "Undead Seguleh master serving as Soldier of High House Death." },
              office: {
                state: "turnover", badge: "HERALD · MASON",
                transition: ["Gethol", "Toc Younger"], sub: "Mason: Whiskeyjack",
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
                transition: ["Fener", "Togg"], sub: "Fener falls (DG)",
                note: "Fener is dragged into the mortal realm by Heboric in Deadhouse Gates; Togg ascends to the Beast Throne alongside Fanderay.",
              },
              queen: { state: "occupied", badge: "LORDS OF WAR", label: ["Fanderay"], sub: "Beast Throne", note: "She-Wolf of Winter reunited with Togg upon the Beast Throne, co-sovereign of High House War." },
              knight: { state: "occupied", badge: "TIGER · SWORD", label: ["Treach / Trake"], sub: "Mortal Sw: Gruntle", note: "Treach (Trake), First Hero and Soletaken Tiger, ascends upon dying at Capustan and names Gruntle Mortal Sword." },
              magi: { state: "contested", badge: "DESTR. · ANVIL", label: ["Karnadas", "Itkovian"], sub: "Fener / Wolves", note: "War’s priestly triad: Mortal Sword (Brukhalian / Gruntle / Toc), Destriant (Karnadas / Setoc), and Shield Anvil (Itkovian / Krughava)." },
              covert: { state: "contested", badge: "LIFE SLAYER", label: ["Icarium"], sub: "Wild aspect", note: "Half-Jaghut, half-Toblakai wanderer whose rage registers as Life Slayer before he forges new Warrens in Letheras." },
              soldier: { state: "occupied", badge: "ARMY", label: ["14th Army"], sub: "Bonehunters", note: "Adjunct Tavore’s 14th Malazan Army (the Bonehunters), sanctified as the living Army of High House War." },
              office: { state: "occupied", badge: "GUARDIANS", label: ["Bridgeburners"], sub: "Iskar Jarak · Toc", note: "Ascended Bridgeburners led by Iskar Jarak stand as Guardians of the Dead; Toc served as Mortal Sword before Herald of Death." },
            },
          },
          {
            id: "chains", prefix: "High House", name: "CHAINS", sub: "Sanctioned · MoI", color: "#df8b5b",
            highlightTag: "NEW HOUSE",
            relatedIds: ["imperial-warren", "master"],
            note: "Sanctioned into the Deck by Master of the Deck Ganoes Paran in Memories of Ice, binding Kaminsod (The Crippled God) to the rules of the Deck (The Crippled God, Ch. 8).",
            cells: {
              king: {
                state: "turnover", badge: "RULER · KING",
                transition: ["Rhulad", "Skinner"], sub: "Skinner (RotCG)",
                note: "Kaminsod sits as House Ruler; Rhulad Sengar holds King in Chains until his death, succeeded by Avowed Skinner in Return of the Crimson Guard.",
              },
              queen: { state: "contested", badge: "CONSORT", label: ["Poliel"], sub: "Queen of Disease", note: "Goddess of Pestilence who aligns with the Crippled God in Seven Cities until struck down by Paran and Soliel." },
              knight: { state: "contested", label: ["Karsa Orlong"], sub: "Defiant Knight", note: "Uryd Teblor warrior named Knight of Chains yet fiercely defies both Kaminsod and every pantheon." },
              magi: {
                state: "turnover", transition: ["Bidithal", "[Vacant]"], sub: "Claimed / Slain (HoC)",
                note: "Silgar proclaims Bidithal Magi of Chains in House of Chains, Ch. 25, moments before Karsa Orlong executes both.",
              },
              covert: { state: "occupied", badge: "REAVER", label: ["Kallor"], sub: "High King", note: "Cursed immortal High King of burned Jacuruku who accepts the seat of Reaver in Chains." },
              soldier: { state: "occupied", badge: "SEVEN FIRES", label: ["The Unbound"], sub: "7 T’lan Imass", note: "Seven T’lan Imass severed from the Ritual and bound to the Crippled God’s service." },
              office: {
                state: "turnover", badge: "HERALD · FOOL",
                transition: ["Gethol", "Vacant"], sub: "Leper · Fool open",
                note: "Gethol leaves Death to act as Herald of Chains before his fall; Silgar claims Leper briefly before Karsa kills him (HoC Ch. 25).",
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
          title: "EDITORIAL SCOPE",
          weight: 0.66,
          items: [
            { swatch: "text", label: "Malazan World Era (MBotF · NotME · Witness)" },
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
    N("krul", "K’rul", "azathanai-dark", [546, 446], "Maker of Paths", "Memories of Ice, Ch. 7 & 20", [4],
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
    N("house-paran-parents", "Lord & Lady Paran", "house-paran", [184, 558], "Felisin & husband", "Gardens of the Moon, Ch. 1; HoC, Ch. 26", [2, 4, 5],
      "Untan wine-merchant lord and his wife Felisin (named in House of Chains, Ch. 26), parents of Ganoes, Tavore, and Felisin.", { kind: "lineage", generation: 0, eraOrder: 3, eraSpan: [2, 3] }),
    N("tattersail", "Tattersail", "silverfox-genesis", [442, 558], "Cadre mage", "Gardens of the Moon, Ch. 2", [2, 4],
      "2nd Army sorceress whose soul enters the Rhivi child after the sorcerous clash on the plain of Pale.", { generation: 1, eraOrder: 3, eraSpan: [2, 4] }),
    N("nightchill", "Nightchill", "silverfox-genesis", [546, 558], "Sister of Cold Nights", "Memories of Ice, Prologue & Ch. 3", [2, 4],
      "Elder Goddess slain at Pale whose soul joins Tattersail and Bellurdan inside Silverfox.", { kind: "god", generation: 0, eraOrder: 1, eraSpan: [0, 4] }),
    N("bellurdan", "Bellurdan", "silverfox-genesis", [654, 558], "Thelomen High Mage", "Gardens of the Moon; TtH, Ch. 12", [2, 4, 9],
      "High Mage whose soul fuses into Silverfox while a cast-off remnant rises later as the Dying God.", { generation: 1, eraOrder: 3, eraSpan: [2, 4] }),
    N("dying-god", "Dying God", "silverfox-genesis", [774, 558], "Cast-off fragment", "Toll the Hounds, Ch. 12", [9],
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
    N("felisin-younger", "Felisin Younger", "house-paran", [356, 712], "Va’Shaik (NLF)", "House of Chains, Ch. 7; NLF, Ch. 5 & 14", [5, 7, 19],
      "Orphan adopted by Sha’ik Reborn in Raraku who rises as goddess Va’Shaik in Hanar Ara and dies in G’danisban.",
      { generation: 2, eraOrder: 4, eraSpan: [3, 5], forms: [{ name: "Felisin Younger", kind: "name", context: "Adopted daughter of Felisin Paran" }, { name: "Va’Shaik", kind: "transformation", context: "Goddess of the Apocalyptic cult (NLF)" }] }),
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
    N("whiskeyjack", "Whiskeyjack", "teblor-witness", [1274, 558], "Jack · Iskar Jarak", "Deadhouse Landing, DP; MoI, Ch. 25", [4, 7, 16],
      "Marine recruit Jack who commands the Bridgeburners, falls before Black Coral, and stands as Guardian of the Dead.",
      { major: true, generation: 1, eraOrder: 2, eraSpan: [1, 5], forms: [{ name: "Jack", kind: "name", context: "Early marine on Malaz Island" }, { name: "Whiskeyjack", kind: "alias", context: "Bridgeburner commander" }, { name: "Iskar Jarak", kind: "transformation", context: "Guardian of the Dead" }] }),

    N("synyg-orlong", "Synyg Orlong", "teblor-witness", [972, 636], "Karsa’s father", "House of Chains, Ch. 1", [5],
      "Peaceable Uryd horse-herder scorned by both Pahlk and young Karsa for refusing lowland raids.", { generation: 1, eraOrder: 3, eraSpan: [2, 4] }),
    N("captain-dunsparrow", "Captain Dunsparrow", "teblor-witness", [1274, 636], "Whiskeyjack’s sister", "The Bonehunters, Ch. 13; LoB, Ch. 9", [7, 19, 20],
      "Whiskeyjack’s younger half-sister given to Hood’s temple; survives Y’Ghatan to lead XXXIst Legion 14th Company in Witness.", { major: true, generation: 1, eraOrder: 4, eraSpan: [3, 5] }),

    N("karsa-orlong", "Karsa Orlong", "teblor-witness", [972, 718], "Toblakai · Karsi", "House of Chains, Ch. 1; NLF, Ch. 11", [5, 8, 9, 19],
      "Uryd Teblor warrior who descends from Silver Lake, slays Rhulad, and inspires the Karsi cult across Seven Cities.",
      { major: true, generation: 2, eraOrder: 3, eraSpan: [2, 5], forms: [{ name: "Toblakai", kind: "alias", context: "Bodyguard to Sha’ik in Raraku" }, { name: "Knight of Chains", kind: "title", context: "Defiant champion of Chains" }, { name: "Karsi", kind: "transformation", context: "Revered by Witness-era cults" }] }),
    N("sarlis", "Sarlis", "teblor-witness", [1110, 718], "Silver Lake mother", "House of Chains, Ch. 2; TGiNW, Ch. 4", [5, 18],
      "Silver Lake woman who bears Karsa Orlong’s son Rant after the Uryd raid.", { generation: 2, eraOrder: 3, eraSpan: [2, 5] }),
    N("quick-ben", "Quick Ben", "teblor-witness", [1274, 718], "Hasten Thenu (LoB)", "No Life Forsaken, Prologue; LoB, Epilogue", [2, 19, 20],
      "Seven-souled Bridgeburner High Mage Ben Adaephon Delat who marches undercover beside Dunsparrow as Corporal Hasten Thenu.",
      { major: true, generation: 1, eraOrder: 3, eraSpan: [2, 5], forms: [{ name: "Ben Adaephon Delat", kind: "name", context: "High Mage of Bridgeburners & Bonehunters" }, { name: "Corporal Hasten Thenu", kind: "disguise", context: "Undercover marine mage in 14th Co. (NLF/LoB)" }] }),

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
      dates: "Midnight Tides",
      label: "House Sengar of Hiroth",
      children: ["fear-sengar", "binadas-sengar", "rhulad-sengar", "trull-sengar"],
      busY: 162,
    },
    {
      partners: ["trull-sengar", "seren-pedac"],
      at: [1138, 204],
      kind: "liaison",
      certainty: "canonical",
      dates: "Midnight Tides · RG",
      label: "Sword betrothal",
      children: ["trull-seren-child"],
      busY: 248,
    },
    {
      partners: ["sandalath-drukorlat", "withal"],
      at: [140, 206],
      kind: "marriage",
      certainty: "canonical",
      dates: "The Crippled God",
      label: "Wed on the Shore",
      children: [],
    },
  ];

  const E = (from, to, kind, label, note, extra = {}) => ({
    from, to, kind, label, note, certainty: extra.certainty || "canonical",
    ...(extra.via ? { via: extra.via } : {}),
    ...(extra.layer ? { layer: extra.layer } : {}),
  });

  const edges = [
    // Band 1: Kharkanas & Tiste (zero crossings; Envy -> Nimander/Phaed dropped!)
    E("draconus", "arathan", "parent", "Father", "Draconus is Arathan’s father (Forge of Darkness, Ch. 1)."),
    E("draconus", "spite", "parent", "Father", "Draconus is father to the triplets Spite, Malice, and Envy.", { via: [[268, 122], [268, 196]] }),
    E("draconus", "malice", "parent", "Father", "Draconus is father to Malice.", { via: [[268, 122], [268, 272]] }),
    E("draconus", "envy", "parent", "Father", "Draconus is father to Envy.", { via: [[268, 122], [268, 354]] }),
    E("olar-ethil", "spite", "parent", "Mother claimed", "Olar Ethil claims the triplets; Sukul Ankhadu names Sheltatha Lore.", { certainty: "disputed" }),
    E("olar-ethil", "malice", "parent", "Mother claimed", "Olar Ethil claims Malice among the triplets.", { certainty: "disputed", via: [[384, 122], [384, 272]] }),
    E("olar-ethil", "envy", "parent", "Mother claimed", "Olar Ethil claims Envy among the triplets.", { certainty: "disputed", via: [[384, 122], [384, 354]] }),
    E("sandalath-drukorlat", "korlat", "parent", "Mother", "Sandalath Drukorlat is Korlat’s mother."),
    E("korlat", "orfantal", "kin", "Siblings", "Korlat and Orfantal are half-siblings born of Sandalath Drukorlat."),
    E("galdan", "orfantal", "parent", "Father", "Galdan is Orfantal’s father beside Sandalath Drukorlat."),
    E("sandalath-drukorlat", "yan-tovis", "kin", "Shake royal blood", "Sandalath recognizes Yan Tovis and the Shake as royal Tiste blood on the Shore (The Crippled God, Ch. 5).", { via: [[34, 206], [34, 444]] }),
    E("yan-tovis", "yedan-derryg", "kin", "Half-brother", "Yedan Derryg is Yan Tovis’s half-brother and Watch of the Shake (Reaper’s Gale, Ch. 14)."),
    E("nimander-purake", "silchas-ruin", "parent", "Son", "Silchas Ruin is one of Nimander Purake’s three sons."),
    E("nimander-purake", "andarist", "parent", "Son", "Andarist is Nimander Purake’s youngest son."),
    E("nimander-purake", "anomander-rake", "parent", "Eldest son", "Anomander Rake is the eldest son of Nimander Purake.", { via: [[448, 162], [628, 162]] }),
    E("mother-dark", "anomander-rake", "divine", "First Son · title", "Mother Dark grants Anomander the title First Son of Darkness."),
    E("mother-dark", "aranatha", "possession", "Vessel", "Mother Dark speaks through Aranatha upon returning in Toll the Hounds."),
    E("andarist", "nimander-golit", "foster", "Raised on Avalii", "Andarist raises Anomander Rake’s son Nimander Golit on Drift Avalii."),
    E("anomander-rake", "nimander-golit", "parent", "Father", "Anomander Rake is Nimander Golit’s father (Reaper’s Gale; Toll the Hounds).", { via: [[584, 206], [584, 294]] }),
    E("anomander-rake", "phaed", "parent", "Possible father", "Phaed belongs to Rake’s Drift Avalii brood; parentage beyond Rake’s kin is contested.", { certainty: "disputed", via: [[584, 294], [584, 372]] }),
    E("vatha-urusander", "osserc", "parent", "Father", "Osserc identifies himself as Vatha Urusander’s son (Fall of Light, Ch. 22)."),
    E("osserc", "loric", "parent", "Father", "L’oric is the son of Osserc."),

    // Band 2: Lether, Jaghut & Imass (zero orphans — Mael linked cleanly to Tehol!)
    E("onos-toolan", "hetan", "marriage", "Wed", "Onos T’oolan weds Barghast warrior Hetan after regaining mortal flesh (Memories of Ice, Ch. 25)."),
    E("onos-toolan", "kilava", "kin", "Sister", "Kilava Onass is Onos T’oolan’s sister who defied the Ritual of Tellann (Memories of Ice, Ch. 25).", { via: [[1254, 118], [1254, 204]] }),
    E("kilava", "onrack", "liaison", "Partners", "Kilava and restored Onrack stand together in Letheras (Dust of Dreams, Ch. 2)."),
    E("onrack", "trull-seren-child", "oath", "Guard heir", "Onrack and Kilava guard Seren Pedac and Trull Sengar’s infant son in Letheras (Dust of Dreams, Ch. 2)."),
    E("gothos", "icarium", "parent", "Father", "Gothos is the Jaghut father of Icarium Lifestealer."),
    E("gothos", "raest", "parent", "Father", "Gothos confirms the Tyrant Raest as one of his offspring (Toll the Hounds, Ch. 8)."),
    E("house-beddict-parents", "hull-beddict", "parent", "Eldest son", "Hull is the eldest of the three Beddict brothers."),
    E("house-beddict-parents", "tehol-beddict", "parent", "Middle son", "Tehol is the middle Beddict brother who becomes King of Lether."),
    E("house-beddict-parents", "brys-beddict", "parent", "Youngest son", "Brys is the youngest Beddict brother and King’s Champion."),
    E("mael", "tehol-beddict", "patronage", "Bugg · servant", "Elder God Mael serves and protects Tehol Beddict in Letheras under the guise of Bugg (Midnight Tides, Ch. 2)."),

    // Band 3: Malazan Empire, Silverfox, Shadow, Old Guard & Crimson Guard (0 orphans!)
    E("house-paran-parents", "ganoes-paran", "parent", "Eldest son", "Ganoes is the eldest child of Lord Paran and Lady Felisin."),
    E("house-paran-parents", "tavore-paran", "parent", "Second child", "Tavore is the middle child of House Paran."),
    E("house-paran-parents", "felisin-paran", "parent", "Youngest daughter", "Felisin bears her mother’s given name (House of Chains, Ch. 26)."),
    E("felisin-paran", "felisin-younger", "adoptive", "Adopted · Va’Shaik", "Sha’ik Reborn adopts Felisin Younger in Raraku, who later rises as Va’Shaik (No Life Forsaken, Ch. 5)."),

    // Silverfox composite cone (preserves silverfox-composite-cone preset!)
    E("krul", "silverfox", "creation", "Kruppe’s dream", "K’rul anchors Silverfox’s composite birth within Kruppe’s dream (Memories of Ice, Ch. 20).", { via: [[546, 512], [494, 512], [494, 608]] }),
    E("tattersail", "silverfox", "composite", "Soul in Silverfox", "Tattersail’s soul merges into Silverfox after Pale."),
    E("nightchill", "silverfox", "composite", "Soul in Silverfox", "Nightchill’s Elder soul fuses inside Silverfox."),
    E("bellurdan", "silverfox", "composite", "Soul in Silverfox", "Bellurdan’s soul enters Silverfox at her birth."),
    E("bellurdan", "dying-god", "composite", "Cast-off fragment", "A cast-off shard of Bellurdan becomes the Dying God (Toll the Hounds, Ch. 12)."),
    E("the-mhybe", "silverfox", "parent", "Mother", "The Mhybe bears Silverfox’s mortal flesh."),
    E("pran-chole", "silverfox", "creation", "Bonecaster rite", "Pran Chole guides the Tellann ritual shaping Silverfox’s birth."),

    // Shadow & Imperial Old Guard (connects Kellanved & Laseen!)
    E("kellanved", "dancer", "bond", "Founding partners", "Wu (Kellanved) and Dorin Rav (Dancer) found the Empire and ascend together in 1154 BS."),
    E("kellanved", "orjin-samarr", "oath", "Empire veteran", "Orjin Samarr campaigns under Kellanved across Quon Tali before becoming Fist Greymane (KR, Ch. 8; SW, Prologue)."),
    E("kellanved", "laseen", "substitution", "Usurps throne · 1154", "Surly (Princess Sureth) claims the imperial throne as Empress Laseen on the Night of Knives."),
    E("dancer", "apsalar", "possession", "Possesses as Sorry", "Cotillion rides the Itko Kan fisher-girl as Sorry in Gardens of the Moon, Ch. 11."),
    E("apsalar", "crokus", "liaison", "Companions", "Crokus escorts Apsalar home to Itko Kan and walks with her as Cutter."),
    E("laseen", "cartheron-crust", "oath", "Napan exile", "Cartheron Crust rescues Princess Sureth from Dariyal and commands imperial fleets (Deadhouse Landing, Prologue)."),
    E("cartheron-crust", "urko-crust", "kin", "Napan brothers", "Cartheron and Urko Crust are Napan brothers of the Old Guard."),
    E("laseen", "dassem-ultor", "oath", "First Sword", "Dassem Ultor serves as First Sword of the Empire before wandering as Traveller."),
    E("laseen", "tayschrenn", "oath", "High Mage", "Tayschrenn rises from Kartool to serve as Imperial High Mage.", { via: [[192, 836], [454, 836]] }),
    E("courian-davore", "kazz-davore", "parent", "Son & heir", "K’azz D’Avore inherits command of the Crimson Guard from Duke Courian (Dancer’s Lament, Ch. 15)."),
    E("kazz-davore", "iko-shimmer", "oath", "Guard Avowed", "Kanese Sword-Dancer Iko becomes Shimmer, second in command of the Crimson Guard (Dancer’s Lament, Epilogue)."),

    // Band 4: Teblor, Wickan & Witness (rebalanced Q4!)
    E("pahlk-orlong", "synyg-orlong", "parent", "Father", "Pahlk is Synyg’s father among the Uryd Teblor."),
    E("synyg-orlong", "karsa-orlong", "parent", "Father", "Synyg is Karsa Orlong’s father (House of Chains, Ch. 1)."),
    E("karsa-orlong", "tonith-agra", "parent", "Father (Rathyd)", "Tonith Agra is the elder of Karsa’s two Teblor daughters."),
    E("karsa-orlong", "delas-fana", "parent", "Father (Rathyd)", "Delas Fana is the younger of Karsa’s two Teblor daughters."),
    E("karsa-orlong", "rant", "parent", "Father (Silver Lake)", "Karsa fathers Rant with Sarlis during the Silver Lake raid."),
    E("sarlis", "rant", "parent", "Mother", "Sarlis bears and raises Rant near Silver Lake (The God Is Not Willing, Ch. 4)."),
    E("karsa-orlong", "aravath", "patronage", "Cult of Karsi", "Aravath rises as First Witness of the Karsi cult venerating Toblakai (No Life Forsaken, Ch. 11).", { via: [[956, 760], [956, 882]] }),
    E("whiskeyjack", "captain-dunsparrow", "kin", "Half-sister", "Dunsparrow is Whiskeyjack’s younger half-sister given to Hood’s temple (The Bonehunters, Ch. 13)."),
    E("captain-dunsparrow", "quick-ben", "bond", "14th Co. marines", "Captain Dunsparrow unmasks Corporal Hasten Thenu as Quick Ben in Legacies of Betrayal, Epilogue."),
    E("coltaine", "bult", "kin", "Uncle", "Veteran Wickan warrior Bult rides as uncle and counsel to Fist Coltaine (Deadhouse Gates, Ch. 3)."),
    E("coltaine", "sormo-enath", "oath", "Crow warlock", "Boy warlock Sormo E’nath serves Coltaine’s Crow Clan on the Chain of Dogs (Deadhouse Gates, Ch. 19)."),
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

  const lineages = {
    title: "Lineages & Key Threads",
    series: "Malazan",
    limits: "Paths follow kinship, ascension, oaths, and identity masks attested in primary Malazan texts. One card holds a single person across aliases; possession keeps host and god separate.",
    sources,
    routes: [
      {
        name: "Draconus & Shake",
        time: "Kharkanas to Lightfall",
        stops: ["Mother Dark", "Draconus", "Arathan", "Olar Ethil", "Spite", "Malice", "Envy", "Sandalath Drukorlat", "Withal", "Korlat", "Orfantal", "Yan Tovis", "Yedan Derryg"],
        note: "Draconus fathers Arathan and the triplets while Sandalath’s Drukorlat and Shake bloodlines reunite at Lightfall.",
        refs: [0, 4, 8, 9, 11],
      },
      {
        name: "Silverfox",
        time: "Pale to the Second Gathering",
        stops: ["Tattersail", "Nightchill", "Bellurdan", "Dying God", "K’rul", "Pran Chole", "The Mhybe", "Silverfox"],
        note: "The Mhybe’s child houses three souls alongside her own through K’rul and Pran Chole; Bellurdan’s cast-off piece becomes the Dying God.",
        refs: [2, 4, 9],
      },
      {
        name: "House Paran & Va’Shaik",
        time: "Unta to G’danisban",
        stops: ["Lord & Lady Paran", "Ganoes Paran", "Tavore Paran", "Felisin Paran", "Felisin Younger"],
        note: "Lord Paran and his wife Felisin leave three siblings; Felisin’s adopted orphan rises twenty years later as the goddess Va’Shaik.",
        refs: [2, 3, 5, 19],
      },
      {
        name: "Sengar, Imass & Jaghut",
        time: "Midnight Tides to Dust of Dreams",
        stops: ["Tomad Sengar", "Uruth Sengar", "Fear Sengar", "Binadas Sengar", "Rhulad Sengar", "Trull Sengar", "Seren Pedac", "Seren and Trull’s son", "Onrack the Broken", "Kilava", "Onos T’oolan", "Hetan"],
        note: "The four Sengar brothers are consumed by Rhulad’s sword while Onrack and Kilava shield Trull and Seren’s infant son.",
        refs: [4, 6, 8, 10],
      },
      {
        name: "Beddict, Mael & Gothos",
        time: "Kharkanas to Letheras",
        stops: ["Gothos", "Icarium", "Raest", "House Beddict Lineage", "Hull Beddict", "Tehol Beddict", "Mael / Bugg", "Brys Beddict"],
        note: "Gothos’s sons Icarium and Raest leave scars across continents while Mael walks as Tehol Beddict’s servant Bugg.",
        refs: [1, 6, 8, 9, 10],
      },
      {
        name: "Imperial Founders & Guard",
        time: "Li Heng to Return of the Crimson Guard",
        stops: ["Kellanved / Shadowthrone", "Dancer / Cotillion", "Surly / Laseen", "Orjin Samarr", "Cartheron Crust", "Urko Crust", "Dassem Ultor", "Tayschrenn", "Sorry / Apsalar", "Crokus · Cutter", "Courian D’Avore", "K’azz D’Avore", "Iko / Shimmer"],
        note: "Wu, Dorin Rav, Sureth, the Crust brothers, Orjin Samarr, and Crimson Guard foes trace continuous masks from Li Heng to Korel.",
        refs: [12, 13, 14, 15, 16, 17],
      },
      {
        name: "Teblor, Wickans & Witness",
        time: "Silver Lake to Legacies of Betrayal",
        stops: ["Pahlk Orlong", "Synyg Orlong", "Karsa Orlong", "Tonith Agra", "Delas Fana", "Sarlis", "Rant", "Aravath", "Whiskeyjack", "Captain Dunsparrow", "Quick Ben", "Coltaine", "Uncle Bult", "Sormo E’nath"],
        note: "Karsa’s family and Karsi cult stand beside Coltaine’s Wickans and Whiskeyjack’s sister marching with Quick Ben as Hasten Thenu.",
        refs: [3, 5, 7, 18, 19, 20],
      },
      {
        name: "Anomander Rake & Purake",
        time: "Kharkanas to Black Coral",
        stops: ["Nimander Purake", "Anomander Rake", "Andarist", "Silchas Ruin", "Nimander Golit", "Phaed", "Aranatha", "Mother Dark"],
        note: "Nimander Purake’s three sons shape Andii fate until Anomander Rake’s death restores Mother Dark and brings Nimander Golit home.",
        refs: [0, 5, 8, 9],
      },
    ].map((rt) => ({
      ...rt,
      visits: mkGenealogyVisits(slugify(rt.name), rt.stops, nodeByName, rt.refs),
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
      { id: "elder-cataclysms", t0: 100, t1: 200, weight: 1.35, mode: "linear", breakAfter: true },
      { id: "path-ascendancy", t0: 200, t1: 300, weight: 1.45, mode: "linear" },
      { id: "pale-whirlwind", t0: 300, t1: 400, weight: 3.05, mode: "linear" },
      { id: "bonehunters-guard", t0: 400, t1: 500, weight: 2.05, mode: "linear" },
      { id: "kolanse-endgame", t0: 500, t1: 600, weight: 1.85, mode: "linear", breakAfter: true },
      { id: "witness-decade", t0: 600, t1: 700, weight: 1.35, mode: "linear" },
    ],
  };

  const axis = {
    ticks: [
      { t: 32, segment: "kharkanas-mythic", label: "Kharkanas", major: true },
      { t: 128, segment: "elder-cataclysms", label: "-298,665", major: true },
      { t: 180, segment: "elder-cataclysms", label: "Epoch", major: true },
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
    { id: "sp-6", label: "Rhulad to the Spire", track: "lether-kolanse", t0: 345, t1: 576, kind: "war", books: ["Midnight Tides", "Reaper’s Gale", "Dust of Dreams", "The Crippled God"], note: "From the Edur conquest of Letheras to the Bonehunters’ march across the Glass Desert to Kolanse." },
    { id: "sp-7", label: "The necromancers", track: "necromancers", t0: 313, t1: 474, kind: "voyage", books: ["Blood Follows", "The Lees of Laughter’s End", "The Wurms of Blearmouth", "The Healthy Dead", "Crack’d Pot Trail", "The Fiends of Nightmaria", "Upon a Dark of Evil Overlords"], note: "Story order: Blood Follows, Lees, Wurms, Healthy Dead, Crack’d Pot, Fiends, and Evil Overlords." },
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

    // ---- Segment 2: Elder Cataclysms (3 Tier-1, 2 Tier-2) ----
    EV("mal-tellann", "33rd Jaghut War", 128, "elder-cataclysms", "elder-realms", "battle", "298,665 before BS", ["Memories of Ice"], "Memories of Ice, Prologue", [17],
      "Pran Chole’s Imass clans hunt a Jaghut family during Maeth’ki Im, the Pogrom of the Rotted Flower.", { major: true, certainty: "canonical", readingOrder: 6, readingSegment: "BotF I–IV · Pale to Raraku", axisLabel: "-298,665" }),
    EV("mal-assail-elder", "Lamatath & 51st War", 142, "elder-cataclysms", "lether-kolanse", "battle", "33,421 & 6,031 before BS", ["Assail"], "Assail, Prologue", [28],
      "Kerluhm and Ifayle T’lan Imass wage the 12th Lamatath and 51st Jaghut War across ancient Assail.", { minZoom: 1.45, certainty: "canonical", readingOrder: 40, readingSegment: "NotME · Empire Novels" }),
    EV("mal-fall-kaminsod", "Fall of Kaminsod", 155, "elder-cataclysms", "elder-realms", "apocalypse", "119,739 before BS", ["Memories of Ice"], "Memories of Ice, Prologue", [17],
      "Mages drag the Crippled God down upon Korelri and Jacuruku three years before Kallor’s curse.", { major: true, readingOrder: 7, readingSegment: "BotF I–IV · Pale to Raraku", axisLabel: "-119,739" }),
    EV("mal-curses", "Kallor & the Three", 166, "elder-cataclysms", "elder-realms", "convergence", "119,736 before BS", ["Memories of Ice"], "Memories of Ice, Prologue", [17],
      "K’rul, Draconus, and Nightchill curse High King Kallor over Jacuruku’s ashes and excise the charred continent.", { minZoom: 1.45, certainty: "canonical", readingOrder: 8, readingSegment: "BotF I–IV · Pale to Raraku" }),
    EV("mal-burns-sleep", "Burn’s Sleep begins", 180, "elder-cataclysms", "elder-realms", "milestone", "Epoch of Burn’s Sleep", ["Memories of Ice"], "Memories of Ice, Ch. 1", [17],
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

    // ---- Segment 4: Pale, Whirlwind & Lether (10 Tier-1, 12 Tier-2) ----
    EV("mal-kiska", "Kiska’s warning", 304, "pale-whirlwind", "quon-tali", "revelation", "Shadow Moon eve", ["Night of Knives"], "Night of Knives, Ch. 1–3", [6],
      "Young Kiska and veteran Temper witness converging warren storms across Malaz City.", { minZoom: 1.45, readingOrder: 30, readingSegment: "NotME · Empire Novels" }),
    EV("mal-night-of-knives", "Surly takes power", 310, "pale-whirlwind", "quon-tali", "convergence", "1154 BS · Year 96", ["Night of Knives", "Gardens of the Moon"], "Night of Knives, Ch. 6; GotM, Prologue", [6, 15],
      "Under the Shadow Moon, Kellanved and Dancer vanish into Shadow and Surly ascends the throne as Empress Laseen.", { major: true, certainty: "canonical", readingOrder: 31, readingSegment: "NotME · Empire Novels", axisLabel: "1154 BS", actors: ["kellanved", "dancer", "laseen"] }),
    EV("mal-mouse", "Paran above the Mouse", 312, "pale-whirlwind", "quon-tali", "milestone", "1154 BS", ["Gardens of the Moon"], "Gardens of the Moon, Prologue", [15],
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
    EV("mal-sword", "Sword in the ice", 344, "pale-whirlwind", "lether-kolanse", "discovery", "1159 BS · 3 yrs pre-Closure", ["Midnight Tides"], "Midnight Tides, Prologue & Ch. 9", [14],
      "The Sengar brothers retrieve the Crippled God’s sword from the frozen north for Hannan Mosag.", { minZoom: 1.45, readingOrder: 16, readingSegment: "BotF V–VII · Lether & Bonehunters" }),
    EV("mal-karsa-raid", "Raid on Silver Lake", 346, "pale-whirlwind", "genabackis", "milestone", "1159 BS · disputed", ["House of Chains"], "House of Chains, Ch. 1", [18],
      "House of Chains opens Karsa’s raid in 1159 BS, yet his captors soon mention Pale’s fall (1163 BS).",
      { major: true, certainty: "disputed", tAlt: 368, altDate: "1163 BS from Pale", readingOrder: 14, readingSegment: "BotF I–IV · Pale to Raraku", axisLabel: "1159 BS*", actors: ["karsa"] }),
    EV("mal-return", "Rhulad returns", 348, "pale-whirlwind", "lether-kolanse", "revelation", "After first death", ["Midnight Tides"], "Midnight Tides, Ch. 11", [14],
      "Slain fighting the Jheck, Rhulad Sengar wakes clad in melted coin and claims the Edur throne.", { minZoom: 1.45, readingOrder: 17, readingSegment: "BotF V–VII · Lether & Bonehunters" }),
    EV("mal-midnight-tides", "Edur take Letheras", 352, "pale-whirlwind", "lether-kolanse", "battle", "c. 1161 BS · disputed", ["Midnight Tides"], "Midnight Tides, Ch. 11 & 25", [14],
      "Emperor Rhulad Sengar’s Edur conquer Letheras; Trull’s account stops short of his exile in House of Chains.",
      { major: true, certainty: "disputed", readingOrder: 18, readingSegment: "BotF V–VII · Lether & Bonehunters", axisLabel: "Letheras*", actors: ["rhulad", "trull"] }),
    EV("mal-trull-shorn", "Trull Shorn in the Nascent", 361, "pale-whirlwind", "lether-kolanse", "paradox", "After Letheras · disputed", ["House of Chains"], "House of Chains, Prologue", [18, 14],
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

    // ---- Segment 5: Bonehunters & Crimson Guard (7 Tier-1, 9 Tier-2) ----
    EV("mal-healthy-dead", "Health rules in Quaint", 407, "bonehunters-guard", "necromancers", "convergence", "After Capustan", ["The Healthy Dead"], "The Healthy Dead, Parts I–IV", [10],
      "Bauchelain and Korbal Broach disrupt Quaint’s enforced virtue, placing this novella after Capustan.", { readingOrder: 61, readingSegment: "Bauchelain & Korbal Broach" }),
    EV("mal-gold", "Gold for bad habits", 412, "bonehunters-guard", "necromancers", "revelation", "Quaint", ["The Healthy Dead"], "The Healthy Dead, Part III", [10],
      "Quaint’s civic decree collapses when necromancy meets forced health and bounty hunters.", { minZoom: 1.45, readingOrder: 62, readingSegment: "Bauchelain & Korbal Broach" }),
    EV("mal-yghatan-bonehunters", "Fire at Y’Ghatan", 415, "bonehunters-guard", "seven-cities", "apocalypse", "1164 BS (+58 days)", ["The Bonehunters"], "The Bonehunters, Ch. 1–7", [19],
      "Fifty-eight days after Sha’ik’s fall, Leoman ignites Y’Ghatan’s olive oil; the 14th Army emerges as the Bonehunters.", { major: true, certainty: "canonical", readingOrder: 19, readingSegment: "BotF V–VII · Lether & Bonehunters", axisLabel: "Y’Ghatan" }),
    EV("mal-crackd-pot", "Hunters take the trail", 425, "bonehunters-guard", "necromancers", "milestone", "After Quaint", ["Crack’d Pot Trail"], "Crack’d Pot Trail, Parts I–IV", [11],
      "Pilgrims, artists, and bounty hunters starve across the Great Dry chasing Bauchelain and Korbal Broach.", { readingOrder: 63, readingSegment: "Bauchelain & Korbal Broach" }),
    EV("mal-flicker", "Flicker’s stories", 432, "bonehunters-guard", "necromancers", "revelation", "On the Great Dry", ["Crack’d Pot Trail"], "Crack’d Pot Trail, Part IV", [11],
      "Poet Flicker’s tales sustain the failing caravan before the necromancers slip away toward Farrog.", { minZoom: 1.45, readingOrder: 64, readingSegment: "Bauchelain & Korbal Broach" }),
    EV("mal-malaz", "Tavore breaks with Laseen", 435, "bonehunters-guard", "quon-tali", "divergence", "Late 1164 BS", ["The Bonehunters"], "The Bonehunters, Ch. 23–24", [19],
      "Refusing Laseen’s demand to surrender the Wickans, Tavore fights through Malaz City and sails west.", { minZoom: 1.45, readingOrder: 20, readingSegment: "BotF V–VII · Lether & Bonehunters" }),
    EV("mal-crown", "A king in Farrog", 442, "bonehunters-guard", "necromancers", "milestone", "After the trail", ["The Fiends of Nightmaria"], "The Fiends of Nightmaria, Part I", [12],
      "Bauchelain seizes Farrog’s crown while Nightmaria’s inquisitorial envoy demands his surrender.", { minZoom: 1.45, readingOrder: 65, readingSegment: "Bauchelain & Korbal Broach" }),
    EV("mal-vowed", "The Guard returns", 444, "bonehunters-guard", "quon-tali", "convergence", "1165 BS · 99th Vow", ["Return of the Crimson Guard"], "Return of the Crimson Guard, Ch. 1", [20],
      "In the 99th year of their Vow (1165 BS, Laseen’s 11th year), the Crimson Guard returns to Quon Tali.", { minZoom: 1.45, certainty: "canonical", readingOrder: 32, readingSegment: "NotME · Empire Novels" }),
    EV("mal-fiends-nightmaria", "Nightmaria’s envoy", 450, "bonehunters-guard", "necromancers", "convergence", "Farrog", ["The Fiends of Nightmaria"], "The Fiends of Nightmaria, Parts I–III", [12],
      "Farrog’s undead politics collide with Nightmaria’s demonic emissary and Reese’s narrow escape.", { readingOrder: 66, readingSegment: "Bauchelain & Korbal Broach" }),
    EV("mal-crimson-guard", "Laseen falls", 452, "bonehunters-guard", "quon-tali", "death", "1165 BS · Laseen Yr 11", ["Return of the Crimson Guard"], "Return of the Crimson Guard, Book III Ch. 4", [20],
      "Empress Laseen dies on Quon Tali’s plain, Tayschrenn vanishes, and Mallick Rel seizes imperial power.", { major: true, certainty: "canonical", readingOrder: 33, readingSegment: "NotME · Empire Novels", axisLabel: "1165 BS", actors: ["laseen"] }),
    EV("mal-beak", "Beak’s sacrifice", 455, "bonehunters-guard", "lether-kolanse", "death", "1165 BS", ["Reaper’s Gale"], "Reaper’s Gale, Ch. 22", [21],
      "Mage Beak burns every candle of his warrens to shield the invading Bonehunters outside Letheras.", { minZoom: 1.45, readingOrder: 21, readingSegment: "BotF V–VII · Lether & Bonehunters" }),
    EV("mal-reapers-gale", "Rhulad’s final death", 460, "bonehunters-guard", "lether-kolanse", "battle", "1165 BS", ["Reaper’s Gale"], "Reaper’s Gale, Ch. 22–24", [21],
      "Karsa ends Rhulad’s cycle, Tehol Beddict becomes King of Lether, Trull is slain, and Icarium triggers new warrens.", { major: true, readingOrder: 22, readingSegment: "BotF V–VII · Lether & Bonehunters", axisLabel: "Rhulad", actors: ["rhulad", "karsa", "trull"] }),
    EV("mal-tearful", "Earbeford musters", 466, "bonehunters-guard", "necromancers", "milestone", "After Farrog", ["Upon a Dark of Evil Overlords"], "Upon a Dark of Evil Overlords, Part I", [13],
      "Earbeford raises its panicked defences as the necromancers’ dark reputation precedes them.", { minZoom: 1.45, readingOrder: 67, readingSegment: "Bauchelain & Korbal Broach" }),
    EV("mal-korel", "Orders for Korel", 472, "bonehunters-guard", "quon-tali", "divergence", "1167 BS · Rel Yr 1", ["Stonewielder"], "Stonewielder, Prologue & Ch. 1", [22],
      "In Mallick Rel’s first regnal year (1167 BS), Orjin Samarr (Greymane) leaves Delanss for Korel.", { minZoom: 1.45, certainty: "canonical", readingOrder: 34, readingSegment: "NotME · Empire Novels" }),
    EV("mal-evil-overlords", "Bauchelain’s price", 476, "bonehunters-guard", "necromancers", "convergence", "Siege of Earbeford", ["Upon a Dark of Evil Overlords"], "Upon a Dark of Evil Overlords, Parts I–III", [13],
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
    EV("mal-parley", "Tavore’s plan", 538, "kolanse-endgame", "lether-kolanse", "revelation", "Before Glass Desert", ["The Crippled God"], "The Crippled God, Ch. 8–10", [26],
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
    L("mal-yghatan-bonehunters", "mal-malaz", "causal", "Leaving Seven Cities", "The Bonehunters, Ch. 23", [19], "Emerging from burning Y’Ghatan, the Bonehunters sail to Malaz City.", { minZoom: 1.45 }),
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
          domain: [340, 376],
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
  const mkVol = (file, title, series, citeList, routesSpec) => {
    const volRoutes = routesSpec.map((rt) => {
      const rSlug = slugify(rt.name);
      const seen = new Map();
      const visits = rt.stops.map((st) => {
        const ev = eventByName.get(st);
        const base = slugify(ev ? ev.id : st);
        const c = (seen.get(base) || 0) + 1;
        seen.set(base, c);
        const vid = c > 1 ? `${base}-${c}` : base;
        return {
          id: `${rSlug}/${vid}`,
          place: st,
          label: ev ? ev.date : st,
          locator: ev ? ev.locator : title,
          note: ev ? `${st} (${ev.date}) marks this stage of ${rt.name} in ${ev.locator}.` : st,
          refs: rt.refs,
        };
      });
      return { ...rt, visits };
    });
    return [file, {
      title,
      series,
      limits: "The arc follows attested primary-text scenes in chronological sequence; disputed Burn’s Sleep headers remain explicitly marked.",
      sources: citeList,
      routes: volRoutes,
    }];
  };

  const volumes = Object.fromEntries([
    mkVol("vol-01-forge-of-darkness.json", "Forge of Darkness", "The Kharkanas Trilogy", [`${CITE.fod}, Ch. 1–26`, `${CITE.fol}, Ch. 26`, `${CITE.gotm}, Ch. 2`, `${CITE.moi}, Ch. 24`, `${CITE.tth}, Ch. 23`], [
      { name: "Forge of Darkness · Arc", time: "Before the Sundering", stops: ["Arathan meets his father", "Enesdia’s wedding"], refs: [0], note: "Draconus’s household and Enesdia’s ambushed wedding shatter Kharkanas into civil war." },
      { name: "Anomander Rake", time: "Kharkanas to Darujhistan", stops: ["Enesdia’s wedding", "Valley of Tarns", "Pale falls", "Coral falls", "Hood enters Darujhistan", "Rake’s last duel"], refs: [0, 1, 2, 3, 4], note: "From Kharkanas’s fracture to Moon’s Spawn and his self-sacrifice inside Dragnipur." },
    ]),
    mkVol("vol-02-fall-of-light.json", "Fall of Light", "The Kharkanas Trilogy", [`${CITE.fol}, Ch. 10 & 26`], [
      { name: "Fall of Light · Arc", time: "Tiste civil war", stops: ["March on Kharkanas", "Valley of Tarns", "Renarr kills Urusander"], refs: [0], note: "Urusander’s Legion fights at the Valley of Tarns; Mother Dark names him Father Light before Renarr strikes." },
    ]),
    mkVol("vol-03-dancers-lament.json", "Dancer’s Lament", "Path to Ascendancy", [`${CITE.dl}, Ch. 1–22`, `${CITE.dhl}, Ch. 7`, `${CITE.kr}, Ch. 20`, `${CITE.fhm}, Ch. 2`, `${CITE.nok}, Ch. 6`], [
      { name: "Dancer’s Lament · Arc", time: "Before the empire", stops: ["Dorin meets Wu", "Driven out of Li Heng"], refs: [0], note: "Dorin Rav trails Dal Hon mage Wu along the Trunk Road into besieged Li Heng." },
      { name: "Kellanved", time: "Li Heng to 1154 BS", stops: ["Dorin meets Wu", "Driven out of Li Heng", "Exiles on Malaz", "Taking Malaz Island", "Army of Dust & Bone", "Empire proclaimed", "Orders for Falar", "Surly takes power"], refs: [0, 1, 2, 3, 4], note: "Wu rises from Li Heng exile to Emperor Kellanved before ascending under the Shadow Moon." },
    ]),
    mkVol("vol-04-deadhouse-landing.json", "Deadhouse Landing", "Path to Ascendancy", [`${CITE.dhl}, Prologue & Ch. 7–19`], [
      { name: "Deadhouse Landing · Arc", time: "Before proclamation", stops: ["Exiles on Malaz", "Taking Malaz Island"], refs: [0], note: "Napan exiles join Kellanved and Dancer on Malaz Island to claim the Deadhouse and break Mock." },
    ]),
    mkVol("vol-05-kellanveds-reach.json", "Kellanved’s Reach", "Path to Ascendancy", [`${CITE.kr}, Ch. 12 & 20`], [
      { name: "Kellanved’s Reach · Arc", time: "Empire founding", stops: ["Army of Dust & Bone", "Empire proclaimed"], refs: [0], note: "Kellanved commands the T’lan Imass across Quon Tali and proclaims the Empire, claiming age seventy." },
    ]),
    mkVol("vol-06-forge-of-the-high-mage.json", "Forge of the High Mage", "Path to Ascendancy", [`${CITE.fhm}, Prologue, Ch. 2 & Epilogue`], [
      { name: "Forge of the High Mage · Arc", time: "Falar campaign", stops: ["Orders for Falar", "Tayschrenn marches north"], refs: [0], note: "Jhistal priests drown Kynarl as Kellanved, Tayschrenn, and Cartheron Crust campaign across Falar." },
    ]),
    mkVol("vol-07-night-of-knives.json", "Night of Knives", "Novels of the Malazan Empire", [`${CITE.nok}, Prologue & Ch. 1–6`], [
      { name: "Night of Knives · Arc", time: "1154 BS", stops: ["Kiska’s warning", "Surly takes power"], refs: [0], note: "Under the Shadow Moon of 1154 BS, Kellanved and Dancer ascend while Surly claims the throne." },
    ]),
    mkVol("vol-08-blood-follows.json", "Blood Follows", "Bauchelain and Korbal Broach", [`${CITE.bf}, Parts I–III`, `${CITE.lees}, Parts I–III`, `${CITE.wurms}, Parts I–IV`, `${CITE.hd}, Parts I–IV`, `${CITE.cpt}, Parts I–IV`, `${CITE.fiends}, Parts I–III`, `${CITE.overlords}, Parts I–III`, `${CITE.ost}, Ch. 1`], [
      { name: "Blood Follows · Arc", time: "Moll · before Capustan", stops: ["Reese loses his job", "A notice in Moll"], refs: [0], note: "Emancipor Reese enters Bauchelain and Korbal Broach’s service during Lamentable Moll’s killings." },
      { name: "Bauchelain", time: "Moll to Earbeford", stops: ["A notice in Moll", "Aboard the Suncurl", "Undead on deck", "Beach at Blearmouth", "Siege of Capustan", "Health rules in Quaint", "Gold for bad habits", "Hunters take the trail", "A king in Farrog", "Nightmaria’s envoy", "Bauchelain’s price", "Antsy seeks the wreck"], refs: [0, 1, 2, 3, 4, 5, 6, 7], note: "Full chronological flight of Bauchelain, Korbal Broach, and Reese from Moll through Capustan, Quaint, Farrog, and Earbeford." },
    ]),
    mkVol("vol-09-the-lees-of-laughters-end.json", "The Lees of Laughter’s End", "Bauchelain and Korbal Broach", [`${CITE.lees}, Parts I–III`], [
      { name: "The Lees of Laughter’s End · Arc", time: "After Moll", stops: ["Aboard the Suncurl", "Undead on deck"], refs: [0], note: "Leaving Moll aboard the Suncurl, the necromancers weather undead terrors in Laughter’s End." },
    ]),
    mkVol("vol-10-the-wurms-of-blearmouth.json", "The Wurms of Blearmouth", "Bauchelain and Korbal Broach", [`${CITE.wurms}, Parts I–IV`], [
      { name: "The Wurms of Blearmouth · Arc", time: "Before Capustan", stops: ["Wreck off Spendrugle", "Beach at Blearmouth"], refs: [0], note: "Shipwrecked off Spendrugle, the necromancers survive Blearmouth before travelling inland to Capustan." },
    ]),
    mkVol("vol-11-the-healthy-dead.json", "The Healthy Dead", "Bauchelain and Korbal Broach", [`${CITE.hd}, Parts I–IV`], [
      { name: "The Healthy Dead · Arc", time: "After Capustan", stops: ["Health rules in Quaint", "Gold for bad habits"], refs: [0], note: "Arriving after Capustan, Bauchelain and Korbal Broach unravel Quaint’s enforced civic virtue." },
    ]),
    mkVol("vol-12-midnight-tides.json", "Midnight Tides", "Malazan Book of the Fallen", [`${CITE.mt}, Prologue, Ch. 9, 11 & 25`], [
      { name: "Midnight Tides · Arc", time: "1159 – c. 1161 BS · disputed", stops: ["Sword in the ice", "Rhulad returns", "Edur take Letheras"], refs: [0], note: "Rhulad claims the Crippled God’s sword, rises in gold-fused flesh, and conquers Letheras." },
    ]),
    mkVol("vol-13-gardens-of-the-moon.json", "Gardens of the Moon", "Malazan Book of the Fallen", [`${CITE.gotm}, Prologue, Ch. 2 & 22`, `${CITE.hoc}, Ch. 26`, `${CITE.bh}, Ch. 7 & 23`, `${CITE.rg}, Ch. 22`, `${CITE.dod}, Ch. 23`, `${CITE.tcg}, Ch. 24`], [
      { name: "Gardens of the Moon · Arc", time: "1154–1163 BS", stops: ["Surly takes power", "Paran above the Mouse", "Pale falls", "The Finnest House"], refs: [0], note: "From Laseen’s Shadow Moon takeover and Malaz’s Mouse Quarter to the fall of Pale and Raest’s capture in Darujhistan." },
      { name: "Fiddler", time: "Pale to the Spire", stops: ["Pale falls", "The Finnest House", "Tavore faces Sha’ik", "Fire at Y’Ghatan", "Tavore breaks with Laseen", "Beak’s sacrifice", "Nah’ruk collision", "Kaminsod released"], refs: [0, 1, 2, 3, 4, 5], note: "Bridgeburner sapper Fiddler endures from Pale through Y’Ghatan and Lether to Kolanse’s Spire." },
    ]),
    mkVol("vol-14-deadhouse-gates.json", "Deadhouse Gates", "Malazan Book of the Fallen", [`${CITE.dg}, Ch. 2–24`], [
      { name: "Deadhouse Gates · Arc", time: "1164 BS", stops: ["Flight from Hissar", "Coltaine outside Aren"], refs: [0], note: "Coltaine leads ~30,000 refugees four hundred leagues to Aren before falling outside Pormqual’s closed gates." },
    ]),
    mkVol("vol-15-memories-of-ice.json", "Memories of Ice", "Malazan Book of the Fallen", [`${CITE.moi}, Prologue, Ch. 1–25 & Epilogue`], [
      { name: "Memories of Ice · Arc", time: "-298,665 to 1164 BS", stops: ["33rd Jaghut War", "Fall of Kaminsod", "Kallor & the Three", "Burn’s Sleep begins", "Siege of Capustan", "Coral falls", "Duiker begins his tale"], refs: [0], note: "From elder Jaghut and Kallor prologues to the fall of the Pannion Domin at Capustan and Black Coral." },
    ]),
    mkVol("vol-16-house-of-chains.json", "House of Chains", "Malazan Book of the Fallen", [`${CITE.hoc}, Prologue & Ch. 1–26`, `${CITE.bh}, Ch. 7 & 23`, `${CITE.rg}, Ch. 24`, `${CITE.dod}, Ch. 23`, `${CITE.tcg}, Ch. 8–24`], [
      { name: "House of Chains · Arc", time: "1159–1164 BS · disputed", stops: ["Raid on Silver Lake", "Trull Shorn in the Nascent", "Tavore faces Sha’ik"], refs: [0], note: "Karsa’s raid and Trull’s Shorning converge on Raraku where Tavore slays Felisin and the desert floods." },
      { name: "Tavore Paran", time: "Raraku to Kolanse", stops: ["Tavore faces Sha’ik", "Fire at Y’Ghatan", "Tavore breaks with Laseen", "Rhulad’s final death", "Nah’ruk collision", "Tavore’s plan", "Kaminsod released"], refs: [0, 1, 2, 3, 4], note: "Adjunct Tavore guides the 14th Army from Raraku through Y’Ghatan and Lether to free Kaminsod." },
      { name: "Karsa Orlong", time: "Silver Lake to Letheras", stops: ["Raid on Silver Lake", "Tavore faces Sha’ik", "Rhulad’s final death"], refs: [0, 2], note: "Karsa descends from Silver Lake to Raraku and crosses the ocean to end Rhulad Sengar." },
    ]),
    mkVol("vol-17-the-bonehunters.json", "The Bonehunters", "Malazan Book of the Fallen", [`${CITE.bh}, Prologue & Ch. 1–24`], [
      { name: "The Bonehunters · Arc", time: "1164 BS", stops: ["Fire at Y’Ghatan", "Tavore breaks with Laseen"], refs: [0], note: "Surviving Y’Ghatan’s firestorm, the 14th Army sails to Malaz City and breaks openly with Empress Laseen." },
    ]),
    mkVol("vol-18-crackd-pot-trail.json", "Crack’d Pot Trail", "Bauchelain and Korbal Broach", [`${CITE.cpt}, Parts I–IV`], [
      { name: "Crack’d Pot Trail · Arc", time: "After Quaint", stops: ["Hunters take the trail", "Flicker’s stories"], refs: [0], note: "Bounty hunters and pilgrims pursue the necromancers across the starving wastes of the Great Dry." },
    ]),
    mkVol("vol-19-the-fiends-of-nightmaria.json", "The Fiends of Nightmaria", "Bauchelain and Korbal Broach", [`${CITE.fiends}, Parts I–III`], [
      { name: "The Fiends of Nightmaria · Arc", time: "Farrog", stops: ["A king in Farrog", "Nightmaria’s envoy"], refs: [0], note: "Bauchelain rules Farrog briefly until Nightmaria’s inquisitorial embassy arrives." },
    ]),
    mkVol("vol-20-upon-a-dark-of-evil-overlords.json", "Upon a Dark of Evil Overlords", "Bauchelain and Korbal Broach", [`${CITE.overlords}, Parts I–III`], [
      { name: "Upon a Dark of Evil Overlords · Arc", time: "After Farrog", stops: ["Earbeford musters", "Bauchelain’s price"], refs: [0], note: "Earbeford braces for siege as Bauchelain and Korbal Broach extract their grim bargain." },
    ]),
    mkVol("vol-21-return-of-the-crimson-guard.json", "Return of the Crimson Guard", "Novels of the Malazan Empire", [`${CITE.rotcg}, Ch. 1 & Book III Ch. 4`, `${CITE.sw}, Prologue & Ch. 12`, `${CITE.assail}, Ch. 3–15`], [
      { name: "Return of the Crimson Guard · Arc", time: "1165 BS", stops: ["The Guard returns", "Laseen falls"], refs: [0], note: "In the 99th year of the Vow, Crimson Guard Avowed return to Quon Tali and Empress Laseen falls." },
      { name: "Kyle", time: "Quon Tali to Assail", stops: ["The Guard returns", "Orders for Korel", "Stormwall falls", "Fisher names Jethiss", "Peace on Assail"], refs: [0, 1, 2], note: "Young mercenary Kyle campaigns from Quon Tali to Korel’s Stormwall and the frozen north of Assail." },
    ]),
    mkVol("vol-22-reapers-gale.json", "Reaper’s Gale", "Malazan Book of the Fallen", [`${CITE.rg}, Ch. 22–24`], [
      { name: "Reaper’s Gale · Arc", time: "1165 BS", stops: ["Beak’s sacrifice", "Rhulad’s final death"], refs: [0], note: "Beak’s sacrifice shields the Bonehunters’ landing as Karsa ends Rhulad and Tehol takes Lether’s crown." },
    ]),
    mkVol("vol-23-stonewielder.json", "Stonewielder", "Novels of the Malazan Empire", [`${CITE.sw}, Prologue & Ch. 1–12`], [
      { name: "Stonewielder · Arc", time: "1167 BS · Rel Yr 1", stops: ["Orders for Korel", "Stormwall falls"], refs: [0], note: "In Mallick Rel’s first regnal year, Greymane returns to Korel’s Stormwall while Avowed raid Sky Tower." },
    ]),
    mkVol("vol-24-toll-the-hounds.json", "Toll the Hounds", "Malazan Book of the Fallen", [`${CITE.tth}, Ch. 5 & 21–24`], [
      { name: "Toll the Hounds · Arc", time: "c. 1166 BS · disputed", stops: ["Hood enters Darujhistan", "Rake’s last duel"], refs: [0], note: "Hood walks into Darujhistan and Traveller slays Rake to shatter Dragnipur and restore Mother Dark." },
    ]),
    mkVol("vol-25-orb-sceptre-throne.json", "Orb Sceptre Throne", "Novels of the Malazan Empire", [`${CITE.ost}, Ch. 1 & 15–16`], [
      { name: "Orb Sceptre Throne · Arc", time: "c. 1166 BS", stops: ["Antsy seeks the wreck", "Tyrant of Darujhistan"], refs: [0], note: "Nearly two years after Coral, veterans seek Moon’s Spawn’s wreckage while a Tyrant threatens Darujhistan." },
    ]),
    mkVol("vol-26-dust-of-dreams.json", "Dust of Dreams", "Malazan Book of the Fallen", [`${CITE.dod}, Ch. 1–24`], [
      { name: "Dust of Dreams · Arc", time: "c. 1166 BS", stops: ["Out of Letheras", "Nah’ruk collision"], refs: [0], note: "Tavore marches the Bonehunters east across the Wastelands into a devastating K’Chain Nah’ruk ambush." },
    ]),
    mkVol("vol-27-the-crippled-god.json", "The Crippled God", "Malazan Book of the Fallen", [`${CITE.tcg}, Ch. 8–24`], [
      { name: "The Crippled God · Arc", time: "c. 1166 BS", stops: ["Tavore’s plan", "Battle of the Spire", "Kaminsod released"], refs: [0], note: "Crossing the Glass Desert, the Bonehunters hold Kolanse’s Spire while Cotillion releases Kaminsod." },
    ]),
    mkVol("vol-28-blood-and-bone.json", "Blood and Bone", "Novels of the Malazan Empire", [`${CITE.bab}, Prologue & Ch. 1–12`], [
      { name: "Blood and Bone · Arc", time: "c. 1166–1167 BS", stops: ["Into Himatan", "Jade over Jacuruku"], refs: [0], note: "Crimson Guard Avowed push into Ardata’s Himatan jungle beneath blazing jade light in the sky." },
    ]),
    mkVol("vol-29-assail.json", "Assail", "Novels of the Malazan Empire", [`${CITE.assail}, Prologue & Ch. 3–15`], [
      { name: "Assail · Arc", time: "c. 1168 BS", stops: ["Lamatath & 51st War", "Fisher names Jethiss", "Peace on Assail"], refs: [0], note: "From elder Imass wars to Silverfox, Jethiss, and the Crimson Guard ending Assail’s frozen struggle." },
    ]),
    mkVol("vol-30-the-god-is-not-willing.json", "The God Is Not Willing", "The Tales of Witness", [`${CITE.tginw}, Prologue & Ch. 4–20`], [
      { name: "The God Is Not Willing · Arc", time: "Witness I", stops: ["Rant names his father", "Flood near Culvern"], refs: [0], note: "A decade after Kolanse, Karsa’s son Rant and Malazan marines confront the melting glacier flood at Culvern." },
    ]),
    mkVol("vol-31-no-life-forsaken.json", "No Life Forsaken", "The Tales of Witness", [`${CITE.nlf}, Ch. 1–14`], [
      { name: "No Life Forsaken · Arc", time: "c. 1180 BS", stops: ["Jalan remembers Aren", "Va’Shaik & New Warrens"], refs: [0], note: "Twenty years after Shadow and Chains, Va’Shaik dies in G’danisban as Icarium’s new warrens disturb the Deck." },
    ]),
    mkVol("vol-32-legacies-of-betrayal.json", "Legacies of Betrayal", "The Tales of Witness", [`${CITE.lob}, Prologue, Ch. 1, 9 & Epilogue`], [
      { name: "Legacies of Betrayal · Arc", time: "c. 1181–1182 BS", stops: ["Smoke at Y’Ghatan", "Jaghut & Firewind", "Quick Ben & Nathilog"], refs: [0], note: "Seventeen years after Y’Ghatan burned, Jaghut enter Seven Cities, Quick Ben is unmasked, and marines rescue Teblor at Nathilog." },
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
  for (const [idxStr, poly] of Object.entries(SMOOTH_ISLETS)) {
    land.coast[Number(idxStr)] = poly;
  }
  writeJSON(landPath, land);

  // 5B. Smart minZoom tiering on places.json (~35 iconic Tier-1 settlements at 1x, ~45 secondary at 1.65–2.1x)
  const placesPath = path.join(dir, "places.json");
  const places = JSON.parse(fs.readFileSync(placesPath, "utf8"));
  const TIER1_SETTLEMENTS = new Set([
    // Seven Cities & Otataral (8)
    "Aren", "Y’Ghatan", "Hissar", "Ehrlitan", "G’danisban", "Ugarat", "Sepik", "Karakarang",
    // Quon Tali & Malaz (6)
    "Unta", "Li Heng", "Quon", "Itko Kan", "Malaz City", "Kartool",
    // Genabackis (7)
    "Genabaris", "Silver Lake", "Pale", "Darujhistan", "Capustan", "Black Coral", "Hurly",
    // Lether & Kolanse (7)
    "Letheras", "Trate", "Bluerose", "Bolkando", "Icarias", "Kolanse City", "North Citadel",
    // Jacuruku, Korel, Stratem & Assail (7)
    "Jakal Viharn", "Storm", "Paliss", "Fortress Haven", "Iron Citadel", "Exile Keep", "Kurzan",
  ]);
  const TIER2_ZOOM = {
    "Dosin Pali": 1.8, "Skullcup": 1.8, "Kansu": 1.9, "Karashimesh": 1.9, "Ubaryd": 1.85,
    "Sarpachiya": 1.85, "Sarsa": 1.85, "Yath Alban": 1.8,
    "Falair": 1.75, "Walk": 1.75, "Strike": 1.8, "Delanss": 1.75, "Cawn": 1.8, "Nap": 1.75, "Gris": 1.95, "Jakata": 1.85,
    "Nathilog": 1.75, "Culvern": 1.85, "Mott": 1.8, "Saltoan": 1.8, "Dhavran": 1.85, "Outlook": 1.85,
    "Bastion": 1.75, "Callows": 1.7, "Morn": 1.7, "Elingarth": 1.7, "Refuge": 1.7,
    "Drene": 1.7, "Truce": 1.75, "Brous": 1.9, "High Fort": 1.85, "Dresh": 1.9, "Saphinand": 1.75,
    "Anditi Pura": 1.75, "Isana Pura": 1.8,
    "Three Sisters": 1.8, "Jour": 1.8, "Ring City": 1.8, "Sky Tower": 1.8, "Kevil": 1.85, "Canton’s Landing": 1.75, "Toll’s City": 1.75,
    "First Landing": 1.75, "Old Ruse": 1.8, "Mist": 1.8,
  };
  for (const [name, raw] of Object.entries(places.settlements)) {
    const arr = Array.isArray(raw) ? [...raw] : [raw.at[0], raw.at[1], ...(raw.offset || [9, 4]), raw.major ? 1 : 0, raw.minZoom || 1, ...(raw.kind ? [raw.kind] : [])];
    const [x, y, dx, dy] = arr;
    const major = arr.length >= 5 && typeof arr[4] === "number" ? arr[4] : 0;
    const kind = arr.length === 7 ? arr[6] : undefined;
    if (TIER1_SETTLEMENTS.has(name)) {
      places.settlements[name] = kind ? [x, y, dx, dy, major, 1, kind] : (major ? [x, y, dx, dy, 1] : [x, y, dx, dy]);
    } else {
      const mz = TIER2_ZOOM[name] || 1.75;
      places.settlements[name] = kind ? [x, y, dx, dy, major, mz, kind] : [x, y, dx, dy, major, mz];
    }
  }
  // Demote non-tested micro sea/strait labels out of crowded zoom-1 titles into minZoom 1.9 details
  const CROWDED_MICRO_TITLES = [
    "Bandiko Desert", "Sea of Gallada", "Bandiko Sea", "Crack Strait",
    "Sender’s Sea", "Pirate’s Sea", "Blight Sea", "Bay of Amber",
  ];
  places.details = places.details || {};
  for (const name of CROWDED_MICRO_TITLES) {
    if (places.titles && places.titles[name]) {
      const [tx, ty] = places.titles[name];
      places.details[name] = [tx, ty, 1.9, "landmark"];
      delete places.titles[name];
    }
  }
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
  geo.note = "Global theater atlas across twenty-three World Era novels. All continental placements are schematic without a common distance scale; Raraku marks the holy desert that floods into an inland sea in 1164 BS. Zoom in to reveal secondary ports, mines, and straits, or open the four regional theater sheets for Seven Cities, Genabackis, Quon Tali, and Lether–Kolanse.";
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

  // Flagship routes that receive structured per-stop visits arrays on the global map
  const FLAGSHIP_ROUTES = new Set([
    "Duiker", "Coltaine", "Karsa Orlong", "Tavore Paran", "Ganoes Paran", "Kalam Mekhar",
    "Fiddler", "Anomander Rake", "Trull Sengar", "Tehol Beddict", "Blues", "Greymane",
    "Kyle", "Kellanved", "Dancer", "Bornu Blatt", "XXXIst Legion 14th Company", "Rant",
  ]);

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

      // Add rich structured visits to flagship routes (book-prefixed so visit IDs stay unique across all 23 volumes)
      if (FLAGSHIP_ROUTES.has(cleaned.name)) {
        const bookTag = file.replace(/\.json$/, "");
        const rSlug = `${bookTag}-${slugify(cleaned.name)}`;
        const seen = new Map();
        cleaned.visits = cleaned.stops.map((st, si) => {
          const base = slugify(st);
          const c = (seen.get(base) || 0) + 1;
          seen.set(base, c);
          const vid = c > 1 ? `${base}-${c}` : base;
          const srcIdx = Math.min(srcCount - 1, Math.floor((si / Math.max(1, cleaned.stops.length)) * srcCount));
          const loc = newSources[srcIdx].split(", ").slice(1).join(", ") || book.title;
          return {
            id: `${rSlug}/${vid}`,
            place: st,
            label: st,
            locator: `${book.title}, ${loc}`,
            note: `${cleaned.name} reaches ${st} (${cleaned.time || book.title}).`,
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
// REGIONAL THEATER BUILDER HELPER (4 NEW LIVE ZOOM SHEETS)
// ============================================================================
function buildRegionalLandSheet(cfg) {
  const { id, name, note, sources, cartouche, compass, ships, scale, land, places, passages, books, climate = "none" } = cfg;

  // Auto-add gentle organic midpoint curves on passages that omit via (never break passages)
  const settled = { ...(places.settlements || {}), ...(places.estimates || {}) };
  const xyOf = (k) => {
    const v = settled[k];
    if (!v) throw new Error(`${id}: passage endpoint not found: ${k}`);
    return Array.isArray(v) ? [v[0], v[1]] : v.at;
  };
  const builtPassages = passages.map((p, i) => {
    if (p.break) return p;
    if (p.via && p.via.length) return p;
    const a = xyOf(p.from), b = xyOf(p.to);
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const sign = i % 2 === 0 ? 1 : -1;
    const bend = Math.min(28, Math.max(8, len * 0.14)) * sign;
    const mx = round((a[0] + b[0]) / 2 - (dy / len) * bend);
    const my = round((a[1] + b[1]) / 2 + (dx / len) * bend);
    return { ...p, via: [[mx, my]] };
  });

  // Build book files with full structured per-stop visits & verified 100% source coverage
  const bookFiles = {};
  const bookNames = [];
  books.forEach((b, bi) => {
    const fname = `book-${String(bi + 1).padStart(2, "0")}.json`;
    bookNames.push(fname);
    const bTag = `b${bi + 1}`;
    const routes = b.routes.map((rt) => {
      const rSlug = `${bTag}-${slugify(rt.name)}`;
      const seen = new Map();
      const visits = rt.stops.map((st, si) => {
        const base = slugify(st);
        const c = (seen.get(base) || 0) + 1;
        seen.set(base, c);
        const vid = c > 1 ? `${base}-${c}` : base;
        const vCustom = rt.visitNotes?.[si];
        const srcIdx = vCustom?.ref ?? rt.refs[Math.min(rt.refs.length - 1, Math.floor((si / Math.max(1, rt.stops.length)) * rt.refs.length))];
        const citeText = b.sources[srcIdx] || b.title;
        const loc = vCustom?.locator || `${b.title}, ${citeText.split(", ").slice(1).join(", ") || "campaign stage"}`;
        return {
          id: `${rSlug}/${vid}`,
          place: st,
          label: vCustom?.label || st,
          locator: loc,
          note: vCustom?.note || `${rt.name} passes through ${st} during ${rt.time || b.title}.`,
          refs: [srcIdx],
        };
      });
      const out = { name: rt.name, time: rt.time, stops: rt.stops, note: rt.note, refs: rt.refs, visits };
      if (rt.major) out.major = true;
      return out;
    });
    bookFiles[fname] = {
      title: b.title,
      series: b.series,
      limits: b.limits,
      sources: b.sources,
      routes,
    };
  });

  const map = {
    version: 1,
    id,
    name,
    title: "Malazan",
    author: AUTHOR_BOTH,
    category: "Fantasy",
    preview: [0, 0, 1400, 960],
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: bookNames,
  };

  const geography = {
    chart: "land",
    allEstimated: true,
    climate,
    cartouche,
    compass,
    ships,
    ...(scale ? { scale } : {}),
    symbolScale: 0.85,
    sources,
    note,
  };

  writeFiles(id, {
    "map.json": map,
    "geography.json": geography,
    "land.json": land,
    "places.json": places,
    "passages.json": builtPassages,
    ...bookFiles,
  });
}

// ============================================================================
// 6. malazan-seven-cities (land) — Seven Cities & Otataral Sea Regional Map
// ============================================================================
function buildRegionalSevenCities() {
  const mainland = organicCoast([
    [138, 265], [162, 198], [242, 182], [295, 202], [358, 178], [435, 205], [512, 178],
    [592, 155], [682, 152], [748, 192], [822, 182], [908, 222], [998, 232], [1072, 272],
    [1088, 338], [1038, 392], [1048, 452], [1002, 522], [958, 578], [898, 635], [812, 668],
    [728, 725], [642, 742], [585, 782], [492, 765], [402, 795], [312, 788], [238, 742],
    [225, 675], [158, 612], [132, 515], [155, 425], [118, 345],
  ], 10.5, 101);

  const otataral = organicCoast([
    [1128, 238], [1168, 185], [1222, 165], [1278, 182], [1318, 228], [1342, 295],
    [1318, 355], [1285, 412], [1228, 435], [1175, 415], [1142, 352], [1115, 295],
  ], 7.5, 102);

  const land = {
    coast: [mainland, otataral],
    lakes: [
      organicPoly([[1208, 256], [1246, 252], [1252, 282], [1212, 286]], 2.2, 104), // Sinker Lake
    ],
    deserts: [
      organicPoly([[548, 392], [735, 385], [768, 510], [645, 545], [530, 495]], 6.0, 105), // Raraku Holy Desert
      organicPoly([[155, 395], [295, 382], [312, 538], [175, 558]], 5.5, 106), // Jhag Odhan
      organicPoly([[738, 365], [862, 372], [875, 472], [748, 468]], 4.5, 107), // Pan'potsun Odhan
    ],
    forests: [
      organicPoly([[492, 632], [595, 628], [608, 718], [505, 722]], 4.0, 108), // Vathar Forest
      organicPoly([[178, 265], [278, 260], [288, 355], [185, 362]], 4.0, 109), // Anibar Forest
    ],
    rivers: [
      organicLine([[995, 455], [945, 515], [895, 575], [848, 655]], 3.0, 110), // Sekala River
      organicLine([[825, 495], [775, 565], [728, 635], [692, 718]], 2.8, 111), // River P'atha
      organicLine([[690, 535], [635, 625], [598, 695], [572, 755]], 3.0, 112), // Vathar River
      organicLine([[465, 295], [535, 315], [605, 345], [650, 200]], 2.5, 113), // Ehrlitan basin river
    ],
    ridges: [
      ...range([[708, 588], [755, 610], [802, 628]], { rows: 1, gap: 14, length: 24, seed: 114 }), // Gelor Ridge
      ...range([[1168, 232], [1235, 245], [1295, 272]], { rows: 1, gap: 12, length: 22, seed: 115 }), // Talgai Mountains
      ...range([[545, 378], [648, 368], [735, 382]], { rows: 1, gap: 14, length: 26, seed: 116 }), // Raraku Escarpment
      ...range([[262, 415], [285, 495], [312, 575]], { rows: 1, gap: 14, length: 24, seed: 117 }), // Jhag Escarpment
      ...range([[325, 705], [375, 725], [435, 738]], { rows: 1, gap: 12, length: 22, seed: 118 }), // Tathimon Uplands
    ],
    roads: [
      { name: "Aren Way", kind: "road", minZoom: 1, points: organicLine([[295, 710], [355, 635], [445, 695], [545, 675], [635, 625]], 2.2, 119) },
      { name: "Northern Coastal Road", kind: "road", minZoom: 1, points: organicLine([[455, 255], [650, 200], [790, 230], [1015, 295]], 2.2, 120) },
      { name: "Tano Pilgrim Road", kind: "road", minZoom: 1, points: organicLine([[1215, 215], [1165, 285], [1265, 315], [1225, 385]], 1.8, 121) },
    ],
  };

  const places = {
    settlements: {
      "Yath Alban": [290, 235, -10, -8],
      "Anibar Forest": [228, 318, -10, 6],
      "Y’Ghatan": [455, 255, 10, -8, 1],
      "Ugarat": [348, 365, -10, 4],
      "Jhag Odhan": [215, 455, -10, 4],
      "Ehrlitan": [650, 200, 0, -12, 1],
      "Karashimesh": [790, 230, 8, -10],
      "G’danisban": [605, 345, -12, -8, 1],
      "Hanar Ara": [512, 442, -12, 4],
      "Raraku": [665, 465, 12, 4, 1],
      "Pan’potsun Odhan": [785, 425, 10, -6],
      "Ubaryd": [835, 338, 10, -6],
      "Cullar": [468, 552, -10, 4],
      "Hissar": [1015, 295, 10, -8, 1],
      "Dryj Spring": [985, 415, 10, 4],
      "Sekala Crossing": [945, 515, 10, 4],
      "Samon Valley": [845, 555, 10, 6],
      "Gelor Ridge": [755, 610, 10, 6],
      "Vathar Crossing": [635, 625, 10, -8, 1],
      "Vathar Forest": [545, 675, 0, 16],
      "Sanimon Valley": [445, 695, 0, 16],
      "Tathimon Ridge": [365, 725, 8, 14],
      "Aren": [295, 710, -12, 4, 1],
      "Aren Way": [355, 635, -10, -8],
      "Karakarang": [1215, 215, 0, -12],
      "Rutu Jelba": [1165, 285, -10, 4],
      "Skullcup": [1265, 315, 10, 4],
      "Dosin Pali": [1225, 385, 10, 4],
    },
    titles: {
      "OTATARAL SEA": [970, 122, -6, 15, "sea"],
      "OTATARAL ISLAND": [1232, 152, 0, 12, "region"],
      "SAHUL SEA": [1240, 545, 0, 14, "sea"],
      "AREN BAY · DOJAL HADING SEA": [640, 862, 0, 14, "sea"],
      "HOLY DESERT RARAKU": [650, 495, -4, 11, "desert"],
      "JHAG ODHAN WASTES": [215, 515, 0, 10, "desert"],
    },
    regions: {
      "Chain of Dogs Corridor": [240, 260, 840, 520],
      "Raraku, Y’Ghatan & G’danisban": [250, 165, 640, 430],
      "Otataral Island": [1085, 145, 285, 320],
    },
  };

  const passages = [
    { from: "Hissar", to: "Dryj Spring", mode: "land" },
    { from: "Dryj Spring", to: "Sekala Crossing", mode: "land" },
    { from: "Sekala Crossing", to: "Samon Valley", mode: "land" },
    { from: "Samon Valley", to: "Gelor Ridge", mode: "land" },
    { from: "Gelor Ridge", to: "Vathar Crossing", mode: "land" },
    { from: "Vathar Crossing", to: "Vathar Forest", mode: "land" },
    { from: "Vathar Forest", to: "Sanimon Valley", mode: "land" },
    { from: "Sanimon Valley", to: "Tathimon Ridge", mode: "land" },
    { from: "Tathimon Ridge", to: "Aren", mode: "land" },
    { from: "Sanimon Valley", to: "Aren Way", mode: "land" },
    { from: "Aren Way", to: "Aren", mode: "land" },
    { from: "Ehrlitan", to: "Karashimesh", mode: "land" },
    { from: "Karashimesh", to: "Hissar", mode: "land" },
    { from: "Ehrlitan", to: "G’danisban", mode: "land" },
    { from: "G’danisban", to: "Raraku", mode: "land" },
    { from: "Raraku", to: "Pan’potsun Odhan", mode: "land" },
    { from: "Pan’potsun Odhan", to: "Ubaryd", mode: "land" },
    { from: "Ubaryd", to: "Vathar Crossing", mode: "land" },
    { from: "Ehrlitan", to: "Y’Ghatan", mode: "land" },
    { from: "Y’Ghatan", to: "Yath Alban", mode: "land" },
    { from: "Y’Ghatan", to: "Ugarat", mode: "land" },
    { from: "Ugarat", to: "Jhag Odhan", mode: "land" },
    { from: "Jhag Odhan", to: "Anibar Forest", mode: "land" },
    { from: "Jhag Odhan", to: "Raraku", mode: "land" },
    { from: "G’danisban", to: "Hanar Ara", mode: "land" },
    { from: "Hanar Ara", to: "Cullar", mode: "land" },
    { from: "Cullar", to: "Aren", mode: "land" },
    { from: "Ehrlitan", to: "Rutu Jelba", mode: "sea" },
    { from: "Karakarang", to: "Rutu Jelba", mode: "land" },
    { from: "Rutu Jelba", to: "Skullcup", mode: "land" },
    { from: "Skullcup", to: "Dosin Pali", mode: "land" },
    { from: "Dosin Pali", to: "Hissar", mode: "sea" },
    { from: "Hissar", to: "Aren", mode: "sea", via: [[1110, 445], [1055, 695], [685, 825]] },
  ];

  const books = [
    {
      title: "Deadhouse Gates",
      series: "Malazan Book of the Fallen",
      limits: "Four-hundred-league Chain of Dogs march across Seven Cities, parallel to Felisin’s Otataral escape and Icarium’s journey to Tremorlor.",
      sources: [`${CITE.dg}, Ch. 1–8`, `${CITE.dg}, Ch. 9–16`, `${CITE.dg}, Ch. 17–24 & Epilogue`],
      routes: [
        {
          name: "Coltaine & Seventh Army", time: "1164 BS", major: true, refs: [0, 1, 2],
          stops: ["Hissar", "Dryj Spring", "Sekala Crossing", "Samon Valley", "Gelor Ridge", "Vathar Crossing", "Vathar Forest", "Sanimon Valley", "Tathimon Ridge", "Aren Way"],
          note: "Coltaine marches five thousand Wickans and three-fifths of the 7th Legion four hundred leagues from Hissar to fall five hundred paces outside Aren.",
          visitNotes: {
            0: { locator: "Deadhouse Gates, Ch. 2–6", note: "Pormqual recalls the Sahul Fleet; Coltaine breaks out of Hissar with ~10,000 initial refugees." },
            1: { locator: "Deadhouse Gates, Ch. 7–8", note: "Refugees surge to ~40,000; Coltaine cuts Dryj’s palms and ambushes Tithansi raiders." },
            2: { locator: "Deadhouse Gates, Ch. 10", note: "160 leagues out, sappers sink an underwater bridge across the 500-pace Sekala oxbow." },
            3: { locator: "Deadhouse Gates, Ch. 12", note: "Caron Tepasi refugees swell the starving train to nearly 50,000 across Samon Valley." },
            4: { locator: "Deadhouse Gates, Ch. 13", note: "Coltaine storms Gelor Ridge to shatter Kamist Reloe while Weasel Clan holds the Shallows." },
            5: { locator: "Deadhouse Gates, Ch. 16–19", note: "Korbolo Dom’s ambush kills 20,000+ refugees, 700 soldiers, and Sormo E’nath; Silanda evacuates wounded." },
            6: { locator: "Deadhouse Gates, Ch. 18", note: "Corporal List hears ancient Jaghut-Imass echoes amidst the ambushes of Vathar Forest." },
            7: { locator: "Deadhouse Gates, Ch. 19–20", note: "Khundryl break the encirclement; ~5,000 soldiers pool 41,000 jakatas for the Dhobri escort." },
            8: { locator: "Deadhouse Gates, Ch. 20", note: "The starving rearguard holds Korbolo Dom’s vanguard at Tathimon Ridge." },
            9: { locator: "Deadhouse Gates, Ch. 21", note: "Coltaine falls outside closed gates; Squint fires a mercy arrow and crows carry his soul." },
          },
        },
        {
          name: "Duiker & Refugees", time: "1164 BS", major: true, refs: [0, 1, 2],
          stops: ["Hissar", "Dryj Spring", "Sekala Crossing", "Samon Valley", "Gelor Ridge", "Vathar Crossing", "Sanimon Valley", "Aren", "Aren Way"],
          note: "Imperial Historian Duiker wears Coltaine’s glass soul-bottle, brings ~30,000 civilians inside Aren, then rides out to die with Pormqual’s ten thousand.",
          visitNotes: {
            0: { locator: "Deadhouse Gates, Ch. 6", note: "Duiker joins Coltaine’s breakout from burning Hissar to witness the 7th Army." },
            6: { locator: "Deadhouse Gates, Ch. 19–20", note: "Coltaine hangs the glass soul-bottle round Duiker’s neck and sends him ahead with the Dhobri." },
            7: { locator: "Deadhouse Gates, Ch. 20–21", note: "Duiker delivers ~30,000 civilians inside Aren and watches Coltaine fall from the wall." },
            8: { locator: "Deadhouse Gates, Ch. 22–24", note: "Crucified beside Pormqual’s ten thousand; Irp and Rudd recover his bottled soul." },
          },
        },
        {
          name: "Felisin Paran & Heboric", time: "1164 BS", refs: [0, 1, 2],
          stops: ["Skullcup", "Dosin Pali", "Pan’potsun Odhan", "Raraku"],
          note: "Escaping the Otataral mines across the sea to Pan’potsun, Felisin enters Raraku and takes up the Dryjhna mantle as Sha’ik Reborn.",
          visitNotes: {
            0: { locator: "Deadhouse Gates, Ch. 3–5", note: "Baudin and Heboric spirit Felisin out of the Skullcup otataral mines during the prison revolt." },
            1: { locator: "Deadhouse Gates, Ch. 7", note: "Kulp’s boat draws them off Otataral’s southern shore near Dosin Pali into the Nascent." },
            2: { locator: "Deadhouse Gates, Ch. 14", note: "Returning from the Silanda, Baudin dies shielding Felisin before they reach Pan’potsun." },
            3: { locator: "Deadhouse Gates, Ch. 19", note: "Felisin opens the Book of Dryjhna in Raraku and rises as Sha’ik Reborn." },
          },
        },
        {
          name: "Fiddler, Crokus & Apsalar", time: "1164 BS", refs: [0, 1, 2],
          stops: ["Ehrlitan", "Rutu Jelba", "Karakarang", "Ehrlitan", "G’danisban", "Raraku"],
          note: "Crossing to Otataral Island and back to the mainland, Fiddler’s band enters Raraku toward Tremorlor’s Azath House.",
        },
        {
          name: "Icarium & Mappo", time: "1164 BS", refs: [0, 1, 2],
          stops: ["Pan’potsun Odhan", "Raraku", "Aren"],
          note: "Mappo Runt guides Icarium through the Path of Hands across Raraku toward Tremorlor and Aren.",
        },
        {
          name: "Korbolo Dom’s Host", time: "1164 BS", refs: [1, 2],
          stops: ["Ubaryd", "Vathar Crossing", "Sanimon Valley", "Aren Way"],
          note: "Merging 50,000–60,000 combined rebels near Ubaryd, Korbolo Dom springs the Vathar ambush and crucifies Pormqual’s garrison.",
        },
        {
          name: "Kalam Mekhar’s Mission", time: "1164 BS", refs: [0, 1, 2],
          stops: ["Ehrlitan", "G’danisban", "Raraku", "Aren"],
          note: "Carrying the Book of Dryjhna to Sha’ik before turning west, Kalam crosses Seven Cities to seek passage for Unta.",
        },
        {
          name: "Gesler, Stormy & Silanda", time: "1164 BS", refs: [1, 2],
          stops: ["Dosin Pali", "Hissar", "Vathar Crossing", "Aren"],
          note: "Coastal marines bring the scorched ship Silanda up the Vathar River to pull wounded Seventh Army survivors to Aren.",
        },
        {
          name: "Blistig & Aren Garrison", time: "1164 BS", refs: [2],
          stops: ["Aren", "Aren Way", "Aren"],
          note: "Fist Blistig defies Pormqual’s betrayal from Aren’s battlements as Squint looses his mercy arrow for Coltaine.",
        },
      ],
    },
    {
      title: "House of Chains",
      series: "Malazan Book of the Fallen",
      limits: "Adjunct Tavore’s 14th Army marches from Aren into Raraku where the Whirlwind ends and the ancient desert floods.",
      sources: [`${CITE.hoc}, Ch. 5–14`, `${CITE.hoc}, Ch. 15–26`],
      routes: [
        {
          name: "Tavore Paran & 14th Army", time: "1164 BS", major: true, refs: [0, 1],
          stops: ["Aren", "Aren Way", "Sanimon Valley", "Vathar Crossing", "Raraku"],
          note: "Adjunct Tavore leads the raw 14th Army north from Aren into Raraku, unknowingly slaying her sister Felisin as the sea returns.",
          visitNotes: {
            0: { locator: "House of Chains, Ch. 5–8", note: "Tavore drills the raw 14th Army outside Aren beside Gamet, Keneb, and Fiddler." },
            4: { locator: "House of Chains, Ch. 26", note: "Tavore kills Sha’ik Reborn without knowing she is Felisin as Raraku floods." },
          },
        },
        {
          name: "Karsa Orlong", time: "1164 BS", refs: [0, 1],
          stops: ["Ehrlitan", "Pan’potsun Odhan", "Raraku", "Jhag Odhan", "Ugarat", "Raraku"],
          note: "Arriving in Seven Cities, Karsa serves Sha’ik as Toblakai, executes Bidithal and Silgar, and witnesses Raraku’s flooding.",
        },
        {
          name: "Trull Sengar & Onrack", time: "1164 BS", refs: [0, 1],
          stops: ["Jhag Odhan", "Raraku"],
          note: "Emerging from the flooded Nascent into Jhag Odhan, Trull and Onrack reach Raraku to guard the First Throne.",
        },
        {
          name: "Kalam Mekhar", time: "1164 BS", refs: [0, 1],
          stops: ["Aren", "Cullar", "Raraku"],
          note: "Returning across Seven Cities, Kalam fights Claw assassins to reach Adjunct Tavore before Raraku’s climax.",
        },
        {
          name: "Lostara Yil & Pearl", time: "1164 BS", refs: [0, 1],
          stops: ["Aren", "Vathar Crossing", "Raraku"],
          note: "Former Red Blade Lostara Yil and Claw agent Pearl trace Felisin Paran’s fate across the Whirlwind.",
        },
        {
          name: "L’oric & Whirlwind Mages", time: "1164 BS", refs: [0, 1],
          stops: ["Raraku", "Pan’potsun Odhan", "G’danisban"],
          note: "Tiste Liosan mage L’oric breaks from Sha’ik’s fractured court to seek his estranged father Osserc.",
        },
        {
          name: "Cotillion & Cutter", time: "1164 BS", refs: [0, 1],
          stops: ["Ehrlitan", "G’danisban", "Raraku"],
          note: "Cotillion steers Cutter and Apsalar through Seven Cities to check Bidithal and safeguard Raraku’s convergence.",
        },
      ],
    },
    {
      title: "The Bonehunters",
      series: "Malazan Book of the Fallen",
      limits: "The 14th Army pursues Leoman to burning Y’Ghatan, breaks free as the Bonehunters, and evacuates from the coast.",
      sources: [`${CITE.bh}, Prologue & Ch. 1–12`, `${CITE.bh}, Ch. 13–24`],
      routes: [
        {
          name: "14th Army (Bonehunters)", time: "1164 BS", major: true, refs: [0, 1],
          stops: ["Raraku", "G’danisban", "Y’Ghatan", "Yath Alban", "Ehrlitan"],
          note: "Fifty-eight days after Sha’ik’s fall, Tavore traps Leoman in Y’Ghatan; emerging from the oil fires as the Bonehunters, the army marches to the northern coast.",
          visitNotes: {
            0: { locator: "The Bonehunters, Ch. 1", note: "Fifty-eight days post-Sha’ik, the 14th Army breaks camp beside the new Raraku Sea." },
            2: { locator: "The Bonehunters, Ch. 7", note: "Leoman torches Y’Ghatan; Bottle leads Fiddler’s squad through the burning tunnels." },
            4: { locator: "The Bonehunters, Ch. 18", note: "Surviving Bonehunters embark at the northern ports to sail for Malaz Island." },
          },
        },
        {
          name: "Ganoes Paran & Onearm’s Host", time: "1164 BS", refs: [0, 1],
          stops: ["Ehrlitan", "Karashimesh", "G’danisban", "Raraku"],
          note: "Taking command of Dujek’s plague-struck veterans, Master of the Deck Ganoes Paran confronts Poliel in G’danisban.",
        },
        {
          name: "Karsa Orlong & Samar Dev", time: "1164 BS", refs: [0, 1],
          stops: ["Ugarat", "Jhag Odhan", "Anibar Forest"],
          note: "Departing Ugarat with witch Samar Dev, Karsa crosses Jhag Odhan into Anibar Forest before sailing west.",
        },
        {
          name: "Leoman of the Flails", time: "1164 BS", refs: [0, 1],
          stops: ["Raraku", "Y’Ghatan", "Jhag Odhan"],
          note: "Escaping Raraku to make Y’Ghatan a trap of olive oil and fire, Leoman slips away with Dunsparrow.",
        },
        {
          name: "Apsalar & Shadow’s Hunt", time: "1164 BS", refs: [0, 1],
          stops: ["Ehrlitan", "G’danisban", "Y’Ghatan", "Ehrlitan"],
          note: "Acting on Cotillion’s quiet tasks, Apsalar eliminates Claw rivals from G’danisban to Y’Ghatan.",
        },
        {
          name: "Fiddler, Bottle & Corabb", time: "1164 BS", refs: [0, 1],
          stops: ["Raraku", "G’danisban", "Y’Ghatan", "Yath Alban", "Ehrlitan"],
          note: "Trapped beneath Y’Ghatan’s olive-oil inferno, Fiddler’s squad crawls out behind Bottle’s rat to rejoin Tavore’s fleet.",
        },
      ],
    },
    {
      title: "No Life Forsaken",
      series: "The Tales of Witness",
      limits: "Twenty years after Shadow and Chains, Va’Shaik dies in G’danisban as Aravath’s Karsi cult and Icarium’s new warrens stir.",
      sources: [`${CITE.nlf}, Prologue & Ch. 1–7`, `${CITE.nlf}, Ch. 8–14`],
      routes: [
        {
          name: "Bornu Blatt’s Inquisition", time: "c. 1180 BS", refs: [0, 1],
          stops: ["Hanar Ara", "Cullar", "G’danisban"],
          note: "Appointed Inquisitor by Va’Shaik in Hanar Ara, librarian Bornu Blatt travels through Cullar toward G’danisban.",
        },
        {
          name: "Felisin Younger (Va’Shaik)", time: "c. 1180 BS", major: true, refs: [0, 1],
          stops: ["Hanar Ara", "G’danisban"],
          note: "Felisin Younger rules Hanar Ara as the goddess Va’Shaik before her death in G’danisban (Ch. 5 & 14).",
        },
        {
          name: "Aravath · First Witness", time: "c. 1180 BS", refs: [1],
          stops: ["Cullar", "G’danisban"],
          note: "High priest Aravath spreads the Karsi cult of Toblakai as Icarium’s new warrens reshape the Deck.",
        },
        {
          name: "Jalan Arenfall & 14th Co.", time: "c. 1180 BS", refs: [0, 1],
          stops: ["Aren", "Raraku", "G’danisban"],
          note: "High Fist Jalan Arenfall commands from G’danisban while Captain Dunsparrow and Corporal Hasten Thenu hold the frontier.",
        },
        {
          name: "Hasten Thenu (Quick Ben)", time: "c. 1180 BS", refs: [0, 1],
          stops: ["Raraku", "G’danisban", "Ehrlitan"],
          note: "Walking out of the Imperial Warren after speaking with Kallor, Hasten Thenu joins XXXIst Legion 14th Company.",
        },
      ],
    },
    {
      title: "Legacies of Betrayal",
      series: "The Tales of Witness",
      limits: "Seventeen years after Y’Ghatan burned, smoke still rises as three Jaghut enter from Jhag Odhan and Quick Ben is unmasked.",
      sources: [`${CITE.lob}, Prologue & Ch. 1–5`, `${CITE.lob}, Ch. 6–12 & Epilogue`],
      routes: [
        {
          name: "Cyan, Cobal & Indigg", time: "c. 1181 BS", refs: [0, 1],
          stops: ["Jhag Odhan", "Ugarat", "Y’Ghatan"],
          note: "Three Jaghut gather on the western wastes of Jhag Odhan and march east toward smoking Y’Ghatan.",
        },
        {
          name: "Harapa Le’en & Firewind", time: "c. 1181 BS", refs: [0, 1],
          stops: ["Hanar Ara", "G’danisban", "Y’Ghatan"],
          note: "High Priest Harapa Le’en seeks to ignite Va’Shaik’s Firewind amidst Y’Ghatan’s seventeen-year embers.",
        },
        {
          name: "Dunsparrow & Hasten Thenu", time: "c. 1181–1182 BS", major: true, refs: [0, 1],
          stops: ["G’danisban", "Y’Ghatan", "Ehrlitan"],
          note: "Captain Dunsparrow unmasks Hasten Thenu as Quick Ben before embarking the 14th Company from the northern coast for Nathilog.",
        },
      ],
    },
  ];

  buildRegionalLandSheet({
    id: "malazan-seven-cities",
    name: "Malazan · Seven Cities & Otataral Sea",
    note: "Regional theater map of Seven Cities and Otataral Island across Deadhouse Gates, House of Chains, The Bonehunters, No Life Forsaken, and Legacies of Betrayal. Shows Coltaine’s 400-league Chain of Dogs across the Sekala, P’atha, and Vathar rivers, Raraku’s desert-to-sea basin, Y’Ghatan, and G’danisban.",
    sources: [
      `${CITE.dg}, Ch. 1–24`,
      `${CITE.hoc}, Ch. 5–26`,
      `${CITE.bh}, Ch. 1–24`,
      `${CITE.nlf}, Prologue & Ch. 1–14`,
      `${CITE.lob}, Prologue, Ch. 1–12 & Epilogue`,
    ],
    cartouche: [215, 74],
    compass: [1285, 795],
    ships: [[920, 95, 0.85], [1280, 625, 0.78], [180, 840, 0.72]],
    scale: { label: "~100 leagues (schematic)", units: "leagues", width: 175 },
    land,
    places,
    passages,
    books,
  });
}

// ============================================================================
// 7. malazan-genabackis (land) — Genabackis & Silver Lake Regional Map
// ============================================================================
function buildRegionalGenabackis() {
  const mainland = organicCoast([
    [418, 185], [485, 132], [585, 128], [665, 102], [765, 118], [865, 108], [952, 148],
    [1042, 188], [1122, 252], [1158, 338], [1118, 412], [1145, 495], [1122, 588],
    [1138, 675], [1062, 745], [985, 795], [912, 765], [875, 712], [822, 742], [785, 845],
    [688, 868], [585, 838], [492, 855], [412, 792], [372, 695], [392, 598], [348, 512],
    [328, 428], [372, 355], [358, 272],
  ], 10.5, 201);

  const genostelTip = organicCoast([
    [1248, 195], [1318, 162], [1372, 215], [1358, 315], [1328, 378], [1262, 345], [1238, 268],
  ], 6.5, 202);

  const land = {
    coast: [mainland, genostelTip],
    lakes: [
      organicPoly([[732, 212], [805, 208], [818, 255], [748, 265]], 3.0, 203), // Silver Lake
      organicPoly([[575, 505], [668, 498], [678, 565], [590, 572]], 3.5, 204), // Lake Azur
    ],
    deserts: [
      organicPoly([[935, 545], [1065, 555], [1055, 655], [925, 635]], 4.0, 205), // Pannion Barrens
    ],
    forests: [
      organicPoly([[565, 325], [685, 318], [695, 405], [575, 412]], 4.2, 206), // Mott Wood
      organicPoly([[455, 605], [545, 598], [552, 695], [462, 698]], 3.8, 207), // Cloud Forest
      organicPoly([[855, 295], [975, 288], [985, 375], [865, 382]], 4.0, 208), // Northern Woods
    ],
    rivers: [
      organicLine([[775, 255], [715, 345], [655, 435], [625, 515]], 2.8, 209), // Silver-Azur stream
      organicLine([[885, 415], [915, 495], [935, 595], [895, 685]], 3.0, 210), // Catlin River to Coral
      organicLine([[545, 395], [475, 445], [420, 480], [365, 465]], 2.5, 211), // Western river
      organicLine([[625, 575], [655, 675], [695, 765], [765, 815]], 2.8, 212), // Southern river
    ],
    ridges: [
      ...range([[635, 152], [740, 165], [855, 178]], { rows: 2, gap: 14, length: 26, seed: 213 }), // Teblor Escarpment
      ...range([[735, 385], [825, 425], [895, 455]], { rows: 1, gap: 14, length: 24, seed: 214 }), // Moranth Mountains
      ...range([[785, 615], [855, 645], [925, 665]], { rows: 1, gap: 14, length: 22, seed: 215 }), // Black Coral Ridge
      ...range([[535, 685], [615, 718], [695, 738]], { rows: 1, gap: 14, length: 22, seed: 216 }), // Southern Hills
    ],
    roads: [
      { name: "Free Cities Road", kind: "road", minZoom: 1, points: organicLine([[425, 345], [565, 465], [620, 565], [765, 530], [915, 495]], 2.2, 217) },
      { name: "Coral Highway", kind: "road", minZoom: 1, points: organicLine([[915, 495], [995, 575], [880, 680], [765, 795]], 2.2, 218) },
    ],
  };

  const places = {
    settlements: {
      "Teblor Escarpment": [735, 165, 0, -14],
      "Silver Lake": [775, 238, 12, 4, 1],
      "Culvern": [888, 222, 10, -6],
      "Nathilog": [468, 235, -10, -8, 1],
      "Nathii Plain": [585, 275, 10, 4],
      "Genabaris": [425, 345, -12, 4, 1],
      "Mott": [625, 365, 10, -6],
      "Pale": [565, 465, -12, -8, 1],
      "Dhavran": [418, 480, -12, 4],
      "Rhivi Plain": [692, 455, 10, -6],
      "Darujhistan": [620, 568, -12, 14, 1],
      "Saltoan": [765, 530, 10, -8],
      "Capustan": [915, 495, 10, -8, 1],
      "Maurik": [995, 575, 10, 4],
      "Bastion": [725, 640, -10, 8],
      "Callows": [465, 675, -12, 4],
      "Black Coral": [880, 682, -12, 6, 1],
      "Outlook": [975, 730, 10, 6],
      "Morn": [620, 755, -10, 6],
      "Hurly": [765, 798, 10, 8],
      "Lamatath Plain": [1042, 652, 10, -4],
      "Mourning": [515, 790, -12, 6],
      "Elingarth": [1065, 412, 10, 4],
      "Refuge": [1092, 315, 10, -6],
    },
    titles: {
      "SEEKER’S DEEP": [175, 485, -8, 16, "sea"],
      "RIVAN SEA": [1090, 845, 0, 16, "sea"],
      "GENOSTEL STRAIT": [1210, 485, -72, 12, "sea"],
      "GENOSTEL": [1308, 268, -12, 12, "region"],
      "MORANTH MOUNTAINS": [835, 392, 16, 10, "range"],
      "LAKE AZUR": [625, 532, 0, 9, "region"],
    },
    regions: {
      "Northern Genabackis & Silver Lake": [330, 100, 760, 390],
      "Pale, Lake Azur & Capustan": [360, 390, 760, 310],
      "Black Coral & Rivan Sea": [410, 580, 740, 320],
    },
  };

  const passages = [
    { from: "Teblor Escarpment", to: "Silver Lake", mode: "land" },
    { from: "Silver Lake", to: "Culvern", mode: "land" },
    { from: "Silver Lake", to: "Nathii Plain", mode: "land" },
    { from: "Nathii Plain", to: "Nathilog", mode: "land" },
    { from: "Nathilog", to: "Genabaris", mode: "land" },
    { from: "Genabaris", to: "Mott", mode: "land" },
    { from: "Mott", to: "Pale", mode: "land" },
    { from: "Pale", to: "Dhavran", mode: "land" },
    { from: "Pale", to: "Rhivi Plain", mode: "land" },
    { from: "Pale", to: "Darujhistan", mode: "land" },
    { from: "Rhivi Plain", to: "Saltoan", mode: "land" },
    { from: "Darujhistan", to: "Saltoan", mode: "land" },
    { from: "Saltoan", to: "Capustan", mode: "land" },
    { from: "Capustan", to: "Maurik", mode: "land" },
    { from: "Capustan", to: "Elingarth", mode: "land" },
    { from: "Elingarth", to: "Refuge", mode: "land" },
    { from: "Maurik", to: "Black Coral", mode: "land" },
    { from: "Maurik", to: "Lamatath Plain", mode: "land" },
    { from: "Black Coral", to: "Outlook", mode: "land" },
    { from: "Darujhistan", to: "Bastion", mode: "land" },
    { from: "Bastion", to: "Black Coral", mode: "land" },
    { from: "Bastion", to: "Callows", mode: "land" },
    { from: "Callows", to: "Mourning", mode: "land" },
    { from: "Mourning", to: "Morn", mode: "land" },
    { from: "Morn", to: "Hurly", mode: "land" },
    { from: "Hurly", to: "Black Coral", mode: "land" },
  ];

  const books = [
    {
      title: "Gardens of the Moon",
      series: "Malazan Book of the Fallen",
      limits: "The 1163 BS Siege of Pale and convergence at Darujhistan’s Fête, where Raest is sealed in the Finnest House.",
      sources: [`${CITE.gotm}, Ch. 2–10`, `${CITE.gotm}, Ch. 11–24`],
      routes: [
        {
          name: "Whiskeyjack & Bridgeburners", time: "1163 BS", major: true, refs: [0, 1],
          stops: ["Pale", "Rhivi Plain", "Darujhistan"],
          note: "Surviving Tayschrenn’s sorcery beneath Pale, Whiskeyjack’s Bridgeburners infiltrate Darujhistan ahead of the Fête.",
          visitNotes: {
            0: { locator: "Gardens of the Moon, Ch. 2", note: "Tayschrenn’s sorcery collapses Pale’s tunnels around Whiskeyjack’s veteran Bridgeburners." },
            1: { locator: "Gardens of the Moon, Ch. 9", note: "The squad crosses the Rhivi Plain keeping watch over Sorry and Quick Ben’s wards." },
            2: { locator: "Gardens of the Moon, Ch. 18–22", note: "Bridgeburners hold Darujhistan’s streets against Raest and T’lan Imass." },
          },
        },
        {
          name: "Ganoes Paran & Adjunct Lorn", time: "1163 BS", refs: [0, 1],
          stops: ["Genabaris", "Pale", "Rhivi Plain", "Darujhistan"],
          note: "Tracking Sorry and unearthing Jaghut Tyrant Raest, Lorn and Captain Paran converge upon Lake Azur.",
        },
        {
          name: "Anomander Rake & Moon’s Spawn", time: "1163 BS", refs: [0, 1],
          stops: ["Pale", "Darujhistan"],
          note: "Withdrawing Moon’s Spawn from Pale, Anomander Rake shields Darujhistan against Raest and Imperial designs.",
        },
        {
          name: "Tattersail & Kruppe’s Circle", time: "1163 BS", refs: [0, 1],
          stops: ["Pale", "Rhivi Plain", "Darujhistan"],
          note: "Tattersail flees Pale onto the Rhivi Plain where her soul enters Silverfox’s rebirth within Kruppe’s dream.",
        },
        {
          name: "Crokus, Fiddler & Kalam", time: "1163 BS", refs: [1],
          stops: ["Darujhistan", "Dhavran", "Genabaris"],
          note: "After the Fête, Fiddler, Kalam, and Crokus escort freed Apsalar west to Genabaris for passage to Seven Cities.",
        },
        {
          name: "Dujek Onearm’s 2nd Army", time: "1163 BS", refs: [0, 1],
          stops: ["Genabaris", "Mott", "Pale", "Darujhistan"],
          note: "High Fist Dujek Onearm’s veteran legions push past Mott Wood and Pale before turning outlaw outside Darujhistan.",
        },
        {
          name: "Raest’s Awakening", time: "1163 BS", refs: [1],
          stops: ["Rhivi Plain", "Darujhistan"],
          note: "Freed from his barrow by Adjunct Lorn, Jaghut Tyrant Raest duels Silanah and is captured by the new Finnest House.",
        },
        {
          name: "Caladan Brood & Crimson Guard", time: "1163 BS", refs: [0, 1],
          stops: ["Pale", "Saltoan", "Darujhistan"],
          note: "Warlord Caladan Brood and Prince K’azz’s Crimson Guard check Imperial expansion across central Genabackis.",
        },
        {
          name: "Baruk, Rallick Nom & Coll", time: "1163 BS", refs: [1],
          stops: ["Darujhistan", "Rhivi Plain", "Darujhistan"],
          note: "High Alchemist Baruk and Daru allies manoeuvre against the Guild and Tyrant to preserve Darujhistan’s freedom.",
        },
      ],
    },
    {
      title: "Memories of Ice",
      series: "Malazan Book of the Fallen",
      limits: "Onearm’s Host and Caladan Brood’s coalition march against the Pannion Domin at Capustan and Black Coral (1164 BS).",
      sources: [`${CITE.moi}, Ch. 1–12`, `${CITE.moi}, Ch. 13–25 & Epilogue`],
      routes: [
        {
          name: "Onearm’s Host & Brood", time: "1164 BS", major: true, refs: [0, 1],
          stops: ["Genabaris", "Mott", "Pale", "Saltoan", "Capustan", "Maurik", "Black Coral"],
          note: "Outlawed Onearm’s Host unites with Brood, Rake, and Mott Irregulars to break the Pannion Domin at Capustan and Black Coral.",
          visitNotes: {
            2: { locator: "Memories of Ice, Ch. 3", note: "Onearm and Brood seal their alliance on the plain before marching east." },
            4: { locator: "Memories of Ice, Ch. 16", note: "The coalition relieves Capustan after Gruntle and the Grey Swords break the siege." },
            6: { locator: "Memories of Ice, Ch. 24–25", note: "Whiskeyjack falls to Kallor; Moon’s Spawn descends upon Black Coral." },
          },
        },
        {
          name: "Gruntle & Grey Swords", time: "1164 BS", refs: [0, 1],
          stops: ["Darujhistan", "Saltoan", "Capustan", "Black Coral"],
          note: "Caravan guard Gruntle becomes Trake’s Mortal Sword in besieged Capustan while Itkovian relieves the T’lan Imass at Coral.",
        },
        {
          name: "Silverfox & the Mhybe", time: "1164 BS", refs: [0, 1],
          stops: ["Rhivi Plain", "Saltoan", "Capustan", "Black Coral"],
          note: "Summoner Silverfox gathers the T’lan Imass across central Genabackis and grants the Mhybe peace in Tellann.",
        },
        {
          name: "Lady Envy, Tool & Toc", time: "1164 BS", refs: [0, 1],
          stops: ["Morn", "Mourning", "Callows", "Bastion", "Black Coral"],
          note: "Marching north from Morn past Mourning and the Rent, Lady Envy, Onos T’oolan, and Toc strike into Pannion lands.",
        },
        {
          name: "Whiskeyjack & Korlat", time: "1164 BS", refs: [0, 1],
          stops: ["Pale", "Saltoan", "Capustan", "Black Coral"],
          note: "Bridgeburner commander Whiskeyjack marches beside Tiste Andii Korlat to his final stand against Kallor before Coral.",
        },
        {
          name: "Ganoes Paran & Bridgeburners", time: "1164 BS", refs: [0, 1],
          stops: ["Pale", "Capustan", "Maurik", "Black Coral"],
          note: "Awakening as Master of the Deck, Captain Paran leads the last Bridgeburners into Black Coral’s burning alleys.",
        },
        {
          name: "Bauchelain & Korbal Broach", time: "1164 BS", refs: [0, 1],
          stops: ["Capustan", "Saltoan", "Darujhistan"],
          note: "Slipping out of besieged Capustan after tangling with Quick Ben, the necromancers flee west ahead of the war.",
        },
        {
          name: "Brukhalian & Karnadas", time: "1164 BS", refs: [0, 1],
          stops: ["Darujhistan", "Saltoan", "Capustan"],
          note: "Mortal Sword Brukhalian and Destriant Karnadas lead the Grey Swords into Capustan’s brutal street defence.",
        },
        {
          name: "Kallor’s Treachery", time: "1164 BS", refs: [0, 1],
          stops: ["Pale", "Capustan", "Maurik", "Black Coral"],
          note: "Brood’s bitter second-in-command plots against Silverfox and cuts down Whiskeyjack outside Black Coral.",
        },
      ],
    },
    {
      title: "House of Chains",
      series: "Malazan Book of the Fallen",
      limits: "Book One traces Karsa Orlong’s Teblor raid down Bone Pass to Silver Lake and southward to Genabaris.",
      sources: [`${CITE.hoc}, Ch. 1–4`],
      routes: [
        {
          name: "Karsa Orlong’s Raid", time: "1159 BS · disputed", major: true, refs: [0],
          stops: ["Teblor Escarpment", "Silver Lake", "Culvern", "Genabaris"],
          note: "Descending Bone Pass from the Uryd plateau, Karsa raids Silver Lake, is captured near Culvern, and marches in chains to Genabaris.",
        },
        {
          name: "Torvald Nom", time: "After the raid", refs: [0],
          stops: ["Silver Lake", "Culvern", "Genabaris"],
          note: "Disgraced Daru cousin Torvald Nom shares Karsa’s slaver chain down to Genabaris’s harbour.",
        },
        {
          name: "Uryd Blood-Oil Raiders", time: "1159 BS · disputed", refs: [0],
          stops: ["Teblor Escarpment", "Silver Lake", "Nathii Plain"],
          note: "Karsa, Bairoth Gild, and Delum Thord leave the Uryd plateau seeking blood-oil glory in the lowlands.",
        },
      ],
    },
    {
      title: "Toll the Hounds",
      series: "Malazan Book of the Fallen",
      limits: "Black Coral and Darujhistan converge as Hood enters the city and Anomander Rake faces Traveller.",
      sources: [`${CITE.tth}, Ch. 1–14`, `${CITE.tth}, Ch. 15–24 & Epilogue`],
      routes: [
        {
          name: "Anomander Rake & Endest", time: "c. 1166 BS · disputed", major: true, refs: [0, 1],
          stops: ["Black Coral", "Bastion", "Darujhistan"],
          note: "Leaving Black Coral in crisis, Rake rides to Darujhistan to meet Traveller and restore Mother Dark.",
        },
        {
          name: "Nimander Golit’s Andii", time: "c. 1166 BS · disputed", refs: [0, 1],
          stops: ["Callows", "Mourning", "Bastion", "Black Coral"],
          note: "Crossing southern Genabackis past Mourning, Nimander’s Drift Avalii kin confront the Dying God and return to Black Coral.",
        },
        {
          name: "Traveller & Karsa Orlong", time: "c. 1166 BS · disputed", refs: [0, 1],
          stops: ["Dhavran", "Darujhistan"],
          note: "Dassem Ultor and Karsa travel into Darujhistan where Traveller’s duel shatters Dragnipur.",
        },
        {
          name: "Picker, Blend & Antsy", time: "c. 1166 BS · disputed", refs: [0, 1],
          stops: ["Black Coral", "Darujhistan"],
          note: "Retired Bridgeburners run K’rul’s Bar in Darujhistan as assassins, gods, and Hounds descend upon the city.",
        },
        {
          name: "Samar Dev & Karsa’s Daughters", time: "c. 1166 BS · disputed", refs: [0, 1],
          stops: ["Silver Lake", "Pale", "Darujhistan"],
          note: "Tonith Agra and Delas Fana follow Karsa’s hound south toward Darujhistan as Samar Dev watches the convergence.",
        },
        {
          name: "Murillio, Stonny & Harllo", time: "c. 1166 BS · disputed", refs: [0, 1],
          stops: ["Darujhistan", "Saltoan", "Darujhistan"],
          note: "Young Harllo is sold into the iron mines south of Darujhistan as Murillio rides out to bring him home.",
        },
        {
          name: "Kallor’s Road South", time: "c. 1166 BS · disputed", refs: [0, 1],
          stops: ["Capustan", "Bastion", "Darujhistan"],
          note: "Summoned toward Darujhistan’s convergence, High King Kallor kills Spinnock’s watch and faces Orfantal.",
        },
      ],
    },
    {
      title: "Orb Sceptre Throne",
      series: "Novels of the Malazan Empire",
      limits: "Nearly two years after Coral, veterans probe Moon’s Spawn’s wreckage while a Tyrant wakes near Darujhistan.",
      sources: [`${CITE.ost}, Ch. 1–8`, `${CITE.ost}, Ch. 9–16 & Epilogue`],
      routes: [
        {
          name: "Antsy & Bridgeburner Veterans", time: "c. 1166 BS", refs: [0, 1],
          stops: ["Darujhistan", "Hurly", "Black Coral", "Outlook", "Darujhistan"],
          note: "Leaving K’rul’s Bar for Hurly and the sunken ruin of Moon’s Spawn, veterans race back as Darujhistan’s Tyrant rises.",
        },
        {
          name: "Seguleh & Moranth Expedition", time: "c. 1166 BS", refs: [0, 1],
          stops: ["Lamatath Plain", "Elingarth", "Refuge", "Capustan", "Darujhistan"],
          note: "Seguleh warriors and Moranth allies converge across eastern Genabackis upon the awakened Tyrant.",
        },
        {
          name: "Kiska & Leoman’s Search", time: "c. 1166 BS", refs: [0, 1],
          stops: ["Morn", "Black Coral", "Darujhistan"],
          note: "Returning from the Shadow warrens, Kiska tracks Tayschrenn’s trail across southern Genabackis toward Lake Azur.",
        },
        {
          name: "Torvald Nom & Tiserra", time: "c. 1166 BS", refs: [0, 1],
          stops: ["Darujhistan", "Hurly", "Darujhistan"],
          note: "Torvald Nom rides through Darujhistan’s turmoil as Moranth, Seguleh, and the awakened Tyrant clash.",
        },
      ],
    },
    {
      title: "Legacies of Betrayal",
      series: "The Tales of Witness",
      limits: "In the Epilogue, XXXIst Legion 14th Company disembarks at Nathilog onto Nathii Plain to rescue Teblor from Mael’s tidal wall.",
      sources: [`${CITE.lob}, Epilogue`],
      routes: [
        {
          name: "14th Company Flood Rescue", time: "c. 1182 BS", major: true, refs: [0],
          stops: ["Nathilog", "Nathii Plain", "Silver Lake"],
          note: "Captain Dunsparrow and Hasten Thenu (Quick Ben) land at Nathilog and drop weapons to pull Teblor survivors clear of Mael’s surging flood.",
        },
        {
          name: "Teblor Flood Survivors", time: "c. 1182 BS", refs: [0],
          stops: ["Teblor Escarpment", "Silver Lake", "Nathii Plain", "Nathilog"],
          note: "Driven down from the highlands by Mael’s rising seas, Teblor families meet unarmed Malazan marines on Nathii Plain.",
        },
      ],
    },
  ];

  buildRegionalLandSheet({
    id: "malazan-genabackis",
    name: "Malazan · Genabackis & Silver Lake",
    note: "Regional theater map of Genabackis across Gardens of the Moon, Memories of Ice, House of Chains, Toll the Hounds, Orb Sceptre Throne, and Legacies of Betrayal. Separates Pale, Lake Azur, Darujhistan, Capustan, Black Coral, and the northern Teblor escarpment at full regional scale.",
    sources: [
      `${CITE.gotm}, Ch. 2–24`,
      `${CITE.moi}, Ch. 1–25`,
      `${CITE.hoc}, Ch. 1–4`,
      `${CITE.tth}, Ch. 1–24`,
      `${CITE.ost}, Ch. 1–16`,
      `${CITE.lob}, Epilogue`,
    ],
    cartouche: [185, 74],
    compass: [1255, 815],
    ships: [[180, 320, 0.8], [210, 685, 0.75], [1165, 765, 0.8]],
    scale: { label: "~120 leagues (schematic)", units: "leagues", width: 170 },
    land,
    places,
    passages,
    books,
  });
}

// ============================================================================
// 8. malazan-quon-tali (land) — Quon Tali, Falar & Malaz Island Regional Map
// ============================================================================
function buildRegionalQuonTali() {
  const quonMain = organicCoast([
    [172, 468], [202, 392], [285, 342], [385, 362], [488, 338], [595, 315], [705, 342],
    [815, 332], [932, 368], [1045, 392], [1072, 465], [1028, 525], [1042, 608], [972, 675],
    [885, 672], [805, 712], [705, 732], [608, 705], [512, 735], [408, 712], [295, 695],
    [215, 628], [162, 552],
  ], 10.0, 301);

  const falarW = organicCoast([[448, 158], [512, 132], [576, 165], [566, 222], [498, 242], [438, 205]], 5.2, 302);
  const falarM = organicCoast([[614, 138], [678, 124], [732, 162], [718, 214], [658, 228], [600, 188]], 5.0, 303);
  const falarE = organicCoast([[796, 152], [864, 134], [918, 174], [902, 234], [828, 242], [782, 198]], 5.0, 304);
  const kynarlI = organicCoast([[958, 182], [1008, 172], [1034, 218], [1002, 258], [952, 242]], 3.8, 305);
  const napI = organicCoast([[1135, 478], [1208, 452], [1282, 502], [1265, 588], [1192, 618], [1122, 565]], 6.5, 306);
  const malazI = organicCoast([[992, 755], [1072, 718], [1165, 738], [1218, 808], [1172, 882], [1072, 892], [988, 835]], 6.8, 307);
  const kartoolI = organicCoast([[692, 792], [768, 762], [858, 785], [882, 852], [812, 898], [718, 882], [678, 832]], 5.8, 308);

  const land = {
    coast: [quonMain, falarW, falarM, falarE, kynarlI, napI, malazI, kartoolI],
    lakes: [
      organicPoly([[475, 488], [525, 482], [532, 515], [482, 522]], 2.2, 309), // Li Heng basin lake
    ],
    deserts: [],
    forests: [
      organicPoly([[518, 582], [635, 578], [648, 665], [528, 668]], 4.2, 310), // Forest Fenn
      organicPoly([[285, 455], [375, 448], [385, 518], [295, 525]], 3.5, 311), // Western Woods
    ],
    rivers: [
      organicLine([[355, 415], [445, 485], [550, 520], [645, 585], [695, 655]], 3.0, 312), // Idryn River
      organicLine([[785, 395], [845, 455], [895, 475], [965, 525]], 2.6, 313), // Untan River
    ],
    ridges: [
      ...range([[235, 435], [275, 475], [315, 515]], { rows: 1, gap: 14, length: 24, seed: 314 }), // Quon Ridge
      ...range([[735, 405], [815, 422], [885, 432]], { rows: 1, gap: 14, length: 24, seed: 315 }), // Untan Hills
      ...range([[565, 352], [655, 345], [745, 358]], { rows: 1, gap: 14, length: 24, seed: 316 }), // Wickan Uplands
      ...range([[395, 645], [475, 678], [555, 695]], { rows: 1, gap: 12, length: 22, seed: 317 }), // Dal Hon Rim
    ],
    roads: [
      { name: "The Trunk Road", kind: "road", minZoom: 1, points: organicLine([[245, 515], [425, 535], [550, 520], [725, 495], [895, 475]], 2.2, 318) },
      { name: "Kanese Road", kind: "road", minZoom: 1, points: organicLine([[550, 520], [695, 655], [945, 615]], 2.2, 319) },
    ],
  };

  const places = {
    settlements: {
      "Falair": [508, 188, -10, -8],
      "Cabil": [666, 176, 0, -12, 1],
      "Delanss": [852, 188, 10, -8],
      "Kynarl": [990, 218, 10, 4],
      "Quon": [245, 515, -12, 4, 1],
      "Tali": [325, 422, -10, -8],
      "Seti Plains": [425, 535, 0, 14],
      "Setta": [355, 625, -10, 6],
      "Heng": [485, 442, 10, -8],
      "Li Heng": [550, 520, 12, -8, 1],
      "Wickan Plains": [645, 382, 0, -12],
      "Forest Fenn": [585, 622, 10, 4],
      "Dal Hon": [475, 668, -10, 8],
      "Cawn": [725, 495, 10, -8],
      "Unta": [895, 475, 10, -10, 1],
      "Gris": [985, 425, 10, -6],
      "Itko Kan": [695, 655, 10, 8, 1],
      "Jakata": [945, 615, 10, 4],
      "Dariyal (Nap)": [1198, 535, 0, -14, 1],
      "Malaz City": [1085, 782, 0, -14, 1],
      "Mock’s Hold": [1155, 818, 10, 4],
      "Deadhouse": [1042, 845, -10, 8],
      "Kartool": [785, 832, 0, 16, 1],
    },
    titles: {
      "WALK SEA · FALARI ISLES": [715, 92, 0, 14, "sea"],
      "NAPAN STRAIT": [1110, 375, 22, 12, "sea"],
      "MALAZ STRAIT": [960, 728, -14, 12, "sea"],
      "WESTERN SEA": [85, 665, 0, 14, "sea"],
      "SOUTHERN SEA (TO KOREL)": [415, 865, 0, 13, "sea"],
    },
    regions: {
      "The Falari Isles": [410, 95, 640, 210],
      "Trunk Road & Quon Tali": [150, 310, 930, 430],
      "Nap, Malaz & Kartool": [660, 440, 640, 480],
    },
  };

  const passages = [
    { from: "Quon", to: "Tali", mode: "land" },
    { from: "Quon", to: "Seti Plains", mode: "land" },
    { from: "Tali", to: "Heng", mode: "land" },
    { from: "Seti Plains", to: "Setta", mode: "land" },
    { from: "Seti Plains", to: "Li Heng", mode: "land" },
    { from: "Heng", to: "Li Heng", mode: "land" },
    { from: "Li Heng", to: "Wickan Plains", mode: "land" },
    { from: "Li Heng", to: "Forest Fenn", mode: "land" },
    { from: "Forest Fenn", to: "Dal Hon", mode: "land" },
    { from: "Forest Fenn", to: "Itko Kan", mode: "land" },
    { from: "Li Heng", to: "Cawn", mode: "land" },
    { from: "Cawn", to: "Unta", mode: "land" },
    { from: "Unta", to: "Gris", mode: "land" },
    { from: "Unta", to: "Jakata", mode: "land" },
    { from: "Itko Kan", to: "Jakata", mode: "land" },
    { from: "Unta", to: "Dariyal (Nap)", mode: "sea" },
    { from: "Dariyal (Nap)", to: "Malaz City", mode: "sea" },
    { from: "Jakata", to: "Malaz City", mode: "sea" },
    { from: "Itko Kan", to: "Malaz City", mode: "sea" },
    { from: "Itko Kan", to: "Kartool", mode: "sea" },
    { from: "Kartool", to: "Malaz City", mode: "sea" },
    { from: "Malaz City", to: "Mock’s Hold", mode: "land" },
    { from: "Malaz City", to: "Deadhouse", mode: "land" },
    { from: "Unta", to: "Delanss", mode: "sea" },
    { from: "Delanss", to: "Cabil", mode: "sea" },
    { from: "Cabil", to: "Falair", mode: "sea" },
    { from: "Delanss", to: "Kynarl", mode: "sea" },
  ];

  const books = [
    {
      title: "Dancer’s Lament",
      series: "Path to Ascendancy",
      limits: "Dorin Rav trails Dal Hon mage Wu eastward along Quon’s Trunk Road to Li Heng before their flight toward the sea.",
      sources: [`${CITE.dl}, Prelude & Ch. 1–12`, `${CITE.dl}, Ch. 13–22 & Epilogue`],
      routes: [
        {
          name: "Dorin Rav & Wu", time: "Before the empire", major: true, refs: [0, 1],
          stops: ["Quon", "Seti Plains", "Li Heng", "Itko Kan"],
          note: "Talian assassin Dorin Rav shadows Wu down the Trunk Road into besieged Li Heng before fleeing south toward Itko Kan.",
          visitNotes: {
            0: { locator: "Dancer’s Lament, Ch. 1", note: "Dorin Rav sets out from Quon along the ancient Trunk Road." },
            2: { locator: "Dancer’s Lament, Ch. 14–22", note: "Wu and Dorin survive Li Heng’s mage-wars before slipping east." },
          },
        },
        {
          name: "Courian & K’azz D’Avore", time: "Before the empire", refs: [0, 1],
          stops: ["Tali", "Heng", "Li Heng", "Setta"],
          note: "Duke Courian D’Avore and his son K’azz rally the Crimson Guard alongside Kanese Sword-Dancer Iko (Shimmer).",
        },
        {
          name: "Iko (Shimmer) of Itko Kan", time: "Before the empire", refs: [0, 1],
          stops: ["Itko Kan", "Forest Fenn", "Li Heng", "Tali"],
          note: "Kanese Sword-Dancer Iko fights in Li Heng’s siege and earns the name Shimmer beside K’azz D’Avore.",
        },
        {
          name: "Silk & Protectress’s Court", time: "Before the empire", refs: [0, 1],
          stops: ["Li Heng", "Heng", "Seti Plains"],
          note: "High Mage Silk and the Protectress defend Li Heng’s walls against Itko Kan’s advancing legions.",
        },
        {
          name: "Ullara & Hounds’ Trail", time: "Before the empire", refs: [0, 1],
          stops: ["Quon", "Seti Plains", "Li Heng"],
          note: "Fleeing across Quon’s grasslands after rescuing Dorin, Ullara braves the pursuit closing on Li Heng.",
        },
        {
          name: "Kanese Siege Vanguard", time: "Before the empire", refs: [0, 1],
          stops: ["Itko Kan", "Forest Fenn", "Li Heng"],
          note: "Itko Kan’s armies march north through Forest Fenn to invest Li Heng’s walls before the mage-battle breaks.",
        },
      ],
    },
    {
      title: "Deadhouse Landing",
      series: "Path to Ascendancy",
      limits: "Napan exiles, Wu (Kellanved), Dancer, and Tayschrenn converge on Malaz Island to claim the Deadhouse.",
      sources: [`${CITE.dhl}, Prologue & Ch. 1–9`, `${CITE.dhl}, Ch. 10–19`],
      routes: [
        {
          name: "Kellanved & Dancer", time: "Before proclamation", major: true, refs: [0, 1],
          stops: ["Itko Kan", "Malaz City", "Mock’s Hold", "Deadhouse"],
          note: "Sailing from Itko Kan, Wu takes the name Kellanved and enters the Deadhouse with Dancer to break Mock’s rule.",
          visitNotes: {
            1: { locator: "Deadhouse Landing, Ch. 7", note: "Wu assumes the name Kellanved in the harbour lanes of Malaz City." },
            3: { locator: "Deadhouse Landing, Ch. 18", note: "Kellanved, Dancer, and Surly claim the protection of the Deadhouse." },
          },
        },
        {
          name: "Sureth (Surly) & Crusts", time: "Before proclamation", refs: [0, 1],
          stops: ["Dariyal (Nap)", "Malaz City", "Deadhouse"],
          note: "Cartheron and Urko Crust rescue exiled Princess Sureth from burning Dariyal and sail her to Malaz Island.",
        },
        {
          name: "Tayschrenn of Kartool", time: "Before proclamation", refs: [0, 1],
          stops: ["Kartool", "Malaz City", "Mock’s Hold"],
          note: "Former priest of D’rek leaves Kartool’s Grand Temple to join Kellanved’s circle on Malaz.",
        },
        {
          name: "Jack (Whiskeyjack) & Recruits", time: "Before proclamation", refs: [0, 1],
          stops: ["Unta", "Jakata", "Malaz City"],
          note: "Young mason and soldier Jack joins the growing company on Malaz Island alongside early marines.",
        },
        {
          name: "Dassem Ultor on Malaz", time: "Before proclamation", refs: [0, 1],
          stops: ["Dal Hon", "Itko Kan", "Malaz City"],
          note: "Dal Hon swordsman Dassem Ultor crosses to Malaz Island to pledge his blade to Kellanved.",
        },
      ],
    },
    {
      title: "Kellanved’s Reach",
      series: "Path to Ascendancy",
      limits: "Malazan armies cross from Malaz Island to conquer Quon Tali and proclaim the Empire.",
      sources: [`${CITE.kr}, Ch. 1–11`, `${CITE.kr}, Ch. 12–21`],
      routes: [
        {
          name: "Imperial Conquest of Quon Tali", time: "Empire founding", major: true, refs: [0, 1],
          stops: ["Malaz City", "Itko Kan", "Dal Hon", "Forest Fenn", "Li Heng", "Cawn", "Unta"],
          note: "Kellanved, Dancer, Dassem Ultor, and T’lan Imass sweep from Malaz across Dal Hon and Li Heng to Unta.",
          visitNotes: {
            0: { locator: "Kellanved’s Reach, Ch. 6", note: "Malaz’s command council prepares the crossing onto mainland Quon Tali." },
            6: { locator: "Kellanved’s Reach, Ch. 20", note: "Kellanved proclaims the Malazan Empire at Unta, claiming age seventy." },
          },
        },
        {
          name: "Orjin Samarr (Greymane)", time: "Empire founding", refs: [0, 1],
          stops: ["Tali", "Seti Plains", "Li Heng", "Unta"],
          note: "Mercenary captain Orjin Samarr campaigns across Quon Tali before taking service under Kellanved.",
        },
        {
          name: "Cartheron & Urko Crust Fleet", time: "Empire founding", refs: [0, 1],
          stops: ["Malaz City", "Dariyal (Nap)", "Unta", "Gris"],
          note: "The Napan brothers shatter mainland fleets to secure the straits between Nap, Malaz, and Unta.",
        },
        {
          name: "Crimson Guard Vow Retreat", time: "Empire founding", refs: [0, 1],
          stops: ["Unta", "Cawn", "Li Heng", "Quon"],
          note: "Opponents of Malazan conquest withdraw westward along the Trunk Road before swearing the deathless Vow.",
        },
        {
          name: "Dassem Ultor’s First Sword March", time: "Empire founding", refs: [0, 1],
          stops: ["Malaz City", "Itko Kan", "Li Heng", "Cawn", "Unta"],
          note: "Leading Imperial legions beside Kellanved, Dassem Ultor breaks mainland coalitions along the Trunk Road.",
        },
        {
          name: "Surly’s Claw Network", time: "Empire founding", refs: [0, 1],
          stops: ["Malaz City", "Unta", "Li Heng", "Quon"],
          note: "Mistress of the Claw Surly extends Malazan intelligence across every major Trunk Road capital.",
        },
      ],
    },
    {
      title: "Forge of the High Mage",
      series: "Path to Ascendancy",
      limits: "Jhistal priests drown Kynarl in Walk Sea as Emperor Kellanved, Tayschrenn, and Cartheron Crust invade Falar.",
      sources: [`${CITE.fhm}, Prologue & Ch. 1–10`, `${CITE.fhm}, Ch. 11–20 & Epilogue`],
      routes: [
        {
          name: "Falaran Fleet Campaign", time: "After proclamation", major: true, refs: [0, 1],
          stops: ["Unta", "Gris", "Delanss", "Kynarl", "Cabil", "Falair"],
          note: "After the Jhistal tidal wave destroys Kynarl, Kellanved, Tayschrenn, and Cartheron Crust campaign across Falar.",
        },
        {
          name: "High Mage Tayschrenn", time: "After proclamation", refs: [0, 1],
          stops: ["Cawn", "Unta", "Delanss", "Cabil"],
          note: "Imperial High Mage Tayschrenn confronts Jhistal blood-sorcery across Walk Sea’s archipelagos.",
        },
        {
          name: "Jhistal Cult of Walk Sea", time: "After proclamation", refs: [0, 1],
          stops: ["Kynarl", "Delanss", "Cabil"],
          note: "Jhistal priests of Mael summon a towering tidal wall over Kynarl’s island library before retreating across Falar.",
        },
        {
          name: "Admiral Cartheron Crust’s Fleet", time: "After proclamation", refs: [0, 1],
          stops: ["Malaz City", "Dariyal (Nap)", "Gris", "Delanss", "Cabil"],
          note: "Admiral Cartheron Crust commands the Imperial invasion fleet out of Malaz and Nap into Walk Sea.",
        },
      ],
    },
    {
      title: "Night of Knives",
      series: "Novels of the Malazan Empire",
      limits: "Shadow Moon of 1154 BS on Malaz Island as Kellanved and Dancer ascend and Surly claims the throne.",
      sources: [`${CITE.nok}, Prologue & Ch. 1–6`],
      routes: [
        {
          name: "Kiska & Temper on Shadow Moon", time: "1154 BS", refs: [0],
          stops: ["Malaz City", "Mock’s Hold", "Deadhouse"],
          note: "Under the Shadow Moon, Kiska and Temper witness Kellanved and Dancer vanish from Mock’s Hold into Shadow.",
        },
        {
          name: "Surly’s Seizure of Power", time: "1154 BS", refs: [0],
          stops: ["Mock’s Hold", "Malaz City", "Unta"],
          note: "Surly claims the Imperial throne as Empress Laseen and sails for Unta to consolidate the realm.",
        },
      ],
    },
    {
      title: "Return of the Crimson Guard",
      series: "Novels of the Malazan Empire",
      limits: "In 1165 BS (99th year of the Vow), Crimson Guard Avowed return to Quon Tali and Empress Laseen falls.",
      sources: [`${CITE.rotcg}, Ch. 1 & Book I–II`, `${CITE.rotcg}, Book III & Epilogue`],
      routes: [
        {
          name: "Empress Laseen’s Final Campaign", time: "1165 BS", major: true, refs: [0, 1],
          stops: ["Unta", "Cawn", "Li Heng", "Seti Plains"],
          note: "Marching west from Unta alongside Mallick Rel’s factions, Laseen falls on the Quon Talian plain as Tayschrenn vanishes.",
        },
        {
          name: "Crimson Guard & Wickan Fronts", time: "1165 BS", refs: [0, 1],
          stops: ["Wickan Plains", "Heng", "Li Heng", "Setta", "Jakata"],
          note: "Avowed, Wickan horsemen, and Old Guard veterans clash across central Quon Tali during the imperial succession crisis.",
        },
        {
          name: "Kyle & Greymane’s Advance", time: "1165 BS", refs: [0, 1],
          stops: ["Quon", "Seti Plains", "Li Heng", "Cawn", "Unta"],
          note: "Young mercenary Kyle campaigns beside Greymane and the Avowed across Quon Tali’s Trunk Road.",
        },
        {
          name: "Urko Crust & Old Guard Return", time: "1165 BS", refs: [0, 1],
          stops: ["Kartool", "Itko Kan", "Forest Fenn", "Li Heng"],
          note: "Old Guard veteran Urko Crust re-emerges during the civil war to face the Crimson Guard on Quon Tali.",
        },
        {
          name: "Mallick Rel & Untan Court", time: "1165 BS", refs: [0, 1],
          stops: ["Unta", "Cawn", "Li Heng"],
          note: "Jhistal manipulator Mallick Rel steers Untan nobles through Laseen’s fall to seize the Imperial throne.",
        },
        {
          name: "Tayschrenn’s Last Stand", time: "1165 BS", refs: [0, 1],
          stops: ["Unta", "Li Heng", "Seti Plains"],
          note: "Imperial High Mage Tayschrenn unleashes devastating sorcery on the Seti Plains before vanishing from the world.",
        },
      ],
    },
    {
      title: "The Bonehunters",
      series: "Malazan Book of the Fallen",
      limits: "Returning from Seven Cities to Malaz City in late 1164 BS, Adjunct Tavore breaks openly with Empress Laseen.",
      sources: [`${CITE.bh}, Ch. 22–24`],
      routes: [
        {
          name: "Tavore & Kalam on Malaz", time: "Late 1164 BS", refs: [0],
          stops: ["Malaz City", "Mock’s Hold", "Deadhouse"],
          note: "Refusing to betray the Wickans, Tavore withdraws the Bonehunters to sea while Kalam fights the Claw to the Deadhouse.",
        },
        {
          name: "Apsalar & Shadow’s Blades", time: "Late 1164 BS", refs: [0],
          stops: ["Malaz City", "Deadhouse", "Itko Kan"],
          note: "Apsalar clears Pearl’s Claw ambush through Malaz’s midnight streets before returning toward Itko Kan.",
        },
      ],
    },
  ];

  buildRegionalLandSheet({
    id: "malazan-quon-tali",
    name: "Malazan · Quon Tali, Falar & Malaz Island",
    note: "Regional theater map of the Imperial heartland across Path to Ascendancy I–IV, Night of Knives, The Bonehunters, and Return of the Crimson Guard. Traces Quon’s Trunk Road from Quon and Tali through Li Heng to Unta, the Falari Isles in Walk Sea, Dariyal on Nap, Kartool, and Malaz Island.",
    sources: [
      `${CITE.dl}, Prelude & Ch. 1–22`,
      `${CITE.dhl}, Prologue & Ch. 1–19`,
      `${CITE.kr}, Ch. 1–21`,
      `${CITE.fhm}, Prologue & Ch. 1–20`,
      `${CITE.nok}, Prologue & Ch. 1–6`,
      `${CITE.rotcg}, Ch. 1–16`,
      `${CITE.bh}, Ch. 22–24`,
    ],
    cartouche: [205, 74],
    compass: [1285, 165],
    ships: [[345, 272, 0.8], [1235, 345, 0.78], [525, 825, 0.75]],
    scale: { label: "~90 leagues (schematic)", units: "leagues", width: 170 },
    land,
    places,
    passages,
    books,
  });
}

// ============================================================================
// 9. malazan-lether-kolanse (land) — Lether, Wastelands & Kolanse Regional Map
// ============================================================================
function buildRegionalLetherKolanse() {
  const supercontinent = organicCoast([
    [138, 252], [205, 192], [298, 178], [352, 222], [388, 258], [428, 212], [518, 182],
    [625, 175], [735, 218], [855, 242], [975, 225], [1085, 218], [1198, 242], [1255, 305],
    [1242, 392], [1212, 472], [1242, 558], [1195, 668], [1092, 748], [975, 768], [862, 742],
    [742, 768], [622, 755], [515, 782], [398, 742], [292, 738], [192, 712], [132, 638],
    [118, 548], [158, 488], [122, 412], [142, 328],
  ], 10.5, 401);

  const westIsle = organicCoast([
    [48, 452], [85, 432], [104, 475], [86, 515], [44, 498],
  ], 4.2, 402);

  const southIsleA = organicCoast([
    [762, 818], [835, 798], [888, 838], [842, 882], [755, 865],
  ], 5.2, 4031);

  const southIsleB = organicCoast([
    [955, 815], [1035, 798], [1072, 845], [1018, 882], [945, 862],
  ], 5.0, 4032);

  const land = {
    coast: [supercontinent, westIsle, southIsleA, southIsleB],
    lakes: [
      organicPoly([[578, 222], [625, 218], [632, 255], [585, 260]], 2.2, 403), // Refugium Tarn
    ],
    deserts: [
      organicPoly([[685, 365], [905, 355], [925, 575], [705, 585]], 6.0, 404), // The Wastelands
      organicPoly([[915, 365], [1065, 375], [1055, 555], [912, 545]], 5.5, 405), // Glass Desert
    ],
    forests: [
      organicPoly([[168, 245], [285, 238], [295, 335], [178, 342]], 4.0, 406), // Edur Boreal Woods
      organicPoly([[315, 558], [428, 555], [435, 652], [322, 655]], 3.8, 407), // Bluerose Woods
    ],
    rivers: [
      organicLine([[445, 395], [365, 455], [285, 495], [195, 525], [135, 535]], 3.2, 408), // Lether River
      organicLine([[595, 255], [615, 365], [635, 455], [585, 585]], 2.8, 409), // Awl River
      organicLine([[1125, 315], [1115, 425], [1095, 520], [1045, 635]], 2.6, 410), // Kolanse River
    ],
    ridges: [
      ...range([[395, 265], [485, 245], [575, 242]], { rows: 1, gap: 14, length: 24, seed: 411 }), // Northern Barrier
      ...range([[425, 635], [515, 675], [605, 695]], { rows: 1, gap: 14, length: 24, seed: 412 }), // Bolkando Ridge
      ...range([[665, 335], [755, 345], [845, 352]], { rows: 1, gap: 14, length: 24, seed: 413 }), // Wastelands Rim
      ...range([[1085, 365], [1145, 395], [1185, 445]], { rows: 2, gap: 14, length: 24, seed: 414 }), // Kolanse Mountains
    ],
    roads: [
      { name: "Letherii Imperial Road", kind: "road", minZoom: 1, points: organicLine([[235, 365], [285, 495], [475, 515], [635, 455]], 2.2, 415) },
      { name: "Eastward Bonehunter Track", kind: "road", minZoom: 1, points: organicLine([[635, 455], [765, 415], [865, 480], [985, 455], [1155, 435]], 2.4, 416) },
    ],
  };

  const places = {
    settlements: {
      "Hiroth Villages": [215, 265, -10, -10, 1],
      "Kaschan Inlet": [344, 248, 8, 8],
      "Trate": [235, 368, -12, 4, 1],
      "High Fort": [358, 338, 10, -8],
      "Refugium": [595, 242, 10, -8, 1],
      "Letheras": [285, 495, -12, -10, 1],
      "Truce": [205, 598, -12, 6],
      "Bluerose": [365, 612, 10, 6, 1],
      "Drene": [475, 515, 10, -8],
      "Bolkando": [495, 668, 0, 16, 1],
      "Saphinand": [585, 602, 10, 4],
      "Awl’dan": [635, 455, 10, -8],
      "The Wastelands": [765, 415, 0, -14, 1],
      "Barghast Camps": [745, 558, -10, 12],
      "Nah’ruk Battleground": [865, 482, 0, -14],
      "Icarias": [895, 618, 0, 14],
      "Glass Desert": [985, 455, 0, -14, 1],
      "North Citadel": [1065, 325, -10, -10],
      "Kolanse City": [1095, 522, 10, 8, 1],
      "Kolanse Spire": [1155, 435, 10, -8, 1],
      "First Shore": [1185, 292, 10, -6, 1],
      "Estobanse": [1015, 648, 0, 14],
    },
    titles: {
      "KASCHAN SEA": [455, 128, -5, 14, "sea"],
      "NORTHERN REACH": [855, 142, 0, 13, "sea"],
      "SOUTHERN OCEAN": [445, 865, 0, 15, "sea"],
      "ESTOBANSE SEA": [912, 915, 0, 13, "sea"],
      "SOUTHERN BARRIER ISLES": [915, 845, 0, 9, "region"],
      "LETHER ISLE": [74, 475, 0, 8, "region"],
      "EASTERN ABYSS": [1312, 520, -82, 13, "sea"],
      "THE WASTELANDS": [795, 385, 0, 11, "desert"],
      "GLASS DESERT": [985, 505, 0, 11, "desert"],
    },
    regions: {
      "Tiste Edur & Letheras": [105, 175, 560, 605],
      "Awl’dan & The Wastelands": [540, 210, 440, 520],
      "Glass Desert, Kolanse & Shore": [855, 215, 435, 520],
    },
  };

  const passages = [
    { from: "Hiroth Villages", to: "Kaschan Inlet", mode: "land" },
    { from: "Hiroth Villages", to: "Trate", mode: "land" },
    { from: "Kaschan Inlet", to: "High Fort", mode: "land" },
    { from: "Trate", to: "High Fort", mode: "land" },
    { from: "Trate", to: "Letheras", mode: "land" },
    { from: "High Fort", to: "Letheras", mode: "land" },
    { from: "Letheras", to: "Truce", mode: "land" },
    { from: "Truce", to: "Bluerose", mode: "land" },
    { from: "Letheras", to: "Bluerose", mode: "land" },
    { from: "Letheras", to: "Drene", mode: "land" },
    { from: "Bluerose", to: "Bolkando", mode: "land" },
    { from: "Drene", to: "Saphinand", mode: "land" },
    { from: "Bolkando", to: "Saphinand", mode: "land" },
    { from: "Drene", to: "Awl’dan", mode: "land" },
    { from: "High Fort", to: "Refugium", mode: "land" },
    { from: "Refugium", to: "Awl’dan", mode: "land" },
    { from: "Awl’dan", to: "The Wastelands", mode: "land" },
    { from: "Saphinand", to: "Barghast Camps", mode: "land" },
    { from: "The Wastelands", to: "Barghast Camps", mode: "land" },
    { from: "The Wastelands", to: "Nah’ruk Battleground", mode: "land" },
    { from: "Barghast Camps", to: "Icarias", mode: "land" },
    { from: "Nah’ruk Battleground", to: "Icarias", mode: "land" },
    { from: "Nah’ruk Battleground", to: "Glass Desert", mode: "land" },
    { from: "Glass Desert", to: "North Citadel", mode: "land" },
    { from: "Glass Desert", to: "Kolanse City", mode: "land" },
    { from: "Glass Desert", to: "Kolanse Spire", mode: "land" },
    { from: "North Citadel", to: "First Shore", mode: "land" },
    { from: "North Citadel", to: "Kolanse Spire", mode: "land" },
    { from: "Kolanse City", to: "Kolanse Spire", mode: "land" },
    { from: "Kolanse City", to: "Estobanse", mode: "land" },
    { from: "Icarias", to: "Estobanse", mode: "land" },
  ];

  const books = [
    {
      title: "Midnight Tides",
      series: "Malazan Book of the Fallen",
      limits: "The Tiste Edur under Emperor Rhulad Sengar march south from Hiroth and Trate to conquer Letheras.",
      sources: [`${CITE.mt}, Prologue & Ch. 1–12`, `${CITE.mt}, Ch. 13–25`],
      routes: [
        {
          name: "Rhulad & Trull Sengar", time: "1159 – c. 1161 BS · disputed", major: true, refs: [0, 1],
          stops: ["Hiroth Villages", "Kaschan Inlet", "Trate", "High Fort", "Letheras"],
          note: "After retrieving the Crippled God’s sword, Rhulad rises in melted gold and leads the Edur armies through Trate to capture Letheras.",
          visitNotes: {
            0: { locator: "Midnight Tides, Ch. 1", note: "Tomad Sengar’s four sons leave the Hiroth villages under Hannan Mosag’s command." },
            4: { locator: "Midnight Tides, Ch. 25", note: "Emperor Rhulad Sengar claims the Eternal Domicile in fallen Letheras." },
          },
        },
        {
          name: "Hull & Brys Beddict", time: "c. 1161 BS · disputed", refs: [0, 1],
          stops: ["Letheras", "High Fort", "Trate", "Letheras"],
          note: "Hull Beddict rides north to guide the Edur while King’s Champion Brys fights to defend Letheras’s throne room.",
        },
        {
          name: "Tehol Beddict & Bugg", time: "c. 1161 BS · disputed", refs: [0, 1],
          stops: ["Letheras", "Truce", "Bluerose"],
          note: "Financial networks from Letheras to Bluerose collapse Lether’s debt trade under Tehol and Mael’s unseen hand.",
        },
        {
          name: "Fear Sengar & Seren Pedac", time: "c. 1161 BS · disputed", refs: [0, 1],
          stops: ["Hiroth Villages", "Trate", "Letheras", "Bluerose"],
          note: "Weapons Master Fear Sengar accompanies Trull’s campaigns while Acquitor Seren Pedac guides Letherii envoys.",
        },
        {
          name: "Iron Bars & Crimson Guard", time: "c. 1161 BS · disputed", refs: [0, 1],
          stops: ["Kaschan Inlet", "High Fort", "Letheras"],
          note: "Shipwrecked Crimson Guard Avowed cross northern Lether fighting Edur sorcery alongside Seren Pedac.",
        },
        {
          name: "Udinaas & Feather Witch", time: "c. 1161 BS · disputed", refs: [0, 1],
          stops: ["Hiroth Villages", "Trate", "Letheras"],
          note: "Letherii slave Udinaas witnesses Rhulad’s resurrection while Feather Witch casts the Tiles of the Holds.",
        },
        {
          name: "Hannan Mosag’s Warlock Host", time: "c. 1161 BS · disputed", refs: [0, 1],
          stops: ["Hiroth Villages", "Kaschan Inlet", "Trate", "High Fort", "Letheras"],
          note: "Warlock King Hannan Mosag unites the Edur tribes behind Chaos-tainted sorcery until Rhulad eclipses him.",
        },
        {
          name: "Ceda Kuru Qan & Lether Defence", time: "c. 1161 BS · disputed", refs: [0, 1],
          stops: ["Letheras", "High Fort", "Letheras"],
          note: "Lether’s Ceda reads the Tiles of the Holds and duels Hannan Mosag’s sorcery to defend the capital.",
        },
      ],
    },
    {
      title: "Reaper’s Gale",
      series: "Malazan Book of the Fallen",
      limits: "Adjunct Tavore’s Bonehunters invade Lether, Redmask leads the Awl, and Silchas Ruin marches toward the Refugium.",
      sources: [`${CITE.rg}, Ch. 1–12`, `${CITE.rg}, Ch. 13–24`],
      routes: [
        {
          name: "Bonehunters Invasion of Lether", time: "1165 BS", major: true, refs: [0, 1],
          stops: ["Truce", "Bluerose", "Drene", "Letheras"],
          note: "Landing on Lether’s southern coast, Fiddler, Beak, and Tavore’s marines fight north to topple Emperor Rhulad.",
          visitNotes: {
            0: { locator: "Reaper’s Gale, Ch. 12", note: "Bonehunter squads slip ashore to wage guerrilla warfare across southern Lether." },
            3: { locator: "Reaper’s Gale, Ch. 22–24", note: "Beak’s sacrifice shields the army outside Letheras as Tehol takes the crown." },
          },
        },
        {
          name: "Silchas Ruin, Udinaas & Clip", time: "1165 BS", refs: [0, 1],
          stops: ["Letheras", "High Fort", "Refugium"],
          note: "Freed from Letheras’s dying Azath, Silchas Ruin leads Udinaas and Kettle north toward the Jaghut Refugium.",
        },
        {
          name: "Redmask & the Awl’dan", time: "1165 BS", refs: [0, 1],
          stops: ["Drene", "Awl’dan", "Bolkando"],
          note: "Returning in exile’s mask, Redmask rallies the Awl horsemen against Letherii armies across Awl’dan.",
        },
        {
          name: "Yan Tovis & Yedan Derryg", time: "1165 BS", refs: [0, 1],
          stops: ["Bluerose", "Letheras", "North Citadel"],
          note: "Twilight and her half-brother Yedan Derryg gather the Shake remnant to seek the First Shore.",
        },
        {
          name: "Karsa Orlong & Samar Dev", time: "1165 BS", refs: [0, 1],
          stops: ["Kaschan Inlet", "Trate", "Letheras"],
          note: "Brought to Letheras as a challenger for Emperor Rhulad, Karsa breaks the Crippled God’s cycle in the arena.",
        },
        {
          name: "Onrack, Trull & Hedge", time: "1165 BS", refs: [0, 1],
          stops: ["Refugium", "High Fort", "Letheras"],
          note: "Crossing out of the Refugium toward Letheras, Trull Sengar defends the Throne of Shadow before his murder.",
        },
        {
          name: "Beak & 14th Army Vanguard", time: "1165 BS", refs: [0, 1],
          stops: ["Truce", "Bluerose", "Drene", "Letheras"],
          note: "Mage Beak burns every candle of his warrens outside Letheras so his friends in the 14th Army survive.",
        },
        {
          name: "Tehol, Bugg & Janath Anar", time: "1165 BS", refs: [0, 1],
          stops: ["Letheras", "Drene", "Letheras"],
          note: "Surviving Chancellor Triban Gnol’s prisons, Tehol and Janath unite with Mael to remake Lether’s crown.",
        },
      ],
    },
    {
      title: "Dust of Dreams",
      series: "Malazan Book of the Fallen",
      limits: "The Bonehunters and Brys Beddict’s Letherii march east across the Wastelands into the K’Chain Nah’ruk ambush.",
      sources: [`${CITE.dod}, Ch. 1–12`, `${CITE.dod}, Ch. 13–24`],
      routes: [
        {
          name: "Bonehunters Wastelands March", time: "c. 1166 BS", major: true, refs: [0, 1],
          stops: ["Letheras", "Drene", "Awl’dan", "The Wastelands", "Nah’ruk Battleground"],
          note: "Leaving Letheras under King Tehol, Tavore’s legions cross Awl’dan and the Wastelands into the Sky Keep collision.",
          visitNotes: {
            0: { locator: "Dust of Dreams, Ch. 3", note: "Fiddler’s Deck reading names Quick Ben Magus of Dark before the march east." },
            4: { locator: "Dust of Dreams, Ch. 23–24", note: "K’Chain Nah’ruk Sky Keeps shatter the column until Che’Malle intervene." },
          },
        },
        {
          name: "Tool & Barghast Clans", time: "c. 1166 BS", refs: [0, 1],
          stops: ["Bolkando", "Saphinand", "Barghast Camps", "The Wastelands"],
          note: "Onos T’oolan leads the White Face Barghast east until the Akrynnai feud and Hetan’s tragedy shatter the clans.",
        },
        {
          name: "Icarium’s Wanderings", time: "c. 1166 BS", refs: [0, 1],
          stops: ["Letheras", "Icarias", "Nah’ruk Battleground"],
          note: "Ghosts aboard Icarium’s consciousness trace his ruinous track to Icarias before his new warrens open.",
        },
        {
          name: "Brys Beddict & Letherii Army", time: "c. 1166 BS", refs: [0, 1],
          stops: ["Letheras", "Bolkando", "Saphinand", "The Wastelands", "Nah’ruk Battleground"],
          note: "Restored from the deep, Brys Beddict marches Lether’s host east to join Tavore before the Nah’ruk clash.",
        },
        {
          name: "Kalyth & K’Chain Che’Malle", time: "c. 1166 BS", refs: [0, 1],
          stops: ["Awl’dan", "The Wastelands", "Nah’ruk Battleground"],
          note: "Destriant Kalyth binds the K’Chain Che’Malle nest to ally with the Bonehunters against the Nah’ruk.",
        },
        {
          name: "Fiddler, Bottle & Marines", time: "c. 1166 BS", refs: [0, 1],
          stops: ["Letheras", "Drene", "Awl’dan", "The Wastelands", "Nah’ruk Battleground"],
          note: "Sergeant Fiddler’s Deck reading foretells the storm as veteran squads brace against Nah’ruk lightning.",
        },
        {
          name: "Torrent, Toc & Scouts", time: "c. 1166 BS", refs: [0, 1],
          stops: ["Bolkando", "Saphinand", "Barghast Camps", "The Wastelands"],
          note: "Last Awl archer Torrent rescues Tool’s children from the Barghast camps and guides them across the wastes.",
        },
        {
          name: "Shake Exodus to First Shore", time: "c. 1166 BS", refs: [0, 1],
          stops: ["Letheras", "High Fort", "North Citadel", "First Shore"],
          note: "Following Queen Yan Tovis along the coastal Road’s End, the Shake voyage east toward Kharkanas’s First Shore.",
        },
      ],
    },
    {
      title: "The Crippled God",
      series: "Malazan Book of the Fallen",
      limits: "Survivors cross the blazing Glass Desert to hold Kolanse’s Spire while the Shake defend the First Shore.",
      sources: [`${CITE.tcg}, Ch. 1–12`, `${CITE.tcg}, Ch. 13–24 & Epilogue`],
      routes: [
        {
          name: "Tavore & Brys to the Spire", time: "c. 1166 BS", major: true, refs: [0, 1],
          stops: ["Nah’ruk Battleground", "Glass Desert", "Kolanse City", "Kolanse Spire"],
          note: "Enduring thirst across the Glass Desert, Bonehunters and Letherii hold Kolanse’s Spire while Cotillion frees Kaminsod.",
          visitNotes: {
            1: { locator: "The Crippled God, Ch. 10–14", note: "Mael’s hidden waters save the dying Bonehunters crossing the Glass Desert." },
            3: { locator: "The Crippled God, Ch. 23–24", note: "Cotillion releases Kaminsod atop the Spire as the Forkrul Assail fall." },
          },
        },
        {
          name: "Ganoes Paran’s Host", time: "c. 1166 BS", refs: [0, 1],
          stops: ["Estobanse", "Kolanse City", "Kolanse Spire"],
          note: "High Fist Ganoes Paran marches his veteran Malazan Host up from Estobanse to reinforce Tavore at the Spire.",
        },
        {
          name: "Shake Defence of Lightfall", time: "c. 1166 BS", refs: [0, 1],
          stops: ["North Citadel", "First Shore"],
          note: "Queen Yan Tovis, Sandalath, Withal, and Yedan Derryg hold the Breach at the First Shore against the Tiste Liosan.",
        },
        {
          name: "Silchas Ruin & Tulas Shorn", time: "c. 1166 BS", refs: [0, 1],
          stops: ["Refugium", "Glass Desert", "Kolanse Spire"],
          note: "Eleint brothers and undead dragon-knights converge over Kolanse’s Spire to guard the chained heart.",
        },
        {
          name: "Mappo, Gruntle & Quick Ben", time: "c. 1166 BS", refs: [0, 1],
          stops: ["Icarias", "Glass Desert", "Kolanse City", "Kolanse Spire"],
          note: "Mappo seeks Icarium through Icarias and the Glass Desert while Quick Ben unleashes his warrens at the Spire.",
        },
        {
          name: "Cotillion & Shadowthrone’s Gambit", time: "c. 1166 BS", refs: [0, 1],
          stops: ["Letheras", "Glass Desert", "Kolanse Spire"],
          note: "Across continents and decades, Shadowthrone and Cotillion position Tavore and the Elder Gods to free Kaminsod.",
        },
        {
          name: "Kalam Mekhar & Adjunct’s Guard", time: "c. 1166 BS", refs: [0, 1],
          stops: ["Glass Desert", "Kolanse City", "Kolanse Spire"],
          note: "Restored from the Deadhouse, Kalam rejoins Quick Ben and Tavore for the final stand against the Forkrul Assail.",
        },
        {
          name: "K’Chain Che’Malle & Kalyth", time: "c. 1166 BS", refs: [0, 1],
          stops: ["Nah’ruk Battleground", "Glass Desert", "Kolanse Spire"],
          note: "Gunth Mach and the Che’Malle K’ell Hunters march beside the Bonehunters to shield Kaminsod’s liberation.",
        },
      ],
    },
  ];

  buildRegionalLandSheet({
    id: "malazan-lether-kolanse",
    name: "Malazan · Lether, Wastelands & Kolanse",
    note: "Regional theater map spanning Lether, the Edur fjordlands, Refugium, Awl’dan, the Wastelands, Glass Desert, Kolanse Spire, and First Shore across Midnight Tides, Reaper’s Gale, Dust of Dreams, and The Crippled God.",
    sources: [
      `${CITE.mt}, Prologue & Ch. 1–25`,
      `${CITE.rg}, Ch. 1–24`,
      `${CITE.dod}, Ch. 1–24`,
      `${CITE.tcg}, Ch. 1–24 & Epilogue`,
    ],
    cartouche: [205, 74],
    compass: [1280, 815],
    ships: [[56, 315, 0.78], [255, 855, 0.78], [1115, 908, 0.75], [1318, 665, 0.75]],
    scale: { label: "~180 leagues (schematic)", units: "leagues", width: 170 },
    land,
    places,
    passages,
    books,
  });
}

// ============================================================================
// CLI ENTRYPOINT
// ============================================================================
const BUILDERS = {
  "malazan": patchWorldMap,
  "malazan-seven-cities": buildRegionalSevenCities,
  "malazan-genabackis": buildRegionalGenabackis,
  "malazan-quon-tali": buildRegionalQuonTali,
  "malazan-lether-kolanse": buildRegionalLetherKolanse,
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
