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

// The URL fixes the edition. Pair each selected passage with its chapter or
// episode in the source list. Keep the travel plate’s indices intact.
const sections = {
  [G.id]: [
    [63,"I · Carraway comes east, dinner at the Buchanans’ and the light across the bay"],
    [780,"II · The railway halt, Wilson’s premises and the party on 158th Street"],
    [1327,"III · An invitation, the library, the wreck and Jordan’s rule for driving"],
    [2057,"IV · Nick’s list, the lunch in town and Jordan’s account of Louisville"],
    [2762,"V · Tea in the rain, the tour of the mansion and the green light"],
    [3335,"VI · The yacht, the mounted callers and Daisy’s night at Gatsby’s party"],
    [3872,"VII · The change of cars, the Plaza quarrel, Myrtle’s death and Gatsby’s vigil"],
    [5213,"VIII · The last confidence, Michaelis’s account, Wilson’s walk and the pool"],
    [5764,"IX · The inquest, funeral, meeting with Tom and return to the beach"],
  ],
  [S.id]: [
    [114,"I · The clock, the marriage settlement and the interrupted answer"],
    [2274,"I · Toby’s wound, the map and the move to the bowling green"],
    [3505,"I · XL–XLII · The loose sermon, Trim’s posture and his brother in Lisbon"],
    [3873,"I · XLII · Fortifications, pipes and the company’s running commentary"],
    [4147,"I · XLII · The prisoner, Trim’s refusal and Walter’s reading"],
    [4223,"I · XLII · Authorship, the return to Yorick and the second loss"],
    [4873,"I · LI · The doctor’s bag and Obadiah’s knots"],
    [4978,"II · The broken bridge, the injury and the tale of the nose"],
    [8205,"II · The stairs, the christening and the missing chapter after LVIII"],
    [10055,"III · Bobby’s death, Walter’s project and the window sash"],
    [12359,"III · Le Fever, the miniature campaigns and Tristram’s lines"],
    [14257,"III · LXXXIV–CII · Death in pursuit, the post road and Paris"],
    [15142,"IV · Two visits to Auxerre, Lyon, the Rhône and the southern dance"],
    [16630,"IV · The widow’s campaign, Trim’s counsel and the approach to her house"],
    [19116,"IV · LXXVII–LXXXIV · The empty headings, the blushes and Maria"],
    [19451,"IV · The restored chapters, the map of Namur and the kitchen"],
    [19690,"IV · The brothers, Obadiah’s interruption and Yorick’s last word"],
  ],
};
// Repeated headings belong to different scenes. Look up each range by its
// first line, preserving both the original heading and the order of the ranges.
function shandyLocator(lines) {
  return lines.split(", ").map(range=>{
    const h=shandy.index.findLast(h=>h.start<=parseInt(range,10));
    const label=h.heading.replace(/C H A P\.\s+/,"Ch. ");
    return "Vol. "+h.volume+" · "+label+(range.includes("–")?" · lines ":" · line ")+range;
  }).join(" · ");
}
function bibliography(work, sources, sheet, routes) {
  const sectionsHere = sections[work.id];
  const items = [...(sheet.geography.spec || []), ...(sheet.geography.events || []),
    ...(sheet.geography.links || []), ...routes.flatMap(r=>r.visits || [])];
  const firstLines = item => Array.from((item.locator || "").matchAll(/lines? (\d+)/g), m=>Number(m[1]));
  const matches = item => new Set(firstLines(item).map(n=>sectionsHere.findLast(([start])=>n>=start)));
  const used = new Set(items.flatMap(item=>[...matches(item)]));
  const refs = new Map();
  for (const section of sectionsHere) if (used.has(section)) {
    const [line, title] = section;
    const edition = work===G ? "64317" : "1079";
    refs.set(section, sources.length);
    sources.push(work.author+", "+work.title+" · Gutenberg "+edition+" · "+title+" · from line "+line);
  }
  for (const item of items) {
    if (!item.locator) continue;
    item.refs = [...new Set([...item.refs, ...[...matches(item)].map(key=>refs.get(key))])];
  }
  for (const route of routes) if (route.visits) route.refs = [...new Set(route.visits.flatMap(v=>v.refs))];
  sheet.geography.sources = sources;
}

function draw(work, suffix, make) {
  const id = work.id + suffix;
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = process.argv[2] || path.resolve(__dirname, "../../data", id);
  const { title, author } = work;
  const { anchors, limits, routes = [], sources = [work.plate.sources[0][1]], ...sheet } = make();
  bibliography(work,sources,sheet,routes);
  const { spec } = writeSheet(dir, { id, title, author, sources:sources.filter(s=>s.startsWith("https://")), companion: groupId,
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
    words(625,72,"To Manhattan",25), words(1160,72,"To Long Island",25),
    words(625,102,"VII · From East Egg",17,"caption"),
    words(1160,102,"VII · From the Plaza",17,"caption"),
    words(896,89,"The party divides",14,"heading"),
    ...["gold","blue"].map((tint,i) => ({ mark:"band", box:[58,174+66*i,1284,62],tint })),
    card("touring",[78,176,302,58],"Gatsby’s touring car","Cream in Nick’s first description",24,
      scott([30,54],"Nick remembers cream paint, nickel, glass and green leather. At the garage Wilson calls the car yellow."),{shape:"plain"}),
    card("coupe",[78,242,302,58],"Tom’s blue coupé","The car Daisy chooses",24,
      scott([53,57],"Daisy elects to go with Gatsby in Tom’s coupé. The wrecked coupé after the party in III has no established connection to this car."),{shape:"plain"}),
    card("tom-out",[476,176,298,58],"Tom, Jordan and Nick","Tom tries the gears",22,
      scott(53,"Tom suggests exchanging cars. Nick sits in the front seat with Jordan and Tom as Tom drives away."),{tint:"gold"}),
    card("daisy-out",[476,242,298,58],"Daisy and Gatsby","A hand waves in passing",22,
      scott([53,55,57],"The coupé overtakes the others at the pump. When Tom catches up near Astoria, Nick identifies its colour. These passages leave the outward driver unnamed."),{tint:"blue"}),
    card("daisy-home",[1010,176,300,58],"Daisy and Gatsby","Tom sends them ahead",22,
      scott(62,"At the Plaza, Tom tells the pair to start home together in Gatsby’s car. His instruction says nothing about who will drive."),{tint:"gold"}),
    card("tom-home",[1010,242,300,58],"Tom, Jordan and Nick","They leave at seven",22,
      scott([63,68],"The three follow in Tom’s coupé. Tom drives it away from the garage. Nick reaches the scene after Myrtle is dead."),{tint:"blue"}),
    link("follow","tom-out","tom-home",undefined,scott([53,63],"Tom, Nick and Jordan change from Gatsby’s car to Tom’s."),{name:"Nick changes cars",tint:"blue",weight:3}),
    link("ahead","daisy-out","daisy-home",undefined,scott([53,62],"Daisy and Gatsby change from Tom’s coupé to Gatsby’s car."),{name:"Daisy changes cars",tint:"gold",weight:4}),
    words(700,335,"Wilson’s garage",17,"heading"),
    words(293,360,"The afternoon stop",21,"caption"),
    words(700,360,"A little after seven",21,"caption"),
    words(1107,360,"After the crash",21,"caption"),
    card("myrtle",[54,377,152,70],"Myrtle","At the window",19,
      scott(56,"Nick sees Myrtle peering down at the car. He thinks she has no idea that he is looking up at her.")),
    card("jordan",[376,377,140,70],"Jordan","In the car",19,
      scott(56,"Nick follows Myrtle’s gaze to Jordan. He supplies the thought that she has mistaken Jordan for Tom’s wife.")),
    link("gaze","myrtle","jordan","watches",scott(56,"Myrtle looks at Jordan. Nick interprets the expression on her face."),{tint:"teal"}),
    card("pump",[54,456,152,70],"Tom","At the pump",19,
      scott(54,"Tom has borrowed Gatsby’s car for the drive into town. He tells Wilson he bought it last week.")),
    card("wilson",[376,456,140,70],"Wilson","Calls it yellow",19,
      scott(54,"Wilson identifies a colour while working the pump. He has only Tom’s word about a sale.")),
    link("bought","pump","wilson","says he bought it",scott(54,"Tom offers to sell Wilson the car that belongs to Gatsby."),{line:"dashed",tint:"red"}),
    card("michaelis",[556,377,288,70],"Michaelis","Sees Myrtle run out",21,
      scott(65,"Michaelis hears Myrtle before she runs out. The car fails to stop. He tentatively reports light green to the first policeman. He cannot name the driver."),{tint:"teal"}),
    card("yellow",[556,456,288,70],"The passing motorist","Sees yellow farther down the road",21,
      scott(66,"The man tells the policeman a large yellow car passed him farther down the road. Asked if he saw the collision, he explicitly says no."),{tint:"gold"}),
    card("denial",[884,377,148,70],"Tom","To Wilson",19,
      scott(67,"Tom now says the yellow car he drove earlier belongs to someone else. The policeman notices the tone.")),
    card("listener",[1196,377,150,70],"Nick","Within earshot",19,
      scott(67,"Nick places himself and the passing motorist within earshot. The policeman looks over and asks what was said.")),
    link("borrowed","denial","listener","denies owning it",scott(67,"Nick hears the reversal. He distinguishes this from the policeman’s reaction to Tom’s tone."),{line:"dashed",tint:"red"}),
    card("pantry",[884,456,148,70],"Nick","At the sill",19,
      scott(71,"Back in East Egg, Nick peers through the gap below the pantry blind. He reports a gesture and imagines a conspiracy.")),
    card("kitchen",[1196,456,150,70],"The couple","At the table",19,
      scott([71,72],"Tom covers Daisy’s hand with his. Gatsby waits outside. We cannot assign him Nick’s view into the kitchen.")),
    link("window","pantry","kitchen","sees at home",scott([71,72],"Only Nick describes this sight. He gives us no words spoken at the table."),{tint:"teal"}),
    // Test the two driver claims against the separate reactions before
    // and after the disaster. A card for each speaker keeps the audiences clear.
    words(204,557,"Two other nights",16,"heading"),
    words(570,557,"VII · At the scene",16,"heading"),
    words(936,557,"VIII · Why run?",16,"heading"),
    words(1248,557,"IX · Inquest",16,"heading"),
    {mark:"band",box:[49,568,313,164],tint:"gold"},
    {mark:"band",box:[397,568,346,164],tint:"teal"},
    {mark:"band",box:[778,568,316,164],tint:"rose"},
    {mark:"band",box:[1125,568,227,164],tint:"blue"},
    card("ditch",[54,571,303,64],"III · One wheel missing","Owl Eyes denies driving",19,
      scott([24,25],"On the night of Nick’s first invitation the man in spectacles has already climbed out when Nick reaches the wreck. The crowd scolds him for bad driving. He has to tell them that another man is still inside before they even look for the driver."),{shape:"plain"}),
    card("speculation",[54,660,303,68],"VI · An accusation","Tom admits he guessed",19,
      scott([49,"VI · lines 3728–3742, 3764–3779"],"A different party brings both Buchanans to the house. On the drive Tom guesses Gatsby is a bootlegger and tells Nick that he imagined it. Daisy speaks up for Gatsby’s drugstores as they wait for their limousine."),{shape:"plain"}),
    link("guesses","ditch","speculation",undefined,scott([25,"VI · lines 3728–3734"],"Beside the ditch a group assumes the first person out was driving. On another night Tom proposes a source for the host’s money. In each case Nick lets the person challenged explain the limits of the guess."),{name:"Two guesses on the drive",line:"dashed",tint:"gold",weight:1.5}),
    card("other",[402,571,336,64],"The oncoming driver","Stops and goes back",19,
      scott("VII · lines 4871–4885","A second car is travelling toward New York. It stops a hundred yards on and its driver hurries back. He and Michaelis reach Myrtle first. The passage gives no statement from this driver identifying the occupant of the fleeing car."),{shape:"plain"}),
    card("police",[402,660,336,68],"The motorcycle policeman","Takes names by the table",19,
      scott("VII · lines 4914–4926, 4973–4983, 5017–5028","Nick first sees him at the worktable. He asks the man reporting yellow whether he saw the accident, then asks Tom his car’s colour. Nick says they have come from New York. Someone following behind them confirms that part."),{shape:"plain"}),
    link("arrival","other","police",undefined,scott("VII · lines 4880–4885, 4914–4922","Michaelis and the other driver reach Myrtle in the road. By the time Nick is pushed inside the garage the body lies on a table. This interval separates Nick from the moment he is trying to reconstruct."),{name:"Before Nick arrives",tint:"teal",weight:1.5}),
    card("appeal",[783,571,306,64],"Wilson","She knew a man in the car",19,
      scott("VIII · lines 5625–5645","Wilson tells Michaelis that Myrtle meant to speak to a particular man and that he would not stop. He calls the death murder. He has an explanation for her movement before he has supplied a name."),{shape:"plain",name:"Wilson on the car"}),
    card("escape",[783,660,306,68],"Michaelis","She was escaping her husband",19,
      scott("VIII · lines 5635–5650","Michaelis calls it an accident. Nick says he interpreted her rush into the road as flight from Wilson. The difference between the two readings lies in what each man thinks she meant to do."),{shape:"plain",name:"Michaelis on her motive"}),
    link("intent","appeal","escape",undefined,scott([64,79],"A locked room and a passing car both belong to the history of the last hours. The men disagree on which drew Myrtle out into the road. Neither can report her intention in her own words."),{name:"One movement, two motives",line:"dashed",arrow:"both",tint:"rose"}),
    card("suspects",[1131,571,215,64],"Michaelis","A husband’s suspicions",18,
      scott(84,"The principal account at the inquest brings out Wilson’s suspicions. Nick expects the papers to have a field day. He gives us no such testimony from the couple who had been in the moving car."),{shape:"plain",name:"Michaelis at the inquest"}),
    card("oath",[1131,660,215,68],"Catherine","An oath about Myrtle",18,
      scott([16,84],"Catherine swears Myrtle never saw Gatsby and was happy in her marriage. Her presence in the apartment story of II matters here. An oath about Gatsby can leave the liaison with Tom entirely unmentioned."),{shape:"plain"}),
    link("inquest","suspects","oath",undefined,scott(84,"Nick says the case came to rest with a simple explanation of Wilson’s conduct. The coroner’s hearing supplies no fresh identification of the driver. The two names below reach Nick in private."),{name:"What reaches the coroner",line:"dashed",tint:"blue"}),
    rule([[55,744],[1345,744]],"ink",1,"double"),
    words(310,773,"VII · On the Buchanan drive",19,"caption"),
    words(1090,773,"IX · Fifth Avenue in October",19,"caption"),
    card("daisy",[95,791,430,97],"Gatsby names Daisy","He offers to take the blame",33,
      scott(69,"Nick asks if Daisy drove. Gatsby says yes and offers to say he did. His hand reached the wheel at the shock, he says, but he drove on only after pulling the emergency brake."),{tint:"red",weight:3}),
    card("gatsby",[875,791,430,97],"Tom blames Gatsby","He gave Wilson the owner’s name",33,
      scott([93,94],"Tom says he told Wilson who owned the car. Speaking to Nick, he blames Gatsby for running over Myrtle. Nick rejects the accusation. Tom never places himself at the collision."),{tint:"blue",weight:3}),
    link("driver","daisy","gatsby","Who drove?",scott([69,94],"Both accounts reach Nick. Gatsby was in the car. Tom was following it. Even if Wilson learned the owner’s name, he could not tell from that alone who was driving."),{arrow:"both",tint:"ink",line:"double",size:30}),
    words(700,921,"Nick arrives too late to see.",19,"caption"),
    rule([[75,916],[130,916]],"teal",2),
    words(275,922,"At the garage and house · a look",17,"caption","teal"),
    rule([[960,916],[1015,916]],"red",2,"dashed"),
    words(1170,922,"Words heard or reported",17,"caption","red"),
  ];
  return { name:"Who was at the wheel?", note:"Read across each car and follow the passengers as they exchange places. At the windows the teal arrows follow a gaze. Dashes carry spoken words. Compare the guesses on the two party nights with the later arguments about Myrtle. End with the names Nick hears below.",
    limits:"Gutenberg 64317, II–IV and VI–IX. The downward arrows compare accounts across scenes. They do not imply that the people met. Nick’s view through the blind supplies no dialogue. Gatsby’s answer places Daisy at the wheel, but the men on the road cannot confirm it. Tom identifies the owner to Wilson and blames Gatsby when speaking to Nick.",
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
    words(263,65,"IV · Outside the house",16,"heading"),
    words(1137,65,"IV · Inside the parlour",16,"heading"),
    card("turn",[48,84,174,70],"LXXV · The turn","Back up the avenue",18,
      sterne("IV · LXXV · lines 19063–19073","Toby and Trim have marched to the foot of the avenue before they realise they are headed the wrong way. On the steps Toby would like one more consultation. Two attempts to clear his throat have to serve instead."),{shape:"plain"}),
    card("knock",[302,84,178,70],"LXXVI · The latch","Bridget is ready",18,
      sterne("IV · LXXV–LXXVI · lines 19076–19094, 19111–19114","From inside the door Bridget is ready to admit them at once. Tristram has time for an aside on the money he owes his tailor. The invitation to go inside leads straight to two bare headings."),{shape:"plain"}),
    link("rapper","turn","knock","1 min",sterne("IV · LXXV · lines 19073–19085","Trim suspends the knocker for a minute. Toby calls his name just as he lets it drop. The knock ends the chance to confer and starts Toby whistling."),{side:"above",size:15,tint:"teal"}),
    card("curtain",[922,84,176,70],"The curtain","Bridget admits Toby",18,
      sterne("IV · LXXV and restored LXXVII · lines 19076–19079, 19451–19457","The widow has watched the approach from her bedroom window. The restored chapter gives her only the brief interval while Bridget opens the door to set out a Bible and move to receive her visitor."),{shape:"plain"}),
    card("bible",[1180,84,174,70],"The open Bible","Toby finds Jericho",18,
      sterne("IV · restored LXXVIII · lines 19533–19544","After offering to share the cares of marriage Toby opens the book at the siege of Jericho. Tristram imagines the proposal taking effect on its own and immediately tells us that nothing of the sort happens."),{shape:"plain"}),
    link("prop","curtain","bible","In reach",sterne("IV · restored LXXVII–LXXVIII · lines 19453–19457, 19533–19539","The book hastily laid on the table during the greeting provides Toby with a way of avoiding further speech. A siege has once again claimed his attention."),{side:"above",size:15,tint:"teal"}),
    words(700,266,"Mrs Wadman blushes",35,"title","rose"),
    words(700,295,"Tristram puts words to her changing colour",19,"caption"),
    words(700,504,"Toby declares his love as he sits down",25),
    words(700,535,"We read the greeting after the blushes",18,"caption"),
    words(115,221,"Empty headings",16,"caption"),
    words(1277,282,"After LXXXIV",16,"caption"),
  ];
  const pages = shandy.index.filter(h=>h.volume===4).slice(76,86);
  const x = i=>124+128*i;
  pages.forEach(({id,heading,start,end},i)=>{
    const [number,text,note] = scenes[i];
    const style = i < 2 ? {line:"dashed",weight:2.6} : {shape:"page",tint:i===2?"rose":i>=8?"teal":"ink",weight:i===2||i>=8?3:1};
    spec.push(card(id,[x(i)-55,347,110,92],number,text || undefined,19,
      sterne("IV · "+heading+" · "+(start===end?"line "+start:"lines "+start+"–"+end),note),
      {name:number+" · "+(text || "Empty heading"),...style}));
    spec.push(words(x(i),i<2||i===8?465:329,String(start),15,"caption"));
  });
  spec.push(
    link("return-love","s4-077","s4-085","The door opens at line 19451",
      sterne("IV · lines 19116, 19451–19465","The first blank points to the visit that sets up the scene already in progress in LXXIX."),
      {bend:"arc",via:[[185,243],[390,199],[636,191],[882,199],[1087,243]],weight:4,tint:"teal",size:22}),
    link("return-tone","s4-078","s4-086","The answer sounds again at line 19517",
      sterne("IV · lines 19118, 19515–19531","The second blank points to the ways Mrs Wadman might have spoken the last word of the delayed LXXVII."),
      {bend:"arc",via:[[310,509],[518,570],[764,582],[1010,570],[1224,515]],weight:3.6,tint:"rose",size:22}),
    card("translation",[52,528,290,74],"She looks at the door","LXXIX · The words are Tristram’s",22,
      sterne(49,"Her colour comes and goes. The debate about looking is Tristram’s own translation of a face."),{shape:"plain"}),
    card("his-blush",[1120,556,242,62],"Now he blushes","LXXVIII · At her tone",22,
      sterne("IV · lines 19515–19531","The tone she gives the word fiddlestick makes Toby blush. He offers to share whatever marriage brings."),{shape:"plain"}),
    rule([[61,624],[1339,624]],"ink",1,"double"),
    words(700,655,"Where was Toby wounded?",18,"heading"),
    card("order",[52,673,192,79],"The order","LXXIX · An errand",20,
      sterne("IV · LXXIX · lines 19145–19161","The offer to show the place is barely made when Toby sends Trim to the garret. Trim knows the object because he has seen it that morning. Tristram lets us hear an entire exchange without giving the object a name."),{tint:"teal"}),
    card("question",[328,673,192,79],"Her glance","LXXXV · Waistband",20,
      sterne("IV · LXXXV · lines 19597–19615","After drawing him back through the siege Mrs Wadman asks Toby exactly where he was hit. Her eyes move toward the waistband of his red breeches. She expects a gesture. We have already heard his answer six chapter numbers earlier."),{shape:"plain"}),
    card("namur",[604,673,192,79],"His map","LXXXV · Namur",20,
      sterne("IV · LXXXV · lines 19615–19632","Toby can put a pin in the ground where the stone struck him. He measures thirty toises with her scissors and places her finger on the map. The board he and Trim prepared during his convalescence now provides the answer in the parlour."),{tint:"teal"}),
    card("gesture",[880,673,192,79],"Trim’s gesture","LXXXVII · Kitchen",20,
      sterne("IV · LXXXVI–LXXXVII · lines 19645–19664","The whole of LXXXVI carries the map downstairs. Trim names rivers and the citadel before he takes Bridget’s hand and moves it toward the part of the body he means. She tells him where they had thought the injury was."),{shape:"plain"}),
    card("tear",[1156,673,192,79],"Her confession","LXXXVIII · Tears",20,
      sterne("IV · LXXXVII–LXXXVIII · lines 19671–19719","Bridget tries a sign of her own and Trim denies the rumour before she can finish. After another gap, this one marked by asterisks, she picks up a rolling pin and puts it down. Trim asks whose suspicion she has been repeating."),{tint:"rose"}),
    link("reason","order","question","Why?",sterne("IV · LXXIX and LXXXV · lines 19145–19157, 19610–19625","Only after the restored chapters does Tristram give the question which prompted the errand. Trim’s reluctance in the earlier passage acquires a context."),{side:"above",size:14,tint:"teal"}),
    link("spot","question","namur","Ground",sterne("IV · LXXIX and LXXXV · lines 19127–19131, 19610–19632","Toby understands the question as asking for a spot on the ground. The same word can therefore carry his innocent promise and the widow’s alarm."),{side:"above",size:14,tint:"teal"}),
    link("hand","namur","gesture","Body",sterne("IV · LXXXV–LXXXVII · lines 19627–19664","In the parlour he guides a finger to a drawing. In the kitchen Trim guides a hand away from the map. The second demonstration supplies the answer the first seemed to promise."),{side:"above",size:14,tint:"rose"}),
    link("bridget","gesture","tear","Doubt",sterne("IV · LXXXVII–LXXXVIII · lines 19661–19684, 19711–19719","At first Bridget invokes the people who have told her the story. Later Trim gets her to tell him everything. Tristram withholds the words of that disclosure."),{side:"above",size:14,tint:"rose"}),
    {mark:"band",box:[49,807,1302,110],tint:"gold"},
    words(700,793,"Who finds out last?",17,"heading"),
    card("separate",[58,819,169,86],"Two fronts","LXXXIX · Silence",18,
      sterne("IV · LXXXIX · lines 19723–19740","Though the master and servant are close at hand, Tristram puts the Maes and Sambre between them in imagination. Toby does not recognise the attacks. Trim has news he is reluctant to communicate."),{shape:"plain"}),
    card("virtue",[285,819,170,86],"A list of one","XC · Humanity",18,
      sterne("IV · XC · lines 19749–19779","Toby cannot get his count of Mrs Wadman’s virtues past the middle finger. He asks for writing materials. At his direction Trim places one widely spaced word at the top left of the page. Her enquiries have struck Toby as pure compassion."),{shape:"plain"}),
    card("knee",[513,819,164,86],"The knee","XC · Landen",18,
      sterne("IV · XC · lines 19781–19807","Toby wants to know how often Bridget enquires after Trim’s knee. He thinks her indifference proves the widow’s superior goodness. Trim borrows the language of fortification to explain why the site of an injury matters."),{shape:"plain"}),
    card("news",[733,819,166,86],"Three words","XC · A whistle",18,
      sterne("IV · XC · lines 19803–19815","Toby answers with a whistle barely audible across the table. Trim tells him the rest in three words which Tristram does not print. Toby lays his pipe down with extraordinary care and proposes a visit to Walter."),{shape:"plain"}),
    card("servants",[955,819,162,86],"The secret","XCI · Signs",18,
      sterne("IV · XCI · lines 19819–19836","While the two men walk, Tristram reveals an earlier disclosure. Bridget confided in Susannah behind the wall. Signs passed to Jonathan and the cook. A groat and some kitchen fat helped carry the news to the postilion."),{shape:"plain"}),
    card("obadiah",[1173,819,166,86],"The bull","XCII · Yorick",18,
      sterne("IV · XCII · lines 19879–19910, 19937–19940","Before Toby can defend a cannon and Yorick can attack Walter’s argument, Obadiah demands a hearing. His wife has given birth and his cow has failed to calve. Mrs Shandy asks what the story is about. Yorick gets the last word."),{shape:"plain"}),
    link("count","separate","virtue",undefined,sterne("IV · LXXXIX–XC · lines 19729–19740, 19749–19764","The absence of communication ends when Toby’s failed arithmetic brings Trim close to his side. It takes pen and paper to begin the conversation about what the servant knows."),{name:"A reason to speak",tint:"gold"}),
    link("test","virtue","knee",undefined,sterne("IV · XC · lines 19766–19794","The word just written is put to the test. Toby proposes exchanging the sites of the wounds without changing the women. Trim rejects the comparison."),{name:"A test of humanity",tint:"gold"}),
    link("whistle","knee","news",undefined,sterne("IV · XC · lines 19796–19815, 19461–19465","Once Trim has explained the distance from the knee to the main body he cannot retreat. Three words finish his explanation. Tristram also counted three in Toby’s declaration."),{name:"The comparison fails",tint:"gold"}),
    link("earlier","news","servants",undefined,sterne("IV · XCI · lines 19819–19836","The reader learns of an earlier conversation while Toby is still walking to Walter’s. The tale has circulated through the household before it reached its subject."),{name:"News already out",tint:"gold",line:"dashed"}),
    link("cut","servants","obadiah",undefined,sterne("IV · XCI–XCII · lines 19833–19854, 19879–19895","The talk broadens from the widow’s private doubt to Walter’s argument about public honour. An interruption makes the reputation of the parish bull the last question debated."),{name:"A new complaint",tint:"gold"}),
  );
  return { name:"A blush in advance",note:"Start with the two hollow headings. Read the ten chapters from left to right in Gutenberg’s fourth collected volume. Each number below or above a chapter gives its first line. The arcs join each gap to the scene that finally fills it. Teal follows Toby’s answer on paper and rose follows its bodily meaning. Read the gold band through the last interruption.",
    limits:"Gutenberg 1079. These are ten heading occurrences in print order. Tristram supplies the supposed thoughts behind the blushes. In volume II, LVIII gives way to LX at line 9172. That missing LIX has no corresponding return. See II · lines 9151–9189 for the excision. The dashed arrow on the gold band takes us back in time as the men walk to Walter’s.",
    geography:{chart:"diagram",archetype:"board",cartouche:[700,103],subtitle:"Two chapters wait for their story",spec} };
}
draw(S,"",blanks);

function journey(name, note, visits, tint) {
  return { name, note, tint, major:true, visits, stops:visits.map(v=>v.place), refs:[...new Set(visits.flatMap(v=>v.refs))] };
}

function pathVisits(work, key, rows) {
  return rows.map(([id,place,label,n,note,item])=>({
    id:key+"/"+id,place,label,...cite(work,n,note),
    ...(item ? {links:[{label:"Follow this scene",hash:"#"+work.id+"?item="+item}]} : {}),
  }));
}

// A gap in the testimony gets no line on the ground.
function connectPlaces(settlements, passages, roads) {
  return (from,to,via,kind)=>{
    if (typeof via==="string") {
      passages.push({from,to,break:via});
      return;
    }
    passages.push({from,to,via,mode:"land"});
    if (kind) roads.push({kind,points:[settlements[from].at,...via,settlements[to].at]});
  };
}

// Natural Earth 5.1.2, public domain. kit/map.trace in [-2.95,42.35,7.70,52.40].
// ne_10m_land, reach .011°, islands .04 square degrees.
const channel = [
  [
    [7.7,52.4], [7.7,43.79], [7.5,43.79], [7.4,43.72], [7.35,43.72], [7.33,43.69], [7.26,43.69], [7.2,43.64],
    [7.15,43.65], [7.13,43.61], [7.14,43.55], [7.09,43.57], [7.04,43.54], [6.98,43.55], [6.95,43.53], [6.95,43.5],
    [6.89,43.43], [6.86,43.44], [6.85,43.41], [6.75,43.42], [6.72,43.35], [6.67,43.35], [6.6,43.28], [6.59,43.27],
    [6.61,43.26], [6.69,43.27], [6.67,43.24], [6.68,43.2], [6.66,43.19], [6.61,43.17], [6.59,43.19], [6.54,43.18],
    [6.51,43.15], [6.4,43.15], [6.37,43.12], [6.38,43.09], [6.28,43.12], [6.19,43.11], [6.15,43.07], [6.15,43.05],
    [6.19,43.05], [6.15,43.03], [6.09,43.03], [6.13,43.05], [6.11,43.08], [6.03,43.08], [6.02,43.1], [5.93,43.11],
    [5.94,43.13], [5.92,43.13], [5.88,43.12], [5.95,43.08], [5.88,43.07], [5.86,43.04], [5.78,43.08], [5.81,43.11],
    [5.78,43.13], [5.7,43.15], [5.67,43.18], [5.63,43.19], [5.61,43.16], [5.57,43.17], [5.52,43.21], [5.35,43.22],
    [5.37,43.27], [5.34,43.33], [5.29,43.36], [5.24,43.33], [5.03,43.34], [5.01,43.38], [5.03,43.41], [5.17,43.43],
    [5.21,43.46], [5.22,43.5], [5.14,43.49], [5.11,43.53], [5.05,43.54], [5.03,43.56], [5.01,43.52], [5.06,43.45],
    [5.05,43.43], [5,43.41], [4.93,43.44], [4.87,43.42], [4.85,43.4], [4.87,43.37], [4.9,43.37], [4.86,43.34],
    [4.83,43.38], [4.76,43.42], [4.74,43.45], [4.74,43.52], [4.69,43.58], [4.73,43.53], [4.74,43.42], [4.82,43.37],
    [4.82,43.35], [4.67,43.35], [4.57,43.37], [4.59,43.42], [4.56,43.44], [4.18,43.46], [4.13,43.49], [4.12,43.51],
    [4.13,43.54], [4.05,43.56], [3.95,43.54], [3.74,43.41], [3.62,43.37], [3.51,43.28], [3.39,43.28], [3.32,43.26],
    [3.11,43.11], [3.04,42.94], [3.06,42.91], [3.04,42.63], [3.05,42.55], [3.15,42.51], [3.14,42.49], [3.18,42.44],
    [3.17,42.4], [3.19,42.35], [-2.95,42.35], [-2.95,43.43], [-2.77,43.45], [-2.72,43.42], [-2.69,43.37],
    [-2.66,43.41], [-2.48,43.37], [-2.46,43.35], [-2.37,43.32], [-2.28,43.3], [-2.2,43.31], [-2.13,43.29],
    [-1.96,43.34], [-1.92,43.32], [-1.9,43.33], [-1.93,43.34], [-1.81,43.4], [-1.78,43.38], [-1.66,43.4],
    [-1.6,43.44], [-1.48,43.58], [-1.35,44.02], [-1.28,44.3], [-1.25,44.5], [-1.26,44.56], [-1.19,44.67],
    [-1.1,44.66], [-1.04,44.67], [-1.07,44.72], [-1.17,44.78], [-1.23,44.71], [-1.26,44.63], [-1.2,45.12],
    [-1.16,45.28], [-1.14,45.49], [-1.09,45.57], [-1.06,45.57], [-1.06,45.53], [-1.04,45.51], [-0.92,45.45],
    [-0.77,45.33], [-0.72,45.13], [-0.68,45.08], [-0.57,45], [-0.55,44.9], [-0.53,44.89], [-0.54,44.98],
    [-0.6,45.02], [-0.49,45], [-0.52,45.03], [-0.6,45.05], [-0.66,45.1], [-0.72,45.36], [-0.8,45.48], [-1.08,45.66],
    [-1.19,45.71], [-1.25,45.71], [-1.23,45.79], [-1.16,45.81], [-1.06,45.74], [-0.99,45.72], [-1.13,45.81],
    [-1.15,45.87], [-1.07,45.9], [-1.09,45.95], [-1.07,45.96], [-1.11,46.02], [-1.07,46.01], [-1.05,46.04],
    [-1.08,46.06], [-1.1,46.1], [-1.13,46.12], [-1.12,46.13], [-1.21,46.17], [-1.19,46.2], [-1.18,46.23],
    [-1.11,46.26], [-1.11,46.3], [-1.13,46.32], [-1.18,46.33], [-1.21,46.31], [-1.21,46.28], [-1.24,46.28],
    [-1.28,46.32], [-1.37,46.35], [-1.45,46.34], [-1.48,46.41], [-1.63,46.43], [-1.62,46.44], [-1.63,46.45],
    [-1.76,46.49], [-1.79,46.53], [-1.78,46.5], [-1.8,46.49], [-1.82,46.59], [-1.91,46.69], [-1.96,46.7],
    [-2.05,46.79], [-2.12,46.82], [-2.13,46.89], [-2.1,46.92], [-2.1,46.93], [-2.05,46.96], [-1.99,47.04],
    [-2.03,47.09], [-2.24,47.14], [-2.17,47.17], [-2.16,47.27], [-2.01,47.3], [-1.92,47.28], [-1.9,47.27],
    [-1.92,47.27], [-1.8,47.22], [-1.73,47.21], [-1.79,47.23], [-1.91,47.29], [-2.01,47.32], [-2.15,47.31],
    [-2.21,47.27], [-2.3,47.25], [-2.37,47.29], [-2.45,47.27], [-2.54,47.3], [-2.45,47.29], [-2.44,47.31],
    [-2.45,47.32], [-2.48,47.35], [-2.49,47.33], [-2.5,47.32], [-2.51,47.36], [-2.56,47.38], [-2.48,47.42],
    [-2.44,47.41], [-2.44,47.4], [-2.39,47.42], [-2.45,47.43], [-2.44,47.44], [-2.49,47.46], [-2.48,47.48],
    [-2.49,47.49], [-2.36,47.51], [-2.52,47.53], [-2.62,47.51], [-2.63,47.52], [-2.58,47.55], [-2.64,47.54],
    [-2.62,47.53], [-2.67,47.53], [-2.68,47.5], [-2.83,47.5], [-2.91,47.56], [-2.87,47.57], [-2.85,47.55],
    [-2.82,47.55], [-2.81,47.57], [-2.74,47.55], [-2.69,47.6], [-2.68,47.62], [-2.71,47.64], [-2.7,47.62],
    [-2.71,47.62], [-2.71,47.6], [-2.78,47.63], [-2.73,47.62], [-2.75,47.63], [-2.79,47.64], [-2.92,47.6],
    [-2.91,47.61], [-2.94,47.6], [-2.93,47.64], [-2.95,47.64], [-2.95,47.59], [-2.93,47.57], [-2.94,47.56],
    [-2.95,47.57], [-2.95,48.77], [-2.93,48.77], [-2.95,48.73], [-2.83,48.66], [-2.81,48.6], [-2.71,48.56],
    [-2.73,48.53], [-2.68,48.51], [-2.68,48.54], [-2.62,48.54], [-2.57,48.59], [-2.47,48.63], [-2.46,48.64],
    [-2.49,48.65], [-2.39,48.65], [-2.32,48.7], [-2.28,48.67], [-2.33,48.63], [-2.31,48.62], [-2.25,48.65],
    [-2.21,48.58], [-2.19,48.62], [-2.17,48.58], [-2.16,48.59], [-2.17,48.6], [-2.16,48.61], [-2.12,48.61],
    [-2.14,48.64], [-2.05,48.65], [-2,48.59], [-1.98,48.51], [-1.94,48.53], [-1.97,48.55], [-1.98,48.59],
    [-1.95,48.58], [-2,48.6], [-2.03,48.64], [-1.99,48.69], [-1.95,48.7], [-1.84,48.71], [-1.84,48.69],
    [-1.86,48.64], [-1.8,48.62], [-1.64,48.62], [-1.58,48.64], [-1.36,48.64], [-1.39,48.67], [-1.44,48.66],
    [-1.55,48.75], [-1.57,48.82], [-1.6,48.85], [-1.58,48.86], [-1.56,48.92], [-1.54,48.94], [-1.56,48.96],
    [-1.55,49.03], [-1.51,49.03], [-1.55,49.04], [-1.58,49.01], [-1.59,49.03], [-1.59,49.08], [-1.61,49.1],
    [-1.57,49.14], [-1.59,49.14], [-1.61,49.22], [-1.55,49.23], [-1.62,49.24], [-1.62,49.22], [-1.67,49.28],
    [-1.66,49.29], [-1.7,49.31], [-1.71,49.33], [-1.69,49.34], [-1.7,49.36], [-1.71,49.34], [-1.78,49.37],
    [-1.77,49.38], [-1.82,49.38], [-1.82,49.45], [-1.88,49.53], [-1.84,49.57], [-1.84,49.62], [-1.87,49.66],
    [-1.95,49.68], [-1.94,49.72], [-1.84,49.72], [-1.82,49.69], [-1.62,49.66], [-1.61,49.65], [-1.51,49.66],
    [-1.46,49.7], [-1.41,49.71], [-1.26,49.7], [-1.23,49.62], [-1.26,49.59], [-1.3,49.58], [-1.31,49.56],
    [-1.18,49.42], [-1.18,49.36], [-1.1,49.35], [-1.11,49.38], [-1.07,49.4], [-0.94,49.39], [-0.82,49.36],
    [-0.41,49.34], [-0.22,49.28], [-0.03,49.32], [0.06,49.35], [0.16,49.42], [0.41,49.45], [0.49,49.49],
    [0.42,49.46], [0.34,49.46], [0.12,49.49], [0.08,49.52], [0.08,49.54], [0.13,49.6], [0.17,49.69], [0.24,49.73],
    [0.6,49.86], [0.76,49.88], [1.22,49.98], [1.46,50.12], [1.52,50.21], [1.67,50.19], [1.64,50.21], [1.67,50.22],
    [1.63,50.22], [1.54,50.28], [1.55,50.35], [1.57,50.38], [1.61,50.37], [1.56,50.4], [1.58,50.53], [1.61,50.55],
    [1.58,50.59], [1.56,50.7], [1.61,50.79], [1.58,50.87], [1.65,50.89], [1.73,50.94], [1.97,51.01], [2.47,51.07],
    [3.12,51.33], [3.53,51.42], [3.76,51.35], [3.83,51.34], [3.96,51.37], [3.98,51.41], [4.12,51.36], [4.2,51.38],
    [4.24,51.36], [4.3,51.3], [4.3,51.27], [4.31,51.27], [4.33,51.3], [4.29,51.31], [4.28,51.35], [4.23,51.42],
    [4.11,51.41], [4.02,51.45], [3.96,51.46], [3.9,51.4], [3.83,51.39], [3.69,51.45], [3.61,51.45], [3.54,51.46],
    [3.45,51.55], [3.56,51.59], [3.85,51.61], [3.91,51.57], [3.87,51.55], [4.02,51.53], [4.06,51.51], [4.1,51.45],
    [4.28,51.45], [4.3,51.47], [4.27,51.51], [4.09,51.54], [3.99,51.59], [4.07,51.61], [4.21,51.59], [4.19,51.62],
    [4.14,51.62], [4.11,51.64], [4.11,51.67], [4.18,51.69], [4.07,51.72], [4.03,51.78], [3.98,51.81], [3.87,51.79],
    [3.86,51.82], [3.96,51.85], [4.08,51.84], [4.03,51.88], [4.04,51.91], [4.02,51.99], [4.14,52.01], [4.28,52.11],
    [4.41,52.22], [4.54,52.4]
  ],
  [
    [1.73,52.4], [1.63,52.27], [1.63,52.2], [1.58,52.08], [1.47,52.06], [1.34,51.94], [1.26,51.99], [1.16,52.03],
    [1.21,51.99], [1.27,51.98], [1.27,51.96], [1.17,51.97], [1.07,51.95], [1.28,51.95], [1.28,51.93], [1.2,51.88],
    [1.26,51.86], [1.29,51.88], [1.28,51.84], [1.17,51.79], [1.07,51.78], [1.04,51.78], [0.98,51.84], [0.96,51.81],
    [0.89,51.78], [0.87,51.75], [0.7,51.72], [0.76,51.69], [0.93,51.74], [0.95,51.73], [0.95,51.68], [0.93,51.64],
    [0.91,51.62], [0.95,51.62], [0.92,51.59], [0.77,51.53], [0.65,51.54], [0.57,51.51], [0.46,51.51], [0.43,51.47],
    [0.38,51.45], [0.53,51.49], [0.69,51.48], [0.72,51.45], [0.64,51.44], [0.57,51.42], [0.55,51.41], [0.58,51.39],
    [0.71,51.38], [0.7,51.41], [0.73,51.42], [0.76,51.36], [0.98,51.35], [1.1,51.37], [1.42,51.39], [1.45,51.38],
    [1.44,51.34], [1.38,51.33], [1.41,51.22], [1.38,51.15], [1.19,51.08], [1.07,51.06], [0.97,50.98], [0.98,50.92],
    [0.95,50.91], [0.8,50.94], [0.66,50.87], [0.41,50.83], [0.34,50.8], [0.27,50.75], [0.23,50.75], [-0.17,50.83],
    [-0.27,50.83], [-0.4,50.8], [-0.57,50.8], [-0.73,50.77], [-0.76,50.78], [-0.77,50.74], [-0.79,50.73],
    [-0.9,50.77], [-0.91,50.79], [-0.86,50.81], [-0.9,50.83], [-0.93,50.82], [-0.92,50.84], [-0.94,50.84],
    [-1.02,50.84], [-1.06,50.78], [-1.08,50.78], [-1.1,50.8], [-1.07,50.84], [-1.16,50.84], [-1.12,50.82],
    [-1.12,50.79], [-1.15,50.78], [-1.47,50.92], [-1.32,50.83], [-1.32,50.8], [-1.52,50.76], [-1.56,50.72],
    [-1.69,50.74], [-1.77,50.72], [-1.86,50.73], [-1.94,50.69], [-1.95,50.71], [-2.02,50.72], [-2.04,50.74],
    [-2.08,50.7], [-2.04,50.71], [-2,50.68], [-1.95,50.68], [-1.95,50.65], [-1.93,50.64], [-1.97,50.6],
    [-2.07,50.6], [-2.16,50.62], [-2.4,50.65], [-2.44,50.64], [-2.46,50.61], [-2.47,50.59], [-2.43,50.56],
    [-2.45,50.53], [-2.48,50.59], [-2.69,50.69], [-2.86,50.73], [-2.95,50.73], [-2.95,51.4], [-2.92,51.39],
    [-2.8,51.48], [-2.72,51.5], [-2.58,51.62], [-2.56,51.66], [-2.46,51.73], [-2.38,51.76], [-2.4,51.78],
    [-2.42,51.75], [-2.48,51.74], [-2.71,51.59], [-2.86,51.55], [-2.95,51.54], [-2.95,52.4]
  ],
  [
    [-1.08,50.71], [-1.06,50.69], [-1.16,50.65], [-1.17,50.6], [-1.28,50.58], [-1.49,50.67], [-1.55,50.67],
    [-1.57,50.66], [-1.55,50.69], [-1.51,50.71], [-1.42,50.73], [-1.43,50.72], [-1.4,50.72], [-1.32,50.77],
    [-1.11,50.73]
  ]
];
// ne_10m_rivers_lake_centerlines, reach .007°. Marne, Seine, Thames,
// Yonne, Rhône and its two lower branches, Saône, Garonne, Meuse,
// Loire and Scheldt. Keep mouths as shared vertices at confluences.
const waterways = [
  [
    [5.41,47.88], [5.36,47.88], [5.32,47.9], [5.3,47.92], [5.26,48], [5.19,48.06], [5.16,48.1], [5.15,48.14],
    [5.16,48.18], [5.14,48.24], [5.15,48.29], [5.13,48.32], [5.16,48.36], [5.15,48.44], [5.16,48.46], [5.06,48.56],
    [5.04,48.59], [5.04,48.61], [4.84,48.64], [4.71,48.64], [4.64,48.66], [4.58,48.7], [4.57,48.75], [4.53,48.79],
    [4.51,48.83], [4.47,48.86], [4.43,48.88], [4.33,48.98], [4.25,49], [4.17,49.04], [4.03,49.05], [3.99,49.07],
    [3.89,49.09], [3.54,49.09], [3.46,49.06], [3.4,49.04], [3.38,49.02], [3.35,49], [3.26,48.98], [3.19,48.99],
    [3.13,48.96], [3.04,48.96], [3,48.97], [3.05,48.99], [3.03,49.01], [3.02,49.02], [3,49], [2.95,49],
    [2.93,48.98], [2.94,48.96], [2.93,48.95], [2.87,48.95], [2.84,48.91], [2.83,48.91], [2.8,48.94], [2.72,48.92],
    [2.77,48.9], [2.74,48.88], [2.55,48.87], [2.51,48.84], [2.48,48.83], [2.52,48.81], [2.51,48.79], [2.46,48.81],
    [2.41,48.82]
  ],
  [
    [4.71,47.51], [4.7,47.54], [4.71,47.58], [4.69,47.6], [4.67,47.68], [4.61,47.7], [4.59,47.76], [4.54,47.79],
    [4.58,47.87], [4.57,47.87], [4.54,47.89], [4.54,47.9], [4.55,47.91], [4.49,47.99], [4.45,48.03], [4.39,48.06],
    [4.38,48.12], [4.32,48.15], [4.28,48.15], [4.18,48.21], [4.16,48.21], [4.08,48.32], [3.98,48.39], [3.91,48.47],
    [3.91,48.5], [3.87,48.52], [3.75,48.54], [3.72,48.57], [3.61,48.52], [3.53,48.53], [3.5,48.5], [3.44,48.49],
    [3.39,48.46], [3.35,48.47], [3.31,48.44], [3.25,48.42], [3.19,48.44], [3.1,48.4], [3.01,48.4], [2.96,48.4],
    [2.86,48.38], [2.82,48.4], [2.8,48.4], [2.8,48.42], [2.75,48.42], [2.75,48.44], [2.77,48.47], [2.76,48.48],
    [2.69,48.49], [2.66,48.54], [2.6,48.52], [2.54,48.55], [2.54,48.57], [2.49,48.58], [2.48,48.63], [2.39,48.68],
    [2.44,48.74], [2.42,48.76], [2.42,48.8], [2.41,48.82], [2.39,48.83], [2.32,48.87], [2.29,48.86], [2.24,48.83],
    [2.23,48.85], [2.25,48.89], [2.33,48.93], [2.33,48.95], [2.32,48.96], [2.25,48.94], [2.18,48.91], [2.15,48.88],
    [2.12,48.89], [2.12,48.91], [2.14,48.94], [2.17,48.95], [2.18,48.98], [2.17,48.99], [2.15,49], [2.07,49],
    [2.02,48.94], [2,48.96], [2.01,48.98], [1.99,49], [1.96,49.01], [1.76,48.98], [1.7,49.01], [1.62,49.02],
    [1.7,49.07], [1.65,49.08], [1.58,49.04], [1.55,49.05], [1.51,49.1], [1.48,49.1], [1.42,49.16], [1.35,49.2],
    [1.35,49.21], [1.39,49.23], [1.38,49.25], [1.35,49.25], [1.3,49.22], [1.27,49.21], [1.23,49.22], [1.26,49.27],
    [1.25,49.31], [1.09,49.31], [1.01,49.29], [0.99,49.31], [1,49.32], [1.09,49.34], [1.12,49.36], [1.11,49.41],
    [1.09,49.44], [1.06,49.45], [1.02,49.43], [0.99,49.36], [0.93,49.36], [0.91,49.39], [0.93,49.45], [0.92,49.49],
    [0.86,49.48], [0.86,49.46], [0.87,49.43], [0.85,49.39], [0.81,49.43], [0.82,49.47], [0.78,49.49], [0.77,49.51],
    [0.76,49.52], [0.7,49.53], [0.68,49.52], [0.66,49.47], [0.62,49.44], [0.57,49.44], [0.52,49.49], [0.49,49.49]
  ],
  [
    [-2.05,51.84], [-2,51.82], [-1.98,51.8], [-1.97,51.74], [-1.94,51.69], [-1.83,51.66], [-1.74,51.66],
    [-1.69,51.69], [-1.64,51.68], [-1.56,51.7], [-1.48,51.7], [-1.44,51.71], [-1.39,51.71], [-1.38,51.72],
    [-1.36,51.76], [-1.33,51.78], [-1.3,51.78], [-1.26,51.75], [-1.24,51.7], [-1.22,51.69], [-1.23,51.68],
    [-1.29,51.66], [-1.25,51.64], [-1.22,51.64], [-1.2,51.66], [-1.19,51.64], [-1.13,51.62], [-1.12,51.58],
    [-1.15,51.54], [-1.14,51.51], [-0.99,51.45], [-0.89,51.49], [-0.87,51.51], [-0.88,51.55], [-0.85,51.54],
    [-0.72,51.56], [-0.69,51.55], [-0.7,51.51], [-0.66,51.49], [-0.6,51.49], [-0.58,51.48], [-0.58,51.45],
    [-0.53,51.43], [-0.47,51.39], [-0.42,51.39], [-0.37,51.41], [-0.35,51.4], [-0.32,51.4], [-0.31,51.42],
    [-0.32,51.44], [-0.31,51.45], [-0.32,51.46], [-0.31,51.47], [-0.24,51.49], [-0.21,51.47], [-0.18,51.47],
    [-0.08,51.51], [0.05,51.49], [0.15,51.51], [0.2,51.48], [0.27,51.46], [0.32,51.47], [0.34,51.45], [0.38,51.45]
  ],
  [
    [3.97,47.04], [3.93,47.13], [3.88,47.17], [3.81,47.19], [3.75,47.19], [3.66,47.24], [3.65,47.27], [3.67,47.31],
    [3.65,47.33], [3.63,47.33], [3.61,47.38], [3.61,47.42], [3.56,47.43], [3.55,47.44], [3.55,47.45], [3.54,47.45],
    [3.52,47.47], [3.52,47.5], [3.55,47.53], [3.6,47.53], [3.62,47.54], [3.64,47.53], [3.64,47.55], [3.65,47.55],
    [3.65,47.6], [3.67,47.59], [3.68,47.6], [3.68,47.68], [3.59,47.75], [3.61,47.78], [3.58,47.81], [3.57,47.85],
    [3.51,47.95], [3.3,48.01], [3.32,48.03], [3.32,48.04], [3.29,48.07], [3.29,48.1], [3.27,48.12], [3.31,48.15],
    [3.26,48.18], [3.27,48.21], [3.19,48.32], [3.09,48.36], [2.97,48.38], [2.96,48.4]
  ],
  [
    [6.13,46.2], [6.09,46.21], [6.05,46.2], [6,46.18], [5.95,46.13], [5.91,46.13], [5.87,46.09], [5.85,46.11],
    [5.83,46.1], [5.84,45.93], [5.83,45.9], [5.79,45.8], [5.74,45.79], [5.72,45.78], [5.71,45.76], [5.71,45.7],
    [5.64,45.65], [5.6,45.66], [5.55,45.72], [5.45,45.79], [5.43,45.84], [5.37,45.88], [5.33,45.87], [5.26,45.79],
    [5.22,45.79], [5.12,45.83], [4.99,45.83], [4.88,45.8], [4.87,45.79], [4.86,45.75], [4.84,45.76], [4.83,45.75],
    [4.82,45.74], [4.84,45.72], [4.84,45.68], [4.8,45.62], [4.8,45.59], [4.87,45.55], [4.85,45.52], [4.79,45.47],
    [4.76,45.44], [4.76,45.4], [4.78,45.34], [4.81,45.3], [4.81,45.2], [4.83,45.16], [4.82,45.11], [4.84,45.1],
    [4.84,45.09], [4.86,45.07], [4.85,45.02], [4.89,44.95], [4.86,44.88], [4.79,44.81], [4.77,44.78], [4.77,44.74],
    [4.8,44.7], [4.79,44.66], [4.72,44.57], [4.7,44.47], [4.67,44.42], [4.66,44.28], [4.72,44.19], [4.72,44.1],
    [4.73,44.09], [4.75,44.1], [4.77,44.09], [4.85,44.03], [4.85,44.01], [4.82,44], [4.82,43.97], [4.77,43.94],
    [4.65,43.88], [4.65,43.81], [4.61,43.74], [4.62,43.71]
  ],
  [
    [4.62,43.71], [4.6,43.7], [4.51,43.71], [4.48,43.7], [4.43,43.63], [4.46,43.62], [4.46,43.61], [4.35,43.54],
    [4.4,43.45]
  ],
  [[4.62,43.71], [4.61,43.66], [4.64,43.64], [4.69,43.58]],
  [
    [4.95,46.83], [4.91,46.81], [4.88,46.81], [4.86,46.78], [4.89,46.75], [4.94,46.72], [4.97,46.68], [4.96,46.63],
    [4.93,46.56], [4.94,46.49], [4.92,46.48], [4.91,46.41], [4.88,46.37], [4.87,46.33], [4.81,46.25], [4.79,46.15],
    [4.75,46.06], [4.75,45.96], [4.78,45.94], [4.84,45.89], [4.85,45.82], [4.83,45.75]
  ],
  [
    [0.92,42.65], [0.9,42.7], [0.82,42.71], [0.7,42.77], [0.7,42.79], [0.73,42.86], [0.73,42.89], [0.65,42.95],
    [0.61,43.03], [0.57,43.05], [0.56,43.07], [0.58,43.09], [0.66,43.12], [0.72,43.1], [0.87,43.11], [0.9,43.12],
    [0.99,43.18], [1.1,43.22], [1.15,43.25], [1.23,43.31], [1.29,43.37], [1.33,43.48], [1.4,43.52], [1.43,43.55],
    [1.41,43.62], [1.33,43.74], [1.31,43.75], [1.3,43.78], [1.26,43.81], [1.18,43.93], [1.17,43.97], [1.15,43.99],
    [1.1,44.01], [1.06,44.07], [0.97,44.09], [0.93,44.08], [0.89,44.08], [0.83,44.1], [0.77,44.14], [0.62,44.18],
    [0.57,44.23], [0.33,44.26], [0.32,44.28], [0.32,44.32], [0.29,44.37], [0.29,44.4], [0.22,44.43], [0.14,44.48],
    [0.12,44.5], [0.1,44.5], [0.08,44.52], [0.07,44.54], [0.03,44.54], [0.02,44.56], [-0.03,44.57], [-0.04,44.59],
    [-0.23,44.57], [-0.28,44.59], [-0.37,44.69], [-0.43,44.72], [-0.52,44.78], [-0.53,44.82], [-0.58,44.85],
    [-0.54,44.9]
  ],
  [
    [5.61,48], [5.54,48.01], [5.53,48.03], [5.56,48.16], [5.57,48.19], [5.63,48.27], [5.66,48.27], [5.66,48.31],
    [5.69,48.38], [5.67,48.4], [5.68,48.45], [5.7,48.46], [5.73,48.52], [5.73,48.54], [5.71,48.53], [5.7,48.55],
    [5.67,48.55], [5.69,48.57], [5.68,48.62], [5.71,48.64], [5.69,48.66], [5.73,48.67], [5.73,48.68], [5.69,48.71],
    [5.63,48.7], [5.65,48.73], [5.62,48.75], [5.61,48.77], [5.58,48.78], [5.57,48.8], [5.54,48.81], [5.53,48.84],
    [5.52,48.84], [5.55,48.86], [5.54,48.87], [5.5,48.87], [5.54,48.89], [5.53,48.91], [5.5,48.93], [5.51,48.97],
    [5.41,49.03], [5.42,49.07], [5.41,49.13], [5.38,49.15], [5.39,49.17], [5.36,49.18], [5.37,49.22], [5.3,49.23],
    [5.3,49.24], [5.34,49.25], [5.26,49.31], [5.26,49.33], [5.21,49.34], [5.19,49.36], [5.18,49.4], [5.2,49.42],
    [5.19,49.45], [5.2,49.48], [5.17,49.54], [5.07,49.56], [5.1,49.59], [5.1,49.6], [4.94,49.69], [4.91,49.74],
    [4.89,49.74], [4.89,49.7], [4.81,49.7], [4.78,49.71], [4.78,49.73], [4.77,49.75], [4.67,49.77], [4.74,49.77],
    [4.72,49.78], [4.76,49.79], [4.75,49.84], [4.76,49.85], [4.78,49.84], [4.74,49.87], [4.74,49.88], [4.73,49.89],
    [4.72,49.88], [4.71,49.88], [4.7,49.91], [4.67,49.92], [4.67,49.94], [4.66,49.93], [4.63,49.94], [4.65,49.95],
    [4.67,49.98], [4.71,49.99], [4.7,50], [4.71,50.01], [4.73,50.02], [4.73,50.08], [4.74,50.1], [4.78,50.12],
    [4.79,50.1], [4.81,50.1], [4.8,50.13], [4.85,50.15], [4.83,50.17], [4.83,50.21], [4.87,50.2], [4.88,50.22],
    [4.9,50.22], [4.91,50.24], [4.93,50.25], [4.9,50.28], [4.91,50.31], [4.86,50.35], [4.87,50.36], [4.89,50.41],
    [4.87,50.45], [4.88,50.47], [4.96,50.49], [5,50.47], [5.04,50.5], [5.11,50.5], [5.19,50.53], [5.24,50.53],
    [5.27,50.54], [5.31,50.53], [5.41,50.59], [5.5,50.61], [5.56,50.61], [5.59,50.65], [5.63,50.66], [5.69,50.71],
    [5.7,50.74], [5.69,50.77], [5.7,50.82], [5.7,50.86], [5.68,50.88], [5.72,50.91], [5.76,50.96], [5.72,50.96],
    [5.78,51.02], [5.76,51.04], [5.77,51.06], [5.8,51.06], [5.81,51.08], [5.8,51.1], [5.85,51.1], [5.82,51.12],
    [5.83,51.13], [5.86,51.15], [5.9,51.17], [5.95,51.17], [5.95,51.18], [5.93,51.19], [5.98,51.2], [5.99,51.23],
    [6.02,51.25], [6.01,51.27], [6.1,51.31], [6.13,51.36], [6.16,51.37], [6.17,51.39], [6.15,51.42], [6.18,51.48],
    [6.18,51.51], [6.15,51.52], [6.13,51.54], [6.11,51.55], [6.05,51.57], [6.03,51.62], [5.98,51.66], [5.99,51.67],
    [5.97,51.68], [5.96,51.71], [5.89,51.73], [5.88,51.75], [5.86,51.76], [5.76,51.76], [5.66,51.8], [5.64,51.82],
    [5.53,51.82], [5.5,51.83], [5.44,51.82], [5.4,51.82], [5.38,51.81], [5.35,51.76], [5.32,51.75], [5.09,51.73],
    [5.06,51.72], [4.88,51.73], [4.83,51.71]
  ],
  [
    [4.19,44.83], [4.17,44.78], [4.15,44.78], [4.07,44.81], [4.01,44.85], [3.94,44.88], [3.91,44.94], [3.92,44.97],
    [3.89,45], [3.93,45.03], [3.93,45.05], [3.91,45.08], [3.9,45.13], [3.93,45.15], [3.93,45.19], [3.96,45.21],
    [4.05,45.22], [4.12,45.27], [4.14,45.32], [4.18,45.35], [4.24,45.42], [4.25,45.55], [4.26,45.57], [4.24,45.6],
    [4.23,45.64], [4.2,45.67], [4.21,45.75], [4.19,45.81], [4.03,45.96], [4.03,46], [4.1,46.07], [4.1,46.14],
    [4.08,46.2], [4.02,46.27], [4.02,46.31], [3.99,46.35], [3.98,46.39], [3.99,46.43], [3.98,46.47], [3.88,46.49],
    [3.83,46.52], [3.81,46.52], [3.74,46.55], [3.74,46.62], [3.66,46.69], [3.61,46.76], [3.47,46.84], [3.35,46.85],
    [3.29,46.89], [3.25,46.94], [3.2,46.98], [3.15,46.99], [3.1,46.97], [3.08,46.99], [3.07,47.05], [3.03,47.09],
    [3.03,47.13], [3.01,47.17], [2.97,47.27], [2.88,47.33], [2.89,47.36], [2.93,47.42], [2.93,47.45], [2.88,47.52],
    [2.8,47.59], [2.75,47.61], [2.74,47.63], [2.46,47.77], [2.35,47.77], [2.33,47.79], [2.29,47.8], [2.29,47.81],
    [2.3,47.82], [2.25,47.84], [2.25,47.86], [2.1,47.88], [2.04,47.86], [2.02,47.89], [1.88,47.91], [1.84,47.88],
    [1.73,47.85], [1.67,47.79], [1.64,47.78], [1.62,47.74], [1.58,47.73], [1.58,47.71], [1.52,47.67], [1.44,47.65],
    [1.31,47.57], [1.24,47.5], [0.91,47.4], [0.71,47.41], [0.55,47.38], [0.49,47.36], [0.44,47.33], [0.41,47.32],
    [0.21,47.24], [0.12,47.24], [0.08,47.22], [0.01,47.25], [-0.07,47.26], [-0.14,47.31], [-0.25,47.36],
    [-0.31,47.41], [-0.38,47.42], [-0.53,47.42], [-0.61,47.41], [-0.64,47.39], [-0.69,47.37], [-0.73,47.37],
    [-0.88,47.4], [-1.16,47.38], [-1.22,47.35], [-1.3,47.34], [-1.46,47.25], [-1.5,47.22], [-1.54,47.22],
    [-1.63,47.2], [-1.73,47.21]
  ],
  [
    [3.26,49.99], [3.21,50.02], [3.2,50.05], [3.24,50.1], [3.24,50.11], [3.18,50.13], [3.19,50.15], [3.27,50.22],
    [3.34,50.29], [3.38,50.32], [3.47,50.32], [3.49,50.33], [3.53,50.39], [3.59,50.44], [3.56,50.46], [3.44,50.51],
    [3.43,50.54], [3.43,50.58], [3.38,50.62], [3.36,50.66], [3.35,50.68], [3.37,50.72], [3.59,50.83], [3.64,50.88],
    [3.68,50.9], [3.68,50.91], [3.66,50.93], [3.66,50.95], [3.68,50.96], [3.73,50.99], [3.76,51.05], [3.78,51.04],
    [3.82,51.01], [3.85,51], [4.02,51.01], [4.08,51.05], [4.11,51.04], [4.15,51.06], [4.18,51.04], [4.19,51.04],
    [4.19,51.1], [4.22,51.12], [4.32,51.13], [4.35,51.2], [4.39,51.22], [4.4,51.23], [4.31,51.27]
  ]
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
  const projection = flat([-8,-8,692,976],[-2.95,42.35,7.70,52.40]);
  const controls = points.map(([id,,,ref,lon,lat])=>({id,lat,lon,at:projection.at(lon,lat)}));
  const fit = fitProjection({kind:"equirectangular",controls,barAtLatitude:50,scale:{distance:100,units:"km"}});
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
  town("dover",[-14,-4],"In half a dozen bounds","III · LXXXIV–LXXXV · lines 14314–14332",
    "Eugenius leads Tristram to the chaise. Half a dozen bounds bring the narrator to Dover. He boards a boat and is under sail in five minutes.");
  town("calais",[12,-2],"A town on paper","III · LXXXVII–LXXXVIII · lines 14380–14431",
    "Tristram admits how little he knows about Calais, then writes up the town like a local official.");
  town("boulogne",[13,1],"A hurried change","III · XC · lines 14515–14526",
    "At Boulogne even a change of horses threatens to cost him his lead on his pursuer. Bystanders try to guess his crime.");
  town("montreuil",[16,5],"The list begins","III · XCII–XCIII · lines 14652–14669",
    "After Janatone at the chaise door, Tristram wants to get to Abbeville before Death can catch him. The first stage to Nampont counts for a post and a half.");
  town("abbeville",[-13,12],"The spinners are asleep",42,
    "Three single posts follow the first stage. By the time Tristram gets here the people he wanted to see at work have gone to bed.");
  town("amiens",[16,-5],"No news of Amiens","III · XCVIII · lines 14799–14805",
    "A short list carries the reader through Ailly au clochers, Hixcourt and Pequignay to Amiens. Tristram has almost nothing to add about the town.");
  town("paris",[-12,21],"Nine at night",43,
    "Three repetitions of the city’s name and the crack of a whip mark arrival. The traveller in black tells us the hour as he describes the postilion’s jacket.");

  // These centres follow the dossier. In the compressed dance the turns
  // come from the sentence, with no independently timed overnight stops.
  const locations = [
    [0,"namur",[17,-6]], [2,"london",[-20,23]], [10,"auxerre",[17,-8]], [11,"lyon",[18,2]],
    [12,"avignon",[15,0]], [13,"lunel",[16,3]], [14,"montpellier",[-12,-8]],
    [15,"pezenas",[-12,2],2], [16,"beziers",[12,11],2], [17,"narbonne",[13,20]],
    [18,"carcassonne",[-16,14]], [19,"castelnaudary",[-12,-5]], [20,"moulins",[-15,-6]],
  ];
  const localRefs = {};
  for (const [index,key,offset,minZoom] of locations) {
    const [name,,,ref,x,y] = S.plate.places[index];
    const at = projection.at(x,y);
    anchors[key] = at;
    settlements[name] = {at,offset,minZoom,kind:"city",major:[2,10,11,12].includes(index)};
    localRefs[name] = [sources.length];
    sources.push(S.plate.sources[ref-1][1]);
  }
  localRefs.Paris = [7];
  const hall="Shandy Hall", room="Parlour", bed="Walter’s room", passage="Gallery", basin="Dressing room";
  const yard="Stable yard", turn="Lane bend", window="Nursery", inn="Village inn", church="Chancel";
  const house="Toby’s house", cabbages="Kitchen garden", hedge="Yew hedge", green="Bowling green";
  const bridge="Drawbridge", boxDoor="Sentry box", guns="Six guns", lane="Holly lane";
  const widow="Mrs Wadman’s", kitchen="Kitchen", sofa="Sofa", gate="Wicker gate", arbour="Arbour", avenue="Avenue";
  // Rooms sit on one plane. The diagram records adjacencies and passages,
  // without implying a survey of the village or an address for Shandy.
  const village = [
    ["hall",hall,808,650,0,24],["walter",bed,749,564,0,-11,2],["gallery",passage,818,564,0,-11,2],
    ["basin",basin,874,564,0,-11,2],["room",room,804,609,0,15],["window",window,864,613,0,16,2],
    ["yard",yard,821,709,-17,-5],["turn",turn,741,772,13,10],["inn",inn,787,854,0,25],
    ["church",church,875,840,0,25],["cottage",house,1003,555,0,20],
    ["garden",cabbages,1000,646,17,3],["hedge",hedge,947,694,-14,18],
    ["green",green,1043,783,0,22],["bridge",bridge,1043,851,0,23],
    ["lane",lane,1035,904,-17,4],["box",boxDoor,1139,732,-18,5],
    ["guns",guns,1113,761,-18,-6,2],["widow",widow,1255,560,0,25],
    ["kitchen",kitchen,1217,610,0,18],["sofa",sofa,1301,610,0,18],
    ["arbour",arbour,1229,730,17,-8],["gate",gate,1178,770,17,8],
    ["avenue",avenue,1295,868,0,24],
  ];
  for (const [key,name,x,y,dx,dy,minZoom] of village) {
    anchors[key]=[x,y];
    settlements[name]={at:anchors[key],offset:[dx,dy],minZoom,major:[hall,house,widow,church,inn].includes(name)};
  }
  const join = connectPlaces(settlements,passages,roads);
  join("Namur","London","Toby returns across Flanders. Tristram gives neither a port nor a crossing place.");
  join("London",widow,"The carriage journey to Yorkshire skips the intervening road. The village has its own scale.");
  join(widow,house,[[1214,520],[1144,512],[1035,521]]);
  join(house,hedge,[[983,587],[983,617],[963,645],[952,670]]);
  join(hedge,guns,[[958,713],[1086,715]]);
  join(boxDoor,guns,[[1121,742]]);
  join(green,cabbages,[[958,731],[939,699],[969,656]]);
  join(lane,green,[[944,892],[932,818],[973,782]]);
  join(green,bridge,[[1030,818],[1031,840]]);
  join(inn,house,[[871,788],[904,714],[905,558],[945,512]]);
  join(inn,church,[[825,884],[866,871]]);
  join(yard,turn,[[786,724],[759,738],[740,756]]);
  join(turn,room,[[744,726],[782,702],[806,651]]);
  join(bed,passage,[[763,578],[806,580]]);
  join(passage,basin,[[829,577],[860,578]]);
  join(window,house,[[890,626],[901,609],[906,535],[946,511]]);
  join(house,hall,[[934,516],[908,540],[899,639],[861,660]]);
  join(arbour,gate,[[1215,751],[1202,765]]);
  join(gate,boxDoor,[[1161,757],[1156,742]]);
  join(house,avenue,[[974,508],[1163,507],[1334,515],[1348,749],[1321,833]]);
  join(avenue,widow,[[1322,823],[1341,748],[1335,663],[1292,645],[1260,623]]);
  join(widow,sofa,[[1270,588],[1286,587]]);
  join(sofa,kitchen,[[1262,590],[1241,590]]);
  join(kitchen,house,"Bridget tells Trim what she knows. The next private conference with Toby comes only after Tristram sums up their separate campaigns.");
  join(hall,room,[[792,643],[788,623]]);
  join("Paris","Auxerre",[[348,365],[380,399]],"highway");
  join("Auxerre","Lyon",[[456,490],[486,527],[499,581]],"highway");
  const course = waterways[4].filter(([,y])=>y<45.75 && y>=43.97).map(([x,y])=>projection.at(x,y));
  passages.push({from:"Lyon",to:"Avignon",via:course,mode:"river"});
  join("Avignon","Lunel","Tristram promises to cross the bridge on a mule. He resumes the named towns in the middle of a dance.");
  const dance = S.plate.places.slice(13,20).map(p=>p[0]);
  for (const [i,name] of dance.entries()) if (i) {
    const before=dance[i-1], a=settlements[before].at, b=settlements[name].at;
    join(before,name,[[round((a[0]+b[0])/2),round((a[1]+b[1])/2)]]);
  }
  join(sofa,"Moulins","At LXXXIII Tristram drops the thread and offers his pen to anyone. The journey belongs to his aside.");
  join("Moulins",widow,"Only after the inn and the direction to turn back does Bridget admit her callers in the delayed chapter.");
  function follow(id,name,tint,note,rows) {
    const stops=pathVisits(S,id,rows.map(([key,place,label,lines,...rest])=>{
      return [key,place,label,shandyLocator(lines),...rest];
    }));
    for (const v of stops) {
      if (localRefs[v.place]) v.refs.push(...localRefs[v.place]);
      if (["London","Namur","Paris","Auxerre","Lyon","Avignon"].includes(v.place)) v.refs.push(9);
    }
    return journey(name,note,stops,tint);
  }
  const paths = [
    follow("recovery","Toby comes home","#395d86","I and IV · Toby wants to explain one spot at Namur. What the sickroom map sets in motion takes Tristram three more collected volumes to tell.",[
      ["ground","Namur","The spot in the trench","2276–2291, 2400–2411","A piece of the parapet wounds Toby in the groin. He can locate the spot relative to a trench and the works of St Roch. The town pin gives the modern centre, leaving the position of his body on the battlefield open."],
      ["room","London","The best room","2293–2307, 2400–2414","Walter takes visitors upstairs to entertain his brother during a long confinement. Retelling the siege only increases the difficulty. Toby wants the environs included on his map so that he can put a pin in exactly the right place."],
      ["bed",widow,"A bed for a night or two","16632–16646","Only in IV does Tristram add a detail to the ride down to Yorkshire. The men have forgotten a bed. Shandy Hall is unfurnished and the inn still unbuilt. Mrs Wadman takes Toby in."],
      ["house",house,"A new bed","16641–16654","With a carpenter and two tailors Trim constructs a bed for his master. The widow’s brief hospitality gives Tristram an opportunity to count Toby among the household goods that have caught her eye."],
    ]),
    follow("slop","Obadiah and the doctor","#9b4936","I · The objection to a journey of sixteen miles in a few minutes dissolves at the first bend. The instruments still have to be fetched.",[
      ["saddle",yard,"A horse sent for Slop","3017–3028, 3035–3044","Tristram anticipates an objection to the time it would take to fetch the doctor. He sets against it the distance already covered in taking Toby from Flanders to England and then into Yorkshire."],
      ["bend",turn,"Sixty yards or less","3053–3056, 3097–3125","The first trip is much shorter than the argument suggests. Obadiah on the great coach horse meets Slop in a narrow dirty lane. The doctor pays for the encounter in mud."],
      ["arrival",room,"A doctor without tools","3133–3144, 3216–3224","The proximity of the house lets Obadiah conduct Slop straight to the parlour door. His bag is still hanging by the bed at home. Each brother promises Obadiah a crown for haste on the second errand."],
    ]),
    follow("broken","Bridget sees the works","#865483","II · Follow the story of the broken Dutch bridge that interrupts a report about an altogether different piece of construction.",[
      ["lane",lane,"A meeting in moonlight","6249–6256","Out to inspect the works, Trim sees Bridget in the lane screened by holly and flowering shrubs. He takes her hand. A visit that appears to promise privacy will become a favourite story of Walter’s."],
      ["entry",green,"A private tour","6254–6263","For Trim the works are the finest sight in the world. His invitation to see them and the destruction of the bridge that same night reach Walter together by way of gossip."],
      ["slip",bridge,"At the lip of the ditch","6274–6289","Trim says he slipped too near the ditch and dragged Bridget with him. Toby breaks into the account to explain how the corporal’s foot caught. As he listens later to news of a bridge in the kitchen he thinks of the replacement."],
    ]),
    follow("name","Susannah outruns Walter","#415e84","II · The attempt to get one name from Walter’s bed to the basin takes place entirely within Shandy Hall. The rooms are separated here for clarity.",[
      ["bed",bed,"The choice","8695–8714","The child is in a fit. Susannah asks whether he should be named after his godfather. Walter weighs the risk of wasting his favourite name on a dying infant, then gives her Trismegistus."],
      ["gallery",passage,"A head start","8713–8723","Walter has already asked if she can carry the name the length of the gallery. The race begins with a slammed door. Susannah is running while Walter feels for his breeches."],
      ["font",basin,"The curate’s own name","8723–8742","All that survives in transit is the first syllable and an attempted repair. The curate supplies Tristram, his own name, as he dips his hand into the basin. Walter arrives too late."],
    ]),
    follow("sash","The cost of two guns","#a34b30","III · Go back from the nursery accident to the demand for artillery. Trim and Toby share responsibility for what happened under the sash.",[
      ["weights",window,"Missing lead","11173–11186, 11219–11229","Susannah lifts a five-year-old to the window seat. The sash falls. Only after her flight does Tristram explain that Trim removed both the lead weights and the pulleys for the campaign."],
      ["refuge",house,"A flight to safety","11185–11196, 11243–11253","The house she chooses for refuge belongs to the man who ordered two more cannon. On hearing her account Trim goes into the parlour to take responsibility for the accident."],
      ["march",hall,"Four in procession","11335–11344","Toby and Yorick lead, Trim follows and Susannah brings up the rear. As they enter the Hall the corporal wishes he had taken a church spout instead."],
    ]),
    follow("fever","The lieutenant and his boy","#676033","III · The landlord, Trim and Toby make successive calls. A journey to join the regiment in Flanders comes to an end at the village inn.",[
      ["sack",house,"The landlord’s empty bottle","12383–12399, 12432–12446","A stranger at the inn wants a little wine. Toby would go in person despite the weather. Trim recalls when his master last wore his cloak, on guard before Namur, and offers to investigate in his place."],
      ["inn",inn,"A room without a servant","12478–12490, 12582–12593","The lieutenant dismissed his hired horses when he found he could not go on. In Trim’s account father and son both kiss the ring that the officer wears around his neck."],
      ["story",house,"Another pipe","12461–12476, 12606–12613","Back with Toby, Trim has to begin his tale twice. At the end comes the boy’s account of the journey from Ireland toward Flanders. Toby’s question shifts the concern from the soldier to his son."],
      ["chair",inn,"A chair at the bedside","12685–12699, 12712–12720","Next morning Toby opens the curtain as if he and the lieutenant were already old friends. An offer of care at home comes too late. Repeated dashes carry the last changes of the pulse."],
      ["grave",church,"Two chief mourners","12724–12736","Toby holds the son’s hand on the way to the grave. The governor supplies military honours and Yorick buries the officer in his chancel. The story of the boy’s future is deferred again."],
    ]),
    follow("siege","A town made to scale","#476d38","III · Follow the enlargement of a plan and the reports that move a distant siege into Toby’s vegetable beds.",[
      ["plan",green,"Thread and pegs","13317–13330","Toby scales each town to the green, then carries the lines to the turf with thread and pegs. He uses a profile for the heights and slopes. Trim does the digging while Toby talks of earlier battles."],
      ["rows",cabbages,"Outside the plan","13332–13350","An objection interrupts the first parallel. With all the ground taken by the town, where can it go? Between the cabbages and cauliflowers, Tristram explains, along with the second parallel."],
      ["work",green,"The post arrives","13354–13379","A newspaper supplies the allies’ progress. Toby keeps rereading the paragraph to Trim at work with his spade lest the resulting breach be an inch too wide or narrow."],
    ]),
    follow("artillery","Toby late for the attack","#8c5421","III · A delay in dressing gives Trim enough time to set up the guns and begin the attack alone. Look for two groups of three at the corner.",[
      ["wig",house,"A late start","13542–13567","The old campaign wig is ready on the trunk. Toby dresses before he shaves and has to take off his sword and wig again. By the time he sets out he is half an hour late."],
      ["corner",hedge,"A glimpse around the yew","13571–13580","At the turn from the kitchen garden he can already see Trim in action. Tristram asks for a pause to describe the guns. Almost the whole advance now takes place in the reader’s imagination."],
      ["pipes",guns,"An interval for charging","13662–13681","Trim kneels with his back to the little door. There are three guns to either side of a gap. One pipe is ivory, the other ebony tipped in silver. The tubes let him manage a battery in either hand."],
      ["shelter",boxDoor,"A third reach","13693–13709","Twice Toby hands back the ivory pipe. The third time he brings it to his lips, looks over the hedge and retreats with it into the shelter. Tristram calls after him in alarm."],
    ]),
    follow("south","A chaise becomes a boat","#285f8a","III–IV · Separate the rapid account of the chaise journey from a remembered family trip and the present task of writing beside the Garonne.",[
      ["lists","Paris","A change of pace","14940–14956, 15038–15049","Counting the streets of Paris threatens to delay the traveller who hurried through Chantilly. Now the narrator urges a dash to the Garonne. The next volume keeps interrupting that programme."],
      ["two","Auxerre","Two different visits","15467–15483, 15514–15532, 15563–15586, 15590–15604","The chaise has already passed Auxerre when Tristram recalls an earlier family walk. At Saint Germain, Toby expects a soldier where a monk lies buried. Walter finds evidence for his theory of names and decides to stay another day."],
      ["cart","Lyon","What the cart carries","15614–15625, 16183–16189","Tristram enters on foot behind his wrecked chaise and baggage. He calculates the saving if he takes water. It takes several chapters and a fruitless search for the lovers’ tomb to get him aboard the boat."],
      ["river","Avignon","The missing voyage","16183–16203","The Rhône and Saône meet within a hundred yards of setting out, according to Tristram. He skips the rest because he has already described it. At Avignon he promises a bridge crossing on a mule with François on horseback."],
    ]),
    follow("dance","The change of partners","#9a4635","IV · In XXIII Tristram dawdles on a mule. XXIV carries him past seven names in one dance. The connecting strokes give the order of the names only.",[
      ["mule","Avignon","At the inn door","16205–16235","Trying to deal with an uncomfortable boot, Tristram puts his bridle into the hand of a marquis. Once on his way the prospect of slow travel between Rhône and Garonne delights the man who fled Death."],
      ["round","Lunel","From Nannette to a town","16354–16382","Nannette hands him a string to tie her hair. A pipe and drum set them dancing. As the narrative exchanges partners and tunes for a string of place names, Lunel gives the first point of departure."],
      ["pair","Montpellier","The first pair","16380–16382","Montpellier completes the first movement from one named town to another. The previous wish to spend the rest of his life dancing with one woman has already given way to perpetual change."],
      ["turn","Pezenas","The line breaks","16382–16383","The next name, printed Pesçnas in this text, sits on the break between two lines. The lettering here follows the modern town name. No fresh partner is named."],
      ["comma","Beziers","A comma does the work","16382–16383","Beziers follows across the break, linked to the preceding town by a comma. A new burst of the dancing verb then carries Tristram west through the next group."],
      ["coast","Narbonne","One verb for three towns","16383–16384","Narbonne opens the final group. Unlike the itemised stages from Montreuil, this run through three names gives neither changes of horses nor a count of posts."],
      ["inland","Carcassonne","Inland again","16383–16384","Carcasson in the printed sequence falls between Narbonne and the last name, which is itself broken over two lines. The three are all governed by the same motion through them."],
      ["end","Castelnaudary","Black lines again","16383–16389","The two parts of Castle Naudairy make one place. The dance carries Tristram on to a pavilion where he takes out ruled paper for Toby’s love story. The town pin makes no claim to locate that pavilion."],
    ]),
    follow("eye","Mrs Wadman through the hedge","#78477b","IV · An opening between two gardens brings the widow right up to Toby’s bench. Tristram tells us how the way was made long before she takes it.",[
      ["look",arbour,"Listening to councils of war","16880–16895","The gardens run alongside each other. An arbour on Mrs Wadman’s side is planted in Toby’s hedge. From there she can see his movements and hear the councils held on the green."],
      ["pass",gate,"Permission through Bridget","16889–16895, 17704–17715","Through Bridget, Trim has permission to make a little gate to extend the widow’s walks. She slips through just as the equipment is being cleared away from the site of the model Dunkirk."],
      ["bench",boxDoor,"Something in her eye","17738–17747","A handkerchief to her left eye, Mrs Wadman asks the captain to look for a mote. She moves close enough on the bench for him to look without so much as standing up."],
    ]),
    follow("visitor","A journey inside two blanks","#9d5441","IV · The turn back at the end of the avenue precedes another turn, this time in the order of the chapters. Moulins belongs solely to Tristram’s interruption.",[
      ["dress",house,"Dressed for the approach","18484–18504, 18548–18557","Toby sets out in red plush and Trim in the lieutenant’s coat. The flourish of the corporal’s stick briefly directs Toby’s eyes back toward the cottage and green. Tristram counts it as an argument for remaining free."],
      ["wrong",avenue,"A wrong turn","19063–19075","Only at the bottom of the avenue do they remember they have come the wrong way. Reversing direction is easy. On the steps, with the knocker raised, the chance of one more conference slips away.","turn"],
      ["door",widow,"The gap at the door","19076–19120","Bridget waits at the latch. After a detour into the narrator’s expenses we reach two empty headings. LXXIX finds the visit in progress without letting the reader see Toby enter.","s4-077"],
      ["order",sofa,"Up to give an order","19127–19160","The offer to show the place already hangs in the air. Toby gets up from the sofa, speaks to Trim in the passage and sits back down. Whatever Trim has been sent to fetch was in the garret this morning.","order"],
      ["pipe","Moulins","The postilion leans aside","19345–19365, 19414–19420","Tristram hears Maria before seeing her. His driver leans aside. A further air on her pipe sends him back to the carriage. The inn at Moulins occupies a line by itself. The pin refers to the inn’s town, leaving the roadside encounter unlocated.","s4-083"],
      ["open",widow,"The delayed entrance","19451–19457","The direction to turn back comes at the end of LXXXIV. Only then does the replacement LXXVII admit the visitors. Bridget opens the door almost as the knock falls.","s4-085"],
      ["declare",sofa,"A declaration and a map","19459–19472, 19610–19632","Toby declares his love while sitting down. After both restored chapters Mrs Wadman finally asks where he suffered the wound. The map of Namur turns her question into a measurement from a gate.","namur"],
      ["kitchen",kitchen,"The map goes downstairs","19645–19664, 19713–19719","The entire action of LXXXVI is the transfer of the map. Downstairs Trim moves from geography to gesture. After pressing Bridget for the source of her suspicion he hears her account.","gesture"],
      ["ink",house,"Humanity at the head","19749–19779, 19796–19815","Toby begins his list of Mrs Wadman’s virtues with her concern about his injury. Trim contrasts the neglect of his own knee. After the whispered explanation Toby puts down his pipe.","knee"],
      ["walk",hall,"News ahead of them","19819–19854","As master and servant walk to Walter’s, the narrator supplies an earlier journey of the secret through the household. Walter has just heard it himself. Toby enters while Yorick is trying to restrain his brother.","servants"],
      ["end",room,"Another interruption","19879–19910, 19937–19940","Toby and Yorick are both ready to object when Obadiah breaks in. The missing calf makes the parish bull the last subject of debate. Mrs Shandy’s question about the story gives Yorick the closing joke.","obadiah"],
    ]),
  ];
  // Two scales of reconstruction. Only the road panel at left is projected.
  const {legs,posts}=shandy.plates.find(p=>p.id==="two-journeys");
  const total=posts.reduce((a,b)=>a+b,0), left=758, right=1296, y=188;
  const at=i=>left+(right-left)*posts.slice(0,i).reduce((a,b)=>a+b,0)/total;
  const titles = {
    "Channel":[168,215,-16,17,"sea"],"Seine":[218,322,19,16,"sea"],
    "Loire":[380,493,58,16,"sea"],"Rhône":[538,718,74,17,"sea"],
    "Garonne":[170,728,25,18,"sea"],
    "Writing by the river":[218,631,0,18,"chamber"],"IV · IX · Lines 15599–15604":[218,654,0,14,"chamber"],
    "A market walk":[589,439,0,17,"warning"],"with Walter and Toby":[589,461,0,15,"chamber"],
    "A broken chaise":[589,508,0,17,"warning"],"on the way to Lyon":[589,530,0,15,"chamber"],
    "After Maria plays":[374,593,0,15,"chamber"],"A dance across the south":[517,917,0,17,"warning"],
    "Four stages in four lines":[1030,122,0,23,"polity"],
    "1½ posts":[(left+at(1))/2,222,0,16,"chamber"],
    "Three stages of one post each":[(at(1)+right)/2,222,0,16,"chamber"],
    "4½ posts":[1190,294,0,23,"warning"],"The carders are in bed":[1190,329,0,18,"chamber"],
    "III · XCIII · Lines 14666–14669":[1190,363,0,16,"chamber"],
    "The post-chaise · III, XCI":[878,408,0,15,"chamber"],
    "The siege next door":[1033,466,0,22,"polity"],
    "Village and gardens · positions estimated":[1033,492,0,16,"chamber"],
  };
  legs.forEach((name,i)=>titles[name[0].toUpperCase()+name.slice(1)] = [at(i),160,0,16,"chamber"]);
  const brick="#b56b4d", tile="#87472f", paper="#fff0d0", soil="#a78c57", leaf="#728448";
  const cottage=(x,y,width,height)=>group(
    shape(box(x,y,width,height),"masonry",paper),
    shape([[x-3,y],[x+16,y-17],[x+width-16,y-17],[x+width+3,y]],"roof",brick),
    shape(box(x+width-23,y-24,11,17),"masonry",tile),
    shape(box(x+width/2-7,y+height-16,14,16),"roof",tile));
  const cannon=(x,y)=>group(
    shape(box(x-2,y-9,5,20),"metal","#554635"),shape(box(x-6,y+3,13,5),"metal",soil),
    line([[x-7,y+1],[x-7,y+10]],2.2),line([[x+7,y+1],[x+7,y+10]],2.2));
  const works=[[967,786],[989,764],[988,742],[1011,747],[1043,730],[1072,747],[1090,746],
    [1089,772],[1120,788],[1101,812],[1104,834],[1077,828],[1043,850],[1017,827],[982,835],[983,809]];
  const scene=group(
    shape(box(divider-10,0,1410-divider,960),"masonry","#f8edcf"),
    place(buckle(),211,1,{scale:.8}),
    posts.map((v,i)=>shape(box(at(i),y-8,at(i+1)-at(i),16),"interior",i%2?"#ac4633":"#ddba72",i%2?"diagonal":"horizontal")),
    times(2*total-1,i=>left+(right-left)*(i+1)/(2*total)).filter(x=>!legs.some((_,i)=>at(i)===x)).map(x=>line([[x,y+1],[x,y+10]],1.5)),
    legs.map((_,i)=>group(line([[at(i),y-13],[at(i),y+13]],1.7),shape(ring(at(i),y,4.5),"metal","#fff3d1"))),
    carriage(829,379,{scale:4,horses:1,tint:"#8b3e29"}),
    [[-8.5,6.2],[11.5,5]].map(([cx,r])=>line(arc(829+4*cx,379-4*r,4*r,4*r,0,360,32),2.5)),
    [0,4].map(d=>line([[901,300+d],[947,318+d],[1002,304+d]],1.5)),
    line([[715,382],[1045,382]],1.5),line([[716,424],[1357,424]],1.5),
    // Neighbouring gardens share a hedge and a gate. A second hedge
    // separates the vegetable beds from the green.
    shape(box(924,601,249,286),"interior","#ded9a4"),
    shape(box(1184,652,122,183),"interior","#ded9a4"),
    shape(box(958,617,195,58),"foundation","#c8b176","horizontal"),
    [622,667].map(row=>times(10,i=>shape(ring(965+20*i,row,6,4),"interior",leaf))),
    [600,787].map((h,i)=>shape(box(1174,h,8,i?101:168),"foundation",leaf,"diagonal")),
    shape(box(965,688,211,10),"foundation",leaf,"diagonal"),
    shape(box(918,699,8,188),"foundation",leaf,"diagonal"),
    [920,1059].map(x=>shape(box(x,882,116,7),"foundation",leaf,"diagonal")),
    shape(works,"foundation",soil,"diagonal"),
    shape(works.map(([x,y])=>[1043+(x-1043)*.78,790+(y-790)*.78]),"interior","#e7dda1"),
    shape(box(1034,839,18,27),"masonry",paper,"horizontal"),
    cottage(720,547,171,110),cottage(941,548,124,50),cottage(1195,548,126,89),
    line([[727,583],[885,583]],1.1),line([[838,584],[838,650]],1.1),
    line([[1257,590],[1257,631]],1.1),
    shape(box(1206,707,43,41),"foundation",leaf,"diagonal"),
    shape(box(1212,712,31,30),"interior","#cfcd8b"),
    line([[1178,766],[1164,782],[1159,778],[1178,764]],1.2),
    shape(box(1122,721,34,22),"masonry",paper),
    shape([[1118,722],[1139,704],[1160,722]],"roof",tile),
    [0,1,2,4,5,6].map(i=>cannon(1103+11*i,755)),
    // A lane to the inn and church, a separate avenue for the approach.
    line([[817,671],[819,710],[744,746],[722,789],[739,850],[790,858],[879,840]],1.6),
    [1331,1343].map(x=>line([[x,665],[x+8,729],[x,821],[x-41,880]],1.4)),
    line([[741,693],[896,691],[909,526],[1068,517],[1210,520],[1328,516]],1.3),
    line([[959,910],[1133,910]],1.2));
  const note="Read the crossing and the French road at left. The four lengths at right give French posts, each short notch half a post. Below, a small gate connects the widow’s garden to Toby’s siege. In IV he takes his map back into her house. GeoNames supplies modern centres under CC BY 4.0. Natural Earth supplies the shore and rivers. North and the distance scale apply only at left.";
  return {name:"A race with Death",note,anchors,sources,scene,land:{coast,rivers,roads},places:{settlements,titles},passages,
    geography:{chart:"land",climate:"none",panels:{x:[divider]},cartouche:[187,394],compass:[103,818],
      scale:{...fit.scale,label:"100 km at 50° N · left",width:round(fit.scale.width)}},
    limits:"Gutenberg 1079, collected I–IV. The connecting strokes give sequences of calls, with the Rhône following a modern channel. The precise roads, sea track and appearance of the chaise are conjectural. The four intervals in III, XCIII give neither hours nor modern distances. The family walk at Auxerre belongs to an earlier journey. The Garonne caption leaves the writing desk unlocated. At right the fortifications, room layout and distances are schematic. The three houses, inn and church appear together across different years.",
    routes:[journey("Tristram","III · LXXXIV to C. First the crossing, then the rush south by post. Tristram gives an hour of arrival at Paris but no elapsed time for this whole trip.",visits,"#a33c2d"),...paths]};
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
    [[376,475],[392,465],[406,471],[416,465]],
    [[360,508],[381,498],[399,495],[419,501],[440,493]],
    [[633,466],[655,461],[673,466],[689,460],[711,469]],
  ];
  const passages = [], roads = [];
  function road(from,to,a,b,via) {
    passages.push({from,to,via,mode:"land"});
    roads.push({kind:"highway",points:[a,...via,b]});
  }
  road("West Egg","East Egg",west,east,[[895,435],[982,529],[1090,526],[1189,451]]);
  road("East Egg","Wilson’s garage",east,pump,[[1189,451],[1090,526],[982,529],[825,493]]);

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
  const names = {
    yard:"Nick’s lawn", home:"Cottage", lawn:"Garden", steps:"Mansion", drive:"Ditch", pool:"Pool", beach:"Beach",
    motor:"Motor house", road:"Postern", station:"Rail stop", port:"Port Roosevelt", gad:"Gad’s Hill",
    coffee:"Café", crash:"Roadside", porch:"Porch", watch:"Shrubbery", kitchen:"Pantry window",
    fifth:"Fifth Avenue", park:"Central Park", flat:"158th Street", penn:"Penn Station", grave:"Cemetery",
  };
  const sites = {
    yard:[825,205,-15,4], home:[847,188,-14,6], lawn:[904,216,16,5], steps:[923,251,14,4],
    drive:[949,361,10,14], pool:[809,246,-14,4], beach:[933,181,-16,-5],
    motor:[816,312,-11,21], road:[922,316,14,-3],
    station:[522,489,0,49], port:[843,497,0,35], gad:[1005,526,-5,-17],
    coffee:[589,559,0,26], crash:[608,515,-14,5], porch:[1171,245,0,-16],
    watch:[1248,364,15,4], kitchen:[1234,202,0,-18],
    fifth:[75,463,-4,25], park:[76,405,0,-18], flat:[58,243,14,11], penn:[66,618,17,2], grave:[1240,479,17,3],
  };
  for (const [key,[x,y,dx,dy]] of Object.entries(sites)) {
    anchors[key] = [x,y];
    settlements[names[key]] = {at:anchors[key],offset:[dx,dy],
      ...(["yard","road","motor","drive","station","coffee","crash"].includes(key)?{minZoom:1.8}:{})};
  }
  const {home,lawn,steps,drive,pool,beach,motor:garage,road:gate,station,port,gad,coffee,crash,porch,watch,kitchen,fifth,park,flat,penn,grave}=names;
  const join = connectPlaces(settlements,passages,roads);
  join(home,names.yard,[[834,193]],"lane");

  join(station,"Wilson’s garage",[[534,505],[558,513],[609,515]],"road");
  join("Wilson’s garage","New York",[[580,486],[502,496],[446,502],[356,491],[265,484],[193,499]]);
  join("New York",fifth,[[98,530],[84,500],[84,477]],"street");
  join(fifth,park,[[91,449],[86,433]],"street");
  join(park,flat,[[51,392],[29,351],[29,284],[41,251]]);
  join(flat,penn,"Two cuts separate the elevator, Mr McKee’s room and the station. Nick supplies no street directions.");
  join(home,lawn,[[862,201],[884,217]],"lane");
  join(lawn,steps,[[912,228],[910,239]],"lane");
  join(steps,drive,[[939,269],[938,294],[925,322],[929,345]],"lane");
  join(drive,lawn,[[918,352],[893,318],[891,259]]);
  join("New York","Plaza Hotel",[[148,532],[162,476],[155,452]],"street");
  join("Plaza Hotel",park,[[133,405],[108,400]],"street");
  join(names.yard,gate,[[820,211],[805,269],[840,300],[889,314]],"lane");
  join(gate,lawn,[[900,305],[887,258],[895,238]],"lane");
  join("West Egg",port,[[895,435],[876,466]]);
  join(port,"Wilson’s garage",[[821,492],[776,503],[743,511]]);
  join(port,gad,[[889,497],[950,531],[974,532]],"road");
  join(gad,"West Egg","The interval disappears from view. Tom’s October admission cannot supply an hour or an itinerary.");
  join("West Egg",pool,"Wilson asks directions in the village. The next certain location is his body on the grounds.");

  join("Plaza Hotel",crash,[[162,491],[223,561],[338,584],[422,579],[541,513]]);
  join(crash,garage,[[679,520],[727,513],[815,448],[829,385],[819,340]]);
  join(garage,watch,"Gatsby tells Nick where he left the car. In IX Nick can only guess which taxi took them across.");
  join(watch,porch,[[1227,353],[1185,328],[1163,278]],"lane");
  join(porch,kitchen,[[1176,220],[1197,211]],"lane");
  join(coffee,"Wilson’s garage",[[607,552],[628,533]],"lane");
  join(coffee,crash,[[583,543],[593,526]]);
  join(crash,"Wilson’s garage",[[630,515],[646,516]]);
  join(lawn,station,[[893,314],[895,435],[826,464],[764,473],[724,479],[657,489],[542,486]]);
  join(station,"New York",[[446,502],[356,491],[265,484],[193,499]]);
  join("New York","West Egg",[[193,499],[265,484],[356,491],[446,502],[522,489],[657,489],[724,479],[764,473],[826,464],[895,435]]);
  join("West Egg",steps,[[898,281],[917,269]],"lane");
  join(steps,pool,[[894,268],[852,266],[826,258]],"lane");
  join(steps,garage,[[909,273],[870,298],[844,302]],"lane");
  join(garage,pool,[[802,290],[802,256]],"lane");
  join(steps,grave,"Nick describes the procession at the gate. The cemetery’s position is conjectural.");
  join(steps,beach,[[943,233],[954,201]],"lane");
  join(kitchen,watch,[[1266,233],[1285,277],[1276,325]]);
  join(home,steps,[[880,208],[910,239]]);
  visit.push({id:"dinner/back",place:"West Egg",label:"The grass roller",...scott("I · lines 744–777",
    "Nick comes back from the bright porch across the bay. A cat turns his head just in time for him to see his neighbour reach toward a single point of light. Only later does the light acquire an owner.")});
  july.splice(1,0,{id:"july/ships",place:port,label:"Red belts on the ships",...scott("IV · lines 2289–2300",
    "Still wondering why Gatsby wants him to talk to Jordan, Nick catches sight of oceangoing ships. The saloons and then the valley come next. Wilson walks the other way in VIII.")});
  july.push(...pathVisits(G,"july",[
    ["jordan","Plaza Hotel","An earlier afternoon at the Plaza","IV · lines 2540–2560",
      "Gatsby vanishes after a brief introduction to Tom. Later that afternoon Jordan starts her story in the tea garden. She puts an officer beside Daisy in a white car, years before the two parties meet here later that summer."],
    ["park",park,"The request in a victoria","IV · lines 2670–2726",
      "By the time Jordan has connected the name she heard at dinner with the officer in Louisville the carriage is in the park. Now she can ask Nick to invite Daisy to his cottage."],
  ]));
  const trail = (id,name,tint,note,rows)=>journey(name,note,pathVisits(G,id,rows),tint);
  const walks = [
    trail("sunday","Myrtle’s Sunday","#734654","II · Start with Tom and Nick at the railway fence. Myrtle joins them in another carriage. The last cuts belong to Nick alone.",[
      ["halt",station,"An enforced stop","II · lines 805–827","A train can wait half an hour if a barge needs the channel. This afternoon the ordinary halt is long enough for Tom to take Nick by the arm and make him scramble over the fence."],
      ["chairs","Wilson’s garage","A private instruction","II · lines 827–836, 871–889","The repair shop is one of three premises in a block of yellow brick. Wilson has barely time to fetch two chairs before Tom has arranged to see his wife at the newsstand."],
      ["arrival","New York","Another railway car","II · lines 898–922, 934–959","Myrtle sits apart in case the neighbours see them. On the platform Tom helps her down. She buys magazines and scent, chooses a taxi and has it reverse for the man with the puppies."],
      ["cab",fifth,"Nick tries to leave","II · lines 962–975","The avenue suggests a pastoral scene to Nick, who promptly tries to get out of the cab. Tom insists he would offend Myrtle. She offers her sister Catherine as another reason to come."],
      ["across",park,"The cab cuts back","II · lines 976–980","A few words carry the cab back across the park and into the West Hundreds. Nick gives us the turn in the drive but leaves the precise crossing open."],
      ["flat",flat,"The top floor","II · lines 977–988, 1281–1300","Myrtle arrives with the dog and calls in company. By midnight a quarrel over Daisy’s name ends with Tom breaking Myrtle’s nose. Her magazine reappears in her hands as Nick follows McKee out."],
      ["dawn",penn,"Waiting for four","II · lines 1300–1324","An invitation in the elevator, a portfolio beside a bed and finally the morning paper. Nick leaves the connections unstated. At the end of the chapter he is still waiting for the train."],
    ]),
    trail("invited","Nick’s first invitation","#295e70","III · Jordan helps Nick look for his host. The man they meet among the books reappears by the wreck and, much later, at the cemetery.",[
      ["card",home,"A chauffeur crosses over","III · lines 1388–1406","Others simply arrive by car. Nick makes a point of his written invitation, delivered that morning and signed with a flourish. As yet he cannot pick out the man who sent it."],
      ["arrival",lawn,"An uneasy arrival","III · lines 1406–1435","In white flannels, just after seven, Nick recognises commuters but has little success asking for Gatsby. Interest in money seems more legible to him than his host’s arrangements."],
      ["books",steps,"A search through the house",[21,22],"Jordan and Nick reach the library after trying the bar, steps and veranda. A visitor in thick glasses demonstrates that the books are real. The uncut pages set a limit to his discovery."],
      ["host",lawn,"A stranger at the table",["III · lines 1591–1610",23],"Laughter and dancing have reached the garden by midnight. Nick confides his failure to find his host to a man sharing the table. The stranger turns out to be Gatsby."],
      ["exit",steps,"Jordan comes out","III · lines 1804–1848","Nick waits for his hat. Jordan emerges with Gatsby from the library, mentions an extraordinary confidence and refuses to repeat it. Only in IV do we hear what Gatsby wants."],
      ["crash",drive,"A detached wheel",[24,25],"At the ditch the bespectacled man disclaims the driving. The second man emerges very slowly. The wreck involves a coupé, but the novel supplies no connection to the one Daisy takes into town in VII.","coupe"],
      ["back",lawn,"One figure left","III · lines 1930–1942","Nick abandons the horns and crosses the lawn toward home. Looking back he can separate one figure on the porch from the bright garden. Gatsby’s hand is still raised in farewell."],
    ]),
    trail("tour","Daisy at tea","#378076","V · The weather gives the tour its limits. Gatsby takes the long way to his front door, then the rain prevents the promised walk outside.",[
      ["tea",home,"A guest comes back","V · lines 2913–2959, 2970–2999","Daisy’s chauffeur gets an hour off. When she comes in, Gatsby has slipped out. He knocks and enters again as a visitor. A few minutes later his head tips Nick’s clock off balance."],
      ["sun",names.yard,"An invitation next door","V · lines 3091–3128","Gatsby and Nick wait on the grass at Nick’s while Daisy washes her face. Across the lawn the whole front catches the sun. Gatsby’s account of earning the purchase money brings up the question of his inheritance."],
      ["gate",gate,"A detour to the road","V · lines 3135–3142","The three could take the short way by the Sound. Instead they go down to the road and come in by the great gate. It gives Daisy the full view of the house against the sky."],
      ["flowers",lawn,"The approach through flowers","V · lines 3135–3143","Jonquils, hawthorn and plum blossom mark the approach. The sound of birds where the crowds used to be gives Nick his first impression of the house emptied for its guests."],
      ["shirts",steps,"The window replaces the walk","V · lines 3144–3158, 3183–3220","After the library and bedrooms come the shirts and Daisy’s tears. The rain stops the tour short of the pool and plane. Gatsby names her light though they cannot see the house through the mist."],
    ]),
    trail("saturday","The Buchanans at the party","#825930","VI · The Saturday after the riders’ visit, Daisy finally comes to a party. Watch where she goes with Gatsby and where Nick keeps watch.",[
      ["company",lawn,"A different audience","VI · lines 3588–3639","Tom accompanies his wife at twilight. Gatsby points out a film star and identifies Tom as a polo player. The company resembles the earlier crowds. Nick feels the atmosphere change."],
      ["steps",home,"A private half hour","VI · lines 3651–3655","After the foxtrot the pair withdraw to Nick’s steps. Daisy asks him to watch from the garden. Their brief refuge is the house where he first brought them together."],
      ["supper",lawn,"Different tables","VI · lines 3657–3674","At supper Tom wants to go elsewhere to hear a man’s jokes. Daisy offers him her pencil. The two have found different ways of leaving the party while remaining on the grounds."],
      ["car",drive,"A limousine comes up","VI · lines 3728–3743, 3764–3779","On the gravel Tom guesses that the host is a bootlegger. Daisy says he built up drugstores. The car finally arrives while music is still coming from the steps."],
      ["wait",lawn,"After the swimmers return","VI · lines 3789–3829","Nick waits among the last signs of the party. Gatsby cares little about the dance itself. He wants Daisy to erase the interval since Louisville by telling Tom she never loved him."],
    ]),
    trail("ahead","Daisy and Gatsby","#aa7b22","VII · Follow the pair in the blue coupé, then the touring car. Nick watches the first leg from the other car. For the crash he has to rely on Gatsby.",[
      ["choice","East Egg","Daisy chooses the coupé",53,"Tom proposes the exchange. Daisy tells him to take Nick and Jordan, leaving the other car for her and Gatsby. Nothing in her choice settles which of the pair drives it.","daisy-out"],
      ["wave","Wilson’s garage","Past the pump",55,"While the others stop for fuel, the coupé flashes past with a hand waving. The passing pair cannot be given Nick’s view up into Myrtle’s window."],
      ["blue","Astoria","An identification",57,"The coupé comes back into sight as Tom gains on it. Nick now calls it blue. The glimpse tells us which vehicle is ahead.","daisy-out"],
      ["hotel","Plaza Hotel","After the failed denial",[61,62],"Daisy cannot deny having loved Tom. By the time he sends her home with Gatsby, Tom is confident enough to insist on their taking Gatsby’s own car.","daisy-home"],
      ["impact",crash,"Two hands and a wheel",69,"Gatsby tells Nick that Daisy swerved twice and his own hand reached the wheel just as the car struck Myrtle. He describes the brake and taking over as separate, later acts.","daisy"],
      ["hide",garage,"The side road","VII · lines 5121–5126, 5150–5152","Gatsby says he drove on and left the car in his own garage in West Egg. He hopes they escaped notice. Neither his words nor the bend drawn here identifies the side road."],
      ["watch",watch,"A signal to watch for",["VII · lines 5092–5117",70,"IX · lines 6382–6388"],"Nick meets Gatsby among the bushes outside Daisy’s house. The agreed signal for trouble is a change of light. Even at the end Nick is still guessing about the taxi ride back across the bay."],
    ]),
    trail("neighbour","Michaelis next door","#865375","VII–VIII · A neighbour sees Wilson ill, returns to his own door and comes back to help. Keep the man reporting a yellow car separate.",[
      ["visit","Wilson’s garage","After five",64,"Michaelis finds Wilson shaking in the office. A noise upstairs draws the admission that Myrtle is locked in and that Wilson means to move away. This precedes the accident."],
      ["customers",coffee,"The excuse to leave","VII · lines 4854–4869","Workmen bound for food give Michaelis a chance to get away. He forgets to return. It is from his own doorway a little after seven that he hears Myrtle downstairs."],
      ["dash",crash,"Myrtle runs out","VII · lines 4865–4886","The car vanishes around the bend. Michaelis is unsure of its colour. The driver of an oncoming car stops farther along and hurries back. A separate motorist later reports yellow.","michaelis"],
      ["night","Wilson’s garage","Keeping Wilson company","VIII · lines 5543–5568, 5677–5697","After midnight the company dwindles. At dawn Michaelis follows Wilson’s gaze and identifies the eyes across the waste as an advertisement. Help arrives about six. When he returns after sleeping, Wilson is gone."],
    ]),
    trail("window","Nick on the drive","#4a7053","VII · At East Egg the scene narrows to a window. The view belongs to Nick. He has heard a plan for a signal and sees something else.",[
      ["home",porch,"The offer of supper","VII · lines 5052–5090","Tom stops beside the porch, concludes from the lights that Daisy is home and proposes food in the kitchen. Nick refuses even when Jordan urges him to come inside."],
      ["lawn",watch,"The wait outside",["VII · lines 5092–5117",70],"On the way to the gate Nick finds Gatsby waiting to see whether Tom hurts Daisy. Gatsby has to ask Nick if Myrtle died. He has been told to watch for a signal."],
      ["veranda",porch,"The dinner porch","VII · lines 5173–5181","Nick retraces the edge of the lawn. The drawing room is empty. He recognises the porch of that June dinner on his way toward the smaller patch of light."],
      ["blind",kitchen,"Light at the sill",71,"A gap beneath the blind gives Nick a view of two bottles, cold chicken and Tom’s hand on Daisy’s. The appearance of a shared plan is his reading. He supplies no words from the conversation.","window"],
      ["leave",watch,"No news for Gatsby",72,"Nick goes back to the man still outside and tries to persuade him to leave. Gatsby intends to stay until Daisy goes to bed. Nick ends the chapter by walking away.","pantry"],
    ]),
    trail("wilson","George Wilson on foot","#97442d","VIII–IX · The reported trail runs out at noon. West Egg comes back into view at half past two. In October Tom tells Nick about the visitor at his door.",[
      ["gone","Wilson’s garage","No departure time","VIII · lines 5692–5699","Michaelis goes home exhausted after another man arrives. When he wakes four hours later and comes back, Wilson has gone. The absence was discovered after the fact."],
      ["port",port,"Past the ships","VIII · lines 5699–5705","Nick says the walk was traced as far as Port Roosevelt and on toward Gad’s Hill. He mentions reports from boys and passing drivers without giving each sighting a time or address."],
      ["lunch",gad,"The uneaten sandwich",80,"It is noon when Wilson buys lunch. Nick gives him three missing hours but only 150 minutes separate this stop from the next report. No repairman comes forward to support the police theory of a search."],
      ["ask","West Egg","He has a name",[80,94],"By half past two Wilson can ask for Gatsby’s house. In October Tom will tell Nick he named the owner of the car. His account gives neither a time for Wilson’s visit nor a route for the walk.","gatsby"],
      ["grass",pool,"Off to one side",82,"The gardener sees Wilson’s body on the grass only after the others start back with Gatsby. The chauffeur heard shots. The approach and the shooting itself stay outside the scene."],
    ]),
    trail("day","Nick’s last commute to Gatsby","#3c657b","VIII · A missed train, a timetable and a drive back from the station bracket the last working day Nick describes in detail.",[
      ["taxi",home,"A taxi toward dawn","VIII · lines 5215–5224","Nick gets up when he hears a car on the neighbouring drive. What he wants to tell Gatsby seems so urgent that he crosses the lawn without waiting for daylight."],
      ["smoke",steps,"Two stale cigarettes",["VIII · lines 5222–5247",74],"Gatsby reports the last movement at Daisy’s window. They search the dark rooms for cigarettes. Nick proposes flight, then dates Gatsby’s account of Dan Cody to this night."],
      ["goodbye",lawn,"Only one compliment","VIII · lines 5431–5474","Nick misses two trains before leaving. At the hedge he turns and shouts a comparison in Gatsby’s favour. The pink suit against the steps recalls the host sending away the guests."],
      ["train",station,"Changing sides","VIII · lines 5526–5533","On the morning train Nick deliberately crosses the carriage as he passes the heaps. He imagines the crowd he avoids looking at. The narrative now takes us back there."],
      ["office","New York","A pencilled train","VIII · lines 5478–5488, 5513–5522","A strained call from Jordan wakes Nick in his office. He cannot get through to Gatsby. At noon he circles the three-fifty in his timetable. We never see him board that particular train."],
      ["station","West Egg","The drive back","VIII · lines 5742–5745","Nick picks up his own journey at the station on his way back to Gatsby. The direct drive tells us where he goes. It cannot time the shots heard by the chauffeur."],
      ["alarm",steps,"Up the steps","VIII · lines 5742–5748","The chauffeur thought little of the sounds at first. According to Nick his own haste on the front steps gives the alarm. The butler, gardener and chauffeur join him."],
      ["water",pool,"The turning mattress",82,"The water moves toward the drain. Leaves push the floating mattress into a slow turn. Nick describes what he can see here with extraordinary precision after imagining Gatsby’s final thoughts."],
    ]),
    trail("float","Gatsby’s afternoon","#a56c24","VIII · The house, garage and pool form a short walk. A message might still reach him at any point.",[
      ["message",steps,"Two o’clock","VIII · lines 5716–5719","In his bathing suit Gatsby leaves instructions with the butler. If a call comes, the message is to be brought straight to the pool he has asked the gardener to spare."],
      ["mattress",garage,"A car kept indoors","VIII · lines 5718–5723","The chauffeur helps inflate the mattress used by the summer guests. Gatsby forbids anyone to take out the open car. Its damaged fender makes the order seem strange."],
      ["leaves",pool,"Among yellowing trees","VIII · lines 5724–5742","Carrying the mattress, Gatsby turns down an offer of help and disappears into the trees. The butler waits until four. No telephone message comes. What Gatsby expects is Nick’s guess."],
    ]),
    trail("funeral","Nick and the absent guests","#765335","IX · Nick tries a personal visit in town. At West Egg he finds one man eager to talk about Gatsby, then takes him to the cemetery.",[
      ["office","New York","An unsuccessful invitation","IX · lines 6017–6030, 6090–6117","On the morning of the funeral Nick goes to see Wolfshiem. The story that he is in Chicago gives way to an interview. Even face to face Nick cannot persuade him to come."],
      ["change","West Egg","A change of clothes","IX · lines 6116–6121","It is drizzling when Nick gets back. He stops to change before going next door. The short distance once crossed by a chauffeur with an invitation now falls to the man who received it."],
      ["picture",steps,"A house in a wallet",["IX · lines 6117–6129",89,"IX · lines 6188–6194"],"Gatz shows Nick a worn photograph of the very house they are standing in. He has a boy’s book to show him too. Their attention shifts to the windows as they wait in vain for more cars."],
      ["grave",grave,"Three cars at the gate",90,"The hearse leads, with Gatz, the minister and Nick in the limousine. A station wagon brings the servants and the postman. The library guest catches up on foot after another car stops."],
    ]),
    trail("shore","Nick’s last night","#315c54","IX · Music and cars keep returning in memory. For his farewell Nick makes the distance between his own door and the water on foot.",[
      ["packed",home,"Ready to go","IX · lines 6382–6400","The mansion is empty. Nick has been avoiding the village driver who points it out and spending Saturdays in town. His trunk is packed and the grocer has bought his car."],
      ["word",steps,"White stone",95,"On the steps where he last saw Gatsby alive Nick finds a word scrawled in brick. His shoe scrapes across the stone until the writing is gone."],
      ["water",beach,"The last light",[95,96],"From the beach Nick imagines the island before the shore houses. The ferry’s moving light gives way to the memory of Daisy’s fixed green one. In his last image the current takes the boats backward."],
    ]),
  ];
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
    limits:"The twin promontories and bay follow I, lines 174–209. The ash heaps, river, drawbridge and garage follow II, lines 782–836. Nick leaves the river unnamed. Its course and the design of the bridge are guesses. Daisy’s dock follows V, lines 3210–3220. Every position, bend and skyline is schematic. The illustrated cars show the return from Manhattan, with the coupé behind. The driver on the return depends on Gatsby’s account. The grounds and city streets are enlarged to separate the walks. The pin at the ditch stands for the drive at other parties. The rail stop marks the train halt by the heaps. Breaks leave the uncertain parts of Wilson’s walk, the taxi transfer and the cemetery road untraced.",
    routes:[
      journey("Nick at dinner","I · Nick drives across to the other Egg. No measured route survives.",visit,"#387351"),
      ...walks.slice(0,2),
      journey("Gatsby and Nick","IV · The July lunch drive names the bridge into New York. Gatsby is driving. Nick joins Jordan for tea afterward.",july,"#8c642b"),
      ...walks.slice(2,4),
      journey("Tom, Jordan and Nick","VII · Read the garage twice, first in Gatsby’s car and then on the return in Tom’s blue coupé.",visits,"#9e422d"),
      ...walks.slice(4),
    ] };
}
draw(G,"-land",eggs);

const tick = (t,label,segment)=>({t,label,segment,major:true});
const track = (id,label,tint,sublabel)=>({id,label,tint,sublabel,kind:"thread"});
function relation(work, events, from, to, label, kind, note) {
  const locators = [from,to].map(key=>events.find(e=>e.id===key).locator);
  return {from,to,label,kind,books:[work.title],...cite(work,locators,note)};
}


function reading(events,id,name,note,tint,rows) {
  const visits = rows.map(([key,detail])=>{
    const event = events.find(e=>e.id===key);
    assert.ok(event,key);
    const {name:place,date:label,locator,refs} = event;
    return {id:id+"/"+key,place,label,locator,refs,note:detail};
  });
  return journey(name,note,visits,tint);
}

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
  tell("call","Dinner interrupted",5.1,"A windy evening",["I · lines 525–545",8],"A telephone call takes Tom away from dinner. Jordan explains the interruption to Nick. The woman in New York enters his account before we meet her in person.");
  tell("light","An arm toward water",5.2,"After dinner",10,"Nick has just enough light to make out a figure stretching out both arms. Looking seaward he can distinguish a single green light and can only guess it might mark a dock.");
  tell("train","A Sunday stop",5.3,"Before the Fourth",[12,14,15],"Tom pulls Nick out of the stationary train and makes an arrangement with Myrtle at the garage. When the three go up to town she sits in a different carriage.");
  tell("blow","A name shouted",5.4,"Toward midnight",20,"Myrtle shouts Daisy’s name in the apartment. Tom strikes her across the face. The broken nose is one of the few things Nick can describe precisely about the end of that evening.");
  tell("shelves","Uncut books",5.7,"The first invitation",[21,22],"Searching for Gatsby, Jordan and Nick find a reader in spectacles. He can demonstrate that the books on the shelves are real. He can also show that their pages remain uncut.");
  tell("host","An introduction",5.8,"At the garden table",23,"Nick tells a new acquaintance that he has yet to meet the host. Gatsby has to introduce himself. The reader has been hearing stories about him for much of the evening.");
  tell("secret","An hour together",5.9,"When the library opens","III · lines 1804–1822","Jordan comes out of the library with Gatsby. She tells Nick she has heard something astonishing, then pleads her promise of secrecy. Her request in IV finally explains the interview.");
  tell("timetable","Summer names",5.5,"Effective 5 July 1922",28,"The printed timetable supplies a surface for Nick’s list of summer guests. Its date belongs to the timetable. No single party or day of inscription can be read off it.","flashback");
  tell("portrait","A photograph",8.1,"In the car",[31,32,33],"Asked to locate his family in the Middle West, Gatsby gives San Francisco. A photograph with other young men at Oxford impresses Nick. It cannot prove the family tradition he has just heard.");
  tell("series","The World Series",8.2,"After lunch",34,"Gatsby tells Nick that Wolfshiem fixed the 1919 Series. The conversation brings a public event within reach of a single person. The point marks the claim Nick hears.");
  tell("pearls","The bridal letter",4.1,"On the eve of marriage",[36,"IV · lines 2615–2626",37],"Jordan found Daisy holding a letter before the bridal dinner. The paper came apart and the pearls went back on. Jordan never names the writer of that letter.","flashback");
  tell("santa","A wheel in California",4.3,"August in Jordan’s story",38,"Jordan remembers Daisy’s delight in Tom, then reports a wreck with a chambermaid in his car. The August return fits uneasily after a June wedding and a three-month honeymoon.","flashback");
  tell("plan","Jordan’s errand",8.3,"In Central Park",40,"Jordan tells Nick why Gatsby bought the mansion across the bay and asks him to invite Daisy. The object of the summer parties can at last be named.");
  tell("dock","A light identified",9.1,"At the window",44,"The mist hides Daisy’s home from the window. Gatsby describes the green light at the end of her dock. Nick speculates that the light itself may now have lost its magic.");
  tell("reporter","An enquiry",9.2,"One morning","VI · lines 3337–3358","A reporter turns up without a specific question. The demand for something Gatsby might say gives Nick his opening to counter the rumours with the story of James Gatz.");
  tell("inheritance","A legacy lost",2.1,"After the voyages",[46,47],"The guard Gatsby kept over a drinking Cody brought the expectation of a legacy. Ella Kaye took the money by a legal means Gatsby never understood.","flashback");
  tell("saturday","Daisy at the party",10.1,"The next Saturday",[49,"VI · lines 3651–3658"],"The couple come together this time. Gatsby dances with Daisy, then the pair retreat to Nick’s steps. Daisy asks Nick to stand guard in the garden.");
  tell("repeat","The past again",10.2,"After the guests leave",50,"Nick tries to limit Gatsby’s demand on Daisy. Gatsby insists that the past can be repeated. His test will be whether she can deny ever having loved Tom.");
  tell("dark","No party",10.3,"Saturday",["VII · lines 3874–3878",51],"No party lights come on. Gatsby explains on the telephone that he wants servants who will keep quiet about Daisy’s visits. Empty evenings serve a purpose the crowds could not.");
  tell("child","Daisy’s child",10.4,"At lunch",52,"Daisy has her daughter brought in. Nick watches Gatsby looking at the child and thinks he has never really believed in her existence. The surprise is Nick’s reading of Gatsby’s face.");
  tell("look","Tom sees",10.5,"At the table","VII · lines 4118–4135","Daisy tells Gatsby he looks cool. Nick hears a declaration of love and sees Tom look from one to the other. Tom is suddenly eager for the drive to town.");
  tell("exchange","Two borrowed cars",10.6,"Before the drive",53,"Tom takes Gatsby’s car. Daisy chooses the coupé and sends Nick and Jordan with her husband. The travelling companions remain together on the way back even as the vehicles change.");
  tell("window","Myrtle watches",11.1,"During the stop",56,"Nick follows a gaze down from above the garage. It falls on Jordan. The idea that Myrtle thinks Jordan is Tom’s wife comes from Nick.");
  tell("loves","She loved them both",11.2,"In the suite","VII · lines 4655–4703","Daisy makes the denial Gatsby wants. Tom names two memories and she revises her answer. Even in private, she says, she could never honestly deny loving him.");
  tell("yellow","A motorist speaks",13.8,"In the crowd",66,"A passing man reports a large yellow car at speed farther along the road. Asked whether he saw the accident, he says he did not.");
  tell("four","The light goes out",16.2,"About four",73,"Back in West Egg, Gatsby tells Nick he stayed until Daisy came to her window, stood for a minute and extinguished the light. It was the end of a vigil.");
  tell("delay","Sent to Oxford",4,"After the armistice",75,"Nick now explains the cost of that stay abroad. Gatsby had hoped to get home. Instead his letters from Daisy began to sound urgent while he was still overseas.","recap");
  tell("alone","Louisville alone",4.2,"During the honeymoon",76,"On his remaining army pay Gatsby revisits the streets he walked with Daisy. The bride and groom are still away. The visit lasts a week.","flashback");
  tell("leaves","A reprieve",17.1,"After breakfast",77,"The gardener wants to drain the pool before falling leaves clog the pipes. Gatsby asks him to wait another day. He has yet to use it this summer.");
  tell("compliment","At the hedge",17.2,"After two missed trains","VIII · lines 5431–5474","Nick shouts back across the lawn. In the pink suit on the steps he sees the host who used to bid the guests good night. He says it was his only compliment to Gatsby.");
  tell("office","A pencilled train",17.9,"Noon in town","VIII · lines 5518–5533","After several failed attempts to call Gatsby, Nick circles a train on his timetable. He interrupts the account of his own day to return to Wilson’s garage the night before.");
  tell("eyes","An advertisement",16.5,"At dawn","VIII · lines 5677–5688","George Wilson speaks of God seeing everything. Michaelis follows his gaze to the eyes on the billboard. What Wilson takes for judgment his neighbour identifies as advertising.","flashback");
  tell("float","The unanswered phone",17.95,"Two in the afternoon",81,"Gatsby leaves word to bring any message to the pool. Carrying a mattress he disappears among the trees. The butler continues to wait by the phone long after the shots.","flashback");
  tell("inquest","Catherine’s oath",19.5,"At the inquest",84,"Michaelis has testified about Wilson’s suspicions. Catherine swears that her sister never saw Gatsby and was happy with her husband. Nick says the simple version then prevailed.");
  tell("left","No address",19.1,"Half an hour later",85,"Nick calls Daisy half an hour after finding Gatsby. He learns that she and Tom have already left with luggage. The call is more precisely timed than their departure.","recap");
  tell("shoes","A pair of shoes",20.1,"Before the funeral","IX · lines 5992–6009","The caller who seemed a possible mourner wants the tennis shoes he left behind. Nick hangs up before receiving the full address.");
  tell("refusal","Wolfshiem refuses",20.2,"That morning","IX · lines 6090–6117","Wolfshiem shakes his head when Nick asks him to come. He tells Nick to show friendship during a man’s life and leave things alone afterward.");
  tell("cemetery","At the gate",20.3,"About five",90,"Three cars reach the cemetery. At the gate Nick hears another arrival and recognises the man who marvelled at the library. Daisy has sent neither a message nor a flower.");
  tell("west","The decision",20.4,"After the funeral",91,"After Gatsby’s death Nick cannot shake a distorted image of the East. He decides to go home and sets about ending his remaining connection with Jordan.");
  tell("sand","On the beach",23,"The last night",95,"Nick rubs out a word scrawled on Gatsby’s steps. He goes down to the sand, from which the big houses start to vanish in the moonlight.");
  tell("current","Against the current",23.2,"The closing lines",96,"Nick returns to the green light as he imagines Gatsby’s first sight of it. His last movement into the future ends with boats carried backward. The point marks the act of reflection.");
  // Keep the two accounts of the collision level. The inquest is a
  // retrospective summary whose precise date Nick never gives.
  const firstLine=e=>Number(e.locator.match(/lines? (\d+)/)[1]);
  events.sort((a,b)=>firstLine(a)-firstLine(b));
  const lives = new Set("portrait roadster pearls santa plan tea dock cody inheritance saturday repeat dark child look oxford loves confidence delay alone leaves float father flyleaf".split(" "));
  const valley = new Set("train blow exchange pump window return impact yellow denial wheel motive eyes gap pool inquest ownership".split(" "));
  const times = [...new Set(events.map(e=>e.t))].sort((a,b)=>a-b);
  const height = n=>times.indexOf(n)+1;
  events.forEach((e,i)=>{
    e.t=height(e.t);
    e.order=e.readingOrder=i+1;
    e.track=lives.has(e.id)?"lives":valley.has(e.id)?"road":"nick";
    if (["train","host","saturday","loves","cemetery","current"].includes(e.id)) e.major=true;
  });
  const connect = (...args)=>relation(G,events,...args);
  const links = [
    connect("secret","plan","The request","foreshadow","The confidence Jordan says she cannot share in III becomes an errand to Nick in IV."),
    connect("repeat","loves","The test","foreshadow","Gatsby specifies what Daisy is to tell Tom. The Plaza scene tests the sentence against two memories."),
    connect("oxford","delay","After the war","convergence","The same stay first clears a doubt about Gatsby’s story, then explains the delay in his return to Daisy."),
    connect("leaves","float","One more day","foreshadow","The gardener defers draining the pool. Gatsby changes for a swim later on that same day."),
    connect("cody","confidence","Told later","foreshadow","The youth narrated in VI came from the confidence dated in VIII. Nick says at VI, lines 3457–3463, that he moved it to counter rumours."),
    connect("impact","motive","One movement","convergence","Two accounts of why Myrtle ran out refer to one collision."),
    connect("gap","ownership","A late account","foreshadow","Nick thinks the October admission explains the gap. Neither account times the visit to Tom."),
    connect("careless","rebuke","Two bad drivers","foreshadow","Jordan turns Nick’s earlier warning against him."),
  ];
  const chronology = {
    basis:"Read across in chapter order and up through the lives Nick describes. In VI he moves the story of Dan Cody ahead of its telling in VIII. The boy’s schedule in IX takes us back to September 1906.",
    uncertainty:"Gatsby’s youth is undated. One height marks the disputed collision twice. Nick dates his conversation with Tom to October but cannot time Wilson’s visit. The date on the timetable fixes no individual party.",
    travel:"VIII, lines 5699–5712, allows at most 150 minutes from Gad’s Hill at noon to West Egg by half past two. Nick calls the gap three hours.",refs:[0],
  };
  const byChapter=sections[G.id].map(([start,title],i)=>{
    const end=sections[G.id][i+1]?.[0] ?? Infinity;
    const group=events.filter(e=>firstLine(e)>=start && firstLine(e)<end);
    return tick((group[0].order+group.at(-1).order)/2,title.split(" ")[0],"chapters");
  });
  const trace=(...args)=>reading(events,...args);
  const routes=[
    trace("nick","Nick’s telling","I to IX · Follow the summer through nine turns of Nick’s account. Each change of scene also changes what he can say for himself.","#236679",[
      ["light","In June the distance across the bay keeps Nick from identifying what Gatsby reaches for. Watch the same distance contract when the light acquires a name in V."],
      ["train","The jump from the carriage gives Nick access to the private arrangement behind the call that interrupted dinner. For once Tom wants someone else to see it."],
      ["host","The encounter reverses the first view of the lawn. Previously Nick identified a silent figure at a distance. Now he cannot recognise the man sitting beside him."],
      ["plan","Two accounts converge. Jordan has connected her memory of an officer to the man from the library. Nick can connect his neighbour’s house to his cousin."],
      ["tea","Nick has arranged a meeting. He did not expect to have to keep the conversation going or to watch his own clock nearly fall."],
      ["reporter","Instead of reporting Gatsby’s words to a journalist, Nick takes over the task of explaining who his neighbour is. His authority to do so remains unexplained."],
      ["kitchen","The opening beneath the blind admits light. Nick gives Tom’s gestures, then adds his own impression of intimates acting together."],
      ["confidence","Only here does the reader catch up with Nick’s source for the life already told in VI. The timing of the confidence changes the tone of the earlier account."],
      ["sand","The final act at the house is an erasure. Nick has spent most of the book supplying words for absent people. Here he refuses to repeat the word he removes."],
      ["current","At the last turn a first-person plural takes the place of two neighbours looking out from the shore. The resistance of the current belongs to everyone in Nick’s sentence."],
    ]),
    trace("claims","How James became Jay","VI and VIII explain one another. Start even earlier with the page the father shows Nick in IX.","#78512a",[
      ["flyleaf","The father treats an old routine in a book as an explanation of his son. The reader can set the hours for practice and self-improvement beside the later change of name."],
      ["cody","A seventeen-year-old on the shore already has the name with which he will go out to meet Cody. The episode comes to us well before we know who told Nick."],
      ["inheritance","This interrupted inheritance complicates the story of wealth offered to Nick during the drive. The expected money and the fortune on display in West Egg need separate explanations."],
      ["portrait","The Oxford group is something Nick can inspect for himself. The family account remains something he must take on trust."],
      ["oxford","Tom’s cross-examination elicits the date, the duration and the opportunity available to officers. Nick’s renewed faith goes further than any of those particulars."],
      ["confidence","The confidence follows the collapse of Gatsby’s hopes at the Plaza. The earlier interruption in VI now has a place in the last hours the two men shared."],
      ["father","The arrival from Minnesota puts a living relative beside the figure who once claimed to have lost his family. The father has his own version ready."],
    ]),
    trace("louisville","Daisy’s five years","IV–VIII · Set Jordan’s memories beside the time Gatsby hopes to recover. The dates in the two accounts do not always fit.","#855a74",[
      ["roadster","Jordan’s white car belongs to October 1917. Recognition comes years later, after she has heard the name again in East Egg."],
      ["delay","Only in VIII does Nick tell us why the officer did not immediately return. While he is in Oxford his understanding of Daisy’s letters grows more urgent."],
      ["pearls","Jordan can report what happened to the paper and the pearls. The identity of the correspondent is left open."],
      ["alone","Follow the bridegroom’s rival through the places he and Daisy once visited. The trip in the white car can be repeated on foot without recovering the passenger."],
      ["santa","Take the dates literally and the interval from June to August is short for a three-month trip. Preserve both pieces of Jordan’s account."],
      ["tea","Daisy gives the duration loosely. Gatsby knows the month that would complete five years. A tipping clock gives the comparison a precarious physical setting."],
      ["repeat","What the proposal would require of Daisy is a statement about all that has happened since Louisville. Her affection for him now would fall short."],
      ["loves","Tom uses specific days to challenge an absolute denial. The qualification Daisy makes in front of the others survives Gatsby’s effort to speak to her alone."],
    ]),
    trace("parties","Different invitations","III–IX · The library door opens twice. The last occasion for a crowd is a funeral.","#23664f",[
      ["shelves","The man in the library demonstrates his critical powers to strangers. Three months later the assurance of his voice at the grave will single him out again."],
      ["secret","Now the same door separates the guests from a private audience. The promise Jordan has made delays the request for tea until the next chapter."],
      ["party","Outside there is another mistaken identification. The man nearest the wreck is obliged to explain that he was not driving."],
      ["plan","Jordan’s explanation makes the great gatherings seem like invitations addressed to a single absent neighbour. She arranges a smaller one in Nick’s name."],
      ["saturday","Before Tom’s visit one could ask when Daisy would ever turn up. Afterwards Gatsby presses Nick to say whether she liked it."],
      ["dark","The change in staff explains why there is less to see and hear. The same discretion that permits Daisy to visit closes the house to casual guests."],
      ["shoes","Nick takes the call in the hope of securing another mourner. The guest’s errand concerns his own abandoned possessions."],
      ["refusal","An interview with the man who takes credit for making Gatsby secures no promise to stand by the grave."],
      ["cemetery","The man from the library arrives independently and late. Nick can name several absentees much more easily than this unexpected mourner."],
    ]),
    trace("wheel","Who was driving?","VII · Match each car to its occupants twice. At the garage the separate accounts concern different moments.","#984630",[
      ["exchange","Two parties of travellers set out. Only Tom’s place behind the wheel is explicit in this exchange."],
      ["pump","Calling himself the owner is part of Tom’s talk of selling the car to Wilson. He will have reason to correct that claim in a few hours."],
      ["window","Myrtle’s attention is on the woman beside Tom. Nick interprets her expression but has no conversation with her to report."],
      ["return","The companions have stayed together but changed cars. The delay before Tom’s party leaves the hotel will determine who can be at the scene."],
      ["impact","The man standing by the café reports a movement, a wavering car and its disappearance. He is uncertain of the colour."],
      ["yellow","The man who seems to correct the colour places his sighting down the road. He explicitly missed the collision."],
      ["denial","The correction at the pump concerns ownership. Nick is close enough to hear it. The policeman is attracted by the speaker’s tone."],
      ["wheel","A participant now names a driver. His immediate offer to name himself instead makes the distinction between two statements particularly sharp."],
    ]),
    trace("wilson","Who named the owner?","VIII–IX · Separate the movements Nick can follow from the explanation he thinks he has in October.","#8e4e36",[
      ["motive","What Michaelis and Wilson dispute is whether Myrtle knew someone in the passing car. The effect of that question will outlast the uncertainty about colour."],
      ["eyes","Wilson needs a gaze that can reach what he did not see. Michaelis reminds him where the enormous eyes came from."],
      ["gap","A reported walk, an unconfirmed search and a final request for directions. The second is the only one of these for which Nick can find no observer."],
      ["float","At two, before Wilson is reported in West Egg, the man he will ask for is changing for a swim and making arrangements for a telephone call."],
      ["pool","The gardener’s discovery establishes where Wilson ended. It cannot supply the steps missing from the walk that led him there."],
      ["inquest","Catherine’s version of the marriage leaves no place for what Nick saw in the apartment. The coroner’s hearing lets a much simpler story stand."],
      ["ownership","The account on Fifth Avenue identifies the person who gave Wilson an owner’s name. The accusation Tom then makes to Nick concerns a different question."],
    ]),
  ];
  const axis={label:"Chapters in reading order",ticks:byChapter};
  return { name:"When Nick knew",note:"The long fall in IX lands on a boy’s schedule. The shorter dip in VI gives us Gatsby’s first meeting with Dan Cody before we learn when Nick heard the story. Select either end of that confidence to follow it.",
    geography:{chart:"timeline",archetype:"warp",calendar:"Chapters and remembered scenes",cartouche:[293,43],chronology,
      tracks:[track("nick","Nick’s account","#236679"),track("lives","Gatsby and Daisy","#805287"),track("road","The road and the garage","#a0432d")],events,links,axis,
      warp:{mode:"narrative",readingScale:{unit:"passage",segments:[{id:"chapters",t0:0,t1:events.length+1}]},
        storyScale:{unit:"scene",segments:[{id:"life",t0:0,t1:times.length+1}]},storyLabel:"Order of events",
        storyTicks:[[1,"1906"],[3,"1917"],[5,"Spring"],[8,"July"],[11,"The pump"],[13,"The crash"],[16,"That night"],[18,"The gap"],[20,"September"],[22,"October"]].map(([n,label])=>tick(height(n),label,"life"))},
      annotations:[
        {at:[236,432],width:250,title:"The first timetable",text:"In IV Nick lists guests on a timetable effective 5 July 1922. The date fixes no individual party."},
        {at:[1010,698],width:190,title:"The second schedule",text:"In IX Gatz opens a book to a boy’s handwritten routine. Dated 12 September 1906, it lies at the foot of the longest drop."},
        {at:[220,291],width:276,title:"A second careless driver",text:"In III Jordan trusts the other driver to avoid her. In IX she makes Nick answer his own question."},
        {at:[585,151],width:338,title:"Why tell us now?",text:"In VI Nick admits he has put Gatsby’s story here to stop the rumours. He still withholds the evening when he first heard it."},
        {at:[1010,550],width:190,title:"Two names for Nick",text:"In VII Gatsby says Daisy drove. In IX Tom blames Gatsby. He told Wilson who owned the car."},
      ]},
    limits:"Gutenberg 64317. The axes count selected scenes, with no fixed duration. Recollections sit at the time of the event recalled. The inquest and Jordan’s honeymoon dates are approximate. The conversations in the drive and on Fifth Avenue sit at the time Nick hears each account.",
    routes };
}
draw(G,"-timeline",confidence);

// Follow one reading in volume I. The middle stretch magnifies the dropped
// paper and the repeated sentence. A position is a line, never a minute.
function sermon() {
  const tracks = [
    track("paper","The page","#86531f","Paper and author"),
    track("trim","Corporal Trim","#146254","Reader, then listener"),
    track("walter","Walter Shandy","#8e3127","Listener, then reader"),
    track("room","The company","#35577a","Family and visitors"),
    track("toby","Uncle Toby","#556c2d","Wound and courtship"),
    track("pen","Tristram","#824079","The writer at work"),
  ];
  const events = [];
  const cuts = [
    ["first",87,3505,2.1],["before",3505,4148,2.3],["pause",4148,4177,1.8],
    ["after",4177,4286,1.35],["bag",4286,4955,.45],["second",4955,10000,2.2],
    ["third",10000,15064,2.6],["fourth",15064,19116,1.9],
    ["blanks",19116,19123,.6],["aside",19123,19451,.9],["last",19451,19942,1.35],
  ];
  const span=n=>cuts.find(([,a,b])=>n>=a && n<b)[0];

  function voice(id,track,name,n,source,note,kind="milestone") {
    const locator = typeof source === "string" && /^\d/.test(source) ? "I · XLII · lines "+source : source;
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
  // Positions use the inclusive plain-text lines, including both pairs
  // of identically numbered chapters. Reading order follows the file.
  function moment(id,track,name,n,end,note,kind) {
    voice(id,track,name,n,shandyLocator(n===end ? String(n) : n+"–"+end),note,kind);
  }
  moment("clock","room","The clock",114,118,"Mrs Shandy asks if Walter remembered to wind the clock. He objects to being interrupted. The narrator’s listener asks what Walter was saying and gets the answer that he was saying nothing.");
  moment("habit","walter","First Sundays",225,233,"Walter winds the house clock on the first Sunday night of each month. Several other family duties have been brought into line with it. Tristram gives habit the job of dating his conception.");
  moment("birth","pen","A date of birth",264,267,"Tristram gives 5 November 1718 as his birthday. The narrative will have to return to this occasion over and over before it can even give him his name.");
  moment("stone","paper","Yorick’s epitaph",974,988,"A path beside the grave gives the inscription a public of passers-by. Tristram makes the single line sound again by describing the response of those who stop to read it.");
  moment("remember","pen","The midwife again",992,1000,"Tristram brings the midwife back to mind after losing sight of her in the history of the parson. He anticipates other interruptions before she is needed.");
  moment("settlement","paper","The settlement",1084,1145,"Tristram produces an article of his parents’ marriage settlement in the lawyer’s own language. The long provision details his mother’s right to travel to London for a confinement.");
  moment("reply","toby","A pipe tapped",1827,1836,"Toby starts to answer the question about the noise above their heads. His pipe is out of his mouth when Tristram suspends the reply for an account of his character.");
  moment("pin","toby","A pin at Namur",2400,2414,"Questions from visitors become easier to answer once the wounded officer has a map. He can place himself at the moment a stone broke loose from the parapet.");
  moment("project","trim","Turf for paper",2784,2813,"Trim proposes moving the siege outside. Let Toby draw the plan and Trim will cut the ditch, slope the sides and face them with sods.");
  moment("bell","toby","Ring the bell",2887,2899,"The question about the noise is asked again and the pipe comes out once more. Toby’s long-awaited suggestion is to ring. Obadiah can explain what is happening.","convergence");
  moment("collision","room","A muddy arrival",3133,3144,"The doctor reaches the parlour with the marks of a collision upon him. Obadiah has run into the very man he was sent to fetch.");
  moment("knots","room","A bag tied tight",4876,4894,"Slop’s renewed anger at Obadiah introduces the story of how his maid and the messenger tried to keep the instruments from spilling out of their bag.");
  moment("thumb","room","A cut thumb",5028,5034,"Slop tries cutting through the knots. He cuts his thumb instead. A practical problem of packaging begins to generate language on the scale of a formal curse.");
  moment("preface","pen","A late preface",5710,5721,"Slop is occupied upstairs and Trim is making mortars out of jackboots. In this first moment of leisure Tristram starts his preface, already deep into the second collected volume.");
  moment("nose","trim","A different bridge",6403,6410,"Trim corrects the brothers’ misunderstanding. Slop’s materials include whalebone from Susannah’s stays. The bridge is to raise the newborn child’s crushed nose.","revelation");
  moment("marble","paper","The marbled page",6778,6787,"Tristram sets his marbled page beside a remembered black one. In the plain text two picture cues stand in for the visible surfaces of the illustrated edition.");
  moment("stranger","paper","A stranger rides in",7325,7333,"A separate heading opens Slawkenbergius’s tale. The stranger enters Strasburg on a mule. Walter’s reaction to the damaged nose must wait for the end of another story.");
  moment("return","walter","Back to Walter",8207,8213,"After the long interruption Tristram asks how a man so steeped in family history and learning about noses could possibly have taken the news in another posture.");
  moment("step","walter","One stair",8583,8590,"With his foot on the first step Walter starts to speak of Trismegistus and draws his leg back. Toby adds engineer to the list of his accomplishments.");
  moment("debt","pen","A growing debt",8650,8663,"A year of writing has carried the narrative through only the first day of life. Tristram calculates that the task has grown by 364 days. His readers face the same expanding burden.");
  moment("curtain","pen","Curtain at the foot",8686,8691,"A curtain can get both men from the stairs to their beds. Tristram offers his helper a crown for the device. A note warns about the volume count in earlier editions.");
  moment("name","room","A name in transit",8711,8731,"Susannah runs the length of the gallery with Trismegistus. The curate hears the beginning, recognises his own name and baptises the child Tristram.","revelation");
  moment("torn","paper","Where is LIX?",9172,9189,"The heading after LVIII is LX. Tristram disclaims a binder’s mistake. He says he tore out ten pages about the party’s departure for the visitation.");
  moment("bobby","walter","News of Bobby",10273,10285,"A letter brings news of Bobby’s death. Walter has been reckoning the cost of travel through France, a calculation already disrupted by Obadiah’s request for a horse.");
  moment("hat","trim","A hat falls",10726,10733,"Trim drops his hat before completing a thought about mortality. He holds the silence between the fall and the last word. Susannah bursts into tears.");
  moment("education","walter","A book for a boy",11051,11070,"Bobby is lost. Walter thinks three chances with the surviving child have gone wrong already. He plans to save the fourth, education, by compiling a system of his own.");
  moment("sash","room","The window falls",11173,11186,"Susannah helps the five-year-old Tristram onto the window seat. When the sash crashes down, she flees to Toby’s house.");
  moment("lead","trim","The missing weights",11219,11235,"A demand for more artillery explains the missing lead weights. Trim has taken even the pulleys to make wheels. The cause of the accident comes after its effect in print.");
  moment("correction","pen","Who wrote it?",11412,11417,"Tristram settles a question about the date of Walter’s chapter on sash windows by claiming the chapter for himself. Here the pupil supplies the missing part of his own education.");
  moment("request","toby","A bottle of wine",12383,12399,"The innkeeper’s request interrupts Toby’s supper. A sick man in the village has asked for wine. Trim’s visit in the rain will bring news of the man and his son.");
  moment("pulse","toby","The pulse stops",12712,12720,"The lieutenant briefly rallies. Punctuation breaks the report of his pulse into shorter and shorter movements. Tristram asks if he should continue and answers himself.");
  moment("boy","toby","A possible tutor",12894,12908,"The story of the officer’s son catches up with the question of Tristram’s education. A list of moral qualities at last prompts Toby to offer the name of young Le Fever.");
  moment("gazette","paper","A siege in print",13354,13379,"Toby reads a paragraph about a breach over and over to keep Trim’s spade in step with the allied advance. Here a printed report dictates an action on the green.");
  moment("dunkirk","toby","The works come down",13963,13971,"With the articles signed Toby has little to do beyond seeing to the demolition of Dunkirk’s works. The pause in the campaigns leaves room for the courtship.");
  moment("curves","pen","Five small turns",14201,14223,"Tristram draws the courses of earlier volumes. In the line for his fifth he counts three digressions and dismisses the five small bends marked c as mere parentheses.");
  moment("flight","pen","A race with Death",14296,14318,"With forty volumes left to write by his own estimate, Tristram resolves to flee. A whip cracks. The prose reaches Dover in a handful of bounds.");
  moment("posts","paper","Four entries",14662,14670,"The rush out of Montreuil becomes a list of four stages and their postal values. It takes four and a half posts, and all of four printed lines, to reach Abbeville.");
  moment("paris","pen","Nine in Paris",14873,14886,"Repetition announces the arrival in Paris. We get an hour of the evening and a description of the driver’s jacket, without enough information to time the journey.");
  moment("present","pen","Three presents",15590,15606,"Tristram walks in Auxerre with his father and uncle, arrives at Lyon with his chaise smashed and writes beside the Garonne. Two separate journeys and the work of writing share a present tense.","convergence");
  moment("river","pen","The voyage skipped",16183,16196,"The Rhône and Saône meet under the traveller’s eyes. Tristram says he has already described this voyage before making it, and in the next line he is ready to leave Avignon.");
  moment("dance","paper","Ruled paper",16379,16399,"A single dance carries the story through a succession of towns. Tristram takes out a paper lined in black to tell Toby’s love story straight. The next chapter immediately hesitates.");
  moment("gate","toby","A gate in the hedge",16880,16895,"An arbour gives Mrs Wadman a view of Toby’s movements. Through Bridget she obtains a gate that extends her walks as far as his sentry box.");
  moment("mote","room","Something in her eye",17738,17747,"The widow appeals for help with her left eye, then sits beside Toby to make inspection possible. The location once reserved for a council of war now admits a different approach.");
  moment("stick","trim","The flourish",18548,18557,"A flourish of Trim’s stick speaks for the freedom of a bachelor. Toby looks back toward home. This single gesture belongs to a different argument from Tristram’s diagrams of digression.");
  moment("about","toby","About turn",19063,19075,"At the bottom of the avenue they turn back toward Mrs Wadman’s. Trim holds the knocker in suspense while Toby longs for one more consultation.");
  moment("empty","paper","Blank LXXVII",19116,19116,"After the approach to the door comes an empty chapter heading. Keep this first occurrence attached to the line at which the reader finds it.");
  moment("second","paper","Blank LXXVIII",19118,19118,"A second heading follows without intervening action. This place will receive a reply whose tone matters more than its single word.");
  moment("blush","room","She blushes",19127,19143,"Toby offers to show Mrs Wadman the place. Tristram translates her changes of colour into an argument with herself. We have yet to hear his declaration.");
  moment("maria","pen","Maria plays",19345,19356,"The postilion moves aside so that Tristram can see Maria on the bank. With both chapters still empty the story gives way to her music.");
  moment("back","pen","Go back now",19426,19449,"At the end of LXXXIV the reader is directed back to the two blanks. Tristram explains the necessity of writing eighty-four before seventy-seven.");
  moment("declare","toby","Love declared",19453,19465,"Bridget opens the door. In the delayed LXXVII Toby makes his declaration in the very act of sitting down. The greeting is dated 1713.");
  moment("tone","room","He blushes",19519,19531,"The restored LXXVIII considers the possible sounds of Mrs Wadman’s reply. Her choice brings colour to Toby’s face. He offers to share the cares of marriage.");
  moment("map","toby","Thirty toises",19610,19632,"The question that prompted the earlier offer finally arrives. Toby measures from the gate of St Nicolas with Mrs Wadman’s scissors and puts her finger on his map of Namur.");
  moment("kitchen","trim","A different gesture",19645,19664,"A chapter just long enough to get the map downstairs leads to Trim’s demonstration for Bridget. He moves her hand from geography to anatomy.");
  moment("humanity","paper","One word",19749,19779,"Toby tries to count his beloved’s virtues. The list he dictates to Trim gets only as far as humanity. What he takes for concern about his wound prompts the corporal’s explanation.");
  moment("complaint","room","An interruption",19879,19910,"Toby lays down his pipe. Yorick is rising to reply to Walter when Obadiah bursts in. He has waited six weeks for the calf he expected at the birth of his own child.");
  moment("bull","room","Yorick’s last word",19937,19940,"Mrs Shandy asks what this story is about. Yorick answers with the cock and bull that close the book. The argument Obadiah interrupted never resumes.");
  events.sort((a,b)=>a.t-b.t);
  events.forEach((e,i)=>e.readingOrder=i+1);
  const connect = (...args)=>relation(S,events,...args);
  const links = [
    connect("reply","bell","An answer","convergence","Toby’s suggestion has to wait through an entire portrait of the speaker. The pipe returns with the sentence."),
    connect("stranger","return","A tale inside","retrograde","The arrival in Strasburg takes over the narrative. Its end returns us to the shock Walter received at home."),
    connect("sash","lead","A cause supplied","retrograde","Only after the accident does the reader hear what became of the sash weights."),
    connect("empty","declare","LXXVII","retrograde","The first empty heading receives an entrance and a declaration after LXXXIV."),
    connect("second","tone","LXXVIII","retrograde","The second heading receives the reply, down to its effect on Toby’s cheeks."),
    connect("sleep","wakes","One nap","convergence","The two brackets mark Slop falling asleep and waking. Their separation measures printed lines only."),
    connect("victim","repeat","Read again","retrograde","Trim repeats the sentence interrupted by his fear for Tom."),
    connect("take","listen","Stay to hear","convergence","The man who held the floor now wants a place in the audience."),
    connect("listen","read","A new voice","convergence","Walter takes over the reading while Trim stays in the room."),
    connect("guess","yorick","Next day","convergence","The servant’s request gives new support to Walter’s attribution."),
  ];
  const trace=(...args)=>reading(events,...args);
  const routes=[
    trace("read","The reading","I · XL–XLII. The same pages fall twice and pass from one reader to another. Tristram relates the history of the manuscript afterward.","#146254",[
      ["shake","The first fall is accidental. The book belongs to Toby. A question about how a sermon came to be inside will survive the reading."],
      ["order","The company delegates the business of making a written page audible. Walter’s first concern is that Trim speak distinctly."],
      ["pose","Before Trim begins, Tristram asks the reader to consider his posture. He can give the inclination of a body to half a degree."],
      ["first","The first line names a good conscience. Notice how long the room can stay with the opening before the reader has to begin it again."],
      ["lisbon","The reading has brought an absent member of the family into the room in imagination. We hear of his imprisonment from his brother."],
      ["again","The initial bow is performed twice. Walter asks to hear even the beginning again once Trim has recovered."],
      ["debate","Slop and Toby make the room audible in the middle of the text. It takes another order from Walter to get the reading moving."],
      ["works","The two soldiers can interrupt without speaking. A glance is enough for an assessment of the defences."],
      ["sleep","A bracket can register the loss of a listener without waiting for a natural break in the sentence."],
      ["pipes","The brothers make a space in the performance for the reader to give an opinion of his own."],
      ["wakes","Another bracket restores the listener. The physician in the text can awaken the doctor in the room."],
      ["battle","The corporal brings a rule of soldiering to bear on the sermon. His refusal is personal enough for Toby to offer him a reward."],
      ["victim","For the first time through the sentence, attend to how little information the page gives about this particular prisoner."],
      ["fall","The second fall has a different cause. Trim cannot hold the paper while he clasps his hands in fear for his brother."],
      ["tom","The proper name belongs to Trim’s question. The description itself leaves the prisoner anonymous."],
      ["pity","The character who objected to the sermon is moved by the man reading it. The effect of the interruption is now general."],
      ["description","Walter needs a distinction between history and description before the text can safely be read aloud again."],
      ["repeat","The same opening comes back within a few printed lines. This time the speaker completes the thought."],
      ["refusal","Further progress comes at a cost. Portugal returns to Trim’s mind and he cannot keep the floor."],
      ["take","Walter asks for the sheet. The person who ordered the reading is about to become its reader."],
      ["listen","The change concerns two roles. Trim refuses to go on speaking but wants very much to stay in the room."],
      ["read","A second repetition starts the new reader off. The same suffering can now be heard from the place Trim has chosen among the listeners."],
      ["finis","The printed end closes the borrowed sermon. It leaves open the judgment of the audience and the question of authorship."],
      ["praise","For Walter the reader’s feeling has helped the performance. His appreciation extends to the man who could not finish it."],
      ["criticism","The doctor would separate the comments from the sermon. The book has let us hear both at once."],
      ["whose","Toby asks two different questions. A name for the author will still leave the presence of the pages in Stevinus to be explained."],
      ["guess","Walter’s ear supplies a candidate. The test of that attribution has to wait another day in the story."],
      ["yorick","A servant’s errand supplies the connection with the borrowed book. The parish clergyman can be recognised without ever joining this reading."],
      ["lost","The manuscript’s travels outlast its author. Tristram pushes the story forward to another preacher and even another printing."],
    ]),
    trace("begin","The trouble with beginnings","I–II · The date comes early. The birth, name and preface take considerably longer.","#365977",[
      ["clock","Begin with a question in the middle of an action. What Walter calls an interruption becomes the first exchange in his son’s life."],
      ["habit","A monthly task explains why that particular question should have come to mind at this particular moment."],
      ["birth","A line can announce a birthday long before the account of the delivery. Follow the preparations through both volumes."],
      ["remember","A reminder has to stand in for the promised introduction. Tristram foresees more urgent business ahead."],
      ["settlement","The other voice here belongs to a legal document. Its many qualifications hold up the promised story even as they explain the mother’s position."],
      ["collision","Slop is already at the door but the instruments are still missing. The two errands make room for the sermon."],
      ["knots","The journey of the bag ends with the very precautions taken on the road preventing its contents from coming out."],
      ["thumb","The knife has shortened the work of undoing knots at the price of a fresh obstruction to the doctor’s work."],
      ["preface","The author can make a start on the usual preliminary pages only by finding his characters enough to do elsewhere."],
      ["nose","The news from upstairs comes by way of Susannah and Trim. A damaged drawbridge in another story has delayed its meaning."],
      ["step","The name is meant to rescue the child’s fortunes. Its length will prove as important as its reputation."],
      ["name","A matter of seconds on the gallery defeats the elaborate plan. The curate has a name ready to hand because he bears it himself."],
    ]),
    trace("writing","An author falls behind","I–IV · Compare the narrator’s devices for getting ahead with the extra writing that each demands.","#764481",[
      ["reply","The narrator promises the outlines of a character. Remember the movement of the pipe while the character occupies the page."],
      ["bell","There are 1,050 intervening lines between 1836 and 2887. The broken answer itself has barely advanced."],
      ["marble","The illustrated edition asks the reader to make something of a mottled surface. The plain text measures its position but supplies no pattern."],
      ["stranger","For the duration of another man’s tale the reader must keep the effect of Tristram’s injured nose on Walter in mind."],
      ["return","The syntax itself now gestures back to the posture described before the interruption."],
      ["debt","The author compares two quantities, days lived and days described. His arithmetic assumes that each day will require as much telling as the first."],
      ["curtain","A curtain gets the brothers to bed faster than dialogue could. The narrator credits someone else with this solution."],
      ["torn","The absent LIX is announced as an improvement. Keep this subtraction apart from the two blank headings which eventually receive their contents."],
      ["correction","What looked like a belated precaution on Walter’s part turns out to be an addition by the adult son."],
      ["curves","Counting the little c turns as parentheses makes the course look straighter. A note on the edition matters when comparing the volume numbers."],
      ["flight","The projected forty volumes explain the urgency of the trip. The narrator’s answer to an excess of things to write is a race against Death."],
      ["posts","Four lines take Tristram from Montreuil to Abbeville. Compare them with the long list of things that could go wrong in the first three hundred yards of a stage in III, XCI, lines 14569–14589."],
      ["paris","The colour of the driver’s jacket is easier to establish than the elapsed time since Dover. The sound of the whip sets the pace of the arrival."],
      ["present","One pen has somehow carried two journeys forward. Its owner adds a third position when he locates the hand doing the writing."],
      ["river","On the water Tristram can move faster still. He claims credit for a description written in advance and leaves the reader to cover the distance."],
      ["dance","At last a physical aid to straightness appears. Even ruled paper cannot prevent a new objection at the head of the next chapter."],
    ]),
    trace("care","Two sons and a tutor","III · A letter, a gesture and a bedside visit change the question of who should educate Tristram.","#874f29",[
      ["bobby","A calculation involving French posts has to be abandoned. The letter concerns the absent son whose loss will redirect Walter’s efforts."],
      ["hat","The household receives its own lesson on mortality. Look at the silence between Trim’s movement and the word that completes it."],
      ["education","The book Walter begins after the loss of his first son has to keep pace with the surviving child’s growth."],
      ["sash","The five-year-old child has an accident while the inquiry into his education is still under way."],
      ["lead","Toby’s works and Walter’s household turn out to share a supply of materials. Removing the lead makes the military campaign an affair of the nursery."],
      ["request","A campaign is under way again in the account of Le Fever. The officer and his boy soon occupy Toby more than the next siege."],
      ["pulse","The interrupted beat leaves a surviving son in need of a protector. Toby is present at the bedside."],
      ["boy","A second interruption has furnished a candidate to teach the surviving Shandy boy. The nomination depends as much on character as on learning."],
    ]),
    trace("campaign","From map to marriage","I–IV · The location of a wound, two kinds of siege and a long misunderstanding.","#427644",[
      ["pin","The plan needs to show more than the city. Toby has a particular point outside its defences in mind."],
      ["project","The next gain in legibility comes from going outdoors. Trim has strong views about the best material for model defences."],
      ["gazette","The scale changes again when the garden works have to keep pace with descriptions of events in the newspaper."],
      ["dunkirk","The demolition which brings one kind of play to a halt helps make room for the widow’s manoeuvres."],
      ["gate","The green is well screened from the village. It has one neighbour with a privileged view and eventually an entrance."],
      ["mote","The defender’s position has become the object of an attack. It takes an appeal for help to bring Toby close."],
      ["stick","The bachelor’s freedom has a shape. A line drawn by Trim in the air recalls the garden to which Toby might return."],
      ["about","Instead of advancing on the widow the two men have gone in the wrong direction. Even the last steps to her door are subject to delay."],
      ["map","The point on the ground which ended confusion in the sickroom now produces a misunderstanding in the widow’s parlour."],
      ["kitchen","Trim begins with the same map. The difference lies in where the hand finishes its journey."],
      ["humanity","A pen and a large sheet turn the misunderstanding into a visible word. Trim is still in a position to correct it."],
    ]),
    trace("chapters","Two chapters in arrears","IV · Follow the two gaps in the order printed, through the last question of the book.","#8d375c",[
      ["empty","Keep the door shut here. The heading at 19116 gets its opening scene only after the instruction in LXXXIV."],
      ["second","Keep the sound of the reply in reserve as well. The second heading and the first have different destinations."],
      ["blush","Before we have heard the profession of love we are already being invited to read the widow’s face."],
      ["maria","Even this exchange can be abandoned for a story heard from a postilion. Her pipe eventually speaks for Maria herself."],
      ["back","Only now has the order to return come due. Tristram asks for the liberty to arrange his own telling."],
      ["declare","Here the first blank acquires a door, a visitor, a seat and a declaration. The date belongs to the greeting."],
      ["tone","The other blank takes up the last word of the restored chapter and asks how it sounded. Now the change of colour belongs to Toby."],
      ["map","The question for which we already had the answer arrives after both restored chapters. Her eyes and his finger have different destinations."],
      ["complaint","A new interruption prevents the objections to Walter’s argument from being heard. The second account of a reckoning gone wrong belongs to Obadiah."],
      ["bull","Another question from Mrs Shandy frames the ending. Unlike the reply interrupted by the long account of Toby, Yorick’s answer arrives at once."],
    ]),
  ];
  const segments = cuts.map(([id,t0,t1,weight])=>({id,t0,t1,weight,mode:"linear"}));
  const ticks = [[114,"I · 114"],[1827,"1827"],[3505,"3505"],[3953,"3953"],[4148,"4148"],[4165,"4165"],[4223,"4223"],[5028,"II · 5028"],[7325,"7325"],[10273,"III · 10273"],[12712,"12712"],[15590,"IV · 15590"],[17738,"17738"],[19116,"19116"],[19451,"19451"],[19937,"19937"]].map(([n,label])=>tick(n,label,span(n)));
  const chronology = {
    basis:"Read in print order through four collected volumes. The sermon in I, XL–XLII and the displaced chapters in IV have extra space. Line numbers include the file header and blank lines.",
    uncertainty:"The axis measures print. The prisoner remains unnamed. Trim fears it is Tom, while Walter insists he is hearing a description. Only after the reading do we learn how the sermon came to be in Stevinus.",
    refs:[0],
  };
  return {name:"Who finishes the sermon?",note:"Trim drops the sermon at line 4150. Follow the repeated sentence and the change of reader in the enlarged interval. Compare Toby’s interrupted answer in I with the blank chapters in IV, which receive their scenes after LXXXIV.",
    geography:{chart:"timeline",archetype:"chronicle",calendar:"Collected I–IV · Lines in print",cartouche:[300,43],tracks,events,links,chronology,
      scale:{unit:"line",segments,xLeft:166,xRight:1344},axis:{label:"Printed lines · uneven intervals",ticks},
      dynamic:{defaultProjection:"reading",projections:["reading"],timeUnit:"Line",bookOrder:[S.title]},
      annotations:[]},
    limits:"Gutenberg 1079, collected volumes I–IV. Within the enlarged handover a line can hold part of a speech, a reaction and a return to the text. Distances measure no spoken duration. The two pairs of headings in IV keep their separate positions.",
    routes };
}
draw(S,"-timeline",sermon);
