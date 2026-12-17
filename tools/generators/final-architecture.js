// node tools/generators/final-architecture.js [data/final-architecture-VIEW]
// Three ways of following a signal. A scene's locator follows it to the
// visit, the chronicle and the drawing, even when their source lists differ.
const path = require("node:path");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { ring, round } = require("../kit/shapes");
const plates = require("../../data/plates/tchaikovsky.json");

const group = "final-architecture";
const shared = {
  title: "The Final Architecture", companion: group, author: "Adrian Tchaikovsky",
  category: "Science fiction", preview: [0, 0, 1400, 960]
};
const unique = values => [...new Set(values)];
const novels = [
  ["shards-of-earth", "Shards of Earth", "The Gamin’s missing years",
    "The English preview gives three intervals. Its second interval has no upper bound. Solace’s two visits and the author’s account of the peace have their own starting points."],
  ["eyes-of-the-void", "Eyes of the Void", "The reach of the Machine",
    "Havaer remembers the return in chapter one. Publishers Weekly locates the laboratory. SuperSummary supplies the Temple and the nursery. The intervening route remains unknown."],
  ["lords-of-uncreation", "Lords of Uncreation", "Two possible listeners",
    "Only chapter one fixes the exchange at Assur. SuperSummary and Publishers Weekly disagree about the Presence. The ending awaits confirmation in the novel."]
].map(([id, title, route, limits]) => ({id, title, route, limits}));
const [shards, eyes, lords] = novels;
const urls = book => plates[book.id].sources.map(([label, url]) => url);
const [, , preview, , , publisher] = urls(shards);
const [eyesGuide, havaer, eyesReview, eyesPublisher, author] = urls(eyes);
const [assur, lordsGuide, lordsReview] = urls(lords);
const scenes = new Map();
function scene(book, id, name, locator, sources, note) {
  assert(!scenes.has(id));
  scenes.set(id, {id, book, name, locator, sources, note});
}

scene(shards, "viewport", "Two views of Earth", "Grand Carrier · Solace at the viewport", [preview],
  "Solace saw Earth at the celebrations after the war. Forty years separate that sight from this one. In and out of suspension, she has lived through only a little over ten.");
scene(shards, "shuttle", "The shuttle leaves", "Wu Zhao · Clearance for docking", [preview],
  "From the Wu Zhao, Solace and her squad take a shuttle across to Lune. The station commemorates Earth’s lost moon.");
scene(shards, "ash", "Ash has a lead", "Lune Station · Dry dock gantry", [preview, author],
  "Solace asks Ash whether the Architects have been gone for forty years. Ash sends her a ship’s name and position. Tchaikovsky’s introduction gives fifty years since the war ended.");
scene(shards, "earth", "Earth falls", "History of the Gamin · Colonial reckoning", [preview],
  "The account turns back to Earth. The colonists of Amraji know what happened there and keep ships ready for flight.");
scene(shards, "departure", "The Gamin leaves", "History of the Gamin · Evacuation of Amraji", [preview],
  "Fifty-one years after Earth fell, four crew and over seven hundred passengers leave Amraji aboard the Gamin. Their destination is Roshu. They never arrive.");
scene(shards, "beacon", "An unheard beacon", "History of the Gamin · The missed Throughways", [preview],
  "The freighter strays from the Throughways. When it emerges back into real space, its distress call is too weak for anyone to hear.");
scene(shards, "found", "The Corps finds it", "History of the Gamin · Cartography Corps expedition", [preview],
  "Over seventy years pass between the evacuation and the discovery. The Cartography Corps reports the wreck and continues its search for new routes.");
scene(shards, "approach", "The signal is clear", "Vulture God · Return to real space", [preview],
  "Idris brings the Vulture God out of unspace close enough to hear the beacon. He steers sideways to line up the salvage vessel with the tumbling freighter.");
scene(shards, "salvage", "Over 122 years", "Vulture God · The Gamin’s history and Idris’s approach", [preview, publisher],
  "Add 51 years, over 70, then one to salvage. Pan Macmillan allows only eighty since Earth fell.");
scene(eyes, "drill", "Havaer scans the docks", "Chapter 1 · Drill 17 on Hismin’s Moon", [havaer],
  "As the Griper comes in to land, Havaer recognises the Vulture God among the ships at Drill 17.");
scene(eyes, "lux", "Three Intermediaries", "Chapter 1 · Havaer remembers Far Lux", [havaer],
  "Far Lux was the site of the meeting that ended the first war. Havaer remembers three Intermediaries meeting the Architects there.");
scene(eyes, "return", "Far Lux again", "Chapter 1 · Havaer on the first renewed attack", [havaer, eyesPublisher, author],
  "Havaer puts about half a century between the encounters at Far Lux. Pan Macmillan gives forty years of absence. The author’s description gives eighty years of peace. None fixes a date.");
scene(eyes, "ruins", "Arc Pallator", "Publishers Weekly · The investigation of Originator ruins", [eyesReview, eyesGuide],
  "The review gives Idris’s intended destination. In the guide he reaches the ruins, where he feels their pressure on unspace.");
scene(eyes, "temple", "Taken captive", "SuperSummary · The evacuation of Arc Pallator", [eyesGuide],
  "Emmaneth takes Idris from his first captors and carries him into the Temple. The Essiel send the building itself off the planet. The account leaves a gap before the laboratory.");
scene(eyes, "lab", "Criccieth’s Hell", "Publishers Weekly · The abduction and the laboratory", [eyesReview],
  "His captors bring Idris to a working Originator laboratory on Criccieth’s Hell. The review leaves the course of the journey open.");
scene(eyes, "machine", "The Machine", "Publishers Weekly · Observation from the laboratory", [eyesReview, eyesGuide],
  "Idris focuses the Machine from inside the laboratory. Unspace comes into view while the observer remains on Criccieth’s Hell.");
scene(eyes, "nursery", "A nursery", "SuperSummary · Idris and Ahab’s final dive", [eyesGuide],
  "In the guide, Idris and Ahab see where new Architects form. The masters remain beyond their sight. An attack here would strike the young.");
scene(eyes, "orbit", "A fragment rises", "SuperSummary · The failing installation", [eyesGuide],
  "Only later does part of the laboratory move. The guide describes Idris lifting a piece of the installation into orbit as radiation threatens the occupants.");
scene(lords, "warning", "Assur evacuates", "Chapter 1 · pp. 4–7, the Skipjack’s intercept", [assur],
  "Andecka arrived in time to warn Assur. Now Staven takes the Skipjack away from the planet to intercept the approaching Architect.");
scene(lords, "castigar", "A freighter calls", "Chapter 1 · pp. 5–6, Castigar transmission", [assur],
  "A Castigar transport offers room for two and a half million people. The limiting factor is time to get them aboard.");
scene(lords, "pair", "Two petitioners", "Chapter 1 · pp. 9–10 and 13–14, the joint appeal", [assur],
  "The Gran Brigitte catches up. Grave and Andecka agree on a strategy, then together try to make the Architect feel the life of Assur.");
scene(lords, "plea", "A plea in return", "Chapter 1 · p. 14, Andecka hears the Architect", [assur],
  "Andecka can understand the plea. She cannot tell whether the Architect is begging the two Intermediaries or its own masters.");
scene(lords, "evidence", "Grave tries again", "Chapter 1 · p. 14, the images from Assur", [assur],
  "Grave sends more of the planet’s life, including children’s drawings and plans for homes. The grief coming back overwhelms Andecka.");
scene(lords, "withdrawal", "The Architect goes", "Chapter 1 · p. 15, the break in contact", [assur],
  "The Architect withdraws into unspace. Grave helps Andecka find her way back. Neither the intended listener nor the masters’ motives become clear.");
scene(lords, "seat", "Aklu’s petition", "SuperSummary · Olli takes Aklu to the Seat of Record", [lordsGuide],
  "In the guide Aklu asks for a weapon. The answer is a small vessel called the Razor’s Edge.");
scene(lords, "estoc", "A false population", "SuperSummary · Olli’s return to Estoc", [lordsGuide],
  "Olli uses the Razor’s Edge to imitate a vast population in unspace. The signal draws the Architects to Estoc.");
scene(lords, "presence", "The Presence", "SuperSummary · Confrontation and epilogue · Publishers Weekly review", [lordsGuide, lordsReview],
  "The review identifies the Presence as the power behind the Architects. In the guide, Idris turns the Presence against the masters. Its epilogue has Andecka sense Idris within the Presence. The closing text still needs checking.");

// Assemble only the sources used in each view. Visits use the book’s own
// numbering, while timeline events and openable marks use the shared list.
function index(ids) {
  const sourcesFor = book => unique(ids.flatMap(id => {
    const row = scenes.get(id);
    return !book || row.book === book ? row.sources : [];
  }));
  const sources = sourcesFor();
  const books = novels.map(book => ({title:book.title, limits:book.limits, sources:sourcesFor(book), routes:[]}));
  const claim = id => {
    const {book, name, locator, note, sources:refs} = scenes.get(id);
    return {id, name, locator, note, books:[book.title], refs:refs.map(s => sources.indexOf(s))};
  };
  const combine = (from, to) => {
    const a = claim(from), b = claim(to);
    assert.deepEqual(a.books, b.books);
    return {books:a.books, locator:unique([a.locator, b.locator]).join(" · "), refs:unique([...a.refs, ...b.refs])};
  };
  return {sources, books, claim, combine};
}

function sky() {
  const pins = {
    shuttle: ["Wu Zhao", 104, 215, 28],
    ash: ["Lune Station", 354, 266, 28],
    departure: ["Amraji", 564, 200, 65],
    found: ["The Gamin", 1051, 185, -39],
    approach: ["Idris emerges", 1254, 304, 28],
    ruins: ["Arc Pallator", 156, 506, 78],
    temple: ["The Temple", 440, 485, 28],
    lab: ["Criccieth’s Hell", 1010, 485, 92],
    orbit: ["In orbit", 1220, 485, 28],
    warning: ["Assur", 164, 782, 80],
    pair: ["Intercept", 502, 732, 30],
    seat: ["Seat of Record", 825, 813, 32],
    estoc: ["Estoc", 1190, 742, 34]
  };
  const anchors = {}, settlements = {}, titles = {
    "Shards of Earth": [618, 64, 0, 23, "polity"],
    "Solace seeks Idris": [244, 156, 0, 16, "region"],
    "51 years after Earth": [565, 291, 0, 15, "region"],
    "Lost for over 70 years": [801, 178, 0, 16, "region"],
    "Over 122 years since Earth": [1060, 63, 0, 21, "polity"],
    "One year to salvage": [1028, 319, 0, 16, "region"],
    "Eyes of the Void": [317, 380, 0, 23, "polity"],
    "Emmaneth takes Idris": [375, 554, 0, 15, "region"],
    "Route unknown": [671, 481, 0, 19, "region"],
    "The Machine looks into unspace": [1008, 610, 0, 17, "region"],
    "Lords of Uncreation": [326, 654, 0, 23, "polity"],
    "Grave joins Andecka": [404, 822, 0, 17, "region"],
    "Who is the plea for?": [460, 873, 0, 20, "polity"],
    "Olli returns with the Razor’s Edge": [1042, 670, 0, 16, "region"],
    "A lure for the Architects": [1123, 877, 0, 18, "region"]
  };
  const name = id => pins[id][0];
  for (const [id, [label, x, y, dy]] of Object.entries(pins)) {
    anchors[id] = [x, y];
    settlements[label] = {at:anchors[id], offset:[0,dy], major:true};
  }
  const {sources, books} = index([...Object.keys(pins), "salvage", "machine", "plea"]);
  const visit = (key, id = key, item = id) => {
    const {book, name:label, locator, sources:refs, note} = scenes.get(id);
    const local = books[novels.indexOf(book)].sources;
    return {id:"signal/"+id, place:name(key), label, locator, refs:refs.map(s => local.indexOf(s)), note,
      ...(item && {links:[{label:scenes.get(item).name, hash:"#final-architecture-signals?item="+item}]})};
  };
  function route(i, name, note, visits) {
    books[i].routes.push({name, note, major:true, refs:unique(visits.flatMap(v => v.refs)), visits, stops:visits.map(v => v.place)});
  }
  route(0, "Solace’s shuttle", "The transfer from the Wu Zhao ends with a lead on Idris.", [
    visit("shuttle", "shuttle", null), visit("ash", "ash", null)
  ]);
  route(0, "The lost freighter", "The Gamin misses Roshu. Only its last departure and the place of discovery are known.", [
    visit("departure"), visit("found")
  ]);
  route(0, "The Vulture God", "A year after the Corps, Idris reaches the beacon.", [
    visit("approach", "approach", null), visit("found", "salvage")
  ]);
  route(1, "Idris under guard", "The Temple leaves Arc Pallator. The next known site is the laboratory. The lift into orbit follows the observation.", [
    visit("ruins"), visit("temple", "temple", null), visit("lab", "lab", "machine"), visit("orbit", "orbit", null)
  ]);
  route(2, "The Skipjack", "Andecka flies out from Assur. Grave catches up before they address the Architect.", [
    visit("warning", "warning", null), visit("pair", "pair", "plea")
  ]);
  route(2, "Olli’s return", "The guide follows a second appeal, this time for a weapon to bring back to Estoc.", [
    visit("seat", "seat", null), visit("estoc", "estoc", null)
  ]);
  const lanes = [], passages = [];
  function leg(a, b, via, label) {
    const ends = {from:name(a), to:name(b), directed:true};
    if (typeof via === "string") passages.push({...ends, break:via});
    else {
      passages.push({...ends, via, mode:"starship"});
      lanes.push({name:label, points:[anchors[a], ...via, anchors[b]], minZoom:1, kind:"hyperlane"});
    }
  }
  leg("shuttle", "ash", [[194,199],[296,219]], "Docking clearance");
  leg("departure", "found", "The Gamin strays from the Throughways. The history jumps to its discovery over seventy years later.");
  leg("approach", "found", [[1212,225],[1130,207]], "The distress call");
  leg("ruins", "temple", [[277,445],[358,449]], "The evacuation");
  leg("temple", "lab", "The review gives the destination of the abduction. Even the guide’s account of the Temple leaves the route open.");
  leg("lab", "orbit", [[1107,420],[1183,440]], "A piece of the laboratory");
  leg("warning", "pair", [[288,714],[387,705]], "The Skipjack");
  leg("seat", "estoc", [[948,827],[1073,805]], "The Razor’s Edge");
  const body = (id, r, tint) => ({name:name(id), at:anchors[id], r, kind:"terrestrial", tint});
  return {...shared, id:group, name:"Signals across the void", sources, books, anchors, places:{settlements, titles}, passages,
    note:"The rings at the Gamin suggest a distress call. The oval at Criccieth’s Hell marks the later lift into orbit. Open the laboratory to see what Idris can observe from the ground. The bottom pair of journeys follow different appeals. Positions, curves, sizes and colours are schematic. Each scene has its own scale.",
    geography:{
      chart:"stars", allEstimated:true, scale:{label:"Separate encounters · schematic distances"},
      core:anchors.found, lanes,
      arms:[[[25,594],[210,414],[345,398],[510,441],[678,654],[874,715],[1020,710],[1357,546]],
        [[1113,18],[1262,94],[1338,250],[1303,396]]],
      bodies:[body("departure",45,"#c4864d"), body("ruins",62,"#76a7a5"), body("lab",74,"#c96649"), body("warning",62,"#628dbe")],
      orbits:[...[49,68,88].map(r => ({center:anchors.found, r, kind:"zone"})), {center:anchors.lab,rx:210,ry:77}]
    }};
}

// Each segment counts selected moments in the telling. A remembered war
// cannot set the scale of a later abduction or of a moment of contact.
function chronicle() {
  const moments = [
    ["viewport", "signal", "40 years apart", "revelation"],
    ["shuttle", "motion", "Transfer"],
    ["ash", "voice", "Dry dock"],
    ["earth", "voice", "Retrospect", "apocalypse"],
    ["departure", "motion", "51 years later", "milestone"],
    ["beacon", "signal", "Off course"],
    ["found", "signal", "Over 70 years later", "discovery"],
    ["approach", "motion", "A year later"],
    ["salvage", "voice", "Since Earth", "revelation", "inferred"],
    ["drill", "signal", "Chapter 1"],
    ["lux", "voice", "First war"],
    ["return", "voice", "About 50 years later", "battle"],
    ["ruins", "motion", "The ruins"],
    ["temple", "motion", "Evacuation"],
    ["lab", "motion", "Abduction", "milestone"],
    ["machine", "signal", "Laboratory", "discovery"],
    ["nursery", "signal", "With Ahab", "revelation"],
    ["orbit", "motion", "After the dive"],
    ["warning", "motion", "Chapter 1"],
    ["castigar", "signal", "Pages 5–6"],
    ["pair", "voice", "Pages 9–14", "convergence"],
    ["plea", "voice", "Page 14", "revelation"],
    ["evidence", "signal", "Page 14"],
    ["withdrawal", "motion", "Page 15", "milestone"],
    ["seat", "voice", "The guide"],
    ["estoc", "signal", "Diversion"],
    ["presence", "voice", "Rival accounts", "revelation", "disputed"]
  ];
  const {claim, combine, sources, books} = index(moments.map(([id]) => id));
  const events = moments.map(([id, track, date, kind, certainty = "canonical"], i) => {
    const segment = scenes.get(id).book.id;
    return {...claim(id), track, date, t:i+1, readingOrder:i+1, segment, era:segment, major:!!kind, kind:kind || "milestone", certainty};
  });
  const segments = [], eras = [];
  novels.forEach((book, i) => {
    const rows = events.filter(e => e.segment === book.id);
    const range = {id:book.id, t0:rows[0].t-.5, t1:rows.at(-1).t+.5};
    segments.push({...range, mode:"linear", weight:rows.length, breakAfter:i<2});
    eras.push({...range, segment:book.id, label:book.route});
    books[i].routes.push({name:book.route, stops:rows.map(e => e.name), note:book.limits, refs:books[i].sources.map((_,j) => j)});
  });
  const tracks = [
    {id:"motion", label:"Passage", sublabel:"Who moves", kind:"thread", tint:"#206271"},
    {id:"signal", label:"Signals", sublabel:"What gets through", kind:"thread", tint:"#95602a"},
    {id:"voice", label:"Accounts", sublabel:"Who can tell", kind:"thread", tint:"#8b3245"}
  ];
  const link = (from, to, kind, label, note, certainty = "canonical") =>
    ({from, to, kind, label, shortLabel:label, note, certainty, ...combine(from, to)});
  const links = [
    link("ash","earth","retrograde","Back to Earth","After Ash’s message, the story looks back to the loss of Earth and the flight from Amraji."),
    link("departure","found","time-jump","Over 70 years","The freighter’s history passes over an interval longer than seventy years."),
    link("found","salvage","time-jump","One more year","The Cartography Corps found the Gamin a year before the salvage ship reached it."),
    link("drill","lux","retrograde","The first war","The ships at Drill 17 prompt a look back at the fate of Far Lux."),
    link("lab","machine","causal","From the lab","The Machine extends Idris’s sight while he remains on the planet."),
    link("machine","nursery","causal","A shared view","The guide credits Idris and Ahab with discovering the nursery together."),
    link("pair","plea","convergence","An answer","Both petitioners appeal. Andecka hears a plea in return."),
    link("seat","estoc","causal","The false signal","The gift secured by Aklu lets Olli simulate an enormous population.")
  ];
  const note = "Read the novels from left to right. Solace’s forty years measure two views of Earth. The Gamin’s history then takes us back to Earth’s destruction. At Drill 17 Havaer remembers two encounters at Far Lux. At Assur Andecka has only moments to interpret an answer.";
  const ticks = [["viewport","Solace"],["departure","Amraji"],["salvage","Salvage"],["lux","Far Lux"],
    ["temple","Temple"],["nursery","Nursery"],["warning","Assur"],["withdrawal","Departure"],["presence","Ending"]]
    .map(([id,label]) => {
      const {segment, t} = events.find(e => e.id === id);
      return {segment, t, label, major:true};
    });
  return {...shared, id:group+"-timeline", name:"How long was the silence?", sources, books, note,
    geography:{chart:"timeline", archetype:"chronicle", cartouche:[700,40], calendar:"Order of the telling",
      chronology:{basis:note, refs:sources.map((_, i) => i),
        uncertainty:"Steps count selected passages. The Gamin’s disappearance exceeds seventy years by an unknown amount. Havaer’s estimate and the two advertised intervals cannot fix a return date. The closing account follows a guide."},
      scale:{unit:"passage", xLeft:168, xRight:1340, breakGap:27, segments}, tracks, events, eras, axis:{ticks}, links,
      annotations:[
        {at:[204,190],width:277,title:"A lower bound",text:"Earth fell 51 years before the flight. Add over 70 years to discovery and one more to salvage. The publisher allows only eighty in all."},
        {at:[644,712],width:224,title:"Three ways of counting",text:"Havaer recalls about fifty years between encounters. The publisher gives forty years of absence. The author gives eighty of peace."},
        {at:[1110,190],width:210,title:"The unanswered question",text:"Andecka understands the Architect. She still cannot tell who should have heard it."}
      ]}};
}

// The ruler is interrupted, the lens widens and the reply divides. These
// are three different kinds of reach, with no common scale or flight path.
function signals() {
  const {sources, books, claim, combine} = index(["earth","departure","found","salvage","ruins","lab","machine","nursery",
    "pair","plea","withdrawal","presence"]);
  const spec = [];
  let current = shards;
  const add = m => spec.push({books:[current.title], ...m});
  const text = (x,y,text,size,style="label",tint="ink") => add({mark:"text", at:[x,y], text, size, style, tint});
  const points = pts => pts.map(p => p.map(round));
  const rule = (pts,tint="ink",weight=1.5,line="solid") => add({mark:"rule", points:points(pts), tint, weight, line});
  const wash = (pts,tint,weight=1.5) => add({mark:"shape", points:points([...pts,pts[0]]), fill:tint, tint, weight});
  function card(id, x,y,w, title, text, tint, size=24, src=id, shape="plain", h=66) {
    add({mark:"card", ...claim(src), id, name:id===src ? scenes.get(src).name : title,
      box:[x-w/2,y-h/2,w,h], title, text, tint, size, shape});
  }
  function edge(from,to,src,dst,name,note,line="solid",tint="teal",arrow="end") {
    add({mark:"link", id:from+"-"+to, from, to, ...combine(src,dst), name, note, tint, line, weight:3, arrow});
  }

  text(210,78,shards.title,17,"heading");
  text(210,118,"How long since Earth?",31,"title","blue");
  text(1139,80,"Pan Macmillan gives eighty years",19,"caption");
  text(1139,114,"The wreck rules that out",25,"title","red");
  // Intervals are named brackets. The gap belongs inside the middle bracket.
  const bracket = (x1,x2) => rule([[x1,232],[x1,214],[x2,214],[x2,232]],"blue",2.5);
  bracket(108,348);
  rule([[348,232],[348,214],[622,214]],"blue",2.5);
  rule([[652,214],[718,214],[718,232]],"blue",2.5);
  for (const x of [626,640]) rule([[x,222],[x+9,206]],"red",3.5);
  bracket(718,913);
  text(228,199,"51 years",24,"title","blue");
  text(532,199,"Over 70 years",28,"title","red");
  text(815,199,"One year",22,"title","blue");
  for (const [x,shape] of [[108,"cross"],[348,"square"],[718,"ring"],[913,"diamond"]])
    add({mark:"dot",shape,tint:"blue",at:[x,241],r:6});
  card("earth",108,286,150,"Earth falls","The starting point","blue");
  card("departure",348,286,240,"Amraji","The Gamin leaves","blue");
  card("found",718,286,195,"The Corps","Finds the wreck","blue");
  card("arrival",913,286,178,"Vulture God","Idris arrives","blue",24,"salvage");
  card("salvage",1185,244,347,"Over 122 years","From Earth’s fall to salvage","red",43,"salvage","round",95);

  current = eyes;
  text(209,387,eyes.title,17,"heading");
  text(209,425,"How far can Idris see?",31,"title","teal");
  card("ruins",172,520,226,"Arc Pallator","The planned inquiry","teal",28);
  for (const x of [320,339]) rule([[x,548],[x+20,490]],"ink",2.5);
  text(340,586,"Route unknown",19,"caption");
  card("lab",492,519,237,"Criccieth’s Hell","His captors bring him here","teal",29);
  card("machine",735,518,195,"The Machine","Idris looks out","teal",27,"machine","round",83);
  // A biconvex lens with a fan opening onto the nursery, all in section.
  const arc = Array.from({length:21},(_,i) => [895 + 27*Math.sin(Math.PI*i/20),406+i*11.2]);
  wash([...arc,...arc.slice(1,-1).reverse().map(([x,y]) => [1790-x,y])],"teal",2);
  for (const s of [-1,1]) {
    rule([[832,518+s*17],[873,518+s*49],[919,518+s*49],[1320,518+s*113]],"teal",2);
    rule([[838,518+s*9],[871,518+s*36],[921,518+s*36],[1306,518+s*89]],"teal",1);
  }
  text(1139,401,"Unspace",20,"heading","teal");
  for (const [w,h] of [[134,57],[147,66]]) rule([...ring(1154,518,w,h,72),[1154+w,518]],"violet",1.5);
  card("nursery",1154,518,210,"The nursery","Idris and Ahab see the young","violet",29);
  text(698,608,"The observer stays in the laboratory",21,"caption","teal");

  current = lords;
  text(222,681,lords.title,17,"heading");
  text(222,721,"Who is the plea for?",31,"title","violet");
  card("andecka",157,787,180,"Andecka","Aboard the Skipjack","teal",25,"pair");
  card("grave",157,883,180,"Grave","Aboard the Gran Brigitte","teal",25,"pair");
  // Facets surround the answering mind. Both dotted alternatives are
  // addressed from that same mind. Neither continues into the ending.
  const crystal = [[351,837],[392,759],[501,738],[610,759],[651,837],[594,909],[409,909]];
  wash(crystal,"violet",2);
  rule([[351,837],[397,790],[501,738],[606,790],[651,837],[575,880],[409,909],[397,880],[351,837]],"violet",1);
  rule([[392,759],[397,790],[606,790],[610,759]],"violet",1);
  rule([[409,909],[429,879],[575,880],[594,909]],"violet",1);
  card("plea",501,834,236,"The Architect","Andecka hears it plead","violet",32);
  card("listeners",830,786,250,"Intermediaries?","Andecka and Grave","violet",26,"plea");
  card("masters",830,883,250,"Its masters?","Their motives remain hidden","violet",26,"plea");
  edge("andecka","plea","pair","plea","Andecka appeals","Andecka tries to make the Architect aware of the people below.");
  edge("grave","plea","pair","plea","Grave joins her","Grave and Andecka make a joint appeal.");
  edge("plea","listeners","plea","plea","The two petitioners?","Hearing a reply need not mean it was intended for them.","dotted","violet","none");
  edge("plea","masters","plea","plea","The masters?","Andecka considers another audience. She cannot decide between them.","dotted","violet","none");
  rule([[980,704],[980,912]],"ink",1);
  card("withdrawal",1171,751,326,"Contact breaks","The Architect withdraws","violet",29);
  card("presence",1171,862,326,"The Presence","The ending in two accounts","ink",27,"presence","page",83);
  return {...shared, id:group+"-signals", name:"At the limit of sight", sources, books,
    note:"The brackets give durations in words. The break leaves room for the unknown years. The lens shows what Idris can see. At Assur two voices meet a single mind. Either dotted line might carry its reply. Open the Presence to compare accounts of the ending.",
    geography:{chart:"diagram", archetype:"board", preferDark:true, cartouche:[700,97],
      subtitle:"A wreck, a lens and a plea", spec}};
}

// The graphic novel has a different author credit and three short, separated
// previews. Keep its claims apart from the trilogy even where the aliens recur.
const child = group + "-child";
const comic = {...shared, title:"Salvation’s Child", author:"Adrian Tchaikovsky and Mike Collins"};
const [, opening, breach, designs] = urls({id:"salvations-child"});
const castigar = "https://screenrant.com/salvations-child-adrian-tchaikovsky-graphic-novel-preview/";
const panels = {
  siren: ["The siren", "Page 7 · panels 1–2",
    "One long sound runs over the gutters. It has already begun in the first panel, while the woman’s eyes are still shut.", opening],
  waking: ["Eyes open", "Page 7 · panels 2–7",
    "The woman opens her eyes, grabs her pack and joins a crowd in flight. The sound continues across the bottom panel.", opening],
  loss: ["Earth falls", "Pages 8–9 · upper caption",
    "Ships lift off in the picture. The caption looks back fifty years to the Architect that reshaped Earth.", opening],
  refuge: ["A first refuge", "Pages 8–9 · lower caption",
    "The survivors scatter among colonies in the Solar System. The caption gives no individual ship’s course.", opening],
  worlds: ["Mars and Titan", "Page 10 · panel 1",
    "The Architects reach the colonies on Mars and Titan thirty-five years before the opening evacuation. The caption names both worlds together.", opening],
  outward: ["The nearer stars", "Page 10 · panels 2–5",
    "People flee to colonies around nearby stars. The picture follows a woman towards a ship. The captions leave the destinations unnamed and the pursuit unexplained.", opening],
  invitation: ["Two berths?", "Pages 35 and 37 · bar and final panel outside the classroom",
    "A request for work aboard ship includes a second berth. On page 37 the woman calls Xavi by name and asks how she would like to live on a spaceship.", castigar],
  contract: ["A liaison", "Pages 38–39 · the introduction and Hermes’s explanation",
    "Hermes introduces himself as the Castigar ship’s quartermaster. The Parthenon has hired the ship to move refugees. The new job is to talk to them.", castigar],
  translation: ["A voice for humans", "Pages 39–40 · the captain’s greeting and the first panel on page 40",
    "The captain’s greeting sounds strange. Hermes explains that the translator turns Castigar visual signals into sounds humans can hear.", castigar],
  years: ["Three years", "Page 40 · right panel",
    "A ship rises. The caption looks ahead to three years with the Castigar. It leaves the interval to the next preview open.", castigar],
  window: ["At the window", "Page 59 · panel 1",
    "The girl calls to her mother with her hand against the window. Beyond the glass the reader can see stars.", breach],
  warning: ["The child warns", "Page 59 · panel 2",
    "The view closes in on the girl’s eyes. She warns that others are coming without naming them. We still cannot see what she fears.", breach],
  report: ["A breach in unspace", "Page 59 · panel 3",
    "A crew member wearing a headset reports a major breach in unspace. Behind her, the girl falls backwards. The report names the disturbance alone.", breach],
  reveal: ["An Architect", "Page 60 · full page",
    "Four ships look tiny against the jagged form below them. A single shout identifies an Architect. One panel and a page turn separate the warning from this view.", breach],
  order: ["Xavi’s name", "Page 61 · panel 1",
    "The crew readies the mass loom. Clarion receives an order to get the civilians off the ship. A woman runs, calling Xavi’s name. The panel gives no destination.", breach],
  brace: ["Brace for the loom", "Page 61 · panel 2",
    "The woman holds the child as a crew member warns them to brace for the mass loom. The firing is still to come in this panel.", breach],
  question: ["An unfinished question", "Page 61 · panel 3",
    "A crew member tells the mother that her daughter knew of the approach. The question about how she knew breaks off.", breach],
  sound: ["A burst of sound", "Page 61 · panel 4",
    "A sound stretches across the orange panel. Three faces contort beneath the lettering. For a moment no one speaks.", breach],
  again: ["The question returns", "Page 61 · panel 5",
    "The mother carries her daughter away. The crew member asks again how the girl knew. The preview ends before anyone answers.", breach],
};
function excerpt(id, name, sources, limits) {
  const book = {title:comic.title, limits, sources, routes:[]};
  const claim = key => {
    const [name, locator, note, url] = panels[key];
    assert(sources.includes(url));
    return {id:key, name, locator, note, refs:[sources.indexOf(url)], books:[book.title]};
  };
  return {base:{...comic, id, name, books:[book], sources, note:limits}, book, claim};
}

function warningBoard() {
  const {base, claim} = excerpt(child, "One page turn", [breach, designs],
    "Read down page 59, across the single picture on page 60, then down page 61. The balloons paraphrase the speakers. The lower strip follows what we see. Open the last picture for the family names. Only pages 59–61 of the preview appear here.");
  const spec = [];
  const add = mark => spec.push({books:[comic.title], ...mark});
  const text = (x,y,text,size,tint,style="label") => add({mark:"text", at:[x,y], text, size, tint, style});
  const rule = (points,tint="ink",weight=1.5) => add({mark:"rule", points, tint, weight});
  const closed = (pts,tint,weight=1.5) => add({mark:"shape", points:[...pts,pts[0]], tint, fill:tint, weight});
  const words = (row,x,y,w,title,size,tint) => add({mark:"card", ...row, shape:"plain", title,
    box:[x-w/2,y-54,w,108], size, tint});
  const balloon = (id,x,y,title,caption,tint,flip=false) => {
    // A tail on the lower left or right distinguishes successive speakers.
    add({mark:"shape", at:[x,y], flip, tint, fill:tint, weight:2.5,
      path:"M -27 61 Q -78 62 -115 93 L -95 52 C -186 20 -167 -67 0 -67 C 208 -67 206 65 -27 61 Z"});
    words(claim(id),x,y-10,276,title,29,tint);
    text(x,y+29,caption,20,tint,"caption");
  };
  text(222,85,"Page 59",22,"blue","heading");
  text(222,135,"First the child",41,"blue");
  text(1178,85,"Page 61",22,"violet","heading");
  text(1178,135,"Back to the child",41,"violet");
  for (const x of [419,981]) {
    rule([[x,55],[x,718]],"ink",1.1);
    rule([[x+6,55],[x+6,718]],"ink",1.1);
  }
  balloon("window",215,243,"She calls out","To her mother","blue");
  balloon("warning",232,428,"They are coming","The girl gives a warning","blue");
  balloon("report",215,613,"A breach","In unspace, says the crew","teal",true);

  // Like a single splash page between two sequences of panels. Each pair of
  // facets shares a point and an inner edge. No outlines come from the art.
  text(700,211,"Page 60",22,"red","heading");
  const facet = (k,rx,ry) => {
    const angle = Math.PI*k/9;
    return [round(700+rx*Math.cos(angle)),round(466+ry*Math.sin(angle))];
  };
  for (let i=0; i<18; i++) {
    const root = k => facet(k,163,94);
    const point = facet(i+0.37, i%2 ? 252 : 211, i%2 ? 208 : 161);
    closed([root(i),point,root(i+1)],i%3 ? "blue" : "teal",2.2);
    rule([root(i+.5),point],"blue",1.5);
  }
  const rim = Array.from({length:36},(_,i) => facet(i/2,163,94));
  closed(rim,"red",3);
  words(claim("reveal"),700,488,250,"An Architect",43,"red");
  text(700,450,"A shout gives it a name",22,"red","caption");
  text(700,713,"One panel fills the page",25,"ink","caption");

  balloon("order",1182,243,"Xavi’s name","Her mother calls","violet",true);
  balloon("question",1165,428,"How did she…","A crew member breaks off","teal");
  balloon("again",1182,613,"How did she know?","The question returns","teal");
  rule([[52,752],[1348,752]],"ink",2);
  const strip = (x,id,title,caption,note,locator,refs=[0]) => {
    words({id,name:title,note,locator,refs},x,828,328,title,30,"ink");
    text(x,875,caption,23,"ink","caption");
  };
  strip(221,"stars","Stars through glass","The danger stays out of sight",
    "Both the first and the last panel show part of the window. The reader can see no approaching figure through it.", "Page 59 · panels 1 and 3");
  strip(700,"ships","Four small ships","Spines fill the space below",
    "The four ships give a sense of scale. Tchaikovsky compares the spines to crystal peaks in his notes for Collins.", "Page 60 · full page and the creators’ notes on the Architect",[0,1]);
  strip(1179,"family","Mother and child","She lifts the girl away",
    "The woman carries the girl away in the last panel. The character notes identify Marta Torino and her daughter Xavienne. Xavi is the name called at the top of the page.", "Page 61 · panels 1 and 5 and the Torino character sketches",[0,1]);
  return {...base, geography:{chart:"diagram", archetype:"board", preferDark:true,
    cartouche:[700,95], subtitle:"Comixology preview · pages 59–61", spec}};
}

// The captions tell a collective history. Both attacks on colonies occupy
// one caption. The two places belong in the same zone, never on a route
// from Mars to Titan, or on a personal itinerary assigned to the child.
function flights() {
  const {base, book, claim} = excerpt(child+"-flight", "Two flights from home", [opening],
    "On pages 8–10 the two captioned attacks take us back fifty and thirty-five years from the opening evacuation. Read the curves as waves of flight. The central oval groups the two colonies named together. Positions, sizes and colours are schematic. We know no course for a single ship.");
  const anchors = {loss:[202,471], refuge:[705,471], outward:[1185,471], mars:[659,246], titan:[759,689]};
  const visits = (place, key) => {
    const {name:label, locator, note, refs} = claim(key);
    return {id:"flight/"+key, place, label, locator, note, refs,
      links:[{label, hash:"#"+child+"-timeline?event="+key}]};
  };
  const passages = [], lanes = [], settlements = {};
  function wave(name,note,first,last,via) {
    const stops = [first.place, last.place];
    book.routes.push({name,note,stops,major:true,visits:[first,last],refs:[0]});
    passages.push({from:first.place,to:last.place,via,directed:true,mode:"starship"});
    lanes.push({points:[settlements[first.place].at,...via,settlements[last.place].at],minZoom:1});
  }
  const colony = "Solar colonies", stars = "Nearer stars";
  settlements.Earth = {at:anchors.loss,offset:[0,145],major:true};
  settlements[colony] = {at:anchors.refuge,offset:[0,35],major:true};
  settlements[stars] = {at:anchors.outward,offset:[0,40],major:true};
  wave("Across the Solar System","The survivors flee Earth for colonies in the same system. The caption names no landing site.",
    visits("Earth","loss"),visits(colony,"refuge"),[[373,368],[557,377]]);
  wave("Beyond the Solar System","After an attack on two colonies the survivors flee again. No particular star gets a name.",
    visits(colony,"worlds"),visits(stars,"outward"),[[887,580],[1040,575]]);
  const titles = {
    "Fifty years before the alarm":[224,205,0,22,"polity"],
    "An Architect remakes Earth":[218,253,0,18,"region"],
    "First flight":[422,327,0,20,"region"],
    "Thirty-five years before":[714,68,0,22,"polity"],
    "Two colonies under attack":[714,108,0,18,"region"],
    "Mars":[659,329,0,24,"polity"],
    "Titan":[759,768,0,24,"polity"],
    "Second flight":[962,633,0,20,"region"],
    "Beyond the Sun":[1179,215,0,23,"polity"],
    "The pursuit continues":[1179,265,0,18,"region"],
    "Pages 8–9":[194,770,0,20,"polity"],
    "The survivors scatter":[194,813,0,19,"region"],
    "Page 10":[1169,768,0,20,"polity"],
    "No star gets a name":[1169,813,0,19,"region"],
    "One evacuation recalls two earlier attacks":[701,890,0,19,"region"]
  };
  return {...base,anchors,passages,places:{settlements,titles},
    geography:{chart:"stars",allEstimated:true,scale:{label:"Opening preview · pp. 8–10 · schematic"},
      core:anchors.outward,lanes,
      arms:[[[55,675],[241,683],[423,560],[566,311],[806,200],[1011,267],[1292,571]],
        [[337,768],[563,640],[836,681],[1018,853],[1330,850]]],
      orbits:[{center:anchors.refuge,rx:217,ry:345,angle:-13,kind:"zone"},
        {center:anchors.loss,r:158,kind:"zone"},{center:anchors.outward,r:157,kind:"zone"}],
      bodies:[{name:"Earth",at:anchors.loss,r:119,kind:"terrestrial",tint:"#5884ac"},
        {name:"Mars",at:anchors.mars,r:61,kind:"terrestrial",tint:"#cf7353"},
        {name:"Titan",at:anchors.titan,r:52,kind:"moon",tint:"#cf954b"}]}};
}

function alarms() {
  const {base, book, claim} = excerpt(child+"-timeline", "Who sounds the alarm?", [opening,castigar,breach],
    "The opening siren sounds before a woman opens her eyes. In the later emergency a child speaks before the crew. Follow selected moments in reading order. The breaks skip pages outside the three previews.");
  const readings = [
    ["alarm","A public alarm · pp. 7–10",[
      ["siren","sound","Page 7","milestone"],
      ["waking","family","Page 7"],
      ["loss","caption","50 years earlier","apocalypse"],
      ["refuge","caption","Pages 8–9"],
      ["worlds","caption","35 years earlier","battle"],
      ["outward","caption","Page 10"]
    ]],
    ["ship","Work aboard ship · pp. 35–40",[
      ["invitation","family","Pages 35 and 37","milestone"],
      ["contract","speech","Pages 38–39"],
      ["translation","sound","Pages 39–40"],
      ["years","caption","Page 40","milestone"]
    ]],
    ["warning","A private warning · pp. 59–61",[
      ["window","family","Page 59 · 1"],
      ["warning","family","Page 59 · 2","milestone"],
      ["report","speech","Page 59 · 3","discovery"],
      ["reveal","sound","Page 60","revelation"],
      ["order","family","Page 61 · 1"],
      ["brace","speech","Page 61 · 2"],
      ["question","speech","Page 61 · 3"],
      ["sound","sound","Page 61 · 4"],
      ["again","speech","Page 61 · 5","milestone"]
    ]]
  ];
  const events = [], segments = [], eras = [], ticks = [];
  const tick = {siren:"Siren", loss:"Earth", worlds:"Colonies", invitation:"Offer", years:"Launch",
    warning:"Warning",reveal:"Shout",question:"Question",again:"Again"};
  for (const [segment,label,rows] of readings) {
    const t0 = events.length+.5;
    for (const [key,track,date,kind] of rows) {
      const t = events.length+1;
      events.push({...claim(key), t, readingOrder:t, segment, era:segment, track, date,
        major:!!kind, kind:kind || "milestone", certainty:"canonical"});
      if (tick[key]) ticks.push({segment,t,label:tick[key],major:true});
    }
    const range = {id:segment,t0,t1:events.length+.5};
    segments.push({...range,mode:"linear",weight:rows.length,breakAfter:segment!=="warning"});
    eras.push({...range,segment,label});
  }
  book.routes.push({name:"Three glimpses", note:base.note, stops:events.map(e=>e.name),refs:[0,1,2]});
  const tracks = [
    ["caption","Captions","Past and future","#944027"],
    ["family","Family","Mother and child","#78345f"],
    ["sound","Sound","Siren, shout, blast","#255383"],
    ["speech","Crew","Orders and reports","#246055"]
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  const link = (from,to,label,note,kind="foreshadow") => {
    const a = claim(from), b = claim(to);
    return {from,to,label,shortLabel:label,note,kind,books:a.books,locator:a.locator+" · "+b.locator,
      refs:unique([...a.refs,...b.refs]),certainty:kind==="retrograde" ? "canonical" : "inferred"};
  };
  const links = [
    link("siren","loss","A look back","The same alarm carries over the page turn. The caption takes us back to the loss of Earth.","retrograde"),
    link("warning","reveal","One turn","A breach report comes between the girl’s warning and the picture that names the danger.")
  ];
  return {...base,geography:{chart:"timeline",archetype:"chronicle",cartouche:[700,40],calendar:"Order of the panels",
    chronology:{basis:"The captions on pages 8–10 measure backwards from the opening alarm. Page 40 looks ahead to three years with the Castigar. On pages 59–61 a single page turn separates the warning from the sight of the Architect.",
      uncertainty:"Spacing counts selected moments. The excerpts leave two gaps and give no date for Xavi’s warning.",refs:[0,1,2]},
    scale:{unit:"moment",xLeft:161,xRight:1330,breakGap:34,segments},eras,axis:{ticks},tracks,events,links,
    annotations:[
      {at:[194,170],width:227,title:"Two past attacks",text:"The captions look back fifty years to Earth and thirty-five to Mars and Titan."},
      {at:[551,292],width:205,title:"Three years ahead",text:"The stay with the Castigar has a length. The warning has no date."},
      {at:[825,243],width:220,title:"No captions",text:"The opening captions reach across decades. Pages 59–61 give us voices and a burst of sound."},
      {at:[1122,416],width:207,title:"Two calls",text:"At the window the girl calls to her mother. After the page turn her mother calls for her."},
      {at:[289,598],width:204,title:"Across the gutters",text:"The siren carries over from seven separate panels to a single picture across two pages."},
      {at:[207,801],width:225,title:"A crowd in flight",text:"The captions explain why people are running. We hear no announcement from a crew."}
    ]}};
}

for (const make of [sky,chronicle,signals,warningBoard,flights,alarms]) {
  const sheet = make();
  if (process.argv[2] && path.basename(process.argv[2]) !== sheet.id) continue;
  const out = process.argv[2] || path.join(__dirname,"../../data",sheet.id);
  const {spec} = writeSheet(out, sheet);
  if (sheet.anchors) {
    // The kit validates resolved points. Keep their keys in the source
    // files so that moving a pin moves its beacon, body and lanes with it.
    const keys = new Map(Object.entries(sheet.anchors).map(([key,value]) => [value,key]));
    const asAnchors = value => JSON.parse(JSON.stringify(value, (k,v) => keys.get(v) ?? v));
    writeJSON(spec, {...JSON.parse(fs.readFileSync(spec,"utf8")), anchors:sheet.anchors});
    writeJSON(path.join(out,"places.json"),asAnchors(sheet.places));
    const {geography, sources, note} = sheet;
    writeJSON(path.join(out,"geography.json"),asAnchors({sources, note, ...geography}));
  }
  const {bytes,limit} = weigh(spec);
  assert(bytes < limit);
  console.log(sheet.id, bytes);
}
