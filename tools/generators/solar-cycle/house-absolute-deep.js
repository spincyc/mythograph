// Deep subterranean architectural vaults of House Absolute (Tier 3, y = 606..930)
// rendered strictly as a reference-only museum-print cross-section (Folio, Blueprint, Ink):
// Round 2 refinements:
// - Narrow Secretive Stair shifted right of oculus (x=536..580), descending cleanly onto a
//   solid masonry landing balcony (y=772) where the crimson-glyphed door sits solidly grounded,
//   with an engraved stepped stone flight descending cleanly to the Chamber of Mirrors floor!
// - Curio Room & Broad Open Stairway integrated as one open vaulted stair hall linking the
//   Chamber of Mirrors floor directly up to the left Hypogeum Apotropaic vestibule
// - Hypogeum Amaranthine: descending Secret House stairwell shifted cleanly left (x=726) away
//   from the 5 hanging brass warning bells (x=756..782), and sealed arras doorway seated solidly
//   ON the continuous stone vestibule/dais floor (y=902, ZERO floating door!).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { PAL, ROOMS, chamberFrame, archStairFlight, verticalStairShaft, flutedColumn, palaceLamp } = require("./house-absolute-pal");
const { group, ring, arc, box, times, shape, line, opening } = K;
const { facet, pen, strokes, joined } = P;

// 1. CURIO ROOM, BROAD OPEN STAIR, NARROW ESCAPE STAIR & FATHER INIRE'S CHAMBER OF MIRRORS
function drawEscapeStairAndChamberOfMirrors() {
  const E = ROOMS.escapeStair;
  const St = ROOMS.mirrorStore;
  const M = ROOMS.chamberMirrors;
  const floor = M.y + M.h;
  const chamberFloor = floor - 14;

  // Optical apparatus & vaulted oculus centered at cx = 368 (wide clearance from title at x=234 AND stair at x=536!)
  const cx = M.x + 200; // 368
  const backPanels = [
    [cx - 106, cx - 74, chamberFloor - 134, chamberFloor, PAL.mirrorGlass, PAL.mirrorFlash],
    [cx - 70, cx - 32, chamberFloor - 146, chamberFloor, PAL.mirrorWash, PAL.mirrorFlash],
    [cx - 28, cx + 14, chamberFloor - 154, chamberFloor, PAL.mirrorGlass, PAL.mirrorFlash],
    [cx + 18, cx + 54, chamberFloor - 148, chamberFloor, PAL.mirrorWash, PAL.mirrorFlash],
    [cx + 58, cx + 90, chamberFloor - 138, chamberFloor, PAL.mirrorGlass, PAL.mirrorFlash],
  ];
  const leftWingOut = [[cx - 126, chamberFloor - 122], [cx - 104, chamberFloor - 132], [cx - 102, chamberFloor + 2], [cx - 124, chamberFloor + 6]];
  const leftWingIn = [[cx - 122, chamberFloor - 118], [cx - 108, chamberFloor - 126], [cx - 106, chamberFloor - 1], [cx - 120, chamberFloor + 2]];
  const rightWingOut = [[cx + 88, chamberFloor - 134], [cx + 112, chamberFloor - 122], [cx + 114, chamberFloor + 6], [cx + 90, chamberFloor + 2]];
  const rightWingIn = [[cx + 92, chamberFloor - 128], [cx + 108, chamberFloor - 118], [cx + 110, chamberFloor + 2], [cx + 94, chamberFloor - 1]];

  const landingY = 772; // Solid stone landing inside Chamber of Mirrors supporting the crimson-glyphed door!

  return group(
    // UNIFIED CURIO ROOM & BROAD OPEN STAIR HALL (no closed wall separating shelves from stairwell!)
    chamberFrame(St.x, St.y, St.w, St.h, { thick: 6 }),
    shape(box(St.x, St.y, St.w, St.h), "cutaway", null, null),
    shape(box(St.x, chamberFloor, St.w, 14), "masonry", PAL.stoneMid, null),
    // Antique shelves of strange curiosities on left wall of open stair hall
    shape(box(St.x + 8, chamberFloor - 92, 36, 4), "roof", PAL.barkMd, null),
    shape(box(St.x + 8, chamberFloor - 58, 36, 4), "roof", PAL.barkMd, null),
    shape(ring(St.x + 19, chamberFloor - 101, 5.8, 5.8, 10), "metal", PAL.ochreGold, null),
    shape(box(St.x + 29, chamberFloor - 104, 8, 12), "glass", PAL.chalcedonyMid, null),
    shape(box(St.x + 12, chamberFloor - 72, 9, 14), "metal", PAL.verdigrisMid, null),
    shape(box(St.x + 25, chamberFloor - 70, 12, 12), "roof", PAL.amaranthMid, null),
    shape(box(St.x + 10, chamberFloor - 28, 28, 28), "roof", PAL.barkDk, null),
    shape(box(St.x + 10, chamberFloor - 28, 28, 4), "metal", PAL.ochreGold, null),
    // Continuous broad open stone stairway rising cleanly from the open Curio Hall floor up to Hypogeum Apotropaic
    // (upper shaft cut only above St.y so ZERO internal wall seals the shelf alcove off from the stair!)
    shape(box(St.x + 56, 562, 38, St.y - 562 + 8), "cutaway", null, null),
    shape(box(St.x + 56, 562, 152, 42), "cutaway", null, null),
    verticalStairShaft(St.x + 75, 574, chamberFloor, 18),

    // GRAND CHAMBER OF MIRRORS
    chamberFrame(M.x, M.y, M.w, M.h, { thick: 7 }),
    shape(box(M.x, M.y, M.w, M.h), "cutaway", null, null),
    shape(box(M.x, chamberFloor, M.w, 14), "masonry", PAL.stoneMid, null),
    // Wide open stone-arched passage piercing left wall straight into the open Curio Room & Broad Stair Hall
    shape(box(St.x + 88, chamberFloor - 48, 34, 48), "cutaway", null, null),
    shape(opening(M.x - 16, chamberFloor - 54, 32, 54, "round"), "cutaway", null, null),

    // Engraved circular architectural vault oculus centered cleanly at cx=368 (wide clear of stair at x=536!)
    shape(arc(cx, M.y + 30, 56, 22, 180, 360, 16).concat([[cx + 56, M.y + 30], [cx - 56, M.y + 30]]), "glass", null, null),
    line([[cx - 86, chamberFloor - 132], [cx, M.y + 18], [cx + 76, chamberFloor - 136]], 0.75, "guide"),
    line([[cx - 46, chamberFloor - 146], [cx, M.y + 18], [cx + 38, chamberFloor - 148]], 0.75, "guide"),

    // NARROW SECRETIVE STAIR descending cleanly to solid stone landing (y=772) + stepped stone flight to chamber floor!
    shape(box(E.x, E.y, E.w, landingY - E.y), "interior", null, null),
    verticalStairShaft(E.x + E.w * 0.5, E.y, landingY - 62, 14),
    // Solid masonry balcony landing & corbel pier supporting the crimson-glyphed doorway (NEVER floating,
    // and capped cleanly at the stair top x=582 with ZERO floating bar projecting to the right wall!)
    shape(box(E.x - 4, landingY, E.w + 8, 10), "masonry", PAL.stoneLit, null),
    shape(box(E.x, landingY + 10, E.w, chamberFloor - (landingY + 10)), "masonry", PAL.stoneShd, "brick"),
    // Stepped stone stair descending solidly from balcony landing (x=582, y=772) down to Chamber of Mirrors floor (x=648, y=908)!
    archStairFlight(E.x + E.w + 2, chamberFloor, M.x + M.w - (E.x + E.w) - 6, chamberFloor - landingY, {
      steps: 10,
      flip: true,
      solid: true,
      rail: true,
      closet: false,
      tint: PAL.stoneMid,
    }),
    // Arched door bearing the CRIMSON TERATOID GLYPH seated solidly ON the landing (y = 710..772)!
    shape(opening(E.x + 4, landingY - 62, 36, 62, "round"), "roof", PAL.barkMd, null),
    shape(opening(E.x + 8, landingY - 58, 28, 58, "round"), "interior", PAL.stoneMid, null),
    strokes(
      [
        [[E.x + 22, landingY - 48], [E.x + 22, landingY - 16]],
        [[E.x + 14, landingY - 38], [E.x + 30, landingY - 26]],
        [[E.x + 30, landingY - 38], [E.x + 14, landingY - 26]],
        ring(E.x + 22, landingY - 32, 6.0, 6.0, 9),
      ],
      1.6,
      PAL.crimson,
    ),

    // SEVEN-PANEL ANGLED FOLDING MIRROR APPARATUS
    ...backPanels.map(([x0, x1, y0, y1, fill, rim]) =>
      group(
        shape([[x0 - 2.2, y0 - 2.2], [x1 + 2.2, y0 - 2.2], [x1 + 2.2, y1 + 2.2], [x0 - 2.2, y1 + 2.2]], "metal", PAL.ochreGold, null),
        shape([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], "glass", fill, null),
        facet([[x0 + 2, y0 + 18], [x1 - 2, y0 + 5], [x1 - 2, y0 + 26], [x0 + 2, y0 + 39]], rim, false),
        pen([[x0 + 4, y0 + 48], [x1 - 4, y0 + 32]], 0.55, { tint: PAL.ironMid, curved: false }),
      ),
    ),
    ...[
      [leftWingOut, leftWingIn],
      [rightWingOut, rightWingIn],
    ].map(([outer, inner]) =>
      group(
        shape(outer, "metal", PAL.ochreDk, null),
        shape(inner, "metal", PAL.ochreLit, null),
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
    line([[M.x, floor], [M.x + M.w, floor]], 1.6, "deck"),
  );
}

// 2. HYPOGEUM AMARANTHINE (Bottom Right: x = 694..1366, y = 664..928)
// Secret House stairwell cleanly left at x=726, warning bells clearly right at x=756..782 (ZERO collision!),
// and sealed arras doorway seated solidly ON the continuous stone vestibule & dais floor (y=902)!
function drawHypogeumAmaranthine() {
  const H = ROOMS.hypogeumAmaranthine;
  const floor = H.y + H.h;
  const daisTop = floor - 26; // y = 902
  const tx = H.x + 210; // Phoenix Throne at x = 904

  // Five brass & silver warning bells hung in their own clear alcove bay (x=756..784, completely clear of stairwell at x=726!)
  const bells = [
    [H.x + 62, H.y + 84, 5.0],
    [H.x + 76, H.y + 106, 6.8],
    [H.x + 66, H.y + 132, 4.4],
    [H.x + 80, H.y + 154, 4.8],
    [H.x + 68, H.y + 178, 3.8],
  ];

  // Monumental double doors of lapis lazuli & silver opening onto eastern seaward vaulted gallery
  const doorX = H.x + 516; // x = 1210
  const doorTop = H.y + 44;

  return group(
    chamberFrame(H.x, H.y, H.w, H.h, { thick: 7 }),
    shape(box(H.x, H.y, H.w, H.h), "cutaway", null, null),
    // Calm recessed upper entablature frieze for "Hypogeum Amaranthine"
    shape(box(H.x, H.y, H.w, 40), "interior", null, null),
    shape(box(H.x, H.y, H.w, 5.5), "roof", PAL.amaranthMid, null),
    line([[H.x, H.y + 40], [H.x + H.w, H.y + 40]], 1.2, "wall"),

    // Fluted imperial marble colonnade spanning the hall
    ...times(6, (i) =>
      flutedColumn(H.x + 128 + i * 76, H.y + 40, floor - 14, 10.0),
    ),
    // Antique amaranthine velvet wall hangings between columns
    ...times(4, (i) => {
      const bx = H.x + 148 + i * 76;
      return group(
        shape([[bx, H.y + 44], [bx + 36, H.y + 44], [bx + 31, H.y + 146], [bx + 18, H.y + 162], [bx + 5, H.y + 146]], "roof", PAL.amaranthMid, null),
        facet([[bx + 6, H.y + 46], [bx + 30, H.y + 46], [bx + 26, H.y + 142], [bx + 18, H.y + 154], [bx + 10, H.y + 142]], PAL.amaranthLit, false),
        line([[bx + 3, H.y + 44], [bx + 33, H.y + 44]], 1.2, "deck"),
      );
    }),
    palaceLamp(H.x + 188, H.y + 40, 20),
    palaceLamp(H.x + 340, H.y + 40, 20),
    palaceLamp(H.x + 480, H.y + 40, 20),
    shape(box(H.x, floor - 14, H.w, 14), "masonry", PAL.stoneLit, null),

    // SECRET HOUSE ARRAS VESTIBULE, STAIRWELL (x=726) & SEPARATE WARNING-BELL BAY (x=756..782)
    shape(box(H.x + 4, H.y + 40, 96, daisTop - (H.y + 40)), "interior", null, null),
    // Continuous solid masonry floor running straight across arras vestibule AND stepped imperial dais (ZERO floating doorway!)
    shape(box(H.x + 2, daisTop, 298, 26), "masonry", PAL.stoneLit, null),
    shape(box(H.x + 2, daisTop, 298, 6), "masonry", PAL.marbleLit, null),
    shape(box(H.x + 300, daisTop + 9, 18, 17), "masonry", PAL.stoneMid, null),
    shape(box(H.x + 318, daisTop + 17, 16, 9), "masonry", PAL.stoneLit, null),
    // Secret House stairwell descending cleanly at x=726 (H.x + 32) straight to the arched doorway threshold ON daisTop!
    shape(box(H.x + 22, H.y, 20, 44), "interior", null, null),
    verticalStairShaft(H.x + 32, H.y + 2, daisTop - 62, 14),
    // Arched sealed arras doorway seated solidly ON the continuous stone vestibule floor (y = 840..902)!
    shape(opening(H.x + 17, daisTop - 62, 30, 62, "round"), "roof", PAL.barkMd, null),
    shape(opening(H.x + 21, daisTop - 58, 22, 58, "round"), "interior", PAL.stoneMid, null),
    // Five warning bells suspended cleanly in their own space right of the stairwell (ZERO overlap!)
    ...bells.map(([bx, by, br]) =>
      group(
        pen([[bx, H.y + 42], [bx, by - br]], 0.7, { tint: PAL.ochreDk, curved: false }),
        shape([[bx - br, by + br], [bx - br * 0.6, by - br], [bx + br * 0.6, by - br], [bx + br, by + br]], "metal", PAL.ochreGold, null),
        shape(ring(bx, by + br, br * 0.34, br * 0.34, 6), "metal", PAL.ochreLit, null),
      ),
    ),
    // Parted crimson-amaranthine velvet arras curtain framing the imperial dais
    shape([[H.x + 96, H.y + 40], [H.x + 122, H.y + 40], [H.x + 110, daisTop], [H.x + 92, daisTop]], "roof", PAL.amaranthMid, null),
    facet([[H.x + 100, H.y + 42], [H.x + 113, H.y + 42], [H.x + 104, daisTop - 1], [H.x + 96, daisTop - 1]], PAL.amaranthLit, false),

    // SCULPTED GILDED PHOENIX THRONE ON IMPERIAL DAIS
    shape([[tx - 24, daisTop], [tx - 22, daisTop - 72], [tx + 22, daisTop - 72], [tx + 24, daisTop]], "metal", PAL.ochreDk, null),
    shape([[tx - 17, daisTop - 8], [tx - 15, daisTop - 66], [tx + 15, daisTop - 66], [tx + 17, daisTop - 8]], "roof", PAL.amaranthMid, null),
    shape(box(tx - 26, daisTop - 25, 7, 25), "metal", PAL.ochreGold, null),
    shape(box(tx + 19, daisTop - 25, 7, 25), "metal", PAL.ochreGold, null),
    shape(
      [
        [tx - 36, daisTop - 76], [tx - 20, daisTop - 92], [tx - 7, daisTop - 82],
        [tx, daisTop - 94], [tx + 7, daisTop - 82], [tx + 20, daisTop - 92],
        [tx + 36, daisTop - 76], [tx + 17, daisTop - 68], [tx - 17, daisTop - 68],
      ],
      "metal",
      PAL.ochreGold,
      null,
    ),
    shape(ring(tx, daisTop - 82, 4.6, 5.8, 10), "glass", PAL.ochreLit, null),

    // MONUMENTAL DOUBLE DOORS OF LAPIS LAZULI & SILVER OPENING ONTO SEAWARD VAULTED GALLERY
    shape(opening(doorX + 10, doorTop + 4, H.x + H.w - doorX - 24, floor - doorTop - 18, "vault"), "interior", PAL.mirrorWash, null),
    shape([[doorX - 18, doorTop + 14], [doorX + 14, doorTop], [doorX + 14, floor - 14], [doorX - 18, floor - 24]], "glass", PAL.lapisMid, null),
    facet([[doorX - 13, doorTop + 20], [doorX + 9, doorTop + 9], [doorX + 9, floor - 20], [doorX - 13, floor - 27]], PAL.lapisLit, false),
    strokes(
      [
        [[doorX - 13, doorTop + 20], [doorX + 9, doorTop + 9], [doorX + 9, floor - 20], [doorX - 13, floor - 27], [doorX - 13, doorTop + 20]],
        [[doorX - 13, doorTop + 92], [doorX + 9, doorTop + 82]],
      ],
      1.3,
      PAL.marbleLit,
    ),
    shape([[H.x + H.w - 24, doorTop], [H.x + H.w, doorTop + 8], [H.x + H.w, floor - 14], [H.x + H.w - 24, floor - 14]], "glass", PAL.lapisMid, null),
    pen([[H.x + H.w - 24, doorTop], [H.x + H.w - 24, floor - 14]], 1.4, { tint: PAL.marbleLit, curved: false }),
    shape(box(doorX + 14, floor - 22, H.x + H.w - doorX - 38, 8), "masonry", PAL.stoneMid, null),
    line([[H.x, floor], [H.x + H.w, floor]], 1.6, "deck"),
  );
}

module.exports = {
  drawEscapeStairAndChamberOfMirrors,
  drawHypogeumAmaranthine,
};
