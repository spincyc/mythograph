// The people of The Coldfire Trilogy, for every sheet of the set.
//
//   person("damien-vryce", { state: "leather", pose: "walk", x, y, scale, flip, light: "lamp" })
//   person("gerald-tarrant", { hip, chest, feet, hands, head, hold: { near: ["cold", 20] } })   a pose of your own
//   spots(who, same options)   where hands, eye, crown and belt are, as points of the sheet
//   roundel(who, { x, y, r })  head and shoulders in a disc
//   youth({ x, y, scale, fill })   the outline on the Black Ridge that has no face and no name
//
// A grown person is about 100 units high with the feet on 0, looks right, and is lit from one
// side. LOOKS cites the page for each trait. Where the books give none, the drawing is plain.
// Citations: BSR Black Sun Rising, WTNF When True Night Falls, COS Crown of Shadows,
// NCR Nightborn: Coldfire Rising.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const B = require("./cast-body");
const { head, glassHead } = require("./cast-head");
const { F, f, flat, l, dot, add, mix, lamp, skeleton, leg, arm, trunk, skirt, cloak, POSES, LIGHTS } = B;
const { group, shade, times, dist } = K;
const { strokes, lerp } = P;

// ---- colours for the whole set ----
const ROCK = { black: "#0c0d12", deep: "#14161d", dark: "#1d212a", mid: "#2b303b", pale: "#454c59", dust: "#6b7180" };
const COLD = { white: "#eefaff", light: "#a9e2fb", blue: "#52a9dc", deep: "#1f4f7d", night: "#12203a" };
const LAMP = { white: "#ffeec6", light: "#f6c468", gold: "#d98f35", deep: "#8a4a1c", dark: "#3b2113" };
const FIRE = { white: "#fff1c0", light: "#ffc04a", hot: "#ff7a2c", deep: "#c33a1a", dark: "#4a130f" };
const GOLD = { light: "#ffdf8c", leaf: "#e0b04a", dark: "#8f6523" };
const STEEL = { light: "#dfe6ec", mid: "#9aa5b0", dark: "#56606c" };
const LEATHER = { light: "#7d583a", mid: "#553823", dark: "#2f1f15" };

// ---- who they are ----
// skin [near, far], w: how broad at the shoulder, waist and hip. s: how tall, where 1 is Damien.
const LOOKS = {
  // Thick-set and hard of muscle, tanned and scarred, his hands calloused (BSR Ch. 1). Light brown hair (WTNF Ch. 31),
  // mostly rumpled (BSR Ch. 13). A heavy sword in a leather harness on his shoulders, wool, muddy riding boots (BSR Ch. 1).
  "damien-vryce": { stands: { feet: [[9.4, -4], [-8, -4]], hands: [[14.6, -45], [5.4, -68]] }, s: 1, w: [27, 20.5, 18.5], arm: 1.12, thigh: 1.12, skin: ["#b98558", "#7d5437"], hair: "#8b6540", sheen: "#bb9260", style: "rumpled", face: "strong", neckWide: 1.35, headScale: 1.04, top: "#94795a", hose: "#4d3a2b", boot: LEATHER.dark, tail: 0.24, belt: LEATHER.dark, harness: LEATHER.mid, back: "broad" },
  // Tall, slender, almost too fine a face, pale (BSR Ch. 3 and 15). Soft brown hair to the shoulder in a gold band or
  // a clip at the nape (BSR Ch. 3 and 15). Midnight-blue silk, slit at the sides and falling to the calf, gray leggings,
  // soft boots (BSR Prologue and Ch. 15). A gold disk of the Earth on a chain (BSR Ch. 21). A slim sword in a worked sheath.
  "gerald-tarrant": { stands: { chest: [-0.6, -83.4], feet: [[5.6, -4], [-4, -4]], hands: [[12, -47], [4.6, -57]], head: -3 }, s: 1.06, w: [20, 14, 14], arm: 0.92, thigh: 0.92, skin: ["#ebe5dc", "#aaa7ae"], hair: "#6f5138", sheen: "#a37d56", style: "banded", face: "fine", neckWide: 0.92, eyes: "#aeb9c6", top: "#2b3f7c", hose: "#6b6f7a", boot: "#22232c", tail: 0.76, split: true, flare: 5, belt: "#15172a", disk: true, sheath: "#3a4468" },
  // Dark hair, brown skin, wide eyes and an easy grin (BSR Ch. 1). On the road her hair is bleached to gold (BSR Ch. 14).
  "ciani-faraday": { stands: { feet: [[7, -4], [-5, -4]], hands: [[12, -46], [0.4, -55]], head: -3 }, s: 0.93, w: [18.4, 12.6, 15.6], woman: true, skin: ["#a9744c", "#714a31"], hair: "#2a1b16", sheen: "#5c3f30", style: "waves", top: "#7b3b34", hose: "#3f3630", boot: LEATHER.dark, tail: 0.3, belt: LEATHER.dark },
  // Pale as few in the west are, with dark hair, eyes and clothes, and wire spectacles etched with sigils (BSR Ch. 1).
  // Lanky (BSR Ch. 30).
  "senzei-reese": { stands: { chest: [2, -82.4], hands: [[14, -61], [11, -58]], head: 9 }, s: 1.02, w: [18.4, 14, 13], arm: 0.88, thigh: 0.84, skin: ["#ecdccb", "#ab9a8c"], hair: "#1b1719", sheen: "#474047", style: "straight", face: "fine", glasses: true, top: "#34313c", hose: "#26242c", boot: "#17161b", tail: 0.42, belt: "#17161b", collar: "#c9bfae" },
  // A rakh of the plains: slight, golden fur, tufted ears, claws (BSR Ch. 41, WTNF Ch. 2 and 10), wound tightly in
  // layers of cloth the colour of earth (WTNF Ch. 12).
  hesseth: { stands: { hip: [-2, -48], chest: [3.6, -77], feet: [[9, -4], [-9, -4]], hands: [[20, -55], [10, -46]], open: [1, 1] }, s: 0.92, w: [17, 11.4, 13], arm: 0.86, thigh: 0.84, woman: true, skin: ["#cc974f", "#8c6231"], hair: "#a87436", sheen: "#e0b26a", style: "cropped", face: "rakh", muzzle: true, tufts: "#cc974f", claws: "#efe3c8", eyes: "#ffcf4a", top: "#7a6446", hose: "#66533b", tail: 0.2, wraps: true, belt: "#4a3a28", foot: 0.94 },
  // Perhaps thirteen, very small, starved and dirty, with long black matted hair (WTNF Ch. 23, 25 and 28).
  "jenseny-kierstaad": { stands: { chest: [2, -81], feet: [[4.4, -4], [-3.4, -4]], hands: [[3, -63], [8.6, -60]], head: 12 }, s: 0.72, w: [15.4, 11, 12], arm: 0.8, thigh: 0.74, skin: ["#b98f6c", "#7d5d45"], hair: "#17131a", sheen: "#443b47", style: "matted", headScale: 1.3, face: "soft", top: "#8d7f70", hose: "#5d5148", tail: 0.38, ragged: true, torn: true },
  // Almost Tarrant's own face, but tanned and alive, with green eyes. Golden brown hair in a modern cut, white shirt with
  // full sleeves under a close vest trimmed with gold (COS Ch. 2 and 9).
  // A knight of the Church in the year 613: steel scales over leather, scorched and loose, a gorget, bracers and greaves (Dominion,
  // pp. 251 and 292). She has torn her tabard for a torch (p. 260). The page gives no color for her hair.
  faith: { stands: { feet: [[9, -4], [-7, -4]], hands: [[13, -50], [6, -56]] }, s: 0.96, w: [21, 14.4, 16], woman: true, skin: ["#d2a583", "#8d6a58"], hair: "#4b2f22", sheen: "#8a5d3f", style: "clipped", face: "fine", top: "#5b4433", hose: "#3b2f28", boot: LEATHER.dark, tail: 0.3, belt: LEATHER.dark, scales: true, collar: STEEL.mid, bracer: STEEL.mid, greave: STEEL.mid, tabard: "#c9bfa6" },
  "andrys-tarrant": { stands: { feet: [[8, -4], [-6, -4]], hands: [[12, -46], [2, -54]], head: 5 }, s: 1.01, w: [22.6, 15, 15], skin: ["#cf9d6c", "#916644"], hair: "#a5722f", sheen: "#dba95a", style: "straight", face: "fine", eyes: "#4f9a56", top: "#f1ead9", vest: "#5b2230", trim: GOLD.leaf, hose: "#3a2b2a", boot: LEATHER.dark, tail: 0, belt: LEATHER.dark, wide: 0.42 },
  // Onyx hair, very white skin, slight and fine-boned (BSR Ch. 3); the hair is in a loose knot when she works (COS Ch. 2).
  "narilka-lessing": { stands: { hands: [[10.6, -56], [9.4, -53]], head: 4 }, s: 0.9, w: [16, 10.6, 14], woman: true, arm: 0.84, thigh: 0.86, skin: ["#f3ebe2", "#b9adab"], hair: "#121017", sheen: "#4a4557", style: "knot", lips: "#a8433f", top: "#5d4870", hose: "#5d4870", boot: "#1c1620", tail: 0.96, gown: true, flare: 6, belt: "#c9c4d2" },
  // White hair, an eagle's nose, piercing blue eyes, thin lips, pale brown skin lined by age, ivory silk (BSR Ch. 2). Old
  // but strong. A stole and a tall headdress stiff with gold for the rite (COS Ch. 4).
  "patriarch-jaxom": { stands: { chest: [-0.6, -83.4], hands: [[17, -72], [4, -58]], head: -3 }, s: 1.02, w: [25, 23, 24], skin: ["#c79f78", "#8b6a4d"], hair: "#f7f4ec", sheen: "#ffffff", style: "swept", face: "strong", brow: "#ece7dc", eyes: "#2f7fd0", top: "#e9dfc6", hose: "#d5c9ab", boot: "#6d5a3c", tail: 0.98, gown: true, flare: 9, wide: 1.1, cuff: GOLD.leaf, hem: GOLD.leaf, stole: GOLD.leaf },
  // A god of pleasure in a man's shape: bearded, husky, shorter than either of the two, an emerald robe edged with fur and
  // open at the chest, sandals, too many jewels (BSR Ch. 10 and 11, COS Ch. 15).
  karril: { stands: { hands: [[22, -76], [9, -56]], head: -5 }, s: 0.93, w: [28, 27, 25], belly: 3, skin: ["#c98f62", "#8d5d3e"], hair: "#4a2c1d", sheen: "#7d5136", style: "rumpled", face: "strong", beard: "#4a2c1d", neckWide: 1.4, top: "#177a52", hose: "#177a52", tail: 0.94, gown: true, flare: 6, wide: 0.72, cuff: "#ead9b8", fur: "#ead9b8", jewels: true },
  // Black volcanic glass in a man's form, clothed in something like smoke, with mirrors cut into facets for eyes (BSR Ch. 29).
  calesta: { stands: { hands: [[25, -58], [-17, -50]], head: 4 }, s: 1.05, glass: true, w: [23, 15, 15], skin: ["#0b0c11", "#0b0c11"], top: "#14161d", hair: "#0b0c11", hose: "#14161d" },
  // Thin and lanky, an albino, everything on him white, red eyes, needle teeth, blue veins at the neck (BSR Ch. 24).
  amoril: { stands: { chest: [6, -80], feet: [[8, -4], [-7, -4]], hands: [[19, -52], [8, -44]], open: [1, 1], head: 6 }, s: 1, w: [18, 12.4, 12.6], arm: 0.82, thigh: 0.8, skin: ["#f6f1ee", "#b9b6c0"], hair: "#fffdf7", sheen: "#c9ccd6", style: "straight", face: "fine", brow: "#b9b6c0", eyes: "#d8202a", lips: "#8a2c33", veins: "#5f78a8", top: "#f2f1ee", hose: "#dfdfe0", boot: "#e6e6e6", tail: 0.2, vest: "#cfd2d8", belt: "#a9adb6", line: true },
  // Red-gold curls, and the pale woollen gown that he loved to see on her (BSR Prologue).
  "almea-tarrant": { stands: { hands: [[9, -56], [6, -69]], head: -2 }, s: 0.93, w: [17, 11, 15], woman: true, arm: 0.86, skin: ["#efd2b4", "#b8957a"], hair: "#c8672a", sheen: "#f0a24c", style: "curls", lips: "#b4483e", top: "#ede2c8", hose: "#ede2c8", boot: "#8d7a58", tail: 0.97, gown: true, flare: 7, belt: GOLD.leaf },
  // The botanist of the first landing. Ginger hair (NCR Ch. 4); nothing else is told, so his clothes are plain.
  "ian-casca": { stands: { feet: [[8, -4], [-6, -4]], hands: [[12, -50], [15, -61]] }, s: 1, w: [20, 15, 14], arm: 0.92, thigh: 0.9, skin: ["#ecc8a4", "#ab8566"], hair: "#c95a1e", sheen: "#f29a4a", style: "rumpled", top: "#7e8a6c", hose: "#5a5348", boot: "#38302a", tail: 0.14, belt: "#38302a", rolled: true },
  // The colony's commander. Dark skin (NCR Ch. 7 and 10); nothing else is told, so his clothes are plain.
  "leon-case": { stands: { feet: [[8, -4], [-7, -4]], hands: [[3, -67], [10, -65]] }, s: 1.02, w: [24, 18, 16.6], skin: ["#5f3d2a", "#38241a"], hair: "#120e0d", sheen: "#3d302b", style: "cropped", face: "strong", neckWide: 1.15, top: "#61748a", hose: "#414750", boot: "#24262b", tail: 0.14, belt: "#24262b" },
  // The captain in the east: tall, a golden mane like silk, sable stripes on gold, green eyes (WTNF Ch. 41), a uniform, a
  // heavy cloak and a short sword (WTNF Ch. 41 and 48).
  katassah: { stands: { feet: [[9, -4], [-7, -4]], hands: [[14, -50], [5, -56]] }, s: 1.08, w: [25, 17, 16], skin: ["#d9a13f", "#93682a"], hair: "#e8b84e", sheen: "#ffe09a", style: "mane", face: "rakh", muzzle: true, stripes: "#2b1a10", tufts: "#d9a13f", claws: "#efe3c8", eyes: "#5fd06a", top: "#4a3f4d", hose: "#352d38", boot: "#1d181f", tail: 0.22, belt: "#b08a4a", cloak: "#5a4a46" },
  // A warrior of the plains: broad, golden eyes, a coarse mane hung with metal and shell (BSR Ch. 30 and 32).
  rakh: { stands: { feet: [[11, -4], [-9, -4]], hands: [[13, -48], [17, -62]] }, s: 1.02, w: [27, 18, 16], skin: ["#a8763c", "#6c4a24"], hair: "#7b5228", sheen: "#b98848", style: "mane", face: "rakh", muzzle: true, tufts: "#a8763c", claws: "#efe3c8", eyes: "#ffcf4a", top: "#a8763c", hose: "#5b4630", tail: 0.2, bareChest: true, belt: "#3a2c1e", trinkets: true, foot: 1.1 },
  // An elder of the Lost Ones: fur in patches, loose skin, white eyes, thorns and pins of bone and jet all through it (BSR Ch. 38).
  "pierced-one": { stands: { chest: [7, -79], hands: [[18, -52], [8, -44]], open: [1, 1] }, s: 1.1, w: [19, 15, 14], arm: 0.8, thigh: 0.76, skin: ["#b3a18c", "#776a5c"], hair: "#7d6a50", sheen: "#a48f70", style: "cropped", face: "rakh", tufts: "#9b8a74", eyes: "#ffffff", top: "#b3a18c", hose: "bare", tail: 0, wrap: "#54483c", pins: true, head: 14 },
  // A soldier of the Prince: a uniform is all that is told (WTNF Ch. 41).
  soldier: { stands: { feet: [[8, -4], [-7, -4]], hands: [[13, -52], [10, -58]] }, s: 1, w: [23, 17, 16], skin: ["#b98f6c", "#7d5d45"], hair: "#241c1a", style: "cropped", face: "strong", top: "#4a3f4d", hose: "#352d38", boot: "#1d181f", tail: 0.2, belt: "#8c7446" },
};

const STATES = {
  "damien-vryce": {
    wool: {},
    // The jacket and high boots of the road (BSR Ch. 32, COS Ch. 17).
    leather: { top: "#6b452b", hose: "#4b3b2f", collar: "#8c7356", tail: 0.32, seam: true },
    // Out of the fire and out of Hell: skin scorched, cloth holed (BSR Ch. 41, COS Ch. 19).
    burnt: { skin: ["#b0694a", "#74402e"], top: "#5a4636", hose: "#33281f", torn: true, burn: "#a33f2b", ragged: true, char: true },
    // Out of bed in the middle of the night, in a cotton robe and without his sword (BSR Ch. 8).
    night: { top: "#a99a80", hose: "#a99a80", tail: 0.9, gown: true, flare: 5, harness: null, back: null, belt: "#6f624e", collar: "#cbbd9f" },
    // From the third volume on: trimmer, darker, a short beard along the jaw, a little gray at the temples and in it (COS Ch. 6).
    bearded: { w: [26, 18, 17], skin: ["#ad754a", "#734a30"], beard: "#6d4d32", gray: "#ddd5c8", top: "#6b452b", hose: "#4b3b2f", collar: "#8c7356", tail: 0.32, seam: true },
    // Near Shaitan: black silk about head and face, worn like Tarrant's, and gloves (COS Ch. 36).
    veiled: { w: [26, 18, 17], skin: ["#ad754a", "#734a30"], style: "none", silk: "#15161d", glove: LEATHER.dark, top: "#6b452b", hose: "#4b3b2f", collar: "#8c7356", tail: 0.32, seam: true },
    // Head to foot in furs and wool that the rakh made for him (BSR Ch. 38 and 46).
    winter: { w: [31, 25, 22], top: "#75583c", hose: "#5a4632", collar: "#d9c6a4", tail: 0.46, cuff: "#d9c6a4" },
    // The white robe and gold collar of his Order (WTNF Ch. 1).
    robe: { stands: { hands: [[9, -61], [8.4, -57]] }, top: "#efe9da", hose: "#efe9da", boot: "#5a4632", tail: 0.96, gown: true, flare: 7, wide: 0.7, harness: null, back: null, belt: GOLD.leaf, torque: true },
  },
  "gerald-tarrant": {
    silk: {},
    clipped: { style: "clipped" },
    bare: { stands: { hands: [[11, -45], [-5, -44]] }, top: "#ebe5dc", tail: 0, bareChest: true, style: "fallen", sheath: null },
    // On the grating in the Dark Ones' lair: black and raw, his clothes taken from him (BSR Ch. 41).
    burnt: { stands: null, skin: ["#4a2c26", "#251614"], top: "#4a2c26", hose: "bare", boot: null, tail: 0, bareChest: true, raw: "#c5432c", hair: "#1d1412", sheen: "#5a3a30", style: "cropped", wrap: "#1a1012", sheath: null, belt: null, disk: false, eyes: null, lids: true },
    // Brought up out of Hell: the silk in shreds, and the cut from the jaw to the corner of the eye, just made (COS Ch. 19).
    ragged: { stands: { hands: [[11, -45], [-6, -44]], head: 16 }, ragged: true, torn: true, style: "fallen", scar: "fresh", sheath: null, lids: true, boot: "#22232c", disk: false },
    // The cut healed badly and stayed (COS Ch. 21 to 38).
    scarred: { scar: "old" },
    // At the bottom of Hell, hung up by his arms: the silk in shreds, bleached by the light of the bonds, and no cut on his face yet (COS Ch. 19).
    bound: { stands: { hands: [[45, -96], [-43, -98]], elbows: [-1, 1], head: 24 }, ragged: true, torn: true, style: "fallen", sheath: null, boot: "#22232c", disk: false, top: "#31456f" },
    // In Karril's cellar: a heavy embroidered robe that is not his (COS Ch. 21).
    robed: { scar: "old", top: "#3d2f52", hose: "#3d2f52", tail: 0.96, gown: true, flare: 4, cuff: "#a5884e", belt: "#a5884e", sheath: null, disk: false },
    // Near Shaitan: thin black silk wound about head and face, and gloves (COS Ch. 36). It is still there when he wakes in the sun, and then
    // his skin is a living man's (COS Ch. 38).
    veiled: { style: "none", silk: "#15161d", glove: "#22232c", sheath: "#3a4468" },
    waking: { stands: null, style: "none", silk: "#15161d", glove: "#22232c", sheath: null, skin: ["#eccdb2", "#a88470"] },
    // On the Black Ridge, by a red evening, his heart beating again (COS Ch. 38). Nothing about him is blue any more.
    mortal: { stands: { hands: [[11, -45], [-6, -44]], head: 10 }, scar: "old", skin: ["#eccdb2", "#a88470"], top: "#4a3a44", hose: "#5f5654", boot: "#241d1e", belt: "#1c1517", style: "fallen", sheath: null, lids: true, disk: false },
    cloaked: { cloak: "#1b2036" },
    // On the road at night: in wool, without any ornament but the gold band, and no sword is told of (BSR Ch. 3).
    stranger: { sheath: null, disk: false },
    // The host in his audience chamber: layers of silk down to the floor and a broad collar of golden flames (BSR Ch. 25).
    host: { stands: { hands: [[17, -58], [-3, -50]], head: -4 }, top: "#26376f", hose: "#26376f", tail: 0.99, gown: true, split: false, flare: 8, wide: 0.7, style: "fallen", cuff: "#4d63a8", hem: "#4d63a8", stole: null, flames: true, sheath: null, disk: false },
    // A shape against the moon, its face a black oval (BSR Ch. 46).
    shade: { cloak: "#10131d", shadowed: "#10131d", top: "#10131d", hose: "#10131d", skin: ["#10131d", "#10131d"], sheath: null, disk: false, belt: null, cloakOver: true },
    // At the Undying Prince's table: silk velvet over gold-worked black, and a coronet (WTNF Ch. 46).
    prince: { top: "#22366e", style: "fallen", coronet: GOLD.leaf, hem: GOLD.leaf, cuff: GOLD.leaf, wide: 0.5 },
    // The living Neocount as the Church painted him: a sun on his breastplate, a coronet, his hair loose (COS Ch. 9).
    neocount: { stands: { chest: [-0.6, -83.4], hands: [[14, -49], [0, -55]], head: -4 }, skin: ["#e6b98f", "#a57a58"], hair: "#a5722f", sheen: "#dba95a", top: "#f1ead9", hose: "#4a4048", style: "fallen", coronet: STEEL.light, plate: true, wide: 0.42, tail: 0.3, split: false, disk: false, cloak: "#7a2230" },
  },
  "ciani-faraday": { town: {}, road: { hair: "#d9a94e", sheen: "#ffe09a", top: "#6b5236", collar: "#b79a6c", tail: 0.36 } },
  hesseth: { wound: {}, veiled: { stands: { hands: [[11, -57], [9, -55]] }, style: "none", coif: "#8d8168", tufts: null, top: "#8d8168", hose: "#8d8168", tail: 0.96, gown: true, wide: 0.5, wraps: false } }, // robes and a close coif among people (WTNF Ch. 6 and 8)
  "andrys-tarrant": { young: {}, armed: { stands: { feet: [[8, -4], [-6, -4]], hands: [[13, -47], [1, -55]], head: 3 }, style: "fallen", coronet: STEEL.light, plate: true, vest: null, bracer: STEEL.mid, greave: STEEL.mid } }, // silver, a golden sun, his own hair grown (COS Ch. 20 and 40)
  "patriarch-jaxom": { silk: { stole: null }, rite: { mitre: true } },
  // On her way home after dark: a thick wool shawl drawn close, wards on her sleeve and clasps in her hair (BSR Ch. 3).
  "narilka-lessing": { work: {}, evening: { shawl: "#8e86a3" } },
  // In Hell Karril wears a woman's shape: bronze skin, short platinum hair, long lean limbs (COS Ch. 19). Her clothes are not told.
  karril: { robe: {}, woman: { stands: null, s: 0.98, w: [19, 12.6, 15], belly: 0, woman: true, skin: ["#a9683c", "#6f4126"], hair: "#f1ead6", sheen: "#ffffff", style: "cropped", face: "soft", beard: null, neckWide: 1, top: "#5b4637", hose: "#40322a", boot: LEATHER.dark, gown: false, tail: 0.16, wide: 0, cuff: null, fur: null, jewels: false, belt: LEATHER.dark, sleeve: "bare" } },
  // For his rite in the forest a scarlet stole, painted with signs (NCR Ch. 17).
  "ian-casca": { altar: { stole: "#c0242f", stoleTo: 1.34 } },
  amoril: { white: {}, fallen: { ragged: true, torn: true, top: "#c9c3bd", hose: "#a9a4a2", vest: null, style: "matted", bow: -4, head: 16 } }, // gone back towards the beast (COS Ch. 34 and 39)
  "almea-tarrant": { living: {}, shadow: { skin: ["#dfe3e6", "#a9b1b8"], hair: "#b58a6c", sheen: "#d9b698", top: "#e6e9ea", hose: "#e6e9ea", bloodied: true, boot: null, belt: "#c4cacd", tail: 1.02 } }, // a ghost in a pale gown, red over the heart (COS Ch. 36)
};

// ---- things ----
// Each is drawn about the fist at 0, 0 and points up. Turn it with the angle in hold.
const THINGS = {
  // Long and slim, and what burns on it is colder than ice: silver blue, too bright to look at (BSR Ch. 21).
  cold: (len = 58) => group(P.glow(P.blade([0, 2], [0, -len - 12], 20, 0.4), COLD.deep), P.glow(P.blade([0, 0], [0, -len - 5], 10, 0.3), COLD.blue), F(P.blade([0, -4], [0, -len], 3.6, 0.1), COLD.light), f(P.blade([0, -5], [0, -len + 2], 1.7, 0.1), "#ffffff"), l([[-5, -3.4], [0, -4.4], [5, -3.4]], 2, STEEL.light, [1, 1]), l([[0, -3], [0, 7]], 2, "#20243a", [1, 1]), dot(0, 8, 1.6, STEEL.light)),
  // Damien's: broad and heavy.
  broad: (len = 56) => group(F([[-2.8, -5], [-2.6, -len + 5], [0, -len], [2.6, -len + 5], [2.8, -5]], STEEL.mid), f([[0, -5], [0.2, -len + 1], [2.4, -len + 5], [2.6, -5]], STEEL.light), l([[-8, -4], [8, -4]], 3, STEEL.dark, [1, 1]), l([[0, -3], [0, 9]], 2.8, LEATHER.mid, [1, 1]), dot(0, 10.4, 2.4, STEEL.dark)),
  short: (len = 32) => group(F(P.blade([0, -4], [0, -len], 3.6, 0.14), STEEL.light), l([[-4.4, -3.4], [4.4, -3.4]], 2.2, GOLD.dark, [1, 1]), l([[0, -3], [0, 6]], 2.4, LEATHER.dark, [1, 1]), dot(0, 7.4, 2.2, GOLD.leaf)),
  knife: () => group(F(P.blade([0, -2], [0, -15], 2.8, 0.14), STEEL.light), l([[0, -2], [0, 4]], 2.2, LEATHER.dark, [1, 1])),
  spear: (len = 118) => group(l([[0, len * 0.42], [0, -len * 0.5]], 2.2, "#7a5a36", [1, 1]), F([[0, -len * 0.5 - 14], [3.4, -len * 0.5 - 4], [0, -len * 0.5 + 2], [-3.4, -len * 0.5 - 4]], "#cfc3a8"), strokes([[[-1, -len * 0.5 + 4], [-5, -len * 0.5 + 12]], [[1, -len * 0.5 + 4], [4, -len * 0.5 + 13]]], 1.3, "#c9803a")),
  springbolt: () => group(l([[0, 8], [0, -26]], 4.4, LEATHER.mid, [1, 0.8]), l([[-12, -18], [-6, -23], [0, -24], [6, -23], [12, -18]], 2.6, STEEL.dark, [0.7, 0.7]), strokes([[[-12, -18], [0, -8]], [[12, -18], [0, -8]]], 0.8, STEEL.light)),
  pistol: () => group(l([[0, 1], [0, -15]], 3, STEEL.dark, [1, 1]), l([[0, 0], [-4, 4]], 3.4, LEATHER.mid, [1, 1])),
  lantern: () => group(l([[0, 0], [0, 6]], 1.2, STEEL.dark, [1, 1]), P.glow(P.circle(0, 13, 13, 12), LAMP.gold), F([[-4, 7], [4, 7], [5, 19], [-5, 19]], LAMP.deep), f([[-2.8, 9], [2.8, 9], [3.4, 17], [-3.4, 17]], LAMP.white)),
  candle: () => group(P.glow(P.circle(0, -13, 11, 12), LAMP.gold), l([[0, 2], [0, -8]], 3, "#efe3c4", [1, 1]), f(P.flame(0, -8, 4.4, 10, 0.4), LAMP.white)),
  book: () => group(F([[-7, -3], [0, 0], [7, -5], [9, -13], [2, -9], [-6, -12]], "#efe3c4"), l([[0, 0], [2, -9]], 0.9, "#8a7a5a", [1, 1]), l([[-7, -2.4], [0, 1], [7, -4.4]], 1.6, "#4a2f24", [1, 1])),
  cup: () => F([[-3.4, -7], [3.4, -7], [1.4, -1], [2.6, 2], [-2.6, 2], [-1.4, -1]], GOLD.leaf),
  // A core of wood from a living tree (NCR Ch. 4).
  core: () => group(l([[0, 9], [0, -17]], 3, "#c99a5c", [1, 1]), strokes(times(5, (i) => [[-1.6, 5 - i * 5], [1.6, 4 - i * 5]]), 0.8, "#6b4722")),
};
const thing = (held, p, face) => {
  if (!held) return null;
  if (held.structures) return K.place(held, ...p, { flip: face < 0 });
  const [name, angle = 0, len] = typeof held === "string" ? [held] : held;
  return K.place(K.place(THINGS[name](len), 0, 0, { turn: angle }), ...p, { flip: face < 0 });
};

// ---- a whole person ----
const look = (who, state) => {
  const k = typeof who === "string" ? LOOKS[who] : who;
  if (!k) throw Error(`No look for ${who}. Choose from ${Object.keys(LOOKS).join(", ")}`);
  const own = STATES[who];
  if (state && !(own && own[state])) throw Error(`No state ${state} for ${who}. Choose from ${own ? Object.keys(own).join(", ") : "none"}`);
  return { ...k, ...(state ? own[state] : {}) };
};

const rays = (x, y, r, tint) => group(f(P.star(x, y, r, r * 0.46, 10), tint), dot(x, y, r * 0.46, GOLD.light));
function dress(k, j, light, fine, bare) {
  const { on } = j, [sh, wa] = k.w, bits = [];
  if (k.bareChest) bits.push(l([on(0.3, -sh * 0.06), on(0.36, sh * 0.16), on(0.3, sh * 0.4)], 0.9, k.skin[1]), fine && l([on(0.44, sh * 0.16), on(0.86, sh * 0.12)], 0.8, k.skin[1]));
  if (k.collar) bits.push(l([on(0.05, -sh * 0.34), on(-0.05, 1), on(0.03, sh * 0.36)], 3.4, k.collar, [0.8, 0.8]));
  if (k.seam) bits.push(l([on(0, sh * 0.14), on(0.5, sh * 0.2), on(1, sh * 0.14)], 1.1, shade(k.top, 0.5), [1, 1]));
  if (k.vest) bits.push(group(F([on(0, -sh * 0.32), on(0.3, -sh * 0.46), on(0.8, -wa * 0.52), on(1.08, -wa * 0.46), on(1.08, wa * 0.5), on(0.78, wa * 0.52), on(0.4, sh * 0.42), on(0.02, sh * 0.3), on(0.42, sh * 0.12)], k.vest), k.trim && l([on(0.02, sh * 0.28), on(0.42, sh * 0.12), on(1.06, sh * 0.12)], 1.5, k.trim, [1, 1])));
  if (k.plate) bits.push(group(F([on(0.02, -sh * 0.4), on(0.2, -sh * 0.52), on(0.6, -sh * 0.46), on(0.92, -wa * 0.5), on(0.92, wa * 0.52), on(0.56, sh * 0.52), on(0.2, sh * 0.5), on(0.02, sh * 0.34), on(0.1, 0)], STEEL.mid), f([on(0.06, sh * 0.3), on(0.2, sh * 0.48), on(0.56, sh * 0.5), on(0.9, wa * 0.48), on(0.9, wa * 0.2), on(0.5, sh * 0.26)], STEEL.light), rays(...on(0.42, sh * 0.06), sh * 0.32, GOLD.leaf)));
  // Rows of steel scales on leather, and what is left of a tabard with the two circles of the Church on it.
  if (k.scales) bits.push(f([on(0.04, -sh * 0.38), on(0.2, -sh * 0.5), on(0.7, -sh * 0.44), on(1.02, -wa * 0.54), on(1.02, wa * 0.54), on(0.7, wa * 0.56), on(0.2, sh * 0.48), on(0.04, sh * 0.34)], STEEL.dark), flat(P.joined(times(fine ? 5 : 3, (r) => times(4, (c) => { const t = 0.12 + r * (fine ? 0.18 : 0.3), u = (c - 1.5 + (r % 2) * 0.4) * sh * 0.23; return [on(t, u - sh * 0.1), on(t, u + sh * 0.1), on(t + 0.12, u + sh * 0.08), on(t + 0.17, u), on(t + 0.12, u - sh * 0.08)]; })).flat()), light ? mix(STEEL.mid, light.tint, 0.4) : STEEL.mid));
  if (k.tabard) bits.push(f([on(0.06, -sh * 0.1), on(0.06, sh * 0.26), on(0.8, sh * 0.24), on(1.3, sh * 0.3), on(1.12, sh * 0.08), on(1.42, -sh * 0.02), on(1.05, -sh * 0.14)], k.tabard), l([on(0.34, sh * 0.08), on(0.42, sh * 0.2), on(0.52, sh * 0.1), on(0.42, -sh * 0.02), on(0.34, sh * 0.08)], 1.2, "#8a3a2a", [1, 1]));
  if (k.flames) bits.push(flat(P.joined(times(9, (i) => { const u = (i - 4) / 4, a = on(-0.02 + 0.04 * Math.abs(u), u * sh * 0.42), b = on(0.42 - 0.16 * Math.abs(u), u * sh * 0.66), c = on(0.16, u * sh * 0.6 + 2.6), d = on(0.16, u * sh * 0.6 - 2.6); return [a, c, b, d]; })), GOLD.leaf), l([on(0.02, -sh * 0.42), on(0.1, 0), on(0.02, sh * 0.42)], 2.4, GOLD.light, [1, 1]));
  if (k.stole) bits.push(l([on(-0.04, -sh * 0.2), on(0.3, -sh * 0.12), on(k.stoleTo ?? 1.9, -sh * 0.2)], 3.6, k.stole, [1, 1]), l([on(-0.04, sh * 0.2), on(0.3, sh * 0.24), on(k.stoleTo ?? 1.9, sh * 0.34)], 3.6, k.stole, [1, 1]));
  if (k.fur) bits.push(F([on(0, -sh * 0.2), on(0.5, sh * 0.06), on(0.86, sh * 0.16), on(0.5, sh * 0.34), on(0, sh * 0.3)], k.skin[0]), l([on(-0.02, -sh * 0.26), on(0.5, 0), on(0.96, sh * 0.16), on(2, sh * 0.14)], 4, k.fur, [1, 0.8]), l([on(-0.02, sh * 0.34), on(0.5, sh * 0.42), on(0.96, sh * 0.2)], 3.6, k.fur, [1, 0.8]));
  if (k.jewels) bits.push([["#d8353a", 0.36, 0.16], ["#4a7fe0", 0.5, 0.24], ["#ffdf8c", 0.24, 0.2], ["#c05ad0", 0.94, 0.1]].map(([t, a, b]) => dot(...on(a, sh * b), 1.9, t)));
  if (k.torque) bits.push(l([on(0.06, -sh * 0.32), on(0.14, sh * 0.06), on(0.02, sh * 0.36)], 4, GOLD.leaf, [1, 1]));
  if (k.shawl) bits.push(F([on(-0.06, -sh * 0.34), on(0.1, -sh * 0.66), on(0.62, -sh * 0.74), on(1.02, -sh * 0.5), on(1.3, -sh * 0.1), on(0.98, sh * 0.2), on(0.66, sh * 0.6), on(0.2, sh * 0.6), on(-0.04, sh * 0.3)], k.shawl), l([on(-0.02, sh * 0.34), on(0.4, sh * 0.14), on(1.24, -sh * 0.12)], 1.4, shade(k.shawl, 0.62), [1, 0.6]), l([on(0.02, -sh * 0.4), on(0.44, -sh * 0.5), on(1.16, -sh * 0.26)], 1.2, shade(k.shawl, 0.62), [0.4, 1]));
  if (k.belt) bits.push(l([on(0.84, -wa * 0.54), on(0.87, 0), on(0.84, wa * 0.55 + (k.belly || 0))], 2.6, k.belt, [1, 1]));
  if (k.harness && !bare) bits.push(l([on(-0.02, -sh * 0.3), on(0.4, sh * 0.1), on(0.8, wa * 0.42)], 3, k.harness, [1, 1]), fine && dot(...on(0.38, sh * 0.08), 1.4, STEEL.light));
  if (k.disk) bits.push(l([on(-0.02, -sh * 0.12), on(0.3, sh * 0.12), on(0, sh * 0.3)], 0.8, GOLD.leaf, [1, 1]), dot(...on(0.32, sh * 0.12), 2.3, GOLD.leaf));
  if (k.raw) bits.push(strokes([[on(0.1, -sh * 0.3), on(0.5, -sh * 0.1)], [on(0.3, sh * 0.36), on(0.62, sh * 0.1)], [on(0.66, -wa * 0.3), on(0.96, wa * 0.2)], [on(0.16, sh * 0.1), on(0.34, sh * 0.02)]], 1.8, k.raw));
  if (k.char) bits.push([[0.3, 0.2, 3.2], [0.72, -0.22, 2.6], [0.95, 0.24, 2.4]].map(([t, u, r]) => { const [x, y] = on(t, sh * u); return group(f([[x - r, y - r * 0.4], [x - r * 0.2, y - r * 1.5], [x + r * 0.5, y - r * 0.6], [x + r * 1.3, y - r * 0.8], [x + r * 0.7, y + r * 0.5], [x, y + r * 1.4], [x - r * 0.7, y + r * 0.5]], "#1f1613"), f([[x - r * 0.4, y - r * 0.1], [x, y - r * 0.8], [x + r * 0.6, y], [x, y + r * 0.7]], k.skin[0])); }));
  if (k.bloodied) bits.push(f([on(0.24, sh * 0.02), on(0.34, sh * 0.26), on(0.5, sh * 0.12), on(0.4, -sh * 0.04)], "#a3201d"), l([on(0.42, sh * 0.12), on(1.1, sh * 0.16), on(2.1, sh * 0.06)], 1.6, "#a3201d", [1, 0.1]));
  if (k.pins) bits.push(strokes(times(12, (i) => { const t = 0.06 + (i * 0.37) % 1, u = ((i * 0.61) % 1 - 0.5) * sh; return [on(t, u - 3), on(t - 0.08, u + 4)]; }), 1.1, "#f2ead6"));
  if (k.trinkets) bits.push([[0.06, 0.34], [0.2, 0.2], [0.2, -0.3]].map(([t, u]) => dot(...on(t, sh * u), 1.6, "#e9d9b0")));
  return bits;
}

function build(k, j, { light, fine, hold = {}, over, under, bare } = {}) {
  const { on, face } = j, [sh, wa, hi] = k.w, tint = k.bareChest ? k.skin[0] : k.top, straps = !bare;
  const flap = { long: k.tail, flare: k.flare ?? 3.4, split: k.split, hemTint: k.hem };
  const ahead = light ? light.from[0] * face : 0;
  const holdNear = j.arms[1] && thing(hold.near, j.arms[1][1], face), holdFar = j.arms[0] && thing(hold.far, j.arms[0][1], face);
  const skirts = k.tail > 0 && skirt(k, j, k.bareChest ? k.hose : k.top, light, flap);
  const shreds = k.ragged && k.tail > 0.3 && group([0.2, 0.5, 0.82].map((t, i) => { const a = lerp(j.legs[0]?.[1] || j.hip, j.legs[1]?.[1] || j.hip, t), b = lerp(j.hip, a, k.tail * 0.9); return f([add(b, j.front, -2.6), add(b, j.front, 2.6), lerp(b, a, 0.34 + 0.12 * (i % 2))], shade(k.top, 0.8)); }));
  const rear = (t, u) => on(t, -sh * 0.52 - u), slung = k.back && straps && group(l([rear(-0.16, 1.6), rear(0.5, 2.4), rear(1.42, 1)], 5.4, LEATHER.dark, [1, 0.6]), j.empty ? null : group(l([rear(-0.16, 1.6), rear(-0.52, 0.8)], 2.6, LEATHER.mid, [1, 1]), l([rear(-0.18, 6.6), rear(-0.19, -4)], 2.6, STEEL.mid, [1, 1]), dot(...rear(-0.55, 0.8), 2, STEEL.mid)));
  const side = k.sheath && straps && group(l([on(0.86, -wa * 0.1), on(1.3, -hi * 0.9), on(2.1, -hi * 1.8)], 3.8, k.sheath, [1, 0.7]), fine && l([on(0.98, -hi * 0.3), on(1.9, -hi * 1.56)], 0.9, GOLD.leaf, [0.8, 0.6]), j.drawn || hold.near?.[0] === "cold" || hold.far?.[0] === "cold" ? null : group(l([on(0.84, -wa * 0.06), on(0.6, wa * 0.34)], 2.4, STEEL.light, [1, 1]), l([on(0.72, -wa * 0.16), on(0.9, wa * 0.26)], 2, STEEL.light, [1, 1])));
  const wrap = k.wrap && skirt(k, j, k.wrap, light, { long: 0.3, flare: 2 });
  const topping = K.place(head(k, { tilt: 0, light, lit: ahead > 0.15 ? "front" : ahead < -0.15 ? "back" : light ? "front" : null, fine, scar: k.scar }), 0, 0, { turn: (k.head || 0) + j.head });
  const crown = K.place(topping, ...j.neck, { flip: face < 0 }), capes = k.cloak && cloak(k, j, k.cloak, light, { over: k.cloakOver });
  return {
    far: group(arm(k, j, 0, light, fine), holdFar),
    body: group(!k.cloakOver && capes, slung, leg(k, j, 0, light), leg(k, j, 1, light), trunk(k, j, tint, light, fine), skirts, wrap, shreds, dress(k, j, light, fine, bare), k.cloakOver && capes, side, under, crown),
    near: group(over, holdNear, arm(k, j, 1, light, fine)),
  };
}

// Calesta is no body in clothes. He is broken planes above, and smoke from the waist down.
function glass(k, j) {
  const { on, arms, shoulders } = j, pane = (t, ...p) => flat(p, t), h = j.hip;
  const bar = (i, t, u) => (arms[i] ? group(flat(P.limb([shoulders[i], arms[i][0]], [9, 6]), t), flat(P.limb([arms[i][0], arms[i][1], add(arms[i][1], B.unit(arms[i][0], arms[i][1]), 9)], [6.4, 4.4, 0.6]), u)) : null);
  const smoke = (x, w, s, tint) => f([[h[0] - 8 + x, h[1] - 14], [h[0] + 7 + x, h[1] - 15], [h[0] + w, h[1] + 12], [h[0] + w * 0.5 + s, h[1] + 30], [h[0] + w * 1.2 + s, h[1] + 50], [h[0] + s, h[1] + 42], [h[0] - w * 0.9 + s, h[1] + 52], [h[0] - w * 0.6, h[1] + 28], [h[0] - w, h[1] + 8]], tint);
  return { far: bar(0, "#1a1d27", "#323a4a"), body: group(smoke(0, 17, -3, "#2c3240"), smoke(1, 10, 4, "#4b5469"), pane("#0b0c11", on(-0.1, -4), on(0.05, -12), on(0.5, -9), on(1, -8), on(1.1, 7), on(0.5, 9), on(0.06, 11), on(-0.1, 5)), pane("#66728a", on(0.04, 10), on(0.5, 9), on(0.34, 0), on(0, 2)), pane("#2c3342", on(0.5, 9), on(1.1, 7), on(0.8, -1), on(0.34, 0)), pane("#8b97ad", on(0.05, -12), on(0.3, -10.4), on(0.12, -3)), pane("#3d4658", on(0.34, 0), on(0.8, -1), on(1, -8), on(0.5, -9)), K.place(glassHead({ tilt: j.head }), ...j.neck, { flip: j.face < 0 })), near: bar(1, "#12141c", "#66728a") };
}

const turning = (pts) => pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
// Small forms do without curves, and all outlines run the same way round.
function crisp(part, under) {
  return { lines: part.lines, structures: part.structures.map((s) => {
    const points = turning(s.points) < 0 ? s.points.slice().reverse() : s.points, xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
    if (!s.soft || Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) >= under) return { ...s, points };
    const { soft, ...rest } = s;
    return { ...rest, points };
  }) };
}

const PLACE = ["shared", "x", "y", "scale", "flip", "state", "light", "from", "fine", "hold", "over", "under", "bare"];
const eased = (v, s) => (v == null ? v : Array.isArray(v[0]) || v[0] == null ? v.map((p) => p && [p[0] / s, p[1] / s]) : [v[0] / s, v[1] / s]);
const pose = (own, s = 1) => Object.fromEntries(Object.entries(own).filter(([key]) => !PLACE.includes(key)).map(([key, v]) => [key, own.shared && ["hip", "chest", "feet", "hands"].includes(key) ? eased(v, s) : v]));
/**
 * The three layers of a person, so that somebody else can be drawn between them:
 * { far, body, near, at }, with at the joints. person() stacks them.
 *   light: lamp, cold, fire, moon, dead, dawn, red, day or none; from: [dx, dy] towards it, as seen on the sheet
 *   hold: { far, near } a name from THINGS, or [name, angle, length], or a part of your own
 *   empty: Damien's harness without the sword. drawn: Tarrant's sheath without his. open: [far, near] fingers spread
 *   shared: the points of the pose are in the frame of the scene and not in the person's own, so that a hand of one can
 *   be put on the wrist of another who is taller
 */
function layers(who, { state, x = 0, y = 0, scale = 1, flip = false, light = "day", from, fine, hold, over, under, bare, shared, ...own } = {}) {
  const k = look(who, state), size = scale * k.s, dir = from || [1, -0.6], lit = lamp(light, flip ? [-dir[0], dir[1]] : dir), detailed = fine ?? size >= 0.72;
  const j = skeleton(k, pose({ bow: k.bow, shared, ...own }, k.s)), parts = k.glass ? glass(k, j) : build(k, j, { light: lit, fine: detailed, hold, over, under, bare }), set = (part) => crisp(K.place(part, x, y, { scale: size, flip }), detailed ? 6 : 10);
  return { far: set(group(parts.far)), body: set(group(parts.body)), near: set(group(parts.near)), at: j };
}
const person = (who, options) => { const { far, body, near } = layers(who, options); return group(far, body, near); };

function spots(who, { state, x = 0, y = 0, scale = 1, flip = false, ...own } = {}) {
  const k = typeof who === "string" ? look(who, state) : who, j = skeleton(k, pose(own, k.s)), size = scale * k.s, put = (p) => p && [x + p[0] * size * (flip ? -1 : 1), y + p[1] * size], a = K.rad(j.head) * j.face, face = (px, py) => put([j.neck[0] + px * j.face * Math.cos(a) - py * Math.sin(a), j.neck[1] + px * j.face * Math.sin(a) + py * Math.cos(a)]);
  return { hand: put(j.arms[1]?.[1]), far: put(j.arms[0]?.[1]), eye: face(4.6, -10.3), crown: face(0, -19), mouth: face(7, -5), belt: put(j.on(0.86, 0)), hip: put(j.hip), neck: put(j.neck), shoulder: put(j.shoulders[1]) };
}

// Every form of a part pushed outwards by w.
const grown = (part, w, tint) => ({ lines: [], structures: part.structures.map((s) => { const n = s.points.length, out = turning(s.points) > 0 ? 1 : -1; return { ...s, soft: true, kind: "facet", tint, points: s.points.map((p, i) => { const u = B.unit(s.points[(i + n - 1) % n], s.points[(i + 1) % n]); return add(p, [u[1] * out, -u[0] * out], w); }) }; }) });
/**
 * The youth on the Black Ridge (COS Ch. 45): lean, a little shorter than Damien, a braid nearly to the waist, full
 * sleeves, a vest, boots to the knee. The books give no name, so there is an outline here and nothing inside
 * it. fill is the colour of whatever is behind, tint the colour of the line.
 */
const YOUTH = { s: 0.96, w: [20, 13.4, 13.6], arm: 0.9, thigh: 0.88, skin: ["#ffffff", "#ffffff"], hair: "#ffffff", style: "braid", face: "fine", top: "#ffffff", hose: "#ffffff", boot: "#ffffff", tail: 0.12, wide: 0.34, stands: { feet: [[8, -4], [-6, -4]], hands: [[13, -48], [4, -56]], head: -4 } };
function youth({ fill = "#5b2a24", tint = LAMP.white, w = 1.1, ...own } = {}) {
  const art = person(YOUTH, { ...own, light: "none", fine: false, bare: true }), solid = { lines: [], structures: art.structures.filter((s) => s.kind !== "pen" && dist(...[0, Math.floor(s.points.length / 2)].map((i) => s.points[i])) > 2 * (own.scale || 1)) };
  // The braid hangs down the back in front of the sleeve, so that it is seen at all.
  const at = spots(YOUTH, own), size = (own.scale || 1) * YOUTH.s, d = own.flip ? -1 : 1, put = ([x, y]) => [at.neck[0] + x * size * d, at.neck[1] + y * size];
  const plait = (g) => f(P.limb([[-5, -7], [-8.6, 2], [-10.6, 13], [-10.4, 24], [-9, 33], [-8, 39]].map(put), [5.2, 6, 5.6, 5, 3.8, 0.6].map((v) => v * size + g)), g ? tint : fill);
  return group(grown(solid, w, tint), grown(solid, 0, fill), plait(w * 1.7), plait(0), P.strokes([[[-10.6, 2], [-6, 6]], [[-12.4, 11], [-8, 15]], [[-12.6, 20], [-8, 24]], [[-11, 29], [-7.6, 32]]].map((q) => q.map(put)), w * 1.5, tint));
}

// ---- round pictures ----
const inside = (points, ring) => {
  let out = points;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], side = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), was = out;
    out = [];
    was.forEach((p, n) => { const q = was[(n + 1) % was.length], sp = side(p), sq = side(q); if (sp >= 0) out.push(p); if (sp >= 0 !== sq >= 0) out.push(lerp(p, q, sp / (sp - sq))); });
  });
  return out;
};
// Head and shoulders in a disc of radius r. ground is its colour and rim the colour of the ring.
function roundel(who, { state, x = 0, y = 0, r = 30, flip = false, ground = ROCK.dark, rim = STEEL.dark, light = "lamp", from, tilt = 0 } = {}) {
  const k = look(who, state), size = r / (k.mitre ? 34 : k.style === "mane" ? 25 : 21), j = skeleton(k, { ...POSES.stand, head: tilt }), aim = [j.neck[0] + (k.style === "mane" ? -2 : 0.6), j.neck[1] - (k.mitre ? 12 : 6.4)], ring = K.ring(x, y, r, r, 28);
  const art = person(k, { light, from, bare: true, fine: r >= 16, head: tilt, x: x + (flip ? aim[0] : -aim[0]) * size, y: y - aim[1] * size, scale: size / k.s, flip }), structures = [];
  for (const s of art.structures) {
    if (s.points.every((p) => dist(p, [x, y]) < r - 0.2)) { structures.push(s); continue; }
    const { soft, ...rest } = s, points = inside(soft ? K.smooth(s.points, r / 5, true) : s.points, ring);
    if (points.length > 2) structures.push({ ...rest, points });
  }
  return group(rim && P.soft(P.circle(x, y, r * 1.08, 16), rim), f(P.circle(x, y, r, 16), ground), { structures, lines: [] });
}

const TINT = { ROCK, COLD, LAMP, FIRE, GOLD, STEEL, LEATHER };
module.exports = { LOOKS, STATES, POSES, THINGS, LIGHTS, TINT, person, layers, spots, inside, roundel, youth, crisp, mix };
