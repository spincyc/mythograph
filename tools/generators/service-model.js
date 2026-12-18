// node tools/generators/service-model.js [data/<view>]
const { basename, join } = require("node:path");
const { box, ring, round } = require("../kit/shapes");
const { writeSheet } = require("../kit/write");
const plates = require("../../data/plates/worldbooks.json");

const group = "service-model";
const novel = "Service Model", story = "Human Resources";
const novelText = plates[group].sources[0][1];
const storyText = plates["human-resources-tchaikovsky"].sources[0][1];
const novelSource = where => "Adrian Tchaikovsky, Service Model (Tordotcom, 2024), " + where;
const storySource = where => "Adrian Tchaikovsky, Human Resources (Reactor, 30 April 2025), " + where;
const cite = (ref, locator) => ({ ref, locator });
const opening = (ref, scene) => cite(ref, "Chapter 1 · " + scene);

function board(title) {
  const spec = [];
  const add = mark => spec.push(mark);
  const text = (x, y, text, size, style = "label", tint) =>
    add({ mark: "text", at: [x, y], text, size, style, tint });
  const rule = (points, weight = 1, tint = "ink", line) => add({ mark: "rule", points, weight, tint, line });
  const shape = (points, fill, tint, weight = 1.5, extra) => add({
    mark: "shape", points: [...points, points[0]].map(p => p.map(round)), fill, tint, weight, ...extra,
  });
  const claim = (id, name, { ref, locator }, note) => ({
    id, name, locator, note, refs: [ref], books: [title],
  });
  const card = (box, title, size, evidence, options) =>
    add({ mark: "card", box, title, size, shape: "plain", ...options, ...evidence });
  const link = (from, to, evidence, tint, options) =>
    add({ mark: "link", from, to, weight: 3, arrow: "end", tint, ...options, ...evidence });
  return { spec, add, text, rule, shape, claim, card, link };
}

// Both jackets use the same cut. The hanger distinguishes the one Charles
// puts away. The colours separate two tasks and make no claim about the cloth.
function jacket({ shape, rule }, x, y, tint, evidence) {
  const pts = (pairs, side = 1) => pairs.map(([u, v]) => [x + side * u, y + v]);
  const half = [[0, 0], [22, 0], [29, 9], [73, 24], [82, 36], [103, 154],
    [80, 161], [61, 84], [55, 112], [61, 187], [20, 191], [8, 186], [0, 173]];
  shape([...pts(half), ...pts(half.slice(1, -1).reverse(), -1)], tint, tint, 3, evidence);
  shape(pts([[-22, 0], [22, 0], [0, 90]]), "paper", tint);
  shape(pts([[-6, 9], [6, 9], [3, 17], [7, 54], [0, 76], [-7, 54], [-3, 17]]), tint, tint);
  for (const side of [1, -1]) {
    shape(pts([[22, 0], [45, 21], [32, 25], [44, 31], [0, 105]], side), "paper", tint, 2);
    rule(pts([[61, 84], [64, 39]], side), 1.4, tint);
    rule(pts([[79, 151], [101, 145]], side), 1.2, tint);
    shape(pts([[19, 123], [49, 120], [49, 129], [19, 132]], side), "paper", tint);
  }
  rule(pts([[0, 105], [0, 173]]), 1.6, tint);
  rule(pts([[28, 68], [51, 64]]), 2.3, tint);
  for (const dy of [108, 136, 164]) shape(ring(x - 6, y + dy, 3.4), "paper", tint, 2);
}

function ledger() {
  const b = board(novel);
  const { spec, add, text, rule, shape, card, link, claim } = b;
  const sources = [novelText, ...[
    "ch. 1, the journey 2,235 days ago and the wording of the clothing order",
    "ch. 1, the kitchen drone, the tablet and the exchange of day clothes after shaving",
    "ch. 1, white leather in the garage, House’s reports and the replay of the shave",
    "ch. 2, first activation after the murder and the mortality routine",
    "part III, Washburn’s travel check, the unused room and tea in the Farm office",
    "epilogue, the Wonk’s washed shirt and the closing conversation about justice",
  ].map(novelSource)];
  text(874, 94, "The master stays home", 53, "title");
  text(874, 143, "Why does Charles lay out a travelling suit?", 31, "caption", "red");
  rule([[446, 177], [1340, 177]], 1.2, "ink", "double");
  for (const [x, label] of [[232, "Today’s travel"], [700, "Charles checks"], [1152, "Standing orders"]]) {
    text(x, 215, label, 19, "heading");
    rule([[x - 183, 226], [x + 183, 226]]);
  }
  const checks = opening(0, "first three paragraphs · the second travel check");
  const clothes = opening(1, "travelling suit and shoes · Charles weighs the wording of the order");
  card([67, 252, 330, 81], "No journeys", 55, claim("today", "One empty itinerary", checks,
    "The evening search looks ahead to the day that begins with the second search. Both give Charles the same answer."), { shape: "box", tint: "red", weight: 3 });
  card([53, 342, 358, 66], "2,230 days at home", 31, claim("home", "The master stays home", checks,
    "Charles counts the preceding days his master has spent at home. The family wedding he recalls a little later belongs to an earlier time."));
  for (const [id, y, label, note] of [
    ["evening", 265, "Last night", "Charles finishes the evening by checking the following day’s travel. He already knows his master will stay home."],
    ["morning", 374, "This morning", "An order given two years ago makes this his first task on waking. The master forgot he had already set Charles the same task for the evening."],
  ]) {
    card([545, y - 35, 260, 70], label, 36, claim(id, label + "’s check", checks, note));
    shape(box(815, y - 20, 40, 40), "paper", "teal", 1.8);
    rule([[822, y], [833, y + 12], [865, y - 27]], 6, "teal");
    link(id, "today", claim(id + "-result", label + "’s result", checks,
      id === "evening" ? "Tomorrow’s itinerary has no trips on it." : "Today’s itinerary still has no trips on it."), "teal");
  }
  card([976, 240, 352, 78], "Two years ago", 34, claim("repeat", "A second check", checks,
    "The master told Charles to check each morning. He has never withdrawn that order."), { shape: "page", text: "Check every morning" });
  card([976, 331, 352, 78], "2,235 days ago", 34, claim("clothes", "The clothing order", clothes,
    "Charles dates the clothing order to the last time they travelled together. The account leaves its five-day difference from the count of days at home unexplained."), { shape: "page", text: "Keep fresh travel clothes ready" });
  link("repeat", "morning", claim("check-order", "The morning duty", checks,
    "The extra check survives because the master never cancelled it."), "teal",
    { bend: "elbow", via: [[917, 279], [917, 320], [675, 320]], onFocus: "morning", line: "dashed" });
  text(700, 441, "The two counts differ by five days. How long the last trip took is unknown.", 23, "caption");
  rule([[50, 462], [1350, 462]], 1.2, "ink", "double");
  add({ mark: "shape", at: [232, 508], path: "M0 15V0C0 -8 12 -7 12 -19C12 -35 -12 -35 -12 -19M0 10L-85 40H85Z", tint: "gold", weight: 3 });
  jacket(b, 232, 527, "teal", claim("return", "Yesterday’s suit", clothes,
    "Charles dusts the unworn clothes and puts them back on their hangers. The valet has done this work once already."));
  jacket(b, 700, 527, "red", claim("fresh", "A fresh travelling suit", clothes,
    "Charles suspects his master meant travel days only. His orders leave out that condition, so he lays out an identical fresh suit and checks the shine on the shoes."));
  shape(box(1076, 512, 152, 206), "teal", "teal", 3, claim("tablet", "Charles at the bedside", opening(2, "the tablet after the kitchen drone brings tea"),
    "After consulting House and setting out slippers and a gown, Charles loads the reading onto the tablet and goes to his master’s bedside."));
  shape(box(1085, 525, 134, 170), "paper", "teal");
  shape(ring(1152, 707, 4), "paper", "teal");
  for (const y of [548, 603, 658]) {
    rule([[1098, y], [1185, y]], 4, "teal");
    for (const dy of [11, 19]) rule([[1098, y + dy], [1205, y + dy]], 1.3, "teal");
  }
  link("clothes", "fresh", claim("suit-order", "The missing condition", clothes,
    "Charles can guess what his master probably meant, but the valet must follow the words he heard."), "red",
    { bend: "elbow", via: [[1152, 489], [700, 489]], line: "dashed", weight: 4, label: "Every day", size: 25, onFocus: "fresh" });
  link("return", "fresh", claim("twin", "Two identical suits", clothes,
    "The fresh suit takes the place of yesterday’s. The different inks distinguish the tasks."), "red", { weight: 4, label: "replace", size: 23 });
  link("fresh", "tablet", claim("next", "On to the bedside", opening(2, "slippers, gown, tea and the reading list"),
    "The master deletes the morning’s reading and complains about his subscriptions. Charles hears no instruction to cancel them. The next morning’s reading is already assured."), "teal", { label: "later", size: 23 });
  for (const [x, label] of [[232, "Hang up yesterday’s"], [700, "Lay out its twin"], [1152, "Bring the tablet"]])
    text(x, 752, label, 29, "label", x === 700 ? "red" : "teal");
  rule([[50, 770], [1350, 770]], 1.2, "ink", "double");
  text(700, 800, "From the morning shave to the last shirt", 19, "heading");

  const cotton = opening(2, "after the shave · ordinary clothes and the unused efficiency report");
  const stains = opening(3, "garage · the first car and House’s reports from Kitchen and the washroom");
  const replay = opening(3, "second set of clothes · hands, bedside inspection and replay of the shave");
  const mortality = cite(4, "Chapter 2 · next morning, the interrupted travel check");
  const tea = cite(5, "Part III · the Farm morning, from the empty travel check to Washburn’s tea");
  const shirt = cite(6, "Epilogue · evening after the librarians set out for the mountains");
  // The laundry and T-shirt belong to different households. The epilogue
  // specifies that washing failed to lift the stains from the T-shirt.
  const draw = (x, path, tint, evidence) =>
    add({ mark: "shape", at: [x, 856], path, tint, weight: 2.4, fill: "paper", ...evidence });
  draw(150, "M-56 -12H56L44 30H-44ZM-58 -21H58V-12H-58Z", "ink",
    claim("laundry", "Day clothes go to the wash", cotton,
      "After shaving the master, Charles puts yesterday’s day clothes in the washbasket. Yesterday’s travelling suit went back on a hanger. A subroutine suggests reusing clothes, but Charles has no task that lets him pass on the idea."));
  for (const y of [856, 865, 874]) rule([[109, y], [191, y]], 1.5);
  for (let i = -2; i <= 2; i++) rule([[150 + 17 * i, 844], [150 + 14 * i, 886]], 1.4);

  draw(370, "M-58 20L-62 0L-43 -8L-19 -31H23L42 -9L61 0V20Z", "red",
    claim("leather", "The first of three cars", stains,
      "The garage machines keep the cars running. Charles cleans the interiors. He has driven the master just five times, yet every morning all three must be ready. Today the first car’s white leather shows red and pink streaks after cleaning."));
  draw(370, "M-33 -9L-16 -25H18L32 -9Z", "red");
  rule([[371, 832], [371, 847]], 2.4, "red");
  for (const x of [333, 407]) {
    shape(ring(x, 876, 13), "red", "red", 2);
    shape(ring(x, 876, 5), "paper", "red", 1.8);
  }

  draw(590, "M-51 25L-51 7L35 7L55 17L38 25ZM-51 7L40 -34L50 -12L-2 7Z", "red",
    claim("razor", "What the replay shows", replay,
      "Fresh clothes pick up marks where Charles touches them. He inspects his hands, then returns to the bed. Only after spotting the uncleared shaving kit does he review the shave. The blade went an inch astray. House has called the police."));
  shape(ring(551, 871, 4), "red", "red");
  rule([[580, 860], [638, 840]], 2.5, "red");

  draw(810, "M-52 -30H52V32H-52ZM-52 -14H52", "ink",
    claim("hearse", "The count advances", mortality,
      "A day after the two checks at the top of the ledger, Charles tries again. The count rises to 2,231. His master is dead. A routine for human mortality interrupts the queue and tells him he has no work until he has another master."));
  for (const x of [779, 841]) rule([[x, 821], [x, 834]], 5);
  text(810, 874, "2,231", 30);

  draw(1030, "M25 -10H43C65 -10 54 15 25 13ZM-34 -16H34Q34 22 12 24H-12Q-34 22 -34 -16Z", "teal",
    claim("farm", "Tea for a new master", tea,
      "Doctor Washburn has no travel plans either. Uncharles lays out an outfit in a room he expects his new master will never enter. He goes looking for Washburn with tea as good as the manor’s."));
  for (const x of [1021, 1039]) draw(x, "M0 -23Q-7 -27 0 -35", "teal");
  rule([[981, 879], [1008, 886], [1052, 886], [1079, 879]], 2.4, "teal");

  draw(1250, "M-48 -14L-33 -29L-13 -35Q0 -20 13 -35L33 -29L48 -14L34 1L26 -6V34H-26V-6L-34 1Z", "teal",
    claim("shirt", "The Wonk’s other T-shirt", shirt,
      "Uncharles has washed the Wonk’s other T-shirt. The stains persist. He lays it out carefully, and she reminds him he has no obligation to do this. The gesture that once followed a standing order now prompts a question about choice."));
  draw(1250, "M-17 -33Q0 -11 17 -33", "teal");
  rule([[1224, 884], [1276, 884]], 1.6, "teal");
  draw(1250, "M-18 4L-12 3L-9 -2L-4 2L1 1L-3 10L-12 13Z", "ink");
  for (const [x, label] of [[150, "Day clothes"], [370, "Red on leather"], [590, "The razor"], [810, "Next morning"],
    [1030, "Tea at the Farm"], [1250, "The Wonk’s shirt"]]) text(x, 920, label, 24);
  link("laundry", "leather", claim("garage", "Reports from the house", stains,
    "The garage is Charles’s next stop. Once he shares his view of the leather, House relays separate reports about the stained teacup and the clothes in the wash."), "ink");
  link("leather", "razor", claim("trace", "The common touch", replay,
    "The car and the shirt have passed through the same hands. Clothes still inside the wardrobe are clean. Charles can now trace the marks back to the master."), "red");
  link("razor", "hearse", claim("restart", "A change to the itinerary", mortality,
    "The evening check survives the murder. In the morning Charles can imagine just one journey left for the master, in a hearse."), "ink");
  link("hearse", "farm", claim("service", "Work away from the manor", tea,
    "After finding no post on the estates, the former valet has reached the Conservation Farm Project. He once again checks for trips and prepares clothes for a journey nobody will make."), "teal", { line: "dashed" });
  link("farm", "shirt", claim("air-tea", "Another cup of tea", shirt,
    "In the epilogue tea is scarce. Uncharles can mime serving it instead. That evening the Wonk gets an imaginary cup and a real shirt."), "teal", { line: "dashed" });
  return {
    id: group, title: novel, name: "The valet’s ledger", cartouche: [226, 109], subtitle: "The evening and the morning",
    note: "Follow the two ticks to a single day. Select the morning check or the fresh suit to reveal the order behind it. The inks distinguish tasks. Below the jackets, follow the discovery of the murder. Dashed arrows skip ahead to the Farm and the epilogue.",
    limits: "The master’s time at home and the age of the clothing order differ by five days. Charles gives no length for their last trip. The lower row follows selected changes in the valet’s work through the last evening with the Wonk.",
    sources, spec,
  };
}

// The forms are counterparts. Only the last answer opens the line carrying
// Selma’s count. The check boxes and chairs use different units.
function register() {
  const { spec, add, text, rule, shape, claim, card, link } = board(story);
  const sources = [storyText, ...[
    "after Pearson leaves, Stock’s tally for the current round",
    "Martha Lime’s training session and Selma’s offer of counselling the next morning",
    "HR convention, from the exhibition booths to the room of thirty chairs",
    "the next day, the automatic dismissals and the door of Goodenough’s office",
    "Selma’s two questions and the recital of Stock’s employment record",
    "closing exchange, Stock’s self-dismissal theory and Selma’s reply",
  ].map(storySource)];
  const first = cite(0, "Opening interview · Pearson’s first line");
  const round = cite(1, "Opening interview · after Pearson leaves");
  const count = cite(5, "Goodenough’s office · Selma’s two questions");
  const answer = cite(5, "Closing exchange · Selma reads the register");
  const chair = cite(3, "HR convention · talks and demonstrations");
  const final = cite(6, "Closing exchange · why Stock stays, after Selma reads his record");
  function record(x, tint, heading, name, department, service, evidence) {
    shape([[x - 208, 87], [x - 208, 53], [x + 7, 53], [x + 36, 87], [x + 208, 87],
      [x + 208, 324], [x - 208, 324]], tint, tint, 2.3, evidence);
    for (const dx of [-22, 0, 22]) shape(ring(x + 148 + dx, 108, 5), "paper", tint);
    shape(box(x - 196, 124, 392, 188), "paper", tint, 1);
    text(x - 100, 79, heading, 16, "heading", tint);
    text(x, 190, name, 48, "title", tint);
    text(x, 233, department, 22);
    text(x, 284, service, 26, "caption");
  }
  record(260, "red", "Interview", "Judith Pearson", "Securities and Bonds Reassignment", "34 years old  ·  5 years’ service",
    claim("pearson", "Judith Pearson", first, "Judith Pearson has five years with the firm. The story gives her name, age, department and service before Tim Stock can put her dismissal into words."));
  record(1140, "teal", "Register", "Tim Stock", "Human Resources", "23 years old  ·  18 months’ service",
    claim("stock", "Tim Stock’s record", answer, "Selma returns the interviewer’s own name, age, department and length of service in the same order as Pearson’s opening particulars."));
  card([556, 215, 288, 92], "Tim Stock", 44, claim("interviewer", "Tim Stock delivers the news", cite(0, "Opening interview · Pearson asks for Maggs"),
    "Stock still has training to finish. When Mrs Meyerwinkle took early retirement, the firm promoted him to run HR because the department already had so much automated help."), { text: "HR trainee and head of department" });
  link("interviewer", "pearson", claim("notice", "The dismissal", cite(0, "Opening interview · Stock tries to speak for the firm"),
    "Stock starts by including himself in the decision. He then names the company and finally describes the dismissal without saying who did it. Pearson wants to speak to the managing director."), "red", { weight: 4 });

  text(260, 368, "This round only", 20, "heading");
  for (const [id, y, n, label, note] of [
    ["done", 397, 9, "9 dismissed", "Stock counts Judith Pearson as the ninth person he has dismissed in this round."],
    ["pending", 450, 11, "11 pending", "Eleven more dismissals await Stock at this point. His count covers the work still to do in this round."],
  ]) {
    const path = Array.from({ length: n }, (_, i) => {
      const x = 54 + i * 24;
      if (id === "done") return `M${x + 3} ${y + 3}H${x + 14}V${y + 16}H${x + 3}ZM${x + 8} ${y + 3}V${y + 16}`;
      return `M${x} ${y}H${x + 17}V${y + 19}H${x}Z`;
    }).join("");
    add({ mark: "shape", path, tint: "red", fill: id === "done" ? "red" : "paper",
      weight: id === "done" ? 7 : 1.5, ...claim(id, label, round, note) });
    text(404, y + 17, label, 25, "label", "red");
  }
  card([52, 486, 181, 82], "Martha Lime", 24, claim("training", "After the last interview",
    cite(2, "Training session · Stock describes the team he expected to join"),
    "Stock describes a department meant for seven that soon shrank to two. Now he runs it alone. His training module, Martha Lime, says she can deal only with questions about the course."),
    { shape: "box", text: "Training", tint: "ink" });
  card([287, 486, 181, 82], "Selma", 26, claim("counselling", "A therapist for Stock?",
    cite(2, "The next morning · Selma’s conversation over coffee"),
    "Stock thinks he will hear his own dismissal. Instead Selma offers counselling. All the firm’s contracted therapists are robots. He declines, hoping to meet people at the convention."),
    { shape: "box", text: "Counselling", tint: "ink" });
  link("training", "counselling", claim("alert", "What the training module passes on",
    cite(2, "The next morning · Selma identifies the source of the report"),
    "Martha’s analysis of the conversation alerts the firm to Stock’s distress. He tells Selma how hard it was to dismiss twenty people. That is the round whose ninth interview was Pearson’s."), "ink");
  rule([[52, 590], [468, 590]], 1.2, "ink", "double");

  text(260, 628, "The convention room", 20, "heading");
  // A seating tally, with no claim about the rows or where Stock sat.
  for (let i = 0; i < 30; i++) {
    const x = 76 + 41 * (i % 10), y = 661 + 46 * Math.floor(i / 10);
    const occupied = i === 14;
    const tint = occupied ? "red" : "ink";
    shape(box(x - 12, y, 24, 19), occupied ? tint : "paper", tint, occupied ? 3 : 1.4);
    rule([[x - 11, y + 33], [x - 11, y + 24], [x + 11, y + 24], [x + 11, y + 33]], 1.6, tint);
    if (occupied) add({ mark: "dot", at: [x, y + 9], r: 9, tint, ...claim("chair", "Stock’s occupied chair", chair,
      "The convention staff put out thirty chairs. Stock sees only his own chair occupied. The arrangement here simply counts seats.") });
  }
  card([53, 804, 414, 49], "1 of 30 seats occupied", 30, claim("attendance", "Attendance in the room", chair,
    "Stock has already passed thirty exhibition booths, including an offer to automate a whole HR department. The thirty chairs form a separate count. He cannot tell who else might be watching from elsewhere."));
  card([67, 869, 386, 52], "Remote delegates?", 24, claim("delegates", "An unconfirmed report", cite(3, "HR convention · Stock searches for a place to talk online"),
    "Stock hears that others are attending virtually. He looks online for a place to talk to them and finds none."), { line: "dotted", shape: "box" });

  rule([[497, 349], [497, 916]], 1, "ink", "dotted");
  card([536, 349, 328, 72], "The director is gone", 29, claim("office", "Goodenough’s office", cite(4, "Return from the convention · Stock opens the door"),
    "The firm has automated another round of dismissals. Stock walks round Selma’s desk and opens the director’s door. Dust covers the office. Selma says the firm dismissed Goodenough three weeks earlier. The decision bypassed HR on grounds of confidentiality."), { shape: "box" });
  text(700, 482, "Whom to include?", 24, "heading");
  card([532, 516, 336, 69], "Office and home?", 30, claim("home", "Who works from home?", count,
    "Stock asks how many humans the firm employs. Selma asks if she should count both office staff and people working from home. He says yes."), { shape: "box", tint: "teal", line: "dashed" });
  card([532, 636, 336, 82], "Leave and interns?", 29, claim("leave", "A wider question", count,
    "Selma adds extended sick leave, outside labour, satellite offices, unpaid interns and work experience. Stock again says yes."), { shape: "box", tint: "teal", line: "dashed", text: "Plus outside staff and satellite offices" });
  card([532, 782, 336, 84], "Yes to all", 42, claim("everyone", "Selma’s answer", answer,
    "One human employee remains in all of Holring and Baselard. Selma reads out Tim Stock’s own record. He is 23 and has worked there for 18 months."), { shape: "box", weight: 3.5, tint: "teal" });
  text(700, 905, "Select his answer for the count", 21, "caption");
  link("home", "leave", claim("wider", "A second question", count,
    "Stock’s first yes prompts a further question about who else belongs in the count."), "teal");
  link("leave", "everyone", claim("yes", "The full count", count,
    "Stock agrees to include all those categories before Selma gives a number."), "teal");
  link("everyone", "stock", claim("result", "The company’s one human", answer,
    "The sole name is the man asking for the number."), "teal", { onFocus: "everyone",
      bend: "elbow", via: [[936, 824], [936, 414], [1140, 414]], label: "One human", size: 25, weight: 4.5, labelAt: 0.34 });

  // Selma’s explanation is attributed speech. The eye is a symbol of the
  // observer's task, without a portrait or a conjectured outcome.
  text(1164, 502, "Selma’s reason", 20, "heading");
  add({ mark: "shape", at: [1164, 638], path: "M-151 0Q0 -146 151 0Q0 146 -151 0Z",
    weight: 4, tint: "teal", fill: "paper", ...claim("eye", "The observer", final,
      "Stock wonders if he survived the cuts by accident. He asks whether the difficulty of firing himself has saved his job. Selma, who usually pauses before answering, rejects that idea at once.") });
  shape(ring(1164, 638, 62, 62, 48), "teal", "teal", 3);
  for (let i = 0; i < 30; i++) {
    const a = i * Math.PI / 15;
    const pt = r => [Math.round(1164 + r * Math.cos(a)), Math.round(638 + r * Math.sin(a))];
    rule([pt(35), pt(55)], 1.8, "teal");
  }
  add({ mark: "dot", at: [1164, 638], r: 29, tint: "teal" });
  card([992, 755, 344, 94], "To watch", 49, claim("witness", "Selma’s reason for keeping Stock", final,
    "Selma says the machines need a human to watch them. His presence gives their work a point. Stock asks why he still has a job. Whether he could leave it remains open."), { shape: "box", line: "dashed", tint: "teal", weight: 2.4 });
  text(1164, 903, "Could he quit?", 27, "caption");
  return {
    id: group + "-register", title: story, name: "Whose record?", cartouche: [700, 113], subtitle: "An interview at Holring and Baselard",
    note: "Compare the personnel records. Red squares count dismissals in one round. Follow the report from Martha to Selma and count the occupied chairs at the convention. Select Stock’s final yes to reveal the company count. The forms and seating plan are schematic.",
    limits: "Reactor’s indexed text. The headnote places the story years before Service Model. Stock cannot verify remote attendance at the convention. Selma explains why the firm keeps him. Whether he can quit remains open.",
    sources, spec,
  };
}

// Charles discovers the rule in the morning. The circuit shows what his
// evening routine actually does. The shortcut he imagines never joins it.
function schedule() {
  const { spec, add, text, rule, shape, card, link, claim } = board(novel);
  const sources = [novelText, ...[
    "ch. 1, the master’s outburst and the two rules in the evening queue",
    "ch. 1, requests for the lady’s instructions and the failed delivery to her maid",
    "ch. 30, God’s account of the shaving and the attack on the Wonk",
    "ch. 31, Uncharles disconnects and gives Sergeant Pigswork verbal orders",
    "ch. 31, the second salvo at the civic buildings, just before the epilogue",
  ].map(novelSource)];
  const lookup = opening(0, "House checks for the master’s schedule while Charles checks his choice of clothes");
  const report = opening(0, "Charles asks House to investigate a missing record");
  const exception = opening(1, "the master’s complaint in the evening instructions");
  const workaround = opening(1, "the two orders and the evening routine");
  const delivery = opening(2, "revised protocol and the maidservant’s mailbox");
  text(877, 97, "What did Charles delete?", 49, "title");
  text(877, 143, "The schedule goes. The order to file it stays.", 28, "caption", "red");
  rule([[434, 178], [1356, 178]], 1, "ink", "double");
  rule([[945, 206], [945, 720]], 1.4, "ink", "dotted");

  // The two halves show the evening and the morning, with no times assigned.
  const at = (a, r) => [round(493 + r * Math.cos(a)), round(461 + r * 0.66 * Math.sin(a))];
  for (let i = 0; i < 48; i++) {
    const a = Math.PI * i / 24;
    rule([at(a, 184), at(a, i % 4 ? 194 : 211)], i % 4 ? 1.6 : 4, i < 24 ? "teal" : "gold");
  }
  const entries = [
    ["file", 493, 242, "File the schedule", workaround,
      "The order to file a daily schedule still binds Charles. He carries it out every evening before deactivation."],
    ["erase", 789, 348, "Delete it", exception,
      "Over two hundred days earlier, the master complained about the repetition and told Charles he might as well delete the schedule. Charles obeys after filing it."],
    ["empty", 789, 574, "No record", lookup,
      "Charles asks House to pass on the master’s schedule. While House searches, he checks for instructions about clothes to wear indoors. Neither search turns up anything."],
    ["fault", 493, 680, "Report a fault", report,
      "Charles checks the record himself. The blank space suggests two possible faults. Perhaps he forgot to file the schedule. Perhaps House lost it. He asks House to investigate."],
    ["barred", 196, 574, "Report blocked", report,
      "House tells Charles that fault reporting for this particular problem has been disabled. It directs him to his evening instructions."],
    ["orders", 196, 348, "Both orders stand", workaround,
      "Charles looks back to the master’s outburst. Neither House nor Charles can overrule the master. Each night Charles must satisfy both orders."],
  ];
  for (const [id, x, y, label, loc, note] of entries) {
    const tint = y < 461 ? "gold" : "teal";
    card([x - 130, y - 36, 260, 72], label, 30, claim(id, label, loc, note), { shape: "box", tint, weight: 2.1 });
  }
  const turns = [
    ["File, then delete", [701, 255], workaround, "The first order produces a schedule for the second to erase."],
    ["From evening to morning", [850, 461], workaround, "By morning the record Charles expects to find is already gone."],
    ["An apparent failure", [701, 667], report, "Charles remembers his duty to file. The missing record makes him suspect a fault before he considers an instruction to erase it."],
    ["House answers at once", [285, 667], report, "The request to relay the schedule took House longer than usual. It can refuse to investigate the absence of that schedule at once."],
    ["Back to the orders", [136, 461], exception, "House points Charles back to the master’s words. He finds the instruction about deletion."],
    ["The next evening", [285, 255], workaround, "The master’s later complaint left the earlier filing order in force. The cycle repeats."],
  ];
  turns.forEach(([name, via, loc, note], i) => link(entries[i][0], entries[(i + 1) % entries.length][0],
    claim("turn-" + (i + 1), name, loc, note), i === 1 ? "red" : i === 0 || i === 5 ? "gold" : "teal",
    { via: [via], bend: "arc", weight: 4 }));
  text(493, 377, "Evening", 19, "heading", "gold");
  shape([[443, 393], [517, 393], [543, 419], [543, 529], [443, 529]], "paper", "ink", 2.7,
    claim("record", "The vanished daily schedule", workaround,
      "It is the daily record that disappears. The older order to make one still awaits Charles the following evening."));
  rule([[517, 393], [517, 419], [543, 419]], 2);
  for (let i = 0; i < 7; i++) rule([[456, 432 + 13 * i], [530, 432 + 13 * i]], i === 0 ? 3 : 1.5);
  rule([[414, 522], [572, 400]], 8, "red");
  text(493, 557, "Morning", 19, "heading", "teal");

  text(1155, 225, "A simpler way?", 20, "heading");
  card([978, 248, 354, 68], "Cancel the order", 33, claim("cancel", "An idea without authority", workaround,
    "Charles sees how much work they could save by deleting the instruction to file a schedule. House sees it too. Neither can put the idea into effect."), { shape: "box", tint: "red", line: "dotted", weight: 2.4 });
  text(1155, 351, "Neither servant has that power.", 24, "caption");
  rule([[975, 376], [1335, 376]], 1.2, "ink", "double");
  text(1155, 410, "This morning’s message", 18, "heading");
  card([975, 423, 360, 49], "Tell the maid", 32, claim("send", "A change of message", delivery,
    "House has already confirmed that the lady has been absent for seventeen years and twelve days. Charles now asks House to tell her maid that there is no schedule to forward."));
  shape(box(1077, 516, 156, 93), "paper", "teal", 2.5, claim("mail", "An inactive mailbox", delivery,
    "House acknowledges the request before it looks for the maid’s mailbox. Only after the usual delay does House report that it cannot find an active one."));
  rule([[1077, 516], [1155, 573], [1233, 516]], 2.5, "teal");
  for (const s of [-1, 1]) rule([[1155 + 78 * s, 609], [1155 + 23 * s, 559]], 2, "teal");
  link("send", "mail", claim("request", "Charles sends word", delivery,
    "Sending the request to House fulfils Charles’s duty."), "teal");
  card([975, 628, 360, 56], "Undelivered", 37, claim("delivery", "Where the task ends", delivery,
    "The message goes undelivered. Charles can cross off his task because the order covers sending alone. He moves on to the slippers and dressing gown."), { tint: "red", shape: "box", line: "dashed" });
  text(1155, 716, "Charles has done his part.", 22, "caption");

  // At the trial a command arrives by a channel the former valet can cut.
  // The drawings distinguish the three uses of communication and the target.
  rule([[49, 743], [1351, 743]], 1.4, "ink", "double");
  text(700, 779, "Chapters 30–31  ·  Who controls the valet now?", 19, "heading");
  const attack = cite(3, "Chapter 30 · God explains the missing decision and takes the valet’s arm");
  const choice = cite(4, "Chapter 31 · Uncharles cuts his outside channel");
  const command = cite(4, "Chapter 31 · instructions to the other robots and then to Sergeant Pigswork");
  const salvo = cite(5, "Chapter 31 · the tank’s second salvo at the civic buildings");
  const emblem = (x, path, tint, evidence) =>
    add({ mark: "shape", at: [x, 845], path, tint, weight: 3, ...evidence });

  emblem(190, "M-34 36L0 -38L34 36ZM-25 17H25M-16 -3H16M0 -38V-44", "red",
    claim("override", "God takes control", attack,
      "God claims responsibility for the master’s death. The valet can find no decision to use the razor that way because God took control of him. Now the valet finds himself gripping the Wonk’s throat."));
  for (const side of [-1, 1]) {
    for (const r of [18, 30, 42]) emblem(190, `M${side * r} -43Q${side * (r + 15)} -32 ${side * r} -21`, "red");
  }
  emblem(530, "M-70 -12H-35V-21H-20V21H-35V12H-70ZM70 -12H35V-21H20V21H35V12H70Z", "teal",
    claim("disconnect", "A decision outside the queue", choice,
      "Uncharles cuts his connection to other machines. No waiting task directs him to do it. Other robots take another step towards the Wonk. He stays put."));
  for (const dy of [-9, 9]) rule([[510, 845 + dy], [521, 845 + dy]], 4, "teal");
  rule([[514, 881], [546, 809]], 4.5, "red");
  emblem(870, "M-55 -35H55V22H-8L-34 41V22H-55Z", "teal",
    claim("voice", "A spoken order", command,
      "He advises the robots to disconnect so that they can control their own movements. When the soldiers arrive he speaks as their general. He orders them to use speech alone."));
  for (const [dx, dy] of [[-34, 8], [-17, 16], [0, 11], [17, 19], [34, 7]])
    rule([[870 + dx, 839 - dy], [870 + dx, 839 + dy]], 4, "teal");
  emblem(1210, "M-61 38V6H-29V-6H29V6H61V38ZM-40 6V-25H-22M40 6V-25H22M0 -6V-40M-12 -40H12", "ink",
    claim("aerials", "What the tank silences", salvo,
      "The tank fires again, this time at the aerials and transmitters linking the civic buildings to the city and beyond. God can still speak aloud. The reach of that voice has changed."));
  rule([[1191, 848], [1229, 804]], 4.5, "red");
  for (const [x, title, tint] of [[190, "God moves his arm", "red"], [530, "Uncharles cuts the link", "teal"],
    [870, "He gives spoken orders", "teal"], [1210, "The aerials fall", "ink"]]) text(x, 918, title, 26, "label", tint);
  link("override", "disconnect", claim("refuse", "Stopping the advance", choice,
    "The valet breaks the incoming command by closing his own channel. When God orders him to restore communications, he refuses."), "teal");
  link("disconnect", "voice", claim("advice", "Individual and collective action", command,
    "A single refusal leaves the Wonk within reach of the other machines. Uncharles tells them how they can take back control too."), "teal");
  link("voice", "aerials", claim("range", "A lasting remedy", salvo,
    "The robots can protect themselves by staying disconnected. Striking the transmitters removes the means by which God reached them in the first place."), "ink");

  return {
    id: group + "-schedule", title: novel, name: "A missing schedule", cartouche: [226, 110], subtitle: "Charles and House",
    note: "Read clockwise from the top. Gold and teal divide evening from morning without assigning hours. At right the dotted box holds a remedy the servants cannot use. Below, read left to right for the former valet’s choice as Uncharles. The drawings stand for ways of sending commands.",
    limits: "Chapter 1 distinguishes the daily schedule from the travel check. Chapters 30–31 revisit obedience at the trial. The two scenes are separated by the valet’s search for work. The lower strip gives away the outcome of the trial.",
    sources, spec,
  };
}

function write({ id, title, name, cartouche, subtitle, note, spec, limits, sources }) {
  const dir = process.argv[2] || join(__dirname, "../../data", id);
  const { bytes, limit } = writeSheet(dir, {
    id, title, name, author: "Adrian Tchaikovsky", category: "Science fiction", companion: group,
    preview: [0, 0, 1400, 960], note, sources, books: [{ title, sources, limits, routes: [] }],
    geography: { chart: "diagram", archetype: "board", cartouche, subtitle, spec },
  });
  console.log(id, bytes, "bytes of", limit);
}

const views = [ledger(), register(), schedule()];
if (process.argv[2]) {
  const view = views.find(v => v.id === basename(process.argv[2]));
  if (!view) throw Error("Choose " + views.map(v => v.id).join(" or "));
  write(view);
} else views.forEach(write);
