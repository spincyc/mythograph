// Sectioned shiprock bedrock mass and excavated subterranean architecture for solar-whorl (standard: 3):
// Mainframe Tunnels arterial corridor, Oratorium Abolitus, Quadrifons' Iron Door,
// Tartaros's Dark Shrine, twin vaulted Division Headquarters & Bio Stasis Hall,
// Ayuntamiento Submarine sea-grotto, and Outer-Hull Lander Bays & Berthed Lander.
// Strictly reference-only: ZERO cast.js vignettes, ZERO K.belongs() story layers.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { PAL, floorY } = require("./whorl-shell");
const { batteredVault } = require("./whorl-surface");
const { group, place, smooth, ribbon, ring, arc, box, times, shape, line, opening, heightAt } = K;
const { facet, pen } = P;

// Continuous lower shiprock bedrock mass running seamlessly from West Pole across
// Viron, Blood's Villa, Lake Limna, Endroad, and up into East Pole, hugging the inner
// hull belly cleanly with geological section hatching (diagonal upper crust, cross deep rock).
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
  const midStratum = smooth(
    [[176, 624], [360, 636], [580, 624], [820, 636], [1020, 622], [1166, 558], [1268, 480]],
    28,
  );
  const deepStratum = smooth(
    [[226, 672], [440, 692], [670, 674], [910, 684], [1072, 642], [1192, 574]],
    28,
  );
  return group(
    shape([...top, ...belly], "foundation", PAL.rockCrust, "diagonal"),
    shape([...midStratum, ...belly.slice(1, -1)], "foundation", PAL.rockDeep, "cross"),
    shape([...deepStratum, ...belly.slice(2, -2)], "foundation", null, "horizontal"),
  );
}

// Layer 10: Excavated Subterranean Chambers inside the sectioned shiprock bedrock.
function drawSubterraneanTunnelsAndLanderBays() {
  const parts = [];

  // 1. MAINFRAME TUNNELS ARTERIAL CORRIDOR NETWORK (cutaway gallery + vault arch ribs)
  const mainSpine = smooth(
    [[282, 676], [358, 682], [452, 688], [558, 674], [652, 662], [748, 662], [848, 666], [898, 674]],
    20,
  );
  const lowerBranch = smooth([[438, 690], [468, 718], [488, 734], [558, 728], [648, 722]], 18);
  const lampXs = [312, 376, 444, 514, 586, 660, 736, 814, 876];

  parts.push(
    shape(ribbon(mainSpine, 19, 19), "masonry", PAL.tunnelWall, null),
    shape(ribbon(mainSpine, 12, 12), "interior", PAL.tunnelHall, null),
    shape(ribbon(lowerBranch, 17, 17), "masonry", PAL.tunnelWall, null),
    shape(ribbon(lowerBranch, 10, 10), "interior", PAL.tunnelHall, null),
    // Subtle ceiling lamp / vault rib markers along the main tunnel gallery
    ...lampXs.map((lx) => {
      const ly = heightAt(mainSpine, lx);
      return group(
        pen([[lx, ly - 5], [lx, ly + 6]], 0.55, { press: [0.8, 0.8] }),
        shape(ring(lx, ly - 0.5, 2.6, 2.0, 8), "glass", PAL.tunnelAccent, null),
      );
    }),
  );

  // 2. ORATORIUM ABOLITUS, QUADRIFONS' IRON DOOR & TARTAROS'S DARK SHRINE
  parts.push(
    // Oratorium Abolitus vaulted shrine below Palatine
    shape(opening(678, 614, 24, 22, "vault"), "masonry", PAL.stoneMid, null),
    shape(opening(681, 617, 18, 17, "vault"), "interior", null, null),
    shape(box(687, 626, 6, 7), "roof", PAL.crimson, null),
    // Quadrifons' Iron Door twin-leaf subterranean portal (tucked cleanly above mainSpine)
    shape(opening(640, 626, 24, 24, "round"), "masonry", PAL.stoneMid, null),
    shape(opening(643, 629, 18, 19, "round"), "metal", PAL.ironMid, null),
    shape(opening(646, 632, 12, 14, "round"), "metal", PAL.ironLit, null),
    pen([[652, 632], [652, 646]], 0.95, { press: [0.9, 0.9] }),
    facet(ring(649, 640, 1.5, 1.5, 6), PAL.sunGold, false),
    facet(ring(655, 640, 1.5, 1.5, 6), PAL.sunGold, false),
    // Tartaros's Subterranean Dark Shrine alcove
    shape(opening(540, 714, 34, 26, "vault"), "masonry", PAL.stoneDk, "cross"),
    shape(opening(545, 718, 24, 20, "vault"), "interior", PAL.stoneShd, null),
    shape(ring(557, 728, 3.2, 3.2, 8), "roof", PAL.crimson, null),
  );

  // 3. TWIN VAULTED CHAMBERS: DIVISION HEADQUARTERS (DORMANT CHEMS) & DOMED BIO STASIS HALL
  // Raised cleanly to y=674..734 so a generous 48–59u solid bedrock band below (y=734..782..794)
  // frames the 2-line 16u title with >=7u clearance above and >=10u clearance from the lower hull arc.
  parts.push(
    // Left vault: Division Headquarters racked dormant chems
    shape(batteredVault(642, 674, 98, 60, 5, { spring: 0.36, n: 12 }), "metal", null, "cross"),
    shape(batteredVault(648, 680, 86, 49, 4, { spring: 0.36, n: 11 }), "interior", null, null),
    ...[694, 705, 716, 727].map((ry) =>
      group(
        line([[656, ry], [726, ry]], 0.95, "deck"),
        times(9, (ci) => shape(box(658 + ci * 7.6, ry - 7.4, 3.6, 6.4), "metal", ci % 2 === 0 ? PAL.ironLit : PAL.ironMid, null)),
      ),
    ),
    // Right vault: Domed Bio Stasis Hall with glass sleeper cylinders
    shape(batteredVault(740, 674, 96, 60, 5, { spring: 0.48, n: 14 }), "metal", null, "cross"),
    shape(batteredVault(746, 680, 84, 49, 4, { spring: 0.48, n: 13 }), "cutaway", null, null),
    pen(arc(788, 701, 38, 14, 180, 360, 12), 0.75, { press: [0.8, 0.8] }),
    ...times(6, (si) => {
      const sx = 754 + si * 12.2;
      return group(
        shape(box(sx, 701, 7.2, 24), "glass", null, null),
        facet(box(sx + 2.0, 705, 3.0, 16), PAL.sunWhite, false),
        shape(box(sx - 1, 725, 9.2, 3.2), "metal", PAL.ironMid, null),
      );
    }),
    // Connecting arched bulkhead doorway between Division HQ & Bio Stasis Hall
    shape(opening(735, 713, 11, 16, "round"), "interior", PAL.tunnelWall, null),
  );

  // 4. AYUNTAMIENTO SUBMARINE IN CURVED LAKESIDE SEA-GROTTO (wave-hatched aquatic basin + flooded shaft)
  const lakeShaft = [
    [914, 628], [944, 628], [954, 666], [912, 666],
  ];
  const seaCaveOuter = smooth(
    [
      [910, 650], [892, 672], [892, 704], [916, 726], [948, 736],
      [982, 726], [1006, 702], [1002, 672], [976, 652], [946, 646],
    ],
    14,
    true,
  );
  const seaCaveWater = smooth(
    [
      [896, 680], [928, 675], [964, 677], [998, 682], [1000, 705],
      [978, 723], [946, 731], [914, 721], [896, 703],
    ],
    14,
    true,
  );
  parts.push(
    // Stone-lined flooded vertical shaft linking Lake Limna's bed cleanly into the sea-grotto
    shape(lakeShaft, "masonry", PAL.stoneMid, "brick"),
    shape([[920, 626], [938, 626], [946, 680], [918, 680]], "water", null, "wave"),
    shape(seaCaveOuter, "cutaway", null, null),
    shape(seaCaveWater, "water", null, "wave"),
    // Seamless flooded mouth entering the grotto water surface
    facet([[920, 628], [938, 628], [946, 680], [918, 680]], PAL.oceanLit, false),
    pen([[920, 632], [918, 678]], 0.8, { press: [0.8, 0.8] }),
    pen([[938, 632], [946, 678]], 0.8, { press: [0.8, 0.8] }),
    pen(smooth([[896, 680], [946, 676], [998, 682]], 10), 0.85, { press: [0.8, 0.8] }),
    place(
      group(
        shape(
          smooth([[-38, 0], [-26, -8.5], [15, -8.5], [34, -4], [40, 0], [34, 4.5], [15, 8.5], [-26, 8.5]], 10, true),
          "metal",
          PAL.ironMid,
          null,
        ),
        facet(smooth([[-32, -2], [-20, -7.5], [15, -7.5], [32, -3], [15, -2], [-22, -2]], 10, true), PAL.ironLit, false),
        shape(box(-7, -17, 15, 9.5), "metal", PAL.ironLit, null),
        pen([[0, -17], [0, -23]], 1.0, { press: [0.9, 0.9] }),
        ...[-18, -7, 4, 15].map((px) => shape(ring(px, 0, 2.2, 2.2, 8), "glass", PAL.sunCore, null)),
        shape([[-36, -7.5], [-44, -11], [-44, 11], [-36, 7.5]], "metal", PAL.ironDk, null),
      ),
      948,
      704,
      { scale: 0.94 },
    ),
    // Subtle architectural cutaway leader connecting the subterranean submarine grotto to its margin title
    line([[978, 724], [1014, 779], [1024, 779]], 0.9, "thread"),
    shape(ring(978, 724, 2.3, 2.3, 8), "metal", PAL.sunGold, null),
  );

  // 5. INTEGRATED VAULTED LAUNCH SILO: LANDER BAYS & BERTHED 30-CUBIT PLANETARY LANDER
  parts.push(
    shape(box(479, 712, 18, 36), "metal", null, "cross"),
    line([[488, 712], [488, 750]], 1.1, "stair"),
    shape(batteredVault(428, 740, 120, 100, 7, { spring: 0.46, n: 16 }), "metal", null, "cross"),
    shape(batteredVault(436, 747, 104, 88, 6, { spring: 0.46, n: 14 }), "cutaway", null, null),
    // Rock-camouflaged hydraulic belly doors parting cleanly at the hull keel
    shape([[436, 835], [458, 835], [448, 851], [428, 845]], "foundation", null, "diagonal"),
    shape([[518, 835], [540, 835], [548, 845], [528, 851]], "foundation", null, "diagonal"),
    // Stepped metal gantry walkways & umbilical cables
    line([[444, 780], [466, 780]], 1.0, "deck"),
    line([[510, 780], [532, 780]], 1.0, "deck"),
    line([[446, 806], [464, 806]], 1.0, "deck"),
    line([[512, 806], [530, 806]], 1.0, "deck"),
    line([[452, 768], [472, 788]], 0.8, "cable"),
    line([[524, 768], [504, 788]], 0.8, "cable"),
    // Drafted 30-cubit Vertical Planetary Lander + glass Crystal Observation Bubble
    place(
      group(
        shape([[-17, 11], [-28, 32], [-13, 24]], "metal", PAL.ironMid, null),
        shape([[17, 11], [28, 32], [13, 24]], "metal", PAL.ironMid, null),
        shape([[-11, -34], [11, -34], [15, -22], [-15, -22]], "metal", PAL.ironDk, null),
        shape([[-15, -22], [15, -22], [19, 20], [11, 32], [-11, 32], [-19, 20]], "metal", PAL.ironLit, null),
        facet([[0, -22], [15, -22], [19, 20], [11, 32], [0, 32]], PAL.ironMid, false),
        pen([[-16, -8], [16, -8]], 0.85, { press: [0.9, 0.9] }),
        pen([[-18, 7], [18, 7]], 0.85, { press: [0.9, 0.9] }),
        shape(box(-7.5, -16, 15, 3.8), "glass", PAL.sunCore, null),
        shape(box(-9.5, -2, 19, 4.2), "glass", PAL.sunGold, null),
        shape(arc(0, 31, 13, 12, 0, 180, 12), "glass", null, null),
        facet(arc(0, 31, 7.5, 7, 0, 180, 10), PAL.sunWhite, false),
      ),
      488,
      796,
      { scale: 0.94 },
    ),
  );

  return group(parts);
}

module.exports = {
  drawUnifiedBedrockMass,
  drawSubterraneanTunnelsAndLanderBays,
};
