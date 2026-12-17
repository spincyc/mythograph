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
const cite = (locator, note) => ({locator, note, refs:[0]});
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
  // The lower register is a paper frieze, outside the coastal projection.
  const frame = group(
    shape(box(0,432,1400,528),"masonry",paper),
    [267,537,803].map(x => group(
      line([[x,565],[x,786]],1.1,"guide"),
      shape([[x,541],[x+4,551],[x,561],[x-4,551]],"metal",gold))),
    [1,-1].map(dir => {
      const x = n => 700 + dir*n;
      return group(
        line([[x(304),478],[x(633),478]],1.3),
        [313,332,351].map((n,i) => [-1,1].map(d => shape(
          [[x(n),478],[x(n+10),478-d*(10-i*2)],[x(n+24),478-d*(14-i*2)],[x(n+14),478-d*3]],
          "interior",green))),
        bloom(x(292),478,13));
    }));
  // Open rings register the three missed bites, then one filled rosette.
  return group(frame,stable,garden,river,offering,
    [[46,252],[291,518],[822,1355]].map(([a,b])=>line([[a,y+5],[b,y+5]],1.4)),
    [[70,140],[162,393],[415,652],[674,1069],[1111,1330]].map(([a,b]) => line([[a,866],[b,866]],1.4,"guide")),
    [151,404,663].map(x => shape(ring(x,866,10), "interior", paper)),
    bloom(1090,866,21));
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
  for (const [id,x] of [["stable",151],["garden",404],["river",663],["roses",1090]]) {
    const name = visits.find(v => v.id === "lucius/"+id).place;
    const at = anchors[name] = [x,669];
    settlements[name] = {at,kind:"illustrated",major:true,offset:[0,-128]};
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
    note:"III.17–XI.47. Read the encounters below from left to right. The only mapped journey is the escape to the coast in X.46, before the final garland."};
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
    note:"Why walk into a crowd after running from one? In the garden Lucius fears the robbers will see him change. At Cenchris Isis has told the people to make way. The open rings mark three missed bites. The flower marks the one he takes.",
    geography:{chart:"land",panels:{y:[432]},compass:[1301,106],cartouche:[182,40],climate:"none",survey:true,symbolScale:0.78,
      scale:{...fit.scale,label:"3 km at 37.9° N"}},
    land:{coast:shores(p,[shore]),rivers,ridges,hills,roads:[road]},passages,
    scene:group(gate,surf,frieze()),
    places:{settlements,regions:{"The escape":[0,0,1400,432],"Four encounters":[0,432,1400,528],"The escape and the roses":[0,0,1400,960]},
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
        "Who sees Lucius change?":[700,486,0,30,"polity"],
        "A boy strikes him":[151,811,0,20,"chamber"],
        "He fears the robbers":[404,811,0,20,"warning"],
        "A gardener intervenes":[663,811,0,19,"chamber"],
        "The crowd makes way":[1090,809,0,29,"warning"],
        "III.17 · He reaches":[151,914,0,17,"chamber"],
        "III.17 · He abstains":[404,914,0,17,"chamber"],
        "IV.18 · Poisonous laurel":[663,914,0,17,"chamber"],
        "XI.47 · He eats, then toes return":[1090,916,0,22,"chamber"],
      }},
    books:book("The gate, moon and four scenes illustrate Adlington’s narrative outside the map scale. Poses, clothing and the number of onlookers are imagined. Kenchreai is a likely match. The change of body is plain, the extent of inward reform disputed. " +
      "The upper coast follows modern Natural Earth land. G. Reger and J. McK. Camp II supply the two Pleiades points, projected under CC BY 3.0. " +
      "The Raizani and Potamia follow modern geodata.gov.gr lines via ASCSA, simplified under CC BY. Neither locates the river in Book IV. " +
      "Relief sketches heights sampled from Mapzen Terrain Tiles. Europe terrain data produced using Copernicus data and information funded by the European Union – EU-DEM layers. " +
      "Global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey.",[route],sources),
  };
}
draw(companion,coast);

function sequence() {
  const tracks = [
    ["body","Lucius","Shape and speech",sea],
    ["eyes","Eyes","Who looks",green],
    ["flowers","Flowers","What he sees","#956221"],
    ["mouth","Mouth","What he eats",rose],
  ].map(([id,label,sublabel,tint]) => ({id,label,sublabel,tint,kind:"thread"}));
  const events = [];
  function event(id,track,name,locator,note,kind="milestone") {
    const t = events.length+1;
    events.push({id,track,name,t,readingOrder:t,kind,major:true,books:[title],
      segment:"scenes",date:locator.split(" ")[0],...cite(locator,note)});
  }
  event("garland","flowers","Fotis brings roses","II.10 · L1240–1244",
    "Fotis showers the bed with flowers and puts a garland on Lucius’s head. He has no need of a cure yet.");
  event("owl","eyes","Through the door","III.16 · L1960–1972",
    "At midnight Fotis shows him where to look. Through a crack in the door he sees Pamphiles become an owl.","discovery");
  event("hooves","body","Hooves","III.17 · L2026–2041",
    "Lucius expects wings. Fingers and toes give way to hooves. He cannot speak to Fotis.");
  event("remedy","mouth","Eat a rose","III.17 · L2042–2052",
    "Fotis blames the wrong box and tells him what to eat. He understands every word.","revelation");
  event("pillar","flowers","On the pillar","III.17 · L2070–2075",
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
  event("hole","eyes","Two brothers spy","X.45 · L6185–6196",
    "Now the eyes at a hole in the door belong to a baker and a cook. They watch the ass eat their supper. Their laughter draws their master.");
  event("table","mouth","At table","X.45 · L6196–6207",
    "The private meal becomes a demonstration. What Lucius chooses to eat has made him a spectacle.");
  event("flight","body","Out of Corinth","X.46 · L6263–6271, 6568–6587",
    "A paying audience has gathered to see the ass. Fearing for his life at the games, he escapes notice and runs to Cenchris.");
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
    "Those who see the change give thanks to the goddess. They can describe what happened to his body.");
  event("silence","body","No words yet","XI.47 · L6832–6841",
    "With human shape restored he stands silent. This time he simply cannot decide what to say.");
  const get = id => events.find(e => e.id === id);
  const links = [
    ["pillar","boy","Interruption","The boy sees him reaching for the flowers and stops him."],
    ["garden","hay","Refusal","The roses are good. Lucius fears the robbers."],
    ["promise","crowd","Safe passage","The people do what Isis said they would."],
    ["offer","bite","The garland","The priest delivers what Lucius failed to reach in the stable."],
    ["bite","toes","After eating","Only the bite fulfils the condition Fotis gave him."],
  ].map(([from,to,label,note]) => ({from,to,label,kind:"causal",books:[title],
    ...cite(get(from).locator+" · "+get(to).locator,note)}));
  const ticks = ["garland","hooves","pillar","garden","laurel","hole","flight","crowd","toes"]
    .map(id => ({t:get(id).t,label:get(id).date,major:true,segment:"scenes"}));
  const eras = [
    ["need",0,6.5,"The first garland"],
    ["danger",6.5,12.5,"A change in secret?"],
    ["show",12.5,15.5,"On show"],
    ["cure",15.5,events.length+1,"A change in public"],
  ].map(([id,t0,t1,label])=>({id,t0,t1,label,segment:"scenes"}));
  const chronology = {
    basis:"Follow Adlington’s chapter order, from the flowers Fotis brings in II.10 to the silence after the procession in XI.47. Each step gives one action or perception. The last five steps unfold in just a few lines.",
    travel:"In III.17 Lucius fears what the robbers would do if they saw him change. In XI.47 Isis promises safe passage. Look for the crowd to move before Lucius takes a bite.",
    uncertainty:"The space between steps measures no duration. Many masters intervene between IV.18 and X.45. Lucius describes his hands and feet in detail. The degree of inward change remains open.",
    refs:[0],
  };
  return {
    name:"When do the hooves go?",
    note:"The boy interrupts a reach. The robbers need only be there. At the river Lucius risks poison. Find the crowd that gives him room and follow the garland from the priest’s hand to his mouth.",
    geography:{chart:"timeline",archetype:"chronicle",cartouche:[700,41],calendar:"Selected scenes",
      chronology,tracks,eras,events,links,axis:{ticks},
      annotations:[
        {at:[620,199],width:245,title:"A voice would be dangerous",text:"In III.17 Lucius struggles to call out for help. A few lines later he fears what the robbers might do to a man who could tell their secret."},
        {at:[289,354],width:151,title:"The first doorway",text:"III.16. Lucius peers in at the woman whose magic he wants to try."},
        {at:[770,354],width:194,title:"The second doorway",text:"X.45. This time Lucius is inside. The brothers look in at him."},
        {at:[1211,594],width:142,title:"Still an ass",text:"XI.47. The priest reaches out to a creature with a long muzzle."},
        {at:[428,772],width:140,title:"The other food",text:"III.17. The hay lets Lucius pass for an ordinary ass."},
        {at:[1207,787],width:146,title:"After the bite",text:"XI.47. The people can see the change of body. How far has he changed within?",kind:"warning"},
      ],
      scale:{unit:"scene",xLeft:163,xRight:1360,segments:[{id:"scenes",mode:"linear",t0:0,t1:events.length+1,weight:1}]},
      dynamic:{defaultProjection:"story",projections:["story"],timeUnit:"Scene",bookOrder:[title],presets:[
        {id:"all",label:"All scenes",projection:"story"},
        {id:"eating",label:"Sight to bite",projection:"story",trackIds:["flowers","mouth"]},
        {id:"watching",label:"Who watches?",projection:"story",trackIds:["body","eyes"]},
      ]}},
    books:book("Adlington’s chapter numbers and raw file lines include the Gutenberg header. The order distinguishes what Lucius wants to eat, what he can eat and what he actually eats.",[
      {name:"What Lucius can do",stops:events.map(e => e.name),refs:[0],
        note:"II.10–XI.47. Compare his first attempt at speech with the silence that follows his return to human shape."},
    ]),
  };
}
draw("golden-ass-timeline",sequence);

function itinerary() {
  const panels = [
    {id:"flight",label:"In flight",unit:"step"},
    {id:"sale",label:"For sale",unit:"day"},
    {id:"masters",label:"New masters",unit:"step"},
    {id:"escape",label:"At liberty",unit:"step"},
  ];
  const stations = [], samples = [];
  function stop(id,place,sublabel,panelId,label,kind,locator,note,days) {
    const panel = panels.find(p => p.id === panelId);
    const row = stations.length+1, stationId = "at-"+id;
    stations.push({id:stationId,name:place,row,sublabel,note:locator+" · "+note});
    const position = days ? 0 : 1 + samples.filter(s => s.panelId === panelId).length;
    samples.push({id,stationId,place,row,order:row,panelId,unit:panel.unit,clock:panel.label,travelerId:"lucius",
      label,kind,position,...(days && {end:days}),books:[title],evidence:"primary",...cite(locator,note)});
  }
  stop("leave","The horsekeeper","A household flees","flight","A heavy load","departure","VIII.33 · L4749–4756",
    "Lucius carries a share of the fleeing household’s goods. Their weight seems light to an ass glad to escape with his life.");
  stop("wolves","The castle","Near midnight","flight","They push on","departure","VIII.33 · L4757–4776",
    "People warn the drivers of wolves and urge them to wait until morning. The drivers fear pursuit and set out near midnight. The proposed overnight halt falls through.");
  stop("lodging","A village","A grim story","flight","No delay","departure","VIII.35 · L4897–4901",
    "The villagers tell of the punishment of a servant. The travellers leave this lodging at once.");
  stop("stable","An unnamed city","Before the market","sale","Fed for sale","dwell","VIII.36 · L4913–4921",
    "The shepherds hope to hide in the city. For three days they feed the animals in a stable to make them look more valuable. Then the crier sounds his horn.",3);
  stop("market","The market","The crier","masters","A buyer’s fingers","stop","VIII.36 · L4922–4928, 4963–4968",
    "One buyer too many puts his fingers into Lucius’s mouth to test his age. Lucius bites. Customers draw back, but the sale goes through at seventeen pence and Phelibus takes him home.");
  stop("water","A locked room","After a night inside","masters","He drinks","stop","IX.37 · L5114–5141",
    "People who suspect him of madness peer in through a crack. His eager drink from a basin of water satisfies them.");
  stop("mill","The bakehouse","A village baker","masters","Corn to grind","arrival","IX.39 · L5264–5276",
    "A baker buys him to carry corn. The new asking price is seven pence above the old one. We learn no sum paid. The first day brings fine food and the next brings the mill.");
  stop("herbs","Garden to village","Each morning","masters","Herbs to sell","stop","IX.41–42 · L5619–5621, 5633–5641",
    "The baker’s daughter sells the estate after nine days. A gardener buys Lucius for fifty pence. He carries herbs out and the gardener back every morning. Neither interval gives the full stay.");
  stop("captain","A small town","The soldier","masters","A few days","arrival","X.44 · L5876–5892",
    "The soldier loads him with military gear and lodges at a captain’s house. Lucius learns of a crime after a few days there. He gives no exact count.");
  stop("supper","The brothers’ room","A baker and a cook","masters","No hay","sighting","X.45 · L6136–6153, 6185–6196",
    "A pastry baker and a cook pay eleven pence for Lucius. He thrives without hay. Through a hole the brothers see him eating their supper.");
  stop("parlour","The parlour","The brothers’ master","masters","He eats again","stop","X.45 · L6196–6207, 6214–6224, 6235–6243",
    "The master has him brought to table and pays the brothers four times their cost. Lucius gives us the name Thiasus later. Three days are planned for the games. They tell us nothing about the length of this stay.");
  stop("audience","Corinth","After sea and land","masters","Pay to watch","arrival","X.46 · L6263–6271",
    "Thiasus arrives in Corinth with the ass. People crowd around Lucius and pay to see his tricks. The intervening journey has no list of ports.");
  stop("gate","The games","Nobody watching","escape","Through the gate","departure","X.46 · L6568–6580",
    "While his master and the spectators have their attention elsewhere, Lucius slips away from the games.");
  stop("sand","Cenchris","After sunset","escape","An empty shore","arrival","X.46 · L6580–6587",
    "The harbour is busy. Lucius chooses a secluded stretch of sand and falls asleep.");
  stop("flowers","The procession","Among the people","escape","Roses at last","stop","XI.47 · L6694–6709, 6814–6832",
    "Isis has told him what the people will do. This time he can eat in full view and leave the shape in which the shepherds sold him.");
  const name = "Who feeds the ass?";
  return {
    name,
    note:"The shepherds feed Lucius to sell him. The brothers find that he feeds himself. Their master pays to acquire a spectacle. By the time Lucius can eat freely in a crowd, he has escaped his master.",
    geography:{chart:"diagram",archetype:"itinerary",kicker:"Apuleius · Books VIII–XI",
      subtitle:"From the stable to the garland",edition:"William Adlington · Gutenberg 1666",
      spec:{title:name,work:title,edition:"William Adlington",ordinate:"stop-sequence",stations,panels,samples,
        travelers:[{id:"lucius",name:"Lucius",color:rose,note:"Follow the ass through changes of master and the escape from the games."}],
        colophon:"The three days before the sale stand alone. Each other stretch shows selected stops in order.",
        notes:["VIII.36. The shepherds feed the animals to sell them. The horn sounds after three days.",
          "X.45. Three days of games are planned. Lucius never gives a matching length of stay."]}},
    books:book("Steps follow selected stops in Adlington, VIII.33–XI.47. Each new stretch begins afresh. Only the halt before the market has a measured bar. The dates of the estate sale and the games cannot tell us how long Lucius stayed with a master."),
  };
}
draw("golden-ass-itinerary",itinerary);
