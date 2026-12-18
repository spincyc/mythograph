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

// Make room beneath an existing scene while leaving its cartouche clear.
function fitBody(spec, ratio) {
  const lower = ([x, y]) => [x, K.round(185 + (y - 185) * ratio)];
  for (const m of spec) {
    if (m.box?.[1] < 180 || m.points?.[0][1] < 180) continue;
    if (m.points) m.points = m.points.map(lower);
    if (m.box) m.box = [...lower(m.box), m.box[2], K.round(m.box[3] * ratio)];
    if (m.at && m.at[1] < 180) continue;
    if (m.at) m.at = lower(m.at);
    if (m.size) m.size = Math.round(m.size * Math.sqrt(ratio));
  }
}

function foreworld(volume, locator) {
  const book = ["One", "Two", "Three"][volume - 1];
  const year = volume === 3 ? 2013 : 2012;
  return `Neal Stephenson and collaborators, The Mongoliad, Book ${book} (47North, ${year}), ${locator}; checked against an unofficial transcription`;
}

function signals() {
  const { spec, words, line, shape, card, link } = drawing();
  const office = "Chapter 1 · January in the governor’s office";
  const campaign = "Penguin Random House · campaign description";
  const review = "Publishers Weekly · recovery and campaign";
  const edition = "Neal Stephenson and J. Frederick George, Interface (Spectra, 2005), ";
  const panel = edition + "pp. 256–257 and 364–376 · the PIPER prototype, Floyd’s recruitment and the watches";
  const debate = edition + "pp. 387–389, 443, 455 and 467–469 · debate returns, edited coverage and a changed wearer";
  const finale = edition + "pp. 585, 596–602 and 607–612 · Ogle’s truck, the inaugural orders and Richmond’s first act";

  // A receiver with a picture inside it. The inset order is illustrative.
  words(950, 97, "William Anthony Cozzano", 53);
  words(950, 148, "Two ways to take in a signal", 30, "caption", "blue");
  shape(K.box(56, 232, 613, 285), "ink", "ink", 2);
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
  card([55, 668, 258, 92], "A voter sample", 33, evidence("sample", "Pages 364–372 · Floyd’s invitation",
    "Floyd is told he represents part of the population. The PIPER 100 agree to wear special watches for Ogle Data Research. Some find them cumbersome and do not always wear them.", [panel]),
    { shape: "round", tint: "gold" });
  card([397, 668, 165, 92], "Poll", 42, evidence("poll", "Pages 256–257, 372–375 and 443 · from test chair to wrist",
    "The prototypes sit on chairs in a test room. The watches go further. They take a broadcast to the wearer and let the campaign follow a reaction. A convention report can reach the wrist already edited.", [panel, debate]),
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
  link("sample", "poll", "Reactions", evidence("answers", "Pages 364–375 · what the watches collect", "The invitation asks about candidates and issues. The signal reaching Cozzano carries the wearers’ emotions.", [panel]), { tint: "red" });
  link("poll", "chip", "Polling signal", evidence("signal", campaign, "The campaign connects the polling system to the implant.", [3]), { tint: "red" });
  link("chip", "candidate", "A change of mood", evidence("mood", "Pages 387–389 · support swings to McLane", "As the panel shifts toward McLane a button marked FLIP FLOP comes into play. Even a projection of electoral votes must allow for the passing effect of a debate.", [debate, 2]), { tint: "red", weight: 5 });
  card([63, 811, 548, 93], "Who chose the sample?", 38, evidence("selection", "Pages 256 and 364 · focus groups and recruitment",
    "Aaron runs the equipment while other people assemble the focus groups. Calling Floyd typical of one segment tells us how his participation is pitched. How well do a hundred watches cover the electorate?", [panel]),
    { shape: "box", line: "dashed", tint: "ink" });
  line([[658, 839], [658, 861], [869, 861]], 2.5, "red");
  card([881, 815, 440, 93], "The backers", 34, evidence("backers", "Pages 21 and 524 · Lady Wilburdon on the Network",
    "A proposed interest cap threatens the Network’s income from loans. Lady Wilburdon describes its aim as stabilizing the return on investment. That financial stake does not establish how the panel was chosen.", [3, edition + "pp. 21 and 524 · the proposed cap and Lady Wilburdon’s explanation"]));
  fitBody(spec, 0.75);
  line([[53, 747], [1347, 747]], 1.4, "ink", "double");
  // The watch face and black envelope belong to different ends of a
  // campaign. A failed connection sits between the two.
  shape(K.box(84, 774, 48, 132), "gold", "gold", 2);
  shape(oval(108, 840, 46), "paper", "gold", 2.5);
  line([[108, 810], [108, 840], [131, 855]], 3.5, "gold");
  words(309, 807, "The debate", 19, "heading", "gold");
  card([165, 821, 286, 82], "Merriam’s watch", 30, evidence("watch", "Pages 376, 455 and 467–469 · Merriam’s watch",
    "Chase Merriam’s watch brings him a broadcast. Later another man takes it off his injured arm. As Ogle talks up Eleanor Richmond’s demographics, Salvador challenges the figures. They disagree over how much one wearer can change.", [panel, debate]));
  for (const x of [467, 930]) line([[x, 775], [x, 910]], 1.4);
  for (const s of [-1, 1]) {
    for (const r of [23,37,51]) {
      line(K.arc(540, 840, r, r, s < 0 ? 135 : -45, s < 0 ? 225 : 45, 10), 3, "red");
    }
  }
  line([[516,886],[564,795]], 4.5, "red");
  words(759, 807, "Inauguration", 19, "heading", "red");
  card([604, 821, 307, 82], "Out of contact", 30, evidence("disconnect", "Pages 585 and 596 · the Eye of Cy",
    "Ogle watches the PIPER 100 from a truck near the podium while trying to restore radio contact with Cozzano’s implants. By the time Vishniak reaches the console, Ogle is in handcuffs.", [finale]));
  shape(K.box(957, 805, 108, 70), "ink", "ink", 2);
  line([[958,806],[1011,849],[1064,806]], 2.5);
  line([[958,874],[1000,840]], 1.5);
  line([[1023,840],[1064,874]], 1.5);
  words(1211, 807, "Chapter 62", 19, "heading", "blue");
  card([1074, 821, 279, 82], "Richmond’s order", 29, evidence("succession", "Pages 598, 602 and 607–608 · the oath and the black envelope",
    "Cozzano gives orders as president before the shooting. Richmond takes the oath and orders the Rotunda cleared and sealed. Cozzano dies on the operating table at 12:58. The first document in the black envelope keeps Cozzano’s inaugural orders in force.", [finale]));
  return { spec, cartouche: [342, 117], name: "The second receiver",
    note: "What changes when Cozzano can sense voters as readily as he can watch two broadcasts? The TV shows the governor’s options in chapter 1. The arrows beneath it follow the signal from the PIPER 100. The bracket marks the backers’ interest in the implant. The last row asks what happens when a watch changes hands, the radio link fails and a different president gives the orders.",
    limits: "The watches carry the reactions of selected participants. Floyd’s recruitment illustrates the pitch, but one man’s invitation tells us little about the reliability of the whole sample." };
}

function county() {
  const { spec, words, line, shape, card, link, ink } = drawing();
  const gym = "Chapter 1 · Wade Olin gym";
  const morning = "Chapter 1 · kitchen, 1 March 1990";
  const paris = "Chapter 2 · Hôtel Inter-Continental to the Crillon";
  const edition = "Neal Stephenson and J. Frederick George, The Cobweb (Spectra ebook, 2005), ";
  const lab = edition + "PT64, PT86 and PT102 · duty roster, meeting Kevin and the witness account";
  const files = edition + "PT91, PT112 and PT122–125 · Betsy’s reports, her brother and the map of university towns";
  const home = edition + "PT238–240 and PT306 · Fort Riley, visits and the Election Day call";
  const flight = edition + "PT406–415, PT422–423 and PT466 · runway, Antonov and al-Turki";
  const end = edition + "chapters 54–56 · second Crillon meeting, Betsy’s drive and Clyde’s February vigil";
  const spanish = "Neal Stephenson and J. Frederick George, La telaraña (trans. Pedro Jorge Romero, Penguin Random House, 2016), PT284 and PT376–377 · the election result and Desiree’s call";
  words(951, 94, "How far does the case reach?", 47);
  words(951, 143, "Broken lines trace two ties beyond Iowa", 27, "caption", "teal");

  // A case file, with the fold between the county and its two outside ties.
  shape([[53, 232], [53, 200], [316, 200], [359, 232], [751, 232], [751, 576], [53, 576]], "gold", "ink", 2);
  words(190, 224, "Forks County", 20, "heading");
  words(547, 217, "Wapsipinicon   ·   Nishnabotna", 20, "caption");
  for (const r of [98, 87, 21]) shape(oval(183, 354, r), r === 98 ? "teal" : "paper", "teal", 2);
  for (const x of [174, 192]) line([[x, 345], [x, 363]], 4, "teal");
  card([92, 293, 182, 42], "Wade Olin gym", 21, evidence("wrestling", gym,
    "Clyde first sees Desiree Dhont wrestle when both are juniors at Wapsipinicon High. His grandfather pays tuition across the river. A railway annexation brings the Dhont farm inside the school district.", [0]));
  words(183, 411, "School memory", 18, "caption", "teal");
  card([336, 259, 383, 65], "Desiree Dhont", 34, evidence("desiree", morning,
    "The two former students are married and expecting a child. As Clyde cooks after his shift, Desiree wants to know if today is the day he starts his campaign.", [0]), { shape: "round", tint: "teal" });
  card([336, 347, 383, 75], "Deputy Clyde Banks", 33, evidence("pledge", morning,
    "The meat wrappers date his promise to 1 March 1990. In uniform after a night on duty, Clyde commits himself to challenging his boss, Kevin Mullowney, for sheriff.", [0]),
    { shape: "round", tint: "teal", weight: 2 });
  link("wrestling", "desiree", "One remembered wrestler", evidence("memory", gym + " and kitchen",
    "The high school match belongs to Clyde’s memory. The woman who asks him whether he will run is the wrestler he watched from beside the mat.", [0]), { arrow: "none", tint: "teal" });
  card([71, 469, 223, 81], "Nights or jail", 26, evidence("roster", "PT64 · Mullowney’s duty roster and La telaraña, PT284 · the election result",
    "After Clyde announces his candidacy, every assignment from his opponent puts him on the night shift or in the jail. The duty roster tells Clyde who holds power now. Mullowney keeps it when he defeats Clyde in the election.", [lab, spanish]),
    { shape: "box", tint: "ink" });
  words(536, 452, "1 March 1990   ·   He agrees to run", 19, "caption");
  card([335, 475, 386, 74], "A death on campus", 31, evidence("campus", "PT86 and PT102 · Kevin’s lab and the stolen rowboat",
    "While campaigning, Clyde meets Kevin Vandeventer by the lab. The lab worker saw Marwan Habibi carried out on the night of his murder, also the night someone stole a rowboat.", [1, lab]),
    { shape: "page", tint: "red", weight: 2 });
  card([931, 248, 410, 83], "Gulf duty", 40, evidence("gulf", "PT238, PT306 and chapter 56 · Desiree’s orders",
    "The Army calls Desiree up. She makes three September trips home from Fort Riley, worried her daughter might forget her. By February her unit has advanced into Iraq.", [1, home, end]),
    { shape: "round", tint: "teal", weight: 2 });
  words(1136, 217, "Family", 21, "heading", "teal");
  card([932, 467, 410, 89], "Betsy in Washington", 33, evidence("federal", "PT91, PT112 and PT122–125 · tracing the pattern",
    "Betsy Vandeventer reports possible misuse of agricultural funds by Iraq. Her map of university towns rises into peaks on the plains. At Wapsipinicon the investigation touches her brother Kevin’s world.", [files, lab]),
    { shape: "page", tint: "red", weight: 2 });
  words(1136, 441, "Investigation", 21, "heading", "red");
  link("desiree", "gulf", "Desiree’s orders", evidence("orders", "PT238–240 and PT306 · Fort Riley to Election Day",
    "Desiree’s move to Fort Riley briefly coincides with a rise in Clyde’s poll numbers. When she calls at five on Election Day, orders from her commanding officer are on her mind.", [1, home]),
    { line: "dashed", label: "Army Reserve", size: 21, side: "above", arrow: "none", tint: "teal" });
  link("campus", "federal", "The grant", evidence("funding", "Publisher’s synopsis · PT91 and PT125, agricultural reports and visiting students",
    "The publisher ties the murder inquiry to a federal grant. Betsy separately examines who is coming to the United States to study. Their questions meet at Eastern Iowa University.", [1, files]),
    { line: "dashed", label: "Grant money", size: 21, side: "above", arrow: "none", tint: "red" });

  // A receiver and a folded letter mark the two ways news travels home.
  shape([[928, 402], [928, 355], [1011, 355], [1011, 402]], "paper", "teal", 2);
  line([[929, 356], [969, 384], [1010, 356]], 2, "teal");
  for (const s of [-1, 1]) line([[970 + 41 * s, 401], [970 + 11 * s, 378]], 1.5, "teal");
  card([1026, 346, 325, 62], "Letters at the Happy Chef", 24, evidence("letters", "PT357 and PT361 · the letters and the booth",
    "Clyde reads three letters from Desiree on the bench as he waits at the restaurant. In the booth, Hennessey becomes his companion across the table.", [edition + "PT357–362 · Happy Chef, Desiree’s letters and Hennessey"]));

  line([[50, 600], [1350, 600]], 1.5, "ink", "double");
  for (const x of [473, 932]) line([[x, 623], [x, 908]], 1.3, "ink");
  words(261, 640, "The aircraft", 20, "heading", "blue");
  // Plan view of a transport, diagrammatic wings and four engine nacelles.
  shape([[106,702],[214,682],[235,654],[253,654],[246,683],[387,683],[423,696],[394,710],[253,710],[231,734],[214,734],[220,709],[107,715],[77,732],[62,732],[73,703],[65,669],[79,669]], "blue", "blue", 1.5);
  shape([[161,697],[254,650],[273,650],[245,696],[274,744],[255,744]], "paper", "blue", 1.8);
  for (const s of [-1, 1]) {
    for (const a of [16, 33]) shape(K.box(209 + a, 697 + s * a - 5, 34, 10), "blue", "blue");
    line([[370, 697 + 5 * s],[393, 697 + 5 * s]], 2, "blue");
  }
  card([61, 751, 394, 65], "Fazoul and Clyde", 30, evidence("runway", "PT406–415 · across the runway to the Antonov",
    "Clyde and Fazoul approach the enormous plane on foot. Taken for a crew member, Clyde thinks his leaving would give the game away. Despite the ice the Antonov takes off.", [flight]));
  card([61, 825, 394, 78], "A hold on al-Turki", 27, evidence("hold", "PT422–423 and PT466 · on the deckplates and the runway",
    "The wrestling vocabulary from the first chapter returns in the air. Al-Turki tries a Granby roll. The two men arch against the aircraft floor. Once down, a fuel leak drives the party outside. Clyde watches a US government jet land on the next runway.", [flight, 0]),
    { shape: "box", tint: "blue" });
  words(701, 640, "Paris   ·   Crillon", 20, "heading", "rose");
  ink(F.tree(570, 748, { h: 94, seed: 3 }), "rose");
  ink(F.tree(624, 748, { kind: "bush", h: 39 }), "rose");
  words(773, 689, "March 1990", 25);
  words(773, 730, "Chapter 2", 22, "caption", "rose");
  card([489, 751, 427, 65], "Millikan and Tariq Aziz", 30,
    evidence("paris", paris, "Millikan walks past flowering cherries and rhododendrons on his way to the Crillon. This spring lunch with Aziz gives the novel a second starting point, far from the Banks kitchen.", [0]));
  card([497, 825, 408, 78], "Boxing Day   ·   A fax", 27,
    evidence("fax", "Chapter 54 · the Crillon again, PT469–470",
      "Millikan and Aziz return to the same dining room in an attempt to avert war. Richard Dellinger produces a fax on Canadian air force stationery. As he reads the news, Aziz sinks back in his chair. March’s allies have become adversaries.", [end]), { shape: "page", tint: "rose" });
  words(1146, 640, "Winter   ·   1991", 20, "heading", "teal");
  shape(K.box(1062, 666, 166, 86), "teal", "teal", 2);
  shape(K.box(1071, 674, 118, 70), "paper", "teal");
  for (const y of [688, 713]) shape(oval(1208, y, 7), "paper", "teal");
  line([[1197,736],[1218,736]], 2, "teal");
  words(1130, 716, "03:37", 29, "label", "teal");
  card([947, 761, 400, 57], "Maggie sleeps", 29, evidence("maggie", "Chapter 56 · February, PT475",
    "At 3:37 in the morning Clyde’s daughter is sleeping soundly. He takes pride in having picked out the one baby book that worked. In the three days since the ground war began he has barely slept himself.", [end]));
  card([959, 825, 389, 78], "Desiree calls", 27, evidence("vigil", "Chapter 56 · Spectra PT475 and La telaraña PT376–377, the news from Iraq",
    "Clyde waits for CNN to name the casualties from a mine strike. The Pentagon line stays busy. Then Desiree calls from a phone booth in Iraq to remind him to take meat out of the freezer. The kitchen of chapter 1 comes back into view.", [end, spanish, 0]),
    { shape: "round", tint: "teal" });
  return { spec, cartouche: [342, 111], name: "Beyond Forks County",
    note: "How far does Clyde Banks’s inquiry reach from Forks County? Follow the broken lines from the school and kitchen to Desiree’s orders, and from the murder case to Washington. The three panels below follow a fight, a diplomatic exchange and a family vigil. Only Desiree goes to the Gulf.",
    limits: "PT numbers refer to the Spectra ebook except where La telaraña identifies the Spanish translation. That edition supplies the election result and the call after Clyde hears the news." };
}

function garden() {
  const { spec, words, line, shape, ink, card, link } = drawing();
  const campaign = "Chapters 1 and 7 · Legnica and The Journey Begins";
  const mission = foreworld(1, "chapters 1 and 7 · the camp near Legnica and Feronantus’s decision");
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
    "Cnán finds an encampment among ruins near Legnica. Three months have passed since Onghwe’s victory there. The publisher dates the invasion to 1241.", [mission, rights]));
  line([[1326, 253], [460, 253]], 6, "red");
  shape([[463, 253], [508, 237], [499, 253], [508, 269]], "red", "red", 4);
  words(864, 235, "West", 21, "heading", "red");
  card([70, 302, 376, 81], "The brethren’s plan", 37,
    evidence("mission", campaign, "Feronantus refuses to wait for reinforcements. The knights will leave that night and travel light. When Cnán asks how they will find their way east, he gives her the job.", [mission]));
  line([[457, 343], [948, 343]], 3.5, "gold", "dashed");
  line([[912, 325], [948, 343], [912, 361]], 3.5, "gold");
  words(699, 325, "East to kill Ögedei", 25, "caption", "gold");
  card([976, 297, 365, 91], "Will the heirs return?", 33,
    evidence("heirs", "Publishers Weekly · Book One, the plan", "The brethren hope a struggle over the throne will call the heirs home. The review leaves that hope untested.", [1]),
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
    "Gansukh begins to see how a meal, a drink or an entertainment might win someone a hearing at court.", [2]));
  card([977, 811, 392, 65], "News and counsel", 33, evidence("news", lesson + ", winning favour",
    "Information and advice go on the same list as pleasures. Gansukh has counted seven means of influence by the time he closes his hand.", [3]));
  words(700, 886, "Gansukh runs out of fingers.", 42, "caption", "teal");
  fitBody(spec, 0.76);
  line([[54, 762], [1346, 762]], 1.3, "ink", "double");
  for (const x of [465, 932]) line([[x, 785],[x, 913]], 1.2);
  // Three objects that change what a character can do. The fighting pole
  // changes hands, a cup stands for a limit, a broken jar makes a light.
  line([[79, 892], [153, 803]], 6, "red");
  shape([[149, 807],[163, 773],[166, 796],[157, 813]], "red", "red", 2);
  words(307, 805, "13   ·   Arena", 19, "heading", "red");
  card([177, 823, 273, 79], "Haakon and Zug", 31,
    evidence("arena", "Chapter 13 · West Meets East, the bind",
      "When Zug seizes Haakon’s sword hilt, Haakon lets his weapon go. He uses Zug’s own pole against him. The arena requires the young fighter to abandon a technique he learned from Rutger.", [foreworld(1, "chapter 13 · West Meets East")]));
  shape([[500,810],[590,810],[582,842],[558,860],[554,884],[577,893],[510,893],[537,884],[533,860],[509,843]], "gold", "gold", 2);
  shape(oval(545,810,45,10), "red", "gold", 2);
  line([[514,832],[577,832]], 2, "gold");
  words(756, 805, "27   ·   Feast", 19, "heading", "gold");
  card([612, 823, 300, 79], "One enormous cup", 31,
    evidence("cup", "Chapter 27 · A Gift for the Khagan, the toast",
      "Chagatai wants his brother limited to a cup a day. Gansukh offers an enormous one and praises Ögedei’s freedom to choose. Ögedei hits him with it, then pronounces the cup good. Acceptance leaves the amount of wine undecided.", [foreworld(1, "chapter 27 · A Gift for the Khagan")]));
  shape([[957,879],[973,847],[990,836],[982,816],[1012,816],[1006,839],[1023,850],[1035,889],[1003,876],[990,893]], "ink", "blue", 2);
  line([[1001,842],[987,861],[1006,865],[999,882]], 2.4, "blue");
  shape([[973,836],[959,815],[967,818],[973,787],[981,801],[986,779],[997,793],[979,835]], "blue", "blue");
  words(1201, 805, "33   ·   Kiev", 19, "heading", "blue");
  card([1058, 823, 289, 79], "Yasper’s jug", 31,
    evidence("tunnel", "Chapter 33 · And Then There Was Light, the tunnel",
      "Finn pulls Cnán clear and Yasper throws his jug in front of the priest. A blue flash fills the tunnel. Yasper retrieves the burning staff to light their way. The volume closes underground with the Khan still far ahead.", [foreworld(1, "chapters 28 and 33 · Kiev and the monastery tunnel")]));
  return { spec, name: "More than one man", cartouche: [700, 111],
    note: "What does Lian’s garden lesson reveal about the order’s gamble on one man’s death? The solid arrow gives the invasion’s direction. The open point marks a plan. Below, follow Gansukh’s answers around the pond. When he begins counting ways to influence a ruler, he needs more than one hand. The lower row shows a fighting pole, a cup and a jug put to surprising uses as the mission unfolds." };
}

function prisoner() {
  const { spec, words, line, shape, ink, card } = drawing();
  const start = "Chapter 2 · Boy Meets Gruel, the ox cart";
  const village = "Chapter 2 · Boy Meets Gruel, beyond the river village";
  const answer = "Chapter 2 · Boy Meets Gruel, the rider returns for the bowl";
  const review = "Publishers Weekly · Book Two, the eastern mission";
  const rome = foreworld(2, "chapters 1, 13 and 21 · the view of Rome, Gregory’s death and Somercotes’s commission");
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
  card([53, 839, 632, 73], "Rodrigo in Rome", 32, evidence("rome", "Chapters 1, 13 and 21 · a messenger without a recipient",
    "Ferenc sees Rome below them as Rodrigo’s fever returns. Gregory IX is dead. In the Septizodium Rodrigo tells Somercotes he has no one to receive the message. Delivery of his prophecy remains unconfirmed.", [rome, 2]),
    { text: "Gregory IX has died" });
  line([[700, 839], [700, 913]], 1.5);
  card([718, 839, 627, 73], "Brethren to Karakorum", 32, evidence("brethren", review,
    "The review names the goal of the Shield-Brethren. The east bank of the Yaik marks the threshold of the Mongol steppe in their story. The crossing gives Haakon no reunion with them.", [2, foreworld(2, "Chapter 32 · The Night of Steel and Fire")]),
    { text: "A separate mission" });
  fitBody(spec, 0.74);
  line([[54, 748],[1346,748]], 1.2, "ink", "double");
  for (const x of [368, 700, 1032]) line([[x,773],[x,906]], 1.4, "ink");
  const threads = [
    ["field", "14   ·   First Field", "Andreas’s wager", "The Quartermaster’s Tongue",
      "Haakon earned his place in the arena here. With the Circus closed, Andreas proposes that the brethren challenge all comers on the field. He hopes to draw out the Flower Knight and buy time for the eastern mission."],
    ["hostage", "31   ·   The camp", "Lian’s bargain", "Freedom Lost",
      "Among the Chinese soldiers who hold them, Lian makes a case for sparing Gansukh. The Khan values him, she tells Luo. He could be worth a ransom. Her argument gives them only a precarious reprieve."],
    ["yaik", "32   ·   Yaik River", "Finn at the gully", "The Night of Steel and Fire",
      "The company crosses to the east bank in good order. As Finn gathers water, Alchiq’s lance catches in the straps of his containers. Alchiq kills him and escapes the brethren’s pursuit."],
    ["gate", "33   ·   Rome", "A second message", "Lucerna Corporis Est Oculus",
      "As fire strikes the cardinals’ prison, Ocyrhoe and Ferenc find a way out through older tunnels near the Aqua Claudia. At the baker’s tomb beyond the wall, their task is to reach the emperor’s army with Somercotes’s message."],
  ];
  threads.forEach(([id, label, title, chapter, note], i) => {
    const x = 205 + i * 329;
    words(x, 792, label, 18, "heading", i % 2 ? "red" : "teal");
    const locator = "Chapter " + label.split(" ")[0] + " · " + chapter;
    card([x - 148, 819, 296, 75], title, 29, evidence(id, locator, note,
      id === "gate" ? [rome, foreworld(2, locator)] : [foreworld(2, locator)]),
      { shape: "page", tint: i % 2 ? "red" : "teal" });
  });
  return { spec, name: "Through the bars", cartouche: [700, 109],
    note: "When does Haakon learn where his captors are taking him? Read the glimpses from left to right, then compare his fear with the rider’s reply. The chapter gives the name only after the herds come into view. The bars divide observations rather than stretches of equal length. The lower row follows the fighters and captives to the crossing of the Yaik and a different pair of messengers outside Rome." };
}

function journal() {
  const { spec, words, line, shape, card } = drawing();
  const trees = "https://www.worldswithoutend.com/novel.asp?id=4719";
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
    "They lay Finn on Percival’s cloak at the campsite. He travelled with the Shield-Brethren and shared their dangers without ever taking their oath.", [trees]));
  card([777, 285, 464, 66], "Benjamin’s message", 33, evidence("trader", stop,
    "At the agreed meeting place the fires have gone cold. Benjamin has left directions cut into one of the trees.", [trees]));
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
    "Raphael asks Vera to wait before covering Finn’s face. The still features in front of him and livelier expressions he remembers both go into the portrait.", [trees]));
  card([751, 544, 509, 84], "Cnán reads the bark", 46, evidence("bark", stop,
    "The others need to ask which rock to look for. Cnán already knows the landmark. The message makes sense to her because she knows how the Binders use it.", [trees]));
  card([183, 648, 418, 69], "A face to remember", 31, evidence("memory", book,
    "The journal can keep a likeness when the company moves on. Vera’s reminder that no drawing can restore life ends the sitting.", [trees]),
    { shape: "box", tint: "blue", line: "dotted", weight: 2 });
  card([785, 648, 440, 69], "Six days’ ride", 33, evidence("directions", stop,
    "Benjamin’s directions send the riders south and east for six days to look for a rock. The company has yet to reach it in this passage.", [trees]),
    { shape: "box", tint: "red", line: "dotted", weight: 2 });
  card([63, 832, 578, 79], "Whose maps run out?", 37,
    evidence("maps", road, "The riders have passed the limits of the maps they know. Cnán has seen others reaching far beyond this country.", [trees]));
  card([724, 832, 602, 79], "A rock for messages", 37, evidence("landmark", road,
    "The rock serves as a station where the Binders leave messages. A succession of local riders can carry words farther than one rider travels.", [trees]));
  // The journal occupies the upper two thirds. Below its binding, the
  // objects read near the close of the novel take the place of page numbers.
  fitBody(spec, 0.71);
  line([[54, 719], [1346, 719]], 1.4, "ink", "double");
  for (const x of [375, 700, 1025]) line([[x, 741], [x, 910]], 1.3);
  const court = foreworld(3, "chapters 51, 61 and 66 · the Binders and the new pope");
  const duel = foreworld(3, "chapters 68–70 · Gregory’s ring, Rodrigo’s body, Rutger and Ögedei’s last request");
  const after = foreworld(3, "epilogue, A Tree Has Many Branches · Hunern, the chessboard and Gansukh’s lookout");
  words(211, 754, "Rome", 20, "heading", "rose");
  words(534, 754, "The valley", 20, "heading", "blue");
  words(860, 754, "Hunern", 20, "heading", "gold");
  words(1191, 754, "The steppe", 20, "heading", "red");
  // A broken chain, a sea, the riderless horse and the horsehair standard.
  for (const x of [186, 234]) {
    shape(oval(x, 801, 21, 15), "paper", "rose", 3);
    shape(oval(x, 801, 15, 9), "rose", "rose", 1);
  }
  line([[207, 787], [214, 779]], 2, "rose");
  line([[207, 815], [214, 824]], 2, "rose");
  for (const y of [789, 807]) {
    for (let i = 0; i < 3; i++) line(K.arc(487 + 47 * i, y, 23.5, 11, 0, 180, 8), 2, "blue");
  }
  shape([[821,819],[835,792],[844,785],[853,767],[862,784],[874,776],[871,790],[899,805],
    [897,816],[887,821],[861,809],[854,828]], "gold", "gold", 2);
  line([[841,785],[831,779],[815,805],[810,815]], 2.5, "gold");
  line([[852,810],[862,797],[876,793]], 2, "gold");
  line([[863,792],[867,793]], 3, "gold");
  line([[1140,825],[1225,771]], 5, "red");
  for (let i = 0; i < 5; i++) {
    const x = 1187 + i * 8, y = 798 - i * 5;
    line([[x,y],[x+13,y+8],[x+23,y+8],[x+33,y+18]], 3, "red");
  }
  card([60, 840, 303, 64], "Lena’s chain", 28, evidence("chain", "Chapters 51, 61, 66, 68 and epilogue · Lena’s commissions",
    "Seven cardinals vote for the absent Rodrigo. Castiglione stands in for him. As Celestine IV he sends Lena to deliver Orsini’s excommunication. Later she breaks her chain to give Fieschi Gregory’s ring. The parted links on Frederick’s chessboard tell him she delivered the message.", [court, duel, after]));
  card([390, 840, 295, 64], "Haakon’s face", 28, evidence("sea", "Chapter 70 · Ögedei’s Legacy, the last exchange",
    "Haakon wounds Ögedei with the ruler’s own dagger. Dying, the Khan wants to hear about the sea. He cannot understand the Northerner’s words but can read his face, reversing the opening scene of Raphael studying a dead companion.", [duel, 0]));
  card([713, 840, 299, 64], "Dietrich’s horse", 28, evidence("horse", "Chapter 69 and epilogue · leaving Hunern along the river",
    "Hans weeps beside Rutger’s body. Kristaps knows the West can make a story of hope out of victory at Hunern. The sight of Dietrich’s horse grazing downstream tells him a different story of betrayal. He orders his surviving Livonians toward Rome.", [duel, after]));
  card([1039, 840, 308, 64], "The missing banner", 28, evidence("banner", "Epilogue · Raphael’s deduction and Gansukh’s report",
    "Raphael concludes that the missing Feronantus has the Spirit Banner. Gansukh counts seven riders going west. Alchiq expects them to lead him to the standard. Their trail is a clue and the pursuit remains open.", [after]));
  return { spec, name: "Two ways of reading", cartouche: [700, 109],
    note: "What can the company still read when it rides beyond its maps? Chapter 1 sets a portrait beside a trail sign. The dotted boxes distinguish what each evokes from the drawing or cuts themselves. Four later readings take us from the Binders’ work in Rome to the riders whose trail Gansukh follows west.",
    context: [1],
    limits: "The pen and bark stand for a sketch and a code. Six days is an instruction. At the close Alchiq still has to find the banner. Seer, bound with the illustrated edition, is a separate work." };
}

function inventory() {
  const { spec, words, line, shape, card } = drawing();
  const frame = "Diachronicle · preamble, July 1851";
  const flat = "Diachronicle · Days 34–56, North Cambridge";
  const crest = flat + ", the stamp";
  const collection = "Neal Stephenson and Nicole Galland, The Rise and Fall of D.O.D.O. (William Morrow, 2017), PT23–25 · the crest, the Italian library and Lyons’s admission";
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
    "Stokes suspects that a library or a private collector once held all four. Lyons at first declines to give their source. The stamp can neither date the writings nor verify their accounts of magic.", [1, 2, collection]),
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
  fitBody(spec, 0.78);
  line([[54, 766], [1346, 766]], 1.3, "ink", "double");
  const german = "Neal Stephenson and Nicole Galland, Der Aufstieg und Fall des D.O.D.O. (trans. Juliane Gräbener-Müller, Goldmann, 2018), ";
  const documents = [
    ["library", "The library", "A theft in Italy", "Diachronicle · Days 34–56, the core of the collection",
      "Asked about the blurred stamp, Lyons distinguishes the core collection from material acquired separately. He finally says they stole the core from a private library in Italy. His disclosure gives the crest a history.", [collection]],
    ["cavity", "The chamber", "A gap in memory", "Diachronicle · Days 291 and 294, ODEC tests",
      "After the failed test, Tristan enters the chilled chamber again. Stokes later tries it herself and remembers closing the door, then sitting in a chair outside. Even an eyewitness needs other records to account for that gap.",
      ["Neal Stephenson and Nicole Galland, The Rise and Fall of D.O.D.O. (William Morrow, 2017), Diachronicle, Days 291 and 294; checked against an unofficial transcription"]],
    ["seeds", "Constantinople", "Kalonji seeds", "Chira’s operation · German edition, PT416, PT437 and PT471",
      "Stokes oversees Chira’s mission to find viable kalonji seed in Constantinople. The plan is to recruit Winnifred Dutton in Antwerp. Neither the recipe nor the diary gives Stokes reason to connect its herbs with this mission.", [german + "PT416, PT437 and PT471 · Chira and Dutton", 2]],
    ["vintage", "After the rescue", "The 1851 vintage", "After the rescue · German edition, PT783 and PT789–790",
      "Congratulations on the rescue of Dr Stokes come with an order for a bottle of Château Miqueu. The vintage matches the year Stokes wrote in London. Erszebet later challenges Tristan’s assumption that a world without scientific progress must be worse.", [german + "PT783 and PT789–790 · Château Miqueu and the argument about science", 2]],
  ];
  documents.forEach(([id, label, title, locator, note, refs], i) => {
    const x = 205 + 330 * i;
    if (i) line([[x - 165, 786], [x - 165, 909]], 1.3);
    words(x, 813, label, 18, "heading", "red");
    card([x - 151, 832, 302, 68], title, 29, evidence(id, locator, note, refs), { shape: "page", tint: "red" });
  });
  return { spec, name: "Before translation", cartouche: [258, 107],
    note: "What can Stokes learn from the crest before she translates a word about magic? Follow the bracket from the shared stamp to the four objects she describes, then read their claims at right. A common collection could explain the mark. The blank shield is a symbol for an indistinct crest. Below, read on from Lyons’s explanation to a named herb and a bottle dated to the year of the London account.",
    limits: "Stokes describes just four objects from the first evening. Lyons explains where the stamp came from. His account of the theft cannot date the writings or authenticate their claims about magic." };
}

function podcast() {
  const { spec, words, line, shape, card } = drawing();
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
  cue(37, 260, false, 340, "Fort Lauderdale", evidence("job", "Audible sample · 00:31–01:03 · No Proscenium, episode 301, 49:09–50:37",
    "Breathless in the heat, Troy tells listeners about the moving job for Felicia Scurry. Why can we hear his work break? The creators describe a drama assembled from recordings. Troy’s podcast gives him a reason to record himself.", [2, "https://shows.acast.com/no-proscenium/episodes/omega-mart-kusunda-long-haul-remaster"]));
  cue(73, 488, true, 306, "A grey Bentley", heard("visitors", "01:09–01:36",
    "Troy describes a driver in a bowler and a passenger in a pinstripe suit. The clothes strike him as absurd in this weather."));
  cue(100, 581, false, 286, "The joust", heard("joust", "01:37–01:51",
    "The suits remind Troy of armoured men he says he saw in Bamalot. He remembers their flushed faces when they took off their helmets."));
  cue(151, 824, true, 341, "A promise to Troy", heard("promise", "02:11–02:38 and 02:56–03:01",
    "Scurry promises to show Bamalot to Troy’s family. Even with the two men approaching, he asks again about his children. We hear her assurance and no demonstration."));
  cue(183, 901, false, 305, "Cover the lens?", heard("dashcam", "03:03–03:09",
    "Troy asks Scurry to put a hand over the dashcam. She assents. The sound alone cannot tell us what the camera captured."));
  cue(peak, 1192, false, 222, "The crash", evidence("crash", "Audible sample · 03:10–03:23 · FFmpeg astats, Overall RMS level",
    "The crash fills the strongest complete second. In the mono mix the bars at 03:09, 03:10 and 03:11 reach 28, 100 and 92 percent of that maximum. Troy hears a better story for his podcast.", [2, "https://ffmpeg.org/ffmpeg-filters.html#astats"]), "red");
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
  return { spec, name: "A podcast at risk", cartouche: [264, 108],
    note: "What could cost Troy his podcast? Follow the voices in Audible’s four-minute sample. Each bar shows the root mean square sound level for one second relative to the peak bar. Read the red bar at 03:10 as the reference level. The bars measure the whole mix, including voices and effects. Below, compare Troy’s guess with Scurry’s answer. The car and helmet stand for their explanations.",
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
  const { spec, name, cartouche, note, context = [], limits = limit } = draw();
  const urls = plates[work].sources.map(pair => pair.at(-1));
  // Keep the plate's source order while omitting unrelated summaries.
  const cited = spec.flatMap(m => m.refs || []);
  const sources = [...new Set([...urls.filter((_, i) => cited.includes(i)), ...cited.filter(ref => typeof ref === "string")])];
  for (const m of spec) if (m.refs) m.refs = m.refs.map(ref => sources.indexOf(typeof ref === "string" ? ref : urls[ref]));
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
