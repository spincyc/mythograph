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
module.exports = {
  POSES, HATS, HELD, shade, person, crowd,
  horse, rider, ox, dog, bird, flock, fish,
  wheel, carriage, cart, boat, ship, steamer, train, balloon,
  table, chair, throne, bed, fire, hearth, shelf, chest, barrel, crate, sack, coffin, altar, candle, brazier, chandelier, clock, curtains,
  tree, rock, grave, well, barrow, cave,
};
