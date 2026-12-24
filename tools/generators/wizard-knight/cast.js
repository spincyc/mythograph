// The people of The Wizard Knight, for every sheet of the set.
//
//   person("able", { state: "boy", pose: "walk", x: 300, y: 560, scale: 0.6, flip: true })
//   roundel("idnn", { state: "queen", x: 700, y: 120, r: 34, ground: "#8fb6de" })   head and shoulders in a disc
//   spots("able", { ...the same options })    { hand, far, eye, crown, belt } as points of the sheet
//   gylf(), mani(), org(), cloud(), horse(), griffin(), dragon("setr"), kulili()    from cast-beasts.js, called from here
//
// Scale 1 is 100 units to a man of middling height, with the ground at y, and everybody is true
// to size beside everybody else at one scale: Idnn stands 84 high and King Gilling 300. They look
// to the right; flip turns them round. pose is "stand", "walk", "sit", "kneel", "reach", "strike",
// "point", "fly", or an object like those in POSES. to: [x, y] takes the near hand (left in the
// picture) to a point of the sheet as far as the arm goes, reach: [x, y] the far one. hold: a name
// from THINGS, a part drawn about 0, 0, or null for an empty hand; bare: true takes away shield and
// weapon. tilt turns the head. fine: true or false decides by hand whether eyes and mail are drawn in full.
//
// STATES says who changes in the books; the first state of each is the one you get without asking.
// A page stands beside each trait that the books give (I is The Knight, II The Wizard). Colours of
// cloth without a page are ours, and so is every plain face. GREEN.able belongs to Able alone.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { GOLD, GREEN, LAPIS, MADDER, OPAL, COPPER, ICE, STEEL, VELLUM } = require("./common");
const { POSES, DEVICES, THINGS, joints, figure, shield } = require("./cast-body");
const { f } = require("./cast-head");
const { shade, dist, group } = K;

const FAIR = ["#f3d2b0", "#d9a683"], TAN = ["#dfae85", "#b98159"], PALE = ["#fae8d8", "#dcbfb0"], GRAY = ["#cdbfae", "#9f9183"], GIANT = ["#d9b293", "#a97f63"];
const LEAF = ["#a9d08a", "#74a765"], FIRE = [COPPER.skin, COPPER.deep], GLASS = ["#a9d3ec", "#6ea6cf"], ROPE = "#c9a35c";
const MAN = [24, 17, 17], BIG = [29, 20, 19], SLIM = [20, 14, 15], WOMAN = [18.6, 12.4, 17], GIRL = [16.4, 11.4, 14.6], HUGE = [36, 34, 34];

// Two plates on the back like the wing cases of a beetle, for armour.
const wingCases = (t) => group([-1, 1].map((d) => group(P.soft([[d * 3, -80], [d * 17, -84], [d * 27, -68], [d * 28, -46], [d * 19, -24], [d * 9, -34]], t), P.pen([[d * 17, -82], [d * 21, -60], [d * 17, -30]], 1.4, { tint: GOLD.dark }))));

// The third arm of the smith, thrown up behind him.
const thirdArm = ([skin, hair]) => group(P.soft(P.limb([[18, -72], [40, -92], [34, -118], [32, -124]], [17, 14, 10, 7]), skin), P.strokes([[[30, -121], [26, -130]], [[33, -123], [32, -132]], [[36, -121], [39, -129]]], 1.6, "#221a1c"), P.strokes([[[34, -84], [30, -78]], [[41, -92], [46, -90]], [[33, -100], [28, -97]], [[40, -104], [45, -103]]], 1.3, hair));

const LOOKS = {
  // Very big and strong (I p. 66), as tall as Arnthor (II p. 848). No page says what colour his hair is; the brown is ours.
  able: { s: 1.12, w: BIG, skin: FAIR, hair: "#6b4426", style: "short", first: "man", states: {
    // Barefoot in gray wool, a belt with a leather pouch and a little knife with a wooden handle (I p. 29); the thorny orange branch that he makes into a bow (I ch. 1).
    boy: { s: 0.78, w: [18, 13, 14], style: "thick", wear: "tunic", top: "#a7a7a4", hose: "#8e8e8d", feet: "bare", belt: VELLUM.brown, pouch: "#8a5a32", knife: "#b98a52", hold: "branch", low: -30, headScale: 1.2 },
    // Plain clothes that Ulfa sewed (I pp. 64-66), a cloak and boots; bow, and Sword Breaker, a mace like a sword (I p. 320).
    man: { wear: "tunic", top: "#c7b48c", hose: "#7b6a55", shoe: VELLUM.dark, boots: "#54402f", belt: VELLUM.dark, hold: "breaker" },
    // The green helm and the plain green shield for the Queen of the Moss Aelf (I p. 238), before anybody has made him one of the gods' knights.
    knight: { wear: "mail", hose: STEEL.mail, shoe: STEEL.dark, hat: "cap", hatTint: GREEN.able, shield: { tint: GREEN.able }, hold: "breaker", belt: VELLUM.dark, cloak: "#8c7a5e" },
    // As he comes back: every fifth ring of his mail gold, a belt of gold mesh, a jewelled scabbard and Eterne (I pp. 422, 426); hair that leaves his temples (II p. 644); a black dragon on forest green (II p. 627).
    returned: { style: "thinning", wear: "mail", rings: GOLD.light, hose: STEEL.mail, shoe: STEEL.dark, belt: GOLD.leaf, mesh: true, scabbard: GOLD.dark, gems: [MADDER.red, LAPIS.mid, GREEN.able], hilt: GOLD.light, drawn: true, hold: "eterne", cloak: GREEN.able, shield: { tint: GREEN.able, device: "dragon", on: "#14191b" } },
    // The helm shut, with a black dragon on it (II p. 819).
    helmed: { wear: "mail", rings: GOLD.light, hose: STEEL.mail, shoe: STEEL.dark, belt: GOLD.leaf, mesh: true, scabbard: GOLD.dark, gems: [MADDER.red, LAPIS.mid, GREEN.able], drawn: true, hold: "eterne", hat: "helm", hatTint: GREEN.able, trim: GOLD.leaf, crest: "#14191b", cloak: GREEN.able, shield: { tint: GREEN.able, device: "dragon", on: "#14191b" } },
    // In Arnthor's dungeon (II ch. 35). The irons are the book's, the rags ours.
    prisoner: { w: [26, 16, 17], style: "thick", beard: "#5a3a22", wear: "tunic", top: "#9b9382", hose: "#7f776b", feet: "bare", irons: true, low: -30, skin: PALE, stands: { hands: [[8, -46], [-4, -45]], tilt: 8 } },
    // At the last fire, with nothing that shines but the mail (II ch. 40).
    spent: { style: "thinning", wear: "mail", rings: GOLD.light, hose: STEEL.mail, shoe: STEEL.dark, belt: GOLD.leaf, scabbard: GOLD.dark, drawn: true, hold: null, skin: PALE, stands: { tilt: 9 } },
    // ---- his ages, for the river of the timeline ----
    // The morning after the cave: shirt and trousers new from Ulfa's needle, and a bow that is almost a toy now (I pp. 66-68).
    grown: { style: "thick", wear: "tunic", top: "#e3d6b8", hose: "#9c8a6e", feet: "bare", belt: VELLUM.brown, hold: "bow", low: -30 },
    // On the Western Trader: a mail shirt with short sleeves that ends a little below the belt, and Sword Breaker (I pp. 128-133). The wound is drawn by the sheet.
    boarded: { style: "thick", wear: "mail", sleeve: "bare", hose: "#7b6a55", shoe: VELLUM.dark, boots: "#54402f", belt: VELLUM.dark, hold: "breaker", brow: "hard", low: -33 },
    // With Eterne above the clouds (I pp. 428-430): every fifth ring of the mail gold.
    falling: { style: "short", wear: "mail", rings: GOLD.light, hose: STEEL.mail, shoe: STEEL.dark, belt: GOLD.leaf, mesh: true, scabbard: GOLD.dark, gems: [MADDER.red, LAPIS.mid, GREEN.able], brow: "hard", hold: "eterne", drawn: true },
    // Out of the well in the grotto: full brown hair, the hauberk still brown with mud, the mesh belt, and no cloak (I pp. 421-422).
    grotto: { style: "thick", wear: "mail", mail: "#8f8a7c", hose: "#6d5f4c", shoe: VELLUM.dark, boots: "#4a3828", belt: GOLD.leaf, mesh: true, hold: null },
    // Twenty years older than his friends believe (II pp. 457-459, 644).
    risen: { style: "thinning", wear: "mail", rings: GOLD.light, hose: STEEL.mail, shoe: STEEL.dark, belt: GOLD.leaf, mesh: true, cloak: GREEN.able, brow: "hard", hold: null },
    // In irons at the bottom of the dungeon (II pp. 846-848). The beard and the rags are ours.
    chained: { w: [26, 16, 17], style: "thinning", beard: "#5a3a22", beardLong: 1.2, wear: "tunic", top: "#9b9382", hose: "#7f776b", feet: "bare", irons: true, low: -30, skin: PALE, brow: "hard", old: true, hold: null },
    // Washed, in his own mail again, and white in the face (II pp. 849-850).
    whitened: { style: "thinning", wear: "mail", rings: GOLD.light, hose: STEEL.mail, shoe: STEEL.dark, belt: GOLD.leaf, skin: ["#fbf1e8", "#d9c6bc"], brow: "hard", old: true, pink: false, hold: null },
    // At the last fire and at the river after it (II pp. 905-909), without and with the old helm: rusty iron, no crest.
    lastfire: { style: "thinning", wear: "mail", rings: GOLD.light, hose: STEEL.mail, shoe: STEEL.dark, belt: GOLD.leaf, skin: PALE, brow: "hard", old: true, hold: null },
    grim: { wear: "mail", rings: GOLD.light, hose: STEEL.mail, shoe: STEEL.dark, belt: GOLD.leaf, skin: PALE, hat: "helm", hatTint: "#8a5a3c", hold: null },
    // In Disiri's cave: the gray wool shirt and trousers, the belt, the pouch and the knife that he came in (I p. 29), and the size of a man.
    kept: { style: "thick", wear: "tunic", top: "#a7a7a4", hose: "#8e8e8d", feet: "bare", belt: VELLUM.brown, pouch: "#8a5a32", knife: "#b98a52", low: -30, hold: null },
    // At Bluestone, long before he is that knight: chain mail, and black dragons on helm and shield (I pp. 30, 32). The dragon on this helm has a neck and open jaws.
    phantom: { wear: "mail", rings: GOLD.light, hose: STEEL.mail, shoe: STEEL.dark, belt: GOLD.leaf, hold: null, hat: "helm", hatTint: GREEN.able, trim: GOLD.leaf, wyrm: "#14191b", cloak: GREEN.able, shield: { tint: GREEN.able, device: "dragon", on: "#14191b" } },
  } },
  // Queen of the Moss Aelf. Long legs, slender arms (II p. 866), eyes of yellow fire (I p. 64).
  disiri: { s: 1, w: [16.4, 11, 15], woman: true, skin: LEAF, hair: "#3f8d4c", hairLight: "#8dcf6d", style: "float", rise: 22, face: "sharp", glow: "#f6cf3e", lips: "#a8344a", pink: false, first: "queen", states: {
    // As she is: green as new leaves, a bold three-cornered face, lips like berries (I p. 64), hair twice the height of her head (I p. 365), fingers longer than his hand (II p. 866). The leaves she wears are ours.
    queen: { wear: "leaves", top: LEAF[0], hose: "bare", feet: "bare", sleeve: "bare", wrap: "#4f9a4e", fingers: 8, ears: "leaf" },
    // As she shows herself to a boy: a girl in green (I pp. 62-63). The brown hair and the face are ours.
    maid: { s: 0.93, w: WOMAN, skin: FAIR, hair: "#5b3b24", hairLight: "#8a6238", style: "long", face: "soft", glow: null, eye: "#3c8a4a", wear: "gown", top: "#8cbf6b", shoe: VELLUM.brown, pink: true, belt: GOLD.leaf },
    // In the shade of her cave, in a long robe and a mantle the colour of moss. Both are ours.
    robed: { woman: false, nose: "small", mouth: "calm", lips: null, wear: "gown", top: "#4b7f49", low: -3, flare: 5, sleeve: "#4b7f49", cloak: "#2f5a38", belt: "#8dae5a", feet: "bare", hose: "bare", fingers: 6, ears: "leaf" },
    // As a child at play in the garden of her palace (II p. 835), smaller than he is. The green frock is ours.
    child: { s: 0.64, w: [15, 13, 14], woman: false, headScale: 1.3, rise: 9, face: "soft", nose: "small", mouth: "smile", lips: null, wear: "gown", top: "#5f9f58", low: -14, hose: "#4f8a4c", sleeve: "#5f9f58", shoe: VELLUM.brown },
    // Through the old helm: a puppet of moss, mud and twigs (II pp. 905, 908).
    puppet: { skin: ["#7b5f43", "#54402e"], hair: "#6f8c46", hairLight: "#a5b566", rise: 8, glow: "#2a1c14", wear: "leaves", top: "#6d543c", wrap: "#7d8a45", hose: "bare", feet: "bare", sleeve: "bare", fingers: 9, mouth: "calm", lips: "#3a2a1e" },
    // After she has drunk his blood: a small woman with green eyes (II p. 908).
    woman: { s: 0.86, w: GIRL, skin: FAIR, hair: "#5b3b24", hairLight: "#8a6238", style: "long", face: "soft", glow: null, eye: "#3c8a4a", wear: "gown", top: "#8cbf6b", shoe: VELLUM.brown, pink: true },
  } },
  // Two of the Fire Aelf: the red of new copper from head to foot, hair that floats like flame, eyes of yellow fire (I pp. 163, 277). Uri is as slender as girls get (I p. 277).
  uri: { s: 0.93, w: [15, 9.6, 13.4], woman: true, skin: FIRE, hair: COPPER.skin, hairLight: OPAL.gold, style: "float", rise: 15, lean: 3, face: "sharp", glow: "#ffd84a", lips: OPAL.black, pink: false, feet: "bare", hose: "bare", first: "aelf", states: {
    aelf: { wear: "flames", top: COPPER.skin, sleeve: "bare", wrap: OPAL.crimson, light: OPAL.orange, ears: "leaf" },
  } },
  // Thin, with a burning oval of a face (I p. 243) and small white pointed teeth (II p. 518).
  baki: { s: 0.95, w: [16, 10, 14], woman: true, skin: FIRE, hair: COPPER.light, hairLight: OPAL.gold, style: "float", rise: 11, lean: -2, face: "soft", glow: "#ffd84a", lips: OPAL.black, pink: false, feet: "bare", hose: "bare", first: "aelf", states: {
    aelf: { wear: "flames", top: COPPER.skin, sleeve: "bare", wrap: OPAL.orange, light: OPAL.gold, ears: "leaf" },
    // As a slave with red hair in Ulfa's old gown (II ch. 10).
    slave: { skin: FAIR, hair: "#a8401f", hairLight: "#d9703a", style: "long", pink: true, glow: null, eye: "#8a6a1e", wear: "gown", top: "#8c6f56", belt: "#5b4332" },
  } },
  // Lost his wits and his strength to a giant's stone.
  berthold: { s: 1.02, w: [26, 19, 18], skin: TAN, first: "old", states: {
    // Thick hair of so dark a gray that it is almost black, a wound at the side of the head (I p. 34), a beard, and he shakes (I p. 34).
    old: { hair: "#4a484b", hairLight: "#7d7b80", style: "thick", beard: "#6b686b", beardLong: 1.9, old: true, bent: 8, wear: "tunic", top: "#8b6a48", hose: "#6d5b49", shoe: VELLUM.dark, belt: VELLUM.dark, hold: "staff" },
    // Blind, and a slave of the giants (II ch. 13).
    blind: { hair: "#6f6c70", hairLight: "#a5a2a8", style: "thick", beard: "#8c898c", beardLong: 1.9, old: true, blind: true, bent: 9, wear: "tunic", top: "#7f7362", hose: "#6d5b49", feet: "bare", belt: VELLUM.dark, hold: "staff" },
    // Whole again: black hair, and eyes that see (II p. 906).
    young: { s: 1.1, w: BIG, hair: "#1e191c", hairLight: "#544a52", style: "thick", beard: "#1e191c", beardLong: 1.2, beardDark: "#544a52", wear: "tunic", top: "#a0683c", hose: "#6d5b49", shoe: VELLUM.dark, belt: VELLUM.dark, hold: null },
  } },
  // The best of knights: mail, a steel coif, a helm with plumes, and a gold lion with bloody claws (I p. 66). Face and hair are ours.
  ravd: { s: 1.05, w: [27, 19, 18], skin: FAIR, wear: "mail", hose: STEEL.mail, shoe: STEEL.dark, coat: LAPIS.deep, belt: VELLUM.dark, hat: "coif", hatTint: STEEL.mail, style: "none", brow: "plain", mouth: "calm", hold: "sword", shield: { tint: LAPIS.deep, device: "lion", on: GOLD.leaf, claws: MADDER.red }, first: "knight", states: {
    knight: {}, helmed: { hat: "helm", hatTint: STEEL.light, plume: MADDER.red },
  } },
  // Blue eyes, yellow hair, and the nose that Toug broke (II pp. 490-491).
  svon: { s: 1.03, w: MAN, skin: FAIR, hair: "#e0b84e", hairLight: "#f7e08d", style: "page", eye: LAPIS.blue, first: "squire", states: {
    squire: { wear: "tunic", top: LAPIS.mid, hose: "#3e3f63", shoe: VELLUM.dark, boots: "#4a3527", belt: GOLD.dark, cuff: GOLD.leaf, collar: GOLD.leaf, hold: null, cloak: LAPIS.deep },
    // A swan on his shield (II p. 560). Its colours are ours.
    knight: { nose: "broken", wear: "mail", hose: STEEL.mail, shoe: STEEL.dark, coat: LAPIS.mid, belt: GOLD.dark, hold: "sword", shield: { tint: LAPIS.blue, device: "swan", on: VELLUM.white } },
  } },
  // Rather small, with a big hooked nose, a lantern jaw, one blind white eye and a squint in the other (I p. 201).
  pouk: { s: 0.88, w: [22, 17, 17], skin: TAN, hair: "#4b3a2d", style: "short", face: "jaw", nose: "hook", badEye: true, mouth: "smile", first: "sailor", states: {
    sailor: { wear: "tunic", top: "#c8b48a", hose: "#5d6b84", shoe: VELLUM.dark, belt: VELLUM.brown, low: -31, collar: MADDER.red },
    bearded: { beard: "#5b4735", beardLong: 1.2, wear: "tunic", top: "#8d7e67", hose: "#5a5146", shoe: VELLUM.dark, belt: VELLUM.brown, low: -30, apron: "#d9c9a4" },
  } },
  // Small, with thick tangled hair (II p. 447), in the clothes of a village boy (II p. 485).
  toug: { s: 0.86, w: [20, 14.6, 15], skin: FAIR, hair: "#a8743c", hairLight: "#d3a564", style: "thick", headScale: 1.1, first: "boy", states: {
    boy: { wear: "tunic", top: "#9c7a4e", hose: "#77684f", shoe: VELLUM.brown, belt: VELLUM.dark, low: -30 },
    // The green shield with a white griffin (II p. 485), and Sword Breaker, which Able lends him.
    squire: { wear: "tunic", top: "#9c7a4e", hose: "#77684f", shoe: VELLUM.brown, belt: VELLUM.dark, low: -30, hold: "breaker", shield: { tint: GREEN.moss, device: "griffin", on: VELLUM.white, size: 1 } },
  } },
  // Like a man of thin blue glass, wild white hair, a tangled blue beard to the knees (I p. 140), and eyes that are a high wind on a dark night (I p. 154).
  garsecg: { s: 1.06, w: SLIM, skin: GLASS, hair: "#f2f6f8", hairLight: "#ffffff", style: "wild", beard: "#4d86c6", beardLong: 4.4, beardDark: LAPIS.deep, browTint: "#4d86c6", old: true, pink: false, glow: "#23264d", wear: "gown", top: "#7fb4da", sleeve: "#8fc1e2", shadow: "#4f86b8", feet: "bare", low: -4 },
  // Middle-aged and so short that one sees it when he sits, with thin lips (I pp. 299-300).
  beel: { s: 0.84, w: [21, 17, 17], skin: FAIR, hair: "#7f7468", style: "thinning", mouth: "grim", lips: "#8a5a4a", beard: null, old: true, wear: "gown", top: MADDER.red, shoe: VELLUM.dark, collar: "#efe6d2", belt: GOLD.leaf, wide: 0.7, hemTint: GOLD.leaf, low: -3, flare: 4 },
  // His daughter: small, about sixteen, with a doe's dark eyes (I pp. 21, 299) and a mane of long dark hair (I p. 340).
  idnn: { s: 0.84, w: GIRL, woman: true, skin: PALE, hair: "#33222a", hairLight: "#6b4a55", style: "long", eye: "#2a1a18", headScale: 1.12, first: "lady", states: {
    lady: { wear: "gown", top: "#c9718a", shoe: VELLUM.dark, belt: GOLD.leaf, collar: GOLD.light, wide: 0.7, low: -2 },
    // Queen of the giants, in black velvet and diamonds (II ch. 24).
    queen: { wear: "gown", top: "#2b2431", shadow: "#17121d", shoe: "#17121d", belt: "#e9f1f4", collar: "#e9f1f4", wide: 0.9, hat: "diadem", hatTint: "#dfe8ee", low: -1, flare: 9 },
  } },
  // Three fingers shorter than Able, in a pointed cap of steel (I p. 326), a tree on his shield (II p. 560). Its colours are ours.
  garvaon: { s: 1.08, w: [27, 19, 18], skin: TAN, hair: "#5b4a3a", style: "short", brow: "hard", mustache: true, beard: "#5b4a3a", beardLong: 0.7, wear: "mail", hose: STEEL.mail, shoe: STEEL.dark, coat: "#7d5a34", belt: VELLUM.dark, hat: "cap", hatTint: STEEL.light, hold: "sword", shield: { tint: GOLD.leaf, device: "tree", on: GREEN.deep } },
  // The giants. No page gives a height; a tall man on a big horse comes no higher than the waist (I p. 81). Claws for nails, ears too big, hair like new rope on arms, back and legs (I p. 82); pale eyes too big and too close, a splayed nose, black lips, crooked tusks (I p. 81).
  gilling: { s: 3, w: [35, 38, 36], belly: 6, skin: GIANT, hair: "#b08d4a", style: "short", face: "fat", jowls: true, headScale: 1.3, ears: "big", nose: "splay", eye: "#dfe6e4", brow: "hard", mouth: "smile", claws: true, furry: ROPE, wear: "gown", top: "#8c2f3d", shadow: "#5f1c29", sleeve: "bare", feet: "bare", belt: GOLD.leaf, collar: GOLD.leaf, low: -5, hat: "spikes", hatTint: STEEL.dark, first: "enthroned", states: {
    enthroned: {},
    // Pale of hand and brow (II pp. 627, 629), with sweat on his face (II p. 560) and the hair of all giants, the colour of new rope (I p. 82).
    pale: { skin: ["#e3d6cd", "#ad9c98"], hair: ROPE, hairLight: "#ecd08a", pink: false },
    // The same head among his own giants, who are monstrous and look like children about him (II p. 495): as large as that asks for. Bearskin, hide and iron are ours.
    vast: { s: 4, w: [44, 54, 52], belly: 4, skin: ["#e3d6cd", "#ad9c98"], hair: ROPE, hairLight: "#ecd08a", pink: false, wear: "tunic", top: "#5d4634", shadow: "#3a2a22", open: false, low: -19, flare: 4, hose: "bare", belt: STEEL.dark, collar: "#a08a6c", cloak: "#4a4038", clasp: STEEL.light, cloakLow: -16 },
  } }, // So fat and large that the others look like children, a round sweating face, a crown of iron spikes (II pp. 495-496).
  angrborn: { s: 2.4, w: HUGE, belly: 3, skin: GIANT, hair: ROPE, style: "wild", headScale: 1.24, ears: "big", nose: "splay", eye: "#dfe6e4", mouth: "tusks", claws: true, furry: ROPE, wear: "cloth", top: GIANT[0], sleeve: "bare", wrap: "#7a5f45", hose: "bare", feet: "bare", belt: VELLUM.dark, first: "bare", states: {
    bare: {}, clad: { wear: "tunic", top: "#6a5442", shadow: "#46362c", low: -27, open: false }, // The hide is ours.
  } },
  // Lean, stern and close-mouthed, with a golden staff (II pp. 496, 602). The black robe is in the books, its cut is ours.
  thiazi: { s: 2.5, w: [25, 18, 19], skin: ["#c3b6a8", "#8f8379"], hair: "#8b8a8d", hairLight: "#bdbcc0", style: "thinning", face: "thin", headScale: 1.2, ears: "big", nose: "long", eye: "#dfe6e4", brow: "hard", mouth: "grim", claws: true, wear: "gown", top: "#26222c", shadow: "#131118", shoe: "#131118", wide: 1, hold: "goldstaff", low: -2 },
  // Snow-white skin and the eyes of an owl (I p. 35).
  schildstarr: { s: 2.7, w: HUGE, skin: ["#f2f3f1", "#c1c8ca"], hair: "#d8c089", style: "wild", headScale: 1.2, ears: "big", nose: "broken", glow: "#f0a52c", mouth: "tusks", pink: false, claws: true, furry: "#d8c089", wear: "cloth", top: "#f2f3f1", sleeve: "bare", wrap: "#5a5f6b", hose: "bare", feet: "bare", belt: VELLUM.dark, hold: "spear", first: "raider", states: {
    raider: {},
    // At the iron door: a great bearded face like the head of a drum, with scars, pocks and warts, a broken nose and blazing eyes (II p. 584). The hide is ours.
    bearded: { face: "fat", headScale: 1.34, beard: "#b99a5c", beardLong: 1.5, beardDark: "#8d713d", brow: "hard", mouth: "grim", scar: [[-4.6, -15], [-0.6, -9], [-2, -4]], wear: "tunic", top: "#5a5f6b", shadow: "#3b404c", low: -27, open: false },
  } },
  // As tall as Able, erect, a face of hard flat planes (II pp. 825, 848), eyes as black as a storm (II p. 822). The nykr is his device.
  arnthor: { s: 1.12, w: BIG, skin: PALE, hair: "#2b262b", hairLight: "#5a5059", style: "page", face: "hard", brow: "hard", mouth: "grim", eye: "#0c0a10", wear: "gown", top: "#4c2a5e", shadow: "#2f173d", shoe: VELLUM.dark, belt: GOLD.leaf, collar: GOLD.leaf, hemTint: GOLD.leaf, cloak: "#7b1f30", low: -5, flare: 4, hat: "crown", hatTint: GOLD.leaf },
  // Much smaller than the king, in white velvet, a crown of diamonds and red gold (II p. 825), hair like yellow roses and a high colour (II p. 796).
  gaynor: { s: 0.88, w: [17.6, 11.4, 16.4], woman: true, skin: PALE, hair: "#ecc452", hairLight: "#fbe79b", style: "long", eye: LAPIS.blue, wear: "gown", top: "#f7f1e6", shadow: "#d3c7bb", shoe: VELLUM.worn, belt: GOLD.leaf, collar: GOLD.leaf, wide: 1, hat: "crown", hatTint: "#e59a52", low: -1, flare: 8 },
  // Taller than Able, slender as a willow, long in the neck and the legs, jet-black hair, a gold coronet (II p. 771).
  morcaine: { s: 1.17, w: [17, 10.6, 15], woman: true, skin: ["#fdf6ef", "#dccfcd"], hair: "#121016", hairLight: "#494153", style: "long", face: "sharp", eye: "#0c0a10", lips: "#9c1f34", pink: false, first: "princess", states: {
    princess: { wear: "gown", top: "#7a1f3f", shadow: "#4e1129", shoe: "#2b0c17", belt: GOLD.leaf, collar: GOLD.leaf, hat: "coronet", hatTint: GOLD.leaf, low: -1, flare: 7 },
    // What the old helm shows below the hem (II ch. 32).
    serpent: { wear: "gown", top: "#7a1f3f", shadow: "#4e1129", shoe: "#2b0c17", belt: GOLD.leaf, collar: GOLD.leaf, hat: "coronet", hatTint: GOLD.leaf, low: -20, flare: 5, tail: true },
  } },
  // Strong, as sharp of feature as a fox, and crowned with fire that burns (II p. 877). The clothes are ours.
  lothur: { s: 1.12, w: [26, 17, 17], skin: ["#f1c79e", "#cd9063"], hair: "#a3401d", hairLight: "#e0793a", style: "short", face: "sharp", nose: "long", mouth: "smile", eye: "#a5561b", fire: true, wear: "tunic", top: "#3c2b4d", hose: "#241a30", shoe: "#1a1220", boots: "#1a1220", belt: OPAL.orange, cloak: OPAL.ember, hemTint: OPAL.orange },
  // One eye. The clothes change with the world that he walks in.
  valfather: { s: 1.16, w: [27, 19, 18], skin: FAIR, hair: "#b9bcc2", hairLight: "#eceef0", style: "page", oneEye: true, old: true, beard: "#cfd2d6", beardLong: 2.3, first: "wanderer", states: {
    // On the roads of Mythgarthr: a gray cloak, a wide hat and a staff (II p. 663).
    wanderer: { wear: "gown", top: "#6f7683", shadow: "#4c525f", shoe: VELLUM.dark, cloak: "#8d939d", clasp: STEEL.light, hat: "hat", hatTint: "#737a86", hold: "staff", low: -8 },
    // In Skai: a hand lost in his beard, a spear, a horned helmet that is his crown (II p. 765).
    king: { wear: "mail", hose: STEEL.mail, shoe: STEEL.dark, coat: LAPIS.blue, belt: GOLD.leaf, cloak: LAPIS.deep, hat: "horned", hatTint: GOLD.leaf, hold: "spear" },
  } },
  // White wings larger than a ship's biggest sail, armour, and eyes of sky without white or pupil (I pp. 278-280).
  michael: { s: 1.24, w: BIG, skin: ["#fbe3c4", "#dcb48f"], hair: "#f0d489", hairLight: "#fff3c4", style: "page", glow: "#7fc0f2", void: true, pink: false, wear: "mail", mail: "#e9e4d0", rings: GOLD.light, hose: "#e9e4d0", shoe: GOLD.leaf, belt: GOLD.leaf, wings: 96, hold: null },
  // Able's head comes no higher than her chin (I p. 429).
  alvit: { s: 1.38, w: [20, 13, 17], woman: true, skin: FAIR, hair: "#f0cd6b", hairLight: "#fff0b0", style: "long", eye: LAPIS.blue, mouth: "smile", wear: "mail", mail: "#cdd9e0", hose: "#cdd9e0", shoe: STEEL.dark, coat: "#f3f1ea", belt: GOLD.leaf, hold: "spear", hat: "horned", hatTint: "#dfe6ea" },
  // An old lady with a distaff, and too many teeth, as sharp as razors (I p. 27).
  parka: { s: 0.92, w: [19, 16, 18], woman: true, skin: GRAY, hair: "#e7e3da", hairLight: "#ffffff", style: "bun", old: true, mouth: "teeth", nose: "long", bent: 7, pink: false, wear: "gown", top: "#54506b", shadow: "#383450", shoe: VELLUM.dark, apron: "#cbbfae", hold: "distaff", low: -2 },
  // Earl Marshal: fat and bald (II ch. 29), hooded eyes (II p. 814).
  escan: { s: 0.98, w: [27, 27, 24], belly: 5, skin: FAIR, hair: "#a49a8e", style: "tonsure", face: "fat", jowls: true, old: true, browTint: "#8b8177", wear: "gown", top: "#3f5a3f", shadow: "#283c2b", shoe: VELLUM.dark, belt: GOLD.dark, collar: GOLD.leaf, wide: 0.8, low: -4, flare: 3 },
  // The Osterling captain who comes for Celidon's gate: a flat face, fanciful armor and an excellent sword (II ch. 38). His people are dark, with little eyes, and their armor gives them the look of bugs (II p. 883).
  ironmouth: { s: 1.02, w: [27, 19, 18], skin: ["#a87a58", "#7d573e"], hair: "#1e191c", hairLight: "#4d444b", style: "short", face: "hard", nose: "splay", eye: "#0c0a10", brow: "hard", mouth: "grim", mustache: true, wear: "mail", mail: "#6b3a34", rings: GOLD.leaf, hose: "#54302d", shoe: "#2b1a1a", coat: "#8e2f2a", belt: GOLD.leaf, hat: "horned", hatTint: "#8e2f2a", hold: "sword", back: wingCases("#74241f") },
  // Bent, so that he cranes his neck to look up (I p. 252; II p. 483). Able straightens him (II p. 907).
  uns: { s: 0.98, w: [23, 17, 16], skin: TAN, hair: "#5b4a37", style: "thick", first: "bent", states: {
    bent: { s: 0.9, bent: 17, wear: "tunic", top: "#867254", hose: "#6d5f4e", feet: "bare", belt: "#5b4332", low: -30, stands: { tilt: -12 } },
    straight: { wear: "tunic", top: "#867254", hose: "#6d5f4e", feet: "bare", belt: "#5b4332", low: -32 },
  } },
  // Berthold's betrothed, a slave among the giants; young again with hair the colour of ripe corn and laughing eyes (II p. 906).
  gerda: { s: 0.9, w: WOMAN, woman: true, skin: FAIR, first: "old", states: {
    old: { skin: GRAY, hair: "#cfc8ba", hairLight: "#f1ede2", style: "bun", old: true, bent: 6, wear: "gown", top: "#7d7466", shoe: VELLUM.dark, hat: "kerchief", hatTint: "#b9ad97", mouth: "calm" },
    young: { hair: "#e6bd52", hairLight: "#fbe59a", style: "long", mouth: "smile", wear: "gown", top: "#7d95b8", shoe: VELLUM.brown, belt: VELLUM.brown },
    // The prettiest girl Berthold ever saw (I p. 41), with flaxen hair and merry eyes (II p. 866). The plaits are ours.
    maiden: { hair: "#ecc65e", hairLight: "#fff0b4", style: "plaits", face: "soft", eye: "#3f7fb0", mouth: "smile", wear: "gown", top: "#4f7fb5", shadow: "#345a86", collar: "#fbf4e2", shoe: VELLUM.brown, belt: VELLUM.brown },
  } },
  // Toug's sister, who sews Able his clothes (I pp. 64-66). Her looks are ours.
  ulfa: { s: 0.93, w: WOMAN, woman: true, skin: FAIR, hair: "#8c5a2f", hairLight: "#c08a4d", style: "bun", wear: "gown", top: "#6f86a3", shoe: VELLUM.brown, belt: VELLUM.brown, apron: "#ece1c6" },
  // ---- the people of Utgard ----
  // The giant smith: as wide as he is high, with three arms (II p. 621). The apron and the soot are ours.
  logi: { s: 2.4, w: [54, 48, 46], belly: 11, skin: ["#b98a6c", "#855c46"], hair: "#8f6d38", style: "wild", headScale: 1.4, ears: "big", nose: "splay", eye: "#dfe6e4", brow: "hard", mouth: "tusks", pink: false, claws: true, furry: "#a8843f", wear: "cloth", top: "#b98a6c", sleeve: "bare", wrap: "#4a3222", hose: "bare", feet: "bare", belt: VELLUM.dark, low: -27, hold: () => THINGS.sword(26), back: thirdArm(["#a67a5e", "#a8843f"]), stands: { hands: [[46, -52], [-44, -92]] }, first: "bare", states: { bare: {}, clad: { wear: "tunic", top: "#5a4032", shadow: "#3a2820", low: -27, open: false } } },
  // The king's two champions with swords as long as lances, Skoel's in one hand and Bitergarm's in both (II p. 566). Beard, scars and cloth are ours; Mani calls Bitergarm the ugly one.
  skoel: { s: 2.45, w: HUGE, belly: 2, skin: GIANT, hair: "#b98a3e", style: "wild", beard: "#a87a34", beardLong: 1.7, headScale: 1.24, ears: "big", nose: "splay", eye: "#dfe6e4", brow: "hard", claws: true, furry: ROPE, wear: "cloth", top: GIANT[0], sleeve: "bare", wrap: "#5d4a5e", hose: "bare", feet: "bare", belt: VELLUM.dark, hold: "sword", first: "bare", states: { bare: {}, clad: { wear: "tunic", top: "#6b5566", shadow: "#463744", low: -27, open: false } } },
  bitergarm: { s: 2.4, w: [39, 35, 34], belly: 7, skin: ["#c7a284", "#957257"], hair: "#8f7a45", style: "none", face: "jaw", jowls: true, headScale: 1.3, ears: "big", nose: "broken", eye: "#dfe6e4", brow: "hard", mouth: "tusks", pink: false, scar: [[-4, -15], [0, -9], [-1.4, -4]], claws: true, furry: ROPE, wear: "cloth", top: "#c7a284", sleeve: "bare", wrap: "#6b3b30", hose: "bare", feet: "bare", belt: VELLUM.dark, hold: "sword", first: "bare", states: { bare: {}, clad: { wear: "tunic", top: "#74473a", shadow: "#4c2d27", low: -27, open: false } } },
  // Captain of the guards, twice as tall as the tallest man, with a spear longer than a lance (II ch. 6). The rest is ours.
  thrym: { s: 2.5, w: HUGE, skin: GIANT, hair: "#9c7c3c", style: "thick", beard: "#9c7c3c", beardLong: 1.2, headScale: 1.2, ears: "big", nose: "hook", eye: "#dfe6e4", brow: "hard", claws: true, furry: ROPE, wear: "mail", mail: "#6d7683", hose: "#5a4a38", shoe: VELLUM.dark, belt: VELLUM.dark, hold: "spear" },
  // Tall and gaunt, a white face, lank black hair to the waist, large dark eyes, black rags (II pp. 671, 696).
  lynnet: { s: 1.04, w: [17, 10.4, 14.6], woman: true, skin: ["#fbf5f0", "#d8c9c6"], hair: "#17141b", hairLight: "#4a4555", style: "long", face: "thin", headScale: 1.06, eye: "#120d12", lips: "#8f5f5c", pink: false, wear: "gown", top: "#2f2a34", shadow: "#19161d", feet: "bare", low: -4, flare: 3, cloak: "#17141b", cloakLow: -43, clasp: "#17141b" },
  // Her daughter, small and painfully thin, whose head comes nearly to Toug's chin (II p. 614), ragged and black with charcoal (II p. 650).
  etela: { s: 0.72, w: [14.6, 10, 12.4], woman: true, skin: ["#c9ab92", "#7c6456"], hair: "#33282a", hairLight: "#6d5b58", style: "thick", face: "thin", headScale: 1.16, eye: "#2a1a18", pink: false, wear: "gown", top: "#5b524c", shadow: "#37302e", feet: "bare", low: -4.4, flare: 3 },
  // A blind slave at the forge: a homely thin face, empty sockets, broad shoulders and arms thick with muscle (II pp. 618-619). The apron is ours.
  vil: { s: 1, w: [30, 19, 17], skin: TAN, hair: "#6b563f", style: "short", face: "thin", nose: "hook", glow: "#3a211c", void: true, mouth: "smile", wear: "tunic", top: "#7f6b52", sleeve: "bare", hose: "#5a4c3e", feet: "bare", belt: VELLUM.dark, apron: "#5f4029", low: -28, hold: "hammer" },
  // Mother of Bold Berthold, a peasant woman and fair (II p. 692). Hair and dress are ours.
  mag: { s: 0.92, w: WOMAN, woman: true, skin: FAIR, hair: "#5e3f28", hairLight: "#93683f", style: "long", mouth: "smile", wear: "gown", top: "#a9744c", feet: "bare", belt: VELLUM.brown, apron: "#ece1c6", low: -4, first: "plain", states: {
    plain: {},
    // At home, as wife of the headman (II p. 693). The kerchief is ours.
    wife: { style: "short", hat: "kerchief", hatTint: "#f1e7cf", hair: "#7a4a2a", hairLight: "#b0713f", mouth: "calm", top: "#8f4f3a" },
  } },
  // The dead of Goldenlawn: a grave old lord with a white mustache and scars, and a gay lady in gray like a wild dove (II p. 689).
  leifr: { s: 1.02, w: [24, 19, 18], skin: FAIR, hair: "#dcd8d0", hairLight: "#ffffff", style: "page", old: true, mustache: "#f6f3ec", mouth: "calm", scar: [[-3.4, -9], [-0.6, -5]], wear: "gown", top: "#8a5a2c", shadow: "#5e3b1c", shoe: VELLUM.dark, belt: GOLD.leaf, collar: GOLD.leaf, low: -5 },
  lis: { s: 0.84, w: WOMAN, woman: true, skin: PALE, hair: "#c9c5bf", hairLight: "#ffffff", style: "bun", face: "soft", old: true, mouth: "smile", wear: "gown", top: "#a9adb5", shadow: "#7d828d", shoe: VELLUM.dark, collar: VELLUM.white, wide: 0.8 },
  // Lord Beel's herald: oldish and heavy, a black spade beard, a tabard (I p. 297). Its colours are ours.
  crol: { s: 1, w: [27, 25, 22], belly: 4, skin: FAIR, hair: "#2a2428", style: "tonsure", beard: "#1e191c", beardLong: 1.6, beardDark: "#544a52", old: true, wear: "tunic", top: MADDER.red, sleeve: GOLD.leaf, hose: "#3e3f63", shoe: VELLUM.dark, belt: GOLD.leaf, collar: GOLD.leaf, low: -28 },
  // One of Beel's men. The books dress none of them.
  guard: { s: 1, w: MAN, skin: TAN, hair: "#5b4a3a", style: "short", first: "sword", states: {
    sword: { wear: "mail", hose: STEEL.mail, shoe: STEEL.dark, coat: MADDER.dark, belt: VELLUM.dark, hat: "coif", hatTint: STEEL.mail, hold: "sword" },
    bow: { wear: "tunic", top: MADDER.dark, hose: "#5a5146", shoe: VELLUM.dark, boots: "#4a3527", belt: VELLUM.dark, hat: "cap", hatTint: STEEL.dark, farHold: "bow", hold: null },
  } },
  // ---- those who had the two swords ----
  // King of the Fire Aelf, a man out of Mythgarthr, and the smith who forged Eterne (I p. 75). No page says how he looks; the arms, the beard and the apron are ours.
  weland: { s: 1.06, w: [31, 21, 19], skin: TAN, hair: "#2f2521", hairLight: "#6a5347", style: "thick", face: "hard", brow: "hard", beard: "#2f2521", beardLong: 1.3, wear: "tunic", top: "#c8a878", sleeve: "bare", hose: "#5d4a3c", shoe: "#2f241d", apron: "#7a4a2b", belt: VELLUM.dark },
  // The last to bear Eterne before Able (II p. 440), in the mail whose every fifth ring is gold (II p. 525). The rest is ours.
  skoll: { s: 1.05, w: BIG, skin: PALE, hair: "#b98f4d", hairLight: "#e4c682", style: "page", brow: "hard", wear: "mail", rings: GOLD.light, hose: STEEL.mail, shoe: STEEL.dark, belt: GOLD.leaf, mesh: true, cloak: "#8a3140", hold: "eterne" },
  // The Knight of the Leopards: twenty-four, wide in the shoulders, a rampant leopard on a helm of spotted gilt (II pp. 523, 528), leopards on his shield (II p. 893). The face is ours.
  leort: { s: 1.05, w: [30, 19, 18], skin: FAIR, hair: "#c99a48", hairLight: "#f0cf85", style: "page", eye: LAPIS.blue, wear: "mail", hose: STEEL.mail, shoe: STEEL.dark, coat: "#2a2527", belt: GOLD.leaf, cloak: "#dba53f", shield: { tint: "#2a2527", device: "leopard", on: "#e8b545" } },
  // One of the hundred young Daughters of Angr who guard Queen Idnn, larger than their men (II pp. 763, 865). Face, braids and clothes are ours.
  skjaldmey: { s: 2.55, w: [27, 19, 23], woman: true, skin: ["#efd2b8", "#c79f84"], hair: "#d8b04e", hairLight: "#f5dd93", style: "long", headScale: 1.1, eye: LAPIS.blue, brow: "hard", wear: "tunic", top: "#6d5a7e", low: -20, hose: "#5a4a3d", shoe: VELLUM.dark, belt: GOLD.dark, hat: "coronet", hatTint: STEEL.mail },
  // The last of six brothers, in a black helm (II p. 874) and heavy mail (II p. 905). The red coat is ours.
  black_caan: { s: 1.08, w: BIG, skin: ["#c69a68", "#977045"], hair: "#17141a", style: "short", wear: "mail", mail: "#4b4f5a", rings: "#8f98a3", hose: "#3a3d47", shoe: "#1d1c22", coat: "#7d2620", belt: GOLD.dark, hat: "helm", hatTint: "#1c1b22", trim: GOLD.dark, hold: "sword", first: "red", states: {
    red: {},
    // Black is the color that names him, as red names the first of his brothers (II p. 874).
    black: { mail: "#34343d", rings: "#6b6b78", hose: "#24242b", shoe: "#121116", coat: "#17161c", belt: "#4a4a55", hatTint: "#121116", trim: "#5d5d69" },
  } },
  // The Knight of the Golden Sun: a head for size only with the giants' daughter, in gilded armour, with a golden helm that he will not take off (II p. 547) and a golden sun on a blue shield (II p. 551).
  woddet: { s: 1.2, w: [32, 22, 20], skin: FAIR, hair: "#8a6238", style: "short", brow: "plain", mouth: "calm", wear: "mail", mail: "#e0b344", rings: GOLD.light, hose: "#cf9f35", shoe: GOLD.old, coat: LAPIS.blue, belt: GOLD.old, hat: "helm", hatTint: GOLD.leaf, trim: GOLD.pale, hold: "sword", shield: { tint: LAPIS.blue, device: "sun", on: GOLD.leaf } },
  // The Black Knight: black armour, and a man's skull on his helm (II p. 580). Under it an old duke with white hair and beard (II p. 582) and hard blue eyes. The gray cloak is ours.
  marder: { s: 1.06, w: [27, 19, 18], skin: PALE, hair: "#e9e7e2", hairLight: "#ffffff", style: "page", beard: "#efeeea", beardLong: 1.4, eye: LAPIS.mid, brow: "hard", old: true, wear: "mail", mail: "#4a4a55", hose: "#383842", shoe: "#1d1c22", belt: STEEL.dark, cloak: "#5d6069", first: "duke", states: {
    duke: { hold: "sword" }, helmed: { hat: "helm", hatTint: "#2a2932", hold: null, shield: { tint: "#2a2932" } },
  } },
  // ---- the families ----
  // Able's older brother in America (I p. 9). No page says how he looks; the family's brown hair and the shirt are ours.
  ben: { s: 1.02, w: MAN, skin: FAIR, hair: "#6b4426", hairLight: "#99683c", style: "short", mouth: "smile", wear: "tunic", top: "#a8463c", shadow: "#74302c", hose: "#46618c", shoe: "#5b4332", collar: "#f0e6cf", low: -38, open: false },
  // Berthold's brother, who grew up as Ben's (II p. 437). His black hair and strong brow are Berthold's (II p. 906); the shirt is ours.
  lost_able: { s: 1, w: MAN, skin: PALE, hair: "#1e191c", hairLight: "#544a52", style: "short", face: "thin", brow: "hard", mouth: "calm", pink: false, wear: "tunic", top: "#e7ebee", shadow: "#a9b4bd", hose: "#46618c", shoe: "#5b4332", low: -38, open: false },
  // Their father kept a hardware store (I pp. 297, 304). The face and the apron are ours.
  ables_father: { s: 1, w: [25, 19, 18], skin: FAIR, hair: "#6f5640", hairLight: "#a88a68", style: "thinning", mustache: "#6f5640", mouth: "smile", old: true, wear: "tunic", top: "#f0ead9", shadow: "#b9b09b", hose: "#4d4a46", shoe: "#3a2f28", collar: "#3f5f86", apron: "#4f6f5a", low: -38, hold: "hammer" },
  // Headman of Griffinsford, who wrestled a bull and seemed taller than he was (II p. 889). Hair and beard follow from his name.
  berthold_black: { s: 1.06, w: [31, 22, 19], skin: TAN, hair: "#19151a", hairLight: "#4c434b", style: "short", face: "hard", brow: "hard", beard: "#19151a", beardLong: 1.7, beardDark: "#4c434b", wear: "tunic", top: "#7a3b2a", shadow: "#4f241b", hose: "#54463a", shoe: VELLUM.dark, boots: "#3d2c21", belt: VELLUM.dark, collar: GOLD.old, hold: null },
  // Kings before Arnthor, and the prince who was Beel's father (I pp. 301, 305). No page describes one of them.
  pholsung: { s: 1.08, w: [27, 20, 19], skin: FAIR, hair: "#e9e5dc", hairLight: "#ffffff", style: "page", old: true, beard: "#efece4", beardLong: 2.4, brow: "hard", wear: "gown", top: "#3f4f7d", shadow: "#29345a", shoe: VELLUM.dark, belt: GOLD.leaf, collar: GOLD.leaf, hemTint: GOLD.leaf, cloak: "#7b1f30", hat: "crown", hatTint: GOLD.leaf, low: -4 },
  uthor: { s: 1.12, w: BIG, skin: FAIR, hair: "#3a3034", hairLight: "#7a6a70", style: "page", face: "hard", brow: "hard", beard: "#3a3034", beardLong: 1.1, beardDark: "#7a6a70", mouth: "calm", wear: "gown", top: "#7b1f30", shadow: "#511420", shoe: VELLUM.dark, belt: GOLD.leaf, collar: GOLD.leaf, hemTint: GOLD.leaf, hat: "crown", hatTint: GOLD.leaf, low: -4 },
  beels_father: { s: 0.92, w: [23, 18, 18], skin: FAIR, hair: "#8c7c6b", style: "page", mustache: "#8c7c6b", mouth: "calm", old: true, wear: "gown", top: "#8d5b2e", shadow: "#5f3b1c", shoe: VELLUM.dark, belt: GOLD.leaf, collar: "#efe6d2", hat: "coronet", hatTint: GOLD.leaf, low: -4 },
  // The dragon of Muspel in the shape of a woman (I p. 145; II p. 773). The books do not say what shape; her daughter's hair and height are lent to her, and the eyes are ours.
  dragon_mother: { s: 1.17, w: [17.6, 11, 16], woman: true, skin: ["#f7dcc6", "#cf9f8d"], hair: "#1a1016", hairLight: "#8b2a2c", style: "long", face: "sharp", glow: "#ffb52e", lips: "#a01d2a", pink: false, brow: "hard", wear: "gown", top: "#c23a22", shadow: "#7f1f1a", shoe: "#2b0c17", belt: GOLD.leaf, collar: OPAL.gold, low: -1, flare: 8 },
  // Mother of all the Angrborn (I p. 19), of Ymir's blood (II p. 575), and one of his living parts, from whom their kings come (II p. 437). Their looks are ours.
  angr: { s: 2.7, w: [31, 24, 28], woman: true, skin: ["#d5c4bd", "#9c8a8a"], hair: "#c7a45a", hairLight: "#ecd596", style: "long", headScale: 1.16, ears: "big", eye: "#dfe6e4", brow: "hard", mouth: "grim", pink: false, wear: "gown", top: "#4c5d7a", shadow: "#303d57", feet: "bare", belt: VELLUM.dark, collar: STEEL.light, low: -3 },
  bergelmir: { s: 3.1, w: [38, 34, 34], skin: ["#d3e4ec", "#8fb0c4"], hair: "#f4f8fa", hairLight: "#ffffff", style: "wild", beard: "#e6eff4", beardLong: 1.8, beardDark: "#9dbccd", headScale: 1.24, ears: "big", nose: "splay", eye: "#4d86c6", brow: "hard", old: true, pink: false, claws: true, wear: "cloth", top: "#d3e4ec", sleeve: "bare", wrap: "#5f7f99", hose: "bare", feet: "bare", belt: "#34506a" },
  // Bigger than a horse twice over, and kinder than his son (I p. 397). The rest is every giant's.
  hymir: { s: 2.4, w: HUGE, belly: 4, skin: GIANT, hair: ROPE, hairLight: "#ecd08a", style: "thick", beard: "#b98f48", beardLong: 1.3, headScale: 1.24, ears: "big", nose: "splay", eye: "#dfe6e4", brow: "plain", claws: true, furry: ROPE, wear: "cloth", top: GIANT[0], sleeve: "bare", wrap: "#6d5a48", hose: "bare", feet: "bare", belt: VELLUM.dark },
  hyndle: { s: 2.3, w: HUGE, belly: 1, skin: ["#cfa588", "#9b7359"], hair: "#a07a36", style: "wild", face: "jaw", headScale: 1.2, ears: "big", nose: "broken", eye: "#dfe6e4", brow: "hard", mouth: "tusks", pink: false, claws: true, furry: ROPE, wear: "cloth", top: "#cfa588", sleeve: "bare", wrap: "#5d4a5e", hose: "bare", feet: "bare", belt: VELLUM.dark },
  // Gerda's daughter: about eight feet tall (I p. 82), thick yellow hair and good skin, a big jaw, big eyes, cheekbones that stand out like horns (I p. 399), crooked yellow teeth (II pp. 510, 711), a ragged hide (II p. 593) and a broken lance (II p. 710).
  hela: { s: 1.35, w: [27, 18, 22], woman: true, skin: ["#f0cba6", "#cd9a74"], hair: "#e3b63f", hairLight: "#fbe28c", style: "long", face: "jaw", headScale: 1.14, eye: "#5d7f9a", mouth: "teeth", wear: "tunic", top: "#8a6a4a", shadow: "#5b4430", sleeve: "bare", hose: "bare", feet: "bare", belt: ROPE, low: -22, flare: 5, hold: () => THINGS.spear(70), first: "ragged", states: {
    ragged: {},
    // In battle, with flying hair and a ravening mouth (II p. 712).
    fierce: { style: "flying", hair: "#e9b83a", hairLight: "#fff0a8", brow: "hard", pink: false },
  } },
  // Her brother, a head taller (I p. 82), nearly naked, with a brute's face (I p. 399), a bearskin (II p. 611) and a very large club (II p. 525).
  heimir: { s: 1.5, w: [34, 26, 24], skin: ["#e2b891", "#b1835f"], hair: "#b8903f", hairLight: "#e0c074", style: "thick", face: "jaw", headScale: 1.16, ears: "big", nose: "splay", eye: "#5d7f9a", brow: "hard", mouth: "grim", wear: "cloth", top: "#e2b891", sleeve: "bare", wrap: "#4d382a", hose: "bare", feet: "bare", belt: ROPE, cloak: "#5b4130", clasp: ROPE, cloakLow: -34, hold: () => K.place(P.soft([[-3, 12], [-3.6, -8], [-9, -34], [-5, -48], [4, -49], [9, -36], [3.4, -8], [3, 12]], "#6d4c30"), 0, 0) },
  // Three of the Mice, huge men whom slave women bore to giants (I pp. 314-315). Their faces are ours: their fathers' ears and noses under their mothers' hair.
  mouse: { s: 1.55, w: [34, 27, 25], skin: ["#d9b08a", "#a97d5b"], style: "wild", hair: "#7a5a34", face: "jaw", headScale: 1.16, ears: "big", nose: "splay", eye: "#5d7f9a", brow: "hard", mouth: "grim", wear: "tunic", top: "#75614a", sleeve: "bare", hose: "bare", feet: "bare", belt: ROPE, low: -26, first: "young", states: {
    young: { hair: "#c39a4a", style: "thick", mouth: "calm", brow: "plain" }, bearded: { beard: "#6a4a2a", beardLong: 1.3 }, scarred: { hair: "#2f2521", nose: "broken", scar: [[-4, -15], [0, -9], [-1.4, -4]], top: "#5b4a52" },
  } },
  // One of the Bodachan, tall and as thin as if she were made of sticks that bend, the brown of milk chocolate (I p. 86).
  bodachan: { s: 1.02, w: [11, 7, 9.4], woman: true, skin: ["#9a6a48", "#6d4730"], hair: "#5b3b28", hairLight: "#a87a52", style: "float", rise: 5, face: "thin", glow: "#ffd84a", lips: "#4a2a1e", pink: false, wear: "leaves", top: "#9a6a48", wrap: "#7a5636", hose: "bare", feet: "bare", sleeve: "bare", fingers: 7, ears: "leaf", hold: null },
};
const STATES = Object.fromEntries(Object.entries(LOOKS).map(([id, k]) => [id, k.states ? [k.first, ...Object.keys(k.states).filter((s) => s !== k.first)] : []]));

function look(who, state) {
  const base = LOOKS[who];
  if (!base) throw Error(`Nobody is called ${who}. The cast has ${Object.keys(LOOKS).join(", ")}`);
  const { states, first, ...rest } = base, own = states && states[state || first];
  if ((state || states) && !own) throw Error(`${who} has no state ${state}. Choose from ${Object.keys(states || {}).join(", ") || "none"}`);
  return { shoe: VELLUM.dark, hose: VELLUM.brown, top: { ...rest, ...own }.mail || STEEL.mail, ...rest, ...own, who };
}

// Small shapes need no curves, and every outline runs the same way round.
const turning = (pts) => pts.reduce((sum, [x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; return sum + x * v - u * y; }, 0);
function crisp(part, under) {
  return { lines: part.lines, structures: part.structures.map((s) => {
    const points = turning(s.points) < 0 ? s.points.slice().reverse() : s.points, xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
    if (!s.soft || Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) >= under) return { ...s, points };
    const { soft, ...rest } = s;
    return { ...rest, points };
  }) };
}

const tailOf = (k) => (k.tail ? group(P.soft(P.limb([[0, -26], [2, -10], [-10, -3], [-26, -5], [-36, -2], [-46, -7]], [15, 14, 12, 9, 6, 1]), "#33504a"), f(P.limb([[1, -12], [-10, -2.4], [-26, -4], [-36, -1.4]], [3, 3, 2.4, 1]), "#93b28a")) : null);

function person(who, { state, x = 0, y = 0, scale = 1, flip = false, fine = scale * (LOOKS[who]?.s > 2 ? 2 : 1) >= 0.8, hold, bare, shieldOff, ...rest } = {}) {
  const k = look(who, state), j = joints(k, { x, y, scale, flip, ...rest }), size = scale * k.s;
  if (rest.pose === "fly") k.flying = true;
  return crisp(K.place(group(tailOf(k), figure(k.tail ? { ...k, feetHidden: true } : k, j, fine, { hold, bare, shieldOff })), x, y, { scale: size, flip }), fine ? 7 : 11);
}

// Where the hands, the eye, the crown and the belt of the same person are, as points of the sheet.
function spots(who, { state, x = 0, y = 0, scale = 1, flip = false, ...rest } = {}) {
  const k = look(who, state), j = joints(k, { x, y, scale, flip, ...rest }), size = scale * k.s, q = k.headScale ?? 1.02, a = K.rad(j.tilt);
  const on = ([px, py]) => [x + px * size * (flip ? -1 : 1), y + py * size], face = (px, py) => on([j.neck[0] + (px * Math.cos(a) - py * Math.sin(a)) * q, j.neck[1] + (px * Math.sin(a) + py * Math.cos(a)) * q]);
  return { hand: on(j.arms[1][1]), far: on(j.arms[0][1]), eye: face(3.4, -10.4), crown: face(1, -22), belt: on(P.lerp(j.chest, j.hip, 0.8)) };
}

// ---- round pictures ----
// What of an outline lies inside a disc.
function inside(points, ring) {
  let out = points;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], side = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), from = out;
    out = [];
    from.forEach((p, n) => { const q = from[(n + 1) % from.length], sp = side(p), sq = side(q); if (sp >= 0) out.push(p); if (sp >= 0 !== sq >= 0) out.push(P.lerp(p, q, sp / (sp - sq))); });
  });
  return out;
}
// Head and shoulders in a disc of radius r about x, y. ground is the disc's colour, or null for
// none, and rim the colour of a ring round it.
function roundel(who, { state, x = 0, y = 0, r = 30, flip = false, ground = LAPIS.blue, rim = GOLD.leaf, tilt = 0, fine = r >= 18 } = {}) {
  const k = { ...look(who, state), irons: false, wings: 0 }, j = joints(k, { pose: { ...POSES.stand, hands: [[20, -36], [-20, -36]] }, tilt }), high = { horned: 8, spikes: 6, helm: k.crest || k.plume ? 9 : 2, cap: 3, hat: 1 }[k.hat] || (k.style === "float" ? (k.rise || 0) * 0.45 : k.fire ? 7 : 0);
  const size = (r * 0.98) / (19 + high) / (k.headScale ?? 1.02) * 0.92, middle = [j.neck[0] + 1.4, j.neck[1] - 7 - high * 0.7], ring = K.ring(x, y, r, r, 30), art = K.place(figure(k, j, fine, { bare: true }), x + (flip ? middle[0] : -middle[0]) * size, y - middle[1] * size, { scale: size, flip });
  const structures = [];
  for (const s of crisp(art, 8).structures) {
    if (s.points.every((p) => dist(p, [x, y]) < r - 0.2)) { structures.push(s); continue; }
    const { soft, ...rest } = s, points = inside(soft ? K.smooth(s.points, r / 5, true) : s.points, ring);
    if (points.length > 2) structures.push({ ...rest, points });
  }
  return group(rim && P.soft(P.circle(x, y, r * 1.1, 16), rim), ground && f(P.circle(x, y, r, 16), ground), { structures, lines: [] });
}

module.exports = { LOOKS, STATES, POSES, DEVICES, THINGS, person, roundel, spots, shield, crisp };
Object.assign(module.exports, require("./cast-beasts"));
