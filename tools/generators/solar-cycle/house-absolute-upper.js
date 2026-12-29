// Carved dark subterranean bedrock & unified architectural masonry palace shell
// plus Tiers 1 & 2 of House Absolute:
// - Continuous subterranean floor plates, stone piers, and arched stair landings
//   joining every chamber cleanly (ZERO dead-end ladders or floating boxes!)
// - Well of Green Chimes opening directly onto the left Apotropaic vestibule
// - Upper Picture Gallery (5 bespoke Wolfean canvases, classical amphorae, Rudesind)
// - Chamber of the Picture (forced-perspective trapezoidal room + clean ceiling bar
//   matching Picture Gallery + concealed passage up to the Vatic Fountain hillock)
// - Well of Orchids (tiered sunken floral grotto with carved arcades & orchid vines)
// - Recessed stone-vaulted estimated chambers: Hypogeum Abscititious, Hypotherm Classis,
//   and Thecla's Mirrored Childhood Chamber (no unexplained dashed boxes!)
// - Hypogeum Apotropaic & low-ceilinged Antechamber (dropped tile ceiling exposing
//   older vaulted fresco, silver ration cart, twin stairs & closets)
// - Second House & Secret House connected cleanly down to the Hypogeum Amaranthine
//   velvet arras AND right to the hillock stair & Arched Loggia over Path of Air!
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { PAL, ROOMS, groundY, chamberFrame, flutedColumn, palaceLamp, livingStatue, praetorian, sculptedFigure } = require("./house-absolute-pal");
const { group, smooth, rough, ribbon, ring, arc, box, times, dice, shade, shape, line, opening } = K;
const { facet, soft, shadow, glow, pen, strokes, joined } = P;

// Massive dark carved subterranean earth & unified buried imperial palace masonry shell
// with continuous stone floor-plates, vertical piers, and recessed carved corridors.
function drawSubterraneanBedrock() {
  const top = times(71, (i) => [i * 20, groundY(i * 20) + 12]);
  const midStratum = smooth([[0, 444], [260, 438], [560, 448], [860, 440], [1160, 448], [1400, 442]], 36);
  const deepStratum = smooth([[0, 646], [300, 652], [660, 642], [1000, 650], [1260, 644], [1400, 650]], 36);

  // Architectural stone masonry courses etched subtly across the unified buried palace wall
  const courseLines = [];
  for (let cy = 296; cy <= 936; cy += 22) {
    courseLines.push([[46, cy], [1372, cy]]);
  }

  // Sculpted geological bedrock strata, shale ledges & cleaved rock facets along the earth cutaway margins
  const leftShale1 = rough([[0, 272], [44, 278], [40, 344], [28, 366], [0, 358]], { amp: 2.6, seed: 401, levels: 1 });
  const leftShale2 = rough([[0, 388], [38, 396], [42, 474], [22, 502], [0, 494]], { amp: 2.8, seed: 409, levels: 1 });
  const leftShale3 = rough([[0, 526], [44, 534], [38, 634], [18, 658], [0, 650]], { amp: 3.0, seed: 419, levels: 1 });
  const leftShale4 = rough([[0, 684], [42, 692], [36, 804], [24, 838], [0, 826]], { amp: 2.9, seed: 431, levels: 1 });
  const leftShale5 = rough([[0, 854], [46, 862], [44, 944], [0, 956]], { amp: 2.4, seed: 439, levels: 1 });
  const rightShale1 = rough([[1374, 276], [1400, 268], [1400, 392], [1376, 386]], { amp: 2.4, seed: 443, levels: 1 });
  const rightShale2 = rough([[1374, 424], [1400, 418], [1400, 588], [1374, 578]], { amp: 2.7, seed: 449, levels: 1 });
  const rightShale3 = rough([[1374, 622], [1400, 616], [1400, 812], [1376, 802]], { amp: 2.8, seed: 457, levels: 1 });
  const rightShale4 = rough([[1374, 834], [1400, 828], [1400, 958], [1370, 948]], { amp: 2.5, seed: 461, levels: 1 });
  const subTurfLedgeL = rough([[186, 266], [392, 268], [556, 274], [552, 290], [188, 288]], { amp: 2.2, seed: 467, levels: 1 });
  const subTurfLedgeM = rough([[596, 266], [826, 274], [822, 290], [598, 288]], { amp: 2.1, seed: 479, levels: 1 });
  const subTurfLedgeR = rough([[1046, 268], [1226, 264], [1222, 286], [1048, 288]], { amp: 2.1, seed: 487, levels: 1 });
  const deepBedrockL = rough([[46, 938], [344, 936], [628, 940], [648, 960], [42, 960]], { amp: 2.2, seed: 491, levels: 1 });
  const deepBedrockR = rough([[692, 936], [1042, 938], [1368, 936], [1374, 960], [688, 960]], { amp: 2.2, seed: 499, levels: 1 });
  const bedrockFissures = [
    [[4, 314], [22, 320], [36, 312]],
    [[6, 442], [28, 450], [40, 444]],
    [[4, 588], [24, 594], [38, 586]],
    [[6, 748], [26, 756], [38, 746]],
    [[1378, 336], [1390, 342], [1398, 334]],
    [[1378, 504], [1389, 512], [1398, 506]],
    [[1378, 718], [1390, 726], [1398, 718]],
    [[122, 948], [268, 951], [412, 947]],
    [[792, 948], [984, 952], [1226, 948]],
  ];

  // Continuous horizontal limestone entablatures linking all subterranean levels into ONE palace!
  const tierBands = [
    facet(box(194, 412, 1170, 5), PAL.rockFace, false),
    facet(box(194, 460, 1170, 4), PAL.stoneDk, false),
    facet(box(164, 614, 1204, 5), PAL.rockFace, false),
    facet(box(164, 656, 1204, 4), PAL.stoneDk, false),
  ];

  // Carved subterranean connecting passages & stair shafts embedded directly in the stone mass!
  const connectingCorridors = group(
    // 1. Concealed Second House passage rising from Chamber of the Picture (x=834) up to Vatic Fountain hillock (x=850, y=252)
    facet(box(834, 344, 24, 38), PAL.hallBack, false),
    facet(box(840, 254, 16, 126), PAL.hallBack, false),
    line([[848, 256], [848, 378]], 1.2, "stair"),
    // 2. Concealed Second House stair descending from Chamber of the Picture (x=834) right into Secret House (x=918)!
    facet(box(834, 412, 108, 16), PAL.rockAbyss, false),
    facet(box(922, 412, 20, 56), PAL.hallBack, false),
    line([[932, 414], [932, 466]], 1.2, "stair"),
    // 3. Concealed Secret House hillock passage descending from Blue Chalcedony Obelisk hillock (x=1330, y=246)
    //    down the eastern rock shaft (x=1358), turning left into Secret House (y=424..446 -> x=1089),
    //    and continuing down as a flooded seaward tributary sluice (x=1356..1370, y=442..674) right into
    //    the bursting lapis-and-silver floodgates of Hypogeum Amaranthine!
    facet(box(1356, 246, 15, 198), PAL.hallBack, false),
    line([[1363, 248], [1363, 442]], 1.15, "stair"),
    facet(box(1078, 424, 293, 18), PAL.hallBack, false),
    facet(box(1078, 424, 22, 44), PAL.hallBack, false),
    line([[1089, 426], [1089, 466]], 1.15, "stair"),
    facet(box(1356, 442, 15, 232), PAL.seaAbyss, false),
    facet(box(1359, 444, 9, 230), PAL.seaDk, false),
    pen([[1363, 448], [1364, 520], [1362, 600], [1363, 672]], 1.4, { tint: PAL.seaMid }),
    // 4. Concealed Secret House passage dropping from Secret House floor (x=936, y=616), running horizontally
    //    below Thecla's chamber (y=626..654), and plunging cleanly behind the Hypogeum Amaranthine velvet arras (x=766)!
    facet(box(926, 614, 24, 38), PAL.hallBack, false),
    line([[938, 616], [938, 650]], 1.25, "stair"),
    facet(box(756, 632, 194, 20), PAL.hallBack, false),
    facet(box(756, 632, 24, 40), PAL.hallBack, false),
    line([[768, 636], [768, 672]], 1.25, "stair"),
  );

  return group(
    shape([...top, [1400, 960], [0, 960]], "foundation", PAL.rockMid, "diagonal"),
    facet([...midStratum, [1400, 960], [0, 960]], PAL.rockDeep, false),
    facet([...deepStratum, [1400, 960], [0, 960]], PAL.rockAbyss, false),
    // Layered geological shale & bedrock cleavage facets along the cutaway earth margins
    facet(leftShale1, PAL.rockFace, false),
    facet(leftShale2, PAL.rockMid, false),
    facet(leftShale3, PAL.rockFace, false),
    facet(leftShale4, PAL.rockDeep, false),
    facet(leftShale5, PAL.rockFace, false),
    facet(rightShale1, PAL.rockFace, false),
    facet(rightShale2, PAL.rockMid, false),
    facet(rightShale3, PAL.rockDeep, false),
    facet(rightShale4, PAL.rockFace, false),
    facet(subTurfLedgeL, PAL.rockFace, false),
    facet(subTurfLedgeM, PAL.rockFace, false),
    facet(subTurfLedgeR, PAL.rockFace, false),
    facet(deepBedrockL, PAL.rockDeep, false),
    facet(deepBedrockR, PAL.rockDeep, false),
    strokes(bedrockFissures, 0.75, PAL.stoneDk),
    // Tier-aligned masonry backing blocks: top starts at y=294 (clear of Blue Chalcedony Obelisk),
    // upper split at x=948/952 hides behind Well of Orchids & empty stone (ZERO vertical seam through
    // Painted room traps Severian!), and the central x=762/766 structural pier cleanly begins at y=462!
    shape(box(44, 294, 904, 168), "masonry", PAL.rockDeep, "brick"),
    shape(box(952, 294, 422, 168), "masonry", PAL.rockDeep, "brick"),
    shape(box(44, 462, 718, 478), "masonry", PAL.rockDeep, "brick"),
    shape(box(766, 462, 608, 478), "masonry", PAL.rockDeep, "brick"),
    facet([[44, 646], [1374, 646], [1374, 940], [44, 940]], PAL.rockAbyss, false),
    strokes(courseLines, 0.45, PAL.rockFace),
    ...tierBands,
    connectingCorridors,
  );
}

// 1. WELL OF GREEN CHIMES (Far Left Chasm: x = 46..184, y = 262..548)
function drawWellOfGreenChimes() {
  const { x, y, w, h } = ROOMS.greenChimes;
  const leftWall = rough(
    [[x + 28, y - 4], [x + 14, y + 66], [x + 8, y + 146], [x + 4, y + 224], [x + 12, y + h]],
    { amp: 4.5, seed: 111, levels: 1 },
  );
  const rightWall = rough(
    [[x + w - 26, y - 4], [x + w - 12, y + 72], [x + w - 6, y + 156], [x + w - 2, y + 224], [x + w - 4, y + h]],
    { amp: 4.5, seed: 112, levels: 1 },
  );
  const cavernPoly = [...leftWall, ...rightWall.slice().reverse()];

  const rimStatues = [
    livingStatue(x + 20, y - 2, 0.24),
    livingStatue(x + 36, y - 4, 0.22),
    livingStatue(x + w - 34, y - 4, 0.22, { flip: true }),
    livingStatue(x + w - 18, y - 2, 0.24, { flip: true }),
  ];

  const stepPts = smooth([[x + 34, y + 8], [x + 24, y + 78], [x + 32, y + 154], [x + 22, y + 226], [x + 46, y + h - 8]], 14);
  const ferns = [
    [[x + 28, y + 4], [x + 42, y + 26], [x + 34, y + 36], [x + 24, y + 16]],
    [[x + w - 26, y + 4], [x + w - 42, y + 28], [x + w - 32, y + 38], [x + w - 20, y + 18]],
    [[x + 22, y + 34], [x + 38, y + 54], [x + 28, y + 60], [x + 18, y + 44]],
  ];
  const fungi = [
    [x + 18, y + 172, 3.4], [x + 24, y + 204, 2.8], [x + 16, y + 242, 3.2],
    [x + w - 18, y + 162, 3.0], [x + w - 22, y + 196, 3.6], [x + w - 16, y + 234, 2.7],
    [x + 56, y + 276, 3.2], [x + 112, y + 278, 3.5],
  ];
  const gx = x + w * 0.52, gy = y + 166;
  const gongs = [
    [gx - 18, gy + 28, 8.5, 12.5],
    [gx, gy + 38, 12, 16],
    [gx + 19, gy + 26, 8, 11.5],
    [gx - 9, gy + 58, 9.5, 13.5],
    [gx + 11, gy + 56, 9, 12.5],
  ];

  return group(
    facet(cavernPoly, PAL.rockAbyss, false),
    glow([[x + 32, y], [x + w - 32, y], [x + w - 14, y + 160], [x + 14, y + 160]], PAL.skyLow),
    facet(joined(ferns), PAL.turfDark, false),
    line(stepPts, 1.35, "stair"),
    ...fungi.map(([fx, fy, fr], i) =>
      group(
        glow(ring(fx, fy, fr * 3.1, fr * 2.1, 7 + (i % 4)), PAL.fungusGlow),
        facet(ring(fx, fy, fr, fr * 0.68, 7 + ((i + 1) % 3)), PAL.fungusGlow, true),
      ),
    ),
    glow(ring(gx, gy + 44, 42, 46, 13), PAL.verdigrisLit),
    strokes(
      [
        [[gx - 28, gy], [gx + 28, gy]],
        [[gx - 24, gy], [gx - 24, gy + 86]],
        [[gx + 24, gy], [gx + 24, gy + 86]],
        [[gx - 24, gy + 18], [gx + 24, gy + 18]],
      ],
      1.6,
      PAL.verdigrisMid,
    ),
    ...gongs.map(([cx, cy, rx, ry], gi) =>
      group(
        pen([[cx, gy + 18], [cx, cy - ry]], 0.8, { tint: PAL.verdigrisLit, curved: false }),
        facet(ring(cx, cy, rx, ry, 11 + (gi % 3)), PAL.verdigrisDk, true),
        facet(ring(cx - 1.5, cy - 1.5, rx * 0.68, ry * 0.68, 9 + (gi % 3)), PAL.verdigrisLit, true),
        facet(ring(cx, cy, rx * 0.24, ry * 0.24, 7), PAL.lampGold, true),
      ),
    ),
    // Connecting arched oak-and-bronze portal straight into the left Apotropaic vestibule (x=180..204)!
    facet(box(x + w - 8, y + h - 46, 30, 48), PAL.hallBack, false),
    facet(arc(x + w + 2, y + h - 30, 12, 16, 180, 360, 10).concat([[x + w + 14, y + h + 2], [x + w - 10, y + h + 2]]), PAL.barkDark, false),
    facet(arc(x + w + 2, y + h - 28, 9, 13, 180, 360, 9).concat([[x + w + 11, y + h], [x + w - 7, y + h]]), PAL.barkMid, false),
    strokes([[[x + w - 7, y + h - 24], [x + w + 11, y + h - 24]], [[x + w - 7, y + h - 10], [x + w + 11, y + h - 10]]], 1.2, PAL.verdigrisLit),
    ...rimStatues,
  );
}

// 2. UPPER PICTURE GALLERY (x = 204..622, y = 300..406) — stair moved cleanly left to x=218 (ZERO collision with text!)
function drawPictureGallery() {
  const { x, y, w, h } = ROOMS.pictureGallery;
  const floor = y + h;
  const framed = (px, py, pw, ph, bg, art) =>
    group(
      facet(box(px - 3, py - 3, pw + 6, ph + 6), PAL.lampAmber, false),
      facet(box(px - 1.5, py - 1.5, pw + 3, ph + 3), PAL.lampGold, false),
      facet(box(px, py, pw, ph), bg, false),
      art,
    );
  const p1 = framed(
    x + 60, y + 36, 36, 44, PAL.skyTop,
    group(
      facet(box(x + 65, y + 54, 7, 26), PAL.stoneDk, false),
      facet(box(x + 74, y + 48, 8, 32), PAL.stoneMid, false),
      facet(box(x + 84, y + 58, 6, 22), PAL.stoneDk, false),
      facet(P.diamond(x + 70, y + 44, 2.2), PAL.lampCore, false),
    ),
  );
  const p2 = framed(
    x + 130, y + 34, 42, 46, PAL.amaranthDk,
    group(
      facet(ring(x + 151, y + 50, 6.2, 7.6, 10), PAL.hallLit, true),
      facet(arc(x + 151, y + 48, 7.2, 7.0, 175, 365, 9), PAL.rockAbyss, false),
      facet([[x + 138, y + 80], [x + 142, y + 60], [x + 160, y + 60], [x + 164, y + 80]], PAL.skyMid, false),
      facet([[x + 145, y + 60], [x + 151, y + 68], [x + 157, y + 60]], PAL.lampGold, false),
    ),
  );
  const p3 = framed(
    x + 206, y + 36, 38, 44, PAL.seaAbyss,
    group(
      facet([[x + 206, y + 68], [x + 224, y + 65], [x + 244, y + 69], [x + 244, y + 80], [x + 206, y + 80]], PAL.seaMid, false),
      facet([[x + 214, y + 68], [x + 236, y + 68], [x + 232, y + 74], [x + 218, y + 74]], PAL.barkDark, false),
      facet([[x + 225, y + 44], [x + 234, y + 64], [x + 222, y + 64]], PAL.hallCream, false),
    ),
  );
  const p4 = framed(
    x + 284, y + 34, 44, 46, PAL.rockAbyss,
    group(
      facet(smooth([[x + 284, y + 66], [x + 306, y + 64], [x + 328, y + 67], [x + 328, y + 80], [x + 284, y + 80]], 10), PAL.stoneMid, false),
      facet(ring(x + 316, y + 45, 5.4, 5.4, 10), PAL.chalcedonyLit, true),
      facet(box(x + 298, y + 49, 8.5, 19), PAL.marbleLt, false),
      facet(ring(x + 302.2, y + 46, 3.8, 4.0, 8), PAL.mirrorFlash, true),
      pen([[x + 310, y + 42], [x + 310, y + 68]], 1.1, { tint: PAL.lampGold, curved: false }),
      facet(box(x + 310, y + 43, 8, 5.5), PAL.lampGold, false),
    ),
  );
  const p5 = framed(
    x + 356, y + 36, 36, 44, PAL.skyDusk,
    group(
      facet(ring(x + 374, y + 54, 7.5, 7.5, 10), PAL.sunCrimson, true),
      facet([[x + 356, y + 66], [x + 370, y + 60], [x + 382, y + 63], [x + 392, y + 59], [x + 392, y + 80], [x + 356, y + 80]], PAL.turfDeep, false),
    ),
  );

  const urn = (ux, hScale = 1) =>
    group(
      facet(box(ux - 5.2, floor - 22, 10.4, 22), PAL.stonePale, false),
      facet(box(ux - 6.2, floor - 24, 12.4, 2.5), PAL.hallCream, false),
      facet(
        smooth(
          [
            [ux - 3, floor - 24], [ux - 5.6 * hScale, floor - 31], [ux - 4.4 * hScale, floor - 37],
            [ux - 2.2, floor - 41], [ux + 2.2, floor - 41], [ux + 4.4 * hScale, floor - 37],
            [ux + 5.6 * hScale, floor - 31], [ux + 3, floor - 24],
          ],
          4,
          true,
        ),
        PAL.hallLit,
        false,
      ),
      facet(box(ux - 3.4, floor - 42, 6.8, 2), PAL.lampGold, false),
    );

  return group(
    chamberFrame(x, y, w, h, { thick: 6 }),
    facet(box(x, y, w, h), PAL.hallWarm, false),
    facet(box(x, y, w, 24), PAL.hallBack, false),
    facet(box(x, floor - 12, w, 12), PAL.amaranthDk, false),
    line([[x, floor], [x + w, floor]], 1.8, "deck"),
    palaceLamp(x + 106, y + 2, 16, { coneW: 74, coneH: 82, seed: 1 }),
    palaceLamp(x + 304, y + 2, 16, { coneW: 76, coneH: 82, seed: 2 }),
    palaceLamp(x + 384, y + 2, 16, { coneW: 58, coneH: 82, seed: 3 }),
    p1, p2, p3, p4, p5,
    urn(x + 110, 1.0),
    urn(x + 186, 1.06),
    urn(x + 262, 0.96),
    urn(x + 340, 1.03),
    // Broad ceremonial stone stair tucked at far left x=208..236 descending straight onto the left Apotropaic landing!
    facet(box(x + 6, floor, 30, 62), PAL.hallBack, false),
    line([[x + 21, floor - 2], [x + 21, floor + 62]], 1.6, "stair"),
    strokes(
      [
        [[x + 294, floor], [x + 304, floor - 38]],
        [[x + 316, floor], [x + 306, floor - 38]],
        [[x + 297, floor - 12], [x + 313, floor - 12]],
        [[x + 300, floor - 24], [x + 310, floor - 24]],
      ],
      1.3,
      PAL.hallLit,
    ),
    sculptedFigure(x + 304, floor - 36, { scale: 0.34, flip: false, robe: PAL.stoneMid, hair: PAL.stonePale }),
    C.person("severian", { state: "journeyman", pose: "stand", x: x + 248, y: floor, scale: 0.48, flip: false, fine: false }),
  );
}

// 3. CHAMBER OF THE PICTURE (Second House, x = 642..834, y = 300..406)
// Dark upper ceiling frieze matches Picture Gallery so "Chamber of the Picture" sits cleanly INSIDE its room!
function drawChamberOfThePicture() {
  const { x, y, w, h } = ROOMS.chamberPicture;
  const floor = y + h;
  const trapRoom = [[x, y + 22], [x + w, y + 34], [x + w, floor - 16], [x, floor]];
  const backWall = [[x + w - 42, y + 30], [x + w, y + 34], [x + w, floor - 16], [x + w - 42, floor - 12]];
  return group(
    chamberFrame(x, y, w, h, { thick: 6 }),
    facet(box(x, y, w, h), PAL.rockAbyss, false),
    // Matching calm dark upper vault frieze for the title "Chamber of the Picture"
    facet(box(x, y, w, 24), PAL.hallBack, false),
    facet(trapRoom, PAL.hallWarm, false),
    facet([[x, floor], [x + w, floor - 16], [x + w - 42, floor - 12], [x, floor - 12]], PAL.amaranthDk, false),
    facet(backWall, PAL.hallStone, false),
    glow([[x + 12, y + 26], [x + w - 12, y + 36], [x + w - 12, floor - 20], [x + 12, floor - 8]], PAL.lampAmber),
    // Metal-wired deceptive doorway linking left directly from Picture Gallery!
    facet(box(x - 18, y + 28, 20, h - 28), PAL.hallBack, false),
    strokes(times(7, (i) => [[x - 14, y + 34 + i * 10], [x + 2, y + 34 + i * 10]]), 1.1, PAL.lampGold),
    // Glowing glass-topped cipher table & tall eclipse cabinet holding the silver mirror-book
    facet(box(x + 92, floor - 30, 34, 4), PAL.mirrorFlash, false),
    glow(ring(x + 109, floor - 32, 17, 11, 11), PAL.mirrorGlass),
    facet(box(x + 95, floor - 26, 3, 18), PAL.barkDark, false),
    facet(box(x + 120, floor - 26, 3, 18), PAL.barkDark, false),
    facet(box(x + w - 36, y + 36, 26, 48), PAL.barkDark, false),
    facet(box(x + w - 33, y + 39, 20, 42), PAL.chalcedonyDk, false),
    facet(ring(x + w - 23, y + 56, 6.6, 6.6, 11), PAL.lampGold, true),
    facet(ring(x + w - 21, y + 56, 5.2, 5.2, 9), PAL.rockAbyss, true),
    C.person("severian", { state: "journeyman", pose: "stand", x: x + 44, y: floor - 2, scale: 0.46, flip: false, fine: false }),
    C.person("old-autarch", { pose: "stand", x: x + 138, y: floor - 10, scale: 0.44, flip: true, fine: false }),
  );
}

// 4. WELL OF ORCHIDS (x = 858..1056, y = 292..416) — luminous tiered floral court grotto!
function drawWellOfOrchids() {
  const { x, y, w, h } = ROOMS.wellOrchids;
  const floor = y + h;
  const cx = x + w * 0.5;
  const vine = (vx, vy0, len, blossoms, seed) => {
    const rnd = dice(seed);
    const stem = smooth([[vx, vy0], [vx + rnd(-4, 4), vy0 + len * 0.45], [vx + rnd(-5, 5), vy0 + len]], 10);
    return group(
      pen(stem, 1.1, { tint: PAL.turfBright }),
      ...blossoms.map(([t, tint], bi) => {
        const bx = vx + (bi % 2 ? 3 : -3), by = vy0 + len * t;
        const spread = 6.8 + ((seed + bi) % 3) * 0.7;
        return group(
          facet(P.leaf([bx, by], [bx - spread, by - 2.2], 3.1), tint, true),
          facet(P.leaf([bx, by], [bx + spread, by - 1.8], 3.3), tint, true),
          facet(P.leaf([bx, by], [bx + (bi % 2 ? 0.6 : -0.6), by + spread], 3.4), shade(tint, 1.15), true),
          facet(ring(bx, by + 1, 2.2, 2.0, 6 + (bi % 3)), PAL.lampGold, true),
        );
      }),
    );
  };
  return group(
    chamberFrame(x, y, w, h, { thick: 6 }),
    facet(box(x, y, w, h), PAL.skyTop, false),
    facet([[cx - 42, y - 34], [cx + 42, y - 34], [cx + 66, floor], [cx - 66, floor]], PAL.skyMid, false),
    glow([[cx - 38, y - 32], [cx + 38, y - 32], [cx + 60, floor], [cx - 60, floor]], PAL.chalcedonyLit),
    facet(box(x + 4, y + 46, 26, 6), PAL.stonePale, false),
    facet(box(x + w - 30, y + 46, 26, 6), PAL.stonePale, false),
    facet(arc(x + 17, y + 22, 11, 12, 180, 360, 8).concat([[x + 28, y + 46], [x + 6, y + 46]]), PAL.mirrorDeep, false),
    facet(arc(x + w - 17, y + 22, 11, 12, 180, 360, 9).concat([[x + w - 6, y + 46], [x + w - 28, y + 46]]), PAL.mirrorDeep, false),
    facet(box(x, floor - 14, w, 14), PAL.hallCream, false),
    flutedColumn(x + 32, y + 16, floor - 14, 7.2, { lit: PAL.blossomWhite, mid: PAL.stonePale, shd: PAL.stoneMid }),
    flutedColumn(x + w - 32, y + 16, floor - 14, 7.2, { lit: PAL.blossomWhite, mid: PAL.stonePale, shd: PAL.stoneMid }),
    facet(box(cx - 34, floor - 20, 68, 8), PAL.stonePale, false),
    facet(smooth([[cx - 30, floor - 19], [cx, floor - 17], [cx + 30, floor - 19], [cx + 28, floor - 14], [cx - 28, floor - 14]], 10, true), PAL.seaLt, false),
    glow(ring(cx, floor - 34, 24, 18, 11), PAL.mirrorFlash),
    strokes([[[cx, floor - 20], [cx, floor - 52]], [[cx, floor - 36], [cx - 14, floor - 21]], [[cx, floor - 36], [cx + 14, floor - 21]]], 1.1, PAL.mirrorFlash),
    vine(x + 14, y + 48, 52, [[0.22, PAL.heliotrope], [0.55, PAL.plumPink], [0.88, PAL.amaranthLit]], 311),
    vine(x + 25, y + 50, 42, [[0.3, PAL.plumPink], [0.75, PAL.heliotrope]], 313),
    vine(x + w - 14, y + 48, 52, [[0.24, PAL.heliotrope], [0.58, PAL.amaranthLit], [0.9, PAL.plumPink]], 317),
    vine(x + w - 25, y + 50, 42, [[0.32, PAL.plumPink], [0.74, PAL.heliotrope]], 319),
  );
}

// 5. RECESSED STONE-VAULTED UPPER CHAMBERS: Hypogeum Abscititious & Hypotherm Classis
// Solid recessed vaulted stone alcoves (NO unexplained dashed borders!).
function drawEstimatedUpperVaults() {
  const ab = ROOMS.abscititious;
  const hy = ROOMS.hypotherm;
  const abFloor = ab.y + ab.h;
  const hyFloor = hy.y + hy.h;
  return group(
    // HYPOGEUM ABSCITITIOUS (deep recessed vaulted alcove holding Severian's moved bust & portrait)
    facet(arc(ab.x + ab.w * 0.5, ab.y + 30, ab.w * 0.5, 30, 180, 360, 13).concat([[ab.x + ab.w, abFloor], [ab.x, abFloor]]), PAL.stoneDk, false),
    facet(arc(ab.x + ab.w * 0.5, ab.y + 32, ab.w * 0.45, 25, 180, 360, 12).concat([[ab.x + ab.w - 6, abFloor - 5], [ab.x + 6, abFloor - 5]]), PAL.hallBack, false),
    flutedColumn(ab.x + 34, abFloor - 30, abFloor - 5, 12, { lit: PAL.blossomWhite, mid: PAL.stonePale, shd: PAL.stoneMid }),
    facet([[ab.x + 24, abFloor - 30], [ab.x + 27, abFloor - 40], [ab.x + 41, abFloor - 40], [ab.x + 44, abFloor - 30]], PAL.blossomWhite, false),
    facet(ring(ab.x + 34, abFloor - 46, 4.8, 6.2, 9), PAL.blossomWhite, true),
    facet(arc(ab.x + 34, abFloor - 48, 5.2, 5.0, 180, 360, 8), PAL.stonePale, false),
    facet(box(ab.x + 64, ab.y + 42, 38, 44), PAL.lampAmber, false),
    facet(box(ab.x + 67, ab.y + 45, 32, 38), PAL.skyTop, false),
    facet([[ab.x + 71, ab.y + 83], [ab.x + 75, ab.y + 64], [ab.x + 91, ab.y + 64], [ab.x + 95, ab.y + 83]], PAL.hallCream, false),
    facet([[ab.x + 78, ab.y + 64], [ab.x + 83, ab.y + 72], [ab.x + 88, ab.y + 64]], PAL.lampGold, false),
    facet(ring(ab.x + 83, ab.y + 56, 4.8, 5.8, 11), PAL.hallLit, true),
    facet(arc(ab.x + 83, ab.y + 54, 5.4, 5.4, 175, 365, 9), PAL.rockAbyss, false),

    // HYPOTHERM CLASSIS (deep recessed vaulted chart-room with antique sea-chart mosaic!)
    facet(arc(hy.x + hy.w * 0.5, hy.y + 30, hy.w * 0.5, 30, 180, 360, 14).concat([[hy.x + hy.w, hyFloor], [hy.x, hyFloor]]), PAL.stoneDk, false),
    facet(arc(hy.x + hy.w * 0.5, hy.y + 32, hy.w * 0.45, 25, 180, 360, 11).concat([[hy.x + hy.w - 6, hyFloor - 5], [hy.x + 6, hyFloor - 5]]), PAL.mirrorDeep, false),
    facet(box(hy.x + 14, hy.y + 40, hy.w - 28, 44), PAL.lampAmber, false),
    facet(box(hy.x + 17, hy.y + 43, hy.w - 34, 38), PAL.seaDk, false),
    strokes([[[hy.x + 22, hy.y + 62], [hy.x + hy.w - 22, hy.y + 62]], [[hy.x + 63, hy.y + 46], [hy.x + 63, hy.y + 78]]], 0.5, PAL.seaLt),
    facet(rough(ring(hy.x + 36, hy.y + 57, 7.5, 4.5, 7), { amp: 1.5, seed: 341, levels: 1 }), PAL.hallLit, false),
    facet(rough(ring(hy.x + 54, hy.y + 68, 9, 4.8, 8), { amp: 1.8, seed: 343, levels: 1 }), PAL.hallLit, false),
    facet(rough(ring(hy.x + 76, hy.y + 55, 8, 4.5, 9), { amp: 1.6, seed: 347, levels: 1 }), PAL.hallLit, false),
    facet(rough(ring(hy.x + 92, hy.y + 69, 6.5, 4, 7), { amp: 1.5, seed: 349, levels: 1 }), PAL.hallLit, false),
    facet(P.star(hy.x + 94, hy.y + 51, 5.2, 1.8, 4), PAL.lampGold, false),
  );
}

// 6. HYPOGEUM APOTROPAIC & LOW-CEILINGED ANTECHAMBER (x = 204..754, y = 466..606)
function drawHypogeumApotropaicAndAntechamber() {
  const L = ROOMS.apotropaicLeft;
  const A = ROOMS.antechamber;
  const R = ROOMS.apotropaicRight;
  const floor = A.y + A.h;
  const dropY = A.y + 34;

  const screen = (sx, h = 34) =>
    group(
      pen([[sx, floor], [sx, floor - h]], 1.1, { tint: PAL.barkMid, curved: false }),
      pen([[sx + 24, floor], [sx + 24, floor - h + 2]], 1.1, { tint: PAL.barkMid, curved: false }),
      facet([[sx, floor - h + 1], [sx + 12, floor - h + 4], [sx + 24, floor - h + 2], [sx + 22, floor - 4], [sx + 2, floor - 5]], PAL.stoneMid, false),
      pen([[sx + 8, floor - h + 3], [sx + 7, floor - 6]], 0.7, { tint: PAL.rockFace }),
    );

  return group(
    chamberFrame(L.x, L.y, L.w + A.w + R.w, L.h, { thick: 7 }),

    // LEFT APOTROPAIC CORRIDOR + ARCHED LANDING CONNECTING FROM BROAD MIRROR STAIR & WELL OF GREEN CHIMES!
    facet(box(L.x, L.y, L.w, L.h), PAL.hallWarm, false),
    facet(box(L.x, floor - 10, L.w, 10), PAL.amaranthDk, false),
    // Arched left entrance vestibule receiving BOTH the Well of Green Chimes door AND the ascending mirror stair!
    facet(box(L.x - 14, floor - 48, 22, 46), PAL.hallWarm, false),
    facet(box(L.x + 8, L.y + 82, 44, 48), PAL.rockDeep, false),
    line([[L.x + 12, L.y + 82], [L.x + 56, L.y + 12]], 1.5, "stair"),
    facet(box(L.x + 16, floor - 42, 24, 38), PAL.barkDark, false),
    facet(ring(L.x + 34, floor - 22, 2.0, 2.0, 6), PAL.lampGold, true),
    facet(box(L.x + 62, floor - 56, 18, 50), PAL.barkMid, false),
    palaceLamp(L.x + 102, L.y + 4, 18, { coneW: 68, coneH: 108, seed: 4 }),
    K.belongs(
      "ha-ns2/hethor",
      facet(box(L.x + 86, floor - 28, 34, 16), PAL.silverTrim, false),
      facet(box(L.x + 89, floor - 25, 28, 10), PAL.mirrorFlash, false),
      facet(ring(L.x + 95, floor - 31, 5, 3, 7), PAL.lampAmber, true),
      facet(ring(L.x + 109, floor - 32, 4, 5, 9), PAL.lampGold, true),
      facet(ring(L.x + 92, floor - 6, 5.5, 5.5, 10), PAL.stoneLt, true),
      facet(ring(L.x + 114, floor - 6, 5.5, 5.5, 11), PAL.stoneLt, true),
      praetorian(L.x + 70, floor - 2, { scale: 0.52, flip: false, spear: true, flame: true }),
      praetorian(L.x + 136, floor - 2, { scale: 0.52, flip: true, spear: true, flame: true }),
    ),

    // VAST LOW-CEILINGED ANTECHAMBER (dropped ceiling with lifted panel showing vaulted cloud-and-bird fresco!)
    facet(box(A.x, A.y, A.w, dropY - A.y), PAL.skyMid, false),
    facet(
      smooth([[A.x + 12, dropY - 2], [A.x + 38, A.y + 18], [A.x + 76, A.y + 13], [A.x + 108, A.y + 22], [A.x + 142, A.y + 12], [A.x + 184, A.y + 10], [A.x + 224, A.y + 19], [A.x + 264, A.y + 12], [A.x + 314, dropY - 2]], 10),
      PAL.skyLow,
      false,
    ),
    facet(
      smooth([[A.x + 22, dropY - 2], [A.x + 56, A.y + 22], [A.x + 92, A.y + 24], [A.x + 158, A.y + 17], [A.x + 206, A.y + 22], [A.x + 272, A.y + 19], [A.x + 306, dropY - 2]], 10),
      PAL.hallLit,
      false,
    ),
    strokes(
      [
        [[A.x + 110, A.y], [A.x + 110, dropY]],
        [[A.x + 218, A.y], [A.x + 218, dropY]],
        [[A.x + 122, A.y + 11], [A.x + 126, A.y + 9], [A.x + 130, A.y + 11]],
        [[A.x + 194, A.y + 10], [A.x + 198, A.y + 8], [A.x + 202, A.y + 10]],
        [[A.x + 246, A.y + 12], [A.x + 250, A.y + 10], [A.x + 254, A.y + 12]],
      ],
      0.85,
      PAL.hallBack,
    ),
    strokes(times(8, (i) => [[A.x + 24 + i * 40, A.y + 2], [A.x + 24 + i * 40, dropY]]), 0.7, PAL.marbleMid),
    facet(box(A.x, dropY - 2, 146, 5), PAL.stoneLt, false),
    facet(box(A.x + 174, dropY - 2, A.w - 174, 5), PAL.stoneLt, false),
    facet([[A.x + 146, dropY - 3], [A.x + 174, dropY - 12], [A.x + 174, dropY - 7], [A.x + 146, dropY + 2]], PAL.hallCream, false),
    facet(box(A.x, dropY + 3, A.w, floor - dropY - 3), PAL.hallBack, false),
    facet(box(A.x, floor - 9, A.w, 9), PAL.stoneDk, false),
    palaceLamp(A.x + 68, dropY + 3, 12, { coneW: 78, coneH: 88, tint: PAL.lampAmber, seed: 5 }),
    palaceLamp(A.x + 164, dropY + 3, 12, { coneW: 92, coneH: 88, tint: PAL.lampGold, seed: 6 }),
    palaceLamp(A.x + 266, dropY + 3, 12, { coneW: 78, coneH: 88, tint: PAL.lampAmber, seed: 7 }),
    screen(A.x + 16, 35),
    screen(A.x + 284, 33),
    sculptedFigure(A.x + 56, floor - 2, { scale: 0.44, stance: "sit", robe: PAL.stoneMid, hair: PAL.barkDark }),
    sculptedFigure(A.x + 82, floor - 2, { scale: 0.42, flip: true, stance: "sit", robe: PAL.hallStone, hair: PAL.stonePale }),
    sculptedFigure(A.x + 262, floor - 2, { scale: 0.44, flip: true, stance: "sit", robe: PAL.stoneMid, hair: PAL.barkMid }),
    // Hidden rear exit arch into the Narrow Secretive Escape Stair
    facet(arc(A.x + 126, floor - 26, 12, 14, 180, 360, 9).concat([[A.x + 138, floor - 2], [A.x + 114, floor - 2]]), PAL.rockAbyss, false),
    K.belongs(
      ["ha-ns2/antechamber", "ha-ns2/hethor"],
      C.person("jonas", { pose: "stand", x: A.x + 132, y: floor - 2, scale: 0.52, flip: false, fine: false }),
      C.person("severian", { state: "journeyman", pose: "stand", x: A.x + 164, y: floor - 2, scale: 0.52, flip: true, fine: false }),
      C.person("hethor", { pose: "walk", x: A.x + 214, y: floor - 2, scale: 0.5, flip: true, fine: false }),
    ),

    // RIGHT APOTROPAIC MIRROR WING: symmetrical second stair + smashed closet with Terminus Est
    facet(box(R.x, R.y, R.w, R.h), PAL.hallWarm, false),
    facet(box(R.x, floor - 10, R.w, 10), PAL.amaranthDk, false),
    facet(box(R.x + 14, R.y + 82, 46, 48), PAL.rockAbyss, false),
    line([[R.x + 58, R.y + 82], [R.x + 14, R.y + 12]], 1.5, "stair"),
    facet([[R.x + 20, floor - 40], [R.x + 28, floor - 36], [R.x + 25, floor - 6], [R.x + 19, floor - 6]], PAL.barkMid, false),
    pen([[R.x + 40, floor - 8], [R.x + 40, floor - 38]], 1.9, { tint: PAL.mirrorFlash, curved: false }),
    pen([[R.x + 35, floor - 15], [R.x + 45, floor - 15]], 1.3, { tint: PAL.lampGold, curved: false }),
    line([[L.x, floor], [R.x + R.w, floor]], 1.8, "deck"),
  );
}

// 7. THECLA'S MIRRORED CHILDHOOD CHAMBER (x = 776..896, y = 470..594) — solid recessed vaulted salon!
function drawTheclasMirroredChamber() {
  const { x, y, w, h } = ROOMS.theclaMirror;
  const floor = y + h;
  return group(
    facet(arc(x + w * 0.5, y + 32, w * 0.5, 32, 180, 360, 15).concat([[x + w, floor], [x, floor]]), PAL.stoneDk, false),
    facet(arc(x + w * 0.5, y + 34, w * 0.45, 27, 180, 360, 13).concat([[x + w - 6, floor - 4], [x + 6, floor - 4]]), PAL.mirrorDeep, false),
    facet(arc(x + 26, y + 36, 12, 12, 180, 360, 8).concat([[x + 38, floor - 22], [x + 14, floor - 22]]), PAL.mirrorGlass, false),
    facet(arc(x + w - 26, y + 36, 12, 12, 180, 360, 9).concat([[x + w - 14, floor - 22], [x + w - 38, floor - 22]]), PAL.mirrorGlass, false),
    facet(arc(x + 60, y + 34, 16, 14, 180, 360, 10).concat([[x + 76, floor - 22], [x + 44, floor - 22]]), PAL.chalcedonyMid, false),
    glow(ring(x + w * 0.5, y + 66, 38, 42, 13), PAL.mirrorGlass),
    facet([[x + 12, y + 24], [x + 22, y + 24], [x + 14, y + 72], [x + 11, y + 72]], PAL.heliotropeDk, false),
    facet([[x + w - 22, y + 24], [x + w - 12, y + 24], [x + w - 11, y + 72], [x + w - 14, y + 72]], PAL.heliotropeDk, false),
    C.person("thecla", { state: "court", pose: "stand", x: x + w * 0.5, y: floor - 4, scale: 0.49, flip: false, fine: false }),
  );
}

// 8. SECOND HOUSE & SECRET HOUSE + ARCHED LOGGIA & PATH OF AIR (x = 918..1356, y = 464..618)
function drawSecretHouseAndPathOfAir() {
  const S = ROOMS.secretHouse;
  const Lg = ROOMS.archedLoggia;
  const Pa = ROOMS.pathOfAir;

  return group(
    // SECOND HOUSE & SECRET HOUSE: connected cleanly above to Chamber of the Picture & hillock stair,
    // right to the Arched Loggia doorway, and below to the Hypogeum Amaranthine velvet arras passage!
    chamberFrame(S.x, S.y, S.w, S.h, { thick: 6 }),
    facet(box(S.x, S.y, S.w, S.h), PAL.rockAbyss, false),
    facet(box(S.x + 12, S.y + 18, S.w - 24, 38), PAL.hallBack, false),
    facet(box(S.x + 12, S.y + 68, S.w - 24, 76), PAL.hallBack, false),
    // Open connecting doorway right into Arched Loggia (x=1108..1134)!
    facet(box(S.x + S.w - 10, Lg.y + 14, 32, 34), PAL.hallBack, false),
    // Vertical padded steps linking upper corridor, main hall, and lower Hypogeum shaft cleanly!
    facet(box(S.x + 12, S.y + 18, 26, 134), PAL.hallWarm, false),
    line([[S.x + 25, S.y + 20], [S.x + 25, S.y + 150]], 1.4, "stair"),
    palaceLamp(S.x + 114, S.y + 70, 12, { coneW: 66, coneH: 64, tint: PAL.lampAmber, seed: 8 }),
    K.belongs(
      "ha-ns5/assassin",
      C.person("severian", { state: "autarch", pose: "walk", x: S.x + 88, y: S.y + 142, scale: 0.48, flip: false, fine: false }),
      sculptedFigure(S.x + 146, S.y + 142, { scale: 0.56, flip: true, robe: PAL.rockFace, cloak: PAL.rockDeep, skin: PAL.marbleMid, hair: PAL.rockAbyss, hold: "blade" }),
    ),

    // ARCHED LOGGIA OVERLOOKING THE PATH OF AIR
    chamberFrame(Pa.x, Lg.y, Pa.w, Lg.h + Pa.h, { thick: 6 }),
    facet(box(Pa.x, Lg.y, Pa.w, Lg.h), PAL.marbleDk, false),
    ...times(3, (i) => {
      const ax = Lg.x + 12 + i * 68;
      const ar = 27 + (i === 1 ? 1.5 : 0);
      return group(
        facet(arc(ax + 28, Lg.y + 34, ar, 24, 180, 360, 11 + i).concat([[ax + 28 + ar, Lg.y + Lg.h - 6], [ax + 28 - ar, Lg.y + Lg.h - 6]]), PAL.mirrorDeep, false),
        glow(ring(ax + 28, Lg.y + 38, 21 + i, 17 + i, 9 + i), PAL.mirrorGlass),
      );
    }),
    facet(box(Pa.x, Lg.y + Lg.h - 6, Pa.w, 26), PAL.marbleFrieze, false),
    facet(box(Pa.x, Lg.y + Lg.h - 7, Pa.w, 2.5), PAL.marbleLt, false),
    K.belongs(
      "ha-ns5/assassin",
      C.person("severian", { state: "autarch", pose: "stand", x: Lg.x + 108, y: Lg.y + Lg.h - 6, scale: 0.42, flip: false, fine: false }),
    ),

    // Lower sweeping windy PATH OF AIR pale-marble gallery!
    facet(box(Pa.x, Pa.y + 18, Pa.w, Pa.h - 18), PAL.marbleMid, false),
    facet(box(Pa.x, Pa.y + Pa.h - 12, Pa.w, 12), PAL.marbleLt, false),
    glow(ring(Pa.x + Pa.w * 0.5, Pa.y + 52, 86, 28, 13), PAL.mirrorFlash),
    ...times(5, (i) =>
      flutedColumn(Pa.x + 22 + i * 46, Pa.y + 18, Pa.y + Pa.h - 12, 7.5, {
        lit: PAL.mirrorFlash,
        mid: PAL.marbleLt,
        shd: PAL.marbleDk,
      }),
    ),
    strokes(
      [
        smooth([[Pa.x + 18, Pa.y + 34], [Pa.x + 92, Pa.y + 28], [Pa.x + 170, Pa.y + 36], [Pa.x + 214, Pa.y + 30]], 14),
        smooth([[Pa.x + 30, Pa.y + 50], [Pa.x + 114, Pa.y + 44], [Pa.x + 196, Pa.y + 52]], 14),
      ],
      1.1,
      PAL.mirrorFlash,
    ),
    praetorian(Pa.x + 86, Pa.y + Pa.h - 10, { scale: 0.44, flip: false }),
    sculptedFigure(Pa.x + 114, Pa.y + Pa.h - 10, { scale: 0.48, flip: false, robe: PAL.blossomWhite, skin: PAL.hallLit, hair: PAL.rockAbyss }),
    praetorian(Pa.x + 142, Pa.y + Pa.h - 10, { scale: 0.44, flip: true }),
    line([[Pa.x, Pa.y + Pa.h], [Pa.x + Pa.w, Pa.y + Pa.h]], 1.8, "deck"),
  );
}

module.exports = {
  drawSubterraneanBedrock,
  drawWellOfGreenChimes,
  drawPictureGallery,
  drawChamberOfThePicture,
  drawWellOfOrchids,
  drawEstimatedUpperVaults,
  drawHypogeumApotropaicAndAntechamber,
  drawTheclasMirroredChamber,
  drawSecretHouseAndPathOfAir,
};
