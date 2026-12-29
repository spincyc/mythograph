// Shared character cast library for Gene Wolfe's 12-volume Solar Cycle.
//
//   person("severian", { state: "journeyman", pose: "walk", x: 300, y: 560, scale: 0.7, flip: false })
//   roundel("patera-silk", { state: "calde", x: 700, y: 120, r: 32, ground: "#1a2430" })
//   spots("patera-silk", { ...same options })   -> { hand, far, eye, crown, belt, shoulder }
//   oreb({ pose: "perched" | "fly", x, y, scale })
//   babbie({ pose: "stand" | "walk" | "sit", x, y, scale })
//   triskele({ pose: "stand" | "walk", x, y, scale })
//   sacredWindow("pas" | "echidna" | "scylla" | "kypris" | "tartaros" | "sphigx" | "outsider", { x, y })
//
// Scale 1 stands ~100 units high for a middling grown person, feet on y = 0, facing right
// (flip: true faces left). Relative heights are true across the cast (e.g., Maytera Mint 0.84,
// Severian 1.07, Baldanders 1.52, Tzadkiel captain 2.0, fairy 0.36).
//
// Every recurring trait cites Wolfe's primary text (Shadow, Claw, Sword, Citadel, Urth;
// Nightside, Lake, Calde, Exodus; OBW, IGJ, RTW). Colours left open by the text are chosen
// for clear value contrast across parchment, relief, and ink styles. Everyone is dressed per
// draw-brief.md, with zero gore and dignified stances.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { PALETTE, f, head } = require("./cast-head");
const { POSES, THINGS, joints, figure } = require("./cast-body");
const { oreb, babbie, triskele, sacredWindow, deityPortrait, DEITIES, crisp } = require("./cast-creatures");
const { group, dist } = K;

const {
  INK, FULIGIN, GOLD, GOLD_LIGHT, GOLD_DARK, SUN, SUN_PALE, CRIMSON, AZURE,
  SEA, SEA_LIGHT, STEEL, STEEL_DARK, BRASS, LEATHER, PARCHMENT, MAINFRAME,
  SKIN_PALE, SKIN_FAIR, SKIN_TAN, SKIN_WEATHER, SKIN_GREEN, SKIN_CHEM, SKIN_GHOST, SKIN_SEA, SKIN_RUDDY,
} = PALETTE;

// Standard shoulder/waist/hip proportions.
const MAN = [23, 16.4, 16.4];
const LEAN = [20.5, 14.4, 14.8];
const BROAD = [28, 20.5, 19.4];
const HUGE = [34, 28, 26];
const WOMAN = [17.8, 12, 16];
const SLIM = [16.2, 11, 14.6];
const TALL_WOMAN = [19.4, 13, 17];

// Canonical entity IDs (matching sources/solar-cycle/entities.json) with states and primary-text traits.
const LOOKS = {
  // ════════════════════════════════════════════════════════════════════════
  // THE BOOK OF THE NEW SUN & THE URTH OF THE NEW SUN
  // ════════════════════════════════════════════════════════════════════════

  // Tall, gaunt pale face with high cheekbones, straight dark hair and dark eyes (Shadow ch. 15; Citadel ch. 37).
  // Dressed cleanly under his fuligin cloak per draw-brief.md.
  severian: {
    s: 1.07, w: LEAN, skin: SKIN_PALE, hair: "#16141a", hairLight: "#464252", style: "lank",
    face: "gaunt", eye: "#18151c", brow: "hard", mouth: "grim", first: "journeyman",
    states: {
      // Fuligin guild cloak, dark dressed tunic, fuligin velvet mask, Terminus Est (Shadow ch. 3, 14; Claw ch. 4).
      journeyman: {
        wear: "tunic", top: FULIGIN, hose: "#181720", boots: "#141218", shoe: "#121016",
        cloak: FULIGIN, clasp: STEEL, belt: LEATHER, hat: "mask", hatTint: FULIGIN,
        scabbard: "#25222b", hold: "terminus",
      },
      // Unmasked lictor on the road to Thrax with sabretache and Terminus Est (Sword ch. 1; Citadel ch. 33).
      lictor: {
        wear: "tunic", top: FULIGIN, hose: "#1e1c26", boots: "#181418", shoe: "#141116",
        cloak: FULIGIN, clasp: STEEL, belt: LEATHER, sabretache: true, scabbard: "#25222b", hold: "terminus",
      },
      // Ceremonial white and gold-trimmed Autarchic robe, battle-scarred and thinned (Citadel ch. 33).
      autarch: {
        wear: "robe", top: "#f2ead8", shadow: "#c8bda6", trim: GOLD, collar: GOLD, hemTint: GOLD,
        belt: GOLD, shoe: "#3e2d20", scar: true, hold: null,
      },
      // Sun-gold robe and solar crown as Apu-Punchau in ancient Stone Town (Urth ch. 26).
      "apu-punchau": {
        wear: "robe", top: "#e3aa38", shadow: "#a4721d", trim: SUN_PALE, collar: SUN_PALE, hemTint: SUN_PALE,
        belt: GOLD_DARK, shoe: "#4a321a", hat: "suncrown", hatTint: GOLD, halo: SUN_PALE, hold: "claw",
      },
      // Rough canvas sailor shirt and trousers aboard Tzadkiel's ship, shaved & trimmed hair (Urth ch. 13).
      sailor: {
        style: "short", scar: true, wear: "tunic", top: "#d5ccb4", shadow: "#a3987d",
        hose: "#5e5a54", shoe: "#2a241f", belt: "#7a6646", low: -29, hold: null,
      },
    },
  },

  // Exultant tall (taller than the torturers), dark curling hair, violet eyes, triangular pale face (Shadow ch. 7, 12; Citadel ch. 3).
  thecla: {
    s: 1.13, w: TALL_WOMAN, woman: true, skin: SKIN_PALE, hair: "#1a1520", hairLight: "#4d405c",
    style: "curls", face: "sharp", eye: "#6b479e", lips: "#a83c48", first: "court",
    states: {
      // Rich Exultant court gown of deep nocturnal blue trimmed with gold (Shadow ch. 7-10).
      court: { wear: "gown", top: "#2c3d68", shadow: "#1a2542", collar: GOLD, belt: GOLD, hemTint: GOLD, wide: 0.7, shoe: "#1c1824", flare: 8 },
      // Plain pale shift in Matachin Tower cell (Shadow ch. 7, 12).
      cell: { wear: "gown", top: "#ded6c4", shadow: "#afa592", belt: "#8a7e6b", shoe: "#3d342c", flare: 5 },
    },
  },

  // Small slender woman, fair blond hair with a water hyacinth, gentle face, blue-grey gown (Shadow ch. 23, 24, 26).
  dorcas: {
    s: 0.90, w: SLIM, woman: true, skin: SKIN_FAIR, hair: "#e0be66", hairLight: "#faea9e",
    style: "waves", face: "soft", eye: "#537898", lips: "#b85555", flower: true,
    wear: "gown", top: "#6f8699", shadow: "#495d6e", collar: "#dde4e8", belt: "#415262", shoe: "#332a24", flare: 6.4,
  },

  // Plain thin waitress with straggling brown hair remade by Dr. Talos into a dazzling false beauty (Shadow ch. 16; Claw ch. 12, 22-23).
  jolenta: {
    s: 0.96, w: WOMAN, woman: true, first: "waitress",
    states: {
      // Thin plain inn waitress with straggling dull brown hair and practical apron (Shadow ch. 16).
      waitress: {
        s: 0.94, w: SLIM, skin: ["#d8be9f", "#ad9074"], hair: "#6b543f", hairLight: "#8f745c",
        style: "straggling", face: "plain", mouth: "calm", lips: "#9a6c60",
        wear: "gown", top: "#8c7a66", shadow: "#625446", apron: "#e5dbc4", belt: "#5e4e3f", shoe: "#382c24", flare: 5,
      },
      // Artificially magnified beauty: radiant golden-auburn waves, bright rosy skin, crimson-gold gown & warm aura (Claw ch. 22-23).
      beauty: {
        s: 1.01, w: [18.4, 11.4, 17], skin: ["#fae0cb", "#d6a98f"], hair: "#d8732a", hairLight: "#ffce66",
        style: "waves", face: "soft", eye: "#4c78a8", lips: "#c93542", aura: "#ffd99a",
        wear: "gown", top: "#b5364a", shadow: "#7a1f30", collar: GOLD_LIGHT, belt: GOLD, hemTint: GOLD_LIGHT,
        wide: 0.65, shoe: "#4a1b24", flare: 8.5,
      },
    },
  },

  // Small brisk showman with fiery red hair, gold teeth, foppish coat & gilt-knobbed ironwood stick (Shadow ch. 15).
  "dr-talos": {
    s: 0.94, w: LEAN, skin: SKIN_FAIR, hair: "#c9401e", hairLight: "#f48842", style: "brisk",
    face: "sharp", nose: "long", goldTeeth: true,
    wear: "coat", top: "#385b4e", shadow: "#233c33", under: "#ece0c0", trim: GOLD, collar: GOLD,
    hose: "#2b2b34", shoe: "#1b181c", belt: LEATHER, hold: "stick",
    stands: { hands: [[18, -56], [-14, -44]], tilt: -4 },
  },

  // Towering giant of ever-growing build, bald heavy head, dark scholar's robes or steel battle plate (Shadow ch. 15; Sword ch. 37).
  baldanders: {
    s: 1.52, w: HUGE, skin: SKIN_TAN, hair: "#5a4d42", style: "bald", face: "heavy",
    brow: "hard", mouth: "grim", headScale: 1.06, first: "robed",
    states: {
      robed: {
        wear: "robe", top: "#3a3542", shadow: "#221f29", cloak: "#4d3e36", clasp: BRASS,
        collar: "#8c7a62", belt: LEATHER, shoe: "#211b18", hold: "staff",
      },
      armored: {
        wear: "armor", top: STEEL_DARK, coat: "#2d323b", hose: "#2a2e36", boots: "#1d1f26", shoe: "#18191f",
        hat: "helm", hatTint: STEEL_DARK, trim: GOLD_DARK, belt: LEATHER, hold: "mace",
      },
    },
  },

  // Half-metal cyborg shipwreck survivor: classical straight nose/forehead, patched coat, metal hand/leg/cheek plate (Claw ch. 1-2).
  jonas: {
    s: 1.00, w: MAN, skin: SKIN_TAN, hair: "#7a6f64", hairLight: "#aba094", style: "shaggy",
    face: "plain", cyborg: true, old: true, mouth: "calm",
    wear: "coat", top: "#5c4d3e", shadow: "#3b3026", patches: true, under: "#bfb39b",
    hose: "#46423e", boots: "#2a221c", shoe: "#241d18", belt: LEATHER,
  },

  // Slim finely chiseled woman with dark black hair, quick poised stance, wide hat & concealed knife (Shadow ch. 15, 18).
  agia: {
    s: 0.91, w: SLIM, woman: true, skin: SKIN_FAIR, hair: "#151218", hairLight: "#443b4d",
    style: "long", face: "sharp", eye: "#1c1518", lips: "#a82d38",
    wear: "gown", top: "#5a2434", shadow: "#391420", hat: "brim", hatTint: "#2d1d26",
    belt: "#24161c", shoe: "#1c1418", low: -8, flare: 6, hold: "knife",
    stands: { hands: [[15, -52], [-12, -52]], tilt: -4 },
  },

  // Shabby mad ex-sailor: gap-toothed, ragged coat, cap pulled down over his eyes, mirror-box (Shadow ch. 35; Claw ch. 4).
  hethor: {
    s: 0.95, w: LEAN, bent: 6, skin: SKIN_PALE, hair: "#6b6156", style: "shaggy", face: "gaunt",
    gapTeeth: true, old: true, hat: "cap", hatTint: "#3c352d",
    wear: "coat", top: "#544c44", shadow: "#36302b", patches: true, hose: "#3e3a34",
    shoe: "#241f1c", belt: "#7a684e", hold: "mirrorbox", holdTurn: 0,
    stands: { hands: [[15, -48], [-19, -54]], tilt: 6 },
  },

  // Androgyne pale face, blue eyes, thin white hair, pale cream & gold court robes (Citadel ch. 24-25).
  "old-autarch": {
    s: 1.00, w: LEAN, skin: SKIN_PALE, hair: "#ece8df", hairLight: "#ffffff", style: "short",
    face: "soft", eye: "#4682b4", mouth: "calm",
    wear: "robe", top: "#efe6d0", shadow: "#c2b69c", trim: GOLD, collar: GOLD, hemTint: GOLD,
    cloak: "#d9ccb0", clasp: GOLD, belt: GOLD, shoe: "#4c3c2a", wide: 0.65,
  },

  // Sole scion of the Atrium of Time: dark curling hair, dark eyes, milk-and-rose skin, white gown (Shadow ch. 5; Citadel ch. 3; Urth ch. 42).
  valeria: {
    s: 0.95, w: WOMAN, woman: true, skin: SKIN_PALE, hair: "#1a151b", hairLight: "#493e4c",
    style: "curls", face: "soft", eye: "#1b1418", lips: "#b44852", first: "atrium",
    states: {
      atrium: { wear: "gown", top: "#f5f1e6", shadow: "#ccc4b4", belt: "#b8ae9a", collar: "#e6decb", shoe: "#5a4f44", flare: 7.4 },
      autarch: { wear: "gown", top: "#f5f1e6", shadow: "#ccc4b4", belt: GOLD, collar: GOLD, hemTint: GOLD, hat: "diadem", hatTint: GOLD, shoe: "#4a3b2c", flare: 8.4 },
    },
  },

  // Tall gaunt elderly Master of the guild: graying hair, sable-trimmed fuligin cloak & velvet mask (Shadow ch. 3; Citadel ch. 34).
  "master-palaemon": {
    s: 1.08, w: LEAN, bent: 4, skin: SKIN_PALE, hair: "#c8c4bc", style: "balding", face: "gaunt",
    old: true, hat: "mask", hatTint: FULIGIN,
    wear: "robe", top: FULIGIN, cloak: FULIGIN, sable: true, clasp: STEEL, belt: "#2a2422", shoe: "#121016",
    stands: { tilt: 6 },
  },

  // Hierogrammate Tzadkiel: radiant winged angel, miniature fairy, or towering ship-captain with eye-spangled wings (Urth ch. 21, 24, 38).
  tzadkiel: {
    s: 1.05, w: [20, 14, 15.6], skin: ["#fff2dc", "#dbc09e"], hair: "#f4d47c", hairLight: "#fff8d6",
    style: "long", face: "soft", glowEye: SUN_PALE, mouth: "calm", halo: SUN_PALE, wings: "angel",
    first: "angel",
    states: {
      angel: {
        s: 1.05, wingSpan: 72, wear: "robe", top: "#fbf3da", shadow: "#d5c294",
        trim: GOLD, collar: GOLD, hemTint: GOLD, belt: GOLD, wide: 0.7, shoe: GOLD_DARK, hold: "dirk",
      },
      // Miniature glowing winged form that hovers near a shoulder (Urth ch. 24-25).
      fairy: {
        s: 0.36, wingSpan: 84, headScale: 1.12, wear: "robe", top: "#fff5d2", shadow: "#dec68a",
        trim: GOLD_LIGHT, belt: GOLD, feet: "bare", hold: null,
        stands: { ...POSES.float },
      },
      // Towering giantess captain aboard the starship (Urth ch. 24).
      captain: {
        s: 2.00, w: [22, 15, 17], wingSpan: 92, wear: "robe", top: "#f5ebd0", shadow: "#c8b68c",
        cloak: "#28395e", clasp: GOLD_LIGHT, trim: GOLD, collar: GOLD, hemTint: GOLD, belt: GOLD, wide: 0.85, shoe: GOLD_DARK,
      },
    },
  },

  // Two-headed ancient monarch grafted onto Piaton's broad body, golden-clad, scanned into Pas (Sword ch. 25-26; Lake glossary).
  typhon: {
    s: 1.16, w: BROAD, skin: SKIN_FAIR, hair: "#2b221e", hairLight: "#5a4a42", style: "short",
    face: "heavy", brow: "hard", mouth: "grim", twoHeads: true, first: "monarch",
    states: {
      monarch: {
        wear: "robe", top: "#cfa036", shadow: "#966d1b", trim: GOLD_LIGHT, collar: GOLD_LIGHT,
        hemTint: GOLD_LIGHT, cloak: "#6e2230", clasp: GOLD, belt: GOLD_DARK, hat: "crown", hatTint: GOLD, shoe: "#382418",
      },
      // Digital Mainframe scan state bridging Typhon to Great Pas (Lake/Exodus).
      pas: {
        skin: ["#dceee8", "#9ebdb5"], piatonSkin: ["#cfe2dc", "#90afa6"],
        wear: "robe", top: "#20404a", shadow: "#12262e", trim: MAINFRAME, collar: GOLD_LIGHT,
        hemTint: MAINFRAME, belt: GOLD, hat: "crown", hatTint: GOLD_LIGHT, pasGlow: true, shoe: "#162930",
      },
    },
  },

  // Supporting New Sun cutaway figures (House Absolute & Tzadkiel's Starship commissions).
  // Colossal sea-green undine of Abaia (Shadow ch. 2; Urth ch. 46-48).
  juturna: {
    s: 1.85, w: TALL_WOMAN, woman: true, skin: SKIN_SEA, hair: "#1e524e", hairLight: "#5ca69a",
    style: "waves", face: "sharp", eye: "#1b4048", lips: "#4d7f7a",
    wear: "gown", top: "#2e6d68", shadow: "#1a4644", trim: SEA_LIGHT, belt: SEA_LIGHT, feet: "bare", flare: 9,
  },
  // Older & younger temporal selves aboard Tzadkiel's ship (Urth ch. 2, 10, 33).
  gunnie: {
    s: 0.95, w: WOMAN, woman: true, skin: SKIN_TAN, hair: "#3a2a22", hairLight: "#6d5244",
    style: "long", face: "plain", eye: "#332620", wear: "tunic", top: "#5c6c7c", shadow: "#3a4654",
    hose: "#3a3940", boots: "#26201c", shoe: "#201b18", belt: LEATHER,
  },
  burgundofara: {
    s: 0.94, w: SLIM, woman: true, skin: SKIN_FAIR, hair: "#3a2a22", hairLight: "#6d5244",
    style: "long", face: "soft", eye: "#332620", wear: "tunic", top: "#6f8090", shadow: "#495664",
    hose: "#46444c", shoe: "#26201c", belt: "#6e563e",
  },
  // Hairy dwarf starship fragment of Tzadkiel (Urth ch. 9).
  zak: {
    s: 0.64, w: [26, 22, 20], skin: SKIN_TAN, hair: "#5c422c", style: "shaggy", beard: "#5c422c",
    beardLong: 1.3, headScale: 1.24, wear: "tunic", top: "#7a6650", shadow: "#524334",
    hose: "#4c4238", feet: "bare", belt: LEATHER,
  },
  // Counter-time Hierodules in cowled dark robes and golden masks (Sword ch. 33-34; Urth).
  barbatus: {
    s: 1.12, w: LEAN, skin: SKIN_PALE, hat: "hierodule", hatTint: "#24314a", maskTint: GOLD,
    wear: "robe", top: "#24314a", shadow: "#151d2e", trim: GOLD, belt: GOLD_DARK, wide: 0.75, shoe: "#141822",
  },
  famulimus: {
    s: 1.08, w: SLIM, woman: true, skin: SKIN_PALE, hat: "hierodule", hatTint: "#36284a", maskTint: GOLD_LIGHT,
    wear: "robe", top: "#36284a", shadow: "#20172e", trim: GOLD_LIGHT, belt: GOLD, wide: 0.75, shoe: "#181422",
  },

  // ════════════════════════════════════════════════════════════════════════
  // THE BOOK OF THE LONG SUN
  // ════════════════════════════════════════════════════════════════════════

  // Young slender augur with disheveled pale yellow hair, black cassock, voided cross, azoth/staff (Nightside ch. 1, 11; Calde).
  "patera-silk": {
    s: 1.03, w: LEAN, skin: SKIN_FAIR, hair: "#e8ca68", hairLight: "#fff0aa", style: "tufted",
    face: "plain", eye: "#4c7298", mouth: "calm", first: "augur",
    states: {
      augur: {
        wear: "cassock", top: "#1c1c22", shadow: "#0f0f14", collar: "#e4dfd0",
        voidCross: GOLD, belt: "#2b2a30", shoe: "#16151a", hold: "azoth",
      },
      // Elected Calde of Viron: black augur's cassock enriched with gold trim, gold collar & staff (Calde).
      calde: {
        wear: "cassock", top: "#1c1c22", shadow: "#0f0f14", trim: GOLD, collar: GOLD_LIGHT,
        hemTint: GOLD, voidCross: GOLD_LIGHT, belt: GOLD, cloak: "#25232e", clasp: GOLD, shoe: "#16151a", hold: "staff",
      },
    },
  },

  // Small slender graceful courtesan with dark black curls, vibrant gown and bright cloak (Nightside ch. 6; Lake).
  hyacinth: {
    s: 0.91, w: SLIM, woman: true, skin: SKIN_FAIR, hair: "#161218", hairLight: "#493d50",
    style: "curls", face: "soft", eye: "#221820", lips: "#c63c4c",
    wear: "gown", top: "#c65066", shadow: "#8c2f42", cloak: "#d89c36", clasp: GOLD_LIGHT,
    collar: GOLD_LIGHT, belt: GOLD, shoe: "#4a1e2a", flare: 7.4,
  },

  // Little Maytera Mint: very short sibyl who becomes Viron's rebel war general (Nightside ch. 2; Calde ch. 2-3; Exodus).
  "maytera-mint": {
    s: 0.84, w: SLIM, woman: true, skin: SKIN_FAIR, hair: "#7a5b3c", hairLight: "#ab865e",
    style: "bun", face: "soft", eye: "#4c5a46", first: "sibyl",
    states: {
      sibyl: {
        wear: "habit", top: "#201e24", shadow: "#121116", hat: "coif", hatTint: "#201e24",
        belt: "#4a464e", shoe: "#18161c", flare: 5.5,
      },
      general: {
        wear: "armor", top: STEEL, coat: "#2c3442", hose: "#2a2d36", boots: "#201d1c", shoe: "#1a1716",
        hat: "helm", hatTint: STEEL, crest: CRIMSON, trim: GOLD, cloak: CRIMSON, clasp: GOLD,
        belt: LEATHER, hold: "sword",
      },
    },
  },

  // Elderly chem sibyl (300+ yrs): smooth pale silver-metal oval face, gleaming chem hand, black habit (Nightside ch. 1; Calde ch. 3; OBW ch. 3).
  "maytera-marble": {
    s: 0.93, w: SLIM, woman: true, skin: SKIN_CHEM, hair: "#c2c9ce", style: "bun",
    face: "oval", chem: true, chemHand: true, eye: "#4d6b7a", mouth: "calm",
    wear: "habit", top: "#201e24", shadow: "#121116", hat: "coif", hatTint: "#201e24",
    belt: "#5a5d66", shoe: "#18161c", flare: 5.6,
    stands: { hands: [[14, -46], [-18, -54]] },
  },

  // Elder frail sibyl of Sun Street: white hair, slightly bent, aged hands, black sibyl habit (Nightside ch. 1; OBW ch. 3).
  "maytera-rose": {
    s: 0.88, w: SLIM, bent: 7, woman: true, skin: SKIN_PALE, hair: "#eae6dd", hairLight: "#ffffff",
    style: "bun", face: "gaunt", old: true, eye: "#5a6368", mouth: "calm",
    wear: "habit", top: "#242228", shadow: "#141318", hat: "coif", hatTint: "#242228",
    belt: "#4a464e", shoe: "#1a181e", flare: 5.4, hold: "staff",
  },

  // Tall heavy balding red-faced crime lord in dark velvet coat with gold signet ring and heavy cane (Nightside ch. 1, 7; Lake glossary).
  blood: {
    s: 1.08, w: [30, 29, 25], belly: 5, skin: SKIN_RUDDY, hair: "#2b201c", style: "balding",
    face: "heavy", brow: "hard", mouth: "grim", ring: true,
    wear: "coat", top: "#2a1e28", shadow: "#161016", under: "#8a2e38", trim: GOLD_DARK,
    hose: "#1f1b22", shoe: "#141116", belt: "#181418", hold: "cane",
  },

  // Tall broad-shouldered powerful burglar/tunneler with heavy jaw, prominent ears, leather coat & lamp (Lake glossary; Nightside; Calde).
  auk: {
    s: 1.11, w: BROAD, skin: SKIN_TAN, hair: "#5c422c", hairLight: "#8a6646", style: "short",
    face: "heavy", bigEars: true, brow: "hard", mouth: "calm", hat: "cap", hatTint: "#5a3d27",
    wear: "coat", top: "#6b492e", shadow: "#462e1c", under: "#c9baa0", hose: "#3e3730",
    boots: "#2c2018", shoe: "#241a14", belt: LEATHER, hold: "lamp",
  },

  // Tall athletic young woman with dyed fiery red-gold hair in rich waves (Lake glossary; Nightside ch. 10).
  chenille: {
    s: 1.04, w: TALL_WOMAN, woman: true, skin: SKIN_FAIR, hair: "#cf4a24", hairLight: "#f6a244",
    style: "waves", face: "soft", eye: "#4c7a5a", lips: "#b83d3d",
    wear: "gown", top: "#b8743c", shadow: "#804e24", collar: "#efe1c0", belt: "#5e361c", shoe: "#382418", flare: 7,
  },

  // Very tall gaunt pale green-tinted Prolocutor: long hairless skull, lipless smile, green-trimmed black cassock (Calde ch. 1).
  "prolocutor-quetzal": {
    s: 1.18, w: [19, 13.4, 14], skin: SKIN_GREEN, hair: "#92a080", style: "bald",
    face: "long", nose: "long", eye: "#3e4a34", brow: "hard", mouth: "grim",
    wear: "cassock", top: "#1c2620", shadow: "#101712", trim: "#6d946e", collar: "#8eb58f",
    voidCross: GOLD, belt: "#2a382e", shoe: "#121814",
  },

  // Tall thin Coadjutor with long sallow bony face, lank black hair & gem-set gold voided cross (Lake glossary; Calde ch. 1; Exodus ch. 6).
  "patera-remora": {
    s: 1.08, w: LEAN, skin: ["#dcd0b2", "#aba086"], hair: "#1a181c", hairLight: "#4c4854",
    style: "lank", face: "long", nose: "long", old: true, mouth: "calm",
    wear: "cassock", top: "#1e1e24", shadow: "#111116", trim: GOLD_DARK, collar: "#e6dec8",
    voidCross: GOLD_LIGHT, belt: "#2c2b32", shoe: "#16151a",
  },

  // Tall lean dark-haired student at Sun Street palaestra, bridging into Short Sun traveler & Raja (Nightside ch. 1; OBW; IGJ).
  horn: {
    s: 1.01, w: LEAN, skin: SKIN_TAN, hair: "#1f1918", hairLight: "#4e403d", style: "short",
    face: "plain", eye: "#221a18", first: "student",
    states: {
      // Young tall dark-haired student & apprentice paper-maker (Nightside ch. 1).
      student: {
        wear: "tunic", top: "#8c7d64", shadow: "#625643", hose: "#4c443c", shoe: "#2b241e",
        belt: LEATHER, low: -29, hold: "scroll",
      },
      // Older weathered Short Sun traveler with black coat, writing pack & Marrow's staff (OBW ch. 1, 5).
      traveler: {
        s: 1.03, skin: SKIN_WEATHER, style: "shaggy", old: true,
        wear: "coat", top: "#201f24", shadow: "#111015", under: "#c9bda2", hose: "#3a3632",
        boots: "#261e18", shoe: "#201914", belt: LEATHER, pack: true, hold: "staff",
      },
      // Raja of Gaon in gold-trimmed crimson-dark robe (IGJ ch. 4-10).
      raja: {
        s: 1.03, skin: SKIN_WEATHER, old: true,
        wear: "robe", top: "#6e262c", shadow: "#45151a", trim: GOLD, collar: GOLD_LIGHT,
        hemTint: GOLD, belt: GOLD, shoe: "#2b1c18", hold: "staff",
      },
    },
  },

  // ════════════════════════════════════════════════════════════════════════
  // THE BOOK OF THE SHORT SUN
  // ════════════════════════════════════════════════════════════════════════

  // Composite of Silk's tall slender frame & Horn's weathered bearing: sun-darkened skin,
  // graying pale blond hair, black coat, writing pack & Marrow's silver-banded staff (OBW ch. 1, 5; IGJ; RTW ch. 1).
  silkhorn: {
    s: 1.04, w: LEAN, skin: SKIN_WEATHER, hair: "#cbb878", hairLight: "#ece0b4", style: "tufted",
    face: "gaunt", eye: "#486a88", old: true, mouth: "calm", first: "traveler",
    states: {
      traveler: {
        wear: "coat", top: "#1e1e24", shadow: "#101015", under: "#d2c6ac", hose: "#3a3632",
        boots: "#261e18", shoe: "#201914", belt: LEATHER, pack: true, hold: "staff",
      },
      raja: {
        wear: "robe", top: "#6e242c", shadow: "#44141a", trim: GOLD, collar: GOLD_LIGHT,
        hemTint: GOLD, cloak: "#222432", clasp: GOLD, belt: GOLD, shoe: "#261c18", hold: "staff",
      },
      whorl: {
        wear: "cassock", top: "#202026", shadow: "#121216", collar: "#dcd2bc",
        voidCross: GOLD_DARK, belt: LEATHER, pack: true, shoe: "#18161a", hold: "staff",
      },
    },
  },

  // Warm capable wife of Horn & co-author of The Book of the Long Sun (OBW ch. 1; RTW ch. 18).
  nettle: {
    s: 0.93, w: WOMAN, woman: true, skin: SKIN_TAN, hair: "#4a3224", hairLight: "#7a5842",
    style: "bun", face: "soft", eye: "#3a2a20", mouth: "smile", lips: "#a8524a",
    hat: "kerchief", hatTint: "#e6dbc0",
    wear: "gown", top: "#a6643c", shadow: "#744225", apron: "#e8dec6", belt: "#5a3a24", shoe: "#38281e", flare: 6.4,
  },

  // Eldest son of Horn & Nettle: tall wiry dark-haired young hunter mirroring young Horn (OBW ch. 1; IGJ).
  sinew: {
    s: 1.01, w: LEAN, skin: SKIN_TAN, hair: "#1e1818", hairLight: "#4c3e3c", style: "short",
    face: "sharp", eye: "#221a18", brow: "hard",
    wear: "tunic", top: "#5c6448", shadow: "#3d442e", hose: "#463c32", boots: "#2e2218", shoe: "#261c14",
    belt: LEATHER, low: -29, hold: "bow", farHold: "knife",
  },

  // Reared by Blue's Mother: foam-white skin, sharp chin, high cheekbones, midnight-blue eyes,
  // long pale gold hair misted sea-green, sea-green gown with gold waist chain, right arm missing (OBW ch. 6).
  seawrack: {
    s: 0.94, w: SLIM, woman: true, skin: SKIN_SEA, hair: "#e8d284", hairLight: "#faf0be",
    style: "waves", seaHair: true, face: "sharp", eye: "#1b2c5c", lips: "#c93038",
    oneArmed: "right", goldChain: true,
    wear: "gown", top: SEA, shadow: "#2f6256", collar: SEA_LIGHT, hemTint: GOLD_LIGHT, feet: "bare", flare: 7,
  },

  // Inhumu who rescues Horn from The Island's pit & mirrors Sinew (OBW ch. 9; IGJ ch. 5).
  krait: {
    s: 1.04, w: LEAN, skin: ["#d6d0c4", "#9e988c"], hair: "#18161c", hairLight: "#45404e",
    style: "short", face: "sharp", eye: "#18141c", brow: "hard", mouth: "grim", first: "human",
    states: {
      human: {
        wear: "coat", top: "#282630", shadow: "#16151c", hose: "#1e1c24", shoe: "#141218", belt: "#3c3844",
      },
      inhumu: {
        wings: "inhumi", wingSpan: 68, skin: ["#c8c4bc", "#8e8a82"],
        wear: "tunic", top: "#1e1c24", shadow: "#100f14", hose: "#18161e", feet: "bare", belt: "#36323e",
      },
    },
  },

  // Inhuma freed by SilkHorn: tall slender, long sorrel-auburn hair, embroidered gown or winged inhuma (IGJ ch. 21-24; RTW).
  jahlee: {
    s: 0.98, w: SLIM, woman: true, skin: SKIN_PALE, hair: "#8c4228", hairLight: "#c46c44",
    style: "long", face: "sharp", eye: "#2a1820", lips: "#a82b34", first: "human",
    states: {
      human: {
        wear: "gown", top: "#6e2634", shadow: "#461520", collar: GOLD, belt: GOLD_DARK, hemTint: GOLD, shoe: "#26141a", flare: 7,
      },
      inhuma: {
        wings: "inhumi", wingSpan: 66, skin: ["#d6cfc8", "#9e9690"],
        wear: "gown", top: "#261d24", shadow: "#140f14", belt: "#4a3842", feet: "bare", flare: 5.5,
      },
    },
  },

  // Giant engineered blind veteran with huge hands, straggling hair/beard, dirty eye-rag & great axe (RTW ch. 2, 4, 14).
  pig: {
    s: 1.38, w: HUGE, skin: SKIN_TAN, hair: "#5a4a3a", hairLight: "#8a7560", style: "shaggy",
    beard: "#5a4a3a", beardLong: 1.4, face: "heavy", scar: true, holdTurn: -14,
    stands: { hands: [[19, -46], [-24, -52]] }, first: "blind",
    states: {
      blind: {
        hat: "eyerag", hatTint: "#beb29a", wear: "coat", top: "#564a3e", shadow: "#362e26",
        under: "#9a8e7a", hose: "#3e3730", boots: "#2a221c", shoe: "#221b16", belt: LEATHER, hold: "axe",
      },
      // Eyes restored by West Pole surgery (RTW ch. 14).
      sighted: {
        eye: "#567a94", wear: "coat", top: "#564a3e", shadow: "#362e26",
        under: "#a89c88", hose: "#3e3730", boots: "#2a221c", shoe: "#221b16", belt: LEATHER, hold: "axe",
      },
    },
  },

  // Blood's adopted psychic daughter: slender eerie pale girl with long coarse black hair, floating astrally or mortal (Calde ch. 8-10; OBW ch. 4).
  mucor: {
    s: 0.90, w: SLIM, woman: true, skin: SKIN_GHOST, hair: "#16141a", hairLight: "#4c4a58",
    style: "lank", face: "gaunt", eye: "#465864", mouth: "calm", lips: "#8a8e94", first: "astral",
    states: {
      astral: {
        translucent: true, aura: "#d8eef2", wear: "gown", top: "#dce6e8", shadow: "#a4b8be",
        feet: "bare", flare: 6, stands: { ...POSES.float },
      },
      mortal: {
        wear: "gown", top: "#6e7278", shadow: "#484c52", belt: "#42454a", feet: "bare", flare: 5,
      },
    },
  },
};

// Short everyday aliases -> canonical entity IDs.
const ALIASES = {
  talos: "dr-talos",
  autarch: "old-autarch",
  palaemon: "master-palaemon",
  silk: "patera-silk",
  mint: "maytera-mint",
  marble: "maytera-marble",
  rose: "maytera-rose",
  quetzal: "prolocutor-quetzal",
  remora: "patera-remora",
  "the-outsider": "outsider",
};

const CREATURES = { oreb, babbie, triskele };

function resolveId(who) {
  if (typeof who !== "string") return who;
  return ALIASES[who] || who;
}

// Available states for every cast member (first entry is the default).
const STATES = {
  ...Object.fromEntries(
    Object.entries(LOOKS).map(([id, k]) => [id, k.states ? [k.first, ...Object.keys(k.states).filter((s) => s !== k.first)] : []]),
  ),
  oreb: ["perched", "fly"],
  babbie: ["stand", "walk", "sit"],
  triskele: ["stand", "walk"],
  ...Object.fromEntries(DEITIES.map((d) => [d, ["window", "motif"]])),
};

function look(who, state) {
  if (typeof who === "object" && who !== null) return who;
  const id = resolveId(who);
  const base = LOOKS[id];
  if (!base) {
    const valid = [...Object.keys(LOOKS), ...Object.keys(CREATURES), ...DEITIES].join(", ");
    throw Error(`Nobody in the Solar Cycle cast is called "${who}". Choose from: ${valid}`);
  }
  const { states, first, ...rest } = base;
  const own = states && states[state || first];
  if ((state || states) && !own) {
    throw Error(`"${id}" has no state "${state}". Choose from: ${Object.keys(states || {}).join(", ") || "(none)"}`);
  }
  return { shoe: "#221c18", hose: "#3c3632", top: "#5c544a", ...rest, ...own, who: id };
}

// Draw any Solar Cycle character, creature, or Mainframe deity as a standard-3 part { structures, lines }.
function person(who, opts = {}) {
  const { state, x = 0, y = 0, scale = 1, flip = false, turn = 0, hold, bare, fine, ...rest } = opts;
  const id = resolveId(who);
  if (CREATURES[id]) {
    const pose = state || rest.pose;
    return CREATURES[id]({ ...(pose ? { pose } : {}), x, y, scale, flip, turn });
  }
  if (DEITIES.includes(id)) {
    const frame = state !== "motif";
    return sacredWindow(id, { x, y: y - 48 * scale, scale, flip, frame });
  }
  const k = look(id, state);
  const j = joints(k, { x, y, scale, flip, ...rest });
  const size = scale * k.s;
  const detailed = fine ?? size >= 0.78;
  if (rest.pose === "fly" || rest.pose === "float") k.flying = true;
  const art = K.place(figure(k, j, detailed, { hold, bare }), x, y, { scale: size, flip, turn });
  return crisp(art, detailed ? 7 : 12);
}

// Anchor points of a placed figure in sheet coordinates: { hand, far, eye, crown, belt, shoulder }.
function spots(who, opts = {}) {
  const { state, x = 0, y = 0, scale = 1, flip = false, ...rest } = opts;
  const id = resolveId(who);
  if (CREATURES[id]) {
    const h = id === "oreb" ? 26 : 42;
    return {
      hand: [x, y - h * 0.4 * scale],
      far: [x, y - h * 0.4 * scale],
      eye: [x + (flip ? -1 : 1) * h * 0.35 * scale, y - h * 0.85 * scale],
      crown: [x, y - h * scale],
      belt: [x, y - h * 0.5 * scale],
      shoulder: [x, y - h * 0.7 * scale],
    };
  }
  if (DEITIES.includes(id)) {
    return {
      hand: [x, y - 24 * scale],
      far: [x, y - 24 * scale],
      eye: [x, y - 52 * scale],
      crown: [x, y - 88 * scale],
      belt: [x, y - 28 * scale],
      shoulder: [x, y - 36 * scale],
    };
  }
  const k = look(id, state);
  const j = joints(k, { x, y, scale, flip, ...rest });
  const size = scale * k.s, q = k.headScale ?? 1.02, a = K.rad(j.tilt);
  const on = ([px, py]) => [x + px * size * (flip ? -1 : 1), y + py * size];
  const face = (px, py) => on([j.neck[0] + (px * Math.cos(a) - py * Math.sin(a)) * q, j.neck[1] + (px * Math.sin(a) + py * Math.cos(a)) * q]);
  return {
    hand: on(j.arms[1][1]),
    far: on(j.arms[0][1]),
    eye: face(3.4, -10.4),
    crown: face(1, -22),
    belt: on(P.lerp(j.chest, j.hip, 0.8)),
    shoulder: on(j.shoulders[1]),
  };
}

// Sutherland-Hodgman polygon clip against a convex disc ring (for genealogy / timeline / board roundels).
function inside(points, ring) {
  let out = points;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const side = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    const from = out;
    out = [];
    from.forEach((p, n) => {
      const q = from[(n + 1) % from.length], sp = side(p), sq = side(q);
      if (sp >= 0) out.push(p);
      if ((sp >= 0) !== (sq >= 0)) out.push(P.lerp(p, q, sp / (sp - sq)));
    });
  });
  return out;
}

function clipPartToDisc(art, x, y, r) {
  const ring = K.ring(x, y, r, r, 28);
  const near = (p) => dist(p, [x, y]) < r - 0.2;
  const structures = [];
  for (const s of crisp(art, 8).structures) {
    if (s.points.every(near)) { structures.push(s); continue; }
    const { soft: isSoft, ...rest } = s;
    const poly = isSoft ? K.smooth(s.points, r / 5, true) : s.points;
    const points = inside(poly, ring);
    if (points.length > 2) structures.push({ ...rest, points });
  }
  return { structures, lines: [] };
}

// Head-and-shoulders (or companion/deity portrait) clipped cleanly inside a disc of radius r.
function roundel(who, { state, x = 0, y = 0, r = 30, flip = false, ground = "#26303d", rim = GOLD, tilt = 0, fine = r >= 18 } = {}) {
  const id = resolveId(who);
  const base = group(
    rim && P.soft(P.circle(x, y, r * 1.1, 16), rim),
    ground && f(P.circle(x, y, r, 16), ground),
  );
  if (DEITIES.includes(id)) {
    const art = K.place(deityPortrait(id, r * 0.94), x, y, { flip });
    return group(base, clipPartToDisc(art, x, y, r));
  }
  if (CREATURES[id]) {
    const cfg = id === "oreb"
      ? { s: r / 17, dx: -r * 0.14, dy: r * 0.78 }
      : id === "babbie"
        ? { s: r / 23, dx: -r * 0.86, dy: r * 1.15 }
        : { s: r / 24, dx: -r * 0.88, dy: r * 1.24 };
    const art = CREATURES[id]({ pose: state || undefined, x: x + (flip ? -cfg.dx : cfg.dx), y: y + cfg.dy, scale: cfg.s, flip });
    return group(base, clipPartToDisc(art, x, y, r));
  }
  const k = { ...look(id, state), wings: null, halo: null, aura: null, pasGlow: false };
  const j = joints(k, { pose: { ...POSES.stand, hands: [[20, -36], [-20, -36]] }, tilt });
  const high = { crown: 5, suncrown: 7, helm: 4, brim: 4, hierodule: 4, cap: 2 }[k.hat] || (k.twoHeads ? 5 : 0);
  const size = ((r * 0.96) / (19 + high) / (k.headScale ?? 1.02)) * 0.92;
  const middle = [j.neck[0] + (k.twoHeads ? -1.4 : 1.2), j.neck[1] - 7 - high * 0.6];
  const art = K.place(figure(k, j, fine, { bare: true }), x + (flip ? middle[0] : -middle[0]) * size, y - middle[1] * size, { scale: size, flip });
  return group(base, clipPartToDisc(art, x, y, r));
}

module.exports = {
  PALETTE,
  LOOKS,
  STATES,
  ALIASES,
  DEITIES,
  POSES,
  THINGS,
  person,
  roundel,
  spots,
  oreb,
  babbie,
  triskele,
  sacredWindow,
  crisp,
  inside,
  head,
};
