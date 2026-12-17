// node tools/generators/stormlight.js [data/stormlight-...]
// The same passages drive selectable locations, a reading order and an event order.
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { tree, bands, regions } = require("../kit/tree");
const { writeSheet } = require("../kit/write");
const plates = require("../../data/plates/speculative.json");
const [kings, words, oath, rhythm, wind, lift, rysn] = [
  "The Way of Kings", "Words of Radiance", "Oathbringer", "Rhythm of War", "Wind and Truth", "Edgedancer", "Dawnshard",
];
const main = [kings, words, oath, rhythm, wind];
const sourcesFor = key => plates[key].sources.map(([, url]) => url);
const [prelude, szeth, editor] = sourcesFor("the-way-of-kings");
const [jasnah] = sourcesFor("words-of-radiance");
const [eshonai] = sourcesFor("oathbringer");
const [gavilar, , contest] = sourcesFor("wind-and-truth");
const navani = "https://www.hachette.co.uk/wp-content/uploads/2020/10/Rhythm-of-War-UK-Chapter-sampler.pdf";
const desk = "https://bingebooks.com/book/wind-and-truth";
const [azir, reread, yeddaw] = sourcesFor("edgedancer");
const field = "https://us.macmillan.com/books/9781250166548/edgedancer/";
const [caves, posture, account] = sourcesFor("dawnshard");
const limits = {
  [kings]: "The Prologue places the feast 4,500 years after the Prelude. Szeth gives no position for the missing statue. The continuity editor supplies the later shared day.",
  [words]: "The two beads belong to Jasnah’s experience in Shadesmar. The physical palace keeps its own inventory.",
  [oath]: "Eshonai supports the decision of the Five. Her vote alone cannot establish a seat on the council.",
  [rhythm]: "Navani proposes the upper ballroom. Her walk takes her to the study. The proposal alone establishes no visit upstairs to the ballroom.",
  [wind]: "The king’s appeal identifies his intended listener. Szeth’s account identifies the hand. Impersonation remains a reader theory. The later contest draws on excerpts and a guide.",
  [lift]: "The opening walk follows chapters 1–2. Chapter accounts supply the later route. The reread quotes Nale’s response and Lift’s care for the refugees. Only the start of her journey home appears.",
  [rysn]: "A guide supplies the submerged tunnel and names Thaylenah as the destination. The passages at PT168 and PT187 support Rysn’s posture and proposed account. No beach stop or arrival home is shown.",
};

const unique = a => [...new Set(a)];
function volume(id, title, books, sources) {
  const refs = urls => unique(urls.map(url => {
    if (!sources.includes(url)) throw Error("Missing source for " + id + " " + url);
    return sources.indexOf(url);
  }));
  function book(title, routes = []) {
    // A stop cites its own volume’s bibliography. The chronology and family
    // cards cite the common list, which can span multiple volumes.
    const used = unique(routes.flatMap(r => r.refs));
    const trim = e => ({ ...e, refs: e.refs.map(n => used.indexOf(n)) });
    return {
      title, limits: limits[title], sources: used.length ? used.map(n => sources[n]) : sources,
      routes: routes.map(r => ({ ...trim(r), ...(r.visits && { visits: r.visits.map(trim) }) })),
    };
  }
  const sheet = (suffix, name, note, geography, other = {}, routes = {}) => ({
    id: id + suffix, name, title, author: "Brandon Sanderson", category: "Science fiction", companion: "stormlight",
    layout: "dense", preview: [0, 0, 1400, 960], note, geography, sources, ...other,
    books: books.map(title => book(title, routes[title])),
  });
  return { id, books, refs, sheet };
}
const palace = volume("stormlight", "The Stormlight Archive", main, [prelude, szeth, jasnah, eshonai, navani, desk, gavilar, editor, contest]);
const streets = volume("stormlight-edgedancer", lift, [lift], [field, azir, yeddaw, reread]);
const cavern = volume("stormlight-dawnshard", rysn, [rysn], [caves, posture, account]);

// Ordinal positions are local to each section. In the feast, separate accounts
// advance independently up to the one explicitly shared moment in the yard.
const moments = [];
function passage(set, title, source) {
  return (id, name, section, rank, track, locator, note, kind = "milestone", urls = [source], role = "main") => {
    const event = {
      id, name, segment: section, t: rank, track, locator: title + " · " + locator, note, kind,
      books: [title], refs: set.refs(urls), narrativeRole: role,
    };
    moments.push(event);
    return event;
  };
}
const k = passage(palace, kings, szeth);
k("kalak", "Kalak hesitates", "ring", 1, "blades", "Prelude · after the battle",
  "Kalak picks his way across the battlefield. He wonders whether he can endure going back. He has yet to decide.", "milestone", [prelude]);
k("seven", "Seven Blades", "ring", 2, "blades", "Prelude · meeting place",
  "Seven Blades already stand in the stone. Jezrien tells Kalak that only Taln died in this battle.", "discovery", [prelude]);
k("taln", "Taln’s Blade is absent", "ring", 3, "blades", "Prelude · final paragraph",
  "Jezrien and Kalak leave their own Blades with the seven and separate. The nine belong to the survivors.", "divergence", [prelude]);
k("drums", "Szeth passes Dalinar", "feast", 2, "szeth", "Prologue · feast hall",
  "Szeth steps around the king’s drunken brother and skirts the room, passing the drummers on his way out.");
k("shalash", "Shalash is missing", "feast", 4, "szeth", "Prologue · Heralds",
  "Szeth counts nine statues. He can name the missing Herald, Shalash, without giving her a position in the group.", "discovery");
k("balcony", "The balcony falls", "feast", 7, "szeth", "Prologue · fall",
  "The balcony collapses under Gavilar. Szeth goes down to the fallen king.", "battle");
k("hand", "Szeth takes the sphere", "feast", 9, "szeth", "Prologue · after the fall",
  "The hand belongs to Szeth. He also records words for Dalinar. Only Gavilar’s later account reveals whom he asks for help.", "convergence");
k("hunt", "Dalinar hunts", "later", 1, "szeth", "Chapter 12 · hunt",
  "The continuity editor aligns Dalinar’s hunt with Kaladin’s recovery in chapter 40. Fifty days of Kaladin’s strand precede the opening of Dalinar’s.", "milestone", [editor]);
k("recovery", "Kaladin recovers", "later", 1, "blades", "Chapter 40 · after the storm",
  "The editor places the recovery on the day of the hunt. A discrepancy of one or two days elsewhere leaves the campaign calendar open.", "milestone", [editor]);
const j = passage(palace, words, jasnah);
j("doors", "A wayward shadow", "feast", 1, "jasnah", "Prologue · feast doors",
  "Leaving for an appointment, Jasnah notices that her shadow points toward a lamp.");
j("shadow", "A sea of beads", "feast", 2, "jasnah", "Prologue · palace corridor",
  "The palace seems to break apart around Jasnah. She finds herself sinking in a sea of glass beads.", "discovery");
j("floor", "A roofless hallway", "feast", 4, "jasnah", "Prologue · first bead",
  "Jasnah uses the palace bead to build just enough of a hallway to hold her above the surface.");
j("image", "Talenelat’Elin", "feast", 6, "jasnah", "Prologue · second bead",
  "A second bead shapes a likeness of Talenelat’Elin. Szeth’s missing Shalash is a different Herald in a different realm.", "revelation", [jasnah, szeth]);
j("back", "Back in the palace", "feast", 8, "jasnah", "Prologue · the beads fade",
  "Jasnah finds herself in the palace corridor again. The statue she made belonged to the sea of beads.");
const o = passage(palace, oath, eshonai);
o("dock", "Drums for the feast", "feast", 1, "eshonai", "Prologue · western dock",
  "Eshonai helps unload drums at the western side of the palace. She goes exploring before she is due to play upstairs.");
o("gods", "The old gods", "feast", 3, "eshonai", "Prologue · private audience",
  "Through an open door Eshonai spots Gavilar. He dismisses the other Alethi and proposes bringing back the old gods to unite his people against a common threat.", "revelation");
o("tears", "Tears at the drums", "feast", 8, "eshonai", "Prologue · feast",
  "At the drums she already knows what the Five have decided. She remembers her report and vote as she plays and weeps.");
o("report", "News to the Five", "feast", 4, "eshonai", "Prologue · report",
  "She brings the proposal to the Five. This is the report that prompts their debate.", "milestone", [eshonai], "flashback");
o("vote", "A vote for freedom", "feast", 6, "eshonai", "Prologue · remembered vote",
  "The Five decide that Gavilar must die. Eshonai voted with them to preserve her people’s freedom.", "milestone", [eshonai], "flashback");
const n = passage(palace, rhythm, navani);
n("plan", "Drums upstairs?", "feast", 1, "navani", "Prologue · To Pretend, p. 19",
  "Navani proposes putting the drums and the king’s table in the upper ballroom while she arranges the feast.");
n("voices", "Voices at a turn", "feast", 3, "navani", "Prologue · pp. 23–24",
  "Following the voices along the short hallway, Navani sees the door to her own study standing ajar.");
n("meeting", "Three men inside", "feast", 5, "navani", "Prologue · p. 24",
  "Gavilar and two men meet in the study. Spheres on the table seem to draw light into themselves.", "discovery");
n("closed", "An unanswered question", "feast", 7, "navani", "Prologue · pp. 25–26",
  "Navani asks who the men are and what the spheres mean. Her husband tells her to go back to the feast.");
const g = passage(palace, wind, gavilar);
g("vision", "A vision of the ring", "feast", 1, "gavilar", "Prologue · vision",
  "The king seeks words to make him a Herald. The old ring of Blades appears to him in a vision on the night of the treaty.", "revelation", [desk], "vision");
g("table", "Beside his brother", "feast", 3, "gavilar", "Prologue · desk",
  "Gavilar goes to the desk, leans toward Dalinar and brings up Evi.", "milestone", [desk]);
g("door", "To the door", "feast", 5, "gavilar", "Prologue · Dalinar leaves",
  "Gavilar helps his brother up and leads him to the door. He then orders a guard to make sure Dalinar gets a drink.", "milestone", [desk]);
g("appeal", "Gavilar’s appeal", "feast", 9, "gavilar", "Prologue · dying king",
  "Gavilar holds the sphere out and asks the Stormfather for help. A hand takes it. The Stormfather refuses. This is the exchange Szeth described.", "convergence", [gavilar, szeth]);
g("honor", "Dalinar addresses Honor", "later", 3, "gavilar", "Chapter 139 · contest",
  "In the passage quoted by the chapter guide, Dalinar addresses Honor.", "milestone", [contest]);
g("release", "Oaths renounced", "later", 5, "gavilar", "Chapters 142–143",
  "The quoted passages show Dalinar renouncing his oaths.", "divergence", [contest]);
g("retribution", "Retribution", "later", 7, "gavilar", "Chapters 139–144 · after the contest",
  "The guide names Taravangian as the new holder of Honor and Odium together. The combined power is called Retribution.", "convergence", [contest]);

const l = passage(streets, lift, yeddaw);
l("leave", "After Darkness", "road", 1, "lift", "Departure · Azimir", "The journey account puts Lift and Wyndle on the road from Azimir in pursuit of Darkness.", "milestone", [azir]);
l("trees", "A last look north", "road", 2, "lift", "Chapter 1 · northern Tashikk", "On a cut path through trees with tangled branches, Lift looks back north toward Azir and says goodbye.", "milestone", [field]);
l("trenches", "A city below ground", "road", 3, "lift", "Chapter 2 · hilltop", "From above, Lift sees trenches spiralling loosely toward a mound, with fields between them.", "discovery", [field]);
l("guard", "Pancakes", "road", 4, "lift", "Approach · Yeddaw guards", "Lift tells Wyndle she came for pancakes. The pursuit of Darkness gives her a second reason to draw attention at the checkpoint.", "milestone", [azir, field]);
l("children", "A meal with the Stump", "house", 1, "stump", "Orphanage · first visit", "The search for food brings Lift to the orphanage. The children’s recoveries will matter when she tries to identify the healer.", "milestone", [azir]);
l("mik", "Mik is well", "house", 2, "stump", "Chapter 17 · pancakes", "Lift returns and sees Mik apparently healed. She cannot remember healing him herself.", "discovery");
l("alley", "Who healed him?", "house", 3, "lift", "Chapter 18 · alley", "Outside, Lift realizes that the Stump has been healing the children. She runs back to the orphanage.", "revelation");
l("chase", "The broken door", "house", 4, "nale", "Chapter 19 · chase", "Lift enters through the damaged door. She leads Darkness through the house. He wounds the Stump.");
l("roof", "Darkness on the roof", "house", 5, "nale", "Chapter 19 · roof", "Lift draws Darkness, also called Nale, onto the roof. As the Everstorm breaks, he confronts his failure. The quoted dialogue shows his distress.", "convergence", [yeddaw, reread]);
l("heal", "Lift heals the Stump", "house", 6, "lift", "Chapter 19 · after Nale leaves", "Lift hurries down from the roof to heal the wounded Stump.");
l("recognition", "The Stump understands", "roadback", 1, "stump", "Chapter 20 · Mik’s mother", "The Stump realizes that she healed Mik. Lift helps her recognize her spren.", "revelation");
l("refugees", "Care at the city gate", "roadback", 2, "lift", "Chapter 20 · city entrance", "Setting out for Azir, Lift spends her remaining Stormlight healing refugees. The children recovered before this.", "milestone", [reread, yeddaw]);

const d = passage(cavern, rysn, caves);
d("ship", "Over the side", "swim", 1, "pair", "Chapter 16 · Wandersail", "The chapter account takes Cord and Rysn into the water directly from the ship off Akinah.");
d("tunnel", "Underwater tunnel", "swim", 2, "pair", "Chapter 16 · submerged approach", "The guide describes their passage through a submerged tunnel. The later account mentions swimming down with Cord.", "milestone", [caves, account]);
d("room", "A sun in fragments", "swim", 3, "power", "Chapter 16 · chamber", "The pair surface in a cavern. Another tunnel leads to a chamber with Shardplate, Soulcasters and a mural of a sun breaking into four parts, each in four pieces.", "discovery");
d("transfer", "The Dawnshard passes", "wall", 1, "power", "Chapters 16–19 · mural", "The guide describes the Dawnshard passing from the mural to Rysn. The transfer precedes the bargain.", "revelation");
d("trade", "Ready to negotiate", "wall", 2, "pair", "Ebook PT168 · mural", "Rysn props herself against the mural to negotiate with the Sleepless. Her later proposal at PT187 can mention this swim with Cord while keeping the transfer secret.", "milestone", [posture, account]);
d("plan", "Nikli’s earlier plan", "wall", 3, "tell", "Negotiations · Nikli’s explanation", "Nikli describes a discarded plan to send the crew away with misleading evidence about the island. This is when he explains it.");
d("terms", "Two conditions", "wall", 4, "power", "Negotiations · agreement", "Rysn accepts limits on disclosing the Dawnshard and on becoming a Radiant.", "milestone");
d("story", "The swim can be told", "tell", 1, "tell", "Ebook PT187 · proposed account", "Rysn considers describing the swim with Cord while keeping the transfer secret. She is weighing what to tell others about the same descent.", "revelation", [account]);
d("depart", "Wandersail departs", "tell", 2, "pair", "Epilogue · departure", "Rysn is aboard as the ship sets out. The chapter guide identifies Thaylenah as its destination. Arrival lies beyond the scene.", "milestone");
const find = (s, id) => moments.find(e => s.books.includes(e.books[0]) && e.id === id);
const step = (from, to, via, mode = "land") => ({ from, to, via, directed: true, mode });
const cut = (from, to, reason) => ({ from, to, directed: true, break: reason });
const pin = (x, y, dy = 26, dx = 0, major = false) => ({ at: [x, y], offset: [dx, dy], major });
const label = (x, y, size = 16, kind = "chamber") => ({ at: [x, y], size, kind });
function route(set, id, name, note, stops) {
  const visits = stops.map(([place, key]) => {
    const { name: label, note, locator, refs } = find(set, key);
    return { id: id + "/" + key, place, label, note, locator, refs,
      links: [{ label, hash: "#" + set.id + "-timeline?event=" + key }] };
  });
  return { name, note, stops: visits.map(v => v.place), visits, refs: unique(visits.flatMap(v => v.refs)) };
}

const stone = "#b39778", gold = "#e4b957", paper = "#f7e8bf", ink = "#364654", copper = "#9b4b33", green = "#2c7370";
const block = (x, y, w, h, tint, hatch) => K.shape(K.box(x, y, w, h), "interior", tint, hatch);
const circle = (x, y, r, tint, kind = "glass") => K.shape(K.ring(x, y, r), kind, tint);
const drum = (x, y, w) => K.group(block(x - w / 2, y - w, w, w, copper, "diagonal"),
  K.shape(K.ring(x, y - w, w / 2, w / 7), "interior", paper), K.line([[x - w / 2, y - 4], [x + w / 2, y - 4]], 2));
function palaceView() {
  const floor = 525, rooms = 310, below = 797, scale = 3.6;
  const person = (x, y, pose, tint, flip, dress) => F.person(x, y, { pose, scale, tint, flip, dress });
  // Compare three rooms across the upper register. Only the western dock
  // and feast have an asserted vertical relationship within the palace.
  const room = (x, w, y, h = 150) => K.group(
    block(x - 8, y - h - 8, w + 16, h + 24, stone, "brick"),
    K.arch(x, y - h, w, h, { style: "vault", tint: paper }),
    K.column(x, y - h * .61, 15, h * .61), K.column(x + w, y - h * .61, 15, h * .61));
  const upper = [
    room(58, 375, rooms), block(95, rooms - 7, 260, 7, "#ab3b37"),
    F.shelf(375, rooms, { w: 19, rows: 3, h: 24, scale }), F.table(231, rooms, { scale, w: 30 }),
    person(144, rooms, "stand", green), person(301, rooms, "point", copper, true),
    room(461, 452, rooms, 133), F.table(600, rooms, { scale, w: 32 }), K.door(815, rooms - 85, 51, 85),
    person(697, rooms, "walk", copper), person(748, rooms, "walk", ink),
    room(943, 395, rooms), K.window(1243, 213, 53, 78),
    K.door(989, rooms - 90, 47, 90, { open: true }), person(972, rooms, "stand", green, false, "gown"),
    person(1072, rooms, "stand", copper), person(1184, rooms, "stand", ink, true),
    person(1220, rooms, "stand", green, true), F.table(1127, rooms, { scale, w: 18 }),
    K.times(4, i => circle(1106 + 13 * i, rooms - 33, 4, "#664a70")),
  ];
  // A solid gallery above a bead-built likeness. The nine silhouettes have
  // no assigned order. There is deliberately no tenth pedestal.
  const statue = (x, y, w, tint) => K.group(
    block(x - w, y - w * .58, 2 * w, w * .58, tint),
    K.shape([[x - .82 * w, y - .58 * w], [x - .43 * w, y - 3 * w], [x - .7 * w, y - 3.6 * w],
      [x, y - 3.9 * w], [x + .7 * w, y - 3.6 * w], [x + .43 * w, y - 3 * w],
      [x + .82 * w, y - .58 * w]], "masonry", tint), circle(x, y - 4.19 * w, .38 * w, tint, "masonry"));
  const hall = [
    room(58, 343, floor, 172), F.table(155, floor, { scale, w: 33, laid: true }),
    person(245, floor, "strike", green), drum(275, floor, 33), drum(316, floor, 33),
    person(137, floor, "sit", ink),
    block(411, 349, 589, 193, "#85786a", "brick"),
    K.times(9, i => {
      const x = 458 + 62 * i;
      return [K.arch(x - 29, 363, 58, floor - 363, { style: "pointed", tint: ink }),
        K.window(x - 8, 387, 16, 26, { tint: gold, bars: false }), statue(x, floor, 21, "#d9cba9")];
    }),
    room(1013, 180, floor, 172), person(1080, floor, "walk", "#6d4671", false, "gown"),
    K.shape([[1080, floor], [1092, floor - 4], [1160, floor - 16], [1175, floor - 8]], "roof", ink),
    block(1201, floor, 128, 14, "#8d7460"), K.line([[1204, floor - 32], [1326, floor - 32]], 3),
    K.times(7, i => K.line([[1205 + 20 * i, floor - 32], [1205 + 20 * i, floor]], 3)),
  ];
  const pools = [
    block(415, 634, 585, 225, ink), K.times(3, j => K.times(31, i => circle(430 + 18.5 * i, 844 - 16 * j, 7.6, j % 2 ? "#629696" : "#c8dace"))),
    K.times(25, i => circle(490 + i * 18, below, 8, gold)), K.times(6, i => circle(490, below - 17 * (i + 1), 8, gold)),
    K.times(6, i => circle(922, below - 17 * (i + 1), 8, gold)), person(628, below - 8, "kneel", "#985d78", false, "gown"),
    statue(795, below - 8, 30, "#8db8ba"), K.times(6, i => circle(795, below - 38 - i * 13, 6, "#d6eadc")),
  ];
  const base = [
    room(58, 343, below, 176), drum(157, below, 33), drum(207, below, 33), drum(259, below, 33),
    person(113, below, "reach", green), person(304, below, "reach", ink, true),
    block(1019, below, 318, 19, stone, "brick"), person(1206, below, "kneel", paper, true),
    person(1092, below, "lie", copper), circle(1178, below - 21, 5, "#443459"),
    K.times(4, i => K.place(block(-14, -5, 28, 10, stone), 1272 + 13 * i, 590 + 41 * i, { turn: i * 27 + 13 })),
  ];
  const scene = K.group(block(0, 0, 1400, 960, "#cfc2a9"), K.skyline(0, 179, 1400, { low: 36, high: 100, tint: "#b3997a", step: [25, 50] }),
    upper, hall, pools, base);
  const places = {
    settlements: {
      "Private audience": pin(248, rooms - 10, 39), "Desk": pin(601, rooms - 10, 39), "Door": pin(840, rooms - 10, 39),
      "Hallway turn": pin(961, rooms - 10, 39), "Navani’s study": pin(1145, rooms - 10, 39, 0, true),
      "Feast hall": pin(235, floor - 10, 45), "Nine statues": pin(707, floor - 10, 45, 0, true),
      "Corridor": pin(1082, floor - 10, 45), "Balcony": pin(1258, floor - 10, 45),
      "West dock": pin(212, below - 10, 50), "Roofless hall": pin(600, below - 12, 100),
      "Courtyard": pin(1174, below - 5, 45, 0, true),
    },
    titles: {
      "Eshonai hears Gavilar’s plan": label(246, 119, 18), "Navani finds three men": label(1148, 119, 18),
      "Shalash is missing": label(707, 596, 21), "Shadesmar": label(707, 660, 17),
      "Talenelat’Elin in beads": label(811, 886, 13), "A proposal for the upper ballroom": label(239, 879, 15),
      "Drums and the king’s table": label(239, 906, 17), "Szeth takes the sphere": label(1185, 879, 15),
      "The Stormfather refuses": label(1185, 906, 16),
    },
    details: { "The red rug": { at: [195, 307], minZoom: 1.9 }, "Spheres on the table": { at: [1128, 266], minZoom: 2.2 } },
  };
  const passages = [
    step("Feast hall", "Nine statues", [[377, 515], [416, 515]]),
    cut("Nine statues", "Balcony", "The Way of Kings skips here from Szeth’s count to the end of the fight."),
    step("Balcony", "Courtyard", [[1341, 556], [1341, 740]], "air"),
    step("Feast hall", "Corridor", [[404, 515], [993, 515]]),
    cut("Corridor", "Roofless hall", "Words of Radiance changes realms. The sea of beads has no physical floor in the palace."),
    cut("Roofless hall", "Corridor", "The beads fade and Jasnah finds herself back in the palace corridor."),
    step("West dock", "Private audience", [[43, 787], [43, 300]]),
    cut("Private audience", "Feast hall", "Eshonai reports to the Five and votes before drumming. Their exact meeting place is left open."),
    step("Hallway turn", "Navani’s study", [[1012, 300]]),
    step("Desk", "Door", [[715, 300]]),
    cut("Door", "Courtyard", "Wind and Truth returns to Gavilar after the fall, with intervening scenes omitted here."),
  ];
  return palace.sheet("", "The treaty night",
    "Five prologues open different rooms of Kholinar. Read each walk separately. The western dock lies below the feast. The rest of the rooms, costumes and distances are freely arranged, with several moments side by side. The nine statues have no assigned order. Shadesmar sits below the gallery for comparison. Navani’s ballroom is a proposal.",
    { chart: "elevation", allEstimated: true, horizon: 958, cartouche: [700, 75], scale: { label: "Kholinar · five prologues" } },
    { scene, places, passages }, {
      [kings]: [route(palace, "szeth", "Szeth", "Prologue · He passes the drums and counts the statues. After the fight he reaches Gavilar below the balcony.", [["Feast hall", "drums"], ["Nine statues", "shalash"], ["Balcony", "balcony"], ["Courtyard", "hand"]])],
      [words]: [route(palace, "jasnah", "Jasnah", "Prologue · The palace bead gives Jasnah a floor. A second bead raises Talenelat’Elin. Shalash is still missing in the palace.", [["Feast hall", "doors"], ["Corridor", "shadow"], ["Roofless hall", "floor"], ["Corridor", "back"]])],
      [oath]: [route(palace, "eshonai", "Eshonai", "Prologue · From unloading the drums to playing them, Eshonai learns of the king’s plans and joins the vote for his death.", [["West dock", "dock"], ["Private audience", "gods"], ["Feast hall", "tears"]])],
      [rhythm]: [route(palace, "navani", "Navani", "Prologue · Navani can arrange the feast. Inside her own study, her husband keeps his purpose from her.", [["Hallway turn", "voices"], ["Navani’s study", "meeting"]])],
      [wind]: [route(palace, "gavilar", "Gavilar", "Prologue · The king takes Dalinar to the door. Later, dying, he appeals to the Stormfather as Szeth takes the sphere.", [["Desk", "table"], ["Door", "door"], ["Courtyard", "appeal"]])],
    });
}

function generate(sheets) {
  const out = process.argv[2];
  for (const sheet of sheets) {
    if (out && path.basename(out) !== sheet.id) continue;
    const { spec, bytes, limit } = writeSheet(out || path.join(__dirname, "../../data", sheet.id), sheet);
    console.log(path.basename(path.dirname(spec)), bytes, "/", limit);
  }
}

function timeline(set, name, calendar, basis, uncertainty, rows, sections, joins, tours) {
  const tracks = rows.map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" }));
  let offset = 0;
  const eras = sections.map(([id, label, dates, count, weight], i) => {
    const t0 = offset;
    offset += count + 1;
    return { id, segment: id, label, dates, t0, t1: offset };
  });
  const segments = eras.map(({ id, t0, t1 }, i) => ({ id, t0, t1, weight: sections[i][4], mode: "linear", breakAfter: set === palace && i < 2 }));
  const events = moments.filter(e => set.books.includes(e.books[0])).map((e, i) => {
    const era = eras.find(b => b.id === e.segment);
    const t = era.t0 + e.t;
    return { ...e, t, era: era.id, date: era.dates, readingOrder: i + 1, major: true,
      certainty: e.refs.some(r => set === palace ? r >= 7 : set === cavern ? r === 0 : r > 0) ? "inferred" : "canonical" };
  });
  const links = joins.map(([from, to, kind, label, note]) => {
    const p = find(set, from), q = find(set, to);
    return { from, to, kind, label, shortLabel: label, note, books: unique([...p.books, ...q.books]),
      refs: unique([...p.refs, ...q.refs]), locator: p.locator + " · " + q.locator,
      certainty: ["hunt", "alley", "transfer", "tunnel", "mik"].includes(from) ? "inferred" : "canonical" };
  });
  const routes = Object.fromEntries(set.books.map((book, i) => {
    const [name, note] = tours[i], eventsForBook = events.filter(e => e.books.includes(book));
    return [book, [{ name, note, stops: eventsForBook.map(e => e.name), refs: unique(eventsForBook.flatMap(e => e.refs)) }]];
  }));
  const chart = {
    chart: "timeline", archetype: "chronicle", cartouche: [285, 37], calendar,
    scale: { unit: "scene", xLeft: 165, xRight: 1362, breakGap: 18, segments },
    axis: { ticks: eras.map(({ t0, t1, segment, dates }) => ({ t: (t0 + t1) / 2, segment, major: true, label: dates })) },
    eras, tracks, events, links,
    annotations: notesFor(set),
    chronology: { basis, uncertainty, refs: unique(events.flatMap(e => e.refs)) },
    dynamic: { defaultProjection: "story", projections: ["story", "reading"], timeUnit: "Passage", playheadLabel: "Scene", bookOrder: set.books },
  };
  return set.sheet("-timeline", name, basis + " " + uncertainty, chart, { places: { regions: { [name]: [24, 32, 1352, 900] } } }, routes);
}
function notesFor(set) {
  const note = (x, y, width, title, text) => ({ at: [x, y], width, title, text });
  if (set === streets) return [
    note(222, 474, 290, "The first visit", "Food draws Lift to the orphanage. The children recover there before she understands what the Stump can do."),
    note(249, 754, 416, "The man Lift seeks", "The pursuit begins in Azimir. Darkness and Nale are names for the man she faces on the roof in chapter 19."),
    note(1113, 643, 222, "Two healers", "The Stump healed Mik. Lift tends the wounded Stump and then the refugees."),
    note(1076, 837, 256, "Where the road stops", "Chapter 20 ends the account as Lift leaves. Her arrival in Azir lies beyond it."),
  ];
  if (set === cavern) return [
    note(204, 481, 172, "One descent", "The guide takes Cord and Rysn from the ship into a tunnel. No prior beach landing for them appears here."),
    note(880, 205, 292, "A trader’s posture", "At PT168 Rysn props herself against the mural. The guide puts the transfer before this negotiation."),
    note(1096, 536, 232, "The secret", "The agreement limits disclosure of what passed to Rysn and prevents her from becoming a Radiant."),
    note(238, 756, 432, "What the crew can hear", "At PT187 Rysn considers telling them about the swim. Follow the dotted curve back to her descent with Cord."),
    note(1154, 877, 183, "A proposal", "Her words recall the swim. The tunnel’s course comes from a guide."),
  ];
  return [
    note(533, 184, 372, "An image of an earlier age", "Gavilar sees the abandoned Blades on the night of the feast. What he sees belongs to the Prelude. Only the scene below belongs to his own time."),
    note(1090, 586, 242, "Room for doubt", "The two accounts agree on a hand taking the sphere. The king’s appeal gives no proof of an impostor."),
    note(179, 702, 180, "Beneath the drums", "Use reading order to hear Eshonai recall her vote. In the events themselves, the vote comes first."),
    note(1090, 810, 242, "No common minute", "Jasnah and Szeth see different Heralds. Each account gives its own sequence within the night."),
  ];
}
function treatyTime() {
  return timeline(palace, "Five returns to one night", "The Prelude, treaty night and two later echoes",
    "The Way of Kings gives the gap of 4,500 years. Across the feast, follow each account in local sequence. The first and fifth prologues meet at the sphere. Switch to reading order to see them separate.",
    "Spacing within the night gives each account room to unfold. Only the courtyard exchange joins the two accounts here. The continuity editor pairs chapters 12 and 40 on one day, with one or two days unresolved elsewhere. The contest comes much later.",
    [["blades", "The Blades", "Then Kaladin", "#94671f"], ["szeth", "Szeth", "Then Dalinar", copper],
      ["gavilar", "Gavilar", "Then the contest", "#653b71"], ["navani", "Navani", "Who may know?", green],
      ["eshonai", "Eshonai", "A council vote", "#995132"], ["jasnah", "Jasnah", "Two beads", "#3d5d88"]],
    [["ring", "The stone ring", "Prelude", 3, 2.1], ["feast", "Kholinar", "4,500 years later", 9, 6.3], ["later", "After the feast", "Campaign to contest", 7, 3.2]],
    [["taln", "drums", "time-jump", "4,500 years", "The Prologue heading dates the leap from the abandoned Blades to the feast."],
      ["hand", "appeal", "convergence", "One sphere", "The first account supplies the hand and the fifth supplies the listener. Only one sphere changes hands here."],
      ["hunt", "recovery", "convergence", "One day", "The continuity editor places the hunt and the recovery on one day. The men do not meet in these scenes."],
      ["gods", "vote", "causal", "A common enemy", "The threat of the old gods leads to the vote for the king’s death."],
      ["vote", "tears", "causal", "Already decided", "Eshonai joins the drummers knowing what the Five have decided."],
      ["meeting", "closed", "causal", "Questions", "Navani asks about the visitors and their spheres."],
      ["shadow", "floor", "causal", "A foothold", "Sinking among the beads, Jasnah shapes a floor to support her."]],
    [["Szeth’s account", "Prelude to chapter 40 · The ring, the palace and a single day shared by two chapters."],
      ["Jasnah’s account", "Prologue · A disturbing shadow precedes the two manifestations."],
      ["Eshonai’s account", "Prologue · The drums draw her memory back to the vote."],
      ["Navani’s account", "Prologue · The arrangements she proposes contrast with the meeting she discovers."],
      ["Gavilar’s account", "Prologue and contest · The king seeks lasting power. Dalinar later renounces his oaths."]]);
}
function liftTime() {
  return timeline(streets, "Who healed Mik?", "An unexplained recovery and two healers",
    "The opening chapters take Lift through northern Tashikk to Yeddaw. The later chapter accounts separate seeing Mik well, recognizing the Stump’s work and healing the refugees.",
    "The chapter 19 confrontation gives no clock for the Everstorm. Horizontal positions follow scenes. The chapter 20 return ends at the city entrance.",
    [["lift", "Lift", "Pursuit and care", green], ["stump", "The Stump", "Mik’s recovery", copper], ["nale", "Darkness", "Nale", "#674677"]],
    [["road", "An appetite", "The approach", 4, 3.4], ["house", "The orphanage", "Through chapter 19", 6, 5.5], ["roadback", "A way home", "Chapter 20", 2, 2.5]],
    [["mik", "recognition", "causal", "Mik’s recovery", "Mik’s recovery gives the Stump a reason to reconsider what she has done."],
      ["mik", "alley", "causal", "A clue", "Mik is already well when Lift sees him. Only later does she identify the Stump as the healer."],
      ["alley", "chase", "causal", "Back inside", "Realizing who the healer is, Lift runs back to the orphanage."],
      ["roof", "heal", "causal", "Nale leaves", "Nale departs while Lift returns to tend the Stump."]],
    [["Lift and the Stump", "Chapters 1–20 · Follow the change from pursuit to protection and the delay between two recognitions."]]);
}
function rysnTime() {
  return timeline(cavern, "What Rysn can tell", "One swim and a secret at the mural",
    "Chapter 16 brings Cord and Rysn into the chamber. The Dawnshard changes hands before negotiations. Rysn’s proposed account looks back at their swim.",
    "The spacing follows scene order. The chapter guide supplies the tunnel and names the destination of the departing ship. PT168 and PT187 locate Rysn’s posture and proposed account in the ebook.",
    [["pair", "Rysn", "With Cord", "#265b82"], ["power", "Dawnshard", "At the mural", copper], ["tell", "Disclosure", "Plans and terms", green]],
    [["swim", "The descent", "Chapter 16", 3, 3], ["wall", "The bargain", "At the mural", 4, 4], ["tell", "Leaving Akinah", "Through the epilogue", 2, 2.5]],
    [["tunnel", "room", "causal", "Into the chamber", "The guide describes Cord and Rysn reaching the mural through the submerged tunnel."],
      ["transfer", "trade", "causal", "A new position", "As the bearer of the Dawnshard, Rysn bargains with the Sleepless."],
      ["terms", "story", "causal", "Bound to silence", "The proposed version can omit the transfer while still mentioning the swim."],
      ["story", "tunnel", "retrograde", "The same swim", "Rysn considers speaking about this descent. The guide supplies the precise route."]],
    [["Rysn’s bargain", "Chapter 16 to epilogue · The return to the swim in Rysn’s proposed account takes place in words."]]);
}

function kin() {
  const familyView = volume("stormlight", "The Stormlight Archive", main, [szeth, jasnah, eshonai, navani, desk, gavilar]);
  const rows = [295, 648];
  const family = tree({ rows, left: 104, right: 1296, gap: 173, couple: 98 });
  const person = (id, row, name, epithet, urls, locator, note) => family.person(id, row, name, epithet, {
    major: true, solid: ["gavilar", "dalinar"].includes(id), house: "kholin",
    size: 18, w: 222, h: 78, refs: familyView.refs(urls), locator, note,
  });
  person("dalinar", 0, "Dalinar Kholin", "The king’s brother", [szeth, desk],
    "The Way of Kings · Prologue, feast and message. Wind and Truth · Prologue, desk.",
    "At the feast Szeth steps around Dalinar. After the fall the king wants words carried to the same brother. The fifth account shows Gavilar arranging for Dalinar to get a drink.");
  person("gavilar", 0, "Gavilar Kholin", "King of Alethkar", [szeth, eshonai, gavilar],
    "The Way of Kings · Prologue, high table. Oathbringer · Prologue, private audience. Wind and Truth · Prologue, final appeal.",
    "The king confides his plan to Eshonai. As he dies, his plea for help goes to the Stormfather. His brother has a separate message.");
  person("navani", 0, "Navani", "Queen and host", [navani], "Rhythm of War · Prologue, pp. 19, 24–27",
    "Navani finds her husband meeting two visitors in her own study. She reminds him how his daughter, his son and his brother regard him.");
  person("jasnah", 1, "Jasnah", "Their daughter", [szeth, jasnah, navani],
    "The Way of Kings · Prologue, feast. Words of Radiance · Prologue, appointment. Rhythm of War · Prologue, p. 26.",
    "Szeth wonders where the king’s daughter is. In her own account, Jasnah has arranged a meeting during the feast. Her parents debate her marriage prospects.");
  person("elhokar", 1, "Elhokar", "Son and heir", [szeth, navani],
    "The Way of Kings · Prologue, high table. Rhythm of War · Prologue, garden and study.",
    "The king has withdrawn and his son presides at the high table. Navani identifies Elhokar’s wife in the gardens.");
  person("aesudan", 1, "Aesudan", "Elhokar’s wife", [navani], "Rhythm of War · Prologue, p. 20",
    "Navani spots her daughter-in-law by the fountains with two ardents when she expects her to be greeting guests inside.");
  family.marry("gavilar", "navani", ["jasnah", "elhokar"], { note: "Rhythm of War, Prologue · Navani calls him her husband. The feast in The Way of Kings identifies Jasnah and Elhokar." });
  family.marry("elhokar", "aesudan", [], { note: "Rhythm of War, Prologue · Navani recognizes her son’s wife." });
  family.link("dalinar", "gavilar", "kin", { label: "Brothers", note: "The Way of Kings, Prologue · Szeth knows Dalinar as the king’s brother." });
  const { nodes, unions, edges, crossings } = family.layout();
  if (crossings.length) throw Error(crossings.join(", "));
  const stripes = bands(rows, ["The brothers and the queen", "The king’s children and daughter-in-law"], { half: 94, left: 49, right: 1351 });
  const write = (x, y, text, size, italic = false) => ({ at: [x, y], text, size, italic });
  const path = (points, stroke, weight = 2, fill) => ({
    path: "M" + points.map(a => a.map(K.round).join(" ")).join(" L") + (fill ? " Z" : ""), stroke, weight, fill,
  });
  const quill = (x, y) => [
    path([[x - 35, y + 29], [x + 36, y - 34]], "pen", 2.2),
    path([[x - 15, y + 11], [x - 8, y - 14], [x + 12, y - 26], [x + 43, y - 40], [x + 30, y - 9], [x + 9, y + 3]], "trim", 2, "card"),
    path([[x - 14, y + 10], [x + 30, y - 29]], "pen", 1.4),
  ];
  const vignettes = [
    { name: "Whose words?", refs: familyView.refs([szeth, gavilar]), locator: "The Way of Kings and Wind and Truth · Prologues, courtyard",
      note: "The message is for Dalinar. The appeal for help goes elsewhere.",
      marks: [write(246, 90, "Words for a brother", 23), write(246, 127, "Szeth records Gavilar’s message.", 17, true),
        write(1154, 90, "A plea for help", 23), write(1154, 127, "The Stormfather refuses.", 17, true),
        path([[60, 164], [682, 164]], "trim"), path([[718, 164], [1340, 164]], "trim"), path(K.ring(700, 164, 17, 17, 32), "trim", 3, "card"), path(K.ring(700, 164, 9), "pen", 1, "pen")] },
    { name: "The queen’s claim", refs: familyView.refs([navani, eshonai]), locator: "Rhythm of War · Prologue, pp. 25–27. Oathbringer · Prologue, audience.",
      note: "Gavilar tells Eshonai his plan in private. Even Navani must press him for answers.",
      marks: [write(275, 459, "What Eshonai hears", 21), write(275, 493, "Gavilar wants to bring back the old gods.", 18, true),
        write(1125, 459, "What Navani asks", 21), write(1125, 493, "Who are the men in her study?", 18, true)] },
    { name: "The king’s legacy", refs: familyView.refs([szeth, jasnah, navani]), locator: "The Way of Kings · Prologue, high table. Words of Radiance · Prologue, feast doors. Rhythm of War · Prologue, pp. 26–27.",
      note: "Navani points to the people Gavilar leaves behind and reminds him who might write his history.",
      marks: [path([[60, 786], [1340, 786]], "trim"), ...quill(700, 786),
        write(245, 841, "Jasnah slips away", 22), write(245, 882, "Her appointment falls during the feast.", 17, true),
        write(700, 841, "A history in Navani’s hands", 24), write(700, 882, "She could decide what survives in writing.", 18, true),
        write(1155, 841, "Elhokar stays", 22), write(1155, 882, "He takes charge at the high table.", 17, true)] },
  ];
  return familyView.sheet("-kin", "The king’s legacy",
    "House Kholin on the evening of the treaty. Gavilar leaves words for his brother. His wife names the people who will shape his memory, then points out that she could write his history. The two rows show generations. The names beside them describe the feast.",
    { chart: "genealogy", cartouche: [700, 57], subtitle: "Who will remember Gavilar?", houses: [{ id: "kholin", name: "Kholin", color: green }],
      bands: stripes, nodes, unions, edges, vignettes }, { places: { regions: regions(stripes) } });
}

function descent() {
  const sea = 340, chamberFloor = 755;
  const coast = [[0, 704], [180, 733], [342, 754], [528, 714], [638, 619], [710, 480],
    [776, 227], [850, 158], [977, 133], [1070, 163], [1274, 107], [1400, 144]];
  const shell = K.rough(coast, { amp: 13, seed: 19, closed: false });
  const passage = [[375, 289], [450, 397], [485, 535], [578, 668], [652, 720], [750, 730], [829, 678]];
  const waterway = [
    ...K.times(40, i => [i * 18, sea + 5 * Math.sin(i * 1.7)]),
    ...K.smooth([[761, sea], [726, 486], [661, 590], [660, 643], [738, 668], [792, 645]], 17),
    [880, 645], [880, 702], ...K.smooth([[830, 740], [739, 790], [621, 775], [537, 745], [366, 772], [170, 755], [0, 728]], 17),
  ];
  const mural = [1095, 511];
  // Four separated fragments occupy a broken disc. Their shapes and the
  // surrounding rays are a new emblem, not an image from the published art.
  const point = (radius, angle) => [mural[0] + radius * Math.cos(K.rad(angle)), mural[1] + radius * Math.sin(K.rad(angle))];
  const sun = K.group(circle(...mural, 159, "#ad6644", "interior"), K.times(32, i => {
    const a = 360 * i / 32;
    return K.shape([point(102, a - 5), point(i % 2 ? 128 : 148, a), point(102, a + 5)], "metal", gold);
  }), K.times(4, i => {
    const a = 90 * i - 12;
    return K.times(4, part => {
      const first = a + 4 + 21 * part;
      return K.shape([...K.arc(...mural, 93, 93, first, first + 19, 5), point(part % 2 ? 27 : 14, first + 10)], "interior", "#f9d881");
    });
  }));
  const trail = K.smooth(passage, 18);
  const scene = K.group(
    block(0, 0, 1400, 960, "#d3ded6"), K.cloud(58, 166, 245, 31), K.cloud(508, 251, 154, 19),
    K.ground(shell, 960, { tint: "#a47f68" }), K.strata(shell, 960, [21, 71, 138], { tints: ["#967967", "#786353", "#584b43"] }),
    K.shape(K.rough([[766, 694], [772, 553], [842, 472], [867, 589], [930, 588], [884, 518], [877, 337], [1059, 267], [1244, 317], [1326, 434], [1345, chamberFloor],
      [942, chamberFloor], [931, 652], [854, 653], [854, 710]], { seed: 9, amp: 17 }), "cutaway", "#e9c99b"),
    K.shape(waterway, "water", "#649498"), F.ship(233, sea, { scale: 2.9, canvas: paper }),
    block(936, chamberFloor - 1, 408, 15, "#e9c99b"),
    sun, F.person(1095, chamberFloor, { scale: 6, pose: "sit", dress: "gown", tint: green }),
    K.times(18, i => {
      const [x, y] = trail[Math.floor((i + 1) * (trail.length - 1) / 19)];
      return circle(x, y, i % 3 ? 3.3 : 5, paper);
    }),
    K.line([[42, 817], [1358, 817]], 2), block(45, 823, 1310, 92, "#ead8b2"),
    K.line([[695, 835], [695, 903]], 1.5));
  const places = {
    settlements: { "Wandersail": pin(375, 289, 85, 0, true), "Submerged tunnel": pin(666, 719, 64, 0, true), "Cavern": pin(827, 623, -51), "Mural chamber": pin(1107, 738, 44, 0, true) },
    titles: {
      "Akinah": label(1091, 84, 27), "A sun in fragments": label(1093, 317, 20),
      "Cord and Rysn": label(325, 483, 22), "One descent": label(324, 518, 18),
      "What Rysn can say": label(369, 853, 19), "She swam down with Cord.": label(369, 892, 23),
      "What she must keep secret": label(1020, 853, 19), "The Dawnshard passed to her.": label(1020, 892, 23),
      "Rysn bargains here": label(1232, 704, 15),
    },
    details: { "The trader’s posture · PT168": { at: [1100, 715], offset: [12, -12], minZoom: 2.4 } },
  };
  return cavern.sheet("", "Beneath Akinah",
    "Cord and Rysn go from ship to cavern. Dots follow Cord and Rysn through the water. The chapter guide describes another tunnel between cavern and mural, where a sun breaks into four parts of four. The rocks, ship, lengths, depths and image of a breaking sun are schematic. At the mural Rysn negotiates with the Sleepless. Her later proposal recalls the dive only once. The epilogue finds her aboard again.",
    { chart: "elevation", horizon: sea, allEstimated: true, cartouche: [552, 88], scale: { label: "Ship to mural · chapter 16" } },
    { scene, places, passages: [step("Wandersail", "Submerged tunnel", passage.slice(1, 4), "sea"),
      step("Submerged tunnel", "Cavern", [[750, 730], [810, 680]], "sea"),
      step("Cavern", "Mural chamber", [[916, 620], [969, 705]]),
      cut("Mural chamber", "Wandersail", "The epilogue finds Rysn aboard the departing ship. The return path is left open.")] },
    { [rysn]: [route(cavern, "descent", "Cord and Rysn",
      "Chapter 16 to epilogue · Cord takes Rysn overboard. Rysn brings a secret back to the ship. The guide names Thaylenah as the destination.",
      [["Wandersail", "ship"], ["Submerged tunnel", "tunnel"], ["Cavern", "room"], ["Mural chamber", "trade"], ["Wandersail", "depart"]])] });
}

// Lift's view in chapter 2 supports a hill, one central mound and a loose
// spiral of cuts separated by fields. The arm count and widths are illustrative.
// Sample each cut from the mound outwards, so an inward offset follows its bank.
function yeddawPlan(centre) {
  const at = (arm, i, inset = 0) => {
    const t = i / 32;
    const angle = K.rad(-70 + 60 * arm + (1 - t) * 180 + 3 * Math.sin(arm + 6 * t));
    const r = .23 + .77 * t - inset;
    return [centre[0] + 435 * r * Math.cos(angle), centre[1] + 277 * r * Math.sin(angle)].map(K.round);
  };
  const cuts = K.times(6, arm => K.times(33, i => at(arm, i)));
  const fields = cuts.map((_, arm) => K.times(6, j => {
    const row = inset => K.times(5, i => at(arm, 9 + 4 * j + i * .87, inset));
    const soil = ["#b6b67c", "#e3bb70", "#95ad83", "#d4c78e"][(j + arm) % 4];
    return [
      K.shape([...row(.077), ...row(.175).reverse()], "interior", soil, j % 2 ? "diagonal" : "horizontal"),
      K.line(row(.111), .55), K.line(row(.143), .55),
    ];
  }));
  const trenches = cuts.map((p, arm) => [
    K.shape(K.ribbon(p, 20, 34), "cutaway", "#805342"),
    K.shape(K.ribbon(K.offset(p, 3), 12, 22), "interior", "#e7c89a"),
    // Exposed rock faces on the shaded side of each cut.
    K.times(8, j => {
      const i = j * 4, edge = p.slice(i, i + 5);
      return K.shape([...K.offset(edge, -10 - 7 * i / 32), ...K.offset(edge, -3 - 5 * i / 32).reverse()],
        "foundation", (j + arm) % 2 ? "#966451" : "#b17b5b", "diagonal");
    }),
  ]);
  return { scene: K.group(fields, trenches), toHouse: cuts[0].slice(20).reverse() };
}

function yeddawView() {
  const M = require("../kit/map");
  const rounded = a => a.map(p => p.map(K.round));
  const centre = [490, 595], hill = [382, 230];
  const { scene: city, toHouse } = yeddawPlan(centre);
  const wood = K.rough([[55, 172], [111, 128], [197, 142], [288, 201], [245, 296], [142, 333], [66, 306]], { seed: 8 });
  const approach = [[101, 88], [155, 154], [163, 209], [234, 240], hill];
  const toGate = [hill, [458, 249], [554, 294], toHouse[0]];
  const road = points => ({ points, kind: "avenue", minZoom: 1 });
  const land = {
    coast: [], forests: [rounded(M.wood(wood, [[163, 209, 28, 28]]))],
    hills: [
      [[298, 241], [339, 224], hill, [422, 217], [471, 234]],
      [[430, 607], [461, 599], centre, [519, 597], [552, 609]],
    ],
    roads: [approach, toGate, toHouse].map(road),
  };
  const contours = ([x, y], w, h) => K.times(3, i => {
    const p = K.ring(x + 4 * i, y + 3 * i, w - 13 * i, h - 9 * i, 30);
    return K.line([...p, p[0]], .9, "guide");
  });
  const grove = [[96, 186], [130, 168], [187, 158], [219, 179], [251, 201],
    [82, 222], [115, 236], [101, 269], [142, 293], [184, 292], [215, 269]].map(([x, y], i) =>
    K.group(
      K.shape(K.rough(K.ring(x, y, 20, 17, 8), { seed: i + 3, levels: 1, amp: 4 }), "interior", i % 2 ? "#99ad7e" : "#879970"),
      K.line([[x - 9, y - 6], [x, y + 4], [x + 11, y - 3]], 1),
      K.line([[x, y + 10], [x, y + 4], [x + 3, y - 11]], 1)));
  const roof = [1181, 388], lane = [1025, 668];
  const clouds = K.times(3, i => {
    const x = 995 + 70 * i, y = [204, 167, 204][i];
    const front = [[0, 0], [9, -25], [37, -33], [62, -60], [99, -61], [129, -32], [168, -39], [188, -29], [195, 0]];
    return K.shape(K.smooth(front.map(([u, v]) => [x + u, y + v]), 11), "roof", i === 1 ? "#53495e" : "#796779");
  });
  const meeting = [
    // Paper behind both sections keeps the survey and its relief on the left.
    block(973, 37, 392, 674, "#eee1c6"), block(973, 726, 392, 198, "#f5e7c6"),
    block(982, 94, 374, 294, "#d3d1cb"), clouds,
    K.times(17, i => K.line([[1021 + i * 20, 214], [999 + i * 20, 244 + i % 3 * 13]], 1.4, "cable")),
    block(1046, 388, 292, 268, stone, "brick"), block(1061, 405, 262, 223, paper),
    K.door(1079, 523, 63, 105, { open: true }), K.window(1240, 471, 46, 65),
    K.shape([[1079, 628], [1079, 552], [1086, 581], [1094, 574], [1091, 606], [1102, 596], [1105, 628]], "foundation", "#976348"),
    K.stairs(991, 671, 88, 43, 5, { tint: stone }),
    F.table(1235, 628, { scale: 3.6, w: 29 }), K.times(4, i => block(1222, 595 - 4 * i, 27, 4, gold)),
    F.person(1180, 628, { scale: 3.6, pose: "reach", tint: copper, dress: "gown" }),
    F.person(1302, 628, { scale: 2.7, pose: "stand", tint: ink, flip: true }),
    K.line([[1037, roof[1]], [1347, roof[1]]], 4),
    F.person(1128, roof[1], { scale: 3.8, pose: "point", tint: green }),
    F.person(1237, roof[1], { scale: 5, pose: "kneel", tint: ink, flip: true }),
    K.line([[999, 83], [1339, 83]], 1.4),
    K.line([[999, 768], [1339, 768]], 1.4),
    K.arch(1025, 781, 288, 95, { style: "vault", tint: stone }),
    K.arch(1046, 793, 246, 83, { style: "vault", tint: paper }),
    F.crowd(1199, 873, { scale: 2.1, w: 72, rows: 2 }), F.person(1102, 873, { scale: 3.1, pose: "reach", tint: green }),
  ];
  const arrow = (p, tint) => K.shape(K.arrow(p, { tail: 5, neck: 7, head: 17, length: 16 }), "roof", tint);
  const house = toHouse.at(-1);
  const scene = K.group(grove, contours(hill, 95, 52), contours(centre, 84, 49), city,
    arrow(approach, copper), arrow(toGate, copper),
    // The two arrows share a cut. Leave a light margin between each and the rock face.
    K.shape(K.ribbon(toHouse, 32, 30), "interior", "#fff1cd"),
    arrow(K.offset(toHouse, 6), "#a73c24"), arrow(K.offset(toHouse, -6).reverse(), green),
    K.line([[957, 37], [957, 924]], 2), meeting,
    K.line([[house[0] + 12, house[1]], [956, house[1]], [1042, 613]], 1.8, "guide"));
  const settlements = {
    Azimir: pin(...approach[0], -24), "Wooded path": pin(...approach[2], 29),
    Hilltop: pin(...hill, -29), "Yeddaw gate": pin(...toHouse[0], -28, 0, true),
    Orphanage: pin(...house, 33, 0, true), Alley: pin(...lane, 26), Roof: pin(...roof, -80),
  };
  const places = { settlements, titles: {
    "Northern Tashikk": label(405, 111, 23, "region"), "Yeddaw": label(...centre, 26, "region"),
    "Fields between trenches": label(489, 903, 20), "The orphanage": label(1169, 72, 23),
    "The Everstorm": label(1178, 282, 18), "The Stump heals Mik": label(1192, 445, 18),
    "Lift heals the Stump": label(1192, 687, 18), "Lift heals the refugees": label(1169, 908, 19),
    "Back at the gate": label(1169, 757, 20),
  }, details: { "The central mound": { at: [490, 615], offset: [0, 21], minZoom: 2 } } };
  const passages = [
    step("Azimir", "Wooded path", [approach[1]]), step("Wooded path", "Hilltop", [approach[3]]),
    step("Hilltop", "Yeddaw gate", toGate.slice(1, -1)), step("Yeddaw gate", "Orphanage", toHouse.slice(1, -1)),
    cut("Orphanage", "Alley", "The story revisits the orphanage in chapter 17. The drawing changes from city to house as Lift steps into the alley."),
    cut("Alley", "Orphanage", "Chapter 18 brings Lift back inside the same house. The view returns to the city plan."),
    cut("Orphanage", "Roof", "Chapter 19 moves from the orphanage to the enlarged roof. Lift and then Darkness go up."),
    cut("Roof", "Orphanage", "Lift comes down to heal the Stump. The plan resumes at the same orphanage."),
    step("Orphanage", "Yeddaw gate", toHouse.slice(1, -1).reverse()),
  ];
  return streets.sheet("", "Lift in Yeddaw",
    "Lift looks north toward Azir, then down from a hill at Yeddaw. Fields lie between trenches that spiral toward a single mound. The pattern, length of the approach, gate and house are schematic. The enlarged section at right combines moments from different visits. Follow the arrows from the gate to the orphanage and back. Lift talks of pancakes on her way in and heals refugees as she leaves.",
    { chart: "land", survey: true, allEstimated: true, climate: "none", cartouche: [758, 90], symbolScale: .7, scale: { label: "City and house · schematic" } },
    { land, scene, places, passages }, { [lift]: [route(streets, "lift", "Lift",
      "Chapters 1–20 · Lift goes to Yeddaw with Wyndle. Food brings her to the Stump’s house. On her return she protects the woman she now recognizes as a healer.",
      [["Azimir", "leave"], ["Wooded path", "trees"], ["Hilltop", "trenches"], ["Yeddaw gate", "guard"], ["Orphanage", "children"],
        ["Alley", "alley"], ["Orphanage", "chase"], ["Roof", "roof"], ["Orphanage", "heal"], ["Yeddaw gate", "refugees"]])] });
}

function testimony() {
  const spec = [];
  const draw = (...marks) => spec.push(...marks);
  const title = (text, x, y, size, style = "label", tint = "ink") => ({ mark: "text", at: [x, y], text, style, size, tint });
  const shape = (points, tint, fill = tint) => ({ mark: "shape", points: [...points, points[0]].map(p => p.map(K.round)), fill, tint, weight: 2 });
  const evidence = (id, name, key) => {
    const { books, refs, locator, note } = find(palace, key);
    return { id, name, books, refs, locator, note };
  };
  const card = (id, heading, line, key, cx, cy, w, tint, type = "box") => ({
    mark: "card", ...evidence(id, heading, key), title: heading, text: line, shape: type,
    tint, size: 23, box: [cx - w / 2, cy - 34, w, 68],
  });
  const tie = (id, from, to, name, key, tint, line = "solid", weight = 3) => ({
    mark: "link", ...evidence(id, name, key), from, to, tint, line, weight, arrow: "end",
  });
  // Each Blade is one silhouette. Two late additions have a second colour
  // and a wider guard, so the difference also survives monochrome printing.
  draw(title("Stone ring", 255, 74, 19, "heading"), title("Palace statues", 1145, 74, 19, "heading"));
  for (let i = 0; i < 9; i++) {
    const guard = i < 7 ? 21 : 29;
    const outline = [[0, -41], [8, -25], [7, 11], [guard, 11], [guard, 18], [4, 17], [4, 30],
      [8, 34], [0, 41], [-8, 34], [-4, 30], [-4, 17], [-guard, 18], [-guard, 11], [-7, 11], [-8, -25]];
    const sword = K.turned(outline.map(([x, y]) => [x + 255, y + 125]), i * 40, 255, 232);
    draw(shape(sword, i < 7 ? "blue" : "red"));
    const x = 949 + i * 49;
    draw(shape([[x - 19, 275], [x - 19, 263], [x - 14, 263], [x - 8, 210], [x - 17, 195], [x, 188],
      [x + 17, 195], [x + 8, 210], [x + 14, 263], [x + 19, 263], [x + 19, 275]], "teal"),
    shape(K.ring(x, 173, 13), "teal"));
  }
  draw(title("7 + 2", 255, 243, 37), card("blades", "Taln’s Blade is absent", "Kalak and Jezrien leave the last two.", "taln", 255, 430, 354, "blue"),
    title("Szeth counts nine", 1145, 332, 26, "caption"),
    card("statues", "Shalash is missing", "Her place in the row is unknown.", "shalash", 1145, 430, 354, "teal"),
    title("Jasnah in Shadesmar", 700, 230, 18, "heading"),
    card("bead", "The palace bead", "A floor to keep her afloat", "floor", 700, 292, 312, "gold", "round"),
    card("statue", "A second bead", "A likeness of Talenelat’Elin", "image", 700, 430, 312, "gold", "round"),
    tie("second", "bead", "statue", "Two different shapes", "image", "gold"),
    { mark: "rule", points: [[50, 499], [700, 499], [1350, 499]], weight: 1 },
    title("What Gavilar tells Eshonai", 352, 548, 16, "heading"),
    title("What Navani can arrange", 1050, 548, 16, "heading"),
    card("threat", "The old gods", "A common threat to unite his people", "gods", 181, 612, 260, "red"),
    card("council", "The Five vote", "Eshonai votes with them, then weeps.", "vote", 524, 612, 272, "red"),
    tie("carries", "threat", "council", "Eshonai carries the news", "report", "red"),
    card("ballroom", "The upper ballroom", "Navani’s plan for drums and table", "plan", 877, 612, 272, "violet", "plain"),
    card("study", "Her own study", "Three men keep their secret.", "meeting", 1219, 612, 260, "violet"),
    title("The courtyard", 700, 705, 18, "heading"),
    card("hand", "Szeth takes the sphere", "The message is for Dalinar.", "hand", 234, 817, 304, "teal"),
    card("refusal", "The Stormfather", "He refuses Gavilar’s appeal.", "appeal", 1166, 817, 304, "violet"),
    { mark: "dot", ...evidence("sphere", "One sphere", "appeal"), at: [700, 817], r: 76, tint: "violet", shape: "circle",
      refs: palace.refs([szeth, gavilar]), books: [kings, wind], locator: "The Way of Kings and Wind and Truth · Prologues, after the fall" },
    title("The hand", 503, 786, 21, "caption", "teal"), title("The plea", 897, 786, 21, "caption", "violet"),
    tie("custody", "sphere", "hand", "Who takes the sphere?", "hand", "teal", "solid", 6),
    tie("listener", "sphere", "refusal", "Whom does Gavilar ask?", "appeal", "violet", "dotted", 3));
  const selected = unique(spec.flatMap(m => m.refs || []));
  const board = palace.sheet("-accounts", "Two kinds of absence",
    "At the ring, seven Blades become nine. In the palace, the missing statue represents a different Herald. Jasnah shapes a third likeness. Below, compare whom Gavilar tells, whom he excludes, and the two responses as he dies. The solid stroke follows the sphere and the dotted stroke follows his appeal. The shapes give counts alone, without assigning positions.",
    { chart: "diagram", archetype: "board", cartouche: [700, 107], subtitle: "Five prologues and one dying king", spec });
  board.sources = selected.map(n => board.sources[n]);
  for (const m of spec) if (m.refs) m.refs = m.refs.map(n => selected.indexOf(n));
  return board;
}
if (require.main === module) generate([palaceView(), treatyTime(), kin(), testimony(), yeddawView(), liftTime(), descent(), rysnTime()]);
