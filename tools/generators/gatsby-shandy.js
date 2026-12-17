// node tools/generators/gatsby-shandy.js [data/gatsby-shandy[-VIEW]]
// The two editions have independent positions, casts and scales.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { arc, box, group, line, place, ring, round, shape, skyline, smooth, times } = require("../kit/shapes");
const { carriage } = require("../kit/figures");
const { flat, shores, streams } = require("../kit/map");
const { writeSheet, writeJSON } = require("../kit/write");
const { fitProjection } = require("../fit-projection");
const { compile } = require("../data");
const { plateLimit, renderThumbSVG } = require("../build");
const plates = require("../../data/plates/travel.json");
const { shandy } = require("../../research/expansion-v4/gatsby-shandy.json").works;
const groupId = "gatsby-shandy";
const G = { id: groupId, title: "The Great Gatsby", author: "F. Scott Fitzgerald", plate: plates["the-great-gatsby"] };
const S = { id: groupId + "-sterne", title: "Tristram Shandy", author: "Laurence Sterne", plate: plates["tristram-shandy"] };

function draw(work, suffix, make) {
  const id = work.id + suffix;
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = process.argv[2] || path.resolve(__dirname, "../../data", id);
  const { title, author } = work;
  const { anchors, limits, routes = [], sources = [work.plate.sources[0][1]], ...sheet } = make();
  const { spec } = writeSheet(dir, { id, title, author, sources, companion: groupId,
    category: "Literary & historical", preview: [0,0,1400,960],
    books: [{ title, sources, routes, limits }], ...sheet });
  if (anchors) {
    // The kit checks the literal points first. Reuse those same vertices by
    // name on disk so a move also carries the static roads with it.
    const byPoint = new Map(Object.entries(anchors).map(([key, at]) => [at, key]));
    const named = p => byPoint.get(p) || p;
    const { places, land } = sheet;
    for (const stop of Object.values(places.settlements)) stop.at = named(stop.at);
    for (const road of land.roads) road.points = road.points.map(named);
    land.coast = land.coast.map(c => c.map(named));
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec, "utf8")), anchors });
    writeJSON(path.join(dir, "land.json"), land);
    writeJSON(path.join(dir, "places.json"), places);
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world));
  assert.ok(bytes < plateLimit(world), id);
  console.log(id, bytes, plateLimit(world));
}

// Numeric citations are one-based positions in the edition's travel plate.
// Additional passages give their lines in the same plain-text witness.
function cite(work, source, note) {
  const rows = [source].flat().map(s => typeof s === "string" ? [s, "", "", 1] : work.plate.events[s - 1]);
  return { locator: rows.map(r => r[0]).join(" · "), refs: [...new Set(rows.map(r => r[3] - 1))], note };
}
const scott = (n, note) => cite(G, n, note);
const sterne = (n, note) => cite(S, n, note);
const words = (x, y, text, size, style = "label", tint) => ({ mark: "text", at: [x,y], text, size, style, tint });
const rule = (points, tint, weight = 1.2, line) => ({ mark: "rule", points, tint, weight, line });
const card = (id, box, title, text, size, evidence, style = {}) =>
  ({ mark: "card", id, box, title, text, size, name: ({ "tom-out":"Tom drives out", "tom-home":"Tom drives home", "daisy-out":"Daisy rides out", "daisy-home":"Daisy heads home", pump:"Tom at the pump", denial:"Tom’s denial", listener:"Nick at the garage", pantry:"Nick at the window" })[id] || title, ...style, ...evidence });
const link = (id, from, to, label, evidence, options = {}) =>
  ({ mark: "link", id, from, to, label, arrow: "end", size: 17, weight: 2, ...options, ...evidence });

// A car is a fixed row. It is the two groups of people who cross.
function borrowed() {
  const spec = [
    words(625,72,"To Manhattan",26), words(1160,72,"To Long Island",26),
    words(625,102,"VII · From East Egg",17,"caption"),
    words(1160,102,"VII · From the Plaza",17,"caption"),
    words(896,89,"The party divides",14,"heading"),
    ...["gold","blue"].map((tint,i) => ({ mark:"band", box:[58,174+116*i,1284,94],tint })),
    card("touring",[78,186,302,70],"Gatsby’s touring car","Cream in Nick’s first description",24,
      scott([30,54],"Nick remembers cream paint, nickel, glass and green leather. At the garage Wilson calls the car yellow."),{shape:"plain"}),
    card("coupe",[78,302,302,70],"Tom’s blue coupé","The car Daisy chooses",24,
      scott([53,57],"Daisy elects to go with Gatsby in Tom’s coupé. The wrecked coupé after the party in III has no established connection to this car."),{shape:"plain"}),
    card("tom-out",[476,182,298,78],"Tom, Jordan and Nick","Tom tries the gears",22,
      scott(53,"Tom suggests exchanging cars. Nick sits in the front seat with Jordan and Tom as Tom drives away."),{tint:"gold"}),
    card("daisy-out",[476,298,298,78],"Daisy and Gatsby","A hand waves in passing",22,
      scott([53,55,57],"The coupé overtakes the others at the pump. When Tom catches up near Astoria, Nick identifies its colour. These passages leave the outward driver unnamed."),{tint:"blue"}),
    card("daisy-home",[1010,182,300,78],"Daisy and Gatsby","Tom sends them ahead",22,
      scott(62,"At the Plaza, Tom tells the pair to start home together in Gatsby’s car. His instruction says nothing about who will drive."),{tint:"gold"}),
    card("tom-home",[1010,298,300,78],"Tom, Jordan and Nick","They leave at seven",22,
      scott([63,68],"The three follow in Tom’s coupé. Tom drives it away from the garage. Nick reaches the scene after Myrtle is dead."),{tint:"blue"}),
    link("follow","tom-out","tom-home",undefined,scott([53,63],"Tom, Nick and Jordan change from Gatsby’s car to Tom’s."),{name:"Nick changes cars",tint:"blue",weight:3}),
    link("ahead","daisy-out","daisy-home",undefined,scott([53,62],"Daisy and Gatsby change from Tom’s coupé to Gatsby’s car."),{name:"Daisy changes cars",tint:"gold",weight:4}),
    words(700,430,"Wilson’s garage",19,"heading"),
    words(293,465,"The afternoon stop",21,"caption"),
    words(700,465,"A little after seven",21,"caption"),
    words(1107,465,"After the crash",21,"caption"),
    card("myrtle",[54,492,152,70],"Myrtle","At the window",19,
      scott(56,"Nick sees Myrtle peering down at the car. He thinks she has no idea that he is looking up at her.")),
    card("jordan",[376,492,140,70],"Jordan","In the car",19,
      scott(56,"Nick follows Myrtle’s gaze to Jordan. He supplies the thought that she has mistaken Jordan for Tom’s wife.")),
    link("gaze","myrtle","jordan","watches",scott(56,"Myrtle looks at Jordan. Nick interprets the expression on her face."),{tint:"teal"}),
    card("pump",[54,595,152,70],"Tom","At the pump",19,
      scott(54,"Tom has borrowed Gatsby’s car for the drive into town. He tells Wilson he bought it last week.")),
    card("wilson",[376,595,140,70],"Wilson","Calls it yellow",19,
      scott(54,"Wilson identifies a colour while working the pump. He has only Tom’s word about a sale.")),
    link("bought","pump","wilson","says he bought it",scott(54,"Tom offers to sell Wilson the car that belongs to Gatsby."),{line:"dashed",tint:"red"}),
    card("michaelis",[556,492,288,70],"Michaelis","Sees Myrtle run out",21,
      scott(65,"Michaelis hears Myrtle before she runs out. The car fails to stop. He tentatively reports light green to the first policeman. He cannot name the driver."),{tint:"teal"}),
    card("yellow",[556,595,288,70],"The passing motorist","Sees yellow farther down the road",21,
      scott(66,"The man tells the policeman a large yellow car passed him farther down the road. Asked if he saw the collision, he explicitly says no."),{tint:"gold"}),
    card("denial",[884,492,148,70],"Tom","To Wilson",19,
      scott(67,"Tom now says the yellow car he drove earlier belongs to someone else. The policeman notices the tone.")),
    card("listener",[1196,492,150,70],"Nick","Within earshot",19,
      scott(67,"Nick places himself and the passing motorist within earshot. The policeman looks over and asks what was said.")),
    link("borrowed","denial","listener","denies owning it",scott(67,"Nick hears the reversal. He distinguishes this from the policeman’s reaction to Tom’s tone."),{line:"dashed",tint:"red"}),
    card("pantry",[884,595,148,70],"Nick","At the sill",19,
      scott(71,"Back in East Egg, Nick peers through the gap below the pantry blind. He reports a gesture and imagines a conspiracy.")),
    card("kitchen",[1196,595,150,70],"The couple","At the table",19,
      scott([71,72],"Tom covers Daisy’s hand with his. Gatsby waits outside. We cannot assign him Nick’s view into the kitchen.")),
    link("window","pantry","kitchen","sees at home",scott([71,72],"Only Nick describes this sight. He gives us no words spoken at the table."),{tint:"teal"}),
    rule([[55,698],[1345,698]],"ink",1,"double"),
    words(310,748,"VII · On the Buchanan drive",19,"caption"),
    words(1090,748,"IX · Fifth Avenue in October",19,"caption"),
    card("daisy",[95,772,430,112],"Gatsby names Daisy","He offers to take the blame",36,
      scott(69,"Nick asks if Daisy drove. Gatsby says yes and offers to say he did. His hand reached the wheel at the shock, he says, but he drove on only after pulling the emergency brake."),{tint:"red",weight:3}),
    card("gatsby",[875,772,430,112],"Tom blames Gatsby","He gave Wilson the owner’s name",36,
      scott([93,94],"Tom says he told Wilson who owned the car. Speaking to Nick, he blames Gatsby for running over Myrtle. Nick rejects the accusation. Tom never places himself at the collision."),{tint:"blue",weight:3}),
    link("driver","daisy","gatsby","Who drove?",scott([69,94],"Both accounts reach Nick. Gatsby was in the car. Tom was following it. Even if Wilson learned the owner’s name, he could not tell from that alone who was driving."),{arrow:"both",tint:"ink",line:"double",size:30}),
    words(700,919,"Nick arrives too late to see.",19,"caption"),
  ];
  return { name:"Who was at the wheel?", note:"Read across each car and follow the passengers as they exchange places. At the garage and the house, solid arrows follow a gaze and dashes carry spoken words. Compare the two names Nick hears below.",
    limits:"Gutenberg 64317, IV, VII and IX. Nick’s view through the blind supplies no dialogue. Gatsby’s answer places Daisy at the wheel, but the men on the road cannot confirm it. Tom identifies the owner to Wilson and blames Gatsby when speaking to Nick.",
    geography:{chart:"diagram",archetype:"board",cartouche:[234,95],subtitle:"Two cars, two accounts",spec} };
}
draw(G,"",borrowed);

// The title and line number are properties of the occurrence. Grouping the
// chapters by their numbers would silently put both scenes back too soon.
function blanks() {
  const scenes = [
    ["LXXVII","", "Bridget has her hand on the latch in LXXVI. Where a visit might start, the next heading has no body."],
    ["LXXVIII","", "A second heading without a scene. Sterne saves even the sound of Mrs Wadman’s reply for later."],
    ["LXXIX","The blushes", "Toby offers to show Mrs Wadman the place. She blushes, pales and blushes again. Tristram translates these colours into a debate with herself. She never speaks the lines he invents for her."],
    ["LXXX","A search", "The talk turns to what a woman looks for in a husband. Slawkenbergius refuses to explain the contents of a pannier."],
    ["LXXXI","The wound", "Tristram praises Toby’s fitness for marriage and suggests that the wound still gives Mrs Wadman doubts."],
    ["LXXXII","Bridget", "Bridget wagers her honour that she can get an answer from Trim. Mrs Wadman decides to play her own hand."],
    ["LXXXIII","Maria", "The narrator drops the courtship. His driver moves aside to reveal Maria. This is a different encounter on the road."],
    ["LXXXIV","Turn back", "Wait until this chapter is finished, Tristram insists. Only then may the reader go back to the blanks. He says he had to write 84 before 77."],
    ["LXXVII","Love declared", "Bridget opens the door. Tristram dates the greeting to 1713. Toby tells Mrs Wadman he loves her precisely as he sits down. Her exclamation about a fiddlestick closes the chapter."],
    ["LXXVIII","The tone", "Tristram asks how many ways she might have said the word. Now Toby blushes. He offers to share the cares of marriage and then starts reading the Bible."],
  ];
  const spec = [
    words(255,87,"Volume IV",17,"heading"), words(255,121,"Two headings stand empty",23),
    words(1145,87,"After LXXXIV",17,"heading"), words(1145,121,"Two scenes come back",23),
    words(700,293,"Mrs Wadman blushes",39,"title","rose"),
    words(700,335,"Tristram puts words to her changing colour",20,"caption"),
    words(700,560,"Toby declares his love as he sits down",27),
    words(700,599,"We read the greeting after the blushes",19,"caption"),
  ];
  const pages = shandy.index.filter(h=>h.volume===4).slice(76,86);
  const x = i=>124+128*i;
  pages.forEach(({id,heading,start,end},i)=>{
    const [number,text,note] = scenes[i];
    const style = i < 2 ? {line:"dashed",weight:2.6} : {shape:"page",tint:i===2?"rose":i>=8?"teal":"ink",weight:i===2||i>=8?3:1};
    spec.push(card(id,[x(i)-55,393,110,100],number,text || undefined,19,
      sterne("IV · "+heading+" · "+(start===end?"line "+start:"lines "+start+"–"+end),note),
      {name:number+" · "+(text || "Empty heading"),...style}));
    spec.push(words(x(i),i<2||i===8?522:377,String(start),15,"caption"));
  });
  spec.push(
    link("return-love","s4-077","s4-085","The door opens at line 19451",
      sterne("IV · lines 19116, 19451–19465","The first blank points to the visit that sets up the scene already in progress in LXXIX."),
      {bend:"arc",via:[[176,312],[390,223],[636,205],[882,223],[1096,312]],weight:4,tint:"teal",size:22}),
    link("return-tone","s4-078","s4-086","The answer sounds again at line 19517",
      sterne("IV · lines 19118, 19515–19531","The second blank points to the ways Mrs Wadman might have spoken the last word of the delayed LXXVII."),
      {bend:"arc",via:[[304,568],[518,662],[764,680],[1010,662],[1224,568]],weight:3.6,tint:"rose",size:22}),
    card("translation",[52,602,312,91],"She looks at the door","LXXIX · The words are Tristram’s",22,
      sterne(49,"Her colour comes and goes. The debate about looking is Tristram’s own translation of a face."),{shape:"plain"}),
    card("his-blush",[1120,654,242,68],"Now he blushes","LXXVIII · At her tone",22,
      sterne("IV · lines 19515–19531","The tone she gives the word fiddlestick makes Toby blush. He offers to share whatever marriage brings."),{shape:"plain"}),
    rule([[66,737],[1334,737]],"ink",1,"double"),
    words(700,781,"Where was Toby wounded?",22,"heading"),
    card("question",[80,807,310,94],"Her glance","LXXXV · At his waistband",25,
      sterne("IV · LXXXV · lines 19610–19615","Earlier we heard the offer to show her the place. Only now do we hear the question and learn where she looks."),{shape:"plain"}),
    card("namur",[545,807,310,94],"His map","LXXXV · A trench at Namur",25,
      sterne("IV · LXXXV · lines 19615–19632","Toby can put a pin in the ground where the stone struck him. He measures thirty toises with her scissors and places her finger on the map."),{tint:"teal"}),
    card("gesture",[1010,807,310,94],"Trim’s gesture","LXXXVII · In the kitchen",25,
      sterne("IV · LXXXVI–LXXXVII · lines 19645–19664","With the map downstairs, Trim starts with the trench but moves Bridget’s hand towards the part of the body he means. Bridget answers him directly."),{shape:"plain"}),
    link("spot","question","namur","Toby answers",sterne("IV · lines 19127, 19610–19632","Toby understands the question as asking for a spot on the ground."),{tint:"teal"}),
    link("hand","namur","gesture","Downstairs",sterne("IV · lines 19627–19664","Moving from Mrs Wadman’s finger to Bridget’s hand, the story makes one place mean two things."),{tint:"rose"}),
  );
  return { name:"A blush in advance",note:"Start with the two hollow headings. Read the ten chapters from left to right in Gutenberg’s fourth collected volume. Each number below or above a chapter gives its first line. The arcs join each gap to the scene that finally fills it.",
    limits:"Gutenberg 1079. These are ten heading occurrences in print order. Tristram supplies the supposed thoughts behind the blushes. In volume II, LVIII gives way to LX at line 9172. That missing LIX has no corresponding return.",
    geography:{chart:"diagram",archetype:"board",cartouche:[700,103],subtitle:"Two chapters wait for their story",spec} };
}
draw(S,"",blanks);

function journey(name, note, visits, tint) {
  return { name, note, tint, major:true, visits, stops:visits.map(v=>v.place), refs:[...new Set(visits.flatMap(v=>v.refs))] };
}

// Natural Earth 5.1.2 ne_10m_land, public domain. Degrees, from
// kit/map.trace(file, [-.85,48,6.45,52], { reach:.01, islands:.005 }).land.
const channel = [
  [
    [6.45,52], [6.45,48], [-0.85,48], [-0.85,49.37], [-0.41,49.34], [-0.22,49.28], [0.01,49.33], [0.16,49.42],
    [0.41,49.45], [0.49,49.49], [0.42,49.46], [0.34,49.46], [0.12,49.49], [0.08,49.52], [0.08,49.54], [0.19,49.7],
    [0.6,49.86], [0.67,49.88], [0.76,49.88], [1.22,49.98], [1.46,50.12], [1.49,50.19], [1.52,50.21], [1.66,50.19],
    [1.67,50.2], [1.64,50.21], [1.67,50.22], [1.63,50.22], [1.54,50.28], [1.55,50.35], [1.57,50.38], [1.61,50.37],
    [1.56,50.4], [1.57,50.45], [1.58,50.53], [1.61,50.55], [1.58,50.59], [1.56,50.7], [1.61,50.79], [1.58,50.87],
    [1.65,50.89], [1.73,50.94], [1.97,51.01], [2.47,51.07], [3.12,51.33], [3.53,51.42], [3.76,51.35], [3.83,51.34],
    [3.96,51.37], [3.98,51.41], [4.12,51.36], [4.16,51.36], [4.17,51.37], [4.24,51.36], [4.3,51.3], [4.3,51.27],
    [4.33,51.3], [4.29,51.31], [4.28,51.35], [4.23,51.42], [4.2,51.41], [4.11,51.41], [4.02,51.45], [3.96,51.46],
    [3.9,51.4], [3.83,51.39], [3.69,51.45], [3.61,51.45], [3.54,51.46], [3.45,51.55], [3.56,51.59], [3.85,51.61],
    [3.91,51.57], [3.87,51.55], [4.02,51.53], [4.06,51.51], [4.1,51.45], [4.28,51.45], [4.3,51.47], [4.27,51.51],
    [4.09,51.54], [3.99,51.59], [4.07,51.61], [4.16,51.61], [4.21,51.59], [4.19,51.62], [4.14,51.62], [4.11,51.64],
    [4.11,51.67], [4.18,51.69], [4.07,51.72], [4.03,51.78], [3.98,51.81], [3.87,51.79], [3.86,51.82], [3.89,51.83],
    [3.96,51.85], [4.05,51.83], [4.08,51.84], [4.03,51.88], [4.04,51.91], [4.01,51.98], [4.02,51.99]
  ],
  [
    [-0.85,52], [1.42,52], [1.33,51.94], [1.26,51.99], [1.24,52], [1.2,52], [1.27,51.98], [1.27,51.96],
    [1.17,51.97], [1.07,51.95], [1.28,51.95], [1.28,51.93], [1.2,51.88], [1.26,51.86], [1.29,51.88], [1.29,51.86],
    [1.17,51.79], [1.05,51.78], [0.98,51.84], [0.96,51.81], [0.89,51.78], [0.87,51.75], [0.7,51.72], [0.76,51.69],
    [0.91,51.74], [0.95,51.73], [0.94,51.71], [0.95,51.68], [0.93,51.64], [0.91,51.62], [0.95,51.62], [0.87,51.56],
    [0.77,51.53], [0.65,51.54], [0.57,51.51], [0.55,51.52], [0.46,51.51], [0.44,51.48], [0.38,51.45], [0.53,51.49],
    [0.69,51.48], [0.72,51.46], [0.71,51.44], [0.64,51.44], [0.55,51.41], [0.59,51.39], [0.71,51.38], [0.7,51.41],
    [0.73,51.42], [0.76,51.36], [0.98,51.35], [1.1,51.37], [1.45,51.38], [1.43,51.33], [1.38,51.33], [1.41,51.22],
    [1.4,51.18], [1.36,51.13], [1.17,51.08], [1.07,51.06], [0.97,50.98], [0.98,50.92], [0.95,50.91], [0.8,50.94],
    [0.76,50.93], [0.62,50.86], [0.37,50.82], [0.27,50.75], [0.12,50.76], [-0.17,50.83], [-0.27,50.83], [-0.4,50.8],
    [-0.57,50.8], [-0.73,50.77], [-0.76,50.78], [-0.77,50.77], [-0.77,50.74], [-0.81,50.73], [-0.85,50.75]
  ],
  [[0.91,51.41], [0.94,51.38], [0.91,51.36], [0.79,51.37], [0.74,51.4], [0.73,51.41], [0.75,51.44], [0.77,51.45]],
  [
    [4.04,51.69], [4.1,51.67], [4.09,51.64], [3.96,51.62], [3.8,51.7], [3.77,51.68], [3.7,51.68], [3.69,51.69],
    [3.69,51.73], [3.73,51.74], [3.94,51.74]
  ]
];
// Natural Earth 5.1.2 ne_10m_rivers_lake_centerlines, public domain.
// kit/map.trace(file, [-.62,48.45,2.86,51.65], {reach:.01,
//   names:["Thames","Seine","Marne"]}).rivers. Each line runs downstream.
const waterways = [
  [ // Marne
    [2.86,48.93], [2.84,48.91], [2.8,48.94], [2.72,48.92], [2.77,48.9], [2.74,48.88], [2.55,48.88], [2.51,48.84],
    [2.48,48.83], [2.52,48.81], [2.51,48.79], [2.46,48.81], [2.41,48.82]
  ],
  [ // Seine. Retain the Marne mouth as a common vertex after simplification.
    [2.76,48.45], [2.76,48.48], [2.69,48.49], [2.66,48.54], [2.6,48.52], [2.54,48.55], [2.54,48.57], [2.49,48.58],
    [2.48,48.63], [2.39,48.68], [2.44,48.74], [2.41,48.82], [2.39,48.83], [2.32,48.87], [2.24,48.83], [2.23,48.85], [2.25,48.89],
    [2.33,48.93], [2.32,48.96], [2.25,48.94], [2.15,48.88], [2.12,48.89], [2.12,48.91], [2.18,48.98], [2.15,49],
    [2.07,49], [2.02,48.94], [2,48.96], [2.01,48.98], [1.99,49], [1.96,49.01], [1.76,48.98], [1.7,49.01],
    [1.62,49.02], [1.7,49.07], [1.65,49.08], [1.58,49.04], [1.55,49.05], [1.51,49.1], [1.35,49.2], [1.35,49.21],
    [1.39,49.23], [1.38,49.25], [1.27,49.21], [1.23,49.22], [1.26,49.27], [1.25,49.31], [1.09,49.31], [1.01,49.29],
    [0.99,49.31], [1,49.32], [1.12,49.36], [1.11,49.41], [1.09,49.44], [1.06,49.45], [1.02,49.43], [0.99,49.36],
    [0.93,49.36], [0.91,49.39], [0.93,49.45], [0.92,49.49], [0.86,49.48], [0.87,49.43], [0.85,49.39], [0.81,49.43],
    [0.82,49.47], [0.78,49.49], [0.76,49.52], [0.68,49.52], [0.66,49.47], [0.62,49.44], [0.57,49.44], [0.49,49.49]
  ],
  [ // Thames
    [-0.62,51.5], [-0.58,51.48], [-0.58,51.45], [-0.53,51.43], [-0.47,51.39], [-0.37,51.41], [-0.32,51.4], [-0.31,51.42],
    [-0.32,51.46], [-0.31,51.47], [-0.24,51.49], [-0.18,51.47], [-0.08,51.51], [0.05,51.49], [0.15,51.51], [0.27,51.46],
    [0.38,51.45]
  ],
];

// III, XCI. Tristram counts a buckle and its tongue among the fittings
// forever in need of attention. The leather strap heads the post list.
function buckle() {
  const leather = "#8e412b", brass = "#d7a556";
  return group(
    shape([[754,67],[1298,67],[1325,84],[1298,101],[754,101]],"masonry",leather),
    shape([[1115,69],[1140,84],[1115,99],[750,99],[750,69]],"masonry","#a65d37"),
    [992,1010].map(x=>shape(box(x,61,9,46),"metal","#74412c")),
    times(5,i=>shape(ring(1166+29*i,84,3),"roof","#361e16")),
    times(5,i=>shape(ring(883+25*i,84,3),"roof","#361e16")),
    shape([[1029,56],[1085,56],[1095,65],[1095,103],[1085,112],[1029,112]],"metal",brass),
    shape(box(1038,65,48,38),"masonry",leather),
    shape(ring(1058,84,4),"metal","#37261d"),
    shape([[1026,81],[1061,81],[1065,84],[1061,87],[1026,87]],"metal",brass),
    [786,846,1106].map(x=>shape(ring(x,84,5),"metal",brass)),
    [73,95].map(y=>[ [758,978],[1154,1295] ].map(([x,end])=>line([[x,y],[end,y]],0.8))));
}

// Only the northern journey supplies an unbroken chain of named calls.
// The three intermediate posts are words on the tariff, without map pins.
function postRoad() {
  const points = S.plate.places.slice(3,10);
  const projection = flat([340,114,300,752],[1.27,48.82,2.38,51.19]);
  const controls = points.map(([id,,,ref,lon,lat])=>({id,lat,lon,at:projection.at(lon,lat)}));
  const fit = fitProjection({kind:"equirectangular",controls,barAtLatitude:50,scale:{distance:50,units:"km"}});
  assert.ok(fit.maxResidual < 0.1 && !fit.inversions.length);
  const divider = 684;
  const frame = {...projection,box:[-8,-8,divider+8,976]};
  const coast = shores(frame,channel), rivers = streams(frame,waterways);
  const sources = [S.plate.sources[0][1],...points.map(p=>S.plate.sources[p[3]-1][1]),
    "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_land.geojson",
    "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_rivers_lake_centerlines.geojson"];
  const anchors = {}, settlements = {}, roads = [], passages = [], visits = [];
  function town(key, offset, label, source, note) {
    const i = visits.length;
    const {id:name, at} = controls[i];
    anchors[key] = at;
    settlements[name] = {at,offset,major:i===0 || i===6,kind:i<3?"port":"city"};
    const refs = [0,i+1];
    if (i < 3) refs.push(points.length+1); // shore
    if (key === "paris") refs.push(points.length+2); // Seine
    visits.push({id:"post/"+key,place:name,label,...sterne(source,note),refs});
    if (!i) return;
    const {id:from,at:a} = controls[i-1];
    const mid = a.map((v,j)=>round((v+at[j])/2));
    passages.push({from,to:name,via:[mid],mode:i===1?"sea":"land"});
    roads.push({kind:i===1?"sealane":"highway",points:[a,mid,at]});
  }
  town("dover",[-17,-20],"In half a dozen bounds","III · LXXXIV–LXXXV · lines 14314–14332",
    "Eugenius leads Tristram to the chaise. Half a dozen bounds bring the narrator to Dover. He boards a boat and is under sail in five minutes.");
  town("calais",[22,20],"A town on paper","III · LXXXVII–LXXXVIII · lines 14380–14431",
    "Tristram admits how little he knows about Calais, then writes up the town like a local official.");
  town("boulogne",[-16,10],"A hurried change","III · XC · lines 14515–14526",
    "At Boulogne even a change of horses threatens to cost him his lead on his pursuer. Bystanders try to guess his crime.");
  town("montreuil",[16,5],"The list begins","III · XCII–XCIII · lines 14652–14669",
    "After Janatone at the chaise door, Tristram wants to get to Abbeville before Death can catch him. The first stage to Nampont counts for a post and a half.");
  town("abbeville",[-15,10],"The spinners are asleep",42,
    "Three single posts follow the first stage. By the time Tristram gets here the people he wanted to see at work have gone to bed.");
  town("amiens",[16,-5],"No news of Amiens","III · XCVIII · lines 14799–14805",
    "A short list carries the reader through Ailly au clochers, Hixcourt and Pequignay to Amiens. Tristram has almost nothing to add about the town.");
  town("paris",[17,-30],"Nine at night",43,
    "Three repetitions of the city’s name and the crack of a whip mark arrival. The traveller in black tells us the hour as he describes the postilion’s jacket.");

  // A strip measured only in the four intervals printed at III.14666–9.
  const {legs,posts} = shandy.plates.find(p=>p.id==="two-journeys");
  const total = posts.reduce((a,b)=>a+b,0);
  const left = 756, right = 1296, y = 371;
  const at = i => left + (right-left)*posts.slice(0,i).reduce((a,b)=>a+b,0)/total;
  const titles = {
    "Across the Channel":[263,277,-21,21,"sea"],
    "Seine":[454,741,30,19,"sea"],
    "A change of horses":[1030,174,0,26,"polity"],
    "III · XCIII · Lines 14666–14669":[1030,206,0,17,"chamber"],
    "Four stages in four lines":[1030,257,0,29,"warning"],
    "4½ posts from Montreuil to Abbeville":[1030,451,0,21,"chamber"],
    "The carders are in bed":[1030,493,0,23,"warning"],
    "The post-chaise · III, XCI":[1054,802,0,18,"chamber"],
    "A strap, a buckle, a bolt":[1054,846,0,26,"warning"],
    "The driver must climb down again":[1054,880,0,18,"chamber"],
    "To change horses":[209,380,0,21,"chamber"],
    "To outrun Death":[209,416,0,24,"warning"],
    "III · XC and XCIII":[209,446,0,16,"chamber"],
  };
  legs.forEach((name,i)=>titles[name[0].toUpperCase()+name.slice(1)] = [at(i),337,0,16,"chamber"]);
  titles["1½ posts"] = [(left+at(1))/2,412,0,17,"chamber"];
  titles["Three stages of one post each"] = [(at(1)+right)/2,412,0,17,"chamber"];
  const scene = group(
    shape(box(divider-10,0,1410-divider,960),"masonry","#f8edcf"),
    buckle(),
    posts.map((v,i)=>shape(box(at(i),y-10,at(i+1)-at(i),20),"interior",i%2?"#ac4633":"#ddba72",i%2?"diagonal":"horizontal")),
    // Each small notch marks half a post. The rings mark actual calls.
    times(2*total-1,i=>left+(right-left)*(i+1)/(2*total))
      .filter(x=>!legs.some((_,i)=>at(i)===x))
      .map(x=>line([[x,y+1],[x,y+13]],1.5)),
    legs.map((_,i)=>group(line([[at(i),y-19],[at(i),y+19]],1.7),shape(ring(at(i),y,5.5),"metal","#fff3d1"))),
    carriage(940,748,{scale:7,horses:1,tint:"#8b3e29"}),
    [[-8.5,6.2],[11.5,5]].map(([cx,r])=>line(arc(940+7*cx,748-7*r,7*r,7*r,0,360,36),4)),
    line([[1065,610],[1145,641],[1245,617]],1.7),
    line([[1065,615],[1145,648],[1245,624]],1.3),
    line([[736,752],[1327,752]],2),line([[780,760],[1283,760]],1),
    line([[711,295],[1341,295]],1.1),
    line([[1075,547],[1150,547]],1.5),line([[1044,555],[1111,555]],1),
    line([[739,618],[804,618]],1.4),line([[712,624],[796,624]],1));
  const note = "The post road runs south to Paris on the Seine. At Montreuil the prose turns into a list. Read the four lengths at right in French posts. Each short notch marks half a post. Only the towns along the road have map positions. GeoNames supplies modern centres under CC BY 4.0. Natural Earth supplies the shore and rivers. North is up and the scale applies at 50° N.";
  return { name:"A race with Death",note,anchors,sources,scene,land:{coast,rivers,roads},places:{settlements,titles},passages,
    geography:{chart:"land",climate:"none",panels:{x:[divider]},cartouche:[208,793],compass:[106,134],
      scale:{...fit.scale,label:"50 km at 50° N",width:round(fit.scale.width)}},
    limits:"Gutenberg 1079, collected volume III. Straight connections show the order of calls. The precise roads, sea track and appearance of the chaise are conjectural. The four intervals in XCIII give neither hours nor modern distances. The later family walk at Auxerre belongs to another journey.",
    routes:[journey("Tristram","III · LXXXIV to C. First the crossing, then the rush south by post. Tristram gives an hour of arrival at Paris but no elapsed time for this whole trip.",visits,"#a33c2d")] };
}
draw(S,"-land",postRoad);

// The billboards and cars are emblems, not enlargements of map features.
// The eyes have no face. Nick gives the spectacles and irises different
// colours (II, 794–803). Keep that contrast even without the land palette.
const red = "#993e29", yellow = "#e6b644", blue = "#38678b", ink = "#342b27", ivory = "#f9edcc";
function spectacle(x,y) {
  return group(
    shape(ring(x,y,97,75,36),"metal",yellow),
    shape(ring(x,y,88,66,36),"glass",ivory),
    shape([...arc(x,y,73,39,180,360,22),...arc(x,y,73,27,0,180,22)],"interior","#fffcec"),
    shape(ring(x,y-5,30,30,22),"glass",blue),
    times(14,i=>line([17,29].map(r=>[x+r*Math.cos(i*Math.PI/7), y-5+r*Math.sin(i*Math.PI/7)]),1.3)),
    shape(ring(x,y-5,16,16,20),"roof",ink),shape(ring(x+6,y-11,5,5),"interior",ivory),
    line(arc(x,y,73,39,180,360,24),3.4),line(arc(x,y-6,76,42,189,351,24),1.4)
  );
}

function motor(touring) {
  const body = touring ? yellow : blue;
  const near = touring ? -111 : -78, far = touring ? 110 : 85;
  return group(
    shape(box(near-13,-30,far-near+28,10),"metal",ink),
    shape([[near-17,-63],[far+18,-56],[far+18,-32],[near-17,-29]],"metal",body),
    touring ? [
      [-88,-24,39].map(x=>shape([[x,-60],[x+1,-98],[x+6,-98],[x+10,-60]],"glass","#aec4bc")),
      shape(box(-153,-59,25,34),"roof","#966033"),
      shape(box(-151,-68,27,11),"metal","#966033"),
    ] : [
      shape([[-85,-62],[-66,-104],[15,-104],[33,-60]],"roof",body),
      shape([[-75,-67],[-61,-97],[-27,-97],[-27,-67]],"glass",ivory),
      shape([[-20,-67],[-20,-97],[11,-97],[23,-67]],"glass",ivory),
      shape(box(-72,-108,93,6),"metal",ink),
    ],
    shape(box(far+12,-60,8,30),"scaffold","#b2b1aa"),
    shape(ring(far+24,-48,6,8),"glass",ivory),
    shape(box(far-37,-64,46,5),"metal","#b5a691"),
    line([[near+20,-54],[near+20,-33],[far-44,-36],[far-44,-53]],1),
    shape(box(near+26,-50,13,3),"metal",ivory),
    times(6,i=>line([[far-32+i*5,-51],[far-32+i*5,-43]],1.4)),
    line([[near-17,-56],[far-38,-53]],1.6),
    [near,far].map(x=>group(
      shape(ring(x,-23,23,23,22),"metal",ink),shape(ring(x,-23,16,16,22),"interior",ivory),
      times(10,i=>line([6,16].map(r=>[x+r*Math.cos(i*Math.PI/5),-23+r*Math.sin(i*Math.PI/5)]),1.4)),
      shape(ring(x,-23,6,6,12),"metal",ink),shape(ring(x,-23,3),"metal","#b5a691"),
      line(arc(x,-23,28,28,184,356),3.2))));
}

// II. A train can wait beside the heaps while a barge goes through.
// Show the drawbridge open and leave a break in the rails beneath it.
function drawbridge() {
  const beam = "#665448";
  return group(
    [-1,1].map(side=>place(group(
      shape(box(18,-6,10,15),"foundation","#b39c7a","brick"),
      shape([[25,-4],[13,-24],[8,-21],[18,-2]],"metal",beam),
      shape(ring(21,-4,3),"metal","#e6bc71"),
      line([[11,-22],[25,-22],[21,-6]],1.3),
      line([[25,-22],[25,-6]],1.4)
    ),744,476,{flip:side<0,turn:-8})));
}

function eggs() {
  // Neighbourhoods and order along the road only. No city locations
  // outside the inset are needed to establish who came past the pump.
  const anchors = { west:[879,288], east:[1210,288], pump:[655,517], astoria:[422,579],
    bridge:[264,604], city:[119,541], hotel:[153,424] };
  const {west,east,pump,astoria,bridge,city,hotel} = anchors;
  const settlements = {
    "West Egg":{at:west,offset:[0,-25],major:true},
    "East Egg":{at:east,offset:[0,-25],major:true},
    "Wilson’s garage":{at:pump,offset:[0,40],major:true},
    "Astoria":{at:astoria,offset:[4,34]},
    "Queensboro Bridge":{at:bridge,offset:[0,42]},
    "New York":{at:city,offset:[-2,40],major:true},
    "Plaza Hotel":{at:hotel,offset:[0,-25],major:true},
  };
  const head = x=>smooth([[-102,426],[-129,340],[-124,238],[-75,174],[0,151],[75,174],[124,238],[129,340],[102,426]].map(([a,b])=>[a+x,b]),16);
  const coast = [
    [[-12,223],[142,223],[210,330],[228,453],[201,565],[229,647],[220,674],[-12,674]],
    [[323,674],[332,629],[307,535],[390,415],[489,387],[590,377],[676,400],[719,435],[735,439],
      ...head(west[0]),[1046,477],...head(east[0]),[1420,432],[1420,674]],
  ];
  // Nick leaves the river unnamed and never specifies the bank. Low
  // hill symbols show the deposits of ash tipped beside the railway.
  const rivers = [[[794,674],[779,650],[785,623],[767,608],[775,572],[751,552],
    [746,535],[761,513],[757,501],[744,476],[744,461],[730,453],[719,435]]];
  const hills = [
    [[417,459],[469,451],[518,465],[570,454],[612,460],[682,441]],
    [[492,429],[531,420],[577,423],[612,414],[667,426]],
  ];
  const passages = [], roads = [];
  function road(from,to,a,b,via) {
    passages.push({from,to,via,mode:"land"});
    roads.push({kind:"highway",points:[a,...via,b]});
  }
  road("West Egg","East Egg",west,east,[[895,435],[982,529],[1090,526],[1189,451]]);
  road("East Egg","Wilson’s garage",east,pump,[[1189,451],[1090,526],[982,529],[825,493]]);
  road("West Egg","Wilson’s garage",west,pump,[[895,435],[825,493]]);
  road("Wilson’s garage","Astoria",pump,astoria,[[541,513]]);
  road("Astoria","Queensboro Bridge",astoria,bridge,[[370,580]]);
  road("Queensboro Bridge","New York",bridge,city,[[170,594]]);
  // VII names neither bridge. The light dashed road on the city side
  // is the earlier drive into town in IV, with the bridge named there.
  passages.push(
    {from:"Astoria",to:"Plaza Hotel",via:[[338,584],[223,561],[162,491]],mode:"land"},
    {from:"Plaza Hotel",to:"Wilson’s garage",via:[[162,491],[223,561],[338,584],[541,513]],mode:"land"});
  const visits = [
    ["exchange","East Egg","They change cars",53,"Tom gets into Gatsby’s car with Jordan and Nick. The coupé is left to Daisy and Gatsby.","tom-out"],
    ["sale","Wilson’s garage","At the pump",[54,56],"Tom tells Wilson he bought the car. Myrtle looks down at Jordan from a window above them.","bought"],
    ["catch","Astoria","A glimpse of blue",57,"The coupé has flashed past the garage. Tom speeds up and sees the blue car towards Astoria."],
    ["heat","Plaza Hotel","The return arranged",[58,62,63],"After the argument Tom sends Daisy and Gatsby ahead in Gatsby’s car. Nick and Jordan leave with Tom in the coupé at seven.","daisy-home"],
    ["return","Wilson’s garage","After the collision",[65,66,67],"Michaelis describes the car going on. Nick arrives later and hears Tom disclaim ownership. The man who reports yellow missed the collision.","yellow"],
    ["drive","East Egg","On the drive",["VII · lines 5052–5059, 5092–5095",69],"After Tom stops by the porch Nick finds Gatsby outside. Gatsby names Daisy as driver and describes taking over afterward.","daisy"],
  ].map(([id,place,label,n,note,item])=>({id:"plaza/"+id,place,label,...scott(n,note),
      ...(item&&{links:[{label:"Compare the accounts",hash:"#"+G.id+"?item="+item}]})}));
  const july = [
    ["west","West Egg","Gatsby calls",29,"Late one July morning Gatsby arrives to take Nick to lunch."],
    ["garage","Wilson’s garage","Myrtle at work","IV · lines 2295–2301","They pass Port Roosevelt. At the pump Nick glimpses Myrtle working the handle."],
    ["astoria","Astoria","A policeman","IV · lines 2303–2317","A motorcycle comes alongside. The policeman recognises Gatsby after he shows a card."],
    ["bridge","Queensboro Bridge","Between the girders","IV · lines 2319–2324","Sunlight flickers through the girders onto the moving cars."],
    ["city","New York","Lunch in town","IV · lines 2322–2350","Nick sees the city from the bridge. In town Gatsby introduces him to Wolfshiem."],
  ].map(([id,place,label,n,note])=>({id:"july/"+id,place,label,...scott(n,note)}));
  const visit = [
    {id:"dinner/west",place:"West Egg",label:"Nick’s house",...scott(5,"Nick’s small house stands near the tip of West Egg beside Gatsby’s mansion.")},
    {id:"dinner/east",place:"East Egg",label:"Dinner across the bay",...scott(6,"Nick drives over to dine with his cousin Daisy and her husband Tom. The road around the bay is a guess.")}];
  const scene = group(
    // The ash heaps and the advertisement sit west of the two Eggs.
    [413,647].map(x=>spectacle(x,273)),
    shape([...arc(530,277,38,33,189,351),...arc(530,277,29,24,351,189)],"metal",yellow),
    // Three overlapping deposits, with the foreground row of mounds
    // carried by the relief itself.
    shape([[411,443],[471,402],[498,413],[548,394],[609,442]],"foundation","#90887c","diagonal"),
    shape([[496,443],[554,405],[573,408],[602,391],[686,443]],"foundation","#b8aa97","horizontal"),
    shape([[454,449],[503,422],[526,425],[557,410],[611,449]],"foundation","#a69b84","diagonal"),
    skyline(38,359,150,{low:34,high:103,depth:18,step:[12,20],seed:12,tint:"#b3956b"}),
    times(12,i=>times(3,j=>shape(box(44+12*i,330+j*14,5,8),"glass",i%3===j?"#fbde91":"#675f52"))),
    line([[204,593],[263,604],[333,592]],5),
    [215,312].map(x=>line([[x-5,596],[x-5,540],[x+5,540],[x+5,597]],2.5)),
    line([[181,581],[215,540],[265,575],[312,540],[361,577]],2.3),
    // Nick places road and rail side by side here (II, 782–784).
    line([[492,492],[542,486],[657,489],[724,479]],2.5,"rail"),
    line([[764,473],[826,464]],2.5,"rail"),drawbridge(),
    times(29,i=>514+11*i).filter(x=>x<717 || x>772).map(x=>{
      const y=x<542?486+(542-x)*.12:x<657?486+(x-542)*.026:489-(x-657)*.147;
      return line([[x,y-6],[x,y+6]],1.4);}),
    shape(box(1085,332,59,8),"metal","#825434"),shape(ring(1082,336,8),"glass","#438049"),
    // A separate paper strip for the order of the two cars.
    shape(box(0,662,1400,298),"masonry","#f8edcf"),
    place(motor(false),320,849,{scale:1.04}),place(motor(true),1087,849,{scale:1.12}),
    [189,893].map(x=>[0,1,2].map(i=>line([[x-59-i*18,791+i*13],[x,791+i*13]],1.2))),
    shape([[550,787],[747,787],[740,772],[790,792],[740,812],[747,797],[550,797],[559,792]],"metal","#a66c38"),
    line([[149,856],[1235,856]],1.8),line([[262,862],[1133,862]],1));
  return { name:"Twice at the garage",anchors,scene,passages,land:{coast,rivers,hills,roads},
    note:"Start in East Egg for the drive to the Plaza. Tom first stops at Wilson’s pump in Gatsby’s car. When he stops again in the coupé, Myrtle has been killed. In the earlier drive to lunch Nick names the Queensboro Bridge. He leaves the bridge unnamed in VII.",
    geography:{chart:"land",climate:"none",allEstimated:true,cartouche:[211,54],compass:[744,99],panels:{y:[674]},
      scale:{label:"Schematic · no distance scale"}},
    places:{settlements,titles:{
      "Long Island Sound":[1070,84,0,24,"sea"],
      "Across the bay":[1047,304,90,15,"sea"],
      "Daisy’s light":[1148,380,0,17,"chamber"],
      "Eckleburg’s eyes":[550,159,0,23,"polity"],
      "Valley of ashes":[537,366,0,22,"warning"],
      "The drawbridge":[826,410,0,18,"chamber"],
      "A foul river":[845,637,12,17,"sea"],
      "The motor road":[942,579,0,19,"chamber"],
      "Gatsby waits outside":[1220,595,0,19,"warning"],
      "VII · Lines 5194–5210":[1220,627,0,15,"chamber"],
      "The coupé follows":[320,712,0,22,"polity"],"First from the Plaza":[1090,712,0,22,"polity"],
      "Nick arrives too late":[320,891,0,25,"warning"],"Gatsby says Daisy drove":[1090,891,0,25,"warning"],
      "VII · Lines 4812–4826, 5002–5010":[320,920,0,16,"chamber"],"VII · Lines 5133–5153":[1090,920,0,16,"chamber"],
    }},
    limits:"The twin promontories and bay follow I, lines 174–209. The ash heaps, river, drawbridge and garage follow II, lines 782–836. Nick leaves the river unnamed. Its course and the design of the bridge are guesses. Daisy’s dock follows V, lines 3210–3220. Every position, bend and skyline is schematic. The illustrated cars show the return from Manhattan, with the coupé behind. The driver on the return depends on Gatsby’s account.",
    routes:[
      journey("Nick at dinner","I · Nick drives across to the other Egg. No measured route survives.",visit,"#387351"),
      journey("Gatsby and Nick","IV · The July lunch drive names the bridge into New York. Gatsby is driving.",july,"#8c642b"),
      journey("Tom, Jordan and Nick","VII · Read the garage twice, first in Gatsby’s car and then on the return in Tom’s blue coupé.",visits,"#9e422d"),
    ] };
}
draw(G,"-land",eggs);

const tick = (t,label,segment)=>({t,label,segment,major:true});
const track = (id,label,tint,sublabel)=>({id,label,tint,sublabel,kind:"thread"});
function relation(work, events, from, to, label, kind, note) {
  const locators = [from,to].map(key=>events.find(e=>e.id===key).locator);
  return {from,to,label,kind,books:[work.title],...cite(work,locators,note)};
}
const pathOf = (events,name,note) => ({name,note,major:true,stops:events.map(e=>e.name),refs:[0]});

function confidence() {
  const events = [];
  function tell(id,name,t,date,n,note,narrativeRole="main") {
    const order = events.length+1;
    const major = ["roadster","cody","pump","impact","wheel","confidence","gap","flyleaf","ownership"].includes(id);
    events.push({id,name,t,date,order,readingOrder:order,track:"nick",segment:"life",orderSegment:"chapters",
      narrativeRole,books:[G.title],major,kind:major?"revelation":"milestone",...scott(n,note)});
  }
  tell("east","East by spring",5,"Spring 1922",3,"After the war Nick decides to go east and learn the bond business.");
  tell("party","A wheel comes off",6,"After the party",[24,25],"A wrecked coupé has lost a wheel. The first man Nick sees denies driving. At last another man climbs out.");
  tell("careless","Jordan on drivers",7,"After the near miss",26,"Jordan relies on others to keep out of her way. Nick asks about the danger of meeting another careless driver.");
  tell("ride","A July drive",8,"July",29,"Gatsby calls for Nick one morning to take him to lunch. The ride is an opportunity to explain himself.");
  tell("roadster","Daisy in Louisville",3,"October 1917",35,"Jordan remembers the officer beside Daisy Fay in her car. Her story joins two people Nick has met separately.","flashback");
  tell("tea","The mantel clock",9,"Tea at Nick’s",42,"Gatsby catches Nick’s clock as it tips. He measures the separation from Daisy by the coming November.");
  tell("cody","James becomes Jay",2,"At seventeen",45,"As the yacht comes into view, James Gatz becomes Jay Gatsby. Nick gives this account in VI. Wait until VIII for the night he heard it.","flashback");
  tell("sunday","Sunday with Tom",10,"Weeks later","VI · lines 3457–3470","Nick explains why he moved the story up. A single blank line at 3464 carries us to the news that weeks have passed without a conversation with Gatsby.");
  tell("pump","At Wilson’s pump",11,"On the way in",54,"Tom claims to have bought the car. This is how Wilson learns to associate him with the yellow car.");
  tell("oxford","Five months",4,"1919",59,"Under questioning at the Plaza, Gatsby limits his Oxford stay to five months in 1919. This is his account.","flashback");
  tell("return","The parties split",12,"At the Plaza",[62,63],"Daisy and Gatsby leave together in his car. The others set out in the coupé at seven.");
  tell("impact","Myrtle runs out",13,"A little after seven",65,"Michaelis sees Myrtle rush into the road. He is uncertain even of the car’s colour.");
  tell("denial","Tom reverses",14,"At the garage",67,"Nick is within earshot as Tom tells Wilson that the car he drove earlier belonged to someone else.");
  tell("wheel","Gatsby’s answer",15,"On the drive",69,"Nick asks whether Daisy drove. Gatsby says yes and offers to say he drove instead.");
  tell("kitchen","The kitchen",16,"That night",71,"Nick sees the couple through a gap under the blind. He imagines what their intimacy might mean.");
  tell("confidence","When Nick heard",17,"After the crash",74,"We can finally place the conversation behind chapter VI. Gatsby told Nick about Dan Cody after the confrontation with Tom.");
  tell("motive","Why did she run?",13,"The same collision",79,"In the later conversation Wilson reads the movement as an appeal to a man in the car. Michaelis thinks she was fleeing her husband. The point here repeats the moment they dispute.","recap");
  tell("gap","Wilson disappears",18,"Noon to 2.30",80,"From Gad’s Hill at noon to West Egg by half past two allows at most 150 minutes. Nick gives the disappearance three hours. The police theory about a search of garages has no confirmation.");
  tell("pool","Two bodies",19,"At the pool",82,"The chauffeur has heard shots. Gatsby is found in the pool and the gardener spots Wilson’s body.");
  tell("father","Henry Gatz arrives",20,"September",86,"A living father appears after the account of dead parents Gatsby gave Nick on their drive in IV.");
  tell("flyleaf","A boy’s schedule",1,"12 September 1906",89,"Gatz opens the book at its dated flyleaf. The day’s routine reaches us only as Nick prepares for the funeral.","flashback");
  tell("rebuke","Jordan’s rebuke",21,"At parting",92,"Jordan reminds Nick of the second careless driver. She has decided it was him.");
  tell("ownership","Tom names the owner",22,"Late October",[93,94],"On Fifth Avenue Tom describes an earlier encounter with Wilson. The point marks his conversation with Nick. We have no hour for the visit he describes.");
  const connect = (...args)=>relation(G,events,...args);
  const links = [
    connect("cody","confidence","Told later","foreshadow","The youth narrated in VI came from the confidence dated in VIII. Nick says at VI, lines 3457–3463, that he moved it to counter rumours."),
    connect("impact","motive","One movement","convergence","Two accounts of why Myrtle ran out refer to one collision."),
    connect("gap","ownership","A late account","foreshadow","Nick thinks the October admission explains the gap. Neither account times the visit to Tom."),
    connect("careless","rebuke","Two bad drivers","foreshadow","Jordan turns Nick’s earlier warning against him."),
  ];
  const chronology = {
    basis:"Read across in chapter order and up through the lives Nick describes. In VI he moves the story of Dan Cody ahead of its telling in VIII. The boy’s schedule in IX takes us back to September 1906.",
    uncertainty:"Heights give a reading of the sequence. Gatsby’s youth is undated. The repeated height for Myrtle’s movement marks one disputed event. The meeting on Fifth Avenue fixes when Tom tells Nick about Wilson, leaving the hour of Wilson’s visit open.",
    travel:"VIII, lines 5699–5712, allows at most 150 minutes from Gad’s Hill at noon to West Egg by half past two. Nick calls the gap three hours.",refs:[0],
  };
  const chapters = ["I","III","IV","V","VI","VII","VIII","IX"];
  const axis = {label:"Chapters in reading order",ticks:[1,2.5,4.5,6,7.5,12,17.5,21.5].map((n,i)=>tick(n,chapters[i],"chapters"))};
  return { name:"When Nick knew",note:"The long fall in IX lands on a boy’s schedule. The shorter dip in VI gives us Gatsby’s first meeting with Dan Cody before we learn when Nick heard the story. Select either end of that confidence to follow it.",
    geography:{chart:"timeline",archetype:"warp",calendar:"Chapters and remembered scenes",cartouche:[293,43],chronology,
      tracks:[track("nick","Nick’s account","#236679")],events,links,axis,
      warp:{mode:"narrative",readingScale:{unit:"passage",segments:[{id:"chapters",t0:0,t1:events.length+1}]},
        storyScale:{unit:"scene",segments:[{id:"life",t0:0,t1:23}]},storyLabel:"Order of events",
        storyTicks:[[1,"1906"],[3,"1917"],[5,"Spring"],[8,"July"],[11,"The pump"],[13,"The crash"],[16,"That night"],[18,"The gap"],[20,"September"],[22,"October"]].map(([n,label])=>tick(n,label,"life"))},
      annotations:[
        {at:[236,432],width:250,title:"The first timetable",text:"In IV Nick lists guests on a timetable effective 5 July 1922. The date fixes no individual party."},
        {at:[670,787],width:305,title:"The second schedule",text:"In IX Gatz opens a book to a boy’s handwritten routine. Dated 12 September 1906, it lies at the foot of the longest drop."},
        {at:[220,291],width:276,title:"A second careless driver",text:"In III Jordan trusts the other driver to avoid her. In IX she makes Nick answer his own question."},
        {at:[585,151],width:338,title:"Why tell us now?",text:"In VI Nick admits he has put Gatsby’s story here to stop the rumours. He still withholds the evening when he first heard it."},
        {at:[748,668],width:288,title:"Two names for Nick",text:"In VII Gatsby says Daisy drove. In IX Tom blames Gatsby. He told Wilson who owned the car."},
      ]},
    limits:"Gutenberg 64317. The axes count selected scenes, with no fixed duration. Recollections sit at the time of the event recalled. The conversations in the drive and on Fifth Avenue sit at the time Nick hears each account.",
    routes:[pathOf(events,"Nick’s telling","I to IX. Follow the order of the selected passages through Nick’s returns to earlier scenes.")] };
}
draw(G,"-timeline",confidence);

// Follow one reading in volume I. The middle stretch magnifies the dropped
// paper and the repeated sentence. A position is a line, never a minute.
function sermon() {
  const tracks = [
    track("paper","The sermon","#86531f","Paper and author"),
    track("trim","Corporal Trim","#146254","Reader, then listener"),
    track("walter","Walter Shandy","#8e3127","Listener, then reader"),
    track("room","The company","#35577a","Toby and Dr Slop"),
  ];
  const events = [];
  const span = n => n<4148 ? "before" : n<4177 ? "pause" : "after";
  function voice(id,track,name,n,source,note,kind="milestone") {
    const locator = typeof source === "string" && !source.startsWith("I ·") ? "I · XLII · lines "+source : source;
    events.push({id,name,t:n,segment:span(n),readingOrder:events.length+1,track,major:true,books:[S.title],
      date:"Line "+n,kind,...sterne(locator,note)});
  }
  voice("shake","paper","Loose pages",3505,12,"Trim shakes Toby’s copy of Stevinus. What falls out looks like a sermon. He offers to read a page.","discovery");
  voice("order","walter","Begin",3554,"I · XLI · lines 3554–3556","Walter tells Trim to begin and to speak distinctly. Trim bows for attention.");
  voice("pose","trim","The angle",3569,13,"Tristram holds off the reading to set Trim at an angle of eighty-five and a half degrees. The pose belongs to the narrator’s description.");
  voice("first","trim","Hebrews",3623,"3623–3630","Trim bows and starts the sermon with Hebrews 13.18. The text concerns a good conscience.");
  voice("lisbon","trim","A brother",3662,"3662–3679","An interruption brings Trim to the story of his brother Tom in Lisbon. Trim says the Inquisition has held him for fourteen years.");
  voice("again","walter","Start again",3682,"3682–3694","Walter asks to hear the beginning again. Trim wipes his face, bows and repeats the opening.");
  voice("debate","room","An objection",3736,"3736–3746","Dr Slop interrupts. Toby comes to the defence of the sermon and Walter asks Trim to continue.");
  voice("works","room","Fortifications",3873,"3873–3885","An exchange of looks between Toby and Trim interrupts the sermon. They judge the defences as if inspecting their own work.");
  voice("sleep","room","Slop sleeps",3953,"3951–3955","A bracket interrupts a sentence about conscience to record the moment Dr Slop falls asleep.");
  voice("pipes","walter","A pause for pipes",3987,"3979–3991","Walter and Toby shake hands. Walter calls for a pause and asks Trim for his opinion.");
  voice("wakes","room","Slop wakes",4048,"4047–4050","The mention of a physician draws Dr Slop back into the debate before the sentence can end.");
  voice("battle","trim","A refusal",4118,"4112–4125","Trim would rather die than aim his musket at a woman or a child. Toby offers him a crown.");
  voice("victim","trim","The victim",4148,"4147–4149","Trim reads aloud about a wasted prisoner. The words reach him as news.");
  voice("fall","paper","Paper dropped",4150,"4149–4151","At the thought of his brother Trim drops the sermon and clasps his hands.");
  voice("tom","trim","Is it Tom?",4151,15,"Trim fears that the prisoner is his brother. Tom is absent. The sermon has given no name.","revelation");
  voice("pity","room","Even Slop",4153,"4151–4153","Toby and Walter feel for Trim. Even Dr Slop acknowledges pity.");
  voice("description","walter","A sermon",4154,"4153–4155","Walter distinguishes description from history. He prompts Trim to start the sentence again.");
  voice("repeat","trim","The victim again",4155,"4155–4157","Trim takes up the same sentence at Walter’s request. This time he reaches its end.");
  voice("refusal","trim","No more",4165,"4164–4167","Trim refuses to read another line. The fear that the scene is in Portugal has returned.");
  voice("take","walter","Give it here",4171,"4167–4172","Walter distinguishes the description from a history again. He asks for the paper and offers to finish.");
  voice("listen","trim","Trim stays",4173,16,"Walter releases Trim from the room. Trim asks to stay and hear the very passage he cannot bear to read.","convergence");
  voice("read","walter","Walter reads",4177,"4171–4181","Walter takes over. He begins by going back over the prisoner’s posture and suffering. Trim has become a listener.","convergence");
  voice("finis","paper","Finis",4223,17,"The end of the sermon has its own printed marker. Walter has spoken the last words.");
  voice("praise","walter","Praise",4225,"4225–4232","Walter praises Trim’s delivery. He values precisely the feeling that made it impossible for Trim to finish.");
  voice("criticism","room","The comments",4226,"4225–4227","Dr Slop would prefer to have heard the sermon without Trim’s comments.");
  voice("whose","room","Whose sermon?",4250,"4250–4252","Toby asks both who wrote it and how it came to be in his book.");
  voice("guess","walter","The parson",4254,"4253–4260","Walter recognises the style he has heard preached locally. For the moment his identification remains a guess.");
  voice("yorick","paper","Yorick’s servant",4262,18,"The next day Yorick’s servant asks for the sermon. The narrator explains how it came back inside Toby’s borrowed book.","revelation");
  voice("lost","paper","Lost again",4271,19,"Tristram describes a second loss, the paper’s recovery from the mud and a later preaching in York.");
  const connect = (...args)=>relation(S,events,...args);
  const links = [
    connect("sleep","wakes","One nap","convergence","The two brackets mark Slop falling asleep and waking. Their separation measures printed lines only."),
    connect("victim","repeat","Read again","retrograde","Trim repeats the sentence interrupted by his fear for Tom."),
    connect("take","listen","Stay to hear","convergence","The man who held the floor now wants a place in the audience."),
    connect("listen","read","A new voice","convergence","Walter takes over the reading while Trim stays in the room."),
    connect("guess","yorick","Next day","convergence","The servant’s request gives new support to Walter’s attribution."),
  ];
  const cuts = [["before",3505,4148,2.8],["pause",4148,4177,2.1],["after",4177,4285,1.8]];
  const segments = cuts.map(([id,t0,t1,weight])=>({id,t0,t1,weight,mode:"linear"}));
  const ticks = [3505,3662,3873,4048,4148,4155,4165,4177,4223,4262].map(n=>tick(n,String(n),span(n)));
  const chronology = {
    basis:"Volume I, XL–XLII, runs from the loose sermon in Toby’s book to the account of a second loss. Read the line numbers across. Lines 4148–4176 take extra space so that the dropped paper, repeated sentence and change of reader stay distinct.",
    uncertainty:"The axis measures print. The prisoner remains unnamed. Trim fears it is Tom, while Walter insists he is hearing a description. Only after the reading do we learn how the sermon came to be in Stevinus.",
    refs:[0],
  };
  return {name:"Who finishes the sermon?",note:"At line 4150 the sermon falls for a second time. Trim drops it in distress. Follow his voice through a repeated sentence, then follow Walter’s voice to the end. The short interval around the change of reader is enlarged.",
    geography:{chart:"timeline",archetype:"chronicle",calendar:"Volume I · Lines in print",cartouche:[300,43],tracks,events,links,chronology,
      scale:{unit:"line",segments,xLeft:166,xRight:1344},axis:{label:"Lines in the collected volume",ticks},
      dynamic:{defaultProjection:"reading",projections:["reading"],timeUnit:"Line",bookOrder:[S.title]},
      annotations:[
        {at:[343,151],width:265,title:"Where did it come from?",text:"Toby’s copy of Stevinus has returned with a sermon inside. The answer to his question waits until the next day."},
        {at:[701,138],width:261,title:"A second fall",text:"At line 4150 Trim lets the pages go. This time they fall from his hands."},
        {at:[968,353],width:222,title:"A listener",text:"Trim refuses to go on. He wants to hear the rest all the same."},
        {at:[254,685],width:246,title:"An absent brother",text:"The account of Tom’s captivity comes from Trim. No one has seen him in the room."},
      ]},
    limits:"Gutenberg 1079, volume I. The larger middle interval shows the handover in detail. A line can hold part of a speech, a reaction and a return to the text. Distances here measure no spoken duration.",
    routes:[pathOf(events,"The reading","I · XL–XLII. The same pages fall twice and pass from one reader to another. Tristram relates the history of the manuscript afterward.")] };
}
draw(S,"-timeline",sermon);
