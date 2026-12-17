// node tools/generators/chickamauga.js [data/chickamauga[-land]]
// Inclusive lines of PG 13334, counting the header and blank lines.
// The drawing combines successive moments. The title gives no surveyed site.
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON } = require("../kit/write");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");
const { shape, line, place, group, box, times, rough, smooth, offset, round, ring, ribbon, dice, arrow } = require("../kit/shapes");
const { tree, rock, fire, bird, person } = require("../kit/figures");
const { wood: grove } = require("../kit/map");
const { house } = require("../kit/buildings");
const plate = require("../../data/plates/stories.json").chickamauga;
const title = "Chickamauga", companion = "chickamauga";
const primary = plate.sources[0][1];
const criticism = "https://faculty.georgetown.edu/bassr/heath/syllabuild/iguide/bierce.html";
const steele = "https://archive.org/details/talesofsoldiersc1891bier/page/41/mode/2up";
const library = "https://loa-shared.s3.amazonaws.com/static/pdf/Bierce_Chickamauga.pdf";
const job = "https://www.biblegateway.com/passage/?search=Job+39&version=KJV";
const exodus = "https://www.biblegateway.com/passage/?search=Exodus+13&version=KJV";
const byron = "https://rpo.library.utoronto.ca/content/childe-harolds-pilgrimage-canto-third";
const sources = [primary, criticism, steele, library, job, exodus];
const cite = (where, note, refs = [0]) => ({ locator: title + " · ll. " + where, note, refs });
const coords = points => points.map(p => p.map(round));
const brick = "#ab4733", wood = "#93602c", cloth = "#605849", ink = "#45382c", skin = "#ecc995";

function publish(suffix, make) {
  const id = companion + suffix;
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = process.argv[2] || path.resolve(__dirname, "../../data", id);
  const { limits, routes = [], anchors, ...view } = make();
  const { spec } = writeSheet(dir, {
    id, companion, title, author: "Ambrose Bierce", category: "Literary & historical", preview: [0, 0, 1400, 960],
    ...view, books: [{ title, sources: view.sources, routes,
      limits: "Line numbers include the header and blank lines of Project Gutenberg 13334. " + limits }],
  });
  if (anchors) {
    // Let the kit check the actual points before replacing shared coordinates.
    const names = new Map(Object.entries(anchors).map(([key, pt]) => [pt, key]));
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec, "utf8")), anchors });
    for (const k of ["places", "land", "passages"]) {
      writeJSON(path.join(dir, k + ".json"), JSON.parse(JSON.stringify(view[k], (_, value) => names.get(value) || value)));
    }
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world));
  if (bytes >= plateLimit(world)) throw Error("Oversize " + id);
  console.log(id, bytes, "/", plateLimit(world));
}

// The raised cap and the sword point in different directions. The arms meet
// just below the neck. The same figure stands at the return crossing.
function boy(x, y, scale) {
  const limb = (points, w, tint) => shape(ribbon(points, w, w * 0.72), "interior", tint);
  const shoe = (x, y) => shape([[x-6,y],[x-5,y-8],[x+3,y-8],[x+11,y-4],[x+12,y]], "metal", ink);
  return place(group(
    limb([[-4,-57],[-16,-30],[-23,-5]], 13, cloth), shoe(-23,0),
    limb([[4,-57],[17,-33],[24,-5]], 13, cloth), shoe(24,0),
    limb([[-5,-84],[-28,-96],[-44,-121]], 12, brick),
    shape([[-48,-120],[-68,-127],[-74,-140],[-60,-148],[-43,-143],[-38,-132],[-27,-126],[-43,-126]], "roof", brick),
    shape([[-69,-131],[-40,-134],[-38,-128],[-46,-127],[-66,-126]], "metal", ink),
    shape(ring(-45,-123,5,6), "interior", skin),
    shape([[-11,-90],[10,-90],[15,-47],[0,-50],[-18,-47]], "interior", brick),
    shape(box(-14,-64,27,5),"metal",ink), shape(box(-4,-64,7,5),"metal",wood),
    shape(box(-5,-98,9,11), "interior", skin),
    shape([[-13,-109],[-9,-118],[4,-119],[13,-110],[13,-98],[6,-92],[-6,-93],[-10,-100],[-15,-101],[-12,-105]], "interior", skin),
    shape([[-14,-109],[-10,-119],[-2,-123],[10,-121],[15,-113],[13,-100],[8,-95],[5,-105],[0,-111],[-7,-108],[-6,-112]], "roof", cloth),
    shape(ring(-7,-104,1.7), "metal", ink),
    limb([[7,-84],[30,-79],[55,-86]], 12, brick),
    shape([[45,-85],[134,-125],[145,-124],[138,-116],[48,-78]], "roof", wood),
    shape([[58,-99],[64,-102],[76,-77],[70,-74]], "roof", wood),
    shape(ring(55,-84,5.5,6), "interior", skin)
  ), x, y, { scale });
}

// Two poses from lines 809–815. The men moving with their hands alone
// trail their legs. The others put weight on their knees.
function crawling(x, y, scale, dragging = false) {
  const limb = pts => shape(ribbon(pts, 11, 7), "interior", cloth);
  const hip = dragging ? [0,-14] : [0,-35];
  const shoulder = [36, dragging ? -29 : -39];
  return place(group(
    limb([hip,dragging ? [-28,-9] : [18,-6],[-38,-4]]),
    limb([shoulder,[48,-20],[66,-4]]),
    shape(ribbon([hip, shoulder], 20, 17), "interior", cloth),
    limb([hip,dragging ? [-30,-5] : [7,-4],[-22,-2]]),
    shape(ring(49,shoulder[1]+2,9,11), "interior", skin),
    shape([[38,-4],[40,-10],[54,-13],[59,-7],[48,-7],[42,1]].map(([a,b]) => [a,shoulder[1]+b]), "interior", ink),
    limb([shoulder,[26,-21],[37,-3]]),
    shape(ring(41,-3,6,3), "interior", skin)
  ), x, y, { scale });
}

function board() {
  const spec = [];
  const words = (x, y, text, size, tint = "ink", style = "label") =>
    spec.push({ mark:"text", at:[x,y], text, size, tint, style });
  const rule = (points, tint = "ink", weight = 1, line = "solid") =>
    spec.push({ mark:"rule", points:coords(points), tint, weight, line });
  const polygon = (points, fill, tint = "ink", weight = 1.6) =>
    spec.push({ mark:"shape", points:coords([...points, points[0]]), tint, weight, fill });
  const card = (id, x, y, w, title, where, note, more = {}) =>
    spec.push({ mark:"card", id, title, box:[x-w/2,y-30,w,60], shape:"plain", size:29, ...cite(where,note), ...more });
  const fromKit = ({structures}) => {
    const palette = { [ink]:"ink", [cloth]:"blue", [wood]:"gold", [brick]:"red", [skin]:"paper" };
    structures.forEach(({points,tint}) => polygon(points,palette[tint] || "gold",
      tint === brick ? "red" : "ink", 2.1));
  };

  // Bookends of the toy sword. Nothing says what the engraving looked like.
  for (const hand of [-1,1]) {
    const leaf = pts => pts.map(([x,y]) => [121+hand*x,106+y]);
    polygon(leaf([[0,-22],[28,-35],[64,-32],[64,36],[27,31],[0,43]]), "gold");
    polygon(leaf([[0,-22],[24,-35],[57,-39],[57,25],[23,27],[0,39]]), "paper");
    for (const y of [-12,0,12]) rule(leaf([[7,y],[27,y-9],[48,y-11]]), "gold", 2);
  }
  card("pictures",347,96,284,"He makes a sword","735–745",
    "His father, once a soldier, keeps military books and pictures. At about six the boy already knows how to pose for attack and defense. Cathy N. Davidson asks us to look at what the pictures have taught him.", { refs:[0,1], size:32 });
  words(347,143,"740–745  ·  His father’s pictures",21,"red","caption");
  card("throw",1053,96,284,"He throws it in","920–925",
    "The fire delights him. The fuel he collects is too heavy to throw from a safe distance. His wooden sword will do. Only now does the narrator end the boy’s military career.", { size:32 });
  words(1053,143,"923–925  ·  The fire",21,"red","caption");
  for (const [x,y,k] of [[1253,141,9],[1302,141,11],[1278,150,8]]) {
    for (const s of fire(x,y,{scale:k,logs:false}).structures) polygon(s.points,"orange","red",1.8);
  }
  polygon([[1210,72],[1217,64],[1303,117],[1308,128],[1295,125]],"gold");
  polygon([[1215,87],[1233,56],[1239,60],[1221,91]],"gold");

  // Lines of the story advance left to right in each voice. The marks at
  // 911 and 909 share a column, never a single account of what happened.
  words(153,205,"The boy",23,"red","heading");
  rule([[249,198],[1352,198]],"red",1.5);
  words(425,781,"The narrator",23,"blue","heading");
  rule([[163,774],[302,774]],"blue",1.5); rule([[744,774],[1352,774]],"blue",1.5);
  rule([[548,774],[695,774]],"blue",1.5);
  for (const [id,x,label,num,where,note,refs = [0]] of [
    ["sleep",137,"He sleeps",776,"765–776","The rabbit sends him running. He wanders for more than an hour before lying down between two rocks with the sword in his hand."],
    ["bear",322,"A bear?",796,"794–807","A dog or a pig perhaps, then a bear. He gives up that guess before he can make out what is coming. More shapes follow, all headed for the brook."],
    ["clown",504,"Men crawling",826,"825–835","He laughs when the faces recall a circus clown. On p. 46 of the Steele volume only some men wear unfamiliar clothes. Line 827 drops that qualification. Either way, recognizing men is enough to dispel his fear.",[0,2]],
    ["march",720,"He takes the lead",865,"805–807, 854–868","The men already have a destination. The boy slows to their pace and looks back as if checking for stragglers. Compare the first sight of the procession with his claim to command it (Library of America, pp. 22–23).",[0,3]],
    ["wave",985,"He waves his cap",911,"904–913, 927–932","Men seem headless. Fewer move behind them. At 911 he waves his cap and points his sword toward the light. Nobody has explained the deaths. In Exodus 13, verses 21–22, a pillar of fire guides people by night.",[0,5]],
    ["home",1249,"His own home",932,"915–932","The fire first gives him a dance to imitate. Then the outbuildings strike him as familiar. The plantation seems to swing round him as he recognizes the house."],
    ["sounds",137,"Birdsong",776,"776–783","Birds sing and squirrels bark above the sleeper. The distant rumble sounds to the narrator like partridges drumming. His mother grieves as Black and white men search the fields and hedges at home."],
    ["men",322,"They are men",809,"809–823","The narrator identifies men in line 809. One pauses and never moves again. We learn what that pause means before we learn how little the child sees."],
    ["observer",504,"An older eye",826,"825–835, 870–881","An imagined older observer could see more. An experienced eye could read advance and retreat in the mud. The boy misses these signs. The broken gun is a musket in the Steele volume (p. 49) and a rifle here.",[0,2]],
    ["battle",720,"A battle",887,"881–892","Only after he assumes command do we learn that troops nearly stepped on him. Line 888 borrows from Job 39, verse 25. There a horse senses battle from afar. Here the boy sleeps through one almost beside him.",[0,4]],
    ["drowned",985,"They drowned",909,"902–909","Three or four motionless men look headless to the boy. They had the strength to reach the water and drink, then too little to lift their faces clear. At line 909 the explanation reaches the reader alone."],
    ["deaf",1249,"He is deaf",948,"934–951","The dead woman is probably his mother. Bierce leaves her unnamed. After the boy’s cries we learn he is deaf and cannot speak. Nothing attributes his cruelty to deafness. His lips still tremble on the last page (Library of America, p. 26).",[0,3]],
  ]) {
    const top = ["sleep","bear","clown","march","wave","home"].includes(id);
    const key = id === "drowned" || id === "wave";
    const tint = top ? "red" : "blue";
    const y = top ? 261 : 711, dot = top ? 320 : 652;
    card(id,x,y,key ? 294 : x === 720 ? 204 : 178,label,where,note,
      key ? { refs, size:38, tint, weight:4, shape:"box" } : { refs });
    spec.push({ mark:"dot", at:[x-27,dot], r:key ? 9 : 6, shape:id === "bear" ? "ring" : "circle", tint });
    words(x+11,dot+7,String(num),key ? 25 : 21,tint);
  }

  // A continuous woodcut between the two readings. The slope leads the
  // whole procession toward water, well before the raised cap appears.
  const bank = [[52,501],[188,513],[300,524],[451,559],[611,572],[758,591],[809,601]];
  const other = [[903,601],[947,564],[1028,564],[1121,547],[1266,527],[1348,527]];
  const rnd = dice(909);
  for (const bankTop of [bank,other]) {
    const edge = rough(bankTop,{amp:5,closed:false});
    polygon([...edge,...offset(edge,16).reverse()],"gold","ink");
    for (const [x,y] of edge) rule([[x,y+18],[x-8,y+30]],"gold",1.2);
  }
  for (const [x,y,h] of [[92,505,145],[208,514,115],[1195,535,86]]) {
    const {structures} = tree(x,y,{kind:"bare",h,seed:x});
    for (const {points} of structures) polygon(points,"gold","ink",1.1);
  }
  for (const [x,y] of [[138,389],[186,377],[248,397]]) {
    polygon(bird(x,y,{scale:1.7}).structures[0].points,"ink");
  }
  for (const [x,y,k,crawl] of [[276,519,0.95,true],[419,548,1.25,false],[568,567,1.26,true],[709,588,1.48,false]]) {
    fromKit(crawling(x,y,k,crawl));
  }
  for (let i=0;i<9;i++) {
    const y = 585 + 5.7*i, x0 = 820-i*5, w = 70+i*10;
    rule(times(17,j => [x0+j*w/16, y+1.9*Math.sin(j/1.4+i*0.4)]),i%4 === 1 ? "gold" : "blue",1.7);
  }
  polygon([[1225,527],[1225,482],[1277,449],[1345,482],[1345,526]],"gold");
  for (const x of [1254,1287,1326]) {
    const flames = fire(x,493,{scale:rnd(10,18),logs:false});
    for (const s of flames.structures) polygon(s.points,"orange","red",1.7);
  }
  for (let i=0;i<3;i++) rule(smooth([[875-i*9,418],[891-i*9,384],[918-i*9,367]]),"red",2.1);
  fromKit(boy(987,563,1.42));

  card("ride",485,408,368,"He tries to ride a man","836–849",
    "On the plantation the boy rode on the backs of enslaved people made to play horses. Davidson connects this memory to the game he tries here. The wounded man throws him off. The child runs behind a tree.", { size:31, refs:[0,1] });
  words(485,456,"836–841  ·  A game from the plantation",22,"red","caption");
  spec.push({ mark:"link", id:"earlier", name:"When the battle took place", from:"battle", to:"sounds",
    bend:"elbow", via:[[720,837],[137,837]], line:"dashed", tint:"blue", weight:2.3,
    arrow:"end", label:"while the boy slept", size:25, ...cite("772–783, 881–892",
      "The account at line 887 belongs back beside the birdsong. Only the earlier wandering has a stated lower limit of more than an hour. The fighting has no exact hour here.") });
  // The same ring as the boy’s guess, alongside a filled disclosure mark.
  for (const [x,style] of [[146,"ring"],[306,"circle"]]) {
    spec.push({ mark:"dot", at:[x,891], r:6, shape:style, tint:style === "ring" ? "red" : "blue" });
  }
  words(211,898,"A guess",22,"red","caption");
  words(415,898,"A statement",22,"blue","caption");
  words(633,898,"911  ·  Line number",22,"ink","caption");
  words(1032,847,"We know why the men are still.",32,"blue");
  words(1032,889,"He waves to the others behind them.",27,"red","caption");
  return {
    sources, name:"A wave from the bank",
    geography:{ chart:"diagram", archetype:"board", cartouche:[700,102], subtitle:"Why does the boy still encourage them?", spec },
    note:"Read each row from left to right. The numbers are lines in Bierce’s story. The open circle marks a guess. The arrow carries the battle back to the boy’s sleep. Compare the narrator’s explanation at 909 with the boy’s gesture at 911.",
    limits:"The rows follow the telling. The figures stand for the procession and its imagined leader. Their dress and number are illustrative. The narrator asks what an older observer might have seen. No such observer instructs the boy.",
  };
}

publish("", board);

// The child leaves the field, passes through the forest and crosses the
// brook twice. Reuse the site, but offset the arrows for legibility.
const anchors = {
  field:[208,474], woods:[425,319], brook:[680,460], rabbit:[1218,278],
  rocks:[829,319], opening:[1032,514], tree:[1194,706], belt:[453,701],
  fence:[238,705], ruin:[169,304],
};
const places = {
  settlements:{}, regions:{
    "Across the brook":[315,185,1030,510],
    "The return":[66,211,808,578],
  },
  titles:{
    "1  ·  A make-believe war":[439,228,0,28,"warning"],
    "2  ·  Toward the fire":[454,836,0,28,"warning"],
    "The farm seems to turn":[150,392,0,23,"chamber"],
    "The search at home":[112,626,0,19,"chamber"],
    "Something familiar":[158,64,0,21,"plain"],
    "The distant rumble":[1153,84,0,24,"plain"],
    "Like partridges drumming":[1153,119,0,21,"chamber"],
    "Birds sing":[884,135,0,20,"chamber"],
    "Squirrels bark":[965,250,0,19,"chamber"],
    "The men want water":[948,804,0,26,"warning"],
    "He thinks he leads them":[948,844,0,22,"chamber"],
    "More than an hour lost":[1155,406,0,20,"chamber"],
  },
};
for (const [key,name,dx,dy] of [
  ["field","The field",-40,0], ["woods","Woods",0,-36], ["brook","The brook",0,-181],
  ["rabbit","Rabbit path",0,41], ["rocks","Two rocks",0,-67], ["opening","Open slope",70,-28],
  ["tree","Shelter tree",0,41], ["belt","Belt of trees",0,49], ["fence","Fence",-41,5], ["ruin","Burning house",0,43],
]) places.settlements[name] = { at:anchors[key], offset:[dx,dy], kind:"illustrated", major:true };

// The smaller labels belong to the selected readings or a closer look.
// Bodies and objects are landmarks in the illustration, never extra towns.
for (const [name, at, offset, minZoom = 2] of [
  ["Path from the bank", [797,391], [32,-17]],
  ["Brambles", [1115,336], [0,-22]],
  ["Undergrowth", [947,306], [0,-20]],
  ["Treetops", [878,157], [0,-3]],
  ["Hedges", [129,579], [0,18]],
  ["Mist", [674,344], [0,18]],
  ["Dark wood", [1261,435], [-21,8], 1.5],
  ["Among the men", [1005,567], [0,-37]],
  ["The wounded man", [1032,641], [22,32]],
  ["Lit grass", [933,613], [0,13]],
  ["Front of the march", [850,527], [0,32]],
  ["Discarded gear", [958,695], [13,28], 1.4],
  ["Muddy lowland", [827,656], [0,31], 1.4],
  ["Water’s edge", [766,600], [20,25]],
  ["Shallows", [726,608], [-7,25]],
  ["Home bank", [558,542], [0,23], 1.5],
  ["Edge of the heat", [254,365], [20,15]],
  ["Heavy fuel", [293,324], [12,16]],
  ["Outbuildings", [157,123], [0,17]],
  ["Grass by the ruin", [99,158], [-10,2]],
]) places.settlements[name] = { at, offset, kind:"illustrated", minZoom };

function walk() {
  const boardLink = (id,label) => ({ label, hash:"#chickamauga?item="+id });
  const visits = [
    ["leave","The field","An autumn afternoon","724–735",
      "An unnoticed departure takes a planter’s son into the forest. The narrator turns his new freedom into a tale of ancestral conquest."],
    ["pictures","Woods","A wooden sword","735–748",
      "He stops in the sunlight to imitate figures from his father’s military pictures. He can beat every enemy he imagines.",
      boardLink("pictures","What the pictures teach")],
    ["out","The brook","First crossing","746–756",
      "Rapid, shallow water interrupts the pursuit. He finds boulders close enough to step or leap between and takes up the chase on the other side."],
    ["rabbit","Rabbit path","A real opponent","765–773",
      "A rabbit sits upright on the path. He flees, calling for his mother, and wanders through the undergrowth for more than an hour. We lose his direction here."],
    ["sleep","Two rocks","A few yards from water","772–791, 881–892",
      "He falls asleep holding his sword. The narrator gives us birds, squirrels and a distant rumbling likened to partridges drumming. We learn much later that troops passed close to him. He slept through a battle.",
      boardLink("sounds","The sounds above him"),boardLink("battle","The battle told later")],
    ["mist","Open slope","He avoids the mist","785–841",
      "At twilight he turns away from the mist over the brook. The shapes approaching across the slope are men. He tries to ride one as he has ridden people on his father’s plantation.",
      boardLink("bear","His first guesses"),boardLink("ride","The remembered game")],
    ["tree","Shelter tree","A change of light","841–881",
      "The man throws him off. From behind a tree the boy watches others crawl downhill. A red glow draws him the same way. He overtakes them and plays commander, missing the signs of retreat.",
      boardLink("march","Who sets the pace?"),boardLink("observer","Who could read the tracks?")],
    ["return","The brook","Second crossing","894–913",
      "He crosses on stones stained by wounded men. From the far bank he looks back. Some faces have vanished under the water. Bierce tells us the men drowned. The boy waves his cap to encourage the rest.",
      boardLink("drowned","What we learn at 909"),boardLink("wave","What he does at 911")],
    ["light","Belt of trees","Through the red light","915–916",
      "Certain that his followers will come, he walks through the trees. The fire lights his way."],
    ["fence","Fence","The fence in his path","915–918",
      "He climbs a fence on the way from the trees to a field. Bierce gives the order of these landmarks and leaves their distances open."],
    ["shadow","The field","His shadow keeps up","916–918, 927–932",
      "He runs across the field, turning to play with his shadow. His recognition of the farm suggests this could be the same field he left."],
    ["home","Burning house","The ruin is home","918–951",
      "He dances and throws his toy into the flames. Only at line 932 does he recognize his home. Halfway round the ruin he finds a woman dead. Bierce never names her. After the boy’s cries and the disclosure of deafness, he stands still.",
      boardLink("throw","The end of the game"), boardLink("home","Recognition"), boardLink("deaf","The last disclosure")],
  ].map(([id,place,label,where,note,...links])=>({id:"boy/"+id,place,label,...cite(where,note),...(links.length && {links})}));
  const stops = visits.map(v => v.place);
  const routes = [{ name:"The boy", major:true, tint:brick, stops, visits, refs:[0],
    note:"Follow the boy from his field to the brook and back. The first time he pursues imaginary enemies. The second time he thinks he has an army behind him." }];
  const bends = [
    [[282,403],[350,350]], [[522,329],[607,400]], [[838,430],[998,313],[1106,274]],
    null, [[900,393],[986,444]], [[1110,563],[1146,662]],
    [[1080,709],[943,642],[821,557]], [[639,578],[550,663]], [[367,708]],
    [[216,602]], [[187,415]],
  ];
  const passages = bends.map((via,i)=>({ from:stops[i],to:stops[i+1],directed:true,...(via ? { via } :
    {break:"Lines 768–776 leave the direction of the boy’s flight unknown. He wanders for more than an hour before he reaches the rocks."}) }));
  // A row can share a passage with the original walk. Each new bend belongs
  // to the incoming leg. A sentence instead of a bend keeps a gap in the map.
  function trace(key, name, tint, note, rows) {
    const visits = rows.map(([id, place, label, where, text, incoming, refs = [0], ...links], i) => {
      if (i && incoming) {
        const leg = typeof incoming === "string" ? { break:incoming } : { via:incoming };
        passages.push({ from:rows[i-1][1], to:place, directed:true, ...leg });
      }
      return { id:key+"/"+id, place, label, ...cite(where,text,refs), ...(links.length && { links }) };
    });
    const refs = [...new Set(visits.flatMap(v => v.refs))];
    routes.push({ name, tint, note, refs, stops:visits.map(v => v.place), visits });
  }

  trace("sword", "The wooden sword", "#935916",
    "Follow the toy through its changes of use. In the woods the boy can kill an entire rear guard with it. At the fire it becomes the only fuel he can throw far enough.", [
    ["engraving","Woods","A lesson in how to stand","735–745",
      "The father once marched as a soldier. He still loves pictures of war. Even he might have trouble recognizing his son’s homemade sword, yet the boy can copy the poses of the fighters. Davidson calls attention to how early pictures can teach such lessons.",
      null,[0,1],boardLink("pictures","Two lessons from an engraving")],
    ["pursuit","The brook","Only the pursuer has to stop","746–751",
      "The fleeing army exists in his imagination and slips over without any difficulty. The boy meets the resistance of actual water. Its speed matters even in a shallow channel."],
    ["victory","Path from the bank","He should have turned back","753–765",
      "Once over the stones he cuts down the last of his imaginary enemy. Here Bierce adapts Byron’s lines on a conqueror who can rule an empire yet cannot govern himself. Compare Childe Harold, canto III, stanza 38, lines 338–342.",
      [[728,430],[768,416]],[0,6]],
    ["rout","Rabbit path","The enemy sits still","765–771",
      "The rabbit has only to sit on its haunches with its paws in the air. All the motion belongs to the victorious swordsman as he turns tail. On p. 43 of the Steele volume, the verse and the rabbit share a page.",
      [[922,358],[1020,304],[1126,274]],[0,2]],
    ["companion","Two rocks","A companion in his hand","772–776, 889–892",
      "He holds the toy for comfort as he sobs. When Bierce returns to the same hand during the battle, a tighter grip is only a possibility. We never learn that the sleeping boy responded to the guns.",
      null,[0],boardLink("sleep","Where the pursuit ends")],
    ["commander","Front of the march","A baton of command","861–868",
      "He can overtake the wounded almost at once. Sword in hand, he then slows down to their speed and looks back, as if his job were to keep the company together.",
      "The toy drops out of the account while the child wakes, meets the men and takes shelter. It comes back into view at the head of the march.",[0],boardLink("march","Who sets the pace?")],
    ["guide","Home bank","The sword points ahead","899–902, 909–913, 927–932",
      "On the home side he faces back across the brook. The cap addresses those behind, the sword points toward the light. The boy can give directions before he knows the destination.",
      [[772,490],[683,470],[613,511]],[0],boardLink("wave","The gesture at 911")],
    ["fuel","Edge of the heat","Light enough to throw","915–924",
      "He wants to help the fire along. How far he can throw matters now because the heat keeps him back. Every piece of fuel he gathers proves too heavy.",
      [[489,669],anchors.belt,anchors.fence,[220,565],anchors.field]],
    ["end","Burning house","The surrender","923–925, 927–932",
      "The sword goes into the fire. The narrator closes the boy’s military career here, a paragraph before he can tell whose house he has helped to burn. Compare the two paragraphs on p. 25 of the Library of America edition.",
      [[212,326]],[0,3],boardLink("throw","The last use of the sword")],
  ]);

  trace("search", "The search for the boy", "#536439",
    "The boy calls for his mother. The story follows his flight, looks up into the trees and cuts back to the plantation. No search party reaches the rocks in this account.", [
    ["cry","Rabbit path","A call for his mother","767–770",
      "The cry that breaks off his pursuit is followed by several more. The narrator can tell us whom he wants even though he forms no words."],
    ["hurt","Brambles","Too many tears to see","768–773",
      "He stumbles and the thorns scratch his skin. The narrator takes us close enough to feel the boy’s heartbeat just as all sense of direction disappears.",
      "The brambles catch him as he flees. Line 768 leaves the direction of flight unknown."],
    ["lost","Undergrowth","Over an hour in the brush","772–775",
      "The time belongs to the wandering through tangled growth. Its duration tells us little about distance. He ends up within yards of the very stream he crossed.",
      "The thorns and tangled growth identify the obstacles. No path through them is given."],
    ["bed","Two rocks","A very small refuge","773–776",
      "A narrow interval between stones takes the place of a bed. Fatigue ends the wandering. He still has the sword in his hand when he falls asleep.",
      "Only the destination is certain after the long wandering. He lies down beside the stream."],
    ["overhead","Treetops","The woods above his head","776–781",
      "The birds are singing. The barking comes from squirrels running between trees. Drumming partridges enter only as a comparison for a distant rumble. The account gives us no response from the boy.",
      [[811,243],[833,191]],[0],boardLink("sounds","Who supplies these sounds?")],
    ["fields","The field","A search in progress","724–725, 781–783",
      "His departure passed unnoticed. Now Black and white men are searching the plantation fields in alarm. The opening field stands here for that wider search. Bierce gives no boundaries or order of search.",
      "The narrator returns to the plantation. No one has traced the child from the fields to these trees."],
    ["hedges","Hedges","At the margins of the fields","768–770, 781–783",
      "The search extends to hedges, called hedgerows on p. 44 of the Steele volume. The sentence closes on the distress of the mother he called for. Her precise whereabouts on the farm remain open.",
      [[179,522],[152,558]],[0,2]],
    ["hours","Two rocks","The next movement is his","785–789",
      "Hours pass before the story comes back to the boy. He gets up cold and rested, his tears over. No news of the search has reached him.",
      "The cut back to the rocks crosses an interval of hours. The boy gets up on his own."],
  ]);

  trace("encounter", "The boy and the wounded man", "#735278",
    "The child goes from inspecting faces to trying a familiar game. Follow his approach, the man’s refusal and the boy’s retreat to the far side of a tree.", [
    ["brush","Undergrowth","Out of the brush","785–790",
      "On waking he has to force his way out through the growth around him. From the opening the brook is on his right, rising ground on his left. Those directions depend on which way he faces."],
    ["turn","Open slope","He turns his back on the brook","789–797",
      "Mist keeps him from crossing back. Facing the enclosing wood, he tries a dog, a pig and finally a bear as names for a moving shape. The bear, too, comes from pictures.",
      [[941,373],[976,423]],[0,1],boardLink("bear","The guess from a picture")],
    ["faces","Among the men","Close enough to inspect faces","798–807, 825–835",
      "The absence of a rabbit’s ears gives him courage. Once he recognizes men he goes from face to face. The white and red remind him of last summer’s circus. The narrator names the wounds as the laughter continues.",
      [[1028,541]],[0],boardLink("clown","How the child reads the colors")],
    ["ride","The wounded man","He comes up from behind","836–841",
      "Davidson reads the attempted ride beside the boy’s memory of riding enslaved people on his father’s plantation. Here his weight forces the man down onto his chest. The man recovers and hurls the child off.",
      [[993,597],[1010,627]],[0,1],boardLink("ride","The plantation game")],
    ["flight","Shelter tree","A fist sends him running","841–849",
      "The turn exposes the injury to the man’s jaw. The man gets to his knees and the boy to his feet. When the fist goes up, the boy puts a tree between them. The account leaves the man here.",
      [[1090,659],[1131,704]]],
    ["descent","Lit grass","Back into the open","849–863",
      "What has seemed a silent mass of dark moving shapes now casts great shadows over the grass. The light draws the boy out and downhill in company with the wounded.",
      [[1108,728],[1008,691],[962,638]]],
    ["overtake","Front of the march","He walks past the fastest","846–849, 861–868",
      "The child who ran from one man can outwalk them all. He keeps turning to look behind him. The narrator can only guess what the new commander is checking for.",
      [[892,583],[879,549]],[0],boardLink("march","The new commander")],
  ]);

  trace("wounded", "The wounded reach the water", "#3a6275",
    "Follow the procession as a whole. Men pause, pass one another or die along the way. There is no way to pick out the same individual at every stage.", [
    ["wood","Dark wood","No end in sight","804–807, 816–819",
      "Figures keep coming out of the gloom. From the open ground the wood behind them seems to have an inexhaustible supply. Daylight has already failed as a means of counting."],
    ["variety","Open slope","One direction, many ways of moving","809–814",
      "Some men crawl on hands and knees. Some drag their legs using only their hands. Some move on their knees while their arms hang loose. Others fall forward trying to stand. The drawing shows two of these ways of moving.",
      [[1186,440],[1101,497]],[0],boardLink("men","Who first identifies the men?")],
    ["pauses","Among the men","Who will move again?","814–826",
      "Some rest and start again after others pass. A man who never moves again has died. Raised palms resemble a gesture of prayer. At line 825 the narrator qualifies how much of this the child could have seen.",
      null,[0],boardLink("observer","The imagined observer")],
    ["shadows","Lit grass","A change in the procession","849–861",
      "On the slope the narrator compares them to beetles. The Steele text calls the multitude “uncanny” on p. 48. At line 849 of the collected text it is “clumsy”. Firelight now enlarges each awkward motion into a shadow.",
      [[976,596]],[0,2]],
    ["foremost","Front of the march","Passed by a child","861–871",
      "The boy gets in front of men already struggling toward water. He must slow down to stay with them. As they advance, the distance still to be covered contracts by their effort.",
      null,[0],boardLink("march","A following he imagined")],
    ["brink","Water’s edge","First to arrive","900–904",
      "By the time the boy looks back from across the water, the strongest at the front have dragged themselves to the edge. They put their faces straight into the current.",
      [[804,552],[790,582]]],
    ["thirst","Shallows","After drinking","904–911",
      "Three or four look headless from across the stream. Their thirst satisfied, they have too little strength left to pull back or raise their heads. The explanation runs over the page turn from 24 to 25 in the Library of America edition.",
      [[748,603]],[0,3],boardLink("drowned","The explanation at 909")],
  ]);

  trace("tracks", "Advance and retreat", "#735244",
    "The hoofprints point both ways. Read the later account back into the hours of sleep, then follow the evidence of retreat toward the creek. The soldiers’ units and the field of battle remain unnamed.", [
    ["advance","Muddy lowland","The first passage","876–882",
      "Low ground runs along the creek. Men and horses have trampled it into mud. An experienced eye could read an advance here and, superimposed on it, a movement the other way.",
      null,[0],boardLink("observer","Who can read the mud?")],
    ["battalions","Two rocks","Through the forest in thousands","881–886",
      "The wounded had once advanced with comrades now far away. Battalion after battalion broke up and formed lines again. Men passed on all sides of the sleeper and nearly stepped on him.",
      [[812,559],[792,484],[828,389]],[0],boardLink("earlier","When the troops passed")],
    ["battle","Undergrowth","A battle almost beside him","785–789, 886–892",
      "The narrator names the sounds that fail to wake him, first musketry and cannon, then a phrase from Job 39, verse 25. The warhorse in Job senses battle from far away. The boy sleeps through one close by.",
      "Bierce gives the nearness of the fighting but no direction from the rocks. This stop locates the sleeper’s surroundings only.",[0,4],boardLink("battle","The guns he did not hear")],
    ["debris","Discarded gear","What the troops left","870–876",
      "A rolled blanket, a heavy knapsack and a broken gun mean little to the boy. The narrator reads them as traces of flight. The gun is a musket on p. 49 of the Steele volume and a rifle at line 874 here.",
      "The narrative gives the debris of retreat without tracing a line of flight from the battle.",[0,2]],
    ["retreat","Muddy lowland","The second impression","876–881",
      "The gear suggests flight. The mud supplies its direction relative to the earlier march. The observer who could put the signs together belongs to the narrator’s example. No guide speaks to the boy here.",
      [[898,686],[866,665]]],
    ["stones","The brook","An earlier crossing by the wounded","894–904",
      "The less severely wounded got across before the child. Blood on the projecting stones distinguishes their passage from the later arrival of the men who can only get as far as the water’s edge.",
      [[779,624],[759,541],[717,495]]],
  ]);

  trace("glow", "Where the firelight falls", "#b26821",
    "Follow the light as the narrator describes its effects. This route traces what comes into view. A glance across the water can span a distance that the wounded cannot cross.", [
    ["branches","Belt of trees","The first red light","854–856",
      "The expected deepening of twilight stops. A glow beyond the brook leaves a fine dark pattern of branches and trunks. At first the narrator gives us the screen of trees without naming what burns."],
    ["grass","Lit grass","The shadows exaggerate","856–858, 915–918",
      "The fire makes a grotesque double of each creeping figure. The men’s shadows seem to mock the effort it costs them to move. The boy will play with his own shadow on the other side.",
      [[583,629],[720,592],[859,614]]],
    ["buttons","Among the men","What the gleam picks out","829–833, 858–861",
      "Red now tinges the pallor he associated with clown paint. The stains stand out more clearly. Even small bits of metal and the buttons on the men’s clothes catch the light.",
      [[963,581]]],
    ["source","Burning house","Light from above","894–896, 918–919, 932",
      "Smoke over the fire reflects its light back down. Only later do we learn that a dwelling is burning. We have to wait longer still to learn which dwelling it is.",
      "After the account of the battle, the narrator shifts to the fire across the creek. The men remain on the slope."],
    ["mist","Mist","The same mist turns gold","791–794, 894–897",
      "Earlier a pale strip of mist made the boy turn his back on the brook. In reflected light the winding strip looks golden. The obstacle to the return has changed its appearance.",
      [[297,288],[474,304],[595,332]]],
    ["color","The brook","Two different reds","897–900",
      "Reflection explains the red flashes on moving water. A short correction gives the red on the stones a different cause. The narrator names the blood and the men who left it on their way across.",
      [[691,382],[682,419]]],
    ["pillar","Home bank","A light to follow","900–902, 911–913, 918, 932",
      "The boy points to a light that the narrator compares to the pillar of fire. Compare Exodus 13, verses 20–22. Here a child has appointed himself leader, and the light leads him straight back to a burning house.",
      [[627,486],[594,522]],[0,5],boardLink("wave","Where the sword points")],
    ["shadow","The field","One shadow answers","915–919",
      "The illumination makes the trees easy to pass through. In the field he can turn and find a playmate in his shadow. When he looks ahead into the full glare he sees no living creature.",
      [[481,666],anchors.belt,anchors.fence,[224,604]]],
    ["last","Grass by the ruin","Visible in the glare","919–921, 934–942",
      "At first the light makes the place look deserted. Only after a half circuit can he see a woman lying in the grass. The same fire that gave him a shadow to play with now shows him her injuries.",
      "The line of sight changes as he goes round the building. His intervening play and recognition are traced in the last route.",[0],boardLink("deaf","What comes after the discovery")],
  ]);

  trace("home", "Half a circuit of the ruin", "#844354",
    "The field, the view of the outbuildings and the ground beside the house supply three different kinds of recognition. The boy reaches the fire long before he knows where he is.", [
    ["climb","Fence","Out of the trees","915–917",
      "He trusts that his followers will come along after him. The fence is the first boundary he has to climb on this side. Beyond it Bierce describes the running of one child alone."],
    ["run","The field","A field he crosses at a run","724–725, 917–918, 927–932",
      "The opening gives us a small field around the home. On his return he crosses a field without a sign of recognition. The two fields share a mark here because of what follows. They may be different fields."],
    ["dance","Edge of the heat","Another lesson in imitation","742–745, 918–921",
      "In the wood he copied the positions of soldiers. At the fire he copies the sway of the flames. The building still has no name beyond its use as a dwelling.",
      [[222,437],[244,401]],[0],boardLink("pictures","The earlier poses")],
    ["gather","Heavy fuel","Objects too heavy to throw","921–923",
      "The search for fuel sends him running about the ruin. The heat sets the distance of the throw. Bierce names no particular piece of fuel, so the scale of this circuit is an illustration.",
      [[281,351]]],
    ["surrender","Edge of the heat","His last throw","923–925",
      "When the other objects prove too heavy he gives the fire his sword. The narrator treats this as a surrender to nature. His despair comes from failing to feed the flames.",
      [[269,329],[250,342]],[0],boardLink("throw","The narrator ends his career")],
    ["outbuildings","Outbuildings","Something he has seen before","927–929",
      "A change of position brings some other buildings into view. Familiarity comes first as a dreamlike impression. He stands still to consider it.",
      "He sees the outbuildings from beside the ruin. The story gives no walk over to them."],
    ["turn","Burning house","The world swings round","929–934",
      "The whole plantation seems to turn, even the wood around it. His sense of direction reverses. The house stays where it has been all along. In the Steele volume, p. 52, both the sword’s destruction and this recognition fall on the same page.",
      "He recognizes the burning house as he stands still. The plantation turns in his perception.",[0,2],boardLink("home","Recognition at 932")],
    ["discovery","Grass by the ruin","A body in the light","934–951",
      "He stumbles halfway round the house. The woman’s hands grip grass. His own hands move in uncertain gestures before the cries. The narrator attributes her injury to a shell and never names her. His lips still tremble as he stands still.",
      [[123,324],[65,311],[47,251],[54,198]],[0],boardLink("deaf","The final disclosure")],
  ]);
  return { routes, passages };
}

function rabbit(x,y) {
  const ear = (dx,turn) => place(shape(ring(0,-62,6,27,12),"interior",cloth),x+dx,y,{turn});
  return group(
    ear(-9,-8),ear(-8,7),
    shape(ring(x+6,y-18,15,20),"interior",cloth),
    shape(ring(x-7,y-42,14,12),"interior",cloth),
    shape(ring(x-12,y-44,2),"metal",ink),
    shape(ring(x+23,y-7,7),"interior",skin),
    shape(ring(x+10,y-12,12,13),"interior",wood),
    shape(ring(x-3,y-3,16,4),"interior",wood),
    shape(ribbon([[x-2,y-27],[x-19,y-30],[x-21,y-23]],7,5),"interior",wood)
  );
}
function ruin([x,y]) {
  const rnd = dice(932);
  return group(
    // Broken rafters and a gap in the front wall.
    shape([[x-92,y],[x-92,y-96],[x-62,y-74],[x-30,y-99],[x,y-65],[x+71,y-104],[x+92,y-91],[x+92,y]],"foundation",cloth,"diagonal"),
    times(9,i => fire(x-78+i*20,y-45,{scale:rnd(9,14),logs:false})),
    [[-90,-124,2,-60],[44,-76,86,-132],[-90,-80,-62,-112]].map(([a,b,c,d]) =>
      shape(ribbon([[x+a,y+b],[x+c,y+d]],9),"roof",ink)),
    shape([[x-94,y],[x-94,y-74],[x-78,y-68],[x-66,y-77],[x-59,y-47],[x-17,y-51],[x-17,y]],"masonry",wood,"horizontal"),
    shape([[x+14,y],[x+14,y-32],[x+62,y-43],[x+67,y-60],[x+92,y-52],[x+94,y]],"masonry",wood,"horizontal"),
    times(5,i => fire(x-66+i*33,y-9,{scale:rnd(5,11),logs:false})),
    shape(box(x-99,y-7,202,9),"foundation",ink),
  );
}
// The blanket tied at both ends, the abandoned pack and the broken gun
// distinguish the retreat from the men still crawling past it (870–876).
function abandonedKit(x,y) {
  const blanket = group(
    shape(ribbon([[0,0],[-18,0],[-36,-2],[-42,-7],[-42,-13],[-39,-17],[-28,-17],[-15,-14],[0,-10]],10),"interior","#ab8052"),
    shape(box(-7,-16,3,21),"roof",ink),
    shape(ring(1,-10,3,5,8),"interior",wood),
    shape(ring(1,0,3,5,8),"interior",wood)
  );
  const pack = group(
    shape([[-15,-7],[-12,-23],[-7,-25],[12,-25],[15,-21],[15,-5],[11,0],[-10,0]],"interior",cloth),
    shape([[-15,-21],[-9,-28],[13,-27],[16,-16],[6,-12],[-15,-14]],"roof","#a27f52"),
    [-6,6].map(dx => shape(box(dx,-27,3,26),"metal",ink)),
    [-6,6].map(dx => shape(box(dx-1,-12,5,4),"metal",skin))
  );
  const gun = group(
    shape([[-35,2],[-34,-6],[-14,-4],[-8,-6],[0,-6],[-3,-3],[2,-1],[-13,-2]],"roof",wood),
    shape([[-1,-6],[28,-6],[28,-3],[4,-3]],"metal",ink),
    shape([[23,1],[42,5],[41,7],[22,4]],"metal",ink)
  );
  return group(place(blanket,x-9,y,{turn:-8}),place(pack,x+16,y+4,{turn:11}),place(gun,x+72,y+4,{turn:-9}));
}

function squirrel(x,y) {
  const tail = smooth([[-7,-3],[-19,-8],[-30,-23],[-24,-37],[-11,-38],[-6,-29],[-12,-24],[-21,-28],[-13,-15]],4,true);
  const fur = "#9a5a33";
  return place(group(
    shape(tail,"interior",fur),shape(ring(0,-10,12,10),"interior",fur),
    shape(ring(-3,-7,8,7),"interior","#b67a44"),
    shape([[7,-12],[8,-30],[13,-22],[22,-16],[21,-12],[12,-10]],"interior",fur),
    shape(ring(15,-18,1.8),"metal",ink),
    shape(ribbon([[6,-9],[10,-4],[20,-4]],5,2),"interior",fur),
    shape(ribbon([[-3,-3],[-14,1],[-20,0]],5,2),"interior",fur)
  ),x,y,{scale:0.83});
}

function details() {
  return group(
    abandonedKit(953,690),
    // The house is on the left. The shapes stretching right from the men
    // belong to the light at 856–858, long before the boy names its source.
    [[866,532],[984,578],[1053,647],[905,742]].map(([x,y],i) => {
      const outline = i % 2 === 0
        ? [[-55,0],[-44,0],[-16,5],[-2,2],[33,0],[39,3],[14,7],[44,11],[47,16],[8,17],[-5,21],[-15,18],[-12,11]]
        : [[-56,0],[-42,0],[-30,5],[24,0],[33,2],[15,6],[48,9],[57,13],[32,15],[10,12],[2,16],[-8,14],[-15,10]];
      return place(shape(outline,"interior","#b49860"),x,y);
    }),
    // Two sides of the tangle where we lose the boy’s direction.
    [948,1115].map((x,i) => place(group(
      times(4,j => {
        const k = j*11-18;
        return group(
          shape(ribbon([[k,0],[k-5,-8],[k+5,-20]],2.1,1),"roof",cloth),
          shape([[k-5,-8],[k-10,-13],[k-4,-12]],"roof",cloth),
          shape([[k,-14],[k+5,-11],[k,-10]],"roof",cloth)
        );
      }),
      shape(ribbon([[-31,-9],[-10,-4],[16,-12],[28,-10]],2),"roof",wood)
    ),x,i ? 337 : 312,{flip:!i})),
    // A few strips of the golden mist, well above the stepping stones.
    times(3,i => {
      const y = 318+i*13;
      return shape(ribbon(smooth([[625+7*i,y],[654,y-3],[684,y+4],[728+4*i,y-4]],9),3.5,1),"interior","#ead39e");
    }),
    squirrel(912,201)
  );
}

function forest() {
  const { woods,brook,field,rabbit:path,rocks,tree:oak,fence,ruin:houseSite } = anchors;
  const { routes, passages } = walk();
  const site = routes[0].stops.map(n => places.settlements[n].at);
  const roads = passages.slice(0, site.length - 1).flatMap(({via},i) => via ? [{ kind:"track", minZoom:1, points:[site[i], ...via, site[i+1]] }] : []);
  const water = smooth([[609,-25],[627,124],[676,271],brook,[712,606],[647,802],[708,991]],21)
    .map(([x,y]) => x === brook[0] && y === brook[1] ? brook : [round(x),round(y)]);
  const rnd = dice(724);
  const creek = group(
    shape(ribbon(water,93,116),"water","#518492","wave"),
    [-1,1].map(d => line(offset(water,50*d),1.5,"cable")),
    // Stones spread over the stream bed, without assigning a ford.
    times(15,i => rock(brook[0]+rnd(-40,40),brook[1]+rnd(-55,65),
      {w:rnd(10,21),h:rnd(6,12),seed:i,tint:i%3 ? "#cdb999":brick}))
  );
  const rails = group(
    times(2,i => shape(ribbon([[fence[0]-42,fence[1]-125+i*22],[fence[0]+18,fence[1]+86+i*22]],7),"roof",wood)),
    times(6,i => shape(box(fence[0]-44+i*12,fence[1]-140+i*42,9,54),"roof",wood))
  );
  const dots = times(12,i => shape(ring(1010+12*i,360+Math.sin(i*0.55)*6,2.7,2.7,7),"metal",ink));
  const outward = arrow([[woods[0]+32,woods[1]],[546,348],[674,420],[794,391]],{tail:6,neck:13,head:36,length:32});
  const back = arrow([[802,562],[685,522],[599,619],[508,687]],{tail:6,neck:13,head:36,length:32});
  const slope = times(4,i => line(coords(smooth([[1327-24*i,485],[1336-11*i,613],[1211-20*i,806],[1121-21*i,891]],35)),0.8,"cable"));
  const forests = [
    grove([[258,14],[482,14],[424,145],[510,244],[601,253],[553,319],[365,295],[299,254],[330,174],[244,126]]),
    grove([[277,421],[389,358],[485,436],[485,517],[537,601],[632,742],[569,947],[38,945],[20,780],[164,737],[254,811],[343,759],[300,642]]),
    grove([[750,224],[913,32],[1005,66],[1101,175],[1178,154],[1282,50],[1384,67],[1379,546],[1250,401],[1286,330],[1215,174],[962,235]]),
    grove([[1150,758],[1239,594],[1295,623],[1377,475],[1379,946],[1151,929]]),
  ].map((pts,i) => coords(rough(smooth(pts,39,true),{amp:8,levels:1,seed:i+9})));
  const scene = group(
    creek, slope, dots, rails, details(),
    // The woods close the frame except where the boy passes through.
    [[323,158,119],[428,174,93],[560,314,91],[331,320,85],[493,290,56],
     [776,268,60],[851,213,65],[981,218,138],[1073,246,88],[1310,301,134],
     [1289,514,84],[1247,659,72],[1292,785,108],[1342,871,92],[1221,905,98],
     [776,928,97],[339,709,99],[493,635,100],[576,816,99],[384,788,70],[95,875,110],
     [187,913,89],[281,892,96],[518,921,65]].map(([x,y,h],i) =>
      tree(x,y,{kind:i%4===0?"poplar":"oak",h,seed:x,tint:i%3 ? "#8b9357":"#b58041"})),
    tree(...oak,{kind:"oak",h:219,seed:998}),
    tree(372,530,{kind:"bare",h:155,seed:123}),
    tree(420,611,{kind:"bare",h:85,seed:98}),
    tree(1321,412,{kind:"bare",h:114,seed:28}),
    // Back at the plantation people are searching (lines 781–783).
    person(77,574,{scale:3,pose:"walk",tint:cloth}),
    person(139,561,{scale:3,pose:"point",skin:"#915f40",tint:wood}),
    times(6,i => tree(50+i*21,584+3*(i%2),{kind:"bush",h:23,seed:i})),
    house(108,131,{w:32,pitch:11,scale:1.7,chimney:false,lit:false}),
    house(209,127,{w:32,pitch:11,scale:1.3,chimney:false,lit:false}),
    ruin(houseSite),
    person(field[0]+33,field[1]+32,{pose:"run",hold:"sword",scale:3.1,tint:brick}),
    rabbit(...path),
    ...[[-41,1,49], [48,2,61]].map(([dx,dy,w])=>rock(rocks[0]+dx,rocks[1]+dy,{w,h:43})),
    person(...rocks,{pose:"lie",scale:2.65,hold:"sword"}),
    [[846,106],[906,78],[873,86]].map(([x,y])=>bird(x,y,{scale:1.8})),
    [[793,608,0.79],[866,532,0.89],[984,578,1.04],[1053,647,1.07],[905,742,1.1]].map(([x,y,k],i)=>
      place(crawling(0,0,k,i%2===0),x,y,{flip:true})),
    place(boy(0,0,0.86),558,542,{flip:true}),
    shape(outward,"metal",wood), shape(back,"metal",brick),
    // Two directions in the mud. Traces of the soldiers are not a second
    // journey for the boy, and the story gives no troop itinerary.
    [1,-1].map(d => times(5,i => {
      const x = 778+24*i, y = 648+4*i+8*d;
      return group(shape(ring(x,y,5,3,8),"metal",cloth),shape(ring(x-8*d,y,2.3,2.3,8),"metal",cloth));
    })),
  );
  return {
    name:"The same brook twice", sources:[...sources, byron], anchors, routes, scene, passages, places,
    land:{ rivers:[water], forests, roads },
    geography:{ chart:"land", climate:"none", survey:true, allEstimated:true, cartouche:[638,67] },
    note:"Read the two arrows as visits to one brook. The first follows an imaginary enemy. The second leads toward the fire. From that bank the boy looks back and waves his cap. The dots recall his wandering after the rabbit. Choose a route to follow the men to water, read the traces of the battle or look back at the farm. Gaps mark a shift of scene or a lost trail.",
    limits:"This illustrated plan joins successive scenes. The bends, trees, buildings and relative sizes are imagined. Bierce names no ford, no compass bearing and no battlefield position. Both crossings use stones, possibly different ones. The smaller labels mark details of the story. A mark for a crowd, a battle or an object gives its relation to nearby landmarks only. The line of sight to the outbuildings implies no visit there. The apparent turn of the farm at line 932 happens in the boy’s perception.",
  };
}
publish("-land",forest);
