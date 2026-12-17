// node tools/generators/dandelion-dynasty.js [data/dandelion-dynasty]
// The four companion folders are siblings. All coordinates describe an original
// north-up sketch. No geodetic projection or conversion between calendars.
const fs = require("node:fs");
const path = require("node:path");
const { group, shape, line, rough, smooth, spiral, ribbon, arrow, ring, times, round } = require("../kit/shapes");
const { range } = require("../kit/map");
const { tree, bands, regions } = require("../kit/tree");
const { writeSheet, writeJSON, weigh } = require("../kit/write");

const id = "dandelion-dynasty";
const titles = ["The Grace of Kings", "The Wall of Storms", "The Veiled Throne", "Speaking Bones"];
const ids = ["the-grace-of-kings", "the-wall-of-storms", "the-veiled-throne", "speaking-bones"];
const [I, II, III, IV] = ids.map(k => require("../../data/plates/series.json")[k].sources.map(s => s[1]));
const [procession, exile, early] = I;
const [tavern, exam, cast, children] = II;
const [night, crossing, contest] = III;
const [mountains, refuge] = IV;
const cave = "https://thechinaproject.com/2017/01/12/garinafins-excerpt-wall-storms-ken-liu/";
const maps = "https://kenliu.name/blog/book/the-wall-of-storms/";
const base = { title: "The Dandelion Dynasty", author: "Ken Liu", category: "Fantasy", companion: id, layout: "dense" };
const book = (i, sources, limits, routes = []) => ({ title: titles[i], sources, limits, routes });
const jump = (label, key) => ({ label, hash: "#" + id + (key.startsWith("event=") ? "-timeline?" : "-voices?") + key });
const visit = (id, place, label, locator, refs, note, ...links) => ({ id, place, label, locator, refs, note, links });
const tour = (name, note, ...visits) => ({
  name, note, visits, major: true, stops: visits.map(v => v.place), refs: [...new Set(visits.flatMap(v => v.refs))],
});

// The two whirl patterns part around the passage. The curls represent a
// recurring barrier. Counting them would give no information about its period.
function winds(x, y, radius, turn, flip) {
  return group(spiral(x, y, radius, { turns: 0.80, arms: 3, turn, flip, squash: 1.12 }).map((arm, i) =>
    group(shape(ribbon(arm, 2, 19), "water", ["#356579", "#64949b", "#85a4a2"][i]),
      line(arm, 1.8, "canal"), line(arm.map(([x, y]) => [x + 3, y - 3]), 0.7, "guide", 1.5))));
}

function shores() {
  const anchors = {
    Dasu: [92, 170], Pan: [316, 503], Zudi: [312, 672], Ginpen: [300, 321],
    Dara: [508, 468], "Ukyu-Gondé": [905, 469], Taten: [1017, 354], "Victory Cove": [942, 301],
    "Kiri Valley": [1198, 670], "Western flank": [1237, 535], "Northern camps": [1226, 292],
  };
  const coast = [
    [[150,765],[202,632],[168,588],[211,542],[185,441],[224,388],[243,302],[302,306],[353,349],
      [421,318],[397,226],[487,188],[559,240],[541,341],[462,406],anchors.Dara,[470,510],
      [550,592],[491,580],[500,683],[431,631],[413,724],[327,762],[251,744]],
    [[49,178],[77,147],[118,146],[120,182],[74,206]],
    [[129,124],[186,102],[242,124],[224,179],[167,253],[125,225],[154,171]],
    [[57,351],[120,334],[151,400],[108,470],[68,471],[89,409]],
    [[64,510],[128,497],[159,557],[126,599],[80,583]],
    [[43,694],[92,666],[118,698],[99,755],[46,788]],
    [[433,736],[494,711],[481,755],[426,777]],
    [[578,376],[609,392],[594,448],[541,426]],
    [[1450,-50],[1220,-50],[1085,102],[1010,86],[986,157],[871,181],[900,254],
      [846,296],[940,289],[1011,335],[951,390],[868,401],anchors["Ukyu-Gondé"],
      [852,504],[883,574],[961,642],[949,704],[1029,797],[1062,999],[1450,999]],
  ].map((pts, i) => rough(pts, { amp: i ? 8 : 11, seed: 80 + i, levels: 2 }).map(p => p.map(round)));
  const gate = [[538,478],[629,497],[704,478],[773,458],[869,474]];
  const ridge = [[1312,94],[1288,297],[1314,495],[1280,676],[1312,868]];
  const campTrail = [[1232,644], [1243,584], anchors["Western flank"], [1229,478], [1248,387], [1226,328]];
  const scene = group(
    winds(683,116,77,45,true), winds(738,234,93,95,false), winds(686,347,60,125,true),
    winds(730,619,61,60,false), winds(668,743,84,130,true), winds(730,847,73,100,false),
    shape(arrow(gate, { tail: 3, neck: 6, head: 20 }), "roof", "#973e28"),
    shape(arrow(campTrail, { tail: 2, neck: 4, head: 14, length: 15 }), "roof", "#973e28"),
    times(4, i => line(smooth([[608 + 9*i,250],[593 + 9*i,301],[600 + 9*i,351]],14),1.1,"canal")),
    times(4, i => line(smooth([[798 - 9*i,621],[812 - 9*i,678],[810 - 9*i,759]],14),1.1,"canal")),
  );
  const city = (key, dx, dy, kind = "city", major = true) => ({ at: anchors[key], offset: [dx, dy], kind, major });
  const places = {
    settlements: {
      Dasu: city("Dasu",-13,-20,"landmark"), Pan: city("Pan",-17,5,"capital"), Zudi: city("Zudi",13,6),
      Ginpen: city("Ginpen",14,-1,"port"), Dara: city("Dara",-18,4,"landmark"),
      "Ukyu-Gondé": city("Ukyu-Gondé",17,4,"landmark"), Taten: city("Taten",16,-4,"city",false), "Victory Cove": city("Victory Cove",-15,-2,"port",false),
    },
    estimates: { "Kiri Valley": anchors["Kiri Valley"], "Western flank": anchors["Western flank"], "Northern camps": anchors["Northern camps"] },
    titles: {
      "Islands of Dara": [400,111,0,24,"polity"], "Big Island": [336,413,-14,19,"region"],
      "Rui": [187,168,-18,16,"region"], "Zathin Gulf": [331,268,-12,15,"sea"],
      "Cocru": [303,711,-4,21,"polity"], "Porin Plains": [302,606,-13,15,"plain"],
      "Er-Mé": [336,647,0,14,"range"], "Haan": [275,366,0,17,"polity"], "Faça": [490,285,0,17,"polity"],
      "Gan": [453,552,0,16,"polity"], "Rima": [395,432,0,15,"polity"], "Amu": [235,535,0,15,"polity"],
      "The Wall of Storms": [698,537,0,20,"sea"], "A passage opens": [699,431,0,17,"warning"],
      "Ukyu": [1092,236,-8,30,"polity"], "Gondé": [1094,759,0,25,"polity"],
      "Lurodia Tanta": [1170,878,-5,18,"desert"], "Sea of Tears": [1094,644,1,15,"sea"], "Kiri Valley": [1192,696,0,14,"plain"],
      "World’s Edge Mountains": [1350,488,90,17,"range"], "North along the range": [1192,415,-90,15,"warning"],
    },
    details: { Dimushi: [204,647,1.5,"town"], "Çaruza": [378,728,1.5,"town"], "Écofi": [84,707,1.5,"landmark"] },
    regions: { "Dasu and the Big Island": [27,71,580,729], "The opening": [495,259,435,423], "The western flank": [990,223,390,530] },
  };
  const books = [
    book(0, [procession, exile], "Chapter 1 stays on the road outside Zudi. The chapter guide supplies Pan and Dasu. Kuni’s appointment gives the endpoints of his exile, with no detailed sailing course.", [
      tour("Kuni Garu", "A boy watches the emperor pass through Cocru. Years later a title sends him to the very edge of the islands.",
        visit("kuni/road","Zudi","Cocru cheers","Ch. 1 · the choir and the boys",[0],"While the choir gives Cocru a verse, the crowd sings its submission to Xana in the gaps. Kuni sees fear in the display.", jump("Hear the refrain", "item=xana")),
        visit("kuni/pan","Pan","An island kingdom","Guide · chs. 34–36",[1],"At the assembly, Mata makes a kingdom of the island where Kuni will live in exile."),
        visit("kuni/dasu","Dasu","Exile","Guide · chs. 36, 42",[1],"Dasu takes Kuni far from the capital. In the guide’s later account the island draws people to it.")),
    ]),
    book(1, [tavern, cave], "Zomi names Dasu as home in chapter 1. The line from her island sketches that origin. The Ginpen excerpt gives no continuous itinerary from Pan.", [
      tour("Zomi Kidosu","At Pan she is the stranger under scrutiny. In the coastal cave she can make an expert reconsider.",
        visit("zomi/home","Dasu","A place of origin","Ch. 1 · by the stove",[0],"Zomi identifies herself by her island. The reader learns this in Pan."),
        visit("zomi/ink","Pan","Writing practice","Ch. 1 · Three-Legged Jug",[0],"Théra notices the calluses and ink on Zomi’s hands. They can tell her about practice. They cannot prove a right to sit the examination.",jump("Read the hands","item=ink")),
        visit("zomi/cave","Ginpen","A limit to flight","The Garinafins · coastal laboratory",[1],"Zomi brings observations from Rui to the dissection. She challenges Atharo’s comparison to falcons before he lets a gas sac rise.",jump("Hear the objection","event=short-flights"))),
    ]),
    book(2, [night, crossing, contest], "Taten belongs to an earlier night than the expedition. Théra’s endpoints are regions. The meeting with a lone city-ship in chapter 7 precedes the Belt Current episodes.", [
      tour("Théra","After ceding the throne she leads an expedition across the Wall. The opening in the storms stands for an opportunity to pass.",
        visit("thera/departure","Dara","A throne yielded","Liu’s synopsis · Théra’s expedition",[1],"Théra gives up the throne before she sets out across the ocean."),
        visit("thera/east","Ukyu-Gondé","Beyond the storms","Liu’s synopsis · expedition, guide chs. 7 and 11–14",[1,2],"The guide places a lone city-ship beyond the Wall in month five. The Belt Current follows in month six. The arrow gives no landing port.",jump("See the earlier night in Taten","event=taten"))),
      tour("Goztan","One night at Taten takes Goztan close to a fleet that has given the city a new way to date its past.",
        visit("goztan/taten","Taten","Twelve years","Ch. 1 · A Night Run",[0],"The dateline counts from the arrival of city-ships. The same night falls in the first year of Four Placid Seas in Pan."),
        visit("goztan/cove","Victory Cove","A fleet at anchor","Ch. 1 · Goztan approaches the cove",[0],"On her run Goztan sees the old hulls that still blot out the stars. The coast here is enlarged to separate the city and the anchorage.")),
    ]),
    book(3, [mountains, refuge], "Chapter 1 gives a side of the mountains and a direction. The sites of the camps are conjectural. Araten’s news supplies no route for the boys.", [
      tour("The refugees","The survivors move north on the western flank. Tipo’s proposal to cross east over the peaks remains a proposal.",
        visit("flight/valley","Kiri Valley","A lost refuge","Ch. 1 · opening paragraphs",[0],"The survivors remember the valley as they try to stay out of sight."),
        visit("flight/camp","Western flank","A camp in hiding","Ch. 1 · smoke and pursuit",[0],"The refugees conceal traces of their camps. Tipo and Çami want to cross the range. Agon objections include the danger of entering the realm of the gods."),
        visit("flight/north","Northern camps","Still on this side","Ch. 1 · route debate and Théra’s grief, guide chs. 2, 4",[0,1],"The band keeps moving north. Théra believes her sons lost. The guide puts their refuge in month five and Araten’s news in month seven. His report has no fixed camp here.",jump("Find the boys in month five","event=boys"))),
    ]),
  ];
  return { ...base, id, name: "A way through the storms", anchors, places, books, scene,
    note: "Luan discovers that the Wall opens periodically. Théra crosses east, but in the mountains her companions keep to the western flank. North is up as on Liu’s own maps. These original outlines compress the ocean, enlarge the islands and omit outlying shores. The curves from Pan and Dasu combine the inland and sea legs of two journeys. Arrows show directions, with no scale for distances or seasons. Kiri Valley and the camps stand for a stretch of foothills. The crowd’s song orders the states by direction and gives Xana the refrain.",
    sources: [maps,"https://kenliu.name/binary/TWOS_Dara_me.jpg","https://kenliu.name/binary/TWOS_Ukyu_me.jpg",cast,mountains,procession],
    geography: { chart: "land", climate: "none", cartouche: [297,799], compass: [886,823] },
    land: {
      coast, ridges: [...range(ridge,{length:65}), ...range([[285,639],[308,634]],{length:26})],
      lakes: [rough(ring(1098,606,67,14,9),{amp:3}).map(p => p.map(round))],
      deserts: [[[1020,851],[1100,807],[1211,800],[1293,831],[1263,971],[1051,970]]],
    },
    passages: [
      {from:"Zudi",to:"Pan",directed:true,break:"Chapters 34–36 return to Kuni at the assembly after many intervening events."},
      {from:"Pan",to:"Dasu",via:[[269,460],[195,367],[124,302],[96,240]],mode:"sea"},
      {from:"Taten",to:"Victory Cove",via:[[1006,323],[978,304]],mode:"land"},
      {from:"Pan",to:"Ginpen",directed:true,break:"The laboratory excerpt picks up with Zomi at Ginpen after the examination."},
      {from:"Dara",to:"Ukyu-Gondé",via:gate,mode:"sea"},
      {from:"Kiri Valley",to:"Western flank",via:campTrail.slice(0,2),mode:"land"},
      {from:"Western flank",to:"Northern camps",via:campTrail.slice(3),mode:"land"},
    ],
  };
}

// The kit validates resolved points. Save shared map anchors by name after
// validation, then compile that on-disk representation for the budget check.
function write(dir, sheet) {
  const { spec } = writeSheet(dir, sheet);
  if (sheet.anchors) {
    const read = file => JSON.parse(fs.readFileSync(file, "utf8"));
    writeJSON(spec, { ...read(spec), anchors: sheet.anchors });
    const names = new Map(Object.entries(sheet.anchors).map(([key, val]) => [String(val), key]));
    const anchored = pt => names.get(String(pt)) || pt;
    const { settlements, estimates } = sheet.places;
    for (const [key, spot] of Object.entries(settlements)) spot.at = key;
    for (const key in estimates) estimates[key] = key;
    writeJSON(path.join(dir,"places.json"), sheet.places);
    sheet.land.coast = sheet.land.coast.map(pts => pts.map(anchored));
    writeJSON(path.join(dir,"land.json"), sheet.land);
  }
  const { bytes, limit } = weigh(spec);
  console.log(sheet.id, bytes, "/", limit);
  if (bytes > limit) throw Error(sheet.id + " exceeds the plate budget");
}
if (require.main === module) {
  const root = process.argv[2] || path.resolve(__dirname, "../../data", id);
  for (const sheet of [shores(),kin(),timeline(),voices()]) write(root + sheet.id.slice(id.length), sheet);
}

function kin() {
  const rows = [205,447,701], titlesOfRows = ["The older generation","Both couples","Two pairs of cousins"];
  const family = tree({ rows, left: 104, right: 1296, gap: 100, couple: 100 });
  function member(row, house, key, name, epithet, locator, refs, note, aliases = []) {
    const forms = aliases.map(alias => ({ name: alias, kind: "alias", context: alias.endsWith("-tika") ? "Nursing name" : "Nickname", refs }));
    family.person(key, row, name, epithet, {
      house, refs, locator, note, w: 223, h: 70, size: 17, major: true,
      solid: row === 2 && house === "aragoz", ...(aliases.length && { aliases, forms }),
    });
  }
  member(0,"roatan","tenryo","Tenryo Roatan","Pékyu of the Lyucu","II · The Lyucu",[1],"Vadyu’s father is Tenryo. When she has children with Timu they bear the Roatan name.");
  member(0,"garu","jia","Jia Matiza","Herbalist","I · Retinues, II · Kuni’s Children",[0,1],"Jia is Kuni’s wife. Of Kuni’s four children in the second cast list, Timu and Théra are hers.");
  member(0,"garu","kuni","Kuni Garu","Emperor Ragin","I · Retinues, II · The Chrysanthemum and the Dandelion",[0,1],"The emperor is the boy from Zudi. This branch follows his children with Jia. Phyro is Risana’s son and Fara is Fina’s daughter.");
  member(0,"aragoz","souliyan","Souliyan Aragoz","Daughter of Nobo","III–IV · The Agon",[2],"Souliyan is Takval’s mother. Her grandsons carry the names Garu and Aragoz together.");
  member(1,"roatan","vadyu","Vadyu Roatan","Tanvanaki","III–IV · Ukyu-taasa",[2],"The nickname Tanvanaki belongs to Vadyu. Liu uses that name when naming the mother of Todyu and Dyana.",["Tanvanaki"]);
  member(1,"garu","timu","Timu","Toto-tika","II · Kuni’s Children, III–IV · Children of the House of Dandelion",[1,2],"Kuni’s firstborn is the consort of Tanvanaki. He is also Emperor Thaké of Ukyu-taasa.",["Toto-tika"]);
  member(1,"garu","thera","Théra","Rata-tika","II · Kuni’s Children, III–IV · Children of the House of Dandelion",[1,2],"Once Empress Üna, Théra cedes the throne to Phyro before setting out for Ukyu-Gondé. Her own nursing name echoes the form she uses for her sons.",["Rata-tika"]);
  member(1,"aragoz","takval","Takval Aragoz","Théra’s husband","III–IV · The Agon",[2],"Liu’s list of the Agon names Takval as Théra’s husband and the father of both missing boys.");
  member(2,"roatan","todyu","Todyu Roatan","Dyu-tika","III–IV · Ukyu-taasa",[2],"Todyu is the son of Timu and Tanvanaki. He and Dyana inherit their mother’s family name.",["Dyu-tika"]);
  member(2,"roatan","dyana","Dyana Roatan","Zaza-tika","III–IV · Ukyu-taasa",[2],"Timu’s daughter Dyana is a cousin to the boys whose nursing names fill the mountain scene.",["Zaza-tika"]);
  member(2,"aragoz","tanto","Tanto Garu Aragoz","Kunilu-tika","III–IV · The Agon, IV · ch. 1",[2,3],"The elder son is the Kunilu-tika whose loss Théra grieves after Kiri Valley.",["Kunilu-tika"]);
  member(2,"aragoz","rokiri","Rokiri Garu Aragoz","Jian-tika","III–IV · The Agon, IV · ch. 1",[2,3],"The second son is Jian-tika. His mother’s grief links two nursing names to the two sons listed under the Agon.",["Jian-tika"]);
  family.link("tenryo","vadyu","parent",{ note: "II · The Lyucu names Tenryo as Vadyu’s father." });
  family.link("souliyan","takval","parent",{ note: "III–IV · The Agon names Souliyan as Takval’s mother." });
  family.marry("jia","kuni",["timu","thera"],{ note: "I · Retinues and II · Kuni’s Children give the couple and these two children." });
  family.marry("vadyu","timu",["todyu","dyana"],{ kind: "liaison", label: "Consort", pinLabel: true, note: "III–IV · Children of the House of Dandelion calls Timu a consort. Ukyu-taasa gives the names of the children." });
  family.marry("thera","takval",["tanto","rokiri"],{ color: "#934329", weight: 4, note: "III–IV · The Agon lists Théra’s marriage and the boys’ names together." });
  const { nodes, unions, edges, crossings } = family.layout();
  if (crossings.length) throw Error(crossings.join("\n"));
  const strips = bands(rows,titlesOfRows,{ half: 85 });
  const caption = (x, y, text, size, italic = false) => ({ at: [x, y], text, size, italic });
  const route = (name, refs, note, ...stops) => ({ name, refs, stops, note });
  return { ...base, id: id + "-kin", name: "The names Théra uses",
    note: "Follow Jia’s two children out to their two families. The Roatan children bear their mother’s name. Théra’s sons bear both family names, yet she grieves for them by two others. The smaller names ending in –tika are nursing names. Tanvanaki is a nickname. The tree follows only Jia’s branch of Kuni’s family.",
    sources: [early, children, cast, mountains], places: { regions: regions(strips) },
    geography: {
      chart: "genealogy", cartouche: [700,53], subtitle: "Two branches of the House of Dandelion",
      houses: [{id:"garu",name:"Kuni and Jia",color:"#67533b"},{id:"roatan",name:"Roatan",color:"#305f6e"},{id:"aragoz",name:"Aragoz",color:"#873921"}],
      bands: strips, nodes, unions, edges,
      vignettes: [
        {name:"Two family names", locator:"III–IV · Ukyu-taasa and The Agon",refs:[2],note:"Timu’s and Théra’s children are named under two different headings of the same cast list.",
          marks: [caption(357,844,"Their mother’s name",25),caption(357,879,"Todyu and Dyana both carry Roatan.",19,true)]},
        {name:"Two nursing names",locator:"IV · ch. 1, III–IV · The Agon",refs:[2,3],note:"Match the mountain scene with the cast to identify both boys.",
          marks:[caption(1022,844,"Kunilu-tika and Jian-tika",29),caption(1022,879,"The names Théra remembers on the mountain.",19,true)]},
      ],
    },
    books: [
      book(0,[early],"The first cast gives Kuni and Jia’s marriage. Follow the next volume for their children.",[route("Kuni and Jia",[0],"Retinues · Jia is both a herbalist and Kuni’s wife.","Kuni Garu","Jia Matiza")]),
      book(1,[children],"The second cast lists four of Kuni’s children. Follow the two born to Jia.",[route("Jia’s children",[0],"Kuni’s Children · The cast gives these siblings nursing names before readers meet the next generation.","Jia Matiza","Timu","Théra")]),
      book(2,[cast],"Liu’s shared cast uses the name Ukyu-taasa for a polity in Dara. Family names alone tell us little about allegiance.",[route("The Roatan children",[0],"Ukyu-taasa · Vadyu, also called Tanvanaki, has a son and a daughter with Timu.","Timu","Vadyu Roatan","Todyu Roatan","Dyana Roatan")]),
      book(3,[cast,mountains],"Chapter 1 supplies Théra’s language of loss. Liu’s cast gives the two identities and the boys’ birth order.",[route("Théra’s sons",[0,1],"Chapter 1 and The Agon · Start with Théra, then match her two nursing names to the elder and younger boys.","Théra","Tanto Garu Aragoz","Rokiri Garu Aragoz")]),
    ],
  };
}

// Across the page, each step is the next selected disclosure. Local dates
// remain words so that the start of volume III can predate volume II.
function timeline() {
  const sources = [procession, tavern, exam, cave, night, contest, mountains, refuge, cast];
  const events = [], links = [];
  function moment(i, track, id, name, kind, date, locator, refs, note) {
    const t = events.length + 1;
    events.push({ id, name, track, t, order: t, kind, date, locator, refs, note, major: true, books: [titles[i]] });
  }
  const show = "show", read = "read", answer = "answer";
  moment(0,show,"choir","The choir passes","milestone","One Bright Heaven 14 · 7","I · ch. 1, Zudi",[0],"In month seven of the fourteenth year the imperial procession gives six conquered states a verse apiece.");
  moment(0,read,"cocru","Cocru cheers","milestone","Second verse","I · ch. 1, south",[0],"The choir names the crowd’s own land. Kana and Rapa share the verse.");
  moment(0,answer,"refrain","The crowd sings Xana","revelation","Between verses","I · ch. 1, after Rima",[0],"Only after the last verse does the page print the chorus that the crowd sings in the gaps. Its words submit to Xana. The crowd can sing them and still cheer for Cocru.");
  moment(0,read,"fear","Kuni sees fear","discovery","After the attack","I · ch. 1, Kuni and Rin",[0],"Rin appeals to the patrons of Cocru. Kuni takes a different lesson from the imperial display and notices how vulnerable its author is.");
  moment(1,show,"pan","The tavern tale","milestone","Four Placid Seas 6 · 2","II · ch. 1, Pan",[1],"The second month of year six opens with the children questioning a tale. Timu can remember only a little of Mata himself.");
  moment(1,read,"hands","Théra reads the ink","discovery","At the stove","II · ch. 1, Zomi’s hands",[1],"A stranger from Dasu carries signs of long practice on her fingers. Théra thinks Zomi has lost an examination pass.");
  moment(1,answer,"pass","Jia checks admission","milestone","Ch. 30","II · guide, ch. 30",[2],"In the chapter guide Jia challenges the grounds of Zomi’s admission. Writing practice alone could never settle the question.");
  moment(1,show,"analogy","A falcon’s sacs","milestone","Ginpen","II · The Garinafins, dissection",[3],"In the cave Atharo compares the sacs the team has uncovered to those that help a Mingén falcon fly.");
  moment(1,answer,"short-flights","Zomi objects","revelation","Before the test","II · The Garinafins, flight duration",[3],"Why would a creature carrying a supply of lift gas need to land so soon? Zomi now uses what she has seen to challenge an expert.");
  moment(1,read,"float","A sac rises","discovery","After the objection","II · The Garinafins, string and sac",[3],"Atharo ties off a full sac and releases it. Its buoyancy does not identify the gas.");
  moment(2,show,"taten","One night in Taten","jump","Four Placid Seas 1 · 5","III · ch. 1, double dateline",[4],"The night of Goztan’s run falls in month five of year twelve after the arrival of the city-ships. The same heading gives Pan’s date, before the tavern scene in year six.");
  moment(2,read,"kiri","Kiri Valley falls","battle","Departure 8 · 12","III · guide, ch. 27",[5],"The guide puts the attack in the twelfth month of year eight since Théra left Dara. Chapter 36 returns to its aftermath in the valley.");
  moment(2,answer,"essay","A disputed essay","milestone","Season of Storms 9 · 3","III · guide, chs. 15 and 29",[5],"The examination in Pan has reached the third month of year nine. Chapter 15 aligns the three counts of years at one particular date.");
  moment(2,show,"carts","Carts serve dinner","milestone","Season of Storms 9 · 6","III · guide, ch. 42",[5],"The guide credits the Splendid Urn’s service carts to Kinri’s use of Rati’s inventions. The restaurant needs fewer hands.");
  moment(2,read,"flats","On the salt flats","jump","Departure 8 · 12","III · guide, ch. 43",[5],"The guide returns to the month of the attack. South of the Sea of Tears it follows the escaped children. This heading does not place Théra beside them.");
  moment(2,answer,"ride","Fara tells the tale","revelation","Season of Storms 9 · 7","III · guide, ch. 44 and Liu’s cast, Ukyu-taasa",[5,8],"Kinri Rito is Savo Ryoto’s name in Dara. In the guide, Fara’s ride brings his story of Kikisavo and Afir to the diners opposite Tiphan’s imperial parade.");
  moment(3,show,"missing","Théra mourns","milestone","Departure 9 · 5","IV · ch. 1, the mountains",[6,8],"Théra believes Kunilu-tika and Jian-tika lost. The Agon section of Liu’s cast names her sons Tanto and Rokiri.");
  moment(3,read,"boys","Readers find the boys","discovery","Departure 9 · 5","IV · guide, ch. 2",[7],"Still in month five, the guide places both sons at Taten-ryo-alvovo with Razutana and Sataari. This is the refuge scene in Speaking Bones.");
  moment(3,answer,"araten","Araten brings news","revelation","Departure 9 · 7","IV · guide, ch. 4",[7],"The guide dates the news of escape to month seven. Théra hears from Araten in the mountains. She has yet to see the boys.");
  moment(3,read,"reunion","Théra sees her sons","convergence","Ch. 41","IV · guide, ch. 41",[7],"Only much later does the guide record the reunion. No words of greeting can be recovered from that summary.");

  const byId = key => events.find(e => e.id === key);
  function connect(from, to, kind, label, note, locator) {
    const pair = [byId(from),byId(to)];
    links.push({ from, to, kind, label, note, locator, refs: [...new Set(pair.flatMap(e => e.refs))],
      books: [...new Set(pair.flatMap(e => e.books))] });
  }
  connect("choir","refrain","convergence","Six verses","Spectators join in each gap, whatever their private allegiance.","I · ch. 1, choir and chorus");
  connect("hands","pass","divergence","Eligibility","The clues that Théra reads cannot answer Jia’s later challenge.","II · ch. 1 and guide ch. 30");
  connect("analogy","short-flights","divergence","Flight","Zomi tests the comparison against the animals’ endurance.","II · The Garinafins, dissection");
  connect("short-flights","float","causal","A test","Atharo responds to Zomi’s objection by examining a sac.","II · The Garinafins, string and sac");
  connect("kiri","flats","convergence","Same month","The two headings share the same month after the departure. The people and places differ.","III · guide, chs. 27 and 43");
  connect("carts","flats","retrograde","Earlier","The narrative turns from the service contest back to the month of the attack.","III · guide, chs. 15, 42–43");
  connect("missing","boys","divergence","Month five","Within one month the mother believes the boys lost and readers see their refuge.","IV · ch. 1 and guide ch. 2");
  connect("boys","araten","convergence","Month seven","The gap from refuge to report spans two month numbers. It gives no exact count of days.","IV · guide, chs. 2 and 4");
  connect("araten","reunion","time-jump","Later","The guide separates news from reunion by many chapters.","IV · guide, chs. 4 and 41");

  const tourNames = ["The roadside crowd","An observer answers","A month returns","From refuge to reunion"];
  const limits = [
    "Read down the printed page at Zudi. During the performance the chorus has already sounded between verses.",
    "The two excerpts allow the order of observations within each scene. The chapter guide supplies Jia’s challenge.",
    "The two dates of the opening night coincide. Later dates follow the chapter guide. The salt flats belong to the children’s journey.",
    "Only the mother’s grief comes from the opening excerpt. The guide supplies refuge, report and reunion. Chapter 2 fixes a scene within this volume.",
  ];
  const eras = [], ticks = [];
  const books = titles.map((title,i) => {
    const subset = events.filter(e => e.books.includes(title));
    const t0 = subset[0].t - .5, t1 = subset.at(-1).t + .5;
    eras.push({id:"vol-" + i, t0, t1, label:title, dates:tourNames[i]});
    ticks.push({ t: (t0 + t1) / 2, label: ["Zudi","Pan and Ginpen","Two shores","The mountains"][i], major: true });
    const urls = [...new Set(subset.flatMap(e => e.refs.map(k => sources[k])))];
    return book(i, urls, limits[i], [{ name: tourNames[i], note: limits[i], stops: subset.map(e=>e.name), refs:urls.map((_,j)=>j) }]);
  });
  return { ...base, id:id + "-timeline", name:"Who knows first?", sources, books,
    note:"A refrain sounds before we read it. An objection precedes an experiment. The children’s month returns on the far shore, then the reader sees their refuge before news reaches Théra.",
    geography:{
      chart:"timeline", archetype:"chronicle", cartouche:[700,40], calendar:"Scenes in reading order · local year and month",
      chronology: {
        basis:"Follow the scenes in reading order. By Pan’s calendar the night in Taten precedes the tavern scene. In Speaking Bones the guide dates the boys’ refuge to month five and Araten’s news to month seven.",
        uncertainty:"The two dates at Taten describe one night. Later month numbers come from a chapter guide and give no exact interval in days. An equal step takes the reader to the next scene however much story time passes.",
        refs:[0,1,3,4,5,6,7],
      },
      scale: { unit:"reading", xLeft:157, xRight:1360, segments:[{t0:0.5,t1:events.length + .5,mode:"linear"}] },
      axis:{ticks}, eras, events, links,
      tracks:[
        {id:show,label:"What appears",sublabel:"A first impression",kind:"thread",tint:"#786548"},
        {id:read,label:"What we see",sublabel:"A closer look",kind:"thread",tint:"#316555"},
        {id:answer,label:"What comes back",sublabel:"A reply or report",kind:"thread",tint:"#9b4232"},
      ],
    },
    places:{regions:{"A month returns":[741,72,395,840],"Théra and her sons":[1094,72,285,840]}},
  };
}

function voices() {
  const sources = [procession,tavern,cave,contest,cast,mountains,refuge];
  const spec = [];
  let volume = 0;
  function put(mark) { spec.push({ ...mark, books:[titles[volume]] }); }
  const text = (x,y,text,size,style="caption",tint="ink") => put({mark:"text",at:[x,y],text,size,style,tint});
  const rule = (points,tint="ink",weight=1) => put({mark:"rule",points,tint,weight});
  function plaque(id,box,title,detail,locator,refs,note,more={}) {
    put({mark:"card",id,box,title,text:detail,locator,refs,note,size:21,...more});
  }
  function join(from,to,name,locator,refs,note,opts={}) {
    put({mark:"link",from,to,id:from+"-"+to,name,locator,refs,note,arrow:"end",weight:2,...opts});
  }

  // A single printed refrain pulls each gap into the chant. The drawn
  // bracket is continuous even where the arrows stop at a gap in the score.
  text(288,222,"I   ·   The road outside Zudi",24,"title");
  text(186,260,"Choir",19,"heading");
  text(454,260,"Crowd",19,"heading","red");
  const verses = [
    ["faca","Faça","North","Rufizo","The singers open with the northern state and its patron Rufizo."],
    ["cocru","Cocru","South","Kana and Rapa","At the sound of their homeland the spectators cheer especially loudly. Their two patrons share one verse."],
    ["amu","Amu","West","Tututika","The singers turn west and invoke Tututika. The chant heard around Cocru belongs here too."],
    ["gan","Gan","East","Tazu","Trade and the sea enter the song in the verse for Gan. The singers turn east."],
    ["haan","Haan","Northwest","Lutho","Even with a parade of banners behind the singers, Haan still has a verse of its own."],
    ["rima","Rima","Centre","Fithowéo","Rima closes the list in the centre. What comes next on the page has already sounded on the road."],
  ];
  const top = 310, step = 93, rail = 376, gap = i => top + step * (i + .5);
  const song = "I · ch. 1, the imperial choir";
  rule([[rail,gap(0)],[rail,788],[330,818]],"red",5);
  verses.forEach(([key,state,direction,patron,note],i) => {
    const y = top + step*i;
    plaque(key,[60,y-32,254,64],(i+1)+"   "+state,direction+" · "+patron,
      song+" · verse "+(i+1),[0],note,{shape:i === 1 ? "round" : "plain", tint:i===1?"teal":"ink", size:23});
    if (i < verses.length-1) {
      const next = verses[i+1][1];
      rule([[114,gap(i)],[rail,gap(i)]],"red",1.5);
      put({ mark:"dot",id:"gap-"+(i+1),name:"After "+state,at:[rail,gap(i)],r:10,shape:"diamond",tint:"red",
        label:"Xana",side:"right",size:23,refs:[0],locator:song+" · chorus",
        note:"Between "+state+" and "+next+", the spectators join the singers in submission to Xana." });
    }
  });
  plaque("xana",[58,818,473,80],"Xana above them all","Printed once after Rima · sung in every gap",song+" · after verse six",[0],
    "A seventh state claims supremacy through the refrain. The page prints it only after Rima, but the crowd joins it between verses. The voices drown out any private misgivings.",
    {tint:"red",line:"double",size:26,weight:2});
  spec.push({mark:"rule",points:[[578,42],[578,913]],weight:1.5});
  for (const y of [345,638]) spec.push({mark:"rule",points:[[612,y],[1350,y]],weight:1});

  volume = 1;
  text(979,72,"II   ·   Who reads whom?",28,"title","teal");
  const pan = "II · ch. 1, beside the stove";
  const anatomy = "II · The Garinafins, Ginpen cave";
  plaque("ink",[632,108,266,72],"Théra sees ink","Calluses on Zomi’s hand",pan,[1],"The stains are under Zomi’s nails. Her fingers bear the marks of practice.",{tint:"teal"});
  plaque("lost",[1065,108,264,72],"A missing pass?","Théra’s deduction",pan,[1],"The hand is evidence of practice. It cannot settle whether Zomi was eligible for the examination.",{shape:"round",line:"dashed",tint:"teal"});
  join("ink","lost","From ink to a pass",pan,[1],"Théra reads the stranger before she knows how the stranger learned to write.",{line:"dotted",tint:"teal"});
  text(981,208,"Later, in the cave at Ginpen",17);
  plaque("falcon",[615,235,190,72],"Atharo compares","A falcon’s sacs",anatomy,[2],"Atharo recognizes an apparent likeness in the organs that might keep the animals aloft.",{shape:"plain"});
  plaque("object",[861,228,237,86],"Zomi objects","Why such short flights?",anatomy,[2],"Zomi tests the explanation against the time a garinafin can actually stay in the air.",{tint:"teal",size:23,weight:2});
  plaque("float",[1150,235,193,72],"One sac rises","Gas still unknown",anatomy,[2],"Atharo releases a tied sac. One floating sac alone cannot identify the gas inside.",{shape:"plain"});
  join("falcon","object","An analogy tested",anatomy,[2],"The expert proposes a comparison and Zomi supplies a counterexample.");
  join("object","float","After the objection",anatomy,[2],"Atharo examines another sac after hearing Zomi’s objection.");

  volume = 2;
  text(979,389,"III   ·   Two spectacles for the diners",27,"title","red");
  const contestScene = "III · guide, ch. 44";
  plaque("kinri",[625,433,202,70],"Kinri Rito","Savo’s Dara name","III · Liu’s cast, Ukyu-taasa",[4],"The two names belong to Goztan’s son Savo Ryoto.",{shape:"plain"});
  plaque("ride",[880,425,238,86],"Fara’s ride","Kikisavo and Afir",contestScene,[3],"According to the guide, Fara turns Kinri’s story into a ride that restaurant patrons can take.",{tint:"teal",size:23});
  plaque("tiphan",[862,535,274,72],"Tiphan’s parade","Mapidéré’s conquest",contestScene,[3],"The rival restaurant turns conquest into a spectacle. It recalls the imperial show at Zudi, years earlier.",{tint:"red"});
  plaque("diners",[1210,468,139,100],"Diners","Ginpen",contestScene,[3],"The guide describes two rival entertainments in the final round. The service carts from chapter 42 belong to the previous contest.",{shape:"round"});
  join("kinri","ride","Kinri tells Fara",contestScene,[3,4],"The guide traces the story to Kinri. Liu’s cast supplies his other name.",{tint:"teal"});
  join("ride","diners","The creation story",contestScene,[3],"Fara’s ride brings the tale to a new audience.",{tint:"teal"});
  join("tiphan","diners","The imperial show",contestScene,[3],"Tiphan gives the audience a different account of how a people began.",{tint:"red"});
  plaque("carts",[623,535,208,72],"Earlier, in service","Carts inspired by Rati","III · guide, ch. 42",[3],"In the guide, Kinri draws on Rati’s inventions to serve diners at the short-staffed Splendid Urn.",{shape:"plain", size:19});

  volume = 3;
  text(979,686,"IV   ·   Who hears of the escape?",28,"title","teal");
  text(838,735,"Month five",20,"heading");
  text(1173,735,"Month seven",20,"heading");
  text(677,791,"Readers",20,"label","teal");
  text(677,879,"Théra",20,"label");
  plaque("boys",[751,754,194,63],"Both boys safe","The refuge","IV · guide, ch. 2",[6],"Within Speaking Bones readers see the boys at Taten-ryo-alvovo in month five.",{tint:"teal",size:20});
  plaque("lost-boys",[751,844,194,63],"Both missing","The mountains","IV · ch. 1, grief after Kiri Valley",[5],"Théra grieves for the boys she knows as Kunilu-tika and Jian-tika.",{shape:"plain",size:20});
  plaque("news",[1060,831,238,83],"Araten’s news","They escaped","IV · guide, ch. 4",[6],"The guide puts the report in month seven. Reunion comes much later, in chapter 41.",{size:22,tint:"teal"});
  join("boys","news","The gap in knowledge","IV · guide, chs. 2 and 4",[6],"The two month numbers differ by two. The guide gives no exact interval in days or path for the news.",{line:"dashed",tint:"teal",via:[[1179,785]]});
  return {
    ...base,id:id+"-voices",name:"Between the verses",sources,
    note:"The crowd supplies Xana’s refrain five times between six verses. Listen for other changes of voice. Zomi turns from a subject of scrutiny into a critic. Fara tells a story she heard from Kinri. News of the boys catches up with Théra only after readers have seen their refuge in Speaking Bones.",
    geography:{chart:"diagram",archetype:"board",cartouche:[292,108],subtitle:"What an audience hears and passes on",spec},
    books:[
      book(0,[procession],"Chapter 1 places the printed refrain after the last verse. The five diamonds represent the gaps between six verses. Private allegiance remains open."),
      book(1,[tavern,cave],"The two excerpts give observations and replies. Ink cannot settle eligibility, and buoyancy alone cannot identify a gas."),
      book(2,[contest,cast],"The guide reports the service and entertainment contests in chapters 42 and 44. Liu’s cast supplies Savo’s two names."),
      book(3,[mountains,refuge],"The opening gives Théra’s grief. The guide identifies the refuge in chapter 2 and the report in chapter 4. The broken line compares what two audiences know."),
    ],
  };
}
