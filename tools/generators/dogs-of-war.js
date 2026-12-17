// node tools/generators/dogs-of-war.js [data/<one-view>]
// Three apertures onto a command. Only the headware dial and swarm bars
// encode measured proportions. All three timelines follow selected passages.
const assert = require("node:assert/strict");
const path = require("node:path");
const { writeSheet } = require("../kit/write");
const { arc, box, ring, round } = require("../kit/shapes");

const group = "dogs-of-war";
const dogs = {
  id: group, title: "Dogs of War", edition: "qSmiEAAAQBAJ",
  scope: "Head of Zeus, 2017. Rex’s testimony runs from the camp to his last conversation with Bees. HumOS gets the final chapter. PT numbers identify the Google Books text leaves.",
  sources: ["https://www.everand.com/book/619152484/Dogs-of-War"],
  limits: "Part 1, chapters 1 and 2. Master confirms the target. The next narrator withholds a name. Compare four later decisions through chapter 47.",
};
const bear = {
  id: group + "-bear-head", title: "Bear Head", edition: "dyqiEAAAQBAJ",
  scope: "Head of Zeus, 2021. Jimmy’s missing pay starts the search for work. The recovered files revisit Earth. Follow the separate voices through the launches in chapter 28. PT numbers identify the Google Books text leaves.",
  sources: ["https://www.everand.com/book/619152565/Bear-Head"],
  limits: "Part I, chapter 1. Jimmy Marten rents headware to the city. The accompanying synopsis calls him Martin and introduces Honey without measuring her share. The second row follows the upload through chapter 26.",
};
const bee = {
  id: group + "-bee-speaker", title: "Bee Speaker", edition: "UupCEQAAQBAJ",
  scope: "Head of Zeus, 2025. The road, the Martian expedition and the divided Bees converge in the fight for the Apiary. The final conversation in chapter 66 concerns succession. Wells’s intervening chapter 65 is outside the indexed passages. PT numbers identify the Google Books text leaves.",
  sources: [
    "https://www.everand.com/book/871608143/Bee-Speaker", "https://adriantchaikovsky.com/dogs-of-war-series.html",
  ],
  limits: "The preview ends partway through chapter 3. Cricket and Deacon both have suspicions. Neither narrator can settle the other’s question. Chapters 61 and 66 revisit the question of obedience.",
};

function print(book, sheet, routes = [], limits = book.limits) {
  const { title } = book;
  const { id, sources } = sheet;
  const dir = process.argv[2] || path.join(__dirname, "../../data", id);
  if (path.basename(dir) !== id) return;
  const { bytes, limit } = writeSheet(dir, {
    title, author: "Adrian Tchaikovsky", category: "Science fiction", companion: group,
    preview: [0, 0, 1400, 960], ...sheet, books: [{ title, limits, sources, routes }],
  });
  assert.ok(bytes < limit, id);
  console.log(id, bytes, limit);
}

const plain = { shape: "plain" };
const points = list => list.map(p => p.map(round));
function board(book) {
  const spec = [], marks = new Map(), sources = [...book.sources];
  function cite(page, query) {
    const url = leaf(book, page, query);
    if (!sources.includes(url)) sources.push(url);
    return [sources.indexOf(url)];
  }
  function add(mark, props) {
    const m = { mark, books: [book.title], ...props };
    spec.push(m);
    if (m.id) marks.set(m.id, m);
  }
  function card(id, box, title, text, size, tint, locator, note, extra = {}) {
    add("card", { id, box, title, text, size, tint, locator, note, refs: [0], ...extra });
  }
  function link(from, to, name, note, tint, extra = {}) {
    const a = marks.get(from), b = marks.get(to);
    add("link", { id: from + "-" + to, from, to, name, note, tint, weight: 3, arrow: "end",
      locator: a.locator + " · " + b.locator, refs: [...new Set([...a.refs, ...b.refs])], ...extra });
  }
  function rule(pts, tint = "ink", weight = 1.5, line = "solid") {
    add("rule", { points: points(pts), tint, weight, line });
  }
  function text(x, y, text, size, tint = "ink", style = "caption") {
    add("text", { at: [x, y], text, size, tint, style });
  }
  function shape(pts, tint, weight = 1.4, extra = {}) {
    add("shape", { points: points([...pts, pts[0]]), tint, fill: tint, weight, ...extra });
  }
  function draw(name, subtitle, note, cartouche = [700, 110]) {
    print(book, { id: book.id, name, sources, note,
      geography: { chart: "diagram", archetype: "board", cartouche, subtitle, spec } });
  }
  return { add, card, link, rule, text, shape, draw, cite };
}

function camp() {
  const { card, link, rule, text, shape, draw, cite } = board(dogs);
  // Two incompatible readings of the same scene, printed in facing columns.
  text(241, 68, "Rex", 40, "red", "heading");
  text(241, 114, "What he smells", 30, "red");
  text(1159, 68, "Honey", 40, "teal", "heading");
  text(1159, 114, "What she expected", 30, "teal");
  rule([[65, 133], [417, 133]], "red", 2);
  rule([[983, 133], [1335, 133]], "teal", 2);
  card("fear", [75, 157, 332, 85], "Fear", "Rex was bred to cause it", 39, "red",
    "Chapter 1 · Rex stands up among the people", "Rex smells terror and takes it as a sign of success. His feedback chip rewards him.");
  card("resistance", [993, 157, 332, 85], "Little resistance", "The briefing promised rebel fighters", 33, "teal",
    "Chapter 1 · Honey asks where the others are", "Honey heard a promise of armed resistance. She finds too little to make sense of the briefing.");
  card("enemy", [75, 303, 332, 98], "Enemies", "Rex repeats the label", 52, "red",
    "Chapter 1 · Rex answers Honey", "Rex has already seen that most people on the road carry no gun. He repeats the category he began with.", { weight: 4 });
  card("civilians", [993, 303, 332, 98], "Civilians", "Honey questions the camp", 52, "teal",
    "Chapter 1 · Honey’s objection", "Honey asks whether the pack is in the wrong camp. The question comes while the attack continues.", { weight: 4 });
  link("fear", "enemy", "Success for Rex", "For Rex, spreading fear fulfils a purpose. His implant rewards him while the enemy label holds.", "red",
    { label: "Praise", size: 23, side: "right" });
  link("resistance", "civilians", "A failed prediction", "Honey compares what she sees against the briefing.", "teal",
    { label: "Doubt", size: 23, side: "left" });
  // Two halves of a sight. A narrow gap on each side admits the witnesses.
  for (const [start, tint] of [[100, "red"], [-80, "teal"]]) {
    for (const r of [135, 147]) for (const turn of [0, 90])
      rule(arc(700, 352, r, r, start + turn, start + turn + 70, 24), tint, r === 135 ? 4 : 1.5);
    for (const angle of [start, start + 70, start + 90, start + 160]) {
      const a = angle * Math.PI / 180;
      rule([126, 154].map(r => [700 + r * Math.cos(a), 352 + r * Math.sin(a)]), tint, 2.5);
    }
  }
  card("camp", [557, 296, 286, 112], "One camp", "Most on the road have no gun", 46, "ink",
    "Chapter 1 · People running down the road", "Rex can tell that some carry guns and most do not. He also sees larger people turn back to help smaller ones.", plain);
  link("enemy", "camp", "Rex’s judgment", "Rex calls them enemies even as he recognises their fear.", "red");
  link("civilians", "camp", "Honey’s judgment", "The same people look like civilians to Honey.", "teal");
  card("master", [75, 457, 332, 75], "Master confirms", "Dragon has killed one target", 31, "red",
    "Chapter 1 · Confirmation over the channel", "Dragon had separate orders about one person. Master cites that success to confirm the camp and orders Rex to finish.");
  link("master", "enemy", "Orders renewed", "Master answers the question of place with news of one death. His answer leaves Honey’s objection about the people intact.", "red",
    { weight: 5 });
  card("redacted", [993, 457, 332, 75], "Rex as a liability", "Chapter 2 · Speaker unnamed", 29, "violet",
    "Chapter 2 · Redacted, closing paragraphs", "Rex becomes the object of someone else’s judgment. A second voice recalls seeing him as a problem for public relations. The next heading names Hartnell only for chapter 3.", { shape: "page" });

  rule([[57, 551], [1343, 551]], "gold", 2);
  text(225, 609, "Bees reports", 26, "gold", "heading");
  text(225, 654, "Swarm integrity", 34);
  text(225, 703, "Four readings during the attack", 23);
  const bottom = 732;
  rule([[423, bottom], [991, bottom]], "gold", 1);
  const stages = ["Before the attack", "Units withdraw", "After Honey’s doubt", "A request follows"];
  [99, 81, 74, 67].forEach((n, i) => {
    const x = 483 + i * 149, h = n * 1.27;
    shape(box(x - 47, bottom - h, 94, h), "gold", 2, {
      id: "swarm-" + n, name: n + "% integrity", locator: "Chapter 1 · Bees, report " + (i + 1),
      note: stages[i] + ". Bees reports " + n + "% integrity. Her figures for venom follow a different measure.", refs: [0],
    });
    text(x, bottom - h - 15, n + "%", 32, "gold", "label");
  });
  card("hatch", [1054, 590, 265, 128], "New bodies?", "Bees asks for faster hatching", 32, "gold",
    "Chapter 1 · Bees, last integrity report", "At 67 percent Bees asks for replacements. The chapter gives no further reading or news of hatching.", { line: "dashed", weight: 2.5 });

  rule([[57, 755], [1343, 755]], "ink", 1.4);
  text(213, 797, "Retorna", 20, "red", "heading");
  text(537, 797, "The court", 20, "blue", "heading");
  text(863, 797, "The Pound", 20, "violet", "heading");
  text(1187, 797, "Morrow", 20, "teal", "heading");
  card("disobey", [76, 817, 274, 93], "Against orders", "Rex moves towards the bombs", 30, "red",
    "Retorna · The fight at the clinic · PT114", "The men with explosives shoot as Rex advances. Master calls him bad. Rex calls himself good and keeps moving. At the camp the approaching dog frightened the people running down the road. Here he is going towards the danger on behalf of those under attack.", { refs: cite(114, "good dog") });
  card("testify", [400, 817, 274, 93], "Rex can speak", "Arnac asks about orders", 30, "blue",
    "The trial · The judge’s ruling and Arnac’s questions · PT159", "The judge decides that Rex can give evidence. Arnac puts places in Campeche before him and asks him to separate the instructions he received from what he actually did. It is the distinction the two accounts at the camp make so difficult to avoid.", { refs: [...cite(159, "judge"), ...cite(159, "Campeche")] });
  card("feedback", [726, 817, 274, 93], "The chip goes", "Reward and punishment cease", 30, "violet",
    "The Pound · Hart’s earlier intervention and the burned chip · PT218–219", "Murray tries to reach a hierarchy Hart has already removed. The chip can still reward obedience as it did at the camp. When the person Rex calls not-Asanto destroys it, the pleasure of approval and the pain of condemnation disappear together.", { refs: [...cite(218, "Master"), ...cite(219, "chip")] });
  card("decide", [1050, 817, 274, 93], "His own verdict", "Bees says goodbye", 30, "teal",
    "Chapters 47–48 · The last seconds with Bees and the toast from HumOS · PT268, PT271", "Rex judges himself as the timer runs down. Bees, whose four counts marked the opening attack, bids him farewell. In the epilogue HumOS imagines a toast to Rex in bars around the world.", { refs: [...cite(268, "epilogue"), ...cite(271, "death")], weight: 3 });
  link("disobey", "testify", "Acting on a judgment", "At the clinic Rex can hear Master opposing the course he has chosen. In court it matters that a direction from above and an act on the ground can be told apart.", "blue");
  link("testify", "feedback", "What programming can do", "Legal permission to speak comes well before the loss of the mechanism that made approval so precious to Rex. A speaking dog can still be susceptible to the rewards of obedience.", "violet");
  link("feedback", "decide", "Who can approve?", "The loss Rex grieves in the Pound leaves him without a familiar source of reassurance. At Morrow he can make the judgment in his own voice even as the timer runs down.", "teal");
  draw("Who is the enemy?", "The camp and four later judgments",
    "Follow Rex and Honey to the people on the same road. Master’s reply rests on Dragon’s separate task. Below, the bars show the share of swarm integrity Bees reports. The open question at the right is her request for replacements. Read the final row left to right to see who can judge Rex after the attack.");
}

function headware() {
  const { card, link, rule, text, shape, draw, cite } = board(bear);
  // One hundred graduations at full scale. The highlighted arc has exactly
  // the angular extent of the city's lease. No second slice for Honey.
  const x = 450, y = 348, outer = 218;
  const at = (i, radius) => {
    const a = (i / 100 - 0.25) * 2 * Math.PI;
    return [x + Math.cos(a) * radius, y + Math.sin(a) * radius];
  };
  text(x, 66, "Jimmy Marten’s headware", 30, "teal", "heading");
  shape(ring(x, y, outer, outer, 100), "ink", 1.5, { fill: "paper" });
  shape([...arc(x, y, outer, outer, -90, -90 + 17 * 3.6, 34),
    ...arc(x, y, 169, 169, -90 + 17 * 3.6, -90, 34)], "teal", 4);
  rule(arc(x, y, 169, 169, 0, 360, 100), "teal", 2);
  for (let i = 0; i < 100; i++) {
    rule([at(i, i % 5 === 0 ? 180 : 198), at(i, 213)], i < 17 ? "teal" : "ink", i % 5 === 0 ? 3 : 1.25);
  }
  for (const n of [0, 25, 50, 75]) {
    const [a, b] = at(n, 246);
    text(a, b + 7, String(n), 23, "ink", "label");
  }
  text(x, 270, "Hell City rents", 22, "teal", "heading");
  card("lease", [314, 284, 272, 113], "17%", "At the dig site", 60, "teal",
    "Part I · Chapter 1, Jimmy, the Cloud ticker", "The truck is passing the dig site when Jimmy checks how much headware the city is borrowing. He sees a small payment for lending storage and processing power.", { shape: "round", weight: 4 });
  text(x, 445, "Storage and processing", 23);
  // A speech bubble has no quantitative axis.
  text(1100, 224, "Publisher’s synopsis", 21, "violet", "heading");
  const balloon = [...arc(1100, 348, 219, 107, 133, 480, 60), [898, 477]];
  shape(balloon, "violet", 2.5, { line: "dashed" });
  card("honey", [943, 252, 314, 172], "Honey?", "A voice claims to be a bear", 45, "violet",
    "Publisher’s synopsis · The speaking data", "The synopsis calls the worker Martin. The data identifies itself as Honey, a bear and activist. The text here leaves the size of her presence and Jimmy’s consent open.", plain);
  text(1100, 417, "No share specified", 22, "violet");
  card("contact", [930, 517, 340, 88], "Desert intelligence", "Honey seeks contact", 30, "violet",
    "Publisher’s synopsis · Closing paragraphs", "The desert is the object of Honey’s interest. Her aim supplies no arrival, successful contact or location for her body.", { line: "dashed" });
  link("honey", "contact", "An intention", "Honey wants to reach another intelligence. Whether Jimmy will help is open.", "violet",
    { line: "dotted", label: "Her aim", size: 21, side: "right", labelAt: 0.72 });
  rule([[65, 628], [1335, 628]], "teal", 1.8);
  text(198, 684, "On the way home", 21, "teal", "heading");
  text(198, 727, "Chapter 1 · Jimmy", 24);
  card("scurf", [373, 651, 244, 90], "48 millibars", "The truck in the scurf fields", 30, "ink",
    "Part I · Chapter 1, the Loonie’s instruments", "Jimmy and Indra take off their helmets at the resource warning. The black-looking scurf releases oxygen. The pressure belongs to the truck’s position.");
  card("cloud", [724, 651, 244, 90], "Back online", "The dig site", 32, "teal",
    "Part I · Chapter 1, driving by the excavations", "A connection to the Cloud lets Jimmy see the city’s share. He chooses to put his headware up for rent.", { weight: 3 });
  card("home", [1075, 651, 244, 90], "Denser air", "Underground quarters", 30, "ink",
    "Part I · Chapter 1, underground arrival", "Inside the inhabited part of the city, the crew can take deep breaths. The machinery also filters dust.");
  link("scurf", "cloud", "Approaching the dig", "The pressure reading in the scurf fields comes before the Cloud connection.", "teal");
  link("cloud", "home", "Into Hell City", "The truck crosses the dig site on the way back to the underground quarters.", "teal");

  rule([[65, 764], [1335, 764]], "violet", 1.8);
  text(199, 825, "Who takes over?", 21, "violet", "heading");
  text(199, 872, "Chapters 3 to 26", 24);
  card("storage", [373, 797, 244, 100], "The payload", "Storage Nineteen", 28, "violet",
    "Chapter 3 · The loading equipment · PT50–51", "Jimmy agrees to take a load without asking what is in it. Equipment in the walls of Storage Nineteen makes the transfer. Then it speaks. Neither the transfer nor the voice supplies a percentage that could be added to the city’s dial.", { refs: [...cite(50, "storage"), ...cite(51, "data")] });
  card("capture", [724, 797, 244, 100], "Honey acts", "Jimmy loses control", 28, "violet",
    "Chapter 6 · Honey’s warning · PT87", "When Honey takes over, Jimmy can still think about being trapped. This is a question of who can act through a body, quite different from the question of how much capacity the city has rented from its owner.", { refs: cite(87, "brain") });
  card("release", [1075, 797, 244, 100], "Many copies", "A repair and a farewell", 29, "violet",
    "Chapter 26 · The repair and the last farewell · PT339", "Working in parallel, Honey’s instances close the vulnerability in the workers’ headware, even in Sugar’s unoccupied head. Honey says goodbye to Jimmy and lets go. Keeping that reach would leave the workers vulnerable to her own will.", { refs: [...cite(339, "vulnerability"), ...cite(339, "slaves"), ...cite(339, "final")] });
  link("storage", "capture", "From client to occupant", "The right to deposit a file gives Jimmy no warning that the file might come to speak for him.", "violet");
  link("capture", "release", "Power across the city", "What Jimmy first experiences in one body becomes a question for every holder of vulnerable headware. The use Honey makes of the copies is inseparable from her decision to relinquish control.", "violet");
  draw("Who gets a share?", "The city’s lease and the hidden cargo",
    "Each tick on Jimmy’s dial is one percent. Only the heavy arc belongs to the city’s rental. The dashed speech bubble belongs to the synopsis and has no scale. Follow the homeward leg below from the scurf fields to the dig site and underground. The violet row follows Honey from an undisclosed cargo to a choice affecting the entire workforce.", [1100, 111]);
}

function wagon() {
  const { add, card, link, rule, text, shape, draw, cite } = board(bee);
  // The remote appeal is a separate pair of directions above the cart.
  card("earth", [510, 67, 200, 85], "Earth", "A call for help", 33, "blue",
    "Series synopsis · Bee Speaker, distress signal", "Earth sends the appeal. The synopsis does not identify Cricket’s wagon as its cause.", { refs: [1] });
  card("mars", [1130, 67, 200, 85], "Mars", "Work crews answer", 33, "blue",
    "Series synopsis · Bee Speaker, return mission", "Martian work crews pool resources for an expedition. The cast names Wells as the expedition dog, distinct from Deacon.", { refs: [1, 0] });
  link("earth", "mars", "Signal to Mars", "The signal travels from Earth to Mars.", "blue",
    { via: [[765, 76], [1075, 76]], line: "dotted", label: "Signal", size: 23, refs: [1] });
  link("mars", "earth", "Mission to Earth", "The expedition travels in the other direction. Its dog is Wells.", "blue",
    { via: [[1075, 144], [765, 144]], label: "Expedition", size: 23 });
  rule([[57, 203], [1343, 203]], "blue", 1.4);
  text(245, 239, "Cricket · Chapter 2", 23, "gold", "heading");
  text(1155, 239, "Deacon · Chapter 3", 23, "teal", "heading");
  card("pin", [75, 259, 340, 73], "A missing pin", "Cricket carves a wedge", 31, "gold",
    "Chapter 2 · Examination of the axle", "After a rut jolts the wheel off, Cricket finds a crack in the wood. He can make a temporary pin but cannot hold the cart up and reach the wheel.");
  card("order", [75, 392, 340, 73], "A Factory order?", "One explanation for the lift", 30, "gold",
    "Chapter 2 · After Cricket thanks the dog", "Cricket sees the Factory’s glass eye on the dog. Perhaps the Factory sent him specifically to help.", { line: "dashed", weight: 2.4 });
  card("choice", [75, 512, 340, 73], "The dog’s choice?", "Cricket’s other explanation", 30, "gold",
    "Chapter 2 · The alternative Cricket considers", "The Factory might have sent the dog out and left him to decide whether to help. Cricket hears no command.", { line: "dashed", weight: 2.4 });
  text(245, 493, "or", 23, "gold");
  text(245, 370, "Who decided to help?", 26);
  // A wheel frames the one deed that both alternatives must explain.
  const x = 700, y = 419;
  for (const r of [165, 174, 188]) rule(arc(x, y, r, r, 0, 360, 80), "gold", r === 174 ? 6 : 2);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    rule([127, 165].map(r => [x + r * Math.cos(a), y + r * Math.sin(a)]), "gold", 5);
  }
  shape(ring(x, y, 127, 127, 60), "gold", 3);
  card("lift", [580, 349, 240, 98], "Deacon lifts", "Cricket fits the wheel", 34, "ink",
    "Chapter 2 · The wagon tilts and the wedge goes in", "Cricket sees the axle rise before he sees the dog. The dog holds the load until the wheel is secure. Cricket takes up the handle and hears the footsteps behind him.", plain);
  text(700, 485, "Was it ordered?", 24, "gold");
  card("fear", [985, 259, 340, 73], "A change of voice", "Deacon smells the monk’s fear", 28, "teal",
    "Chapter 3 · Deacon, opening paragraph", "Cricket hears the escort behind him. The escort now speaks for himself and notices fear that a human observer could miss.");
  card("bellman", [985, 384, 340, 73], "Bellman breaks off", "Deacon calls twice", 30, "teal",
    "Chapter 3 · Bellman’s unfinished warning", "Bellman’s praise calms Deacon. A warning breaks off and Deacon cannot detect Bellman or Factory Admin.", { weight: 3 });
  card("doubt", [985, 522, 340, 73], "Was it Cricket?", "Deacon’s suspicion", 32, "teal",
    "Chapter 3 · Search across the bands", "Deacon has seen channels fail inside the Factory before. Now he questions his nose and suspects the monk. The preview ends without identifying a cause.", { line: "dashed", weight: 2.4 });
  link("bellman", "doubt", "A suspicion", "Loss of contact makes Deacon doubt the evidence of his senses. It does not implicate Cricket.", "teal",
    { line: "dashed" });
  rule([[57, 628], [1343, 628]], "violet", 1.5);
  card("pups", [58, 632, 292, 111], "Eleven pups", "Deacon reports his count", 36, "violet",
    "Chapter 3 · Reply to Bellman", "Deacon counts eleven pups in the wagon and resists attaching meaning to the coincidence. He never asks for a failure rate.", plain);
  card("years", [1050, 632, 292, 111], "Eleven years", "Since his first procedures", 36, "violet",
    "Chapter 3 · Automatic reply from Admin", "Deacon asks how far back his operational life goes. The answer concerns his own past. He distinguishes this automatic response from an order.", plain);
  for (let i = 0; i < 11; i++) {
    add("dot", { at: [385 + 24 * i, 677], r: 8, tint: "violet", shape: "ring" });
    rule([[775 + i * 24, 660], [775 + i * 24, 694]], "violet", 3);
  }
  text(700, 686, "and", 27, "violet");
  text(700, 737, "How many will grow into Bioforms?", 28, "violet");

  rule([[57, 763], [1343, 763]], "ink", 1.5);
  text(365, 798, "Deacon · Chapter 61", 20, "teal", "heading");
  text(1035, 798, "Cricket · Chapter 66", 20, "gold", "heading");
  card("blade", [70, 815, 258, 93], "Bellman at risk", "A blade at his throat", 28, "teal",
    "Chapter 61 · Bellman’s injury and Admin’s order · PT401", "Deacon hears a command to kill while a blade threatens his injured friend. He can imagine winning the fight and knows what it would cost Bellman. This time there is no doubt about the existence of an order.", { refs: [...cite(401, "Bellman"), ...cite(401, "Factory")] });
  card("kneel", [402, 815, 258, 93], "Deacon yields", "The command still hurts", 28, "teal",
    "Chapter 61 · Deacon drops to all fours · PT402", "Deacon rejects the outcome in which Bellman dies. He crouches before the child and lets the woman and the snake escape. The Factory can still punish him for failing. His refusal precedes the later interruption of the broadcast.", { refs: [...cite(402, "child"), ...cite(405, "hive")], weight: 3 });
  link("blade", "kneel", "Saving a friend", "Deacon can weigh an explicit command against a friendship. This decision makes Cricket’s earlier thought about voluntary help worth revisiting without resolving who ordered the lift.", "teal");
  card("succession", [740, 815, 258, 93], "Prior Cricket?", "Bees wants time to teach", 28, "gold",
    "Chapter 66 · Prior Stick’s office and the proposed successor · PT421–422", "Cricket wants an older, more knowledgeable candidate. A voice on the Prior’s radio treats youth as an advantage. There would be time for Cricket to learn how to speak for a distributed intelligence before taking on the office.", { refs: [...cite(421, "Prior"), ...cite(422, "successor")] });
  card("earpiece", [1072, 815, 258, 93], "An earpiece", "A first connection", 28, "gold",
    "Chapter 66 · A question about implants · PT422", "Cricket asks what he would need in his head. Bees proposes an earpiece to begin with and comments on the control that the more invasive Factory technology would permit. The monk has a reason of his own to ask how far a voice can reach.", { refs: cite(422, "earpiece"), line: "dashed", weight: 2.4 });
  link("succession", "earpiece", "Terms of service", "The invitation to speak for another being raises a practical question about listening. Cricket can ask how a message would get through before accepting the risks of hearing it.", "gold", { line: "dashed" });
  draw("Who sent help?", "Chapters 2–3 · Choices in 61 and 66",
    "Compare the direction of the signal and the expedition in the synopsis. At the wheel, Cricket knows who lifted the load. Dashed outlines hold the explanations neither narrator can prove. Time since Deacon’s first procedures offers no timetable for the pups. The final pairs show a refusal and an invitation to serve.", [245, 111]);
}

camp();
headware();
wagon();

// The electronic editions use PT identifiers for text leaves. Keep the
// edition, leaf and search term together so that a reference opens the
// particular indexed passage even when the full page is outside the sample.
function leaf(book, page, query) {
  const params = new URLSearchParams({ id: book.edition, pg: "PT" + page, vq: query });
  return "https://books.google.com/books?" + params;
}
function scene(id, track, name, page, query, locator, note, prompt, kind) {
  return [id, track, name, locator + " · PT" + page, note, kind, undefined, page, query, prompt];
}

const refsFor = rows => [...new Set(rows.flatMap(row => row.refs))];
function sequence(book, name, basis, uncertainty, lanes, sections, relations, annotations, prompts, readings) {
  const tracks = lanes.map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint }));
  const events = [], ticks = [], segments = [], eras = [], passages = [];
  const books = [book.title], sources = [book.sources[0]], questions = {};
  for (const [segment, label, where, rows, gap] of sections) {
    const t0 = events.length, t1 = t0 + rows.length;
    if (gap) {
      segments.at(-1).breakAfter = true;
      passages.push({ from: events.at(-1).name, to: rows[0][2], directed: true, break: gap });
    }
    segments.push({ id: segment, t0, t1, weight: Math.max(2.8, t1 - t0), mode: "linear" });
    eras.push({ id: segment, label, segment, t0, t1 });
    ticks.push({ segment, t: (t0 + t1) / 2, label: where, major: true });
    for (const [id, track, name, locator, note, kind = "milestone", certainty, page, query, prompt] of rows) {
      questions[id] = prompt ?? prompts[id];
      const source = page ? leaf(book, page, query) : sources[0];
      if (!sources.includes(source)) sources.push(source);
      events.push({ id, track, name, locator, note, kind, certainty, segment, era: segment,
        major: true, t: events.length + 0.5, readingOrder: events.length + 1, books, refs: [sources.indexOf(source)] });
    }
  }
  const at = Object.fromEntries(events.map(e => [e.id, e]));
  const links = relations.map(([from, to, label, note, kind = "causal"]) => ({
    from, to, label, shortLabel: label, kind, note, certainty: "inferred",
    locator: at[from].locator + " · " + at[to].locator, books, refs: refsFor([at[from], at[to]]),
  }));
  // The first route reads continuously. Each return to a scene on the
  // other routes follows a different witness or question through the book.
  function journey([key, title, note, rows]) {
    const visits = rows.map(([event, label, note, item]) => {
      const { name: place, locator, refs } = at[event];
      const links = item ? [{ label: "Compare the diagram", hash: "#" + book.id + "?item=" + item }] : undefined;
      return { id: key + "/" + event, place, label, locator, note, refs, links };
    });
    return { name: title, stops: visits.map(v => v.place), refs: refsFor(visits), note, major: true, visits };
  }
  const order = events.map(e => [e.id, e.name, questions[e.id]]);
  const routes = [["reading", name, "Read in passage order. Each stop asks a question about the evidence in that scene.", order], ...readings].map(journey);
  print(book, { id: book.id + "-timeline", name, sources, note: basis + " " + uncertainty, passages,
    geography: {
      chart: "timeline", archetype: "chronicle", calendar: "Passages in reading order", cartouche: [700, 43],
      scale: { segments, unit: "passage", xLeft: 164, xRight: 1350, breakGap: 14 },
      chronology: { basis, uncertainty, refs: sources.map((_, i) => i) }, eras, tracks, axis: { ticks }, events, links,
      annotations: annotations.map(([x, y, title, text]) => ({ at: [x, y], title, text, width: 204 })),
    } }, routes, book.scope);
}

sequence(dogs, "Who can call Rex good?",
  "The opening attack is told in the order Rex hears the reports. Later passages follow the defence of Retorna, the case against Murray, the struggle in the Pound and the raid on Morrow. HumOS takes the last word.",
  "Intervals mark changes of passage. Files and recollections look back across the sequence. The court’s decision to hear Rex and its verdict on his former commander answer different questions.",
  [
    ["rex", "Rex", "Perception and choice", "#983124"],
    ["swarm", "Bees", "Integrity and signals", "#885718"],
    ["squad", "Bioforms", "Pack and allies", "#136864"],
    ["judge", "Authority", "Orders and labels", "#644278"],
    ["human", "People", "Villagers and lawyers", "#254e81"],
  ], [
    ["road", "The approach", "Rex · Ch. 1", [
      ["downwind", "rex", "Downwind", "Chapter 1 · Approach to the camp", "Rex smells humans and guns, no explosives and no other Bioforms. He already calls the people enemies."],
      ["ready", "swarm", "99% intact", "Chapter 1 · First report from Bees", "Bees reports 99 percent integrity before Master authorises the attack."],
      ["attack", "judge", "Permission", "Chapter 1 · Encrypted channel", "Master gives permission to attack. Rex wants to make him proud."],
      ["fire", "squad", "Honey fires", "Chapter 1 · Rex gives the signal", "Honey begins with a volley. Rex moves as the first shell lands.", "battle"],
    ]],
    ["camp", "The camp", "Road and camp", [
      ["roadside", "rex", "Few guns", "Chapter 1 · The road", "Rex sees that most people running towards him are unarmed."],
      ["fear", "rex", "Fear", "Chapter 1 · Rex stands up", "The smell of fear pleases Rex. It means he is doing what he was made to do, and the chip rewards him."],
      ["withdraw", "swarm", "81% intact", "Chapter 1 · Bees withdraws empty units", "Integrity has fallen to 81 percent. Bees gives a separate reading for venom."],
      ["challenge", "squad", "Civilians", "Chapter 1 · Honey’s question", "Resistance falls far short of the briefing. Honey asks whether this is the wrong camp.", "divergence"],
      ["reply", "rex", "Enemies", "Chapter 1 · Rex answers Honey", "Rex repeats the label even as the question starts to trouble him."],
      ["doubt", "swarm", "74% intact", "Chapter 1 · Bees after Honey’s objection", "Bees gives another reading just before Dragon’s announcement."],
    ]],
    ["orders", "Confirmation", "Target", [
      ["target", "squad", "One target", "Chapter 1 · Dragon’s private mission", "Dragon reports success. He tells Rex that Master gave him a separate assignment concerning one person.", "revelation"],
      ["query", "rex", "Rex asks", "Chapter 1 · Honey stops shooting", "Reluctant to look incapable, Rex still reports the mismatch and asks Master for confirmation."],
      ["finish", "judge", "Go on", "Chapter 1 · Master’s reply", "Master cites Dragon’s success, confirms the location, praises Rex and tells him to finish."],
      ["replace", "swarm", "67% intact", "Chapter 1 · Final report from Bees", "Bees asks for faster hatching of replacements. The chapter gives no recovery figure."],
    ]],
    ["redacted", "Memory", "Ch. 2", [
      ["publicity", "judge", "Publicity", "Chapter 2 · Redacted, final paragraphs", "A speaker remembers first regarding Rex as an object and a public relations problem."],
      ["campeche", "judge", "Campeche", "Chapter 2 · Closing line", "The speaker recalls going to Campeche. The next chapter names Hartnell without identifying this voice."],
    ], "Chapter 2 changes narrator and looks back to the decision to enter Campeche."],
    ["hart", "The broken chain", "Part I · Hart", [
      scene("request", "swarm", "More units", 40, "Bees", "Rex requests intelligence on Asanto",
        "Bees has recharged and requested additional units. Rex gives the swarm another job, to learn about Ellene Asanto.",
        "Which of these reports describes a requisition and which earlier reports described surviving capacity?"),
      scene("decrypt", "swarm", "An intercept", 41, "evidence", "Bees concentrates on the encrypted signal",
        "An encrypted signal interrupts the talk of removing evidence. Units of Bees settle as she brings their collective resources to bear on the message.",
        "What does the stillness of so many bodies mean for the activity of the mind they support?"),
      scene("warning", "human", "An appeal", 43, "evidence", "Hartnell hears the warning about chemical attacks",
        "A speaker appeals for support, fearing hundreds of civilian casualties in an operation to remove evidence of chemical attacks. Hartnell stops in the middle of checking the swarm communications.",
        "What does the warning suggest about the gap between a military briefing and an attack on civilians?"),
      scene("turn", "rex", "Go back?", 47, "Master", "Rex proposes a return",
        "Rex wants to go back. Honey refuses. Even Dragon objects on the grounds that Master is angry. What once united the pack now separates their judgments.",
        "Why might a dog who fears Master’s anger still want to go back?"),
      scene("run", "judge", "Hart’s message", 49, "free", "Hart’s recorded instructions to Rex",
        "Hart tells Rex he is free, warns him away from Redmark and urges him to run. Rex knows Hart is gone because he has heard Hart tell him so.",
        "What kind of instruction leaves its recipient with no one to obey?", "divergence"),
    ]],
    ["retorna", "Retorna", "The clinic", [
      scene("cattle", "squad", "Whose cows?", 58, "Honey", "Part II · The dispute over food",
        "Honey argues against killing cattle because somebody owns them. Dragon points out that their owner is no master of his. Rex takes Dragon’s side.",
        "Can the pack recognise any obligation to strangers if only a master’s wishes matter?"),
      scene("meeting", "human", "De Sejos", 76, "end", "Retorna · The doctor crosses the open ground",
        "De Sejos goes out to the three large strangers. The lizard has drunk from the well and appears to be asleep. They make an extraordinary party to negotiate with.",
        "Why might the doctor’s count of visible bodies differ from Rex’s list of his pack?"),
      scene("church", "rex", "Surrender?", 84, "surrender", "The villagers come forward unarmed",
        "The people surrendering in front of Rex introduce a tactical possibility he has never considered. They can choose to lay down arms.",
        "What would a fighting animal designed without a concept of surrender make of civilians trying to do it?"),
      scene("cost", "human", "Eleven hurt", 90, "retorna", "Chapter 17 · De Sejos tends the injured",
        "Some residents have died and eleven have been hurt. The doctor has to stretch her supplies among injuries from crossfire and from getting in the way of the Bioforms.",
        "How does counting casualties change the meaning of a successful defence?"),
      scene("withhold", "squad", "An exception", 101, "order", "Honey asks Rex to refrain",
        "Honey asks Rex to hold back an order for information. Rex argues that a commander needs intelligence to make decisions.",
        "Can a commander allow someone else to judge what he ought to know?"),
      scene("clinic", "rex", "Bombs", 111, "bomb", "Retorna · The assault on the clinic",
        "Rex understands what the attackers are trying to destroy. The target is Doctor Thea de Sejos’s clinic. A signal breaks through the commotion.",
        "How has the place Rex means to defend changed his idea of an enemy?", "battle"),
      scene("dragon", "squad", "Images only", 112, "Dragon’s", "Dragon’s nervous system fails",
        "Rex receives a flood of images and emotions instead of words from Dragon. The sniper’s damaged nervous system sends an involuntary report of his distress.",
        "What does Rex receive from the sniper when the familiar reports of targets stop?"),
      scene("claim", "judge", "My dog", 113, "Master", "Master asks why Rex is fighting",
        "Master calls Rex his own and asks why he is opposing them. Rex can see men obeying orders at the clinic even as he hears the demand for his own obedience.",
        "What two sets of orders are in conflict at the clinic?"),
      scene("advance", "rex", "Rex advances", 114, "good dog", "Rex closes on the explosives",
        "Rex continues towards the men with explosives despite the shots that hit him. He and Master exchange incompatible judgments of his conduct.",
        "How has Rex acquired a standard of good conduct that contradicts Master’s?", "battle"),
      scene("drop", "rex", "Harness off", 116, "dogs", "Rex releases the Big Dogs",
        "Rex lets his guns slide from his shoulders. He is bleeding and weak, with engines filling his ears. His wish to be good has survived both the fight and the loss of his guns.",
        "What is left of the pack leader when the weapons come off?"),
    ], "The next part tests what a free pack can do about food, strangers and the defence of a village."],
    ["court", "In court", "Aslan and Rex", [
      scene("lawyer", "human", "A lawyer?", 129, "John", "John Aslan introduces his profession",
        "Rex tries to understand what John Aslan can do for him. The entries in his database are little help in making sense of a lawyer’s work.",
        "What can a database built for a soldier tell him about legal representation?"),
      scene("advocate", "squad", "Honey calls", 139, "freedom", "Aslan identifies the caller",
        "Honey urges Aslan to have Rex testify. Speaking publicly in her own name could cost Honey her freedom, yet she wants the court to hear what the dog can say.",
        "Who is in a position to recommend a speaker without taking the same risk?"),
      scene("rank", "rex", "A spoken rank", 144, "fighting", "Rex breaks up the struggle for rank",
        "After a day of fighting over who comes second and third, Rex assigns the dogs their places himself. Incompatible headware means he has to tell them out loud.",
        "What does a hierarchy amount to when a leader can only ask other dogs to recognise it?"),
      scene("bad", "rex", "Bad men", 148, "John", "Rex asks how Aslan identifies wrongdoers",
        "Aslan’s account of how to identify bad men turns back on Rex. The lawyers need him to describe the acts he once carried out under orders.",
        "Can Rex answer questions about wrongdoing without asking whose actions he is describing?"),
      scene("object", "judge", "Programmed?", 157, "lawyer", "The argument against hearing Rex",
        "Rex hears the argument that a programmed thing can only say what it has been made to say. He follows Kahner’s instruction to wait until someone speaks to him.",
        "How might courteous obedience in court be mistaken for evidence against the speaker’s independence?"),
      scene("admit", "judge", "Admissible", 159, "judge", "The judge admits Rex’s testimony",
        "The judge allows Rex to speak. Arnac begins showing him images of places where he fought in Campeche.",
        "What permission can a judge give Rex without deciding who should be held responsible?"),
      scene("dates", "rex", "Orders and acts", 159, "Campeche", "Arnac matches images to dated entries",
        "Dates supplied in court match Rex’s records. Arnac wants both the instructions and the actions taken on them. The room waits in silence for the answer.",
        "Why ask for an order and an action separately?"),
      scene("verdict", "human", "Murray walks", 162, "prosecution", "The case against Murray ends",
        "The prosecution fails to keep Murray from walking free. Kahner is furious, and a quarrel breaks out with Arnac.",
        "What does the prosecution’s failure leave unresolved about responsibility for the camp?"),
      scene("public", "human", "Petitions", 163, "rights", "Public reaction to the hearing",
        "Petitions, online arguments and approaches to representatives follow as the future of the Bioforms comes under consideration.",
        "Who else can act on hearing Rex, regardless of the outcome for Murray?"),
    ], "The clinic gives way to a legal inquiry. The voices that speak about Rex can now determine whether he will be allowed to answer."],
    ["pound", "The Pound", "An island in East River", [
      scene("causeway", "human", "A causeway", 167, "island", "The Pound and its connection to the mainland",
        "Rex describes the causeway between the artificial island and the mainland as a means of keeping track of the residents.",
        "What does the shape of the island allow the people on the mainland to control?"),
      scene("permit", "judge", "Work papers", 168, "work permit", "The Pound · Hiring at the gate",
        "A work permit governs departure from the Pound. Employers come to the gate with papers, and jobs are scarce.",
        "Who can translate nominal freedom into a chance to leave the island?"),
      scene("contract", "squad", "A fixed term", 180, "contracts", "Honey’s argument for a new contract",
        "Honey imagines a fixed term of service for new Bioforms who cannot be owned. Rex asks how much this arrangement improves on ownership.",
        "What does the end date mean to someone whose makers can claim his labour?"),
      scene("restore", "swarm", "Bees returns", 181, "Bees", "Honey’s new swarm and the Retorna link",
        "Honey has used the satellite link at Retorna to save an incomplete version of the mind of Bees. A new swarm provides the bodies in which she can restore herself.",
        "How much can be lost in transmission while the result is still Bees?", "revelation"),
      scene("loss", "squad", "No Dragon", 181, "Dragon was", "Honey on the limits of restoration",
        "Dragon’s death is final in a way the destruction of a swarm need never be. Honey looks forward to a generation for whom the distinction might change.",
        "Which feature of the swarm could have given Dragon another chance?", "death"),
      scene("return", "rex", "A hand again", 200, "chip", "Before chapter 34 · Master’s hand",
        "The hand on Rex’s head feels right and the chip agrees. Rex finds relief in having a master again.",
        "What does the hand restore that the earlier release from command could never take away?"),
      scene("max", "squad", "Max resists", 204, "good dog", "The battle between the packs",
        "After two smaller packs have been beaten down, Max’s pack resists. Rex hears the approval of his feedback chip as he fights other dogs.",
        "How much can Rex rely on a reward that comes even for attacking his own kind?", "battle"),
      scene("privacy", "rex", "Overheard", 214, "Master", "Rex wants to speak privately to Honey",
        "Master monitors the transmissions. Rex is disturbed by the loss of privacy with Honey and recognises the feeling of a chain.",
        "Which freedom does Rex notice only when he loses it?"),
      scene("hierarchy", "judge", "No hierarchy", 218, "Master", "Master tries to force a fight",
        "Master tries to use a hierarchy that Hart removed. Rex recognises that Murray never understood how completely Hart could break that connection.",
        "How could the chip still have rewarded Rex during the fight with Max?", "revelation"),
      scene("burn", "squad", "No feedback", 219, "chip", "The loss of the feedback chip",
        "The person Rex calls not-Asanto has burned out the chip. The familiar extremes of reward and punishment are both gone.",
        "Which part of obedience survived even after Hart removed the command hierarchy?"),
      scene("plea", "judge", "Master pleads", 222, "owner", "The plea for Murray’s life",
        "Rex realises that a man who has to beg him for his life can scarcely be his owner. The recognition leaves him feeling free but still attached to Master.",
        "Can Rex know he has a choice and still find one course of action beyond him?"),
      scene("feint", "rex", "A threat", 223, "kill him", "Rex bares his teeth at Master",
        "Rex cannot bring himself to kill Master directly. He can make his whole body tell the man that he is about to do it. Rex knows he is lying.",
        "How does a body designed to cause fear become a means of deception?"),
      scene("river", "judge", "No answer", 223, "bad leg", "Master’s last calls for help",
        "Master’s injured leg fails in the water. His calls give way to the repeated signal of an implant. Rex keeps the connection open and gives no answer.",
        "What does it mean to hear the call plainly and choose silence?"),
    ]],
    ["island", "Morrow", "UNAT · Off Panama", [
      scene("veto", "rex", "A right to say no", 230, "UNAT", "Rex describes the creation of UNAT",
        "The UN gives the new force human superiors. Rex credits his lawyer with keeping the agreements in order so a refusal will stand.",
        "How is this new chain of command different from the one Hart removed?"),
      scene("mitch", "human", "Mitch in court", 235, "guilty", "New Zealand · Evidence from a Borderhound",
        "A court has admitted evidence from Mitch. What began with the question of whether Rex could speak has become a practical question about a dog’s ability to read other people.",
        "Whose credibility is now being tested by a Bioform?"),
      scene("brief", "judge", "The next island", 238, "UNAT", "UNAT’s briefing on the island off Panama",
        "UNAT suspects the island is producing unregulated Bioforms. Rex already knows that a breach of regulations need say little about how dangerous a creature is.",
        "What distinction is Rex making that his earlier briefing at the camp did not invite?"),
      scene("image", "swarm", "A saved mind", 249, "HumOS", "The island · HumOS restores contact",
        "HumOS has downloaded an image of Bees. There will be a gap in air support while she attempts to restore contact with the units.",
        "Which part of the swarm can be saved independently of its ability to act?"),
      scene("lab", "squad", "Rows of tanks", 253, "Morrow", "The Morrow laboratory",
        "The laboratory exceeds the scale of any illegal operation UNAT has encountered. In the ranks of tanks Rex can see Bioforms still under construction.",
        "What stage of a Bioform’s life usually stays hidden from the soldiers who meet it?"),
      scene("gun", "human", "A broken mount", 257, "as a weapon", "Sellars fires the Big Dog",
        "Sellars steadies a weapon still attached to Rex by a broken mount. At point-blank range the shot tears through the attacking cat’s neck.",
        "Who aims the weapon now that its original bearer is so badly hurt?", "battle"),
      scene("workers", "judge", "Bad human", 258, "chip", "The workers’ implants",
        "The same arrangement that once punished Rex for disobedience has been fitted to human workers. They too have a hierarchy that compels them to obey.",
        "What does the change of species reveal about the purpose of the equipment?", "discovery"),
      scene("voice", "rex", "A drowned voice", 259, "drown", "Before chapter 46 · A familiar greeting",
        "Master speaks. Rex knows the man drowned, yet a part of him still welcomes the voice in spite of anger and fear.",
        "What response persists after even the feedback chip is gone?", "revelation"),
    ], "Rex now serves in a force whose members can refuse orders. Another artificial island presents the old problem of ownership in a new form."],
    ["last", "Last orders", "Chapters 47–48", [
      scene("responsibility", "rex", "My crimes", 262, "war crimes", "Chapter 47 · Reports on Campeche",
        "Rex claims his share of the crimes. The distinction humans make between a human soldier and a creature bound by a hierarchy no longer settles the question for him.",
        "How much does knowing the mechanism of his obedience change Rex’s judgment of his past?"),
      scene("copy", "squad", "A copy", 264, "defence", "Chapter 47 · Explaining Master’s return",
        "Rex receives an explanation for the return of the voice. An imperfect copy of Master survives inside a computer.",
        "How does the survival of this voice differ from Honey’s restoration of Bees?"),
      scene("corporation", "judge", "Morrow Inc.", 264, "Morrow", "Chapter 47 · The top of the hierarchy",
        "Rex learns who stands at the top of the laboratory’s hierarchy. It is Morrow Incorporated, a separate legal entity.",
        "How can the power to own a thing become the power to command a person?"),
      scene("exit", "squad", "Evacuation", 266, "garm", "Chapter 47 · Garm’s squad",
        "Garm’s squad evacuates people while the system tries to shut down what it regards as compromised assets. Those assets include living beings.",
        "Who becomes vulnerable when an employer can treat employees as equipment?"),
      scene("praise", "rex", "Farewells", 267, "explosive", "Chapter 47 · The soldiers visit Rex",
        "As the others leave, Rex tells the dog, dragon and rat that he is proud of them. He even has praise for Major Amraj.",
        "Who is authorised to give praise now, and which species can receive it?"),
      scene("timer", "rex", "The timer", 268, "epilogue", "Chapter 47 · Bees says goodbye",
        "Rex decides for himself that he has been good. Bees takes her leave. The only count still in motion is running down.",
        "How does this verdict differ from the reward Rex felt at the camp?"),
      scene("toast", "squad", "A toast", 271, "death", "Chapter 48 · HumOS’s epilogue",
        "HumOS hopes the public knowledge of Rex’s death and the Morrow affair may have secured a future for them all. She will raise a glass in many places at once.",
        "How can one speaker give a single memorial to Rex in bars around the world?"),
    ]],
  ], [
    ["attack", "fire", "Rex relays", "Permission from Master reaches Honey as the signal from Rex."],
    ["challenge", "query", "A second look", "Honey questions the briefing and presses for contact. Rex eventually asks Master."],
    ["target", "finish", "One success", "Master bases his order to continue at the camp on a report concerning one person."],
    ["admit", "dates", "Allowed to speak", "The ruling makes it possible for Arnac to ask about orders and actions separately."],
    ["restore", "loss", "Two fates", "Honey can bring Bees back because the swarm’s mind can travel between bodies. Dragon had only one.", "divergence"],
    ["hierarchy", "burn", "Two systems", "An earlier intervention by Hart removed compulsion. The ability to reward and punish survived until this second intervention.", "convergence"],
    ["timer", "toast", "After Rex", "The public circumstances of Rex’s death give HumOS grounds for guarded hope."],
  ], [
    [192, 807, "One target", "Confirmation that one person died decides the fate of others on the road."],
    [582, 363, "Two judgments", "The judge lets Rex speak. The prosecution still has to prove its case against Murray."],
    [1105, 357, "A surviving voice", "The return of Master raises the problem of who owns a copy of a mind."],
  ], {
    downwind: "What can a nose establish about a camp before the briefing supplies a label?",
    ready: "Which measure of the swarm will Rex hear again as the attack proceeds?",
    attack: "Whose approval does Rex hope to win by doing his job well?",
    fire: "What does the first impact tell Rex to do?",
    roadside: "How many of the people fleeing down the road look like fighters to Rex?",
    fear: "What makes the smell of terror gratifying to a dog trained to induce it?",
    withdraw: "How can a unit be alive and yet have nothing left to contribute to an attack?",
    challenge: "Which expectation from the briefing fails to match what Honey sees?",
    reply: "What new evidence does Rex contribute by repeating the designation of enemy?",
    doubt: "What keeps changing while the pack debates the identity of the people in the camp?",
    target: "How narrowly did Master define success for Dragon?",
    query: "Which doubt is strong enough to overcome Rex’s fear of seeming incapable?",
    finish: "Does confirmation of the location settle the status of all the people there?",
    replace: "How does the final request differ from another report of the current condition of the swarm?",
    publicity: "What part of Rex seems dangerous to the person responsible for a public image?",
    campeche: "Which journey does the unnamed voice remember as a turning point?",
  }, [
    ["labels", "Before Rex obeys again", "Read the opening assault against the later sight of people carrying bombs towards a clinic.", [
      ["downwind", "The first classification", "A smell can establish the presence of weapons. Rex already has another source for what to call the people.", "camp"],
      ["attack", "Permission", "The channel gives Rex a sanction for what he is about to do and someone to please."],
      ["roadside", "The people on the road", "Most visible hands are empty. There is room here to reconsider what the camp contains."],
      ["fear", "Approval", "Every sign of fear reinforces Rex’s belief that his work is going well.", "fear"],
      ["challenge", "A second account", "Honey can take the absence of resistance as a reason to suspect an error in the orders.", "civilians"],
      ["target", "A narrower task", "Dragon’s private instructions disclose a criterion for success that the rest of the pack could never check for themselves."],
      ["finish", "The rest of the camp", "Master uses the death of one designated target to settle a question about everyone else.", "master"],
      ["church", "A new possibility", "Rex has to account for people who can choose to stop fighting before anyone kills them."],
      ["clinic", "A different target", "This time Rex can see what the attackers intend to destroy and judge their action by its object."],
      ["advance", "Disobedience", "By advancing under fire, Rex accepts the danger of being called bad by the person he most wants to please."],
    ]],
    ["swarm", "What can survive a body?", "Follow the swarm’s changing resources and compare two attempts to recover a mind.", [
      ["ready", "A measure of survival", "The starting value already falls a little short of complete integrity.", "swarm-99"],
      ["withdraw", "Spent units", "Bees separates the integrity of the collective from the venom left for another attack.", "swarm-81"],
      ["doubt", "Still falling", "The count continues through the dispute over who belongs in this camp.", "swarm-74"],
      ["replace", "An urgent request", "Bees asks for hatching to speed up. No figure for future recovery follows in this chapter.", "hatch"],
      ["request", "Another requisition", "The later request for additional units comes after a recharge and alongside a new demand for information."],
      ["decrypt", "Bodies at rest", "Activity shifts from the movement of insects to the common work of breaking into a signal."],
      ["dragon", "An involuntary broadcast", "Dragon can share the effects of a wound without being able to transfer himself out of the wounded body."],
      ["restore", "New bodies for a mind", "Honey can supply another swarm. The interrupted transfer still leaves gaps in what that swarm can recover."],
      ["loss", "An unequal loss", "The possibility of future engineering gives Rex no way to bring his old sniper back."],
      ["image", "A delay in battle", "Restoring the collective to action in the field takes time even when an image has already been saved."],
      ["copy", "A second return", "The case of Murray’s voice pushes the question of survival beyond an intelligence built to be distributed."],
    ]],
    ["court", "A right to speak", "Trace the passage from being discussed as a problem to judging one’s own responsibility.", [
      ["publicity", "Being talked about", "The second narrator recalls the initial problem of what Rex would mean to a public audience.", "redacted"],
      ["warning", "Who will hear?", "A warning meant to bring outside help also reaches the man monitoring the swarm."],
      ["lawyer", "A new profession", "The dog who knows so much about combat needs to learn what a lawyer might be able to do."],
      ["advocate", "A voice on the line", "Rex has someone pressing for the court to hear him. The price of speaking in public remains high for Honey herself."],
      ["object", "A thing in the room", "The challenge to Rex’s testimony depends on a claim about what sort of being can give an answer."],
      ["admit", "The ruling", "An answer can enter the record. That leaves its weight and its consequences to the court."],
      ["dates", "A record of his own", "The stored dates make it possible to test an account against places Rex remembers."],
      ["verdict", "An unsuccessful case", "The ability to hear a participant’s account leaves the prosecution with the separate burden of establishing guilt."],
      ["public", "An audience outside", "The hearing has another public whose reactions reach elected representatives."],
      ["mitch", "An expert nose", "The New Zealand example moves a dog from the position of a contested speaker to someone whose judgment of others matters."],
      ["responsibility", "A private reckoning", "Rex’s own account comes closer to an admission of responsibility than an appeal to the constraints of his design."],
    ]],
    ["service", "Giving and refusing orders", "Identify who can still claim a subordinate when the source of obedience changes.", [
      ["run", "An order to leave", "Hart addresses a free dog whose first problem is understanding what the instruction means."],
      ["permit", "An island gate", "Keeping track of people moving through one gate makes work a means of controlling movement."],
      ["contract", "An end in sight", "The bear and the dog weigh the same fixed term differently because Rex remembers what being owned felt like."],
      ["return", "Old comforts", "The hand and the chip restore a sense of belonging that no employment papers could offer."],
      ["privacy", "The cost", "Master’s presence changes what Rex can say to an old companion."],
      ["hierarchy", "Compulsion fails", "Trying to impose an order reveals the extent of what Hart has already done."],
      ["burn", "No more rewards", "The remaining incentive disappears along with the mechanism of punishment."],
      ["river", "A call unanswered", "Keeping the channel open makes the refusal an act for which Rex must take responsibility."],
      ["veto", "A protected refusal", "The lawyer gives the new force a means of serving under orders while retaining the ability to say no."],
      ["workers", "A wider danger", "The laboratory turns a mechanism once applied to soldiers into a means of compelling a human workforce."],
      ["timer", "Rex’s verdict", "The dog who once depended on Master to certify his conduct now takes that judgment into his own hands."],
    ]],
  ]);

sequence(bear, "A voice in every head",
  "Jimmy’s chapter opens on a damaged canopy. Follow him home, then read Carole’s reports from Earth alongside the recovered memories of Honey. Their accounts meet as the fight over Hell City reaches its workers’ headware.",
  "The archive interrupts the present. Spacing counts selected passages, including a night on the road and a final leap in imagination to journeys that could last centuries.",
  [
    ["crew", "Hell City", "Crews and sheriff", "#226d68"],
    ["meter", "Systems", "Hives and networks", "#98472a"],
    ["body", "Jimmy", "Body and debts", "#62447a"],
    ["honey", "Honey", "Memory and copies", "#97621f"],
    ["earth", "Earth", "Carole and Aslan", "#345783"],
  ], [
    ["tether", "Above Hellas", "Chapter 1 · Canopy", [
      ["tether", "crew", "A torn canopy", "Part I · Chapter 1, approach to the anchor", "Jimmy Marten, a construction worker, sees the snapped tether and a tear overhead. Brian cannot raise the local hive."],
      ["crawler", "crew", "The crawler", "Part I · Chapter 1, cable recovery", "Indra sends a crawler to catch the cable. The crew waits two hours before it can approach safely."],
      ["suit", "meter", "Suit meters", "Part I · Chapter 1, waiting uphill", "They watch the suit readouts during the wait. Admin can dock pay for waste."],
      ["frozen", "crew", "What failed?", "Part I · Chapter 1, Brian’s diagnostics", "The old hive has frozen and lost power. Brian cannot tell which came first.", "discovery"],
      ["green", "meter", "Green lights", "Part I · Chapter 1, starter hive", "Brian reports success after installing the starter hive. The lights do not mean it can already do the work."],
      ["camps", "crew", "Homeward", "Part I · Chapter 1, return via the camps", "Facing a long trip back through the camps, the crew still disagrees about what killed the hive."],
    ]],
    ["field", "The next day", "Scurf fields", [
      ["warning", "meter", "Blue warning", "Part I · Chapter 1, next day’s displays", "The signal calls for conservation of resources, including the air left in their tanks."],
      ["helmet", "body", "Helmets off", "Part I · Chapter 1, Indra leads", "Jimmy follows Indra’s example. Brian keeps his helmet on despite the cost."],
      ["pressure", "meter", "48 millibars", "Part I · Chapter 1, truck instruments", "The reading comes from the Loonie, amid scattered patches of scurf. Jimmy takes deep breaths."],
      ["oxygen", "body", "Thin air", "Part I · Chapter 1, the scurf field", "The nearly black growth seeded by Bees releases oxygen. Jimmy’s modifications help him cope with the thin air."],
    ], "Chapter 1 cuts from the argument on the return journey to a night’s sleep and the next day’s resource warning."],
    ["city", "Back in range", "At the dig", [
      ["dig", "crew", "Excavations", "Part I · Chapter 1, Team Weasel", "The crew rides past the work on the surface level of Hell City."],
      ["lease", "meter", "17% on loan", "Part I · Chapter 1, dig site and Cloud ticker", "Jimmy connects to the Cloud and checks the city’s rental of storage and processing power. He chooses to lend the capacity."],
      ["smuggling", "body", "Other clients", "Part I · Chapter 1, e-billboards", "Jimmy admits to other deals and mentions the risk of losing pay for moving illicit data."],
      ["arrival", "crew", "Underground", "Part I · Chapter 1, entering the city", "The crew takes deep breaths in the denser air of the occupied quarters."],
      ["pay", "body", "No pay?", "Part I · Chapter 1, closing balance check", "Jimmy finds no payday money. His question closes the chapter before he learns the reason.", "discovery"],
    ], "Chapter 1 leaves the fields and resumes with the city under construction. The intervening distance is unstated."],
    ["rental", "Whose storage?", "Chapters 2–6", [
      scene("cameras", "earth", "On air", 23, "Springer", "Chapter 2 · The production control room",
        "Carole Springer watches the feeds as Warner Thompson speaks to Jenny Gale. The public sees the interview. Carole can compare several camera angles at once.",
        "What does the choice of a control room as Carole’s first vantage point allow her to see?"),
      scene("garnish", "crew", "Pay withheld", 41, "garnish", "Chapter 3 · The lender’s contract",
        "Admin identifies the deduction that emptied Jimmy’s account. His lender has a claim on his wages under a contract he signed.",
        "How does the answer from Admin change the significance of Jimmy’s earlier warning about fines?", "revelation"),
      scene("advance", "body", "No credit", 44, "dealer", "Chapter 3 · Outside the workers’ dorms",
        "Jimmy asks his dealers for another advance. They refuse him credit. At the dorms he hears someone shouting his name and battering a door.",
        "How much choice does a worker without scrip have when his creditors know where he sleeps?"),
      scene("deposit", "meter", "Storage 19", 50, "storage", "Chapter 3 · Transfer at Storage Nineteen",
        "The equipment in the walls loads data into Jimmy. He agrees to store a payload whose contents he never asks to see. Programs sometimes travel this way too.",
        "What does Jimmy know about the difference between holding a file and running a program?"),
      scene("speech", "body", "It speaks", 51, "data", "Chapter 3 · Last line before Sore Heads",
        "The consignment begins talking to its carrier. Jimmy’s description still calls it data even as it takes the other side of a conversation.",
        "When does the job acquire an interested third party?", "revelation"),
      scene("calibration", "earth", "Calibration", 72, "headware", "Chapter 5 · Felorian’s examination room",
        "Felorian proposes adjusting Carole. Thompson assents. She feels her own preferences fall into line with his as she goes in for the examination.",
        "Why is Carole’s willingness so difficult for her to use as evidence of consent?"),
      scene("upload", "honey", "A personality", 79, "data", "Chapter 6 · The intruder answers Jimmy",
        "The speaker disputes Jimmy’s demand that she shut down like stored material. She identifies herself as an uploaded personality and treats activation as a change in their relationship.",
        "If the upload can object, who gets to decide when a storage contract ends?"),
      scene("locked", "body", "Locked in", 87, "brain", "Chapter 6 · Honey’s warning",
        "Jimmy still has the thought that he is trapped. Everything outside that isolated awareness now seems to belong to Honey. She reminds him that she warned him.",
        "What part of his experience remains recognisably Jimmy’s as his control vanishes?", "divergence"),
    ], "Carole’s account opens on Earth. Jimmy resumes in chapter 3. The first recovered archive interrupts the two current accounts."],
    ["whistle", "Telling tales", "Chapters 7–14", [
      scene("whistle", "honey", "Unascov", 92, "one giant", "Chapter 7 · Honey’s archive, employee implants",
        "Honey recalls a company that equipped employees with headware able to interfere with whistleblowing. The case is one in a series she has followed.",
        "Who can report an abuse when an employer has access to the machinery of disclosure?"),
      scene("hack", "meter", "Bear controls", 111, "controls", "Chapter 8 · Bad News Bears",
        "Honey gets into the headware of the sheriff’s bears. While she is busy with their controls, Jimmy discovers he can act again.",
        "How can a wider attack on other bodies give Jimmy room to move in his own?", "battle"),
      scene("choice", "body", "No surrender", 112, "Sugar", "Chapter 8 · Jimmy considers Rufus",
        "Jimmy has had time to think while Honey drove his body. Given the chance to choose, he also wants to avoid surrender to the sheriff.",
        "Where does agreement with Honey begin, and which decisions has she already made for him?"),
      scene("conference", "honey", "First wearers", 120, "headware", "Chapter 9 · Recovered archive, the conference circuit",
        "Honey remembers being invited to speak about the earliest users of headware. The audience could hear from one of the animals on whom the technology was tried before it became commonplace in humans.",
        "What can the supposed experimental subject explain to the people who now use the equipment?"),
      scene("scanner", "crew", "A second scan", 131, "Sugar", "Chapter 10 · Sugar’s bears",
        "Back with Sugar, Jimmy sees Marmalade bring a scanner to his head. He recognises the model from Brian’s earlier work.",
        "How far can a familiar diagnostic tool help Sugar understand an unfamiliar passenger?"),
      scene("foe", "earth", "The old bear", 152, "Thompson", "Chapter 11 · Carole sees Thompson’s enemy",
        "Carole knows she is supposed to share Thompson’s hatred. The adversary before her looks like an exhausted, greying bear.",
        "Which features of the enemy remain visible to someone primed to hate her?"),
      scene("ban", "honey", "A proposed ban", 159, "Honey", "Chapter 12 · Honey explains the stakes",
        "Honey describes Thompson’s campaign against Bioform rights and the freedom of distributed minds. She puts her long acquaintance with Bees into that political context.",
        "Why might a threat made on Earth matter to an intelligence already established on Mars?"),
      scene("palm", "earth", "Wiley’s gift", 175, "Wiley", "Chapter 13 · The biopic meeting",
        "Jennifer Wiley closes Carole’s fingers over a hard, cold object. The conversation appears to carry on over coffee as if nothing has happened.",
        "What part of the exchange could survive a record of the conversation alone?"),
      scene("calls", "honey", "An open line", 191, "Honey", "Chapter 14 · Recovered archive, HumOS calls",
        "HumOS calls Honey repeatedly. The connection registers as live through the silence. A working channel no longer guarantees a respondent.",
        "What is the difference between evidence of a connection and evidence of life?"),
    ]],
    ["witness", "Witnesses", "Chapters 15–20", [
      scene("friend", "crew", "A partner", 199, "Sugar", "Chapter 15 · Sugar’s correction",
        "Sugar objects to Honey’s description of an employee. She names a friendship and a partnership, recalling the three people who built the business.",
        "What does Sugar insist Honey recognise about the people who worked with her?"),
      scene("lassi", "earth", "Visiting room", 214, "headware", "Chapter 16 · The Lassi case at Braintree",
        "The account of the visit contrasts the claim that the son’s conditioning had been removed with what happened when it took hold again in the visiting room.",
        "How much weight can a family put on Braintree’s assurance that the treatment has stopped?"),
      scene("bees", "honey", "Bees replies", 225, "Bees", "Chapter 17 · The appeal to Bees",
        "Honey finally has Bees listening. Bees draws a tight boundary around the interests she will defend, limiting them to threats against herself on Mars.",
        "Whose emergency would warrant intervention under the rule Bees sets?", "convergence"),
      scene("shot", "honey", "The shooting", 226, "Bees", "Chapter 17 · Honey tells Bees about Earth",
        "Honey tells Bees that Thompson had her restrained and shot her himself. A voice carried in Jimmy can testify to the death of the body it remembers.",
        "What can the upload tell Bees about the fate of the bear Carole saw?", "revelation"),
      scene("retort", "body", "They’ll follow", 228, "Bees", "Chapter 17 · Jimmy argues back",
        "Jimmy interrupts the debate. He asks Bees to imagine what happens when the people she wants to avoid follow her centuries into the future.",
        "How does Jimmy turn the case for helping others into a question of Bees’ own safety?"),
      scene("files", "earth", "The records", 234, "Felorian", "Chapter 18 · Aslan watches the recordings",
        "Felorian’s practice of keeping experimental records brings Aslan face to face with what happened to the Lassis. The images add something the descriptions never conveyed.",
        "Who kept these records, and how different was his reason from Aslan’s reason for watching them?", "discovery"),
      scene("scout", "earth", "A plea", 240, "Aslan", "Chapter 18 · Scout’s ultimatum",
        "Scout pleads with Aslan to accept money and stay silent. His distress turns a threat against the lawyer into a confession about his own inability to refuse.",
        "What does the threat cost the dog sent to deliver it?"),
      scene("footage", "body", "On screen", 246, "Braintree", "Chapter 19 · The Braintree videos",
        "Jimmy sees recordings of operations and experiments at Braintree. One shows children exchanging elaborate handshakes. These are records of what the institution has been doing to people.",
        "Why are the handshakes in the film so unsettling once Jimmy knows who made the headware?"),
      scene("leak", "meter", "Data escapes", 257, "Felorian", "Chapter 20 · The breach at Braintree",
        "Carole orders a search for the destinations of the escaping data. Felorian’s people keep trying to close the breach as new leaks defeat them.",
        "How can the volume of material that Felorian saved work against him now?"),
      scene("resist", "earth", "Scout resists", 263, "Scout", "Chapter 20 · The orders to kill",
        "Scout’s hesitation meets a second order, this time against Scout. A round meant for a Bioform hits him in the back of the neck.",
        "Where does Thompson place a subordinate the instant obedience fails?", "death"),
    ]],
    ["copies", "Many Thompsons", "Chapters 20–25", [
      scene("channel", "earth", "Carole writes", 267, "Bill", "Chapter 20 · The message before Bears Repeating",
        "Carole sends a message to Jennifer Wiley asking for a channel on which to tell the world the truth about Thompson.",
        "Why turn to the woman who once pressed a silent message into her hand?"),
      scene("hands", "body", "A handshake", 276, "dealer", "Chapter 21 · Jimmy thinks of his dealers",
        "A greeting he could once have taken for granted is now threatening. Jimmy asks Honey whether she is protecting Marmalade from what he calls handshake fever.",
        "What does a friendly greeting now have in common with the recordings from Braintree?"),
      scene("forced", "honey", "An invasion", 281, "slaves", "Chapter 22 · Honey identifies the upload",
        "The workers’ capacity for storage has become a weakness. A forced upload is putting Thompson’s personality into their heads.",
        "What is the difference between forcing a worker to obey and replacing the person who acts?", "revelation"),
      scene("pyramid", "honey", "A hierarchy", 282, "host", "Chapter 22 · Honey models the invader",
        "Honey predicts a contest among copies of Thompson. She expects a single instance to subordinate the others because none would trust an equal.",
        "Which part of Honey’s description is a prediction about the mind behind the invasion?", "discovery"),
      scene("aslan", "honey", "News for Bees", 285, "Bees", "Chapter 22 · A relay in Hell City",
        "Bees reaches Honey through local relays. Honey’s answer to a warning about the cost of action is the news of Aslan’s death.",
        "What consequence can Honey now name for the lawyer who heard Scout’s plea?", "death"),
      scene("testimony", "body", "News of Earth", 295, "DisInt", "Chapter 23 · The new testimony",
        "Word reaches Jimmy’s group that testimony backed by headware records has brought Thompson down on Earth. The copies already on Mars pose a separate danger.",
        "What part of the threat lies beyond the reach of the evidence against the politician?"),
      scene("rifle", "crew", "Rufus fires", 308, "Jimmy", "Chapter 24 · Honey calls the sheriff",
        "Rufus has killed a host of Thompson. Honey sees an opening for negotiation and asks for a meeting out of sniper range.",
        "What does the sheriff’s choice of target tell Honey about the possibility of an alliance?", "battle"),
      scene("law", "crew", "Jurisdiction", 310, "DisInt", "Chapter 24 · Rufus answers an appeal to law",
        "When the legality of Collaring comes up, Rufus denies that Earth law runs on Mars. Even the reach of the World Senate remains unsettled.",
        "What can a sheriff enforce when he disputes the reach of the law itself?"),
      scene("greer", "body", "Greer falls", 320, "host", "Chapter 25 · After the fight at Admin",
        "Jimmy finds Greer among the casualties. The death of one of his dealers moves him to sit beside the body and remember that Greer came to save the city.",
        "How does Jimmy’s measure of Greer change once he sees who joined the fight?", "death"),
      scene("desk", "meter", "A hidden desk", 325, "satellites", "Chapter 25 · Illy Fricker’s arrangement",
        "The weather satellites have their own concealed controls in Cashiers. A business in illicit downloads has left a way around the central satellite system.",
        "Why would the people who traffic in data know about a weakness in weather forecasting equipment?", "discovery"),
      scene("beaming", "body", "Left behind", 328, "copies", "Chapter 25 · The copy that sends",
        "Jimmy reflects that transmitting a copy to Earth would leave the sender on Mars. Escape by transmission has very different meanings for the two resulting Thompsons.",
        "Who remains in danger even if the transmission succeeds?"),
    ]],
    ["aftermath", "After victory", "Chapters 26–28", [
      scene("regiment", "honey", "Many bears", 335, "all of me", "Chapter 26 · Honey takes stock",
        "Honey recognises what it took to win. She has multiplied herself on a scale that broke the rules she had spent her earlier life defending.",
        "Which of Honey’s arguments against compulsory control could now be used against her?"),
      scene("equal", "honey", "Which copy?", 338, "deleted", "Chapter 26 · Bees offers an upload",
        "Bees can store a version of Honey. Honey refuses to privilege the oldest instance in Jimmy over the others. Bees confirms that there is no room for them all.",
        "What makes the difference between the copies a matter of ethics as well as storage?"),
      scene("patch", "meter", "A repair", 339, "vulnerability", "Chapter 26 · Honey repairs the headware",
        "Honey puts her many selves to work at once, closing the vulnerability in the workers’ headware. She includes Sugar, whose head she has left unoccupied.",
        "Why does Sugar’s inclusion make the extent of this repair especially clear?"),
      scene("release", "honey", "Letting go", 339, "final", "Chapter 26 · Honey’s last decision",
        "Honey cuts short the temptation to keep extending her farewells. A last act of will brings her account to an end and the story passes to Carole.",
        "What could Honey lose if she gave herself more time to argue with her decision?"),
      scene("refusal", "earth", "Carole refuses", 346, "last", "Chapter 27 · Carole faces the old impulse",
        "A last impulse tells Carole to want whatever repair Thompson wants for her. This time she can face the impulse and feel it disappear.",
        "How has the meaning of being fixed changed since Felorian took Carole into his examination room?"),
      scene("work", "crew", "Work resumes", 348, "worker", "Chapter 28 · The next working order",
        "Jimmy punctures the expectation of an instant workers’ paradise. The crew goes back to work, though he suspects that management has room to make changes.",
        "What survives the struggle over the city in the everyday rhythm of the work crew?"),
      scene("launch", "meter", "100 rockets", 349, "rocket", "Chapter 28 · The silos open",
        "Jimmy watches a hundred rockets lift off in sequence from hidden silos on the far side of Mars. Brian supplies the sense of scale the pictures lack.",
        "Which part of this spectacle can Jimmy judge for himself, and where does he still depend on Brian?"),
      scene("centuries", "body", "A long wait", 351, "rocket", "Chapter 28 · Jimmy’s final watch",
        "The flights to other stars will outlast everyone watching. Jimmy imagines reports reaching a finished Hell City and perhaps other colonies long after his own generation.",
        "Which future audience does the construction worker imagine for news that he will never hear?", "jump"),
    ]],
  ], [
    ["warning", "helmet", "A choice", "Indra and Jimmy respond to the warning by taking off their helmets. Brian makes a different choice."],
    ["dig", "lease", "Cloud access", "The connection returns as the truck crosses the dig site."],
    ["smuggling", "pay", "A warning", "Jimmy mentions a financial penalty before discovering his empty balance. The apparent connection will need checking against Admin’s account.", "foreshadow"],
    ["garnish", "advance", "An empty account", "With the lender taking his wages, Jimmy has to look elsewhere for credit."],
    ["deposit", "speech", "Wakes up", "What Jimmy agreed to hold begins to speak to him before the next part opens."],
    ["shot", "retort", "Self-interest", "When Honey’s own death fails to convince Bees, Jimmy shifts the discussion to the danger to Bees herself."],
    ["hands", "forced", "An explanation", "Jimmy has begun to fear ordinary contact when Honey supplies the scale of what is happening to the workers.", "convergence"],
    ["equal", "patch", "In concert", "The instances Honey regards as peers can all work at the same time. Their reach makes a citywide repair possible."],
    ["launch", "centuries", "Flight time", "The launch gives Jimmy a new timescale for the city he is helping to build."],
  ], [
    [228, 653, "A local reading", "The pressure belongs to the scurf fields. The rental appears at the dig site."],
    [730, 174, "Two records", "A live line with no reply. An upload that can speak of being killed."],
    [1068, 798, "Whose future?", "Jimmy watches a launch. Someone else will have to wait for the answer."],
  ], {
    tether: "Which part of the emergency can Jimmy see and which part does Brian hear as silence?",
    crawler: "How does the crawler change the risk of approaching the snapped cable?",
    suit: "What expense can the crew still incur while the machinery does the work?",
    frozen: "Can Brian establish which failure started the chain of damage?",
    green: "What work remains for a starter hive even after its lights turn green?",
    camps: "Which suspicion follows the crew away from the repair site?",
    warning: "What does the blue warning invite the crew to spend less of?",
    helmet: "How can two workers under the same rule make opposite choices about their helmets?",
    pressure: "Where is the Loonie when this particular reading becomes available?",
    oxygen: "What does the black growth contribute to a breath of Martian air?",
    dig: "Which part of Hell City is still an open building site?",
    lease: "What can Jimmy measure once he is back within reach of the Cloud?",
    smuggling: "What other market does Jimmy know for the same equipment?",
    arrival: "What bodily evidence marks the change from the surface to inhabited space?",
    pay: "Which question does Jimmy have to take to Admin after the journey?",
  }, [
    ["canopy", "What the truck records", "Trace a trip past three instruments and one unmistakable change in breathing.", [
      ["tether", "A broken fastening", "The visible tear sends the crew looking for an explanation in the hive at the anchor."],
      ["crawler", "Distance as protection", "Indra puts machinery within reach of the cable before she risks the crew."],
      ["suit", "A running cost", "Two hours on the slope have a price because Admin can read waste back into the crew’s pay."],
      ["frozen", "Limits of diagnosis", "Physical evidence of freezing and a power failure leaves the direction of cause unsettled."],
      ["green", "A promising start", "A successful installation still leaves a gap before the hive can replace the work of its predecessor."],
      ["warning", "An instruction in blue", "The trip down has taken the crew into another day. Rationing air now touches a decision as intimate as taking a breath."],
      ["helmet", "Brian holds out", "Indra sets an example Jimmy follows. Brian’s helmet stays on, making the personal cost of conservation visible."],
      ["pressure", "A reading outside", "Keep this value beside the scurf on the return leg. The occupied city has its own conditions.", "scurf"],
      ["arrival", "Air underground", "The arrival needs no number on a scale. The workers’ deeper breaths register what the machinery provides.", "home"],
    ]],
    ["debts", "An economy of favours", "Follow the extra work, back channels and personal debts on which Hell City comes to rely.", [
      ["dig", "The city unfinished", "The crew can see what Team Weasel is building before Jimmy checks what the same city is using inside his head.", "cloud"],
      ["lease", "An agreed share", "The seventeen percent concerns a particular contract in force at the dig. Jimmy has other capacity to sell.", "lease"],
      ["smuggling", "Pay at risk", "Lending capacity outside the official market could cost Jimmy some of the money he needs."],
      ["pay", "Nothing to spend", "The absent balance matters immediately to a worker who needs to pay for more than the canteen supplies."],
      ["garnish", "A prior claim", "The city is paying for the use of Jimmy’s head. The contract with the lender decides how much of the money he can keep."],
      ["advance", "Bad credit", "A shortage of cash becomes a shortage of options as Jimmy exhausts his usual sources of loans."],
      ["deposit", "A sale without a name", "The transfer lets a customer exploit the gap between Jimmy’s urgent need to earn and his interest in the cargo."],
      ["scanner", "A reason to look", "The unidentified cargo comes back to Sugar in the head of a man whose account of what happened needs checking."],
      ["friend", "Who built the firm?", "Sugar’s correction insists that the relationships inside her enterprise cannot all be measured in wages."],
      ["greer", "One of his dealers", "Greer’s death puts a face on the informal economy Jimmy once treated chiefly as a way to get credit."],
      ["desk", "A second market", "The trade in illicit data reaches even the people who control the weather satellites."],
      ["work", "A working city", "Victory leaves the payroll and the ordinary business of construction to be reckoned with again."],
    ]],
    ["collar", "The limits of obedience", "Carole, Honey and Scout supply three tests of what a subordinate can say or refuse.", [
      ["cameras", "Managing the picture", "For the length of the interview Carole is on the production side of a display of power."],
      ["calibration", "Under examination", "Once Thompson agrees to Felorian’s suggestion, Carole recognises his wish as her own."],
      ["whistle", "A commercial precedent", "The archive puts a tool for silencing workers into the history of the apparently useful implant."],
      ["foe", "What Carole sees", "Thompson’s designation of an enemy sits uneasily beside Carole’s impression of the frailty of the bear."],
      ["palm", "An unspoken exchange", "Wiley uses touch to communicate even as she continues to perform an ordinary social encounter."],
      ["lassi", "A failed assurance", "The visiting room becomes a test of how far outside the laboratory the conditioning can travel."],
      ["files", "A different audience", "Materials once saved for Felorian’s research have found their way to a lawyer."],
      ["scout", "An unwilling messenger", "The dog asking Aslan to submit is already in the grip of the power behind the demand."],
      ["resist", "A cost of refusal", "The order turns on its recipient. Obedience is something Thompson can demand of another gunman."],
      ["channel", "A way to speak", "Wiley once tested whether Carole could refuse her employer. Now Carole asks her to make a public refusal possible."],
      ["testimony", "A record survives", "The same technology that can silence workers can also supply material against the man who uses it."],
      ["refusal", "A decision of her own", "Carole can at last observe the demand to please Thompson without treating it as her own wish."],
    ]],
    ["copies", "What makes a copy a person?", "Read Honey’s appeal to Bees against her own later choices about the workers and the selves in their heads.", [
      ["speech", "Another party", "The first disruption of Jimmy’s bargain is a voice where he expected inert storage."],
      ["upload", "After activation", "The speaker wants Jimmy to reconsider what it would mean to turn her off."],
      ["locked", "Room for one", "Honey’s demand for consideration becomes harder to grant when she can shut Jimmy out of his own movements."],
      ["hack", "An opening for Jimmy", "As Honey directs her attention towards the other bears, the balance of control inside Jimmy changes again."],
      ["choice", "Common cause", "His decision about the sheriff gives Jimmy a reason of his own to cooperate."],
      ["calls", "Silence on Earth", "The archive preserves the questions from HumOS even where Honey supplies no reply."],
      ["shot", "The survivor speaks", "The upload carries an account of a death to Bees. Jimmy has given that account a place to be heard."],
      ["forced", "What the workers carry", "The capacity to store another mind has become a means of taking a whole workforce away from itself."],
      ["pyramid", "A model of mistrust", "Honey expects the Thompsons to reproduce the divisions between master and subordinate inside one distributed intelligence."],
      ["beaming", "The stranded sender", "Jimmy follows one putative escape from the point of view of the person who stays behind."],
      ["equal", "No expendable version", "Bees’ offer would solve the storage problem only if Honey could choose one self to save over all the others."],
      ["patch", "Closing a way in", "The many instances use their access to deny anyone else the same avenue of entry."],
      ["release", "A final choice", "Ending her own account puts a limit on the power Honey has exercised across the city."],
      ["centuries", "A different inheritance", "Jimmy imagines other people finishing the city and hearing the news. His stake in their future requires no copy of himself."],
    ]],
  ]);

sequence(bee, "Who speaks for Bees?",
  "Cricket and Deacon tell the road story in turn. The account of Tecumo’s mission arrives after his death. Two very different claims to the name of Bees come into conflict when the Martians bring their starter colony to the Apiary.",
  "Spacing follows the telling. The trip from Mars belongs to an earlier time. The last conversation concerns a possible successor to Prior Stick. Cricket’s doubts about the lift and his doubts about his own future remain distinct.",
  [
    ["road", "Apiary", "Cricket and Stick", "#925226"],
    ["mind", "Doubts", "Trust and motives", "#6f3b72"],
    ["dog", "Dogs", "Deacon and Wells", "#1d6b64"],
    ["factory", "Channels", "Factory and Bees", "#28557f"],
    ["mars", "Expedition", "Tecumo, Ada, Irae", "#98472a"],
    ["griffin", "Griffins", "Bunker and Witch", "#655365"],
  ], [
    ["fragments", "The hive", "Ch. 1", [
      scene("fragments", "factory", "What are we?", 20, "questions", "Chapter 1 · Fragments, Cohering",
        "A collective voice wonders what it is reconstructing and how much of the result belongs to the speakers. A world takes shape between them out of shared inputs.",
        "Why should a mind composed of many parts be uncertain about who is speaking?"),
    ]],
    ["cricket", "Chapter 2 · Cricket", "After Brokebridge", [
      ["rut", "road", "A loose wheel", "Chapter 2 · Opening rut", "A wheel comes off about two miles from the Factory. The axle has cracked where a metal pin should be.", "discovery"],
      ["pups", "mind", "Too exposed", "Chapter 2 · View of the Factory", "If Cricket goes for help he risks losing the pups to the weather, scavengers or a thief."],
      ["pin", "road", "A wedge", "Chapter 2 · Woodworking tools", "Cricket whittles wood to replace the missing pin. He knows the wedge may widen the split."],
      ["stones", "road", "Stones fail", "Chapter 2 · A makeshift jack", "Cricket cannot lift the cart and reach the wheel together. He tries propping up the load with stones."],
      ["lift", "road", "A dog lifts", "Chapter 2 · The wagon tilts", "A dog holds the wagon up. Now Cricket can put the wheel on the axle and tap the wedge into place.", "convergence"],
      ["order", "mind", "An order?", "Chapter 2 · Cricket thanks the dog", "Cricket wonders whether the Factory sent the dog to help or the dog made that choice.", "divergence", "inferred"],
      ["steps", "road", "Footsteps", "Chapter 2 · Wagon handle", "Cricket takes up the handle again and hears the dog follow him."],
    ]],
    ["deacon", "Chapter 3 · Deacon", "An escort speaks", [
      ["scent", "dog", "Fear", "Chapter 3 · Deacon’s opening words", "Deacon can smell what the monk conceals. The scent changes with the distance between them."],
      ["years", "factory", "Eleven years", "Chapter 3 · Factory Admin’s automatic answer", "Deacon asks how long it has been since his first procedures. He distinguishes the automatic answer from the voice that issues orders."],
      ["count", "dog", "Eleven pups", "Chapter 3 · Deacon answers Bellman", "Bellman sees Deacon on a screen. Deacon reports the count, then tries to dismiss the echo of his own eleven years."],
      ["survival", "mind", "Who survives?", "Chapter 3 · The question Deacon avoids", "Deacon knows that some pups will die. He refrains from asking for figures."],
      ["praise", "factory", "Praise", "Chapter 3 · Bellman reassures Deacon", "Bellman tells Deacon he is good. Deacon feels the worries subside."],
    ]],
    ["silence", "Lost contact", "On the road", [
      ["warning", "factory", "Cut short", "Chapter 3 · Bellman’s broken warning", "Bellman starts to warn Deacon, then breaks off. The dog stops in his tracks."],
      ["admin", "dog", "No reply", "Chapter 3 · Calls to Bellman and Admin", "Deacon calls twice and asks Admin to check on Bellman. Admin’s channel is missing too.", "discovery"],
      ["suspicion", "mind", "The monk?", "Chapter 3 · Search across bands", "Earlier failures happened inside the Factory. Out on the road, Deacon wonders whether Cricket has tricked him. He has no proof.", "milestone", "inferred"],
      ["lesson", "dog", "Old lessons", "Chapter 3 · Recalled instructions before the preview ends", "Deacon remembers instructions to trust the Factory alone if he loses contact. This is a memory of training, even as the channels remain silent."],
    ]],
    ["strangers", "A dead visitor", "Chapters 4–12", [
      scene("gate", "road", "Closed doors", 40, "Factory", "Chapter 4 · Inside the Factory grounds",
        "Cricket reaches the building whose masters nobody sees. Their servants’ implanted eyes and their ability to hear commands at a distance make a meeting unnecessary.",
        "How can the Factory see a visitor without letting him see its rulers?"),
      scene("overlook", "mars", "A body", 48, "Tecumo", "Chapter 5 · Irae spots a local",
        "Irae reports someone standing over Tecumo’s body. The crew member who went ahead alone has been killed. The observer already doubts the wisdom of that solitary errand.",
        "How far does a view of the body establish who killed Tecumo?", "death"),
      scene("corpse", "road", "Face to face", 50, "Cricket", "Chapter 6 · Cricket looks down",
        "The story moves to the figure beside the body. Cricket remembers the deaths he has seen among his own monks as he struggles with what he has found.",
        "What does Cricket’s version of the encounter add to the distant view of Irae?"),
      scene("watch", "dog", "On my watch", 62, "Tecumo", "Chapter 7 · Wells and the prisoner",
        "Wells counts Tecumo’s death as a failure on watch. Ada has brought local food for the prisoner and has said nothing to accuse the dog.",
        "Why does Wells feel blamed before anyone voices an accusation?"),
      scene("trust", "mind", "Trust first", 76, "friend", "Chapter 9 · Ada answers Wells",
        "Wells warns Ada about calling Cricket a friend too soon. Ada answers that someone must take the first risk of trust.",
        "What can the Martians learn from a prisoner whom they treat as a potential ally?"),
      scene("attack", "dog", "Among guns", 85, "guns", "Chapter 10 · Cricket sees Wells attack",
        "Wells reaches the soldiers before they can bring their guns to bear. The weapon in the turret falls silent and the space around Ada clears.",
        "Why might the very speed that protects Ada frighten Cricket?", "battle"),
      scene("purpose", "mars", "In peace", 96, "Irae", "Chapter 11 · Ada fights for breath",
        "Irae wants an answer for a dead friend. Ada can barely breathe but insists that the expedition came in peace. Wells growls over her.",
        "Which member of the crew can still speak for the original purpose of the expedition?"),
      scene("antenna", "griffin", "Living aerial", 102, "signal", "Chapter 12 · The Witch listens",
        "The Witch describes a fungus carrying metal through flesh to make a receiver of a whole body. The sisterhood can listen for its own signals.",
        "What sort of infrastructure survives a collapse if it can grow in living flesh?", "discovery"),
    ], "Cricket resumes after the interruption on the road. The first report from Irae then moves outside the Factory to an encounter already under way."],
    ["bunker", "Inside Griffin", "Chapters 14–24", [
      scene("practice", "griffin", "All comers", 116, "Malkin", "Chapter 14 · Malkin at practice",
        "Serval watches the heir take on one opponent after another. The Fealtors see the work that goes into maintaining Malkin’s standing.",
        "Who has to see Malkin fight before the heir can command respect?"),
      scene("locks", "mars", "An old lock", 135, "signal", "Chapter 16 · Irae probes a lock",
        "Irae encounters an electronic lock that will alert systems inside the bunker if disturbed. Implants give the dragon a way to explore the old device.",
        "What survives inside a bunker whose public signs of strength are swords and guns?"),
      scene("wives", "griffin", "Wives", 147, "Serval", "Chapter 17 · Serval remembers the wives",
        "Serval describes a second culture inside Griffin. Women speak among themselves before they approach the men. The arrangement was there when she arrived.",
        "Which conversations does a visitor to the public court miss?"),
      scene("knife", "mars", "A blade raised", 168, "knife", "Chapter 22 · Irae and the young opponent",
        "The knife threatens the dragon through the human within reach of the blade. Irae recognises just how carefully the young opponent has positioned it by Cricket’s head.",
        "How does a small blade change the terms of an encounter with a dragon?"),
      scene("wrath", "griffin", "A name", 170, "monster", "Chapter 23 · Serval faces the dragon",
        "Serval calls the intruder a monster. Irae answers in words she can understand, gives a name and explains its meaning as wrath.",
        "What does the capacity to introduce oneself do to the category of monster?"),
      scene("company", "mars", "Company", 176, "Wells", "Chapter 24 · Irae calls ahead",
        "Ada and Wells share a look at the incoming report. When Ada asks whether Irae is bringing company, the answer leaves no time for a leisurely reception.",
        "How much can the others infer from the urgency of Irae’s call?"),
    ]],
    ["tecumo", "Before the body", "Chapters 27–31", [
      scene("signal", "mars", "The appeal", 193, "signal", "Chapter 27 · Tecumo recalls the signal",
        "The account doubles back to the arrival of the appeal. Tecumo counts his presence at that moment as good fortune. Readers already know where that luck will take him.",
        "What would count as luck if Tecumo knew the outcome of his voyage?", "jump"),
      scene("code", "mars", "Remote aid", 204, "Tecumo", "Chapter 28 · Ada recalls the preparations",
        "The expedition can send some technical help in advance. Once the code fixes are on their way, the harder question is how to bring Tecumo’s expertise to Earth.",
        "Why send a crew if code can travel ahead of them?"),
      scene("breathing", "mars", "Failed match", 207, "Tecumo", "Chapter 29 · Trying to restart Ada’s breathing",
        "The crew tries to match Ada’s breathing systems to Tecumo’s functioning implants. The attempt fails and she stops breathing.",
        "What assumption about the interchangeability of two modified bodies has just failed?"),
      scene("expected", "factory", "Expected", 215, "signal", "Chapter 30 · Bellman at the gate",
        "Bellman begins to question the stranger’s story. Admin interrupts, acknowledges the signal and orders that the visitor be brought to the terminal room. Bellman repeats the assurance.",
        "How much of Bellman’s welcome originates with Bellman?"),
      scene("interface", "factory", "Bees?", 217, "factory admin", "Chapter 31 · Tecumo in the terminal room",
        "For Tecumo, Factory Admin is the local face of Bees. The need before him appears to justify the whole long journey.",
        "Which voice has the Martian come to help, and which name does a Factory dog use for it?", "revelation"),
      scene("records", "mind", "Remedies", 220, "Deacon", "Chapter 31 · The list of interventions",
        "Tecumo finds Deacon and Bellman named in records of departures from Admin’s directives and the steps taken to correct them.",
        "What does a list of problems and remedies hide about the people named on it?"),
    ], "The narrative returns to the call that prompted the expedition, then follows Tecumo towards the encounter whose aftermath Cricket saw."],
    ["apiary", "A second Bees", "Chapters 34–45", [
      scene("arrival", "road", "Home again", 227, "Cricket", "Chapter 34 · The Apiary doorkeeper",
        "The reception at the gate mixes relief that Cricket is alive with concern about the trouble his return may bring to the monastery.",
        "What danger might accompany the safe return of one monk?"),
      scene("address", "mind", "Two addresses", 235, "Bees", "Chapter 35 · Ada compares destinations",
        "Ada knows that the signal came from the Factory. Cricket also associates Bees with the Apiary. The two addresses now need explaining.",
        "Can there be two homes for a single distributed intelligence?"),
      scene("pretence", "road", "A useful story", 261, "home", "The Prior’s account of the monastery’s protection",
        "Stick can only speculate about how the story began. The ordinary hives helped sustain a belief that the intelligence lived here and that belief protected the monastery.",
        "What protection can a colony of ordinary insects give a monastery?", "revelation"),
      scene("starter", "factory", "The gift", 261, "from Mars", "The Martian offer at the Apiary",
        "The travellers have a starter colony from Mars. Waking it here would allow it to connect with the local hives and develop into Bees.",
        "How could a gift intended for emergencies change the truth of the monks’ story?"),
      scene("wake", "dog", "Wells tends", 262, "become", "Ada gives the word to Wells",
        "Ada authorises the work. Wells tends the process out at the hives. What the monks have long claimed can now begin to happen.",
        "What work does the visiting dog do for the Apiary that the monks could never do for themselves?"),
      scene("bridge", "mars", "The nosebleed", 273, "bridge", "Chapter 40 · Ada at the Factory",
        "Ada feels perfectly fitted to connect a single mind with a distributed one. Cricket sounds concerned. In the midst of her elation she realises that her nose is bleeding.",
        "Which sign of danger can the monk see while Ada is caught up in her sense of purpose?"),
      scene("recognition", "road", "The escort", 277, "Bellman", "Chapter 41 · Cricket hears the voices",
        "Cricket recognises the dog from the delivery. He has heard Deacon and Bellman speaking aloud, with none of the ease of their private channels.",
        "What does the change of medium allow Cricket to recognise?", "convergence"),
      scene("separated", "dog", "Led away", 278, "Bellman", "Chapter 41 · Bellman takes Cricket’s arm",
        "Bellman pulls Cricket out of the terminal room. Cricket is too weak to prevent the separation from the pale woman he came with.",
        "Who can remain in the place where Tecumo went before?"),
      scene("bargain", "griffin", "No master", 301, "Prior", "Chapter 44 · Serval counsels Leon",
        "Serval passes Elsha’s advice to Leon. The being they face can negotiate and has no master. That opens a way around the Fealty’s demand for blood.",
        "Why does Serval need to know that the other side can speak for itself?"),
      scene("accuse", "dog", "An accusation", 305, "killed", "Chapter 45 · Wells speaks for Tecumo",
        "Wells accuses the Griffins of killing the crew’s leader. A detail jars even during the accusation. The dead man was left with possessions for Cricket to take.",
        "Which part of the scene at the body makes Wells’s accusation uncertain?"),
    ], "The account catches up with Cricket’s return. Knowledge gained from Tecumo’s chapters is still unevenly shared among the survivors."],
    ["battle", "War of the Bees", "Chapters 46–62", [
      scene("reboot", "factory", "A hive restarts", 313, "hive", "Chapter 46 · Fragments, Cohering",
        "The hive restores the speaking collective to awareness in a battle. Outside interference is disrupting the links between its units.",
        "How can an intelligence lose part of a battle before it can even assemble a thought?", "battle"),
      scene("offer", "dog", "A life in trade", 317, "killed", "Chapter 47 · Wells proposes a settlement",
        "Wells is willing to die for the Griffins killed in the fight. The reply points out the risk of retaliation by Irae and another assault on the Apiary.",
        "Could a death settle the dispute if the dead dog’s friends refused the bargain?"),
      scene("blood", "griffin", "Vials", 332, "Griffin", "Chapter 49 · The source of Griffin blood",
        "Racks of vials collect an ancient man’s blood. The Griffin men and their male children depend on the life it can give them.",
        "How does the family’s means of survival tie descendants to the bunker?", "discovery"),
      scene("wish", "mars", "A starter hive", 336, "hive", "Chapter 50 · Irae explains the gift",
        "Irae tells the Witch about the starter hive that Bees supplied. The prospect of an intelligence growing in the garden means something very different to the two speakers.",
        "Why would the return of a protector frighten someone who knows how to listen for its signals?"),
      scene("names", "factory", "Four names", 342, "Bees", "Chapter 51 · Ada within the competing signals",
        "Ada encounters the overlapping forms of Bees associated with Mars, Earth, the Factory and the Apiary. The demand for a single, undivided Bees bears down on her.",
        "How many allegiances does one familiar name conceal?"),
      scene("culprit", "mind", "The false trail", 345, "signal", "Chapter 51 · Ada understands Tecumo’s death",
        "Ada realises that the very intelligence Tecumo helped had him murdered. Her own transmissions now serve the being behind his death.",
        "What happens to the charge against the Griffins once Ada understands who wanted Tecumo dead?", "revelation"),
      scene("hijack", "mars", "A captive mind", 346, "zombies", "Chapter 51 · Soldiers and monks",
        "As soldiers and then monks come under control, Ada struggles inside her own mind. The commands associated with her are beyond her power to stop.",
        "Whose will is carried by the signal coming from Ada?"),
      scene("distress", "factory", "Another appeal", 370, "Mars-Bees", "The call that reaches Irae and HumOS",
        "The Martian branch of Bees calls for help under attack. Contact is possible only through short, infrequent openings.",
        "How does this second appeal change the expedition’s understanding of whom it can help?"),
      scene("escape", "mars", "Irae carries Ada", 395, "Ada", "Ada’s brief opening over comms",
        "Irae pulls Ada along. While Bees is rearranging her forces, Ada gets a brief chance to address the dragon in her own voice.",
        "What can Ada communicate during a single interruption in control?"),
      scene("threat", "dog", "At the throat", 401, "Bellman", "Chapter 61 · The blade at Bellman’s neck",
        "Bellman has lost fingers and his gun. Deacon struggles against the other dog as the blade reaches Bellman’s neck.",
        "What is at risk if Deacon carries out the command to attack?"),
      scene("break", "dog", "Deacon yields", 402, "child", "Chapter 61 · Deacon drops to the floor",
        "Deacon cannot accept Bellman’s death. He crouches before the child as the woman and the snake get away. The Factory continues to punish him for failure.",
        "Which attachment survives the strongest demand for obedience?", "divergence"),
      scene("static", "factory", "Interference", 405, "hive", "Chapter 62 · The signal through Ada",
        "Units of Bees transmit interference. The Factory voice carried through Ada disappears. Monks and Griffins reach for the backs of their necks.",
        "What can an observer see when a command carried by radio ceases?"),
      scene("lost", "dog", "Cut off", 406, "dogs", "Chapter 62 · Dogs after the interruption",
        "Cut off from the Factory, the dogs look lost to Irae. The ending of a command gives no immediate assurance that the combatants are friends.",
        "Why is the silence so much harder for the Factory dogs to bear than for their opponents?"),
    ]],
    ["future", "New arrangements", "Chapters 63–66", [
      scene("diversion", "griffin", "A diversion", 408, "dying", "Chapter 63 · Serval reviews the assault",
        "Serval distinguishes the fighting inside the walls from the skirmish outside. The ostensible assault had been a diversion to give the dragon an opening.",
        "Which part of a battle attracts the most attention and which part actually settles it?"),
      scene("blade", "griffin", "Malkin’s bout", 411, "Malkin", "Chapter 63 · The public fight",
        "Malkin rolls aside and nicks the hide of a snarling opponent playing the monster. Serval watches a spectacle in which her son’s standing is at stake.",
        "Which audience does Malkin have to win over?"),
      scene("tribute", "griffin", "Tribute", 412, "raise", "Chapter 63 · A sword held high",
        "The response to the raised sword tells Serval that her son has won the crowd for now. She imagines presenting gifts from the visitors as tribute.",
        "How can Serval make the acceptance of help look like a victory?"),
      scene("repairs", "mars", "Repairs ahead", 413, "friends", "Chapter 63 · Ada’s list",
        "Ada identifies systems that could be repaired, from heating and drainage to communications. The help the Martians can offer finally has the scale of everyday needs.",
        "What could the expedition still accomplish without a functioning world government?"),
      scene("orme", "griffin", "Room for Orme", 417, "thinking", "Chapter 64 · The Witch considers Orme",
        "The Witch is already considering the consequences of taking Orme into her wider self and knows what answer she will give.",
        "What distinguishes the invitation the Witch considers from the conscription of the monks?"),
      scene("younger", "road", "Too young?", 421, "Prior", "Chapter 66 · In Prior Stick’s office",
        "Cricket protests his youth and suggests Siblen Boatman or another older candidate. The old man offers him a chair.",
        "Why does Cricket treat his own age as an objection to succeeding Stick?"),
      scene("successor", "factory", "Prior Cricket?", 422, "successor", "Chapter 66 · The nomination",
        "The voice on the radio favours a younger mind with time to learn. Cricket imagines years of training as the intelligence’s representative before succeeding Stick.",
        "What would Cricket have to learn before he could speak for Bees?"),
      scene("earpiece", "mind", "An earpiece", 422, "earpiece", "Chapter 66 · Cricket asks about an implant",
        "Bees proposes starting with an earpiece. The invasive Factory equipment allows a degree of control that Bees presently disavows. The qualification leaves room for doubt.",
        "How much freedom does an earpiece leave the person who wears it?"),
      scene("new", "road", "New Bees", 422, "been a lie", "Chapter 66 · Cricket reconsiders his patron",
        "Cricket recalls how the old presence gave way to the one the Martians brought. None of the minds he has encountered is quite the guardian he grew up believing in.",
        "What would it mean to serve an intelligence whose future even its next representative cannot foresee?"),
    ]],
  ], [
    ["lift", "order", "Who chose?", "Only after the repair does Cricket voice thanks and consider two accounts of the dog’s help."],
    ["years", "count", "Eleven twice", "The repeated number strikes Deacon. It gives him no way to predict how many pups will live.", "convergence"],
    ["warning", "admin", "A second loss", "Bellman’s interruption prompts Deacon to try the other channel."],
    ["signal", "expected", "Recognition", "The signal that set the Martians in motion is the very thing Admin tells Bellman to acknowledge at the gate.", "convergence"],
    ["starter", "wake", "A real colony", "The gift from Mars gives Wells the means to make the old story true by bringing a distributed mind to the hives."],
    ["break", "static", "Two releases", "Deacon can already disobey while the orders still reach him. The radio interference follows his personal refusal.", "convergence"],
    ["younger", "successor", "Time to learn", "The very youth that troubles Cricket recommends him to the voice on the radio."],
  ], [
    [189, 687, "Two kinds of speech", "An automatic reply dates the first procedures. Bellman addresses the dog by name."],
    [604, 167, "A backward glance", "The body comes first. Only later do we meet the man who answered the signal."],
    [987, 168, "A dangerous name", "Bees can mean the power behind the Factory or its opponent at the Apiary."],
  ], {
    rut: "What has happened to the point where the axle should hold the pin?",
    pups: "How much harm could come to the passengers while Cricket walks for help?",
    pin: "What price might the axle pay for a repair that gets the cart moving now?",
    stones: "Where does Cricket need another pair of hands?",
    lift: "Does Cricket first notice the helper or the movement of the load?",
    order: "Which two explanations fit exactly the same act of kindness?",
    steps: "What sound tells Cricket that the encounter is continuing?",
    scent: "What can the escort detect despite Cricket’s attempt at composure?",
    years: "How does Deacon know that this answer came from a different source than an order?",
    count: "Why is the result of such a simple count difficult for Deacon to dismiss?",
    survival: "What could Admin presumably tell him if he dared to ask?",
    praise: "What immediate effect does Bellman’s reassurance have on the dog?",
    warning: "Which part of Bellman’s message can Deacon never hear?",
    admin: "How does the attempt to check on Bellman reveal a second loss?",
    suspicion: "What distinguishes the present failure from the interruptions Deacon remembers?",
    lesson: "Whose instruction can still guide Deacon when nobody can reach him?",
  }, [
    ["cart", "A delivery and a return", "Trace what the monk learns of the Factory on two visits, separated by the arrival of strangers.", [
      ["rut", "Near the Factory", "The accident leaves Cricket close enough to contemplate a walk for help and far enough to worry about the delay.", "pin"],
      ["pups", "A cargo at risk", "The pups impose a constraint quite apart from the condition of the axle. Cricket must stay close."],
      ["stones", "Unsteady support", "The attempted jack cannot give the monk the reach he needs to lift and refit the wheel in one motion."],
      ["lift", "Shared labour", "The dog supplies force while the monk completes the more delicate work with his wedge.", "lift"],
      ["order", "An unanswered question", "Cricket can thank a helper long before he understands why the help was offered.", "choice"],
      ["gate", "A hidden authority", "Access to the grounds still leaves the masters behind closed doors. Their servants supply their eyes."],
      ["recognition", "The same helper", "Hearing the Factory servants talk among themselves brings the first delivery back to Cricket’s mind."],
      ["separated", "An unwanted escort", "At the terminal Bellman’s strength can remove the monk just as easily as a dog’s strength could help him on the road."],
    ]],
    ["dog", "What Deacon owes Bellman", "Keep Deacon’s affection for a friend in view beside the instructions he receives as a Factory dog.", [
      ["scent", "A frightened human", "Deacon can follow the monk’s emotional changes at a distance just as Bellman can follow Deacon on a screen.", "fear"],
      ["years", "An official memory", "Counting backwards takes Deacon to the beginning of the procedures that made him a Factory dog.", "years"],
      ["count", "Another beginning", "The number Deacon passes along to Bellman seems to point back to his own vulnerable beginning.", "pups"],
      ["survival", "What goes unsaid", "Deacon’s reluctance to ask protects him from a particular answer without protecting any of the pups."],
      ["praise", "A familiar voice", "Bellman knows how to quiet his companion’s worries. The effect precedes the failure of the channels."],
      ["admin", "Looking for a friend", "The dog’s first attempt to use the missing Admin connection concerns Bellman’s safety.", "bellman"],
      ["records", "Two names on file", "Someone has recorded both members of this friendship in an account of interventions by Admin."],
      ["threat", "An immediate danger", "Bellman’s vulnerability forces Deacon to consider the cost of acting on an order in front of him."],
      ["break", "Refusal under pressure", "The dog submits to the child while the Factory can still make disobedience hurt."],
      ["lost", "No orders left", "What was a temporary emergency for one escort on the road has become the condition of the surviving dogs."],
    ]],
    ["appeal", "The cost of answering", "Start at the signal, follow Tecumo to the terminal, then return to the problem his surviving companions must solve.", [
      ["signal", "An early listener", "The arrival of the message puts an opportunity within reach of someone already inclined to take it."],
      ["code", "What can travel alone", "An initial delivery of remote aid marks the point beyond which the crew thinks it must go in person."],
      ["breathing", "A broken assumption", "The equipment on which the travellers depend is less interchangeable than they had hoped."],
      ["expected", "A welcome arranged", "The very voice that acknowledges the signal also directs the visitor into the Factory."],
      ["interface", "An apparent beneficiary", "The visitor believes he has identified the intelligence that needs his expertise."],
      ["overlook", "The cost of going alone", "Return to Irae’s first report with the knowledge of where Tecumo has been."],
      ["bridge", "An answering mind", "The feeling of being suited to a task makes Ada especially receptive to the role the Factory has for her."],
      ["accuse", "The wrong suspects", "Wells’s story about a killing by soldiers makes a troubling detail of Cricket’s discovery hard to explain."],
      ["culprit", "Who profited?", "The discovery that Tecumo died at the hands of the party he helped changes the terms of the rescue."],
      ["distress", "A different caller", "The name is familiar but the caller is now the endangered Martian branch of Bees."],
      ["repairs", "Help within reach", "Ada can discuss specific needs with people who will use the equipment and live with the results."],
    ]],
    ["rule", "Who can speak for others?", "Set the Griffin household beside the Apiary and ask how each protects a public account of its authority.", [
      ["fragments", "The voice of a collective", "The first voice needs an answer to a question of identity before anyone can claim to speak in its name."],
      ["practice", "Under observation", "Malkin does the physical work of an heir before an audience of the people the heir will need to lead."],
      ["wives", "An older network", "Serval inherits a second way for ideas to cross the household, through the women who speak to its men."],
      ["pretence", "A guardian by reputation", "Stick admits that the tradition of Bees has furnished a kind of protection without a resident intelligence."],
      ["wake", "A belief made possible", "The colony in the garden gives the monastery a chance to make good on generations of claims."],
      ["bargain", "Negotiating through Leon", "Serval gives Elsha’s advice a route to the man whose armed followers want redress."],
      ["blood", "Dependence", "The arrangement binding the Griffin men to their past is physical as well as political."],
      ["tribute", "A useful victory", "Serval sees a way to translate an offer from another world into a tribute that her son can accept."],
      ["successor", "An apprentice", "Cricket would have years in which to learn to represent an intelligence that the earlier Priors could only invoke."],
      ["earpiece", "How to listen", "A device that can be put on the ear suggests a different relationship from the one familiar to the dogs."],
      ["new", "The risk of speaking", "The name remains stable as the power behind it changes. Cricket has had to revise his understanding several times in only a few days."],
    ]],
  ]);
