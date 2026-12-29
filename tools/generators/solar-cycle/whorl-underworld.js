// Seamless carved subterranean shiprock bedrock (coldfire-forest chiaroscuro craft!),
// Mainframe Tunnels, Division Headquarters & Bio Stasis Hall, Ayuntamiento Submarine
// sea-grotto, Lander Bays & Berthed Lander, plus Solar Cycle cast.js vignettes.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { PAL, floorY, softPool } = require("./whorl-shell");
const { batteredVault } = require("./whorl-surface");
const { group, place, smooth, ribbon, ring, arc, box, times, shape, line, opening } = K;
const { facet, glow, pen, strokes } = P;

// Unified continuous concave lower shiprock mass running seamlessly from West Pole (x=156)
// across Viron, Blood's Villa, Lake Limna, Endroad, and up into East Pole (x=1278),
// hugging the inner asteroid hull belly cleanly with ZERO puzzle seams or vertical cuts!
function drawUnifiedBedrockMass() {
  const top = [
    [154, 574],
    ...times(28, (i) => {
      const x = 196 + (i / 27) * (1080 - 196);
      return [x, floorY(x)];
    }),
    [1144, 520],
    [1206, 476],
    [1268, 422],
    [1288, 456],
  ];
  const belly = smooth(
    [
      [1282, 498], [1212, 586], [1110, 660], [990, 730], [848, 774],
      [646, 794], [454, 778], [302, 724], [192, 644], [148, 590],
    ],
    26,
  );
  // Layered organic geological strata curving gently beneath the surface
  const midStratum = smooth(
    [[176, 624], [360, 636], [580, 624], [820, 636], [1020, 622], [1166, 558], [1268, 480]],
    28,
  );
  const deepStratum = smooth(
    [[226, 672], [440, 692], [670, 674], [910, 684], [1072, 642], [1192, 574]],
    28,
  );
  return group(
    shape([...top, ...belly], "facet", PAL.rockCrust, "diagonal"),
    shape([...midStratum, ...belly.slice(1, -1)], "facet", PAL.rockDeep, "cross"),
    facet([...deepStratum, ...belly.slice(2, -2)], PAL.rockAbyss, false),
  );
}

// Layer 10: Carved Subterranean Chambers inside the unified shiprock mass.
function drawSubterraneanTunnelsAndLanderBays() {
  const parts = [];

  // 1. GREEN-LIT MAINFRAME TUNNELS ARTERY NETWORK
  const mainSpine = smooth(
    [[282, 676], [358, 684], [452, 692], [558, 686], [652, 676], [748, 682], [848, 676], [898, 678]],
    20,
  );
  const lowerBranch = smooth([[438, 694], [468, 722], [488, 738], [558, 732], [648, 728]], 18);
  const lampXs = [312, 376, 444, 514, 586, 660, 736, 814, 876];

  parts.push(
    K.belongs(
      ["whorl-ls2/tunnels", "whorl-ls4/launch"],
      facet(ribbon(mainSpine, 24, 24), PAL.tunnelDk, false),
      facet(ribbon(mainSpine, 16, 16), PAL.tunnelDim, false),
      facet(ribbon(lowerBranch, 20, 20), PAL.tunnelDk, false),
      facet(ribbon(lowerBranch, 13, 13), PAL.tunnelDim, false),
      // Soft bioluminescent creeping green lamp pools
      ...lampXs.map((lx, idx) => {
        const ly = 674 + (idx % 2) * 7;
        return group(
          softPool(lx, ly + 4, 19 + (idx % 3) * 3, 10 + (idx % 2) * 2, PAL.tunnelBright, 2, idx + 31),
          facet(ring(lx, ly, 2.9, 2.0, 7 + (idx % 2)), PAL.tunnelBright, true),
        );
      }),
    ),
  );

  // 2. ORATORIUM ABOLITUS, QUADRIFONS' IRON DOOR & TARTAROS'S DARK SHRINE
  parts.push(
    K.belongs(
      "whorl-ls4/pas",
      softPool(690, 624, 17, 15, PAL.sunCore, 2, 41),
      facet(opening(678, 614, 24, 22, "vault"), PAL.stoneDk, false),
      facet(opening(681, 617, 18, 17, "vault"), PAL.hallGlow, false),
      facet(box(687, 626, 6, 7), PAL.crimson, false),
    ),
    K.belongs(
      "whorl-ss3/viron",
      softPool(652, 650, 17, 17, PAL.sunGold, 2, 43),
      facet(opening(640, 636, 24, 26, "round"), PAL.stoneDk, false),
      facet(opening(643, 639, 18, 21, "round"), PAL.ironDk, false),
      facet(opening(646, 642, 12, 16, "round"), PAL.ironMid, false),
      pen([[652, 642], [652, 658]], 1.0, { tint: PAL.shadeInk, press: [0.8, 0.8] }),
      facet(ring(649, 650, 1.5, 1.5, 6), PAL.sunGold, true),
      facet(ring(655, 650, 1.5, 1.5, 6), PAL.sunGold, true),
    ),
    facet(opening(540, 718, 34, 26, "vault"), PAL.shadeInk, false),
    softPool(557, 731, 10, 9, PAL.crimson, 2, 45),
    facet(ring(557, 731, 3.0, 3.0, 8), PAL.crimson, true),
  );

  // 3. TWIN VAULTED CHAMBERS: DIVISION HEADQUARTERS (DORMANT CHEMS) & DOMED BIO STASIS HALL
  parts.push(
    K.belongs(
      ["whorl-ls2/tunnels", "whorl-ls4/launch"],
      facet(batteredVault(642, 684, 98, 84, 6, { spring: 0.38, n: 12 }), PAL.ironDk, false),
      facet(batteredVault(648, 690, 86, 72, 5, { spring: 0.38, n: 11 }), PAL.tunnelDk, false),
      softPool(691, 728, 38, 28, PAL.tunnelLit, 2, 47),
      ...[712, 728, 744, 758].map((ry) =>
        group(
          line([[656, ry], [726, ry]], 1.0, "deck"),
          times(9, (ci) => facet(box(658 + ci * 7.6, ry - 10, 3.6, 9), ci % 2 === 0 ? PAL.ironLit : PAL.ironMid, false)),
        ),
      ),
      facet(batteredVault(740, 684, 96, 84, 6, { spring: 0.50, n: 14 }), PAL.ironDk, false),
      facet(batteredVault(746, 690, 84, 72, 5, { spring: 0.50, n: 13 }), PAL.voidMid, false),
      facet(arc(788, 718, 40, 22, 180, 360, 12).concat([[828, 718], [748, 718]]), PAL.skyMid, false),
      softPool(788, 738, 38, 26, PAL.windowGlow, 2, 49),
      ...times(6, (si) => {
        const sx = 754 + si * 12.2;
        return group(
          facet(box(sx, 720, 7.2, 38), PAL.windowGlow, false),
          facet(box(sx + 1.8, 724, 3.4, 30), PAL.sunWhite, false),
          facet(box(sx - 1, 758, 9.2, 3.8), PAL.ironLit, false),
        );
      }),
      facet(opening(735, 740, 11, 20, "round"), PAL.tunnelBright, false),
    ),
  );

  // 4. AYUNTAMIENTO SUBMARINE IN CURVED LAKESIDE SEA-CAVE (natural rocky sea-grotto carved
  // obliquely beneath Scylla's cliffside depths — zero vertical pipe or flat-bottomed tank!)
  const seaCaveOuter = smooth(
    [
      [898, 624], [902, 648], [890, 676], [892, 706], [916, 728],
      [948, 738], [982, 728], [1006, 704], [1002, 674], [978, 654],
      [950, 646], [936, 624],
    ],
    14,
    true,
  );
  const seaCaveWater = smooth(
    [
      [896, 682], [928, 676], [964, 678], [998, 684], [1000, 706],
      [978, 724], [946, 732], [914, 722], [896, 704],
    ],
    14,
    true,
  );
  const seaCaveFloor = smooth(
    [[908, 722], [928, 728], [952, 724], [974, 728], [992, 718], [976, 734], [946, 738], [916, 732]],
    10,
    true,
  );
  parts.push(
    K.belongs(
      ["whorl-ls2/submarine", "whorl-ls2/tunnels"],
      facet(seaCaveOuter, PAL.lakeAbyss, false),
      // Subtle rocky overhang lip inside the sea-cave dome
      facet(smooth([[902, 666], [926, 656], [954, 654], [982, 662], [996, 676], [972, 666], [944, 662], [916, 668]], 10, true), PAL.rockDeep, false),
      shape(seaCaveWater, "water", PAL.lakeMid, "wave"),
      facet(seaCaveFloor, PAL.lakeDk, false),
      softPool(948, 704, 42, 18, PAL.sunGold, 2, 51),
      strokes([[[910, 687], [936, 686]], [[954, 686], [986, 687]]], 0.85, PAL.lakeLt),
      place(
        group(
          facet(
            smooth([[-38, 0], [-26, -8.5], [15, -8.5], [34, -4], [40, 0], [34, 4.5], [15, 8.5], [-26, 8.5]], 10, true),
            PAL.ironDk,
            false,
          ),
          facet(smooth([[-32, -2], [-20, -7.5], [15, -7.5], [32, -3], [15, -2], [-22, -2]], 10, true), PAL.ironLit, false),
          facet(box(-7, -17, 15, 9.5), PAL.ironMid, false),
          pen([[0, -17], [0, -23]], 1.0, { tint: PAL.ironLit, press: [0.8, 0.8] }),
          ...[-18, -7, 4, 15].map((px) => facet(ring(px, 0, 2.2, 2.2, 8), PAL.sunCore, true)),
          facet([[-36, -7.5], [-44, -11], [-44, 11], [-36, 7.5]], PAL.ironMid, false),
        ),
        948,
        704,
        { scale: 0.94 },
      ),
    ),
  );

  // 5. INTEGRATED VAULTED LAUNCH SILO: LANDER BAYS & BERTHED 30-CUBIT PLANETARY LANDER
  // Positioned cleanly at x=488 so centered THE WHORL title sits symmetrically beneath the keel!
  parts.push(
    K.belongs(
      ["whorl-ls4/launch", "whorl-ls2/tunnels"],
      facet(box(479, 712, 18, 36), PAL.ironDk, false),
      line([[488, 712], [488, 750]], 1.1, "stair"),
      shape(batteredVault(428, 740, 120, 100, 7, { spring: 0.46, n: 16 }), "metal", PAL.ironDk, "cross"),
      facet(batteredVault(436, 747, 104, 88, 6, { spring: 0.46, n: 14 }), PAL.voidMid, false),
      softPool(488, 798, 42, 38, PAL.windowGlow, 3, 53),
      // Rock-camouflaged hydraulic belly doors parting open to starlit space
      facet([[436, 835], [458, 835], [448, 851], [428, 845]], PAL.rockDeep, false),
      facet([[518, 835], [540, 835], [548, 845], [528, 851]], PAL.rockDeep, false),
      // Stepped metal gantry walkways & umbilical cables
      line([[444, 780], [466, 780]], 1.0, "deck"),
      line([[510, 780], [532, 780]], 1.0, "deck"),
      line([[446, 806], [464, 806]], 1.0, "deck"),
      line([[512, 806], [530, 806]], 1.0, "deck"),
      strokes([[[452, 768], [472, 788]], [[524, 768], [504, 788]]], 0.75, PAL.ironLit),
      // Sculpted 30-cubit Vertical Planetary Lander + luminous Crystal Observation Bubble!
      place(
        group(
          facet([[-17, 11], [-28, 32], [-13, 24]], PAL.ironMid, false),
          facet([[17, 11], [28, 32], [13, 24]], PAL.ironMid, false),
          facet([[-11, -34], [11, -34], [15, -22], [-15, -22]], PAL.ironDk, false),
          facet([[-15, -22], [15, -22], [19, 20], [11, 32], [-11, 32], [-19, 20]], PAL.ironLit, false),
          facet([[0, -22], [15, -22], [19, 20], [11, 32], [0, 32]], PAL.ironMid, false),
          strokes([[[-16, -8], [16, -8]], [[-18, 7], [18, 7]]], 0.85, PAL.ironDk),
          facet(box(-7.5, -16, 15, 3.8), PAL.sunCore, false),
          facet(box(-9.5, -2, 19, 4.2), PAL.sunGold, false),
          softPool(0, 34, 18, 14, PAL.windowGlow, 2, 55),
          facet(arc(0, 31, 13, 12, 0, 180, 12), PAL.windowGlow, false),
          facet(arc(0, 31, 7.5, 7, 0, 180, 10), PAL.sunWhite, false),
        ),
        488,
        796,
        { scale: 0.94 },
      ),
    ),
  );

  return group(parts);
}

// Layer 11: Canonical Solar Cycle cast.js figures & Sacred Window motifs!
function drawCastVignettes() {
  const mY = floorY(346);
  const oY = floorY(452);
  const aY = floorY(562);
  const vY = floorY(806);
  const endY = floorY(1054);

  return group(
    // 1. Sun Street Manteion: young Patera Silk (enlightened augur) + perched Oreb on the roof!
    K.belongs(
      ["whorl-ls1/ballcourt", "whorl-ls4/siyuf"],
      C.person("patera-silk", { state: "augur", pose: "reach", x: 356, y: mY - 2, scale: 0.34, flip: true, fine: false }),
      C.oreb({ pose: "perched", x: 347, y: mY - 73, scale: 0.52, flip: false }),
    ),

    // 2. Orchid's Yellow House: Chenille & radiant Kypris Sacred Window!
    K.belongs(
      "whorl-ls1/orchid",
      C.sacredWindow("kypris", { x: 445, y: oY - 31, w: 46, h: 52, scale: 0.28, frame: true }),
      C.person("chenille", { pose: "stand", x: 438, y: oY - 2, scale: 0.3, flip: false, fine: false }),
    ),

    // 3. The Alambrera breach: armored General Maytera Mint rallying Viron's revolt!
    K.belongs(
      "whorl-ls3/revolt",
      C.person("maytera-mint", { state: "general", pose: "point", x: 528, y: aY + 6, scale: 0.36, flip: false, fine: false }),
    ),

    // 4. Caldé's Palace terrace: Patera Silk vested as Caldé of Viron!
    K.belongs(
      ["whorl-ls3/calde", "whorl-ls4/siyuf"],
      C.person("patera-silk", { state: "calde", pose: "stand", x: 652, y: 496, scale: 0.34, flip: false, fine: false }),
    ),

    // 5. Prolocutor's Palace / Oratorium Abolitus: Prolocutor Quetzal & resurrected two-headed Pas Sacred Window!
    K.belongs(
      "whorl-ls4/pas",
      C.person("prolocutor-quetzal", { pose: "stand", x: 686, y: 522, scale: 0.3, flip: true, fine: false }),
      C.sacredWindow("pas", { x: 690, y: 624, w: 50, h: 58, scale: 0.3, frame: true }),
    ),

    // 6. Blood's Villa: heavy crime lord Blood & floating astral Mucor above the conservatory!
    K.belongs(
      ["whorl-ls1/villa", "whorl-ls3/calde"],
      C.person("blood", { pose: "stand", x: 816, y: vY, scale: 0.32, flip: true, fine: false }),
      C.person("mucor", { state: "astral", pose: "float", x: 792, y: vY - 20, scale: 0.28, flip: false, fine: false }),
    ),

    // 7. Mainframe Tunnels: broad-shouldered Auk with glowing tunnel lamp!
    K.belongs(
      ["whorl-ls2/tunnels", "whorl-ls4/launch"],
      C.person("auk", { pose: "walk", x: 454, y: 706, scale: 0.33, flip: false, fine: false }),
    ),

    // 8. East Pole Mainframe Pylon: radiant Pas motif at the heart of Mainframe!
    K.belongs(
      "whorl-ls4/mainframe",
      C.sacredWindow("pas", { x: 1284, y: 304, w: 54, h: 64, scale: 0.42, frame: false }),
    ),

    // 9. Darkday Endroad: weathered SilkHorn, towering blind Pig & true-scale flying Oreb!
    K.belongs(
      ["whorl-ss3/darkday", "whorl-ss3/viron"],
      C.person("silkhorn", { state: "whorl", pose: "walk", x: 1034, y: endY + 2, scale: 0.31, flip: true, fine: false }),
      C.person("pig", { state: "blind", pose: "stand", x: 1058, y: endY, scale: 0.29, flip: true, fine: false }),
      C.oreb({ pose: "fly", x: 1028, y: endY - 29, scale: 0.24, flip: true }),
    ),

    // 10. West Pole Reactor & Viewing Room: SilkHorn & sighted Pig restored by West Pole surgery!
    K.belongs(
      "whorl-ss3/westpole",
      C.person("silkhorn", { state: "traveler", pose: "stand", x: 118, y: 458, scale: 0.29, flip: false, fine: false }),
      C.person("pig", { state: "sighted", pose: "stand", x: 156, y: 458, scale: 0.27, flip: true, fine: false }),
    ),

    // 11. Lake Limna / Cenoby: chem sibyl Maytera Marble!
    K.belongs(
      "whorl-ls2/submarine",
      C.person("maytera-marble", { pose: "stand", x: 418, y: floorY(418) - 1, scale: 0.3, flip: false, fine: false }),
    ),
  );
}

module.exports = {
  drawUnifiedBedrockMass,
  drawSubterraneanTunnelsAndLanderBays,
  drawCastVignettes,
};
