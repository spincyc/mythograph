// Canonical Solar Cycle cast.js character vignettes & bespoke per-stop scenes aboard
// Tzadkiel's Starship. Every recurring character uses tools/generators/solar-cycle/cast.js
// person() with primary-text states, stances, and relative heights; bespoke tour scenes
// wrap ONLY per-stop elements in K.belongs("tour/stop", ...) so the resting plate stays
// clean and dynamic tours illuminate cleanly without hiding background ship architecture.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { PAL, L, flat, softPool } = require("./tzadkiel-ship-shell");
const { group, place, smooth } = K;
const { facet, glow, strokes } = P;

// Canonical Autarch Severian semblance in Ch. 12 ¶43: yellow robe, gem-rich cape & bacculus
const { states: SEV_STATES, first: _sevFirst, ...SEV_BASE } = C.LOOKS.severian;
const AUTARCH_SEMBLANCE = {
  shoe: "#3e2d20",
  hose: "#4a3820",
  ...SEV_BASE,
  ...SEV_STATES.autarch,
  top: "#e6bb38",
  shadow: "#a87e1c",
  cloak: "#802032",
  clasp: "#74e4ec",
  trim: "#f8dc76",
  collar: "#f8dc76",
  hemTint: "#f8dc76",
  belt: "#f2c84a",
  hold: "staff",
  who: "severian",
};

function sideroFigure(x, y, scale = 0.52, flip = false) {
  const art = group(
    facet([[-11, -44], [11, -44], [15, -78], [-15, -78]], "#4a5668", false),
    facet([[-11, -44], [0, -44], [0, -78], [-15, -78]], "#2a3240", false),
    facet([[-10, -44], [-3, -44], [-5, 0], [-12, 0]], "#384252", false),
    facet([[3, -44], [10, -44], [12, 0], [5, 0]], "#4e5b70", false),
    facet([[-19, -76], [-12, -76], [-14, -46], [-21, -48]], "#3c4658", false),
    facet([[12, -76], [20, -74], [24, -50], [16, -48]], "#5c6a82", false),
    facet(P.ellipse(0, -88, 9.5, 11.5, 11), "#58667c", false),
    facet([[-6, -90], [7, -90], [7, -86], [-6, -86]], "#18202c", false),
    facet([[-3, -89], [5, -89], [5, -87], [-3, -87]], "#84d2f0", false),
  );
  return place(art, x, y, { scale, flip });
}

function ossipagoFigure(x, y, scale = 0.44) {
  const art = group(
    facet([[-16, 0], [-14, -68], [14, -68], [16, 0]], "#e6dfd0", false),
    facet([[-16, 0], [-14, -68], [-2, -68], [-2, 0]], "#bdb4a0", false),
    facet(P.circle(0, -78, 10, 11), "#dcd4c2", false),
    facet([[-5, -80], [-1, -80], [-1, -78], [-5, -78]], "#18161a", false),
    facet([[1, -80], [5, -80], [5, -78], [1, -78]], "#18161a", false),
    facet([[-12, -52], [12, -52], [12, -47], [-12, -47]], PAL.tarnGold, false),
  );
  return place(art, x, y, { scale });
}

function idasFigure(x, y, scale = 0.42) {
  const art = group(
    facet([[-8, 0], [-10, -48], [10, -48], [8, 0]], "#444c5a", false),
    facet([[-9, -48], [9, -48], [11, -74], [-11, -74]], "#6a7484", false),
    facet(P.circle(0, -84, 8, 11), "#f2f4f8", false),
    facet([[-9, -86], [-6, -94], [6, -94], [9, -86], [5, -89], [-5, -89]], "#ffffff", false),
  );
  return place(art, x, y, { scale });
}

// Human-faced muscular jiber with surgically shaped arctother (bear) claws & air-necklace (Urth Ch. 14 ¶25–33)
function clawedJiberFigure(x, y, scale = 0.43, flip = true) {
  const art = group(
    // Bare muscular legs gripping rigging cable
    facet([[-10, -42], [-2, -42], [-6, 0], [-13, 0]], "#42464f", false),
    facet([[2, -42], [10, -42], [14, 0], [6, 0]], "#545964", false),
    // Patched tattered heavy sailor torso
    facet([[-13, -40], [13, -40], [16, -74], [-15, -74]], "#52463a", false),
    facet([[-13, -40], [-1, -40], [-2, -74], [-15, -74]], "#383028", false),
    facet([[2, -62], [12, -62], [11, -48], [1, -48]], "#6d5b49", false), // ragged tunic patch
    // Air-necklace of bright metallic cylinders around throat
    strokes([[[-8, -75], [-2, -72], [4, -72], [9, -75]]], 2.6, "#88d8ea"),
    facet(P.circle(-3, -72, 2.0, 7), "#e6fbff", false),
    facet(P.circle(3, -72, 2.0, 7), "#e6fbff", false),
    // Powerful reaching arms ending in gleaming curved arctother claws
    facet([[-15, -70], [-8, -68], [-18, -48], [-24, -52]], "#685848", false),
    facet([[13, -72], [22, -68], [30, -56], [23, -50]], "#7a6652", false),
    // Long curved surgically formed arctother (bear) claws on forward & rear hands
    strokes(
      [
        [[26, -55], [38, -62], [43, -54]],
        [[26, -51], [38, -54], [42, -45]],
        [[24, -48], [35, -47], [38, -39]],
        [[-22, -50], [-33, -46], [-35, -38]],
        [[-20, -47], [-30, -41], [-31, -34]],
      ],
      2.3,
      "#f4ecd8",
    ),
    // Realistic human head (weathered skin, dark shaggy hair, heavy brow — NO bear ears!)
    facet(P.ellipse(1, -85, 8.2, 9.6, 11), "#d4b496", false),
    facet(P.ellipse(-2, -85, 4.5, 8.2, 9), "#a88668", false),
    facet(smooth([[-8, -87], [-6, -96], [5, -96], [10, -89], [6, -91], [-3, -91]], 8, true), "#2c221a", false),
    facet([[2, -86], [7, -86], [7, -84], [2, -84]], "#261d17", false), // grim brow
  );
  return place(art, x, y, { scale, flip });
}

// Ragged mutinous jibers holding Severian in Narrow Room (Urth Ch. 12 ¶41–43, Ch. 13 ¶3–10)
function jiberMutineer(x, y, scale = 0.43, { barrel = true, flip = true } = {}) {
  const w = barrel ? 15 : 10;
  const hair = barrel ? "#3a2a1e" : "#8c8882"; // barrel-chested leader vs little dirty-gray-haired interpreter
  const art = group(
    facet([[-w * 0.65, -40], [-1, -40], [-4, 0], [-w * 0.72, 0]], "#3e3730", false),
    facet([[1, -40], [w * 0.65, -40], [w * 0.72, 0], [4, 0]], "#4e453c", false),
    facet([[-w, -38], [w, -38], [w + 2, -74], [-w - 2, -74]], barrel ? "#5c4634" : "#5a5856", false),
    facet([[-w + 3, -58], [2, -58], [0, -44], [-w + 2, -44]], "#765d46", false), // ragged patch
    facet(P.ellipse(0, -84, barrel ? 9.2 : 7.8, barrel ? 10 : 8.8, 10), "#cca98a", false),
    facet(smooth([[-9, -86], [-6, -95], [6, -95], [9, -86], [4, -90], [-4, -90]], 8, true), hair, false),
    // Barrel-chested leader brandishes gear-wheel mace (Ch. 13 ¶9)
    barrel && flat([[12, -62], [24, -84]], 2.2, "#4a4e58"),
    barrel && facet(P.circle(25, -86, 5.2, 8), "#7e8694", false),
  );
  return place(art, x, y, { scale, flip });
}

// Purn in shipboard sailor jacket & trousers (Ch. 11 ¶63–70)
function purnFigure(x, y, scale = 0.4, flip = true) {
  const art = group(
    facet([[-7, -40], [-1, -40], [-3, 0], [-9, 0]], "#38404a", false),
    facet([[1, -40], [7, -40], [9, 0], [3, 0]], "#4a5460", false),
    facet([[-10, -40], [10, -40], [11, -72], [-11, -72]], "#5e6a74", false),
    facet(P.ellipse(0, -82, 7.6, 8.8, 10), "#d2b296", false),
    facet(smooth([[-8, -84], [-5, -92], [5, -92], [8, -84]], 6, true), "#3c2e24", false),
    facet([[8, -52], [14, -52], [14, -46], [8, -46]], "#ebe6dc", false), // bandaged right hand!
  );
  return place(art, x, y, { scale, flip });
}

function drawCastScenes() {
  const y1 = L.t1Bot - 5;
  const y2 = L.t2Bot - 4;
  const y3 = L.t3Bot - 6;

  return group(
    // 1. TZADKIEL'S QUARTERS: Colossal winged captain Tzadkiel + tiny finger-budded atomy + kneeling Severian & Gunnie (Ch. 24 ¶18–37)
    K.belongs(
      "tz-ret/tzadkiel",
      C.person("tzadkiel", { state: "captain", pose: "stand", x: 350, y: y1, scale: 0.44, flip: false, fine: false }),
      softPool(420, y1 - 16, 20, 16, PAL.sunCore, 2, 81),
      C.person("tzadkiel", { state: "fairy", pose: "float", x: 420, y: y1 - 4, scale: 0.62, flip: true, fine: false }),
      C.person("severian", { state: "sailor", pose: "kneel", x: 458, y: y1, scale: 0.43, flip: true, fine: false }),
      C.person("gunnie", { pose: "stand", x: 484, y: y1, scale: 0.4, flip: true, fine: false }),
    ),

    // 2. CHAMBER OF TEARS: Severian seated between older Gunnie and younger Burgundofara (Ch. 26 ¶20–56)
    K.belongs(
      "tz-ret/tears",
      C.person("gunnie", { pose: "sit", x: 576, y: y1 - 4, scale: 0.43, flip: false, fine: false }),
      C.person("severian", { state: "sailor", pose: "sit", x: 604, y: y1 - 4, scale: 0.45, flip: false, fine: false }),
      C.person("burgundofara", { pose: "sit", x: 632, y: y1 - 4, scale: 0.43, flip: true, fine: false }),
    ),

    // 3. THE HIERODULES' STATEROOM: Unmasking Barbatus & Famulimus beside masked Ossipago & Severian (Ch. 5 ¶32–41)
    K.belongs(
      "tz-out/hierodules",
      C.person("barbatus", { pose: "stand", x: 740, y: y1, scale: 0.46, flip: false, fine: false }),
      C.person("famulimus", { pose: "stand", x: 774, y: y1, scale: 0.46, flip: false, fine: false }),
      ossipagoFigure(802, y1, 0.43),
      C.person("severian", { state: "sailor", pose: "stand", x: 834, y: y1, scale: 0.45, flip: true, fine: false }),
    ),

    // 4. CREW'S QUARTERS (Severian's Crew Cabin): Interrogation & sudden death of Idas (Ch. 7)
    K.belongs(
      "tz-out/idas",
      C.person("severian", { state: "sailor", pose: "stand", x: 562, y: y2, scale: 0.4, flip: false, fine: false }),
      idasFigure(588, y2, 0.4),
    ),

    // 5. COMMON AIRSHAFT: Resting ghostly bat-insect wings & descending Sidero (Ch. 8)
    group(
      glow(smooth([[672, 686], [706, 658], [744, 686], [734, 724], [706, 704], [680, 726]], 10, true), "#d8eef6"),
      facet(smooth([[674, 686], [706, 668], [742, 686], [728, 718], [706, 700], [684, 718]], 10, true), "#b4d4e0", false),
      sideroFigure(708, 788, 0.38, false),
    ),

    // 6. STOREROOM AMBUSH NEAR FORWARD WORKSHOP: Severian & Zak ambushing lagging Purn (Ch. 11 ¶58–71, NO Sidero!)
    K.belongs(
      "tz-out/ambush",
      C.person("severian", { state: "sailor", pose: "strike", x: 980, y: y2, scale: 0.39, flip: false, fine: false }),
      C.person("zak", { pose: "walk", x: 1006, y: y2, scale: 0.44, flip: false, fine: false }),
      purnFigure(1050, y2, 0.39, true),
    ),

    // 7. NARROW ROOM OF SEVERIAN'S SEMBLANCE:
    // Yellow-robed, gem-caped Autarch semblance with golden bacculus (x=778), sailor Severian (x=818),
    // two ragged jiber captors in the line of fire (x=858, 878), and Sidero's violet-fire raid (x=914) cutting down the jibers!
    K.belongs(
      "tz-out/raid",
      softPool(778, y2 - 28, 26, 34, PAL.sunInner, 2, 83),
      C.person(AUTARCH_SEMBLANCE, { pose: "point", x: 778, y: y2, scale: 0.43, flip: false, fine: false }),
      // Radiant golden bacculus orb & sparkling gem studs on the Autarch semblance's cape (Ch. 12 ¶43)
      facet(P.circle(789, y2 - 44, 2.8, 8), PAL.sunCore, false),
      facet(P.diamond(770, y2 - 26, 1.4, 1.8), "#72ecde", false),
      facet(P.diamond(772, y2 - 18, 1.4, 1.8), "#ffdf6e", false),
      facet(P.diamond(769, y2 - 11, 1.4, 1.8), "#9cc6ff", false),
      C.person("severian", { state: "sailor", pose: "strike", x: 816, y: y2, scale: 0.42, flip: false, fine: false }),
      // Barrel-chested ragged jiber leader & little gray-haired interpreter squarely in Sidero's line of fire!
      jiberMutineer(858, y2, 0.43, { barrel: true, flip: false }),
      jiberMutineer(878, y2, 0.37, { barrel: false, flip: true }),
      sideroFigure(914, y2, 0.43, true),
      // Violet-fire fusil blast from Sidero stopping cleanly on the jiber captors (NEVER crossing Severian!)
      softPool(866, y2 - 26, 16, 12, PAL.violetFire, 2, 87),
      glow(P.blade([906, y2 - 26], [856, y2 - 26], 8, 0.2), PAL.violetFire),
      facet(P.blade([906, y2 - 26], [856, y2 - 26], 2.8, 0.14), PAL.violetCore, false),
    ),

    // 8. STARSHIP VIVARIUM / ZAK'S HABITAT: Shaggy Zak inside the glowing circular barrier
    K.belongs(
      "tz-out/vivarium",
      C.person("zak", { pose: "stand", x: 522, y: y3, scale: 0.52, flip: false, fine: false }),
    ),

    // 9. GUNNIE'S MECHANICAL HIDING CRANNY: Gunnie tending injured Severian while Zak watches the doorless entrance (Ch. 10)
    K.belongs(
      "tz-out/gunnie",
      C.person("gunnie", { pose: "kneel", x: 604, y: y3, scale: 0.42, flip: false, fine: false }),
      C.person("severian", { state: "sailor", pose: "sit", x: 628, y: y3, scale: 0.42, flip: true, fine: false }),
      C.person("zak", { pose: "stand", x: 648, y: y3, scale: 0.44, flip: true, fine: false }),
    ),

    // 10. ODDS-AND-ENDS CARGO BAY: Sidero on left end of grillwork catwalk (clear of room title!), Gunnie & snared Zak below!
    K.belongs(
      "tz-out/vivarium",
      sideroFigure(770, L.t3Top + 32, 0.3, false),
      C.person("gunnie", { pose: "walk", x: 836, y: y3 - 10, scale: 0.39, flip: false, fine: false }),
      C.person("zak", { pose: "walk", x: 902, y: y3 - 6, scale: 0.46, flip: true, fine: false }),
      strokes([[[848, y3 - 26], [898, y3 - 18]], [[850, y3 - 22], [904, y3 - 12]]], 1.0, "#141418"),
    ),

    // 11. BOWSPRIT & FLYING JIB STAY: Swordless shipboard Severian rebounding off the silver stay with air-necklace & flung lead coffer (Ch. 2)
    K.belongs(
      "tz-out/bowsprit",
      C.person("severian", { state: "sailor", pose: "fly", hold: null, x: 1256, y: 314, scale: 0.42, flip: true, turn: -24, fine: false }),
      // Gleaming cylinder air-necklace at throat + tumbling grey leaden coffer
      facet(P.circle(1248, 286, 2.2, 8), "#9eeeff", false),
      facet(K.box(1306, 240, 11, 7.5), "#9eaab8", false),
      flat([[1306, 244], [1317, 244]], 1.0, "#464e5a"),
    ),

    // 12. FOREMAST RIGGING VOID DUEL (Ch. 14 ¶22–34):
    // Pistol dead -> zero-g knife-and-air-necklace grapple on a thick rigging cable against a human-faced arctother-clawed jiber!
    K.belongs(
      "tz-sail/voidfight",
      // Thick taut rigging cable running beneath their feet across the foremast shrouds
      flat([[974, 304], [1096, 294]], 2.6, PAL.cable),
      flat([[974, 303], [1096, 293]], 0.9, PAL.sailLit),
      // Lunging shipboard Severian wearing bright air-necklace, driving hunting knife & grabbing jiber's necklace
      C.person("severian", { state: "sailor", pose: "strike", hold: null, x: 1022, y: 300, scale: 0.42, flip: false, turn: 15, fine: false }),
      facet(P.circle(1026, 270, 2.0, 8), "#9ceeff", false), // Severian's air-necklace
      // Gleaming hunting knife blade thrust forward into the grapple + hand reaching for the jiber's air-necklace
      facet([[1033, 275], [1049, 272], [1047, 276], [1033, 278]], "#eef6fc", false),
      flat([[1034, 272], [1050, 267]], 1.4, "#9ceeff"), // air-necklace tug glint!
      // Muscular human-faced jiber gripping the cable with surgically shaped arctother claws
      clawedJiberFigure(1054, 298, 0.43, true),
    ),

    // 13. WEATHER DECK RETURN WATCH: Restored swordless Severian gazing up at the coming White Fountain star (Ch. 23)
    K.belongs(
      "tz-ret/deck",
      C.person("severian", { state: "sailor", pose: "reach", hold: null, x: 1112, y: L.deckY - 6, scale: 0.41, flip: false, fine: false }),
    ),

    // 14. URTH-BOUND TENDER: Swordless shipboard Severian & Burgundofara bracing aboard the plunging tender (Ch. 26–27)
    K.belongs(
      "tz-ret/tender",
      C.person("severian", { state: "sailor", pose: "stand", hold: null, x: 144, y: 744, scale: 0.35, flip: true, turn: -24, fine: false }),
      C.person("burgundofara", { pose: "stand", x: 162, y: 736, scale: 0.35, flip: true, turn: -24, fine: false }),
    ),
  );
}

module.exports = { drawCastScenes };
