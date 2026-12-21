// node tools/generators/sorcerers-house.js [data/sorcerers-house[-letters|-timeline|-genealogy|-medicine-man]]
// Emits the five World-Native sheets of The Sorcerer’s House group:
//   sorcerers-house              elevation   Black House, cut open across all four tiers with Faerie portals & Spire sightline
//   sorcerers-house-letters      board       44-letter radial Bax wheel with provenance, rim gaps, 3 readings & handoff sparkbar
//   sorcerers-house-timeline     timeline    2D warp:narrative curve exposing L21 & L42 inversions, Night A vs B & deep backstory
//   sorcerers-house-genealogy    genealogy   30 real persons in one connected graph, zero PCB loops, four masks & seven multi-form cards
//   sorcerers-house-medicine-man land        Medicine Man & the River Valley (South Bank, Skotos Strip, Brompton Lake, Port Saint Jude)
// Rerunning the script writes identical bytes.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet } = require("../kit/write");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const B = require("../kit/buildings");
const M = require("../kit/map");
const { tree, bands, regions } = require("../kit/tree");
const { round } = require("../kit/shapes");

const title = "The Sorcerer’s House";
const companion = "sorcerers-house";
const author = "Gene Wolfe";
const category = "Fantasy";
const brief = "docs/briefs/memory.md#sorcerers-house";

// Track B primary-text print citations (Tor Books, 2010 first edition,
// ISBN 978-0-7653-2458-0; Letters 1–44 pp. 9–297, Compiler’s Note pp. 299–300,
// Significant Names pp. 301–302). Zero secondary blogs or web URLs.
const print = (loc) => `Gene Wolfe, The Sorcerer’s House (Tor Books, 2010), ${loc}`;

// ============================================================================
// SHARED CANONICAL 44-LETTER CATALOGUE (Tor Books, 2010)
// ============================================================================
// [num, way, party, shortTitle, note, refIndices]
// way: "out" (Bax sends), "in" (Bax receives), "x" (Letter 44 signed George to Millie)
const LETTERS = [
  [1, "out", "Shell", "Bax Writes to Shell", "Fresh off parole from Building 19, Bax writes from Room 12 of Mutazz’s Riverman Inn (15 Riverpath Road), short on cash and hoping George will advance funds (pp. 9–10).", [0]],
  [2, "out", "George", "The Deed to Black House", "Squatting in Black House through a broken side door, Bax startles Emlyn out an upstairs window (p. 15); Doris sends him to Martha Murrey, who shows his name already on Mr. Black’s deed (p. 20).", [0, 1]],
  [3, "out", "Shell", "Repairs at Black House", "Bax tells Shell the white-painted house is deeded to him, nails the side door shut, notes rooms multiplying, and awaits his monthly allowance (pp. 23–24).", [0]],
  [4, "out", "George", "Three Fish & a Ring", "Aligning Emlyn’s dropped brass triannulus to fish, Bax receives an oil lamp and three fish from a neighbor and cuts a shifting-gem gold ring from a catfish (pp. 25–29).", [0]],
  [5, "out", "George", "Bax Frees a Fox", "Transcribes Doris’s lunch invite verbatim; at Lakeshore Inn Doris gives Bax late husband Ted’s wedding ring; climbing an attic closet trapdoor, Bax frees the fox Winkle from a wire cage (pp. 31–42).", [0, 2]],
  [6, "in", "Shell", "Shell Writes from Prison", "Sheldon Hawes answers from prison on chaplain’s paper, naming his September parole hearing and hoping to visit before Halloween (pp. 43–44).", [0]],
  [7, "out", "George", "Ieuan Attacks Bax", "After a moonlight dream of dancers in a backyard mushroom ring and endless attic treetops, Bax is beaten in the dark by Ieuan until Ted Griffin’s ghost intervenes (pp. 45–50).", [0]],
  [8, "out", "George", "Bax Meets Emlyn Again", "Bax counts eight ground-floor rooms including five corner rooms, notices the three-car garage and exterior cellar door, hears Winkle speak, and reconciles with Emlyn (pp. 51–62).", [0]],
  [9, "out", "George", "Emlyn Explains the Rings", "On attic escritoire stationery, Emlyn teaches the triannulus, reveals the helical pantry stair past Ieuan’s room, names Goldwurm’s Spire (where Goldwurm strangled his master Ambrosius), and flees when three Greek gold coins appear (pp. 63–77).", [0]],
  [10, "out", "Shell", "Bax Seeks Legal Counsel", "Bax asks Shell for a trustworthy attorney in case selling the three ancient Greek gold coins attracts official scrutiny (pp. 79–80).", [0]],
  [11, "out", "George", "Bax Meets Officer Finn", "After Star Paxton is torn apart next door to Martha’s house, Officer Kate Finn questions Bax and drives him home; a nocturnal woman reveals stacks of cash inside his mattress amid forty-plus rooms (pp. 81–88).", [0]],
  [12, "out", "George", "Doris & the Skotos Strip", "Bax sews cash back into his mattress, spars with Sentinel reporter Cathy Ruth, buys a white silk kimono, and engages Doris Griffin as Country Hill hunts the Skotos Strip’s owner (pp. 89–98).", [0]],
  [13, "in", "Shell", "Shell Recommends Ramsey", "Through inmate Rick, Shell recommends publicity-minded attorney Ben Ramsey and warns Bax to be careful around women (p. 99).", [0]],
  [14, "out", "George", "Hardaway & the Limousine", "Country Hill boss Jim Hardaway explains acting as executor for Alexander Skotos’s 960-acre Strip; locksmith Les Nilsen burns garage padlocks to expose a 6-door, 3-axle antique limousine with a strapped rear trunk (pp. 101–109).", [0]],
  [15, "out", "Shell", "Bax Confides in Shell", "After checking in with his parole officer, Bax writes frankly to Shell comparing his small Japanese companion and widow Doris Griffin (pp. 111–112).", [0]],
  [16, "in", "Millie", "Millie Writes to Bax", "George’s wife Millie opens a private channel with Bax, admitting she taped his letters from George’s garbage and consulted Madame Orizia’s crystal about George’s planned confrontation (pp. 113–115).", [0]],
  [17, "out", "Millie", "Quorn & the Tramp", "First letter to Millie: Bax spots the dwarf Quorn chained at Ieuan’s doorframe and evicts a limping tramp named Nick and his small terrier Toby (pp. 117–119).", [0]],
  [18, "out", "Millie", "Old Nick Returns & Lupine", "Nick returns acting as butler with a murdered nurse’s head on a silver-covered tray; after visiting Port Saint Jude and crossing to the Skotos Strip, Bax and Doris face werewolf Lupine (pp. 121–134).", [0]],
  [19, "in", "Orizia", "Madame Orizia’s Offer", "Recommended by Millie, medium Mrs. Orizia Pogach calls Black House a node, quotes $500–$5,000 plus travel, and promises astral contact (pp. 135–136).", [0]],
  [20, "out", "George", "Nick Hired & Window to Faerie", "Bax hires Old Nick, who fits electric laundry (first payment due July) and the ground-floor Master Bedroom with two hidden fireplaces; Winker leads Bax through its window into Faerie to sight a white deer (pp. 137–153).", [0]],
  [21, "out", "Shell", "Bax Queries Skotos & Mary King", "Chronological inversion: printed before Letter 22, yet Bax already mentions a gun pulled on George last night (L22) and asks Shell about vanished hitchhiker Mary King (L25) while setting up alias Henry Parkhill (pp. 155–157).", [0]],
  [22, "out", "Millie", "Will Reading & George Jailed", "Emlyn names his father Zwart; at attorney Urban Trelawny’s office (271 Wilson), George crashes Skotos’s will reading, proves Bax’s twinship, strikes Officer Kate Finn, and is jailed (pp. 159–171).", [0]],
  [23, "out", "George", "Lakeshore Dinner (1/3)", "Mailed to jail: Bax recalls Aunt Carla Baxter’s college trust and starts recounting dinner with Doris at Lakeshore Inn (white horse, Kiki, silver-bullet note, Quist’s star-sapphire reading) before Ieuan interrupts (pp. 173–196).", [0]],
  [24, "in", "Shell", "Shell’s Report on Iron Mike", "Bound between Bax’s Lakeshore letters, Shell relays cat burglar Iron Mike’s meeting six months earlier with Alexander Skotos (“the Greek”) and a skinny clothesline-twirling man—years after Skotos’s funeral (pp. 197–198).", [0, 3]],
  [25, "out", "Orizia", "The Hitchhiker (2/3)", "Only printed letter from Bax to Orizia (Compiler notes plural): continues the Lakeshore Night A drive, describing hitchhiker Mary King vanishing near a ruinous church and cemetery (pp. 199–200).", [0]],
  [26, "out", "Millie", "Wolves on the Road (3/3)", "Finishes the Lakeshore Night A drive to Millie: wolves surround limousine AQ1313 until Bax kills one with a silver bullet; lunch with Biddy and Kate Finn reveals Zwart bought black powder at All Sports (pp. 201–208).", [0]],
  [27, "out", "Shell", "Bax Asks About Pistols", "Refers to an unprinted earlier letter to Shell mentioning the dueling pistols, ships a prison care package, and requests shooting advice (pp. 209–210).", [0, 4]],
  [28, "out", "George", "Jake Jacobs on the House", "On a distinct evening (Night B) at Garden of Happiness, Jake Jacobs names Zwart Black, recalls Skotos’s V-forked walking stick and three-mourner funeral, while Toby calls as footman (pp. 211–220).", [0]],
  [29, "in", "Orizia", "Orizia Plans Her Visit", "En route to the Medicine Man Hilton, Orizia proposes Bax himself—not only house or limousine—may be the supernormal center (pp. 221–222).", [0]],
  [30, "in", "Millie", "George Released on Bail", "Millie alerts Bax that attorney Ben Ramsey bailed George out into the Medicine Man Hilton, restricted to town until trial (pp. 223–224).", [0]],
  [31, "out", "Millie", "Cellar Rescue & Trunk Opened", "Descending the rear exterior cellar doors with Doris, Bax blasts a locked door, banishes dwarf Quorn by housemaster authority, rescues Cathy and Orizia, receives Winker’s 12th-century Fox Sword, and sees George open AQ1313’s trunk freeing Nicholas (pp. 225–233).", [0]],
  [32, "in", "Shell", "Shell Replies on Pistols", "Shell thanks Bax for supplies, requests lined paper and pencils, and teaches pistol grip, front-sight focus, and smooth trigger squeeze (pp. 235–236).", [0]],
  [33, "in", "Millie", "Millie Sends a Photograph", "Millie encloses a swimsuit photo, urges Bax to leave Black House, and notes Orizia mistook George for Bax in the Hilton lobby (pp. 237–239).", [0]],
  [34, "out", "Millie", "Martha Confesses Maternity", "Checking GEAS Inc. officers (Martha CEO, Z. Black VP, A. Skotos Sec/Treas) and meeting 90-year-old twin Thelma Naber, Bax confronts Martha at her house; she confirms Zwart = Skotos and confesses 40 ageless years in faerie mothering both twin pairs (pp. 241–250).", [0]],
  [35, "out", "Shell", "Bax Trains for a Duel", "Bax clears pistol touchholes, practices at the outdoor shooting range with Hardaway, and notes Martha’s dread that the pistols invite a brothers’ duel (pp. 251–253).", [0]],
  [36, "out", "George", "Old Nick Speaks of Zwart", "Mailed via Millie for missing George: Old Nick spins a cover story of being grown alongside vampire Nicholas in Zwart’s trough, while Winker leaves a painted fan behind a barricade (pp. 255–260).", [0]],
  [37, "in", "George", "George’s Duel Challenge", "Unmailed note left at Black House after George visited faerie: George’s lone uncontested writing proposes mutual wills and a woodland pistol duel, boasting he will rule faerie (pp. 261–262).", [0]],
  [38, "out", "Millie", "Shrine of Manjushri", "Winker guides Bax through the ground-floor Master Bedroom’s painted silk screen past Musashi to lion-headed Manjushri; hiring Officer Kate Finn reveals forty shifting rooms, Ambrosius’s ring, and George’s street re-arrest (pp. 263–270).", [0]],
  [39, "in", "Shell", "Shell’s Duel Advice", "Shell sends blunt ten-yard pistol tactics in poor light, warns of touchhole sabotage, and tells Bax to cheat and shoot back first (pp. 271–272).", [0]],
  [40, "in", "Doris", "Doris Writes a Farewell", "Shaken by Black House, Doris breaks off their affair, quits Country Hill for Minneapolis, and temporarily leaves Ted’s ring with Bax (pp. 273–274).", [0]],
  [41, "out", "George", "Lupine & the Rivermen", "Driven by Martha to the Skotos Strip, Bax strips Lupine’s wolfskin and invokes three eight-foot Rivermen; Nicholas phones on Doris’s cell from the locked trunk; Old Nick drops disguise with his gold-headed crutch as Zwart Black (pp. 275–287).", [0]],
  [42, "in", "Doris", "Doris Explains Her Return", "Chronology overlap: bound after L41, yet Doris recounts Ted’s weeping ghost (TAG handkerchief) and helping Nick, George, and Orizia lock Nicholas back into AQ1313’s trunk with her phone before L41’s call (pp. 289–291).", [0]],
  [43, "in", "Orizia", "Madame Orizia’s Bill", "Orizia claims victory over the vampire, advises shipping the trunk to a distant museum, mentions an unprinted house note, and bills $4,387.76 (pp. 293–294).", [0]],
  [44, "x", "Millie", "Home! · Signed George", "The closing letter (“Home!”, pp. 295–297), signed George to Millie, declares Bax stayed in faerie, plans Victorian Dickens and Mopsa readings, keeps Winkle and the Fox Sword, and proposes European travel. Its authorship is disputed.", [0, 5]],
];

// ============================================================================
// CUSTOM ARCHITECTURAL & FAUNA HELPERS FOR BLACK HOUSE ELEVATION
// ============================================================================

// True helical spiral staircase: central newel post + alternating curving wedge treads + handrail ribbon.
function helicalStair(x, yTop, yBot, w = 22, turns = 4) {
  const cx = x + w / 2;
  const h = yBot - yTop;
  const nTreads = turns * 4;
  const parts = [
    // Recessed stairwell cavity & central wooden newel post
    K.shape(K.box(x, yTop, w, h), "cutaway", "#cbb694"),
    K.shape(K.box(cx - 2.4, yTop, 4.8, h), "roof", "#6c4e32"),
  ];
  const railLeft = [], railRight = [];
  for (let i = 0; i <= nTreads; i++) {
    const t = i / nTreads;
    const y = yTop + t * h;
    const phase = t * turns * Math.PI * 2;
    const s = Math.sin(phase);
    const c = Math.cos(phase);
    railLeft.push([round(cx + s * (w * 0.44)), round(y)]);
    railRight.push([round(cx - s * (w * 0.44)), round(y)]);
    if (i < nTreads) {
      const yNext = yTop + ((i + 1) / nTreads) * h;
      const side = c >= 0 ? 1 : -1;
      const reach = (w * 0.46) * (0.45 + 0.55 * Math.abs(c));
      const tx = cx + side * reach;
      const tint = c >= 0 ? "#b89c72" : "#9c825c";
      parts.push(K.shape([
        [cx, y], [tx, y + 1.5], [tx, yNext - 1], [cx, yNext - 2],
      ], "masonry", tint));
    }
  }
  parts.push(
    K.line(railLeft, 1.15, "rail"),
    K.line(railRight, 0.75, "rail", 1.5),
    K.line([[x, yTop], [x, yBot]], 1.0, "wall"),
    K.line([[x + w, yTop], [x + w, yBot]], 1.0, "wall"),
  );
  return K.group(parts);
}

// Ornate 3-panel folding painted silk screen (misty mountain peaks & sinuous golden-vermilion dragon, L20 & L38).
function paintedSilkScreen(x, yFloor, w = 44, h = 58) {
  const pw = w / 3;
  const yTop = yFloor - h;
  const left = x, mid = x + pw, right = x + pw * 2;
  const dragon = K.smooth([
    [x + 6, yFloor - 14], [x + 15, yFloor - 26], [x + 22, yFloor - 18],
    [x + 30, yFloor - 36], [x + 38, yFloor - 44],
  ], 5);
  return K.group(
    // Dark lacquered frame backing with slight accordion fold top edge
    K.shape([[left, yTop + 3], [mid, yTop], [right, yTop + 3], [x + w, yTop], [x + w, yFloor], [left, yFloor]], "roof", "#4e3424"),
    // Three warm silk panels
    K.shape([[left + 2, yTop + 5], [mid - 1, yTop + 2.5], [mid - 1, yFloor - 3], [left + 2, yFloor - 3]], "interior", "#ecdcb6"),
    K.shape([[mid + 1, yTop + 2.5], [right - 1, yTop + 5], [right - 1, yFloor - 3], [mid + 1, yFloor - 3]], "interior", "#f3e5c3"),
    K.shape([[right + 1, yTop + 5], [x + w - 2, yTop + 2.5], [x + w - 2, yFloor - 3], [right + 1, yFloor - 3]], "interior", "#e6d4ab"),
    // Painted misty blue-green peaks across the three panels
    K.shape([
      [left + 3, yFloor - 16], [left + 10, yTop + 22], [mid - 1, yFloor - 20],
      [mid + 7, yTop + 14], [right - 1, yFloor - 24], [right + 8, yTop + 19],
      [x + w - 3, yFloor - 15], [x + w - 3, yFloor - 4], [left + 3, yFloor - 4],
    ], "glass", "#8aa49b"),
    // Painted dragon curve & red sun seal
    K.shape(K.ring(mid + pw * 0.55, yTop + 12, 3.2, 3.2, 8), "interior", "#b34434"),
    K.line(dragon, 1.35, "rail"),
    // Panel hinge seams
    K.line([[mid, yTop], [mid, yFloor]], 1.0),
    K.line([[right, yTop + 2], [right, yFloor]], 1.0),
  );
}

// Graceful White Stag grounded at (x, y) facing left toward the Master Bedroom window (L20).
function whiteStag(x, y, scale = 1) {
  const cream = "#faf6ec", shadow = "#dcd5c5";
  const torso = K.smooth([
    [-20, -28], [-11, -32], [4, -30], [16, -28], [21, -22],
    [16, -16], [3, -17], [-11, -16], [-18, -20],
  ], 3, true);
  const neckHead = K.smooth([
    [-14, -26], [-18, -37], [-21, -46], [-29, -45], [-32, -42],
    [-25, -40], [-20, -34], [-11, -21],
  ], 2.5, true);
  const tail = K.smooth([[19, -26], [24, -29], [25, -23], [20, -21]], 2, true);
  const stag = K.group(
    // Far legs
    K.shape([[-11, -18], [-12, -9], [-9, 0], [-7.5, 0], [-9.5, -9], [-8.5, -18]], "interior", shadow),
    K.shape([[12, -18], [15, -9], [18, 0], [19.5, 0], [17, -9], [15, -18]], "interior", shadow),
    // Tail, body, arched neck & head
    K.shape(tail, "interior", cream),
    K.shape(torso, "interior", cream),
    K.shape(neckHead, "interior", cream),
    // Near legs
    K.shape([[-15, -19], [-17, -9], [-18.5, 0], [-16.8, 0], [-15, -9], [-12, -18]], "interior", cream),
    K.shape([[10, -19], [11.5, -9], [10, 0], [11.8, 0], [14, -9], [14.5, -18]], "interior", cream),
    // Branched crown antlers
    K.line([[-21, -46], [-25, -56], [-31, -61]], 0.9),
    K.line([[-24, -52], [-19, -58]], 0.75),
    K.line([[-19, -46], [-17, -55], [-12, -60]], 0.9),
    K.line([[-18, -51], [-22, -57]], 0.75),
    // Delicate eye & ear
    K.shape([[-20, -45], [-17, -49], [-16, -45]], "interior", cream),
    K.line([[-26, -43.5], [-25.5, -43.5]], 1.3),
  );
  return K.place(stag, x, y, { scale });
}

// Graceful crouching red fox (Winkle in natural fox form) grounded at (x, y).
function redFox(x, y, scale = 1, flip = false) {
  const russet = "#b5522d", belly = "#efe3cd", tip = "#f7f0e2";
  const body = K.smooth([
    [-11, -7], [-6, -11], [3, -11], [10, -9], [12, -5],
    [6, -4], [-5, -4], [-10, -5],
  ], 2.5, true);
  const tail = K.smooth([
    [-10, -7], [-18, -10], [-23, -6], [-18, -2], [-10, -5],
  ], 2.5, true);
  const head = K.smooth([
    [8, -9], [12, -14], [18, -11], [19, -9], [14, -7], [9, -7],
  ], 2, true);
  const foxPart = K.group(
    K.shape(tail, "interior", russet),
    K.shape(K.smooth([[-18, -9], [-23, -6], [-19, -3], [-16, -6]], 2, true), "interior", tip),
    K.shape(body, "interior", russet),
    K.shape([[-4, -5], [6, -5], [5, -3.6], [-4, -3.6]], "interior", belly),
    K.shape([[8, -6], [9, 0], [10.6, 0], [10, -6]], "metal", "#33291f"),
    K.shape([[-8, -6], [-9, 0], [-7.4, 0], [-6.5, -6]], "metal", "#33291f"),
    K.shape(head, "interior", russet),
    K.shape([[10, -13], [11, -17], [13.2, -13]], "interior", russet),
    K.shape([[13, -13], [14.5, -16.5], [15.5, -12.5]], "interior", russet),
  );
  return K.place(foxPart, x, y, { scale, flip });
}

// ============================================================================
// 1. ARCHITECTURAL CUTAWAY: sorcerers-house (elevation)
// ============================================================================
function elevation() {
  const GROUND = 576;
  const G_TOP = 442;
  const F2_TOP = 312;
  const ATTIC_PEAK = 186;
  const CELLAR_BOT = 772;
  const DUNGEON_FLOOR = 708;

  const H_LEFT = 324;
  const WALL_T = 7;

  // Ground floor rooms (west to east): Master Bedroom on far east so its exterior window
  // opens directly onto the emerald Faerie Forest & White Stag vignette!
  const G_ROOMS = [
    { id: "living", name: "Living Room", w: 128, hue: "#efe4cb" },
    { id: "pantry", name: "Butler’s Pantry", w: 124, hue: "#e6d8bc" },
    { id: "kitchen", name: "Kitchen", w: 100, hue: "#ece0c6" },
    { id: "folding", name: "Folding Wing", w: 122, hue: "#dfd6e6" },
    { id: "master", name: "Master Bedroom", w: 168, hue: "#e8dac2" },
  ];
  let gx = H_LEFT + WALL_T;
  for (const r of G_ROOMS) {
    r.left = gx;
    r.right = gx + r.w;
    r.mid = (r.left + r.right) / 2;
    gx = r.right + WALL_T;
  }
  const gRoom = Object.fromEntries(G_ROOMS.map((r) => [r.id, r]));
  const HOUSE_R = gx;

  // Second floor rooms (load-bearing walls aligned cleanly with ground floor)
  const F2_ROOMS = [
    { id: "landing", name: "Upstairs Landing", w: 128, hue: "#ece2cb" },
    { id: "vagrant", name: "Vagrant’s Room", w: 124, hue: "#e3d6bc" },
    { id: "ieuan", name: "Ieuan’s Bedroom", w: 229, hue: "#dfd2c4" },
    { id: "upperhall", name: "Upper Shifting Hall", w: 168, hue: "#e4dce8" },
  ];
  let ux = H_LEFT + WALL_T;
  for (const r of F2_ROOMS) {
    r.left = ux;
    r.right = ux + r.w;
    r.mid = (r.left + r.right) / 2;
    ux = r.right + WALL_T;
  }
  const f2Room = Object.fromEntries(F2_ROOMS.map((r) => [r.id, r]));

  // Three-chamber subterranean cellar (west to east)
  const C_BAYS = [
    { id: "laundry", name: "Laundry & Furnace", left: H_LEFT + 8, right: 486, floor: 716, top: GROUND + 10, hue: "#d6cab4" },
    { id: "cavern", name: "Cavernous Cellar", left: 493, right: 766, floor: CELLAR_BOT, top: GROUND + 10, hue: "#c4b9a6" },
    { id: "dungeon", name: "Candlelit Chamber", left: 773, right: HOUSE_R - 8, floor: DUNGEON_FLOOR, top: GROUND + 14, hue: "#d2c2aa" },
  ];
  const cBay = Object.fromEntries(C_BAYS.map((b) => [b.id, b]));
  for (const b of C_BAYS) b.mid = (b.left + b.right) / 2;

  const elevSources = [
    print("Letter 1, “Your Old Cellmate”, pp. 9–10 (Riverman Inn, Room 12)"),
    print("Letter 2, “Your Brother”, pp. 11–21 (deed p. 20, nine initial rooms)"),
    print("Letter 4, “Fisherman’s Luck”, pp. 25–29 (catfish ring & triannulus)"),
    print("Letter 5, “So Many Shades of Black”, pp. 31–42 (attic trapdoor & Winkle)"),
    print("Letter 7, “Bax Takes a Beating”, pp. 45–50 (mushroom ring & treetops)"),
    print("Letter 8, “The Good Boy”, pp. 51–62 (5 corner rooms, cellar door, 3-car garage)"),
    print("Letter 9, “Sorcery”, pp. 63–77 (helical stair, Ieuan’s room, Goldwurm’s Spire)"),
    print("Letter 11, “Of Various Women”, pp. 81–88 (40+ rooms & cash mattress)"),
    print("Letter 14, “Is It a Ghost?”, pp. 101–109 (6-door 3-axle limousine AQ1313)"),
    print("Letter 17, “A Tramp”, pp. 117–119 (Quorn chained & Old Nick)"),
    print("Letter 20, “A Very Strange House”, pp. 137–153 (Master Bedroom, silk screen & Faerie window)"),
    print("Letter 31, “Get Out—and Got Out”, pp. 225–233 (3-chamber cellar, Quorn, Fox Sword & trunk)"),
    print("Letter 38, “Manjushri”, pp. 263–270 (silk screen portal & folding wing)"),
    print("Letters 41–42, “The Riverman” & “A Terrible Mistake”, pp. 275–291"),
  ];

  // 1) Twilight sky, distant Riverman Inn hill (left), distant Goldwurm's Spire ridge (upper-right)
  const leftHill = K.smooth([
    [0, 356], [68, 362], [136, 378], [198, 434], [254, 514], [300, 576], [330, 576],
  ], 18);
  const farHills = K.smooth([
    [240, 498], [580, 514], [990, 490], [1120, 314], [1220, 276], [1320, 256], [1400, 268],
  ], 22);
  const lawnSlope = K.smooth([
    [0, GROUND], [278, GROUND], [H_LEFT, GROUND], [HOUSE_R, GROUND],
    [1132, GROUND + 6], [1196, GROUND + 36], [1254, GROUND + 82], [1310, GROUND + 106], [1400, GROUND + 106],
  ], 18);

  const skyAndHorizon = [
    K.shape(K.box(0, 0, 1400, GROUND + 20), "interior", "#b7c2cd"),
    K.shape([[0, 210], ...K.smooth([[0, 210], [380, 188], [760, 204], [1120, 176], [1400, 196]], 36), [1400, GROUND + 20], [0, GROUND + 20]], "interior", "#c8cfd6"),
    K.moon(886, 78, 21, 1, "#fbf3dc"),
    K.cloud(510, 88, 126, 10, "#dfe3e7"),
    K.cloud(978, 102, 118, 9, "#dfe3e7"),
    K.cloud(1182, 74, 104, 8, "#d6dce2"),
    F.bird(448, 114, { scale: 0.85 }),
    F.bird(482, 128, { scale: 0.72, flip: true }),
    // Distant hills & Goldwurm's Spire on upper-right ridge (visible from Attic Dormer)
    K.ground(farHills, GROUND + 40, { tint: "#9aa28f", hatch: null, kind: "interior" }),
    B.tower(1322, 260, { w: 22, h: 112, top: "cone", tint: "#5b5664", roofTint: "#3c3645", windows: 3, gate: false, lit: true }),
    [1146, 1186, 1228, 1272, 1358, 1384].map((tx, i) =>
      F.tree(tx, K.heightAt(farHills, tx) + 6, { kind: i % 2 ? "pine" : "oak", scale: 0.72, tint: "#6f8064", seed: 10 + i })
    ),
    // Dashed sightline ray from Attic Dormer to Goldwurm's Spire across open sky
    K.line([[776, 250], [1308, 186]], 0.85, "guide"),
    // Far-left gentle hill holding The Riverman Inn (0.5 mi away) & winding road down to Riverpath Rd
    K.ground(leftHill, GROUND + 4, { tint: "#9d927e", hatch: null, kind: "interior" }),
    B.house(102, 366, { w: 56, floors: 2, floor: 19, lit: true, tint: "#dbd2bf", roofTint: "#685c50" }),
    K.shape([[96, 366], [126, 404], [108, 434], [150, 468], [166, 474], [122, 432], [140, 400], [112, 366]], "interior", "#b4aa96"),
    F.tree(38, 360, { scale: 1.05, seed: 2, tint: "#8c8473" }),
    F.tree(158, 404, { scale: 0.88, seed: 5, tint: "#948c7a" }),
    F.tree(206, 456, { scale: 0.78, seed: 11, tint: "#8c8473" }),
  ];

  // 2) Earth, river with catfish & ring, fairy ring, wooded slope & rear exterior cellar doors
  const earth = [
    K.ground(lawnSlope, 960, { tint: "#978a72", hatch: "diagonal" }),
    K.strata(lawnSlope, 960, [24, 138, 258], { tints: ["#8a7d66", "#796d59", "#695f4f"], seed: 9, wobble: 3 }),
    // River & Skotos Bank cutting into lower-right (y = 670..752)
    K.water(1248, GROUND + 94, 148, 86, { tint: "#6c8c9c", waves: 3, seed: 12 }),
    F.fish(1318, GROUND + 132, { scale: 0.95, tint: "#4a6168" }),
    K.shape(K.ring(1316, GROUND + 132, 2.3, 2.3, 8), "metal", "#f0c44d"),
    // Steep 50-ft wooded slope behind rear lawn
    F.tree(1176, GROUND + 26, { kind: "oak", scale: 1.4, tint: "#657852", seed: 3 }),
    F.tree(1224, GROUND + 58, { kind: "pine", scale: 1.3, tint: "#50654a", seed: 7 }),
    F.tree(1268, GROUND + 82, { kind: "oak", scale: 1.05, tint: "#5c6f4b", seed: 11 }),
    // Mushroom fairy ring on back lawn + moonlight dancers (L7)
    K.shape(K.ring(1086, GROUND + 3, 34, 6, 16), "interior", "#b7bf98"),
    [-25, -12, 0, 14, 26].map((dx) => K.shape(K.ring(1086 + dx, GROUND + 3, 2.1, 1.4, 6), "interior", "#efe8d4")),
    F.person(1072, GROUND + 2, { scale: 1.25, pose: "dance", hat: "crown", plain: true }),
    F.person(1098, GROUND + 2, { scale: 1.25, pose: "twirl", dress: "gown", flip: true, plain: true }),
    // Rear exterior sloped cellar doors (left side of house entering Laundry & Furnace, L8 & L31)
    K.shape([[266, GROUND], [316, GROUND - 16], [324, GROUND - 16], [324, GROUND]], "roof", "#6c533c"),
    K.line([[266, GROUND], [316, GROUND - 16]], 1.4),
    // Low white fence by Thelma Naber's yard (far left)
    K.line([[20, GROUND - 16], [44, GROUND - 16]], 0.9),
    K.times(4, (i) => K.line([[22 + i * 7, GROUND - 20], [22 + i * 7, GROUND]], 0.8)),
  ];

  // 3) Three-Car Garage + Giant 6-Door 3-Axle Antique Limousine AQ1313 + Strapped Rear Trunk
  const garageAndCar = [
    K.wall(46, GROUND - 96, 186, 96, { stuff: "plain", tint: "#d9d3c4" }),
    K.roof(46, GROUND - 96, 186, 34, { style: "gable", tint: "#544c49", over: 6 }),
    K.shape(K.box(56, GROUND - 74, 52, 74), "cutaway", "#d4cab4"),
    K.shape(K.box(114, GROUND - 74, 52, 74), "cutaway", "#cfc3aa"),
    K.shape(K.box(172, GROUND - 74, 52, 74), "cutaway", "#c8bca4"),
    // Bay 1: vintage gardening tools (scythe & spades)
    K.line([[68, GROUND], [68, GROUND - 40], [82, GROUND - 36]], 1.1),
    K.line([[94, GROUND], [94, GROUND - 34]], 1.1),
    // Bay 2: antique crates & chest
    F.crate(130, GROUND, { scale: 1.55 }),
    F.chest(150, GROUND, { scale: 1.25 }),
    // Giant antique 6-door, 3-axle limousine AQ1313 (1 front axle right, 2 rear axles left)
    K.shape([[134, GROUND - 12], [134, GROUND - 46], [202, GROUND - 46], [204, GROUND - 30], [244, GROUND - 30], [250, GROUND - 12]], "metal", "#30343a"),
    K.shape(K.box(142, GROUND - 42, 18, 14), "glass", "#d7c99d"),
    K.shape(K.box(164, GROUND - 42, 16, 14), "glass", "#d7c99d"),
    K.shape(K.box(184, GROUND - 42, 14, 14), "glass", "#d7c99d"),
    // Strapped rear luggage trunk (lid raised, Nicholas emerging)
    K.shape(K.box(114, GROUND - 36, 20, 22), "roof", "#5c422c"),
    K.shape([[114, GROUND - 36], [102, GROUND - 48], [122, GROUND - 48], [134, GROUND - 36]], "roof", "#4a3523"),
    F.wheel(148, GROUND - 8, 8, 8),
    F.wheel(168, GROUND - 8, 8, 8),
    F.wheel(234, GROUND - 8, 8, 8),
    // Nicholas stepping out of trunk, George confronting him, Les Nilsen by bay
    F.person(118, GROUND, { scale: 1.85, pose: "walk", dress: "coat", tint: "#2b282b", skin: "#ece7dc", hat: "none" }),
    F.person(264, GROUND, { scale: 1.75, pose: "point", dress: "coat", tint: "#4a5d73", flip: true }),
    // Roadside mailbox with flag
    K.line([[32, GROUND], [32, GROUND - 26]], 1.2),
    K.shape(K.box(27, GROUND - 32, 12, 7), "metal", "#7d807f"),
    K.line([[39, GROUND - 30], [39, GROUND - 38]], 1.0),
  ];

  // 4) Black House Exterior Shell (originally black, painted weathered white)
  const houseShell = [
    K.shape(K.box(378, ATTIC_PEAK + 8, 20, 90), "masonry", "#8d7b68", "brick"),
    K.shape(K.box(720, ATTIC_PEAK + 12, 20, 86), "masonry", "#8d7b68", "brick"),
    K.roof(H_LEFT - 12, F2_TOP, HOUSE_R - H_LEFT + 24, F2_TOP - ATTIC_PEAK, { style: "gable", tint: "#423e46", over: 10, courses: false }),
    // Attic cutaway cavity inside gable
    K.shape([[H_LEFT + 52, F2_TOP - 4], [(H_LEFT + HOUSE_R) / 2, ATTIC_PEAK + 14], [HOUSE_R - 52, F2_TOP - 4]], "cutaway", "#e5d9bf"),
    K.wall(H_LEFT, F2_TOP, HOUSE_R - H_LEFT, GROUND - F2_TOP, { stuff: "plain", tint: "#ebe6d9" }),
    // Front porch on left edge + Martha Murrey holding gold deed (p. 20)
    K.shape([[286, G_TOP + 20], [H_LEFT, G_TOP + 8], [H_LEFT, G_TOP + 20]], "roof", "#524c52"),
    K.line([[292, G_TOP + 20], [292, GROUND]], 1.8),
    K.shape(K.box(284, GROUND - 8, 40, 8), "masonry", "#c7baa2"),
    K.stairs(274, GROUND, 12, 8, 3, { tint: "#c7baa2" }),
    F.person(306, GROUND - 8, { scale: 1.85, dress: "gown", tint: "#7a4a5a", hat: "bun", pose: "hold" }),
    K.shape(K.box(314, GROUND - 30, 7, 9), "metal", "#d9a93c"),
    // Thick stone foundation below ground line
    K.shape(K.box(H_LEFT - 4, GROUND, HOUSE_R - H_LEFT + 8, CELLAR_BOT - GROUND + 14), "foundation", "#7d827e", "brick"),
  ];

  // 5) Interior Rooms: Ground Floor, Second Floor, Attic, Three-Chamber Cellar
  const interiorRooms = [
    ...G_ROOMS.map((r) => [
      K.shape(K.box(r.left, G_TOP + 4, r.w, GROUND - G_TOP - 4), "cutaway", r.hue),
      K.shape(K.box(r.left, GROUND - 4, r.w, 4), "roof", "#7d6245"),
    ]),
    // Dashed non-Euclidean shifting seams for Folding Wing & Upper Shifting Hall
    K.line([[gRoom.folding.left - 3, G_TOP + 6], [gRoom.folding.left - 3, GROUND - 4]], 1.4, "guide"),
    K.line([[gRoom.folding.right + 3, G_TOP + 6], [gRoom.folding.right + 3, GROUND - 4]], 1.4, "guide"),
    // Ground-floor Master Bedroom exterior Faerie Forest window + soft emerald light spill (L20!)
    K.window(HOUSE_R - 7, G_TOP + 28, 10, 62, { style: "flat", tint: "#7eb47e", bars: false }),
    K.shape([[gRoom.master.right - 34, GROUND - 4], [HOUSE_R - 7, G_TOP + 28], [HOUSE_R - 7, G_TOP + 90], [gRoom.master.right - 8, GROUND - 4]], "glass", "#c8e0c0"),

    ...F2_ROOMS.map((r) => [
      K.shape(K.box(r.left, F2_TOP + 4, r.w, G_TOP - F2_TOP - 4), "cutaway", r.hue),
      K.shape(K.box(r.left, G_TOP - 4, r.w, 4), "roof", "#7d6245"),
    ]),
    K.line([[f2Room.upperhall.left - 3, F2_TOP + 6], [f2Room.upperhall.left - 3, G_TOP - 4]], 1.3, "guide"),

    // Cellar chambers
    ...C_BAYS.map((b) => [
      K.shape(K.box(b.left, b.top, b.right - b.left, b.floor - b.top), "interior", b.hue),
      K.shape(K.box(b.left, b.floor - 4, b.right - b.left, 4), "foundation", "#5f5c57"),
    ]),
    // Irregular stone cavern ceiling in central cellar
    K.shape([[cBay.cavern.left + 8, cBay.cavern.top], [cBay.cavern.right - 8, cBay.cavern.top], [cBay.cavern.right - 8, cBay.cavern.top + 22], [cBay.cavern.mid, cBay.cavern.top + 8], [cBay.cavern.left + 8, cBay.cavern.top + 22]], "foundation", "#6e6a64"),

    // Floor decks
    K.line([[H_LEFT, F2_TOP], [HOUSE_R, F2_TOP]], 2.2, "deck"),
    K.line([[H_LEFT, G_TOP], [HOUSE_R, G_TOP]], 2.2, "deck"),
    K.line([[H_LEFT - 4, GROUND], [HOUSE_R + 4, GROUND]], 2.4, "deck"),

    // Main front stair (Living Room -> Upstairs Landing)
    K.stairs(gRoom.living.right - 34, GROUND - 4, 32, GROUND - G_TOP - 8, 9, { tint: "#c5b393", flip: true }),
    // Closet oak-rung ladder into attic trapdoor (Vagrant's Room -> Attic, L5)
    K.ladder([f2Room.vagrant.left + 18, G_TOP - 6], [f2Room.vagrant.left + 18, F2_TOP - 4]),
    K.shape(K.box(f2Room.vagrant.left + 8, F2_TOP - 4, 20, 5), "roof", "#5c422c"),
    // True curved helical spiral stair shaft rising from Butler's Pantry past Ieuan's Bedroom to Attic floor (L9!)
    helicalStair(gRoom.pantry.right - 22, F2_TOP - 4, GROUND - 4, 22, 4),
    // Attic stairwell banister railing around the top of the helical shaft
    K.line([[gRoom.pantry.right - 24, F2_TOP - 16], [gRoom.pantry.right + 2, F2_TOP - 16]], 1.2, "rail"),
    K.line([[gRoom.pantry.right - 24, F2_TOP - 16], [gRoom.pantry.right - 24, F2_TOP - 4]], 1.0, "rail"),
    K.line([[gRoom.pantry.right + 2, F2_TOP - 16], [gRoom.pantry.right + 2, F2_TOP - 4]], 1.0, "rail"),
    // Rear exterior wooden cellar stair down into Laundry & Furnace (L31)
    K.stairs(cBay.laundry.left + 8, cBay.laundry.floor - 4, 46, cBay.laundry.floor - GROUND - 12, 8, { tint: "#a8987e", flip: true }),
    // Second wall-less steep wooden stair rising from Cavernous Cellar to Candlelit Chamber (L31)
    K.stairs(cBay.cavern.right - 52, cBay.cavern.floor - 4, 50, cBay.cavern.floor - DUNGEON_FLOOR + 46, 10, { tint: "#9e8b70" }),
    K.door(cBay.dungeon.left - 4, DUNGEON_FLOOR - 52, 10, 48, { style: "flat", tint: "#5a3d28", open: true }),
  ];

  // 6) Ground-Floor Tethered Faerie Forest & White Stag Vignette (mid-right, y = 310..514, x = 1044..1376)
  const fx0 = 1044, fx1 = 1376, fy0 = 310, fy1 = 514;
  const fFar = K.smooth([[fx0, 422], [1124, 396], [1222, 408], [1316, 386], [fx1, 400]], 18);
  const fMid = K.smooth([[fx0, 484], [1120, 472], [1224, 466], [1310, 476], [fx1, 482]], 18);
  const onF = (pts, x, dy = 2) => round(K.heightAt(pts, x) + dy);
  const faerieVignette = [
    // Luminous green beam bridging the ground-floor Master Bedroom window directly to the Faerie Forest vignette!
    K.shape([[HOUSE_R + 3, G_TOP + 28], [fx0, fy0 + 92], [fx0, fy1 - 6], [HOUSE_R + 3, G_TOP + 90]], "glass", "#cde2c4"),
    K.line([[HOUSE_R + 5, G_TOP + 30], [fx0 - 2, fy0 + 96]], 0.75, "guide"),
    K.line([[HOUSE_R + 5, G_TOP + 88], [fx0 - 2, fy1 - 8]], 0.75, "guide"),
    // Framed emerald Faerie woodland view (the one lush green panel on the sheet)
    K.shape(K.box(fx0, fy0, fx1 - fx0, fy1 - fy0), "glass", "#ddecd6"),
    K.shape([...fFar, [fx1, fy1], [fx0, fy1]], "glass", "#cee3c5"),
    F.tree(1096, onF(fFar, 1096, 6), { kind: "pine", scale: 1.2, seed: 14, tint: "#aacfa4" }),
    F.tree(1168, onF(fFar, 1168, 6), { kind: "oak", scale: 1.05, seed: 19, tint: "#b7d8b1" }),
    F.tree(1284, onF(fFar, 1284, 6), { kind: "pine", scale: 1.15, seed: 22, tint: "#aacfa4" }),
    F.tree(1344, onF(fFar, 1344, 6), { kind: "oak", scale: 1.25, seed: 25, tint: "#9cc596" }),
    K.shape([...fMid, [fx1, fy1], [fx0, fy1]], "glass", "#bfd9b3"),
    F.tree(1078, onF(fMid, 1078, 4), { kind: "oak", scale: 0.95, seed: 3, tint: "#7fad7a" }),
    F.tree(1134, onF(fMid, 1134, 4), { kind: "pine", scale: 0.85, seed: 8, tint: "#93bd8e" }),
    F.tree(1322, onF(fMid, 1322, 4), { kind: "oak", scale: 0.92, seed: 6, tint: "#76a672" }),
    F.tree(1354, onF(fMid, 1354, 4), { kind: "pine", scale: 0.78, seed: 9, tint: "#8db888" }),
    whiteStag(1224, onF(fMid, 1224, 1), 1.08),
    K.line([[fx0, fy0], [fx1, fy0], [fx1, fy1], [fx0, fy1], [fx0, fy0]], 1.2, "wall"),
  ];

  // 7) Folding-Floor Expansion Progression Inset (bottom-right: L2 5+4 -> L5 6-7 -> L8 8/5 corners -> L11 40+)
  const ix0 = 1018, iy0 = 796, iw = 358, ih = 130;
  const stageW = 72, stageH = 64, stageY = iy0 + 18;
  const stageXs = [ix0 + 12, ix0 + 100, ix0 + 188, ix0 + 276];
  const foldingInset = [
    K.shape(K.box(ix0, iy0, iw, ih), "interior", "#efe7d3"),
    K.line([[ix0, iy0], [ix0 + iw, iy0], [ix0 + iw, iy0 + ih], [ix0, iy0 + ih], [ix0, iy0]], 1.1, "wall"),
    // Stage 1: L2 (5 down + 4 up = 9)
    K.shape(K.box(stageXs[0], stageY, stageW, stageH), "cutaway", "#e6dac0"),
    K.line([[stageXs[0], stageY + 33], [stageXs[0] + stageW, stageY + 33]], 0.9),
    K.times(4, (i) => K.line([[stageXs[0] + (i + 1) * 14.4, stageY + 33], [stageXs[0] + (i + 1) * 14.4, stageY + stageH]], 0.7)),
    K.times(3, (i) => K.line([[stageXs[0] + (i + 1) * 18, stageY], [stageXs[0] + (i + 1) * 18, stageY + 33]], 0.7)),
    // Stage 2: L5 (6-7 up across 2 halls)
    K.shape(K.box(stageXs[1], stageY, stageW, stageH), "cutaway", "#e4d8be"),
    K.line([[stageXs[1], stageY + 26], [stageXs[1] + stageW, stageY + 26]], 0.8),
    K.line([[stageXs[1], stageY + 42], [stageXs[1] + stageW, stageY + 42]], 0.8),
    K.times(5, (i) => K.line([[stageXs[1] + (i + 1) * 12, stageY], [stageXs[1] + (i + 1) * 12, stageY + stageH]], 0.65)),
    // Stage 3: L8 (8 down, 5 corner rooms — impossible protruding wing!)
    K.shape([
      [stageXs[2], stageY + 10], [stageXs[2] + 54, stageY + 10], [stageXs[2] + 54, stageY],
      [stageXs[2] + stageW, stageY], [stageXs[2] + stageW, stageY + stageH], [stageXs[2], stageY + stageH],
    ], "cutaway", "#ded5e4"),
    K.line([[stageXs[2], stageY + 38], [stageXs[2] + stageW, stageY + 38]], 0.75),
    K.times(3, (i) => K.line([[stageXs[2] + (i + 1) * 18, stageY + 10], [stageXs[2] + (i + 1) * 18, stageY + stageH]], 0.65)),
    // Stage 4: L11 (40+ rooms dense labyrinth)
    K.shape(K.box(stageXs[3], stageY, stageW, stageH), "cutaway", "#d9cee3"),
    K.times(4, (r) => K.line([[stageXs[3], stageY + (r + 1) * 13.2], [stageXs[3] + stageW, stageY + (r + 1) * 13.2]], 0.55)),
    K.times(7, (c) => K.line([[stageXs[3] + (c + 1) * 9, stageY], [stageXs[3] + (c + 1) * 9, stageY + stageH]], 0.55)),
    // Progression arrows between stages
    [0, 1, 2].map((i) => [
      K.line([[stageXs[i] + stageW + 3, stageY + 33], [stageXs[i + 1] - 3, stageY + 33]], 1.0),
      K.line([[stageXs[i + 1] - 7, stageY + 29], [stageXs[i + 1] - 3, stageY + 33], [stageXs[i + 1] - 7, stageY + 37]], 0.9),
    ]),
  ];

  // 8) Furnishings, Artifacts & Characters in Canon-Verified Rooms
  const SCALE = 1.9;
  const propsAndCast = [
    // ATTIC: Wire cage (with open door & Winkle), chest, escritoire + 3 Greek gold coins, crank dormer
    K.shape(K.box(460, F2_TOP - 32, 34, 28), "scaffold", "#6b6a68"),
    K.line(K.comb([462, F2_TOP - 32], [492, F2_TOP - 32], 7, [0, 28]), 0.65),
    redFox(512, F2_TOP - 4, 0.9, false),
    F.chest(568, F2_TOP - 4, { scale: 1.5, open: true, gold: true }),
    F.table(662, F2_TOP - 4, { scale: 1.85, w: 30, laid: "papers" }),
    K.shape(K.ring(658, F2_TOP - 23, 2.2, 2.2, 6), "metal", "#e3b64c"),
    K.shape(K.ring(665, F2_TOP - 23, 2.2, 2.2, 6), "metal", "#e3b64c"),
    K.shape(K.ring(672, F2_TOP - 23, 2.2, 2.2, 6), "metal", "#e3b64c"),
    K.window(760, 236, 32, 44, { style: "flat", tint: "#a9c5b4" }),
    F.crate(832, F2_TOP - 4, { scale: 1.5 }),
    F.chair(866, F2_TOP - 4, { scale: 1.6, flip: true }),

    // SECOND FLOOR
    // Upstairs Landing: closed window Emlyn leaps through + silver Longlight & 3-ring Triannulus dropped (L2)
    K.window(f2Room.landing.left + 14, F2_TOP + 26, 26, 48, { style: "flat", tint: "#c7d4dc" }),
    F.person(f2Room.landing.left + 58, G_TOP - 4, { scale: SCALE * 0.9, pose: "run", dress: "coat", tint: "#f0ece1", hose: "#3b3532", flip: true, hold: "candle" }),
    K.shape(K.ring(f2Room.landing.right - 22, G_TOP - 9, 4.5, 4.5, 10), "metal", "#c89d43"),
    K.shape(K.ring(f2Room.landing.right - 16, G_TOP - 11, 3.8, 3.8, 10), "metal", "#c89d43"),
    // Vagrant's Room: hearth, Old Nick with gold-headed crutch/staff (L17/L41), Toby the terrier
    F.hearth(f2Room.vagrant.left + 44, G_TOP - 4, { scale: 1.55, lit: false }),
    F.person(f2Room.vagrant.left + 74, G_TOP - 4, { scale: SCALE * 0.9, pose: "walk", dress: "coat", tint: "#6a6258" }),
    K.shape(K.box(f2Room.vagrant.left + 84, G_TOP - 38, 2.4, 34), "roof", "#5c4a38"),
    K.shape(K.box(f2Room.vagrant.left + 80, G_TOP - 40, 10, 3.2), "metal", "#d9a93c"),
    // Ieuan's Bedroom: directly off the helical stair, four-poster, Ieuan, chained dwarf Quorn ("Ironskin", L17)
    F.bed(f2Room.ieuan.mid + 24, G_TOP - 4, { scale: 1.8, w: 32, canopy: true, blanket: "#5b4852" }),
    F.chair(f2Room.ieuan.left + 48, G_TOP - 4, { scale: 1.65 }),
    F.chest(f2Room.ieuan.right - 28, G_TOP - 4, { scale: 1.55 }),
    F.person(f2Room.ieuan.mid - 26, G_TOP - 4, { scale: SCALE * 0.9, pose: "stand", dress: "coat", tint: "#d6cfc2", hose: "#35302d" }),
    F.person(f2Room.ieuan.left + 18, G_TOP - 4, { scale: 1.32, pose: "crouch", dress: "coat", tint: "#7a4434" }),
    // Upper Shifting Hall: extra locked doors & Toby
    K.door(f2Room.upperhall.left + 28, G_TOP - 50, 22, 46, { style: "flat", tint: "#5b4a5e" }),
    K.door(f2Room.upperhall.mid + 16, G_TOP - 50, 22, 46, { style: "flat", tint: "#5b4a5e" }),
    F.dog(f2Room.upperhall.mid - 14, G_TOP - 4, { scale: 1.55, tint: "#6f563d", flip: true }),

    // GROUND FLOOR
    // Living Room: lit hearth, salvaged recliner, Bax reading, red fox Winkle
    F.hearth(gRoom.living.left + 22, GROUND - 4, { scale: 1.85, lit: true }),
    K.window(gRoom.living.mid - 14, G_TOP + 34, 24, 36, { style: "flat", tint: "#b5c9b0" }),
    F.chair(gRoom.living.mid - 6, GROUND - 4, { scale: 1.85, tint: "#8c573c" }),
    F.person(gRoom.living.mid - 4, GROUND - 4, { scale: SCALE, pose: "sit", dress: "coat", tint: "#4a6274", hold: "book" }),
    redFox(gRoom.living.mid + 24, GROUND - 4, 0.88, true),
    // Butler's Pantry: dining table + concealed doorway into helical spiral stair
    F.table(gRoom.pantry.left + 44, GROUND - 4, { scale: 1.65, w: 26, cloth: "#ebe2ce", laid: "meal" }),
    K.door(gRoom.pantry.right - 38, GROUND - 48, 14, 44, { style: "flat", tint: "#6b4c32", open: true }),
    // Kitchen: jars/sink & work table
    F.shelf(gRoom.kitchen.mid - 16, GROUND - 4, { scale: 1.7, of: "jars", w: 20, rows: 3 }),
    F.table(gRoom.kitchen.mid + 20, GROUND - 4, { scale: 1.6, w: 20, laid: "papers" }),
    // Folding Wing: laboratory shelves + Officer Kate Finn searching impossible rooms (L38)
    F.shelf(gRoom.folding.left + 24, GROUND - 4, { scale: 1.7, of: "bottles", w: 20, rows: 3 }),
    F.person(gRoom.folding.right - 34, GROUND - 4, { scale: SCALE, pose: "point", dress: "coat", tint: "#3c5470", hat: "cap", flip: true }),
    // Ground-Floor Master Bedroom: black canopy four-poster (cash mattress), painted silk screen (L38), Winker Inari, Faerie window (L20)
    F.bed(gRoom.master.left + 44, GROUND - 4, { scale: 1.75, w: 32, canopy: true, blanket: "#8a423a" }),
    paintedSilkScreen(gRoom.master.mid - 4, GROUND - 4, 42, 54),
    F.person(gRoom.master.right - 28, GROUND - 4, { scale: SCALE * 0.9, pose: "reach", dress: "gown", tint: "#f5efe0", hat: "bun", hair: "#26201c" }),

    // SUBTERRANEAN CELLAR (3 chambers)
    K.shape(K.box(cBay.laundry.mid - 18, cBay.laundry.floor - 46, 32, 42), "metal", "#5a5856"),
    K.shape(K.box(cBay.laundry.right - 44, cBay.laundry.floor - 30, 32, 26), "interior", "#e8e4d8"),
    K.shape(K.ring(cBay.laundry.right - 34, cBay.laundry.floor - 17, 5.5, 5.5, 10), "glass", "#9cb0ba"),
    // Cavernous Cellar: cobwebs, dusty shelves, Bax with flashlight & Doris
    K.line([[cBay.cavern.left + 4, cBay.cavern.top + 36], [cBay.cavern.left + 34, cBay.cavern.top + 10]], 0.5, "wall", 1.5),
    K.line([[cBay.cavern.left + 4, cBay.cavern.top + 20], [cBay.cavern.left + 24, cBay.cavern.top + 8]], 0.5, "wall", 1.5),
    F.shelf(cBay.cavern.left + 34, cBay.cavern.floor - 4, { scale: 1.8, of: "bottles", w: 22, rows: 3 }),
    F.table(cBay.cavern.mid - 38, cBay.cavern.floor - 4, { scale: 1.75, w: 26 }),
    F.person(cBay.cavern.mid + 12, cBay.cavern.floor - 4, { scale: SCALE, pose: "point", dress: "coat", tint: "#4f6270", hold: "torch" }),
    F.person(cBay.cavern.mid - 16, cBay.cavern.floor - 4, { scale: SCALE, pose: "reach", dress: "coat", tint: "#8c4f63" }),
    // Candlelit Chamber: Quorn retreating, Orizia & Cathy freed, Winker kneeling with Fox Sword (12th-c. ken)
    F.candle(cBay.dungeon.left + 22, DUNGEON_FLOOR - 4, { scale: 1.95 }),
    F.person(cBay.dungeon.left + 52, DUNGEON_FLOOR - 4, { scale: 1.4, pose: "crouch", dress: "coat", tint: "#7a4434" }),
    F.person(cBay.dungeon.mid + 4, DUNGEON_FLOOR - 4, { scale: SCALE, pose: "stand", dress: "robe", tint: "#6f4f7d" }),
    F.person(cBay.dungeon.mid + 34, DUNGEON_FLOOR - 4, { scale: SCALE * 0.88, pose: "sit", dress: "coat", tint: "#a87a4e", flip: true }),
    F.person(cBay.dungeon.right - 30, DUNGEON_FLOOR - 4, { scale: SCALE * 0.9, pose: "kneel", dress: "gown", tint: "#f5efe0", hold: "sword", flip: true }),
  ];

  const scene = K.group(skyAndHorizon, earth, garageAndCar, houseShell, interiorRooms, faerieVignette, foldingInset, propsAndCast);

  const spots = {
    "The Riverman Inn": [102, 356],
    "Three-Car Garage": [140, GROUND - 62],
    "Front Porch": [306, G_TOP + 42],
    "Living Room": [gRoom.living.left + 30, GROUND - 74],
    "Butler’s Pantry": [gRoom.pantry.left + 51, GROUND - 56],
    "Kitchen": [gRoom.kitchen.mid + 9, GROUND - 56],
    "Folding Wing": [gRoom.folding.mid, GROUND - 56],
    "Master Bedroom": [gRoom.master.mid, GROUND - 80],
    "Upstairs Landing": [f2Room.landing.mid + 12, G_TOP - 76],
    "Vagrant’s Room": [f2Room.vagrant.left + 58, G_TOP - 72],
    "Ieuan’s Bedroom": [f2Room.ieuan.left + 64, G_TOP - 58],
    "Upper Shifting Hall": [f2Room.upperhall.mid, G_TOP - 52],
    "Attic Store": [574, F2_TOP - 36],
    "Attic Dormer": [716, F2_TOP - 38],
    "Laundry & Furnace": [cBay.laundry.mid, cBay.laundry.floor - 72],
    "Cavernous Cellar": [cBay.cavern.mid, cBay.cavern.floor - 76],
    "Candlelit Chamber": [cBay.dungeon.left + 88, DUNGEON_FLOOR - 66],
    "Faerie Forest": [1210, 360],
    "Back Lawn & River": [1132, GROUND + 14],
    "Goldwurm’s Spire": [1322, 200],
  };

  const settlements = {
    "The Riverman Inn": { at: spots["The Riverman Inn"], offset: [0, -58] },
    "Three-Car Garage": { at: spots["Three-Car Garage"], offset: [0, -78], major: true },
    "Front Porch": { at: spots["Front Porch"], offset: [-14, -22] },
    "Living Room": { at: spots["Living Room"], offset: [4, -40], major: true },
    "Butler’s Pantry": { at: spots["Butler’s Pantry"], offset: [0, -58] },
    "Kitchen": { at: spots["Kitchen"], offset: [0, -58] },
    "Folding Wing": { at: spots["Folding Wing"], offset: [0, -58] },
    "Master Bedroom": { at: spots["Master Bedroom"], offset: [0, -34], major: true },
    "Upstairs Landing": { at: spots["Upstairs Landing"], offset: [0, -30] },
    "Vagrant’s Room": { at: spots["Vagrant’s Room"], offset: [0, -34] },
    "Ieuan’s Bedroom": { at: spots["Ieuan’s Bedroom"], offset: [8, -48] },
    "Upper Shifting Hall": { at: spots["Upper Shifting Hall"], offset: [0, -54] },
    "Attic Store": { at: spots["Attic Store"], offset: [0, -24] },
    "Attic Dormer": { at: spots["Attic Dormer"], offset: [0, -24] },
    "Laundry & Furnace": { at: spots["Laundry & Furnace"], offset: [0, 100] },
    "Cavernous Cellar": { at: spots["Cavernous Cellar"], offset: [0, 102], major: true },
    "Candlelit Chamber": { at: spots["Candlelit Chamber"], offset: [0, 96], major: true },
    "Faerie Forest": { at: spots["Faerie Forest"], offset: [0, -18], major: true },
    "Back Lawn & River": { at: spots["Back Lawn & River"], offset: [0, -52] },
    "Goldwurm’s Spire": { at: spots["Goldwurm’s Spire"], offset: [-26, -64] },
  };

  const passages = [
    { from: "The Riverman Inn", to: "Front Porch", via: [[138, 434], [250, 526], [286, GROUND - 16]], mode: "land" },
    { from: "Three-Car Garage", to: "Front Porch", via: [[242, GROUND - 16]], mode: "land" },
    { from: "Front Porch", to: "Living Room", via: [[326, GROUND - 26]], mode: "land" },
    { from: "Living Room", to: "Upstairs Landing", via: [[gRoom.living.right - 18, GROUND - 16], [gRoom.living.right - 34, G_TOP - 16]], mode: "land" },
    { from: "Upstairs Landing", to: "Vagrant’s Room", via: [[f2Room.vagrant.left, G_TOP - 28]], mode: "land" },
    { from: "Vagrant’s Room", to: "Attic Store", via: [[f2Room.vagrant.left + 18, G_TOP - 14], [f2Room.vagrant.left + 18, F2_TOP - 14]], mode: "land" },
    { from: "Attic Store", to: "Attic Dormer", via: [[662, F2_TOP - 26]], mode: "land" },
    { from: "Attic Dormer", to: "Butler’s Pantry", via: [[gRoom.pantry.right - 11, F2_TOP - 16], [gRoom.pantry.right - 11, GROUND - 24]], mode: "land" },
    { from: "Butler’s Pantry", to: "Ieuan’s Bedroom", via: [[gRoom.pantry.right - 11, GROUND - 26], [gRoom.pantry.right - 11, G_TOP - 24], [f2Room.ieuan.left + 12, G_TOP - 24]], mode: "land" },
    { from: "Ieuan’s Bedroom", to: "Attic Dormer", via: [[gRoom.pantry.right - 11, G_TOP - 28], [gRoom.pantry.right - 11, F2_TOP - 18]], mode: "land" },
    { from: "Living Room", to: "Butler’s Pantry", via: [[gRoom.pantry.left, GROUND - 28]], mode: "land" },
    { from: "Butler’s Pantry", to: "Kitchen", via: [[gRoom.kitchen.left, GROUND - 28]], mode: "land" },
    { from: "Kitchen", to: "Folding Wing", via: [[gRoom.folding.left, GROUND - 28]], mode: "portal" },
    { from: "Folding Wing", to: "Master Bedroom", via: [[gRoom.master.left, GROUND - 28]], mode: "land" },
    { from: "Kitchen", to: "Master Bedroom", via: [[gRoom.folding.mid, GROUND - 24]], mode: "land" },
    { from: "Master Bedroom", to: "Faerie Forest", via: [[HOUSE_R + 4, G_TOP + 58], [1084, 444]], mode: "portal" },
    { from: "Kitchen", to: "Back Lawn & River", via: [[HOUSE_R + 18, GROUND + 4]], mode: "land" },
    { from: "Back Lawn & River", to: "Laundry & Furnace", via: [[1040, GROUND + 18], [308, GROUND - 6], [cBay.laundry.left + 26, cBay.laundry.floor - 22]], mode: "land" },
    { from: "Laundry & Furnace", to: "Cavernous Cellar", via: [[cBay.cavern.left, cBay.laundry.floor - 16]], mode: "land" },
    { from: "Cavernous Cellar", to: "Candlelit Chamber", via: [[cBay.cavern.right - 46, cBay.cavern.floor - 16], [cBay.dungeon.left + 4, DUNGEON_FLOOR - 22]], mode: "land" },
    { from: "Candlelit Chamber", to: "Butler’s Pantry", via: [[cBay.dungeon.right - 22, DUNGEON_FLOOR - 40], [gRoom.pantry.mid, GROUND - 12]], mode: "portal" },
    { from: "Vagrant’s Room", to: "Upper Shifting Hall", via: [[f2Room.ieuan.mid, G_TOP - 22]], mode: "portal" },
    { from: "Upper Shifting Hall", to: "Butler’s Pantry", via: [[gRoom.pantry.right - 11, G_TOP - 18], [gRoom.pantry.right - 11, GROUND - 26]], mode: "portal" },
    { from: "Butler’s Pantry", to: "Front Porch", via: [[gRoom.living.mid, GROUND - 22], [326, GROUND - 24]], mode: "land" },
    { from: "Living Room", to: "Folding Wing", via: [[gRoom.pantry.mid, GROUND - 26], [gRoom.kitchen.mid, GROUND - 26]], mode: "portal" },
    { from: "Attic Dormer", to: "Goldwurm’s Spire", directed: true, break: "Sightline only through the attic dormer over miles of faerie treetops." },
  ];

  const v = (id, place, label, locator, note, refs) => ({ id, place, label, locator, note, refs });

  return {
    id: "sorcerers-house",
    name: "Black House · 1300 Riverpath Road",
    title, author, category, companion,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    brief,
    note: "Four-tier architectural cutaway of the white-painted Black House at 1300 Riverpath Road, which expands from nine counted rooms to forty-plus as Bax inhabits it. Both portals—the Faerie forest window (Letter 20) and the painted silk screen to Manjushri (Letter 38)—belong to the ground-floor Master Bedroom; the rear exterior doors enter a three-chamber cellar; and the attic dormer overlooks Goldwurm’s Spire. Vertical alignment of shifting chambers is reconstructed so all four tiers read at once.",
    sources: elevSources,
    geography: {
      chart: "elevation",
      horizon: GROUND,
      cartouche: [212, 84],
      brief,
      allEstimated: true,
      scale: { label: "Four tiers · rooms expand with occupancy" },
    },
    scene,
    places: {
      settlements,
      titles: {
        "ATTIC & FAERIE SIGHTLINE": { at: [664, 166], size: 12, kind: "tier" },
        "SUBTERRANEAN CELLAR & DUNGEON": { at: [664, 866], size: 12, kind: "tier" },
        "Medicine Man Road": { at: [148, 630], size: 11, kind: "region" },
        "River & Skotos Bank": { at: [1312, 770], size: 11, kind: "river" },
        "Folding floor: 5+4, 6–7, 8, 40+": { at: [1197, 916], size: 10.5, kind: "chamber" },
      },
      details: {
        "Room 12 · 0.5 mi away": { at: [102, 372], minZoom: 1.7, offset: [0, 26] },
        "Mrs. Naber’s fence": { at: [32, GROUND - 16], minZoom: 2.0, offset: [26, -16] },
        "Martha’s deed (p. 20)": { at: [314, GROUND - 30], minZoom: 1.9, offset: [-26, -14] },
        "Limousine AQ1313 & trunk": { at: [192, GROUND - 46], minZoom: 1.7, offset: [0, -14] },
        "Wire cage (Winkle freed)": { at: [478, F2_TOP - 32], minZoom: 1.8, offset: [0, -12] },
        "Escritoire & 3 Greek coins": { at: [664, F2_TOP - 24], minZoom: 1.8, offset: [0, -14] },
        "Triannulus & Longlight": { at: [f2Room.landing.right - 20, G_TOP - 14], minZoom: 1.9, offset: [0, -16] },
        "Gold-headed crutch (L41)": { at: [f2Room.vagrant.left + 85, G_TOP - 40], minZoom: 2.0, offset: [0, -14] },
        "Helical pantry stair (L9)": { at: [gRoom.pantry.right - 11, G_TOP - 2], minZoom: 1.8, offset: [32, 0] },
        "Quorn chained at door (L17)": { at: [f2Room.ieuan.left + 18, G_TOP - 22], minZoom: 1.9, offset: [18, -14] },
        "Painted silk screen (L38)": { at: [gRoom.master.mid + 16, GROUND - 58], minZoom: 1.7, offset: [0, -14] },
        "Master-bedroom Faerie window (L20)": { at: [HOUSE_R - 2, G_TOP + 58], minZoom: 1.8, offset: [-42, -16] },
        "White stag in Faerie": { at: [1224, 434], minZoom: 1.7, offset: [0, -24] },
        "Mushroom fairy ring (L7)": { at: [1086, GROUND + 12], minZoom: 1.7, offset: [0, 14] },
        "Catfish & Ambrosius’s ring (L4)": { at: [1318, GROUND + 124], minZoom: 1.8, offset: [0, -22] },
        "Second uneven cellar stair (L31)": { at: [cBay.cavern.right - 26, cBay.cavern.floor - 48], minZoom: 1.9, offset: [-32, -14] },
        "Fox Sword (12th-c. ken)": { at: [cBay.dungeon.right - 30, DUNGEON_FLOOR - 22], minZoom: 1.8, offset: [0, -16] },
      },
      regions: {
        "Riverman Inn & Garage": [20, 320, 294, 290],
        "Attic & Dormer Sightline": [340, 150, 680, 174],
        "Second Floor Chambers": [310, 304, 704, 148],
        "Ground Floor & Portals": [310, 436, 704, 154],
        "Cellar Cavern & Dungeon": [310, 578, 704, 232],
        "Faerie Forest & Spire": [1020, 140, 368, 390],
        "Back Lawn, River & Folding Inset": [1010, 550, 380, 390],
      },
    },
    passages,
    books: [{
      title,
      sources: elevSources,
      limits: "The white-painted two-storey house, ground-floor Master Bedroom portals, pantry helical stair, three-bay garage with 6-door 3-axle limousine AQ1313, and three-chamber cellar come from Letters 1–42 (Tor Books, 2010). The Riverman Inn hill, river bank alignment, and folding-floor progression inset are schematic reconstructions.",
      routes: [
        {
          name: "Bax’s arrival & the growing house",
          major: true,
          time: "Letters 1–20 & 38",
          refs: [0, 1, 3, 5, 6, 7, 10, 12],
          stops: ["The Riverman Inn", "Front Porch", "Living Room", "Upstairs Landing", "Vagrant’s Room", "Attic Store", "Attic Dormer", "Butler’s Pantry", "Kitchen", "Folding Wing", "Master Bedroom"],
          note: "From Room 12 of the Riverman Inn Bax enters Black House, receives his deed from Martha, climbs into the attic, learns the helical pantry stair, and watches nine rooms multiply beyond forty.",
          visits: [
            v("grow/inn", "The Riverman Inn", "Paroled at Room 12", "Letter 1, pp. 9–10", "Fresh out of Building 19 and low on cash, Bax writes Shell from Mutazz’s motel half a mile from Black House.", [0]),
            v("grow/porch", "Front Porch", "Deed already in Bax’s name", "Letter 2, pp. 12–20", "After Bax breaks in by the side door, Martha Murrey produces the GEAS Inc. deed naming Baxter Dunn as owner.", [1]),
            v("grow/living", "Living Room", "Camp by the hearth", "Letters 2–5, pp. 13–39", "Bax warms himself by the working fireplace, hauls in a neighbor’s recliner, and counts five initial rooms downstairs.", [1, 3]),
            v("grow/landing", "Upstairs Landing", "Startling Emlyn at dusk", "Letter 2, p. 15", "Mounting the front stair, Bax frightens an intruder out through a closed upper window, claiming the dropped triannulus.", [1]),
            v("grow/vagrant", "Vagrant’s Room", "Closet trapdoor & oak rungs", "Letter 5, pp. 34–36", "Searching the upper halls where six or seven bedrooms shift, Bax finds oak rungs climbing from a closet to the attic.", [3]),
            v("grow/attic", "Attic Store", "Cash mattress & gold coins", "Letters 5 & 9, pp. 36–75", "Wider than the storeys below, the attic holds Winkle’s wire cage, heavy black furniture, and an escritoire with three Greek gold coins.", [3, 6]),
            v("grow/dormer", "Attic Dormer", "Unbroken green treetops", "Letters 7 & 9, pp. 49, 73", "Forcing the painted sash reveals an endless sea of leaves and Goldwurm’s distant Spire.", [4, 6]),
            v("grow/pantry", "Butler’s Pantry", "Hidden helical stair door", "Letter 9, pp. 70–71", "Unknown even to Martha, a panel at the rear of the pantry opens onto a spiral shaft rising to Ieuan’s room and the attic.", [6]),
            v("grow/kitchen", "Kitchen", "Washing the catfish ring", "Letter 4, p. 29", "At the old kitchen sink Bax cleans the shifting-gem ring cut from a river catfish belly.", [2]),
            v("grow/folding", "Folding Wing", "Forty rooms & laboratory", "Letters 8, 11 & 38, pp. 54, 88, 267", "Five ground-floor corner rooms expand into studio, conservatory, sunroom, and laboratory as Bax and Kate Finn search for George.", [5, 7, 12]),
            v("grow/master", "Master Bedroom", "Two concealed fireplaces", "Letter 20, pp. 139–144", "Old Nick sets up the ground-floor suite off the little hall with the attic four-poster, washstand fireplace, and painted silk screen.", [10]),
          ],
        },
        {
          name: "Winker’s release & Faerie portals",
          major: true,
          time: "Letters 5, 20 & 38",
          refs: [3, 10, 12],
          stops: ["Attic Store", "Vagrant’s Room", "Upstairs Landing", "Living Room", "Butler’s Pantry", "Kitchen", "Master Bedroom", "Faerie Forest"],
          note: "Freed from Ieuan’s attic wire cage, Winker Inari guides Bax through both ground-floor Master Bedroom portals: the window onto the white stag’s forest (L20) and the painted silk screen to Manjushri (L38).",
          visits: [
            v("portal/cage", "Attic Store", "Unlatching the wire cage", "Letter 5, pp. 36–38", "Climbing the attic rungs, Bax releases the caged red fox Winkle, winning a loyal familiar and lover.", [3]),
            v("portal/down", "Vagrant’s Room", "Descending from the attic", "Letter 5, p. 38", "Winkle follows Bax down through the closet trapdoor into the shifting second floor.", [3]),
            v("portal/stair", "Upstairs Landing", "Across the upper landing", "Letter 8, p. 56", "Exploring the upper corridor after his release, the fox first speaks aloud to startled Bax.", [5]),
            v("portal/hearth", "Living Room", "Winkle by the chair", "Letter 8, pp. 56–58", "Sitting beside Bax’s salvaged recliner, Winkle warns him about Ieuan and the house’s true nature.", [5]),
            v("portal/hall", "Butler’s Pantry", "Toward the little hall", "Letter 20, p. 139", "Past the dining room and pantry lies the narrow passage leading into the ground-floor Master Bedroom.", [10]),
            v("portal/kitchen", "Kitchen", "Stealing the longlight", "Letter 8, p. 55", "From the kitchen cabinet Winkle retrieves the silver longlight needed for dark passages.", [5]),
            v("portal/screen", "Master Bedroom", "Silk screen & window sill", "Letters 20 & 38, pp. 146, 264", "Both thresholds sit on the ground floor: the painted silk screen swings open to Musashi and Manjushri, and the window looks straight into faerie.", [10, 12]),
            v("portal/forest", "Faerie Forest", "The white stag & Orizia", "Letter 20, pp. 146–148", "Climbing out the Master Bedroom window, Bax meets Winker Inari in silk kimono and sights a white deer among ancient pines.", [10]),
          ],
        },
        {
          name: "Emlyn & Goldwurm’s Spire",
          time: "Letters 2, 8–9 & 38",
          refs: [1, 5, 6, 12],
          stops: ["Upstairs Landing", "Living Room", "Butler’s Pantry", "Ieuan’s Bedroom", "Attic Dormer", "Goldwurm’s Spire"],
          note: "Emlyn flees through a closed upper window, later reconciles with Bax, teaches the triannulus, reveals the helical pantry stair past Ieuan’s room, and points out Goldwurm’s Spire.",
          visits: [
            v("emlyn/window", "Upstairs Landing", "Flight through closed glass", "Letter 2, p. 15", "Surprised in the dark, Emlyn drops the triannulus and longlight and exits a shut upstairs window without hitting the lawn.", [1]),
            v("emlyn/truce", "Living Room", "Mistaken twin reconciled", "Letter 8, pp. 58–62", "After Bax mistakes Emlyn for his violent twin Ieuan, the two make peace and compare notes on the shifting rooms.", [5]),
            v("emlyn/shaft", "Butler’s Pantry", "Opening the spiral shaft", "Letter 9, p. 70", "Emlyn unlatches the concealed door at the back of the pantry to expose the tight helical staircase.", [6]),
            v("emlyn/ieuan", "Ieuan’s Bedroom", "Cluttered four-poster & Quorn", "Letters 9 & 17, pp. 71, 118", "Opening off the helical stair, Ieuan’s dim bedroom holds ringed furniture and later the chained dwarf Quorn.", [6, 9]),
            v("emlyn/dormer", "Attic Dormer", "Cranking open the sash", "Letter 9, pp. 73–74", "At the attic dormer Emlyn explains that Goldwurm strangled his master Ambrosius and threw him into the river.", [6]),
            v("emlyn/spire", "Goldwurm’s Spire", "Distant warlock’s needle", "Letters 9 & 38, pp. 74, 269", "Across miles of faerie canopy rises Goldwurm’s dark hilltop tower, still visible when Bax and Kate Finn force the sash.", [6, 12]),
          ],
        },
        {
          name: "The midnight cellar rescue",
          major: true,
          time: "Letter 31",
          refs: [11],
          stops: ["Living Room", "Butler’s Pantry", "Kitchen", "Back Lawn & River", "Laundry & Furnace", "Cavernous Cellar", "Candlelit Chamber", "Butler’s Pantry"],
          note: "Alerted by Toby and Winker, Bax and Doris step outside to the rear cellar doors, cross the spider-hung cavern, banish dwarf Quorn by housemaster authority, rescue Cathy and Orizia, and return via Winker’s shortcut door.",
          visits: [
            v("cellar/alarm", "Living Room", "Toby’s alarm at midnight", "Letter 31, p. 225", "Learning reporter Cathy Ruth and Madame Orizia vanished downstairs, Bax grabs his pistol and flashlight with Doris.", [11]),
            v("cellar/exit", "Butler’s Pantry", "Past the darkened dining room", "Letter 31, p. 226", "Unaware of Old Nick’s inner basement shortcut, Bax leads Doris toward the rear yard to reach the outside cellar doors.", [11]),
            v("cellar/back", "Kitchen", "Out through the back door", "Letter 31, p. 226", "They cross the kitchen onto the moonlit rear lawn overlooking the steep wooded river slope.", [11]),
            v("cellar/doors", "Back Lawn & River", "Lifting the sloped hasp", "Letter 31, p. 226", "Bax throws back the unlocked exterior cellar doors and starts down the steep wooden stairs.", [11]),
            v("cellar/laundry", "Laundry & Furnace", "Washer, dryer & coal furnace", "Letters 20 & 31, pp. 140, 226", "Past the electric laundry Nick installed (first credit payment due July) and the cold furnace stand two stone walls.", [10, 11]),
            v("cellar/cavern", "Cavernous Cellar", "Cobwebs & wall-less stair", "Letter 31, pp. 227–228", "A vast subterranean cavern filled with dusty shelves, saucer-sized spiders, and a steep unbacked wooden stair climbs to a locked door.", [11]),
            v("cellar/dungeon", "Candlelit Chamber", "Quorn banished & Fox Sword", "Letter 31, pp. 228–231", "Shooting the lock, Bax expels dwarf Quorn by owner’s authority, frees Cathy and Orizia, and receives Winker’s 12th-century Japanese ken.", [11]),
            v("cellar/shortcut", "Butler’s Pantry", "Winker’s unbroken door", "Letter 31, p. 231", "Winker opens a solid door in the dungeon wall that steps them straight back up into the ground-floor pantry.", [11]),
          ],
        },
        {
          name: "The limousine trunk & Nicholas",
          time: "Letters 14, 31 & 41–42",
          refs: [8, 11, 13],
          stops: ["Three-Car Garage", "Front Porch", "Living Room", "Folding Wing"],
          note: "Locksmith Les Nilsen exposes the 6-door, 3-axle antique limousine AQ1313 in Bay 3; bailed George breaks open its rear trunk releasing skeletal Nicholas and vanishes inside the shifting house.",
          visits: [
            v("trunk/bay", "Three-Car Garage", "Six-door AQ1313 unveiled", "Letters 14 & 20, pp. 108, 151", "Beyond vintage mowers and dusty furniture in Bays 1–2 sits the massive three-axle limousine with its four-man rear trunk.", [8, 10]),
            v("trunk/porch", "Front Porch", "George bursts the hasp", "Letter 31, pp. 232–233", "Minutes after the cellar rescue, bailed George cracks open the trunk on the drive and faces skeletal Nicholas.", [11]),
            v("trunk/chase", "Living Room", "Chasing Nicholas indoors", "Letter 31, p. 233", "George pursues the blood-drinking construct straight through the reception hall into the darkened house.", [11]),
            v("trunk/vanish", "Folding Wing", "Lost in folded chambers", "Letters 31 & 38, pp. 233, 267", "Both vanish into the surplus chambers until siege night when Nick, George, Doris, and Orizia lock Nicholas back in the trunk.", [11, 13]),
          ],
        },
        {
          name: "Catfish ring & fairy ring",
          time: "Letters 4 & 7",
          refs: [2, 4],
          stops: ["Back Lawn & River", "Kitchen", "Butler’s Pantry", "Living Room"],
          note: "From the river bank and backyard fairy ring come two of Black House’s earliest marvels: Ambrosius’s shifting gem ring inside a catfish and midnight dancers beneath the moon.",
          visits: [
            v("ring/river", "Back Lawn & River", "Mushroom ring & 50-ft slope", "Letters 4 & 7, pp. 28, 46", "A steep wooded slope drops from the mushroom fairy ring down to the river where Goldwurm cast murdered Ambrosius.", [2, 4]),
            v("ring/sink", "Kitchen", "Gutting the third fish", "Letter 4, p. 29", "After setting the triannulus to fish, Bax guts a neighbor’s catfish at the sink and washes out a heavy shifting-gem gold ring.", [2]),
            v("ring/pantry", "Butler’s Pantry", "Carrying the ring inside", "Letters 4 & 7, pp. 29, 46", "Past the darkened dining room and pantry lies Bax’s makeshift camp by the living-room fireplace.", [2, 4]),
            v("ring/hearth", "Living Room", "Three game birds at dawn", "Letter 7, pp. 46–47", "Waking from his anomalous window dream of fairy-ring dancers, Bax finds three dead game birds laid beside the living-room hearth.", [4]),
          ],
        },
        {
          name: "Old Nick & the siege return",
          time: "Letters 17–20 & 41–42",
          refs: [9, 10, 13],
          stops: ["Vagrant’s Room", "Upper Shifting Hall", "Butler’s Pantry", "Front Porch", "Three-Car Garage"],
          note: "Evicted as a limping tramp from an upstairs room, Old Nick returns as butler, furnishes Black House, helps re-lock Nicholas into the limousine trunk on siege night, and sheds his disguise as Zwart Black.",
          visits: [
            v("nick/tramp", "Vagrant’s Room", "Evicting Nick & Toby", "Letter 17, p. 118", "Bax finds a ragged limping tramp and small terrier camped upstairs and turns them out—only for Nick to walk back as butler.", [9]),
            v("nick/upperhall", "Upper Shifting Hall", "Locked doors & multiplying rooms", "Letters 5 & 17, pp. 34, 118", "Past the vagrant’s room runs the shifting upper hall where extra bedrooms and locked doors appear beside Toby.", [3, 9]),
            v("nick/butler", "Butler’s Pantry", "Master of the hidden stairs", "Letters 18 & 20, pp. 122, 140", "Hired formally in Letter 20, Old Nick navigates Black House’s shifting passages and cellar effortlessly.", [10]),
            v("nick/crutch", "Front Porch", "Gold-headed crutch unveiled", "Letter 41, pp. 284–286", "Walking with his gold-headed crutch like a hiker’s staff, Zwart Black drops the butler mask before leaving for faerie with Martha.", [13]),
            v("nick/garage", "Three-Car Garage", "Trunk shut with Doris’s phone", "Letters 41–42, pp. 282, 290", "Armed with crucifix and garlic, Nick, George, Doris, and Orizia force Nicholas back into AQ1313’s trunk before Nicholas phones Bax.", [13]),
          ],
        },
      ],
    }],
  };
}

// ============================================================================
// 2. EPISTOLARY BOARD: sorcerers-house-letters (diagram:board)
// ============================================================================
const GEORGE_LETTERS = new Set([2, 4, 5, 7, 8, 9, 11, 12, 14, 20, 23, 28, 36, 37, 41]);
const DISPUTE_LETTERS = new Set([5, 16, 22, 23, 31, 33, 35, 37, 39, 41, 44]);
const CUSTODY_LETTERS = new Set([1, 3, 10, 15, 16, 21, 25, 27, 35, 36, 44]);
const GAP_LETTERS = new Set([5, 21, 24, 25, 27, 37, 41, 42, 43, 44]);

function letterLenses(n) {
  const out = ["correspondence"];
  if (n === 2 || n === 34) out.push("deed");
  if (GEORGE_LETTERS.has(n)) out.push("george");
  if (DISPUTE_LETTERS.has(n)) out.push("dispute");
  if (CUSTODY_LETTERS.has(n)) out.push("custody");
  if (GAP_LETTERS.has(n)) out.push("gaps");
  return out;
}

function letterHypotheses(n) {
  const out = [];
  if (DISPUTE_LETTERS.has(n)) out.push("bax-wrote-44");
  if (new Set([2, 16, 22, 30, 31, 37, 41, 44]).has(n)) out.push("george-reformed");
  if (new Set([20, 31, 34, 37, 38, 41, 44]).has(n)) out.push("faerie-swap");
  return out;
}

function letters() {
  const spec = [];
  // Hero radial wheel centered slightly higher (CY = 430) to open room for the bottom 1–44 Channel Handoff Sparkbar!
  const CX = 700, CY = 434;
  const R_SEAL_OUTER = 74, R_SEAL_SOLID = 68, R_SEAL_DASH = 61;
  const R_BADGE = 230, R_ARC = 258, R_NAME = 285, R_44 = 298;

  const letterSources = [
    print("Letters 1–44, pp. 9–297"),
    print("Letter 2, “Your Brother”, p. 20 (Black House deed)"),
    print("Letter 5, “So Many Shades of Black”, pp. 31–42 (embedded Doris note)"),
    print("Letter 24, “Never Trust”, pp. 197–198 (Iron Mike)"),
    print("Letter 27, “Remember the Pistols?”, pp. 209–210 (missing earlier pistol letter)"),
    print("Letter 44, “Home!”, pp. 295–297"),
    print("Compiler’s Note, pp. 299–300 (custodial suppliers & omitted dates)"),
    print("Significant Names, pp. 301–302"),
  ];

  const pt = (r, deg) => [
    round(CX + r * Math.sin((deg * Math.PI) / 180)),
    round(CY - r * Math.cos((deg * Math.PI) / 180)),
  ];
  const arcPath = (r, a0, a1, step = 2) => {
    const span = a1 - a0;
    const n = Math.max(4, Math.ceil(Math.abs(span) / step));
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push(pt(r, a0 + (span * i) / n));
    return "M" + pts.map(([x, y]) => x + " " + y).join("L");
  };
  const circlePath = (r, steps = 72) => {
    const pts = [];
    for (let i = 0; i < steps; i++) pts.push(pt(r, (360 * i) / steps));
    return "M" + pts.map(([x, y]) => x + " " + y).join("L") + "Z";
  };

  // Five correspondents spaced around Bax, leaving clean 1-slot notches for rim gap/omission markers
  const GROUPS = [
    ["George", "George", -114, -14],
    ["Millie", "Millie", 14, 77],
    ["Shell", "Shell", 90, 166],
    ["Doris", "Doris", 184, 192],
    ["Orizia", "Madame Orizia", 210, 232],
  ];

  const byNumber = new Map(LETTERS.map((row) => [row[0], row]));
  const letterAngles = new Map();

  // 0. Background framing bands FIRST (board.js requires bands before marks laid over them!)
  spec.push(
    {
      mark: "band",
      id: "band-provenance",
      box: [34, 290, 314, 312],
      label: "Who supplied the letters",
      side: "top",
      anchor: "start",
      tint: "ink",
      line: "solid",
      weight: 1.0,
      size: 11.5,
      name: "Who supplied the 44 letters",
      locator: "Compiler’s Note, pp. 299–300",
      refs: [6],
      books: [title],
      note: "Three custodians supplied all 44 letters to the Compiler: Millicent Kay Dunn (including Bax’s own incoming mail!), Tina Hawes Kojac (late father Shell’s 7 letters), and Mrs. Orizia Pogach (plural letters, only L25 printed).",
    },
    {
      mark: "band",
      id: "band-readings",
      box: [1052, 136, 314, 316],
      label: "Three readings of Letter 44",
      side: "top",
      anchor: "start",
      tint: "rose",
      line: "double",
      weight: 1.0,
      size: 11.5,
      name: "Competing readings of Letter 44",
      locator: "Letter 44 & Compiler’s Note, pp. 295–300",
      refs: [5, 6],
      books: [title],
      note: "Toggle the mode bar below to test three competing hypotheses on Letter 44 (“Home!”): Bax impersonating George, George reformed at face value, or a voluntary mutual swap across faerie.",
    },
    {
      mark: "band",
      id: "handoff-sparkbar",
      box: [388, 778, 624, 146],
      label: "1–44 channel handoff · L16 Millie takeover",
      side: "top",
      anchor: "start",
      tint: "ink",
      line: "solid",
      weight: 1.0,
      size: 11,
      name: "1–44 Channel Handoff Sparkbar",
      locator: "Letters 1–44, pp. 9–297",
      refs: [0],
      books: [title],
      note: "Sequence rhythm across all 44 letters: George receives Bax’s main narrative through Letter 14, then Millie opens her secret channel in Letter 16 and receives seven of Bax’s remaining reports plus disputed Letter 44.",
    },
  );

  // 1. Outer seal rim
  spec.push({ mark: "shape", path: circlePath(R_SEAL_OUTER), fill: "paper", tint: "ink", weight: 1.4 });

  // 2. Correspondent outer brackets, end-cap pips, and arc names
  for (const [key, displayName, start, end] of GROUPS) {
    const subset = LETTERS.filter(([, way, party]) => way !== "x" && party === key).map(([n]) => n);
    subset.forEach((n, i) => {
      const deg = subset.length > 1 ? start + ((end - start) * i) / (subset.length - 1) : (start + end) / 2;
      letterAngles.set(n, deg);
    });
    const a0 = start - 3.3, a1 = end + 3.3;
    spec.push({ mark: "shape", path: arcPath(R_ARC, a0, a1), tint: "ink", weight: 1.35 });
    for (const edge of [a0, a1]) {
      spec.push({ mark: "dot", at: pt(R_ARC, edge), r: 2.3, shape: "circle", tint: "ink" });
    }
    const midDeg = (start + end) / 2;
    const flip = midDeg > 90 && midDeg < 270;
    const textAngle = round(flip ? midDeg - 180 : midDeg);
    const namePos = pt(flip ? R_NAME + 8 : R_NAME - 3, midDeg);
    spec.push({
      mark: "text",
      at: namePos,
      text: displayName,
      size: 19,
      anchor: "middle",
      angle: textAngle,
      tint: "ink",
    });
  }

  // 3. Central Bax medallion (dark walnut-ink seal with live 43/44 <-> 44/44 counter)
  spec.push({
    mark: "dot",
    id: "bax-seal",
    at: [CX, CY],
    r: R_SEAL_SOLID,
    shape: "circle",
    tint: "ink",
    name: "Bax Dunn · Center of the Correspondence",
    locator: "Letters 1–43",
    refs: [0],
    books: [title],
    note: "Every one of the first 43 letters either leaves Bax’s hand (29 outgoing) or arrives at his desk (14 incoming). Only Letter 44 breaks the radial pattern.",
  });
  spec.push({ mark: "shape", path: circlePath(R_SEAL_DASH, 64), tint: "paper", line: "dotted", weight: 0.9 });
  spec.push({
    mark: "shape",
    path: `M${CX - 16} ${CY - 25}L${CX + 16} ${CY - 25}L${CX + 16} ${CY - 43}L${CX - 16} ${CY - 43}ZM${CX - 16} ${CY - 43}L${CX} ${CY - 32}L${CX + 16} ${CY - 43}`,
    tint: "paper",
    weight: 1.35,
  });
  spec.push({ mark: "text", at: [CX, CY + 12], text: "Bax", size: 36, anchor: "middle", tint: "paper" });
  spec.push({
    mark: "text",
    at: [CX, CY + 39],
    text: "43 / 44",
    size: 13,
    anchor: "middle",
    tint: "paper",
    when: { hypothesis: "bax-wrote-44", show: "hide" },
  });
  spec.push({
    mark: "text",
    at: [CX, CY + 39],
    text: "44 / 44",
    size: 13,
    anchor: "middle",
    tint: "paper",
    when: { hypothesis: "bax-wrote-44", show: "only" },
  });

  // 4. All 44 numbered letter badges (1..43 around the rim, diamond 37 unmailed, crimson 44 at 12 o'clock)
  for (let n = 1; n <= 44; n++) {
    const [, way, party, shortName, note, refs] = byNumber.get(n);
    const id = "l" + String(n).padStart(2, "0");
    const lens = letterLenses(n);
    const hypothesis = letterHypotheses(n);
    if (n === 44) {
      spec.push({
        mark: "dot",
        id,
        at: pt(R_44, 0),
        r: 19,
        shape: "circle",
        tint: "red",
        label: "44",
        side: "on",
        size: 17.5,
        name: "Letter 44 · " + shortName,
        note,
        locator: "Letter 44",
        refs,
        books: [title],
        lens,
        ...(hypothesis.length ? { hypothesis } : {}),
        when: { hypothesis: "bax-wrote-44", tint: "rose" },
      });
    } else {
      const deg = letterAngles.get(n);
      const isOut = way === "out";
      const isUnmailed = n === 37;
      spec.push({
        mark: "dot",
        id,
        at: pt(R_BADGE, deg),
        r: isUnmailed ? 11.8 : 11.8,
        shape: isUnmailed ? "diamond" : isOut ? "circle" : "ring",
        tint: isUnmailed ? "red" : isOut ? "teal" : "gold",
        label: String(n),
        side: "on",
        size: 11.2,
        name: "Letter " + n + " · " + shortName,
        note: `${isUnmailed ? "George → Bax (unmailed note left at Black House)" : isOut ? "Bax → " + (party === "Orizia" ? "Madame Orizia" : party) : (party === "Orizia" ? "Madame Orizia" : party) + " → Bax"}. ${note}`,
        locator: "Letter " + n,
        refs,
        books: [title],
        lens,
        ...(hypothesis.length ? { hypothesis } : {}),
      });
    }
  }

  // 5. Three Rim Gap / Omission Cross Markers tucked cleanly in open rim notches beside their correspondent arcs
  spec.push(
    {
      mark: "dot",
      id: "gap-doris-embed",
      at: pt(R_ARC + 10, 173),
      r: 5.5,
      shape: "cross",
      tint: "teal",
      label: "L5 embed",
      side: "right",
      size: 11,
      lens: ["gaps", "correspondence"],
      name: "Doris’s embedded lunch invite (Letter 5)",
      locator: "Letter 5, pp. 32–33",
      refs: [2],
      books: [title],
      note: "Doris Griffin’s Country Hill lunch invitation survives only because Bax transcribes it verbatim inside Letter 5 to George.",
    },
    {
      mark: "dot",
      id: "gap-shell-pistols",
      at: pt(R_ARC + 36, 146),
      r: 5.5,
      shape: "cross",
      tint: "gold",
      label: "missing\npistol letter",
      side: "right",
      size: 11,
      lens: ["gaps", "custody"],
      name: "Missing earlier pistol letter to Shell",
      locator: "Letter 27, p. 209",
      refs: [4],
      books: [title],
      note: "In Letter 27 Bax asks Shell to remember the dueling pistols he told him about, yet no earlier printed letter to Shell mentions them—proving a silent gap in Tina Kojac’s packet.",
    },
    {
      mark: "dot",
      id: "gap-orizia-omitted",
      at: pt(R_ARC + 24, 244),
      r: 5.5,
      shape: "cross",
      tint: "violet",
      label: "omitted\nOrizia letters",
      side: "below",
      size: 11,
      lens: ["gaps", "custody"],
      name: "Omitted letters from Bax to Orizia",
      locator: "Letter 43 & Compiler’s Note, pp. 293–300",
      refs: [0, 6],
      books: [title],
      note: "The Compiler thanks Mrs. Orizia Pogach for “the letters” (plural) she received from Bax, and Letter 43 references an unprinted house note, yet only Letter 25 is printed.",
    },
  );

  // 6. Radial swirling cords connecting Bax's seal rim to all 43 correspondent badges
  for (let n = 1; n <= 43; n++) {
    const [, way] = byNumber.get(n);
    const id = "l" + String(n).padStart(2, "0");
    const deg = letterAngles.get(n);
    const originDeg = deg + 28;
    const isOut = way === "out";
    const rimPt = pt(R_SEAL_OUTER + 1.5, originDeg);
    const mid1 = pt(126, deg + 22);
    const mid2 = pt(178, deg + 6);
    const lens = letterLenses(n);
    const hypothesis = letterHypotheses(n);
    spec.push({
      mark: "link",
      from: isOut ? rimPt : id,
      to: isOut ? id : rimPt,
      via: isOut ? [mid1, mid2] : [mid2, mid1],
      bend: "arc",
      arrow: "end",
      tint: n === 37 ? "red" : isOut ? "teal" : "gold",
      weight: n === 37 ? 1.85 : 1.35,
      lens,
      ...(hypothesis.length ? { hypothesis } : {}),
    });
  }

  // 7. Letter 44's crimson bridge across the top gap (George -> 44 -> Millie as printed; Bax -> 44 -> Millie under hypothesis)
  spec.push({
    mark: "dot",
    id: "l44-from-george",
    at: pt(R_ARC, -21),
    r: 4.5,
    shape: "circle",
    tint: "red",
    lens: ["correspondence", "george", "dispute"],
    when: { hypothesis: "bax-wrote-44", show: "hide" },
  });
  spec.push({
    mark: "link",
    from: "l44-from-george",
    to: "l44",
    bend: "arc",
    via: [pt(290, -10.5)],
    tint: "red",
    weight: 3.2,
    lens: ["correspondence", "george", "dispute"],
    when: { hypothesis: "bax-wrote-44", show: "hide" },
  });
  spec.push({
    mark: "dot",
    id: "l44-from-bax",
    at: pt(R_SEAL_OUTER + 1.5, 28),
    r: 4.5,
    shape: "circle",
    tint: "rose",
    lens: ["correspondence", "dispute"],
    when: { hypothesis: "bax-wrote-44", show: "only" },
  });
  spec.push({
    mark: "link",
    id: "bax-arc-44",
    from: "l44-from-bax",
    to: "l44",
    bend: "arc",
    via: [pt(138, 12), pt(212, 0)],
    arrow: "end",
    tint: "rose",
    line: "dashed",
    weight: 3.0,
    lens: ["correspondence", "dispute"],
    when: { hypothesis: "bax-wrote-44", show: "only" },
  });
  spec.push({
    mark: "link",
    from: "l44",
    to: pt(R_ARC, 21),
    bend: "arc",
    via: [pt(290, 10.5)],
    arrow: "end",
    tint: "red",
    weight: 3.2,
    lens: ["correspondence", "dispute"],
    when: { hypothesis: "bax-wrote-44", tint: "rose" },
  });

  // 8. Left Margin: Count Toggle, Custodial Provenance (3 Suppliers), Silence Card, Clean Legend
  spec.push(
    {
      mark: "card",
      id: "bax-count",
      box: [34, 210, 314, 68],
      title: "Bax writes or reads 43 of 44",
      text: "29 out, 14 in · one closing letter signed George.",
      shape: "round",
      tint: "ink",
      size: 13.5,
      name: "The count",
      locator: "Letters 1–44",
      refs: [0],
      books: [title],
      note: "Every one of the first 43 letters goes to Bax or comes from him. The 44th (“Home!”, pp. 295–297) is addressed to Millie and signed George.",
      when: { hypothesis: "bax-wrote-44", show: "hide" },
    },
    {
      mark: "card",
      id: "bax-count-hyp",
      box: [34, 210, 314, 68],
      title: "Under the hypothesis: 44 of 44",
      text: "30 out, 14 in · Letter 44 in Bax’s hand.",
      shape: "round",
      tint: "rose",
      line: "dashed",
      size: 13.5,
      name: "The count under the hypothesis",
      locator: "Letters 1–44",
      refs: [0, 5],
      books: [title],
      note: "If Bax wrote Letter 44 in George’s name, every letter in the book passes through Bax’s desk: 30 out, 14 in. The printed signature stays George.",
      when: { hypothesis: "bax-wrote-44", show: "only" },
    },
    {
      mark: "card",
      id: "cust-millie",
      box: [46, 322, 290, 90],
      title: "Millicent Kay Dunn",
      text: "Bax’s letters to George & Millie, plus Bax’s own incoming mail from Shell, Doris, Orizia & George.",
      shape: "round",
      tint: "blue",
      size: 12,
      lens: ["custody", "dispute"],
      hypothesis: ["bax-wrote-44", "faerie-swap"],
      name: "Custodian · Millicent Kay Dunn",
      locator: "Compiler’s Note, p. 299",
      refs: [6],
      books: [title],
      note: "Millie loaned the bulk of the collection—including letters addressed to Bax himself—strong custodial proof that Bax lived with her as “George.”",
    },
    {
      mark: "card",
      id: "cust-kojac",
      box: [46, 420, 290, 82],
      title: "Tina Hawes Kojac",
      text: "Sold late father Shell’s 7 letters (1, 3, 10, 15, 21, 27, 35); misses earlier pistol letter.",
      shape: "round",
      tint: "gold",
      size: 12,
      lens: ["custody", "gaps"],
      name: "Custodian · Tina Hawes Kojac",
      locator: "Compiler’s Note, p. 299",
      refs: [4, 6],
      books: [title],
      note: "Sheldon Hawes’s daughter answered the Compiler’s notice and sold seven letters Bax sent to her father in prison, though Letter 27 proves at least one pistol letter went missing.",
    },
    {
      mark: "card",
      id: "cust-orizia",
      box: [46, 510, 290, 82],
      title: "Mrs. Orizia Pogach",
      text: "Supplied Bax’s “letters” (plural); only Letter 25 appears in print.",
      shape: "round",
      tint: "violet",
      size: 12,
      lens: ["custody", "gaps"],
      name: "Custodian · Mrs. Orizia Pogach",
      locator: "Compiler’s Note, p. 299",
      refs: [6],
      books: [title],
      note: "Madame Orizia turned over multiple letters from Baxter Dunn, yet the Compiler prints only Letter 25 and omits her house note cited in Letter 43.",
    },
    {
      mark: "card",
      id: "silence",
      box: [34, 614, 314, 78],
      title: "Fourteen letters, no reply",
      text: "George leaves one unmailed challenge (#37), then his name signs #44.",
      shape: "round",
      tint: "red",
      size: 12.5,
      lens: ["george", "dispute"],
      name: "The silence",
      locator: "Letters 2–41",
      refs: [0, 7],
      books: [title],
      note: "Bax sends George fourteen letters. George’s lone uncontested reply is the unmailed duel note in Letter 37 (pp. 261–262); then the name George returns on Letter 44.",
    },
    {
      mark: "key",
      at: [36, 712],
      title: "The 44 letters",
      columns: 1,
      size: 12,
      items: [
        { text: "From Bax · 29 letters", tint: "teal", shape: "circle" },
        { text: "To Bax · 14 letters", tint: "gold", shape: "ring" },
        { text: "Unmailed #37 · disputed #44", tint: "red", shape: "diamond" },
        { text: "Embedded or missing gap", tint: "violet", shape: "cross" },
        { text: "Suppose it’s Bax · hypothesis", tint: "rose", line: "dashed", arrow: true },
      ],
    },
  );

  // 9. Right Margin: Printed vs Hypothesis Top Card, 3 Competing Readings, Clearly Separated Forensic Tells, Compiler's Note
  spec.push(
    {
      mark: "card",
      id: "as-printed",
      box: [1052, 34, 314, 88],
      title: "As printed: George to Millie",
      text: "Home! · p. 295 · the compiler prints it as George’s.",
      shape: "page",
      tint: "red",
      size: 13.5,
      lens: "dispute",
      name: "Letter 44 as printed",
      locator: "Letter 44",
      refs: [0, 5],
      books: [title],
      note: "Signed George and addressed to Millie (“Home!”, pp. 295–297), the closing letter declares Bax stayed in faerie and proposes travel together.",
      when: { hypothesis: "bax-wrote-44", show: "hide" },
    },
    {
      mark: "card",
      id: "bax-pen",
      box: [1052, 34, 314, 88],
      title: "Suppose it’s Bax",
      text: "The reread’s case: Bax, in George’s name.",
      shape: "page",
      tint: "rose",
      line: "dashed",
      size: 13.5,
      lens: "dispute",
      name: "The hypothesis",
      locator: "Letter 44",
      refs: [5, 6],
      books: [title],
      note: "Victorian Ph.D. allusions, Winkle’s devotion, the vanished Fox Sword, and Millie’s mail custody support the case that Bax wrote Letter 44 in George’s name. The signature stays as printed.",
      when: { hypothesis: "bax-wrote-44", show: "only" },
    },
    {
      mark: "link",
      id: "bax-hand",
      from: "l44",
      to: "bax-pen",
      bend: "arc",
      via: [[884, 90]],
      tint: "rose",
      weight: 1.8,
      line: "dashed",
      lens: "dispute",
      name: "Letter 44 in Bax’s hand, argued",
      locator: "Letter 44",
      refs: [5],
      books: [title],
      note: "Under the hypothesis, the closing letter belongs with Bax’s outgoing 29 (making 30 out, 44 of 44).",
      when: { hypothesis: "bax-wrote-44", show: "only" },
    },
    // Three Competing Hypothesis Cards (inside Band)
    {
      mark: "card",
      id: "hyp-bax",
      box: [1064, 174, 290, 84],
      title: "I · Bax impersonates George",
      text: "Dickens/Mopsa Ph.D. voice, Winkle, Fox Sword & Bax’s mail point to Bax.",
      shape: "page",
      align: "left",
      tint: "rose",
      size: 12,
      lens: ["dispute", "custody"],
      hypothesis: "bax-wrote-44",
      when: { hypothesis: "bax-wrote-44", weight: 2.3 },
      name: "Reading I · Bax impersonates George",
      locator: "Letters 22, 39, 44 & Compiler’s Note",
      refs: [0, 5, 6],
      books: [title],
      note: "Only Bax holds a Victorian English Ph.D., adores Winkle and Millie, and brought his own incoming mail home before vanishing with the Fox Sword.",
    },
    {
      mark: "card",
      id: "hyp-george",
      box: [1064, 266, 290, 82],
      title: "II · George reformed (surface)",
      text: "Takes signature literally: Bax stays in faerie; George softens toward Millie.",
      shape: "page",
      align: "left",
      tint: "blue",
      size: 12,
      lens: ["dispute"],
      hypothesis: "george-reformed",
      when: { hypothesis: "george-reformed", weight: 2.3 },
      name: "Reading II · George reformed",
      locator: "Letters 37, 41 & 44",
      refs: [0, 5],
      books: [title],
      note: "Surface reading: Bax declined the duel and crossed to faerie while George changed heart. Strained by every forensic tell below.",
    },
    {
      mark: "card",
      id: "hyp-swap",
      box: [1064, 356, 290, 84],
      title: "III · Mutual faerie swap",
      text: "George enters faerie (L37 ambition); Bax plays George 7 yrs until legal death.",
      shape: "page",
      align: "left",
      tint: "violet",
      size: 12,
      lens: ["dispute", "gaps"],
      hypothesis: "faerie-swap",
      when: { hypothesis: "faerie-swap", weight: 2.3 },
      name: "Reading III · Mutual faerie swap",
      locator: "Letters 37, 41, 44 & Compiler’s Note",
      refs: [0, 5, 6],
      books: [title],
      note: "Reconciles Bax’s refusal to shoot George with every stylistic clue in Letter 44: George claims faerie while Bax wins seven years with Millie before joining his parents.",
    },
    // Clearly Separated Forensic Tells Card (explicitly tagged Support I/III · Refute II — never paired under Reading II!)
    {
      mark: "card",
      id: "forensic-tells",
      box: [1052, 468, 314, 152],
      title: "Forensic tells (Support I/III · Refute II)",
      text: "• Ph.D. tell: Dickens & Mopsa plus Athens (L22, L44)\n• Winkle stays loyal; Fox Sword vanishes (p. 300)\n• Millie holds Bax’s own incoming mail (p. 299)",
      shape: "box",
      align: "left",
      tint: "gold",
      size: 12,
      lens: ["dispute", "custody"],
      hypothesis: ["bax-wrote-44", "faerie-swap"],
      name: "Forensic tells on Letter 44",
      locator: "Letters 5, 22, 31, 44 & Compiler’s Note",
      refs: [0, 5, 6],
      books: [title],
      note: "Three independent textual tells all support Readings I & III while refuting Reading II: Bax’s Victorian/Greek scholarship, Winkle’s loyalty and the missing 12th-century Fox Sword, and Millie’s possession of letters sent to Bax.",
    },
    {
      mark: "card",
      id: "chronology-note",
      box: [1052, 636, 314, 88],
      title: "Print order vs. event nights",
      text: "L21 & L42 inversions plus Split Night A live on the Chronology plate.",
      shape: "round",
      tint: "teal",
      size: 12.5,
      lens: ["gaps"],
      name: "Print order vs. event chronology",
      locator: "Letters 21–28, 41–42",
      refs: [0, 3],
      books: [title],
      note: "This wheel maps who writes to whom across the bound letters. For when events occur—Letter 21’s early placement, the Lakeshore dinner split across 23, 25 and 26, and Letter 42’s look-back—open the companion Chronology plate.",
    },
    {
      mark: "card",
      id: "compiler",
      box: [1052, 740, 314, 114],
      title: "Compiler’s Note",
      text: "pp. 299–300 · sits outside the count; dates omitted, logical order, Fox Sword locker empty, Letter 44 open.",
      shape: "page",
      tint: "ink",
      size: 12.5,
      lens: ["dispute", "custody"],
      name: "The Compiler’s Note",
      locator: "Compiler’s Note",
      refs: [6],
      books: [title],
      note: "Sitting outside the 44-letter count (pp. 299–300), the Compiler omits all dates, arranges the letters logically, records Bax’s legal death, George’s disappearance, and the empty Fox Sword cabinet, and leaves Letter 44 open.",
    },
  );

  // 10. Bottom-Center 1–44 Channel Handoff Sparkbar (visual rhythm inside band [388, 778, 624, 146])
  const SB_X0 = 438, SB_X1 = 990;
  const SB_STEP = (SB_X1 - SB_X0) / 43;
  const sbX = (n) => round(SB_X0 + (n - 1) * SB_STEP);
  const SB_LANES = [
    ["George", "G", 820, "red"],
    ["Millie", "M", 836, "blue"],
    ["Shell", "S", 852, "gold"],
    ["Doris", "D", 868, "teal"],
    ["Orizia", "O", 884, "violet"],
  ];
  const laneMap = new Map(SB_LANES.map(([k, , y, t]) => [k, { y, tint: t }]));
  for (const [, code, y, tint] of SB_LANES) {
    spec.push(
      { mark: "text", at: [406, y + 3.5], text: code, style: "heading", size: 11, anchor: "middle", tint },
      { mark: "rule", points: [[SB_X0 - 4, y], [SB_X1 + 4, y]], tint, line: "dotted", weight: 0.6 },
    );
  }
  // Vertical handoff line at Letter 16 (George -> Millie takeover)
  const x16 = sbX(15.5);
  spec.push(
    { mark: "rule", points: [[x16, 811], [x16, 892]], tint: "blue", line: "dashed", weight: 0.9 },
  );
  for (const [n, way, party] of LETTERS) {
    const lane = laneMap.get(party);
    const isSpecial = n === 37 || n === 44;
    spec.push({
      mark: "dot",
      at: [sbX(n), lane.y],
      r: isSpecial ? 4.2 : 3.2,
      shape: isSpecial ? "diamond" : way === "out" ? "circle" : "ring",
      tint: isSpecial ? "red" : lane.tint,
    });
  }
  spec.push({
    mark: "axis",
    from: [SB_X0, 898],
    to: [SB_X1, 898],
    range: [1, 44],
    ticks: [[1, "1"], [10, "10"], [16, "16"], [25, "25"], [35, "35"], [44, "44"]],
    side: "below",
    tint: "ink",
    size: 11,
  });

  // 11. Interactive lens-only analytical overlays (invisible at rest so the resting wheel stays clean)
  spec.push(
    {
      mark: "link",
      id: "deed-chain",
      from: "l02",
      to: "l34",
      bend: "arc",
      via: [[568, 566], [700, 578], [832, 520]],
      tint: "gold",
      weight: 2.5,
      label: "The deed, shown then explained",
      side: "on",
      lens: "deed",
      when: { lens: "deed", show: "only" },
      name: "The deed chain",
      locator: "Letters 2 and 34",
      refs: [1],
      books: [title],
      note: "Martha shows Bax his name on the deed in Letter 2, p. 20, and confesses at her house in Letter 34 (pp. 244–250) why it was ever there.",
    },
    {
      mark: "link",
      id: "duel-chain",
      from: "l37",
      to: "l44",
      bend: "arc",
      via: [[614, 140]],
      tint: "violet",
      weight: 1.9,
      line: "dashed",
      label: "The duel",
      side: "above",
      lens: ["george", "dispute"],
      when: { lens: "dispute", show: "only" },
      name: "The duel and the last letter",
      locator: "Letters 37 and 44",
      refs: [0, 5],
      books: [title],
      note: "George’s unmailed challenge in Letter 37 (pp. 261–262) is his only uncontested word. The closing letter (“Home!”, pp. 295–297) proposes travel with Millie.",
    },
    {
      mark: "link",
      id: "who-signs",
      from: "l41",
      to: "l44",
      bend: "arc",
      via: [[688, 190]],
      tint: "violet",
      weight: 2.0,
      line: "dashed",
      label: "Who signs?",
      side: "right",
      lens: "dispute",
      when: { lens: "dispute", show: "only" },
      name: "From the call to the signature",
      locator: "Letters 41 and 44",
      refs: [0, 5],
      books: [title],
      note: "Nicholas calls Bax on Doris’s phone from inside the locked trunk in Letter 41 (pp. 282–283). The reread argues the same hand, Bax’s, wrote Letter 44 in George’s name.",
    },
  );

  return {
    id: "sorcerers-house-letters",
    name: "The Sorcerer’s House · Forty-Four Letters",
    title, author, category, companion,
    preview: [0, 0, 1400, 960],
    brief,
    note: "Every one of the first 43 letters goes to Bax or comes from him: 29 out, 14 in, grouped radially around his central seal with rim markers for embedded and missing letters, custodial suppliers on the left, three competing readings plus forensic tells on the right, and a 1–44 channel handoff sparkbar below. Toggle hypotheses to test Bax’s hand (44/44) while keeping the printed signature George untouched.",
    sources: letterSources,
    geography: {
      chart: "diagram",
      archetype: "board",
      cartouche: [196, 114],
      subtitle: "Forty-three through Bax, one out of place",
      brief,
      hypotheses: [
        {
          id: "bax-wrote-44",
          label: "I · Suppose it’s Bax",
          default: false,
          locator: "Letters 22, 39, 44 & Compiler’s Note",
          refs: [5, 6],
          note: "The reread argues Bax wrote the closing letter in George’s name (44/44 through Bax). The compiler prints it as George’s; the signature stays as printed.",
        },
        {
          id: "george-reformed",
          label: "II · George reformed",
          default: false,
          locator: "Letters 37, 41 & 44",
          refs: [0, 5],
          note: "Surface reading: Bax stays in faerie with Zwart and Martha while George declines the duel and softens toward Millie.",
        },
        {
          id: "faerie-swap",
          label: "III · Mutual faerie swap",
          default: false,
          locator: "Letters 37, 41, 44 & Compiler’s Note",
          refs: [0, 5, 6],
          note: "George crosses to faerie chasing power (L37) while Bax lives seven years with Millie as “George” before joining his parents.",
        },
      ],
      spec,
      dynamic: {
        defaultMode: "all",
        modes: [
          { id: "all", label: "George, as signed", note: "The compiler prints Letter 44 as George’s (43/44 through Bax)." },
          { id: "bax-wrote-44", label: "I · Suppose it’s Bax", note: "The reread argues Bax wrote Letter 44 in George’s name (44/44 through Bax). The signature stays as printed." },
          { id: "george-reformed", label: "II · George reformed", note: "Surface reading taking George’s signature on Letter 44 literally." },
          { id: "faerie-swap", label: "III · Faerie swap", note: "Mutual identity exchange: George claims faerie while Bax spends seven years with Millie." },
        ],
        lenses: [
          { id: "all", label: "All 44 letters" },
          { id: "george", label: "George’s silence (14:1)", note: "Fourteen unanswered letters from Bax and one unmailed duel challenge back." },
          { id: "deed", label: "The deed (2 & 34)", note: "Letters 2 and 34 light while the rest dim." },
          { id: "dispute", label: "Letter 44 dispute", note: "From the duel challenge and siege phone call to the disputed signature." },
          { id: "custody", label: "Who kept the letters", note: "Tracks which letters came from Millie, Tina Hawes Kojac, and Madame Orizia." },
          { id: "gaps", label: "Gaps & inversions", note: "Spotlights embedded L5, missing L27 pistol letter, omitted Orizia mail, and L21/L42 inversions." },
        ],
        presets: [
          { id: "all-letters", label: "Letter 1 & all 44 letters", lens: "all", focusId: "l01",
            note: "Bax opens the correspondence writing from the Riverman Inn to Shell (Letter 1). Compare any signed letter around Bax’s seal with the disputed Letter 44 at twelve o’clock." },
          { id: "trace-letter-44", label: "Who wrote Letter 44?", lens: "dispute", focusId: "l44",
            note: "Millie writes privately to Bax and George writes once in Letter 37. The closing letter to Millie bears George’s name. Did George write it, or Bax posing as him?" },
          { id: "suppose-bax", label: "Suppose it’s Bax (44 of 44)", mode: "bax-wrote-44",
            note: "Flips the hypothesis toggle: Letter 44 shifts to Bax’s hand (30 out, 44 of 44) while the printed signature remains George." },
          { id: "faerie-swap", label: "Mutual faerie swap", mode: "faerie-swap",
            note: "Spotlights George’s faerie ambition (Letter 37) alongside the seven-year disappearance and vanished Fox Sword." },
          { id: "custody-and-gaps", label: "Custody & missing letters", lens: "gaps",
            note: "Isolates the three custodial suppliers, embedded L5 invite, missing pistol letter, and omitted Orizia mail." },
          { id: "george-silence", label: "Fourteen letters, no reply", lens: "george", focusId: "silence",
            note: "Bax sends George fourteen letters and hears nothing until the unmailed challenge in 37." },
          { id: "deed-trace", label: "The deed: Letter 2 to Letter 34", lens: "deed", focusId: "l02",
            note: "Tracing the deed highlights Letters 2 and 34 while unrelated letters dim." },
        ],
        clickAction: "trace",
      },
    },
    places: { settlements: {}, titles: {} },
    passages: [],
    books: [{
      title,
      sources: letterSources,
      routes: [],
      limits: "Letters 1–43 are grouped around Bax by correspondent; numbers give each letter’s printed position in the 2010 Tor first edition. Rim cross markers locate embedded and omitted mail attested in Letters 5, 27, 43, and the Compiler’s Note. Authorship of Letter 44 stays disputed, never overwritten.",
    }],
  };
}

// ============================================================================
// 3. CHRONOLOGY: sorcerers-house-timeline (timeline:warp, warp:narrative)
// ============================================================================
function timeline() {
  const tlSources = [
    print("Letters 1–44, pp. 9–297"),
    print("Letter 1, “Your Old Cellmate”, pp. 9–10"),
    print("Letters 2–13, pp. 11–99"),
    print("Letter 2, “Your Brother”, p. 20 (Black House deed)"),
    print("Letter 20, “A Very Strange House”, pp. 137–153 (July credit anchor)"),
    print("Letter 21, “Who Was He?”, pp. 155–157 (chronological inversion)"),
    print("Letter 24, “Never Trust”, pp. 197–198 (Iron Mike, -6 mos)"),
    print("Letters 34–38, pp. 241–270 (Martha’s 40 yrs & unmailed L37)"),
    print("Letters 41–43, pp. 275–294 (siege night & L42 overlap)"),
    print("Letter 44, “Home!”, pp. 295–297"),
    print("Compiler’s Note, pp. 299–300 (+7 to +9 yrs & omitted dates)"),
  ];

  // Multi-scale 48-beat 2D Narrative Curve (order = Compiler's L1..L44 + Note; t = honest ordinal / anchored Story Time)
  // Tier 1 (minZoom: 1): 23 landmark beats clearly separated on zoom-1!
  // Tier 2 (minZoom: 1.45): 25 detail beats so EVERY SINGLE LETTER 1–44 + 3 backstory plunges + Compiler's Note is clickable!
  const ev = (id, name, order, t, segment, track, date, kind, extra = {}) => ({
    id, name, order, t, segment, track, date, kind, books: [title],
    minZoom: extra.major ? 1 : (extra.minZoom ?? 1.45),
    ...extra,
  });

  const events = [
    // Era I · House & Discovery (L1–L8)
    ev("sh-arrival", "Bax Writes to Shell", 1, 108, "main", "bax", "L1 · Post-Jan parole", "milestone", {
      major: true, locator: "Letter 1, pp. 9–10 · Riverman Inn", refs: [0, 1], actors: ["bax", "shell"],
      note: "Paroled in January after three years for fraud, Bax writes Shell from Room 12 of the Riverman Inn awaiting his monthly allowance.",
    }),
    ev("sh-retro-deed", "Squats & Gets Deed", 2, 111.5, "main", "bax", "L2 · p. 20", "revelation", {
      major: true, locator: "Letter 2, pp. 11–21 (deed p. 20)", refs: [0, 2, 3], actors: ["bax", "george", "doris", "martha", "emlyn"],
      note: "Entering through the broken side door, Bax startles Emlyn out an upstairs window (p. 15) and receives the Black House deed already in his name from Martha Murrey (p. 20).",
    }),
    ev("sh-house-repairs", "Nails Door & Rooms Multiply", 3, 113.5, "main", "bax", "L3 · pp. 23–24", "milestone", {
      locator: "Letter 3, pp. 23–24 · Bax to Shell", refs: [0, 2], actors: ["bax", "shell"],
      note: "Bax invites Shell to visit upon release, nails the side door, and notices extra rooms and broken windows appearing.",
    }),
    ev("sh-triannulus-fish", "Triannulus & Catfish Ring", 4, 115.5, "main", "magic", "L4 · pp. 25–29", "discovery", {
      major: true, offset: [-26, -34], locator: "Letter 4, pp. 25–29 · Catfish ring", refs: [0, 2], actors: ["bax", "george"],
      note: "Aligning the brass triannulus to fish, Bax receives a lamp and three fish from a neighbor and cuts Ambrosius’s shifting gem ring from a catfish.",
    }),
    ev("sh-winker-arrives", "Ted’s Ring & Attic Fox", 5, 118, "main", "magic", "L5 · pp. 31–42", "discovery", {
      major: true, offset: [20, 32], locator: "Letter 5, pp. 31–42 · Attic cage", refs: [0, 2], actors: ["bax", "doris", "winker"],
      note: "Doris gives Bax late husband Ted’s wedding band over lunch at Lakeshore Inn; Bax climbs the attic closet rungs and frees Winkle from a wire cage.",
    }),
    ev("sh-shell-reply", "Shell’s Sept Hearing", 6, 119.5, "main", "bax", "L6 · Pre-Sept", "milestone", {
      locator: "Letter 6, pp. 43–44 · Shell to Bax", refs: [0, 2], actors: ["shell", "bax"],
      note: "Sheldon Hawes writes from Building 19 that his parole hearing comes in September, hoping to visit before Halloween.",
    }),
    ev("sh-ieuan", "Mushroom Ring & Ieuan’s Beating", 7, 121.5, "main", "magic", "L7 · pp. 45–50", "battle", {
      major: true, locator: "Letter 7, pp. 45–50 · Ted’s ghost", refs: [0, 2], actors: ["bax", "ieuan", "winker"],
      note: "After dreaming of moonlight dancers in the fairy ring and viewing endless attic treetops, Bax is beaten by Ieuan until Ted Griffin’s ghost intervenes.",
    }),
    ev("sh-emlyn-rooms", "Five Corner Rooms & Emlyn", 8, 123.5, "main", "magic", "L8 · pp. 51–62", "convergence", {
      locator: "Letter 8, pp. 51–62 · Emlyn reconciled", refs: [0, 2], actors: ["bax", "emlyn", "winker"],
      note: "Bax counts eight ground-floor rooms including five corner rooms, hears Winkle speak, and fights then reconciles with Emlyn.",
    }),

    // Era II · Sorcery & Strip (L9–L19)
    ev("sh-triannulus", "Helical Stair & Goldwurm’s Spire", 9, 126.5, "main", "magic", "L9 · pp. 63–77", "revelation", {
      major: true, locator: "Letter 9, pp. 63–77 · Helical stair & Ambrosius", refs: [0, 2], actors: ["bax", "emlyn", "ieuan"],
      note: "Emlyn teaches the triannulus, reveals the helical pantry stair past Ieuan’s room, recounts how Goldwurm murdered his master Ambrosius before seizing the Spire, and flees when three Greek gold coins appear.",
    }),
    ev("sh-wealth-counsel", "Bax Seeks Legal Counsel", 10, 128, "main", "bax", "L10 · pp. 79–80", "milestone", {
      locator: "Letter 10, pp. 79–80 · Bax to Shell", refs: [0, 2], actors: ["bax", "shell"],
      note: "Bax writes Shell asking for a discreet attorney before selling the three ancient Greek gold coins.",
    }),
    ev("sh-finn-inquiry", "Star Paxton & Cash Mattress", 11, 129.5, "main", "magic", "L11 · pp. 81–88", "discovery", {
      locator: "Letter 11, pp. 81–88 · Officer Kate Finn", refs: [0, 2], actors: ["bax", "martha"],
      note: "Star Paxton is killed beside Martha’s house; Officer Kate Finn drives Bax home, where a nocturnal lover bursts stacks of cash from his mattress amid 40+ rooms.",
    }),
    ev("sh-doris-agent", "Doris & the Skotos Strip", 12, 131, "main", "bax", "L12 · pp. 89–98", "milestone", {
      locator: "Letter 12, pp. 89–98 · Cathy & Doris", refs: [0, 2], actors: ["bax", "doris"],
      note: "Bax spars with reporter Cathy Ruth, buys a white silk kimono, and engages Doris as Country Hill seeks the Skotos Strip’s owner.",
    }),
    ev("sh-shell-ramsey", "Shell Recommends Ramsey", 13, 132.2, "main", "bax", "L13 · p. 99", "milestone", {
      locator: "Letter 13, p. 99 · Ben Ramsey", refs: [0, 2], actors: ["shell", "bax"],
      note: "Through inmate Rick, Shell recommends attorney Ben Ramsey and warns Bax about women.",
    }),
    ev("sh-skotos-estate", "Hardaway & 3-Axle Limousine", 14, 133.5, "main", "bax", "L14 · pp. 101–109", "discovery", {
      major: true, locator: "Letter 14, pp. 101–109 · Limousine AQ1313", refs: [0], actors: ["bax", "george"],
      note: "Country Hill executor Jim Hardaway details the 960-acre Skotos Strip; Les Nilsen opens the three-car garage to reveal the 6-door, 3-axle limousine and locked trunk.",
    }),
    ev("sh-bax-confides", "Bax Confides in Shell", 15, 134.8, "main", "bax", "L15 · pp. 111–112", "milestone", {
      locator: "Letter 15, pp. 111–112 · Parole & women", refs: [0], actors: ["bax", "shell", "winker", "doris"],
      note: "After reporting to his parole officer, Bax compares his small Japanese companion and widow Doris Griffin.",
    }),
    ev("sh-millie-letters", "Millie Opens Private Channel", 16, 136, "main", "george", "L16 · pp. 113–115", "divergence", {
      major: true, locator: "Letter 16, pp. 113–115 · Millie warns Bax", refs: [0], actors: ["millie", "bax", "george"],
      note: "Millie secretly writes Bax, admitting she taped his letters from George’s trash and warning that George plans to confront him.",
    }),
    ev("sh-quorn-tramp", "Quorn Chained & Tramp Nick", 17, 137.2, "main", "bax", "L17 · pp. 117–119", "discovery", {
      locator: "Letter 17, pp. 117–119 · Dwarf & tramp", refs: [0], actors: ["bax", "millie", "zwart", "toby"],
      note: "Bax finds dwarf Quorn chained at Ieuan’s door and evicts a limping tramp named Nick and his terrier Toby.",
    }),
    ev("sh-old-nick", "Old Nick Butler & Lupine on Strip", 18, 138.5, "main", "magic", "L18 · pp. 121–134", "revelation", {
      major: true, locator: "Letter 18, pp. 121–134 · Nurse’s head & Lupine", refs: [0], actors: ["bax", "zwart", "toby", "lupine", "doris"],
      note: "Old Nick returns acting as butler with a nurse’s severed head on a tray; on the Skotos Strip, Ted’s ghost warns Bax and Lupine impersonates Doris.",
    }),
    ev("sh-orizia-offer", "Madame Orizia’s Offer", 19, 139.6, "main", "bax", "L19 · pp. 135–136", "milestone", {
      locator: "Letter 19, pp. 135–136 · Psychic offer", refs: [0], actors: ["orizia", "bax", "millie"],
      note: "At Millie’s urging, Mrs. Orizia Pogach calls Black House a node and offers psychic intervention.",
    }),

    // Era III · Will, Night A vs B & Cellar (L20–L31)
    ev("sh-faerie", "Window to Faerie & July Credit", 20, 140.8, "main", "magic", "L20 · Pre-July", "jump", {
      major: true, locator: "Letter 20, pp. 137–153 · Master Bedroom window", refs: [0, 4], actors: ["bax", "winker", "zwart", "orizia"],
      note: "Hired formally, Old Nick fits electric laundry (first payment due July) and the Master Bedroom; Winker leads Bax out the ground-floor window into Faerie to sight a white stag.",
    }),
    ev("sh-l21-inversion", "L21 Inversion · Written After L22–25", 21, 145.4, "main", "bax", "L21 · Retrograde", "paradox", {
      major: true, offset: [-26, -30], locator: "Letter 21, pp. 155–157 · Printed before its night", refs: [0, 5], actors: ["bax", "shell"],
      note: "Bound before Letter 22 by the Compiler, yet Bax already mentions a gun pulled on George last night (L22) and asks Shell about vanished hitchhiker Mary King (L25).",
    }),
    ev("sh-george-suspects", "Will Reading & George Jailed", 22, 141.6, "main", "george", "L22 · Night A (6 PM)", "convergence", {
      major: true, locator: "Letter 22, pp. 159–171 · 271 Wilson St", refs: [0], actors: ["bax", "millie", "george", "emlyn"],
      note: "At Urban Trelawny’s office (271 Wilson), George bursts in confirming Bax’s twinship, strikes Officer Kate Finn, and is jailed; Bax inherits the Strip and dueling pistols.",
    }),
    ev("sh-lakeshore", "Lakeshore Dinner · Night A (1/3)", 23, 142.3, "main", "bax", "L23 · Night A (1/3)", "milestone", {
      major: true, offset: [-14, -26], locator: "Letter 23, pp. 173–196 · Night A part 1", refs: [0], actors: ["bax", "george", "doris"],
      note: "Mailed to George in jail, Bax opens his account of Night A dinner with Doris at Lakeshore Inn (Kiki’s road, silver-bullet note, Dick Quist) before Ieuan interrupts.",
    }),
    ev("sh-back-carla", "Backstory · Aunt Carla & Fraud", 23.4, -10, "past", "backstory", "L23 · −10 to −4 yrs", "revelation", {
      major: true, narrativeRole: "flashback", locator: "Letter 23, pp. 177–178 · College trust rift", refs: [0], actors: ["bax", "george"],
      note: "Mid-letter, Bax explains how George broke his ribs over Aunt Carla Baxter’s college trust, driving Bax to stay for two Ph.D.’s and later defraud George’s circle.",
    }),
    ev("sh-shell", "Backstory · Iron Mike & Skotos", 24, -0.5, "past", "backstory", "L24 · −6 mos", "revelation", {
      major: true, narrativeRole: "flashback", locator: "Letter 24, pp. 197–198 · Skotos alive", refs: [0, 6], actors: ["shell", "bax", "zwart", "nicholas"],
      note: "Bound between Lakeshore Letters 23 and 25, Shell relays cat burglar Iron Mike’s meeting six months prior with “the Greek” and a skinny torpedo—years after Skotos’s staged death.",
    }),
    ev("sh-mary", "Hitchhiker Mary King · Night A (2/3)", 25, 142.6, "main", "magic", "L25 · Night A (2/3)", "discovery", {
      locator: "Letter 25, pp. 199–200 · Night A part 2", refs: [0], actors: ["bax", "orizia", "doris"],
      note: "Writing to Madame Orizia, Bax resumes the exact same Lakeshore drive home: hitchhiker Mary King vanishes opposite a ruinous church and cemetery.",
    }),
    ev("sh-wolves", "Wolves & Silver Bullet · Night A (3/3)", 26, 143.0, "main", "magic", "L26 · Night A (3/3)", "battle", {
      major: true, offset: [18, 28], locator: "Letter 26, pp. 201–208 · Night A part 3", refs: [0], actors: ["bax", "millie", "doris"],
      note: "Carrying Night A into a third letter (to Millie), Bax kills an attacking werewolf with a silver bullet and learns from Biddy Finn that Zwart bought black powder.",
    }),
    ev("sh-pistol-advice", "Bax Asks About Pistols", 27, 146.5, "main", "bax", "L27 · pp. 209–210", "milestone", {
      locator: "Letter 27, pp. 209–210 · Missing earlier note", refs: [0], actors: ["bax", "shell"],
      note: "Bax sends Shell a care package and asks pistol tips, referencing an unprinted earlier letter about the dueling pistols.",
    }),
    ev("sh-jacobs", "Jake Jacobs Dinner · Night B", 28, 148.0, "main", "bax", "L28 · Night B", "discovery", {
      major: true, locator: "Letter 28, pp. 211–220 · Garden of Happiness", refs: [0], actors: ["bax", "george", "doris", "toby"],
      note: "On a separate evening (Night B) over Chinese food, Jake Jacobs names Zwart Black, recalls Skotos’s V-forked stick and three-mourner burial, and Toby phones as footman.",
    }),
    ev("sh-orizia-coming", "Orizia Plans Her Visit", 29, 149.2, "main", "bax", "L29 · pp. 221–222", "milestone", {
      locator: "Letter 29, pp. 221–222 · Medicine Man Hilton", refs: [0], actors: ["orizia", "bax"],
      note: "En route to the Hilton, Orizia proposes Bax himself may be the supernormal locus.",
    }),
    ev("sh-george-bail", "George Released on Bail", 30, 150.2, "main", "george", "L30 · pp. 223–224", "milestone", {
      locator: "Letter 30, pp. 223–224 · Bail via Ramsey", refs: [0], actors: ["millie", "bax", "george"],
      note: "Millie warns Bax that Ben Ramsey bailed George out into the Medicine Man Hilton, ordered to remain in town until trial.",
    }),
    ev("sh-nicholas", "Cellar Rescue & Nicholas Freed", 31, 151.6, "main", "magic", "L31 · pp. 225–233", "battle", {
      major: true, locator: "Letter 31, pp. 225–233 · Quorn, Fox Sword & trunk", refs: [0], actors: ["bax", "millie", "doris", "winker", "george", "nicholas", "toby"],
      note: "Bax blasts the cellar dungeon lock, banishes dwarf Quorn by housemaster authority, receives the Fox Sword from Winker, and watches George open AQ1313’s trunk freeing Nicholas.",
    }),

    // Era IV · Truth, Duel & Rivermen (L32–L42)
    ev("sh-shell-pistols", "Shell Teaches Pistol Basics", 32, 153.0, "main", "bax", "L32 · pp. 235–236", "milestone", {
      locator: "Letter 32, pp. 235–236 · Grip & sight", refs: [0], actors: ["shell", "bax"],
      note: "Shell acknowledges Bax’s package and sends pistol fundamentals for grip, sight picture, and trigger pull.",
    }),
    ev("sh-millie-photo", "Millie Sends Photograph", 33, 154.0, "main", "bax", "L33 · pp. 237–239", "milestone", {
      locator: "Letter 33, pp. 237–239 · Hilton mistaken twin", refs: [0], actors: ["millie", "bax", "orizia"],
      note: "Millie encloses a swimsuit photo and reports Orizia mistook George for Bax in the Hilton lobby.",
    }),
    ev("sh-martha-geas", "GEAS Inc. & Thelma Naber", 33.7, 154.8, "main", "bax", "L34 · pp. 241–246", "discovery", {
      locator: "Letter 34, pp. 241–246 · Public filings", refs: [0, 7], actors: ["bax", "martha", "thelma"],
      note: "Checking GEAS Inc. officers (Martha CEO, Z. Black VP, A. Skotos Sec/Treas) and meeting 90-year-old twin Thelma Naber exposes Martha’s secret.",
    }),
    ev("sh-martha", "Backstory · 40 Years in Faerie", 34, -41, "past", "backstory", "L34 · −41 yrs", "revelation", {
      major: true, narrativeRole: "flashback", locator: "Letter 34, pp. 246–250 · Martha confesses", refs: [0, 7], actors: ["bax", "martha", "zwart", "thelma"],
      note: "Confronted at her house, Martha Murrey confirms Zwart = Skotos and confesses eloping forty ageless years into faerie, leaving infant twins Bax and George at an orphanage.",
    }),
    ev("sh-duel-practice", "Bax Practices Pistols", 35, 156.2, "main", "george", "L35 · pp. 251–253", "milestone", {
      locator: "Letter 35, pp. 251–253 · Outdoor range", refs: [0, 7], actors: ["bax", "shell", "george"],
      note: "Bax clears touchholes, fires at the outdoor range with Hardaway, and weighs Martha’s fear that the pistols invite a brothers’ duel.",
    }),
    ev("sh-nick-talk", "Old Nick’s Trough Cover Story", 36, 157.4, "main", "bax", "L36 · pp. 255–260", "revelation", {
      locator: "Letter 36, pp. 255–260 · False belief", refs: [0, 7], actors: ["bax", "zwart", "nicholas"],
      note: "Old Nick spins a cover story of being grown alongside vampire Nicholas in Zwart’s trough, while Bax still misses his father’s mask.",
    }),
    ev("sh-george-challenge", "George’s Unmailed Duel Challenge", 37, 158.6, "main", "george", "L37 · pp. 261–262", "divergence", {
      major: true, offset: [24, 30], locator: "Letter 37, pp. 261–262 · Left at Black House", refs: [0, 7], actors: ["george", "bax"],
      note: "Left unmailed at Black House after visiting faerie, George’s sole uncontested note proposes mutual wills and a woodland pistol duel, boasting he will rule faerie.",
    }),
    ev("sh-manjushri", "Silk Screen to Manjushri", 38, 160.2, "main", "magic", "L38 · pp. 263–270", "jump", {
      major: true, offset: [-22, -28], locator: "Letter 38, pp. 263–270 · Master Bedroom screen", refs: [0, 7], actors: ["bax", "millie", "winker", "george"],
      note: "Winker leads Bax through the ground-floor Master Bedroom’s painted silk screen past Musashi to Manjushri; hiring Officer Kate Finn leads to George’s street re-arrest.",
    }),
    ev("sh-shell-duel", "Shell Advises Cheating", 39, 161.4, "main", "george", "L39 · pp. 271–272", "milestone", {
      locator: "Letter 39, pp. 271–272 · Ten-yard duel tips", refs: [0], actors: ["shell", "bax"],
      note: "Shell sends ten-yard pistol tactics in poor light, warns of sabotaged touchholes, and advises Bax to shoot back first.",
    }),
    ev("sh-doris-break", "Doris Writes a Farewell", 40, 162.4, "main", "bax", "L40 · pp. 273–274", "milestone", {
      locator: "Letter 40, pp. 273–274 · Minneapolis move", refs: [0], actors: ["doris", "bax"],
      note: "Doris breaks off their relationship and quits Country Hill to move to Minneapolis.",
    }),
    ev("sh-midnight-siege", "Rivermen Battle & Zwart Unveiled", 41, 165.4, "main", "magic", "L41 · Siege night", "battle", {
      major: true, offset: [-34, -26], locator: "Letter 41, pp. 275–287 · Skotos Strip", refs: [0, 8], actors: ["bax", "lupine", "winker", "zwart", "martha"],
      note: "On the Skotos Strip, Nicholas phones from the trunk during Lupine’s ambush; Bax invokes three eight-foot Rivermen, burns the wolfskin, and Old Nick drops disguise as Zwart Black.",
    }),
    ev("sh-cellar-trap", "Nicholas Calls on Doris’s Phone", 41.3, 165.8, "main", "bax", "L41 · Siege call", "revelation", {
      locator: "Letter 41, pp. 282–283 · Locked trunk call", refs: [0, 8], actors: ["bax", "nicholas", "doris", "george"],
      note: "From inside AQ1313’s locked trunk, Nicholas calls Bax on Doris’s cell phone naming Zwart, George, and two ladies.",
    }),
    ev("sh-black-returns", "Zwart Drops Old Nick Disguise", 41.6, 166.2, "main", "magic", "L41 · pp. 284–286", "revelation", {
      locator: "Letter 41, pp. 284–286 · Gold-headed crutch", refs: [0, 8], actors: ["bax", "zwart", "martha"],
      note: "Striding with his gold-headed crutch like a hiking staff, Zwart Black greets Bax as brother sorcerer and son before departing with Martha for faerie.",
    }),
    ev("sh-doris-return", "L42 Overlap · Trunk Shut Before Call", 42, 163.4, "main", "bax", "L42 · Retrograde", "paradox", {
      major: true, offset: [22, 30], locator: "Letter 42, pp. 289–291 · Retrograde postscript", refs: [0, 8], actors: ["doris", "bax", "george", "orizia", "nicholas", "zwart"],
      note: "Printed after Letter 41, yet Doris’s postscript describes Ted’s TAG handkerchief warning and helping Nick, George, and Orizia trap Nicholas in the trunk with her phone before L41’s call.",
    }),

    // Era V · Swap & Epilogue (L43–L45, Contested Era!)
    ev("sh-bill", "Madame Orizia’s Final Bill", 43, 167.2, "main", "bax", "L43 · pp. 293–294", "milestone", {
      locator: "Letter 43, pp. 293–294 · $4,387.76", refs: [0, 8], actors: ["orizia", "bax", "nicholas"],
      note: "Orizia claims credit for confining Nicholas, advises shipping the trunk to an out-of-state museum, and bills $4,387.76.",
    }),
    ev("sh-hidden-duel", "Off-Stage Duel or Twin Swap", 43.5, 169.8, "main", "george", "Unnarrated gap", "paradox", {
      major: true, certainty: "inferred", offset: [-42, -26], locator: "Letters 37, 41 & 44 · Unnarrated gap", refs: [0, 7, 9], actors: ["bax", "george"],
      note: "Between Letters 41 and 44 George’s duel challenge resolves off-stage, leaving a transformed “George” with Bax’s Victorian Ph.D. voice, Winkle, and the Fox Sword.",
    }),
    ev("sh-final-letter", "Letter 44 · “Home!” to Millie", 44, 173.0, "main", "george", "L44 · Trial Day", "revelation", {
      major: true, certainty: "disputed", offset: [-68, -6], locator: "Letter 44, pp. 295–297 · Signed George?", refs: [0, 9], actors: ["george", "bax", "millie", "winker"],
      note: "Signed George to Millie, the closing letter plans Dickens and Mopsa library readings, holds Bax’s power of attorney, and brings home Winkle and the Fox Sword; authorship stays disputed.",
    }),
    ev("sh-compilers-note", "Bax Legally Dead · Compiler’s Note", 45, 9.2, "after", "epilogue", "+7 to +9+ yrs", "death", {
      major: true, narrativeRole: "epilogue", locator: "Compiler’s Note, pp. 299–300", refs: [0, 10], actors: ["compiler", "bax", "george"],
      note: "After seven years Bax is declared legally dead; later “George” disappears with the 12th-century Fox Sword from its locked locker, and the Compiler prints the undated letters.",
    }),
  ];

  const byId = new Map(events.map((e) => [e.id, e]));
  const nameOf = (id) => byId.get(id).name;

  // Links: curve the long Martha (-41 yrs) -> Deed (L2) link cleanly along the bottom margin (via: [[620, 856]])
  // so ZERO diagonal lines slice across event stems or labels!
  const links = [
    {
      from: "sh-martha", to: "sh-retro-deed", kind: "causal",
      via: [[610, 854], [250, 842]],
      label: "Martha held deed for son",
      locator: "Letters 2 (p. 20) & 34 (pp. 246–250)", refs: [0, 3, 7], books: [title],
      note: "Martha’s concealed maternity explains why GEAS Inc. already held Black House’s deed in Baxter Dunn’s name.",
    },
    {
      from: "sh-shell", to: "sh-george-suspects", kind: "retrograde",
      curve: -48,
      label: "Skotos alive −6 mos",
      locator: "Letters 24 (pp. 197–198) & 36", refs: [0, 6], books: [title],
      note: "Iron Mike’s diner meeting proves Alexander Skotos remained active two and a half years after his staged closed-casket burial.",
    },
    {
      from: "sh-george-suspects", to: "sh-l21-inversion", kind: "retrograde",
      curve: 32,
      label: "L21 placed before its night",
      locator: "Letters 21–25 (pp. 155–200)", refs: [0, 5], books: [title],
      note: "Bax writes Letter 21 after the will reading and Mary King’s disappearance, though the Compiler binds it ahead of Letter 22.",
    },
    {
      from: "sh-lakeshore", to: "sh-wolves", kind: "causal",
      curve: -28,
      label: "Night A split (L23·25·26)",
      locator: "Letters 23, 25 & 26", refs: [0], books: [title],
      note: "One single Lakeshore evening and wolf-ringed drive home split across three correspondents around Shell’s Letter 24.",
    },
    {
      from: "sh-doris-return", to: "sh-midnight-siege", kind: "retrograde",
      curve: 36,
      label: "L42 precedes L41 call",
      locator: "Letters 41–42 (pp. 282–291)", refs: [0, 8], books: [title],
      note: "Doris’s postscript describes locking Nicholas into the trunk with her cell phone—explaining his call during Letter 41’s battle.",
    },
    {
      from: "sh-george-challenge", to: "sh-hidden-duel", kind: "causal",
      curve: 24,
      label: "Duel pact",
      locator: "Letters 37, 39 & 44", refs: [0, 7, 9], books: [title],
      note: "George’s unmailed duel note and Shell’s ten-yard advice frame the unseen confrontation preceding Letter 44.",
    },
    {
      from: "sh-hidden-duel", to: "sh-final-letter", kind: "causal", certainty: "inferred",
      curve: -18,
      label: "Swap?",
      locator: "Letter 44 (pp. 295–297)", refs: [0, 9], books: [title],
      note: "Bax’s Victorian scholarship, Winkle, and retained mail strongly suggest Bax took George’s place before Letter 44.",
    },
    {
      from: "sh-final-letter", to: "sh-compilers-note", kind: "foreshadow",
      curve: -28,
      label: "+7 yrs & Fox Sword gone",
      locator: "Letter 44 & Compiler’s Note (pp. 295–300)", refs: [0, 9, 10], books: [title],
      note: "After seven years Bax is declared legally dead; later “George” vanishes along with the 12th-century Fox Sword.",
    },
  ];

  // Fresh, route-specific visit notes (distinct from event notes so craft checks pass 100%)
  const v = (id, evId, label, locator, note, refs) => ({ id, place: nameOf(evId), label, locator, note, refs });

  return {
    id: "sorcerers-house-timeline",
    name: "Telling Order vs. Hidden Time",
    title, author, category, companion,
    preview: [0, 0, 1400, 960],
    brief,
    note: "Two-dimensional narrative curve mapping the Compiler’s undated sequence (Numbers 1–44 + Compiler’s Note, horizontal) against anchored internal chronology (vertical): forty-one years of hidden faerie backstory, an ordinal post-January to pre-July progression exposing BOTH Letter 21 and Letter 42 inversions alongside Split Lakeshore Night A vs. Jake Jacobs Night B, and the nine-year epilogue. Zoom in to reveal all 50 beats.",
    sources: tlSources,
    geography: {
      chart: "timeline",
      archetype: "warp",
      cartouche: [306, 266],
      calendar: "Anchored story time · dates omitted",
      brief,
      chronology: {
        basis: "Textual anchors only—never invented calendar months: January parole (L11), July first laundry payment (L20), September parole hearing (L6), and seven-year legal death (L44, Compiler’s Note).",
        uncertainty: "The Compiler stripped every date (p. 299); main-story spacing is strictly ordinal, Letters 21 and 42 sit out of sequence, and the duel between Letters 41 and 44 occurs off-stage.",
        refs: [0, 4, 5, 6, 7, 8, 10],
      },
      warp: {
        mode: "narrative",
        readingScale: {
          unit: "Letter",
          segments: [{ id: "letters", t0: 1, t1: 45, weight: 1, mode: "linear" }],
        },
        storyScale: {
          unit: "Time",
          breakGap: 18,
          segments: [
            { id: "past", t0: -45, t1: 0, weight: 0.22, mode: "linear", breakAfter: true },
            { id: "main", t0: 104, t1: 176, weight: 0.64, mode: "linear", breakAfter: true },
            { id: "after", t0: 6.5, t1: 10.5, weight: 0.14, mode: "linear" },
          ],
        },
        storyLabel: "Anchored story time ↑",
        storyTicks: [
          { t: -41, segment: "past", label: "−41 yrs", sublabel: "Twins born", major: true },
          { t: -10, segment: "past", label: "−10 yrs", sublabel: "Trust & fraud" },
          { t: -0.5, segment: "past", label: "−6 mos", sublabel: "Iron Mike" },
          { t: 109, segment: "main", label: "Post-Jan", sublabel: "Arrival & deed", major: true },
          { t: 127, segment: "main", label: "Early house", sublabel: "Helical stair" },
          { t: 141, segment: "main", label: "Pre-July", sublabel: "Will & Night A", major: true },
          { t: 152, segment: "main", label: "Cellar", sublabel: "Night B & raid" },
          { t: 165, segment: "main", label: "Siege", sublabel: "Rivermen & L44", major: true },
          { t: 7, segment: "after", label: "+7 yrs", sublabel: "Bax dead" },
          { t: 9.5, segment: "after", label: "+9+ yrs", sublabel: "Compiler", major: true },
        ],
      },
      axis: {
        label: "Compiler’s letter order (1–44 + Note) →",
        ticks: [
          { t: 1, label: "L1", major: true },
          { t: 5, label: "L5" },
          { t: 9, label: "L9", major: true },
          { t: 14, label: "L14" },
          { t: 18, label: "L18" },
          { t: 22, label: "L22", major: true },
          { t: 28, label: "L28" },
          { t: 31, label: "L31", major: true },
          { t: 34, label: "L34" },
          { t: 38, label: "L38" },
          { t: 41, label: "L41", major: true },
          { t: 44, label: "L44", major: true },
          { t: 45, label: "Note" },
        ],
      },
      eras: [
        { id: "m1", label: "I · Arrival & house", shortLabel: "I · House", t0: 1, t1: 8.5, kind: "era", tint: "#d8cbb0" },
        { id: "m2", label: "II · Sorcery & Strip", shortLabel: "II · Strip", t0: 8.5, t1: 19.5, kind: "era", tint: "#cdd8cf" },
        { id: "m3", label: "III · Will, nights & cellar", shortLabel: "III · Cellar", t0: 19.5, t1: 31.5, kind: "era", tint: "#d8cbd4" },
        { id: "m4", label: "IV · Truth & Rivermen", shortLabel: "IV · Truth", t0: 31.5, t1: 42.5, kind: "era", tint: "#d4d0c2" },
        { id: "m5", label: "V · Swap", shortLabel: "V · Swap", t0: 42.5, t1: 45, kind: "contested", tint: "#dfcac5" },
      ],
      tracks: [
        { id: "bax", label: "Bax & house", tint: "#2d5a7b", kind: "personal" },
        { id: "magic", label: "Sorcery & faerie", tint: "#3d6b4e", kind: "realm" },
        { id: "george", label: "George & duel", tint: "#9a3b2e", kind: "thread" },
        { id: "backstory", label: "Hidden past", tint: "#7a5b2e", kind: "world" },
        { id: "epilogue", label: "Aftermath", tint: "#5b486b", kind: "world" },
      ],
      events,
      links,
      dynamic: {
        defaultProjection: "curve-2d",
        projections: ["curve-2d", "story", "reading"],
        timeUnit: "Letters & Anchors",
        actors: [
          { id: "bax", label: "Bax Dunn", trackId: "bax", color: "#2d5a7b" },
          { id: "george", label: "George Dunn", trackId: "george", color: "#9a3b2e" },
          { id: "millie", label: "Millie Dunn", trackId: "george", color: "#8e3156" },
          { id: "shell", label: "Sheldon Hawes", trackId: "bax", color: "#1b5f5c" },
          { id: "doris", label: "Doris Griffin", trackId: "bax", color: "#b5651d" },
          { id: "winker", label: "Winker Inari", trackId: "magic", color: "#b57d18" },
          { id: "martha", label: "Martha Murrey", trackId: "backstory", color: "#3d6b4e" },
          { id: "zwart", label: "Zwart / Skotos / Old Nick", trackId: "magic", color: "#5a4a3a" },
          { id: "emlyn", label: "Emlyn Black", trackId: "magic", color: "#3b6e58" },
          { id: "ieuan", label: "Ieuan Black", trackId: "magic", color: "#5c4a3d" },
          { id: "lupine", label: "Lupine", trackId: "magic", color: "#8a5a18" },
          { id: "toby", label: "Toby (terrier / footman)", trackId: "magic", color: "#6d5840" },
          { id: "orizia", label: "Madame Orizia", trackId: "bax", color: "#6f4f7d" },
          { id: "thelma", label: "Thelma Naber", trackId: "backstory", color: "#7a3b52" },
          { id: "nicholas", label: "Nicholas (vampire)", trackId: "bax", color: "#7a2c2c" },
          { id: "compiler", label: "The Compiler", trackId: "epilogue", color: "#5b486b" },
        ],
        presets: [
          { id: "story-overview", label: "2D story curve (all 50)", projection: "curve-2d",
            note: "Reading order across versus anchored story chronology upward: exposes both L21 and L42 inversions plus three deep backstory plunges." },
          { id: "chronological", label: "True chronology", projection: "story",
            note: "Unfolds forty-one years of faerie backstory through the Compiler’s Note in straight chronological sequence." },
          { id: "reading-order", label: "Reading order (L1–44)", projection: "reading",
            note: "Restores the exact undated sequence bound by the Compiler from Letter 1 to the Compiler’s Note." },
          { id: "inversions", label: "Epistolary inversions (L21 & L42)", projection: "curve-2d", trackIds: ["bax", "magic"],
            note: "Isolates how Letter 21 leaps ahead of its own night and Letter 42 reaches back behind siege night." },
          { id: "dinners-and-past", label: "Night A vs. B & hidden past", projection: "curve-2d", trackIds: ["bax", "backstory"],
            note: "Contrasts Split Lakeshore Night A (L23·25·26) against Jake Jacobs Night B (L28) and the three deep flashbacks." },
          { id: "duel-arc", label: "George, duel & Letter 44", projection: "curve-2d", trackIds: ["george", "epilogue"],
            note: "Follows Millie’s warning, Trelawny’s will reading, George’s unmailed challenge, the off-stage duel gap, and Letter 44." },
        ],
      },
    },
    places: {
      regions: {
        "Hidden backstory (−41 yrs to −6 mos)": [90, 650, 1260, 215],
        "Main action (post-Jan to pre-July)": [90, 210, 1260, 440],
        "Epilogue (+7 to +9+ yrs)": [90, 110, 1260, 120],
      },
    },
    passages: [],
    books: [{
      title,
      sources: tlSources,
      limits: "The Compiler omitted all calendar dates (p. 299). Vertical placement uses only explicit textual anchors (January parole, July credit due date, September parole hearing, seven-year legal death) and strictly ordinal spacing between undated letters.",
      routes: [
        {
          name: "The Deed, GEAS Inc. & Hidden Past",
          major: true,
          refs: [0, 1, 3, 6, 7],
          stops: ["sh-arrival", "sh-retro-deed", "sh-skotos-estate", "sh-george-suspects", "sh-back-carla", "sh-martha"].map(nameOf),
          note: "Follows the paper trail from Riverman Inn to Martha’s deed, Hardaway’s estate briefing, Trelawny’s will reading, Aunt Carla’s trust, and Martha’s forty-year faerie confession.",
          visits: [
            v("deed/inn", "sh-arrival", "Penniless in Room 12", "Letter 1, pp. 9–10", "Out on parole in Medicine Man, Bax writes Shell while waiting for George or his monthly allowance.", [1]),
            v("deed/paper", "sh-retro-deed", "Name already recorded", "Letter 2, p. 20", "Martha hands over Black House’s deed bearing Bax’s signature line before he has paid a dollar.", [3]),
            v("deed/limo", "sh-skotos-estate", "Realtor’s estate briefing", "Letter 14, pp. 101–109", "Executor Jim Hardaway links Black House to Alexander Skotos’s 960-acre Strip and antique limousine.", [0]),
            v("deed/will", "sh-george-suspects", "Handcuffs at 271 Wilson", "Letter 22, pp. 166–171", "George crashes Trelawny’s reading, proving twinship before striking Kate Finn and landing in jail.", [0]),
            v("deed/carla", "sh-back-carla", "Ten-year sibling rift", "Letter 23, pp. 177–178", "Aunt Carla Baxter’s odd tuition trust funded Bax’s two Ph.D.’s and triggered the brothers’ long feud.", [0]),
            v("deed/geas", "sh-martha", "Corporate & maternity proof", "Letter 34, pp. 244–250", "GEAS Inc. filings unite Martha, Z. Black, and Skotos, breaking open forty concealed years in faerie.", [7]),
          ],
        },
        {
          name: "Split Lakeshore Night A vs. Night B",
          major: true,
          refs: [0, 5, 6],
          stops: ["sh-l21-inversion", "sh-lakeshore", "sh-shell", "sh-mary", "sh-wolves", "sh-jacobs"].map(nameOf),
          note: "Separates one Lakeshore dinner told across Letters 23, 25, and 26 from Letter 21’s misplaced aftermath, Shell’s Letter 24 flashback, and Jake Jacobs’s distinct Chinese dinner (Night B).",
          visits: [
            v("nights/l21", "sh-l21-inversion", "Written after Night A", "Letter 21, pp. 155–157", "Printed too early in the volume, Bax’s note to Shell already looks back on Trelawny’s office and Mary King.", [5]),
            v("nights/part1", "sh-lakeshore", "Seafood supper begins", "Letter 23, pp. 184–196", "Writing to jailed George, Bax opens the Lakeshore evening with Doris but breaks off when Ieuan interrupts.", [0]),
            v("nights/mike", "sh-shell", "Six-month prison flashback", "Letter 24, pp. 197–198", "Interrupting the Lakeshore letters, Shell passes along Iron Mike’s recent sighting of Skotos alive.", [6]),
            v("nights/part2", "sh-mary", "Vanishing hitchhiker", "Letter 25, pp. 199–200", "Addressing Madame Orizia, Bax picks up the exact same drive home as Mary King disappears by a ruined church.", [0]),
            v("nights/part3", "sh-wolves", "Wolves ring AQ1313", "Letter 26, pp. 201–208", "Writing a third letter—to Millie—Bax completes Night A by felling an attacking werewolf with a silver bullet.", [0]),
            v("nights/jacobs", "sh-jacobs", "Distinct Chinese dinner", "Letter 28, pp. 211–220", "Days later at Garden of Happiness, Jake Jacobs reveals Zwart Black’s name and Skotos’s V-forked walking stick.", [0]),
          ],
        },
        {
          name: "Old Nick, Nicholas & the Siege Overlap",
          refs: [0, 7, 8],
          stops: ["sh-old-nick", "sh-nicholas", "sh-nick-talk", "sh-doris-return", "sh-midnight-siege", "sh-cellar-trap", "sh-black-returns"].map(nameOf),
          note: "Tracks Zwart’s Old Nick disguise apart from trunk-bound vampire Nicholas through Letter 31’s jailbreak, Letter 36’s cover story, and Letter 42’s retrograde overlap with siege night.",
          visits: [
            v("siege/nick", "sh-old-nick", "Butler with silver tray", "Letter 18, pp. 121–124", "Evicted once as a tramp, Old Nick walks back with Toby and sinks a severed head for forty dollars.", [0]),
            v("siege/trunk", "sh-nicholas", "Limousine trunk pried open", "Letter 31, pp. 231–233", "Hours after Quorn’s expulsion, bailed George cracks AQ1313’s rear trunk and chases Nicholas inside.", [0]),
            v("siege/trough", "sh-nick-talk", "Cover story of one trough", "Letter 36, pp. 255–260", "Old Nick claims Zwart grew both Nick and Nicholas in one trough, masking his own true identity.", [7]),
            v("siege/l42", "sh-doris-return", "Trunk shut before call", "Letter 42, pp. 289–291", "Bound after Letter 41, Doris’s apology steps backward in time to explain sealing Nicholas with her phone.", [8]),
            v("siege/strip", "sh-midnight-siege", "Three giant Rivermen", "Letter 41, pp. 275–284", "Backed by Martha on the Strip, Bax strips Lupine’s pelt and calls towering Rivermen from the woods.", [8]),
            v("siege/call", "sh-cellar-trap", "Phone call from the trunk", "Letter 41, pp. 282–283", "Trapped back inside AQ1313, Nicholas dials Bax on Doris’s cell and names the four who locked him in.", [8]),
            v("siege/unmask", "sh-black-returns", "Gold-headed crutch", "Letter 41, pp. 284–286", "Martha hails Old Nick as Zwart; striding with his gold-headed crutch, Zwart claims Bax and leaves for faerie.", [8]),
          ],
        },
        {
          name: "George’s Challenge, Swap & Epilogue",
          major: true,
          refs: [0, 7, 9, 10],
          stops: ["sh-millie-letters", "sh-george-bail", "sh-george-challenge", "sh-hidden-duel", "sh-final-letter", "sh-compilers-note"].map(nameOf),
          note: "From Millie’s secret channel and George’s lone unmailed challenge to the unseen duel gap, contested Letter 44, and the Compiler’s nine-year aftermath.",
          visits: [
            v("swap/millie", "sh-millie-letters", "Taped letters from trash", "Letter 16, pp. 113–115", "Millie begins writing Bax behind George’s back, launching the private bond shaping Letter 44.", [0]),
            v("swap/bail", "sh-george-bail", "Hilton bail restriction", "Letter 30, pp. 223–224", "Bailed out by Ben Ramsey, George must remain in Medicine Man awaiting trial for striking Kate Finn.", [0]),
            v("swap/challenge", "sh-george-challenge", "Unmailed note at Black House", "Letter 37, pp. 261–262", "Returning from a glimpse of faerie, George leaves an unmailed demand for mutual wills and a woodland duel.", [7]),
            v("swap/gap", "sh-hidden-duel", "The unnarrated woods", "Letters 37–44", "Between siege night and trial day the twins’ confrontation unfolds off-stage with zero witness letter.", [7, 9]),
            v("swap/home", "sh-final-letter", "Dickens, Winkle & travel", "Letter 44, pp. 295–297", "Signed George to Millie, “Home!” speaks in Bax’s Victorian scholar voice and keeps Winkle and the Fox Sword.", [9]),
            v("swap/dead", "sh-compilers-note", "Empty Fox Sword cabinet", "Compiler’s Note, pp. 299–300", "Seven years on, Bax is legally dead; soon “George” vanishes with the 12th-century ken from its locker.", [10]),
          ],
        },
        {
          name: "Portals, Rings & Faerie Magic",
          refs: [0, 2, 4, 7, 8],
          stops: ["sh-triannulus-fish", "sh-winker-arrives", "sh-triannulus", "sh-faerie", "sh-manjushri", "sh-midnight-siege"].map(nameOf),
          note: "Tracks Bax’s apprenticeship from catfish ring and attic cage through Emlyn’s helical stair, both ground-floor Master Bedroom portals, and summoning the Rivermen.",
          visits: [
            v("magic/fish", "sh-triannulus-fish", "Ambrosius’s lost weapon", "Letter 4, pp. 25–29", "Testing Emlyn’s dropped brass rings summons three fish—one carrying murdered Ambrosius’s shifting gem ring.", [2]),
            v("magic/winkle", "sh-winker-arrives", "Freeing a facefox", "Letter 5, pp. 34–38", "Unlatching Ieuan’s attic cage earns Bax his devoted familiar and guide across both worlds.", [2]),
            v("magic/spire", "sh-triannulus", "Dormer view to Spire", "Letter 9, pp. 70–74", "Emlyn demonstrates the triannulus, reveals the pantry spiral stair, and names warlock Goldwurm across the canopy.", [2]),
            v("magic/window", "sh-faerie", "White stag past the sill", "Letter 20, pp. 146–148", "Stepping through the ground-floor Master Bedroom window opens onto ancient woodland and Winker Inari.", [4]),
            v("magic/screen", "sh-manjushri", "Silk screen to Musashi", "Letter 38, pp. 263–270", "Passing through the painted silk screen beside the bed brings Bax to lion-headed Manjushri’s counsel.", [7]),
            v("magic/rivermen", "sh-midnight-siege", "Summoning eight-foot giants", "Letter 41, pp. 277–284", "Chanting Martha’s words on the Skotos Strip calls towering Rivermen to scatter Lupine’s pack.", [8]),
          ],
        },
      ],
    }],
  };
}

// ============================================================================
// 4. GENEALOGY: sorcerers-house-genealogy (genealogy)
// ============================================================================
// 30 real persons (0 prop-cards!), 0 canon hallucinations, 0 exterior PCB loops,
// 0 crossings, 1 connected component, vertical parent drops only, 7 multi-form cards (18 forms).
function genealogy() {
  const ROWS = [158, 344, 534, 724];
  const t = tree({ rows: ROWS, left: 42, right: 1358, gap: 16, couple: 30 });
  const { person, marry, link } = t;
  const at = (locator, note, refs) => ({ locator, note, refs });

  const genSources = [
    print("Letters 1–44, pp. 9–297"),
    print("Letters 1–2, pp. 9–21"),
    print("Letter 2, “Your Brother”, p. 20 (Black House deed)"),
    print("Letter 5, “So Many Shades of Black”, pp. 31–42"),
    print("Letter 7, “Bax Takes a Beating”, pp. 45–50"),
    print("Letter 9, “Sorcery”, pp. 63–77 (Goldwurm murdered master Ambrosius)"),
    print("Letter 14, “Is It a Ghost?”, pp. 101–109 (Hardaway realtor & AQ1313)"),
    print("Letters 17–20, pp. 117–153 (Toby terrier, Quorn dwarf, Old Nick)"),
    print("Letters 22–23, pp. 159–196 (Carla trust, Trelawny, Quists, Cathy)"),
    print("Letter 24, “Never Trust”, pp. 197–198 (Iron Mike)"),
    print("Letter 26, “Bax Investigates”, pp. 201–208 (Biddy & Kate Finn)"),
    print("Letter 28, “Cherchez la Femme”, pp. 211–220 (Toby footman, forked stick)"),
    print("Letter 31, “Get Out—and Got Out”, pp. 225–233 (Bax banishes Quorn, Nicholas)"),
    print("Letter 34, “Fox and Wolf”, pp. 241–250 (GEAS Inc., Thelma & Martha)"),
    print("Letters 36–38, pp. 255–270 (Nick cover story, unmailed L37, Kate Finn)"),
    print("Letters 41–44 (pp. 275–297), Compiler’s Note (pp. 299–300) & Significant Names (pp. 301–302)"),
  ];

  // Row 0 (7 cards): Founders, adoptive parents & sorcerers
  person("aunt_carla", 0, "Aunt Carla Baxter", "Left college trust", { house: "dunn", eraOrder: 1,
    ...at("Letter 23, pp. 177–178", "Widow of adoptive mother’s brother George; her trust fund paid tuition while either twin stayed in school, funding Bax’s two Ph.D.’s and igniting George’s grudge.", [8]) });
  person("dunns", 0, "Mama & Papa Dunn", "Adoptive parents", { house: "dunn", kind: "lineage", eraOrder: 1,
    ...at("Letters 2, 14 & 23", "Adoptive couple who took identical twins Baxter and George from the orphanage; Mama’s estate supplies Bax’s monthly allowance after parole.", [1, 6, 8]) });
  person("thelma", 0, "Thelma Naber", "Martha’s 90-yr twin", { house: "murray", eraOrder: 1,
    ...at("Letters 2 & 34", "Born Thelma Murray; nearly ninety-year-old neighbor next door to Black House who exposes Martha’s true age and forty-year faerie elopement (pp. 243–246).", [1, 13]) });
  person("martha", 0, "Martha Murrey", "GEAS CEO · Murray", { house: "murray", major: true, solid: true, eraOrder: 1,
    forms: [
      { name: "Martha Murray", kind: "name", certainty: "canonical", refs: [13],
        context: "Letter 34, pp. 243–249 · Birth surname shared with her ninety-year-old identical twin Thelma Murray Naber." },
      { name: "Martha Murrey", kind: "alias", certainty: "canonical", refs: [2, 13],
        context: "Letter 2, p. 20 & Letter 34, p. 244 · Altered one letter on returning from forty ageless years in faerie; CEO of GEAS Inc." },
    ],
    ...at("Letters 2, 34 & 41", "Spent forty ageless years in faerie with Zwart Black, mothering both twin pairs; placed Bax and George in an orphanage, deeded Black House to Bax (p. 20), and returns to Zwart in Letter 41.", [2, 13, 15]) });
  person("zwart", 0, "Zwart Black", "Sorcerer · four masks", { house: "black", major: true, solid: true, eraOrder: 1,
    forms: [
      { name: "Zwart Black", kind: "name", certainty: "canonical", refs: [11, 13, 15],
        context: "Letters 28, 34 & 41 · Master of Black House (Dutch zwart = black) and father of Bax, George, Emlyn, and Ieuan." },
      { name: "Mr. Black", kind: "alias", certainty: "canonical", refs: [2, 13],
        context: "Letter 2, p. 20 & Letter 34, p. 244 · Named on Black House’s deed and listed as Vice President of GEAS Inc." },
      { name: "Alexander Skotos", kind: "alias", certainty: "canonical", refs: [6, 9, 13],
        context: "Letters 24 & 34 · “The Greek” (darkness), GEAS Sec/Treas, staged closed-casket burial; seen alive by Iron Mike." },
      { name: "Old Nick, the butler", kind: "disguise", certainty: "canonical", refs: [7, 14, 15],
        context: "Letters 17–20, 36 & 41 · Limping tramp hired as butler; drops mask with his gold-headed crutch (p. 284)." },
    ],
    ...at("Letters 2, 18–20, 28, 34 & 41", "Sorcerer behind four masks (Zwart Black, Mr. Black, Alexander Skotos, Old Nick). Walks with a V-forked stick (L28) and gold-headed crutch (L41, p. 284). Separate from warlock Goldwurm.", [2, 7, 11, 13, 15]) });
  person("ambrosius", 0, "Ambrosius", "Murdered sorcerer", { house: "faerie", eraOrder: 1,
    ...at("Letters 9 & 38", "Friendly rival of Zwart Black in faerie; strangled and thrown into the river by his own apprentice Goldwurm, leaving his shifting gem ring inside a catfish (L4, L9, pp. 73–74; L38).", [5, 14]) });
  person("goldwurm", 0, "Goldwurm", "Warlock of the Spire", { house: "faerie", eraOrder: 1,
    ...at("Letters 9 & 38", "Ambrosius’s criminal apprentice who strangled his master and seized Goldwurm’s Spire (glimpsed from the attic dormer); wholly distinct from Zwart Black (L9, pp. 73–74; L38).", [5, 14]) });

  // Row 1 (7 cards): Both pairs of identical twins, George's spouse, Zwart's servants
  person("millie", 1, "Millicent Dunn", "George’s wife · heiress", { house: "dunn", major: true, eraOrder: 2,
    ...at("Letters 16, 30, 33 & 44", "Tapes Bax’s letters from George’s trash, opens a secret channel (L16), receives contested Letter 44 (“Home!”), and supplies the bulk of the letters—including Bax’s incoming mail—to the Compiler (p. 299).", [0, 15]) });
  person("george", 1, "George J. Dunn", "Elder twin · executive", { house: "dunn", major: true, solid: true, status: "disputed", eraOrder: 3,
    forms: [
      { name: "George J. Dunn", kind: "name", certainty: "canonical", refs: [8, 12, 14],
        context: "Letters 22, 31 & 37 · Bax’s estranged twin arrested at 271 Wilson; frees Nicholas from AQ1313’s trunk; leaves unmailed duel challenge." },
      { name: "Writer of Letter 44?", kind: "identity", certainty: "disputed", refs: [15],
        context: "Letter 44, pp. 295–297 · Printed signature on “Home!”; scholarship, Winkle, Fox Sword, and mail custody point toward Bax." },
    ],
    ...at("Letters 22, 30, 31, 37 & 44", "Bax’s identical twin jailed for striking Officer Kate Finn, bailed into the Hilton, challenges Bax to a woodland duel (L37), and vanishes two years before the Compiler’s Note (p. 299).", [8, 12, 14, 15]) });
  person("bax", 1, "Baxter Dunn", "Elder twin · scholar", { house: "dunn", major: true, solid: true, eraOrder: 2,
    forms: [
      { name: "Baxter Dunn", kind: "name", certainty: "canonical", refs: [1, 2],
        context: "Letters 1–43 · Paroled two-Ph.D. narrator whose name already stands on Black House’s deed (p. 20); writes 29 letters." },
      { name: "Henry Parkhill", kind: "alias", certainty: "canonical", refs: [0],
        context: "Letter 21, p. 156 · Invented president of A Plus Tutors created to satisfy parole employment checks." },
      { name: "Signatory “George”?", kind: "disguise", certainty: "disputed", refs: [15],
        context: "Letter 44, pp. 295–297 · Strong textual case that Bax assumed George’s identity until legally dead in seven years." },
    ],
    ...at("Letters 1–44 & Compiler’s Note", "Paroled scholar inheriting Black House, the Skotos Strip, Ambrosius’s ring, and the Fox Sword; banishes dwarf Quorn by housemaster authority (L31); declared legally dead after seven years (p. 299).", [0, 1, 2, 12, 15]) });
  person("emlyn", 1, "Emlyn Black", "Younger twin · “the Good”", { house: "black", major: true, solid: true, eraOrder: 2,
    ...at("Letters 2, 8–9, 22 & 41", "Younger son of Zwart and Martha raised in faerie. Drops his father’s triannulus fleeing Bax (L2), teaches the rings and helical stair (L9), accidentally summons Lupine, and vows to win back her soul (L41).", [1, 5, 8, 15]) });
  person("ieuan", 1, "Ieuan Black", "Younger twin · bitter", { house: "black", major: true, eraOrder: 2,
    ...at("Letters 7–9, 17 & 41", "Emlyn’s bitter identical twin who cages Winkle, beats Bax until Ted’s ghost arrives (L7), impersonates Emlyn (L9), chains dwarf Quorn at his door (L17), and later helps Emlyn splint Lupine’s arm (L41).", [4, 5, 7, 15]) });
  person("toby", 1, "Toby", "Terrier · footman", { house: "servants", kind: "animal", eraOrder: 2,
    forms: [
      { name: "Toby the terrier", kind: "name", certainty: "canonical", refs: [7, 12],
        context: "Letters 17 & 31 · Scruffy small mongrel terrier accompanying Old Nick; alerts Bax to Quorn in the cellar." },
      { name: "Toby the footman", kind: "transformation", certainty: "canonical", refs: [11, 12, 15],
        context: "Letters 28, 31 & 41 · Short, wiry, very erect footman who answers Bax’s telephone and hunts Lupine’s wolves." },
    ],
    ...at("Letters 17, 28, 31 & 41", "Zwart’s shape-shifting familiar, appearing both as a scruffy small terrier and as a short, wiry, erect footman. Tracks Cathy Ruth, aids the cellar rescue, and fights beside Bax on siege night.", [7, 11, 12, 15]) });
  person("nicholas", 1, "Nicholas", "Trunk-bound vampire", { house: "servants", kind: "clone", major: true, eraOrder: 3,
    ...at("Letters 14, 24, 31, 36 & 41–43", "Tall skeletal blood-drinker grown in a trough by Zwart and confined inside limousine AQ1313’s strapped rear luggage trunk (L14). Freed by George (L31), re-locked on siege night by Zwart, George, Doris, and Orizia, he calls Bax on Doris’s cell phone (L41).", [6, 9, 12, 14, 15]) });

  // Row 2 (8 cards): Medium, prison kin, familiars, lovers, perils & town parent
  person("orizia", 2, "Madame Orizia", "Mrs. O. Pogach · medium", { house: "town", major: true, eraOrder: 2,
    ...at("Letters 19, 25, 29, 31 & 41–43", "Millie’s psychic adviser rescued from Quorn in the cellar (L31), helps trap Nicholas back in AQ1313’s trunk (L42), bills $4,387.76 (L43), and supplies Bax’s letters to the Compiler (p. 299).", [0, 12, 15]) });
  person("shell", 2, "Sheldon Hawes", "“Shotgun” · cellmate", { house: "prison", major: true, eraOrder: 2,
    ...at("Letters 1, 6, 13, 24, 32 & 39", "Bax’s loyal Building 19 cellmate who recommends lawyer Ben Ramsey, relays Iron Mike’s sighting of Skotos (p. 197), and sends pragmatic ten-yard pistol tactics.", [1, 9, 15]) });
  person("vicki", 2, "Vicki Hawes", "Shell’s wife", { house: "prison", eraOrder: 2,
    ...at("Letters 10 & 32", "Stood by Sheldon Hawes through his trial and writes to him weekly in prison; mother of Tina Hawes Kojac.", [0, 15]) });
  person("winker", 2, "Winker Inari", "Facefox · Fox Sword", { house: "faerie", major: true, solid: true, eraOrder: 2,
    forms: [
      { name: "Winkle", kind: "name", certainty: "canonical", refs: [3, 15],
        context: "Letters 5 & 44 · Speaking red fox freed from Ieuan’s attic wire cage; stays with Letter 44’s writer." },
      { name: "Winker Inari", kind: "transformation", certainty: "canonical", refs: [7, 12, 14],
        context: "Letters 20, 31 & 38 · Japanese woman in white silk kimono who guides Bax through both Master Bedroom portals and gifts the 12th-century Fox Sword." },
    ],
    ...at("Letters 5, 20, 31, 38 & 44", "Freed from the attic cage (L5), Winker guides Bax through the ground-floor Master Bedroom window (L20) and silk screen to Manjushri (L38), gifts the Fox Sword (L31), and goes home in Letter 44.", [3, 7, 12, 14, 15]) });
  person("doris", 2, "Doris Rose Griffin", "Realtor · Ted’s widow", { house: "town", major: true, eraOrder: 2,
    ...at("Letters 2, 5, 18, 31, 40 & 42", "Country Hill agent and Bax’s lover who gives him Ted’s ring (L5), aids the cellar rescue (L31), quits for Minneapolis (L40), then returns after Ted’s weeping ghost to help lock Nicholas in the trunk (L42).", [1, 3, 12, 15]) });
  person("lupine", 2, "Lupine", "Werewolf · Horror Hound", { house: "faerie", major: true, eraOrder: 2,
    forms: [
      { name: "Lupine", kind: "name", certainty: "canonical", refs: [7, 15],
        context: "Letters 18 & 41 · Wild woman who pledged her soul for a shaggy wolfskin; stripped and shorn on siege night." },
      { name: "Hound of Horror", kind: "transformation", certainty: "canonical", refs: [0, 7, 15],
        context: "Letters 11, 14 & 18 · Predator killing Star Paxton and a hospital nurse as grisly tributes for Emlyn." },
      { name: "False Doris", kind: "disguise", certainty: "canonical", refs: [7],
        context: "Letter 18, pp. 131–133 · Impersonates Doris in her car on the Skotos Strip until the real Doris waves." },
    ],
    ...at("Letters 18, 22, 26 & 41", "Werewolf summoned by Emlyn’s alignment; Bax tears off her wolfskin and invokes three giant Rivermen on the Strip while Emlyn vows to reclaim her pledged soul (L41).", [7, 8, 15]) });
  person("biddy_finn", 2, "Biddy Finn", "Sgt. Ray’s widow", { house: "town", eraOrder: 3,
    ...at("Letter 26, pp. 206–208", "Widow of late police sergeant Ray Finn and mother of Officer Kate Finn (811 Walnut); saw Zwart Black buying black powder at All Sports with a brown-haired woman.", [10]) });
  person("quorn", 2, "Quorn", "“Ironskin” · dwarf", { house: "faerie", eraOrder: 2,
    ...at("Letters 17 & 31", "Malevolent muscular dwarf chained at Ieuan’s doorframe (L17); breaks loose into the cellar dungeon holding Cathy Ruth and Orizia until Bax expels him by housemaster authority (L31, pp. 228–230).", [7, 12]) });

  // Row 3 (8 cards): Custodians, ghost, estate realtors/lawyer, police & town circle (ALL vertical parent drops!)
  person("compiler", 3, "The Compiler", "Posthumous editor", { house: "town", major: true, eraOrder: 4,
    ...at("Compiler’s Note & Significant Names", "Posthumous editor who collects letters from Millie, Tina Hawes Kojac, and Madame Orizia, omits all dates, notes the empty Fox Sword cabinet, and leaves Letter 44 unsettled (pp. 299–302).", [15]) });
  person("tina", 3, "Tina Hawes Kojac", "Sold Shell’s 7 letters", { house: "prison", eraOrder: 4,
    ...at("Compiler’s Note, p. 299", "Daughter of Sheldon and Vicki Hawes who answered the Compiler’s advertisement and sold her late father’s seven letters from Bax.", [15]) });
  person("ted", 3, "Ted Griffin", "Late husband · ghost", { house: "town", eraOrder: 1,
    ...at("Letters 5, 7, 18 & 42", "Doris’s late husband whose ring Bax wears (L5); his ghost defends Bax from Ieuan (L7), warns on the Strip (L18), and weeps on Doris’s bed with a wet TAG handkerchief on siege night (L42).", [3, 4, 15]) });
  person("hardaway", 3, "Jim Hardaway", "Realtor & executor", { house: "town", eraOrder: 2,
    ...at("Letters 14, 28 & 35", "Head of the Country Hill Real-Estate Agency and executor of Alexander Skotos’s estate; one of three mourners at Skotos’s closed-casket burial and Bax’s shooting-range host.", [6, 11, 14]) });
  person("trelawny", 3, "Urban Trelawny", "Estate attorney", { house: "town", eraOrder: 3,
    ...at("Letters 20, 22 & 23", "Estate attorney at 271 Wilson (3rd floor) presiding over Alexander Skotos’s will reading, where George crashes in, proves Bax’s twinship, and is arrested.", [7, 8]) });
  person("kate_finn", 3, "Officer Kate Finn", "Biddy’s daughter · police", { house: "town", eraOrder: 3,
    ...at("Letters 11, 22, 26, 38 & 44", "Medicine Man policewoman struck by George at Trelawny’s office (L22), hired by Bax on Manjushri’s counsel (L38), and forgives “George” at trial (L44).", [0, 8, 10, 14, 15]) });
  person("cathy_ruth", 3, "Cathy Ruth", "Sentinel reporter", { house: "town", eraOrder: 3,
    ...at("Letters 12, 23 & 31", "Reporter dating Robert Quist who reads Skotos’s silver-bullet note at Lakeshore Inn (L23) and is rescued by Bax and Doris from dwarf Quorn in Black House’s cellar (L31).", [0, 8, 12]) });
  person("dick_quist", 3, "Dick Quist", "Broad St. jeweler", { house: "town", eraOrder: 3,
    ...at("Letters 5, 7 & 23", "Broad Street jeweler (father of Cathy’s boyfriend Robert Quist) who reads Ambrosius’s shifting gem as brass, fire opal, and star sapphire before fleeing at Skotos’s name.", [3, 4, 8]) });

  // Unions — unified 4-son drop (busY: 266 cleanly separated from adoptive drop!) + adjacent marriages
  marry("martha", "zwart", ["george", "bax", "emlyn", "ieuan"], {
    kind: "marriage",
    busY: 274,
    label: "Eloped to faerie · two pairs of twins",
    note: "Martha spent forty ageless years in faerie with Zwart Black, leaving elder twins Bax and George at an orphanage before bearing Emlyn and Ieuan.",
  });
  marry("millie", "george", [], { label: "Marriage" });
  marry("shell", "vicki", ["tina"], { label: "Parents of Tina" });

  // Clean monotonic intra-row & adjacent-row links (ZERO exterior PCB loops, ZERO crossings, 1 connected component!)
  // Row 0
  link("aunt_carla", "dunns", "kin", { label: "Sister-in-law" });
  link("thelma", "martha", "kin", { label: "Identical twins · 40-yr gap" });
  link("zwart", "ambrosius", "bond", { label: "Friendly sorcerer rival" });
  link("ambrosius", "goldwurm", "oath", { label: "Master killed by apprentice, L9",
    note: "In Letter 9 (pp. 73–74), Emlyn reveals Goldwurm strangled his own master Ambrosius and threw him in the river before seizing Goldwurm’s Spire." });

  // Row 0 -> Row 1 (adoptive drop offset above Martha+Zwart's busY: 274 so rails never touch!)
  link("dunns", "george", "adoptive", { label: "Adopted twins", via: [[212, 236], [362, 236]] });
  link("dunns", "bax", "adoptive", { label: "Adopted twins", via: [[212, 224], [520, 224]] });
  link("zwart", "toby", "bond", { label: "Shape-shifting familiar" });
  link("zwart", "nicholas", "creation", { label: "Grown in a trough" });
  link("zwart", "nicholas", "substitution", { certainty: "false-belief", label: "Nick’s trough-twin story, L36",
    note: "In Letter 36 (pp. 258–259), Old Nick claims he and Nicholas were grown in the same trough; Letter 41 proves Nick was Zwart himself." });

  // Row 1
  link("george", "bax", "substitution", { certainty: "disputed", label: "Letter 44 in Bax’s hand?",
    note: "Signed George to Millie (“Home!”, pp. 295–297), yet Victorian Ph.D. allusions, Winkle, the Fox Sword, and Millie’s mail point to Bax." });
  link("emlyn", "ieuan", "doppelganger", { label: "Identical twins" });

  // Row 1 -> Row 2 (strictly monotonic left-to-right!)
  link("millie", "orizia", "patronage", { label: "Psychic adviser" });
  link("bax", "shell", "bond", { label: "Former cellmates" });
  link("bax", "winker", "bond", { label: "Familiar & Fox Sword" });
  link("bax", "doris", "liaison", { label: "Lovers · L5–42" });
  link("emlyn", "lupine", "liaison", { certainty: "inferred", label: "Vows to reclaim soul" });
  link("ieuan", "quorn", "bond", { label: "Chained at door, L17" });

  // Row 2
  link("doris", "lupine", "doppelganger", { label: "Impersonated in car, L18" });

  // Row 2 -> Row 3 (strictly monotonic left-to-right; ALL parent-child links strictly vertical!)
  link("orizia", "compiler", "bond", { label: "Supplied letters" });
  link("doris", "ted", "marriage", { label: "Late husband · ghost" });
  link("doris", "hardaway", "patronage", { label: "Country Hill boss" });
  link("biddy_finn", "kate_finn", "parent", { label: "Mother & daughter" });
  link("quorn", "cathy_ruth", "counterpart", { label: "Held in cellar, L31",
    note: "Quorn holds Cathy Ruth and Orizia captive in the cellar dungeon until Bax expels him by housemaster authority (Letter 31, pp. 228–230)." });

  // Row 3 (connects right-hand town circle cleanly into 1 single component!)
  link("compiler", "tina", "bond", { label: "Sold Shell’s 7" });
  link("hardaway", "trelawny", "bond", { label: "Skotos estate & will" });
  link("trelawny", "kate_finn", "bond", { label: "Arrests George, L22" });
  link("cathy_ruth", "dick_quist", "bond", { label: "Dating son Robert" });

  const drawn = t.layout({ rounds: 120 });
  // Ensure adoptive via waypoints align dynamically with laid-out card centers so bends stay crisp and clean!
  const nodeById = new Map(drawn.nodes.map((n) => [n.id, n]));
  const dunnX = nodeById.get("dunns").at[0];
  const geoX = nodeById.get("george").at[0];
  const baxX = nodeById.get("bax").at[0];
  for (const e of drawn.edges) {
    if (e.from === "dunns" && e.to === "george") e.via = [[dunnX, 232], [geoX - 24, 232]];
    if (e.from === "dunns" && e.to === "bax") e.via = [[dunnX + 12, 218], [baxX - 24, 218]];
  }

  const ROW = bands(ROWS, [
    "Founders, adoptive parents & sorcerers",
    "Twin pairs, spouse & house servants",
    "Medium, prison kin, familiars, lovers & perils",
    "Custodians, ghost, estate officers, police & town",
  ], { left: 26, right: 1374, half: 62 });

  const v = (id, place, label, locator, note, refs) => ({ id, place, label, locator, note, refs });

  return {
    id: "sorcerers-house-genealogy",
    name: "The Sorcerer’s House · Bloodlines & Masks",
    title, author, category, companion,
    preview: [0, 0, 1400, 960],
    layout: "dense",
    brief,
    note: "Thirty real persons connected in one graph with zero inanimate prop-cards: three twin pairs, one sorcerer wearing four masks (Zwart Black, Mr. Black, Alexander Skotos, Old Nick), a separate rival warlock (Goldwurm, Ambrosius’s killer), shape-shifting familiars (Winker, Toby, Lupine), and one closing signature in dispute.",
    sources: genSources,
    geography: {
      chart: "genealogy",
      cartouche: [700, 38],
      subtitle: "Three twin pairs, four masks, one swap",
      brief,
      houses: [
        { id: "black", name: "Black / GEAS", color: "#4a3e4d" },
        { id: "murray", name: "Murray / Murrey", color: "#7a3b52" },
        { id: "dunn", name: "Dunn (Adoptive)", color: "#2d5a7b" },
        { id: "faerie", name: "Faerie & Were-Folk", color: "#3b6e58" },
        { id: "servants", name: "House Servants", color: "#6d5840" },
        { id: "town", name: "Medicine Man", color: "#7c5e34" },
        { id: "prison", name: "Building 19 & Kin", color: "#55606e" },
      ],
      bands: ROW,
      nodes: drawn.nodes,
      unions: drawn.unions,
      edges: drawn.edges,
      keyLabels: {
        substitution: "Impersonation / swap (disputed)",
      },
      dynamic: {
        lenses: ["all", "blood", "political", "ontological"],
        eras: [
          { id: "faerie-backstory", label: "Faerie & Backstory", shortLabel: "Backstory", order: 1, dates: "−41 yrs to −6 mos",
            note: "Martha and Zwart’s forty ageless years in faerie, Ambrosius’s murder by Goldwurm, Aunt Carla’s college trust, and the Dunns adopting Bax and George." },
          { id: "arrival-letters", label: "Letters 1–20 · Arrival", shortLabel: "L1–20 Arrival", order: 2, dates: "Letters 1–20",
            note: "Bax arrives on parole, receives Black House’s deed, frees Winkle, reconciles with Emlyn, opens Millie’s channel, and hires Old Nick." },
          { id: "nights-cellar", label: "Letters 21–40 · Nights & Cellar", shortLabel: "L21–40 Cellar", order: 3, dates: "Letters 21–40",
            note: "Trelawny’s will reading, George’s arrest and bail, Lakeshore Night A, Quorn’s cellar banishing, Nicholas freed from AQ1313, and Martha’s confession." },
          { id: "letter-44-aftermath", label: "Letter 44 & Aftermath", shortLabel: "L44 & After", order: 4, dates: "L41–44 & +9 yrs",
            note: "Rivermen siege, Zwart unmasked, disputed Letter 44 (“Home!”), seven-year legal death, and the Compiler gathering letters from Millie, Orizia, and Tina." },
        ],
        presets: [
          { id: "old-nick-vs-nicholas", label: "Old Nick vs. Nicholas", mode: "cone", focusId: "zwart", direction: "both", depth: 2, showForms: true,
            note: "Expands Zwart Black’s four confirmed masks (Mr. Black, Alexander Skotos, Old Nick) alongside Toby and Nicholas while Goldwurm remains a separate warlock." },
          { id: "geas-and-skotos", label: "GEAS Inc. & Skotos", mode: "cone", focusId: "martha", direction: "both", depth: 2, showForms: true,
            note: "Traces GEAS Inc. CEO Martha Murrey (née Murray), Zwart Black / Skotos, twin Thelma Naber, and both twin pairs." },
          { id: "hidden-parents", label: "The hidden parents", mode: "cone", focusId: "bax", direction: "ancestors", depth: 2,
            note: "Contrasts adoptive Mama & Papa Dunn and Aunt Carla Baxter against Bax’s biological parents Martha Murrey and Zwart Black." },
          { id: "letter-44-dispute", label: "The disputed signature", mode: "cone", focusId: "george", direction: "both", depth: 1, showForms: true,
            note: "Focuses on George J. Dunn, Bax’s disputed substitution edge, Millicent Dunn, and their shared parentage." },
          { id: "twin-pairs-panel", label: "Twin pairs & house servants", mode: "panel", panelId: "row-1", showForms: true,
            note: "Expands Row 1 across the plate: both identical twin pairs (George/Bax and Emlyn/Ieuan), Millie, Toby, and Nicholas." },
          { id: "nights-cellar-era", label: "Era · Nights & cellar crisis", mode: "era", eraIndex: 2, eraMode: "cumulative", showForms: true,
            note: "Advances the era rail through Trelawny’s will reading, the cellar rescue, Nicholas’s release, and the Medicine Man witnesses." },
          { id: "custodians-and-town", label: "Custodians & town circle", mode: "cone", focusId: "compiler", direction: "both", depth: 2,
            note: "Links The Compiler to suppliers Madame Orizia and Tina Hawes Kojac alongside Sheldon and Vicki Hawes." },
        ],
      },
      annotations: [
        { at: [34, 822], width: 418, kind: "note", title: "Faerie’s ageless gap & Carla’s trust",
          text: "Martha Murray spent forty ageless years in faerie with Zwart, leaving Bax and George for Mama & Papa Dunn (and Aunt Carla’s college trust) while her twin Thelma aged to ninety next door." },
        { at: [490, 822], width: 420, kind: "note", title: "Four masks · Goldwurm separate",
          text: "Zwart Black, Mr. Black, Alexander Skotos, and butler Old Nick are one man (walking with a gold-headed crutch, L41). Nicholas is a trunk-bound vampire; Goldwurm murdered his master Ambrosius (L9)." },
        { at: [948, 822], width: 418, kind: "note", title: "Letter 44 & letter custody",
          text: "Signed “George,” Letter 44 echoes Bax’s Victorian Ph.D., keeps Winkle and the Fox Sword (later vanished from its locker), and explains why Millie held Bax’s own incoming letters." },
      ],
    },
    places: { regions: regions(ROW) },
    books: [{
      title,
      sources: genSources,
      limits: "Every solid edge reflects the Tor Books 2010 text directly; Letter 44’s substitution stays marked disputed, Old Nick’s Letter 36 trough-twin claim is marked false-belief, and Goldwurm is kept distinct from Zwart Black.",
      routes: [
        {
          name: "The hidden parents & two twin pairs",
          major: true,
          stops: ["Aunt Carla Baxter", "Mama & Papa Dunn", "Baxter Dunn", "Zwart Black", "Martha Murrey", "Emlyn Black"],
          refs: [1, 2, 8, 13, 15],
          note: "Raised by Mama & Papa Dunn with Aunt Carla’s college trust, Bax discovers in Letter 34 that Martha Murrey and Zwart Black = Skotos are his birth parents and Emlyn and Ieuan are his younger brothers.",
          visits: [
            v("parents/carla", "Aunt Carla Baxter", "Tuition trust rivalry", "Letter 23, pp. 177–178", "Aunt Carla’s trust funded Bax’s two Ph.D.’s while delaying George’s payout, triggering the twins’ lasting rift.", [8]),
            v("parents/dunns", "Mama & Papa Dunn", "Adopted from orphanage", "Letters 2 & 14", "Raised orphaned Baxter and George while Mama’s modest estate later supplies Bax’s parole allowance.", [1, 6]),
            v("parents/bax", "Baxter Dunn", "Name already on deed", "Letter 2, p. 20", "Arriving paroled in Medicine Man, Bax finds his own name already printed on Mr. Black’s deed.", [2]),
            v("parents/zwart", "Zwart Black", "Father unmasked", "Letter 41, pp. 284–286", "Shedding the Old Nick mask with his gold-headed crutch, Zwart greets Bax as brother sorcerer and son.", [15]),
            v("parents/martha", "Martha Murrey", "Forty years in faerie", "Letter 34, pp. 246–250", "Confronted at her house via GEAS records, Martha owns mothering both elder and younger twin pairs.", [13]),
            v("parents/emlyn", "Emlyn Black", "Faerie younger brother", "Letters 2 & 9", "Younger twin raised in faerie who drops his father’s triannulus fleeing Bax and later teaches its rings.", [1, 5]),
          ],
        },
        {
          name: "GEAS Inc. & the Skotos estate",
          stops: ["Jim Hardaway", "Urban Trelawny", "Officer Kate Finn", "Biddy Finn", "Martha Murrey", "Thelma Naber"],
          refs: [2, 6, 8, 10, 13],
          note: "Realtor-executor Jim Hardaway and attorney Urban Trelawny administer Skotos’s will, while Biddy Finn’s black-powder sighting and 90-year-old twin Thelma Naber expose GEAS Inc.",
          visits: [
            v("geas/hardaway", "Jim Hardaway", "Country Hill executor", "Letter 14, pp. 101–109", "Real-estate agency head and one of three mourners at Skotos’s closed-casket burial who briefs Bax on the Strip.", [6]),
            v("geas/trelawny", "Urban Trelawny", "Will at 271 Wilson", "Letters 22–23, pp. 166–176", "Estate lawyer whose reading tests Skotos’s three proofs right as George bursts in.", [8]),
            v("geas/kate", "Officer Kate Finn", "Arrest & later hire", "Letters 22 & 38", "Struck by George at Trelawny’s office, later hired by Bax on Manjushri’s advice, and forgives “George” at trial.", [8, 14]),
            v("geas/biddy", "Biddy Finn", "Black powder sighting", "Letter 26, p. 208", "Recognized Zwart Black buying black powder at All Sports with a brown-haired woman, linking Black to Skotos.", [10]),
            v("geas/martha", "Martha Murrey", "GEAS Inc. CEO", "Letter 34, pp. 244–250", "Corporate filings list Martha as CEO beside Z. Black and A. Skotos, forcing her confession.", [13]),
            v("geas/thelma", "Thelma Naber", "Ninety-year-old twin", "Letter 34, pp. 243–246", "Next-door neighbor née Murray whose age proves Martha stayed ageless across forty years in faerie.", [13]),
          ],
        },
        {
          name: "Custodians of the 44 letters",
          major: true,
          stops: ["Baxter Dunn", "George J. Dunn", "Millicent Dunn", "Madame Orizia", "The Compiler", "Tina Hawes Kojac", "Sheldon Hawes"],
          refs: [0, 14, 15],
          note: "Traces how all forty-four letters reached the Compiler from Millicent Dunn, Mrs. Orizia Pogach, and Tina Hawes Kojac while Letter 44’s authorship remains open.",
          visits: [
            v("cust/bax", "Baxter Dunn", "29 outgoing letters", "Letters 1–43", "Writes or receives every one of the first 43 letters before vanishing into legal death seven years later.", [0, 15]),
            v("cust/george", "George J. Dunn", "Unmailed challenge", "Letter 37, pp. 261–262", "Leaves one uncontested duel note at Black House; later disappears two years before publication.", [14, 15]),
            v("cust/millie", "Millicent Dunn", "Holds Bax’s incoming mail", "Letters 16, 44 & p. 299", "Supplies letters to George and Millie plus mail addressed to Bax himself—key evidence for the swap.", [0, 15]),
            v("cust/orizia", "Madame Orizia", "Plural letters supplied", "Letter 25 & p. 299", "Medium Mrs. Pogach turns over multiple letters from Bax, though only Letter 25 appears in print.", [15]),
            v("cust/compiler", "The Compiler", "Undated logical edition", "Compiler’s Note, pp. 299–300", "Drops all dates, prints the 44 letters logically, notes the empty Fox Sword locker, and leaves L44 open.", [15]),
            v("cust/tina", "Tina Hawes Kojac", "Sold father’s seven letters", "Compiler’s Note, p. 299", "Sheldon Hawes’s daughter responds to the Compiler’s ad and sells her late father’s retained letters.", [15]),
            v("cust/shell", "Sheldon Hawes", "Building 19 correspondent", "Letters 1, 6, 24 & 39", "Receives seven surviving letters from Bax and relays Iron Mike’s sighting plus ten-yard duel advice.", [1, 9, 15]),
          ],
        },
        {
          name: "Zwart’s familiars & trunk vampire",
          stops: ["Zwart Black", "Toby", "Nicholas", "George J. Dunn", "Madame Orizia"],
          refs: [6, 7, 11, 12, 14, 15],
          note: "Separates Zwart’s shape-shifting terrier/footman Toby from the trunk-bound blood-drinker Nicholas, exposing Old Nick’s Letter 36 trough-twin cover story.",
          visits: [
            v("serv/zwart", "Zwart Black", "Old Nick’s cover story", "Letters 18, 36 & 41", "Posing as butler, Zwart claims he and Nicholas grew in one trough before revealing himself on siege night.", [7, 14, 15]),
            v("serv/toby", "Toby", "Terrier & wiry footman", "Letters 17, 28, 31 & 41", "Shifts between scruffy mongrel and erect footman who answers Bax’s phone and fights wolves.", [7, 11, 12, 15]),
            v("serv/nicholas", "Nicholas", "Locked in AQ1313’s trunk", "Letters 14, 31 & 41–42", "Trough-grown vampire confined in the limousine’s rear trunk who phones Bax on Doris’s cell on siege night.", [6, 12, 15]),
            v("serv/george", "George J. Dunn", "Frees & re-locks Nicholas", "Letters 31 & 42", "Cracks the trunk open in Letter 31 and returns with stake and sledge on siege night to trap him again.", [12, 15]),
            v("serv/orizia", "Madame Orizia", "Confinement & $4,387 bill", "Letters 42–43", "Joins Nick, George, and Doris sealing the trunk and urges shipping it to an out-of-state museum.", [15]),
          ],
        },
        {
          name: "Rival sorcerers & Lupine’s hunt",
          stops: ["Goldwurm", "Ambrosius", "Emlyn Black", "Ieuan Black", "Lupine"],
          refs: [4, 5, 7, 14, 15],
          note: "Goldwurm murdered his own master Ambrosius—Zwart’s friendly rival—while Emlyn’s accidental summoning binds werewolf Lupine until Bax burns her wolfskin.",
          visits: [
            v("rival/goldwurm", "Goldwurm", "Apprentice turned murderer", "Letters 9 & 38", "Strangled his master Ambrosius and threw him in the river before taking Goldwurm’s Spire.", [5, 14]),
            v("rival/ambrosius", "Ambrosius", "Ring lost in the river", "Letters 4, 9 & 38", "Friendly rival of Zwart Black whose shifting gem ring surfaces inside a catfish belly.", [5, 14]),
            v("rival/emlyn", "Emlyn Black", "Vows to win Lupine’s soul", "Letters 9 & 41", "Zwart’s younger son who accidentally summons Lupine and resolves to master sorcery to free her after siege night.", [5, 15]),
            v("rival/ieuan", "Ieuan Black", "Night beating & truce", "Letters 7, 9 & 41", "Attacks Bax in the dark and impersonates Emlyn before reconciling to splint wounded Lupine’s arm.", [4, 5, 15]),
            v("rival/lupine", "Lupine", "Hound of Horror & false Doris", "Letters 18 & 41", "Werewolf who impersonated Doris in her car until Bax tore off her wolfskin and called three Rivermen.", [7, 15]),
          ],
        },
        {
          name: "The cellar banishing & Broad Street",
          stops: ["Ieuan Black", "Quorn", "Cathy Ruth", "Dick Quist", "Baxter Dunn"],
          refs: [3, 7, 8, 12],
          note: "Malevolent dwarf Quorn breaks free from Ieuan’s doorframe to seize reporter Cathy Ruth—fiancée of jeweler Dick Quist’s son—until Bax banishes him by owner’s authority.",
          visits: [
            v("quorn/ieuan", "Ieuan Black", "Chained at the doorframe", "Letter 17, p. 118", "Bax first spots the muscular dwarf chained by a staple to Ieuan’s second-floor doorframe.", [7]),
            v("quorn/dwarf", "Quorn", "“Ironskin” in the cellar", "Letter 31, pp. 228–230", "Escaping down to the candlelit dungeon, the malevolent dwarf assaults Orizia and binds Cathy Ruth.", [12]),
            v("quorn/cathy", "Cathy Ruth", "Rescued Sentinel reporter", "Letters 23 & 31", "Having read Skotos’s silver-bullet note at Lakeshore Inn, Cathy accepts a cellar tour and is saved by Bax.", [8, 12]),
            v("quorn/quist", "Dick Quist", "Three readings of one ring", "Letters 5, 7 & 23", "Broad Street jeweler (Robert’s father) sees Ambrosius’s ring shift from brass to fire opal and star sapphire.", [3, 8]),
            v("quorn/bax", "Baxter Dunn", "Expels Quorn by authority", "Letter 31, p. 229", "Commanding Black House as its rightful master, Bax banishes dwarf Quorn from the candlelit cellar.", [12]),
          ],
        },
        {
          name: "The Griffins & Ted’s ghost",
          stops: ["Doris Rose Griffin", "Ted Griffin", "Baxter Dunn"],
          refs: [3, 4, 12, 15],
          note: "Doris gives Bax late husband Ted’s wedding band (L5); Ted’s ghost shields Bax from Ieuan (L7), warns on the Strip (L18), and weeps on Doris’s bed (L42).",
          visits: [
            v("griff/doris", "Doris Rose Griffin", "Agent, lover & siege ally", "Letters 5, 31, 40 & 42", "Steers Bax to Martha, joins the cellar raid, flees to Minneapolis, then rushes back after Ted’s warning.", [3, 12, 15]),
            v("griff/ted", "Ted Griffin", "Ring & wet TAG cloth", "Letters 7, 18 & 42", "Appears through his wedding ring to fend off Ieuan and leaves a tear-soaked monogrammed handkerchief for Doris.", [4, 15]),
            v("griff/bax", "Baxter Dunn", "Protected heir", "Letters 5, 7 & 42", "Wears Ted’s gold band through midnight beatings, riverbank ambushes, and Doris’s late return.", [3, 4, 15]),
          ],
        },
        {
          name: "Building 19 & the facefox",
          stops: ["Vicki Hawes", "Sheldon Hawes", "Baxter Dunn", "Winker Inari"],
          refs: [1, 3, 7, 12, 14, 15],
          note: "Bridges Bax’s prison loyalty with Sheldon and Vicki Hawes to his otherworld partnership with facefox Winker Inari.",
          visits: [
            v("bond/vicki", "Vicki Hawes", "Weekly prison letters", "Letters 10 & 32", "Stood by Sheldon through trial and keeps his family anchor alive alongside daughter Tina.", [0, 15]),
            v("bond/shell", "Sheldon Hawes", "Iron Mike & pistol tips", "Letters 1, 24 & 39", "Receives Bax’s first letter from Medicine Man and supplies hard-edged advice on Skotos and dueling.", [1, 9, 15]),
            v("bond/bax", "Baxter Dunn", "Between worlds", "Letters 5, 20 & 38", "Balances parole survival (alias Henry Parkhill) with faerie crossings beside Winker Inari.", [3, 7, 14]),
            v("bond/winker", "Winker Inari", "Foxwoman & Fox Sword", "Letters 5, 31, 38 & 44", "Freed from the attic cage, gifts the 12th-century Japanese ken, and travels home with Letter 44’s writer.", [3, 12, 14, 15]),
          ],
        },
      ],
    }],
  };
}

// ============================================================================
// 5. NEW COMPANION REGIONAL MAP: sorcerers-house-medicine-man (land, allEstimated)
// ============================================================================
function medicineMan() {
  const mmSources = [
    print("Letter 1, “Your Old Cellmate”, pp. 9–10 (Riverman Inn, 15 Riverpath Road)"),
    print("Letter 2, “Your Brother”, pp. 11–21 (Black House, Thelma Naber, Murrey & Associates 7 mi)"),
    print("Letter 5, “So Many Shades of Black”, pp. 31–42 (Broad St., Quist’s, Lakeshore Inn)"),
    print("Letter 9, “Sorcery”, pp. 63–77 (Port Saint Jude, 15 mi)"),
    print("Letter 11, “Of Various Women”, pp. 81–88 (Star Paxton next door to Martha, 811 Walnut St.)"),
    print("Letter 14, “Is It a Ghost?”, pp. 101–109 (Country Hill, Skotos Strip 960 acres, Hospital, Shooting Range)"),
    print("Letter 18, “Lupine”, pp. 121–134 (Port Saint Jude 116 Main, Route 37 bridge, Greenwood to Old Willow)"),
    print("Letter 20, “A Very Strange House”, pp. 137–153 (AAAA Autos, 271 Wilson St. near Railway Rd)"),
    print("Letter 22, “Silver Bullets”, pp. 159–171 (Trelawny’s 3rd floor, County Courthouse & Jail)"),
    print("Letter 23, “Silver Bullets”, pp. 173–196 (Brompton Lake woods road, Kiki, Lakeshore Inn)"),
    print("Letters 25–26, “The Hitchhiker” & “Bax Investigates”, pp. 199–208 (ruinous church, Mary King, 811 Walnut, All Sports)"),
    print("Letters 28–30, pp. 211–224 (Garden of Happiness, Medicine Man Hilton)"),
    print("Letters 34–38, pp. 241–270 (Public Library, Martha’s confession, Shooting Range, Medicine Man Diner)"),
    print("Letters 41–44 & Compiler’s Note, pp. 275–300 (Skotos Strip / Riverscene battle & Trial Day)"),
  ];

  // Meandering river running continuously edge-to-edge (-20..1420), separating North Bank (Skotos Strip) from South Bank (Medicine Man)
  const mainRiver = K.smooth([
    [-20, 294], [90, 306], [216, 316], [348, 296], [486, 276],
    [626, 274], [768, 288], [912, 294], [1054, 274], [1188, 250],
    [1310, 234], [1420, 224],
  ], 18).map((p) => p.map(round));
  const bromptonCreek = K.smooth([
    [1224, 770], [1192, 712], [1196, 646], [1156, 586],
    [1146, 514], [1106, 444], [1112, 368], [1072, 312], [1054, 274],
  ], 16).map((p) => p.map(round));

  // Brompton Lake (multi-lobed cove/peninsula valley lake, Q < 0.72)
  const bromptonLake = K.smooth([
    [1224, 766], [1252, 778], [1284, 768], [1314, 784], [1292, 812],
    [1336, 804], [1368, 824], [1362, 862], [1334, 886], [1296, 868],
    [1278, 908], [1238, 916], [1214, 890], [1184, 904], [1154, 878],
    [1172, 846], [1216, 848], [1226, 822], [1192, 804], [1204, 780],
  ], 12, true).map((p) => p.map(round));

  // Three concave, multi-lobed river-bluff woodlands (rectFill < 0.68, Q < 0.65); purposeless floating western oval removed!
  const forests = [
    // 0: Skotos Strip oak bluff tract (deep concave bays along Greenwood Rd, Old Willow Rd & river meanders)
    K.smooth([
      [426, 178], [462, 134], [534, 128], [588, 168], [648, 120],
      [718, 122], [776, 162], [848, 132], [932, 136], [964, 176],
      [918, 212], [958, 252], [900, 282], [846, 250], [790, 274],
      [726, 232], [656, 256], [584, 224], [520, 258], [468, 224], [430, 234],
    ], 14, true).map((p) => p.map(round)),
    // 1: Brompton Creek & Lake woods (concave L-lobed valley woodland indented around Ruinous Church & Woods Road)
    K.smooth([
      [1048, 526], [1124, 510], [1184, 562], [1256, 578], [1346, 628],
      [1362, 704], [1312, 744], [1246, 748], [1218, 702], [1174, 748],
      [1132, 814], [1142, 888], [1072, 904], [1002, 864], [954, 804],
      [1018, 764], [1082, 722], [1110, 656], [1092, 594],
    ], 14, true).map((p) => p.map(round)),
    // 2: Southwest county woods (concave valley flanks framing Southwest Road while leaving Murrey & Star Paxton clear)
    K.smooth([
      [42, 654], [96, 634], [148, 678], [218, 652], [286, 682],
      [226, 718], [164, 748], [264, 780], [322, 846], [268, 904],
      [196, 868], [124, 902], [52, 868], [102, 814], [42, 756],
    ], 14, true).map((p) => p.map(round)),
  ];

  // Gentle river-valley bluffs (zero Tolkien alpine mountain ranges on a 21st-c. Midwest town!)
  const hills = [
    [[424, 96], [516, 88], [608, 98]],
    [[746, 94], [848, 88], [944, 100]],
    [[1014, 118], [1106, 112], [1192, 126]],
    [[72, 366], [148, 356], [220, 372]],
    [[78, 568], [156, 558], [234, 574]],
    [[648, 864], [748, 856], [844, 870]],
  ];
  const ridges = [];

  // Downtown Medicine Man street blocks aligned strictly inside street corridors (Broad y=530, Center y=572, Wilson y=616)
  const blk = (x0, y0, x1, y1, kind = "district", extra = {}) => ({
    kind,
    points: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]],
    ...extra,
  });
  const colXs = [[548, 590], [602, 644], [656, 698], [710, 752]];
  const downtownBlocks = [
    // Row 0 (Civic row north of Broad St. y=530): County Courthouse & Public Library
    blk(colXs[1][0], 496, colXs[1][1], 520, "civic"),
    blk(colXs[2][0], 496, colXs[2][1], 520, "civic"),
    // Row 1 (Commercial blocks between Broad St. y=530 and Center St. y=572)
    ...colXs.map(([x0, x1]) => blk(x0, 540, x1, 564, "district")),
    // Row 2 (Commercial blocks between Center St. y=572 and Wilson St. y=616)
    ...colXs.map(([x0, x1]) => blk(x0, 580, x1, 604, "district")),
    // Old cemetery north of Ruinous Church (clear of road & label)
    blk(1018, 636, 1076, 668, "cemetery", { hatch: "cross" }),
  ];

  // Road & rail network (aligned strictly along street corridors; main arteries extend cleanly to borders)
  const roads = [
    { name: "State Route 37", kind: "highway", points: [[-20, 236], [186, 236], [292, 232], [384, 178], [462, 152], [684, 148], [924, 154], [1144, 174], [1236, 214], [1238, 256], [1420, 268]] },
    { name: "Greenwood Road", kind: "road", points: [[462, 152], [474, 212], [504, 262]] },
    { name: "Old Willow Road", kind: "road", points: [[924, 154], [898, 218], [872, 276]] },
    { name: "Riverpath Road", kind: "avenue", points: [[348, 412], [466, 368], [558, 326], [688, 336], [894, 344], [1072, 304], [1238, 256]] },
    { name: "Broad Street", kind: "avenue", points: [[348, 412], [432, 488], [504, 530], [774, 530], [836, 542], [884, 558], [894, 434], [894, 344]] },
    { name: "Center Street", kind: "street", points: [[540, 572], [764, 572]] },
    { kind: "street", points: [[596, 496], [596, 616]] },
    { kind: "street", points: [[650, 496], [650, 616]] },
    { kind: "street", points: [[704, 496], [704, 616]] },
    { name: "Wilson Street & Railway Road", kind: "rail", points: [[-20, 616], [414, 616], [792, 616], [884, 558], [1052, 404], [1238, 256], [1420, 240]] },
    { name: "Walnut Street", kind: "street", points: [[414, 616], [528, 722], [632, 712], [650, 616]] },
    { name: "Southwest County Road (7 mi)", kind: "highway", points: [[414, 616], [324, 686], [236, 750], [148, 816], [-20, 916]] },
    { name: "Brompton Lake Woods Road", kind: "track", points: [[884, 558], [964, 622], [1048, 692], [1144, 758], [1218, 830]] },
  ];

  // Canonical places with modern civic kinds and generous clearance in both Parchment and Ink
  const spots = {
    "Black House (1300 Riverpath Rd)": { at: [558, 326], offset: [0, -14], major: true, kind: "landmark" },
    "Thelma Naber’s House": { at: [466, 368], offset: [-14, -10], kind: "landmark" },
    "Riverman Inn (15 Riverpath Rd)": { at: [348, 412], offset: [-14, 14], major: true, kind: "landmark" },
    "Broad St. & Quist’s Jewelry": { at: [504, 530], offset: [-14, -10], kind: "city" },
    "County Courthouse & Jail": { at: [624, 492], offset: [0, -14], major: true, kind: "city" },
    "Medicine Man Hilton": { at: [786, 496], offset: [12, -8], kind: "city" },
    "Garden of Happiness & All Sports": { at: [792, 616], offset: [10, 18], kind: "city" },
    "271 Wilson St. (Trelawny)": { at: [414, 616], offset: [-14, -14], major: true, kind: "city" },
    "Hospital Parking Lot": { at: [624, 650], offset: [0, 18], kind: "city" },
    "811 Walnut St. (The Finns)": { at: [528, 722], offset: [0, 18], kind: "landmark" },
    "Country Hill Real Estate": { at: [884, 558], offset: [14, 4], major: true, kind: "city" },
    "AAAA Autos of the World": { at: [894, 434], offset: [14, 4], kind: "landmark" },
    "Murrey & Associates (7 mi)": { at: [236, 750], offset: [16, 16], major: true, kind: "city" },
    "Star Paxton’s House": { at: [148, 816], offset: [12, 16], kind: "landmark" },
    "Outdoor Shooting Range": { at: [292, 232], offset: [-14, 16], kind: "landmark" },
    "Skotos Strip (Rivermen Field)": { at: [684, 186], offset: [0, -14], major: true, kind: "landmark" },
    "Lupine’s Riverbank Lair": { at: [568, 244], offset: [-14, -10], kind: "landmark" },
    "Port Saint Jude (116 Main · 15 mi)": { at: [1238, 256], offset: [0, 26], major: true, kind: "port" },
    "Ruinous Church & Cemetery": { at: [1048, 692], offset: [-14, 16], kind: "ruin" },
    "Kiki’s Woods Road": { at: [1144, 758], offset: [-14, 14], kind: "landmark" },
    "Lakeshore Inn · Brompton Lake": { at: [1218, 830], offset: [-14, 12], major: true, kind: "port" },
  };

  // Explicit curved passages covering every route leg cleanly
  const leg = (from, to, via, mode = "land") => ({ from, to, via, mode });
  const passages = [
    leg("Riverman Inn (15 Riverpath Rd)", "Thelma Naber’s House", [[408, 390]]),
    leg("Riverman Inn (15 Riverpath Rd)", "Black House (1300 Riverpath Rd)", [[448, 366], [508, 344]]),
    leg("Thelma Naber’s House", "Black House (1300 Riverpath Rd)", [[512, 348]]),
    leg("Black House (1300 Riverpath Rd)", "Country Hill Real Estate", [[724, 386], [836, 488]]),
    leg("Country Hill Real Estate", "Murrey & Associates (7 mi)", [[742, 684], [486, 756], [344, 738]]),
    leg("Murrey & Associates (7 mi)", "Broad St. & Quist’s Jewelry", [[348, 678], [434, 594]]),
    leg("Black House (1300 Riverpath Rd)", "271 Wilson St. (Trelawny)", [[464, 474], [428, 558]]),
    leg("271 Wilson St. (Trelawny)", "Kiki’s Woods Road", [[662, 642], [892, 622], [1024, 718]]),
    leg("Kiki’s Woods Road", "Lakeshore Inn · Brompton Lake", [[1182, 794]]),
    leg("Lakeshore Inn · Brompton Lake", "Ruinous Church & Cemetery", [[1142, 742], [1092, 710]]),
    leg("Lakeshore Inn · Brompton Lake", "Black House (1300 Riverpath Rd)", [[1082, 634], [898, 464], [716, 356]]),
    leg("Lakeshore Inn · Brompton Lake", "Port Saint Jude (116 Main · 15 mi)", [[1186, 628], [1166, 444], [1214, 336]]),
    leg("Ruinous Church & Cemetery", "Black House (1300 Riverpath Rd)", [[956, 560], [826, 396], [688, 344]]),
    leg("271 Wilson St. (Trelawny)", "County Courthouse & Jail", [[518, 566], [584, 520]]),
    leg("County Courthouse & Jail", "Medicine Man Hilton", [[706, 494]]),
    leg("Medicine Man Hilton", "Country Hill Real Estate", [[834, 524]]),
    leg("Star Paxton’s House", "Murrey & Associates (7 mi)", [[192, 782]]),
    leg("Murrey & Associates (7 mi)", "Black House (1300 Riverpath Rd)", [[312, 588], [414, 434]]),
    leg("Black House (1300 Riverpath Rd)", "Hospital Parking Lot", [[582, 464], [608, 578]]),
    leg("Hospital Parking Lot", "AAAA Autos of the World", [[754, 608], [848, 522]]),
    leg("Hospital Parking Lot", "Lupine’s Riverbank Lair", [[724, 444], [998, 336], [1234, 240], [928, 174], [648, 224]]),
    leg("Lupine’s Riverbank Lair", "Skotos Strip (Rivermen Field)", [[624, 210]]),
    leg("Country Hill Real Estate", "AAAA Autos of the World", [[888, 496]]),
    leg("AAAA Autos of the World", "Port Saint Jude (116 Main · 15 mi)", [[1054, 334], [1162, 282]]),
    leg("AAAA Autos of the World", "Lakeshore Inn · Brompton Lake", [[984, 558], [1096, 688]]),
    leg("Port Saint Jude (116 Main · 15 mi)", "Black House (1300 Riverpath Rd)", [[1064, 310], [818, 354], [674, 336]]),
    leg("811 Walnut St. (The Finns)", "Garden of Happiness & All Sports", [[662, 686], [736, 650]]),
    leg("Garden of Happiness & All Sports", "County Courthouse & Jail", [[716, 558]]),
    leg("County Courthouse & Jail", "Thelma Naber’s House", [[554, 440], [504, 396]]),
    leg("Thelma Naber’s House", "Murrey & Associates (7 mi)", [[376, 558], [308, 678]]),
    leg("Black House (1300 Riverpath Rd)", "Garden of Happiness & All Sports", [[652, 432], [734, 538]]),
    leg("Garden of Happiness & All Sports", "Country Hill Real Estate", [[838, 588]]),
    leg("Medicine Man Hilton", "Black House (1300 Riverpath Rd)", [[674, 412], [612, 358]]),
    leg("Black House (1300 Riverpath Rd)", "Outdoor Shooting Range", [[448, 286], [368, 256]]),
    leg("Outdoor Shooting Range", "Garden of Happiness & All Sports", [[382, 344], [588, 496], [708, 576]]),
    leg("811 Walnut St. (The Finns)", "County Courthouse & Jail", [[584, 616]]),
    leg("Port Saint Jude (116 Main · 15 mi)", "Skotos Strip (Rivermen Field)", [[1232, 212], [948, 166], [816, 174]]),
    leg("Skotos Strip (Rivermen Field)", "Black House (1300 Riverpath Rd)", [[886, 194], [1166, 224], [1148, 294], [798, 348]]),
    leg("Black House (1300 Riverpath Rd)", "County Courthouse & Jail", [[592, 412]]),
    leg("Broad St. & Quist’s Jewelry", "Black House (1300 Riverpath Rd)", [[532, 436]]),
  ];

  const v = (id, place, label, locator, note, refs) => ({ id, place, label, locator, note, refs });

  return {
    id: "sorcerers-house-medicine-man",
    name: "Medicine Man & the River Valley",
    title, author, category, companion,
    preview: [0, 0, 1400, 960],
    brief,
    note: "Schematic town-and-valley survey of fictional Medicine Man (state deliberately unnamed per Tor Books 2010 canon), the river valley, the 960-acre Skotos Strip on the north bank between Greenwood and Old Willow, Port Saint Jude fifteen miles east across the Route 37 bridge, Martha Murrey’s office seven miles southwest, and the Brompton Lake woods road. All coordinates are schematic estimates grounded in textual mileage and street addresses.",
    sources: mmSources,
    geography: {
      chart: "land",
      survey: true,
      allEstimated: true,
      brief,
      climate: "none",
      symbolScale: 0.62,
      cartouche: [176, 84],
      compass: [1292, 92],
      scale: { label: "Schematic, 15 mi to Port Saint Jude" },
    },
    land: {
      coast: [],
      lakes: [bromptonLake],
      rivers: [mainRiver, bromptonCreek],
      hills,
      ridges,
      forests,
      deserts: [],
      marshes: [],
      roads,
      blocks: downtownBlocks,
    },
    places: {
      settlements: spots,
      titles: {
        "NORTH BANK · THE SKOTOS STRIP (960 ACRES)": { at: [686, 110], size: 12, kind: "region" },
        "DOWNTOWN MEDICINE MAN": { at: [648, 456], size: 12, kind: "polity" },
        "THE RIVER": { at: [978, 266], size: 11, kind: "river" },
        "BROMPTON LAKE": { at: [1302, 856], size: 11, kind: "sea" },
        "STATE ROUTE 37": { at: [1044, 150], size: 10.5, kind: "region" },
        "SOUTHWEST ROAD (7 MI)": { at: [186, 636], size: 10.5, kind: "region" },
      },
      details: {
        "Greenwood Rd": { at: [472, 212], minZoom: 1.5, offset: [-26, 0] },
        "Old Willow Rd": { at: [902, 216], minZoom: 1.5, offset: [28, 0] },
        "Route 37 Bridge": { at: [1236, 236], minZoom: 1.5, offset: [32, -8] },
        "Public Library & Post Office": { at: [677, 508], minZoom: 1.7, offset: [16, -12] },
        "Broad St. Pawnshop": { at: [524, 548], minZoom: 1.7, offset: [-16, 16] },
        "Medicine Man Diner": { at: [754, 626], minZoom: 1.7, offset: [20, 14] },
        "Later suburb of Riverscene": { at: [764, 216], minZoom: 1.6, offset: [0, 14] },
      },
      regions: {
        "Riverpath Road & Black House": [280, 286, 360, 184],
        "The Skotos Strip (North Bank)": [390, 96, 580, 186],
        "Downtown Medicine Man": [400, 444, 540, 314],
        "Southwest Road (Martha & Star)": [64, 634, 300, 260],
        "Brompton Lake & Woods Road": [930, 560, 434, 364],
        "Port Saint Jude & Route 37": [1080, 140, 296, 210],
      },
    },
    passages,
    books: [{
      title,
      sources: mmSources,
      limits: "The novel deliberately keeps Medicine Man’s U.S. state unnamed. Relative bearings, town street blocks, and river curvature are schematic; distances (0.5 mi Riverman Inn to Black House, 7 mi to Murrey & Associates, 15 mi to Port Saint Jude, 3 × 0.5 mi Skotos Strip) and exact addresses (15 & 1300 Riverpath, 271 Wilson, 811 Walnut, 116 Main) follow Tor Books (2010).",
      routes: [
        {
          name: "Arrival, Deed & First Errands",
          major: true,
          time: "Letters 1–5",
          refs: [0, 1, 2],
          stops: ["Riverman Inn (15 Riverpath Rd)", "Thelma Naber’s House", "Black House (1300 Riverpath Rd)", "Country Hill Real Estate", "Murrey & Associates (7 mi)", "Broad St. & Quist’s Jewelry", "Black House (1300 Riverpath Rd)"],
          note: "Paroled to Room 12 of the Riverman Inn, Bax walks half a mile to Black House, borrows tools from Thelma Naber, is sent by Doris to Martha Murrey seven miles out, and returns home after trying to appraise Ambrosius’s ring on Broad Street.",
          visits: [
            v("arr/inn", "Riverman Inn (15 Riverpath Rd)", "Room 12 after parole", "Letter 1, pp. 9–10", "Bax writes Shell from Mutazz’s cheap motel half a mile down Riverpath Road from Black House.", [0]),
            v("arr/thelma", "Thelma Naber’s House", "Borrowed hammer & mower", "Letter 2, p. 14", "Nearest neighbor on Riverpath Road; lends tools and phone long before Bax discovers she is Martha’s twin.", [1]),
            v("arr/house", "Black House (1300 Riverpath Rd)", "Broken side door", "Letter 2, pp. 12–16", "Bax camps inside the white-painted house and startles Emlyn into dropping the triannulus.", [1]),
            v("arr/countryhill", "Country Hill Real Estate", "Doris points to Martha", "Letter 2, p. 18", "Asking about the empty house, Bax meets Doris Griffin, who refers him to Murrey & Associates.", [1]),
            v("arr/martha", "Murrey & Associates (7 mi)", "Deed already in Bax’s name", "Letter 2, pp. 19–20", "Seven miles out of town, Martha Murrey produces the GEAS Inc. deed already naming Baxter Dunn.", [1]),
            v("arr/quist", "Broad St. & Quist’s Jewelry", "Brass, fire opal, sapphire", "Letters 5 & 7, pp. 31, 48", "Downtown on Broad Street, jeweler Dick Quist sees Ambrosius’s shifting gem change stones on each visit.", [2]),
            v("arr/return", "Black House (1300 Riverpath Rd)", "Back home to the attic", "Letter 5, pp. 34–38", "Returning along Riverpath Road with Ted’s wedding ring, Bax climbs to the attic and frees Winkle.", [2]),
          ],
        },
        {
          name: "Lakeshore Night A (L23·25·26)",
          major: true,
          time: "Letters 23, 25 & 26",
          refs: [7, 8, 9, 10],
          stops: ["Black House (1300 Riverpath Rd)", "271 Wilson St. (Trelawny)", "Kiki’s Woods Road", "Lakeshore Inn · Brompton Lake", "Ruinous Church & Cemetery", "Black House (1300 Riverpath Rd)"],
          note: "Driving antique limousine AQ1313 solo for the first time, Bax leaves Trelawny’s office for dinner with Doris at Brompton Lake, passes Kiki’s path, drops vanishing Mary King by a ruined church, and shoots an attacking werewolf.",
          visits: [
            v("lake/start", "Black House (1300 Riverpath Rd)", "AQ1313 takes the road", "Letter 22, p. 165", "Fresh from Joe’s shop, Bax steers the massive six-door limousine into town by himself.", [8]),
            v("lake/wilson", "271 Wilson St. (Trelawny)", "After George’s arrest", "Letters 22–23, pp. 167–175", "Leaving the chaotic will reading near Railway Road, Bax and Doris drive out toward Brompton Lake.", [8, 9]),
            v("lake/kiki", "Kiki’s Woods Road", "White horse & doppelganger", "Letter 23, pp. 182–186", "Along the narrowing country lane they meet a white horse, Kiki washing her shroud, and a phantom double of their own car.", [9]),
            v("lake/inn", "Lakeshore Inn · Brompton Lake", "Seafood & silver-bullet note", "Letters 5 & 23, pp. 36, 189–191", "At the lakefront resort Cathy Ruth reads Skotos’s unsigned bullet-box note while Dick Quist flees at Skotos’s name.", [2, 9]),
            v("lake/church", "Ruinous Church & Cemetery", "Mary King & wolf ambush", "Letters 25–26, pp. 199–203", "On the return drive hitchhiker Mary King vanishes opposite a ruined church before huge wolves ring the limousine.", [10]),
            v("lake/home", "Black House (1300 Riverpath Rd)", "Silver bullet survival", "Letter 26, p. 204", "Having killed a werewolf through the window with a silver bullet, Bax and Doris make it back to Riverpath Road.", [10]),
          ],
        },
        {
          name: "Will Reading & George’s Arrest",
          time: "Letters 22–30",
          refs: [7, 8, 11],
          stops: ["Black House (1300 Riverpath Rd)", "271 Wilson St. (Trelawny)", "County Courthouse & Jail", "Medicine Man Hilton", "Country Hill Real Estate"],
          note: "George crashes the six o’clock reading of Alexander Skotos’s will, strikes Officer Kate Finn, spends days in county jail, and posts bail via Ben Ramsey into the Medicine Man Hilton.",
          visits: [
            v("will/drive", "Black House (1300 Riverpath Rd)", "Summoned for six o’clock", "Letter 20, p. 150", "Jim Hardaway phones Bax to appear at Urban Trelawny’s office for Skotos’s will reading.", [7]),
            v("will/office", "271 Wilson St. (Trelawny)", "Three proofs & outburst", "Letter 22, pp. 167–171", "On the third floor near Railway Road, George bursts in confirming Bax’s twinship and punches Officer Kate Finn.", [8]),
            v("will/jail", "County Courthouse & Jail", "Booked & held for bail", "Letters 22–23, pp. 171–174", "Jailed downtown, George receives Bax’s letters while attorney Ben Ramsey arranges bail.", [8]),
            v("will/hilton", "Medicine Man Hilton", "Bailed & mistaken twin", "Letters 30 & 33, pp. 223, 238", "Ordered to remain in Medicine Man until trial, George stays at the Hilton where Orizia mistakes him for Bax.", [11]),
            v("will/agency", "Country Hill Real Estate", "Estate & Strip pressure", "Letters 12 & 20", "Country Hill tracks Bax’s newly confirmed inheritance of the three-million-dollar Skotos Strip.", [7]),
          ],
        },
        {
          name: "The Hound of Horror Trail",
          major: true,
          time: "Letters 11–18",
          refs: [4, 5, 6],
          stops: ["Star Paxton’s House", "Murrey & Associates (7 mi)", "Black House (1300 Riverpath Rd)", "Hospital Parking Lot", "Lupine’s Riverbank Lair", "Skotos Strip (Rivermen Field)"],
          note: "Werewolf Lupine stalks Medicine Man hunting grisly tributes for Emlyn—killing Star Paxton beside Martha’s house and a nurse outside the hospital before luring Bax and Doris onto the north bank.",
          visits: [
            v("hound/star", "Star Paxton’s House", "First victim next door", "Letter 11, pp. 81–84", "Torn apart beside Martha’s property; police question Bax during the severed-leg inquiry.", [4]),
            v("hound/martha", "Murrey & Associates (7 mi)", "Dinner beside the crime scene", "Letter 11, pp. 81–83", "Dining with Martha seven miles out, Bax hears sirens and meets Officer Kate Finn on the road.", [4]),
            v("hound/porch", "Black House (1300 Riverpath Rd)", "Severed leg on front steps", "Letter 11, p. 86", "Finding Star Paxton’s leg two steps before his door, Bax drops it down the wooded slope into the river.", [4]),
            v("hound/hosp", "Hospital Parking Lot", "Second victim · nurse’s head", "Letters 14 & 18, pp. 105, 122", "After a nurse is slain in the hospital lot, Old Nick fetches her head from Black House’s electrical box.", [5, 6]),
            v("hound/lair", "Lupine’s Riverbank Lair", "Leg summoned from the water", "Letter 18, pp. 129–132", "On the north bank below the Strip, werewolf Lupine calls the severed leg out of the river and impersonates Doris.", [6]),
            v("hound/strip", "Skotos Strip (Rivermen Field)", "Ted’s ghost in the oaks", "Letter 18, pp. 128–131", "Between Greenwood Road and Old Willow, Ted Griffin’s apparition warns Bax amid steep riverfront oaks.", [6]),
          ],
        },
        {
          name: "Port Saint Jude & Route 37 Loop",
          time: "Letters 9, 14 & 18–20",
          refs: [3, 5, 6, 7],
          stops: ["Black House (1300 Riverpath Rd)", "Country Hill Real Estate", "AAAA Autos of the World", "Port Saint Jude (116 Main · 15 mi)", "Skotos Strip (Rivermen Field)", "Black House (1300 Riverpath Rd)"],
          note: "Follows the exact river-crossing loop described by Doris in Letter 18: past Joe’s restoration shop east fifteen miles to Port Saint Jude’s coin dealer, across the bridge onto State Route 37, and back upriver to the Skotos Strip.",
          visits: [
            v("psj/house", "Black House (1300 Riverpath Rd)", "Attic gold coins & keys", "Letters 9 & 14, pp. 75, 108", "With three Greek gold coins from the escritoire and AQ1313 exposed in Bay 3, Bax prepares his estate tour.", [3, 5]),
            v("psj/ch", "Country Hill Real Estate", "Hardaway’s Strip briefing", "Letters 14 & 18, pp. 103, 125", "Hardaway briefs Doris on the 960-acre tract running between Greenwood Road and Old Willow.", [5, 6]),
            v("psj/aaaa", "AAAA Autos of the World", "Plate AQ1313 fitted", "Letters 17 & 20, pp. 117, 151", "Mechanic Joe restores the 6-door, 3-axle limousine and secures its new license plates.", [7]),
            v("psj/coin", "Port Saint Jude (116 Main · 15 mi)", "Coin shop & river bridge", "Letter 18, pp. 124–126", "Fifteen miles downriver Bax sells an ancient Greek coin at 116 Main before crossing the bridge onto Route 37.", [6]),
            v("psj/strip", "Skotos Strip (Rivermen Field)", "Greenwood to Old Willow", "Letter 18, pp. 126–133", "Turning left back upriver on State Route 37 reaches the steep oak-wooded Skotos Strip directly opposite Black House.", [6]),
            v("psj/back", "Black House (1300 Riverpath Rd)", "Return to the south bank", "Letter 18, p. 134", "Shaken by Lupine’s impersonation of Doris, they recross the river back to Riverpath Road.", [6]),
          ],
        },
        {
          name: "Bax Uncovers Zwart & GEAS Inc.",
          time: "Letters 26–34",
          refs: [10, 12],
          stops: ["811 Walnut St. (The Finns)", "Garden of Happiness & All Sports", "County Courthouse & Jail", "Thelma Naber’s House", "Murrey & Associates (7 mi)"],
          note: "Piecing together Biddy Finn’s black-powder memory, library corporate records, and ninety-year-old twin Thelma Naber forces Martha Murrey’s maternity confession.",
          visits: [
            v("inv/walnut", "811 Walnut St. (The Finns)", "Lunch with Kate & Biddy", "Letter 26, pp. 205–208", "Driven over by Cathy Ruth, Bax dines at the Finns’ bungalow where Biddy connects Black and Skotos.", [10]),
            v("inv/sports", "Garden of Happiness & All Sports", "Black powder purchase", "Letter 26, p. 208", "Biddy recalls spotting Zwart Black buying black powder at All Sports with a stylish brown-haired woman.", [10]),
            v("inv/library", "County Courthouse & Jail", "Public Library GEAS lookup", "Letter 34, pp. 242–244", "Nearby downtown records name GEAS Inc.’s officers: Martha Murrey CEO, Z. Black VP, and A. Skotos Sec/Treas.", [12]),
            v("inv/thelma", "Thelma Naber’s House", "Ninety-year-old Murray twin", "Letter 34, pp. 243–246", "Visiting next door, Bax learns Thelma Murray is Martha’s ninety-year-old identical twin still awaiting her.", [12]),
            v("inv/confess", "Murrey & Associates (7 mi)", "Martha owns maternity", "Letter 34, pp. 246–250", "Confronted at her house seven miles southwest, Martha confesses forty ageless years in faerie and mothering both twin pairs.", [12]),
          ],
        },
        {
          name: "Jake Jacobs Dinner & Hilton Alert",
          time: "Letters 28–31",
          refs: [11],
          stops: ["Black House (1300 Riverpath Rd)", "Garden of Happiness & All Sports", "Country Hill Real Estate", "Medicine Man Hilton", "Black House (1300 Riverpath Rd)"],
          note: "On Night B over Chinese food with Jake Jacobs, Bax hears Zwart Black’s name and Skotos’s V-forked walking stick—just before Winker phones that Cathy Ruth and Toby vanished inside Black House.",
          visits: [
            v("jake/leave", "Black House (1300 Riverpath Rd)", "Evening out with Doris", "Letter 28, p. 211", "Leaving Toby and Winker at the house, Bax heads downtown for dinner with Doris and Jake Jacobs.", [11]),
            v("jake/chinese", "Garden of Happiness & All Sports", "Zwart named & Toby calls", "Letter 28, pp. 213–219", "Jake reveals Black House’s impossible age and Skotos’s three-mourner funeral while Toby rings as footman.", [11]),
            v("jake/ch", "Country Hill Real Estate", "Office gossip & slips", "Letter 28, pp. 217–218", "Bax slips a folded note naming Martha as Skotos’s mysterious female mourner.", [11]),
            v("jake/hilton", "Medicine Man Hilton", "Orizia checks in", "Letters 29–30, pp. 221–224", "Medium Madame Orizia arrives at the Hilton where bailed George is staying down the hall.", [11]),
            v("jake/return", "Black House (1300 Riverpath Rd)", "Rush back to cellar raid", "Letters 28 & 31, pp. 220, 225", "Winker’s urgent call sends Bax and Doris racing home for the midnight cellar rescue of Cathy and Orizia.", [11]),
          ],
        },
        {
          name: "Duel Practice & Kate Finn’s Hire",
          time: "Letters 35–38",
          refs: [12],
          stops: ["Black House (1300 Riverpath Rd)", "Outdoor Shooting Range", "Garden of Happiness & All Sports", "811 Walnut St. (The Finns)", "County Courthouse & Jail"],
          note: "Preparing for George’s threatened duel, Bax practices at the north-bank shooting range with Hardaway, then obeys Manjushri’s counsel by hiring Officer Kate Finn—leading straight to George’s street re-arrest.",
          visits: [
            v("duel/pick", "Black House (1300 Riverpath Rd)", "Clearing pistol touchholes", "Letter 35, p. 251", "Following Shell’s advice, Bax cleans Skotos’s black-powder dueling pistols before heading to the range.", [12]),
            v("duel/range", "Outdoor Shooting Range", "Ten-yard live fire", "Letters 14 & 35, pp. 104, 252", "At the outdoor range where Hardaway once shot with Skotos, Bax tests loads and sights.", [5, 12]),
            v("duel/diner", "Garden of Happiness & All Sports", "Hiring Kate at Medicine Man Diner", "Letter 38, pp. 265–266", "Obeying Manjushri’s words to join forces with the woman George struck, Bax hires off-duty Officer Kate Finn downtown.", [12]),
            v("duel/finn", "811 Walnut St. (The Finns)", "Backing from Biddy’s household", "Letter 38, p. 266", "Kate joins Bax to search Black House’s forty shifting rooms and attic dormer view of Goldwurm’s Spire.", [12]),
            v("duel/arrest", "County Courthouse & Jail", "George re-arrested on street", "Letter 38, p. 270", "Spotting bail-jumper George near downtown, police arrest him again ahead of siege night.", [12]),
          ],
        },
        {
          name: "Siege Night & Trial Day",
          major: true,
          time: "Letters 41–44 & Compiler’s Note",
          refs: [6, 13],
          stops: ["Black House (1300 Riverpath Rd)", "Port Saint Jude (116 Main · 15 mi)", "Skotos Strip (Rivermen Field)", "Black House (1300 Riverpath Rd)", "County Courthouse & Jail"],
          note: "Martha drives Bax via the Port Saint Jude bridge onto the Skotos Strip for the climactic Rivermen battle; back at Black House Zwart unveils himself, and on Trial Day “George” pleads guilty downtown.",
          visits: [
            v("end/house", "Black House (1300 Riverpath Rd)", "Martha offers her car", "Letter 41, pp. 275–277", "Promising to help find Emlyn on the Strip, Martha drives Bax east toward the river crossing.", [13]),
            v("end/bridge", "Port Saint Jude (116 Main · 15 mi)", "Crossing to the north bank", "Letters 18 & 41, pp. 125, 277", "Crossing the river bridge onto State Route 37 brings them around to the wooded Skotos Strip.", [6, 13]),
            v("end/battle", "Skotos Strip (Rivermen Field)", "Rivermen & Lupine’s pelt", "Letter 41, pp. 278–284", "While Nicholas phones from the trunk, Bax strips Lupine’s wolfskin and invokes three eight-foot Rivermen across the future Riverscene tract.", [13]),
            v("end/zwart", "Black House (1300 Riverpath Rd)", "Zwart’s farewell & trunk sealed", "Letters 41–42, pp. 284–291", "Old Nick drops his disguise with his gold-headed crutch as Zwart Black and leaves for faerie with Martha.", [13]),
            v("end/trial", "County Courthouse & Jail", "30 days reading Dickens", "Letter 44, pp. 295–297", "Downtown on Trial Day, “George” receives thirty days reading Dickens and Mopsa the Fairy at the Public Library while Kate Finn forgives him.", [13]),
          ],
        },
        {
          name: "Doris Griffin’s Errands & Return",
          time: "Letters 2, 5, 18, 23, 40 & 42",
          refs: [1, 2, 6, 9, 13],
          stops: ["Country Hill Real Estate", "Black House (1300 Riverpath Rd)", "Lakeshore Inn · Brompton Lake", "Port Saint Jude (116 Main · 15 mi)", "Skotos Strip (Rivermen Field)", "Black House (1300 Riverpath Rd)"],
          note: "From her Country Hill desk Doris introduces Bax to Lakeshore Inn, drives him east to Port Saint Jude and the Skotos Strip, quits town after Black House unnerves her, and hurries back after Ted’s weeping ghost warns of siege night.",
          visits: [
            v("doris/desk", "Country Hill Real Estate", "First office referral", "Letters 2 & 5, pp. 18, 32", "Doris fields Bax’s inquiry on Black House and leaves a handwritten lunch invitation at his door.", [1, 2]),
            v("doris/visit", "Black House (1300 Riverpath Rd)", "Lunch note & cellar raid", "Letters 5 & 31, pp. 32, 225", "She becomes Bax’s lover and stands beside him through the midnight cellar rescue of Cathy and Orizia.", [2, 13]),
            v("doris/lake", "Lakeshore Inn · Brompton Lake", "Ted’s wedding band", "Letters 5 & 23, pp. 36, 189", "Over lunch at Brompton Lake, Doris slips late husband Ted’s gold wedding ring onto Bax’s finger.", [2, 9]),
            v("doris/psj", "Port Saint Jude (116 Main · 15 mi)", "Coin appraisal & bridge", "Letter 18, pp. 124–126", "Doris guides Bax fifteen miles east to sell a Greek gold coin before crossing the Route 37 bridge.", [6]),
            v("doris/strip", "Skotos Strip (Rivermen Field)", "False Doris in the car", "Letter 18, pp. 128–133", "Walking the oak bluffs opposite Black House, Doris waves frantically as Lupine impersonates her in her car.", [6]),
            v("doris/return", "Black House (1300 Riverpath Rd)", "Wet TAG handkerchief warning", "Letter 42, pp. 289–291", "After quitting for Minneapolis, Doris rushes back on Ted’s ghostly warning to help seal Nicholas in AQ1313’s trunk.", [13]),
          ],
        },
        {
          name: "Old Nick & Limousine AQ1313",
          time: "Letters 14, 17–20, 22 & 41–42",
          refs: [0, 5, 6, 7, 13],
          stops: ["Riverman Inn (15 Riverpath Rd)", "Black House (1300 Riverpath Rd)", "Hospital Parking Lot", "AAAA Autos of the World", "Lakeshore Inn · Brompton Lake", "Black House (1300 Riverpath Rd)"],
          note: "Posing first as a limping vagrant along Riverpath Road, Old Nick (Zwart Black) enters Black House as butler, fetches grim evidence from the hospital lot, oversees Joe’s overhaul of limousine AQ1313, and seals Nicholas in its rear trunk on siege night.",
          visits: [
            v("nick/road", "Riverman Inn (15 Riverpath Rd)", "Tramp along Riverpath", "Letters 1 & 17, pp. 9, 118", "Toby and a limping tramp appear on the quiet Riverpath corridor between the motel and Black House.", [0, 7]),
            v("nick/hired", "Black House (1300 Riverpath Rd)", "Butler hired & garage keys", "Letters 14, 17–20, pp. 108, 137", "Once Les Nilsen burns the garage padlocks exposing AQ1313, Bax hires Old Nick to fit the ground-floor suite.", [5, 7]),
            v("nick/hosp", "Hospital Parking Lot", "Nurse’s severed head", "Letter 18, p. 122", "After Lupine kills a nurse outside the hospital, Old Nick delivers the grim parcel found by the meter box.", [6]),
            v("nick/joe", "AAAA Autos of the World", "Three-axle overhaul", "Letters 17 & 20, pp. 117, 151", "Mechanic Joe tunes the vintage six-door, three-axle limousine and attaches plate AQ1313.", [7]),
            v("nick/roadtest", "Lakeshore Inn · Brompton Lake", "First solo night drive", "Letters 23 & 26, pp. 182, 203", "On Brompton Lake’s wooded lane the heavy armored limousine carries Bax and Doris safely through a wolf ambush.", [13]),
            v("nick/unmask", "Black House (1300 Riverpath Rd)", "Trunk locked & crutch lifted", "Letters 41–42, pp. 284–291", "Helping trap Nicholas back inside AQ1313’s trunk with Doris’s phone, Old Nick reveals himself as Zwart Black.", [13]),
          ],
        },
      ],
    }],
  };
}

// ============================================================================
// RUNNER
// ============================================================================
const SHEETS = [elevation, letters, timeline, genealogy, medicineMan];
const want = process.argv[2] || null;
let written = 0;
for (const make of SHEETS) {
  const sheet = make();
  if (want && path.basename(want) !== sheet.id) continue;
  const dir = want || path.resolve(__dirname, "../../data", sheet.id);
  const { bytes, limit } = writeSheet(dir, sheet);
  assert.ok(bytes < limit, sheet.id + " takes " + bytes + " of " + limit);
  if (sheet.id === "sorcerers-house") {
    for (const stale of ["sh-01.json", "levels.json"]) {
      const p = path.join(dir, stale);
      if (fs.existsSync(p)) fs.rmSync(p);
    }
  }
  written++;
  console.log(sheet.id, bytes, "of", limit);
}
if (want && !written) throw Error("No sheet is called " + want);
