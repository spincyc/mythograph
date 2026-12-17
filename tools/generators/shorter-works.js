// node tools/generators/shorter-works.js [data/shorter-works[-VIEW]]
// Each title is independent. A name shared across two views means the same book.
const { join, basename } = require("node:path");
const { readFileSync } = require("node:fs");
const { writeJSON, writeSheet } = require("../kit/write");
const { compile } = require("../data");
const { plateLimit } = require("../build");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const plates = require("../../data/plates/shorter.json");
const readings = require("../../data/works/shorter.json");
const group = "shorter-works";

const claim = (id, name, locator, note, refs = [0]) => ({ id, name, locator, note, refs });
const round = points => points.map(p => p.map(K.round));
const rect = (x, y, w, h) => K.box(x, y, w, h);
const oval = (x, y, rx, ry = rx) => K.ring(x, y, rx, ry, 48);

function board() {
  const spec = [];
  const mark = m => spec.push(m);
  const text = (x, y, text, size, style = "label", tint, anchor) =>
    mark({ mark: "text", at: [x, y], text, size, style, tint, anchor });
  const line = (points, weight = 1.5, tint, line) => mark({ mark: "rule", points: round(points), tint, weight, line });
  const shape = (points, fill, tint, weight = 1.5, extra) =>
    mark({ mark: "shape", points: round([...points, points[0]]), fill, tint, weight, ...extra });
  function drawing(part, fill) {
    for (const s of part.structures) shape(s.points, s.kind === "roof" ? "ink" : fill, "ink", 1.6);
    for (const l of part.lines) line(l.points, Math.min(4, Math.max(1.2, l.weight)));
  }
  const card = (box, title, size, evidence, tint, shape = "plain", text) =>
    mark({ mark: "card", box, title, size, shape, tint, text, ...evidence });
  const dot = (at, r, evidence, tint, shape = "circle") => mark({ mark: "dot", at, r, shape, tint, ...evidence });
  const link = (from, to, evidence, tint, opt = {}) =>
    mark({ mark: "link", from, to, weight: 3, arrow: "end", tint, ...evidence, ...opt });
  return { spec, mark, text, line, shape, drawing, card, dot, link };
}

// A transaction has two answers. The later glimpse across the desk belongs
// below the break, without any line from the city records to the hotel.
function spew() {
  const { spec, text, line, shape, drawing, card, link } = board();
  text(844, 93, "A design has a history.", 51, "title");
  text(844, 145, "Where is the wearer?", 33, "caption", "red");
  text(212, 292, "Demosphere", 20, "heading");
  text(565, 292, "BodyMod", 20, "heading");
  for (const i of [2, 1, 0]) {
    const x = 69 + i * 9, y = 353 - i * 9;
    shape(rect(x, y, 270, 144), "paper", "ink", 1.5);
    for (const dy of [18, 27, 118, 127]) line([[x + 18, y + dy], [x + 251, y + dy]], 1, "ink", "dotted");
  }
  card([83, 385, 244, 78], "One tattoo", 39, claim("profile", "Stark reads a profile",
    "Demosphere · late in the cubicle", "Stark scans the wearer’s past purchases. Among the visits to BodyMod he finds a tattoo and a design number."));
  shape(oval(565, 425, 94), "gold", "ink", 3);
  shape(oval(565, 425, 86), "paper", "gold", 2);
  card([486, 378, 158, 94], "P879", 60, claim("number", "Design P879", "BodyMod · graphical database",
    "Stark can look up the same number twice, once for a credit and once for the story of its success. He has yet to leave his cubicle."));
  link("profile", "number", claim("lookup", "A number to look up", "Demosphere · profile and BodyMod",
    "The transaction points to a design available through the Spew."), "ink", { weight: 4 });
  for (const [y, town, question, detail, id, note, tint] of [
    [285, "Ketchikan", "Who drew it?", "Ray Troll · 1991", "credit",
      "The copyright credit names Ray Troll of Ketchikan, Alaska. The town belongs to the artist.", "teal"],
    [520, "Seattle", "Where did it catch on?", "The music scene", "market",
      "BodyMod traces the first wave of enthusiasm to Seattle’s music scene. That leaves the place of purchase open.", "red"],
  ]) {
    const loc = "BodyMod · " + (id === "credit" ? "artist credit" : "market research");
    text(1110, y - 77, question, 28, "caption", tint);
    card([907, y - 55, 406, 110], town, 53, claim(id, town, loc, note), tint, "page", detail);
    link("number", id, claim(id + "-search", "P879 · " + detail, loc, note), tint,
      { bend: "elbow", via: [[790, 425], [790, y]], weight: 4 });
  }
  line([[68, 607], [1332, 607]], 2, "ink", "dashed");
  text(307, 653, "After the lookup", 20, "heading");
  card([98, 681, 418, 74], "Stark rolls up a sleeve", 37, claim("desk", "Stark at reception",
    "Hotel · forearm on the counter", "Stark lets the clerk see the skull and crossed fish, then hides how fresh his own tattoo is."));
  shape(rect(590, 620, 220, 161), "ink", "ink", 4);
  for (const turn of [-28, 28]) drawing(F.fish(700, 730, { scale: 3.7, turn, flip: turn > 0 }), "paper");
  shape(K.smooth([[654, 662], [671, 634], [727, 634], [746, 662], [737, 691], [724, 697],
    [721, 715], [679, 715], [676, 697], [663, 691]], 5, true), "paper", "ink", 3);
  for (const x of [680, 720]) shape(oval(x, 672, 11, 9), "ink", "ink", 4);
  line([[695, 692], [700, 683], [705, 692]], 3);
  for (const x of [690, 700, 710]) line([[x, 704], [x, 715]], 2);
  text(1085, 653, "Room 707", 20, "heading");
  card([884, 681, 402, 74], "The clerk’s slogan", 37, claim("clerk", "The tattoo close up",
    "Room 707 · comparison of tattoos", "Stark can now read the spawning slogan on the clerk’s tattoo. What seemed a spontaneous sign of kinship took preparation."));
  // Later evidence from the train and the hotel.
  card([69,529,322,64],"The evening job",28,claim("job","Where the clerk works","Train journey · SRVX and the hotel chains",
    "On the train Stark reviews the chain of ownership down to Kensington Place Columbus Circle and the evening shift. That is how he identifies a place to go. Neither of the BodyMod searches gives him this address."),"teal","page","Kensington Place · evening desk");
  card([469,529,334,64],"Whose reservation?",27,claim("fax","The room on the fax","Hotel · guitarist at the desk and Marie’s fax",
    "His own confirmation names room 707. Stark sees Evan register a guitarist there under Stark’s name. A record that looks perfectly specific points to the wrong occupant."),"red","page","Stark’s name · another guest");
  line([[72,792],[1328,792]],1.5);
  // The final evidence is the gap between recording and participating.
  card([66,817,257,83],"Robobar",31,claim("drinks","A tab in another name","Room 707 · first look at the Robobar transcript",
    "From his actual room Stark reads off four beers, two waters and a cocktail. The drinks will register on his profile. The transcript cannot tell him which person opened the bar."),"gold","box","Charges to Stark");
  card([397,817,260,83],"Two directions",28,claim("traffic","An unexpected broadcast","Room 707 · traffic monitor after the elevator log",
    "After following the clerks from the lobby to the lift, Stark notices that room 707 sends data as well as receiving it. He guesses there are similar parties elsewhere. He still cannot read the traffic."),"teal","plain","Encrypted traffic");
  link("drinks","traffic",claim("logs","Two kinds of record","Hotel · bar, elevator and network records",
    "The account and the data feed register on the same profile. The volume is easy to see. The meaning of the exchange remains hidden."),"gold");
  // The guitar and radio feed Evan’s machine. The diagram keeps his
  // outgoing connection distinct from the separate note addressed to Chaz.
  for (const [x,y,r] of [[704,871,21],[726,852,16]]) shape(oval(x,y,r),"gold","ink",2);
  shape([[710,863],[768,805],[775,812],[717,870]],"gold","ink");
  line([[710,866],[772,808]],1.4);
  shape(oval(712,866,7),"ink","ink",1.5);
  line(K.smooth([[690,886],[706,907],[755,903],[767,880],[783,880]],6),2);
  shape(rect(783,851,96,48),"teal","ink",2);
  for (const dx of [11,28,45]) shape(oval(783+dx,864,5),"paper","ink");
  line([[793,885],[866,885]],3);
  for (const r of [11,22,33]) line(K.arc(829,847,r,r,215,325,15),2,"teal");
  line([[879,879],[911,879],[911,867]],3);
  shape(rect(898,830,25,37),"paper","ink",2);
  for (const x of [906,915]) line([[x,841],[x,854]],3);
  card([970,814,358,88],"A note for Chaz",32,claim("copy","The invitation on the dresser","Closing scene · stationery, fax and lift",
    "He traces a guitar cable and a wireless receiver to Evan’s processor, then sees a key meant for Chaz. Stark copies the invitation, leaves the original and trades places with a visibly happy Chaz at the lift."),"red","page","Stark keeps the copy");
  return { extraSources: passagesFor("Spew", "Wired, October 1994", spec, [
      ["late shift, the BodyMod record and P879 market history", "number credit market"],
      ["the train and the Kensington Place desk", "job desk"],
      ["the confirmation fax, elevator record and traffic in 707", "fax drinks logs traffic"],
      ["the second tattoo, Evan’s processor and Chaz at the lift", "clerk copy"],
    ]), name: "Two cities in the ink", subtitle: "From a cubicle to room 707",
    note: "Follow P879 out to its two records. Neither city locates the wearer. Below the dashed line, Stark has gone undercover. The emblem sketches the tattoo at reception. Below, the guitar and the wireless rig feed Evan’s machine. The written key belongs to an invitation for Chaz.", spec };
}

function caper() {
  const { spec, text, line, shape, card, link } = board();
  text(893, 95, "Which number got out?", 60, "title");
  text(885, 147, "Three extra jelly beans identify the answer.", 26, "caption");
  line([[449, 198], [449, 634]], 1.5);
  text(246, 239, "Soldier Field", 21, "heading");
  // One of eight half-foot cubes, exploded just enough to count all the faces.
  const point = (i, j, k) => [245 + (i - j) * 81, 247 + (i + j) * 26 + k * 61];
  for (const i of [0, 1]) for (const j of [0, 1]) {
    const x = i + 0.95, y = j + 0.95;
    shape([point(i, j, 0), point(x, j, 0), point(x, y, 0), point(i, y, 0)], i + j === 2 ? "red" : "paper");
    shape([point(i, 2, j), point(x, 2, j), point(x, 2, y), point(i, 2, y)], i === 1 && j === 0 ? "red" : "gold");
    shape([point(2, i, j), point(2, x, j), point(2, x, y), point(2, i, y)], i === 1 && j === 0 ? "red" : "ink");
  }
  card([61, 490, 370, 74], "3,101 beans", 41, claim("cube", "Cardboard measure",
    "Grocery store · bulk jelly beans", "Joe wants to fill Soldier Field in imagination. The narrator fills a real six-inch cube and counts the jelly beans at home."), "red", "plain", "One six-inch cube");
  card([61, 574, 370, 74], "24,808 per cubic foot", 32, claim("density", "Eight measures to a cubic foot",
    "Home · count before the stadium estimate", "Two measures fit along each edge. Eight times 3,101 gives 24,808. Every whole cubic foot adds a multiple of eight."), "gold", "plain", "Eight cubes");
  const bean = [[-19, -6], [-12, -14], [2, -15], [15, -8], [20, 6], [12, 15], [0, 10], [-15, 8]];
  for (const i of [-1, 0, 1]) shape(K.smooth(bean.map(([x, y]) => [x + 981 + i * 52, y + 340]), 4, true), "red", "red", 2);
  text(799, 338, "Add three", 29, "caption", "red");
  const figures = [
    [248, "Raster · first", "537,824,167,717", "estimate", "Stadium calculation · first answer",
      "The narrator expects a multiple of eight. Divide the first answer by eight and five beans remain."],
    [426, "Raster · again", "537,824,167,720", "revision", "Stadium calculation · second answer",
      "The voice of Raster has changed. The second figure adds three beans and leaves no remainder on division by eight."],
    [588, "Club · sloth", "537,824,167,720", "sloth", "Metaverse · club off the main street",
      "The sloth opens with 537,824,167,720. The exact match shows that Joe’s secret has escaped, even down to the correction."],
  ];
  text(1203, 197, "Divide by eight", 17, "heading");
  for (const [y, who, number, id, loc, note] of figures) {
    text(533, y - 57, who, 18, "heading", "ink", "start");
    card([518, y - 37, 524, 76], number, 60, claim(id, who, loc, note), id === "estimate" ? "ink" : "red", id === "sloth" ? "box" : "plain");
    text(1203, y + 12, id === "estimate" ? "5 left over" : "None left", 34, "caption", id === "estimate" ? "ink" : "red");
    if (id !== "estimate") line([[851, y + 51], [951, y + 51]], 6, "red");
  }
  link("revision", "sloth", claim("match", "The same last three digits",
    "Second answer and virtual club", "Only the revised answer ends in 720."), "red", { weight: 4, label: "exact match", side: "right", size: 22 });
  line([[64, 668], [1336, 668]], 1.5, "ink", "dashed");
  // The turn in the plot runs from a virtual boast to a sheet of paper
  // and finally a physical purchase. The key has no transcribed digits.
  for (const [x, id, title, caption, loc, note, tint] of [
    [206, "key", "Under the mat", "A key on paper", "club exit and the front door",
      "After saying the number the sloth directs the narrator to the doormat. An envelope there holds a long hexadecimal string. The virtual stranger has reached someone who knows this house.", "ink"],
    [537, "codex", "Codex online", "27 leaked totals", "set-top box · return of the sloth",
      "When the narrator finishes typing, the sloth reappears and claims to have all twenty-seven answers. Codex blames the cable company’s cooperation with government surveillance. The matching digits alone cannot identify the source.", "red"],
    [866, "paper", "In the vault", "27 new totals", "Chicago lakeshore · the park bench",
      "The narrator tells Joe he blamed a faulty chip and worked out new answers with a pencil in the accountants’ conference room. He sealed them in an envelope himself. Their values remain private.", "teal"],
    [1195, "gold", "In the skybox", "Gold for CryptoCredits", "Superdome · the milk crate",
      "Codex appears in person as the parents’ broker. They say they sold half the stock through him. Dad demonstrates what the new currency can buy by lifting a gold bar from the crate. The executives crowd around.", "gold"],
  ]) card([x - 146, 804, 292, 73], title, 29, claim(id, title, "Time · " + loc, note), tint, "plain", caption);
  shape([[129,744],[206,693],[283,744],[283,791],[129,791]], "gold", "ink", 2);
  shape(rect(151,710,110,74), "paper", "ink", 2);
  // A key stands for the meaning the narrator assigns to the long number.
  shape(oval(184,734,12), "gold", "ink", 2);
  shape(oval(184,734,5), "paper", "ink", 2);
  line([[197,734],[231,734],[231,742]], 4);
  line([[223,734],[223,742]], 3);
  shape([[129,744],[206,769],[283,744],[283,791],[129,791]], "paper", "ink", 2);
  for (const x of [129,283]) line([[x,791],[(x+206)/2,757]], 1.5);
  // The club avatar returns on the screen. Draw the mask around its eyes.
  shape(rect(452,694,170,88), "ink", "ink", 3);
  shape(rect(459,701,156,74), "paper", "ink", 2);
  line([[479,791],[595,791]], 5);
  shape(oval(537,738,56,35), "gold", "ink", 2);
  for (const s of [-1,1]) {
    shape(K.turned(oval(537 + s*29,736,22,10), s*18, 537 + s*29,736), "ink", "ink");
    shape(oval(537 + s*22,734,5), "paper", "ink");
  }
  shape(oval(537,742,8,5), "ink", "ink");
  line(K.arc(537,746,20,12,20,160,12), 2);
  shape(rect(797,691,138,100), "teal", "ink", 3);
  shape(rect(807,700,118,82), "paper", "ink", 2);
  for (const y of [706,754]) shape(rect(917,y,13,20), "teal", "ink");
  for (const r of [35,26,7]) shape(oval(858,741,r), r === 26 ? "paper" : "teal", "ink", 2);
  for (const a of [0,120,240]) line(K.turned([[858,734],[858,715]], a,858,741), 3);
  for (const [x,y] of [[1110,784], [1203,784], [1157,743]]) {
    shape([[x,y],[x+8,y-26],[x+61,y-26],[x+72,y]], "gold", "ink", 2);
    shape([[x+8,y-26],[x+24,y-36],[x+77,y-36],[x+61,y-26]], "paper", "ink");
    shape([[x+61,y-26],[x+77,y-36],[x+87,y-10],[x+72,y]], "gold", "ink");
  }
  for (const [x, id, label, loc, note] of [
    [370, "type", "Enter", "set-top box · final digit", "The number beneath the mat brings the speaker back. Raster complains of a fault while the sloth says the channel is now private."],
    [702, "change", "Replace", "lakeshore · first set of entrants", "Joe learns that people already have the old figures. Replacing the answers at the accounting firm strips those entries of their advantage."],
    [1030, "deal", "Reveal", "halftime · father’s question", "The narrator told Joe the help was free. With his parents he admits a bargain. He implies the winners have their own reasons to make electronic money look good."],
  ]) link([x-65,748],[x+65,748],claim(id,label,"Time · " + loc,note), "ink", {label, side:"above", size:19});
  card([139,880,1122,44], "Mom sketches a flag in jelly-bean colours.", 24,
    claim("flag", "A family project", "Time · closing question about the First Distributed Republic",
      "The parents have met the broker and seen the currency at work. Mom turns to what a virtual nation might still need. Before play resumes she sketches a flag on her program."), "teal");
  return { extraSources: passagesFor("The Great Simoleon Caper", "Time, 1 March 1995", spec, [
      ["the bulk bin and Raster’s two calculations for Soldier Field", "cube density estimate revision"],
      ["the club, the doormat and Codex’s return on the set-top box", "sloth match key type codex"],
      ["Chicago lakeshore, account of the pencil calculations", "change paper"],
      ["Superdome, the milk crate and the conversation before the second half", "gold deal flag"],
    ]), name: "Three beans more", subtitle: "Joe’s secret sweepstakes",
    note: "Compare the last three digits of Raster’s answers with the sloth’s greeting. The stadium fill is hypothetical. The club is virtual. Below, the envelope brings the speaker back, the vault holds new answers and the gold comes out in the skybox. The arrows follow the story. The drawings suggest objects without counting them.", spec };
}

function jipi() {
  const { spec, text, line, shape, card, link } = board();
  const loc = "Transcribed excerpt · towers outside Intramuros";
  text(875, 91, "One address does double duty", 44, "title");
  text(875, 139, "Only the home gets a number.", 24, "caption");
  // The green ring gives a relation, without imposing a plan of old Manila.
  for (const [r, fill, tint] of [[183, "green", "green"], [114, "paper", "ink"], [101, "paper", "ink"]])
    shape(oval(252, 395, r), fill, tint, 2);
  for (let i = 0; i < 12; i++) shape(K.turned(rect(243, 269, 18, 18), 30 * i, 252, 395), "ink");
  card([155, 356, 194, 78], "Intramuros", 33, claim("wall", "The old wall", loc,
    "The district lies inside the wall. The skyline belongs beyond the ring of green."), "ink", "plain", "Inside the wall");
  card([115, 581, 275, 62], "Golf course", 33, claim("green", "The green ring", loc,
    "The golf course circles the wall. The towers rise outside the course."), "green");
  text(904, 191, "Beyond the golf course", 19, "heading");
  for (const x of [537, 1058]) {
    shape(rect(x, 228, 246, 331), "ink", "ink", 3);
    shape(rect(x + 17, 211, 212, 17), "paper");
    for (let i = 1; i < 10; i++) {
      const u = x + i * 24.6;
      if (u > 570 && u < 750) {
        line([[u, 228], [u, 250]], 0.8);
        line([[u, 364], [u, 558]], 0.8);
      } else line([[u, 228], [u, 558]], 0.8);
    }
  }
  // One selectable window, two uses, no implied office height.
  card([570, 252, 180, 111], "50", 60, claim("apartment", "Teeb’s family apartment",
    loc, "Teeb’s family hosts Jipi on the fiftieth floor. The family uses this very apartment as an informal Yapese consulate."), "red", "box", "Teeb’s family");
  for (const [id, y, title, note] of [
    ["lodging", 445, "Jipi stays here", "Jipi lodges with Teeb’s family. The guest she observes on a hotel screen is someone else."],
    ["consulate", 535, "Yapese consulate", "One domestic address also serves as an informal consulate."],
  ]) {
    card([799, y - 34, 245, 68], title, 26, claim(id, title, loc, note), "teal", "box");
    link("apartment", id, claim(id + "-use", "Floor 50 · " + title, loc, note), "red",
      { bend: "elbow", arrow: "none", via: [[id === "lodging" ? 717 : 626, y]] });
  }
  line([[1284, 251], [1328, 251], [1328, 544], [1284, 544]], 4, "teal");
  card([1016, 574, 330, 70], "Mindshare", 38, claim("office", "Mindshare’s tower", loc,
    "The company occupies another tower. The excerpt leaves the office floor unspecified."), "teal", "plain", "Office floor unknown");
  text(656, 613, "Residence", 32, "label");
  // The residential view supplies the clock. The apparent sun and
  // turned-on lights suggest a sequence without mapping the bay.
  const read = (id, title, where, note, ref) => claim(id,title,"Transcribed excerpt · "+where,note,[ref]);
  for (const r of [26,15]) shape(oval(674,406,r), r===26?"gold":"paper","gold",2);
  for (const y of [494,505,516]) line(K.times(21,i=>[646+i*3.3,y+2*Math.sin(i*Math.PI/5)]),1.7,"blue");
  card([791,311,252,82],"After sunset",29,read("lights","An evening with Teeb",
    "apartment windows","Sometimes the two friends stay in and watch the sunset over Manila Bay. As the light fades the course comes on in green. Scattered lights inside the wall belong to a different system.",0),"green","page","The course lights up");
  // Three different screens and three quite different kinds of certainty.
  line([[65,660],[1335,660]],1.5);
  shape(K.smooth([[108,745],[181,698],[251,706],[304,745],[240,779],[172,777]],6,true),"paper","ink",2);
  for(const r of [36,20,10]) shape(oval(210,739,r),r===36?"teal":r===20?"ink":"paper","ink",2);
  line(K.smooth([[125,711],[168,688],[221,683],[271,699]],6),3);
  card([64,795,316,72],"The lobby eye",29,read("eye","Looking too closely",
    "opening · hidden camera","Jipi zooms in until she can see tiny deviations in a hotel guest’s eyeliner. Vibration blurs the feed and Cardoza pulls back. The observer of this lobby is someone staying elsewhere.",2),"teal","plain","A guest under scrutiny");
  shape(rect(444,685,193,96),"paper","ink",2);
  for (const [x,tint] of [[480,"blue"],[597,"red"]]) {
    shape(oval(x,717,14),tint,"ink",2);
    line(K.arc(x,755,26,19,180,360,14),3,tint);
  }
  for(const y of [711,743]) line([[508,y],[569,y]],2,"teal",y===711?"solid":"dashed");
  card([397,795,285,72],"Two tests",30,read("test","Who is judging whom?",
    "Lamarck Logic · whiteboard","Cardoza distinguishes identifying an interlocutor from being taken for a person. Jipi’s question about counting the humans’ opinions reveals the second test. The distinction matters once she starts talking to the vehicle.",3),"teal","plain","Cardoza’s diagram");
  line(K.smooth([[772,782],[814,767],[784,747],[899,736],[815,709],[943,692]], 6),5,"gold");
  for (const x of [768,970]) line([[x,783],[x,704],[x+5,693]],1.4,"ink","dotted");
  card([735,795,270,72],"Switchbacks",29,read("turns","A road from coordinates",
    "vehicle dialogue · successive turns","The system does not understand zigzagging. It can report repeated changes of direction. Jipi infers switchbacks and thinks of several Pacific Rim cities. Cardoza hears reports about both Vancouver and Hawaii.",4),"gold","plain","Jipi’s inference");
  shape(rect(1095,693,138,79),"red","ink",3);
  for (let i=0;i<7;i++) for(const y of [681,772]) line([[1106+i*19,y],[1106+i*19,y+12]],3);
  line([[1106,737],[1138,737],[1151,714],[1165,757],[1179,731],[1216,731]],3,"red");
  card([1038,795,289,72],"Contact ends",28,read("end","The last objection",
    "concert · police helicopter","Cardoza reports the vehicle in Hawaii beside an open-air concert. A helicopter disables its chips. When he says nobody was hurt, Jipi counts the system itself. Her supervisor already has forty-six cases left.",5),"red","plain","Cardoza and Jipi disagree");
  line([[64,878],[1335,878]],1.2);
  card([70,883,1250,43],"Omitted from Some Remarks · print issue unchecked",23,
    claim("index","The magazine and the collection","Forbes heading on the excerpt and Some Remarks · introduction",
      "The floor assignment comes from the transcribed paragraph outside Intramuros. The later introduction records the decision to omit this piece, so it supplies no second copy of that paragraph.",[0,1]),"ink");
  const chapter = loc => "Neal Stephenson, Jipi and the Paranoid Chip (Forbes, 7 July 1997), " + loc + " · checked against an unofficial transcription";
  return { name: "The fiftieth floor", subtitle: "An excerpt credited to Forbes", spec,
    limits: "The transcription identifies two different towers. Its heading calls it an excerpt. The printed issue remains unchecked.",
    extraSources: ["https://www.perlego.com/book/3522764/some-remarks-pdf",
      chapter("opening camera exercise in the Manila Hotel lobby"), chapter("the Lamarck Logic whiteboard"),
      chapter("the switchbacks and the two minivans"), chapter("the concert and Cardoza’s closing count")],
    note: "Read from the wall out to the two towers. Their shapes, relative positions and heights are schematic. The red window serves both uses of the apartment. The bracket identifies a building and gives no office floor. Below, the eye, the interview diagram and the winding road track Jipi’s changing evidence through the last exchange in the transcription." };
}

const views = [
  ["spew", "", spew],
  ["great-simoleon-caper", "-beans", caper],
  ["jipi-and-the-paranoid-chip", "-jipi", jipi],
  ["atmosphaera-incognita", "-tower", tower],
  ["smileys-people", "-smile", smile],
  ["in-the-kingdom-of-mao-bell", "-lounge", mao],
  ["global-neighborhood-watch", "-watch", watch],
  ["mother-earth-mother-board", "-gardens", gardens],
  ["mother-earth-mother-board", "-cable", cable],
  ["in-the-beginning-was-the-command-line", "-crossroads", cars],
  ["stephenson-responds-with-wit-and-humor", "-slashdot", interview],
  ["innovation-starvation", "-search", innovation],
  ["some-remarks", "-remarks", remarks],
  ["why-i-am-a-bad-correspondent", "-mail", writing],
  ["graphomane", "-graphomane", graphomane],
];

// Link the selected details back to the particular episode. A locator in
// the same edition is a passage reference, not an independent witness.
function passagesFor(title, edition, spec, passages) {
  return passages.map(([locator, ids], i) => {
    for (const id of ids.split(" ")) {
      const mark = spec.find(m => m.id === id);
      if (!mark) throw Error(title + " has no " + id);
      mark.refs.push(i + 1);
    }
    return "Neal Stephenson, " + title + " (" + edition + "), " + locator;
  });
}

function build([key, suffix, draw]) {
  const { title, author, question, limit } = readings.find(w => w.id === key);
  const id = group + suffix;
  const { name, subtitle, spec, note, limits = limit, extraSources = [], editionSources, cartouche = [241, 114], preferDark, ...more } = draw();
  // A newly verified source may already be registered in the plate.
  const sources = editionSources || [...new Set([...plates[key].sources.map(([label, url]) => url || label), ...extraSources])];
  return {
    id, name, title, author, category: "Science fiction", companion: group, preview: [0, 0, 1400, 960],
    note: question + " " + note, sources,
    geography: { chart: "diagram", archetype: "board", cartouche, subtitle, spec, sources, preferDark },
    books: [{ title, sources, limits, routes: [] }],
    ...more,
  };
}

module.exports = { views, build };
if (require.main === module) {
  const dir = process.argv[2];
  for (const view of views) {
    if (dir && basename(dir) !== group + view[1]) continue;
    const sheet = build(view);
    const { bytes, spec } = writeSheet(dir || join(__dirname, "../../data", sheet.id), sheet);
    if (sheet.anchors) {
      // Keep the same anchor on the shore and each line touching that point.
      const read = file => JSON.parse(readFileSync(file, "utf8"));
      const { anchors, places, geography } = sheet;
      const key = new Map(Object.entries(anchors).map(([name, xy]) => [xy, name]));
      for (const [name, spot] of Object.entries(places.settlements)) spot.at = name;
      for (const line of geography.lines) line.points = line.points.map(p => key.get(p) ?? p);
      writeJSON(spec, { ...read(spec), anchors });
      writeJSON(join(spec, "../places.json"), places);
      const file = join(spec, "../geography.json");
      writeJSON(file, { ...read(file), lines: geography.lines });
    }
    const limit = plateLimit(compile({ spec }).worlds[0]);
    if (bytes >= limit) throw Error(sheet.id + " exceeds the thumbnail budget");
    console.log(sheet.id, bytes, "of", limit);
  }
}

function tower() {
  const { spec, mark, line, text, shape, card } = board();
  const bar = (id, name, note, loc = "First Bar in Space") =>
    claim(id, name, "Hieroglyph · " + loc, note, [1]);
  const y = km => 875 - 35 * km;
  const left = 594, right = 724;
  text(887, 84, "Tess keeps the same platform", 43, "title");
  text(887, 128, "New trusses go in at the bottom.", 26, "caption");
  mark({ mark: "axis", from: [533, y(0)], to: [533, y(20)], range: [0, 20],
    size: 21, ticks: K.times(21, i => i % 2 ? [i] : [i, i + " km"]) });
  // X bracing is schematic. The labels use a constant 35 units per km.
  for (let i = 0; i < 10; i++) {
    const top = y(2 * i + 2), bottom = y(2 * i);
    const tint = i ? "ink" : "red";
    shape(rect(left, top, right - left, bottom - top), i ? "paper" : "red", tint, 2);
    for (const x of [left, (left + right) / 2]) {
      line([[x, top], [x + 65, bottom]], 2, tint);
      line([[x + 65, top], [x, bottom]], 2, tint);
    }
  }
  line([[left, y(0)], [left, y(20)]], 5);
  line([[right, y(0)], [right, y(20)]], 5);
  line([[568, y(0)], [750, y(0)]], 8);
  line([[560, y(20)], [787, y(20)]], 8, "teal");
  line([[787, y(20)], [787, 215]], 2.5, "teal");
  card([792, 171, 515, 84], "20 km · Stockpile", 40, bar("stock", "The Top Click at 20 km",
    "The Top Click carries stockpiled construction material to this height. The account puts the supplies here without placing the bar in orbit.", "Top Click · stored materials"), "teal", "box");
  text(1049, 295, "The platform carries construction supplies.", 23, "caption");
  for (const [height, title, id, note] of [
    [10, "First Bar in Space", "nickname", "Customers give the bar its new name after it passes 10,000 metres. The name makes a joke of the height."],
    [4, "Continuous oxygen", "oxygen", "Once the platform climbs above four kilometres, staying there means using oxygen continuously."],
  ]) {
    const h = y(height);
    line([[730, h], [804, h], [804, h - 80]], 3.5, "red");
    line([[794, h - 67], [804, h - 80], [814, h - 67]], 3.5, "red");
    text(1076, h - 77, "Above " + height + " km", 20, "heading", "red");
    card([830, h - 63, 492, 72], title, 40, bar(id, title, note));
  }
  shape(rect(540, y(2) - 10, 211, 20), "gold", "gold", 1, { line: "dotted" });
  text(248, 748, "About 2 km", 20, "heading", "gold");
  card([62, 765, 373, 83], "Shipping container", 35,
    claim("container", "A container on the platform", "Publishers Weekly · top floor and Hieroglyph · First Bar in Space", "The review puts Tess on the top floor. In the excerpt she starts serving customers a couple of thousand metres up. The gold band marks a rough starting height.", [0, 1]), "gold", "box");
  line([[444, y(2)], [472, y(2)]], 3, "gold", "dotted");
  // A detail deliberately kept off the scale. The narrator uses a comparison.
  text(247, 301, "A change of shelter", 19, "heading");
  shape([[94, 494], [94, 393], ...K.arc(247, 393, 153, 76, 180, 360, 32), [400, 494]], "teal", "teal", 4);
  shape([[111, 478], [111, 393], ...K.arc(247, 393, 136, 58, 180, 360, 32), [383, 478]], "paper", "teal");
  line([[55, 494], [433, 494]], 6);
  for (const x of [181, 247, 313]) {
    shape(oval(x, 409, 22), "blue", "ink", 2);
    shape(oval(x, 409, 29), undefined, "ink", 1);
  }
  card([59, 527, 376, 74], "Pressurized hut", 41, bar("hut", "Beyond Everest’s height",
    "Once the platform rises higher than Everest, Tess moves the bar into a hut that can hold its air pressure. The comparison supplies no exact moving day or altitude."));
  text(247, 630, "After passing Everest’s height", 24, "caption", "teal");
  line([[87, 677], [407, 677]], 1, "teal", "dotted");
  card([812, 798, 496, 90], "Add steel here", 39, bar("base", "Building at ground level",
    "Builders fit new trusses below. The Square Kilometer and the Top Click are two names for the same rising platform.", "Top Click · trusses at the base"), "red", "box");
  line([[734, 842], [800, 842]], 4, "red");
  // Move the memorial with the platform. The underlined estimate at
  // seventeen is a different episode from the ride of the stock to twenty.
  line([[725,y(17)],[760,y(17)],[760,335],[817,335]],3,"gold","dotted");
  card([835,309,467,61],"About 17 km · Carl’s ashes",30,
    claim("memorial","A party for Carl","Hieroglyph · the memorial and the flight from SFO",
      "Emma recalls a party at Tess’s bar when the platform was about seventeen kilometres up. A storm delays her flight. The ashes go in a bag for the drive along the Swath and the climb by rail.",[1,3]),"gold","page");
  // A dartboard and jukebox stay off the altitude axis. For Tess the
  // name of the bar depends on these things and on gravity.
  for(const r of [39,29,19,9]) shape(oval(102,233,r),r===39||r===19?"gold":"paper","ink",1.7);
  for (let i=0;i<8;i++) line(K.turned([[102,194],[102,224]],45*i,102,233),1);
  shape([[356,267],[356,225],...K.arc(390,225,34,28,180,360,15),[424,267]],"gold","ink",2);
  shape([[363,234],[363,225],...K.arc(390,225,27,20,180,360,15),[417,234]],"paper","ink");
  for (const x of [365,375,385,395,405,415]) line([[x,241],[x,260]],2);
  card([149,219,224,53],"Tess’s rules",27,claim("gravity","What makes a bar?",
    "Hieroglyph · stock options, the cowgirl bar and the debate over priority",
    "When telecommuting falls through, Tess buys a bar that attracts engineers. Later she disputes the claims of tourists drinking from sacs in a capsule. Her test calls for a jukebox, a dartboard and enough gravity to put a head on a beer.",[1,2]),"gold");
  const spiral = K.times(58,i=>[659 + 88*Math.cos(i*Math.PI/38), y(12) + i*3.05]);
  line(spiral, 4, "blue");
  shape(rect(563,555,60,34),"paper","blue",3);
  for (const x of [570,588,606]) shape(rect(x,561,11,17),"blue","blue");
  card([859,547,420,60],"Helirail · one turn in 4 min",26,claim("rail","The climb with Joe",
    "Hieroglyph · helirail ascent and the control-system conversation",
    "From a car on the spiral ramp Emma sees the Swath and the storm in alternation roughly every four minutes. Joe plans to inspect a mechanism at fourteen kilometres. The passengers discuss why the tower depends on active control.",[1,3]),"blue","box");
  line([[752,575],[850,575]],2,"blue","dotted");
  card([69,681,356,48],"7–12 km · slow work",25,
    claim("zone","The Dead Zone","Hieroglyph · stored steel, exposed shells and pressurization",
      "The narrator describes roughly seven to twelve kilometres as particularly difficult for construction. Above that band workers in suits enclose the shells before others can finish the interiors in shirtsleeves.",[1,2]),"teal");
  return { extraSources:[
    "Neal Stephenson, Atmosphæra Incognita (Hieroglyph, 2014), Tess’s purchase of the cowgirl bar, the First Bar in Space and the Dead Zone",
    "Neal Stephenson, Atmosphæra Incognita (Hieroglyph, 2014), the memorial at about seventeen kilometres and Emma’s helirail ride with Joe",
  ], name: "A rising bar", subtitle: "The Square Kilometer · Top Click", spec,
    note: "Read up from the base. The gold band marks an estimate. Open arrows mean above that height. The solid cap records how high the supplies go. The hut detail sits off the scale because the narrator uses Everest as a comparison. The blue curve suggests a turn on the helirail. The shell, bracing and rail pitch are schematic. The excerpt ends during the conversation on the ascent." };
}

function smile() {
  const { spec, text, line, shape, card, link, dot } = board();
  const essay = (id, name, passage, note) => claim(id, name, "The New Republic · " + passage, note);
  text(896, 88, "Who gets to decide what’s funny?", 54, "title");
  text(887, 137, "Stephenson reads the same sign two ways.", 26, "caption");
  // Rotate each printed example a quarter turn. The eyes and nose stay
  // fixed so the reader can see exactly what the zero and brace change.
  line([[60, 212], [586, 212]], 1.5, "teal");
  text(700, 218, "Turn to read", 19, "heading", "teal");
  line([[814, 212], [1340, 212]], 1.5, "teal");
  for (const [x, title, id, label, note] of [
    [248, ":-)", "original", "The original", "A sideways glance turns the colon, dash and parenthesis into a face."],
    [700, ":-0", "mouth", "A new mouth", "The opening list changes a parenthesis to a zero. Stephenson gives no history of this variant."],
    [1152, ":-{)", "brace", "A brace", "The inserted brace adds a feature. Stephenson says small changes can suggest facial hair or mood."],
  ]) {
    card([x - 181, 264, 164, 103], title, 60, essay(id, label, "opening examples", note), "ink", "page");
    line(K.arc(x + 8, 316, 66, 56, -90, 0, 15), 3, "teal");
    line([[x + 61, 297], [x + 74, 316], [x + 87, 297]], 3, "teal");
    const cx = x + 133;
    for (const dx of [-28, 28]) dot([cx + dx, 264], 9, undefined, "teal");
    line([[cx, 282], [cx, 307]], 6, "teal");
    if (id === "mouth") shape(oval(cx, 346, 35, 20), undefined, "violet", 5);
    else line(K.arc(cx, 337, 53, 31, 15, 165, 22), 5, "teal");
    if (id === "brace") {
      for (const s of [-1, 1]) {
        line(K.smooth([[0, 314], [11, 322], [32, 323], [43, 331]].map(([dx, y]) => [cx + s * dx, y]), 4), 5, "violet");
      }
    }

  }
  for (const x of [447, 926]) line([[x, 249], [x, 420]], 1.5, "teal", "dotted");
  line([[60, 450], [1340, 450]], 1.5, "teal");
  // Reactions belong to Stephenson, never to a reconstructed WELL message.
  text(306, 485, "The writer", 19, "heading");
  text(1071, 485, "Stephenson", 19, "heading");
  for (const [y, id, title, result, note, loc, tint] of [
    [547, "directive", "A cue to laugh", "A straight face", "A writer tries to settle how a joke should land. Stephenson resists the instruction.", "defence of punctuation and objections", "ink"],
    [656, "well", "Irony on the WELL", "He laughs aloud", "Stephenson remembers laughing when a writer could make the sign itself funny. He supplies no message to reproduce.", "WELL recollection", "red"],
  ]) {
    card([82, y - 50, 448, 100], title, 37, essay(id, title, loc, note), tint, "round");
    card([870, y - 53, 323, 106], result, id === "well" ? 44 : 39, essay(id + "-response", result, loc, note), tint);
    link(id, id + "-response", essay(id + "-reading", "Reading the mark · " + title, loc, note), tint,
      { weight: id === "well" ? 5 : 2, label: id === "well" ? "part of the joke" : "tells him how to react", size: 23, side: "above" });
    const cx = 1271;
    shape(oval(cx, y, 48), "paper", tint, 2);
    if (id === "directive") {
      for (const dx of [-17, 17]) dot([cx + dx, y - 14], 5, undefined, tint);
      line([[cx - 24, y + 18], [cx + 24, y + 18]], 4, tint);
    } else {
      for (const dx of [-17, 17]) line(K.arc(cx + dx, y - 10, 10, 9, 190, 350), 4, tint);
      shape(K.arc(cx, y + 5, 28, 28, 0, 180, 20), tint, tint, 3);
      line(K.arc(cx, y + 32, 18, 10, 194, 346), 2, tint);
    }
  }
  line([[60,713],[1340,713]],1.5,"teal");
  // Three witnesses to punctuation, or its absence. A folded scrap,
  // unmarked lines of correspondence, and a hypothetical screen.
  shape([[137,739],[333,739],[333,819],[287,811],[277,818],[220,811],[190,817],[137,810]],"paper","ink",1.8);
  text(235,767,"Boston Globe",24);
  line([[148,775],[321,775]],2);
  for (const x of [148,241]) for (const [i,w] of [76,70,51].entries()) line([[x,785+i*8],[x+w,785+i*8]],1.5);
  card([64,833,353,73], "Fahlman’s last mark?", 30, essay("fahlman","The quotation from Fahlman",
    "Boston Globe anecdote","Did Fahlman end his remark with a smiley? The Globe leaves this open in Stephenson’s telling. A claim about pollution reads differently depending on how the inventor signed off."),"ink");
  for (const [x,y,s] of [[572,730,-1],[703,752,1]]) {
    shape([[x,y],[x+123,y],[x+123,y+51],[x+64+35*s,y+51],[x+64+52*s,y+70],[x+64+12*s,y+51],[x,y+51]],"teal","teal",2);
    for (const [i,w] of [91,84,62].entries()) line([[x+15,y+14+i*12],[x+15+w,y+14+i*12]],1.8);
  }
  card([485,833,424,73],"Silence as a signal",31,essay("silence","How dissenters find one another",
    "Jeremy Bornstein and the USENET minority","Bornstein suggests that experienced dissenters keep quiet. Stephenson imagines them recognizing each other over a long correspondence. Each unadorned sentence becomes another clue."),"teal","plain","No final sign");
  shape(rect(1053,734,188,87),"violet","ink",2);
  shape(rect(1064,742,145,71),"paper","ink");
  for (const y of [753,777,801]) shape(oval(1226,y,6),"paper","ink");
  shape(oval(1137,772,25,24),"gold","ink",2);
  for(const x of [1127,1147]) line([[x-4,766],[x+4,766]],4);
  line([[1129,782],[1144,784]],2);
  line(K.smooth([[1090,811],[1104,801],[1137,796],[1170,801],[1183,811]],6),3,"violet");
  card([954,833,379,73],"An easier medium?",30,essay("video","The final prediction",
    "closing paragraph · video and political candidates","He imagines users trading ASCII for broadband video. Political candidates suggest a catch. Performing emotion for a camera might demand as much practice as writing without a smiley."),"violet","plain","The camera test");
  for (const [x, id, title, note] of [
    [248,"tone","A missing voice","He reports the defence that plain characters lose tone. A reader who misses sarcasm could take offence, and the exchange could escalate into public insults."],
    [700,"prose","The old craft","His challenge to the claim that email is closer to speech turns on what both parties actually do. They write and read. He thinks both skills repay practice."],
    [1152,"rimshot","A comic cue","A drummer who underlines the punch line supplies his analogy for the intrusive smiley. The same signal that promises clarity can spoil the surprise."],
  ]) card([x-145,392,290,46],title,24,essay(id,title,id==="rimshot"?"USENET · Vegas comparison":"opening argument · speech and prose",note), "teal","page");
  return { extraSources: passagesFor("Smiley’s People", "The New Republic, 13 September 1993", spec, [
      ["opening list of variants and the argument from missing tone", "mouth brace tone prose"],
      ["the Globe quotation and Bornstein on dissent", "fahlman silence"],
      ["the rimshot comparison and ironic use on the WELL", "rimshot well well-response"],
      ["closing paragraph, the move from ASCII to video", "video"],
    ]), name: "A sideways joke", subtitle: "13 September 1993", spec,
    note: "Turn each of the three signs from the essay’s opening list upright. The three folded slips give stages in the argument. The two faces below show Stephenson’s reactions. The last screen illustrates a prediction. He recalls laughing at a joke on the WELL but supplies no transcript of the exchange." };
}

function mao() {
  const { spec, text, shape, line, dot, card, link } = board();
  const wired = (id, name, where, note) => claim(id, name, "Wired · " + where, note);
  text(887, 89, "Visible phone, invisible lines", 46, "title");
  text(887, 141, "A revolving lounge in Shenzhen", 25, "caption");
  // A handset on the table, with a magnified antenna and a boxy base.
  const x = 232;
  line([[x + 46, 356], [x + 46, 230]], 8);
  line([[x + 46, 356], [x + 46, 308]], 8, "teal");
  shape(rect(x - 64, 345, 128, 235), "teal", "teal", 3);
  shape(rect(x - 50, 366, 100, 53), "paper", "ink");
  for (const y of [378, 389, 400]) line([[x - 39, y], [x + 39, y]], 2);
  for (const i of [-1, 0, 1]) for (let j = 0; j < 4; j++) shape(rect(x + 32 * i - 9, 449 + 27 * j, 18, 12), "paper");
  line([[77, 583], [387, 583]], 6);
  card([72, 593, 320, 74], "A phone on display", 30, wired("phone", "The large handset", "businessman at the Shangri-La",
    "The chunky phone stands upright on a restaurant table, antenna extended. This is why the businessman might prefer it to a smaller one."));
  card([434, 362, 315, 112], "A man in demand?", 35, wired("prestige", "The reporter reads the display",
    "Shangri-La · phone on the table", "Stephenson reads the display as a way to advertise connections. He cannot count the callers from the shape of the phone."), "teal", "page", "Stephenson’s interpretation");
  line([[306, 421], [423, 421]], 2, "teal", "dotted");
  // The reporter stays put. The view turns around the seat.
  shape(oval(1060, 409, 220, 157), "gold", "gold", 2);
  shape(oval(1060, 409, 174, 119), "paper", "gold", 2);
  for (const angle of [-80, 100]) {
    line(K.arc(1060, 409, 198, 138, angle, angle + 130, 40), 3);
    const [a, b] = K.arc(1060, 409, 198, 138, angle + 130, angle + 130, 1)[0];
    line(K.turned([[a - 10, b - 10], [a, b], [a + 10, b - 10]], angle + 130, a, b), 3);
  }
  card([927, 363, 266, 86], "One seat", 43, claim("seat", "A revolving lounge", "Wired · opening at the Shangri-La and Some Remarks · introduction",
    "The room turns. From one seat Stephenson can look down at the river thirty-one floors below. The introduction to Some Remarks says he later selects anecdotes from the report.", [0, 1]), "gold", "plain", "Shangri-La · Shenzhen");
    // Two silhouettes seen from the lounge. Bamboo staging rises above
  // the roofline on one bank. The barrier cuts the marsh on the other.
  card([385,202,399,65],"Bamboo scaffolding",30,wired("building","Work behind the skyline",
    "Shenzhen · plywood and the high-rises","The reporter sees new towers in bamboo scaffolding and describes imported plywood going into temporary concrete forms. Arc welders and jackhammers keep the building sites active after dark."),"gold");
  for(const [x,h] of [[423,47],[511,74],[601,55],[690,84]]) {
    shape(rect(x,347-h,62,h),"gold","ink");
    for(const dx of [-5,33,67]) line([[x+dx,347],[x+dx,338-h]],1.5);
    for(let j=0;j<h-15;j+=18) {
      line([[x-8,336-j],[x+72,336-j]],1.2);
      line([[x-5,336-j],[x+33,318-j],[x+67,336-j]],1.2,"gold");
    }
  }
  line([[392,348],[782,348]],3);
  shape(K.smooth([[391,613],[481,549],[550,557],[628,536],[731,579],[787,613]],6),"green","green",2);
  for (let x=411;x<775;x+=58) {
    line([[x,626],[x,584],[x+6,575]],2);
    line([[x,586],[x+58,586],[x,623],[x+58,623]],1.2);
  }
  for (const x of [445,620,736]) {
    line([[x,624],[x,567],[x-8,561]],2);
    shape(oval(x-11,561,5,4),"gold","ink");
  }
  card([362,484,438,52],"The guarded hillside",26,wired("wetland","Hong Kong across the river",
    "Shenzhen · cemetery and sodium lights","The vegetation looks oddly undisturbed beside the construction sites. Stephenson realizes that he is looking across the boundary. A fence and lamps cross lakes and wetlands where wildlife has found a refuge."),"green");
  card([431,630,433,51],"A fence through the wetlands",24,wired("second","Two different borders",
    "Shenzhen · hillside and Second Border","Keep the barrier along the Hong Kong boundary distinct from the inland checkpoint. Later he describes passengers being funnelled through inspection on the way into the Special Economic Zone."),"green");
  // A second crossing uses broadcasting. Aerials on the receiving
  // rooftops point back towards Hong Kong.
  for (const x of [1005,1261]) {
    line([[x,776],[x,684],[x-41,706]],3,"blue");
    for (let j=0;j<4;j++) line([[x-9*j-9,675+5*j],[x-9*j+9,693+5*j]],2,"blue");
  }
  card([1015,669,193,82],"Television",28,wired("television","Hong Kong television",
    "opening · aerials across the Pearl Delta","The account widens the audience of Hong Kong television to the Pearl Delta. Antennas on apartment roofs point toward Hong Kong. This signal reaches viewers far beyond the offices and factories."),"blue","plain","Across the delta");
  card([68,721,300,65],"Phones for hire",29,wired("cash","A phone on a different table",
    "Shenzhen · pavement entrepreneurs","On a sidewalk card table a telephone sits with a directory, a price list and a cigar box of cash. The reporter sees Hong Kong dollars here. A stranger can pay for the connection by the call."),"teal","page");
  card([927,574,388,79],"Who holds the network?",26,wired("control","The report’s final question",
    "closing paragraphs · growth of the network","At the end of the article Stephenson asks whether denser communications will bring political freedom or help preserve control. In the introduction to Some Remarks he questions several of his earlier conclusions without singling out this one."),"gold","page","A question revisited in 2012");
  spec.at(-1).refs.push(1);

  shape(K.ribbon(K.smooth([[58, 692], [349, 697], [609, 831], [846, 860], [870, 922]], 20), 25), "blue", "blue", 1.5);
  text(639, 906, "River border", 18, "heading", "blue");
  card([61, 816, 377, 87], "Hong Kong offices", 35, wired("offices", "Offices in Hong Kong", "leased lines at the border",
    "Private lines allow the offices to communicate with the factories across the border."), "teal", "box");
  card([968, 816, 371, 87], "Shenzhen factories", 35, wired("factory", "Factories in Shenzhen", "leased lines at the border",
    "The report pairs factories on this bank with Hong Kong offices on the other."), "teal", "box");
  link("factory", "offices", wired("lines", "What crosses the river", "leased lines below the lounge",
    "A leased connection links the two operations. The reporter gives no specific circuit, path or crossing by the traveller."), "red",
    { bend: "arc", via: [[760, 773]], arrow: "none", line: "dashed", weight: 6, label: "Leased lines", size: 37, labelAt: 0.44 });
  for(const m of spec) {
    if (["phone","prestige","television","lines","factory","offices"].includes(m.id)) m.refs.push(2);
    if (["building","wetland","second"].includes(m.id)) m.refs.push(3);
    if (["cash","control"].includes(m.id)) m.refs.push(4);
  }
  return { extraSources: [
      "Neal Stephenson, In the Kingdom of Mao Bell (Wired, February 1994), Shangri-La, leased lines and Hong Kong television",
      "Neal Stephenson, In the Kingdom of Mao Bell (Wired, February 1994), bamboo scaffolds, the hillside and the Second Border",
      "Neal Stephenson, In the Kingdom of Mao Bell (Wired, February 1994), pavement telephones and the closing argument about control",
    ], name: "Across the river", subtitle: "September 1993 · reported in 1994", spec,
    note: "The handset suggests a social network. The reported leased lines connect offices to factories. The dashed arc pairs their endpoints schematically. The upper views share a seat in the lounge. At street level, a second telephone goes to work. The account draws on the full Wired feature, later excerpted in Some Remarks." };
}

function watch() {
  const { spec, mark, text, line, shape, dot, card, drawing, link } = board();
  const log = (id, title, loc, note) => claim(id, title, "Wired · " + loc, note);
  text(850, 100, "The long wait at the window", 46, "title");
  text(850, 145, "Only two arrivals make the log the next weekend.", 26, "caption");
  card([62, 231, 257, 91], "Attempted theft", 28, claim("theft", "An earlier weekend",
    "Wired · opening incident and byline", "A group tries to steal a neighbour’s car in daylight. The incident prompts an experiment at a front window on an unnamed West Coast block. Wired dates the column to November 1996.", [0, 1]), "ink", "page", "Daylight · the weekend before");
  line([[329, 204], [329, 350]], 2, "ink", "dashed");
  text(191, 212, "The earlier weekend", 17, "heading");
  // A constant 6 units per minute. Leave 155 minutes of blank line intact.
  const at = minutes => 160 + 6 * minutes;
  shape(rect(at(0), 459, 180 * 6, 80), "ink");
  mark({ mark: "axis", from: [at(0), 499], to: [at(180), 499], range: [0, 180], ticks: K.times(37, i => [5 * i]) });
  for (const [minute, label, id, title, note, lift] of [
    [0, "1 am", "start", "The watch begins", "Stephenson takes his place at a front window for a three-hour shift.", 1],
    [15, "1:15", "car", "A passing car", "A car goes by fifteen minutes into the watch. No connection to the attempted theft appears.", -1],
    [25, "1:25", "papers", "Paper carrier", "Ten minutes after the car, the paper carrier comes through. The next timed line records bedtime.", 1],
    [180, "4 am", "end", "Bedtime", "His shift ends. The space after the paper delivery measures the silence of the log.", 1],
  ]) {
    const x = at(minute);
    line([[x, 499], [x, 499 + lift * 77]], 2);
    dot([x, 499], 12, log(id, title, "window log · " + label, note), lift === -1 || id === "papers" ? "red" : "ink");
    text(x, lift === 1 ? 611 : 412, label, 30);
    text(x, lift === 1 ? 643 : 378, id === "start" ? "Start" : title, 21, "caption");
  }
  line([[at(25), 446], [at(25), 428], [at(180), 428], [at(180), 446]], 2, "red");
  text(775, 398, "155 minutes without another arrival in print", 31, "caption", "red");
  line([[72, 662], [1328, 662]], 1.2);
  drawing(F.dog(168, 862, { scale: 13 }), "gold");
  card([287, 769, 302, 88], "A stray dog", 37, log("dog", "A stray without a time",
    "memory after the log", "He remembers a dog crossing the block. The observation comes after the list in the column but has no time of its own."), "ink", "plain", "A memory outside the log");
  shape(rect(689, 733, 626, 155), "red", "red", 3);
  for (const y of [741, 867]) for (let j = 0; j < 16; j++) shape(rect(704 + 38 * j, y, 25, 12), "paper", "red");
  card([725, 770, 555, 86], "Crime on every channel", 40, log("broadcast", "A broadcaster’s choice",
    "closing satire", "Imagine cutting the branches and dogs from view. A programme assembled from many quiet blocks could keep the screen full of crime."), "red", "plain", "Imagined broadcast");
  // The alarm loop runs through three waking neighbourhoods. Leave
  // every clock off the log except the times he actually wrote down.
  const proposals = [
    [483,"camera","A camera","The proposal","The writer suggests cameras that would transmit when a motion detector fires. The lights that give away the dog on his own street have suggested a way to spare viewers a long, empty vigil."],
    [812,"viewer","A distant watcher","Australia and Britain","In his example a West Coast writer sees an Australian street on his screen. A British watcher might see it too. The argument depends on different waking hours. The column reports no live trial."],
    [1180,"alarm","A local check","The computer alarm","A red choice wakes someone close enough to check the street and call for help. The visitor at the other end of the connection can alert a resident. The resident must still look out of the window."],
  ];
  for (const [x,id,title,loc,note] of proposals)
    card([x-137,302,274,67],title,28,log(id,title,loc,note),"teal","plain");
  link("camera","viewer",log("video","Motion wakes a screen","prototype · Australian street",
    "A distant viewer sees a live feed. The time difference lets a distant watcher stay awake while the residents sleep. Only an alert would wake them."),"teal");
  link("viewer","alarm",log("decision","Only the red button","PowerBook · the two choices",
    "A waving branch or stray animal gets a green dismissal. The red button passes the interruption back to someone near the camera."),"red");
  shape([[423,230],[464,208],[545,227],[507,250]],"teal","ink",2);
  shape([[423,230],[507,250],[507,285],[423,265]],"teal","ink",2);
  shape([[507,250],[545,227],[545,261],[507,285]],"paper","ink",2);
  shape(oval(532,257,12,14),"blue","ink",2);
  line([[464,278],[464,293],[427,293]],4);
  for(const r of [27,41]) line(K.arc(537,257,r,r*0.8,-46,33,12),2,"teal");
  shape(rect(739,206,146,78),"ink","ink",2);
  shape(rect(746,213,132,61),"paper","ink");
  shape([[739,284],[885,284],[904,299],[720,299]],"teal","ink",2);
  for (const [x,tint] of [[783,"green"],[841,"red"]]) {
    shape(oval(x,243,20),tint,tint,3);
    line([[x-7,243],[x+7,243]],3,tint);
    if(tint==="red") line([[x,235],[x,251]],3,tint);
  }
  shape(rect(1117,207,126,88),"paper","ink",3);
  for (const x of [1159,1201]) line([[x,207],[x,295]],3);
  line([[1117,251],[1243,251]],3);
  for (const s of [-1,1]) for(const r of [74,90]) line(K.arc(1180,251,r,75, s===1?-28:152,s===1?28:208,12),2,"red");
  for(const [x,y] of [[93,708],[173,704],[253,702]]) {
    shape(oval(x,y,8),"gold","gold",2);
    for(const a of [0,60,120,180,240,300]) line(K.turned([[x+13,y],[x+21,y]],a,x,y),2,"gold");
  }
  card([297,698,325,67],"Lights along the block",26,log("lights","The dog’s trail",
    "paragraph after 4 am","Motion-sensitive security lights flare in sequence. The light pattern gives a record of where the stray has passed without adding another timed entry to the list."),"gold","page");
  card([725,680,555,50],"Paid viewers in Malaysia?",27,log("malaysia","From volunteers to employees",
    "final paragraph · imagined monitoring centres","After inviting volunteers he imagines paid workers watching distant American vehicles. A screen full of uneventful footage would make observation a job."),"red");
  return { extraSources: passagesFor("Global Neighborhood Watch", "Wired, 27 November 1996", spec, [
      ["daylight theft attempt, then the front-window log from one to four", "start car papers end"],
      ["the stray dog and motion-activated lighting", "dog lights"],
      ["the camera proposal and the Australian feed on the PowerBook", "camera viewer alarm decision video"],
      ["closing satire, a warehouse in Malaysia and the filtered feed", "malaysia broadcast"],
    ]), name: "Three hours on watch", subtitle: "Wired · 27 November 1996", spec, preferDark: true,
    note: "The strip follows the front-window log in five-minute ticks. The daylight incident comes earlier. The dog has no timestamp. The film below represents the closing satire. The camera, screen and window illustrate the proposed relay. Only a red alert returns to the sleeping neighbourhood." };
}

function gardens() {
  const { spec, text, line, shape, card, link } = board();
  const source = (id, name, passage, note) => claim(id, name, "Wired · " + passage, note);
  text(686, 82, "England", 24, "heading", "ink", "end");
  text(1154, 82, "Japan", 24, "heading", "ink", "start");
  line([[706, 74], [1134, 74]], 3, "teal", "dashed");
  card([505, 105, 804, 80], "FLAG · 28,000 km planned", 39, source("flag", "England to Japan",
    "George Town · projected span", "The 1996 report anticipates completion in September 1997. The expedition misses more than half the countries on the proposed route."), "teal");
  line([[69, 221], [1331, 221]]);
  // Leaf and the section of an insulated conductor share one axis.
  const leaf = [[703, 546], [621, 512], [591, 415], [639, 331], [704, 279], [781, 371], [784, 475]];
  shape(K.smooth(leaf, 9, true), "green", "green", 3);
  line([[705, 293], [703, 546], [687, 572]], 4, "green");
  for (let j = 0; j < 5; j++) for (const d of [-1, 1]) {
    const y = 397 + 32 * j, spread = [36, 57, 69, 70, 54][j];
    line([[704, y], [704 + d * spread, y - 62]], 1.6, "green");
  }
  card([390, 578, 620, 86], "Penang Botanical Gardens", 41, source("gardens", "The gardens as a reporting stop",
    "Penang Botanical Gardens · caption", "The caption gives 5°26.325′ N, 100°17.417′ E. Dividing minutes by sixty puts the gardens at 5.43875° N, 100.29028° E. These are the reporter’s coordinates. The George Town caption is garbled."), "green", "box", "5.43875° N · 100.29028° E");
  text(304, 296, "1876 · Amazon to Kew", 19, "heading");
  card([94, 323, 415, 86], "70,000 seeds", 48, source("seeds", "From the Amazon",
    "gardens · 1876 shipment", "Stephenson recounts the shipment of rubber seeds to Kew in Britain, where they were planted in a greenhouse."));
  card([96, 468, 413, 85], "About 2,800 sprout", 39, source("kew", "Germination at Kew",
    "gardens · greenhouse", "The reported germinations amount to roughly four percent of the shipment. The report does not apportion the surviving plants by destination."), "green", "box");
  link("seeds", "kew", source("germinate", "From seeds to seedlings", "gardens · Kew", "Only a fraction of the seeds germinate."), "green");
  card([84, 605, 232, 61], "Sri Lanka", 32, source("sri-lanka", "Plants to Sri Lanka",
    "gardens · onward shipment", "The account names botanical gardens in Sri Lanka as one destination."));
  for (const [id, place] of [["sri-lanka", "Sri Lanka"], ["gardens", "Penang"]])
    link("kew", id, source("to-" + id, "Kew to " + place, "gardens · onward shipment",
      "People send young plants onward to " + place + ". Neither arrow represents a measured share."), "green", { weight: 2.5 });
  text(1117, 296, "Early wire insulation", 19, "heading");
  card([966, 326, 281, 96], "Rubber", 47, source("rubber", "Rubber for land lines",
    "gardens · telegraph insulation", "Stephenson describes rubber becoming the usual covering for wires over land and in the air."), "green", "plain", "Land and overhead lines");
  card([958, 469, 302, 96], "Gutta-percha", 47, source("gum", "A second tree product",
    "gardens · a gum from Malaya", "For early submarine cables the crucial insulation came from a different tree product, gutta-percha. The earlier seed shipment concerns rubber."), "teal", "plain", "Submarine cables");
  text(1152, 632, "A gum from Malaya", 27, "caption", "teal");
  // The greenhouse acts as a filter between the two counts.
  for (const x of [118,407]) {
    shape([[x,456],[x,429],[x+44,416],[x+88,429],[x+88,456]], "green","green",2);
    line([[x,429],[x+88,429]],1.3,"green");
    for (const dx of [16,36,56,76]) line([[x+dx,429],[x+dx,456]],1.2,"green");
  }
  // Two very different uses for the gums. A pole with hanging wires and
  // a cable resting below the crests explain the split at the right.
  for (const x of [888,1317]) {
    line([[x,410],[x,327]],5);
    for (const dy of [0,21]) {
      line([[x-20,338+dy],[x+20,338+dy]],3);
      for (const dx of [-14,14]) shape(rect(x+dx-3,329+dy,6,9),"paper","ink");
    }
    const sign = x<1000?1:-1;
    for (const y of [328,349]) line(K.smooth([[x+14*sign,y],[x+42*sign,y+11],[x+70*sign,y+13]],6),2,"green");
    for (const y of [480,493,506]) line(K.times(22,i=>[x-28+i*2.4,y+3*Math.sin(i*Math.PI/5)]),1.6,"blue");
    line(K.smooth([[x-30,532],[x-13,541],[x+6,534],[x+25,538]],5),4,"teal");
  }
  // The account distinguishes producers, middlemen and purchasers.
  // Add the market behind the plantation rather than a second line to Kew.
  line([[65,684],[1335,684]],1.5);
  for (const [x, id, title, note] of [
    [225,"estate","Malay Peninsula","The reporter places most of the resulting plantations on the mainland. He describes Chinese immigrants setting up estates and hiring workers from India as well as local Malays."],
    [704,"market","George Town brokers","In his account Chinese brokers buy from producers of several backgrounds. The commercial centre occupies only a few blocks, small beside the plantations it serves."],
    [1176,"buyers","British buyers","The British appear here as purchasers on an open market. The garden story has turned from government strategy to the merchants and growers who actually exchange the crop."],
  ]) card([x-151,702,302,56],title,27,source(id,title,"Penang · plantations and open market",note),"green","page");
  link("estate","market",source("crop","Rubber for sale","Penang · Chinese brokers",
    "Read this arrow as a sale of plantation rubber. Gutta-percha enters the narrative separately in the explanation of insulation."),"green");
  link("market","buyers",source("sale","A market with rules","Penang · contracts and currency",
    "Stephenson credits the market with enforceable contracts and a currency that traders can count on. His analogy with the Internet depends on cooperation among strangers."),"green");
  for (const [r, fill] of [[61, "teal"], [29, "paper"], [19, "gold"]]) shape(oval(703, 845, r), fill, "ink", 2);
  card([58,792,462,96],"Submarine insulation",35,source("sheath","A brown sheath",
    "gardens · salt water","The author describes the brown layer around the core of an old cable as roughly a centimetre thick. He says immersion in salt water improved it. This enlarged section shows the layers without a scale."),"teal","plain","Gutta-percha around the core");
  line([[523,845],[660,845]], 2, "teal");
  line([[703,845],[857,845]], 2, "gold");
  card([862,792,462,96],"Signal in the core",35,source("core","The conductor",
    "gardens · wet wires and early telegraphy","Exposed conductors worked badly in wet weather. That difficulty explains why the history of telegraphy has led the traveller back to two different trees. The drawing represents old wire, before the fibre project."),"gold","plain","The wire inside");
  return { extraSources: passagesFor("Mother Earth Mother Board", "Wired, December 1996", spec, [
      ["George Town and Penang Botanical Gardens, location headings and project forecast", "flag gardens"],
      ["gardens, 1876 transfer and Kew greenhouse", "seeds kew germinate sri-lanka to-gardens to-sri-lanka"],
      ["gardens, bare conductors and salt-water immersion", "rubber gum sheath core"],
      ["Penang, migrant growers and George Town trade", "estate market buyers crop sale"],
    ]), name: "Trees and telegraphs", subtitle: "A stop in Penang", spec,
    note: "A botanical detour explains how early wires stayed insulated. The arrows track cultivation and have equal weight because the shipment split is unknown. The cable section is schematic and historical. The gardens mark a reporting stop. FLAG’s route appears separately." };
}

function cars() {
  const { spec, text, line, shape, card } = board();
  const offer = (id, name, loc, note) => claim(id, name, "Feep · MGBs, Tanks, and Batmobiles · " + loc, note);
  text(905, 83, "The price of a familiar sight", 56, "title");
  text(874, 133, "Four offers at an imaginary crossroads", 25, "caption");
  // One side of the road gives a long roof, the other a continuous track.
  function vehicle(x, y, shapeName, tint) {
    const hull = {
      wagon: [[-118, -20], [-113, -85], [30, -85], [70, -53], [111, -48], [116, -20]],
      sedan: [[-116, -20], [-102, -45], [-59, -52], [-32, -78], [35, -75], [68, -52], [110, -44], [117, -20]],
      fins: [[-114, -20], [-116, -86], [-69, -47], [20, -60], [61, -44], [118, -28], [118, -20]],
      tank: [[-120, -31], [-105, -58], [-50, -58], [-33, -83], [28, -83], [40, -70], [129, -70], [129, -61], [48, -61], [52, -56], [103, -56], [117, -31]],
    }[shapeName];
    shape(hull.map(([dx, dy]) => [x + dx, y + dy]), tint, tint, 3);
    if (shapeName === "tank") shape([[x - 117, y - 31], [x + 114, y - 31], [x + 86, y], [x - 86, y]], "paper", "ink", 2);
    else if (shapeName !== "fins") {
      const a = x - (shapeName === "wagon" ? 92 : 21);
      shape([[a, y - 70], [x + 27, y - 70], [x + 49, y - 52], [a, y - 52]], "paper");
      if (shapeName === "wagon") line([[x - 27, y - 70], [x - 27, y - 52]]);
    }
    const track = shapeName === "tank";
    for (const dx of track ? [-74, -37, 0, 37, 74] : [-72, 72]) {
      shape(oval(x + dx, y - 16, track ? 12 : 19), "paper", "ink", 3);
      shape(oval(x + dx, y - 16, 6), "ink", "ink", 2);
    }
  }
  for (const [x, y, kind, id, name, subtitle, note, tint] of [
    [233, 331, "wagon", "microsoft", "Microsoft", "Windows 95 · station wagon", "The bicycle stands for MS-DOS. A moped kit adds Windows. The station wagon comes later, with Windows 95.", "red"],
    [574, 331, "sedan", "apple", "Apple", "A sealed sedan", "The neighbouring firm offers sleek cars with the mechanism sealed inside.", "ink"],
    [233, 636, "tank", "linux", "Linux volunteers", "A free tank", "Volunteers run a camp where a fourth dealership might have stood. Anyone can drive off in a tank.", "teal"],
    [574, 636, "fins", "be", "Be", "BeOS · Batmobile", "Be sells a flamboyant vehicle. The volunteers next door depart from the original dealership analogy.", "ink"],
  ]) {
    vehicle(x, y, kind, tint);
    card([x - 152, y + 10, 304, 75], name, 31, offer(id, name, "the four corners", note), tint, "plain", subtitle);
  }
  for (const dx of [-28, 28]) for (const [a, b] of [[216, 448], [520, 748]]) line([[402 + dx, a], [402 + dx, b]], 2);
  for (const dy of [-36, 36]) for (const [a, b] of [[66, 374], [430, 753]]) line([[a, 484 + dy], [b, 484 + dy]], 2);
  line([[66, 484], [753, 484]], 2, "ink", "dashed");
  line([[402, 216], [402, 748]], 2, "ink", "dashed");
  line([[780, 200], [780, 748]], 1);
  for (const [i, [id, speaker, turn, note]] of [
    ["price", "Volunteer", "Take one free", "The volunteer offers the tank for nothing and praises its performance."],
    ["service", "Buyer", "Who will fix it?", "The buyer worries about maintenance and points to the mechanics at the station wagon dealership."],
    ["repairs", "Volunteer", "Free repairs at home", "Volunteers will come to the buyer’s house and fix the tank free of charge."],
    ["reply", "Buyer", "Look at all the wagons", "The buyer first objects to having a stranger come to the house. The volunteer barely gets another word in before the buyer points to what other people drive."],
  ].entries()) {
    const y = 229 + i * 141;
    text(1063, y, (i + 1) + " · " + speaker, 17, "heading");
    card([814, y + 12, 506, 78], turn, 35, offer(id, speaker + " · " + turn, "bullhorn dialogue", note), i % 2 ? "red" : "teal", i === 3 || i === 0 ? "box" : "plain");
  }
  line([[82, 783], [1318, 783]], 1.2);
  const book = "Neal Stephenson, In the Beginning… Was the Command Line (Avon, 1999), ";
  const account = where => book + where + " · checked against the unofficial Feep transcription";
  card([56,806,376,90],"Before the pitch",31,
    claim("mgb","A ride in Ames","MGBs, Tanks, and Batmobiles · the friend’s father",
      "The MGB gives a bad account of itself as dependable transport. The teenager loves how it responds to the road. An attachment to an interface precedes the argument about rational purchases.",[1]),"gold","page","The MGB and the road");
  card([454,806,492,90],"Readers mirror the essay",33,
    claim("mirror","A different kind of giveaway","Author’s note · posting the essay",
      "The essay had a distribution problem of its own. Stephenson recalls the traffic bringing down the publisher’s servers. Readers provided mirrors. The note explains how extra copies came about without authenticating this particular transcription.",[3]),"red","plain","The author on publication");
  card([968,806,377,90],"After the pitch",31,
    claim("universe","Free universes","The Right Pinky of God · final support call",
      "In the last thought experiment hackers rush to download a free system for making universes. Even its admirers want an easier interface. The imagined support engineer cannot make life itself simple.",[2]),"teal","page","Who would learn the commands?");
  return { name: "A sale at the crossroads", subtitle: "MGBs, Tanks, and Batmobiles", spec,
    editionSources:[account("MGBs, Tanks, and Batmobiles, the four offers and the bullhorn exchange"),
      account("MGBs, Tanks, and Batmobiles, the opening drive in Ames"),
      account("The Right Pinky of God, the command for a universe and the support call"),
      "https://www.nealstephenson.com/in-the-beginning-was-the-command-line.html"],
    note: "The shops and camp belong to a fable. Vehicle sketches distinguish the offers. The numbered turns condense the exchange. At the end the buyer points to other drivers. The unofficial Feep transcription has yet to be compared with the Avon book. The lower corners look back at Ames and forward to the final support call." };
}

function interview() {
  const { spec, text, line, shape, card, link } = board();
  const post = (id, name, loc, note) => claim(id, name, "Slashdot · 20 October 2004 · " + loc, note);
  card([551, 52, 731, 106], "Roblimo’s contest of wit", 40,
    post("editor", "Roblimo’s introduction", "introduction", "The editor applauds both the readers’ questions and Stephenson’s ability to answer in kind."), "gold", "page");
  line([[84, 200], [1316, 200]], 1.3);
  text(278, 238, "Readers", 19, "heading");
  text(962, 238, "Stephenson", 19, "heading");
  // Align by printed number, underline the change in stance. Each prompt
  // makes a different kind of invitation. None borrows the next reply.
  const pairs = [
    ["arashiakari", "A right to bear code?", "Take it seriously", "The reader asks about a right to code.", "Stephenson suspects a provocation, then chooses to take the question in good faith. He points to freedom of speech. The reader’s intent remains open.", "Accept"],
    ["MosesJones", "Respect for writers", "Change the question", "MosesJones asks about the literary standing of popular writers.", "He refuses the final premise and asks instead why genre writers get so little respect. His answer contrasts accountability to readers with accountability to patrons and critics.", "Reframe"],
    ["randalx", "A new species?", "Explain a reservation", "The reader wonders what would become of humans after the Singularity.", "He compares the prediction to a religious apocalypse and calls this his own mental block. The species conjecture belongs to the question.", "Qualify"],
    ["Call Me Black Cloud", "A fight with Gibson?", "Invent a past", "The question asks who would win a fight with William Gibson.", "Stephenson pretends they fought three times. In the first story he turns into locusts to escape Vancouver and flies to Seattle. This is a comic memoir.", "Play along"],
  ];
  pairs.forEach(([handle, prompt, reply, q, a, move], i) => {
    const n = i + 1, y = 289 + i * 89;
    const tint = i === 3 ? "red" : "teal";
    card([76, y - 37, 396, 74], prompt, 29, post("q" + n, handle, "question " + n, q), "ink", "page", n + " · " + handle);
    card([783, y - 37, 430, 74], reply, i === 3 ? 43 : 34, post("a" + n, reply, "answer " + n, a), tint, i === 3 ? "box" : "plain");
    link("q" + n, "a" + n, post("turn" + n, move, "exchange " + n, q + " " + a), tint, { label: move, size: 23, weight: i === 3 ? 5 : 2 });
    line([[889, y + 40], [1106, y + 40]], i === 3 ? 5 : 2, tint);
  });
  // A little swarm leaves the final answer. Its size has no numerical meaning.
  const rand = K.dice(2004);
  for (let i = 0; i < 19; i++) {
    const x = rand(1233, 1342), y = rand(389, 570);
    shape(K.turned([[x - 8, y - 6], [x + 2, y - 2], [x + 8, y], [x - 8, y + 3], [x - 2, y]], rand(-78, 10), x, y), "gold", "ink", 1);
  }
  // After the swarm, the answers return to the limits of what the
  // interviewee knows or can say. Keep Slashdot’s printed numbering.
  line([[65,604],[1335,604]],1.5);
  text(704,642,"Where he draws the line",26,"heading");
  const second = [
    ["IvyMike", "A reading list", "The open books stand for the first three authors in his fiction list, Matt Ruff, Dan Simmons and China Miéville. The list also contains a game. That entry sets up the next exchange about telling a story in several media."],
    ["Doc Ru", "A fractal mountain", "He declines to say more about I Love Bees, then describes making a mountain profile for illustrations of Goto Dengo’s tunnels. Even a diversion from writing can shape a page."],
    ["querencia", "Money endures?", "Asked about currencies of the future, he points to the sophistication of much earlier finance. He calls his prediction that the mechanics will stay much the same a guess."],
    ["Coryoth", "Leaving BeOS", "He confirms the reader’s hunch about his move to OS X. He admits that much of his earlier essay has aged and doubts he will revise it."],
    ["timothy", "A traveller’s tale", "He answers a practical question about self-defence with Dean King’s account of armed traders overwhelmed by people throwing stones. His advice is to get along with those around you."],
    ["SlashDread", "A data haven?", "A parody of a money-transfer letter ends with a real question about storage. He imagines many portable devices outlasting a fortified centre, then admits he may have missed a regulation or technical point."],
    ["Concerned Onlooker", "A paid silence", "The joke about Spock gives way to a limit on what he can say. He has agreed to sell his ideas on private space flight to Blue Origin. He distinguishes that role from his freedom as a novelist."],
    ["Infonaut", "More than copies", "In the last answer he points to sofas, coffee and readings in bookshops. A publisher likewise does more than duplicate a file. He expects electronic distribution and older practices to coexist."],
  ];
  second.forEach(([speaker, title, note], i) => {
    const n = i+5, x = 62 + 325*(i%4), y = i<4 ? 677 : 806;
    const tint = [6,10,11].includes(n) ? "red" : "teal";
    card([x,y,300,88], title,29,post("a"+n, speaker+" · "+title, "question and answer "+n+" · "+speaker, note),tint,"page",n+" · "+speaker);
  });
  // A magnification of a mountain silhouette, as in answer six. The
  // two profiles preserve the same main summits at different resolutions.
  for (let i=0;i<2;i++) {
    const y = 761 + i * 9;
    const ridge = [[406,y+27],[454,y+13],[498,y+18],[555,y+7],[611,y+18],[632,y+15],[678,y+29]];
    line(i ? K.rough(ridge, {amp:4, levels:3, closed:false, seed:6}) : ridge, 2,i?"red":"teal");
  }
  // A broken arch and the interrupted alliance end the mock memoir.
  const pier = [[113,653],[113,617],[258,617],[258,653],[218,653],[218,642],...K.arc(186,642,32,16,0,-180,12),[154,653]];
  shape(pier,"gold","ink",2);
  line([[184,617],[190,621],[182,625],[187,628]],2,"red");
  for (const x of [106,210]) {
    line([[x,656],[x+55,656]],3);
    line([[x+5,614],[x+50,614]],2);
  }
  card([274,611,220,53],"The Peace Arch",24,
    post("arch","The third fight","answer 4 · Peace Arch","The last duel takes place at the border. A buried device turns the satire into an origin story for Vancouver Island. The arch is drawn intact apart from a crack to identify the scene."),"red");
  card([955,612,367,53],"The rivals make a pact",23,
    post("pact","The duel changes sides","answer 4 · Sterling and the dentist","Gibson and Stephenson unite against Sterling, then ordinary appointments intervene. A dental visit and a writers’ conference end the superhuman conflict."),"red","round");
  for (const [i,x] of [111,187,263].entries()) {
    const y=780;
    shape([[x,y],[x+29,y-5],[x+58,y],[x+58,y+14],[x+29,y+10],[x,y+14]],"paper","teal",1.5);
    line([[x+29,y-5],[x+29,y+10]],1.5,"teal");
  }
  // Roblimo’s headline sets off the interview. Draw the two different
  // speech balloons of a question and an answer beside its credit.
  for (const [x,s,tint] of [[503,-1,"teal"],[1326,1,"red"]]) {
    line(K.arc(x,102,31,33,90,420,30),3,tint);
    line([[x,135],[x+19,149],[x+16,131]],3,tint);
    text(x,114,s<0?"?":"!",38,"title",tint);
  }

  return { extraSources: passagesFor("Neal Stephenson Responds With Wit and Humor", "Slashdot, 20 October 2004", spec, [
      ["introduction and questions 1–3 on code, literary standing and the Singularity", "editor a1 a2 a3"],
      ["question 4, the three fights and the pact with Gibson", "a4 turn4 arch pact"],
      ["questions 5–8, reading, programming, money and BeOS", "a5 a6 a7 a8"],
      ["questions 9–12, travel, storage, Blue Origin and publishing", "a9 a10 a11 a12"],
    ]), name: "Four kinds of answer", subtitle: "Slashdot · 20 October 2004", spec, cartouche: [242, 119],
    note: "Read from a named contributor to the reply. The verbs offer a reading of Stephenson’s choices. The swarm belongs to an invented encounter. Below, read across the two rows in order. Red pages mark answers that place a limit on disclosure or expertise. The two mountain profiles illustrate answer six. Roblimo’s preface and the later comment thread have different speakers." };
}

function innovation() {
  const { spec, line, text, shape, card, link, dot } = board();
  const found = "Executing the Big Stuff";
  const essay = (id, name, note, loc = found) => claim(id, name, "Wired · " + loc, note);
  text(903, 86, "What holds a team together?", 56, "title");
  text(887, 145, "Shared images and two discouraging discoveries", 26, "caption");
  line([[571, 207], [571, 699]], 1.2);
  text(307, 230, "A common image", 19, "heading");
  text(976, 230, "A meeting Stephenson imagines", 24, "heading");
  card([74, 266, 455, 76], "Crow challenges writers", 33,
    essay("crow", "Michael Crow’s challenge", "When Stephenson asks about stalled innovation, Michael Crow asks what futures speculative fiction has given engineers to build.", "opening exchange"));
  // Several sight lines meet a single imaginary robot. Their number carries
  // no claim about the size or makeup of an engineering team.
  const head = [306, 542];
  for (const a of [-126, -102, -78, -54]) {
    const p = r => [head[0] + Math.cos(K.rad(a)) * r, head[1] + Math.sin(K.rad(a)) * r * 0.68];
    line([p(200), p(83)], 2.5, "teal");
    dot(round([p(200)])[0], 10, undefined, "teal", "ring");
  }
  shape(rect(207, 516, 196, 41), "gold", "ink", 3);
  shape(rect(224, 472, 164, 130), "teal", "teal", 4);
  for (const x of [272, 340]) shape(oval(x, 525, 17), "paper", "ink", 3);
  for (let x = 272; x <= 340; x += 17) line([[x, 565], [x, 584]], 4);
  card([213, 610, 182, 63], "Asimov’s robots", 24, essay("robot", "A shared image",
    "One image of a future machine gives people in different fields something they can discuss together.", "Hieroglyph Theory"), "teal", "box");
  card([79, 675, 455, 42], "Karkanias’s hieroglyph", 26, essay("hieroglyph", "Jim Karkanias’s metaphor",
    "Stephenson credits Jim Karkanias with the word for the way a familiar image can gather potential collaborators.", "Hieroglyph Theory"));
  card([820, 262, 318, 86], "Search now", 36, essay("search", "A laptop at the meeting",
    "An engineer looks up a proposal while colleagues are still discussing it. Stephenson supplies two alternative results."), "gold", "box");
  for (const [x, id, title, consequence, note] of [
    [793, "failure", "It failed", "Who will fund it?", "A previous attempt failed. The engineers can imagine the difficulty of raising money for another try."],
    [1163, "success", "It worked", "Who owns it?", "A successful attempt raises the possibility that someone else already holds the patents."],
  ]) {
    card([x - 157, 400, 314, 81], title, 41, essay(id, title, note), "red", "box");
    link("search", id, essay("find-" + id, "Earlier " + id, note), "red", { weight: 4 });
    text(x, 523, consequence, 28, "caption");
    line([[x - 142, 558], [x + 142, 558]], 8, "red");
  }
  text(977, 400, "or", 22, "caption");
  card([592,593,171,97], "Weeks", 29, essay("library","The slow search", "Weeks in a library might give the proposal time to develop before the old attempt turns up. By then the team might understand how the circumstances have changed.", "Executing the Big Stuff · library research"), "teal","page","Library research");
  line([[774, 647], [841, 647]], 3.5, "teal", "dotted");
  dot([774, 647], 9, undefined, "teal", "ring");
  card([848, 601, 455, 93], "Search later?", 39, essay("delay", "An interval to think",
    "Following Tim Harford’s account of Darwin, Stephenson compares an idea to an isolated population. A delay might give the team time to think about the precedent differently. Approval remains uncertain."), "teal", "plain", "Time to rethink the precedent");
  // Bring two other hieroglyphs into view, then separate the work of
  // imagining a launch system from the decision to fund a second try.
  shape(K.smooth([[128,417],[152,449],[149,539],[107,539],[104,449]], 5,true), "paper","blue",3);
  shape([[105,502],[85,538],[85,556],[105,536]],"blue","blue");
  shape([[151,502],[171,538],[171,556],[151,536]],"blue","blue");
  for (const y of [460, 491]) shape(oval(128,y,10), "blue","blue",2);
  shape([[112,540],[144,540],[151,551],[105,551]],"gold","ink");
  shape(K.smooth([[112,554],[128,565],[144,554],[128,600]],5,true),"red","red");
  for (const [x,y] of [[487,431],[448,496],[525,551]]) {
    const top = [[x-31,y],[x,y-17],[x+31,y],[x,y+17]];
    shape(top, "gold","teal",2);
    for (const s of [-1,1]) shape([[x,y+17],[x+31*s,y],[x+31*s,y+38],[x,y+55]],s<0?"teal":"paper","teal",2);
  }
  line([[487,486],[487,520],[494,520],[494,550]],3,"teal");
  card([54,610,154,63],"Rocket",28,essay("rocket","Heinlein’s rocket ships",
    "Heinlein’s ships join Asimov’s robots in the list of images engineers already know. The later examples of alternative launch systems put the difficulty of departing from that familiar picture back on the table.", "Hieroglyph Theory · examples"),"blue");
  card([398,610,166,63],"Cyberspace",26,essay("cyberspace","Gibson’s cyberspace",
    "The third example gives a shared name to an environment. The connected blocks here suggest the problem of picturing it. The essay offers no design for the network.", "Hieroglyph Theory · examples"),"teal");
  line([[68,721],[1332,721]],1.5);
  // One valley, two trajectories. The same starting point admits a
  // smaller immediate gain and a speculative higher destination.
  const hill = K.smooth([[76,871],[166,819],[254,795],[325,827],[432,884],[524,863],[661,781],[729,750],[813,792]],9);
  shape([...hill,[813,900],[76,900]],"green","green",2);
  const climb = K.smooth([[134,809],[203,783],[251,782]],5);
  line(climb,5,"teal");
  line([[236,773],[251,782],[235,790]],4,"teal");
  line(K.smooth([[251,782],[330,812],[431,870],[521,846],[664,765],[718,738]],8),3,"red","dashed");
  line([[700,737],[718,738],[709,751]],3,"red");
  card([64,732,277,46],"A local gain",26,essay("local","The first hill",
    "In the closing comparison a manager can keep improving what already exists. Stephenson gives the example of adding bike lanes while a larger energy problem persists.", "closing paragraph · the local maximum"),"teal");
  card([357,755,186,49],"A loss",26,essay("valley","Crossing the valley",
    "The dashed descent represents a temporary loss. An organisation judged on its next report may abandon the attempt before anyone can tell how high the second hill is.", "quarterly results and the final valley"),"red","box");
  card([857,751,473,62],"Keep the shuttle tanks?",32,essay("tanks","A discarded resource",
    "He asks what the external tanks could have supplied if retained in orbit. He imagines joining them into structures and using leftover propellant to make water. The question is counterfactual.", "Executing the Big Stuff · tanks after separation"),"blue");
  card([857,830,473,68],"Who can wait for a return?",29,essay("quarter","The next quarterly report",
    "A group can postpone a search. Its manager may still have to defend an immediate loss. The essay moves from a room of engineers to the timetable imposed by investors.", "closing argument · corporate decisions"),"red","page");
  return { extraSources: passagesFor("Innovation Starvation", "Wired, 27 October 2011", spec, [
      ["Future Tense, the two theories and Crow’s reply", "rocket cyberspace robot hieroglyph crow"],
      ["Executing the Big Stuff, the external tanks and proposed alternatives", "tanks"],
      ["the laptop at the meeting and Harford’s Galápagos comparison", "search failure success delay library"],
      ["quarterly reporting and the two hills in the final paragraph", "quarter valley local"],
    ]), name: "Before the search", subtitle: "Hieroglyph Theory · Executing the Big Stuff", spec,
    note: "A robot stands for the image multiple specialists can share. In the imagined meeting either kind of search result can stop work at the red bar. The dotted line gives the team time. Below, the solid climb and dashed descent trace the closing analogy of two hills. The heights have no numerical scale." };
}

// The facing pages compare editorial decisions, not page counts or the
// pagination of either edition. Only the two new pieces get a star.
function remarks() {
  const { spec, text, line, shape, card } = board();
  const intro = (id, name, loc, note, refs) => claim(id, name, "UK introduction · " + loc, note, refs);
  text(891, 89, "Two reports, two decisions", 55, "title");
  text(891, 144, "Stephenson rereads his work for Wired.", 29, "caption");
  // A shallow arch across each leaf, a few page edges and a cloth binding.
  for (const side of [-1, 1]) {
    for (let i = 3; i >= 0; i--) {
      const x = 601 + i * 12;
      const edge = y => K.times(21, k => {
        const t = k / 20;
        return [700 + side * t * x, y + 7 * i - t * 25 - Math.sin(Math.PI * t) * 22];
      });
      shape([...edge(244 + i * 2), ...edge(736 + i * 3).reverse()], i === 3 ? "teal" : "paper", "ink", i === 3 ? 3 : 1.6);
    }
    const x = 700 + side * 310;
    line([[700 + side * 13, 273], [700 + side * 13, 719]], 1.5, "gold");
    line([[x - 240, 475], [x + 240, 475]], 1.3, "gold");
    line([[x - 240, 589], [x + 240, 589]], 1.3, "gold");
    const star = K.times(16, i => {
      const a = Math.PI * i / 8, r = i % 2 ? 9 : 21;
      return [x - 182 + r * Math.cos(a), 634 + r * Math.sin(a)];
    });
    shape(star, "gold", "gold", 2.6);
  }
  shape([[674, 716], [701, 728], [727, 716], [727, 810], [700, 791], [674, 810]], "red", "red", 2);
  text(390, 286, "In the Kingdom of Mao Bell", 34, "title");
  text(1010, 286, "Mother Earth, Mother Board", 34, "title");

  // Scissors interrupt one rule. The other runs from terminal to terminal.
  for (const sign of [-1, 1]) {
    const y = 353 + sign * 16;
    shape(oval(344, y, 17, 12), "paper", "red", 4);
    shape([[358, y - sign * 3], [388, 353 - sign * 5], [450, 353 - sign * 28],
      [446, 353 - sign * 19], [390, 353 + sign * 4], [360, y + sign * 5]], "gold", "ink", 2);
  }
  shape(oval(390, 353, 5), "paper", "ink", 2);
  for (const [a, b] of [[160, 309], [468, 620]]) line([[a, 353], [b, 353]], 5, "red", "dashed");
  line([[780, 353], [1240, 353]], 5, "teal");
  for (const x of [780, 1240]) shape(oval(x, 353, 9), "gold", "teal", 3);

  card([138, 392, 504, 70], "Anecdotes only", 53, intro("mao", "Mao Bell in pieces", "two Wired reports",
    "Some old insights now strike Stephenson as obvious or wrong. He rescues anecdotes. Both contents lists flag the selection.", [0, 1]), "red", "box");
  card([758, 392, 504, 70], "Kept intact", 53, intro("cable", "The cable report survives", "two Wired reports",
    "Stephenson thinks his later report has aged better and says he kept it whole. The US preview preserves the digression on rubber seeds at Kew.", [0, 1]), "teal", "box");
  text(390, 511, "Other cuts", 19, "heading", "red");
  text(1010, 511, "Stories retained", 19, "heading", "teal");
  card([146, 523, 239, 52], "Slashdot replies", 30, intro("slashdot", "The shorter interview", "Slashdot",
    "Replies that Stephenson thinks mattered only to the site’s readers eight years earlier disappear from the collected interview."));
  card([405, 523, 226, 52], "All of Jipi", 30, intro("jipi", "One story goes", "short fiction",
    "Stephenson finds Jipi and the Paranoid Chip laboured when he rereads it. He omits the story altogether."));
  for (const [x, w, id, title, item] of [[757, 102, "spew", "Spew", 11], [878, 396, "caper", "The Great Simoleon Caper", 19]]) {
    card([x, 523, w, 52], title, 31, claim(id, title, "UK introduction · short fiction and US contents · item " + item,
      "Stephenson names " + title + " as one of two stories to survive his selection. Its place in the contents tells us nothing about cuts within it.", [0, 1]));
  }
  card([244, 607, 340, 53], "Arsebestos", 40, claim("essay", "A new essay on sitting",
    "UK introduction · original pieces and Arsebestos · opening, mailbox and treadmill",
    "A boy watches Scrooge pace while Cratchit sits. Years later a trip to the mailbox shrinks to a twitch of the fingers. Stephenson ends up walking as he types. Publishers Weekly counts this essay among the new pieces.", [0, 2]));
  card([857, 607, 365, 53], "One sentence", 40, intro("sentence", "A new beginning", "original pieces",
    "Stephenson promises an unfinished piece of fiction. In the introduction he withholds its title and says he will leave it at one sentence."));
  // Match the two previews by ordinal, excluding title matter and the
  // introduction. A triplet fits beneath each third of a facing leaf.
  const sections = [
    ["Sitting, an interview and a date", "Arsebestos (2012) opens the sequence. The 2004 Slashdot interview follows. Third comes Metaphysics in the Royal Society 1715–2010. Its title agrees across the editions, even though the extra year printed after it changes."],
    ["Two essays and a lecture", "It’s All Geek to Me (2007) precedes Turn On, Tune In, Veg Out (2006). The Gresham College Lecture (2008) ends this group. In the acknowledgments Stephenson pairs the college with the Royal Society as hosts who surprised him by inviting him."],
    ["The fragment between reports", "Spew and the extracts from In the Kingdom of Mao Bell both bear 1994. Between those extracts and the intact cable piece the lists put Under-Constable Proudfoot (2012). The introduction tells readers to discover the fragment for themselves."],
    ["A full report and an earlier piece", "Mother Earth, Mother Board (1996) leads to The Salon Interview (2004) and back to Blind Secularism (1993). The order shows why an earlier date does not place a title nearer the front. Kevin Kelly receives thanks for persuading the author to take on the wire."],
    ["Two books and a short story", "Both lists date the Time magazine piece about Anathem to 2012 and the foreword to Everything and More to 2003. The second of the two older stories that survive the selection, The Great Simoleon Caper, follows with a 1995 date."],
    ["The last three contributions", "Locked In and Innovation Starvation both carry 2011. Why I Am a Bad Correspondent closes the list under 1998. The contents cannot date the web version. Next come permissions in Britain and author information in America."],
  ];
  for (const [i, [name, note]] of sections.entries()) {
    const x = 205 + 185 * (i % 3) + (i > 2 ? 620 : 0);
    const first = 3 * i + 1;
    const range = first + "–" + (first + 2);
    card([x - 72, 666, 144, 40], range, 25, claim("titles-" + first, name,
      "UK contents · contributions " + range + " and US contents · items " + (first + 4) + "–" + (first + 6),
      note, [0, 1]), "ink", "page");
  }
  text(700, 848, "Stars mark new writing.", 24, "caption", "gold");
  text(700, 884, "Tabs count titles.", 22, "caption");
  for (const [x, country, year, ref] of [[336, "UK", 2010, 0], [1064, "US", 2012, 1]]) {
    card([x - 232, 788, 464, 54], country + " · 18 contributions", 34,
      claim(country.toLowerCase(), country + " contents", country + " preview · Arsebestos through Why I Am a Bad Correspondent",
        "Count each title after the introduction once, including the fragment. The " + country + " list dates the Royal Society piece to " + year + ". The Guardian counts sixteen pieces without explaining the difference.", [ref, 3]));
    text(x, 882, "Royal Society piece · " + year, 26, "caption");
  }
  return { name: "Making the cut", subtitle: "UK and US previews · 2012", spec,
    limits: "The previews document editorial choices and sample the resulting prose. They cannot establish every cut. The Guardian’s count of sixteen identifies no missing title.",
    note: "The facing pages compare decisions described in the introduction. The broken rule marks excerpts and the continuous one the author’s claim of a complete reprint. Two stars show what he added. Open each numbered tab to read the matching titles in order. The first tab begins after the introduction." };
}

// A newsletter can give a month, a day or neither. Date the calendars
// by the post and leave both publication claims in the future tense.
function graphomane() {
  const { spec, text, line, shape, card, link } = board();
  const birthday = (id, name, loc, note) => claim(id, name, "31 October 2025 · " + loc, note, [1]);
  text(895, 89, "When was D: Heavy Water due?", 58, "title");
  text(895, 143, "A tentative month becomes a specific date.", 28, "caption");

  text(235, 253, "Writing D", 22, "heading");
  card([60, 293, 350, 65], "Draft delivered", 39, birthday("draft", "A summer delivery", "D, opening",
    "Stephenson reports handing in the manuscript during the summer. The post supplies no day of delivery."), "teal", "page");
  text(235, 398, "Summer 2025", 26, "caption");
  card([60, 442, 350, 65], "Changes agreed", 39, birthday("changes", "Agreement with Jen Brehl", "D, opening",
    "The author and his editor agree on changes. Stephenson says they spoke the previous week."), "teal", "page");
  card([60, 542, 350, 62], "Revision ahead", 37, birthday("revision", "A draft still to come", "D, opening",
    "He expects to work the changes into a fresh draft over the coming weeks. The post leaves that work ahead of him."), "gold", "plain");
  link("changes", "revision", birthday("plans", "From agreement to intention", "D, revisions",
    "The conversation has taken place. The revised text still lies ahead."), "gold", { line: "dotted" });

  for (const [x, post, tint, label] of [[658, "31 October 2025", "gold", "Probable release"], [1131, "10 October 2026", "teal", "Announced release"]]) {
    for (const shift of [12, 6, 0]) shape(rect(x - 190 + shift, 230 + shift, 380, 327), "paper", "ink", 1.6);
    shape(rect(x - 190, 230, 380, 88), tint, tint, 2.8);
    for (const dx of [-135, -90, 90, 135]) {
      shape(oval(x + dx, 248, 8), "paper", "ink", 2);
      shape(rect(x + dx - 4, 210, 8, 40), "gold", "ink", 2);
    }
    text(x, 294, post + " post", 23, "heading", tint);
    text(x, 364, label, 25, "caption", tint);
    line([[x - 140, 459], [x + 140, 459]], 2, tint, x === 658 ? "dashed" : "solid");
    text(x, 525, "2026", 50, "title", tint);
  }
  card([486, 372, 344, 80], "September", 49, birthday("september", "A probable month", "D, opening",
    "In the birthday update Stephenson offers September 2026 as a probable publication month. He gives no day."));
  card([959, 372, 344, 80], "13 October", 52, claim("october", "Tuesday, 13 October",
    "10 October 2026 · D, first paragraph",
    "Writing from New York, Stephenson now names Tuesday for release of D: Heavy Water and for the start of his book tour. Both still lie ahead as he writes.", [3]));
  link("september", "october", claim("change", "The date changes",
    "31 October 2025 · D, opening and 10 October 2026 · D, first paragraph",
    "The same novel has a different expected publication date in the later post. Neither announcement verifies a completed release.", [1, 3]), "red", { weight: 5, line: "dashed" });
  // The first notice has two quite different time scales. Set the range
  // of the story apart from the date of the manuscript.
  line([[64, 611], [411, 611]], 1.6, "ink");
  card([60, 617, 350, 55], "1934 – mid-1940", 32, birthday("period", "Inside the novel", "D, Polostan and the 1930s",
    "D resumes the story in 1934 and carries it to the middle of 1940. The author wants to recover years that accounts focused on the Manhattan Project often pass over. These dates belong to the fiction."), "ink", "plain", "Story years");
  card([470, 590, 360, 69], "10 October · signing", 31, claim("signing", "Signing ahead of publication",
    "10 October 2026 · D, opening and archive listing",
    "The writer is already in New York. He expects to sign the book at the second of two Comic Con appearances that afternoon. The archive dates the post to 10 October.", [2, 3]), "red", "page", "New York · planned");
  card([957, 590, 366, 69], "13 October · tour", 32, claim("tour", "A planned circuit from Seattle",
    "10 October 2026 · D, last two sentences",
    "He lists Seattle, Portland, San Francisco and Boulder before St. Louis, Austin, New York and Boston. His final planned stop is Seattle again. The post gives the start day alone.", [3]), "teal", "page", "Seattle and back · planned");
  link("signing", "tour", claim("before", "An early chance to get a copy",
    "10 October 2026 · D, Comic Con and tour list",
    "Readers in New York might get a signed copy three days before the announced release. The writer distinguishes the convention appearances from the tour proper.", [3]), "red", { line: "dashed" });
  line([[61, 688], [1339, 688]], 1.6);
  text(700, 726, "Whenere", 25, "heading");
  const stages = [
    [245, "4 July 2024", "Karen Laur’s idea", claim("laur", "Karen Laur’s part", "4 July 2024 · Whenere, opening",
      "Stephenson credits Karen Laur with the idea behind Whenere, a project that grew out of Virj. He promises a future interview with her.")],
    [700, "31 October 2025", "Preparing to test", birthday("testing", "First tests ahead", "Whenere, user testing",
      "He describes the team putting the system in shape for its first user tests and easing off on pitches.")],
    [1155, "4 December 2026", "Volunteers wanted", claim("appeal", "A call for testers", "4 December 2026 · Whenere, call to action and closing plans",
      "Stephenson invites volunteers to write scenes set in Regency England. A contest remains a hope for a later phase.", [4])],
  ];
  for (const [x, post, label, evidence] of stages) {
    text(x, 756, post, 26, "caption");
    card([x - 174, 772, 348, 59], label, 35, evidence, "ink", "box");
  }
  link("laur", "testing", claim("building", "Who does the work?",
    "4 July 2024 · Whenere, opening and 31 October 2025 · programming and fundraising",
    "In the later account Laur is CEO and joins Stephenson at a summit. His own part includes raising money and writing code. He describes a web application, language models and a client built with Unreal Engine.", [0, 1]), "teal");
  link("testing", "appeal", claim("recruiting", "Who can try it?",
    "31 October 2025 · initial tests and 4 December 2026 · applications",
    "The birthday post puts the system in the workshop. The later call asks people to apply by 11 December. Admission depends in part on how many participants the early platform can support.", [1, 4]), "teal");
  const play = (id, name, part, note) => claim(id, name, "4 December 2026 · " + part, note, [4]);
  // The browser and the stage belong to the December invitation.
  shape(rect(84, 849, 80, 61), "paper", "ink", 2.5);
  line([[84, 863], [164, 863]], 2, "ink");
  for (const x of [93, 101, 109]) line([[x, 855], [x + 3, 855]], 3, "teal");
  for (const [y, end] of [[874, 133], [885, 148], [896, 127]]) line([[96, y], [end, y]], 2.4);
  line([[131, 890], [131, 901]], 2, "red");
  card([177, 847, 241, 70], "Write online", 28, play("web", "A tool for the writer", "call to action and time estimate",
    "The script editor runs in a browser. Stephenson estimates about half an hour to learn it and a few hours to make a short episode set in Regency England. The estimates describe the invitation."), "teal", "plain", "December test");
  shape(rect(797, 849, 80, 61), "paper", "ink", 2.5);
  for (const sign of [-1, 1]) {
    const x = 837 + sign * 40;
    shape([[x, 849], [837, 849], [x - sign * 26, 864], [x - sign * 10, 887], [x - sign * 19, 910], [x, 910]], "red", "red");
  }
  shape([[830, 870], [847, 881], [830, 892]], "teal", "teal", 2);
  card([519, 847, 255, 70], "Play in Fortnite", 27, play("stage", "From a text to a performance", "platform and episodes",
    "The proposal turns a participant’s script into an animated scene in a three-dimensional setting. Playback depends on access to Fortnite. The post asks applicants to have an Epic Games account."), "teal", "plain", "Regency England");
  link("web", "stage", play("perform", "One story, two tools", "browser editor and devices",
    "A device suitable for the writing stage need not support the performance. Stephenson uses the Mac as an example in this announcement."), "teal", { weight: 2 });
  card([978, 847, 350, 70], "A January contest?", 30, play("contest", "A prize held in reserve", "last paragraph",
    "He hopes to hold a later contest, show the winning episodes as videos and give the winners signed copies of Fordyce’s Sermons. The post sets that idea apart from the December test."), "gold", "page", "A separate proposal");
  return { name: "Dates in dispatches", subtitle: "Four posts · 2024–26", spec,
    extraSources: ["https://nealstephenson.substack.com/p/d", "https://nealstephenson.substack.com/p/whenere-seeking-intrepid-play-testers"],
    limits: "These posts announce a signing and invite testers. They leave attendance, testing results and the promised interview with Karen Laur open.",
    note: "Each calendar carries the posting date above the expected publication date. The upper arrow compares announcements. Below it are the plans made in October. The lower row follows Whenere through three posts, from the original credit to a call for volunteers. The browser and stage diagram shows the proposed test." };
}

function writing() {
  const { spec, line, text, shape, card, dot, link } = board();
  const essay = (id, name, loc, note) => claim(id, name, "Web essay · " + loc, note);
  text(895, 84, "The same four hours", 50, "title");
  text(895, 138, "How often must the novelist start again?", 26, "caption");
  // Two invitations make the same demand on the writer. An envelope and
  // a lectern stand outside the bars, since neither has a fixed duration.
  line([[72, 252], [160, 252], [160, 310], [72, 310], [72, 252], [116, 286], [160, 252]], 3, "teal");
  for (const x of [72, 160]) line([[x, 310], [x < 100 ? 104 : 128, 278]], 2, "teal");
  card([178, 240, 241, 82], "A letter", 30, essay("letter", "When a novel ends", "opening · the reader’s wish",
    "He knows the desire to write to an author from his own reading. Finishing a good book can feel like losing a correspondent. A letter offers a way to resume the conversation."), "teal", "plain", "A few minutes");
  line([[88, 455], [80, 386], [152, 386], [144, 455], [88, 455]], 3, "red");
  line([[73, 386], [73, 377], [159, 377], [159, 386], [73, 386]], 3, "red");
  line(K.smooth([[126, 377], [129, 352], [119, 346], [108, 349]], 5), 3, "red");
  line([[106, 349], [98, 352]], 8, "red");
  card([178, 377, 241, 82], "A talk", 30, essay("talk", "The public invitation", "conventions and the FedEx drop box",
    "A panel or signing sounds like a welcome addition to the occasional trip to mail a manuscript. The comparison changes when he counts how many times he must regain concentration."), "red", "plain", "A day trip");
  link("letter", "talk", essay("requests", "A common demand", "conference invitation and email",
    "The essay puts private replies and public appearances on one scale. Both ask for direct access to the writer, even when the invitation is welcome."), "ink", { arrow: "none", line: "dotted" });
  const hour = 191, start = 486;
  for (const i of [0, 1]) {
    const y = 245 + i * 164, tint = i ? "red" : "teal";
    const title = i ? "Two hours twice" : "In one stretch";
    const note = i ? "The two halves add up to four hours. Each demands a fresh start on the novel. The jagged gap leaves the length and cause of the interruption open."
      : "A single uninterrupted stretch lets him settle into the work. The four cells measure available time. They say nothing about when he begins producing finished sentences.";
    card([454, y - 63, 380, 57], title, 31, essay(i ? "pairs" : "whole", title, "four quiet hours", note));
    text(1110, y - 21, i ? "Two starts" : "One start", 21, "heading", tint);
    for (let j = 0; j < 4; j++) {
      const dx = i === 0 ? 0 : j < 2 ? -28 : 28;
      const x = start + hour * j + dx;
      shape(rect(x, y, hour, 55), tint, tint, 2);
      text(x + hour / 2, y + 38, "1 hour", 27);
    }
    for (let j = 0; j <= i; j++) {
      const n = 4 / (1 + i), x = start + j * n * hour + (i === 0 ? 0 : j ? 28 : -28);
      line([[x, y + 62], [x, y + 77], [x + n * hour, y + 77], [x + n * hour, y + 62]], 3, tint);
      dot([x, y + 77], 9, undefined, tint);
    }
  }
  line([[856, 409], [880, 423], [856, 437], [880, 451], [856, 465]], 4, "red");
  line([[70, 519], [1330, 519]], 1.5);
  card([70, 552, 363, 96], "Before the message", 30, essay("anticipation", "The cost of anticipation",
    "four quiet hours · expected interruption", "Even the suspicion that someone might interrupt can keep him from working. Both strips still show four hours because this loss can occur before a minute actually goes missing."), "red", "box", "Expectation breaks the spell");
  // The windows represent two illustrative arrangements of the same three
  // writing days over three weeks. The essay specifies neither count.
  for (const [x, days, id, title, note, tint] of [
    [487, [1, 2, 3], "chapter", "A chapter across days", "Several days in succession, each with a quiet four hours, can yield a chapter. The calendar models three such days. The essay sets no fixed number.", "teal"],
    [921, [1, 8, 15], "weeks", "Across weeks", "The same hours, scattered over weeks, are nearly useless to him. Read each calendar across by week. The example holds the total writing time constant.", "red"],
  ]) {
    const y = 552;
    line([[x, y], [x + 175, y], [x + 175, y + 95], [x, y + 95], [x, y]], 2, tint);
    for (let j = 1; j < 7; j++) line([[x + 25*j, y + 20], [x + 25*j, y + 95]], 1);
    for (let j = 0; j < 3; j++) line([[x, y + 20 + 25*j], [x + 175, y + 20 + 25*j]], 1.5);
    for (const dx of [24, 151]) line(K.arc(x + dx, y + 3, 6, 9, 0, 300, 14), 3, tint);
    for (const day of days) {
      const a = x + 25 * (day % 7), b = y + 20 + Math.floor(day / 7) * 25;
      line([[a+5,b+12], [a+11,b+18], [a+20,b+5]], 4, tint);
    }
    card([x+181, 554, 225, 95], title, 24, essay(id, title, "consecutive days and scattered hours", note), tint);
  }
  text(915, 690, "Each tick stands for a four-hour day in this example.", 20, "caption");
  line([[70, 718], [1330, 718]], 1.5);
  // A bound copy with a gutter, page block and flowing lines of type.
  for (const s of [-1, 1]) {
    const page = (x, y) => [690 + s*x, y];
    const arc = (y, end) => K.smooth([page(0, y), page(26, y-9), page(76, y-14), page(end, y-10)], 5);
    line([...arc(779, 124), page(124, 865), ...arc(875, 124).reverse(), page(0, 779)], 3, "teal");
    for (const y of [882, 889]) line([...arc(y, 131), page(131, y-103)], 2, "ink");
    for (const [i, w] of [64, 109, 108, 111, 73, 110, 98].entries()) {
      const y = 783 + i * 12;
      line(K.smooth([page(16, y), page(41, y-6), page(w, y-7)], 5), i ? 1.5 : 4, "ink");
    }
  }
  card([68, 753, 449, 67], "Years between covers", 32, essay("cut", "The author and the actor",
    "opening · movie comparison", "He likens a novel to a film. Most of the labour disappears from the finished product. A reader who meets him hears an ordinary speaker without the benefit of years of revision."), "teal");
  card([68, 827, 449, 69], "Many possible readers", 30, essay("audience", "Who gets the result?",
    "what replaces the novel", "He thinks a book can outlast the occasion and reach more people. A reply goes to one person, and the talk reaches whoever came to hear it. The scale of that difference remains a hope."), "teal");
  card([868, 750, 465, 70], "Company after work", 31, essay("company", "What keeps him sociable",
    "penultimate paragraph · daily fiction", "He opens by rejecting the label of recluse. Near the end he gives a reason. He finds himself easier to live with on days when he has written fiction."), "red");
  card([868, 824, 465, 73], "An apology by form letter", 30, essay("apology", "A reply to many readers",
    "final paragraph · staffing and forgiveness", "Book sales support him without paying for staff to handle the mail. The essay itself offers one response to many readers. He ends by asking their forgiveness for the unanswered letters."), "red", "page");
  return { extraSources: passagesFor("Why I Am a Bad Correspondent", "author’s web essay, undated", spec, [
      ["opening, the imagined friendship and the movie actor", "letter cut"],
      ["the conference invitation and the FedEx drop box", "talk requests"],
      ["four quiet hours and consecutive days", "whole pairs anticipation chapter weeks"],
      ["closing choice, daily writing and the cost of hiring staff", "company audience apology"],
    ]), name: "A novelist’s mail", subtitle: "An undated essay collected in 2012", spec,
    limits: "Stephenson describes one working habit. The web essay carries no date to confirm the suggested 1998 appearance.",
    note: "A dot begins each stretch of concentration. The zigzag separates the hours without measuring the interruption. Below, two sample calendars distribute three writing days over three weeks. The numbers illustrate the comparison. Stephenson gives no fixed day count or productivity rate." };
}

// Natural Earth v5.1.2, in [longitude, latitude]. The kit's 110m land
// omits islands that carry a landing. Replace only short approaches with
// 50m land arcs (simplified to 0.035–0.1°) and retain those islands at 10m.
// Arc endpoints name their neighbours in the original coastline.
function cableTerrain(M, map, base) {
  const approaches = [
    [[-3.62, 50.23], [-3.79, 50.23], [-4.19, 50.39], [-4.73, 50.29], [-5.01, 50.16], [-5.12, 50.04],
     [-5.23, 50.02], [-5.43, 50.1], [-5.66, 50.08], [-5.57, 50.2], [-5.34, 50.25], [-4.58, 50.78],
     [-4.52, 50.98], [-4.3, 51.03], [-4.31, 51.21]], // Cornwall
    [[129.47, 35.63], [129.21, 35.18], [128.51, 35.1], [128.44, 34.87], [128.04, 35.02], [127.71, 34.95],
     [127.72, 34.72], [127.4, 34.82], [127.48, 34.63], [127.32, 34.46], [127.17, 34.55], [127.25, 34.76],
     [126.9, 34.44], [126.75, 34.51], [126.53, 34.31], [126.26, 34.67], [126.52, 34.7], [126.59, 34.82],
     [126.42, 34.82], [126.29, 35.15], [126.61, 35.57], [126.49, 35.61], [126.56, 35.68]], // Geoje
    [[115.89, 22.78], [115.64, 22.85], [115.38, 22.72], [115.2, 22.82], [114.85, 22.62], [114.65, 22.76],
     [114.55, 22.53], [114.27, 22.54], [114.34, 22.4], [114.27, 22.3], [113.9, 22.4], [114.02, 22.51],
     [113.62, 22.86], [113.62, 23.13], [113.52, 23.1], [113.33, 22.91], [113.55, 22.59], [113.55, 22.22],
     [113.15, 22.07], [113.09, 22.21], [112.95, 21.91], [112.81, 21.94], [112.59, 21.78], [112.36, 21.98],
     [112.39, 21.8], [112.3, 21.74], [111.94, 21.85], [111.6, 21.56], [111.02, 21.51], [111, 21.43],
     [110.79, 21.4]], // Pearl River
    [[99.87, 9.21], [99.99, 8.59], [100.28, 8.27], [100.55, 7.23], [100.28, 7.55], [100.26, 7.77],
     [100.16, 7.6], [100.42, 7.19], [101.02, 6.86], [101.5, 6.87], [103.2, 5.26], [103.45, 4.67],
     [103.36, 3.77], [103.44, 2.93], [103.81, 2.58], [104.22, 1.72], [104.25, 1.39], [103.98, 1.62],
     [103.99, 1.45], [103.48, 1.33], [103.36, 1.55], [102.73, 1.86], [101.3, 2.89], [101.3, 3.25],
     [100.72, 3.97], [100.8, 4.02], [100.61, 4.37], [100.26, 6.18], [99.7, 6.88], [99.6, 7.36], [99.36, 7.37],
     [99.05, 7.89], [98.5, 8.38]], // Malay Peninsula
    [[33.92, 27.65], [33.76, 28.05], [33.25, 28.57], [32.57, 29.97], [32.36, 29.63], [32.9, 28.57],
     [33.55, 27.9], [33.55, 27.61], [33.85, 27.18], [34.1, 26.14]], // Gulf of Suez
    [[39.27, 15.92], [39.79, 15.12], [39.86, 15.47], [40.2, 15.01], [41.18, 14.62], [41.66, 13.98],
     [42.25, 13.59], [42.4, 13.21], [42.8, 12.86], [43.08, 12.82], [43.38, 12.09], [42.72, 11.74]], // Bab el Mandeb
    [[54.01, 24.12], [54.4, 24.28], [54.75, 24.81], [55.94, 25.79], [56.38, 26.36], [56.37, 25.02],
     [56.85, 24.24]], // Strait of Hormuz
    [[-4.37, 36.68], [-4.43, 36.7], [-4.67, 36.51], [-5.17, 36.42], [-5.36, 36.13], [-5.44, 36.15],
     [-5.46, 36.07], [-5.63, 36.03], [-6.04, 36.19], [-6.23, 36.43], [-6.27, 36.6], [-6.38, 36.64],
     [-6.41, 36.73], [-6.22, 36.91], [-6.4, 36.83], [-6.52, 36.94]], // Gibraltar
  ];
  const shores = base.map(ring => ring.slice());
  const matches = point => ([x, y]) => x === point[0] && y === point[1];
  for (const arc of approaches) {
    const ring = shores.find(r => r.some(matches(arc[0])));
    if (!ring) throw Error("Check FLAG shoreline source");
    const first = ring.findIndex(matches(arc[0])), last = ring.findIndex(matches(arc.at(-1)));
    if (last <= first) throw Error("Check FLAG shoreline joins");
    ring.splice(first, last - first + 1, ...arc);
  }
  // The coast of New Siberia in the New Siberian Islands.
  // Replace the kit’s four-point shorthand with the 50m land outline.
  const north = shores.findIndex(r => r[0][0] === 150.73 && r[0][1] === 75.08);
  if (north < 0) throw Error("Check New Siberian Islands");
  shores[north] = [[146.8,75.37],[148.43,75.41],[148.51,75.39],[148.48,75.27],[148.59,75.24],[150.1,75.22],
    [150.53,75.1],[150.82,75.16],[150.58,74.92],[149.6,74.77],[148.3,74.8],[146.15,75.2],[146.44,75.56],[146.75,75.51]];
  const islands = [
    [[100.31, 5.45], [100.34, 5.42], [100.29, 5.26], [100.18, 5.27], [100.19, 5.4], [100.18, 5.46],
     [100.21, 5.44], [100.27, 5.47]], // Penang
    [[113.85, 22.2], [113.84, 22.23], [113.89, 22.29], [113.98, 22.3], [114.04, 22.35], [114.05, 22.32],
     [114.01, 22.31], [114, 22.22], [113.95, 22.24], [113.92, 22.21], [113.89, 22.22]], // Lan Tao
    [[128.75, 34.87], [128.72, 34.84], [128.74, 34.79], [128.69, 34.81], [128.66, 34.77], [128.69, 34.74],
     [128.68, 34.72], [128.58, 34.71], [128.62, 34.73], [128.6, 34.77], [128.57, 34.75], [128.56, 34.78],
     [128.59, 34.79], [128.6, 34.84], [128.53, 34.81], [128.49, 34.85], [128.49, 34.88], [128.57, 34.91],
     [128.65, 34.89], [128.61, 34.95], [128.69, 34.99], [128.68, 35], [128.7, 35.03], [128.72, 35.02],
     [128.73, 34.94], [128.71, 34.88], [128.74, 34.89]], // Koje-do
  ];
  // Caspian hole from 110m land. Lake shores from 50m lakes.
  const lakes = [
    [[49.11, 41.28], [50.39, 40.26], [49.57, 40.18], [48.86, 38.82], [49.2, 37.58], [52.26, 36.7],
     [53.92, 37.2], [53.88, 38.95], [53.1, 39.29], [53.36, 39.98], [52.69, 40.03], [52.92, 40.88],
     [54.74, 40.95], [53.72, 42.12], [52.92, 41.87], [52.81, 41.14], [52.5, 42.79], [51.34, 43.13],
     [50.31, 44.61], [51.28, 44.51], [51.32, 45.25], [53.04, 45.26], [53.22, 46.23], [53.04, 46.85],
     [51.19, 47.05], [47.68, 45.64], [46.68, 44.61]], // Caspian Sea
    [[34.72, -0.09], [34.08, -0.58], [33.92, -1.51], [33.3, -1.92], [33.77, -2.24], [32.94, -2.42],
     [32.76, -2.98], [32.81, -2.52], [32.24, -2.28], [31.97, -2.61], [31.66, -2.02], [31.95, -0.13],
     [33.36, 0.47], [34.28, -0.35]], // Lake Victoria
    [[30.81, -8.58], [30.46, -8.5], [30.15, -7.3], [29.19, -6.04], [29.18, -3.35], [29.81, -5.11],
     [29.72, -6.24], [30.53, -6.92], [31.14, -8.45], [31.18, -8.74]], // Lake Tanganyika
    [[35.26, -14.28], [34.88, -14.01], [34.71, -14.26], [34.32, -13.38], [34.19, -10.59], [33.96, -9.53],
     [34.52, -10.03], [34.96, -11.58], [34.87, -13.7]], // Lake Malawi
    [[109.86, 55.54], [109.54, 54.12], [108.53, 53.51], [108.98, 53.39], [106.31, 52.32], [105.97, 51.77],
     [104.66, 51.48], [103.72, 51.71], [105.17, 51.91], [106.54, 52.71], [108.22, 53.98], [109.24, 55.57]], // Lake Baikal
    [[29.84, 61.23], [30.85, 61.78], [32.9, 60.69], [32.58, 60.21], [31.11, 59.93]], // Lake Ladoga
    [[36.42, 61.39], [35.86, 60.87], [34.85, 61.03], [35.61, 61.2], [34.34, 61.83], [34.59, 61.94], [34, 62.52],
     [35.11, 62.05], [35.54, 62.35], [34.49, 62.9], [35.74, 62.52], [35.69, 62.04]], // Lake Onega
    [[78.99, 46.75], [79.24, 46.68], [79.02, 46.45], [78.45, 46.3], [75.46, 46.67], [74.28, 46], [74.09, 45.51],
     [74.06, 44.99], [73.44, 45.81], [74.63, 46.75], [78.3, 46.47]], // Lake Balkhash
  ];
  // Named reaches from 50m rivers_lake_centerlines joined downstream
  // across lake centre lines and simplified to 0.22° before projection.
  const rivers = [
    [[33.19, 0.43], [32.84, 1.4], [32.1, 1.66], [32.3, 2.2], [31.37, 2.19], [31.4, 2.95], [32.02, 3.61],
     [31.52, 4.33], [31.77, 5.7], [30.55, 7.52], [30.2, 8.93], [30.46, 9.49], [31.52, 9.38], [32.27, 10.15],
     [32.11, 10.51], [32.65, 11.1], [32.8, 13], [32.2, 14.64], [32.49, 15.63], [32.63, 16.26], [33.63, 16.82], [33.94, 18.11],
     [33.14, 19.5], [31.3, 18.02], [30.81, 18.15], [30.51, 18.79], [30.37, 20.77], [31.54, 22.25],
     [32.86, 23.21], [32.92, 24.77], [32.5, 25.48], [32.73, 26.13], [32.02, 26.2], [30.87, 27.5],
     [30.74, 28.23], [31.24, 30.12], [30.4, 31.46]], // Nile to Rosetta
    [[31.24, 30.12], [31.24, 30.93], [31.84, 31.53]], // Damietta
    [[37.18, 11.04], [37.2, 11.91], [38.46, 11.04], [38.38, 10.14], [37.66, 9.88], [36.48, 10.47], [35.72, 10],
     [35.35, 10.16], [35.16, 11.14], [34.41, 11.64], [33.57, 14.34], [32.49, 15.63]], // Blue Nile
    [[-10.73, 9.09], [-10.8, 10.29], [-9.66, 10.68], [-6.95, 13.32], [-4.41, 14.31], [-3.03, 16.65],
     [-0.46, 16.96], [0.74, 15.41], [0.68, 14.99], [2.31, 13.3], [2.52, 12.55], [4.69, 10.96], [4.65, 9.31],
     [6.29, 8.71], [6.72, 8.14], [6.71, 5.98], [6.08, 4.29]], // Niger
    [[8.22, 48.05], [9.3, 48.08], [12.03, 49.03], [14.58, 48.22], [16.21, 48.38], [17.76, 47.77],
     [19.07, 47.81], [18.73, 46.01], [19, 45.4], [20.25, 45.15], [20.73, 44.69], [22.64, 44.65], [22.92, 43.83],
     [25.5, 43.67], [28.02, 44.34], [28.08, 45.41], [29.68, 45.15]], // Danube
    [[8.75, 46.68], [9.52, 46.91], [9.63, 47.47], [7.53, 47.67], [8.49, 49.33], [8.3, 49.98], [7.61, 50.22],
     [6.36, 51.78], [3.98, 51.85]], // Rhine
    [[41.46, 40.18], [40.17, 39.89], [40.12, 39.57], [38.49, 39.45], [38.81, 38.87], [38.37, 38.55],
     [39.25, 38.15], [37.85, 37.29], [38.27, 36.56], [38.08, 36.07], [39.83, 35.68], [40.99, 34.43],
     [42.37, 34.33], [42.88, 33.58], [44.12, 33.05], [44.77, 31.48], [46.48, 30.9], [47.44, 31], [48.55, 29.96]], // Euphrates to the Gulf
    [[39.64, 38.42], [40.43, 37.83], [41.8, 37.71], [42.9, 36.69], [43.85, 34.19], [44.4, 33.97], [44.4, 33.29],
     [45.38, 32.6], [46.69, 32.44], [47.44, 31]], // Tigris
    [[81.64, 31.45], [81.19, 31.67], [81.19, 32.32], [79.73, 32.44], [75.79, 35.33], [74.7, 35.84],
     [74.34, 35.41], [73.42, 35.54], [72.89, 35], [72.84, 34.2], [72.04, 33.76], [70.86, 31.57], [70.61, 29.02],
     [68.34, 27.6], [67.91, 26.91], [68.35, 25.14], [67.45, 24.04]], // Indus
    [[79.84, 30.89], [79.74, 30.54], [78.2, 30], [78.02, 29.49], [78.43, 28.15], [79.52, 27.57], [80.65, 26.14],
     [82.23, 25.24], [82.88, 25.14], [83.17, 25.51], [84.43, 25.75], [87.52, 25.37], [88.86, 23.86],
     [89.35, 21.72]], // Ganges
    [[82.4, 30.41], [84.85, 29.21], [90.08, 29.36], [93.25, 29.01], [95.29, 29.85], [95.39, 29.41],
     [94.81, 28.85], [95.44, 27.88], [94.44, 27.01], [89.89, 25.9], [89.71, 23.96], [90.27, 23.46],
     [90.44, 22.75]], // Brahmaputra
    [[73.65, 20.01], [76.71, 18.99], [78.95, 19.06], [80.32, 18.69], [80.99, 17.62], [82.34, 16.71]], // Godavari
    [[97.98, 28.42], [98.34, 28.01], [98.04, 27.71], [98.37, 26.85], [98.1, 25.87], [97.29, 25.31],
     [97.18, 24.21], [96.33, 24.15], [96.01, 21.91], [95.48, 21.87], [94.74, 20.85], [95.17, 19.71],
     [95.07, 18.59], [95.65, 17.39], [94.89, 16.18]], // Irrawaddy
    [[96.94, 31.97], [97.38, 30.78], [98.62, 29.13], [99.34, 25.32], [100.51, 24.54], [100.07, 23.28],
     [101.15, 21.58], [100.11, 20.26], [100.32, 20.39], [100.65, 19.83], [102.2, 20.06], [101.46, 17.9],
     [102.1, 18.21], [102.66, 17.82], [103.29, 18.41], [103.95, 18.32], [104.82, 17.3], [104.82, 16.47],
     [105.64, 15.66], [106.02, 12.43], [104.95, 11.59], [105.38, 10.64], [106.14, 10.22]], // Mekong
    [[103.92, 25.88], [103.81, 25.13], [103.06, 24.68], [103.23, 23.8], [104.54, 24.74], [105.21, 24.99],
     [105.99, 24.66], [106.96, 25.22], [107.9, 23.72], [108.45, 24.03], [109.9, 23.43], [111.3, 23.48],
     [111.71, 23.16], [112.8, 23.15], [113.55, 22.59]], // Pearl River system
    [[90.79, 34.3], [92.99, 34.1], [94.66, 34.74], [97.01, 33.31], [98.86, 31.32], [98.61, 31.21],
     [99.6, 27.43], [100, 26.9], [100.39, 27.84], [100.46, 26.24], [101.73, 26.6], [101.91, 25.98],
     [102.99, 26.4], [102.9, 27.31], [103.85, 28.67], [105.86, 28.84], [106.57, 29.59], [107.63, 29.87],
     [108.5, 30.89], [111.16, 30.83], [111.54, 30.29], [112.25, 30.28], [112.41, 29.74], [113.1, 29.46],
     [114.4, 30.66], [115.5, 29.88], [116.33, 29.82], [118.31, 31.34], [118.69, 32.07], [119.64, 32.24],
     [120.07, 31.96]], // Yangtze
    [[96.16, 35.13], [97.29, 34.84], [97.93, 35.08], [98.47, 34.44], [99, 34.43], [99.32, 33.75],
     [100.19, 33.6], [100.74, 33.93], [102.39, 33.43], [102.21, 33.9], [100.38, 34.83], [100.25, 35.7],
     [100.9, 36.14], [102.95, 35.81], [104, 36.08], [104.71, 36.63], [104.35, 37.17], [105.91, 37.66],
     [106.87, 39.08], [106.72, 40.02], [107.86, 40.86], [111.41, 40.01], [110.5, 38.11], [110.78, 37.61],
     [110.38, 37.01], [110.58, 35.53], [110.27, 34.64], [111.84, 35.07], [114.68, 34.93], [117.35, 37.08],
     [119.04, 37.81]], // Yellow River
  ];
  // Indicative axes within the 10m geography_regions_polys ranges, except Banthat.
  // They give continental context, with no surveyed peaks or cable fixes.
  const ridges = [
    [[6.3, 44.3], [7.1, 46], [10.6, 46.8], [14.7, 47]], // Alps
    [[39, 44.3], [44.2, 43], [47.9, 41.5]], // Caucasus
    [[47, 34.6], [49.4, 32.5], [52.9, 28.9], [54.9, 27.7]], // Zagros
    [[67.6, 35.9], [71, 36.4], [74.2, 36]], // Hindu Kush
    [[75.8, 36.9], [77.4, 35.2], [79, 34.4]], // Karakoram
    [[76.8, 33], [79.9, 31], [83.9, 28.9], [89, 28], [94.3, 28.3]], // Himalayas
  ];
  const hills = [
    [[-8.5, 30.1], [-5.3, 32.6], [0.5, 34.6], [7.2, 35.5]], // Atlas
    [[36.3, 28.1], [37.6, 26.5], [39.4, 23.8]], // Hejaz
    [[41.5, 20.7], [43.4, 17.4]], // Asir
    [[38.3, 16.5], [38.9, 12], [38.4, 8.4], [39, 5.9]], // Ethiopian Highlands
    [[73.5, 19.5], [74.1, 16.5], [75.4, 13.3], [76.5, 11.3]], // Western Ghats
    // Banthat uplands, from Fig. 1 in Khunweechuay et al. (2023).
    // The mark indicates the range, leaving the two highway cuts unplaced.
    [[99.83, 7.55], [100.02, 7.13]],
    [[104.6, 20.4], [104.3, 18.9], [106.8, 16.2], [108.3, 12.1]], // Annamites
  ];
  // Natural Earth 10m geography_regions_polys desert outlines, simplified to 0.5°.
  const deserts = [
    [[17.9, 29.56], [32.3, 30.63], [35.7, 22.95], [36.87, 22.02], [38.46, 15.16], [37.73, 13.48],
     [36.62, 15.25], [36.07, 15], [35.13, 12.82], [33.75, 12.11], [33.55, 9.96], [29.44, 9.34], [21.3, 10.64],
     [19.99, 9.95], [19.87, 11.11], [17.14, 11.54], [17.61, 10.2], [16.2, 11.55], [15.78, 10.06], [14.77, 9.95],
     [13.33, 12.42], [8.42, 14.09], [-0.43, 13.87], [-3.8, 14.92], [-2.07, 16.18], [-2.9, 16.49],
     [-0.24, 16.71], [-1.23, 17.16], [-4.91, 15.66], [-4.86, 14.75], [-13.98, 14.92], [-16.48, 15.77],
     [-16.12, 20.24], [-17.05, 21.14], [-14.46, 26.18], [-12.62, 28], [-8.24, 28.84], [5.63, 34.61],
     [8.7, 34.21], [12.08, 31.8]], // SAHARA
    [[52.12, 22.62], [55.54, 23.64], [56.19, 21.56], [54.85, 19.35], [53.1, 18.18], [47.22, 16.61],
     [44.86, 17.3], [45.05, 19.2], [49.74, 24.25]], // RUB’ AL KHALI
  ];
  return {
    coast: [...M.shores(map, shores, { smallest: 21 }), ...M.shores(map, islands, { smallest: 0.1 })],
    lakes: M.shores(map, lakes), rivers: M.streams(map, rivers),
    ridges: M.streams(map, ridges), hills: M.streams(map, hills), deserts: M.shores(map, deserts),
  };
}

// The cable has its own scale. Reproject public-domain Natural Earth outlines
// from the kit's local world file. Only markers are surveyed localities.
// Intermediate bends are drawing points in the sea, never geographic fixes.
function cable() {
  const M = require("../kit/map");
  const { fitProjection } = require("../fit-projection");
  const base = require("../../examples/kit/eighty-days-coast.json").world;
  const key = "mother-earth-mother-board";
  const map = M.flat([0, 0, 1400, 960], [-20, -17, 161, 75]);
  const city = (lon,lat) => [lon,lat,"Natural Earth · populated places", "https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-populated-places/"];
  const gps = (lon,lat) => [lon,lat,"Wired · GPS caption",plates[key].sources[0][1]];
  const locations = {
    "George Town": city(100.329368,5.413613), Bangkok: city(100.514699,13.751945),
    "Casting yard": gps(100+22.489/60,7+3.467/60), "Silvermine Bay": gps(114+0.557/60,22+15.745/60),
    Tokyo: city(139.749462,35.686963), Cairo: city(31.248022,30.051906),
    "Desert Road toll": gps(29+49.531/60,30+58.319/60), "Land’s End": gps(-5-42.745/60,50+3.965/60),
    Chelmsford: [0.46958,51.73575,"GeoNames · town","https://www.geonames.org/2653266/"],
    Southampton: gps(-1-(26.87229+26.95470)/120,50+(54.20062+54.20675)/120),
    Singapore: city(103.853875,1.294979), "Hong Kong": city(114.18306,22.30693),
    ...require("../../data/volume-locations.json")[key],
    "Ban Pak Bara": [99.72453, 6.85677, "GeoNames · Ban Pak Bara", "https://www.geonames.org/1155474/ban-pak-bara.html"],
    Penang: [100.24963, 5.37292, "GeoNames · island", "https://www.geonames.org/1735107/"],
  };
  const offsets = {
    Porthcurno: [-11, -7], Estepona: [12, -12], Palermo: [10, -14], Alexandria: [-14, 10],
    "Port Said": [12, -8], Suez: [15, 14], Dubai: [8, -12], Bombay: [14, -9],
    "Ban Pak Bara": [0, -38, 2], Songkhla: [0, -16], Penang: [-13, 25],
    "Lan Tao Island": [-14, -7], Shanghai: [-12, -7], "Koje-do Island": [-10, -14],
    Ninomiya: [11, -11], Miura: [11, 14, 4],
    "George Town":[13,15,4], Bangkok:[18,-6,2], "Ban Hat Yai":[-16,-12,4], "Casting yard":[15,12,7],
    "Silvermine Bay":[14,15,4], Tokyo:[-17,-15,2], Cairo:[-16,19,2], "Desert Road toll":[-12,-14,5],
    "Land’s End":[-14,14,4], Chelmsford:[14,-8,2], Southampton:[11,14,2], Singapore:[13,14,1],
    "Hong Kong":[14,-13,3],
  };
  const sources = [plates[key].sources[0][1]];
  const anchors = {}, settlements = {}, controls = [], siteRefs = {};
  for (const [name, [dx, dy, minZoom]] of Object.entries(offsets)) {
    const [lon, lat, , source] = locations[name];
    if (!sources.includes(source)) sources.push(source);
    siteRefs[name] = sources.indexOf(source);
    const at = anchors[name] = map.at(lon, lat);
    controls.push({ id: name, lon, lat, at });
    settlements[name] = { at, offset: [dx, dy], minZoom, major: ["Penang", "Porthcurno", "Ninomiya", "Dubai"].includes(name) };
  }
  const mapSources = [
    ...sources,
    "https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/",
    "https://www.naturalearthdata.com/downloads/10m-cultural-vectors/roads/",
    "https://www.naturalearthdata.com/downloads/50m-cultural-vectors/",
    "https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/",
    "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
    "https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-rivers-lake-centerlines/",
    "https://www.naturalearthdata.com/downloads/50m-physical-vectors/",
    "https://www.naturalearthdata.com/downloads/10m-physical-vectors/",
    "https://jssm.umt.edu.my/wp-content/uploads/sites/51/2023/03/JSSM-V18N1-ARTIKEL-3-REVISED-RESIZED.pdf",
  ];
  const fit = fitProjection({ controls, kind: "equirectangular", tolerance: 0.1, barAtLatitude: 29, scale: { distance: 2000, units: "km" } });
  if (fit.maxResidual >= fit.tolerance || fit.inversions.length) throw Error("Check FLAG projection");
  const lines = [], passages = [];
  function span(from, to, via, mode = "sea") {
    passages.push({ from, to, via, mode });
    lines.push({ points: [anchors[from], ...via, anchors[to]], weight: mode === "sea" ? 3 : 5, kind: "cable" });
  }
  span("Porthcurno", "Estepona", [[85, 316], [72, 371], [78, 409], [100, 419], [111, 419], [114, 417]]);
  span("Estepona", "Palermo", [[127, 416], [189, 399], [240, 396], [257, 394]]);
  const messina = [[263, 394], [274, 396], [275.5, 399], [275.4, 402], [294, 426]];
  span("Palermo", "Alexandria", [...messina, [356, 449]]);
  span("Palermo", "Port Said", [...messina, [381, 444]]);
  span("Alexandria", "Suez", [[400, 470]], "land");
  span("Port Said", "Suez", [[405, 465]], "land");
  // Both schematic legs pass through Hormuz. Follow the gulf between
  // the projected shores even where the straits narrow to a few pixels.
  const hormuz = [[585, 507], [591, 501], [597, 512], [609, 518]];
  span("Suez", "Dubai", [[407, 475], [410, 483], [416, 492], [460, 573], [486, 615],
    [490, 625], [494, 628], [536, 619], [627, 558], ...hormuz.slice().reverse()]);
  span("Dubai", "Bombay", [...hormuz, [637, 550]]);
  const india = [[713, 627], [753, 698], [815, 694], [860, 648], [892, 655]];
  span("Bombay", "Ban Pak Bara", [...india, [913, 673]]);
  span("Bombay", "Penang", [...india, [918, 696]]);
  span("Ban Pak Bara", "Songkhla", [[929, 674]], "land");
  span("Songkhla", "Lan Tao Island", [[977, 661], [1032, 635], [1052, 582]]);
  const china = [[1044, 542], [1075, 532], [1085, 511], [1118, 476]];
  span("Lan Tao Island", "Shanghai", [...china, [1107, 467]]);
  span("Lan Tao Island", "Koje-do Island", [...china, [1134, 442]]);
  passages.push({ from: "Ninomiya", to: "Miura", directed: true,
    break: "The account compares stations under rival ownership. It gives no cable course between these two landings." });
  // Follows the numbered geography of FLAG facts, the field reports,
  // and the comparisons between systems. A break is an explicit refusal
  // to route a cable (or a traveller) through a gap in the report.
  function pause(from, to, reason) {
    passages.push({from, to, directed: true, break: reason});
  }
  pause("Penang", "George Town", "A reporting stop on the island. Wired gives neither the exact branch point nor a city terminus.");
  pause("Tokyo", "Ninomiya", "The team goes from arrival in Tokyo to KDD’s station. No approach road is specified.");
  pause("Bangkok", "Ban Hat Yai", "Two contractors’ bases. Daily and Wall meet the visitors in the south.");
  pause("Ban Hat Yai", "Casting yard", "Wired locates a fabrication site separately from the hotel. Its access road is unspecified.");
  pause("Casting yard", "Ban Pak Bara", "From a fabrication site to the western end of both corridors. The yard is not identified as a junction.");
  pause("George Town", "Ban Hat Yai", "Successive reporting bases. The road or flight between them is omitted.");
  pause("Ban Hat Yai", "Silvermine Bay", "The report changes country and scale, moving from road work to a shore operation.");
  pause("Silvermine Bay", "Tokyo", "The text resumes in Japan after the digression on the first Atlantic cables.");
  pause("Miura", "Cairo", "The team turns west at Miura. Stephenson identifies Egypt as the next stop without tracing the trip.");
  pause("Porthcurno", "Chelmsford", "From the museum to a survey office. The GPS receiver goes missing and the transfer is uncharted.");
  pause("Chelmsford", "Southampton", "Editorial sequence from the survey to the ship. The author names no connecting line.");
  pause("Miura", "Koje-do Island", "The story about Korea Telecom follows the account of IDC’s decision. No inter-carrier cable is implied.");
  pause("Koje-do Island", "Singapore", "The Korean case predates a meeting in Singapore. The author draws a comparison between negotiations.");
  pause("Singapore", "Ninomiya", "KDD reconsiders a Japanese landing after the meeting. This is a change of policy.");
  const points = ll => ll.map(([lon, lat]) => map.at(lon,lat));
  // The APC is a separate system. These broad sweeps appear only on
  // its own comparison route. The main plate draws only FLAG.
  passages.push({from:"Singapore", to:"Miura", mode:"sea", via:points([[104.55,1.32],[107,4],[112.8,11.1],[119,20.4],[122,20.9],[129.5,24.3],[137,30.4],[139.45,34.9]])},
    {from:"Hong Kong", to:"Miura", mode:"sea", via:points([[114.9,21.9],[119,20.4],[122,20.9],[129.5,24.3],[137,30.4],[139.45,34.9]])});
  // Natural Earth 10m roads, generalised. The report distinguishes
  // the toll road with ducts from the city approach and its excavation.
  const desert = points([[29.79,31.03],[29.83,30.97],[29.9,30.84],[29.92,30.82],[30.02,30.73],[30.14,30.62],
    [30.23,30.53],[30.32,30.45],[30.37,30.4],[30.44,30.36],[30.52,30.33],[30.58,30.3],[30.74,30.23],
    [30.85,30.15],[30.94,30.09],[31.02,30.07],[31.07,30.03],[31.13,30]]);
  passages.push({from:"Cairo",to:"Desert Road toll",mode:"land",via:desert.slice(2).reverse()},
    {from:"Desert Road toll",to:"Alexandria",mode:"land",via:[desert[0]]},
    {from:"Land’s End",to:"Porthcurno",mode:"land",via:points([[-5.69,50.04]])});
  const chapters = {
    facts: "George Town · FLAG facts, the cable from Cornwall to Japan",
    penang: "George Town · international connections and Penang Botanical Gardens",
    thai: "Southern Thailand · FLAG manhole production site and highway inspection",
    bay: "Silvermine Bay · barges, the two Tong Fuk beaches and Papa Doc’s",
    kdd: "Ninomiya · KDD Cable Landing Station, equipment and TPC-1",
    idc: "Miura · IDC Cable Landing Station, neighbouring circuits and carrier negotiations",
    nile: "Alexandria · Pharos, the surviving intersection and Pompey’s Pillar",
    ducts: "Alexandria tollbooth · Desert Road, ARENTO and Engineer Musalam",
    slack: "Slack · hypothetical crossing from Songkhla to Lan Tao Island",
    cornwall: "Land’s End · coastal walk and Museum of Submarine Telegraphy",
    survey: "Chelmsford · Cable & Wireless Marine and Captain Evans’s survey",
    ship: "Southampton · cable ship Monarch and the control of slack",
    close: "The Legacy · land, water and the cable crews at Papa Doc’s",
  };
  const chapterRefs = {};
  for (const [key, location] of Object.entries(chapters)) {
    chapterRefs[key] = sources.length;
    sources.push("Neal Stephenson, Mother Earth Mother Board (Wired, December 1996), " + location);
  }
  function route(id, name, time, note, entries) {
    const visits = entries.map(([place, key, episode, detail, focus]) => ({
      id: id + "/" + place.toLowerCase().replaceAll(" ", "-").replaceAll("’", ""), place,
      label: episode, locator: "Wired · " + chapters[key] + " · " + episode,
      refs: [...new Set([0, siteRefs[place], chapterRefs[key]])], note: detail,
      ...(focus ? {links:[{label:"The gardens and the wire",hash:"#shorter-works-gardens?item="+focus}]} : {}),
    }));
    return { name, stops: visits.map(v=>v.place), time, refs: [0, ...new Set(entries.map(e=>chapterRefs[e[1]]))], visits, note };
  }
  const routes = [
    route("flag","FLAG by Alexandria","1996 plan",
      "Follow the itinerary in FLAG facts through one of the Egyptian approaches and the mainland fork. The long curves identify seas in the account. They cannot locate the cable on the seabed.",[
      ["Porthcurno","facts","The English end","The list starts in Cornwall. Much later Stephenson explains the coastal advantage of this corner of England. Ships can head south without taking a cable through the crowded English or Irish channels."],
      ["Estepona","facts","Before the strait","The Spanish landing comes between Porthcurno and the Mediterranean crossing. The order on the page places Estepona before the reference to Gibraltar. The coastal bend is schematic."],
      ["Palermo","facts","The Sicilian call","From the strait the account goes to Palermo. The next clause names two Egyptian cities. The fork on the map represents that choice without fixing a branching unit off Sicily."],
      ["Alexandria","facts","Western approach","The western line reaches the edge of the delta. In the Desert Road section Stephenson explains why this is a useful position. A cable from Europe can approach without crossing the river mouths."],
      ["Suez","facts","Back to salt water","Both land routes converge at Suez. The system heads down the gulf and through the Red Sea. The text calls a branch to Jedda a possibility and gives no location for its junction."],
      ["Dubai","facts","Network operations","The proposal turns around the Arabian Peninsula to Dubai. Stephenson assigns the operations centre to this city. The pin is a city reference and does not locate an equipment room."],
      ["Bombay","facts","The Indian landing","Wired uses Bombay for the stop before the long bend around India. The alignment then crosses the Bay of Bengal and enters the Andaman Sea. The precise position of the Penang split is unresolved."],
      ["Ban Pak Bara","facts","End of the sea span","FLAG comes out of the water on the west side of Thailand. On a different scale, the later highway account describes the effort to build two separate overland crossings from this same beach."],
      ["Songkhla","facts","The eastern beach","Both sets of conduits lead here. The project goes back under water in the direction of Hong Kong. The single land stroke represents the pair of routes whose separation matters to the builders."],
      ["Lan Tao Island","facts","A through station","In this spelling of Lantau, the island is a way station. A southern segment comes in and a northern segment leaves. The later report gives different beaches for the operations without assigning bearings to these pins."],
      ["Shanghai","facts","Mainland destination","Off China one fork leads to Shanghai. The other is the Korean branch. The list also names Japanese landings but does not give enough information to attach them to a particular underwater point."],
    ]),
    route("egypt","The other Egyptian approach","1996 plan",
      "Read the short eastern alternative against the first crossing. Currents outside the river mouths and traffic in the Red Sea present quite different kinds of exposure.",[
      ["Palermo","facts","Two destinations from Sicily","The report names both northern approaches before switching to land. The doubled destination is part of the plan, even though this sketch must leave their exact courses open."],
      ["Port Said","ducts","Currents across the mouths","Coming from Europe toward Port Said means crossing the Nile outlets. Musalam credits the Aswan High Dam with moderating the currents. Stephenson preserves a disagreement about the hazard."],
      ["Suez","ducts","The ploughed section","Redundant land crossings deliver the traffic to a shared exit. The account calls the Red Sea shallow and busy enough to require burial. The line at the gulf marks the change of medium."],
    ]),
    route("branch","The Penang branch","1996 plan and report",
      "The first leg belongs to the proposal. The final change of scale turns to a city on the island, where the author introduces his long wire.",[
      ["Bombay","facts","Before the Andaman Sea","The project description sends the line round the tip of India toward Thailand. Penang is a southward branch of this reach. The drawing borrows the mainland course only to indicate the shared approach."],
      ["Penang","facts","An island branch","The island gets a branch in the account. There is no evidence here for a cable station in the gardens. Their more precise coordinates refer to Stephenson’s history of insulation.","gardens"],
      ["George Town","penang","A city of connected markets","In the city he describes the trading network that grew around rubber. The mangled George Town GPS line cannot supply a fix, so Natural Earth supplies the city point. The account of Kew begins at a separate heading.","market"],
    ]),
    route("korea","The Korean fork","1996 plan",
      "The shared approach illustrates the problem of slack before the account separates the Chinese and Korean destinations. The numerical example belongs to the author’s hypothetical captain.",[
      ["Songkhla","slack","A length on a chart","The author asks a hypothetical captain to start here with 2,525 kilometres aboard. He assumes a map distance of 2,500 kilometres for the problem. Neither value measures this drawing."],
      ["Lan Tao Island","slack","An uneven seabed","The 25 kilometres of extra cable in the example must follow the relief on the way to Tong Fuk. Paying it out in the wrong places could put the wire in tension or create loose loops."],
      ["Koje-do Island","facts","Korea’s destination","The second fork reaches the island called Koje-do in the report. The Korean negotiation later illustrates the risk of refusing to land the system when a competing operator might accept."],
    ]),
    route("japan","Two Japanese landings","1996 fieldwork",
      "The reporters compare equipment, beaches and ownership. The stations stand apart. Their order here describes the reading and does not connect them by cable.",[
      ["Tokyo","kdd","Arrival in Japan","Stephenson puts the visitors inside KDD’s station soon after their arrival in Tokyo. The city gives a reference for the arrival, without assigning an airport."],
      ["Ninomiya","kdd","KDD’s older station","The team inspects racks in a station built for TPC-1 in 1964. Later the narrator contrasts the narrow beach and concrete tetrapods below the bluff with the surroundings of IDC’s station. The town pin avoids relying on the printed longitude."],
      ["Miura","idc","IDC and the surfers","Fujitsu supplies equipment here, in contrast to the KDD installation. Outside, Stephenson watches surfers. Their beach marks the far end of his eastward account and the turn towards Egypt."],
    ]),
    route("works","Building the Thai crossing","Summer 1996",
      "The account moves from contracts to the casting site and follows two highways between the beaches. Road traces show present-day context. They cannot establish the buried ducts’ exact alignment.",[
      ["Bangkok","thai","Jim Daily’s base","The narrator associates Bangkok with the banks, contracts and heavy cranes that make the work possible. The capital belongs to Daily’s working geography. The interview with Daily and Wall takes place farther south."],
      ["Ban Hat Yai","thai","A meeting in the rain","The visitors meet Jim Daily and Alan Wall under a sign at the hotel. Wall lives here and drives the cable routes repeatedly. Stephenson also writes much of this section here."],
      ["Casting yard","thai","Three weeks for a manhole","The heading places the production site at 7°3.467′ N, 100°22.489′ E. The reporter watches reinforcement cut to length and describes casting, crane work and alignment with the conduits. The pin locates a work site."],
      ["Ban Pak Bara","thai","Two ways out","The southern alignment takes a relatively direct road. The other turns north near the shore before heading across the peninsula. The separate pairs of conduits make a single accident less likely to sever both."],
      ["Songkhla","thai","The roads meet again","Daily and Ruzee show the reporting party both routes over a day and a half. The rocky ridge makes the extra work visible. Each corridor serves the same beach on the eastern side."],
    ]),
    route("crews","From merchants to cable crews","Summer 1996",
      "Read east through the opening reports. The gaps mark changes of scene. At each stop a different group is responsible for moving something that a customer never sees.",[
      ["George Town","penang","The brokers’ market","The streets of George Town lead Stephenson to the merchants who bought from growers and sold into an international market. His comparison with the Internet depends on trust between participants who come from different places.","buyers"],
      ["Ban Hat Yai","thai","An inspector’s circuit","The southern hotel serves as a reporting base. Daily and Wall describe a chain from the partnership with the Communications Authority of Thailand down through contractors to work done in Thai beside the highway."],
      ["Silvermine Bay","bay","Waiting at Papa Doc’s","The printed caption gives 22°15.745′ N, 114°0.557′ E. Crews shuttle between their base here and Tong Fuk. The reporter describes how a phone call can pull people straight out of a waterfront haunt and back to work."],
      ["Tokyo","kdd","A new kind of workplace","After the Hong Kong shore operation and the historical account of Atlantic failures the report resumes in Japan. A carrier’s landing station will show the equipment at the other end of the cable crew’s labour."],
      ["Ninomiya","kdd","A room of conversions","Inside KDD the fibre is only the start of the problem. Stephenson spends time on the racks that bundle traffic into a stream for the line and separate the incoming traffic for onward transmission."],
    ]),
    route("delta","A visit to Egypt","1996 fieldwork",
      "Follow the change of country and read inland from the tollbooth account. The road is laid out from Cairo towards Alexandria for orientation. Stephenson never reached the ship he hoped to visit in the gulf.",[
      ["Miura","nile","The turn to the west","The next country after the Japanese beach is Egypt. The abrupt change of setting introduces the contrast between a visitor looking for old monuments and one looking for present-day communications."],
      ["Cairo","nile","Waiting for permission","The travellers see the pyramids early in the morning while waiting for military permission to meet the cable ship in the Gulf of Suez. The request proves fruitless. There is no ship visit here."],
      ["Desert Road toll","ducts","A break in the ducts","The printed coordinate is 30°58.319′ N, 29°49.531′ E. The account distinguishes the buried infrastructure of the toll road from the remaining free approach to the city. The latter needs new ducts."],
      ["Alexandria","ducts","Musalam’s station","At a damaged line Stephenson meets Engineer Musalam. A tour of the dark building brings the visitors to a room full of switching equipment. The second-hand bookseller outside brings this essay on information back to the lost library."],
    ]),
    route("britain","From the cliff path to Monarch","1996 fieldwork",
      "The walk is continuous. The later jumps follow the report from museum to survey team to ship. The final visit returns to the question of how a crew allows for the contours of the seabed.",[
      ["Land’s End","cornwall","Finding the beach","Stephenson starts at the conspicuous western headland and follows the coast counterclockwise. His two or three hours allow time to look at caves and beaches. At continental scale this winding walk reduces to a very short trace."],
      ["Porthcurno","cornwall","A museum through the pub","The beach structure is shut on Monday. Men at the Cable Station pub lead the visitors to the museum. The instruments show how operators could read tiny currents and restore a signal for the next stretch."],
      ["Chelmsford","survey","A map of a billion soundings","Captain Stuart Evans explains the survey. Depth values alone run to about a billion points, yet an operator can inspect a chosen stretch on a PC. Stephenson reports losing his GPS receiver on a train. The pin locates the town."],
      ["Southampton","ship","The ship’s drum","The heading gives two close readings aboard Monarch. Their midpoint stands for the berth. The account pairs a large drum with linear machinery and explains how changes of depth and ship speed complicate paying out the line."],
    ]),
    route("apc","Miura’s other network","Existing cable described in 1996",
      "Follow the Asia-Pacific Cable connections described at Miura. These are schematic connections in the comparison view alone. The text does not establish a three-stop sequence of repeaters or the course between the localities.",[
      ["Singapore","idc","Another southern connection","In the inventory of IDC’s existing circuits, Singapore is one of the places linked by the Asia-Pacific Cable. This is separate from the discussion of a Singapore meeting about FLAG."],
      ["Miura","idc","Several systems in one station","The inventory distinguishes APC from the Northern Pacific Cable to Oregon. A further short cable under Tokyo Bay links Miura with Chikura. The American terminal lies beyond this map."],
      ["Hong Kong","idc","The other named market","Hong Kong also appears in the APC inventory. That city-level reference does not identify which beach handles this circuit. The separate Hong Kong report pairs FLAG with APCN at Tong Fuk."],
    ]),
    route("terms","Bargaining over the landings","Negotiations around the 1992 meeting",
      "Follow the order of the carrier story at Miura. Site markers identify the facilities or markets at stake. Only Singapore denotes the location of a meeting. These are decisions about possible links.",[
      ["Miura","idc","An alternative to KDD","When KDD turns down the approach, IDC is ready to accept the system at Miura. Its existing transpacific connection makes a cross-connection possible."],
      ["Koje-do Island","idc","Korea Telecom reconsiders","The narrator compares KDD’s position with Korea Telecom’s. An approach to Dacom prompts the Korean incumbent to change course. The island identifies the proposed landing, leaving the negotiating room unplaced."],
      ["Singapore","idc","A turning point in 1992","Participants describe the Singapore meeting as the moment the project became credible. AT&T later takes part in construction. In Japan the possibility of a second station now matters."],
      ["Ninomiya","idc","Two rivals prepare","KDD seeks a role after IDC has agreed to land the line. The negotiations leave both firms preparing for equipment. The two Japanese destinations signify the deal between carriers."],
    ]),
    route("slack","The captain’s problem","Worked example and closing argument",
      "The report returns to the same pair of shores to ask how to distribute slack. It answers with the survey and ship, then returns to the cable crews in the final paragraphs.",[
      ["Songkhla","slack","An imaginary command","The author gives the reader a ship and enough cable to account for a bumpy bottom. What the captain needs now is the amount to release at each particular point in the passage."],
      ["Lan Tao Island","slack","At the far beach","The illustrative destination is the public beach at Tong Fuk. The intervening digression on repair uses a deliberately arranged loop on the seabed to explain why the position of spare length matters."],
      ["Chelmsford","survey","Where the slopes are","The hypothetical question resumes at the survey office. A fan of sonar beams and checks aboard a survey ship give Captain Evans’s team a profile. A route planner can now avoid slopes where a cable might slip sideways."],
      ["Southampton","ship","Paying out the line","On the ship, controlling speed means accounting for the vessel’s movement as well as the shape of the bottom. The author imagines a game. The surveyors describe a real problem in simulation."],
      ["Silvermine Bay","close","Back to the people","After imagining better ships, better surveys and more widely understood software, the closing argument returns to the people at Papa Doc’s. The narrator still sees a place for travellers who can work across cultures. This is a recollection, not a return voyage."],
    ]),
  ];
  pause("Lan Tao Island","Chelmsford","From the example of the captain to an interview in England. No cable between these two sites is proposed.");
  pause("Southampton","Silvermine Bay","The closing paragraphs recall Papa Doc’s. The ship is still the subject of the English section.");
  const titles = {
    "FLAG · 1996": [684, 218, 0, 32, "polity"],
    "28,000 km from England to Japan": [684, 259, 0, 23, "chamber"],
    "September 1997 · projected finish": [684, 291, 0, 17, "chamber"],
    "EUROPE": [316, 272, 0, 17, "region"], "AFRICA": [273, 618, 0, 23, "region"],
    "ASIA": [807, 367, 0, 25, "region"], "INDIA": [785, 531, 0, 14, "polity"],
    "CHINA": [954, 462, 0, 17, "polity"], "JAPAN": [1290, 380, 0, 15, "polity"],
    "EGYPT": [367, 501, 0, 12, "polity"], "THAILAND": [927, 612, 0, 12, "polity"],
    "Indian Ocean": [699, 785, 0, 24, "sea"], "Pacific Ocean": [1219, 616, 0, 21, "sea"],
    "Arabian Sea": [640, 612, 0, 14, "sea"], "Bay of Bengal": [845, 605, 0, 13, "sea"],
    "Two carriers, two landings": [1104, 247, 0, 17, "chamber"],
    "KDD at Ninomiya · IDC at Miura": [1104, 273, 0, 15, "chamber"],
    "Hacker tourism": [260, 128, 0, 23, "chamber"],
    "Museum · survey · ship": [260, 163, 0, 18, "chamber"],
    "Porthcurno to Southampton": [260, 189, 0, 16, "chamber"],
    "The branch serves Penang.": [946, 829, 0, 18, "chamber"],
    "The gardens tell a different story.": [946, 856, 0, 16, "chamber"],
  };
  const land = cableTerrain(M, map, base);
  // Modern road context at zoom. These are not assumed duct alignments.
  const thai = points([[99.7,7.2],[99.79,7.15],[99.76,7.1],[99.77,6.96],[99.83,6.87],[99.94,6.81],
    [100.07,6.71],[100.14,6.89],[100.14,6.97],[100.25,7.11],[100.33,6.97],[100.51,6.99],[100.59,7.13],[100.61,7.16]]);
  land.roads = [
    {name:"Desert Road",points:desert,kind:"highway",minZoom:3},
    {name:"Southern Thailand · highway corridor",points:thai,kind:"highway",minZoom:3},
  ];
  // Select the western edge of Egypt and the Thai–Malaysian frontier
  // for orientation at the two overland cuts. Natural Earth 50m.
  const boundaries = [
    points([[25.15,31.65],[24.85,31.33],[24.96,30.68],[24.7,30.2],[24.98,29.18],[24.98,22]]),
    points([[100.12,6.44],[100.18,6.67],[100.26,6.68],[100.35,6.55],[100.63,6.45],[100.75,6.46],
      [100.87,6.25],[101.05,6.24],[101.08,5.96],[100.98,5.77],[101.11,5.64],[101.26,5.79],[101.56,5.91],
      [101.68,5.78],[101.87,5.83],[102.1,6.24]]),
  ];
  return {
    name: "The FLAG proposal", anchors, sources: mapSources,
    geography: { chart: "land", lines, boundaries, symbolScale: 0.7, climate: "none", cartouche: [213, 811],
      compass: [1285, 821], scale: { ...fit.scale, width: K.round(fit.scale.width), label: "2,000 km at 29° N" } },
    note: "The dotted wire follows the proposed system. Other markers locate the reports. Breaks separate changes of scene or ownership from physical connections. Lines and offshore forks are schematic. Japan’s two terminals stand apart where the exact final course is unknown. The reporting team missed over half the countries. Natural Earth supplies coasts, inland waters, terrain regions and city points. Roads and selected borders at the crossings are modern context. The casting yard, Silvermine Bay, toll, headland and ship use Wired’s GPS captions. Khunweechuay and colleagues map the Banthat uplands. All ranges are approximate. Other locations come from GeoNames (CC BY 4.0). North is up. Zoom to separate close neighbours.",
    land,
    places: { settlements, titles, regions: { "Cornwall to Southampton":[66,249,168,114], "Thai construction":[840,588,201,138], "Across Egypt": [302, 386, 214, 147], "Andaman Sea": [806, 594, 248, 170], "Japanese landings": [1190, 396, 88, 60] } },
    books: [{ title: readings.find(w => w.id === key).title, sources, routes,
      limits: "Wired gives a planned length and a forecast. Town pins leave individual cable stations open. Only a few observations have usable GPS readings. The reporting order does not give a full travel itinerary. The later comparison with the Asia-Pacific Cable supplies no exact junctions, and the forecast leaves FLAG’s actual completion date open." }],
    passages,
  };
}
