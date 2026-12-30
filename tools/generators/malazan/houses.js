// Pure visual standard-3 Tier 3 character-relations renderer for `malazan-houses`.
// Reads 100% of entities, forms, relationships, locators, wording, and primary citations
// strictly from `sources/malazan/` via `./common.js`. Zero literary prose lives in code.
"use strict";

const path = require("node:path");
const { round } = require("../../kit/shapes");
const { weigh } = require("../../kit/write");
const { tagSheet } = require("../../kit/source");
const {
  ROOT,
  getGroup,
  getSheet,
  resolveSheetDir,
  writeCompactJSON,
  writeStage,
  curly,
  outBase,
} = require("./common");

const SHEET_ID = "malazan-houses";

// Factions with zero within-scope ties in sources/malazan/entities.json.
const OMIT_ZERO_TIE = new Set(["high-house-life", "high-house-war", "azath"]);

// Five archival houses ordered so index 0 (solid shield device) sits strictly on unfilled
// cards, while every solid anchor card receives a two-tone division (pale, fess, chevron, bend).
const HOUSE_SPECS = [
  { id: "elder-unaligned", color: "#5b7699" },
  { id: "high-houses", color: "#5a3d7a" },
  { id: "imperial-command", color: "#8f2d38" },
  { id: "bridgeburners-bonehunters", color: "#286b82" },
  { id: "chains-crimson-guard", color: "#9c6816" },
];

const BAND_SPECS = [
  { id: "deck-elder", left: 26, right: 1374, top: 70, bottom: 256, kind: "realm", tint: "#5a3d7a" },
  { id: "imperial-command", left: 26, right: 1374, top: 258, bottom: 466, kind: "house", tint: "#8f2d38" },
  { id: "bridgeburners-bonehunters", left: 26, right: 1374, top: 469, bottom: 670, kind: "house", tint: "#286b82" },
  { id: "chains-crimson-guard", left: 26, right: 1374, top: 673, bottom: 880, kind: "house", tint: "#9c6816" },
];

// Layout geometry and prominence for all 44 connected entities.
const NODE_LAYOUT = {
  // Band 1: Row 0 y=120, Row 1 y=217
  silverfox: { at: [96, 120], band: 0, house: "elder-unaligned", size: 12.5 },
  krul: { at: [238, 120], band: 0, house: "elder-unaligned", size: 13 },
  draconus: { at: [392, 120], band: 0, house: "elder-unaligned", size: 13 },
  "mother-dark": { at: [560, 120], band: 0, house: "high-houses", solid: true, size: 14 },
  urusander: { at: [740, 120], band: 0, house: "elder-unaligned", size: 12.5 },
  osserc: { at: [898, 120], band: 0, house: "elder-unaligned", size: 12.5 },
  "high-house-light": { at: [1074, 120], band: 0, house: "high-houses", solid: true, major: true, size: 13 },
  bauchelain: { at: [1282, 120], band: 0, house: "elder-unaligned", size: 12.5 },

  "caladan-brood": { at: [114, 217], band: 0, house: "elder-unaligned", size: 13 },
  "anomander-rake": { at: [286, 217], band: 0, house: "high-houses", solid: true, size: 14 },
  "high-house-dark": { at: [478, 217], band: 0, house: "high-houses", solid: true, major: true, size: 13 },
  "silchas-ruin": { at: [650, 217], band: 0, house: "elder-unaligned", size: 12.5 },
  "high-house-shadow": { at: [828, 217], band: 0, house: "high-houses", solid: true, major: true, size: 13 },
  "high-house-death": { at: [1006, 217], band: 0, house: "high-houses", solid: true, major: true, size: 13 },
  "lord-of-death": { at: [1158, 217], band: 0, house: "high-houses", solid: true, size: 13.5 },
  "korbal-broach": { at: [1304, 217], band: 0, house: "elder-unaligned", size: 12.5 },

  // Band 2: Row 2 y=344, Row 3 y=436
  tayschrenn: { at: [340, 344], band: 1, house: "imperial-command", size: 13 },
  laseen: { at: [554, 344], band: 1, house: "imperial-command", solid: true, size: 14.5 },
  kellanved: { at: [796, 344], band: 1, house: "imperial-command", solid: true, size: 14.5 },
  dancer: { at: [1012, 344], band: 1, house: "imperial-command", solid: true, size: 14.5 },
  "dassem-ultor": { at: [1228, 344], band: 1, house: "imperial-command", solid: true, size: 14 },

  dujek: { at: [138, 436], band: 1, house: "imperial-command", size: 13 },
  mael: { at: [348, 436], band: 1, house: "elder-unaligned", size: 13 },
  "mallick-rel": { at: [484, 436], band: 1, house: "imperial-command", size: 12.5 },
  "korbolo-dom": { at: [690, 436], band: 1, house: "imperial-command", size: 12.5 },
  coltaine: { at: [846, 436], band: 1, house: "imperial-command", size: 13 },

  // Band 3: Row 4 y=546, Row 5 y=638
  whiskeyjack: { at: [176, 546], band: 2, house: "bridgeburners-bonehunters", solid: true, size: 13.5 },
  "quick-ben": { at: [358, 546], band: 2, house: "bridgeburners-bonehunters", solid: true, size: 13.5 },
  tavore: { at: [586, 546], band: 2, house: "bridgeburners-bonehunters", solid: true, size: 14 },
  "ganoes-paran": { at: [792, 546], band: 2, house: "bridgeburners-bonehunters", solid: true, size: 14 },
  sorry: { at: [1012, 546], band: 2, house: "bridgeburners-bonehunters", size: 12.5 },

  fiddler: { at: [224, 638], band: 2, house: "bridgeburners-bonehunters", size: 13 },
  kalam: { at: [426, 638], band: 2, house: "bridgeburners-bonehunters", size: 13 },
  unaligned: { at: [868, 638], band: 2, house: "elder-unaligned", size: 12.5 },
  oponn: { at: [1018, 638], band: 2, house: "elder-unaligned", kind: "god", size: 12.5 },

  // Band 4: Row 6 y=744, Row 7 y=840
  kallor: { at: [184, 744], band: 3, house: "chains-crimson-guard", size: 13 },
  "high-house-of-chains": { at: [646, 744], band: 3, house: "chains-crimson-guard", solid: true, major: true, size: 13.5 },
  skinner: { at: [966, 744], band: 3, house: "chains-crimson-guard", solid: true, size: 13.5 },
  kazz: { at: [1258, 744], band: 3, house: "chains-crimson-guard", solid: true, size: 13.5 },

  "crippled-god": { at: [272, 840], band: 3, house: "chains-crimson-guard", solid: true, size: 14 },
  "karsa-orlong": { at: [524, 840], band: 3, house: "chains-crimson-guard", size: 13 },
  "iron-bars": { at: [822, 840], band: 3, house: "chains-crimson-guard", size: 12.5 },
  shimmer: { at: [1034, 840], band: 3, house: "chains-crimson-guard", solid: true, size: 13.5 },
  greymane: { at: [1258, 840], band: 3, house: "chains-crimson-guard", size: 12.5 },
};

// 61 planar resting edges (100% resting, 100% keyed, 0 crossings, 1 unified component).
const RESTING_EDGES = [
  // Band 1
  { id: "rel-v3-563-silverfox-krul-bond" },
  { id: "rel-v3-332-draconus-krul-alliance" },
  { id: "rel-v29-355-draconus-mother-dark-service" },
  { id: "rel-v29-682-urusander-mother-dark-bond" },
  { id: "rel-v29-716-osserc-urusander-bond" },
  { id: "rel-v7-661-osserc-high-house-light-office" },
  { id: "rel-v3-193-bauchelain-korbal-broach-bond", via: [[1290, 168]] },
  { id: "rel-v18-112-lord-of-death-korbal-broach-enmity" },
  { id: "rel-v3-596-lord-of-death-high-house-death-command" },
  { id: "rel-v29-259-caladan-brood-draconus-oath", via: [[114, 158], [354, 158]] },
  { id: "rel-v28-174-anomander-rake-caladan-brood-oath" },
  { id: "rel-v10-180-anomander-rake-draconus-enmity", via: [[298, 172], [394, 172]] },
  { id: "rel-v3-153-anomander-rake-mother-dark-service", via: [[340, 186], [532, 186]] },
  { id: "rel-v2-79-anomander-rake-high-house-dark-office" },
  { id: "rel-v28-663-silchas-ruin-mother-dark-oath", via: [[650, 178], [590, 178]] },
  { id: "rel-v28-199-silchas-ruin-anomander-rake-bond", via: [[650, 248], [326, 248]] },

  // Band 1 <-> Band 2
  { id: "rel-v3-271-dujek-caladan-brood-enmity", via: [[118, 340], [118, 294]] },
  { id: "rel-v1-107-anomander-rake-tayschrenn-enmity", via: [[280, 296], [340, 296]] },
  { id: "rel-v2-368-kellanved-high-house-shadow-command", via: [[774, 296], [828, 296]] },
  { id: "rel-v1-276-dancer-high-house-shadow-command", via: [[966, 296], [870, 296]] },
  { id: "rel-v1-288-dassem-ultor-high-house-death-office", via: [[1168, 296], [1006, 296]] },
  { id: "rel-v10-338-dassem-ultor-lord-of-death-enmity", via: [[1242, 296], [1182, 296]] },

  // Band 2
  { id: "rel-v27-171-tayschrenn-dujek-bond", via: [[322, 378], [142, 378]] },
  { id: "rel-v3-340-laseen-dujek-command", via: [[500, 394], [182, 394]] },
  { id: "rel-v1-484-tayschrenn-laseen-service" },
  { id: "rel-v1-436-kellanved-laseen-enmity" },
  { id: "rel-v10-332-dancer-kellanved-alliance" },
  { id: "rel-v25-176-dassem-ultor-dancer-service" },
  { id: "rel-v9-483-laseen-mallick-rel-command", via: [[538, 408], [484, 408]] },
  { id: "rel-v2-409-mallick-rel-mael-service" },
  { id: "rel-v4-538-korbolo-dom-laseen-oath", via: [[690, 390], [594, 390]] },
  { id: "rel-v4-218-korbolo-dom-coltaine-enmity" },
  { id: "rel-v2-166-coltaine-kellanved-service", via: [[850, 390], [796, 390]] },

  // Band 2 <-> Band 3
  { id: "rel-v3-346-dujek-whiskeyjack-command", via: [[138, 501], [198, 501]] },
  { id: "rel-v2-388-tavore-laseen-service", via: [[578, 444]] },
  { id: "rel-v7-149-sorry-kellanved-service", via: [[974, 496], [974, 390], [866, 390]] },
  { id: "rel-v1-7-dancer-sorry-possession", via: [[1012, 444]] },

  // Band 3
  { id: "rel-v1-558-whiskeyjack-quick-ben-command" },
  { id: "rel-v7-678-tavore-quick-ben-command" },
  { id: "rel-v1-338-fiddler-whiskeyjack-service", via: [[202, 591], [148, 591]] },
  { id: "rel-v7-399-quick-ben-fiddler-command", via: [[322, 591], [250, 591]] },
  { id: "rel-v2-255-fiddler-kalam-service" },
  { id: "rel-v1-418-kalam-quick-ben-bond", via: [[422, 591], [368, 591]] },
  { id: "rel-v7-527-kalam-tavore-service", via: [[462, 591], [558, 591]] },
  { id: "rel-v13-475-ganoes-paran-tavore-bond" },
  { id: "rel-v7-440-ganoes-paran-unaligned-office", via: [[812, 591], [872, 591]] },
  { id: "rel-v7-876-oponn-unaligned-membership" },

  // Band 1/2/3 <-> Band 4
  { id: "rel-v3-274-caladan-brood-kallor-command", via: [[53.5, 217], [53.5, 744]] },
  { id: "rel-v4-377-ganoes-paran-high-house-of-chains-enmity", via: [[762, 700], [648, 700]] },
  { id: "rel-v9-276-skinner-dassem-ultor-enmity", via: [[996, 706], [1112, 706], [1112, 390], [1228, 390]] },

  // Band 4
  { id: "rel-v3-310-kallor-crippled-god-service", via: [[184, 791], [244, 791]] },
  { id: "rel-v7-530-kallor-high-house-of-chains-office" },
  { id: "rel-v7-258-crippled-god-high-house-of-chains-office", via: [[306, 781], [612, 781]] },
  { id: "rel-v4-238-karsa-orlong-crippled-god-service" },
  { id: "rel-v7-538-karsa-orlong-high-house-of-chains-office", via: [[540, 799], [660, 799]] },
  { id: "rel-v11-453-skinner-high-house-of-chains-command" },
  { id: "rel-v9-53-skinner-kazz-betrayal" },
  { id: "rel-v9-632-skinner-shimmer-command", via: [[956, 791], [1016, 791]] },
  { id: "rel-v16-442-shimmer-kazz-oath", via: [[1066, 791], [1258, 791]] },
  { id: "rel-v16-559-shimmer-iron-bars-command" },
  { id: "rel-v9-355-greymane-shimmer-oath" },
];

const ERA_SPECS = [
  { id: "kharkanas", order: 0, works: new Set(["forge-of-darkness", "fall-of-light"]) },
  { id: "ascendancy", order: 1, works: new Set(["dancers-lament", "deadhouse-landing", "kellanveds-reach", "forge-of-the-high-mage", "night-of-knives"]) },
  { id: "genabackis", order: 2, works: new Set(["gardens-of-the-moon", "deadhouse-gates", "memories-of-ice", "house-of-chains", "midnight-tides", "blood-follows", "lees-of-laughters-end", "crackd-pot-trail"]) },
  { id: "bonehunters", order: 3, works: new Set(["the-bonehunters", "reapers-gale", "return-of-the-crimson-guard"]) },
  { id: "reckoning", order: 4, works: new Set(["toll-the-hounds", "stonewielder", "dust-of-dreams", "the-crippled-god", "orb-sceptre-throne"]) },
  { id: "aftermath", order: 5, works: new Set(["blood-and-bone", "assail", "the-god-is-not-willing", "no-life-forsaken", "legacies-of-betrayal"]) },
];

const PRESET_SPECS = [
  { id: "all-houses", mode: "atlas" },
  { id: "panel-deck", mode: "panel", panelId: "deck-elder" },
  { id: "panel-empire", mode: "panel", panelId: "imperial-command" },
  { id: "panel-armies", mode: "panel", panelId: "bridgeburners-bonehunters" },
  { id: "panel-chains", mode: "panel", panelId: "chains-crimson-guard" },
  { id: "cone-kellanved", mode: "cone", focusId: "kellanved", direction: "both", depth: 2 },
];

const NODE_KIND_MAP = {
  person: "person",
  deity: "god",
  god: "god",
  faction: "lineage",
  pair: "god",
};

const FORM_KIND_MAP = {
  name: "name",
  alias: "alias",
  title: "title",
  office: "title",
  disguise: "disguise",
  mask: "disguise",
  transformation: "transformation",
  state: "transformation",
  "true-form": "transformation",
  incarnation: "incarnation",
  aspect: "incarnation",
  monument: "alias",
  identity: "identity",
};

const TOUR_SPECS = [
  {
    file: "book-01.json",
    work_id: "fall-of-light",
    seriesKey: "series-kharkanas",
    routeId: "kharkanas-oaths",
    major: true,
    tint: "#5a3d7a",
    stops: [
      { entity: "mother-dark", id: "mother-dark-peace", rel: "rel-v29-173-mother-dark-anomander-rake-command" },
      { entity: "draconus", id: "draconus-consort", rel: "rel-v29-355-draconus-mother-dark-service" },
      { entity: "caladan-brood", id: "brood-dracons-keep", rel: "rel-v29-259-caladan-brood-draconus-oath" },
      { entity: "anomander-rake", id: "rake-champion", rel: "rel-v29-171-anomander-rake-mother-dark-service" },
      { entity: "silchas-ruin", id: "silchas-houseblades", rel: "rel-v29-26-silchas-ruin-draconus-betrayal" },
      { entity: "urusander", id: "urusander-petition", rel: "rel-v29-682-urusander-mother-dark-bond" },
      { entity: "osserc", id: "osserc-heir", rel: "rel-v29-716-osserc-urusander-bond" },
    ],
  },
  {
    file: "book-02.json",
    work_id: "deadhouse-landing",
    seriesKey: "series-ascendancy",
    routeId: "malaz-founding",
    major: true,
    tint: "#8f2d38",
    stops: [
      { entity: "kellanved", id: "kellanved-sponsor", rel: "rel-v25-196-kellanved-dancer-patronage" },
      { entity: "dancer", id: "dancer-leaves-surly", rel: "rel-v25-197-dancer-laseen-command" },
      { entity: "laseen", id: "surly-at-smileys", rel: "rel-v25-334-laseen-kellanved-service" },
      { entity: "dassem-ultor", id: "dassem-enters-service", rel: "rel-v25-176-dassem-ultor-dancer-service" },
      { entity: "lord-of-death", id: "hood-mortal-sword", rel: "rel-v25-214-dassem-ultor-lord-of-death-office" },
    ],
  },
  {
    file: "book-03.json",
    work_id: "gardens-of-the-moon",
    seriesKey: "series-fallen",
    routeId: "pale-and-shadow",
    major: true,
    tint: "#8f2d38",
    stops: [
      { entity: "high-house-shadow", id: "shadow-ascended", rel: "rel-v1-276-dancer-high-house-shadow-command" },
      { entity: "dancer", id: "rope-targets-laseen", rel: "rel-v1-273-dancer-laseen-enmity" },
      { entity: "sorry", id: "rope-rides-sorry", rel: "rel-v1-7-dancer-sorry-possession" },
      { entity: "whiskeyjack", id: "ninth-takes-sorry", rel: "rel-v1-146-whiskeyjack-sorry-command" },
      { entity: "tayschrenn", id: "tayschrenn-at-pale", rel: "rel-v1-107-anomander-rake-tayschrenn-enmity" },
      { entity: "anomander-rake", id: "rake-knight-dark", rel: "rel-v1-112-anomander-rake-high-house-dark-membership" },
    ],
  },
  {
    file: "book-04.json",
    work_id: "deadhouse-gates",
    seriesKey: "series-fallen",
    routeId: "seven-cities-rift",
    major: false,
    tint: "#8f2d38",
    stops: [
      { entity: "kellanved", id: "kellanved-shadow-king", rel: "rel-v2-368-kellanved-high-house-shadow-command" },
      { entity: "coltaine", id: "coltaine-old-loyalty", rel: "rel-v2-166-coltaine-kellanved-service" },
      { entity: "kalam", id: "kalam-hunts-laseen", rel: "rel-v2-331-kalam-laseen-enmity" },
      { entity: "laseen", id: "laseen-confesses-usurpation", rel: "rel-v2-19-laseen-dancer-betrayal" },
      { entity: "mallick-rel", id: "mallick-jhistal", rel: "rel-v2-409-mallick-rel-mael-service" },
      { entity: "mael", id: "mael-sea-rites", rel: "rel-v2-409-mallick-rel-mael-service" },
    ],
  },
  {
    file: "book-05.json",
    work_id: "memories-of-ice",
    seriesKey: "series-fallen",
    routeId: "pannion-alliance",
    major: false,
    tint: "#286b82",
    stops: [
      { entity: "dujek", id: "dujek-outlaw-ruse", rel: "rel-v3-340-laseen-dujek-command" },
      { entity: "caladan-brood", id: "brood-twelve-years", rel: "rel-v3-271-dujek-caladan-brood-enmity" },
      { entity: "kallor", id: "kallor-broods-deputy", rel: "rel-v3-274-caladan-brood-kallor-command" },
      { entity: "crippled-god", id: "chained-god-new-house", rel: "rel-v3-314-crippled-god-high-house-of-chains-patronage" },
      { entity: "high-house-of-chains", id: "chains-offers-kingship", rel: "rel-v3-310-kallor-crippled-god-service" },
      { entity: "krul", id: "krul-draconus-curse", rel: "rel-v3-332-draconus-krul-alliance" },
      { entity: "silverfox", id: "silverfox-elder-memories", rel: "rel-v3-563-silverfox-krul-bond" },
    ],
  },
  {
    file: "book-06.json",
    work_id: "house-of-chains",
    seriesKey: "series-fallen",
    routeId: "unaligned-and-chains",
    major: false,
    tint: "#9c6816",
    stops: [
      { entity: "ganoes-paran", id: "paran-opposes-chains", rel: "rel-v4-377-ganoes-paran-high-house-of-chains-enmity" },
      { entity: "unaligned", id: "unaligned-master", rel: "rel-v4-378-ganoes-paran-unaligned-membership" },
      { entity: "karsa-orlong", id: "karsa-rejects-knighthood", rel: "rel-v4-238-karsa-orlong-crippled-god-service" },
      { entity: "high-house-of-chains", id: "chains-sanctioned", rel: "rel-v4-241-crippled-god-high-house-of-chains-membership" },
      { entity: "korbolo-dom", id: "korbolo-oath-broken", rel: "rel-v4-538-korbolo-dom-laseen-oath" },
    ],
  },
  {
    file: "book-07.json",
    work_id: "the-bonehunters",
    seriesKey: "series-fallen",
    routeId: "fourteenth-defiance",
    major: true,
    tint: "#286b82",
    stops: [
      { entity: "tavore", id: "tavore-adjunct-duty", rel: "rel-v2-388-tavore-laseen-service" },
      { entity: "fiddler", id: "fiddler-deck-reading", rel: "rel-v7-405-tavore-fiddler-command" },
      { entity: "quick-ben", id: "quick-ben-adjunct-mage", rel: "rel-v7-677-quick-ben-tavore-service" },
      { entity: "kalam", id: "kalam-mocks-hold", rel: "rel-v7-527-kalam-tavore-service" },
      { entity: "sorry", id: "apsalar-retinue", rel: "rel-v7-153-sorry-tavore-service" },
      { entity: "oponn", id: "oponn-unaligned-deck", rel: "rel-v7-876-oponn-unaligned-membership" },
    ],
  },
  {
    file: "book-08.json",
    work_id: "return-of-the-crimson-guard",
    seriesKey: "series-empire",
    routeId: "crimson-guard-schism",
    major: true,
    tint: "#9c6816",
    stops: [
      { entity: "kazz", id: "kazz-accuses-skinner", rel: "rel-v9-53-skinner-kazz-betrayal" },
      { entity: "shimmer", id: "shimmer-serves-kazz", rel: "rel-v9-437-kazz-shimmer-command" },
      { entity: "greymane", id: "greymane-oath-shimmer", rel: "rel-v9-355-greymane-shimmer-oath" },
      { entity: "skinner", id: "skinner-duels-dassem", rel: "rel-v9-276-skinner-dassem-ultor-enmity" },
      { entity: "dassem-ultor", id: "dassem-former-knight", rel: "rel-v1-284-dassem-ultor-lord-of-death-service" },
      { entity: "mallick-rel", id: "mallick-left-in-unta", rel: "rel-v9-483-laseen-mallick-rel-command" },
    ],
  },
  {
    file: "book-09.json",
    work_id: "assail",
    seriesKey: "series-empire",
    routeId: "assail-oaths",
    major: false,
    tint: "#9c6816",
    stops: [
      { entity: "shimmer", id: "shimmer-oath-unbroken", rel: "rel-v16-442-shimmer-kazz-oath" },
      { entity: "iron-bars", id: "bars-boards-strand", rel: "rel-v16-559-shimmer-iron-bars-command" },
      { entity: "kazz", id: "kazz-cal-brinn-promise", rel: "rel-v16-441-kazz-shimmer-oath" },
      { entity: "skinner", id: "skinner-buried-grave", rel: "rel-v16-443-skinner-kazz-betrayal" },
    ],
  },
  {
    file: "book-10.json",
    work_id: "the-crippled-god",
    seriesKey: "series-fallen",
    routeId: "chains-reckoning",
    major: true,
    tint: "#9c6816",
    stops: [
      { entity: "crippled-god", id: "fallen-one-vs-skinner", rel: "rel-v13-348-crippled-god-skinner-enmity" },
      { entity: "skinner", id: "skinner-king-chains", rel: "rel-v11-453-skinner-high-house-of-chains-command" },
      { entity: "karsa-orlong", id: "karsa-knight-for-a-night", rel: "rel-v4-238-karsa-orlong-crippled-god-service" },
      { entity: "tavore", id: "tavore-marines-kolanse", rel: "rel-v13-439-fiddler-tavore-service" },
      { entity: "ganoes-paran", id: "paran-reunion-kolanse", rel: "rel-v13-475-ganoes-paran-tavore-bond" },
      { entity: "quick-ben", id: "quick-ben-emperors-soldier", rel: "rel-v13-628-quick-ben-kellanved-service" },
    ],
  },
];

function computeEraOrders(group, refs) {
  const works = new Set((refs || []).map((u) => group.unitOf.get(u)?.work_id).filter(Boolean));
  const out = [];
  for (const er of ERA_SPECS) {
    for (const w of works) {
      if (er.works.has(w)) {
        out.push(er.order);
        break;
      }
    }
  }
  return out.length ? out : undefined;
}

function generate(outDir) {
  const group = getGroup();
  const loaded = getSheet(SHEET_ID);
  const sheet = loaded.sheet;
  const W = sheet.wording || {};
  const st = loaded.buildSourceIndex([]);
  const dir = resolveSheetDir(SHEET_ID, outDir);
  const genealogy = require(path.join(ROOT, "atlas/render/genealogy.js"));
  const { auditLinks } = require("../../kit/route-links");
  const { plateCard } = genealogy;

  const need = (bucket, key) => {
    const val = W[bucket] && W[bucket][key];
    if (!val) throw new Error(`${SHEET_ID}: missing wording.${bucket}.${key}`);
    return val;
  };
  const cap = (key) => need("captions", key);

  const relById = new Map((group.entities.relationships || []).map((r) => [r.id, r]));
  const entityById = group.byId.entities;

  const houses = HOUSE_SPECS.map((h) => ({
    id: h.id,
    name: cap(`house:${h.id}`),
    color: h.color,
    note: cap(`house-note:${h.id}`),
  }));

  const bands = BAND_SPECS.map((b) => ({
    ...b,
    label: cap(`band:${b.id}`),
  }));

  // Build 44 connected nodes strictly from sources/malazan/entities.json + sheet.wording.
  const activeIds = sheet.scope.entity_ids.filter((id) => !OMIT_ZERO_TIE.has(id));
  const rawNodes = activeIds.map((id) => {
    const e = entityById.get(id);
    if (!e) throw new Error(`${SHEET_ID}: unknown entity ${id}`);
    const lay = NODE_LAYOUT[id];
    if (!lay) throw new Error(`${SHEET_ID}: missing layout ${id}`);
    const kind = lay.kind || NODE_KIND_MAP[e.kind] || "person";
    const eraOrders = computeEraOrders(group, e.refs);
    const base = {
      id: e.id,
      name: e.name,
      epithet: need("epithets", e.id),
      kind,
      house: lay.house,
      world: e.world || sheet.title,
      major: Boolean(lay.major ?? e.major),
      ...(lay.solid ? { solid: true } : {}),
      size: lay.size,
      ...(e.aliases && e.aliases.length ? { aliases: e.aliases } : {}),
      ...(e.forms && e.forms.length
        ? {
            forms: e.forms.map((f) => ({
              name: f.name,
              kind: FORM_KIND_MAP[f.kind] || "alias",
              certainty: f.certainty || "canonical",
              context: f.context,
              refs: st.refs(f.refs || e.refs),
            })),
          }
        : {}),
      ...(eraOrders ? { eraOrders } : {}),
      generation: lay.band,
      locator: curly(e.locator),
      note: (W.bios && W.bios[e.id]) || e.role_summary,
      refs: st.refs(e.refs),
      at: lay.at,
    };
    const r = plateCard({ ...base, broad: true });
    return { ...base, w: r.w, h: r.h };
  });
  const nodeById = new Map(rawNodes.map((n) => [n.id, n]));

  const errors = [];
  for (const n of rawNodes) {
    const r = plateCard(n);
    const b = bands[n.generation];
    if (r.x < b.left + 4 || r.x + r.w > b.right - 4 || r.y < b.top + 20 || r.y + r.h > b.bottom - 2) {
      errors.push(`overflow ${n.id}`);
    }
  }
  for (let i = 0; i < rawNodes.length; i++) {
    const a = plateCard(rawNodes[i]);
    for (let j = i + 1; j < rawNodes.length; j++) {
      const b = plateCard(rawNodes[j]);
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > -8 && oy > -8) {
        errors.push(`overlap ${rawNodes[i].id} ${rawNodes[j].id}`);
      }
    }
  }

  const edges = RESTING_EDGES.map((spec) => {
    const r = relById.get(spec.id);
    if (!r) throw new Error(`${SHEET_ID}: unknown rel ${spec.id}`);
    if (!nodeById.has(r.from_id) || !nodeById.has(r.to_id)) {
      throw new Error(`${SHEET_ID}: missing endpoint ${spec.id}`);
    }
    return {
      from: r.from_id,
      to: r.to_id,
      kind: r.kind,
      certainty: r.certainty || "canonical",
      layer: r.kind === "possession" ? "overlay" : "structural",
      ...(spec.via ? { via: spec.via } : {}),
      ...(r.label ? { label: r.label } : {}),
      note: r.note,
      locator: curly(r.locator),
      refs: st.refs(r.refs),
    };
  });

  const annotations = [
    {
      at: [1132, 514],
      width: 228,
      kind: "note",
      title: need("captions", "ann-other-houses-title"),
      text: need("captions", "ann-other-houses-text"),
    },
  ];

  const dynEras = ERA_SPECS.map((er) => ({
    id: er.id,
    order: er.order,
    label: cap(`era:${er.id}`),
    dates: cap(`era-date:${er.id}`),
    note: cap(`era-note:${er.id}`),
  }));

  const dynPresets = PRESET_SPECS.map((p) => ({
    ...p,
    label: cap(`preset:${p.id}`),
    note: cap(`preset-note:${p.id}`),
  }));

  const geography = {
    chart: "genealogy",
    subtitle: need("captions", "subtitle"),
    cartouche: [700, 36],
    note: need("captions", "plate-note"),
    sources: st.list.map(curly),
    houses,
    bands,
    nodes: rawNodes,
    unions: [],
    edges,
    annotations,
    dynamic: {
      eras: dynEras,
      lenses: ["all", "political", "ontological"],
      presets: dynPresets,
    },
  };

  // Exact standard-3 geometry, planarity, rule-clearance, and typography verification.
  const geom = genealogy.prepare({ ...geography, standard: 3 });
  const key = genealogy.plateKey(genealogy.activeLegendItems({ ink: true }, { ...geography, standard: 3 }), houses);
  for (const b of bands) {
    if (b.bottom > key.top - 8) errors.push(`key ${b.id}`);
  }
  const lines = geom.edges
    .filter((e) => (e.minZoom ?? 1) <= 1)
    .map((e) => ({
      key: genealogy.figureOf(e).trunk,
      edge: e,
      own: [e.from, e.to],
      name: `${e.from}->${e.to}`,
      pts: e.pts,
    }));
  const boxes = [
    ...geom.nodes.map((n) => ({ id: n.id, name: n.name, x: n._rect.x, y: n._rect.y, w: n._rect.w, h: n._rect.h })),
    ...geom.annotations.map((a) => ({ id: a.title, name: a.title, x: a.at[0], y: a.at[1], w: a.width, h: a.h })),
  ];
  const audit = auditLinks(lines, boxes, (a, b) => !!(a.edge && b.edge && genealogy.oneFigure(a.edge, b.edge)));
  for (const s of audit.overlaps) errors.push(`ovl ${s}`);
  for (const s of audit.pierced) errors.push(`prc ${s}`);
  for (const s of audit.crossings) errors.push(`x ${s}`);
  for (const b of geom.bands) if (!b._title.clear) errors.push(`title ${b.id}`);
  for (const e of genealogy.unsigned(geom)) errors.push(`unsig ${e.from}->${e.to}`);
  for (const e of geom.edges) {
    if ((e.minZoom ?? 1) > 1 || !e._sign) continue;
    for (const b of geom.bands) {
      if (Math.abs(e.mid[1] - (b.top + 9)) < 16) errors.push(`rule ${e.from}->${e.to} ${b.id}`);
    }
  }
  for (const a of geom.annotations) {
    if (a.lines.length > 1 && a.lines.at(-1).trim().split(/\s+/).length < 2) {
      errors.push(`orphan ${a.lines.at(-1)}`);
    }
  }

  // Connected components at zoom 1.
  const adj = new Map(geom.nodes.map((n) => [n.id, new Set()]));
  for (const e of geom.edges.filter((x) => (x.minZoom ?? 1) <= 1)) {
    adj.get(e.from).add(e.to);
    adj.get(e.to).add(e.from);
  }
  const seen = new Set();
  const islands = [];
  for (const n of geom.nodes) {
    if (seen.has(n.id)) continue;
    const comp = [];
    const stack = [n.id];
    seen.add(n.id);
    while (stack.length) {
      const cur = stack.pop();
      comp.push(cur);
      for (const nxt of adj.get(cur)) {
        if (!seen.has(nxt)) {
          seen.add(nxt);
          stack.push(nxt);
        }
      }
    }
    islands.push(comp);
  }
  islands.sort((a, b) => b.length - a.length);

  if (process.env.MALAZAN_HOUSES_DIAG) {
    console.log(`DIAG key.top=${key.top} rows=${key.rows.length} errors=${errors.length} islands=${islands.map((c) => c.length).join("+")}`);
    for (const s of errors) console.log("  ERR:", s);
  } else if (errors.length) {
    throw new Error(`${SHEET_ID}: ${errors.join("; ")}`);
  }

  const places = {
    settlements: {},
    titles: {},
    regions: Object.fromEntries(
      bands.map((b) => [b.label, [b.left, b.top, b.right - b.left, b.bottom - b.top]]),
    ),
  };

  // Build ten volume-scoped guided relation books strictly from sources/malazan/.
  const bookFiles = [];
  const bookDocs = [];
  for (const tour of TOUR_SPECS) {
    const vol = group.byId.volumes.get(tour.work_id);
    if (!vol) throw new Error(`${SHEET_ID}: unknown volume ${tour.work_id}`);
    const bSt = loaded.buildSourceIndex([]);
    const tourName = cap(`tour:${tour.routeId}`);
    const tourNote = cap(`tour-note:${tour.routeId}`);
    const visits = tour.stops.map((step) => {
      const node = nodeById.get(step.entity);
      const rel = relById.get(step.rel);
      if (!node || !rel) throw new Error(`${SHEET_ID}: unknown stop ${step.entity}/${step.rel}`);
      const volRefs = (rel.refs || []).filter((u) => group.unitOf.get(u)?.work_id === tour.work_id);
      const chosenRefs = volRefs.length ? volRefs : rel.refs;
      const loc = chosenRefs
        .map((u) => {
          const unit = group.unitOf.get(u);
          return unit ? `${vol.title}, ${unit.label}` : null;
        })
        .filter(Boolean)
        .join("; ") || rel.locator;
      const visitId = `${tour.routeId}/${step.id}`;
      return {
        id: visitId,
        place: node.name,
        label: cap(`visit-label:${visitId}`),
        locator: curly(loc),
        note: cap(`visit-note:${visitId}`),
        refs: bSt.refs(chosenRefs),
      };
    });
    const routeRefs = [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b);
    const doc = {
      title: vol.title,
      unit: "book",
      series: need("captions", tour.seriesKey),
      limits: tourNote,
      sources: bSt.list.map(curly),
      routes: [
        {
          name: tourName,
          major: tour.major,
          tint: tour.tint,
          note: tourNote,
          refs: routeRefs,
          stops: visits.map((v) => v.place),
          visits,
        },
      ],
    };
    bookFiles.push(tour.file);
    bookDocs.push(doc);
  }

  const mapDoc = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "relations",
    id: sheet.sheet_id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: bookFiles,
  };

  tagSheet(group, SHEET_ID, { geography, places, books: bookDocs });

  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), geography);
  writeCompactJSON(path.join(dir, "places.json"), places);
  for (let i = 0; i < bookFiles.length; i++) {
    writeCompactJSON(path.join(dir, bookFiles[i]), bookDocs[i]);
  }
  writeStage(dir, "live");

  const { bytes, limit } = weigh(path.join(dir, "map.json"));
  const restCount = edges.filter((e) => (e.minZoom ?? 1) <= 1).length;
  console.log(
    `Generated ${SHEET_ID} -> ${dir} (${rawNodes.length} nodes, ${restCount}/${edges.length} resting edges, ${bookFiles.length} books, islands=${islands.map((c) => c.length).join("+")}, ${(bytes / 1024).toFixed(1)}/${(limit / 1024).toFixed(0)} KiB)`,
  );
  return { dir, nodes: rawNodes.length, restingEdges: restCount, totalEdges: edges.length, bytes, limit };
}

if (require.main === module) {
  generate(outBase());
}

module.exports = { generate };
