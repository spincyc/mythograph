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

for (const make of [sky,chronicle,signals]) {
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
