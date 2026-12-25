// The people of Dracula, for all five sheets of the set.
//
//   person(who, { state, pose, x, y, scale, flip, light, from, fine, hold, ...points })
//     One person about 100 units high, the ground at y, looking right (flip: left). light is a name
//     in cast-light.js (moon, lamp, fire, day, snow, dim, sunset, none) and from is where on the
//     sheet it comes from: [-1, -0.7] is high on the left. hold is [far hand, near hand], names in
//     cast-things.js. Any point of a pose can be given anew: hands, feet, chest, hip.
//   roundel(who, { state, x, y, r, ... })   the head and shoulders in a circle.
//   lizard({ x, y, scale, turn })           the Count on the wall, head first, from behind.
//   sister(which, { x, y, ... })            the three women: "fair", "dark" or "darker".
//   beast(kind, { pose, ... })              wolf, bersicker, dog, terrier.
// The night of 11 August is in cast-night.js: minaBack, atTheSeat (Lucy and the shape), bat.
//   STATES[who]                             the names of the states.
//
// The Count has one profile in all his states, no light on his clothes, no shadow and no reflection.
// Red belongs to him and to what he has marked. What a comment does not give a chapter for is plain
// dress of the time, and the book does not tell it.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { head, fullFace } = require("./cast-head");
const B = require("./cast-body");
const { THINGS, typewriter, phonograph, wolf, dog, terrier } = require("./cast-things");
const { f, flat, line, dot, mix, lit, dim, add, unit, lightOf, black, TINT } = require("./cast-light");
const { group, times } = K;
const { strokes } = P;
const { RED, BLACK } = TINT;
const HEAD = 0.385;

const PALE = ["#ebe7e3", "#a4a7b3"], WAX = ["#efe3c4", "#b3a684"], FAIR = ["#e6bfa4", "#a37c6c"], TANNED = ["#cf9a74", "#8b5f48"], RUDDY = ["#d8a27e", "#94664f"], DARKER = ["#b98a68", "#77543f"];
const SUIT = { wear: "coat", w: [21, 15, 14.4], top: "#4a4d57", vest: "#5d5a58", hose: "#50525c", cuffs: "#efe9dc", tie: "#2b2e38", long: 0.12, shoe: "#17161a" };
const LADY = { woman: true, wear: "dress", w: [16.4, 10, 14], sleeves: "puff", collar: "#ece4d4" };
const NIGHTDRESS = { wear: "loose", w: [16.4, 12, 14], top: "#e4e6ea", sleeves: "full", cuff: "#ffffff", feet: "bare", collar: "#ffffff", hose: "bare" };
const FURS = { wear: "coat", long: 0.86, flare: 1.22, bulk: 1.3, vest: undefined, tie: undefined, cuffs: undefined, chain: undefined, fur: "#8f8071", boots: "#2a211c", hat: "fur" };

const WHO = {
  // A tall old man, clad in black from head to foot, without a single speck of colour (Ch. 2).
  count: {
    all: { face: "count", skin: PALE, pallor: true, hair: "#e9ebee", sheen: "#ffffff", style: "count", bushy: true, red: true, eyes: RED, lips: RED, teeth: true, gaunt: true, paw: true, nails: true, hole: true, wear: "coat", w: [21, 15, 14], top: BLACK, hose: BLACK, shoe: BLACK, long: 0.66, flare: 1.05, reach: 1.04, tall: 1.06 },
    castle: { beard: "moustache" }, // Ch. 2
    driver: { beard: "driver", beardTint: "#6b452b", hair: "#6b452b", sheen: "#a47a52", browTint: "#4a2f1e", hat: "driver", flare: 1.3 }, // Ch. 1
    box: { hair: "#6c737e", sheen: "#a9b2bd", beard: "moustache", gaunt: false, flush: "#b5493f" }, // hair and cheeks, Ch. 4
    gashed: { hair: "#6c737e", sheen: "#a9b2bd", beard: "moustache", gaunt: false, flush: "#b5493f", scar: "gash" }, // Ch. 4
    zoo: { hair: "#1a1a20", sheen: "#525a6b", beard: "pointed", grizzle: true, gloves: "#f4f1ea", nails: false }, // Ch. 11
    piccadilly: { hair: "#15151b", sheen: "#525a6b", beard: "pointed" }, // Ch. 13
    docks: { hair: "#15151b", sheen: "#525a6b", beard: "pointed", hat: "straw", scar: "old" }, // Ch. 24
    october: { hair: "#15151b", sheen: "#525a6b", beard: "pointed", scar: "old" }, // Ch. 21
    leap: { hair: "#15151b", sheen: "#525a6b", beard: "pointed", scar: "old", stands: B.POSES.leap, falling: true }, // Ch. 23
    november: { skin: WAX, hair: "#15151b", sheen: "#525a6b", beard: "pointed", scar: "old" }, // Ch. 27
    last: { skin: WAX, hair: "#15151b", sheen: "#525a6b", beard: "pointed", scar: "old", shut: true, teeth: false, gaunt: false }, // Ch. 27
  },
  // Quiet, business-like, dark brown hair, a strong youthful face (Ch. 17, 23).
  jonathan: {
    all: { ...SUIT, face: "young", skin: FAIR, hair: "#3a261b", sheen: "#8a5e40", style: "parted", top: "#76684f", vest: "#8c7c60", hose: "#6c5f49" },
    guest: {},
    climber: { wear: "shirt", top: "#e8e4d8", vest: undefined, feet: "bare", belt: "#2c1f18", rolled: true }, // without boots, Ch. 4. The rosary hangs over his bed since 12 May, Ch. 3
    shaving: { wear: "shirt", top: "#e8e4d8", vest: undefined, rolled: true, beads: true, shoe: "#1c1512" }, // the beads are round his neck on 8 May, Ch. 2
    london: { top: "#2d3038", vest: "#4a4b52", hose: "#3a3c45" },
    white: { top: "#2d3038", vest: "#4a4b52", hose: "#3a3c45", hair: "#eef0f2", sheen: "#ffffff", style: "shocked", hollow: true, browTint: "#cfd3d8" }, // Ch. 23
    hunter: { ...FURS, hat: undefined, top: "#4d443c", hose: "#3a3c45", hair: "#eef0f2", sheen: "#ffffff", style: "shocked", hollow: true, browTint: "#cfd3d8", grim: true }, // Ch. 26, 27
  },
  // Sweet-faced, dainty-looking (Ch. 17). The colour of her hair is not told.
  mina: {
    all: { ...LADY, face: "soft", skin: FAIR, hair: "#4a3022", sheen: "#95694a", style: "knot", top: "#3d6470", skirt: "#355863" },
    whitby: { shawl: "#8a5a44" }, // the heavy shawl, Ch. 8
    night: { shawl: "#8a5a44", feet: "bare", muddy: true, mud: true, lift: -6 }, // Ch. 8
    typist: {},
    scarred: { scar: "wafer" }, // Ch. 22
    furs: { ...FURS, w: [18, 14, 16], top: "#7a6a58", hose: "#3f3630", scar: "wafer", style: "knot" }, // Ch. 27
    free: { ...FURS, w: [18, 14, 16], top: "#7a6a58", hose: "#3f3630", style: "knot" }, // the stain has passed away, Ch. 27
  },
  lucy: {
    all: { ...LADY, face: "soft", skin: ["#efcdb6", "#b08a7c"], hair: "#d6a854", sheen: "#ffe6a4", style: "piled" },
    day: { top: "#f2efe6", skirt: "#f2efe6", sash: "#8fb0c8" }, // white lawn frock, Ch. 6
    night: { ...NIGHTDRESS, style: "ripples" }, // Ch. 8
    band: { ...NIGHTDRESS, style: "ripples", band: true, gaunt: true, skin: ["#ece2dc", "#a99aa0"] }, // velvet and diamond, Ch. 10
    grave: { ...NIGHTDRESS, style: "ripples", skin: PALE, hair: "#1d1a22", sheen: "#5b6377", red: true, eyes: RED, lips: RED, teeth: true, blood: true, feet: undefined, lift: 0, top: "#d9dee6" }, // dark among the graves, Ch. 16
  },
  // Middle height, strongly built, deep-chested; reddish hair that falls back, a square chin (Ch. 14).
  vanhelsing: {
    all: { ...SUIT, face: "professor", skin: RUDDY, hair: "#a4532c", sheen: "#e09358", style: "back", bushy: true, eyes: "#1c3a7a", grim: true, w: [25.4, 19.6, 17], top: "#2c2a30", vest: "#4e4038", hose: "#34333b", chain: true, long: 0.4, tall: 0.94 },
    bag: { hold: [null, "bag"] },
    crucifix: { hold: ["crucifix", null], stands: { ...B.POSES.reach } },
    furs: { ...FURS, w: [27, 23, 20], top: "#5a4c40", hat: undefined }, // Ch. 27
  },
  // Twenty-nine, a strong jaw, a good forehead, calm (Ch. 5).
  seward: {
    all: { ...SUIT, face: "strong", skin: ["#d9ab8c", "#91695a"], hair: "#241c1b", sheen: "#5f4c44", style: "short", sideburn: true, top: "#31403f", vest: "#c6bda8", hose: "#4b4f55", long: 0.42 },
    doctor: {},
    lancet: { hold: [null, "lancet"], wear: "shirt", top: "#e8e4d8", vest: "#31403f", rolled: true }, // Ch. 10
  },
  // Tall, handsome, curly-haired (Ch. 5).
  arthur: {
    all: { ...SUIT, face: "young", skin: FAIR, hair: "#a57a42", sheen: "#ecc686", style: "curls", top: "#5f4a36", vest: "#7f6a49", hose: "#69583f", tall: 1.07, w: [21.6, 15, 14.4] },
    lord: {},
    mourning: { top: "#1f2128", vest: "#2a2c34", hose: "#24262d" },
    whistle: { hold: ["whistle", null], hands: [[14.6, -88.6], [3, -43]] }, // Ch. 19
  },
  // A Texan, young and fresh, good-humoured (Ch. 5). No moustache and no hat are told.
  quincey: {
    all: { ...SUIT, face: "strong", skin: TANNED, hair: "#7b5230", sheen: "#c08e58", style: "back", smile: true, top: "#8a6a44", vest: "#3b3f4a", hose: "#5b5344", tie: "#d9cda9", boots: "#4a2d1c", long: 0.2, w: [23, 15.6, 14.4] },
    bowie: { hold: [null, "bowie"] },
    winchester: { hold: [null, "rifle"] },
    furs: { ...FURS, top: "#7a5c3e", hat: undefined },
  },
  // Fifty-nine, of great strength (Ch. 5).
  renfield: { all: { face: "bark", skin: ["#cfa98c", "#8a6857"], hair: "#8d8f92", sheen: "#d5d8da", style: "bristle", bushy: true, stubble: "#5a5450", creases: true, ...NIGHTDRESS, w: [24, 19, 17], sleeves: "full", lift: -21, eyes: "#0f0f12" }, window: {} },
  // Nearly a hundred, a face gnarled and twisted like the bark of an old tree (Ch. 6).
  swales: { all: { ...SUIT, face: "bark", skin: DARKER, hair: "#dcdcd8", sheen: "#ffffff", style: "bald", creases: true, bushy: true, top: "#2f3f55", vest: "#6d6452", hose: "#5a5346", tie: undefined, cuffs: undefined, stands: { ...B.POSES.bow, head: 14, hands: [[22, -44], [20, -42]] }, hold: [null, "stick"], tall: 0.92 }, bench: {} },
  // Dead at the wheel, his hands tied to a spoke with beads and a crucifix (Ch. 7).
  captain: { all: { ...SUIT, face: "strong", skin: ["#c9c4bf", "#7f8089"], hair: "#4b4440", sheen: "#8a827b", style: "short", beard: "full", vest: undefined, top: "#26334a", buttons: "#c9a75a", hose: "#2c3444", shut: true, hollow: true, cuffs: undefined, tie: undefined }, wheel: { hands: [[18, -64], [17, -62]], hold: [null, "beads"], hip: [0, -46], chest: [6, -77], head: 34 } },
  // Wild-eyed and haggard, in his flannels (Ch. 7).
  mate: { all: { wear: "shirt", w: [21, 15, 14.4], face: "young", skin: ["#d6b49c", "#8a6a5a"], hair: "#6c4a2c", sheen: "#b28654", style: "shocked", beard: "drooping", hollow: true, top: "#a9a08c", hose: "#a9a08c", feet: "bare" }, flannels: { pose: "walk", hands: [[-10, -60], [22, -78]] } },
  // A cheery-looking elderly woman, white under-garment, long double apron of coloured stuff (Ch. 1).
  landlady: { all: { ...LADY, face: "round", skin: FAIR, hair: "#8f8a86", sheen: "#c9c5c0", style: "kerchief", kerchief: "#e6dcc6", w: [20, 18, 19], sleeves: "full", top: "#ece6d8", skirt: "#ece6d8", apron: "#5e6f3c", stripe: "#e6b94f", smile: true, creases: true, tall: 0.92, full: 6 }, krone: { hold: [null, "beads"], hands: [[14, -54], [20, -58]] } },
  // Big hats, great baggy dirty-white trousers, white linen shirts, enormous heavy leather belts studded with brass nails, high boots, long black hair, heavy black moustaches (Ch. 1).
  slovak: { all: { wear: "shirt", baggy: true, w: [23, 17, 16], face: "strong", skin: DARKER, hair: "#14121a", sheen: "#4e4858", style: "long", beard: "drooping", hat: "slovak", top: "#cfc6b0", vest: "#8f7f66", hose: "#b9ae97", boots: "#2b1d15", sleeves: "full", studs: true }, staff: { hold: [null, "staff"], hands: [[6, -46], [19, -58]] }, sheepskin: { wear: "coat", top: "#a59473", fur: "#d3c6a4", long: 0.3, sleeves: undefined, vest: undefined, hold: [null, "staff"], hands: [[6, -46], [19, -58]] } }, // sheepskins, Ch. 4
  // Knives and pistols, and work to do (Ch. 4, 27).
  szgany: { all: { wear: "shirt", w: [22, 15, 14.4], face: "young", skin: DARKER, hair: "#17141b", sheen: "#574d5a", style: "curls", beard: "drooping", top: "#c8b892", vest: "#4c3a54", hose: "#3c3a34", boots: "#2a1b14", belt: "#7a4a2a", sleeves: "full" }, man: {}, knife: { hold: [null, "bowie"], pose: "strike" }, leader: { wear: "coat", top: "#3a4a3c", fur: "#8d7d66", long: 0.34, hat: "fur", hatTint: "#3f3a36", sleeves: undefined, vest: undefined, belt: "#8a5a30", hold: [null, "pistol"], hands: [[8, -46], [24, -70]] } },
  // Dishevelled hair, holding her hands over her heart as one distressed with running (Ch. 4).
  mother: { all: { ...LADY, face: "soft", skin: ["#d9b59c", "#8a6a5c"], hair: "#33261f", sheen: "#7a5f4d", style: "ripples", top: "#d8d0bf", skirt: "#59493f", apron: "#7a3f55", stripe: "#c9a86a", sleeves: "full", collar: undefined, grim: true, hollow: true, full: 3 }, gate: { hands: [[9.6, -70], [8, -68]], chest: [4, -80], elbows: [-1, -1] } },
};
const STATES = Object.fromEntries(Object.entries(WHO).map(([n, w]) => [n, Object.keys(w).filter((s) => s !== "all")]));

function look(who, state) {
  const w = WHO[who];
  if (!w) throw Error(`Nobody called ${who}. Choose from ${Object.keys(WHO).join(", ")}`);
  const name = state || STATES[who][0];
  if (!w[name]) throw Error(`${who} has no state ${name}. Choose from ${STATES[who].join(", ")}`);
  return { ...w.all, ...w[name] };
}
// A light falls from one side of the sheet, whichever way a person looks.
const local = (light, from, flip) => { const l = lightOf(light, from); return l && { ...l, from: [flip ? -l.from[0] : l.from[0], l.from[1]] }; };

const HOLD = { lamp: 0, candle: 0, kukri: -62, bowie: -58, lancet: -20, whistle: 10, crucifix: -90, stick: 82, staff: -88, shovel: 78, rifle: -64, pistol: -34, bag: 0, notebook: 0, beads: 0 };

function person(who, { state, pose, x = 0, y = 0, scale = 1, flip = false, turn = 0, light = "moon", from = [-1, -0.7], fine = true, hold, holdTurn, over = {}, behind, ...points } = {}) {
  const k = { ...look(who, state), ...over }, lies = pose === "lie", l = local(light, from, flip), pins = {};
  if (lies && l) l.from = [-l.from[1], l.from[0]];
  for (const n of ["hands", "chest", "hip", "head", "elbows", "knees"]) if (points[n] ?? k[n]) pins[n] = points[n] ?? k[n];
  for (const n of ["feet", "shut", "thumb", "turned"]) if (points[n]) pins[n === "turned" ? "turn" : n] = points[n];
  const j = B.skeleton(k, { ...(pose || k.pose ? { pose: pose || k.pose } : null), ...pins });
  const held = hold || k.hold || [], thing = (i) => held[i] && K.place(THINGS[held[i]](l), ...j.hands[i], { turn: holdTurn?.[i] ?? HOLD[held[i]] });
  if (held[0] || held[1]) j.shut = j.shut || [Boolean(held[0]), Boolean(held[1])];
  const skirted = k.wear === "dress" || k.wear === "loose", front = l ? l.from[0] > -0.1 : true;
  const face = K.place(head(k, { light: l, side: front ? "front" : "back", fine }), j.neck[0], j.neck[1] - 2.6, { scale: HEAD, turn: j.head });
  const body = k.falling ? leaping(j) : { coat: B.coat, shirt: B.shirt, dress: B.dress, loose: B.loose }[k.wear](k, j, l, fine);
  const art = [
    behind, k.cloak && B.cloak(k, j, l),
    thing(0), B.arm(k, j, 0, l, fine),
    skirted ? [k.feet === "bare" || k.lift < -3 ? [B.leg({ ...k, hose: "bare" }, j, 0, l), B.leg({ ...k, hose: "bare" }, j, 1, l)] : [B.foot(k, j, 0, l), B.foot(k, j, 1, l)]] : [B.leg(k, j, 0, l), B.leg(k, j, 1, l)],
    body, face, k.shawl && B.shawl(k, j, l), thing(1), B.arm(k, j, 1, l, fine),
    k.falling && [...[[14, -48], [18, -40], [12, -35], [21, -30], [15, -24], [23, -19], [13, -14], [19, -7]].map(([a, b], i) => dot(a, b, 1.8, i % 2 ? "#ffd772" : "#e3b34e", i % 3 ? 1.1 : 1.8)), ...[[10, -42, 20], [25, -36, -30], [9, -26, 50], [26, -12, 12]].map(([a, b, t]) => K.place(flat([[-3.4, -1.8], [3.4, -1.8], [3.4, 1.8], [-3.4, 1.8]], "#e9e4d3"), a, b, { turn: t }))],
  ];
  const stood = K.place(lies ? K.place(group(art), 52, -10, { turn: -90 }) : group(art), x, y, { scale: scale * (k.tall || 1), flip, turn });
  return k.hole ? black(stood) : stood;
}

// The leap of Ch. 23: the tails fly, and the knife has "just cut the cloth of his coat, making a wide gap".
function leaping({ on }) {
  return group(f([on(-0.06, -3), on(0.1, -9), on(0.4, -10), on(0.8, -9), on(1.05, -11), [-26, -64], [-46, -66], [-64, -57], [-52, -56], [-58, -46], [-42, -49], [-38, -40], [-22, -46], [-8, -43], on(1.08, 8), on(0.6, 9), on(0.2, 9), on(-0.04, 4)], BLACK), f([on(0.42, 9.4), on(0.56, -1), on(0.62, -3), on(0.66, 9.2)], "#8d9cb0"), f([on(0.48, 9.4), on(0.58, 0), on(0.62, 9.2)], "#e9e4d3"));
}

// Cuts a part along a round rim: everything outside r is taken away.
function within(part, r) {
  const rim = P.circle(0, 0, r, 28), n = rim.length, area = rim.reduce((s, p, i) => s + p[0] * rim[(i + 1) % n][1] - rim[(i + 1) % n][0] * p[1], 0) > 0 ? 1 : -1;
  const cut = (pts) => rim.reduce((poly, a, i) => {
    const b = rim[(i + 1) % n], d = (p) => ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) * area;
    return poly.flatMap((p, m) => { const q = poly[(m + 1) % poly.length], u = d(p), v = d(q), t = u / (u - v), x = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; return u >= 0 ? (v >= 0 ? [p] : [p, x]) : v >= 0 ? [x] : []; });
  }, pts);
  return { ...K.group(part), structures: K.group(part).structures.flatMap((t) => { if (t.points.every(([a, b]) => Math.hypot(a, b) < r - 0.6)) return [t]; const pts = cut(t.points); return pts.length > 2 ? [{ ...t, kind: t.kind === "pen" ? "facet" : t.kind, points: pts }] : []; }) };
}

// Head and shoulders in a circle, with its own ground and rim.
function roundel(who, { state, x = 0, y = 0, r = 22, flip = false, light = "moon", from = [-1, -0.7], ground = "#1a2331", rim = "#8d9cb0", over = {} } = {}) {
  const k = { ...look(who, state), ...over }, l = local(light, from, flip), front = !l || l.from[0] > -0.1, s = r / 31, ring = P.circle(0, 0, r, 28);
  const at = ([a, b]) => [a * s, b * s], bust = [[-8, 16], [-20, 19], [-31, 27], [-36, 44], [36, 44], [30, 26], [18, 18], [9, 16], [1, 21]].map(at), plane = (front ? [[9, 16], [18, 18], [30, 26], [36, 44], [6, 44], [2, 22]] : [[-8, 16], [-20, 19], [-31, 27], [-36, 44], [-14, 44], [-7, 24]]).map(at);
  const art = group(K.place(head(k, { light: l, side: front ? "front" : "back" }), -1.6 * s, 14 * s, { scale: s * 0.88 }), f(bust, k.hole ? BLACK : dim(k.top, l)), !k.hole && f(plane, lit(k.top, l)), !k.woman && k.tie && f([[1, 19], [9, 16], [10, 30], [4, 36]].map(at), front ? lit("#f0ece2", l) : dim("#f0ece2", l, 0.4)), k.tie && f([[5.4, 20], [8, 20], [8.6, 32], [6, 34]].map(at), k.tie));
  return K.place(group(f(P.circle(0, 0, r + 1.4, 28), rim), f(ring, ground), within(art, r - 0.3)), x, y, { flip });
}

// ---- the Count on the wall ----
// "face down with his cloak spreading out around him like great wings"; fingers and toes grasp the
// corners of the stones (Ch. 3). He is seen from outside, so there is the back of his head and no
// face: Jonathan "did not see the face". There is no shadow under him either (Ch. 18).
// 0, 0 is the middle of his back; he is about 170 units from the upper foot to the lower hand.
function lizard({ x = 0, y = 0, scale = 1, turn = 0, flip = false } = {}) {
  const grip = (hx, hy, a, s = 1) => K.place(group(f([[-3.6, -4], [3.6, -4], [4.6, 1], [3.4, 4.6], [-3.4, 4.6], [-4.6, 0.6]], "#cfd6df"), f([[-3.6, -4], [0.6, -4], [1, 4.6], [-3.4, 4.6], [-4.6, 0.6]], "#f7fafc"), [[-3.8, 3, -5.6, 8.4, -5, 12], [-1.4, 4, -1.9, 10, -1.6, 14], [1.2, 4, 1.7, 10, 1.6, 13.8], [3.4, 3, 5.2, 8, 4.8, 11.6]].map(([a0, b0, a1, b1, a2, b2]) => group(line([[a0, b0], [a1, b1], [a2, b2]], 2.5, "#f7fafc", [1, 0.7]), line([[a2, b2 - 0.6], [a2, b2 + 2.6]], 1, "#d9cfa8", [0.9, 0.2]))), line([[4 * s, -1], [8.4 * s, 2], [9.4 * s, 5.4]], 2.4, "#e4e9ef", [1, 0.6])), hx, hy, { turn: a });
  // Two wings of cloth, each with its ribs: a straight leading edge, and hollows between the points behind.
  const hollow = (a, b, deep) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return times(5, (i) => { const t = (i + 1) / 6, q = 4 * t * (1 - t) * deep, c = Math.hypot(m[0], m[1] - 10) || 1; return [a[0] + (b[0] - a[0]) * t - (m[0] / c) * q, a[1] + (b[1] - a[1]) * t - ((m[1] - 10) / c) * q]; }); };
  const wing = (tips) => tips.flatMap((p, i) => (i < tips.length - 1 ? [p, ...hollow(p, tips[i + 1], p[2])] : [p]).map((q) => [q[0], q[1]]));
  const left = [[-7, 27], [-22, 29], [-44, 23], ...wing([[-72, 8, 13], [-61, -31, 12], [-36, -52, 9], [-11, -36]]), [-4, -26]], right = [[7, 27], [24, 27], [48, 15], ...wing([[77, -8, 13], [59, -45, 12], [31, -60, 9], [11, -36]]), [4, -26]];
  return black(K.place(group(
    // Legs drawn up like a lizard's, and the toes on the edges of the stones.
    f(P.limb([[-6, -28], [-13, -46], [-33, -52], [-30, -70]], [13, 11, 8.6, 6]), BLACK), f(P.limb([[6, -28], [11, -50], [19, -62], [16, -84]], [13, 11, 8, 6]), BLACK), f([[-33, -66], [-27, -67], [-24.6, -74], [-29, -83], [-39, -90], [-41, -86], [-36, -76]], BLACK), f([[13, -80], [19, -81], [22, -88], [20, -97], [12, -106], [9, -103], [11, -92]], BLACK),
    // Arms: one reaches down, the other feels for its hold.
    f(P.limb([[-9, 20], [-24, 30], [-29, 43], [-23, 58]], [12, 10, 8, 6.4]), BLACK), f(P.limb([[9, 20], [27, 24], [36, 32], [41, 44]], [12, 10, 8, 6.4]), BLACK),
    grip(-22, 62, -4, 1), grip(42.4, 48, -16, -1),
    f(left, BLACK), f(right, BLACK), f([[-12, 24], [-6, 30], [6, 30], [12, 24], [13, -20], [8, -44], [-8, -44], [-13, -20]], BLACK),
    // The back of the head, upside down: pale pointed ears, and the long white hair hanging from it.
    f([[-9, 38], [-17, 50], [-11.4, 49], [-7, 44]], "#c3ccd8"), f([[9, 38], [17, 50], [11.4, 49], [7, 44]], "#e9eef3"),
    f([[-7, 24], [-11, 31], [-12, 42], [-10.6, 51], [-11.6, 60], [-7.4, 55.6], [-5.4, 65], [-2, 57.6], [1.4, 68], [4, 57], [8, 63], [9, 54], [12.4, 57], [11.6, 47], [12, 38], [10.4, 30], [7, 24], [0, 21.6]], "#bcc6d2"), f([[-7, 24], [-11, 31], [-12, 42], [-10.6, 51], [-11.6, 60], [-7.4, 55.6], [-5.4, 65], [-2, 57.6], [0, 62], [0.6, 44], [-1.4, 30], [-1, 21.8]], "#f7fafc"),
    line([[-4, 25], [-7, 36], [-6.4, 52]], 1.1, "#a5b2c1"), line([[2.4, 24], [4.4, 36], [2.6, 56]], 1.2, "#8f9dae"), line([[6, 26], [8.6, 37], [7.6, 54]], 1.1, "#8f9dae"),
  ), x, y, { scale, turn, flip }));
}

// ---- the three women ----
// Ladies by their dress and manner (Ch. 3). Van Helsing finds them in old tombs, so the dress is an
// old one: laced bodice, wide linen sleeves, a standing collar, a skirt that lies on the floor.
const GOWN = {
  fair: { hair: "#c79a4a", sheen: "#ffe9a8", eyes: "#3f7fd0", silk: "#8fa3bd", trim: "#e7d9a6", browTint: "#8a6428" },
  dark: { hair: "#15131a", sheen: "#4c5468", eyes: "#0d0a0d", silk: "#51416a", trim: "#b9b2c9" },
  darker: { hair: "#17151d", sheen: "#59617a", eyes: "#0d0a0d", silk: "#2c5159", trim: "#a9c2c4" },
};
function sister(which = "fair", { x = 0, y = 0, scale = 1, flip = false, light = "moon", from = [-1, -0.7], train = 14, linen = "#e9ebef" } = {}) {
  const g = GOWN[which], l = local(light, from, flip), s = l ? (l.from[0] > 0 ? 1 : -1) : -1, on = (t, m) => lit(t, l, m), off = (t, m) => dim(t, l, m), k = { ...g, face: which === "fair" ? "soft" : "eagle", woman: true, skin: ["#eae7e8", "#9298a8"], pallor: true, lips: "#8e3442", loose: true, style: "fall" };
  const m = (pts) => pts.map(([a, b]) => [a * s, b]);
  if (which === "fair") { // She faces the reader and looks.
    const skirt = [[-6.4, -57], [-11, -50], [-16, -34], [-21, -14], [-27, 0], [27, 0], [21, -14], [16, -34], [11, -50], [6.4, -57]];
    return K.place(group(
      f([[-7, -80], [-14, -87], [-17, -95], [-13.4, -102], [-6.6, -104.6], [0, -105.4], [6.6, -104.6], [13.4, -102], [17, -95], [14, -87], [7, -80]], off(linen, 0.6)), strokes([-60, -36, -12, 12, 36, 60].map((a) => { const r = (a * Math.PI) / 180; return [[Math.sin(r) * 7, -84 - Math.cos(r) * 7], [Math.sin(r) * 16, -86 - Math.cos(r) * 16.6]]; }), 0.7, on(linen)),
      f(skirt, off(g.silk)), f(m([[6.4, -57], [11, -50], [16, -34], [21, -14], [27, 0], [12, 0], [9, -20], [5, -44], [3, -57]]), on(g.silk)), line([[-2, -52], [-5, -26], [-8, -1]], 1.2, off(g.silk, 1.4)), line([[2, -52], [3, -26], [2, -1]], 1.2, off(g.silk, 1.4)), line(m([[7, -48], [12, -24], [17, -1]]), 1.1, off(g.silk, 0.6)), line([[-26, -3], [0, -2.4], [26, -3]], 1.7, on(g.trim), [1, 1]),
      f([[-9.6, -80], [-6.6, -58], [0, -50], [6.6, -58], [9.6, -80], [0, -76]], off(g.silk, 1.15)), f(m([[9.6, -80], [6.6, -58], [0, -50], [1.6, -64], [3, -77]]), on(g.silk)), strokes(times(5, (i) => [[-3 + i * 0.4, -74 + i * 4.4], [3 - i * 0.4, -74 + i * 4.4]]), 0.9, on(g.trim)),
      [-1, 1].map((e) => { const b = e * s > 0, c = b ? on(linen) : off(linen, 0.75), q = ([a, t]) => [a * e, t]; return group(f([[7.6, -81], [14.6, -79], [18.4, -70], [17.6, -60], [10, -53.4], [4, -52], [5, -57.4], [9.6, -63], [8.4, -72]].map(q), c), strokes([[[12.4, -77], [14, -68], [11, -60]].map(q), [[16, -72], [15, -63]].map(q)], 0.9, off(linen, b ? 0.5 : 1)), line([[5, -57], [4, -52]].map(q), 1.6, on(g.trim), [1, 1])); }),
      f([[-5, -56], [5, -56], [5.4, -52], [1, -49], [-1, -49], [-5.4, -52]], off(k.skin[0], 0.6)), f(m([[5, -56], [5.4, -52], [1, -49], [-3, -50], [0, -55]]), on(k.skin[0])), strokes([[[-3, -53], [3.6, -51.6]], [[-2.4, -51.4], [3, -50.2]]], 0.5, off(k.skin[1], 0.8)),
      K.place(fullFace(k, { light: l, from: s }), 0, -84.4, { scale: 0.37 }),
    ), x, y, { scale, flip });
  }
  const front = s > 0, tail = -16 - train;
  return K.place(group(
    f([[-5, -82], [-13, -88], [-15.6, -98], [-9, -103], [-1, -96], [3, -84]], front ? off(linen, 0.6) : on(linen)), strokes([[[-5, -84], [-14, -92]], [[-4, -86], [-12, -99]], [[-2, -87], [-7, -101]]], 0.7, front ? on(linen) : off(linen, 0.6)),
    f([[-4.8, -58], [-9.6, -48], [-13, -30], [-18, -12], [tail, 0], [18, 0], [14, -14], [10, -34], [6.8, -50], [5, -58]], off(g.silk)), f(front ? [[5, -58], [6.8, -50], [10, -34], [14, -14], [18, 0], [7, 0], [5, -20], [2.4, -46], [1.6, -57]] : [[-4.8, -58], [-9.6, -48], [-13, -30], [-18, -12], [tail, 0], [-10, 0], [-8, -16], [-5, -36], [-2, -57]], on(g.silk)), line([[0, -54], [-1, -28], [-3, -1]], 1.2, off(g.silk, front ? 1.4 : 0.7)), line([[tail + 3, -2], [-10, -3], [17, -2.4]], 1.7, on(g.trim), [0.6, 1]),
    f([[-4.6, -82], [-7.4, -74], [-5.4, -60], [-3, -55], [3.6, -52], [5.6, -60], [8.4, -70], [5.6, -80], [2, -83]], off(g.silk, 1.15)), f(front ? [[5.6, -80], [8.4, -70], [5.6, -60], [3.6, -52], [2.6, -62], [4, -74]] : [[-4.6, -82], [-7.4, -74], [-5.4, -60], [-3, -55], [-2, -64], [-3, -76]], on(g.silk)), strokes(times(4, (i) => [[3.4, -75 + i * 5], [7.4 - i * 0.5, -74 + i * 5]]), 0.9, on(g.trim)),
    K.place(head(k, { light: l, side: front ? "front" : "back" }), 0.6, -85.6, { scale: 0.37 }),
    f([[-4, -80], [3, -79.6], [5, -70], [7.6, -62], [13, -57.6], [11.6, -53], [4, -52.6], [-4, -58], [-7, -68]], front ? off(linen, 0.8) : on(linen)), front ? f([[3, -79.6], [5, -70], [7.6, -62], [13, -57.6], [12.6, -55.6], [5, -59], [1, -68]], on(linen)) : f([[13, -57.6], [11.6, -53], [4, -52.6], [-4, -58], [2, -59]], off(linen, 0.7)), strokes([[[-1, -76], [-1, -66], [4, -58]], [[-4, -70], [-2, -62]]], 0.9, off(linen, 1)), line([[13, -57.8], [11.6, -52.8]], 1.6, on(g.trim), [1, 1]),
    f([[12, -56.6], [16, -55.4], [18.4, -52], [15.6, -50.6], [12, -53]], on(k.skin[0])), line([[13, -54], [17, -52]], 0.5, off(k.skin[1], 0.8)),
  ), x, y, { scale, flip });
}

const BEASTS = { wolf: (o) => wolf(o), bersicker: (o) => wolf({ ...o, kind: "gaunt" }), dog: (o) => dog(o.l), terrier: (o) => terrier(o.l) };
const beast = (kind, { x = 0, y = 0, scale = 1, flip = false, light = "moon", from = [-1, -0.7], pose, turn = 0 } = {}) => K.place(BEASTS[kind]({ l: local(light, from, flip), pose }), x, y, { scale, flip, turn });

module.exports = { person, roundel, lizard, sister, beast, typewriter, phonograph, look, STATES, WHO, TINT, THINGS, add, unit, mix };
