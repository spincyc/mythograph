// node tools/generators/collaborations.js [data/collaborations[-VIEW]]
// Seven independent readings. The three Foreworld questions each belong to
// a different chapter, with no common clock or continuous road.
const path = require("node:path");
const { writeSheet } = require("../kit/write");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const plates = require("../../data/plates/shorter.json");
const works = require("../../data/works/shorter.json");
const group = "collaborations";
const rights = "https://images-na.ssl-images-amazon.com/images/G/01/preface-website/documents/AmazonPublishingAdultImprints-Frankfurt2014RightsGuide.pdf#page=16";

const oval = (x, y, rx, ry = rx) => K.ring(x, y, rx, ry, 48);
const round = points => points.map(p => p.map(K.round));
const evidence = (id, locator, note, refs) => ({ id, locator, note, refs });
function drawing() {
  const spec = [];
  const mark = m => spec.push(m);
  const words = (x, y, text, size, style = "label", tint, anchor) =>
    mark({ mark: "text", at: [x, y], text, size, style, tint, anchor });
  const line = (points, weight = 1.5, tint, line) => mark({ mark: "rule", points: round(points), weight, tint, line });
  const shape = (points, fill, tint, weight = 1.5, line) =>
    mark({ mark: "shape", points: round([...points, points[0]]), fill, tint, weight, line });
  const ink = (part, fill) => {
    for (const p of part.structures) shape(p.points, p.kind === "roof" ? "ink" : fill, "ink", 1.2);
    for (const p of part.lines) line(p.points, Math.max(1, Math.min(4, p.weight)));
  };
  const card = (box, title, size, claim, options = {}) =>
    mark({ mark: "card", box, title, shape: "plain", size, ...claim, ...options });
  const link = (from, to, name, claim, options = {}) =>
    mark({ mark: "link", from, to, name, weight: 3, arrow: "end", ...claim, ...options });
  return { spec, words, line, shape, ink, card, link };
}

function signals() {
  const { spec, words, line, shape, card, link } = drawing();
  const office = "Chapter 1 · January in the governor’s office";
  const campaign = "Penguin Random House · campaign description";
  const review = "Publishers Weekly · recovery and campaign";

  // A receiver with a picture inside it. The inset order is illustrative.
  words(950, 97, "William Anthony Cozzano", 53);
  words(950, 148, "Two ways to take in a signal", 30, "caption", "blue");
  shape(K.box(56, 219, 613, 298), "ink", "ink", 2);
  shape(K.smooth([[90, 255], [301, 241], [540, 253], [551, 366], [540, 483],
    [320, 491], [90, 482], [82, 355]], 26, true), "paper", "blue", 4);
  for (const y of [297, 379]) {
    shape(oval(610, y, 26), "paper", "ink", 2);
    line([[610, y], [621, y - 17]], 4);
  }
  for (let y = 431; y <= 471; y += 8) line([[581, y], [638, y]]);
  card([108, 266, 420, 105], "Football", 44,
    evidence("broadcast", office, "Cozzano has put a television in the capitol. Picture in picture lets him keep two broadcasts in sight while he signs state papers.", [0, 1]));
  card([346, 384, 178, 76], "C-SPAN", 31,
    evidence("congress", office, "The same set can carry congressional business alongside the game. The chapter gives no priority to either picture.", [1]),
    { shape: "box", tint: "blue", weight: 2 });
  words(362, 552, "January   ·   Illinois capitol", 22, "heading", "blue");
  // Compare the eye in the office with the chip in the campaign.
  const eye = [ ...K.arc(1066, 385, 218, 117, 200, 340, 30), ...K.arc(1066, 305, 218, 117, 20, 160, 30) ];
  shape(eye, "paper", "blue", 4);
  for (const r of [74, 35, 23]) shape(oval(1066, 345, r), r === 35 ? "paper" : "blue", "blue", 2);
  for (let i = 0; i < 32; ++i) {
    const a = K.rad(i * 360 / 32), point = r => [1066 + r * Math.cos(a), 345 + r * Math.sin(a)];
    line([point(43), point(i % 2 ? 62 : 69)], 2, "blue");
  }
  card([875, 447, 382, 65], "He watches", 44, evidence("governor", office,
    "On the page under his pen he can feel the calluses earned doing chores back home in Tuscola. The later campaign gives him another kind of bodily knowledge.", [1]));
  line([[669, 345], [849, 345]], 3, "blue");
  words(763, 321, "light", 26, "caption", "blue");
  line([[55, 584], [1346, 584]], 1.2);
  words(184, 634, "Campaign", 22, "heading", "red");
  card([55, 668, 258, 92], "A voter sample", 33, evidence("sample", campaign,
    "The publisher calls the signal the mood of the electorate. The poll can only register the people it samples. Who chose them?", [3, 2]),
    { shape: "round", tint: "gold" });
  card([397, 668, 165, 92], "Poll", 42, evidence("poll", campaign,
    "A computer gathers answers and feeds them to the candidate. Neither account explains how well this group represents the electorate.", [3, 2]),
    { shape: "round", tint: "gold" });
  for (let i = 0; i < 8; ++i) {
    const x = 678 + 21 * i, y = 649 + i * 18;
    for (const sign of [-1, 1]) {
      line([[x, 714 + sign * 81], [x, 714 + sign * 97]], 5, "red");
      line([[752 + sign * 92, y], [752 + sign * 106, y]], 4, "red");
    }
  }
  card([660, 633, 184, 162], "Implant", 39, evidence("chip", review,
    "Treatment after a stroke gives the governor a chip that also connects him to the poll. The sponsors gain a candidate who can feel an audience’s reaction.", [2, 3]),
    { shape: "box", tint: "red", weight: 3 });
  card([947, 634, 398, 160], "He feels\ntheir mood", 47, evidence("candidate", review,
    "Cozzano can sense a shift in the poll and change what he says on the spot. The speed of that exchange tells him nothing about the voters the poll leaves out.", [2, 3]),
    { shape: "round", tint: "red", weight: 3 });
  link("sample", "poll", "Answers", evidence("answers", campaign, "Only responses to the poll enter this connection.", [3]), { tint: "red" });
  link("poll", "chip", "Polling signal", evidence("signal", campaign, "The campaign connects the polling system to the implant.", [3]), { tint: "red" });
  link("chip", "candidate", "A change of mood", evidence("mood", review, "The candidate can adjust his pitch as he speaks.", [2]), { tint: "red", weight: 5 });
  card([63, 811, 548, 93], "Who chose the sample?", 38, evidence("selection", campaign,
    "The accounts name the backers’ interest in the election but leave the method of choosing respondents open.", [2, 3]),
    { shape: "box", line: "dashed", tint: "ink" });
  line([[658, 839], [658, 861], [869, 861]], 2.5, "red");
  card([881, 815, 440, 93], "The backers", 34, evidence("backers", campaign,
    "The publisher attributes the advantage of the implant to Cozzano’s backers. Their stake in his success does not identify whoever designed the sample.", [3, 2]));
  return { spec, cartouche: [342, 119], name: "The second receiver",
    note: "What changes when Cozzano can sense voters as readily as he can watch two broadcasts? The TV shows the governor’s options in chapter 1. The campaign below comes from the publisher and Publishers Weekly. Read the arrows as signals. The bracket gives the backers a link to the implant alone. The screen layout and chip are schematic." };
}

function county() {
  const { spec, words, line, shape, card, link, ink } = drawing();
  const gym = "Chapter 1 · Wade Olin gym";
  const morning = "Chapter 1 · kitchen, 1 March 1990";
  const summary = "Penguin Random House · synopsis";
  const paris = "Chapter 2 · Hôtel Inter-Continental to the Crillon";
  words(953, 94, "How far does the case reach?", 47);
  words(953, 145, "Two ties beyond the county", 28, "caption", "teal");
  // The county case file ends before the two outside interests.
  shape([[50, 261], [50, 210], [340, 210], [384, 261], [790, 261], [790, 735], [50, 735]], "gold", "ink", 2);
  words(205, 244, "Forks County", 22, "heading");
  words(421, 304, "Wapsipinicon   ·   Nishnabotna", 25, "heading", "ink");
  for (const r of [120, 106, 25]) shape(oval(218, 459, r), r === 120 ? "teal" : "paper", "teal", 2);
  for (const x of [207, 229]) line([[x, 448], [x, 470]], 4, "teal");
  card([114, 394, 208, 45], "Wade Olin gym", 26, evidence("wrestling", gym,
    "Clyde first sees Desiree Dhont wrestle when both are juniors at Wapsipinicon High. The woman he remembers on the mat is the woman who asks him about running.", [0]));
  words(218, 519, "School memory", 21, "caption", "teal");
  card([377, 358, 365, 96], "Desiree Dhont", 39, evidence("desiree", morning,
    "Desiree and Clyde have married. In their kitchen, she wants to know whether today is the day he starts his campaign.", [0]));
  card([377, 476, 365, 105], "Deputy Clyde Banks", 36, evidence("pledge", morning,
    "The meat wrappers say 1 March 1990. Still in uniform after his shift, Clyde commits himself to challenging Kevin Mullowney for sheriff. The election lies ahead.", [0]),
    { shape: "round", tint: "teal", weight: 2 });
  link("wrestling", "desiree", "One remembered wrestler", evidence("memory", gym + " and kitchen", "The chapter carries Desiree from Clyde’s school memory into their home.", [0]), { arrow: "none", tint: "teal" });
  words(222, 641, "1 March 1990", 30);
  words(222, 683, "He agrees to run.", 26, "caption");
  card([377, 605, 365, 91], "A death on campus", 35, evidence("campus", summary,
    "According to the publisher, the murder of a visiting student at an Iowa university draws Banks into an investigation of federal grant money.", [1]),
    { shape: "page", tint: "red", line: "dashed", weight: 2 });
  card([970, 333, 371, 145], "Gulf duty", 52, evidence("gulf", summary,
    "The Army calls up Desiree, a reservist. It is her posting that puts the household in touch with the Gulf. This account gives Clyde no overseas assignment.", [1]),
    { shape: "round", tint: "teal", weight: 2 });
  words(1155, 299, "Family", 22, "heading", "teal");
  card([970, 577, 371, 146], "Washington", 51, evidence("federal", summary,
    "The publisher connects the investigation to Washington through federal funding. What did the university department spend it on?", [1]),
    { shape: "page", tint: "red", weight: 2 });
  words(1155, 546, "Investigation", 22, "heading", "red");
  link("desiree", "gulf", "Desiree’s orders", evidence("orders", summary, "A military posting separates the couple.", [1]),
    { line: "dashed", label: "Army Reserve", size: 24, side: "above", arrow: "none", tint: "teal" });
  link("campus", "federal", "The grant", evidence("funding", summary, "The murder inquiry raises questions about a federal grant.", [1]),
    { line: "dashed", label: "Grant money", size: 24, side: "above", arrow: "none", tint: "red" });
  line([[50, 762], [1349, 762]], 1.5, "ink", "double");
  ink(F.tree(148, 911, { h: 137, seed: 3 }), "rose");
  ink(F.tree(241, 911, { kind: "bush", h: 51 }), "rose");
  words(395, 822, "Paris", 33, "heading");
  words(395, 869, "Chapter 2", 26, "caption");
  card([572, 789, 726, 78], "Millikan and Tariq Aziz", 43,
    evidence("paris", paris, "On his way from the hotel Millikan passes flowering cherries and rhododendrons. His lunch with Aziz at the Crillon belongs to a separate diplomatic story.", [0]));
  words(935, 893, "Lunch at the Crillon", 26, "caption", "rose");
  return { spec, cartouche: [342, 111], name: "Beyond Forks County",
    note: "How far does Clyde Banks’s inquiry reach from Forks County? The file holds two Iowa towns, the high school mat and a promise made in the kitchen. Two broken lines add the publisher’s account. Follow the money to Washington and Desiree’s orders to the Gulf. The lines show ties, never miles travelled by Clyde. The chapter break gives Paris to Millikan." };
}

function garden() {
  const { spec, words, line, shape, ink, card, link } = drawing();
  const campaign = "Publishers Weekly · Book One, the campaign";
  const lesson = "Chapter 6 · In the Garden, third meeting";
  const generals = lesson + ", the trees in formation";
  const hint = lesson + ", the general’s wife";
  // Opposite headings across the campaign strip. The open arrow and the
  // question at its tip make the order's dependency visible.
  words(215, 93, "1241", 49);
  words(215, 139, "The invasion", 25, "caption", "red");
  words(1185, 93, "Karakorum", 42);
  words(1185, 139, "The lesson", 25, "caption", "teal");
  card([84, 218, 348, 69], "Onghwe advances", 37, evidence("invasion", campaign + " · Amazon Publishing, rights guide p. 16",
    "The publisher dates the invasion to 1241. The review places Onghwe’s threat in eastern Europe. The Shield-Brethren seek a way to interrupt the western campaign.", [1, 4]));
  line([[1326, 253], [460, 253]], 6, "red");
  shape([[463, 253], [508, 237], [499, 253], [508, 269]], "red", "red", 4);
  words(864, 235, "West", 21, "heading", "red");
  card([70, 302, 376, 81], "The brethren’s plan", 37,
    evidence("mission", campaign, "The order proposes an assassination far to the east. Its strategy rests on what Ögedei’s sons might do after his death.", [1]));
  line([[457, 343], [948, 343]], 3.5, "gold", "dashed");
  line([[912, 325], [948, 343], [912, 361]], 3.5, "gold");
  words(699, 325, "East to kill Ögedei", 25, "caption", "gold");
  card([976, 297, 365, 91], "Will the heirs return?", 33,
    evidence("heirs", campaign, "The brethren hope a struggle over the throne will call the heirs home. The review leaves that hope untested.", [1]),
    { shape: "box", line: "dashed", tint: "gold", weight: 2 });
  line([[60, 409], [1340, 409]], 1.5, "ink", "double");
  words(700, 460, "Who can sway the Khan?", 43, "label", "teal");
  // The long pool behind the Khan collects the three strands of influence.
  shape(oval(702, 657, 356, 157), "teal", "teal", 3);
  shape(oval(702, 657, 347, 148), "paper", "teal");
  shape(oval(702, 657, 332, 137), "blue", "blue", 1);
  ink(F.fish(578, 573, { scale: 4.6 }), "gold");
  ink(F.fish(834, 744, { scale: 3.9, flip: true }), "orange");
  for (const [x, y, h] of [[1095, 588, 99], [1155, 591, 119], [1223, 585, 93], [1292, 593, 113]]) {
    ink(F.tree(x, y, { h, seed: x }), "green");
  }
  card([73, 455, 265, 63], "Lian’s question", 31,
    evidence("lesson", lesson, "Lian asks Gansukh who holds power in Karakorum. After he names the Khan, she makes him look again.", [3]),
    { shape: "round", tint: "teal" });
  card([72, 556, 262, 81], "Generals", 37, evidence("generals", generals,
    "Trees moving together in the breeze remind Gansukh of men in formation. He decides the Khan must trust those closest to him, beginning with his generals.", [3]));
  card([50, 678, 319, 81], "Military advisers", 35, evidence("advisers", generals,
    "Lian presses him for a second answer. Again he thinks of the army.", [3]));
  card([573, 598, 258, 118], "Ögedei", 58, evidence("khan", lesson,
    "One man is Gansukh’s whole first answer. The brethren’s plan also turns on one man. By the end of the lesson he sees many ways to reach that man.", [1, 3]),
    { shape: "round", tint: "gold", weight: 2 });
  card([1022, 618, 326, 117], "His wives", 53, evidence("wives", hint,
    "Does a general bring his wife to battle? At that hint Gansukh realizes how much more time the Khan spends with his wives than with any one officer.", [3]),
    { shape: "round", tint: "teal", weight: 4 });
  link("generals", "khan", "Military trust", evidence("trust", generals, "The formation suggests the trust a commander puts in his generals.", [3]), { tint: "teal" });
  link("advisers", "khan", "Counsel", evidence("counsel", generals, "When Gansukh thinks of influence, his next answer is military advice.", [3]), { tint: "teal" });
  link("wives", "khan", "Time together", evidence("time", hint, "The wives have more time with the Khan than the men Gansukh named first.", [3]), { tint: "teal", weight: 4 });
  card([62, 811, 342, 65], "Food and drink", 33, evidence("hospitality", lesson + ", winning favour",
    "Gansukh begins to see how a meal, a drink or an entertainment might win someone a hearing at court.", [3]));
  card([977, 811, 392, 65], "News and counsel", 33, evidence("news", lesson + ", winning favour",
    "Information and advice go on the same list as pleasures. Gansukh has counted seven means of influence by the time he closes his hand.", [3]));
  words(700, 886, "Gansukh runs out of fingers.", 42, "caption", "teal");
  return { spec, name: "More than one man", cartouche: [700, 111], extra: [rights],
    note: "What does Lian’s garden lesson reveal about the order’s gamble on one man’s death? The solid arrow gives the invasion’s direction. The open point marks a plan. Below, follow Gansukh’s answers around the pond. When he begins counting ways to influence a ruler, he needs more than one hand. The garden frames the argument. Its outline and trees give no ground plan or species count." };
}

function prisoner() {
  const { spec, words, line, shape, ink, card } = drawing();
  const start = "Chapter 2 · Boy Meets Gruel, the ox cart";
  const village = "Chapter 2 · Boy Meets Gruel, beyond the river village";
  const answer = "Chapter 2 · Boy Meets Gruel, the rider returns for the bowl";
  const review = "Publishers Weekly · Book Two, the message for Gregory IX";
  words(239, 105, "Haakon", 41);
  words(239, 144, "What he sees", 27, "caption", "teal");
  words(1159, 105, "The rider", 41);
  words(1159, 144, "What he tells him", 27, "caption", "red");
  // The bars divide different views of the road. No continuous horizon,
  // measured journey or destination is drawn across the gaps.
  for (const y of [224, 566]) shape(K.box(50, y, 1300, 31), "ink", "ink", 2);
  const bars = [70, 323, 567, 807, 1044, 1330];
  for (const x of bars) {
    shape(K.box(x - 9, 209, 18, 403), "ink", "ink", 2);
    for (const y of [240, 581]) shape(oval(x, y, 6), "paper", "ink", 1.5);
  }
  for (const [i, x] of bars.slice(0, -1).entries()) {
    const w = bars[i + 1] - x;
    words(x + w / 2, 301, ["I", "II", "III", "IV", "V"][i], 24, "heading");
    line([[x + 20, 474], [x + w - 20, 474]], 1.3);
  }
  for (const [x, h] of [[139, 106], [202, 149], [255, 95]]) ink(F.tree(x, 473, { h, seed: x }), "green");
  for (const [x, w, h] of [[396, 95, 79], [470, 121, 123], [511, 78, 64]]) ink(F.rock(x, 473, { w, h, seed: x }), "gold");
  const random = K.dice(510);
  for (let i = 0; i < 19; ++i) {
    const x = 592 + i * 10;
    line([[x, 471], [x + 3, 414], [x + 11, random(329, 412)]], 2.2, "green");
    line([[x, 463], [x - 7, random(361, 436)]], 1.1, "teal");
  }
  shape(K.box(848, 332, 154, 118), "ink", "ink", 2);
  for (let x = 866; x < 1000; x += 23) line([[x, 334], [x, 448]], 4);
  for (const x of [872, 976]) ink(F.wheel(x, 452, 21), "ink");
  // No birds in the pasture. The name later brings them back to mind.
  ink(F.ox(1172, 472, { scale: 8 }), "gold");
  const scenes = [
    ["forest", "Polish forest", "Haakon wakes beneath trees after his fight at Legnica. Two oxen draw his cage eastward.", start],
    ["stone", "Rock", "The trees fall away. Stony ground offers no clue to the city ahead.", start],
    ["grass", "Tall grass", "Beyond the rock the grass grows high. Each day on the road delays whatever awaits him.", start],
    ["cage", "Another cage", "A burly prisoner in the cart behind looks like a wrestler to Haakon. He fears they will have to fight.", start],
    ["pasture", "Herds", "Past a riverside village he sees sheep, goats, camels and cattle. The landscape still has no name for him.", village],
  ];
  scenes.forEach(([id, title, note, locator], i) => {
    card([bars[i] + 11, 482, bars[i + 1] - bars[i] - 22, 75], title, 31, evidence(id, locator, note, [1]));
  });
  words(291, 665, "The prisoner’s fear", 20, "heading");
  card([90, 690, 404, 81], "Another arena?", 43, evidence("fear", start,
    "A likely opponent suggests a destination. Haakon still has only a guess.", [1]), { shape: "box", tint: "ink", line: "dashed", weight: 2 });
  words(952, 665, "The rider’s reply", 20, "heading", "red");
  card([676, 685, 552, 99], "Kara-kora-hoom", 36, evidence("reply", answer,
    "When the rider returns for the bowl, Haakon asks the place’s name. The sound reminds him of ravens on the walls of Legnica. He has heard a name for Karakorum and has yet to see the city.", [1, 2]),
    { shape: "round", tint: "red", weight: 4 });
  line([[53, 817], [1347, 817]], 1.2, "ink", "double");
  card([53, 839, 632, 73], "Rodrigo in Rome", 32, evidence("rome", review,
    "The review brings Father Rodrigo to Rome after Gregory IX has died. His intended audience is lost. Delivery of the prophecy remains unconfirmed.", [2]),
    { text: "Gregory IX has died" });
  line([[700, 839], [700, 913]], 1.5);
  card([718, 839, 627, 73], "Brethren to Karakorum", 32, evidence("brethren", review,
    "The review follows members of the Shield-Brethren on a separate journey to assassinate Ögedei. It gives Haakon no reunion with them.", [2]),
    { text: "A separate mission" });
  return { spec, name: "Through the bars", cartouche: [700, 109],
    note: "When does Haakon learn where his captors are taking him? Read the glimpses from left to right, then compare his fear with the rider’s reply. The chapter gives the name only after the herds come into view. The bars divide observations rather than stretches of equal length. The Roman and military missions beneath the rule come from a review." };
}

function journal() {
  const { spec, words, line, shape, card } = drawing();
  const hill = "Chapter 1 · Leaving Finn, the hill camp";
  const book = "Chapter 1 · Leaving Finn, Raphael’s journal";
  const stop = "Chapter 1 · Leaving Finn, the deserted caravanserai";
  const road = "Chapter 1 · Leaving Finn, the Binders’ landmark";
  words(217, 104, "Behind them", 34, "caption", "blue");
  words(1181, 104, "Ahead of them", 34, "caption", "red");
  // A pair of facing leaves, with different surfaces carrying the two marks.
  shape(K.box(48, 234, 1304, 570), "ink", "ink", 4);
  for (const s of [-1, 1]) {
    const turn = p => p.map(([x, y]) => [700 + s * x, y]);
    const edge = y => K.arc(305, y, 404, 87, 222, 318, 25);
    for (const d of [18, 10, 0]) {
      const leaf = [...edge(284 + d), ...edge(830 + d).reverse()];
      shape(turn(leaf), "paper", "ink", 1.8);
    }
  }
  line([[700, 242], [700, 798]], 2);
  words(390, 261, "The burial hill", 23, "heading", "blue");
  words(1008, 261, "The deserted caravanserai", 22, "heading", "red");
  card([146, 285, 484, 66], "Raphael and Vera", 33, evidence("hill", hill,
    "They lay Finn on Percival’s cloak at the campsite. He travelled with the Shield-Brethren and shared their dangers without ever taking their oath.", [3]));
  card([777, 285, 464, 66], "Benjamin’s message", 33, evidence("trader", stop,
    "At the agreed meeting place the fires have gone cold. Benjamin has left directions cut into one of the trees.", [3]));
  // A pen poised over a journal leaf and the incised surface of the tree.
  for (const d of [12, 6, 0]) shape(K.box(251 + d, 377 + d, 250, 130), "paper", "blue", 1.7);
  for (let j = 0; j < 5; ++j) line([[270, 399 + 19 * j], [335 - j * 4, 399 + 19 * j]], 1.1, "blue");
  const pen = K.smooth([[380, 474], [429, 409], [539, 371], [555, 361], [494, 421], [429, 441]], 13, true);
  shape(pen, "blue", "blue", 2);
  line([[357, 490], [425, 436], [486, 404], [535, 378]], 2.8, "blue");
  line([[356, 490], [384, 465], [374, 481], [356, 490]], 3);
  shape([[877, 376], [1103, 376], [1121, 401], [1149, 413], [1115, 438], [1130, 513], [876, 513], [890, 432]], "gold", "ink", 2);
  const random = K.dice(511);
  for (let x = 906; x < 1105; x += 14) {
    line(K.times(7, i => [x + random(-5, 5), 385 + 20 * i]), 1.5, "gold");
  }
  for (let j = 0; j < 3; ++j) {
    const x = 934 + j * 49;
    shape([[x, 483], [x + 36, 411], [x + 40, 427]], "paper", "red", 3);
  }
  card([122, 544, 532, 84], "Raphael draws Finn", 46, evidence("drawing", book,
    "Raphael asks Vera to wait before covering Finn’s face. The still features in front of him and livelier expressions he remembers both go into the portrait.", [3]));
  card([751, 544, 509, 84], "Cnán reads the bark", 46, evidence("bark", stop,
    "The others need to ask which rock to look for. Cnán already knows the landmark. The message makes sense to her because she knows how the Binders use it.", [3]));
  card([183, 648, 418, 69], "A face to remember", 31, evidence("memory", book,
    "The journal can keep a likeness when the company moves on. Vera’s reminder that no drawing can restore life ends the sitting.", [3]),
    { shape: "box", tint: "blue", line: "dotted", weight: 2 });
  card([785, 648, 440, 69], "Six days’ ride", 33, evidence("directions", stop,
    "Benjamin’s directions send the riders south and east for six days to look for a rock. The company has yet to reach it in this passage.", [3]),
    { shape: "box", tint: "red", line: "dotted", weight: 2 });
  card([63, 832, 578, 79], "Whose maps run out?", 37,
    evidence("maps", road, "The riders have passed the limits of the maps they know. Cnán has seen others reaching far beyond this country.", [3]));
  card([724, 832, 602, 79], "A rock for messages", 37, evidence("landmark", road,
    "The rock serves as a station where the Binders leave messages. A succession of local riders can carry words farther than one rider travels.", [3]));
  return { spec, name: "Two ways of reading", cartouche: [700, 109],
    note: "What can the company still read when it rides beyond its maps? In Leaving Finn a journal carries a face forward while a tree holds words left behind. The dotted margins separate memory and instruction from the marks themselves. These drawings are emblems. Neither the actual sketch nor Benjamin’s code appears here. The six days describe a proposed ride.",
    extra: ["https://www.worldswithoutend.com/novel.asp?id=4719"], context: [1],
    limits: "The reading follows the opening chapter alone. Neither the burial nor the instructions settle Rodrigo’s fate in Rome. Seer, bound with the illustrated edition, is a separate work." };
}

function inventory() {
  const { spec, words, line, shape, card } = drawing();
  const frame = "Diachronicle · preamble, July 1851";
  const flat = "Diachronicle · Days 34–56, North Cambridge";
  const crest = flat + ", the stamp";
  const readings = flat + ", first translations";
  card([512, 58, 330, 76], "London · July 1851", 33,
    evidence("london", frame, "Melisande Stokes dates the account she is writing in London. The meeting she recalls took place in another century.", [2]));
  line([[862, 58], [862, 151]], 1.5);
  card([887, 58, 447, 76], "Harvard to the flat", 33, evidence("meeting", "Diachronicle · meeting near Blevins’s office",
    "Stokes meets Tristan Lyons outside the Harvard linguistics offices. Her account takes precedence over the review naming Boston University. He brings the samples to her North Cambridge flat.", [1, 2, 0]));
  words(678, 153, "When she writes", 23, "caption");
  words(1108, 153, "What she remembers", 23, "caption");
  line([[52, 198], [1348, 198]], 1.5, "ink", "double");
  // The large stamp is deliberately blank. A ring stands for the blurred
  // lettering and the same shield recurs on four different surfaces.
  const stamp = (x, y, scale) => {
    for (const [r, weight, style] of [[172, 3, "solid"], [153, 3, "dotted"], [134, 1.6, "solid"]]) {
      shape(oval(x, y, r * scale), r === 172 ? "paper" : undefined, "red", scale < 1 ? 1 : weight, style);
    }
    const shield = [[-94,-77],[-40,-77],[0,-87],[40,-77],[94,-77],[83,27],[67,49],[0,98],[-67,49],[-83,27]];
    shape(shield.map(([a,b]) => [x + a * scale, y + b * scale]), "red", "red", scale < 1 ? 1.5 : 3);
  };
  stamp(271, 472, 1.08);
  card([166, 408, 210, 108], "One crest", 39, evidence("crest", crest,
    "Before translating, Stokes notices an indistinct family emblem on every piece. The words around it mix Latin and Italian. The same stamp suggests a history of collection.", [2]));
  card([55, 714, 430, 87], "One collection?", 44, evidence("collection", crest,
    "Stokes suspects that a library or a private collector once held all four. Lyons declines to give their source. The stamp can neither date the writings nor verify their accounts of magic.", [1, 2]),
    { shape: "box", line: "dashed", tint: "red", weight: 2 });
  card([501, 211, 830, 74], "4 documents and 1 tablet", 37, evidence("count", flat,
    "That is Stokes’s first count on the coffee table. She then describes only four objects including the tablet. The inventory follows what she identifies.", [1, 2]),
    { name: "The opening count" });
  words(918, 310, "She identifies four objects in all.", 25, "caption");
  line([[587, 351], [547, 351], [547, 853], [587, 853]], 3, "red");
  line([[547, 602], [512, 602], [512, 471], [458, 471]], 2.5, "red");
  const items = [
    ["clay", "Clay tablet", "Cuneiform", "A witch’s pay at court",
      "The tablet sets the terms of a witch’s service at the court of Kahta. It specifies compensation and the tasks courtiers may request."],
    ["paper", "Rice paper", "Guānhuà", "Aromatic herbs for a dish",
      "Stokes puts the rice paper at about five hundred years old. She finds a recipe whose rare herbs come with a marginal reference to the witches who supplied it."],
    ["vellum", "Vellum", "French and Latin", "A nun tries to renounce magic",
      "Two languages share one piece of vellum. Stokes judges it at least eight hundred years old. The abbess has mixed feelings about losing the benefits of a nun’s powers."],
    ["fragment", "Journal fragment", "Russian · 1847", "A diarist hopes to find herbs",
      "An ageing witch reports waning powers and mentions herbs she would like to find. Nothing identifies them as the herbs in the Guānhuà recipe."],
  ];
  items.forEach(([id, title, language, gloss, note], i) => {
    const y = 395 + i * 138, x = 673;
    const faces = [
      oval(x, y, 70, 51),
      K.box(x - 63, y - 46, 126, 92),
      [[611,y-44],[641,y-39],[727,y-50],[733,y+48],[656,y+41],[607,y+50]],
      [[620,y-47],[733,y-47],[733,y+45],[633,y+45],[613,y+23],[624,y],[605,y-18]],
    ];
    shape(faces[i], ["orange", "gold", "ink", "paper"][i], "ink", 1.5);
    stamp(x, y, 0.18);
    card([758, y - 51, 268, 62], title, 33, evidence(id, readings + " · " + title.toLowerCase(), note, [2]));
    words(892, y + 37, language, 25, "caption", "red");
    words(1193, y + 8, gloss, 22);
    if (i < 3) line([[608, y + 69], [1344, y + 69]], 1, "ink", "dotted");
  });
  return { spec, name: "Before translation", cartouche: [258, 107],
    note: "What can Stokes learn from the crest before she translates a word about magic? Follow the bracket from the shared stamp to the four objects she describes, then read their claims at right. A common collection could explain the mark. The blank shield is a symbol for an indistinct crest. Stokes’s first count remains a puzzle." };
}

function podcast() {
  const { spec, words, line, shape, card } = drawing();
  const audio = "https://samples.audible.com/or/orig/001109/or_orig_001109_sample.mp3";
  const heard = (id, when, note) => evidence(id, "Audible sample · " + when, note, [2]);
  const clock = sec => [Math.floor(sec / 60), sec % 60].map(n => String(n).padStart(2, "0")).join(":");
  words(928, 90, "What could cost Troy his podcast?", 49);
  words(928, 143, "Audible sample   ·   Sound level by second", 29, "caption", "teal");

  // One bar per complete second of Audible’s public sample, no audio bundled.
  // SHA-256 21f28c1176ca2cab7030567b22ccd0b087e8ceb6caf7d1057b5e52f8723f25b0
  // ffmpeg -i sample.mp3 -ac 1 -ar 44100 -f s16le -
  // RMS of each successive 44,100 signed samples, scaled to the largest RMS
  // (3737.42, second starting at 03:10), then rounded to percent.
  const levels = [
    41, 82, 74, 81, 63, 76, 62, 62, 58, 38, 67, 58, 40, 60, 91, 66, 42, 62, 72, 50,
    62, 71, 67, 63, 33, 4, 4, 34, 5, 78, 7, 68, 62, 44, 72, 36, 56, 63, 42, 61,
    55, 62, 48, 59, 62, 47, 45, 63, 69, 61, 52, 64, 62, 55, 69, 14, 64, 64, 53, 58,
    49, 35, 75, 32, 58, 67, 56, 45, 33, 42, 75, 44, 70, 43, 51, 62, 44, 60, 58, 47,
    19, 88, 57, 56, 30, 87, 44, 45, 47, 73, 45, 58, 62, 58, 46, 59, 60, 59, 57, 61,
    36, 48, 67, 68, 51, 65, 85, 55, 75, 62, 6, 72, 55, 27, 81, 28, 65, 7, 55, 77,
    61, 46, 67, 68, 78, 57, 41, 73, 48, 15, 23, 80, 49, 32, 61, 50, 66, 45, 22, 69,
    7, 75, 64, 78, 69, 65, 42, 23, 69, 25, 85, 51, 55, 52, 56, 31, 62, 61, 54, 69,
    33, 30, 70, 69, 89, 42, 81, 38, 80, 73, 35, 70, 65, 58, 32, 40, 84, 13, 96, 29,
    50, 62, 60, 75, 57, 59, 41, 67, 83, 28, 100, 92, 66, 69, 76, 56, 79, 65, 59, 63,
    82, 77, 75, 33, 55, 77, 38, 86, 29, 63, 80, 50, 59, 33, 70, 72, 62, 59, 54, 70,
    67, 71, 39, 88, 50, 65, 34, 64, 75, 74, 39, 56, 42, 91, 54, 21, 54, 48, 14, 4,
    2, 3, 2, 3,
  ];
  const x = t => 92.5 + t * 5;
  const y = 397;
  const peak = levels.indexOf(Math.max(...levels));
  levels.forEach((level, i) => {
    const h = level * 0.74;
    line([[x(i), y - h], [x(i), y + h]], i === peak ? 5 : 3.3, i === peak ? "red" : "teal");
  });
  words(57, y + 5, "00:00", 21, "label", "teal");
  words(1342, y + 5, clock(levels.length), 21, "label", "teal");

  // The stems locate a word or sound in the clip. The callout gives the
  // longer interval needed to hear both sides of an exchange.
  function cue(t, cx, upper, w, title, claim, tint = "teal") {
    const edge = y + (upper ? -1 : 1) * (levels[t] * 0.74 + 9);
    const end = upper ? 307 : 483;
    line([[x(t), edge], [x(t), end], [cx, end]], 1.8, tint);
    shape(oval(x(t), edge, 4), "paper", tint, 2);
    words(cx, upper ? 295 : 510, clock(t), 25, "label", tint);
    card([cx - w / 2, upper ? 195 : 517, w, 65], title, 36, claim);
  }
  cue(24, 190, true, 273, "Bamalot", evidence("bamalot", "Audible sample · 00:01–00:26 and 01:37–01:51 · GamesBeat, Stephenson on the two splits",
    "Troy gives his podcast listeners a Gulf Coast of castles. He calls it Bamalot. The magic in Audible’s synopsis suggests Stephenson’s Old Gnarly, but the speakers here never use that name.", [2, 0, 1]));
  cue(37, 260, false, 340, "Fort Lauderdale", heard("job", "00:31–01:03",
    "Out of breath in the Florida heat, Troy tells his listeners about the moving job he found online. His customer is Felicia Scurry."));
  cue(73, 488, true, 306, "A grey Bentley", heard("visitors", "01:09–01:36",
    "Troy describes a driver in a bowler and a passenger in a pinstripe suit. The clothes strike him as absurd in this weather."));
  cue(100, 581, false, 286, "The joust", heard("joust", "01:37–01:51",
    "The suits remind Troy of armoured men he says he saw in Bamalot. He remembers their flushed faces when they took off their helmets."));
  cue(151, 824, true, 341, "A promise to Troy", heard("promise", "02:11–02:38 and 02:56–03:01",
    "Scurry promises to show Bamalot to Troy’s family. Even with the two men approaching, he asks again about his children. We hear her assurance and no demonstration."));
  cue(183, 901, false, 305, "Cover the lens?", heard("dashcam", "03:03–03:09",
    "Troy asks Scurry to put a hand over the dashcam. She assents. The sound alone cannot tell us what the camera captured."));
  cue(peak, 1192, false, 222, "The crash", heard("crash", "03:10–03:23",
    "A crash fills the loudest second in the sample. The pair joke about the damage, and Troy thinks he has a better story for his podcast."), "red");
  cue(205, 1158, true, 280, "A warning", heard("warning", "03:24–03:47",
    "Scurry predicts the men will have the podcast taken down by day’s end. She imagines the excuses the host might give. No message arrives in this clip."));

  line([[52, 604], [1348, 604]], 1.6, "ink", "double");
  // A saloon car and a jousting helm stand for the two explanations.
  // Neither emblem attempts to reconstruct the impact or the joust.
  const car = (p, fill = "ink", weight = 2.5) => shape(p, fill, "ink", weight);
  for (const xx of [85, 266]) car(K.box(xx, 793, 36, 68));
  car([[75, 760], [100, 742], [124, 688], [145, 681], [242, 681], [263, 688],
    [287, 742], [312, 760], [312, 829], [75, 829]]);
  car([[112, 738], [134, 693], [253, 693], [275, 738]], "paper");
  for (const xx of [137, 154, 214]) line([[xx, 729], [xx + 28, 702]], 1.5, "ink");
  for (const xx of [93, 294]) line([[xx, 734], [xx, 747]], 5);
  for (const xx of [64, 292]) car(K.box(xx, 724, 31, 12));
  for (const xx of [100, 134, 253, 287]) {
    car(oval(xx, 788, 15), "paper");
    car(oval(xx, 788, 10), "gold", 1);
  }
  car(K.box(159, 750, 69, 67), "paper");
  for (let xx = 166; xx <= 222; xx += 7) line([[xx, 755], [xx, 812]], 2.5);
  car(K.box(68, 822, 251, 15), "paper");
  car(K.box(155, 818, 77, 24), "ink");
  words(486, 694, "Troy’s guess", 22, "heading", "red");
  card([329, 724, 314, 95], "Hitting the car?", 41, heard("guess", "03:47–03:50",
    "Troy asks whether he will lose his podcast because he hit the men’s car. Scurry immediately rejects his explanation."),
    { shape: "box", line: "dashed", tint: "red", weight: 2 });
  words(486, 864, "03:47", 26, "caption", "red");
  line([[682, 652], [682, 890]], 1.5);

  const helm = (pts, fill = "teal", weight = 3) => shape(pts, fill, "teal", weight);
  helm([[777, 805], [870, 789], [892, 852], [816, 881], [729, 858]]);
  helm([[751, 753], ...K.arc(832, 740, 83, 85, 174, 364, 24), [903, 799], [854, 830], [777, 817]]);
  helm([[828, 658], [828, 633], [845, 627], [862, 632], [888, 625], [909, 637],
    [926, 657], [938, 685], [907, 663], [885, 663], [866, 654], [846, 653], [837, 658]], "gold", 2.5);
  helm([[732, 749], [847, 708], [867, 789], [790, 838], [746, 806]], "paper");
  helm([[742, 754], [843, 725], [846, 735], [743, 763]], "teal", 2);
  for (let i = 0; i < 8; i++) {
    const xx = 760 + 11 * i;
    line([[xx, 778 - i * 3], [xx + 4, 800 - i * 2]], 4.5, "teal");
  }
  for (const r of [13, 5]) helm(oval(860, 720, r), r === 13 ? "paper" : "gold", 2);
  words(1150, 680, "Scurry’s answer", 22, "heading", "teal");
  card([953, 704, 394, 136], "Another\ntimeline", 53, heard("timeline", "03:50–03:55",
    "Scurry says the men will go after Troy’s podcast because he has seen another timeline. The collision is beside the point."),
    { shape: "round", tint: "teal", weight: 4 });
  words(1150, 884, "03:50", 26, "caption", "teal");
  return { spec, name: "A podcast at risk", cartouche: [264, 108], extra: [audio],
    note: "What could cost Troy his podcast? Follow the voices in Audible’s four-minute sample. Each bar shows the root mean square sound level for one second relative to the peak bar. The loudest second is the crash. Below, compare Troy’s guess with Scurry’s answer. The car and helmet stand for their explanations.",
    limits: "The sample ends before anyone takes down the podcast or shows Bamalot to Troy’s family. Scurry says Troy has seen another timeline. Neither speaker names Old Gnarly." };
}

const views = [
  ["interface", "", signals],
  ["the-cobweb", "-cobweb", county],
  ["mongoliad-book-one", "-garden", garden],
  ["mongoliad-book-two", "-cage", prisoner],
  ["mongoliad-book-three", "-journal", journal],
  ["rise-and-fall-of-dodo", "-crest", inventory],
  ["new-found-land-the-long-haul", "-podcast", podcast],
];

function sheet([work, suffix, draw]) {
  const { title, author, limit } = works.find(w => w.id === work);
  const { spec, name, cartouche, note, extra = [], context = [], limits = limit } = draw();
  const urls = [...plates[work].sources.map(pair => pair[1]), ...extra];
  // Keep the plate's source order while omitting unrelated summaries.
  const used = [...new Set(spec.flatMap(m => m.refs || []))].sort((a, b) => a - b);
  const sources = used.map(i => urls[i]);
  for (const m of spec) if (m.refs) m.refs = m.refs.map(i => used.indexOf(i));
  return {
    id: group + suffix, name, title, author, companion: group, category: "Science fiction",
    preview: [0, 0, 1400, 960], note, sources,
    geography: { chart: "diagram", archetype: "board", cartouche, spec },
    books: [{ title, sources: [...sources, ...context.map(i => urls[i])], limits, routes: [] }],
  };
}
if (require.main === module) {
  const target = process.argv[2];
  const matches = views.filter(([, suffix]) => !target || path.basename(target) === group + suffix);
  if (!matches.length) throw Error("Expected the name of a collaborations directory");
  for (const view of matches) {
    const data = sheet(view);
    const { bytes, limit } = writeSheet(target || path.join("data", data.id), data);
    if (bytes >= limit) throw Error(data.id + " exceeds its thumbnail budget");
    console.log(data.id, bytes, "/", limit);
  }
}
