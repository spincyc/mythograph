// Deep subterranean climaxes of House Absolute (Tier 3, y = 606..930):
// - Narrow Secretive Escape Stair descending a hundred cobwebbed steps to the
//   crimson teratoid-glyphed doorway
// - Curio Room & Broad Open Stairway connecting directly via an open archway
//   from the Chamber of Mirrors floor all the way up to the left Apotropaic
//   vestibule (ZERO dead-end ladders or wall-cutting routes!)
// - Father Inire's Chamber of Mirrors: diamond-studded burnished-gold folding
//   7-panel mirror circle (pure facet() gold wings inside K.belongs("ha-ns2/mirrors")
//   so they light up evenly in both SVG and Canvas2D!), intersecting prismatic
//   light shafts, visibly OPEN celestial star-rift above, and Jonas departing
// - Hypogeum Amaranthine: tightly staged inside x = 770..1185 so Valeria's
//   Phoenix Throne, Autarch Severian, lunging mute assassin, Prophetess,
//   twice-man-high Baldanders, AND colossal sea-green Juturna surging through
//   the flung-open lapis doors ALL sit unclipped inside 390px phone & desktop!
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { PAL, ROOMS, chamberFrame, flutedColumn, palaceLamp, praetorian, sculptedFigure } = require("./house-absolute-pal");
const { group, smooth, rough, ribbon, ring, arc, box, times, dice, shade, shape, line, opening } = K;
const { facet, soft, shadow, glow, pen, strokes, joined } = P;

// 1. CURIO ROOM, BROAD OPEN STAIR, ESCAPE STAIR & FATHER INIRE'S CHAMBER OF MIRRORS
function drawEscapeStairAndChamberOfMirrors() {
  const E = ROOMS.escapeStair;
  const St = ROOMS.mirrorStore;
  const M = ROOMS.chamberMirrors;
  const floor = M.y + M.h;
  const rnd = dice(181);

  // Shifted slightly right (cx = M.x + 216 = 384) so "CHAMBER OF MIRRORS" rests cleanly inside dark obsidian wall!
  const cx = M.x + 216;
  const backPanels = [
    [cx - 114, cx - 80, floor - 146, floor - 8, PAL.mirrorPanel, PAL.mirrorGlass],
    [cx - 76, cx - 36, floor - 158, floor - 10, PAL.mirrorGlass, PAL.mirrorFlash],
    [cx - 32, cx + 14, floor - 166, floor - 12, PAL.mirrorFlash, PAL.mirrorGlass],
    [cx + 18, cx + 58, floor - 160, floor - 10, PAL.mirrorGlass, PAL.mirrorFlash],
    [cx + 62, cx + 96, floor - 150, floor - 8, PAL.mirrorPanel, PAL.mirrorGlass],
  ];
  // Outer hinged burnished-gold & diamond wings (pure facet polygons so SVG & Canvas2D match 100%!)
  const leftWingOut = [[cx - 134, floor - 134], [cx - 112, floor - 144], [cx - 110, floor - 4], [cx - 132, floor]];
  const leftWingIn = [[cx - 130, floor - 130], [cx - 116, floor - 138], [cx - 114, floor - 8], [cx - 128, floor - 5]];
  const rightWingOut = [[cx + 94, floor - 146], [cx + 118, floor - 134], [cx + 120, floor], [cx + 96, floor - 4]];
  const rightWingIn = [[cx + 98, floor - 140], [cx + 114, floor - 130], [cx + 116, floor - 5], [cx + 100, floor - 8]];

  const outerRift = rough(
    [
      [cx - 88, M.y + 52], [cx - 68, M.y + 10], [cx - 28, M.y - 14], [cx + 26, M.y - 16],
      [cx + 72, M.y + 8], [cx + 92, M.y + 48], [cx + 70, M.y + 92], [cx - 70, M.y + 92],
    ],
    { amp: 6.0, seed: 193, levels: 1 },
  );
  const innerRift = rough(
    [
      [cx - 64, M.y + 46], [cx - 42, M.y + 8], [cx, M.y - 9],
      [cx + 44, M.y + 8], [cx + 64, M.y + 46], [cx + 48, M.y + 80], [cx - 48, M.y + 80],
    ],
    { amp: 4.0, seed: 197, levels: 1 },
  );
  const riftStars = times(30, () => [rnd(cx - 72, cx + 76), rnd(M.y - 10, M.y + 74)]);

  return group(
    // CURIO ROOM & BROAD OPEN STAIRWAY (Claw Ch. 19 ¶2–7) connecting ALL THE WAY UP to the left Apotropaic vestibule!
    chamberFrame(St.x, St.y, St.w, St.h, { thick: 6 }),
    facet(box(St.x, St.y, St.w, St.h), PAL.hallBack, false),
    // Antique shelves of strange curiosities (brass astrolabe, jars, chests)
    facet(box(St.x + 8, floor - 104, 38, 4), PAL.barkMid, false),
    facet(box(St.x + 8, floor - 70, 38, 4), PAL.barkMid, false),
    facet(ring(St.x + 20, floor - 113, 6.2, 6.0, 9), PAL.lampGold, true),
    facet(box(St.x + 31, floor - 116, 8, 12), PAL.chalcedonyMid, false),
    facet(box(St.x + 12, floor - 84, 9, 14), PAL.verdigrisMid, false),
    facet(box(St.x + 25, floor - 82, 13, 12), PAL.amaranthMid, false),
    facet(box(St.x + 10, floor - 36, 30, 30), PAL.barkDark, false),
    facet(box(St.x + 10, floor - 36, 30, 4), PAL.lampAmber, false),
    // Continuous broad open stone stairway rising from Curio Room floor (y=918) to Apotropaic landing (y=564)
    // and turning right through an arched corridor right into the left Apotropaic wing (x=204)!
    facet(box(St.x + 56, 562, 38, floor - 562), PAL.hallWarm, false),
    facet(box(St.x + 56, 562, 152, 42), PAL.hallWarm, false),
    line([[St.x + 75, floor - 6], [St.x + 75, 578]], 1.8, "stair"),

    // GRAND CHAMBER OF MIRRORS
    chamberFrame(M.x, M.y, M.w, M.h, { thick: 7 }),
    facet(box(M.x, M.y, M.w, M.h), PAL.mirrorAbyss, false),
    facet(box(M.x, floor - 14, M.w, 14), PAL.mirrorDeep, false),
    // Wide open stone-arched passage visibly piercing the left wall into the Curio Room & broad stair!
    facet(box(St.x + 88, floor - 52, 34, 48), PAL.hallWarm, false),
    facet(arc(M.x - 1, floor - 46, 17, 15, 180, 360, 10).concat([[M.x + 16, floor - 6], [M.x - 18, floor - 6]]), PAL.hallBack, false),
    pen(arc(M.x - 1, floor - 46, 17, 15, 180, 360, 10), 1.5, { tint: PAL.stoneLt }),
    glow(ring(cx, floor - 6, 118, 11, 15), PAL.mirrorGlass),
    line([[M.x, floor], [M.x + M.w, floor]], 1.8, "deck"),

    // NARROW SECRETIVE ESCAPE STAIR descending a hundred cobwebbed steps from Antechamber to the crimson-glyphed door!
    facet(box(E.x, E.y, E.w, E.h), PAL.rockDeep, false),
    line([[E.x + E.w * 0.5, E.y], [E.x + E.w * 0.5, E.y + E.h]], 1.5, "stair"),
    strokes([[[E.x + 4, E.y + 18], [E.x + 22, E.y + 28]], [[E.x + E.w - 4, E.y + 42], [E.x + 28, E.y + 52]]], 0.7, PAL.stoneLt),
    // Door painted with the CRIMSON TERATOID GLYPH (Claw Ch. 18 ¶41)
    facet(arc(E.x + 25, M.y + 48, 19, 18, 180, 360, 11).concat([[E.x + 44, M.y + 96], [E.x + 6, M.y + 96]]), PAL.barkDark, false),
    facet(arc(E.x + 25, M.y + 50, 15, 16, 180, 360, 10).concat([[E.x + 40, M.y + 96], [E.x + 10, M.y + 96]]), PAL.rockFace, false),
    strokes(
      [
        [[E.x + 25, M.y + 44], [E.x + 25, M.y + 78]],
        [[E.x + 17, M.y + 54], [E.x + 33, M.y + 66]],
        [[E.x + 33, M.y + 54], [E.x + 17, M.y + 66]],
        ring(E.x + 25, M.y + 60, 6.5, 6.5, 9),
      ],
      1.6,
      PAL.glyphRed,
    ),

    // VISIBLY OPEN CELESTIAL STAR-RIFT BREAKING THE VAULT ABOVE FATHER INIRE'S MIRRORS!
    facet(outerRift, PAL.skyTop, false),
    glow(innerRift, PAL.skyLow),
    glow(ring(cx, M.y + 38, 78, 46, 15), PAL.chalcedonyLit),
    facet(joined(riftStars.map(([sx, sy], i) => P.diamond(sx, sy, i % 5 ? 1.1 : 2.1))), PAL.mirrorFlash, false),
    line(smooth([[cx - 84, M.y + 34], [cx - 52, M.y - 8], [cx, M.y - 15], [cx + 52, M.y - 8], [cx + 84, M.y + 34]], 14), 1.3, "guide"),

    // INTERSECTING PRISMATIC MIRROR-LIGHT SHAFTS & JONAS'S DEPARTURE (ALL 7 panels including burnished gold wings!)
    K.belongs(
      "ha-ns2/mirrors",
      glow([[cx - 88, floor - 14], [cx - 16, M.y - 8], [cx + 36, M.y - 8], [cx - 24, floor - 14]], PAL.mirrorFlash),
      glow([[cx + 64, floor - 14], [cx - 32, M.y + 2], [cx + 16, M.y + 2], [cx + 90, floor - 14]], PAL.lampGold),
      glow([[cx - 44, floor - 12], [cx - 64, M.y + 10], [cx + 60, M.y + 10], [cx + 42, floor - 12]], PAL.chalcedonyLit),
      ...backPanels.map(([x0, x1, y0, y1, fill, rim]) =>
        group(
          facet([[x0 - 2, y0 - 2], [x1 + 2, y0 - 2], [x1 + 2, y1 + 2], [x0 - 2, y1 + 2]], PAL.lampAmber, false),
          facet([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], fill, false),
          facet([[x0 + 2, y0 + 18], [x1 - 2, y0 + 4], [x1 - 2, y0 + 28], [x0 + 2, y0 + 42]], rim, false),
        ),
      ),
      glow(ring(cx - 8, floor - 104, 52, 50, 15), PAL.mirrorFlash),
      glow(ring(cx - 8, floor - 104, 27, 26, 11), PAL.lampCore),
      C.person("jonas", { pose: "reach", x: cx - 8, y: floor - 10, scale: 0.72, flip: false, fine: false }),
      facet(
        joined([
          P.star(cx - 22, floor - 108, 7, 2.2, 4),
          P.star(cx - 4, floor - 124, 9.5, 2.6, 4),
          P.star(cx + 14, floor - 106, 6.8, 2.0, 4),
          P.star(cx + 4, floor - 90, 5.5, 1.8, 4),
        ]),
        PAL.mirrorFlash,
        false,
      ),
      // Burnished gold outer wings rendered strictly with facet() so they illuminate warmly in SVG AND Canvas2D!
      ...[
        [leftWingOut, leftWingIn],
        [rightWingOut, rightWingIn],
      ].map(([outer, inner]) =>
        group(
          facet(outer, PAL.lampAmber, false),
          facet(inner, PAL.lampGold, false),
          facet(
            joined([
              P.diamond((inner[0][0] + inner[1][0]) * 0.5, inner[0][1] + 24, 2.8),
              P.diamond((inner[0][0] + inner[1][0]) * 0.5, inner[0][1] + 54, 2.8),
              P.diamond((inner[0][0] + inner[1][0]) * 0.5, inner[0][1] + 84, 2.8),
            ]),
            PAL.mirrorFlash,
            false,
          ),
        ),
      ),
      C.person("severian", { state: "journeyman", pose: "stand", x: M.x + M.w - 58, y: floor - 4, scale: 0.72, flip: true, fine: false }),
    ),
  );
}

// 2. HYPOGEUM AMARANTHINE & URTH'S FLOOD (Bottom Right: x = 694..1366, y = 664..928)
// Tightly staged inside x = 770..1185 around anchor [1012, 800] so Valeria, Severian,
// mute assassin, Baldanders, AND colossal Juturna ALL sit unclipped on 390px phone & desktop!
function drawHypogeumAmaranthineAndFlood() {
  const H = ROOMS.hypogeumAmaranthine;
  const floor = H.y + H.h;
  const daisTop = floor - 26;
  const tx = H.x + 186; // Phoenix Throne at x = 880 (inside 390px phone left edge ~788!)

  // Hanging brass & silver warning bells behind the velvet arras (directly below Secret House shaft x=768!)
  const bellX = H.x + 76; // x = 770
  const bells = [
    [bellX - 10, H.y + 82, 5.4],
    [bellX + 4, H.y + 102, 7.4],
    [bellX - 6, H.y + 130, 4.4],
    [bellX + 6, H.y + 150, 4.8],
    [bellX - 8, H.y + 172, 3.8],
  ];

  // Monumental flung-open double doors of lapis lazuli & silver (shifted slightly inward to x=1198..1366 so phone sees them!)
  const doorX = H.x + 506; // x = 1200
  const doorTop = H.y + 40;

  // Sculpted surging Ocean billows crashing right across Juturna (x=1136) toward Baldanders & dais!
  const surgeBack = smooth(
    [
      [H.x + 250, floor - 6],
      [H.x + 332, floor - 18],
      [H.x + 394, floor - 34],
      [H.x + 426, floor - 52],
      [H.x + 456, floor - 44],
      [H.x + 500, floor - 72],
      [H.x + 548, floor - 112],
      [H.x + 598, floor - 142],
      [H.x + 636, floor - 166],
      [H.x + H.w, floor - 150],
    ],
    12,
  );
  const surgeMid = smooth(
    [
      [H.x + 276, floor - 2],
      [H.x + 356, floor - 16],
      [H.x + 420, floor - 32],
      [H.x + 476, floor - 48],
      [H.x + 530, floor - 80],
      [H.x + 588, floor - 112],
      [H.x + 636, floor - 124],
      [H.x + H.w, floor - 116],
    ],
    12,
  );
  const surgeLow = smooth(
    [
      [H.x + 318, floor - 1],
      [H.x + 414, floor - 15],
      [H.x + 514, floor - 44],
      [H.x + 608, floor - 74],
      [H.x + H.w, floor - 80],
    ],
    14,
  );
  const billow1 = smooth(
    [[H.x + 468, floor - 44], [H.x + 494, floor - 72], [H.x + 528, floor - 74], [H.x + 544, floor - 58], [H.x + 522, floor - 50], [H.x + 502, floor - 36]],
    7,
    true,
  );
  const billow2 = smooth(
    [[H.x + 518, floor - 82], [H.x + 550, floor - 118], [H.x + 588, floor - 120], [H.x + 604, floor - 96], [H.x + 578, floor - 88], [H.x + 550, floor - 70]],
    7,
    true,
  );
  const billow3 = smooth(
    [[H.x + 586, floor - 134], [H.x + 620, floor - 168], [H.x + 656, floor - 166], [H.x + H.w, floor - 144], [H.x + 638, floor - 134], [H.x + 614, floor - 120]],
    7,
    true,
  );
  const foamCap1 = smooth([[H.x + 474, floor - 46], [H.x + 496, floor - 71], [H.x + 526, floor - 73], [H.x + 538, floor - 62]], 7);
  const foamCap2 = smooth([[H.x + 524, floor - 84], [H.x + 552, floor - 117], [H.x + 586, floor - 118], [H.x + 598, floor - 104]], 7);
  const foamCap3 = smooth([[H.x + 592, floor - 136], [H.x + 622, floor - 167], [H.x + 654, floor - 165], [H.x + H.w - 4, floor - 150]], 7);
  const sprayDrops = [
    [H.x + 482, floor - 78, 2.2], [H.x + 510, floor - 84, 1.9], [H.x + 536, floor - 76, 1.7],
    [H.x + 536, floor - 122, 2.4], [H.x + 564, floor - 130, 2.1], [H.x + 594, floor - 126, 1.8],
    [H.x + 610, floor - 172, 2.5], [H.x + 640, floor - 176, 2.2], [H.x + 372, floor - 34, 1.8],
  ];

  // Clip any figure polygons strictly above the Hypogeum marble floor so trailing submerged drapery never pokes into bedrock!
  const clipToChamber = (part, maxY) => {
    const clipPoly = (pts) => {
      const out = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        const aIn = a[1] <= maxY, bIn = b[1] <= maxY;
        if (aIn) out.push(a);
        if (aIn !== bIn) {
          const t = (maxY - a[1]) / (b[1] - a[1]);
          out.push([a[0] + (b[0] - a[0]) * t, maxY]);
        }
      }
      return out;
    };
    return {
      structures: (part.structures || [])
        .map((s) => {
          const pts = s.points || [];
          if (pts.every((p) => p[1] <= maxY)) return s;
          const clipped = clipPoly(pts);
          return clipped.length >= 3 ? { ...s, points: clipped } : null;
        })
        .filter(Boolean),
      lines: (part.lines || []).filter((ln) => (ln.points || []).some((p) => p[1] <= maxY)),
    };
  };

  const crawlingJuturna = clipToChamber(
    C.person("juturna", {
      pose: {
        hip: [-18, -22],
        chest: [14, -44],
        legs: [[[-28, -16], [-42, -8], 78], [[-32, -18], [-46, -10], 82]],
        hands: [[42, -9], [21, -11]],
        elbows: [1, -1],
        tilt: -18,
      },
      x: H.x + 470,
      y: floor - 8,
      scale: 1.04,
      flip: true,
      fine: false,
    }),
    floor - 1,
  );

  return group(
    chamberFrame(H.x, H.y, H.w, H.h, { thick: 7 }),
    facet(box(H.x, H.y, H.w, H.h), PAL.amaranthDk, false),
    facet(box(H.x, H.y, H.w, 40), PAL.rockAbyss, false),
    // Fluted imperial marble colonnade
    ...times(6, (i) =>
      flutedColumn(H.x + 122 + i * 84, H.y + 40, floor - 14, 10.5, {
        lit: PAL.hallCream,
        mid: PAL.hallLit,
        shd: PAL.hallStone,
      }),
    ),
    // Antique crimson-amaranthine velvet wall hangings
    ...times(4, (i) => {
      const bx = H.x + 144 + i * 84;
      return group(
        facet([[bx, H.y + 44], [bx + 38, H.y + 44], [bx + 33, H.y + 150], [bx + 19, H.y + 166], [bx + 5, H.y + 150]], PAL.amaranthMid, false),
        facet([[bx + 6, H.y + 44], [bx + 32, H.y + 44], [bx + 28, H.y + 146], [bx + 19, H.y + 158], [bx + 10, H.y + 146]], PAL.amaranthLit, false),
        line([[bx + 4, H.y + 44], [bx + 34, H.y + 44]], 1.4, "deck"),
      );
    }),
    palaceLamp(H.x + 178, H.y + 40, 22, { coneW: 94, coneH: 152, seed: 9 }),
    palaceLamp(H.x + 328, H.y + 40, 22, { coneW: 92, coneH: 152, seed: 10 }),
    palaceLamp(H.x + 476, H.y + 40, 22, { coneW: 82, coneH: 138, seed: 11 }),
    facet(box(H.x, floor - 14, H.w, 14), PAL.stonePale, false),

    // SECRET HOUSE ARRAS PASSAGE & HANGING BRASS BELLS (descending straight from x=768 shaft above!)
    facet(box(H.x + 4, H.y + 40, 96, H.h - 54), PAL.rockAbyss, false),
    facet(box(H.x + 62, H.y, 24, 52), PAL.hallBack, false),
    line([[H.x + 74, H.y + 2], [H.x + 74, daisTop - 64]], 1.3, "stair"),
    facet(arc(H.x + 74, daisTop - 52, 15, 16, 180, 360, 10).concat([[H.x + 89, daisTop], [H.x + 59, daisTop]]), PAL.rockDeep, false),
    ...bells.map(([bx, by, br]) =>
      group(
        pen([[bx, H.y + 42], [bx, by - br]], 0.7, { tint: PAL.lampGold, curved: false }),
        facet([[bx - br, by + br], [bx - br * 0.6, by - br], [bx + br * 0.6, by - br], [bx + br, by + br]], PAL.lampGold, false),
        facet(ring(bx, by + br, br * 0.35, br * 0.35, 6), PAL.lampCore, true),
      ),
    ),
    // Parted crimson velvet arras curtain framing the Phoenix Throne dais
    facet([[H.x + 96, H.y + 40], [H.x + 124, H.y + 40], [H.x + 112, daisTop], [H.x + 92, daisTop]], PAL.amaranthMid, false),
    facet([[H.x + 100, H.y + 40], [H.x + 114, H.y + 40], [H.x + 104, daisTop], [H.x + 96, daisTop]], PAL.amaranthLit, false),

    // STEPPED MARBLE IMPERIAL DAIS & SCULPTED GILDED PHOENIX THRONE (x = 788..986!)
    facet(box(H.x + 94, daisTop, 174, 26), PAL.hallLit, false),
    facet(box(H.x + 94, daisTop, 174, 6), PAL.hallCream, false),
    facet(box(H.x + 268, daisTop + 9, 18, 17), PAL.stonePale, false),
    facet(box(H.x + 286, daisTop + 17, 16, 9), PAL.hallLit, false),
    facet([[tx - 24, daisTop], [tx - 22, daisTop - 72], [tx + 22, daisTop - 72], [tx + 24, daisTop]], PAL.lampAmber, false),
    facet([[tx - 17, daisTop - 8], [tx - 15, daisTop - 66], [tx + 15, daisTop - 66], [tx + 17, daisTop - 8]], PAL.amaranthMid, false),
    facet(box(tx - 26, daisTop - 25, 7, 25), PAL.lampGold, false),
    facet(box(tx + 19, daisTop - 25, 7, 25), PAL.lampGold, false),
    facet(
      [
        [tx - 36, daisTop - 76], [tx - 20, daisTop - 92], [tx - 7, daisTop - 82],
        [tx, daisTop - 94], [tx + 7, daisTop - 82], [tx + 20, daisTop - 92],
        [tx + 36, daisTop - 76], [tx + 17, daisTop - 68], [tx - 17, daisTop - 68],
      ],
      PAL.lampGold,
      false,
    ),
    facet(ring(tx, daisTop - 82, 4.8, 6.0, 9), PAL.lampCore, true),

    // COURT OF EMPRESS VALERIA (x=882), SEVERIAN (x=838), PROPHETESS (x=942) & COLOSSAL BALDANDERS (x=1016)!
    K.belongs(
      ["ha-ns5/valeria", "ha-ns5/strike"],
      C.person("valeria", { state: "autarch", pose: "stand", x: tx + 2, y: daisTop - 2, scale: 0.66, flip: false, fine: false }),
      C.person("severian", { state: "autarch", pose: "reach", x: H.x + 142, y: daisTop - 2, scale: 0.7, flip: false, fine: false }),
      sculptedFigure(H.x + 248, daisTop - 1, { scale: 0.72, flip: true, robe: PAL.stoneMid, cloak: PAL.hallStone, skin: PAL.hallLit, hair: PAL.stonePale, hold: "staff" }),
      C.person("baldanders", { state: "robed", pose: "stand", x: H.x + 322, y: floor - 6, scale: 0.94, flip: true, fine: false }),
    ),
    // Mute revived assassin lunging straight through the parted arras doorway onto the dais (x=804)!
    K.belongs(
      "ha-ns5/strike",
      sculptedFigure(H.x + 110, daisTop - 2, { scale: 0.72, flip: false, stance: "lunge", robe: PAL.rockFace, cloak: PAL.rockDeep, skin: PAL.marbleMid, hair: PAL.rockAbyss, hold: "blade" }),
    ),

    // MONUMENTAL FLUNG-OPEN DOUBLE DOORS OF LAPIS LAZULI & SILVER (x = 1200..1366)
    facet([[doorX, doorTop], [H.x + H.w, doorTop], [H.x + H.w, floor], [doorX, floor]], PAL.seaAbyss, false),
    facet([[doorX - 18, doorTop + 14], [doorX + 12, doorTop], [doorX + 12, floor - 14], [doorX - 18, floor - 24]], PAL.lapisDk, false),
    facet([[doorX - 14, doorTop + 20], [doorX + 8, doorTop + 8], [doorX + 8, floor - 20], [doorX - 14, floor - 28]], PAL.lapisMid, false),
    strokes(
      [
        [[doorX - 14, doorTop + 20], [doorX + 8, doorTop + 8], [doorX + 8, floor - 20], [doorX - 14, floor - 28], [doorX - 14, doorTop + 20]],
        [[doorX - 14, doorTop + 92], [doorX + 8, doorTop + 82]],
      ],
      1.6,
      PAL.silverTrim,
    ),
    facet([[H.x + H.w - 22, doorTop], [H.x + H.w, doorTop + 8], [H.x + H.w, floor - 16], [H.x + H.w - 22, floor - 12]], PAL.lapisMid, false),
    pen([[H.x + H.w - 22, doorTop], [H.x + H.w - 22, floor - 12]], 1.8, { tint: PAL.silverTrim, curved: false }),

    // REAR OCEAN SURGE ROARING THROUGH THE LAPIS DOORS BEHIND JUTURNA
    K.belongs(
      ["ha-ns5/flood", "ha-ns5/juturna"],
      shape([...surgeBack, [H.x + H.w, floor], [H.x + 250, floor]], "water", PAL.seaDk, "wave"),
      facet(billow2, PAL.seaMid, false),
      facet(billow3, PAL.seaMid, false),
      facet(ribbon(foamCap2, 5.2, 1.8), PAL.seaFoam, false),
      facet(ribbon(foamCap3, 5.6, 2.0), PAL.seaFoam, false),
    ),

    // COLOSSAL SEA-GREEN UNDINE JUTURNA DRAGGING HERSELF FORWARD THROUGH THE LAPIS DOORS (Urth Ch. 43 ¶26–28)
    // Clipped cleanly above floor, both huge sea-green arms visibly reaching/hauling ahead of the wave crest!
    K.belongs(
      ["ha-ns5/juturna", "ha-ns5/flood"],
      glow(ring(H.x + 448, floor - 76, 78, 54, 13), PAL.seaLt),
      crawlingJuturna,
    ),

    // FOREGROUND EMERALD SWELL & FOAMING WAKE WRAPPING AROUND JUTURNA'S TRAILING HIPS & FORWARD HANDS!
    K.belongs(
      ["ha-ns5/flood", "ha-ns5/juturna"],
      facet(billow1, PAL.seaMid, false),
      facet([...surgeMid, [H.x + H.w, floor], [H.x + 276, floor]], PAL.seaMid, false),
      facet([...surgeLow, [H.x + H.w, floor], [H.x + 318, floor]], PAL.seaAbyss, false),
      facet(ribbon(foamCap1, 4.4, 1.6), PAL.seaFoam, false),
      facet(ribbon(smooth([[H.x + 368, floor - 10], [H.x + 398, floor - 18], [H.x + 432, floor - 14]], 6), 3.4, 1.4), PAL.seaFoam, false),
      facet(ribbon(surgeBack.slice(0, 3), 2.4, 3.8), PAL.seaFoam, false),
      facet(ribbon(surgeMid.slice(2, 6), 3.6, 2.0), PAL.seaLt, false),
      facet(joined(sprayDrops.map(([sx, sy, sr]) => ring(sx, sy, sr, sr * 0.85, 6))), PAL.seaFoam, false),
    ),
    line([[H.x, floor], [H.x + H.w, floor]], 1.8, "deck"),
  );
}

module.exports = {
  drawEscapeStairAndChamberOfMirrors,
  drawHypogeumAmaranthineAndFlood,
};
