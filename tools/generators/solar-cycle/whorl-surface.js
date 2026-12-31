// Local engravings, positioned by the same projected anchors as the reader.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { PAL } = require("./whorl-shell");
const { group, place, smooth, rough, ribbon, ring, arc, box, times, dice, shade, shape, line, opening, heightAt } = K;
const { facet, pen, strokes, joined } = P;

function gnarledTree(x, y, { h = 30, spread = 17, trunk = PAL.barkDk, leaf = PAL.leafMd, seed = 21 } = {}) {
  const rnd = dice(seed);
  const spine = smooth([[x - 1.1, y], [x + rnd(-2.0, 2.0), y - h * 0.35], [x + rnd(-1.8, 1.8), y - h * 0.68]], 10);
  const lobe = (cx, cy, rx, ry, t, s) => {
    const pts = rough(ring(cx, cy, rx, ry, 8 + (s % 2)), { amp: Math.min(rx, ry) * 0.26, seed: s, levels: 1 });
    return group(facet(pts, t, false), pen([...pts, pts[0]], 0.65, { press: [0.8, 0.8], curved: false }));
  };
  return group(
    lobe(x + spread * 0.34, y - h * 0.76, spread * 0.4, h * 0.19, shade(leaf, 0.88), seed + 1),
    lobe(x - spread * 0.32, y - h * 0.78, spread * 0.42, h * 0.2, shade(leaf, 0.94), seed + 2),
    facet(ribbon(spine, Math.max(2.6, h * 0.09), Math.max(1.2, h * 0.045)), trunk, false),
    lobe(x, y - h * 0.88, spread * 0.44, h * 0.19, leaf, seed + 3),
  );
}

function poplarTree(x, y, { h = 21, w = 5.0, tint = PAL.leafMd, seed = 51 } = {}) {
  const rnd = dice(seed);
  const pts = [
    [x, y - h],
    [x + w * 0.44, y - h * 0.78],
    [x + w * 0.62 * rnd(0.9, 1.1), y - h * 0.54],
    [x + w * 0.48, y - h * 0.3],
    [x + w * 0.22, y - h * 0.15],
    [x - w * 0.22, y - h * 0.15],
    [x - w * 0.48, y - h * 0.3],
    [x - w * 0.62 * rnd(0.9, 1.1), y - h * 0.54],
    [x - w * 0.44, y - h * 0.78],
  ];
  return group(
    facet([[x - 0.9, y], [x - 0.7, y - h * 0.22], [x + 0.7, y - h * 0.22], [x + 0.9, y]], PAL.barkDk, false),
    facet(pts, tint, false),
    pen([...pts, pts[0]], 0.6, { press: [0.8, 0.8], curved: false }),
  );
}

// Sculpted organic mountain ridge tapering cleanly into adjacent slopes with architectural ridge ink lines.
function mountainRidgeBand(skyPts, basePts, litTint, shdTint, hatch = "diagonal") {
  const sky = smooth(skyPts, 12);
  const base = smooth(basePts, 16);
  const parts = [
    facet([...sky, ...base.slice().reverse()], litTint, false),
    pen(sky, 0.95, { press: [0.85, 0.85] }),
  ];
  for (let i = 1; i < skyPts.length - 1; i++) {
    const prev = skyPts[i - 1], cur = skyPts[i], next = skyPts[i + 1];
    if (cur[1] < prev[1] && cur[1] <= next[1]) {
      const bY = heightAt(base, Math.max(base[0][0], Math.min(base.at(-1)[0], cur[0] + 10)));
      const bRight = heightAt(base, Math.max(base[0][0], Math.min(base.at(-1)[0], next[0])));
      parts.push(
        shape(
          [
            cur,
            [cur[0] * 0.48 + next[0] * 0.52, cur[1] * 0.48 + next[1] * 0.52 + 4],
            next,
            [next[0] - 3, bRight],
            [cur[0] + 3, bY],
            [cur[0] + 5, (cur[1] + bY) * 0.48],
          ],
          "masonry",
          shdTint,
          hatch,
        ),
      );
    }
  }
  return group(parts);
}

// Arched colonnade batched via P.joined so openings stay light and crisp across all styles.
function cleanArcade(x, y, w, h, n, wallTint, openTint) {
  const s = w / n;
  const arches = times(n, (i) => opening(x + s * i + s * 0.14, y + h * 0.12, s * 0.72, h * 0.88, "round"));
  return group(
    shape(box(x, y, w, h), "masonry", wallTint, null),
    facet(joined(arches), openTint, false),
    ...arches.map((a) => pen(a, 0.65, { press: [0.8, 0.8], curved: false })),
  );
}

// Architectural vaulted chamber outline with custom arch spring ratio & segment count.
function batteredVault(x, y, w, h, batter = 5, { spring = 0.44, n = 12 } = {}) {
  const m = x + w / 2;
  return [
    [x + batter, y + h],
    [x, y + h * spring],
    ...arc(m, y + h * spring, w / 2, h * spring, 180, 360, n),
    [x + w, y + h * spring],
    [x + w - batter, y + h],
  ];
}

function polarWorks(at) {
  const stamp = (id, scale, ...parts) => place(group(parts), ...at[id], { scale });
  const [wx, wy] = at["west-pole"];
  const [rx, ry] = at["west-pole-reactor-viewing-room"];
  const [cx, cy] = at["trivigaunti-camp"];
  const [px, py] = at["mainframe-pylon"];
  const [, sy] = at["aureate-path"];
  const [mx, my] = at["mountains-that-look-at-mountains"];
  return group(
    shape([[wx - 24, sy - 35], [wx + 15, sy - 18], [wx + 21, wy + 27],
      [wx - 20, wy + 50], [wx - 28, wy + 20]], "metal", null, "cross"),
    shape([[wx - 4, sy - 11], [rx + 29, sy - 7], [rx + 29, sy + 7], [wx - 4, sy + 11]], "metal", PAL.ironLit),
    shape(box(rx - 6, sy + 7, 12, ry - sy - 7), "metal", PAL.sunGold),
    stamp("west-pole-reactor-viewing-room", 0.79,
      shape(batteredVault(-44, -44, 88, 88, 4, { spring: 0.48, n: 13 }), "metal", null, "cross"),
      shape(batteredVault(-38, -36, 76, 76, 4, { spring: 0.48, n: 11 }), "interior", null, null),
      shape(ring(0, 0, 14, 12.6, 14), "metal", PAL.ochreWarm, null),
      shape(ring(0, 0, 8.2, 7.4, 12), "glass", PAL.sunCore, null),
      facet(ring(0, 0, 3.8, 3.4, 10), PAL.sunWhite, false),
      strokes([[[-26, 0], [26, 0]], [[0, -26], [0, 26]]], 0.85, PAL.ironDk),
      line([[-34, 30], [34, 30]], 1.4, "deck"),
      // Viewing Room arched observation glass & medical bay chamber marker
      shape(opening(-34, -24, 18, 18, "round"), "glass", null, null),
      shape(ring(26, -16, 4.2, 4.2, 10), "glass", PAL.tunnelAccent, null),
    ),
    place(
      group(
        shape([[-12, 10], [-22, 26], [-8, 22]], "metal", PAL.ironMid, null),
        shape([[12, 10], [22, 26], [8, 22]], "metal", PAL.ironMid, null),
        shape([[-10, -24], [10, -24], [14, 18], [9, 26], [-9, 26], [-14, 18]], "metal", PAL.ironLit, null),
        facet([[0, -24], [10, -24], [14, 18], [9, 26], [0, 26]], PAL.ironMid, false),
        shape(arc(0, 24, 10, 9, 0, 180, 10), "glass", null, null),
        facet(box(-6, -12, 12, 3.2), PAL.sunCore, false),
        facet(box(-6, -2, 12, 3.2), PAL.sunCore, false),
      ),
      wx - 26, wy + 38, { scale: 0.70, turn: 38 },
    ),
    ...[-23, -6, 11, 26].map((dx, i) => group(
      shape([[cx + dx - 8, cy + 9], [cx + dx, cy - (i === 1 ? 11 : 6)], [cx + dx + 8, cy + 9]],
        i === 1 ? "roof" : "masonry", i === 1 ? PAL.crimson : PAL.stoneLit),
      line([[cx + dx, cy - 6], [cx + dx, cy - 14]], 0.6, "wall"),
    )),
    stamp("pas-shaped-city", 1.1,
      shape(
        [
          [0, -8], [4, -4], [11, -1], [9, 4], [5, 3],
          [6, 13], [2, 13], [0, 7], [-2, 13], [-6, 13],
          [-5, 3], [-9, 4], [-11, -1], [-4, -4],
        ],
        "masonry",
        PAL.ochreWarm,
        null,
      ),
    ),
    shape([[mx - 86, my + 30], [mx, my + 9], [px + 8, py + 24],
      [px + 2, my + 13], [mx - 18, my + 39], [mx - 79, my + 39]], "foundation", PAL.stoneMid, "cross"),
    stamp("mountains-that-look-at-mountains", 0.51,
      mountainRidgeBand(
        [[-63, 24], [-41, -34], [-25, -22], [-1, -74], [19, -56], [39, -92], [55, -54]],
        [[-63, 28], [-3, 4], [55, -44]],
        PAL.stoneLit,
        PAL.stoneMid,
        "horizontal",
      ),
      mountainRidgeBand(
        [[-61, 48], [-35, -20], [-17, -6], [7, -58], [25, -38], [43, -72], [57, -32]],
        [[-61, 54], [1, 22], [57, -24]],
        PAL.stoneMid,
        PAL.stoneShd,
        "diagonal",
      ),
      mountainRidgeBand(
        [[-65, 76], [-39, 14], [-19, 26], [3, -20], [21, -4], [39, -34], [55, 0]],
        [[-65, 82], [-1, 44], [55, 6]],
        PAL.stoneLit,
        PAL.stoneDk,
        "diagonal",
      ),
    ),
    shape([[px - 50, sy - 5], [px - 9, sy - 8], [px - 9, sy + 8], [px - 50, sy + 5]], "metal", PAL.ironLit),
    stamp("mainframe-pylon", 0.55,
      shape(
        smooth(
          [
            [-54, -64], [-22, -90], [18, -80], [44, -32], [50, 32],
            [34, 82], [-8, 94], [-48, 70], [-56, 0],
          ],
          16,
          true,
        ), "metal", null, "cross",
      ),
      shape(batteredVault(-44, -74, 82, 156, 5, { spring: 0.34, n: 14 }), "cutaway", null, null),
      // Concentric vaulted cathedral arches inside Mainframe
      pen(arc(-3, -10, 34, 52, 190, 350, 12), 0.9, { press: [0.7, 0.7] }),
      pen(arc(-3, -10, 24, 38, 190, 350, 10), 0.75, { press: [0.7, 0.7] }),
      // Monumental tapered faceted MAINFRAME PYLON anchoring the eastern Long Sun
      shape([[-12, -80], [12, -80], [20, 86], [-20, 86]], "metal", PAL.ironLit, null),
      facet([[0, -80], [12, -80], [20, 86], [0, 86]], PAL.ironMid, false),
      shape([[-24, 50], [-16, 22], [-16, 86], [-28, 86]], "metal", PAL.ironMid, null),
      shape([[16, 22], [24, 50], [28, 86], [16, 86]], "metal", PAL.ironDk, null),
      shape(box(-4, -64, 8, 136), "glass", PAL.sunGold, null),
      facet(box(-2, -58, 4, 124), PAL.sunWhite, false),
      // Hovering computational monolith slabs flanking the Pylon
      ...[
        [-41, -18, 12, 34, PAL.glassTint],
        [-36, 28, 14, 28, PAL.sunCore],
        [22, -24, 13, 38, PAL.glassTint],
        [20, 28, 13, 28, PAL.ochreWarm],
      ].map(([mx, my, mw, mh, gcol]) =>
        group(
          shape([[mx, my + 2], [mx + mw, my], [mx + mw, my + mh], [mx, my + mh + 2]], "metal", PAL.ironMid, null),
          facet(box(mx + 3, my + 6, 3.2, mh - 12), gcol, false),
        ),
      ),
    ),
  );
}

function flight(at) {
  const ax = 0, ay = 0;
  const parts = [];
  const envHull = smooth(
    [
      [ax - 76, ay], [ax - 60, ay - 17], [ax - 22, ay - 23], [ax + 26, ay - 21],
      [ax + 62, ay - 12], [ax + 80, ay], [ax + 62, ay + 12], [ax + 26, ay + 21],
      [ax - 22, ay + 23], [ax - 60, ay + 17],
    ],
    12,
    true,
  );
  const envBellyShd = smooth(
    [
      [ax - 72, ay + 3], [ax - 22, ay + 9], [ax + 26, ay + 8], [ax + 74, ay + 2],
      [ax + 58, ay + 12], [ax + 24, ay + 20], [ax - 22, ay + 22], [ax - 58, ay + 16],
    ],
    12,
    true,
  );
  parts.push(
    // Dorsal & ventral steering fins + crimson Trivigaunti pennant
    shape([[ax - 34, ay - 20], [ax - 70, ay - 33], [ax - 78, ay - 26], [ax - 62, ay - 12]], "roof", PAL.tileDk, null),
    shape([[ax - 34, ay + 20], [ax - 70, ay + 32], [ax - 78, ay + 25], [ax - 62, ay + 12]], "roof", PAL.tileDk, null),
    shape([[ax - 78, ay - 26], [ax - 95, ay - 30], [ax - 89, ay - 26], [ax - 95, ay - 22]], "roof", PAL.crimson, null),
    // Linen gasbag envelope with crisp architectural gore ribs & pen silhouette
    shape(envHull, "masonry", PAL.stoneLit, null),
    facet(envBellyShd, PAL.stoneMid, false),
    pen([...envHull, envHull[0]], 1.15, { press: [0.9, 0.9], curved: false }),
    // Brass mooring nose cone
    shape([[ax + 70, ay - 9], [ax + 80, ay], [ax + 70, ay + 9], [ax + 73, ay]], "metal", PAL.sunGold, null),
    // Longitudinal keel spine & curved transverse gore ribs
    pen(smooth([[ax - 74, ay], [ax, ay - 1], [ax + 78, ay]], 18), 0.75, { press: [0.7, 0.7] }),
    ...[-50, -28, -6, 16, 38, 56].map((dx) => {
      const h = 21 * Math.sqrt(Math.max(0.14, 1 - (dx / 78) ** 2));
      return pen([[ax + dx, ay - h], [ax + dx + 1.4, ay + h]], 0.6, { press: [0.7, 0.7] });
    }),
    // Four propeller booms & engine nacelles
    ...[-42, -16, 16, 42].flatMap((dx) => [
      pen([[ax + dx, ay + 20], [ax + dx, ay + 27]], 0.85, { press: [0.8, 0.8] }),
      shape(box(ax + dx - 3.6, ay + 25, 7.2, 3.2), "metal", PAL.ironMid, null),
    ]),
    // Suspension rigging cables to slung officer gondola
    line([[ax - 34, ay + 21], [ax - 24, ay + 34]], 0.7, "cable"),
    line([[ax - 14, ay + 22], [ax - 11, ay + 34]], 0.7, "cable"),
    line([[ax + 14, ay + 22], [ax + 11, ay + 34]], 0.7, "cable"),
    line([[ax + 34, ay + 20], [ax + 24, ay + 34]], 0.7, "cable"),
    shape([[ax - 28, ay + 34], [ax + 28, ay + 34], [ax + 32, ay + 39], [ax + 24, ay + 45], [ax - 24, ay + 45], [ax - 32, ay + 39]], "masonry", PAL.barkMd, null),
    shape(box(ax - 18, ay + 36, 36, 5.5), "glass", PAL.hallLit, null),
  );

  // Delicate drafted gossamer Fliers & hovering Ayuntamiento floaters in SKY ABOVE VIRON
  const flier = (fx, fy, sc = 1, flp = false) =>
    place(
      group(
        shape([[0, 0], [-14, -8], [-22, -4], [-10, 1], [-16, 4], [0, 2]], "glass", PAL.hallLit, null),
        shape([[0, 0], [14, -8], [22, -4], [10, 1], [16, 4], [0, 2]], "glass", PAL.hallLit, null),
        facet([[0, -3], [2.4, 4], [-2.4, 4]], PAL.barkDk, false),
      ),
      fx,
      fy,
      { scale: sc, flip: flp },
    );
  const floater = (fx, fy) =>
    group(
      shape([[fx - 13, fy], [fx - 7, fy - 4], [fx + 7, fy - 4], [fx + 13, fy], [fx + 8, fy + 3.5], [fx - 8, fy + 3.5]], "metal", PAL.ironMid, null),
      shape(box(fx - 5, fy - 3, 10, 2.4), "glass", null, null),
    );
  const [x, y] = at["sky-above-viron"];
  return group(
    place(group(parts), ...at["general-sabas-airship"], { scale: 0.61 }),
    flier(x - 24, y - 6, 0.66), flier(x + 8, y + 2, 0.5, true),
    floater(x - 37, y + 19), floater(x + 17, y + 17),
  );
}

// Terraces are drawn in depth order. The buildings on a shared northing
// keep that coordinate, even where the foreground hides their foundations.
function viron(at) {
  const stamp = (id, scale, ...parts) => place(group(parts), ...at[id], { scale });
  const [hill] = at["the-palatine"], [market] = at["viron-market"], [dock] = at["the-orilla"];
  const [villa] = at["bloods-villa"], [gate] = at["the-alambrera"];
  const [cemetery, cy] = at["old-cemetery"];
  const [bridge, by] = at["godlings-bridge"];
  const [sx] = at["sun-street-manteion"];
  const terrace = (top, y, fill) => shape([...top, [top.at(-1)[0], y], [top[0][0], y]], "masonry", fill, "brick");
  return group(
    shape(smooth([[villa - 53, 575], [villa - 23, 531], [cemetery, cy + 4], [hill - 67, 552],
      [hill - 15, 603], [villa - 20, 609]], 18, true), "foundation", PAL.leafLt, "diagonal"),
    ...[-1, 1].map(side => poplarTree(cemetery + side * 10, cy + 4, { h: 22, seed: 26 + side })),
    shape(opening(cemetery - 4, cy - 8, 8, 12, "round"), "masonry", PAL.stoneLit),
    stamp("bloods-villa", 1,
      gnarledTree(-32, 26, { h: 30, spread: 17, leaf: PAL.leafDk, seed: 111 }),
      gnarledTree(42, 28, { h: 32, spread: 18, leaf: PAL.leafMd, seed: 112 }),
      shape(box(-26, 12, 58, 12), "masonry", PAL.stoneShd, null),
      shape(box(-18, -18, 42, 36), "masonry", null, "brick"),
      K.battlement(-18, -18, 42, { h: 4.5, n: 5, tint: PAL.stoneMid, kind: "masonry" }),
      shape(box(-22, -28, 12, 46), "masonry", PAL.stoneLit, null),
      shape(box(16, -26, 12, 44), "masonry", PAL.stoneShd, null),
      shape(arc(-4, -4, 9, 10, 180, 360, 8).concat([[5, 8], [-13, 8]]), "glass", null, null),
      shape(box(6, -12, 14, 10), "interior", null, null),
    ),
    stamp("scyllas-fountain", 1,
      shape([[-6, 5], [6, 5], [4, 0], [-4, 0]], "masonry", PAL.stoneLit, null),
      shape(arc(0, 0, 5, 6, 180, 360, 8), "water", null, null),
    ),
    terrace([[villa - 43, 581], [bridge + 20, 581], [hill - 76, 565]], 606, PAL.stoneMid),
    stamp("endroad", 1,
      shape(box(-9, -8, 18, 18), "masonry", PAL.stoneLit, null),
      shape([[-11, -8], [0, -15], [11, -8]], "roof", PAL.tileRoof, null),
      shape(box(11, -4, 14, 14), "masonry", PAL.stoneMid, null),
      shape([[9, -4], [18, -10], [27, -4]], "roof", PAL.tileDk, null),
    ),
    shape(box(bridge - 17, by - 5, 34, 18), "masonry", null, "brick"),
    shape(opening(bridge - 10, by - 1, 20, 14, "round"), "interior", PAL.stoneDk),

    terrace([[hill - 98, 580], [hill - 57, 529], [hill + 19, 530], [hill + 54, 565],
      [market - 36, 586]], 618, PAL.stoneMid),
    cleanArcade(hill - 71, 580, 101, 25, 5, PAL.stoneShd, PAL.stoneDk),
    terrace([[hill - 34, 517], [hill + 4, 517], [hill + 29, 544]], 556, PAL.stoneLit),
    stamp("caldes-palace", 0.79,
      shape(box(-25, -31, 50, 72), "masonry", PAL.stoneLit, "brick"),
      shape(box(-13, -49, 26, 18), "masonry", PAL.stoneLit, null),
      shape([[-17, -49], [0, -65], [17, -49]], "roof", PAL.tileRoof, null),
      facet([[0, -65], [17, -49], [0, -49]], PAL.tileDk, false),
      shape(box(-8, -45, 16, 10), "interior", null, null),
      pen([[-20, -31], [-20, -47]], 0.9, { press: [0.9, 0.9] }),
      pen([[20, -31], [20, -47]], 0.9, { press: [0.9, 0.9] }),
      shape([[-20, -47], [-5, -43], [-20, -39]], "roof", PAL.crimson, null),
      shape([[20, -47], [35, -43], [20, -39]], "roof", PAL.crimson, null),
      shape(box(-19, -15, 38, 28), "interior", null, null),
      cleanArcade(-19, 13, 38, 26, 5, PAL.stoneLit, PAL.ochreWarm),
    ),
    stamp("grand-manteion", 0.79,
      shape(box(-20, -35, 40, 58), "masonry", PAL.stoneLit, "brick"),
      shape(arc(0, -35, 20, 26, 180, 360, 12).concat([[20, -35], [-20, -35]]), "roof", PAL.tileRoof, null),
      pen([[-10, -53], [-10, -35]], 0.7, { press: [0.8, 0.8] }),
      pen([[0, -61], [0, -35]], 0.7, { press: [0.8, 0.8] }),
      pen([[10, -53], [10, -35]], 0.7, { press: [0.8, 0.8] }),
      shape(box(-4, -65, 8, 6), "masonry", PAL.sunCore, null),
      shape(opening(-10, -19, 20, 32, "vault"), "interior", null, null),
      shape(box(-4, -15, 8, 10), "glass", null, null),
    ),
    stamp("prolocutors-palace", 0.83,
      shape(box(-11, -32, 22, 58), "masonry", PAL.stoneMid, null),
      shape([[-13, -32], [0, -46], [13, -32]], "roof", PAL.ironDk, null),
      shape(box(-6, -20, 10, 14), "interior", null, null),
    ),

    terrace([[hill + 17, 548], [hill + 51, 511], [market - 81, 499], [market - 70, 493], [market - 47, 490],
      [market - 7, 525], [sx + 33, 503], [dock - 32, 564]], 602, PAL.stoneMid),
    stamp("viron-talus-foundry", 0.9,
      shape(box(-13, -5, 26, 18), "foundation", PAL.ironMid, "brick"),
      shape(box(-9, -21, 5, 16), "masonry", PAL.stoneShd, null),
      shape(box(3, -17, 5, 12), "masonry", PAL.stoneShd, null),
      shape(box(-7, 1, 14, 8), "interior", PAL.ochreWarm, null),
    ),
    stamp("ermines", 0.94,
      shape(box(-12, -18, 24, 34), "masonry", PAL.stoneLit, null),
      shape([[-14, -18], [0, -26], [14, -18]], "roof", PAL.tileRoof, null),
      shape(box(-8, -10, 16, 12), "interior", null, null),
    ),
    stamp("ermines-glasshouse-pool", 0.85,
      shape(arc(0, -3, 11, 14, 180, 360, 10).concat([[11, 5], [-11, 5]]), "glass", null, null),
      shape(box(-8, 1, 16, 4), "water", null, null),
    ),
    stamp("the-juzgado", 1,
      shape(box(-18, -22, 36, 46), "masonry", PAL.stoneLit, null),
      shape([[-22, -22], [0, -34], [22, -22]], "roof", PAL.stoneMid, null),
      cleanArcade(-14, -6, 28, 22, 4, PAL.stoneMid, PAL.hallLit),
    ),
    terrace([[market - 8, 526], [sx - 44, 506], [sx + 26, 507], [dock - 38, 563]], 569, PAL.stoneLit),
    stamp("brick-street-manteion", 0.82,
      shape(box(-12, -20, 24, 34), "masonry", PAL.stoneShd, null),
      shape([[-14, -20], [0, -30], [14, -20]], "roof", PAL.tileDk, null),
    ),
    stamp("sun-street-palaestra", 0.86,
      shape(box(-12, -13, 24, 26), "masonry", PAL.stoneLit, null),
      shape([[-14, -13], [0, -22], [14, -13]], "roof", PAL.tileRoof, null),
      facet(box(-8, -5, 7, 9), PAL.hallLit, false),
      shape(box(12, 1, 14, 12), "masonry", PAL.stoneMid, null),
    ),

    terrace([[market - 36, 582], [market + 12, 526], [sx + 14, 528],
      [sx + 41, 550], [dock + 23, 600]], 614, PAL.stoneLit),
    stamp("sun-street-cenoby", 0.97,
      shape(box(-9, -15, 18, 28), "masonry", PAL.stoneMid, null),
      cleanArcade(-7, -1, 14, 14, 2, PAL.stoneShd, PAL.hallLit),
      shape([[-10, -15], [0, -21], [10, -15]], "roof", PAL.tileDk, null),
    ),
    stamp("sun-street-manteion", 0.73,
      shape(box(-29, -26, 58, 54), "masonry", null, "brick"),
      // Red-clay temple roof with open roof god-gate
      shape([[-33, -26], [-5, -46], [5, -46], [33, -26]], "roof", PAL.tileRoof, null),
      facet([[0, -46], [5, -46], [33, -26], [9, -26]], PAL.tileDk, false),
      // Cutaway sanctuary interior + framed glass Sacred Window + stone altar
      shape(box(-23, -21, 46, 47), "interior", null, null),
      shape(box(-19, -16, 18, 15), "roof", PAL.crimson, null),
      shape(box(-17, -14, 14, 11), "glass", null, null),
      shape(box(-10, 16, 20, 10), "masonry", PAL.barkMd, null),
      facet(box(-8, 15, 16, 2.4), PAL.crimson, false),
    ),
    stamp("orchids-yellow-house", 0.98,
      shape(box(-18, -26, 36, 46), "masonry", PAL.ochreWarm, null),
      shape([[-21, -26], [0, -36], [21, -26]], "roof", PAL.tileRoof, null),
      shape(box(-13, -18, 24, 15), "interior", null, null),
      cleanArcade(-14, 0, 26, 20, 3, PAL.ochreWarm, PAL.hallLit),
    ),
    stamp("burned-quarter", 0.8,
      shape([[-22, 14], [-22, -12], [-12, -20], [-4, -4], [4, -16], [14, 0], [18, 14]], "masonry", PAL.stoneShd, null),
      facet(box(-16, 0, 10, 14), PAL.stoneDk, false),
      facet(box(6, 2, 8, 12), PAL.stoneDk, false),
    ),
    stamp("viron-market", 0.81,
      ...[-24, -6, 12].map((ax, idx) =>
        group(
          shape([[ax, -7], [ax + 15, -7], [ax + 17, -2], [ax - 2, -2]], "roof", idx % 2 === 0 ? PAL.crimson : PAL.ochreWarm, null),
          pen([[ax + 1, -2], [ax + 1, 7]], 0.75, { press: [0.8, 0.8] }),
          pen([[ax + 14, -2], [ax + 14, 7]], 0.75, { press: [0.8, 0.8] }),
        ),
      ),
    ),
    stamp("master-xiphias-house", 0.42,
      shape(box(-14, -26, 28, 38), "masonry", PAL.stoneMid, null),
      shape([[-16, -26], [0, -36], [16, -26]], "roof", PAL.tileRoof, null),
      shape(box(-8, -14, 14, 12), "interior", null, null),
    ),
    stamp("sun-street-manse", 0.65,
      shape([[-10, 19], [-10, -19], [0, -31], [10, -19], [10, 19]], "masonry", PAL.stoneLit, null),
      shape([[-12, -19], [0, -33], [12, -19]], "roof", PAL.tileRoof, null),
      shape(box(-5, -15, 10, 13), "interior", null, null),
      shape(box(-4, 2, 8, 15), "interior", null, null),
    ),
    terrace([[dock - 61, 569], [dock - 28, 571], [dock + 38, 600]], 607, PAL.stoneMid),
    terrace([[market - 64, 588], [market - 8, 573], [gate + 62, 574], [dock + 32, 601]], 616, PAL.stoneMid),
    ...[-12, 1, 14].map((dx, i) => poplarTree(at["the-alameda"][0] + dx, 602, { h: 21 + i, seed: 102 + i })),
    stamp("teasels-tenement",
      shape(box(-8, -20, 16, 39), "masonry", PAL.stoneMid),
      shape([[-9, -20], [0, -26], [9, -20]], "roof", PAL.tileDk),
      ...[-14, -4, 6].map(y => facet(box(-3, y, 6, 6), PAL.hallLit, false)),
    ),
    stamp("the-alambrera", 0.72,
      shape(box(-23, -34, 46, 56), "masonry", null, "brick"),
      K.battlement(-23, -34, 46, { h: 5, n: 6, tint: PAL.stoneMid, kind: "masonry" }),
      shape(box(-27, -46, 12, 68), "masonry", PAL.stoneLit, null),
      shape(box(15, -46, 12, 68), "masonry", PAL.stoneShd, null),
      K.battlement(-27, -46, 12, { h: 4, n: 2, tint: PAL.stoneLit, kind: "masonry" }),
      K.battlement(15, -46, 12, { h: 4, n: 2, tint: PAL.stoneShd, kind: "masonry" }),
      ...[-15, -3, 9].map((wx) => facet(box(wx, -20, 4, 9), PAL.stoneDk, false)),
      shape(opening(-9, 2, 16, 18, "round"), "interior", PAL.stoneDk, null),
      pen([[-21, -50], [-21, -64]], 1.0, { press: [0.9, 0.9] }),
      shape([[-21, -64], [-7, -60], [-21, -56]], "roof", PAL.crimson, null),
      shape(opening(-8, 24, 12, 14, "vault"), "interior", null, null),
    ),
    stamp("the-orilla", 1,
      // Orilla waterfront cellar vaults
      shape(box(-19, 5, 64, 28), "foundation", null, "brick"),
      shape(opening(-15, 11, 18, 16, "vault"), "interior", null, null),
      shape(opening(7, 9, 24, 18, "vault"), "interior", null, null),
    ),
  );
}

function coast(at) {
  const stamp = (id, scale, ...parts) => place(group(parts), ...at[id], { scale });
  const [l, y] = at.limna, [x, h] = at["shrine-of-scylla"];
  const [lake, surface] = at["lake-limna"];
  const [path, py] = at["pilgrims-way"];
  const [t, ty] = at.trivigaunte, [m, my] = at.palustria, [u, uy] = at.urbs;
  return group(
    shape(smooth([[l - 55, y + 7], [l + 4, y - 9], [path, py], [lake, py + 5],
      [x - 22, h + 15], [x + 22, h + 14], [u - 36, 590], [u - 11, 620], [l - 7, 640]],
    15, true), "foundation", PAL.stoneMid, "horizontal"),
    line([[l + 9, y - 7], [path, py - 1], [lake, py + 3], [x, h + 13]], 1.3, "deck"),
    ...times(8, i => shape(ring(path + 3 + i * 12, py - 1 + 1.9 * Math.sin(i * 0.63), 2, 2, 7), "masonry", PAL.hallLit)),
    shape(arc(x, h - 7, 18, 18, 180, 360, 14), "glass", PAL.glassTint),
    ...[-12, -5, 5, 12].map(dx => shape(ribbon(smooth([[x + dx, h - 7], [x + dx - 2, h + 1],
      [x + dx + 2, h + 8], [x + dx, h + 13]], 4), 4, 3), "masonry", PAL.stoneLit)),
    shape(box(x - 22, h + 13, 44, 4), "masonry", PAL.stoneShd),
    stamp("limna", 0.94,
      shape(box(-25, -6, 16, 18), "masonry", PAL.stoneMid, null),
      shape([[-27, -6], [-17, -13], [-7, -6]], "roof", PAL.tileRoof, null),
      shape(box(-9, -12, 18, 24), "masonry", PAL.stoneLit, null),
      shape([[-11, -12], [0, -20], [11, -12]], "roof", PAL.tileRoof, null),
      facet(box(-21, 0, 6, 7), PAL.hallLit, false),
    ),
    shape(box(l + 6, y - 25, 18, 37), "masonry", PAL.stoneLit),
    shape([[l + 3, y - 25], [l + 15, y - 34], [l + 27, y - 25]], "roof", PAL.tileDk),
    ...times(3, i => shape(box(l + 11, y - 21 + i * 10, 8, 6), "interior")),
    shape(smooth([[l + 21, surface - 10], [lake, surface - 12], [x - 17, surface - 10],
      [x - 27, surface + 48], [lake + 8, surface + 77], [lake - 37, surface + 64]], 15, true), "water", PAL.oceanLit, "wave"),
    line([[l + 10, y + 7], [l + 35, y + 7]], 2, "deck"),
    line([[l + 33, y + 6], [l + 33, y + 16]], 1, "wall"),
    shape([[lake + 24, surface - 12], [lake + 46, surface - 12], [lake + 41, surface - 8],
      [lake + 28, surface - 8]], "masonry", PAL.barkMd),
    shape([[lake + 34, surface - 12], [lake + 34, surface - 28], [lake + 44, surface - 15]], "roof", PAL.barkMd),

    shape(smooth([[x + 36, 589], [u, uy + 7], [u + 55, uy + 14], [t - 109, ty + 28],
      [t - 26, ty + 26], [m + 31, my + 3], [m - 18, my + 31], [t - 183, 594], [u - 12, 600]],
    25, true), "foundation", PAL.leafLt, "diagonal"),
    ...times(8, i => {
      const x = u - 28 + i * 8;
      const y = uy + 9 - 14 - (7 * i % 11);
      return group(shape(box(x, y, 8, uy + 12 - y), "masonry", i % 3 ? PAL.stoneLit : PAL.stoneMid),
        shape([[x, y], [x + 4, y - 5], [x + 8, y]], "roof", PAL.tileDk));
    }),
    ...[[46, 13, 24], [63, 12, 29], [84, 9, 19], [107, 6, 21], [126, 2, 31], [144, -2, 39], [159, -8, 24]]
      .map(([dx, dy, h], i) => gnarledTree(u + dx, uy + dy, { h, spread: h * 0.76, seed: 64 + i * 7 })),
    ...times(9, i => pen([[u - 18 + i * 22, uy + 28], [u - 1 + i * 22, uy + 20]], 0.8)),
    ...times(6, i => {
      const x = t - 55 + i * 12;
      const y = ty - i * 7 % 29;
      return group(shape(box(x, y, 12, ty + 30 - y), "masonry", PAL.stoneLit),
        ...times(3, j => facet(box(x + 4, y + j * 8 + 4, 4, 5), PAL.stoneShd, false)));
    }),
    stamp("palace-of-trivigaunte", 1.2,
      shape(box(-26, 16, 10, 28), "masonry", PAL.stoneLit, null),
      shape(box(-16, 6, 11, 38), "masonry", PAL.stoneLit, null),
      shape(box(-5, -2, 11, 44), "masonry", PAL.stoneMid, null),
      shape([[-7, -2], [0.5, -14], [8, -2]], "roof", PAL.crimson, null),
      facet(box(-12, 12, 3.6, 5.5), PAL.hallLit, false),
      facet(box(-1, 4, 3.6, 6.5), PAL.hallLit, false),
    ),
    stamp("wick", 1,
      ...[-8, 0, 8].map((x, i) => group(
        shape(box(x - 4, i * 2, 8, 17 - i * 2), "masonry", PAL.stoneMid),
        shape([[x - 5, i * 2], [x, i * 2 - 5], [x + 5, i * 2]], "roof", PAL.tileDk),
        facet(box(x - 1, i * 2 + 4, 2, 4), PAL.stoneDk, false),
      )),
    ),
    ...times(8, i => line([[m - 22 + i * 6, my + 4], [m - 25 + i * 6, my - 5 - i % 4]], 0.7, "wall")),
    shape(ring(m, my + 7, 31, 4, 17), "water", null, "wave"),
  );
}

module.exports = { batteredVault, polarWorks, flight, viron, coast };
