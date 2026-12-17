// node tools/generators/golden-ass.js [data/golden-ass[-VIEW]]
// Count lines including the header in the September 2022 Gutenberg text.
// The four scenes share one ass, including when the priest steps forward.
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON } = require("../kit/write");
const { flat, shores, streams } = require("../kit/map");
const { fitProjection } = require("../fit-projection");
const { shape, box, line, times, arc, ring, group, place, smooth, column, arch, moon, ribbon } = require("../kit/shapes");
const { person, crowd, sack } = require("../kit/figures");
const { plateLimit } = require("../build");
const { compile } = require("../data");
const plate = require("../../data/plates/poetry.json")["the-golden-ass"];
const companion = "golden-ass", title = "The Golden Ass";
const text = plate.sources[0][1];
const rose = "#ad3836", green = "#38644b", gold = "#c49a48", sea = "#28586a";
const paper = "#ffefcb", hide = "#8b7057", dark = "#49352e";
const book = (limits, routes = [], sources = [text]) => [{title, limits, routes, sources}];

function draw(id, make) {
  const dir = process.argv[2] || path.resolve(__dirname, "../../data", id);
  if (path.basename(dir) !== id) return;
  const {anchors, ...sheet} = make();
  const {spec, bytes} = writeSheet(dir, {
    id, title, author:"Apuleius", category:"Literary & historical", companion, sources:[text], ...sheet,
  });
  if (anchors) {
    // The kit measures numeric points before the compiler resolves named ones.
    for (const [name, spot] of Object.entries(sheet.places.settlements)) spot.at = name;
    const route = sheet.land.roads[0].points;
    route[0] = "Corinth";
    route[route.length - 1] = "Cenchris";
    writeJSON(path.join(dir, "land.json"), sheet.land);
    writeJSON(path.join(dir, "places.json"), sheet.places);
    writeJSON(spec, {...JSON.parse(readFileSync(spec, "utf8")), anchors});
  }
  const [world] = compile({spec}).worlds;
  const limit = plateLimit(world);
  assert.ok(bytes < limit);
  console.log(id, bytes, limit);
}

// A tufted tail, long ears and soft muzzle distinguish Lucius even in profile.
// Origin at the ground below his belly. His mouth lies at (92, −69).
function ass(running = false) {
  const hoof = (leg, color) => {
    const [x,y] = leg.at(-1);
    return group(shape(ribbon(leg, 13, 4), "metal", color),
      shape([[x-4,y-3],[x+4,y-3],[x+7,y+3],[x-5,y+3]], "roof", dark));
  };
  const curved = (points, tint, kind = "metal") => shape(smooth(points, 7, true), kind, tint);
  return group(
    hoof([[-35,-49],[-28,-27],running ? [-56,-15] : [-19,-4]], dark),
    hoof([[27,-48],[22,-28],running ? [55,-12] : [18,-5]], dark),
    curved([[-47,-61],[-60,-47],[-63,-27],[-74,-14],[-60,-20],[-57,-45],[-44,-55]], dark),
    curved([[28,-60],[36,-76],[45,-88],[55,-90],[59,-87],[49,-76],[39,-57]], dark),
    curved([[-51,-55],[-39,-66],[1,-62],[26,-65],[50,-88],[67,-89],[79,-81],[90,-76],
      [93,-67],[79,-65],[66,-66],[57,-61],[49,-43],[30,-29],[-6,-27],[-40,-32]], hide),
    curved([[54,-87],[41,-102],[34,-118],[47,-112],[58,-97],[61,-88]], dark),
    curved([[60,-87],[58,-111],[62,-121],[68,-113],[66,-93]], hide),
    curved([[62,-94],[61,-111],[63,-114],[64,-107]], paper, "interior"),
    curved([[76,-78],[88,-79],[96,-74],[95,-66],[85,-65],[77,-68]], paper, "interior"),
    shape(ring(90,-74,2.6,1.9), "roof", dark),
    shape(ring(67,-81,4,3), "interior", paper), shape(ring(68,-81,2.2), "roof", dark),
    hoof([[-37,-44],[-46,-25],running ? [-69,-8] : [-41,-3]], hide),
    hoof([[37,-46],[41,-24],running ? [68,-10] : [45,-3]], hide),
    line([[86,-68],[95,-70]], 1.1),
    line([[-24,-58],[9,-54],[28,-57]], 1.4, "rail", 1.3),
    line([[23,-61],[25,-51],[28,-40]], 1.3, "rail", 1.3));
}

function bloom(x, y, size, tint = rose) {
  const petals = times(30, i => {
    const angle = Math.PI * i / 15;
    const r = size * (0.83 + 0.17 * Math.cos(5 * angle));
    return [x + r * Math.cos(angle), y + r * Math.sin(angle)];
  });
  return group(shape(petals, "roof", tint), shape(ring(x, y, size * 0.32, size * 0.32, 8), "metal", gold));
}

function garland(x,y,r) {
  return group(shape(ring(x,y,r,r,28), "interior", green),
    shape(ring(x,y,r*0.68,r*0.68,24), "interior", paper),
    ring(x,y,r*0.86,r*0.86,10).map(([a,b],i) => bloom(a,b,r*0.32,i%2 ? rose : "#da7053")));
}

function shrub(x, y, tall) {
  return group([-1,0,1].map((dir,i) => {
    const end = x + 27 * dir, height = (tall ? 146 : 84) - 16 * Math.abs(dir);
    return group(shape(ribbon([[x,y],[x+dir*5,y-height/2],[end,y-height]], 5, 2), "roof", green),
      times(4, j => {
        const a = x + dir * (2 + j*4), b = y - height * (0.27 + 0.16*j);
        const w = (j%2 ? 1 : -1) * (tall ? 33 : 19);
        return shape([[a,b],[a+w*0.5,b-14],[a+w,b-16],[a+w*0.7,b-5]], "interior", green);
      }), bloom(end,y-height,11,tall ? "#ce6868" : rose));
  }));
}

function frieze() {
  const y = 760;
  const stable = group(
    column(216,577,24,y-577), garland(216,627,23),
    person(65,y,{scale:6.9,pose:"strike",dress:"robe",tint:sea}),
    shape([[76,643],[52,599],[58,594],[83,641]],"roof",dark),
    place(ass(),146,y-13,{scale:0.73,turn:-19}));
  const garden = group(
    person(326,y-15,{scale:9.2,pose:"walk",dress:"cloak",hold:"sword",tint:sea}),
    person(381,y-14,{scale:9.2,pose:"stand",dress:"robe",tint:dark}),
    place(ass(),357,y,{scale:0.84}),sack(352,y-48,{scale:6}),
    shrub(487,y,false));
  const river = group(
    times(3, i => line(smooth(times(17,j => [558 + j * 14,y+4*i+3*Math.sin(j*1.5+i)])),1.7,"canal")),
    shrub(751,y-7,true),
    person(568,y-5,{scale:8.8,pose:"strike",dress:"robe",tint:sea,hold:"staff"}),
    place(ass(),645,y-3,{scale:0.76}));
  const offering = group(
    crowd(891,723,{w:33,n:5,rows:2,scale:4,tint:"#b89264"}),
    crowd(1309,724,{w:24,n:3,rows:2,scale:4,tint:"#b89264"}),
    place(ass(),985,y,{scale:1.63}),
    person(1248,y,{scale:11,flip:true,dress:"robe",pose:"reach",hair:"#e0bb8e",tint:paper}),
    garland(1162,647,33));
  // Two pairs of scenes let the last, public encounter occupy more room.
  return group(
    shape(box(0,432,1400,528),"masonry",paper),
    place(stable,20,16,{scale:0.8}), place(garden,44,16,{scale:0.8}),
    place(river,-306,361,{scale:0.62}), place(offering,-183,455,{scale:0.49}),
    line([[526,447],[526,937]],1.2), line([[265,496],[265,673]],1,"guide"),
    line([[199,711],[199,902]],1,"guide"), line([[35,691],[492,691]],1.3),
    [[45,130,625],[144,222,625],[301,384,625],[398,482,625],[41,105,835],[119,181,835],[232,369,830],[395,488,830]].map(([a,b,h])=>line([[a,h],[b,h]],1.3)),
    [[137,625],[391,625],[112,835]].map(([x,h])=>shape(ring(x,h,7),"interior",paper)),
    bloom(382,830,11),
    [[48,80],[451,483]].map(([a,b])=>line([[a,460],[b,460]],1.3)),
    bloom(91,460,9), bloom(439,460,9));
}

// Natural Earth v5.1.2 ne_10m_land.geojson. Clip the mainland exterior
// with kit/map.clip at [22.73,37.8,23.21,37.98] and round to five places.
const shore = [
  [23.21,37.98],[23.21,37.96699],[23.18922,37.95881],[23.15943,37.94054],[23.14234,37.93008],
  [23.09409,37.91104],[23.05201,37.92524],[23.04274,37.92194],[23.03484,37.92231],[23.02613,37.92414],
  [23.01515,37.92524],[23.01149,37.91999],[23.01173,37.90852],[23.01027,37.89696],[23.00147,37.89175],
  [22.99513,37.88215],[22.99952,37.8627],[23.01254,37.84756],[23.03224,37.85077],[23.04965,37.84357],
  [23.0735,37.84113],[23.09718,37.84357],[23.11411,37.85077],[23.14625,37.82583],[23.16383,37.81525],
  [23.18238,37.80915],[23.1783,37.8],[22.73,37.8],[22.73,37.98],[22.794,37.98],[22.7964,37.97679],
  [22.80226,37.97362],[22.8213,37.96918],[22.85239,37.9475],[22.8672,37.93952],[22.88266,37.93757],
  [22.8982,37.93977],[22.92237,37.94636],[22.93002,37.9466],[22.93832,37.94595],[22.9463,37.94623],
  [22.95297,37.94941],[22.97315,37.97362],[22.97535,37.97899],[22.9745,37.98],
];

// Natural Earth v5.1.2 has no stream at this scale in this crop. Use the
// geodata.gov.gr lines distributed by ASCSA (Rivers_geodatagovgr.shp).
// Join OBJECTIDs 951+954 (Raizani) and 956+957 (Potamia) upstream first,
// simplify at 0.001 degrees, then round to five places. Snap the latter
// mouth to the nearest Natural Earth coastal vertex.
const channels = [
  [[22.79864,37.83925],[22.79971,37.84198],[22.79768,37.84617],[22.80063,37.85269],
   [22.80547,37.85544],[22.80522,37.85981],[22.80757,37.86157],[22.81211,37.86718],
   [22.81073,37.87341],[22.81267,37.87405],[22.81188,37.87588],[22.81625,37.88032],
   [22.81732,37.88657],[22.81879,37.88662],[22.8175,37.89552],[22.82151,37.90909],
   [22.8256,37.91472],[22.82736,37.92025],[22.8313,37.92396],[22.83005,37.93133],
   [22.83263,37.93853],[22.83126,37.94499],[22.8332,37.94846],[22.83364,37.95303]],
  [[22.88552,37.87377],[22.89736,37.88556],[22.89629,37.88894],[22.90192,37.89903],
   [22.89904,37.90331],[22.90072,37.9058],[22.89969,37.90845],[22.90705,37.91155],
   [22.9099,37.91615],[22.9101,37.92016],[22.92577,37.93182],[22.92652,37.9387],
   [22.92237,37.94636]],
];

// Selected high points from Mapzen Terrain Tiles, skadi/N37/N37E02{2,3}.hgt.gz.
// Join local maxima along each crest. The lines guide illustrative shading.
const crests = [
  // Acrocorinth above the city, then the Oneian Mountains behind Kenchreai.
  [[22.8569,37.8836],[22.8614,37.8867],[22.8697,37.8894],[22.8758,37.8919],[22.8822,37.8919]],
  [[22.9058,37.8686],[22.9139,37.8672],[22.9208,37.8639],[22.9269,37.8658],
   [22.9339,37.8661],[22.9419,37.8639],[22.9472,37.8667],[22.9542,37.8681],
   [22.9611,37.8667],[22.9683,37.8711],[22.9753,37.8725]],
  [[22.8364,37.8519],[22.8472,37.8511],[22.8511,37.8514],[22.8639,37.8517],
   [22.8678,37.8547],[22.8731,37.8528],[22.8786,37.8508]],
];
const uplands = [
  [[22.8297,37.8808],[22.8358,37.8814],[22.8419,37.8742]],
  [[22.9675,37.9000],[22.9736,37.8989],[22.9811,37.8972],[22.9922,37.8989]],
  [[23.0119,37.9469],[23.0211,37.9317],[23.0292,37.9356]],
  [[23.0406,37.9456],[23.0497,37.9419],[23.0594,37.9461],[23.0675,37.9458]],
  [[23.0772,37.9469],[23.0869,37.9469],[23.0961,37.9469],[23.1058,37.9461]],
];

// The Roman numeral before the point denotes Adlington's section. His fifth
// section has a title instead of a numeral and includes the entire inset.
// Latin references have their own, quite different division into books.
const latin = n => "https://www.thelatinlibrary.com/apuleius/apuleius"+n+".shtml";
const editions = nums => [text,...nums.map(latin)];
const references = (sources,section) => section ? [0,sources.indexOf(latin(parseInt(section,10)))] : [0];
function scene(id,place,track,label,locator,note,section) {
  return {id,place,track,label,locator:locator+(section ? " · Latin "+section : ""),note,section};
}

// Each strip follows one continuous thread. Its horizontal spacing gives
// successive scenes, even for sites that cannot be fixed to a modern map.
const journeys = [
  {
    id:"guest", heading:"I–II · Guest", name:"Lucius in Hipata",
    note:"I.1–II.11. A rider walks his horse to give it a rest. By the time he returns from dinner in the dark, he thinks he can defend a stranger’s door with his sword.",
    scenes:[
      scene("ride","Thessaly","body","On foot","I.1 · L326–347",
        "After steep ground and heavy fields Lucius dismounts and takes off the bridle. The pause lets him overhear a quarrel. He catches up with the two riders and asks for the story that might shorten the climb."),
      scene("hipata","Hipata","eyes","The bay windows","I.6 · L778–798",
        "The riders part. An old woman points Lucius to windows between the city gate and a lane. She laughs at the title he gives Milo and tells him how little his wealthy host spends on the household."),
      scene("letters","Milo’s house","hosts","A letter admits him","I.6 · L774–775, 798–831",
        "The maid mistakes the visitor for a borrower. Demeas’s letters secure a welcome from Milo, who puts Fotis in charge of the guest room. The name Corinth belongs here to the sender of the introduction."),
      scene("fish","Fish market","mouth","The fish are lost","I.7 · L850–893",
        "Pythias recognizes Lucius and asks what he paid for his fish. His friend’s campaign against high prices destroys the purchase. Lucius has paid for a supper he can no longer eat."),
      scene("warning","Byrrhena’s","eyes","Diana’s hounds","II.8 · L977–1019",
        "Carved dogs seem ready to spring at Acteon, the hunter changed into a stag for looking at Diana. Beside that image Byrrhena warns Lucius about Pamphiles. He has already accepted lodging under the magician’s roof.","2.4–5"),
      scene("sword","Milo’s gate","body","Three intruders","II.11 · L1525–1548",
        "Leaving Byrrhena’s feast after the tale of the watchman, Lucius loses his light. He attacks three figures at Milo’s door and goes to bed convinced that he has killed men. The audience at tomorrow’s trial will see what he struck."),
    ],
  },
  {
    id:"loot", heading:"III–VI · Spoils", name:"From trial to plunder",
    note:"III.12–VI.23. The crowd sees the skins, Lucius sees the owl and the robbers see a pack animal. The second cave is where they fetch hidden goods after the old woman’s tale.",
    scenes:[
      scene("skins","Theatre","eyes","Only skins","III.12–14 · L1575–1599, 1640–1666, 1740–1759",
        "The crush forces the hearing into the theatre. Lucius recounts how the thieves planned to murder sleepers. Ordered to uncover the dead, he recognizes his sword cuts on three inflated bladders. The spectators leave laughing."),
      scene("hair","Guest room","hosts","Goat hair","III.15 · L1819–1827, 1871–1898, 1904–1927",
        "Fotis explains how the hair she substituted for a young man’s brought the goatskins to the door. Lucius makes seeing her mistress work magic the price of forgiveness. What he knows of the spell comes from Fotis."),
      scene("meadow","Village field","mouth","No grazing","IV.18 · L2137–2154",
        "The thieves unload part of their haul at noon. Released into a meadow, Lucius still cannot eat beside Milo’s ass and his own horse. Their refusal drives him to forage alone, out of sight of the band."),
      scene("drop","Hillside","body","A fallen ass","IV.19 · L2207–2236",
        "Lucius plans to collapse near running water. The other ass falls first. The thieves divide its load, mutilate it and throw it into the valley. Lucius abandons his plan before reaching the imagined place of rest."),
      scene("den","The den","eyes","A lookout hut","IV.19 · L2236–2258",
        "Over a low rise the animals finally shed their packs. Lucius describes wooded slopes, thorny hollows and water descending into the valleys. A tower and fenced sheepfolds mark the approach. The robbers tie the animals at the door.","4.6"),
      scene("cache","Loot cave","hosts","Back for plunder","VI.23 · L3755–3772",
        "After the tale, the strongest thieves drive the animals over hills and valleys to another cave. On the rushed return Lucius falls on a stone. His injured hoof now seems to justify the thieves’ plan to dispose of him."),
    ],
  },
  {
    id:"bride", heading:"VI–VII · Rescue", name:"Charites rides twice",
    note:"VI.23–VII.30. First the captive takes the halter. Later Lepolemus puts her on the same back and conducts her home. The animal’s promised reward turns into hired labour.",
    scenes:[
      scene("fork","Three ways","body","A pull to the right","VI.23 · L3790–3808, 3836–3850",
        "The captive frees the halter from the old woman and mounts. Where three ways meet she pulls right for her father’s house. Lucius knows the thieves took that road. They struggle until the returning men spot them in moonlight."),
      scene("hemus","Den feast","eyes","Hemus unmasked","VII.24–26 · L4015–4020, 4100–4108, 4152–4164",
        "The captive’s pleasure in the recruit first disgusts Lucius. Listening more closely, he recognizes her intended husband Lepolemus under the name Hemus. The others drink and fall asleep. A drug is the ass’s suspicion.","7.12"),
      scene("homecoming","Her father’s","body","A triumphant bray","VII.27 · L4176–4186",
        "Lepolemus sets the girl on Lucius again. As the citizens pour out to see her, Lucius adds a bray loud enough to fill the town. A noise useless for explaining himself can express his joy.","7.13"),
      scene("raid","Cave raid","hosts","Public treasure","VII.27 · L4186–4203",
        "The return to the den is immediate. Citizens load the treasure, kill the sleeping robbers and deliver the spoils to the treasury. On her wedding day Charites orders barley, hay and oats for the ass. He envies the dogs their feast scraps."),
      scene("keeper","Keeper’s mill","mouth","Barley for sale","VII.27 · L4204–4234",
        "The family grants pasture in place of permanent stabling. Lucius hopes for spring roses. Far from town the horsekeeper’s wife makes him grind, hires him to neighbours and sells his barley. At night she offers bran full of stones.","7.15"),
      scene("bear","Woodlot","body","The halter snaps","VII.28–30 · L4272–4279, 4345–4366, 4385–4428",
        "Accused by the boy who overloads him, Lucius faces gelding. The boy ties him to an oak. A bear appears and Lucius bolts. The shepherds reclaim him from a passing rider, whom he cannot clear of killing the boy."),
    ],
  },
  {
    id:"flight", heading:"VIII · Flight", name:"The horsekeeper’s household runs away",
    note:"VIII.32–36. News of Charites sends dependants on the road with their possessions. Lucius gives no city name. At the end of the flight the household sells the animal that carried its goods.",
    scenes:[
      scene("alarm","Castle","hosts","No safe night","VIII.32–33 · L4734–4737, 4749–4776",
        "After the news of the deaths, the horsekeeper packs the animals. People at a castle advise the party to wait until daylight because of wolves. Fear of being caught proves stronger than the warning."),
      scene("dogs","Hamlets","body","Dogs, no wolves","VIII.33 · L4777–4814",
        "Weapons and torches make the column look like a raiding party. There are no wolves in sight. Villagers defending their houses set dogs on the fugitives and shower them with stones until a traveller protests."),
      scene("dragon","Wood","tales","A missing helper","VIII.34 · L4826–4838, 4845–4867",
        "While the travellers treat their wounds, a companion volunteers to rescue someone from a ditch. A searcher reports a dragon devouring him. Lucius hears that report. The party flees without seeing the missing man again."),
      scene("accounts","Lodging","tales","Burnt accounts","VIII.35 · L4880–4901",
        "At the next lodging villagers recount a household catastrophe. An overseer’s wife destroyed the records entrusted to him and died with her child. His master exacted punishment. The company leaves as soon as it hears the story."),
      scene("fatten","City stable","mouth","Three days’ feed","VIII.36 · L4913–4921",
        "The shepherds reach a populous city where they hope to avoid discovery. They keep and feed the animals for three days to increase their value. The next sound Lucius singles out is the crier’s horn.","8.23"),
      scene("auction","Auction","mouth","Seventeen pence","VIII.36 · L4919–4928, 4947–4954, 4963–4971",
        "Buyers probe the ass’s mouth for his age. He bites, the crowd withdraws and the crier later recommends him as harmless. Lucius sells for seventeen pence and goes home with Phelibus. Adlington’s coin names belong to the translation."),
    ],
  },
  {
    id:"syria", heading:"VIII–IX · Grind", name:"The goddess’s carrier and the baker’s ass",
    note:"VIII.36–IX.41. The priests travel with an image and collect food. The village baker who succeeds them owns a working mill. His household and his mill both depend on what their workers are allowed to see.",
    scenes:[
      scene("image","Britunis’s","hosts","Purple robe","VIII.36 · L4988–5019",
        "Phelibus’s company dresses the goddess in purple and sets her on the ass. After several villages the priests perform at Britunis’s house. Even barley given to Lucius goes into the priests’ sack. He must carry his own meal away uneaten."),
      scene("cook","Patron’s house","mouth","Missing venison","VIII.36 · L5051–5069",
        "A patron receives the company. A greyhound has eaten the venison that hung behind the kitchen door, and the cook takes up a desperate suggestion to substitute meat from the visiting ass. Lucius hears the plan before the knife is ready."),
      scene("basin","Locked room","eyes","A test with water","IX.37 · L5088–5098, 5112–5141",
        "Lucius escapes the cook by upsetting a dinner. Shut up under suspicion of madness, he is watched through a crack. A basin of water settles the observers’ doubts when he drinks eagerly. Their test gives him a way out."),
      scene("cup","Marsh lane","hosts","The hidden cup","IX.39 · L5241–5265",
        "Horsemen overtake the priests beyond a lane hemmed in by marshes and ditches. A search turns up a stolen gold cup on the very image Lucius carries. The men are taken back to prison, the cup and goddess to the temple."),
      scene("baker","Bakehouse","body","Round the mill","IX.39 · L5264–5309",
        "A village baker buys the ass to carry corn. After a fine first day, the mill hands beat him into step. Off the harness he studies the chained workers and the wounds of the other animals. He recognizes a possible future for himself.","9.12–13"),
      scene("bin","The bin","eyes","Fingers","IX.41 · L5542–5555",
        "Driven past a hiding place on the way to water, Lucius sees a young man’s fingers at the edge of a bin. One kick forces a cry. The ass exposes his mistress’s lover without a human voice."),
    ],
  },
  {
    id:"show", heading:"IX–X · Display", name:"A gardener, a soldier and two brothers",
    note:"IX.41–X.46. The gardener loses the ass when its shadow gives it away. The soldier sells before leaving on a Roman errand. The brothers’ employer takes Lucius to Corinth by sea and land. No intervening ports are given.",
    scenes:[
      scene("winter","Herb plot","mouth","Frost and leaves","IX.41–42 · L5612–5621, 5633–5652",
        "The baker’s daughter sells the estate. A gardener pays fifty pence, loads Lucius with herbs for the village each morning and rides him back. Cold nights and scant food accompany a purchase the gardener himself finds expensive."),
      scene("shadow","Upper room","eyes","Shadow","IX.43 · L5806–5823, 5845–5859",
        "After fighting a soldier, the gardener hides in a friend’s chest. Lucius is hauled upstairs. Looking through the window at the commotion, he casts a shadow that gives him away. The renewed search finds his owner too.","9.42"),
      scene("arms","Captain’s","hosts","Arms for show","X.44 · L5876–5892",
        "The soldier leads Lucius away carrying a bright helmet, shield and spear. Lucius remarks on how fierce these make him look to passers-by. After several days in a small town he learns a story about the captain’s household."),
      scene("brothers","Brothers’ room","mouth","The best morsels","X.45 · L6136–6168",
        "The soldier sells before taking letters to Rome. A pastry baker and a cook buy Lucius together for eleven pence. Allowed to share their room, he starts with small thefts from their provisions and develops a taste for the best portions.","10.13–14"),
      scene("premium","Parlour","hosts","Four times the cost","X.45 · L6196–6230, 6235–6243",
        "The brothers’ master watches the animal dine and pays four times its cost. A servant trains him to perform. Lucius says he could already do these things, but knows that seeming too clever can be dangerous. His new owner is Thiasus."),
      scene("arena","Games","flowers","Spring in Corinth","X.46 · L6263–6271, 6445–6457",
        "After travelling by land and sea with Thiasus, Lucius attracts paying spectators at Corinth. He dreads the coming public exhibition with a condemned woman. Even here the signs of spring give him hope that he can still find roses."),
    ],
  },
  {
    id:"service", heading:"XI · Service", name:"The initiate goes to Rome",
    note:"XI.47–48. After taking the roses Lucius follows the procession back to the beach. Adlington then gives a family visit and a sea journey. The December arrival has no year. His account of initiation withholds particulars.",
    scenes:[
      scene("vessel","Ship launch","hosts","The ship departs","XI.47 · L6868–6892",
        "Now on foot in human shape, Lucius returns with the procession to the beach where he slept as an ass. The priest purifies a ship. Offerings fill it and the wind takes it out of sight. Lucius goes back with the worshippers."),
      scene("stoles","Isis’s temple","flowers","Twelve stoles","XI.48 · L7050–7067",
        "In the morning the initiate stands on a wooden platform before the goddess. A torch, embroidered beasts and a garland with palm leaves help make him resemble the sun. He can describe this part because the public saw it too.","11.24"),
      scene("family","His family","body","A leave-taking","XI.48 · L7072–7079, 7091–7102",
        "Lucius prays before leaving and takes leave of his priest. He visits parents and friends before packing for another journey at the goddess’s urging. The translation gives no town for this reunion or embarkation point."),
      scene("rome","Rome","eyes","A stranger again","XI.48 · L7100–7108",
        "Adlington gives the arrival in Rome around 12 December. The Latin names the port of Augustus and a carriage for the last stage. Lucius worships at the temple of Isis Campensis, a stranger to the congregation.","11.26"),
      scene("fees","Law court","mouth","A robe for fees","XI.48 · L7143–7158",
        "Having spent much of his money on travel and in Rome, Lucius sells a robe to meet ritual expenses. The priest orders abstinence from animal food. Lucius attends night sacrifices and earns money in court through his Latin."),
      scene("office","Old palace","body","A shaven head","XI.48 · L7178–7194",
        "After the extended fast, Osiris directs Lucius to advocacy. He exercises office with a shaven head. Adlington places him in an ancient palace. The Latin speaks of an ancient college of priests founded in Sulla’s time.","11.30"),
    ],
  },
  {
    id:"aristomenus", heading:"I · Aristomenus", name:"Aristomenus tells the riders of Socrates",
    inset:true, note:"I.2–5. A trader’s story on the road to Hipata. The inn and river belong to his recollection. Lucius hears the account and his fellow traveller rejects it.",
    scenes:[
      scene("cheese","Hippata","tales","No cheese left","I.2 · L399–407 · I.6 · L778–780",
        "Aristomenus says he went to Hippata to buy cheese for resale. Lupus had cornered the supply a day earlier. Adlington also writes Hipata when Lucius reaches the city. The two spellings belong to successive voices."),
      scene("friend","Baths","eyes","Socrates alive","I.2 · L409–443",
        "At the baths the trader scarcely recognizes Socrates in rags. His family at home believes him lost. Aristomenus gives him a garment and leads him in to be washed before taking him to the inn."),
      scene("sponge","Inn","tales","Under the bed","I.5 · L581–602, 619–632",
        "The door bursts in and the upturned bed shelters Aristomenus. From underneath he sees two women at his companion’s side. After Meroe strikes, Panthia puts a sponge in the wound and warns it about running water."),
      scene("dream","Day road","body","A smooth throat","I.5 · L688–722",
        "Socrates wakes, speaks and walks out of town with the trader. Daylight shows no scar. One man would blame the night’s events on wine while the other recalls dreaming of the pain of the knife."),
      scene("stream","Plane tree","mouth","One drink","I.5 · L723–745",
        "Bread and cheese leave Socrates thirsty. At the stream behind their tree, the sponge falls away as his lips touch water. Aristomenus catches the body by the leg and buries his companion on the bank.","1.19"),
      scene("exile","Etolia","tales","A second marriage","I.5 · L747–758",
        "Fearing blame, the trader avoids the main roads and leaves wife and children behind. He says he marries again in Etolia. Back on Lucius’s road the other rider contests the whole story."),
    ],
  },
  {
    id:"raids", heading:"IV · Robbers", name:"A robber accounts for three missing men",
    inset:true, note:"IV.19–20. A second band answers the boast of the men who raided Milo. The speaker’s route through Boeotia explains whose company is missing at supper. Lucius remains with the animals.",
    scenes:[
      scene("nail","Thebes","tales","A nailed hand","IV.19 · L2278–2299, 2303–2335",
        "In the robber’s account, Lamathus reaches through a hole to draw the bolt. Chriseros nails the hand to the doorpost and cries fire. The gang frees its captain at the cost of an arm. He dies during the retreat."),
      scene("window","High window","eyes","A fatal glance","IV.19 · L2335–2357",
        "Alcinus tosses loot down to his companions. His victim makes him think he is enriching her neighbours instead. When he leans out to check, she seizes his heels and sends him through the window."),
      scene("plataea","Platea","tales","A dying menagerie","IV.19 · L2359–2389",
        "The survivors quit Thebes for Platea. Demochares has assembled animals and condemned people for a spectacle, but his costly bears are dying. The opportunity lies in the carcasses now available in the streets."),
      scene("skin","Hired cave","body","The bearskin","IV.20 · L2404–2424",
        "Thrasileon volunteers to wear a bearskin fitted with openings for sight and breath. At a cave hired for the scheme the men devise the accompanying letter, a supposed gift from a friend in Thrace."),
      scene("watch","House gate","eyes","The thief watches","IV.20 · L2455–2465, 2475–2505",
        "The counterfeit bear opens the gates to his band. The narrator stays to watch when dogs attack. Although mortally wounded, Thrasileon keeps up the animal cry. The crowd learns what was inside only in daylight."),
      scene("cachetomb","Roadside tomb","tales","The dead keep faith","IV.20 · L2448–2455, 2460–2463, 2510–2519",
        "The thieves recover the treasure they hid outside the gates. Their speaker credits the dead with guarding it more faithfully than the living could. Back at the den the robbers commemorate their losses and go to sleep."),
    ],
  },
  {
    id:"psyches", heading:"V · Psyches", name:"The old woman’s Cupid and Psyches",
    inset:true, note:"The title at L2639 stands in fifth position. Adlington’s chapter 22 spans material divided among Latin IV–VI. The old woman speaks to the captive. The ass hears her and wishes he could write.",
    scenes:[
      scene("wind","Rock","tales","Zephyrus","V.22 · L2744–2757, 2794–2808",
        "The king consults Apollo about a match for his youngest daughter. The procession leaves Psyches alone on a rock. The wind carries her down by her clothes, easing the descent until she lies on a bed of flowers."),
      scene("lamp","Wood palace","eyes","The lamp","V.22 · L2810–2825, 3168–3179, 3196–3219",
        "In the palace by the river Psyches raises a lamp over the sleeper and discovers Cupid. A drop of oil burns his shoulder. He flies up, she clings to him and falls, and he reproaches her from a cypress.","5.22–24"),
      scene("ceres","Ceres’s shrine","tales","Disordered grain","V.22 · L3380–3418",
        "Looking for her husband, Psyches finds a high temple cluttered with sheaves and tools. She puts them in order before appealing to Ceres for shelter. The places named in her prayer do not mark stages of the search."),
      scene("ants","Venus’s house","hosts","Ants sort the pile","V.22 · L3484–3511, 3514–3534",
        "Venus has the pregnant Psyches beaten and contests the marriage because the pair married in private, across ranks and without parental consent. She presents a heap of mixed seeds to be separated by evening. Ants arrive to undertake the sorting."),
      scene("tenarus","Tenarus","tales","The return fare","V.22 · L3612–3627, 3653–3669",
        "A tower teaches a living traveller how to return. By way of Tenarus, Psyches takes two halfpennies and two honeyed sops to Proserpina. Dog and boatman each need paying again on the way out. She returns with a box.","6.20"),
      scene("wedding","Heaven","flowers","Wedding roses","V.22 · L3691–3696, 3719–3738",
        "Jupiter upholds the union Venus contested and orders Mercury to bring up Psyches. He offers immortality. Roses scent the wedding feast, Venus dances and the tale ends with the birth of Pleasure. The ass still lacks pen and ink."),
    ],
  },
  {
    id:"charites", heading:"VIII · Charites", name:"A household messenger reports the hunt",
    inset:true, note:"VIII.32. The speaker at the shepherds’ fire traces a rejected suitor’s access to the couple and Charites’s pursuit of justice. Lucius stays with the shepherds throughout.",
    scenes:[
      scene("rival","Next city","tales","The rejected suitor","VIII.32 · L4506–4544",
        "A young man arrives at midnight with news from Charites’s household. He goes back to the rejection of Thrasillus, who lives in the next city. Congratulations on her marriage give the disappointed suitor a way back into the family."),
      scene("hunt","Hunt","body","A spear wound","VIII.32 · L4553–4566, 4573–4594",
        "Thrasillus cuts the legs of Lepolemus’s horse and drives his spear into the fallen rider. The wound can pass for a boar’s work. Other hunters emerge from cover to find him already playing the part of a mourner."),
      scene("grief","City streets","eyes","The widow runs","VIII.32 · L4594–4605",
        "At the news Charites runs through the streets, drawing a crowd towards the hunt. Friends and parents pull her away from her husband’s body. It returns to the city for burial."),
      scene("ghost","Widow’s room","tales","The dead man speaks","VIII.32 · L4614–4625, 4634–4649",
        "Charites withdraws and honours an image of her husband shaped like Bacchus. Later, while she sleeps, the dead man appears and identifies the spear of Thrasillus. She conceals what the vision has disclosed."),
      scene("nurse","Night visit","mouth","The nurse’s cup","VIII.32 · L4673–4688, 4710–4714",
        "Thrasillus comes disguised to a midnight meeting. The nurse delays him with talk and a mixed drink. When he sleeps Charites blinds him with a pin from her hair, takes her husband’s sword and runs through the city.","8.13"),
      scene("tomb","Their tomb","tales","A double burial","VIII.32 · L4714–4737",
        "At the tomb Charites explains the vision and her revenge before taking her life. Friends bury her beside Lepolemus. Thrasillus seals himself in with the intention of starving. The account ends before his death is confirmed."),
    ],
  },
];

function coast() {
  const sources = [text, "https://www.thelatinlibrary.com/apuleius/apuleius10.shtml",
    "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
    "https://creativecommons.org/licenses/by/3.0/"];
  const p = flat([0,0,1400,432],[22.774,37.84,23.17,37.95]);
  const anchors = {}, settlements = {};
  const controls = ["Corinth","Cenchris"].map((id, index) => {
    const [,,,source,lon,lat] = plate.places.find(r => r[0] === id);
    sources.push(plate.sources[source-1][1]);
    const at = anchors[id] = p.at(lon,lat);
    settlements[id] = {at, kind:index ? "port" : "city", major:true, offset:index ? [23,26] : [0,-32]};
    return {id,lon,lat,at};
  });
  sources.push(
    "https://www.ascsa.edu.gr/excavations/ancient-corinth/digital-corinth/maps-gis-data-and-archaeological-data-for-corinth-and-greece",
    "https://registry.opendata.aws/terrain-tiles/",
    "https://www.ascsa.edu.gr/uploads/media/hesperia/147578.pdf");
  const ridges = streams(p,crests), hills = streams(p,uplands), rivers = streams(p,channels);
  const [lon,lat] = crests[0][3];
  controls.push({id:"Acrocorinth",lon,lat,at:ridges[0][3]});
  const fit = fitProjection({kind:"equirectangular",controls,barAtLatitude:37.9,scale:{distance:3,units:"km"}});
  assert.ok(fit.maxResidual < 0.1 && !fit.inversions.length);
  const via = [[485,208],[584,221],[636,246],[709,252]];
  const road = {points:[anchors.Corinth,...via,anchors.Cenchris],kind:"road"};
  const passage = {from:"Corinth",to:"Cenchris",via,directed:true,mode:"land"};
  const visits = [];
  function visit(id,place,label,locator,note,refs,links) {
    visits.push({id:"lucius/"+id,place,label,locator,note,refs,links});
  }
  visit("stable","The stable","Hippone’s garland","III.17 · L2026–2052, 2070–2087",
    "Fotis says a rose can reverse the mistake with the ointment. Lucius leaps for the flowers around Hippone’s image on a pillar. The boy who looks after his horse takes the leap for sacrilege and beats him.",[0]);
  visit("garden","The garden","The risk of speech","III.17 · L2091–2098, 2111–2120",
    "Laden with Milo’s goods, Lucius can reach fresh roses. A man who knew the robbers’ secret could betray them. They might kill him for that, or for witchcraft. He chooses hay.",[0],
    [{hash:"#golden-ass-timeline?event=hay",label:"Why he abstains"}]);
  visit("river","The river","A scentless flower","IV.18 · L2147–2180",
    "Alone, he imagines changing in secret. The damask bloom in a distant valley resolves into scentless flowers on long branches by a river. Even knowing that these laurel roses are poisonous, he goes to eat. A gardener intervenes.",[0]);
  visit("gate","Corinth","Through the gate","X.46 · L6263–6271, 6574–6580",
    "People pay to watch him in Corinth. When the spectators look elsewhere he slips through the nearest gate and runs to Cenchris. The line joins the towns schematically. The text gives no road.",[0,2,4],
    [{hash:"#golden-ass-itinerary?item=supper",label:"The brothers spy on him"}]);
  visit("shore","Cenchris","A place apart","X.46 · L6580–6587 · XI.47 · L6603–6605, 6694–6709",
    "He seeks solitude on the sand. At midnight the moon seems to leap from the sea. Isis promises that the people will make way. Adlington prints Carthaginians at L6581, yet names Saronic waters. Latin X.35 connects the port to Corinth, supporting the identification with Kenchreai.",[0,1,2,5]);
  visit("roses","The procession","In full view","XI.47 · L6766–6779, 6807–6832",
    "The people make way as Isis promised. At the priest’s outstretched hand Lucius still has hooves. He eats the garland. Only then do his hands and toes return, as the people look on.",[0],
    [{hash:"#golden-ass-timeline?event=bite",label:"The moment of eating"}]);
  for (const [id,x,y] of [["stable",137,554],["garden",420,554],["river",112,772],["roses",382,772]]) {
    const name = visits.find(v => v.id === "lucius/"+id).place;
    const at = anchors[name] = [x,y];
    settlements[name] = {at,kind:"illustrated",major:true,offset:[0,-59]};
  }
  const breaks = [
    "III.17. Robbers carry off the animals. The garden lies beyond several unnamed towns.",
    "IV.18. A halt in a village precedes Lucius’s search for roses in secret.",
    "IV.18–X.46. Many changes of master intervene. Only the eventual arrival at Corinth by sea and land is placed.",
    null,
    "XI.47. The illustration shows what happens after the dream. The port gives no exact site for the procession.",
  ];
  const passages = breaks.map((reason,i) => reason ?
    {from:visits[i].place,to:visits[i+1].place,directed:true,break:reason} : passage);
  const route = {name:"Lucius and the roses",major:true,refs:sources.map((_,i) => i),visits,stops:visits.map(v => v.place),
    note:"III.17–XI.47. Read the two pairs of pictures from left to right. The only journey at scale is the escape to the coast in X.46, before the final garland."};
  const routes = [route], titles = {}, strips = [];
  const comparisons = {
    fish:["event","table","Another lost supper"],
    warning:["event","owl","The forbidden sight"],
    fork:["event","hemus","Who frees the bride?"],
    keeper:["item","manger","The second mill"],
    auction:["item","stable","Before the sale"],
    image:["item","barley","Where the grain goes"],
    shadow:["item","upstairs","The hiding places"],
    tenarus:["event","secret","Proserpina’s gates"],
    tomb:["event","nightmare","The captive’s dream"],
    office:["item","advocate","Fasting in Rome"],
  };
  sources.push(...[1,2,4,5,6,7,8,9,11].map(latin));
  for (const [i,{id,heading,name,inset,note,scenes}] of journeys.entries()) {
    const y = 492+i*40+(inset ? 32 : 0);
    titles[heading] = [609,y-3,0,15,inset ? "warning" : "chamber"];
    const calls = scenes.map(({id:key,place,label,locator,note,section},j) => {
      const x = 734+j*116;
      const at = anchors[place] = [x,y];
      settlements[place] = {at,kind:"illustrated",offset:[0,-10]};
      const tint = inset ? rose : sea;
      strips.push(shape([[x-5,y],[x,y-4],[x+5,y],[x,y+4]],"interior",tint));
      if (j) {
        const from = scenes[j-1].place;
        const via = [[x-58,y]];
        // Distance is meaningless on the strip. A gap at each unrecorded
        // embarkation prevents a spurious sailing course or invented port.
        const gap = key === "arena" ? "X.46. Thiasus travels by sea and land without a list of intermediate ports."
          : key === "rome" ? "XI.48. Lucius embarks for Rome at an unnamed port." : null;
        if (gap) {
          passages.push({from,to:place,directed:true,break:gap});
          strips.push([-4,4].map(dx=>line([[x-61+dx,y+4],[x-55+dx,y-4]],1.4)));
        } else {
          passages.push({from,to:place,directed:true,mode:key === "wedding" ? "air" : "land",via});
          strips.push(line([[x-108,y],[x-8,y]],1,"guide"));
        }
      }
      const [kind,target,caption] = comparisons[key] || [];
      const view = kind==="event" ? "timeline" : "itinerary";
      const links = target && [{hash:"#golden-ass-"+view+"?"+kind+"="+target,label:caption}];
      return {id:id+"/"+key,place,label,locator,note,refs:references(sources,section),links};
    });
    routes.push({name,note,stops:calls.map(v=>v.place),visits:calls,
      refs:[...new Set(calls.flatMap(v=>v.refs))],tint:inset ? rose : sea});
  }
  const gate = group(
    shape(box(33,213,91,88),"masonry","#ceb382","brick"),
    arch(47,221,63,80,{tint:dark}),place(ass(true),119,301,{scale:0.65}),
    line([[25,303],[187,303]],1.4));
  const surf = group(moon(1200,217,39), times(6, i => {
    const w = 76 - i*8;
    return line(smooth(times(13, j => [1200-w + j*w/6,258+i*7+2*Math.sin(j*1.4+i)])),1.4,"canal");
  }));
  return {
    name:"They make way",sources,anchors,layout:"dense",
    note:"Why walk into a crowd after running from one? In the garden Lucius fears the robbers will see him change. At Cenchris Isis has told the people to make way. Read each lower row from left to right. Open rings mark missed bites. The filled flower marks the one he takes. The upper rows follow Lucius, the lower ones the stories he hears.",
    geography:{chart:"land",panels:{y:[432]},compass:[1301,106],cartouche:[182,40],climate:"none",survey:true,symbolScale:0.78,
      scale:{...fit.scale,label:"3 km at 37.9° N"}},
    land:{coast:shores(p,[shore]),rivers,ridges,hills,roads:[road]},passages,
    scene:group(gate,surf,frieze(),strips),
    places:{settlements,regions:{"The escape":[0,0,1400,432],"Four encounters":[0,432,526,528],"Lucius and his storytellers":[526,432,874,528],"The escape and the roses":[0,0,1400,960]},
      titles:{
        "Through the gate":[100,336,0,18,"chamber"],
        "X.46 · Nobody looks":[100,362,0,16,"chamber"],
        "Flight from the games":[664,130,0,18,"polity"],
        "Acrocorinth":[351,306,-12,17,"range"],
        "Oneian Mountains":[611,377,-3,18,"range"],
        "A shore away from people":[951,323,0,18,"chamber"],
        "X.46 · After sunset":[951,351,0,16,"chamber"],
        "Saronic Gulf":[975,244,0,26,"sea"],
        "XI.47 · Midnight":[1200,336,0,18,"chamber"],
        "Who sees Lucius change?":[265,466,0,19,"polity"],
        "A boy strikes him":[137,649,0,17,"chamber"],
        "He fears the robbers":[391,649,0,17,"warning"],
        "A gardener intervenes":[112,862,0,15,"chamber"],
        "The crowd makes way":[372,862,0,19,"warning"],
        "III.17 · He reaches":[137,673,0,14,"chamber"],
        "III.17 · He abstains":[391,673,0,14,"chamber"],
        "IV.18 · Poisonous laurel":[112,885,0,14,"chamber"],
        "XI.47 · He eats, then toes return":[372,885,0,15,"chamber"],
        "Open rings mark the bites he misses":[264,926,0,17,"chamber"],
        "Lucius · In story order, without scale":[956,457,0,17,"polity"],
        "Journeys he hears about":[956,765,0,17,"warning"],
        ...titles,
      }},
    books:book("The gate, moon and scenes are illustrations. Poses, dress and crowd sizes are imagined. Kenchreai is a likely match. Lucius’s body changes. His inward reform remains disputed. " +
      "Rows give episode order. Paired slashes leave sea routes open. V denotes Adlington’s unnumbered Marriage of Cupid and Psyches. Latin sections differ. " +
      "The upper coast follows modern Natural Earth land. G. Reger and J. McK. Camp II supply the two Pleiades points, projected under CC BY 3.0. " +
      "The Raizani and Potamia follow modern geodata.gov.gr lines via ASCSA, simplified under CC BY. Neither locates the river in Book IV. " +
      "Relief sketches heights sampled from Mapzen Terrain Tiles. Europe terrain data produced using Copernicus data and information funded by the European Union – EU-DEM layers. " +
      "Global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey.",routes,sources),
  };
}
draw(companion,coast);

function sequence() {
  const sources = editions([1,2,3,4,5,6,7,8,9,10,11]);
  const tracks = [
    ["body","Bodies","Shape and speech",sea],
    ["eyes","Eyes","Who looks",green],
    ["flowers","Flowers","Blossoms and branches","#956221"],
    ["mouth","Food","Who eats",rose],
    ["hosts","Households","Hosts and masters","#655247"],
    ["tales","Tales","What reaches Lucius","#615782"],
    ["visions","Visions","Dreams and warnings","#995037"],
  ].map(([id,label,sublabel,tint]) => ({id,label,sublabel,tint,kind:"thread"}));
  const events = [];
  function event(id,track,name,locator,note,kind="milestone",section,inset) {
    const reported = inset || ["wax","serpent","sisters","fleece","eagle","sleep","arrow","tub","slippers","child","convict"].includes(id);
    const date = (reported ? "Tale · " : "")+locator.split(" ")[0];
    events.push({id,track,name,kind,major:kind!=="milestone" || ["garland","promise","bite","hooves","office"].includes(id),books:[title],
      segment:"scenes",date,locator,note,refs:references(sources,section)});
  }
  // The lower map rows mark the same tellers. Put each account at the
  // point where it is heard, without synchronizing the narrated past.
  const onMapOnly = new Set([
    "hipata","meadow","raid","dogs","dragon","accounts","fatten","cook","brothers","family",
    "cheese","friend","dream","exile","window","plataea","skin","cachetomb","ceres","rival","grief",
  ]);
  for (const {scenes,inset} of journeys) for (const e of scenes) {
    if (!onMapOnly.has(e.id)) event(e.id,e.track,e.label,e.locator,e.note,
      ["hemus","shadow","ghost"].includes(e.id) ? "discovery" : "milestone",e.section,inset);
  }
  event("garland","flowers","Fotis brings roses","II.10 · L1240–1244",
    "Fotis showers the bed with flowers and puts a garland on Lucius’s head. He has no need of a cure yet.");
  event("owl","eyes","Through the door","III.16 · L1960–1972",
    "At midnight Fotis shows him where to look. Through a crack in the door he sees Pamphiles become an owl.","discovery");
  event("hooves","body","Hooves","III.17 · L2026–2041 · Latin 3.24",
    "Lucius expects wings. Fingers and toes give way to hooves. He cannot speak to Fotis.","milestone","3.24");
  event("remedy","mouth","Eat a rose","III.17 · L2042–2052",
    "Fotis blames the wrong box and tells him what to eat. He understands every word.","revelation");
  event("pillar","flowers","Pillar roses","III.17 · L2070–2075",
    "Roses hang around the image of Hippone in the stable. He strains his neck and lips to reach them.");
  event("boy","eyes","The boy sees","III.17 · L2075–2087",
    "The boy thinks the ass is spoiling a sacred image. He beats Lucius until the robbers burst in.");
  event("voice","body","Only a vowel","III.17 · L2091–2109",
    "Burdened with stolen goods, he tries to call out to Caesar amid a crowd. He can manage only the opening cry.");
  event("garden","flowers","Fresh roses","III.17 · L2111–2115",
    "His mouth waters at the garden. No one has to bring the roses to him.");
  event("hay","mouth","He chooses hay","III.17 · L2115–2120",
    "The robbers might kill him as a witch or a man who could expose their theft. He deliberately keeps his animal shape.");
  event("alone","eyes","Out of sight","IV.18 · L2147–2159",
    "Alone at last, he hopes he can change unseen. Bright damask flowers seem to grow in a valley.");
  event("laurel","flowers","No scent","IV.18 · L2164–2171",
    "A riverbank replaces the apparent valley. The long branches bear scentless laurel roses, poisonous to beasts. The name is local.","discovery");
  event("danger","mouth","He still tries","IV.18 · L2171–2180",
    "He knows the danger and still goes to eat. A gardener strikes him for devouring the herbs.");
  event("hole","eyes","Brothers spy","X.45 · L6185–6196",
    "Now the eyes at a hole in the door belong to a baker and a cook. They watch the ass eat their supper. Their laughter draws their master.");
  event("table","mouth","At table","X.45 · L6196–6207",
    "The private meal becomes a demonstration. What Lucius chooses to eat has made him a spectacle.");
  event("flight","body","Out of Corinth","X.46 · L6568–6587 · Latin 10.35",
    "The trainer is busy fitting out the bed. Afraid that the animals meant for the condemned woman will kill him too, Lucius slips out through the nearest gate and runs to Cenchris.","milestone","10.35");
  event("promise","flowers","Isis promises","XI.47 · L6694–6709",
    "Isis tells him to reach for the priest’s roses. She says she has instructed the priest in a vision and the people will give Lucius room.");
  event("crowd","eyes","They make way","XI.47 · L6814–6818",
    "Lucius moves gently among the people. They open a path on every side.");
  event("offer","flowers","An open hand","XI.47 · L6818–6820",
    "The priest stops and puts the garland into the ass’s mouth. Lucius still has hooves.");
  event("bite","mouth","He eats","XI.47 · L6820–6822",
    "Lucius trembles as he devours the roses. The reversal begins only after he has eaten.");
  event("toes","body","Hands and toes","XI.47 · L6822–6827",
    "The hair falls away. Skin softens, toes replace hooves and his hands return. His ears shrink and his tail disappears.","revelation");
  event("marvel","eyes","The people marvel","XI.47 · L6828–6832",
    "Those who see the change give thanks to the goddess. They can describe what happened to his body. What can they tell about a change within?");
  event("silence","body","No words yet","XI.47 · L6832–6841",
    "With human shape restored he stands silent. This time he simply cannot decide what to say.");
  event("desire","hosts","Back to Fotis","II.8–9 · L1035–1055, 1063–1085",
    "Byrrhena’s warning sends Lucius back to Milo’s house eager to get closer to magic. Instead of risking an approach to his host’s wife he turns his attention to Fotis, whom he finds preparing food.");
  event("covered","eyes","Eyes covered","IX.40 · L5341–5359",
    "The baker’s wife makes Lucius grind while the other animals eat. The covering on his eyes keeps him from identifying the young man visiting her room, but his new ears give him a way to follow their affairs.");
  event("wax","tales","Wax ears","II.11 · L1331–1354, 1479–1493, 1500–1526",
    "A guest at Byrrhena’s table recalls guarding a body at Larissa. The dead man, called back to speak, says that the guard answered to their shared name. Witches took the living man’s ears and nose instead. Touch exposes the replacements as wax.");
  event("captive","hosts","A ransom","IV.21 · L2544–2564, 2593–2607",
    "The robbers return with a young woman instead of goods. They expect payment from her parents and charge the old woman with comforting her. The captive tells of her approaching wedding. Lucius will learn her name much later.");
  event("nightmare","visions","A stone in a dream","IV.21 · L2611–2634",
    "In the captive’s dream a robber kills her pursuing bridegroom with a stone. The old woman says distress in dreams can foretell happiness. Her attempt to console the girl introduces the story of Cupid and Psyches.");
  event("serpent","visions","A serpent?","V.22 · L2904–2916, 3089–3128",
    "Psyches has promised to leave her husband’s face unseen. Her sisters infer from her inconsistent accounts that she has never seen him. They tell her he is a serpent ready to devour her with her unborn child.");
  event("sisters","body","Sisters leap","V.22 · L3257–3285",
    "Psyches visits each sister and lets her believe that Cupid wants her for his next wife. Each in turn returns to the mountain and jumps, trusting the wind that carried Psyches. Both die on the rocks.");
  event("fleece","flowers","Golden wool","V.22 · L3542–3563",
    "Venus demands wool from dangerous golden sheep. A reed tells Psyches to wait out the heat and gather what the branches have caught. She brings back the fleece in her apron without having to approach the animals.");
  event("eagle","eyes","The eagle’s flight","V.22 · L3568–3588, 3592–3604",
    "From the ridge Psyches sees the water feeding Stix and Cocytus guarded by sleepless dragons. Jupiter’s eagle takes her crystal bottle and brings it back filled. Venus takes this success as a sign of witchcraft.");
  event("sleep","body","Sleep in a box","V.22 · L3655–3658, 3669–3677",
    "Only after reaching daylight does Psyches ignore the tower’s warning. Hoping to make herself beautiful for Cupid, she opens the box. The only thing she can find inside is a sleep so deep it leaves her like a corpse.");
  event("arrow","visions","Cupid wakes her","V.22 · L3679–3695",
    "Cupid slips out through a window, wipes the sleep from his wife’s face and puts it back in the container. A touch of his arrow wakes Psyches. She delivers the gift to Venus while he takes their case to Jupiter.");
  event("accused","tales","The wrong suspect","VII.24 · L3916–3949",
    "An informer says the town holds Lucius responsible for the robbery at Milo’s. The letters, his affair with the maid and the disappearance of his horse have all acquired incriminating meanings. His servant has been tortured without confessing.");
  event("reprieve","hosts","A sale proposed","VII.25 · L4081–4107",
    "The new recruit argues that a profitable sale will serve the thieves better than killing both captives. The men deliberate and untie the girl. Her smile puzzles the ass, who still takes the supposed bandit at his word.");
  event("mother","eyes","The boy’s mother","VII.31 · L4445–4467, 4476–4488",
    "The shepherds put off killing Lucius until morning. The boy’s mother finds him at the manger. Convinced he abandoned her son to thieves, she punishes him with the bar from the stable door. He survives the immediate attack.");
  event("cry","body","Another vowel","VIII.36 · L5025–5044",
    "Again Lucius can only make the first sound of his intended protest. This time it works. Men searching for a stray ass mistake him for theirs and burst in on the priests. When the story circulates the priests have to move on.");
  event("tub","tales","A tub for sale","IX.37–38 · L5145–5149, 5163–5173, 5188–5208",
    "Lucius passes on a story picked up in town. A hidden lover becomes a customer supposedly testing a tub for cracks. The husband cleans it for him and even carries it to the buyer’s inn. This concealment succeeds where the miller’s bin will fail.");
  event("slippers","tales","The lost slippers","IX.41 · L5434–5445, 5450–5473",
    "In a tale at the mill, two slippers left under a bed put the bribed servant Myrmex at risk. Their owner Philesiterus meets the angry husband and claims that Myrmex stole them at the baths. The evidence survives, its meaning reversed.");
  event("widow","visions","A daughter’s dream","IX.41 · L5595–5621",
    "The workers break into a silent room and find the baker hanging. His daughter arrives next morning saying she knew of the death through an apparition of her father. She sells the estate after nine days, bringing the ass back to market.");
  event("omens","visions","Blood at dinner","IX.42 · L5654–5678, 5749–5772",
    "The gardener goes seven miles for a promised gift. During dinner blood bursts from the ground. News follows of a land dispute that has cost the host his sons. After his death too, the gardener rides away without the promised provisions.");
  event("child","tales","Mandrake","X.44 · L5995–6015, 6092–6123",
    "At the manger Lucius hears about a trial. He omits the speeches. A physician explains that he gave a sleeping draught in place of poison. The father opens the tomb and finds the boy waking. The accusation against the other son collapses.");
  event("convict","tales","The last accuser","X.46 · L6313–6325, 6412–6447",
    "A condemned woman has been chosen for a public coupling with Lucius. He reports how she poisoned her daughter and a physician’s widow. The widow lived long enough to reach the judge and tell him what had happened. The sentence calls for wild beasts.");
  event("paris","eyes","Paris on stage","X.46 · L6470–6486, 6499–6505, 6531–6541",
    "A wooden mountain rises in the theatre. Juno offers Paris rule over Asia, but he gives the apple to Venus. Watching the performance, Lucius breaks off to address lawyers about the sale of judgements. He will later plead cases himself.");
  event("moon","visions","A moon at sea","XI.47 · L6603–6621, 6650–6668, 6672–6687",
    "Lucius wakes in moonlight, plunges into the sea seven times and prays. The figure who appears wears a dark robe scattered with stars and framed in flowers. She lists the names under which people worship her and identifies herself as Isis.");
  event("horse","visions","Candidus","XI.48 · L6945–6963",
    "A dream announces the return of a servant called Candidus. It takes the arrival of a servant leading the recovered white horse to make the name intelligible to Lucius. The animal lost at Milo’s has found its way back too.");
  event("fast","mouth","A ten-day rule","XI.48 · L6994–7012, 7020–7029",
    "The goddess names the priest Mythra and gives Lucius the long-awaited date. After bathing and returning to the temple he undertakes ten days without animal flesh or wine. For once his own consent governs the restrictions on his diet.");
  event("secret","tales","What he withholds","XI.48 · L7032–7048",
    "The public leaves. Lucius warns his reader of the danger of hearing what he may not say. He reports approaching Proserpina’s gates and seeing the sun at midnight. Unlike the old woman’s directions for Psyches, his account supplies no route to follow.");
  event("asinius","hosts","Asinius Marcellus","XI.48 · L7110–7126, 7130–7146",
    "A call to serve Osiris troubles a man already initiated into the rites of Isis. The mark on a priest’s foot helps him recognize Asinius Marcellus. The priest has also had a message, about a poor man from Madura. The cost now holds Lucius back.");
  event("third","visions","A third call","XI.48 · L7160–7176",
    "A further summons makes Lucius question the advice he received before. Osiris assures him in sleep that the calls are distinctions and explains the need for ritual dress at festivals. This is the answer Lucius reports to his doubts.");
  // Some notes first cite a much earlier detail for context. Position the
  // revelation or payment itself, so the consequence follows its cause.
  const actionLine = {lamp:3168,hemus:4152,premium:6215,arena:6453};
  const start = e => actionLine[e.id] ?? +e.locator.match(/L(\d+)/)[1];
  events.sort((a,b) => start(a)-start(b));
  events.forEach((e,i) => e.t = e.readingOrder = i+1);
  const get = id => events.find(e => e.id === id);
  const links = [
    ["sword","skins","Public trial","Three apparent deaths bring Lucius before an audience that sees the slashes on the skins."],
    ["pillar","boy","Interruption","The boy sees him reaching for the flowers and stops him."],
    ["garden","hay","Refusal","The roses are good. Lucius fears the robbers."],
    ["nightmare","wind","Consolation","To ease the captive’s fear the old woman tells her of another bride separated from her family."],
    ["hemus","homecoming","Escape","Once the robbers have fallen asleep, Lepolemus takes Charites out on Lucius’s back."],
    ["tomb","alarm","New masters","Hearing of the deaths, the household prepares to flee rather than face new owners."],
    ["cup","baker","Confiscation","The arrest removes the priests. Their ass goes back on sale and leaves with a baker."],
    ["widow","winter","Estate sale","The baker’s death and his daughter’s sale of the property bring Lucius to the gardener."],
    ["shadow","arms","Discovery","The searchers find both fugitives. The soldier takes the animal and the gardener’s fate passes out of view."],
    ["promise","crowd","Safe passage","The people do what Isis said they would."],
    ["offer","bite","The garland","The priest delivers what Lucius failed to reach in the stable."],
    ["bite","toes","After eating","Only the bite fulfils the condition Fotis gave him."],
    ["asinius","fees","The cost of service","Once Lucius has found the priest, the expense of the next rite forces him to part with a robe."],
  ].map(([from,to,label,note]) => ({from,to,label,kind:"causal",books:[title],
    locator:get(from).locator+" · "+get(to).locator,note,refs:[...new Set([...get(from).refs,...get(to).refs])]}));
  const ticks = ["ride","warning","owl","garden","den","nightmare","lamp","tenarus","cache","hemus","hunt","auction","cup","shadow","hole","paris","moon","bite","horse","rome","office"]
    .map(id => ({t:get(id).t,label:get(id).locator.split(" ")[0],major:true,segment:"scenes"}));
  const headings = [
    ["guest","ride","The guest"],
    ["need","owl","The first hooves"],
    ["den","drop","In the den"],
    ["psyches","wind","Cupid and Psyches"],
    ["danger","cache","Two escapes"],
    ["hunt","hunt","Hunt"],
    ["work","alarm","Households for sale"],
    ["show","arms","On show"],
    ["cure","moon","The crowd gives way"],
    ["orders","vessel","Orders of service"],
  ];
  const edge = i => i===0 ? 0 : i===headings.length ? events.length+1 : get(headings[i][1]).t-0.5;
  const eras = headings.map(([id,,label],i)=>({id,t0:edge(i),t1:edge(i+1),label,segment:"scenes"}));
  const chronology = {
    basis:"Read in Adlington’s order from the first ride in Thessaly to Lucius’s Roman office. A chapter follows the numeral for each section. V stands for the unnumbered Marriage of Cupid and Psyches. The Latin books divide that story differently.",
    travel:"The plot pauses while people tell stories. The dates marked Tale place the accounts of Aristomenus, the other robbers, the old woman and the household messenger where Lucius hears them. Use the map for each teller’s own sequence.",
    uncertainty:"Equal steps measure neither years nor days. The stone in the captive’s dream belongs to a different death from the spear wound reported after her marriage. The ritual at Proserpina’s gates is Lucius’s partial account.",
    refs:sources.map((_,i)=>i),
  };
  const readings = [
    ["What Lucius can do","I.1–XI.48. A man can ask for a story. An ass can listen but has neither pen nor ink. In the last chapter Lucius can speak and chooses what to withhold.","ride fish warning sword skins owl hooves voice den wedding fork hemus bear cry shadow hole table flight promise crowd offer bite toes marvel silence secret office"],
    ["What the audience sees","II.8–XI.48. Begin with a spectator of carved figures and end with a man who stands like a statue before a public audience. Between them, compare the two doorways and the scrutiny of buyers.","warning wax skins owl boy alone auction basin shadow hole premium paris flight crowd marvel stoles"],
    ["The price of a meal","I.7–XI.48. Lucius pays for fish a friend destroys. He later carries barley the priests keep for themselves. Trace the owners who turn diet into evidence of value, sanity or training, then the rules Lucius chooses to observe.","fish garland remedy garden hay danger keeper auction image basin baker winter hole table premium bite fast fees"],
    ["Two brides","IV.21–VIII.32. The bride in the tale gains immortality at her wedding. The girl hearing that ending survives captivity to marry, only to lose her husband to a rival.","captive nightmare wind serpent lamp sisters ants fleece eagle tenarus sleep arrow wedding fork reprieve hemus homecoming hunt ghost nurse tomb"],
    ["The power of a report","I.5–X.46. What a sleeper, a traveller or a servant says can discredit a magician, implicate a fugitive, rescue a defendant or condemn a killer. Lucius tells us how little of the captain’s trial he could have heard for himself.","sponge stream wax hair nail watch accused mother ghost tub slippers widow child convict"],
    ["After the roses","XI.47–48. Isis promises more than a cure. Separate public sights from dreams and ritual disclosures, then follow the expense and work that accompany a new religious office.","moon promise offer bite toes silence vessel horse fast secret stoles rome asinius fees third office"],
  ].map(([name,note,ids])=>{
    const selected = ids.split(" ").map(get);
    assert.ok(selected.every((e,i)=>!i || e.t>selected[i-1].t),name);
    return {name,note,stops:selected.map(e=>e.name),refs:[...new Set(selected.flatMap(e=>e.refs))]};
  });
  return {
    name:"When do the hooves go?",sources,
    note:"From the first errand in Thessaly to public office at Rome, follow what Lucius can say and what his listeners will believe. At the procession look for the crowd to move before he takes a bite.",
    geography:{chart:"timeline",archetype:"chronicle",cartouche:[700,41],calendar:"Selected scenes",
      chronology,tracks,eras,events,links,axis:{ticks},
      annotations:[
        {at:[725,434],width:160,title:"Roses in prospect",text:"VII.27. The family offers pasture. Lucius imagines the roses he could find in spring. Instead he gets bran with stones in it."},
        {at:[315,754],width:138,title:"An ass without ink",text:"V.22. Unable to write the tale down, Lucius still passes it on to the reader."},
        {at:[752,851],width:153,title:"Two deaths?",text:"IV.21 and VIII.32. A stone kills the bridegroom in the captive’s dream. The messenger says he died by the spear.",kind:"warning"},
        {at:[213,853],width:214,title:"Two doorways",text:"Compare III.16 with X.45. The brothers take the place of the curious guest at a hole in the door. Lucius has become the one worth watching."},
      ],
      scale:{unit:"scene",xLeft:163,xRight:1360,segments:[{id:"scenes",mode:"linear",t0:0,t1:events.length+1,weight:1}]},
      dynamic:{defaultProjection:"story",projections:["story"],timeUnit:"Scene",bookOrder:[title],presets:[
        {id:"all",label:"All scenes",projection:"story"},
        {id:"eating",label:"Sight to bite",projection:"story",trackIds:["flowers","mouth"]},
        {id:"watching",label:"Who watches?",projection:"story",trackIds:["body","eyes"]},
        {id:"voices",label:"Reports and visions",projection:"story",trackIds:["tales","visions"]},
        {id:"owners",label:"Who feeds him?",projection:"story",trackIds:["mouth","hosts"]},
      ]}},
    books:book("Chapters follow Adlington. Line counts include the Gutenberg header. The dates give reading order. Latin references give book and section in a separate text. The stage mountain belongs to the judgement of Paris. Only the ass escapes from Corinth to the shore.",readings,sources),
  };
}
draw("golden-ass-timeline",sequence);

function itinerary() {
  const sources = editions([8,9,10,11]);
  const panels = [
    {id:"flight",label:"In flight",unit:"step"},
    {id:"sale",label:"For sale",unit:"day"},
    {id:"masters",label:"New masters",unit:"step"},
    {id:"escape",label:"At liberty",unit:"step"},
  ];
  // The station card describes the site. Its marker tells what happened
  // there and whether a time can be assigned to it.
  const setting = {
    leave:"Women, children and small animals share the load with the family’s property. A wooded mountain lies between this household and the castle.",
    wolves:"The castle stands beyond the wooded mountain in open country. The drivers have to decide whether a large armed party can make a night crossing safely.",
    lodging:"The village lodging belongs to the household in the villagers’ story. The travellers’ prompt departure follows a night there and the report of a servant’s death.",
    stable:"The shepherds see two attractions in the crowded city. It promises anonymity and plentiful provisions. They can keep the animals under cover until the sale.",
    market:"The animals leave the stable for a public sale announced by a horn. Gentlemen have already taken the horses when the remaining buyers turn their attention to the ass.",
    barley:"The performers find an audience indoors after passing through a string of villages. Lucius compares his laden back with both a granary and a shrine.",
    water:"The patron’s table offers refuge from the kitchen. At the locked chamber the door separates the watchers from a creature they now fear may be dangerous.",
    mill:"A thorny way separates the sale from the baker’s village. The animals already at the bakehouse turn the mill day and night. Rest on arrival proves exceptional.",
    manger:"Lucius can see chains and scars on the workers. The horses at this same manger carry their own record of beatings on their ribs and of the harness on their necks.",
    herbs:"The gardener alternates between walking and riding on the round trip. At home the gardener works the plot while Lucius can rest until the next load.",
    guest:"The promise of corn, oil and wine calls for both sacks and bottles. The seven miles belong to this special errand, separately from the usual morning trip.",
    upstairs:"The hiding places are on different scales. A chest can conceal the gardener. For the ass, the rescuers need a whole room and a way to haul him up the stairs.",
    captain:"The approach runs over level fields. The shining shield and helmet hanging on either side of the ass are meant to impress travellers who pass the soldier.",
    supper:"The brothers keep provisions in a common room. The animal is the third member of their household and the last suspect when the best portions start disappearing.",
    parlour:"Here the ass eats before an invited audience. Beef with vinegar, birds with pepper and fish with sour juice test how far his tastes depart from ordinary fodder.",
    audience:"Closed gates give the owners a way to charge the crowds. Thiasus returns to his own city to find the ass attracting more attention than he does.",
    gate:"The trainer has a bed to prepare and the spectators have a display to watch. The nearest gate gives the unguarded animal a way out of the theatre.",
    sand:"Adlington’s Cenchris offers both an international harbour and enough empty sand for a fugitive to avoid other people. Lucius chooses his sleeping place after sunset.",
    flowers:"The high priest carries a garland in one hand and a musical instrument in the other. He halts to let Lucius take the remedy in the middle of the procession.",
    initiate:"A wooden platform stands before the image of Isis. The initiate wears a garland with palm leaves and carries a lighted torch where everyone can see him.",
    advocate:"The newly arrived Lucius is a stranger to the temple of Isis Campensis. A call to the service of Osiris follows. Court earnings and a new office anchor Lucius in the city.",
  };
  const stations = [], samples = [];
  function stop(id,place,sublabel,panelId,label,kind,locator,note,days,section) {
    if (section) locator += " · Latin "+section;
    const panel = panels.find(p => p.id === panelId);
    const row = stations.length+1, stationId = "at-"+id;
    stations.push({id:stationId,name:place,row,sublabel,note:locator+" · "+setting[id]});
    const position = days ? 0 : 1 + samples.filter(s => s.panelId === panelId).length;
    samples.push({id,stationId,place,row,order:row,panelId,unit:panel.unit,clock:panel.label,travelerId:"lucius",
      label,kind,position,...(days && {end:days}),books:[title],evidence:"primary",locator,note,refs:references(sources,section)});
  }
  stop("leave","The horsekeeper","A household flees","flight","A heavy load","departure","VIII.33 · L4749–4757",
    "Lucius carries a share of the fleeing household’s goods. Their weight seems light to an ass glad to escape with his life.");
  stop("wolves","The castle","Near midnight","flight","They push on","departure","VIII.33–34 · L4755–4798, 4826–4833",
    "The drivers hear a warning about wolves but fear pursuit and leave near midnight. The proposed overnight halt falls through. Villagers mistake them for robbers and set dogs on them. In a wood they stop to treat their wounds.");
  stop("lodging","A village","A grim story","flight","No delay","departure","VIII.35 · L4879–4885, 4897–4901",
    "The villagers tell of the punishment of a servant. The travellers leave this lodging at once.");
  stop("stable","An unnamed city","Before the market","sale","Fed for sale","dwell","VIII.36 · L4913–4921",
    "The shepherds hope to hide in the city. For three days they feed the animals in a stable to make them look more valuable. Then the crier sounds his horn.",3,"8.23");
  stop("market","The market","The crier","masters","A buyer’s fingers","stop","VIII.36 · L4919–4928, 4963–4968",
    "One buyer too many puts his fingers into Lucius’s mouth to test his age. Lucius bites. Customers draw back, but the sale goes through at seventeen pence and Phelibus takes him home.");
  stop("barley","Britunis’s house","A gift intended for Lucius","masters","Barley withheld","stop","VIII.36 · L4991–4999, 5012–5019",
    "Loaded with the purple-clad image, Lucius carries the Syrian goddess through several villages. Somebody adds barley for the ass to the gifts for the priests. The priests bag it with the rest. He ends up carrying both goddess and dinner.");
  stop("water","A locked room","After a night inside","masters","He drinks","stop","VIII.36 · L5051–5069 · IX.37 · L5088–5141",
    "The cook wants meat to replace stolen venison. Lucius escapes the knife by disrupting dinner. Others now suspect madness. They watch him through a crack until an eager drink from a basin of water satisfies them.");
  stop("mill","The bakehouse","A village baker","masters","Corn to grind","arrival","IX.39 · L5247–5276",
    "A stolen cup costs the priests their freedom. A baker buys Lucius to carry corn. The asking price rises by seven pence. We learn no sum paid. He eats well the first day and grinds the next.");
  stop("manger","Mill manger","A respite from labour","masters","He looks first","stop","IX.39–40 · L5285–5309, 5342–5358",
    "At the manger the hungry ass delays his own meal to inspect the workers and animals around him. Later the baker’s wife makes him grind while the other beasts feed.",null,"9.12–13");
  stop("herbs","Garden to village","Each morning","masters","Herbs to sell","stop","IX.41–42 · L5619–5621, 5633–5641",
    "The baker’s daughter sells the estate after nine days. A gardener buys Lucius for fifty pence. He carries herbs out and the gardener back every morning. Neither interval gives the full stay.");
  stop("guest","A visitor’s town","Seven miles out","masters","Empty sacks","departure","IX.42 · L5654–5667, 5763–5772",
    "The gardener has sheltered a man from the rain. He rides out with sacks and bottles to collect corn, oil and wine in return. Disaster overtakes the host’s family during dinner. The distance to town gives no duration for the visit.");
  stop("upstairs","A friend’s house","After the fight","masters","A shadow","stop","IX.43 · L5806–5823, 5845–5859",
    "After a fight with a soldier, the gardener hides in a chest. His friend conceals the ass upstairs. Lucius casts a shadow at the window. The search resumes and the gardener goes to prison.",null,"9.42");
  stop("captain","A small town","The soldier","masters","A few days","arrival","X.44 · L5876–5892",
    "The soldier loads him with military gear and lodges at a captain’s house. Lucius learns of a crime after a few days there. He gives no exact count.");
  stop("supper","The brothers’ room","A baker and a cook","masters","No hay","sighting","X.45 · L6136–6153, 6174–6196",
    "A pastry baker and a cook pay eleven pence for Lucius. He thrives without hay. Through a hole the brothers see him eating their supper.",null,"10.14–15");
  stop("parlour","The parlour","The brothers’ master","masters","He eats again","stop","X.45 · L6196–6207, 6214–6224, 6235–6243",
    "The master brings him to table and pays the brothers four times their cost. Lucius gives us the name Thiasus later. Three days are planned for the games. They tell us nothing about the length of this stay.");
  stop("audience","Corinth","After sea and land","masters","Pay to watch","arrival","X.45–46 · L6235–6243, 6263–6271",
    "Thiasus arrives in Corinth with the ass. People crowd around Lucius and pay to see his tricks. The intervening journey has no list of ports.");
  stop("gate","The games","Nobody watching","escape","Through the gate","departure","X.46 · L6445–6457, 6568–6580",
    "Spring briefly brings hope of roses, but the woman chosen for his next appearance has been condemned to the beasts. Fearing their teeth and seeing the audience distracted, Lucius slips through the gate.",null,"10.35");
  stop("sand","Cenchris","After sunset","escape","An empty shore","arrival","X.46 · L6580–6587",
    "The harbour is busy. Lucius chooses a secluded stretch of sand and falls asleep.");
  stop("flowers","The procession","Among the people","escape","Roses at last","stop","XI.47 · L6694–6709, 6807–6832",
    "Isis has told him what the people will do. This time he can eat in full view and leave the shape in which the shepherds sold him.");
  stop("initiate","Isis’s temple","The morning display","escape","Festival meal","stop","XI.48 · L7020–7029, 7050–7068",
    "Lucius abstains from wine and animal food before initiation. A public appearance in twelve stoles follows the secret rite and precedes feasting. The ten days of restraint specify a rule for eating, without dating his arrival or his departure.",null,"11.24");
  stop("advocate","Rome","In service to Osiris","escape","He chooses to fast","arrival","XI.48 · L7100–7121, 7153–7164, 7178–7194",
    "Lucius sails for Rome, arriving around 12 December in Adlington. By the third summons he chooses to extend a prescribed fast. He ends the book in office with a shaven head.",null,"11.30");
  const name = "Who feeds the ass?";
  return {
    name,sources,
    note:"The shepherds feed Lucius to sell him. The brothers find that he feeds himself. Their master pays to acquire a spectacle. By the time Lucius can eat freely in a crowd, he has escaped his master.",
    geography:{chart:"diagram",archetype:"itinerary",kicker:"Apuleius · Books VIII–XI",
      subtitle:"From the first load to Rome",edition:"William Adlington · Gutenberg 1666",
      spec:{title:name,work:title,edition:"William Adlington",ordinate:"stop-sequence",stations,panels,samples,
        travelers:[{id:"lucius",name:"Lucius",color:rose,note:"Follow the ass through changes of master and the escape from the games."}],
        colophon:"The three days before the sale stand alone. Each other stretch shows selected stops in order.",
        notes:["VIII.36. The animals feed for three days before the sale.",
          "X.45 and XI.48. Neither three days of planned games nor ten days of fasting measures a stay."]}},
    books:book("Steps follow selected stops in Adlington, VIII.33–XI.48. Each new stretch begins afresh. Only the halt before the market has a measured bar. The dates of the estate sale and the games cannot tell us how long Lucius stayed with a master. The ten-day rules govern diet and leave the length of residence open.",[],sources),
  };
}
draw("golden-ass-itinerary",itinerary);
