// Clean archival geometric plaques, title/key/terminal cartouches, and high-contrast
// style-native architectural fate marks for The Ship's Company (pirate-freedom-genealogy).
// Every single badge & stroke uses style-native tintless ink (`pen(..., { press })`) over
// style-native cutaway/interior fills so Folio, Blueprint, AND monochrome Ink ALL achieve
// razor-sharp legibility without relying on hue alone! ZERO cartoon cast.js figures.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { PAL } = require("./company-hulls");
const { group, shape, ring, arc } = K;
const { facet, pen, joined, diamond } = P;

// Chamfered 8-corner archival museum frame (never triggers plain-slab rules, crisp in Folio/Blueprint/Ink)
function notchedBox(x, y, w, h, c = 6) {
  return [
    [x + c, y],
    [x + w - c, y],
    [x + w, y + c],
    [x + w, y + h - c],
    [x + w - c, y + h],
    [x + c, y + h],
    [x, y + h - c],
    [x, y + c],
  ];
}

// Framed museum cartouche (Title, Key, or Terminal Bay) with optional open top portal break
function panelFrame(
  x,
  y,
  w,
  h,
  { chamfer = 7, fillKind = "cutaway", fillTint = null, innerRule = true, dividerY = null, topGap = null } = {},
) {
  const outer = notchedBox(x, y, w, h, chamfer);
  const d = 4.0;
  const inner = notchedBox(x + d, y + d, w - 2 * d, h - 2 * d, Math.max(3, chamfer - 2));
  const pins = [
    [x + chamfer, y + chamfer],
    [x + w - chamfer, y + chamfer],
    [x + w - chamfer, y + h - chamfer],
    [x + chamfer, y + h - chamfer],
  ].map(([px, py]) => diamond(px, py, 1.9, 1.9));
  // If topGap = [gx0, gx1], leave a clean architectural break in the top border rules for an entering track!
  const borderLoop = (pts, gx0, gx1, width) => {
    if (!topGap) return pen([...pts, pts[0]], width, { press: [1, 1], curved: false });
    const ty = pts[0][1];
    return group(
      pen([[gx1, ty], ...pts.slice(1), pts[0], [gx0, ty]], width, { press: [1, 1], curved: false }),
      pen([[gx0, ty - 2], [gx0, ty + 2]], width, { press: [1, 1], curved: false }),
      pen([[gx1, ty - 2], [gx1, ty + 2]], width, { press: [1, 1], curved: false }),
    );
  };
  return group(
    shape(outer, fillKind, fillTint, null),
    borderLoop(outer, topGap?.[0], topGap?.[1], 1.25),
    innerRule && borderLoop(inner, topGap?.[0], topGap?.[1], 0.55),
    innerRule && facet(joined(pins), PAL.brass, false),
    dividerY !== null &&
      pen(
        [
          [x + 22, dividerY],
          [x + w - 22, dividerY],
        ],
        0.7,
        { press: [0.85, 0.85], curved: false },
      ),
  );
}

// Bold high-contrast Death Diamond (`×` inside chamfered diamond) — unmistakable in Folio, Blueprint & Ink!
function deathMark(x, y) {
  const r = 7.2;
  const outer = diamond(x, y, r, r);
  const inner = diamond(x, y, r - 2.0, r - 2.0);
  return group(
    shape(outer, "roof", PAL.crimson, null),
    shape(inner, "cutaway", null, null),
    pen([...outer, outer[0]], 1.15, { press: [1, 1], curved: false }),
    pen([[x - 3.6, y - 3.6], [x + 3.6, y + 3.6]], 1.75, { press: [1, 1], curved: false }),
    pen([[x + 3.6, y - 3.6], [x - 3.6, y + 3.6]], 1.75, { press: [1, 1], curved: false }),
  );
}

// High-contrast Silent End (`○` open hollow circle + compact horizontal frayed tail ticks, stays inside column!)
function silentMark(x, y) {
  const r = 4.5;
  const circle = ring(x, y, r, r, 10);
  return group(
    shape(circle, "cutaway", null, null),
    pen([...circle, circle[0]], 1.35, { press: [1, 1] }),
    // Compact rightward frayed wisps (strictly <= 9u wide so they NEVER pierce column borders!)
    pen([[x + r + 1.2, y - 2.6], [x + r + 6.5, y - 4.2]], 1.1, { press: [1, 0.7], curved: false }),
    pen([[x + r + 1.4, y], [x + r + 7.8, y]], 1.2, { press: [1, 0.7], curved: false }),
    pen([[x + r + 1.2, y + 2.6], [x + r + 6.5, y + 4.2]], 1.1, { press: [1, 0.7], curved: false }),
  );
}

// High-contrast Safe in Veracruz sanctuary arch doorway emblem (identical on matrix rows & key!)
function sanctuaryMark(x, y) {
  const outer = [[x - 6.0, y + 6.0], [x - 6.0, y - 1.2], ...arc(x, y - 1.2, 6.0, 6.2, 180, 360, 8), [x + 6.0, y + 6.0]];
  const opening = [[x - 3.1, y + 6.0], [x - 3.1, y - 0.6], ...arc(x, y - 0.6, 3.1, 3.6, 180, 360, 8), [x + 3.1, y + 6.0]];
  return group(
    shape(outer, "masonry", PAL.brass, null),
    shape(opening, "cutaway", null, null),
    pen([...outer, outer[0]], 1.15, { press: [1, 1], curved: false }),
    pen(opening, 0.9, { press: [1, 1], curved: false }),
  );
}

// Broken shackle mark (`set free` — two parted iron C-links beside freed crew names & in key!)
function freedMark(x, y) {
  const left = arc(x - 4.0, y, 3.4, 3.2, 60, 300, 7);
  const right = arc(x + 4.0, y, 3.4, 3.2, -120, 120, 7);
  return group(
    pen(left, 1.5, { press: [1, 1] }),
    pen(right, 1.5, { press: [1, 1] }),
    // Tiny brass parted glint between the broken halves
    pen([[x, y - 3.6], [x, y - 1.4]], 1.1, { tint: PAL.brass, press: [1, 1], curved: false }),
    pen([[x, y + 1.4], [x, y + 3.6]], 1.1, { tint: PAL.brass, press: [1, 1], curved: false }),
  );
}

// Small filled entry-berth post dot where a crew member first joins their entry ship
function entryNode(x, y, tint) {
  const c = ring(x, y, 3.6, 3.6, 8);
  return group(
    shape(c, "masonry", tint, null),
    pen([...c, c[0]], 1.1, { press: [1, 1] }),
  );
}

// Compact engraved compass-point ornament for the top-left Title Cartouche
function compassOrnament(cx, cy, r = 10) {
  return group(
    shape(diamond(cx, cy, r, r * 0.34), "metal", PAL.brass, null),
    shape(diamond(cx, cy, r * 0.34, r), "metal", PAL.brass, null),
    pen([[cx - r - 18, cy], [cx - r - 2, cy]], 0.75, { press: [1, 1], curved: false }),
    pen([[cx + r + 2, cy], [cx + r + 18, cy]], 0.75, { press: [1, 1], curved: false }),
    pen([...diamond(cx, cy, r, r * 0.34), [cx, cy - r * 0.34]], 0.85, { press: [1, 1], curved: false }),
  );
}

module.exports = {
  notchedBox,
  panelFrame,
  deathMark,
  silentMark,
  sanctuaryMark,
  freedMark,
  entryNode,
  compassOrnament,
};
