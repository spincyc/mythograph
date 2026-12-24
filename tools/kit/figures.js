// People, animals, vehicles, furniture and buildings for elevation sheets.
//
// Every part takes (x, y, options): the middle of the thing and the ground it
// stands on. All of them accept { scale, flip, turn }. At scale 1 a grown
// person is 16 units tall and everything else is drawn to match, so give one
// scale to all that stands on the same ground. Everything faces right until
// flipped. Each call returns a part, { structures, lines } (see shapes.js).
const K = require("./shapes");
const { INK, shade, shape, line, group, place, stroke, box, ring, arc, smooth, ribbon, comb, serpent, rad, times, dist, dice } = K;

const SKIN = "#ecd3b0", HOSE = "#4a3c30", WOOD = "#a9773f", DARK = "#33291f", PALE = "#fbf4e0", GOLD = "#d9a93c";
// Wraps a drawing made about the origin into a part that can be placed.
const part = (draw) => (x, y, options = {}) => place(group(draw(options)), x, y, options);

// ---- people ----
// Joints of a body 100 high: hip, neck, head, then [elbow, hand] and [knee, foot], far side first.
const POSES = {
  stand: { arms: [[-12, -64], [-11, -48], [12, -64], [12, -48]], legs: [[-4, -25], [-6, 0], [4, -25], [6, 0]] },
  walk: { neck: [1, -82], head: [3, -92], arms: [[-13, -66], [-19, -53], [13, -67], [23, -57]], legs: [[-7, -25], [-21, -4], [12, -27], [17, 0]] },
  run: { hip: [-2, -48], neck: [6, -80], head: [10, -89], arms: [[-8, -70], [-16, -60], [18, -68], [25, -78]], legs: [[-8, -26], [-27, -16], [14, -34], [17, -6]] },
  point: { arms: [[-12, -64], [-9, -50], [19, -77], [34, -82]], legs: [[-4, -25], [-6, 0], [5, -25], [8, 0]] },
  reach: { hip: [-1, -48], neck: [3, -81], head: [5, -91], arms: [[13, -68], [27, -64], [16, -71], [30, -70]], legs: [[-5, -25], [-9, 0], [6, -26], [8, 0]] },
  cheer: { arms: [[-15, -90], [-13, -108], [15, -90], [13, -108]], legs: [[-5, -25], [-9, 0], [5, -25], [9, 0]] },
  spread: { arms: [[-20, -76], [-34, -74], [20, -76], [34, -74]], legs: [[-6, -25], [-10, 0], [6, -25], [10, 0]] },
  bow: { hip: [-4, -47], neck: [17, -72], head: [26, -77], arms: [[12, -54], [10, -40], [24, -56], [22, -42]], legs: [[-5, -24], [-7, 0], [3, -24], [5, 0]] },
  dance: { neck: [-2, -82], head: [-3, -92], arms: [[-17, -70], [-27, -58], [13, -91], [8, -106]], legs: [[-9, -24], [-20, -4], [6, -25], [2, 0]] },
  twirl: { neck: [2, -82], head: [4, -92], arms: [[-15, -88], [-20, -102], [18, -74], [31, -80]], legs: [[3, -25], [0, 0], [13, -30], [23, -12]] },
  hold: { arms: [[-12, -64], [-11, -49], [13, -67], [21, -75]], legs: [[-4, -25], [-6, 0], [4, -25], [6, 0]] },
  carry: { neck: [-1, -82], head: [0, -92], arms: [[9, -64], [20, -60], [11, -62], [22, -57]], legs: [[-5, -25], [-12, -1], [8, -26], [10, 0]] },
  strike: { hip: [-2, -48], neck: [3, -81], head: [6, -91], arms: [[-12, -70], [-20, -60], [10, -94], [17, -108]], legs: [[-9, -24], [-20, 0], [11, -27], [14, 0]] },
  sit: { hip: [-2, -27], neck: [-3, -61], head: [-2, -71], arms: [[7, -43], [17, -38], [9, -42], [20, -36]], legs: [[15, -27], [15, 0], [17, -27], [18, 0]], low: true },
  kneel: { hip: [-4, -25], neck: [0, -59], head: [3, -69], arms: [[9, -45], [17, -50], [11, -44], [20, -49]], legs: [[4, -3], [-17, 0], [13, -25], [13, 0]], low: true },
  crouch: { hip: [-8, -18], neck: [3, -46], head: [10, -54], arms: [[10, -32], [18, -22], [13, -32], [22, -20]], legs: [[6, -24], [-3, 0], [9, -24], [5, 0]], low: true },
  ride: { hip: [0, -3], neck: [-1, -37], head: [0, -47], arms: [[7, -20], [17, -17], [9, -19], [20, -16]], legs: [[9, 8], [6, 27], [10, 9], [7, 29]], low: true },
  lie: { arms: [[-14, -66], [-21, -52], [14, -60], [22, -70]], legs: [[-6, -25], [-11, 0], [6, -26], [3, -2]] },
};
const joints = (pose) => ({ hip: [0, -48], neck: [0, -82], head: [0.5, -92], ...POSES[pose] });

// A small person: one stroke of ink, good up to about 24 units.
function silhouette(j, robe) {
  const { hip, neck, head: [hx, hy], arms, legs } = j, [bk, bf, fk, ff] = legs, sh = [neck[0], neck[1] + 12];
  const trunk = robe && !j.low ? [[hip[0] - 13, bf[1] - 5], [hip[0], hip[1]], [hip[0], -5], [hip[0], hip[1]], [hip[0] + 13, -5]] : [[hip[0] - 5, hip[1] + 8], bk, bf, bk, [hip[0], hip[1] + 8], fk, ff, fk, [hip[0] + 5, hip[1] + 8]];
  return line([[hx, hy + 12], [hx - 7, hy + 6], [hx - 5, hy - 4], [hx + 5, hy - 4], [hx + 7, hy + 6], [hx, hy + 12], sh, arms[0], arms[1], arms[0], [sh[0] - 7, sh[1] + 2], ...trunk, [sh[0] + 7, sh[1] + 2], arms[2], arms[3], arms[2], sh], 11);
}

const HATS = {
  none: () => [],
  hair: (x, y, t) => shape([[x + 5, y - 6], [x, y - 10], [x - 7, y - 7], [x - 9, y + 2], [x - 6, y + 6], [x - 4, y - 1], [x + 1, y - 3]], "interior", t || "#5b4330"),
  long: (x, y, t) => shape([[x + 5, y - 6], [x, y - 10], [x - 7, y - 8], [x - 10, y + 2], [x - 11, y + 19], [x - 4, y + 20], [x - 4, y - 1], [x + 1, y - 4]], "interior", t || "#6b4a2c"),
  bun: (x, y, t) => [shape(ring(x - 8, y - 6, 4.5, 4.5, 8), "interior", t || "#5b4330"), HATS.hair(x, y, t || "#5b4330")],
  hood: (x, y, t) => shape([[x + 6, y - 8], [x - 1, y - 13], [x - 9, y - 9], [x - 12, y + 3], [x - 11, y + 15], [x + 7, y + 14], [x + 1, y + 7], [x - 2, y - 1], [x + 2, y - 6]], "interior", t),
  brim: (x, y, t) => [shape([[x - 6, y - 4], [x - 5, y - 14], [x + 5, y - 14], [x + 6, y - 4]], "interior", t || "#4a3726"), shape(ring(x, y - 4.5, 14, 2.6, 12), "interior", t || "#4a3726")],
  plume: (x, y, t) => [HATS.brim(x, y, t), shape(smooth([[x + 4, y - 7], [x - 4, y - 18], [x - 16, y - 20], [x - 22, y - 12], [x - 13, y - 13], [x - 5, y - 9]], 9, true), "interior", PALE)],
  top: (x, y, t) => [shape([[x - 6, y - 5], [x - 7, y - 23], [x + 7, y - 23], [x + 6, y - 5]], "metal", t || DARK), shape(ring(x, y - 5, 11, 2, 10), "metal", t || DARK)],
  crown: (x, y, t) => [HATS.hair(x, y), shape([[x - 7, y - 5], [x - 9, y - 17], [x - 4, y - 11], [x, y - 18], [x + 4, y - 11], [x + 9, y - 17], [x + 7, y - 5]], "metal", t || GOLD)],
  jester: (x, y, t) => [shape([[x - 8, y - 3], [x - 10, y - 10], [x - 20, y - 11], [x - 23, y - 2], [x - 18, y - 19], [x - 8, y - 18], [x + 1, y - 25], [x + 8, y - 16], [x + 18, y - 16], [x + 21, y - 4], [x + 13, y - 10], [x + 8, y - 3]], "interior", t || "#b0603f"), shape(ring(x - 23, y - 1, 2.4, 2.4, 6), "metal", GOLD), shape(ring(x + 21, y - 3, 2.4, 2.4, 6), "metal", GOLD)],
  horns: (x, y, t) => [HATS.hair(x, y, t), shape([[x - 6, y - 6], [x - 12, y - 14], [x - 10, y - 23], [x - 7, y - 14], [x - 1, y - 8]], "interior", PALE), shape([[x + 2, y - 8], [x + 8, y - 13], [x + 10, y - 23], [x + 13, y - 13], [x + 6, y - 5]], "interior", PALE)],
  helmet: (x, y, t) => shape([[x - 9, y + 3], [x - 9, y - 4], [x - 4, y - 11], [x + 1, y - 13], [x + 6, y - 9], [x + 8, y - 2], [x + 4, y - 2], [x + 4, y + 3], [x + 1, y - 2], [x - 4, y - 1], [x - 5, y + 5]], "metal", t || "#9aa3a3"),
  pointed: (x, y, t) => shape([[x - 9, y - 3], [x - 4, y - 14], [x - 6, y - 32], [x + 4, y - 15], [x + 9, y - 4]], "interior", t || "#6d5a78"),
  cap: (x, y, t) => shape([[x - 8, y - 1], [x - 8, y - 8], [x - 1, y - 12], [x + 6, y - 8], [x + 12, y - 4], [x + 5, y - 4]], "interior", t || "#5d6468"),
  turban: (x, y, t) => shape(smooth([[x - 9, y - 3], [x - 8, y - 12], [x + 1, y - 16], [x + 9, y - 10], [x + 8, y - 3], [x, y - 6]], 6, true), "interior", t || PALE),
  bonnet: (x, y, t) => shape([[x + 4, y - 9], [x - 3, y - 12], [x - 10, y - 8], [x - 11, y + 3], [x - 5, y + 8], [x + 1, y - 3], [x + 8, y - 8]], "interior", t || PALE),
};
const rod = (x, y, top, foot, weight = 2.4) => line([[x, y - top], [x, y + foot]], weight);
const HELD = {
  staff: (x, y) => rod(x, y, 44, -y, 3),
  spear: (x, y) => [rod(x, y, 60, -y, 2.4), shape([[x - 3.5, y - 60], [x, y - 76], [x + 3.5, y - 60]], "metal", "#8d9696")],
  sword: (x, y) => [shape([[x - 1.8, y - 5], [x + 13, y - 44], [x + 17, y - 49], [x + 16, y - 42], [x + 2.4, y - 3]], "metal", "#c3cbca"), line([[x - 5, y - 7], [x + 6, y - 2]], 2.4)],
  dagger: (x, y) => [shape([[x - 2, y - 3], [x + 3, y - 22], [x + 3, y - 2]], "metal", "#dfe4e2"), line([[x - 4, y - 3], [x + 5, y - 1]], 2)],
  lantern: (x, y) => [line([[x, y], [x, y + 6]], 1.2), shape(box(x - 4.5, y + 6, 9, 12), "metal", "#ecc05c"), line([[x - 5.5, y + 18], [x + 5.5, y + 18]], 2)],
  torch: (x, y) => [line([[x - 2, y + 10], [x + 3, y - 14]], 3), shape([[x - 2, y - 13], [x - 1, y - 23], [x + 3, y - 20], [x + 6, y - 31], [x + 9, y - 18], [x + 8, y - 12]], "glass", "#e2933f")],
  candle: (x, y) => [shape(box(x - 1.6, y - 11, 3.2, 10), "interior", PALE), shape([[x - 2, y - 12], [x, y - 20], [x + 2, y - 12]], "glass", "#e2933f")],
  cup: (x, y) => shape([[x - 4, y - 10], [x + 5, y - 10], [x + 3, y - 4], [x + 1, y - 2], [x + 3, y + 2], [x - 2, y + 2], [x, y - 2], [x - 2, y - 4]], "metal", GOLD),
  book: (x, y) => shape([[x - 8, y - 6], [x, y - 3], [x + 8, y - 6], [x + 8, y + 3], [x, y + 6], [x - 8, y + 3]], "interior", PALE),
  banner: (x, y) => [rod(x, y, 74, -y, 2.4), shape([[x, y - 73], [x + 34, y - 69], [x + 27, y - 59], [x + 34, y - 49], [x, y - 46]], "interior", "#a5483a")],
  lute: (x, y) => [line([[x - 6, y + 4], [x + 22, y - 20]], 2.4), shape(smooth([[x - 4, y + 1], [x - 2, y + 10], [x - 12, y + 18], [x - 20, y + 11], [x - 14, y + 2]], 6, true), "interior", "#b98953")],
  bundle: (x, y) => shape(smooth([[x - 9, y + 4], [x - 8, y - 12], [x + 2, y - 18], [x + 12, y - 11], [x + 12, y + 3], [x, y + 7]], 8, true), "interior", "#c9a871"),
  oar: (x, y) => line([[x - 14, y - 22], [x + 18, y + 46]], 3),
  rifle: (x, y) => line([[x - 16, y + 8], [x + 30, y - 12]], 3),
};

// pose: any of POSES. dress: "coat", "gown", "robe" or "cloak". hat: any of HATS.
// hold: any of HELD, put in the near hand. Up to 1.5 times size a figure is a
// plain ink silhouette, and larger ones are dressed. plain: true keeps the ink.
function figure({ scale = 1, pose = "stand", dress = "coat", tint = "#a5583f", hose = HOSE, skin = SKIN, hat, hatTint, hair, mask, hold, plain = scale <= 1.5 } = {}) {
  if (!POSES[pose]) throw Error("No pose " + pose + ". Use " + Object.keys(POSES).join(", "));
  if (hat && !HATS[hat]) throw Error("No hat " + hat + ". Use " + Object.keys(HATS).join(", "));
  if (hold && !HELD[hold]) throw Error("Nothing called " + hold + " to hold. Use " + Object.keys(HELD).join(", "));
  const j = joints(pose), { hip, neck, head: [hx, hy], arms: [be, bh, fe, fh], legs: [bk, bf, fk, ff] } = j;
  const held = hold && HELD[hold](...fh), long = dress === "gown" || dress === "robe";
  let body;
  if (plain) body = group(silhouette(j, long), hat && hat !== "hair" && hat !== "hood" && HATS[hat](hx, hy + 1, hatTint || INK), held);
  else {
    const len = dist(hip, neck), ux = (neck[0] - hip[0]) / len, uy = (neck[1] - hip[1]) / len;
    const T = (u, v) => [hip[0] + ux * u * len - uy * v, hip[1] + uy * u * len + ux * v]; // along and across the trunk
    const dark = shade(tint, 0.8), cloth = "interior";
    const arm = (s, e, h, t) => group(shape(ribbon([s, e, h], 6.4, 4.6), cloth, t), shape(ring(h[0], h[1], 2.8, 2.8, 7), cloth, skin));
    const leg = (k, f) => group(shape(ribbon([[hip[0], hip[1] - 2], k, f], 8.4, 5), cloth, hose), shape([[f[0] - 3, f[1] - 5], [f[0] + 3, f[1] - 5], [f[0] + 9, f[1] - 1.4], [f[0] + 9, f[1] + 0.6], [f[0] - 3, f[1] + 0.6]], "metal", DARK));
    let skirt;
    if (dress === "gown") skirt = j.low ? [T(0.28, -6), T(0.28, 6), [fk[0] + 4, fk[1] - 5], [ff[0] + 8, 0], [bf[0] - 9, 0], [hip[0] - 12, hip[1] + 8]]
      : [T(0.3, -5.5), T(0.3, 5.5), [hip[0] + 13, -40], [hip[0] + 20, -18], [hip[0] + 24, 0], [hip[0] + 12, 1.6], [hip[0] + 2, 0], [hip[0] - 9, 1.6], [hip[0] - 22, 0], [hip[0] - 19, -18], [hip[0] - 12, -40]];
    if (dress === "robe") skirt = j.low ? [T(0.5, -8), T(0.5, 8), [fk[0] + 4, fk[1] - 5], [ff[0] + 6, 0], [bf[0] - 8, 0], [hip[0] - 11, hip[1] + 8]]
      : [T(0.5, -8), T(0.5, 8), [hip[0] + 9, -40], [hip[0] + 13, 0], [hip[0] + 4, 1.4], [hip[0] - 4, 0], [hip[0] - 13, 1.4], [hip[0] - 9, -40]];
    const folds = skirt && !j.low && [-0.42, 0.06, 0.5].map((f) => line([[hip[0] + f * 11, -44], [hip[0] + f * (dress === "gown" ? 30 : 17), -5]], 2, "wall", 1.5));
    body = group(
      dress === "cloak" && shape([T(1, 3), T(0.92, -9), T(0.2, -14), [hip[0] - 21, Math.min(-4, hip[1] + 34)], [hip[0] + 5, Math.min(-5, hip[1] + 36)], T(0.4, 7)], cloth, dark),
      hold === "banner" || hold === "staff" || hold === "spear" ? held : null,
      arm(T(0.88, -6), be, bh, dark),
      !long && [leg(bk, bf), leg(fk, ff)],
      skirt && shape(skirt, cloth, tint), folds,
      !skirt && shape([T(1, -3), T(0.93, -9), T(0.35, -6.5), T(-0.3, -10), T(-0.3, 10), T(0.35, 6.5), T(0.93, 9), T(1, 3)], cloth, tint),
      skirt && shape([T(1, -3), T(0.93, -9), T(0.28, -5.8), T(0.28, 5.8), T(0.93, 9), T(1, 3)], cloth, tint),
      line([T(0.3, -6), T(0.3, 6)], 2.2, "wall", 1.5),
      shape(box(hx - 2.5, hy + 4, 5, 8), cloth, skin),
      shape(ring(hx, hy, 7, 8, 12), cloth, skin),
      mask && shape([[hx - 3, hy - 4], [hx + 8, hy - 4], [hx + 7, hy + 1], [hx + 2, hy + 0.6], [hx - 3, hy + 1]], "metal", mask === true ? DARK : mask),
      !mask && line([[hx + 3.4, hy - 1], [hx + 3.5, hy - 1]], 1.6, "wall", 1.5),
      HATS[hat || (dress === "gown" ? "bun" : "hair")](hx, hy, hatTint || (hat === "hood" ? dark : hat && hat !== "hair" && hat !== "long" && hat !== "bun" ? undefined : hair)),
      hold === "banner" || hold === "staff" || hold === "spear" ? null : held,
      arm(T(0.88, 6), fe, fh, tint),
    );
  }
  if (pose === "lie") body = place(body, 46, -7, { turn: -90 });
  return place(body, 0, 0, { scale: 0.16 });
}
const person = part(figure);

// Many people for little weight: each rank is one outline. pikes: every fifth carries one.
const crowd = part(({ w = 120, n = Math.round(w / 8), rows = 1, gap = 7, tint = INK, pikes = false, seed = 21 } = {}) => {
  const rnd = dice(seed);
  return times(rows, (r) => {
    const pts = [], feet = [], y = -(rows - 1 - r) * gap;
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + ((i + 0.5 + (r % 2) / 2) * w) / (n + 0.5) + rnd(-1, 1), h = rnd(14.6, 17), u = h * 0.1, s = rnd(-0.6, 0.6), top = y - h * 0.76;
      if (pikes && (i + r) % 5 === 0) pts.push([x - 3.9, y], [x - 3.8, y - h * 1.6], [x - 3.4, y - h * 1.6], [x - 3.3, y]);
      feet.push([x - u * 0.35, y + 0.4], [x + s * 0.4, y - h * 0.36], [x + u * 0.35, y + 0.4]);
      pts.push([x - u * 1.1, y], [x + s - u * 1.1, y - h * 0.38], [x + s - u * 1.75, y - h * 0.42], [x + s - u * 1.5, y - h * 0.69], [x + s - u * 0.2, top], [x + s - u * 0.9, top - h * 0.08], [x + s - u * 0.85, top - h * 0.17], [x + s - u * 0.35, top - h * 0.24], [x + s + u * 0.35, top - h * 0.24], [x + s + u * 0.85, top - h * 0.17], [x + s + u * 0.9, top - h * 0.08], [x + s + u * 0.2, top], [x + s + u * 1.5, y - h * 0.69], [x + s + u * 1.75, y - h * 0.42], [x + s + u * 1.1, y - h * 0.38], [x + u * 1.1, y]);
    }
    return shape([...pts, ...feet.reverse()], "interior", tint);
  });
});

// ---- animals ----
// One outline from the withers over the head, down the near foreleg, along the
// belly, down the near hind leg and back over the rump. Legs are [top, knee, foot].
function beast({ front, belly, rump, legs, width = [9, 5], hoof = 5, tint, after = () => [] }) {
  const leg = (p, spread = 1) => {
    const q = ribbon(p, width[0] * spread, width[1]), n = p.length, [x, y] = p.at(-1);
    return [...q.slice(0, n), [x + hoof, y + 0.1], [x - hoof * 0.5, y + 0.1], ...q.slice(n)];
  };
  const far = shade(tint, 0.72);
  return group(legs.slice(2).map((p) => shape(leg(p), "metal", far)), shape([...front, ...leg(legs[0]), ...belly, ...leg(legs[1], 1.5), ...rump], "metal", tint), after());
}
const GAITS = {
  stand: [[[45, -62], [46, -32], [44, 0]], [[-36, -62], [-41, -34], [-38, 0]], [[49, -60], [54, -32], [52, 0]], [[-30, -60], [-33, -34], [-30, 0]]],
  walk: [[[45, -62], [44, -32], [34, -2]], [[-36, -62], [-42, -34], [-32, 0]], [[49, -62], [64, -40], [62, -8]], [[-34, -62], [-54, -36], [-62, -3]]],
  gallop: [[[48, -62], [72, -48], [92, -32]], [[-36, -62], [-62, -46], [-84, -28]], [[46, -62], [64, -40], [80, -22]], [[-30, -60], [-52, -38], [-72, -14]]],
};
const HORSE = {
  front: [[24, -101], [40, -119], [52, -137], [62, -147], [66, -156], [71, -146], [80, -134], [91, -118], [93, -109], [88, -103], [80, -107], [72, -114], [65, -111], [60, -98], [56, -82], [53, -68]],
  belly: [[26, -52], [4, -48], [-18, -53]], rump: [[-50, -66], [-55, -80], [-49, -95], [-34, -102], [-14, -98], [6, -96]],
};
// gait: "stand", "walk" or "gallop". saddle puts a cloth on its back.
const horseAt = ({ gait = "walk", tint = "#5c4330", saddle, mane = shade(tint, 0.6) }) => place(group(
  shape(gait === "gallop" ? [[-50, -92], [-66, -98], [-92, -92], [-104, -76], [-86, -82], [-70, -80], [-54, -82]] : [[-50, -93], [-62, -86], [-68, -58], [-64, -34], [-58, -40], [-58, -62], [-53, -80]], "metal", mane),
  beast({ ...HORSE, legs: GAITS[gait], tint }),
  shape([[26, -101], [40, -121], [52, -140], [63, -151], [60, -136], [52, -118], [44, -102], [34, -94]], "metal", mane),
  line([[79, -129], [79.2, -129]], 5, "wall", 1.5), line([[90, -112], [79, -118], [73, -138], [79, -118], [62, -112]], 2.4, "wall", 1.5),
  saddle && shape([[-12, -99], [22, -102], [24, -66], [-10, -62]], "interior", saddle),
), 0, 0, { scale: 0.155 });
const horse = part(horseAt);
const rider = part(({ gait, horseTint, saddle = "#8d4a32", flag, ...who } = {}) => [horseAt({ gait, tint: horseTint, saddle }), figure({ pose: "ride", ...who, scale: who.plain ? 1 : 2, ...(who.plain && { plain: true }) })].map((p, i) => (i ? place(p, 1, -14.6) : p)));
const ox = part(({ tint = "#8a6a4a", gait = "walk", horns = PALE } = {}) => place(group(
  shape([[-60, -84], [-68, -70], [-67, -36], [-72, -26], [-62, -28], [-61, -66], [-56, -78]], "metal", shade(tint, 0.7)),
  beast({ tint, width: [13, 8], hoof: 6, legs: GAITS[gait].map((l) => l.map(([x, y]) => [x, y])), front: [[30, -102], [46, -106], [60, -103], [68, -108], [80, -100], [92, -82], [94, -74], [86, -68], [74, -74], [66, -70], [62, -54], [56, -48]], belly: [[26, -42], [0, -38], [-20, -46]], rump: [[-58, -60], [-62, -80], [-56, -94], [-40, -97], [-10, -93], [12, -97]] }),
  shape([[66, -106], [60, -118], [66, -128], [67, -118], [74, -108]], "interior", horns), shape([[76, -104], [84, -112], [88, -124], [81, -116], [72, -108]], "interior", horns),
  line([[81, -90], [81.2, -90]], 5, "wall", 1.5),
), 0, 0, { scale: 0.145 }));
const dog = part(({ tint = "#6d5842", gait = "walk" } = {}) => place(beast({
  tint, width: [8, 5], hoof: 6, legs: GAITS[gait].map((l) => l.map(([x, y]) => [x * 0.9, y * 0.86])),
  front: [[30, -76], [44, -90], [50, -108], [54, -98], [60, -100], [68, -90], [86, -84], [86, -77], [70, -74], [60, -72], [54, -58], [48, -50]],
  belly: [[26, -42], [0, -48], [-16, -54]], rump: [[-44, -62], [-50, -70], [-70, -92], [-84, -96], [-72, -84], [-52, -78], [-30, -78], [0, -74]],
}), 0, 0, { scale: 0.085 }));
// Flying, beak to the right. A crow by default; give a pale tint for a gull or dove.
const bird = part(({ tint = "#2a211a" } = {}) => shape([[-9, 1.4], [-5.4, 0.2], [-3, -0.6], [-6.4, -6.6], [-5, -6.4], [-4.2, -7.6], [-2.6, -6.4], [-1.2, -6.6], [2, -1.6], [4.4, -2.4], [6, -1.9], [8.4, -0.7], [5.9, -0.2], [4, 1.3], [1.4, 2.2], [1.6, 5.4], [0.2, 4.6], [-0.8, 6], [-1.8, 4.4], [-2.8, 2.2], [-6, 2.4], [-8.4, 3.2]], "metal", tint));
// Far-off birds, each a stroke. w and h are the patch of sky they fill.
const flock = part(({ n = 6, w = 80, h = 30, seed = 13 } = {}) => {
  const rnd = dice(seed);
  return times(n, () => { const x = rnd(-w / 2, w / 2), y = -rnd(0, h), k = rnd(0.7, 1.2); return line([[x - 4 * k, y - 2 * k], [x - 1.4 * k, y + 0.4 * k], [x, y - k], [x + 1.4 * k, y + 0.4 * k], [x + 4 * k, y - 2 * k]], 1); });
});
const fish = part(({ tint = "#6d8086" } = {}) => [
  shape([[12, 0.4], [9, -3], [4, -4.6], [1.6, -7.4], [-1.4, -4.4], [-7, -2.6], [-10, -0.8], [-15, -5.2], [-16.6, -4.6], [-13.8, 0.2], [-16.6, 4.8], [-15, 5.2], [-10, 1.2], [-6, 3], [-1, 4.4], [4, 4.2], [9, 2.6]], "metal", tint),
  line([[5.8, -2.8], [5, 0], [5.8, 2.8]], 0.4), shape(ring(8.6, -0.6, 0.9, 0.9, 6), "roof", INK),
]);

// ---- vehicles ----
const wheel = (x, y, r, spokes = 8) => {
  const hub = [], k = spokes / 2;
  for (let i = 0; i < k; i++) { const a = (Math.PI * i) / k + 0.2, p = (s) => [x + s * r * Math.cos(a), y + s * r * Math.sin(a)]; hub.push(p(1), p(-1), [x, y]); }
  return group(shape(ring(x, y, r, r, r < 8 ? 12 : 16), "scaffold"), line(hub.slice(0, -1), 0.7));
};
const team = (n, x0, tint) => times(n, (i) => place(horseAt({ tint: i % 2 ? tint : shade(tint, 0.7) }), x0 + Math.floor(i / 2) * 24 + (i % 2) * 5, -(i % 2) * 0.3, { scale: 0.95 }));
// A closed coach. horses: how many draw it.
const carriage = part(({ tint = DARK, horses = 0, driver = true } = {}) => [
  team(horses, 33, "#5c4330"), horses && line([[17, -7], [26 + Math.floor((horses - 1) / 2) * 24, -9]], 0.7),
  shape([[-12, -6], [-14, -12], [-14.5, -22], [12.5, -22], [12, -12], [9, -6]], "metal", tint), shape([[-16, -22], [-14, -25], [12, -25], [14.5, -22]], "roof", shade(tint, 0.7)),
  shape(box(-3.6, -20, 7.6, 12.5), "metal", shade(tint, 1.4)), [[-12, -19, 6.8], [-2.6, -19, 5.6], [5.8, -19, 5]].map(([x, y, w]) => shape(box(x, y, w, 6), "glass", "#e7d3a0")),
  shape([[12, -9], [12.4, -16], [18.5, -16], [17.5, -9]], "metal", tint), wheel(-8.5, -6.2, 6.2), wheel(11.5, -5, 5),
  driver && place(figure({ pose: "sit", plain: true, hat: "brim" }), 15, -15.4, { scale: 0.85 }), horses && driver && line([[18, -21], [34, -16]], 0.35, "wall", 1.5),
]);
// A two-wheeled cart. load: "hay", "barrels", "sacks" or nothing. draw: "horse", "ox" or nothing.
const cart = part(({ load, draw, tint = WOOD } = {}) => [
  draw === "horse" ? place(horseAt({}), 34, 0, { scale: 0.95 }) : draw === "ox" ? ox(34, 0) : null, line([[13, -9], [draw ? 36 : 28, draw ? -10 : 0]], 1.1),
  load === "hay" && shape(smooth([[-17, -10], [-19, -17], [-12, -25], [0, -27], [12, -24], [17, -16], [15, -10]], 7), "interior", "#dcbf78"),
  load === "barrels" && [-9, 0, 9].map((x) => barrel(x, -11)), load === "sacks" && [[-9, -11], [1, -11], [10, -11], [-4, -17.5], [6, -17.5]].map(([x, y]) => sack(x, y)),
  shape([[-16, -14], [16, -14], [14, -8], [-14, -8]], "roof", tint), line([[-15, -11], [15, -11]], 0.4, "wall", 1.5), wheel(0, -6.6, 6.6),
]);
// An open boat. crew: how many sit in it, oars: they row. It floats with y at the water line.
const boat = part(({ crew = 1, oars = true, tint = "#8a6238", w = 26 + crew * 7 } = {}) => [
  times(crew, (i) => { const x = -w / 2 + 9 + ((i + 0.5) * (w - 18)) / crew; return [place(figure({ pose: "sit", plain: true }), x, 0, { scale: 0.95 }), oars && line([[x + 3, -7], [x - 7, 5]], 0.8)]; }),
  shape([[-w / 2, -5.5], [-w / 2 + 4, -4], [w / 2 - 5, -4], [w / 2, -7], [w / 2 - 4, 1], [w / 2 - 9, 3.4], [-w / 2 + 6, 3.4], [-w / 2 + 2, 0]], "roof", tint), line([[-w / 2 + 2, -2], [w / 2 - 3, -2]], 0.5, "wall", 1.5),
]);
// A three-master 130 long, seen from far off: on the same scale as people it would be three times as big.
const ship = part(({ sails = true, tint = "#7d5733", canvas = "#f3e8cb", flag = "#a5483a" } = {}) => [
  [[-34, 66, 0.9], [2, 84, 1], [34, 68, 0.9]].map(([x, h, k], m) => [
    line([[x, -14], [x, -h]], 1.6),
    sails ? [[0.97, 0.72, 11], [0.7, 0.42, 15], [0.4, 0.2, 17]].map(([a, b, w]) => shape([...smooth([[x - w * k * 0.85, -h * a], [x - w * k * 0.8 + 4, -h * (a + b) / 2], [x - w * k, -h * b]], 9), ...smooth([[x + w * k, -h * b], [x + w * k * 0.9 + 5, -h * (a + b) / 2], [x + w * k * 0.85, -h * a]], 9)], "interior", canvas)) : [0.9, 0.62, 0.36].map((a, i) => line([[x - 11 - i * 3, -h * a], [x + 11 + i * 3, -h * a]], 1.1)),
    m === 1 && flag && shape([[x, -h - 1], [x - 14, -h + 2], [x, -h + 6]], "interior", flag),
  ]),
  shape([[46, -17], [72, -30], [44, -60]], "interior", canvas), line([[44, -14], [76, -32]], 1.4),
  shape([[-58, -26], [-44, -25], [-42, -15], [34, -14], [38, -20], [54, -22], [48, -6], [42, 5], [-46, 5], [-54, -4]], "roof", tint),
  shape([[-56, -14], [49, -10], [47, -5], [-54, -8]], "interior", "#d8bd8c"), line(comb([-44, -11.4], [40, -8], 10, [0, 2]), 1.8, "wall", 1.5), line([[-58, -26], [-34, -66], [2, -84], [34, -68], [76, -32]], 0.4),
]);
// An iron steamer of the 1870s.
const steamer = part(({ tint = "#3b3f42", funnel = "#a5483a" } = {}) => [
  [[-38, 52], [30, 56]].map(([x, h]) => [line([[x, -12], [x, -h]], 1.4), line([[x, -h], [x - 20, -14], [x, -h], [x + 20, -14]], 0.35)]),
  shape(smooth([[-6, -42], [-16, -52], [-34, -56], [-58, -66], [-62, -56], [-40, -48], [-20, -42], [-8, -38]], 9, true), "interior", "#b9b2a4"),
  shape([[-9, -14], [-8, -42], [3, -42], [4, -14]], "metal", funnel), shape(box(-9, -42, 13, 5), "metal", DARK), shape(box(-24, -20, 44, 8), "interior", "#eadfc4"), line(comb([-20, -17], [16, -17], 7, [0, 2]), 1.8, "wall", 1.5),
  shape([[-62, -18], [-50, -13], [44, -13], [64, -19], [54, 4], [-52, 4]], "metal", tint), line([[-60, -15], [-48, -10], [44, -10], [61, -15]], 0.7), line([[-50, -13], [-50, -17], [44, -17], [44, -13]], 0.4),
]);
// An engine of the 1870s and its cars, drawn to the same scale as people. The engine leads on the right.
const train = part(({ cars = 2, tint = "#3e4f45", carTint = "#8d4a32" } = {}) => {
  const L = 46, x0 = -(cars * L) / 2 - 12, e = x0 + cars * L;
  const car = (x) => [shape(box(x + 2, -24, L - 5, 18), "metal", carTint), shape([[x, -24], [x + 3, -27.5], [x + L - 4, -27.5], [x + L - 1, -24]], "roof", "#4a3a30"), shape(times(5, (i) => { const a = x + 5 + i * 7.6; return [[a, -13], [a, -21], [a + 5, -21], [a + 5, -13]]; }).flat(), "glass", "#e7d3a0"), [8, 15, L - 18, L - 11].map((w) => wheel(x + w, -3.2, 3.2, 4)), line([[x - 2, -5], [x + 3, -5]], 1.4)];
  return [line([[x0 - 6, 0], [e + 72, 0]], 1.4), times(cars, (i) => car(x0 + i * L)),
    shape(smooth([[e + 53, -34], [e + 46, -46], [e + 24, -54], [e - 4, -62], [e - 14, -54], [e + 8, -46], [e + 34, -42], [e + 46, -32]], 10, true), "interior", "#d5cdbd"),
    shape(box(e + 2, -16, 17, 10), "metal", tint), shape([[e + 3, -16], [e + 6, -21], [e + 16, -20], [e + 18, -16]], "metal", DARK), // tender
    shape(box(e + 22, -27, 12, 20), "metal", carTint), shape([[e + 20, -27], [e + 22, -30], [e + 35, -30], [e + 37, -27]], "roof", "#4a3a30"), shape(box(e + 24.5, -24, 7, 7), "glass", "#e7d3a0"),
    shape([[e + 34, -20], [e + 60, -20], [e + 62, -17], [e + 62, -11], [e + 60, -8], [e + 34, -8]], "metal", tint), shape([[e + 50, -20], [e + 49, -28], [e + 46, -34], [e + 58, -34], [e + 55, -28], [e + 54, -20]], "metal", DARK), shape(ring(e + 42, -20, 3, 4, 8), "metal", GOLD),
    shape([[e + 62, -8], [e + 73, 0], [e + 60, 0]], "metal", "#6d4a32"), [40, 51].map((w) => wheel(e + w, -6, 6, 8)), [[7, 3], [14, 3], [60, 3]].map(([w, r]) => wheel(e + w, -r, r, 4)), line([[e + 40, -6], [e + 51, -6], [e + 60, -10]], 1.2)];
});
const balloon = part(({ tint = "#c9785a", stripe = "#efe0bd" } = {}) => {
  const gore = (k) => smooth([[0, -86], [27 * k, -74], [34 * k, -54], [24 * k, -34], [6 * k, -20]], 8);
  return [line([[-6, -20], [-4.5, -8], [4.5, -8], [6, -20]], 0.5), shape([...gore(-1).reverse(), ...gore(1)], "interior", tint), shape([...gore(-0.45).reverse(), ...gore(0.45)], "interior", stripe), line(gore(0), 0.4), shape([[-5, -8], [5, -8], [4, 0], [-4, 0]], "roof", WOOD), place(figure({ plain: true }), 0, -2.4, { scale: 0.7 })];
});

// ---- furniture and small things ----
const legs = (xs, h, w = 1.4, tint = WOOD) => xs.map((x) => shape(box(x - w / 2, -h, w, h), "roof", tint));
// laid: "meal", "papers" or nothing. cloth: a colour hanging over the edge.
const table = part(({ w = 28, tint = WOOD, cloth, laid } = {}) => [
  legs([-w / 2 + 2.4, w / 2 - 2.4], 8, 1.4, tint), shape(box(-w / 2, -9.2, w, 1.5), "roof", tint),
  cloth && shape([[-w / 2 - 0.6, -9.4], [w / 2 + 0.6, -9.4], [w / 2 + 0.4, -3.4], [w / 4, -4.6], [0, -3.4], [-w / 4, -4.6], [-w / 2 - 0.4, -3.4]], "interior", cloth),
  laid === "meal" && [shape([[-w * 0.3, -9.3], [-w * 0.3 - 1.6, -12], [-w * 0.3 - 0.8, -15], [-w * 0.3 + 1.2, -15], [-w * 0.3 + 1.8, -12], [-w * 0.3 + 0.6, -9.3]], "metal", "#8a9a8c"), shape([[-3, -9.4], [-4, -11], [4, -11], [3, -9.4]], "interior", PALE), shape(arc(0, -11, 2.8, 2.4, 180, 360, 6), "interior", "#b5713c"), [0.22, 0.36].map((f) => HELD.cup(w * f * 4, -41).structures).flat().map((s) => ({ structures: [{ ...s, points: s.points.map(([x, y]) => [x / 4, y / 4 + 0.4]) }], lines: [] }))],
  laid === "papers" && [shape([[-w * 0.32, -9.3], [-w * 0.3, -10.2], [-w * 0.02, -10.2], [0, -9.3]], "interior", PALE), place(shape([[-3, 0], [0, 1], [3, 0], [3, -1], [0, -0.2], [-3, -1]], "interior", PALE), w * 0.18, -10.2), candle(w * 0.38, -9.3)],
]);
const chair = part(({ tint = WOOD, back = 13 } = {}) => [legs([-3, 3], 5, 1.2, tint), shape([[-3.6, -back], [-2.4, -back], [-2.2, -5.4], [3.8, -5.4], [3.8, -4.2], [-3.6, -4.2]], "roof", tint)]);
const throne = part(({ tint = "#8a6234", cloth = "#8d3b32", steps = 2 } = {}) => [
  times(steps, (i) => shape(box(-11 - (steps - i) * 3, -(i + 1) * 2, 22 + (steps - i) * 6, 2), "masonry", "#d8cbab")),
  place(group(shape([[-8, 0], [-8, -20], [-9, -25], [-5, -22], [0, -29], [5, -22], [9, -25], [8, -20], [8, 0]], "metal", tint), shape([[-5.4, -7], [-5.4, -20], [0, -24], [5.4, -20], [5.4, -7]], "interior", cloth), shape(box(-7, -7, 14, 7), "metal", shade(tint, 0.8)), shape(box(-10, -11, 3, 11), "metal", tint), shape(box(7, -11, 3, 11), "metal", tint)), 0, -steps * 2),
]);
// sleeper: someone lies in it. canopy: posts and curtains.
const bed = part(({ w = 28, tint = WOOD, blanket = "#9a5a4a", canopy, sleeper } = {}) => [
  canopy && [shape(box(-w / 2, -26, w, 4), "interior", blanket), shape([[-w / 2, -22], [-w / 2 + 6, -22], [-w / 2 + 3.4, -12], [-w / 2 + 2.4, -2], [-w / 2, -2]], "interior", shade(blanket, 0.85)), shape([[w / 2, -22], [w / 2 - 6, -22], [w / 2 - 3.4, -12], [w / 2 - 2.4, -2], [w / 2, -2]], "interior", shade(blanket, 0.85))],
  shape(box(-w / 2, -6, w, 3.6), "interior", PALE), shape(smooth([[-w / 2 + 1.5, -6], [-w / 2 + 2, -9], [-w / 2 + 6, -9.4], [-w / 2 + 8, -6]], 3), "interior", "#fffaf0"),
  sleeper && [shape(ring(-w / 2 + 5.4, -10, 1.9, 2.1, 9), "interior", SKIN), HATS.hair(0, 0).structures.map((s) => ({ structures: [{ ...s, points: s.points.map(([x, y]) => [-w / 2 + 5.4 + y * 0.22, -10 - x * 0.22]) }], lines: [] }))],
  shape(sleeper ? smooth([[-w / 2 + 8, -5], [-w / 2 + 8.4, -9.4], [-w / 2 + 14, -10], [w / 2 - 8, -8.4], [w / 2 - 3, -9.6], [w / 2 - 0.6, -7], [w / 2 - 0.6, -3.6]], 5) : [[-w / 2 + 9, -6.8], [w / 2 - 0.6, -6.8], [w / 2 - 0.6, -3], [-w / 2 + 9, -3]], "interior", blanket),
  shape(box(-w / 2 - 1, -(canopy ? 26 : 13), 1.6, canopy ? 26 : 13), "roof", tint), shape(box(w / 2 - 0.6, -(canopy ? 26 : 9), 1.6, canopy ? 26 : 9), "roof", tint),
]);
const fire = part(({ logs = true } = {}) => [shape([[-3, 0], [-3.6, -3], [-1.7, -2.6], [-1, -7.4], [0.9, -3.6], [2.2, -5.4], [3.4, -2], [2.8, 0]], "glass", "#e2933f"), shape([[-1.3, 0], [-1.2, -2.4], [0.2, -4], [1.2, -1.6], [1, 0]], "glass", "#f3cf6b"), logs && line([[-4, 0.4], [4, -0.5], [0, 0], [-4, -0.5], [4, 0.4]], 1.1)]);
const hearth = part(({ h = 24, w = 18, tint = "#b9a58a", lit = true } = {}) => [shape([[-w / 2, 0], [-w / 2, -15], [-w * 0.34, -h], [w * 0.34, -h], [w / 2, -15], [w / 2, 0]], "masonry", tint, "brick"), shape(K.opening(-w * 0.32, -11, w * 0.64, 11), "roof", "#3b2b20"), lit && fire(0, -0.6), shape(box(-w / 2 - 1.2, -16, w + 2.4, 2), "masonry", shade(tint, 0.85))]);
const OF = {
  books: (r) => { const h = r(4, 6), w = r(1.1, 2); return [w, (x, y) => [[x, y], [x, y - h], [x + w, y - h], [x + w, y]]]; },
  jars: (r) => { const h = r(3, 4.6); return [3.4, (x, y) => [[x + 0.2, y], [x, y - h * 0.7], [x + 0.8, y - h], [x + 2, y - h], [x + 2.8, y - h * 0.7], [x + 2.6, y]]]; },
  bottles: () => [2.6, (x, y) => [[x, y], [x, y - 3], [x + 0.7, y - 4], [x + 0.7, y - 5.6], [x + 1.4, y - 5.6], [x + 1.4, y - 4], [x + 2.1, y - 3], [x + 2.1, y]]],
  skulls: () => [4.8, (x, y) => [[x + 1.1, y], [x + 1, y - 1.2], [x, y - 2.2], [x + 0.2, y - 3.8], [x + 1.4, y - 4.8], [x + 2.8, y - 4.8], [x + 4, y - 3.8], [x + 4.2, y - 2.2], [x + 3.2, y - 1.2], [x + 3.1, y]]],
};
// of: "books", "jars", "bottles" or "skulls". Each colour on a shelf is one shape.
const shelf = part(({ w = 24, h = 28, rows = 3, of = "books", tint = WOOD, seed = 17 } = {}) => {
  const rnd = dice(seed), tints = { books: ["#8d4a32", "#5f7480", "#8a7d4c"], jars: ["#a5c3b5", "#d8a58c", "#e3c368"], bottles: ["#5f7d66", "#8d4a32", "#7b8f96"], skulls: [PALE] }[of], s = h / rows;
  if (!tints) throw Error("A shelf holds " + Object.keys(OF).join(", "));
  return [shape(box(-w / 2, -h, w, h), "roof", tint), shape(box(-w / 2 + 1.2, -h + 1.2, w - 2.4, h - 2.4), "interior", "#e9d7ae"), times(rows, (r) => {
    const y = -h + s * (r + 1) - 1.2, sets = tints.map(() => []);
    for (let x = -w / 2 + 1.8, i = 0; x < w / 2 - 4; i++) { const [dx, draw] = OF[of](rnd); sets[(i + r) % tints.length].push(...draw(x, y)); x += dx + 0.3; }
    return [sets.map((q, i) => q.length && shape(q, "interior", tints[i])), of === "skulls" && times(Math.floor((w - 5.8) / 5.1) + 1, (i) => [1.3, 2.9].map((e) => line([[-w / 2 + 1.8 + i * 5.1 + e, y - 2.6], [-w / 2 + 1.9 + i * 5.1 + e, y - 2.6]], 0.9, "wall", 1.5))), shape(box(-w / 2 + 0.6, y, w - 1.2, 1.2), "roof", tint)];
  })];
});
const chest = part(({ w = 14, tint = "#8b5e2e", open = false, gold = open } = {}) => [gold && shape(smooth([[-w / 2 + 1, -6], [-w / 4, -8.6], [0, -8], [w / 4, -9], [w / 2 - 1, -6]], 3), "metal", "#e3b64c"), open && shape([[-w / 2, -7], [-w / 2 - 3, -14], [w / 2 - 3, -14], [w / 2, -7], [w / 2 - 1, -8]], "roof", shade(tint, 0.8)), shape(box(-w / 2, -7, w, 7), "roof", tint), !open && shape([[-w / 2, -7], [-w / 2 + 0.8, -9.8], [w / 2 - 0.8, -9.8], [w / 2, -7]], "roof", shade(tint, 1.15)), line([[-w / 4, 0], [-w / 4, -7]], 0.8), line([[w / 4, 0], [w / 4, -7]], 0.8), shape(box(-1, -7.6, 2, 2.4), "metal", GOLD)]);
const barrel = part(({ tint = "#b98953" } = {}) => [shape([[-3, 0], [-4, -4.6], [-3, -9.2], [3, -9.2], [4, -4.6], [3, 0]], "masonry", tint), line([[-3.6, -6.6], [3.6, -6.6], [4, -4.6], [3.6, -2.6], [-3.6, -2.6]], 0.6)]);
const crate = part(({ w = 9, h = 8, tint = "#c99f66" } = {}) => [shape(box(-w / 2, -h, w, h), "masonry", tint), line([[-w / 2, -h], [w / 2, 0], [0, -h / 2], [-w / 2, 0], [w / 2, -h]], 0.45, "wall", 1.5)]);
const sack = part(({ tint = "#d9c69c" } = {}) => [shape([[-3.6, 0], [-4.4, -3], [-2.6, -6], [-1, -6.8], [-1.8, -8.6], [1.8, -8.6], [1, -6.8], [2.8, -6], [4.4, -3], [3.6, 0]], "interior", tint), line([[-1.2, -6.8], [1.2, -6.8]], 0.7)]);
// lid: "shut", "aside" or "off". With the lid off the dead man shows.
const coffin = part(({ w = 30, tint = "#8a6238", lid = "shut", stone = false } = {}) => { const t = stone ? "#c9b48c" : tint, k = stone ? "masonry" : "roof"; return [lid === "off" && [shape(ring(-w / 2 + 5, -8.4, 2, 2, 9), "interior", "#e6dcc4"), shape(smooth([[-w / 2 + 7.4, -7], [-w / 2 + 9, -9.8], [w * 0.1, -9], [w / 2 - 4, -8.6], [w / 2 - 2, -7]], 5), "interior", PALE)], shape([[-w / 2 + 1, 0], [-w / 2, -7.6], [w / 2, -7.6], [w / 2 - 1, 0]], k, t), lid === "shut" && shape([[-w / 2 - 1, -7.6], [-w / 2 + 1.4, -10.4], [w / 2 - 1.4, -10.4], [w / 2 + 1, -7.6]], k, shade(t, 1.12)), lid === "aside" && shape([[-w / 2 + 6, -7.6], [-w / 2 + 8.4, -10.6], [w / 2 + 6, -8], [w / 2 + 7.6, -5]], k, shade(t, 1.12))]; });
const altar = part(({ w = 22, tint = "#cbb07c", cloth = "#8d3b32" } = {}) => [shape([[-w / 2 + 2, 0], [-w / 2 + 2, -8], [-w / 2, -10], [w / 2, -10], [w / 2 - 2, -8], [w / 2 - 2, 0]], "masonry", tint), cloth && shape([[-w / 5, -10], [w / 5, -10], [w / 5, -3], [0, -1.4], [-w / 5, -3]], "interior", cloth), candle(-w / 2 + 3, -10), candle(w / 2 - 3, -10)]);
const candle = part(({ h = 5 } = {}) => [shape(box(-0.7, -h, 1.4, h), "interior", PALE), shape([[-0.8, -h - 0.4], [0, -h - 3.6], [0.8, -h - 0.4]], "glass", "#e2933f")]);
// A bowl of fire on three legs.
const brazier = part(({ h = 13, tint = "#4c4640" } = {}) => [line([[-4, 0], [0, -h + 3], [4, 0], [0, -h + 3], [0, 0]], 0.9), fire(0, -h + 0.4, { logs: false, scale: 1.25 }), shape([[-5, -h], [5, -h], [3, -h + 3.4], [-3, -h + 3.4]], "metal", tint)]);
// Hangs from y.
const chandelier = part(({ drop = 14, w = 18 } = {}) => [line([[0, 0], [0, drop], [-w / 2, drop + 2], [0, drop], [w / 2, drop + 2]], 0.5), shape(smooth([[-w / 2, drop + 1], [-w / 4, drop + 4.6], [0, drop + 5.4], [w / 4, drop + 4.6], [w / 2, drop + 1], [0, drop + 3.4]], 5, true), "metal", GOLD), [-0.5, -0.2, 0.2, 0.5].map((f) => candle(w * f, drop + (Math.abs(f) > 0.3 ? 1.4 : 3.4), { h: 3 }))]);
// A long-case clock. hour and minute set the hands.
const clock = part(({ tint = "#33271f", h = 34, hour = 12, minute = 0 } = {}) => {
  const y = -h * 0.8, r = h * 0.105, hand = (a, l) => line([[0, y], [l * Math.sin(a), y - l * Math.cos(a)]], 0.6), m = (minute / 60) * 2 * Math.PI, k = h / 34;
  return [shape([[-6 * k, 0], [-6 * k, -5 * k], [-4.4 * k, -7 * k], [-4.4 * k, -21 * k], [-6 * k, -22.6 * k], [-6 * k, -31 * k], [0, -h * 1.03], [6 * k, -31 * k], [6 * k, -22.6 * k], [4.4 * k, -21 * k], [4.4 * k, -7 * k], [6 * k, -5 * k], [6 * k, 0]], "metal", tint), shape(ring(0, y, r, r, 16), "interior", "#f3e3b8"), hand(m, r * 0.85), hand(((hour % 12) / 12) * 2 * Math.PI + m / 12, r * 0.55),
    shape(box(-2.6 * k, -19.6 * k, 5.2 * k, 11.6 * k), "interior", shade(tint, 1.7)), line([[0, -19.6 * k], [1.2 * k, -11 * k]], 0.4), shape(ring(1.2 * k, -10.4 * k, 1.3 * k, 1.3 * k, 9), "metal", GOLD)];
});
// Curtains hung across a width, drawn back. y is the rail, h how far they fall.
const curtains = part(({ w = 60, h = 40, tint = "#8d3b32", swags = Math.max(1, Math.round(w / 22)), sides = true } = {}) => {
  const s = w / swags, dark = shade(tint, 0.82);
  return [sides && [1, -1].map((f) => shape([[-f * w / 2, 0], ...smooth([[-f * (w / 2 - s * 0.5), 1], [-f * (w / 2 - s * 0.3), h * 0.35], [-f * (w / 2 - s * 0.1), h * 0.62], [-f * (w / 2 - s * 0.24), h]], 14), [-f * w / 2, h]], "interior", dark)),
    times(swags, (i) => { const x = -w / 2 + s * i; return [shape([[x, 0], ...arc(x + s / 2, 0, s / 2, Math.min(h * 0.28, s * 0.5), 180, 0, 8), [x + s, 0]], "interior", tint), line(arc(x + s / 2, 0, s * 0.34, Math.min(h * 0.17, s * 0.3), 170, 10, 6), 0.5, "wall", 1.5)]; })];
});

// ---- nature ----
// kind: "oak", "pine", "poplar", "palm", "bare" or "bush".
const tree = part(({ kind = "oak", tint, h = { oak: 46, pine: 54, poplar: 56, palm: 44, bare: 42, bush: 13 }[kind], seed = 4 } = {}) => {
  const rnd = dice(seed), k = h / 50, bark = "#7c5a38", leaf = tint || { oak: "#8d9a63", pine: "#66795a", poplar: "#7f9160", palm: "#8a9a5a", bush: "#93a06a" }[kind];
  const trunk = (w, top) => shape([[-w * 1.5, 0], [-w * 0.7, -4 * k], [-w * 0.6, top], [w * 0.6, top], [w * 0.7, -4 * k], [w * 1.5, 0]], "roof", bark);
  const puff = (x, y, rx, ry, n, t) => shape(times(n, (i) => { const a = (i / n) * 360 + rnd(-4, 4); return arc(x + rx * 0.8 * Math.cos(rad(a)), y + ry * 0.8 * Math.sin(rad(a)), rx * 0.34, ry * 0.34, a - 62, a + 62, 3); }).flat(), "interior", t);
  if (kind === "pine") return [trunk(1.6 * k, -12 * k), [[0.2, 0.52, 14], [0.4, 0.74, 11], [0.6, 1, 8]].map(([a, b, w]) => shape([[-w * k, -h * a], [-w * 0.5 * k, -h * (a + 0.02)], [0, -h * b], [w * 0.5 * k, -h * (a + 0.02)], [w * k, -h * a], [w * 0.3 * k, -h * (a - 0.03)], [-w * 0.3 * k, -h * (a - 0.03)]], "interior", leaf))];
  if (kind === "poplar") return [trunk(1.4 * k, -10 * k), shape(K.rough(smooth([[0, -6 * k], [-6 * k, -16 * k], [-6.4 * k, -32 * k], [0, -h], [6.4 * k, -32 * k], [6 * k, -16 * k]], 8 * k, true), { amp: 1.4 * k, seed, levels: 1 }), "interior", leaf), line([[0, -8 * k], [0.6 * k, -38 * k]], 0.5, "wall", 1.5)];
  if (kind === "palm") return [shape(ribbon(smooth([[0, 0], [2 * k, -18 * k], [6 * k, -h * 0.8]], 8), 3.6 * k, 2 * k), "roof", "#a98a5e"), [-170, -135, -95, -50, -12, 24, 160].map((a) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)), L = 17 * k, o = [6 * k, -h * 0.8], mid = [o[0] + c * L * 0.6, o[1] + s * L * 0.6 - 3 * k], tip = [o[0] + c * L, o[1] + s * L + 6 * k]; return shape([...smooth([o, mid, tip], 6 * k), ...smooth([tip, [mid[0], mid[1] + 3.6 * k], o], 6 * k)], "interior", leaf); })];
  if (kind === "bush") return puff(0, -h * 0.42, h * 0.8, h * 0.42, 8, leaf);
  const twig = (x, y, a, l, w, d) => { const e = [x + l * Math.cos(rad(a)), y + l * Math.sin(rad(a))]; return [shape(ribbon([[x, y], e], w, w * 0.55), "roof", bark), d > 0 && [twig(...e, a - rnd(18, 38), l * 0.72, w * 0.55, d - 1), twig(...e, a + rnd(18, 38), l * 0.66, w * 0.55, d - 1)]]; };
  if (kind === "bare") return twig(0, 0, -90 + rnd(-5, 5), h * 0.34, 3.6 * k, 3);
  return [trunk(2.4 * k, -22 * k), puff(0, -32 * k, 18 * k, 15 * k, 11, leaf), puff(-4 * k, -35 * k, 9.4 * k, 7.4 * k, 7, shade(leaf, 1.14)), line(arc(6 * k, -27 * k, 6 * k, 4 * k, 200, 330, 4), 0.6, "wall", 1.5)];
});
const rock = part(({ w = 14, h = w * 0.8, tint = "#a59678", seed = 6 } = {}) => { const r = dice(seed), j = () => r(-0.06, 0.06) * w, top = [-w * 0.1 + j(), -h]; return [shape([[-w / 2, 0], [-w * 0.42 + j(), -h * 0.5], top, [w * 0.24 + j(), -h * 0.82], [w * 0.46, -h * 0.34], [w / 2, 0]], "foundation", tint), shape([top, [w * 0.24, -h * 0.8], [w * 0.1, -h * 0.4], [-w * 0.04, 0], [-w * 0.2, -h * 0.36]], "interior", shade(tint, 1.14))]; });
const grave = part(({ tint = "#c9c3b2", kind = "stone" } = {}) => kind === "cross" ? shape([[-1, 0], [-1, -7], [-4, -7], [-4, -9], [-1, -9], [-1, -12], [1, -12], [1, -9], [4, -9], [4, -7], [1, -7], [1, 0]], "masonry", tint) : shape(K.opening(-3.4, -9, 6.8, 9), "masonry", tint));
const well = part(({ tint = "#b9a277" } = {}) => [line([[-6, -6], [-6, -17], [6, -17], [6, -6]], 1.2), line([[0, -17], [0, -9]], 0.5), shape([[-9, -16.6], [0, -22], [9, -16.6]], "roof", "#6a4a2c"), shape([[-1.6, -9], [1.6, -9], [1.2, -5.6], [-1.2, -5.6]], "roof", WOOD), shape(box(-7.4, -6, 14.8, 6), "masonry", tint, "brick"), shape(box(-8.4, -7, 16.8, 1.8), "masonry", shade(tint, 1.1))]);
// A stone-built chamber under the turf, cut open. base is its floor.
const barrow = part(({ w = 90, h = 60, tint = "#97a09c", floor = "#efe0bd", seed = 3 } = {}) => {
  const rnd = dice(seed), m = 14, rx = w / 2, j = times(m + 1, (i) => (i % m ? rnd(-1.8, 1.8) : 0));
  const wall = (inset, k) => j.map((d, i) => [-(rx - inset + d * k) * Math.cos((Math.PI * i) / m), -(h - inset + d * k) * Math.sin((Math.PI * i) / m) ** 0.8]);
  const out = wall(0, 1), inn = wall(6.5, 0.5);
  return [shape([...out, [rx + 1.5, 5], [-rx - 1.5, 5]], "foundation", tint), shape(inn, "interior", floor), line(serpent(out.slice(1, m).map((p, i) => [p, inn[i + 1]])), 0.55), line(serpent(times(Math.round(w / 14), (i) => [[-rx + 7 + i * 14, 0], [-rx + 7 + i * 14, 5]])), 0.5)];
});
// A hollow in rock: draw it over a ground() and stand things on its floor.
const cave = part(({ w = 110, h = 46, tint = "#e2d2ac", rim = "#8f8168", mouth = 0, seed = 8 } = {}) => {
  const hall = K.rough([[-w / 2, -2], [-w * 0.46, -h * 0.5], [-w * 0.28, -h * 0.86], [-w * 0.05, -h * 0.74], [w * 0.14, -h], [w * 0.36, -h * 0.72], [w * 0.47, -h * 0.4], ...(mouth ? [[w / 2 + mouth, -h * 0.5], [w / 2 + mouth, 0]] : [[w / 2, -2]])], { amp: 5, seed, closed: false });
  const teeth = [-0.2, 0.02, 0.26].map((f, i) => { const x = w * f, y = K.heightAt(hall, x); return shape([[x - 3, y - 1], [x + 0.4, y + h * (0.16 + 0.06 * (i % 2))], [x + 3, y - 1]], "interior", rim); });
  return [shape([...hall.map(([x, y]) => [x * 1.05, y * 1.08 - 1]), [w / 2 + mouth, 4], [-w / 2 - 3, 4]], "foundation", rim), shape([...hall, [w / 2 + mouth, 0], [-w / 2, 0]], "interior", tint), teeth];
});

// ---- engraved figures, for plates drawn to standard 3 ----
// The same measure as above (16 units to a person at scale 1, facing right), drawn
// as an engraver would: a contour, a side in shadow and a few strokes of hatching.
// Below scale 2.2 the hatching and the face go, and the outline alone is inked.
// They need the soft outlines and unlined planes of paths.js, so the sheet must say
// "standard": 3.
const P = require("./paths");
const { soft, facet, shadow, pen, strokes, hatch, contour, limb, lerp, along } = P;
const STEEL = "#aeb6b8", LEATHER = "#7a5738", BONE = "#e3d8b8", LINEN = "#e8dcc0", GILT = "#c99a3c";
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], ray = (a, l, deg) => P.polar(a[0], a[1], l, deg);
const heading = (a, b) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
// Where the elbow or knee falls when a limb of two bones reaches from a to b.
function bend(a, b, l1, l2, pole) {
  const far = dist(a, b), l = Math.min(far, (l1 + l2) * 0.995), end = lerp(a, b, l / (far || 1)), k = (l1 * l1 - l2 * l2 + l * l) / (2 * l || 1), h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  const ux = (end[0] - a[0]) / (l || 1), uy = (end[1] - a[1]) / (l || 1), side = -uy * pole[0] + ux * pole[1] >= 0 ? 1 : -1;
  return [[a[0] + ux * k - uy * h * side, a[1] + uy * k + ux * h * side], end];
}
// Small figures: ink the outside only, then lay the colours in without lines. A crest
// of many spikes lies under everything, so once is enough for it.
const inkOnce = (part) => {
  const solid = part.structures.filter((s) => s.kind === "interior" || s.kind === "metal");
  return { structures: [...solid, ...part.structures.filter((s) => s.kind !== "shade" && !(s.kind === "interior" && s.points.length > 150)).map((s) => (s.kind === "interior" || s.kind === "metal" ? { ...s, kind: "facet" } : s))], lines: [] };
};
// Shadow and hatching down one side of a limb, on the side away from the light.
function round(points, widths, tint, { fine = true, kind = "interior", n = 6, dark = 0.46, ink } = {}) {
  const line = K.smooth(points, Math.max(3, dist(points[0], points.at(-1)) / 5)), w = line.map((_, i) => { const t = (i / (line.length - 1)) * (widths.length - 1), a = Math.floor(t); return widths[a] + ((widths[Math.min(widths.length - 1, a + 1)] ?? widths[a]) - widths[a]) * (t - a); });
  const out = limb(line, w), half = line.length, one = out.slice(0, half), two = out.slice(half).reverse();
  const lit = (e) => e.reduce((t, [x, y]) => t + x * 0.5 - y, 0), [edge, other] = lit(one) < lit(two) ? [one, two] : [two, one];
  const inner = edge.map((p, i) => lerp(p, other[i], dark));
  return group(soft(limb(line, w, { cap: true }), tint, kind), shadow([...edge, ...inner.reverse()]), fine && contour(edge, other, { n, w: 0.55, reach: 0.42, tint: ink }));
}

// hand and foot are where they reach to; at is the pelvis, neck the pit of the throat.
// blade is the way a held weapon points, in degrees: 0 forward, -90 up, 90 down.
const STANCES = {
  stand: { at: [0, -50], neck: [0.5, -82], look: 0, hands: [[9, -50], [-9, -48]], feet: [[6, -3], [-5, -3]], blade: 78 },
  stride: { at: [0, -48.5], neck: [2.5, -80], look: 0, hands: [[17, -56], [-15, -51]], feet: [[16, -4], [-19, -6]], blade: 62 },
  run: { at: [-1, -47], neck: [8, -77], look: 4, hands: [[27, -64], [-14, -60]], feet: [[21, -15], [-31, -17]], blade: -28 },
  guard: { at: [-2, -44], neck: [1, -76], look: 0, hands: [[18, -61], [15, -58]], feet: [[15, -3], [-18, -3]], blade: -62, two: true },
  lunge: { at: [2, -36], neck: [15, -63], look: -6, hands: [[-9, -66], [44, -62]], feet: [[28, -3], [-31, -4]], blade: -6 },
  strike: { at: [-2, -46], neck: [0, -78], look: -8, hands: [[4, -101], [0, -103]], feet: [[16, -3], [-16, -4]], blade: -142, two: true },
  aim: { at: [-2, -48], neck: [0, -80], look: 0, hands: [[32, -78], [1, -80]], feet: [[12, -3], [-12, -3]], blade: -90 },
  point: { at: [0, -50], neck: [-0.5, -82], look: 0, hands: [[33, -84], [-10, -49]], feet: [[7, -3], [-6, -3]], blade: 80 },
  plead: { at: [-1, -49], neck: [2, -81], look: -8, hands: [[25, -80], [21, -72]], feet: [[9, -3], [-11, -4]], blade: -80 },
  cast: { at: [0, -49], neck: [-1, -81], look: -10, hands: [[27, -98], [-26, -96]], feet: [[8, -3], [-9, -3]], blade: -90 },
  brood: { at: [-1, -50], neck: [1, -81], look: 16, hands: [[8, -61], [10, -60]], feet: [[5, -3], [-5, -3]], blade: 90, two: true },
  bear: { at: [-1, -49], neck: [0, -81], look: 0, hands: [[19, -61], [17, -58]], feet: [[9, -3], [-10, -4]], blade: -70 },
  kneel: { at: [-5, -29], neck: [0, -60], look: 14, hands: [[15, -33], [14, -31]], feet: [[13, -3], [-25, -3]], blade: 90, two: true, low: true },
  sit: { at: [-2, -27], neck: [-3, -59], look: 2, hands: [[13, -34], [12, -32]], feet: [[19, -3], [15, -3]], blade: 86, low: true },
  crouch: { at: [-9, -21], neck: [6, -45], look: -4, hands: [[23, -22], [17, -18]], feet: [[9, -3], [-15, -3]], blade: -14, low: true },
  crawl: { at: [-18, -20], neck: [15, -22], look: -30, hands: [[36, -3], [18, -3]], feet: [[-22, -3], [-47, -4]], blade: -6, low: true, prone: true },
  fallen: { at: [-6, -5.5], neck: [25, -5], look: 78, hands: [[38, -3], [3, -2.5]], feet: [[-51, -3], [-47, -5]], blade: 178, low: true, prone: true },
  ride: { at: [0, -4], neck: [1.5, -35], look: 0, hands: [[17, -18], [15, -17]], feet: [[9, 32], [5, 33]], blade: -58, low: true },
};
const BUILDS = {
  plain: { w: 1, h: 1 }, slim: { w: 0.84, h: 1.02 }, broad: { w: 1.2, h: 1.03 }, stout: { w: 1.34, h: 0.94, belly: 5 },
  giant: { w: 1.3, h: 1.42 }, small: { w: 0.96, h: 0.8 }, child: { w: 0.94, h: 0.62 }, gaunt: { w: 0.7, h: 1.02, bone: true },
};
// Hair and headgear about the middle of a head 14 high that looks right.
const HEADS = {
  bare: () => [],
  short: (t, fine) => [soft([[4.6, -4.8], [2.4, -7.6], [-2.2, -8.1], [-6.2, -5.6], [-7.6, -0.6], [-5.6, 3.6], [-3.4, 1.2], [-2.2, -1.6], [1.4, -3.4]], t), fine && strokes([[[2, -7], [-2.6, -2.4]], [[-1.4, -7.6], [-4.8, -1]], [[-4.2, -6.2], [-6.4, 1]]], 0.5)],
  long: (t, fine) => [soft([[4.6, -4.8], [2.2, -7.9], [-2.6, -8.3], [-6.8, -5.6], [-8.2, 0], [-9.4, 9], [-12, 18], [-7, 20.5], [-3, 17], [-3.4, 8], [-2.4, 1], [-1.6, -1.8], [1.6, -3.6]], t), fine && strokes([[[1.6, -7.2], [-4, 3]], [[-2.4, -7.6], [-6.8, 10]], [[-5.8, -5], [-8.6, 14]], [[-4.6, 4], [-6, 17]]], 0.55)],
  tail: (t, fine) => [soft([[-6, -4.6], [-10, -5.4], [-14.5, -1], [-16, 8], [-13, 14], [-12, 5], [-9.4, 0], [-6, 0]], t), HEADS.short(t, fine)],
  braids: (t, fine) => [HEADS.short(t, fine), soft([[-3.4, 2], [-1.2, 3.4], [-1.4, 9], [-0.6, 15], [-2.4, 19], [-4, 14.6], [-3.6, 8]], t), fine && strokes(times(4, (i) => [[-3.8, 5 + i * 3.2], [-1, 6.6 + i * 3.2]]), 0.6)],
  knot: (t, fine) => [soft(P.ellipse(-4.6, -9.6, 3.2, 2.8, 8), t), HEADS.short(t, fine)],
  wild: (t) => [soft([[5.4, -5], [4.6, -9.6], [0.6, -8.6], [-2.4, -11.6], [-4.6, -7.6], [-10, -8.4], [-8.4, -3.6], [-12, 0], [-8.4, 2.4], [-10, 8], [-5, 5], [-2.4, 0.6], [-1.6, -2], [1.6, -3.4]], t)],
  hood: (t, fine) => [soft([[6.4, -7.4], [2.4, -11], [-4, -10.4], [-9.2, -5.6], [-10.4, 2.4], [-9.4, 10], [-11, 14.5], [6.6, 13.6], [5, 9.4], [1.2, 6.8], [-1.6, 1.4], [0, -4], [3.4, -6]], t), shadow([[-4, -10.4], [-9.2, -5.6], [-10.4, 2.4], [-9.4, 10], [-11, 14.5], [-5, 14.2], [-5.6, 6], [-5.6, -2]]), fine && strokes([[[-1, -10.4], [-4.4, -2]], [[-5, -9.2], [-7.4, 2]], [[-7.6, 2], [-6, 12]]], 0.55)],
  helm: (t = STEEL, fine) => [soft([[6.2, -2.6], [5.4, -6.6], [2, -10], [-1.2, -11.4], [-5, -9], [-7.8, -4], [-8, 2], [-6.6, 6.6], [-3, 6.4], [-2.6, 0], [2, -2.4]], t, "metal"), soft([[5, -3.2], [6.8, -2.8], [7.4, 2.4], [6, 2.6]], t, "metal"), shadow([[-1.2, -11.4], [-5, -9], [-7.8, -4], [-8, 2], [-6.6, 6.6], [-4.4, 6.4], [-5, -1], [-3.4, -7]]), fine && strokes([[[0.4, -10.6], [1.6, -3]], [[-6.6, -2.4], [5.6, -4]]], 0.8)],
  great: (t = STEEL, fine) => [soft([[7.4, -7.6], [1, -9.6], [-6.6, -7.8], [-7.6, 0], [-7, 8.6], [1, 10], [6.8, 7.6], [8.4, 0]], t, "metal"), shadow([[-1.8, -9], [-6.6, -7.8], [-7.6, 0], [-7, 8.6], [-1.4, 9.6]]), pen([[1.4, -1.6], [7.8, -1.2]], 1.5, { press: [0.7, 0.7] }), pen([[4.6, -8.4], [5.2, 8.4]], 0.7), fine && strokes([[[2.6, 3], [2.6, 6.6]], [[6.4, 3], [6.2, 6]], [[0.6, 3], [0.6, 7]]], 0.8)],
  horned: (t = STEEL, fine) => [soft([[-5, -5.4], [-11, -7.4], [-13.4, -13], [-11.6, -17], [-10, -12.4], [-6.6, -10], [-3, -9.6]], BONE), HEADS.helm(t, fine), soft([[2, -9.4], [7.4, -11.4], [9, -16], [7, -19], [11.6, -16], [12, -11], [8, -7.4], [4.4, -6.8]], BONE)],
  crown: (t = GILT, fine) => [HEADS.short("#5b4330", fine), soft([[6, -4.4], [7.2, -10.6], [4, -7.8], [2.2, -12.4], [-0.8, -8.4], [-4.2, -12.2], [-5, -7.6], [-8.4, -9.4], [-7.2, -3.4], [-0.6, -5.4]], t, "metal")],
  circlet: (t = GILT, fine) => [HEADS.long("#4a3a30", fine), pen([[5.6, -3.4], [0, -4.6], [-7.6, -2.6]], 1.6, { tint: t, press: [0.8, 0.8] })],
  cowl: (t, fine) => [HEADS.hood(t, fine), facet([[3.4, -6], [0, -4], [-1.6, 1.4], [1.2, 6.8], [5.4, 6.6], [6.8, 1], [5.6, -4.4]], "#241a1c"), pen([[3.2, -0.6], [5, -0.8]], 0.9, { tint: "#e9c46a" })],
  brim: (t = "#4a3726", fine) => [HEADS.short("#4a3a2c", false), soft([[-11.6, -3.4], [-6, -6.6], [-5.4, -11.8], [0, -13.4], [4.8, -11.4], [5.4, -6.6], [12, -4.6], [6, -3], [-4, -2.2]], t), fine && strokes([[[-5.4, -7.4], [5.2, -7.4]], [[-9, -3.6], [-2, -4.6]]], 0.8)],
  mask: (t = "#ece6d6", fine) => [HEADS.hood("#3c3440", fine), soft([[4.4, -6.2], [0.6, -4.4], [-0.6, 1.4], [1.6, 6], [5.4, 7.2], [7, 2], [6.8, -3.4]], t), pen([[2.4, -0.8], [5.8, -1]], 1.3), pen([[3.4, 3.8], [6, 3.6]], 0.6)],
  skull: () => [facet(P.ellipse(3.2, -0.8, 1.7, 1.6, 8), "#2a1f1c"), facet([[5.2, 1], [6.4, 2.4], [5, 2.6]], "#2a1f1c"), strokes([[[1.4, 3.8], [5.8, 3.4]], [[2.4, 2.8], [2.6, 5]], [[3.6, 2.7], [3.8, 4.8]], [[4.8, 2.6], [5, 4.6]]], 0.6)],
};
const BEARDS = {
  short: [[-2.6, 1.6], [0.6, 2.4], [3.4, 2.6], [6.2, 2.8], [6.4, 6.4], [3.8, 9], [0, 8], [-2.6, 5]],
  long: [[-2.8, 1.4], [0.6, 2.4], [3.4, 2.4], [6.4, 2.8], [6.8, 8], [5, 15], [3.4, 20.5], [1, 15], [-1.6, 9.6]],
  fork: [[-2.8, 1.4], [0.6, 2.4], [3.4, 2.4], [6.4, 2.8], [7, 8], [6.6, 14.6], [4, 9.6], [1, 14.4], [-1.4, 8.6]],
};
// Things held, drawn from the grip at the origin along +x and then turned.
const long = (len, w, tint, { guard: g = 6, grip = 9, notch = 0, fine = true } = {}) => [
  notch ? soft([[2, -w / 2], ...times(notch, (i) => [2 + ((i + 0.6) * len) / notch, -w * (i % 2 ? 0.42 : 0.62)]), [len, -w * 0.1], ...times(notch, (i) => [len - ((i + 0.6) * len) / notch, w * (i % 2 ? 0.6 : 0.4)]), [2, w / 2]], tint, "metal")
    : shape([[2, -w / 2], [len * 0.86, -w * 0.4], [len, 0], [len * 0.86, w * 0.4], [2, w / 2]], "metal", tint),
  facet([[2, 0], [len * 0.9, 0], [len * 0.86, w * 0.36], [2, w * 0.44]], shade(tint, 0.72), false), fine && pen([[4, -w * 0.12], [len * 0.7, 0]], 0.5),
  g && soft([[0.4, -g], [2.2, -g * 0.8], [2.4, g * 0.8], [0.4, g]], GILT, "metal"), soft([[-grip, -1.3], [0.6, -1.5], [0.6, 1.5], [-grip, 1.3]], "#4b3222"), soft(P.circle(-grip - 1.2, 0, 1.9, 8), GILT, "metal"),
];
const shaft = (from, to, w = 2, tint = "#8a6540") => shape([[-from, -w / 2], [to, -w / 2], [to, w / 2], [-from, w / 2]], "interior", tint);
// How far each reaches from the grip, to keep its point out of the ground.
const REACH = { sword: 58, greatsword: 88, blacksword: 92, shortsword: 36, stonesword: 60, dagger: 18, scimitar: 54, axe: 46, hammer: 50 };
const ARMS = {
  sword: (f) => long(58, 5, "#cfd6d4", { fine: f }), greatsword: (f) => long(88, 7.4, "#cfd6d4", { guard: 9, grip: 15, fine: f }), blacksword: (f) => long(92, 7.6, "#3b3640", { guard: 9, grip: 15, fine: f }),
  shortsword: (f) => long(36, 5, "#cfd6d4", { guard: 4.4, grip: 7, fine: f }), stonesword: (f) => long(60, 9, "#8f8a7c", { guard: 0, grip: 12, notch: 7, fine: f }), dagger: (f) => long(18, 3.6, "#dfe4e2", { guard: 3, grip: 5, fine: f }),
  scimitar: () => [soft([[1, -2.4], [20, -5], [40, -3.6], [54, 5], [38, 3.4], [20, 1.2], [1, 2.2]], "#cfd6d4", "metal"), soft([[0.4, -5], [2.2, -4], [2.2, 4], [0.4, 5]], GILT, "metal"), soft([[-8, -1.3], [0.6, -1.5], [0.6, 1.5], [-8, 1.3]], "#4b3222")],
  axe: () => [shaft(16, 46, 2.4), soft([[33, -1.4], [31, -9], [27, -15], [37, -17], [47, -14], [45, -7], [44, -1.4]], "#b9c0c0", "metal"), facet([[27, -15], [37, -17], [47, -14], [44, -11.6], [36, -13.4], [30, -12]], "#e4e9e6"), soft([[35, 1.4], [38, 7], [42, 1.4]], "#9aa1a1", "metal")],
  hammer: () => [shaft(16, 46, 2.6), shape([[38, -9], [50, -9], [50, 9], [38, 9]], "metal", "#8d9494"), facet([[38, 1], [50, 1], [50, 9], [38, 9]], "#666d70", false)],
  spear: (f, foot) => [shaft(foot, 60, 2), soft([[60, -2], [66, -4], [80, 0], [66, 4], [60, 2]], "#cfd6d4", "metal"), pen([[62, 0], [77, 0]], 0.6)],
  staff: (f, foot) => [shaft(foot, 48, 2.8, "#6f4f33"), soft([[46, -1.6], [53, -5.4], [60, -2], [58, 3], [52, 4.6], [55, 0.6], [47, 1.6]], "#6f4f33")],
  scythe: (f, foot) => [shaft(foot, 54, 2.2), soft([[52, -1.6], [56, 10], [51, 25], [40, 38], [46, 23], [47, 10], [47, 1]], "#cfd6d4", "metal")],
  torch: () => [shaft(8, 18, 2.6), P.soft(P.flame(0, 0, 11, 24, 2).map(([x, y]) => [18 - y, x]), "#e2933f"), facet(P.flame(0, 0, 6, 13, 1).map(([x, y]) => [19 - y, x]), "#f8d987")],
  banner: (f, foot) => [shaft(foot, 78, 2.2)],
};

/**
 * One person. stance: any of STANCES. build: any of BUILDS. head: any of HEADS.
 * dress: "tunic", "mail", "plate", "leathers", "robe", "gown", "rags" or "furs".
 * cloak: a tint. beard: any of BEARDS. arm: any of ARMS, or "bow" or "crossbow".
 * shield: a tint. banner: the tint of the cloth on a banner. wind blows cloak and cloth back.
 */
function castAt({ scale = 1, stance = "stand", build = "plain", dress = "tunic", tint = "#8a4b3a", under, hose = "#54463a", boots = "#3b2c22", skin = "#e3c39c", head = "short", hair = "#4a372a", headTint, beard, cloak, clasp, arm, blade, shield, banner = "#a5483a", belt = "#4b3222", wind = 5, fine = scale >= 2.2 } = {}) {
  for (const [what, name, all] of [["stance", stance, STANCES], ["build", build, BUILDS], ["head", head, HEADS], ["beard", beard, BEARDS]]) if (name && !all[name]) throw Error(`No ${what} ${name}. Use ${Object.keys(all).join(", ")}`);
  if (arm && !ARMS[arm] && arm !== "bow" && arm !== "crossbow") throw Error(`Nothing called ${arm} to hold. Use ${[...Object.keys(ARMS), "bow", "crossbow"].join(", ")}`);
  const B = BUILDS[build], W = B.w, bone = B.bone, S = { ...STANCES[stance] };
  // Hands that rest on a planted blade stand as high as the blade lets them.
  if (S.two && S.blade === 90 && REACH[arm]) { const y = Math.max(-REACH[arm] - 1, S.neck[1] + 12); S.hands = [[S.hands[0][0], y + 1.5], [S.hands[1][0], y]]; }
  if (bone) { skin = skin === "#e3c39c" ? BONE : skin; hose = skin; }
  const hip = S.at, neck = S.neck, lean = heading(hip, neck) + 90, len = dist(hip, neck), ux = (neck[0] - hip[0]) / len, uy = (neck[1] - hip[1]) / len;
  // Up the trunk and across it, forward being positive.
  const T = (u, v) => [hip[0] + ux * u * len - uy * v * W, hip[1] + uy * u * len + ux * v * W];
  const sleeves = under || (dress === "mail" || dress === "plate" ? STEEL : dress === "rags" ? skin : shade(tint, 0.86)), robe = dress === "robe" || dress === "gown", metal = dress === "plate" || dress === "mail" ? "metal" : "interior";
  const shoulders = [T(0.93, 5.4), T(0.93, -5.8)], hips = [T(-0.02, 3), T(-0.02, -3)];
  const reach = (i) => bend(shoulders[i], S.hands[i], 17.5, 16, stance === "crawl" || stance === "fallen" ? [-1, -0.4] : S.hands[i][1] < -90 ? [i ? -1 : 1, 0.5] : [-0.7, 1]);
  const stepTo = (i) => bend(hips[i], S.feet[i], 24.6, 23, stance === "fallen" ? [0, -1] : stance === "crawl" ? [1, 1] : [1, -0.15]);
  const dim = (t, i) => (i ? t : shade(t, 0.78)); // the far limbs stand in shade

  const armPart = (i, wide = 1) => {
    const [e, h] = reach(i), s = shoulders[i], k = W * wide * (bone ? 0.72 : 1);
    const wrist = lerp(e, h, 0.9);
    return [round([s, lerp(s, e, 0.45), e, lerp(e, h, 0.4), wrist], [8.2 * k, 7.6 * k, 5.6 * k, 5.6 * k, 4 * k], dim(sleeves, i), { fine, kind: metal, n: 5 }),
      dress === "mail" && fine && hatch(limb([s, e], [7 * k, 5 * k]), { angle: heading(s, e) + 70, gap: 2, w: 0.45, seed: 4 }),
      dress === "plate" && [soft(limb([lerp(e, h, 0.1), lerp(e, h, 0.8)], [6.6 * k, 5.2 * k]), dim("#c3cacb", i), "metal"), soft(P.circle(e[0], e[1], 3.4 * k, 8), dim("#c3cacb", i), "metal")],
      soft([add(h, [-2.2, -2]), add(h, [0.8, -2.8]), add(h, [3.2, -1]), add(h, [2.6, 1.8]), add(h, [-0.6, 2.6]), add(h, [-2.6, 1])], dim(skin, i))];
  };
  const legPart = (i) => {
    const [k, f] = stepTo(i), a = hips[i], w = W * (bone ? 0.68 : 1), flat = S.prone ? heading(k, f) : 0, F = ([x, y]) => (stance === "fallen" ? [f[0] - y * 0.7, f[1] - x * 0.8 + 1] : stance === "crawl" ? [f[0] - x * 0.7 - 1, f[1] + y * 0.6 + 1.4] : [f[0] + x, f[1] + y]);
    const shin = lerp(k, f, 0.35);
    return [round([a, lerp(a, k, 0.4), k, shin, lerp(k, f, 0.92)], [10.4 * w, 10 * w, 6.8 * w, 6.8 * w, 4.4 * w], dim(hose, i), { fine, n: 7 }),
      dress === "plate" && [soft(limb([lerp(k, f, 0.05), lerp(k, f, 0.5), lerp(k, f, 0.9)], [7.4 * w, 7 * w, 5 * w]), dim("#c3cacb", i), "metal"), soft(P.circle(k[0], k[1], 4 * w, 8), dim("#c3cacb", i), "metal")],
      !bone && dress !== "plate" && soft(limb([lerp(k, f, 0.42), lerp(k, f, 0.7), lerp(k, f, 0.96)], [7.8 * w, 7 * w, 5.6 * w]), dim(boots, i)),
      soft([F([-3.4, -2.6]), F([2.4, -3.4]), F([6, -0.4]), F([10.4, 1.2]), F([10.6, 3]), F([-3.6, 3])], dim(bone ? skin : dress === "plate" ? "#aeb6b8" : boots, i), "metal")];
  };

  const [bk, bf] = stepTo(1), [fk, ff] = stepTo(0), floor = Math.min(-0.5, 0);
  // Skirts hang from the belt to the hem and follow whatever the legs do.
  const hem = robe ? 1 : { mail: 0.62, plate: 0.42, tunic: 0.66, leathers: 0.5, rags: 0.6, furs: 0.56 }[dress] ?? 0.6;
  let skirt, folds = [];
  if (!S.prone) {
    const down = (a, k, f, t) => (t < 0.5 ? lerp(a, k, t * 2) : lerp(k, f, t * 2 - 1)), l = down(hips[1], bk, bf, hem), r = down(hips[0], fk, ff, hem), full = dress === "gown" ? 11 : robe ? 5 : 4, y = robe ? floor : Math.max(l[1], r[1]) + 1;
    const x0 = Math.min(l[0], r[0], hip[0] - 5) - full * W - (robe ? wind * 0.5 : wind * 0.3), x1 = Math.max(l[0], r[0], hip[0] + 4) + (full + 1.4) * W;
    const knee = [Math.max(fk[0] + 5 * W, lerp(T(0.1, 6), [x1, y], 0.5)[0]), Math.min(y - 3, robe || hem > 0.5 ? fk[1] : y - 6)];
    const low = (t, dip) => [x0 + (x1 - x0) * t, (robe ? y : l[1] + (r[1] - l[1]) * t + 1.6) + dip];
    skirt = [T(0.3, -6.4), T(0.3, 6.6 + (B.belly || 0)), T(0.02, 7.6 + (B.belly || 0) * 0.5), S.low || robe ? knee : low(1, -6), low(1, -0.6), low(0.8, 1), low(0.62, -0.4), low(0.42, 1.2), low(0.22, -0.2), low(0, 0.4), [lerp(T(0.1, -7), low(0, 0), 0.55)[0] - 1, lerp(T(0.1, -7), low(0, 0), 0.55)[1]], T(0.02, -7.8)];
    folds = [0.22, 0.42, 0.62, 0.8].map((t, i) => [lerp(T(0.18, -5 + i * 3.4), low(t, 0), 0.28 + (i % 2) * 0.2), low(t, -1)]);
    skirt.dark = [T(0.3, -6.4), T(0.3, -1), T(0, -1.4), lerp(T(0, -1), low(0.42, 0), 0.6), low(0.42, 1), low(0.22, -0.2), low(0, 0.4), T(0.02, -7.8)];
      }
  const b = B.belly || 0, trunk = [T(1.03, 3), T(0.96, 8), T(0.72, 9), T(0.4, 6.4 + b), T(0.1, 7.2 + b), T(-0.1, 6.4), T(-0.12, -6.8), T(0.1, -7.2), T(0.36, -6.2), T(0.68, -8.8), T(0.93, -9.4), T(1.03, -4)];
  const trunkTint = dress === "mail" ? STEEL : dress === "plate" ? "#bcc4c5" : bone && dress === "rags" ? skin : tint;
  const back = cloak && !S.prone && (() => {
    const y = S.low ? Math.min(-0.5, hip[1] + 27) : stance === "ride" ? hip[1] + 22 : -5, x = hip[0] - 13 * W - wind * 1.5, dark = shade(cloak, 0.72);
    const C = [T(0.98, 4), T(0.99, -7), T(0.7, -12 - wind * 0.3), T(0.1, -14 - wind * 0.8), [x - 2, y - 9], [x - 3, y], [x + 4, y + 2], [x + 8, y - 1], [x + 14, y + 2.4], [x + 19 + wind * 0.6, y - 0.4], [hip[0] + 9 * W, y + 1], [hip[0] + 7 * W, hip[1] + 8]];
    return [soft(C, cloak), shadow([T(0.99, -5), T(0.6, -7), T(0, -6), [hip[0] - 4, y], [hip[0] + 9 * W, y + 1], [hip[0] + 7 * W, hip[1] + 8]]), fine && strokes([[T(0.8, -9), [x + 1, y - 2]], [T(0.5, -9), [x + 6, y - 2]], [T(0.2, -8), [x + 13, y]], [T(0.62, -11), [x - 1, y - 14]]], 0.95, shade(dark, 0.6))];
  })();
  const mantle = cloak && [soft([T(1.06, 3), T(0.98, 7), T(0.84, 7.4), T(0.86, 0), T(0.78, -8.4), T(0.93, -10), T(1.06, -4.6)], shade(cloak, 1.08)), soft(P.circle(...T(0.95, 6.4), 1.7, 8), clasp || GILT, "metal")];

  const [hx, hy] = add(neck, ray([0, 0], S.prone ? 11 : 10.2, lean - 90 + (S.prone ? 0 : 5)));
  const H = (p) => place(group(p), hx, hy, { turn: lean * (S.prone ? 1 : 0.4) + S.look });
  const face = bone ? [[0, -7], [4.4, -5.6], [5.4, -2.4], [5, 0], [6.6, 2], [5.6, 2.8], [5.8, 5.4], [3.6, 6.4], [0.4, 5], [-2.6, 2.6], [-5.6, 2.2], [-7, -1.4], [-4.8, -5.8]]
    : [[0, -7], [4, -5.6], [5.5, -2.4], [5.1, -1], [7.3, 1.7], [5.8, 2.5], [6.1, 3.8], [5.2, 6.6], [1.4, 7], [-2.2, 3.8], [-4.8, 4], [-6.7, -1], [-4.6, -5.7]];
  const headPart = [H([soft(face, skin), shadow([[-4.6, -5.7], [-6.7, -1], [-4.8, 4], [-2.2, 3.8], [1.4, 7], [3, 6.8], [0.4, 2.4], [-1.4, -2]]),
    fine && !bone && [strokes([[[2.6, -2.6], [5.2, -2.9]], [[4, 4], [6, 3.7]]], 0.7), facet(P.ellipse(4, -0.9, 0.9, 0.7, 7), "#2a1c14")]]),
  beard && H([soft(BEARDS[beard], hair), fine && strokes([[[1, 3.4], [2.6, 8]], [[3.6, 3], [4, 9]], [[5.4, 3.4], [5.2, 7]]], 0.5)]),
  H(HEADS[bone && head === "short" ? "skull" : head](headTint || (["hood", "cowl"].includes(head) ? shade(cloak || tint, 0.94) : ["helm", "great", "horned", "crown", "circlet", "brim", "mask", "skull"].includes(head) ? undefined : hair), fine))];
  const throat = soft([T(0.94, -4.6), T(0.93, 4.4), [hx + 1.6, hy + 4], [hx - 4.2, hy + 3]], skin);

  const grip = reach(1)[1], other = reach(0)[1], way = blade ?? (["spear", "staff", "scythe", "banner"].includes(arm) && !["lunge", "strike", "run", "crawl", "fallen", "guard"].includes(stance) ? -90 : S.blade), upright = Math.abs(way + 90) < 12;
  const sunk = REACH[arm] && blade === undefined && way > 0 && way < 120 && grip[1] + REACH[arm] * Math.sin((way * Math.PI) / 180) > 0;
  const angle = sunk ? (Math.asin(Math.min(1, (-grip[1] - 0.6) / REACH[arm])) * 180) / Math.PI : way;
  const held = arm && ARMS[arm] && [place(group(ARMS[arm](fine, upright ? -grip[1] : 58)), ...grip, angle < -20 && angle > -160 ? { flip: true, turn: angle + 180 } : { turn: angle }),
    arm === "banner" && (() => { const top = ray(grip, 76, way), low = ray(grip, 44, way), f = [top, add(top, [-14, -3]), add(top, [-30 - wind, 3]), add(top, [-44 - wind, -1]), add(low, [-38 - wind, 0]), add(low, [-44 - wind, 8]), add(low, [-24, 6]), add(low, [-10, 1]), low]; return [soft(f, banner), shadow([low, add(low, [-10, 1]), add(low, [-24, 6]), add(low, [-22, -6]), add(low, [-8, -10]), lerp(low, top, 0.3)]), fine && strokes([[add(top, [-12, -1]), add(low, [-11, 0])], [add(top, [-28, 4]), add(low, [-25, 5])]], 0.7)]; })()];
  const bow = (arm === "bow" || arm === "crossbow") && (() => {
    if (arm === "crossbow") return place(group(soft([[-14, -2], [20, -2], [22, 1], [2, 2], [-8, 5], [-16, 4]], "#6f4f33"), pen([[15, -12], [21, -5], [22, 0], [20, 6], [14, 12]], 2.6, { press: [0.4, 0.4], tint: "#7d8686" }), pen([[14, -12], [2, -1], [14, 12]], 0.5, { press: [1, 1], curved: false })), ...other, { turn: heading(grip, other) });
    const a = add(other, [-4, -31]), z = add(other, [-4, 31]);
    return [pen([a, add(other, [2.4, -17]), add(other, [0.6, 0]), add(other, [2.4, 17]), z], 2.8, { press: [0.35, 0.35], tint: "#7a4f2a" }), pen([a, stance === "aim" ? grip : add(other, [-4, 0]), z], 0.5, { press: [1, 1], curved: false }), stance === "aim" && [pen([grip, add(other, [9, 0])], 0.9, { press: [0.9, 0.9], tint: "#8a6540" }), facet([add(other, [8, -1.6]), add(other, [14, 0]), add(other, [8, 1.6])], "#6d7576", false)]];
  })();
  const guard = shield && (() => { const [x, y] = add(other, [2, 1]); return [soft([[x - 11, y - 13], [x, y - 15.5], [x + 11, y - 13], [x + 10, y + 3], [x, y + 18], [x - 10, y + 3]], shield), shadow([[x - 11, y - 13], [x, y - 15.5], [x, y + 18], [x - 10, y + 3]]), pen([[x, y - 13], [x, y + 14]], 0.9), pen([[x - 9, y - 4], [x + 9, y - 4]], 0.9)]; })();

  const body = group(
    back, armPart(0), !robe && legPart(0), !robe && legPart(1), robe && [legPart(0).slice(-1), legPart(1).slice(-1)],
    skirt && [soft(skirt, dress === "plate" ? shade(tint, 0.95) : dress === "mail" ? STEEL : dress === "rags" ? tint : tint), shadow(skirt.dark), fine && strokes(folds, 1), dress === "mail" && fine && hatch(skirt.slice(), { angle: 12, gap: 2.4, w: 0.4 }), dress === "furs" && fine && strokes(times(9, (i) => { const p = lerp(skirt[4], skirt[9], i / 8); return [add(p, [0, -5]), add(p, [-1.5, 2.4])]; }), 1.1)],
    throat,
    soft(trunk, trunkTint, metal), shadow([T(1.02, -3), T(0.93, -8.6), T(0.68, -8), T(0.36, -6.2), T(0.1, -7.2), T(-0.1, -6.6), T(-0.1, -1.4), T(0.3, -1), T(0.7, -2.6)]),
    fine && dress === "mail" && [hatch(trunk, { angle: lean + 14, gap: 2.2, w: 0.42 }), hatch(trunk, { angle: lean + 78, gap: 3, w: 0.35, seed: 8 })],
    dress === "plate" && [facet([T(0.86, 1.6), T(0.8, 6), T(0.5, 5.4), T(0.4, 2.6)], "#eef1ee"), fine && [pen([T(0.9, 0.6), T(0.6, 1.8), T(0.24, 0.8)], 0.8), pen([T(0.26, -6), T(0.2, 0), T(0.26, 6)], 0.9)]],
    fine && ["tunic", "robe", "gown", "leathers"].includes(dress) && [strokes([[T(0.86, 2), T(0.5, 3.4)], [T(0.7, 6.4), T(0.36, 3.6)], [T(0.62, -4), T(0.3, -1.6)]], 0.7), dress === "leathers" && strokes(times(4, (i) => [T(0.84 - i * 0.14, 0.6), T(0.78 - i * 0.14, 3.6)]), 0.8)],
    fine && bone && dress === "rags" && strokes(times(5, (i) => [T(0.84 - i * 0.1, 6), T(0.78 - i * 0.1, -3)]), 0.9),
    dress === "furs" && soft([T(1.05, 3), T(0.96, 9), T(0.82, 7), T(0.78, 3), T(0.7, 0), T(0.76, -4), T(0.68, -9), T(0.92, -11), T(1.05, -5)], shade(tint, 1.18)),
    !S.prone && soft([T(0.33, -6.6), T(0.33, 6.6 + b), T(0.23, 6.9 + b), T(0.23, -6.8)], belt), fine && !S.prone && soft([T(0.35, 2.6), T(0.35, 5.2), T(0.21, 5.4), T(0.21, 2.8)], GILT, "metal"),
    headPart, mantle, bow, guard,
    dress === "plate" && soft([T(1, -3.4), T(1.02, -8), T(0.9, -11.4), T(0.74, -10.4), T(0.76, -4.4)], "#cdd4d4", "metal"),
    held, armPart(1), dress === "plate" && soft([T(1.02, -2.4), T(1.03, -7.4), T(0.9, -10.8), T(0.77, -9), T(0.8, -2.6)], "#cdd4d4", "metal"),
  );
  return place(fine ? body : inkOnce(body), 0, 0, { scale: 0.16 * B.h });
}
const cast = part(castAt);
// Ranks of people for little weight: heads, bodies and what they carry, each a few
// large shapes. arms: "spears", "swords", "banners" or nothing. Ranks fade into haze.
const throng = part(({ w = 120, n = Math.round(w / 7), rows = 2, gap = 6, tint = "#5c4a44", haze = "#a89c88", skin = "#d9b98f", arms, banner = "#a5483a", shields, seed = 21 } = {}) => {
  const rnd = dice(seed), mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
  return times(rows, (r) => {
    const back = (rows - 1 - r) / Math.max(1, rows), y = -(rows - 1 - r) * gap, cloth = [mix(tint, haze, back * 0.7), mix(shade(tint, 1.24), haze, back * 0.7)], bodies = [[], []], heads = [], caps = [], poles = [], rounds = [];
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + ((i + 0.5 + (r % 2) / 2) * w) / (n + 0.5) + rnd(-1.2, 1.2), h = rnd(14.4, 17), u = h * 0.1, a = rnd(-0.5, 0.5), top = y - h * 0.8;
      bodies[i % 2].push([[x - u * 1.5, y], [x - u * 1.9 + a, y - h * 0.42], [x - u * 1.75 + a, top + 1.4], [x - u * 0.7 + a, top], [x + u * 0.7 + a, top], [x + u * 1.75 + a, top + 1.4], [x + u * 1.8 + a, y - h * 0.4], [x + u * 1.6, y], [x + u * 0.3, y], [x, y - h * 0.3], [x - u * 0.3, y]]);
      heads.push(P.circle(x + a + u * 0.15, top - u * 0.85, u * 0.86, 7));
      caps.push([[x + a - u * 0.85, top - u * 0.4], [x + a - u * 0.95, top - u * 1.3], [x + a - u * 0.1, top - u * 2], [x + a + u * 0.9, top - u * 1.4], [x + a + u * 0.2, top - u * 1.1], [x + a - u * 0.2, top - u * 0.3]]);
      if (arms && (i + r) % (arms === "banners" ? 6 : 2) === 0) { const t = arms === "swords" ? 1.35 : 1.8, px = x + u * 2.1, tilt = rnd(-1, 1.6); poles.push([[px, y - h * 0.4], [px + tilt, y - h * t]]); if (arms === "banners") rounds.push([[px + tilt, y - h * t], [px + tilt - 9, y - h * t + 1], [px + tilt - 7.4, y - h * t + 4.4], [px + tilt - 9.4, y - h * t + 7.6], [px + tilt - 0.4, y - h * t + 7]]); }
      else if (shields && (i + r) % 2) rounds.push(P.circle(x + u * 0.9, y - h * 0.48, u * 1.7, 8));
    }
    const tone = (t) => mix(t, haze, back * 0.7);
    const gap2 = bodies.flat().map((b) => b.map(([x, y0]) => { const c = b[9][0]; return [c + (x - c) * 1.2, y0 - (y - y0 > 9 ? 0.5 : 0)]; }));
    return [strokes(poles, 0.9, tone("#4a3a2c")), facet(P.joined(gap2), tone(shade(tint, 0.42)), false), bodies.map((b, i) => b.length && facet(P.joined(b), cloth[i], false)), facet(P.joined(heads), tone(skin), false), facet(P.joined(caps), tone(shade(tint, 0.6)), false), rounds.length && facet(P.joined(rounds), tone(arms === "banners" ? banner : shields), false)];
  });
});

// ---- creatures ----
// Everything long bends along a spine, given from the tip of the tail to the nape.
const swell = (widths, t) => { const x = t * (widths.length - 1), i = Math.min(widths.length - 2, Math.floor(x)); return widths[i] + (widths[i + 1] - widths[i]) * (x - i); };
// The body along a spine: crest behind it, belly plates, shadow under and scales over.
function serpentine(spine, widths, { tint, belly, crest, fine = true, step = 15, side = 1, plates = 1 }) {
  const line = K.smooth(spine, step), n = line.length - 1, w = line.map((_, i) => swell(widths, i / n)), out = limb(line, w), a = out.slice(0, n + 1), b = out.slice(n + 1).reverse();
  const [back, front] = side > 0 ? [b, a] : [a, b], inner = (from, to, t) => from.map((p, i) => lerp(p, to[i], t));
  const scales = (n * step) / 9, count = Math.round(scales * 1.5), spikes = crest && times(count, (i) => { const t = 0.06 + (0.9 * i) / count, p = along(back, t), q = along(back, Math.min(1, t + 0.8 / count)), h = swell(widths, t) * 0.34 + 1.2, m = side > 0 ? 1 : -1; return [p.at, [p.at[0] - p.dir[0] * h * 0.5 + p.dir[1] * h * m, p.at[1] - p.dir[1] * h * 0.5 - p.dir[0] * h * m], q.at]; });
  const low = inner(front, back, 0.26);
  return { line, back, front, width: w, draw: group(
    spikes && shape(P.joined(spikes), "interior", crest), soft(out, tint), belly && facet([...front, ...[...low].reverse()], belly), shadow([...front, ...inner(front, back, 0.42).reverse()]),
    belly && fine && strokes(times(Math.round(scales * 2.2 * plates), (i, m) => { const t = (i + 0.5) / m; return [along(front, t).at, along(low, Math.min(1, t + 0.35 / scales)).at]; }), 0.7),
    fine && [0.3, 0.46, 0.62].map((d, r) => { const row = inner(back, front, d); return strokes(times(Math.round(scales * 1.9), (i, m) => { const t = (i + 0.3 + r * 0.33) / m, l = along(row, t), k = swell(widths, t) * 0.09 + 0.5; return [add(l.at, [-l.dir[0] * k - l.dir[1] * k * side * -0.7, -l.dir[1] * k + l.dir[0] * k * side * -0.7]), add(l.at, [l.dir[0] * k, l.dir[1] * k])]; }), 0.62); }),
  ) };
}
// A dragon's head: the nape at the origin, the muzzle along +x. jaw is how wide it gapes.
const dragonHead = ({ tint, belly, crest, jaw = 16, fine = true, eye = "#e9b93f", horn = "#d9cba4", fire }) => {
  const J = (p) => p.map(([x, y]) => P.polar(1, 2, Math.hypot(x - 1, y - 2), heading([1, 2], [x, y]) + jaw));
  return group(
    fire && [soft([[25, 5], [38, 1], [52, 4], [66, -4], [82, 1], [98, -1], [84, 7], [96, 13], [74, 13], [62, 19], [48, 13], [36, 13]].map((p) => P.polar(20, 5, dist([20, 5], p), heading([20, 5], p) + jaw * 0.4)), "#d9672f"), facet([[25, 6], [40, 4.6], [54, 7], [70, 4.4], [84, 6], [68, 9.6], [50, 11], [36, 10]].map((p) => P.polar(20, 5, dist([20, 5], p), heading([20, 5], p) + jaw * 0.4)), "#f6c65b")],
    soft([[2, -5], [-6, -8.6], [-15, -10], [-25, -8], [-15, -13.6], [-5, -13], [5, -8]], shade(horn, 0.84)),
    soft(J([[0, 2.4], [9, 4.4], [18, 4], [23.4, 2.4], [24, 4.4], [18, 7.4], [8, 8], [-2, 6.4]]), shade(tint, 0.86)), facet(J([[4, 3], [12, 4.4], [19, 3.8], [12, 1.4]]), "#7c2a26"),
    shape(P.joined(times(5, (i) => J([[8 + i * 3, 4.2], [9.2 + i * 3, 0.8], [10.2 + i * 3, 4.2]]))), "facet", "#f1ead2"),
    soft([[-3, -4.6], [2, -7.8], [7, -8.8], [11, -6.6], [16, -5], [21, -5.8], [25.4, -3.6], [26.4, 0], [24, 1.8], [16, 2], [8, 3], [3, 5.4], [-3, 5]], tint),
    shape(P.joined(times(6, (i) => [[9 + i * 2.7, 1.6], [10.2 + i * 2.7, 5 - (i % 2)], [11.4 + i * 2.7, 1.6]])), "facet", "#f1ead2"),
    shadow([[-3, 0], [6, 0], [14, -0.4], [24, 0.4], [24, 1.8], [16, 2], [8, 3], [3, 5.4], [-3, 5]]),
    soft([[4, -6.6], [-3, -10.4], [-12, -14.6], [-23, -15.6], [-13, -18.4], [-1, -15.6], [9, -8.6]], horn), soft([[-1, 2], [-8, 2], [-13, 5.4], [-7.4, 5.4], [-10, 9.6], [-3.6, 7.4], [0, 6]], crest || shade(tint, 0.8)),
    facet([[7.2, -4.8], [10, -5.6], [12.2, -3.8], [9.4, -3.2]], eye), pen([[6, -5.4], [10, -6.6], [13.6, -4.2]], 1.3), facet(P.ellipse(23.4, -2.6, 0.9, 0.6, 7), "#2a1c14"),
    fine && strokes([[[14, -4.4], [15, -1.6]], [[17, -4.2], [18, -1.6]], [[3, -7], [5, -3]], [[0, -5.6], [2, -1.4]], [[-1.6, -13.8], [0.8, -10.6]], [[-7, -14.8], [-5, -12]], [[-12, -16.4], [-11, -14.6]]], 0.7),
  );
};
// A wing: shoulder, elbow, wrist, the tips of its fingers and where it joins the flank.
const wingAt = ({ root, elbow, wrist, tips, flank }, { tint, bone, fine = true, far = false }) => {
  const skin = far ? shade(tint, 0.74) : tint, edge = [...tips, flank], sag = edge.slice(1).map((q, i) => lerp(lerp(edge[i], q, 0.5), wrist, i === edge.length - 2 ? 0.1 : 0.2));
  const web = [root, elbow, wrist, ...edge.flatMap((t, i) => (i < sag.length ? [t, sag[i]] : [t]))];
  return group(soft(web, skin), edge.slice(0, -1).map((t, i) => shadow([wrist, lerp(wrist, t, 0.5), lerp(t, wrist, 0.05), lerp(lerp(t, sag[i], 0.5), wrist, 0.1), lerp(sag[i], wrist, 0.04), lerp(sag[i], wrist, 0.5)])),
    fine && strokes(edge.slice(0, -1).flatMap((t, i) => [0.3, 0.55, 0.8].map((k) => { const p = lerp(t, sag[i], k); return [p, lerp(p, wrist, 0.3 + 0.16 * (i % 2))]; })).concat([0.3, 0.6].map((k) => { const p = lerp(sag.at(-1), flank, k); return [p, lerp(p, elbow, 0.4)]; })), 0.75),
    tips.slice(1).map((t) => soft(limb([wrist, lerp(lerp(wrist, t, 0.5), elbow, -0.03), t], [3, 1.9, 0.5]), bone)),
    soft(limb([root, lerp(root, elbow, 0.5), elbow, lerp(elbow, wrist, 0.5), wrist, tips[0]], [8, 7, 5.4, 4.8, 4, 0.6], { cap: true }), bone), soft([add(wrist, [-1.6, 0]), add(wrist, ray([0, 0], 8, heading(elbow, wrist))), add(wrist, [1.8, 0.6])], "#e2d6b4"));
};
const claw = (foot, tint, grip = 0) => [soft([[-5.6, -1.4], [-3, -5], [1, -5.2], [5, -3.4], [8, -0.6], [6, 1.4], [-3.6, 1.6]].map((p) => P.polar(...foot, Math.hypot(...p), heading([0, 0], p) + grip)), tint), [[7, 0], [3.4, 1], [-0.6, 1]].map((p, i) => { const q = P.polar(...foot, Math.hypot(...p), heading([0, 0], p) + grip); return soft([add(q, [-1.4, -1.4]), add(q, [1.6, -1]), P.polar(...q, 5.4, 26 + grip + i * 14), add(q, [-0.6, 1])], "#efe6cc"); })];
const paw = (a, b, l1, l2, pole, w, tint, { fine, grip = 0 }) => { const [k, f] = bend(a, b, l1, l2, pole); return [claw(f, tint, grip), round([a, lerp(a, k, 0.5), k, lerp(k, f, 0.45), f], [w, w * 0.86, w * 0.5, w * 0.42, w * 0.32], tint, { fine, n: 7, dark: 0.4 })]; };

// Spines run from the tail to the nape; every other point is on the same grid, with the
// ground, or the middle of a flying beast, at the origin.
const DRAGONS = {
  // On the wing, seen from the side, wings on the upstroke.
  soar: { spine: [[-128, 20], [-104, 32], [-78, 24], [-52, 6], [-24, -3], [4, -2], [28, -8], [46, -22], [62, -32], [78, -33]], look: 8, jaw: 12,
    far: { root: [18, -8], elbow: [22, -48], wrist: [54, -78], tips: [[112, -100], [94, -62], [66, -42]], flank: [4, -6] }, near: { root: [10, -8], elbow: [-14, -56], wrist: [-2, -98], tips: [[52, -140], [-24, -146], [-78, -124], [-96, -76], [-78, -34]], flank: [-32, -4] },
    legs: [[0.52, [-52, 22], [-0.3, 1], 20], [0.7, [20, 20], [-1, 0.3], 10]], grip: 40 },
  // Turning over the reader, one wing down.
  wheel: { spine: [[-112, -34], [-98, -12], [-74, 2], [-46, 6], [-18, 2], [8, 2], [32, 4], [54, -2], [70, -14], [86, -20]], look: 2, jaw: 8,
    far: { root: [12, 0], elbow: [-4, -42], wrist: [22, -76], tips: [[74, -112], [10, -124], [-42, -106], [-62, -66]], flank: [-28, 2] }, near: { root: [10, 6], elbow: [22, 44], wrist: [-6, 72], tips: [[30, 116], [-32, 124], [-76, 104], [-90, 66], [-76, 30]], flank: [-32, 8] },
    legs: [[0.5, [-60, 18], [0, 1], 18]], grip: 150 },
  // Reared on its hind legs over a foe.
  rear: { spine: [[-116, -4], [-96, 2], [-72, -5], [-46, -20], [-24, -42], [-10, -68], [2, -94], [16, -116], [36, -128], [54, -124]], look: 22, jaw: 26,
    far: { root: [2, -92], elbow: [34, -112], wrist: [52, -150], tips: [[100, -178], [106, -132], [88, -98]], flank: [8, -72] }, near: { root: [-6, -94], elbow: [-40, -120], wrist: [-34, -164], tips: [[6, -204], [-62, -204], [-106, -170], [-116, -118], [-92, -76]], flank: [-28, -58] },
    legs: [[0.4, [-14, 0], [1, 0.3], 34], [0.68, [34, -78], [0.4, 1], 18]], grip: 0, claws: 60 },
  // Asleep, or guarding something: the tail comes round to the chin.
  coil: { spine: [[64, -5], [40, -3], [8, -3], [-28, -5], [-62, -11], [-80, -25], [-66, -40], [-32, -43], [4, -41], [32, -34], [54, -22], [74, -15]], look: 2, jaw: 0, asleep: true, widths: [1, 4, 6, 8, 12, 20, 30, 33, 28, 18, 13, 11],
    mass: [[-74, -24], [-40, -34], [10, -34], [40, -22], [52, -10], [40, -4], [-50, -8]],
    near: { root: [6, -46], elbow: [-22, -62], wrist: [8, -66], tips: [[30, -50], [-6, -32], [-34, -24], [-56, -26]], flank: [-42, -44] }, legs: [[0.6, [-34, -1], [-1, -0.6], 24], [0.8, [52, 0], [-0.2, -1], 13]], grip: 0 },
  // Four feet on the ground and wings half furled.
  stand: { spine: [[-122, -30], [-104, -12], [-80, -12], [-54, -28], [-28, -44], [2, -46], [26, -50], [42, -70], [52, -92], [70, -100]], look: 12, jaw: 10,
    far: { root: [22, -54], elbow: [2, -90], wrist: [36, -112], tips: [[58, -132], [18, -122], [-20, -100]], flank: [-6, -52] }, near: { root: [16, -54], elbow: [-18, -92], wrist: [8, -120], tips: [[24, -146], [-38, -132], [-74, -98], [-84, -62]], flank: [-38, -46] },
    legs: [[0.44, [-38, 0], [1, -0.2], 30], [0.68, [28, 0], [-1, 0.4], 26]], grip: 0 },
};
/** pose: any of DRAGONS. fire: true breathes. rider: a part to sit at the withers. */
const dragonAt = ({ pose = "soar", tint = "#4f6a5a", belly = "#c9b98a", wing = shade(tint, 1.3), crest = shade(tint, 0.62), horn, eye, fire, rider: up, scale = 1, fine = scale >= 0.55 } = {}) => {
  const D = DRAGONS[pose];
  if (!D) throw Error(`No dragon ${pose}. Use ${Object.keys(DRAGONS).join(", ")}`);
  const trunk = serpentine(D.spine, D.widths || [1, 3, 5, 8, 14, 21, 24, 20, 13, 10, 9.4], { tint, belly, crest, fine });
  const at = (u) => along(trunk.line, u).at, far = shade(tint, 0.72), nape = D.spine.at(-1), dir = along(trunk.line, 0.97).dir;
  const legs = (i, t, dx) => D.legs.map(([u, foot, pole, w], k) => { const a = at(u), f = add(foot, [dx, 0]), l = dist(a, f); return paw(a, f, Math.max(l * 0.58, w * 0.9), Math.max(l * 0.56, w * 0.86), pole, w, t, { fine, grip: k && D.claws ? D.claws : D.grip }); });
  const head = place(dragonHead({ tint, belly, crest, horn, eye: D.asleep ? shade(tint, 0.5) : eye, jaw: D.jaw + (fire ? 14 : 0), fine, fire }), ...lerp(nape, at(0.94), 0.2), { turn: heading([0, 0], dir) * 0.5 + D.look });
  const body = group(D.far && wingAt(D.far, { tint: wing, bone: far, fine, far: true }), D.mass && facet(D.mass, shade(tint, 0.6)), legs(1, far, D.mass ? 8 : 14), trunk.draw, legs(0, tint, 0), up && place(up, ...along(trunk.back, 0.72).at), D.near && wingAt(D.near, { tint: wing, bone: tint, fine }), head);
  return fine ? body : inkOnce(body);
};
const dragon = part(dragonAt);

const SERPENTS = {
  swim: { spine: [[-118, -6], [-96, 4], [-72, -8], [-48, -18], [-22, -4], [4, 4], [30, -12], [52, -26], [76, -22]], look: 4, jaw: 8 },
  coil: { spine: [[70, -3], [30, -4], [-22, -4], [-56, -12], [-44, -30], [0, -34], [36, -40], [30, -56], [-8, -60], [-26, -80], [-10, -104], [18, -112], [38, -104]], look: 12, jaw: 14 },
  rise: { spine: [[-66, 4], [-40, -10], [-14, -4], [2, 6], [24, 2], [34, -26], [20, -56], [8, -86], [20, -112], [44, -120]], look: 14, jaw: 24 },
};
const wyrm = part(({ pose = "swim", tint = "#3f6a6a", belly = "#cfd0a8", crest = shade(tint, 0.7), eye, horn = shade(tint, 1.5), fire, scale = 1, fine = scale >= 0.55 } = {}) => {
  const D = SERPENTS[pose];
  if (!D) throw Error(`No serpent ${pose}. Use ${Object.keys(SERPENTS).join(", ")}`);
  const trunk = serpentine(D.spine, [0.8, 5, 9, 12, 14, 15, 14, 12, 10, 9.4], { tint, belly, crest, fine, step: 13 }), dir = along(trunk.line, 0.97).dir;
  const body = group(trunk.draw, place(dragonHead({ tint, belly, crest, horn, eye, jaw: D.jaw, fine, fire }), ...along(trunk.line, 0.985).at, { turn: heading([0, 0], dir) * 0.5 + D.look, scale: 0.94 }));
  return fine ? body : inkOnce(body);
});

// A tall hunting reptile on two legs, balanced by its tail. blades: swords for hands.
const SAURIANS = {
  stalk: { spine: [[-92, -52], [-66, -48], [-40, -52], [-14, -60], [10, -72], [26, -88], [40, -98]], look: 8, jaw: 6, feet: [[22, 0], [-28, -2]], hands: [[42, -56], [34, -52]], way: 20 },
  charge: { spine: [[-96, -66], [-70, -58], [-42, -56], [-14, -58], [12, -64], [34, -72], [52, -76]], look: 4, jaw: 24, feet: [[40, -12], [-46, -14]], hands: [[62, -46], [30, -38]], way: -14 },
  strike: { spine: [[-84, -30], [-62, -34], [-38, -44], [-16, -58], [2, -78], [12, -98], [28, -108]], look: 16, jaw: 28, feet: [[18, 0], [-26, -1]], hands: [[44, -88], [22, -104]], way: -58 },
};
const saurian = part(({ pose = "stalk", tint = "#6d6a4a", belly = "#d3c698", blades = true, crest = shade(tint, 0.66), eye = "#d9542f", scale = 1, fine = scale >= 0.5 } = {}) => {
  const D = SAURIANS[pose];
  if (!D) throw Error(`No saurian ${pose}. Use ${Object.keys(SAURIANS).join(", ")}`);
  const trunk = serpentine(D.spine, [1, 6, 12, 22, 24, 16, 11], { tint, belly, crest, fine, step: 13 }), at = (u) => along(trunk.line, u).at, far = shade(tint, 0.74), dir = along(trunk.line, 0.97).dir;
  const leg = (i, t) => { const a = at(0.53), f = D.feet[i], [k, end] = bend(a, add(f, [-8, -15]), 32, 28, [1, 0]); return [claw(f, t), round([a, lerp(a, k, 0.5), k, lerp(k, end, 0.6), end, f], [22, 20, 11, 8, 6, 5.4], t, { fine, n: 8 })]; };
  const arm = (i, t) => { const a = at(0.74), h = D.hands[i], [e, end] = bend(a, h, 20, 20, [-0.4, 1]); return [blades && place(group(long(44, 6, "#c9d0ce", { guard: 0, grip: 2, fine })), ...end, { turn: D.way + i * 10 }), round([a, e, end], [9, 6, 4.4], t, { fine, n: 5 }), !blades && claw(end, t, D.way)]; };
  const body = group(arm(1, far), leg(1, far), trunk.draw, leg(0, tint), place(dragonHead({ tint, belly, crest, horn: shade(tint, 0.9), eye, jaw: D.jaw, fine }), ...at(0.98), { turn: heading([0, 0], dir) * 0.45 + D.look, scale: 0.86 }), arm(0, tint));
  return fine ? body : inkOnce(body);
});

// Four-footed beasts: a barrel, a neck and head that turn on the shoulder, and four
// legs given as joints from the body down, near fore, near hind, far fore, far hind.
const quadruped = ({ barrel, neck, seam, hinge, swing = 0, legs: L, widths, foot, tail, extra, tint, fine, tilt = 0, about = [0, 0] }) => {
  const far = shade(tint, 0.72), leg = (p, t, hind) => [foot(p.at(-1), t, heading(p.at(-2), p.at(-1))), round(p, widths.map((w, i) => (hind && i < 2 ? w * 1.35 : w)), t, { fine, n: 6 })], onHinge = (p) => place(p, ...hinge, { turn: swing });
  const N = neck.map(([x, y]) => [x - hinge[0], y - hinge[1]]), body = group(tail, leg(L[2], far), leg(L[3], far, true), soft(barrel, tint), shadow([...barrel.slice(barrel.low[0], barrel.low[1]), ...barrel.slice(barrel.low[0], barrel.low[1]).reverse().map(([x, y]) => [x * 0.94, y - 15])]), fine && strokes([...times(3, (i) => [[-42 + i * 6, -76 + i], [-34 + i * 6, -63 + i]]), ...times(3, (i) => [[14 + i * 4, -78], [12 + i * 4, -64]])], 1.4), leg(L[1], tint, true), leg(L[0], tint), onHinge(group(soft(N, tint), facet(seam.map(([x, y]) => [x - hinge[0], y - hinge[1]]), tint), extra)));
  return tilt ? place(place(body, -about[0], -about[1]), ...about, { turn: tilt }) : body;
};
const hoof = (p, t, a) => shape([[-3.6, -4], [3.6, -4], [6.4, 3.4], [-4.4, 3.4]].map(([x, y]) => P.polar(...p, Math.hypot(x, y), heading([0, 0], [x, y]) + (a - 90) * 0.8)), "metal", "#2c211a");
const STEEDS = {
  stand: { legs: [[[44, -72], [46, -36], [44, -4]], [[-40, -74], [-34, -56], [-46, -34], [-42, -4]], [[50, -70], [53, -36], [52, -4]], [[-32, -72], [-26, -54], [-37, -34], [-33, -4]]], swing: 0 },
  walk: { legs: [[[44, -72], [52, -40], [40, -5]], [[-40, -74], [-32, -56], [-46, -36], [-36, -4]], [[50, -70], [66, -44], [64, -10]], [[-34, -72], [-38, -54], [-60, -40], [-68, -8]]], swing: 4 },
  gallop: { legs: [[[46, -72], [76, -58], [98, -42]], [[-42, -74], [-52, -56], [-78, -48], [-98, -28]], [[46, -70], [68, -48], [90, -30]], [[-36, -72], [-44, -52], [-66, -40], [-84, -18]]], swing: 16, flying: true },
  rear: { legs: [[[44, -72], [70, -56], [56, -34]], [[-40, -74], [-22, -58], [-26, -34], [-10, -8]], [[50, -72], [78, -66], [74, -42]], [[-34, -72], [-14, -56], [-16, -32], [2, -6]]], swing: 22, tilt: -44, about: [-14, 0] },
  graze: { legs: [[[44, -72], [48, -38], [52, -4]], [[-40, -74], [-34, -56], [-46, -34], [-42, -4]], [[50, -70], [44, -38], [36, -4]], [[-32, -72], [-28, -54], [-40, -34], [-40, -4]]], swing: 84 },
};
const steedAt = ({ gait = "stand", tint = "#6a4a34", mane = shade(tint, 0.5), saddle, barding, scale = 1, fine = scale >= 1.8 } = {}) => {
  const G = STEEDS[gait];
  if (!G) throw Error(`No gait ${gait}. Use ${Object.keys(STEEDS).join(", ")}`);
  const barrel = [[54, -80], [48, -95], [30, -101], [8, -95], [-14, -96], [-34, -103], [-50, -97], [-57, -82], [-53, -65], [-36, -57], [-8, -51], [22, -54], [44, -62]];
  barrel.low = [8, 13];
  const h = [38, -86], M = (p) => p.map(([x, y]) => [x - h[0], y - h[1]]);
  const body = quadruped({ barrel, neck: [[16, -98], [34, -116], [47, -134], [57, -147], [60, -159], [66, -149], [77, -139], [88, -122], [94, -111], [91, -104], [84, -104], [76, -112], [69, -112], [63, -102], [60, -88], [56, -74], [40, -70], [24, -80]], seam: [[18, -96], [30, -104], [50, -96], [55, -80], [50, -71], [38, -67], [22, -76]], hinge: h, swing: G.swing, legs: G.legs, widths: [15, 11, 7.4, 5.4], foot: hoof, tint, fine, tilt: G.tilt, about: G.about,
    tail: group(soft(G.flying ? [[-52, -94], [-70, -100], [-94, -92], [-112, -76], [-90, -80], [-74, -76], [-56, -82]] : [[-52, -94], [-66, -88], [-74, -64], [-70, -34], [-76, -22], [-62, -32], [-60, -60], [-54, -80]], mane), fine && strokes(G.flying ? [[[-58, -92], [-98, -84]], [[-60, -86], [-84, -82]]] : [[[-60, -84], [-68, -36]], [[-57, -78], [-64, -42]]], 1.6)),
    extra: [soft(M([[14, -99], [26, -113], [42, -134], [52, -150], [62, -153], [58, -140], [52, -128], [46, -112], [36, -102], [26, -94]]), mane), shadow(M([[24, -80], [40, -70], [56, -74], [60, -88], [63, -102], [69, -112], [76, -112], [66, -120], [52, -104], [44, -88]])), facet(P.ellipse(...M([[75, -133]])[0], 2, 1.6, 7), "#1d1410"), pen(M([[86, -108], [90, -109], [92, -107]]), 1.4), pen(M([[88, -119], [78, -124], [64, -140]]), 2), pen(M([[84, -107], [72, -121], [40, -98]]), 1.4), fine && strokes([[M([[70, -128]])[0], M([[76, -118]])[0]], [M([[24, -104]])[0], M([[38, -96]])[0]], [M([[36, -120]])[0], M([[48, -112]])[0]]], 1.4)] });
  const cloth = saddle && place(place(group(soft([[-16, -97], [6, -98], [26, -101], [28, -76], [24, -56], [-14, -54], [-18, -76]], saddle), shadow([[-17, -70], [27, -72], [24, -56], [-14, -54]]), soft([[-10, -98], [-8, -105], [4, -101], [16, -107], [20, -100], [4, -95]], "#5c3a24")), -(G.about?.[0] || 0), -(G.about?.[1] || 0)), G.about?.[0] || 0, G.about?.[1] || 0, { turn: G.tilt || 0 });
  const all = group(body, barding && place(place(soft([[52, -98], [30, -104], [26, -80], [24, -44], [48, -40], [60, -56], [60, -84]], barding), -(G.about?.[0] || 0), -(G.about?.[1] || 0)), G.about?.[0] || 0, G.about?.[1] || 0, { turn: G.tilt || 0 }), cloth);
  return place(fine ? all : inkOnce(all), 0, 0, { scale: 0.155 });
};
const steed = part(steedAt);
const horseman = part(({ gait = "walk", horseTint, mane, saddle = "#7a3a2e", barding, stance = "ride", scale = 1, fine = scale >= 1.8, ...who } = {}) => {
  const [x, y, turn] = gait === "rear" ? [-7.6, -13.6, -26] : gait === "gallop" ? [0.4, -14.6, 8] : [0.4, -14.6, 0];
  return [steedAt({ gait, tint: horseTint, mane, saddle, barding, fine }), place(castAt({ ...who, stance, fine }), x, y, { turn })];
});

const pad = (p, t) => soft([[-4.6, -1], [-2.6, -4.4], [2, -5], [6.4, -2.8], [9, 0.8], [7.6, 3], [-3.4, 3]].map((q) => add(p, q)), t);
const HOUNDS = {
  stand: { legs: [[[38, -58], [40, -32], [38, -3]], [[-36, -58], [-28, -42], [-42, -24], [-36, -3]], [[46, -56], [50, -30], [48, -3]], [[-28, -56], [-18, -40], [-32, -24], [-26, -3]]], swing: 0 },
  prowl: { legs: [[[38, -54], [54, -36], [50, -3]], [[-36, -56], [-24, -40], [-42, -24], [-30, -3]], [[42, -52], [34, -26], [18, -5]], [[-34, -54], [-34, -38], [-56, -26], [-60, -4]]], swing: 38 },
  run: { legs: [[[40, -58], [66, -48], [86, -36]], [[-38, -58], [-50, -42], [-72, -40], [-92, -24]], [[42, -56], [62, -40], [80, -22]], [[-32, -56], [-42, -38], [-62, -30], [-78, -10]]], swing: 14 },
  howl: { legs: [[[38, -58], [40, -32], [38, -3]], [[-36, -58], [-28, -42], [-42, -24], [-36, -3]], [[46, -56], [50, -30], [48, -3]], [[-28, -56], [-18, -40], [-32, -24], [-26, -3]]], swing: -52 },
};
const hound = part(({ pose = "stand", tint = "#4c4640", eye = "#e0a93a", collar, scale = 1, fine = scale >= 2 } = {}) => {
  const G = HOUNDS[pose];
  if (!G) throw Error(`No hound ${pose}. Use ${Object.keys(HOUNDS).join(", ")}`);
  const barrel = [[52, -62], [48, -80], [32, -86], [8, -78], [-18, -77], [-38, -80], [-49, -70], [-47, -56], [-34, -49], [-10, -53], [14, -44], [34, -40], [48, -48]];
  barrel.low = [8, 13];
  const h = [36, -70], M = (p) => p.map(([x, y]) => [x - h[0], y - h[1]]);
  const body = quadruped({ barrel, neck: [[18, -84], [32, -97], [45, -106], [47, -118], [54, -111], [62, -109], [70, -102], [86, -98], [90, -93], [87, -88], [72, -86], [64, -82], [58, -70], [52, -56], [36, -56]], seam: [[18, -82], [30, -92], [46, -84], [53, -68], [48, -56], [34, -52], [22, -66]], hinge: h, swing: G.swing, legs: G.legs, widths: [15, 10, 6.6, 5], foot: pad, tint, fine,
    tail: soft(pose === "prowl" ? [[-46, -72], [-64, -68], [-84, -56], [-94, -44], [-80, -50], [-62, -60], [-46, -64]] : [[-44, -76], [-62, -86], [-78, -102], [-86, -120], [-70, -108], [-56, -92], [-42, -82]].map(([x, y]) => (pose === "run" ? [x, y * 0.55 - 32] : [x, y])), tint),
    extra: [shadow(M([[36, -56], [52, -56], [58, -70], [64, -82], [72, -86], [60, -92], [48, -80]])), soft(M([[47, -118], [40, -108], [44, -98], [52, -102]]), shade(tint, 0.7)), facet(P.ellipse(...M([[63, -101]])[0], 2, 1.5, 7), eye), facet(M([[86, -98], [90, -95], [86, -93]]), "#17100d"), pen(M([[88, -90], [76, -92], [68, -90]]), 1.5), pose !== "stand" && shape(P.joined(times(4, (i) => M([[74 + i * 3.4, -91], [75.4 + i * 3.4, -87], [76.8 + i * 3.4, -91]]))), "facet", "#efe6cc"), collar && pen(M([[40, -100], [52, -88], [58, -74]]), 6, { tint: collar, press: [1, 1] }), fine && strokes([[M([[26, -90]])[0], M([[34, -74]])[0]], [M([[36, -98]])[0], M([[44, -82]])[0]], [M([[44, -104]])[0], M([[50, -92]])[0]]], 1.4)] });
  return place(fine ? body : inkOnce(body), 0, 0, { scale: 0.13 });
});
const feathers = (root, tips, tint, dark) => [soft([root[0], ...tips.flatMap((t, i) => (i ? [lerp(lerp(tips[i - 1], t, 0.5), root[0], 0.14), t] : [t])), ...root.slice(1).reverse()], tint), strokes(tips.map((t, i) => [lerp(t, lerp(root[0], root.at(-1), i / tips.length), 0.62), lerp(t, root[0], 0.05)]), 1, dark)];
const RAVENS = {
  perch: (t, d, f) => [feathers([[-6, -10], [2, -6]], [[-24, 4], [-20, 7], [-16, 9]], t, d), soft([[12, -28], [5, -30], [0, -26], [-3, -19], [-10, -10], [-16, 0], [-8, 1], [2, -4], [8, -12], [11, -20]], t), soft([[1, -20], [-6, -14], [-14, -3], [-20, 4], [-8, 0], [2, -8]], shade(t, 1.3)), f && strokes([[[0, -17], [-12, -4]], [[1, -14], [-9, -3]], [[1, -10], [-6, -3]]], 0.8, d), soft([[11, -28], [17, -27.4], [21, -24.6], [15, -24], [10.6, -24]], "#2a2420"), facet(P.circle(8.6, -26.4, 1, 7), "#e6ddc4"), strokes([[[1, -4], [2, 3]], [[5, -6], [5, 3]]], 1.4)],
  fly: (t, d) => [feathers([[-2, -4], [6, -3]], [[-10, -34], [-20, -30], [-28, -23], [-32, -15]], shade(t, 0.8), d), soft([[22, -6], [14, -9], [4, -6], [-12, -3], [-28, 2], [-24, 5], [-6, 4], [10, 2], [18, -1]], t), feathers([[10, -4], [-4, 0]], [[30, -38], [18, -40], [6, -37], [-6, -31], [-14, -22]], shade(t, 1.2), d), soft([[20, -7], [27, -6], [31, -3], [25, -3], [20, -3]], "#2a2420"), facet(P.circle(17.6, -5.6, 1, 7), "#e6ddc4")],
  alight: (t, d) => [feathers([[2, -14], [-2, -6]], [[-26, -34], [-32, -24], [-32, -14], [-26, -5]], shade(t, 0.8), d), feathers([[0, -4], [6, 0]], [[-12, 12], [-6, 15], [0, 15]], t, d), soft([[12, -26], [4, -26], [-1, -18], [-4, -8], [-4, 0], [4, 2], [9, -6], [12, -16]], t), feathers([[6, -18], [6, -8]], [[30, -44], [37, -36], [38, -26], [34, -16], [26, -9]], shade(t, 1.2), d), soft([[11, -26], [18, -24.6], [21, -21], [15, -21.4], [11, -22]], "#2a2420"), facet(P.circle(8.6, -23.4, 1, 7), "#e6ddc4"), strokes([[[2, 1], [8, 8]], [[5, 0], [12, 6]]], 1.4)],
};
const raven = part(({ pose = "perch", tint = "#2e2b33", scale = 1, fine = scale >= 0.6 } = {}) => {
  if (!RAVENS[pose]) throw Error(`No raven ${pose}. Use ${Object.keys(RAVENS).join(", ")}`);
  return place(group(RAVENS[pose](tint, shade(tint, 0.35), fine)), 0, 0, { scale: 0.42 });
});

// Each drawn person or creature leaves its mark on its parts, so that a sheet can find where it
// really stands however often it was moved and scaled since. A symbol is not written to a file.
const DRAWN = Symbol("drawn");
const known = (what, draw) => (...args) => { const made = draw(...args), who = { what }; return { ...made, structures: made.structures.map((s) => ({ ...s, [DRAWN]: s[DRAWN] || who })) }; };
/** Every figure of the kit in a drawing: { what, box, shapes }. */
const drawnIn = (part) => [...Map.groupBy(part.structures.filter((s) => s?.[DRAWN]), (s) => s[DRAWN])].map(([{ what }, all]) => {
  const pts = all.flatMap((s) => s.points), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), [x, y] = [Math.min(...xs), Math.min(...ys)];
  return { what, box: [x, y, Math.max(...xs) - x, Math.max(...ys) - y], shapes: all.map((s) => s.points) };
});

module.exports = {
  drawnIn,
  engraved: { STANCES, BUILDS, HEADS, BEARDS, ARMS, DRAGONS, SERPENTS, SAURIANS, STEEDS, HOUNDS, RAVENS, throng,
    cast: known("person", cast), dragon: known("dragon", dragon), serpent: known("serpent", wyrm), saurian: known("beast", saurian), steed: known("horse", steed), horseman: known("rider", horseman), hound: known("hound", hound), raven: known("raven", raven) },
  POSES, HATS, HELD, shade, person, crowd,
  horse, rider, ox, dog, bird, flock, fish,
  wheel, carriage, cart, boat, ship, steamer, train, balloon,
  table, chair, throne, bed, fire, hearth, shelf, chest, barrel, crate, sack, coffin, altar, candle, brazier, chandelier, clock, curtains,
  tree, rock, grave, well, barrow, cave,
};
