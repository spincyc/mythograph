// node tools/generators/expert-system.js [data/expert-system[-timeline]]
const assert = require("node:assert/strict");
const path = require("node:path");
const { writeSheet } = require("../kit/write");
const { ring, arc, round, smooth, times } = require("../kit/shapes");
const plates = require("../../data/plates/tchaikovsky.json");
const evidence = require("../../research/tchaikovsky/expert-system.json");
const group = "expert-system";
const {brother, champion} = Object.fromEntries(evidence.books.map(b => [b.id, b.title]));
const source = (volume, n) => plates["the-expert-systems-" + volume].sources[n - 1][1];
const sources = [
  ...[1, 3, 4, 6].map(n => source("brother", n)),
  ...[1, 3, 4].map(n => source("champion", n)),
  "https://www.goodreads.com/book/show/50663061-the-expert-system-s-champion",
  evidence.sources.find(s => s.id === "southern").url,
];
const common = { title: "The Expert System", companion: group, author: "Adrian Tchaikovsky",
  category: "Science fiction", preview: [0, 0, 1400, 960], sources };
const books = (end) => [
  {title: brother, sources: sources.slice(0, 4), routes: [],
    limits: "Chapters 1 and 2 in the Dial-A-Book excerpt end with Handry still helping in Aro. The later bargain comes from PT41 and PT46 in Google Books and the Black Gate account. The intervening journey remains open."},
  {title: champion, sources: sources.slice(4, end), routes: [],
    limits: "Everand’s prologue preview follows Bain and Lena. A reader transcribes Graf’s appeal. Publishers Weekly locates the negotiation and identifies the brackers. These accounts give no arrival by the Order at Tsuno."},
];

// The references below count from zero in the shared list. Book routes
// use the smaller list belonging to the volume.
const prologue = "Prologue · The Sister Colony, Part One · ";
const scenes = {
  verdict: ["Sethr’s sentence", "Chapter 1 · Elhern’s verdict", [0],
    "Elhern speaks in the voice of the Lawgiver. Severance is the recommendation for Sethr, who broke Broed’s arm. Handry is thirteen and in the audience."],
  splash: ["Handry’s heel", "Chapter 1 · the unattended cauldron", [0],
    "Two days after the judgment, Handry tries to leap over Doctor Corto’s pot. His heel catches the rim. The boiling mixture splashes his leg, side and face."],
  rescue: ["A rush to help", "Chapter 1 · cloths and gloves", [0],
    "People race to wipe off the hot Severance. The splash has already left its mark."],
  daub: ["The cooled dose", "Chapter 1 · Sethr’s anointing", [0],
    "From the front of the crowd Handry sees Elhern rub the cooled mixture into Sethr’s skin. The crowd draws back. Handry still sees the man he knew."],
  fleas: ["Fleas jump clear", "Chapter 1 · after Elhern releases Sethr", [0],
    "Handry can just make out the movement of fleas leaving Sethr. Other people already treat Sethr as a stranger."],
  found: ["A hunter finds Sethr", "Chapter 2 · opening paragraph", [0],
    "The chapter jumps thirty days to a hunter’s discovery. Berry juice stains Sethr’s hands and mouth over the marks of Severance. The passage gives no day of death."],
  berries: ["Edrauthaberries", "Chapter 2 · Sethr’s body and Handry’s recollection", [0],
    "The berries kill Sethr. Handry vomits up the same fruit ten days before the hunter finds Sethr’s body."],
  bread: ["Bread baked hard", "Chapter 2 · meat and bread", [0],
    "Handry cannot keep down even a mouthful of meat. He can manage bread if it is baked almost to burning. His neighbours scrubbed away much of the mixture."],
  bedding: ["No fleas in bed", "Chapter 2 · recovery, the missing fleas", [0],
    "Handry finds no fleas where he sleeps. He believes their bites helped him stay healthy. The sickness he describes does not prove that belief."],
  wasps: ["Wasps veer away", "Chapter 2 · recovery, after the fleas", [0],
    "The wasps now give Handry a wide berth. He used to expect the sting."],
  fields: ["Back in the fields", "Chapter 2 · fields and woodworking", [0],
    "Handry helps in the fields, works wood and scares off Helibugs. He thinks his neighbours have lost the very ability to like him. He is still at work in Aro."],
  iblis: ["Architect Iblis", "Orovo · PT41, the tall woman", [1],
    "At Orovo Handry identifies the tall woman as Iblis, the Architect."],
  food: ["Food for the Severed", "Orovo · PT46 and Black Gate’s account of the new village", [2, 3],
    "Feeding the outcasts draws more workers to the settlement. Hunger gives the Architect a way to recruit them."],
  clearing: ["Eight days of work", "Orovo · PT46, clearing Harboons", [2],
    "Outcasts clear Harboons for eight days to make room for the new settlement. Some of the workers die."],
  drone: ["Another drone lost", prologue + "Bain’s pod", [4],
    "Bain has been awake for seventy-two hours. Lena Dal interrupts him just as he is about to sleep. She reports the loss of another sampling drone."],
  escort: ["Lena asks for arms", prologue + "ready room", [4],
    "Half an hour later Bain is back in the ready room. Lena wants armed escorts because the creatures on the shore keep eating the samplers."],
  camp: ["Shelter for the camp", prologue + "walk from the domes", [4],
    "Lena, Shay Park and Orindo Snapper escort a wheeled sampler. The colony shelters behind a boulder at the high-water mark. Lena considers more than one way it might have got there."],
  sea: ["Plankton at sea", prologue + "view from the boulder", [4],
    "The water looks green and murky under a film of plankton. For all Lena’s distaste, this is the habitat the expedition thinks most promising for human use."],
  strand: ["Purple debris", prologue + "strand line", [4],
    "Beyond the boulder Lena sees a line of purple decay among the remains of marine animals. The drone picks through what the sea has left."],
  shells: ["Thirty in sight", prologue + "Lena counts the beachcombers", [4],
    "Lena can see thirty shell bearers. They remind her of snails until she considers the fingerlike legs. Her count applies to this view alone. The rows group the tally for counting."],
  separation: ["Family separation", "Macmillan · Book Details, opening sentence", [5],
    "Macmillan measures ten years from Handry’s separation from family and friends. This is the starting point used here for the Order’s present."],
  priest: ["Becoming priest", "The Southern Bookseller Review · opening paragraph", [8],
    "The reviewer measures ten years from Handry becoming priest of the Order of Cain. The two descriptions give no means of dating that change against the separation."],
  circuit: ["The Order of Cain", "Macmillan · village visits and Publishers Weekly · the Order", [5, 6],
    "Handry’s travelling group takes in people abandoned by the villages. Publishers Weekly describes how the Order builds ties among the settlements."],
  siblings: ["Handry and Melory", "Publishers Weekly · siblings and Orovo", [6],
    "Handry leads the Order. His sister Melory hosts a physician’s ghost. The review places them both at the talks in Orovo, a regular stop."],
  amorket: ["Amorket", "Publishers Weekly · confrontation at Orovo", [6],
    "Amorket hosts the Champion sent to fight the Order. Handry and Melory negotiate with her."],
  graf: ["Graf’s appeal", "Goodreads · transcribed call to the priest and Publishers Weekly · Orovo", [7, 6],
    "A reader transcribes Graf’s plea for Tsuno. Publishers Weekly places the talks at Orovo and names the brackers."],
  tsuno: ["Tsuno under siege", "Goodreads · Graf names Tsuno and Publishers Weekly · the siege", [7, 6],
    "The speakers say they have just left Tsuno. Publishers Weekly identifies brackers as the threat there. A plea reaches the Order at Orovo. The Order’s arrival at Tsuno remains unconfirmed."],
};
function claim(id) {
  const [name, locator, refs, note] = scenes[id];
  return {id, name, locator, refs, note, books: [refs[0] < 4 ? brother : champion]};
}
function join(a, b) {
  const left = claim(a), right = claim(b);
  assert.deepEqual(left.books, right.books);
  return {books: left.books, locator: left.locator + " · " + right.locator,
    refs: [...new Set([...left.refs, ...right.refs])]};
}

function board() {
  const spec = [];
  let book;
  const mark = m => spec.push({...(book && {books: [book]}), ...m});
  const words = (x, y, text, size, tint = "ink", style = "label") =>
    mark({mark: "text", at: [x, y], text, style, tint, size});
  const clean = pts => pts.map(p => p.map(round));
  const line = (points, tint = "ink", weight = 1.3, style) =>
    mark({mark: "rule", points: clean(points), tint, weight, line: style});
  const shape = (points, tint, fill, weight = 1.8, id) =>
    mark({mark: "shape", points: clean([...points,points[0]]), tint, fill, weight, ...(id && claim(id))});
  const card = (id, box, title, text, tint, line = "solid", size = 23) =>
    mark({mark: "card", ...claim(id), box, title, text, tint, size, line, weight: 2});
  const link = (id, from, to, tint, options = {}) =>
    mark({mark: "link", ...claim(id), from, to, tint, arrow: "end", weight: 3.2, size: 19, ...options});
  line([[44, 199], [1356, 199]], "gold", 2, "double");
  line([[736, 225], [736, 915]], "gold", 1.5, "double");
  for (const [x, volume, main, sub, tint] of [
    [263, "I  ·  Brother", "A sentence and a splash", "Who still belongs in Aro?", "red"],
    [1137, "II  ·  Champion", "A plea from Tsuno", "Who interrupts the talks at Orovo?", "teal"],
  ]) {
    words(x, 71, volume, 17, tint, "heading");
    words(x, 116, main, 34, tint);
    words(x, 153, sub, 21, "ink", "caption");
  }

  book = brother;
  words(370, 243, "Aro  ·  Severance", 17, "red", "heading");
  // The seal belongs to the judgment. Drops of the same mixture mark
  // both rows. The berries open both outcomes without realigning them.
  const drop = (x, y, r, id) => shape([[x,y-r*1.9], ...arc(x,y,r,r,-28,208,16)], "red", "red", 2.3, id);
  const rim = ring(111, 322, 47, 47, 48).map(([x,y], i) =>
    i % 2 ? [x, y] : [111 + (x-111)*1.15, 322 + (y-322)*1.15]);
  shape(rim, "red", "red", 2.4, "verdict");
  shape(ring(111,322,38,38,32), "red", "paper");
  drop(111, 329, 16);
  words(231, 316, "Sethr", 30, "red");
  words(231, 346, "Sentenced", 19, "ink", "caption");
  card("daub", [309, 282, 159, 76], "Cooled dose", "Elhern rubs it in", "red");
  card("found", [531, 282, 171, 76], "Fatal meal", "A hunter finds him", "violet");
  // A tilted cauldron with a crescent of liquid leaping over its lip.
  shape(smooth([[61,452],[69,495],[101,510],[137,506],[158,467],[156,447],[114,437]], 7, true),
    "ink", "ink", 2.4, "splash");
  shape(ring(108,450,54,12,30), "ink", "paper", 2.4);
  shape(smooth([[63,450],[86,445],[102,432],[111,443],[132,425],[131,443],[155,451],[108,458]], 5, true), "red", "red");
  line(arc(109,472,40,28,19,146), "ink", 1.5);
  for (const [x,y,r] of [[103,413,8],[140,397,6],[153,424,5],[85,431,4]]) drop(x,y,r);
  words(231, 467, "Handry", 30, "red");
  words(231, 497, "By accident", 19, "ink", "caption");
  card("rescue", [309, 435, 159, 76], "Hot splash", "Neighbours rush in", "orange");
  card("bread", [531, 435, 171, 76], "Hard bread", "The berries come up", "violet");
  line([[478,388],[494,396],[522,373]], "green", 3);
  for (const [x,y,id] of [[481,399],[513,399],[497,413,"berries"]]) {
    shape(ring(x,y,14,14,18), "violet", "violet", 2.2, id);
    line(arc(x,y,9,9,200,269,5), "violet", 1.8);
  }
  words(371,405,"Edrauthaberries",20,"violet","caption");
  for (const [to, y] of [["found",360],["bread",432]]) {
    mark({mark:"link", id:"fruit-"+to, from:"berries", to, name:to === "found" ? "Sethr’s last meal" : "Handry’s bitter fruit", onFocus:"berries",
      tint:"violet", weight:2, via:[[516,y]], arrow:"end", ...join("berries",to), note:claim("berries").note});
  }

  // The direction of the neighbours’ response reverses before Handry leaves.
  line([[58,548],[703,548]], "gold", 1);
  words(380,588,"Aro’s neighbours",31,"red");
  words(137,652,"Handry",25);
  words(602,652,"Neighbours",25);
  mark({mark:"link",id:"help",from:[513,620],to:[194,620],arrow:"end",label:"They rush to help",
    name:"Help at the cauldron",...join("splash","rescue"),note:claim("rescue").note,weight:3.6,size:22,tint:"teal"});
  link("fields", [194,666], [513,666], "red", {label:"They shrink away", weight:5, size:23});
  words(380,708,"Handry is back in the fields.",21,"ink","caption");
  line([[58,730],[703,730]], "gold", 1);
  words(380,768,"Orovo  ·  A new settlement",16,"gold","heading");
  card("iblis", [56,805,163,78], "Iblis", "Architect", "gold");
  card("clearing", [527,805,176,78], "The Severed", "Some die at work", "red");
  link("food", "iblis", "clearing", "gold", { via:[[270,813],[475,813]], label:"Food", size:21 });
  mark({mark:"link", id:"labour", from:"clearing", to:"iblis", via:[[475,876],[270,876]], arrow:"end",
    ...join("clearing","iblis"), name:"Clearing Harboons", note:claim("clearing").note,
    label:"Clearing Harboons", size:20, tint:"red", weight:3});
  line([[227,900],[227,911],[305,911]],"red",1.6);
  line([[519,900],[519,911],[441,911]],"red",1.6);
  words(373,917,"Eight days",20,"red");

  book = champion;
  words(1050,243,"Prologue  ·  The Sister Colony",17,"teal","heading");
  // A profile of the strand, with a tally beside the shelter. Count only
  // the shells in view. Neither the grouping nor the spacing is geographic.
  line([[774,385],[903,382],[985,405],[1126,416],[1206,429],[1350,429]],"gold",2);
  shape([...arc(831,383,46,38,180,360,20)],"ink","gold",2);
  line(arc(831,383,17,38,180,360,12),"ink",1.2);
  line([[800,356],[863,356]],"ink",1.1);
  shape([[865,383],[894,304],[930,271],[961,282],[977,358],[959,399],[903,385]],"green","green",2.1,"camp");
  line([[894,304],[929,314],[961,282]],"green",1.3);
  line([[929,314],[948,366],[934,391]],"green",1.2);
  line([[883,372],[916,350],[929,314]],"green",1.2);
  shape([[962,399],[1128,404],[1200,420],[1204,429],[1126,416],[985,405]],"violet","violet",1.8,"strand");
  shape([[1195,394],[1350,394],[1350,429],[1206,429],[1151,415]],"teal","teal",1.7,"sea");
  for (const [x,y] of [[1205,386],[1225,369],[1255,362]]) {
    line(times(41,i=>[x+(1350-x)*i/40, y+3*Math.sin(Math.PI*i/5)]),"teal",1.8);
  }
  // Thirty shell silhouettes. A single label opens the whole observation.
  for (let i=0;i<30;i++) {
    const x = 1004 + i%10*29 + Math.floor(i/10)*7, y = 288 + Math.floor(i/10)*29;
    shape([[x-10,y+5],[x-9,y-2],[x-4,y-8],[x+12,y-10],[x+8,y-1],[x+9,y+5]],"teal","teal",1.4);
    line([[x-5,y+5],[x-5,y+9],[x-8,y+11]],"teal",1.5);
    line([[x+3,y+5],[x+4,y+10],[x+7,y+11]],"teal",1.5);
  }
  card("shells", [982,365,186,34],"Thirty in sight",undefined,"teal","solid",19);
  words(875,448,"Sheltered camp",19,"green");
  words(1066,448,"Purple debris",19,"violet");
  words(1275,455,"Plankton",19,"teal");
  words(1063,493,"Lena’s count covers one view.",20,"ink","caption");

  line([[775,523],[1350,523]],"gold",1);
  words(1063,563,"Orovo  ·  The negotiation",17,"teal","heading");
  card("circuit",[774,590,193,50],"Order of Cain",undefined,"teal");
  card("siblings",[774,702,193,86],"Handry and Melory","She hosts a physician","teal","dashed",20);
  card("amorket",[1161,702,188,86],"Amorket","She hosts the Champion","teal","dashed");
  mark({mark:"link",id:"stop",from:"circuit",to:"siblings",name:"A regular stop",arrow:"end",weight:3,tint:"teal",
    label:"Orovo",side:"right",size:18, ...join("circuit","siblings"),note:claim("siblings").note});
  mark({mark:"link",id:"talks",from:"siblings",to:"graf",line:"dashed",weight:3,tint:"teal",
    name:"The talks at Orovo",...join("siblings","amorket"),note:claim("amorket").note});
  mark({mark:"link",id:"interruption",from:"graf",to:"amorket",line:"dashed",weight:3,tint:"teal",
    name:"An interruption",...join("graf","amorket"),note:claim("graf").note});
  card("tsuno",[966,834,196,75],"Tsuno","Brackers threaten the village","red","dashed",24);
  words(1064,667,"A call for help",21,"red","caption");
  mark({mark:"dot",...claim("graf"),at:[1064,745],r:14,shape:"diamond",label:"Graf",side:"above",size:34,tint:"red"});
  mark({mark:"link",id:"message",from:"tsuno",to:"graf",arrow:"end",line:"dotted",weight:2.4,tint:"red",
    ...join("tsuno","graf"),name:"News of the siege",note:claim("graf").note});
  spec.push({mark:"key",at:[1176,591],items:[
    {line:"solid",tint:"teal",text:"A visit"},
    {line:"dashed",tint:"teal",text:"Review"},
    {line:"dotted",tint:"red",text:"Message",arrow:true}],size:16});
  words(862,869,"Graf calls from",18,"ink","caption");
  words(862,895,"outside the talks.",18,"ink","caption");
  words(1261,869,"No visit to Tsuno",18,"ink","caption");
  words(1261,895,"is shown.",18,"ink","caption");
  return {id:group, name:"Who belongs?", sources:sources.slice(0,8), books:books(8),
    note:"In Aro the people who rush towards Handry after the accident soon shrink from him. At Orovo the outcasts have work, then a voice in negotiations. Follow the dotted plea from Tsuno to the gap between the speakers.",
    geography:{chart:"diagram",archetype:"board",cartouche:[700,109],subtitle:"Aro and the Order at Orovo",spec}};
}

function publish(sheet) {
  const dir = process.argv[2] || path.resolve(__dirname, "../../data", sheet.id);
  if (path.basename(dir) !== sheet.id) return;
  const {bytes, limit} = writeSheet(dir, {...common, ...sheet});
  assert.ok(bytes < limit, sheet.id);
  console.log(sheet.id, bytes, "of", limit);
}
publish(board());

function timeline() {
  const tracks = [
    ["people","People","Acts and choices","#226862"],
    ["living","Living things","Food and animals","#824683"],
    ["voices","Voices","Verdicts and reports","#972b24"],
  ].map(([id,label,sublabel,tint]) => ({id,label,sublabel,tint,kind:"thread"}));
  // Each step is a turn of attention. The two accounts of the decade form
  // a separate interval of comparison, outside the run of narrated scenes.
  const chapters = [
    ["judgment","Brother · Aro","Chapter 1","verdict splash rescue daub fleas"],
    ["recovery","The hunter’s find","Chapter 2","found berries bread bedding wasps fields",true],
    ["labour","Orovo","PT41–46","iblis food clearing",true],
    ["survey","Champion · The shore","Prologue","drone escort camp sea strand shells",true],
    ["decade","Ten years","Two accounts","separation priest",true],
    ["appeal","The interruption","Orovo","circuit siblings amorket graf tsuno"],
  ];
  const orders = {
    people: ["splash","rescue","daub","found","fields","iblis","clearing","camp","circuit","siblings"],
    living: ["fleas","berries","bread","bedding","wasps","food","sea","strand","shells","tsuno"],
  };
  const dates = {splash:"Two days later",found:"Thirty days later",berries:"Ten days earlier",
    clearing:"Eight days",drone:"72 hours awake",escort:"Half an hour later",separation:"Macmillan",
    priest:"Bookseller review",graf:"The call",tsuno:"The siege"};
  const disputed = new Set(["separation","priest"]);
  const highlights = new Set(["splash","found","berries","fields","clearing","drone","shells","separation","priest","graf"]);
  const events = [], segments = [], eras = [], ticks = [];
  for (const [id,label,date,keys,breakAfter] of chapters) {
    const sequence = keys.split(" "), t0 = events.length + 0.5, t1 = t0 + sequence.length;
    segments.push({id,t0,t1,mode:"linear",weight:sequence.length,breakAfter});
    eras.push({id,segment:id,t0,t1,label});
    ticks.push({segment:id,t:(t0+t1)/2,label:date,major:true});
    for (const key of sequence) {
      const track = Object.keys(orders).find(k => orders[k].includes(key)) || "voices";
      const t = events.length + 1;
      const certainty = disputed.has(key) ? "disputed" : id === "appeal" ? "inferred" : "canonical";
      const kind = ["found","shells"].includes(key) ? "discovery" : key === "graf" ? "convergence" : "milestone";
      events.push({...claim(key),segment:id,era:id,t,readingOrder:t,track,kind,date:dates[key] || date,
        major:highlights.has(key),certainty});
    }
  }
  const links = [
    ["verdict","splash","time-jump","Two days","The village stages the Severing two days after judgment. The accident comes first on that day."],
    ["daub","found","time-jump","Thirty days","Chapter 2 opens thirty days later with a discovery. Sethr is already dead."],
    ["daub","fleas","causal","Even the fleas","Handry sees the fleas desert Sethr once Elhern has marked him."],
    ["found","berries","retrograde","Back ten days","Handry dates his own failed meal from the day the hunter found Sethr."],
    ["rescue","fields","divergence","A change in Aro","The neighbours who rushed in to help Handry now shrink from him when he returns to work."],
    ["food","clearing","causal","A dangerous bargain","With food on offer the outcasts clear Harboons. Some die during the eight days of work."],
    ["drone","escort","time-jump","Half an hour","Lena interrupts Bain’s attempt to sleep. Half an hour later she presses her case for armed escorts."],
    ["escort","camp","causal","An armed party","Lena asks Bain for an escort and then sets out with two companions and the sampler."],
    ["separation","priest","divergence","Two starting points","The publisher and a reviewer count ten years from different moments in Handry’s life.","disputed"],
    ["amorket","graf","convergence","A plea interrupts","Graf’s words give the appeal. The review identifies the talks he interrupts.","inferred"],
    ["graf","tsuno","convergence","What threatens Tsuno?","Graf speaks of war. The review identifies the animals besieging the village.","inferred"],
  ].map(([from,to,kind,label,note,certainty = "canonical"]) =>
    ({from,to,kind,label,note,certainty,...join(from,to)}));
  const chronology = {
    basis:"Read Brother in the order Handry tells it. Chapter 2 opens with a hunter finding Sethr dead, then goes back ten days to Handry trying the same berries. At Orovo eight days measure the clearing of Harboons.",
    travel:"Champion opens with a different community. Lena catches Bain on the brink of sleep. Half an hour later they are in the ready room. After the shore survey, compare two ways of reckoning a decade before following the appeal from Tsuno.",
    uncertainty:"Steps follow passages and reports. Breaks leave the intervals open. Macmillan counts ten years from family separation and a reviewer from priesthood. The two accounts give no shared starting date. Graf’s call reaches Orovo without establishing a visit to Tsuno.",
    refs:[0,1,2,3,4,5,8,7,6],
  };
  const volumes = books();
  for (const volume of volumes) {
    const selected = events.filter(e => e.books.includes(volume.title));
    volume.routes.push({name:volume.title === brother ? "Aro and the clearing" : "The beach and the call",
      stops:selected.map(e=>e.name),note:volume.limits,refs:volume.sources.map((_,i)=>i)});
  }
  return {id:group+"-timeline",name:"Ten days and ten years",books:volumes,
    note:"What starts each count? The date when a hunter finds Sethr is firm enough for Handry to reckon backwards. Two accounts of the Order start the same decade at different points in his life.",
    geography:{chart:"timeline",archetype:"chronicle",cartouche:[700,43],calendar:"Order of passages and reports",
      tracks,events,links,eras,chronology,scale:{unit:"passage",xLeft:153,xRight:1352,segments,breakGap:28},axis:{ticks},
      dynamic:{defaultProjection:"story",projections:["story"],timeUnit:"Passage",playheadLabel:"Passage",
        presets:[{id:"all",label:"All passages"},{id:"living",label:"Food and animals",trackIds:["living"]},
          {id:"voices",label:"Verdicts and reports",trackIds:["voices"]}]},
      annotations:[
        {at:[206,184],width:278,title:"When did Sethr die?",text:"The hunter’s discovery opens chapter 2. Handry tried the berries ten days before that discovery. We cannot date Sethr’s last meal."},
        {at:[782,184],width:224,title:"A lost sampler",text:"Lena wants an armed escort. At the shore, the thirty shell bearers are just the ones she can see."},
        {at:[300,744],width:245,title:"What vanishes?",text:"The fleas desert Sethr. Handry remembers finding none where he sleeps. He thinks the bites once kept him healthy."},
        {at:[1010,710],width:240,title:"Whose decade?",text:"Macmillan counts from Handry’s loss of family life. The Southern Bookseller Review starts at his priesthood."},
      ]}};
}
publish(timeline());
