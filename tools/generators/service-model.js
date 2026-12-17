// node tools/generators/service-model.js [data/<view>]
const { basename, join } = require("node:path");
const { box, ring, round } = require("../kit/shapes");
const { writeSheet } = require("../kit/write");
const plates = require("../../data/plates/worldbooks.json");

const group = "service-model";
const novel = "Service Model", story = "Human Resources";
const books = {
  [novel]: {
    sources: [plates[group].sources[0][1]],
    limits: "Macmillan’s excerpt, chapter 1. The master’s time at home and the age of the clothing order differ by five days. Charles gives no length for their last trip.",
  },
  [story]: {
    sources: [plates["human-resources-tchaikovsky"].sources[0][1]],
    limits: "Reactor’s indexed story text. Pearson’s round of dismissals, seats at the convention and humans on the payroll belong to separate counts. Whether Stock can quit remains open.",
  },
};

function board(title) {
  const spec = [];
  const add = mark => spec.push(mark);
  const text = (x, y, text, size, style = "label", tint) =>
    add({ mark: "text", at: [x, y], text, size, style, tint });
  const rule = (points, weight = 1, tint = "ink", line) => add({ mark: "rule", points, weight, tint, line });
  const shape = (points, fill, tint, weight = 1.5, extra) => add({
    mark: "shape", points: [...points, points[0]].map(p => p.map(round)), fill, tint, weight, ...extra,
  });
  const claim = (id, name, locator, note) => ({
    id, name, locator: (title === novel ? "Chapter 1 · " : "") + locator, note, refs: [0], books: [title],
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
  text(874, 94, "The master stays home", 53, "title");
  text(874, 143, "Why does Charles lay out a travelling suit?", 31, "caption", "red");
  rule([[446, 177], [1340, 177]], 1.2, "ink", "double");
  for (const [x, label] of [[232, "Today’s travel"], [700, "Charles checks"], [1152, "Standing orders"]]) {
    text(x, 228, label, 19, "heading");
    rule([[x - 183, 245], [x + 183, 245]]);
  }
  const checks = "opening, first three paragraphs";
  const clothes = "travelling suit and shoes";
  card([67, 281, 330, 91], "No journeys", 55, claim("today", "One empty itinerary", checks,
    "The evening search looks ahead to the day that begins with the second search. Both give Charles the same answer."), { shape: "box", tint: "red", weight: 3 });
  card([53, 391, 358, 66], "2,230 days at home", 31, claim("home", "The master stays home", checks,
    "Charles counts the preceding days his master has spent at home. The family wedding he recalls a little later belongs to an earlier time."));
  for (const [id, y, label, note] of [
    ["evening", 296, "Last night", "Charles finishes the evening by checking the following day’s travel. He already knows his master will stay home."],
    ["morning", 420, "This morning", "An order given two years ago makes this his first task on waking. The master forgot he had already set Charles the same task for the evening."],
  ]) {
    card([545, y - 35, 260, 70], label, 36, claim(id, label + "’s check", checks, note));
    shape(box(815, y - 20, 40, 40), "paper", "teal", 1.8);
    rule([[822, y], [833, y + 12], [865, y - 27]], 6, "teal");
    link(id, "today", claim(id + "-result", label + "’s result", checks,
      id === "evening" ? "Tomorrow’s itinerary has no trips on it." : "Today’s itinerary still has no trips on it."), "teal");
  }
  card([976, 263, 352, 82], "Two years ago", 34, claim("repeat", "A second check", checks,
    "The master told Charles to check each morning. He has never withdrawn that order."), { shape: "page", text: "Check every morning" });
  card([976, 370, 352, 82], "2,235 days ago", 34, claim("clothes", "The clothing order", clothes,
    "Charles dates the clothing order to the last time they travelled together. The account leaves its five-day difference from the count of days at home unexplained."), { shape: "page", text: "Keep fresh travel clothes ready" });
  link("repeat", "morning", claim("check-order", "The morning duty", checks,
    "The extra check survives because the master never cancelled it."), "teal",
    { bend: "elbow", via: [[917, 304], [917, 370], [675, 370]], onFocus: "morning", line: "dashed" });
  rule([[50, 485], [1350, 485]], 1.2, "ink", "double");
  text(236, 532, "Charles at work", 21, "heading");
  add({ mark: "shape", at: [232, 584], path: "M0 15V0C0 -8 12 -7 12 -19C12 -35 -12 -35 -12 -19M0 10L-85 40H85Z", tint: "gold", weight: 3 });
  jacket(b, 232, 605, "teal", claim("return", "Yesterday’s suit", clothes,
    "Charles dusts the unworn clothes and puts them back on their hangers. The valet has done this work once already."));
  jacket(b, 700, 605, "red", claim("fresh", "A fresh travelling suit", clothes + " · Charles considers the wording",
    "Charles suspects his master meant travel days only. His orders leave out that condition, so he lays out an identical fresh suit and checks the shine on the shoes."));
  shape(box(1076, 590, 152, 206), "teal", "teal", 3, claim("tablet", "Charles at the bedside", "reading list, after the tea arrives",
    "After consulting House and setting out slippers and a gown, Charles loads the reading onto the tablet and goes to his master’s bedside."));
  shape(box(1085, 603, 134, 170), "paper", "teal");
  shape(ring(1152, 785, 4), "paper", "teal");
  for (const y of [626, 681, 736]) {
    rule([[1098, y], [1185, y]], 4, "teal");
    for (const dy of [11, 19]) rule([[1098, y + dy], [1205, y + dy]], 1.3, "teal");
  }
  link("clothes", "fresh", claim("suit-order", "The missing condition", clothes,
    "Charles can guess what his master probably meant, but the valet must follow the words he heard."), "red",
    { bend: "elbow", via: [[1152, 544], [700, 544]], line: "dashed", weight: 4, label: "Every day", size: 25, onFocus: "fresh" });
  link("return", "fresh", claim("twin", "Two identical suits", clothes,
    "The fresh suit takes the place of yesterday’s. The different inks distinguish the tasks."), "red", { weight: 4, label: "replace", size: 23 });
  link("fresh", "tablet", claim("next", "On to the bedside", "from clothes to reading matter",
    "More chores intervene. The tablet is a later errand in the same morning."), "teal", { label: "later", size: 23 });
  for (const [x, label] of [[232, "Hang up yesterday’s"], [700, "Lay out its twin"], [1152, "Bring the tablet"]])
    text(x, 842, label, 32, "label", x === 700 ? "red" : "teal");
  rule([[117, 869], [1283, 869]]);
  text(700, 908, "The two counts differ by five days. How long the last trip took is unknown.", 24, "caption");
  return {
    id: group, title: novel, name: "The valet’s ledger", cartouche: [226, 109], subtitle: "The evening and the morning",
    note: "Follow both ticks back to a single day. Open the morning check or the fresh suit to see which order Charles obeys. The arrows below follow his errands, with some chores omitted. The jackets are schematic twins. Their colours distinguish tasks.",
    spec,
  };
}

// The forms are counterparts. Only the last answer opens the line carrying
// Selma’s count. The check boxes and chairs use different units.
function register() {
  const { spec, add, text, rule, shape, claim, card, link } = board(story);
  const opening = "Opening interview · Pearson’s first line";
  const round = "Opening interview · after Pearson leaves";
  const count = "Goodenough’s office · Selma’s two questions";
  const answer = "Closing exchange · Selma reads the register";
  const chair = "Convention · talks and demonstrations";
  const final = "Closing exchange · Stock asks why he stays";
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
    claim("pearson", "Judith Pearson", opening, "Judith Pearson has five years with the firm. The story gives her name, age, department and service before Tim Stock can put her dismissal into words."));
  record(1140, "teal", "Register", "Tim Stock", "Human Resources", "23 years old  ·  18 months’ service",
    claim("stock", "Tim Stock’s record", answer, "Selma returns the interviewer’s own name, age, department and length of service in the same order as Pearson’s opening particulars."));
  card([556, 215, 288, 92], "Tim Stock", 44, claim("interviewer", "Tim Stock delivers the news", "Opening interview · Stock’s reply",
    "As the firm’s representative, Stock has to tell Pearson that she has lost her job. The interviewer will hear his own record read back to him."), { text: "Human Resources" });
  link("interviewer", "pearson", claim("notice", "The dismissal", "Opening interview · Stock and Pearson",
    "Stock has the duty of giving notice. Pearson wants to speak to the managing director."), "red", { weight: 4 });

  text(260, 390, "This round only", 20, "heading");
  for (const [id, y, n, label, note] of [
    ["done", 432, 9, "9 dismissed", "Stock counts Judith Pearson as the ninth person he has dismissed in this round."],
    ["pending", 497, 11, "11 pending", "Eleven more dismissals await Stock at this point. His count covers the work still to do in this round."],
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
  rule([[52, 569], [468, 569]], 1.2, "ink", "double");

  text(260, 622, "The convention room", 20, "heading");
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
    "He can count the people in the room. He cannot count those who may be watching from elsewhere."));
  card([67, 869, 386, 52], "Remote delegates?", 24, claim("delegates", "An unconfirmed report", chair + " · online search",
    "Stock hears that others are attending virtually. He looks online for a place to talk to them and finds none."), { line: "dotted", shape: "box" });

  rule([[497, 349], [497, 916]], 1, "ink", "dotted");
  card([536, 349, 328, 72], "The director is gone", 29, claim("office", "Goodenough’s office", "Return from the convention · Stock opens the door",
    "The firm says it automated another round of dismissals. Stock goes round Selma’s desk and opens the director’s door. Goodenough is absent. Selma says the firm dismissed him three weeks earlier."), { shape: "box" });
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
      "Stock asks what use he can be to the firm. Selma says the machines need him to watch them work.") });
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
    note: "Compare the two personnel records. The boxes count dismissals in one round. The chairs count seats in one room. Follow Selma’s questions down to Stock’s last yes to open the company count. The forms and the seating plan are schematic. Stock cannot confirm the report inside the dotted border.",
    spec,
  };
}

// Charles discovers the rule in the morning. The circuit shows what his
// evening routine actually does. The shortcut he imagines never joins it.
function schedule() {
  const { spec, text, rule, shape, card, link, claim } = board(novel);
  const lookup = "House reports a missing daily schedule";
  const report = "Charles tries to report a fault";
  const exception = "special instructions for the evening";
  const workaround = "the two orders and the evening routine";
  const delivery = "House tries the maidservant’s mailbox";
  text(877, 97, "What did Charles delete?", 49, "title");
  text(877, 143, "The schedule goes. The order to file it stays.", 28, "caption", "red");
  rule([[434, 178], [1356, 178]], 1, "ink", "double");
  rule([[945, 206], [945, 911]], 1.4, "ink", "dotted");

  // An evening and morning round, with the discarded record at the hub.
  const at = (a, r) => [round(493 + r * Math.cos(a)), round(551 + r * 0.84 * Math.sin(a))];
  for (let i = 0; i < 48; i++) {
    const a = Math.PI * i / 24;
    rule([at(a, 192), at(a, i % 4 ? 202 : 220)], i % 4 ? 1.6 : 4, i < 24 ? "teal" : "gold");
  }
  const entries = [
    ["file", 493, 260, "File the schedule", workaround,
      "The order to file a daily schedule still binds Charles. He carries it out every evening before deactivation."],
    ["erase", 789, 401, "Delete it", exception,
      "Over two hundred days earlier, the master complained about the repetition and told Charles he might as well delete the schedule. Charles obeys after filing it."],
    ["empty", 789, 699, "No record", lookup,
      "In the morning Charles asks House to pass on the master’s schedule. House cannot find it. Charles checks the place where he expects it to be."],
    ["fault", 493, 842, "Report a fault", report,
      "Charles suspects that he failed to file the schedule or that House lost it. He asks House to investigate."],
    ["barred", 196, 699, "Report blocked", report,
      "House tells Charles that fault reporting for this particular problem has been disabled. It directs him to his evening instructions."],
    ["orders", 196, 401, "Both orders stand", workaround,
      "Charles looks back to the master’s outburst. Neither House nor Charles can overrule the master. Each night Charles must satisfy both orders."],
  ];
  for (const [id, x, y, label, loc, note] of entries) {
    const tint = y < 551 ? "gold" : "teal";
    card([x - 130, y - 39, 260, 78], label, 30, claim(id, label, loc, note), { shape: "box", tint, weight: 2.1 });
  }
  const turns = [
    ["File, then delete", [701, 294], workaround, "The first order produces a schedule for the second to erase."],
    ["From evening to morning", [850, 551], workaround, "By morning the record Charles expects to find is already gone."],
    ["An apparent failure", [701, 808], report, "Finding the record empty prompts the valet to look for a fault."],
    ["House answers at once", [285, 808], report, "House turns down the request without its usual delay."],
    ["Back to the orders", [136, 551], exception, "House points Charles back to the master’s words. He finds the instruction about deletion."],
    ["The next evening", [285, 294], workaround, "The master’s later complaint left the earlier filing order in force. The cycle repeats."],
  ];
  turns.forEach(([name, via, loc, note], i) => link(entries[i][0], entries[(i + 1) % entries.length][0],
    claim("turn-" + (i + 1), name, loc, note), i === 1 ? "red" : i === 0 || i === 5 ? "gold" : "teal",
    { via: [via], bend: "arc", weight: 4 }));
  text(493, 440, "Evening", 20, "heading", "gold");
  shape([[431, 465], [523, 465], [555, 497], [555, 637], [431, 637]], "paper", "ink", 2.7,
    claim("record", "The vanished daily schedule", workaround,
      "It is the daily record that disappears. The older order to make one still awaits Charles the following evening."));
  rule([[523, 465], [523, 497], [555, 497]], 2);
  for (let i = 0; i < 8; i++) rule([[446, 514 + 14 * i], [540, 514 + 14 * i]], i === 0 ? 3 : 1.5);
  rule([[403, 628], [583, 474]], 8, "red");
  text(493, 677, "Morning", 20, "heading", "teal");

  text(1155, 253, "A simpler way?", 21, "heading");
  card([978, 298, 354, 87], "Cancel the order", 35, claim("cancel", "An idea without authority", workaround,
    "Charles sees how much work they could save by deleting the instruction to file a schedule. House sees it too. Neither can put the idea into effect."), { shape: "box", tint: "red", line: "dotted", weight: 2.4 });
  text(1155, 429, "Neither servant has that power.", 24, "caption");
  rule([[975, 472], [1335, 472]], 1.2, "ink", "double");
  text(1155, 523, "This morning’s message", 18, "heading");
  card([975, 552, 360, 72], "Tell the maid", 32, claim("send", "A message to send", delivery,
    "Charles asks House to tell the lady’s maid that the master has no schedule on file. House has already told him there has been no lady of the house for seventeen years and twelve days."));
  shape(box(1056, 666, 198, 118), "paper", "teal", 2.5, claim("mail", "An inactive mailbox", delivery,
    "House accepts the message but cannot find an active mailbox for the maid. It tells Charles the message did not reach her."));
  rule([[1056, 666], [1155, 738], [1254, 666]], 2.5, "teal");
  for (const s of [-1, 1]) rule([[1155 + 99 * s, 784], [1155 + 29 * s, 719]], 2, "teal");
  link("send", "mail", claim("request", "Charles sends word", delivery,
    "Sending the request to House fulfils Charles’s duty."), "teal");
  card([975, 806, 360, 63], "Undelivered", 40, claim("delivery", "Where the task ends", delivery,
    "The message goes undelivered. Charles can cross off his task because the order covers sending alone."), { tint: "red", shape: "box", line: "dashed" });
  text(1155, 905, "Charles has done his part.", 22, "caption");
  return {
    id: group + "-schedule", title: novel, name: "A missing schedule", cartouche: [226, 110], subtitle: "Charles and House",
    note: "Start at the top and read clockwise. Each evening’s work produces the next morning’s puzzle. The circuit shows order alone, with no hours assigned. At right, Charles imagines a remedy and sends a message. The daily record and the travel check are distinct.",
    spec,
  };
}

function write({ id, title, name, cartouche, subtitle, note, spec }) {
  const { limits, sources } = books[title];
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
