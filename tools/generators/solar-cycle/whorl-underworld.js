// One set of chamber centres and passage bends for the engraving, journeys
// and switchable tunnel network.
"use strict";

const K = require("../../kit/shapes");
const { group, place, smooth, ribbon, ring, arc, box, times, shape, line, opening } = K;
const { facet, pen } = require("../../kit/paths");
const { PAL, rockCrater } = require("./whorl-shell");
const { batteredVault } = require("./whorl-surface");

function bedrock(at) {
  const [north] = at.endroad, [south] = at.palustria;
  const [sx, sy] = at["lander-bays"], [lake] = at["lake-limna"];
  const rim = smooth([
    [north - 48, 576], [north, 571], [279, 582], [443, 602], [at.limna[0], 587],
    [lake, 588], [at["shrine-of-scylla"][0], 554], [977, 574], [1140, 553],
    [south - 60, 517], [south + 42, 550],
  ], 26);
  const hull = smooth([
    [south + 42, 550], [south - 1, 602], [1186, 684], [1018, 782],
    [828, sy + 24], [656, sy + 43], [sx, sy + 38], [391, 837], [259, 775],
    [154, 704], [73, 646], [north - 48, 576],
  ], 23);
  const seam = (k, kind, tint, sag = 0) => {
    const curve = hull.slice(2, -2).map(([x, y]) => [
      x, 600 + (y - 600) * k + sag * Math.exp(-(((x - 380) / 190) ** 2)) + (1 - k) * 8 * Math.sin(x / 43),
    ]);
    return shape([...curve, ...hull.slice(2, -2).reverse()], "foundation", tint, kind);
  };
  return group(
    shape([...rim, ...hull.slice(1, -1)], "foundation", PAL.rockCrust, "diagonal"),
    seam(0.44, "cross", PAL.rockOuter),
    seam(0.65, "horizontal", PAL.rockDeep, 21),
    seam(0.94, "diagonal", PAL.stoneMid),
    ...[[349, 813, 24], [460, 852, 13], [675, 869, -4], [791, 856, -8], [965, 798, -21]]
      .map(([x, y, rot], i) => rockCrater(x, y, 13, 3.4, rot, i + 7)),
  );
}

function passages(at) {
  const [, hy] = at["mainframe-tunnels"], [bx, by] = at["lander-bays"];
  const [qx, qy] = at["division-headquarters"], [tx, ty] = at["tartaros-dark-shrine"];
  const [sx, sy] = at["shrine-of-scylla"], [sub] = at["ayuntamiento-submarine"];
  const [villa, vy] = at["bloods-villa"], [jail] = at["the-alambrera"];
  const [chapel] = at["oratorium-abolitus"];
  const [burned] = at["burned-quarter"];
  const branch = [bx, by - 68];
  const west = [chapel, hy - 41], east = [sx, hy + 3];
  const hub = at["mainframe-tunnels"];
  const quay = [sub, hy + 3];
  const lock = [jail, hy - 4];
  const vents = {
    "bloods-villa": [[villa + 13, vy + 30], [villa + 67, 559], [villa + 67, 642], west, lock],
    "oratorium-abolitus": [west, lock],
    "the-alambrera": [lock],
    "burned-quarter": [[burned, hy - 14]],
    "shrine-of-scylla": [[sx, sy + 48], [sx + 9, hy - 54], east, quay, [sub - 56, hy + 3]],
    "scyllas-cliff-cavern": [[sub - 56, hy - 54], [sub - 56, hy + 3]],
    "ayuntamiento-submarine": [quay, [sub - 56, hy + 3]],
    "division-headquarters": [[qx - 95, qy + 10], branch],
    "tartaros-dark-shrine": [[tx + 33, ty - 7], branch],
    "lander-bays": [branch],
  };
  const path = id => [at[id], ...vents[id], hub];
  const cuts = {
    "bloods-villa": [villa + 67, 600],
    "burned-quarter": [burned, 609],
    "the-alambrera": [jail, 612],
    "shrine-of-scylla": [sx, sy + 14],
  };
  const layers = Object.keys(vents).map(id => {
    const line = path(id);
    if (id === "bloods-villa") line.splice(0, 3, cuts[id]);
    else if (cuts[id]) line[0] = cuts[id];
    return line;
  });
  // Each shared segment needs ink only once.
  const unique = [];
  const seen = new Set();
  for (const line of layers) {
    for (let i = 1; i < line.length; i++) {
      const p = [line[i - 1], line[i]];
      if (!seen.has(String(p))) unique.push(p);
      seen.add(String(p));
    }
  }
  return { vents, branch, unique };
}

function gallery(at, tunnels) {
  const stamp = (id, ...parts) => place(group(parts), ...at[id]);
  const tracks = tunnels.unique;
  const lamps = tracks.flatMap(([a, b]) => {
    const n = Math.floor(Math.hypot(a[0] - b[0], a[1] - b[1]) / 48);
    return times(n, i => {
      const t = (i + 1) / (n + 1);
      const x = a[0] + t * (b[0] - a[0]), y = a[1] + t * (b[1] - a[1]);
      return group(shape(ring(x, y, 2.5, 2.1, 8), "glass", PAL.tunnelAccent),
        pen([[x, y - 4], [x, y + 4]], 0.55));
    });
  });
  return group(
    ...tracks.map(track => shape(ribbon(track, 15, 15), "masonry", PAL.tunnelWall)),
    ...tracks.map(([p]) => shape(ring(...p, 7.4, 7.4, 10), "masonry", PAL.tunnelWall)),
    ...tracks.map(track => shape(ribbon(track, 10, 10), "interior", PAL.tunnelHall)),
    ...tracks.map(([p]) => facet(ring(...p, 5.2, 5.2, 10), PAL.tunnelHall, false)),
    lamps,
    stamp("burned-quarter",
      shape(opening(-11, 37, 22, 17, "round"), "masonry", PAL.stoneMid),
      shape(opening(-7, 40, 14, 14, "round"), "interior", PAL.tunnelHall),
    ),
    stamp("oratorium-abolitus",
      shape(opening(-12, -10, 24, 22, "vault"), "masonry", PAL.stoneMid, null),
      shape(opening(-9, -7, 18, 17, "vault"), "interior", null, null),
      shape(box(-3, 2, 6, 7), "roof", PAL.crimson, null),
    ),
    stamp("quadrifons-iron-door",
      shape(opening(-12, -14, 24, 24, "round"), "masonry", PAL.stoneMid, null),
      shape(opening(-9, -11, 18, 19, "round"), "metal", PAL.ironMid, null),
      shape(opening(-6, -8, 12, 14, "round"), "metal", PAL.ironLit, null),
      pen([[0, -8], [0, 6]], 0.95, { press: [0.9, 0.9] }),
      facet(ring(-3, 0, 1.5, 1.5, 6), PAL.sunGold, false),
      facet(ring(3, 0, 1.5, 1.5, 6), PAL.sunGold, false),
    ),
    stamp("tartaros-dark-shrine",
      shape(opening(-17, -14, 34, 26, "vault"), "masonry", PAL.stoneDk, "cross"),
      shape(opening(-12, -10, 24, 20, "vault"), "interior", PAL.stoneShd, null),
      shape(ring(0, 0, 3.2, 3.2, 8), "roof", PAL.crimson, null),
    ),
    stamp("division-headquarters",
      // Left vault: Division Headquarters racked dormant chems
      shape(batteredVault(-98, -36, 98, 60, 5, { spring: 0.36, n: 12 }), "metal", null, "cross"),
      shape(batteredVault(-92, -30, 86, 49, 4, { spring: 0.36, n: 11 }), "interior", null, null),
      ...[-16, -5, 6, 17].map((ry) =>
        group(
          line([[-84, ry], [-14, ry]], 0.95, "deck"),
          times(9, (ci) => shape(box(-82 + ci * 7.6, ry - 7.4, 3.6, 6.4), "metal", ci % 2 === 0 ? PAL.ironLit : PAL.ironMid, null)),
        ),
      ),
      // Right vault: Domed Bio Stasis Hall with glass sleeper cylinders
      shape(batteredVault(0, -36, 96, 60, 5, { spring: 0.48, n: 14 }), "metal", null, "cross"),
      shape(batteredVault(6, -30, 84, 49, 4, { spring: 0.48, n: 13 }), "cutaway", null, null),
      pen(arc(48, -9, 38, 14, 180, 360, 12), 0.75, { press: [0.8, 0.8] }),
      ...times(6, (si) => {
        const sx = 14 + si * 12.2;
        return group(
          shape(box(sx, -9, 7.2, 24), "glass", null, null),
          facet(box(sx + 2.0, -5, 3.0, 16), PAL.sunWhite, false),
          shape(box(sx - 1, 15, 9.2, 3.2), "metal", PAL.ironMid, null),
        );
      }),
      // Connecting arched bulkhead doorway between Division HQ & Bio Stasis Hall
      shape(opening(-5, 3, 11, 16, "round"), "interior", PAL.tunnelWall, null),
    ),
    stamp("scyllas-cliff-cavern",
      shape(opening(-27, -12, 34, 23, "vault"), "masonry", PAL.stoneMid),
      shape(opening(-22, -8, 24, 17, "vault"), "interior", PAL.stoneDk),
    ),
    stamp("ayuntamiento-submarine",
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
    stamp("lander-bays",
      shape(batteredVault(-60, -56, 120, 100, 7, { spring: 0.46, n: 16 }), "metal", null, "cross"),
      shape(batteredVault(-52, -49, 104, 88, 6, { spring: 0.46, n: 14 }), "cutaway", null, null),
      // Rock-camouflaged hydraulic belly doors parting cleanly at the hull keel
      shape([[-52, 39], [-30, 39], [-40, 55], [-60, 49]], "foundation", null, "diagonal"),
      shape([[30, 39], [52, 39], [60, 49], [40, 55]], "foundation", null, "diagonal"),
      // Stepped metal gantry walkways & umbilical cables
      line([[-44, -16], [-22, -16]], 1.0, "deck"),
      line([[22, -16], [44, -16]], 1.0, "deck"),
      line([[-42, 10], [-24, 10]], 1.0, "deck"),
      line([[24, 10], [42, 10]], 1.0, "deck"),
      line([[-36, -28], [-16, -8]], 0.8, "cable"),
      line([[36, -28], [16, -8]], 0.8, "cable"),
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
        0, 0, { scale: 0.94 },
      ),
    ),
  );
}

module.exports = { bedrock, passages, gallery };
