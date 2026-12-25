// Whitby at one in the morning, seen from the edge of the West Cliff: sky, sea, cliff and harbour.
//
// "There was a bright full moon, with heavy black, driving clouds, which threw the whole scene into a
// fleeting diorama of light and shade" (Ch. 8). One gap between two clouds runs down the sky, and its
// light goes on over the churchyard, down the cliff and across the water to the woman who looks.
// Whatever lies in BAND is drawn twice: once by night, and once in moonlight and cut to that shape.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { mix } = require("./cast-light");
const { f, flat, line, glow, box, many, kept } = require("./castle-stone");
const { group, dice, times } = K;
const { lerp } = P;

// The band of light on the ground, from the top of the cliff to the near shore.
const BAND = [[382, 200], [622, 200], [566, 960], [168, 960]];
// The gap in the clouds above it, with the moon in its upper part.
const SKY = {
  left: [[322, 330], [350, 300], [372, 260], [418, 236], [452, 198], [508, 188], [540, 157], [566, 151], [610, 108], [668, 92], [686, 66], [742, 48], [758, 22], [792, 0]],
  right: [[1052, 0], [1022, 18], [1004, 52], [952, 70], [924, 106], [880, 114], [848, 158], [800, 170], [776, 206], [716, 224], [690, 262], [640, 312]],
  moon: [812, 92, 41],
};
const night = (tint, deep = 0.6) => mix(tint, "#0b1524", deep), day = (tint, much = 0.62) => mix(tint, "#eaf2fa", much);
// One thing by night, and the part of it that the moon has found.
const both = (draw, deep, much) => group(draw((t, k = 1) => night(t, Math.min(0.94, (deep ?? 0.6) * k)), false), kept(draw((t, k = 1) => day(t, Math.min(0.92, (much ?? 0.62) * k)), true), BAND));

const HORIZON = 446;
// The top of the East Cliff, from its seaward end to the edge of the sheet.
const TOP = [[262, 566], [268, 500], [280, 448], [292, 396], [306, 356], [322, 330], [344, 314], [392, 306], [470, 303], [560, 300], [660, 299], [780, 298], [900, 289], [1010, 282], [1120, 282], [1240, 290], [1400, 300]];
const topAt = (x) => { for (let i = 1; i < TOP.length; i++) if (x <= TOP[i][0]) { const [a, b] = [TOP[i - 1], TOP[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1); } return TOP.at(-1)[1]; };
// The far shore, and the near one with the road along it to the bridge.
const SHORE = [[262, 566], [330, 590], [420, 598], [560, 606], [700, 610], [900, 612], [1080, 615], [1236, 622], [1400, 640]];
const QUAY = [[540, 940], [690, 914], [840, 886], [990, 850], [1130, 806], [1240, 770], [1330, 744], [1400, 730]];

function sky() {
  const { left, right, moon: [mx, my, r] } = SKY, rnd = dice(17), wisp = (x, y, l, h) => f([[x, y], [x + l * 0.3, y - l * 0.24 - h], [x + l * 0.66, y - l * 0.46 - h * 0.6], [x + l, y - l * 0.66], [x + l * 0.7, y - l * 0.42 + h * 0.5], [x + l * 0.34, y - l * 0.14 + h * 0.4]], "#4a627d");
  return group(
    flat(box(0, 0, 1400, 470), "#22324a"),
    // Behind the lower cloud the night is a little lighter, and the ruin stands against it.
    flat([[640, 312], [708, 236], [842, 158], [968, 66], [1046, 0], [1400, 0], [1400, 330], [640, 330]], "#2b3d57"),
    flat([...left, ...right], "#647e99"), f([[352, 312], [384, 272], [452, 222], [530, 188], [612, 146], [700, 96], [776, 40], [826, 0], [978, 0], [942, 50], [874, 96], [806, 150], [730, 200], [672, 244], [620, 306]], "#8aa3bb"),
    glow(P.ellipse(mx, my, r * 2.1, r * 2.1, 20), "#eef5fb"), glow(P.ellipse(mx, my, r * 1.5, r * 1.5, 20), "#eef5fb"),
    f(P.ellipse(mx, my, r, r, 20), "#fbfaf4"), [[-14, -10, 11, 8], [3, -19, 6, 4.4], [12, 6, 9, 7], [-6, 17, 8, 5], [21, -8, 5, 6]].map(([x, y, a, b]) => f(P.ellipse(mx + x, my + y, a, b, 14), "#eceee8")),
    // Shreds of cloud driven over the gap.
    wisp(520, 268, 170, 7), wisp(640, 214, 120, 5), wisp(866, 64, 130, 7), wisp(610, 172, 96, 5),
    // The upper cloud, black, with the name of the sheet on it.
    f([[0, 0], ...[...left].reverse(), [250, 352], [150, 362], [0, 372]], "#101a29"),
    f([[0, 0], [640, 0], [600, 46], [470, 96], [430, 150], [300, 176], [220, 226], [90, 236], [0, 262]], "#0b131f"),
    f([[0, 288], [60, 276], [130, 268], [176, 270], [140, 296], [70, 318], [0, 326]], "#1a283b"),
    P.pen(left, 3, { tint: "#eaf2f9", press: [0.3, 1] }),
    // The lower one, broken into bars, with its lit edge.
    f([...right.slice(0, -2), [664, 300], [760, 262], [880, 206], [1010, 176], [1120, 118], [1260, 92], [1400, 40], [1400, 0]], "#16212f"),
    f([[1180, 0], [1100, 60], [980, 104], [900, 156], [1040, 130], [1190, 70], [1400, 10], [1400, 0]], "#0f1826"),
    f([[1400, 150], [1270, 176], [1120, 206], [1230, 210], [1400, 200]], "#1a2738"),
    P.pen(right.slice(0, -1), 2.4, { tint: "#dbe7f1", press: [1, 0.3] }),
    many(times(26, () => P.diamond(rnd(1080, 1390), rnd(150, 262), 0.9)), "#c4d3e2"),
  );
}

// The North Sea, black, with a pale edge far out.
function sea() {
  const rnd = dice(23), bar = (x, y, w, h) => [[x, y], [x + w * 0.4, y - h], [x + w, y], [x + w * 0.5, y + h * 0.7]];
  return group(
    flat(box(0, 372, 420, HORIZON - 372), "#2c3f58"), flat([[0, 372], [150, 362], [270, 350], [350, 330], [350, 392], [180, 398], [0, 410]], "#1c2b40"),
    flat(box(0, HORIZON, 340, 180), "#15243a"), flat([[0, HORIZON - 0.6], [340, HORIZON - 0.6], [340, HORIZON + 2.4], [0, HORIZON + 2]], "#5d7690"),
    many(times(24, (i) => { const y = HORIZON + 10 + (i * i) / 13; return bar(rnd(0, 290), y, rnd(16, 44), 0.7 + (y - HORIZON) / 90); }), "#253a54"),
  );
}

// The harbour, and the way of light across it.
function water() {
  const rnd = dice(31), shore = [...SHORE].reverse(), bar = (x, y, w, h) => [[x, y], [x + w * 0.4, y - h], [x + w, y], [x + w * 0.5, y + h * 0.7]];
  const at = (n, x0, x1, y0, y1, w) => times(n, () => { const t = rnd(0, 1) ** 1.25, y = y0 + (y1 - y0) * t, s = 0.45 + t * 1.5; return bar(rnd(x0, x1), y, w * s * rnd(0.7, 1.4), 1.1 * s); });
  const whole = [[0, 566], [262, 566], ...SHORE.slice(1), [1400, 960], [0, 960]];
  return group(
    flat(whole, "#0f1c2e"), flat([[0, 566], ...SHORE.slice(0, 2), ...SHORE.slice(2), [1400, 676], [900, 660], [420, 652], [0, 640]], "#132338"),
    many(at(84, 0, 1360, 632, 940, 58), "#1b2e47"), many(at(34, 0, 1360, 632, 940, 46), "#263c57"),
    kept(group(flat(whole, "#5b7690"), many(at(44, 170, 590, 620, 950, 60), "#7f99b2"), many(at(74, 200, 580, 612, 950, 48), "#b1c5d7"), many(at(78, 270, 540, 612, 950, 38), "#eef5fa")), BAND),
  );
}

// "It descends so steeply over the harbour that part of the bank has fallen away" (Ch. 6).
// Beds of rock over a green bank, as the colour print of the 1890s shows them, and higher than they are.
function cliff() {
  const foot = (x) => { for (let i = 1; i < SHORE.length; i++) if (x <= SHORE[i][0]) { const [a, b] = [SHORE[i - 1], SHORE[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); } return 628; };
  const face = [...TOP, [1400, 640], ...[...SHORE].reverse()], edge = (v) => 262 + 62 * (1 - v) ** 1.6;
  // Buttresses and gullies in thick beds. A face that looks to the moon is pale, the next one is not.
  const beds = (tone, lit) => {
    const rnd = dice(44), rows = [0.02, 0.13, 0.22, 0.37, 0.46, 0.6, 0.74, 0.86, 1.02], cols = 12, high = (u) => topAt(Math.max(330, u)), y = (u, a) => high(u) + (foot(Math.max(262, u)) - high(u)) * a;
    const at = rows.map((v, r) => times(cols + 1, (c) => { const x0 = edge(Math.min(1, v)) - 3, x = x0 + ((704 + (r % 2) * 26 - r * 5 - x0) * (c + (c % cols ? (r % 2 ? 0.26 : -0.26) : 0))) / cols + (c % cols ? rnd(-4.6, 4.6) : 0); return [x, y(x, v + (r % (rows.length - 1) ? rnd(-0.011, 0.011) : 0))]; }));
    const pale = ["#a9b0b8", "#8f98a3"], deep = ["#5d6878", "#6f7a88", "#465366"], sets = {}, put = (t, p) => (sets[t] ||= []).push(p), pick = (l) => l[Math.floor(rnd(0, l.length - 0.01))], ledges = [];
    for (let r = 0; r < rows.length - 1; r++) for (let c = 0; c < cols; c++) {
      const [a, b, d, e] = [at[r][c], at[r][c + 1], at[r + 1][c + 1], at[r + 1][c]], face = (c + (r > 4 ? 1 : 0)) % 3 !== 1;
      if (rnd(0, 1) < 0.5) { put(pick(face ? pale : deep), [a, b, e]); put(pick(face ? [pale[1], deep[1]] : deep), [b, d, e]); } else { put(pick(face ? pale : [deep[1], deep[0]]), [a, b, d]); put(pick(face ? [pale[1], deep[1]] : deep), [a, d, e]); }
      if (r % 2 === 1 && rnd(0, 1) < 0.72) ledges.push([a, b, [b[0] - rnd(0, 6), b[1] + rnd(1, 3.4)], [a[0] + rnd(0, 6), a[1] + rnd(1, 3.4)]]);
    }
    return group(flat(face, tone(lit ? "#6f7a88" : "#4d5a6b")), Object.entries(sets).map(([t, p]) => many(p, tone(t, lit ? { "#a9b0b8": 1.5, "#8f98a3": 1.32, "#6f7a88": 1, "#5d6878": 0.74, "#465366": 0.5 }[t] : 1))), many(ledges, tone(lit ? "#c9ced3" : "#7d8896", lit ? 1.5 : 0.9)));
  };
  // Grass on the top, and the green slope between the churchyard and the roofs.
  const grass = (tone) => group(
    f([[322, 330], [344, 312], [392, 304], [470, 301], [560, 298], [660, 297], [780, 296], [900, 287], [1010, 280], [1120, 280], [1240, 288], [1400, 298], [1400, 470], [1130, 440], [960, 470], [820, 540], [720, 590], [668, 596], [650, 540], [622, 470], [600, 416], [560, 372], [500, 346], [430, 336], [372, 340]], tone("#5f7466")),
    f([[620, 330], [760, 322], [900, 330], [1060, 318], [1400, 330], [1400, 350], [1060, 344], [900, 356], [770, 350]], tone("#6f8474", 0.92)), f([[596, 372], [700, 366], [820, 384], [760, 398], [660, 392]], tone("#6f8474", 0.95)));
  return group(both(beds, 0.66, 0.5), both(grass, 0.68, 0.56));
}

module.exports = { BAND, SKY, HORIZON, TOP, SHORE, QUAY, topAt, night, day, both, sky, sea, water, cliff };
