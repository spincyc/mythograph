// The cast of The War of the Worlds, the same on all five sheets. Whoever a reader should know again is here: their
// build, clothes and states, with the page beside each trait (unit and paragraph of the text). What the book does not
// say is marked "open": it was chosen once, here, and is never a caption.
//
//   const C = require("./cast");
//   C.person("narrator", { state: "river", pose: "sink", at: [170, 820], scale: 1.7, turn: 40, air: "noon" })   // a part
//   C.fighter({ at: [270, 728], scale: 5, turn: 24, air: "noon", pose: { … } })                                  // cast-machines.js
//   C.handler(…), C.martian(…), C.thunderChild(…)
//   C.crowd([{ who: "anyone", seed: 3, x: 0, z: 0, pose: "rail" }, …], { at, scale, turn, air })                // many people as one drawing
//
// air is the light of the scene: noon, gold, fire, moon, dawn, lamp. scale is units of the sheet to a foot for machines and
// ships, and to a hundredth of a grown person for people: at 1 a person is 100 high.
//
// Also: air "haze" and "far" for what is a long way off, "sea" and "river" for what stands under water (print the same thing twice,
// with clip for the part above and the part below the line). Machines, Martian and ship give .on([x, y, z]), the place on the sheet of a
// point of theirs, and .marks, the points worth asking for. The hood is dark inside, and nothing is ever painted on it: when
// polished brass mirrors something that looks like a face, give that one { stuff: { brass: matte } }.
// Weight: a machine 500 units high takes 60 KB in full and 30 with { ...LEAN }, and nobody sees the difference at rest.
// People: { pose, reach: [right, left] } puts a hand on a thing of the scene, { grip } says how it holds, { own: { close: true } }
// gives eyes, lids and fingers to somebody who is seen from near by (a head of 40 units and more). In a crowd nobody has dots for eyes:
// brow, nose and cheek take the light. Smoke, steam and clouds: S.plume in sculpt.js.
// Every solid is cut at the edge of the sheet, 1400 by 960.
"use strict";

const K = require("../../kit/shapes");
const S = require("./sculpt");
const M = require("./cast-machines");
const { ram } = require("./cast-ship");
const P = require("./cast-people");
const { mix, metal, matte, flat, light, solid } = S;
const { times, dice } = K;

// ---- the people ----
const LOOKS = {
  // A writer, slender (u0025 ¶60). Open: age, beard, height; here about thirty-five, clean-shaven, brown-black hair, a long back.
  narrator: { build: [0.94, 0.86], hair: "hair", skin: "skin", jacket: true, top: "slate", legs: "grey", shirt: "linen", collar: "linen", burst: true, states: {
    lane: {}, // No hat, and the collar has burst from its stud (u0008 ¶6). Friday night to Sunday.
    river: { hair: "dark", forelock: true, wet: true }, // In the Thames in the clothes he put on dry that morning (u0012 ¶3, u0013 ¶53).
    scalded: { jacket: false, top: "drill", burst: false, collar: null, legs: "grey", barefoot: true, skin: "burnt", hands: "burnt", forelock: true }, // Wet trousers and socks (u0014 ¶9). He is given a shirt here: everybody is dressed.
    halliford: { jacket: false, top: "flannel", burst: false, collar: null, hat: "slouch", hatTint: "brown", skin: "burnt", rolled: true, barefoot: true }, // Somebody's hat and a flannel shirt (u0019 ¶9).
    sheen: { jacket: false, top: "flannel", burst: false, collar: null, rolled: true, wild: true, soot: true },
    london: { jacket: false, top: "flannel", burst: false, collar: null, hair: "greyhair", wild: true, beard: true, hat: null }, // Grey after the house (u0025 ¶21), boots again (u0022 ¶25).
  } },
  // Sweet and anxious (u0008 ¶34), very white (u0011 ¶4). Open: all else; here fair-brown hair and a plain blue-grey dress.
  wife: { woman: true, build: [0.93, 0.86], hair: "brownhair", style: "bun", skin: "pale", top: "blueprint", skirt: true, puff: true, collar: "linen", belt: "slate", states: { home: {}, end: { top: "slate", skirt: "slate", face: "linen" } } },
  // Like the narrator, but younger and broader: a medical student (u0015 ¶3) and an expert boxer (u0017 ¶12).
  brother: { build: [1.12, 1.02], hair: "hair", skin: "skin", jacket: true, top: "navy", legs: "tweed", shirt: "linen", collar: "linen", states: { town: { tie: "black", hat: "boater", band: "navy" }, road: { burst: true, open: 0.42, forelock: true, marks: true } } }, // Cut mouth, bruised jaw, bloody knuckles, red marks of a whip over face and hands (u0017 ¶22, ¶79).
  // Dark and slender, with whip and reins, and the revolver (u0017 ¶11, ¶15, ¶21). Open: her clothes; here dark plum and a small hat.
  "miss-elphinstone": { woman: true, build: [0.9, 0.82], hair: "hair", style: "knot", skin: "skin", top: "plum", skirt: true, puff: true, collar: "linen", belt: "black", hat: "small", hatTint: "straw", band: "black", states: { road: {} } },
  // Short, and in white (u0017 ¶11).
  "mrs-elphinstone": { woman: true, tall: 0.88, build: [1, 1], hair: "brownhair", style: "bun", skin: "pale", top: "white", skirt: true, puff: true, collar: "white", belt: "blueprint", hat: "wide", hatTint: "straw", band: "white", states: { road: {} } },
  // Shirt sleeves black with soot, clean-shaven (u0014 ¶10); a weak fair face, a chin that falls back, crisp curls almost flaxen on a low forehead, large pale staring eyes (¶15).
  curate: { build: [0.96, 0.96], hair: "flaxen", curls: true, chin: -0.7, wide: 1.35, skin: "pale", top: "linen", legs: "black", collar: "white", states: { hill: { top: "drill", hands: "sooty" }, house: { top: "slate", collar: "white", cuff: "white", hands: "burnt" } } }, // A scalded hand (u0019 ¶6). Collar and cuffs are the last of him to be seen (¶41).
  // A driver of the Horse Artillery (u0013 ¶4). His coat is open and he has no hat (u0012 ¶20); his face is black and drawn (¶35).
  artilleryman: { build: [1.02, 0.92], hair: "dark", wild: true, moustache: false, skin: "burnt", soot: true, jacket: true, open: 0.5, top: "serge", legs: "serge", shirt: "drill", states: { driver: {}, putney: { top: "slime", legs: "clay", shirt: "clay", forelock: true, soot: true, marks: true, hold: { right: "cutlass" } } } }, // Slime of ditches, clay and coal, black hair over the eyes, a red cut across the lower face, a cutlass (u0025 ¶7–8).
  // Others who are named by what they do.
  boatman: { build: [1.12, 1.08], hair: "brownhair", beard: true, skin: "burnt", top: "jersey", legs: "navy", hat: "cap", hatTint: "navy", states: { ferry: {} } }, // "A man in a blue jersey" (u0013 ¶48).
  gunner: { build: [1.04, 0.95], hair: "hair", moustache: true, skin: "burnt", jacket: true, open: 0.05, top: "navy", legs: "navy", collar: "navy", hat: "pillbox", hatTint: "navy", states: { battery: {} } },
  captain: { build: [1.16, 1.2], hair: "greyhair", beard: true, skin: "burnt", jacket: true, open: 0.12, top: "navy", legs: "navy", collar: "linen", hat: "peaked", hatTint: "navy", states: { bridge: {} } }, // He counts them: "Two!" (u0018 ¶32). Open: how he looks.
  grenadier: { build: [1.05, 0.95], hair: "hair", moustache: true, skin: "burnt", jacket: true, open: 0.05, top: "white", legs: "navy", collar: "white", belt: "white", hat: "pillbox", hatTint: "navy", states: { patrol: {} } }, // "Grenadiers in white" (u0013 ¶39).
};
// Somebody out of the crowd: "men in golf and boating costumes, wives prettily dressed, river-side loafers, children" (u0013 ¶38).
function anyone(seed, kind) {
  const r = dice(seed * 7 + 3), pick = (...all) => all[Math.floor(r(0, all.length - 0.001))], what = kind || (r() < 0.52 ? "man" : r() < 0.84 ? "woman" : "child"), hair = pick("hair", "hair", "brownhair", "fair", "greyhair");
  if (what === "man") { const jacket = r() < 0.8; return { build: [r(0.92, 1.16), r(0.88, 1.2)], tall: r(0.95, 1.05), hair, skin: pick("skin", "burnt", "pale"), jacket, open: r(0.05, 0.4), top: jacket ? pick("black", "slate", "tweed", "brown", "navy", "drill", "olive", "grey") : pick("linen", "flannel", "drill"), legs: pick("grey", "black", "tweed", "drill", "brown"), shirt: pick("linen", "white"), collar: pick("linen", null), tie: jacket && pick("black", "navy", null), hat: pick("bowler", "bowler", "boater", "cap", "cap", "topper", null, "slouch"), hatTint: pick("black", "brown", "tweed"), moustache: r() < 0.5, beard: r() < 0.22 }; }
  if (what === "woman") { const top = pick("plum", "white", "blueprint", "sage", "brown", "black", "rose", "slate"); return { woman: true, build: [r(0.9, 1.08), r(0.84, 1.14)], tall: r(0.88, 0.98), hair, style: pick("bun", "knot"), skin: pick("pale", "skin"), top, skirt: pick(top, "slate", "black", "linen"), puff: r() < 0.7, collar: pick("white", null), belt: pick("black", null), hat: pick("wide", "wide", "small", "boater", "bonnet"), hatTint: pick("straw", "straw", "black"), band: pick("white", "blueprint", "plum"), shawl: r() < 0.16 && pick("slate", "brown") }; }
  return { woman: r() < 0.5, tall: r(0.56, 0.74), head: 1.22, build: [0.92, 0.98], hair, style: "long", skin: "pale", top: pick("white", "drill", "blueprint", "sage"), skirt: "short", hat: pick("boater", "cap", "bonnet"), hatTint: "straw", collar: "white", legs: "black" };
}
const look = (who, { state, seed, kind, ...own } = {}) => {
  if (who === "anyone") return { ...anyone(seed ?? 1, kind), ...own };
  const base = LOOKS[who]; if (!base) throw Error(`Nobody in the cast is called ${who}: ${Object.keys(LOOKS).join(", ")}`);
  const { states, ...rest } = base, name = state || Object.keys(states)[0]; if (!states[name]) throw Error(`${who} has the states ${Object.keys(states).join(", ")}, not ${name}`);
  return { ...rest, ...states[name], ...own };
};
// Whip marks, bruises and cuts, as thin lines on the skin: one across the face, one at the mouth. They turn with the head.
const wounds = (s, k) => { if (!k.marks || !k.fine) return; const { head, look: way } = s.marks, on = (p) => S.add(head, S.turning(way)(p)); for (const line of [[[2.6, 3.4, -4.5], [5.3, 1.2, -2.9], [6.5, -1.6, -0.6], [5.4, -3.6, 1.8]], [[5.1, -3.5, -1.8], [5.6, -4.2, -1], [5.2, -4.9, -0.9]]]) s.tube(line.map(on), line.length > 3 ? [0.14, 0.42, 0.4, 0.12] : [0.1, 0.24, 0.1], "scar", { round: 6 }); };

// One solid of somebody, not yet printed: x and z place it on the ground, turn is the way they look.
function body(who, { state, pose = "stand", x = 0, y = 0, z = 0, turn = 0, seed, kind, fine, hold, own, reach, ...more } = {}) {
  const k = { ...look(who, { state, seed, kind, ...own }), fine }, p = typeof pose === "string" ? { pose, ...more } : { ...pose, ...more }, back = S.turning({ yaw: -turn });
  // reach: [right, left], points of the scene (of a crowd), or for one person alone [forward, up, right] from the feet, that the hands go to: a rail, a sleeve, a child's hand. Leave one null to keep the pose.
  if (reach) p.hands = reach.map((q, i) => (q ? back(S.sub(q, [x, y, z])).map((v) => v / (k.tall || 1)) : (p.hands || P.POSES[p.pose || "stand"].hands)[i]));
  const s = P.person(k, { ...p, hold: hold || p.hold || k.hold });
  wounds(s, k); const out = solid(); out.put(s, { turn: { yaw: turn }, at: [x, y, z], scale: k.tall || 1 }); out.marks = s.marks; return out;
}
const print = (s, { at, scale = 1, turn = 0, air = "noon", depth = 900, eye = 60, tones, wet, fade, much, stuff, light: own, ...more }) => S.print(s, { at, scale, turn, depth, eye, light: light(air, own), stuff: { ...P.wardrobe(air, { tones: tones || (scale > 1.2 ? 5 : 3), wet, fade, much }), ...stuff }, fine: scale < 0.5 ? 3 : 2, off: scale < 0.5 ? 0.16 : 0.24, least: scale < 0.5 ? 0.7 : 1.6, ...more });
const person = (who, { at, scale = 1, turn = 0, air, tones, fade, much, clip, glints, light: own, depth, eye, off, least, wet, ...rest }) => print(body(who, { fine: scale > 0.9, ...rest }), { at, scale, turn, air, tones, fade, much, clip, glints, light: own, depth, eye, wet: wet ?? (look(who, rest).wet ? 0.45 : 0), ...(off && { off }), ...(least && { least }) });
// Many people as one drawing: they stand before and behind each other, and share their colours.
const crowd = (list, options) => { const all = solid(); for (const { who = "anyone", ...o } of list) all.put(body(who, o)); return print(all, options); };

// ---- metal, hide and iron in the light of a scene ----
// "White metal takes the colour of whatever burns near it": sky, land and flame are the three colours it shows.
const METAL = {
  noon: { steel: ["#28303a", "#4b5964", "#7b8b95", "#aebcc1", "#dbe3e0", "#fbfcf5"], brass: ["#241a14", "#4d3a29", "#806746", "#ab906a", "#d9c8a5", "#fbf4e0"], hide: ["#2c2420", "#4b3f36", "#6e5f52", "#93826f", "#c9bda8"] },
  gold: { steel: ["#1f1a1b", "#40352f", "#6f5b49", "#a68961", "#ddbd80", "#fff0c6"], brass: ["#1a1210", "#3b2a1f", "#684c2f", "#9b7440", "#d3a45a", "#ffe3a0"], hide: ["#211817", "#3d2f29", "#65503f", "#977853", "#d2ab74"] },
  haze: { steel: ["#7d6a53", "#937d60", "#ab936f", "#c3aa80", "#dcc496", "#f4e0b2"], brass: ["#75604a", "#8a7254", "#a48960", "#bd9f6d", "#d8ba83", "#f0d8a2"], hide: ["#75604a", "#8a7254", "#a48960", "#bd9f6d", "#d8ba83"] },
  far: { steel: ["#8d9ea6", "#9fafb5", "#b3c1c4", "#c5d1d1", "#d9e0dd", "#eef1ea"], brass: ["#8f9890", "#a2a798", "#b6b7a5", "#c8c6b2", "#dbd8c6", "#eeeadb"], hide: ["#8f9890", "#a2a798", "#b6b7a5", "#c8c6b2", "#dbd8c6"] },
  sea: { steel: ["#17312f", "#234744", "#33605a", "#4b7f72", "#74a48c", "#aecfa8"], brass: ["#1b2f28", "#2c4738", "#45644a", "#668660", "#90aa79", "#bfce98"], hide: ["#1b2f28", "#2c4738", "#45644a", "#668660", "#90aa79"] },
  river: { steel: ["#2d4139", "#425a4c", "#5d7761", "#7f967a", "#a9b893", "#d4d9b2"], brass: ["#2d3a2c", "#465339", "#64704a", "#868d5e", "#aaac78", "#ced09b"], hide: ["#2d3a2c", "#465339", "#64704a", "#868d5e", "#aaac78"] },
  moon: { steel: ["#10151d", "#232e3b", "#435364", "#73869a", "#adbfcf", "#eaf2f6"], brass: ["#120f12", "#2a2628", "#4d484a", "#7b7775", "#aeb0ae", "#e3e7e6"], hide: ["#14121a", "#272733", "#454654", "#6f7382", "#a5afbc"] },
  fire: { steel: ["#1b1214", "#402420", "#7b3f29", "#bf6a35", "#f0a353", "#ffe6ac"], brass: ["#190f0f", "#3f2119", "#743a21", "#b2602b", "#ea9440", "#ffd98f"], hide: ["#1c1213", "#3b231f", "#6a3e2c", "#a5663c", "#e09a56"] },
  dawn: { steel: ["#2b2c3a", "#54505c", "#8a7a7c", "#c0a69a", "#ecd0b4", "#fff5de"], brass: ["#2b2027", "#573f3c", "#8d6750", "#c39468", "#edc68e", "#fff0ca"], hide: ["#2b2228", "#4f4041", "#7c675f", "#ae9480", "#e3cbad"] },
};
// plain: fewer tones, for a machine that is one of many or stands in a full sheet. It halves the weight.
const stuffs = (air, plain) => {
  const t = METAL[air] || METAL.noon, [d, ...s] = t.steel;
  return {
    steel: plain ? metal([t.steel[0], mix(t.steel[1], t.steel[2], 0.35), mix(t.steel[2], t.steel[3], 0.55), t.steel[4], t.steel[5]], { cuts: [0.2, 0.44, 0.64, 0.94] }) : metal(t.steel, { cuts: [0.14, 0.34, 0.5, 0.68, 0.92] }), belly: plain ? metal([d, mix(d, s[0], 0.6), s[1]], { cuts: [0.3, 0.62] }) : metal([mix(d, "#000000", 0.3), d, s[0], s[1], s[2]], { cuts: [0.2, 0.42, 0.62, 0.95] }), white: matte([s[0], s[1], s[3], s[4]], { cuts: [0.34, 0.56, 0.86] }), brass: metal(t.brass, { cuts: [0.14, 0.34, 0.5, 0.7, 0.95] }),
    rope: plain ? metal([d, s[2], s[4]], { cuts: [0.34, 0.8] }) : metal([d, s[0], s[2], s[4]], { cuts: [0.2, 0.5, 0.8] }), void: flat(mix(d, "#050507", air === "haze" || air === "far" ? 0.25 : 0.75)), inside: flat(s[0]), black: metal([mix(d, "#000000", 0.6), mix(d, "#000000", 0.35), s[0], s[2]], { cuts: [0.3, 0.6, 0.95] }),
    spark: matte(["#123a22", "#3d9b55", "#b9f5a4"], { cuts: [0.3, 0.7] }), glass: metal([mix(d, "#0b2a22", 0.6), "#24483f", "#4f7d70", "#b8d8c6"], { cuts: [0.25, 0.55, 0.9] }),
    hide: matte(t.hide, { cuts: [0.32, 0.52, 0.74, 0.96], shine: 0.5 }), arm: matte(t.hide.slice(1), { cuts: [0.34, 0.6, 0.9], shine: 0.3 }), lid: matte(t.hide.slice(0, 3), { cuts: [0.45, 0.8] }), eye: matte(["#08080a", "#17171c", "#3d3c44"], { cuts: [0.7, 1.05], shine: 0.6 }), gleam: flat("#eef3ea"), pane: flat(mix(d, "#1c3a33", 0.5)),
  };
};
const IRON = { gold: ["#0f0c0e", "#1d1719", "#362a27", "#6f5239", "#bd8d52", "#f5cf86"], noon: ["#14161a", "#262a30", "#3f454d", "#646c74", "#99a0a3", "#d6d8d2"], sea: ["#081415", "#0c1e20", "#1a3836", "#36614f", "#5a8568", "#8fb286"], fire: ["#120c0d", "#26161a", "#4a2720", "#8f4a29", "#e08a3f", "#ffd68c"] };
const hullStuffs = (air) => { const t = IRON[air] || IRON.noon, iron = matte(t, { cuts: air === "gold" ? [0.22, 0.4, 0.62, 0.86, 1.08] : [0.24, 0.42, 0.62, 0.82, 1] }), up = matte(t.map((c) => mix(c, t[3], 0.09)), { cuts: iron.cuts }); return { iron, upper: up, funnel: up, gun: iron, deck: matte([t[1], t[3], t[4]], { cuts: [0.5, 0.85] }), boat: matte([t[2], mix(t[3], "#d8cbb0", 0.3), mix(t[5], "#e9e1cd", 0.4)], { cuts: [0.45, 0.8] }), bronze: metal([t[1], t[3], t[4], t[5]]), dark: flat(t[0]) }; };

// ---- the machines, the Martian and the ship, printed ----
const thing = (build, kit, defaults) => ({ at, scale = 4, turn = 0, air = "noon", pose = {}, depth = defaults.depth, eye = defaults.eye, plain, stuff, light: own, ...more }) => { const s = build(pose), o = { at, scale, turn, depth, eye }; const part = S.print(s, { ...o, light: light({ far: "noon", haze: "gold", sea: "noon", river: "noon" }[air] || air, own), stuff: { ...kit(air, plain), ...stuff }, fine: scale > 12 ? 1.7 : 2, off: 0.3, least: 3, ...more }); return Object.assign(part, { marks: s.marks, on: S.viewer(o) }); };
const fighter = thing(M.fighter, stuffs, { depth: 420, eye: 6 }), handler = thing(M.handler, stuffs, { depth: 90, eye: 4 }), martian = thing(M.martian, stuffs, { depth: 40, eye: 3 }), thunderChild = thing(ram, hullStuffs, { depth: 460, eye: 14 });

// For a full sheet: fewer tones, rounder outlines.
const LEAN = { plain: true, fine: 1.3, off: 0.62, least: 11 };
// Ways a fighting-machine goes. The book lets only an empty one stand still.
const GAITS = {
  stride: { body: { at: [4, 68, 0], pitch: -9, roll: 5 }, feet: [[41, 0, 17], [13, 9, -25], [-35, 0, 5]], ropes: { swing: [-10, 5], n: 6 } },
  lunge: { body: { at: [10, 66, 0], pitch: -16, roll: -4 }, feet: [[47, 7, 20], [30, 0, -22], [-33, 0, 0]], ropes: { swing: [-14, 2], n: 6 }, hood: { yaw: -8, pitch: -16 } },
  heel: { body: { at: [2, 67, 0], pitch: -5, roll: 13 }, feet: [[35, 16, 24], [22, 0, -20], [-29, 11, 8]], ropes: { swing: [-6, 14], n: 6 }, hood: { yaw: 24, pitch: -4 } }, // "heeling over one way with two feet in the air" (u0011 ¶14)
  wade: { body: { at: [0, 69, 0], pitch: -4, roll: 3 }, feet: [[31, 0, 19], [24, 4, -21], [-33, 0, 3]], ropes: { swing: [-4, 6], n: 5 } },
  stoop: { body: { at: [6, 58, 0], pitch: -26, roll: 0 }, feet: [[34, 0, 22], [33, 0, -21], [-32, 0, 0]], hood: { yaw: 0, pitch: -26 }, ropes: { swing: [6, 2], n: 7 } },
  empty: { body: { at: [0, 70, 0] }, feet: [[25, 0, 18], [25, 0, -18], [-29, 0, 0]], hood: { yaw: 0, pitch: -16 }, ropes: { swing: [0, 0], n: 6 }, arm: { to: [21, 52, 12], aim: [30, 10, 14], what: "ray" } }, // stiff and tall: nobody is in it (u0020 ¶7)
};

module.exports = { LEAN, LOOKS, look, body, person, crowd, print, fighter, handler, martian, thunderChild, stuffs, hullStuffs, METAL, IRON, GAITS };
